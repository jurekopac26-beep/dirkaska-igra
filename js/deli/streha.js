/* Deli iz garaže, sklop 2 · streha: streha, stresna_zajemalka, antena, zaluzije. Each element registers its 16 options with DELI.add(id,
   build(K, n, m, M)) (js/deli.js; the contract: docs/deli.md). Loaded after js/deli.js, before the cars.
     streha             m: { x0, x1 (the roof from the spoiler's leading edge to the windscreen's top, look units), xf (the front edge of a
                        window over the front seats), xr (the rear bench's middle), part (the roof's: 'body'), back (the roof's rear end on a short
                        roof, JASTREB's: no window past it, the panoramic band back to it; a fin fitted on the roof's rear, antena 3, 5-16: the
                        windows end ahead of it), wr (the flat roof's half width where it is narrower than the loft's top, the canopy's glass
                        beside it: ŠKORPIJON's carbon roof; the band to it, the panes narrowed with it) }: a sunroof, from a small round pane to the whole roof in glass (the stock: none)
     stresna_zajemalka  m: { x (the mouth, at the roof's front), z, part (the roof's: 'body'), back (the roof's rear end: the scoops no longer than
                        to it, nor than to a fin fitted on the roof's rear; JASTREB's short roof, its fastback's glass behind), wr (as the sunroof's:
                        the scoops no wider than the flat roof, a pair drawn in onto it) }: a scoop on the roof, its mouth forward (the stock: none)
     antena             m: { x, z (the rod's foot: the stock aerial's), fin: [x, z] (a shark fin's rear end), finW: x (the rear ones' x with a wing fitted, ahead of its blade: VRAN's), front: [x, z] (a stub at
                        the roof's front), whip: x (the racing whip's foot mid-roof, -0.6: its 0.6 m raked back over the roof, ahead of a wing), y (the roof's
                        height they stand on instead of the main loft's top: an open car's roof panel over its cage, PEŠČENJAK's),
                        side: true (the fins, 3 and 5-16, stand beside the start number, fin's z the lane's middle: with the wing 16 they
                        aren't moved to the side once more), lane: true (with side, on a short roof: the lane is clear of the windows too: the
                        sunroof and the scoop as long as without a fin, but no wider than to it: GOLJAT, GOZDAR) } in the aerial's part
     zaluzije           m: { x0, y0, x1, y1 (the rear window's foot and top, middle), w (its half width) } in the tailgate's part:
                        slats over the glass (the stock: none; the rear wiper goes with them: the car's around) */
