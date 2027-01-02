// THE SPOILERS of the vehicles a car's own shapes (js/deli/spredaj.js) do not suit: the trucks and the tanker, the monster trucks and the
// off-roaders' rock sliders, the open racers and the kart; and the upper rear one of the off-roaders (js/deli.js krilo asks here by m.v).
// The four spoilers are elements of their own: spojler_spredaj, spojler_strani (left and right together), spojler_zadaj and krilo, each with
// 16 options (the first is the stock part).
//
// DELI.mesta(M): the places of the first three on a vehicle (js/core.js calls it for every model once): those of mounts.aero, and what MESTA
// says of a vehicle that has none. DELI.rest(K, M, drawn): draws the fitted ones that the vehicle's own build does not ask for (js/render.js).
'use strict';
(() => {
  const CF_ = [0.075, 0.078, 0.085], CF2_ = [0.105, 0.11, 0.12], AL_ = [0.74, 0.76, 0.8], DK = [0.09, 0.09, 0.1], BP_ = [0.06, 0.06, 0.065], RED_ = [0.78, 0.09, 0.07], GR_ = [0.16, 0.16, 0.17], LUC = [0.66, 0.05, 0.045];
  const TRI = DELI.SPOJLERJI.slice(0, 3);
  // three sizes of each, in the colours of the same options of a car: the main one, the second one, the edge (bare: a vehicle whose middle size
  // is of bare aluminium where a car's is painted)
  // (the last number: how much of that size, so that two in near the same colours differ in shape too)
  const VRSTE = { 2: [0, BP_, GR_, GR_, 0.66], 3: [0, BP_, GR_, AL_, 0.84], 4: [0, BP_, GR_, RED_, 1], 5: [1, GR_, BP_, BP_, 0.64], 6: [1, 'p', BP_, BP_, 0.64], 7: [1, GR_, BP_, RED_, 0.78], 8: [1, 'p', BP_, RED_, 0.78], 9: [1, BP_, GR_, RED_, 0.9],
    10: [1, BP_, GR_, AL_, 1], 11: [2, BP_, GR_, AL_, 0.76], 12: [2, 'p', BP_, AL_, 0.76], 13: [2, CF_, CF2_, GR_, 0.83], 14: [2, CF_, CF2_, AL_, 0.89], 15: [2, CF_, CF2_, AL_, 0.95], 16: [2, CF_, CF2_, RED_, 1] };
  function barve(K, n, teren) {
    const [s, a, b, e, k] = VRSTE[n] || VRSTE[16], c = a === 'p' ? K.paint : a;
    return s === 0 ? { s, k, E: e, P: c, BP: c, GR: b, AL: e, CF: c, CF2: b, RED: e } : s === 1 ? teren ? { s, k, E: e, P: c, AL: c, GR: n < 9 ? AL_ : e, BP: b, CF: c, CF2: b, RED: e } : { s, k, E: e, P: c, BP: b, GR: b, AL: e, CF: c, CF2: b, RED: e } : { s, k, E: e, P: c, CF: c, CF2: b, BP: b, GR: GR_, AL: n > 15 ? e : AL_, RED: e };
  }
  const fc = (K, pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(nn[0] * out[0] + nn[1] * out[1] + nn[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };

  // ---- off the road: a skid plate under the bumper (front, rear), rock sliders along the sills ----
  function smuci(K, x, dir, y, W, B, o, lim, f = 1, lb = 9, so = 0, fd = 0, ob = 0) {   // (lb: how far back behind the bumper's face it may reach: the tyres' room; so: it stands off the bumper on two brackets that long, clear of the hook; ob: it hangs that far below it on two straps)
    const { s, k: u, E, BP, AL, GR, CF, CF2 } = B;
    const h = Math.min([0.11, 0.17, 0.23][s] * f, y - 0.12) * u, d = [0.06, 0.1, 0.15][s] * f * u + fd, L = Math.min([0.22, 0.31, 0.39][s] * f, d + lb), w = Math.min(W * [0.82, 0.92, 1][s], lim), c = [BP, AL, CF][s], X = (u) => x + dir * u;
    const ring = (z, k) => [[X(-Math.min(0.1, lb + 0.05)), y + 0.004], [X(-0.004), y + 0.022], [X(d * k), y - 0.008], [X(Math.max(d * k - L, -lb)), y - 0.018 - h * k]].map(([a, b]) => [a, b, z]);
    K.skin([[-w, 0.6], [-w * 0.84, 1], [w * 0.84, 1], [w, 0.6]].map(([z, k]) => ring(z, k)), c, c, c, o);
    const r = [0, 0.026, 0.036][s], xe = X(s ? d + 2 * r - 0.007 : d + 0.002), v = w * [0.84, 0.7, 0.7][s]; if (!s) K.box(X(d - 0.004), y - 0.05, 0, 0.018, 0.046, 2 * v, 0, AL, null, false, o); else fc(K, [[xe, y - 0.01, -v], [xe, y - 0.01, v], [xe, y - 0.028, v], [xe, y - 0.028, -v]], E, [dir, 0, 0], o);
    if (ob) for (const sd of [-1, 1]) K.box(X(-so / 2 - 0.03), y - 0.012, sd * w * 0.4, so + 0.03, ob + 0.03, 0.05, 0, GR, null, false, o);
    if (so) for (const sd of [-1, 1]) K.box(X(-so / 2), y - 0.012, sd * w * 0.4, so + 0.02, 0.032, 0.05, 0, GR, null, false, o);
    if (!s) return;
    for (const z of [-0.6, -0.2, 0.2, 0.6]) { const u = s === 1 ? 0.035 : 0.015, q = (t, e) => [X(d - L * t) + dir * 0.002, y - 0.008 - (h + 0.01) * t - 0.003, z * w + e]; fc(K, [q(0.28, -u), q(0.28, u), q(0.72, u), q(0.72, -u)], s === 1 ? DK : AL, [dir, -1, 0], o); }
    K.bar([X(d + r - 0.005), y - 0.019, -w * 0.84], [X(d + r - 0.005), y - 0.019, w * 0.84], r, s === 1 ? GR : CF2, o);   // (a tube along its edge, under the bumper's lamps and hooks)
    if (s === 2) for (const sd of [-1, 1]) K.endplate([[X(d - 0.02), y - 0.018], [X(d - L), y - 0.018 - h], [X(d - L), y - h - 0.065], [X(d * 0.5), y - 0.018 - Math.max(0.06, (h + 0.047) * (d * 0.5 - 0.02) / (L - 0.02) + 0.012)]], sd * w * 0.4, 0.012, CF2, o);
  }
  function teren(K, n, m, M, el) {
    const B = barve(K, n, true), { s, k: u9, E, BP, AL, GR, CF, CF2 } = B;
    if (el === 0) return smuci(K, m.xf, 1, m.yf, m.w, B, { part: m.partF || 'bumperF' }, 9, m.k, m.lb, 0, m.fd);
    if (el === 2) {   // (clear of the exhaust's tips)
      const ex = K.fitted && K.fitted.auspuh, ma = M && M.def && M.def.mounts.auspuh, T = ex && ma && DELI.tips ? DELI.tips(ex, ma) : m.exh ? [m.exh] : [];
      // (a tip in the middle that it would meet: under it, on two straps)
      const y1 = ex && ma && m.pod ? T.reduce((y, t) => Math.abs(t[0]) < 0.15 ? Math.min(y, ma.y - t[1] - 0.03) : y, m.yr) : m.yr;
      return smuci(K, m.xr, -1, y1, m.w, B, { part: m.partR || 'bumperR' }, Math.min(m.lim || 9, ...T.filter(t => Math.abs(t[0]) >= 0.15).map(t => Math.abs(t[0]) - t[1] - 0.03)), m.k, m.lb, m.so, m.fd, (m.ob || 0) + m.yr - y1);
    }
    // rock sliders: a step board on brackets, a tube along its edge (2, 3), a red line (3)
    const [a, b] = m.sill, f = m.k || 1, out = [0.09, 0.14, 0.2][s] * f * u9, yb = m.ys - [0.06, 0.105, 0.155][s] * f * (1 + u9) / 2, t = [0.042, 0.04, 0.045][s] * f, c = [BP, AL, CF][s], o = { part: 'body' }, bi = m.bi || 0;   // (bi: the brackets reach that much further in, where the sill lies behind the flares)
    for (const sd of [-1, 1]) {
      const Z = (q) => sd * (m.ws + q), z = Z(out + 0.001);
      K.box((a + b) / 2, yb, Z(out / 2 - 0.02), b - a, t, out + 0.04, 0, c, null, false, o); fc(K, [[a, yb, z], [b, yb, z], [b, yb + t * (s ? 1 : 0.45), z], [a, yb + t * (s ? 1 : 0.45), z]], [AL, GR, E][s], [0, 0, sd], o);
      for (const k of [0.15, 0.5, 0.85]) K.box(a + (b - a) * k, yb + t, Z(-0.055 - bi / 2), 0.06, Math.max(0.02, m.ys - yb - t + 0.06), 0.05 + bi, 0, s ? GR : BP, null, true, o);
      if (!s) continue;
      K.bar([a + 0.03, yb + t + 0.02, Z(out)], [b - 0.03, yb + t + 0.02, Z(out)], s === 1 ? 0.026 : 0.034, s === 1 ? GR : CF2, o);
      // (a plate from the board up to the sill: no gap over it any more; its ends slanted in)
      const u = 0.06 * f, p = [[a + u, m.ys + 0.02, Z(0.004)], [b - u, m.ys + 0.02, Z(0.004)], [b, yb + t, Z(out * 0.62)], [a, yb + t, Z(out * 0.62)]], q = [Z(-0.05), yb + t];
      fc(K, p, c, [0, 0.4, sd], o); for (const [i, j, x, dx] of [[0, 3, a, -1], [1, 2, b, 1]]) fc(K, [p[i], p[j], [x, q[1], q[0]], [p[i][0], p[i][1], q[0]]], K.shade(c, 0.8), [dx, 0, 0], o);
      if (s === 2) fc(K, [[a + u, m.ys + 0.022, Z(0.008)], [b - u, m.ys + 0.022, Z(0.008)], [b - u * 0.8, m.ys, Z(0.014 + out * 0.1)], [a + u * 0.8, m.ys, Z(0.014 + out * 0.1)]], E, [0, 0.4, sd], o);
    }
  }

  // ---- trucks and tankers: an air dam under the bumper, fairings between the axles, a deflector under the tail ----
  function tovornjak(K, n, m, M, el) {
    const { s, k: u9, E: e, P, BP, AL, GR, CF, CF2 } = barve(K, n), c = [BP, P, CF][s], g = Math.max(0, n - 4 - (n > 5) - (n > 7) - (n > 11));   // (e: its edge, g: how far up the 16 it is, 0-9)
    if (el === 1) {
      const [a, b] = m.sill, y0 = m.ys - [0.05, 0.1, 0.15][s] * u9, y1 = m.ys + [0.2, 0.34, 0.48][s] * u9, out = [0.03, 0.05, 0.08][s], o = { part: 'body' };
      for (const sd of [-1, 1]) {
        const Z = (q) => sd * (m.ws + q), z = Z(out + 0.0015), q = (x0, x1, ya, yb, col) => fc(K, [[x0, ya, z], [x1, ya, z], [x1, yb, z], [x0, yb, z]], col, [0, 0, sd], o);
        K.skin([a, b].map(x => [[-0.03, y1], [out, y1 - 0.04], [out, y0 + 0.02], [out - 0.02, y0], [-0.08, y0 + 0.004]].map(([w, y]) => [x, y, Z(w)])), c, c, c, o);
        q(a + 0.03, b - 0.03, y0 + 0.03, y0 + [0.05, 0.07, 0.06][s], e); for (let i = 0; i < [0, 3, 5][s]; i++) { const x = b - 0.2 - i * 0.13; q(x - 0.08, x, y1 - 0.22, y1 - 0.08, s === 1 ? BP : AL); }
        // (a board out along its foot, from the racing ones on; the carbon ones with a fin at each end)
        const w = out + 0.02 + g * 0.014, ya = y0 + 0.012, u = 0.06 + g * 0.022; if (g < 3) continue;
        K.plate([[a + 0.03, ya, Z(out - 0.03)], [a + 0.03, ya, Z(w)], [b - 0.12, ya, Z(w)], [b - 0.03, ya, Z(out - 0.03)]], 0.018, s === 1 ? BP : CF, o);
        K.rect((a + b) / 2 - 0.045, ya, Z(w + 0.0015), b - a - 0.15, 0.018, e, { dir: sd < 0 ? '-z' : 'z', part: 'body' });
        if (g > 4) { K.endplate([[a + 0.03, ya], [a + 0.1 + g * 0.05, ya], [a + 0.12, ya + u], [a + 0.03, ya + u]], Z(w - 0.01), 0.014, g > 7 ? e : CF2, o);
          K.endplate([[b - 0.12, ya], [b - 0.17 - g * 0.025, ya], [b - 0.17, ya + u * 0.8], [b - 0.12, ya + u * 0.7]], Z(w - 0.01), 0.014, g > 7 ? e : CF2, o); }
      }
      return;
    }
    const F = el === 0, dir = F ? 1 : -1, x = F ? m.xf : m.xr, y = F ? m.yf : m.yr, W = m.w, o = { part: F ? m.partF || 'bumperF' : m.partR || 'bumperR' }, X = (u) => x + dir * u;
    const h = Math.min([0.12, 0.23, 0.34][s] * (m.h || 1), (y - 0.05) * [0.34, 0.66, 0.96][s]) * u9, d = [0.03, 0.06, 0.1][s], y0 = y - h, W9 = W * 0.9, xe = X(d + 0.002);
    const yt = F ? y : y - 0.09, ring = (z, k) => [[X(-0.06), yt + 0.01], [X(0.008), yt + 0.05], [X(d * k), y0 + 0.03], [X(d * k), y0], [X(-0.06), y0 + 0.01]].map(([a, b]) => [a, b, z]);   // (at the tail under the tow hook, on two brackets)
    if (m.ob) for (const sd of [-1, 1]) K.box(X(-0.03), y - 0.01, sd * W * 0.6, 0.03, m.ob + 0.03, 0.09, 0, BP, BP, false, o);
    if (!F) for (const sd of [-1, 1]) K.box(X(-0.03), y0 + 0.02, sd * W * 0.6, 0.03, y - y0 + 0.03, 0.09, 0, BP, BP, false, o);
    K.skin([[-W, 0.4], [-W9, 1], [W9, 1], [W, 0.4]].map(([z, k]) => ring(z, k)), c, c, c, o);
    if (!s) return fc(K, [[xe, y0 + 0.004, -W9], [xe, y0 + 0.004, W9], [xe, y0 + 0.026, W9], [xe, y0 + 0.026, -W9]], e, [dir, 0, 0], o);
    const D = d + (F ? [0, 0.05, 0.06][s] + g * 0.019 : [0, 0.05, 0.08][s] + g * 0.013), Wb = W + [0, 0.01, 0.05][s], slab = (u0, v0, u1, v1, w, t, col) => K.plate([[X(u0), v0, -w], [X(u0), v0, w], [X(u1), v1, w], [X(u1), v1, -w]], t, col, o);
    if (F) {   // a blade along the foot, dark intakes over it; (3) stays and end fences
      slab(-0.12, y0, D, y0, Wb, 0.016, s === 1 ? BP : CF);
      const t = 0.5, xi = X(0.008 + (d - 0.008) * t + 0.012); for (const z of [-0.55, 0, 0.55]) fc(K, [[xi, y0 + h * 0.34, z * W - 0.17], [xi, y0 + h * 0.34, z * W + 0.17], [xi, y0 + h * 0.72, z * W + 0.17], [xi, y0 + h * 0.72, z * W - 0.17]], s === 1 ? BP : GR, [dir, 0, 0], o);
      if (g === 3 || g === 4) for (const sd of [-1, 1]) K.endplate([[X(D), y0], [X(-0.02), y0], [X(-0.02), y0 + h * 0.8], [X(D * 0.5), y0 + h * 0.5]], sd * Wb, 0.014, e, o);   // (the racing ones: low fences)
      if (s === 2) for (const sd of [-1, 1]) {
        K.bar([X(0.004), y + (m.sty || 0.12), sd * W * 0.72], [X(D - 0.04), y0 + 0.01, sd * W * 0.72], 0.012, AL, o);
        K.endplate([[X(D), y0], [X(-0.02), y0], [X(-0.02), y + g * 0.028 - 0.03], [X(D * 0.62), y + g * 0.02 - 0.06]], sd * Wb, 0.016, g > 7 ? e : CF2, o);
      }
    } else {   // a plate that sweeps up behind the tail, fins under it
      const N = s === 1 ? 4 : 6, up = [0, 0.05, 0.1][s];
      slab(-0.11, y0 - 0.005, D, y0 + up, W * 0.96, 0.016, s === 1 ? BP : CF);   // (from behind the mud flaps)
      for (let i = 0; i < N; i++) K.endplate([[X(D - 0.01), y0 + up], [X(-0.1), y0 - 0.005], [X(-0.07), y0 - 0.09], [X(D - 0.05), y0 - [0, 0.045, 0.04][s] - g * 0.008]], (i / (N - 1) * 2 - 1) * W * 0.94, 0.014, g > 7 ? e : s === 1 ? GR : CF2, o);
      if (g > 4) for (const sd of [-1, 1]) K.endplate([[X(D), y0 + up - 0.02], [X(-0.02), y0 - 0.02], [X(-0.02), y0 + 0.02 + g * 0.014], [X(D), y0 + up + g * 0.016]], sd * W * 0.965, 0.014, g > 7 ? e : CF2, o);   // (and fences at its ends)
    }
    const yb = F ? y0 : y0 + [0, 0.05, 0.1][s], xb = X(D + 0.0015), wb = F ? Wb : W * 0.96;   // (the blade's edge)
    fc(K, [[xb, yb - 0.008, -wb], [xb, yb - 0.008, wb], [xb, yb + 0.008, wb], [xb, yb + 0.008, -wb]], e, [dir, 0, 0], o);
  }

  // ---- an open racer (a cigar, a boat tail, a kart): everything hung on its narrow hull, ahead of, between and behind its bare wheels ----
  // the front (xf, yf: the nose's face and foot, w: half its width there, wm: how far out it may go): a chin lip; painted winglets on the
  // nose; a carbon wing across under it. The sides (ws: the hull's foot, zi: how far in they hold on, wo: how far out the third goes):
  // a strip; a painted board; a carbon floor with fins. The rear (xr, yr, w, wm): a lip under the tail; a diffuser; a wide one of carbon
  // (t9: how high the third size's end plates are)
  function odprt(K, n, m, M, el) {
    const { s, k: u9, E, P, BP, AL, GR, CF, CF2 } = barve(K, n), t9 = 0.13 + (u9 - 0.76) * 0.7, o = { part: el === 1 ? 'body' : el ? m.partR || 'bumperR' : m.partF || 'bumperF' }, pl = (x0, y0, x1, y1, th, z0, z1, col) => K.wingPlank(x0, y0, x1, y1, th, Math.min(z0, z1), Math.max(z0, z1), col, o);
    const both = (f) => { for (const sd of [-1, 1]) f((pts, z, th, col) => K.endplate(pts, sd * z, th, col, o), (a, b, y, h, z0, z1, col) => K.box((a + b) / 2, y, sd * (z0 + z1) / 2, b - a, h, z1 - z0, 0, col, null, false, o), (z) => sd * z); };
    if (el === 0) {
      const x = m.xf, y = m.yf, w = m.w, W = m.w + (m.wm - m.w) * u9, ny = m.ny || y + 0.06, nw = m.nw || w, zh = m.zh || nw * 0.5;   // (ny, nw: the winglets' height and the nose's half width there, sy: the stays' tops, zh: clear of a tow hook)
      both(e => e([[x, y - 0.03], [x - 0.08, y - 0.024], [x - 0.2, m.sy || ny], [x - 0.1, m.sy || ny]], nw * 0.5, 0.014, [BP, BP, AL][s]));   // (two stays up into the nose)
      if (s === 0) { pl(x + 0.07, y - 0.036, x - 0.1, y - 0.016, 0.018, -w - 0.06, w + 0.06, BP); pl(x + 0.082, y - 0.04, x + 0.066, y - 0.04, 0.028, -w - 0.06, w + 0.06, AL); both(e => e([[x + 0.07, y - 0.038], [x - 0.12, y - 0.022], [x - 0.12, y + 0.07 * u9], [x - 0.03, y + 0.07 * u9]], w + 0.065, 0.014, BP)); if (n > 9) pl(x - 0.092, y - 0.004, x - 0.108, y + 0.046, 0.014, -w - 0.06, w + 0.06, E); }
      else if (s === 1) {
        pl(x + 0.09, y - 0.036, x - 0.1, y - 0.014, 0.018, -w - 0.02, w + 0.02, BP);
        both((e, b, z) => { const we = w + (W - w) * 0.66; pl(x + 0.03, ny - 0.03, x - 0.15, ny + 0.03, 0.018, z(nw - 0.05), z(we), P); pl(x - 0.14, ny + 0.045, x - 0.16, ny + 0.085, 0.012, z(nw - 0.04), z(we), E); e([[x + 0.07, ny - 0.06], [x - 0.16, ny - 0.04], [x - 0.18, ny + 0.11], [x - 0.05, ny + 0.09]], we + 0.006, 0.016, BP); });
      } else {
        pl(x + 0.17, y - 0.045, x - 0.07, y - 0.022, 0.018, -W, W, CF); pl(x + 0.182, y - 0.047, x + 0.166, y - 0.047, 0.022, -W, W, E);
        both((e, b, z) => { pl(x + 0.04, y + 0.005, x - 0.1, y + 0.07, 0.016, z(zh), z(W), CF2); pl(x - 0.06, y + 0.1, x - 0.14, y + 0.18, 0.014, z(Math.max(zh, nw * 0.9)), z(W), E); e([[x + 0.19, y - 0.055], [x - 0.13, y - 0.055], [x - 0.155, y + t9 + 0.07], [x - 0.02, y + t9 + 0.06], [x + 0.13, y + 0.03]], W + 0.008, 0.018, n > 14 ? E : CF); });
      }
    } else if (el === 1) {
      const [x0, x1] = m.sill, y = m.ys, ws = m.ws, zi = m.zi, q = (m.wo || 0.2) * u9, xm = (x0 + x1) / 2, L = x1 - x0;
      both((e, b, z) => {
        if (s === 0) { b(x0, x1, y - 0.014, 0.018, zi, ws + 0.17 * q, BP); e([[x0, y - 0.01], [x1, y - 0.01], [x1 - 0.05, y + 0.1 * u9 - 0.005], [x0 + 0.05, y + 0.1 * u9 - 0.005]], ws + 0.17 * q, 0.014, BP); b(x0 + 0.03, x1 - 0.03, y + 0.022, 0.018, ws + 0.17 * q + 0.004, ws + 0.17 * q + 0.011, AL); }
        else if (s === 1) { b(x0 - 0.02, x1 + 0.02, y - 0.02, 0.02, zi, ws + 0.56 * q, BP); e([[x0 - 0.02, y - 0.004], [x1 + 0.02, y - 0.004], [x1 - 0.12, y + 0.14 * u9], [x0 + 0.05, y + 0.14 * u9]], ws + 0.5 * q, 0.016, P); b(xm - L * 0.22, xm + L * 0.22, y + 0.045, 0.03, ws + 0.5 * q + 0.006, ws + 0.5 * q + 0.013, E); }
        else {
          const zo = ws + q; b(x0 - 0.03, x1 + 0.03, y - 0.026, 0.018, zi, zo, CF); b(x0 - 0.03, x1 + 0.03, y - 0.03, 0.026, zo, zo + 0.012, E);
          e([[x0 - 0.03, y - 0.012], [x0 + 0.42 * L, y - 0.012], [x0 + 0.12 * L, y + t9], [x0 - 0.03, y + t9 + 0.02]], zo - 0.012, 0.016, n > 14 ? E : CF2); e([[x1 - 0.42 * L, y - 0.012], [x1 + 0.03, y - 0.012], [x1 - 0.02, y + t9 * 0.6], [x1 - 0.12 * L, y + t9 * 0.85]], zo - 0.012, 0.016, n > 14 ? E : CF2);
          e([[xm - 0.2 * L, y - 0.012], [xm + 0.2 * L, y - 0.012], [xm + 0.1 * L, y + 0.09], [xm - 0.14 * L, y + 0.09]], ws + 0.55 * q, 0.012, CF);
        }
      });
    } else {
      const x = m.xr, y = m.yr, w = m.w, W = m.w + (m.wm - m.w) * u9, u = w + (W - w) * 0.5, fin = (x0, x1, h, dy, z, col) => K.endplate([[x0, y - 0.03], [x1, y - 0.03], [x1, y + dy], [x0, y - h]], z, 0.012, col, o);
      both(e => e([[x + 0.13, y - 0.025], [x + 0.02, y - 0.01], [x + 0.08, y + (m.sy || 0.1)], [x + 0.2, y + (m.sy || 0.1)]], w * 0.6, 0.014, s === 2 ? AL : BP));   // (its stays up into the tail)
      if (s === 0) { pl(x + 0.14, y - 0.016, x - 0.1, y + 0.012, 0.016, -w - 0.07, w + 0.07, BP); pl(x - 0.096, y + 0.024, x - 0.106, y + (n > 4 ? 0.08 : 0.046), 0.014, -w - 0.07, w + 0.07, n === 5 || n === 6 ? P : AL); both(e => e([[x + 0.12, y - 0.045], [x - 0.09, y - 0.035], [x - 0.11, y + 0.06 * u9 - 0.015], [x + 0.12, y - 0.004]], w + 0.07, 0.014, BP)); }
      else if (s === 1) { pl(x + 0.16, y - 0.03, x - 0.2, y + 0.045, 0.018, -u, u, BP); both(e => { e([[x + 0.16, y - 0.055], [x - 0.2, y - 0.045], [x - 0.23, y + 0.36 * u9 - 0.18], [x + 0.08, y + 0.01]], u + 0.004, 0.018, P); e([[x + 0.12, y - 0.05], [x - 0.18, y - 0.03], [x - 0.19, y + 0.045], [x + 0.12, y - 0.018]], u * 0.36, 0.012, GR); }); if (n > 8) pl(x - 0.196, y + 0.056, x - 0.206, y + (u9 < 1 ? 0.078 : 0.1), 0.014, -u, u, E); }
      else {
        pl(x + 0.2, y - 0.045, x - 0.32, y + 0.075, 0.018, -W, W, CF); pl(x - 0.312, y + 0.088, x - 0.33, y + 0.135, 0.016, -W, W, E);
        both(e => { e([[x + 0.2, y - 0.055], [x - 0.32, y - 0.045], [x - 0.36, y + t9 + 0.07], [x - 0.2, y + t9 + 0.06], [x + 0.1, y + 0.03]], W + 0.004, 0.018, n > 14 ? E : CF2); for (const k of [0.3, 0.66]) e([[x + 0.16, y - 0.055], [x - 0.29, y - 0.03], [x - 0.3, y + 0.075], [x + 0.16, y - 0.034]], W * k, 0.012, CF2); });
      }
    }
  }

  // an off-roader's: a visor over the rear edge of its roof (x, y; w: half its width), (2) with cheeks, (3) with a second wing on stays
  function stresni(K, n, m) {
    const { s, k: u9, E: e, P, BP, AL, CF, CF2 } = barve(K, n), o = { part: m.part || 'body' }, c = [BP, P, CF][s], x = m.x, y = m.y, W = m.w, L = [0.24, 0.4, 0.5][s] * u9, up = [0.05, 0.13, 0.17][s] * u9, th = [0.032, 0.038, 0.042][s], xe = x - L, ye = y + up;
    K.wingPlank(x + 0.06, y + 0.012, xe, ye, th, -W, W, c, o);
    K.box(xe - 0.004, ye - 0.006, 0, 0.016, th + [0.02, 0.012, 0.012][s], 2 * W - 0.02, 0, e, null, false, o);
    for (const sd of [-1, 1]) K.endplate([[x + 0.05, y - 0.03], [x - 0.02, y - [0.06, 0.13, 0.19][s]], [x - L * 0.8, ye - [0.06, 0.12, 0.17][s]], [xe, ye + 0.012], [x + 0.05, y + 0.03]], sd * (W + 0.01), 0.02, s === 1 ? BP : c, o);
    if (!s) return;
    K.box(xe + 0.03, ye - 0.019, 0, 0.03, 0.024, W * 0.7, 0, LUC, null, false, o);   // (a brake lamp under it)
    if (s < 2) return;
    K.wingPlank(x + 0.02, ye + 0.09, xe - 0.08, ye + 0.17, 0.034, -W * 0.98, W * 0.98, CF2, o); K.box(xe - 0.085, ye + 0.158, 0, 0.014, 0.032, W * 1.94, 0, e, null, false, o);
    for (const sd of [-1, 1]) { K.endplate([[x - 0.05, ye - 0.05], [x - 0.2, ye - 0.03], [x - 0.24, ye + 0.13], [x - 0.12, ye + 0.11]], sd * W * 0.45, 0.02, AL, o); K.endplate([[x + 0.05, ye + 0.02], [xe - 0.1, ye + 0.06], [xe - 0.1, ye + 0.21], [x + 0.02, ye + 0.13]], sd * (W * 0.98 + 0.01), 0.018, CF, o); }
  }
  // a race pickup's: over its bed, between end plates on a pylon on each of its rails (x: the pylons' middle, y: the rails' top, yd: the first plane's height, z: the pylons, w: half the first width); one plane, a plane with a flap, two planes
  function keson(K, n, m) {
    const { s, k: u9, E, P, BP, AL, GR, CF, CF2 } = barve(K, n), o = { part: m.part || 'wing' }, c = [BP, P, CF][s], x = m.x, w = m.w + [0, 0.05, 0.1][s], T = m.yd + [0.12, 0.28, 0.5][s], xf = x + [0.4, 0.46, 0.5][s] * u9, xr = x - [0.44, 0.5, 0.56][s] * u9;
    const pl = (x0, y0, x1, y1, th, col) => K.wingPlank(x0, y0, x1, y1, th, -w, w, col, o), R = [0.1, 0.12, 0.13][s], xa = xf - 0.06, xb = xr + [0.02, 0.18, 0.14][s], at = (a) => m.yd + R * (xa - a) / (xa - xb) + 0.016;   // (at: in the first plane's thickness)
    for (const sd of [-1, 1]) {
      K.endplate([[x - 0.14, m.y - 0.01], [x - 0.2, at(x - 0.2)], [x + 0.06, at(x + 0.06)], [x + 0.14, m.y - 0.01]], sd * m.z, 0.03, [GR, BP, AL][s], o);
      K.endplate([[xf - 0.06, m.yd - 0.12], [xr, m.yd - [0.1, 0.13, 0.17][s]], [xr, T + 0.04], [x - 0.05, T + 0.02], [xf, m.yd + [0.06, 0.12, 0.2][s]]], sd * (w + 0.012), 0.022, c, o);
      const z = sd * (w + 0.0245), q = (xa, xb, ya, yb, col) => fc(K, [[xa, ya, z], [xb, ya, z], [xb, yb, z], [xa, yb, z]], col, [0, 0, sd], o);
      q(xr + 0.04, xf - 0.1, m.yd - 0.07, m.yd - [0.05, 0.01, 0.04][s], E); if (s === 2) for (let i = 0; i < 3; i++) q(xr + 0.06, x - 0.1, m.yd + 0.1 + i * 0.1, m.yd + 0.135 + i * 0.1, AL);
    }
    pl(xa, m.yd, xb, m.yd + R, 0.04, c); if (!s) return K.box(xr + 0.012, m.yd + 0.082, 0, 0.016, 0.05, 2 * w - 0.02, 0, AL, null, false, o);
    if (s === 1) { pl(xr + 0.22, m.yd + 0.15, xr + 0.02, T - 0.03, 0.026, BP); return K.box(xr + 0.012, T - 0.04, 0, 0.016, 0.05, 2 * w - 0.02, 0, E, null, false, o); }
    pl(x + 0.1, T - 0.14, xr + 0.02, T - 0.02, 0.034, CF2); K.box(xr + 0.012, T - 0.035, 0, 0.016, 0.06, 2 * w - 0.02, 0, E, null, false, o);
    for (const sd of [-1, 1]) K.endplate([[x + 0.08, m.yd + 0.04], [x - 0.3, m.yd + 0.09], [x - 0.34, T - 0.06], [x - 0.02, T - 0.11]], sd * w * 0.4, 0.018, AL, o);
  }
  DELI.noga = { teren, tovornjak, odprt };   // (by the mount's v: js/deli/spredaj.js)
  DELI.krila = { teren: stresni, keson };   // (js/deli.js, krilo)

  // ---- where they go: v whose shapes (a car's when missing); 0-2 the three places' own numbers; krilo the upper one's ----
  const MESTA = {
    formula: { spots: 1, krz: [-2.0, 0.42], fs: 0.35 }, lm: { krz: [-1.9, 0.7] },   // (their own rear wing behind and above [x, y], how high the side goes: spoilerAt)
    titan: { v: 'tovornjak', 0: { xf: 2.95, w: 1.22, yf: 0.33 }, 1: { sill: [-1.38, 0.98], ws: 1.23, ys: 0.38 }, 2: { xr: -2.95, w: 1.2, yr: 0.65 } },
    cisterna: { v: 'tovornjak', 0: { xf: 2.95, w: 1.22, yf: 0.33 }, 1: { sill: [-1.38, 0.98], ws: 1.23, ys: 0.38 }, 2: { xr: -2.95, w: 1.2, yr: 0.65 } },
    avtovoz: { v: 'tovornjak', 0: { xf: 2.95, w: 1.22, yf: 0.33 }, 1: { sill: [-1.38, 0.98], ws: 1.23, ys: 0.38 }, 2: { xr: -2.95, w: 1.2, yr: 0.65 } },
    vetrnica: { v: 'tovornjak', 0: { xf: 2.95, w: 1.22, yf: 0.33 }, 1: { sill: [-1.38, 0.98], ws: 1.23, ys: 0.38 }, 2: { xr: -2.95, w: 1.2, yr: 0.65 } },
    hrast: { v: 'tovornjak', 0: { xf: 3.14, w: 1.16, yf: 0.81, ob: 0.05, h: 1.5, sty: 0.03 }, 1: { sill: [-1.43, 1.23], ws: 1.2, ys: 0.68 }, 2: { xr: -3.15, w: 1.2, yr: 0.84, h: 1.3 } },
    gasilec: { v: 'tovornjak', 0: { xf: 3.15, w: 1.15, yf: 0.33 }, 1: { sill: [-1.3, 1.1], ws: 1.22, ys: 0.42 }, 2: { xr: -3.07, w: 1.15, yr: 0.5 } },
    lastovka: { v: 'tovornjak', 0: { xf: 6.03, w: 1.15, yf: 0.42 }, 1: { sill: [-2.5, 2.7], ws: 1.27, ys: 0.42 }, 2: { xr: -6.03, w: 1.15, yr: 0.44 } },
    kamen: { v: 'tovornjak', 0: { xf: 3.14, w: 1.16, yf: 0.81, ob: 0.05, h: 1.5, sty: 0.03 }, 1: { sill: [-1.43, 1.23], ws: 1.2, ys: 0.68 }, 2: { xr: -3.17, w: 1.2, yr: 0.84, h: 1.3 } },
    zrcalni: { v: 'tovornjak', 0: { xf: 3.14, w: 1.16, yf: 0.81, ob: 0.05, h: 1.5, sty: 0.03 }, 1: { sill: [-1.43, 1.23], ws: 1.2, ys: 0.68 }, 2: { xr: -3.15, w: 1.2, yr: 0.84, h: 1.3 } },
    strelica: { v: 'odprt', 0: { xf: 1.8, w: 0.15, wm: 0.62, yf: 0.2, ny: 0.28, nw: 0.15, sy: 0.235, partF: 'nose' }, 1: { sill: [-0.5, 0.5], ws: 0.31, zi: 0.2, ys: 0.12 }, 2: { xr: -1.79, w: 0.18, wm: 0.5, yr: 0.165, sy: 0.15, partR: 'body', tp: [-1.79, 0.09, 0.06] } },
    blisk: { v: 'odprt', 0: { xf: 1.85, w: 0.25, wm: 0.6, yf: 0.25, ny: 0.4, nw: 0.185, zh: 0.27, partF: 'nose' }, 1: { sill: [-0.62, 0.82], ws: 0.33, zi: 0.2, ys: 0.27 }, 2: { xr: -1.85, w: 0.14, wm: 0.5, yr: 0.35, sy: 0.14, partR: 'tail' } },
    mravlja: { v: 'odprt', 0: { xf: 0.94, w: 0.48, nw: 0.44, wm: 0.62, yf: 0.075, partF: 'nose' }, 1: { sill: [-0.26, 0.27], ws: 0.67, zi: 0.5, ys: 0.05, wo: 0.1 }, 2: { xr: -0.93, w: 0.5, wm: 0.64, yr: 0.08, partR: 'bumperR', tp: 0 } },
    goljat: { v: 'teren', 0: { xf: 2.52, w: 1.0, yf: 1.3, k: 1.4, lb: 0 }, 1: { sill: [-0.72, 0.76], ws: 1.14, ys: 1.3, k: 1.6 }, 2: { xr: -2.52, w: 1.0, yr: 1.3, k: 1.4 } },
    mamut: { v: 'teren', 0: { xf: 2.57, w: 1.0, yf: 1.31, k: 1.4, lb: 0.02 }, 1: { sill: [-0.72, 0.76], ws: 1.14, ys: 1.3, k: 1.6 }, 2: { xr: -2.55, w: 1.0, yr: 1.33, k: 1.4, lb: 0 } },
    nosorogmt: { v: 'teren', 0: { xf: 2.57, w: 1.0, yf: 1.31, k: 1.4, lb: 0.02 }, 1: { sill: [-0.72, 0.76], ws: 1.14, ys: 1.3, k: 1.6 }, 2: { xr: -2.55, w: 1.0, yr: 1.33, k: 1.4, lb: 0 } },
    slonmt: { v: 'teren', 0: { xf: 2.54, w: 1.0, yf: 1.305, k: 1.4, lb: 0.02 }, 1: { sill: [-0.72, 0.76], ws: 1.15, ys: 1.31, k: 1.6 }, 2: { xr: -2.56, w: 1.0, yr: 1.32, k: 1.4, lb: -0.02, pod: true } },
    hrosc: { v: 'teren', 0: { xf: 1.92, w: 0.5, yf: 0.47, lb: 0.06, partF: 'body' }, 1: { sill: [-0.57, 0.7], ws: 0.84, ys: 0.42 }, 2: { xr: -2.04, w: 0.55, yr: 0.27, ob: 0.1, lb: -0.02, so: 0.08, partR: 'body' } },
    // (those with a car's front and rear, but steps for sills: the sides alone)
    gozdar: { strani: 'teren', 1: { ys: 0.64, ws: 1.02, bi: 0.1, k: 1.15, sc: true } },
    vran: { strani: 'teren', 1: { ys: 0.58, ws: 1.06, bi: 0.06 } },
    medved: { strani: 'teren', 1: { ys: 0.41 }, krilo: { v: 'teren', x: -2.1, y: 1.82, w: 0.74, part: 'body' } },
    los4x4: { strani: 'teren', 1: { ys: 0.54, ws: 1.04, bi: 0.06 }, krilo: { v: 'teren', x: -2.54, y: 1.91, w: 0.8, part: 'body' } },
    pterenec: { strani: 'teren', 1: { k: 1.25 }, krilo: { v: 'teren', x: -2.04, y: 1.755, w: 0.62, part: 'body' } },
    tur: { strani: 'teren', 1: { sill: [-0.36, 1.41], sc: true }, krilo: { v: 'keson', x: -2.5, y: 1.4, yd: 1.96, z: 1.012, w: 1.04, part: 'body' } },
    lev: { 1: { sc: true } }, panter: { 1: { sc: true } }, vidra: { 1: { sc: true } },   // (the flaps' sill guards give way to the skirts)
  };
  // where another part comes close: with that one fitted beside it a spoiler reaches only this share of its way out (0: no further than the
  // small options), so that the two never cross; without it, its full size (the three places' numbers as above; m.tes: js/deli/spredaj.js)
  const TES = {
    gad: { 0: { relijske_luci: 0.1, vlecne_kljuke: 0.55 }, 2: { auspuh: 0.4, vlecne_kljuke: 0 } }, gams: { 2: { vlecne_kljuke: 0.1 } },
    gozdar: { 0: { vlecne_kljuke: 0.85 } }, hudournik: { 2: { zadnje_luci: 0.25 } }, jastreb: { 0: { relijske_luci: 0.85 } }, jezek: { 2: { vlecne_kljuke: 0.25 } },
    kolibri: { 2: { auspuh: 0 } }, kondor: { 2: { auspuh: 0.7 } }, kozorog: { 2: { auspuh: 0.1 } }, kuna: { 2: { auspuh: 0 } }, levk: { 2: { vlecne_kljuke: 0.1 } },
    levs: { 2: { vlecne_kljuke: 0.1 } }, lisica: { 0: { relijske_luci: 0.1, vlecne_kljuke: 0.1 }, 2: { auspuh: 0.25, vlecne_kljuke: 0 } }, lm: { 2: { vlecne_kljuke: 0 } },
    medved: { 2: { auspuh: 0.1 } }, merjasec: { 2: { auspuh: 0.25 } }, miska: { 0: { relijske_luci: 0.1 }, 2: { auspuh: 0.25 } }, mrmot: { 2: { vlecne_kljuke: 0 } },
    muscle: { 2: { auspuh: 0.25 } }, osa: { 2: { auspuh: 0.85 } }, perun: { 0: { relijske_luci: 0 } }, plimuzina: { 0: { vlecne_kljuke: 0.55 } },
    pmestni: { 0: { vlecne_kljuke: 0.55 }, 2: { vlecne_kljuke: 0.25 } }, pokrogli: { 2: { lovilci_blata: 0.25 } }, predsednik: { 2: { vlecne_kljuke: 0 } },
    pterenec: { 2: { auspuh: 0.1 } }, raketa: { 2: { vlecne_kljuke: 0.1 } }, sakal: { 0: { vlecne_kljuke: 0.25 } }, skobec: { 2: { vlecne_kljuke: 0.4 } },
    skorpijon: { 2: { vlecne_kljuke: 0.25 } }, sovadirka: { 0: { relijske_luci: 0.1, vlecne_kljuke: 0.55 }, 2: { vlecne_kljuke: 0 } }, srsen: { 2: { zadnje_luci: 0.25 } },
    tiger: { 2: { auspuh: 0.25 } }, truck: { 2: { vlecne_kljuke: 0 } }, vran: { 0: { relijske_luci: 0.25 } }, zlatica: { 2: { vlecne_kljuke: 0.25 } },
  };
  DELI.mesta = (M) => {
    const X = MESTA[M.id] || {}, d = M.def; if (!d || !d.mounts) return;
    const m = Object.assign({}, d.mounts), a = m.aero;
    Object.defineProperty(d, 'mounts', { value: m, writable: true, enumerable: true, configurable: true });   // (a tractor of another vehicle has them by a getter: HRAST)
    if (!m.krilo && X.krilo) m.krilo = X.krilo;
    TRI.forEach((id, i) => {
      if (m[id] || !a && !X[i]) return;
      const q = m[id] = Object.assign({}, a, X[i]), v = X.v || i === 1 && X.strani; if (v) q.v = v;
      if (TES[M.id] && TES[M.id][i]) q.tes = TES[M.id][i];
      if (!q.sill) q.sill = [-M.b + M.rw + 0.12, M.a - M.rw - 0.12];
      if (q.ys == null) q.ys = Math.min(q.yf || 9, q.yr || 9);
    });
  };
  DELI.rest = (K, M, drawn) => { const f = K.fitted, m = M && M.def && M.def.mounts; if (!f || !m) return;
    for (const id of DELI.SPOJLERJI) if (f[id] && m[id] && !drawn[id]) K.deli(id, () => {}); };
  // (which of the four spoilers a point of the body's own paint belongs to (the garage's pick: js/garage3d.js), so that each opens its menu
  // with the stock one on too: low ahead of the front wheels, low behind the rear ones, low between them, the deck's rear edge. K: the
  // garage's measures of the car, q: the point in its frame, on: the panel hit (trunk, hood, door, roof, lamp: only its edge is a spoiler's);
  // krz: [x, y] a rear wing of its own behind and above, fs: how high the side goes)
  const BOX = {}, wingBox = (M) => {   // (where the first bigger upper one stands, [x0, x1, y0, y1], measured once: on the lid's edge, the roof's, a tail's)
    if (M.id in BOX) return BOX[M.id]; let b = null;
    try { b = Render.deliMesh(M, 'krilo', 2, undefined, true).children[0].geometry.boundingBox; } catch (_) { }
    return BOX[M.id] = b && [b.min.x, b.max.x, b.min.y, b.max.y]; };
  const RIM = { zlatica: { r: 0.15, s: 1 }, miska: { s: 1 }, vran: { s: 1 }, truck: { s: 2 }, mrozdirka: { r: 0.15 }, pescenjak: { l: 0.05 }, gad: { l: 0.05 } };   // (r: how much of a roof with a small sunroof, l: a wider strip of a small lid, s: a tail so short behind the wheel that the lower rear one gets a place of its own, 2: the bed's low end is its too)
  DELI.spoilerAt = (M, K, q, on) => {
    const X = MESTA[M.id] || {}, f = (q.y - K.bottom) / (K.top - K.bottom), W = X.krz, m = (M.def && M.def.mounts || {}).krilo || {}, B = W || m.v === 'tovornjak' ? null : wingBox(M) || [K.deckX - 0.16, K.deckX + 0.12, K.deckY - 0.06, K.deckY], E = RIM[M.id] || {}, l = E.l || 0;
    const lid = (on === 'trunk' || on === 'hood') && B && B[0] < K.deckX + 0.1;   // (a lid with the wing on its rear edge: a strip of it)
    const up = W ? q.x < W[0] && q.y > W[1] : !B ? q.y > K.top - 0.35 && Math.abs(q.x - m.xb) < 0.45 : lid ? q.x < (X.v === 'odprt' ? B[1] : Math.max(B[0] + 0.16, K.deckX + 0.07) + l) && q.y > (B[2] - K.deckY < 0.3 ? Math.min(B[2], K.deckY) : B[2]) - 0.04 - l : q.x > B[0] - 0.08 && q.x < B[1] + 0.04 && q.y > B[2] - 0.08;
    if (on === 'trunk') return up && !W ? 'krilo' : E.s > 1 && f < 0.42 ? 'spojler_zadaj' : null;
    if (on === 'roof') return up && (!E.r || q.x < B[0] + E.r) ? 'krilo' : null;   // (the rest of a roof is the sunroof's and the scoop's)
    if (up && on !== 'door' && on !== 'lamp') return 'krilo';
    if (q.x > K.wfx + 0.8 * K.wr) return f < (on === 'hood' ? 0.3 : 0.42) && on !== 'door' ? 'spojler_spredaj' : null;
    if (q.x < K.wrx - 0.8 * K.wr) return f < 0.42 && on !== 'door' ? 'spojler_zadaj' : null;
    return f < (on === 'door' ? 0.13 : X.fs || 0.2) && on !== 'hood' ? 'spojler_strani' : null;
  };
  // (where an upper rear spoiler comes on a car without one: [x, y] of the middle of its place, what a tap on it outlines)
  DELI.wingPlace = (M, K) => { const m = (M.def && M.def.mounts || {}).krilo; if (!m) return null; if (m.v === 'tovornjak') return [m.xb, K.top]; const b = wingBox(M); return b ? [(b[0] + b[1]) / 2, b[2]] : [K.deckX, K.deckY]; };
  // (a small open racer, FORMULA: the lamps, springs and stickers lie so close that a finger would never reach these two: places of their own,
  // el -> [x, y, z of one side], among the other small ones in js/garage3d.js spotsOf)
  DELI.spoilerSpots = (M, K) => {
    const X = MESTA[M.id] || {}, e = (RIM[M.id] || {}).s; if (X.v !== 'odprt' && !X.spots && !e) return null;
    const r = X[2] || {}, b = X.krz ? null : wingBox(M), o = {};
    if (r.tp !== 0) o.spojler_zadaj = r.tp || [r.xr || K.rear + 0.12, r.yr ? r.yr - 0.05 : K.bottom + 0.15, Math.min(r.w || 0.35, 0.35)];
    if (b && !e) o.krilo = [(b[0] + b[1]) / 2, b[2] + 0.04, 0.1];
    return o; };
})();
