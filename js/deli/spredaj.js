/* Deli iz garaže, sklop 2 · spredaj: aero, hauba, maska, zmigavci, relijske_luci. Each element registers its 16 options with DELI.add(id,
   build(K, n, m, M)) (js/deli.js; the contract: docs/deli.md). Loaded after js/deli.js, before the cars. The mounts (look units):
     aero: { xf, xr: the bumpers' faces (front, rear), w: their half width, yf, yr: their foot's height, sill: [x0, x1] between the arches
             (none: the sills taken, GAD's side pipes: no skirts, options 2 and 3 the tail's corner lips in their place; the flares on ws),
             ws: the side's half width there, ys: the sill's foot, lipF, lipR: the stock lips under the bumpers [cx, cy, sx, sy, sz] (an option
             without a piece of its own there keeps them; a car without one there leaves it out), partF, partR (the bumpers' parts), exh: [z, r] the stock exhaust (no piece over it; a fitted one's tips: DELI.tips),
             archIn: the flares' inner edge into the arch (0.012; a small arch round its tyre, MIŠKA's: 0), wsF, wsR: the side's half width at
             the front, the rear arch where it is not ws (the flares on it: JASTREB's long nose narrowing over its front wheel, PEŠČENJAK's
             fenders out past its sills), valY: the
             diffuser's valance one across with its foot on that height over the tips, its fins beside them (JASTREB's twin pipes under
             the middle; else the valance split round the tips), lipIn: how far the front lip reaches in under the bumper (0.12; a nose
             with no floor behind its face, GOZDAR's: less), canY: the lower canard's height on the bumper's corners (0.3; a high nose's),
             canX, canW: the canards' own face and half width (xf, w; a nose that rounds back), wr: the tail's half width where it is not w (a
             single-seater's diffuser), flares: false, no flares over the arches (open wheels) }
     hauba: { x0, x1: the bonnet's top from the cowl to its front edge, w: its half width (its shut lines), bulge: the power bulge's length
       (options 5, 6; 0.7, a short bonnet's less: it stops before the cowl), rel: true (the louvres, bulges and stripe where KOLIBRI's are from
       its front edge, across as wide for its half width), cells: a curved top's (the louvres' panels, their frames and the stripe in that
       many times the cells along it: they follow it; 1), top: [[x, wt, yt, cr] ...] (a bonnet that is a loft of its own, a truck's
       tilting front: its top's rows from the cowl to the nose, in place of the main loft's K.topY), twin: { z, k, vz, vx } (something stands
       through the bonnet's middle, GOLJAT's blower: the scoops and bulges a pair at +-z, k times as wide; vz: the louvres' middle across
       in the options that have both, outside the pair; vx: their middle along, where the pair covers their own place: ZRCALNI VLAK's behind its number), knees [x ...]: the top's kinks along x between x0 and x1 (the panels', the louvres' and the stripe's skins cut there: a cell across one would lie under the paint), num [xa, xb, zw]: the field of a start number lying on the bonnet, left open in the panels, paint: K => the painted options' colour on a vehicle that is not in the player's (K.paint),
       liftW: lift only within this |z| (a painted stripe's width): what lies on the bare paint beside it without it }: in the bonnet's part
     maska: { x, y0, lean: the face between the lamps (x at y0, leaning back lean per metre up), yc: the grille's middle, w, h: its room,
       comb: the honeycomb's cells this many times bigger (1; a wide grille, GOZDAR's, within the room for one car with parts),
       hs: the slim options' (1, 14) opening's height (0.075; less in a slot lower than that, PANTER's over its plate) }
     zmigavci: { front: { x, y, z, w, h, part, parts: [left, right] }, side: { x, y, z, host, hosts: [left, right] }, rear: { x, y, z, part, hosts: [left, right] }, mirror: { x, y, z, w, parts } }: the
             indicators on the front bumper, the repeaters on the fenders (z out from the middle; hosts: each on its own fender), the rear's on the rear bumper (hosts: each
             on its own lamp's plate, leaving with it, KAMEN's), the
             mirrors' housings' front faces
     relijske_luci: { bumper: [x, y, z], nose: [x, y], intake: [x, y, w, h], roof: [x, w, y], pod: [x, y0, y1, w], foot, part }: the bumper's face
             with the lamps' middle, the face between the head lamps, the lower intake, the roof's front edge (y: the bar's feet on that
             height instead of the roof's top: an open car's windscreen header, LEV KABRIO's; roofFeet: the bar's feet's |z| at most that, a narrow
             flat roof's with the canopy's glass beside it, ŠKORPIJON's), the pod over the nose; foot: the bumper's top
             the lamps 5-8 stand on (else 13 cm over the bumper's lamps' middle), feet: their feet's |z| (0.5; a narrow nose's: JASTREB's beside its mouth)
   Every option is a few primitives in the body's material; the details (bulbs, rivets, the weave's finer cells) only on Visoki (K.hi). */
