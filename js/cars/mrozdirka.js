/* Vehicle 'mrozdirka' — MROŽ E: a big electric double-cab pickup with a motor on each axle, the first electric off-roader (invented; no real
   model). Signature features: 1) the closed nose with a light bar across it and slim lamps on its corners (no grille), the skid plate
   under it, 2) the light bar across the tailgate, 3) the graphite sills (the battery's) with a thin ice-blue line over them, 4) the open bed
   with two crates strapped in it and the rails along its sides, 5) the roof rails and the graphite flares over the all-terrain tyres.
   L 6.00 W 2.10 H 1.96, wheelbase 3.70, overhangs F 1.05 R 1.15 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'mrozdirka', name: 'MROŽ E', cat: 'elektricni', ord: 5, drive: 'AWD',
    desc: 'Električni pickup 4x4 z dvema motorjema: zaprt nos s svetlobnim pasom, odprt keson.',
    // the AWD layer of the heavy ones (the TUR 6x6's, calmer): the instant torque of the two motors, tall and heavy: slow to turn in
    // (turn, kI), at home on dirt and grass (loose), a soft landing (landV)
    phys: { mass: 3000, a: 1.85, b: 1.85, kI: 1.45, kw: 600, redline: 16000, idle: 0, gears: [1], final: 10.5, rw: 0.43, cDrag: 0.6, len: 5.9, wid: 2.1, steerMax: 0.66,
      ev: true, tracK: 0.9, brakeK: 0.9, spinK: 0.4, loose: 1.1, looseDrag: 0.45, landV: 18, landK: 0.55, sway: 1.5 },
    arc: { amax: 1.78, kv: 1.95, rmin: 5.6 },
    csp: { bx: 0.14, coast: -0.04, thr: 0.02, liftP: 0.08, pwr: 0.12, out: 1.2, turn: 0.9, w: 0.95, tv: 1.3 },
    stats: { power: 10, grip: 8, weight: 1, drift: 9 },
    price: 88000, pk: 'open', field: ['mrozdirka'], fieldN: 9, fill: ['pescenjak'],   // (a bigger race: 9 of its own, the rest a shorter off-roader, as TUR's: 99 long pickups do not fit an open road's finish, tests/rivals-n.test.js)
    snd: { kind: 'ev', hz: 0.75, loud: 1.0 },
    expect: { t100: [3.05, 3.45], vmax: [189, 203], latG: [2.25, 2.35], d100: [25.0, 26] },   // (measured 3.25 / 196 / 2.30 / 25.9)
    partNames: { tailgate: 'tailgate', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp' },
    // the truck's set (the bumpers, the doors, the mirrors) and the pickup's own: the hood, the front fenders, the tailgate, each lamp
    parts: { set: 'truck', ht: 1.92, y0: 0.5,
      extra: {
        hood: { lx: 0.73 },
        fenderL: { lz: -0.95, f: 0.42, h: 0.13 },
        fenderR: { lz: 0.95, f: 0.42, h: 0.13 },
        tailgate: { z: 1, th: 0.7, m: 14, rW: 0.45, h: 0.08, lx: -1.0, lz: 0, f: 0.5 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.98, lz: -0.7, y: 0.93 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.98, lz: 0.7, y: 0.93 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: -0.85, y: 1.08 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.17, h: 0.05, lx: -1.0, lz: 0.85, y: 1.08 },
      },
      over: { doorL: { lx: 0.2 }, doorR: { lx: 0.2 }, mirrorL: { lx: 0.4 }, mirrorR: { lx: 0.4 } } },   // (the cab's doors and mirrors ahead of the middle)
    // where the garage's parts go (js/deli.js, look units): the head lamps where the slim lamps are, in the lamps' parts; the rims on its
    // wheels (no wing: the bed is open)
    mounts: {
      zarometi: { x: 2.9, y0: 0.93, lean: 0, zc: 0.72, yc: 0.93, s: 0.2, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.85 / -1.85): one loft from the
    // tailgate to the nose: the bed (its top open), the cab's back wall with its window, the roof, the raked windscreen, the hood, the
    // closed nose; the regions cut it into the front doors (their glass with them), the fenders and the hood; the end caps into the
    // tailgate over the rear bumper and the nose over the front bumper
    look: {
      body: { len: 5.9, wid: 2.1, roofY: 1.92,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-3.0, 1.0, 0.62, 1.18, 0.98, 1.24, 0.01, 'b', 0.12],    // the tailgate's face: the light bar across it
          [-2.94, 1.03, 0.6, 1.22, 1.01, 1.3, 0.01, 'b', 0.12],         // the bed's end (open on top from here)
          [-0.78, 1.03, 0.6, 1.24, 1.01, 1.32, 0.01, 'gr', 0.12],       // the bed's front (the headboard); its segment: the cab's back wall
          [-0.74, 1.03, 0.6, 1.26, 0.88, 1.88, 0.04, 'r', 0.1],         // the roof's back edge
          [0.9, 1.03, 0.6, 1.26, 0.88, 1.92, 0.04, 'gf', 0.1],           // the windscreen's top
          [1.65, 1.04, 0.6, 1.22, 0.96, 1.3, 0.04, 'b', 0.12],            // its base (the cowl)
          [2.55, 1.03, 0.6, 1.16, 0.96, 1.2, 0.05, 'b', 0.12],          // the hood's front
          [2.8, 0.98, 0.62, 1.0, 0.92, 1.08, 0.04, 'b', 0.11],
          [2.9, 0.92, 0.66, 0.9, 0.86, 0.98, 0.02, 'b', 0.1]],          // the closed nose: the light bar, the slim lamps
        eye: { x: 0.0, y: 1.62 },
      },
      wheels: { style: 'knob', w: 0.32, rim: [0.2, 0.2, 0.21], cap: [0.16, 0.16, 0.17], gap: 0.07 },
      regions: [
        { part: 'doorL', x: [0.0, 1.5], bands: ['side', 'window'], side: 'L' }, { part: 'doorR', x: [0.0, 1.5], bands: ['side', 'window'], side: 'R' },
        { part: 'fenderL', x: [1.65, 2.85], bands: ['tuck', 'side', 'window'], side: 'L' }, { part: 'fenderR', x: [1.65, 2.85], bands: ['tuck', 'side', 'window'], side: 'R' },
        { part: 'hood', x: [1.65, 2.85], bands: ['edge', 'crown'] }],
      build(K) {
        const P = K.paint, G = K.GLASS, DK = [0.4, 0.44, 0.48], B = [0.33, 0.36, 0.4], D = [0.33, 0.36, 0.4],   // (colour A, ice blue: graphite trim, nothing black)
          LED = [0.95, 0.96, 1.0], RED = [0.62, 0.04, 0.06];
        const ICE = [0.5, 0.72, 0.85], ST = [0.55, 0.56, 0.58], WOOD = [0.62, 0.47, 0.3];
        // the shell: the paint; the bed open on top (segment 1), the cab's back wall (2) with its window, the roof (3), the windscreen (4);
        // the side windows along the roof; the lower edge dark
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return DK;
          if (k === 1 && e >= 3 && e <= 5) return null;
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P, colLow: DK, cut: 0.8, low: 'bumperF', high: 'body' }, rear: { col: P, colLow: DK, cut: 0.72, low: 'bumperR', high: 'tailgate' } } });
        const DC = L.decal;
        // the B-pillar; the graphite sills (the battery's) and the thin ice-blue line over them; the start number and the flush handles
        DC.band([[-0.04, 0], [0.08, 0], [0.08, 1], [-0.04, 1]], B, null, 0.01);
        DC.side([[-1.4, 0.64], [1.4, 0.64], [1.4, 0.8], [-1.4, 0.8]], DK, null, 0.006);
        DC.side([[-1.4, 0.81], [1.4, 0.81], [1.4, 0.835], [-1.4, 0.835]], ICE, null, 0.007);
        for (const sd of [-1, 1]) {
          const door = sd < 0 ? 'doorL' : 'doorR', f = sd < 0 ? '-z' : 'z';
          K.number(0.72, 1.02, sd * 1.04, 0.32, { dir: f, host: door });
          K.rect(0.25, 1.2, sd * 1.038, 0.14, 0.025, D, { dir: f, host: door });
          K.hinge(door, [1.5, 0.66, sd * 1.03], [1.5, 1.24, sd * 1.03]);
        }
        // the graphite flares over the four wheels
        for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.54, 0.6, sd * 0.98, sd * 1.06, DK);
        // the closed nose: the light bar across it, the slim lamps on its corners (each a part of its own; the garage's lamps in their
        // place: K.deli, mounts.zarometi); the front bumper: the low intake, the light skid plate
        K.rect(2.902, 0.93, 0, 1.2, 0.03, LED);
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.9, 0.93, sd * 0.72, 0.04, { shape: 'rect', w: 0.26, h: 0.05, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        K.part('bumperF', () => {
          K.box(2.88, 0.62, 0, 0.18, 0.2, 1.96, 0, DK);
          K.grille(2.97, 0.66, 0, 1.0, 0.1, { slats: 2 });
          K.box(2.84, 0.46, 0, 0.3, 0.04, 1.2, 0, ST);
          K.box(2.84, 0.49, 0, 0.2, 0.14, 1.1, 0, DK);   // (the skid plate's mount, up into the bumper)
        }, { hinge: [[2.8, 0.66, -0.9], [2.8, 0.66, 0.9]] });
        // the roof rails, each on three feet
        for (const sd of [-1, 1]) {
          K.bar([-0.6, 1.94, sd * 0.78], [0.4, 1.96, sd * 0.78], 0.025, DK, { n: 5 });
          for (const x of [-0.55, -0.1, 0.35]) K.box(x, 1.84, sd * 0.78, 0.1, 0.1 + (x + 0.6) * 0.02, 0.045, 0, DK, null, true);
        }
        // the bed: the liner along its walls, its floor and ends (closes the floor's seam), the rails along its sides, two crates strapped in it
        for (const sd of [-1, 1]) K.box(-1.86, 0.62, sd * 0.97, 2.1, 0.58, 0.05, 0, DK, null, false, { part: 'body' });
        K.box(-1.86, 0.6, 0, 2.1, 0.04, 1.9, 0, DK, null, false, { part: 'body' });   // (the liner's floor and its two ends: the bed graphite inside, never black)
        for (const ex of [-2.9, -0.82]) K.box(ex, 0.62, 0, 0.05, 0.58, 1.9, 0, DK, null, false, { part: 'body' });
        for (const sd of [-1, 1]) K.bar([-2.85, 1.34, sd * 0.98], [-0.85, 1.36, sd * 0.98], 0.02, ST, { n: 5 });
        K.box(-1.35, 0.64, -0.4, 0.6, 0.45, 0.6, 0, WOOD, null, false, { part: 'body' });
        K.box(-2.4, 0.64, 0.35, 0.55, 0.35, 0.55, 0, WOOD, null, false, { part: 'body' });
        // the tail: the light bar across the tailgate, the lamps on the bed's corners (each a part of its own, in its graphite surround), the
        // rear bumper with its step
        K.rect(-3.003, 1.08, 0, 1.3, 0.03, RED, { dir: '-x', part: 'tailgate' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-3.003, 1.08, sd * 0.88, 0.16, 0.3, B, { dir: '-x', part: tp }); K.tailLamp(-3.006, 1.08, sd * 0.88, 0.1, 0.26, { host: tp }); }
        K.part('bumperR', () => K.box(-2.96, 0.56, 0, 0.16, 0.16, 1.96, 0, DK), { hinge: [[-2.9, 0.62, -0.9], [-2.9, 0.62, 0.9]] });
        // the mirrors on the doors
        for (const sd of [-1, 1]) K.mirror(1.45, 1.36, sd * 1.08, { col: DK, w: 0.16, h: 0.18 });
        K.hinge('hood', [1.65, 1.3, -0.7], [1.65, 1.3, 0.7]);
        K.hinge('tailgate', [-2.97, 0.66, -0.8], [-2.97, 0.66, 0.8]);
        // inside (seen once a part is off): the front seats, the rear bench, the dashboard's screen, the front motor in the bay
        for (const sd of [-1, 1]) K.seat(0.3, 0.76, sd * 0.45, { w: 0.55, back: 0.72 });
        K.seat(-0.4, 0.76, 0, { w: 1.6, back: 0.66 });
        K.box(1.4, 1.0, 0, 0.3, 0.22, 1.8, 0, D, null, false, { inner: true, part: 'body' });
        K.engine(2.2, 0.72, 0, { l: 0.55, w: 0.75, h: 0.4 });
      },
    },
  });
})();
