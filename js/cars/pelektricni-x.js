// ELEKTRICNI (pelektricni): the electric fastback's own details over the shared traffic build (js/cars/promet.js mk()).
// Wraps the def's look.build: the shared build first (its K.engine swapped for a small electric motor), then the EV's own:
// the full-width light band at the nose and the tail, the closed nose's lower intake and air curtains, the glass roof, the
// charging flap, the battery under the floor, the crash structure behind the front bumper (seen once the bumper is off: head-on
// crashes), the frunk, and the cabin (the wheel, the centre screen, the floating console, the door cards). Looks only: the
// physics and the damage table are the shared ones.
(() => {
  const def = (typeof VEHICLE_DEFS !== 'undefined' ? VEHICLE_DEFS : []).find(d => d.id === 'pelektricni');
  if (!def) return;
  const base = def.look.build, B = def.look.body;
  const N = B.len / 2, T = -B.len / 2, w = B.wid / 2 - 0.02, H = B.roofY;
  const [x0, xB] = B.door, [hlX, hlY, hlZ] = B.lamps[0], [tlX, tlY, tlZ] = B.lamps[1];
  const clr = 0.22, ybE = clr + 0.1, a = def.phys.a, b = def.phys.b;
  const xCowl = N - 1.0, xScr = xCowl - 0.78, xRoofR = T + 0.7, wt = w - 0.33;
  def.look.budget = Object.assign({}, def.look.budget, { inner: 1000 });   // (the cabin and the crash structure: KOLIBRI's is 1400)
  def.look.build = function (K) {
    const P = K.paint, G = K.GLASS, DK = [0.09, 0.09, 0.1];
    const SMOKE = [0.1, 0.105, 0.115], SMR = [0.22, 0.05, 0.05], ALU = [0.55, 0.57, 0.6], TRIM = [0.2, 0.205, 0.215];
    const IN = { inner: true, part: 'body' };
    // the shared build, its engine a compact motor with the inverter's grey cover (no engine in front: the frunk's floor over it)
    const K2 = Object.create(K);
    K2.engine = () => K.engine(a, clr + 0.06, 0, { l: 0.36, w: 0.62, h: 0.3, col: ALU, cover: [0.3, 0.31, 0.33] });
    base.call(this, K2);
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
    // the charging flap on the left rear quarter, over the wheel
    K.rect(-b - 0.05, 0.92, -(w + 0.004), 0.17, 0.12, K.shade(P, 0.45), { dir: '-z' });
    K.rect(-b - 0.05, 0.92, -(w + 0.007), 0.15, 0.1, K.shade(P, 0.95), { dir: '-z' });
    // the battery under the floor, between the axles
    K.box((a - b) / 2 - 0.05, clr - 0.005, 0, a + b - 0.9, 0.07, w * 1.45, 0, [0.2, 0.21, 0.22]);
    // inside the front: the crash beam and its crash boxes, the cooling module, the frunk, the motor's orange cables
    K.box(N - 0.1, ybE + 0.02, 0, 0.07, 0.12, w * 1.55, 0, ALU, null, false, IN);
    for (const sd of [-1, 1]) K.box(N - 0.27, ybE + 0.04, sd * 0.5, 0.28, 0.09, 0.09, 0, ALU, null, false, IN);
    K.box(N - 0.22, ybE + 0.08, 0, 0.06, 0.3, w * 1.1, 0, DK, null, false, IN);
    K.box(N - 0.62, ybE + 0.16, 0, 0.5, 0.26, w * 1.05, 0, TRIM, [0.13, 0.13, 0.14], true, IN);
    for (const sd of [-1, 1]) K.bar([a - 0.1, clr + 0.3, sd * 0.18], [x0 - 0.3, clr + 0.08, sd * 0.25], 0.018, [0.95, 0.45, 0.08], { n: 4, inner: true, part: 'body' });
    // the cabin: the wheel on its column, the instruments, the centre screen, the floating console, the door cards
    const zD = -0.37, wc = [xCowl - 0.5, 0.92, zD], tt = 0.42, rr = 0.17, ring = [];
    for (let i = 0; i < 6; i++) { const t = i / 6 * Math.PI * 2;
      ring.push([wc[0] + Math.sin(t) * Math.sin(tt) * rr, wc[1] + Math.sin(t) * Math.cos(tt) * rr, wc[2] + Math.cos(t) * rr]); }
    for (let i = 0; i < 6; i++) K.bar(ring[i], ring[(i + 1) % 6], 0.016, DK, { n: 4, inner: true, part: 'body' });
    K.bar(ring[0], ring[3], 0.012, DK, { n: 3, inner: true, part: 'body' });
    K.bar(wc, [xCowl - 0.28, 0.8, zD], 0.03, DK, { n: 4, inner: true, part: 'body' });
    K.rect(xCowl - 0.395, 0.905, zD, 0.24, 0.06, [0.16, 0.3, 0.36], Object.assign({ dir: '-x' }, IN));
    K.plate([[xCowl - 0.37, 0.86, -0.17], [xCowl - 0.37, 0.86, 0.17], [xCowl - 0.42, 1.06, 0.17], [xCowl - 0.42, 1.06, -0.17]], 0.012, DK, IN);
    K.face([[xCowl - 0.432, 0.875, -0.15], [xCowl - 0.432, 0.875, 0.15], [xCowl - 0.477, 1.045, 0.15], [xCowl - 0.477, 1.045, -0.15]], [0.2, 0.34, 0.42], IN);
    K.box(xB + 0.62, clr + 0.32, 0, 0.75, 0.06, 0.22, 0, TRIM, [0.3, 0.31, 0.33], false, IN);
    K.box(xCowl - 0.42, clr + 0.08, 0, 0.12, 0.3, 0.2, 0, TRIM, null, true, IN);
    for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * (w - 0.08), dir = sd < 0 ? 'z' : '-z', oo = { inner: true, host };
      K.rect((x0 + xB) / 2, 0.78, z, 0.95, 0.34, [0.4, 0.4, 0.41], Object.assign({ dir }, oo));
      K.rect((x0 + xB) / 2 + 0.05, 0.86, z - sd * 0.002, 0.7, 0.02, [0.62, 0.78, 0.8], Object.assign({ dir }, oo));
      K.box((x0 + xB) / 2 - 0.05, 0.7, z - sd * 0.03, 0.5, 0.04, 0.06, 0, TRIM, TRIM, true, oo); }
  };
})();
