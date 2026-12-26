/* Deli iz garaže, sklop 2 · zadaj: zadnje_luci, auspuh, prtljaznik, vlecne_kljuke, lovilci_blata. Each element registers its 16 options
   with DELI.add(id, build(K, n, m, M)) (js/deli.js; the contract: docs/deli.md). Loaded after js/deli.js, before the cars. Every option
   simple: a few primitives in the body's one material; round shapes in DELI.seg(K, k) segments (fewer on Normalni). The mounts (look units,
   js/cars/<id>.js):
     zadnje_luci: { x, zc, yc, w, h, hosts, bar }   the tail lamps' room on each side: the stock lamp's x (its lit face 2.3 cm behind it), its
                  middle (zc out from the car's middle, yc), w x h the room (KOLIBRI: the lamp strip, 0.14 x 0.30 m); hosts [left, right] the
                  lamps' parts; bar { x, y, w, h, part }: the band across the tail between them (KOLIBRI: the tailgate's garnish, half width w)
     auspuh:      { x, y, z, r, len, part, drum, pipe }   the stock tip's end (x), height, |z| (the stock pipe on the left; z < 0: on the right, all mirrored),
                  radius, length; part: the pipes'; drum: the silencer's middle height (y - 0.065; a car whose floor is higher: up against it); pipe: the pipes' front ends' height (y - 0.07; a car whose floor is higher:
                  up under it); valve: true, the flap valves on the tips (KOLIBRI's beside them, against the body; on a car with the tips far out they'd hang in the air);
                  hang: the floor's height over tips hung well under it (GOZDAR's: each tip on a rubber hanger up to it, a flat strap seen from behind; none: the tips against the body);
                  drumX, pipeX: the silencer's x (x + 0.27) and the pipes' front ends' x (0.6: forward under the floor; an engine behind the
                  rear axle, SKAKAČ's: the silencer behind it, the pipes from its heads); mid: the centre exits' (12, 15) middle, |z| off the
                  car's middle on the left (the number plate there: PEŠČENJAK's; none: in the middle, the valance's cut-out round them);
                  round: { x: [x0, x1], z }  the centre exits' pipes (12, 15) round the differential and the tank's foot: at |z| z from x0 to x1 (JELEN's; none: straight forward from the tips)
     prtljaznik:  { x: [x0, x1], glass, w, part }   the lid: the main loft's top from x0 (its rear edge) to x1 (its front edge; a hatch: the
                  tailgate's panel under its window), glass: where the window above it ends (a hatch's: its frame, the lexan; none: a boot lid),
                  w its half width; part: the lid's; face: [x, y0, y1], the lid on the tail's upright panel instead of the loft's top (its x, from
                  y0 up to y1; x0 then unused, x1 the window's foot: RAKETA's, whose loft ends in an upright cap); cells: a curved lid's pieces
                  along it, per unit of t (none: one; JASTREB's deck, 6: no chord under its crown)
                  under: an element that lies over the lid ('zaluzije': MODRAS's louvres on its engine cover): with it fitted, the lid's ducktail off
     vlecne_kljuke: { f: [x, y, z], r: [x, y, z] }   the tow points on the bumpers' faces (front: bumperF, rear: bumperR); underLamps: true, the front
       arrow's place under the rally lamps in front of the nose (MIŠKA's, its tow point on an overrider): with them fitted, no front arrow;
       underPod: true, the front point behind a lamp pod over the bumper's face (relijske_luci 13-16, RAKETA's): with one fitted, none in front;
       behindLamps: true, the front point behind any rally lamps in front of the nose (relijske_luci 1-8 and 13-16, DELI.noseLamps; GAD's,
       its small nose): with them fitted, none in front; behindLip: true, the front point at the nose's foot where the kit's lip goes
       (aero with a lip or a splitter in front, DELI.frontLip; PEŠČENJAK's, a strap or a hook down through it): with one fitted, none in front; tube: [xf, xr], the tow points on tube bumpers clear of the body (GOZDAR's): the
       racing arrows on the body's faces behind them at those x (null: no face behind it, no arrow), the triangular plate no taller than the tube; partF, partR: the
       tow points' parts (bumperF, bumperR; a cage's tube bumpers in the body, SKAKAČ's: body); arrowTop: [xa, xb], the front arrow lying on the nose's top (HUDOURNIK's nose: lower than the arrow's plate)
     lovilci_blata: { x: [front, rear], z: [in, out], y: [top, foot], part, parts }   the flaps behind the wheels (x), across (|z|), up;
                  parts [front left, front right, rear left, rear right]: each flap in its own (a car's stock flaps' parts), else all in part */
