/* OBLI (pobli), the traffic's small rounded hatch: its own build over the shared generator's def (js/cars/promet.js, mk()). The shared
   rows give a squared nose and a short hatch: here its own sections (a long nose rounding down in plan and profile, a strongly raked
   tailgate) and its own details — the almond head lamps lying on the nose's corners with their day-light strips, the slot grille, the
   bumper's intakes with the fog lamps, the tail lamps with their reverse and indicator segments, the third brake lamp, the rear wiper,
   the fuel flap, the aerial; inside (the inner block: seen only once a part hangs or is off, a pane broken) the front's structure behind
   the bumper (the crash bar on the rails, the radiator, its support panel, the aprons: a front hit bares no hollow nose), the bay round
   the three-cylinder (battery, air box, strut tops, reservoir), the cabin (the dashboard, the wheel, the console, the seats, the door
   cards, the pedals). The parts table, the physics and the thresholds are the shared row's: visual only. Numbers in metres. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const def = VEHICLE_DEFS.find((d) => d.id === 'pobli');
  if (!def) return;
  const look = def.look, Bd = look.body;
  // the row's numbers (promet.js: L 3.95, W 1.74, H 1.44, rw 0.33, clr 0.2, B 0.95, hoodH 0.93, noseH 0.74, tailH 0.92)
  const N = Bd.len / 2, T = -N, H = Bd.roofY, w = Bd.wid / 2 - 0.02, wt = w - 0.33, clr = 0.2, rw = 0.33, B = 0.95, tailH = 0.92, hd = 0.93;
  const ybM = clr + 0.07, ybE = clr + 0.1, tk = 0.09, a = def.phys.a;
  const xCowl = N - 1.0, xScr = xCowl - 0.85, xRoofR = -1.47, xm1 = xRoofR + (xScr - xRoofR) * 0.45;
  const [x0, xB] = Bd.door, xRD = -1.211, xRDt = xRD + 0.17;
  const hlY = Bd.lamps[0][1], hlZ = Bd.lamps[0][2], tlY = Bd.lamps[1][1], tlZ = Bd.lamps[1][2];
  // the sections, tail first: the tailgate's glass from just over the tail to the roof's end (raked, its piece still lying flat when off), the nose narrowing and
  // falling over its last half metre (its corners round), its crown flattening to the lamps' line
  const secs = [
    [T, w - 0.09, ybE + 0.03, 0.8, w - 0.23, 0.9, 0.02, 'b', tk],
    [T + 0.05, w - 0.035, ybE - 0.01, 0.88, w - 0.22, 0.97, 0.03, 'gr', tk],
    [xRoofR, w - 0.01, ybM, B - 0.02, wt, H - 0.1, 0.04, 'r', tk],
    [xm1, w, ybM, B, wt, H - 0.05, 0.05, 'r', tk],
    [xScr, w, ybM, B - 0.02, wt + 0.02, H - 0.07, 0.05, 'gf', tk],
    [xCowl, w + 0.01, ybM + 0.01, B - 0.08, w - 0.14, hd + 0.03, 0.05, 'b', tk],
    [1.35, w + 0.005, ybM, 0.86, w - 0.15, 0.925, 0.06, 'b', tk],
    [1.62, w - 0.01, ybM, 0.83, w - 0.18, 0.89, 0.06, 'b', tk],
    [1.8, w - 0.045, ybM, 0.79, w - 0.23, 0.845, 0.05, 'b', tk - 0.01],
    [1.9, w - 0.09, ybM + 0.01, 0.75, w - 0.29, 0.8, 0.04, 'b', tk - 0.02],
    [1.952, w - 0.145, ybE - 0.01, 0.715, w - 0.35, 0.762, 0.03, 'b', tk - 0.025],
    [N, w - 0.21, ybE + 0.01, 0.69, w - 0.4, 0.725, 0.02, 'b', tk - 0.03],
  ];
  Bd.secs = secs;
  Bd.bumpY = [0.46, Bd.bumpY[1]];
  // Normalni (the traffic, a phone) in a car's 1400 / 800; Visoki (the showroom, the player on a computer: K.hi) adds the small details
  // (the shut lines, the seals, the lamps' insides, the grille's mesh, the plate's frame, the cabin's dials and the bay's boxes) in the
  // big vehicles' 2400 / 1200, the tyres rounder
  look.hi = true;
  look.wheels.segHi = 32;
  look.build = function (K) {
    const P = K.paint, BL = K.black, G = K.GLASS, CH = K.chrome, DK = [0.09, 0.09, 0.1], CLAD = [0.13, 0.135, 0.14], LINE = K.shade(P, 0.42);
    const RED = K.rgb(0xb8221c), AMB = K.rgb(0xff9a1e), WH = K.rgb(0xf8f9fa), LENS = K.rgb(0xe8eef2), MET = K.rgb(0x8a8f95);
    const fz = (sd) => (sd < 0 ? '-z' : 'z');
    // the garage's parts (def.mounts: the shared row's, its numbers for this body in promet.js, dObli): F[id] the option fitted (the
    // stock piece left out, the part drawn in its place below: E), nothing fitted: the car as ever
    const DM = !!def.mounts, F = DM ? K.fitted || {} : {}, fit = K.deliOn = {};
    const E = (id, part) => { if (!DM) return 0; const f = () => { fit[id] = K.deli(id, () => {}); }; if (part && F[id]) K.part(part, f); else f(); return fit[id]; };
    const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
    const Lf = K.loft(K.secs(secs), (k, e, kind, at) => {
      if (e === 0 || e === 8) return at.arch ? CLAD : (at.x > XA && at.x < XB ? K.shade(P, 0.7) : K.shade(P, 0.55));
      if (kind === 'gf' && e >= 2 && e <= 6) return G;
      if (kind === 'r' && (e === 2 || e === 6)) return G;
      if (kind === 'gr' && e >= 3 && e <= 5) return G;
      return P;
    }, { caps: { front: { col: P }, rear: { col: P } }, glassBend: [8, 10] });
    const DC = Lf.decal, lineV = (x, y0, y1) => DC.side([[x - 0.006, y0], [x + 0.006, y0], [x + 0.006, y1], [x - 0.006, y1]], LINE, null, 0.008);
    // ---- the flanks: the B pillar black, the C pillar (the rear door's end to the tail) in the paint, the character line, the belt's
    //      black frame, the shut lines, the skirt; the handles, the repeaters; the fuel flap on the right rear quarter ----
    DC.band([[xB - 0.1, 0], [xB, 0], [xB, 1], [xB - 0.1, 1]], BL, null, 0.01);
    DC.band([[xRoofR - 0.5, 0], [xRD + 0.03, 0], [xRDt + 0.03, 1], [xRoofR - 0.5, 1]], P, null, 0.01);
    DC.side([[T + 0.25, B - 0.17], [N - 0.45, B - 0.16], [N - 0.45, B - 0.15], [T + 0.25, B - 0.16]], K.shade(P, 0.78), null, 0.006);
    DC.side([[xRD + 0.03, B - 0.035], [xCowl - 0.1, B - 0.035], [xCowl - 0.1, B - 0.015], [xRD + 0.03, B - 0.015]], DK, null, 0.006);
    const ys = clr + 0.16, yt = B - 0.05;
    lineV(x0, ys + 0.12, yt); lineV(xB, ys, yt); lineV(xRD, ys + 0.1, yt);
    DC.side([[x0, ys], [xRD, ys], [xRD, ys + 0.012], [x0, ys + 0.012]], LINE, null, 0.008);
    DC.side([[XA + 0.03, ybM], [XB - 0.03, ybM], [XB - 0.03, ybM + 0.06], [XA + 0.03, ybM + 0.06]], K.shade(P, 0.6), null, 0.006);
    if (!F.zamasek) DC.side([[-1.66, 0.71], [-1.54, 0.71], [-1.54, 0.8], [-1.66, 0.8]], K.shade(P, 0.86), [1], 0.007);
    if (!F.zamasek) DC.side([[-1.665, 0.705], [-1.535, 0.705], [-1.535, 0.71], [-1.665, 0.71]], LINE, [1], 0.008);
    for (const sd of [-1, 1]) {
      const hc = K.shade(P, 0.82);
      if (!F.vrata) K.rect(xB + 0.24, B - 0.1, sd * (w + 0.008), 0.16, 0.03, hc, { dir: fz(sd), host: sd < 0 ? 'doorL' : 'doorR' });
      K.rect(xRD + 0.22, B - 0.1, sd * (w + 0.008), 0.16, 0.03, hc, { dir: fz(sd), host: 'body' });
      if (!F.zmigavci) K.rect(a - 0.32, 2 * rw + 0.06, sd * (w + 0.012), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' });
    }
    // ---- the nose: the almond head lamps lying on its corners (each its own part: surround, lens, day-light strip leave together),
    //      their dark sockets in the body (seen once a lamp is knocked out), the slot grille between them, a slim lip over it ----
    const LX = N + 0.004, LZ = hlZ - 0.02, LY = hlY + 0.008;
    const almond = [[-0.12, -0.026], [0.05, -0.042], [0.125, -0.022], [0.13, 0.026], [0.07, 0.045], [-0.115, 0.03]];
    for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
      K.rect(N + 0.001, LY, sd * LZ, 0.23, 0.07, [0.05, 0.05, 0.055], { part: 'body' });
      if (F.zarometi) continue;
      K.headLamp(LX, LY, sd * LZ, 0.06, { pts: almond, ring: BL, ringW: 0.014, ringD: 0.02, d: 0.024, bulge: 0.008, lean: 0.35, host: hp });
      K.rect(LX + 0.006, LY - 0.03, sd * (LZ + 0.035), 0.12, 0.012, K.lampHead, { host: hp });
    }
    if (!F.maska) K.box(N + 0.007, hlY - 0.013, 0, 0.022, 0.034, 2 * (LZ - 0.14), 0, BL);   // (a thin block, not a flat strip: it joins the lamps across the nose for the low tier's shadow hull)
    if (!F.maska) K.rect(N + 0.003, hlY + 0.028, 0, 2 * (LZ - 0.14), 0.008, K.shade(P, 0.72));
    // ---- the front bumper: the centre intake, the side intakes with the fog lamps, the plate (blank), the black lip, the tow eye's cap ----
    K.part('bumperF', () => {
      const yI = ybE + 0.08;
      K.grille(N + 0.002, yI - 0.01, 0, w * 0.7, 0.07, { slats: 1 });
      for (const sd of [-1, 1]) { const z = sd * (w - 0.24);
        K.grille(N + 0.002, yI + 0.02, z, 0.22, 0.12, { slats: 2, frame: BL, frameH: 0.01 });
        K.rect(N + 0.006, yI + 0.02, z + sd * 0.02, 0.08, 0.05, BL); K.rect(N + 0.008, yI + 0.02, z + sd * 0.02, 0.06, 0.034, LENS); }
      K.rect(N + 0.004, yI + 0.12, 0, 0.5, 0.11, K.rgb(0xeef0f2));
      K.rect(N + 0.005, yI + 0.12, 0, 0.47, 0.085, WH);
      if (!F.spojler_spredaj) K.box(N - 0.07, ybE - 0.045, 0, 0.12, 0.04, w * 1.45, 0, CLAD);
      K.rect(N + 0.003, yI + 0.06, w - 0.42, 0.04, 0.03, K.shade(P, 0.7));
    }, { hinge: [[N - 0.05, ybE + 0.1, -w + 0.2], [N - 0.05, ybE + 0.1, w - 0.2]] });
    // ---- the tail: the lamps on its corners (each its own part) with a piece round each corner, the reverse and the indicator's
    //      segments in them; the plate on the tailgate with the handle's bar over it; the third brake lamp under the spoiler ----
    for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
      K.rect(T - 0.004, tlY, sd * tlZ, 0.38, 0.155, BL, { dir: '-x', part: tp });
      if (F.zadnje_luci) continue;
      K.tailLamp(T + 0.004, tlY, sd * tlZ, 0.34, 0.12, { host: tp, d: 0.014 });
      K.rect(T - 0.012, tlY - 0.032, sd * (tlZ - 0.1), 0.11, 0.035, LENS, { dir: '-x', host: tp });
      K.rect(T - 0.012, tlY + 0.036, sd * (tlZ + 0.09), 0.13, 0.026, AMB, { dir: '-x', host: tp });
      K.rect(T + 0.13, tlY, sd * (w - 0.04), 0.14, 0.12, RED, { dir: fz(sd), host: tp });
    }
    K.rect(T - 0.006, (ybE + tailH) / 2, 0, 0.5, 0.11, WH, { dir: '-x', part: 'trunk' });
    K.rect(T - 0.007, (ybE + tailH) / 2 + 0.095, 0, 0.36, 0.03, K.shade(P, 0.55), { dir: '-x', part: 'trunk' });
    // ---- the rear bumper: the dark valance, the reflectors, the pipe ----
    K.part('bumperR', () => {
      if (!F.spojler_zadaj) K.box(T + 0.05, ybE - 0.04, 0, 0.12, 0.09, w * 1.6, 0, DK);
      for (const sd of [-1, 1]) K.rect(T - 0.004, ybE + 0.08, sd * (w - 0.2), 0.12, 0.025, K.rgb(0x9a1a16), { dir: '-x' });
      if (!F.auspuh) K.exhaust(T - 0.01, ybE - 0.02, -(w - 0.35), 0.03, 0.12, { dir: -1 });
    }, { hinge: [[T + 0.05, ybE + 0.1, -w + 0.2], [T + 0.05, ybE + 0.1, w - 0.2]] });
    // ---- the tailgate: its wiper on the raked glass, the roof spoiler over it, the third brake lamp in the spoiler's trailing face ----
    { const g0 = [T + 0.05, 0.97], g1 = [xRoofR, H - 0.1], at = (f) => [g0[0] + (g1[0] - g0[0]) * f, g0[1] + (g1[1] - g0[1]) * f + 0.015];
      const p0 = at(0.1), p1 = at(0.6); K.bar([p0[0], p0[1], 0], F.zaluzije ? [p0[0] - 0.004, p0[1] - 0.02, -0.34] : [p1[0], p1[1], -0.34], 0.01, BL, { n: 4, part: 'trunk' });   // (with the garage's slats over the glass the wiper parked along its foot)
      K.box(p0[0], p0[1] - 0.02, 0, 0.04, 0.03, 0.03, 0, BL, null, true, { part: 'trunk' }); }
    if (!F.krilo) K.wingPlank(xRoofR + 0.06, H - 0.08, xRoofR - 0.2, H - 0.135, 0.03, -(wt - 0.04), wt - 0.04, P, { part: 'trunk' });
    if (!F.krilo) K.rect(xRoofR - 0.205, H - 0.152, 0, 0.3, 0.018, RED, { dir: '-x', part: 'trunk' });
    // ---- the mirrors, the wipers with their jets, the aerial at the roof's end ----
    if (!F.ogledala) for (const sd of [-1, 1]) K.mirror(xCowl - 0.14, B + 0.03, sd * (w + 0.06), { col: P });
    for (const z of [-0.36, 0.2]) K.bar([xCowl - 0.02, hd + 0.02, z - 0.26], [xCowl - 0.07, hd + 0.05, z + 0.26], 0.01, BL, { n: 4, part: 'wiperFront' });
    for (const sd of [-1, 1]) K.box(xCowl + 0.12, K.topY(xCowl + 0.12, sd * 0.25) - 0.005, sd * 0.25, 0.03, 0.015, 0.02, 0, BL, null, true, { part: 'hood' });
    if (!F.antena) K.bar([xRoofR + 0.14, K.topY(xRoofR + 0.14, 0) - 0.005, 0], [xRoofR - 0.08, K.topY(xRoofR + 0.14, 0) + 0.2, 0], 0.004, BL, { n: 3 });
    if (K.hi) {
      // ---- Visoki, outside: the bonnet's shut lines (its sides and its back edge), the screen's rubber at the cowl, the belt's lip; the
      //      handles' recesses and the lock; the head lamps' projectors and indicators, the tail lamps' rings and dividers; the grilles'
      //      mesh; the plates' frames with their screws; the mirrors' indicators; the wipers' blades and pivots; the aerial's base ----
      const SL = K.shade(P, 0.35), SEAL = [0.2, 0.2, 0.21], MESH = [0.24, 0.24, 0.26], FR = [0.32, 0.33, 0.35];
      for (const sd of [-1, 1]) { const z = sd * (w - 0.2);
        DC.top([[xCowl + 0.04, z - 0.005], [N - 0.16, z - 0.005], [N - 0.16, z + 0.005], [xCowl + 0.04, z + 0.005]], SL, 0.004); }
      DC.top([[xCowl + 0.035, -(w - 0.2)], [xCowl + 0.045, -(w - 0.2)], [xCowl + 0.045, w - 0.2], [xCowl + 0.035, w - 0.2]], SL, 0.004);
      DC.top([[xCowl - 0.005, -(w - 0.16)], [xCowl - 0.035, -(w - 0.16)], [xCowl - 0.035, w - 0.16], [xCowl - 0.005, w - 0.16]], SEAL, 0.004);
      DC.side([[xRD + 0.03, B - 0.015], [xCowl - 0.1, B - 0.015], [xCowl - 0.1, B - 0.008], [xRD + 0.03, B - 0.008]], FR, null, 0.007);
      for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR';
        for (const [x, host] of [[xB + 0.24, sd < 0 ? 'doorL' : 'doorR'], [xRD + 0.22, 'body']]) { if (F.vrata && host !== 'body') continue;
          K.rect(x, B - 0.1, sd * (w + 0.005), 0.19, 0.05, SEAL, { dir: fz(sd), host });
          K.rect(x - 0.06, B - 0.1, sd * (w + 0.011), 0.018, 0.018, FR, { dir: fz(sd), host }); }
        if (!F.zarometi) K.discX(LX + 0.017, LY + 0.004, sd * (LZ - 0.05), 0.03, 10, K.chrome, 1, { host: hp });
        if (!F.zarometi) K.discX(LX + 0.019, LY + 0.004, sd * (LZ - 0.05), 0.021, 10, LENS, 1, { host: hp });
        if (!F.zarometi) K.rect(LX + 0.014, LY + 0.006, sd * (LZ + 0.085), 0.05, 0.028, AMB, { host: hp });
        if (!F.zadnje_luci) for (const dz of [-0.06, 0.06]) K.discX(T - 0.012, tlY + 0.012, sd * (tlZ + dz), 0.03, 10, K.rgb(0xe0453a), -1, { host: tp });
        if (!F.zadnje_luci) K.rect(T - 0.0115, tlY - 0.012, sd * tlZ, 0.3, 0.006, K.rgb(0x7a1612), { dir: '-x', host: tp });
        if (!F.ogledala) K.rect(xCowl - 0.14 + 0.058, B + 0.012, sd * (w + 0.1), 0.05, 0.012, AMB, { part: sd < 0 ? 'mirrorL' : 'mirrorR' });
      }
      if (!F.maska) for (let i = -4; i <= 4; i++) K.rect(N + 0.0035, hlY + 0.004, i * 0.06, 0.008, 0.03, MESH);
      K.rect(N + 0.003, (ybE + 0.08) + 0.12, 0, 0.53, 0.125, FR, { part: 'bumperF' });
      K.rect(N + 0.006, (ybE + 0.08) + 0.12, -0.21, 0.04, 0.085, K.rgb(0x2a5bd0), { part: 'bumperF' });
      for (const dz of [-0.17, 0.17]) K.rect(N + 0.006, (ybE + 0.08) + 0.12, dz, 0.012, 0.012, FR, { part: 'bumperF' });
      for (let i = -6; i <= 6; i++) K.rect(N + 0.004, ybE + 0.07, i * 0.065, 0.008, 0.055, MESH, { part: 'bumperF' });
      K.rect(T - 0.003, (ybE + tailH) / 2, 0, 0.53, 0.125, FR, { dir: '-x', part: 'trunk' });
      K.rect(T - 0.008, (ybE + tailH) / 2, 0.21, 0.04, 0.085, K.rgb(0x2a5bd0), { dir: '-x', part: 'trunk' });
      for (const sd of [-1, 1]) K.rect(T - 0.006, (ybE + tailH) / 2 + 0.03, sd * (tlZ - 0.22), 0.008, 0.3, SL, { dir: '-x', part: 'trunk' });
      for (const z of [-0.36, 0.2]) {
        K.bar([xCowl - 0.025, hd + 0.035, z - 0.25], [xCowl - 0.075, hd + 0.065, z + 0.25], 0.006, SEAL, { n: 3, part: 'wiperFront' });
        K.box(xCowl - 0.02, hd + 0.01, z - 0.26, 0.035, 0.02, 0.035, 0, BL, null, true, { part: 'wiperFront' }); }
      if (!F.antena) K.box(xRoofR + 0.14, K.topY(xRoofR + 0.14, 0) - 0.01, 0, 0.06, 0.02, 0.03, 0, BL, null, true);
    }
    // the garage's parts in their places (each in the part that breaks off with it)
    if (DM) { for (const id of ['vrata', 'zmigavci', 'zarometi', 'zadnje_luci', 'spojler_spredaj', 'spojler_strani', 'spojler_zadaj', 'auspuh', 'ogledala']) E(id);
      E('maska', 'body'); E('zaluzije', 'trunk'); E('krilo', 'trunk'); K.part('hood', () => E('hauba')); K.part('trunk', () => E('prtljaznik'));
      K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena', 'zamasek']) E(id); });
      for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'akumulator', 'filter_zraka', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) E(id); }
    K.hinge('hood', [xCowl + 0.02, hd - 0.01, -0.6], [xCowl + 0.02, hd - 0.01, 0.6]);
    K.hinge('trunk', [xRoofR, H - 0.1, -0.6], [xRoofR, H - 0.1, 0.6]);
    K.hinge('doorL', [x0, 0.4, -w], [x0, B - 0.1, -w]); K.hinge('doorR', [x0, 0.4, w], [x0, B - 0.1, w]);
    // ---- inside (the inner block of the body) ----
    const IN = { inner: true, part: 'body' }, inn = (x) => Object.assign({ n: 4 }, IN, x), od = (d) => Object.assign({ dir: d }, IN);
    const PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.26, 0.26, 0.27], ST = [0.15, 0.15, 0.16], BLK = [0.04, 0.04, 0.045];
    // the front's structure behind the bumper: the crash bar on the rails' ends, the cross member under it, the radiator (its fins
    // across) on its support panel with the posts by the lamps, the inner aprons closing the arches' fronts; the tail's panel and bar
    K.box(N - 0.13, ybE + 0.02, 0, 0.07, 0.11, 1.32, 0, MET, null, true, IN);
    for (const sd of [-1, 1]) {
      K.box(N - 0.42, ybE + 0.0, sd * 0.56, 0.52, 0.13, 0.08, 0, ST, null, true, IN);
      K.rect(N - 0.3, 0.5, sd * 0.69, 0.4, 0.34, K.shade(P, 0.55), od(fz(-sd)));
      K.rect(N - 0.255, 0.53, sd * 0.5, 0.07, 0.36, K.shade(P, 0.62), od('x'));
    }
    K.rect(N - 0.3, 0.52, 0, 1.06, 0.4, K.shade(P, 0.5), od('x'));
    K.box(N - 0.26, ybE + 0.05, 0, 0.05, 0.36, 0.86, 0, [0.42, 0.44, 0.47], null, true, IN);
    if (K.hi) for (const y of [0.42, 0.5, 0.58]) K.rect(N - 0.234, y, 0, 0.82, 0.014, [0.12, 0.12, 0.13], od('x'));
    K.box(N - 0.25, 0.71, 0, 0.12, 0.06, 1.1, 0, K.shade(P, 0.6), null, true, IN);
    if (K.hi) { K.rect(T + 0.13, 0.55, 0, 1.3, 0.34, K.shade(P, 0.55), od('-x')); K.box(T + 0.1, ybE + 0.02, 0, 0.06, 0.1, 1.3, 0, MET, null, true, IN); }
    // the bay: the three-cylinder across it, its cam cover, the battery, the air box, the strut tops, the washer's reservoir
    K.engine(a + 0.3, clr + 0.18, 0, { l: 0.46, w: 0.58, h: 0.42 });
    if (K.hi) {   // (Visoki: the bay's boxes)
      K.box(a + 0.3, clr + 0.6, 0, 0.26, 0.05, 0.46, 0, [0.62, 0.63, 0.66], null, true, IN);
      if (!F.akumulator) K.box(a + 0.08, 0.5, -0.5, 0.2, 0.18, 0.15, 0, BLK, [0.17, 0.17, 0.19], true, IN);
      if (!F.filter_zraka) K.box(a + 0.1, 0.62, 0.45, 0.3, 0.12, 0.2, 0, PL, PL2, true, IN);
      for (const sd of [-1, 1]) K.box(a - 0.02, 0.56, sd * 0.6, 0.12, 0.26, 0.12, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, IN);
      K.box(N - 0.38, 0.52, 0.6, 0.1, 0.14, 0.08, 0, [0.85, 0.88, 0.9], [0.2, 0.45, 0.75], true, IN);
    }
    // the underside (seen on its roof: a strip from the tail to the nose between the wheels, wide plates between the axles
    // and at both ends; above the sills' lower edge) and the wall between the bay and the cabin (seen without the bonnet: at the cowl, between the wheel tubs, wider over them)
    const yF = clr + 0.09, UN = [0.11, 0.11, 0.115], zN = K.hw - K.wheels.w / 2 - 0.055, zW = w - 0.055;
    const under = (xa, xb, z, y) => K.face([[xa, y, -z], [xb, y, -z], [xb, y, z], [xa, y, z]], UN, IN);
    under(T + 0.1, N - 0.1, zN, yF); under(XA + 0.01, XB - 0.01, zW, yF - 0.008);
    under(T + 0.06, K.arches[1].x - K.arches[1].half - 0.01, w - 0.1, yF + 0.03);
    { const y = yF + 0.03, xA = K.arches[0].x + K.arches[0].half + 0.01, z0 = w - 0.07, z1 = w - 0.13, z2 = w - 0.27;   // (the nose's plan)
      K.face([[xA, y, -z0], [N - 0.13, y, -z1], [N - 0.03, y, -z2], [N - 0.03, y, z2], [N - 0.13, y, z1], [xA, y, z0]], UN, IN); }
    const xW = xCowl - 0.02, yW = hd - 0.05, yT = K.arches[0].y + K.arches[0].r + 0.01, zT = w - 0.17;
    K.face([[xW, yF, zN], [xW, yF, -zN], [xW, yT, -zN], [xW, yW, -zT], [xW, yW, zT], [xW, yT, zN]], K.shade(P, 0.45), IN);
    K.face([[xW, yF, -zN], [xW, yF, zN], [xW, yW, zN], [xW, yW, -zN]], DK, IN);
    // the cabin: the carpet and tunnel, the dashboard (its face falling to the knees), the binnacle with two dials, the vents, the
    // radio's lit display, the wheel (a rim of eight bars, two spokes, the hub, the column), the console with the lever and the hand
    // brake, the seats, the pedals; the door cards go with their doors
    K.face([[-1.25, clr + 0.02, 0.66], [0.75, clr + 0.02, 0.66], [0.75, clr + 0.02, -0.66], [-1.25, clr + 0.02, -0.66]], [0.075, 0.075, 0.08], IN);
    if (K.hi) K.box(0.15, clr + 0.02, 0, 0.9, 0.1, 0.24, 0, PL, PL, true, IN);
    const prof = (z) => [[xCowl - 0.03, 0.9], [0.65, 0.86], [0.55, 0.83], [0.5, 0.74], [0.53, 0.6], [0.7, 0.56], [0.88, 0.62]].map(([x, y]) => [x, y, z]);
    K.skin([-0.68, 0.68].map(prof), (k, e) => (e === 2 || e === 3 ? PL2 : PL), PL, PL, IN);
    const DZ = -0.37, BK = [-1, 0, 0];
    K.box(0.59, 0.82, DZ, 0.14, 0.07, 0.3, 0, PL, PL, true, IN);
    if (K.hi) {   // (Visoki: the dials, the vents, the radio)
      for (const dz of [-0.06, 0.06]) { K.discX(0.515, 0.795, DZ + dz, 0.046, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.513, 0.795, DZ + dz, 0.04, 8, BLK, -1, IN); }
      for (const dz of [-0.07, 0.07]) K.rect(0.505, 0.77, dz, 0.1, 0.045, BLK, od('-x'));
      K.rect(0.51, 0.68, 0, 0.18, 0.05, BLK, od('-x')); K.rect(0.508, 0.68, -0.02, 0.1, 0.02, [0.95, 0.55, 0.12], od('-x'));
      for (const sd of [-1, 1]) K.discX(0.52, 0.77, sd * 0.58, 0.035, 6, PL3, -1, IN);
    }
    { const C = [0.4, 0.9, DZ], ax = [0.6, -0.8], R = 0.17, e2 = [-ax[1], ax[0]];
      const at = (t, q, d) => [C[0] + Math.sin(t) * e2[0] * q + ax[0] * d, C[1] + Math.sin(t) * e2[1] * q + ax[1] * d, C[2] + Math.cos(t) * q];
      const nr = K.hi ? 8 : 6; for (let i = 0; i < nr; i++) K.bar(at(i * 2 * Math.PI / nr, R, 0), at((i + 1) * 2 * Math.PI / nr, R, 0), 0.016, [0.05, 0.05, 0.055], inn({ n: K.hi ? 4 : 3 }));
      for (const t of [Math.PI / 2, -Math.PI / 2]) K.bar(at(t, 0.04, 0), at(t, R, 0), 0.011, PL2, inn({ n: 3 }));
      K.cyl(at(0, 0, -0.01), at(0, 0, 0.025), 0.045, PL, inn({ n: K.hi ? 6 : 4, capB: PL3 }));
      K.cyl(at(0, 0, 0.025), [0.56, 0.79, DZ], 0.026, PL, inn({ n: K.hi ? 5 : 3 })); }
    K.box(0.28, clr + 0.12, 0, 0.36, 0.16, 0.2, 0, PL2, PL, true, IN);
    if (K.hi) {   // (Visoki: the lever, the hand brake)
      K.bar([0.3, clr + 0.28, 0], [0.27, clr + 0.44, 0], 0.008, [0.5, 0.5, 0.52], inn());
      K.box(0.268, clr + 0.43, 0, 0.04, 0.04, 0.04, 0, BLK, PL3, true, IN);
      K.bar([0.05, clr + 0.2, 0], [-0.18, clr + 0.27, 0], 0.013, PL3, inn());
    }
    for (const sd of [-1, 1]) K.seat(xB + 0.32, clr + 0.3, sd * 0.37, { w: 0.5, back: 0.7 });
    if (K.hi) K.seat(xB - 0.5, clr + 0.27, 0, { w: 1.25, back: 0.6 });   // (the bench: Visoki; Normalni's back is the carpet's)
    if (K.hi) for (const dz of [-0.1, 0, 0.1]) K.face([[0.7, 0.3, DZ + dz - 0.03], [0.7, 0.3, DZ + dz + 0.03], [0.72, 0.38, DZ + dz + 0.03], [0.72, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], IN);
    for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * (w - 0.06), oo = { inner: true, host }, dir = fz(-sd);
      K.rect((x0 + xB) / 2, 0.66, z, x0 - xB - 0.1, 0.3, PL, Object.assign({ dir }, oo));
      if (!K.hi) continue;   // (Visoki: the card's trim, its pocket, the handle)
      K.rect((x0 + xB) / 2 - 0.05, 0.7, z - sd * 0.002, x0 - xB - 0.35, 0.12, PL3, Object.assign({ dir }, oo));
      K.box((x0 + xB) / 2 - 0.05, 0.58, z - sd * 0.03, 0.46, 0.05, 0.06, 0, PL2, PL2, true, oo);
      K.rect(x0 - 0.15, 0.76, z - sd * 0.003, 0.08, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo)); }
  };
})();
