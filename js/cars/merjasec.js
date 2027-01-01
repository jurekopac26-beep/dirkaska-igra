/* Vehicle 'merjasec' — MERJASEC V8: a modern four-door saloon with a big V8 and rear drive, made for drifting (invented; no real model).
   Signature features: 1) a long low four-door body, the B- and C-pillars black, the dark lower sides, 2) dark bolted-on overfenders on
   all four arches, 3) the power bulge on the long bonnet with two dark vents, 4) the wide grille, slim lamps and the splitter at the
   nose, 5) the ducktail on the boot lid's end, the slim lamps joined across the tail, four pipes in the dark diffuser. L 4.95 W 2.04
   H 1.40, wheelbase 2.90, overhangs F 1.03 R 1.03 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'merjasec', name: 'MERJASEC V8', cat: 'sportni', ord: 10, drive: 'FR',
    desc: 'Limuzina z V8 za drift: štiri vrata, široki blatniki, kratek rep in štirje izpuhi.',
    // the FR layer turned up for sliding, as the ŠAKAL D's (docs/novi-avti-2.md): a big slide for the same turn (tv), held long (out),
    // swung round by the power (pwr; under 300 W/kg its rear wheels may spin: spinK) and by a lift (liftP); a long heavy saloon: a little
    // slower to turn in (turn), more inertia (kI). The driving school's drift (tools/novi-avti-2/drift.js): Jezero 2208, Spa 502,
    // Bathurst 858 (ŠKORPIJON H 1998 / 202 / 836)
    phys: { mass: 1680, a: 1.4, b: 1.5, kI: 1.2, kw: 470, redline: 7200, idle: 750, gears: [3.0, 2.1, 1.6, 1.28, 1.05, 0.88], final: 3.9, rw: 0.35, cDrag: 0.44, len: 4.95, wid: 2.04, steerMax: 0.78,
      tracK: 1.1, brakeK: 1.05, spinK: 0.4 },
    arc: { amax: 1.76, kv: 2.0, rmin: 4.3 },
    csp: { bx: 0.18, coast: -0.035, thr: 0.03, liftP: 0.18, pwr: 0.16, out: 1.5, turn: 1.0, w: 1.0, tv: 1.35 },
    stats: { power: 10, grip: 7, weight: 3, drift: 10 },
    price: 95000, pk: 'ppo', field: ['merjasec'],
    sipe: [{ id: 'W', g: 0, lx: 0.25, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.65, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.12, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.12, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.27, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.27, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'v8', hz: 0.95, loud: 1.15 },
    expect: { t100: [3.05, 3.45], vmax: [235, 251], latG: [2.15, 2.25], d100: [21.9, 23.7] },   // (measured 3.25 / 243 / 2.20 / 22.8)
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the car's set and its own: each head lamp and each tail lamp a part of its own
    parts: { set: 'car', ht: 1.4, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: -0.6, y: 0.56 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: 0.6, y: 0.56 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.66, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.66, y: 0.86 },
      },
      over: { trunk: { lx: -0.86, y: 0.98 }, quarterL: { h: 0.11 }, quarterR: { h: 0.11 }, mirrorL: { lx: 0.33 }, mirrorR: { lx: 0.33 } } },   // (the boot lid: the deck behind the rear glass; the quarters with their overfenders; the mirrors by the windscreen's foot)
    // where the garage's parts go (js/deli.js, look units): the wing on the boot lid's end, in the boot lid's part (in place of the
    // ducktail); the head lamps where the slim lamps are, in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -2.4, w: 0.84, part: 'trunk', front: -2.02 },
      zarometi: { x: 2.42, y0: 0.56, lean: 0, zc: 0.62, yc: 0.56, s: 0.36, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
      // (js/deli/spredaj.js) the kit round the nose and the tail (in place of the splitter and the diffuser), its skirts between the
      // arches; the bonnet from the cowl to the nose (in place of the bulge and its vents); the grille in the wide mouth; the
      // indicators beside it, ahead of the front wheels, on the tail's face and the mirrors; the rally lamps
      aero: { xf: 2.42, xr: -2.53, w: 0.84, yf: 0.23, yr: 0.3, sill: [-1.0, 0.9], archIn: 0.006, ws: 0.98, ys: 0.28, exh: [0.59, 0.05] },
      hauba: { x0: 1.1, x1: 2.24, w: 0.76, bulge: 0.8, bends: [1.95] },
      maska: { x: 2.423, y0: 0.38, lean: 0, yc: 0.38, w: 1.3, h: 0.24, comb: 1.4, part: 'bumperF' },
      zmigavci: { front: { x: 2.423, y: 0.47, z: 0.74, w: 0.12, h: 0.03, part: 'bumperF' }, side: { x: 2.02, y: 0.6, z: 0.985, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.532, y: 0.5, z: 0.68, part: 'bumperR' }, mirror: { x: 0.8755, y: 1.0, z: 1.0, w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [2.425, 0.38, 0.3], nose: [2.41, 0.66], intake: [2.425, 0.38, 1.3, 0.24], roof: [0.12, 0.6], pod: [2.4, 0.66, 0.86, 0.62], part: 'bumperF' },
      // (js/deli/zadaj.js) the slim lamps' outline on the corners and the bar between them, the four pipes' place (the silencer up
      // against the boot's floor), the boot lid, the hooks, the mudflaps
      zadnje_luci: { x: -2.515, zc: 0.68, yc: 0.86, w: 0.14, h: 0.3, shape: [[-0.15, -0.045], [-0.15, 0.045], [0.15, 0.045], [0.15, -0.045]], hosts: ['tailL', 'tailR'],
        bar: { x: -2.532, y: 0.86, w: 0.5, part: 'trunk' } },
      auspuh: { x: -2.56, y: 0.27, z: 0.59, r: 0.05, len: 0.2, part: 'bumperR', drum: 0.262, pipe: 0.264 },
      prtljaznik: { x: [-2.44, -1.985], w: 0.76, part: 'trunk' },
      vlecne_kljuke: { f: [2.423, 0.36, -0.74], r: [-2.532, 0.42, 0.25] },
      lovilci_blata: { x: [0.9, -1.98], z: [0.68, 0.96], y: [0.36, 0.07], sill: [-0.98, 0.88, 0.28, 0.96], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      // (js/deli/streha.js) the long roof between the windscreen's top and the rear glass, the louvres on that glass
      streha: { x0: -1.17, x1: 0.14, xf: 0.12, xr: -1.1 },
      stresna_zajemalka: { x: 0.1, z: 0, back: -1.12 },
      antena: { x: -1.05, z: 0.45, fin: [-1.08, -0.31], side: true, front: [0.05, 0.48], whip: -0.5 },
      zaluzije: { x0: -1.9, y0: 1.037, x1: -1.25, y1: 1.3376, w: 0.58, part: 'body' },
      // (js/deli/bok.js) the mirrors, the front doors (up to the black B-pillar), the brakes, the nuts
      ogledala: { x: 0.82, y: 1.0, z: 1.0, w: 0.11, h: 0.085, d: 0.15 },
      vrata: { x: [-0.12, 0.96], y: [0.5, 0.86], handle: [0.42, 0.84, 0.985, 0.13, 0.025], win: [[0.02, 0.07], [0.6, 0.07], [0.12, 0.9], [0.02, 0.9]], lexOut: -0.001,
        zadaj: { host: ['quarterL', 'quarterR'], x: [-1.185, -0.16], handle: [-1.02, 0.84, 0.99, 0.13, 0.025], win: [[-1.05, 0.07], [-0.13, 0.07], [-0.13, 0.9], [-1.05, 0.9]], rubSide: true } },
      zavore: { s: 1 }, matice: { k: 5, r: 0.2 },
      // (js/deli/barve.js) the paint, the stripes outboard of the bonnet's vents, the stickers clear of the start number on the rear
      // doors, the sun strip, the filler, the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.44, 0.59], x: [[-2.44, -2.0], [-1.17, 0.14], [1.06, 2.26]] },
      nalepke: { side: [[0.02, 0.85], [1.95, 2.2], [-2.35, -2.05]], y: [0.52, 0.68], hood: { x: [1.15, 2.1], z: [0.47, 0.72] }, roof: { x: [-1.05, -0.3] } },
      soncni_pas: { x: [0.2, 0.34] }, zamasek: { x: -1.35, y: 0.87, z: 0.979, r: 0.04 },
      celjusti: { r: [0.075, 0.15], a: [70, 125] },
      // (js/deli/skriti.js) round the V8: the filter and the battery where the stock air box and battery are, the turbo between the
      // block and the radiator, the control box on the firewall; the struts and the bars at the wheels
      filter_zraka: { x: 1.92, y: 0.54, z: -0.55 }, akumulator: { x: 2.03, y: 0.293, z: 0.59 }, turbo: { x: 1.77, y: 0.39, z: 0.42, twin: [-0.01, 0.08], ic: [2.205, 0.36, 0] }, cip: { x: 1.145, y: 0.74, z: 0.2 },
      vzmeti: { in: 0.17, top: 0.78 }, amortizerji: { in: 0.17, top: 0.76 }, stabilizatorji: { in: 0.17, floor: [0.262, 0.3] }, dim_gum: { w: 0.3 },
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.40 / -1.50): one loft, the standard
    // regions split it into the parts. Seen from the chase camera: the ducktail and the lamp bar across the tail, the dark overfenders,
    // the four pipes, the long roof
    look: {
      budget: { outer: 1480, inner: 1400 }, budgetHi: { inner: 1750 },   // (outer: as js/avti-realizem.js gave it before; inner: the cabin, the engine's bay and the underside, drawn only once a door or the bonnet opens, a pane breaks or a part is off)
      body: { len: 4.95, wid: 2.04, roofY: 1.4,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.53, 0.86, 0.3, 0.82, 0.76, 0.92, 0.02, 'b', 0.11],    // the tail's face: the lamp bar along its top, the diffuser under it
          [-2.46, 0.93, 0.29, 0.86, 0.84, 0.98, 0.03, 'b', 0.1],         // the boot lid's end (under the ducktail)
          [-1.98, 0.97, 0.28, 0.88, 0.8, 1.0, 0.03, 'gr', 0.1],          // the rear glass's foot
          [-1.18, 0.98, 0.28, 0.92, 0.62, 1.37, 0.05, 'r', 0.1],         // the roof's rear edge
          [-0.3, 0.98, 0.28, 0.93, 0.62, 1.4, 0.05, 'r', 0.1],           // the roof's top
          [0.15, 0.98, 0.28, 0.92, 0.64, 1.37, 0.05, 'gf', 0.1],         // the windscreen's top
          [1.05, 0.99, 0.29, 0.88, 0.82, 0.95, 0.05, 'b', 0.1],          // its base (the cowl)
          [1.95, 0.99, 0.28, 0.82, 0.84, 0.88, 0.05, 'b', 0.09],         // the long bonnet over the front wheels
          [2.28, 0.94, 0.25, 0.72, 0.78, 0.78, 0.03, 'b', 0.08],         // the nose's top
          [2.42, 0.86, 0.23, 0.62, 0.7, 0.66, 0.02, 'b', 0.07]],         // the nose's face: the grille
        eye: { x: -0.4, y: 1.08 },
        engine: [1.6, 0.86],   // (the fire's seat over the V8: where K.engine's plain block had it)
      },
      wheels: { style: 'deep', w: 0.28, wR: 0.3, rim: [0.18, 0.18, 0.2], gap: 0.03 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13], RED = [0.62, 0.04, 0.06];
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
        // the B-pillar and the C-pillar's foot black (four doors), the dark lower side, the start number on the rear doors
        DC.band([[-0.12, 0], [0.0, 0], [0.0, 1], [-0.12, 1]], B, null, 0.01);
        DC.band([[-1.2, 0], [-1.06, 0], [-1.06, 1], [-1.2, 1]], B, null, 0.01);
        DC.side([[XA + 0.03, 0.3], [XB - 0.03, 0.3], [XB - 0.03, 0.48], [XA + 0.03, 0.48]], DK, null, 0.006);
        for (const sd of [-1, 1]) K.number(-0.62, 0.66, sd * 0.99, 0.3, { dir: sd < 0 ? '-z' : 'z' });
        K.deli('vrata2', () => {});   // (the rear doors: stock none of their own; mounts.vrata.zadaj)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(0.42, 0.84, sd * 0.985, 0.13, 0.025, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });   // the handles (the garage's doors with their own: mounts.vrata)
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});   // (stock: none)
        // the dark bolted-on overfenders on all four arches
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.38, 0.47, sd * 0.92, sd * 1.02, DK);
        // the long bonnet: the power bulge with its two dark vents
        // (the garage's bonnet in their place: mounts.hauba)
        K.part('hood', () => K.deli('hauba', () => { K.box(1.45, 0.86, 0, 0.9, 0.06, 0.54, 0, K.shade(P, 0.92));
          for (const sd of [-1, 1]) DC.top([[1.2, sd * 0.32], [1.7, sd * 0.32], [1.7, sd * 0.45], [1.2, sd * 0.45]], DK, 0.004); }));
        // the nose: the slim lamps (each a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi), the black band
        // between them
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.42, 0.56, sd * 0.62, 0.05, { shape: 'rect', w: 0.36, h: 0.055, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.rect(2.425, 0.56, 0, 0.8, 0.035, B);
        // the front bumper: the wide grille, the splitter under it (the garage's in their places: mounts.maska, aero; its extra lamps)
        let lip = false;   // (the stock splitter drawn: no garage kit fitted, so the stock diffuser of the tail too)
        K.part('bumperF', () => {
          K.deli('maska', () => K.grille(2.423, 0.38, 0, 1.3, 0.24, { slats: 4 }));
          K.deli('aero', () => { K.box(2.34, 0.24, 0, 0.3, 0.04, 1.96, 0, DK); lip = true; });
          K.deli('relijske_luci', () => {});   // (stock: none)
        }, { hinge: [[2.3, 0.3, -0.8], [2.3, 0.3, 0.8]] });
        for (const id of ['zmigavci', 'vlecne_kljuke', 'lovilci_blata']) K.deli(id, () => {});   // (stock: none)
        // the tail: the ducktail on the boot lid's end (the garage's wing in its place: K.deli, mounts.krilo), the slim lamps on the
        // corners (each a part of its own) joined by the red bar across the boot lid
        K.part('trunk', () => K.deli('krilo', () => K.wingPlank(-2.34, 0.99, -2.55, 1.03, 0.03, -0.84, 0.84, P)));
        // (the garage's lamps and bar in their place: mounts.zadnje_luci; its boot lid, none stock: mounts.prtljaznik)
        K.deli('zadnje_luci', () => { K.rect(-2.532, 0.86, 0, 1.0, 0.03, RED, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.532, 0.86, sd * 0.68, 0.34, 0.09, B, { dir: '-x', part: tp }); K.tailLamp(-2.536, 0.86, sd * 0.68, 0.3, 0.06, { host: tp }); } });
        K.part('trunk', () => K.deli('prtljaznik', () => {}));
        K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena', 'zaluzije']) K.deli(id, () => {}); });   // (stock: none; the garage's on the roof and the rear glass)
        // the rear bumper: the dark diffuser, four pipes
        K.part('bumperR', () => {
          if (lip) K.box(-2.46, 0.15, 0, 0.14, 0.14, 1.4, 0, DK);
          K.deli('auspuh', () => { for (const z of [-0.66, -0.52, 0.52, 0.66]) K.exhaust(-2.56, 0.27, z, 0.05, 0.2); });   // (the garage's in their place: mounts.auspuh)
        }, { hinge: [[-2.4, 0.3, -0.8], [-2.4, 0.3, 0.8]] });
        // the black mirrors
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.82, 1.0, sd * 1.0, { col: B }); });   // (the garage's in their place: mounts.ogledala)
        K.hinge('hood', [1.05, 0.96, -0.6], [1.05, 0.96, 0.6]);
        K.hinge('trunk', [-1.98, 0.99, -0.6], [-1.98, 0.99, 0.6]);
        K.hinge('doorL', [0.98, 0.42, -0.97], [0.98, 0.88, -0.97]); K.hinge('doorR', [0.98, 0.42, 0.97], [0.98, 0.88, 0.97]);
        // ---- the underside, for the garage's view from below (the lift): no paint on it, never crushed (sub-range 'dno' of the body, in the inner block: the outer shell stays as it was). A V8
        //      in the nose and rear drive. From the nose: the undertray between the front wheels with the engine's guard plate, the front
        //      cross-member with the lower arms, the bell housing and the gearbox in the tunnel's mouth, the cabin's pan between the sills
        //      with the tall drive tunnel up its middle (the prop shaft in it), the two exhaust pipes beside the tunnel, each with a centre
        //      silencer, rising over the rear axle in the raised channel, the differential with its half shafts and the lower arms, the boot's
        //      floor with the fuel tank between the two rear silencers (these go with the rear bumper, as the four tips; under a
        //      garage exhaust only the pipes on into its own drum, mounts.auspuh). Visoki: the gearbox's cross-member, the rear arms, the silencers' hangers, the coils and the dampers at the wheels, the anti-roll
        //      bars (not under the garage's: vzmeti, amortizerji, stabilizatorji), the steering rack, the heat shields (trimmed with the cabin and the
        //      engine's bay to the inner block's limits: look.budget) ----
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055];
          const hi = K.hi, FT = K.fitted || {}, FX = K.arches[0].x, RX = K.arches[1].x, WZ = 0.66, FY = 0.28, TY = 0.4, TW = 0.13, RY = 0.44, BY = 0.3;   // (WZ: the wheel houses' inner walls; the floor's, the tunnel's, the axle channel's and the boot floor's heights; TW: the tunnel's half width)
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || PAN, [0, -1, 0]);   // (a strip of the floor from x0 to x1, from z0 to z1, seen from below)
          const wall = (x, y0, y1, w, dir) => fc([[x, y0, -w], [x, y1, -w], [x, y1, w], [x, y0, w]], PAN, [dir, 0, 0]);   // (a step in the floor, across the car)
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, [0, -1, 0]);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          K.part('body', () => {
            pan(1.78, 0.262, 2.28, 0.25, -0.9, 0.9, PAN2); pan(1.02, FY, 1.78, 0.262, -WZ, WZ, PAN2);   // the undertray: under the nose, between the front wheels
            for (const sd of [-1, 1]) { pan(-1.12, FY, 1.02, FY, sd * TW, sd * 0.96);   // the cabin's pan, each side of the tunnel
              fc([[-1.12, FY, sd * TW], [1.02, FY, sd * TW], [1.02, TY, sd * TW], [-1.12, TY, sd * TW]], PAN, [0, 0, -sd]); }   // (the tunnel's walls)
            pan(-1.12, TY, 1.02, TY, -TW, TW, PAN2);   // the tunnel's roof
            wall(-1.12, FY, RY, WZ, -1); pan(-1.88, RY, -1.12, RY, -WZ, WZ, PAN2); wall(-1.88, BY, RY, WZ, 1);   // the channel over the rear axle
            pan(-2.39, BY, -1.88, BY, -0.9, 0.9);   // the boot's floor, to the bumper
            tub(1.5, 2.12, 0, 0.36, 0.2, 0.255, 0.04, ALU2, ALU);   // the engine's guard plate, under the sump's nose and the radiator
            tub(FX - 0.07, FX + 0.07, 0, 0.5, 0.205, 0.265, 0.012, STL);   // the front cross-member
            tub(0.42, 1.3, 0, 0.08, 0.21, 0.38, 0.04, ALU, ALU2);   // the bell housing and the gearbox, into the tunnel
            if (hi) { K.box(0.5, 0.19, 0, 0.06, 0.022, 0.52, 0, STL); }   // the gearbox's cross-member, across the tunnel's mouth
            K.bar([0.42, 0.29, 0], [RX + 0.3, 0.31, 0], 0.035, STL, { n: 4 });   // the prop shaft
            K.cyl([RX, 0.31, -0.13], [RX, 0.31, 0.13], 0.12, ALU2, { n: 6 });   // the differential, its nose
            tub(-2.32, -1.95, 0, 0.4, 0.2, BY, 0.03, [0.13, 0.13, 0.14], [0.16, 0.16, 0.17]);   // the fuel tank under the boot, between the silencers
            for (const sd of [-1, 1]) {
              K.bar([RX, 0.31, sd * 0.13], [RX, 0.35, sd * 0.73], 0.022, STL, { n: 3 });   // the half shafts
              if (hi) { K.bar([RX + 0.22, 0.26, sd * 0.25], [RX, 0.3, sd * 0.73], 0.022, STL, { n: 3 }); }   // the rear lower arms
              K.bar([FX, 0.235, sd * 0.45], [FX, 0.28, sd * 0.74], 0.022, STL, { n: 3 });   // the front lower arms
              // the exhaust, one line a bank: from the down pipe under the floor beside the tunnel, the centre silencer, over the axle
              K.bar([1.04, 0.3, sd * 0.26], [0.25, 0.235, sd * 0.27], 0.03, EXH, { n: 3 });
              K.cyl([0.25, 0.235, sd * 0.27], [-0.45, 0.235, sd * 0.27], 0.055, EXH, { n: 4 });
              K.bar([-0.45, 0.235, sd * 0.27], [-1.12, 0.25, sd * 0.3], 0.03, EXH, { n: 3 });
              K.bar([-1.12, 0.25, sd * 0.3], [RX, 0.4, sd * 0.42], 0.03, EXH, { n: 3 });
              K.bar([RX, 0.4, sd * 0.42], [-1.93, 0.245, sd * 0.59], 0.03, EXH, { n: 3 });
            }
            if (hi) {
              for (const sd of [-1, 1]) {
                // the coils and the dampers: the front struts between the wheel house's wall and the tyre, the rear ones on the lower arms under the channel
                if (!FT.vzmeti) { K.cyl([FX, 0.34, sd * 0.7], [FX, 0.62, sd * 0.7], 0.03, STL, { n: 4, capA: null, capB: null }); K.cyl([RX + 0.05, 0.3, sd * 0.54], [RX + 0.05, RY, sd * 0.54], 0.05, STL, { n: 5, capA: null, capB: null }); }
                if (!FT.amortizerji) { K.cyl([FX, 0.29, sd * 0.7], [FX, 0.64, sd * 0.7], 0.02, [0.3, 0.3, 0.32], { n: 3, capA: null, capB: null }); K.cyl([RX - 0.09, 0.31, sd * 0.62], [RX - 0.09, RY, sd * 0.62], 0.024, [0.3, 0.3, 0.32], { n: 3, capA: null, capB: null }); }
                pan(-0.5, FY - 0.004, 0.3, FY - 0.004, sd * 0.19, sd * 0.36, ALU);   // the heat shields over the centre silencers
              }
              if (!FT.stabilizatorji) { K.bar([FX - 0.13, 0.25, -0.66], [FX - 0.13, 0.25, 0.66], 0.011, STL, { n: 3 }); K.bar([RX - 0.18, 0.31, -0.6], [RX - 0.18, 0.31, 0.6], 0.011, STL, { n: 3 }); }   // the anti-roll bars
              K.cyl([FX - 0.16, 0.25, -0.3], [FX - 0.16, 0.25, 0.3], 0.018, ALU2, { n: 4, capA: null, capB: null });   // the steering rack
            }
          }, { sub: 'dno', noCrush: true, inner: true });
          K.part('bumperR', () => { for (const sd of [-1, 1]) {
            if (FT.auspuh) { K.cyl([-1.93, 0.245, sd * 0.59], [-2.2, 0.266, sd * 0.565], 0.03, EXH, { n: 4 }); continue; }   // (a garage exhaust: the line on into its drum)
            K.cyl([-1.93, 0.245, sd * 0.59], [-2.37, 0.245, sd * 0.59], 0.06, EXH, { n: 4 });   // the rear silencers, each behind its two tips
            if (hi) { K.bar([-2.0, 0.245, sd * 0.59], [-2.0, BY, sd * 0.59], 0.014, RUB, { n: 3 }); }   // their hangers up to the boot's floor
            if (hi) { pan(-2.36, BY - 0.004, -1.94, BY - 0.004, sd * 0.5, sd * 0.68, ALU); }   // (Visoki: the heat shield)
          } }, { sub: 'dno', inner: true }); }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off; nothing of it in the outer shell, the
        //      mounts or the parts): the cabin of a sports saloon on the KOLIBRI's level: the carpet and the drive tunnel, the dashboard
        //      with its two dials, the screen, the vents and the glovebox, the wheel, two buckets and the bench in tan leather with dark
        //      bolsters, the console with the short lever, the arm rest and the hand brake, the pedals, the doors' cards, the pillars'
        //      posts. Nothing higher than the old seats' backs (1.12 in front, 1.06 behind): the roof's room to cave in stays as it was ----
        { const hi = K.hi, IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.24, 0.24, 0.25], SEAT = [0.5, 0.31, 0.17], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], ALU = [0.5, 0.51, 0.54], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          // a flat polygon facing out (its winding turned to the side out points to)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          // the carpet over the floor, the drive tunnel up the middle (rear drive: a tall one)
          face([[-1.75, 0.315, 0.95], [0.95, 0.315, 0.95], [0.95, 0.315, -0.95], [-1.75, 0.315, -0.95]], CARP, [0, 1, 0], IN);
          K.box(0.1, 0.31, 0, 1.7, 0.145, 0.28, 0, CARP, CARP, true, IN);
          // the dashboard: one skin across, its face falling to the knees; the binnacle over the two dials on the driver's side (left:
          // their needles), the screen in the middle with the two vents (Visoki: the heater's three knobs under them), the round
          // vents at the ends, the glovebox's lid
          const prof = (z) => [[1.05, 0.88], [0.81, 0.845], [0.7, 0.82], [0.66, 0.74], [0.69, 0.6], [0.87, 0.56], [1.03, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.9, 0.9].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.42;
          K.box(0.75, 0.835, DZ, 0.16, 0.07, 0.38, 0, PL, PL, true, IN);
          for (const dz of [-0.075, 0.075]) { const z = DZ + dz, r = 0.055;
            K.discX(0.666, 0.79, z, r, 8, BLK, -1, IN);
            face([[0.664, 0.786, z - 0.003], [0.664, 0.794, z + 0.003], [0.664, 0.83, z + (dz < 0 ? 0.026 : -0.016)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.69, 0.6, 0, 0.06, 0.23, 0.32, 0, PL2, PL2, true, IN);
          face([[0.658, 0.755, -0.13], [0.658, 0.755, 0.13], [0.658, 0.825, 0.13], [0.658, 0.825, -0.13]], BLK, BK, IN);
          face([[0.656, 0.762, -0.12], [0.656, 0.762, 0.12], [0.656, 0.818, 0.12], [0.656, 0.818, -0.12]], [0.16, 0.34, 0.5], BK, IN);
          face([[0.6555, 0.772, -0.1], [0.6555, 0.772, -0.02], [0.6555, 0.808, -0.02], [0.6555, 0.808, -0.1]], [0.5, 0.72, 0.86], BK, IN);
          face([[0.6555, 0.772, 0.02], [0.6555, 0.772, 0.1], [0.6555, 0.782, 0.1], [0.6555, 0.782, 0.02]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.075, 0.075]) { face([[0.658, 0.69, dz - 0.055], [0.658, 0.69, dz + 0.055], [0.658, 0.735, dz + 0.055], [0.658, 0.735, dz - 0.055]], [0.03, 0.03, 0.035], BK, IN); }
          if (hi) for (const dz of [-0.08, 0, 0.08]) K.discX(0.658, 0.64, dz, 0.018, 5, ALU, -1, IN);
          for (const sd of [-1, 1]) K.discX(0.667, 0.78, sd * 0.8, 0.042, 6, [0.03, 0.03, 0.035], -1, IN);
          face([[0.678, 0.64, 0.22], [0.678, 0.64, 0.68], [0.668, 0.72, 0.68], [0.668, 0.72, 0.22]], PL2, BK, IN);
          // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), three spokes, the hub, the column
          { const C = [0.54, 0.93, DZ], ax = [0.6, -0.8], R = 0.17, rr = 0.018, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, ALU, inn({ n: 3 }));
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.048, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.72, 0.79, DZ], 0.03, PL, inn({ n: 4, capA: null, capB: null })); }
          // the front seats: buckets, tan leather, a headrest each (Visoki: the backs' dark bolsters, the belts across)
          for (const sd of [-1, 1]) { const z = sd * 0.42, x0 = 0.03;
            K.box(x0, 0.36, z, 0.48, 0.11, 0.42, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.25, 0.49, z - 0.19], [x0 - 0.25, 0.49, z + 0.19], [x0 - 0.39, 1.05, z + 0.17], [x0 - 0.39, 1.05, z - 0.17]], 0.09, SEAT, IN);
            if (hi) for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.52, z + s2 * 0.21], [x0 - 0.3, 0.54, z + s2 * 0.21], [x0 - 0.41, 0.96, z + s2 * 0.2], [x0 - 0.33, 0.96, z + s2 * 0.2]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.38, 0.99, z - 0.11], [x0 - 0.38, 0.99, z + 0.11], [x0 - 0.4, 1.11, z + 0.1], [x0 - 0.4, 1.11, z - 0.1]], 0.07, SEAT2, IN);   // (no higher than the old seats' backs: the roof's room to cave in)
            if (hi) K.bar([x0 - 0.34, 1.02, z + sd * 0.19], [x0 + 0.08, 0.5, z - sd * 0.14], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          // the rear bench between the wheel tubs (its cushion, its back; Visoki: two headrests), the parcel shelf under the rear glass
          K.box(-0.98, 0.36, 0, 0.46, 0.13, 1.36, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.2, 0.5, -0.68], [-1.2, 0.5, 0.68], [-1.32, 1.0, 0.66], [-1.32, 1.0, -0.66]], 0.08, SEAT, IN);
          if (hi) for (const sd of [-1, 1]) K.plate([[-1.31, 0.95, sd * 0.36 - 0.1], [-1.31, 0.95, sd * 0.36 + 0.1], [-1.33, 1.04, sd * 0.36 + 0.095], [-1.33, 1.04, sd * 0.36 - 0.095]], 0.06, SEAT2, IN);
          face([[-1.36, 0.9, 0.66], [-1.36, 0.9, -0.66], [-1.95, 0.89, -0.64], [-1.95, 0.89, 0.64]], PL, [0, 1, 0], IN);
          // the console on the tunnel: the short gear lever (its gaiter, the knob), the hand brake, the arm rest between the seats
          K.box(0.42, 0.455, 0, 0.46, 0.06, 0.26, 0, PL2, PL, true, IN);
          K.cyl([0.44, 0.515, 0], [0.44, 0.55, 0], 0.045, PL, inn({ r2: 0.02 }));
          K.bar([0.44, 0.53, 0], [0.42, 0.64, 0], 0.008, ALU, inn({ n: 3 }));
          K.box(0.418, 0.635, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.bar([0.32, 0.52, 0.085], [0.17, 0.59, 0.085], 0.013, PL3, inn({ n: 3 }));
          K.box(-0.06, 0.455, 0, 0.36, 0.11, 0.22, 0, SEAT2, SEAT, true, IN);
          // the pedals (no interior mirror: hanging from the roof it would hold the roof up, crash.test.mjs's roof field)
          for (const dz of [-0.1, 0, 0.1]) face([[0.85, 0.4, DZ + dz - 0.03], [0.85, 0.4, DZ + dz + 0.03], [0.87, 0.48, DZ + dz + 0.03], [0.87, 0.48, DZ + dz - 0.03]], ALU, [-0.9, 0.3, 0], IN);
          // the front doors' cards (inside each door, going with it): a tan insert, the arm rest, the pull, the speaker;
          // the rear doors' the same (with the side they are on)
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.93, oo = { inner: true, host }, ob = { inner: true }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.46, 0.66, z, 0.98, 0.42, PL, Object.assign({ dir }, oo));
            K.rect(0.4, 0.71, z - sd * 0.002, 0.74, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.36, 0.58, z - sd * 0.03, 0.54, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.72, 0.79, z - sd * 0.003, 0.09, 0.03, ALU, Object.assign({ dir }, oo));
            K.rect(0.74, 0.52, z - sd * 0.003, 0.16, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.rect(-0.56, 0.66, z, 0.9, 0.42, PL, Object.assign({ dir }, ob));
            K.rect(-0.56, 0.71, z - sd * 0.002, 0.66, 0.12, SEAT, Object.assign({ dir }, ob));
            K.rect(-0.3, 0.79, z - sd * 0.003, 0.09, 0.03, ALU, Object.assign({ dir }, ob));
            // the B- and the C-pillar's posts: a stripped shell's roof stands on them; inside the pillars as they lean in
            K.bar([-0.06, 0.9, sd * 0.9], [-0.06, 1.33, sd * 0.61], 0.035, PL, { n: 4, inner: true, part: 'body' });
            K.bar([-1.08, 0.9, sd * 0.88], [-1.1, 1.29, sd * 0.6], 0.035, PL, { n: 4, inner: true, part: 'body' }); } }
        // ---- the engine's bay (the inner block: drawn once the bonnet opens or a part is off): the saloon's own engine, a 90-degree V8
        //      lengthways behind the front axle's line, driving the rear wheels. The crankcase, the two banks leaning out at 45 degrees
        //      (the block's iron, the aluminium heads, the red valve covers), the intake's plenum in the valley with its eight runners,
        //      the duct to the air box in the nose's left corner; the exhaust's collector under each head; the crank's pulley; the
        //      radiator behind the grille with its upper hose; the battery in the nose's right corner; the brake servo on the firewall
        //      before the driver, the coolant's tank on the other side; the strut towers, the firewall. Visoki: the sump, the exhaust's
        //      primaries and down pipes, the fuel rails, the throttle body, the alternator, the strut brace. Trimmed to the inner
        //      block's limits (look.budget) with the cabin and the underside. All of it under the bonnet's skin; the fire's seat
        //      (body.engine) where the plain block had it ----
        { const IN = { inner: true, part: 'body' }, inn = (n, x) => Object.assign({ n }, IN, x), hi = K.hi, od = (d) => Object.assign({ dir: d }, IN);
          const IR = [0.2, 0.2, 0.22], AL = [0.6, 0.61, 0.64], AL2 = [0.44, 0.45, 0.48], VC = [0.55, 0.07, 0.06], RB = [0.06, 0.06, 0.07], EX = [0.38, 0.32, 0.28], BT = [0.08, 0.08, 0.09], CR = [0.88, 0.86, 0.74], RD = [0.7, 0.1, 0.08];
          const X0 = 1.16, X1 = 1.84, CY = 0.46, q = Math.SQRT1_2, cylX = [1.27, 1.42, 1.57, 1.72];
          // a point of a bank: a along the cylinders' axis from the crank's line (up and out at 45 degrees), v across it (v > 0: to the valley)
          const bk = (sd, x, a, v) => [x, CY + (a + v) * q, sd * (a - v) * q];
          const slab = (sd, a0, a1, th, col, xa, xb) => K.plate([bk(sd, xa, a0, 0), bk(sd, xb, a0, 0), bk(sd, xb, a1, 0), bk(sd, xa, a1, 0)], th, col, IN);
          K.box(1.5, 0.36, 0, X1 - X0, 0.2, 0.3, 0, IR, IR, true, IN);                                                    // the crankcase
          if (hi) { K.box(1.46, 0.285, 0, 0.5, 0.075, 0.22, 0, BT, null, false, IN); }   // the sump
          for (const sd of [-1, 1]) { const st = sd * 0.012;                                                              // (the banks staggered, as on one crank)
            slab(sd, 0.1, 0.3, 0.15, IR, X0 + st, X1 + st);                                                               // the bank
            slab(sd, 0.3, 0.38, 0.16, AL, X0 + st, X1 + st);                                                              // its head
            slab(sd, 0.38, 0.43, 0.13, VC, X0 + 0.02 + st, X1 - 0.02 + st);                                               // the valve cover
            for (const x of cylX) { K.bar([x + st, 0.745, sd * 0.09], bk(sd, x + st, 0.35, 0.08), 0.027, AL, inn(3));     // the intake's runner
              if (hi) K.bar(bk(sd, x + st, 0.34, -0.08), [x + st - 0.05, 0.47, sd * 0.34], 0.019, EX, inn(3)); }                  // the exhaust's primary
            K.bar([1.72, 0.47, sd * 0.34], [1.2, 0.45, sd * 0.34], 0.03, EX, inn(3));                                     // the collector along the block
            if (hi) K.bar([1.2, 0.45, sd * 0.34], [1.07, 0.33, sd * 0.27], 0.03, EX, inn(3));                                     // the down pipe past the bell housing
            K.cyl([1.4, 0.7, sd * 0.66], [1.4, 0.84, sd * 0.66], 0.085, K.shade(P, 0.6), inn(4, { capA: null, capB: AL2 }));   // the strut tower
              if (hi) K.bar([1.24 + st, 0.775, sd * 0.125], [1.75 + st, 0.775, sd * 0.125], 0.009, AL, inn(3));                 // the fuel rail over the runners
          }
          K.box(1.49, 0.7, 0, 0.56, 0.09, 0.2, 0, AL, AL2, true, IN);                                                     // the plenum in the valley
          if (hi) { K.cyl([1.77, 0.745, 0], [1.86, 0.745, 0], 0.046, AL2, inn(6, { capA: null })); }   // the throttle body
          K.bar([1.86, 0.745, 0], [2.04, 0.64, -0.5], 0.046, RB, inn(3));                                                  // the duct
          K.deli('filter_zraka', () => K.box(2.05, 0.46, -0.6, 0.3, 0.2, 0.28, 0, BT, [0.15, 0.15, 0.16], true, IN));                             // the air box
          K.cyl([1.87, 0.42, 0], [1.905, 0.42, 0], 0.075, BT, inn(6, { capA: null, capB: AL2 }));                         // the crank's pulley
          if (hi) K.cyl([1.74, 0.45, 0.3], [1.9, 0.45, 0.3], 0.058, AL, inn(5, { capB: BT }));                                    // the alternator
          K.rect(1.062, 0.61, 0, 1.72, 0.62, [0.1, 0.1, 0.11], od('x'));                                                  // the firewall
          // the radiator behind the grille (its core, the tank along its top), the hoses: the upper from the thermostat, the lower to the pump
          K.box(2.25, 0.3, 0, 0.045, 0.38, 1.1, 0, AL2, AL, true, IN);
          K.rect(2.2265, 0.49, 0, 1.04, 0.34, [0.13, 0.13, 0.14], od('-x'));
          K.bar([1.85, 0.7, 0.07], [2.235, 0.66, 0.3], 0.023, RB, inn(3));
          // the battery ; the brake servo; the coolant's tank
          K.deli('akumulator', () => K.box(2.03, 0.46, 0.6, 0.26, 0.19, 0.17, 0, BT, [0.16, 0.16, 0.18], true, IN));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts, stock: none)
          K.cyl([1.065, 0.74, -0.42], [1.14, 0.74, -0.42], 0.105, BT, inn(6, { capA: null }));
          K.box(1.14, 0.64, 0.47, 0.13, 0.14, 0.16, 0, CR, BT, true, IN);
          if (hi) K.bar([1.4, 0.852, -0.66], [1.4, 0.852, 0.66], 0.013, AL, inn(3));                                      // (Visoki) the strut brace over the covers
        }
      },
    },
  });
})();
