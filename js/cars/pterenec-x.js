/* TERENEC (pterenec), the traffic's boxy off-roader: its own shell and details over the shared generator's row (js/cars/promet.js, mk()).
   The generator's nose is a road car's (rounded, falling away); this one's is square: the bonnet flat and wide to the front, the face upright,
   the round lamps and the grille in it, a steel bar for a bumper with tow hooks, fog lamps and a skid plate; at the back tall corner lamps,
   the tailgate hinged at its side with the spare wheel on it, a bar with a hitch; along the sides running boards, mud flaps, flared arches.
   Inside (the inner block: seen only once a part is off, a pane broken) the crash beam on its rails and the radiator behind the nose
   (a head-on hit bares them), the longitudinal engine, the dashboard, the steering wheel, the levers, the door cards. Numbers in metres
   from the row in promet.js (L 4.3, W 1.82, H 1.82). Visual only: phys and the damage
   untouched; in the parts' table only the places and the lost tailgate's thickness (h). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const def = VEHICLE_DEFS.find((d) => d.id === 'pterenec');
  if (!def) return;
  const look = def.look, Bd = look.body, X = def.parts.extra;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  // the row's numbers (promet.js: mk() for this row): half length, the side's half width, the heights, the doors
  const N = Bd.len / 2, T = -N, w = Bd.wid / 2 - 0.02, H = Bd.roofY, clr = 0.32, ybM = 0.39, ybE = 0.42, tk = 0.06, B = 1.14;
  const xCowl = 1.15, xScr = 0.72, xRoofR = T + 0.1, a = def.phys.a, hd = 1.11;
  const [x0, xB] = Bd.door, xRD = -1.179, xRDt = r3(xRD + 0.17);
  // the shell, tail first: a square tail, the tailgate's glass upright, a flat roof, an upright screen, the bonnet flat to a square face
  const secs = [
    [T, w - 0.04, ybE + 0.03, 1.06, w - 0.15, 1.14, 0.02, 'b', tk],
    [T + 0.05, w - 0.02, ybE - 0.01, 1.12, w - 0.17, 1.2, 0.03, 'gr', tk],
    [xRoofR, w - 0.01, ybM, B - 0.02, 0.62, H - 0.1, 0.04, 'r', tk],
    [r3(xRoofR + (xScr - xRoofR) * 0.45), w, ybM, B, 0.62, H - 0.05, 0.05, 'r', tk],
    [xScr, w, ybM, B - 0.02, 0.64, H - 0.07, 0.05, 'gf', tk],
    [xCowl, w + 0.01, ybM + 0.01, 1.06, w - 0.1, hd + 0.01, 0.04, 'b', tk],
    [N - 0.36, w, ybM, 1.05, w - 0.1, hd, 0.03, 'b', tk],
    [N - 0.06, w - 0.01, ybM + 0.01, 1.04, w - 0.11, hd - 0.015, 0.02, 'b', tk],
    [N, w - 0.04, ybE - 0.01, 1.02, w - 0.14, hd - 0.04, 0.01, 'b', tk - 0.01],
  ].map((r) => r.map((v) => (typeof v === 'number' ? r3(v) : v)));
  Bd.secs = secs;
  // the lamps: round ones in the face, tall ones on the tail's corners (the parts' table follows them: the lost lamp's place)
  const hlZ = 0.6, hlY = 0.86, hlR = 0.095, tlZ = 0.74, tlY = 0.9, tlW = 0.13, tlH = 0.3;
  Bd.lamps = [[r3(N + 0.007), hlY, hlZ], [r3(T - 0.007), tlY, tlZ]];
  Bd.bumpY = [0.66, 0.6];
  for (const [k, sd] of [['headL', -1], ['headR', 1]]) Object.assign(X[k], { lz: r3(sd * hlZ / (Bd.wid / 2)), y: hlY });
  for (const [k, sd] of [['tailL', -1], ['tailR', 1]]) Object.assign(X[k], { lz: r3(sd * tlZ / (Bd.wid / 2)), y: tlY });
  X.wiperFront.y = r3(hd + 0.02);
  def.parts.over.hood.y = r3(hd - 0.05);
  def.parts.over.bumperF.y = 0.52; def.parts.over.bumperR.y = 0.5;
  def.parts.over.trunk.y = 1.08;   // (the tailgate with its spare: the lost piece lies where its range is)
  def.parts.over.trunk.h = 0.14;   // (the piece is 0.39 m thick with the spare on it, not a bare lid's 0.07: kit.test.js, at most 3 x h)
  // the roof's footprint, to the screen's top edge and a little down it: the default one (x1 0.97) let the crushed roof's fade (0.6 x its
  // drop, 18 cm) reach the cowl and the wipers; z: the doors' shoulders inside its 10 cm
  Bd.crush = { x0: -2.1, x1: 0.89, z: 0.82 };
  def.expect = { t100: [5.5, 6.46], vmax: [151, 161], latG: [1.9, 2.0], d100: [22.9, 25.3] };   // (measured: 5.98 s, 156 km/h, 1.95 g, 24.1 m)
  def.partNames = { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', wiperFront: 'windscreen wiper' };
  // Normalni: a car's 1400 / 800 (the silhouette: the rack's rails, the spare, the bars); Visoki (the player's / the showroom's): the details
  look.hi = true; look.budgetHi = { outer: 2400, inner: 1200 };
  look.build = function (K) {
    const P = K.paint, BL = K.black, G = K.GLASS, CH = K.chrome, DK = [0.09, 0.09, 0.1], CLAD = [0.13, 0.135, 0.14], LINE = K.shade(P, 0.42);
    const MET = K.rgb(0x8a8f95), SIL = K.rgb(0xb9bec4), RAD = K.rgb(0x34373b), RACK = K.rgb(0x2b2e33), WHITE = K.rgb(0xe8eef2), AMB = K.rgb(0xff9a1e);
    const RED = K.rgb(0xb8221c), CAB = K.rgb(0x4a4c50), CARD = K.rgb(0x5a5d61);
    const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
    const Lf = K.loft(K.secs(secs), (k, e, kind, at) => {
      if (e === 0 || e === 8) return CLAD;
      if (kind === 'gf' && e >= 2 && e <= 6) return G;
      if (kind === 'r' && (e === 2 || e === 6)) return G;
      if (kind === 'gr' && e >= 3 && e <= 5) return G;
      return P;
    }, { caps: { front: { col: P }, rear: { col: P } }, glassBend: [6, 8] });
    const DC = Lf.decal, lineV = (x, y0, y1) => DC.side([[x - 0.006, y0], [x + 0.006, y0], [x + 0.006, y1], [x - 0.006, y1]], LINE, null, 0.008);
    // the pillars: B black, the rear door's end and the D in the paint, the quarter window between them
    DC.band([[xB - 0.1, 0], [xB, 0], [xB, 1], [xB - 0.1, 1]], BL, null, 0.01);
    DC.band([[xRD - 0.06, 0], [xRD + 0.03, 0], [xRDt + 0.03, 1], [xRDt - 0.06, 1]], P, null, 0.01);
    DC.band([[xRoofR - 0.3, 0], [xRoofR + 0.02, 0], [xRoofR + 0.12, 1], [xRoofR - 0.3, 1]], P, null, 0.01);
    // the window frames' black line along the belt; the shoulder's crease
    DC.side([[xRoofR + 0.08, B - 0.035], [xCowl - 0.1, B - 0.035], [xCowl - 0.1, B - 0.015], [xRoofR + 0.08, B - 0.015]], DK, null, 0.006);
    if (K.hi) DC.side([[T + 0.1, B - 0.2], [N - 0.1, B - 0.2], [N - 0.1, B - 0.188], [T + 0.1, B - 0.188]], K.shade(P, 0.72), null, 0.006);
    // the shut lines: the front door's ends, the rear door's end, the rocker
    const ys = clr + 0.16, yt = B - 0.05;
    lineV(x0, ys + 0.12, yt); lineV(xB, ys, yt); lineV(xRD, ys + 0.1, yt);
    DC.side([[x0, ys], [xRD, ys], [xRD, ys + 0.012], [x0, ys + 0.012]], LINE, null, 0.008);
    // the cladding along the sills, the flared arches (black plastic), the running boards, the mud flaps
    DC.side([[XA + 0.03, ybM], [XB - 0.03, ybM], [XB - 0.03, clr + 0.22], [XA + 0.03, clr + 0.22]], CLAD, null, 0.008);
    for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, 0.42, 0.5, sd * (w - 0.05), sd * (w + 0.035), CLAD);
    if (K.hi) for (const sd of [-1, 1]) {
      K.box((XA + XB) / 2, 0.355, sd * (w + 0.06), XB - XA - 0.08, 0.035, 0.15, 0, CLAD, K.shade(CLAD, 1.6));
      for (const A of K.arches) K.rect(r3(A.x - A.half - 0.03), 0.47, sd * (w - 0.1), 0.2, 0.22, BL, { dir: '-x' });
    }
    // the handles, the side repeaters, the fuel flap (Visoki: the handles' recesses, the side markers, the aerial)
    for (const sd of [-1, 1]) {
      const dz = sd < 0 ? '-z' : 'z';
      K.rect(r3(a - 0.1), 0.98, sd * (w + 0.012), 0.07, 0.03, AMB, { dir: dz, host: 'body' });
      if (!K.hi) continue;
      for (const [hx, hp] of [[xB + 0.24, sd < 0 ? 'doorL' : 'doorR'], [xRD + 0.22, 'body']]) {
        K.rect(hx, B - 0.1, sd * (w + 0.004), 0.2, 0.06, DK, { dir: dz, host: hp });
        K.rect(hx, B - 0.1, sd * (w + 0.008), 0.16, 0.03, CLAD, { dir: dz, host: hp }); }
      K.rect(r3(N - 0.12), 0.8, sd * (w + 0.002), 0.06, 0.03, AMB, { dir: dz, host: 'body' });
      K.rect(r3(T + 0.12), 0.8, sd * (w - 0.02), 0.06, 0.03, RED, { dir: dz, host: 'body' });
    }
    if (K.hi) {
      K.rect(-1.62, 0.98, w + 0.01, 0.14, 0.14, K.shade(P, 0.86), { dir: 'z', host: 'body' });
      K.cyl([r3(N - 0.3), hd - 0.01, -(w - 0.04)], [r3(N - 0.3), hd + 0.02, -(w - 0.04)], 0.02, CLAD, { n: 6, host: 'body' });
      K.bar([r3(N - 0.3), hd + 0.02, -(w - 0.04)], [r3(N - 0.36), hd + 0.78, -(w - 0.04)], 0.004, CLAD, { n: 3, host: 'body' });
    }
    // the roof rack: two rails on feet, three bars across
    for (const sd of [-1, 1]) { const z = sd * 0.56;
      K.bar([xRoofR + 0.12, H + 0.05, z], [xScr - 0.12, H + 0.05, z], 0.018, RACK, { n: 4 });
      if (K.hi) for (const x of [xRoofR + 0.14, (xRoofR + xScr) / 2, xScr - 0.14]) K.box(x, H - 0.03, z, 0.07, 0.08, 0.04, 0, RACK); }
    for (const x of [xRoofR + 0.3, (xRoofR + xScr) / 2, xScr - 0.3]) K.bar([x, H + 0.05, -0.56], [x, H + 0.05, 0.56], 0.016, RACK, { n: 4 });
    // the bonnet: two vents (they go with it)
    for (const sd of [-1, 1]) DC.top([[1.55, sd * 0.28], [1.8, sd * 0.28], [1.8, sd * 0.46], [1.55, sd * 0.46]], DK, 0.01);
    // Visoki: the bonnet's shut lines (along the wings, across at the cowl), the vents' slots, the gutters over the doors, the glass' seals
    if (K.hi) {
      const lineT = (x1, z1, x2, z2) => DC.top([[x1, z1], [x2, z2], [x2, z2 + 0.012], [x1, z1 + 0.012]], LINE, 0.008);
      for (const sd of [-1, 1]) { lineT(xCowl + 0.04, sd * (w - 0.13) - 0.006, N - 0.03, sd * (w - 0.13) - 0.006);
        for (let i = 0; i < 4; i++) { const x = 1.58 + i * 0.06; DC.top([[x, sd * 0.3], [x + 0.025, sd * 0.3], [x + 0.025, sd * 0.44], [x, sd * 0.44]], BL, 0.012); } }
      lineT(xCowl + 0.04, -(w - 0.13), xCowl + 0.04, w - 0.13);
      DC.side([[xRoofR + 0.1, B + 0.005], [xCowl - 0.12, B + 0.005], [xCowl - 0.12, B + 0.02], [xRoofR + 0.1, B + 0.02]], DK, null, 0.006);
      for (const sd of [-1, 1]) K.bar([xRoofR + 0.06, H - 0.11, sd * 0.645], [xScr + 0.02, H - 0.11, sd * 0.645], 0.008, CLAD, { n: 3 });
    }
    // the face: the grille between the lamps, the round lamps in black squares, the indicators outside them
    const xN = N + 0.006;
    K.grille(N + 0.004, 0.86, 0, 0.9, 0.24, { slats: K.hi ? 9 : 5, frame: CLAD, frameH: 0.014, box: true });
    if (K.hi) for (let i = -3; i <= 3; i++) K.rect(N + 0.012, 0.86, i * 0.12, 0.012, 0.22, CLAD);   // (the mesh's uprights)
    for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
      K.rect(N + 0.003, hlY, sd * hlZ, 0.25, 0.25, BL, { part: hp });
      K.headLamp(xN, hlY, sd * hlZ, hlR, K.hi ? { ring: CH, host: hp, n: 14, ringW: 0.018, bulge: 0.02 } : { ring: CH, host: hp });
      if (K.hi) { K.cyl([N - 0.02, hlY, sd * hlZ], [N + 0.002, hlY, sd * hlZ], hlR + 0.012, SIL, { n: 10, host: hp });   // (the reflector's bowl)
        K.rect(N + 0.004, hlY, sd * 0.79, 0.09, 0.14, CH, { host: hp }); }
      K.rect(N + 0.005, hlY, sd * 0.79, 0.07, 0.12, AMB, { host: hp }); }
    // the front bumper: a steel bar, its plate, the fog lamps, the tow hooks, the skid plate under the nose
    K.part('bumperF', () => {
      K.box(N - 0.04, 0.42, 0, 0.17, 0.2, 2 * w - 0.02, 0, CLAD, K.shade(CLAD, 1.5));
      K.rect(N + 0.047, 0.52, 0, 0.5, 0.11, K.rgb(0xeef0f2));
      K.rect(N + 0.048, 0.52, 0, 0.47, 0.085, K.rgb(0xf8f9fa));
      for (const sd of [-1, 1]) { K.rect(N + 0.047, 0.52, sd * 0.62, 0.15, 0.09, BL); K.rect(N + 0.049, 0.52, sd * 0.62, 0.11, 0.06, WHITE); }
      if (!K.hi) return;
      for (const sd of [-1, 1]) { K.box(N - 0.2, 0.42, sd * (w - 0.04), 0.18, 0.2, 0.09, 0, CLAD);
        K.rect(N + 0.0485, 0.52, sd * 0.2, 0.014, 0.014, MET);   // (the plate's screws)
        K.bar([N + 0.04, 0.44, sd * 0.42], [N + 0.11, 0.41, sd * 0.42], 0.016, MET, { n: 4 });
        K.bar([N + 0.11, 0.41, sd * 0.42], [N + 0.11, 0.36, sd * 0.42], 0.016, MET, { n: 4 }); }
      K.box(N - 0.18, 0.34, 0, 0.3, 0.035, 1.0, 0, SIL);
    }, { hinge: [[N - 0.05, 0.52, -w + 0.2], [N - 0.05, 0.52, w - 0.2]] });
    // the tail: tall lamps on its corners (each its own part, a piece round the corner), the third brake lamp over the glass
    for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
      K.rect(T - 0.004, tlY, sd * tlZ, tlW + 0.04, tlH + 0.04, BL, { dir: '-x', part: tp });
      K.tailLamp(T - 0.008, tlY, sd * tlZ, tlW, tlH, { host: tp });
      K.rect(T + 0.04, tlY, sd * (w - 0.035), 0.07, tlH, RED, { dir: sd < 0 ? '-z' : 'z', host: tp }); }
    K.rect(T + 0.04, 1.73, 0, 0.32, 0.03, RED, { dir: '-x', part: 'trunk' });
    // the tailgate: the spare wheel on its bracket, the handle, the glass's wiper
    K.tyre(T - 0.17, 0.93, 0, { axis: 'x', face: -1, r: 0.36, part: 'trunk' });
    K.bar([T + 0.04, 1.25, 0.1], [T + 0.065, 1.55, -0.25], 0.01, BL, { n: 4, part: 'trunk' });
    if (K.hi) {   // the spare's bracket, the handle in its recess, the tailgate's shut lines, the wiper's pivot
      K.box(T - 0.03, 0.88, 0, 0.06, 0.1, 0.3, 0, MET, null, false, { part: 'trunk' });
      K.rect(T - 0.004, 1.02, -0.52, 0.18, 0.06, DK, { dir: '-x', part: 'trunk' });
      K.rect(T - 0.006, 1.02, -0.52, 0.14, 0.035, CLAD, { dir: '-x', part: 'trunk' });
      for (const sd of [-1, 1]) K.rect(T - 0.003, 0.83, sd * 0.655, 0.012, 0.62, LINE, { dir: '-x', part: 'trunk' });
      K.rect(T - 0.003, 0.525, 0, 1.31, 0.012, LINE, { dir: '-x', part: 'trunk' });
      K.cyl([T + 0.03, 1.25, 0.1], [T + 0.06, 1.25, 0.1], 0.02, BL, { n: 6, part: 'trunk' });
    }
    // the rear bumper: a steel bar, its plate, the reflectors, the reverse lamps, the hitch, the pipe
    K.part('bumperR', () => {
      K.box(T + 0.05, 0.42, 0, 0.16, 0.18, 2 * w - 0.02, 0, CLAD, K.shade(CLAD, 1.5));
      K.rect(T - 0.034, 0.51, 0, 0.5, 0.11, K.rgb(0xeef0f2), { dir: '-x' });
      K.rect(T - 0.035, 0.51, 0, 0.47, 0.085, K.rgb(0xf8f9fa), { dir: '-x' });
      for (const sd of [-1, 1]) { K.rect(T - 0.034, 0.52, sd * 0.7, 0.14, 0.04, K.rgb(0x9a1a16), { dir: '-x' });
        K.rect(T - 0.034, 0.47, sd * 0.42, 0.08, 0.04, WHITE, { dir: '-x' }); }
      if (K.hi) { K.box(T - 0.07, 0.38, 0, 0.14, 0.05, 0.07, 0, MET);
        K.cyl([T - 0.12, 0.43, 0], [T - 0.12, 0.49, 0], 0.025, CH, { n: 6 });
        for (const sd of [-1, 1]) K.rect(T - 0.0355, 0.51, sd * 0.2, 0.014, 0.014, MET, { dir: '-x' }); }
      K.exhaust(T + 0.02, 0.4, -(w - 0.32), 0.032, 0.12, { dir: -1 });
    }, { hinge: [[T + 0.05, 0.52, -w + 0.2], [T + 0.05, 0.52, w - 0.2]] });
    // the mirrors (big, black), the wipers
    for (const sd of [-1, 1]) K.mirror(r3(xCowl - 0.16), r3(B + 0.05), sd * (w + 0.07), { col: CLAD, h: 0.18, w: 0.14 });
    for (const z of [-0.36, 0.2]) K.bar([xCowl - 0.02, hd + 0.02, z - 0.26], [xCowl - 0.06, hd + 0.05, z + 0.26], 0.01, BL, { n: 4, part: 'wiperFront' });
    if (K.hi) for (const z of [-0.36, 0.2]) K.cyl([xCowl - 0.02, hd - 0.0, z - 0.26], [xCowl - 0.02, hd + 0.03, z - 0.26], 0.018, BL, { n: 6, part: 'wiperFront' });
    K.hinge('hood', [xCowl + 0.02, hd - 0.01, -0.6], [xCowl + 0.02, hd - 0.01, 0.6]);
    K.hinge('trunk', [T + 0.01, 0.5, w - 0.06], [T + 0.01, 1.7, w - 0.06]);   // (the tailgate opens to the side)
    K.hinge('doorL', [x0, 0.45, -w], [x0, B - 0.1, -w]); K.hinge('doorR', [x0, 0.45, w], [x0, B - 0.1, w]);
    // the door cards (the doors' inner blocks: seen once a door hangs or its glass is gone)
    for (const sd of [-1, 1]) { const dz = sd < 0 ? 'z' : '-z';
      K.rect((x0 + xB) / 2, 0.82, sd * (w - 0.07), x0 - xB - 0.12, 0.42, CARD, { dir: dz, part: sd < 0 ? 'doorL' : 'doorR', inner: true });
      K.rect((x0 + xB) / 2 + 0.1, 0.9, sd * (w - 0.08), 0.3, 0.05, CAB, { dir: dz, part: sd < 0 ? 'doorL' : 'doorR', inner: true });
      K.rect((xB + xRD) / 2, 0.82, sd * (w - 0.07), xB - xRD - 0.12, 0.42, CARD, { dir: dz, part: 'body', inner: true }); }
    // inside: the seats, the dashboard, the wheel and its binnacle, the console with the gear and the transfer levers, the cargo floor
    // (the seats as K.seat's, their cushions down to the floor)
    const IN = { inner: true, part: 'body' }, yF = clr + 0.09;
    const seat = (x, y, z, sw, back) => { const x1 = x - 0.2, y1 = y - 0.02, x2 = x1 - Math.sin(0.22) * back, y2 = y1 + Math.cos(0.22) * back, h = sw / 2, c = [0.21, 0.2, 0.19];
      K.box(x, yF + 0.005, z, 0.5, y - yF - 0.005, sw, 0, c, null, true, IN);
      K.plate([[x1, y1, z - h], [x2, y2, z - h + 0.03], [x2, y2, z + h - 0.03], [x1, y1, z + h]], 0.1, c, IN); };
    for (const sd of [-1, 1]) seat(xB + 0.36, clr + 0.32, sd * 0.38, 0.5, 0.72);
    seat(xB - 0.52, clr + 0.3, 0, 1.3, 0.64);
    // the car's underside (seen on its roof): a strip from the tail to the nose between the wheels, wide plates between the axles, behind and
    // before them; the cabin's floor on it; the wall between the engine bay and the cabin (seen without the bonnet), wider over the wheel
    // tubs, and the tunnel over the engine's rear end, which reaches through it under the dashboard. Flat faces, drawn once a part is off
    const UN = [0.11, 0.11, 0.115], zN = r3(K.hw - K.wheels.w / 2 - 0.05), zW = r3(w - 0.06), zO = zW - 0.015, xW = r3(xCowl - 0.03);
    const under = (xa, xb, z, y) => K.face([[xa, y, -z], [xb, y, -z], [xb, y, z], [xa, y, z]], UN, IN);
    const floor = (xa, xb, z, y) => K.face([[xa, y, z], [xb, y, z], [xb, y, -z], [xa, y, -z]], CAB, IN);
    under(T + 0.1, N - 0.1, zN, yF); under(XA + 0.01, XB - 0.01, zW, yF - 0.008);
    under(T + 0.1, K.arches[1].x - K.arches[1].half - 0.01, zO, yF - 0.008); under(K.arches[0].x + K.arches[0].half + 0.01, N - 0.1, zO, yF - 0.008);
    floor(T + 0.1, xW, zN, yF + 0.002); floor(XA + 0.01, XB - 0.01, zW, yF);
    const yT = r3(K.arches[0].y + K.arches[0].r + 0.005), WALL = K.shade(P, 0.45);
    for (const [y0, y1, z] of [[yF, yT, zN], [yT, hd - 0.05, 0.8]]) {
      K.face([[xW, y0, z], [xW, y0, -z], [xW, y1, -z], [xW, y1, z]], WALL, IN);
      K.face([[xW, y0, -z], [xW, y0, z], [xW, y1, z], [xW, y1, -z]], DK, IN); }
    const xE = r3(a - 0.335), zE = 0.29, yE = clr + 0.47;   // (the engine: x from a - 0.325, z to 0.28; the tunnel's top in the dashboard)
    K.face([[xE, yF, -zE], [xE, yF, zE], [xE, yE, zE], [xE, yE, -zE]], CAB, IN);
    K.face([[xE, yF, zE], [xW, yF, zE], [xW, yE, zE], [xE, yE, zE]], CAB, IN); K.face([[xW, yF, -zE], [xE, yF, -zE], [xE, yE, -zE], [xW, yE, -zE]], CAB, IN);
    K.part('body', () => {
      K.box(xCowl - 0.22, clr + 0.46, 0, 0.32, 0.26, 1.62, 0, DK);
      K.box(xCowl - 0.42, 1.01, -0.38, 0.14, 0.07, 0.4, 0, DK);
      const c = [xCowl - 0.5, 0.98, -0.38], ux = 0.42, uy = 0.9, R = 0.19, at = (t) => [c[0] + R * Math.sin(t) * ux, c[1] + R * Math.sin(t) * uy, c[2] + R * Math.cos(t)];
      for (let i = 0; i < 8; i++) K.bar(at(i * Math.PI / 4), at((i + 1) * Math.PI / 4), 0.015, DK, { n: 4 });
      K.bar(at(Math.PI / 2), at(-Math.PI / 2), 0.012, DK, { n: 4 });
      K.bar(c, [c[0] + 0.26, c[1] - 0.1, c[2]], 0.026, DK, { n: 5 });
      K.box(0.3, clr + 0.3, 0, 0.8, 0.22, 0.24, 0, CAB);
      K.bar([0.5, clr + 0.52, -0.04], [0.46, clr + 0.7, -0.04], 0.012, CH, { n: 4 });
      K.bar([0.36, clr + 0.52, 0.05], [0.33, clr + 0.66, 0.05], 0.011, DK, { n: 4 });
      K.box(-1.7, clr + 0.25, 0, 0.8, 0.02, 1.5, 0, CAB);
      // the front end: the crash beam on its rails, the radiator behind the grille, the longitudinal engine
      K.box(N - 0.2, 0.44, 0, 0.09, 0.13, 1.56, 0, MET);
      for (const sd of [-1, 1]) K.box(N - 0.72, 0.42, sd * 0.5, 0.9, 0.12, 0.09, 0, MET);
      K.box(N - 0.33, 0.48, 0, 0.06, 0.46, 1.2, 0, RAD);
    }, { inner: true });
    K.engine(a + 0.05, clr + 0.16, 0, { l: 0.75, w: 0.56, h: 0.5 });
  };
})();
