/* Deli iz garaže, sklop 3 · barve: barva, crte, nalepke, gume, soncni_pas, zatemnitev, luc_pod_avtom, celjusti, zamasek (the contract:
   docs/deli.md). Loaded after js/deli.js, before the cars.
     Drawn in the body (DELI.add, the car's build calls K.deli(id, stock) where its mounts say):
       crte        racing stripes over the bonnet, the roof and the tailgate (K.strp: the stripes' colour, car.stripeCol or the game's),
                   the stock side stripe kept (the car's around); mounts.crte { z: [in, out] the band they lie in across, beside a
                   bonnet's scoop, x: [[x0, x1] ...] only these stretches of the top (not over an open bay or a canvas roof), w: the
                   top's half width, every band cut to it (a narrow bonnet: none past its edge; none: as drawn), fit: true, each band cut to
                   the top's own half width along the car, less 1.2 cm (JASTREB's nose narrowing to its mouth, the tail to its end), slash:
                   the doors' diagonal slashes' (8) top, as steep (none: 0.84, clipped at the belt; PANTER's door glass a pane from the belt),
                   dy: the side ones (7, 8, 13, 16) that much higher, KOLIBRI's sill-high bands on a tall body's flat side (GOLJAT's; none: as drawn),
                   sx: [x0, x1] the bands along the sides (7, 13) only that far (none: -1.48 to 1.45; SKAKAČ's sides under its wings),
                   up: with a garage bonnet fitted, the bands on the top that much higher (none: 0; a bonnet whose skin lies higher than a kit's: SAMUM's) }
       nalepke     decals on the sides, the bonnet beside its scoop and the roof (liveries); mounts.nalepke { side: [[x0, x1] ...] the
                   flat side's free stretches, y: [y0, y1] above the stripe, hood: { x: [x0, x1], z: [z0, z1] }, roof: { x: [x0, x1] },
                   band: [x0, x1] the ends of option 10's chequered band (none: from the rear stretch + 0.05 to the front one - 0.05; a
                   band that would be cut by one section of the shell more than its triangles allow: MEDVED's, at its rear door),
                    up: as the stripes' }
       soncni_pas  a band across the windscreen's top, edge to edge (texts in a 5 x 7 pixel font: generic or fictional);
                   mounts.soncni_pas { x: [top, foot], lift: more over a windscreen whose glass panels bulge over the top's line; pane:
                   [top inner, top corner, base inner, base corner], a windscreen that is a pane of its own (its right half), part: its part,
                   w: its half width (none: out to the top's crease, wt; a pane in a frame narrower than the loft's top, GAD's) }
       zamasek     the fuel cap on the side, in place of the stock one (flaps, aluminium, racing, carbon caps); mounts.zamasek { x, y, z, r, tilt, top: true (the filler on the car's top: x, z its middle, y the top's height there; in part) }
       celjusti    the brake calipers behind the rims' spokes (in the body: they never spin; a steered wheel turns past them a little);
                   with a brake kit (zavore) none of their own: the kit's caliper in their colour (DELI.calColour(n), js/deli/bok.js);
                   mounts.celjusti { r: [r0, r1] (m from the hub), a: [a0, a1] (degrees from forward, up) }
     The car's look (no shape of the body's: DELI.add with nothing to draw, so the vehicle shows them where its mounts have them):
       barva       the paint's finish (the colour stays car.color): gloss, matte, metallic, pearl, chameleon (this car's material: DELI.dress)
       zatemnitev  the glass's tint (and mirror, chameleon films): the material
       luc_pod_avtom   the underglow: a mesh of its own (additive, no texture) under the car, its colours and modes each frame
       gume        the tyres' look: tread blocks, a band round the outer wall (DELI.tyreLook: render.js kitBuild lays it over the wheels)
   DELI.dress(o) (render.js makeCarMesh, a car with parts): the material's finish and tint, the stripes' and decals' sheen (an attribute
   aDl: 1 paint, 0.66 stripe, 0.33 a reflective decal), the underglow, the body lowered (vzmeti), the tyre smoke's colour (dim_gum:
   js/deli/skriti.js); returns { low, step(dt, car, t, night, braking), smoke(k, t) } */
