/* ENOPROSTOREC (pdruzinski, js/cars/promet.js's list C): the race cars' detail on top of the shared generator's look (its build first,
   then this; nothing of mk() changed). Outside: the mirrors' glass that cracks, the A-pillars and the front quarter windows' posts, the
   rubbing strips, the fuel flap, the third brake lamp, the aerial. Inside (the inner block: seen once a part is off or a pane broken): the
   dashboard with its dials, the wheel, the third row, the doors' cards, the pillars' posts; behind the front bumper the radiator's support,
   the radiator, the crash bar, the aprons (no hollow nose after a head-on crash); behind the rear bumper the rear panel and its bar.
   Both levels: the bonnet's and tailgate's shut lines, the door glass's seal, the grille's mesh, the lamps' insides (reflectors, amber,
   reverse), the plates' frames. Visoki only (look.hi; the budget 2400 / 1200): the wipers' blades and jets, the lower intake's mesh, the
   plates' screws, the mirrors' indicators, the locks, the rear wiper, the rear fog lamp; inside the console, the levers, the pedals, the
   rear-view mirror, the visors, the belts. The wheels' nuts are the garage's part (matice), not here.
   Every place from the def's own numbers (its sections, door, lamps): a change of the row in list C moves these with it. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const d = VEHICLE_DEFS.find(v => v.id === 'pdruzinski');
  if (!d) return;
  const base = d.look.build, BD = d.look.body, S = BD.secs;
  const g = S.findIndex(r => r[7] === 'gf'), rr = S.find(r => r[7] === 'r');
  const N = BD.len / 2, T = -N, H = BD.roofY, w = S[g][1], wt = S[g - 1][4], Bt = S[g - 1][3];   // (Bt: the belt, the generator's s.B)
  const xScr = S[g][0], xCowl = S[g + 1][0], yCowl = S[g + 1][5], xRoofR = rr[0], clr = d.parts.y0;
  const x0 = BD.door[0], xB = BD.door[1], xRD = Math.max(xB - 0.9, -d.phys.b + 0.14);   // (the rear door's end: mk's xRD, its d2 0.9)
  const r3 = (v) => Math.round(v * 1000) / 1000;
  // the lamps' own numbers back from the def (mk's hlW, hlH, tlH: the lamps' places and the sections' heights give them)
  const [[, hlY, hlZ], [, tlY, tlZ]] = d.look.body.lamps, nh = S[S.length - 1][5], tailH = S[0][5], ybE = r3(S[0][2] - 0.03);
  const hlW = r3(2 * (w - 0.2 - hlZ)), hlH = r3(2 * (nh - 0.05 - hlY)), tlH = r3(2 * (tailH - 0.05 - tlY)), yPl = r3((ybE + tailH) / 2);
  d.look.hi = true;   // (Nastavitve · Detajli avtov: Visoki: the player's / the showroom's build adds the small details under if (K.hi); 2400 / 1200)
  d.look.build = function (K) {
    // the shared look, its mirrors' glass a sub-range of its own (it cracks in a crash: K.mirror's crack)
    const mir = K.mirror;
    K.mirror = (x, y, z, o) => mir(x, y, z, Object.assign({ crack: 1 }, o));
    base.call(this, K);
    K.mirror = mir;
    const P = K.paint, BL = K.black, DK = [0.09, 0.09, 0.1], CLAD = [0.13, 0.135, 0.14], DC = K.mainDecal();
    const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
    // ---- outside ----
    // the A-pillars along the windscreen's edge (black, as the B), the post between the front quarter window and the front door's glass
    const xm = (xScr + xCowl) / 2;
    DC.band([[xScr, 0.91], [xm, 0.87], [xm, 1], [xScr, 1]], BL, null, 0.01);
    DC.band([[xm, 0.87], [xCowl, 0.42], [xCowl, 1], [xm, 1]], BL, null, 0.01);
    DC.band([[x0 - 0.02, 0], [x0 + 0.03, 0], [x0 + 0.03, 1], [x0 - 0.02, 1]], BL, null, 0.01);
    // the rubbing strips along the doors (dark plastic), the fuel flap on the right quarter (its shut line round it)
    DC.side([[XA + 0.06, 0.5], [XB - 0.06, 0.5], [XB - 0.06, 0.56], [XA + 0.06, 0.56]], CLAD, null, 0.009);
    DC.side([[XA + 0.06, 0.56], [XB - 0.06, 0.56], [XB - 0.06, 0.568], [XA + 0.06, 0.568]], K.shade(P, 0.6), null, 0.009);
    const xF = r3(K.arches[1].x - 0.2), fit = K.deliOn || {};   // (fit: the garage's parts in their places: the fuel cap, the aerial)
    if (!fit.zamasek) DC.side([[xF - 0.09, Bt - 0.27], [xF + 0.09, Bt - 0.27], [xF + 0.09, Bt - 0.13], [xF - 0.09, Bt - 0.13]], K.shade(P, 0.45), [1], 0.008);
    if (!fit.zamasek) DC.side([[xF - 0.08, Bt - 0.26], [xF + 0.08, Bt - 0.26], [xF + 0.08, Bt - 0.14], [xF - 0.08, Bt - 0.14]], K.shade(P, 0.94), [1], 0.011);
    // the third brake lamp under the spoiler's trailing edge (lights up with the others), the aerial on the roof's end
    // (with the garage's wing the spoiler is gone: then on the tailgate's glass, low enough to be seen under every wing from the chase camera; the garage's
    // louvres, zaluzije, over it: on their slats' edges)
    if (!(K.fitted && K.fitted.krilo)) K.tailLamp(r3(xRoofR - 0.207), r3(H - 0.142), 0, 0.34, 0.03, { host: 'trunk', third: true });
    else K.tailLamp(r3(xRoofR - (K.fitted.zaluzije ? 0.107 : 0.042)), r3(H - 0.31), 0, 0.34, 0.03, { host: 'trunk', third: true, glass: true });   // (out when the glass breaks)
    const xA = r3(xRoofR + 0.32), yA = r3(K.topY(xA, 0) - 0.01);
    if (!fit.antena) K.face([[xA - 0.1, yA, 0], [xA + 0.06, yA, 0], [xA - 0.05, yA + 0.07, 0]], DK, { part: 'body' });
    if (!fit.antena) K.box(xA - 0.02, yA, 0, 0.16, 0.035, 0.05, 0, DK, DK, true);
    // ---- inside (the inner block) ----
    const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.26, 0.26, 0.27], BLK = [0.04, 0.04, 0.045];
    const CLOTH = [0.3, 0.29, 0.27], inn = (x) => Object.assign({ n: 3 }, IN, x), fz = (sd) => sd < 0 ? '-z' : 'z', fin = (sd) => sd < 0 ? 'z' : '-z';
    // the dashboard: one skin across under the windscreen's foot, its face falling to the knees; the driver's binnacle with two dials, the
    // middle's screen and vents
    const xD = r3(xCowl - 0.7), yD = r3(yCowl - 0.03), DZ = -0.37;
    const prof = (z) => [[xCowl - 0.06, yD], [xD + 0.18, yD + 0.02], [xD, yD - 0.06], [xD + 0.02, yD - 0.25], [xD + 0.2, yD - 0.36], [xCowl - 0.1, yD - 0.32]].map(([x, y]) => [x, y, z]);
    K.skin([-(w - 0.1), w - 0.1].map(prof), (k, e) => e <= 1 ? PL2 : PL, PL, PL, IN);
    K.box(xD + 0.06, yD - 0.06, DZ, 0.14, 0.08, 0.36, 0, PL, PL, true, IN);
    for (const dz of [-0.075, 0.075]) K.discX(xD - 0.004, yD - 0.11, DZ + dz, 0.05, 8, [0.2, 0.21, 0.25], -1, IN);
    K.rect(xD + 0.012, yD - 0.17, 0.06, 0.22, 0.11, BLK, Object.assign({ dir: '-x' }, IN));
    K.rect(xD + 0.009, yD - 0.17, 0.06, 0.18, 0.08, [0.18, 0.36, 0.52], Object.assign({ dir: '-x' }, IN));
    for (const sd of [-1, 1]) K.rect(xD + 0.012, yD - 0.08, sd * 0.62, 0.1, 0.05, BLK, Object.assign({ dir: '-x' }, IN));
    // the steering wheel (the left: a round rim leaning back, two spokes, the column into the dash)
    { const C = [r3(xD - 0.3), r3(yD - 0.1), DZ], ax = [0.8, -0.6], R = 0.18, q0 = 0.016, e2 = [-ax[1], ax[0]];
      const at = (a, q, dd) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * dd, C[1] + Math.sin(a) * e2[1] * q + ax[1] * dd, C[2] + Math.cos(a) * q];
      const rings = []; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI * 2; rings.push([[R - q0, -q0 * 0.8], [R + q0, -q0 * 0.8], [R, q0 * 1.2]].map(([q, dd]) => at(a, q, dd))); }
      K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
      for (const a of [Math.PI / 2, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - q0, 0), 0.012, PL2, inn());
      K.bar(at(0, 0, 0), [xD + 0.04, yD - 0.2, DZ], 0.03, PL, inn()); }
    // the third row (a bench for two over the rear axle), the doors' cards (the front doors', the sliding doors': each going with its door)
    K.seat(r3(K.arches[1].x + 0.08), r3(clr + 0.32), 0, { w: 1.12, back: 0.55, col: CLOTH });
    for (const sd of [-1, 1]) {
      for (const [xa, xb, host] of [[xB, x0, sd < 0 ? 'doorL' : 'doorR'], [xRD, xB, 'body']]) {
        const z = sd * (w - 0.07), oo = { inner: true, host }, cx = r3((xa + xb) / 2), cw = r3(xb - xa - 0.1);
        K.rect(cx, r3(Bt - 0.33), z, cw, 0.5, PL, Object.assign({ dir: fin(sd) }, oo));
        K.rect(cx, r3(Bt - 0.24), z - sd * 0.003, r3(cw * 0.75), 0.14, CLOTH, Object.assign({ dir: fin(sd) }, oo));
        K.rect(cx, r3(Bt - 0.36), z - sd * 0.03, r3(cw * 0.5), 0.06, PL2, Object.assign({ dir: 'y' }, oo));
      }
    }
    // the pillars' posts (a stripped shell's roof stands on them; inside the pillars as they lean in): the A along the windscreen's
    // edge, the B behind the front door, the D at the tail
    for (const sd of [-1, 1]) {
      K.bar([r3(xCowl - 0.08), r3(yCowl - 0.02), sd * r3(S[g + 1][4] - 0.03)], [r3(xScr + 0.06), r3(H - 0.11), sd * r3(wt - 0.02)], 0.035, DK, inn());
      K.bar([r3(xB - 0.05), r3(Bt - 0.02), sd * r3(w - 0.06)], [r3(xB - 0.05), r3(H - 0.11), sd * r3(wt - 0.04)], 0.04, DK, inn());
      K.bar([r3(xRoofR + 0.14), r3(Bt - 0.02), sd * r3(w - 0.07)], [r3(xRoofR + 0.17), r3(H - 0.13), sd * r3(wt - 0.05)], 0.04, DK, inn());
    }
    // ---- the front's structure behind the bumper (seen once the bumper hangs or is off, the lamps gone, the bonnet up): the radiator's
    //      support panel across the nose (the body's steel, darker), its posts by the lamps, the radiator in front of it (fins across), the
    //      steel crash bar on the rails' ends, the cross member under it, the aprons closing the space ahead of the front arches.
    //      The tail: the rear panel behind the bumper, its crash bar ----
    { const ST = [0.15, 0.15, 0.16], od = (dd) => Object.assign({ dir: dd }, IN), xS = r3(N - 0.13);
      K.rect(xS, 0.56, 0, 1.4, 0.5, K.shade(P, 0.62), od('x'));
      K.box(r3(xS + 0.035), 0.42, 0, 0.05, 0.36, 1.0, 0, [0.42, 0.44, 0.47], null, true, IN);
      for (const y of [0.5, 0.6, 0.7]) K.rect(r3(xS + 0.0615), y, 0, 0.96, 0.016, [0.12, 0.12, 0.13], od('x'));
      K.box(r3(xS + 0.08), 0.32, 0, 0.06, 0.11, 1.45, 0, ST, null, true, IN);
      K.rect(r3(xS + 0.01), 0.29, 0, 1.4, 0.05, ST, od('x'));
      for (const sd of [-1, 1]) {
        K.rect(r3(xS + 0.025), 0.56, sd * 0.68, 0.08, 0.46, K.shade(P, 0.8), od('x'));
        K.rect(r3((XB + 0.05 + xS) / 2 + 0.25), 0.55, sd * r3(w - 0.12), r3(xS - XB - 0.05), 0.42, K.shade(P, 0.55), od(fz(sd)));
      }
      K.rect(r3(T + 0.1), 0.5, 0, 1.4, 0.36, K.shade(P, 0.62), od('-x'));
      K.box(r3(T + 0.05), 0.33, 0, 0.06, 0.1, 1.4, 0, ST, null, true, IN); }
    // ---- the small details (both builds): the bonnet's and the tailgate's shut lines, the side glass's top seal, the lamps' insides,
    //      the grille's mesh, the plates' frames, the tailgate's handle strip ----
    const LINE = K.shade(P, 0.42), GR = [0.24, 0.24, 0.26], AMB = K.rgb(0xff9a1e), REF = [0.78, 0.8, 0.83], WHT = [0.9, 0.9, 0.88];
    // the bonnet: its edge along each shoulder (the band, just under the top's edge) from the cowl to the nose, across the nose's top
    DC.band([[xCowl + 0.01, 0.7], [N - 0.06, 0.7], [N - 0.06, 0.76], [xCowl + 0.01, 0.76]], LINE, null, 0.008);
    { const zb = r3(DC.prop ? DC.prop(N - 0.06, 'wt') : 0.66); DC.top([[N - 0.066, -zb], [N - 0.054, -zb], [N - 0.054, zb], [N - 0.066, zb]], LINE, 0.006); }
    // the front door glass's top: the seal under the roof's edge (only over the door: on the rear side glass it would pull the quarter's range off its spawn)
    DC.band([[xB + 0.02, 0.95], [xScr - 0.02, 0.95], [xScr - 0.02, 0.99], [xB + 0.02, 0.99]], DK, null, 0.011);
    // the tailgate: its edges between the tail lamps (each lamp stays on the body) and under the plate; the handle's strip over the plate
    // (its pocket under it), the plate's dark frame
    const TR = { dir: '-x', part: 'trunk' }, zg = r3(tlZ - 0.2), yG = r3(yPl - 0.095), yT = r3(tailH - 0.02);
    K.rect(r3(T - 0.005), yG, 0, r3(2 * zg + 0.012), 0.012, LINE, TR);
    for (const sd of [-1, 1]) K.rect(r3(T - 0.005), r3((yG + yT) / 2), sd * zg, 0.012, r3(yT - yG), LINE, TR);
    K.rect(r3(T - 0.0055), yPl, 0, 0.53, 0.135, GR, TR);
    K.rect(r3(T - 0.0055), r3(yPl + 0.095), 0, 0.56, 0.04, GR, TR);
    K.rect(r3(T - 0.0065), r3(yPl + 0.088), 0, 0.2, 0.014, DK, TR);
    // the head lamps' insides: the indicator at each one's outer end, the dipped and the main beam's reflectors
    for (const sd of [-1, 1]) { const hp = { host: sd < 0 ? 'headL' : 'headR' }, xL = r3(N + 0.0115);
      K.rect(xL, hlY, sd * r3(hlZ + hlW / 2 - 0.04), 0.06, r3(hlH - 0.03), AMB, Object.assign({ dir: 'x' }, hp));
      for (const dz of [-0.02, -0.12]) K.discX(xL, hlY, sd * r3(hlZ + dz), 0.04, 8, REF, 1, hp); }
    // the tail lamps' insides: the reversing lamp at the inner end, the indicator at the outer
    for (const sd of [-1, 1]) { const tp = { dir: '-x', host: sd < 0 ? 'tailL' : 'tailR' }, xL = r3(T - 0.033), hh = r3(tlH - 0.035);
      K.rect(xL, tlY, sd * r3(tlZ - 0.12), 0.07, hh, WHT, tp);
      K.rect(xL, tlY, sd * r3(tlZ + 0.12), 0.07, hh, AMB, tp); }
    // the grille's mesh (upright bars between its slats), the front plate's dark frame
    { const gw = 2 * (hlZ - hlW / 2) - 0.06, gh = Math.max(0.06, hlH * 0.8) - 0.01;
      for (let i = 1; i < 8; i++) K.rect(r3(N + 0.008), hlY, r3(-gw / 2 + gw * i / 8), 0.01, r3(gh), GR, { dir: 'x' }); }
    K.rect(r3(N + 0.0035), r3(ybE + 0.2), 0, 0.53, 0.135, GR, { dir: 'x', part: 'bumperF' });
    if (!K.hi) return;
    // ---- Visoki only (Nastavitve · Detajli avtov): the wipers' blades, the washer jets, the lower intake's mesh, the plates' screws,
    //      the mirrors' indicators, the doors' locks, the rear wiper's blade, the rear fog lamp; inside the cabin's small things ----
    const CHR = K.chrome, on = (x, z, dy) => [r3(x), r3(K.topY(x, z) + dy), r3(z)];
    // the front wipers' blades along their arms (the rubber on the glass, a spine over it) and the arms' pivots
    for (const z of [-0.36, 0.2]) { const A = [xCowl - 0.02, z - 0.26], B = [xCowl - 0.07, z + 0.26], at = (f) => [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f];
      const a = at(0.1), b = at(1), wp = { n: 3, part: 'wiperFront' };
      K.bar(on(a[0], a[1], 0.008), on(b[0], b[1], 0.008), 0.006, BL, wp);
      K.bar(on(a[0], a[1], 0.02), on(b[0], b[1], 0.02), 0.009, DK, wp);
      K.box(r3(A[0]), r3(K.topY(A[0], A[1]) - 0.005), r3(A[1]), 0.05, 0.03, 0.05, 0, BL, BL, true, { part: 'wiperFront' }); }
    // the washer jets on the bonnet's back edge
    for (const sd of [-1, 1]) { const x = r3(xCowl + 0.09), z = sd * 0.3;
      K.box(x, r3(K.topY(x, z) - 0.004), z, 0.035, 0.018, 0.022, 0, BL, BL, true, { host: 'hood' }); }
    // the lower intake's mesh (upright bars), the plates' screws
    { const yI = r3(ybE + 0.08), iw = w * 1.15;
      for (let i = 1; i < 10; i++) K.rect(r3(N + 0.006), yI, r3(-iw / 2 + iw * i / 10), 0.01, 0.085, GR, { dir: 'x', part: 'bumperF' });
      for (const sd of [-1, 1]) {
        K.discX(r3(N + 0.0058), r3(yI + 0.12), sd * 0.2, 0.008, 6, CHR, 1, { part: 'bumperF' });
        K.discX(r3(T - 0.0068), yPl, sd * 0.2, 0.008, 6, CHR, -1, { part: 'trunk' }); } }
    // the mirrors' indicators (the housing's front, toward its outer end), the front doors' locks by the handles
    for (const sd of [-1, 1]) { const xm0 = r3(xCowl - 0.14), ym = r3(Bt + 0.03), zm = sd * r3(w + 0.06);
      K.rect(r3(xm0 + 0.057), r3(ym - 0.02), r3(zm + sd * 0.04), 0.06, 0.016, AMB, { dir: 'x', host: sd < 0 ? 'mirrorL' : 'mirrorR' });
      K.rect(r3(xB + 0.35), r3(Bt - 0.1), sd * r3(w + 0.009), 0.022, 0.022, CHR, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); }
    // the rear wiper's blade (along its arm, nearer the glass), the rear fog lamp (the driver's side of the bumper)
    { const g0 = [T + 0.06, tailH + 0.08], g1 = [xRoofR, H - 0.1], at = (f) => [g0[0] + (g1[0] - g0[0]) * f, g0[1] + (g1[1] - g0[1]) * f + 0.015];
      const p0 = at(0.16), p1 = at(0.55);
      K.bar([r3(p0[0] + 0.006), r3(p0[1] - 0.006), -0.04], [r3(p1[0] + 0.006), r3(p1[1] - 0.006), -0.36], 0.006, BL, { n: 3, part: 'trunk' }); }
    K.rect(r3(T - 0.005), r3(ybE + 0.08), r3(-(w - 0.45)), 0.1, 0.035, K.rgb(0xb8221c), { dir: '-x', part: 'bumperR' });
    // inside (the inner block): the centre console and the handbrake between the front seats, the gear lever on the dash, the pedals, the
    // rear-view mirror, the sun visors, the front belts down the B-pillars
    K.box(r3(xB + 0.3), r3(clr + 0.12), 0, 0.55, 0.22, 0.18, 0, PL, PL2, true, IN);
    K.bar([r3(xB + 0.45), r3(clr + 0.36), 0], [r3(xB + 0.22), r3(clr + 0.41), 0], 0.014, PL2, inn());
    K.bar([r3(xD + 0.08), r3(yD - 0.3), 0.02], [r3(xD - 0.06), r3(yD - 0.25), 0.02], 0.012, PL2, inn());
    K.box(r3(xD - 0.07), r3(yD - 0.27), 0.02, 0.045, 0.045, 0.045, 0, PL3, PL3, false, IN);
    for (const dz of [-0.13, 0, 0.12]) K.box(r3(xCowl - 0.42), r3(clr + 0.16), r3(DZ + dz), 0.03, 0.09, dz > 0 ? 0.05 : 0.07, 0, PL2, PL2, true, IN);
    { const xs = xScr + 0.15, ys = (xs - xScr) / (xCowl - xScr), yg = r3(S[g][5] + (yCowl - S[g][5]) * ys);
      K.box(r3(xs), r3(yg - 0.12), 0, 0.04, 0.065, 0.24, 0, PL, PL, false, IN);
      K.bar([r3(xs - 0.01), r3(yg - 0.06), 0], [r3(xScr + 0.03), r3(H - 0.08), 0], 0.012, PL, inn()); }
    for (const sd of [-1, 1]) {
      K.box(r3(xScr - 0.06), r3(H - 0.15), sd * 0.33, 0.22, 0.025, 0.42, 0, PL3, PL3, false, IN);
      K.bar([r3(xB - 0.02), r3(H - 0.2), sd * r3(wt - 0.03)], [r3(xB - 0.02), r3(clr + 0.34), sd * r3(w - 0.08)], 0.01, [0.2, 0.2, 0.22], inn()); }
  };
})();
