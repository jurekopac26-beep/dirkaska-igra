/* KOMPAKT X (pkompaktnix), the traffic's compact crossover: the details over the shared generator's (js/cars/promet.js, mk()). Its build
   wrapped: the shared one first, then what this one adds — outside the day lights, the fog lamps in the bar, the silver skid plates front
   and rear, the side strips over the cladding, the reverse and the third brake lamps, the fin aerial; inside (the inner block: seen only
   once a part is off, a pane broken) the crash beam and the radiator behind the nose (a front hit bares them), the steering wheel, the
   binnacle, the console with the lever; the front plate on the bar's face. Visoki (look.hi) adds the lamps' insides, the grille's mesh,
   the cowl, the jets, the plate's lamps, the fuel flap, the sensors, the door cards, the pedals, the vents. Numbers in metres from the row in promet.js (L 4.23, W 1.82, H 1.57). Visual only: no physics. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const def = VEHICLE_DEFS.find((d) => d.id === 'pkompaktnix');
  if (!def) return;
  const look = def.look, base = look.build, Bd = look.body;
  // the shared generator's numbers for this row (promet.js): the half length, the side's half width, the bumpers' heights, the lamps
  const N = Bd.len / 2, T = -N, w = Bd.wid / 2 - 0.02, ybE = 0.34, H = Bd.roofY, xCowl = N - 1.15, xRoofR = T + 0.32;
  const [x0, xB] = Bd.door, xRD = -1.174, hlY = Bd.lamps[0][1], hlZ = Bd.lamps[0][2], hlW = 0.28, clr = 0.24;
  // (Normalni within a car's 1400 / 800; Visoki (look.hi, the player's and the showroom's: 2400 / 1200) adds the small details below)
  look.hi = true;
  const hd = 0.99, wt = w - 0.33, xScr = xCowl - 0.78, tlY = Bd.lamps[1][1], tlZ = Bd.lamps[1][2], yP = 0.665, yF = clr + 0.095;   // (yF: just under the floor's top)
  look.build = function (K) {
    base.call(this, K);
    const SIL = K.rgb(0xb9bec4), MET = K.rgb(0x8a8f95), DK = [0.09, 0.09, 0.1], RAD = K.rgb(0x34373b), WHITE = K.rgb(0xe8eef2);
    // the day lights: a slim bar under each head lamp (they go with the lamp)
    for (const sd of [-1, 1]) K.rect(N + 0.005, hlY - 0.072, sd * hlZ, hlW, 0.016, K.lampHead, { host: sd < 0 ? 'headL' : 'headR' });
    // the front bumper: the fog lamps at the bar's ends, the silver skid plate under it
    K.part('bumperF', () => {
      for (const sd of [-1, 1]) { K.rect(N + 0.012, 0.49, sd * (w - 0.17), 0.12, 0.06, K.black); K.rect(N + 0.014, 0.49, sd * (w - 0.17), 0.08, 0.034, WHITE); }
      K.rect(N + 0.003, 0.33, 0, 0.74, 0.04, SIL);
      // the plate in its frame on the bar's face (the shared one's sits behind the bar here)
      K.rect(N + 0.013, 0.49, 0, 0.52, 0.1, K.rgb(0x5a5d63)); K.rect(N + 0.015, 0.49, 0, 0.49, 0.085, K.rgb(0xeef0f2)); K.rect(N + 0.016, 0.49, 0, 0.46, 0.065, K.rgb(0xf8f9fa));
    });
    // the rear bumper: the silver skid plate, the reverse lamps
    K.part('bumperR', () => {
      K.rect(T - 0.013, 0.345, 0, 0.74, 0.05, SIL, { dir: '-x' });
      for (const sd of [-1, 1]) K.rect(T - 0.006, 0.43, sd * 0.45, 0.1, 0.03, WHITE, { dir: '-x' });
    });
    // the third brake lamp under the spoiler, on the tailgate
    K.rect(xRoofR - 0.045, 1.43, 0, 0.3, 0.022, K.rgb(0xb8221c), { dir: '-x', part: 'trunk' });
    // the side strips over the cladding: the front doors', the rear doors' (the rear doors are the quarters' here)
    for (const sd of [-1, 1]) { const dz = sd < 0 ? '-z' : 'z';
      K.rect((x0 + xB) / 2, 0.445, sd * (w + 0.01), (x0 - xB) - 0.1, 0.022, SIL, { dir: dz, host: sd < 0 ? 'doorL' : 'doorR' });
      K.rect((xB + xRD) / 2, 0.445, sd * (w + 0.01), (xB - xRD) - 0.1, 0.022, SIL, { dir: dz, host: 'body' }); }
    // the fin aerial at the roof's rear
    const fit = K.deliOn || {};   // (the garage's parts in their places: the fitted aerial, the fitted fuel cap)
    const xa = xRoofR + 0.2; if (!fit.antena) K.box(xa, K.topY(xa, 0) - 0.01, 0, 0.15, 0.06, 0.045, 0, K.rgb(0x7b8087), null, true);
    // inside (the inner block of the body): the crash beam and the radiator behind the nose, the wheel, the binnacle, the console
    K.part('body', () => {
      K.box(N - 0.14, 0.4, 0, 0.08, 0.11, 1.5, 0, MET);
      K.box(N - 0.27, 0.36, 0, 0.05, 0.38, 1.15, 0, RAD);
      for (const sd of [-1, 1]) K.box(N - 0.5, 0.36, sd * 0.62, 0.7, 0.1, 0.08, 0, MET);   // (the rails the beam sits on)
      const c = [xCowl - 0.42, 0.93, -0.37], ux = 0.55, uy = 0.83, R = 0.17, at = (t) => [c[0] + R * Math.sin(t) * ux, c[1] + R * Math.sin(t) * uy, c[2] + R * Math.cos(t)];
      for (let i = 0; i < 8; i++) K.bar(at(i * Math.PI / 4), at((i + 1) * Math.PI / 4), 0.014, DK, { n: 4 });
      K.bar(at(Math.PI / 2), at(-Math.PI / 2), 0.012, DK, { n: 4 });
      K.bar(c, [c[0] + 0.24, c[1] - 0.12, c[2]], 0.025, DK, { n: 5 });
      K.box(xCowl - 0.3, 0.88, -0.37, 0.16, 0.07, 0.42, 0, DK);
      K.box(0.25, yF, 0, 0.75, clr + 0.5 - yF, 0.22, 0, DK, null, true);   // (from the floor up)
      // the seats' bases: from the floor to the cushions (the shared generator's seats)
      for (const sd of [-1, 1]) K.box(xB + 0.32, yF, sd * 0.37, 0.4, clr + 0.19 - yF, 0.4, 0, DK, null, true);
      K.box(xB - 0.5, yF, 0, 0.42, clr + 0.16 - yF, 1.15, 0, DK, null, true);
      K.bar([0.42, clr + 0.5, 0], [0.38, clr + 0.66, 0], 0.012, K.chrome, { n: 4 });
    }, { inner: true });
    if (!K.hi) return;
    // Visoki: the small details (what the chase camera and the showroom see)
    const TRIM = K.rgb(0x3a3d42), GREY = K.rgb(0x5a5d63), LED = K.rgb(0xff5a4a), AMB = K.rgb(0xff9a1e);
    for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR';
      // the head lamp's inside: two projectors in their chrome cups, the divider between them
      for (const dz of [-0.07, 0.06]) { K.rect(N + 0.013, hlY + 0.005, sd * hlZ + dz, 0.07, 0.06, K.chrome, { host: hp }); K.rect(N + 0.015, hlY + 0.005, sd * hlZ + dz, 0.04, 0.035, WHITE, { host: hp }); }
      K.rect(N + 0.014, hlY, sd * hlZ - 0.005, 0.012, 0.07, TRIM, { host: hp });
      K.rect(N + 0.014, hlY + 0.005, sd * (hlZ + 0.125), 0.025, 0.035, AMB, { host: hp });   // (the indicator at the lamp's outer end)
      // the tail lamp's inside: the LED strip, the divider, the reflector
      K.rect(T - 0.034, tlY + 0.025, sd * tlZ, 0.3, 0.018, LED, { dir: '-x', host: tp });
      K.rect(T - 0.034, tlY - 0.012, sd * tlZ, 0.3, 0.01, TRIM, { dir: '-x', host: tp });
      K.rect(T - 0.034, tlY - 0.035, sd * (tlZ - 0.06), 0.12, 0.022, WHITE, { dir: '-x', host: tp });
    }
    // the grille's mesh: the uprights across the big grille
    for (let i = -4; i <= 4; i++) K.rect(N + 0.007, hlY - 0.06, i * 0.095, 0.012, 0.17, GREY);
    // the cowl panel with its slots under the windscreen, the washer jets on the bonnet, the wipers' pivots
    K.box(xCowl - 0.05, hd - 0.005, 0, 0.1, 0.02, 1.36, 0, GREY, null, true, { part: 'body' });
    for (let i = -5; i <= 5; i++) K.box(xCowl - 0.05, hd + 0.016, i * 0.11, 0.06, 0.004, 0.06, 0, TRIM, null, true, { part: 'body' });
    for (const z of [-0.25, 0.25]) { const xj = xCowl + 0.14; K.box(xj, K.topY(xj, z) - 0.005, z, 0.03, 0.02, 0.025, 0, TRIM, null, true, { part: 'hood' }); }
    for (const z of [-0.62, -0.06]) K.box(xCowl - 0.03, hd + 0.01, z, 0.04, 0.035, 0.04, 0, TRIM, null, true, { part: 'wiperFront' });
    // the rear plate's frame and lamps, the tow hook's cover, the rear parking sensors
    K.part('bumperF', () => K.rect(N + 0.014, 0.49, 0.4, 0.05, 0.04, K.shade(SIL, 0.9)));
    K.rect(T - 0.0055, yP, 0, 0.54, 0.135, GREY, { dir: '-x', part: 'trunk' });
    for (const sd of [-1, 1]) K.rect(T - 0.007, yP + 0.075, sd * 0.12, 0.05, 0.012, WHITE, { dir: '-x', part: 'trunk' });
    K.part('bumperR', () => { for (const z of [-0.62, -0.22, 0.22, 0.62]) K.rect(T - 0.012, 0.5, z, 0.03, 0.03, K.shade(SIL, 0.8), { dir: '-x' }); });
    // the fuel flap's shut lines on the right quarter, over the rear arch
    if (!fit.zamasek) { const xf = -1.62, yf = 0.9, a = 0.08, b = 0.07, z = w + 0.012, o = { dir: 'z', host: 'body' };
      K.rect(xf, yf + b, z, 2 * a, 0.006, TRIM, o); K.rect(xf, yf - b, z, 2 * a, 0.006, TRIM, o);
      K.rect(xf - a, yf, z, 0.006, 2 * b, TRIM, o); K.rect(xf + a, yf, z, 0.006, 2 * b, TRIM, o); }
    // the roof rails' end caps
    for (const sd of [-1, 1]) for (const x of [xRoofR + 0.06, xScr - 0.08]) K.box(x, H - 0.075, sd * (wt - 0.07), 0.05, 0.035, 0.04, 0, TRIM, null, true);
    // inside (Visoki): the doors' cards, the pedals, the dash's vents and screen
    for (const sd of [-1, 1]) { const dir = sd < 0 ? 'z' : '-z', z = sd * (w - 0.07);
      for (const [xc, len, host] of [[(x0 + xB) / 2, x0 - xB - 0.12, sd < 0 ? 'doorL' : 'doorR'], [(xB + xRD) / 2, xB - xRD - 0.12, 'body']]) {
        const oo = { inner: true, host };
        K.rect(xc, 0.72, z, len, 0.32, GREY, Object.assign({ dir }, oo));
        K.rect(xc, 0.76, z - sd * 0.002, len * 0.7, 0.1, K.rgb(0x8a8d93), Object.assign({ dir }, oo));
        K.box(xc - 0.05, 0.62, z - sd * 0.035, len * 0.5, 0.04, 0.06, 0, TRIM, TRIM, true, oo);
        K.rect(xc + len * 0.3, 0.46, z - sd * 0.003, 0.12, 0.1, TRIM, Object.assign({ dir }, oo)); } }
    K.part('body', () => {
      // the pedals: hung on their arms from under the dash, before the driver's feet (the accelerator slimmer)
      for (const [dz, bz] of [[-0.11, 0.06], [0, 0.07], [0.11, 0.045]]) { const zp = -0.37 + dz;
        K.box(0.74, clr + 0.18, zp, 0.025, 0.08, bz, 0, GREY); K.bar([0.755, clr + 0.24, zp], [0.8, clr + 0.44, zp], 0.01, TRIM, { n: 3 }); }
      for (const z of [-0.62, -0.16, 0.16, 0.62]) K.rect(xCowl - 0.402, 0.84, z, 0.12, 0.05, TRIM, { dir: '-x' });
      K.rect(xCowl - 0.402, 0.805, 0, 0.19, 0.11, K.rgb(0x2a3240), { dir: '-x' });
    }, { inner: true });
  };
})();
