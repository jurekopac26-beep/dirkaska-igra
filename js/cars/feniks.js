/* Vehicle 'feniks' — FENIKS: a fire engine on the racing truck's chassis (long crew cab-over, two axles). Signature features: 1) the long
   crew cab with the yellow band, 2) the body with three roller shutters a side and the pump shutter at the rear, 3) the ladder and the
   suction hose on the roof, 4) blue beacons front and rear, 5) the white bumper and roof bar. L 6.20 W 2.50 H 3.20, wheelbase 4.07 (m).
   The racing truck's physics (TITAN's). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const DK = [0.13, 0.13, 0.15], ST = [0.42, 0.43, 0.46], AL = [0.72, 0.73, 0.76], AM = [1.0, 0.62, 0.12], BL = [0.25, 0.5, 1.0];
  const cabOver = (x0, x1, yb, yt, hw) => { const yg = yb + 0.8, w = hw; return [
    [x0, w - 0.14, yb, yg, w - 0.2, yt - 0.07, 0.05, 'r', 0.06], [x0 + 0.1, w, yb, yg, w - 0.07, yt, 0.06, 'r', 0.06],
    [x1 - 0.36, w, yb, yg + 0.01, w - 0.07, yt + 0.01, 0.06, 'r', 0.06], [x1 - 0.24, w, yb, yg + 0.01, w - 0.07, yt - 0.043, 0.058, 'r', 0.06],
    [x1 - 0.21, w, yb, yg + 0.01, w - 0.072, yt - 0.1, 0.055, 'gf', 0.06], [x1 - 0.03, w - 0.12, yb, yg, w - 0.19, yg + 0.12, 0.03, 'gf', 0.06],
    [x1, w - 0.24, yb, yg - 0.01, w - 0.31, yg + 0.03, 0.02, 'b', 0.06]]; };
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
    if (axles.length > 1) pair(sd => K.box((axles[0] + axles[1]) / 2, 0.78, sd * 0.8, 0.44, 0.14, 0.62, 0, DK));
    K.box(x0 - 0.02, 0.62, 0, 0.12, 0.2, 2.4, 0, DK, null, false, { part: 'bumperR' });
    pair(sd => { K.rect(x0 - 0.085, 0.72, sd * 0.95, 0.36, 0.14, DK, { dir: '-x' }); K.tailLamp(x0 - 0.09, 0.72, sd * 0.95, 0.3, 0.1); });
    pair(sd => K.box(x0 + 0.02, 0.14, sd * 0.98, 0.02, 0.5, 0.5, 0, DK, null, true));
  }
  // prednji odbijač z lučmi, maska, stopnice, ogledala
  function front(K, x, yb, o) {
    const B = o.bump || DK;
    K.box(x - 0.08, 0.5, 0, 0.3, yb - 0.5 - 0.06, 2.46, 0, B, null, false, { part: 'bumperF' });
    pair(sd => { for (const k of [0, 1]) K.headLamp(x + 0.075, (0.5 + yb) / 2, sd * (0.98 - k * 0.26), 0.1, { ring: ST }); });
    K.grille(x + 0.005, yb + (o.gh || 0.5) / 2 + 0.06, 0, o.gw || 1.7, o.gh || 0.5, { slats: o.slats || 5, frame: o.frame });
    pair(sd => { K.box(o.step, 0.5, sd * 1.14, 0.6, 0.06, 0.2, 0, ST); K.box(o.step, 0.82, sd * 1.14, 0.6, 0.06, 0.2, 0, ST); });
    pair(sd => K.mirror(o.mx, o.my, sd * 1.36, { col: DK, w: 0.16, h: 0.36 }));
    if (o.ax != null) pair(sd => K.flare(o.ax, 0.62, 0.66, sd * 0.86, sd * 1.25, DK));
  }
  const stacks = (K, x, y1, sides) => { for (const sd of sides) { K.cyl([x, 1.0, sd * 1.0], [x, y1, sd * 1.0], 0.075, AL, { n: 8 }); K.cyl([x, y1 - 0.9, sd * 1.0], [x, y1 - 0.3, sd * 1.0], 0.105, ST, { n: 8 }); } };
  const beacons = (K, x, y, zs, col) => { for (const z of zs) { K.box(x, y, z, 0.2, 0.05, 0.34, 0, DK); K.box(x, y + 0.05, z, 0.16, 0.1, 0.3, 0, col); } };
  VEHICLE_DEFS.push({
    id: 'feniks', name: 'FENIKS', cat: 'tovornjaki', ord: 8, drive: 'FR',
    desc: 'Gasilsko vozilo: dolga kabina za posadko, rolete, lestev na strehi in modre luči.',
    phys: { mass: 5300, a: 2.13, b: 1.94, kI: 1.6, kw: 820, redline: 2800, idle: 600, gears: [6, 4.7, 3.7, 2.95, 2.4, 1.95, 1.6, 1.33, 1.13, 1], final: 3.42, rw: 0.55, cDrag: 0.8,
      len: 6.2, wid: 2.5, steerMax: 0.55, tracK: 0.55, brakeK: 0.7, spinK: 0.4, dmgK: 0.6, vLim: 160, sway: 1.4, landV: 13 },
    arc: { amax: 1.42, kv: 1.8, rmin: 7.5 },
    csp: { bx: 0.12, coast: -0.06, thr: -0.01, liftP: 0.04, pwr: 0.04, out: 1.2, turn: 0.75, w: 0.92, tv: 1.2 },
    stats: { power: 10, grip: 1, weight: 1, drift: 10 },
    price: 68000, pk: 'open', field: ['feniks'], fieldN: 5, fill: ['kolibri', 'miska'],
    snd: { kind: 'diesel', hz: 1, turbo: 0.8, loud: 1.3 },
    expect: { t100: [6.69, 7.86], vmax: [153, 163], latG: [1.82, 1.92], d100: [30.1, 33.2] },
    parts: { set: 'truck', ht: 3.2, y0: 0.6, over: { doorL: { lx: 0.761, y: 1.66 }, doorR: { lx: 0.761, y: 1.66 }, mirrorL: { lx: 0.922, y: 2.16 }, mirrorR: { lx: 0.922, y: 2.16 } } },
    look: { body: { len: 6.4, wid: 2.5, roofY: 2.75, secs: cabOver(0.9, 3.2, 1.1, 2.7, 1.24), eye: { x: 2.6, y: 2.3 } },
      wheels: { style: 'truck', w: 0.34, wR: 0.36, gap: 0.06, rim: [0.84, 0.85, 0.87] }, regions: 'none',
      build(K) {
          const P = K.paint, W = [0.95, 0.95, 0.93], Y = [0.98, 0.85, 0.15];
          const C = cab(K, 1.2, 2.85);
          C.decal.side([[0.95, 1.2], [3.15, 1.2], [3.15, 1.36], [0.95, 1.36]], Y, null, 0.008);
          front(K, 3.2, 1.1, { step: 2.5, mx: 2.95, my: 2.2, gw: 1.7, gh: 0.46, slats: 4, bump: W, ax: 2.2 });
          beacons(K, 2.6, 2.72, [-0.75, 0.75], BL); K.box(2.6, 2.72, 0, 0.2, 0.08, 1.1, 0, W);
          // nadgradnja: omara v barvi vozila, tri srebrne rolete na vsaki strani, rumeni pas, zadaj roleta črpalke
          K.box(-1.2, 1.12, 0, 4.0, 1.6, 2.48, 0, P, W);
          pair(sd => { for (let i = 0; i < 3; i++) K.rect(-2.55 + i * 1.3, 2.05, sd * 1.243, 1.15, 1.0, AL, { dir: sd < 0 ? '-z' : 'z' });
            K.rect(-1.2, 1.3, sd * 1.243, 4.0, 0.16, Y, { dir: sd < 0 ? '-z' : 'z' }); K.flare(-2.0, 0.62, 0.66, sd * 0.86, sd * 1.25, P); });
          K.rect(-3.203, 2.05, 0, 1.6, 1.0, AL, { dir: '-x' }); K.rect(-3.203, 1.3, 0, 2.46, 0.16, Y, { dir: '-x' });
          K.box(-3.15, 0.6, 0, 0.16, 0.2, 2.44, 0, W, null, false, { part: 'bumperR' });
          pair(sd => { K.rect(-3.205, 2.6, sd * 1.05, 0.26, 0.14, DK, { dir: '-x' }); K.tailLamp(-3.21, 2.6, sd * 1.05, 0.2, 0.1);
            K.rect(-3.235, 0.7, sd * 1.0, 0.36, 0.14, DK, { dir: '-x' }); K.tailLamp(-3.24, 0.7, sd * 1.0, 0.3, 0.1); });
          // lestev na strehi (dva nosilca, prečke), sesalna cev
          pair(sd => K.bar([-3.1, 2.86, sd * 0.3 + 0.3], [0.6, 2.86, sd * 0.3 + 0.3], 0.035, AL, { n: 6 }));
          for (let i = 0; i < 12; i++) K.bar([-3.0 + i * 0.32, 2.86, 0], [-3.0 + i * 0.32, 2.86, 0.6], 0.022, AL, { n: 5 });
          K.cyl([-2.4, 2.86, -0.8], [-0.4, 2.86, -0.8], 0.11, [0.55, 0.3, 0.2], { n: 8 });
          beacons(K, -3.0, 2.72, [-0.9, 0.9], BL);
          K.number(1.5, 1.6, -1.245, 0.3, { dir: '-z' }); K.number(1.5, 1.6, 1.245, 0.3, { dir: 'z' });
      },
    },
  });
})();