(function () {
  'use strict';
  if (typeof DELI === 'undefined') return;
  const CF = [0.075, 0.078, 0.085], CF2 = [0.105, 0.11, 0.12], AL = [0.74, 0.76, 0.8], ALB = [0.58, 0.6, 0.64], DK = [0.09, 0.09, 0.1], BP = [0.06, 0.06, 0.065], GR = [0.16, 0.16, 0.17];
  const RED = [0.78, 0.09, 0.07], AMB = [1, 0.6, 0.1], AMB2 = [0.62, 0.34, 0.05], WHITE = [1, 1, 1], ICE = [0.78, 0.9, 1];
  const seg = (K, k) => DELI.seg(K, k);
  // a flat convex polygon facing out (its winding turned to the side out points to)
  const fc = (K, pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(nn[0] * out[0] + nn[1] * out[1] + nn[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
  // a disc of radius r round c, facing ax (a unit vector)
  const basis = (ax) => { const s = Math.abs(ax[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], p = [s[1] * ax[2] - s[2] * ax[1], s[2] * ax[0] - s[0] * ax[2], s[0] * ax[1] - s[1] * ax[0]], l = Math.hypot(p[0], p[1], p[2]);
    const e1 = [p[0] / l, p[1] / l, p[2] / l]; return [e1, [ax[1] * e1[2] - ax[2] * e1[1], ax[2] * e1[0] - ax[0] * e1[2], ax[0] * e1[1] - ax[1] * e1[0]]]; };
  const disc = (K, c, ax, r, k, col, o) => { const [e1, e2] = basis(ax);
    fc(K, Array.from({ length: k }, (_, i) => { const a = (i + 0.5) / k * Math.PI * 2, cs = Math.cos(a) * r, sn = Math.sin(a) * r; return [c[0] + e1[0] * cs + e2[0] * sn, c[1] + e1[1] * cs + e2[1] * sn, c[2] + e1[2] * cs + e2[2] * sn]; }), col, ax, o); };
  const add3 = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
  // a round lamp: its housing back from the front's middle c along -ax, the bezel (rim) and the lens on its front; on Visoki the reflector
  // and the bulb in it. o: { part, host }; q: { d (the housing's depth), k (segments), cover (a cover's colour over the lens),
  // back: false (no cap on the housing's back: it sits on a plate that hides it, the pod's) }
  const lamp = (K, c, ax, r, house, lens, rim, o, q) => { q = q || {}; const k = q.k || seg(K, 12);
    K.cyl(add3(c, ax, -(q.d || 0.05)), add3(c, ax, -0.002), r, house, Object.assign({ n: k, capA: q.back === false ? null : house, capB: null }, o));
    disc(K, add3(c, ax, 0.0005), ax, r, k, rim, o);
    if (q.cover) { disc(K, add3(c, ax, 0.004), ax, r * 0.93, k, q.cover, o); return; }
    disc(K, add3(c, ax, 0.002), ax, r * 0.84, k, lens, o);
    if (K.hi) { disc(K, add3(c, ax, 0.0028), ax, r * 0.42, Math.max(6, k - 4), [Math.min(1, lens[0] * 0.8 + 0.2), Math.min(1, lens[1] * 0.8 + 0.2), Math.min(1, lens[2] * 0.8 + 0.2)], o);
      disc(K, add3(c, ax, 0.0036), ax, r * 0.14, 6, [1, 0.98, 0.9], o); } };

  // ================================================================ the spoilers round the car's foot, each an element of its own, in place of
  // the stock part there: spojler_spredaj (the front bumper's lip, splitter, canards), spojler_strani (the skirts along the sills, the
  // arches' flares), spojler_zadaj (the rear bumper's corner lips, the diffuser). The option of the same number on all three is one kit; the
  // first option is the stock part (never drawn here). The mounts of all three: mounts.aero (DELI.mesta, js/deli/spojlerji.js)
  DELI.skirts = (n) => !!n;   // (skirts fitted along the sills: lovilci_blata's front flaps ahead of them)
  DELI.frontLip = (n) => !!n;   // (a lip or a splitter fitted under the front: vlecne_kljuke's behindLip)
  function spojler(K, n, m, M, el) {
    let tq = 1; if (m.tes && K.fitted) for (const k in m.tes) if (K.fitted[k]) tq = Math.min(tq, m.tes[k]);   // (tes: { part: share }: with that one fitted beside it (a tow eye, lamps, an exhaust, flaps) the piece reaches only that share of its way out, so that they don't cross)
    const P = K.paint, xf = m.xf, xr = m.xr, W = m.w, yf = m.yf, yr = m.yr, s0 = m.sill ? m.sill[0] : 0, s1 = m.sill ? m.sill[1] : 0, ws = m.ws, ys = m.ys;
    // the exhaust's tips (the fitted one's, else the stock one: exh): a centre exit's cut-out (cx, its half width: the diffuser's gap), the side ones
    const ex = K.fitted && K.fitted.auspuh, ma = M && M.def.mounts && M.def.mounts.auspuh, TP = ex && ma && DELI.tips ? DELI.tips(ex, ma) : m.exh ? [[m.exh[0], m.exh[1]]] : [];
    // (tips near the middle, |z| under 0.15: a centre exit, the diffuser's gap round them; JASTREB's twin pipes under the plate, stock or fitted there)
    const cx = Math.max(ex && ma && !ma.mid && DELI.centreCut ? DELI.centreCut(ex) : 0, ...TP.filter(t => Math.abs(t[0]) < 0.15).map(t => Math.abs(t[0]) + t[1] + 0.01)), sideT = TP.filter(t => Math.abs(t[0]) >= 0.15);
    const oF = { part: m.partF || 'bumperF' }, oR = { part: m.partR || 'bumperR' }, oS = { part: 'body' }, ez = m.exh && Math.abs(m.exh[0]) >= 0.15 ? Math.abs(m.exh[0]) - m.exh[1] - 0.03 : W;   // (ez: the rear's middle pieces end short of a side exhaust)
    const stock = (b, o) => K.box(b[0], b[1], 0, b[2], b[3], b[4], 0, BP, null, false, o);
    // the front lip under the bumper's face: d out in front of it, h under its foot (ends drawn back and thinner)
    const LI = m.lipIn != null ? m.lipIn : 0.12, lip = (col, d, h, o2) => { o2 = o2 || {}; const ring = (z, k) => [[xf - LI, yf + 0.004], [xf + 0.004, yf + 0.03], [xf + d * k, yf - h * 0.35], [xf + d * k - 0.006, yf - h * k], [xf - LI, yf - h * k + 0.008]].map(([x, y]) => [x, y, z]);   // (LI: how far in under the bumper, lipIn)
      const zs = K.hi ? [-W, -W * 0.9, -W * 0.5, W * 0.5, W * 0.9, W] : [-W, -W * 0.88, W * 0.88, W], ks = K.hi ? [0.45, 1, 1, 1, 1, 0.45] : [0.45, 1, 1, 0.45];
      K.skin(zs.map((z, i) => ring(z * 0.985, ks[i])), (k, e) => e === 2 && o2.edge ? o2.edge : col, col, col, oF);
      if (o2.edge) { const y0 = yf + 0.03, y1 = yf - h * 0.35, at = (q) => [xf + 0.004 + (d - 0.004) * q + 0.0012, y0 + (y1 - y0) * q + 0.0012], a = at(1 - 0.016 / Math.hypot(d, y0 - y1)), b = at(0.99), z = W * 0.88;   // (edge: a 15 mm strip along the top of the blade's edge too, seen from above)
        fc(K, [[a[0], a[1], -z], [a[0], a[1], z], [b[0], b[1], z], [b[0], b[1], -z]], o2.edge, [0.6, 0.8, 0], oF); } };
    // a flat splitter blade under the bumper, d out in front, with the face down to it; endplates
    const splitter = (col, d, ep, edge, hp = 0.1, dr = 0.06) => { d = Math.min(d, 0.06 + (d - 0.06) * tq); hp = Math.min(hp, 0.07 + (hp - 0.07) * tq); const y = yf - dr, Wz = W + 0.015;   // (hp: how high its endplates, dr: how far under the bumper's foot)
      K.plate([[xf - 0.12, y, -Wz], [xf - 0.12, y, Wz], [xf + d, y, Wz - 0.05], [xf + d, y, -Wz + 0.05]], 0.012, col, oF);
      fc(K, [[xf + 0.002, y + 0.006, -W + 0.02], [xf + 0.002, y + 0.006, W - 0.02], [xf + 0.002, yf + 0.006, W - 0.02], [xf + 0.002, yf + 0.006, -W + 0.02]], col === P ? K.shade(P, 0.5) : BP, [1, 0, 0], oF);
      if (edge) K.rect(xf + d + 0.0005, y, 0, 2 * (Wz - 0.05), 0.012, edge, oF);
      if (ep) for (const sd of [-1, 1]) K.endplate([[xf - 0.1, y + 0.006], [xf + d - 0.005, y + 0.006], [xf + d * 0.72, y + hp * 0.55], [xf - 0.005, y + hp], [xf - 0.1, y + hp * 0.8]], sd * (Wz - 0.012), 0.012, ep, oF); };
    // canards on the bumper's corners (k a side, the lower one first)
    const cX = m.canX != null ? m.canX : xf, cW = m.canW != null ? m.canW : W;   // (canX, canW: the corner's own face and half width where the nose rounds back: the old bodies', stara.js)
    const canards = (col, k, f = 1) => { f = 1 + (Math.min(f, m.canF || f) - 1) * tq; for (const sd of [-1, 1]) for (let i = 0; i < k; i++) { const y = (m.canY != null ? m.canY : 0.3) + i * 0.075;   // (canY: the lower one's height on a high nose, GOZDAR's)
      K.plate([[cX + 0.004 + (f - 1) * 0.05, y, sd * (cW - 0.05)], [cX + 0.004 + (f - 1) * 0.05, y, sd * (cW + 0.035 * f)], [cX - 0.13, y + 0.045, sd * (cW + 0.01 + 0.03 * (f - 1))]], 0.008, col, oF); } };   // (f: how much larger)
    // the skirts along the sills between the arches: out past the side, h under the sill's foot (at least 1 cm over the ground: FORMULA's low floor)
    const skirts = (col, out, h, line, at = [0.028]) => { if (!m.sill) return; h = Math.min(h, ys - 0.02); for (const sd of [-1, 1]) { const pr = (x, k) => [[ws - 0.012, ys + 0.115], [ws + out * k, ys + 0.1], [ws + out * k + 0.004, ys + 0.012], [ws + out * k - 0.012, ys - h * k], [ws - 0.07, ys - h * k + 0.006]].map(([z, y]) => [x, y, sd * z]);
      const xs = K.hi ? [s0, s0 + 0.05, s1 - 0.05, s1] : [s0, s1], ks = K.hi ? [0.4, 1, 1, 0.4] : [1, 1];
      K.skin(xs.map((x, i) => pr(x, ks[i])), col, col, col, oS);
      if (line) { const z = sd * (ws + out + 0.0045), xa = s0 + 0.05, xb = s1 - 0.05; for (const h0 of at) fc(K, [[xa, ys + h0, z], [xb, ys + h0, z], [xb, ys + h0 + 0.014, z], [xa, ys + h0 + 0.014, z]], line, [0, 0, sd], oS); } } };   // (at: the heights of its lines)
    // a floor board along the skirts' foot (d out past the side, h under the sill's foot) with an edge, and a fin up at its rear end, l long, up to u over the sill's foot (under the doors); fr: one at its front too, that long; finH: both that much higher, FORMULA's bare hull
    const board = (col, d, h, edge, l, u, fin, fr) => { if (!m.sill) return; h = Math.min(h, ys - 0.02); u *= m.finH || 1; d = Math.min(d, 0.06 + (d - 0.06) * tq); const y = ys - h + 0.004, xa = s0 + 0.03, xb = s1 - 0.03; for (const sd of [-1, 1]) { const Z = (q) => sd * (ws + q);
      K.plate([[xa, y, Z(-0.06)], [xa, y, Z(d)], [xb - 0.1, y, Z(d)], [xb, y, Z(-0.06)]], 0.014, col, oS);
      if (edge) K.rect((xa + xb - 0.1) / 2, y, Z(d + 0.001), xb - 0.1 - xa, 0.014, edge, { dir: sd < 0 ? '-z' : 'z', part: 'body' });
      if (l) K.endplate([[xa, y + 0.004], [xa + l, y + 0.004], [xa + l * 0.45, ys + u], [xa, ys + u]], Z(d - 0.008), 0.012, fin || col, oS);
      if (fr) K.endplate([[xb - 0.1, y + 0.004], [xb - 0.1 - fr, y + 0.004], [xb - 0.1 - fr * 0.5, ys + u * 0.9], [xb - 0.1, ys + u * 0.7]], Z(d - 0.008), 0.012, fin || col, oS); } };
    // the rear: the lips at its corners (clear of the exhaust), a diffuser in its middle with k fins
    // (the lip on the stock exhaust's side from just in of it (KOLIBRI's: the tip through it); a tip at its end: the lip short of it)
    const WR = m.wr || W;   // (wr: the tail's half width where it is not the nose's: a single-seater's diffuser)
    const rearLips = (col, k = 1, edge) => { k = Math.min(1 + (k - 1) * tq, m.lipK || k); for (const sd of [-1, 1]) { let zb = WR * 0.985;
      for (const [z, r] of sideT) if (Math.sign(z) === sd && Math.abs(z) - r - 0.01 < zb && Math.abs(z) + r + 0.01 > zb) zb = Math.abs(z) - r - 0.01;
      let za = m.lipZ != null ? m.lipZ : sd < 0 && m.exh && m.exh[0] < 0 && ez + 0.05 < zb ? ez + 0.02 : 0.36; if (zb - za < 0.03 && m.lipZ == null) za = 0;   // (lipZ: where they begin on a narrow tail, LISICA's; a tail narrower still: one lip across it)
      const ring = (z) => [[xr + 0.12, yr + 0.004], [xr - 0.004, yr + 0.03], [xr - 0.028 * k, yr - 0.02], [xr - 0.02 * k, yr - 0.02 - 0.025 * k], [xr + 0.12, yr - 0.015 - 0.025 * k]].map(([x, y]) => [x, y, sd * z]);
      if (zb - za >= 0.03) K.skin([ring(za), ring(zb)], (q, e) => e === 2 && edge ? edge : col, col, col, oR); } };   // (k: how deep and far out, lipK at most: ZMAJ's low tips; edge: its foot's colour)
    // (round a centre exit a gap g in the valance, the plate and the fins: its tips and cut-out between them, fins along its edges)
    const diffuser = (col, k, fin, w = 1, line, e = 0) => { e *= tq; const dp = 0.03 + e * 0.35; const D0 = Math.min(0.36, ez), g = cx && cx + 0.006 < D0 - 0.05 ? cx + 0.006 : 0, D = g ? Math.min(D0, Math.max(D0 * w, g + 0.1)) : D0 * w, y = yr - 0.05, V = WR - 0.075; if (g || tq < 0.3) k = Math.min(k, 4);   // (w: how wide; round a middle pipe 10 cm a side at least, its fins clear of it; line: its rear edge in that colour; e: how much further back it reaches, its fins deeper)
      const plate = (z0, z1) => K.plate([[xr + 0.2, y, z0], [xr + 0.2, y, z1], [xr - 0.02 - e, y + 0.075, z1], [xr - 0.02 - e, y + 0.075, z0]], 0.01, col, oR) || line && fc(K, [[xr - 0.0215 - e, y + 0.066, z0 + 0.006], [xr - 0.0215 - e, y + 0.066, z1 - 0.006], [xr - 0.0215 - e, y + 0.082, z1 - 0.006], [xr - 0.0215 - e, y + 0.082, z0 + 0.006]], line, [-1, 0, 0], oR);
      const fin_ = (z) => { if (m.finIn && !g && Math.abs(Math.abs(z) - m.finIn[0]) < m.finIn[1]) z = Math.sign(z) * m.finIn[2];   // (finIn: a pipe or a tow strap at ±z, half its room, where a fin there goes instead)
        K.endplate([[xr + 0.17, y - 0.002], [xr + 0.04, y - dp], [xr - 0.026 - e, y - dp], [xr - 0.02 - e, y + 0.072]], z, e ? 0.012 : 0.008, fin || col, oR); };
      if (!g) { K.box(xr + 0.06, y + 0.035, 0, 0.13, 0.045, 2 * V, 0, BP, null, false, oR);   // (the valance: the diffuser's channel set into it)
        plate(-D, D); for (let i = 0; i < k; i++) fin_(-D * 0.82 + 2 * D * 0.82 * i / (k - 1)); return; }
      if (m.valY != null) { K.box(xr + 0.06, m.valY, 0, 0.13, 0.045, 2 * V, 0, BP, null, false, oR);   // (valY: the valance's foot over the tips, one across: JASTREB's twin pipes under the middle)
        plate(-D, -g); plate(g, D); for (let i = 0; i < k; i++) { const z = -D * 0.82 + 2 * D * 0.82 * i / (k - 1); if (Math.abs(z) > g + 0.04) fin_(z); } return; }
      for (const sd of [-1, 1]) K.box(xr + 0.06, y + 0.035, sd * (V + g) / 2, 0.13, 0.045, V - g, 0, BP, null, false, oR);
      plate(-D, -g); plate(g, D);
      for (let i = 0; i < k; i++) { const z = -D * 0.82 + 2 * D * 0.82 * i / (k - 1); if (Math.abs(z) > g + 0.04) fin_(z); }
      fin_(-g - 0.004); fin_(g + 0.004); };
    // the tail's corner plates: e out behind the bumper, hp up its corner from the lips' foot
    const ears = (col, e, hp, k = 1) => { if (tq < 0.3) return; k = Math.min(1 + (k - 1) * tq, m.lipK || k); e *= tq; hp *= m.earH || 1; const y = yr - 0.016 - 0.025 * k; for (const sd of [-1, 1]) K.endplate([[xr + 0.12, y], [xr - 0.02 * k - e * 0.5, y], [xr - 0.02 * k - e, y + hp * 0.45], [xr + 0.0, y + hp], [xr + 0.12, y + hp * 0.7]], sd * (WR * 0.985 + 0.004), 0.012, col, oR); };
    // the arches' flares (bolt-on, rivets on Visoki)
    const flares = (col, out) => { if (m.flares === false) return; for (const A of K.arches) for (const sd of [-1, 1]) { const wa = A.x > 0 ? (m.wsF != null ? m.wsF : ws) : (m.wsR != null ? m.wsR : ws);   // (wsF, wsR: the front, the rear arch's side)
      K.flare(A.x, A.r - (m.archIn != null ? m.archIn : 0.012), A.r + 0.07, sd * (wa - 0.004), sd * (wa + out), col, { n: 5, y: A.y, part: 'body' });   // (archIn: its inner edge into the arch; a small arch round its tyre: less)
      if (K.hi) for (let i = 0; i < 5; i++) { const a = 0.35 + (Math.PI - 0.7) * i / 4, r = A.r + 0.035; K.rect(A.x + Math.cos(a) * r / K.sx, A.y + Math.sin(a) * r, sd * (wa + out + 0.001), 0.012, 0.012, [0.8, 0.81, 0.84], { dir: sd < 0 ? '-z' : 'z', part: 'body' }); } } };
    const keepR = () => m.lipR && stock(m.lipR, oR);   // (a car without a stock lip there: none)
    const D2 = K.shade(P, 0.5), body = (bare) => n % 2 ? bare : P;   // (the lacquered kits: in the body's paint)
    // each option larger than the one before it: deeper, further out, with more to it (seen on a telephone too)
    if (el === 0) switch (n) {
      case 2: lip(BP, 0.035, 0.03); break;                                             // spodnji rob
      case 3: lip(BP, 0.052, 0.05, { edge: AL }); break;                               // ostri rob
      case 4: lip(BP, 0.052, 0.07, { edge: RED }); canards(BP, 1); break;              // rob s krilci
      case 5: case 6: lip(body(GR), 0.05, 0.06); splitter(BP, 0.075, body(GR), null, 0.13, 0.07); break;   // cestni (lakiran): a lip on a short blade
      case 7: case 8: lip(body(GR), 0.05, 0.065); splitter(BP, 0.1, body(GR), RED, 0.16, 0.075); canards(body(GR), 1); break;   // športni: the blade longer, red
      case 9: splitter(BP, 0.125, BP, P, 0.18); canards(BP, 1, 1.5); break;            // dirkalni
      case 10: splitter(BP, 0.145, BP, AL, 0.2); canards(BP, 2, 1.3); break;           // široki
      case 11: case 12: lip(body(BP), 0.05, 0.03); splitter(BP, 0.16, body(BP), AL, 0.22); canards(body(BP), 2, 1.6); break;   // GT (lakiran: the blade black)
      case 13: lip(CF, 0.05, 0.03); splitter(CF, 0.17, CF2, P, 0.23); canards(CF, 2, 1.7); break;   // karbonski cestni
      case 14: splitter(CF, 0.185, CF2, AL, 0.25); canards(CF, 2, 2); break;           // karbonski GT
      case 15: splitter(CF, 0.2, AL, AL, 0.265); canards(CF, 2, 2.2); break;           // karbonski široki
      case 16: splitter(CF, 0.22, RED, RED, 0.285); canards(RED, 2, 2.5); break;       // karbonski dirkalni
    } else if (el === 1) switch (n) {
      case 2: skirts(BP, 0.022, 0.015); break;                                         // pragovi
      case 3: skirts(BP, 0.042, 0.03, AL, [0.013]); break;                             // ostri pragovi
      case 4: skirts(BP, 0.055, 0.045, RED); break;                                    // pragovi z robom
      case 5: case 6: skirts(body(GR), 0.05, 0.05); board(BP, 0.085, 0.05, null); break;   // cestni: on a narrow board
      case 7: case 8: skirts(body(GR), 0.055, 0.055); board(BP, 0.105, 0.055, RED, 0.2, 0.04, body(GR)); break;
      case 9: skirts(BP, 0.055, 0.055, P); board(BP, 0.12, 0.055, P, 0.28, 0.065, P); break;
      case 10: skirts(BP, 0.07, 0.055); flares(BP, 0.075); board(BP, 0.135, 0.055, AL, 0.32, 0.075, AL); break;
      case 11: case 12: skirts(body(BP), 0.06, 0.06, n === 12 ? BP : AL); board(BP, 0.145, 0.06, AL, 0.38, 0.085, body(BP), 0.16); break;
      case 13: skirts(CF, 0.06, 0.06, P, [0.02, 0.054]); board(CF, 0.16, 0.06, P, 0.42, 0.095, P, 0.22); break;
      case 14: skirts(CF, 0.065, 0.06, AL, [0.02, 0.054]); board(CF, 0.175, 0.06, AL, 0.47, 0.1, AL, 0.28); break;
      case 15: skirts(CF, 0.075, 0.06, AL); flares(CF, 0.078); board(CF, 0.185, 0.06, AL, 0.53, 0.105, AL, 0.34); break;
      case 16: skirts(CF, 0.075, 0.065, RED); flares(CF, 0.08); board(CF, 0.2, 0.065, RED, 0.6, 0.11, RED, 0.42); break;
    } else switch (n) {
      case 2: rearLips(BP); keepR(); break;                                            // zadnji rob
      case 3: rearLips(BP, 1.2); diffuser(BP, 2, BP, 0.7, GR); break;                  // mali difuzor
      case 4: rearLips(BP, 1.4); diffuser(BP, 3, GR, 0.85, RED, 0.02); break;          // difuzor
      case 5: case 6: rearLips(body(GR), 1.7); diffuser(BP, 3, BP, 1, AL, 0.035); break;   // cestni (lakiran)
      case 7: case 8: rearLips(body(GR), 1.9, AL); diffuser(BP, 4, RED, 1, null, 0.05); ears(body(GR), 0.02, 0.11, 1.9); break;
      case 9: rearLips(BP, 2); diffuser(BP, 5, RED, 1, P, 0.065); ears(BP, 0.035, 0.13, 2); break;
      case 10: rearLips(BP, 2.1, RED); diffuser(BP, 5, AL, 1, RED, 0.075); ears(BP, 0.045, 0.15, 2.1); break;
      case 11: case 12: rearLips(body(BP), 2.2); diffuser(BP, 5, n === 12 ? D2 : AL, 1, n === 12 ? D2 : GR, 0.09); ears(body(BP), 0.055, 0.17, 2.2); break;
      case 13: rearLips(CF, 2.3, AL); diffuser(CF, 5, CF2, 1, P, 0.1); ears(CF2, 0.065, 0.19, 2.3); break;
      case 14: rearLips(CF, 2.4); diffuser(CF, 5, AL, 1, AL, 0.115); ears(CF2, 0.075, 0.205, 2.4); break;
      case 15: rearLips(CF, 2.5, AL); diffuser(CF, 6, AL, 1, AL, 0.13); ears(AL, 0.085, 0.22, 2.5); break;
      case 16: rearLips(CF, 2.6, RED); diffuser(CF, 6, RED, 1, RED, 0.15); ears(RED, 0.1, 0.24, 2.6); break;
    }
  }

  // ================================================================ hauba: the bonnet's top in its own material, its vents, scoops and pins
  // (in place of the stock scoop; in the bonnet's part, it opens and flies off with it)
  const HCF = [0.195, 0.2, 0.215], HCW = [0.225, 0.232, 0.25];   // (a carbon bonnet's weave: its two shades of dark grey, card 454 A)
  // ---- a cab-over's front flap (mounts.hauba.hatch: no bonnet, the engine under the cab; x: the cab's front face, y: the panel over the
  // grille, low: the one under it, w: their half width; in the grille's part, the flap they tilt with): the two panels' skins with their
  // shut lines, in steel and aluminium, glass fibre, carbon, racing (vents, a bulge, a stripe, handles, pins, pull tabs)
  // (its carbon the same dark grey as every carbon bonnet's: card 454 A)
  function haubaHatch(K, n, m) {
    const H = m.hatch, X = H.x, W = H.w, P = K.paint, C = 'cf';
    const O = { 1: [P, ''], 2: [P, 'handles'], 3: [AL, ''], 4: [ALB, 'vents'], 5: [P, 'bulge'], 6: [P, 'vents'], 7: [P, 'stripe'], 8: [P, 'bulge vents'],
      9: [C, ''], 10: [C, 'stripe'], 11: [C, 'vents'], 12: [C, 'bulge'], 13: [P, 'pins'], 14: [BP, 'pins vents'], 15: [C, 'pins tabs'], 16: [C, 'pins vents bulge tabs'] }[n];
    if (!O) return;
    const col = O[0], has = (w) => O[1].split(' ').includes(w), flat = col === C ? HCF : col;
    K.part(m.part || 'body', () => { [H.y, H.low].forEach(([y0, y1], j) => { const yc = (y0 + y1) / 2, h = y1 - y0;
      // (the shut line round it: a sheet behind the panel; behind the carbon only its edges, no black sheet under the grey weave)
      if (col !== C) K.rect(X + 0.004, yc, 0, W * 2 + 0.012, h + 0.012, col === BP ? GR : BP);
      else for (const s of [-1, 1]) { K.rect(X + 0.004, yc + s * (h / 2 + 0.002), 0, W * 2 + 0.012, 0.008, BP); K.rect(X + 0.004, yc, s * (W + 0.002), 0.008, h, BP); }
      if (col === C) for (let i = 0; i < 12; i++) K.rect(X + 0.007, yc, -W + (i + 0.5) * W / 6, W / 6, h, (i + j) % 2 ? HCF : HCW); else K.rect(X + 0.007, yc, 0, W * 2, h, col);
      if (has('stripe')) K.rect(X + 0.0095, yc, 0, 0.3, h, K.strp);
      if (has('pins')) for (const sd of [-1, 1]) { disc(K, [X + 0.0105, yc, sd * (W - 0.06)], [1, 0, 0], 0.016, 6, AL); K.rect(X + 0.012, yc, sd * (W - 0.06), 0.008, 0.008, BP); }
      if (!j) { const bz = has('bulge') ? 0.26 : 0;
        if (bz) K.box(X + 0.011, y0 + 0.008, 0, 0.022, h - 0.016, bz * 2, 0, flat, K.shade(flat, 1.1));
        if (has('vents')) for (const z of [-0.7, -0.45, -0.2, 0.2, 0.45, 0.7]) if (Math.abs(z) > bz + 0.1) K.rect(X + 0.0095, yc, z, 0.17, h * 0.42, col === BP ? GR : BP);
        if (has('handles')) for (const sd of [-1, 1]) K.box(X + 0.012, yc - 0.008, sd * 0.5, 0.016, 0.016, 0.12, 0, K.chrome);
      } else if (has('tabs')) for (const sd of [-1, 1]) K.rect(X + 0.0095, y0 + 0.025, sd * (W - 0.18), 0.05, 0.03, RED);
    }); });
  }
  function hauba(K, n, m) {
    if (m.hatch) return haubaHatch(K, n, m);
    const P = m.paint ? m.paint(K) : K.paint, X0 = m.x0, X1 = m.x1, W = m.w, up = [0, 1, 0];   // (paint: a vehicle in a colour of its own, not the player's: ZRCALNI VLAK's black tractor)
    // (top: the bonnet a loft of its own, not the main one (a truck's tilting front): its top's rows [x, wt, yt, cr] from the cowl to the nose)
    const own = (x, z) => { const R = m.top; let i = 0; while (i < R.length - 2 && x > R[i + 1][0]) i++; const a = R[i], b = R[i + 1], t = Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0]))), v = (k) => a[k] + (b[k] - a[k]) * t;
      return v(2) + v(3) * Math.max(0, Math.min(1, (v(1) - Math.abs(z)) / (v(1) * 0.62))); };
    const T = m.top ? own : (x, z) => K.topY(x, z);
    const TW = m.twin || null;   // (twin { z, k, vz, vx }: the scoops and bulges a pair at +-z, k as wide; vz, vx: the louvres' middle across, along, clear of them)
    const SX = m.sx != null ? m.sx : null;   // (sx, slen: the scoops, the bulges and the louvres from sx in place of the front edge, behind what lies on the top there (a start number); the scoops no longer than slen)
    const rx = (x) => m.rel ? X1 - 1.63 + x : x, rz = (z) => m.rel ? z * W / 0.645 : z;   // (rel: the louvres where KOLIBRI's are from its bonnet's front edge, across as wide for its width)
    const NC = m.cells || 1;   // (cells: a curved top's: the louvres' panels, their frames and the stripe in NC times as many cells along it, to follow it)
    // (tone { w, dry, line }: on a near-black bonnet the options' dark patterns a little lighter, else they are not seen: the weave's second
    // shade, the dry carbon's two shades, the racing stripe)
    // (24. 12. 2026, the user, card 454 A: a carbon bonnet is dark grey, not black, on every car: its weave's two shades around 0.21 where
    // they were around 0.08, the dry one's pair wider apart around the same; a car's own tone only where it is lighter still)
    const TN = m.tone || {}, lt = (a, b) => a && a[1] > b[1] ? a : b, HC = HCF, CW = lt(TN.w, HCW);
    const DRY = [lt(TN.dry && TN.dry[0], [0.25, 0.257, 0.277]), lt(TN.dry && TN.dry[1], [0.17, 0.175, 0.19])];
    let L = m.lift || 0, skinned = false;   // (liftW: that stripe no wider than this |z|: what lies on the bare paint beside it (the louvres, the pins) without the lift; lift: every skin that much higher off the paint: a painted stripe's decal lies on this top, a millimetre under the panel)
    const pt = (x, z, l) => [x, T(x, z) + l + L, z];
    // (ribs [[x, z ...] ...]: the top's kinks across, rows from the back to the front, between them straight; z from the middle, 0 a ridge:
    // a skin's cell would bridge under a ridge or a crown's edge: the skin's cells cut along them, as at the knees along x)
    const RB = m.ribs || null;
    const ribs = (x) => { let i = 0; while (i < RB.length - 2 && x > RB[i + 1][0]) i++; const a = RB[i], b = RB[i + 1] || a, t = b === a ? 0 : Math.max(0, Math.min(1, (x - a[0]) / (b[0] - a[0])));
      const o = []; for (let k = a.length - 1; k >= 1; k--) { const v = a[k] + (b[k] - a[k]) * t; if (v > 1e-9) o.push(-v); } for (let k = 1; k < a.length; k++) { const v = a[k] + (b[k] - a[k]) * t; o.push(v > 1e-9 ? v : 0); } return o; };
    // a skin of the bonnet's top over [xa, xb] x [za, zb] (nx by nz cells, col(i, j)), lift off the paint
    // (c2: each cell's two triangles in two shades, alternating: carbon's twill)
    // (knees [x ...]: the top's kinks along x, a loft's sections a skin's cell would bridge under the paint: the skin cut there)
    const top = (xa, xb, za, zb, col, lift, nx, nz, c2) => { const kn = m.knees ? m.knees.filter(k => k > xa + 1e-6 && k < xb - 1e-6) : [];
      if (kn.length) { const c = [xa, ...kn, xb]; for (let s = 0; s + 1 < c.length; s++) top1(c[s], c[s + 1], za, zb, col, lift, Math.max(1, Math.round(nx * (c[s + 1] - c[s]) / (xb - xa))), nz, c2); }
      else top1(xa, xb, za, zb, col, lift, nx, nz, c2); };
    // (m.bends: the x of the top's own bends inside the bonnet: the nearest line across moves onto each, the nearest ones along onto the
    // crown's edges, |z| 0.38 of the top's half width (as K.topY bends): as many cells, none of them a chord under the paint)
    const near = (a, b, n, v) => { const i = Math.round((v - a) / (b - a) * n); return i > 0 && i < n ? i : -1; };
    const top1 = (xa, xb, za, zb, col, lift, nx, nz, c2) => { if (RB) return topR(xa, xb, za, zb, col, lift, nx, nz, c2);
      const Xs = Array.from({ length: nx + 1 }, (_, i) => xa + (xb - xa) * i / nx), Zs = Xs.map(() => Array.from({ length: nz + 1 }, (_, j) => za + (zb - za) * j / nz));
      if (m.bends) { for (const v of m.bends) { const i = v > xa && v < xb ? near(xa, xb, nx, v) : -1; if (i > 0) Xs[i] = v; }
        const LD = K.mainDecal(), xm = (xa + xb) / 2; for (const s of [-1, 1]) { const j = near(za, zb, nz, s * LD.prop(xm, 'wt') * 0.38); if (j > 0) Zs.forEach((Z, i) => { Z[j] = s * LD.prop(Xs[i], 'wt') * 0.38; }); } }
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const x0 = Xs[i], x1 = Xs[i + 1], A = pt(x0, Zs[i][j], lift), B = pt(x1, Zs[i + 1][j], lift), C = pt(x1, Zs[i + 1][j + 1], lift), D = pt(x0, Zs[i][j + 1], lift);
      if (!c2) { fc(K, [A, B, C, D], col, up); continue; }
      const f = (i + j) % 2; fc(K, f ? [A, B, C] : [A, B, D], f ? col : c2, up); fc(K, f ? [A, C, D] : [B, C, D], f ? c2 : col, up); } };
    const topR = (xa, xb, za, zb, col, lift, nx, nz, c2) => { const ra = ribs(xa), rb = ribs(xb), keep = ra.map((v, k) => v > za + 1e-4 && v < zb - 1e-4 && rb[k] > za + 1e-4 && rb[k] < zb - 1e-4);
      const brk = (x) => [za, ...ribs(x).filter((v, k) => keep[k]), zb], bm = brk((xa + xb) / 2), lines = [];   // (the lines across: z at x, along the kinks)
      for (let s = 0; s + 1 < bm.length; s++) { const ns = Math.max(1, Math.round(nz * (bm[s + 1] - bm[s]) / (zb - za))); for (let j = s ? 1 : 0; j <= ns; j++) lines.push([s, j / ns]); }
      const zl = (q, x) => { const b = brk(x); return b[q[0]] + (b[q[0] + 1] - b[q[0]]) * q[1]; };
      for (let i = 0; i < nx; i++) for (let j = 0; j + 1 < lines.length; j++) { const x0 = xa + (xb - xa) * i / nx, x1 = xa + (xb - xa) * (i + 1) / nx;
        const A = pt(x0, zl(lines[j], x0), lift), B = pt(x1, zl(lines[j], x1), lift), C = pt(x1, zl(lines[j + 1], x1), lift), D = pt(x0, zl(lines[j + 1], x0), lift);
        if (!c2) { fc(K, [A, B, C, D], col, up); continue; }
        const f = (i + j) % 2; fc(K, f ? [A, B, C] : [A, B, D], f ? col : c2, up); fc(K, f ? [A, C, D] : [B, C, D], f ? c2 : col, up); } };
    // the whole bonnet: carbon's weave (finer on Visoki), a bare metal's in one shade
    // (num [xa, xb, zw, r]: a start number lying on the bonnet: the panel around its field, not over it; r: up to its disc, round,
    // where the bonnet's top comes up to the disc's height)
    const panel = (c1, c2) => { skinned = true; const NX = K.hi ? 10 : 5, NZ = K.hi ? 8 : 4, N = m.num; if (!N) return top(X0, X1, -W, W, c1, 0.005, NX, NZ, c2);
      const nx = (a, b) => Math.max(1, Math.round(NX * (b - a) / (X1 - X0))), nz = Math.max(1, Math.round(NZ * (W - N[2]) / (2 * W)));
      top(X0, N[0], -W, W, c1, 0.005, nx(X0, N[0]), NZ, c2); top(N[1], X1, -W, W, c1, 0.005, nx(N[1], X1), NZ, c2);
      top(N[0], N[1], -W, -N[2], c1, 0.005, nx(N[0], N[1]), nz, c2); top(N[0], N[1], N[2], W, c1, 0.005, nx(N[0], N[1]), nz, c2);
      if (N[3]) { const xm = (N[0] + N[1]) / 2, k = K.hi ? 24 : 16, q = (i) => { const a = i / k * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = Math.max(Math.abs(c), Math.abs(s));
          return [pt(xm + N[3] * c, N[3] * s, 0.005), pt(xm + ((N[1] - N[0]) / 2 + 0.008) * c / e, (N[2] + 0.008) * s / e, 0.0042)]; };   // (its outer edge just under the panel's: no gap at the joint)
        for (let i = 0; i < k; i++) { const [a, d] = q(i), [b, e] = q(i + 1); if (c2) { fc(K, [a, b, e], i % 2 ? c1 : c2, up); fc(K, [a, e, d], i % 2 ? c2 : c1, up); } else fc(K, [a, b, e, d], c1, up); } } };
    // louvres: a dark panel, k slats across it stepping up towards the back (xc its middle, len along x, wid across, at z +-zc or 0)
    const bare = (zi, f) => { const l = L; if (m.liftW != null && !skinned && zi > m.liftW) L = 0; f(); L = l; };   // (zi: its inner edge)
    const vents = (xc, len, zc, wid, k, col, slat, sc) => bare((sc && TW && TW.vz ? TW.vz : rz(zc)) - rz(wid) / 2, () => { const NC0 = NC; xc = sc && TW && TW.vx != null ? TW.vx : SX != null ? SX - 1.63 + xc : rx(xc); zc = sc && TW && TW.vz ? TW.vz : rz(zc); wid = rz(wid);
      if (m.num && !sc && SX == null) { len = Math.min(len, X1 - m.num[1] - 0.04); xc = (m.num[1] + X1) / 2; }   // (num: ahead of the number's field, not into its edge)
      for (const sd of zc ? [-1, 1] : [0]) { const z = sd * zc;
      // (a top bowed along the panel, its middle over 3 mm above the panel's chord: the panel and its frame in as many cells along it
      // (up to 4) as keep it on the paint, the slats over its middle on it instead of in the air over a panel sunk under the paint)
      const sag = Math.max(...[z - wid / 2, z + wid / 2].map(q => T(xc, q) - (T(xc - len / 2, q) + T(xc + len / 2, q)) / 2)), NC = Math.max(NC0, Math.min(4, Math.ceil(Math.sqrt(Math.max(0, sag) / 0.003))));
      top(xc - len / 2, xc + len / 2, z - wid / 2, z + wid / 2, [0.02, 0.02, 0.022], 0.008, NC, 1);
      for (let i = 0; i < k; i++) { const x = xc - len / 2 + len * (i + 0.5) / k, d = len / k * 0.22;   // (each slat leaning back over its gap)
        fc(K, [pt(x + d, z - wid / 2 + 0.008, 0.009), pt(x - d, z - wid / 2 + 0.008, 0.02), pt(x - d, z + wid / 2 - 0.008, 0.02), pt(x + d, z + wid / 2 - 0.008, 0.009)], slat || col, up); }
      if (K.hi) for (const e of [-1, 1]) top(xc - len / 2, xc + len / 2, z + e * wid / 2 - 0.006, z + e * wid / 2 + 0.006, slat || col, 0.011, NC, 1); } });   // (its frame's sides)
    // a scoop (its black mouth forward, as the stock one) or a closed bulge: xf its front, len back from there, h tall, w its half width
    // (twin: a pair, one either side of what stands through the bonnet's middle)
    const scoop = (xf, len, h, w, col, mouth) => { if (SX != null) xf += SX - X1; if (m.slen) len = Math.min(len, m.slen); w = rz(w) * (TW ? TW.k : 1); for (const zc of TW ? [-TW.z, TW.z] : [0]) { const e = TW ? 0.5 : 1;
      const ring = (x, hh, ww) => { const y = T(x, zc); return [[x, y - 0.012, zc - ww], [x, y + hh * 0.72, zc - ww + 0.012 * e], [x, y + hh, zc - ww + 0.05 * e], [x, y + hh, zc + ww - 0.05 * e], [x, y + hh * 0.72, zc + ww - 0.012 * e], [x, y - 0.012, zc + ww]]; };
      const xs = [xf, xf - len * 0.07, xf - len * 0.35, xf - len], hs = mouth ? [h, h * 1.05, h * 0.9, 0.006] : [0.004, h * 0.75, h, 0.006], wk = [1, 0.99, 0.96, 0.85];
      K.skin(xs.map((x, i) => ring(x, hs[i], w * wk[i])), col, mouth ? BP : col, col);
      if (mouth) K.grille(xf + 0.002, T(xf, zc) + h * 0.46, zc, (w - 0.04 * e) * 2, h * 0.62, { slats: K.hi ? 3 : 2, col: BP, slatCol: DK }); } };
    // the quick-release pins at the bonnet's front corners: a chrome disc lying flat, its clip
    // (pin: their z from the middle, on a top narrower than their place; lying on its slope there, not flat)
    const pins = (clip) => bare((m.pin != null ? m.pin : W - 0.1) - 0.022, () => { for (const sd of [-1, 1]) { const x = X1 - 0.07, z = sd * (m.pin != null ? m.pin : W - 0.1), c = pt(x, z, 0.006);
      if (m.pin != null) { const e = 0.01, gx = (T(x + e, z) - T(x - e, z)) / (2 * e), gz = (T(x, z + sd * 2 * e) - T(x, z)) / (sd * 2 * e), q = Math.hypot(gx, 1, gz), nn = [-gx / q, 1 / q, -gz / q];
        disc(K, c, nn, 0.022, 8, K.chrome); disc(K, add3(c, nn, 0.002), nn, 0.009, 6, DK);
        K.bar(add3(c, nn, 0.003), [x - 0.05, T(x - 0.05, z + sd * 0.03) + 0.012 + L, z + sd * 0.03], 0.0035, clip, { n: 3 }); continue; }
      disc(K, c, up, 0.022, 8, K.chrome); disc(K, add3(c, up, 0.002), up, 0.009, 6, DK);
      K.bar(add3(c, up, 0.003), [x - 0.05, T(x - 0.05, z + sd * 0.03) + 0.012, z + sd * 0.03], 0.0035, clip, { n: 3 }); } });
    // a stripe along the middle
    const stripe = (w, col) => { for (const [a, b] of m.num ? [[X0 + 0.02, m.num[0]], [m.num[1], X1 - 0.01]] : [[X0 + 0.02, X1 - 0.01]]) top(a, b, -rz(w), rz(w), col, 0.007, m.num ? NC : 2 * NC, 1); };   // (num: before and behind the number's field)
    switch (n) {
      case 1: scoop(X1 - 0.12, 0.55, 0.02, 0.24, P, false); break;                                                   // jeklena, nadomestna: a low flat bulge
      case 2: vents(1.4, 0.22, 0.42, 0.18, 5, P); break;                                                              // jeklena z režami
      case 3: panel(ALB); break;                                                                                      // aluminijasta (bare)
      case 4: panel(ALB); vents(1.4, 0.22, 0.42, 0.18, 5, ALB); break;                                                 // aluminijasta z režami
      case 5: scoop(X1 - 0.1, m.bulge || 0.7, 0.045, 0.27, P, false); break;                                                    // iz steklenih vlaken: a power bulge
      case 6: scoop(X1 - 0.1, m.bulge || 0.7, 0.045, 0.27, P, false); vents(1.38, 0.24, 0.47, 0.12, 6, P, null, 1); break;                // z režami
      case 7: scoop(X1 - 0.13, 0.5, 0.1, 0.25, P, true); break;                                                       // z zajemalko (a tall one)
      case 8: scoop(X1 - 0.13, 0.5, 0.1, 0.25, P, true); vents(1.32, 0.24, 0.47, 0.12, 6, P, null, 1); break;                  // z režami in zajemalko
      case 9: panel(HC, CW); break;                                                                                 // karbonska
      case 10: panel(HC, CW); vents(1.4, 0.22, 0.42, 0.18, 5, HC); break;                                             // karbonska z režami
      case 11: panel(HC, CW); scoop(X1 - 0.13, 0.48, 0.085, 0.24, HC, true); break;                                 // karbonska z zajemalko
      case 12: panel(DRY[0], DRY[1]); break;                                          // karbonska, suha (glossier, its weave crisper)
      case 13: stripe(0.2, TN.line || BP); pins(RED); break;                                                                     // dirkalna hauba: the black anti-glare stripe, pins
      case 14: vents(1.36, 0.3, 0.38, 0.22, 7, GR); pins(RED); break;                                             // dirkalna z režami: the big extractors
      case 15: scoop(X1 - 0.12, 0.5, 0.11, 0.27, BP, true); pins(RED); break;                                        // dirkalna z zajemalko
      case 16: panel(HC, CW); vents(1.3, 0.26, 0.4, 0.16, 6, HC, null, 1); scoop(X1 - 0.12, 0.42, 0.09, 0.2, HC, true); pins(RED); break;   // motošport
    }
  }

  // ================================================================ maska: the grille between the head lamps, in place of the stock one
  function maska(K, n, m) {
    const P = K.paint, xAt = (y) => m.x - (y - m.y0) * m.lean, YC = m.yc, fw = [1, 0, 0];
    // a polygon on the face [[z, y] ...], off in front of it
    const f = (pts, col, off) => fc(K, pts.map(([z, y]) => [xAt(y) + off, y, z]), col, fw);
    const rect = (z0, y0, z1, y1, col, off) => f([[z0, y0], [z1, y0], [z1, y1], [z0, y1]], col, off);
    // a bar from (z0, y0) to (z1, y1), w wide
    const bar = (z0, y0, z1, y1, w, col, off) => { const dz = z1 - z0, dy = y1 - y0, l = Math.hypot(dz, dy) || 1, oz = -dy / l * w / 2, oy = dz / l * w / 2;
      f([[z0 + oz, y0 + oy], [z1 + oz, y1 + oy], [z1 - oz, y1 - oy], [z0 - oz, y0 - oy]], col, off); };
    // the grille's box: its opening (w x h round the middle), its back dark, a frame round it (fr wide)
    let G = null;
    const open = (w, h, back, frame, fr) => { G = { z0: -w / 2, z1: w / 2, y0: YC - h / 2, y1: YC + h / 2 };
      rect(G.z0, G.y0, G.z1, G.y1, back || HOLE, 0.003);
      if (frame) { const t = fr || 0.012; rect(G.z0 - t, G.y1, G.z1 + t, G.y1 + t, frame, 0.008); rect(G.z0 - t, G.y0 - t, G.z1 + t, G.y0, frame, 0.008);
        rect(G.z0 - t, G.y0, G.z0, G.y1, frame, 0.008); rect(G.z1, G.y0, G.z1 + t, G.y1, frame, 0.008); } };
    // a line clipped to the opening (Liang-Barsky), drawn as a bar
    const clipBar = (z0, y0, z1, y1, w, col, off) => { let t0 = 0, t1 = 1; const dz = z1 - z0, dy = y1 - y0;
      for (const [p, q] of [[-dz, z0 - G.z0], [dz, G.z1 - z0], [-dy, y0 - G.y0], [dy, G.y1 - y0]]) { if (p === 0) { if (q < 0) return; continue; } const t = q / p; if (p < 0) t0 = Math.max(t0, t); else t1 = Math.min(t1, t); }
      if (t1 - t0 > 0.05) bar(z0 + dz * t0, y0 + dy * t0, z0 + dz * t1, y0 + dy * t1, w, col, off); };
    // a diamond mesh (bars at +-a, step apart), a square one (k across, j up), slats (k, horizontal), slots (k, upright), a honeycomb
    const diamond = (step, w, col) => { const h = G.y1 - G.y0, s = h / Math.tan(0.75); for (let z = G.z0 - s; z < G.z1 + step; z += step) { clipBar(z, G.y0, z + s, G.y1, w, col, 0.005); clipBar(z + s, G.y0, z, G.y1, w, col, 0.0055); } };
    const square = (k, j, w, col) => { for (let i = 1; i < k; i++) { const z = G.z0 + (G.z1 - G.z0) * i / k; rect(z - w / 2, G.y0, z + w / 2, G.y1, col, 0.005); }
      for (let i = 1; i < j; i++) { const y = G.y0 + (G.y1 - G.y0) * i / j; rect(G.z0, y - w / 2, G.z1, y + w / 2, col, 0.0055); } };
    const slats = (k, th, col, hi) => { for (let i = 0; i < k; i++) { const y = G.y0 + (G.y1 - G.y0) * (i + 0.5) / k; rect(G.z0, y - th / 2, G.z1, y + th / 2, col, 0.006); if (hi && K.hi) rect(G.z0, y + th / 2 - 0.003, G.z1, y + th / 2, hi, 0.0065); } };
    const slots = (k, w, col) => { for (let i = 0; i <= k; i++) { const z = G.z0 + (G.z1 - G.z0) * i / k; rect(z - w / 2, G.y0, z + w / 2, G.y1, col, 0.006); } };
    const comb = (r, col) => { const dz = r * 1.75, dy = r * 1.52;   // (hexagons, their flat sides up; rows staggered)
      for (let y = G.y0 + r; y <= G.y1 - r * 0.85; y += dy) { const odd = Math.round((y - G.y0 - r) / dy) % 2;
        for (let z = G.z0 + r + (odd ? dz / 2 : 0); z <= G.z1 - r; z += dz) f(Array.from({ length: 6 }, (_, i) => { const a = i / 6 * Math.PI * 2 + Math.PI / 6; return [z + Math.cos(a) * r, y + Math.sin(a) * r]; }), col, 0.005); } };
    const W0 = m.w, H0 = m.h, Hs = m.hs || 0.075, HOLE = [0.03, 0.03, 0.035], CFD = [0.12, 0.125, 0.135], CR = (K.hi ? 0.017 : 0.022) * (m.comb || 1);   // (the full room; a slim grille as the stock one; CR: the honeycomb's cells)
    switch (n) {
      case 1: open(W0 * 0.98, Hs, null, BP, 0.01); diamond(0.05, 0.006, [0.13, 0.13, 0.14]); break;                       // črna mreža (slim)
      case 2: open(W0 * 0.96, H0 * 0.8, [0.14, 0.14, 0.15], BP, 0.012); comb(CR, HOLE); break;         // satasta
      case 3: open(W0 * 0.96, H0 * 0.8, null, BP, 0.012); square(K.hi ? 12 : 8, K.hi ? 5 : 4, 0.005, [0.2, 0.2, 0.21]); break;   // mrežasta
      case 4: open(W0 * 0.98, H0 * 0.7, null, [0.02, 0.02, 0.022], 0.012); slats(3, 0.018, [0.035, 0.035, 0.04], [0.32, 0.33, 0.36]); break;   // sijajno črna
      case 5: open(W0 * 0.96, H0 * 0.8, null, AL, 0.012); diamond(0.045, 0.007, AL); break;                               // aluminijasta mreža
      case 6: open(W0 * 0.98, H0 * 0.8, null, K.chrome, 0.014); slats(4, 0.016, K.chrome); break;                         // kromirana
      case 7: open(W0 * 0.96, H0 * 0.8, null, K.chrome, 0.01); square(K.hi ? 14 : 9, K.hi ? 6 : 4, 0.006, [0.86, 0.87, 0.9]); break;   // nerjaveča mreža
      case 8: open(W0 * 0.98, H0 * 0.8, null, P, 0.016); slats(3, 0.016, P); break;                                      // v barvi avta
      case 9: open(W0 * 0.96, H0 * 0.8, null, CF2, 0.02); diamond(0.045, 0.006, [0.13, 0.13, 0.14]); break;               // karbonski okvir
      case 10: open(W0 * 0.98, H0 * 0.8, CF, CF2, 0.012); slots(K.hi ? 9 : 6, 0.022, [0.15, 0.155, 0.165]); slats(2, 0.014, [0.15, 0.155, 0.165]); break;   // karbonska (the weave's ribs)
      case 11: open(W0 * 0.96, H0 * 0.8, null, CF, 0.02); square(K.hi ? 12 : 8, K.hi ? 5 : 4, 0.005, [0.6, 0.61, 0.64]); break;   // karbonska z mrežo
      case 12: open(W0 * 0.98, H0 * 0.8, null, CF2, 0.012); slots(K.hi ? 11 : 7, 0.026, CF); break;                          // karbonska z režami
      case 13: open(W0 * 0.96, H0 * 0.8, CFD, CFD, 0.016); comb(CR, HOLE); break;   // suhi karbon
      case 14: open(W0 * 0.98, Hs, null, ICE, 0.006); diamond(0.05, 0.006, [0.13, 0.13, 0.14]); break;                    // s svetlečim robom (a slim one, its edge lit)
      case 15: open(W0, H0, null, CFD, 0.012); square(K.hi ? 8 : 6, 3, 0.008, CFD); break;   // suhi karbon, dirkalna (the widest opening)
      case 16: open(W0 * 0.96, H0 * 0.8, CFD, CFD, 0.016); comb(CR, HOLE);   // suhi karbon s svetlobo
        rect(G.z0, G.y0 - 0.004, G.z1, G.y0, ICE, 0.0095); break;
    }
  }

  // ================================================================ zmigavci: the indicators (front, the fenders' repeaters; the mirrors' and
  // the rear's on the options that have them), in place of the stock amber lenses
  function zmigavci(K, n, m) {
    const F = m.front, S = m.side, R = m.rear, MI = m.mirror, CH = K.chrome;
    const CLEAR = [0.9, 0.91, 0.93], SMK = [0.2, 0.2, 0.22];
    // a lamp on a face: dir 'x' (the front), '-x' (the rear), 'z' / '-z' (a side): its lens a rounded rectangle w x h (r its corners),
    // a frame (fr wide) behind it; inside it k segments (sequential: dim in, bright out), bulbs or LED dots
    const pane = (x, y, z, w, h, col, dir, o, off, round) => { const s = dir[0] === '-' ? -1 : 1, ax = dir.slice(-1), r = Math.min(w, h) * 0.45, P = [];   // (round: its corners rounded, on Visoki)
      if (round && K.hi) { for (const [cu, cv, a0] of [[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]]) for (let i = 0; i <= 2; i++) { const a = (a0 + 45 * i) * Math.PI / 180; P.push([cu * (w / 2 - r) + Math.cos(a) * r, cv * (h / 2 - r) + Math.sin(a) * r]); } }
      else P.push([w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2], [w / 2, -h / 2]);
      const d = off || 0; fc(K, P.map(([u, v]) => ax === 'x' ? [x + s * d, y + v, z + u] : [x + u, y + v, z + s * d]), col, ax === 'x' ? [s, 0, 0] : [0, 0, s], o); };
    const lamp = (x, y, z, w, h, dir, o, L) => {
      if (L.frame) pane(x, y, z, w + 0.012, h + 0.012, L.frame, dir, o, 0, true);
      pane(x, y, z, w, h, L.lens, dir, o, 0.001, true);
      const s = dir[0] === '-' ? -1 : 1, ax = dir.slice(-1), outS = Math.sign(z) || 1, at = (u, v, du, dv, col) => {   // (u: along it, out from the car's middle (front, rear) or forward (a side))
        const uu = ax === 'x' ? outS * u : s * u; pane(ax === 'x' ? x : x + uu, y + v, ax === 'x' ? z + uu : z, du, dv, col, dir, o, 0.002); };
      if (L.seq) { const k = L.seq; for (let i = 0; i < k; i++) { const t = (i + 0.5) / k, c = [AMB2[0] + (AMB[0] - AMB2[0]) * t, AMB2[1] + (AMB[1] - AMB2[1]) * t, AMB2[2] + (AMB[2] - AMB2[2]) * t];
        const q = L.drl ? 0.42 : L.grow ? 0.22 + 0.6 * t : L.low ? 0.3 : 0.62;   // (grow: the segments taller outwards, low: a slim line of them)
        at(-w / 2 + w * t, L.drl ? -h * 0.18 * L.drl : 0, w / k * 0.8, h * q, c); } }
      else if (L.leds) { const k = L.leds; for (let i = 0; i < k; i++) at(-w / 2 + w * (i + 0.5) / k, 0, Math.min(h * 0.5, w / k * 0.6), h * 0.5, L.dot || AMB); }
      else if (L.bulb) at(w * 0.1, 0, h * 0.62, h * 0.62, L.bulb);
      if (L.drl) at(0, h * 0.3 * L.drl, w * 0.94, h * 0.2, WHITE); };   // (drl 1: the white line over the amber, -1: under it)
    // the option: the front's look, the repeater's (on the fenders, or on the mirrors), the rear's (k: segments; null: none)
    const looks = [
      { lens: AMB, rib: true }, { lens: CLEAR, bulb: AMB }, { lens: SMK, bulb: AMB2 }, { lens: AMB, frame: CH },
      { lens: CLEAR, leds: 4 }, { lens: SMK, leds: 4 }, { lens: CLEAR, leds: 4, mirror: true }, { lens: CLEAR, leds: 4, frame: CH },
      { lens: [0.14, 0.14, 0.15], seq: 5 }, { lens: [0.3, 0.3, 0.33], seq: 5, low: true }, { lens: [0.14, 0.14, 0.15], seq: 3, rear: true }, { lens: [0.14, 0.14, 0.15], seq: 6, drl: 1 },
      { lens: CLEAR, leds: 7, rear: true }, { lens: [0.14, 0.14, 0.15], seq: 6, grow: true, rear: true }, { lens: [0.14, 0.14, 0.15], seq: 4, drl: -1, rear: true }, { lens: SMK, seq: 6, drl: 1, rear: true, mirror: true, frame: CH }];
    const L = looks[n - 1]; if (!L) return;
    const seqLike = L.seq || L.leds, fw = seqLike ? F.w * 1.12 : F.w, fh = L.drl ? F.h * 1.2 : seqLike ? F.h * 0.8 : F.h;
    for (const sd of [-1, 1]) {
      const fo = { part: F.parts ? F.parts[sd < 0 ? 0 : 1] : F.part };   // (front.parts [left, right]: each in its own, as on MIŠKA's wings)
      lamp(F.x, F.y, sd * F.z, fw, fh, 'x', fo, L);
      if (L.rib && K.hi) for (const v of [-0.3, 0.3]) pane(F.x, F.y + v * fh, sd * F.z, fw * 0.96, 0.004, AMB2, 'x', fo, 0.002);
      // the repeater: an amber lens as stock on the first four, a slim LED or sequential strip after them; on the mirrors instead (7, 16)
      const sz = sd * S.z, sdir = sd < 0 ? '-z' : 'z', so = { host: S.hosts ? S.hosts[sd < 0 ? 0 : 1] : S.host };   // (side.hosts [left, right]: each repeater on its own fender, GOZDAR's)
      if (L.mirror && MI) { const mp = MI.parts ? { part: MI.parts[sd < 0 ? 0 : 1] } : {}, k = L.seq ? 4 : 3, w = MI.w || 0.11;
        pane(MI.x, MI.y, sd * MI.z, w, 0.016, [0.14, 0.14, 0.15], 'x', mp, 0);
        for (let i = 0; i < k; i++) pane(MI.x, MI.y, sd * (MI.z - w / 2 + w * (i + 0.5) / k), w / k * 0.8, 0.01, i === k - 1 ? AMB : AMB2, 'x', mp, 0.0015); }
      else if (n <= 4) lamp(S.x, S.y, sz, 0.065, 0.026, sdir, so, { lens: L.lens, frame: L.frame, bulb: L.bulb });
      else lamp(S.x, S.y, sz, L.seq ? 0.12 : 0.09, 0.016, sdir, so, { lens: L.lens, frame: L.frame, seq: L.seq ? 4 : 0, leds: L.seq ? 0 : 3 });
      if (L.rear && R) lamp(R.x, R.y, sd * R.z, 0.15, 0.026, '-x', R.hosts ? { host: R.hosts[sd < 0 ? 0 : 1] } : { part: R.part }, { lens: L.lens, seq: L.seq || 0, leds: L.seq ? 0 : L.leds });
    }
  }

  // ================================================================ relijske_luci: the extra lamps (none stock): two on the bumper, four
  // in front of the grille, a light bar on the roof or in the lower intake, a pod over the nose
  DELI.noseLamps = (n) => !!n && (n <= 8 || n >= 13);   // (the rally lamps in front of the nose, on the bumper or over it: vlecne_kljuke's underLamps, behindLamps)
  DELI.podLamps = (n) => !!n && n >= 13;   // (the pods over the bumper's face: vlecne_kljuke's underPod)
  function relijske(K, n, m) {
    const P = K.paint, o = { part: m.part || 'bumperF' }, ob = { part: 'body' }, fw = [1, 0, 0], CH = K.chrome;
    const WARM = [1, 0.96, 0.82], COOL = [0.9, 0.95, 1], YEL = [1, 0.82, 0.2], LED = [0.86, 0.92, 1];
    const [bx, by, bz] = m.bumper, [nx, ny] = m.nose, [ix, iy, iw, ih] = m.intake, [rx, rw, ry] = m.roof, [px, py0, py1, pw] = m.pod;
    // a lamp facing forward on a bracket down to the bumper (or the bar's tube): y0 the bracket's foot
    const front = (x, y, z, r, lens, rim, house, y0, q) => { lamp(K, [x, y, z], fw, r, house || BP, lens, rim, o, q);
      if (y0 != null) K.box(x - 0.03, y0, z, 0.03, y - r * 0.6 - y0, 0.025, 0, DK, null, false, o); };
    // the light bar's housing (x its front, y its foot, w its half width), its cells across the front
    const bar = (x, y, w, h, k, cell, oo) => { K.box(x - 0.035, y, 0, 0.07, h, w * 2, 0, BP, [0.12, 0.12, 0.13], false, oo);
      for (let i = 0; i < k; i++) K.rect(x + 0.0008, y + h / 2, -w + 0.02 + (2 * w - 0.04) * (i + 0.5) / k, (2 * w - 0.04) / k * 0.82, h * 0.6, cell, Object.assign({ dir: 'x' }, oo));
      if (K.hi) K.rect(x + 0.0012, y + h * 0.88, 0, w * 2 - 0.03, 0.006, CH, Object.assign({ dir: 'x' }, oo)); };
    const topR = (x, z) => ry != null ? ry : K.topY(x, z);   // (ry: the header the bar's feet stand on, an open car's)
    const roofBar = (w, k, cell) => { const y = topR(rx, 0) + 0.035;
      for (const sd of [-1, 1]) { const z = sd * (m.roofFeet != null ? Math.min(w * 0.6, m.roofFeet) : w * 0.6); K.box(rx - 0.04, topR(rx - 0.04, z) - 0.006, z, 0.05, y - topR(rx - 0.04, z) + 0.006, 0.03, 0, BP, null, false, ob); }
      bar(rx + 0.03, y, w, 0.065, k, cell, ob); return y; };
    // the pod over the nose: a plate leaning back with the face, k lamps across it (rows: 1 or 2)
    const pod = (col, lamps, r, lens, rim, heat) => { const xa = px + 0.025, xb = px + 0.025 - (py1 - py0) * 0.067;
      K.plate([[xa, py0, -pw], [xa, py0, pw], [xb, py1, pw - 0.04], [xb, py1, -pw + 0.04]], 0.02, col, o);
      for (const [z, y, rr] of lamps) { const x = xa - (y - py0) * 0.067 + 0.012; lamp(K, [x + 0.03, y, z], fw, rr || r, BP, lens, rim, o, { d: 0.04, back: false });
        if (heat) { const k = K.hi ? 4 : 2; for (let i = 0; i < k; i++) K.rect(x + 0.0335, y - (rr || r) * 0.55 + (rr || r) * 1.1 * (i + 0.5) / k, z, (rr || r) * 1.4, 0.003, [0.95, 0.5, 0.15], o); } }
      if (K.hi) for (const sd of [-1, 1]) K.rect(xb + 0.004, py1 - 0.01, sd * (pw - 0.06), 0.03, 0.02, DK, o); };   // (its straps over the bonnet's edge)
    const row = (k, y, w, r) => Array.from({ length: k }, (_, i) => [-w + 2 * w * i / (k - 1), y, r]);
    switch (n) {
      case 1: case 2: case 3: case 4: {   // dve luči na odbijaču: halogen, brighter (chrome), LED (cool, black rim), yellow LED
        const lens = n === 4 ? YEL : n === 3 ? LED : WARM, rim = n === 1 ? DK : n === 2 ? CH : BP, r = n >= 3 ? 0.07 : 0.078;
        for (const sd of [-1, 1]) front(bx + 0.056, by, sd * bz, r, lens, rim, null, by - 0.075); break; }   // (the housing's back on the bumper's face)
      case 5: case 6: case 7: case 8: {   // štiri pred masko na cevi (LED, yellow, covers)
        const lens = n === 7 ? YEL : n === 6 ? LED : WARM, rim = n === 5 ? CH : BP, y = ny, x = nx + 0.11, r = 0.08;
        K.cyl([x - 0.06, y - r - 0.03, -0.52], [x - 0.06, y - r - 0.03, 0.52], 0.014, CH, Object.assign({ n: 6 }, o));   // (the bar across the nose)
        const fb = m.foot != null ? m.foot - 0.13 : m.bumper[1];   // (foot: the bumper's top they stand on; else 13 cm over the bumper lamps' middle, KOLIBRI's)
        for (const sd of [-1, 1]) K.box(x - 0.08, fb + 0.13, sd * (m.feet || 0.5), 0.03, y - r - 0.03 - fb - 0.13, 0.03, 0, DK, null, false, o);   // (its feet on the bumper)
        for (const z of [-0.39, -0.13, 0.13, 0.39]) front(x, y, z, r, lens, rim, null, y - r - 0.03, n === 8 ? { cover: BP } : null);
        break; }
      case 9: roofBar(0.42, K.hi ? 10 : 6, LED); break;                                          // letev na strehi
      case 10: bar(ix + 0.012, iy - 0.025, iw * 0.38, 0.05, K.hi ? 12 : 8, LED, o); break;        // LED-letev v maski (the lower intake)
      case 11: roofBar(0.6, K.hi ? 14 : 8, LED); break;                                          // široka letev
      case 12: { const y = roofBar(0.45, K.hi ? 10 : 6, LED);                                     // letev s stranskimi: lamps at its ends, turned out into the bend
        for (const sd of [-1, 1]) { const a = 0.6, ax = [Math.cos(a), 0, sd * Math.sin(a)]; lamp(K, [rx + 0.03, y + 0.034, sd * 0.5], ax, 0.04, BP, LED, CH, ob, { d: 0.04 }); } break; }
      case 13: pod(BP, row(4, (py0 + py1) / 2, pw - 0.15, 0.09), 0.09, WARM, CH); break;          // relijski, 4 luči
      case 14: pod(BP, row(6, (py0 + py1) / 2, pw - 0.1, 0.07), 0.07, WARM, CH); break;          // relijski, 6 luči
      case 15: pod(BP, row(4, (py0 + py1) / 2, pw - 0.15, 0.09), 0.09, [1, 0.93, 0.78], BP, true); break;   // z ogrevanjem: the heater's wires on the lenses
      case 16: pod(P, row(4, (py0 + py1) / 2, pw - 0.15, 0.095), 0.095, COOL, CH); break;         // tovarniški (in the body's paint)
    }
  }

  // (m.v: the vehicles without a car's foot, js/deli/spojlerji.js)
  ['spojler_spredaj', 'spojler_strani', 'spojler_zadaj'].forEach((id, el) => DELI.add(id, (K, n, m, M) => (DELI.noga && DELI.noga[m.v] || spojler)(K, n, m, M, el)));
  DELI.add('hauba', hauba);
  DELI.add('maska', maska);
  DELI.add('zmigavci', zmigavci);
  DELI.add('relijske_luci', relijske);
})();