(function () {
  'use strict';
  if (typeof DELI === 'undefined') return;
  const CF = [0.075, 0.078, 0.085], CF2 = [0.11, 0.115, 0.125], CFG = [0.15, 0.155, 0.17], CFM = [0.085, 0.087, 0.092];   // (carbon's two shades; gloss, matt)
  const RF = [0.098, 0.101, 0.11], RFG = [0.128, 0.132, 0.145], RFM = [0.093, 0.095, 0.1];   // (a roof's carbon: big cells, so the shades closer)
  const BLK = [0.035, 0.035, 0.04], MAT = [0.06, 0.06, 0.065], WHT = [0.9, 0.9, 0.88], WHP = [0.95, 0.95, 0.94], AL = [0.74, 0.76, 0.8], GM = [0.42, 0.43, 0.46],
    DK = [0.02, 0.02, 0.025], ANO = [0.24, 0.26, 0.32], RED = [0.85, 0.12, 0.08], WRAP = [0.95, 0.7, 0.07], LAK = [0.93, 0.62, 0.05];   // (the colour wrap and paint: yellow, till the garage picks it)
  const lerp = (a, b, t) => a + (b - a) * t;
  // the main loft's sections (look.body.secs rows: x, w, yb, ybelt, wt, yt, cr, kind): field i at x
  const prop = (K, x, i) => { const S = K.body.secs, L = S.length - 1; if (x <= S[0][0]) return S[0][i]; if (x >= S[L][0]) return S[L][i];
    for (let k = 0; k < L; k++) if (x <= S[k + 1][0]) return lerp(S[k][i], S[k + 1][i], (x - S[k][0]) / ((S[k + 1][0] - S[k][0]) || 1)); return S[L][i]; };
  // a flat polygon facing out (its winding turned to the side out points to)
  const face = (K, pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(nn[0] * out[0] + nn[1] * out[1] + nn[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
  const weave = (a, b) => (i, j) => (i + j) % 2 ? a : b;   // (carbon: its cells in two shades, the weave catching the light)

  // ================================================================ streha: a sunroof (the user's: windows of every shape and size, not a
  // roof finish), from a small round pane to the whole roof in glass
  const GL = [0.12, 0.15, 0.19], GT = [0.05, 0.055, 0.065], GH = [0.28, 0.34, 0.42], RUB = [0.03, 0.03, 0.033], HOLE = [0.015, 0.015, 0.018];   // (glass, tinted, its sky glint; the seal; an open one's hole)
  // antena option n's front end on the roof (its fins, rods and pucks from the mount's fin: [x, z], as antena below draws them: keep in step;
  // null: none there, the rods elsewhere); with mounts' back (a short roof) the sunroof and the scoop end ahead of it
  const FIN = { 2: 0.15, 3: 0.07, 5: 0.26, 6: 0.15, 7: 0.15, 8: 0.2, 9: 0.18, 10: 0.26, 11: 0.3, 12: 0.175, 13: 0.405, 14: 0.405, 15: 0.2, 16: 0.37 };
  // (on a short roof with a window and a scoop on it, mounts' back, the aerial's foot is the shorter: room for them all)
  const FINS = { 2: 0.12, 5: 0.19, 16: 0.2 };
  const finLen = (n, m, M) => { const s = M && M.def.mounts && (M.def.mounts.streha || M.def.mounts.stresna_zajemalka), r = M && M.def.mounts && M.def.mounts.relijske_luci;
    return FINS[n] && (s && s.back != null && (s.x1 != null ? s.x1 : s.x) - m.fin[0] < 0.95 || r && r.roof && r.roof[0] - m.fin[0] < 0.5) ? FINS[n] : FIN[n]; };
  DELI.finFront = (n, m, M) => FIN[n] != null && m && m.fin ? m.fin[0] + finLen(n, m, M) : null;
  // (lane: a fin beside the windows: the roof to it as a narrow one, wr; 7 cm: the widest fin's half width and a gap)
  const laneOf = (K, m, M) => { const am = M && M.def.mounts && M.def.mounts.antena; return am && am.lane && FIN[K.fitted.antena] != null ? Object.assign({}, m, { wr: Math.min(m.wr || 9, Math.abs(am.fin[1]) - 0.07) }) : m; };
  const roofBack = (K, m, M) => { if (m.back == null) return -9; const am = M && M.def.mounts && M.def.mounts.antena, f = am && !am.lane && K.fitted.antena ? DELI.finFront(K.fitted.antena, am, M) : null;
    return f != null ? Math.max(m.back, f + 0.03) : m.back; };
  function streha(K, n, m, M) { m = laneOf(K, m, M);
    const k = (n - 1) % 4, cat = (n - 1) >> 2;   // (fixed glass, tilting, sliding, panoramic; four options each)
    const XB = roofBack(K, m, M);   // (back: no window past it; -9: none such)
    const sc = !!K.fitted.stresna_zajemalka;   // (a scoop over it: the window shut (not tilted, not slid back), its deflector off)
    const knots = K.body.secs.map(r => r[0]);
    const q = m.wr ? Math.min(1, m.wr / 0.56) : 1, RW = (x) => m.wr ? Math.min(m.wr, prop(K, x, 4)) : prop(K, x, 4);   // (wr: a narrow flat roof, the panes across it narrowed)
    // a sheet over the roof from xb (rear) to xa (front), across z0 .. z1, lift(t) over the paint (t 0 at the front, 1 at the rear): its
    // cells bend where the roof does (a section, the crown's knee), so it lies on it
    const sheet = (xa, xb, z0, z1, lift, col) => { const L = typeof lift === 'number' ? () => lift : lift;
      const X = [xa].concat(knots.filter(x => x < xa - 0.01 && x > xb + 0.01).reverse(), [xb]);
      const Z = (x) => { const kn = 0.38 * prop(K, x, 4), a = typeof z0 === 'function' ? z0(x) : z0, b = typeof z1 === 'function' ? z1(x) : z1; return [a].concat([-kn, kn].filter(z => z > a + 0.01 && z < b - 0.01), [b]); };
      const P = X.map(x => Z(x).map(z => [x, K.topY(x, z) + L((xa - x) / (xa - xb)), z]));
      for (let i = 0; i < X.length - 1; i++) { const A = P[i], B = P[i + 1]; if (A.length !== B.length) { face(K, A.concat(B.slice().reverse()), col, [0, 1, 0]); continue; }
        for (let j = 0; j < A.length - 1; j++) face(K, [A[j], B[j], B[j + 1], A[j + 1]], col, [0, 1, 0]); }
      return P; };
    // a pane: its seal round it, the glass, a glint across it; tilt: its rear edge raised (the sides closed, dark); dark: tinted
    const pane = (xm, zm, len, half, o) => { o = o || {}; zm *= q; half *= q; if (xm - len / 2 < XB) { const a = xm + len / 2; len = a - XB; xm = (a + XB) / 2; if (len < 0.06) return; }
      const xa = xm + len / 2, xb = xm - len / 2, up = sc ? 0 : o.tilt || 0, b0 = o.lift || 0.004, lf = (t) => b0 + up * t, g = o.dark ? GT : GL;
      sheet(xa + 0.016, xb - 0.016, zm - half - 0.016, zm + half + 0.016, b0 - 0.002, o.frame || RUB);
      sheet(xa, xb, zm - half, zm + half, lf, g);
      sheet(xa - len * 0.18, xa - len * 0.3, zm - half * 0.8, zm + half * 0.8, (t) => lf(0.18 + t * 0.12) + 0.0008, o.dark ? [0.14, 0.16, 0.2] : GH);   // (the glint)
      if (up) for (const sd of [-1, 1]) { const z = zm + sd * half, y = (x) => K.topY(x, z);
        face(K, [[xa, y(xa) + 0.004, z], [xb, y(xb) + 0.004 + up, z], [xb, y(xb) + 0.002, z]], RUB, [0, 0, sd]);
        face(K, [[xb, y(xb) + 0.002, zm - half], [xb, y(xb) + 0.002, zm + half], [xb, y(xb) + 0.004 + up, zm + half], [xb, y(xb) + 0.004 + up, zm - half]], HOLE, [-1, 0, 0]); } };
    // a band of glass across the whole roof from xa back to xb, out to its edges as the roof narrows (the user's: the window in the car's
    // own shape, edge to edge; the edge beads frame it)
    const band = (xa, xb, o) => { o = o || {}; xb = Math.max(xb, XB); if (xa - xb < 0.06) return; const in0 = 0.03, side = (d) => [(x) => d - RW(x), (x) => RW(x) - d], L = xa - xb;
      sheet(xa + 0.014, xb - 0.014, ...side(in0 - 0.012), 0.002, o.frame || RUB);
      sheet(xa, xb, ...side(in0), 0.004, o.dark ? GT : GL);
      sheet(xa - L * 0.14, xa - L * 0.22, ...side(in0 + 0.07), 0.0048, o.dark ? [0.14, 0.16, 0.2] : GH); };   // (the glint)
    // sliding: the hole in front, the glass slid back over the roof on its rails
    const KR = K.fitted.krilo && M && M.def.mounts && M.def.mounts.krilo;   // (a lorry's big wing: its feet reach further forward)
    const slide = (xm, zm, len, half, dark) => { if (sc) return pane(xm, zm, len, half, { dark }); zm *= q; half *= q; if (xm - len / 2 < XB) { const a = xm + len / 2; len = a - XB; xm = (a + XB) / 2; if (len < 0.06) return; }
      const xa = xm + len / 2, xb = xm - len / 2, back = Math.max(0, Math.min(len * 0.62, xb - (m.back != null && !K.fitted.krilo ? XB : Math.max(XB, m.x0 + 0.03, KR && KR.s ? KR.front + 0.24 : -9))));   // (slid back no further than the roof: JASTREB's short one)
      sheet(xa + 0.016, xb - 0.016, zm - half - 0.016, zm + half + 0.016, 0.002, RUB);
      sheet(xa, xb, zm - half, zm + half, 0.004, HOLE);
      pane(xm - back, zm / q, len, half / q, { dark, lift: 0.02 });
      for (const sd of [-1, 1]) { const z = zm + sd * (half + 0.008), y = (x) => K.topY(x, z); face(K, [[xa, y(xa) + 0.003, z], [xb - back, y(xb - back) + 0.003, z], [xb - back, y(xb - back) + 0.022, z], [xa - back, y(xa - back) + 0.022, z]], RUB, [0, 0, sd]); } };
    // a flat bar lying on the roof from xa back to xb between z0 and z1, h tall: its top and the walls round it
    const bar = (xa, xb, z0, z1, h, col, wc) => { const P = sheet(xa, xb, z0, z1, h, col), low = (p) => [p[0], p[1] - h - 0.003, p[2]], w = (a, b, out) => face(K, [a, b, low(b), low(a)], wc, out), e = P.length - 1;
      for (let i = 0; i < e; i++) { w(P[i][0], P[i + 1][0], [0, 0, -1]); w(P[i][P[i].length - 1], P[i + 1][P[i + 1].length - 1], [0, 0, 1]); }
      for (const [r, d] of [[P[0], 1], [P[e], -1]]) for (let j = 0; j < r.length - 1; j++) w(r[j], r[j + 1], [d, 0, 0]); };
    const LR = [9, 11, 12, 16].includes(K.fitted.relijske_luci) && M && M.def.mounts && M.def.mounts.relijske_luci, F = LR && LR.roof ? Math.min(m.xf, LR.roof[0] - 0.12) : m.xf, at = (len) => F - len / 2, X0 = m.x0, X1 = m.x1;   // (a window's front edge over the front seats: its middle at(len); the roof from the spoiler's leading edge to the windscreen's top)
    K.part(m.part || 'body', () => { switch (n) {   // (in the roof's part: the body's, never a door's, where a door's region reaches over the roof's edge)
      case 1: band(F, F - 0.2); break;
      case 2: band(F, F - 0.36); break;
      case 3: band(F, F - 0.6); break;
      case 4: band(F, F - 0.32); band(m.xr + 0.16, m.xr - 0.16); break;   // (over the front seats and over the rear bench)
      case 5: { const g = M && M.id === 'ris' ? 1.45 : 1; pane(at(0.36 * g), 0, 0.36 * g, 0.19 * g, { tilt: 0.045 * g, frame: AL }); } break;   // (one small square, tilted, in a metal frame)
      case 6: pane(at(0.38), 0, 0.38, 0.22, { tilt: 0.035 }); if (!sc) { const xa = F + 0.02, y = (z) => K.topY(xa, z);   // (the wind deflector: a black lip ahead of it)
        const d = 0.25 * q; face(K, [[xa, y(-d) + 0.002, -d], [xa, y(d) + 0.002, d], [xa + 0.012, y(d) + 0.03, d], [xa + 0.012, y(-d) + 0.03, -d]], RUB, [1, 0.3, 0]); } break;
      case 7: pane(at(0.38), 0, 0.38, 0.22, { tilt: 0.035, dark: true }); break;
      case 8: pane(at(0.5), 0, 0.5, 0.32, { tilt: 0.045 }); break;
      case 9: slide(at(0.36), 0, 0.36, 0.2); break;
      case 10: slide(at(0.46), 0, 0.46, 0.3); break;
      case 11: { const l = m.back != null ? Math.max(0.18, Math.min(0.42, (F - XB) * 0.48)) : 0.42; for (const z of [-0.255, 0.255]) slide(at(l), z, l, 0.2); } break;   // (two big ones side by side, slid open)
      case 12: slide(at(0.42), 0, 0.42, 0.26, true); break;
      case 13: case 14: band(X1 - 0.03, m.back != null ? XB : X0 + 0.42, { dark: n === 14 }); break;
      case 15: pane((X1 - 0.02 + X0 + 0.06) / 2, 0, X1 - 0.02 - (X0 + 0.06), 0.53); break;
      case 16: { const xa = X1 - 0.03, xb = Math.max(m.back != null && !K.fitted.krilo ? -9 : X0 + 0.12, XB + 0.01), L = xa - xb; if (L < 0.12) break;   // (the whole roof of glass in a raised carbon frame: wide sides, bows across, a deflector on its front edge)
        const h = 0.018, E = (x) => Math.min(0.57, RW(x) - 0.015), s = Math.min(0.075, L * 0.12), t = Math.min(0.07, L * 0.12), In = (d) => [(x) => d - E(x), (x) => E(x) - d], bows = L > 0.9 ? 2 : 1;
        sheet(xa - 0.01, xb + 0.01, ...In(0.02), 0.006, GL);
        for (let i = 0; i <= bows; i++) { const p = xa - t - (L - 2 * t) * (i + 0.18) / (bows + 1); sheet(p, p - 0.05, ...In(s + 0.03), 0.0068, GH); }   // (a glint on each pane)
        bar(xa, xa - t, ...In(0), h, CF, RF); bar(xb + t, xb, ...In(0), h, CF, RF);
        for (const sd of [-1, 1]) bar(xa - t, xb + t, (x) => sd > 0 ? E(x) - s : -E(x), (x) => sd > 0 ? E(x) : s - E(x), h, RF, CF);
        for (let i = 1; i <= bows; i++) { const p = xa - L * i / (bows + 1); bar(p + 0.03, p - 0.03, ...In(s), h, CF, RF); }
        if (!sc && ![9, 11, 12, 16].includes(K.fitted.relijske_luci)) { const d = Math.min(0.46, E(xa) - 0.06), y = K.topY(xa, 0), yd = K.topY(xa, d), f = 0.055;   // (the wind deflector)
          face(K, [[xa - 0.012, yd + h - 0.002, -d], [xa - 0.012, y + h - 0.002, 0], [xa - 0.012, yd + h - 0.002, d], [xa - 0.045, yd + h + f * 0.7, d * 0.94], [xa - 0.045, y + h + f, 0], [xa - 0.045, yd + h + f * 0.7, -d * 0.94]], CF, [1, 0, 0]);
          face(K, [[xa - 0.014, yd + h - 0.002, -d], [xa - 0.014, y + h - 0.002, 0], [xa - 0.014, yd + h - 0.002, d], [xa - 0.047, yd + h + f * 0.7, d * 0.94], [xa - 0.047, y + h + f, 0], [xa - 0.047, yd + h + f * 0.7, -d * 0.94]], RF, [-1, 0, 0]); }
        break; }
    } });
  }

  // ================================================================ stresna_zajemalka: scoops on the roof's front, their mouths forward
  // (the user's: sixteen that differ, with one, two or three inlets)
  const SPINE = { orel: { back: -1.12, edge: -0.71, w: 0.28, 2: 2.8, 11: 1.9 }, ris: { w2: 0.125, 2: 1.84, 11: 1.5 } };   // (its own duct down the spine over the rear window: the kit's as long; back: their end, n: the length's factor)
  function zajemalka(K, n, m, M) { m = laneOf(K, m, M);
    const P = K.paint, W = (k, e) => (k + e) % 2 ? CF : CF2;
    const rl = [9, 11, 12, 16].includes(K.fitted.relijske_luci) && M && M.def.mounts && M.def.mounts.relijske_luci, MX = rl && rl.roof ? Math.min(m.x, rl.roof[0] - 0.12) : m.x;   // (a light bar or a pod of lamps on the roof's front edge: the mouth behind its feet)
    const am = M && M.def.mounts && M.def.mounts.antena, fx = K.fitted.antena && am && !am.lane && am.fin && Math.abs(am.fin[1]) < 0.3 ? DELI.finFront(K.fitted.antena, am, M) : null;
    const sp = SPINE[M && M.id] || {}, kr = K.fitted.krilo === 16 && M && M.def.mounts && M.def.mounts.krilo;
    const LB = Math.min(kr && kr.front == null && kr.x + 0.64 < MX - 0.3 ? MX - kr.x - 0.65 : 9, sp.back ? MX - sp.back : m.back != null ? MX - roofBack(K, m, M) : fx != null && fx < MX - 0.3 ? MX - fx - 0.03 : 9);   // (back: the room on the roof behind the mouth, a fin's ahead of it; a longer scoop shortened to it)
    const wm = m.wr ? m.wr - 0.025 : 9, k = sp[n] || 1, rk = rl ? 0 : 1;   // (the narrow roof's room; behind the lamps the mouth stands upright)
    // one scoop: its mouth at x0 (default the mount's), len back, h tall, w its half width; t / hh / ww its rings back (fractions);
    // rake: the mouth's top forward of its foot (m per m up); col its shell, cap its mouth; mesh, flap in the mouth; split: the mouth
    // parted into that many inlets by thin walls
    const scoop = (o) => { if (o.len > LB) o = Object.assign({}, o, { len: LB });
      if (m.wr) { const w = Math.min(o.w, m.wr - 0.025), z = Math.sign(o.z || 0) * Math.min(Math.abs(o.z || 0), m.wr - 0.025 - w); o = Object.assign({}, o, { w, z }); }   // (wr: a narrow flat roof, the scoop on it)
      const z0 = o.z || 0, x0 = o.x0 != null ? o.x0 : MX, T0 = o.t || [0, 0.14, 0.5, 1], te = sp.edge ? (x0 - sp.edge) / o.len : 0;
      const fine = (a) => sp.back ? a.flatMap((v, i) => { if (i < 2) return [v]; const u = [(T0[i - 1] + T0[i]) / 2, T0[i]]; if (te > T0[i - 1] && te < T0[i]) u.unshift(te); return u.sort((p, q) => p - q).map((t) => a[i - 1] + (v - a[i - 1]) * (t - T0[i - 1]) / (T0[i] - T0[i - 1])); }) : a;   // (down the spine more rings, one at the roof's edge: they follow the round glass)
      const T = fine(T0), H = fine(o.hh || [1, 1, 0.82, 0.1]), Wd = fine(o.ww || [1, 1, 0.94, 0.8]);
      const ring = (t, i) => { const x = x0 - t * o.len, y = K.topY(x, z0), h = o.h * H[i], w = o.w * Wd[i], cw = Math.min(0.045, w * 0.32), f = i === 0 ? (o.rake || 0) : 0;
        const yf = sp.back && x < MX - 0.04 ? y + 0.012 : y - 0.012;   // (over the glass just clear of it)
        return [[x, yf, z0 - w], [x + f * h * 0.72, y + h * 0.72, z0 - w + 0.012], [x + f * h, y + h, z0 - w + cw], [x + f * h, y + h, z0 + w - cw], [x + f * h * 0.72, y + h * 0.72, z0 + w - 0.012], [x, yf, z0 + w]]; };
      K.skin(T.map(ring), o.col, o.cap || BLK, o.col === W ? CF : o.col);
      const y = K.topY(x0, z0), f = o.rake || 0, wc = o.col === W ? [0.3, 0.31, 0.34] : o.col === MAT || o.col === BLK ? [0.26, 0.26, 0.28] : o.col;   // (the walls lighter than the dark mouth)
      if (o.mesh) K.grille(x0 + f * o.h * 0.5 + 0.003, y + o.h * 0.48, z0, o.w * 1.7, o.h * 0.62, { slats: 3, col: DK, slatCol: [0.3, 0.3, 0.32] });
      if (o.flap) face(K, [[x0 - 0.004, y + o.h * 0.86, z0 - o.w * 0.8], [x0 - 0.004, y + o.h * 0.86, z0 + o.w * 0.8], [x0 + 0.03, y + o.h * 0.36, z0 + o.w * 0.8], [x0 + 0.03, y + o.h * 0.36, z0 - o.w * 0.8]], o.flap, [1, 0.6, 0]);
      for (let i = 1; i < (o.split || 1); i++) { const z = z0 - o.w * 0.9 + 1.8 * o.w * i / o.split;   // (the walls between the inlets)
        face(K, [[x0 + 0.004, y - 0.004, z], [x0 + 0.004 + f * o.h, y + o.h - 0.004, z], [x0 - 0.06, y + o.h - 0.004, z], [x0 - 0.06, y - 0.004, z]], wc, [0, 0, 1]);
        face(K, [[x0 + 0.004, y - 0.004, z + 0.012], [x0 + 0.004 + f * o.h, y + o.h - 0.004, z + 0.012], [x0 - 0.06, y + o.h - 0.004, z + 0.012], [x0 - 0.06, y - 0.004, z + 0.012]], wc, [0, 0, -1]);
        face(K, [[x0 + 0.005, y - 0.004, z], [x0 + 0.005, y - 0.004, z + 0.012], [x0 + 0.005 + f * o.h, y + o.h - 0.004, z + 0.012], [x0 + 0.005 + f * o.h, y + o.h - 0.004, z]], wc, [1, 0, 0]); } };
    const LONG = { t: [0, 0.07, 0.3, 0.6, 1], hh: [1, 1, 0.8, 0.42, 0.02], ww: [1, 1, 1.02, 0.92, 0.6] };   // (sculpted: a long fairing into the roof)
    K.part(m.part || 'body', () => { switch (n) {   // (the roof's part, as the sunroof's)
      case 1: scoop({ len: 0.34, h: 0.03, w: 0.17, col: MAT, cap: DK, ww: [1, 1, 0.9, 0.75] }); break;                                       // (stick-on: a low black wedge)
      case 2: { const w = Math.min(sp.w2 || 0.105, wm / 2 - 0.012); for (const sd of [-1, 1]) scoop({ z: sd * (w + 0.03), len: 0.36 * k, h: 0.06, w, col: P, cap: DK }); } break;   // (two small ones side by side, body colour)
      case 3: scoop({ len: 0.42, h: 0.04, w: 0.1, col: W, cap: DK, t: [0, 0.12, 0.55, 1], hh: [1, 1, 0.75, 0.15], ww: [1, 1, 0.7, 0.18] }); break;   // (a carbon-look teardrop)
      case 4: scoop({ len: 0.3, h: 0.032, w: 0.22, col: MAT, cap: DK, mesh: true, split: 3 }); break;                                         // (three slots behind a mesh)
      case 5: scoop({ len: 0.38, h: 0.055, w: 0.15, col: P }); break;                                                                         // (the classic one)
      case 6: scoop({ len: 0.32, h: 0.1, w: 0.085, col: BLK, rake: 0.45, t: [0, 0.2, 0.55, 1], hh: [1, 1, 0.8, 0.3], ww: [1, 1, 0.95, 0.85] }); break;   // (a rally snorkel: tall, narrow, raked)
      case 7: scoop({ len: 0.42, h: 0.07, w: 0.19, col: P, rake: 0.3, flap: K.shade(P, 0.7) }); break;                                        // (its flap open in the mouth)
      case 8: scoop({ len: 0.44, h: 0.065, w: 0.2, col: P, rake: 0.35, mesh: true, split: 2 }); break;                                        // (a twin mouth behind a mesh)
      case 9: scoop({ len: 0.5, h: 0.035, w: 0.23, col: W, rake: 0.7, ww: [1, 1, 0.85, 0.5] }); break;                                       // (low and wide, its lip sharp)
      case 10: scoop({ len: 0.4, h: 0.075, w: 0.14, col: W, rake: 0.4, split: 2 }); break;                                                    // (tall, its mouth split)
      case 11: scoop({ len: 0.58 * k, h: 0.115, w: Math.min(0.22, wm * 0.76), col: W, rake: 0.4 * rk, split: 2, t: [0, 0.16, 0.5, 0.8, 1], hh: [1, 1, 0.8, 0.42, 0.06], ww: [1, 1, 0.94, 0.8, 0.62] }); break;   // (one tall raked box, its mouth parted in two)
      case 12: scoop({ len: 0.46, h: 0.05, w: 0.27, col: W, rake: 0.5, split: 3, ww: [1, 1, 0.9, 0.6] }); break;                              // (three inlets)
      case 13: scoop({ len: 0.55, h: 0.12, w: 0.17, col: P, rake: 0.2, t: [0, 0.12, 0.45, 0.8, 1], hh: [1, 1, 0.85, 0.45, 0.06], ww: [1, 1, 0.95, 0.85, 0.75] });
        { const xe = MX - 0.05 - 0.4 * Math.min(1, LB / 0.55); for (const sd of [-1, 1]) K.endplate([[MX - 0.05, K.topY(MX, 0) + 0.12], [xe, K.topY(MX, 0) + 0.03], [xe, K.topY(MX, 0) - 0.004], [MX - 0.05, K.topY(MX, 0) - 0.004]], sd * 0.175, 0.008, P); } break;   // (big, for the engine; fins along its sides)
      case 14: scoop(Object.assign({ len: 0.95, h: 0.07, w: 0.21, col: P, rake: 0.25 }, LONG)); break;
      case 15: scoop(Object.assign({ len: 0.95, h: 0.07, w: 0.24, col: P, rake: 0.25, mesh: true, split: 2 }, LONG)); break;
      case 16: scoop(Object.assign({ len: 1.08, h: 0.085, w: Math.min(sp.w || 0.37, wm), col: W, rake: 0.3 * rk, split: 3 }, LONG));   // (sculpted into the roof: a wide low body, over its middle inlet a tall hump of its own)
        scoop({ x0: MX - 0.03, len: Math.min(1, LB - 0.04), h: 0.17, w: Math.min(0.15, wm * 0.5), col: W, rake: 0.15 * rk, t: [0, 0.07, 0.3, 0.6, 1], hh: [1, 1, 0.86, 0.55, 0.03], ww: [1, 1, 0.96, 0.8, 0.35] }); break;
    } });
  }

  // ================================================================ antena: rods, fins, a puck, a whip (the user's: sixteen that differ in
  // shape, length, place and colour)
  // The three the garage sells beside the stock one stand on the same spot, each clearly bigger: 2 a stubby rubber whip on its teardrop
  // foot, 5 a big shark fin, 16 the rally car's team radio (a carbon rail, the GPS puck on its nose, two tall whips on their springs).
  function antena(K, n, m, M) {
    const P = K.paint, W = (k, e) => (k + e) % 2 ? CF : CF2, TY = (x, z) => m.y != null ? m.y : K.topY(x, z);   // (y: the roof's height instead of the main loft's top: an open car's roof panel)
    // a rod from its foot at (x, z), len long, raked back a degrees, r thick (r2 at its tip); base: its foot's colour; tip: a ball on it
    const rod = (x, z, len, a, r, r2, col, base, tip) => { const y = TY(x, z), ca = Math.cos(a * Math.PI / 180), sa = Math.sin(a * Math.PI / 180);
      K.cyl([x, y - 0.004, z], [x, y + 0.02, z], 0.018, base, { n: 8, r2: 0.012, capA: null, capB: base });
      const b = [x - sa * len, y + 0.02 + ca * len, z]; K.bar([x, y + 0.02, z], b, r, col, { n: K.hi ? 6 : 4, r2 });
      if (tip) K.cyl([b[0] + sa * 0.008, b[1] - ca * 0.008, z], [b[0] - sa * 0.012, b[1] + ca * 0.012, z], 0.007, tip, { n: 6, capB: tip }); };
    // a shark fin, its rear end at (xr, z): len long, h tall, w its half width; rings from the nose back, its rear face raked; sharp: a
    // blade (a thin ridge)
    const fin = (xr, z, len, h, w, col, o) => { o = o || {}; const T = [0, 0.25, 0.55, 0.82, 1], H = [0.06, 0.48, 0.83, 1, 0.82], Wd = [0.25, 0.75, 1, 0.92, 0.7], ridge = o.sharp ? 0.05 : 0.22;
      const rings = T.map((t, i) => { const x = xr + (1 - t) * len, y = TY(x, z) - 0.003, hh = h * H[i], ww = w * Wd[i], back = i === T.length - 1 ? 0.35 * hh : 0;
        return [[x, y, z - ww], [x + back * 0.4, y + hh * 0.62, z - ww * 0.82], [x + back, y + hh, z - ww * ridge], [x + back, y + hh, z + ww * ridge], [x + back * 0.4, y + hh * 0.62, z + ww * 0.82], [x, y, z + ww]]; });
      K.skin(rings, col, col === W ? CF : col, col === W ? CF : o.cap || col);
      if (o.base) { const x0 = xr - 0.01, x1 = xr + len + 0.012, y = (x) => TY(x, z) + 0.002;   // (a pad under it)
        face(K, [[x0, y(x0), z - w - 0.008], [x1, y(x1), z - w * 0.3], [x1, y(x1), z + w * 0.3], [x0, y(x0), z + w + 0.008]], o.base, [0, 1, 0]); } };
    // a round puck (a GPS aerial): a low drum, its top domed
    const puck = (x, z, r, h, col) => { const y = TY(x, z), q = DELI.seg(K, 12);
      K.cyl([x, y - 0.003, z], [x, y + h * 0.6, z], r, col, { n: q, r2: r * 0.92, capA: null, capB: null });
      K.cyl([x, y + h * 0.6, z], [x, y + h, z], r * 0.92, col, { n: q, r2: r * 0.55, capA: null, capB: col }); };
    // rods: a car with no roof for a fin (MEDVED's rack and tent over it; its aerial on the front wing by the cowl, at x, z): every option
    // a rod there, by its name: its length, its rake, its thickness, its colour, its tip (the fins: stubs)
    // a tall whip on its spring: its cup at (x, y, z), len tall, its tip dx back; a red ball on the tip (seen from the car behind)
    const whip = (x, y, z, len, dx) => { const t = [x - dx, y + len, z];
      K.cyl([x, y - 0.003, z], [x, y + 0.026, z], 0.022, DK, { n: DELI.seg(K, 8), r2: 0.017, capA: null, capB: DK });
      K.cyl([x, y + 0.026, z], [x, y + 0.085, z], 0.0125, [0.6, 0.61, 0.65], { n: 6, capA: null, capB: BLK });
      K.bar([x, y + 0.08, z], t, 0.0052, BLK, { n: 4, r2: 0.0034 });
      K.cyl(t, [t[0] - dx * 0.03, t[1] + 0.024, z], 0.012, RED, { n: 6, r2: 0.009, capA: RED, capB: RED }); };
    if (m.rods) { const x = m.x, z = m.z, ST = [0.55, 0.56, 0.6], G = [0.2, 0.21, 0.23], y = TY(x, z);
      if (n === 2) { rod(x, z, 0.27, 14, 0.012, 0.0085, BLK, BLK, K.chrome); return; }
      if (n === 5) { K.cyl([x, y - 0.004, z], [x, y + 0.03, z], 0.03, BLK, { n: 8, r2: 0.022, capA: null, capB: BLK });   // (the fin as a tall blade on its foot)
        K.endplate([[x + 0.03, y + 0.025], [x - 0.045, y + 0.27], [x - 0.095, y + 0.25], [x - 0.04, y + 0.025]], z, 0.02, BLK); return; }
      if (n === 16) { whip(x + 0.03, y, z, 1.0, 0.16); whip(x - 0.06, y, z, 0.78, 0.13); return; }
      switch (n) {
        case 1: rod(x, z, 0.4, 14, 0.0065, 0.0045, BLK, BLK); break;
        case 2: rod(x, z, 0.11, 14, 0.006, 0.005, BLK, K.chrome, K.chrome); break;
        case 3: rod(x, z, 0.16, 14, 0.007, 0.006, CF2, CF); break;
        case 4: rod(x, z, 0.62, 10, 0.0028, 0.002, ST, BLK, RED); break;
        case 5: rod(x, z, 0.3, 18, 0.004, 0.003, BLK, BLK); break;
        case 6: rod(x, z, 0.09, 30, 0.01, 0.005, P, P); break;
        case 7: rod(x, z, 0.13, 30, 0.007, 0.004, K.chrome, K.chrome); break;
        case 8: rod(x, z, 0.075, 30, 0.012, 0.007, CF2, CF); break;
        case 9: rod(x, z, 0.1, 30, 0.01, 0.005, BLK, DK); rod(x - 0.05, z, 0.24, 20, 0.0025, 0.002, BLK, BLK); break;
        case 10: rod(x, z, 0.1, 30, 0.009, 0.005, G, G); rod(x - 0.06, z, 0.08, 30, 0.008, 0.005, G, G); break;
        case 11: rod(x, z, 0.19, 30, 0.011, 0.005, CF2, DK); break;
        case 12: rod(x, z, 0.1, 30, 0.01, 0.006, BLK, DK, K.chrome); break;
        case 13: rod(x, z, 0.12, 30, 0.009, 0.005, BLK, BLK); break;
        case 14: rod(x, z, 0.12, 30, 0.009, 0.005, P, P, P); break;
        case 15: rod(x, z, 0.15, 30, 0.008, 0.004, CF, CF2, CF2); break;
        case 16: rod(x, z, 0.72, 8, 0.003, 0.002, ST, AL, WRAP); break;
      }
      return; }
    const wg = K.fitted.krilo, FX = wg && m.finW != null ? m.finW : m.fin[0], FZ = m.fin[1] + (wg === 16 && !m.side ? 0.2 : 0), F = m.front || [0.02, 0.44];   // (a wing behind: the long rods stand up clear of it; finW: the rear ones' x with a wing fitted, ahead of its blade where it stands over them, VRAN's on the hardtop's rear edge; the prototype's fin along the roof's middle: the rear ones off it, to the side; side: they stand beside the start number already)
    switch (n) {
      case 1: rod(m.x, m.z, 0.4, wg ? 25 : 72, 0.0065, 0.0045, BLK, BLK); break;                                        // (rubber: thick, black, raked back)
      case 2: { const l = finLen(2, m, M), x = FX + l * 0.36, y = TY(x, FZ) + 0.04, a = wg ? 0.2 : 0.42, L = 0.24;   // (stubby: a teardrop foot, a thick rubber whip, a chrome tip)
        fin(FX, FZ, l, 0.05, 0.036, BLK); const b = [x - Math.sin(a) * L, y + Math.cos(a) * L, FZ];
        K.cyl([x, y, FZ], b, 0.0125, MAT, { n: 6, r2: 0.0095, capA: null, capB: null }); K.cyl(b, [b[0] - Math.sin(a) * 0.022, b[1] + Math.cos(a) * 0.022, FZ], 0.0105, K.chrome, { n: 6, capA: null, capB: K.chrome }); break; }
      case 3: rod(FX + 0.05, FZ, 0.16, 50, 0.007, 0.006, CF2, CF); break;                                    // (short, carbon, on the roof's rear middle)
      case 4: rod(m.whip || -0.6, F[1], 0.62, 80, 0.0028, 0.002, [0.55, 0.56, 0.6], BLK, RED); break;                 // (racing: a thin steel whip mid-roof on the right, its red tip)
      case 5: fin(FX, FZ, finLen(5, m, M), 0.108, 0.044, BLK, { base: DK }); break;                          // (the classic fin, a big one)
      case 6: fin(FX + 0.02, FZ, 0.13, 0.042, 0.03, P); break;                                               // (small, in the body's colour)
      case 7: fin(FX, FZ, 0.15, 0.075, 0.022, K.chrome, { sharp: true }); break;                             // (tall and slim, chrome)
      case 8: fin(FX, FZ, 0.2, 0.035, 0.06, W); break;                                                       // (low and wide, carbon look)
      case 9: fin(FX, FZ, 0.18, 0.06, 0.034, BLK, { base: DK }); rod(FX + 0.02, FZ, 0.12, 60, 0.0025, 0.002, BLK, BLK); break;   // (a fin and a short whip behind it)
      case 10: fin(FX, FZ, 0.12, 0.05, 0.03, [0.2, 0.21, 0.23]); fin(FX + 0.16, FZ, 0.1, 0.04, 0.026, [0.2, 0.21, 0.23]); break;   // (two in a row, dark grey)
      case 11: fin(FX, FZ, 0.3, 0.06, 0.034, W, { base: DK }); break;                                        // (long, carbon)
      case 12: puck(FX + 0.12, FZ, 0.055, 0.03, [0.13, 0.13, 0.14]); break;                                 // (GPS: a round puck)
      case 13: case 14: { const c = n === 13 ? DK : P; fin(FX, FZ, 0.24, 0.062, 0.03, c); puck(FX + 0.36, FZ, 0.045, 0.024, c); break; }   // (factory: a long fin, the phone's puck ahead of it)
      case 15: fin(FX, FZ, 0.2, 0.095, 0.028, W, { sharp: true, base: CF }); break;                          // (dry carbon: a tall blade)
      case 16: { const l = finLen(16, m, M), z = FZ, w = m.side ? 0.034 : 0.052, h = 0.055, T = l > 0.3 ? [0, 0.16, 0.9, 1] : [0, 0.24, 0.88, 1], H = [0.25, 1, 1, 0.5];
        const X0 = FX + (m.side ? 0.02 : 0);
        K.skin(T.map((t, i) => { const x = X0 + (1 - t) * l, y = TY(x, z) + h * H[i], q = i % 3 ? 1 : 0.7;   // (the rail: carbon, its ends sloped)
          return [[x, TY(x, z - w * q) - 0.003, z - w * q], [x, y, z - w * 0.72 * q], [x, y, z + w * 0.72 * q], [x, TY(x, z + w * q) - 0.003, z + w * q]]; }), W, CF, CF);
        const at = (t) => X0 + t * l, dk = (t) => TY(at(t), z) + h - 0.002;
        if (l > 0.3) puck(at(0.74), z, 0.036, h + 0.032, [0.72, 0.73, 0.76]);
        whip(at(l > 0.3 ? 0.46 : 0.68), dk(0.5), z, 0.62, wg ? 0.12 : 0.3); whip(at(l > 0.3 ? 0.16 : 0.24), dk(0.2), z, 0.82, wg ? 0.16 : 0.4); break; }
    }
  }

  // ================================================================ zaluzije: louvres over the rear window
  function zaluzije(K, n, m, M) {
    const P = K.paint, k = (n - 1) % 4, cat = (n - 1) >> 2;
    const dx = m.x1 - m.x0, dy = m.y1 - m.y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, ox = -uy, oy = ux;   // (u up the glass, o out of it)
    const at = (s, d, z) => [m.x0 + ux * s + ox * d, m.y0 + uy * s + oy * d, z];   // (s up the glass from its foot, d out of it)
    const plastic = [MAT, null, P, K.strp], metal = [AL, P, K.chrome, ANO];
    const ns = n === 15 ? 12 : cat >= 2 ? 9 : 8, s0 = 0.045, s1 = L - 0.06, W = m.w - 0.035, chord = n === 15 ? 0.032 : 0.048, th = 0.006;
    // the garage's three (3, 7, 16): from: how far up the glass the set starts (0: at its foot), pitch and max: the slats' spacing and number,
    // c0 → c1: a slat's width at the foot and at the top, th its edge, r the frame's bars; plate: a tall carbon side plate at each end
    const id = M && M.id, S = { 3: { from: { zmaj: 0.16, los4x4: 0.3 }[id] || 0.5, pitch: 0.066, max: 6, c0: 0.04, c1: 0.044, th: 0.007, r: 0.008 },
      7: { from: 0.1, pitch: 0.068, max: 10, c0: 0.058, c1: 0.062, th: 0.01, r: 0.015 },
      16: { from: 0, pitch: 0.1, max: 8, c0: 0.09, c1: 0.145, th: 0.014, r: 0.012, plate: true } }[n];
    if (S) { const fit = K.fitted, low = !!fit.krilo, sT = s1 - (S.plate && low ? 0.09 : 0);
      // (room for the others: over the lid's spoiler, over the stands of POSTRI's wing; the prototype wing's fin through the middle)
      const sF = Math.max(lerp(s0, s1, S.from), s0 + (fit.krilo > 2 && id === 'postri' ? 0.2 : fit.prtljaznik >= 10 ? 0.1 : 0)), ps = id === 'postri';
      const cuts = fit.krilo === 16 ? [[0, ps ? 0.034 : 0.022]] : fit.krilo === 10 && ps ? [[-0.372, 0.034], [0.372, 0.034]] : [];
      const wide = (Z) => { const o = []; let z = -Z; for (const [c, h] of cuts) { o.push([z, c - h]); z = c + h; } o.push([z, Z]); return o; };
      const nn = Math.max(3, Math.min(S.max, Math.round((sT - sF) / S.pitch) + 1)), Z = W + (S.plate ? 0.026 : 0);
      const col = (i) => n === 3 ? P : n === 7 ? K.chrome : i % 2 ? CF : CF2, fr = n === 3 ? P : n === 7 ? K.chrome : CF, up = low ? 0.6 : 1;
      for (let i = 0; i < nn; i++) { const t = i / (nn - 1), s = lerp(sF, sT, t), ch = lerp(S.c0, S.c1, t) * up, c = col(i), a = at(s, 0.018, 0), b = at(s - ch * 0.42, 0.018 + ch * 0.9, 0), e = [b[0] - ux * S.th, b[1] - uy * S.th];
        for (const [z0, z1] of wide(Z)) {
          face(K, [[a[0], a[1], z0], [a[0], a[1], z1], [b[0], b[1], z1], [b[0], b[1], z0]], c, [-uy * 0.4 + ox, 1, 0]);
          face(K, [[b[0], b[1], z0], [b[0], b[1], z1], [e[0], e[1], z1], [e[0], e[1], z0]], n === 16 ? CF2 : c, [ox, oy, 0]);
          if (K.hi) face(K, [[a[0] - ux * S.th, a[1] - uy * S.th, z0], [a[0] - ux * S.th, a[1] - uy * S.th, z1], [e[0], e[1], z1], [e[0], e[1], z0]], n === 3 ? K.shade(P, 0.6) : n === 7 ? AL : DK, [0, -1, 0]); } }
      const sa = sF - (S.from ? 0.045 : 0.03), sb = sT + 0.02, r = S.r;
      for (const s of [sa, sb]) for (const [z0, z1] of wide(Z + 0.008)) K.bar(at(s, r * 0.55, z0), at(s, r * 0.55, z1), r, fr, { n: 4 });
      if (!S.plate) { for (const sd of [-1, 1]) K.bar(at(sa, r, sd * (Z + 0.008)), at(sb, r, sd * (Z + 0.008)), r, fr, { n: 4 }); return; }
      const d0 = (0.018 + S.c0 * 0.9) * up + 0.012, d1 = (0.018 + S.c1 * 0.9) * up + 0.016;                         // (the side plates: over the slats' ends)
      for (const sd of [-1, 1]) K.endplate([at(sa - 0.01, 0.003, 0), at(sa - 0.02, d0 * 0.7, 0), at(sa + 0.02, d0, 0), at(sT - 0.02, d1, 0), at(sT + 0.045, d1 * 0.86, 0), at(sT + 0.04, 0.003, 0)].map(p => [p[0], p[1]]), sd * (Z + 0.007), 0.012, CF);
      return; }
    const slatCol = (i) => cat === 0 ? (k === 1 ? (i % 2 ? CF : CF2) : plastic[k]) : cat === 1 ? metal[k] : n === 10 || n === 14 ? (i % 2 ? CF : CFG) : n === 11 ? CFM : (i % 2 ? CF : CF2);
    const frame = cat === 1 && k === 1 ? AL : cat === 0 ? (k === 1 ? CF : MAT) : cat === 1 ? metal[k] : CF;
    // the slats: blades across, each from the glass (2 cm off it) out and down (the rain off, the sun off from above)
    for (let i = 0; i < ns; i++) { const s = lerp(s0, s1, ns === 1 ? 0 : i / (ns - 1)), c = slatCol(i);
      const a = at(s, 0.02, 0), b = at(s - chord * 0.42, 0.02 + chord * 0.9, 0), q = (p, z, dd) => [p[0] + (dd || 0) * ox, p[1] + (dd || 0) * oy - (dd ? 0 : 0), z];
      face(K, [q(a, -W), q(a, W), q(b, W), q(b, -W)], c, [-uy * 0.4 + ox, 1, 0]);                                    // (its top)
      face(K, [q(b, -W), q(b, W), [b[0] - ux * th, b[1] - uy * th, W], [b[0] - ux * th, b[1] - uy * th, -W]], c, [ox, oy, 0]);   // (its edge)
      if (K.hi) face(K, [[a[0] - ux * th, a[1] - uy * th, -W], [a[0] - ux * th, a[1] - uy * th, W], [b[0] - ux * th, b[1] - uy * th, W], [b[0] - ux * th, b[1] - uy * th, -W]], c, [0, -1, 0]); }
    // the frame: a rail up each side, a bar across the top and the foot, on the glass (the slats on the rails)
    for (const sd of [-1, 1]) K.bar(at(s0 - 0.03, 0.011, sd * (W + 0.008)), at(s1 + 0.02, 0.011, sd * (W + 0.008)), 0.011, frame, { n: 4 });
    for (const s of [s0 - 0.03, s1 + 0.02]) K.bar(at(s, 0.009, -W - 0.008), at(s, 0.009, W + 0.008), 0.009, frame, { n: 4 });
    if (cat >= 2 && k >= 2) K.bar(at(s0 - 0.03, 0.035, 0), at(s1 + 0.02, 0.035, 0), 0.008, frame, { n: 4 });   // (the dearer carbon ones: a spine up the middle)
    if ((n === 12 || n === 16) && !K.fitted.krilo) {   // (with the spoiler: a blade along the top, kicked up and back out under the roof's; a wing fitted takes its place)
      const a = at(s1 + 0.01, 0.025, 0), b = at(s1 + 0.09, n === 16 ? 0.13 : 0.11, 0), c = n === 16 ? CF2 : RF, Z = W + 0.012, e = [b[0] - ux * 0.012, b[1] - uy * 0.012];
      face(K, [[a[0], a[1], -Z], [a[0], a[1], Z], [b[0], b[1], Z], [b[0], b[1], -Z]], c, [-0.6, 1, 0]);                 // (its top)
      face(K, [[b[0], b[1], -Z], [b[0], b[1], Z], [e[0], e[1], Z], [e[0], e[1], -Z]], CF, [ox, oy, 0]);                 // (its trailing edge)
      face(K, [[a[0] - ux * 0.012, a[1] - uy * 0.012, -Z], [a[0] - ux * 0.012, a[1] - uy * 0.012, Z], [e[0], e[1], Z], [e[0], e[1], -Z]], DK, [0, -1, 0]);   // (under it)
      for (const sd of [-1, 1]) face(K, [[a[0], a[1], sd * Z], [b[0], b[1], sd * Z], [e[0], e[1], sd * Z], [a[0] - ux * 0.04, a[1] - uy * 0.04, sd * Z]], CF, [0, 0, sd]); }
  }

  DELI.add('streha', streha);
  DELI.add('stresna_zajemalka', zajemalka);
  DELI.add('antena', antena);
  DELI.add('zaluzije', zaluzije);
})();