(function () {
  'use strict';
  if (typeof DELI === 'undefined') return;
  const rad = (d) => d * Math.PI / 180, BLK = [0.03, 0.03, 0.035], WHT = [0.95, 0.95, 0.93], RED = [0.78, 0.07, 0.06], YEL = [0.98, 0.8, 0.1], GOLD = [0.86, 0.66, 0.22];
  const CREAM = [0.93, 0.9, 0.8], CHR = [0.86, 0.87, 0.9];

  // ---- shapes in a plane (u, v): triangles for the decal layers (each convex: L.decal lays them in convex pieces) ----
  const area = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
  function earcut(P0) {   // a simple polygon (no holes) into triangles, ear by ear
    const P = area(P0) < 0 ? P0.slice().reverse() : P0.slice(), T = [], idx = P.map((_, i) => i);
    const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const inside = (p, a, b, c) => cr(a, b, p) >= 0 && cr(b, c, p) >= 0 && cr(c, a, p) >= 0;
    let guard = 0;
    while (idx.length > 3 && guard++ < 500) {
      let cut = false;
      for (let i = 0; i < idx.length; i++) { const ia = idx[(i + idx.length - 1) % idx.length], ib = idx[i], ic = idx[(i + 1) % idx.length], a = P[ia], b = P[ib], c = P[ic];
        if (cr(a, b, c) <= 1e-9) continue;
        if (idx.some(j => j !== ia && j !== ib && j !== ic && inside(P[j], a, b, c))) continue;
        T.push([a, b, c]); idx.splice(i, 1); cut = true; break; }
      if (!cut) break;
    }
    if (idx.length === 3) T.push(idx.map(i => P[i]));
    return T;
  }
  const ell = (cu, cv, ru, rv, n, a0) => Array.from({ length: n }, (_, i) => { const a = (a0 || 0) + i / n * Math.PI * 2; return [cu + Math.cos(a) * ru, cv + Math.sin(a) * rv]; });
  const rect = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
  const star = (cu, cv, R, rot) => { const P = []; for (let i = 0; i < 10; i++) { const a = (rot || 0) + Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? R * 0.42 : R; P.push([cu + Math.cos(a) * r, cv + Math.sin(a) * r]); }
    return P.map((p, i) => [[cu, cv], p, P[(i + 1) % 10]]); };   // (a fan from its middle)
  const ring = (cu, cv, r0, r1, n, sv) => Array.from({ length: n }, (_, i) => { const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2, k = sv || 1;
    return [[cu + Math.cos(a0) * r0, cv + Math.sin(a0) * r0 * k], [cu + Math.cos(a1) * r0, cv + Math.sin(a1) * r0 * k], [cu + Math.cos(a1) * r1, cv + Math.sin(a1) * r1 * k], [cu + Math.cos(a0) * r1, cv + Math.sin(a0) * r1 * k]]; });
  // a lightning bolt from (u0, v0) to (u1, v1), w wide
  const bolt = (u0, v0, u1, v1, w) => { const du = u1 - u0, dv = v1 - v0, L = Math.hypot(du, dv), tu = du / L, tv = dv / L, nu = -tv, nv = tu, at = (s, n) => [u0 + tu * L * s + nu * w * n, v0 + tv * L * s + nv * w * n];
    return [at(0, 0.5), at(0.5, 0.9), at(0.44, 0.15), at(1, 0), at(0.5, -0.9), at(0.56, -0.15), at(0, -0.5)]; };
  // flames: tongues from a base line (u0 at the front, v0..v1 tall) licking back towards u1, each a curved tapered tongue
  const flames = (u0, u1, v0, v1, k, seed) => { const T = []; for (let i = 0; i < k; i++) { const f = (i + 0.5) / k, vc = v0 + (v1 - v0) * f, len = (u1 - u0) * (0.55 + 0.45 * Math.abs(Math.sin(i * 2.3 + (seed || 0)))), hw = (v1 - v0) / k * 0.62;
    const P = [], N = 4; for (let j = 0; j <= N; j++) { const s = j / N, w = hw * (1 - s) ** 0.8, c = Math.sin(s * Math.PI) * hw * 0.8 * (i % 2 ? 1 : -1); P.push([u0 + len * s, vc + c + w]); }
    for (let j = N - 1; j >= 0; j--) { const s = j / N, w = hw * (1 - s) ** 0.8, c = Math.sin(s * Math.PI) * hw * 0.8 * (i % 2 ? 1 : -1); P.push([u0 + len * s, vc + c - w]); }
    T.push(P); } return T; };
  const rnd = (seed) => { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };

  // the layers: polygons (any simple polygon, or triangles) laid on the main loft's side (u = x, v = y) or top (u = x, v = z)
  // o (a car whose own paint or start number lies where they go; without it all as is): lift: the side's pieces that much further off the
  // paint (over the stock livery's layers, which are as high); num: [x0, x1, y0, y1] the start number on the side, the pieces cut round it
  function layer(K, o) {
    const LD = K.mainDecal(), UP = o && o.up && K.fitted && K.fitted.hauba ? o.up : 0;   // (up: with a garage bonnet fitted, the top's pieces that much higher: its skin lies that much higher than a kit's, SAMUM's)
    const tris = (poly) => poly.length === 3 ? [poly] : poly.length === 4 && area(poly) !== 0 && convex(poly) ? [poly] : earcut(poly);
    // (on the top: a piece cut where the crown's edge starts across, |z| 0.38 of the top's half width (render.js kitDecal topY: flat in the
    // middle, a straight fall outside it): its corners on the bends, never a chord under the crown)
    const cutV = (P, v, keep) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = keep(a[1]), ib = keep(b[1]); if (ia) out.push(a); if (ia !== ib) { const t = (v - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, v]); } } return out; };
    const fine = (T) => { const out = []; for (const t of T) { const xc = t.reduce((q, p) => q + p[0], 0) / t.length, zk = LD.prop(xc, 'wt') * 0.38;
      for (const [lo, hi] of [[-9, -zk], [-zk, zk], [zk, 9]]) { const P = cutV(cutV(t, lo, (v) => v >= lo), hi, (v) => v <= hi); if (P.length >= 3 && Math.abs(area(P)) > 1e-9) out.push(P); } } return out; };
    // a convex piece less the rectangle [x0, x1, y0, y1]: what is left of it behind, ahead, under and over it
    const half = (P, i, v, s) => { const out = []; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], da = (a[i] - v) * s, db = (b[i] - v) * s; if (da >= 0) out.push(a);
      if ((da > 0 && db < 0) || (da < 0 && db > 0)) { const t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
    const round = (P, [x0, x1, y0, y1]) => { const mid = half(half(P, 0, x0, 1), 0, x1, -1), U = [half(P, 0, x0, -1), half(P, 0, x1, 1), half(mid, 1, y0, -1), half(mid, 1, y1, 1)];
      return half(half(mid, 1, y0, 1), 1, y1, -1).length < 3 ? [P] : U.filter(Q => Q.length >= 3 && Math.abs(area(Q)) > 1e-7); };
    const convex = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], c = P[(i + 2) % P.length], z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]); if (Math.abs(z) < 1e-12) continue; if (s && Math.sign(z) !== s) return false; s = Math.sign(z); } return true; };
    return {
      LD,
      side: (poly, col, lift, sides) => { for (const t of tris(poly)) for (const p of o && o.num ? round(t, o.num) : [t]) LD.side(p, col, sides, (lift || 0.009) + (o && o.lift || 0)); },
      top: (poly, col, lift) => { for (const t of fine(tris(poly))) LD.top(t, col, (lift || 0.008) + UP); },
      topZ: (poly, col, lift) => { for (const t of fine(tris(poly))) { LD.top(t, col, (lift || 0.008) + UP); LD.top(t.map(([u, v]) => [u, -v]).reverse(), col, (lift || 0.008) + UP); } },   // (mirrored across)
    };
  }
  // a windscreen that is a pane of its own, not the loft's band (LEV KABRIO's): pane [top inner, top corner, base inner, base corner] of its
  // right half (mirrored), a facet flat across the middle and one each side from the inner edge out to the corner, each side facet two
  // triangles split from its top corner to the base's inner point (as the car's K.face splits its quad). A point (x from the top's to the
  // base's, z) on the plane under it, lifted along that plane's normal; pieces cut at the folds and the side facets' diagonals, each on
  // one plane
  function paneLayer(K, pane, part) {
    const [TI, TC, BI, BC] = pane, mix = (a, b, t) => [0, 1, 2].map(i => a[i] + (b[i] - a[i]) * t), tOf = (x) => (x - TI[0]) / (BI[0] - TI[0]);
    const I = (x) => mix(TI, BI, tOf(x)), C = (x) => mix(TC, BC, tOf(x)), fold = (x) => I(x)[2];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], crs = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    const plane = (A, B, D) => { const n = crs(sub(B, A), sub(D, A)), l = Math.hypot(...n) * (n[1] < 0 ? -1 : 1), u = n.map(q => q / l);   // (its normal up / out)
      return { n: u, y: (x, z) => A[1] - (u[0] * (x - A[0]) + u[2] * (z - A[2])) / u[1] }; };
    const PL = [plane(TI, BI, [TI[0], TI[1], -TI[2]]), plane(TC, BC, BI), plane(TC, BI, TI)];   // (the middle; the right side's outer triangle, its inner one)
    const g = (x, a) => (BI[0] - TC[0]) * (a - TC[2]) - (BI[2] - TC[2]) * (x - TC[0]), gOut = Math.sign(g(BC[0], BC[2])) || 1;   // (which side of the diagonal: > 0 the outer triangle)
    const cut = (P, f) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], fa = f(a), fb = f(b); if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
    const o = { part: part || 'body' };
    const top = (poly, col, lift) => { const l = lift || 0.008, pcs = [[cut(cut(poly, (p) => p[1] + fold(p[0])), (p) => fold(p[0]) - p[1]), 0, 1]];
      for (const sd of [-1, 1]) { const S = cut(poly, (p) => sd * p[1] - fold(p[0])), G = (p) => gOut * g(p[0], sd * p[1]);
        pcs.push([cut(S, G), 1, sd], [cut(S, (p) => -G(p)), 2, sd]); }
      for (const [P, f, sd] of pcs) { if (P.length < 3) continue; const n = [PL[f].n[0], PL[f].n[1], PL[f].n[2] * sd];
        const Q = P.map(([x, z]) => [x + n[0] * l, PL[f].y(x, sd * z) + n[1] * l, z + n[2] * l]);
        const N = [0, 0, 0]; for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length]; N[0] += (a[1] - b[1]) * (a[2] + b[2]); N[1] += (a[2] - b[2]) * (a[0] + b[0]); N[2] += (a[0] - b[0]) * (a[1] + b[1]); }
        K.face(N[0] * n[0] + N[1] * n[1] + N[2] * n[2] < 0 ? Q.slice().reverse() : Q, col, o); } };
    return { LD: { prop: (x) => C(x)[2] - 0.016 }, top };   // (the band out to 1.2 cm inside the pane's edge, under its frame)
  }
  // the top's painted runs along x (the main loft's segments that are not glass: the windscreen 'gf', the rear window 'gr')
  function paintRuns(K, x0, x1) {
    const S = K.body.secs, R = []; let a = null;
    for (let j = 0; j < S.length - 1; j++) { const glass = S[j][7] === 'gf' || S[j][7] === 'gr', xa = S[j][0], xb = S[j + 1][0];
      if (!glass) { if (a == null) a = xa; } else if (a != null) { R.push([a, xa]); a = null; }
      if (j === S.length - 2 && a != null) R.push([a, xb]); }
    return R.map(([a, b]) => [Math.max(a, x0 == null ? -1e9 : x0), Math.min(b, x1 == null ? 1e9 : x1)]).filter(([a, b]) => b - a > 0.004);
  }

  // ================================================================ crte: racing stripes over the top
  // each option: its bands across [z0, z1] (mirrored), the colour of each (S: the stripes' own), the sheen (DELI.dress: STRIPE_FIN)
  const FINE = { kolibri: 1, raketa: 1, jastreb: 1, postri: 1, pokrogli: 1, pobli: 2, pmestni: 2 };   // (a finely cut body: the factory set's flash shorter, 2 without the chrome edge: under 300 triangles)
  const NARROW = { gad: 0.056, jastreb: 0.056, hrosc: 0.05 };   // (the narrow pair wider on the cars with stripes of their own)
  function crte(K, n, m, M) {
    // (16 patterns that tell apart at a glance: centre, outboard, offset, tapered, full-width, bonnet-only, chequered, along the sides,
    // diagonal; mounts.crte.z the outboard band beside the bonnet's scoop, the centre ones run over it)
    const Z = m.z || [0.27, 0.47], S = K.strp, ly = layer(K, m.up ? { up: m.up } : undefined), runs = m.x ? [].concat(...m.x.map(([a, b]) => paintRuns(K, a, b))) : paintRuns(K), X0 = runs.length ? runs[0][0] : -1.7, X1 = runs.length ? runs[runs.length - 1][1] : 1.7;
    const W = m.w, cz = (z) => W == null ? z : Math.max(-W, Math.min(W, z));   // (w: the top's half width, the bands cut to it)
    // fit: a piece (x, z) cut to |z| <= the top's half width less 1.2 cm, in pieces between the loft's sections (the width straight between them)
    const half = (P, f) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], fa = f(a), fb = f(b); if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
    // (the stretches it lies within whole: one piece, as drawn without fit)
    const KN = K.body.secs.map(r => r[0]), fit = (P) => { if (!m.fit) return [P]; const out = [], push = (Q) => { if (Q.length >= 3 && Math.abs(area(Q)) > 1e-6) out.push(Q); }; let r0 = null;
      const span = (a, b) => half(half(P, (p) => p[0] - a), (p) => b - p[0]), flush = (b) => { if (r0 != null) push(span(r0, b)); r0 = null; };
      for (let k = 0; k < KN.length - 1; k++) { const x0 = KN[k], x1 = KN[k + 1], h0 = ly.LD.prop(x0, 'wt') - 0.012, h1 = ly.LD.prop(x1, 'wt') - 0.012, h = (x) => h0 + (h1 - h0) * (x - x0) / (x1 - x0);
        const Q = span(x0, x1); if (Q.length < 3) { flush(x0); continue; }
        if (Q.every((p) => Math.abs(p[1]) <= h(p[0]) + 1e-9)) { if (r0 == null) r0 = x0; continue; }
        flush(x0); push(half(half(Q, (p) => h(p[0]) - p[1]), (p) => h(p[0]) + p[1])); }
      flush(KN[KN.length - 1]); return out; };
    const band = (z0, z1, col, o) => { o = o || {}; if (W != null) { z0 = cz(z0); z1 = cz(z1); if (z1 - z0 < 0.004) return; } for (const [xa, xb] of runs) { if (o.x && (xb < o.x[0] || xa > o.x[1])) continue; const a = Math.max(xa, o.x ? o.x[0] : -9), b = Math.min(xb, o.x ? o.x[1] : 9);
      for (const P of fit(rect(a, z0, b, z1))) { if (o.one) ly.top(P, col, 0.007); else ly.topZ(P, col, 0.007); } } };
    const taper = (zc, w0, w1, col) => { for (const [xa, xb] of runs) { const w = (x) => w1 + (w0 - w1) * (x - X0) / ((X1 - X0) || 1);   // (wide at the nose, narrow at the tail)
      if (W != null && cz(zc + w(xa) / 2) - cz(zc - w(xa) / 2) < 0.004 && cz(zc + w(xb) / 2) - cz(zc - w(xb) / 2) < 0.004) continue;
      for (const P of fit([[xa, cz(zc - w(xa) / 2)], [xb, cz(zc - w(xb) / 2)], [xb, cz(zc + w(xb) / 2)], [xa, cz(zc + w(xa) / 2)]])) ly.topZ(P, col, 0.007); } };
    const SX = m.sx || [-1.48, 1.45], DY = m.dy || 0, side = (y0, y1, col, x0, x1) => ly.side(rect(x0 == null ? SX[0] : x0, y0 + DY, x1 == null ? SX[1] : x1, y1 + DY), col, 0.006);   // (sx: the bands along the sides only that far; dy: on a tall side)
    const zo = Z[0], zi = Z[1];
    switch (n) {
      case 1: band(0.07, 0.07 + (NARROW[M && M.id] || 0.04), S); break;                                                       // ozki črti: a narrow pair in the middle
      case 2: band(zo + 0.02, zi - 0.04, S); break;                                             // široki črti: a wide pair outboard
      case 3: band(0.035, 0.05, BLK); band(0.05, 0.15, S); band(0.15, 0.165, BLK); break;     // črte z robom: a centre pair, black edges
      case 4: band(-0.16, 0.16, S, { one: true }); band(0.16, 0.19, BLK); break;               // dvobarvne: one broad band, black beside it
      case 5: band(-zi + 0.02, -zo, S, { one: true }); break;                                   // folija: one stripe off-centre, on the left
      case 6: band(-0.025, 0.025, S, { one: true }); band(0.07, 0.1, S); band(0.14, 0.155, S); break;   // folija z robom: three in the middle, the outer thinner
      case 7: { const h = Math.min(0.14, zi * 0.5); band(-h, h, S, { one: 1 }); band(h + 0.03, h + 0.055, S); break; }   // kovinska folija: one broad stripe down the middle, a thin line each side
      case 8: { const y1 = m.slash || 0.84, dx = m.slash ? 0.35 * (y1 - 0.55) / 0.29 : 0.35;   // (slash: their top lower, as steep: under a door's glass that starts at the belt)
        for (const [x0, w] of [[0.55, 0.12], [0.3, 0.06]]) ly.side([[x0, 0.55 + DY], [x0 + w, 0.55 + DY], [x0 + w - dx, y1 + DY], [x0 - dx, y1 + DY]], S, 0.006); band(0.07, 0.15, S, { x: [0.82, 9] }); break; }   // odsevna: diagonal slashes on the doors
      case 9: taper(0.2, 0.2, 0.04, S); break;                                                  // lakirani črti: a pair narrowing from the nose to the tail
      case 10: band(0.04, 0.15, S, { x: [0.82, 9] }); band(0.15, 0.165, BLK, { x: [0.82, 9] }); band(0.04, 0.15, S, { x: [-9, -1.6] }); break;   // lakirane z robom: on the bonnet and the tailgate only
      case 11: band(-0.3, 0.3, S, { one: true }); break;                                        // kovinski lak: one band the width of the roof's middle
      case 12: band(-0.08, 0.08, S, { one: true }); band(0.08, 0.16, K.shade(S, 0.78)); band(0.16, 0.22, K.shade(S, 0.55)); break;   // biserni lak: a band fading outwards
      case 13: band(zi - 0.012, zi - 0.004, GOLD); band(zi + 0.012, zi + 0.02, GOLD); side(0.82, 0.83, GOLD); break;   // ročno lakirane: gold pinstripes along the top's edges and the waist
      case 14: { const runR = runs.filter(r => r[1] - r[0] > 0.5)[0] || runs[0], k = 10, d = (runR[1] - runR[0]) / k;   // ročno z robom: a chequered band down the roof, edged
        for (let i = 0; i < k; i++) for (let j = 0; j < 2; j++) ly.top(rect(runR[0] + i * d, -0.1 + j * 0.1, runR[0] + (i + 1) * d, j * 0.1), (i + j) % 2 ? BLK : WHT, 0.007);
        band(0.1, 0.115, S, { x: [runR[0], runR[1]] }); band(0.04, 0.12, S, { x: [0.82, 9] }); break; }
      case 15: band(0.12, 0.3, S, { one: true }); band(0.33, 0.37, S, { one: true }); break;   // večplastne: a wide and a narrow stripe off-centre, on the right
      case 16: { const a = Math.max(0.01, zo - 0.13), b = zi - 0.02; band(a, b - 0.012, S); const f = FINE[M && M.id] || 0; if (f < 2) band(b - 0.012, b, CHR, { x: [0.6, 9] });   // tovarniške: a pair twice as broad, edged in chrome on the bonnet, a broad flash along the whole sides
        side(0.58, 0.68, S, f ? Math.max(SX[0], -0.8) : null, f ? Math.min(SX[1], 0.8) : null); break; }
    }
  }

  // ================================================================ nalepke: decals
  // each in two layers (a dark outline a little bigger under it, or flames' yellow cores over their red), cut clean, laid flat on the paint
  const grow = (P, k, cu, cv) => { const n = P.length, c = cu != null ? [cu, cv] : [P.reduce((a, q) => a + q[0], 0) / n, P.reduce((a, q) => a + q[1], 0) / n]; return P.map(([u, v]) => [c[0] + (u - c[0]) * k, c[1] + (v - c[1]) * k]); };
  const STARS = { miska: 2, jastreb: 3, blisk: 2 };   // (stars along the sides too: cars with decals of their own)
  function nalepke(K, n, m, M) {
    const ly = layer(K, m), S = K.strp, sd = m.side || [[-0.33, 0.77]], Y = m.y || [0.55, 0.84], H = m.hood, RF = m.roof, y0 = Y[0], y1 = Y[1], ym = (y0 + y1) / 2, yh = y1 - y0;
    const door = sd[0], fen = sd[1] || sd[0], qua = sd[2] || sd[0];
    const RD = [0.86, 0.14, 0.05], OR = [1, 0.5, 0.06], YE = [1, 0.88, 0.2];
    // flames: red tongues, a yellow core over each (scaled towards the tongue's root)
    const fire = (put, u0, u1, v0, v1, k, seed) => flames(u0, u1, v0, v1, k, seed).forEach((P) => { const N = P.length, vc = (P[0][1] + P[N - 1][1]) / 2;
      put(P, RD, 0.006); put(grow(P, 0.6, u0, vc).map(([u, v]) => [u, vc + (v - vc) * 0.8]), YE, 0.008); });
    const outlined = (put, P, col, k) => { put(grow(P, k || 1.14), BLK, 0.006); put(P, col, 0.008); };
    const starO = (put, cu, cv, R, rot, col) => { for (const t of star(cu, cv, R * 1.16, rot)) put(t, BLK, 0.006); for (const t of star(cu, cv, R, rot)) put(t, col, 0.008); };
    const sideP = (P, col, lift) => ly.side(P, col, lift), topP = (P, col, lift) => ly.topZ(P, col, lift);
    const hoodSide = (fn) => { if (H) fn(H.x[0], H.x[1], H.z[0], H.z[1]); };
    const chq = (put, u0, u1, v0, v1, nu, nv, shear) => { const du = (u1 - u0) / nu, dv = (v1 - v0) / nv, sh = shear || 0;   // (a chequered field, its columns leaning by shear: a flag waving)
      put([[u0 - 0.008, v0 - 0.008], [u1 + 0.008 + sh * (v1 - v0), v0 - 0.008], [u1 + 0.008 + sh * (v1 - v0), v1 + 0.008], [u0 - 0.008, v1 + 0.008]].map(([u, v]) => [u + sh * (v - v0), v]), BLK, 0.006);
      for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) if ((i + j) % 2) put(rect(u0 + i * du, v0 + j * dv, u0 + (i + 1) * du, v0 + (j + 1) * dv).map(([u, v]) => [u + sh * (v - v0), v]), WHT, 0.008); };
    switch (n) {
      case 1: starO(sideP, (qua[0] + qua[1]) / 2 + 0.1, ym, yh * 0.55, 0, S); break;   // majhna zvezda: a star with a dark outline on each rear quarter
      case 2: outlined(sideP, [[door[0] + 0.12, y1 - 0.02], [door[0] + 0.42, y1 - 0.02], [door[0] + 0.33, ym + 0.03], [door[0] + 0.5, ym + 0.03], [door[0] + 0.18, y0 + 0.01], [door[0] + 0.27, ym - 0.03], [door[0] + 0.1, ym - 0.03]], YE, 1.1); break;   // strela: a lightning bolt on each door
      case 3: { const u0 = fen[0] + 0.08; sideP(rect(u0 - 0.02, ym - 0.13, u0 - 0.008, ym + 0.11), BLK, 0.008); chq(sideP, u0, u0 + 0.26, ym - 0.02, ym + 0.11, 6, 3, 0.25); break; }   // mala šahovnica: a chequered flag on its pole
      case 4: fire(sideP, fen[0] + 0.02, fen[1] - 0.05, y0 + yh * 0.12, y1 - yh * 0.12, 3, 1); break;   // majhni plameni: flames out of the front wheel arches
      case 5: hoodSide((x0, x1, z0, z1) => starO(topP, (x0 + x1) / 2, (z0 + z1) / 2, Math.min(x1 - x0, z1 - z0) * 0.42, Math.PI / 2, S));
        for (const [a, b] of [door, fen, qua].slice(0, STARS[M && M.id] || 0)) starO(sideP, (a + b) / 2, ym, yh * 0.43, Math.PI / 2, S); break;   // zvezda: a big star each side of the scoop
      case 6: hoodSide((x0, x1, z0, z1) => fire(topP, x1, x0 + 0.15, z0 + 0.02, z1 - 0.01, 2, 2)); break;   // plameni: flames back from the bonnet's nose
      case 7:   // šahovnica: a chequered band across the bonnet's nose and one across the roof
        hoodSide((x0, x1, z0, z1) => { const w = Math.min(0.24, x1 - x0 - 0.04); chq(topP, x1 - 0.02 - w, x1 - 0.02, z0, z1, 4, Math.max(2, Math.round((z1 - z0) / 0.06))); });
        if (RF) { const w = Math.min(0.3, (RF.x[1] - RF.x[0]) * 0.6), c = (RF.x[0] + RF.x[1]) / 2; chq(ly.top, c - w / 2, c + w / 2, -0.32, 0.32, 4, 8); } break;
      case 8: hoodSide((x0, x1, z0, z1) => outlined(topP, [[x1 - 0.03, z0 + 0.02], [x1 - 0.03, z0 + 0.12], [(x0 + x1) / 2 + 0.04, z0 + 0.1], [(x0 + x1) / 2 + 0.06, z1 - 0.02], [x0 + 0.04, z1 - 0.03], [(x0 + x1) / 2 - 0.04, (z0 + z1) / 2 + 0.03], [(x0 + x1) / 2 - 0.06, z0 + 0.04]], YE, 1.08)); break;   // velika strela
      case 9: fire(sideP, door[1] - 0.02, door[0] + 0.02, y0 + 0.02, y1 - 0.02, 5, 1); break;   // plameni po bokih: flames along each side from the front of the door
      case 10: { const b = m.band || [qua[0] + 0.05, fen[1] - 0.05]; sideP(rect(b[0], y1 - 0.15, b[1], y1 - 0.14), S, 0.008); chq(sideP, b[0], b[1], y1 - 0.12, y1 - 0.04, 26, 2); break; }   // šahovnica po bokih: a chequered band, a line under it (m.band: its ends)
      case 11: {   // dirkalni vzorec: a swoosh tapering back along each side, three speed lines at its nose, a wedge on the bonnet
        sideP([[fen[1] - 0.04, ym + 0.07], [qua[0] + 0.15, ym + 0.01], [qua[0] + 0.15, ym - 0.01], [fen[1] - 0.04, ym - 0.06]], S, 0.008);
        for (let i = 0; i < 3; i++) sideP([[fen[1] - 0.06 - i * 0.07, y1 - 0.03], [fen[1] - 0.1 - i * 0.07, y1 - 0.03], [fen[1] - 0.17 - i * 0.07, ym + 0.1], [fen[1] - 0.13 - i * 0.07, ym + 0.1]], BLK, 0.008);
        hoodSide((x0, x1, z0, z1) => topP([[x1 - 0.02, z0 + 0.02], [x1 - 0.02, z1 - 0.02], [x0 + 0.1, z0 + 0.04]], S, 0.008)); break; }
      case 12: for (const [a, b, col] of [[0.06, 0.1, RD], [0.13, 0.17, OR], [0.2, 0.24, YE]]) sideP([[qua[0] + 0.05, y0 + a * yh / 0.34], [fen[1] - 0.05, y0 + a * yh / 0.34], [fen[1] - 0.12, y0 + b * yh / 0.34], [qua[0] + 0.05, y0 + b * yh / 0.34]], col, 0.008); break;   // retro pasovi: three bands, slanted at the front
      case 13: {   // dirkalna podoba: big swept blocks along the sides, over the bonnet's sides and the roof
        sideP([[fen[1] - 0.02, y0 + 0.02], [fen[1] - 0.02, y1 - 0.02], [door[0] + 0.3, y1 - 0.02], [door[0] - 0.05, y0 + 0.02]], S, 0.008);
        sideP([[door[0] - 0.1, y0 + 0.02], [door[0] + 0.25, y1 - 0.02], [door[0] + 0.12, y1 - 0.02], [door[0] - 0.23, y0 + 0.02]], BLK, 0.008);
        sideP([[qua[0] + 0.05, y0 + 0.02], [qua[1] - 0.2, y0 + 0.02], [qua[1] - 0.45, y1 - 0.02], [qua[0] + 0.05, y1 - 0.02]], RD, 0.008);
        hoodSide((x0, x1, z0, z1) => topP(rect(x0, z0, x1, z1), S, 0.008));
        if (RF) { ly.top(rect(RF.x[0], -0.22, RF.x[1], 0.22), S, 0.008); ly.topZ(rect(RF.x[0], 0.22, RF.x[1], 0.28), BLK, 0.008); } break; }
      case 14: {   // kamuflaža: blobs in greens and browns all over
        const R = rnd(14), C = [[0.24, 0.34, 0.14], [0.5, 0.4, 0.22], [0.08, 0.1, 0.06], [0.62, 0.62, 0.42]];
        for (const [x0, x1] of [qua, door, fen]) for (let i = 0; i < 3; i++) { const u = x0 + 0.08 + R() * (x1 - x0 - 0.16), v = y0 + 0.06 + R() * (yh - 0.12); sideP(ell(u, v, 0.11 + R() * 0.08, 0.06 + R() * 0.05, 5, R() * 3), C[i % 4], 0.008); }
        hoodSide((hx0, hx1, hz0, hz1) => { for (let i = 0; i < 3; i++) topP(ell(hx0 + 0.1 + R() * (hx1 - hx0 - 0.2), hz0 + 0.05 + R() * (hz1 - hz0 - 0.1), 0.08, 0.05, 7, R() * 3), C[(i + 1) % 4], 0.008); });
        if (RF) for (let i = 0; i < 4; i++) ly.top(ell(RF.x[0] + 0.1 + R() * (RF.x[1] - RF.x[0] - 0.2), (R() - 0.5) * 0.7, 0.12, 0.07, 7, R() * 3), C[i % 4], 0.008); break; }
      case 15: {   // retro dirkalna: a broad band over the roof and the bonnet's sides, a cream disc on the doors, a gold pinstripe along
        if (RF) ly.top(rect(RF.x[0], -0.18, RF.x[1], 0.18), S, 0.008);
        hoodSide((x0, x1, z0) => topP(rect(x0, z0, x1, z0 + 0.12), S, 0.008));
        sideP(rect(qua[0] + 0.05, y1 - 0.05, fen[1] - 0.05, y1 - 0.035), GOLD, 0.008);
        sideP(ell((door[0] + door[1]) / 2 + 0.25, ym, yh * 0.4, yh * 0.4, K.hi ? 18 : 12), CREAM, 0.008); break; }
      case 16: {   // po meri: shards, parallel slashes in the stripes' colour and black down each side, one on each side of the bonnet
        for (const [x0, x1] of [qua, door, fen]) { const k = 3, w = (x1 - x0 - 0.1) / k; for (let i = 0; i < k; i++) { const u = x0 + 0.05 + i * w;
          sideP([[u, y0 + 0.03], [u + w * 0.55, y0 + 0.03], [u + w * 0.95, y1 - 0.03], [u + w * 0.4, y1 - 0.03]], i % 2 ? BLK : S, 0.008); } }
        hoodSide((x0, x1, z0, z1) => topP([[x0 + 0.05, z0], [x1 - 0.03, (z0 + z1) / 2], [x0 + 0.05, z1]], BLK, 0.008)); break; }
    }
  }

  // ================================================================ soncni_pas: the band across the windscreen's top
  // a 5 x 7 pixel font (rows top down, '#' lit) for the texts (generic words, the car's start number shown as 07: the band is shared by
  // every car of the model; the garage shows the player's own when it has them)
  const FONT = { A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
    D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'], E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
    I: ['.###.', '..#..', '..#..', '..#..', '..#..', '..#..', '.###.'], J: ['..###', '...#.', '...#.', '...#.', '...#.', '#..#.', '.##..'],
    L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'], N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
    O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
    S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'], V: ['#...#', '#...#', '#...#', '#...#', '#...#', '.#.#.', '..#..'],
    '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
    '-': ['.....', '.....', '.....', '.###.', '.....', '.....', '.....'], ' ': ['.....', '.....', '.....', '.....', '.....', '.....', '.....'] };
  // a text's lit pixels as rectangles (each row's runs, merged down the rows where they match): [c0, r0, c1, r1] in pixels
  function glyphRects(txt) {
    const cols = txt.length * 6 - 1, grid = []; for (let r = 0; r < 7; r++) { let row = ''; for (const ch of txt) row += (FONT[ch] || FONT[' '])[r] + '.'; grid.push(row); }
    const R = [], open = new Map();
    for (let r = 0; r < 7; r++) { const runs = []; let c = 0; while (c < cols) { if (grid[r][c] === '#') { let e = c; while (e < cols && grid[r][e] === '#') e++; runs.push([c, e]); c = e; } else c++; }
      const next = new Map(); for (const [a, b] of runs) { const k = a + ',' + b, q = open.get(k); if (q) { q[3] = r + 1; next.set(k, q); } else { const nq = [a, r, b, r + 1]; R.push(nq); next.set(k, nq); } }
      open.clear(); for (const [k, v] of next) open.set(k, v); }
    return { R, cols };
  }
  const SUN = { 1: { c: BLK }, 2: { c: WHT }, 3: { c: YEL }, 4: { c: 's' }, 5: { c: [0.1, 0.25, 0.75], fade: true }, 6: { c: [0.08, 0.5, 0.2], fade: true }, 7: { c: [0.3, 0.31, 0.33], fade: true },
    8: { rainbow: true }, 9: { c: BLK, txt: '07', tc: WHT }, 10: { c: BLK, txt: 'DRIVER', tc: WHT }, 11: { c: WHT, txt: 'SLOVENIJA', tc: [0.1, 0.25, 0.75] }, 12: { c: BLK, txt: 'DRIVER CO-DRIVER', tc: YEL },
    13: { c: WHT, refl: true }, 14: { c: 's', print: true }, 15: { c: [0.16, 0.16, 0.17], perf: true }, 16: { c: 's', print: true, refl: true } };
  // (how deep the band comes, by level: a narrow strip, the whole band, the deepest with its two ends drawn down along the pillars (the middle, the driver's view, stays free))
  const SUND = { 1: 0.6, 8: 1, 16: 1.12 }, SUNE = { 16: 0.5 }, SUNL = { jezek: 0.005, zmaj: 0.005 };   // (SUNL: the deepest a little higher over a strongly crowned windscreen)
  function soncni_pas(K, n, m, M) {
    // (the band from the windscreen's top edge down, over its whole width to the A-pillars: at each x out to the top's crease, wt)
    const o = SUN[n]; if (!o) return; const ly = m.pane ? paneLayer(K, m.pane, m.part) : layer(K), LD = ly.LD, X = m.x || [0.16, 0.31], c = (q) => q === 's' ? K.strp : q, x0 = X[0], x1 = X[0] + (X[1] - X[0]) * (SUND[n] || 1), d = x1 - x0;
    const up = (m.lift || 0) + (SUNE[n] && M && SUNL[M.id] || 0);   // (lift: over a windscreen whose glass panels bulge over the top's line, MIŠKA's one panel from the roof to the cowl)
    const W = (x) => m.w != null ? m.w : LD.prop(x, 'wt') + 0.004, band = (xa, xb, col, lift) => ly.top([[xa, -W(xa)], [xb, -W(xb)], [xb, W(xb)], [xa, W(xa)]], col, (lift || 0.006) + up), Wm = W(x0);
    if (o.rainbow) { const RB = [[0.85, 0.12, 0.1], [0.95, 0.55, 0.08], [0.95, 0.85, 0.1], [0.15, 0.6, 0.25], [0.15, 0.35, 0.85]]; RB.forEach((col, i) => band(x0 + d * i / 5, x0 + d * (i + 1) / 5, col)); return; }
    if (o.fade) { band(x0, x0 + d * 0.55, c(o.c)); band(x0 + d * 0.55, x0 + d * 0.78, K.shade(c(o.c), 0.7)); band(x0 + d * 0.78, x1, K.shade(c(o.c), 0.45)); return; }
    if (o.perf) { band(x0, x0 + d * 0.4, c(o.c)); const k = K.hi ? 22 : 14; for (let r = 0; r < 3; r++) for (let i = 0; i < k; i++) { const xs = x0 + d * (0.45 + r * 0.19), z = -Wm + (i + 0.5 + (r % 2) * 0.5) * 2 * Wm / (k + 0.5);
      ly.top(rect(xs, z - 0.012, xs + d * 0.1, z + 0.012), c(o.c), 0.006 + up); } return; }
    if (SUNE[n]) { band(x0, (x0 + x1) / 2, c(o.c)); band((x0 + x1) / 2, x1, c(o.c)); } else band(x0, x1, c(o.c));   // (the deepest in two, over the crown)
    if (SUNE[n]) { const e = d * SUNE[n], w = W(x1), we = W(x1 + e); for (const s of [-1, 1]) { const q = [x1 + e / 2, s * (w * 0.4 + we) / 2], T = (f) => ly.top(s > 0 ? f : f.reverse(), c(o.c), 0.009 + up);   // (the slant in two, over the glass's crown)
        T([[x1, s * w * 0.4], q, [x1, s * w]]); T([q, [x1 + e, s * we], [x1, s * w]]); } }
    if (o.print) for (let i = 0; i < 8; i++) { const z = -Wm + (i + 0.5) * 2 * Wm / 8; ly.top([[x0 + d * 0.15, z - 0.05], [x1 - d * 0.15, z], [x0 + d * 0.15, z + 0.05]], i % 2 ? BLK : WHT, 0.008 + up); }
    if (o.txt) { const G = glyphRects(o.txt), px = Math.min(d * 0.8 / 7, 2 * Wm * 0.9 / G.cols), zs = G.cols * px / 2, xt = x0 + (d - 7 * px) / 2;   // (read from the front: left to right is the car's right to left)
      for (const [c0, r0, c1, r1] of G.R) ly.top(rect(xt + r0 * px, zs - c1 * px, xt + r1 * px, zs - c0 * px), c(o.tc), 0.009 + up); }
  }

  // ================================================================ zamasek: the fuel cap on the side (in place of the stock one)
  // m { x, y, z: its middle on the side (z > 0 the right one), r: its radius, tilt: the side's dz/dx there (a quarter tapering in plan) }; each option: a flap or a cap, its ring, its details
  const ZAM = { 1: { flap: [0.1, 0.1, 0.11] }, 2: { flap: [0.1, 0.1, 0.11], lock: true }, 3: { flap: 'p' }, 4: { flap: CHR },
    5: { cap: [0.72, 0.73, 0.76], ring: [0.5, 0.51, 0.54], grip: 6 }, 6: { cap: [0.72, 0.73, 0.76], ring: [0.5, 0.51, 0.54], bolts: 6 }, 7: { cap: [0.82, 0.12, 0.12], ring: [0.55, 0.06, 0.06], grip: 6 }, 8: { cap: [0.15, 0.35, 0.85], ring: [0.08, 0.18, 0.5], grip: 6 },
    9: { cap: 's', ring: BLK, grip: 4 }, 10: { cap: [0.78, 0.79, 0.82], ring: BLK, bolts: 8, lever: [0.82, 0.12, 0.12] }, 11: { cap: [0.68, 0.69, 0.72], ring: [0.86, 0.87, 0.9], lever: [0.15, 0.15, 0.16], big: 1.2 },
    12: { cap: [0.82, 0.83, 0.86], ring: [0.3, 0.31, 0.34], bolts: 8, flush: true, big: 1.25 }, 13: { cap: [0.08, 0.08, 0.09], ring: [0.16, 0.16, 0.17], grip: 8, weave: true }, 14: { cap: [0.08, 0.08, 0.09], ring: CHR, grip: 8, weave: true },
    15: { cap: [0.55, 0.56, 0.6], ring: [0.36, 0.37, 0.4], bolts: 8 }, 16: { twin: true } };
  // (4 a chromed flap on its hinge, 7 a wide anodised ring with a tall cap, 16 the endurance cars' panel: two dry-break valves, one to fill, one to vent)
  Object.assign(ZAM[4], { hinge: true }); Object.assign(ZAM[7], { bolts: 8, big: 1.45, tall: 0.022 });
  const ZAMY = { jelen: -0.03, zmaj: -0.04, vran: -0.02, pkompaktni: -0.05, predsednik: 0.03 };   // (moved down or up: the bigger ones clear of the window's sill, of the wheel's arch)
  // the room it takes on the side: [x, y, half its length, half its height] (js/deli/spredaj.js: the arches' flares keep clear of it)
  DELI.capBox = (M, m, n) => { const o = ZAM[n] || {}, r = (m.r || 0.045) * (o.big || 1); return [m.x, m.y + (ZAMY[M.id] || 0), o.twin ? r * 2.75 : o.hinge ? r * 1.15 + 0.016 : r * 1.27, o.twin ? r * 1.75 : r * 1.27]; };
  function zamasek(K, n, m, M) {
    const o = ZAM[n]; if (!o) return; const r = (m.r || 0.045) * (o.big || 1), sd = Math.sign(m.z) || 1, x = m.x, y = m.y + (M && ZAMY[M.id] || 0), z0 = m.z, c = (q) => q === 'p' ? K.paint : q === 's' ? K.strp : q;
    // (tilt: the side's dz/dx where it tapers in plan (z > 0 side): the cap laid on that plane, its layers out along its normal)
    const ta = m.tilt ? Math.atan(m.tilt) : 0, tc = Math.cos(ta), ts = Math.sin(ta);
    const P = m.top ? (u, v, l) => [x + u, y + l, z0 - v] : m.tilt ? (u, v, l) => [x + u * tc - l * ts, y + v, z0 + sd * (u * ts + l * tc)] : (u, v, l) => [x + u, y + v, z0 + sd * l], host = { part: m.top && m.part || 'body' };   // (top: true, a filler on a deck or a scuttle, the cap lying on it face up: BLISK's, STRELICA's)
    const disc = (R, l, col, k, cu, cv) => { const q = K.hi ? k : Math.max(6, Math.round(k * 0.6)), pts = []; for (let i = 0; i < q; i++) { const a = i / q * Math.PI * 2; pts.push(P((cu || 0) + Math.cos(a) * R, (cv || 0) + Math.sin(a) * R, l)); }
      K.face(sd > 0 ? pts : pts.slice().reverse(), col, host); };
    const quad = (u0, v0, u1, v1, l, col) => { const pts = [P(u0, v0, l), P(u1, v0, l), P(u1, v1, l), P(u0, v1, l)]; K.face(sd > 0 ? pts : pts.slice().reverse(), col, host); };
    // (a rim round an outline [u, v] from l0 to l1: every part's edge goes into the skin, so on a curved or a leaning side nothing stands off it)
    const skirt = (pts, l0, l1, col) => { for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], f = [P(a[0], a[1], l0), P(b[0], b[1], l0), P(b[0], b[1], l1), P(a[0], a[1], l1)]; K.face(sd > 0 ? f : f.slice().reverse(), col, host); } };
    const flat = (pts, l, col) => { const f = pts.map((p) => P(p[0], p[1], l)); K.face(sd > 0 ? f : f.slice().reverse(), col, host); }, ring = (R, k, cu, cv) => Array.from({ length: k }, (_, i) => [(cu || 0) + Math.cos(i / k * Math.PI * 2) * R, (cv || 0) + Math.sin(i / k * Math.PI * 2) * R]);
    if (o.twin) {   // (the plate, its corners cut; on it the two valves: a gold collar, a chromed sleeve, the dark poppet)
      const a = r * 2.75, b = r * 1.75, k = r * 0.5, pl = [[-a + k, -b], [a - k, -b], [a, -b + k], [a, b - k], [a - k, b], [-a + k, b], [-a, b - k], [-a, -b + k]], lf = 0.014, CFP = [0.11, 0.11, 0.12];
      skirt(pl, -0.035, lf, CFP); flat(pl, lf, CFP); flat(pl.map((p) => [p[0] * 0.95, p[1] * 0.92]), lf + 0.0015, [0.17, 0.17, 0.185]);
      for (const e of [-1, 1]) { const u = e * r * 1.27, q = K.hi ? 12 : 8, G = ring(r * 1.12, q, u, 0); skirt(G, lf, lf + 0.02, [0.62, 0.42, 0.07]); flat(G, lf + 0.02, [0.86, 0.6, 0.12]); flat(ring(r * 0.82, q, u, 0), lf + 0.0215, CHR); flat(ring(r * 0.46, 6, u, 0), lf + 0.023, BLK); }
      for (const p of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) flat(ring(r * 0.16, K.hi ? 6 : 4, p[0] * (a - k * 0.75), p[1] * (b - k * 0.75)), lf + 0.003, CHR);
      return; }
    if (o.flap) {   // (a flap: a rounded square over the filler, a thin dark gap round it, a lock's barrel)
      const h = r * 1.15; quad(-h - 0.006, -h - 0.006, h + 0.006, h + 0.006, 0.0015, BLK); if (!o.hinge) quad(-h, -h, h, h, 0.003, c(o.flap));
      else { const q = r * 0.3, e = [[-h + q, -h], [h - q, -h], [h, -h + q], [h, h - q], [h - q, h], [-h + q, h], [-h, h - q], [-h, -h + q]]; skirt(e, -0.03, 0.007, K.shade(CHR, 0.7)); flat(e, 0.007, CHR); flat(ring(h * 0.66, K.hi ? 14 : 8), 0.0085, K.shade(CHR, 0.86));   // (a flap of polished metal, its hinge in front)
        const g = [[h + 0.002, -h * 0.5], [h + 0.016, -h * 0.5], [h + 0.016, h * 0.5], [h + 0.002, h * 0.5]]; skirt(g, -0.02, 0.011, K.shade(CHR, 0.6)); flat(g, 0.011, CHR); }
      if (o.lock) disc(r * 0.28, 0.0045, CHR, 10, h * 0.5, 0); return; }
    const hc = o.tall || 0.008, hr = o.tall ? 0.005 : 0.0015; if (o.tall) skirt(ring(r * 1.25, K.hi ? 16 : 10), -0.03, hr, K.shade(c(o.ring), 0.8));
    disc(r * 1.25, hr, c(o.ring), 16); disc(r, o.flush ? 0.003 : hc, c(o.cap), 16);
    if (!o.flush) for (let i = 0; i < (K.hi ? 8 : 6); i++) { const a0 = i / (K.hi ? 8 : 6) * Math.PI * 2, a1 = (i + 1) / (K.hi ? 8 : 6) * Math.PI * 2;   // (the cap's raised edge)
      const pts = [P(Math.cos(a0) * r, Math.sin(a0) * r, hr), P(Math.cos(a1) * r, Math.sin(a1) * r, hr), P(Math.cos(a1) * r, Math.sin(a1) * r, hc), P(Math.cos(a0) * r, Math.sin(a0) * r, hc)]; K.face(sd > 0 ? pts : pts.slice().reverse(), K.shade(c(o.cap), 0.7), host); }
    const top = o.flush ? 0.0045 : hc + 0.0015;
    if (o.grip) for (let i = 0; i < o.grip; i++) { const a = i / o.grip * Math.PI * 2, u = Math.cos(a) * r * 0.62, v = Math.sin(a) * r * 0.62; disc(r * 0.13, top, K.shade(c(o.cap), 0.6), 6, u, v); }   // (finger grips)
    if (o.bolts) for (let i = 0; i < o.bolts; i++) { const a = i / o.bolts * Math.PI * 2 + 0.2; disc(r * 0.08, hr + 0.0015, [0.25, 0.26, 0.28], 6, Math.cos(a) * r * 1.12, Math.sin(a) * r * 1.12); }   // (the ring's bolts)
    if (o.weave && K.hi) for (let i = -2; i <= 2; i++) quad(-r * 0.6, i * r * 0.2 - r * 0.05, r * 0.6, i * r * 0.2 + r * 0.05, top, i % 2 ? [0.13, 0.13, 0.14] : [0.06, 0.06, 0.07]);   // (the carbon's weave)
    if (o.lever) quad(-r * 0.75, -r * 0.14, r * 0.75, r * 0.14, top + 0.002, c(o.lever));   // (a flip lever across it)
    if (o.quick) disc(r * 0.3, top + 0.004, CHR, 10);
    if (n === 9) disc(r * 0.35, top, BLK, 12);
  }

  // ================================================================ celjusti: the brake calipers behind each rim's spokes
  const CAL = { 1: [0.75, 0.06, 0.05], 2: [0.95, 0.76, 0.08], 3: [0.8, 0.62, 0.2], 4: 'p', 5: [0.86, 0.08, 0.06], 6: [1, 0.84, 0.1], 7: [0.9, 0.7, 0.25], 8: 'p',
    9: [0.66, 0.06, 0.05], 10: [0.86, 0.7, 0.07], 11: [0.72, 0.56, 0.18], 12: [0.78, 0.07, 0.06], 13: [0.95, 0.12, 0.2], 14: [0.12, 0.36, 0.95], 15: [0.98, 0.76, 0.26], 16: [0.9, 0.91, 0.94] };
  // (the calipers grow with the level: 1 the car's own size, 3 a longer one with a window, 16 the largest, six pistons, three windows, polished; how far out: within the rim)
  const RIMK = { std: 0.64, deep: 0.68, wire: 0.72, retro: 0.6, knob: 0.5, truck: 0.62, monster: 0.46, slick: 0.68, kart: 0.56 }, rimK = (W) => W.rimK || RIMK[W.style] || 0.64;   // (the rim's share of the wheel's radius: render.js kitWheelGeo)
  const CALG = { 3: { r: [0.005, 0.02], a: 12, win: 1 }, 16: { r: [0.008, 0.035], a: 28, win: 3 } };
  const calArc = (n, m, rr) => { const R = m.r || [0.075, 0.14], A = m.a || [70, 125], G = CALG[n]; return !G ? { R, A } : { R: [Math.min(R[0], Math.max(0.075, R[0] - G.r[0])), Math.max(R[1], Math.min(R[1] + G.r[1], rr * 0.9 - 0.004))], A: [A[0] - G.a, A[1] + G.a] }; };
  DELI.calArc = calArc;   // (tests/deli-pregled.test.js: every rim's spokes clear of them)
  function celjusti(K, n, m) {
    const col0 = CAL[n]; if (!col0) return; const col = col0 === 'p' ? K.paint : col0, W = K.wheels || {}, { R, A } = calArc(n, m, K.rw * rimK(W)), G = CALG[n];
    if (W.dish === 'rim') return;   // (a steel wheel's solid face or a hubcap (platisca 1-4) hides them, as the brakes: js/deli/bok.js FIXED)
    if (K.fitted && K.fitted.zavore) return;   // (a brake kit fitted: its own caliper wears this colour, DELI.calColour; no second one beside it)
    const w = W.w || K.rw * 0.68, dish = W.deep || W.style === 'deep' ? 0.07 : W.style === 'slick' ? 0.035 : 0.024, zf = (K.hw * K.sz + w / 2 - dish + 0.0075) / K.sz, th = 0.035 / K.sz, q = (K.hi ? 4 : 3) + (n === 3 ? 1 : n === 16 ? 2 : 0);
    const lit = n >= 5 ? (n === 12 ? BLK : [0.95, 0.95, 0.93]) : null;   // (a sprayed or a premium caliper: a light flash across its face (no name on it); the two-tone's black half)
    for (const A0 of K.arches) for (const sd of [-1, 1]) {
      const cx = A0.x, cy = K.rw, P = (a, r, z) => [cx + Math.cos(rad(a)) * r / K.sx, cy + Math.sin(rad(a)) * r, sd * z], zo = zf, zi = zf - th;
      K.at(cx, cy + (R[0] + R[1]) / 2, sd * zo, () => {
        for (let i = 0; i < q; i++) { const a0 = A[0] + (A[1] - A[0]) * i / q, a1 = A[0] + (A[1] - A[0]) * (i + 1) / q, cc = n === 12 && i >= q / 2 ? BLK : n === 16 ? [col, WHT, K.shade(col, 0.72)][i % 3] : col;   // (16: polished, the light in bands)
          const f = [P(a0, R[0], zo), P(a1, R[0], zo), P(a1, R[1], zo), P(a0, R[1], zo)];
          K.face(sd > 0 ? f.slice().reverse() : f, cc);   // (its face, out)
          const t = [P(a0, R[1], zi), P(a0, R[1], zo), P(a1, R[1], zo), P(a1, R[1], zi)]; K.face(sd > 0 ? t : t.slice().reverse(), K.shade ? (Array.isArray(cc) ? K.shade(cc, 0.75) : K.shade(cc, 0.75)) : cc); }   // (its rim edge)
        for (const a of A) { const e = [P(a, R[0], zi), P(a, R[0], zo), P(a, R[1], zo), P(a, R[1], zi)]; K.face((a === A[0]) === (sd > 0) ? e : e.slice().reverse(), Array.isArray(col) ? K.shade(col, 0.6) : K.shade(col, 0.6)); }
        if (G) { const zw = zo + 0.0012 / K.sz, dr = R[1] - R[0], q4 = (a0, r0, a1, r1, cc) => { const f = [P(a0, r0, zw), P(a1, r0, zw), P(a1, r1, zw), P(a0, r1, zw)]; K.face(sd > 0 ? f.slice().reverse() : f, cc); };
          for (let i = 0; i < G.win; i++) { const am = A[0] + (A[1] - A[0]) * (i + 0.5) / G.win, h = Math.min(9, (A[1] - A[0]) / G.win * 0.28); q4(am - h, R[0] + dr * 0.3, am + h, R[0] + dr * 0.72, BLK); }   // (the windows over the pads)
          for (const am of [A[0] + 6, A[1] - 6]) q4(am - 2.5, R[0] + dr * 0.42, am + 2.5, R[0] + dr * 0.6, K.shade(col, 0.45)); }   // (its two bolts)
        if (lit && K.hi && !G) { const am = (A[0] + A[1]) / 2, f = [P(am - 9, R[0] + 0.022, zo + 0.0015 / K.sz), P(am + 9, R[0] + 0.022, zo + 0.0015 / K.sz), P(am + 9, R[0] + 0.03, zo + 0.0015 / K.sz), P(am - 9, R[0] + 0.03, zo + 0.0015 / K.sz)];
          K.face(sd > 0 ? f.slice().reverse() : f, lit); }
      }, { part: 'body' });
    }
  }

  DELI.calColour = (n) => Array.isArray(CAL[n]) ? CAL[n].slice() : null;   // (a brake kit's caliper in option n's colour, js/deli/bok.js; the car's paint (4, 8): null)

  // ================================================================ gume: the tyres' look (render.js kitBuild lays it over the wheels)
  // { knob: the tread in blocks, tyre: its rubber's colour, band: a band round the outer wall, bandR: [r0, r1] of the tyre's radius }
  // (the three to buy are each WIDER, with a wall of their own: hub is the wheel builder's hook, drawn over the car's own tyre)
  // out: past the car's own wall (m; a truck's half of it); pts: the wall's section from the tread in to the rim [q, z]: q 1 the tread .. 0 the rim's edge,
  // z in outs (-1: under the car's own shoulder); cols, a section each: T rubber, B the band (in a race the compound's colour); lug: blocks round the shoulder
  const WIDE = { 5: { out: 0.012, band: [0.75, 0.76, 0.79], pts: [[1, -1], [1, 0.5], [0.86, 1], [0.6, 1], [0.48, 1], [0, 0.3]], cols: 'TTTBT' },
    10: { out: 0.024, band: YEL, lug: true, pts: [[0.92, -1], [0.8, 1], [0.4, 1], [0, 0.2]], cols: 'TBT' },
    16: { out: 0.04, band: [1, 0.5, 0.08], pts: [[1, -1], [1, 0.45], [0.93, 0.8], [0.76, 1], [0.34, 1], [0, 0.15]], cols: 'TTTBT' } };
  const wide = (o) => function (h) {
    if (!h.full) return; const W = this, own = ((typeof Core !== 'undefined' && Core.MODELS) || []).find((M) => { const L = M.def && M.def.look && M.def.look.wheels; return L && L.hub && L.w === W.w && L.wR === W.wR; });
    if (own) own.def.look.wheels.hub.call(W, h);   // (a car with a hub of its own, SAKAL: drawn too)
    const g = h.g, knob = W.style === 'knob' || W.style === 'monster' || !!W.knob, r = h.rr / rimK(W), T = W.tyre || [0.065, 0.065, 0.07], T2 = T.map((v) => Math.min(1, v * 1.9 + 0.03)), WALL = [0.9, 0.9, 0.88];
    const out = o.out * (W.style === 'truck' ? 0.5 : 1), re = r * (knob ? 0.925 : 0.965), rb = h.rr * 1.065, S = W.seg > 16 ? 20 : 16, ins = [0, 0, h.zo - 0.5], R = (q) => rb + (re - rb) * q[0], Z = (q) => h.zo + (q[1] < 0 ? -0.02 * r : q[1] * out), TAU = Math.PI * 2;
    const is = (c, i) => Math.abs(c[0] - g.C[i]) + Math.abs(c[1] - g.C[i + 1]) + Math.abs(c[2] - g.C[i + 2]) < 0.004; let B = o.band;
    for (let i = 0; i < g.P.length; i += 3) { const q = Math.hypot(g.P[i], g.P[i + 1]); if (q > h.rr * 1.07 && q < r * 0.96 && Math.abs(g.P[i + 2] - h.zo) < 0.008 && !is(T, i) && !is(T2, i) && !is(WALL, i)) { B = [g.C[i], g.C[i + 1], g.C[i + 2]]; break; } }   // (the race's band, hidden under this wall: its colour kept)
    const nr = o.pts.slice(1).map((q, j) => { const a = o.pts[j], dr = R(q) - R(a), dz = Z(q) - Z(a), l = Math.hypot(dr, dz) || 1; return [dz / l, -dr / l]; }), mid = (a, b) => { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }, N3 = (t, v) => [Math.cos(t) * v[0], Math.sin(t) * v[0], v[1]];
    for (let j = 0; j < nr.length; j++) { const A = o.pts[j], E = o.pts[j + 1], soft = (k) => o.cols[k] === 'T' && o.cols[j] === 'T', na = j && soft(j - 1) ? mid(nr[j - 1], nr[j]) : nr[j], nb = j + 1 < nr.length && soft(j + 1) ? mid(nr[j], nr[j + 1]) : nr[j];
      const c = o.cols[j] === 'B' ? B : W.style === 'retro' && j === nr.length - 1 ? WALL : T;   // (a white-wall tyre keeps its white)
      for (let i = 0; i < S; i++) { const a0 = i / S * TAU, a1 = (i + 1) / S * TAU; g.quadON(h.p(a0, Z(A), R(A)), h.p(a0, Z(E), R(E)), h.p(a1, Z(E), R(E)), h.p(a1, Z(A), R(A)), N3(a0, na), N3(a0, nb), N3(a1, nb), N3(a1, na), ins, c, c, c, c); } }
    if (o.lug) for (let i = 1; i < S; i += 2) { const a0 = i / S * TAU, a1 = (i + 1) / S * TAU, z0 = h.zo - 0.012 * r, z1 = h.zo + out * 1.15, r2 = re * 0.985, r0 = rb + (re - rb) * 0.7, c = T.map((v) => v * 1.5 + 0.02), inb = h.p((a0 + a1) / 2, (z0 + z1) / 2, (r0 + re) / 2);   // (the shoulder's blocks)
      g.quadO(h.p(a0, z0, re), h.p(a0, z1, r2), h.p(a1, z1, r2), h.p(a1, z0, re), c, inb); g.quadO(h.p(a0, z1, r2), h.p(a0, z1, r0), h.p(a1, z1, r0), h.p(a1, z1, r2), c, inb);
      for (const a of [a0, a1]) g.quadO(h.p(a, z0, re), h.p(a, z1, r2), h.p(a, z1, r0), h.p(a, z0, r0), c, inb); }
  };
  const TYRE = { 1: { tyre: [0.1, 0.1, 0.105] }, 2: { band: [0.42, 0.43, 0.45], bandR: [0.86, 0.875] }, 3: {}, 4: { knob: true, band: [0.62, 0.7, 0.85], bandR: [0.86, 0.875] },
    5: { hub: wide(WIDE[5]) }, 6: { knob: true, tyre: [0.075, 0.07, 0.065] }, 7: { knob: true, band: [0.2, 0.62, 0.3] }, 8: { knob: true, band: WHT },
    9: { band: YEL, bandR: [0.85, 0.87] }, 10: { hub: wide(WIDE[10]) }, 11: { knob: true, band: WHT, bandR: [0.83, 0.89] }, 12: { knob: true, band: [0.2, 0.45, 0.95] },
    13: { tyre: [0.045, 0.045, 0.05], band: [0.85, 0.12, 0.1] }, 14: { band: [0.2, 0.45, 0.95], bandR: [0.83, 0.89] }, 15: { tyre: [0.045, 0.045, 0.05], band: [0.85, 0.12, 0.1], bandR: [0.83, 0.89] },
    16: { tyre: [0.045, 0.045, 0.05], hub: wide(WIDE[16]) } };
  DELI.tyreLook = (n) => TYRE[n] ? Object.assign({}, TYRE[n]) : {};

  // ================================================================ the car's look: finish, tint, stripes' sheen, underglow (DELI.dress)
  // barva: spec (the highlight's and the sky's share), matte (no glint), metal (bright facing, dark at a glancing angle), pearl (a pale
  // sheen at a glancing angle), cham (the hue turning with the angle), env (the sky's reflection), jambs (the shut faces in the paint)
  const FIN = { 1: { spec: 0.55, matte: 0.35, env: 0.6 }, 2: { spec: 0.7, matte: 0.2, env: 0.8 }, 3: { spec: 1.1 }, 4: { spec: 1.2, env: 1.1 }, 5: { spec: 0.1, matte: 1, env: 0.15 },
    6: { spec: 1.35, env: 1.25 }, 7: { spec: 1.2, metal: 0.6 }, 8: { spec: 1.2, cham: 0.8 }, 9: { spec: 1.4, env: 1.2 }, 10: { spec: 1.3, metal: 0.85 }, 11: { spec: 1.3, pearl: 0.8 },
    12: { spec: 1.4, env: 1.2, jambs: true }, 13: { spec: 1.5, pearl: 1, env: 1.2 }, 14: { spec: 1.5, cham: 1.25, env: 1.2 }, 15: { spec: 1.8, env: 1.4 }, 16: { spec: 2, env: 1.5, metal: 0.3 } };
  // crte: the stripes' sheen (spec, metal, pearl, refl: they glow back at night)
  const SFIN = { 7: { spec: 1.3, metal: 0.8 }, 8: { refl: 1 }, 9: { spec: 1.3 }, 10: { spec: 1.3 }, 11: { spec: 1.4, metal: 0.9 }, 12: { spec: 1.4, pearl: 1 }, 13: { spec: 1.3 }, 15: { spec: 1.6 }, 16: { spec: 1.8, metal: 0.4 } };
  // zatemnitev: the glass's tint colour and how much of it, mirror (its sky), cham (a hue turning with the angle), ext: how far the film
  // goes (1 only the glass behind the front doors, 2 all but the windscreen, none: the whole car's glass): every level covers more
  const TINT = { 1: { c: [0.03, 0.035, 0.04], a: 0.35 }, 2: { c: [0.012, 0.014, 0.018], a: 0.86, ext: 1 }, 3: { c: [0.015, 0.015, 0.02], a: 0.9 }, 4: { c: [0.18, 0.34, 0.62], a: 0.6, mirror: 1 },
    5: { c: [0.1, 0.1, 0.11], a: 0.4, mirror: 0.4 }, 6: { c: [0.06, 0.06, 0.07], a: 0.7, mirror: 0.4 }, 7: { c: [0.74, 0.78, 0.84], a: 0.87, mirror: 0.01, ext: 2 }, 8: { c: [0.02, 0.02, 0.025], a: 0.9, mirror: 0.4 },
    9: { c: [0.04, 0.04, 0.04], a: 0.35 }, 10: { c: [0.03, 0.03, 0.03], a: 0.65 }, 11: { c: [0.01, 0.01, 0.012], a: 0.9 }, 12: { c: [0.5, 0.08, 0.85], a: 0.86, cham: 0.9 },
    13: { c: [0.08, 0.1, 0.14], a: 0.12 }, 14: { c: [0.04, 0.05, 0.07], a: 0.35 }, 15: { c: [0.03, 0.035, 0.05], a: 0.65 }, 16: { c: [0.012, 0.014, 0.02], a: 0.9 } };
  // luc_pod_avtom: the colours (hex), the mode (steady, duo: front and rear, brake: brighter red when braking, breath, cycle, rainbow, run:
  // the colours running round the car, blink: amber at the sides when it turns), rings (in the wheels too), k (how bright), w and x: how far
  // the light reaches past the car's sides and past its ends (m; x under 0: only along the sills): every level a wider pool
  const GLOW = { 1: { c: [0x2a6dff], w: 0.34, x: -0.4 }, 2: { c: [0x18e0d0] }, 3: { c: [0xa040ff] }, 4: { c: [0xff2a2a] }, 5: { c: [0x20d0ff, 0xff30c0], mode: 'duo', w: 0.75, x: 0.75, k: 1.15 }, 6: { c: [0x20d0ff, 0xff30c0], mode: 'duo', brake: true },
    7: { c: [0x20d0ff, 0xff30c0], mode: 'duo', k: 1.15 }, 8: { c: [0xa040ff], mode: 'breath' }, 9: { mode: 'cycle' }, 10: { mode: 'rainbow' }, 11: { mode: 'run', w: 1.25, x: 1.3, k: 1.3, rings: true }, 12: { c: [0x20d0ff], blink: true },
    13: { c: [0x9fd4ff], k: 1.3 }, 14: { c: [0x2a6dff], rings: true }, 15: { c: [0xff2020], k: 1.3 }, 16: { mode: 'run', rings: true, brake: true, k: 1.2 } };
  DELI.look = { FIN, SFIN, TINT, GLOW };

  const hsv = (h, s, v) => { h = ((h % 1) + 1) % 1; const i = Math.floor(h * 6), f = h * 6 - i, p = v * (1 - s), q = v * (1 - f * s), t = v * (1 - (1 - f) * s); return [[v, t, p], [q, v, p], [p, v, t], [p, q, v], [t, p, v], [v, p, q]][i % 6]; };
  const hex3 = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];

  // the finish and the tint in the car's own material (dirtyCarMat's copy: render.js), after what it already does
  function dressMat(mat, fin, sfin, tint, decals) {
    const A = { value: [fin.spec || 1, fin.matte || 0, fin.metal || 0, fin.pearl || 0] }, B = { value: [fin.cham || 0, sfin.refl || 0, 0, 0] }, S = { value: [sfin.spec || 1, sfin.metal || 0, sfin.pearl || 0, 0] };
    const G = { value: tint ? [tint.c[0], tint.c[1], tint.c[2], tint.a] : [0, 0, 0, 0] }, G2 = { value: [tint ? tint.mirror || 0 : 0, tint ? tint.cham || 0 : 0, 0, 0] }, N = { value: 0 };
    const ob = mat.onBeforeCompile, key0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
    mat.onBeforeCompile = (sh, r) => { if (ob) ob(sh, r);
      for (const [k, u] of [['uDlA', A], ['uDlB', B], ['uDlS', S], ['uDlG', G], ['uDlG2', G2]]) sh.uniforms[k] = { value: new THREE.Vector4().fromArray(u.value) };
      sh.uniforms.uDlN = N; mat.userData.dlU = sh.uniforms;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aDl;\nvarying float vDl;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvDl = aDl;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vDl;\nuniform vec4 uDlA;\nuniform vec4 uDlB;\nuniform vec4 uDlS;\nuniform vec4 uDlG;\nuniform vec4 uDlG2;\nuniform float uDlN;\nvec3 dlHue(vec3 c, float a) { vec3 k = vec3(0.57735); float cs = cos(a), sn = sin(a); return c * cs + cross(k, c) * sn + k * dot(k, c) * (1.0 - cs); }')
        .replace('#include <color_fragment>', ['#include <color_fragment>',
          'float dlP = step(0.85, vDl), dlS = step(0.5, vDl) * (1.0 - dlP), dlR = step(0.2, vDl) * (1.0 - step(0.5, vDl));',
          'vec3 dlNn = normalize(vNormal), dlVv = normalize(vViewPosition); float dlF = 1.0 - abs(dot(dlNn, dlVv));',
          'if (uDlB.x * dlP > 0.0) diffuseColor.rgb = max(dlHue(diffuseColor.rgb, (dlF * 2.4 - 0.5) * uDlB.x), vec3(0.0));',
          'float dlM = uDlA.z * dlP + uDlS.y * dlS; diffuseColor.rgb *= mix(1.0, 1.28 - 0.62 * dlF, dlM);',
          'float dlPe = uDlA.w * dlP + uDlS.z * dlS; diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * 0.55 + vec3(0.45, 0.4, 0.47), clamp(dlPe * dlF * dlF * 1.6, 0.0, 1.0));',
          '#ifdef USE_COLOR', 'float dlGl = step(-0.5, vDl) * (1.0 - step(0.05, min(distance(vColor.rgb, vec3(0.1, 0.13, 0.19)), distance(vColor.rgb, vec3(0.04, 0.05, 0.08)))));', 'if (vDl < -0.5) diffuseColor.rgb *= (vDl > -1.5 ? vec3(0.1, 0.13, 0.19) : vec3(0.04, 0.05, 0.08)) / max(vColor.rgb, vec3(0.01));', '#else', 'float dlGl = 0.0;', '#endif',
          '{ vec3 gc = mix(diffuseColor.rgb, uDlG.rgb, uDlG.a); if (uDlG2.y > 0.0) gc = max(dlHue(gc, dlF * 3.0 * uDlG2.y), vec3(0.0)); diffuseColor.rgb = mix(diffuseColor.rgb, gc, dlGl); }'].join('\n'))
        .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\nspecularStrength *= mix(1.0, uDlA.x, dlP) * mix(1.0, uDlS.x, dlS) * mix(1.0, uDlG2.x > 0.0 ? 1.0 + uDlG2.x * 1.5 : 1.0 - 0.7 * uDlG.a, dlGl);\ncgD = max(cgD, uDlA.y * dlP);')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * (uDlB.y * dlS + dlR) * uDlN * 0.7;');
    };
    mat.customProgramCacheKey = () => key0 + '|DL';
    if (fin.env != null) mat.reflectivity = (mat.reflectivity || 0.2) * fin.env;
    return N;
  }
  // the glass a tint leaves clear (its reach ext: 1 all but the panes behind the front doors, 2 the windscreen), by triangles: the panes by
  // their colours as render.js' findGlass has them, a front door's by its range; a car with (almost) no glass behind the doors (a lorry's cab,
  // a coupe): its side windows are tinted too
  function clearGlass(geo, ext) {
    const p = geo.attributes.position.array, c = geo.attributes.color && geo.attributes.color.array, RG = (geo.userData && geo.userData.ranges) || {}, F = [], out = [[], []]; if (!c) return [];
    const is = (i, r, g, b) => Math.abs(c[i] - r) < 0.02 && Math.abs(c[i + 1] - g) < 0.02 && Math.abs(c[i + 2] - b) < 0.02, glass = (i) => is(i, 0.1, 0.13, 0.19) || is(i, 0.04, 0.05, 0.08);
    for (const n of ['doorL', 'doorR']) if (RG[n]) for (const r of [RG[n].o, RG[n].i]) if (r && r[1] > r[0]) F.push(r);
    let back = 0;
    for (let t = 0; t < p.length / 9; t++) { const o = t * 9; if (!glass(o) || !glass(o + 3) || !glass(o + 6)) continue;
      const ax = p[o + 3] - p[o], ay = p[o + 4] - p[o + 1], az = p[o + 5] - p[o + 2], bx = p[o + 6] - p[o], by = p[o + 7] - p[o + 1], bz = p[o + 8] - p[o + 2];
      const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1, cx = (p[o] + p[o + 3] + p[o + 6]) / 3, d = F.some(r => t * 3 >= r[0] && t * 3 < r[1]);
      if (d || (!F.length && Math.abs(nz / l) > 0.45)) out[1].push(t);
      else if (Math.abs(nz / l) <= 0.45 && (Math.abs(nx / l) > 0.3 ? nx > 0 : cx > 0)) out[0].push(t);
      else back += l / 2; }
    return ext === 2 || back < 0.12 ? out[0] : out[0].concat(out[1]);
  }
  // the attribute aDl: 1 the paint's vertices, 0.66 the stripes', 0.33 a reflective decal's (its triangles: geo.userData.deli[id]), -1 and
  // -2 the glass a tint leaves clear (in its two colours: the garage darkens every pane for a dark film (winTint), these keep their own); the
  // paint's shut faces (barva 12: the lining behind a painted panel, its twin) a shade of the paint
  function dressGeo(geo, decals, jambs, color, tint) {
    const U = geo.userData, nv = geo.attributes.position.count, a = new Float32Array(nv);
    for (const i of U.paint.i) if (i < nv) a[i] = 1;
    for (const i of U.strp.i) if (i < nv) a[i] = 0.66;
    for (const id of decals) for (const [s0, s1] of (U.deli && U.deli[id]) || []) for (let i = s0; i < s1 && i < nv; i++) a[i] = 0.33;
    if (tint && tint.ext) for (const t of clearGlass(geo, tint.ext)) a[t * 3] = a[t * 3 + 1] = a[t * 3 + 2] = Math.abs(geo.attributes.color.array[t * 9] - 0.1) < 0.02 ? -1 : -2;
    geo.setAttribute('aDl', new THREE.BufferAttribute(a, 1));
    if (jambs && U.twin && U.outerN != null) { const P = new Set(U.paint.i), c = geo.attributes.color.array, k = [((color >> 16) & 255) / 255 * 0.72, ((color >> 8) & 255) / 255 * 0.72, (color & 255) / 255 * 0.72];
      for (let j = 0; j < U.twin.length; j++) { const t = U.twin[j]; if (t >= 0 && P.has(t)) { const o = (U.outerN + j) * 3; c[o] = k[0]; c[o + 1] = k[1]; c[o + 2] = k[2]; } }
      geo.attributes.color.needsUpdate = true; }
  }
  // the underglow: a soft ring of light on the ground round the car's footprint (additive, its colours per vertex: black is nothing), and
  // in the wheels (rings round the rims' lips) when the option has them
  function glowMesh(M, E, wf, wr, g) {
    const N = 28, hl = M.len / 2, hwd = M.wid / 2, P = [], C = [], I = [], seg = [], rw = g.w || 0.55, rx = g.x || 0.6, ix = Math.min(hl * 0.82, hl + rx - 0.25);
    const sq = (a, kx, kz) => { const c = Math.cos(a), s = Math.sin(a), e = 0.25; return [Math.sign(c) * Math.pow(Math.abs(c), e) * kx, Math.sign(s) * Math.pow(Math.abs(s), e) * kz]; };   // (a squircle)
    P.push(0, 0.02, 0); C.push(0, 0, 0); seg.push(-1);
    for (let i = 0; i < N; i++) { const a = i / N * Math.PI * 2, p0 = sq(a, ix, hwd * 0.78), p1 = sq(a, hl + rx, hwd + rw); P.push(p0[0], 0.02, p0[1], p1[0], 0.02, p1[1]); C.push(0, 0, 0, 0, 0, 0); seg.push(i, -2); }
    for (let i = 0; i < N; i++) { const j = (i + 1) % N, a0 = 1 + i * 2, a1 = 1 + j * 2; I.push(0, a1, a0, a0, a1, a1 + 1, a0, a1 + 1, a0 + 1); }
    if (g.rings) for (const w of wf.concat(wr)) { const base = P.length / 3, sd = Math.sign(w.position.z) || 1, zf = w.position.z + sd * ((E.W.w || M.rw * 0.68) / 2 + 0.006), rr = M.rw * 0.66, n = 16;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; P.push(w.position.x + Math.cos(a) * rr, w.position.y + Math.sin(a) * rr, zf, w.position.x + Math.cos(a) * (rr + 0.035), w.position.y + Math.sin(a) * (rr + 0.035), zf); C.push(0, 0, 0, 0, 0, 0); seg.push(-3, -3); }
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, a0 = base + i * 2, a1 = base + j * 2; I.push(a0, a1, a1 + 1, a0, a1 + 1, a0 + 1, a0, a1 + 1, a1, a0, a0 + 1, a1 + 1); } }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setIndex(I);
    const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: true }));
    mesh.renderOrder = 2; mesh.name = 'deli:luc_pod_avtom'; mesh.frustumCulled = false;
    return { mesh, seg, N };
  }

  // the dress of a car with parts (render.js makeCarMesh): o { car, M, E (its kit entry), grp, bodyG, body, mat, dec, wf, wr, wm (wheels.mid's), show }
  DELI.dress = function (o) {
    const D = DELI.clean(o.car.deli, o.M); if (!Object.keys(D).length) return null;
    const out = { low: 0, step: null, smoke: null }, geo = o.body.geometry, dirty = !!(o.mat && o.mat.userData && o.mat.userData.dirt);   // (the shared matCar (noDirt): never touched)
    for (const id of Object.keys(D)) { const e = DELI.effect(id, D[id]); if (e && e.lower) out.low += e.lower; }
    if (out.low) o.bodyG.position.y = -out.low;   // (the showroom's; a race's every frame, updateCars)
    const fin = D.barva ? FIN[D.barva] || {} : {}, sfin = D.crte ? SFIN[D.crte] || {} : {}, tint = D.zatemnitev ? TINT[D.zatemnitev] : null;
    const decals = []; if (D.soncni_pas === 13 || D.soncni_pas === 16) decals.push('soncni_pas');
    let night = null;
    if (dirty && (D.barva || D.crte || D.zatemnitev || decals.length)) { night = dressMat(o.mat, fin, sfin, tint, decals); dressGeo(geo, decals, !!fin.jambs, o.car.color, tint); }
    let G = null, gl = null;
    if (D.luc_pod_avtom && GLOW[D.luc_pod_avtom]) { G = GLOW[D.luc_pod_avtom]; gl = glowMesh(o.M, o.E, o.wf, o.wr.concat(o.wm || []), G); o.grp.add(gl.mesh); }
    const cols = G && G.c ? G.c.map(hex3) : null, col = gl ? gl.mesh.geometry.attributes.color : null;
    let tt = 0, brk = 0;
    out.step = (dt, car, t, nk, braking) => {
      tt = Number.isFinite(t) ? t : tt + (dt || 0); if (night) night.value = Math.max(0, Math.min(1, nk || 0));   // (the race's time: its lights run with it, paused or stepped)
      if (!gl) return;
      brk += ((braking ? 1 : 0) - brk) * Math.min(1, (dt || 0) * 10);
      const I = (G.k || 1) * (o.show ? 0.9 : 0.42 + 0.7 * Math.max(0, Math.min(1, nk || 0))), A = col.array, s = (car && car.delta) || 0;
      for (let v = 0; v < gl.seg.length; v++) {
        const sg = gl.seg[v]; if (sg === -2) { A[v * 3] = A[v * 3 + 1] = A[v * 3 + 2] = 0; continue; }
        const f = sg >= 0 ? sg / gl.N : 0, front = sg >= 0 ? Math.cos(f * Math.PI * 2) : 0, side = sg >= 0 ? Math.sin(f * Math.PI * 2) : 0;
        let c = cols ? cols[0] : [1, 1, 1], k = sg === -1 ? 0.75 : 1;
        if (G.mode === 'duo') { const m = 0.5 + 0.5 * front; c = [cols[1][0] + (cols[0][0] - cols[1][0]) * m, cols[1][1] + (cols[0][1] - cols[1][1]) * m, cols[1][2] + (cols[0][2] - cols[1][2]) * m]; }
        else if (G.mode === 'breath') k *= 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(tt * 2.2));
        else if (G.mode === 'cycle') c = hsv(tt * 0.05, 0.9, 1);
        else if (G.mode === 'rainbow') c = hsv(tt * 0.25, 1, 1);
        else if (G.mode === 'run') c = hsv((sg >= 0 ? f : 0.5) + tt * 0.4, 1, 1);
        if (G.blink && Math.abs(s) > 0.08 && Math.sign(side) === Math.sign(s) && Math.abs(side) > 0.4 && (tt % 0.7) < 0.35) c = [1, 0.55, 0.05];
        if (G.brake && brk > 0.05 && front < 0.2) { const b = brk * (front < -0.3 ? 1 : 0.5); c = [c[0] + (1 - c[0]) * b, c[1] * (1 - b), c[2] * (1 - b)]; }
        A[v * 3] = c[0] * I * k; A[v * 3 + 1] = c[1] * I * k; A[v * 3 + 2] = c[2] * I * k;
      }
      col.needsUpdate = true;
    };
    out.step(0, null, 0, 0, false);
    if (D.dim_gum && DELI.dim) { const S = DELI.dim(D.dim_gum); out.smoke = (k, t) => S.at(k, t); }
    return out;
  };

  // ---- the elements (DELI.add): those drawn in the body, those that are only the car's look (nothing to draw) ----
  for (const [id, b] of [['crte', crte], ['nalepke', nalepke], ['soncni_pas', soncni_pas], ['celjusti', celjusti], ['zamasek', zamasek]]) DELI.add(id, b);
  for (const id of ['barva', 'zatemnitev', 'luc_pod_avtom', 'gume']) DELI.add(id, () => {});
})();
