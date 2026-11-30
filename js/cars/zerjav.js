/* Vehicle 'zerjav' — ŽERJAV: a heavy recovery truck on the racing truck's chassis (sleeper cab-over, three axles). Signature features:
   1) the raised telescopic boom (outer part in the stripe colour, the extension bare metal), 2) the winch tower with two drums,
   3) the low body with three lockers a side, 4) the light bar on the roof and the beacon gantry behind the cab, 5) the warning band
   and the towing fork at the rear. L 6.20 W 2.50 H 3.20, wheelbase 4.31 (m). The racing truck's physics (TITAN's). */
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
    id: 'zerjav', name: 'ŽERJAV', cat: 'tovornjaki', ord: 7, drive: 'FR',
    desc: 'Avtovleka: kabina s spalnikom, dvignjena roka z vitloma in vlečne vilice zadaj.',
    phys: { mass: 5300, a: 2.13, b: 2.18, kI: 1.6, kw: 820, redline: 2800, idle: 600, gears: [6, 4.7, 3.7, 2.95, 2.4, 1.95, 1.6, 1.33, 1.13, 1], final: 3.42, rw: 0.55, cDrag: 0.8,
      len: 6.2, wid: 2.5, steerMax: 0.55, tracK: 0.55, brakeK: 0.7, spinK: 0.4, dmgK: 0.6, vLim: 160, sway: 1.4, landV: 13 },
    arc: { amax: 1.42, kv: 1.8, rmin: 7.5 },
    csp: { bx: 0.12, coast: -0.06, thr: -0.01, liftP: 0.04, pwr: 0.04, out: 1.2, turn: 0.75, w: 0.92, tv: 1.2 },
    stats: { power: 10, grip: 1, weight: 1, drift: 10 },
    price: 67000, pk: 'open', field: ['zerjav'], fieldN: 5, fill: ['kolibri', 'miska'],
    snd: { kind: 'diesel', hz: 1, turbo: 0.8, loud: 1.3 },
    expect: { t100: [6.69, 7.86], vmax: [153, 163], latG: [1.82, 1.92], d100: [30.1, 33.2] },
    parts: { set: 'truck', ht: 3.2, y0: 0.6, over: { doorL: { lx: 0.835, y: 1.73 }, doorR: { lx: 0.835, y: 1.73 }, mirrorL: { lx: 0.922, y: 2.16 }, mirrorR: { lx: 0.922, y: 2.16 } } },
    look: { body: { len: 6.4, wid: 2.5, roofY: 2.75, secs: cabOver(1.35, 3.2, 1.16, 2.72, 1.24), eye: { x: 2.6, y: 2.3 } },
      wheels: { style: 'truck', w: 0.34, wR: 0.36, gap: 0.06, rim: [0.84, 0.85, 0.87], mid: -0.7 }, regions: 'none',
      build(K) {
          const P = K.paint, S = K.strp, Y = [0.98, 0.82, 0.12], RD = [0.85, 0.2, 0.12];
          const C = cab(K, 2.15, 2.85);
          C.decal.side([[1.4, 1.3], [3.15, 1.3], [3.15, 1.5], [1.4, 1.5]], S, null, 0.008);
          front(K, 3.2, 1.16, { step: 2.45, mx: 2.95, my: 2.2, gw: 1.8, gh: 0.5, slats: 5, ax: 2.2, bump: ST });
          K.box(2.4, 2.74, 0, 0.24, 0.05, 1.5, 0, DK); K.box(2.4, 2.79, 0, 0.2, 0.1, 1.44, 0, AM);   // svetlobna letev na strehi
          chassis(K, -3.0, 1.3, [-2.25, -0.7], { tank: 0.3 });
          // nadgradnja: nizek zaboj v barvi vozila, tri omarice na vsaki strani, zadaj opozorilni pas
          K.box(-0.9, 1.2, 0, 4.3, 0.65, 2.48, 0, P, K.shade(P, 0.82));
          pair(sd => { for (let i = 0; i < 3; i++) K.rect(-2.35 + i * 1.35, 1.52, sd * 1.243, 1.2, 0.5, AL, { dir: sd < 0 ? '-z' : 'z' }); });
          K.rect(-3.055, 1.5, 0, 2.46, 0.3, Y, { dir: '-x' });
          for (let i = 0; i < 5; i++) K.rect(-3.059, 1.5, -1.0 + i * 0.5, 0.25, 0.3, RD, { dir: '-x' });
          pair(sd => K.tailLamp(-3.06, 1.75, sd * 1.05, 0.22, 0.1));
          // stolp z vitloma, roka (zunanji del v drugi barvi, izvlek srebrn), dvižna valja, vrv s kavljem na ploščadi
          K.box(0.55, 1.85, 0, 0.7, 0.4, 0.9, 0, ST);
          pair(sd => { K.cyl([1.0, 2.04, sd * 0.1], [1.0, 2.04, sd * 0.5], 0.17, ST, { n: 8 }); K.cyl([-0.2, 1.88, sd * 0.26], [-0.95, 2.5, sd * 0.26], 0.06, AL, { n: 6 }); });
          K.cyl([0.6, 2.2, 0], [-1.45, 2.7, 0], 0.21, S, { n: 8 });
          K.cyl([-1.45, 2.7, 0], [-2.85, 2.9, 0], 0.15, AL, { n: 8 });
          K.box(-2.92, 2.76, 0, 0.26, 0.3, 0.34, 0, ST);
          K.bar([-3.0, 2.8, 0], [-2.9, 1.95, 0], 0.016, ST, { n: 5 }); K.box(-2.9, 1.85, 0, 0.16, 0.12, 0.16, 0, AM);
          // steber z opozorilnima lučema za kabino
          pair(sd => K.bar([1.2, 1.85, sd * 1.12], [1.2, 2.98, sd * 1.12], 0.04, ST));
          K.bar([1.2, 2.98, -1.12], [1.2, 2.98, 1.12], 0.04, ST);
          beacons(K, 1.2, 3.0, [-0.8, 0.8], AM);
          // vlečne vilice zadaj
          K.box(-3.02, 0.44, 0, 0.5, 0.12, 0.3, 0, ST); K.box(-3.22, 0.44, 0, 0.1, 0.12, 1.7, 0, ST);
          K.number(2.0, 1.72, -1.245, 0.3, { dir: '-z' }); K.number(2.0, 1.72, 1.245, 0.3, { dir: 'z' });
      },
    },
  });
})();
