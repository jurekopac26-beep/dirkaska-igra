// WORLD — realizem 15: Tuzla, Turčija (docs/realizem.md, »Postopek za vse proge«)
// What OpenStreetMap maps beside the lap and the circuit's own world (js/world-tuzla.js) does not draw. Hooked by wrapping the look
// (API.rbLook.tuzla: pad, ground, build, extra): loaded right after the circuit's own world, js/world-tuzla.js itself untouched.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«), the extract of 21. 12. 2026.
//  · the pit building (way 295742112): its body as deep as mapped (28-54 m left of the start straight; the shared builder's garages stay its
//    front) and the two paddock wings behind it; its two towers are drawn by js/world-realizem6.js
//  · the two underpasses of the service roads under the track (tunnel=yes, ways 179047671 and 179047677, ~862 m and ~4466 m after the
//    start): at each of the four mouths the ground is cut along the service road that leads in, a concrete wall with the opening, and over
//    the cut behind the wall the land and the service road that passes over it (ways of js/world-tuzla.js, TZ_WAYS)
//  · the helipads (aeroway=helipad): three circles in the paddock and the infield, and level ground under the three concrete octagons at
//    ~900 m (drawn by js/world-realizem6.js)
// Assumed (OSM has no tag for it; docs/proge/tuzla.md): the body's and the wings' height (~8 m, as the garages), the clearance of the underpasses (5.2 m from their road to the track's), the ramps' slope (at most 11 %), the helipads'
// markings. The track, its verges and its barriers are not touched (every cut fades out from 2.5 to 0.5 m past the barriers). No names.
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, lk = API.rbLook && API.rbLook.tuzla;
  if (!lk || !lk.extra || !lk.build) return;
  const { GB, NRC, NRN, RB, box, clamp, nrFar, nrGCol, nrGH, nrGround, nrNear, sstep } = API;

  // the mouths: d the tunnel's place along the lap (m after the start line), p the mouth, n the tunnel's axis out of it, r the service road
  // from the mouth on (OSM), up its rise, over the service road that passes over the cut behind the wall (metres from the start line, x east, z south)
  // (edge: how near the barrier js/world-tuzla.js draws the road that passes over, tzRoads' cut: 4 m, the inner road of OSM's w498098082 1.5 m)
  const MOUTHS = [
    { d: 862, p: [611.1, -433.5], q: [607, -359.4], up: 0, r: [612.7, -441.6, 610.8, -449.7, 605.9, -458.4, 599.9, -465.2, 594.9, -469.2, 581.9, -476.8], over: [498.2, -438.9, 581, -430.1, 661, -419.2, 670.9, -418.7] },
    { d: 862, p: [607, -359.4], q: [611.1, -433.5], up: 0.11, r: [597.2, -234.3], over: [551, -363.5, 571.8, -364.9, 593, -365.1, 613.7, -363.3, 749.7, -346.3] },
    { d: 4466, p: [-407.1, -190.4], q: [-378, -139.2], up: 0, r: [-412.4, -201.5, -429.6, -232.1], over: [-332.3, -226.2, -385.4, -196.8, -461.5, -156.7] },
    { d: 4466, p: [-378, -139.2], q: [-407.1, -190.4], up: 0.11, r: [-356.9, -97.2, -342.9, -52.2, -337.9, -28.3], over: [-350.2, -166.8, -360.6, -161.4, -372.7, -152.6, -508.7, -81.6], edge: 1.5 }
  ];
  const CLEAR = 5.2, FLAT = 8, BACK = 11.5, SIDE = 1, REACH = 70;   // (m: under the track; half the floor's width, what the 8 m ground mesh needs under a 5 m road; how far the cut goes on behind the wall, a cell's diagonal; the sides' run for 1 m of height; the longest cut)
  const OPEN = [3, 4.2];   // (half the opening's width, its height)
  for (const M of MOUTHS) {
    const l = Math.hypot(M.p[0] - M.q[0], M.p[1] - M.q[1]); M.n = [(M.p[0] - M.q[0]) / l, (M.p[1] - M.q[1]) / l];
    M.line = [M.p[0] - M.n[0] * BACK, M.p[1] - M.n[1] * BACK, M.p[0], M.p[1], ...M.r];
  }
  // the helipads [x, z, radius] (the octagons of js/world-realizem6.js first: only their ground)
  const HELI = [[636.4, -261.1, 18], [673.2, -282.2, 18], [652, -319.3, 18], [36.6, -224.3, 9.5], [120.8, -146.8, 11], [118.5, -200.8, 8.2]], OCT = 3;
  const BODY = [-218, 90, 35.5, 54], WINGS = [[-253, -200, 62, 124], [75, 129, 60, 123]];   // (metres after the start line, metres left of the centre line)

  // the distance along and off a polyline from its second point (the mouth) on
  const onLine = (L, x, z) => {
    let best = 1e9, al = 0, cum = -Math.hypot(L[2] - L[0], L[3] - L[1]);
    for (let k = 2; k < L.length; k += 2) {
      const ax = L[k - 2], az = L[k - 1], dx = L[k] - ax, dz = L[k + 1] - az, l = Math.hypot(dx, dz), t = clamp(((x - ax) * dx + (z - az) * dz) / (l * l), 0, 1), d = Math.hypot(x - ax - dx * t, z - az - dz * t);
      if (d < best) { best = d; al = cum + l * t; } cum += l;
    }
    return [best, al];
  };
  const tOf = (M, x, z) => (x - M.p[0]) * M.n[0] + (z - M.p[1]) * M.n[1];   // (metres in front of the wall)

  /* ---- the ground: the cuts and the helipads' level places; NAT keeps the uncut height of each cut vertex, for what lies over the cut ---- */
  const NAT = new Map(); let gMat = null;
  const pad0 = lk.pad;
  lk.pad = (own) => {
    const base = pad0 ? pad0(own) : own, T = API.T; NAT.clear();
    for (const M of MOUTHS) M.y = T.hy[T.idx((T.startS + M.d) % T.len)] - CLEAR;
    const hel = HELI.map(([x, z]) => nrFar(x, z));
    return (x, z, h0) => {
      let h = base(x, z, h0); const f = sstep(1, 6, NRN.dd); if (!(NRN.dd > 0.5)) return h;
      let hw = 0, hs = 0, hm = 0; for (let k = 0; k < HELI.length; k++) { const H = HELI[k], d = Math.hypot(x - H[0], z - H[1]); if (d < H[2] + 14) { const w = 1 - sstep(H[2] + 6, H[2] + 14, d), q = w / (Math.max(0, d - H[2]) ** 2 + 0.5); hw += q; hs += q * hel[k]; hm = Math.max(hm, w); } }
      if (hw > 0) h += (hs / hw - h) * hm * f;
      for (const M of MOUTHS) {
        if (Math.abs(x - M.p[0]) > REACH + 20 || Math.abs(z - M.p[1]) > REACH + 20 || tOf(M, x, z) < -BACK) continue;
        const [d, al] = onLine(M.line, x, z); if (al > REACH) continue;
        const y = M.y + M.up * Math.max(0, al - 4) + Math.max(0, d - FLAT) / SIDE; if (y >= h) continue;
        if (h0 !== 0) { const G = API.NR.G, i = (x - G.x0) / NRC, j = (z - G.z0) / NRC; NAT.set(Math.round(j) * G.nx + Math.round(i), h); }   // (h0 0: the builder asks where the level places are, no height)
        h += (y - h) * sstep(0.5, 2.5, NRN.dd);
      }
      return h;
    };
  };
  const natV = (i, j) => { const g = nrGH(i, j), v = NAT.get(j * API.NR.G.nx + i); return v === undefined ? g : v; };
  const natH = (x, z) => {   // the height of the uncut ground (nrGround's two triangles per cell)
    const G = API.NR.G, gx = (x - G.x0) / NRC, gz = (z - G.z0) / NRC, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, b = natV(i + 1, j), c = natV(i, j + 1);
    if (u + v <= 1) { const a = natV(i, j); return a + u * (b - a) + v * (c - a); }
    const d = natV(i + 1, j + 1); return d + (1 - u) * (c - d) + (1 - v) * (b - d);
  };
  const ground0 = lk.ground;
  lk.ground = (m, own) => { gMat = m; if (ground0) ground0(m, own); };   // (the ground's own material: the land over the cuts is the same ground)

  /* ---- the pit building's body and wings (before the crowds and the trees) ---- */
  const WALL = [0.88, 0.88, 0.87], ROOF = [0.62, 0.63, 0.65];
  lk.noTower = true;   // (the shared builder's made-up race control tower: not on this building, its name board on the roof's edge)
  const build0 = lk.build;
  lk.build = (o) => {
    const { sAt, hyS, atSf, scen, exclPush, CR, T } = o;
    const clear = (d0, d1, a0, a1) => { for (let d = d0 + 6; d < d1; d += 12) for (let a = a0 + 6; a < a1; a += 12) { const [x, z] = atSf(sAt(d), -a); exclPush(x, z, 11); if (a < 60) CR.exclAdd(x, z, 9); else CR.avoid(x, z, 9); } };
    const slab = (d0, d1, a0, a1, y0) => {
      const s = sAt((d0 + d1) / 2), [x, z] = atSf(s, -(a0 + a1) / 2), top = hyS(s) + 7.8, r = T.hd[T.idx(s)];
      const lx = d1 - d0, lz = a1 - a0; let b = y0; if (b === undefined) { b = 1e9; for (const [d, a] of [[d0, a0], [d1, a0], [d0, a1], [d1, a1], [(d0 + d1) / 2, (a0 + a1) / 2]]) { const [px, pz] = atSf(sAt(d), -a); b = Math.min(b, nrGround(px, pz)); } b -= 0.5; }
      const g = scen.get(x, z); box(g, x, b, z, lx, top - b, lz, r, WALL, ROOF, true);
      box(g, x, top, z, lx + 0.8, 0.45, lz + 0.8, r, [0.92, 0.92, 0.9], ROOF);   // the roof's edge
    };
    const n = 4, D = (BODY[1] - BODY[0]) / n;
    for (let k = 0; k < n; k++) slab(BODY[0] + k * D, BODY[0] + (k + 1) * D, BODY[2], BODY[3]);
    clear(...BODY); for (const W of WINGS) { slab(...W); clear(...W); }
    for (const [x, z, r] of HELI.slice(OCT)) { exclPush(x, z, r + 9); CR.avoid(x, z, r + 2); }
    for (const M of MOUTHS) {
      for (let t = -14; t <= 14; t += 7) exclPush(M.p[0] - M.n[0] * 8 - M.n[1] * t, M.p[1] - M.n[1] * 8 + M.n[0] * t, 8);
      let al = 0; for (let k = 2; k + 3 < M.line.length && al < REACH; k += 2) { const dx = M.line[k + 2] - M.line[k], dz = M.line[k + 3] - M.line[k + 1], l = Math.hypot(dx, dz);
        for (let t = 0; t < l && al + t < REACH; t += 8) { const x = M.line[k] + dx * t / l, z = M.line[k + 1] + dz * t / l; exclPush(x, z, 13); CR.avoid(x, z, 12); } al += l; }
    }
    return build0(o);
  };

  /* ---- the underpasses' mouths, the helipads ---- */
  function mouth(M, o, lid, road) {
    const [nx, nz] = M.n, at = (l, t) => [M.p[0] + nx * t - nz * l, M.p[1] + nz * t + nx * l], V = (l, t, y) => { const [x, z] = at(l, t); return [x, y, z]; };
    const g = o.scen.get(M.p[0], M.p[1]), CON = [0.72, 0.71, 0.68], FOOT = [0.55, 0.54, 0.51], TOP = [0.82, 0.81, 0.78], DARK = [0.1, 0.1, 0.11], DIM = [0.3, 0.3, 0.3], PAR = 0.9, TK = 0.4;
    // the wall: as wide as the cut is open in front of it, its top a parapet over the land behind
    const nat = (l) => { const [x, z] = at(l, 0); return natH(x, z); }, low = (l) => { const [x, z] = at(l, 0.6); return nrGround(x, z); };
    const end = (sg) => { let l = 5; while (l < 20 && nat(sg * l) - low(sg * l) > 0.4) l += 1; return sg * l; };
    const L = [end(-1)]; for (let l = Math.ceil(L[0] / 3) * 3; l <= end(1) - 1; l += 3) if (l > L[0] + 0.5) L.push(l); L.push(end(1));   // (3 m apart: the opening's edges, OPEN[0], among them)
    const yo = M.y + OPEN[1], inn = V(0, -3, M.y + 1);
    const tone = (c, k, s) => { const h = Math.sin((k + 1) * 12.99 + M.d * 0.37 + M.p[0] * 0.11 + s * 4.1) * 43758.5, f = 0.86 + 0.16 * (h - Math.floor(h)); return [c[0] * f, c[1] * f * 0.995, c[2] * f * (0.94 + 0.05 * f)]; };   // (each 3 m pour weathered in its own tone, not one clean new sheet of concrete)
    for (let k = 1; k < L.length; k++) {
      const a = L[k - 1], b = L[k], ya = nat(a) + PAR, yb = nat(b) + PAR, op = a >= -OPEN[0] - 0.01 && b <= OPEN[0] + 0.01, fa = op ? yo : low(a) - 1, fb = op ? yo : low(b) - 1;
      g.quadO(V(a, 0, fa), V(b, 0, fb), V(b, 0, yb), V(a, 0, ya), CON, inn, null, op ? [tone(CON, k, 0), tone(CON, k, 0), tone(CON, k, 1), tone(CON, k, 1)] : [tone(FOOT, k, 2), tone(FOOT, k, 3), tone(CON, k, 1), tone(CON, k, 1)]);
      g.quadO(V(a, -TK, ya - PAR - 0.6), V(b, -TK, yb - PAR - 0.6), V(b, -TK, yb), V(a, -TK, ya), tone(CON, k, 1), V(0, 5, M.y));   // (the parapet's back, to the road over it)
      g.quadUp(V(a, 0, ya), V(b, 0, yb), V(b, -TK, yb), V(a, -TK, ya), [0, 1, 2, 3].map(() => tone(TOP, k, 1)));
    }
    for (const l of [L[0], L[L.length - 1]]) g.quadO(V(l, 0, low(l) - 1), V(l, -TK, low(l) - 1), V(l, -TK, nat(l) + PAR), V(l, 0, nat(l) + PAR), CON, V(0, -TK / 2, M.y));
    // the opening: 7 m of the passage, darker inwards, black at its end
    const w = OPEN[0], z1 = -7, y0 = M.y - 0.3, c4 = [DIM, DARK, DARK, DIM], out = (l, y) => V(l * 3, z1 / 2, y);
    for (const sg of [-1, 1]) g.quadO(V(sg * w, 0, y0), V(sg * w, z1, y0), V(sg * w, z1, yo), V(sg * w, 0, yo), DIM, out(sg * w, y0 + 2), null, c4);
    g.quadO(V(-w, 0, yo), V(-w, z1, yo), V(w, z1, yo), V(w, 0, yo), DIM, V(0, z1 / 2, yo + 9), null, c4);
    g.quadO(V(-w, z1, y0), V(w, z1, y0), V(w, z1, yo), V(-w, z1, yo), DARK, V(0, z1 - 9, y0 + 2));
    // the land over the cut behind the wall: the ground mesh's own triangles at their uncut height, up to the wall
    const G = API.NR.G, vi = (i, j) => { const x = G.x0 + i * NRC, z = G.z0 + j * NRC, sx = natV(i + 1, j) - natV(i - 1, j), sz = natV(i, j + 1) - natV(i, j - 1), l = Math.hypot(sx, 2 * NRC, sz); return { p: [x, natV(i, j), z], n: [-sx / l, 2 * NRC / l, -sz / l], c: nrGCol(x, z), t: tOf(M, x, z) + TK / 2 }; };
    const mix = (a, b, k) => { const q = (u, v) => u.map((e, h) => e + (v[h] - e) * k); return { p: q(a.p, b.p), n: q(a.n, b.n), c: q(a.c, b.c), t: 0 }; };
    const i0 = Math.floor((M.p[0] - G.x0) / NRC), j0 = Math.floor((M.p[1] - G.z0) / NRC);
    for (let j = j0 - 5; j <= j0 + 5; j++) for (let i = i0 - 5; i <= i0 + 5; i++) {
      const Q = [[i, j], [i, j + 1], [i + 1, j], [i + 1, j + 1]]; if (!Q.some(([a, b]) => natV(a, b) - nrGH(a, b) > 0.01)) continue;
      const v = Q.map(([a, b]) => vi(a, b));
      for (const T3 of [[v[0], v[1], v[2]], [v[2], v[1], v[3]]]) {
        const C = []; for (let k = 0; k < 3; k++) { const a = T3[k], b = T3[(k + 1) % 3]; if (a.t <= 0) C.push(a); if (a.t * b.t < 0) C.push(mix(a, b, a.t / (a.t - b.t))); }
        for (let k = 2; k < C.length; k++) { const [a, b, c] = [C[0], C[k - 1], C[k]], u = (e) => [e.p[0] / 14, -e.p[2] / 14]; lid.triN(a.p, b.p, c.p, a.n, b.n, c.n, a.c, b.c, c.c, u(a), u(b), u(c)); }
      }
    }
    // the service road into it, over the cut's ground: a row each metre, from inside the opening to where the ground is uncut again
    const A = M.line, col = [0.9, 0.9, 0.92], E = [-2.5, -1.25, 0, 1.25, 2.5]; let last = -1, on = -BACK;
    for (let k = 2; k < A.length && on < REACH; k += 2) {
      const dx = A[k] - A[k - 2], dz = A[k + 1] - A[k - 1], l = Math.hypot(dx, dz), n = Math.ceil(l), jx = k + 3 < A.length ? A[k + 2] - A[k] : dx, jz = k + 3 < A.length ? A[k + 3] - A[k + 1] : dz, jl = Math.hypot(jx, jz);
      for (let q = 1; q <= n; q++) {
        on += l / n; if (on < -6) continue;
        let ux = dx / l, uz = dz / l; if (q === n) { ux += jx / jl; uz += jz / jl; const m = Math.hypot(ux, uz); ux /= m; uz /= m; }
        const x = A[k - 2] + dx * q / n, z = A[k - 1] + dz * q / n, pts = E.map((e) => { const px = x - uz * e, pz = z + ux * e; return [px, nrGround(px, pz) + 0.1, pz]; });
        if (on > 12 && !pts.some((p) => natH(p[0], p[2]) - p[1] > -0.05)) { on = REACH; break; }
        const r = road.row(pts, E.map(() => col), E.map((e) => [e / 4, on / 4])); for (const e of E) road.rd.push(e + 2.5, 5, on + BACK, 0); if (last >= 0) road.link(last, r, 0, 4); last = r;
      }
    }
    // the service road over it, as js/world-tuzla.js draws it (5 m of asphalt, 8 cm over the ground), only where the ground under it is cut and 6 m on;
    // a piece none of whose rows js/world-tuzla.js draws (tzRoads: no road within M.edge, 4 m, past the barriers plus half its width) is left out: it
    // would begin and end in the grass, the land over the cut is enough there
    const R = M.over, W = []; let al = 0;
    for (let k = 2; k < R.length; k += 2) {
      const dx = R[k] - R[k - 2], dz = R[k + 1] - R[k - 1], l = Math.hypot(dx, dz), n = Math.ceil(l / 2), ux = -dz / l, uz = dx / l;
      for (let q = k === 2 ? 0 : 1; q <= n; q++) {
        const x = R[k - 2] + dx * q / n, z = R[k - 1] + dz * q / n; if (q) al += l / n;
        if (Math.hypot(x - M.p[0], z - M.p[1]) > 34) { W.push(null); continue; }
        const nn = nrNear(x, z), base = !(nn.i >= 0 && nn.dd < (M.edge || 4) + 2.5);
        const row = [-2.5, 0, 2.5].map((e) => { const px = x + ux * e, pz = z + uz * e; return [px, natH(px, pz) + 0.1, pz]; });
        W.push({ row, al, base, cut: row.some((p) => p[1] - nrGround(p[0], p[2]) > 0.12) });
      }
    }
    const draw = W.map((w, k) => !!w && W.slice(Math.max(0, k - 3), k + 4).some((e) => e && e.cut));
    for (let k = 0; k < W.length; k++) {
      if (!draw[k]) continue;
      let e = k; while (e + 1 < W.length && draw[e + 1]) e++;
      if (W.slice(k, e + 1).some((w) => w.base)) { let prev = -1; for (let q = k; q <= e; q++) { const w = W[q], r = road.row(w.row, [col, col, col], [-2.5, 0, 2.5].map((c) => [c / 4, w.al / 4])); for (const c of [0, 2.5, 5]) road.rd.push(c, 5, w.al, 0); if (prev >= 0) road.link(prev, r, 0, 2); prev = r; } }
      k = e;
    }
  }

  function helipads(o) {
    const CON = [0.7, 0.7, 0.67], EDGE = [0.56, 0.56, 0.54], PAINT = [0.93, 0.93, 0.9];
    const n = 24; for (const [x, z, r] of HELI.slice(OCT)) {
      const g = o.scen.get(x, z), a0 = Math.PI / n, pt = (k, q, y) => { const a = a0 + k * 2 * Math.PI / n; return [x + Math.cos(a) * q, y, z + Math.sin(a) * q]; };
      let y = nrGround(x, z); for (let k = 0; k < n; k++) { const p = pt(k, r, 0); y = Math.max(y, nrGround(p[0], p[2])); } y += 0.08;
      for (let k = 0; k < n; k++) {
        g.triUp([x, y, z], pt(k, r, y), pt(k + 1, r, y), [CON, CON, CON]);
        g.quadO(pt(k, r, y - 0.6), pt(k + 1, r, y - 0.6), pt(k + 1, r, y), pt(k, r, y), EDGE, [x, y - 0.3, z]);
        g.quadUp(pt(k, r * 0.78, y + 0.04), pt(k + 1, r * 0.78, y + 0.04), pt(k + 1, r * 0.72, y + 0.04), pt(k, r * 0.72, y + 0.04), [PAINT, PAINT, PAINT, PAINT]);
      }
      const h = r * 0.3, w = r * 0.07, bar = (x0, z0, x1, z1) => g.quadUp([x + x0, y + 0.04, z + z0], [x + x1, y + 0.04, z + z0], [x + x1, y + 0.04, z + z1], [x + x0, y + 0.04, z + z1], [PAINT, PAINT, PAINT, PAINT]);
      bar(-h * 0.7 - w, -h, -h * 0.7 + w, h); bar(h * 0.7 - w, -h, h * 0.7 + w, h); bar(-h * 0.7 + w, -w, h * 0.7 - w, w);   // the H
    }
  }

  const extra0 = lk.extra;
  lk.extra = (o) => {
    const st = extra0(o) || {}, add = (g, mt, name) => { if (g.empty) return; const ge = g.geometry(); if (g.rd) ge.setAttribute('tzRd', new THREE.Float32BufferAttribute(g.rd, 4)); const m = new THREE.Mesh(ge, mt); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = name; o.root.add(m); };
    const rMat = API.tzRoadLook(new THREE.MeshLambertMaterial({ map: o.tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));   // (worn as the roads it joins: js/world-tuzla.js)
    helipads(o);
    for (const k of [0, 2]) { const lid = new GB(true), road = new RB(true); road.rd = []; mouth(MOUTHS[k], o, lid, road); mouth(MOUTHS[k + 1], o, lid, road); add(lid, gMat, 'tuzla underpass land'); add(road, rMat, 'tuzla underpass road'); }
    st.underpasses = 2; st.helipads = HELI.length - OCT; NAT.clear();
    return st;
  };
})();
