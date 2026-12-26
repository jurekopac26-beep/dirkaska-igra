// THE FOUR SPOILERS (docs/deli-stirje.md, the user's wish of 26 December 2026): every vehicle has four places to tap, each with four
// choices (the stock one and three more, each bigger, better and dearer): the front spoiler (spojler_spredaj), the side spoiler (spojler_strani:
// the left and the right one purchase), the lower rear one (spojler_zadaj: the diffuser) and the upper rear one (krilo: js/deli.js). The
// first three were one kit (aero) until then. The stages look alike on all four: 1 black plastic with a thin aluminium strip; 7 in the car's paint (off
// the road: aluminium) with a black blade; 16 carbon with a red edge, stays and fins.
//
// DELI.mesta(M): the places of the four on a vehicle (js/core.js calls it for every model once): those of the old kit (mounts.aero), and what MESTA
// says of a vehicle that had none. DELI.rest(K, M): draws the fitted ones that the vehicle's own build does not ask for (js/render.js, after its build).
'use strict';
(() => {
  const CF = [0.075, 0.078, 0.085], CF2 = [0.105, 0.11, 0.12], AL = [0.74, 0.76, 0.8], ALB = [0.58, 0.6, 0.64], DK = [0.09, 0.09, 0.1], BP = [0.07, 0.07, 0.072], RED = [0.66, 0.05, 0.045], GR = [0.16, 0.16, 0.17];
  const TRI = ['spojler_spredaj', 'spojler_strani', 'spojler_zadaj'], st = (n) => n < 7 ? 0 : n < 16 ? 1 : 2;   // (the stage 0-2 of an option)
  const fc = (K, pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(nn[0] * out[0] + nn[1] * out[1] + nn[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
  const LIPS = { zmaj: [[1.84, 2.16, 0.12, 0.93], [-2.09, 0.16, 0.13, 0.05, 0.68]], sakal: [null, [-2.2, 0.24, 0.2, 0.09, 0.88]], merjasec: [[2.19, 2.49, 0.24, 0.98], [-2.46, 0.15, 0.14, 0.14, 1.4]], ris: [[1.97, 2.27, 0.23, 0.95], [-2.19, 0.16, 0.22, 0.14, 1.6]], kondor: [[2.16, 2.44, 0.15, 0.95], [-2.34, 0.15, 0.14, 0.14, 1.4]],
    skorpijon: [[1.9, 2.38, 0.13, 0.82], [-2.12, 0.142, 0.448, 0.02, 1.5, 0.205]], postri: [null, [-1.97, 0.17, 0.26, 0.06, 1.1], [-0.92, 0.68, 0.16, 0.08, 0.845, 0.05]], gams: [[1.96, 2.16, 0.2, 0.87]], kuna: [[1.82, 2.06, 0.22, 0.88]] };
  const FLW = { panter: 0.045 };   // (the rear arches' flares narrower: a window comes down beside them)

  // ---- cars (el 0 the front, 1 the sides, 2 the rear) ----
  // the turn signals' largest block on the front's corner and the largest repeater on the side (zmigavci 9: js/deli/spredaj.js, blink): the
  // blades, stays, fences and flares keep clear of them, whichever of them is fitted (a spoiler looks the same with every signal)
  const room = (w, W, ra, rb, k) => { const e = Math.min(Math.max(0, W - w), ra + rb), a = Math.min(ra, Math.max(e * k, e - rb)); return [-w / 2 - a, w / 2 + e - a]; };
  function signals(M) {
    const Z = M && M.def.mounts && M.def.mounts.zmigavci, F = Z && Z.front, S = Z && Z.side, B = DELI.BLR; if (!F || !S || !B) return { f: null, s: null };
    const RF = (B.f[M.id] || [14, 9, 5, 5]).map(v => v / 100), RS = (B.s[M.id] || [9, 9, 3, 3]).map(v => v / 100);
    const fz = room(F.w, F.w * 1.55 + 0.1, RF[0], RF[1], 0.62), fy = room(F.h, F.h * 1.4 + 0.018, RF[2], RF[3], 0.5), sx = room(0.065, 0.17, RS[0], RS[1], 0.62), sy = room(0.026, 0.05, RS[2], RS[3], 0.5);
    return { f: { x: F.x, y0: F.y + fy[0], y1: F.y + fy[1], z0: F.z + fz[0], z1: F.z + fz[1] }, s: { x0: S.x + sx[0], x1: S.x + sx[1], y0: S.y + sy[0], y1: S.y + sy[1] } };
  }
  function avto(K, n, m, M, el) {
    const P = K.paint, xf = m.xf, xr = m.xr, W = m.w, yf = m.yf, yr = m.yr, s0 = m.sill ? m.sill[0] : 0, s1 = m.sill ? m.sill[1] : 0, ws = m.ws, ys = m.ys;
    // the exhaust's tips (the fitted one's, else the stock one: exh): a centre exit's cut-out (cx, its half width: the diffuser's gap), the side ones
    const ex = K.fitted && K.fitted.auspuh, ma = M && M.def.mounts && M.def.mounts.auspuh, TP = ex && ma && DELI.tips ? DELI.tips(ex, ma, M.id) : m.exh ? [[m.exh[0], m.exh[1]]] : [];
    // (tips near the middle, |z| under 0.15: a centre exit, the diffuser's gap round them; JASTREB's twin pipes under the plate, stock or fitted there)
    // (of the fitted ones those a diffuser 32 cm wide would not fit in between, too: twin pipes close to the middle)
    const mid = (t) => ex && ma ? Math.min(...TP.filter(u => u[0] * t[0] >= 0).map(u => Math.abs(u[0]) - u[1])) < 0.19 : Math.abs(t[0]) < 0.15;
    const cx = Math.max(ex && ma && !ma.mid && DELI.centreCut ? DELI.centreCut(ex) : 0, ...TP.filter(mid).map(t => Math.abs(t[0]) + t[1] + 0.01)), sideT = TP.filter(t => !mid(t));
    // (a piece across the tail between the heights y0 and y1 leaves the fitted tips out: its stretches of z0…z1 beside them)
    const clear = (z0, z1, y0, y1) => { let L = [[z0, z1]]; if (ex && ma) for (const [z, r, q = r] of TP) if (ma.y + q + 0.004 > y0 && ma.y - q - 0.004 < y1) L = L.flatMap(([a, b]) => z + r + 0.01 <= a || z - r - 0.01 >= b ? [[a, b]] : [[a, z - r - 0.01], [z + r + 0.01, b]]); return L.filter(([a, b]) => b - a >= 0.03); };
    const oF = { part: m.partF || 'bumperF' }, oR = { part: m.partR || 'bumperR' }, oS = { part: 'body' }, ez = m.exh && Math.abs(m.exh[0]) >= 0.15 ? Math.abs(m.exh[0]) - m.exh[1] - 0.03 : W;   // (ez: the rear's middle pieces end short of a side exhaust)
    const LI = m.lipIn != null ? m.lipIn : 0.12;
    // the rear: the lips at its corners (clear of the exhaust), a diffuser in its middle with k fins
    // (the lip on the stock exhaust's side from just in of it (KOLIBRI's: the tip through it); a tip at its end: the lip short of it)
    const rearLips = (col, q = 1, edge = col) => { for (const sd of [-1, 1]) { let zb = W * 0.985, za = 0.36;   // (edge: the strip along their lower edge)
      if (!(ex && ma)) for (const [z, r] of sideT) if (Math.sign(z) === sd && Math.abs(z) - r - 0.01 < zb && Math.abs(z) + r + 0.01 > zb) zb = Math.abs(z) - r - 0.01;
      if (sd < 0 && m.exh && m.exh[0] < 0 && ez + 0.05 < zb) za = ez + 0.02;
      const ring = (z) => [[xr + 0.12, yr + 0.004], [xr - 0.004, yr + 0.03], [xr - 0.028 * q, yr - 0.02 * q], [xr - 0.02 * q, yr - 0.045 * q], [xr + 0.12, yr - 0.04 * q]].map(([x, y]) => [x, y, z]);
      for (const [a, b] of zb - za >= 0.03 ? clear(Math.min(sd * za, sd * zb), Math.max(sd * za, sd * zb), yr - 0.045 * q, yr + 0.03) : []) K.skin([ring(a), ring(b)], (k, e) => e === 2 ? edge : col, col, col, oR); } };
    const LP = LIPS[M && M.id] || [], GY = 0.035, l0 = LP[0] || (m.lipF ? [m.lipF[0] - m.lipF[2] / 2, m.lipF[0] + m.lipF[2] / 2, m.lipF[1], m.lipF[4] / 2] : [xf, xf, yf, W]);
    const SG = signals(M), SF = SG.f, LF = [l0[1] - xf, l0[2], l0[3]], xB = Math.min(xf - LI, l0[0]); let WF = Math.max(W, LF[2] + 0.005);
    if (SF && SF.y0 - 0.005 - yf < 0.06 && SF.z0 < WF && SF.z1 > WF - 0.03 && SF.z1 < WF + 0.04) WF = SF.z1 + 0.016;   // (the stock lip: out in front, its foot, its half width; xB: the kits' back edge; GY: the lowest foot over the road)
    // the lowest edge of what stands over the front's foot at the width z (half t): the largest signal, the fitted head lamp (its box HL, LG how far
    // the bigger ones reach over it), grille and rally bowls; the fences and stays end under it
    const HL = M && DELI.lampBox ? DELI.lampBox(M) : null, LG = [0.05, 0.075, 0.1][K.fitted ? [9, 5, 6].indexOf(K.fitted.zarometi) : -1] || 0.013, GB = M && K.fitted && DELI.grilleBox ? DELI.grilleBox(K, M) : null, RL = M && K.fitted && DELI.spotBox ? DELI.spotBox(K, M) : null;
    const over = (z, t) => Math.min(...[SF && [SF.z0, SF.z1, SF.y0 - 0.005], HL && [HL[0] - LG, HL[1] + LG, HL[2] - LG - 0.004], GB && [-1, GB.a + 0.013, GB.y0 - 0.006], RL && [RL[0] - 0.013, RL[1] + 0.013, RL[2] - 0.006]].filter(q => q && z + t > q[0] && z - t < q[1]).map(q => q[2]), 9);
    const HX = Math.min(0.15, Math.max(0, yf - 0.3) * 0.45), foot = (h) => Math.max(GY, Math.min(yf - h - HX, LF[1] - h * 0.3)), foot2 = (h) => Math.min(ys - 0.012, Math.max(GY, ys - h)), LB = LI * 0.75;
    // a chin under the bumper from its face down and out to the edge, the ends drawn back; a fence at each end of it, up past the bumper's foot
    const apron = (col, d, y0) => { const ring = (z, k) => [[xf - LI, yf + 0.004], [xf + 0.004, yf + 0.018], [xf + d * k, y0 + (yf - y0) * 0.42], [xf + d * k + 0.006, y0], [xB, y0 + 0.008]].map(([x, y]) => [x, y, z]);
      K.skin([[-WF, 0.6], [-WF * 0.82, 1], [WF * 0.82, 1], [WF, 0.6]].map(([z, k]) => ring(z, k)), col, BP, BP, oF); };
    // an air dam straight down from the bumper, a flat lip out in front along its foot
    const dam = (col, d, y0) => { K.skin([-WF, WF].map(z => [[xf - LI, yf + 0.004], [xf + 0.006, yf + 0.018], [xf + 0.016, y0 + 0.006], [xB, y0 + 0.004]].map(([x, y]) => [x, y, z])), col, col, col, oF);
      K.plate([[xf - 0.02, -WF], [xf - 0.02, WF], [xf + d * 0.62, WF], [xf + d, WF * 0.84], [xf + d, -WF * 0.84], [xf + d * 0.62, -WF]].map(([x, z]) => [x, y0 + 0.0065, z]), 0.013, col, oF); };   // (two pieces: a loft's rings are convex)
    const fences = (col, d, y0, up, z, th) => { up = Math.max(0.012, Math.min(up, over(z, th) - yf));
      for (const sd of [-1, 1]) K.endplate([[Math.min(xf - LB, xB), y0], [xf + d, y0], [xf + d - 0.03, y0 + (yf + up - y0) * 0.45], [xf - LB, yf + up]], sd * z, th, col, oF); };   // (its foot back to the plank's back edge)
    // a skirt of the section pr [out past the side, up from the sill's foot], its foot at y0; a line along its edge; the fin on it ahead of the rear arch
    const skirt2 = (pr, y0, col, line, fin, shelf) => { if (!m.sill) return; for (const sd of [-1, 1]) { const Z = (o) => sd * (ws + o);
      for (const q of [pr, shelf]) if (q) K.skin([s0, s1].map(x => q.concat([[-0.06, y0 + 0.004 - ys]]).map(([o, u]) => [x, ys + u, Z(o)])), (k, e) => e < q.length - 1 ? col : K.lining, col, col, oS);   // (its underside and inner wall dark: the far one's is seen under the car)
      if (line) { const z = Z(line.o + 0.0012); fc(K, [[s0 + 0.02, line.y, z], [s1 - 0.02, line.y, z], [s1 - 0.02, line.y + line.h, z], [s0 + 0.02, line.y + line.h, z]], line.col, [0, 0, sd], oS); }
      if (fin) K.endplate([[s0 + 0.01, fin.y], [s0 + fin.l, fin.y], [s0 + 0.03, fin.y + fin.h]], Z(fin.o), 0.012, fin.col, oS); } };
    // the diffuser: the valance, the plate from under the floor up and out behind the bumper (out), its strakes standing under it (wedges, thin in front), k of them on each side of the middle's gap
    const ezT = Math.min(W - 0.02, ...sideT.map(t => Math.abs(t[0]) - t[1] - 0.03)), nb = Math.min(W - 0.02, ...(m.exh ? [Math.abs(m.exh[0]) - m.exh[1] - 0.03] : [])) < 0.43 ? 0.03 : 0, diff2 = (col, fin, D0, out, dep, k, low, edge) => { const D = Math.max(0.1, Math.min(ex && ma ? Math.max(D0, cx + 0.18) : D0, ezT)), c = Math.max(cx, m.gap || 0), g = c && c + 0.006 < D - 0.05 ? c + 0.006 : 0, V = W - 0.075, xb = xr - out, ya = Math.max(GY + low, yr - dep), yb = yr + 0.012, can = ex && ma && DELI.canEnd ? DELI.canEnd(ex, ma, M.id) : null;
      const xa = can && can[1] > ya - 0.02 ? Math.max(xr + 0.06, Math.min(xr + 0.2, can[0] - 0.012)) : xr + 0.2, at = (x) => ya + (yb - ya) * (xa - x) / (xa - xb);   // (it begins behind a fitted silencer as low as it)
      const vx = m.valX || 0.06, v0 = m.valY != null ? m.valY : yr - 0.015, low1 = Math.min(v0, at(xr) - 0.006), cut = sideT.length && v0 - low1 > 0.015, val = cut ? v0 : low1, vh = v0 + 0.045 - val;   // (the valance reaches down to the plate, past the tips only over the plate itself)
      if (cut) for (const [z0, z1] of clear(-D, D, low1, v0)) K.box(xr + vx, low1, (z0 + z1) / 2, 0.13, v0 - low1 + 0.002, z1 - z0, 0, BP, null, true, oR);
      for (const [a, b] of g && m.valY == null ? [[-V, -g], [g, V]] : [[-V, V]]) for (const [z0, z1] of clear(a, b, val, val + vh)) K.box(xr + vx, val, (z0 + z1) / 2, 0.13, vh, z1 - z0, 0, BP, null, true, oR);
      for (const [z0, z1] of g ? [[-D, -g], [g, D]] : [[-D, D]]) { fc(K, [[xa, ya, z0], [xa, ya, z1], [xb, yb, z1], [xb, yb, z0]], col, [0, 1, 0], oR); fc(K, [[xa, ya - 0.01, z0], [xa, ya - 0.01, z1], [xb, yb - 0.01, z1], [xb, yb - 0.01, z0]], K.shade(col, 0.8), [0, -1, 0], oR); fc(K, [[xb, yb, z0], [xb, yb, z1], [xb, yb - 0.01, z1], [xb, yb - 0.01, z0]], edge || fin, [-1, 0, 0], oR); }
      const strake = (z, y1) => { const t = 0.007, xf0 = xa - 0.04, yt = at(xf0), a = [xf0, yt, z], b = [xf0, yt - 0.02, z]; for (const s of [-1, 1]) fc(K, [a, b, [xb + 0.012, y1, z + s * t], [xb - 0.004, yb, z + s * t]], fin, [0, 0, s], oR); fc(K, [[xb + 0.012, y1, z - t], [xb + 0.012, y1, z + t], [xb - 0.004, yb, z + t], [xb - 0.004, yb, z - t]], fin, [-1, 0, 0], oR); };
      const z0 = g ? g + 0.006 : 0; for (let i = 0; i < k; i++) { const z = z0 + (D - 0.008 - z0) * (g ? i / (k - 1) : (i + 0.5) / (k - 0.5)), y1 = Math.max(GY, (i === k - 1 ? ya - low : ya - low * 0.55)); strake(z, y1); strake(-z, y1); } return D; };
    // the fourth stage's corners, from beside the diffuser (D: its half width) out to the bumper's sides: a carbon board with a red edge, an upright
    // plate at its end; every side tip, stock or fitted, stays out of it
    const corners = (D) => { const lb = K.fitted && (K.fitted.lovilci_blata === 13 || K.fitted.lovilci_blata === 16) && M && M.def.mounts && M.def.mounts.lovilci_blata;   // (a wide mud flap close to a short tail: they begin behind it)
      const zo = W * 0.985 + 0.014, xo = xr - 0.075, yl = Math.max(GY, yr - 0.11), yt = yr + 0.03, xi = Math.min(xr + 0.12, lb ? lb.x[1] - 0.055 : 9), xp = lb ? xi : xi + 0.02, sg = M && M.def.mounts && M.def.mounts.zmigavci && M.def.mounts.zmigavci.rear;
      const yh = sg && Math.abs(sg.z - zo) < 0.13 ? Math.max(yr + 0.025, Math.min(yr + 0.1, sg.y - 0.045)) : yr + 0.1;   // (its top under the rear turn signal)
      const past = (a, b) => ex && ma ? clear(a, b, yl, yt) : sideT.reduce((L, [z, r]) => L.flatMap(([p, q]) => z + r + 0.012 <= p || z - r - 0.012 >= q ? [[p, q]] : [[p, z - r - 0.012], [z + r + 0.012, q]]), [[a, b]]).filter(([p, q]) => q - p >= 0.03);
      const ring = (z) => [[xi, yr + 0.004, z], [xr - 0.004, yt, z], [xo, yr - 0.045, z], [xo + 0.012, yl, z], [xi, yl + 0.012, z]];
      if (m.tail || zo - D < 0.06) return;
      for (const sd of [-1, 1]) { let end = false; for (const [a, b] of past(Math.min(sd * (D + 0.012), sd * zo), Math.max(sd * (D + 0.012), sd * zo))) { K.skin([ring(a), ring(b)], CF, CF, CF, oR); if (Math.max(-a, a, -b, b) > zo - 0.002) end = true;
          fc(K, [[xo - 0.002, yr - 0.045, a], [xo - 0.002, yr - 0.045, b], [xo + 0.002, yr - 0.069, b], [xo + 0.002, yr - 0.069, a]], RED, [-1, 0, 0], oR); }
        if (end) { K.endplate([[xp, yl], [xo - 0.075, yl], [xo - 0.075, yr + 0.02], [xo - 0.02, yh], [xi - 0.06, yh], [xp, yr + 0.02]], sd * zo, 0.014, CF2, oR);
          fc(K, [[xp, yl, sd * (zo + 0.009)], [xo - 0.075, yl, sd * (zo + 0.009)], [xo - 0.075, yl + 0.024, sd * (zo + 0.009)], [xp, yl + 0.024, sd * (zo + 0.009)]], RED, [0, 0, sd], oR); } } };
    // the arches' flares. What stands on the side over an arch keeps its room (the fitted filler cap on its side, the front arch's largest signal
    // on both): the flare narrower beside it, or cut out round it when it is right over the arch
    const mz = K.fitted && K.fitted.zamasek && M && M.def.mounts && M.def.mounts.zamasek, cap = mz && DELI.capBox ? DELI.capBox(M, mz, K.fitted.zamasek) : null;
    const flares2 = (col, out, wide) => { for (const A of K.arches) { const wa = A.x > 0 ? (m.wsF != null ? m.wsF : ws) : (m.wsR != null ? m.wsR : ws), r0 = A.r - (m.archIn != null ? m.archIn : 0.012), Ay = A.y != null ? A.y : K.rw; let r1 = A.r + (A.x < 0 && M && FLW[M.id] || wide);
      const cuts = [], keep = (x0, x1, y0, y1, side, least, gap) => { const rr = Math.hypot(Math.max(0, x0 - A.x, A.x - x1) * K.sx, Math.max(0, y0 - Ay, Ay - y1)); if (rr - gap >= r1) return; if (rr >= A.r + least) { r1 = rr - gap; return; }
        const an = [[x0, y0], [x0, y1], [x1, y0], [x1, y1]].map(([x, y]) => Math.atan2(y - Ay, (x - A.x) * K.sx)); cuts.push([side, Math.min(...an) - 0.02, Math.max(...an) + 0.02]); };
      if (cap) keep(cap[0] - cap[2], cap[0] + cap[2], cap[1] - cap[3], cap[1] + cap[3], mz.z < 0 ? -1 : 1, 0.045, 0.008);
      if (A.x > 0 && SG.s) keep(SG.s.x0, SG.s.x1, SG.s.y0, SG.s.y1, 0, 0.018, 0.006);
      const back = (A.x - xr - 0.07) * K.sx, aE = Math.PI - (A.x < 0 && back < r1 ? Math.max(0.16, Math.acos(Math.max(0, back / r1))) : 0.16);   // (a short tail: the rear leg ends where the body does)
      for (const sd of [-1, 1]) { let arcs = [[0.16, aE]]; for (const [side, c0, c1] of cuts) if (!side || side === sd) arcs = arcs.flatMap(([a, b]) => c1 <= a || c0 >= b ? [[a, b]] : [[a, c0], [c1, b]]);
        for (const [a0, a1] of arcs) if (a1 - a0 > 0.3) K.flare(A.x, r0, r1, sd * (wa - 0.004), sd * (wa + out), col, { n: Math.max(2, Math.round((a1 - a0) / 0.55)), a0, a1, y: A.y, part: 'body' }); } } };
    if (el === 0) {
      if (n < 7) {   // a low black lip with an aluminium line
        const y0 = foot(0.06), d = Math.max(0.075, LF[0] + 0.03), we = WF * 0.84, xe = xf + d + 0.001;
        dam(BP, d, y0); fences(GR, d * 0.95, y0, 0.07, WF - 0.004, 0.014);
        fc(K, [[xe, y0, -we], [xe, y0, we], [xe, y0 + 0.013, we], [xe, y0 + 0.013, -we]], AL, [1, 0, 0], oF);
      } else if (n < 16) {   // a painted apron on a black blade
        const y0 = foot(0.075), d = Math.max(0.1, LF[0] + 0.045), xo = xf + d + 0.05;
        apron(P, d, y0); K.plate([[xB, y0 - 0.004, -WF - 0.012], [xB, y0 - 0.004, WF + 0.012], [xo, y0 - 0.004, WF * 0.86], [xo, y0 - 0.004, -WF * 0.86]], 0.012, BP, oF);
        fences(BP, d * 0.85, y0, 0.11, WF + 0.004, 0.012);
      } else {   // a carbon splitter with a red edge, stays, fences, two blades on each corner
        const y0 = foot(0.085), d = Math.max(0.21, LF[0] + 0.14), Wz = WF + 0.03, xe = xf + d + 0.001, xw = xf + 0.002;
        K.plate([[xB, y0, -Wz], [xB, y0, Wz], [xf + d, y0, Wz], [xf + d, y0, -Wz]], 0.014, CF, oF);
        fc(K, [[xe, y0 - 0.0065, -Wz], [xe, y0 - 0.0065, Wz], [xe, y0 + 0.0065, Wz], [xe, y0 + 0.0065, -Wz]], RED, [1, 0, 0], oF);
        fc(K, [[xw, y0 + 0.006, -W + 0.02], [xw, y0 + 0.006, W - 0.02], [xw, yf + 0.006, W - 0.02], [xw, yf + 0.006, -W + 0.02]], BP, [1, 0, 0], oF);
        fences(CF2, d - 0.004, y0, 0.17, Wz - 0.007, 0.012);
        // (a signal on the corner: the blades start behind it and end before the arch's flare; a bigger head lamp there: they go under it, or over it)
        const y1 = m.canY != null ? m.canY : 0.3, lf = HL && LG > 0.02 && HL[1] + LG > W - 0.078 && HL[0] - LG < W + 0.093 ? [HL[2] - LG - 0.076, HL[3] + LG + 0.008] : null, hit = (y) => y > lf[0] && y < lf[1];
        const cy = !lf || !hit(y1) && !hit(y1 + 0.08) ? [y1, y1 + 0.08] : lf[0] - 0.08 > y0 + 0.06 ? [lf[0] - 0.08, lf[0]] : lf[0] > y0 + 0.06 ? lf : [lf[1], lf[1] + 0.08], by = SF && SF.z1 > W - 0.075 && SF.y0 < cy[1] + 0.07 && SF.y1 > cy[0] - 0.004, bx = by ? Math.min(xf, SF.x - 0.062) : xf, cb = by ? Math.max(0.07, Math.min(0.17, bx - Math.max(...K.arches.map(A => A.x + (A.r + 0.085) / K.sx)) - 0.012)) : 0.17, TH = K.fitted && [9, 16].includes(K.fitted.vlecne_kljuke) && (M.def.mounts.vlecne_kljuke || {}).f, zt = W * ([0.62, 0.72, 0.8, 0.5, 0.9, 0.38].find(k => !TH || Math.abs(W * k - Math.abs(TH[2])) > 0.075) || 0.62), yt = Math.min(yf + (m.sty != null ? m.sty : 0.12), over(zt, 0.012));
        for (const sd of [-1, 1]) {
          const zs = sd * zt; if (yt > yf + 0.018) fc(K, [[xw, yt, zs - 0.008], [xw, yt, zs + 0.008], [xf + d - 0.035, y0 + 0.006, zs + 0.008], [xf + d - 0.035, y0 + 0.006, zs - 0.008]], AL, [0.5, 1, 0], oF);
          for (const y of cy) blade(K, bx, y, sd, W, oF, cb);
        }
      }
    } else if (el === 1) {
      if (n < 7) { const y1 = foot2(0.03); skirt2([[-0.012, 0.1], [0.04, 0.07], [0.046, y1 - ys + 0.014], [0.036, y1 - ys]], y1, BP, { o: 0.046, y: y1 + 0.018, h: 0.012, col: AL }); }
      else if (n < 16) { const y1 = foot2(0.05), o = 0.08; skirt2([[-0.012, 0.12], [o * 0.7, 0.092], [o, 0.03], [o - 0.006, y1 - ys]], y1, P, { o: o - 0.003, y: y1 + 0.004, h: 0.022, col: BP }, { o: o * 0.7 - 0.012, y: ys + 0.088, l: 0.26, h: 0.11, col: BP }); }
      else { const y1 = foot2(0.06), o = 0.16; skirt2([[-0.024, 0.115], [0.01, y1 + 0.02 - ys]], y1, CF, { o, y: y1 + 0.001, h: 0.024, col: RED }, { o: o - 0.008, y: y1 + 0.02, l: 0.48, h: Math.max(0.27, ys + 0.21 - y1), col: CF2 }, [[0, y1 + 0.026 - ys], [o, y1 + 0.026 - ys], [o, y1 - ys]]); flares2(CF, 0.12, 0.085); }
    } else if (n < 7) { const th = K.fitted && K.fitted.vlecne_kljuke && M && M.def.mounts && M.def.mounts.vlecne_kljuke, hz = th && th.r ? Math.abs(th.r[2]) : 0;   // (a tow hook at the diffuser's end: it ends beside it)
      rearLips(BP, 1.35, AL); diff2(BP, GR, Math.abs(hz - 0.42) < 0.035 ? hz - 0.035 : 0.42, 0.03 + nb, 0.06 + nb, 2, 0.025, AL); }   // (two fins: with one a centre exit would divide by zero)
    else if (n < 16) { rearLips(P, 1.9); diff2(BP, GR, m.tail ? 0.6 : 0.54, 0.12 + nb, 0.1 + nb, 3, 0.04, P); }
    else corners(diff2(CF, CF2, W < 0.45 || m.tail || m.gap && W < 0.6 ? 0.72 : Math.min(0.72, W - 0.12), 0.22 + nb, 0.14 + nb, 3, 0.07, RED));
  }
  // a blade on the front's corner (a carbon triangle, both faces and its outer edge)
  function blade(K, xf, y, sd, W, o, l = 0.17) {
    const a = [xf + 0.004, y, sd * (W - 0.07)], b = [xf + 0.004, y + 0.004, sd * (W + 0.085)], c = [xf - l, y + 0.02 + 0.265 * l, sd * (W + 0.03)], c0 = [c[0], c[1] - 0.012, c[2]];
    fc(K, [a, b, c], CF2, [0, 1, 0], o); fc(K, [a, b, c0], CF, [0, -1, 0], o); fc(K, [b, c0, c], CF2, [0, 0, sd], o);
  }

  // ---- off the road: skid plates and rock sliders ----
  // a skid plate from the bumper's edge (x, y) down and back under the body (dir 1 the front, -1 the rear), a tube over it (2, 3)
  function smuci(K, x, dir, y, W, s, o, lim, f = 1, lb = 9, so = 0, fd = 0) {   // (lb: how far back behind the bumper's face it may reach: the tyres' room; so: it stands off the bumper on two brackets that long, clear of the hook)
    const h = Math.min([0.11, 0.17, 0.23][s] * f, y - 0.12), d = [0.06, 0.1, 0.15][s] * f + fd, L = Math.min([0.22, 0.31, 0.39][s] * f, d + lb), w = Math.min(W * [0.82, 0.92, 1][s], lim), c = [BP, AL, CF][s], X = (u) => x + dir * u;
    const ring = (z, k) => [[X(-Math.min(0.1, lb + 0.05)), y + 0.004], [X(-0.004), y + 0.022], [X(d * k), y - 0.008], [X(Math.max(d * k - L, -lb)), y - 0.018 - h * k]].map(([a, b]) => [a, b, z]);
    DELI.loft(K, [[-w, 0.6], [-w * 0.84, 1], [w * 0.84, 1], [w, 0.6]].map(([z, k]) => ring(z, k)), c, c, o);
    const r = [0, 0.026, 0.036][s], xe = X(s ? d + 2 * r - 0.007 : d + 0.002), v = w * [0.84, 0.7, 0.7][s]; if (!s) K.box(X(d - 0.004), y - 0.05, 0, 0.018, 0.046, 2 * v, 0, AL, null, false, o); else fc(K, [[xe, y - 0.01, -v], [xe, y - 0.01, v], [xe, y - 0.028, v], [xe, y - 0.028, -v]], s === 1 ? AL : RED, [dir, 0, 0], o);
    if (so) for (const sd of [-1, 1]) K.box(X(-so / 2), y - 0.012, sd * w * 0.4, so + 0.02, 0.032, 0.05, 0, GR, null, false, o);
    if (!s) return;
    for (const z of [-0.6, -0.2, 0.2, 0.6]) { const u = s === 1 ? 0.035 : 0.015, q = (t, e) => [X(d - L * t) + dir * 0.002, y - 0.008 - (h + 0.01) * t - 0.003, z * w + e]; fc(K, [q(0.28, -u), q(0.28, u), q(0.72, u), q(0.72, -u)], s === 1 ? DK : AL, [dir, -1, 0], o); }
    K.bar([X(d + r - 0.005), y - 0.019, -w * 0.84], [X(d + r - 0.005), y - 0.019, w * 0.84], r, s === 1 ? GR : CF2, o);   // (a tube along its edge, under the bumper's lamps and hooks)
    if (s === 2) for (const sd of [-1, 1]) K.endplate([[X(d - 0.02), y - 0.018], [X(d - L), y - 0.018 - h], [X(d - L), y - h - 0.065], [X(d * 0.5), y - 0.018 - Math.max(0.06, (h + 0.047) * (d * 0.5 - 0.02) / (L - 0.02) + 0.012)]], sd * w * 0.4, 0.012, CF2, o);
  }
  function teren(K, n, m, M, el) {
    const s = st(n);
    if (el === 0) return smuci(K, m.xf, 1, m.yf, m.w, s, { part: m.partF || 'bumperF' }, 9, m.k, m.lb, 0, m.fd);
    if (el === 2) {   // (clear of the exhaust's tips)
      const ex = K.fitted && K.fitted.auspuh, ma = M && M.def && M.def.mounts.auspuh, T = ex && ma && DELI.tips ? DELI.tips(ex, ma, M.id) : m.exh ? [m.exh] : [];
      return smuci(K, m.xr, -1, m.yr, m.w, s, { part: m.partR || 'bumperR' }, Math.min(m.lim || 9, ...T.filter(t => Math.abs(t[0]) >= 0.15).map(t => Math.abs(t[0]) - t[1] - 0.03)), m.k, m.lb, m.so, m.fd);
    }
    // rock sliders: a step board on brackets, a tube along its edge (2, 3), a red line (3)
    const [a, b] = m.sill, f = m.k || 1, out = [0.09, 0.14, 0.2][s] * f, yb = m.ys - [0.06, 0.105, 0.155][s] * f, t = [0.042, 0.04, 0.045][s] * f, c = [BP, AL, CF][s], o = { part: 'body' }, bi = m.bi || 0;   // (bi: the brackets reach that much further in, where the sill lies behind the flares)
    for (const sd of [-1, 1]) {
      const Z = (q) => sd * (m.ws + q), z = Z(out + 0.001);
      K.box((a + b) / 2, yb, Z(out / 2 - 0.02), b - a, t, out + 0.04, 0, c, null, false, o); fc(K, [[a, yb, z], [b, yb, z], [b, yb + t * (s ? 1 : 0.45), z], [a, yb + t * (s ? 1 : 0.45), z]], [AL, GR, RED][s], [0, 0, sd], o);
      for (const k of [0.15, 0.5, 0.85]) K.box(a + (b - a) * k, yb + t, Z(-0.055 - bi / 2), 0.06, Math.max(0.02, m.ys - yb - t + 0.06), 0.05 + bi, 0, s ? GR : BP, null, true, o);
      if (!s) continue;
      K.bar([a + 0.03, yb + t + 0.02, Z(out)], [b - 0.03, yb + t + 0.02, Z(out)], s === 1 ? 0.026 : 0.034, s === 1 ? GR : CF2, o);
      // (a plate from the board up to the sill: no gap over it any more; its ends slanted in)
      const u = 0.06 * f, p = [[a + u, m.ys + 0.02, Z(0.004)], [b - u, m.ys + 0.02, Z(0.004)], [b, yb + t, Z(out * 0.62)], [a, yb + t, Z(out * 0.62)]], q = [Z(-0.05), yb + t];
      fc(K, p, c, [0, 0.4, sd], o); for (const [i, j, x, dx] of [[0, 3, a, -1], [1, 2, b, 1]]) fc(K, [p[i], p[j], [x, q[1], q[0]], [p[i][0], p[i][1], q[0]]], K.shade(c, 0.8), [dx, 0, 0], o);
      if (s === 2) fc(K, [[a + u, m.ys + 0.022, Z(0.008)], [b - u, m.ys + 0.022, Z(0.008)], [b - u * 0.8, m.ys, Z(0.014 + out * 0.1)], [a + u * 0.8, m.ys, Z(0.014 + out * 0.1)]], RED, [0, 0.4, sd], o);
    }
  }

  // ---- trucks and tankers: an air dam under the bumper, fairings between the axles, a deflector under the tail ----
  function tovornjak(K, n, m, M, el) {
    const P = K.paint, s = st(n), c = [BP, P, CF][s], e = [AL, BP, RED][s];
    if (el === 1) {
      const [a, b] = m.sill, y0 = m.ys - [0.05, 0.1, 0.15][s], y1 = m.ys + [0.2, 0.34, 0.48][s], out = [0.03, 0.05, 0.08][s], o = { part: 'body' };
      for (const sd of [-1, 1]) {
        const Z = (q) => sd * (m.ws + q), z = Z(out + 0.0015), q = (x0, x1, ya, yb, col) => fc(K, [[x0, ya, z], [x1, ya, z], [x1, yb, z], [x0, yb, z]], col, [0, 0, sd], o);
        K.skin([a, b].map(x => [[-0.03, y1], [out, y1 - 0.04], [out, y0 + 0.02], [out - 0.02, y0], [-0.08, y0 + 0.004]].map(([w, y]) => [x, y, Z(w)])), c, c, c, o);
        q(a + 0.03, b - 0.03, y0 + 0.03, y0 + [0.05, 0.07, 0.06][s], e); for (let i = 0; i < [0, 3, 5][s]; i++) { const x = b - 0.2 - i * 0.13; q(x - 0.08, x, y1 - 0.22, y1 - 0.08, s === 1 ? BP : AL); }
      }
      return;
    }
    const F = el === 0, dir = F ? 1 : -1, x = F ? m.xf : m.xr, y = F ? m.yf : m.yr, W = m.w, o = { part: F ? m.partF || 'bumperF' : m.partR || 'bumperR' }, X = (u) => x + dir * u;
    const h = Math.min([0.12, 0.23, 0.34][s] * (m.h || 1), (y - 0.05) * [0.34, 0.66, 0.96][s]), d = [0.03, 0.06, 0.1][s], y0 = y - h, W9 = W * 0.9, xe = X(d + 0.002);
    const yt = F ? y : y - 0.09, ring = (z, k) => [[X(-0.06), yt + 0.01], [X(0.008), yt + 0.05], [X(d * k), y0 + 0.03], [X(d * k), y0], [X(-0.06), y0 + 0.01]].map(([a, b]) => [a, b, z]);   // (at the tail under the tow hook, on two brackets)
    if (!F) for (const sd of [-1, 1]) K.box(X(-0.03), y0 + 0.02, sd * W * 0.6, 0.03, y - y0 + 0.03, 0.09, 0, BP, BP, false, o);
    K.skin([[-W, 0.4], [-W9, 1], [W9, 1], [W, 0.4]].map(([z, k]) => ring(z, k)), c, c, c, o);
    if (!s) return fc(K, [[xe, y0 + 0.004, -W9], [xe, y0 + 0.004, W9], [xe, y0 + 0.026, W9], [xe, y0 + 0.026, -W9]], e, [dir, 0, 0], o);
    const D = d + [0, 0.07, 0.16][s], Wb = W + [0, 0.01, 0.05][s], slab = (u0, v0, u1, v1, w, t, col) => K.plate([[X(u0), v0, -w], [X(u0), v0, w], [X(u1), v1, w], [X(u1), v1, -w]], t, col, o);
    if (F) {   // a blade along the foot, dark intakes over it; (3) stays and end fences
      slab(-0.12, y0, D, y0, Wb, 0.016, s === 1 ? BP : CF);
      const t = 0.5, xi = X(0.008 + (d - 0.008) * t + 0.012); for (const z of [-0.55, 0, 0.55]) fc(K, [[xi, y0 + h * 0.34, z * W - 0.17], [xi, y0 + h * 0.34, z * W + 0.17], [xi, y0 + h * 0.72, z * W + 0.17], [xi, y0 + h * 0.72, z * W - 0.17]], s === 1 ? BP : GR, [dir, 0, 0], o);
      if (s === 2) for (const sd of [-1, 1]) {
        K.bar([X(0.004), y + (m.sty || 0.12), sd * W * 0.72], [X(D - 0.04), y0 + 0.01, sd * W * 0.72], 0.012, AL, o);
        K.endplate([[X(D), y0], [X(-0.02), y0], [X(-0.02), y + 0.16], [X(D * 0.55), y + 0.05]], sd * Wb, 0.016, CF2, o);
      }
    } else {   // a plate that sweeps up behind the tail, fins under it
      const N = s === 1 ? 4 : 6, up = [0, 0.05, 0.1][s];
      slab(-0.11, y0 - 0.005, D, y0 + up, W * 0.96, 0.016, s === 1 ? BP : CF);   // (from behind the mud flaps)
      for (let i = 0; i < N; i++) K.endplate([[X(D - 0.01), y0 + up], [X(-0.1), y0 - 0.005], [X(-0.07), y0 - 0.09], [X(D - 0.05), y0 - [0, 0.07, 0.1][s]]], (i / (N - 1) * 2 - 1) * W * 0.94, 0.014, s === 1 ? GR : CF2, o);
    }
    const yb = F ? y0 : y0 + [0, 0.05, 0.1][s], xb = X(D + 0.0015), wb = F ? Wb : W * 0.96;   // (the blade's edge)
    fc(K, [[xb, yb - 0.008, -wb], [xb, yb - 0.008, wb], [xb, yb + 0.008, wb], [xb, yb + 0.008, -wb]], s === 1 ? GR : RED, [dir, 0, 0], o);
  }

  // ---- the open-wheeled FORMULA: more front wing, vanes and floor edges, a longer diffuser with a beam wing ----
  function formula(K, n, m, M, el) {
    const s = st(n), P = K.paint;
    if (el === 0) {
      const o = { part: 'bumperF' };
      for (const sd of [-1, 1]) {
        const w = (z0, z1) => [Math.min(sd * z0, sd * z1), Math.max(sd * z0, sd * z1)], pl = (x0, y0, x1, y1, th, z0, z1, col) => K.wingPlank(x0, y0, x1, y1, th, ...w(z0, z1), col, o);
        if (s === 0) {   // a third flap, a foot on the end plate
          pl(2.21, 0.305, 2.05, 0.4, 0.018, 0.3, 0.925, BP); pl(2.052, 0.388, 2.042, 0.42, 0.014, 0.3, 0.925, AL);
          K.endplate([[2.76, 0.06], [2.04, 0.06], [2.01, 0.43], [2.16, 0.42], [2.56, 0.2]], sd * 0.935, 0.018, BP, o); K.box(2.42, 0.1, sd * 0.947, 0.5, 0.022, 0.008, 0, AL, null, false, o); pl(2.73, 0.055, 2.08, 0.055, 0.014, 0.9, 0.99, BP);
        } else if (s === 1) {   // painted: taller end plates, a third and a fourth flap, a black foot plate
          pl(2.2, 0.31, 2.08, 0.375, 0.016, 0.36, 0.93, P); pl(2.12, 0.4, 2.01, 0.48, 0.016, 0.42, 0.93, BP);
          K.endplate([[2.76, 0.06], [2.02, 0.06], [1.99, 0.5], [2.14, 0.5], [2.5, 0.26]], sd * 0.945, 0.02, P, o); pl(2.74, 0.055, 2.06, 0.055, 0.016, 0.9, 1.02, BP);
        } else {   // carbon: tall end plates with a red edge, three flaps, a cascade of two over them, a lip ahead
          pl(2.2, 0.31, 2.08, 0.375, 0.016, 0.3, 0.93, CF2); pl(2.12, 0.4, 2.01, 0.48, 0.016, 0.34, 0.93, CF2); pl(2.03, 0.505, 1.97, 0.585, 0.016, 0.42, 0.93, RED);
          K.endplate([[2.86, 0.05], [2.0, 0.05], [1.95, 0.6], [2.12, 0.62], [2.62, 0.3]], sd * 0.95, 0.02, CF, o); fc(K, [[2.12, 0.625, sd * 0.94], [2.12, 0.625, sd * 0.962], [2.62, 0.305, sd * 0.962], [2.62, 0.305, sd * 0.94]], RED, [0.5, 1, 0], o);
          pl(2.62, 0.27, 2.46, 0.33, 0.014, 0.62, 0.94, CF2); pl(2.5, 0.36, 2.34, 0.43, 0.014, 0.62, 0.94, CF2); pl(2.84, 0.055, 2.04, 0.055, 0.016, 0.9, 1.05, CF);
        }
      }
      if (s === 2) { K.wingPlank(2.86, 0.062, 2.6, 0.07, 0.016, -0.95, 0.95, CF, o); fc(K, [[2.862, 0.053, -0.95], [2.862, 0.053, 0.95], [2.862, 0.071, 0.95], [2.862, 0.071, -0.95]], RED, [1, 0, 0], o); }
    } else if (el === 1) {
      const o = { part: 'body' };
      for (const sd of [-1, 1]) {
        const ep = (pts, z, th, col) => K.endplate(pts, sd * z, th, col, o), bx = (x0, x1, y, h, z, w, col) => K.box((x0 + x1) / 2, y, sd * z, x1 - x0, h, w, 0, col, null, false, o);
        if (s === 0) { bx(-1.05, 0.34, 0.07, 0.07, 0.755, 0.03, BP); bx(-1.05, 0.34, 0.14, 0.012, 0.757, 0.034, AL); ep([[1.0, 0.08], [0.72, 0.08], [0.68, 0.36], [0.84, 0.34]], 0.62, 0.016, BP); }
        else if (s === 1) { bx(-1.08, 0.4, 0.05, 0.03, 0.8, 0.14, BP); bx(-1.08, 0.36, 0.08, 0.13, 0.765, 0.03, P); ep([[1.05, 0.08], [0.7, 0.08], [0.64, 0.46], [0.88, 0.44]], 0.62, 0.018, P); ep([[0.92, 0.08], [0.6, 0.08], [0.56, 0.4], [0.76, 0.38]], 0.73, 0.018, BP); }
        else {
          bx(-1.1, 0.5, 0.05, 0.026, 0.84, 0.22, CF); fc(K, [[-1.1, 0.052, sd * 0.952], [0.5, 0.052, sd * 0.952], [0.5, 0.074, sd * 0.952], [-1.1, 0.074, sd * 0.952]], RED, [0, 0, sd], o);
          ep([[1.1, 0.08], [0.72, 0.08], [0.62, 0.56], [0.9, 0.56]], 0.58, 0.018, CF); ep([[0.98, 0.08], [0.62, 0.08], [0.54, 0.5], [0.8, 0.5]], 0.7, 0.018, CF2); ep([[0.84, 0.08], [0.5, 0.08], [0.44, 0.42], [0.68, 0.42]], 0.82, 0.018, CF);
          fc(K, [[0.9, 0.565, sd * 0.568], [0.9, 0.565, sd * 0.592], [0.62, 0.565, sd * 0.592], [0.62, 0.565, sd * 0.568]], RED, [0, 1, 0], o);
          for (let i = 0; i < 4; i++) { const x = 0.12 - i * 0.32; ep([[x, 0.074], [x - 0.24, 0.074], [x - 0.24, 0.24], [x - 0.14, 0.24]], 0.93, 0.014, CF2); }
        }
      }
    } else {
      const o = { part: 'body' }, ramp = (xb, yb, w, th, col) => K.plate([[-1.98, 0.17, -w], [-1.98, 0.17, w], [xb, yb, w], [xb, yb, -w]], th, col, o), fins = (N, xb, yb, w, low, col) => { for (let i = 0; i < N; i++) K.endplate([[xb, yb], [-1.9, 0.1], [-1.95, 0.05], [xb + 0.03, low]], (i / (N - 1) * 2 - 1) * w, 0.014, col, o); };
      if (s === 0) { ramp(-2.52, 0.385, 0.52, 0.014, BP); fins(4, -2.51, 0.38, 0.51, 0.1, BP); K.box(-2.523, 0.366, 0, 0.014, 0.04, 1.04, 0, AL, null, false, o); }
      else if (s === 1) { ramp(-2.6, 0.41, 0.55, 0.016, BP); fins(5, -2.59, 0.405, 0.54, 0.07, GR); K.wingPlank(-2.28, 0.52, -2.5, 0.6, 0.02, -0.5, 0.5, P, o); for (const sd of [-1, 1]) K.endplate([[-2.24, 0.42], [-2.52, 0.4], [-2.56, 0.64], [-2.26, 0.56]], sd * 0.51, 0.016, P, o); }
      else {
        ramp(-2.74, 0.445, 0.58, 0.016, CF); fins(7, -2.73, 0.44, 0.57, 0.05, CF2); K.box(-2.745, 0.432, 0, 0.012, 0.022, 1.14, 0, RED, null, false, o);
        K.wingPlank(-2.26, 0.52, -2.5, 0.6, 0.02, -0.53, 0.53, CF, o); K.wingPlank(-2.44, 0.65, -2.62, 0.74, 0.02, -0.53, 0.53, CF2, o); for (const sd of [-1, 1]) K.endplate([[-2.22, 0.42], [-2.66, 0.42], [-2.68, 0.78], [-2.4, 0.72], [-2.24, 0.56]], sd * 0.54, 0.018, CF, o);
      }
    }
  }

  // ---- the upper rear spoiler of the vehicles a car's wing does not suit (js/deli.js krilo, m.v): three stages, each taller and longer ----
  // a lorry's: an air deflector on the cab's roof. m: x the roof's rear edge, xb where it starts, w half width; the roof itself: K.topY (or m.top)
  function usmernik(K, n, m) {
    const s = n < 10 ? 0 : n < 16 ? 1 : 2, P = K.paint, c = [BP, P, CF][s], o = { part: m.part }, L = m.xb - m.x, W = m.w, r = (x) => { const T = m.top; if (!T) return K.topY(x, 0); const a = T[0], b = T[T.length - 1]; return a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]); };
    const h = [0.26, 0.52, 0.8][s] * (m.h || 1), US = K.hi ? [0, 0.15, 0.32, 0.45, 0.55, 0.78, 1] : [0, 0.22, 0.45, 0.55, 1], cv = (u) => h * (1 - Math.pow(1 - u, 1.7));
    const t = (u) => { let i = 1; while (i < US.length - 1 && u > US[i]) i++; const a = US[i - 1], b = US[i]; return cv(a) + (cv(b) - cv(a)) * (u - a) / (b - a); };   // (the skin's own height: flat between its sections)
    const X = (u) => m.xb - L * u, Y = (u, d) => r(X(u)) + d, sec = (u) => { const w = W * (0.86 + 0.14 * u), y = 0.03 + t(u), q = Math.min(0.1, y * 0.5); return [[-w, -0.05], [-w, y - q], [-w + q * 1.3, y], [w - q * 1.3, y], [w, y - q], [w, -0.05]].map(([z, d]) => [X(u), Y(u, d), z]); };
    const steep = L < h;   // (a short cab's: matt carbon and a line that stands off the face, or both would mirror the lit sky)
    K.skin(US.map(sec), s === 2 && steep ? (k, e) => e > 0 && e < 4 ? K.lining : c : c, c, DK, o);   // (the curved front that lifts the air over the box; hollow and dark behind)
    const y0 = r(m.x), y1 = Y(1, 0.03 + h), back = (z0, z1, ya, yb, col) => fc(K, [[m.x - 0.003, ya, z0], [m.x - 0.003, ya, z1], [m.x - 0.003, yb, z1], [m.x - 0.003, yb, z0]], col, [-1, 0, 0], o);
    K.wingPlank(m.x + 0.1, y1 - 0.03, m.x - [0.03, 0.1, 0.14][s], y1 + [0.004, 0.02, 0.035][s], 0.022, -W * 0.93, W * 0.93, [AL, BP, CF2][s], o);
    back(-W * 0.88, W * 0.88, y1 - 0.1, y1 - 0.04, [AL, P, AL][s]);   // its frame seen from behind: a rail along the top, a post at each side
    if (!s) return;
    for (const sd of [-1, 1]) back(sd * W * 0.9 - 0.05, sd * W * 0.9 + 0.05, y0 + 0.02, y1 - 0.12, s === 1 ? P : CF2);
    const q = (u) => Y(u, 0.032 + t(u)), w = W * 0.62;   // (a line across it)
    if (steep) K.box(X(0.55) + 0.01, q(0.45), 0, X(0.45) - X(0.55) + 0.012, q(0.55) - q(0.45), 2 * w, 0, s === 1 ? BP : RED, null, true, o);
    else fc(K, [[X(0.45), q(0.45), -w], [X(0.45), q(0.45), w], [X(0.55), q(0.55), w], [X(0.55), q(0.55), -w]], s === 1 ? BP : RED, [0, 1, 0], o);
    for (const sd of [-1, 1]) {   // the side fins behind the cab: they close the gap to the box
      const b = [0, 0.2, 0.3][s], z = sd * (W + 0.004), ya = y1 + [0, 0.02, 0.1][s], yb = y1 + [0, 0.01, 0.04][s];
      K.endplate([[X(0.78), Y(0.78, 0.02)], [m.x - b, y0 + 0.02], [m.x - b * 1.1, ya], [m.x + 0.06, yb], [X(0.78), Y(0.78, t(0.78) - 0.02)]], z, 0.024, s === 1 ? P : CF2, o);
      if (s === 2) fc(K, [[m.x - 0.33, ya + 0.002, z - 0.014], [m.x - 0.33, ya + 0.002, z + 0.014], [m.x + 0.06, yb + 0.002, z + 0.014], [m.x + 0.06, yb + 0.002, z - 0.014]], RED, [0, 1, 0], o);
    }
    if (s === 2) {   // a wing over its edge, on two stays
      K.wingPlank(m.x + 0.12, y1 + 0.13, m.x - 0.28, y1 + 0.2, 0.034, -W * 0.99, W * 0.99, CF, o); K.box(m.x - 0.285, y1 + 0.19, 0, 0.014, 0.03, W * 1.96, 0, RED, null, false, o);
      for (const sd of [-1, 1]) K.endplate([[m.x + 0.06, y1 - 0.02], [m.x - 0.08, y1 - 0.02], [m.x - 0.14, y1 + 0.17], [m.x - 0.02, y1 + 0.15]], sd * W * 0.45, 0.02, AL, o);
    }
  }
  // the FORMULA's and the LM's: round and over the wing they have (js/render.js bumperR). m: x its middle, w its half span, yt its top, yl the
  // lower edge of its end plates (its upper flap opens: the new ones stay clear of it)
  function visoko(K, n, m) {
    const s = n < 10 ? 0 : n < 16 ? 1 : 2, P = K.paint, o = { part: m.part || 'bumperR' }, c = [BP, P, CF][s], x = m.x, w = m.w + [0.01, 0.05, 0.12][s], pl = (x0, y0, x1, y1, th, col) => K.wingPlank(x + x0, y0, x + x1, y1, th, -w, w, col, o);
    const T = m.yt + [0.14, 0.28, 0.46][s] * (m.h || 1), B = -[0.3, 0.38, 0.5][s], yl = m.yl;
    for (const sd of [-1, 1]) {
      K.endplate([[x + 0.28, Math.min(T - 0.22, yl + [0.14, 0.02, -0.04][s])], [x + B + 0.06, yl + [0.14, -0.02, -0.08][s]], [x + B, T - 0.16], [x + B, T], [x, T], [x + 0.28, T - 0.2]], sd * (w + 0.012), 0.022, c, o);
      const z = sd * (w + 0.0245), q = (ya, yb, col, e = 0.24) => fc(K, [[x + B + 0.03, ya, z], [x + e, ya, z], [x + e, yb, z], [x + B + 0.03, yb, z]], col, [0, 0, sd], o);
      if (s === 0) { const u = Math.max(yl + 0.155, Math.min(yl + 0.42, T - 0.25)); q(u, u + 0.02, AL, 0.2); }   // (on a low plate, too, between its lower and upper edge)
      else if (s === 1) q(yl + 0.12, yl + 0.24, BP); else { q(yl + 0.12, yl + 0.15, RED); for (let i = 0; i < 3; i++) K.box(x + B + 0.2, yl + 0.26 + i * 0.09, z + sd * 0.004, 0.3, 0.03, 0.012, 0, AL, null, false, o); }
    }
    pl(-0.06, T - 0.09, B + 0.01, T - 0.025, 0.024, c); pl(B + 0.018, T - 0.045, B + 0.002, T + 0.012, 0.014, [AL, BP, RED][s]);   // (the added flap over the two, a gurney on its edge)
    if (s) pl(0.16, T - 0.2, -0.12, T - 0.12, 0.024, s === 1 ? BP : CF2);
    if (s === 2) { pl(0.26, T - 0.3, 0.1, T - 0.235, 0.022, CF2); pl(0.2, yl + 0.14, -0.22, yl + 0.22, 0.022, CF); for (const sd of [-1, 1]) K.endplate([[x + 0.2, yl + 0.16], [x + 0.04, yl + 0.16], [x - 0.22, T - 0.1], [x - 0.08, T - 0.1]], sd * w * 0.36, 0.018, AL, o); }
  }
  // an off-roader's: a visor over the rear edge of its roof (x, y; w: half its width), (2) with cheeks, (3) with a second wing on stays
  function stresni(K, n, m) {
    const s = n < 10 ? 0 : n < 16 ? 1 : 2, o = { part: m.part || 'body' }, c = [BP, K.paint, CF][s], e = [AL, BP, RED][s], x = m.x, y = m.y, W = m.w, L = [0.24, 0.4, 0.5][s], up = [0.05, 0.13, 0.17][s], th = [0.032, 0.038, 0.042][s], xe = x - L, ye = y + up;
    K.wingPlank(x + 0.06, y + 0.012, xe, ye, th, -W, W, c, o);
    K.box(xe - 0.004, ye - 0.006, 0, 0.016, th + [0.02, 0.012, 0.012][s], 2 * W - 0.02, 0, e, null, false, o);
    for (const sd of [-1, 1]) K.endplate([[x + 0.05, y - 0.03], [x - 0.02, y - [0.06, 0.13, 0.19][s]], [x - L * 0.8, ye - [0.06, 0.12, 0.17][s]], [xe, ye + 0.012], [x + 0.05, y + 0.03]], sd * (W + 0.01), 0.02, s === 1 ? BP : c, o);
    if (!s) return;
    K.box(xe + 0.03, ye - 0.019, 0, 0.03, 0.024, W * 0.7, 0, RED, null, false, o);   // (a brake lamp under it)
    if (s < 2) return;
    K.wingPlank(x + 0.02, ye + 0.09, xe - 0.08, ye + 0.17, 0.034, -W * 0.98, W * 0.98, CF2, o); K.box(xe - 0.085, ye + 0.158, 0, 0.014, 0.032, W * 1.94, 0, RED, null, false, o);
    for (const sd of [-1, 1]) { K.endplate([[x - 0.05, ye - 0.05], [x - 0.2, ye - 0.03], [x - 0.24, ye + 0.13], [x - 0.12, ye + 0.11]], sd * W * 0.45, 0.02, AL, o); K.endplate([[x + 0.05, ye + 0.02], [xe - 0.1, ye + 0.06], [xe - 0.1, ye + 0.21], [x + 0.02, ye + 0.13]], sd * (W * 0.98 + 0.01), 0.018, CF, o); }
  }
  // a race pickup's: over its bed, between end plates on a pylon on each of its rails (x: the pylons' middle, y: the rails' top, yd: the first plane's height, z: the pylons, w: half the first width); one plane, a plane with a flap, two planes
  function keson(K, n, m) {
    const s = n < 10 ? 0 : n < 16 ? 1 : 2, P = K.paint, o = { part: m.part || 'wing' }, c = [BP, P, CF][s], x = m.x, w = m.w + [0, 0.05, 0.1][s], T = m.yd + [0.12, 0.28, 0.5][s], xf = x + [0.4, 0.46, 0.5][s], xr = x - [0.44, 0.5, 0.56][s];
    const pl = (x0, y0, x1, y1, th, col) => K.wingPlank(x0, y0, x1, y1, th, -w, w, col, o), R = [0.1, 0.12, 0.13][s], xa = xf - 0.06, xb = xr + [0.02, 0.18, 0.14][s], at = (a) => m.yd + R * (xa - a) / (xa - xb) + 0.016;   // (at: in the first plane's thickness)
    for (const sd of [-1, 1]) {
      K.endplate([[x - 0.14, m.y - 0.01], [x - 0.2, at(x - 0.2)], [x + 0.06, at(x + 0.06)], [x + 0.14, m.y - 0.01]], sd * m.z, 0.03, [GR, BP, AL][s], o);
      K.endplate([[xf - 0.06, m.yd - 0.12], [xr, m.yd - [0.1, 0.13, 0.17][s]], [xr, T + 0.04], [x - 0.05, T + 0.02], [xf, m.yd + [0.06, 0.12, 0.2][s]]], sd * (w + 0.012), 0.022, c, o);
      const z = sd * (w + 0.0245), q = (xa, xb, ya, yb, col) => fc(K, [[xa, ya, z], [xb, ya, z], [xb, yb, z], [xa, yb, z]], col, [0, 0, sd], o);
      q(xr + 0.04, xf - 0.1, m.yd - 0.07, m.yd - [0.05, 0.01, 0.04][s], [AL, BP, RED][s]); if (s === 2) for (let i = 0; i < 3; i++) q(xr + 0.06, x - 0.1, m.yd + 0.1 + i * 0.1, m.yd + 0.135 + i * 0.1, AL);
    }
    pl(xa, m.yd, xb, m.yd + R, 0.04, c); if (!s) return K.box(xr + 0.012, m.yd + 0.082, 0, 0.016, 0.05, 2 * w - 0.02, 0, AL, null, false, o);
    if (s === 1) { pl(xr + 0.22, m.yd + 0.15, xr + 0.02, T - 0.03, 0.026, BP); return K.box(xr + 0.012, T - 0.04, 0, 0.016, 0.05, 2 * w - 0.02, 0, RED, null, false, o); }
    pl(x + 0.1, T - 0.14, xr + 0.02, T - 0.02, 0.034, CF2); K.box(xr + 0.012, T - 0.035, 0, 0.016, 0.06, 2 * w - 0.02, 0, RED, null, false, o);
    for (const sd of [-1, 1]) K.endplate([[x + 0.08, m.yd + 0.04], [x - 0.3, m.yd + 0.09], [x - 0.34, T - 0.06], [x - 0.02, T - 0.11]], sd * w * 0.4, 0.018, AL, o);
  }
  // ---- TAIFUN LM's splitter (its sides and its diffuser as a car's): over its own slab, taller fences and more dive planes from stage to stage ----
  function lm(K, n, m, M, el) {
    if (el === 1) return avto(K, n, m, M, el);
    if (el) {   // (under its own diffuser: a plank out behind the tail between end plates, longer, steeper and taller from stage to stage; under the exhaust and the tow hook)
      const s = st(n), o = { part: m.partR || 'bumperR' }, xr = m.xr, W = m.w, L = [0.13, 0.27, 0.42][s], y0 = 0.1, y1 = [0.13, 0.23, 0.34][s], c = [BP, K.paint, CF][s], h = [0.05, 0.13, 0.25][s], zp = W + 0.012;
      K.wingPlank(xr + 0.05, y0, xr - L, y1, 0.02, -W, W, c, o); K.wingPlank(xr - L + 0.014, y1 + 0.017, xr - L - 0.004, y1 + [0.026, 0.04, 0.05][s], 0.014, -W, W, [AL, BP, RED][s], o);
      for (const sd of [-1, 1]) K.endplate([[xr + 0.1, y0 - 0.03], [xr - L - 0.02, y1 - 0.05], [xr - L - 0.02, y1 + h], [xr - 0.02, y0 + 0.13 + h], [xr + 0.1, y0 + 0.13 + h * 0.6]], sd * zp, 0.016, [BP, BP, CF2][s], o);
      const Z = [[], [-0.32, 0.32], [-0.64, -0.32, 0, 0.32, 0.64]][s], at = (x) => y0 + (y1 - y0) * (xr + 0.05 - x) / (L + 0.05);
      for (const z of Z) K.endplate([[xr - 0.04, at(xr - 0.04) + 0.004], [xr - L + 0.02, at(xr - L + 0.02) + 0.004], [xr - L + 0.02, at(xr - L + 0.02) - 0.07], [xr - 0.04, Math.max(0.05, at(xr - 0.04) - 0.04)]], z, 0.012, s === 2 ? RED : AL, o);
      return;
    }
    const s = st(n), P = K.paint, o = { part: 'bumperF' }, xe = [2.68, 2.76, 2.86][s], c = [BP, BP, CF][s], pl = (x0, y0, x1, y1, th, z0, z1, col) => K.wingPlank(x0, y0, x1, y1, th, Math.min(z0, z1), Math.max(z0, z1), col, o);
    pl(xe, 0.044, 2.3, 0.044, 0.018, -0.975, 0.975, c); fc(K, [[xe + 0.002, 0.046, -0.97], [xe + 0.002, 0.046, 0.97], [xe + 0.002, 0.06, 0.97], [xe + 0.002, 0.06, -0.97]], [AL, AL, RED][s], [1, 0, 0], o);
    for (const sd of [-1, 1]) {
      const e = (pts, z, th, col) => K.endplate(pts, sd * z, th, col, o), dive = (x0, y0, x1, y1, w, col) => pl(x0, y0, x1, y1, 0.014, sd * 0.94, sd * w, col);
      if (s === 0) { e([[xe - 0.01, 0.044], [2.12, 0.044], [2.12, 0.2], [2.34, 0.2]], 0.988, 0.016, BP); K.box(2.34, 0.09, sd * 0.999, 0.36, 0.018, 0.008, 0, AL, null, false, o); }
      else if (s === 1) { e([[xe - 0.01, 0.044], [2.1, 0.044], [2.1, 0.3], [2.32, 0.3], [2.62, 0.13]], 0.99, 0.018, P); dive(2.44, 0.2, 2.18, 0.27, 1.09, BP); dive(2.38, 0.42, 2.14, 0.49, 1.07, BP); K.endplate([[xe - 0.08, 0.06], [2.5, 0.06], [2.5, 0.15], [2.56, 0.15]], sd * 0.5, 0.014, P, o); }
      else {
        e([[xe - 0.01, 0.044], [2.08, 0.044], [2.08, 0.42], [2.26, 0.42], [2.68, 0.16]], 0.992, 0.018, CF); fc(K, [[2.262, 0.422, sd * 0.982], [2.262, 0.422, sd * 1.002], [2.682, 0.162, sd * 1.002], [2.682, 0.162, sd * 0.982]], RED, [0.5, 1, 0], o);
        for (let i = 0; i < 3; i++) dive(2.5 - i * 0.06, [0.18, 0.42, 0.53][i], 2.18 - i * 0.03, [0.27, 0.5, 0.6][i], 1.13 - i * 0.02, CF2);
        K.bar([2.5, 0.27, sd * 0.3], [2.8, 0.06, sd * 0.36], 0.009, AL, o); for (const z of [0.56, 0.72]) K.endplate([[xe - 0.07, 0.06], [2.46, 0.06], [2.46, 0.2], [2.56, 0.2]], sd * z, 0.012, CF2, o);
      }
    }
  }

  // ---- an open racer (a cigar, a boat tail, a kart): everything hung on its narrow hull, ahead of, between and behind its bare wheels ----
  // the front (xf, yf: the nose's face and foot, w: half its width there, wm: how far out it may go): a chin lip; painted winglets on the
  // nose; a carbon wing across under it. The sides (ws: the hull's foot, zi: how far in they hold on, wo: how far out the third goes):
  // a strip; a painted board; a carbon floor with fins. The rear (xr, yr, w, wm): a lip under the tail; a diffuser; a wide one of carbon
  function odprt(K, n, m, M, el) {
    const s = st(n), P = K.paint, o = { part: el === 1 ? 'body' : el ? m.partR || 'bumperR' : m.partF || 'bumperF' }, pl = (x0, y0, x1, y1, th, z0, z1, col) => K.wingPlank(x0, y0, x1, y1, th, Math.min(z0, z1), Math.max(z0, z1), col, o);
    const both = (f) => { for (const sd of [-1, 1]) f((pts, z, th, col) => K.endplate(pts, sd * z, th, col, o), (a, b, y, h, z0, z1, col) => K.box((a + b) / 2, y, sd * (z0 + z1) / 2, b - a, h, z1 - z0, 0, col, null, false, o), (z) => sd * z); };
    if (el === 0) {
      const x = m.xf, y = m.yf, w = m.w, W = m.wm, ny = m.ny || y + 0.06, nw = m.nw || w, zh = m.zh || nw * 0.5;   // (ny, nw: the winglets' height and the nose's half width there, sy: the stays' tops, zh: clear of a tow hook)
      both(e => e([[x, y - 0.03], [x - 0.08, y - 0.024], [x - 0.2, m.sy || ny], [x - 0.1, m.sy || ny]], nw * 0.5, 0.014, [BP, BP, AL][s]));   // (two stays up into the nose)
      if (s === 0) { pl(x + 0.07, y - 0.036, x - 0.1, y - 0.016, 0.018, -w - 0.06, w + 0.06, BP); pl(x + 0.082, y - 0.04, x + 0.066, y - 0.04, 0.028, -w - 0.06, w + 0.06, AL); both(e => e([[x + 0.07, y - 0.038], [x - 0.12, y - 0.022], [x - 0.12, y + 0.07], [x - 0.03, y + 0.07]], w + 0.065, 0.014, BP)); }
      else if (s === 1) {
        pl(x + 0.09, y - 0.036, x - 0.1, y - 0.014, 0.018, -w - 0.02, w + 0.02, BP);
        both((e, b, z) => { const we = w + (W - w) * 0.66; pl(x + 0.03, ny - 0.03, x - 0.15, ny + 0.03, 0.018, z(nw - 0.05), z(we), P); pl(x - 0.14, ny + 0.045, x - 0.16, ny + 0.085, 0.012, z(nw - 0.04), z(we), BP); e([[x + 0.07, ny - 0.06], [x - 0.16, ny - 0.04], [x - 0.18, ny + 0.11], [x - 0.05, ny + 0.09]], we + 0.006, 0.016, BP); });
      } else {
        pl(x + 0.17, y - 0.045, x - 0.07, y - 0.022, 0.018, -W, W, CF); pl(x + 0.182, y - 0.047, x + 0.166, y - 0.047, 0.022, -W, W, RED);
        both((e, b, z) => { pl(x + 0.04, y + 0.005, x - 0.1, y + 0.07, 0.016, z(zh), z(W), CF2); pl(x - 0.06, y + 0.1, x - 0.14, y + 0.18, 0.014, z(Math.max(zh, nw * 0.9)), z(W), RED); e([[x + 0.19, y - 0.055], [x - 0.13, y - 0.055], [x - 0.155, y + 0.21], [x - 0.02, y + 0.2], [x + 0.13, y + 0.03]], W + 0.008, 0.018, CF); });
      }
    } else if (el === 1) {
      const [x0, x1] = m.sill, y = m.ys, ws = m.ws, zi = m.zi, q = m.wo || 0.2, xm = (x0 + x1) / 2, L = x1 - x0;
      both((e, b, z) => {
        if (s === 0) { b(x0, x1, y - 0.014, 0.018, zi, ws + 0.17 * q, BP); e([[x0, y - 0.01], [x1, y - 0.01], [x1 - 0.05, y + 0.085], [x0 + 0.05, y + 0.085]], ws + 0.17 * q, 0.014, BP); b(x0 + 0.03, x1 - 0.03, y + 0.022, 0.018, ws + 0.17 * q + 0.004, ws + 0.17 * q + 0.011, AL); }
        else if (s === 1) { b(x0 - 0.02, x1 + 0.02, y - 0.02, 0.02, zi, ws + 0.56 * q, BP); e([[x0 - 0.02, y - 0.004], [x1 + 0.02, y - 0.004], [x1 - 0.12, y + 0.14], [x0 + 0.05, y + 0.14]], ws + 0.5 * q, 0.016, P); b(xm - L * 0.22, xm + L * 0.22, y + 0.045, 0.03, ws + 0.5 * q + 0.006, ws + 0.5 * q + 0.013, BP); }
        else {
          const zo = ws + q; b(x0 - 0.03, x1 + 0.03, y - 0.026, 0.018, zi, zo, CF); b(x0 - 0.03, x1 + 0.03, y - 0.03, 0.026, zo, zo + 0.012, RED);
          e([[x0 - 0.03, y - 0.012], [x0 + 0.42 * L, y - 0.012], [x0 + 0.12 * L, y + 0.22], [x0 - 0.03, y + 0.24]], zo - 0.012, 0.016, CF2); e([[x1 - 0.42 * L, y - 0.012], [x1 + 0.03, y - 0.012], [x1 - 0.02, y + 0.13], [x1 - 0.12 * L, y + 0.18]], zo - 0.012, 0.016, CF2);
          e([[xm - 0.2 * L, y - 0.012], [xm + 0.2 * L, y - 0.012], [xm + 0.1 * L, y + 0.09], [xm - 0.14 * L, y + 0.09]], ws + 0.55 * q, 0.012, CF);
        }
      });
    } else {
      const x = m.xr, y = m.yr, w = m.w, W = m.wm, u = w + (W - w) * 0.5, fin = (x0, x1, h, dy, z, col) => K.endplate([[x0, y - 0.03], [x1, y - 0.03], [x1, y + dy], [x0, y - h]], z, 0.012, col, o);
      both(e => e([[x + 0.13, y - 0.025], [x + 0.02, y - 0.01], [x + 0.08, y + (m.sy || 0.1)], [x + 0.2, y + (m.sy || 0.1)]], w * 0.6, 0.014, s === 2 ? AL : BP));   // (its stays up into the tail)
      if (s === 0) { pl(x + 0.14, y - 0.016, x - 0.1, y + 0.012, 0.016, -w - 0.07, w + 0.07, BP); pl(x - 0.096, y + 0.024, x - 0.106, y + 0.052, 0.014, -w - 0.07, w + 0.07, AL); both(e => e([[x + 0.12, y - 0.045], [x - 0.09, y - 0.035], [x - 0.11, y + 0.045], [x + 0.12, y - 0.004]], w + 0.07, 0.014, BP)); }
      else if (s === 1) { pl(x + 0.16, y - 0.03, x - 0.2, y + 0.045, 0.018, -u, u, BP); both(e => { e([[x + 0.16, y - 0.055], [x - 0.2, y - 0.045], [x - 0.23, y + 0.13], [x + 0.08, y + 0.01]], u + 0.004, 0.018, P); e([[x + 0.12, y - 0.05], [x - 0.18, y - 0.03], [x - 0.19, y + 0.045], [x + 0.12, y - 0.018]], u * 0.36, 0.012, GR); }); }
      else {
        pl(x + 0.2, y - 0.045, x - 0.32, y + 0.075, 0.018, -W, W, CF); pl(x - 0.312, y + 0.088, x - 0.33, y + 0.135, 0.016, -W, W, RED);
        both(e => { e([[x + 0.2, y - 0.055], [x - 0.32, y - 0.045], [x - 0.36, y + 0.2], [x - 0.2, y + 0.2], [x + 0.1, y + 0.03]], W + 0.004, 0.018, CF2); for (const k of [0.3, 0.66]) e([[x + 0.16, y - 0.055], [x - 0.29, y - 0.03], [x - 0.3, y + 0.075], [x + 0.16, y - 0.034]], W * k, 0.012, CF2); });
      }
    }
  }

  DELI.krila = { tovornjak: usmernik, formula: visoko, lm: visoko, teren: stresni, keson };

  // ---- where they go on a vehicle that had no kit (or whose kit had no sills). v: whose shapes (cars when missing); 0-2 the three places' own numbers ----
  const MESTA = {
    titan: { v: 'tovornjak', 0: { xf: 2.95, w: 1.22, yf: 0.33 }, 1: { sill: [-1.38, 0.98], ws: 1.23, ys: 0.38 }, 2: { xr: -2.95, w: 1.2, yr: 0.65 }, krilo: { v: 'tovornjak', xb: 2.2, w: 1.04 } },
    formula: { v: 'formula', krz: [-2.0, 0.42], fs: 0.35, 0: {}, 1: {}, 2: {}, krilo: { v: 'formula', x: -2.4, w: 0.5, yt: 1.06, yl: 0.48, part: 'bumperR' } },
    lm: { v: 'lm', krz: [-1.9, 0.7], 0: { xf: 2.56, w: 0.97, yf: 0.06 }, 1: { sill: [-0.97, 1.07], ws: 0.98, ys: 0.06 }, 2: { xr: -2.44, w: 0.95, yr: 0.18 }, krilo: { v: 'lm', x: -2.24, w: 0.92, yt: 1.16, yl: 0.7, part: 'bumperR' } },
    // (the other old bodies: 26. 12.; KAZE's and BURJA's own wing stays, the new one goes round and over it)
    kaze: { 0: { xf: 2.2, w: 0.84, yf: 0.33 }, 1: { sill: [-0.87, 0.77], ws: 0.885, ys: 0.27 }, 2: { xr: -2.2, w: 0.86, yr: 0.32 }, krilo: { v: 'lm', x: -1.86, w: 0.82, yt: 1.17, yl: 0.95, h: 0.8, part: 'body' } },
    rally: { 0: { xf: 2.0, w: 0.89, yf: 0.32 }, 1: { sill: [-0.82, 0.72], ws: 0.9, ys: 0.3 }, 2: { xr: -2.0, w: 0.89, yr: 0.36 }, krilo: { v: 'lm', x: -1.67, w: 0.95, yt: 1.6, yl: 1.36, h: 0.75, part: 'body' } },
    muscle: { 0: { xf: 2.36, w: 0.91, yf: 0.35 }, 1: { sill: [-0.87, 0.84], ws: 0.93, ys: 0.29 }, 2: { xr: -2.37, w: 0.91, yr: 0.36 }, krilo: { x: -2.2, w: 0.75, part: 'body', top: [[-2.2, 0.97], [-1.83, 1.02]] } },
    ev: { 0: { xf: 2.33, w: 0.9, yf: 0.21 }, 1: { sill: [-0.91, 0.95], ws: 0.97, ys: 0.25 }, 2: { xr: -2.34, w: 0.93, yr: 0.19 }, krilo: { x: -2.1, w: 0.72, part: 'body', top: [[-2.1, 0.88], [-1.76, 0.88]] } },
    // (what lies close by: turn signals, a tow hook, a rounder side)
    tiger: { 0: { canY: 0.2 } }, panter: { 0: { canY: 0.17 } }, sovadirka: { 2: { gap: 0.25 } }, srsen: { 2: { gap: 0.125, tail: 1 } }, hudournik: { 2: { gap: 0.13, tail: 1 } }, gad: { 2: { yr: 0.17, valY: 0.235, valX: 0.09 } }, jastreb: { 0: { canY: 0.19 }, 1: { ws: 0.82 }, 2: { valY: 0.31 } }, lisica: { 0: { yf: 0.22, canY: 0.215 } },
    // the open racers and the kart
    strelica: { v: 'odprt', 0: { xf: 1.8, w: 0.15, wm: 0.62, yf: 0.2, ny: 0.28, nw: 0.15, sy: 0.235, partF: 'nose' }, 1: { sill: [-0.5, 0.5], ws: 0.31, zi: 0.2, ys: 0.12 }, 2: { xr: -1.79, w: 0.18, wm: 0.5, yr: 0.165, sy: 0.15, partR: 'body', tp: [-1.79, 0.09, 0.06] } },
    blisk: { v: 'odprt', 0: { xf: 1.85, w: 0.25, wm: 0.6, yf: 0.25, ny: 0.4, nw: 0.185, zh: 0.27, partF: 'nose', hb: { 1: [[0.09, 0.1, 0.22, 0.4], [0.31, 0.32, 0.21, 0.32]], 7: [[0.09, 0.1, 0.22, 0.4]], 16: [[0.09, 0.1, 0.22, 0.4], [0.27, 0.62, 0.19, 0.46]] } }, 1: { sill: [-0.62, 0.82], ws: 0.33, zi: 0.2, ys: 0.27 }, 2: { xr: -1.85, w: 0.14, wm: 0.5, yr: 0.35, sy: 0.14, partR: 'tail' } },
    mravlja: { v: 'odprt', 0: { xf: 0.94, w: 0.48, nw: 0.44, wm: 0.62, yf: 0.075, partF: 'nose' }, 1: { sill: [-0.26, 0.27], ws: 0.67, zi: 0.5, ys: 0.05, wo: 0.1 }, 2: { xr: -0.93, w: 0.5, wm: 0.64, yr: 0.08, partR: 'bumperR', tp: 0 } },
    cisterna: { v: 'tovornjak', 0: { xf: 2.95, w: 1.22, yf: 0.33 }, 1: { sill: [-1.38, 0.98], ws: 1.23, ys: 0.38 }, 2: { xr: -2.95, w: 1.2, yr: 0.65 }, krilo: { v: 'tovornjak', xb: 2.2, w: 1.04 } },
    miska: { 0: { sty: 0 } },   // (a chrome bumper: no stays through it)
    pokrogli: { 0: { sty: 0 } },
    kamen: { v: 'tovornjak', 0: { xf: 3.14, w: 1.16, yf: 0.86, h: 1.5, sty: 0.03 }, 1: { sill: [-1.43, 1.23], ws: 1.2, ys: 0.68 }, 2: { xr: -3.17, w: 1.2, yr: 0.84, h: 1.3 }, krilo: { v: 'tovornjak', xb: -0.02, w: 0.95 } },
    zrcalni: { v: 'tovornjak', 0: { xf: 3.14, w: 1.16, yf: 0.86, h: 1.5, sty: 0.03 }, 1: { sill: [-1.43, 1.23], ws: 1.2, ys: 0.68 }, 2: { xr: -3.15, w: 1.2, yr: 0.84, h: 1.3 }, krilo: { v: 'tovornjak', xb: -0.02, w: 0.72 } },
    // the monster trucks: under the bumpers and along the frame (k: the plates' size)
    goljat: { v: 'teren', 0: { xf: 2.52, w: 1.0, yf: 1.3, k: 1.4, lb: 0 }, 1: { sill: [-0.72, 0.76], ws: 1.14, ys: 1.3, k: 1.6 }, 2: { xr: -2.52, w: 1.0, yr: 1.3, k: 1.4 } },
    mamut: { v: 'teren', 0: { xf: 2.57, w: 1.0, yf: 1.31, k: 1.4, lb: 0.02 }, 1: { sill: [-0.72, 0.76], ws: 1.14, ys: 1.3, k: 1.6 }, 2: { xr: -2.55, w: 1.0, yr: 1.36, k: 1.4, lb: 0 } },
    nosorogmt: { v: 'teren', 0: { xf: 2.57, w: 1.0, yf: 1.31, k: 1.4, lb: 0.02 }, 1: { sill: [-0.72, 0.76], ws: 1.14, ys: 1.3, k: 1.6 }, 2: { xr: -2.55, w: 1.0, yr: 1.36, k: 1.4 } },
    slonmt: { v: 'teren', 0: { xf: 2.54, w: 1.0, yf: 1.305, k: 1.4, lb: 0.02 }, 1: { sill: [-0.72, 0.76], ws: 1.15, ys: 1.31, k: 1.6 }, 2: { xr: -2.56, w: 1.0, yr: 1.36, k: 1.4, lb: 0 } },
    // off the road (their roof spoiler: krilo.x, y the roof's rear edge)
    truck: { v: 'teren', 0: { xf: 2.63, w: 0.98, yf: 0.62, k: 1.5, fd: 0.06 }, 1: { sill: [-0.92, 1.02], ws: 1.0, ys: 0.62, k: 1.2 }, 2: { xr: -2.6, w: 0.98, yr: 0.64, k: 1.5 },   // (its wing on the cage's hoop over the bed)
      krilo: { v: 'keson', x: -2.2, y: 1.6, yd: 1.86, z: 0.84, w: 0.98, part: 'body' } },
    gozdar: { v: 'teren', 0: { xf: 2.45, w: 0.82, yf: 0.52, k: 1.4, fd: 0.06, partF: 'bumperF', hl: 0.555 }, 1: { ys: 0.64, ws: 1.02, bi: 0.1, k: 1.15 }, 2: { xr: -2.42, w: 0.86, yr: 0.6, k: 1.4, fd: 0.05 }, krilo: { v: 'keson', x: -2.04, y: 1.16, yd: 1.7, z: 0.96, w: 0.98, part: 'wing' } }, vran: { v: 'teren', 1: { ys: 0.58, ws: 1.06, bi: 0.06 }, 2: { w: 0.7, lb: 0.12 } }, pescenjak: { v: 'teren', 2: { lim: 0.255 }, krilo: { v: 'keson', x: -1.94, y: 1.1, yd: 1.42, z: 0.22, w: 0.76, part: 'cover' } },
    medved: { v: 'teren', 1: { ys: 0.41 }, krilo: { v: 'teren', x: -2.1, y: 1.82, w: 0.74, part: 'body' } },
    los4x4: { v: 'teren', 1: { ys: 0.54, ws: 1.04, bi: 0.06 }, krilo: { v: 'teren', x: -2.54, y: 1.91, w: 0.8, part: 'body' } },
    pterenec: { v: 'teren', 1: { k: 1.25 }, 2: { k: 1.4 }, krilo: { v: 'teren', x: -2.04, y: 1.755, w: 0.62, part: 'body' } },
    tur: { v: 'teren', 1: { sill: [-0.36, 1.41] }, krilo: { v: 'keson', x: -2.5, y: 1.4, yd: 1.96, z: 1.012, w: 1.04, part: 'body' } },   // (its sills end ahead of the middle axle)
    hrosc: { v: 'teren', 0: { xf: 1.92, w: 0.5, yf: 0.47, lb: 0.06, partF: 'body' }, 1: { sill: [-0.57, 0.7], ws: 0.84, ys: 0.42 }, 2: { xr: -2.04, w: 0.55, yr: 0.35, lb: -0.02, so: 0.08, partR: 'body' }, krilo: { v: 'keson', x: -1.34, y: 1.0, yd: 1.36, z: 0.2, w: 0.66, part: 'cover' } },
  };
  const RIS = { avto, teren, tovornjak, formula, lm, odprt };
  DELI.mesta = (M) => {
    const X = MESTA[M.id] || {}, d = M.def; if (!d || !d.mounts) return;
    const m = d.mounts = Object.assign({}, d.mounts), a = m.aero;
    for (const k of ['lupina', 'krilo']) if (X[k]) m[k] = Object.assign({}, m[k], X[k]);
    TRI.forEach((id, i) => {
      if (m[id] || !a && !X[i]) return;
      const q = m[id] = Object.assign({ v: X.v || 'avto' }, a, X[i]);
      if (!q.sill) q.sill = [-M.b + M.rw + 0.12, M.a - M.rw - 0.12];
      if (q.ys == null) q.ys = Math.min(q.yf || 9, q.yr || 9);
    });
  };
  // the names of the upper rear spoiler's four by the kind of vehicle, [sl, en] (null: the element's own: no wing, a ducktail, a GT wing,
  // a prototype's); a car with a wing of its own is never »without a wing«
  const IME = {
    visoko: [0, ['Dvignjeno krilo', 'Raised wing'], ['Široko krilo', 'Wide wing'], ['Karbonsko dirkalno', 'Carbon race wing']],
    tovornjak: [['Brez usmernika', 'No deflector'], ['Strešni usmernik', 'Roof deflector'], ['Visoki usmernik', 'Tall deflector'], ['Karbonski s krilcem', 'Carbon with a winglet']],
    teren: [['Brez spojlerja', 'No spoiler'], ['Strešni spojler', 'Roof spoiler'], ['Široki spojler', 'Wide spoiler'], ['Karbonski dvojni', 'Carbon twin']],
    keson: [['Brez krila', 'No wing'], ['Krilo na stebričkih', 'Wing on pylons'], ['Široko krilo', 'Wide wing'], ['Karbonsko dvojno', 'Carbon twin wing']],
  };
  DELI.ime = (M, el, j) => {
    const m = el === 'krilo' && DELI.mounts(M), v = m && m.krilo && m.krilo.v, up = v === 'formula' || v === 'lm', L = IME[up ? 'visoko' : v];
    return !m ? null : !j && (up || DELI.SER[M.id]) ? ['Serijsko krilo', 'Stock wing'] : L && L[j] || null;
  };
  DELI.rest = (K, M) => { const f = K.fitted, m = M && M.def && M.def.mounts; if (f && m) for (const id of TRI.concat('krilo')) if (f[id] && m[id]) K.deli(id, () => {}); };
  // (which of the four spoilers a point of the body's own paint belongs to (the garage's pick: js/garage3d.js), so that each opens its menu
  // with the stock one on too: low ahead of the front wheels, low behind the rear ones, low between them, the deck's rear edge. K: the
  // garage's measures of the car, q: the point in its frame, on: the panel hit (trunk, hood, door, roof, lamp: only its edge is a spoiler's);
  // krz: [x, y] a rear wing of its own behind and above, fs: how high the side goes)
  const BOX = {}, wingBox = (M) => {   // (where the first bigger upper one stands, [x0, x1, y0, y1], measured once: on the lid's edge, the roof's, a tail's)
    if (M.id in BOX) return BOX[M.id]; let b = null;
    try { b = Render.deliMesh(M, 'krilo', 2, undefined, true).children[0].geometry.boundingBox; } catch (_) { }
    return BOX[M.id] = b && [b.min.x, b.max.x, b.min.y, b.max.y]; };
  const RIM = { zlatica: { r: 0.15 }, mrozdirka: { r: 0.15 }, pescenjak: { l: 0.05 }, gad: { l: 0.05 } };   // (r: how much of a roof with a small sunroof, l: a wider strip of a small lid)
  DELI.spoilerAt = (M, K, q, on) => {
    const X = MESTA[M.id] || {}, f = (q.y - K.bottom) / (K.top - K.bottom), W = X.krz, m = (M.def && M.def.mounts || {}).krilo || {}, B = W || m.v === 'tovornjak' ? null : wingBox(M) || [K.deckX - 0.16, K.deckX + 0.12, K.deckY - 0.06, K.deckY], E = RIM[M.id] || {}, l = E.l || 0;
    const lid = (on === 'trunk' || on === 'hood') && B && B[0] < K.deckX + 0.1;   // (a lid with the wing on its rear edge: a strip of it)
    const up = W ? q.x < W[0] && q.y > W[1] : !B ? q.y > K.top - 0.35 && Math.abs(q.x - m.xb) < 0.45 : lid ? q.x < (X.v === 'odprt' ? B[1] : Math.max(B[0] + 0.16, K.deckX + 0.07) + l) && q.y > (B[2] - K.deckY < 0.3 ? Math.min(B[2], K.deckY) : B[2]) - 0.04 - l : q.x > B[0] - 0.08 && q.x < B[1] + 0.04 && q.y > B[2] - 0.08;
    if (on === 'trunk') return up && !W ? 'krilo' : null;
    if (on === 'roof') return up && (!E.r || q.x < B[0] + E.r) ? 'krilo' : null;   // (the rest of a roof is the sunroof's and the scoop's)
    if (up && on !== 'door' && on !== 'lamp') return 'krilo';
    if (q.x > K.wfx + 0.8 * K.wr) return f < (on === 'hood' ? 0.3 : 0.42) && on !== 'door' ? 'spojler_spredaj' : null;
    if (q.x < K.wrx - 0.8 * K.wr) return f < 0.42 && on !== 'door' ? 'spojler_zadaj' : null;
    return f < (on === 'door' ? 0.13 : X.fs || 0.2) && on !== 'hood' ? 'spojler_strani' : null;
  };
  // (a small open racer, FORMULA: the lamps, springs and stickers lie so close that a finger would never reach these two: places of their own,
  // el -> [x, y, z of one side], among the other small ones in js/garage3d.js spotsOf)
  DELI.spoilerSpots = (M, K) => {
    const X = MESTA[M.id] || {}; if (X.v !== 'odprt' && X.v !== 'formula') return null;
    const r = X[2] || {}, b = X.krz ? null : wingBox(M), o = {};
    if (r.tp !== 0) o.spojler_zadaj = r.tp || [r.xr || K.rear + 0.12, r.yr ? r.yr - 0.05 : K.bottom + 0.15, Math.min(r.w || 0.35, 0.35)];
    if (b) o.krilo = [(b[0] + b[1]) / 2, b[2] + 0.04, 0.1];
    return o; };
  DELI.skirts = DELI.frontLip = (n) => !!n;   // (js/deli/zadaj.js: a fitted side or front spoiler takes the place of its own small lip)
  TRI.forEach((id, el) => DELI.add(id, (K, n, m, M) => { (RIS[m.v] || avto)(K, n, m, M, el); }));
})();
