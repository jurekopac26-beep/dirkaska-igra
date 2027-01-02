/* Vehicle 'tiger' — TIGER GT: a front-engined GT racer. Signature features: 1) a long bonnet with louvres over the wheels, 2) a big rear
   wing on swan-neck mounts, 3) a rear diffuser, 4) a front splitter with dive planes, 5) wide arches and centre-lock wheels. L 4.70 W
   2.05 H 1.25, wheelbase 2.70, overhangs F 1.05 R 0.95 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp in the place of the slim lamp in the fascia's upper corner (u out from the car's middle, v up; metres round
  // z 0.66, y 0.5): every option takes this outline, in the stock lamp's black frame
  const SLIT = [[-0.15, -0.04], [0.15, -0.04], [0.15, 0.04], [-0.15, 0.04]];
  VEHICLE_DEFS.push({
    id: 'tiger', name: 'TIGER GT', cat: 'dirkalni', ord: 2, drive: 'FR',
    desc: 'Dirkalnik GT z dolgim pokrovom motorja, velikim krilom in difuzorjem.',
    phys: { mass: 1300, a: 1.3, b: 1.4, kI: 1.28, kw: 405, redline: 8000, idle: 1000, gears: [3.2, 2.08, 1.5, 1.17, 0.95, 0.8], final: 4.73, rw: 0.34, cDrag: 0.42, len: 4.7, wid: 2.05, steerMax: 0.58,
      tracK: 1.2, brakeK: 1.15, spinK: 0.25, aero: 0.00007, loose: 0.72 },
    arc: { amax: 1.9, kv: 2.6, rmin: 4.8 },
    csp: { bx: 0.14, coast: -0.044, thr: 0, liftP: 0.1, pwr: 0.06, out: 1, turn: 1.12, w: 0.98, tv: 0.75 },   // (the FR layer: lift-off and power rotation; its own liftP, pwr, out, turn, w, tv)
    stats: { power: 10, grip: 10, weight: 6, drift: 4 },
    price: 85000, pk: 'ppo', field: ['tiger'],
    sipe: [{ id: 'W', g: 0, lx: -0.12, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.63, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: -0.28, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: -0.28, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.44, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.44, lz: 1, k: 'QR' }],   // (šipe, core.js PANE, predloga P6: vetrobran, zadnje steklo, stekli v vratih, okni za vrati)
    snd: { kind: 'v8fp', hz: 1.05, loud: 1.2 },
    expect: { t100: [2.68, 3.15], vmax: [249, 264], latG: [2.56, 2.66], d100: [20, 22.1] },
    partNames: { splitter: 'front splitter', diffuser: 'diffuser', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail light', tailR: 'right tail light', wiperFront: 'windscreen wiper' },
    parts: { set: 'race', ht: 1.25, y0: 0.1,
      over: {
        bumperF: { df: 0, y: 0.45 },
        // (where the look has them: the front clip up to the bonnet, the doors behind the long bonnet, the mirrors at the cowl, the boot lid
        // behind the fastback)
        doorL: { lx: -0.15, y: 0.62, h: 0.11 }, doorR: { lx: -0.15, y: 0.62, h: 0.11 }, mirrorL: { lx: 0.01, lz: -0.96, y: 0.97 }, mirrorR: { lx: 0.01, lz: 0.96, y: 0.97 },
        trunk: { lx: -0.95, y: 0.96 },
        quarterL: { h: 0.13 }, quarterR: { h: 0.13 },   // (the pieces' real thickness lying on the road: a door with its glass leaning in, a quarter with its haunch and flare)
      },
      extra: {
        splitter: { z: 0, th: 0.45, m: 3, rW: 0.42, h: 0.04, lx: 1, lz: 0, f: 0.02, df: 0.3 },
        diffuser: { z: 1, th: 0.55, m: 4, rW: 0.45, h: 0.05, lx: -0.98, lz: 0, f: 0.03, df: 0.15 },
        // (as KOLIBRI's: the slim head lamps in the fascia's corners parts of their own, mounted on the front bumper (they go with it); a hit
        // on their corner knocks one out. Each half of the tail's light band with its half of the black band likewise; the wiper)
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: 0.99, lz: -0.64, y: 0.5, on: 'bumperF' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.18, h: 0.06, lx: 0.99, lz: 0.64, y: 0.5, on: 'bumperF' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.4, h: 0.05, lx: -1.0, lz: -0.41, y: 0.86 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.4, h: 0.05, lx: -1.0, lz: 0.41, y: 0.86 },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.01, lz: -0.15, y: 0.94 },
      },
    },
    // where the garage's parts go (js/deli.js, look units): the wing on the fastback's deck, in the wing's part (in place of the wing on its
    // swan necks); the head lamps in the place of the slim lamps (every option in their outline, SLIT, in their black frame; the lens swept
    // back over the nose in the lamp's colour), in the lamps' parts; the rims. All 38 (K115: the sunroof and the
    // scoop on the short roof, the deck under the wing as the lid, a fuel cap on the right side)
    mounts: {
      krilo: { x: -2.2, w: 0.8, part: 'wing', front: -1.9 },
      zarometi: { x: 2.332, y0: 0.5, lean: 0, zc: 0.66, yc: 0.5, s: 0.33, hosts: ['headL', 'headR'], shape: SLIT, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (sklop 2 · spredaj) the kit round the nose and the tail (in place of the splitter: the options without a front piece keep it; the
      // diffuser stays), the bonnet's top from the cowl to the nose (in place of the vent), the grille in the fascia (in place of its
      // slats), the indicators on the fascia under the lamps, on the front wings ahead of the doors, on the tail under the band (none on the
      // mirrors: their stalks' housings too small); the rally lamps on the fascia, in the grille, at the roof's front edge, a pod on the nose
      aero: { xf: 2.33, xr: -2.35, w: 0.8, yf: 0.15, yr: 0.34, sill: [-1.0, 0.9], ws: 0.91, ys: 0.13, lipF: [2.155, 0.145, 0.41, 0.012, 1.96], exh: [0.84, 0.045], partF: 'splitter', partR: 'diffuser' },
      hauba: { x0: 0.12, x1: 2.0, w: 0.6, rel: true },
      maska: { x: 2.334, y0: 0.31, lean: 0, yc: 0.31, w: 0.9, h: 0.2, comb: 1.25, part: 'bumperF' },
      zmigavci: { front: { x: 2.334, y: 0.41, z: 0.66, w: 0.1, h: 0.025, part: 'bumperF' }, side: { x: 0.38, y: 0.62, z: 0.925, hosts: ['fenderL', 'fenderR'] },
        rear: { x: -2.352, y: 0.62, z: 0.6, part: 'bumperR' } },
      relijske_luci: { bumper: [2.33, 0.3, 0.3], nose: [2.32, 0.56], intake: [2.334, 0.31, 0.9, 0.2], roof: [-0.62, 0.6], pod: [2.28, 0.58, 0.68, 0.62], foot: 0.34, part: 'bumperF' },
      // (sklop 2 · zadaj) the tail lamps in the place of the slim lamps in the band; the exhausts under the bumper's corners (no lid: the
      // deck under the wing 0.4 m short, the wing's feet on it); the tow points (in front where the red strap is, behind on the bumper beside the rain
      // light); the flaps behind the wheels and the sills' guards
      zadnje_luci: { x: -2.339, zc: 0.6, yc: 0.86, w: 0.14, h: 0.3, s: 0.6, shape: [[-0.2, -0.04], [-0.2, 0.04], [0.2, 0.04], [0.2, -0.04]], hosts: ['tailL', 'tailR'] },
      auspuh: { x: -2.37, y: 0.265, z: 0.84, r: 0.045, len: 0.3, part: 'body', pipeX: -1.9 },
      vlecne_kljuke: { f: [2.334, 0.22, -0.46], r: [-2.352, 0.47, 0.3] },
      lovilci_blata: { x: [0.9, -1.8], z: [0.84, 0.98], y: [0.4, 0.1], sill: [-0.96, 0.86, 0.16, 0.9], part: 'body', parts: ['fenderL', 'fenderR', 'quarterL', 'quarterR'] },
      // (sklop 2 · streha) the sunroof and the roof scoop on the short roof (K115, below); the aerials on the roof, the louvres on the fastback's glass
      antena: { x: -0.9, z: 0.45, fin: [-1.1, -0.28], side: true, front: [-0.72, 0.4], whip: -0.7 },
      zaluzije: { x0: -1.8, y0: 0.9986, x1: -1.3, y1: 1.1458, w: 0.4, part: 'trunk' },
      // (K115) the short roof's hatch and scoop (back, wr: no longer or wider than the 0.53 m roof), the deck lid under the wing, the
      // road filler's cap on the right rear quarter, laid on its taper in plan (tilt: the side 1.000 m at x -1.15 to 0.910 at -0.62; the quick-fill
      // valves on the sails stay)
      streha: { x0: -1.15, x1: -0.7, xf: -0.72, xr: -1.0, back: -1.12, wr: 0.5 },
      stresna_zajemalka: { x: -0.66, z: 0, back: -1.12, wr: 0.3 },
      prtljaznik: { x: [-2.28, -1.92], w: 0.72, wing: true, part: 'trunk' },
      zamasek: { x: -1.02, y: 0.75, z: 0.9779, r: 0.04, tilt: -0.17 },
      // (sklop 2 · bok) the mirrors on their stalks, the doors (the start number on them stays; no glass of
      // the garage's: the stock windows curve with the tumblehome), the brakes, the nuts (a centre lock)
      ogledala: { x: 0.0, y: 0.95, z: 1.0, w: 0.17, h: 0.07, d: 0.12, z0: 0.92 },
      vrata: { x: [-0.92, 0.25], y: [0.33, 0.86], handle: [-0.8, 0.84, 0.92, 0.12, 0.025], win: null },
      zavore: { s: 1 }, matice: { k: 5, r: 0.2, lock: true },
      // (sklop 3 · barve) the stripes beside the stock ones over the deck, the roof and the bonnet; the decals on the doors, the front
      // wings ahead of the vents and the tail's corners, on the bonnet beside the stripes, on the roof; the sun strip in place of the
      // stock one; the calipers
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.29, 0.47], x: [[-2.28, -1.92], [-1.12, -0.66], [0.12, 2.2]], fit: true },
      nalepke: { side: [[-0.6, -0.21], [0.27, 0.54], [-2.3, -2.08]], y: [0.62, 0.84], hood: { x: [0.45, 1.45], z: [0.3, 0.6] }, roof: { x: [-1.1, -0.68] } },
      soncni_pas: { x: [-0.62, -0.52] },
      celjusti: { r: [0.075, 0.14], a: [70, 125] },
      // (sklop 3 · skriti deli) on the V8 behind the front axle: the filter on its left bank, the turbo on its front, the control box on
      // its top; the battery in the tail on the fuel cell (no floor under the cabin and the bay), behind the seat; the struts at the wheels, the bars on the floor
      filter_zraka: { x: 0.6, y: 0.55, z: -0.42 }, akumulator: { x: -2.08, y: 0.66, z: -0.36 }, turbo: { x: 1.14, y: 0.5, z: 0.15 }, cip: { x: 0.6, y: 0.72, z: 0.2 },
      vzmeti: { in: 0.17, top: 0.8 }, amortizerji: { in: 0.17, top: 0.72 }, stabilizatorji: { in: 0.17, floor: [0.16, 0.2] }, dim_gum: { w: 0.33 },
    },
    // the look (KIT API v1, render.js; look units = metres): one loft, the standard regions (bonnet, boot lid, fenders, doors with their
    // glass, quarters, the rear bumper; the front bumper the whole front clip, the lamps in it) and the racing parts drawn on: the splitter,
    // the dive planes on the bumper's corners, the diffuser, the wing on its swan necks. The livery: the paint, twin stripes over the top in
    // the stripe colour, the aero parts and the skirts in black carbon, the start number on the roof and on both doors (K.number)
    look: {
      frames: { unseen: '-620,1189,-482 -620,1198,-363 -620,1208,-77 -620,1208,77 -620,1198,363 -620,1189,482 1682,800,-100 1664,803,-150 1682,800,100 1664,803,150 1700,807,-80 1700,807,80 -620,1140,-657 -620,1155,-641 -200,971,-718 -920,985,-850 -920,1075,-732 -620,1140,657 -620,1155,641 -200,971,718 -920,985,850 -920,1075,732 2240,664,-600 2240,668,-700 2322,487,-610 2322,513,-710 2240,664,600 2240,668,700 2322,487,710 2322,513,610', max: 34 },   // (room for the panes' frames: tools/okvirji-sip.js)
      body: { len: 4.7, wid: 2.05, wz: 0.19,
        //       x      w     yb    ybelt  wt    yt     cr     kind  tuck
        secs: [[-2.35, 0.90, 0.34, 0.80, 0.84, 0.96, 0.01, 'b', 0.10],    // the tail panel (the cap): the lamps across its top
          [-2.30, 0.97, 0.31, 0.84, 0.88, 0.99, 0.01, 'b', 0.10],        // the deck's trailing edge (a ducktail)
          [-1.88, 1.02, 0.22, 0.87, 0.74, 0.965, 0.01, 'gr', 0.10],      // the rear glass's foot; the haunches over the rear wheels
          [-1.15, 1.00, 0.13, 0.90, 0.60, 1.16, 0.03, 'r', 0.09],        // the roof's back edge (a long flat fastback behind it)
          [-0.62, 0.91, 0.12, 0.89, 0.62, 1.17, 0.03, 'gf', 0.09],       // the windscreen's top (the cabin narrower than the arches)
          [-0.2, 0.91, 0.126, 0.874, 0.683, 0.985, 0.0175, 'gf', 0.09],  // (the side glass ends here: the mirror sails ahead of it)
          [0.05, 0.91, 0.13, 0.865, 0.72, 0.875, 0.01, 'b', 0.09],       // the cowl (the windscreen's base, far back: the long bonnet; low under the eyes)
          [1.30, 1.00, 0.15, 0.875, 0.77, 0.89, -0.03, 'b', 0.09],       // the front axle: the bonnet sunk between the fenders' flat tops (the louvres on them)
          // (no deeper: the arch lifts this section's foot and the loft's inside point with it; a crown much under the edge turns the bonnet's edge band face down)
          [2.03, 1.00, 0.15, 0.75, 0.82, 0.77, -0.04, 'b', 0.09],
          [2.24, 0.98, 0.15, 0.645, 0.82, 0.665, -0.02, 'b', 0.09],
          [2.33, 0.93, 0.15, 0.56, 0.79, 0.58, -0.01, 'b', 0.08]],       // the nose (the cap: the fascia with the grille and the lamps)
        eye: { x: -0.85, y: 1.08, style: 'closed' },                    // (far back under the roof, over the cowl: the bonnet stretches ahead)
        door: [0.25, -0.92], bumpF: 0.3, bumpR: 0.2, bumpY: [0.72, 0.62], cage: true,
        crush: { x0: -1.72, x1: -0.37, z: 0.66 } },                     // (the roof and the fastback's glass; clear of the deck under the wing)
      wheels: { style: 'slick', w: 0.3, wR: 0.33, gap: 0.06 },
      budget: { inner: 1400 }, budgetHi: { inner: 1750 }, hi: true,   // (the inner block: the cabin, the engine bay and the underside 'dno', drawn only once a part is off; the outer shell as every car's, Visoki's the same)
      // the standard regions, but the bonnet from the cowl (the windscreen's second section, at the sails, would start it there) to the front
      // clip: the nose ahead of the fenders (its top, its corners by the lamps, its fascia) is all the front bumper's
      regions: (std) => std.flatMap(r => r.part === 'hood' ? [{ part: 'bumperF', x: [2.03, 2.6], bands: ['window', 'edge', 'crown'] }, Object.assign({}, r, { x: [0.05, 2.03] })] : [r]),
      build(K) {
        const P = K.paint, S = K.strp, B = K.black, D = K.dark, G = K.GLASS, RED = K.rgb(0xd0141a);
        // ---- the shell: the paint, the glass (windscreen, side windows, the fastback's glass), the tuck all round black (the skirts, the arches' ledges) ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return B;
          if (kind === 'gf') return (e === 2 || e === 6) && at.x > -0.2 ? P : e >= 2 && e <= 6 ? G : P;   // (the side glass up to the mirror sails)
          if (kind === 'r') return e === 2 || e === 6 ? G : P;
          if (kind === 'gr') return e >= 3 && e <= 5 ? G : P;
          return P;
        }, { caps: { front: { col: P, colLow: B, cut: 0.215, high: 'bumperF' }, rear: { col: P, colLow: B } } });   // (the fascia's black lip over the splitter, the rear bumper's black face)
        const D2 = L.decal, XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        // the livery: twin stripes over the bonnet, the roof and the deck (off the glass); the skirts black from arch to arch
        for (const s of [-1, 1]) for (const [x0, x1] of [[0.1, 2.31], [-1.12, -0.66], [-2.33, -1.92]]) D2.top([[x0, s * 0.05], [x1, s * 0.05], [x1, s * 0.2], [x0, s * 0.2]], S, 0.008);
        D2.side([[XA + 0.04, 0.1], [XB - 0.04, 0.1], [XB - 0.04, 0.3], [XA + 0.04, 0.3]], B, null, 0.005);
        D2.side([[XA + 0.04, 0.315], [XB - 0.04, 0.315], [XB - 0.04, 0.345], [XA + 0.04, 0.345]], S, null, 0.005);   // (a line in the stripe colour over them)
        // the greenhouse: the A-pillars and the B-pillar in the paint, the small quarter window's raked rear edge
        D2.band([[-0.62, 0.84], [-0.2, 0.62], [-0.2, 1], [-0.62, 1]], P, null, 0.006);
        D2.band([[-0.98, 0], [-0.92, 0], [-0.92, 1], [-0.98, 1]], P, null, 0.006);
        D2.band([[-1.16, -0.01], [-1.0, -0.01], [-1.16, 1.01]], P, null, 0.006);
        // the louvres over the front wheels (the fenders' tops), the vents behind them (the fenders' sides), the bonnet's vent
        for (let i = 0; i < 7; i++) { const x = 1.0 + i * 0.085; D2.band([[x, 0.22], [x + 0.04, 0.22], [x + 0.04, 0.88], [x, 0.88]], B, null, 0.006); }
        D2.side([[0.56, 0.44], [0.7, 0.44], [0.8, 0.7], [0.66, 0.7]], B, null, 0.006);
        K.part('hood', () => K.deli('hauba', () => {   // (the garage's bonnet in place of the vent: mounts.hauba)
          D2.top([[1.52, -0.26], [1.86, -0.26], [1.86, 0.26], [1.52, 0.26]], B, 0.014);
          for (let i = 0; i < 3; i++) { const x = 1.58 + i * 0.09; D2.top([[x, -0.24], [x + 0.03, -0.24], [x + 0.03, 0.24], [x, 0.24]], D, 0.018); } }));
        // the sun strip across the windscreen's top (the stripe colour), the louvres behind the rear wheels
        K.deli('soncni_pas', () => { for (const [z0, z1] of [[-0.6, -0.245], [-0.23, 0.23], [0.245, 0.6]]) D2.top([[-0.62, z0], [-0.55, z0], [-0.55, z1], [-0.62, z1]], S, 0.008); });   // (the garage's in its place: mounts.soncni_pas)
        for (let i = 0; i < 4; i++) { const x = -1.9 - i * 0.05; D2.side([[x - 0.025, 0.42], [x, 0.42], [x, 0.66], [x - 0.025, 0.66]], B, null, 0.006); }
        // the quick-fill valves on the sails (the C-pillars)
        D2.band([0, 1, 2, 3, 4, 5].map(i => [-1.47 + Math.cos(i * Math.PI / 3) * 0.035, 0.52 + Math.sin(i * Math.PI / 3) * 0.09]), [0.55, 0.56, 0.6], null, 0.008);
        // the start number on the doors
        for (const s of [-1, 1]) K.number(-0.38, 0.56, s * 0.936, 0.3, { dir: s < 0 ? '-z' : 'z', host: s < 0 ? 'doorL' : 'doorR' });
        // ---- the nose: the fascia's big grille, the brake ducts, the slim lamps in black at its upper corners (with the fascia), the stripes
        //      on down to the grille, the tow strap ----
        K.deli('maska', () => K.grille(2.334, 0.31, 0, 0.92, 0.22, { slats: 3, host: 'bumperF' }));   // (the garage's grille in its place: mounts.maska)
        for (const s of [-1, 1]) {
          K.rect(2.334, 0.28, s * 0.74, 0.22, 0.13, B, { host: 'bumperF' });
          K.rect(2.336, 0.4925, s * 0.125, 0.15, 0.145, S, { host: 'bumperF' });
        }
        // (the lamps parts of their own, on the bumper: headL, headR; the garage's in their place and in their frame: K.deli, mounts.zarometi;
        // the lens swept back over the nose in its colour: DELI.lampLook)
        K.deli('zarometi', () => { for (const s of [-1, 1]) K.headLamp(2.338, 0.5, s * 0.66, 0.04, { shape: 'rect', w: 0.3, h: 0.08, ring: B, host: s < 0 ? 'headL' : 'headR' }); }, (zn) => {
          const LK = zn && typeof DELI !== 'undefined' ? DELI.lampLook(zn) : null;
          for (const s of [-1, 1]) { const h = s < 0 ? 'headL' : 'headR';
            if (zn) K.box(2.326, 0.448, s * 0.66, 0.02, 0.104, 0.324, 0, B, null, false, { host: h });   // (the stock lamp's frame round the garage's)
            D2.top([[2.24, s * 0.5], [2.33, s * 0.5], [2.33, s * 0.79], [2.24, s * 0.8]], LK ? LK.col : [0.78, 0.8, 0.84], 0.008, { host: h }); } });   // (the lens swept back over the nose)
        K.deli('vlecne_kljuke', () => K.rect(2.336, 0.22, -0.46, 0.05, 0.07, RED, { host: 'bumperF' }));   // (the tow strap; the garage's tow points in its place and behind: mounts.vlecne_kljuke)
        // the dive planes on the bumper's corners (two a side, their trailing edges up: thin, a face over and one under)
        const fin = (pts, col, o) => { K.face(pts, col, o); K.face(pts.slice().reverse().map(p => [p[0], p[1] - 0.01, p[2]]), col, o); };
        K.part('bumperF', () => { for (const s of [-1, 1]) for (const [x0, y0, x1, y1] of [[2.31, 0.41, 2.14, 0.46], [2.33, 0.28, 2.15, 0.34]]) {
          const q = [[x0, y0, s * 0.92], [x1, y1, s * 0.97], [x1, y1, s * 1.025], [x0, y0, s * 1.0]]; fin(s < 0 ? q.slice().reverse() : q, B);
        } }, { hinge: [[2.1, 0.6, -0.85], [2.1, 0.6, 0.85]] });
        // the splitter under the nose (its top, its underside, its leading edge)
        K.part('splitter', () => K.deli('aero', () => { const q = [[1.95, 0.15, -0.98], [1.95, 0.15, 0.98], [2.31, 0.15, 0.98], [2.36, 0.15, 0.86], [2.36, 0.15, -0.86], [2.31, 0.15, -0.98]];
          fin(q, B); K.rect(2.36, 0.145, 0, 1.72, 0.01, B); }), { hinge: [[1.95, 0.14, -0.9], [1.95, 0.14, 0.9]] });
        // ---- the tail: a black band with the slim lamps across its top, the rain light, the exhausts under the bumper's corners, the ducktail's lip ----
        for (const s of [-1, 1]) { const tp = s < 0 ? 'tailL' : 'tailR', z0 = s < 0 ? -0.83 : 0, z1 = z0 + 0.83;   // (each half of the band with its lamp a part of its own; its top 4 mm further back: the piece on the road has a volume)
          K.face([[-2.352, 0.81, z0], [-2.352, 0.81, z1], [-2.356, 0.91, z1], [-2.356, 0.91, z0]], B, { host: tp }); }
        K.deli('zadnje_luci', () => { for (const s of [-1, 1]) K.tailLamp(-2.355, 0.86, s * 0.6, 0.4, 0.05, { host: s < 0 ? 'tailL' : 'tailR' }); });   // (the garage's in their place, in the band: mounts.zadnje_luci)
        K.deli('auspuh', () => { for (const s of [-1, 1]) K.exhaust(-2.37, 0.25, s * 0.84, 0.045, 0.3, { n: 6, col: [0.5, 0.47, 0.44], part: 'body' }); });   // (the garage's: mounts.auspuh)
        K.rect(-2.352, 0.47, 0, 0.14, 0.05, RED, { dir: '-x', host: 'bumperR' });
        K.box(-2.335, 0.975, 0, 0.03, 0.03, 1.6, 0, B, null, false, { part: 'trunk' });
        // the diffuser: the ramp up to the tail, its fins (thin: a face either side)
        K.part('diffuser', () => {
          K.face([[-1.86, 0.12, 0.74], [-2.36, 0.33, 0.74], [-2.36, 0.33, -0.74], [-1.86, 0.12, -0.74]], B);   // (its underside: seen from behind)
          for (const z of [-0.72, -0.36, 0, 0.36, 0.72]) { const q = [[-1.92, 0.115, z], [-2.37, 0.335, z], [-2.37, 0.115, z]]; K.face(q, B); K.face(q.slice().reverse(), B); }
        }, { hinge: [[-1.86, 0.12, -0.7], [-1.86, 0.12, 0.7]] });
        // ---- the wing: the main plane (an airfoil, its trailing edge raised: black carbon, it reads over the deck from the chase camera) and a flap
        //      over it (the stripe colour), the endplates (the paint), the swan necks over its leading edge ----
        K.part('wing', () => K.deli('krilo', () => {   // (the garage's wing in its place: K.deli, mounts.krilo)
          const AF = [[-2.03, 1.18], [-2.05, 1.202], [-2.13, 1.216], [-2.25, 1.225], [-2.35, 1.232], [-2.352, 1.223], [-2.25, 1.204], [-2.13, 1.185], [-2.05, 1.173]];
          K.skin([-0.9, 0.9].map(z => AF.map(([x, y]) => [x, y, z])), B);   // (its ends in the endplates)
          K.wingPlank(-2.27, 1.24, -2.36, 1.262, 0.012, -0.9, 0.9, S);
          for (const s of [-1, 1]) {
            const ep = [[-2.0, 1.11, s * 0.905], [-2.37, 1.12, s * 0.905], [-2.37, 1.28, s * 0.905], [-2.04, 1.255, s * 0.905]]; K.face(ep, P); K.face(ep.slice().reverse(), P);   // (thin: a face either side)
            const path = [[-1.95, 0.955], [-1.985, 1.16], [-2.03, 1.242], [-2.095, 1.252], [-2.16, 1.216]], wd = [0.075, 0.06, 0.05, 0.048, 0.055], t = 0.013;
            K.skin(path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], tl = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / tl, ny = (b[0] - a[0]) / tl, h = wd[i] / 2;
              return [[p[0] + nx * h, p[1] + ny * h, s * 0.42 - t], [p[0] + nx * h, p[1] + ny * h, s * 0.42 + t], [p[0] - nx * h, p[1] - ny * h, s * 0.42 + t], [p[0] - nx * h, p[1] - ny * h, s * 0.42 - t]]; }), B);   // (its ends in the deck and the wing)
          }
        }), { noCrush: true, noDent: true, hinge: [[-1.95, 0.97, -0.42], [-1.95, 0.97, 0.42]] });
        // ---- the wide arches' lips (in the fenders and the quarters) ----
        for (const s of [-1, 1]) { K.flare(K.fx, 0.4, 0.45, s * 0.975, s * 1.025, P, { n: 5 }); K.flare(K.rx, 0.4, 0.45, s * 0.985, s * 1.025, P, { n: 5 }); }
        // the front wheels' housings: behind the arch's edge a dark gusset each way over the tub's rim (the arch and the tub are cut into other
        // corners: slits between them); under the bonnet the same tub from the engine bay's side (the shell's own is seen only from the wheel:
        // past the tyre one saw the road): its two ends, its top, its wall, over the arch and clear of the turned wheel;
        // the wedge behind it between the floor and the fender's foot
        for (const s of [-1, 1]) { const X = K.fx, Y = K.rw, zo = s * 0.93, zi = s * 0.53, H = [[0.73, 0.18], [0.24, 0.745], [-0.24, 0.745], [-0.5, 0.2]], LN = [0.11, 0.11, 0.11], IB = { inner: true, part: 'body' };
          const f = (pts, col, up, o) => K.face(up ? pts : pts.slice().reverse(), col, o);
          for (const e of [-1, 1]) f([[20, 0.396, 0.9], [45, 0.5, 0.965], [70, 0.396, 0.9]].map(([a, r, z]) => [X + e * r * Math.cos(a * Math.PI / 180), Y + r * Math.sin(a * Math.PI / 180), s * z]), [0.02, 0.02, 0.022], s * e > 0, {});
          for (let i = 0; i < 3; i++) { const [a, b] = [H[i], H[i + 1]]; f([[X + a[0], a[1], zo], [X + a[0], a[1], zi], [X + b[0], b[1], zi], [X + b[0], b[1], zo]], LN, s > 0, IB); }
          f(H.map(([x, y]) => [X + x, y, zi]), LN, s < 0, IB); f([[0.9, 0.35, s * 0.89], [0.25, 0.155, s * 0.89], [0.9, 0.155, s * 0.85]], LN, s < 0, IB); }
        // ---- the mirrors (black, on stalks from the doors' tops), the wiper ----
        K.deli('ogledala', () => { for (const s of [-1, 1]) K.mirror(0.0, 0.95, s * 1.0, { w: 0.17, h: 0.07, d: 0.12, col: B, arm: B, z0: s * 0.92 }); });   // (the garage's: mounts.ogledala)
        for (const s of [-1, 1]) {
          K.bar([0.05, 0.872, s * 0.905], [0.01, 0.935, s * 0.96], 0.016, B, { n: 4, part: s < 0 ? 'mirrorL' : 'mirrorR' }); }
        K.bar([0.04, 0.935, -0.52], [0.0, 0.95, 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        K.part('trunk', () => K.deli('zaluzije', () => {}));   // (the garage's louvres on the glass: none stock)
        K.part('body', () => K.deli('antena', () => {}));   // (the garage's aerials on the roof: none stock)
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); K.deli('zamasek', () => {}); });   // (K115: none stock)
        K.part('trunk', () => K.deli('prtljaznik', () => {}));
        for (const id of ['zmigavci', 'relijske_luci', 'lovilci_blata', 'vrata', 'crte', 'nalepke', 'celjusti']) K.deli(id, () => {});   // (stock: none)
        // ---- the hinges: the bonnet at the cowl, the boot lid at the rear glass, the doors at their front edges, the bumpers at their tops ----
        K.hinge('hood', [0.07, 0.885, -0.6], [0.07, 0.885, 0.6]);
        K.hinge('trunk', [-1.9, 0.965, -0.6], [-1.9, 0.965, 0.6]);
        for (const s of [-1, 1]) K.hinge(s < 0 ? 'doorL' : 'doorR', [0.25, 0.25, s * 0.93], [0.25, 0.85, s * 0.93]);
        K.hinge('bumperR', [-2.2, 0.6, -0.85], [-2.2, 0.6, 0.85]);
        // (a bar's or a tube's n sides from a to b without the ones facing up (out: 1) or down (-1): where nothing ever sees them)
        const part = (a, b, ra, rb, n, out, col, o) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u = a.map((v, i) => (b[i] - v) / L), l = Math.hypot(u[0], u[2]), p = [u[2] / l, 0, -u[0] / l], q = [-u[1] * p[2], u[0] * p[2] - u[2] * p[0], u[1] * p[0]];   // (p level, q up: across the bar)
          const at = (e, t, r) => e.map((v, i) => v + (p[i] * Math.cos(t) + q[i] * Math.sin(t)) * r), up = Math.sign(q[1]) * out;
          for (let i = 0; i < n; i++) { const t = (i + 1) / n * Math.PI * 2, h = Math.PI / n; if (Math.sin(t) * up < 0.5) K.face([at(b, t - h, rb), at(b, t + h, rb), at(a, t + h, ra), at(a, t - h, ra)], col, o); } };
        // ---- the underside, for the garage's view from below (the lift): in the inner block, no paint on it, never dented (the body's sub-range
        //      'dno'). A GT racer's flat carbon floor from the splitter's heel to the diffuser's throat, front engine, rear drive. From the
        //      nose: the open bay between the front wheels (the lower wishbones), the V8's guard, the gearbox in the tunnel's mouth, the prop
        //      shaft in the tunnel, the differential and the half shafts in the bay between the rear wheels; either side of the tunnel the
        //      bank's pipe with its flat silencer in a recess of the floor, under the rear axle and up over the diffuser to its tip. Visoki:
        //      the skid blocks, the rack and its rods, the anti-roll bars (clear of the garage's, DELI.build's), the uprights' feet, the straps
        //      and hangers, the heat shields, the guard's slots, the collector tank's hatch, the air jacks' feet. Nothing under 0.115 (the
        //      diffuser's fins), nothing over the cabin's floor but in the tunnel ----
        { const CFL = [0.085, 0.085, 0.095], CFL2 = [0.115, 0.115, 0.125], PLK = [0.33, 0.23, 0.14], STL = [0.22, 0.22, 0.235], AL = [0.48, 0.49, 0.51], AL2 = [0.36, 0.37, 0.39], EXH = [0.42, 0.39, 0.35], EXH2 = [0.5, 0.48, 0.45], RUB = [0.05, 0.05, 0.055];
          const hi = K.hi, XF = K.arches[0].x, XR = K.arches[1].x, HF = K.hw - 0.15, HR = K.hw - 0.165, WZ = 0.62;   // (HF, HR: the tyres' inner faces, front and rear; WZ: the floor's half width between the wheels)
          const FL = [[1.96, 0.155], [1.7, 0.155], [0.88, 0.148], [0.1, 0.136], [-0.98, 0.131], [-1.58, 0.13], [-1.862, 0.121]];   // (the floor's height along the car: just over the shell's foot)
          const fy = (x) => { for (let i = 1; i < FL.length; i++) if (x >= FL[i][0]) { const [a, b] = [FL[i - 1], FL[i]]; return b[1] + (a[1] - b[1]) * Math.min(1, (x - b[0]) / (a[0] - b[0])); } return FL[FL.length - 1][1]; };
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const DN = [0, -1, 0], at = (x0, x1, y0, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col || CFL, DN);
          const pan = (x0, x1, z0, z1, col, d) => at(x0, x1, fy(x0) - (d || 0), fy(x1) - (d || 0), z0, z1, col);   // (a strip of the floor from x0 to x1, from z0 to z1, d under it)
          const wall = (x, z0, z1, y1, s) => fc([[x, fy(x), z0], [x, y1, z0], [x, y1, z1], [x, fy(x), z1]], CFL, [s, 0, 0]), side = (x0, x1, z, y1, s) => fc([[x0, fy(x0), z], [x1, fy(x1), z], [x1, y1, z], [x0, y1, z]], CFL, [0, 0, s]);
          // (an open-topped trough hanging under the floor: its foot x0 .. x1, half width w round zc, at y0; its four walls flare by e up to y1)
          const tub = (x0, x1, zc, w, y0, y1, e, col, colB) => { const a = [[x0, y0, zc - w], [x1, y0, zc - w], [x1, y0, zc + w], [x0, y0, zc + w]], b = [[x0 - e, y1, zc - w - e], [x1 + e, y1, zc - w - e], [x1 + e, y1, zc + w + e], [x0 - e, y1, zc + w + e]];
            fc(a, colB || col, DN);
            for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; fc([a[i], a[j], b[j], b[i]], col, [(a[i][0] + a[j][0]) / 2 - (x0 + x1) / 2, 0, (a[i][2] + a[j][2]) / 2 - zc]); } };
          const blade = (a, b, w) => fc([[a[0] - w, a[1], a[2]], [a[0] + w, a[1], a[2]], [b[0] + w, b[1], b[2]], [b[0] - w, b[1], b[2]]], STL, DN);
          const rod = (a, b, r, col, n) => K.bar(a, b, r, col || STL, { n: n || 3 }), tube = (a, b, r, col, n, r2) => K.cyl(a, b, r, col, { n, r2, capA: null, capB: null });
          const F0 = XF - 0.18, F1 = XF + 0.2, R1 = XR + 0.18, R0 = XR - 0.18, FR = 0.235, RR = 0.262, TW = 0.112, TY = 0.3, EZ = 0.35, E0 = 0.285, E1 = 0.415, EY = 0.163;   // (the two bays and their roofs; the tunnel's half width and roof, inside the cabin's own; the exhaust's recesses, their roof just under the cabin's floor)
          K.part('body', () => {
            // the floor: the nose, beside the front bay, under the engine, the cabin's strips, beside the rear bay to the diffuser's throat
            pan(1.7, 1.96, -0.86, 0.86); pan(F1, 1.7, -WZ, WZ); pan(0.88, F0, -WZ, WZ); pan(0.1, 0.88, -0.845, 0.845); pan(-1.862, R0, -WZ, WZ);
            for (const s of [-1, 1]) { pan(-0.98, 0.1, s * E1, s * 0.845); pan(R1, -0.98, s * E1, s * WZ); pan(R1, 0.1, s * TW, s * E0);
              // the tunnel's side, the exhaust's recess
              side(R1, 0.1, s * TW, TY, -s); at(R1, 0.1, EY, EY, s * E0, s * E1, CFL2); side(R1, 0.1, s * E0, EY, s); side(R1, 0.1, s * E1, EY, -s); wall(0.1, s * E0, s * E1, EY, -1);
              wall(R1, s * TW, s * WZ, RR, -1); }
            at(R1, 0.1, TY, TY, -TW, TW, CFL2); wall(0.1, -TW, TW, TY, -1);
            // the bays' roofs and ends
            at(F0, F1, FR, FR, -WZ, WZ, CFL2); wall(F0, -WZ, WZ, FR, 1); wall(F1, -WZ, WZ, FR, -1); at(R0, R1, RR, RR, -WZ, WZ, CFL2); wall(R0, -WZ, WZ, RR, 1);
            // the V8's guard under its sump; the gearbox in the tunnel's mouth, the prop shaft, the differential
            pan(0.37, 0.88, -0.27, 0.27, AL2, 0.002); pan(0.88, 1.05, -0.27, 0.27, AL2, 0.002); pan(0.42, 0.88, -0.22, 0.22, AL, 0.004); pan(0.88, 1.0, -0.22, 0.22, AL, 0.004);   // (flush: from the side nothing may show under the shell's foot)
            part([0.09, 0.225, 0], [-0.4, 0.225, 0], 0.088, 0.05, 6, 1, AL2);
            part([-0.4, 0.225, 0], [XR + 0.11, 0.225, 0], 0.03, 0.03, 4, 1, STL);
            tub(XR - 0.08, XR + 0.08, 0, 0.085, 0.158, 0.26, 0.02, AL2, AL);
            for (const s of [-1, 1]) {
              // the half shafts, the lower wishbones, the uprights' feet
              rod([XR, 0.185, s * 0.09], [XR, 0.186, s * HR], 0.0145, STL);
              blade([R1 - 0.03, 0.165, s * 0.24], [XR + 0.03, 0.176, s * HR], 0.018); blade([R0 + 0.03, 0.165, s * 0.24], [XR - 0.03, 0.176, s * HR], 0.018);
              blade([F0 + 0.03, 0.18, s * 0.22], [XF - 0.01, 0.23, s * HF], 0.018); blade([F1 - 0.03, 0.18, s * 0.22], [XF + 0.01, 0.23, s * HF], 0.018);
              // the exhaust: the pipe from the engine bay down into its recess, the flat silencer, under the axle, up over the diffuser to the tip (the garage's options' way: the garage's pipes lie round it)
              part([0.09, 0.143, s * EZ], [-0.4, 0.143, s * EZ], 0.021, 0.021, 4, 1, EXH);
              tub(-0.86, -0.42, s * EZ, 0.045, 0.121, EY, 0.012, EXH2, EXH);
              part([-0.88, 0.143, s * EZ], [-1.58, 0.141, s * EZ], 0.021, 0.021, 4, 1, EXH);
              rod([-1.58, 0.141, s * EZ], [-1.9, 0.195, s * 0.34], 0.021, EXH, 4); rod([-1.9, 0.195, s * 0.34], [-2.08, 0.262, s * 0.84], 0.021, EXH, 4); }
            if (hi) {
              // the steering rack ahead of the front axle, its track rods; the anti-roll bars, their links
              tube([XF + 0.13, 0.2, -0.36], [XF + 0.13, 0.2, 0.36], 0.02, AL2, 4); rod([XF - 0.14, 0.168, -0.5], [XF - 0.14, 0.168, 0.5], 0.011, STL); rod([XR + 0.155, 0.158, -0.5], [XR + 0.155, 0.158, 0.5], 0.01, STL);
              at(XR + 0.13, XR + 0.17, 0.17, 0.17, -0.2, 0.2, STL); at(-0.835, -0.785, 0.17, 0.17, -TW, TW, STL); at(-0.29, -0.23, 0.134, 0.134, -TW, TW, STL);   // (the cross-members under the differential's nose, the shaft's centre bearing, the gearbox)
              for (const x of [0.52, 0.66, 0.8, 0.94]) pan(x - 0.02, x + 0.02, -0.17, 0.17, RUB, 0.006);   // the guard's cooling slots
              at(-1.8, -1.64, fy(-1.8) - 0.002, fy(-1.64) - 0.002, -0.2, 0.2, CFL2);   // the collector tank's hatch
              pan(1.78, 1.9, -0.34, 0.34, RUB, 0.002);   // the radiator's outlet
              for (const z of [-0.6, 0, 0.6]) pan(1.72, 1.93, z - 0.045, z + 0.045, PLK, 0.004);   // the skid blocks
              for (const s of [-1, 1]) {
                rod([XF + 0.13, 0.198, s * 0.36], [XF + 0.02, 0.245, s * HF], 0.01);
                rod([XF - 0.14, 0.168, s * 0.5], [XF - 0.05, 0.214, s * 0.56], 0.011, STL); rod([XR + 0.155, 0.158, s * 0.5], [XR + 0.03, 0.17, s * 0.68], 0.01, STL);
                at(XR - 0.05, XR + 0.05, 0.17, 0.17, s * (HR - 0.03), s * HR, AL2); at(XF - 0.05, XF + 0.05, 0.224, 0.224, s * (HF - 0.03), s * HF, AL2);   // the uprights
                for (const x of [-0.76, -0.52]) at(x - 0.012, x + 0.012, 0.1195, 0.1195, s * EZ - 0.05, s * EZ + 0.05, STL);   // the silencer's straps
                for (const x of [-0.2, -1.05]) at(x - 0.014, x + 0.014, 0.1205, 0.1205, s * EZ - 0.022, s * EZ + 0.022, STL);   // the pipe's hangers
                at(R0 + 0.02, R1 - 0.02, 0.22, 0.22, s * E0, s * E1, AL);   // the heat shield over the pipe in the rear bay
                for (const x of [0.7, -0.86]) pan(x - 0.05, x + 0.05, s * 0.67, s * 0.77, AL, 0.002);   // the air jacks' feet
                pan(-0.94, 0.08, s * 0.6 - 0.004, s * 0.6 + 0.004, RUB, 0.001);   // the floor panels' joint
              }
            }
          }, { sub: 'dno', noCrush: true, inner: true }); }
        // ---- inside (seen once a part is off): a GT racer's cabin, one seat (left). The floor and the bulkheads, the tunnel with the sequential
        //      lever, the carbon dashboard with the rev counter's pod and the switch panel, the wheel with its buttons, the pedals, the bucket
        //      seat with its harness, the doors' cards; the cage, the extinguisher; the V8 behind the front axle, the radiator behind the
        //      grille, the fuel cell under the deck. Nothing hangs from the roof (the roof caves in down to what stands under it) ----
        const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), DZ = -0.36;
        const CF = [0.1, 0.1, 0.11], CF2 = [0.16, 0.16, 0.175], CF3 = [0.24, 0.24, 0.26], ALU = [0.6, 0.61, 0.64], ALU2 = [0.4, 0.41, 0.44], FLR = [0.3, 0.31, 0.33], CLOTH = [0.21, 0.21, 0.23],
          WH = [0.93, 0.93, 0.9], YEL = [0.95, 0.78, 0.1], GRN = [0.15, 0.75, 0.25], BLU = [0.2, 0.45, 0.85], ORA = [0.96, 0.45, 0.08];
        // (a face seen from the side `out` points to, whatever its points' order)
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o || IN); };
        // the floor (sheet metal, just over the shell's own: narrower between the rear wheels' tubs, rising with the sill behind the seat), the
        // heel plate, the firewall, the bulkhead behind the seat, the tubs
        K.rect(-0.47, 0.167, 0, 1.06, 1.58, FLR, Object.assign({ dir: 'y' }, IN));
        K.rect(-1.075, 0.167, 0, 0.15, 1.28, FLR, Object.assign({ dir: 'y' }, IN));
        face([[-1.15, 0.167, -0.64], [-1.15, 0.167, 0.64], [-1.56, 0.225, 0.64], [-1.56, 0.225, -0.64]], FLR, [0, 1, 0]);
        K.rect(-0.28, 0.17, DZ, 0.42, 0.42, ALU, Object.assign({ dir: 'y' }, IN));
        K.rect(-0.3, 0.17, 0.45, 0.34, 0.4, ALU2, Object.assign({ dir: 'y' }, IN));
        for (const [d, c] of [['-x', CF2], ['x', ALU2]]) K.rect(0.06, 0.37, 0, 1.64, 0.46, c, Object.assign({ dir: d }, IN));
        for (const [d, c] of [['x', CF2], ['-x', CF]]) K.rect(-1.56, 0.4, 0, 1.3, 0.52, c, Object.assign({ dir: d }, IN));
        for (const s of [-1, 1]) { face([[-1.0, 0.145, s * 0.65], [-1.56, 0.145, s * 0.65], [-1.56, 0.66, s * 0.65], [-1.0, 0.66, s * 0.65]], CF2, [0, 0, -s]);
          face([[-1.0, 0.145, s * 0.65], [-1.0, 0.145, s * 0.84], [-1.0, 0.66, s * 0.84], [-1.0, 0.66, s * 0.65]], CF2, [1, 0, 0]); }
        // the tunnel; on it the sequential lever (its plate, gaiter, knob)
        K.box(-0.7, 0.145, 0, 1.6, 0.17, 0.24, 0, CF2, CF3, true, IN);
        K.box(-0.74, 0.315, -0.03, 0.17, 0.02, 0.11, 0, ALU2, ALU, true, IN);
        K.cyl([-0.74, 0.335, -0.03], [-0.75, 0.41, -0.03], 0.036, CF, inn({ r2: 0.014, capA: null, capB: null }));
        K.bar([-0.75, 0.41, -0.03], [-0.79, 0.6, -0.03], 0.01, ALU, inn({ n: 3 }));
        K.box(-0.793, 0.59, -0.03, 0.045, 0.06, 0.045, 0, CF, CF3, true, IN);
        // the dashboard: a carbon shelf under the windscreen from side to side (its top, its face, its knee, its underside), vents on its top
        { const prof = [[0.03, 0.85], [-0.24, 0.85], [-0.36, 0.815], [-0.39, 0.74], [-0.36, 0.62], [-0.2, 0.57], [0.02, 0.6]];
          K.skin([-0.84, 0.84].map(z => prof.map(([x, y]) => [x, y, z])), (k, e) => e === 2 || e === 3 ? CF2 : CF, CF, CF, IN);
          for (const z of [DZ, -DZ]) K.rect(-0.08, 0.853, z, 0.05, 0.3, B, Object.assign({ dir: 'y' }, IN)); }
        // the pod behind the wheel: the rev counter (its rim, its scale to the red, the needle), the water and the oil gauges beside it, the
        // shift lights over it
        { const X = -0.432, tick = (cy, cz, r0, r1, a, w, col, dx) => { const c = Math.cos(a), sn = Math.sin(a), h = w / 2, x = X - (dx || 0.003);
            face([[x, cy + c * r0 + sn * h, cz + sn * r0 - c * h], [x, cy + c * r0 - sn * h, cz + sn * r0 + c * h], [x, cy + c * r1 - sn * h, cz + sn * r1 + c * h], [x, cy + c * r1 + sn * h, cz + sn * r1 - c * h]], col, [-1, 0, 0]); };
          const needle = (cy, cz, r, a, col) => { const c = Math.cos(a), sn = Math.sin(a), x = X - 0.004; face([[x, cy + sn * 0.005, cz - c * 0.005], [x, cy - sn * 0.005, cz + c * 0.005], [x, cy + c * r, cz + sn * r]], col, [-1, 0, 0]); };
          K.box(-0.37, 0.79, DZ, 0.12, 0.118, 0.36, 0, CF, CF2, true, IN);
          const disc = (cy, cz, r, d, col, n = 8) => face(Array.from({ length: n }, (_, i) => [X - d, cy + Math.cos(i * 2 * Math.PI / n) * r, cz + Math.sin(i * 2 * Math.PI / n) * r]), col, [-1, 0, 0]);
          disc(0.849, DZ, 0.052, 0.001, ALU); disc(0.849, DZ, 0.045, 0.002, B);
          for (let i = 0; i < 8; i++) tick(0.849, DZ, i % 2 ? 0.035 : 0.031, 0.042, (-135 + i * 270 / 7) * Math.PI / 180, i > 5 ? 0.014 : 0.007, i > 5 ? RED : WH);
          needle(0.849, DZ, 0.039, 0.75, ORA);
          for (const s of [-1, 1]) { const z = DZ + s * 0.115;
            disc(0.845, z, 0.032, 0.001, B, 5); for (const [a, c] of [[0.5, RED], [-0.5, WH]]) tick(0.845, z, 0.018, 0.027, a * Math.PI, 0.006, c);
            needle(0.845, z, 0.024, s * 0.5 - 0.3, ORA); }
          K.box(-0.4, 0.908, DZ, 0.04, 0.02, 0.17, 0, CF, null, true, IN);
          [GRN, GRN, YEL, YEL, RED].forEach((c, i) => K.rect(-0.4215, 0.918, DZ - 0.06 + i * 0.03, 0.02, 0.011, c, Object.assign({ dir: '-x' }, IN))); }
        // the switch panel in the middle: a display, a row of buttons, a row of toggles, the red master switch
        { const X = -0.418, r = (y, z, w, h, c) => K.rect(X, y, z, w, h, c, Object.assign({ dir: '-x' }, IN));
          K.rect(-0.417, 0.72, 0.1, 0.34, 0.2, CF3, Object.assign({ dir: '-x' }, IN));   // (the panel, its rims back to the dashboard)
          face([[-0.417, 0.82, -0.07], [-0.417, 0.82, 0.27], [-0.383, 0.82, 0.27], [-0.383, 0.82, -0.07]], CF3, [0, 1, 0]);
          for (const s of [-1, 1]) { face([[-0.417, 0.62, 0.1 + s * 0.17], [-0.417, 0.82, 0.1 + s * 0.17], [-0.383, 0.82, 0.1 + s * 0.17], [-0.383, 0.62, 0.1 + s * 0.17]], CF3, [0, 0, s]); }
          r(0.775, 0.04, 0.15, 0.062, B); r(0.775, 0.04, 0.132, 0.046, [0.2, 0.42, 0.5]);
          [GRN, YEL, BLU, WH, ORA].forEach((c, i) => r(0.715, -0.03 + i * 0.045, 0.026, 0.022, c));
          for (let i = 0; i < 4; i++) r(0.655, -0.02 + i * 0.045, 0.012, 0.03, ALU);
          r(0.73, 0.21, 0.045, 0.045, RED); r(0.685, 0.21, 0.05, 0.035, YEL); }
        // the wheel: a round rim (a yellow mark at its top), three spokes, the hub's plate with its buttons, the column
        { const C = [-0.6, 0.77, DZ], ax = [0.94, -0.34], R = 0.15, rr = 0.016, e2 = [-ax[1], ax[0]];
          const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
          const wp = (u, v, d) => [C[0] + e2[0] * v + ax[0] * d, C[1] + e2[1] * v + ax[1] * d, C[2] + u];   // (u right, v up in the wheel's plane, d towards the dashboard)
          const rings = []; for (let i = 0; i <= 8; i++) { const a = (i - 0.5) / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
          K.skin(rings, (k) => k === 2 ? YEL : CF, null, null, IN);
          for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, ALU, inn({ n: 3 }));
          K.plate([wp(-0.085, -0.048, 0), wp(0.085, -0.048, 0), wp(0.085, 0.048, 0), wp(-0.085, 0.048, 0)], 0.02, CF2, IN);
          for (const [u, v, c] of [[-0.058, 0.022, RED], [0.058, 0.022, GRN], [-0.058, -0.02, BLU], [0.058, -0.02, YEL]])
            face([wp(u - 0.014, v - 0.012, -0.0115), wp(u + 0.014, v - 0.012, -0.0115), wp(u + 0.014, v + 0.012, -0.0115), wp(u - 0.014, v + 0.012, -0.0115)], c, [-ax[0], -ax[1], 0]);
          for (const s of [-1, 1]) face([wp(s * 0.075, 0.018, 0.03), wp(s * 0.125, 0.026, 0.03), wp(s * 0.118, 0.075, 0.03), wp(s * 0.075, 0.062, 0.03)], ALU, [-ax[0], -ax[1], 0]);   // (the shift paddles behind the rim)
          K.bar(wp(0, 0, 0.01), wp(0, 0, 0.25), 0.024, CF2, inn({ n: 3 })); }
        // the pedals (hinged on the floor: the clutch, the brake, the throttle) on their base, the foot rest beside them
        K.rect(-0.12, 0.187, DZ + 0.02, 0.16, 0.36, ALU2, Object.assign({ dir: 'y' }, IN)); K.rect(-0.2, 0.176, DZ + 0.02, 0.36, 0.022, ALU2, Object.assign({ dir: '-x' }, IN)); K.rect(-0.12, 0.176, DZ - 0.16, 0.16, 0.022, ALU2, Object.assign({ dir: '-z' }, IN));
        for (const [z, w, y1] of [[DZ - 0.1, 0.065, 0.33], [DZ + 0.02, 0.075, 0.33], [DZ + 0.14, 0.05, 0.36]]) {
          face([[-0.19, 0.187, z - w / 2], [-0.19, 0.187, z + w / 2], [-0.105, y1, z + w / 2], [-0.105, y1, z - w / 2]], ALU, [-0.9, 0.3, 0]); }
        face([[-0.24, 0.15, DZ - 0.31], [-0.24, 0.15, DZ - 0.19], [-0.1, 0.3, DZ - 0.19], [-0.1, 0.3, DZ - 0.31]], ALU2, [-0.9, 0.3, 0]);
        // the bucket seat on the floor: the cushion with its thigh bolsters, the back with its side wings, the head rest with its ears (all
        // below the roof bars: under the old seat's top), the red harness with its buckle
        { const bk = (t, off, z) => [-1.12 - 0.115 * t + 0.982 * off, 0.3 + 0.6 * t + 0.188 * off, z];   // (up the back's middle plane, off out of it towards the wheel)
          K.box(-0.93, 0.16, DZ, 0.46, 0.16, 0.42, 0, CF, CLOTH, true, IN);
          for (const s of [-1, 1]) K.box(-0.9, 0.3, DZ + s * 0.215, 0.44, 0.085, 0.05, 0, CF2, null, true, IN);
          K.plate([bk(0, 0, DZ - 0.21), bk(0, 0, DZ + 0.21), bk(1, 0, DZ + 0.19), bk(1, 0, DZ - 0.19)], 0.07, CF, IN);
          face([bk(0.08, 0.037, DZ - 0.14), bk(0.08, 0.037, DZ + 0.14), bk(0.88, 0.037, DZ + 0.13), bk(0.88, 0.037, DZ - 0.13)], CLOTH, [1, 0, 0]);
          for (const s of [-1, 1]) { const z = DZ + s * 0.215;
            K.plate([[-1.11, 0.33, z], [-0.97, 0.38, z], [-1.04, 0.62, z], [-1.13, 0.84, z], [-1.225, 0.86, z]], 0.04, CF2, IN);
            K.plate([[-1.245, 0.845, DZ + s * 0.145], [-1.1, 0.865, DZ + s * 0.145], [-1.11, 0.955, DZ + s * 0.145], [-1.255, 0.975, DZ + s * 0.145]], 0.03, CF2, IN);
            face([bk(0.93, 0.042, DZ + s * 0.1), bk(0.93, 0.042, DZ + s * 0.055), bk(0.1, 0.042, DZ + s * 0.015), bk(0.1, 0.042, DZ + s * 0.06)], RED, [1, 0, 0]);
            face([[-1.0, 0.323, DZ + s * 0.02], [-1.05, 0.323, DZ + s * 0.02], [-1.09, 0.323, DZ + s * 0.2], [-1.04, 0.323, DZ + s * 0.2]], RED, [0, 1, 0]); }
          K.box(-1.24, 0.86, DZ, 0.05, 0.115, 0.26, 0, CF, null, true, IN);
          for (const s of [-1, 1]) face([[-1.27, 0.86, DZ + s * 0.055], [-1.27, 0.86, DZ + s * 0.1], [-1.555, 0.664, DZ + s * 0.13], [-1.555, 0.664, DZ + s * 0.085]], RED, [0, 1, 0]);   // (the shoulder belts on to the bulkhead)
          K.rect(-1.03, 0.33, DZ, 0.055, 0.055, ALU, Object.assign({ dir: 'y' }, IN)); }
        // the doors' cards (with the doors): carbon, a lighter lower panel, the red pull strap, the release lever
        for (const sd of [-1, 1]) { const oo = { inner: true, host: sd < 0 ? 'doorL' : 'doorR' }, dir = sd < 0 ? 'z' : '-z', r = (x, y, d, w, h, c) => K.rect(x, y, sd * (0.874 - d), w, h, c, Object.assign({ dir }, oo));
          r(-0.35, 0.6, 0, 1.1, 0.48, CF2); r(-0.35, 0.5, 0.003, 0.96, 0.2, CF3); r(-0.42, 0.74, 0.004, 0.22, 0.03, RED); r(-0.1, 0.745, 0.004, 0.09, 0.03, ALU); }
        // the electronics on the passenger's floor: the control box; the extinguisher beside it
        K.box(-0.26, 0.149, 0.5, 0.26, 0.07, 0.2, 0, ALU2, ALU, true, IN);
        // the radio (blue) by the tunnel, the brakes' red bias knob on it, the vents in the dashboard's face
        K.rect(-0.3, 0.215, 0.24, 0.17, 0.11, BLU, Object.assign({ dir: 'y' }, IN)); K.rect(-0.385, 0.192, 0.24, 0.11, 0.046, CF, Object.assign({ dir: '-x' }, IN)); K.rect(-0.3, 0.192, 0.295, 0.17, 0.046, CF, Object.assign({ dir: 'z' }, IN));
        K.rect(-0.56, 0.35, 0.05, 0.045, 0.045, RED, Object.assign({ dir: 'y' }, IN)); K.rect(-0.5825, 0.333, 0.05, 0.045, 0.034, RED, Object.assign({ dir: '-x' }, IN));
        for (const [z0, z1] of [[0.42, 0.56], [0.62, 0.76]]) face([[-0.3695, 0.803, z0], [-0.3695, 0.803, z1], [-0.3895, 0.753, z1], [-0.3895, 0.753, z0]], B, [-1, 0.4, 0]);
        K.bar([-0.85, 0.24, 0.36], [-0.79, 0.26, 0.36], 0.022, B, inn({ n: 3 }));
        part([-0.85, 0.24, 0.36], [-1.2, 0.24, 0.36], 0.07, 0.07, 6, -1, RED, IN);   // (the extinguisher on the passenger's side, its front, its strap)
        { const h = [0, 1, 2, 3, 4, 5].map(i => [Math.sin((i + 0.5) * Math.PI / 3), Math.cos((i + 0.5) * Math.PI / 3)]); face(h.map(([y, z]) => [-0.85, 0.24 + y * 0.07, 0.36 + z * 0.07]), RED, [1, 0, 0]); }
        part([-0.98, 0.24, 0.36], [-1.02, 0.24, 0.36], 0.073, 0.073, 6, -1, ALU, IN);
        const hoop = (s) => [[[-1.32, 0.17, s * 0.8], [-1.32, 0.86, s * 0.86]], [[-1.32, 0.86, s * 0.86], [-1.3, 1.08, s * 0.52]], [[-1.3, 1.08, s * 0.52], [-0.68, 1.11, s * 0.55]],
          [[-0.68, 1.11, s * 0.55], [-0.24, 0.62, s * 0.78]], [[-1.32, 0.45, s * 0.84], [-0.26, 0.5, s * 0.8]]];   // (the main hoop, the roof and A-pillar bars, the door bars)
        K.cage(hoop(-1).concat(hoop(1), [[[-1.3, 1.08, -0.52], [-1.3, 1.08, 0.52]], [[-1.32, 0.17, 0.8], [-1.3, 1.08, -0.52]]]), 0.022, null, { n: 4 });
        // ---- the engine bay (KOLIBRI's level, this car's own engine): the flat-plane V8 of the exhaust's note, front, its block back behind the
        //      axle. The block low between the rails, a head down each side with its red cover, the intake's plenum in the vee under its air
        //      trunk, an exhaust collector back along each side; the air box beside the left head, the radiator behind the grille with its
        //      hose; the fuel cell under the deck, the battery on it. The garage's hidden parts keep their places (mounts: K.deli,
        //      js/deli/skriti.js): nothing of the bay in the room of an air filter, a battery, a turbo or a chip ----
        { const hi = K.hi, HO = [0.12, 0.12, 0.13], EX = [0.46, 0.34, 0.26], TK = [0.86, 0.86, 0.8], X0 = 0.37, X1 = 1.1, dir = (d) => Object.assign({ dir: d }, IN);
          K.engine(0.72, 0.22, 0, { l: 0.72, w: 0.42, h: 0.5, col: ALU, cover: ALU2 });   // (the block, the plenum, the trunk)
          for (const s of [-1, 1]) {   // (a head: its cover from the plenum's edge out and down, its underside back in to the block, its front)
            const q = [[0.655, 0.13], [0.535, 0.335], [0.4, 0.205], [0.58, 0.13]].map(([y, z]) => [y, s * z]), at = (x, i) => [x, q[i][0], q[i][1]];
            face([at(X0, 0), at(X1, 0), at(X1, 1), at(X0, 1)], RED, [0, 1, s]);
            face([at(X0, 1), at(X1, 1), at(X1, 2), at(X0, 2)], ALU, [0, -1, s]);
            face([0, 1, 2, 3].map(i => at(X1, i)), ALU, [1, 0, 0]);
            K.bar([1.03, 0.41, s * 0.325], [0.1, 0.25, s * 0.35], 0.036, EX, inn({ n: 3 }));   // (the collector)
            if (hi) {   // (Visoki: the head's back; the four pipes into the collector; the plugs' coils on the cover; a rail of the frame)
              face([0, 1, 2, 3].map(i => at(X0, i)), ALU, [-1, 0, 0]);
              for (let i = 0; i < 4; i++) { const x = 0.48 + i * 0.17;
                K.bar([x + 0.03, 0.47, s * 0.27], [x - 0.02, 0.31 + i * 0.03, s * 0.335], 0.022, EX, inn({ n: 3 }));
                face([[x - 0.03, 0.627, 0.184], [x + 0.03, 0.627, 0.184], [x + 0.03, 0.596, 0.237], [x - 0.03, 0.596, 0.237]].map(([a, b, c]) => [a, b, s * c]), HO, [0, 1, s]); }
              part([0.07, 0.24, s * 0.44], [2.1, 0.24, s * 0.44], 0.03, 0.03, 3, -1, CF3, IN); } }
          K.deli('filter_zraka', () => { K.box(0.6, 0.515, -0.405, 0.3, 0.17, 0.2, 0, HO, CF3, true, IN);   // (the air box; Visoki: its duct up to the trunk's mouth, its clips)
            if (hi) { K.bar([0.72, 0.65, -0.36], [0.94, 0.69, 0.02], 0.045, HO, inn());
              for (const x of [0.52, 0.68]) K.rect(x, 0.655, -0.507, 0.03, 0.04, ALU, dir('-z')); } });
          K.box(2.12, 0.18, 0, 0.08, 0.36, 1.2, 0, D, ALU2, true, IN);   // (the radiator, the hose from the block's front)
          K.bar([2.09, 0.48, -0.36], [1.07, 0.5, -0.1], 0.03, HO, inn({ n: 3 }));
          K.box(-2.08, 0.36, 0, 0.36, 0.3, 0.9, 0, [0.26, 0.26, 0.28], null, true, IN);   // (the fuel cell)
          K.deli('akumulator', () => { K.box(-2.08, 0.66, -0.36, 0.2, 0.15, 0.14, 0, CF, CF3, true, IN);   // (Visoki: its terminals, the live lead forward)
            if (hi) { for (const [z, c] of [[-0.4, RED], [-0.32, ALU]]) K.rect(-2.08, 0.813, z, 0.03, 0.03, c, dir('y'));
              K.bar([-2.08, 0.818, -0.4], [-1.93, 0.655, -0.42], 0.008, RED, inn({ n: 3 })); } });
          if (hi) {
            // Visoki, the block's front: the crank's pulley and the alternator's with the belt round them, the plenum's throttle, the oil's cap
            K.cyl([1.07, 0.32, 0], [1.13, 0.32, 0], 0.07, HO, inn({ n: 6, capA: null, capB: ALU2 }));
            K.cyl([1.0, 0.44, -0.25], [1.13, 0.44, -0.25], 0.05, ALU2, inn({ n: 5, capA: null, capB: HO }));
            K.bar([1.12, 0.39, 0.0], [1.12, 0.49, -0.24], 0.008, B, inn({ n: 3 })); K.bar([1.12, 0.26, -0.04], [1.12, 0.395, -0.28], 0.008, B, inn({ n: 3 }));
            K.cyl([0.46, 0.6, 0.18], [0.46, 0.65, 0.2], 0.03, YEL, inn({ capA: null }));
            // on the firewall: the dry sump's oil tank, the brakes' two reservoirs
            K.cyl([0.2, 0.36, 0.52], [0.2, 0.72, 0.52], 0.085, ALU, inn({ n: 6, capA: null, capB: B }));
            for (const z of [DZ - 0.05, DZ + 0.05]) K.box(0.13, 0.57, z, 0.12, 0.085, 0.06, 0, TK, B, true, IN);
            // at the radiator: its two fans, the coolant's and the washer's bottles
            for (const s of [-1, 1]) K.discX(2.077, 0.36, s * 0.24, 0.15, 8, HO, -1, IN);
            K.box(1.99, 0.4, 0.52, 0.14, 0.16, 0.12, 0, TK, B, true, IN); K.box(1.99, 0.4, -0.54, 0.14, 0.13, 0.12, 0, [0.72, 0.82, 0.92], BLU, true, IN); }
        }
        for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});   // (the other hidden parts: none stock)
      },
    },
  });
})();