(function () {
  'use strict';
  if (typeof DELI === 'undefined') return;
  const CF = [0.075, 0.078, 0.085], CF2 = [0.11, 0.115, 0.125], AL = [0.74, 0.76, 0.8], AL2 = [0.58, 0.6, 0.64], DK = [0.09, 0.09, 0.1], BLK = [0.035, 0.035, 0.04];
  const CHR = [0.88, 0.89, 0.93], STEEL = [0.46, 0.47, 0.5], HOLE = [0.02, 0.02, 0.025], RED = [0.78, 0.09, 0.07], WHT = [0.93, 0.93, 0.9], YEL = [1, 0.78, 0.1];
  const TI = [0.62, 0.6, 0.58], TIB = [0.36, 0.47, 0.84], TIP = [0.62, 0.38, 0.72], TIG = [0.92, 0.74, 0.38];   // (titanium: bare, its heat colours blue, purple, gold)
  const seg = (K, k) => DELI.seg(K, k);
  const weave = (i) => i % 2 ? CF : CF2;   // (carbon: neighbouring pieces in two shades, the weave catching the light)
  // a flat polygon facing out (its winding turned to the side out points to)
  const faceOut = (K, pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };

  // ================================================================ zadnje_luci: both tail lamps of option n
  // The lit parts are the tail mesh's (K.tailLamp: dark red, bright when braking); the glass round them, the rings and the details the body's,
  // in the lamps' parts (hosts): a lamp knocked out takes them with it. The band across the tail (bar) in its own part
  // The four levels' 5, 8 and 13 (docs/deli-stirje.md) are housings of their own over the stock lamp's place, each bigger and deeper than the one before (tail):
  // 5 a chrome ring round a bright red lens with an outline of light, 8 a dark glossy one with a C of light and a strip from lamp to lamp, 13 a deep
  // silver frame round slanted tiles of light and a band of them across the tail.
  // TROOM: how far the tail stays flat round the stock lamp (cm [in, out, up, down]; none: 9 each); TBAND: the strip's room above and under its middle
  // (cm; none: 9 each), then the tail's own x and the middle's y there on the cars whose mount has no place for it
  const TROOM = { miska: [9, 2, 0, 2], kolibri: [9, 0.5, -2, 0], raketa: [9, 0, 9, 9], jezek: [0, 8, 9, 9], sokol: [9, 4.5, -0.5, 9], panter: [0, 6, 1, 8.5], jelen: [9, 2.5, 6.5, 9], lisica: [9, 4.5, 3.5, 9], perun: [4, 9, 9, 9],
    modras: [9, 1.5, 2, 9], jastreb: [9, 6.5, 1, 2], lev: [0, 0, 0, 1.5], zmaj: [2, 2, 2.5, 2.5], hrosc: [0, -0.5, 0, 0], gozdar: [9, 4, 1, 9], bizon: [8.5, 9, 4.5, 9], titan: [5, 6, 0.5, 4], cisterna: [5, 6, 0.5, 4],
    kamen: [9, 9, 0, 0], superkombi: [9, 3, 4, 9], levs: [8, 0, 0, 0.5], levk: [9, 3, 3, 1.5], osa: [9, 2.5, 2.5, -0.5], tur: [4, 5.5, 9, 9], los4x4: [5, 7.5, 9, 9], nosorogmt: [2.5, 9, 9, 5.5], sakal: [9, 3.5, 3, 9], gams: [9, 2.5, 2.5, 9], orel: [9, 2.5, 5.5, 9], merjasec: [9, 0, 1.5, 9], kuna: [9, 4, 5, 9],
    ris: [9, 3, 1, 9], vidra: [9, 0, 0, 9], zrcalni: [0, 0, 5, 0], kondor: [9, 0, 1, 9], mrmot: [9, 3, 3.5, 9], mrozdirka: [4, 5, 3.5, 9], sovadirka: [9, 2.5, 3, 9], hudournik: [0, 1, 2.5, 2.5], srsen: [0, 1, 2.5, 2.5], pdruzinski: [9, 9, 0, 9],
    pterenec: [9, 5, 5, 9], pokrogli: [1.5, 5, 6.5, 2] };
  const TBAND = { kolibri: [3.5, 9], jezek: [3.5, 9], panter: [9, 2.5], lev: [9, 2.5], medved: [2, 2], hrosc: [4.5, 0.5], vran: [3.5, 2], los4x4: [2.5, 9], pokrogli: [9, 0.5], slonmt: [9, 9, -2.48],
    skorpijon: [9, 9, -2.358, 0.745], pescenjak: [9, 9, -2.314, 0.83], kozorog: [9, 9, -2.17, 0.86], tiger: [9, 9, -2.35, 0.86], tornado: [9, 9, -2.53, 0.8], bizon: [7, 9, -2.107, 0.53], titan: [5, 8, -2.92, 1], cisterna: [5, 8, -2.92, 1],
    kamen: [9, 9, -3.105, 1.7], sakal: [9, 9, -2.26, 0.78], orel: [9, 9, -2.132, 0.78], zrcalni: [8, 6, -3.052, 1.1] };
  const STRIP = { levk: 0.05, skorpijon: 0.09, osa: 0.09, merjasec: 0.06, kondor: 0.06 };   // (their stock lamps have a strip across, too: 5 keeps one as tall, 8's and 13's taller)
  const TBACK = { lev: 0.024, levs: 0.02 };   // (their tails lie so much farther in behind the lamp's face)
  // a quadrilateral [inner foot, outer foot, outer top, inner top] with its foot, outer, top and inner edges moved out by d (minus: in)
  const grow = (Q, d) => { const E = Q.map((p, i) => { const q = Q[(i + 1) % 4], a = q[0] - p[0], b = q[1] - p[1], l = Math.hypot(a, b) || 1; return [p[0] + b / l * d[i], p[1] - a / l * d[i], a, b]; });
    return E.map((e, i) => { const f = E[(i + 3) % 4], t = ((e[0] - f[0]) * e[3] - (e[1] - f[1]) * e[2]) / (f[2] * e[3] - f[3] * e[2]); return [f[0] + f[2] * t, f[1] + f[3] * t]; }); };
  const all4 = (Q, d) => grow(Q, [d, d, d, d]);
  // where they stand: Q the housing's outline round (zc, yc), band the strip's { x (the tail's face), y0, y1, w (half its width) } or null
  function tailPlan(K, L, m, M) {
    const id = M.id, s = m.s || 1, hw = m.w * s / 2, hh = m.h * s / 2, P = (m.shape || [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]).slice().sort((a, b) => a[0] - b[0]);
    const I = [P[0], P[1]].sort((a, b) => a[1] - b[1]), O = [P[2], P[3]].sort((a, b) => a[1] - b[1]), Q = [I[0], O[0], O[1], I[1]];
    const zi = m.zc + Math.min(I[0][0], I[1][0]), zo = m.zc + Math.max(O[0][0], O[1][0]), y0 = m.yc + Math.min(I[0][1], O[0][1]), y1 = m.yc + Math.max(I[1][1], O[1][1]);
    const g = Math.min(1.6, Math.max(0.7, Math.sqrt((zo - zi) * (y1 - y0)) / 0.2)), want = [[0.9, 0.9, 0.9, 0.9], [3, 1.6, 2, 2], [6.5, 3, 4, 4]][L].map(v => v * g / 100);
    const room = (TROOM[id] || [9, 9, 9, 9]).map(v => (v + 1) / 100); room[0] = zi < 0.03 ? 0 : Math.min(room[0], zi - 0.02);
    // the rear blinkers beside them (fitted: DELI.blinkBox)
    const Z = M.def.mounts.zmigavci, R = Z && Z.rear, q = R ? (DELI.blinkBox(K, M) || {}).r || { z0: R.z - 0.035, z1: R.z + 0.035, y0: R.y - 0.013, y1: R.y + 0.013 } : null;
    if (q) { const d = [zi - q.z1, q.z0 - zo, q.y0 - y1, y0 - q.y1], i = d.indexOf(Math.max(...d)); room[i] = Math.max(-0.03, Math.min(room[i], d[i] - 0.004)); }
    const T = TBAND[id] || [9, 9], B = m.bar; let band = null, meet = false;
    if ((L || STRIP[id]) && (B || T.length > 3)) {
      const x = T[2] != null ? T[2] : B.x + 0.006, y = T[3] != null ? T[3] : B.y, H = Math.max([0, 0.055, 0.1][L], (STRIP[id] || 0) + [0, 0.015, 0.04][L]), beside = B && B.w <= zi - want[0]; let [up, dn] = [T[0] / 100, T[1] / 100], w = B ? B.w : 0;
      if (!beside && y < y0) up = Math.min(up, y0 - y - 0.004); else if (!beside && y > y1) dn = Math.min(dn, y - y1 - 0.004); else meet = y > y0 && y < y1 && (!B || zi - want[0] - B.w < 0.1);
      const a = Math.min(H / 2, dn), c = Math.min(H - a, up); band = { x, y0: y - Math.min(H - c, dn), y1: y + c, w };
      if (!beside && band.y1 < y0) room[3] = Math.min(room[3], y0 - band.y1 - 0.003); else if (!beside && band.y0 > y1) room[2] = Math.min(room[2], band.y0 - y1 - 0.003);
    }
    const G = want.map((v, i) => Math.min(v, room[i])), J = G.map((v, i) => Math.min(room[i], v + want[i ^ 1] - G[i ^ 1])), A = grow(Q, [J[3], J[1], J[2], J[0]]);   // (what one side lacks its opposite takes)
    if (meet) { const at = (y) => { const k = Math.min(1, Math.max(0, (y - m.yc - A[0][1]) / (A[3][1] - A[0][1]))); return m.zc + A[0][0] + (A[3][0] - A[0][0]) * k; }; band.w = Math.max(at(band.y0), at(band.y1)) + 0.004; }
    if (band && q && band.y0 < q.y1 + 0.004 && band.y1 > q.y0 - 0.004) band.w = Math.min(band.w, q.z0 - 0.005);
    if (band && band.w < 0.05) band = null;
    return { Q: A, band, g };
  }
  function tail(K, L, m, M) {
    const { Q, band, g } = tailPlan(K, L, m, M), X = m.x - 0.018 - [0.012, 0.024, 0.038][L], XG = X + [0.005, 0.006, 0.012][L], XB = m.x + 0.004 + (TBACK[M.id] || 0);
    const LEN = [0.5, 0.04, 0.045], PAN = [0.055, 0.05, 0.055], LIT = [0.86, 0.06, 0.05], rim = [CHR, [0.1, 0.1, 0.11], AL][L], w = Math.hypot(Q[1][0] - Q[0][0], Q[1][1] - Q[0][1]), h = Math.hypot(Q[3][0] - Q[0][0], Q[3][1] - Q[0][1]), t = Math.min([0.009, 0.011, 0.009][L] * Math.max(1, g), Math.min(w, h) * 0.12);
    const Q1 = all4(Q, -t), Q2 = all4(Q1, -[0.001, 0.003, 0.011][L]), th = Math.min(0.022, Math.max(0.008, Math.min(w, h) * 0.12));
    for (const sd of [-1, 1]) {
      const o = { host: m.hosts ? m.hosts[sd < 0 ? 0 : 1] : undefined }, p = (x, q) => [x, m.yc + q[1], sd * (m.zc + q[0])], at = (q, a, b) => [0, 1].map(i => (q[0][i] * (1 - a) + q[1][i] * a) * (1 - b) + (q[3][i] * (1 - a) + q[2][i] * a) * b);
      for (let i = 0; i < 4; i++) { const j = (i + 1) % 4, a = Q[j][0] - Q[i][0], b = Q[j][1] - Q[i][1], out = [0, -a, sd * b];
        faceOut(K, [p(X, Q[i]), p(X, Q[j]), p(X, Q1[j]), p(X, Q1[i])], rim, [-1, 0, 0], o);
        faceOut(K, [p(X, Q[i]), p(X, Q[j]), p(XB, Q[j]), p(XB, Q[i])], L === 2 ? AL2 : L ? PAN : rim, out, o);
        faceOut(K, [p(X, Q1[i]), p(X, Q1[j]), p(XG, Q2[j]), p(XG, Q2[i])], L === 2 ? AL2 : rim, [-0.2, a, -sd * b], o); }
      const cell = (a0, a1, b0, b1, k = 0) => [at(Q2, a0, b0), at(Q2, a1, b0), at(Q2, a1 + k, b1), at(Q2, a0 + k, b1)], flat = (q, x, col) => faceOut(K, q.map(v => p(x, v)), col, [-1, 0, 0], o);
      const lit = (q, x, d = 0.008) => K.tailLamp(x + 0.008 + d / 2, m.yc, sd * m.zc, 0.1, 0.1, { host: o.host, d, pts: q.map(v => [sd * v[0], v[1]]) });
      const line = (e, k, x, sides) => { const a = all4(Q2, -e), b = all4(a, -k); for (const i of sides) { const j = (i + 1) % 4; lit([a[i], a[j], b[j], b[i]], x); } };   // (light along the sides 0 foot, 1 outer, 2 top, 3 inner)
      flat(Q2, XG, L ? PAN : LEN);
      if (L === 0) { flat(cell(0.8, 1, 0, 1), XG - 0.001, [0.95, 0.5, 0.07]); flat(cell(0, 0.16, 0, 1), XG - 0.001, [0.84, 0.85, 0.88]); line(0.004, th, XG - 0.004, [0, 1, 2, 3]); lit(cell(0.2, 0.76, 0.42, 0.58), XG - 0.004); }
      else if (L === 1) { const v = band ? ((band.y0 + band.y1) / 2 - m.yc - Q2[0][1]) / (Q2[3][1] - Q2[0][1]) : 0.5, b = v > 0.3 && v < 0.7 ? v : 0.5, k = th / 2 / h; line(0.006, th, XG - 0.004, [0, 1, 2]); lit(cell(0, 0.72, b - k * 1.3, b + k * 1.3), XG - 0.004); }
      else { const ar = w / h, [nx, ny] = ar > 3 ? [7, 1] : ar > 1.5 ? [4, 2] : ar > 0.7 ? [3, 3] : [2, 4], sk = 0.3 / nx, u = (1 - 0.06 - sk) / nx;
        for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const up = ny > 1 && j < ny / 2, a = 0.03 + u * i + (up ? sk : 0), b = 0.04 + j * 0.92 / ny; lit(cell(a + u * 0.09, a + u * 0.91, b + 0.04 / ny, b + 0.88 / ny, up ? -sk : sk), XG - 0.005); } }
      if (!band) continue;
      // its half of the strip: on the mount's own part (its lid), else on the lamp's
      const c = m.bar ? { part: m.bar.part } : o, XS = band.x - [0.008, 0.014, 0.024][L], z = (v) => sd * v, bx = (x, ya, yb, za, zb, col, k = 0) => faceOut(K, [[x, ya, z(za)], [x, ya, z(zb)], [x, yb, z(zb + k)], [x, yb, z(za + k)]], col, [-1, 0, 0], c), H = band.y1 - band.y0, e = L === 2 ? 0.009 : 0;
      const side = [CHR, PAN, AL2][L]; bx(XS, band.y0, band.y1, 0, band.w, L ? PAN : LEN);
      for (const [y, d] of [[band.y0, -1], [band.y1, 1]]) faceOut(K, [[XS, y, 0], [XS, y, z(band.w)], [band.x + 0.02, y, z(band.w)], [band.x + 0.02, y, 0]], side, [0, d, 0], c);
      faceOut(K, [[XS, band.y0, z(band.w)], [XS, band.y1, z(band.w)], [band.x + 0.02, band.y1, z(band.w)], [band.x + 0.02, band.y0, z(band.w)]], side, [0, 0, sd], c);
      if (!L) for (const y of [band.y0, band.y1 - 0.009]) bx(XS - 0.001, y, y + 0.009, 0, band.w, CHR);
      else if (L === 1) { const y = (band.y0 + band.y1) / 2; bx(XS - 0.001, y - H * 0.24, y + H * 0.24, 0, band.w - 0.004, LIT); bx(XS - 0.002, y - H * 0.07, y + H * 0.07, 0, band.w - 0.004, [1, 0.42, 0.34]); }
      else { bx(XS - 0.001, band.y0, band.y0 + e, 0, band.w, AL); bx(XS - 0.001, band.y1 - e, band.y1, 0, band.w, AL);
        const k = Math.min(6, Math.max(2, Math.round(band.w / Math.max(0.05, H * 0.9)))), u = (band.w - 0.01) / k, sl = Math.min(u * 0.35, H * 0.4); for (let i = 0; i < k; i++) bx(XS - 0.001, band.y0 + e + 0.006, band.y1 - e - 0.006, u * i + u * 0.05, u * (i + 1) - sl - u * 0.05, LIT, sl); }
    }
  }
  function zadnjeLuci(K, n, m, M) {
    const lv = [5, 8, 13].indexOf(n); if (lv >= 0 && M) return tail(K, lv, m, M);
    const s = m.s || 1, W = m.w, H = m.h, F = m.x - 0.023, SP = F + 0.003, DP = F - 0.002;   // (F: the lit face; SP: the glass round it; DP: details in front)
    const SMK = [0.1, 0.085, 0.09], LENS = [0.17, 0.025, 0.03], CLR = [0.84, 0.85, 0.88], AMB = [1, 0.58, 0.08], AMBD = [0.36, 0.2, 0.06], HOUS = [0.05, 0.05, 0.055];
    for (const sd of [-1, 1]) {
      const host = m.hosts ? m.hosts[sd < 0 ? 0 : 1] : undefined, o = { host };
      // the room's own outline (m.shape: [inner foot, outer foot, outer top, inner top], metres round zc, yc: KOLIBRI's black strip, its top
      // and foot slanting): every option laid into it, a point (u out, v up) of the W x H design box mapped onto it; none: the box itself
      const SH = m.shape, L = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      const map = (u, v) => { if (!SH) return [u * s, v * s]; const a = u / W + 0.5, b = v / H + 0.5; return L(L(SH[0], SH[1], a), L(SH[3], SH[2], a), b); };
      const quad = (u, v, w, h) => [[u - w / 2, v - h / 2], [u + w / 2, v - h / 2], [u + w / 2, v + h / 2], [u - w / 2, v + h / 2]].map(([a, b]) => map(a, b));
      const P3 = (x, q) => [x, m.yc + q[1], sd * (m.zc + q[0])];
      // a lit block (u out, v up, w x h; back: how far behind the lit face, at most the 5 mm to the body's face), a round one (diameter w)
      const lit = (u, v, w, h, back) => K.tailLamp(F + 0.023 + (back || 0), m.yc, sd * m.zc, w, h, { host, pts: quad(u, v, w, h).map(q => [sd * q[0], q[1]]) });
      const litR = (u, v, w, back) => { const c = map(u, v); K.tailLamp(F + 0.006 + (back || 0), m.yc + c[1], sd * (m.zc + c[0]), w * s, w * s, { host, round: true, n: seg(K, 14) }); };
      const ring = (u, v, w, h, t, back) => { lit(u, v + (h - t) / 2, w, t, back); lit(u, v - (h - t) / 2, w, t, back); lit(u - (w - t) / 2, v, t, h - 2 * t, back); lit(u + (w - t) / 2, v, t, h - 2 * t, back); };   // (an outline of light)
      const glass = (u, v, w, h, col, dx) => faceOut(K, quad(u, v, w, h).map(q => P3(SP + (dx || 0), q)), col, [-1, 0, 0], o);
      const det = (u, v, w, h, col, dx) => faceOut(K, quad(u, v, w, h).map(q => P3(DP - (dx || 0), q)), col, [-1, 0, 0], o);
      const disc = (u, v, r, col, x) => { const c = map(u, v); K.discX(x, m.yc + c[1], sd * (m.zc + c[0]), r * s, seg(K, 14), col, -1, o); };
      const tiles = (cells, w, h) => { for (const [u, v] of cells) lit(u, v, w, h); };
      switch (n) {
        case 1:   // rdeče, nadomestne: one tall red lens in a thin chrome frame, its ribs across
          glass(0, 0, W, H, CHR, 0.0005); lit(0, 0, W - 0.012, H - 0.012);
          for (const v of [-0.07, 0, 0.07]) det(0, v, W - 0.014, 0.007, [0.3, 0.03, 0.03]); break;
        case 2:   // dimljene: smoked glass over all of it, the red lamp and the indicator dim behind it
          // (a room lower than KOLIBRI's 30 cm: the indicator and the lamp inside it, not over the body above the glass)
          glass(0, 0, W, H, SMK); lit(0, Math.max(-0.03, H * 0.275 + 0.004 - H / 2), W - 0.04, H * 0.55); det(0, Math.min(0.105, H / 2 - 0.024), W - 0.04, 0.04, AMBD); break;
        case 3:   // prozorne: clear glass, chrome bowls, two round red lamps, the indicator's bulb
          glass(0, 0, W, H, CLR);
          if (W > H && H < 0.274) {   // (a low wide room: the lamps side by side, the indicator at the outer end, all inside the glass)
            const q = Math.min(1, (H / 2 - 0.006) / 0.052, (W - 0.02) / 0.276), r = 0.052 * q, g = 0.012 * q, u0 = -0.138 * q;
            for (const u of [u0 + r, u0 + 3 * r + g]) { disc(u, 0, r, CHR, SP - 0.001); litR(u, 0, 0.08 * q); }
            disc(u0 + 4 * r + 2 * g + 0.022 * q, 0, 0.022 * q, AMB, DP); break; }
          for (const v of [-0.075, 0.035]) { disc(0, v, 0.052, CHR, SP - 0.001); litR(0, v, 0.08); }
          disc(0, Math.min(0.115, H / 2 - 0.025), 0.022, AMB, DP); break;   // (the indicator inside a room lower than KOLIBRI's)
        case 4:   // okrogle: four round lamps (two a side) in a black panel, chrome rings
          glass(0, 0, W, H, HOUS); for (const v of [-0.07, 0.07]) { disc(0, v, 0.064, CHR, SP - 0.001); litR(0, v, 0.11); } break;
        case 5: case 6: case 7: case 8:   // LED (dimljene, tekoči smerniki, LED-trak): an outline of light round the lens
          glass(0, 0, W, H, n === 6 ? SMK : LENS); ring(0, 0, W - 0.01, H - 0.01, 0.014);
          if (n === 6) lit(0, 0.02, W - 0.06, 0.012);
          if (n === 7) for (let i = 0; i < 5; i++) det(0, -0.1 + i * 0.03, 0.06, 0.018, AMB);
          if (n === 8 && sd > 0) bar(K, m, LENS, 0.02);
          break;
        case 9: case 10:   // tovarniške LED (dimljene): a dark housing in a chrome rim, three blades of light, an amber blade over them
          glass(0, 0, W + 0.008, H + 0.008, n === 10 ? DK : CHR, 0.0005); glass(0, 0, W - 0.004, H - 0.004, n === 10 ? SMK : HOUS);
          for (const v of [-0.09, -0.03, 0.03]) lit(0, v, W - 0.03, 0.024);
          det(0, 0.095, W - 0.03, 0.024, n === 10 ? AMBD : AMB); break;
        case 11:   // 3D LED: three outlines of light one inside the other (a tunnel of light)
          glass(0, 0, W, H, LENS); ring(0, 0, W - 0.01, H - 0.01, 0.012); ring(0, 0, W * 0.66, H * 0.7, 0.01); ring(0, 0, W * 0.34, H * 0.4, 0.01); break;
        case 12:   // tovarniški LED-trak: two blades, the sequential amber under them, the band across the tail
          glass(0, 0, W, H, HOUS); for (const v of [0.02, 0.08]) lit(0, v, W - 0.02, 0.026);
          for (let i = 0; i < 4; i++) det(-0.045 + i * 0.03, -0.06, 0.022, 0.05, AMB);
          if (sd > 0) bar(K, m, LENS, 0.026, true); break;
        case 13:   // OLED: tiles of light in a black panel
          glass(0, 0, W, H, HOUS); tiles([[-0.032, -0.105], [0.032, -0.105], [-0.032, -0.035], [0.032, -0.035], [-0.032, 0.035], [0.032, 0.035], [-0.032, 0.105], [0.032, 0.105]], 0.054, 0.058); break;
        case 14:   // OLED, dimljene: thin tiles across, smoked
          glass(0, 0, W, H, SMK); for (let i = 0; i < 6; i++) lit(0, -0.115 + i * 0.046, W - 0.024, 0.026); break;
        case 15:   // OLED z animacijo: tiles stepping up and out, a line of light round them
          glass(0, 0, W, H, HOUS); tiles([[-0.04, -0.1], [-0.04, -0.04], [0, -0.07], [0, -0.01], [0.04, -0.04], [0.04, 0.02]], 0.036, 0.05); lit(0, 0.1, W - 0.02, 0.014); lit(0, 0.07, W - 0.06, 0.008); break;
        case 16:   // OLED-trak: tiles, the band across the tail in tiles of light colour
          glass(0, 0, W, H, HOUS); tiles([[-0.032, -0.08], [0.032, -0.08], [-0.032, -0.01], [0.032, -0.01], [-0.032, 0.06], [0.032, 0.06]], 0.054, 0.058);
          if (sd > 0) bar(K, m, LENS, 0.03, false, true); break;
      }
    }
  }
  // the band across the tail (LED-trak): red glass on the garnish in a dark frame (the body's: lit only the lamps), seq: amber at its ends,
  // seg: in tiles
  function bar(K, m, col, h, seq, tiles) {
    const B = m.bar; if (!B) return; const o = { part: B.part, dir: '-x' }, x = B.x - 0.004;
    K.rect(x + 0.0015, B.y, 0, B.w * 2, h + 0.016, BLK, o);
    if (tiles) { const k = 12, w = B.w * 2 / k; for (let i = 0; i < k; i++) K.rect(x, B.y, -B.w + w * (i + 0.5), w - 0.008, h, i % 2 ? col : [0.55, 0.05, 0.05], o); }
    else K.rect(x, B.y, 0, B.w * 2 - 0.01, h, [0.62, 0.05, 0.05], o);
    if (seq) for (const sd of [-1, 1]) K.rect(x - 0.001, B.y, sd * (B.w - 0.07), 0.12, h, [1, 0.58, 0.08], o);
  }

  // ================================================================ auspuh: the exhaust's tips under the tail (and what of the system shows)
  DELI.twinExhaust = (n) => [3, 4, 10, 11, 13, 14, 16].includes(n);   // (the exhausts with a tip on each side: vlecne_kljuke's rear one in from them)
  // The three on sale (docs/deli-stirje.md) grow from the car's own tip (m.r): 3 a slim chrome tip on each side and a small silencer; 10 a pair
  // of tips on each side, a wide oval silencer, the pipes to the front; 16 a big slanted carbon shroud round two burnt titanium pipes on each side,
  // the biggest silencer, banded, thicker pipes. (QUAD: the cars with four tips of their own: the first already in pairs, a little bigger. LONG: the cars
  // with a whole system of their own: the first with pipes to the front too, their radius [the first's, more on the other two]. CANS: a silencer
  // of the car's own bigger than all three: theirs, half its length along the car, half its height, half its width, its top, its x; ext: the first's tips reach to it)
  const QUAD = { kondor: 1, modras: 1 };
  const LONG = { gad: [0.028, 0.01], skobec: [0.02, 0], skorpijon: [0.016, 0], merjasec: [0.016, 0], kondor: [0.045, 0.024], sakal: [0.04, 0.019], sovadirka: [0.018, 0], mamut: [0.04, 0.024], jastreb: [0.014, 0], gozdar: [0.02, 0] };
  const CANS = { modras: { rx: [0.15, 0.18, 0.2], ry: [0.1, 0.112, 0.125], w: [0.48, 0.5, 0.5], top: 0.51, x: -2.04 }, hrosc: { rx: [0.075, 0.085, 0.13], ry: [0.055, 0.058, 0.068], w: [0.32, 0.33, 0.335] }, pescenjak: { top: 0.672 }, superkombi: { ext: 1 } };
  // option n's sizes on a car's (id) mount m: r (rx, ry: the shroud's) and |z| of its tips, can [rx, ry, w, top], pipe (their radius, 0: none), dx (the silencer's x)
  const xSize = (n, m, id) => { const lv = [3, 10, 16].indexOf(n), Z = Math.abs(m.z), q = QUAD[id], C = CANS[id] || {}, lo = LONG[id] || [0, 0], W = Math.max(1.15 * Z, 0.2);
    const s = { can: [(C.rx || [0.045, 0.085, 0.13])[lv], (C.ry || [0.045, 0.058, 0.068])[lv], C.w ? C.w[lv] : W + [0, 0, 0.015][lv], C.top || (m.drum != null ? m.drum : m.y - 0.065) + 0.055],
      pipe: lv ? [0, 0.026, 0.037][lv] + lo[1] : lo[0], dx: C.x || (m.drumX != null ? m.drumX : m.x + 0.27), ext: C.ext };
    if (n === 16) { s.rx = Math.max(q ? 0.118 : 0.1, m.r * 1.9); s.ry = Math.max(q ? 0.066 : 0.057, m.r * 1.15); s.z = [Math.max(Z - 0.02, s.rx + 0.012)]; return s; }
    s.r = n === 3 ? Math.max(0.036, m.r * 1.06) : Math.max(0.041, m.r * (q ? 1.17 : 1)); const zo = Math.max(Z + 0.25 * s.r, 3.1 * s.r + 0.008); s.z = n === 10 || q ? [zo, zo - 2.1 * s.r] : [Math.max(Z, s.r + 0.008)]; return s; };
  // how far out (|z|) option n reaches at x on a car's (id) mount m (its tips, silencer, pipes): the mud flaps keep clear of it
  DELI.exhaustAt = (n, m, id, x) => { if (m.stacks) return 0; if (n !== 3 && n !== 10 && n !== 16) return Math.max(0, ...DELI.tips(n, m, id).map(([z, r]) => Math.abs(z) + r));
    const s = xSize(n, m, id), X1 = m.x + m.len, PX = m.pipeX != null ? m.pipeX : 0.6, t = (PX - x) / (PX - X1);
    return Math.max(x < X1 + 0.03 ? s.z[0] + (s.rx || s.r) : 0, Math.abs(x - s.dx) < s.can[0] + 0.02 ? s.can[2] : 0, s.pipe && t > 0 && t < 1 ? Math.abs(m.z) * (0.4 + 0.6 * t) + s.pipe : 0); };
  // (the silencer of the three on sale: [its back edge's x, its top])
  DELI.canEnd = (n, m, id) => { if (m.stacks) return null; if (n !== 3 && n !== 10 && n !== 16) return null; const s = xSize(n, m, id); return [s.dx - s.can[0], s.can[3]]; };
  // option n's tips (0: the stock one) on a car's (id) mount m: [[z, r]] (z across, its sign the side, the centre exits' near 0; r: its radius,
  // an oval's half width) for the kit round them (aero's diffuser and rear lips clear of them); as the switch below draws them: keep in step
  DELI.tips = (n, m, id) => { if (m.stacks) return []; if (n === 3 || n === 10 || n === 16) { const s = xSize(n, m, id); return s.z.flatMap((z) => [[-z, s.rx || s.r, s.ry || s.r], [z, s.rx || s.r, s.ry || s.r]]); }
    const L_ = -m.z, R_ = m.z, C = m.mid ? -m.mid : 0, T = { 0: [[L_, m.r]], 1: [[L_, m.r * 0.95]], 2: [[L_, 0.042]], 4: [[L_, 0.05], [R_, 0.05]],
    5: [[L_, 0.055]], 6: [[L_, 0.046]], 7: [[L_, 0.065]], 8: [[L_, 0.046]], 9: [[L_, 0.05]], 11: [[L_, 0.058], [R_, 0.058]],
    12: [[C - 0.08, 0.045], [C + 0.08, 0.045]], 13: [[L_, 0.045], [R_, 0.045]], 14: [[L_ * 0.86, 0.032], [L_ * 1.14, 0.032], [R_ * 0.86, 0.032], [R_ * 1.14, 0.032]],
    15: [[C, 0.068]] }; return T[n || 0] || []; };
  DELI.centreCut = (n) => n === 12 ? 0.16 : n === 15 ? 0.12 : 0;   // (a centre exit's cut-out round its tips: its half width; aero's diffuser parts beside it; none off the middle, mid)
  // A lorry's stacks behind its cab (m.stacks: its own pair, which stays inside the new ones: x, zs = |z|, r, top). 3: a pair of thicker chrome
  // stacks, their ends turned back; 10: twice as thick and taller, a silencer at the foot of each, a slotted heat shield, a flared end; 16: four of
  // titanium, the tallest, two on a collector on each side, burnt blue under slanted carbon ends. Under a wing on the deflector they end lower
  function auspuhStacks(K, n, m) {
    const { x, zs, top } = m.stacks, W = K.fitted && K.fitted.krilo, CH = K.chrome, q = 10;
    const ring = (cx, y, cz, r, k = q, sl = 0) => Array.from({ length: k }, (_, i) => { const a = (i + 0.5) / k * Math.PI * 2, c = Math.cos(a) * r; return [cx + c, y + sl * c, cz + Math.sin(a) * r]; });
    const end = (y) => W === 16 ? Math.min(y, 2.79) : W === 10 ? Math.min(y, 2.89) : y;
    K.part(m.part || 'body', () => { for (const sd of [-1, 1]) { const z = sd * zs;
      if (n < 10) {
        const y1 = end(top - 0.03), D = 0.16, r = 0.102, up = [0, 0.55, 1.1], at = (t, k = 1, o = 0) => Array.from({ length: q }, (_, i) => { const a = (i + 0.5) / q * Math.PI * 2, c = D + Math.cos(a) * r * k;
          return [x - D + Math.cos(t) * c - Math.sin(t) * o, y1 + Math.sin(t) * c + Math.cos(t) * o, z + Math.sin(a) * r * k]; });
        K.skin([ring(x, 1.2, z, r), ...up.map(t => at(t))], CH, CH, CH);
        faceOut(K, at(1.1, 0.86, 0.002), HOLE, [-Math.sin(1.1), Math.cos(1.1), 0]);
        K.box(x + 0.125, 2.56, z, 0.07, 0.06, 0.1, 0, STEEL);
      } else if (n < 16) {
        const y1 = end(top + 0.32), r = 0.145, d = r * Math.cos(Math.PI / q) + 0.002, h = r * Math.sin(Math.PI / q) * 0.68;
        K.skin([ring(x - 0.035, 0.93, z, 0.185), ring(x - 0.035, 1.5, z, 0.185), ring(x - 0.01, 1.6, z, r)], AL2, AL2);
        K.skin([ring(x - 0.01, 1.6, z, r), ring(x - 0.01, y1 - 0.13, z, r), ring(x - 0.01, y1, z, 0.178)], CH);
        faceOut(K, ring(x - 0.01, y1 - 0.008, z, 0.172), HOLE, [0, 1, 0]);
        for (const g of [108, 144, 180, 216]) for (let i = 0; i < 4; i++) { const a = sd * g * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), y = 1.78 + i * 0.13;
          faceOut(K, [[-h, 0], [h, 0], [h, 0.055], [-h, 0.055]].map(([t, v]) => [x - 0.01 + c * d - s * t, y + v, z + s * d + c * t]), DK, [c, 0, s]); }
      } else {
        K.box(x - 0.01, 0.96, sd * 0.82, 0.3, 0.26, 0.62, 0, TI);
        for (const [cz, y1, k] of [[zs, end(top + 0.4), q], [0.66, W ? 2.79 : top + 0.6, 8]]) { const c = sd * cz, r = 0.125, xc = x - 0.01;
          K.skin([ring(xc, 1.2, c, r, k), ring(xc, y1 - 0.62, c, r, k), ring(xc, y1 - 0.36, c, r, k)], (i) => i ? TIB : TI);
          K.skin([ring(xc, y1 - 0.4, c, 0.129, k), ring(xc, y1 - 0.08, c, 0.158, k, 0.7)], (i, e) => weave(e));
          faceOut(K, ring(xc, y1 - 0.084, c, 0.154, k, 0.7), HOLE, [-0.57, 0.82, 0]); }
        K.box(x + 0.14, 2.42, sd * 0.82, 0.05, 0.06, 0.5, 0, STEEL);
      } } });
  }
  function auspuh(K, n, m, M) {
    if (m.stacks) return auspuhStacks(K, n, m);
    const X = m.x, Y = m.y, Z = m.z, r0 = m.r, L = m.len, q = seg(K, 14), lv3 = n === 3 || n === 10 || n === 16;
    K.part(m.part || 'body', () => {
      // a tip at z: radius r, its outer colour, the rim (its end) and, inside, a second wall (inner: its colour) a little out of it
      const hang = (x, y, z, r) => { if (m.hang != null) { const y0 = y + r * 0.5, y1 = m.hang + 0.004; K.rect(x, (y0 + y1) / 2, z, 0.02, y1 - y0, BLK, { dir: '-x' }); } };   // (hang: its rubber hanger up to a high floor: a flat strap, seen from behind)
      const tip = (z, r, col, o) => { o = o || {}; const x = X - (o.out || 0), y = Y + (o.dy || 0);
        K.exhaust(x, y, z, r, o.len || L, { col, hole: o.inner ? (o.rim || col) : HOLE, n: q }); hang(x + (o.len || L) * 0.6, y, z, r);
        if (o.inner) K.exhaust(x - 0.005, y, z, r * 0.74, 0.04, { col: o.inner, hole: HOLE, n: q }); };
      // an oval tip (rx across, ry up), its end slanted; in its colour, dark inside
      const oval = (z, rx, ry, col, o) => { o = o || {}; const k = seg(K, 12), ring = (x, sc) => Array.from({ length: k }, (_, i) => { const a = i / k * Math.PI * 2; return [x, Y + Math.sin(a) * ry * sc, z + Math.cos(a) * rx * sc]; });
        K.skin([ring(X + (o.len || L), 1), ring(X, 1)], col, null, HOLE); hang(X + (o.len || L) * 0.6, Y, z, ry);
        faceOut(K, ring(X - 0.0015, 0.8), [0.2, 0.2, 0.22], [-1, 0, 0]); faceOut(K, ring(X - 0.002, 0.66), HOLE, [-1, 0, 0]); };   // (its rim, dark inside)
      // the silencer: a drum across under the tail (rear silencer), along under the floor (forward: a pipe to it)
      const DY = m.drum != null ? m.drum : Y - 0.065, PY = m.pipe != null ? m.pipe : Y - 0.07, DX = m.drumX != null ? m.drumX : X + 0.27, PX = m.pipeX != null ? m.pipeX : 0.6;
      const drum = (col, z0, z1) => K.cyl([DX, DY, -Z * (z0 == null ? 1.15 : z0)], [DX, DY, Z * (z1 == null ? 0.3 : z1)], 0.055, col, { n: q });   // (DY: its middle, up against the floor)
      const pipe = (z, col, x1, r) => K.cyl([X + L - 0.01, Y, z], [x1 || PX, PY, z * 0.4], r || 0.024, col, { n: 5 });   // (PY: its front end's height, up under the floor)
      // (can: an oval silencer across, rx along the car, ry up, its top where the drum's is, to |z| = w; bands: two straps round it in that colour)
      const can = (col, bands) => { const [rx, ry, w, top] = sz.can, k = seg(K, 10), y = top - ry, Zs = bands ? [-1, -0.62, -0.5, 0.5, 0.62, 1] : [-1, 1];
        K.skin(Zs.map((s) => Array.from({ length: k }, (_, i) => { const a = (i + 0.5) / k * Math.PI * 2; return [sz.dx + Math.cos(a) * rx, y + Math.sin(a) * ry, s * w]; })), bands ? (j) => j === 1 || j === 3 ? bands : col : col, col, col); };
      // (shroud: a slanted oval carbon sleeve at z, two burnt titanium pipes out of it)
      const shroud = (z, rx, ry) => { const k = seg(K, 12), ring = (x, s, sl) => Array.from({ length: k }, (_, i) => { const a = i / k * Math.PI * 2, u = Math.sin(a) * s; return [x - sl * u, Y + u * ry, z + Math.cos(a) * rx * s]; });
        K.skin([ring(X + L, 0.86, 0), ring(X - 0.03, 1, 0.03)], CF, null, CF2); faceOut(K, ring(X - 0.0315, 0.86, 0.03), HOLE, [-1, 0, 0]); hang(X + L * 0.6, Y, z, ry);
        for (const e of [-1, 1]) K.exhaust(X - 0.055, Y, z + e * rx * 0.42, ry * 0.56, 0.07, { col: TIB, hole: HOLE, n: seg(K, 10) }); };
      const sz = lv3 ? xSize(n, m, M && M.id) : null, both = (fn) => { for (const z of sz.z) for (const sd of [-1, 1]) fn(sd * z); }, pipes = (col) => { if (sz.pipe) for (const z of [L_, R_]) pipe(z, col, 0, sz.pipe); };
      // (round: a centre exit's pipe from its drum's end out to |z| round.z, along beside the differential and the tank's foot (x[0] .. x[1]), then forward to the side pipes' front end; sd: its side)
      const past = (sd, col) => { const O = m.round, at = (x) => Y + (PY - Y) * (X + L - x) / (X + L - PX), P = [[DX, DY, sd * Z * 0.42], [O.x[0], at(O.x[0]), sd * O.z], [O.x[1], at(O.x[1]), sd * O.z], [PX, PY, sd * Z * 0.4]];
        for (let i = 0; i < 3; i++) K.bar(P[i], P[i + 1], 0.024, col, { n: 5 }); };
      const valve = (z) => K.box(X + L * 0.6, Y + 0.025, z, 0.06, 0.045, 0.05, 0, BLK);
      const cut = (w) => K.rect(m.x + 0.03, Y, 0, w, 0.09, HOLE, { dir: '-x' });   // (a centre exit: the valance's cut-out round it)
      const L_ = -Z, R_ = Z, VZ = m.valve ? 1 : 0.8, C = m.mid ? -m.mid : 0;   // (VZ: the flap valves' place across, a share of z: beside the tips, or on them; C: the centre exits' middle, mid)
      switch (n) {
        case 1: drum(STEEL); tip(L_, r0 * 0.95, STEEL); break;                                             // zadnji lonec
        case 2: drum(DK); tip(L_, 0.042, CHR, { inner: DK, rim: CHR }); break;                             // športni
        case 3: can(DK); pipes(DK); both((z) => tip(z, sz.r, CHR, { len: sz.ext ? sz.dx - X : L })); break;                           // dvojni
        case 4: drum(DK, 1.15, 1.15); oval(L_, 0.05, 0.03, CHR); oval(R_, 0.05, 0.03, CHR); valve(L_ * VZ); break;   // z loputo
        case 5: drum(DK); tip(L_, 0.055, [0.14, 0.14, 0.15], { inner: CHR, rim: [0.25, 0.25, 0.27] }); break;   // dirkalni
        case 6: pipe(L_, STEEL, -0.2); tip(L_, 0.046, STEEL, { len: 0.3, out: 0.02 }); break;             // ravni
        case 7: drum(DK); oval(L_, 0.065, 0.045, CF, { len: 0.22 }); tip(L_, 0.026, TI, { out: 0.006, len: 0.06 }); break;   // karbonski
        case 8: drum(TI); tip(L_, 0.046, TIB, { len: 0.06 }); K.exhaust(X + 0.06, Y, L_, 0.046, 0.06, { col: TIP, n: q }); K.exhaust(X + 0.12, Y, L_, 0.046, 0.1, { col: TIG, n: q }); break;   // titanov
        case 9: drum(DK); pipe(L_, STEEL); tip(L_, 0.05, CHR, { inner: DK, rim: CHR }); break;           // kolektor in lonec
        case 10: can(STEEL); pipes(STEEL); both((z) => tip(z, sz.r, CHR, { inner: DK, rim: CHR })); break;   // cel sistem
        case 11: drum(DK, 1.15, 1.15); pipe(L_, STEEL); pipe(R_, STEEL); oval(L_, 0.058, 0.034, CHR); oval(R_, 0.058, 0.034, CHR); valve(L_ * VZ); valve(R_ * VZ); break;   // z loputo
        case 12: drum(DK, 0.5 - C / Z, 0.5 + C / Z); if (m.round) { past(-1, STEEL); past(1, STEEL); } else { pipe(C - 0.09, STEEL); pipe(C + 0.09, STEEL); } if (!C) cut(DELI.centreCut(12) * 2); tip(C - 0.08, 0.045, [0.16, 0.16, 0.17], { inner: CHR, rim: [0.3, 0.3, 0.32], out: 0.02 }); tip(C + 0.08, 0.045, [0.16, 0.16, 0.17], { inner: CHR, rim: [0.3, 0.3, 0.32], out: 0.02 }); break;   // dirkalni, sredinski
        case 13: drum(TI, 1.15, 1.15); pipe(L_, TI); pipe(R_, TI); tip(L_, 0.045, TIB, { inner: TIP, rim: TIG }); tip(R_, 0.045, TIB, { inner: TIP, rim: TIG }); break;   // titanov cel sistem
        case 14: drum(TI, 1.15, 1.15); pipe(L_, TI); pipe(R_, TI); for (const z of [L_ * 0.86, L_ * 1.14, R_ * 0.86, R_ * 1.14]) tip(z, 0.032, TIB, { rim: TIG, inner: TIP }); valve(L_ * (m.valve ? 0.86 : 0.6)); valve(R_ * (m.valve ? 0.86 : 0.6)); break;   // titanov z loputo
        case 15: drum(TI, 0.5 - C / Z, 0.5 + C / Z); if (m.round) past(-1, TI); else pipe(C, TI); if (!C) cut(DELI.centreCut(15) * 2); tip(C, 0.068, TIB, { inner: TIG, rim: TIP, out: 0.025 }); break;   // titanov, dirkalni
        case 16: can(TI, TIB); pipes(TI); both((z) => shroud(z, sz.rx, sz.ry)); break;   // titanov s karbonskimi konci
      }
    });
  }

  // ================================================================ prtljaznik: the lid (a hatch: the tailgate) over the stock one's paint
  // The lid's skin laid on the main loft's top a few mm out (K.topY): from its rear edge x0 to x1, across its width; the window above it (a
  // hatch's: glass) framed, edged, its lexan's border; the lid's own lip spoiler at x1; quick-release pins; the garnish (the stock's dark band)
  const WLID = { panter: 1, perun: 1, zmaj: 1, kozorog: 1, tiger: 1, tornado: 1, sakal: 1, orel: 1, ris: 1, mrmot: 1, skobec: 1, sokol: 1 };   // (their stock wing stands on the lid's rear edge: the lid's own spoiler at its front one)
  // the fitted tail lamps' inner edge and height (null: the car's own lamps): the lid's spoiler ends beside them
  DELI.tailIn = (K, M) => { const L = [5, 8, 13].indexOf(K.fitted && K.fitted.zadnje_luci), t = M && M.def.mounts.zadnje_luci; if (L < 0 || !t) return null;
    const R = tailPlan(K, L, t, M), q = R.Q; return { b: R.band, z: t.zc + Math.min(...q.map(p => p[0])), y0: t.yc + Math.min(...q.map(p => p[1])), y1: t.yc + Math.max(...q.map(p => p[1])) }; };
  function prtljaznik(K, n, m, M) {
    const X0 = m.x[0], X1 = m.x[1], XG = m.glass, W = m.w, P = K.paint, F = m.face;
    // a point of the top at t (0: X0 .. 1: X1; 1 .. 2 the window up to XG) and z, lifted along the surface's normal (face: t 0 .. 1 up the
    // upright panel, facing back; its 'up' along the surface, as the top's, toward t 0)
    const xs = (t) => t <= 1 ? X0 + (X1 - X0) * t : X1 + ((XG || X1) - X1) * (t - 1);
    const nrm = (t) => { if (F && t <= 1) return [-1, 0]; const a = xs(Math.max(F ? 1 : 0, t - 0.02)), b = xs(Math.min(XG ? 2 : 1, t + 0.02)), dx = b - a, dy = K.topY(b, 0) - K.topY(a, 0), l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const pt = (t, z, lift) => { const k = lift || 0.004; if (F && t <= 1) return [F[0] - k, F[1] + (F[2] - F[1]) * t, z];
      const x = xs(t), nn = nrm(t); return [x + nn[0] * k, K.topY(x, z) + nn[1] * k, z]; };
    // a patch of the top (t0..t1, z0..z1), in pieces across where the crown bends; out: the side it faces (up the normal)
    const patch = (t0, t1, z0, z1, col, lift) => { const nc = m.cells ? Math.max(1, Math.round((t1 - t0) * m.cells)) : 1;   // (cells: a curved lid in pieces along it)
      if (nc > 1) { for (let j = 0; j < nc; j++) patch1(t0 + (t1 - t0) * j / nc, t0 + (t1 - t0) * (j + 1) / nc, z0, z1, col, lift); return; } patch1(t0, t1, z0, z1, col, lift); };
    const patch1 = (t0, t1, z0, z1, col, lift) => { const zs = [z0], zb = m.crease || 0.38 * W; for (const z of [-zb, zb]) if (z > z0 + 0.01 && z < z1 - 0.01) zs.push(z); zs.push(z1);
      for (let i = 0; i < zs.length - 1; i++) { const a = pt(t0, zs[i], lift), b = pt(t0, zs[i + 1], lift), c = pt(t1, zs[i + 1], lift), d = pt(t1, zs[i], lift), nn = nrm((t0 + t1) / 2);
        const q = [a, b, c, d], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], cx = u[1] * v[2] - u[2] * v[1], cy = u[2] * v[0] - u[0] * v[2];
        K.face(cx * nn[0] + cy * nn[1] < 0 ? q.reverse() : q, typeof col === 'function' ? col(i) : col); } };
    const lid = (col, e) => { e = e || 0.012; patch(0.03, 0.97, -W + e, W - e, col); };
    // the lid in pieces (nt up, nz across), each its own colour: carbon's weave in squares, wood's planks across
    const grid = (nt, nz, col) => { const e = 0.012; for (let i = 0; i < nt; i++) for (let j = 0; j < nz; j++)
      patch(0.03 + 0.94 * i / nt, 0.03 + 0.94 * (i + 1) / nt, -W + e + (2 * W - 2 * e) * j / nz, -W + e + (2 * W - 2 * e) * (j + 1) / nz, col(i, j)); };
    const carbon = (matte) => grid(5, 8, (i, j) => (i + j) % 2 ? (matte ? [0.05, 0.052, 0.056] : CF) : (matte ? [0.09, 0.093, 0.1] : [0.17, 0.175, 0.19]));
    const iron = (col) => { lid(col); for (const t of [0.35, 0.68]) patch(t - 0.008, t + 0.008, -W + 0.02, W - 0.02, [col[0] * 0.7, col[1] * 0.7, col[2] * 0.7], 0.0055); };   // (bare iron, its welded seams across)
    const wood = () => { const A = [0.58, 0.38, 0.2], B = [0.49, 0.31, 0.15], G = [0.22, 0.13, 0.07]; grid(6, 1, (i) => i % 2 ? A : B);
      for (let i = 1; i < 6; i++) { const t = 0.03 + 0.94 * i / 6; patch(t - 0.005, t + 0.005, -W + 0.014, W - 0.014, G, 0.0055); } };   // (varnished planks across, dark gaps between them)
    const garnish = (col) => { if (m.garnish) { const G = m.garnish; K.rect(G[0], G[1], 0, G[2], G[3], col, { dir: '-x' }); } };
    // the window's frame (its sides and top, k wide), a lexan's border (wider, black, rivets on it)
    const frame = (col, k) => { if (!XG) return; patch(1.02, 1.98, -W + 0.004, -W + 0.004 + k, col, 0.005); patch(1.02, 1.98, W - 0.004 - k, W - 0.004, col, 0.005); patch(1.9, 1.98, -W + 0.004, W - 0.004, col, 0.005); };
    const rivets = (col) => { if (!XG) return; for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const p = pt(1.12 + i * 0.24, sd * (W - 0.03), 0.007); K.rect(p[0], p[1], p[2], 0.012, 0.012, col, { dir: '-x' }); } };
    // its lip spoiler at the lid's front edge (a hatch: the window's foot), across, its ends tapered
    const lip = (col, big) => { if (m.wing && K.fitted && K.fitted.krilo) return;   // (wing: the garage's wing stands over the lid's edge: with one fitted, no lip)
      const k = big ? 1.6 : 1.2, rings = [-W + 0.01, -W + 0.06, W - 0.06, W - 0.01].map((z, i) => { const e = i % 3 ? 1 : 0.5, b = pt(0.97, z, 0.002), nn = nrm(0.97), up = [-nn[1], nn[0]];
      return [[b[0] + up[0] * 0.02, b[1] + up[1] * 0.02], [b[0] + nn[0] * 0.05 * k * e, b[1] + nn[1] * 0.05 * k * e + 0.012 * k], [b[0] + nn[0] * 0.044 * k * e + up[0] * 0.03 * k, b[1] + nn[1] * 0.044 * k * e + up[1] * 0.03 * k], [b[0] + up[0] * 0.045, b[1] + up[1] * 0.045]].map(([x, y]) => [x, y, z]); });
      K.skin(rings, col, col, col); };
    // the quick-release pins: a disc and its clip at the lid's lower corners (and the window's upper ones)
    const pins = () => { for (const t of XG && !F ? [0.12, 1.86] : [0.12, 0.88]) for (const sd of [-1, 1]) { const p = pt(t, sd * (W - 0.07), 0.006);
      K.discX(p[0], p[1], p[2], 0.016, seg(K, 8), CHR, -1); K.rect(p[0] - 0.002, p[1] - 0.01, p[2], 0.006, 0.026, RED, { dir: '-x' }); } };   // (face: all four on the panel)
    const lines = (col) => { for (const t of [0.3, 0.55, 0.8]) patch(t - 0.01, t + 0.01, -W + 0.03, W - 0.03, col, 0.0055); };   // (brushed: the grain's lines across)
    // raised ribs across (corrugated), louvres (dark slots, a slat over each), the window blanked off (a race car's: a slot of glass left),
    // a pinstripe round the lid, the woodie's planks up and down in a wooden frame round the window
    const ribs = (col) => { for (let i = 0; i < 6; i++) { const t = 0.1 + i * 0.15; patch(t - 0.02, t + 0.02, -W + 0.03, W - 0.03, col, 0.009); patch(t - 0.026, t - 0.02, -W + 0.03, W - 0.03, [0.3, 0.31, 0.33], 0.007); } };
    const louvres = (t0, rows, cols, dark, slat) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const t = t0 + r * 0.1, z0 = -W + 0.08 + c * (2 * W - 0.16) / cols, z1 = z0 + (2 * W - 0.16) / cols - 0.03;
      patch(t, t + 0.06, z0, z1, dark, 0.0055); patch(t + 0.06, t + 0.075, z0, z1, slat, 0.009); } };
    const blank = (col, slot) => { if (!XG) return; patch(1.0, 2.0, -W + 0.004, W - 0.004, col, 0.0045); if (slot) patch(1.55, 1.85, -W * 0.55, W * 0.55, [0.3, 0.36, 0.44], 0.0055); };
    const stripe = (col) => { patch(0.04, 0.07, -W + 0.02, W - 0.02, col, 0.0055); patch(0.93, 0.96, -W + 0.02, W - 0.02, col, 0.0055); patch(0.07, 0.93, -W + 0.02, -W + 0.045, col, 0.0055); patch(0.07, 0.93, W - 0.045, W - 0.02, col, 0.0055); };
    const woodie = () => { const A = [0.6, 0.4, 0.21], B = [0.5, 0.32, 0.16]; grid(1, 8, (i, j) => j % 2 ? A : B); frame((i) => i % 2 ? A : B, 0.06); };
    const big = (col) => { if (m.under && K.fitted[m.under]) return;   // (under: the element fitted over the lid, MODRAS's louvres on its engine cover: no ducktail up through it)
      if (m.wing && K.fitted && K.fitted.krilo) return;
      lip(col, true); for (const sd of [-1, 1]) { const p = pt(0.97, sd * (W - 0.012), 0.002); K.box(p[0] - 0.035, p[1], p[2], 0.07, 0.07, 0.008, 0, col); } };   // (a ducktail with endplates)
    // ---- the three to buy (5, 10, 16). The spoiler: h out of the lid, a wedge between two feet on it; a deck's stands up at its rear edge (with a
    // wing there at its front one), an upright lid's juts back at its upper edge; ends: endplates; narrower beside the fitted tail lamps
    const LV = [5, 10, 16].indexOf(n), fit = K.fitted || {}, q0 = pt(0.02, 0), q1 = pt(0.98, 0), LEN = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) / 0.96, deck = !F && !XG && q1[0] - q0[0] > Math.abs(q1[1] - q0[1]);
    const T = DELI.tailIn(K, M), clash = (y0, y1) => T && T.y1 > y0 && T.y0 < y1, band = (y0, y1) => T && T.b && !deck && T.b.y1 > y0 && T.b.y0 < y1;
    // the carbon lid in squares; the fitted tail lamps and the band between them stay free
    const sheet = () => { for (let i = 0; i < 5; i++) { const a = 0.03 + 0.188 * i, b = a + 0.188, ya = pt(a, 0)[1], yb = pt(b, 0)[1], lo = Math.min(ya, yb), hi = Math.max(ya, yb), at = (y) => a + (b - a) * (y - ya) / (yb - ya);
      const w = !deck && clash(lo - 0.004, hi + 0.004) ? Math.min(W - 0.012, T.z - 0.012) : W - 0.012, ps = band(lo, hi) ? [[a, Math.min(b, at(T.b.y0 - 0.006))], [Math.max(a, at(T.b.y1 + 0.006)), b]] : [[a, b]];
      for (const [t0, t1] of ps) if (t1 - t0 > 0.02) for (let j = 0; j < 8; j++) patch(t0, t1, -w + w * j / 4, -w + w * (j + 1) / 4, (i + j) % 2 ? CF : [0.17, 0.175, 0.19]); } };
    const over = !!(m.under && fit[m.under]);
    const duck = (h, ends, col) => { const kw = fit.krilo && M && M.def.mounts.krilo; if (over || (m.wing && fit.krilo) || (deck ? fit.krilo > 2 : fit.krilo === 2 && Math.abs(kw.x - q1[0]) < 0.3)) return; if (deck && fit.krilo) h = Math.min(h, 0.05);   // (a fitted wing's own feet)
      const rear = deck && !fit.krilo && !WLID[M && M.id]; let ta = 0.975, flat = !!fit.zaluzije;
      const foot = () => ta - Math.min(0.5, (deck ? 0.08 : 0.1) / LEN); let tb = rear ? 0.025 : foot(); if (rear) ta = tb + Math.min(0.6, 0.12 / LEN);
      if (T && T.b && !deck) { const ya = pt(0, 0)[1], yb = pt(1, 0)[1], at = (y) => (y - ya) / (yb - ya), yA = pt(ta, 0)[1];   // beside the fitted lamps' band: over it, or flat under it
        if (T.b.y1 + 0.014 < yA) tb = Math.max(tb, at(T.b.y1 + 0.006)); else if (T.b.y0 < yA + 0.1) { flat = true; if (T.b.y0 - 0.008 < yA) { ta = at(T.b.y0 - 0.008); tb = foot(); } } }
      const ue = T && T.b && flat ? -0.004 : 0.03, D = deck ? [-0.28, 1] : flat ? [-1, 0.16] : [-0.8, 0.6];
      let w = W - 0.012; const y0 = pt(tb, w)[1] - 0.02, y1 = pt(ta, w)[1] + D[1] * h; if (clash(y0, y1)) w = Math.min(w, T.z - 0.02);
      const prof = (z, e) => { const a = pt(ta, z, 0.001), b = pt(tb, z, 0.001), o = rear ? b : deck ? [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] : a, t = [o[0] + D[0] * h * e, o[1] + D[1] * h * e];
        return [a, t, deck ? [t[0] - 0.014, t[1] - 0.004] : [t[0] + 0.002, t[1] - 0.014], b].map(p => [p[0], p[1], z]); };
      const zb = Math.min(m.crease || 0.38 * W, w - 0.08);
      K.skin([[-w, ends ? 1 : 0.45], [-w + 0.06, 1], [-zb, 1], [zb, 1], [w - 0.06, 1], [w, ends ? 1 : 0.45]].map(([z, e]) => prof(z, e)), (k, e) => e === 1 ? ends || [0.2, 0.205, 0.22] : col, col, col);
      if (ends) for (const s of [-1, 1]) { const [a, t, , b] = prof(s * (w + 0.004), 1); K.plate(deck ? [a, [t[0] + 0.05, t[1] + 0.022, t[2]], [t[0] - 0.03, t[1] + 0.022, t[2]], b] : [[a[0], a[1] + ue, a[2]], [t[0] - 0.015, t[1] + ue, t[2]], [t[0] - 0.015, t[1] - 0.05, t[2]], b], 0.01, ends); } };
    // a strip between two lifts (its edge toward t0 at l0, toward t1 at l1), in pieces where the crown bends
    const slant = (t0, l0, t1, l1, z0, z1, col) => { const zb = m.crease || 0.38 * W, zs = [z0, ...[-zb, zb].filter(z => z > z0 + 0.01 && z < z1 - 0.01), z1], nn = nrm((t0 + t1) / 2);
      for (let i = 0; i < zs.length - 1; i++) faceOut(K, [pt(t0, zs[i], l0), pt(t0, zs[i + 1], l0), pt(t1, zs[i + 1], l1), pt(t1, zs[i], l1)], col, [nn[0], nn[1], 0]); };
    // a louvre standing out of the lid, open to the rear (an upright lid's: down): its hood, its dark mouth
    const vent = (t, z0, z1, h, col) => { const d = Math.min(0.12, 0.06 / LEN), nn = nrm(t), up = [-nn[1], nn[0], 0]; slant(t, h, t + d, 0.005, z0, z1, col);
      faceOut(K, [pt(t, z0, 0.003), pt(t, z1, 0.003), pt(t, z1, h), pt(t, z0, h)], HOLE, up);
      for (const [z, s] of [[z0, -1], [z1, 1]]) faceOut(K, [pt(t, z, 0.003), pt(t, z, h), pt(t + d, z, 0.004)], col, [0, 0, s]); };
    if (LV >= 0) return K.part(m.part || 'trunk', () => { const k = K.rw > 0.5 ? 1.35 : 1;
      if (!LV) {   // aluminijast: a sheet riveted inside the lid's edge, pressed ribs across it
        const e = Math.min(0.07, W * 0.12), fin = fit.krilo === 16 && deck; for (const [za, zb] of fin ? [[-W + e, -0.02], [0.02, W - e]] : [[-W + e, W - e]]) patch(0.1, 0.9, za, zb, AL);   // (a slot for the prototype wing's fin)
        garnish(DK);
        for (let i = 0; i < 4; i++) { const t = 0.23 + i * 0.18, d = Math.min(0.05, 0.022 / LEN + 0.01), wr = W - e - 0.04;
          for (const [za, zb] of fin ? [[-wr, -0.04], [0.04, wr]] : [[-wr, wr]]) { slant(t - d, 0.005, t, 0.016, za, zb, AL2); slant(t, 0.016, t + d, 0.005, za, zb, [0.86, 0.87, 0.9]); } }
        for (const s of [-1, 1]) for (const t of [0.15, 0.4, 0.62, 0.85]) { const p = pt(t, s * (W - e - 0.02), 0.007); faceOut(K, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => { const u = pt(t, s * (W - e - 0.02) + a * 0.007, 0.007), nn = nrm(t); return [u[0] + nn[1] * b * 0.007, u[1] - nn[0] * b * 0.007, u[2]]; }), DK, [nrm(t)[0], nrm(t)[1], 0]); }
        return; }
      sheet(); garnish(LV > 1 ? RED : DK);
      if (LV === 1) { frame(CF, 0.05); duck(0.08 * k, null, CF); return; }   // karbonski s spojlerjem
      // motošport: the window blanked but for a slot, louvres, a tall ducktail between endplates, quick-release pins on red straps
      if (XG) { patch(1.0, 2.0, -W + 0.004, W - 0.004, CF, 0.0045); patch(1.5, 1.86, -W * 0.5, W * 0.5, [0.3, 0.36, 0.44], 0.0055); if (!fit.zaluzije) for (const s of [-1, 1]) for (const t of [1.3, 1.55, 1.8]) vent(t, s > 0 ? W * 0.58 : -W * 0.92, s > 0 ? W * 0.92 : -W * 0.58, 0.022, [0.24, 0.245, 0.26]); }
      else if (!over) for (const s of [-1, 1]) for (const t of deck ? [0.4, 0.55, 0.7] : [0.25, 0.42]) if (!band(pt(t, 0)[1] - 0.06, pt(t, 0)[1] + 0.03)) vent(t, s > 0 ? W * 0.14 : -W * 0.72, s > 0 ? W * 0.72 : -W * 0.14, fit.krilo ? 0.012 : 0.019 * k, [0.24, 0.245, 0.26]);
      duck((deck ? 0.21 : 0.17) * k, RED, CF);
      for (const t of XG && !F ? fit.zaluzije ? [0.14] : [0.14, 1.9] : [0.16, 0.86]) for (const s of [-1, 1]) { const yp = pt(t, 0)[1]; if (band(yp - 0.05, yp + 0.02)) continue; const z = s * (!deck && clash(yp - 0.06, yp + 0.03) ? Math.min(W - 0.05, T.z - 0.04) : W - 0.05), nn = nrm(t), q = (r, l, kk) => Array.from({ length: kk }, (_, i) => { const a = i / kk * Math.PI * 2 + Math.PI / kk, u = pt(t, z + Math.cos(a) * r, l); return [u[0] + nn[1] * Math.sin(a) * r, u[1] - nn[0] * Math.sin(a) * r, u[2]]; });
        faceOut(K, q(0.026, 0.008, seg(K, 8)), CHR, [nn[0], nn[1], 0]); const p = pt(t, z, 0.011); faceOut(K, [[-1, 0.3], [1, 0.3], [1, -4], [-1, -4]].map(([a, b]) => [p[0] + nn[1] * b * 0.012, p[1] - nn[0] * b * 0.012, z + a * 0.009]), RED, [nn[0], nn[1], 0]); }
    });
    K.part(m.part || 'trunk', () => {
      switch (n) {
        case 1: iron([0.45, 0.46, 0.48]); garnish(DK); break;                                                       // jekleni: bare iron, welded
        case 2: iron([0.45, 0.46, 0.48]); garnish(DK); big([0.4, 0.41, 0.43]); break;                               // s spojlerjem: a ducktail with endplates
        case 3: lid(P); garnish(P); stripe(CHR); frame(CHR, 0.015); break;                                          // lakirani: smoothed, chrome trim round lid and window
        case 4: woodie(); garnish([0.3, 0.19, 0.1]); break;                                                         // lesen: a woodie's planks, its window framed in wood
        case 5: lid(AL); ribs(AL); garnish(DK); break;                                                              // aluminijast: corrugated
        case 6: lid(AL); lines(AL2); garnish(DK); big(AL); break;                                                   // s spojlerjem
        case 7: lid(AL2); louvres(0.12, 3, 3, BLK, AL); break;                                                      // lažji: louvred
        case 8: lid(AL2); louvres(0.12, 3, 3, BLK, AL); big(AL2); break;                                            // lažji s spojlerjem
        case 9: carbon(); frame(weave, 0.04); garnish(DK); break;                                                   // karbonski
        case 10: carbon(); frame(weave, 0.04); garnish(DK); big(CF); break;                                         // s spojlerjem
        case 11: carbon(); blank(CF2, true); garnish(CF2); break;                                                   // dvostranski: the window carbon too, a slot left
        case 12: carbon(true); frame([0.06, 0.062, 0.066], 0.05); stripe(RED); garnish([0.06, 0.062, 0.066]); break;   // suhi: matte, a red pinstripe
        case 13: carbon(); frame(weave, 0.04); louvres(0.14, 2, 2, BLK, AL2); pins(); break;                         // dirkalni: vents, quick pins
        case 14: carbon(); frame(weave, 0.04); pins(); big(CF); garnish(RED); break;                                 // s spojlerjem: a red garnish
        case 15: carbon(); frame(BLK, 0.075); rivets(AL); pins(); break;                                             // ultralahek: the lexan's black border, riveted
        case 16: carbon(); blank(CF, true); louvres(0.14, 2, 3, BLK, AL2); pins(); big(CF); garnish(RED); break;     // motošport: blanked, vents, ducktail
      }
    });
  }

  // ================================================================ vlecne_kljuke: the tow points, front and / or rear
  // ---- tow points (1, 9, 16) ----
  const ORA2 = [0.95, 0.4, 0.06], GR2 = [0.3, 0.31, 0.34];
  // 1: a loop of red webbing hanging out of the rear bumper. 9: folding steel eyes, each on a hinged plate, folded down against the face, front and
  // rear. 16: a race car's: big orange eyes held out on brackets at both ends, the yellow arrow on its sticker over each, a wide strap beside the
  // rear one.
  const TOWB = { pescenjak: 1, kozorog: 1, zmaj: 1, titan: 1, gozdar: 1, cisterna: 1, zrcalni: 2, kamen: 2 };   // (cars that leave the works with hooks at both ends: the straps too; 2: with four big ones, theirs bigger still)
  const towArrow = (K, m, x0, y, z, d, k) => { k = k || 1;
    if (d > 0 && m.underLamps && K.fitted && DELI.noseLamps && DELI.noseLamps(K.fitted.relijske_luci)) return;   // (underLamps: none in front with them)
    if (d > 0 && m.arrowTop) { const [xa, xb] = m.arrowTop, Y = (x, zz, l) => [x, K.topY(x, zz) + l, zz];   // (lying on a low nose's top, either side of its ridge)
      for (const sd of [-1, 1]) { faceOut(K, [Y(xa - 0.012, 0, 0.003), Y(xb + 0.012, 0, 0.003), Y(xb + 0.012, sd * 0.04, 0.003), Y(xa - 0.012, sd * 0.04, 0.003)], WHT, [0, 1, 0]);
        faceOut(K, [Y(xb, 0, 0.005), Y(xa, 0, 0.005), Y(xa, sd * 0.03, 0.005)], YEL, [0, 1, 0]); } return; }
    const x = m.tube ? m.tube[d > 0 ? 0 : 1] : x0; if (x == null) return;
    K.rect(x + d * 0.002, y + 0.05 * k, z, 0.115 * k, 0.078 * k, WHT, { dir: d > 0 ? 'x' : '-x' });
    faceOut(K, [[x + d * 0.003, y + 0.056 * k, z], [x + d * 0.003, y + 0.122 * k, z - 0.046 * k], [x + d * 0.003, y + 0.122 * k, z + 0.046 * k]], YEL, [d, 0, 0]); };
  function hooks(K, L, m, M) {
    const T = TOWB[M && M.id] || 0, k = T > 1 ? 2.1 : K.rw > 0.5 ? 1.4 : K.rw > 0.4 ? 1.15 : K.rw < 0.2 ? 0.55 : 1, F = K.fitted || {}, MM = M ? M.def.mounts : {}, A = MM.aero && !MM.aero.truck ? MM.aero : null, ma = MM.auspuh, lamp = F.relijske_luci;
    const noF = (lamp && ((m.underPod && DELI.podLamps && DELI.podLamps(lamp)) || (m.behindLamps && DELI.noseLamps && DELI.noseLamps(lamp)))) || (m.behindLip && DELI.frontLip && DELI.frontLip(F.aero)) || (DELI.spotRail && DELI.spotRail(lamp, M));   // (the lamps' tube across a lorry's bumper)
    // a point of its own end, moved clear of what else is fitted there: w half its width, up and dn what it takes over and under itself; over the kit's
    // valance or panel, beside the exhaust's tips, the grille and the bowls. lo: the lowest it may reach
    const spot = (end, w, up, dn, side) => { const p = end > 0 ? (noF ? null : m.f) : m.r; if (!p) return null; let [x, y, z] = p, lo = -1; if (side) z += side; const bad = [], bar = (z0, z1, y0, y1) => { if (y1 + 0.008 > y - dn && y0 - 0.008 < y + up) bad.push([z0 - 0.01 - w, z1 + 0.01 + w]); };
      if (A && (F.aero === 7 || F.aero === 16)) { lo = end > 0 ? A.yf + 0.012 : Math.max(A.yr + 0.035, A.valY != null ? A.valY + 0.05 : 0); y = Math.max(y, Math.min(y + 0.13, lo + dn)); }
      if (end < 0 && ma && F.auspuh) for (const [tz, rx, ry = rx] of DELI.tips(F.auspuh, ma, M.id)) bar(tz - rx, tz + rx, ma.y - ry, ma.y + ry);
      if (end > 0 && A && [1, 7, 16].includes(F.aero)) for (const s of [-1, 1]) bar(s * A.w - 0.03, s * A.w + 0.03, A.yf - 0.15, A.yf + 0.1);   // (the front kit's ends)
      const both = (q, g) => { if (q) { bar(q[0] - g, q[1] + g, q[2] - g, q[3] + g); bar(-q[1] - g, -q[0] + g, q[2] - g, q[3] + g); } };
      const BB = M && DELI.blinkBox && DELI.blinkBox(K, M), b = BB && (end > 0 ? BB.f : BB.r); if (b) both([b.z0, b.z1, b.y0, b.y1], 0.002);
      if (end > 0 && M && DELI.lampBox && [9, 5, 6].includes(F.zarometi)) both(DELI.lampBox(M), [0.05, 0.075, 0.1][[9, 5, 6].indexOf(F.zarometi)]);
      if (end > 0 && M) { const G = DELI.grilleBox && DELI.grilleBox(K, M), R = DELI.spotBox && DELI.spotBox(K, M); if (G) bar(-G.a, G.a, G.y0, G.y1);
        both(R, 0); }
      const free = (v) => !bad.some(([a, b]) => v > a && v < b), zs = [z, ...bad.flatMap(([a, b]) => [a - 1e-4, b + 1e-4])].filter(v => free(v) && Math.abs(v) <= Math.max(Math.abs(z), k > 1.2 ? 0.87 : 0.62)).sort((a, b) => Math.abs(a - z) - Math.abs(b - z));
      return end > 0 && !zs.length ? null : [x, y, zs.length ? zs[0] : z, lo, zs.length > 0]; };   // (none in front where the bowls or the grille leave it no room)
    const at = (end, w, up, dn, fn, side) => { const p = spot(end, w * k, up * k, dn * k, side); if (p && (p[4] || !side)) K.part(end > 0 ? m.partF || 'bumperF' : m.partR || 'bumperR', () => fn(p[0], p[1], p[2], end, p[3])); };
    // webbing folded flat, hanging from the point (not under lo); its stitching, its plate
    const strap = (x, y, z, d, w, len, lo) => { const y0 = Math.max(y - len, Math.min(lo, y - 0.05)); K.box(x + d * 0.009, y0, z, 0.012, y + 0.02 - y0, w, 0, RED, RED);
      K.rect(x + d * 0.0156, y - 0.005, z, w + 0.004, 0.012, WHT, { dir: d > 0 ? 'x' : '-x' }); K.box(x - d * 0.022, y - 0.012, z, 0.064, 0.03, w + 0.02, 0, BLK); };
    // an eye on its hinge: R to the middle of its bar, th half the bar, a the angle down from lying flat out
    const eye = (x, y, z, d, R, th, a, col) => { const c = Math.cos(a), s = Math.sin(a), nn = T > 1 && L < 2 ? 6 : K.hi ? 10 : 8, u = R + th + 0.002; K.sweep([[-th, -th], [th, -th], [th, th], [-th, th]],
      Array.from({ length: nn + 1 }, (_, i) => { const b = i / nn * Math.PI * 2, r = u + Math.cos(b) * R; return [x + d * r * c, y - r * s, z + Math.sin(b) * R]; }), col); };
    const base = (x, y, z, d, h, w, t, col) => { K.box(x + d * (t / 2 - 0.008), y - h / 2, z, t + 0.016, h, w, 0, col, col);
      if (T < 2 || L > 1) for (const a of [-1, 1]) for (const b of [-1, 1]) K.discX(x + d * (t + 0.001), y + a * h * 0.34, z + b * w * 0.36, 0.006 * k, 5, GR2, d); };
    if (!L) { for (const e of T ? [1, -1] : [-1]) at(e, 0.035, 0.02, 0.1, (x, y, z, d, lo) => { for (const s of T > 1 ? [1, -1] : [1]) strap(x, y, z * s, d, (T > 1 ? 0.056 : 0.045) * k, (T > 1 ? 0.13 : 0.1) * k, lo); }); return; }
    if (L === 1) { for (const e of [1, -1]) at(e, 0.043, 0.04, 0.095, (x, y, z0, d) => { for (const z of T > 1 ? [z0, -z0] : [z0]) { base(x, y, z, d, 0.08 * k, 0.086 * k, 0.01, AL);
      K.bar([x + d * 0.017, y - 0.008 * k, z - 0.03 * k], [x + d * 0.017, y - 0.008 * k, z + 0.03 * k], 0.009 * k, GR2, { n: 6 }); eye(x + d * 0.017, y - 0.008 * k, z, d, (T > 1 ? 0.046 : 0.034) * k, 0.0062 * k, 1.27, STEEL); } }); return; }
    for (const e of [1, -1]) at(e, 0.058, 0.13, 0.085, (x, y, z, d) => { base(x, y - 0.002, z, d, 0.09 * k, 0.1 * k, 0.012, STEEL); const h = x + d * 0.042 * k;
      for (const s of [-1, 1]) K.endplate([[x - d * 0.004, y + 0.036 * k], [h + d * 0.008, y + 0.004], [h + d * 0.008, y - 0.012 * k], [x - d * 0.004, y - 0.038 * k]], z + s * 0.03 * k, 0.009 * k, ORA2);
      K.bar([h - d * 0.004, y - 0.003, z - 0.038 * k], [h - d * 0.004, y - 0.003, z + 0.038 * k], 0.008 * k, CHR, { n: 6 }); eye(h - d * 0.004, y - 0.003, z, d, 0.047 * k, 0.0095 * k, 0.6, ORA2); towArrow(K, m, x, y, z, d, k); });
    // the strap: inward of the rear eye, clear of the tips
    const e = spot(-1, 0.058 * k, 0.13 * k, 0.085 * k); if (e) at(-1, 0.05, 0.02, 0.15, (x, y, z, d, lo) => { if (Math.abs(z - e[2]) > 0.105 * k) strap(x, y, z, d, 0.075 * k, 0.15 * k, lo); }, e[2] - m.r[2] - (Math.sign(e[2]) || 1) * 0.115 * k);
  }
  function vlecneKljuke(K, n, m, M) {
    const lv = [1, 9, 16].indexOf(n); if (lv >= 0) return hooks(K, lv, m, M);
    const q = seg(K, 10), ma = M && M.def.mounts && M.def.mounts.auspuh;
    // the rear one in from a twin exhaust's tip on its side (between it and the middle: auspuh's mount z less 0.17); one already out past
    // the tip stays (MIŠKA's, on an overrider beside its tips near the middle)
    const r = m.r && ma && DELI.twinExhaust(K.fitted.auspuh) && Math.abs(m.r[2]) <= Math.abs(ma.z) ? [m.r[0], m.r[1], Math.sign(m.r[2]) * Math.min(Math.abs(m.r[2]), Math.abs(ma.z) - 0.17)] : m.r;
    // at a tow point (end: 1 the front, -1 the rear; dir: the way out of the face), in the bumper's part
    const lamp = K.fitted && K.fitted.relijske_luci, podF = lamp && ((m.underPod && DELI.podLamps && DELI.podLamps(lamp)) || (m.behindLamps && DELI.noseLamps && DELI.noseLamps(lamp)));   // (underPod: none in front behind a pod; behindLamps: behind any lamps in front of the nose)
    const lipF = m.behindLip && DELI.frontLip && DELI.frontLip(K.fitted && K.fitted.aero);   // (behindLip: none in front behind the kit's lip)
    const at = (end, fn) => { const p = end > 0 ? (podF || lipF ? null : m.f) : r; if (p) K.part(end > 0 ? m.partF || 'bumperF' : m.partR || 'bumperR', () => fn(p[0], p[1], p[2], end)); };   // (partF, partR: a car without bumpers' parts)
    // a strap: a loop of webbing out of the bumper, folded flat, down from the tow point; its stitching; its plate
    const strap = (x, y, z, d, w, col) => { K.box(x + d * 0.009, y - 0.1, z, 0.012, 0.12, w, 0, col, col);
      K.rect(x + d * 0.0156, y - 0.005, z, w + 0.004, 0.012, WHT, { dir: d > 0 ? 'x' : '-x' }); K.box(x + d * 0.004, y - 0.012, z, 0.012, 0.03, w + 0.02, 0, BLK); };
    // a ring out of the face: its loop standing up (plane 'v'), lying flat out of it ('h') or folded down against the face ('f'); its stem or hinge
    const ring = (x, y, z, d, R, th, col, plane) => { const k = q, pts = [], f = plane === 'f';
      for (let i = 0; i <= k; i++) { const a = i / k * Math.PI * 2, c = Math.cos(a) * R, sn = Math.sin(a) * R;
        pts.push(f ? [x + d * (th + 0.003), y - R + c, z + sn] : plane === 'h' ? [x + d * (R + 0.03 + c), y, z + sn] : [x + d * (R + 0.03 + c), y + sn, z]); }
      K.sweep([[-th, -th], [th, -th], [th, th], [-th, th]], pts, col);
      if (!f) K.cyl([x, y, z], [x + d * 0.032, y, z], th * 1.3, col, { n: 5 }); else K.box(x + d * 0.006, y - 0.012, z, 0.012, 0.03, 0.05, 0, BLK); };
    // a J-hook: a bar out of the face, down and curling back up
    const jhook = (x, y, z, d, col, k) => { k = k || 1; K.sweep([[-0.008, -0.008], [0.008, -0.008], [0.008, 0.008], [-0.008, 0.008]],
      [[0, 0], [0.04, 0], [0.058, -0.018], [0.06, -0.05], [0.045, -0.068], [0.026, -0.058]].map(([u, v]) => [x + d * u * k, y + v * k, z]), col); };
    // a flat hook: a plate out of the face (on its edge, or lying flat: lie), its hole; tri: a triangle
    const plate = (x, y, z, d, l, col, o) => { o = o || {}; const h = o.h || 0.022, ht = h * (m.tube ? 0.9 : 1.6), P = o.tri ? [[x - d * 0.004, y - ht], [x + d * (l + 0.012), y], [x - d * 0.004, y + ht]]
        : [[x - d * 0.004, y - h], [x + d * l, y - h * 0.72], [x + d * (l + 0.012), y], [x + d * l, y + h * 0.72], [x - d * 0.004, y + h]];
      if (o.lie) { K.face(P.map(([px, py]) => [px, y, z + (py - y)]), col); K.face(P.map(([px, py]) => [px, y - 0.006, z + (py - y)]).reverse(), col);
        faceOut(K, Array.from({ length: q }, (_, i) => { const a = i / q * Math.PI * 2; return [x + d * (l - 0.012) + Math.cos(a) * 0.01, y + 0.001, z + Math.sin(a) * 0.01]; }), HOLE, [0, 1, 0]); return; }
      K.endplate(P, z, 0.012, col);
      for (const sd of [-1, 1]) faceOut(K, Array.from({ length: q }, (_, i) => { const a = i / q * Math.PI * 2; return [x + d * (l - 0.012) + Math.cos(a) * 0.01, y + Math.sin(a) * 0.01, z + sd * 0.0065]; }), HOLE, [0, 0, sd]); };
    // the racing rules' arrow: a yellow triangle on the face over the tow point, pointing down; a white sticker behind it (sticker)
    const lampsF = m.underLamps && K.fitted && DELI.noseLamps && DELI.noseLamps(K.fitted.relijske_luci);   // (underLamps: none in front with them)
    const arrow = (x0, y, z, d, sticker) => { if (d > 0 && lampsF) return;
      // (arrowTop [xa, xb]: a nose lower than the arrow over its tow point: the front arrow lying on the nose's top, from xa pointing forward to xb, either side of its ridge)
      if (d > 0 && m.arrowTop) { const [xa, xb] = m.arrowTop, Y = (x, zz, l) => [x, K.topY(x, zz) + l, zz];
        for (const sd of [-1, 1]) { if (sticker) faceOut(K, [Y(xa - 0.012, 0, 0.003), Y(xb + 0.012, 0, 0.003), Y(xb + 0.012, sd * 0.04, 0.003), Y(xa - 0.012, sd * 0.04, 0.003)], WHT, [0, 1, 0]);
          faceOut(K, [Y(xb, 0, 0.005), Y(xa, 0, 0.005), Y(xa, sd * 0.03, 0.005)], YEL, [0, 1, 0]); } return; }
      const x = m.tube ? m.tube[d > 0 ? 0 : 1] : x0; if (x == null) return; if (sticker) K.rect(x + d * 0.002, y + 0.075, z, 0.1, 0.065, WHT, { dir: d > 0 ? 'x' : '-x' });
      faceOut(K, [[x + d * 0.003, y + 0.05, z], [x + d * 0.003, y + 0.1, z - 0.035], [x + d * 0.003, y + 0.1, z + 0.035]], YEL, [d, 0, 0]); };
    const ORA = [0.95, 0.4, 0.06], BLU = [0.12, 0.3, 0.85], ANO = [0.85, 0.12, 0.1];
    switch (n) {
      case 1: at(-1, (x, y, z, d) => strap(x, y, z, d, 0.04, RED)); break;                                                         // vlečni trak: thin, red, the rear
      case 2: at(-1, (x, y, z, d) => strap(x, y, z, d, 0.08, YEL)); break;                                                         // širok: yellow
      case 3: for (const e of [1, -1]) at(e, (x, y, z, d) => strap(x, y, z, d, 0.05, BLU)); break;                               // spredaj in zadaj: blue
      case 4: at(-1, (x, y, z, d) => { strap(x, y, z, d, 0.05, RED); arrow(x, y, z, d, true); }); break;                          // dirkalni trak: the arrow on a sticker
      case 5: for (const e of [1, -1]) at(e, (x, y, z, d) => jhook(x, y, z, d, [0.12, 0.12, 0.13])); break;                      // kljuke za vleko: black J-hooks
      case 6: at(1, (x, y, z, d) => plate(x, y, z, d, 0.09, AL)); break;                                                           // aluminijasta: a long plate out
      case 7: at(1, (x, y, z, d) => plate(x, y - 0.02, z, d, 0.08, AL, { lie: true, h: 0.04 })); break;                           // ploščata: lying flat, low
      case 8: at(1, (x, y, z, d) => plate(x, y, z, d, 0.06, K.strp, { tri: true })); break;                                       // barvna: a triangle in the stripe's colour
      case 9: at(1, (x, y, z, d) => ring(x, y, z, d, 0.024, 0.005, [0.16, 0.16, 0.17], 'f')); break;                              // zložljiva: small, black, folded
      case 10: at(1, (x, y, z, d) => { K.box(x + d * 0.003, y - 0.07, z, 0.006, 0.09, 0.07, 0, ANO); ring(x, y, z, d, 0.032, 0.007, ANO, 'f'); }); break;   // eloksirana: red on a red plate
      case 11: at(1, (x, y, z, d) => { ring(x, y, z, d, 0.03, 0.006, STEEL, 'f'); arrow(x, y, z, d); }); break;                  // nerjaveča: with the arrow
      case 12: at(1, (x, y, z, d) => ring(x, y, z, d, 0.04, 0.007, CHR, 'h')); break;                                             // polirana: unfolded, lying out, chrome
      case 13: at(1, (x, y, z, d) => { ring(x, y, z, d, 0.04, 0.008, ORA); arrow(x, y, z, d); }); break;                          // dirkalna, spredaj: a big orange loop
      case 14: for (const e of [1, -1]) at(e, (x, y, z, d) => { ring(x, y, z, d, 0.034, 0.007, BLU); arrow(x, y, z, d); }); break;   // spredaj in zadaj: blue loops
      case 15: for (const e of [1, -1]) at(e, (x, y, z, d) => { ring(x, y, z, d, 0.036, 0.007, TIB, 'h'); K.exhaust(x + d * 0.03, y, z, 0.014, 0.03, { col: TIG, hole: TIG, n: q, dir: d > 0 ? 1 : -1 }); arrow(x, y, z, d); }); break;   // titanovi: lying out, the heat colours
      case 16: at(1, (x, y, z, d) => { ring(x, y, z, d, 0.04, 0.008, ORA); arrow(x, y, z, d, true); }); at(-1, (x, y, z, d) => { strap(x, y, z, d, 0.06, RED); arrow(x, y, z, d, true); }); break;   // motošport: a loop in front, a strap behind
    }
  }

  // ================================================================ lovilci_blata: the flaps behind the wheels (the rear ones; 11 .. 16 all four)
  // The three on sale grow (docs/deli-stirje.md): 1 a short narrow rubber on a steel strip, behind the rear wheels only; 13 all four, as
  // wide as the wheel's arch and lower; 16 all four, reaching out past the body's side, on brackets and stays, the sills guarded
  // (zF, yF: the front flaps' own place across and heights, none: the rear's z, y; HROŠČ's short wings end low behind the front wheels, high behind the rear)
  // (OWNF: the cars with flaps of their own at all four: there all three stand at all four wheels, the first already a little bigger than the stock ones)
  const OWNF = { pescenjak: 1, zrcalni: 1, kamen: 1, skobec: 1, medved: 1, tur: 1, pterenec: 1, lev: 1, zlatica: 1, zmaj: 1, gams: 1, ris: 1, mrmot: 1 };
  const DEEPF = { orel: 0.05, skobec: 0.02 };   // (the widest flaps' stays and bar shorter where the body round the wheels is deep, m)
  function lovilciBlata(K, n, m, M) {
    const own = !!OWNF[M && M.id], all = n >= 11 || own, P = K.paint, S = K.strp, D = M && M.def.mounts || {}, ma = D.aero && !D.aero.truck ? D.aero : null;
    const sk = DELI.skirts && DELI.skirts(K.fitted.aero) && ma && ma.sill, xF = sk ? Math.max(m.x[0], ma.sill[1] + 0.02) : m.x[0];   // (the front ones ahead of the aero kit's skirts)
    const tipZ = D.auspuh && K.fitted.auspuh ? DELI.exhaustAt(K.fitted.auspuh, D.auspuh, M.id, m.x[1]) + 0.012 : 0, kit = ma && K.fitted.aero;   // (the rear ones out past a fitted exhaust; beside an aero kit's skirts and lips they reach in less)
    // (parts: [front left, front right, rear left, rear right], each flap in a part of its own as the car's stock ones, rubber: no dents)
    const fp = (ax, sd, fn) => m.parts ? K.part(m.parts[ax * 2 + (sd > 0 ? 1 : 0)], fn, { noDent: true }) : fn();
    K.part(m.part || 'body', () => {
      for (const [ax, x] of [[0, xF], [1, m.x[1]]]) { if (ax === 0 && !all) continue;
        for (const sd of [-1, 1]) fp(ax, sd, () => {
          const Z = ax === 0 && m.zF || m.z, Y = ax === 0 && m.yF || m.y, z0 = Z[0], z1 = Z[1], top = Y[0], foot = Y[1], zc = sd * (z0 + z1) / 2, wz = z1 - z0, F = x - 0.006, o = { dir: '-x' };
          // the flap: a slab th thick, its foot at f (the rally ones lower), across wd; a band on its back (v0..v1 up from its foot)
          const flap = (col, th, f, wd) => K.box(x, f, zc, th, top - f, wd || wz, 0, col, col, false);
          const band = (col, v0, v1, f, th) => K.rect(x - (th || 0.008) / 2 - 0.001, f + (v0 + v1) / 2, zc, wz - 0.012, v1 - v0, col, o);
          // a shaped one (made to fit): its top following the arch out, the outer corner cut
          const shaped = (col, f) => { const q = [[top + 0.03, z0], [top, z1], [f + 0.03, z1], [f, z1 - 0.03], [f, z0]].map(([y, z]) => [x, y, sd * z]); K.plate(q, 0.01, col); };
          // (the kart-narrow places of some cars, KOZOROG's 7 cm: at least 18 cm wide, in behind the tyre)
          const zi = Math.min(z0, z1 - 0.18), h = top - foot, out = (v) => z1 + (ax === 0 && sk ? Math.min(v, 0.004) : kit && n < 16 ? Math.min(v, 0.01) : v), inn = (v) => { const a = zi - (kit ? Math.min(v, 0.02) : v); return ax === 1 ? Math.max(a, Math.min(tipZ, z1 - 0.16)) : a; };
          // (cut: a plate a…b wide with its foot at f, the corners cut, c: the widest one's outer corner; over its shoulder, a third down, with an aero kit half, no wider than the stock place: the arch's flares stand there)
          const cut = (col, th, a, b, f, c) => K.plate([[top + 0.02, a], ...(c ? [[top, Math.min(b, z1) - 0.01], [top - (kit ? 0.5 : 0.3) * h, Math.min(b, z1) - 0.01], [top - (kit ? 0.5 : 0.3) * h - 0.05, b]] : [[top, b], [f + 0.062, b]]), [f + (c || 0.012), b], [f, b - (c || 0.012)], [f, a + 0.012], [f + 0.012, a]].map(([y, z]) => [x, y, sd * z]), th, col);
          const strip = (col, a, b, v0, v1, th) => K.rect(x - th / 2 - 0.0015, (v0 + v1) / 2, sd * (a + b) / 2, b - a, v1 - v0, col, o);
          const bracket = () => { for (const k of [0.25, 0.75]) K.box(x + 0.012, top - 0.02, sd * (z0 + wz * k), 0.03, 0.025, 0.012, 0, AL); };
          switch (n) {
            case 1: { const a = own ? zi : z1 - Math.min(0.72 * (z1 - zi), 0.24), b = own ? out(0.022) : z1 - 0.02, f = own ? foot - 0.015 : foot + 0.16 * h;   // gumijasti, črni
              K.box(x, f, sd * (a + b) / 2, 0.01, top - f, b - a, 0, BLK, BLK, false);
              K.box(x - 0.008, f + 0.62 * (top - f), sd * (a + b) / 2, 0.01, 0.02, b - a + 0.005, 0, AL); break; }
            case 2: flap(BLK, 0.008, foot); band(AL, 0.05, 0.07, foot); break;                             // lovilci blata
            case 3: flap(BLK, 0.008, foot); for (const [v0, v1] of [[0.005, 0.017], [top - foot - 0.017, top - foot - 0.005]]) band(RED, v0, v1, foot);
              for (const e of [-1, 1]) K.rect(F - 0.0005, (top + foot) / 2, zc + e * sd * (wz / 2 - 0.009), 0.012, top - foot - 0.01, RED, o); break;   // z robom
            case 4: flap(BLK, 0.008, foot, wz + 0.05); for (const v of [0.04, 0.09, 0.14]) band([0.09, 0.09, 0.1], v, v + 0.012, foot); break;   // široki, ribbed
            case 5: flap(BLK, 0.008, foot - 0.03); band(WHT, 0.02, 0.07, foot - 0.03); break;             // relijski
            case 6: flap(S, 0.008, foot - 0.03); band(WHT, 0.02, 0.06, foot - 0.03); break;               // barvni: the stripe's colour
            case 7: flap([0.18, 0.18, 0.19], 0.018, foot - 0.03); band(WHT, 0.0, 0.025, foot - 0.03, 0.018); K.box(x, top - 0.03, zc, 0.03, 0.03, wz + 0.01, 0, BLK); break;   // debeli
            case 8: flap(WHT, 0.008, foot - 0.03); if (ax === 1) K.number(F - 0.001, (top + foot - 0.03) / 2 + 0.01, zc, 0.11, { dir: '-x', bg: WHT, w: wz - 0.03 }); break;   // s številko
            case 9: shaped(BLK, foot); break;                                                              // za ta avto
            case 10: shaped(P, foot); break;                                                               // za ta avto, barvni
            case 11: shaped(BLK, foot); break;                                                             // za vsa kolesa
            case 12: shaped(BLK, foot); bracket(); break;                                                  // z nosilci
            case 13: { const f = foot - (own ? 0.027 : 0.02), a = inn(own ? 0.02 : 0), b = out(own ? 0.045 : 0.004); cut(BLK, 0.006, a, b, f);   // dirkalni, 4 mm
              strip(WHT, a + 0.004, b - 0.004, f + 0.03, f + 0.085, 0.006); strip(RED, a + 0.004, b - 0.004, f + 0.1, f + 0.12, 0.006);
              K.box(x - 0.01, foot + 0.66 * h, sd * (a + b) / 2, 0.014, 0.025, b - a - 0.014, 0, AL); break; }
            case 14: flap([0.75, 0.08, 0.06], 0.01, foot - 0.035); band(WHT, 0.02, 0.05, foot - 0.035, 0.01); break;   // poliuretan
            case 15: flap(BLK, 0.008, foot - 0.035); band(WHT, 0.02, 0.06, foot - 0.035); bracket(); break;   // s ščitniki (the sills' guards below)
            case 16: { const f = foot - 0.035, a = inn(0.05), b = out(0.07), q = DEEPF[M && M.id] || 0; cut(S, 0.012, a, b, f, 0.03);   // tovarniški relijski
              strip(WHT, a + 0.006, b - 0.004, f + 0.04, f + 0.115, 0.012); strip(P, a + 0.006, b - 0.004, f + 0.13, f + 0.155, 0.012);
              const bz = Math.min(b, z1); K.box(x - 0.0105, foot + 0.72 * h, sd * (a + bz + 2 * q) / 2, 0.009, 0.035, bz - a - 0.024 - 2 * q, 0, AL);
              if (ax === 1) for (const k of [0.2, 0.8]) K.bar([x - 0.01, f + 0.17, sd * (a + (b - a) * k)], [x - (kit ? 0.02 : 0.045), top + 0.01 - q, sd * (a + (b - 0.08 - a) * k)], 0.007, AL, { n: 4 });
              break; }
          }
        });
      }
      if (n >= 15 && m.sill && !(ma && ma.sill && DELI.skirts && DELI.skirts(K.fitted.aero))) for (const sd of [-1, 1]) { const [xa, xb, y, z] = m.sill;   // (the sills' guards: a black plate along each, between the flaps)
        K.box((xa + xb) / 2, y, sd * z, xb - xa, 0.07, 0.012, 0, n === 16 ? [0.12, 0.12, 0.13] : BLK); }
    });
  }

  DELI.add('zadnje_luci', zadnjeLuci);
  DELI.add('auspuh', auspuh);
  DELI.add('prtljaznik', prtljaznik);
  DELI.add('vlecne_kljuke', vlecneKljuke);
  DELI.add('lovilci_blata', lovilciBlata);
})();
