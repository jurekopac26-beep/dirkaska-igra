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
  const S = { B: 1.06, tailH: 1.0, hoodH: 0.97, noseH: 0.79, cowl: 1.15, rc: 0.32, rr: 0.9, hlH: 0.06 };
  const [hl, tl] = Bd.lamps, hlY = hl[1], hlZ = hl[2], tlY = tl[1], x0 = Bd.door[0], xB = Bd.door[1], xCowl = N - S.cowl, xRoofR = T + S.rr;
  def.look.hi = true;   // (Visoki: the player's and the showroom's car get the small details below, inside if (K.hi))
  def.look.wheels = Object.assign({}, def.look.wheels, { segHi: 32 });
  // the garage's parts (docs/deli/pkupex.md): the places where the car's own pieces are (the fin on the roof's end, the fuel flap on
  // the right quarter); its own pieces below step aside for a fitted part (K.deliOn)
  if (def.mounts) { const m = def.mounts;
    m.antena = Object.assign({}, m.antena, { x: T + 1.3, z: 0, fin: [T + 0.96, 0], scoop: 0.3 });
    m.krilo = Object.assign({}, m.krilo, { zal: 0.5, spoj: { z: 0.67, dy: 0.055 } });   // (zal, scoop: the wing's pylons beside the louvres, the rear aerials beside a roof scoop: both there)
    m.zamasek = { x: xB - 0.885, y: S.B - 0.145, z: w + 0.002, r: 0.045 }; m.antena.z = 0.3; m.zarometi.s = 0.62;   // (the lamps' details within its low lamps)
    const r3 = (v) => Math.round(v * 1000) / 1000; m.relijske_luci.nose[0] = r3(N - 0.012);   // (the four lamps' feet on the flat nose)
    m.vlecne_kljuke.behindLamps = true; m.vlecne_kljuke.behindLip = true; m.vlecne_kljuke.r[1] = r3(m.aero.yr + 0.09); m.aero.archIn = 0; }
  def.look.build = function (K) {
    // (the generic build's loft, caught for its decals: the shut lines lie on its skin and leave with its pieces)
    let Lf = null; const loft0 = K.loft;
    K.loft = function () { const r = loft0.apply(this, arguments); if (!Lf) Lf = r; return r; };
    try { base.call(this, K); } finally { K.loft = loft0; }
    const on = K.deliOn || {};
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
      if (!on.aero) K.rect(N + 0.003, ybE - 0.005, 0, w * 1.1, 0.03, SIL);
    });
    // the side: a silver strip along the doors' cladding
    for (const sd of [-1, 1]) { const dz = sd < 0 ? '-z' : 'z', zz = sd * (w + 0.01), side = sd < 0 ? 'L' : 'R';
      K.rect((x0 + xB) / 2, clr + 0.12, zz, x0 - xB - 0.1, 0.022, SIL, { dir: dz, host: 'door' + side });
      K.rect(xB - 0.42, clr + 0.12, zz, 0.68, 0.022, SIL, { dir: dz, host: 'body' }); }
    // the tail: a lip on the boot lid, a silver diffuser with two pipes (one is the generic build's)
    K.part('trunk', () => { on.krilo = K.deli('krilo', () => K.wingPlank(T + 0.15, S.tailH + 0.055, T + 0.03, S.tailH + 0.075, 0.02, -(w - 0.25), w - 0.25, K.paint)); });   // (the lid's lip: the garage's wing in its place, in the lid's part; the row: deliOwn krilo)
    K.part('bumperR', () => {
      if (!on.aero) K.rect(T - 0.012, ybE + 0.0, 0, w * 0.95, 0.07, SIL, { dir: '-x' });
      if (!on.auspuh) K.exhaust(T - 0.01, ybE - 0.02, w - 0.35, 0.03, 0.12, { dir: -1 });
    });
    // the fin on the roof's end
    const yF = K.topY(T + 1.05, 0) - 0.01;
    if (!on.antena) K.endplate([[T + 0.96, yF], [T + 1.14, yF], [T + 1.04, yF + 0.065], [T + 0.99, yF + 0.065]], 0, 0.04, DK);
    // the shut lines the generic build leaves out: the bonnet's sides, the boot lid's front edge and sides; the fuel flap (right)
    const LINE = K.shade(K.paint, 0.42), ORG = K.rgb(0xff9a1e), RED = K.rgb(0xc8261e), RL = K.rgb(0xff6a58), WHT = K.rgb(0xf2f3f1), GR = K.rgb(0x8c9197);
    if (Lf) { const DC = Lf.decal, xH0 = xCowl + 0.04, xH1 = N - 0.08, zH = w - 0.17, xT = T + S.rc - 0.02, zT = w - 0.2;
      for (const sd of [-1, 1]) DC.top([[xH0, sd * zH - 0.005], [xH1, sd * zH - 0.005], [xH1, sd * zH + 0.005], [xH0, sd * zH + 0.005]], LINE, 0.006);
      DC.top([[xT - 0.005, -zT], [xT + 0.005, -zT], [xT + 0.005, zT], [xT - 0.005, zT]], LINE, 0.006, { host: 'trunk' });
      for (const sd of [-1, 1]) DC.top([[T + 0.03, sd * zT - 0.005], [xT, sd * zT - 0.005], [xT, sd * zT + 0.005], [T + 0.03, sd * zT + 0.005]], LINE, 0.006, { host: 'trunk' });
      const xF = xB - 0.95, yF0 = S.B - 0.2;
      if (!on.zamasek) DC.side([[xF, yF0], [xF + 0.13, yF0], [xF + 0.13, yF0 + 0.11], [xF, yF0 + 0.11]], LINE, [1], 0.006);
      if (!on.zamasek) DC.side([[xF + 0.008, yF0 + 0.008], [xF + 0.122, yF0 + 0.008], [xF + 0.122, yF0 + 0.102], [xF + 0.008, yF0 + 0.102]], K.paint, [1], 0.008); }
    // the mirrors' repeaters (an orange strip on each housing's outer face)
    if (!on.zmigavci && !on.ogledala) for (const sd of [-1, 1]) K.rect(xCowl - 0.14 + 0.02, S.B + 0.03 - 0.02, sd * (w + 0.06 + 0.077), 0.07, 0.014, ORG, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'mirrorL' : 'mirrorR' });
    // the head lamps' insides: two projector lenses in each, a chrome reflector between them
    if (!on.zarometi) for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
      for (const dz of [-0.075, 0.075]) { K.rect(N + 0.0115, hlY, sd * hlZ + dz, 0.052, 0.04, K.rgb(0x9aa3ad), { host: hp }); K.rect(N + 0.0125, hlY, sd * hlZ + dz, 0.032, 0.026, K.rgb(0xeaf2fb), { host: hp }); } }
    // the tail lamps' insides: a lighter bar in each, the reversing lamp at its inner end; a third stop lamp on the boot lid's lip
    if (!on.zadnje_luci) for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
      K.rect(T - 0.012, tlY + 0.02, sd * (tl[2] + 0.03), 0.22, 0.018, RL, { dir: '-x', host: tp });
      K.rect(T - 0.012, tlY - 0.02, sd * (tl[2] - 0.12), 0.07, 0.035, WHT, { dir: '-x', host: tp }); }
    if (!on.krilo) K.rect(T + 0.025, S.tailH + 0.085, 0, 0.32, 0.014, RED, { dir: '-x', part: 'trunk' });
    // the plates' frames (mid grey round the generic build's white plates)
    const yPF = ybE + 0.08 + 0.12;
    K.part('bumperF', () => K.rect(N + 0.0035, yPF, 0, 0.53, 0.135, GR));
    K.part('bumperR', () => K.rect(T - 0.0052, (ybE + S.tailH) / 2, 0, 0.53, 0.135, GR, { dir: '-x' }));
    if (K.hi) {
      // Visoki: the intake's mesh (upright bars over the generic slats), the scuttle under the screen, the belt's rubber, the handles'
      // recesses, the lamps' finer insides
      K.part('bumperF', () => { const iw = w * 1.5, yI = ybE + 0.08 + 0.01;
        for (let i = 1; i < 10; i++) K.rect(N + 0.003, yI, -iw / 2 + i * iw / 10, 0.012, 0.15, [0.3, 0.31, 0.33]);
        for (const sd of [-1, 1]) K.rect(N - 0.0275, ybE + 0.09, sd * (w - 0.12), 0.11, 0.008, K.rgb(0xb4b9bf)); });
      if (Lf) { const DC = Lf.decal;
        DC.top([[xCowl - 0.1, -(w - 0.12)], [xCowl + 0.03, -(w - 0.12)], [xCowl + 0.03, w - 0.12], [xCowl - 0.1, w - 0.12]], DK, 0.007);
        for (let i = 0; i < 12; i++) { const z = -(w - 0.2) + i * (2 * (w - 0.2) / 11);
          DC.top([[xCowl - 0.06, z - 0.02], [xCowl - 0.02, z - 0.02], [xCowl - 0.02, z + 0.02], [xCowl - 0.06, z + 0.02]], [0.2, 0.2, 0.21], 0.009); }
        DC.band([[xRoofR + 0.1, 0], [xCowl - 0.12, 0], [xCowl - 0.12, 0.04], [xRoofR + 0.1, 0.04]], DK, null, 0.012);
        DC.band([[xRoofR + 0.1, 0.96], [xCowl - 0.12, 0.96], [xCowl - 0.12, 1], [xRoofR + 0.1, 1]], DK, null, 0.012); }
      for (const sd of [-1, 1]) { const dz = sd < 0 ? '-z' : 'z', side = sd < 0 ? 'L' : 'R';
        for (const [xh, hs] of [[xB + 0.24, 'door'], [Bd.door[1] - 0.9 + 0.22, 'quarter']]) {
          K.rect(xh, S.B - 0.1, sd * (w + 0.005), 0.19, 0.05, K.shade(K.paint, 0.5), { dir: dz, host: hs === 'quarter' ? 'body' : hs + side });
          K.rect(xh + 0.06, S.B - 0.1, sd * (w + 0.0095), 0.012, 0.012, K.chrome, { dir: dz, host: hs === 'quarter' ? 'body' : hs + side }); }
        const hp = sd < 0 ? 'headL' : 'headR';
        if (!on.zarometi) { K.rect(N + 0.0118, hlY - 0.022, sd * hlZ, 0.3, 0.006, K.chrome, { host: hp });   // (the garage's lamps bring their own insides)
        K.rect(N + 0.0118, hlY + 0.019, sd * (hlZ + 0.12), 0.05, 0.012, ORG, { host: hp }); }
        const tp = sd < 0 ? 'tailL' : 'tailR';
        if (!on.zadnje_luci) for (const dy of [-0.035, 0.0, 0.035]) K.rect(T - 0.012, tlY + dy, sd * (tl[2] + 0.06), 0.14, 0.006, K.rgb(0xe23a2e), { dir: '-x', host: tp }); }
    }
    // inside (the inner block): the steering wheel and its column, the console with its lever, the dash's screen, the door cards, the
    // rear headrests
    const xSW = xCowl - 0.45, ySW = clr + 0.72, zSW = -0.37;
    K.cyl([xSW + 0.015, ySW - 0.006, zSW], [xSW - 0.015, ySW + 0.006, zSW], 0.18, DK, { n: 8, capA: DK, capB: DK, inner: true, part: 'body' });
    K.bar([xSW, ySW, zSW], [xCowl - 0.26, clr + 0.63, zSW], 0.03, DK, { n: 5, inner: true, part: 'body' });
    K.box(xB + 0.2, clr + 0.18, 0, 0.9, 0.22, 0.22, 0, IN, null, false, { inner: true, part: 'body' });
    K.box(xB + 0.5, clr + 0.4, 0, 0.05, 0.12, 0.03, 0, DK, null, false, { inner: true, part: 'body' });
    K.box(xCowl - 0.24, clr + 0.66, 0, 0.03, 0.12, 0.22, 0, K.rgb(0x22303c), null, false, { inner: true, part: 'body' });
    for (const sd of [-1, 1]) { const side = sd < 0 ? 'L' : 'R';
      K.box((x0 + xB) / 2, clr + 0.25, sd * (w - 0.06), x0 - xB - 0.12, 0.5, 0.03, 0, IN, null, false, { inner: true, part: 'door' + side });
      K.box((x0 + xB) / 2, clr + 0.5, sd * (w - 0.1), x0 - xB - 0.3, 0.05, 0.07, 0, DK, null, false, { inner: true, part: 'door' + side });
      K.box(xB - 0.62, clr + 0.95, sd * 0.38, 0.1, 0.16, 0.24, 0, IN, null, false, { inner: true, part: 'body' }); }
    if (K.hi) {
      // Visoki inside: the binnacle over the dials, the inner mirror, the pedals, the belts, the vents
      // (the mirror hangs under the screen's top edge, the belts run from the B pillars to the buckles, the vents stand 1 cm out of the dash's face)
      K.box(xSW + 0.18, clr + 0.66, zSW, 0.14, 0.06, 0.3, 0, DK, null, false, { inner: true, part: 'body' });
      K.box(Bd.crush.x1 - 0.21, H - 0.175, 0, 0.03, 0.06, 0.22, 0, DK, null, false, { inner: true, part: 'body' });
      for (const dz of [-0.08, 0, 0.09]) K.box(xCowl - 0.55, clr + 0.15, zSW + dz, 0.05, 0.08, 0.05, 0, K.rgb(0x4a4d52), null, false, { inner: true, part: 'body' });
      for (const sd of [-1, 1]) K.bar([xB + 0.07, S.B + 0.16, sd * (w - 0.2)], [xB + 0.28, clr + 0.32, sd * 0.13], 0.02, K.rgb(0x3a3d42), { n: 3, inner: true, part: 'body' });
      for (const z of [-0.5, -0.2, 0.2, 0.5]) K.box(xCowl - 0.4, clr + 0.57, z, 0.02, 0.04, 0.1, 0, K.rgb(0x3a3d42), null, false, { inner: true, part: 'body' });
    }
  };
})();
