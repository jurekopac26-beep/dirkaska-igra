/* WORLD — Katu-Yaryk: the ways that leave the road (docs/proge/katu.md, »Poti ob cesti«), on top of js/world-katu.js: what OpenStreetMap maps within
   60 m of the road and the world did not draw. The seven passing places on the outside of the hairpins (highway=passing_place, widened shoulders of the
   same gravel), the car tracks (two wheel ruts, dry grass between them), the footpaths trodden to the viewpoints and the waterfall, and the two
   ends of the new road under construction (highway=construction; OpenStreetMap gives no surface: drawn as the same gravel, spread evenly). And
   the loose stones along the road (»dress« below). Lines from OpenStreetMap (ODbL 1.0, read through its
   API 21. 12. 2026), in the game's metres (x east, z south). OpenStreetMap gives no widths here: they are the usual ones of each kind (WAYS below).
   Graphics only, in the materials of the road and of its verge (so the rain and the winter reach them; two draw calls, and one per cell of stones); def.sideRoads, the barriers,
   the driving and the physics untouched. The game's road (11 m) is wider than the real one: a line begins at its edge, not at OpenStreetMap's axis. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext || !World.ext.katu) return;
  const API = World.api, { GB, clamp, lerp, sstep } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // the passing places: [m from the start, side: 1 right, -1 left] (their nodes lie 5.6-8 m from the road's axis)
  const LAYBYS = [[1118, 1], [1455, -1], [1879, 1], [2099, -1], [2297, 1], [2678, -1], [2804, 1]];
  const LAY = { w: 4.2, flat: 8, taper: 8 };   // width past the road's edge, half the length at full width, the taper at each end (m)
  const LAYC = [[1.02, 1, 0.975], [1.02, 1, 0.975], [1, 0.98, 0.955], [1, 0.98, 0.955], [0.98, 0.96, 0.93], [0.97, 0.95, 0.925]], LAYR = [1, 0.5, 0, 0.45, 0.8, 1];   // its colours across, from the road's edge out; how far each is the road's own colour there (its edge's, then its shoulder's)
  // the lines: k t = track, p = footpath, c = the road under construction
  const WAYS = [
    { k: 't', p: [559.8, -48.7, 555.3, -77.4, 535.5, -129.2, 525.7, -160.9, 524.9, -171.5, 526.1, -186.9, 526.1, -196.5, 526.4, -205.6] },   // w232839370
    { k: 't', p: [499.9, -136.5, 512, -139.1, 518.6, -143.6, 522.9, -148.9, 525.7, -160.9] },   // w934969457 (grade4, smoothness=very_bad)
    { k: 't', p: [477.1, -159.9, 471.5, -140.2] },   // w1552258769 (to the car park)
    { k: 't', p: [433.6, -162.3, 435.7, -172.8, 436, -175.9, 435.9, -179.4, 435.4, -183, 434, -186.8, 428.8, -194.3, 388.9, -218.9] },   // w934969461
    { k: 't', p: [-68.3, -8.4, -70.2, -43.9, -80.7, -83.2] },   // w1046946634
    { k: 'c', p: [433.6, -162.3, 468.8, -199.4, 475.4, -208, 481, -218.1, 484.4, -228.1] },   // w286037493, its upper end
    { k: 'c', p: [18.5, -1349.3, 25, -1347.8, 31.9, -1347.2, 38.6, -1347.6, 45.8, -1348.6, 52.6, -1350.4, 58.5, -1353, 64.2, -1356.7, 68.9, -1360.2, 72.8, -1364.4,
      75.7, -1369.2, 77.1, -1374.6, 77.2, -1380, 76.4, -1384.7, 73.7, -1388.9, 70.7, -1392.7, 66.2, -1397.2] },   // the same way, its lower end
    { k: 'p', p: [388.5, -124.8, 392.8, -110.1, 395.4, -106.8, 397.7, -103.2, 400.1, -100.2, 405, -93.4, 408.2, -90.8, 411.1, -87.8, 414.1, -84.9, 424.2, -78, 427.6, -75.7] },   // w934969456
    { k: 'p', p: [926.6, -434.2, 936.5, -436.4, 940.2, -438.3, 944.7, -442.6, 949.7, -446.8, 956.1, -451.2, 961.9, -454.1, 964.6, -458.7, 967.9, -460.8, 970.9, -461.6,
      971.5, -464.1, 973, -466.7, 975.9, -469.3, 976.5, -473.1, 979.1, -474.5, 986.9, -475.8] },   // w929372036
    { k: 'p', p: [-95.6, 0.1, -70.2, -43.9] },   // w286039825
    { k: 'p', p: [-388.1, -1544.4, -404.5, -1532, -414.3, -1527, -417.9, -1525.6, -425.4, -1523.4, -431.6, -1518.7, -437.1, -1513, -440.3, -1510.6, -447.3, -1506.5,
      -450.7, -1505, -462.7, -1502, -467, -1500.4] },   // w930118380
  ];
  // cross-sections: [offset, colour (times the grit map; for the new road a number: how light the road's own gravel is there, 0: the ground's colour), height over the ground]; free: kept clear of trees and shrubs, from the middle (m)
  const EDGE = [0.64, 0.6, 0.47], RUT = [0.7, 0.65, 0.57], MID = [0.66, 0.61, 0.47], FOOT = [0.71, 0.66, 0.57];
  const KIND = {
    t: { free: 1.9, sec: [[-1.5, EDGE, 0.03], [-1.15, RUT, 0.05], [-0.55, RUT, 0.05], [-0.3, MID, 0.08], [0.3, MID, 0.08], [0.55, RUT, 0.05], [1.15, RUT, 0.05], [1.5, EDGE, 0.03]] },
    p: { free: 1.0, sec: [[-0.6, EDGE, 0.03], [-0.3, FOOT, 0.05], [0.3, FOOT, 0.05], [0.6, EDGE, 0.03]] },
    c: { free: 4.6, road: true, sec: [[-4.5, 0, 0.02], [-3.5, 0.98, 0.07], [-2.1, 0.94, 0.07], [-0.8, 1, 0.09], [0.8, 1, 0.09], [2.1, 0.94, 0.07], [3.5, 0.98, 0.07], [4.5, 0, 0.02]] },
  };
  const STEP = 1.2;   // along a line (m): the ground under it is a 5 m grid

  function segDist(p, x, z) {   // distance from (x, z) to the line p
    let m = 1e9;
    for (let k = 0; k + 3 < p.length; k += 2) { const ax = p[k], az = p[k + 1], ux = p[k + 2] - ax, uz = p[k + 3] - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1), 0, 1);
      m = Math.min(m, Math.hypot(x - ax - ux * t, z - az - uz * t)); }
    return m;
  }
  const BOX = WAYS.map(({ p, k }) => { const f = KIND[k].free + 2; let b = [1e9, -1e9, 1e9, -1e9];
    for (let q = 0; q < p.length; q += 2) b = [Math.min(b[0], p[q] - f), Math.max(b[1], p[q] + f), Math.min(b[2], p[q + 1] - f), Math.max(b[3], p[q + 1] + f)]; return b; });
  const onWay = (x, z, more) => WAYS.some((W, n) => { const b = BOX[n]; return x > b[0] && x < b[1] && z > b[2] && z < b[3] && segDist(W.p, x, z) < KIND[W.k].free + (more || 0); });

  const barAt = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
  // the verge's surface over the road's height at sample i, `off` metres from the axis (o.vp: the verge's own cross-sections, js/world-katu.js; the same
  // points here without them), its ditch filled (a drive over it) where fill is set
  function vergeH(o, i, side, off, fill) {
    const w = T.w, bar = barAt(i, side), y = T.hy[i], ex = (q) => o.gH(T.px[i] + T.nx[i] * side * q, T.pz[i] + T.nz[i] * side * q) - y;
    const v = o.vp && o.vp[side > 0 ? 1 : 0][i], o1 = Math.max(w + 1.2, bar - 0.7), end = v ? v[4][1] : clamp(ex(bar + 1.9), -1.6, 1.2);
    const P = v ? [[w, 0.01], v[0], v[1]] : [[w, 0.01], [w + 0.6, -0.03], [o1, clamp(ex(o1) + 0.05, -0.12, 0.3)]];
    if (fill) P.push([bar + 1.9, end]); else if (v) P.push(v[2], v[3], v[4]);
    else { P.push([bar + 0.45, clamp(ex(bar + 0.45) - 0.25, -1, -0.42)], [bar + 1.15, clamp(ex(bar + 1.15) + 0.03, -1.3, 0.8)], [bar + 1.9, end]); API.sledProf(T, i, side, P); }
    if (off <= P[0][0]) return P[0][1];
    for (let k = 0; k + 1 < P.length; k++) if (off <= P[k + 1][0]) return lerp(P[k][1], P[k + 1][1], (off - P[k][0]) / Math.max(1e-6, P[k + 1][0] - P[k][0]));
    return end;
  }
  function roadAt(o, x, z) {   // the road near (x, z): the sample, the side, the distance from the axis; null: none near
    const n = o.near(x, z); let i = n.i; if (i < 0) return null;
    const d2 = (k) => (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; while (i + 1 < T.N && d2(i + 1) < d2(i)) i++; while (i > 0 && d2(i - 1) < d2(i)) i--;
    const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i];
    const al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], j = clamp(i + (al < 0 ? -1 : 1), 0, T.N - 1), hy = lerp(T.hy[i], T.hy[j], clamp(Math.abs(al) / T.ds, 0, 1));
    return { i, side: lat < 0 ? -1 : 1, off: Math.abs(lat), hy };
  }
  function ground(o, x, z, r) {   // the surface a line lies on: the verge (its ditch filled) up to its outer edge, the ground beyond it
    return r && r.off < barAt(r.i, r.side) + 1.9 ? r.hy + vergeH(o, r.i, r.side, r.off, true) : o.gH(x, z);
  }

  // the width of a passing place beside sample i on that side (0: none there), and how far the road's edge is one gravel with it (0 ... 1; js/world-katu.js marks it so)
  const layW = (i, side) => { const len = LAY.flat + LAY.taper;
    for (const [s, sd] of LAYBYS) { const d = sd === side ? Math.abs(i - Math.round((T.startS + s) / T.ds)) * T.ds : len; if (d < len) return Math.max(0, Math.min(LAY.w * sstep(len, LAY.flat, d), barAt(i, side) - 1.2 - T.w)); }
    return 0; };
  const layF = (i, side) => sstep(0, 0.6, layW(i, side) / LAY.w);

  function laybys(o, g) {
    const w = T.w, len = LAY.flat + LAY.taper, tile = 7; let n = 0;
    // the shoulder's own colour there (js/world-katu.js: at the road's edge and the verge's first two points): the gravel's picture breaks the lay-by's outer side into the
    // same tongues as the shoulder it lies on, no cut edge
    const rob = (i, side, off) => { const si = side > 0 ? 1 : 0, c = o.edge[si][i], q = o.vp[si][i], O = [w, q[0][0], q[1][0]], k = off > O[1] ? 1 : 0, f = clamp((off - O[k]) / (O[k + 1] - O[k]), 0, 1); return c[k].map((v, j) => lerp(v, c[k + 1][j], f)); };
    for (const [s, side] of LAYBYS) {
      const m = Math.round((T.startS + s) / T.ds), h = Math.ceil(len / T.ds); let a = null;
      for (let i = Math.max(0, m - h); i <= Math.min(T.N - 1, m + h); i++) {
        const W = layW(i, side), F = layF(i, side);
        const row = [0, 0.14, 0.35, 0.6, 0.82, 1].map((f, k) => { const off = w - 0.05 + W * f, q = side * off;
          const v = 0.98 + 0.03 * Math.sin(i * 0.8 + k * 2.3), R = rob(i, side, off), c = LAYC[k].map((x, j) => lerp((j < 2 ? x : lerp(x, LAYC[k][1] * 1.15, F)) * v, R[j], 1 - F * (1 - LAYR[k])));   // (blue over green: no streaks along the road, ktRoadLook; at its two ends, still narrow, it is all the shoulder's)
          return { p: [T.px[i] + T.nx[i] * q, T.hy[i] + vergeH(o, i, side, off, false) + (k === 5 ? 0.04 : 0.06), T.pz[i] + T.nz[i] * q], c, u: [(q + w) / tile, i * T.ds / tile] }; });
        if (a) for (let k = 0; k + 1 < row.length; k++) g.quadUp(a[k].p, a[k + 1].p, row[k + 1].p, row[k].p, [a[k].c, a[k + 1].c, row[k + 1].c, row[k].c], [a[k].u, a[k + 1].u, row[k + 1].u, row[k].u]);
        a = row;
      }
      n++;
    }
    return n;
  }

  function line(o, g, W) {   // one way: a strip of cross-sections every STEP metres, from the road's edge (or from behind a parapet)
    const { sec, road: nova } = KIND[W.k], tile = nova ? 7 : 10, half = sec[sec.length - 1][0], p = W.p, pts = [];
    for (let k = 0; k + 3 < p.length; k += 2) { const L = Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]), m = Math.max(1, Math.round(L / STEP));
      for (let q = k ? 1 : 0; q <= m; q++) pts.push([lerp(p[k], p[k + 2], q / m), lerp(p[k + 1], p[k + 3], q / m)]); }
    let a = null, n = 0;
    // (where a line ends in the open, off every road: over its last metres its colours run out into the ground's, no cut end)
    const kon = [0, pts.length - 1].map((k) => { const r = roadAt(o, pts[k][0], pts[k][1]); return !nova && o.tl && !(r && r.off < barAt(r.i, r.side) + 3); }), izt = (k) => Math.max(kon[0] ? sstep(6, 0, k * STEP) : 0, kon[1] ? sstep(6, 0, (pts.length - 1 - k) * STEP) : 0);
    for (let k = 0; k < pts.length; k++) {
      const A = pts[Math.max(0, k - 2)], B = pts[Math.min(pts.length - 1, k + 2)], l = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, nx = -(B[1] - A[1]) / l, nz = (B[0] - A[0]) / l, [x, z] = pts[k];
      const e = 1 + 0.08 * Math.sin(k * 0.9) + 0.05 * Math.sin(k * 2.3 + 1); let cut = false, on = 0;
      const row = sec.map(([q, c, up]) => { const f = Math.abs(q) === half ? e : 1, X = x + nx * q * f, Z = z + nz * q * f, r = roadAt(o, X, Z);
        const road = r && r.off < barAt(r.i, r.side) - 0.5; if (road) on++;   // (a corner on the road or its shoulder goes under them: the strip ends where the shoulder's own gravel does)
        if (r && r.off < barAt(r.i, r.side) + 0.9 && o.kind && o.kind(r.i, r.side) === 1) cut = true;
        const v = 0.95 + 0.1 * Math.abs(Math.sin(k * 0.37 + q)); if (nova) c = c ? [c, c, c * 1.15] : o.gr ? o.gr(X, Z) : LAYC[5]; else { const f = izt(k); if (f > 0) { const t = o.tl(X, Z); c = c.map((a, j) => lerp(a, t[j] / v, f)); } }   // (blue over green: the gravel spread evenly, without the wheels' streaks, ktRoadLook in js/world-katu.js)
        return { p: [X, road ? r.hy + vergeH(o, r.i, r.side, r.off, false) - 0.06 : ground(o, X, Z, r) + up, Z], c: [c[0] * v, c[1] * v, c[2] * v], u: [X / tile, -Z / tile] }; });
      if (cut || on === row.length) { a = null; continue; }
      if (a) { for (let q = 0; q + 1 < row.length; q++) g.quadUp(a[q].p, a[q + 1].p, row[q + 1].p, row[q].p, [a[q].c, a[q + 1].c, row[q + 1].c, row[q].c], [a[q].u, a[q + 1].u, row[q + 1].u, row[q].u]); n++; }
      a = row;
    }
    return n;
  }

  function clearWays(root) {   // the trees and shrubs that stood on a line (planted before it): taken out of the picture, their numbers and the seeded draws kept
    const m = new THREE.Matrix4(), O = new THREE.Matrix4().makeScale(0, 0, 0), done = new Set(); let n = 0;
    root.traverse((im) => {
      if (!im.isInstancedMesh || im.geometry.attributes.aPart || im.geometry.attributes.aCrowd || done.has(im.instanceMatrix)) return; done.add(im.instanceMatrix); let hit = false;
      for (let k = 0; k < im.count; k++) { im.getMatrixAt(k, m); const e = m.elements; if (!e[0] && !e[5]) continue;
        if (onWay(e[12] + im.position.x, e[14] + im.position.z, 0.4)) { O.elements[12] = e[12]; O.elements[13] = e[13]; O.elements[14] = e[14]; im.setMatrixAt(k, O); n++; hit = true; } }
      if (hit) im.instanceMatrix.needsUpdate = true;
    });
    return n;
  }

  function build(ctx, o) {
    const { root, out } = ctx, wet = out.dyn && out.dyn.wet; if (!wet || !wet.road || !wet.ground) return;
    const O = { gH: o.gH, near: o.near, vp: o.vp, edge: o.edge, gr: o.gr, tl: o.tl, kind: out.barKind }, gr = new GB(true), gv = new GB(true), st = { laybys: laybys(O, gr), ways: 0, cleared: 0 };
    for (const W of WAYS) if (line(O, KIND[W.k].road ? gr : gv, W)) st.ways++;
    for (const [g, mat, name] of [[gr, wet.road, 'katuLaybys'], [gv, wet.ground, 'katuWays']]) { const m = new THREE.Mesh(g.geometry(), mat); m.name = name; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
    st.cleared = clearWays(root); out.katuWays = st;   // (read by tests/katu-obcestje.test.js)
  }

  // ---- the loose stones of the gravel road's edges: small angular ones on the shoulders, in stretches, larger ones under a cut bank, grey as the road's own
  // gravel; none on the road, in a side road's mouth or on a line. In place of the shared roadside layers (goreRob: patches with an outline, seen from
  // above; its tufts are the track's own, js/world-katu.js). One mesh per cell of CELL metres; its own numbers, so nothing else moves ----
  const CELL = 160, STONE = [[0.5, 0.475, 0.43], [0.42, 0.4, 0.375], [0.58, 0.55, 0.495], [0.36, 0.345, 0.325]];
  function dress(ctx, o) {
    const { root, out } = ctx, mat = out.matKt || out.matV; if (!mat) return;
    const R = API.rng(7871), w = T.w, cells = new Map(), Q = {}, st = { stones: 0, twigs: 0, verts: 0, cells: 0 };
    const cell = (x, z) => { const k = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let g = cells.get(k); if (!g) cells.set(k, g = new GB()); return g; };
    const free = (x, z, i) => { if ((o.bad && o.bad(x, z)) || (ctx.excluded && ctx.excluded(x, z)) || onWay(x, z, 0.3)) return false; T.queryLook(x, z, i, Q); return !(Q.k >= 0); };
    const soft = (g, n0) => { const a = g.N; for (let q = n0; q < a.length; q += 3) { const y = a[q + 1] + 1.6, l = Math.hypot(a[q], y, a[q + 2]) || 1; a[q] /= l; a[q + 1] = y / l; a[q + 2] /= l; } };   // (lit also by the sky: the shaded side does not go black)
    const stone = (x, y, z, r) => {   // a broken stone: a ring of 4 or 5 corners, a smaller one over it, a flat top; the smallest a plain point
      const g = cell(x, z), n0 = g.N.length, n = r > 0.13 ? 5 : 4, a0 = R() * 6.283, v = 0.86 + 0.28 * R(), c = STONE[Math.floor(R() * 4)].map(q => q * v), h = r * (0.55 + 0.6 * R()), sq = 0.7 + 0.3 * R(), ca = Math.cos(a0), sa = Math.sin(a0), lo = [], hi = [], mid = [x, y - r, z];
      const tx = (R() - 0.5) * r * 0.5, tz = (R() - 0.5) * r * 0.5, at = (a, q, yy, ex, ez) => { const u = Math.cos(a) * q, s = Math.sin(a) * q * sq; return [x + ex + u * ca - s * sa, yy, z + ez + u * sa + s * ca]; };
      for (let k = 0; k < n; k++) { const a = (k + 0.6 * R()) * 6.283 / n, q = r * (0.75 + 0.45 * R()); lo.push(at(a, q, y - 0.04, 0, 0)); if (n > 4) hi.push(at(a, q * 0.62, y + h * (0.8 + 0.35 * R()), tx, tz)); }
      const top = [x + tx, y + h, z + tz], e = 1.12, d = [c[0] * 0.6, c[1] * 0.59, c[2] * 0.57];   // (d: its foot, in its own shade)
      for (let k = 0; k < n; k++) { const m = (k + 1) % n; if (n === 4) { g.triO(lo[k], lo[m], top, d, mid, d, c); continue; }
        g.triO(lo[k], lo[m], hi[m], d, mid, d, c); g.triO(lo[k], hi[m], hi[k], d, mid, c, c); if (k > 1) g.triO(hi[0], hi[k - 1], hi[k], [c[0] * e, c[1] * e, c[2] * e], mid); }
      soft(g, n0); st.stones++; st.verts += n === 4 ? 12 : 39; };
    for (let i = 3; i < T.N - 3; i++) for (const side of [-1, 1]) {
      const bar = barAt(i, side); if (bar < w + 1.6) continue;
      const wall = out.barKind && out.barKind(i, side) === 1, q5 = side * (bar + 5), up = o.gH(T.px[i] + T.nx[i] * q5, T.pz[i] + T.nz[i] * q5) - T.hy[i], cut = sstep(0.8, 3.5, up);   // (cut: under a cut bank)
      const thick = clamp(0.5 + 0.5 * Math.sin(i * 0.23 + side * 1.7) * Math.sin(i * 0.061 + side * 0.4) + 0.25 * cut, 0, 1);
      for (let k = 0; k < 5; k++) { const u = R(), a = R(), b = R(), s = R(); if (u > 0.08 + 0.4 * thick) continue;
        const foot = !wall && s < 0.45 * cut, off = foot ? bar - 0.6 + 2 * a : lerp(w + 0.35, bar - (wall ? 0.4 : 0.1), Math.pow(a, 0.75)), al = (b - 0.5) * T.ds, j = al < 0 ? i - 1 : i + 1;
        const x = T.px[i] + T.nx[i] * side * off + T.tx[i] * al, z = T.pz[i] + T.nz[i] * side * off + T.tz[i] * al; if (!free(x, z, i)) continue;
        stone(x, lerp(T.hy[i], T.hy[j], Math.abs(al) / T.ds) + vergeH(o, i, side, off, false), z, foot ? 0.1 + 0.26 * Math.pow(R(), 2.2) : 0.05 + 0.17 * Math.pow(R(), 3)); }
    }
    // what the wind and the wheels leave at the road's edge: dry stalks and larch twigs lying flat, in small drifts, and gravel thrown out of the ruts between them (its own numbers; the stones above stay where they were)
    const RD = API.rng(7873), tier = API.LOD ? API.LOD.tier : 2, vej = (x, y, z, a, l) => { const g = cell(x, z), n0 = g.N.length, wd = 0.018 + 0.022 * RD(), v = 0.85 + 0.3 * RD(), c = RD() < 0.6 ? [0.66 * v, 0.58 * v, 0.4 * v] : [0.36 * v, 0.29 * v, 0.23 * v], u = Math.cos(a), s = Math.sin(a), b = (RD() - 0.5) * 0.25 * l;
      const p0 = [x - u * l / 2 - s * wd, y + 0.012, z - s * l / 2 + u * wd], p1 = [x - u * l / 2 + s * wd, y + 0.012, z - s * l / 2 - u * wd], q = [x - s * b, y + 0.035, z + u * b], p2 = [x + u * l / 2, y + 0.015, z + s * l / 2], mid = [x, y - 1, z];
      g.triO(p0, p1, q, c, mid); g.triO(p1, p2, q, c, mid); soft(g, n0); st.twigs++; };
    for (let i = 4; i < T.N - 4; i++) for (const side of [-1, 1]) {
      const bar = barAt(i, side); if (bar < w + 1.6) continue;
      const drift = 0.5 + 0.5 * Math.sin(i * 0.31 + side * 2.3) * Math.sin(i * 0.083 + side), n = tier === 0 ? 1 : tier === 1 ? 5 : 8;
      for (let k = 0; k < n; k++) { const u = RD(), a = RD(), b = RD(), q = RD(), r = RD(); if (u > 0.12 + 0.75 * drift * drift) continue;
        const off = Math.max(lerp(w + 0.3, bar - 0.25, a * a), q < 0.45 ? w + 0.75 : 0), al = (b - 0.5) * T.ds, j = al < 0 ? i - 1 : i + 1, x = T.px[i] + T.nx[i] * side * off + T.tx[i] * al, z = T.pz[i] + T.nz[i] * side * off + T.tz[i] * al; if (!free(x, z, i)) continue;
        const y = lerp(T.hy[i], T.hy[j], Math.abs(al) / T.ds) + vergeH(o, i, side, off, false); if (q < 0.45) vej(x, y, z, r * 6.283, 0.3 + 0.5 * RD()); else { const R0 = 0.05 + 0.09 * r * r; stone(x, y, z, R0); } }
    }
    for (const g of cells.values()) { const m = new THREE.Mesh(g.geometry(), mat); m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); st.cells++; }
    out.katuRob = st;   // (read by tests/katu-obcestje.test.js)
  }

  // ---- the hook: the world's last step, its call of the shared roadside plants (goreRob, js/world-chase-bt11.js): the lines and the stones instead ----
  const ext = World.ext, base = ext.katu;
  ext.katuIzog = layF;
  ext.katuNova = (x, z) => WAYS.reduce((m, W, n) => { const b = BOX[n]; return W.k === 'c' && x > b[0] - 3 && x < b[1] + 3 && z > b[2] - 3 && z < b[3] + 3 ? Math.max(m, 1 - sstep(4, 7.5, segDist(W.p, x, z))) : m; }, 0);   // 1 on the new road under construction, 0 from 3.5 m beside it on (the road's shoulder is gravel where it leaves: js/world-katu.js, mth)
  ext.katu = function () {
    const rob = ext.goreRob; if (!rob) return base.apply(this, arguments);
    const own = function (ctx, id, o) { build(ctx, o); dress(ctx, o); };
    ext.goreRob = Object.assign(own, rob);
    try { return base.apply(this, arguments); } finally { ext.goreRob = rob; }
  };
})();
