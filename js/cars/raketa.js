/* Vehicle 'raketa' — RAKETA 16V: a late-1970s / 1980s square hot hatch, 16-valve four. Signature features: 1) a square three-door hatch
   with a flat bonnet and a steep tailgate, 2) four round headlamps of one size in a plain black grille, 3) a thin red line along the
   bumpers and over the skirts, 4) black wheel-arch extensions and side skirts down to the sills, 5) four-spoke alloy wheels. L 3.80
   W 1.63 H 1.40, wheelbase 2.40, overhangs F 0.78 R 0.62 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'raketa', name: 'RAKETA 16V', cat: 'mali', ord: 3, drive: 'FF',
    desc: 'Oglat hot hatch iz 80-ih: štirje okrogli žarometi, rdeča črta na odbijačih in pragovih.',
    // the driving the LEV S's (js/cars/levs.js: its engine, gears, mass, grip, handling layer and sound), on the RAKETA's own body and wheels:
    // its smaller wheels (rw 0.29, the LEV S's 0.32) turned by a shorter final drive (4.2 x 0.29 / 0.32), so the same speed at the same revs
    phys: { mass: 1080, a: 1.12, b: 1.28, kI: 1.12, kw: 250, redline: 7600, idle: 950, gears: [3.4, 2.15, 1.55, 1.2, 0.98, 0.83], final: 3.806, rw: 0.29, cDrag: 0.4, len: 3.8, wid: 1.63, steerMax: 0.64 },
    arc: { amax: 1.8, kv: 2.1, rmin: 4.1 },
    csp: { bx: 0.15, coast: -0.099, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },   // (the FF layer: pivots on the brakes, the throttle pulls it straight)
    stats: { power: 7, grip: 8, weight: 8, drift: 4 },
    price: 14000, pk: 'ta1', field: ['raketa'],
    snd: { kind: 'i4', hz: 1.15, turbo: 0, loud: 1 },
    expect: { t100: [3.02, 3.55], vmax: [228, 243], latG: [2.3, 2.4], d100: [22.7, 25.1] },   // (the LEV S's)
    partNames: { headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamp', tailR: 'right tail lamp', plate: 'number plate',
      wiperFront: 'windscreen wiper', wiperRear: 'rear wiper' },
    parts: { set: 'car', ht: 1.4, y0: 0.2,
      extra: {
        // (each side's pair of head lamps a part of its own (out of the grille: it stays); the tail lamps with their black surrounds; the
        // number plate and the rear wiper mounted on the tailgate (on: they turn with it, go with it); the wipers on the cowl)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.99, lz: -0.64, y: 0.632 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.08, lx: 0.99, lz: 0.64, y: 0.632 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.98, lz: -0.74, y: 0.69 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -0.98, lz: 0.74, y: 0.69 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.25, h: 0.02, lx: -0.98, lz: 0, y: 0.555, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.25, h: 0.03, lx: -0.935, lz: 0, y: 1.085, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.27, lz: -0.1, y: 0.94 },
      },
      over: { trunk: { lx: -0.95, y: 0.94 } } },   // (the hatch's tailgate: at the tail, where the look has it)
    // where the garage's parts go (js/deli.js, look units): the wing over the roof's back edge (no part of its own: the body's); the head
    // lamps, one unit a side over the two round lamps' place, standing 2.6 cm out of the grille (the user's: they look out more than other
    // cars' lamps; the ring reaches back to it), in the lamps' parts; the rims on its wheels
    mounts: {
      krilo: { x: -1.64, w: 0.64, part: 'body' },
      zarometi: { x: 1.9, y0: 0.632, lean: 0, zc: 0.525, yc: 0.632, s: 0.85, hosts: ['headL', 'headR'], depth: 0.045 },
      platisca: {},
      // (sklop 2 · spredaj, js/deli/spredaj.js) the bumpers' faces and feet (the chin spoiler the stock lip), the sills between the arches;
      // the flat bonnet between its shut lines; the grille's middle between the inner lamps (over the stock grille: it stays); the
      // indicators in the front bumper's ends, the repeaters on the front wings (none stock); the extra lamps beside the plate, before the
      // grille, on the chin spoiler, at the roof's front, in a pod standing on the bumper
      aero: { xf: 1.905, xr: -1.905, w: 0.76, yf: 0.27, yr: 0.27, sill: [-0.936, 0.78], ws: 0.79, ys: 0.24, lipF: [1.79, 0.205, 0.16, 0.065, 1.42], exh: [-0.45, 0.032] },
      hauba: { x0: 0.56, x1: 1.78, w: 0.62 },
      maska: { x: 1.87, y0: 0.63, lean: 0, yc: 0.63, w: 0.62, h: 0.2 },
      zmigavci: { front: { x: 1.908, y: 0.36, z: 0.68, w: 0.16, h: 0.06, part: 'bumperF' }, side: { x: 0.64, y: 0.66, z: 0.8, host: 'body' },
        rear: { x: -1.905, y: 0.34, z: 0.69, part: 'bumperR' }, mirror: { x: 0.4355, y: 0.925, z: 0.88, w: 0.12, parts: ['mirrorL', 'mirrorR'] } },
      relijske_luci: { bumper: [1.905, 0.375, 0.45], nose: [1.87, 0.63], intake: [1.862, 0.63, 0.85, 0.2], roof: [-0.17, 0.55], pod: [1.885, 0.3, 0.52, 0.62], foot: 0.45, part: 'bumperF' },
      // (js/deli/zadaj.js) the tail lamps' room in their black surrounds, the band across the tailgate between them; the exhaust under the
      // rear bumper (on the left); the tailgate's upright panel over the plate (the loft's end cap: face) and its glass; the tow points;
      // the flaps behind the arches
      zadnje_luci: { x: -1.846, zc: 0.6, yc: 0.69, w: 0.14, h: 0.3, s: 1.15, shape: [[-0.17, 0.09], [-0.17, -0.09], [0.17, -0.09], [0.17, 0.09]], hosts: ['tailL', 'tailR'], bar: { x: -1.866, y: 0.69, w: 0.42, h: 0.04, part: 'trunk' } },
      auspuh: { x: -1.86, y: 0.24, z: 0.45, r: 0.032, len: 0.2, part: 'body', drum: 0.243, pipe: 0.255 },
      prtljaznik: { x: [-1.86, -1.82], glass: -1.66, w: 0.4, face: [-1.86, 0.625, 0.92], part: 'trunk' },
      vlecne_kljuke: { f: [1.905, 0.355, 0.3], r: [-1.905, 0.33, 0.53], underPod: true },
      lovilci_blata: { x: [0.78, -1.624], z: [0.58, 0.78], y: [0.33, 0.08], sill: [-0.9, 0.75, 0.275, 0.783], part: 'body' },
      // (js/deli/streha.js) the roof from the wing's leading edge to the windscreen's top; the scoop's mouth; the aerials (none stock: in
      // the body); the louvres over the tailgate's glass (its foot and top)
      streha: { x0: -1.42, x1: -0.12, xf: -0.16, xr: -1.3 },
      stresna_zajemalka: { x: -0.2, z: 0 },
      antena: { x: -1.1, z: 0.42, fin: [-1.38, 0], front: [-0.22, 0.45], whip: -0.72, part: 'body' },
      zaluzije: { x0: -1.81, y0: 0.99, x1: -1.66, y1: 1.32, w: 0.55 },
      // (js/deli/bok.js) the stock mirrors, the doors inside their shut lines, the handles on the skin, the door glass from the B-pillar to
      // the A-pillar's line
      ogledala: { x: 0.41, y: 0.95, z: 0.88, w: 0.11, h: 0.085, d: 0.15, z0: 0.755 },
      vrata: { x: [-0.67, 0.48], y: [0.34, 0.86], handle: [-0.5, 0.79, 0.8, 0.15, 0.028],
        win: [[-0.6, 0.07], [0.48, 0.07], [0.14, 0.9], [-0.6, 0.9]], frame: [-0.62, -0.6, 0.9, 0.98] },
      zavore: { s: 1 },
      matice: { k: 4, r: 0.2 },
      // (sklop 3 · barve, js/deli/barve.js) the stripes over the bonnet, the roof and the tailgate; the decals above the skirts, on the
      // bonnet and the roof; the sun strip on the windscreen's top; the calipers; the fuel cap on the right rear quarter (stock)
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.25, 0.38], x: [[-1.64, -0.12], [0.5, 1.86]] },
      nalepke: { side: [[-0.55, 0.36], [0.52, 0.72], [-0.9, -0.76]], y: [0.5, 0.72], hood: { x: [1.05, 1.6], z: [0.26, 0.5] }, roof: { x: [-1.4, -0.2] } },
      soncni_pas: { x: [-0.11, 0.03] }, zamasek: { x: -1.38, y: 0.74, z: 0.806, r: 0.05 },
      celjusti: { r: [0.081, 0.15], a: [70, 125] },
      // (sklop 3 · skriti deli, js/deli/skriti.js) round the transverse four in the bay (the battery on its floor ahead of the front
      // wheel, the filter beside the engine, the turbo before it, the chip at the firewall); the struts and bars at the wheels
      filter_zraka: { x: 0.9, y: 0.6, z: -0.42 }, akumulator: { x: 1.6, y: 0.318, z: 0.44, back: true }, turbo: { x: 1.49, y: 0.45, z: 0.2 }, cip: { x: 0.85, y: 0.66, z: 0.15 },
      vzmeti: { in: 0.13, top: 0.66 }, amortizerji: { in: 0.13, top: 0.66 }, stabilizatorji: { in: 0.13, floor: 0.245 }, dim_gum: {},
    },
    // the look: a loft through the sections below (look units = metres: body.len / wid are the vehicle's), the standard regions split it into
    // the parts (bumpers, bonnet, tailgate with its glass, fenders, quarters, doors with their glass), the details on top (KIT API v1, render.js)
    look: {
      body: { len: 3.8, wid: 1.63, roofY: 1.4,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-1.86, 0.76, 0.3, 0.84, 0.7, 0.93, 0.01, 'b', 0.12],    // the tail: the tailgate's lower panel ends at its top
          [-1.82, 0.78, 0.29, 0.86, 0.71, 0.97, 0.02, 'gr', 0.11],     // the tailgate's glass, nearly upright
          [-1.64, 0.8, 0.27, 0.87, 0.64, 1.34, 0.03, 'r', 0.1],        // the roof's back edge
          [-0.95, 0.8, 0.24, 0.87, 0.65, 1.37, 0.03, 'r', 0.1],
          [-0.12, 0.8, 0.24, 0.86, 0.65, 1.37, 0.03, 'gf', 0.1],       // the windscreen's top
          [0.5, 0.8, 0.25, 0.85, 0.76, 0.92, 0.02, 'b', 0.1],          // the windscreen's base (the cowl)
          [1.4, 0.8, 0.27, 0.83, 0.77, 0.88, 0.02, 'b', 0.11],         // the flat bonnet
          [1.8, 0.79, 0.29, 0.81, 0.75, 0.84, 0.01, 'b', 0.12],
          [1.86, 0.76, 0.3, 0.78, 0.72, 0.81, 0.01, 'b', 0.12]],       // the nose: the grille's face
        eye: { x: -0.6, y: 1.16 },
      },
      wheels: { style: 'std', spokes: 4, w: 0.185, rim: [0.58, 0.59, 0.62], cap: [0.2, 0.2, 0.22], gap: 0.06, seg: 32, segHi: 64 },
      hi: true, budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      build(K) {
        const P = K.paint, B = K.black, R = K.rgb(0xe8201a), G = K.GLASS, D = [0.09, 0.09, 0.1];
        // the shell: the paint; the glass (windscreen, side windows, the tailgate's window); the sills black from arch to arch (the skirts
        // run down to them: a side decal stops at the flat side's foot, the tuck under it is the loft's), dark under the bumpers' corners
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? B : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const D2 = L.decal, X0 = K.arches[1].x + K.arches[1].half + 0.03, X1 = K.arches[0].x - K.arches[0].half - 0.03;
        // the window frames and pillars (black), the A-pillars in paint
        D2.band([[-1.62, 0], [0.5, 0], [0.5, 0.07], [-1.62, 0.07]], B, null, 0.008);                 // along the belt
        D2.band([[-1.62, 0.92], [-0.12, 0.92], [-0.12, 1], [-1.62, 1]], B, null, 0.008);             // under the roof's edge
        D2.band([[-0.74, 0], [-0.6, 0], [-0.6, 1], [-0.74, 1]], B, null, 0.01);                      // the B-pillar
        D2.band([[-1.62, 0], [-1.4, 0], [-1.46, 1], [-1.62, 1]], P, null, 0.01);                     // the C-pillar's front edge (the quarter window ends)
        D2.band([[0.18, 0.7], [0.5, 0.04], [0.5, 1], [0.12, 1]], P, null, 0.01);                     // the A-pillar's foot
        // the side: black skirts along the sills up to the bumpers' tops, the red line in them (2.5 cm, black either side: it reads on any
        // paint, the bumpers' at the same height), from arch to arch; the door's handle; the fuel cap (right)
        D2.side([[X0, 0.33], [X1, 0.33], [X1, 0.45], [X0, 0.45]], B, null, 0.006);
        D2.side([[X0, 0.3925], [X1, 0.3925], [X1, 0.4175], [X0, 0.4175]], R, null, 0.009);
        D2.side([[-1.8, 0.735], [1.78, 0.735], [1.78, 0.745], [-1.8, 0.745]], K.shade(P, 0.72), null, 0.004);   // (the shoulder's crease, head lamps to tail lamps)
        //   (the garage's doors, fuel cap, stripes, decals, sun strip and calipers: K.deli, mounts.vrata, zamasek, crte, nalepke, soncni_pas, celjusti)
        K.deli('vrata', () => { for (const sd of [-1, 1]) K.rect(-0.5, 0.79, sd * 0.814, 0.15, 0.028, B, { dir: sd < 0 ? '-z' : 'z' }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5, 6, 7].map(i => [-1.38 + Math.cos(i * Math.PI / 4) * 0.05, 0.74 + Math.sin(i * Math.PI / 4) * 0.05, 0.806]), D, { part: 'quarterR' }));
        for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        // the black wheel-arch extensions
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.355, 0.4, sd * 0.785, sd * 0.825, B);
        // the nose: a plain black grille right across, two round lamps a side, all four of one size
        K.grille(1.862, 0.63, 0, 1.5, 0.24, { slats: 3 });
        K.deli('maska', () => {});   // (the garage's grille over its middle, between the inner lamps: mounts.maska; the stock one stays behind it)
        // (each side's pair a part of its own; the garage's lamps in their place: K.deli, mounts.zarometi)
        K.deli('zarometi', () => { for (const sd of [-1, 1]) for (const z of [0.62, 0.43]) K.headLamp(1.874, 0.632, sd * z, 0.075, { host: sd < 0 ? 'headL' : 'headR' }); });
        // the bumpers: black, wrapped round the corners, the red line along them (black over and under it); the front one with a small
        // spoiler under it, the indicators in its ends, the number plate
        K.part('bumperF', () => {
          K.box(1.86, 0.27, 0, 0.09, 0.18, 1.58, 0, B); K.rect(1.908, 0.405, 0, 1.58, 0.025, R);
          for (const sd of [-1, 1]) { const z = sd * 0.79, f = sd < 0 ? '-z' : 'z';
            K.box(1.72, 0.28, z, 0.22, 0.17, 0.05, 0, B); K.rect(1.72, 0.405, z + sd * 0.028, 0.22, 0.025, R, { dir: f }); }
          K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.908, 0.36, sd * 0.68, 0.16, 0.06, K.rgb(0xff9a1e)); });   // (the garage's: mounts.zmigavci)
          K.deli('aero', () => K.box(1.79, 0.205, 0, 0.16, 0.065, 1.42, 0, B));   // (the chin spoiler, up to the bumper's foot; the garage's kit in its place: mounts.aero)
          K.rect(1.912, 0.355, 0, 0.5, 0.11, [0.93, 0.93, 0.9]);   // (the plate: over the red line)
        }, { hinge: [[1.86, 0.3, -0.7], [1.86, 0.3, 0.7]] });
        K.part('bumperR', () => {
          K.box(-1.86, 0.27, 0, 0.09, 0.18, 1.58, 0, B); K.rect(-1.908, 0.405, 0, 1.58, 0.025, R, { dir: '-x' });
          for (const sd of [-1, 1]) { const z = sd * 0.79; K.box(-1.73, 0.28, z, 0.2, 0.17, 0.05, 0, B); K.rect(-1.73, 0.405, z + sd * 0.028, 0.2, 0.025, R, { dir: sd < 0 ? '-z' : 'z' }); }
        });
        // the tail: the lamps in black surrounds at the corners (the lit lenses are the tail mesh), the plate on the tailgate, its wiper; the exhaust
        //   (the lamps with their surrounds parts of their own; the plate and the wiper too, mounted on the tailgate)
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR'; K.rect(-1.864, 0.69, sd * 0.6, 0.34, 0.18, B, { dir: '-x', part: tp }); K.tailLamp(-1.866, 0.69, sd * 0.6, 0.3, 0.14, { host: tp }); } });   // (the garage's: mounts.zadnje_luci)
        K.rect(-1.864, 0.555, 0, 0.5, 0.11, [0.93, 0.93, 0.9], { dir: '-x', part: 'plate' });
        // (the rear wiper on the glass's slope, just outside it; parked along the glass's foot under the garage's louvres: K.deli, mounts.zaluzije)
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => n ? K.bar([-1.806, 0.995, -0.3], [-1.806, 0.995, 0.3], 0.01, B, { n: 4, part: 'wiperRear' }) : K.bar([-1.788, 1.06, -0.24], [-1.768, 1.11, 0.24], 0.012, B, { n: 4, part: 'wiperRear' })));
        K.part('trunk', () => K.deli('prtljaznik', () => {}));   // (the garage's tailgate panel over the plate: mounts.prtljaznik)
        K.deli('auspuh', () => K.exhaust(-1.82, 0.25, -0.45, 0.032, 0.2, { part: 'body' }));   // (the garage's: mounts.auspuh)
        // the door mirrors (black), the wipers on the cowl
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.38, 0.95, sd * 0.88, { col: B }); });   // (the garage's: mounts.ogledala)
        for (const z of [-0.36, 0.2]) K.bar([0.54, 0.93, z - 0.24], [0.5, 0.95, z + 0.24], 0.01, B, { n: 4, part: 'wiperFront' });   // (a part: both blades come off together)
        K.part('body', () => K.deli('krilo', () => {}));   // (the garage's wing over the roof's back edge: mounts.krilo; none stock)
        K.part('hood', () => K.deli('hauba', () => {}));   // (the garage's bonnet: mounts.hauba; the flat stock one the loft's)
        // (none stock: the garage's extra lamps, sunroof, roof scoop, aerials (in the body), tow points and mud flaps: K.deli, their mounts)
        for (const id of ['relijske_luci', 'streha', 'stresna_zajemalka', 'vlecne_kljuke', 'lovilci_blata']) K.deli(id, () => {});
        K.part('body', () => K.deli('antena', () => {}));
        K.hinge('hood', [0.52, 0.9, -0.6], [0.52, 0.9, 0.6]);
        K.hinge('trunk', [-1.64, 1.34, -0.6], [-1.64, 1.34, 0.6]);
        K.hinge('doorL', [0.46, 0.4, -0.8], [0.46, 0.85, -0.8]); K.hinge('doorR', [0.46, 0.4, 0.8], [0.46, 0.85, 0.8]);
        // Visoki (K.hi): the badge in the grille's middle, the handles' recesses, the head lamps' bulbs, the tail lamps' dividers, the tow
        // arrow on the rear bumper, the driver at the wheel (none of it on Normal: its shell stays as it was)
        if (K.hi) {
          const C = K.cab, F = K.fitted, LR = (n, sd) => n + (sd < 0 ? 'L' : 'R');
          if (!F.maska) C.badge(1.866, 0.63, 0, 1, 'body', 0.026);
          for (const sd of [-1, 1]) { const dz = { dir: sd < 0 ? '-z' : 'z', host: LR('door', sd) };
            if (!F.vrata) K.rect(-0.5, 0.79, sd * 0.8155, 0.11, 0.008, D, dz);
            if (!F.zarometi) for (const z of [0.62, 0.43]) K.discX(1.8785, 0.632, sd * z, 0.012, 6, [1, 0.99, 0.94], 1, { host: LR('head', sd) });
            if (!F.zadnje_luci) K.rect(-1.8895, 0.69, sd * 0.6, 0.3, 0.006, [0.3, 0.02, 0.03], { dir: '-x', host: LR('tail', sd) }); }
          K.face([[-1.9065, 0.31, 0.4], [-1.9065, 0.31, 0.44], [-1.9065, 0.34, 0.42]], [0.93, 0.93, 0.9], { part: 'bumperR' });
          K.driver(-0.53, 1.13, -0.36, { inner: true, r: 0.11, lean: 0.24, hands: [-0.03, 0.865, 0.15], knee: [0.2, 0.66, 0.16], feet: [0.54, 0.37, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        }
        // inside (K.cab, seen once a part is off): the carpet and the firewall, the tunnel, the dashboard, the wheel, the two seats on
        // their frames, the bench, the lever, the pedals, the doors' cards, the boot's floor; the transverse four in the bay; the structure
        // behind the bumpers (no higher under the roof than the old seats: the roof's crush)
        { const C = K.cab, IN = C.IN, SZ = -0.36, CARP = [0.08, 0.08, 0.085], CL = [0.2, 0.21, 0.24], CL2 = [0.09, 0.09, 0.1];
          C.face([[-1.55, 0.3, -0.75], [0.62, 0.3, -0.75], [0.62, 0.3, 0.75], [-1.55, 0.3, 0.75]], CARP, [0, 1, 0]);   // (the carpet)
          C.face([[0.62, 0.3, -0.75], [0.62, 0.3, 0.75], [0.62, 0.84, 0.75], [0.62, 0.84, -0.75]], CARP, [-1, 0, 0]);   // (the firewall)
          K.box(0, 0.3, 0, 1.1, 0.16, 0.22, 0, C.PL2, C.PL, true, IN);   // (the tunnel)
          C.dash({ x: 0.22, y: 0.86, d: 0.38, w: 0.72, dz: SZ, col: [0.1, 0.1, 0.11], col2: [0.16, 0.16, 0.17] });
          C.steer({ c: [0.01, 0.86, SZ], ax: [0.75, -0.66], r: 0.17, rr: 0.017, to: [0.23, 0.72, SZ] });
          for (const sd of [-1, 1]) { K.box(-0.55, 0.3, sd * 0.36, 0.42, 0.2, 0.4, 0, C.PL, null, true, IN);
            C.seat(-0.55, 0.5, sd * 0.36, { w: 0.48, top: 0.56, col: CL, col2: CL2 }); }
          K.box(-1.3, 0.3, 0, 0.5, 0.15, 1.3, 0, C.PL, null, true, IN);
          C.bench(-1.3, 0.45, { w: 1.3, top: 0.47, heads: [-0.4, 0.4], col: CL, col2: CL2 });
          C.console(0.08, 0.46, { l: 0.34 }); C.pedals(0.58, 0.33, SZ, 3);
          for (const sd of [-1, 1]) C.door(sd, { x: [-0.72, 0.44], y: [0.4, 0.84], z: 0.78, insert: CL, crank: false, speaker: false });
          C.face([[-1.8, 0.5, -0.7], [-1.58, 0.5, -0.7], [-1.58, 0.5, 0.7], [-1.8, 0.5, 0.7]], CARP, [0, 1, 0]);   // (the boot's floor)
          K.engine(1.2, 0.36, 0, { l: 0.46, w: 0.66, h: 0.38 });
          C.nose({ x: 1.7, w: 0.55, y: [0.3, 0.58], rad: [0.8, 0.26], bar: 1.79, barY: 0.3, barW: 1.1 });
          C.tail({ x: -1.78, w: 0.6, y: [0.36, 0.6], bar: -1.8, barY: 0.38, barW: 1.1 }); }
        for (const id of ['akumulator', 'filter_zraka', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's hidden parts: their mounts)
        // the cowl's face under the windscreen (the outer shell): upright, facing the driver, from the dash's top up under the windscreen's
        // foot, so the driver never looks under the bonnet into the nose (the road under the car) above the cockpit's own dashboard. Upright
        // and dark, it shows the clear coat only the road below (a dash top sloping up would catch the sky); not the lining's colour (a
        // closed loft keeps all of that inside: the kit's test of the lining)
        K.face([[0.47, 0.86, -0.78], [0.47, 0.86, 0.78], [0.47, 0.925, 0.745], [0.47, 0.95, 0.28], [0.47, 0.95, -0.28], [0.47, 0.925, -0.745]], D, { part: 'body', noCrush: true });
      },
    },
  });
})();
