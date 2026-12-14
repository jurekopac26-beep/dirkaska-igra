/* Vehicle 'jazbecr' — JAZBEC R: a small light rear-drive sports coupé, a front-mid four and a short tail (invented; no real model).
   Signature features: 1) the long bonnet and the cabin set far back, 2) two round lamps each side under clear covers in the nose, 3) the
   black stripe over the bonnet, the roof and the deck (the paint's two sides), 4) the ducktail, the twin round lamps each side across the
   tail, one pipe each side, 5) six-spoke silver rims. L 4.05 W 1.78 H 1.26, wheelbase 2.35, overhangs F 0.85 R 0.85 (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  VEHICLE_DEFS.push({
    id: 'jazbecr', name: 'JAZBEC R', cat: 'sportni', ord: 12, drive: 'FR',
    desc: 'Lahek športni kupe z zadnjim pogonom: dolg pokrov, kratek rep, okrogle luči.',
    // the FR layer of the light sports cars (SOKOL R, LISICA): light and quick to turn, the tail lively on a lift and with the power
    phys: { mass: 1120, a: 1.12, b: 1.23, kI: 1.0, kw: 210, redline: 7800, idle: 900, gears: [3.3, 2.2, 1.6, 1.25, 1.02, 0.85], final: 4.1, rw: 0.31, cDrag: 0.36, len: 4.05, wid: 1.78, steerMax: 0.74,
      spinK: 0.5 },
    arc: { amax: 1.82, kv: 2.1, rmin: 4.0 },
    csp: { bx: 0.15, coast: -0.04, thr: 0.03, liftP: 0.16, pwr: 0.14, out: 1.3, turn: 1.05, w: 1.0, tv: 1.25 },
    stats: { power: 5, grip: 8, weight: 8, drift: 8 },
    expect: { t100: [3.31, 3.89], vmax: [220, 234], latG: [2.30, 2.40], d100: [22.8, 25.2] },
    price: 48000, pk: 'ta1', field: ['jazbecr'],
    paint: 0xff7a1a,   // (orange: the user's choice 4. 12. 2026, option 1)
    snd: { kind: 'i4', hz: 1.2, loud: 1.05 },
    partNames: { headL: 'left head lamps', headR: 'right head lamps', tailL: 'left tail lamps', tailR: 'right tail lamps' },
    parts: { set: 'car', ht: 1.26, y0: 0.2,
      extra: {
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.95, lz: -0.62, y: 0.62 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.95, lz: 0.62, y: 0.62 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: -0.62, y: 0.74 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: -1.0, lz: 0.62, y: 0.74 },
      },
      over: { trunk: { lx: -0.86, y: 0.9 } } },   // (the boot lid: the short deck behind the rear glass)
    mounts: {
      krilo: { x: -2.0, w: 0.78, part: 'trunk' },
      zarometi: { x: 1.97, y0: 0.62, lean: 0, zc: 0.58, yc: 0.62, s: 0.28, hosts: ['headL', 'headR'], depth: 0.04 },
      platisca: {},
    },
    // the look (KIT API v1, render.js; look units = metres: the centre of mass at x 0, the axles at 1.12 / -1.23). Seen from the chase
    // camera: the black stripe, the ducktail, the twin round lamps
    look: {
      body: { len: 4.05, wid: 1.78, roofY: 1.26,
        //       x      w     yb    ybelt  wt    yt    cr    kind  tuck
        secs: [[-2.08, 0.78, 0.28, 0.74, 0.7, 0.84, 0.02, 'b', 0.1],     // the tail's face: the twin lamps, the bumper under them
          [-2.0, 0.84, 0.27, 0.78, 0.78, 0.9, 0.03, 'b', 0.1],          // the ducktail's end
          [-1.62, 0.87, 0.26, 0.8, 0.74, 0.92, 0.03, 'gr', 0.1],        // the rear glass's foot
          [-0.85, 0.88, 0.26, 0.82, 0.58, 1.18, 0.05, 'r', 0.1],        // the roof's rear edge
          [-0.3, 0.88, 0.26, 0.82, 0.6, 1.21, 0.05, 'r', 0.1],          // the roof's top
          [0.12, 0.88, 0.26, 0.81, 0.6, 1.17, 0.05, 'gf', 0.1],         // the windscreen's top
          [0.82, 0.89, 0.27, 0.78, 0.8, 0.85, 0.05, 'b', 0.1],          // its base (the cowl: the long bonnet from here)
          [1.65, 0.88, 0.26, 0.72, 0.8, 0.77, 0.05, 'b', 0.09],         // the bonnet over the front wheels
          [1.88, 0.82, 0.23, 0.64, 0.72, 0.68, 0.03, 'b', 0.08],        // the nose's top
          [1.97, 0.74, 0.22, 0.56, 0.62, 0.58, 0.02, 'b', 0.07]],       // the nose's face: the lamps, the mouth
        eye: { x: -0.55, y: 0.98 },
      },
      wheels: { style: 'std', spokes: 6, w: 0.235, wR: 0.25, rim: [0.8, 0.81, 0.83], cap: [0.15, 0.15, 0.16], gap: 0.04 },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, DK = [0.08, 0.08, 0.09], D = [0.12, 0.12, 0.13];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
        const L = K.loft(K.secs(K.body.secs), (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch || (at.x > XA && at.x < XB) ? DK : K.shade(P, 0.55);
          if (kind === 'gf' && e >= 2 && e <= 6) return G;
          if (kind === 'r' && (e === 2 || e === 6)) return G;
          if (kind === 'gr' && e >= 3 && e <= 5) return G;
          return P;
        }, { caps: { front: { col: P }, rear: { col: P } } });
        const DC = L.decal;
        // the dark sills, the start number on the doors, the handles, the side vent behind the front wheel
        DC.side([[XA + 0.03, 0.28], [XB - 0.03, 0.28], [XB - 0.03, 0.38], [XA + 0.03, 0.38]], DK, null, 0.006);
        for (const sd of [-1, 1]) {
          K.number(-0.2, 0.56, sd * 0.885, 0.26, { dir: sd < 0 ? '-z' : 'z' });
          K.rect(-0.7, 0.74, sd * 0.885, 0.11, 0.022, B, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' });
          K.rect(0.5, 0.6, sd * 0.89, 0.26, 0.07, B, { dir: sd < 0 ? '-z' : 'z' });
        }
        // the black stripe over the bonnet and the deck (the roof's own in the loft's top is the paint: the stripe there a decal too)
        DC.top([[0.84, -0.2], [1.96, -0.17], [1.96, 0.17], [0.84, 0.2]], B, 0.004);
        DC.top([[-1.98, -0.2], [-1.64, -0.2], [-1.64, 0.2], [-1.98, 0.2]], B, 0.004);
        // the nose: two round lamps each side under clear covers (each side a part of its own), the mouth, the lip
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const h = sd < 0 ? 'headL' : 'headR';
          K.rect(1.972, 0.62, sd * 0.58, 0.32, 0.12, B, { host: h });
          K.headLamp(1.975, 0.62, sd * 0.5, 0.05, { ring: null, host: h }); K.headLamp(1.975, 0.62, sd * 0.66, 0.05, { ring: null, host: h }); } });
        K.part('bumperF', () => {
          K.grille(1.973, 0.38, 0, 1.0, 0.16, { slats: 3 });
          K.box(1.9, 0.15, 0, 0.2, 0.025, 1.6, 0, DK);
        }, { hinge: [[1.85, 0.3, -0.7], [1.85, 0.3, 0.7]] });
        // the ducktail on the deck's end (the garage's wing in its place), the twin round lamps each side in a black band
        K.part('trunk', () => K.deli('krilo', () => K.wingPlank(-1.86, 0.91, -2.04, 0.94, 0.025, -0.78, 0.78, P)));
        K.rect(-2.082, 0.74, 0, 0.5, 0.15, B, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.rect(-2.082, 0.74, sd * 0.53, 0.46, 0.15, B, { dir: '-x', part: tp });
          K.tailLamp(-2.086, 0.74, sd * 0.42, 0.12, 0.12, { round: true, host: tp }); K.tailLamp(-2.086, 0.74, sd * 0.62, 0.12, 0.12, { round: true, host: tp }); }
        K.part('bumperR', () => {
          K.box(-2.02, 0.15, 0, 0.12, 0.13, 1.2, 0, DK);
          for (const sd of [-1, 1]) K.exhaust(-2.12, 0.25, sd * 0.45, 0.045, 0.16);
        }, { hinge: [[-1.95, 0.3, -0.7], [-1.95, 0.3, 0.7]] });
        for (const sd of [-1, 1]) K.mirror(0.55, 0.88, sd * 0.89, { col: P });
        K.hinge('hood', [0.82, 0.85, -0.6], [0.82, 0.85, 0.6]);
        K.hinge('trunk', [-1.62, 0.92, -0.5], [-1.62, 0.92, 0.5]);
        K.hinge('doorL', [0.5, 0.4, -0.88], [0.5, 0.8, -0.88]); K.hinge('doorR', [0.5, 0.4, 0.88], [0.5, 0.8, 0.88]);
        for (const sd of [-1, 1]) K.seat(-0.55, 0.38, sd * 0.36, { w: 0.46, back: 0.66 });
        K.box(0.45, 0.55, 0, 0.3, 0.2, 1.4, 0, D, null, false, { inner: true, part: 'body' });
        K.engine(1.2, 0.32, 0, { l: 0.6, w: 0.6, h: 0.42 });
      },
    },
  });
})();
