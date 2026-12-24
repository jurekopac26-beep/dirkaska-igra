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
  // the garage's parts (docs/deli/pmalix.md): the wing in the car's own spoiler, the aerial in its own part, the cap on its fuel flap
  if (def.mounts) { const m = def.mounts;
    m.krilo = { x: xRoofR, w: 0.495, part: 'spoiler' };
    m.antena = Object.assign({}, m.antena, { x: -1.4, z: 0.3, fin: [xRoofR + 0.2, 0], front: [-0.3, 0.44], scoopF: 0.48, part: 'aerial' });   // (clear of a wing on the roof's edge)
    const r3 = (v) => Math.round(v * 1000) / 1000; m.relijske_luci.bumper[0] = r3(m.relijske_luci.bumper[0] - 0.01); m.relijske_luci.nose[0] = r3(m.relijske_luci.nose[0] - 0.016);
    m.vlecne_kljuke.behindLamps = true; m.vlecne_kljuke.behindLip = true; m.vlecne_kljuke.r[1] = r3(m.aero.yr + 0.09); m.aero.archIn = 0;
    m.zamasek = { x: -1.52, y: 0.9, z: 0.869, r: 0.045 }; }
  const build = def.look.build;
  def.look.build = function (K) {
    build.call(this, K);
    const ROOF = K.rgb(0xe9e7e2), RED = [0.75, 0.08, 0.07];
    // the roof spoiler over the hatch's glass: its blade, two end fins under it, the third brake lamp in its trailing edge
    // (the garage's wing, krilo, in its place and in its part when fitted: the row has deliOwn krilo, antena)
    K.part('spoiler', () => K.deli('krilo', () => {
      K.wingPlank(xRoofR + 0.06, H - 0.08, xRoofR - 0.2, H - 0.13, 0.03, -0.495, 0.495, ROOF);
      for (const sd of [-1, 1]) K.plate([[xRoofR + 0.05, H - 0.1, sd * 0.5], [xRoofR - 0.2, H - 0.15, sd * 0.5], [xRoofR - 0.2, H - 0.12, sd * 0.5], [xRoofR + 0.04, H - 0.07, sd * 0.5]], 0.02, ROOF);
      K.rect(xRoofR - 0.207, H - 0.142, 0, 0.32, 0.018, RED, { dir: '-x' });
    }), { noCrush: true, hinge: [[xRoofR + 0.04, H - 0.09, -0.45], [xRoofR + 0.04, H - 0.09, 0.45]] });
    // the shark fin on the roof's rear, in the roof's colour
    K.part('aerial', () => K.deli('antena', () => K.plate([[-1.43, 1.515, 0], [-1.64, 1.505, 0], [-1.63, 1.572, 0], [-1.585, 1.576, 0]], 0.04, ROOF)), { noDent: true });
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
    if (K.hi) hiDetails(K, ROOF, IN, PL, PL2, SEAT2);
  };
  // ---- Visoki (Nastavitve · Detajli avtov; the player's and the showroom's car): the small details, seen from the chase camera and in
  //      the showroom. The shut lines of the bonnet (along the fenders, at the cowl) and of the tailgate (over the plate, by the lamps);
  //      the handles' grips, the fuel flap; the rubber round the windscreen and the hatch's glass, the drip rails over the doors; the wipers'
  //      blades; the indicators beside the head lamps and on the mirrors, the head lamps' reflectors, the tail lamps' reverse and indicator
  //      segments; a mesh over the grille and the intake; both plates framed (a blue strip, dark bars for the characters: no real text);
  //      the exhaust's tip; a rear fog lamp; inside: the rear-view mirror, the sun visors, the rear headrests, the belts, the pedals ----
  def.look.hi = true;
  const N = 2.025, T = -2.025, W = 0.865, xRD = -1.161, hlY = 0.708, hlZ = 0.531, hlW = 0.267, hlH = 0.085, tlY = 0.89, tlZ = 0.515;
  function hiDetails(K, ROOF, IN, PL, PL2, SEAT2) {
    const P = K.paint, GAP = K.shade(P, 0.42), RUB = [0.15, 0.15, 0.16], GRIP = [0.42, 0.42, 0.44], AMB = K.rgb(0xff9a1e), CH = K.chrome;
    const MESH = [0.26, 0.27, 0.29], CHR = [0.16, 0.17, 0.2], BLUE = [0.16, 0.27, 0.62], FRAME = [0.24, 0.24, 0.26];
    // a thin strip lying on the main loft's top through the points [x, z] (its up face; 4 mm over the paint)
    const topStrip = (pts, d, col, o) => { for (let i = 0; i + 1 < pts.length; i++) { const [xa, za] = pts[i], [xb, zb] = pts[i + 1], l = Math.hypot(xb - xa, zb - za) || 1;
      const nx = -(zb - za) / l * d, nz = (xb - xa) / l * d, at = (x, z) => [x, K.topY(x, z) + 0.004, z];
      let q = [at(xa - nx, za - nz), at(xa + nx, za + nz), at(xb + nx, zb + nz), at(xb - nx, zb - nz)];
      const u = [q[1][0] - q[0][0], q[1][2] - q[0][2]], v = [q[2][0] - q[0][0], q[2][2] - q[0][2]]; if (u[1] * v[0] - u[0] * v[1] < 0) q = q.reverse();
      K.face(q, col, o); } };
    // the bonnet's shut lines: along each fender, across at the cowl
    for (const sd of [-1, 1]) topStrip([[0.93, sd * 0.69], [1.4, sd * 0.69], [1.95, sd * 0.665]], 0.0035, GAP);
    topStrip([[0.925, -0.69], [0.925, -0.35], [0.925, 0], [0.925, 0.35], [0.925, 0.69]], 0.0035, GAP);
    // the tailgate's: over the plate's recess, up beside each lamp (the gate's own edge, it goes with it)
    K.rect(T - 0.0045, 0.575, 0, 0.66, 0.007, GAP, { dir: '-x', host: 'trunk' });
    for (const sd of [-1, 1]) K.rect(T - 0.0045, 0.78, sd * 0.33, 0.007, 0.41, GAP, { dir: '-x', host: 'trunk' });
    // the handles' grips out of their recesses (mk's rects), the fuel flap on the right rear quarter
    for (const sd of [-1, 1]) for (const [x, host] of [[xB + 0.24, sd < 0 ? 'doorL' : 'doorR'], [xRD + 0.22, 'body']])
      K.box(x - 0.01, 0.942, sd * (W + 0.016), 0.12, 0.016, 0.014, 0, GRIP, null, false, { host });
    if (!K.deliOn.zamasek) { K.rect(-1.52, 0.9, W + 0.004, 0.15, 0.11, K.shade(P, 0.9), { dir: 'z', host: 'body' });   // (the garage's cap in the flap's place)
    for (const [y, h] of [[0.955, 0.006], [0.845, 0.006]]) K.rect(-1.52, y, W + 0.005, 0.15, h, GAP, { dir: 'z', host: 'body' });
    for (const x of [-1.444, -1.596]) K.rect(x, 0.9, W + 0.005, 0.006, 0.116, GAP, { dir: 'z', host: 'body' }); }
    // the rubber round the windscreen's foot, the hatch's glass's foot; the drip rails along the roof's edges over the doors
    K.bar([xCowl - 0.005, 1.163, -0.64], [xCowl - 0.005, 1.163, 0.64], 0.009, RUB, { n: 4 });
    K.bar([T + 0.065, 1.085, -0.6], [T + 0.065, 1.085, 0.6], 0.009, RUB, { n: 4, part: 'trunk' });
    for (const sd of [-1, 1]) { const z = sd * 0.528, p = (x) => [x, K.topY(x, z) - 0.006, z + sd * 0.006];
      K.bar(p(0.05), p(-0.8), 0.007, RUB, { n: 3 }); K.bar(p(-0.8), p(-1.65), 0.007, RUB, { n: 3 }); }
    // the wipers' blades along their arms (mk's bars), their pivots; the hatch's blade
    for (const z of [-0.36, 0.2]) { K.bar([xCowl - 0.025, 0.998 + 0.022, z - 0.24], [xCowl - 0.074, 0.998 + 0.052, z + 0.27], 0.006, RUB, { n: 3, part: 'wiperFront' });
      K.box(xCowl - 0.02, 1.0, z - 0.26, 0.03, 0.02, 0.03, 0, PL2, null, false, { part: 'wiperFront' }); }
    // the indicators beside the head lamps (their outer quarter), each head lamp's two reflectors; an indicator on each mirror's outer face
    for (const sd of [-1, 1]) { const host = sd < 0 ? 'headL' : 'headR', o = { host };
      if (!K.deliOn.zarometi) { K.rect(N + 0.0105, hlY, sd * (hlZ + hlW * 0.36), hlW * 0.26, hlH * 0.8, AMB, o);   // (the garage's lamps bring their own insides)
      for (const dz of [-0.07, 0.025]) { K.discX(N + 0.0105, hlY, sd * (hlZ + dz), 0.031, 8, [0.78, 0.8, 0.83], 1, o);
        K.discX(N + 0.0115, hlY, sd * (hlZ + dz), 0.013, 6, [0.98, 0.97, 0.92], 1, o); } }
      if (!K.deliOn.zmigavci && !K.deliOn.ogledala) K.rect(0.735, 1.09, sd * 1.0015, 0.09, 0.014, AMB, { dir: sd < 0 ? '-z' : 'z', part: sd < 0 ? 'mirrorL' : 'mirrorR' }); }
    // the tail lamps' segments over their lenses: the reverse light inboard (white), the indicator outboard (amber), a dark rib between
    if (!K.deliOn.zadnje_luci) for (const sd of [-1, 1]) { const host = sd < 0 ? 'tailL' : 'tailR', o = { dir: '-x', host }, xL = T - 0.0575;
      K.rect(xL, tlY - 0.025, sd * (tlZ - 0.12), 0.09, 0.045, [0.93, 0.93, 0.91], o);
      K.rect(xL, tlY - 0.025, sd * (tlZ + 0.12), 0.09, 0.045, AMB, o);
      K.rect(xL - 0.0005, tlY + 0.004, sd * tlZ, 0.34, 0.008, [0.42, 0.06, 0.05], o); }
    // a mesh over the grille (vertical bars across its two slats) and over the lower intake
    if (!K.deliOn.maska) { const gw = 2 * (hlZ - hlW / 2) - 0.06; for (let i = 0; i < 11; i++) K.rect(N + 0.008, hlY, (i - 5) / 5 * (gw / 2 - 0.03), 0.007, 0.06, MESH); }
    K.part('bumperF', () => { const wI = W * 0.55; for (let i = 0; i < 7; i++) K.rect(N + 0.006, 0.41, (i - 3) / 3 * (wI / 2 - 0.03), 0.007, 0.05, MESH); });
    // the plates: a frame round each, a blue strip at its left end (as seen), five dark bars for the characters
    const plate = (x, y, dir, part) => { const s = dir === 'x' ? 1 : -1, o = { dir, part };
      K.rect(x - s * 0.001, y, 0, 0.53, 0.135, FRAME, o);
      K.rect(x + s * 0.0015, y, s * 0.205, 0.04, 0.08, BLUE, o);
      for (let i = 0; i < 5; i++) K.rect(x + s * 0.0015, y, s * (0.12 - i * 0.075), 0.05, 0.045, CHR, o); };
    plate(N + 0.0045, 0.54, 'x', 'bumperF'); plate(T - 0.0065, 0.67, '-x', 'trunk');
    // the exhaust's tip (a bright ring, dark in it), the rear fog lamp on the left of the bumper
    K.part('bumperR', () => { if (!K.deliOn.auspuh) { K.discX(T - 0.012, 0.32, -0.515, 0.037, 10, CH, -1); K.discX(T - 0.013, 0.32, -0.515, 0.025, 8, [0.1, 0.1, 0.11], -1); }
      K.rect(T - 0.005, 0.42, -0.36, 0.09, 0.03, [0.62, 0.06, 0.05], { dir: '-x' }); });
    // ---- inside (Visoki): the rear-view mirror on the screen's top, the sun visors, the rear headrests, the belts, the pedals ----
    const inn = (x) => Object.assign({}, IN, x);
    K.box(0.07, 1.42, 0, 0.03, 0.06, 0.2, 0, PL2, null, false, IN); K.bar([0.08, 1.48, 0], [0.09, 1.52, 0], 0.008, PL, inn({ n: 3 }));
    for (const sd of [-1, 1]) K.plate([[0.08, 1.49, sd * 0.06], [0.08, 1.49, sd * 0.5], [-0.12, 1.5, sd * 0.5], [-0.12, 1.5, sd * 0.06]], 0.015, [0.62, 0.6, 0.56], IN);
    for (const z of [-0.42, 0, 0.42]) K.plate([[xB - 0.85, 1.08, z - 0.1], [xB - 0.85, 1.08, z + 0.1], [xB - 0.87, 1.16, z + 0.09], [xB - 0.87, 1.16, z - 0.09]], 0.06, SEAT2, IN);
    for (const sd of [-1, 1]) K.bar([xB - 0.02, 1.32, sd * 0.78], [xB + 0.02, 0.48, sd * 0.2], 0.012, [0.3, 0.3, 0.32], inn({ n: 3 }));
    for (const dz of [-0.09, 0, 0.09]) K.box(0.62, 0.36, DZ + dz, 0.02, 0.07, 0.05, 0, PL2, null, false, IN);
  }
})();
