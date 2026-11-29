/* MESTNI (pmestni, promet): extras over the shared generator's look (js/cars/promet.js): rubbing strips along the doors, dark arch
   trims, the front bumper's lip, the bonnet's shut lines, the fuel flap; inside (the inner block: it shows once a part is off) the wheel and
   its column, the console and the lever, the door cards, the parcel shelf; in the bay the radiator, the crash beam and the battery.
   The sizes are the row's derived ones (look units: metres; N 1.8, w 0.81, belt 1.0, cowl 1.08, bonnet 0.96, doors 0.707 / -0.333 / -1.153). */
(function () {
  'use strict';
  const d = (typeof VEHICLE_DEFS !== 'undefined') && VEHICLE_DEFS.find((v) => v.id === 'pmestni');
  if (!d) return;
  const base = d.look.build;
  d.look.build = function (K) {
    base.call(this, K);
    const P = K.paint, CLAD = [0.16, 0.165, 0.17], LINE = K.shade(P, 0.42), INT = [0.34, 0.35, 0.37], DASH = [0.22, 0.23, 0.245];
    const N = 1.8, w = 0.81, x0 = 0.707, xB = -0.333, xCowl = 1.08, ybE = 0.3, rw = 0.3;
    const XA = K.arches[1].x + K.arches[1].half;
    // outside: the rubbing strips (front door, rear door short of the arch), the arch trims, the lip, the bonnet's lines, the fuel flap
    for (const sd of [-1, 1]) {
      const dz = sd < 0 ? '-z' : 'z', z = sd * (w + 0.012);
      K.rect((x0 + xB) / 2, 0.5, z, x0 - xB - 0.06, 0.05, CLAD, { dir: dz, host: sd < 0 ? 'doorL' : 'doorR' });
      K.rect((xB + XA) / 2 - 0.01, 0.5, z, xB - XA - 0.08, 0.05, CLAD, { dir: dz, host: sd < 0 ? 'quarterL' : 'quarterR' });
      for (const A of K.arches) K.flare(A.x, rw + 0.045, rw + 0.08, sd * (w - 0.03), sd * (w + 0.02), CLAD);
      const zl = sd * (w - 0.15);
      K.bar([xCowl + 0.04, K.topY(xCowl + 0.04, zl) + 0.003, zl], [N - 0.12, K.topY(N - 0.12, zl) + 0.003, zl], 0.004, LINE, { n: 3, part: 'hood' });
    }
    K.box(N - 0.04, ybE - 0.07, 0, 0.1, 0.05, 2 * (w - 0.24), 0, CLAD, null, false, { part: 'bumperF' });
    K.rect(-1.52, 0.84, w + 0.008, 0.12, 0.1, K.shade(P, 0.84), { dir: 'z' });
    // inside (the inner block): the wheel on the left, the column, the console, the lever, the parcel shelf
    K.inner(() => {
      K.cyl([0.4, 0.8, -0.37], [0.43, 0.83, -0.37], 0.17, DASH, { n: 10 });
      K.cyl([0.43, 0.81, -0.37], [0.76, 0.7, -0.37], 0.025, DASH, { n: 5, capA: null, capB: null });
      K.box(0.5, 0.3, 0, 0.55, 0.2, 0.22, 0, INT);
      K.cyl([0.36, 0.5, 0], [0.33, 0.62, 0], 0.012, DASH, { n: 4 });
      K.box(-1.58, 0.95, 0, 0.32, 0.02, 1.36, 0, INT, null, true);
      // the bay: the radiator behind the grille, the crash beam behind the bumper, the battery beside the engine
      K.box(N - 0.06, 0.34, 0, 0.04, 0.32, 0.96, 0, [0.3, 0.32, 0.35]);
      K.box(N - 0.13, 0.36, 0, 0.06, 0.09, 1.3, 0, [0.52, 0.54, 0.57]);
      K.box(1.3, 0.42, -0.56, 0.24, 0.17, 0.16, 0, [0.72, 0.72, 0.68]);
    });
    // the door cards with the armrests (they leave with their doors)
    for (const sd of [-1, 1]) {
      const z = sd * (w - 0.07);
      K.box((x0 + xB) / 2, 0.36, z, x0 - xB - 0.1, 0.56, 0.035, 0, INT, null, true, { part: sd < 0 ? 'doorL' : 'doorR', inner: true });
      K.box((x0 + xB) / 2 - 0.05, 0.66, sd * (w - 0.11), 0.36, 0.04, 0.06, 0, DASH, null, true, { part: sd < 0 ? 'doorL' : 'doorR', inner: true });
      K.box((xB + XA) / 2, 0.36, z, xB - XA - 0.12, 0.56, 0.035, 0, INT, null, true, { part: sd < 0 ? 'quarterL' : 'quarterR', inner: true });
    }
  };
})();
