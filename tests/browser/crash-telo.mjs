// Razbijanje · nov način (Nastavitve: xBody, xPaint; Detajli avtov carDet: Normalni the player's body dense, Visoki every car's; render only, off by default):
// 1. off (the default): no car is built dense, the dents go the old way (applyDent), nothing new on the road
// 2. on, Normalni: the player's car dense (its outer shell split, its ranges, paint list and drawn block consistent), the rivals as built;
//    blow after blow on the nose the crush goes deeper (each hit deepens the same cluster), no deeper than 0.3 m till the car is 70 % gone
//    (nothing torn: the face keeps its shape), then on, and stops short of the windscreen (its cap);
//    a deep front crush tears the bonnet open and the grey engine shows; nothing NaN
// 3. the glass, one rule for every car with panes (XC.pane, Core.PANE): each big knock breaks one pane more, the nearest, its upper half out, and more
//    of it as its side's damage grows (glassWant); a side's damage that breaks its glass (the core's winOut) all of its panes; glass on the road after
// 4. the mirrors: the first side blow knocks that side's mirror off, it lies on the road and stays there while the car drives on
// 5. repeated side blows: the roof sinks on that side (its edge lower than the other side's); the rear door swung open, its window broken
//    (the computed rear door: a car with four doors drawn and no rear door part of its own, the Tornado; not on a two-door car)
// 6. one of the 11 (the rally car) dense too; switched off during a race the cars are built again as before
// 7. the phone's load (NIZKA tier, as perf.test.mjs counts it, one track): Normalni within 6 % more vertices than off, Visoki within 30 %
// 8. xParts, xDust, xDrag: a rear bumper knocked loose (the car 70 % gone: the tail hangs loose only from then) drags on the road throwing sparks; a hard knock throws dust and bits; the bumper
//    knocked off lies on the road and, pushed out of the core's 40 pieces, stays drawn there; off: none of it (the piece freed as before);
//    rolling over: the car's black underside (floor, subframes, tunnel, exhaust, tank) drawn while it rolls, not before nor after
// 9. the Kolibri's damage table (12 directions x 3 strengths): its lamps, parts hanging and off; the bonnet's ridge, the
//    V from behind; from behind again and again the user's order; its glass by the rule of 3, no table's; only the Kolibri, only switched on.
//    The user's rules over the table (1B, 2B, 3B): the first knock on an end breaks one of its lamps; the face and the tail (bumpers, bonnet,
//    spoiler) neither hang nor come off till the car is 70 % gone, then as the table has it; an end crushed no deeper than 0.3 m till then
// 10. the Medved, the Kozorog, the Lev R: the table theirs too, the user's rules over it as the Kolibri's; a crushed end caves the roof in,
//    the harder the knock the deeper. The doors by their drawn shut lines (docs/trki-realizem.md, »Vrata v poškodbah«): the four-door Medved and
//    Kozorog have a rear door of their own (door2L / door2R): a blow ahead of the shut line is the front door's, behind it the rear door's;
//    the two-door Lev R and Ris have one door a side and nothing is cut out of the quarter behind it
//    (a door's glass is its side's pane whichever way a triangle of it faces: none of it in the windscreen's or the rear window's group)
// 11. the roof field: every knock (any side, a rollover's roof contact, a landing) caves the roof in more, never past its limit, never
//    through the seats, the driver, a cage (Goljat's outer one too), the posts' tops never through it (a rival's coarse body too); a
//    wreck's start number and a patrol car's light bar gone; open cars and karts none, their drivers and hoops never lifted; the roof's
//    paint darker where it sank (by its drop: 60 % at the deepest it can go), on the paint's own colour, the rest of the body, the
//    lining and the posts as they were, never into or through a glass colour as the body's shader sees one (a black car's: a warm way
//    round them, to a brown-black, 40 % darker or more in the dent's deep half; a reddish black's too); a pit stop's repair brings its
//    colour back (black paint walked back along its way: at none of the 16 steps newly glass to the shader); an open car's paint never
//    darkened so
// 12. P6 · the crumple zone: a head-on knock over 50 km/h shortens the nose 0.4-0.7 m, the bonnet bows, the front wheels go back; the cabin as it was;
//    of two cars each by its share of the closing speed by the two weights (question 700-trki-vdrtina = A), a light rival struck by a heavy car too
// In two parts (24. 12. 2026: whole it ran over 38 min on a slow GitHub machine and was stopped): part 1 points 1-6, 8-10 and the marks (P4),
// part 2 points 11, 12 (P6) and 7.
//   node tests/browser/crash.test.mjs   (part 1), node tests/browser/crash-2.test.mjs   (part 2)
import { serve, launch, openGame, startTrack, checker } from './lib.mjs';

