/* KUPE X (pkupex), the traffic's coupé crossover: its own details over mk()'s generic build (js/cars/promet.js), loaded right after it
   (and before js/core.js reads VEHICLE_DEFS). The generic build draws first; this adds the face (the day-running lamps over the head
   lamps, the fog lamps and the silver skid in the bumper: they leave with the bumper), the side (a silver strip on the doors' cladding),
   the tail (a lip on the boot lid, a silver diffuser, a second pipe), a fin on the roof and the cabin's inside (the steering wheel, the
   console, the door cards, the rear headrests: the inner block, seen once a part is gone). Invented, no real model; no lettering. */
(function () {
  'use strict';
  const def = (typeof VEHICLE_DEFS !== 'undefined' ? VEHICLE_DEFS : []).find((d) => d.id === 'pkupex');
  if (!def) return;
  const base = def.look.build, Bd = def.look.body;
  const L = def.phys.len, W = def.phys.wid, H = def.parts.ht, clr = def.parts.y0, N = L / 2, T = -L / 2, w = W / 2 - 0.02, ybE = clr + 0.1;
  // (the row's own numbers: the belt, the deck, the bonnet, the cowl)
  const S = { B: 1.06, tailH: 1.0, hoodH: 0.97, noseH: 0.79, cowl: 1.15, rc: 0.32, hlH: 0.06 };
  const [hl, tl] = Bd.lamps, hlY = hl[1], hlZ = hl[2], tlY = tl[1], x0 = Bd.door[0], xB = Bd.door[1], xCowl = N - S.cowl;
  def.look.build = function (K) {
    base.call(this, K);
    const BL = K.black, DK = [0.09, 0.09, 0.1], SIL = K.rgb(0xb4b9bf), CLAD = [0.13, 0.135, 0.14], DRL = K.rgb(0xf4f8ff), IN = [0.16, 0.16, 0.17];
    // the face: a thin day-running strip over each head lamp, bending down at its outer end
    for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', yT = hlY + S.hlH / 2 + 0.016;
      K.rect(N + 0.008, yT, sd * hlZ, 0.3, 0.014, DRL, { host: hp });
      K.rect(N - 0.02, yT - 0.025, sd * (w - 0.17), 0.014, 0.05, DRL, { host: hp }); }
    // the bumper: the fog lamps in black pods at its corners, a silver lip under the intake
    K.part('bumperF', () => {
      for (const sd of [-1, 1]) { const z = sd * (w - 0.12);
        K.rect(N - 0.035, ybE + 0.09, z, 0.16, 0.09, BL);
        K.rect(N - 0.03, ybE + 0.09, z, 0.1, 0.04, K.rgb(0xe8eef2)); }
      K.rect(N + 0.003, ybE - 0.005, 0, w * 1.1, 0.03, SIL);
    });
    // the side: a silver strip along the doors' cladding
    for (const sd of [-1, 1]) { const dz = sd < 0 ? '-z' : 'z', zz = sd * (w + 0.01), side = sd < 0 ? 'L' : 'R';
      K.rect((x0 + xB) / 2, clr + 0.12, zz, x0 - xB - 0.1, 0.022, SIL, { dir: dz, host: 'door' + side });
      K.rect(xB - 0.42, clr + 0.12, zz, 0.68, 0.022, SIL, { dir: dz, host: 'quarter' + side }); }
    // the tail: a lip on the boot lid, a silver diffuser with two pipes (one is the generic build's)
    K.wingPlank(T + 0.15, S.tailH + 0.055, T + 0.03, S.tailH + 0.075, 0.02, -(w - 0.25), w - 0.25, K.paint, { part: 'trunk' });
    K.part('bumperR', () => {
      K.rect(T - 0.012, ybE + 0.0, 0, w * 0.95, 0.07, SIL, { dir: '-x' });
      K.exhaust(T - 0.01, ybE - 0.02, w - 0.35, 0.03, 0.12, { dir: -1 });
    });
    // the fin on the roof's end
    const yF = K.topY(T + 1.05, 0) - 0.01;
    K.endplate([[T + 0.96, yF], [T + 1.14, yF], [T + 1.04, yF + 0.065], [T + 0.99, yF + 0.065]], 0, 0.04, DK);
    // inside (the inner block): the steering wheel and its column, the console with its lever, the dash's screen, the door cards, the
    // rear headrests
    const xSW = xCowl - 0.45, ySW = clr + 0.72, zSW = -0.37;
    K.cyl([xSW + 0.015, ySW + 0.006, zSW], [xSW - 0.015, ySW - 0.006, zSW], 0.18, DK, { n: 8, capA: DK, capB: DK, inner: true, part: 'body' });
    K.bar([xSW, ySW, zSW], [xCowl - 0.24, ySW + 0.06, zSW], 0.03, DK, { n: 5, inner: true, part: 'body' });
    K.box(xB + 0.2, clr + 0.18, 0, 0.9, 0.22, 0.22, 0, IN, null, false, { inner: true, part: 'body' });
    K.box(xB + 0.5, clr + 0.4, 0, 0.05, 0.12, 0.03, 0, DK, null, false, { inner: true, part: 'body' });
    K.box(xCowl - 0.24, clr + 0.66, 0, 0.03, 0.12, 0.22, 0, K.rgb(0x22303c), null, false, { inner: true, part: 'body' });
    for (const sd of [-1, 1]) { const side = sd < 0 ? 'L' : 'R';
      K.box((x0 + xB) / 2, clr + 0.25, sd * (w - 0.06), x0 - xB - 0.12, 0.5, 0.03, 0, IN, null, false, { inner: true, part: 'door' + side });
      K.box((x0 + xB) / 2, clr + 0.5, sd * (w - 0.1), x0 - xB - 0.3, 0.05, 0.07, 0, DK, null, false, { inner: true, part: 'door' + side });
      K.box(xB - 0.62, clr + 0.95, sd * 0.38, 0.1, 0.16, 0.24, 0, IN, null, false, { inner: true, part: 'body' }); }
  };
})();
