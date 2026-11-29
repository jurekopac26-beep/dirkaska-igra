/* MALI X (pmalix), the traffic's small crossover: what js/cars/promet.js's mk() gives every traffic car, plus its own (this file, loaded
   right after promet.js, before core.js copies VEHICLE_DEFS):
   - the roof spoiler a part of its own ('spoiler', with its end fins and the third brake lamp; mk's row has spoiler: 0): a rear hit
     hangs it and knocks it off (the X damage table's rows BC / BL), no longer welded to the tailgate;
   - a shark fin on the roof's rear ('aerial'): a hit from behind or on the right rear corner snaps it off;
   - the cabin (mk's row has ownCabin: 1, mk then draws no seats and no dashboard of its own): a dashboard across with the binnacle,
     two dials, a screen on top, the vents, the steering wheel; two front seats with headrests, the rear bench, the console with the gear
     lever, the carpet, the parcel shelf; a card inside each front door. Seen through a broken windscreen, a lost door.
   The proportions are mk()'s for this row (L 4.05, W 1.77, H 1.6, belt 1.05, bonnet 0.99, cowl 1.15, screen 0.78, roof's end 0.32). */
(function () {
  'use strict';
  const def = (typeof VEHICLE_DEFS !== 'undefined' ? VEHICLE_DEFS : []).find(d => d && d.id === 'pmalix');
  if (!def) return;
  const H = 1.6, xCowl = 0.875, xRoofR = -1.705, xB = -0.261, DZ = -0.37;   // (mk's xCowl, xRoofR, B-pillar; the driver's seat, left)
  Object.assign(def.parts.extra, {
    spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.88, lz: 0, f: 0.93 },
    aerial: { z: 1, th: 0.55, corner: 3, cth: 0.6, m: 0.3, r: 0.12, h: 0.04, lx: -0.76, lz: 0, f: 0.99 },
  });
  def.partNames = Object.assign({}, def.partNames, { spoiler: 'roof spoiler', aerial: 'roof aerial' });
  const build = def.look.build;
  def.look.build = function (K) {
    build.call(this, K);
    const ROOF = K.rgb(0xe9e7e2), RED = [0.75, 0.08, 0.07];
    // the roof spoiler over the hatch's glass: its blade, two end fins under it, the third brake lamp in its trailing edge
    K.part('spoiler', () => {
      K.wingPlank(xRoofR + 0.06, H - 0.08, xRoofR - 0.2, H - 0.13, 0.03, -0.495, 0.495, ROOF);
      for (const sd of [-1, 1]) K.plate([[xRoofR + 0.05, H - 0.1, sd * 0.5], [xRoofR - 0.2, H - 0.15, sd * 0.5], [xRoofR - 0.2, H - 0.12, sd * 0.5], [xRoofR + 0.04, H - 0.07, sd * 0.5]], 0.02, ROOF);
      K.rect(xRoofR - 0.207, H - 0.142, 0, 0.32, 0.018, RED, { dir: '-x' });
    }, { noCrush: true, hinge: [[xRoofR + 0.04, H - 0.09, -0.45], [xRoofR + 0.04, H - 0.09, 0.45]] });
    // the shark fin on the roof's rear, in the roof's colour
    K.part('aerial', () => K.plate([[-1.43, 1.515, 0], [-1.64, 1.505, 0], [-1.63, 1.572, 0], [-1.585, 1.576, 0]], 0.04, ROOF), { noDent: true });
    // ---- the cabin (the inner block: seen once a door opens, a pane breaks or a part is off) ----
    const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.2, 0.2, 0.21], PL3 = [0.42, 0.43, 0.45];
    const SEAT = [0.43, 0.41, 0.38], SEAT2 = [0.16, 0.16, 0.17], CARP = [0.09, 0.09, 0.095], BLK = [0.04, 0.04, 0.045], TRIM = K.shade(K.paint, 0.8);
    const inn = (x) => Object.assign({ n: 4 }, IN, x);
    // the carpet over the floor, the parcel shelf behind the bench
    K.face([[-1.15, 0.31, 0.74], [0.8, 0.31, 0.74], [0.8, 0.31, -0.74], [-1.15, 0.31, -0.74]], CARP, IN);
    K.face([[-1.14, 1.02, 0.66], [-1.14, 1.02, -0.66], [-1.82, 1.02, -0.62], [-1.82, 1.02, 0.62]], PL, IN);
    // the dashboard: one skin across (its top under the windscreen's foot, its face falling to the knees), a strip in the body's colour
    // across its face; the binnacle over two dials on the driver's side, the screen standing on its top, the vents, the centre stack
    const prof = (z) => [[xCowl - 0.04, 1.0], [0.56, 0.98], [0.47, 0.9], [0.5, 0.72], [0.68, 0.68], [xCowl - 0.04, 0.74]].map(([x, y]) => [x, y, z]);
    K.skin([-0.78, -0.12, 0.12, 0.78].map(prof), (k, e) => e === 2 ? TRIM : PL, PL, PL, IN);
    K.face([[0.47, 1.02, DZ - 0.17], [0.47, 1.02, DZ + 0.17], [0.6, 0.985, DZ + 0.17], [0.6, 0.985, DZ - 0.17]], PL, IN);
    for (const dz of [-0.075, 0.075]) { K.discX(0.484, 0.92, DZ + dz, 0.042, 8, PL3, -1, IN);
      K.face([[0.481, 0.917, DZ + dz - 0.003], [0.481, 0.923, DZ + dz + 0.003], [0.481, 0.952, DZ + dz + (dz < 0 ? 0.02 : -0.016)]], [0.9, 0.3, 0.1], IN); }
    K.rect(0.592, 1.05, 0, 0.27, 0.13, BLK, Object.assign({ dir: 'x' }, IN));
    K.rect(0.588, 1.05, 0, 0.25, 0.11, [0.22, 0.36, 0.48], Object.assign({ dir: '-x' }, IN));
    for (const z of [-0.6, 0.6]) K.rect(0.466, 0.88, z, 0.13, 0.04, BLK, Object.assign({ dir: '-x' }, IN));
    K.box(0.52, 0.6, 0, 0.1, 0.14, 0.24, 0, PL2, PL2, true, IN);
    // the steering wheel: a round rim (a skin round the column's axis, its face tilted back), two spokes, the hub on the column into the dash
    { const C = [0.36, 0.97, DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.018, e2 = [-ax[1], ax[0]];
      const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
      const rings = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
      K.skin(rings, [0.06, 0.06, 0.065], null, null, IN);
      for (const a of [Math.PI / 2, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.012, PL2, inn({ n: 3 }));
      K.bar(at(0, 0, -0.01), [0.5, 0.86, DZ], 0.035, PL, inn({ n: 4 })); }
    // the front seats: cloth with dark bolsters, a headrest each (no higher than mk's seats' backs: the roof's room to cave in)
    for (const sd of [-1, 1]) { const z = sd * 0.37, x0 = xB + 0.32;
      K.box(x0, 0.4, z, 0.5, 0.14, 0.46, 0, SEAT2, SEAT, true, IN);
      K.plate([[x0 - 0.26, 0.55, z - 0.22], [x0 - 0.26, 0.55, z + 0.22], [x0 - 0.38, 1.1, z + 0.2], [x0 - 0.38, 1.1, z - 0.2]], 0.09, SEAT, IN);
      K.plate([[x0 - 0.38, 1.11, z - 0.12], [x0 - 0.38, 1.11, z + 0.12], [x0 - 0.4, 1.2, z + 0.11], [x0 - 0.4, 1.2, z - 0.11]], 0.07, SEAT2, IN); }
    // the rear bench: its cushion, its back
    K.box(xB - 0.5, 0.38, 0, 0.45, 0.13, 1.2, 0, SEAT2, SEAT, true, IN);
    K.plate([[xB - 0.72, 0.51, -0.6], [xB - 0.72, 0.51, 0.6], [xB - 0.84, 1.07, 0.58], [xB - 0.84, 1.07, -0.58]], 0.08, SEAT, IN);
    // the console between the seats, the gear lever
    K.box(0.3, 0.31, 0, 0.42, 0.13, 0.2, 0, PL2, PL, true, IN);
    K.bar([0.32, 0.44, 0], [0.29, 0.6, 0], 0.009, PL3, inn({ n: 3 }));
    // the front doors' cards (inside each door, going with it): the panel, a cloth insert, the arm rest
    for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 0.8, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
      K.rect(0.26, 0.82, z, 0.92, 0.36, PL, Object.assign({ dir }, oo));
      K.rect(0.22, 0.88, z - sd * 0.002, 0.66, 0.1, SEAT, Object.assign({ dir }, oo));
      K.box(0.18, 0.72, z - sd * 0.03, 0.42, 0.04, 0.06, 0, PL2, PL2, true, oo); }
  };
})();