export async function crash(DEL) {
const T = checker('Razbijanje · nov način (part ' + DEL + ' of 2): dense bodies, deeper crush, glass, mirrors, parts on the track, dust, the load');
const srv = await serve();
const browser = await launch();
try {
  const base = { quality: 'normal', detail: 'low', shadows: 1, camera: 'chase', zoom: 1.1, damage: 2, weather: 'dry', carId: 'tornado', carV: 3 };
  const run = async (settings, fn, arg) => {
    const { page, errors, ctx } = await openGame(browser, srv.base + '/index.html', Object.assign({}, base, settings), { width: 640, height: 296 }, { seed: 4242 });
    await startTrack(page, 'jezero');
    await page.evaluate(() => { const g = window.__game; g.pause(); for (let i = 0; i < 400 && g.race.state !== 'racing'; i++) g.sim(0.05, true); g.sim(6, true);
      const R = g.race, P = R.player; for (const c of R.cars) if (c !== P && Math.hypot(c.x - P.x, c.z - P.z) < 25) { c.x -= Math.cos(P.h) * 40; c.z -= Math.sin(P.h) * 40; c.px = c.x; c.pz = c.z; }
      R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); Render.frame(0.016, 1, P, 'chase', {}); });
    const r = await page.evaluate(fn, arg);
    await ctx.close();
    return { r, errors };
  };
  // the rule of the glass (point 3), written here apart from the game's own: of a scene's { win, dz, dmg } the panes and their shares it asks for
  // (open: a side whose rear door swung open has that door's window broken without its side's damage)
  const glassWant = (q, open) => { const W = [0.55, 0.55, 0.42, 0.42], K = [['W'], ['R'], ['DL', 'QL'], ['DR', 'QR']], o = {};
    const sh = (k) => { const d = q.dz[k] - W[k]; return q.dmg >= 0.92 || d >= 0.3 ? 1 : d >= 0.15 ? 0.75 : 0.5; };
    for (let k = 0; k < 4; k++) if (q.win[k]) for (const n of K[k]) o[n] = sh(k);
    for (const k of open || []) o[K[k][1]] = o[K[k][1]] || sh(k);
    return o; };
  const eq = (o, w) => !!o && Object.keys(w).every(k => Math.abs((o[k] || 0) - w[k]) < 1e-6) && Object.keys(o).every(k => (w[k] || 0) === (o[k] || 0));
  // (a door knocked off takes its window with it: that pane no longer there (no key at all), a front door's DL/DR, a rear door's DL/DR or QL/QR)
  const ruled = (q, open) => { const w = glassWant(q, open), L = [...(q.lost || []), ...(q.dead || [])]; for (const k of ['DL', 'DR', 'QL', 'QR']) if (q.panes && Object.keys(q.panes).length && !(k in q.panes) && L.some(n => new RegExp('^door2?' + k[1] + '$').test(n))) delete w[k]; return eq(q.panes, w); };
  // Core.PANE, the user's rule of 24. 12. 2026: every big knock breaks one whole pane more, the nearest to it, and a side's damage that breaks its
  // glass (winOut) all of that side's; the share of each by its side's damage as ever. brk: a scene's broken panes by name; atShare: each of them
  // at exactly the share its side's damage asks for; only: exactly these panes broken (n: their names, sorted), each at its share, and none
  // whole of a side whose glass the core has broken (ruled's window of a door knocked off apart: no key at all)
  const brk = (q) => Object.keys(q.panes || {}).filter(k => q.panes[k] > 0).sort(), shAll = (q) => glassWant({ win: [1, 1, 1, 1], dz: q.dz, dmg: q.dmg }), atShare = (q) => { const w = shAll(q); return brk(q).every(k => Math.abs(q.panes[k] - w[k]) < 1e-6); };
  const only = (q, n) => brk(q).join() === n && atShare(q) && [['W'], ['R'], ['DL', 'QL'], ['DR', 'QR']].every((K, k) => !q.win[k] || K.every(m => !(m in q.panes) || q.panes[m] > 0)), ALL6 = 'DL,DR,QL,QR,R,W';
  const gls = (q) => q && ({ win: q.win.join(''), dz: q.dz.map(d => +d.toFixed(2)).join(), dmg: +q.dmg.toFixed(2), panes: q.panes });
  const hitFn = `(P, h) => { Core.applyDamage(P, h[0], h[1] * P.m.len / 2, h[2] * P.m.wid / 2); Render.frame(0.016, 1, P, 'chase', {}); }`;
  // the paint's own colour of a body point (v, its xc, XC.paint), as xPaint makes it without the roof's darkening: the intact colour, darker
  // in a fold (its facet turned from its normal as built), scraped to bare metal or rust with xPaint on; what a point's colour is held to
  const paintFn = `(v, xc, paint) => { const nm = v.body.geometry.attributes.normal.array, C0 = xc.col0, N0 = xc.nor0, cl = (x) => Math.min(1, Math.max(0, x));
    return (i) => { const o = i * 3, cr = cl((1 - (nm[o] * N0[o] + nm[o + 1] * N0[o + 1] + nm[o + 2] * N0[o + 2])) * 3.5), k = 1 - 0.42 * cr; let r = C0[o] * k, g = C0[o + 1] * k, b = C0[o + 2] * k;
      if (paint) { const w = cl(xc.am[i] / 0.18) * (0.25 + 0.75 * cr), s = cl((xc.pn[i] - (1 - w * 0.7)) * 3) * 0.9; if (s > 0) { const m = xc.rn[i] > 0.45 ? [0.4, 0.21, 0.1] : [0.38, 0.38, 0.4]; r += (m[0] - r) * s; g += (m[1] - g) * s; b += (m[2] - b) * s; } }
      return [r, g, b]; }; }`;
  // what of a kit body the paint checks leave out: the parts off, hanging loose or folded (turned whole, as their own pieces), the points
  // lost or torn, a gone pane's (nd), and a sliver with no facet as built (no normal: never drawn)
  const asideFn = `(v, xc) => { const K = v.kit, U = v.body.geometry.userData, n = xc.rest.length / 3, off = new Uint8Array(n), N0 = xc.nor0;
    if (K) for (const nm of Object.keys(K.ajar).concat(Object.keys(K.dead), Object.keys(K.fold || {}))) { const Rg = U.ranges[nm]; if (Rg) for (const q of [Rg.o, Rg.i]) if (q && q[1] > q[0]) off.fill(1, q[0], q[1]); }
    return (i) => !!(off[i] || (K && K.deadV && K.deadV[i]) || (xc.nd && xc.nd[i]) || Math.hypot(N0[i * 3], N0[i * 3 + 1], N0[i * 3 + 2]) < 0.5); }`;
  // the roof's paint after the knocks (v: the view; ref: paintFn's; aside: asideFn's): each painted point of its shell against the paint's
  // own colour there, t (its share of it, the hue kept): 1 - 0.6 q (q: its drop over the deepest any of them can go, dMax). The body's
  // shader takes a colour within 0.05 of a glass colour for glass (its sky, its glint): the darkening never takes one there (inGlass), nor
  // through it. A point of a facet with a corner the shader takes for glass already (its paint's colour, a black car's deep fold): the
  // paint's colour (asPaint). Black paint (luminance under 0.16, max - min under 0.06, not glassy, its -60 % one the guard below would
  // cut short: the user's "warmer black", xBlackU): on its warm way (a quadratic Bezier P -> P (1.644, 0.754, 0.363) -> P (0.56,
  // 0.474, 0.102); offWay), its luminance down by 55 % q (bkErr) or stopped short of the glass colours (bkStop: no nearer than 0.066, or
  // than it was, bkFar, bkNear; its next step would be) or held back with its facet's other warm corners where its colours across it
  // would come within 0.0505 of one (bkPull, xBkFacet), never lighter (bkUp; bkRise: a way lighter at first, a reddish black's); the
  // deep half (q > 0.5): its mean luminance drop bkDeep, warm there (red >= blue, bkCold none). Any other whose darkening would come within R of a glass colour on its way from the paint's
  // colour (R 0.066, 0.0505 for a paint 0.05..0.066 off it already): at that sphere's near edge, or the paint's colour where it is nearer
  // than R (guard: as dark as keeps it off and never through it, never lighter than the paint); the deepest other one's t (kmax). Over the
  // roof's facets the area (in plan) the shader newly takes for glass, their colours interpolated across them (glassA, of roofA). The
  // rest of the body as the paint gives it, the lining and the posts as built (the paint never touches them)
  const darkFn = `(v, ref, aside) => { const xc = v.xc, rf = xc.rf, G = rf.G, geo = v.body.geometry, ca = geo.attributes.color.array, pos = geo.attributes.position.array, n = ca.length / 3;
    const GL = [[0.1, 0.13, 0.19], [0.04, 0.05, 0.08]], dG = (c, Q) => Math.hypot(c[0] - Q[0], c[1] - Q[1], c[2] - Q[2]), glassy = (c) => GL.some(Q => dG(c, Q) < 0.05);   // (the glass colours: GLASS, KIT_GL2; the shader's test)
    const painted = (i) => !(xc.keep[i] || (v.xtCut && v.xtCut[i])), skip = (i) => !painted(i) || aside(i);   // (the glass, the lamps, a broken pane's cut: never painted)
    const asP = (i) => { const t = (i / 3) | 0; for (let q = 0; q < 3; q++) { const j = t * 3 + q; if (painted(j) && glassy(ref(j))) return true; } return false; };   // (its facet glass to the shader in part already)
    let dMax = 0, nE = 0; for (let e = 0; e < G.nS; e++) dMax = Math.max(dMax, G.L[e] * G.W[e]);
    const o = { n: 0, err: 0, hue: 0, lighter: 0, asPaint: 0, errA: 0, guard: 0, edge: 0, inGlass: 0, glassA: 0, roofA: 0, qmax: 0, kmax: 1, sunk: 0, tSunk: 0, n0: 0, err0: 0, nR: 0, errR: 0, nL: 0, errL: 0, nan: 0, dMax: +G.dMax.toFixed(4), dMaxOk: G.dMax === dMax, idx: true,
      bk: 0, offWay: 0, bkErr: 0, bkStop: 0, bkPull: 0, bkStopBad: 0, bkFar: Infinity, bkNear: Infinity, bkUp: 0, bkDeep: 0, bkDeepN: 0, bkMax: 0, bkCold: 0, bkRise: 0 };
    const lum = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2], BQ = [1.644, 0.754, 0.363], BT = [0.56, 0.474, 0.102], way = (P, u) => P.map((x, k) => x * ((1 - u) * (1 - u) + 2 * u * (1 - u) * BQ[k] + u * u * BT[k]));   // (black paint's warm way)
    // (a facet's colours, interpolated: how near they come to Q, sampled finely (64 steps a side); pulled: a facet whose warm corners its
    // colours across it held back, the nearest of them at 0.0505 off a glass colour (or the paint's own nearest))
    const triD = (X, Q) => { let m = Infinity; for (let a = 0; a <= 64; a++) for (let b = 0; a + b <= 64; b++) { const w = [1 - (a + b) / 64, a / 64, b / 64]; m = Math.min(m, dG([0, 1, 2].map(k => w[0] * X[0][k] + w[1] * X[1][k] + w[2] * X[2][k]), Q)); } return m; };
    const pulled = (i) => { const t = (i / 3) | 0, c = [t * 3, t * 3 + 1, t * 3 + 2]; if (c.some(skip)) return false; const Pc = c.map(ref), Fc = c.map(j => [ca[j * 3], ca[j * 3 + 1], ca[j * 3 + 2]]);
      return GL.some(Q => { const d = triD(Fc, Q); return d >= Math.min(0.0505, triD(Pc, Q)) - 2e-3 && d < Math.min(0.0505, triD(Pc, Q)) + 2e-3; }); };
    for (let i = 0; i < n; i++) if (G.vE[i] >= 0) { nE++; if (G.sI[G.vE[i]] !== i) o.idx = false; } if (nE !== G.nS) o.idx = false;   // (vE: each shell point's own entry, none for any other)
    for (let e = 0; e < G.nS; e++) { const i = G.sI[e]; if (skip(i)) continue; const P = ref(i), F = [ca[i * 3], ca[i * 3 + 1], ca[i * 3 + 2]], pp = P[0] * P[0] + P[1] * P[1] + P[2] * P[2], q = Math.min(1, rf.d[e] / dMax), kd = 1 - 0.6 * q;
      const t = pp > 1e-9 ? (F[0] * P[0] + F[1] * P[1] + F[2] * P[2]) / pp : kd, seg = (Q, s0) => { const s = Math.min(1, Math.max(s0, pp > 1e-9 ? (P[0] * Q[0] + P[1] * Q[1] + P[2] * Q[2]) / pp : 1)); return dG([P[0] * s, P[1] * s, P[2] * s], Q); };   // (seg: the nearest its way from s0 x its paint's colour to that colour comes to Q)
      o.n++; for (let c = 0; c < 3; c++) if (!Number.isFinite(F[c])) o.nan++;
      if (GL.some(Q => dG(F, Q) < 0.05 && dG(P, Q) >= 0.05)) o.inGlass++;   // (taken into a glass colour by the darkening, as the shader sees it)
      const R = GL.map(Q => dG(P, Q) >= 0.066 ? 0.066 : 0.0505), Gk = kd < 1 ? GL.map((Q, j) => seg(Q, kd) < R[j] ? j : -1).filter(j => j >= 0) : [];   // (Gk: the glass colours the darkening would come within R of)
      const black = !glassy(P) && lum(P) < 0.16 && Math.max(...P) - Math.min(...P) < 0.06 && GL.some((Q, j) => seg(Q, 0.4) < R[j]);   // (black paint: its full -60 % one the guard would cut short)
      if (kd < 1 && asP(i)) { o.asPaint++; o.errA = Math.max(o.errA, Math.abs(t - 1)); }
      else if (kd < 1 && black) {   // (black paint: its warm way)
        o.bk++; const L0 = lum(P), Lr = lum(F) / L0, Lt = 1 - 0.55 * q, dP = Math.min(...GL.map(Q => dG(P, Q))), dF = Math.min(...GL.map(Q => dG(F, Q))), lim = Math.min(0.066, dP);
        let ub = 0, db = Infinity; for (let s = 0; s <= 4096; s++) { const u = s / 4096, w = way(P, u), d = dG(w, F); if (d < db) { db = d; ub = u; } } o.offWay = Math.max(o.offWay, db);   // (F on the way: at ub)
        if (Lr > 1 + 1e-6) o.bkUp++; if (lum(way(P, 0.05)) > L0) o.bkRise++;   // (bkRise: a reddish black, its way lighter at first)
        if (Math.abs(Lr - Lt) < 1e-4 || (lum(way(P, 1)) / L0 > Lt && ub > 0.999)) o.bkErr = Math.max(o.bkErr, Math.abs(Lr - Math.max(Lt, lum(way(P, 1)) / L0)));   // (as dark as it should be, or the way's end)
        else { const nx = way(P, Math.min(1, ub + 1 / 64));
          if (Lr > Lt && dF < lim + 0.006 && Math.min(...GL.map(Q => dG(nx, Q))) < lim + 0.006) o.bkStop++;   // (stopped short, the glass colours near: its next step at their edge)
          else if (Lr > Lt - 1e-4 && pulled(i)) o.bkPull++; else o.bkStopBad++; }   // (held back with its facet's other warm corners: its colours across it at the glass's edge)
        if (dP >= 0.066) o.bkFar = Math.min(o.bkFar, dF); else o.bkNear = Math.min(o.bkNear, dF - dP);   // (no nearer them than 0.066, or than it was)
        if (q > 0.5) { o.bkDeep += 1 - Lr; o.bkDeepN++; if (F[0] < F[2] - 1e-6) o.bkCold++; } o.bkMax = Math.max(o.bkMax, 1 - Lr);
        if (q > 0.5) { o.sunk++; o.tSunk += Lr; } continue; }
      else if (Gk.length) { o.guard++; if (t > kd && t <= 1 + 1e-6 && Gk.every(j => seg(GL[j], t) >= Math.min(R[j], dG(P, GL[j])) - 1e-4) && (t >= 1 - 1e-6 ? Gk.some(j => dG(P, GL[j]) < R[j] + 1e-4) : Gk.some(j => Math.abs(dG(F, GL[j]) - R[j]) < 1e-4))) o.edge++; }   // (at a sphere's near edge, never nearer on its way; the paint's colour only where it is in one)
      else { o.err = Math.max(o.err, Math.abs(t - kd)); if (q > o.qmax && pp > 0.01) { o.qmax = q; o.kmax = t; } }
      for (let c = 0; c < 3; c++) { o.hue = Math.max(o.hue, Math.abs(F[c] - P[c] * t)); if (F[c] > P[c] + 1e-6) o.lighter++; }   // (any other: its own hue, never lighter)
      if (q > 0.5) { o.sunk++; o.tSunk += t; }
      if (rf.d[e] < 1e-6) { o.n0++; o.err0 = Math.max(o.err0, Math.abs(t - 1)); } }   // (not sunk: the paint's own colour)
    for (let tr = 0; tr < (xc.on / 3 | 0); tr++) { const c = [tr * 3, tr * 3 + 1, tr * 3 + 2]; if (!c.some(i => G.vE[i] >= 0) || c.some(skip)) continue;   // (the roof's facets: a corner the shell's, all three painted)
      const Pc = c.map(ref), Fc = c.map(i => [ca[i * 3], ca[i * 3 + 1], ca[i * 3 + 2]]), ax = pos[c[1] * 3] - pos[c[0] * 3], az = pos[c[1] * 3 + 2] - pos[c[0] * 3 + 2], bx = pos[c[2] * 3] - pos[c[0] * 3], bz = pos[c[2] * 3 + 2] - pos[c[0] * 3 + 2], ar = Math.abs(ax * bz - az * bx) / 2;
      let nw = 0, ns = 0; for (let a = 0; a <= 8; a++) for (let b = 0; a + b <= 8; b++) { const w = [1 - (a + b) / 8, a / 8, b / 8], mix = (X) => [0, 1, 2].map(k => w[0] * X[0][k] + w[1] * X[1][k] + w[2] * X[2][k]); ns++; if (glassy(mix(Fc)) && !glassy(mix(Pc))) nw++; }
      o.roofA += ar; o.glassA += ar * nw / ns; }
    for (let i = 0; i < xc.on; i++) { if (G.vE[i] >= 0 || skip(i)) continue; const P = ref(i); o.nR++; for (let c = 0; c < 3; c++) { const a = ca[i * 3 + c]; if (!Number.isFinite(a)) o.nan++; o.errR = Math.max(o.errR, Math.abs(a - P[c])); } }
    for (const L of [G.lI, G.fI]) for (const i of L) { if (aside(i)) continue; o.nL++; for (let c = 0; c < 3; c++) o.errL = Math.max(o.errL, Math.abs(ca[i * 3 + c] - xc.col0[i * 3 + c])); }
    o.tSunk = o.sunk ? +(o.tSunk / o.sunk).toFixed(4) : 1; o.bkDeep = o.bkDeepN ? +(o.bkDeep / o.bkDeepN).toFixed(4) : 0; o.bkMax = +o.bkMax.toFixed(4);
    for (const k of ['bkFar', 'bkNear']) o[k] = Number.isFinite(o[k]) ? +o[k].toFixed(5) : null; for (const k of ['err', 'hue', 'errA', 'err0', 'errR', 'errL', 'offWay', 'bkErr']) o[k] = +o[k].toExponential(2); o.qmax = +o.qmax.toFixed(4); o.kmax = +o.kmax.toFixed(4); o.glassA = +o.glassA.toFixed(5); o.roofA = +o.roofA.toFixed(3);
    return o; }`;

  if (DEL === 1) {   // points 1-6, 8-10, P4
  // 1. off
  const off = await run({}, () => { const P = window.__game.race.player, I = Render.crashInfo(), me = I.cars.find(q => q.player);
    Core.applyDamage(P, 0.12, P.m.len / 2, 0); Render.frame(0.016, 1, P, 'chase', {});
    const I2 = Render.crashInfo(), me2 = I2.cars.find(q => q.player);
    return { XC: I.XC, XR: Object.assign({}, Core.XR), xOn: me.xOn, xd: me.xd, dense: I.cars.filter(q => q.xd).length, outerN: me.outerN, kit: Render.kitInfo('tornado').outerN, cl: me2.cl.length, shards: I2.shards, ground: I2.ground, panes: Core.panesOf(P.m).filter((q, i) => P.pane.out[i]).map(q => q.id).join(' '), win: Render.viewOf(P).winBroken.join(''), pic: Object.keys(Render.viewOf(P).xpK || {}).join(' ') }; });
  T.check('off by default: no switch on (Core: roll, bump, ai, glass laid always, P5: it takes grip only with damage Vklop; net 0 off line; Render: body, glass, paint, parts, drag, dust), no car dense, the body as the kit built it', JSON.stringify(off.r.XR) === '{"roll":0,"bump":0,"ai":0,"glass":1,"net":0}' && !off.r.XC.parts && !off.r.XC.drag && !off.r.XC.dust && !off.r.XC.body && !off.r.XC.glass && !off.r.XC.paint && !off.r.xOn && off.r.dense === 0 && off.r.outerN === off.r.kit, JSON.stringify(off.r));
  T.check('off: a dent the old way (no clusters), nothing lying on the road; the big knock at the nose breaks one pane, the windscreen (Core.PANE, #2098 K103): its picture alone, its shards in the air',
    off.r.cl === 0 && off.r.ground === 0 && off.r.panes === 'W' && off.r.win === '1000' && off.r.pic === 'W' && off.r.shards > 0 && off.r.shards <= 40, JSON.stringify(off.r));
  T.check('off: no page errors', !off.errors.length, off.errors.slice(0, 3).join(' | '));

  // 2.-5. on (Normalni)
  const on = await run({ xBody: 1, xPaint: 1, carDet: 'normal' }, (hs) => {
    const hit = eval(hs), g = window.__game, P = g.race.player, info = () => Render.crashInfo().cars.find(q => q.player), out = {};
    const me = info(), v = Render.viewOf(P), geo = v.body.geometry, U = geo.userData;
    out.dense = { xd: me.xd, outerN: me.outerN, kit: Render.kitInfo('tornado').outerN, rivals: Render.crashInfo().cars.filter(q => !q.player && q.xd && !(q.cl && q.cl.length)).length };   // (rivals: those dense without a dent; how many of them touched in the first seconds is up to the race)
    let okR = true; for (const n in U.ranges) { const R = U.ranges[n]; if (R.o[0] > R.o[1] || R.o[1] > U.outerN || R.o[0] % 3 || R.o[1] % 3) okR = false; if (R.i && (R.i[0] < U.outerN || R.i[1] > U.N)) okR = false; }
    out.ranges = okR && U.paint.i.length > 0 && Math.max(...U.paint.i) < U.N && geo.drawRange.count === U.outerN;
    // the nose, blow after blow
    out.depth = []; out.dmgs = []; for (let k = 0; k < 6; k++) { hit(P, [0.12, 1, [-0.2, 0.1, -0.1, 0.2, 0, -0.15][k]]); const c = info().cl.find(q => q.u > 0.8); out.depth.push(c ? c.d : 0); out.dmgs.push(P.dmg); }
    const me2 = info(); out.cap = me2.caps.F; out.torn = me2.torn; out.engine = me2.engine;
    const a = geo.attributes.position.array; let bad = 0; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++; out.nan = bad;
    return out; }, hitFn);
  const D = on.r;
  T.check('on: the player\'s car dense, its outer shell split, the rivals as built (Normalni)', D.dense.xd > 0 && D.dense.outerN > D.dense.kit * 1.5 && D.dense.rivals === 0, JSON.stringify(D.dense));
  T.check('on: the dense body\'s ranges, paint list and drawn block consistent', D.ranges, '');
  T.check('on: blow after blow on the nose the crush goes deeper: no deeper than 0.3 m till the car is 70 % gone (the face keeps its shape), then on', D.depth.every((d, k) => (k === 0 || d >= D.depth[k - 1] - 1e-9) && (D.dmgs[k] >= 0.7 || d <= 0.3 + 1e-9)) && D.depth[0] > 0.1 && D.depth[1] > D.depth[0] && D.depth[5] > 0.42 && D.dmgs[5] >= 0.7, D.depth.map((d, k) => d.toFixed(2) + ' (' + Math.round(D.dmgs[k] * 100) + ' %)').join(' '));
  T.check('on: the crush stops short of the windscreen (its cap)', D.depth[5] <= D.cap + 1e-6 && D.depth[5] > 0.6 * D.cap, 'depth ' + D.depth[5].toFixed(2) + ' cap ' + D.cap.toFixed(2));
  T.check('on: a deep front crush tears the bonnet open, the grey engine shows', D.torn && D.engine, JSON.stringify({ torn: D.torn, engine: D.engine }));
  T.check('on: no NaN in the body', D.nan === 0, 'NaN ' + D.nan);
  T.check('on: no page errors', !on.errors.length, on.errors.slice(0, 3).join(' | '));

  const gl = await run({ xBody: 1, xPaint: 1, carDet: 'normal' }, (hs) => {
    const hit = eval(hs), P = window.__game.race.player, me = () => Render.crashInfo().cars.find(q => q.player), out = { steps: [] };
    const v = Render.viewOf(P), g0 = Render.crashInfo().ground, s0 = Render.crashInfo().shards;   // (what the race's first seconds left on the road)
    const snap = () => ({ panes: Object.assign({}, me().panes), win: P.winOut.slice(), dz: P.dz.slice(), dmg: P.dmg, rd: v.kit.xRD ? v.kit.xRD.slice() : [0, 0] });
    for (const h of [[0.1, 0.3, 1], [0.1, -0.4, 1], [0.1, 0.25, 1]]) { hit(P, h); out.steps.push(snap()); }
    out.mir = me().mirrors.slice(); out.ground = Render.crashInfo().ground - g0;
    for (let k = 0; k < 12 && !P.winOut[3]; k++) { hit(P, [0.1, 0.1, 1]); out.steps.push(snap()); }   // (till the right side's glass breaks)
    out.shards = Render.crashInfo().shards - s0;
    out.gone = ['DR', 'QR'].map(n => { const Q = v.xtP && v.xtP[n]; return Q ? { st: Q.st, cut: Q.tris.every(t => v.body.geometry.attributes.color.array[t * 9] === -1) } : null; }).filter(Boolean);
    // the car drives on: the mirror stays where it fell
    for (let k = 0; k < 30; k++) { P.x += Math.cos(P.h) * 0.5; P.z += Math.sin(P.h) * 0.5; P.px = P.x; P.pz = P.z; Render.frame(1 / 30, 1, P, 'chase', {}); }
    out.ground2 = Render.crashInfo().ground - g0;
    // driven over (the user's): the car back over the glass three times at 54 km/h (the race's clock on a second each time): each pass
    // scatters it, some pieces off, the others aside, smaller and faded; the car put back where it stood
    { const g = window.__game, g0 = Render.xShOn(P.x - Math.cos(P.h) * 15, P.z - Math.sin(P.h) * 15, 3), gx = g0.cx, gz = g0.cz, x1 = P.x, z1 = P.z; out.run = [Render.xShOn(gx, gz, 3)];   // (through the middle of the glass)
      for (let pass = 0; pass < 3; pass++) { g.race.time += 1; P.x = gx - Math.cos(P.h) * 6; P.z = gz - Math.sin(P.h) * 6; P.vx = Math.cos(P.h) * 15; P.vz = Math.sin(P.h) * 15; P.speed = 15;
        for (let k = 0; k < 24; k++) { P.x += Math.cos(P.h) * 0.5; P.z += Math.sin(P.h) * 0.5; P.px = P.x; P.pz = P.z; Render.frame(1 / 30, 1, P, 'chase', {}); }
        out.run.push(Render.xShOn(gx, gz, 3)); }
      P.vx = P.vz = 0; P.speed = 0; P.x = P.px = x1; P.z = P.pz = z1; Render.frame(1 / 30, 1, P, 'chase', {}); }
    // the left side again and again: the roof sinks on the left
    for (let k = 0; k < 10 && P.dmg < 0.9; k++) hit(P, [0.12, [0.1, -0.05, 0.15, 0, 0.05][k % 5], -1]);
    const xc = v.xc, R = xc.rest, a = v.body.geometry.attributes.position.array, B = xc.B; let sL = 0, nL = 0, sR = 0, nR = 0;
    for (let i = 0; i < xc.on; i++) { const y = R[i * 3 + 1], z = R[i * 3 + 2], x = R[i * 3]; if (y < B.y0 + B.H * 0.85 || Math.abs(x) > 1 || (v.kit.deadV && v.kit.deadV[i])) continue; const d = a[i * 3 + 1] - y; if (z < -0.2) { sL += d; nL++; } else if (z > 0.2) { sR += d; nR++; } }
    out.roofL = nL ? sL / nL : 0; out.roofR = nR ? sR / nR : 0;
    out.rd = v.kit.xRD ? v.kit.xRD.slice() : [0, 0]; out.left = snap();
    return out; }, hitFn);
  const Gs = gl.r, gLast = Gs.steps[Gs.steps.length - 1];
  T.check('glass: each blow on the right breaks exactly one pane more (the front door\'s window first, then the rear one\'s), those out before stay out, each at the share of its side\'s damage; the core\'s winOut of that side comes only later; never one on the left',
    Gs.steps.length === 3 && Gs.steps.every((q, j) => brk(q).length === j + 1 && atShare(q) && !q.panes.DL && !q.panes.QL && (!j || brk(Gs.steps[j - 1]).every(k => q.panes[k] > 0))) && brk(Gs.steps[0]).join() === 'DR' && brk(Gs.steps[1]).join() === 'DR,QR'
      && Gs.steps.slice(0, -1).every(q => !q.win[3]) && gLast.win[3] && !gLast.win[2], JSON.stringify(Gs.steps.map(gls)));
  T.check('glass: pieces lie on the road after', Gs.shards > 10, 'shards ' + Gs.shards);
  T.check('glass: a broken pane is cut out of the body whole and drawn apart (what is left of it and its hole)', Gs.gone.length >= 1 && Gs.gone.every(q => q.st >= 0.5 && q.cut), JSON.stringify(Gs.gone));
  T.check('glass driven over three times through its middle: each pass less of it (some off, the rest aside and smaller), after three passes at most 85 % of the pieces and 80 % of their size left',
    Gs.run[0].n > 10 && Gs.run[1].n < Gs.run[0].n && Gs.run.every((q, k) => !k || (q.n <= Gs.run[k - 1].n && q.sc <= Gs.run[k - 1].sc + 1e-6)) && Gs.run[3].n <= 0.85 * Gs.run[0].n && Gs.run[3].sc <= 0.8 * Gs.run[0].sc, JSON.stringify(Gs.run.map(q => ({ n: q.n, sc: q.sc })))); 
  T.check('mirrors: the first right blow knocks the right one off, the left one stays', !Gs.mir[0] && Gs.mir[1] && Gs.ground === 1, JSON.stringify({ mir: Gs.mir, ground: Gs.ground }));
  T.check('mirrors: it stays on the road while the car drives on', Gs.ground2 === 1, 'ground ' + Gs.ground2);
  T.check('roof: after blows on the left again and again it sinks on the left (the shell; more than the right, hit three times first: the Tornado\'s cage holds both sides\' rails within some 4 cm)', Gs.roofL < -0.03 && Gs.roofL < Gs.roofR - 0.005, 'left ' + Gs.roofL.toFixed(3) + ' right ' + Gs.roofR.toFixed(3));
  T.check('glass: a rear door swung open has its window broken; at 90 % of the damage every pane is out (all of them before the wreck), each at the share of its side\'s damage', Gs.rd[0] && Gs.left.panes.QL >= 0.5 && brk(Gs.left).join() === 'DL,DR,QL,QR,R,W' && atShare(Gs.left), JSON.stringify({ rearDoors: Gs.rd, left: gls(Gs.left) }));
  T.check('glass / mirrors / roof: no page errors', !gl.errors.length, gl.errors.slice(0, 3).join(' | '));

  // 6. one of the 11, and switching off during a race
  const lg = await run({ xBody: 1, xPaint: 0, carDet: 'normal', carId: 'rally' }, (hs) => {
    const hit = eval(hs), P = window.__game.race.player, me = () => Render.crashInfo().cars.find(q => q.player), out = {};
    out.kit = !!P.m.kit; out.xd = me().xd; for (const h of [[0.12, 1, -0.9], [0.12, 1, -0.8], [0.1, 0.2, 1]]) hit(P, h);
    const a = Render.viewOf(P).body.geometry.attributes.position.array; let bad = 0; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++; out.nan = bad; out.cl = me().cl.length;
    document.querySelector('[data-set="xBody"] button[data-v="0"]').click(); Render.frame(0.016, 1, P, 'chase', {});
    out.after = me(); return out; }, hitFn);
  T.check('one of the 11 (the rally car): dense, dented the new way, no NaN', !lg.r.kit && lg.r.xd > 0 && lg.r.cl > 0 && lg.r.nan === 0, JSON.stringify({ kit: lg.r.kit, xd: lg.r.xd, cl: lg.r.cl, nan: lg.r.nan }));
  T.check('switched off during a race: the cars built again as before', !lg.r.after.xOn && !lg.r.after.xd, JSON.stringify({ xOn: lg.r.after.xOn, xd: lg.r.after.xd }));
  T.check('one of the 11: no page errors', !lg.errors.length, lg.errors.slice(0, 3).join(' | '));

  // 8. parts on the track, dust and bits, a bumper dragging (on), and the same with the three off
  const pd = {};
  for (const [k, s] of [['on', { xBody: 1, xParts: 1, xDust: 1, xDrag: 1 }], ['off', { xBody: 1 }]]) pd[k] = await run(s, (hs) => {
    const hit = eval(hs), g = window.__game, R = g.race, P = R.player, v = Render.viewOf(P), out = {};
    for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; c.rpm = 0; c.shiftT = 0; const cv = Render.viewOf(c); if (cv && cv.cfx) { cv.cfx.pop = 0; cv.cfx.thr = 0; } }   // (the cars round it quiet too: no exhaust pops left from before, theirs among the sparks counted)
    { const T = R.track, i = T.idx(P.q.s); P.place(T.px[i], T.pz[i], T.hd[i]); P.q = T.query(P.x, P.z, i, P.q); if (T.hasElev) P.y = P.py = T.hy[i]; P.roadY = P.y; }   // (the middle of the road: where the start left it, it may rub the barrier, its own sparks)
    P.dmg = Math.max(P.dmg, 0.7);   // (the tail hangs loose only once the car is 70 % gone: Core.maskHeld)
    for (let k = 0; k < 14 && !v.kit.ajar.bumperR && !P.lost.bumperR; k++) hit(P, [0.06, -1, 0.1]);
    out.ajar = !!v.kit.ajar.bumperR && !P.lost.bumperR;
    // driving on at 15 m/s with it hanging: sparks off its low end
    P.vx = Math.cos(P.h) * 15; P.vz = Math.sin(P.h) * 15; P.rpm = 0; P.shiftT = 0; if (v.cfx) { v.cfx.pop = 0; v.cfx.thr = 0; } Render.frame(1 / 30, 1, P, 'chase', {}); P.fxWall = P.fxCar = 0;   // (low revs: no exhaust pops, its random sparks, nor a string of them left from a lift before the test (render carFx: v.cfx.pop); the knocks' sparks had)
    const s0 = Render.fxStats().sparksN;
    for (let k = 0; k < 20; k++) Render.frame(1 / 30, 1, P, 'chase', {});
    out.drag = Render.fxStats().sparksN - s0; out.hubs = v.wheelOff.filter(Boolean).length; P.vx = 0; P.vz = 0;   // (a wheel off: its hub scrapes too, on and off)
    // a hard knock from another car: dust and bits
    const f0 = Render.fxStats().total; P.fxCar = 9; P.contactX = P.x + Math.cos(P.h) * 2.2; P.contactZ = P.z + Math.sin(P.h) * 2.2; Render.frame(0.016, 1, P, 'chase', {});
    out.dust = Render.fxStats().total - f0;
    // knocked off: the piece onto the road, resting; then pushed out of the core's 40
    for (let k = 0; k < 20 && !P.lost.bumperR; k++) hit(P, [0.1, -1, 0]);
    out.lost = !!P.lost.bumperR;
    for (let k = 0; k < 240; k++) { R.step(1 / 120); if (k % 8 === 0) Render.frame(1 / 15, 1, P, 'chase', {}); }
    const d = R.debris.find(q => q.car === P.id && q.part === 'bumperR'); out.piece = !!(d && d.mesh && d.mesh.traverse); out.rest = !!(d && (d.rest || d.ground));
    if (d) { d.dead = true; R.debris.splice(R.debris.indexOf(d), 1); }
    for (let k = 0; k < 3; k++) Render.frame(1 / 30, 1, P, 'chase', {});
    out.kept = Render.crashInfo().kept; out.drawn = !!(d && d.mesh && d.mesh.parent);
    // rolling over (c.rl, as the core sets it): its black underside drawn while it rolls, gone after
    out.und0 = !!v.xUnd; P.rl = { t: 0.4, T: 1.2, turns: 1, dir: 1, H: 1, k: 0 }; Render.frame(0.016, 1, P, 'chase', {});
    out.und1 = !!(v.xUnd && v.xUnd.visible); out.undTris = v.xUnd ? v.xUnd.geometry.attributes.position.count / 3 : 0;
    delete P.rl; Render.frame(0.016, 1, P, 'chase', {}); out.und2 = !!(v.xUnd && v.xUnd.visible);
    return out; }, hitFn);
  const PO = pd.on.r, PF = pd.off.r;
  T.check('parts: a rear bumper knocked loose drags on the road throwing sparks (off: only a hub\'s, if a wheel is off)', PO.ajar && PF.ajar && PO.hubs === PF.hubs && PO.drag > PF.drag + 9 && (PF.hubs || PF.drag === 0), JSON.stringify({ on: [PO.ajar, PO.drag, PO.hubs], off: [PF.ajar, PF.drag, PF.hubs] }));
  T.check('dust: a hard knock throws dust and bits (more than off)', PO.dust > PF.dust + 6, JSON.stringify({ on: PO.dust, off: PF.dust }));
  T.check('parts: knocked off, the piece lies on the road and, pushed out of the core\'s 40, stays drawn (off: freed)', PO.lost && PO.piece && PO.rest && PO.kept === 1 && PO.drawn && PF.lost && PF.kept === 0 && !PF.drawn, JSON.stringify({ on: PO, off: PF }));
  T.check('rolling over: the black underside drawn only while the car rolls', !PO.und0 && PO.und1 && PO.undTris > 30 && !PO.und2, JSON.stringify({ before: PO.und0, rolling: PO.und1, tris: PO.undTris, after: PO.und2 }));
  T.check('parts / dust / drag: no page errors', !pd.on.errors.length && !pd.off.errors.length, pd.on.errors.concat(pd.off.errors).slice(0, 3).join(' | '));

  // 9. the Kolibri's damage table (the user's: 12 directions x 3 strengths; Render xTabHit), each scene on the car built afresh
  const kt = await run({ xBody: 1, xPaint: 1, xParts: 1, carDet: 'normal', carId: 'kolibri' }, (hs) => {
    const hit = eval(hs), g = window.__game, R = g.race, P = R.player, out = {}, me = () => Render.crashInfo().cars.find(q => q.player);
    for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
    const settle = (n) => { for (let k = 0; k < (n || 12); k++) Render.frame(0.05, 1, P, 'chase', {}); };
    const scene = (hits, d0) => { R.repairCar(P); if (d0) P.dmg = d0; Render.frame(0.016, 1, P, 'chase', {}); const g0 = Render.crashInfo().ground; for (const h of hits) { hit(P, h); settle(); } const x = me().xt; return Object.assign({}, x, { ground: Render.crashInfo().ground - g0, lost: Object.keys(P.lost), win: P.winOut.slice(), dz: P.dz.slice(), dmg: P.dmg }); };
    // knock after knock at one place till that side's damage breaks its glass (at most 30), then on to 12 more: the glass after each
    const till = (h, k0) => { R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); const o = []; for (let k = 0, b = 0; k < 30 && b < 12; k++) { hit(P, h); settle(3); if (P.winOut[k0]) b++; o.push({ panes: Object.assign({}, me().xt.panes), win: P.winOut.slice(), dz: P.dz.slice(), dmg: P.dmg }); if (P.dmg >= 0.99) break; } return o; };
    // (from 70 %, d0: the table's parts hang and come off as it has them; under it the face and the tail stay, Core.maskHeld)
    out.fs = scene([[0.3, 1, 0]]); out.fm = scene([[0.15, 1, 0]]); out.fl = scene([[0.05, 1, 0]]);
    out.till = [till([0.1, 1, 0], 0), till([0.1, -1, 0], 1), till([0.1, 0, -1], 2), till([0.1, 0, 1], 3)];
    R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); for (let k = 0; k < 30 && !P.winOut[0]; k++) { hit(P, [0.1, 1, 0]); settle(3); } settle();
    { const v = Render.viewOf(P), Q = v.xtP && v.xtP.W, D = Q && v.xtO ? v.xtO.cx.getImageData(Q.ox, Q.oy, Q.W, Q.H).data : null; let top = 0, bot = 0;   // (its hole: in the picture the top half's, not the bottom's)
      if (D) for (let y = 0; y < Q.H; y++) for (let x = 0; x < Q.W; x++) if (D[(y * Q.W + x) * 4 + 3] < 128) { if (y < Q.H / 2) top++; else bot++; }
      out.hole = { top, bot, st: Q && Q.st }; }
    out.fs7 = scene([[0.3, 1, 0]], 0.7); out.fm7 = scene([[0.15, 1, 0]], 0.7);
    // the nose knocked again and again to ~60 %: its end no deeper than 0.3 m (the roof field's own points apart), nothing of the face loose,
    // the bonnet whole; then at 70 % one more: deeper
    { R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); out.n6 = [];
      const endMax = () => { const v = Render.viewOf(P), xc = v.xc, a = v.body.geometry.attributes.position.array, Rr = xc.rest, n = Rr.length / 3, skip = new Uint8Array(n), G = xc.rf && xc.rf.G, dv = v.kit && v.kit.deadV;
        if (G) { for (let k = 0; k < G.nS; k++) skip[G.sI[k]] = 1; for (let k = 0; k < G.nL; k++) skip[G.lI[k]] = 1; for (let k = 0; k < G.nF; k++) skip[G.fI[k]] = 1; for (const Q of G.rid) for (const [s0, s1] of Q.ranges) skip.fill(1, s0, s1); }
        let mx = 0; for (let i = 0; i < n; i++) { if (skip[i] || (dv && dv[i])) continue; const d = Math.hypot(a[i * 3] - Rr[i * 3], a[i * 3 + 1] - Rr[i * 3 + 1], a[i * 3 + 2] - Rr[i * 3 + 2]); if (d > mx) mx = d; } return +mx.toFixed(4); };
      for (const w of [0, 0.3, -0.3, 0.15, -0.15, 0]) { hit(P, [0.1, 1, w]); settle(); const x = me(); out.n6.push({ dmg: +P.dmg.toFixed(3), end: endMax(), d: Math.max(0, ...x.cl.map(q => q.d)), ajar: x.xt.ajar, dead: x.xt.dead, torn: x.torn }); }
      P.dmg = Math.max(P.dmg, 0.7); hit(P, [0.1, 1, 0]); settle(); const x = me(); out.n7 = { dmg: +P.dmg.toFixed(3), end: endMax(), d: Math.max(0, ...x.cl.map(q => q.d)), ajar: x.xt.ajar, dead: x.xt.dead }; }
    out.bl = scene([[0.05, -1, 0]]); out.slm = scene([[0.3, 0, -1]]); out.srf = scene([[0.3, 0.4, 1]]); out.slf = scene([[0.15, 0.45, -1]]);
    // the mirror (the user's): its glass cracks on a light hit by it, breaks on a medium one (the mirror half folded back), a hard one presses
    // it flat in against the body; struck as hard there again it comes off
    out.ml = scene([[0.05, 0.45, -1]]); out.mf = scene([[0.3, 0.45, -1], [0.3, 0.45, -1]]);
    { R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); const v = Render.viewOf(P), U = v.body.geometry.userData, Rm = U.ranges.mirrorL, a = v.body.geometry.attributes.position.array, M = U.ranges.mirrorL.mir;
      const ext = () => { let zo = 1e9; for (let i = Rm.o[0]; i < Rm.o[1]; i++) zo = Math.min(zo, a[i * 3 + 2]); return zo; };   // (its outermost point: the left's most negative z)
      const z0 = ext(); hit(P, [0.3, 0.45, -1]); settle(); out.press = { before: +z0.toFixed(3), after: +ext().toFixed(3), mir: !!M, nan: Array.from(a.subarray(Rm.o[0] * 3, Rm.o[1] * 3)).some(q => !Number.isFinite(q)) }; }
    // again and again from behind (light, apart): 2. the rear lamp, 3. the spoiler hangs, 4. off (the
    // spoiler from 70 %, d0; under it it stays: the user's 2B; the first knock breaks the nearer rear lamp: 1B)
    for (const [key, d0] of [['rear', 0], ['rear7', 0.7]]) {
      R.repairCar(P); if (d0) P.dmg = d0; Render.frame(0.016, 1, P, 'chase', {}); out[key] = []; const g0 = Render.crashInfo().ground;
      for (let k = 0; k < 4; k++) { hit(P, [0.05, -1, 0.1]); settle(); const x = me().xt; out[key].push({ panes: Object.assign({}, x.panes), win: P.winOut.slice(), dz: P.dz.slice(), dmg: P.dmg, lamp2: x.lamps[2], lamp3: x.lamps[3], hang: x.ajar.includes('spoiler'), off: x.dead.includes('spoiler') }); }
      out[key + 'Ground'] = Render.crashInfo().ground - g0; }
    // a mirror the core knocks off breaks no glass by itself
    R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); P.lost.mirrorL = 1; settle(); out.mir = Object.assign({}, me().xt, { win: P.winOut.slice(), dz: P.dz.slice(), dmg: P.dmg });
    // its broken glass: one mesh of its own, the body's triangles of those panes left out of the body (their colour's red -1)
    R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); for (let k = 0; k < 30 && !P.winOut[0]; k++) hit(P, [0.1, 1, 0]); settle(); const v = Render.viewOf(P), col = v.body.geometry.attributes.color.array, W = v.xtP && v.xtP.W;
    out.mesh = { idx: me().xt.idx, cut: me().xt.cut, out: W ? W.tris.every(t => col[t * 9] === -1) : false, meshes: v.xtO ? v.bodyG.children.filter(m => m === v.xtO.mesh).length : 0, full: v.body.geometry.drawRange.count === v.body.geometry.userData.N };
    let bad = 0; const a = v.body.geometry.attributes.position.array; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++; out.nan = bad;
    return out; }, hitFn);
  const KT = kt.r;
  T.check('Kolibri: front, strong: the windscreen alone broken, from 70 % every pane; both head lamps, off; from 70 % the bonnet hangs and the bumper is off, under it both stay on (the user\'s 2B)',
    only(KT.fs, 'W') && only(KT.fs7, ALL6) && KT.fs.lamps[0] && KT.fs.lamps[1] && ['headL', 'headR'].every(n => KT.fs.dead.includes(n)) && !KT.fs.ajar.includes('hood') && !KT.fs.dead.includes('bumperF')
    && KT.fs7.ajar.includes('hood') && ['bumperF', 'headL', 'headR'].every(n => KT.fs7.dead.includes(n)), JSON.stringify({ fs: KT.fs, fs7: KT.fs7 }));
  T.check('Kolibri: front, medium: the windscreen alone broken, from 70 % every pane; both head lamps; from 70 % the bumper hangs, under it it stays on', only(KT.fm, 'W') && only(KT.fm7, ALL6) && !KT.fm.ajar.length && KT.fm.lamps[0] && KT.fm.lamps[1] && !KT.fm.dead.length && KT.fm7.ajar.includes('bumperF') && !KT.fm7.dead.length, JSON.stringify({ fm: KT.fm, fm7: KT.fm7 }));
  T.check('Kolibri: front, light: the windscreen alone broken; nothing hangs; one head lamp broken, the nearer one (the first knock on the front: the user\'s 1B)', only(KT.fl, 'W') && !KT.fl.ajar.length && KT.fl.lamps.slice(0, 2).filter(Boolean).length === 1 && KT.fl.lamps[1] && !KT.fl.lamps[2] && !KT.fl.lamps[3], JSON.stringify(KT.fl));
  T.check('Kolibri: the nose knocked again and again to ~60 %: its end no deeper than 0.3 m, nothing of the face loose, the bonnet whole (the user\'s 3B); at 70 % the next knock deeper',
    KT.n6.every(q => q.dmg < 0.7 && q.end <= 0.3 + 1e-3 && q.d <= 0.3 + 1e-6 && !q.ajar.some(n => /^(bumperF|hood)$/.test(n)) && !q.dead.some(n => /^(bumperF|hood)$/.test(n)) && !q.torn) && KT.n6[5].dmg >= 0.5 && KT.n6[5].end > 0.2 && KT.n7.d > 0.3 + 1e-3 && KT.n7.end > KT.n6[5].end + 0.02,
    JSON.stringify({ n6: KT.n6, n7: KT.n7 }));
  T.check('Kolibri: a broken pane\'s glass gone from its top, its lower part still in the frame', KT.hole.st === 0.5 && KT.hole.top > 500 && KT.hole.top > KT.hole.bot * 3, JSON.stringify(KT.hole));
  T.check('Kolibri: the bonnet\'s ridge: a strong front hit higher than a medium one, none on a light one', KT.fs.rg === 1 && KT.fm.rg === 0.5 && KT.fl.rg === 0 && KT.fm.bent.hoodUp > 0.04 && KT.fs.bent.hoodUp > KT.fm.bent.hoodUp + 0.03 && KT.fl.bent.hoodUp < 0.02, JSON.stringify({ strong: KT.fs.bent.hoodUp, medium: KT.fm.bent.hoodUp, light: KT.fl.bent.hoodUp }));
  T.check('Kolibri: rear, light: a tyre still burning from the scene before, so a wheel comes off and every pane goes with it, each at the share of its side\'s damage (a rear knock alone: »from behind again and again«); the bumper in a V (~10 cm in the middle), the spoiler bent down in the middle',
    KT.bl.lost.some(n => /^wheel/.test(n)) && only(KT.bl, ALL6) && KT.bl.bent.bumper[0] > 0.07 && KT.bl.bent.bumper[0] > KT.bl.bent.bumper[1] + 0.05 && KT.bl.bent.spoiler[0] > 0.06 && KT.bl.bent.spoiler[0] > KT.bl.bent.spoiler[1] + 0.04, JSON.stringify(KT.bl));
  T.check('Kolibri: a side hit never breaks the rear window; the right side the left\'s mirrored (front side, strong: that side\'s glass and one pane more, the windscreen; its mirror off, its head lamp)',
    !KT.slm.panes.R && !KT.srf.panes.R && !KT.slf.panes.R && only(KT.srf, 'DR,QR,W') && KT.srf.mir.fold.mirrorR === 90 && KT.srf.mir.glass.R === 1 && KT.srf.lamps[1] && only(KT.slm, 'QL,W') && !('DL' in KT.slm.panes) && ['doorL', 'mirrorL'].every(n => KT.slm.dead.includes(n)), JSON.stringify({ srf: KT.srf, slm: KT.slm }));
  T.check('Kolibri: left side by the mirror, medium: the front door\'s window alone broken, the mirror\'s glass broken, the mirror half folded back (the door stays shut)', only(KT.slf, 'DL') && KT.slf.mir.glass.L === 1 && KT.slf.mir.fold.mirrorL === 45 && !KT.slf.ajar.includes('doorL'), JSON.stringify(KT.slf));
  T.check('Kolibri: the mirrors: a light hit by one cracks its glass (the mirror stays out); a hard one presses it flat in against the body (its outer end 6 cm or more nearer the car); struck as hard there again it comes off',
    KT.ml.mir.glass.L === 0.5 && !KT.ml.mir.fold.mirrorL && KT.press.mir && KT.press.after > KT.press.before + 0.06 && !KT.press.nan && KT.mf.dead.includes('mirrorL'), JSON.stringify({ light: KT.ml.mir, press: KT.press, twice: KT.mf.dead }));
  T.check('Kolibri: from behind again and again (light): each time one pane more, the rear window first, then the rear side ones, then the windscreen; the right rear lamp at the first (the nearer one, the user\'s 1B), the left one whole; the spoiler stays on under 70 % (2B)',
    KT.rear.every((q, k) => only(q, ['R', 'QR,R', 'QL,QR,R', 'QL,QR,R,W'][k])) && KT.rear.every(q => q.lamp3 && !q.lamp2 && !q.hang && !q.off) && KT.rearGround === 0, JSON.stringify(KT.rear) + ' ground ' + KT.rearGround);
  T.check('Kolibri: from behind again and again from 70 %: every pane out at the first; 3. the spoiler hangs, 4. it is off and on the road',
    KT.rear7.every(q => only(q, ALL6)) && !KT.rear7[1].hang && KT.rear7[2].hang && !KT.rear7[2].off && KT.rear7[3].off && KT.rear7Ground >= 1, JSON.stringify(KT.rear7) + ' ground ' + KT.rear7Ground);
  T.check('Kolibri: knock after knock on one side: each breaks exactly one pane more, that side\'s own first, those out stay out, all six after the sixth and before the last; the upper half out, more with its side\'s damage, to the whole',
    KT.till.every((L, k) => { const K = [['W'], ['R'], ['DL', 'QL'], ['DR', 'QR']][k], st = L.map(q => q.panes[K[0]]);
      return L.length > 7 && L.every((q, j) => brk(q).length === Math.min(6, j + 1) && only(q, brk(q).join()) && (!j || brk(L[j - 1]).every(n => q.panes[n] >= L[j - 1].panes[n]))) && K.every((n, j) => brk(L[j]).includes(n)) && L[K.length - 1].panes[K[0]] === 0.5 && L.some(q => q.win[k]) && st.every((q, j) => !j || q >= st[j - 1]) && st[st.length - 1] === 1; }),
    JSON.stringify(KT.till.map((L, k) => L.map(q => q.dz[k].toFixed(2) + ':' + Object.entries(q.panes).map(e => e.join('')).join(' ')))));
  T.check('Kolibri: a mirror the core knocks off breaks no glass by itself', ruled(KT.mir) && !Object.keys(KT.mir.panes).length && KT.mir.dead.includes('mirrorL'), JSON.stringify(KT.mir));
  T.check('Kolibri: its broken glass one mesh of its own (the panes out of the body, the inside drawn), no NaN', KT.mesh.idx > 0 && KT.mesh.cut && KT.mesh.out && KT.mesh.meshes === 1 && KT.mesh.full && KT.nan === 0, JSON.stringify(KT.mesh) + ' NaN ' + KT.nan);
  T.check('Kolibri: no page errors', !kt.errors.length, kt.errors.slice(0, 3).join(' | '));
  // the table only the Kolibri's, only with its switches on
  const ko = await run({ carId: 'kolibri' }, () => { const P = window.__game.race.player, v = Render.viewOf(P); Core.applyDamage(P, 0.3, P.m.len / 2, 0); for (let k = 0; k < 6; k++) Render.frame(0.05, 1, P, 'chase', {});
    return { xt: Render.crashInfo().cars.find(q => q.player).xt, key: v.body.material.customProgramCacheKey(), mesh: !!v.xtO, panes: Core.panesOf(P.m).filter((q, i) => P.pane.out[i]).map(q => q.id).join(' '), pic: Object.keys(v.xpK || {}).join(' '), win: v.winBroken.join('') }; });
  const tt = await run({ xBody: 1 }, () => { const P = window.__game.race.player; return { xt: Render.crashInfo().cars.find(q => q.player).xt, key: Render.viewOf(P).body.material.customProgramCacheKey() }; });
  T.check('Kolibri off (the default): no table, the body\'s material as ever but for its side scrapes and its broken panes cut out (dirtyCarCgXS: XC.pane, on by default since 14. 12.; kolibri.test.mjs), the big knock at its nose one pane, the picture of the windscreen alone (Core.PANE, #2098 K103); another car with the switches on: no table either (its side scrapes and its own panes all the same)', ko.r.xt === null && ko.r.key === 'dirtyCarCgXS' && ko.r.mesh && ko.r.panes === 'W' && ko.r.pic === 'W' && ko.r.win === '1000' && tt.r.xt === null && tt.r.key === 'dirtyCarCgXS' && !ko.errors.length && !tt.errors.length, JSON.stringify({ off: ko.r, tornado: tt.r }));

  // 10. the cars being reworked (the Medved, the Kozorog, the Lev R): the table theirs too (the spoiler: a wing where the car has one);
  // a crushed end caves the roof in, the harder the knock the deeper (the roof's own top, what lies on it left out); the doors by their
  // drawn shut lines (four on the Medved and the Kozorog, two on the Lev R)
  for (const id of ['kozorog', 'lev', 'medved']) {
    const ct = await run({ xBody: 1, xPaint: 1, xParts: 1, carDet: 'normal', carId: id }, (hs) => {
      const hit = eval(hs), g = window.__game, R = g.race, P = R.player, out = {}, me = () => Render.crashInfo().cars.find(q => q.player);
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      // a door's glass is its side's pane whichever way a triangle of it faces (render.js findGlass: the wedge of a door window's warped front quad faces
      // up or forward, by its normal a triangle of the windscreen or of the rear window, yet it swings and falls with the door): of the glass in the doors'
      // ranges none in the windscreen's or the rear window's group (the view as built: nothing knocked yet, no part off)
      { const v = Render.viewOf(P), U = v.body.geometry.userData.ranges, where = new Map(), gl = { all: 0, own: 0, wr: 0, other: 0 }; v.glassTris.forEach((G, k) => { for (const t of G) where.set(t, k); });
        for (const n in U) { if (!/^door/.test(n)) continue; for (const q of [U[n].o, U[n].i]) if (q && q[1] > q[0]) for (let t = q[0] / 3; t < q[1] / 3; t++) { const k = where.get(t); if (k === undefined) continue;
          gl.all++; if (k < 2) gl.wr++; else if (k === (/L$/.test(n) ? 2 : 3)) gl.own++; else gl.other++; } }
        out.gl = gl; }
      const settle = () => { for (let k = 0; k < 12; k++) Render.frame(0.05, 1, P, 'chase', {}); };
      const scene = (h, d0) => { R.repairCar(P); if (d0) P.dmg = d0; Render.frame(0.016, 1, P, 'chase', {}); hit(P, h); settle(); const x = me(); return { panes: x.xt && x.xt.panes, win: P.winOut.slice(), dz: P.dz.slice(), dmg: P.dmg, ajar: x.xt && x.xt.ajar, dead: x.xt && x.xt.dead, lamps: x.xt && x.xt.lamps, roof: x.roof, rf: x.rf && { lref: x.rf.lref, rlim: x.rf.rlim } }; };
      out.fs = scene([0.3, 1, 0]); out.bl = scene([0.05, -1, 0]); out.bm = scene([0.15, -1, 0]); out.bs = scene([0.3, -1, 0]); out.bm7 = scene([0.15, -1, 0], 0.7);
      out.fl = scene([0.05, 1, 0.3]); out.rl = scene([0.05, -1, -0.3]);   // (the first knock on an end: its nearer lamp, the user's 1B)
      out.wing = !!Render.viewOf(P).body.geometry.userData.ranges.wing;
      // the doors (docs/trki-realizem.md, »Vrata v poškodbah«): a blow on the middle of the side ahead of the drawn shut line is the front door's,
      // behind it the rear door's (a four-door car: door2L / door2R, whole, with its own glass); a two-door car has its one door for both
      out.d2 = !!Render.viewOf(P).body.geometry.userData.ranges.door2L;
      out.df = scene([0.15, 0.1, -1]); out.dr = scene([0.15, -0.2, -1]);
      if (out.d2) { out.dfs = scene([0.3, 0.1, -1]); out.drs = scene([0.3, -0.2, -1]); out.drR = scene([0.15, -0.2, 1]); }
      // both sides knocked on both doors: every door open, nothing cut out of a quarter (the computed rear door is not for these cars)
      { R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); for (const w of [-1, 1]) for (const u of [0.1, -0.2]) { hit(P, [0.15, u, w]); settle(); }
        const K = Render.viewOf(P).kit; out.sd = { ajar: Object.keys(K.ajar), dead: Object.keys(K.dead), xOpen: !!K.xOpen, rearDoors: me().rearDoors }; }
      // the nose knocked again and again to ~60 %: its end no deeper than 0.3 m (the roof field's own points apart), nothing of the face loose (3B, 2B)
      { R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); out.n6 = [];
        const endMax = () => { const v = Render.viewOf(P), xc = v.xc, a = v.body.geometry.attributes.position.array, Rr = xc.rest, n = Rr.length / 3, skip = new Uint8Array(n), G = xc.rf && xc.rf.G, dv = v.kit && v.kit.deadV;
          if (G) { for (let k = 0; k < G.nS; k++) skip[G.sI[k]] = 1; for (let k = 0; k < G.nL; k++) skip[G.lI[k]] = 1; for (let k = 0; k < G.nF; k++) skip[G.fI[k]] = 1; for (const Q of G.rid) for (const [s0, s1] of Q.ranges) skip.fill(1, s0, s1); }
          let mx = 0; for (let i = 0; i < n; i++) { if (skip[i] || (dv && dv[i])) continue; const d = Math.hypot(a[i * 3] - Rr[i * 3], a[i * 3 + 1] - Rr[i * 3 + 1], a[i * 3 + 2] - Rr[i * 3 + 2]); if (d > mx) mx = d; } return +mx.toFixed(4); };
        for (const w of [0, 0.3, -0.3, 0.15, -0.15, 0]) { hit(P, [0.1, 1, w]); settle(); const x = me(); out.n6.push({ dmg: +P.dmg.toFixed(3), end: endMax(), ajar: x.xt.ajar, dead: x.xt.dead, torn: x.torn }); } }
      const a = Render.viewOf(P).body.geometry.attributes.position.array; let bad = 0; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++; out.nan = bad;
      return out; }, hitFn);
    // the pane nearest to a blow behind the shut line (lx -0.2), by the car's own list (sipe): the Medved's window behind the door is one long one with its middle at -0.62, so the door's (0.02) is nearer
    const NEAR = id === 'medved' ? { dr: 'DL', drR: 'DR', drs: 'DL,QL,W', gone: false } : { dr: 'QL', drR: 'QR', drs: 'DL,R', gone: true };
    const C = ct.r, rf = [C.bl, C.bm, C.bs].map(q => q.roof.mean);
    T.check(`${id}: the glass by the rule on a strong knock on the front (the windscreen alone) and a light one on the rear (the rear window alone)` + (C.wing ? '; rear medium: its wing hangs from 70 %, under it it stays on (the user\'s 2B, a wing for downforce too)' : ''),
      only(C.fs, 'W') && only(C.bl, 'R') && (!C.wing || (C.bm7.ajar.includes('wing') && !C.bm.ajar.includes('wing') && !C.bm.dead.includes('wing'))), JSON.stringify({ fs: gls(C.fs), bl: gls(C.bl), bm: C.bm.ajar, bm7: C.bm7.ajar }));
    T.check(`${id}: the first knock on the front breaks its nearer head lamp, on the rear its nearer rear lamp (the user's 1B)`, C.fl.lamps[1] && !C.fl.lamps[0] && C.rl.lamps[2] && !C.rl.lamps[3], JSON.stringify({ front: C.fl.lamps, rear: C.rl.lamps }));
    T.check(`${id}: the nose knocked again and again to ~60 %: its end no deeper than 0.3 m, the bumper and the bonnet neither hang nor off, the bonnet not torn (the user's 2B, 3B)`,
      C.n6.every(q => q.dmg < 0.7 && q.end <= 0.3 + 1e-3 && !q.ajar.some(n => /^(bumperF|hood)$/.test(n)) && !q.dead.some(n => /^(bumperF|hood)$/.test(n)) && !q.torn) && C.n6[5].dmg >= 0.5, JSON.stringify(C.n6));
    T.check(`${id}: from behind the roof caves in, the harder the knock the deeper (mean drop light < medium < strong, the strong one 3 cm or more; a caged roof 15 % of the deepest it can go)`, rf[0] > 0 && rf[0] < rf[1] && rf[1] < rf[2] && rf[2] >= Math.min(0.03, 0.15 * C.bs.rf.rlim) && C.bs.roof.max < 0.3, JSON.stringify([C.bl.roof, C.bm.roof, C.bs.roof, C.bs.rf]));
    T.check(`${id}: the doors: ${C.d2 ? 'four (a rear door of its own a side, door2L / door2R)' : 'two (no rear door)'}; a medium blow on the middle of the side ahead of the shut line: the front door hangs, its window alone broken` + (C.d2 ? '; behind the shut line: the rear door hangs, the front door shut; the same on the right' : '; further back still its one door'),
      C.d2 === (id !== 'lev') && only(C.df, 'DL') && C.df.ajar.includes('doorL') && !C.df.ajar.includes('door2L') && !C.df.dead.some(n => /^door/.test(n))
        && (C.d2 ? only(C.dr, NEAR.dr) && C.dr.ajar.includes('door2L') && !C.dr.ajar.includes('doorL') && !C.dr.dead.some(n => /^door/.test(n)) && only(C.drR, NEAR.drR) && C.drR.ajar.includes('door2R') && !C.drR.ajar.includes('doorR')
          : only(C.dr, 'QL' in C.dr.panes ? 'QL' : 'DL') && C.dr.ajar.includes('doorL') && !C.dr.dead.some(n => /^door/.test(n))), JSON.stringify({ d2: C.d2, df: [gls(C.df), C.df.ajar, C.df.dead], dr: [gls(C.dr), C.dr.ajar, C.dr.dead], drR: C.drR && [gls(C.drR), C.drR.ajar] }));
    if (C.d2) T.check(`${id}: a strong blow on a door takes that door off with its window, that side\'s other window and one pane more broken (the windscreen, the rear window), the other door of that side stays on`,
      only(C.dfs, 'QL,W') && !('DL' in C.dfs.panes) && C.dfs.dead.includes('doorL') && !C.dfs.dead.includes('door2L') && only(C.drs, NEAR.drs) && ('QL' in C.drs.panes) !== NEAR.gone && C.drs.dead.includes('door2L') && !C.drs.dead.includes('doorL'), JSON.stringify({ dfs: [gls(C.dfs), C.dfs.dead], drs: [gls(C.drs), C.drs.dead] }));
    T.check(`${id}: both sides knocked on both doors: every door open, none off, nothing cut out of a quarter (no computed rear door)`,
      (C.d2 ? ['doorL', 'door2L', 'doorR', 'door2R'] : ['doorL', 'doorR']).every(n => C.sd.ajar.includes(n)) && !C.sd.dead.some(n => /^door/.test(n)) && !C.sd.xOpen && C.sd.rearDoors === null, JSON.stringify(C.sd));
    T.check(`${id}: a door's glass is its side's pane whichever way a triangle of it faces: none of it in the windscreen's or the rear window's group`,
      C.gl.all >= 2 * (C.d2 ? 4 : 2) && C.gl.own === C.gl.all && !C.gl.wr && !C.gl.other, JSON.stringify(C.gl));
    T.check(`${id}: no NaN, no page errors`, C.nan === 0 && !ct.errors.length, ct.errors.slice(0, 3).join(' | '));
  }

  // the computed rear door of a view drawn afresh in a race under way (Render.attachRace on a damaged car): the front door swings open
  // in the view's first frame, before the car has a damage field (one car a frame gets it: xInit) and before the field made later, which
  // has the door swung; the rear door all the same turns about the front door's rear edge as shut (kitLoosen keeps it), where a knock's does
  {
    const fr = await run({ xBody: 1, xParts: 1, carDet: 'normal' }, (hs) => {
      const hit = eval(hs), g = window.__game, R = g.race, P = R.player;
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      const door = () => { const v = Render.viewOf(P), K = v.kit, U = v.body.geometry.userData, Q = U.ranges.quarterL, a = v.body.geometry.attributes.position.array, dv = K.deadV, b = [1e9, -1e9, 1e9, -1e9]; let n = 0;
        if (dv) for (let i = Q.o[0]; i < Q.o[1]; i++) if (dv[i]) { n++; b[0] = Math.min(b[0], a[i * 3]); b[1] = Math.max(b[1], a[i * 3]); b[2] = Math.min(b[2], a[i * 3 + 2]); b[3] = Math.max(b[3], a[i * 3 + 2]); }
        return { xc: !!v.xc, rd: K.xRD ? K.xRD.slice() : [0, 0], n, b: b.map(q => +q.toFixed(3)), sh: Render.crashInfo().shards, panes: v.xtP && v.xtP.QL ? v.xtP.QL.st : 0 }; };
      { const D = Render.viewOf(P).body.geometry, Q = D.userData.ranges.doorL, a = D.attributes.position.array; var edge = 1e9; for (let i = Q.o[0]; i < Q.o[1]; i++) edge = Math.min(edge, a[i * 3]); }
      for (let k = 0; k < 8 && !door().rd[0]; k++) { hit(P, [0.15, 0.1, -1]); for (let j = 0; j < 6; j++) Render.frame(0.05, 1, P, 'chase', {}); }
      const out = { edge: +edge.toFixed(3), live: door() };
      Render.attachRace(R); Render.frame(0.016, 1, P, 'chase', {}); out.f1 = door();
      for (let j = 0; j < 30; j++) Render.frame(0.016, 1, P, 'chase', {}); out.f30 = door();
      return out; }, hitFn);
    const F = fr.r, near = (A, B) => A.every((q, k) => Math.abs(q - B[k]) < 0.03);
    T.check('rear door of a view drawn afresh mid-race (the front door open before the damage field is made): cut out and turned where a knock\'s is, about the front door\'s rear edge as shut; the same after the field is made',
      F.live.rd[0] === 1 && F.live.n > 50 && F.f1.rd[0] === 1 && !F.f1.xc && F.f30.xc && F.f1.n === F.live.n && near(F.f1.b, F.live.b) && near(F.f30.b, F.live.b) && Math.abs(F.f1.b[1] - F.edge) < 0.02 && !fr.errors.length, JSON.stringify(F) + ' ' + fr.errors.slice(0, 3).join(' | '));
    T.check('a view drawn afresh mid-race: its rear door\'s pane broken again, no glass laid on the road again (what it had broken already is no news)',
      F.live.sh > 0 && F.f1.sh === 0 && F.f30.sh === 0 && F.f30.panes >= 0.5 && F.f30.panes === F.live.panes, JSON.stringify({ live: F.live.sh, f1: F.f1.sh, f30: F.f30.sh, panes: [F.live.panes, F.f30.panes] }));
  }

  // the pit crew's repair shuts the computed rear door with the front one (repTrim: its panel as built again), before the car is built
  // afresh at the end; a pane fallen out of it stays out till then (its facets collapsed: left out here)
  {
    const rp = await run({ xBody: 1, xParts: 1, carDet: 'normal' }, (hs) => {
      const hit = eval(hs), g = window.__game, R = g.race, P = R.player;
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      const st = () => { const v = Render.viewOf(P), K = v.kit, Q = v.body.geometry.userData.ranges.quarterL, a = v.body.geometry.attributes.position.array, dv = K.deadV; let z = 0, n = 0;
        for (let t = Q.o[0] / 3; t < Q.o[1] / 3; t++) { const o = t * 9; if (a[o] === a[o + 3] && a[o] === a[o + 6] && a[o + 2] === a[o + 5] && a[o + 2] === a[o + 8]) continue;
          for (let q = 0; q < 3; q++) { z = Math.min(z, a[o + q * 3 + 2]); if (dv && dv[t * 3 + q]) n++; } }
        return { rd: K.xRD ? K.xRD.slice() : null, xOpen: !!K.xOpen, ajar: Object.keys(K.ajar).filter(q => /door/.test(q)), n, z: +z.toFixed(3), rep: !!v.rep }; };
      const out = { intact: st() }, v0 = Render.viewOf(P);
      for (let k = 0; k < 8 && !st().xOpen; k++) { hit(P, [0.15, 0.1, -1]); for (let j = 0; j < 6; j++) Render.frame(0.05, 1, P, 'chase', {}); }
      out.live = st(); P.pitState = 'repair'; P.pitDur = 10;
      for (let k = 0; k <= 99 && !out.shut; k++) { P.pitT = k / 10; Render.frame(0.016, 1, P, 'chase', {}); const s = st(); if (k === 80) out.u80 = s; if (!s.ajar.length) { out.shut = s; out.u = Core.repairU(P); } }
      out.same = Render.viewOf(P) === v0; out.trim = Core.REPAIR.trim; return out; }, hitFn);
    const Q = rp.r;
    T.check('pit repair: the computed rear door shuts with the front one (its panel as built again, nothing of it left turned out), before the car is built afresh',
      Q.live.xOpen && Q.live.rd[0] === 1 && Q.live.z < Q.intact.z - 0.2 && Q.live.n > 50 && Q.u80 && Q.u80.xOpen && Q.shut && Q.same && Q.shut.rep && Q.u >= Q.trim && Q.u < 1 && Q.shut.rd === null && !Q.shut.xOpen && Q.shut.n === 0 && Math.abs(Q.shut.z - Q.intact.z) < 0.01 && !rp.errors.length, JSON.stringify(Q) + ' ' + rp.errors.slice(0, 3).join(' | '));
  }

  // a narrow quarter (the Jezek: under 0.55 m from the front door's rear edge to the rear arch) is no door: the front door opens, nothing
  // is cut out of the quarter behind it (the Tornado's 0.56 m is: the checks above)
  {
    const nq = await run({ xBody: 1, xParts: 1, carDet: 'normal', carId: 'jezek' }, (hs) => {
      const hit = eval(hs), g = window.__game, R = g.race, P = R.player;
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      for (let k = 0; k < 8 && !Render.viewOf(P).kit.ajar.doorL; k++) { hit(P, [0.15, 0.1, -1]); for (let j = 0; j < 6; j++) Render.frame(0.05, 1, P, 'chase', {}); }
      for (let j = 0; j < 6; j++) Render.frame(0.05, 1, P, 'chase', {});
      const v = Render.viewOf(P), K = v.kit, Q = v.body.geometry.userData.ranges.quarterL, dv = K.deadV; let n = 0; if (dv && Q) for (let i = Q.o[0]; i < Q.o[1]; i++) if (dv[i]) n++;
      return { ajar: Object.keys(K.ajar), xOpen: !!K.xOpen, q: !!Q, d2: !!v.body.geometry.userData.ranges.door2L, n }; }, hitFn);
    const Q = nq.r;
    T.check('Jezek (a narrow quarter): its front door opens, nothing cut out of the quarter behind it (xOpen false, none of its points turned)',
      Q.q && !Q.d2 && Q.ajar.includes('doorL') && !Q.xOpen && Q.n === 0 && !nq.errors.length, JSON.stringify(Q) + ' ' + nq.errors.slice(0, 3).join(' | '));
  }

  // the Gams (a narrow quarter too): its side window reaches behind the front door's shut line, so the facets of that pane fallen out
  // lie in the quarter's range (collapsed, K.deadV: broken glass, 12 facets = 36 points); none of the quarter's dead points is anything
  // else (no panel cut out or turned: xOpen false, no list of a rear door's facets)
  {
    const gq = await run({ xBody: 1, xParts: 1, carDet: 'normal', carId: 'gams' }, (hs) => {
      const hit = eval(hs), g = window.__game, R = g.race, P = R.player;
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      for (let k = 0; k < 8 && !Render.viewOf(P).kit.ajar.doorL; k++) { hit(P, [0.15, 0.1, -1]); for (let j = 0; j < 6; j++) Render.frame(0.05, 1, P, 'chase', {}); }
      for (let j = 0; j < 6; j++) Render.frame(0.05, 1, P, 'chase', {});
      const v = Render.viewOf(P), K = v.kit, Q = v.body.geometry.userData.ranges.quarterL, dv = K.deadV, a = v.body.geometry.attributes.position.array, pt = new Set(); let n = 0, glass = 0, flat = 0;
      for (const p of Object.values(v.xtP || {})) if (p.st) for (const t of p.tris) pt.add(t);
      if (dv && Q) for (let t = Q.o[0] / 3; t < Q.o[1] / 3; t++) { if (!dv[t * 3]) continue; const o = t * 9; n++; if (pt.has(t)) glass++; if (a[o] === a[o + 3] && a[o] === a[o + 6] && a[o + 1] === a[o + 4] && a[o + 1] === a[o + 7] && a[o + 2] === a[o + 5] && a[o + 2] === a[o + 8]) flat++; }
      return { ajar: Object.keys(K.ajar), xOpen: !!K.xOpen, rdt: !!(K.xRDt && K.xRDt[0]), q: !!Q, n, glass, flat }; }, hitFn);
    const Q = gq.r;
    T.check('Gams (a narrow quarter, its side window reaching into it): its front door opens, nothing cut out of the quarter; the quarter\'s only dead points are a broken pane\'s fallen facets (collapsed, none turned out)',
      Q.q && Q.ajar.includes('doorL') && !Q.xOpen && !Q.rdt && Q.glass === Q.n && Q.flat === Q.n && Q.n <= 40 && !gq.errors.length, JSON.stringify(Q) + ' ' + gq.errors.slice(0, 3).join(' | '));
  }

  // P4 · a knock's mark: against a wall grey (XSRC_WALL), against a car its paint, with Iskre izklop (c.fxQ) too; a view built again
  // mid-race (Render.setCrash: Detajli avtov) takes its dents again with their marks and its crumple zone (the dent log's xcol, xsp)
  {
    const pm = await run({ xBody: 1, xPaint: 1, xParts: 1, carDet: 'normal' }, () => {
      const g = window.__game, R = g.race, P = R.player, O = R.cars.find(c => c !== P && c.color != null && c.color !== P.color), out = {};
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      const mark = (sd) => { const xc = Render.viewOf(P).xc, r = xc.rest; let b = -1, n = 0; if (xc.tw) for (let i = 0; i < xc.tw.length; i++) if (xc.tw[i] > 0 && r[i * 3 + 2] * sd > 0.35 * P.m.wid && Math.abs(r[i * 3] - 0.05 * P.m.len) < 0.15 * P.m.len) { n++;   /* (about the side knock: the head-on one after it marks the nose) */ if (b < 0 || xc.tw[i] > xc.tw[b]) b = i; }
        return { n, c: b < 0 ? null : [xc.tc[b * 3], xc.tc[b * 3 + 1], xc.tc[b * 3 + 2]] }; };
      const col = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
      P.fxWall = 8; Core.applyDamage(P, 0.12, 0.1 * P.m.len / 2, -P.m.wid / 2); Render.frame(0.016, 1, P, 'chase', {}); out.wall = mark(-1); out.grey = col(0x9c9c98);
      P.fxCar = 8; P.fxQ = 1; P.contactX = O.contactX = P.x + 0.37; P.contactZ = O.contactZ = P.z + 0.41; Core.applyDamage(P, 0.12, 0.1 * P.m.len / 2, P.m.wid / 2); Render.frame(0.016, 1, P, 'chase', {}); out.car = mark(1); out.paint = col(O.color);
      P.fxWall = 16; Core.applyDamage(P, 0.15, P.m.len / 2, 0.3 * P.m.wid / 2); Render.frame(0.016, 1, P, 'chase', {});
      const v0 = Render.viewOf(P); out.cz0 = v0.xc.cz ? +v0.xc.cz.Lt.toFixed(3) : 0;
      Render.setCrash({ body: 1, paint: 1, parts: 1, detail: 'full' }); for (let j = 0; j < 40; j++) Render.frame(0.016, 1, P, 'chase', {});
      const v1 = Render.viewOf(P); out.again = v1 !== v0; out.left = v1.dRe ? v1.dRe.length : 0; out.cz1 = v1.xc && v1.xc.cz ? +v1.xc.cz.Lt.toFixed(3) : 0; out.wall1 = v1.xc ? mark(-1) : null; out.car1 = v1.xc ? mark(1) : null;
      return out; });
    const M = pm.r, same = (a, b) => !!a && a.every((q, k) => Math.abs(q - b[k]) < 0.02);
    T.check('P4 mark: a knock against a wall leaves its grey on the points it moved; a knock against a car that car\'s paint, with Iskre izklop too',
      M.wall.n > 10 && same(M.wall.c, M.grey) && M.car.n > 10 && same(M.car.c, M.paint) && !same(M.paint, M.grey), JSON.stringify(M));
    T.check('P4, P6: a view built again mid-race keeps its dents\' marks and its crumple zone',
      M.cz0 >= 0.4 && M.again && M.left === 0 && Math.abs(M.cz1 - M.cz0) < 0.01 && M.wall1 && M.wall1.n > 10 && same(M.wall1.c, M.grey) && M.car1.n > 10 && same(M.car1.c, M.paint) && !pm.errors.length, JSON.stringify(M) + ' ' + pm.errors.slice(0, 3).join(' | '));
  }

  // the two-door Ris (not a table car): both sides knocked on the door and behind it: its one door a side opens, nothing is cut out of its
  // quarter (the computed rear door is not for a two-door car: the user's decision of 16. 11. 2026, docs/trki-realizem.md, »Vrata v poškodbah«)
  {
    const rr = await run({ xBody: 1, xParts: 1, carDet: 'normal', carId: 'ris' }, (hs) => {
      const hit = eval(hs), g = window.__game, R = g.race, P = R.player;
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      for (const w of [-1, 1]) for (const u of [0.1, -0.2]) { hit(P, [0.15, u, w]); for (let k = 0; k < 12; k++) Render.frame(0.05, 1, P, 'chase', {}); }
      const v = Render.viewOf(P), K = v.kit, a = v.body.geometry.attributes.position.array; let bad = 0; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++;
      return { ajar: Object.keys(K.ajar), xOpen: !!K.xOpen, rearDoors: Render.crashInfo().cars.find(q => q.player).rearDoors, d2: !!v.body.geometry.userData.ranges.door2L, nan: bad }; }, hitFn);
    const Q = rr.r;
    T.check('Ris (two doors): both sides knocked on the door and behind it: its doors open, nothing cut out of a quarter (no rear door, xOpen false), no NaN, no page errors',
      !Q.d2 && Q.ajar.includes('doorL') && Q.ajar.includes('doorR') && !Q.xOpen && Q.rearDoors === null && Q.nan === 0 && !rr.errors.length, JSON.stringify(Q) + ' ' + rr.errors.slice(0, 3).join(' | '));
  }
  }   // (part 1)

  if (DEL === 2) {   // points 11, P6 (12), 7

  // 11. the roof field (the user's: seen from above, the roof more caved in after every crash, on every closed car, never through the
  // seats or the driver): 10 knocks from all sides (the 8th a rollover's roof contact, as core.js does it), each a visible step down while
  // the roof is far from its limit and still a step as it nears it (the budget lasts: no wall after five or six), no point past its own
  // limit, no roof facet turned over, the clearance over what is in the way kept (Goljat's outer cage a few cm under its roof too), the
  // posts' tops never through it, nothing in the way lifted; the same field every time (hash); a hard landing too. Two of the 11 (the
  // player's dense body) as well; a rival's coarse body (the Kolibri's, Normalni) through the knocks twice over. After the knocks the
  // roof's paint (the user's: the cave-in reads from above and from behind): each point of its shell darker by its drop over the deepest
  // any of them can go (60 % at that), on the colour the paint gives it there (its folds, its scrapes), never lighter, never into or
  // through a glass colour as the shader sees one, a point not sunk as the paint gives it, the rest of the body too, the lining and the
  // posts as built (darkFn); then a pit stop's repair (the crew's work stepped as repair.test.mjs does it) brings the colours back to the
  // car's as built, and Race.repairCar builds it afresh in them
  const RSEQ = [[0.15, -1, 0], [0.15, 1, -0.6], [0.15, 0.1, -1], [0.15, -1, 0.6], [0.3, 1, 0], [0.3, 0, 1], [0.05, -1, -0.6], 'top', [0.15, 1, 0.6], [0.15, -0.1, 1]], NK = RSEQ.length;
  // the crew's repair stepped by hand (repair.test.mjs) on the car Q (frames(k): k frames drawn): the painted points' colours against the
  // car's as built (xc.col0), the roof's and all of them, before, through it and after (Race.repairCar: built afresh); and at every one of
  // its 16 steps (REPAIR_N; the middle of each, and 0, 0.3, 0.65, 0.95) the roof shell's points (nNew) and the area (in plan) of its facets,
  // their colours interpolated (newA, of roofA), the body's shader takes for glass that it took for glass neither in the dent nor as built
  // (black paint's way back from its brown-black: never straight through KIT_GL2; repShell)
  const pitFn = `(Q, frames) => { const R = window.__game.race, v0 = Render.viewOf(Q), xc = v0.xc, G = xc.rf.G, C0 = xc.col0, K = v0.kit, pos = v0.body.geometry.attributes.position.array;
    const diff = (a, shell) => { const N = shell ? G.nS : a.length / 3; let m = 0;
      for (let j = 0; j < N; j++) { const i = shell ? G.sI[j] : j; if ((K && K.deadV && K.deadV[i]) || (shell && xc.keep[i])) continue; for (let c = 0; c < 3; c++) m = Math.max(m, Math.abs(a[i * 3 + c] - C0[i * 3 + c])); }
      return +m.toFixed(6); };
    const ca0 = v0.body.geometry.attributes.color.array.slice(), cut = v0.xtCut ? v0.xtCut.slice() : null, dead = K && K.deadV ? K.deadV.slice() : null, skip = (i) => xc.keep[i] || (cut && cut[i]) || (dead && dead[i]);
    const GL = [[0.1, 0.13, 0.19], [0.04, 0.05, 0.08]], glassy = (r, g, b) => GL.some(Q => (r - Q[0]) ** 2 + (g - Q[1]) ** 2 + (b - Q[2]) ** 2 < 0.0025);   // (the shader's test: within 0.05)
    const tris = [], seen = new Set(); let roofA = 0;
    for (let e = 0; e < G.nS; e++) { const t = (G.sI[e] / 3) | 0, c = t * 3; if (seen.has(t)) continue; seen.add(t); if (skip(c) || skip(c + 1) || skip(c + 2)) continue;
      const ar = Math.abs((pos[c * 3 + 3] - pos[c * 3]) * (pos[c * 3 + 8] - pos[c * 3 + 2]) - (pos[c * 3 + 5] - pos[c * 3 + 2]) * (pos[c * 3 + 6] - pos[c * 3])) / 2; tris.push([t, ar]); roofA += ar; }
    const glassNew = (a) => { let nNew = 0, newA = 0;
      for (let e = 0; e < G.nS; e++) { const i = G.sI[e], o = i * 3; if (!skip(i) && glassy(a[o], a[o + 1], a[o + 2]) && !glassy(ca0[o], ca0[o + 1], ca0[o + 2]) && !glassy(C0[o], C0[o + 1], C0[o + 2])) nNew++; }
      for (const [t, ar] of tris) { const o = t * 9; let nw = 0, ns = 0;
        for (let p = 0; p <= 8; p++) for (let q = 0; p + q <= 8; q++) { const w0 = 1 - (p + q) / 8, w1 = p / 8, w2 = q / 8, mx = (X, k) => w0 * X[o + k] + w1 * X[o + 3 + k] + w2 * X[o + 6 + k]; ns++;
          if (glassy(mx(a, 0), mx(a, 1), mx(a, 2)) && !glassy(mx(ca0, 0), mx(ca0, 1), mx(ca0, 2)) && !glassy(mx(C0, 0), mx(C0, 1), mx(C0, 2))) nw++; }
        newA += ar * nw / ns; }
      return { nNew, newA: +newA.toFixed(5) }; };
    const out = { before: diff(ca0, 1), roofA: +roofA.toFixed(3), steps: [] };
    Q.pitState = 'repair'; Q.pitDur = 4;
    const U = [0, 0.3, 0.65, 0.95]; for (let q = 0; q < 16; q++) U.push((q + 0.5) / 16); U.sort((a, b) => a - b);
    for (const u of U) { Q.pitT = u * Q.pitDur; frames(1); const v = Render.viewOf(Q), ca = v.body.geometry.attributes.color.array; out.steps.push(Object.assign({ u, same: v === v0, shell: diff(ca, 1), all: diff(ca, 0) }, glassNew(ca))); }
    out.held = v0.rep && v0.rep.sh ? v0.rep.sh.held : 0;
    R.repairCar(Q); Q.pitState = 'done'; frames(1); Q.pitState = null; Q.pitT = 0; Q.pitDur = 0; frames(1);
    const v1 = Render.viewOf(Q), c1 = v1.body.geometry.attributes.color.array; let after = c1.length === C0.length ? 0 : 1; if (!after) for (let j = 0; j < c1.length; j++) after = Math.max(after, Math.abs(c1[j] - C0[j]));
    return Object.assign(out, { fresh: v1 !== v0, after }); }`;
  const pitOk = (PT) => { const at = (u) => PT.steps.find(q => q.u === u); return PT.before > 0.01 && at(0).shell === PT.before && at(0.3).shell < PT.before && at(0.95).shell === 0 && at(0.95).all === 0 && PT.steps.every(q => q.same) && PT.fresh && PT.after === 0; };
  const pitGlassOk = (PT) => PT.steps.length === 20 && PT.roofA > 0.5 && PT.steps.every(q => q.nNew === 0 && q.newA <= 0.001 * PT.roofA);
  const pitGlass = (PT) => JSON.stringify({ roofA: PT.roofA, held: PT.held, steps: PT.steps.map(q => [q.u, q.nNew, q.newA]) });
  // (black paint, a car's dark trim too, on its warm way as the black car's: on it, as dark as it should be or stopped at the glass's
  // edge or held back with its facet, never lighter, no nearer the glass colours than 0.066 or than it was)
  const bkOk = (DK) => DK.bk === 0 || (DK.offWay < 1e-4 && DK.bkErr < 1e-4 && DK.bkStopBad === 0 && DK.bkUp === 0 && (DK.bkFar === null || DK.bkFar >= 0.066 - 1e-4) && (DK.bkNear === null || DK.bkNear >= -1e-4));
  for (const [id, det, rival] of [['kolibri', 'normal'], ['kolibri', 'high'], ['kolibri', 'normal', 1], ['medved', 'normal'], ['kozorog', 'normal'], ['lev', 'normal'], ['goljat', 'normal'], ['rally', 'normal'], ['truck', 'normal']]) {
    const rr = await run({ xBody: 1, xPaint: 1, xParts: 1, carDet: det, carId: rival ? 'tornado' : id }, (A) => {
      const SEQ = A[0], g = window.__game, R = g.race, P = R.player;
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      let Q = P;
      if (A[2]) {   // (a rival: the model put on the first of them, 8 m ahead of the player, the cars built again (as Nastavitve does))
        Q = R.cars.find(c => c !== P); Q.place(P.x + Math.cos(P.h) * 8, P.z + Math.sin(P.h) * 8, P.h); Q.y = Q.py = P.y; Q.roadY = P.roadY;
        Q.m = Core.MODELS.find(m => m.id === A[1]); R.repairCar(Q);
        const set = (k, v) => document.querySelector(`[data-set="${k}"] button[data-v="${v}"]`).click(); set('xBody', 0); set('xBody', 1); Render.frame(0.016, 1, P, 'chase', {}); }
      const me = () => Render.crashInfo().cars.find(q => q.id === Q.id), frames = (k) => { for (let j = 0; j < k; j++) { Q.vx = Q.vz = 0; Render.frame(j ? 0.05 : 0.016, 1, P, 'chase', {}); } };
      const seq = (rep) => { if (!rep) { R.repairCar(Q); frames(1); } const out = [];
        for (const h of SEQ) {
          if (h === 'top') { Q.dents.push({ lx: 0.25 * Q.m.len / 2, lz: -0.4 * Q.m.wid / 2, amt: 0.1, top: 1 }); Q.roofDmg = Math.min(1, Q.roofDmg + 0.3); } else Core.applyDamage(Q, h[0], h[1] * Q.m.len / 2, h[2] * Q.m.wid / 2);
          const eff = Q.dents.length ? Q.dents[Q.dents.length - 1].amt : 0; frames(5);   // (the knock as the core made it: a truck's frame takes less, dmgK)
          const x = me(), a = Render.viewOf(Q).body.geometry.attributes.position.array; let bad = 0; for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) bad++;
          out.push({ roof: x.roof, rf: x.rf, nan: bad, xd: x.xd, eff, dmg: Q.dmg }); }
        return out; };
      const dark = () => { const v = Render.viewOf(Q); return eval(A[5])(v, eval(A[3])(v, v.xc, Render.crashInfo().XC.paint), eval(A[4])(v, v.xc)); };   // (darkFn)
      if (A[2]) { const s1 = seq(0).concat(seq(1)); return { s1, dark: dark() }; }   // (the rival: the knocks twice over, no repair between)
      const o = { s1: seq(0) }; o.dark = dark(); o.pit = eval(A[6])(Q, frames); o.s2 = seq(0);
      R.repairCar(P); frames(1); Core.applyDamage(P, 0.5 / (P.m.dmgK || 1)); frames(2);   // (a truck's frame, dmgK: as hard a landing for it)
      const x = me(); o.land = { roof: x.roof, over: x.rf ? x.rf.over : -1, roofDmg: +P.roofDmg.toFixed(3) };
      R.repairCar(P); frames(1); Core.wreckCar(P); frames(6);   // (a wreck: the start number on its crushed roof gone, as in the old way)
      const v = Render.viewOf(P); o.wreck = { roofDmg: P.roofDmg, dec: v.dec ? v.dec.visible : null, onRoof: !!(v.dec && v.xc && v.xc.rf && v.xc.rf.dec) };
      return o; }, [RSEQ, id, rival, paintFn, asideFn, darkFn, pitFn]);
    const S = rr.r.s1, F = S[0].rf, name = `${id}${det === 'high' ? ' (Visoki)' : ''}${rival ? ' (a rival, its coarse body)' : ''}`, mean = S.map(q => q.roof.mean), inc = mean.map((m, k) => +(m - (k ? mean[k - 1] : 0)).toFixed(3));
    const need = S.map((q, k) => { const h = RSEQ[k % NK]; return h === 'top' || q.eff >= 0.1 ? 0.003 : q.eff >= 0.03 ? 0.0015 : -0.001; }), side = !rival && (id === 'kolibri' || id === 'medved' || id === 'rally' || id === 'truck');
    T.check(`roof field, ${name}: a field with a limit (lref ${F && F.lref})` + (rival ? ', the coarse body' : ''), !!F && F.lref >= 0.02 && (!rival || S[0].xd === 0), JSON.stringify(F) + ' xd ' + S[0].xd);
    const fill = S.map(q => q.rf.rlim ? q.roof.mean / q.rf.rlim : 0);   // (how near the deepest the roof's top can go)
    T.check(`roof field, ${name}: after every knock the roof more caved in (its mean drop up 3 mm or more, 1.5 on the light one (a knock the field takes: 0.03 or more as the core makes it), while under 70 % of its limit; 1.5 mm, 1 mm on the light one, while under 88 %; its deepest never less)`,
      inc.every((d, k) => { const f = k ? fill[k - 1] : 0; return d >= (f < 0.7 || need[k] < 0 ? need[k] : f < 0.88 ? (need[k] >= 0.003 ? 0.0015 : 0.001) : -0.001) - 1e-9; }) && S.every((q, k) => !k || q.roof.max >= S[k - 1].roof.max - 1e-4), 'mean ' + mean.join(' ') + ' | max ' + S.map(q => q.roof.max).join(' ') + ' | fill ' + fill.map(f => f.toFixed(2)).join(' '));
    // (the Kolibri's roof follows its damage, core.js roofOf (roof0 0) and render.js's kind 3: at its limit as the car is gone. These knocks,
    // unscaled (Core.applyDamage: none of its knockK), take it to 100 % by the 6th: its budget at the last knock that leaves it under 90 %)
    // (every car's field fed as the Kolibri's since the user's 1. 12. (render.js: kind 3, XT_RMK): the same budget for all of them; the Goljat's
    // frame takes half (dmgK), it never gets to 90 % here: its budget after 6 knocks as before. A step asked while under 88 %, the budget's own
    // share (90 % before). M2's core has neither the default KNOCK_K nor roof0 0 of that round (tools/trki/m2-razrez.md): a car with no roof0
    // of its own sinks its roof from 40 % gone (roofOf), so the Goljat's roofDmg starts at the 5th knock and its roof contact takes the roof
    // to 77 % of its limit (89 % with roof0 0: measured, there the knocks after it are past the band). Its two light knocks after it (0.075
    // each as the core makes them, the field's quarter step) add some 1.5 mm each, 2 and 1 on the mean's millimetre: in the band 1 mm asked
    // of a light knock, 1.5 of a strong one or a roof contact)
    const k9 = S.findIndex(q => q.dmg >= 0.9 - 1e-9), kb = k9 < 0 ? 5 : Math.max(0, k9 - 1);
    T.check(`roof field, ${name}: the budget lasts (after 6 knocks, or at the last that leaves the car under 90 % gone, under 88 % of its limit)`, kb >= 3 && fill[kb] < 0.88, 'at ' + kb + ': ' + fill.map(f => f.toFixed(2)).join(' ') + ' | dmg ' + S.map(q => q.dmg.toFixed(2)).join(' '));
    T.check(`roof field, ${name}: never past a limit, no facet over, the roof clear of what is in the way (5 mm, or as near as it was built), the headliner too, the posts' tops under it, nothing in the way lifted, no NaN`,
      S.every(q => q.rf && q.rf.over === 0 && q.rf.flip === 0 && (q.rf.clear === null || q.rf.clear >= Math.min(0.005, q.rf.clear0) - 1e-4) && (q.rf.clearL === null || q.rf.clearL >= 0) && (q.rf.clearF === null || q.rf.clearF >= -1e-4) && q.rf.obsUp <= 1e-5 && q.nan === 0),
      JSON.stringify(S.map(q => q.rf && [q.rf.over, q.rf.flip, q.rf.clear, q.rf.clear0, q.rf.clearL, q.rf.clearF, q.rf.obsUp, q.nan])));
    if (id === 'goljat') T.check(`roof field, ${name}: its outer cage (a few cm under the roof) in the way, never through the roof`, F.nO >= 100, JSON.stringify({ nO: F.nO, clear: S.map(q => q.rf.clear) }));
    if (side) T.check(`roof field, ${name}: a side knock lowers that side's rail and pulls it in (1 cm, 4 mm)`,
      [[2, 0], [5, 1]].every(([k, sd]) => S[k].rf.rail[sd] - S[k - 1].rf.rail[sd] >= 0.01 && S[k].rf.pull[sd] - S[k - 1].rf.pull[sd] >= 0.004), JSON.stringify(S.map(q => [q.rf.rail, q.rf.pull])));
    const DK = rr.r.dark;
    T.check(`roof field, ${name}: its paint darker where it sank (each shell point by its drop over the deepest any can go, ${DK.dMax} m: 60 % there), on the colour the paint gives it (its folds, its scrapes; the hue kept), never lighter, never into or through a glass colour as the body's shader sees one (a facet it takes for glass in part already as the paint gives it; no more than 0.1 % of the roof newly glass to it, its colours interpolated); black paint (dark trim, ${DK.bk} points) on its warm way as the black car's; a point not sunk and the rest of the body as the paint gives them, the lining and the posts as built; no NaN`,
      DK.idx && DK.dMaxOk && DK.n > 200 && DK.err < 1e-4 && DK.hue < 2e-5 && DK.lighter === 0 && DK.inGlass === 0 && DK.edge === DK.guard && DK.errA < 1e-4 && DK.roofA > 0.5 && DK.glassA <= 0.001 * DK.roofA && bkOk(DK) && DK.err0 < 1e-4 && DK.nR > 300 && DK.errR < 2e-5 && DK.errL === 0 && DK.nan === 0, JSON.stringify(DK));
    T.check(`roof field, ${name}: its deepest point 1 - 0.6 x its share of the deepest the roof can go of the paint's colour (about 0.4 once there; the Kolibri's, the Medved's after these knocks)`,
      Math.abs(DK.kmax - (1 - 0.6 * DK.qmax)) < 1e-3 && DK.kmax >= 0.4 - 1e-4 && (DK.qmax < 0.95 || DK.kmax <= 0.43) && ((id !== 'kolibri' && id !== 'medved') || DK.qmax >= 0.95), JSON.stringify({ qmax: DK.qmax, kmax: DK.kmax }));
    if (!rival) {
      const PT = rr.r.pit;
      T.check(`roof field, ${name}: a pit stop's repair brings the roof's colour back (with the bodywork, every point the car's as built by its end; built afresh in them after)`, pitOk(PT), JSON.stringify(Object.assign({}, PT, { steps: PT.steps.filter(q => [0, 0.3, 0.65, 0.95].includes(q.u)) })));
      T.check(`roof field, ${name}: through the repair's 16 steps no roof point newly glass to the body's shader (neither in the dent nor as built), no more than 0.1 % of the roof's facets (their colours interpolated)`, pitGlassOk(PT), pitGlass(PT));
      T.check(`roof field, ${name}: after the ${NK} knocks well in (a quarter of its limit or more on average), never past the deepest limit`,
        mean[NK - 1] >= 0.25 * F.lref && S[NK - 1].roof.max <= F.lmax + 0.005, JSON.stringify({ mean: mean[NK - 1], max: S[NK - 1].roof.max, lref: F.lref, lmax: F.lmax }));
      T.check(`roof field, ${name}: the same field every time (the knocks again on the repaired car)`, rr.r.s2.every((q, k) => q.rf && q.rf.hash === S[k].rf.hash), S.map(q => q.rf.hash).join(' ') + ' / ' + rr.r.s2.map(q => q.rf && q.rf.hash).join(' '));
      T.check(`roof field, ${name}: a hard landing caves it in too`, rr.r.land.roof.mean >= 0.005 && rr.r.land.over === 0, JSON.stringify(rr.r.land));
      if (id === 'kolibri') T.check(`roof field, ${name}: a wreck's start number on its crushed roof gone (as in the old way)`, rr.r.wreck.roofDmg >= 0.5 && rr.r.wreck.dec === false, JSON.stringify(rr.r.wreck));
    }
    T.check(`roof field, ${name}: no page errors`, !rr.errors.length, rr.errors.slice(0, 3).join(' | '));
  }
  // a black car (a rival's colour 0x1a1a1f, set on the player's Kolibri; the player's own index 4 is graphite since Novost 1, V3): its roof darker where it sank too, but never into the glass colours nor
  // through them (a colour within 0.05 of one the body's shader draws as glass, its sky and its glint over it: a dark cave-in turned to a
  // light, bluish patch), a facet glass to the shader in part already (a deep fold) as the paint gives it; at HEAD 1203d3f a fold's
  // colour 0.05..0.066 off KIT_GL2 was darkened into it unguarded (inGlass, glassA). Its black paint (the user's "warmer black": on main
  // d9f6919 the guard stopped it at the glass colours' edge, the dent's deep half only ~10 % darker) a warm way round them: on its way,
  // 55 % q darker in luminance or stopped at 0.066 off them (or no nearer than it was), never lighter, in the deep half 40 % darker or
  // more on average and warm (red >= blue); the rest as any colour (-60 % q, at the edge where the guard stops it). A pit stop's repair
  // walks it back along its way (no point nor facet newly glass at any of its steps: straight back it crossed KIT_GL2 midway). Then a
  // reddish black (0x2b1f1c: its way lighter at first) the same way, never lighter, and its repair (the way's lighter stretch: its paint)
  const bk = await run({ xBody: 1, xPaint: 1, xParts: 1, carId: 'kolibri', color: 4 }, (A) => {
    const g = window.__game, R = g.race, P = R.player, frames = (k) => { for (let j = 0; j < k; j++) { P.vx = P.vz = 0; Render.frame(j ? 0.05 : 0.016, 1, P, 'chase', {}); } };
    for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
    const knock = () => { R.repairCar(P); frames(1);
      for (const h of A[0]) { if (h === 'top') { P.dents.push({ lx: 0.25 * P.m.len / 2, lz: -0.4 * P.m.wid / 2, amt: 0.1, top: 1 }); P.roofDmg = Math.min(1, P.roofDmg + 0.3); } else Core.applyDamage(P, h[0], h[1] * P.m.len / 2, h[2] * P.m.wid / 2); frames(5); }
      const v = Render.viewOf(P), dark = eval(A[3])(v, eval(A[1])(v, v.xc, Render.crashInfo().XC.paint), eval(A[2])(v, v.xc)); return { color: P.color, dark, pit: eval(A[4])(P, frames) }; };
    P.color = 0x1a1a1f; const o = knock(); P.color = 0x2b1f1c; o.red = knock(); return o; }, [RSEQ, paintFn, asideFn, darkFn, pitFn]);
  const BK = bk.r.dark, BR = bk.r.red.dark;
  T.check('roof field, a black car (the Kolibri, 0x1a1a1f): its black paint a warm way round the glass colours (on its way, 55 % q darker in luminance or stopped where it would come nearer them than 0.066, or than it was, a few with their facet where its colours across it would; never lighter), never into or through them as the shader sees them, a facet glass to the shader in part already as the paint gives it, no more than 0.1 % of the roof newly glass (its colours interpolated); any other colour as before; no NaN, no page errors',
    bk.r.color === 0x1a1a1f && BK.bk > 100 && BK.offWay < 1e-4 && BK.bkErr < 1e-4 && BK.bkStopBad === 0 && BK.bkPull <= 0.02 * BK.bk && BK.bkUp === 0 && BK.bkFar >= 0.066 - 1e-4 && (BK.bkNear === null || BK.bkNear >= -1e-4) && BK.edge === BK.guard && BK.asPaint > 0 && BK.errA < 1e-4 && BK.inGlass === 0 && BK.roofA > 0.5 && BK.glassA <= 0.001 * BK.roofA && BK.lighter === 0 && BK.err < 1e-4 && BK.hue < 2e-5 && BK.nan === 0 && !bk.errors.length, JSON.stringify(BK) + ' ' + bk.errors.slice(0, 2).join(' | '));
  T.check(`roof field, a black car: its dent's deep half (q > 0.5) 40 % darker or more in luminance on average (${(100 * BK.bkDeep).toFixed(1)} %; ~10 % on main), its deepest ${(100 * BK.bkMax).toFixed(1)} %, warm there (red >= blue)`,
    BK.bkDeepN > 50 && BK.bkDeep >= 0.4 && BK.bkMax >= 0.5 && BK.bkCold === 0 && BK.tSunk < 0.7, JSON.stringify({ deep: BK.bkDeep, n: BK.bkDeepN, max: BK.bkMax, cold: BK.bkCold, tSunk: BK.tSunk }));
  T.check('roof field, a black car: a pit stop\'s repair brings its warm black back to the paint (every point the car\'s as built by its end; built afresh in them after)', pitOk(bk.r.pit), JSON.stringify(Object.assign({}, bk.r.pit, { steps: bk.r.pit.steps.filter(q => [0, 0.3, 0.65, 0.95].includes(q.u)) })));
  T.check('roof field, a black car: through the repair\'s 16 steps its warm black walked back along its way, no roof point newly glass to the body\'s shader (neither in the dent nor as built; straight back from the brown-black it crossed KIT_GL2: ~800 points at one step), no more than 0.1 % of the roof\'s facets (their colours interpolated)', pitGlassOk(bk.r.pit), pitGlass(bk.r.pit));
  T.check('roof field, a reddish black car (0x2b1f1c, its way lighter at first): its black paint on the same warm way, never lighter, no nearer the glass colours than 0.066 or than it was, never into them; its repair as the black one\'s (no point newly glass at any step, every point as built by its end)',
    bk.r.red.color === 0x2b1f1c && BR.bk > 100 && BR.bkRise >= 0.9 * BR.bk && bkOk(BR) && BR.bkPull <= 0.02 * BR.bk && BR.inGlass === 0 && BR.glassA <= 0.001 * BR.roofA && BR.lighter === 0 && BR.nan === 0 && pitOk(bk.r.red.pit) && pitGlassOk(bk.r.red.pit),
    JSON.stringify(BR) + ' ' + pitGlass(bk.r.red.pit));
  // the run from the police in the new way: a patrol car wrecked, its light bar gone with its crushed roof (no blue flashes over a wreck;
  // fleet.test.mjs 4c's, the old way's)
  const po = await run({ xBody: 1, xPaint: 1, xParts: 1 }, async () => {
    const g = window.__game, wait = (ms) => new Promise(r => setTimeout(r, ms)), mode = async (md) => { g.resume(); g.onAction('to-title'); await wait(250); g.onAction('to-track'); await wait(300);
      document.querySelector('[data-track="vrsic"] .tc-mode button[data-v="' + md + '"]').click(); await wait(200); };
    await mode('police');
    g.onAction('start'); for (let k = 0; k < 1200 && !(g.race && g.race.track.def.id === 'vrsic' && g.race.pol); k++) await wait(100);
    g.pause(); const R = g.race, P = R.player;
    for (let i = 0; i < 40 && !R.pol.cars.length; i++) g.sim(0.25, true);
    Render.frame(1 / 60, 1, P, 'chase', { noFx: true });
    const pc = R.pol.cars[0]; if (!pc) return { cars: 0 };
    const v0 = Render.viewOf(pc), out = { cars: R.pol.cars.length, xOn: !!(v0 && v0.xOn), bar0: v0 && v0.polBar ? v0.polBar.visible : null };
    Core.wreckCar(pc); g.sim(1 / 120, true); for (let k = 0; k < 4; k++) Render.frame(1 / 60, 1, P, 'chase', { noFx: true });
    const v = Render.viewOf(pc); Object.assign(out, { roofDmg: +pc.roofDmg.toFixed(3), bar: v && v.polBar ? v.polBar.visible : null });
    await mode('race'); return out; });
  T.check('new way: a wrecked patrol car\'s light bar gone with its crushed roof (no blue flashes over a wreck)', po.r.cars > 0 && po.r.xOn && po.r.bar0 === true && po.r.roofDmg >= 0.5 && po.r.bar === false && !po.errors.length, JSON.stringify(po.r) + ' ' + po.errors.slice(0, 2).join(' | '));
  // P6 · the crumple zone: a head-on knock against a wall over 50 km/h (14 m/s) shortens the nose 0.4-0.7 m (the zone's own length
  // at most), the bonnet bows up, the front wheels go back with it; the cabin (behind the firewall) moves no more than the knock's own
  // dent already moved it (under 2 cm more); under 50 km/h none of it; nothing NaN
  const kits = [];
  for (const id of ['tornado', 'rally']) {
    const cz = await run({ xBody: 1, xPaint: 1, carDet: 'normal', carId: id }, () => {
      const g = window.__game, R = g.race, P = R.player, out = {};
      for (const sp of [0, 12, 15, 20]) { R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); Render.frame(0.016, 1, P, 'chase', {});
        const v = Render.viewOf(P); P.fxWall = sp; Core.applyDamage(P, 0.15, P.m.len / 2, 0.3 * P.m.wid / 2); Render.frame(0.016, 1, P, 'chase', {});
        const xc = v.xc, B = xc.B, a = v.body.geometry.attributes.position.array, Rr = xc.rest, xf = B.x1 - B.capF, cab = []; let nose = -Infinity, nan = 0;
        for (let i = 0; i < xc.on; i++) nose = Math.max(nose, a[i * 3]);
        for (let i = 0; i < Rr.length / 3; i++) if (Rr[i * 3] < xf - 0.02) cab.push([a[i * 3], a[i * 3 + 1], a[i * 3 + 2]]);
        for (let i = 0; i < a.length; i++) if (!Number.isFinite(a[i])) nan++;
        out[sp] = { short: B.x1 - nose, cab, nan, cz: !!xc.cz, up: xc.cz ? Math.max(...xc.cz.dy) : 0, Lt: xc.cz ? xc.cz.Lt : 0, kit: !!v.kit, capF: B.capF, wf: Math.min(...v.wf.map(w => w.position.x - w.userData.xp0.x)) }; }
      const moved = (s) => { let m = 0; out[s].cab.forEach((p, i) => { const q = out[0].cab[i]; m = Math.max(m, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])); }); return m; };
      const r = {}; for (const s of [0, 12, 15, 20]) r[s] = { short: +out[s].short.toFixed(3), nan: out[s].nan, cz: out[s].cz, up: +out[s].up.toFixed(3), Lt: +out[s].Lt.toFixed(3), kit: out[s].kit, wf: +out[s].wf.toFixed(3), cab: +moved(s).toFixed(4) };
      r.capF = +out[0].capF.toFixed(2); return r; });
    const Z = cz.r;
    T.check(`P6 crumple zone, ${id}: a head-on knock at 54 and 72 km/h shortens the nose 0.4-0.7 m, the harder the more; the front wheels back with it; under 50 km/h none of it`,
      !Z[0].cz && !Z[12].cz && Z[15].cz && Z[15].short >= 0.4 && Z[20].short <= 0.7 && Z[20].short > Z[15].short && Z[15].wf < -0.05 && Z[12].short < 0.1, JSON.stringify(Z));
    T.check(`P6 crumple zone, ${id}: the cabin behind the firewall moves under 2 cm more than the knock's own dent; nothing NaN; no page errors`,
      Z[15].cab < 0.02 && Z[20].cab < 0.02 && !Z[15].nan && !Z[20].nan && !cz.errors.length, JSON.stringify(Z) + ' ' + cz.errors.slice(0, 3).join(' | '));
    const up = (q) => q.up >= 0.3 * q.Lt && q.up <= 0.5 * q.Lt + 1e-3;
    if (Z[0].kit) T.check(`P6 crumple zone, ${id}: the bonnet rises as the nose shortens, its crest 0.3-0.5 of the shortening, the harder the higher; under 50 km/h not at all`,
      Z[0].up === 0 && Z[12].up === 0 && up(Z[15]) && up(Z[20]) && Z[20].up >= Z[15].up, JSON.stringify(Z));
    else T.check(`P6 crumple zone, ${id} (an older body, no kit): its bonnet is its own panel over the skin, the skin under it does not bow (it would stand through the panel)`,
      Z[0].up === 0 && Z[12].up === 0 && Z[15].up === 0 && Z[20].up === 0, JSON.stringify(Z));
    kits.push(Z[0].kit);
  }
  T.check('P6 crumple zone: one of the bodies above is an older one without a kit (the fallback covered)', kits.includes(false), JSON.stringify(kits));
  // P6 by the two weights (question 700-trki-vdrtina = A, »Po masi«): a car's knock folds a nose by the closing speed times its share, told beside
  // the dent (Core.dentHit(d).s: tests/trki.test.js): a heavy car's (0.28) not at all at 60 km/h, two alike's as a wall's, a light car's (1.72) to
  // the end, at 36 km/h too, where two alike's stay whole; in the run from the police and a friend's push over the net, where the speed and the
  // share alone are told (core.js hitSh), the same; a wall's dent by the whole speed whatever a car's share in the same frame; built again mid-race
  // the same. A rival still one mesh: a light one struck so is taken apart and folded though its damage is a graze's (XUN: as deep as its own
  // speed makes it), a heavy one struck harder is not
  {
    const bw = await run({ xBody: 1, xPaint: 1, carDet: 'normal', carId: 'rally' }, () => {
      const g = window.__game, R = g.race, P = R.player, [A, B] = R.cars.filter(c => c !== P), V = (c) => Render.viewOf(c), out = {};
      for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      [A, B].forEach((c, i) => { c.x = P.x + Math.cos(P.h) * (9 + 7 * i); c.z = P.z + Math.sin(P.h) * (9 + 7 * i); c.y = P.y; c.px = c.x; c.pz = c.z; });   // (ahead of the player, in the picture)
      const fr = (n) => { for (let i = 0; i < n; i++) Render.frame(0.016, 1, P, 'chase', {}); }, Lt = (c) => { const x = V(c).xc; return x && x.cz ? +x.cz.Lt.toFixed(3) : 0; };
      const hit = (c, amt, hi) => Core.applyDamage(c, amt, c.m.len / 2, 0.3 * c.m.wid / 2, 1, hi), way = (v, s, w) => ({ ux: -1, uz: 0, nx: -1, nz: 0, v, w, q: w ? s / 2 : 1, s });   // (as core.js hitOf tells a nose's; w: how wide what struck it, 0 a wall)
      const car = (c, o, sp, sh, amt, bare) => { Core.fxSrc(c, o, sp); c.fxCar = sp; hit(c, amt, bare ? { v: sp, s: sh } : way(sp, sh, o.m.wid)); };
      fr(3); const st = (c) => ({ whole: !!V(c).mrg && !V(c).xLt, xOn: !!V(c).xOn, wait: V(c).dRe ? V(c).dRe.length : 0, Lt: Lt(c), dmg: +c.dmg.toFixed(3) });   // (whole: one mesh as built; a knocked one left alone is drawn as one mesh too, but light, its dents in it: render.js, xLt)
      out.A0 = st(A); out.B0 = st(B); car(A, P, 12, 1.72, 0.02); car(B, P, 16.7, 0.28, 0.02); fr(20); out.A = st(A); out.B = st(B);   // (its dense body is made ahead over some frames, on the tenth at once: render.js, xAhead)
      for (const [k, sp, sh, bare] of [['heavy', 16.7, 0.28], ['heavyRun', 16.7, 0.28, 1], ['alike', 16.7, 1], ['light', 16.7, 1.72], ['alike36', 10, 1], ['wall', 3, 0.28], ['lightRun', 10, 1.72, 1], ['light36', 10, 1.72]]) {
        R.repairCar(P); fr(2); car(P, A, sp, sh, 0.15, bare); if (k === 'wall') { P.fxWall = 16.7; hit(P, 0.15, way(16.7, 1, 0)); } fr(1); out[k] = Lt(P); }
      out.nan = [...V(P).body.geometry.attributes.position.array].some(x => !Number.isFinite(x));
      const v0 = V(P); Render.setCrash({ body: 1, paint: 1, parts: 0, detail: 'full' }); fr(40); out.built = V(P) !== v0; out.again = Lt(P); return out; });
    const W = bw.r, J = JSON.stringify(W) + ' ' + bw.errors.slice(0, 3).join(' | ');
    T.check('P6 by the two weights: at 60 km/h a heavy car\'s nose keeps its shape, two alike\'s fold as a wall\'s, a light car\'s to the end; at 36 km/h only the light car\'s folds; so in the run from the police; a wall\'s by the whole speed; a view built again has the same nose',
      W.heavy === 0 && W.alike >= 0.4 && W.light === 0.7 && W.alike < W.light && W.alike36 === 0 && W.wall === W.alike && W.light36 > W.alike && W.light36 <= W.light && W.heavyRun === 0 && W.lightRun === W.light36 && !W.nan && W.built && Math.abs(W.again - W.light36) < 0.01 && !bw.errors.length, J);
    T.check('P6 by the two weights: a rival in one mesh, a graze\'s damage: a light one struck by a heavy car is taken apart and folded; a heavy one struck harder stays one mesh, its dent waiting',
      W.A0.whole && W.A0.xOn && W.B0.whole && W.B0.xOn && W.A.dmg > 0 && W.A.dmg < 0.05 && !W.A.whole && W.A.Lt === 0.7 && W.B.dmg > 0 && W.B.dmg < 0.05 && W.B.whole && W.B.wait === 1 && W.B.Lt === 0, J);
  }
  // an older body's panels (boxes over the skin: the bonnet, the front bumper, the front wings) go back with the nose the crumple zone
  // shortened: none stands out ahead of the skin more than as built, the bonnet's rear edge at the windscreen where it was (shorter and
  // steeper, not pushed into the screen); a pit repair has them as built before the car is built afresh; a kit car and the LM: none of it
  for (const id of ['rally', 'kaze', 'tornado', 'lm']) {   // (the Kaze's bonnet starts ahead of its firewall)
    const on = await run({ xBody: 1, xPaint: 1, carDet: 'normal', carId: id }, () => {
      const g = window.__game, R = g.race, P = R.player, out = {};
      const fresh = () => { R.repairCar(P); Render.frame(0.016, 1, P, 'chase', {}); Render.frame(0.016, 1, P, 'chase', {}); return Render.viewOf(P); };
      const knock = (sp) => { P.fxWall = sp; Core.applyDamage(P, 0.15, P.m.len / 2, 0.3 * P.m.wid / 2); Render.frame(0.016, 1, P, 'chase', {}); };
      let v = fresh(), parts = v.parts || {};
      const ext = (m) => { const a = m.geometry.attributes.position.array, c = Math.cos(m.rotation.z), s = Math.sin(m.rotation.z); let lo = Infinity, hi = -Infinity, top = -Infinity, sum = 0;
        const ix = m.geometry.index && m.geometry.index.array, nt = (ix ? ix.length : a.length / 3) / 3, V = [0, 0, 0];
        for (let t = 0; t < nt; t++) { for (let k = 0; k < 3; k++) { const j = V[k] = (ix ? ix[t * 3 + k] : t * 3 + k) * 3, x = m.position.x + a[j] * c - a[j + 1] * s, y = m.position.y + a[j] * s + a[j + 1] * c; lo = Math.min(lo, x); hi = Math.max(hi, x); top = Math.max(top, y); }
          // (sum: the integral of 1 + x² + y² + z² over its faces: a panel's faces are split at its first dent, neither their number nor their points' is a measure of its shape)
          const [i, j, k] = V, e = [0, 1, 2].map(o => a[j + o] - a[i + o]), f = [0, 1, 2].map(o => a[k + o] - a[i + o]); let q = 1;
          for (let o = 0; o < 3; o++) { const p = a[i + o], r = a[j + o], u = a[k + o]; q += (p * p + r * r + u * u + p * r + r * u + u * p) / 6; }
          sum += q * Math.hypot(e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]) / 2; }
        return { lo, hi, top, sum }; };
      const st = () => { const a = v.body.geometry.attributes.position.array; let nose = -Infinity; for (let i = 0, n = v.xc ? v.xc.on : a.length / 3; i < n; i++) nose = Math.max(nose, a[i * 3]);
        let front = -Infinity, sum = 0; for (const n in parts) { if (!parts[n].isMesh) continue; const e = ext(parts[n]); sum += e.sum; if (parts[n].visible) front = Math.max(front, e.hi); }
        const h = parts.hood && parts.hood.isMesh ? ext(parts.hood) : null;
        const eg = v.under && v.under.hood && v.under.hood.children[1], ea = eg && eg.geometry.attributes.position.array; let e0 = Infinity, e1 = -Infinity; if (ea) for (let j = 0; j < ea.length; j += 3) { e0 = Math.min(e0, ea[j]); e1 = Math.max(e1, ea[j]); }   // (the engine under the bonnet: its length)
        return { nose, front, sum, eng: ea ? e1 - e0 : 0, hood: h ? [h.lo, h.hi, h.top] : null, hoodOn: !!(parts.hood && parts.hood.visible), rz: parts.hood ? parts.hood.rotation.z : 0, n: v.oNose ? v.oNose.size : 0, cz: !!(v.xc && v.xc.cz), calls: v.det ? v.det.children.length : 0 }; };
      out.kit = !!v.kit; out.fp = !!v.fp; out.built = st(); knock(0); out.new = st();   // (built: before any knock; new: the same knock under 50 km/h: its dent without the zone, an older body's panels go in with it)
      v = fresh(); parts = v.parts || {}; knock(20); out.hit = st();
      for (let k = 0; k < 20; k++) Render.frame(0.05, 1, P, 'chase', {}); out.later = st();   // (the bonnet ajar meanwhile, if it is: turned on its hinge, its points as the knock left them)
      P.pitState = 'repair'; P.pitDur = 10;
      for (let k = 0; k <= 99 && !out.rep; k++) { P.pitT = k / 10; Render.frame(0.016, 1, P, 'chase', {}); if (Render.viewOf(P) === v && v.rep && Core.repairU(P) >= Core.REPAIR.trim) out.rep = st(); }
      out.same = Render.viewOf(P) === v; return out; });
    const Q = on.r, f = (o) => o && JSON.stringify(o, (k, x) => typeof x === 'number' ? +x.toFixed(3) : x);
    if (!Q.kit && !Q.fp) {
      T.check(`P6 crumple zone, ${id}: the bonnet, bumper and wings of an older body go back with the shortened nose (none ahead of the skin more than as built, at a slow knock too, the bonnet's front edge not ahead of the nose: 3 cm), the bonnet's rear edge where it was; the engine under it shorter with it, not pressed flat`,
        Q.hit.cz && Q.built.n === 0 && !Q.new.cz && Q.new.front - Q.new.nose <= Q.built.front - Q.built.nose + 0.03 && Q.hit.n > 0 && Q.hit.hoodOn && Q.new.nose - Q.hit.nose >= 0.4 && Q.hit.front - Q.hit.nose <= Q.new.front - Q.new.nose + 0.03 && Q.hit.hood[1] <= Q.hit.nose + 0.03
        && Q.new.hood[1] - Q.hit.hood[1] >= 0.3 && Math.abs(Q.hit.hood[0] - Q.new.hood[0]) < 0.03 && Q.new.eng > 0.2 && Q.hit.eng < Q.new.eng && Q.hit.eng > 0.25 * Q.new.eng && Q.hit.calls === Q.new.calls && !on.errors.length, f(Q) + ' ' + on.errors.slice(0, 3).join(' | '));
      T.check(`P6 crumple zone, ${id}: the shortened bonnet stays so as it stands (and opens on its hinge as before); a pit repair has the panels as built again before the car is built afresh`,
        Math.abs(Q.later.sum - Q.hit.sum) < 1e-3 && Q.later.hood[1] <= Q.later.nose + 0.03 && Q.rep && Q.same && Q.rep.n === 0 && Math.abs(Q.rep.sum - Q.built.sum) < 1e-3 && Math.abs(Q.rep.front - Q.built.front) < 1e-3 && Math.abs(Q.rep.eng - Q.built.eng) < 1e-3, f(Q));
    } else T.check(`P6 crumple zone, ${id} (${Q.kit ? 'a kit' : 'its own body'}): no panel of it touched by the older bodies' follow-the-nose`, Q.new.n === 0 && Q.hit.n === 0 && Q.later.n === 0 && Math.abs(Q.hit.sum - Q.new.sum) < 1e-6 && !on.errors.length, f(Q) + ' ' + on.errors.slice(0, 3).join(' | '));
  }
  // open cars, a kart: no roof field; a rollover's roof contact moves nothing; blows on the ends never lift the driver, a hoop, a roll bar
  // (xStand: they stand, as a roofed car's seats and driver)
  for (const id of ['lisica', 'blisk', 'mravlja']) {
    const oc = await run({ xBody: 1, carId: id }, (A) => { const g = window.__game, R = g.race, P = R.player; for (const c of R.cars) { c.locked = true; c.vx = 0; c.vz = 0; c.inThr = 0; }
      R.repairCar(P); for (let k = 0; k < 3; k++) Render.frame(0.016, 1, P, 'chase', {});
      const a0 = Render.viewOf(P).body.geometry.attributes.position.array.slice();
      P.dents.push({ lx: 0.25 * P.m.len / 2, lz: -0.4 * P.m.wid / 2, amt: 0.1, top: 1 }); P.roofDmg = Math.min(1, P.roofDmg + 0.3); for (let k = 0; k < 3; k++) Render.frame(0.016, 1, P, 'chase', {});
      const v = Render.viewOf(P), a = v.body.geometry.attributes.position.array; let mx = a.length === a0.length ? 0 : 1; if (!mx) for (let i = 0; i < a.length; i++) mx = Math.max(mx, Math.abs(a[i] - a0[i]));
      const me = Render.crashInfo().cars.find(q => q.player), out = { rf: me.rf, roofed: me.roofed, xc: !!v.xc, mx };
      for (const h of [[0.15, -1, 0], [0.15, 1, -0.6], [0.15, -1, 0.6], [0.3, 1, 0], [0.3, -1, 0]]) { Core.applyDamage(P, h[0], h[1] * P.m.len / 2, h[2] * P.m.wid / 2); for (let k = 0; k < 3; k++) Render.frame(0.016, 1, P, 'chase', {}); }
      const xc = v.xc, R0 = xc.rest, dv = v.kit ? v.kit.deadV : null; let n = 0, up = 0; if (xc.obs) for (let i = 0; i < xc.obs.length; i++) if (xc.obs[i] && !(dv && dv[i])) { n++; up = Math.max(up, a[i * 3 + 1] - R0[i * 3 + 1]); }
      const ref = eval(A[0])(v, xc, Render.crashInfo().XC.paint), aside = eval(A[1])(v, xc), ca = v.body.geometry.attributes.color.array, pt = { n: 0, err: 0 };   // (its paint: as the paint gives it everywhere, no roof's darkening)
      for (let i = 0; i < xc.on; i++) { if (xc.keep[i] || (v.xtCut && v.xtCut[i]) || aside(i)) continue; const P3 = ref(i); pt.n++; for (let c = 0; c < 3; c++) pt.err = Math.max(pt.err, Math.abs(ca[i * 3 + c] - P3[c])); }
      pt.err = +pt.err.toExponential(2);
      return Object.assign(out, { stand: n, up: +up.toFixed(6), cl: Render.crashInfo().cars.find(q => q.player).cl.length, paint: pt }); }, [paintFn, asideFn]);
    T.check(`roof field, ${id} (open): none; a rollover's roof contact moves nothing; the ends knocked in, the driver and the hoops never lifted`, oc.r.rf === null && !oc.r.roofed && oc.r.xc && oc.r.mx === 0 && oc.r.stand > 0 && oc.r.cl > 0 && oc.r.up <= 1e-5 && !oc.errors.length, JSON.stringify(oc.r) + ' ' + oc.errors.slice(0, 2).join(' | '));
    T.check(`roof field, ${id} (open): its paint never darkened as a roof's (every painted point as the paint gives it)`, oc.r.paint.n > 300 && oc.r.paint.err < 2e-5, JSON.stringify(oc.r.paint));
  }

  // 7. the load (as perf.test.mjs counts it, NIZKA, chase camera, six places round the lap): off, Normalni and Visoki drawn in turn at
  // each place, the same frame (switched as in Nastavitve: the cars built again), so only the cars' own geometry differs
  const { page: lp, ctx: lc } = await openGame(browser, srv.base + '/index.html', Object.assign({}, base, { camera: 'chase', zoom: 1.2 }), { width: 844, height: 390 }, { seed: 12345 });
  await lp.evaluate(() => { window.__gl = { calls: 0, verts: 0 }; const gl = document.querySelector('canvas').getContext('webgl2') || document.querySelector('canvas').getContext('webgl');
    const P = Object.getPrototypeOf(gl), wrap = (name, count) => { const f = P[name]; if (!f) return; P[name] = function (...a) { window.__gl.calls++; window.__gl.verts += count(a); return f.apply(this, a); }; };
    wrap('drawElements', a => a[1]); wrap('drawArrays', a => a[2]); wrap('drawElementsInstanced', a => a[1] * a[4]); wrap('drawArraysInstanced', a => a[2] * a[3]); });
  await startTrack(lp, 'jezero');
  const load = await lp.evaluate(() => { const g = window.__game; let seed = 12345; Math.random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    g.onAction('restart'); g.pause(); const P = g.race.player, out = { off: 0, lite: 0, full: 0 };
    const set = (k, v) => document.querySelector(`[data-set="${k}"] button[data-v="${v}"]`).click();
    const meas = () => { Render.frame(1 / 60, 1, P, 'chase', {}); const v0 = __gl.verts; Render.frame(1 / 60, 1, P, 'chase', {}); return __gl.verts - v0; };
    for (let k = 0; k < 6; k++) { for (let i = 0; i < 10; i++) g.sim(1, true);
      Render.resetCam(); for (let i = 0; i < 10; i++) Render.frame(1 / 60, 1, P, 'chase', {});   // (after the 10 s jump the camera there at once and settled, as perf.test.mjs: off, Normalni and Visoki from the same place)
      set('xBody', 0); out.off += meas(); set('xBody', 1); set('carDet', 'normal'); out.lite += meas(); set('carDet', 'high'); out.full += meas(); }
    set('xBody', 0); set('carDet', 'normal');
    for (const k in out) out[k] = Math.round(out[k] / 6); return out; });
  await lc.close();
  T.check('the load: Normalni within 6 % more vertices than off', load.lite <= load.off * 1.06, JSON.stringify(load));
  T.check('the load: Visoki within 30 % more vertices than off', load.full <= load.off * 1.3, JSON.stringify(load));
  }   // (part 2)
} finally {
  await browser.close(); await srv.close();
}
T.done();
}
