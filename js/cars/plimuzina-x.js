/* LIMUZINA (plimuzina), the traffic's long saloon: its own details over the shared generator (js/cars/promet.js, loaded just before this):
   an upright chrome-framed grille, projector lenses and a daylight strip in the head lamps, a chrome strip across the boot lid, reversing
   lamps in the tail lamps, a third brake lamp on the parcel shelf, chrome rubbing strips on the doors, a fin aerial on the roof (a part of
   its own: a side swipe or a rear corner snaps it); inside a steering wheel, the centre console, headrests. Invented: no real model. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const def = VEHICLE_DEFS.find((d) => d && d.id === 'plimuzina');
  if (!def) return;
  const B = def.look.body, N = B.len / 2, T = -B.len / 2, w = B.wid / 2 - 0.02, H = B.roofY;
  const [[, hlY, hlZ], [, tlY, tlZ]] = B.lamps, [x0, xB] = B.door, xRD = xB - 0.9, y0 = def.parts.y0;
  def.parts.extra.aerial = { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.48, lz: 0, y: 1.36 };
  def.look.hi = true;
  def.partNames = { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', wiperFront: 'windscreen wiper', aerial: 'aerial' };
  const base = def.look.build;
  def.look.build = function (K) {
    base.call(this, K);
    const fit = K.deliOn || {};   // (the garage's parts fitted: their options in the place of this file's own pieces)
    const CH = K.chrome, DK = [0.09, 0.09, 0.1], PL = [0.14, 0.14, 0.15], PL2 = [0.22, 0.22, 0.23], IN = { inner: true, part: 'body' };
    // the nose: a taller chrome-framed grille over the slim one; in each head lamp two projector lenses and a daylight strip under them
    if (!fit.maska) K.grille(N + 0.002, hlY, 0, 0.56, 0.14, { slats: 4, frame: CH, frameH: 0.014 });
    if (!fit.zarometi) for (const sd of [-1, 1]) { const host = sd < 0 ? 'headL' : 'headR';
      for (const dz of [-0.07, 0.07]) K.discX(N + 0.011, hlY + 0.008, sd * hlZ + dz, 0.026, 8, CH, 1, { host });
      K.rect(N + 0.0105, hlY - 0.04, sd * hlZ, 0.24, 0.012, K.lampHead, { host }); }
    // the tail: a chrome strip across the boot lid between the lamps; in each lamp a divider and the reversing lamp
    K.rect(T - 0.007, tlY, 0, 2 * (tlZ - 0.19) - 0.04, 0.03, CH, { dir: '-x', host: 'trunk' });
    if (!fit.zadnje_luci) for (const sd of [-1, 1]) { const host = sd < 0 ? 'tailL' : 'tailR';
      K.rect(T - 0.012, tlY + 0.012, sd * tlZ, 0.33, 0.008, [0.36, 0.06, 0.06], { dir: '-x', host });
      K.rect(T - 0.012, tlY - 0.035, sd * (tlZ - 0.09), 0.1, 0.028, [0.93, 0.93, 0.92], { dir: '-x', host }); }
    // the sides: chrome rubbing strips on the doors
    for (const sd of [-1, 1]) { const dir = sd < 0 ? '-z' : 'z';
      K.rect((x0 + xB) / 2, y0 + 0.28, sd * (w + 0.012), x0 - xB - 0.08, 0.022, CH, { dir, host: sd < 0 ? 'doorL' : 'doorR' });
      K.rect((xB + xRD) / 2, y0 + 0.28, sd * (w + 0.012), xB - xRD - 0.08, 0.022, CH, { dir, host: 'body' }); }
    // the fin aerial on the roof's rear
    K.part('aerial', () => { const st = () => { K.box(-1.16, 1.345, 0, 0.16, 0.035, 0.05, 0, K.paint); K.box(-1.14, 1.375, 0, 0.09, 0.03, 0.04, 0, K.paint); };
      if (def.mounts && def.mounts.antena) fit.antena = K.deli('antena', st); else st(); }, { noDent: true });
    // inside: the steering wheel (a rim round the column's axis, its face tilted back, two spokes, the hub, the column), the console with
    // the gear lever, the headrests, the third brake lamp on the parcel shelf
    { const C = [0.6, 0.9, -0.37], ax = [0.6, -0.8], R = 0.18, rr = 0.016, e2 = [-ax[1], ax[0]];
      const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
      const rings = []; for (let i = 0; i <= 8; i++) { const a = i / 8 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
      K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
      for (const a of [Math.PI / 2, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.012, PL2, Object.assign({ n: 4 }, IN));
      K.cyl(at(0, 0, -0.01), at(0, 0, 0.03), 0.05, PL, Object.assign({ n: 6, capB: PL2 }, IN));
      K.cyl(at(0, 0, 0.03), [0.79, 0.75, C[2]], 0.03, PL, Object.assign({ n: 5 }, IN)); }
    K.box(0.42, y0 + 0.1, 0, 0.62, 0.2, 0.22, 0, PL, PL2, true, IN);
    K.bar([0.46, y0 + 0.3, 0], [0.42, y0 + 0.44, 0], 0.01, PL2, Object.assign({ n: 3 }, IN));
    for (const sd of [-1, 1]) { K.box(-0.2, 1.17, sd * 0.37, 0.08, 0.13, 0.25, 0, DK, null, true, IN); K.box(-1.0, 1.04, sd * 0.36, 0.07, 0.1, 0.22, 0, DK, null, true, IN); }
    K.rect(-1.52, 1.1, 0, 0.3, 0.03, [0.62, 0.08, 0.07], Object.assign({ dir: '-x' }, IN));
    if (!K.hi) return;
    // Visoki (Nastavitve · Detajli avtov): the shut lines of the bonnet, the boot lid and the doors, the grille's mesh, the corner
    // indicators, the plates' frames, the fuel filler flap, the boot lock, the dials behind the wheel
    const GAP = K.shade(K.paint, 0.42), FR = [0.24, 0.24, 0.26], AM = K.rgb(0xff9a1e), hd = 0.92, ybE = 0.3;
    K.rect(1.215, hd + 0.034, 0, 0.012, 2 * (w - 0.17), GAP, { dir: 'y', host: 'hood' });
    for (const sd of [-1, 1]) {
      K.bar([1.215, hd + 0.032, sd * (w - 0.17)], [N - 0.45, 0.877, sd * (w - 0.17)], 0.006, GAP, { n: 3, host: 'hood' });
      K.bar([T + 0.08, 1.045, sd * (w - 0.23)], [T + 0.79, 1.093, sd * (w - 0.23)], 0.006, GAP, { n: 3, host: 'trunk' });
      const dir = sd < 0 ? '-z' : 'z', z = sd * (w + 0.006), dr = sd < 0 ? 'doorL' : 'doorR', qr = 'body';
      for (const [x, host] of [[x0, dr], [xB + 0.006, dr], [xB - 0.006, qr], [xRD, qr]]) K.rect(x, 0.65, z, 0.008, 0.58, GAP, { dir, host });
      K.rect(N + 0.009, hlY, sd * 0.7, 0.035, 0.09, AM, { host: sd < 0 ? 'headL' : 'headR' });
    }
    K.bar([T + 0.79, 1.093, -(w - 0.23)], [T + 0.79, 1.093, w - 0.23], 0.006, GAP, { n: 3, host: 'trunk' });
    for (let i = -4; i <= 4; i++) K.rect(N + 0.016, hlY, i * 0.056, 0.006, 0.12, [0.3, 0.3, 0.32]);
    for (const [x, y, dir, host] of [[N + 0.007, ybE + 0.2, 'x', 'bumperF'], [T - 0.009, 0.65, '-x', 'bumperR']]) {
      for (const dy of [-0.06, 0.06]) K.rect(x, y + dy, 0, 0.52, 0.014, FR, { dir, host });
      for (const dz of [-0.255, 0.255]) K.rect(x, y, dz, 0.014, 0.12, FR, { dir, host }); }
    K.rect(T - 0.008, 0.73, 0, 0.05, 0.03, CH, { dir: '-x', host: 'trunk' });
    K.rect(xRD - 0.36, 0.84, w + 0.006, 0.13, 0.11, K.shade(K.paint, 0.7), { dir: 'z', host: 'body' });
    K.rect(xRD - 0.36, 0.84, w + 0.008, 0.11, 0.09, K.paint, { dir: 'z', host: 'body' });
    for (const dz of [-0.07, 0.07]) K.discX(0.72, 0.98, -0.37 + dz, 0.045, 10, [0.85, 0.86, 0.84], -1, IN);
  };
})();
