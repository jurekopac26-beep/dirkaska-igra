/* Vehicle 'kosava' — KOŠAVA: a long-nose racing tractor with a box semi-trailer on its fifth wheel (model.trailer, Core: tlStep; the trailer
   can be left in the yard before the race: js/game.js noTl, docs/titan-cisterna.md »Brez prikolice«). Signature features: 1) the long
   bonnet with two stripes, 2) the front spoiler with its opening, 3) two exhaust stacks behind the cab, 4) the wing on the cab's roof,
   5) the white box trailer with two stripes and side skirts. Tractor L 6.20 W 2.50 H 2.90, wheelbase 4.20; the trailer L 10.60 W 2.50
   H 3.70, its kingpin 0.70 behind its front, two axles (m). The racing truck's physics (TITAN's), the rig's limits the TITAN CISTERNA's. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const DK = [0.13, 0.13, 0.15], ST = [0.42, 0.43, 0.46], AL = [0.72, 0.73, 0.76];
  // lupina kabine: barva, vetrobransko steklo, stekla vrat med xa in xb
  function cab(K, xa, xb, P2) {
    const P = K.paint, G = K.GLASS;
    return K.loft(K.body.secs, (k, e, kind, at) => {
      if (at.end) return P;
      if (e === 0 || e === 8) return DK;
      if (kind === 'gf') return e >= 3 && e <= 5 ? G : P;
      if (kind === 'gr') return P;
      if ((e === 2 || e === 6) && at.x > xa && at.x < xb) return G;
      return e === 4 && P2 ? P2 : P;
    }, { caps: { front: { col: P, low: 'body', high: 'body' }, rear: { col: P, low: 'body', high: 'body' } }, arches: false,
      regions: ['L', 'R'].map(sd => ({ part: 'door' + sd, x: [xa, xb], bands: ['side', 'window'], side: sd })) });
  }
  const pair = (f) => { f(-1); f(1); };
  // šasija, rezervoarja, blatniki zadnjih osi, zadnja prečka z lučmi
  function chassis(K, x0, x1, axles, o) {
    o = o || {};
    pair(sd => K.box((x0 + x1) / 2, 0.78, sd * 0.43, x1 - x0, 0.3, 0.12, 0, DK));
    for (const x of [x0 + 0.5, (x0 + x1) / 2, x1 - 0.4]) K.box(x, 0.84, 0, 0.14, 0.16, 0.8, 0, DK);
    pair(sd => K.cyl([o.tank || 0.2, 0.74, sd * 0.86], [(o.tank || 0.2) + 1.0, 0.74, sd * 0.86], 0.3, AL, { n: 10 }));
    for (const x of axles) pair(sd => K.flare(x, 0.62, 0.66, sd * 0.86, sd * 1.25, DK));
    // (two rear axles: the balance beams' brackets between them, out from the frame; the garage lift's pads stand under them)
    if (axles.length > 1) pair(sd => K.box((axles[0] + axles[1]) / 2, 0.7, sd * 0.8, 0.44, 0.22, 0.62, 0, DK));
    K.box(x0 - 0.02, 0.62, 0, 0.12, 0.2, 2.4, 0, DK, null, false, { part: 'bumperR' });
    pair(sd => { K.rect(x0 - 0.085, 0.72, sd * 0.95, 0.36, 0.14, DK, { dir: '-x' }); K.tailLamp(x0 - 0.09, 0.72, sd * 0.95, 0.3, 0.1); });
    pair(sd => K.box(x0 + 0.02, 0.14, sd * 0.98, 0.02, 0.5, 0.5, 0, DK, null, true));
  }
  const stacks = (K, x, y1, sides) => { for (const sd of sides) { K.cyl([x, 1.0, sd * 1.0], [x, y1, sd * 1.0], 0.075, AL, { n: 8 }); K.cyl([x, y1 - 0.9, sd * 1.0], [x, y1 - 0.3, sd * 1.0], 0.105, ST, { n: 8 }); } };
  // the trailer's look (the renderer's builder B, js/render.js tlGeo: x forward from the kingpin, y up from the ground; B.lo: 0 the look,
  // 1 the light look (a rival's), 2 the shadow): a white box on a frame, two stripes a side, side skirts, the landing gear, two axles
  function build(B) {
    const lo = B.lo || 0, full = !lo, sh = lo === 2;
    const W = 0xf0f0ec, FR = 0x3a3d44, TYRE = 0x1b1b1b, RIM = 0xb9bcc2, S1 = 0xe2571f, S2 = 0x2b6fc4, ALU = 0xb8bbc0;
    B.tex(64, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); });
    for (const sd of [-1, 1]) B.box(-4.6, 1.1, sd * 0.5, 10.0, 0.2, 0.14, FR);
    B.box(0, 1.04, 0, 1.3, 0.08, 1.9, FR);
    B.box(-4.6, 2.45, 0, 10.6, 2.5, 2.5, W);                                           // the box: x 0.7 .. -9.9, y 1.2 .. 3.7
    if (!sh) for (const sd of [-1, 1]) {
      B.box(-4.6, 1.78, sd * 1.253, 10.6, 0.32, 0.006, S1); B.box(-4.6, 2.08, sd * 1.253, 10.6, 0.1, 0.006, S2);   // the stripes
      B.box(-4.0, 0.8, sd * 1.2, 4.6, 0.72, 0.05, W);                                  // the side skirt between the legs and the axles
      B.box(-1.4, 0.65, sd * 0.55, 0.14, 0.8, 0.14, FR); if (full) B.box(-1.4, 0.22, sd * 0.55, 0.32, 0.05, 0.32, FR);   // the landing gear
      if (full) B.box(-4.6, 3.715, sd * 1.22, 10.6, 0.03, 0.06, ALU);                  // the roof's rails
    }
    if (!sh) { B.box(0.703, 1.94, 0, 0.006, 0.3, 2.5, S1); B.box(-9.903, 1.94, 0, 0.006, 0.3, 2.5, S1); }
    if (full) { B.box(-9.906, 2.45, 0, 0.012, 2.3, 0.03, FR); for (const sd of [-1, 1]) for (const z of [0.3, 0.9]) B.box(-9.906, 2.45, sd * z, 0.012, 2.34, 0.03, ALU); }   // the rear doors' seam and bars
    for (const ax of [-7.2, -8.5]) {
      if (!sh) B.box(ax, 0.5, 0, 0.12, 0.12, 1.72, FR);
      for (const sd of [-1, 1]) {
        if (full) { B.cyl([ax, 0.5, sd * 0.86], [ax, 0.5, sd * 1.22], 0.5, TYRE, { n: 14 }); B.cyl([ax, 0.5, sd * 1.22], [ax, 0.5, sd * 1.235], 0.3, RIM, { n: 12 }); }
        else B.cyl([ax, 0.5, sd * 0.86], [ax, 0.5, sd * 1.23], 0.5, TYRE, { n: sh ? 6 : 8, capK: RIM });
      }
    }
    for (const sd of [-1, 1]) { B.box(-7.85, 1.1, sd * 1.04, 2.7, 0.05, 0.42, FR); if (!sh) B.box(-9.2, 0.7, sd * 1.04, 0.02, 0.76, 0.4, FR); }
    B.box(-9.86, 0.5, 0, 0.08, 0.16, 2.3, ALU);                                        // the rear bumper, the tail lamps
    if (!sh) for (const sd of [-1, 1]) { if (full) B.box(-9.8, 0.85, sd * 0.5, 0.06, 0.6, 0.08, FR); B.lamp(-9.92, 0.95, sd * 1.0, 0.14, 0.3); }
  }
  VEHICLE_DEFS.push({
    id: 'kosava', name: 'KOŠAVA', cat: 'tovornjaki', ord: 9, drive: 'FR',
    desc: 'Dolgonosi dirkalni vlačilec s prikolico: v ovinku se lomi, lahko jo pustiš doma.',
    phys: { mass: 5300, a: 2.2, b: 2.0, kI: 1.6, kw: 820, redline: 2800, idle: 600, gears: [6, 4.7, 3.7, 2.95, 2.4, 1.95, 1.6, 1.33, 1.13, 1], final: 3.42, rw: 0.55, cDrag: 0.8,
      len: 6.2, wid: 2.5, steerMax: 0.55, tracK: 0.55, brakeK: 0.7, spinK: 0.4, dmgK: 0.6, vLim: 150, sway: 1.4, landV: 13 },
    arc: { amax: 1.0, kv: 1.8, rmin: 9 },   // (the rig's, as the TITAN CISTERNA's: what its axles hold with the kingpin's push, tlHoldSet)
    csp: { bx: 0.12, coast: -0.06, thr: -0.01, liftP: 0.04, pwr: 0.04, out: 1.2, turn: 0.75, w: 0.92, tv: 1.2 },
    stats: { power: 10, grip: 1, weight: 1, drift: 10 },
    price: 78000, pk: 'open', field: ['kosava'], fieldN: 5,   // (5 of its own, no others: a long rig each, the phone's budget)
    snd: { kind: 'diesel', hz: 1.05, turbo: 0.8, loud: 1.3 },
    expect: { t100: [8.7, 9.7], vmax: [144, 152], latG: [1.17, 1.29], d100: [40.5, 44.7] },   // (the rig: tests/fleet.test.js, its envelope 'prikolica')
    parts: { set: 'truck', ht: 2.9, y0: 0.6 },
    // the semi-trailer (Core: tlDefBad, tlStep): a loaded box, 11 t; its kingpin on the fifth wheel (x -1.75, 1.14 up)
    trailer: { mass: 11000, len: 10.6, wid: 2.5, ht: 3.7, f: 0.7, ax: [-7.2, -8.5], kp: [-1.75, 1.14], rw: 0.5, mu: 1.5, brk: 7.5, look: { build } },
    look: { body: { len: 6.2, wid: 2.5, roofY: 2.46, eye: { x: 0.2, y: 2.05 },
        secs: [[-0.45, 1.1, 1.0, 1.66, 1.02, 2.36, 0.04, 'r', 0.06], [-0.35, 1.2, 1.0, 1.66, 1.1, 2.44, 0.06, 'r', 0.06], [0.7, 1.2, 1.0, 1.66, 1.1, 2.46, 0.06, 'gf', 0.06],
          [1.2, 1.2, 1.0, 1.64, 1.0, 1.8, 0.05, 'b', 0.06], [2.75, 1.02, 1.0, 1.5, 0.86, 1.62, 0.06, 'b', 0.06], [3.1, 0.92, 1.02, 1.4, 0.78, 1.5, 0.04, 'b', 0.06]] },
      wheels: { style: 'truck', w: 0.34, wR: 0.36, gap: 0.06, rim: [0.84, 0.85, 0.87] }, regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp;
        const C = cab(K, -0.25, 0.62);
        pair(sd => { C.decal.top([[1.26, sd * 0.12], [3.04, sd * 0.12], [3.04, sd * 0.4], [1.26, sd * 0.4]], S, 0.008);
          C.decal.top([[-0.3, sd * 0.12], [0.66, sd * 0.12], [0.66, sd * 0.4], [-0.3, sd * 0.4]], S, 0.008); });
        C.decal.side([[1.3, 1.3], [3.05, 1.3], [3.05, 1.42], [1.3, 1.42]], S, null, 0.008);
        K.grille(3.105, 1.2, 0, 1.3, 0.34, { slats: 4, frame: DK });
        // prednji spojler z odprtino in razdelilnikom, luči v odbijaču
        K.box(2.98, 0.28, 0, 0.24, 0.7, 2.46, 0, P, null, false, { part: 'bumperF' });
        K.box(3.0, 0.24, 0, 0.34, 0.04, 2.5, 0, DK);
        K.rect(3.103, 0.5, 0, 1.2, 0.24, DK, { dir: 'x' });
        pair(sd => { K.headLamp(3.105, 0.8, sd * 0.94, 0.1, { shape: 'rect', w: 0.36, h: 0.14, ring: null });
          K.flare(2.2, 0.62, 0.7, sd * 0.8, sd * 1.25, P); K.flare(-2.0, 0.62, 0.7, sd * 0.8, sd * 1.25, P);
          K.box(0.1, 0.3, sd * 1.2, 2.8, 0.66, 0.06, 0, P);                            // bočni prag med osema
          K.mirror(0.95, 2.0, sd * 1.36, { col: P, w: 0.14, h: 0.3 }); });
        chassis(K, -3.0, -0.5, [], { tank: -1.35 });
        K.cyl([-1.75, 1.08, 0], [-1.75, 1.14, 0], 0.55, ST, { n: 10 });                 // sedlo
        stacks(K, -0.62, 2.3, [-1, 1]);
        // krilo na strehi kabine (pred prikolico: ob lomljenju se je ne dotakne)
        K.wingPlank(0.1, 2.52, -0.4, 2.68, 0.05, -1.15, 1.15, S);
        pair(sd => K.endplate([[0.18, 2.44], [-0.44, 2.44], [-0.44, 2.8], [0.18, 2.64]], sd * 1.16, 0.014, P));
        K.number(0.2, 1.36, -1.205, 0.42, { dir: '-z' }); K.number(0.2, 1.36, 1.205, 0.42, { dir: 'z' });
      },
    },
  });
})();
