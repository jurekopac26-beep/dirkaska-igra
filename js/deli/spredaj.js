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
             with no floor behind its face, GOZDAR's: less), canY: the lower canard's height on the bumper's corners (0.3; a high nose's) }
     hauba: { x0, x1: the bonnet's top from the cowl to its front edge, w: its half width (its shut lines), bulge: the power bulge's length
       (options 5, 6; 0.7, a short bonnet's less: it stops before the cowl), rel: true (the louvres, bulges and stripe where KOLIBRI's are from
       its front edge, across as wide for its half width), cells: a curved top's (the louvres' panels, their frames and the stripe in that
       many times the cells along it: they follow it; 1), top: [[x, wt, yt, cr] ...] (a bonnet that is a loft of its own, a truck's
       tilting front: its top's rows from the cowl to the nose, in place of the main loft's K.topY), twin: { z, k, vz, vx } (something stands
       through the bonnet's middle, GOLJAT's blower: the scoops and bulges a pair at +-z, k times as wide; vz: the louvres' middle across
       in the options that have both, outside the pair; vx: their middle along, where the pair covers their own place: ZRCALNI VLAK's behind its number), knees [x ...]: the top's kinks along x between x0 and x1 (the panels', the louvres' and the stripe's skins cut there: a cell across one would lie under the paint), num [xa, xb, zw]: the field of a start number lying on the bonnet, left open in the panels, paint: K => the painted options' colour on a vehicle that is not in the player's (K.paint) }: in the bonnet's part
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
  // and the bulb in it. o: { part, host }; q: { d (the housing's depth), k (segments), cover (a cover's colour over the lens), open (no back: it is hidden) }
  const lamp = (K, c, ax, r, house, lens, rim, o, q) => { q = q || {}; const k = q.k || seg(K, 12);
    K.cyl(add3(c, ax, -(q.d || 0.05)), add3(c, ax, -0.002), r, house, Object.assign({ n: k, capA: q.open ? null : house, capB: null }, o));
    disc(K, add3(c, ax, 0.0005), ax, r, k, rim, o);
    if (q.cover) { disc(K, add3(c, ax, 0.004), ax, r * 0.93, k, q.cover, o); return; }
    disc(K, add3(c, ax, 0.002), ax, r * 0.84, k, lens, o);
    if (K.hi) { disc(K, add3(c, ax, 0.0028), ax, r * 0.42, Math.max(6, k - 4), [Math.min(1, lens[0] * 0.8 + 0.2), Math.min(1, lens[1] * 0.8 + 0.2), Math.min(1, lens[2] * 0.8 + 0.2)], o);
      disc(K, add3(c, ax, 0.0036), ax, r * 0.14, 6, [1, 0.98, 0.9], o); } };

  // ================================================================ aero: the kit round the car's foot (the bumpers' lips, the skirts, the
  // diffuser, the arches' flares), in place of the stock lips under the bumpers
  DELI.skirts = (n) => !!n && n !== 1 && n !== 4;   // (the aero options with skirts along the sills: lovilci_blata's front flaps ahead of them)
  DELI.frontLip = (n) => !!n && n !== 2 && n !== 4;   // (the aero options with a lip or a splitter under the front: vlecne_kljuke's behindLip)
  // stock lips the mounts do not name: in front [back edge, front edge, foot, half width], the valance at the rear [cx, foot, length, height, width] (a ramp: a sixth number, how far it rises to its back edge),
  // the sills [x0, x1, foot, height, inner z, thickness]
  const LIPS = { zmaj: [[1.84, 2.16, 0.12, 0.93], [-2.09, 0.16, 0.13, 0.05, 0.68]], sakal: [null, [-2.2, 0.24, 0.2, 0.09, 0.88]], merjasec: [[2.19, 2.49, 0.24, 0.98], [-2.46, 0.15, 0.14, 0.14, 1.4]], ris: [[1.97, 2.27, 0.23, 0.95], [-2.19, 0.16, 0.22, 0.14, 1.6]], kondor: [[2.16, 2.44, 0.15, 0.95], [-2.34, 0.15, 0.14, 0.14, 1.4]],
    skorpijon: [[1.9, 2.38, 0.13, 0.82], [-2.12, 0.142, 0.448, 0.02, 1.5, 0.205]], postri: [null, [-1.97, 0.17, 0.26, 0.06, 1.1], [-0.92, 0.68, 0.16, 0.08, 0.845, 0.05]], gams: [[1.96, 2.16, 0.2, 0.87]], kuna: [[1.82, 2.06, 0.22, 0.88]] };
  const FLW = { panter: 0.045 };   // (the rear arches' flares narrower: a window comes down beside them)
  // A lorry's own kit (m.truck: face = the bumper's front, side = its half width, skirt = its own skirts' [middle x, length, foot, top, z, thickness]). 1: a chin under
  // the bumper, in the body's colour; 7: a deeper one on a splitter, a mouth in it, the skirts down to a blade, fairings behind the cab's sides, a small diffuser; 16: all in
  // carbon and the largest: the splitter between end plates, fins at the bumper's corners, skirts on a shelf, fairings to the roof, a deep diffuser with strakes
  function aeroTruck(K, n, m) {
    const P = K.paint, { face, side, skirt: [sx, sl, sy, , sz] } = m.truck, big = n >= 16, C = big ? CF2 : P, wv = (i) => i % 2 ? CF : CF2;
    const nose = (y, d, e, xr) => { const h = [[xr, side + e], [face - 0.105 + d * 0.4, side + e], [face - 0.012 + d * 0.85, side - 0.06 + e * 0.6 + d * 0.15], [face + 0.005 + d, side - 0.22]];
      return [...h.map(([x, z]) => [x, y, z]), ...h.reverse().map(([x, z]) => [x, y, -z])]; };
    const [y0, d0, e0] = n < 7 ? [0.22, 0.07, 0.02] : big ? [0.14, 0.05, 0.04] : [0.18, 0.08, 0.03];
    K.part(m.partF || 'bumperF', () => {
      K.skin([nose(0.47, 0.004, 0.006, 2.46), nose(y0, d0, e0, 2.46)], big ? (k, e) => wv(e) : P, null, n < 7 ? DK : null);
      if (n < 7) return;
      const at = (y) => face + 0.013 + (d0 - 0.004) * (0.47 - y) / (0.47 - y0), mouth = (za, zb, ya, yb) => fc(K, [[at(ya), ya, za], [at(ya), ya, zb], [at(yb), yb, zb], [at(yb), yb, za]], BP, [1, 0, 0]);
      if (big) for (const s of [-1, 0, 1]) mouth(s * 0.62 - 0.27, s * 0.62 + 0.27, 0.2, 0.43); else mouth(-0.62, 0.62, 0.24, 0.4);
      K.plate(nose(y0, big ? 0.32 : 0.2, big ? 0.09 : 0.05, 2.42), 0.035, DK);
      if (big) for (const s of [-1, 1]) {
        K.endplate([[2.44, y0 - 0.03], [face + 0.27, y0 - 0.03], [face + 0.2, y0 + 0.24], [2.72, y0 + 0.2]], s * (side + 0.095), 0.022, CF);
        K.plate([[2.46, 0.58, s * (side - 0.02)], [2.9, 0.7, s * (side - 0.05)], [2.84, 0.7, s * (side + 0.15)], [2.46, 0.58, s * (side + 0.15)]], 0.022, CF);
      }
    });
    if (n < 7) return;
    for (const s of [-1, 1]) {
      K.part(s < 0 ? 'skirtL' : 'skirtR', () => { const f = big ? 0.15 : 0.21, out = big ? 0.2 : 0.11;
        K.box(sx, f, s * (sz + 0.004), sl, sy - f + 0.02, 0.046, 0, C, null, true); K.box(sx, f - 0.024, s * (sz - 0.02 + out / 2), sl + 0.03, 0.026, out, 0, DK);
        const x = sx - sl / 2 + 0.16; if (big) K.endplate([[x - 0.15, f], [x + 0.15, f], [x + 0.05, f + 0.2], [x - 0.15, f + 0.2]], s * (sz + out - 0.04), 0.02, CF); });
      K.part('body', () => { const xr = big ? 0.12 : 0.4, yt = big ? 2.6 : 2.3, f = big ? 0.075 : 0.02, z0 = 1.252, zt = (y) => z0 - Math.max(0, y - 1.96) * 0.106, xt = xr + (big ? 0.16 : 0.08);
        K.plate([[0.96, 1.22, s * z0], [xr, 1.22, s * (z0 + f)], [xr, 1.96, s * (z0 + f)], [0.96, 1.96, s * z0]], 0.022, C);
        K.plate([[0.96, 1.96, s * z0], [xr, 1.96, s * (z0 + f)], [xt, yt, s * (zt(yt) + f)], [0.96, yt, s * zt(yt)]], 0.022, C); });
    }
    K.part('bumperR', () => { const w = big ? 0.76 : 0.6, xa = big ? -2.42 : -2.6, xb = big ? -3.08 : -2.98, ya = big ? 0.22 : 0.3, yb = big ? 0.39 : 0.37;
      K.plate([[xa, ya, -w], [xb, yb, -w], [xb, yb, w], [xa, ya, w]], 0.024, DK);
      for (const s of [-1, 1]) K.box(-2.84, 0.33, s * 0.45, big ? 0.1 : 0.06, 0.36, 0.03, 0, DK);
      if (big) for (const z of [-w, -0.27, 0.27, w]) K.endplate([[xa, ya - 0.02], [xb + 0.02, ya + 0.02], [xb, yb + 0.02], [xa, ya + 0.02]], z, 0.02, CF); });
  }
  function aero(K, n, m, M) {
    if (m.truck) return aeroTruck(K, n, m);
    const P = K.paint, xf = m.xf, xr = m.xr, W = m.w, yf = m.yf, yr = m.yr, s0 = m.sill ? m.sill[0] : 0, s1 = m.sill ? m.sill[1] : 0, ws = m.ws, ys = m.ys;
    // the exhaust's tips (the fitted one's, else the stock one: exh): a centre exit's cut-out (cx, its half width: the diffuser's gap), the side ones
    const ex = K.fitted && K.fitted.auspuh, ma = M && M.def.mounts && M.def.mounts.auspuh, TP = ex && ma && DELI.tips ? DELI.tips(ex, ma, M.id) : m.exh ? [[m.exh[0], m.exh[1]]] : [];
    // (tips near the middle, |z| under 0.15: a centre exit, the diffuser's gap round them; JASTREB's twin pipes under the plate, stock or fitted there)
    // (of the fitted ones those a diffuser 32 cm wide would not fit in between, too: twin pipes close to the middle)
    const mid = (t) => ex && ma ? Math.min(...TP.filter(u => u[0] * t[0] >= 0).map(u => Math.abs(u[0]) - u[1])) < 0.19 : Math.abs(t[0]) < 0.15;
    const cx = Math.max({ srsen: 0.125, hudournik: 0.13 }[M && M.id] || 0, ex && ma && !ma.mid && DELI.centreCut ? DELI.centreCut(ex) : 0, ...TP.filter(mid).map(t => Math.abs(t[0]) + t[1] + 0.01)), sideT = TP.filter(t => !mid(t));
    // (a piece across the tail between the heights y0 and y1 leaves the fitted tips out: its stretches of z0…z1 beside them)
    const clear = (z0, z1, y0, y1) => { let L = [[z0, z1]]; if (ex && ma) for (const [z, r, q = r] of TP) if (ma.y + q + 0.004 > y0 && ma.y - q - 0.004 < y1) L = L.flatMap(([a, b]) => z + r + 0.01 <= a || z - r - 0.01 >= b ? [[a, b]] : [[a, z - r - 0.01], [z + r + 0.01, b]]); return L.filter(([a, b]) => b - a >= 0.03); };
    const oF = { part: m.partF || 'bumperF' }, oR = { part: m.partR || 'bumperR' }, oS = { part: 'body' }, ez = m.exh && Math.abs(m.exh[0]) >= 0.15 ? Math.abs(m.exh[0]) - m.exh[1] - 0.03 : W;   // (ez: the rear's middle pieces end short of a side exhaust)
    const stock = (b, o) => K.box(b[0], b[1], 0, b[2], b[3], b[4], 0, BP, null, false, o);
    // the front lip under the bumper's face: d out in front of it, h under its foot (ends drawn back and thinner)
    const LI = m.lipIn != null ? m.lipIn : 0.12, lip = (col, d, h, o2) => { o2 = o2 || {}; const ring = (z, k) => [[xf - LI, yf + 0.004], [xf + 0.004, yf + 0.03], [xf + d * k, yf - h * 0.35], [xf + d * k - 0.006, yf - h * k], [xf - LI, yf - h * k + 0.008]].map(([x, y]) => [x, y, z]);   // (LI: how far in under the bumper, lipIn)
      const zs = K.hi ? [-W, -W * 0.9, -W * 0.5, W * 0.5, W * 0.9, W] : [-W, -W * 0.88, W * 0.88, W], ks = K.hi ? [0.45, 1, 1, 1, 1, 0.45] : [0.45, 1, 1, 0.45];
      K.skin(zs.map((z, i) => ring(z * 0.985, ks[i])), (k, e) => e === 2 && o2.edge ? o2.edge : col, col, col, oF); };
    // a flat splitter blade under the bumper, d out in front, with the face down to it; endplates
    const splitter = (col, d, ep, edge) => { const y = yf - 0.06, Wz = W + 0.015;
      K.plate([[xf - 0.12, y, -Wz], [xf - 0.12, y, Wz], [xf + d, y, Wz - 0.05], [xf + d, y, -Wz + 0.05]], 0.012, col, oF);
      fc(K, [[xf + 0.002, y + 0.006, -W + 0.02], [xf + 0.002, y + 0.006, W - 0.02], [xf + 0.002, yf + 0.006, W - 0.02], [xf + 0.002, yf + 0.006, -W + 0.02]], col === P ? K.shade(P, 0.5) : BP, [1, 0, 0], oF);
      if (edge) K.rect(xf + d + 0.0005, y, 0, 2 * (Wz - 0.05), 0.012, edge, oF);
      if (ep) for (const sd of [-1, 1]) K.endplate([[xf - 0.08, y + 0.006], [xf + d - 0.005, y + 0.006], [xf + d - 0.03, y + 0.06], [xf - 0.08, y + 0.1]], sd * (Wz - 0.012), 0.01, ep, oF); };
    // canards on the bumper's corners (k a side, the lower one first)
    const canards = (col, k) => { for (const sd of [-1, 1]) for (let i = 0; i < k; i++) { const y = (m.canY != null ? m.canY : 0.3) + i * 0.075;   // (canY: the lower one's height on a high nose, GOZDAR's)
      K.plate([[xf + 0.004, y, sd * (W - 0.05)], [xf + 0.004, y, sd * (W + 0.035)], [xf - 0.13, y + 0.045, sd * (W + 0.01)]], 0.008, col, oF); } };
    // the skirts along the sills between the arches: out past the side, h under the sill's foot
    const skirts = (col, out, h, line) => { if (!m.sill) return; for (const sd of [-1, 1]) { const pr = (x, k) => [[ws - 0.012, ys + 0.115], [ws + out * k, ys + 0.1], [ws + out * k + 0.004, ys + 0.012], [ws + out * k - 0.012, ys - h * k], [ws - 0.07, ys - h * k + 0.006]].map(([z, y]) => [x, y, sd * z]);
      const xs = K.hi ? [s0, s0 + 0.05, s1 - 0.05, s1] : [s0, s1], ks = K.hi ? [0.4, 1, 1, 0.4] : [1, 1];
      K.skin(xs.map((x, i) => pr(x, ks[i])), col, col, col, oS);
      if (line) { const z = sd * (ws + out + 0.0045), xa = s0 + 0.05, xb = s1 - 0.05; fc(K, [[xa, ys + 0.028, z], [xb, ys + 0.028, z], [xb, ys + 0.042, z], [xa, ys + 0.042, z]], line, [0, 0, sd], oS); } } };
    // the rear: the lips at its corners (clear of the exhaust), a diffuser in its middle with k fins
    // (the lip on the stock exhaust's side from just in of it (KOLIBRI's: the tip through it); a tip at its end: the lip short of it)
    const rearLips = (col) => { for (const sd of [-1, 1]) { let zb = W * 0.985;
      if (!(ex && ma)) for (const [z, r] of sideT) if (Math.sign(z) === sd && Math.abs(z) - r - 0.01 < zb && Math.abs(z) + r + 0.01 > zb) zb = Math.abs(z) - r - 0.01;
      const za = sd < 0 && m.exh && m.exh[0] < 0 && ez + 0.05 < zb ? ez + 0.02 : 0.36, ring = (z) => [[xr + 0.12, yr + 0.004], [xr - 0.004, yr + 0.03], [xr - 0.028, yr - 0.02], [xr - 0.02, yr - 0.045], [xr + 0.12, yr - 0.04]].map(([x, y]) => [x, y, sd * z]);
      for (const [a, b] of zb - za >= 0.03 ? clear(Math.min(sd * za, sd * zb), Math.max(sd * za, sd * zb), yr - 0.045, yr + 0.03) : []) K.skin([ring(sd * a), ring(sd * b)], col, col, col, oR); } };
    // (round a centre exit a gap g in the valance, the plate and the fins: its tips and cut-out between them, fins along its edges)
    const diffuser = (col, k, fin) => { const D = Math.min(0.36, ez), y = yr - 0.05, g = cx && cx + 0.006 < D - 0.05 ? cx + 0.006 : 0, V = W - 0.075;
      const plate = (z0, z1) => K.plate([[xr + 0.2, y, z0], [xr + 0.2, y, z1], [xr - 0.02, y + 0.075, z1], [xr - 0.02, y + 0.075, z0]], 0.01, col, oR);
      const fin_ = (z) => K.endplate([[xr + 0.17, y - 0.002], [xr + 0.04, y - 0.03], [xr - 0.026, y - 0.03], [xr - 0.02, y + 0.072]], z, 0.008, fin || col, oR);
      if (!g) { K.box(xr + 0.06, y + 0.035, 0, 0.13, 0.045, 2 * V, 0, BP, null, false, oR);   // (the valance: the diffuser's channel set into it)
        plate(-D, D); for (let i = 0; i < k; i++) fin_(-D * 0.82 + 2 * D * 0.82 * i / (k - 1)); return; }
      if (m.valY != null) { K.box(xr + 0.06, m.valY, 0, 0.13, 0.045, 2 * V, 0, BP, null, false, oR);   // (valY: the valance's foot over the tips, one across: JASTREB's twin pipes under the middle)
        plate(-D, -g); plate(g, D); for (let i = 0; i < k; i++) { const z = -D * 0.82 + 2 * D * 0.82 * i / (k - 1); if (Math.abs(z) > g + 0.04) fin_(z); } return; }
      for (const sd of [-1, 1]) K.box(xr + 0.06, y + 0.035, sd * (V + g) / 2, 0.13, 0.045, V - g, 0, BP, null, false, oR);
      plate(-D, -g); plate(g, D);
      for (let i = 0; i < k; i++) { const z = -D * 0.82 + 2 * D * 0.82 * i / (k - 1); if (Math.abs(z) > g + 0.04) fin_(z); }
      fin_(-g - 0.004); fin_(g + 0.004); };
    // the arches' flares (bolt-on, rivets on Visoki)
    const flares = (col, out) => { for (const A of K.arches) for (const sd of [-1, 1]) { const wa = A.x > 0 ? (m.wsF != null ? m.wsF : ws) : (m.wsR != null ? m.wsR : ws);   // (wsF, wsR: the front, the rear arch's side)
      K.flare(A.x, A.r - (m.archIn != null ? m.archIn : 0.012), A.r + 0.07, sd * (wa - 0.004), sd * (wa + out), col, { n: 5, y: A.y, part: 'body' });   // (archIn: its inner edge into the arch; a small arch round its tyre: less)
      if (K.hi) for (let i = 0; i < 5; i++) { const a = 0.35 + (Math.PI - 0.7) * i / 4, r = A.r + 0.035; K.rect(A.x + Math.cos(a) * r / K.sx, A.y + Math.sin(a) * r, sd * (wa + out + 0.001), 0.012, 0.012, [0.8, 0.81, 0.84], { dir: sd < 0 ? '-z' : 'z', part: 'body' }); } } };
    const keepF = () => m.lipF && stock(m.lipF, oF), keepR = () => m.lipR && stock(m.lipR, oR);   // (a car without a stock lip there: none)
    const D2 = K.shade(P, 0.5);
    // ---- the three kits on sale (1 Sprednji spojler, 7 Športni, 16 Karbonski dirkalni): each deeper, wider and longer than the one before it and than the car's stock lips
    const LP = LIPS[M && M.id] || [], GY = 0.035, l0 = LP[0] || (m.lipF ? [m.lipF[0] - m.lipF[2] / 2, m.lipF[0] + m.lipF[2] / 2, m.lipF[1], m.lipF[4] / 2] : [xf, xf, yf, W]);
    const LF = [l0[1] - xf, l0[2], l0[3]], WF = Math.max(W, LF[2] + 0.005), xB = Math.min(xf - LI, l0[0]);   // (the stock lip: out in front, its foot, its half width; xB: the kits' back edge; GY: the lowest foot over the road)
    const HX = Math.min(0.15, Math.max(0, yf - 0.3) * 0.45), foot = (h) => Math.max(GY, Math.min(yf - h - HX, LF[1] - h * 0.3)), foot2 = (h) => Math.min(ys - 0.012, Math.max(GY, ys - h)), LB = LI * 0.75;
    // a chin under the bumper from its face down and out to the edge, the ends drawn back; a fence at each end of it, up past the bumper's foot
    const apron = (col, d, y0) => { const ring = (z, k) => [[xf - LI, yf + 0.004], [xf + 0.004, yf + 0.03], [xf + d * k, y0 + (yf - y0) * 0.42], [xf + d * k + 0.006, y0], [xB, y0 + 0.008]].map(([x, y]) => [x, y, z]);
      K.skin([[-WF, 0.6], [-WF * 0.82, 1], [WF * 0.82, 1], [WF, 0.6]].map(([z, k]) => ring(z, k)), col, col, col, oF); };
    // an air dam straight down from the bumper, a flat lip out in front along its foot
    const dam = (col, d, y0) => { const ring = (z, k) => [[xf - LI, yf + 0.004], [xf + 0.006, yf + 0.03], [xf + 0.016, y0 + 0.016], [xf + d * k, y0 + 0.013], [xf + d * k, y0], [xB, y0 + 0.004]].map(([x, y]) => [x, y, z]);
      K.skin([[-WF, 0.62], [-WF * 0.84, 1], [WF * 0.84, 1], [WF, 0.62]].map(([z, k]) => ring(z, k)), col, col, col, oF); };
    const HL = DELI.lampBox(M), LG = [0.05, 0.075, 0.1][[9, 5, 6].indexOf(K.fitted.zarometi)] || 0.013;   // (the head lamps' box, and how far the fitted ones reach over it)
    const fences = (col, d, y0, up, z, th) => { if (BB && z > BB.f.z0 - 0.01 && z < BB.f.z1 + 0.01) up = Math.max(0.01, Math.min(up, BB.f.y0 - 0.004 - yf)); if (HL && z > HL[0] - LG && z < HL[1] + LG) up = Math.max(0.01, Math.min(up, HL[2] - LG - 0.004 - yf)); for (const sd of [-1, 1]) K.endplate([[xf - LB, y0], [xf + d, y0], [xf + d - 0.03, y0 + (yf + up - y0) * 0.45], [xf - LB, yf + up]], sd * z, th, col, oF); };
    // a skirt of the section pr [out past the side, up from the sill's foot], its foot at y0; a line along its edge; the fin on it ahead of the rear arch
    const skirt2 = (pr, y0, col, line, fin) => { if (!m.sill) return; for (const sd of [-1, 1]) { const Z = (o) => sd * (ws + o), sec = pr.concat([[-0.06, y0 + 0.004 - ys]]);
      K.skin([s0, s1].map(x => sec.map(([o, u]) => [x, ys + u, Z(o)])), col, col, col, oS);
      if (line) { const z = Z(line.o + 0.0012); fc(K, [[s0 + 0.02, line.y, z], [s1 - 0.02, line.y, z], [s1 - 0.02, line.y + line.h, z], [s0 + 0.02, line.y + line.h, z]], line.col, [0, 0, sd], oS); }
      if (fin) K.endplate([[s0 + 0.01, fin.y], [s0 + fin.l, fin.y], [s0 + 0.03, fin.y + fin.h]], Z(fin.o), 0.012, fin.col, oS); } };
    // the diffuser: the valance, the plate from under the floor up and out behind the bumper (out), its strakes standing under it (wedges, thin in front), k of them on each side of the middle's gap
    const ezT = Math.min(W - 0.02, ...sideT.map(t => Math.abs(t[0]) - t[1] - 0.03)), diff2 = (col, fin, D0, out, dep, k, low) => { const D = Math.max(0.16, Math.min(ex && ma ? Math.max(D0, cx + 0.18) : D0, ezT)), g = cx && cx + 0.006 < D - 0.05 ? cx + 0.006 : 0, V = W - 0.075, xb = xr - out, ya = Math.max(GY + low, yr - dep), yb = yr + 0.012, can = ex && ma && DELI.canEnd ? DELI.canEnd(ex, ma, M.id) : null,
      xa = can && can[1] > ya - 0.02 ? Math.max(xr + 0.06, Math.min(xr + 0.2, can[0] - 0.012)) : xr + 0.2,   // (it begins behind a fitted silencer as low as it)
      at = (x) => ya + (yb - ya) * (xa - x) / (xa - xb);
      const v0 = m.valY != null ? m.valY : yr - 0.015, val = Math.min(v0, at(xr) - 0.006), vh = v0 + 0.045 - val;   // (the valance reaches down to the plate)
      for (const [a, b] of g && m.valY == null ? [[-V, -g], [g, V]] : [[-V, V]]) for (const [z0, z1] of clear(a, b, val, val + vh)) K.box(xr + 0.06, val, (z0 + z1) / 2, 0.13, vh, z1 - z0, 0, BP, null, true, oR);
      for (const [z0, z1] of g ? [[-D, -g], [g, D]] : [[-D, D]]) { fc(K, [[xa, ya, z0], [xa, ya, z1], [xb, yb, z1], [xb, yb, z0]], col, [0, 1, 0], oR); fc(K, [[xa, ya - 0.01, z0], [xa, ya - 0.01, z1], [xb, yb - 0.01, z1], [xb, yb - 0.01, z0]], K.shade(col, 0.8), [0, -1, 0], oR); fc(K, [[xb, yb, z0], [xb, yb, z1], [xb, yb - 0.01, z1], [xb, yb - 0.01, z0]], fin, [-1, 0, 0], oR); }
      const strake = (z, y1) => { const t = 0.007, xf0 = xa - 0.04, yt = at(xf0), a = [xf0, yt, z], b = [xf0, yt - 0.02, z]; for (const s of [-1, 1]) fc(K, [a, b, [xb + 0.012, y1, z + s * t], [xb - 0.004, yb, z + s * t]], fin, [0, 0, s], oR); fc(K, [[xb + 0.012, y1, z - t], [xb + 0.012, y1, z + t], [xb - 0.004, yb, z + t], [xb - 0.004, yb, z - t]], fin, [-1, 0, 0], oR); };
      const z0 = g ? g + 0.006 : 0; for (let i = 0; i < k; i++) { const z = z0 + (D - 0.008 - z0) * (g ? i / (k - 1) : (i + 0.5) / (k - 0.5)), y1 = Math.max(GY, (i === k - 1 ? ya - low : ya - low * 0.55)); strake(z, y1); strake(-z, y1); } };
    // the arches' flares: a filler cap on the side (the fitted one) keeps its room beside them
    const TH = [9, 16].includes(K.fitted.vlecne_kljuke) && M && M.def.mounts.vlecne_kljuke && M.def.mounts.vlecne_kljuke.f;   // (the tow eye in front)
    const BB = blinkBox(K, M), GB = grilleBox(K, M), RL = K.fitted.relijske_luci === 1 && M && M.def.mounts.relijske_luci ? bowl(K, M, M.def.mounts.relijske_luci) : null;   // (the blinkers, the grille and the bowls fitted beside the kit)
    const mz = K.fitted.zamasek && M && M.def.mounts.zamasek, capZ = mz && DELI.capBox ? DELI.capBox(M, mz, K.fitted.zamasek) : null, caps = [capZ, BB && BB.s].filter(Boolean);
    const flares2 = (col, out, wide) => { for (const A of K.arches) { const wa = A.x > 0 ? (m.wsF != null ? m.wsF : ws) : (m.wsR != null ? m.wsR : ws), r0 = A.r - (m.archIn != null ? m.archIn : 0.012); let r1 = A.r + (A.x < 0 && M && FLW[M.id] || wide);
      const ay = A.y != null ? A.y : K.rw, room = (c) => Math.hypot(Math.max(0, Math.abs(c[0] - A.x) - c[2]) * K.sx, Math.max(0, Math.abs(c[1] - ay) - c[3])), cut = capZ && room(capZ) < A.r + 0.045;   // (a filler cap right over the arch: the flare on its side is cut out for it)
      for (const cap of caps) if (!cut || cap !== capZ) r1 = Math.max(A.r + 0.02, Math.min(r1, room(cap) - 0.008));
      const arc = (sd, a0, a1, n) => { if (a1 - a0 > 0.12) K.flare(A.x, r0, r1, sd * (wa - 0.004), sd * (wa + out), col, { n, y: A.y, a0, a1, part: 'body' }); }, E = 0.16, F = Math.PI - 0.16;
      for (const sd of [-1, 1]) { if (!cut || sd !== (mz.z < 0 ? -1 : 1)) { arc(sd, E, F, 5); continue; }
        const an = [-1, 1].flatMap(u => [-1, 1].map(v => Math.atan2(capZ[1] + v * capZ[3] - ay, (capZ[0] + u * capZ[2] - A.x) * K.sx))), g = 0.012 / A.r;
        arc(sd, E, Math.min(...an) - g, 3); arc(sd, Math.max(...an) + g, F, 3); } } };
    const kit1 = () => { const y0 = foot(0.06), d = Math.max(0.075, LF[0] + 0.03); dam(BP, d, y0); fences(GR, d * 0.95, y0, 0.07, WF - 0.004, 0.014); const we = WF * 0.84, xe = xf + d + 0.001;
      fc(K, [[xe, y0, -we], [xe, y0, we], [xe, y0 + 0.013, we], [xe, y0 + 0.013, -we]], AL, [1, 0, 0], oF); keepR();   // (a metal strip along its edge)
      if (LP[1]) { const b = LP[1], u = b[5]; if (!u) stock(b, oR); else K.plate([[1, -1, 0], [1, 1, 0], [-1, 1, u], [-1, -1, u]].map(([s, z, y]) => [b[0] + s * b[2] / 2, b[1] + b[3] / 2 + y, z * b[4] / 2]), b[3], BP, oR); }
      if (LP[2]) for (const sd of [-1, 1]) { const b = LP[2]; K.box((b[0] + b[1]) / 2, b[2], sd * (b[4] + b[5] / 2), b[1] - b[0], b[3], b[5], 0, BP, null, false, oS); } };
    const kit2 = () => { const y0 = foot(0.075), d = Math.max(0.1, LF[0] + 0.045), y1 = foot2(0.05), o = 0.08; apron(P, d, y0);
      K.plate([[xB, y0 - 0.004, -WF - 0.012], [xB, y0 - 0.004, WF + 0.012], [xf + d + 0.05, y0 - 0.004, WF * 0.86], [xf + d + 0.05, y0 - 0.004, -WF * 0.86]], 0.012, BP, oF); fences(BP, d * 0.85, y0, 0.11, WF + 0.004, 0.012);
      skirt2([[-0.012, 0.12], [o * 0.7, 0.092], [o, 0.03], [o - 0.006, y1 - ys]], y1, P, { o: o - 0.003, y: y1 + 0.004, h: 0.022, col: BP }, { o: o * 0.7 - 0.012, y: ys + 0.088, l: 0.26, h: 0.11, col: BP });
      rearLips(P); diff2(BP, GR, 0.5, 0.05, 0.075, 3, 0.03); };
    const kit3 = () => { const y0 = foot(0.085), d = Math.max(0.21, LF[0] + 0.14), Wz = WF + 0.03, y1 = foot2(0.06), o = 0.125;
      K.plate([[xB, y0, -Wz], [xB, y0, Wz], [xf + d, y0, Wz], [xf + d, y0, -Wz]], 0.014, CF, oF); fc(K, [[xf + d + 0.001, y0 - 0.0065, -Wz], [xf + d + 0.001, y0 - 0.0065, Wz], [xf + d + 0.001, y0 + 0.0065, Wz], [xf + d + 0.001, y0 + 0.0065, -Wz]], RED, [1, 0, 0], oF);
      fc(K, [[xf + 0.002, y0 + 0.006, -W + 0.02], [xf + 0.002, y0 + 0.006, W - 0.02], [xf + 0.002, yf + 0.006, W - 0.02], [xf + 0.002, yf + 0.006, -W + 0.02]], BP, [1, 0, 0], oF);
      fences(CF2, d - 0.004, y0, 0.17, Wz - 0.007, 0.012);
      // the stays beside the head lamps, the bowls, the blinkers and the grille; the canards one under and one over the blinkers
      const free = (z) => (!HL || HL[2] - LG > yf + 0.12 || z < HL[0] - LG || z > HL[1] + LG) && (!RL || Math.abs(z - RL.z) > RL.r + 0.013) && (!BB || BB.f.y0 > yf + 0.115 || z < BB.f.z0 - 0.013 || z > BB.f.z1 + 0.013) && (!GB || GB.y0 > yf + 0.12 || z > GB.a + 0.013) && (!TH || Math.abs(z - Math.abs(TH[2])) > 0.075), zT = [0.62, 0.72, 0.8, 0.5, 0.9, 0.97, 0.38, 0.25].map(k => W * k).find(free);
      const near = (z0, z1) => z1 > W - 0.078 && z0 < W + 0.093, lf = HL && LG > 0.02 && near(HL[0] - LG, HL[1] + LG) ? { y0: HL[2] - LG, y1: HL[3] + LG } : null, bl = BB && near(BB.f.z0, BB.f.z1) ? BB.f : null;
      const yc0 = m.canY != null ? m.canY : 0.3, bf = bl && lf ? { y0: Math.min(bl.y0, lf.y0), y1: Math.max(bl.y1, lf.y1) } : bl || lf, up = lf || M && BLR.yaw[M.id] ? 0.07 : 0.03, hit = (y) => y + up > bf.y0 && y - 0.004 < bf.y1;
      const lo = bf ? bf.y0 - up - 0.006 : 0, hi = bf ? bf.y1 + 0.008 : 0, cys = !bf || !(hit(yc0) || hit(yc0 + 0.08)) ? [yc0, yc0 + 0.08] : lf && lo - 0.08 > y0 + 0.06 ? [lo - 0.08, lo] : lo > y0 + 0.06 ? [lo, hi] : [hi, hi + 0.08];
      for (const sd of [-1, 1]) { const zs = sd * zT; if (zT) fc(K, [[xf + 0.002, yf + 0.12, zs - 0.008], [xf + 0.002, yf + 0.12, zs + 0.008], [xf + d - 0.035, y0 + 0.006, zs + 0.008], [xf + d - 0.035, y0 + 0.006, zs - 0.008]], AL, [0.5, 1, 0], oF);   // (the splitter's stays)
        for (let i = 0; i < 2; i++) { const y = cys[i], a = [xf + 0.004, y, sd * (W - 0.07)], b = [xf + 0.004, y + 0.004, sd * (W + 0.085)], c = [xf - 0.17, y + 0.065, sd * (W + 0.03)];   // (the canards on its corners)
          const c0 = [c[0], c[1] - 0.012, c[2]]; fc(K, [a, b, c], CF2, [0, 1, 0], oF); fc(K, [a, b, c0], CF, [0, -1, 0], oF); fc(K, [b, c0, c], CF2, [0, 0, sd], oF); } }
      skirt2([[-0.024, 0.1], [0.006, y1 + 0.02 - ys], [o, y1 + 0.017 - ys], [o, y1 - ys]], y1, CF, { o, y: y1 + 0.001, h: 0.016, col: RED }, { o: o - 0.008, y: y1 + 0.014, l: 0.36, h: Math.max(0.2, ys + 0.15 - y1), col: CF2 });
      flares2(CF, 0.095, 0.08); diff2(CF, CF2, 0.64, 0.13, 0.1, 3, 0.05); };
    switch (n) {
      case 1: kit1(); break;                                                            // sprednji spojler
      case 2: keepF(); if (m.sill) skirts(BP, 0.022, 0.012); else rearLips(BP); keepR(); break;   // pragovi (a car without sills: the tail's corner lips)
      case 3: lip(BP, 0.035, 0.035); if (m.sill) skirts(BP, 0.022, 0.012); else rearLips(BP); keepR(); break;   // spojler in pragovi
      case 4: keepF(); diffuser(BP, 4, GR); break;                                      // difuzor
      case 5: case 6: { const c = n === 6 ? P : GR;                                    // cestni (lakiran: in the body's paint)
        lip(c, 0.045, 0.045); skirts(c, 0.03, 0.02); rearLips(c); keepR(); break; }
      case 7: kit2(); break;                                                            // športni: a painted chin on a black blade, deep skirts, a diffuser
      case 8: { const c = P;                                    // športni, lakiran
        lip(c, 0.06, 0.055, { edge: BP }); skirts(c, 0.038, 0.03, BP); rearLips(c); diffuser(BP, 3); break; }
      case 9: splitter(BP, 0.09, BP); canards(BP, 1); skirts(BP, 0.04, 0.03); diffuser(BP, 4, GR); break;   // dirkalni
      case 10: lip(BP, 0.045, 0.045); skirts(BP, 0.075, 0.02); flares(BP, 0.075); rearLips(BP); keepR(); break;   // široki
      case 11: case 12: { const c = n === 12 ? P : BP;                                 // paket GT (lakiran: the blades black)
        lip(c, 0.05, 0.03); splitter(BP, 0.11, c); canards(c, 2); skirts(c, 0.045, 0.035, n === 12 ? BP : null); diffuser(BP, 4, n === 12 ? D2 : GR); break; }
      case 13: lip(CF, 0.045, 0.045); skirts(CF, 0.03, 0.02); rearLips(CF); keepR(); break;                          // karbonski cestni
      case 14: splitter(CF, 0.11, CF2); canards(CF, 2); skirts(CF, 0.045, 0.035); diffuser(CF, 4, CF2); break;      // karbonski GT
      case 15: lip(CF, 0.05, 0.045); skirts(CF, 0.075, 0.025); flares(CF, 0.075); diffuser(CF, 3, CF2); break;      // karbonski široki
      case 16: kit3(); break;                                                           // karbonski dirkalni: a deep splitter on stays, canards, wide arches, blades along the sills, a long diffuser
    }
  }

  // ================================================================ hauba: the bonnet's top in its own material, its vents, scoops and pins
  // (in place of the stock scoop; in the bonnet's part, it opens and flies off with it)
  const BULG = { jelen: [0.1, 0.38], jastreb: [0.15, 0.4], slonmt: [0.16, 0.38] };   // (level 2's bulge [h, half width in W] on the cars whose own bonnet carries a big one: never smaller)
  // A lorry's front flap (m.hatch: x = the cab's face, y = the panel over its grille, low = the one under it, w = their half width). 2: a raised louvred strip over and under the grille;
  // 7: a scoop over it, louvres beside it and under it; 16: a carbon frame round the grille, a duct with three mouths over its whole width, four quick pins
  function haubaHatch(K, n, m) {
    const P = K.paint, { x, w } = m.hatch, big = n >= 16, g = { 3: 0.012, 6: 0.042, 16: 0.072 }[K.fitted && K.fitted.maska] || 0;   // (g: how far the fitted grille's frame reaches over and under the cab's own)
    const ya = m.hatch.y[0] + g, yb = Math.max(m.hatch.y[1], ya + 0.05), lb = m.hatch.low[1] - g, la = Math.min(m.hatch.low[0], lb - 0.06);
    const louvre = (y0, y1, z0, z1, out, k, col) => { const xf = x - 0.005 + out, p = (z1 - z0) / k, h = y1 - y0; K.box(x - 0.005 + out / 2, y0, (z0 + z1) / 2, out, h, z1 - z0, 0, col);
      for (let i = 0; i < k; i++) { const c = z0 + p * (i + 0.5), b = p * 0.39, t = y0 + h * 0.8, q = big ? 0.006 : 0.024; K.rect(xf + 0.002, y0 + h * 0.5, c, 2 * b, h * 0.6, BP);
        fc(K, [[xf, t, c - b], [xf, t, c + b], [xf + q, y0 + h * 0.45, c + b], [xf + q, y0 + h * 0.45, c - b]], col, [1, 0.5, 0]); } };
    const duct = (rows, col, mouths) => { K.skin(rows.map(([dx, y0, y1, a, b]) => [[x + dx, y0, -a], [x + dx, y0, a], [x + dx, y1, b], [x + dx, y1, -b]]), col, null, col);
      const [dx, y0, y1, a] = rows[rows.length - 1], p = 2 * a / mouths; for (let i = 0; i < mouths; i++) K.rect(x + dx + 0.002, (y0 + y1) / 2, -a + p * (i + 0.5), p - 0.07, y1 - y0 - 0.035, BP); };
    K.part(m.part || 'grille', () => {
      if (n < 7) { louvre(ya, yb, -w, w, 0.03, 6, P); louvre(la, lb, -w, w, 0.03, 6, P); }
      else if (!big) {
        duct([[0, ya, 2.07, 0.7, 0.64], [0.12, ya, 2.085, 0.68, 0.62], [0.23, ya + 0.01, 2.045, 0.6, 0.56]], P, 1);
        for (const s of [-1, 1]) louvre(ya, yb, Math.min(s * 0.72, s * w), Math.max(s * 0.72, s * w), 0.045, 1, P);
        louvre(la, lb, -w, w, 0.07, 6, P);
      } else {
        duct([[0, ya, 2.09, 1.0, 0.95], [0.17, ya, 2.1, 0.99, 0.94], [0.3, ya + 0.01, 2.05, 0.9, 0.86]], CF2, 3);
        louvre(Math.max(1.125, la - 0.02), lb, -1.02, 1.02, 0.15, 5, CF2);
        for (const s of [-1, 1]) { K.box(x + 0.025, lb, s * 1.062, 0.16, ya - lb, 0.16, 0, CF2);
          for (const y of [lb + 0.09, ya - 0.09]) K.cyl([x + 0.1, y, s * 1.062], [x + 0.13, y, s * 1.062], 0.034, AL, { n: 6, capA: null }); }
      } });
  }
  function hauba(K, n, m, M) {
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
    const TN = m.tone || {}, lt = (a, b) => a && a[1] > b[1] ? a : b, HC = [0.195, 0.2, 0.215], CW = lt(TN.w, [0.225, 0.232, 0.25]);
    const DRY = [lt(TN.dry && TN.dry[0], [0.25, 0.257, 0.277]), lt(TN.dry && TN.dry[1], [0.17, 0.175, 0.19])];
    const L = m.lift || 0;   // (lift: every skin that much higher off the paint: a painted stripe's decal lies on this top, a millimetre under the panel)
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
    const panel = (c1, c2) => { const NX = K.hi ? 10 : 5, NZ = K.hi ? 8 : 4, N = m.num; if (!N) return top(X0, X1, -W, W, c1, 0.005, NX, NZ, c2);
      const nx = (a, b) => Math.max(1, Math.round(NX * (b - a) / (X1 - X0))), nz = Math.max(1, Math.round(NZ * (W - N[2]) / (2 * W)));
      top(X0, N[0], -W, W, c1, 0.005, nx(X0, N[0]), NZ, c2); top(N[1], X1, -W, W, c1, 0.005, nx(N[1], X1), NZ, c2);
      top(N[0], N[1], -W, -N[2], c1, 0.005, nx(N[0], N[1]), nz, c2); top(N[0], N[1], N[2], W, c1, 0.005, nx(N[0], N[1]), nz, c2);
      if (N[3]) { const xm = (N[0] + N[1]) / 2, k = K.hi ? 24 : 16, q = (i) => { const a = i / k * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a), e = Math.max(Math.abs(c), Math.abs(s));
          return [pt(xm + N[3] * c, N[3] * s, 0.005), pt(xm + ((N[1] - N[0]) / 2 + 0.008) * c / e, (N[2] + 0.008) * s / e, 0.0042)]; };   // (its outer edge just under the panel's: no gap at the joint)
        for (let i = 0; i < k; i++) { const [a, d] = q(i), [b, e] = q(i + 1); if (c2) { fc(K, [a, b, e], i % 2 ? c1 : c2, up); fc(K, [a, e, d], i % 2 ? c2 : c1, up); } else fc(K, [a, b, e, d], c1, up); } } };
    // louvres: a dark panel, k slats across it stepping up towards the back (xc its middle, len along x, wid across, at z +-zc or 0)
    const vents = (xc, len, zc, wid, k, col, slat, sc) => { const NC0 = NC; xc = sc && TW && TW.vx != null ? TW.vx : SX != null ? SX - 1.63 + xc : rx(xc); zc = sc && TW && TW.vz ? TW.vz : rz(zc); wid = rz(wid);
      if (m.num && !sc && SX == null) { len = Math.min(len, X1 - m.num[1] - 0.04); xc = (m.num[1] + X1) / 2; }   // (num: ahead of the number's field, not into its edge)
      for (const sd of zc ? [-1, 1] : [0]) { const z = sd * zc;
      // (a top bowed along the panel, its middle over 3 mm above the panel's chord: the panel and its frame in as many cells along it
      // (up to 4) as keep it on the paint, the slats over its middle on it instead of in the air over a panel sunk under the paint)
      const sag = Math.max(...[z - wid / 2, z + wid / 2].map(q => T(xc, q) - (T(xc - len / 2, q) + T(xc + len / 2, q)) / 2)), NC = Math.max(NC0, Math.min(4, Math.ceil(Math.sqrt(Math.max(0, sag) / 0.003))));
      top(xc - len / 2, xc + len / 2, z - wid / 2, z + wid / 2, [0.02, 0.02, 0.022], 0.008, NC, 1);
      for (let i = 0; i < k; i++) { const x = xc - len / 2 + len * (i + 0.5) / k, d = len / k * 0.22;   // (each slat leaning back over its gap)
        fc(K, [pt(x + d, z - wid / 2 + 0.008, 0.009), pt(x - d, z - wid / 2 + 0.008, 0.02), pt(x - d, z + wid / 2 - 0.008, 0.02), pt(x + d, z + wid / 2 - 0.008, 0.009)], slat || col, up); }
      if (K.hi) for (const e of [-1, 1]) top(xc - len / 2, xc + len / 2, z + e * wid / 2 - 0.006, z + e * wid / 2 + 0.006, slat || col, 0.011, NC, 1); } };   // (its frame's sides)
    // a scoop (its black mouth forward, as the stock one) or a closed bulge: xf its front, len back from there, h tall, w its half width
    // (twin: a pair, one either side of what stands through the bonnet's middle)
    const scoop = (xf, len, h, w, col, mouth) => { if (SX != null) xf += SX - X1; if (m.slen) len = Math.min(len, m.slen); w = rz(w) * (TW ? TW.k : 1); for (const zc of TW ? [-TW.z, TW.z] : [0]) { const e = TW ? 0.5 : 1;
      const ring = (x, hh, ww) => { const y = T(x, zc); return [[x, y - 0.012, zc - ww], [x, y + hh * 0.72, zc - ww + 0.012 * e], [x, y + hh, zc - ww + 0.05 * e], [x, y + hh, zc + ww - 0.05 * e], [x, y + hh * 0.72, zc + ww - 0.012 * e], [x, y - 0.012, zc + ww]]; };
      const xs = [xf, xf - len * 0.07, xf - len * 0.35, xf - len], hs = mouth ? [h, h * 1.05, h * 0.9, 0.006] : [0.004, h * 0.75, h, 0.006], wk = [1, 0.99, 0.96, 0.85];
      K.skin(xs.map((x, i) => ring(x, hs[i], w * wk[i])), col, mouth ? BP : col, col);
      if (mouth) K.grille(xf + 0.002, T(xf, zc) + h * 0.46, zc, (w - 0.04 * e) * 2, h * 0.62, { slats: K.hi ? 3 : 2, col: BP, slatCol: DK }); } };
    // the quick-release pins at the bonnet's front corners: a chrome disc lying flat, its clip
    // (pin: their z from the middle, on a top narrower than their place; lying on its slope there, not flat)
    const pins = (clip) => { for (const sd of [-1, 1]) { const x = X1 - 0.07, z = sd * (m.pin != null ? m.pin : W - 0.1), c = pt(x, z, 0.006);
      if (m.pin != null) { const e = 0.01, gx = (T(x + e, z) - T(x - e, z)) / (2 * e), gz = (T(x, z + sd * 2 * e) - T(x, z)) / (sd * 2 * e), q = Math.hypot(gx, 1, gz), nn = [-gx / q, 1 / q, -gz / q];
        disc(K, c, nn, 0.022, 8, K.chrome); disc(K, add3(c, nn, 0.002), nn, 0.009, 6, DK);
        K.bar(add3(c, nn, 0.003), [x - 0.05, T(x - 0.05, z + sd * 0.03) + 0.012 + L, z + sd * 0.03], 0.0035, clip, { n: 3 }); continue; }
      disc(K, c, up, 0.022, 8, K.chrome); disc(K, add3(c, up, 0.002), up, 0.009, 6, DK);
      K.bar(add3(c, up, 0.003), [x - 0.05, T(x - 0.05, z + sd * 0.03) + 0.012, z + sd * 0.03], 0.0035, clip, { n: 3 }); } };
    // a stripe along the middle
    const stripe = (w, col) => { for (const [a, b] of m.num ? [[X0 + 0.02, m.num[0]], [m.num[1], X1 - 0.01]] : [[X0 + 0.02, X1 - 0.01]]) top(a, b, -rz(w), rz(w), col, 0.007, m.num ? NC : 2 * NC, 1); };   // (num: before and behind the number's field)
    // ---- the levels sold (2, 7, 16; 25. 12. 2026, the user: the levels further apart): each clearly bigger than the one before, the stock bonnet
    // the smallest; their sizes from the bonnet's own: XF its front (sx: behind what lies there), LL long, 2 W wide; SL the longest scoop on it
    const PD = K.fitted.relijske_luci === 16 && M && M.def.mounts.relijske_luci ? M.def.mounts.relijske_luci.pod : null, PX = PD ? PD[0] - (PD[1] > PD[2] ? 0.02 : 0.17) : 9;   // (the works pod's tail on the bonnet's front edge: the scoops and the front pins start behind it)
    const XF = Math.max(X0 + 0.4, Math.min(SX != null ? SX : X1, PX)), LL = XF - X0, SL = Math.min(LL - 0.17, m.slen && SX != null ? m.slen : 9), slim = W < 0.25, INK = [0.018, 0.018, 0.02];
    // louvres punched outwards: k wedges in a bank xa .. xb, za .. zb, flush in front, their ends h up at the back, a dark lip and black behind; a black field round them
    const bank = (xa, xb, za, zb, k, h, col) => { const p = (xb - xa) / k, sag = Math.max(...[za, zb].map(q => T((xa + xb) / 2, q) - (T(xa, q) + T(xb, q)) / 2)), kn = m.knees && m.knees.some(v => v > xa && v < xb);
      top(xa - 0.012, xb + 0.012, za - 0.012, zb + 0.012, INK, 0.006, Math.max(NC, Math.min(4, Math.ceil(Math.sqrt(Math.max(0, sag) / 0.003))), kn ? 2 : 1), 1);
      for (let i = 0; i < k; i++) { const x1 = xb - p * i, x0 = x1 - p * 0.84, a = pt(x1, za, 0.007), b = pt(x1, zb, 0.007), c = pt(x0, zb, h), d = pt(x0, za, h), e = pt(x0, za, 0.002), f = pt(x0, zb, 0.002), t = (p, q) => p.map((v, j) => v + (q[j] - v) * 0.72), g = t(a, d), s = t(b, c);
        fc(K, [a, b, s, g], col, up); fc(K, [g, s, c, d], INK, up); fc(K, [d, c, f, e], INK, [-1, 0, 0]); fc(K, [a, d, e], col, [0, 0, -1]); fc(K, [b, c, f], col, [0, 0, 1]); } };
    // a duct standing on the bonnet (twin: a pair): xf its mouth, len back from there, h tall, w its half width; its feet follow the paint
    // (mouth: the openings side by side in a face of its own colour, line a lip's under them; none: a closed bulge, its front low)
    const duct = (xf, len, h, w, col, mouth, line) => { for (const zc of TW ? [-TW.z, TW.z] : [0]) { const e = Math.min(1, w / 0.16);
      const ring = (x, hh, ww) => { const y = Math.max(T(x, zc), T(x, zc - ww * 0.6), T(x, zc + ww * 0.6)) + L, a = zc - ww, b = zc + ww;
        return [[x, T(x, a) + L - 0.012, a], [x, y + hh * 0.7, a + 0.016 * e], [x, y + hh, a + 0.055 * e], [x, y + hh, b - 0.055 * e], [x, y + hh * 0.7, b - 0.016 * e], [x, T(x, b) + L - 0.012, b]]; };
      const xs = mouth ? [xf, xf - len * 0.12, xf - len * 0.5, xf - len] : [xf, xf - len * 0.22, xf - len * 0.62, xf - len], hs = mouth ? [h * 0.92, h, h * 0.84, 0.006] : [0.004, h * 0.86, h, 0.006], wk = mouth ? [1, 1, 0.97, 0.86] : [0.8, 0.96, 1, 0.84];
      K.skin(xs.map((x, i) => ring(x, hs[i], w * wk[i])), col, col, col);
      if (!mouth) continue;
      const R = ring(xf, hs[0], w), y1 = R[2][1] - 0.016, y0 = Math.max(T(xf, zc), R[0][1] + 0.012 - L, R[5][1] + 0.012 - L) + L + 0.016, c = 0.05 * e, za = zc - w + 0.022 * e, zb = zc + w - 0.022 * e, d = (zb - za + 0.02) / mouth, X = xf + 0.002;
      for (let i = 0; i < mouth; i++) { const q0 = za + d * i, q1 = q0 + d - 0.02, l = i ? 0 : c, r = i === mouth - 1 ? c : 0;   // (its openings, the outer ones' upper corners cut)
        const P5 = [[X, y0, q0], [X, y0, q1], [X, y1 - r * 0.6, q1]]; if (r) P5.push([X, y1, q1 - r]); if (l) P5.push([X, y1, q0 + l], [X, y1 - l * 0.6, q0]); else P5.push([X, y1, q0]); fc(K, P5, INK, [1, 0, 0]); }
      if (line) fc(K, [[X, y0 - 0.013, za], [X, y0 - 0.013, zb], [X, y0 - 0.004, zb], [X, y0 - 0.004, za]], line, [1, 0, 0]); } };
    // big quick-release pins with red straps, at the bonnet's four corners
    const pins4 = () => { if (m.pin != null || slim) return pins(RED); for (const [x, q] of [[Math.min(X1 - 0.075, PX - 0.045), -1], [X0 + 0.075, 1]]) for (const sd of [-1, 1]) { const z = sd * (W - 0.075), c = pt(x, z, 0.012);
      disc(K, c, up, 0.034, 8, K.chrome); disc(K, add3(c, up, 0.004), up, 0.014, 5, DK); fc(K, [pt(x + q * 0.034, z - 0.014, 0.0105), pt(x + q * 0.034, z + 0.014, 0.0105), pt(x + q * 0.13, z + 0.014, 0.0095), pt(x + q * 0.13, z - 0.014, 0.0095)], RED, up); } };
    const two = () => { const lv = Math.min(0.46, LL * 0.54), VX = TW && TW.vx != null, xm = VX ? TW.vx : X0 + LL * 0.5, l2 = VX ? Math.min(lv, 2 * Math.min(xm - X0, (m.num ? m.num[0] : XF) - xm) - 0.05) : lv;
      if (slim) return bank(xm - l2 / 2, xm + l2 / 2, -W * 0.86, W * 0.86, 6, 0.045, P);
      const B = BULG[M && M.id] || [0.06, 0.3]; if (!TW) duct(XF - 0.09, Math.min(LL - 0.13, Math.max(m.bulge || 0, LL * 0.7)), B[0], W * B[1], P, 0);
      const z0 = TW ? (TW.vz || TW.z) - 0.11 : W * 0.4, z1 = TW ? (TW.vz || TW.z) + 0.11 : Math.min(W * 0.84, W * 0.4 + 0.3);
      for (const sd of [-1, 1]) { bank(xm - l2 / 2, xm + l2 / 2, Math.min(sd * z0, sd * z1), Math.max(sd * z0, sd * z1), 6, 0.038, P);
        if (TW && m.num) bank(X0 + 0.27, XF - 0.27, sd * TW.z - 0.085, sd * TW.z + 0.085, 9, 0.045, P); } };   // (a start number on the bonnet: long ones beside it as well)
    const three = () => { const len = Math.min(SL, Math.max(LL * 0.78, m.bulge || 0, 0.7)), w = TW ? rz(0.25) * TW.k * 1.15 : slim ? W * 0.93 : Math.min(0.5, W * 0.68), h = slim ? 0.23 : 0.175, xf = XF - 0.11 - Math.max(0, (SL - len) * 0.25);
      if (!slim && !TW) top(xf - len - 0.02, xf + 0.03, -w - 0.018, w + 0.018, BP, 0.005, 3, 2);   // (its flange, black)
      duct(xf, len, h, w, P, slim || TW ? 1 : 2); };
    const four = () => { panel(HC, CW); const w = TW ? rz(0.25) * TW.k * 1.25 : slim ? W * 0.95 : Math.min(0.56, W * 0.77), len = SL + 0.09, xf = XF - 0.05;
      duct(xf, len, slim ? 0.26 : 0.235, w, HC, slim || TW ? 1 : 3, RED);
      const z0 = w + 0.04, z1 = W - 0.03; if (!TW && z1 - z0 > 0.05) for (const sd of [-1, 1]) bank(X0 + 0.15, X0 + LL * 0.78, Math.min(sd * z0, sd * z1), Math.max(sd * z0, sd * z1), 4, 0.07, HC);
      pins4(); };
    switch (n) {
      case 1: scoop(X1 - 0.12, 0.55, 0.02, 0.24, P, false); break;                                                   // jeklena, nadomestna: a low flat bulge
      case 2: two(); break;                                                                                           // z režami: two big banks of raised louvres, a low bulge between them
      case 3: panel(ALB); break;                                                                                      // aluminijasta (bare)
      case 4: panel(ALB); vents(1.4, 0.22, 0.42, 0.18, 5, ALB); break;                                                 // aluminijasta z režami
      case 5: scoop(X1 - 0.1, m.bulge || 0.7, 0.045, 0.27, P, false); break;                                                    // iz steklenih vlaken: a power bulge
      case 6: scoop(X1 - 0.1, m.bulge || 0.7, 0.045, 0.27, P, false); vents(1.38, 0.24, 0.47, 0.12, 6, P, null, 1); break;                // z režami
      case 7: three(); break;                                                                                         // z zajemalko: a wide, tall one, its mouth in two
      case 8: scoop(X1 - 0.13, 0.5, 0.1, 0.25, P, true); vents(1.32, 0.24, 0.47, 0.12, 6, P, null, 1); break;                  // z režami in zajemalko
      case 9: panel(HC, CW); break;                                                                                 // karbonska
      case 10: panel(HC, CW); vents(1.4, 0.22, 0.42, 0.18, 5, HC); break;                                             // karbonska z režami
      case 11: panel(HC, CW); scoop(X1 - 0.13, 0.48, 0.085, 0.24, HC, true); break;                                 // karbonska z zajemalko
      case 12: panel(DRY[0], DRY[1]); break;                                          // karbonska, suha (glossier, its weave crisper)
      case 13: stripe(0.2, TN.line || BP); pins(RED); break;                                                                     // dirkalna hauba: the black anti-glare stripe, pins
      case 14: vents(1.36, 0.3, 0.38, 0.22, 7, GR); pins(RED); break;                                             // dirkalna z režami: the big extractors
      case 15: scoop(X1 - 0.12, 0.5, 0.11, 0.27, BP, true); pins(RED); break;                                        // dirkalna z zajemalko
      case 16: four(); break;                                                                                         // motošport: carbon, a duct over its whole length, big blades beside it, four pins
    }
  }

  // ================================================================ maska: the grille between the head lamps, in place of the stock one
  // The three on sale differ in size, depth and pattern: a flush racing mesh in a thin frame; a thick chrome frame with slats that stand
  // out; the largest, deep carbon with upright blades and a lit edge. MASKR: the cars whose stock grille is larger than the mount's room
  // [width, height, how much higher its middle, its corners' share].
  const MASKR = { kuna: [1.28, 0.21], zmaj: [0.88, 0.225], blisk: [0.25, 0.37, 0, 1.6], lisica: [0.66, 0.125], goljat: [1.24, 0.4], plimuzina: [0.77, 0.12], skorpijon: [0.44, 0.115], panter: [0.67, 0.038] };
  // its size: a, b the half width and height, yc its middle's height, d how far it stands out; an aero kit's top edge takes room from below
  const kitTop = (K, M) => M && M.def.mounts.aero && !M.def.mounts.aero.truck && [1, 7, 16].includes(K.fitted.aero) ? M.def.mounts.aero.yf + 0.03 : -9;
  const gsize = (K, L, m, M) => { const [RW, RH, up, cs] = (M && MASKR[M.id]) || [m.w, m.h], big = Math.min(2, Math.max(1, RH / 0.3)), b = RH / 2 + [0.007, 0.022, 0.037][L] * big;
    const c = m.yc + (up || 0), F = M && M.def.mounts.zmigavci && M.def.mounts.zmigavci.front, fz = F && F.y - F.h / 2 > c + 0.05 ? F.z - F.w / 2 : 9, low = fz < RW / 2 ? F.y - F.h / 2 - 0.004 : 9;   // (the front blinkers beside its upper corners, ZMAJ's, or over it, KUNA's)
    const a = Math.min(RW / 2 + [0.008, 0.015, 0.022][L] * big, fz < RW / 2 || F && F.y - F.h / 2 > c + b ? 9 : fz - 0.003);
    const y1 = Math.min(c + b, low), y0 = Math.min(Math.max(c - b, kitTop(K, M) + 0.004), y1 - 0.045);
    return { a, b: (y1 - y0) / 2, yc: (y0 + y1) / 2, y0, y1, cs, big, d: [0.012, 0.045, 0.076][L] * big }; };
  // the fitted one's box for the parts beside it (null: the stock grille): x(y) its front at a height
  const grilleBox = (K, M) => { const m = M && M.def.mounts.maska, L = [3, 6, 16].indexOf(K.fitted.maska); if (!m || L < 0) return null;
    const g = gsize(K, L, m, M); return { a: g.a, y0: g.y0, y1: g.y1, x: (y) => m.x - (y - m.y0) * m.lean + g.d }; };
  function grille(K, L, m, M) {
    const { a, b, yc, cs, big, d } = gsize(K, L, m, M), HOLE = [0.03, 0.03, 0.035], bk = [0.003, 0.018, 0.026][L];   // (bk: the dark back's place, over a stock badge)
    const t = Math.min(b * 0.32, [0.012, 0.028, 0.042][L] * big);
    const pt = ([z, y], off) => [m.x - (yc + y - m.y0) * m.lean + off, yc + y, z], fw = [1, 0, 0];
    // the outline: a rectangle, its corners cut (top and bottom: how high; how far in)
    const oct = (e) => { const A = a - e, B = b - e, [h0, w0, h1, w1] = [[0.3, 0.3, 0.3, 0.3], [0.45, 0.45, 0.9, 1.2], [0.6, 0.5, 0.95, 0.75]][L], c = (k) => Math.min(k * (cs || 1) * B, B * 1.2, A * 0.5);
      return [[A, B - c(h0)], [A - c(w0), B], [c(w0) - A, B], [-A, B - c(h0)], [-A, c(h1) - B], [c(w1) - A, -B], [A - c(w1), -B], [A, c(h1) - B]]; };
    const ring = (o, i, xo, xi, col) => { for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; fc(K, [pt(o[k], xo), pt(o[j], xo), pt(i[j], xi), pt(i[k], xi)], col, fw); } };
    const wall = (o, x0, x1, col, s) => { for (let k = 0; k < 8; k++) { const j = (k + 1) % 8, dz = o[j][0] - o[k][0], dy = o[j][1] - o[k][1];
      fc(K, [pt(o[k], x0), pt(o[j], x0), pt(o[j], x1), pt(o[k], x1)], col, [0, -dz * -s, -dy * s]); } };
    // the opening's half width at a height, its top and foot at a width
    const I = oct(t), zAt = (y) => { let z = 0; for (let k = 0; k < 8; k++) { const p = I[k], q = I[(k + 1) % 8], lo = Math.min(p[1], q[1]), hi = Math.max(p[1], q[1]); if (y < lo - 1e-9 || y > hi + 1e-9) continue;
        z = Math.max(z, hi - lo < 1e-6 ? Math.max(p[0], q[0]) : p[0] + (q[0] - p[0]) * (y - p[1]) / (q[1] - p[1])); } return z; };
    const yAt = (z, s) => { const Z = Math.abs(z), p = I[s > 0 ? 0 : 7], q = I[s > 0 ? 1 : 6]; return Z <= q[0] ? q[1] : q[1] + (p[1] - q[1]) * (Z - q[0]) / Math.max(1e-6, p[0] - q[0]); };
    fc(K, I.map((p) => pt(p, bk)), HOLE, fw);
    if (L === 0) {   // mrežasta
      wall(oct(0), -0.02, d, BP, 1); ring(oct(0), I, d, d, BP);
      const H = I[1][1] - I[6][1], st = Math.max(0.042, H / 5, (I[0][0] * 2 + H) / 26), w = st * 0.17, col = [0.3, 0.305, 0.32];
      for (const s of [1, -1]) for (let c = -Math.ceil((I[0][0] + H / 2) / st) * st; c <= I[0][0] + H / 2; c += st) {   // z = c + s * y, cut to the opening
        let y0 = I[6][1], y1 = I[1][1]; const steps = 24; const inside = (y) => Math.abs(c + s * y) <= zAt(y);
        let p = null, q = null; for (let i = 0; i <= steps; i++) { const y = y0 + (y1 - y0) * i / steps; if (inside(y)) { if (p === null) p = y; q = y; } }
        if (p === null || q - p < H * 0.12) continue;
        fc(K, [pt([c + s * p - w * 0.7, p], 0.006), pt([c + s * p + w * 0.7, p], 0.006), pt([c + s * q + w * 0.7, q], 0.006), pt([c + s * q - w * 0.7, q], 0.006)], col, fw); }
    } else if (L === 1) {   // kromirana
      const C = K.chrome, Cd = [C[0] * 0.72, C[1] * 0.72, C[2] * 0.75], mid = oct(t * 0.5);
      wall(oct(0), -0.02, d * 0.55, Cd, 1); ring(oct(0), mid, d * 0.55, d, C); ring(mid, I, d, d * 0.6, Cd); wall(I, bk, d * 0.6, Cd, -1);
      const H = I[1][1] - I[6][1], k = Math.max(1, Math.min(5, Math.round(H / (0.042 * big)))), th = Math.min(0.02 * big, H / k * 0.45);
      for (let i = 0; i < k; i++) { const y = I[6][1] + H * (i + 0.5) / k, z = zAt(y), y0 = y - th / 2, y1 = y + th / 2, x = d * 0.8;
        fc(K, [pt([-z, y0], x), pt([z, y0], x), pt([z, y1], x), pt([-z, y1], x)], C, fw);
        fc(K, [pt([-z, y1], x), pt([z, y1], x), pt([z, y1], bk), pt([-z, y1], bk)], Cd, [0, 1, 0]); fc(K, [pt([-z, y0], x), pt([z, y0], x), pt([z, y0], bk), pt([-z, y0], bk)], Cd, [0, -1, 0]); }
    } else {   // suhi karbon s svetlobo
      const F = [0.2, 0.205, 0.22], Fd = [0.13, 0.135, 0.15], e = Math.min(0.012 * big, t * 0.4), J = oct(t - e);
      wall(oct(0), -0.02, d * 0.8, Fd, 1); ring(oct(0), J, d * 0.8, d, F); ring(J, I, d + 0.0005, d - 0.002, ICE); wall(I, bk, d - 0.002, Fd, -1);
      const Z = I[0][0], k = Math.max(3, Math.min(15, Math.round(Z * 2 / (0.066 * big)))), th = 0.012 * big, x = d * 0.82;
      for (let i = 0; i < k; i++) { const z = Z * ((i + 0.5) / k * 2 - 1), y0 = yAt(z, -1), y1 = yAt(z, 1);
        fc(K, [pt([z - th / 2, y0], x), pt([z + th / 2, y0], x), pt([z + th / 2, y1], x), pt([z - th / 2, y1], x)], F, fw);
        for (const s of [-1, 1]) fc(K, [pt([z + s * th / 2, y0], x), pt([z + s * th / 2, y1], x), pt([z + s * th / 2, y1], bk), pt([z + s * th / 2, y0], bk)], Fd, [0, 0, s]); }
    }
  }
  function maska(K, n, m, M) {
    if (n === 3 || n === 6 || n === 16) return K.at(m.x - (m.yc - m.y0) * m.lean, m.yc, 0, () => grille(K, [3, 6, 16].indexOf(n), m, M));   // (one piece: all of it leaves with the part its middle sits on, as the stock one)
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
      case 4: open(W0 * 0.98, H0 * 0.7, null, [0.02, 0.02, 0.022], 0.012); slats(3, 0.018, [0.035, 0.035, 0.04], [0.32, 0.33, 0.36]); break;   // sijajno črna
      case 5: open(W0 * 0.96, H0 * 0.8, null, AL, 0.012); diamond(0.045, 0.007, AL); break;                               // aluminijasta mreža
      case 7: open(W0 * 0.96, H0 * 0.8, null, K.chrome, 0.01); square(K.hi ? 14 : 9, K.hi ? 6 : 4, 0.006, [0.86, 0.87, 0.9]); break;   // nerjaveča mreža
      case 8: open(W0 * 0.98, H0 * 0.8, null, P, 0.016); slats(3, 0.016, P); break;                                      // v barvi avta
      case 9: open(W0 * 0.96, H0 * 0.8, null, CF2, 0.02); diamond(0.045, 0.006, [0.13, 0.13, 0.14]); break;               // karbonski okvir
      case 10: open(W0 * 0.98, H0 * 0.8, CF, CF2, 0.012); slots(K.hi ? 9 : 6, 0.022, [0.15, 0.155, 0.165]); slats(2, 0.014, [0.15, 0.155, 0.165]); break;   // karbonska (the weave's ribs)
      case 11: open(W0 * 0.96, H0 * 0.8, null, CF, 0.02); square(K.hi ? 12 : 8, K.hi ? 5 : 4, 0.005, [0.6, 0.61, 0.64]); break;   // karbonska z mrežo
      case 12: open(W0 * 0.98, H0 * 0.8, null, CF2, 0.012); slots(K.hi ? 11 : 7, 0.026, CF); break;                          // karbonska z režami
      case 13: open(W0 * 0.96, H0 * 0.8, CFD, CFD, 0.016); comb(CR, HOLE); break;   // suhi karbon
      case 14: open(W0 * 0.98, Hs, null, ICE, 0.006); diamond(0.05, 0.006, [0.13, 0.13, 0.14]); break;                    // s svetlečim robom (a slim one, its edge lit)
      case 15: open(W0, H0, null, CFD, 0.012); square(K.hi ? 8 : 6, 3, 0.008, CFD); break;   // suhi karbon, dirkalna (the widest opening)
    }
  }

  // ================================================================ zmigavci: the indicators (front, the fenders' repeaters; the mirrors' and
  // the rear's on the options that have them), in place of the stock amber lenses
  // the room round the lens in cm, rows only where it is short of the usual [14, 9, 5, 5] and [9, 9, 3, 3]: f the front's and r the rear's
  // [inward, outward, down, up], s the repeater's [back, forward, down, up]; yaw: how the face falls away outward (JASTREB's round wing)
  const BLR = {
    f: { miska: [11, 9, 5, 3], raketa: [14, 3, 5, 5], skorpijon: [14, 6, 2, 4], modras: [14, 6, 5, 5], jastreb: [4, 4, 4, 5], gad: [3, 5, 5, 4], zmaj: [1, 10, 6, 6], medved: [14, 0, 0, 0],
      hrosc: [14, 7, 0, 5], kamen: [11, 3, 0, 6], superkombi: [14, 3, 6, 6], osa: [14, 2, 6, 6], gams: [14, 6, 5, 5], tur: [14, 9, 0, 0], zrcalni: [11, 3, 0, 6], skobec: [14, 9, 1, 5],
      sovadirka: [3, 5, 5, 4], los4x4: [0, 9, 0, 0], mamut: [0, 9, 0, 0], nosorogmt: [0, 9, 0, 0], pmestni: [14, 1, 5, 5], pterenec: [14, 4, 6, 6] },
    s: { panter: [9, 4, 3, 3], skorpijon: [0, 9, 0, 0], modras: [9, 3, 3, 3], pescenjak: [6, 3, 3, 3], hrosc: [2, 0, 0, 1], kozorog: [9, 2, 1, 3], tiger: [9, 0, 0, 0], kamen: [9, 1, 3, 3],
      superkombi: [9, 2, 2, 3], osa: [9, 2, 2, 3], sakal: [4, 9, 3, 3], gams: [4, 9, 3, 3], zrcalni: [9, 1, 3, 3], mrozdirka: [9, 0, 0, 3], mamut: [0, 9, 0, 3], slonmt: [3, 9, 2, 3],
      pkompaktnix: [6, 3, 3, 3], pmalix: [6, 3, 3, 3], postri: [0, 0, 3, 3], pkupex: [6, 3, 3, 3] },
    r: { miska: [0, 4, 3, 3], raketa: [9, 2, 3, 3], skorpijon: [9, 3, 3, 3], jastreb: [9, 9, 3, 0], hrosc: [0, 0, 0, 3], kamen: [9, 9, 0, 0], vran: [9, 3, 3, 2], los4x4: [9, 6, 3, 3] },
    yaw: { jastreb: -0.72 } };
  // how far a block reaches from its lens's middle [back, forward, down, up]; t its option's share of the dearest one's growth
  const reach = (w, h, W, H, room, t) => { const [ra, rb, rd, ru] = room.map(v => v / 100), eu = Math.min(Math.max(0, W - w), ra + rb), ev = Math.min(Math.max(0, H - h), rd + ru);
    const a = Math.min(ra, Math.max(eu * 0.62, eu - rb)), d = Math.min(rd, Math.max(ev * 0.5, ev - ru)); return [-w / 2 - t * a, w / 2 + t * (eu - a), -h / 2 - t * d, h / 2 + t * (ev - d)]; };
  // the rooms of the front's, the side's and the rear's; beside a fitted grille that stands out the front one ends before it (JASTREB's rear kit reaches up to its rear ones)
  const rooms = (K, m, M) => { const id = M && M.id, F = m.front, G = grilleBox(K, M), f = (BLR.f[id] || [14, 9, 5, 5]).slice();
    if (G && F.z - F.w / 2 < G.a && F.y - F.h / 2 > G.y1) f[2] = Math.max(0, Math.min(f[2], (F.y - F.h / 2 - G.y1 - 0.003) * 100));
    else if (G && F.y + F.h / 2 + 0.02 > G.y0 && F.y - F.h / 2 - 0.02 < G.y1) f[0] = Math.max(0, Math.min(f[0], (F.z - F.w / 2 - G.a - 0.005) * 100));
    const H = DELI.lampBox(M);   // (nor over the head lamp beside it)
    if (H) { const d = [F.z - F.w / 2 - H[1], H[0] - F.z - F.w / 2, F.y - F.h / 2 - H[3], H[2] - F.y - F.h / 2], i = d.indexOf(Math.max(...d)); f[i] = Math.max(0, Math.min(f[i], (d[i] - 0.012) * 100)); }
    const t = kitTop(K, M), yb = F.y - F.h / 2; if (yb > t) f[2] = Math.max(0, Math.min(f[2], (yb - t - 0.003) * 100));   // (nor into the aero kit under it)
    return [f, BLR.s[id] || [9, 9, 3, 3], id === 'jastreb' && K.fitted.aero >= 7 ? [9, 9, 0, 0] : BLR.r[id] || [9, 9, 3, 3]]; };
  // the fitted ones' places for the parts beside them (null: the stock lenses): f the front's box, s the repeater's [x, y, half width, half height], r the rear's box
  const rearBox = (R, r, t) => { const [a0, a1, b0, b1] = reach(0.07, 0.026, 0.3, 0.056, [r[0] + 4, r[1] + 4, r[2], r[3]], t); return { z0: R.z + a0, z1: R.z + a1, y0: R.y + b0, y1: R.y + b1 }; };
  const blinkBox = (K, M) => { const m = M && M.def.mounts.zmigavci, L = [2, 5, 9].indexOf(K.fitted.zmigavci); if (!m || L < 0) return null;
    const F = m.front, S = m.side, t = [0.24, 0.6, 1][L], room = rooms(K, m, M), [f, s] = room, [a0, a1, b0, b1] = reach(F.w, F.h, F.w * 1.55 + 0.1, F.h * 1.4 + 0.018, f, t), [c0, c1, d0, d1] = reach(0.065, 0.026, 0.17, 0.05, s, t);
    return { f: { z0: F.z + a0, z1: F.z + a1, y0: F.y + b0, y1: F.y + b1 }, s: [S.x + (c0 + c1) / 2, S.y + (d0 + d1) / 2, (c1 - c0) / 2, (d1 - d0) / 2], r: m.rear && rearBox(m.rear, room[2], t) }; };
  Object.assign(DELI, { grilleBox, blinkBox, kitTop });   // (js/deli.js: the head lamps beside them)
  // the three that are sold (2, 5, 9; L 0, 1, 2), each a block of its own, growing from the stock lens's size: a clear glass in a chrome ring with
  // the amber bulb in it; a long dark block, a white line over a row of LEDs; the longest, a wedge that widens to a point outward, with
  // chevrons running to it. Every one has its lamp at the rear too (m.rear), so that the chase camera sees it
  function blink(K, L, m, M) {
    const F = m.front, S = m.side, R = m.rear, id = M.id, CH = K.chrome, t = [0.24, 0.6, 1][L], pr = [0.007, 0.011, 0.015][L], yw = BLR.yaw[id] || 0, yn = 1 / Math.hypot(1, yw);
    // w x h the stock lens, W x H the dearest one's, room [a, b, down, up]; at(u, v, d): a point of the face, u along it (outward; forward on a side), d off it
    const block = (w, h, W, H, room, dp, at, out, o) => {
      const [u0, u1, v0, v1] = reach(w, h, W, H, room, t), uc = (u0 + u1) / 2, vc = (v0 + v1) / 2, W1 = u1 - u0, H1 = v1 - v0;
      const slab = (P, col) => K.plate(P.map(([u, v]) => at(u, v, (pr - dp) / 2)), pr + dp, col, o), pane = (P, col, k) => fc(K, P.map(([u, v]) => at(u, v, pr + k * 0.0014)), col, out, o);
      const box4 = (c, e, b, f) => [[c - b, e - f], [c + b, e - f], [c + b, e + f], [c - b, e + f]];
      const pill = (b, f, c) => [[-b, -f + c], [-b + c, -f], [b - c, -f], [b, -f + c], [b, f - c], [b - c, f], [-b + c, f], [-b, f - c]].map(([x, y]) => [uc + x, vc + y]);
      if (L === 0) { const q = Math.min(W1, H1), c = q * 0.32, r = q * 0.27, k = K.hi ? 10 : 6;
        slab(pill(W1 / 2, H1 / 2, c), CH); pane(pill(W1 / 2 - 0.006, H1 / 2 - 0.006, c * 0.8), [0.9, 0.92, 0.95], 1);
        pane(Array.from({ length: k }, (_, i) => [uc + r * Math.cos(2 * Math.PI * i / k), vc + r * Math.sin(2 * Math.PI * i / k)]), AMB, 2); return; }
      if (L === 1) { const k = Math.max(3, Math.min(6, Math.round(W1 / H1 * 1.2)));
        slab(box4(uc, vc, W1 / 2, H1 / 2), [0.13, 0.13, 0.14]); pane(box4(uc, vc + H1 * 0.34, W1 / 2 - 0.006, H1 * 0.075), WHITE, 1);
        for (let i = 0; i < k; i++) pane(box4(u0 + 0.004 + (W1 - 0.008) * (i + 0.5) / k, vc - H1 * 0.11, (W1 - 0.008) / k * 0.39, H1 * 0.27), AMB, 1); return; }
      // the wedge: tip its point, y(u) its half height there
      const tip = Math.min(H1 * 0.42, W1 * 0.2), y = (u) => H1 / 2 * (0.6 + 0.4 * (u - u0) / (W1 - tip)), ue = u1 - tip, k = Math.max(3, Math.min(6, Math.round(W1 / H1))), wd = (W1 - 0.012) / k;
      const wedge = (e) => [[u0 + e, vc - y(u0) + e], [ue - e * 0.3, vc - H1 / 2 + e], [u1 - e * 1.3, vc], [ue - e * 0.3, vc + H1 / 2 - e], [u0 + e, vc + y(u0) - e]];
      slab(wedge(0), ALB); pane(wedge(0.006), [0.1, 0.1, 0.11], 1);
      for (let i = 0; i < k; i++) { const p = (i + 1) / k, ca = u0 + 0.007 + wd * i, cw = wd * 0.52, cs = Math.min(wd * 0.42, tip * 0.8), f = (y(ca + wd * 0.3) - 0.006) * 0.86, col = AMB2.map((v, j) => v + (AMB[j] - v) * p * p);
        for (const s of [-1, 1]) pane([[ca, vc + s * f], [ca + cw, vc + s * f], [ca + cw + cs, vc], [ca + cs, vc]], col, 2); } };
    const [RF, RS, RB] = rooms(K, m, M);
    for (const sd of [-1, 1]) { const i = sd < 0 ? 0 : 1;
      const at1 = (u, v, d) => [F.x + u * yw + d * yn, F.y + v, sd * (F.z + u - d * yw * yn)], at2 = (u, v, d) => [S.x + u, S.y + v, sd * (S.z + d)], at3 = (u, v, d) => [R.x - d, R.y + v, sd * (R.z + u)];
      const o1 = { part: F.parts ? F.parts[i] : F.part }, o2 = { host: S.hosts ? S.hosts[i] : S.host };
      K.at(F.x, F.y, sd * F.z, () => block(F.w, F.h, F.w * 1.55 + 0.1, F.h * 1.4 + 0.018, RF, 0.05, at1, [1, 0, 0]), o1);
      K.at(S.x, S.y, sd * S.z, () => block(0.065, 0.026, 0.17, 0.05, RS, 0.028, at2, [0, 0, sd]), o2);
      if (R) K.at(R.x, R.y, sd * R.z, () => block(0.07, 0.026, 0.3, 0.056, [RB[0] + 4, RB[1] + 4, RB[2], RB[3]], 0.05, at3, [-1, 0, 0]), R.hosts ? { host: R.hosts[i] } : { part: R.part }); }
  }
  function zmigavci(K, n, m, M) {
    if (n === 2 || n === 5 || n === 9) return blink(K, [2, 5, 9].indexOf(n), m, M);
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
        at(-w / 2 + w * t, L.drl ? -h * 0.18 : 0, w / k * 0.8, L.drl ? h * 0.42 : h * 0.62, c); } }
      else if (L.leds) { const k = L.leds; for (let i = 0; i < k; i++) at(-w / 2 + w * (i + 0.5) / k, 0, Math.min(h * 0.5, w / k * 0.6), h * 0.5, L.dot || AMB); }
      else if (L.bulb) at(w * 0.1, 0, h * 0.62, h * 0.62, L.bulb);
      if (L.drl) at(0, h * 0.3, w * 0.94, h * 0.2, WHITE); };
    // the other options (null: blink's own): the front's look, the repeater's (on the fenders, or on the mirrors), the rear's (k: segments; null: none)
    const looks = [
      { lens: AMB, rib: true }, null, { lens: SMK, bulb: AMB2 }, { lens: AMB, frame: CH },
      null, { lens: SMK, leds: 4 }, { lens: CLEAR, leds: 4, mirror: true }, { lens: CLEAR, leds: 4, frame: CH },
      null, { lens: SMK, seq: 5 }, { lens: [0.14, 0.14, 0.15], seq: 5, rear: true }, { lens: [0.14, 0.14, 0.15], seq: 6, drl: true },
      { lens: CLEAR, leds: 5, rear: true }, { lens: [0.14, 0.14, 0.15], seq: 6, rear: true }, { lens: [0.14, 0.14, 0.15], seq: 6, drl: true, rear: true }, { lens: SMK, seq: 6, drl: true, rear: true, mirror: true, frame: CH }];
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
  // in front of the grille, a light bar on the roof or in the lower intake, a pod over the nose. The three in the shop: 1 two chrome bowls
  // behind stone guards on the bumper, 12 a bar of LEDs across the roof with a round lamp turned out at each end, 16 the works pod of four
  // large lamps moulded on the bonnet's edge and a smaller one of two on the roof
  DELI.noseLamps = (n) => !!n && (n <= 8 || n >= 13);   // (the rally lamps in front of the nose, on the bumper or over it: vlecne_kljuke's underLamps, behindLamps)
  DELI.podLamps = (n) => !!n && n >= 13;   // (the pods over the bumper's face: vlecne_kljuke's underPod)
  // the cars with large lamps of their own (a lorry's roof bar, LEV's nose pod), which every bought one outgrows: rail (tubes across the bumper)
  // [half width, radius, gap between the two (0: one)], r the round lamps, bar [half width, height, depth, end lamps' radius], pod [half width,
  // height], top (the pod on the roof) [half width, height]
  const LORRY = { rail: [1.04, 0.038, 0.2], r: 0.165, bar: [0.92, 0.2, 0.12, 0.14], pod: [0.8, 0.34], top: [0.62, 0.32] };
  const BIG = { r: 0.17, z: 0.44, bar: [0.96, 0.17, 0.12, 0.13], pod: [0.8, 0.34], top: [0.62, 0.32] };   // the lorries without lamps of their own
  const RELT = { zrcalni: LORRY, kamen: LORRY, mamut: Object.assign({}, LORRY, { rail: [0.92, 0.037, 0.2], bar: [0.84, 0.2, 0.12, 0.14], pod: [0.72, 0.34] }),
    gams: { roof: 0.34 }, skorpijon: { roof: 0.29, tail: 0.1 }, vidra: { roof: 0.31, sink: 0.003 }, jezek: { tail: 0.14 }, pelektricni: { tail: 0.055 }, hrosc: { roof: 0.36, up: 0.1 }, titan: BIG, cisterna: BIG, goljat: BIG, miska: { roof: 0.4 }, mrmot: { roof: 0.46 },
    tur: { rail: [0.75, 0.028, 0], r: 0.137, bar: [0.72, 0.14, 0.1, 0.1] }, lev: { rail: [0.45, 0.02, 0], r: 0.11, bar: [0.36, 0.1, 0.09, 0.085] } };
  // the main loft's sections (look.body.secs rows: x, w, yb, ybelt, wt, yt, cr, kind): field i at x
  const prop = (K, x, i) => { const Q = K.body.secs, L = Q.length - 1; if (x <= Q[0][0]) return Q[0][i]; if (x >= Q[L][0]) return Q[L][i];
    for (let k = 0; k < L; k++) if (x <= Q[k + 1][0]) return Q[k][i] + (Q[k + 1][i] - Q[k][i]) * (x - Q[k][0]) / ((Q[k + 1][0] - Q[k][0]) || 1); return Q[L][i]; };
  // option 1's bowls among the other fitted parts: over an aero kit's top edge, inside the blinkers, before a grille that stands out: r, z,
  // y the lens's middle, y0 the bracket's foot, dx how far forward it all stands, arm: the top of a low bracket back to the bumper
  const bowl = (K, M, m) => { const T = (M && RELT[M.id]) || {}, [bx, by, bz] = m.bumper, r = T.r || 0.1, G = grilleBox(K, M), B = blinkBox(K, M), kt = kitTop(K, M) + 0.004;
    let z = T.z || Math.max(bz, r + 0.02), y0 = by - 0.078, y = y0 + r, dx = 0, arm = 0;
    if (kt > y0) { y0 = kt; y = Math.max(y, y0 + r * 0.5 + 0.012); }
    if (B && B.f.y1 > y - r && B.f.y0 < y + r && z + r > B.f.z0 - 0.006 && z - r < B.f.z1) z = Math.max(r + 0.012, B.f.z0 - r - 0.006);
    // off the head lamp: toward the middle, or down where that is the shorter way
    const H = DELI.lampBox(M); if (H && z + r > H[0] - 0.008 && z - r < H[1] && y + r > H[2] - 0.008 && y - r < H[3]) { const dz = z + r - H[0] + 0.008, dy = y + r - H[2] + 0.008;
      if (dy < dz && y0 - dy >= kt && dy < r) { y0 -= dy; y -= dy; } else z = Math.max(r + 0.012, z - dz); }
    const lo = T.rail ? Math.min(y0, by - 0.05 - T.rail[1]) : y0;
    if (G && (T.rail || z - r < G.a) && y + r > G.y0 && lo < G.y1) { dx = Math.max(0, Math.max(G.x(Math.max(lo, G.y0)), G.x(Math.min(y + r, G.y1))) + 0.021 - bx);
      if (dx > 0) arm = z - 0.025 > G.a ? y0 + 0.03 : G.y0 - y0 > 0.014 ? Math.min(y0 + 0.03, G.y0 - 0.003) : 0; }
    return { r, z, y0, y, dx, arm }; };
  // the works' pod over the nose: its foot yb, its height H, its half width W, p its back on the car's front (px)
  const podAt = (K, M, m) => { const T = (M && RELT[M.id]) || {}, [px, py0, py1, pw] = m.pod, lorry = py0 > py1, G = grilleBox(K, M), B = blinkBox(K, M), yn = lorry ? 0 : K.topY(px - 0.1, 0), L = DELI.lampBox(M);
    let H = T.pod ? T.pod[1] : 0.27, W = T.pod ? T.pod[0] : Math.min(Math.max(0.5, Math.min(0.66, pw)), prop(K, px - 0.1, 1) + 0.02), yb = lorry ? (py0 + py1 - H) / 2 : Math.max(py0, yn - 0.1), p = px;
    // among the other fitted parts: over (a lorry's: before) a grille that stands out, over the blinkers and the head lamps or between them
    if (!lorry) { let t = yb; if (G && G.y1 + 0.004 > yb && G.x(G.y1) > px - 0.06) t = G.y1 + 0.004;
      if (B && B.f.y1 + 0.004 > t && B.f.y0 < t + H && B.f.z0 < W) { if (B.f.y1 + 0.004 - yb < 0.08) t = B.f.y1 + 0.004; else W = B.f.z0 - 0.005; }
      if (L && L[0] < W + 0.016 && L[3] + 0.012 > t && L[2] < t + H) { if (L[3] + 0.012 - yb < 0.1 && L[3] + 0.012 < yn - 0.01) t = L[3] + 0.012; else if (L[0] > 0.4) W = L[0] - 0.016; }
      H -= Math.min(t - yb, 0.04); yb = t; }
    else if (G && yb < G.y1 && yb + H + 0.03 > G.y0) p = Math.max(px, G.x(Math.max(yb, G.y0)) + 0.008);
    return { lorry, H, W, yb, p }; };
  // the round lamps' and the pod's boxes for the head lamps beside them, [z0, z1, y0, y1] (null: not fitted)
  const rally = (n, fn) => (K, M) => { const m = M && M.def.mounts.relijske_luci; return m && K.fitted.relijske_luci === n ? fn(K, M, m) : null; };
  Object.assign(DELI, { spotRail: (n, M) => n === 1 && !!(M && RELT[M.id] && RELT[M.id].rail), spotBox: rally(1, (K, M, m) => { const { r, z, y } = bowl(K, M, m); return [z - r, z + r, y - r, y + r]; }), podBox: rally(16, (K, M, m) => { const q = podAt(K, M, m); return [-q.W, q.W, q.yb, q.yb + q.H + 0.03]; }) });
  function relijske(K, n, m, M) {
    const P = K.paint, o = { part: m.part || 'bumperF' }, ob = { part: 'body' }, fw = [1, 0, 0], CH = K.chrome;
    const WARM = [1, 0.96, 0.82], COOL = [0.9, 0.95, 1], YEL = [1, 0.82, 0.2], LED = [0.86, 0.92, 1];
    const [bx, by, bz] = m.bumper, [nx, ny] = m.nose, [ix, iy, iw, ih] = m.intake, [rx, rw, ry] = m.roof, [px, py0, py1, pw] = m.pod, T = (M && RELT[M.id]) || {};
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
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
      for (const [z, y, rr] of lamps) { const x = xa - (y - py0) * 0.067 + 0.012; lamp(K, [x + 0.03, y, z], fw, rr || r, BP, lens, rim, o, { d: 0.04 });
        if (heat) { const k = K.hi ? 4 : 2; for (let i = 0; i < k; i++) K.rect(x + 0.0335, y - (rr || r) * 0.55 + (rr || r) * 1.1 * (i + 0.5) / k, z, (rr || r) * 1.4, 0.003, [0.95, 0.5, 0.15], o); } }
      if (K.hi) for (const sd of [-1, 1]) K.rect(xb + 0.004, py1 - 0.01, sd * (pw - 0.06), 0.03, 0.02, DK, o); };   // (its straps over the bonnet's edge)
    const row = (k, y, w, r) => Array.from({ length: k }, (_, i) => [-w + 2 * w * i / (k - 1), y, r]);
    switch (n) {
      case 1: {   // dve okrogli, halogenski: a chrome bowl on a bracket down the bumper's face, its lens behind a stone guard
        const { r, z: Z, y0, y, dx, arm } = bowl(K, M, m), k = Math.max(10, seg(K, 14)), xl = bx + dx + 0.1;
        if (T.rail) for (const dy of T.rail[2] ? [0, T.rail[2]] : [0]) K.cyl([bx + dx + T.rail[1], by - 0.05 + dy, -T.rail[0]], [bx + dx + T.rail[1], by - 0.05 + dy, T.rail[0]], T.rail[1], CH, Object.assign({ n: 8, capA: CH, capB: CH }, o));
        for (const sd of [-1, 1]) { const z = sd * Z;
          K.box(bx + dx + 0.02, y0, z, 0.08, y - r * 0.5 - y0, 0.05, 0, DK, null, false, o); if (arm) K.box(bx + dx / 2 - 0.02, y0, z, dx + 0.01, arm - y0, 0.05, 0, DK, null, false, o);
          K.cyl([bx + dx + 0.004, y, z], [xl, y, z], r * 0.55, T.z ? BP : CH, Object.assign({ n: k, r2: r, capA: null, capB: null }, o));   // (a black bowl on a lorry's silver bumper)
          disc(K, [xl + 0.0005, y, z], fw, r, k, T.z ? BP : CH, o); disc(K, [xl + 0.002, y, z], fw, r * 0.86, k, WARM, o);
          if (K.hi) { disc(K, [xl + 0.0028, y, z], fw, r * 0.42, 8, [1, 0.99, 0.93], o); disc(K, [xl + 0.0034, y, z], fw, r * 0.14, 6, [1, 0.98, 0.9], o); }
          for (const q of K.hi ? [-0.42, 0, 0.42] : [0]) { const l = 2 * r * Math.sqrt(1 - q * q) * 0.96;
            K.rect(xl + 0.005, y + q * r, z, l, r * 0.09, CH, Object.assign({ dir: 'x' }, o)); K.rect(xl + 0.0056, y, z + q * r, r * 0.09, l, CH, Object.assign({ dir: 'x' }, o)); } }
        break; }
      case 2: case 3: case 4: {   // dve luči na odbijaču: brighter (chrome), LED (cool, black rim), yellow LED
        const lens = n === 4 ? YEL : n === 3 ? LED : WARM, rim = n === 2 ? CH : BP, r = n >= 3 ? 0.07 : 0.078;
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
      case 12: {   // letev s stranskimi: two rows of LEDs across the whole roof, cooling ribs on the back, a round lamp turned out into the bend at each end
        const B = T.bar || [Math.max(0.3, ry != null ? Math.min(rw, 0.6) - 0.08 : (T.roof || prop(K, rx, 4)) - 0.15), 0.1, 0.085, 0.082], [w, h, d, r] = B, y = topR(rx, 0) + (T.up || 0.03), xf = rx + 0.04, xk = xf - d;
        for (const sd of [-1, 1]) { const z = sd * (m.roofFeet != null ? Math.min(w * 0.6, m.roofFeet) : w * 0.6), y0 = Math.min(topR(rx - 0.06, z), topR(rx - 0.02, z)); K.box(rx - 0.04, y0 - 0.002, z, 0.04, y - y0 + 0.006, 0.05, 0, AL, null, false, ob); }
        K.box((xf + xk) / 2, y, 0, d, h, w * 2, 0, BP, GR, false, ob);
        const c = K.hi ? 10 : 6, cw = (2 * w - 0.03) / c, ch = (h - 0.02) / 2;
        for (let j = 0; j < 2; j++) for (let i = 0; i < c; i++) K.rect(xf + 0.001, y + 0.01 + ch * (j + 0.5), -w + 0.015 + cw * (i + 0.5), cw * 0.84, ch * 0.78, LED, Object.assign({ dir: 'x' }, ob));
        for (let i = 0, k = K.hi ? 14 : 7; i < k; i++) K.rect(xk - 0.001, y + h / 2, -w + 2 * w * (i + 0.5) / k, w * 0.7 / k, h * 0.76, ALB, Object.assign({ dir: '-x' }, ob));
        for (const sd of [-1, 1]) { const a = 0.6, ax = [Math.cos(a), 0, sd * Math.sin(a)];
          K.box((xf + xk) / 2, y - 0.01, sd * (w + 0.007), d + 0.02, h + 0.02, 0.014, 0, AL, null, false, ob);
          lamp(K, [xf + 0.012, y + h / 2, sd * (w + 0.014 + r * 0.75)], ax, r, BP, LED, CH, ob, { d: r * 0.95, k: Math.max(9, seg(K, 12)) }); }
        break; }
      case 13: pod(BP, row(4, (py0 + py1) / 2, pw - 0.15, 0.09), 0.09, WARM, CH); break;          // relijski, 4 luči
      case 14: pod(BP, row(6, (py0 + py1) / 2, pw - 0.1, 0.07), 0.07, WARM, CH); break;          // relijski, 6 luči
      case 15: pod(BP, row(4, (py0 + py1) / 2, pw - 0.15, 0.09), 0.09, [1, 0.93, 0.78], BP, true); break;   // z ogrevanjem: the heater's wires on the lenses
      case 16: {   // tovarniški: a pod moulded in the body's paint on the bonnet's front edge, four deep lamps in it, and one of two on the roof's
        // a shell across the car, its rings at the half widths ws: [z, the ring's points (x, y)]
        const shell = (rings, cols, oo) => K.skin(rings.map(([z, pts]) => pts.map(q => [q[0], q[1], z])), (k, e) => cols[e], P, P, oo);
        const { lorry, H, W, yb, p } = podAt(K, M, m), ya = yb + H, xf = p + 0.1;
        const back = (x, z) => lorry ? [p - 0.005, ya + 0.02] : [x, K.topY(x, z) + 0.004], tail = K.fitted.hauba ? 0.2 : 0.3, foot = lorry ? 0.005 : 0.03;
        const full = (z) => [z, [[xf, yb], [xf, ya], [xf - 0.06, ya + 0.03], back(p - tail, z), [p - foot, yb]]],
          end = (z) => [z, [[p + 0.03, yb + 0.03], [p + 0.03, ya - 0.05], [p - 0.004, ya - 0.03], lorry ? [p - 0.006, ya - 0.04] : back(p - tail + 0.05, z), [p - foot, yb + 0.03]]];
        shell([end(-W), full(-W + 0.1), full(W - 0.1), end(W)], [CF, P, P, P, BP], o);
        const s1 = (W - 0.08) / 2, r1 = Math.min(0.125, s1 * 0.47, H / 2 - 0.012) * (T.pod ? 1.2 : 1), kl = Math.max(9, seg(K, 13));
        for (const q of [-1.5, -0.5, 0.5, 1.5]) lamp(K, [xf + 0.035, (yb + ya) / 2, q * s1], fw, r1, BP, COOL, CH, o, { d: 0.034, k: kl, open: true });
        const V = T.top || [Math.min(0.36, (T.roof || prop(K, rx, 4)) - 0.05), 0.235], yr = topR(rx, 0), r2 = Math.min(V[1] / 2 - 0.012, V[0] * 0.46), xb = rx - (K.fitted.stresna_zajemalka || K.fitted.streha || ry != null ? Math.min(0.08, T.tail || 1) : T.tail || 0.24), yf = yr + (ry != null ? 0 : 0.012), yk = ry != null ? -(T.sink || 0.012) : 0.002;
        const over = (z, d, e) => [z, [[rx + 0.045 - d, yf], [rx + 0.045 - d, yr + V[1] - e], [rx - d, yr + V[1] + 0.015 - e], [xb + d, topR(xb + d, z) + yk]]];
        shell([over(-V[0], 0.03, 0.04), over(-V[0] + 0.06, 0, 0), over(V[0] - 0.06, 0, 0), over(V[0], 0.03, 0.04)], [CF, P, P, BP], ob);
        for (const sd of [-1, 1]) lamp(K, [rx + 0.08, yr + 0.01 + V[1] / 2, sd * V[0] * 0.48], fw, r2, BP, COOL, CH, ob, { d: 0.034, k: kl, open: true });
        break; }
    }
  }

  DELI.add('aero', aero);
  DELI.add('hauba', hauba);
  DELI.add('maska', maska);
  DELI.add('zmigavci', zmigavci);
  DELI.add('relijske_luci', relijske);
})();
