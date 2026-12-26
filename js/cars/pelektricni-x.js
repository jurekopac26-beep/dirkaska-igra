// ELEKTRICNI (pelektricni): the electric fastback's own details over the shared traffic build (js/cars/promet.js mk()).
// Wraps the def's look.build: the shared build first (its K.engine swapped for a small electric motor), then the EV's own:
// the full-width light band at the nose and the tail, the closed nose's lower intake and air curtains, the glass roof, the
// charging flap, the battery under the floor, the crash structure behind the front bumper (seen once the bumper is off: head-on
// crashes), the frunk, and the cabin (the wheel, the centre screen, the console, the door cards). Looks only: the
// physics and the damage table are the shared ones.
(() => {
  const def = (typeof VEHICLE_DEFS !== 'undefined' ? VEHICLE_DEFS : []).find(d => d.id === 'pelektricni');
  if (!def) return;
  const base = def.look.build, B = def.look.body;
  const N = B.len / 2, T = -B.len / 2, w = B.wid / 2 - 0.02, H = B.roofY;
  const [x0, xB] = B.door, [hlX, hlY, hlZ] = B.lamps[0], [tlX, tlY, tlZ] = B.lamps[1];
  const clr = 0.22, ybE = clr + 0.1, a = def.phys.a, b = def.phys.b;
  const xCowl = N - 1.0, xScr = xCowl - 0.78, xRoofR = T + 0.7, wt = w - 0.33;
  def.look.hi = true;   // (Nastavitve · Detajli avtov: Visoki: the small details in if (K.hi) at the end; the big vehicles' budget 2400 / 1200)
  def.look.build = function (K) {
    const P = K.paint, G = K.GLASS, DK = [0.09, 0.09, 0.1];
    const SMOKE = [0.1, 0.105, 0.115], SMR = [0.22, 0.05, 0.05], ALU = [0.55, 0.57, 0.6], TRIM = [0.2, 0.205, 0.215];
    const IN = { inner: true, part: 'body' };
    // the shared build, its engine a compact motor with the inverter's grey cover (no engine in front: the frunk's floor over it)
    const K2 = Object.create(K);
    K2.engine = () => K.engine(a, clr + 0.06, 0, { l: 0.36, w: 0.62, h: 0.3, col: ALU, cover: [0.3, 0.31, 0.33] });
    base.call(this, K2);
    const fit = K2.deliOn || {};   // (the garage's parts fitted: their options in the place of this file's own pieces; the shared build notes them on its own kit, K2)
    // the nose: the lamps joined by a smoked band with a light line through it (the head lamps' own surrounds stay their parts)
    K.rect(N + 0.0035, hlY, 0, 2 * (hlZ - 0.21), 0.075, SMOKE);
    for (const sd of [-1, 1]) K.rect(N + 0.0055, hlY, sd * (hlZ - 0.2) / 2, hlZ - 0.2, 0.018, K.lampHead, { part: sd < 0 ? 'headL' : 'headR' });   // goes with its lamp
    // the lower intake: a gloss band behind the small grille, the corner air curtains, a dark lip (all the front bumper's)
    K.rect(N + 0.0012, ybE + 0.07, 0, w * 1.25, 0.11, SMOKE, { part: 'bumperF' });
    for (const sd of [-1, 1]) K.rect(N + 0.003, ybE + 0.14, sd * (w - 0.26), 0.05, 0.16, SMOKE, { part: 'bumperF' });
    K.box(N - 0.04, ybE - 0.06, 0, 0.1, 0.04, w * 1.55, 0, TRIM, null, false, { part: 'bumperF' });
    // the tail: the lamps' housings smoked red and joined by a band behind the light bar
    for (const sd of [-1, 1]) K.rect(T - 0.0055, tlY, sd * tlZ, 0.38, 0.155, SMR, { dir: '-x', part: sd < 0 ? 'tailL' : 'tailR' });
    K.rect(T - 0.005, tlY, 0, 2 * (tlZ - 0.19), 0.1, SMR, { dir: '-x' });
    // the rear valance's diffuser: three fins
    for (const z of [-0.3, 0, 0.3]) K.box(T + 0.07, ybE - 0.08, z, 0.14, 0.07, 0.014, 0, DK, null, true, { part: 'bumperR' });
    // the glass roof from the screen's top to the hatch: following the roof's crown
    const gx0 = xRoofR + 0.16, gx1 = xScr - 0.06, gz = wt - 0.13, nx = 5;
    for (let i = 0; i < nx; i++) {
      const xa = gx0 + (gx1 - gx0) * i / nx, xb = gx0 + (gx1 - gx0) * (i + 1) / nx;
      for (const [za, zb] of [[-gz, -gz / 2], [-gz / 2, 0], [0, gz / 2], [gz / 2, gz]]) {
        const y = (x, z) => K.topY(x, z) + 0.014;
        K.face([[xa, y(xa, za), za], [xa, y(xa, zb), zb], [xb, y(xb, zb), zb], [xb, y(xb, za), za]], G);
      }
    }
    // the charging flap on the left rear quarter, over the wheel (it stays under the garage's cap: the cap stands on it, tests/deli-pregled)
    { K.rect(-b - 0.05, 0.92, -(w + 0.004), 0.17, 0.12, K.shade(P, 0.45), { dir: '-z' });
      K.rect(-b - 0.05, 0.92, -(w + 0.007), 0.15, 0.1, K.shade(P, 0.95), { dir: '-z' }); }
    // the battery under the floor, between the axles
    K.box((a - b) / 2 - 0.05, clr - 0.005, 0, a + b - 0.9, 0.07, w * 1.45, 0, [0.2, 0.21, 0.22]);
    // inside the front: the crash beam and its crash boxes, the cooling module, the frunk, the motor's orange cables (under the floor: from the motor's foot to the battery's front)
    K.box(N - 0.1, ybE + 0.02, 0, 0.07, 0.12, w * 1.55, 0, ALU, null, false, IN);
    for (const sd of [-1, 1]) K.box(N - 0.27, ybE + 0.04, sd * 0.5, 0.28, 0.09, 0.09, 0, ALU, null, false, IN);
    K.box(N - 0.22, ybE + 0.08, 0, 0.06, 0.3, w * 1.1, 0, DK, null, false, IN);
    K.box(N - 0.62, ybE + 0.16, 0, 0.5, 0.26, w * 1.05, 0, TRIM, [0.13, 0.13, 0.14], true, IN);
    for (const sd of [-1, 1]) K.bar([a - 0.16, clr + 0.08, sd * 0.18], [x0 - 0.1, clr + 0.03, sd * 0.25], 0.018, [0.95, 0.45, 0.08], { n: 3, inner: true, part: 'body' });
    // the cabin: the wheel on its column, the instruments, the centre screen, the console, the door cards
    const zD = -0.37, wc = [xCowl - 0.5, 0.92, zD], tt = 0.42, rr = 0.17, ring = [];
    for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2;
      ring.push([wc[0] + Math.sin(t) * Math.sin(tt) * rr, wc[1] + Math.sin(t) * Math.cos(tt) * rr, wc[2] + Math.cos(t) * rr]); }
    for (let i = 0; i < 6; i++) K.bar(ring[i], ring[(i + 1) % 6], 0.016, DK, { n: 4, inner: true, part: 'body' });
    K.bar(ring[0], ring[3], 0.012, DK, { n: 3, inner: true, part: 'body' });
    K.bar(wc, [xCowl - 0.28, 0.8, zD], 0.03, DK, { n: 3, inner: true, part: 'body' });
    K.rect(xCowl - 0.395, 0.905, zD, 0.24, 0.06, [0.16, 0.3, 0.36], Object.assign({ dir: '-x' }, IN));
    K.plate([[xCowl - 0.37, 0.86, -0.17], [xCowl - 0.37, 0.86, 0.17], [xCowl - 0.42, 1.06, 0.17], [xCowl - 0.42, 1.06, -0.17]], 0.012, DK, IN);
    K.face([[xCowl - 0.432, 0.875, -0.15], [xCowl - 0.432, 0.875, 0.15], [xCowl - 0.477, 1.045, 0.15], [xCowl - 0.477, 1.045, -0.15]], [0.2, 0.34, 0.42], IN);
    K.box(xB + 0.62, clr + 0.06, 0, 0.75, 0.32, 0.22, 0, TRIM, [0.3, 0.31, 0.33], true, IN);
    // what the seats stand on, down to the battery: a cross member under the front pair, the bench's front and back
    K.box(xB + 0.32, clr + 0.06, 0, 0.36, 0.125, 1.2, 0, TRIM, null, true, IN);
    for (const sd of [-1, 1]) K.rect(xB - 0.5 + sd * 0.24, clr + 0.107, 0, 1.24, 0.095, TRIM, Object.assign({ dir: sd < 0 ? '-x' : 'x' }, IN));
    K.box(xCowl - 0.42, clr + 0.08, 0, 0.12, 0.3, 0.2, 0, TRIM, null, true, IN);
    for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * (w - 0.08), dir = sd < 0 ? 'z' : '-z', oo = { inner: true, host };
      K.rect((x0 + xB) / 2, 0.78, z, 0.95, 0.34, [0.4, 0.4, 0.41], Object.assign({ dir }, oo));
      K.rect((x0 + xB) / 2 + 0.05, 0.86, z - sd * 0.002, 0.7, 0.02, [0.62, 0.78, 0.8], Object.assign({ dir }, oo));
      K.box((x0 + xB) / 2 - 0.05, 0.7, z - sd * 0.03, 0.5, 0.04, 0.06, 0, TRIM, TRIM, true, oo); }
    // the shut lines: the bonnet's sides over the wings, the hatch under the tail lamps; the flush handles' slits; the amber indicators
    const LINE = K.shade(P, 0.42), AMB = [1, 0.6, 0.12], strip = (xa, xb, z, wd, lift, col, n, o) => { for (let i = 0; i < n; i++) {
      const u = xa + (xb - xa) * i / n, v = xa + (xb - xa) * (i + 1) / n, y = (x, zz) => K.topY(x, zz) + lift;
      K.face([[u, y(u, z - wd), z - wd], [u, y(u, z + wd), z + wd], [v, y(v, z + wd), z + wd], [v, y(v, z - wd), z - wd]], col, o); } };
    for (const sd of [-1, 1]) strip(xCowl + 0.04, N - 0.12, sd * (w - 0.16), 0.006, 0.004, LINE, 4);
    K.rect(T - 0.0045, tlY - 0.12, 0, 2 * (w - 0.16), 0.008, LINE, { dir: '-x' });
    for (const sd of [-1, 1]) { const dz = sd < 0 ? '-z' : 'z', hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR';
      K.rect(xB + 0.24, 0.928, sd * (w + 0.011), 0.14, 0.007, DK, { dir: dz, host: sd < 0 ? 'doorL' : 'doorR' });
      K.rect(N + 0.0075, hlY - 0.022, sd * (hlZ + 0.15), 0.09, 0.02, AMB, { part: hp });
      if (!fit.zadnje_luci) K.rect(T - 0.0095, tlY - 0.035, sd * (tlZ + 0.1), 0.1, 0.022, AMB, { dir: '-x', part: tp }); }   // (the garage's lamps bring their own)
    // the shark-fin aerial behind the glass roof
    if (!fit.antena) { const xf = xRoofR + 0.06, yf = K.topY(xf, 0) - 0.01;
      K.plate([[xf - 0.09, yf, 0], [xf + 0.07, yf, 0], [xf - 0.05, yf + 0.075, 0], [xf - 0.08, yf + 0.07, 0]], 0.045, [0.5, 0.52, 0.55]); }
    if (K.hi) {   // (Visoki: the lamps' insides, the glass roof's frame, the plate's screws, the parking sensors, the cabin's small things)
      for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR';
        for (let k = -1; k <= 1; k++) K.rect(N + 0.009, hlY + 0.008, sd * (hlZ + k * 0.1 - 0.02), 0.06, 0.028, [0.93, 0.96, 1], { part: hp });
        K.rect(N + 0.0085, hlY + 0.03, sd * hlZ, 0.36, 0.008, [0.8, 0.86, 0.92], { part: hp });
        if (!fit.zadnje_luci) for (const dy of [0.02, -0.005]) K.rect(T - 0.011, tlY + dy, sd * tlZ, 0.3, 0.012, [1, 0.22, 0.16], { dir: '-x', part: tp });
        for (const zz of [0.18, 0.62]) K.rect(N + 0.002, ybE + 0.22, sd * zz, 0.026, 0.026, K.shade(P, 0.75), { part: 'bumperF' });
        for (const zz of [0.2, 0.6]) K.rect(T - 0.003, ybE + 0.12, sd * zz, 0.026, 0.026, K.shade(P, 0.75), { dir: '-x', part: 'bumperR' }); }
      for (const zz of [-0.19, 0.19]) K.rect(N + 0.0065, ybE + 0.2, zz, 0.014, 0.014, [0.6, 0.62, 0.65], { part: 'bumperF' });
      K.rect(N + 0.002, ybE + 0.31, 0, 0.05, 0.03, DK, { part: 'bumperF' });   // (the front camera)
      const gx0 = xRoofR + 0.16, gx1 = xScr - 0.06, gz = wt - 0.13;
      for (const sd of [-1, 1]) strip(gx0 - 0.02, gx1 + 0.02, sd * (gz + 0.015), 0.016, 0.012, DK, 5);
      for (const xe of [gx0 - 0.005, gx1 + 0.005]) { const y = (zz) => K.topY(xe, zz) + 0.012;
        K.face([[xe - 0.015, y(-gz), -gz], [xe - 0.015, y(gz), gz], [xe + 0.015, y(gz), gz], [xe + 0.015, y(-gz), -gz]], DK); }
      // the cabin: the rear-view mirror, the sun visors, the seat belts, the pedals
      const yh = K.topY(xScr + 0.05, 0) - 0.06, yv = (dx) => K.topY(xScr + dx, 0.5) - 0.04;   // (yv: the visors flat under the roof's lining)
      K.box(xScr + 0.02, yh - 0.04, 0, 0.03, 0.055, 0.2, 0, DK, null, false, IN);
      K.bar([xScr - 0.03, K.topY(xScr - 0.03, 0) - 0.03, 0], [xScr + 0.02, yh - 0.01, 0], 0.008, DK, { n: 3, inner: true, part: 'body' });
      for (const sd of [-1, 1]) K.plate([[xScr - 0.18, yv(-0.18), sd * 0.12], [xScr - 0.18, yv(-0.18), sd * 0.5], [xScr, yv(0), sd * 0.5], [xScr, yv(0), sd * 0.12]], 0.012, [0.55, 0.55, 0.53], IN);
      // (a belt lies on its front seat's backrest (K.seat's: leaning back 0.22 from xB + 0.12, 0.1 thick), from the outer shoulder to the inner hip, then across the cushion)
      const BELT = [0.46, 0.48, 0.52], back = (t, z) => [xB + 0.12 + 0.054 * Math.cos(0.22) - Math.sin(0.22) * t, clr + 0.28 + 0.054 * Math.sin(0.22) + Math.cos(0.22) * t, z];
      for (const sd of [-1, 1]) {
        K.plate([back(0.68, sd * 0.57), back(0.68, sd * 0.51), back(0.05, sd * 0.15), back(0.05, sd * 0.21)], 0.01, BELT, IN);
        K.plate([[xB + 0.2, clr + 0.304, sd * 0.14], [xB + 0.25, clr + 0.304, sd * 0.14], [xB + 0.25, clr + 0.304, sd * 0.6], [xB + 0.2, clr + 0.304, sd * 0.6]], 0.01, BELT, IN); }
      // (the pedals hang from the dashboard, clear of the motor behind them)
      for (const zz of [-0.45, -0.3]) { K.box(xCowl - 0.31, clr + 0.12, zz, 0.04, 0.1, 0.06, 0, [0.4, 0.41, 0.43], null, false, IN);
        K.bar([xCowl - 0.305, clr + 0.2, zz], [xCowl - 0.27, clr + 0.44, zz], 0.012, [0.4, 0.41, 0.43], { n: 3, inner: true, part: 'body' }); }
    }
  };
})();
