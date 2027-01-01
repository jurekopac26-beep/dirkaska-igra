/* Vehicle 'ris' — RIS G: a wide four-wheel-drive gymkhana coupe made for sliding (invented; no real model). Signature features: 1) the
   black roof with the scoop for the turbo's air, 2) the wide black overfenders on all four arches, the mud flaps behind every wheel,
   3) the big black blocks of the livery slanting up and back on the sides, a white line along their edge, 4) the light pod of four round
   lamps in the grille under the slim lamps, 5) the big wing on swan necks over the boot lid, one big pipe in the diffuser. L 4.45 W 2.00
   H 1.38, wheelbase 2.62, overhangs F 0.94 R 0.88 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'ris', name: 'RIS G', cat: 'sportni', ord: 9, drive: 'AWD',
    desc: 'Širok kupe 4x4 za gimkano: veliko krilo, široki blatniki in zajemalka na strehi.',
    // the AWD layer turned round for sliding (docs/novi-avti-2.md): the power swings it round (pwr; over 300 W/kg its wheels spin little:
    // spinK), a big slide for the turn (tv), held long (out), a lift and the brakes help (liftP, bx); quick to turn in (turn); its four
    // driven wheels launch it no quicker than the sports cars (tracK). The driving school's drift (tools/novi-avti-2/drift.js): Jezero
    // 2213, Spa 467, Bathurst 835 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 1360, a: 1.28, b: 1.34, kI: 1.15, kw: 400, redline: 7800, idle: 950, gears: [3.1, 2.2, 1.65, 1.3, 1.07, 0.9], final: 3.9, rw: 0.34, cDrag: 0.46, len: 4.45, wid: 2.0, steerMax: 0.78,
      tracK: 1.0, brakeK: 1.05, spinK: 0.3 },
    arc: { amax: 1.8, kv: 2.1, rmin: 4.1 },
    csp: { bx: 0.16, coast: -0.05, thr: 0.02, liftP: 0.12, pwr: 0.14, out: 1.35, turn: 1.08, w: 1.0, tv: 1.35 },
    stats: { power: 10, grip: 8, weight: 6, drift: 10 },
    price: 85000, pk: 'open', field: ['ris'],
    sipe: [{ id: 'W', g: 0, lx: 0.26, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.64, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.1, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.1, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.28, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.28, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'i4', hz: 1.05, turbo: 1, loud: 1.2 },
    expect: { t100: [2.7, 3.08], vmax: [236, 252], latG: [2.23, 2.33], d100: [21.9, 23.7] },   // (measured 2.88 / 244 / 2.28 / 22.8)
    partNames: { spoiler: 'rear wing', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the car's set and its own: the big wing mounted on the boot lid (on: it opens with it, goes with it; a lost one flies off from
    // there), each head lamp and each tail lamp a part of its own
    parts: { set: 'car', ht: 1.38, y0: 0.2,
      extra: {
        spoiler: { z: 1, th: 0.6, m: 3, r: 0.5, h: 0.14, lx: -0.96, lz: 0, y: 1.16, on: 'trunk' },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.62, y: 0.52 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.62, y: 0.52 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.62, y: 0.8 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.62, y: 0.8 },
      },
      over: { trunk: { lx: -0.95, y: 0.92 } } },   // (the boot lid: the short deck behind the rear glass and the tail's face under it)
    // where the garage's parts go (js/deli.js, look units): the wing over the boot lid, in the wing's part (in place of the big wing); the
    // head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.2, w: 0.84, part: 'spoiler', front: -1.87 },
      zarometi: { x: 2.22, y0: 0.52, lean: 0, zc: 0.62, yc: 0.52, s: 0.3, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
      // (js/deli/spredaj.js) the kit round the nose and the tail (in place of the splitter and the diffuser, its flares over the
      // overfenders), the bonnet from the cowl to the nose (in place of the two vents), the grille in the wide mouth (the light pod's four
      // lamps before it), the indicators under the lamps, behind the front wheels, on the bumper and the mirrors; the rally lamps in the pod's place
      aero: { xf: 2.22, xr: -2.22, w: 0.84, yf: 0.22, yr: 0.3, sill: [-0.86, 0.8], ws: 0.98, wsF: 1.0, wsR: 1.0, ys: 0.28, exh: [0, 0.075] },
      hauba: { x0: 1.0, x1: 1.98, w: 0.72, bulge: 0.8, cells: 3 },
      maska: { x: 2.223, y0: 0.36, lean: 0, yc: 0.36, w: 1.3, h: 0.22, comb: 1.8, part: 'bumperF' },
      zmigavci: { front: { x: 2.223, y: 0.45, z: 0.74, w: 0.1, h: 0.03, part: 'bumperF' }, side: { x: 0.79, y: 0.62, z: 0.965, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.222, y: 0.5, z: 0.62, part: 'bumperR' }, mirror: { x: 0.7155, y: 0.96, z: 0.99, w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.225, 0.36, 0.36], nose: [2.2, 0.62], intake: [2.225, 0.36, 1.3, 0.22], roof: [0.1, 0.6], pod: [2.2, 0.62, 0.72, 0.62], part: 'bumperF' },
      // (js/deli/zadaj.js) the lamps' outline, the pipe's place, the lid on the short deck, the hooks, the mud flaps behind the wheels
      zadnje_luci: { x: -2.205, zc: 0.62, yc: 0.8, w: 0.14, h: 0.3, s: 0.7, shape: [[-0.19, -0.05], [-0.19, 0.05], [0.19, 0.05], [0.19, -0.05]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.222, y: 0.8, w: 0.42, part: 'trunk' } },
      auspuh: { x: -2.28, y: 0.3, z: 0.42, r: 0.075, len: 0.22, part: 'bumperR' },
      prtljaznik: { x: [-2.14, -1.82], w: 0.68, part: 'trunk' },
      vlecne_kljuke: { f: [2.223, 0.36, -0.72], r: [-2.222, 0.42, 0.4] },
      lovilci_blata: { x: [0.84, -1.78], z: [0.73, 0.99], y: [0.4, 0.1], sill: [-0.86, 0.8, 0.29, 0.9], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      // (js/deli/streha.js) the flat roof between the windscreen's top and the rear glass (in place of the stock scoop), the louvres on that glass
      streha: { x0: -1.0, x1: 0.14, xf: 0.14, xr: -0.98, back: -1.0, wr: 0.56 },
      stresna_zajemalka: { x: 0.08, z: 0, back: -0.98 },
      antena: { x: -0.8, z: 0.5, fin: [-0.92, 0.36], front: [0.04, 0.5], whip: -0.35 },
      zaluzije: { x0: -1.74, y0: 1.0246, x1: -1.08, y1: 1.2954, w: 0.58, part: 'body' },
      // (js/deli/bok.js) the mirrors, the doors (between the B-pillar and the hinges), the calipers, the nuts
      ogledala: { x: 0.66, y: 0.96, z: 0.99, w: 0.11, h: 0.085, d: 0.15 },
      vrata: { x: [-0.84, 0.83], y: [0.33, 0.84], handle: [-0.62, 0.82, 0.975, 0.13, 0.025], win: [[-0.84, 0.06], [0.16, 0.06], [0.16, 0.92], [-0.84, 0.92]], frame: [-0.86, -0.83, 0.92, 1.0], rubSide: true },
      zavore: { s: 1 },
      matice: { k: 6, r: 0.2 },
      // (js/deli/barve.js) the paint, the stripes and the stickers (bonnet, roof, the sides beside the start number), the sun strip, the filler
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.29, 0.47], x: [[-2.14, -1.83], [-1.0, 0.15], [0.96, 2.2]] },
      nalepke: { lift: 0.0045, num: [-0.8, -0.4, 0.465, 0.775], side: [[-0.29, 0.62], [1.76, 1.96], [-2.05, -1.84]], y: [0.46, 0.67], hood: { x: [1.1, 1.69], z: [0.31, 0.6] }, roof: { x: [-0.98, 0.1] } },
      soncni_pas: { x: [0.2, 0.32] }, zamasek: { x: -1.3, y: 0.86, z: 0.976, r: 0.04 },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (js/deli/skriti.js) the air filter and the turbo before the engine, the battery at the bulkhead, the chip on the cam cover, the springs at the wheels
      filter_zraka: { x: 1.2, y: 0.662, z: -0.2 }, turbo: { x: 1.84, y: 0.52, z: 0.15 }, akumulator: { x: 1.06, y: 0.37, z: -0.42 }, cip: { x: 1.55, y: 0.75, z: 0.15 },
      vzmeti: { in: 0.17, top: 0.72 }, amortizerji: { in: 0.17, top: 0.72 }, stabilizatorji: { in: 0.17, floor: 0.27 }, dim_gum: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.28 / -1.34): one loft, the standard
    // regions split it into the parts. Seen from the chase camera: the big wing, the black roof and its scoop, the overfenders, the pipe
    look: {
      frames: { unseen: '-287,1379,79 -293,1380,-79 -2100,247,-503 -2100,203,-497 -2100,247,-253 -2100,203,-247 -2100,247,247 -2100,203,253 -2100,247,497 -2100,203,503' },   // (room for the panes' frames: tools/okvirji-sip.js)
      hi: true,   // (Nastavitve · Detajli avtov: Visoki: the small things under the bonnet, at the end of build)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (its cabin, its engine bay and its underbody share the inner block's limits, 1400 / 1750 as KOLIBRI's: Normal draws their big shapes, High their own parts; drawn only once a door opens, a pane breaks or a part is off, and from below on the garage's lift)
      body: { len: 4.45, wid: 2.0, roofY: 1.38, engine: [1.55, 0.84],   // (engine: where a hurt engine smokes, over the four's cover)
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.22, 0.88, 0.3, 0.8, 0.78, 0.88, 0.02, 'b', 0.1],    // the tail's face: the lamps, the black panel, the diffuser under it
          [-2.16, 0.95, 0.29, 0.84, 0.84, 0.94, 0.03, 'b', 0.1],      // the boot lid's end
          [-1.8, 0.98, 0.28, 0.88, 0.74, 1.0, 0.03, 'gr', 0.1],       // the rear glass's foot
          [-1.02, 0.97, 0.28, 0.9, 0.62, 1.32, 0.04, 'r', 0.1],       // the roof's rear edge
          [-0.3, 0.96, 0.28, 0.91, 0.62, 1.34, 0.04, 'r', 0.1],       // the roof's top
          [0.16, 0.96, 0.28, 0.9, 0.64, 1.31, 0.04, 'gf', 0.1],       // the windscreen's top
          [0.95, 0.97, 0.29, 0.86, 0.8, 0.93, 0.04, 'b', 0.1],        // its base (the cowl)
          [1.7, 0.98, 0.28, 0.8, 0.82, 0.86, 0.04, 'b', 0.09],        // the bonnet over the front wheels
          [2.05, 0.94, 0.25, 0.72, 0.78, 0.78, 0.03, 'b', 0.08],      // the nose's top
          [2.22, 0.86, 0.22, 0.62, 0.7, 0.66, 0.02, 'b', 0.07]],      // the nose's face: the grille and the light pod
        eye: { x: -0.4, y: 1.06 },
      },
      wheels: { style: 'std', spokes: 6, w: 0.27, rim: [0.92, 0.92, 0.9], cap: [0.12, 0.12, 0.13], gap: 0.04 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], WH = [0.94, 0.94, 0.92];
        // the shell: the paint; the glass (the windscreen, the side windows along the roof, the rear glass); the roof black; the sills dark
        // between the arches, the paint's shade under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'r' && e >= 3 && e <= 5) return B;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the B-pillar; the livery: the big black blocks slanting up and back on the sides, the white line along their edge; the start
        // number on them, the door handles
        DC.band([[-0.98, 0], [-0.86, 0], [-0.86, 1], [-0.98, 1]], B, null, 0.01);
        DC.side([[-1.75, 0.36], [-0.2, 0.36], [0.5, 0.86], [-1.75, 0.86]], B, null, 0.008);
        DC.side([[-0.2, 0.36], [-0.08, 0.36], [0.62, 0.86], [0.5, 0.86]], WH, null, 0.009);
        for (const sd of [-1, 1]) {
          K.number(-0.6, 0.62, sd * 0.995, 0.3, { dir: sd < 0 ? '-z' : 'z' });
        }
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.17, 0.82, sd * 0.975, 0.13, 0.025, D, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });   // (on the race's door, ahead of its rear edge: it goes with the door; the garage's doors with their own handles: mounts.vrata)
        // the roof scoop (the air for the turbo; the garage's scoop or its roof in its place: mounts.stresna_zajemalka, streha), the bonnet's
        // vents (the garage's bonnet in their place: mounts.hauba)
        K.part('body', () => {
          const roof = K.deli('streha', () => {});   // (stock: none)
          K.deli('stresna_zajemalka', () => { if (roof) return; K.box(-0.45, 1.33, 0, 0.62, 0.08, 0.44, 0, B); K.rect(-0.14, 1.37, 0, 0.4, 0.06, DK); });
          for (const id of ['antena', 'zaluzije']) K.deli(id, () => {});   // (stock: none)
        });
        K.part('hood', () => K.deli('hauba', () => { for (const sd of [-1, 1]) DC.top([[1.15, sd * 0.18], [1.6, sd * 0.18], [1.6, sd * 0.5], [1.15, sd * 0.5]], DK, 0.004); }));
        K.part('trunk', () => K.deli('prtljaznik', () => {}));   // (stock: none; the garage's lid on the short deck)
        for (const id of ['zmigavci', 'vlecne_kljuke', 'crte', 'nalepke', 'celjusti', 'zamasek', 'soncni_pas']) K.deli(id, () => {});   // (stock: none)
        // the wide black overfenders, the mud flaps behind every wheel
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.37, 0.47, sd * 0.9, sd * 1.0, B);
        K.deli('lovilci_blata', () => { for (const A of K.arches) for (const sd of [-1, 1]) K.box(A.x - 0.44, 0.1, sd * 0.86, 0.02, 0.3, 0.26, 0, DK, null, true, { part: 'body' }); });   // (the garage's in their place: mounts.lovilci_blata)
        // the nose: the slim lamps (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi); the front bumper:
        // the grille, the light pod of four round lamps in it, the splitter
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.222, 0.52, sd * 0.62, 0.05, { shape: 'rect', w: 0.3, h: 0.06, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        let lip = false;   // (the stock splitter drawn: no garage kit fitted, so the stock diffuser too)
        K.part('bumperF', () => {
          K.deli('maska', () => K.grille(2.223, 0.36, 0, 1.3, 0.22, { slats: 3 }));   // (the garage's in their places: mounts.maska, relijske_luci, aero)
          K.deli('relijske_luci', () => { for (const z of [-0.36, -0.12, 0.12, 0.36]) K.headLamp(2.232, 0.36, z, 0.065, { ring: B }); });
          K.deli('aero', () => { K.box(2.12, 0.23, 0, 0.3, 0.04, 1.9, 0, DK); lip = true; });
        }, { hinge: [[2.1, 0.3, -0.8], [2.1, 0.3, 0.8]] });
        // the big wing on swan necks over the boot lid, its endplates (the garage's wing in its place: K.deli, mounts.krilo)
        K.part('spoiler', () => K.deli('krilo', () => {
          K.wingPlank(-1.92, 1.22, -2.34, 1.26, 0.035, -0.94, 0.94, B);
          for (const sd of [-1, 1]) {
            K.endplate([[-1.88, 1.12], [-2.4, 1.12], [-2.4, 1.34], [-1.88, 1.3]], sd * 0.95, 0.012, B);
            K.endplate([[-2.12, 0.92], [-2.24, 0.92], [-2.3, 1.24], [-2.18, 1.24]], sd * 0.4, 0.016, DK);
          }
        }));
        // the tail: the lamps on the corners (each a part of its own; the garage's in their place: mounts.zadnje_luci), the black panel
        // between them on the boot lid
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.222, 0.8, sd * 0.62, 0.38, 0.1, B, { dir: '-x', part: tp }); K.tailLamp(-2.226, 0.8, sd * 0.62, 0.34, 0.06, { host: tp }); } });
        K.rect(-2.222, 0.8, 0, 0.86, 0.05, B, { dir: '-x', part: 'trunk' });
        // the rear bumper: the diffuser and its fins, one big pipe in the middle
        K.part('bumperR', () => {
          if (lip) { K.box(-2.16, 0.16, 0, 0.16, 0.14, 1.6, 0, DK);
            for (const z of [-0.5, -0.25, 0.25, 0.5]) K.box(-2.2, 0.16, z, 0.2, 0.13, 0.02, 0, DK); }
          K.deli('auspuh', () => K.exhaust(-2.28, 0.3, 0, 0.075, 0.22));   // (the garage's in its place: mounts.auspuh)
        }, { hinge: [[-2.1, 0.3, -0.8], [-2.1, 0.3, 0.8]] });
        // the black mirrors (the garage's in their place: mounts.ogledala)
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.66, 0.96, sd * 0.99, { col: B }); });
        K.hinge('hood', [0.95, 0.96, -0.6], [0.95, 0.96, 0.6]);
        K.hinge('trunk', [-1.8, 1.0, -0.6], [-1.8, 1.0, 0.6]);
        K.hinge('doorL', [0.86, 0.42, -0.95], [0.86, 0.86, -0.95]); K.hinge('doorR', [0.86, 0.42, 0.95], [0.86, 0.86, 0.95]);
        // ---- the underbody (the inner block; seen from below on the garage's lift): four driven wheels behind an engine across the nose.
        //      The black floor pan with the tunnel up its middle (under the cabin's), raised between the rear wheels under the deck, flat
        //      under the tail; open under the engine but for the alloy guard. The propshaft from the front differential's shaft along the
        //      tunnel to the rear differential, its half shafts out to the hubs; the exhaust on from the downpipe under the right foot
        //      well into the tunnel (the catalyst), over the right half shaft into the silencer across under the tail and out to the big
        //      pipe in the diffuser; the front cross member and the lower arms. High: the rear subframe's rails, arms and the bar under
        //      the differential, the fuel cell's collector pot, the heat shield (the inner block's limits: the big shapes only).
        //      Lowest at the rear differential (0.195), over the diffuser's and the splitter's edges ----
        { const A = K.arches, xr0 = A[1].x - A[1].half, xr1 = A[1].x + A[1].half, xf0 = A[0].x - A[0].half, hi = K.hi;
          const Y0 = 0.292, TY = 0.42, YT = 0.36, TW = 0.11, WS = 0.86, WR = 0.62, WF = 0.56, XB = 0.945, XT = -2.06, DN = [0, -1, 0];
          const F = (pts, col, dir, o) => { const a = pts[0], b = pts[1], c = pts[2], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          K.part('body', () => {
            const pan = (x0, x1, z0, z1, y) => F([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], B, DN);
            const wx = (x, z0, z1, y0, y1, d) => F([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], B, [d, 0, 0]);   // (a wall across, facing d)
            pan(XT, xr0, -0.8, 0.8, YT); wx(xr0, -WR, WR, YT, TY, -1);                 // under the tail, the step up ahead of it
            pan(xr0, xr1, -WR, WR, TY);                                                // between the rear wheels, under the deck
            for (const s of [-1, 1]) { wx(xr1, s * TW, s * WR, Y0, TY, -1);            // the cabin's rear wall's foot
              pan(xr1, xf0, s * TW, s * WS, Y0); pan(xf0, XB, s * TW, s * WF, Y0);     // the floor each side of the tunnel, to the bulkhead
              F([[xr1, Y0, s * TW], [XB, Y0, s * TW], [XB, TY, s * TW], [xr1, TY, s * TW]], B, [0, 0, -s]); }   // the tunnel's walls
            pan(xr1, XB, -TW, TW, TY);                                                 // its roof
          }, { noCrush: true, inner: true });
          const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), np = hi ? 4 : 3;
          const ST = [0.2, 0.2, 0.22], ST2 = [0.33, 0.33, 0.36], AL = [0.6, 0.61, 0.64], AL2 = [0.48, 0.49, 0.52], EX = [0.44, 0.32, 0.24], SL = [0.5, 0.5, 0.52];
          const run = (pts, r, col, n) => { for (let i = 0; i + 1 < pts.length; i++) K.bar(pts[i], pts[i + 1], r, col, ob(n)); };
          // the propshaft: on from the front differential's shaft at the bulkhead, along the tunnel's left, down to the rear differential
          run([[0.95, 0.38, 0], [0.7, 0.372, -0.045], [-0.1, 0.36, -0.045], [-1.2, 0.275, 0]], 0.028, ST2, 3);
          // the rear differential (its housing across), the half shafts up to the hubs
          K.cyl([-1.34, 0.27, -0.08], [-1.34, 0.27, 0.08], 0.075, AL2, ob(6));
          for (const s of [-1, 1]) K.bar([-1.34, 0.27, s * 0.08], [-1.34, 0.33, s * 0.73], 0.02, ST2, ob(3));
          // the exhaust: on from the downpipe under the right foot well, into the tunnel, the catalyst, back along the tunnel's right, out
          // over the right half shaft, down into the silencer across under the tail, the pipe out of it to the big one in the diffuser
          run([[0.96, 0.31, 0.3], [0.86, 0.25, 0.26], [0.66, 0.25, 0.12], [0.52, 0.3, 0.06], [0.4, 0.35, 0.055]], 0.036, EX, np);
          K.cyl([0.4, 0.35, 0.055], [0.1, 0.35, 0.055], 0.05, EX, ob(6));
          run([[0.1, 0.35, 0.055], [-0.9, 0.35, 0.055], [-1.1, 0.36, 0.2], [-1.5, 0.36, 0.2], [-1.68, 0.3, 0.14], [-1.79, 0.27, 0.12]], 0.036, SL, np);
          K.cyl([-1.85, 0.27, -0.3], [-1.85, 0.27, 0.3], 0.075, SL, ob(6));
          K.bar([-1.91, 0.275, 0], [-2.07, 0.3, 0], 0.055, SL, ob(6));
          // under the engine: the alloy guard from the cross member to the splitter; the front subframe's cross member behind it, the
          // lower arms out to the hubs (the half shafts are the engine bay's own)
          K.box(1.59, 0.25, 0, 0.78, 0.012, 0.84, 0, AL, AL, false, o);
          K.box(1.14, 0.25, 0, 0.12, 0.04, 1.04, 0, ST, null, false, o);
          for (const s of [-1, 1]) { K.bar([1.12, 0.27, s * 0.5], [1.28, 0.28, s * 0.76], 0.018, ST2, ob(3)); K.bar([1.46, 0.268, s * 0.42], [1.28, 0.28, s * 0.76], 0.018, ST2, ob(3)); }
          // High (the pipes four-sided): the rear subframe (a rail each side under the deck, the lower arms to the hubs, the bar across
          // under the differential), the fuel cell's collector pot under the deck, the heat shield in the tunnel's roof over the catalyst
          if (hi) {
            for (const s of [-1, 1]) { K.box(-1.34, 0.325, s * 0.36, 0.52, TY - 0.325, 0.05, 0, ST, null, false, o);
              K.bar([-1.14, 0.335, s * 0.385], [-1.34, 0.27, s * 0.73], 0.016, ST2, ob(3)); K.bar([-1.54, 0.335, s * 0.385], [-1.34, 0.27, s * 0.73], 0.016, ST2, ob(3)); }
            K.bar([-1.44, 0.27, -0.36], [-1.44, 0.27, 0.36], 0.018, ST, ob(4));
            K.box(-1.38, 0.37, -0.2, 0.2, TY - 0.37, 0.11, 0, AL2, null, false, o);
            F([[0.04, TY - 0.004, -0.01], [0.46, TY - 0.004, -0.01], [0.46, TY - 0.004, 0.105], [0.04, TY - 0.004, 0.105]], AL, DN, o); } }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): a stripped gymkhana cabin. The bare floor
        //      in the paint's shade with the tunnel up its middle, the dashboard with its binnacle (the big rev counter, the display),
        //      the switch panel, the dished wheel on its column, two buckets with their shoulder belts, the pedals, the tall sequential
        //      lever and the upright hydraulic hand brake beside it, the harness bar and its stays behind the seats (under the seats'
        //      tops: nothing stands under the roof, its room to cave in), the fuel cell on the rear deck, the extinguisher, the doors'
        //      cards (each inside its door, going with it). High: the shift lights, two small dials, the seats' bolsters and wings ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.26, 0.26, 0.27], AL = [0.62, 0.63, 0.66], BLK = [0.07, 0.07, 0.075];
          const SEAT = [0.13, 0.13, 0.14], SEAT2 = [0.2, 0.2, 0.22], BELT = [0.78, 0.12, 0.08], RD = [0.85, 0.12, 0.08], AM = [0.95, 0.55, 0.12], GN = [0.2, 0.75, 0.25], BLU = [0.12, 0.36, 0.82];
          const FL = K.shade(P, 0.42), FL2 = K.shade(P, 0.55), BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.4;   // (BK: facing back, towards the seats; DZ: the driver's side, left)
          // a flat polygon facing out (its winding turned to the side out points to)
          const face = (pts, col, out, o) => { const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const UP = [0, 1, 0];
          // the bare floor between the arches, the tunnel; the rear bulkhead and the deck over the rear axle, the fuel cell on it
          face([[-0.95, 0.315, -0.88], [0.84, 0.315, -0.88], [0.84, 0.315, 0.88], [-0.95, 0.315, 0.88]], FL, UP, IN);
          K.box(-0.05, 0.31, 0, 1.78, 0.13, 0.26, 0, FL2, FL2, true, IN);
          face([[-0.95, 0.315, -0.88], [-0.95, 0.315, 0.88], [-0.95, 0.7, 0.88], [-0.95, 0.7, -0.88]], FL2, [1, 0, 0], IN);
          face([[-0.95, 0.7, -0.84], [-0.95, 0.7, 0.84], [-1.76, 0.7, 0.8], [-1.76, 0.7, -0.8]], FL, UP, IN);
          K.box(-1.38, 0.7, 0, 0.44, 0.2, 0.7, 0, AL, [0.7, 0.71, 0.74], true, IN);
          // the dashboard: one skin across, its face falling to the knees, its top under the cowl's
          const prof = (z) => [[0.93, 0.9], [0.66, 0.885], [0.54, 0.855], [0.5, 0.77], [0.53, 0.63], [0.72, 0.59], [0.9, 0.65]].map(([x, y]) => [x, y, z]);
          K.skin([-0.88, -0.14, 0.14, 0.88].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          // the binnacle over the wheel: the big rev counter in its middle (its rim, the scale's ticks, the red zone, the needle), the
          // display beside it (lit bars); High: the row of shift lights over them
          K.box(0.6, 0.85, DZ, 0.2, 0.1, 0.4, 0, PL, PL, true, IN);
          const dial = (z, y, r, ang, red) => { if (red) K.discX(0.498, y, z, r + 0.008, 8, AL, -1, IN); K.discX(0.496, y, z, r, 8, BLK, -1, IN);
            for (let i = 0; i < 6; i += red ? 1 : 2) { const a = Math.PI * (1.25 - i * 0.3), c = Math.cos(a), sn = Math.sin(a), col = red && i > 3 ? RD : WH;
              face([[0.4945, y + sn * r * 0.7, z + c * r * 0.7 - sn * 0.003], [0.4945, y + sn * r * 0.7, z + c * r * 0.7 + sn * 0.003], [0.4945, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4945, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], col, BK, IN); }
            const c = Math.cos(ang), sn = Math.sin(ang);
            face([[0.494, y - c * 0.004, z + sn * 0.004], [0.494, y + c * 0.004, z - sn * 0.004], [0.494, y + sn * r * 0.85, z + c * r * 0.85]], RD, BK, IN); };
          dial(DZ - 0.03, 0.9, 0.044, 0.9, true);
          face([[0.497, 0.87, DZ + 0.04], [0.497, 0.87, DZ + 0.17], [0.497, 0.935, DZ + 0.17], [0.497, 0.935, DZ + 0.04]], BLK, BK, IN);
          face([[0.4955, 0.878, DZ + 0.05], [0.4955, 0.878, DZ + 0.13], [0.4955, 0.895, DZ + 0.13], [0.4955, 0.895, DZ + 0.05]], AM, BK, IN);
          face([[0.4955, 0.905, DZ + 0.05], [0.4955, 0.905, DZ + 0.16], [0.4955, 0.925, DZ + 0.16], [0.4955, 0.925, DZ + 0.05]], GN, BK, IN);
          if (K.hi) for (let i = 0; i < 5; i++) { const z = DZ - 0.08 + i * 0.04; face([[0.502, 0.9515, z - 0.012], [0.502, 0.9515, z + 0.012], [0.53, 0.957, z + 0.012], [0.53, 0.957, z - 0.012]], i < 2 ? GN : i < 4 ? AM : RD, UP, IN); }
          // the switch panel in the middle: an aluminium plate; High: two small dials on it (the boost, the oil)
          face([[0.497, 0.64, -0.13], [0.497, 0.64, 0.13], [0.497, 0.84, 0.13], [0.497, 0.84, -0.13]], AL, BK, IN);
          if (K.hi) { dial(-0.06, 0.79, 0.034, 2.2, false); dial(0.06, 0.79, 0.034, 1.3, false); }
          // the steering wheel: a round rim dished towards the driver (a skin round the column's axis, its face tilted back), three
          // spokes from the hub out to it, the mark at its top, the column
          { const C = [0.35, 0.89, DZ], ax = [0.6, -0.8], R = 0.16, rr = 0.017, e2 = [-ax[1], ax[0]], dish = -0.055;
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, dish - rr * 0.8], [R + rr, dish - rr * 0.8], [R, dish + rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, (k) => k === 2 ? AM : BLK, null, null, IN);   // (the amber mark: the rim's top, straight ahead)
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.035, 0), at(a, R - rr, dish), 0.011, AL, inn({ n: 3 }));
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.03), 0.042, PL, inn({ n: 6, capA: PL3 }));
            K.bar(at(0, 0, 0.03), [0.56, 0.72, DZ], 0.026, PL2, inn()); }
          // the buckets: a deep cushion on the floor, the tall back and the head's, the two shoulder belts over the back's top down to the
          // buckle; High: the cushion's bolsters, the back's side wings, the lap belt across
          for (const sd of [-1, 1]) { const z = sd * 0.4, x0 = -0.38;
            K.box(x0, 0.315, z, 0.48, 0.125, 0.36, 0, SEAT, SEAT2, true, IN);
            K.plate([[x0 - 0.2, 0.42, z - 0.17], [x0 - 0.2, 0.42, z + 0.17], [x0 - 0.37, 0.98, z + 0.16], [x0 - 0.37, 0.98, z - 0.16]], 0.07, SEAT2, IN);
            K.plate([[x0 - 0.36, 0.94, z - 0.15], [x0 - 0.36, 0.94, z + 0.15], [x0 - 0.39, 1.1, z + 0.12], [x0 - 0.39, 1.1, z - 0.12]], 0.07, SEAT, IN);   // (no higher than the old seats' backs: the roof's room to cave in)
            for (const s2 of [-1, 1]) K.bar([x0 - 0.33, 0.97, z + s2 * 0.07], [x0 - 0.02, 0.47, z + s2 * 0.025], 0.014, BELT, inn({ n: 3 }));
            if (K.hi) { for (const s2 of [-1, 1]) K.box(x0 + 0.01, 0.37, z + s2 * 0.2, 0.5, 0.13, 0.06, 0, SEAT, SEAT, true, IN);
              for (const s2 of [-1, 1]) K.plate([[x0 - 0.14, 0.46, z + s2 * 0.2], [x0 - 0.25, 0.46, z + s2 * 0.2], [x0 - 0.39, 0.92, z + s2 * 0.19], [x0 - 0.27, 0.9, z + s2 * 0.19]], 0.05, SEAT, IN);
              K.bar([x0 - 0.1, 0.455, z - 0.17], [x0 - 0.1, 0.455, z + 0.17], 0.014, BELT, inn({ n: 3 })); } }
          // the harness bar across behind the seats, its stays back to the deck (white tubes)
          K.bar([-0.86, 0.96, -0.84], [-0.86, 0.96, 0.84], 0.022, WH, inn({ n: 5 }));
          for (const sd of [-1, 1]) K.bar([-0.86, 0.96, sd * 0.5], [-1.6, 0.71, sd * 0.56], 0.02, WH, inn({ n: 3 }));
          // the three pedals hinged on the floor, the foot rest beside them
          for (const dz of [-0.1, 0, 0.1]) { face([[0.69, 0.315, DZ + dz - 0.03], [0.69, 0.315, DZ + dz + 0.03], [0.74, 0.47, DZ + dz + 0.03], [0.74, 0.47, DZ + dz - 0.03]], dz > 0 ? PL3 : AL, [-0.9, 0.3, 0], IN); }
          face([[0.66, 0.315, DZ - 0.24], [0.66, 0.315, DZ - 0.17], [0.76, 0.46, DZ - 0.17], [0.76, 0.46, DZ - 0.24]], AL, [-0.9, 0.3, 0], IN);
          // on the tunnel: the tall sequential lever (its housing, the shaft, the knob), the upright hydraulic hand brake beside it (the
          // blue grip), the extinguisher along the tunnel on the passenger's side
          K.box(0.14, 0.44, -0.03, 0.2, 0.06, 0.12, 0, PL2, AL, true, IN);
          K.bar([0.15, 0.5, -0.03], [0.07, 0.8, -0.03], 0.011, AL, inn({ n: 3 }));
          K.box(0.065, 0.79, -0.03, 0.045, 0.05, 0.045, 0, WH, WH, true, IN);
          K.bar([-0.1, 0.44, 0.05], [-0.16, 0.76, 0.05], 0.012, AL, inn({ n: 3 }));
          K.bar([-0.16, 0.76, 0.05], [-0.185, 0.9, 0.05], 0.019, BLU, inn({ n: 5 }));
          K.cyl([0.42, 0.37, 0.2], [0.1, 0.37, 0.2], 0.05, RD, inn({ n: 6, capA: PL3, capB: RD }));
          // the doors' cards (inside each door, going with it): a flat panel, a lighter insert, the release's loop
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.9, dir = sd < 0 ? 'z' : '-z', oo = (x) => Object.assign({ inner: true, host }, x);
            K.rect(0.0, 0.61, z, 1.56, 0.44, PL, oo({ dir }));
            K.rect(-0.05, 0.66, z - sd * 0.003, 1.1, 0.16, PL2, oo({ dir }));
            K.rect(0.5, 0.74, z - sd * 0.004, 0.07, 0.05, AL, oo({ dir })); } }
        // ---- under the bonnet (docs/deli.md; seen once it opens, hangs or is off): RIS's own engine, a turbo four across the car ahead
        //      of the front axle, turned round: the alloy block down to its sump, the head, the blue cam cover; the exhaust's collector
        //      forward and up to the big turbo between the engine and the radiator, its cone filter beside it, the downpipe round the
        //      right end and back under the floor; the intake's plenum behind the head; the gearbox on the left end, the front
        //      differential behind the block with both half shafts and the shaft back into the tunnel (four driven wheels); the
        //      radiator, the intercooler behind the grille, the rails, the bulkhead, the small battery by it. The garage's hidden parts
        //      take the places of the stock ones (K.deli). High: the strut towers, the runners, the charge pipes, the shroud and fan
        //      (the inner block's limits: the big shapes only) ----
        { const o = { inner: true, part: 'body' }, ob = (n, x) => Object.assign({ n }, x || {}, o), od = (dir) => Object.assign({ dir }, o);
          const AL = [0.62, 0.63, 0.66], AL2 = [0.5, 0.51, 0.54], IR = [0.27, 0.28, 0.3], HO = [0.1, 0.1, 0.11], HO2 = [0.17, 0.17, 0.18], EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], ST = [0.15, 0.15, 0.16];
          const CV = [0.12, 0.3, 0.66], RDF = [0.7, 0.2, 0.13], RL = K.shade(P, 0.55), RL2 = K.shade(P, 0.7);
          const pipe = (pts, r, c, n) => { for (let i = 1; i < pts.length; i++) K.bar(pts[i - 1], pts[i], r, c, ob(n || 5)); };
          const ZS = [-0.21, -0.07, 0.07, 0.21];   // (the four cylinders, left to right)
          // the bulkhead
          K.rect(0.945, 0.6, 0, 1.5, 0.54, K.shade(P, 0.6), od('x'));
          // the four across the car: the alloy block down to its sump, the head, the cam cover
          K.box(1.55, 0.3, 0, 0.25, 0.3, 0.56, 0, AL2, AL2, true, o);
          K.box(1.55, 0.6, 0, 0.27, 0.1, 0.58, 0, AL, AL2, true, o);
          K.box(1.55, 0.7, 0, 0.21, 0.05, 0.54, 0, CV, K.shade(CV, 1.2), true, o);
          // the gearbox on the left end, the front differential behind the block, the half shafts out to the wheels, the shaft back into
          // the tunnel to the rear axle
          K.cyl([1.55, 0.46, -0.28], [1.52, 0.44, -0.56], 0.15, AL2, ob(6, { r2: 0.085, capA: null, capB: AL }));
          K.box(1.34, 0.3, -0.1, 0.16, 0.15, 0.24, 0, AL, AL2, true, o);
          for (const sd of [-1, 1]) K.bar([1.32, 0.37, -0.1 + sd * 0.12], [1.28, 0.345, sd * 0.73], 0.02, IR, ob(3));
          K.bar([1.26, 0.375, -0.06], [0.95, 0.38, 0], 0.04, IR, ob(4));
          // the exhaust, forward: the collector across under the ports, up to the turbo; the downpipe round the right end and back under
          // the floor
          K.bar([1.745, 0.55, -0.2], [1.745, 0.55, 0.22], 0.032, EX, ob(4));
          K.bar([1.75, 0.55, 0.19], [1.8, 0.58, 0.19], 0.036, EX, ob(4));
          pipe([[1.84, 0.6, 0.26], [1.82, 0.46, 0.4], [1.6, 0.33, 0.42], [1.2, 0.31, 0.38], [0.96, 0.31, 0.3]], 0.042, EX, 4);
          // the big turbo across the car between the engine and the radiator (the hot half on the right, the cold half on the left);
          // High: its pipe down round the radiator's left end to the intercooler
          K.deli('turbo', () => {
            K.cyl([1.84, 0.6, 0.26], [1.84, 0.6, 0.145], 0.075, EX, ob(6, { capA: EX, capB: EX }));
            K.cyl([1.84, 0.6, 0.145], [1.84, 0.6, 0.04], 0.085, AL, ob(6, { capA: AL2, capB: AL2 }));
            if (K.hi) pipe([[1.86, 0.53, 0.08], [1.88, 0.42, -0.3], [1.96, 0.37, -0.44], [2.08, 0.37, -0.45]], 0.035, AL, 4); });
          // the cone filter on the turbo's mouth
          K.deli('filter_zraka', () => K.cyl([1.84, 0.6, 0.04], [1.84, 0.6, -0.22], 0.06, RDF, ob(6, { r2: 0.08, capA: null, capB: AL })));
          // the intake behind the head: the plenum across
          K.cyl([1.3, 0.64, -0.27], [1.3, 0.64, 0.27], 0.055, AL, ob(6, { capA: AL2, capB: AL2 }));
          // the small racing battery low by the bulkhead on the left, on the rail
          K.deli('akumulator', () => K.box(1.06, 0.37, -0.52, 0.2, 0.16, 0.13, 0, HO, HO2, true, o));
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (stock: none)
          // the nose: the radiator, the intercooler across behind the grille
          K.box(2.0, 0.33, 0, 0.045, 0.35, 0.7, 0, AL2, HO, true, o);
          K.box(2.1, 0.27, 0, 0.06, 0.2, 0.84, 0, AL, AL2, true, o);
          // the rails
          for (const sd of [-1, 1]) K.box(1.52, 0.29, sd * 0.52, 1.14, 0.08, 0.07, 0, RL, RL2, true, o);
          // High: the strut towers, a runner from the plenum to every port, the charge pipe from the intercooler round the radiator's
          // right end and back over the downpipe to the plenum, the radiator's shroud and fan
          if (K.hi) {
            for (const sd of [-1, 1]) K.box(1.28, 0.44, sd * 0.62, 0.16, 0.32, 0.11, 0, K.shade(P, 0.6), K.shade(P, 0.8), true, o);
            for (const z of ZS) K.bar([1.42, 0.65, z], [1.33, 0.645, z], 0.03, AL2, ob(3));
            pipe([[2.08, 0.37, 0.45], [1.94, 0.42, 0.46], [1.7, 0.63, 0.44], [1.42, 0.66, 0.43], [1.32, 0.645, 0.3]], 0.035, AL, 4);
            K.rect(1.974, 0.505, 0, 0.64, 0.31, HO2, od('-x'));
            K.discX(1.97, 0.505, -0.16, 0.13, 8, HO, -1, o); } }
      },
    },
  });
})();
