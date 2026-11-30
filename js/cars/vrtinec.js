/* Vehicle 'vrtinec' — VRTINEC: a concrete mixer on the racing truck's chassis (cab-over, three axles). Signature features: 1) the drum behind
   the cab, its axis rising to the rear, turning by itself (K.spin, render only), 2) its two rings in the paint and two welded spirals,
   3) the hopper over the drum's mouth and the chute under it, 4) the ladder and platform at the rear right, 5) amber beacons on the roof,
   6) one exhaust stack behind the cab. L 6.40 W 2.50 H 3.30, wheelbase 4.45 (m). The racing truck's physics (TITAN's). */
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
    if (axles.length > 1) pair(sd => K.box((axles[0] + axles[1]) / 2, 0.7, sd * 0.8, 0.44, 0.22, 0.62, 0, DK));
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
    id: 'vrtinec', name: 'VRTINEC', cat: 'tovornjaki', ord: 5, drive: 'FR',
    desc: 'Mešalec betona na dirkalni šasiji: boben za kabino se med vožnjo počasi vrti.',
    phys: { mass: 5300, a: 2.13, b: 2.18, kI: 1.6, kw: 820, redline: 2800, idle: 600, gears: [6, 4.7, 3.7, 2.95, 2.4, 1.95, 1.6, 1.33, 1.13, 1], final: 3.42, rw: 0.55, cDrag: 0.8,
      len: 6.2, wid: 2.5, steerMax: 0.55, tracK: 0.55, brakeK: 0.7, spinK: 0.4, dmgK: 0.6, vLim: 160, sway: 1.4, landV: 13 },
    arc: { amax: 1.42, kv: 1.8, rmin: 7.5 },
    csp: { bx: 0.12, coast: -0.06, thr: -0.01, liftP: 0.04, pwr: 0.04, out: 1.2, turn: 0.75, w: 0.92, tv: 1.2 },
    stats: { power: 10, grip: 1, weight: 1, drift: 10 },
    price: 65000, pk: 'open', field: ['vrtinec'], fieldN: 5, fill: ['kolibri', 'miska'],
    snd: { kind: 'diesel', hz: 1, turbo: 0.8, loud: 1.3 },
    expect: { t100: [6.69, 7.86], vmax: [153, 163], latG: [1.82, 1.92], d100: [30.1, 33.2] },
    parts: { set: 'truck', ht: 3.2, y0: 0.6,
      // (where the look has them: a cab-over's doors and mirrors are far forward; a lost one flies off from there)
      over: { doorL: { lx: 0.834, y: 1.73 }, doorR: { lx: 0.834, y: 1.73 }, mirrorL: { lx: 0.922, y: 2.16 }, mirrorR: { lx: 0.922, y: 2.16 } } },
    look: { body: { len: 6.4, wid: 2.5, roofY: 2.75, secs: cabOver(1.75, 3.2, 1.16, 2.72, 1.24), eye: { x: 2.6, y: 2.3 },
        engine: [2.5, 1.2] },   // (the engine under the cab: its fire over the cab's roof, in sight past the drum)
      wheels: { style: 'truck', w: 0.34, wR: 0.36, gap: 0.06, rim: [0.84, 0.85, 0.87], mid: -0.7 }, regions: 'none',
      build(K) {
        const P = K.paint, S = K.strp;
        const C = cab(K, 2.15, 2.85);
        C.decal.side([[1.8, 1.3], [3.15, 1.3], [3.15, 1.5], [1.8, 1.5]], S, null, 0.008);
        front(K, 3.2, 1.16, { step: 2.45, mx: 2.95, my: 2.2, gw: 1.8, gh: 0.5, slats: 5, ax: 2.2 });
        beacons(K, 2.4, 2.74, [-0.7, 0.7], AM);
        stacks(K, 1.62, 2.9, [1]);
        chassis(K, -3.1, 1.7, [-2.25, -0.7], { tank: 0.3 });
        // boben: os se proti zadku dviga (~10°); čelo, trebuh, dolg stožec do ustja; obroča v barvi vozila, zadaj jeklen tekalni obroč
        const ax = (x) => [x, 2.1 + (0.3 - x) * 0.176, 0];
        const rad = (x) => x > 1.0 ? 0.95 - (x - 1.0) / 0.45 * 0.4 : x > -0.3 ? 0.98 - (x + 0.3) / 1.3 * 0.03 : 0.98 - (-0.3 - x) / 2.45 * 0.48;
        const seg = (xa, xb, col, capA, capB, up) => K.cyl(ax(xa), ax(xb), rad(xa) + (up || 0), col, { n: 14, r2: rad(xb) + (up || 0), capA, capB });
        // (the drum a sub of the body of its own, never dented: K.spin turns it. Besides the rings two welded spirals and a hatch, so the turning shows)
        const perp = (x, f, up) => { const c = ax(x), r = rad(x) + (up || 0), cs = Math.cos(f) * r, sn = Math.sin(f) * r; return [c[0] + 0.1733 * cs, c[1] + 0.9849 * cs, sn]; };
        K.part('body', () => {
          seg(1.45, 1.0, S, S, null); seg(1.0, -0.3, S, null, null); seg(-0.3, -2.75, S, null, DK);
          for (const [xa, xb, col] of [[0.6, 0.3, P], [-0.9, -1.2, P], [-2.2, -2.4, ST]]) seg(xa, xb, col, null, null, 0.025);
          for (const f0 of [0, Math.PI]) for (let i = 0; i < 12; i++) { const xa = 0.2 - i * 0.19, xb = xa - 0.19; if (xb < -0.9 && xa > -1.2) continue;
            K.bar(perp(xa, f0 + i * 0.5236, 0.01), perp(xb, f0 + (i + 1) * 0.5236, 0.01), 0.035, P, { n: 5 }); }
          const h = perp(0.75, 1.2, 0.02); K.box(h[0], h[1], h[2], 0.34, 0.1, 0.1, 0, ST);
        }, { sub: 'boben', noCrush: true, noDent: true });
        K.spin('boben', ax(1.45), ax(-2.75), 6);   // (in transit a mixer's drum turns slowly, a few turns a minute)
        K.box(1.45, 1.08, 0, 0.3, 0.75, 0.9, 0, ST);                                   // prednji podstavek z gonilom
        pair(sd => { K.box(-2.3, 1.08, sd * 0.72, 0.16, 1.1, 0.14, 0, ST); K.bar([-2.3, 2.18, sd * 0.72], [-2.92, 2.9, sd * 0.4], 0.04, ST); });
        K.box(-2.3, 1.82, 0, 0.16, 0.12, 1.58, 0, ST);
        // lijak nad ustjem, žleb pod njim
        K.cyl([-2.9, 3.04, 0], [-2.82, 2.74, 0], 0.28, ST, { n: 10, r2: 0.18, capA: DK, capB: null });
        K.wingPlank(-2.72, 2.02, -3.16, 1.5, 0.05, -0.2, 0.2, ST);
        pair(sd => K.endplate([[-2.72, 2.02], [-3.16, 1.5], [-3.16, 1.66], [-2.72, 2.18]], sd * 0.2, 0.014, ST));
        // lestev in ploščad na desni
        for (const z of [0.82, 1.14]) K.bar([-2.96, 1.1, z], [-2.96, 2.95, z], 0.03, AL);
        for (let i = 0; i < 6; i++) K.bar([-2.96, 1.3 + i * 0.3, 0.82], [-2.96, 1.3 + i * 0.3, 1.14], 0.02, AL, { n: 5 });
        K.box(-2.72, 2.42, 0.98, 0.5, 0.04, 0.4, 0, ST);
        K.number(2.0, 1.72, -1.245, 0.3, { dir: '-z' }); K.number(2.0, 1.72, 1.245, 0.3, { dir: 'z' });
      },
    },
  });
})();
