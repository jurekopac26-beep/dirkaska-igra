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
        engine: [1.2, 0.74],   // (the fire's seat: the twin-cam's covers)
      },
      hi: true,   // (Detajli avtov: Visoki: the engine bay's small parts under K.hi; the shell and the cabin are the Normalni's)
      budget: { outer: 1550, inner: 2100 }, budgetHi: { inner: 2650 },   // (its cabin: the dashboard with its dials, the wheel, the sport seats, the doors' cards; its engine bay: the twin-cam four with everything round it: the inner block over a car's 800 / 1200; drawn only once a door or the bonnet opens, a pane breaks or a part is off)
      wheels: { style: 'std', spokes: 4, w: 0.185, rim: [0.58, 0.59, 0.62], cap: [0.2, 0.2, 0.22], gap: 0.06 },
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
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin of a 1980s hot hatch (square and
        //      plain: hard dark plastics, grey cloth with the paint line's red), then the transverse four in the bay ----
        { const IN = { inner: true, part: 'body' }, PL = [0.1, 0.1, 0.11], PL2 = [0.16, 0.16, 0.17], PL3 = [0.24, 0.24, 0.25], CL = [0.17, 0.17, 0.19], CL2 = [0.31, 0.31, 0.33];
          const CARP = [0.08, 0.08, 0.085], BLK = [0.035, 0.035, 0.04], WH = [0.93, 0.93, 0.9], NDL = [0.95, 0.36, 0.1], BK = [-1, 0, 0], DZ = -0.36, inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats; DZ: the driver's middle, left)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const bx = (x, y0, y1, z0, z1, col) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, BK, IN);   // (an upright patch facing the seats)
          // the carpet over the floor (rising to the boot), the low tunnel of a front-driven car
          K.face([[-0.95, 0.278, 0.7], [0.66, 0.292, 0.7], [0.66, 0.292, -0.7], [-0.95, 0.278, -0.7]], CARP, IN);
          K.face([[-1.62, 0.308, 0.68], [-0.95, 0.278, 0.7], [-0.95, 0.278, -0.7], [-1.62, 0.308, -0.68]], CARP, IN);
          K.box(-0.2, 0.28, 0, 1.5, 0.085, 0.2, 0, CARP, CARP, true, IN);
          // the dashboard: one square skin across, its upright face in a lighter plastic with the red pin line; the binnacle standing on it
          // before the driver (left): the rev counter and the speedometer (rims, ticks, needles), two small gauges outside them, the warning
          // lamps' strip; in the middle two square vents, the heater's three slides, the radio (its lit display, two knobs); a square vent
          // at each end, the glovebox's lid, the shelf under it
          const prof = (z) => [[0.5, 0.865], [0.2, 0.855], [0.13, 0.83], [0.12, 0.7], [0.16, 0.58], [0.34, 0.55], [0.5, 0.6]].map(([x, y]) => [x, y, z]);
          K.skin([-0.73, -0.14, 0.14, 0.73].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          K.box(0.2, 0.74, DZ, 0.2, 0.165, 0.4, 0, PL, PL, true, IN);
          K.box(0.175, 0.905, DZ, 0.25, 0.02, 0.42, 0, PL, PL, false, IN);   // (the binnacle's hood, over the dials)
          bx(0.098, 0.752, 0.9, DZ - 0.19, DZ + 0.19, BLK);
          for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.052, y = 0.832;
            K.discX(0.0965, y, z, r + 0.007, 10, [0.42, 0.43, 0.46], -1, IN); K.discX(0.095, y, z, r, 10, [0.02, 0.02, 0.025], -1, IN);
            for (let i = 0; i < 6; i++) { const a = Math.PI * (1.25 - i * 0.3), c = Math.cos(a), sn = Math.sin(a), col = dz > 0 && i > 3 ? R : WH;   // (the rev counter's last ticks red)
              face([[0.0935, y + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.0935, y + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.0935, y + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.0935, y + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], col, BK, IN); }
            face([[0.093, y - 0.004, z - 0.004], [0.093, y + 0.004, z + 0.004], [0.093, y + 0.038, z + (dz < 0 ? 0.026 : -0.018)]], NDL, BK, IN);
            K.discX(0.0925, y, z, 0.008, 6, PL3, -1, IN); }
          for (const sd of [-1, 1]) { const z = DZ + sd * 0.155, y = 0.85;   // (the fuel and the temperature gauge)
            K.discX(0.095, y, z, 0.024, 8, [0.02, 0.02, 0.025], -1, IN);
            face([[0.0935, y - 0.014, z - 0.003], [0.0935, y - 0.014, z + 0.003], [0.0935, y + 0.016, z + sd * 0.012]], NDL, BK, IN); }
          for (let i = 0; i < 4; i++) bx(0.0945, 0.762, 0.772, DZ - 0.05 + i * 0.028, DZ - 0.034 + i * 0.028, [[0.2, 0.7, 0.25], [0.9, 0.7, 0.1], [0.85, 0.12, 0.08], [0.2, 0.45, 0.9]][i]);
          bx(0.119, 0.737, 0.744, -0.14, 0.73, R);   // (the red pin line across the face, from the binnacle to the right door)
          K.box(0.15, 0.4, 0, 0.1, 0.33, 0.28, 0, PL2, PL2, true, IN);   // (the centre stack, down to the tunnel)
          for (const dz of [-0.068, 0.068]) { bx(0.118, 0.762, 0.81, dz - 0.055, dz + 0.055, BLK);
            for (const y of [0.774, 0.786, 0.798]) bx(0.116, y - 0.002, y + 0.002, dz - 0.052, dz + 0.052, PL3); }
          for (let i = 0; i < 3; i++) { const y = 0.7 - i * 0.022; bx(0.098, y - 0.003, y + 0.003, -0.1, 0.1, BLK); bx(0.096, y - 0.008, y + 0.008, [-0.05, 0.03, 0.07][i] - 0.01, [-0.05, 0.03, 0.07][i] + 0.01, i === 0 ? R : PL3); }
          bx(0.098, 0.56, 0.625, -0.11, 0.11, BLK); bx(0.096, 0.585, 0.607, -0.055, 0.04, [0.35, 0.85, 0.45]);
          for (const dz of [-0.085, 0.075]) K.discX(0.096, 0.592, dz, 0.013, 6, PL3, -1, IN);
          for (const sd of [-1, 1]) { bx(0.118, 0.765, 0.81, sd * 0.63 - 0.055, sd * 0.63 + 0.055, BLK);
            for (const y of [0.78, 0.795]) bx(0.116, y - 0.002, y + 0.002, sd * 0.63 - 0.052, sd * 0.63 + 0.052, PL3); }
          face([[0.148, 0.612, 0.2], [0.148, 0.612, 0.66], [0.121, 0.69, 0.66], [0.121, 0.69, 0.2]], PL, BK, IN);
          face([[0.123, 0.672, 0.39], [0.123, 0.672, 0.47], [0.12, 0.682, 0.47], [0.12, 0.682, 0.39]], [0.5, 0.5, 0.52], BK, IN);
          K.box(0.25, 0.5, 0.43, 0.26, 0.02, 0.56, 0, PL, PL, false, IN);
          // the steering wheel: a small sport wheel (a skin round the column's axis), three spokes in a T, the square pad, the column with
          // its two stalks
          { const C = [-0.05, 0.835, DZ], ax = [0.866, -0.5], Rw = 0.172, rr = 0.019, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 12; i++) { const a = i / 12 * Math.PI * 2; rings.push([[Rw - rr, -rr * 0.8], [Rw + rr, -rr * 0.8], [Rw, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0.01), at(a, Rw - rr, 0), 0.013, PL2, inn());
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.03), 0.055, PL, inn({ capA: PL2 }));
            K.cyl(at(0, 0, 0.03), [0.15, 0.72, DZ], 0.034, PL, inn({ n: 6 }));
            for (const sd of [-1, 1]) K.bar(at(0, 0, 0.09), at(sd > 0 ? 0 : Math.PI, 0.15, 0.07), 0.008, BLK, inn({ n: 3 })); }
          // the front seats: sport seats in grey cloth, their middles striped in red, deep bolsters, a headrest each, on their runners; the
          // belts across (the headrests no higher than the old seats' backs: the roof's room to cave in, crash.test.mjs)
          for (const sd of [-1, 1]) { const z = sd * 0.36, x0 = -0.55;
            K.box(x0, 0.285, z, 0.4, 0.085, 0.36, 0, PL, PL, true, IN);
            K.box(x0, 0.37, z, 0.5, 0.15, 0.4, 0, CL, CL2, true, IN);
            for (const s2 of [-1, 1]) { K.box(x0 - 0.01, 0.45, z + s2 * 0.225, 0.48, 0.11, 0.07, 0, CL, CL, true, IN);
              face([[x0 - 0.22, 0.5215, z + s2 * 0.07 - 0.025], [x0 + 0.24, 0.5215, z + s2 * 0.07 - 0.025], [x0 + 0.24, 0.5215, z + s2 * 0.07 + 0.025], [x0 - 0.22, 0.5215, z + s2 * 0.07 + 0.025]], R, [0, 1, 0], IN); }
            K.plate([[x0 - 0.25, 0.53, z - 0.2], [x0 - 0.25, 0.53, z + 0.2], [x0 - 0.4, 1.06, z + 0.18], [x0 - 0.4, 1.06, z - 0.18]], 0.1, CL2, IN);
            for (const s2 of [-1, 1]) { K.plate([[x0 - 0.2, 0.55, z + s2 * 0.225], [x0 - 0.3, 0.57, z + s2 * 0.225], [x0 - 0.42, 0.98, z + s2 * 0.2], [x0 - 0.33, 0.98, z + s2 * 0.2]], 0.07, CL, IN);
              face([[x0 - 0.199, 0.56, z + s2 * 0.07 - 0.025], [x0 - 0.199, 0.56, z + s2 * 0.07 + 0.025], [x0 - 0.335, 1.04, z + s2 * 0.065 + 0.023], [x0 - 0.335, 1.04, z + s2 * 0.065 - 0.023]], R, [1, 0.3, 0], IN); }
            K.plate([[x0 - 0.385, 1.0, z - 0.12], [x0 - 0.385, 1.0, z + 0.12], [x0 - 0.405, 1.12, z + 0.11], [x0 - 0.405, 1.12, z - 0.11]], 0.075, CL, IN);
            K.bar([x0 - 0.34, 1.03, z + sd * 0.19], [x0 + 0.08, 0.53, z - sd * 0.14], 0.012, [0.3, 0.3, 0.32], inn({ n: 3 })); }
          // the rear bench (its cushion, its folding back: no headrests), the parcel shelf over the boot
          K.box(-1.26, 0.31, 0, 0.46, 0.19, 1.16, 0, CL, CL2, true, IN);
          K.plate([[-1.47, 0.5, -0.58], [-1.47, 0.5, 0.58], [-1.58, 0.99, 0.57], [-1.58, 0.99, -0.57]], 0.09, CL2, IN);
          for (const sd of [-1, 1]) face([[-1.424, 0.52, sd * 0.2 - 0.03], [-1.424, 0.52, sd * 0.2 + 0.03], [-1.532, 0.97, sd * 0.2 + 0.03], [-1.532, 0.97, sd * 0.2 - 0.03]], R, [1, 0.3, 0], IN);
          K.face([[-1.6, 0.975, 0.62], [-1.6, 0.975, -0.62], [-1.8, 0.955, -0.6], [-1.8, 0.955, 0.6]], PL, IN);
          // the console on the tunnel: the gear lever (its gaiter, the knob), the hand brake between the seats
          K.box(-0.12, 0.365, 0, 0.34, 0.045, 0.17, 0, PL2, PL, true, IN);
          K.cyl([-0.12, 0.41, 0], [-0.13, 0.48, 0], 0.05, PL, inn({ n: 5, r2: 0.016 }));
          K.bar([-0.13, 0.47, 0], [-0.16, 0.64, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(-0.162, 0.63, 0, 0.044, 0.044, 0.044, 0, BLK, [0.3, 0.3, 0.32], true, IN);
          K.box(-0.52, 0.365, 0, 0.3, 0.035, 0.09, 0, PL, PL, true, IN);
          K.bar([-0.42, 0.4, 0], [-0.68, 0.49, 0], 0.015, PL3, inn());
          K.bar([-0.6, 0.462, 0], [-0.69, 0.493, 0], 0.02, BLK, inn());
          // the pedals: clutch, brake, the taller throttle (no interior mirror: hanging from the roof it would hold the roof up, crash.test.mjs's
          // roof field)
          for (const [dz, w, h] of [[-0.11, 0.032, 0.07], [-0.01, 0.036, 0.07], [0.09, 0.024, 0.12]]) face([[0.5, 0.33, DZ + dz - w], [0.5, 0.33, DZ + dz + w], [0.525, 0.33 + h, DZ + dz + w], [0.525, 0.33 + h, DZ + dz - w]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): the cloth insert with the red line, the arm rest, the pull, the window's
          // crank, the pocket, the speaker low at the front
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.735, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z', rc = (x, y, d, w, h, col) => K.rect(x, y, z - sd * d, w, h, col, Object.assign({ dir }, oo));
            rc(-0.1, 0.6, 0, 1.08, 0.48, PL, 0);
            rc(-0.14, 0.7, 0.002, 0.86, 0.15, CL2); rc(-0.14, 0.765, 0.003, 0.86, 0.012, R);
            K.box(-0.2, 0.56, z - sd * 0.035, 0.52, 0.05, 0.07, 0, PL2, PL2, true, oo);
            rc(0.24, 0.76, 0.004, 0.1, 0.03, [0.45, 0.46, 0.5]);
            K.box(-0.1, 0.37, z - sd * 0.02, 0.6, 0.09, 0.04, 0, PL2, PL2, false, oo);
            rc(0.33, 0.46, 0.003, 0.15, 0.15, BLK); rc(0.33, 0.46, 0.004, 0.11, 0.11, PL3);
            K.bar([0.12, 0.52, z - sd * 0.004], [0.17, 0.48, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); }
          // the B-pillars' posts with the belts' upper mounts (inside the pillars as they lean in)
          for (const sd of [-1, 1]) K.bar([-0.67, 0.87, sd * 0.74], [-0.67, 1.32, sd * 0.61], 0.035, D, { n: 4, inner: true, part: 'body' }); }
        // ---- the engine bay (the inner block: drawn once the bonnet opens or is off). The RAKETA's own engine: a transverse 16-valve
        //      twin-cam four, its cylinders across the car (the timing belt's end left, the gearbox right), the exhaust manifold at its
        //      front (four pipes down into one, the pipe back under the sump), the inlet at its back (four runners down to the plenum under
        //      the firewall's shelf, the throttle left by the filter's box). Round it: the radiator behind the grille with its fan and
        //      both hoses, the battery on the floor ahead of the right wheel, the filter's box left of the engine, the brake's servo
        //      with its cylinder and reservoir at the firewall, the coolant's and the washer's bottles, the struts' tops, the leads and
        //      the cables. The garage's hidden parts keep their places (mounts): the turbo's room before the engine right of the
        //      manifold, the chip's on the firewall's shelf over the plenum, the filter's and the battery's the stock ones' (K.deli).
        //      The fire's seat stays the old block's top (body.engine) ----
        { const o = { inner: true, part: 'body' }, oc = (x) => Object.assign(x, o),
            AL = [0.62, 0.63, 0.66], AL2 = [0.48, 0.5, 0.53], IR = [0.29, 0.3, 0.32], ST = [0.19, 0.19, 0.21], RB = [0.12, 0.12, 0.13], RD = [0.62, 0.12, 0.1], RD2 = [0.74, 0.18, 0.14],
            EX = [0.47, 0.37, 0.31], PW = [0.86, 0.86, 0.8], YL = [0.9, 0.82, 0.4], BR = [0.5, 0.2, 0.12], FN = [0.14, 0.14, 0.15],
            bx = (x, y, z, l, h, w, c, t) => K.box(x, y, z, l, h, w, 0, c, t || null, true, o),
            cy = (a, b, r, c, n, cA, cB, r2) => K.cyl(a, b, r, c, oc({ n: n || 6, capA: cA || null, capB: cB || null, r2: r2 == null ? r : r2 })),
            hose = (pts, r, c, n) => { for (let i = 0; i + 1 < pts.length; i++) K.bar(pts[i], pts[i + 1], r, c, oc({ n: n || 4 })); },
            ZC = [-0.25, -0.13, -0.01, 0.11];   // (the four cylinders' z)
          K.rect(0.55, 0.58, 0, 1.2, 0.58, K.shade(P, 0.55), oc({ dir: 'x' }));   // (the firewall, the body's paint in the bay's shade)
          // the engine: the sump, the iron block, the alloy head, the two cam covers (red) with the plugs' valley between them
          bx(1.17, 0.32, -0.07, 0.3, 0.07, 0.42, ST);
          bx(1.17, 0.39, -0.07, 0.36, 0.2, 0.46, IR);
          bx(1.17, 0.59, -0.07, 0.38, 0.1, 0.46, AL, AL2);
          for (const x of [1.085, 1.255]) bx(x, 0.69, -0.07, 0.13, 0.05, 0.44, RD, RD2);
          // the timing belt's cover on the left end, the alternator low at the front left
          bx(1.17, 0.35, -0.315, 0.34, 0.38, 0.03, RB, ST);
          cy([1.42, 0.46, -0.27], [1.42, 0.46, -0.16], 0.055, AL, 6, AL2, AL2);
          // the gearbox on the right end: the bell housing, the case tapering to its end cover
          cy([1.17, 0.45, 0.16], [1.17, 0.45, 0.24], 0.15, AL2, 8, null, AL2);
          cy([1.17, 0.45, 0.24], [1.17, 0.45, 0.46], 0.12, AL2, 8, null, AL, 0.08);
          // the distributor on the inlet cam's right end, its four leads over the cover into the plugs' valley
          cy([1.085, 0.645, 0.16], [1.085, 0.645, 0.225], 0.04, BR, 6, null, BR);
          for (let i = 0; i < 4; i++) hose([[1.17, 0.692, ZC[i]], [1.165, 0.752, ZC[i] + 0.04], [1.1 + i * 0.006, 0.66 + i * 0.008, 0.215]], 0.008, RB, 3);
          // the exhaust manifold at the front: four pipes out of the head and down into one, the down pipe back under the sump
          for (let i = 0; i < 4; i++) hose([[1.355, 0.635, ZC[i]], [1.386, 0.6, ZC[i]], [1.383, 0.455, -0.1 + (ZC[i] + 0.07) * 0.2]], 0.02, EX, 4);
          hose([[1.383, 0.47, -0.1], [1.383, 0.36, -0.1], [1.33, 0.297, -0.1], [0.96, 0.297, -0.1]], 0.03, EX, 4);
          // the inlet at the back: four runners out of the head and down to the plenum across the car, the throttle's body on its left end
          for (let i = 0; i < 4; i++) hose([[0.985, 0.64, ZC[i]], [0.878, 0.525, ZC[i]]], 0.022, AL, 4);
          cy([0.87, 0.49, -0.3], [0.87, 0.49, 0.17], 0.05, AL, 8, AL2, AL2);
          cy([0.87, 0.49, -0.3], [0.87, 0.49, -0.35], 0.034, AL2, 6, RB, null);
          // the radiator behind the grille (the core, its dark fins both ways), the electric fan in its
          // ring on the engine's side, the upper hose from the head's right end over the turbo's room, the lower one to the block's left
          bx(1.76, 0.33, -0.02, 0.04, 0.4, 0.62, AL2);
          for (const y of [0.42, 0.53, 0.64]) { K.rect(1.7805, y, -0.02, 0.62, 0.02, FN, oc({ dir: 'x' })); K.rect(1.7395, y, -0.02, 0.62, 0.02, FN, oc({ dir: '-x' })); }
          K.bar([1.7, 0.53, -0.1], [1.74, 0.53, -0.1], 0.15, RB, oc({ n: 8 }));
          cy([1.69, 0.53, -0.1], [1.725, 0.53, -0.1], 0.045, ST, 6, AL2, null);
          hose([[1.31, 0.645, 0.16], [1.37, 0.73, 0.25], [1.66, 0.73, 0.27], [1.755, 0.7, 0.29]], 0.022, RB, 4);
          hose([[1.755, 0.37, -0.33], [1.5, 0.345, -0.36], [1.36, 0.37, -0.3]], 0.022, RB, 4);
          // the brake's servo on the firewall before the driver, its master cylinder and the fluid's reservoir on it
          cy([0.555, 0.72, -0.17], [0.66, 0.72, -0.17], 0.1, ST, 8, null, RB, 0.085);
          cy([0.66, 0.72, -0.17], [0.8, 0.72, -0.17], 0.025, AL, 5, null, AL2);
          bx(0.73, 0.745, -0.17, 0.08, 0.055, 0.06, YL, RB);
          // the coolant's expansion bottle at the firewall right, the washer's bottle in the nose's left corner (their caps)
          bx(0.7, 0.58, 0.44, 0.14, 0.14, 0.16, PW, PW); cy([0.7, 0.72, 0.44], [0.7, 0.74, 0.44], 0.03, RB, 4, null, RB);
          bx(1.62, 0.38, -0.53, 0.12, 0.18, 0.11, PW, PW); cy([1.62, 0.56, -0.55], [1.62, 0.578, -0.55], 0.025, [0.2, 0.35, 0.7], 4, null, [0.2, 0.35, 0.7]);
          // the struts' tops on the wheel tubs, the slam panel over the radiator and the cross member under it
          for (const sd of [-1, 1]) bx(1.12, 0.662, sd * 0.56, 0.13, 0.02, 0.12, K.shade(P, 0.6), K.shade(P, 0.75));
          bx(1.815, 0.745, 0, 0.04, 0.03, 1.3, K.shade(P, 0.6), K.shade(P, 0.75)); bx(1.815, 0.3, 0, 0.04, 0.035, 1.2, ST);
          // the starter on the bell housing's face, ahead of the gearbox (the garage's twin turbos sit against it)
          cy([1.363, 0.5, 0.24], [1.363, 0.5, 0.26], 0.04, AL2, 6, null, null); cy([1.363, 0.5, 0.26], [1.363, 0.5, 0.4], 0.068, ST, 8, AL2, AL2);
          // the battery (the stock one in the garage part's place: its posts, the live cable to the starter on the bell housing, the earth strap)
          K.deli('akumulator', () => { bx(1.7, 0.318, 0.44, 0.2, 0.17, 0.14, [0.1, 0.1, 0.11], [0.2, 0.2, 0.22]);
            cy([1.7, 0.488, 0.4], [1.7, 0.508, 0.4], 0.012, [0.7, 0.14, 0.12], 4, null, [0.7, 0.14, 0.12]); cy([1.7, 0.488, 0.48], [1.7, 0.508, 0.48], 0.012, RB, 4, null, RB);
            hose([[1.7, 0.503, 0.4], [1.63, 0.52, 0.47], [1.42, 0.56, 0.5], [1.36, 0.56, 0.41]], 0.009, [0.7, 0.14, 0.12], 3);
            hose([[1.7, 0.503, 0.48], [1.74, 0.5, 0.56], [1.74, 0.4, 0.6]], 0.009, RB, 3); });
          // the air filter (the stock box left of the engine in the garage part's place: its lid, the snorkel from the nose, the hose down to the throttle)
          K.deli('filter_zraka', () => { bx(0.9, 0.6, -0.4, 0.24, 0.1, 0.2, RB, ST);
            hose([[1.02, 0.65, -0.43], [1.5, 0.67, -0.47], [1.76, 0.64, -0.5]], 0.03, RB, 4);
            hose([[0.87, 0.49, -0.35], [0.875, 0.5, -0.4], [0.88, 0.6, -0.41]], 0.034, RB, 4); });
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the garage's other hidden parts: their mounts)
          if (K.hi) {   // (Visoki: the small things)
            for (const x of [1.085, 1.255]) for (const z of [-0.2, 0.06]) cy([x, 0.74, z], [x, 0.746, z], 0.012, AL, 4, null, AL);   // the covers' bolts
            cy([1.255, 0.74, -0.22], [1.255, 0.758, -0.22], 0.026, RB, 6, null, ST);   // the oil filler's cap
            for (let i = 0; i < 4; i++) cy([1.17, 0.684, ZC[i]], [1.17, 0.7, ZC[i]], 0.014, RB, 4, null, RB);   // the plugs' caps
            hose([[1.22, 0.69, -0.24], [1.3, 0.74, -0.3], [1.34, 0.6, -0.3]], 0.007, AL2, 3);   // the dipstick's tube
            cy([1.3, 0.74, -0.3], [1.3, 0.752, -0.3], 0.012, YL, 4, null, YL);   // its yellow ring
            K.bar([0.955, 0.652, -0.29], [0.955, 0.652, 0.15], 0.011, AL2, oc({ n: 4 }));   // the fuel rail over the runners, its four injectors
            for (let i = 0; i < 4; i++) K.bar([0.955, 0.652, ZC[i]], [0.975, 0.632, ZC[i]], 0.009, [0.2, 0.35, 0.7], oc({ n: 3 }));
            hose([[0.955, 0.652, -0.29], [0.8, 0.6, -0.27], [0.57, 0.5, -0.3]], 0.007, RB, 3);   // the fuel's hose from the firewall
            cy([1.42, 0.46, -0.285], [1.42, 0.46, -0.27], 0.035, ST, 6, ST, null);   // the alternator's pulley, the crank's, the belt between them
            cy([1.26, 0.37, -0.345], [1.26, 0.37, -0.33], 0.05, ST, 6, ST, null);
            hose([[1.42, 0.495, -0.279], [1.26, 0.42, -0.338]], 0.005, RB, 3); hose([[1.42, 0.425, -0.279], [1.3, 0.335, -0.338]], 0.005, RB, 3);
            for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.5, c = Math.cos(a), s = Math.sin(a);   // the fan's four blades
              const f = [[1.712, 0.53 + c * 0.04, -0.1 + s * 0.04], [1.722, 0.53 + c * 0.135 - s * 0.045, -0.1 + s * 0.135 + c * 0.045], [1.706, 0.53 + c * 0.135 + s * 0.045, -0.1 + s * 0.135 - c * 0.045]];
              K.face(f, AL2, oc({})); K.face(f.slice().reverse(), AL2, oc({})); }
            cy([1.76, 0.73, 0.2], [1.76, 0.748, 0.2], 0.028, ST, 6, null, AL2);   // the radiator's cap, the overflow's hose to the bottle
            hose([[1.76, 0.735, 0.23], [1.5, 0.76, 0.5], [0.75, 0.73, 0.5], [0.71, 0.73, 0.46]], 0.006, PW, 3);
            hose([[0.66, 0.7, -0.1], [0.75, 0.66, -0.02], [0.9, 0.56, -0.02]], 0.008, RB, 3);   // the servo's vacuum hose to the plenum
            hose([[0.79, 0.71, -0.17], [0.82, 0.62, -0.26], [0.75, 0.42, -0.5]], 0.005, AL, 3);   // the brake pipes off the master cylinder
            hose([[0.79, 0.73, -0.17], [0.84, 0.62, -0.05], [0.8, 0.4, 0.3]], 0.005, AL, 3);
            hose([[0.555, 0.63, 0.3], [0.75, 0.56, 0.3], [1.0, 0.5, 0.28]], 0.007, RB, 3);   // the clutch's cable to the gearbox, the gear rods under it
            hose([[0.555, 0.36, 0.1], [0.9, 0.36, 0.32]], 0.009, AL2, 3); hose([[0.555, 0.38, 0.16], [0.9, 0.4, 0.36]], 0.009, AL2, 3);
            for (const sd of [-1, 1]) cy([1.12, 0.682, sd * 0.56], [1.12, 0.7, sd * 0.56], 0.028, ST, 6, null, AL);   // the dampers' nuts on the struts' tops
            for (const z of [-0.345, 0.305]) bx(1.76, 0.32, z, 0.05, 0.42, 0.03, RB, ST);   // the radiator's plastic tanks, the fan's stay across its ring
            hose([[1.72, 0.4, -0.2], [1.72, 0.66, 0]], 0.009, ST, 3);
            bx(0.98, 0.33, 0.3, 0.16, 0.16, 0.16, AL2);   // the differential's housing behind the gearbox
            bx(1.17, 0.6, -0.4, 0.09, 0.05, 0.14, ST, AL2);   // the engine's mount on its left end, the bonnet's catch on the slam panel
            bx(1.815, 0.775, 0, 0.03, 0.02, 0.06, AL2);
            for (const z of [-0.2, 0.25]) hose([[1.76, 0.73, z], [1.815, 0.76, z]], 0.008, ST, 3);   // the radiator's two stays
            for (const sd of [-1, 1]) for (const z of [0.62, 0.43]) cy([1.79, 0.632, sd * z], [1.84, 0.632, sd * z], 0.05, ST, 5, RB, null, 0.07);   // the head lamps' bowls
            hose([[1.8, 0.632, 0.43], [1.74, 0.56, 0.5], [1.74, 0.53, 0.56]], 0.006, RB, 3); hose([[1.8, 0.632, -0.43], [1.7, 0.7, -0.4], [1.2, 0.76, -0.45], [0.6, 0.76, -0.45]], 0.006, RB, 3);   // the looms
            cy([1.363, 0.585, 0.28], [1.363, 0.585, 0.37], 0.022, AL2, 5, ST, ST);   // the starter's solenoid on its back
          }
        }
        // the underside (the garage's lift, the view from below): a front-driven hatchback's own. The floor's pan closes the shell from the
        // nose to the tail (the engine bay's and the rear axle's channels between the wheels' tubs); under it the sump's guard, the gearbox
        // with the two drive shafts, the front subframe with the lower arms, the exhaust from the down pipe back (the garage's pipes and
        // drums take its place from where they begin: K.fitted.auspuh), the tank ahead of the twist-beam rear axle, the brake lines; on
        // High the steering rack, the shafts' boots, the hangers, the straps and the rest. All of it one-sided (seen from below or from
        // the road's side only), the body's own sub-range 'dno', so the stock car without it is triangle for triangle the one before
        { const PAN = [0.075, 0.075, 0.08], PAN2 = [0.1, 0.1, 0.108], STL = [0.2, 0.2, 0.215], ALU = [0.46, 0.47, 0.49], ALU2 = [0.36, 0.37, 0.39], EXH = [0.4, 0.38, 0.35], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const hi = K.hi, n = (K.fitted && K.fitted.auspuh) || 0, pn = hi ? 7 : 5, DN = [0, -1, 0];
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];   // a face seen from the side `out` points to
            const m = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(m[0] * out[0] + m[1] * out[1] + m[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, w0, w1, col) => fc([[x0, y0, -w0], [x1, y1, -w1], [x1, y1, w1], [x0, y0, w0]], col || PAN, DN);   // a strip of the floor across the car
          const wall = (x, y0, y1, w, out) => fc([[x, y0, -w], [x, y1, -w], [x, y1, w], [x, y0, w]], PAN, out);   // an upright step in it
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];   // a pressing hanging under the floor: its foot and four flared sides
            fc(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
          const twin = [10, 11, 13, 14, 16].indexOf(n) >= 0, mid = n === 12 || n === 15;   // (the garage's exhausts: two pipes left and right, the pipes down the middle)
          K.part('body', () => {
            // the pan: the nose's tray, the engine bay between the front tubs, the cabin's floor (a shallow dish down to the sills), the step
            // up over the rear axle (the garage's anti-roll bar and its clamps under it), the boot's floor
            pan(1.86, 0.3, 1.47, 0.275, 0.64, 0.69); wall(1.47, 0.275, 0.4, 0.57, [-1, 0, 0]); pan(1.47, 0.4, 0.77, 0.4, 0.57, 0.57); wall(0.77, 0.283, 0.4, 0.57, [1, 0, 0]);
            pan(0.77, 0.283, -0.93, 0.283, 0.6, 0.6); wall(-0.93, 0.283, 0.31, 0.57, [1, 0, 0]); pan(-0.93, 0.31, -1.63, 0.31, 0.57, 0.57); pan(-1.63, 0.31, -1.86, 0.302, 0.57, 0.57);
            for (const sd of [-1, 1]) {
              fc([[0.77, 0.283, sd * 0.6], [-0.93, 0.283, sd * 0.6], [-0.93, 0.244, sd * 0.7], [0.77, 0.256, sd * 0.7]], PAN2, DN);
              fc([[-0.93, 0.31, sd * 0.57], [-1.63, 0.31, sd * 0.57], [-1.63, 0.356, sd * 0.57], [-0.93, 0.356, sd * 0.57]], PAN, [0, 0, -sd]);
              fc([[-1.63, 0.31, sd * 0.57], [-1.86, 0.302, sd * 0.57], [-1.86, 0.3, sd * 0.64], [-1.63, 0.272, sd * 0.7]], PAN2, DN);
            }
            // the front: the sump's guard, the gearbox on the right with the differential's two shafts to the hubs, the subframe (its
            // cross member under the bulkhead, the garage's front bar clamped under it; its two rails) and the lower arms
            tub(1.08, 1.45, -0.06, 0.25, 0.272, 0.295, 0.02, STL, [0.15, 0.15, 0.16]);
            tub(1.09, 1.34, 0.315, 0.085, 0.3, 0.4, 0.015, ALU2, ALU);
            const sL = [[1.11, 0.36, 0.23], [1.12, K.rw, -0.6]], sR = [[1.11, 0.345, 0.4], [1.12, K.rw, 0.6]];
            for (const s of [sL, sR]) K.bar(s[0], s[1], 0.017, STL, { n: hi ? 6 : 4 });
            pan(1.04, 0.305, 0.88, 0.305, 0.48, 0.48, STL); fc([[1.04, 0.305, -0.48], [1.04, 0.4, -0.48], [1.04, 0.4, 0.48], [1.04, 0.305, 0.48]], STL, [1, 0, 0]); fc([[0.88, 0.305, -0.48], [0.88, 0.4, -0.48], [0.88, 0.4, 0.48], [0.88, 0.305, 0.48]], STL, [-1, 0, 0]);
            for (const sd of [-1, 1]) {
              fc([[1.04, 0.305, sd * 0.4], [1.26, 0.305, sd * 0.4], [1.26, 0.305, sd * 0.48], [1.04, 0.305, sd * 0.48]], STL, DN);
              fc([[1.04, 0.297, sd * 0.44], [1.22, 0.297, sd * 0.44], [1.13, 0.24, sd * 0.59]], ALU2, DN);
            }
            // the exhaust: the front pipe from the manifold's down pipe (two for the garage's twins), the resonator under the cabin, the
            // pipe over to the left and under the rear beam to the silencer across the tail
            for (const z of twin ? [-0.18, 0.18] : n === 12 ? [-0.036, 0.036] : n === 15 ? [0] : [-0.18]) K.bar([1.06, 0.29, -0.1], [0.6, 0.255, z], 0.022, EXH, { n: pn });
            if (n < 9) { K.bar([0.6, 0.255, -0.18], [-0.2, 0.255, -0.18], 0.022, EXH, { n: pn }); K.cyl([0.42, 0.262, -0.18], [0.02, 0.262, -0.18], 0.036, EXH, { n: hi ? 8 : 6 }); }
            if (n < 9 && n !== 6) K.bar([-0.2, 0.255, -0.18], [-1.545, 0.258, -0.34], 0.022, EXH, { n: pn });
            if (!n) K.cyl([-1.59, 0.265, -0.5], [-1.59, 0.265, 0.12], 0.045, EXH, { n: hi ? 9 : 7 });
            // the tank under the rear seat (flat above the garage's middle pipes), the twist beam and its two trailing arms, the brake lines
            tub(-0.9, -0.52, 0.065, 0.195, mid ? 0.281 : 0.247, 0.283, 0.015, [0.13, 0.13, 0.14], [0.11, 0.11, 0.12]);
            K.bar([-1.02, 0.3, -0.53], [-1.02, 0.3, 0.53], 0.022, STL, { n: hi ? 6 : 4 });
            for (const sd of [-1, 1]) { K.bar([-0.88, 0.27, sd * 0.5], [-1.28, K.rw, sd * 0.585], 0.022, STL, { n: 4 }); K.bar([0.77, 0.279, sd * 0.54], [-0.93, 0.279, sd * 0.54], 0.005, CU, { n: 3 }); }
            if (hi) {
              for (const sd of [-1, 1]) {
                tub(-0.9, 0.75, sd * 0.47, 0.03, 0.268, 0.283, 0.008, PAN2);   // the floor's two rails, the jacking points on the sills
                for (const x of [0.55, -0.7]) { fc([[x - 0.04, 0.247, sd * 0.635], [x + 0.04, 0.247, sd * 0.635], [x + 0.04, 0.247, sd * 0.675], [x - 0.04, 0.247, sd * 0.675]], STL, DN); for (const z of [0.635, 0.675]) fc([[x - 0.04, 0.247, sd * z], [x + 0.04, 0.247, sd * z], [x + 0.04, 0.272, sd * z], [x - 0.04, 0.272, sd * z]], STL, [0, 0, z > 0.65 ? sd : -sd]); }
                fc([[1.04, 0.305, sd * 0.4], [1.26, 0.305, sd * 0.4], [1.26, 0.4, sd * 0.4], [1.04, 0.4, sd * 0.4]], STL, [0, 0, -sd]); fc([[1.04, 0.305, sd * 0.48], [1.26, 0.305, sd * 0.48], [1.26, 0.4, sd * 0.48], [1.04, 0.4, sd * 0.48]], STL, [0, 0, sd]);   // the subframe's rails' sides
                // the steering rack's boots and track rods, the brake lines up to the front hoses and back along the trailing arms, the rear dampers' feet
                K.bar([0.86, 0.33, sd * 0.38], [0.86, 0.33, sd * 0.5], 0.032, RUB, { n: 5, r2: 0.016 }); K.bar([0.86, 0.33, sd * 0.5], [1.02, 0.31, sd * 0.6], 0.008, ALU, { n: 4 });
                K.bar([0.77, 0.279, sd * 0.54], [0.8, 0.33, sd * 0.555], 0.005, CU, { n: 3 }); K.bar([0.8, 0.33, sd * 0.555], [1.07, 0.33, sd * 0.59], 0.007, RUB, { n: 3 });
                K.bar([-0.93, 0.279, sd * 0.54], [-1, 0.3, sd * 0.53], 0.005, CU, { n: 3 }); K.bar([-1, 0.3, sd * 0.53], [-1.24, 0.305, sd * 0.57], 0.007, RUB, { n: 3 });
                K.bar([-1.3, K.rw, sd * 0.56], [-1.36, 0.356, sd * 0.555], 0.02, ALU2, { n: 4 });
              }
              K.bar([0.86, 0.33, -0.38], [0.86, 0.33, 0.38], 0.022, ALU2, { n: 4 });   // the rack
              for (const s of [sL, sR]) { const k = s === sL ? 0.12 : 0.5; K.bar(lp(s[0], s[1], 0.04), lp(s[0], s[1], k), 0.036, RUB, { n: 5, r2: 0.02 }); K.bar(lp(s[0], s[1], 0.97), lp(s[0], s[1], 1 - k * 0.9), 0.038, RUB, { n: 5, r2: 0.02 }); }   // the shafts' boots
              for (const z of [0.29, 0.33]) K.bar([1.09, 0.33, z], [0.77, 0.3, z - 0.26], 0.007, ALU, { n: 3 });   // the gear linkage's two rods
              for (const z of [-0.16, 0.04]) fc([[1.2, 0.27, z - 0.04], [1.4, 0.27, z - 0.04], [1.4, 0.27, z + 0.04], [1.2, 0.27, z + 0.04]], RUB, DN);   // the guard's slots
              K.cyl([0.86, 0.279, -0.118], [0.74, 0.27, -0.14], 0.03, ALU2, { n: 5 });   // the front pipe's flexible joint (the twins': on the left one)
              K.bar([-0.52, 0.277, 0.2], [0.77, 0.279, 0.3], 0.005, STL, { n: 3 });   // the fuel line to the engine, the tank's straps and filler pipe
              if (!mid) for (const x of [-0.8, -0.64]) fc([[x - 0.015, 0.245, -0.132], [x + 0.015, 0.245, -0.132], [x + 0.015, 0.245, 0.262], [x - 0.015, 0.245, 0.262]], STL, DN);
              K.bar([-0.76, 0.278, 0.25], [-1, 0.3, 0.56], 0.014, RUB, { n: 4 });
              if (n < 9) { fc([[0.47, 0.281, -0.27], [-0.03, 0.281, -0.27], [-0.03, 0.281, -0.09], [0.47, 0.281, -0.09]], ALU, DN); K.bar([-0.06, 0.255, -0.18], [-0.06, 0.283, -0.13], 0.008, RUB, { n: 3 }); }   // the heat shield over the resonator, the rubber hangers
              if (!n) for (const z of [-0.42, 0.06]) K.bar([-1.59, 0.29, z], [-1.56, 0.31, z], 0.008, RUB, { n: 3 });
            }
          }, { sub: 'dno', noCrush: true });
        }
        // the cowl's face under the windscreen (the outer shell): upright, facing the driver, from the dash's top up under the windscreen's
        // foot, so the driver never looks under the bonnet into the nose (the road under the car) above the cockpit's own dashboard. Upright
        // and dark, it shows the clear coat only the road below (a dash top sloping up would catch the sky); not the lining's colour (a
        // closed loft keeps all of that inside: the kit's test of the lining)
        K.face([[0.47, 0.86, -0.78], [0.47, 0.86, 0.78], [0.47, 0.925, 0.745], [0.47, 0.95, 0.28], [0.47, 0.95, -0.28], [0.47, 0.925, -0.745]], D, { part: 'body', noCrush: true });
      },
    },
  });
})();
