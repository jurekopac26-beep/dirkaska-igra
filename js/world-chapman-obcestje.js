/* =========================================================================
   WORLD — Chapman's Peak, South Africa: the furniture along the road (docs/proge/chapman.md, »Oprema ob cesti«): the seven cannons of the Lower East
   Fort's battery and the one at its memorial stone, the ruins of the East Fort and the concrete bunker, the litter bins, the picnic tables and
   benches, the stop and give-way signs, small things. Places from OpenStreetMap (ODbL 1.0, read 20. 12. 2026); all generic: no names or letters
   on the boards (only STOP on the stop signs). Called by js/world-chapman.js (pre: the places and what keeps the plants off them; lay: the
   drawing). Graphics only, into the scenery's chunks (no new draw calls); the driving, physics and def.hills untouched. The game's road and its
   barriers are wider than the real road: what OpenStreetMap puts inside them is moved out past the barrier (Približki).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { box, cyl, rng, rock, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // [kind, x, z] in the game's metres (x east, z south, from the start line): OpenStreetMap's nodes
  const ITEMS = [
    // historic=cannon: the battery's row above the bay, the last one at the memorial stone
    ['cannon', 134.7, 708.1], ['cannon', 136.7, 734.7], ['cannon', 137.4, 738.7], ['cannon', 138.0, 742.5], ['cannon', 138.6, 746.3], ['cannon', 139.3, 750.4], ['cannon', 137.2, 756.5],
    ['cannon', 172.7, 690.8], ['stone', 174.3, 688.0],
    // amenity=waste_basket (c: material=concrete)
    ['bin', 264.0, 686.1], ['bin', 288.4, 792.3], ['bin', 306.3, 815.2], ['bin', 450.2, 1001.6], ['bin', 867.5, 1595.1], ['bin', 964.9, 1708.3], ['bin', 963.6, 1722.7],
    ['binc', 820.6, 1869.7], ['binc', 805.6, 1889.1], ['binc', 807.4, 1908.8], ['binc', 826.3, 1969.7], ['binc', 801.6, 2024.3],
    ['bin', 742.8, 2115.1], ['bin', 696.7, 2145.8], ['bin', 658.8, 2599.5], ['bin', 188.0, 3004.5], ['bin', 249.6, 3168.1], ['bin', 144.6, 3228.8], ['bin', -84.4, 3222.1],
    // leisure=picnic_table (c: material=concrete)
    ['table', 548.5, 1177.2], ['table', 560.6, 1186.9], ['table', 900.9, 1634.7], ['table', 905.3, 1650.7], ['table', 966.7, 1712.8], ['table', 965.6, 1719.3],
    ['tablec', 812.8, 1874.1], ['tablec', 800.9, 1905.1], ['tablec', 823.2, 1972.6], ['tablec', 811.6, 2027.5], ['tablec', 798.6, 2020.9],
    ['table', 747.1, 2107.1], ['table', 748.2, 2120.6], ['table', 705.1, 2115.2], ['table', 697.3, 2142.0], ['table', 546.2, 2398.1], ['table', 667.3, 2573.7], ['table', 659.7, 2596.0],
    ['table', 474.4, 2608.1], ['table', 474.6, 2613.5], ['table', 468.8, 2611.8], ['table', 426.3, 2626.4], ['table', 137.8, 3230.6], ['table', 107.4, 3232.1],
    ['bench', 867.2, 1592.9], ['bench', 699.1, 2134.6], ['bench', 129.6, 3231.1],   // amenity=bench
    ['board', 278.8, 722.1], ['board', 288.8, 796.3], ['board', 540.9, 1173.7], ['board', 123.7, 724.0],   // information=board
    ['post', 163.9, 713.2], ['tap', 890.8, 1556.5],   // information=guidepost, amenity=drinking_water
    ['cam', 423.8, 1006.7], ['cam', -407.9, 3216.0], ['cam', -485.0, 3235.0],   // man_made=surveillance on a pole
    ['cab', 421.6, 1010.1], ['cab', 421.3, 1012.5], ['cab', 421.6, 1015.3], ['cab', 860.4, 1359.6], ['cab', 858.2, 1360.7], ['cab', 856.5, 1361.3], ['cab', 854.0, 1363.4], ['cab', 849.0, 1368.4],   // man_made=street_cabinet
    ['sock', -406.4, 3221.4], ['mirror', -467.5, 3207.5],   // aeroway=windsock, highway=traffic_mirror
    // highway=stop, highway=give_way: [.., the way its drivers go]
    ['stop', 888.1, 1553.5, 21, 39], ['give', 917.3, 1615.8, 0, 0], ['stop', 217.8, 3202.8, -4, 3],
  ];
  const CLEAR = { cannon: 2.4, stone: 0.9, bin: 0.9, binc: 0.9, table: 1.8, tablec: 1.8, bench: 1.2, board: 1.2, post: 0.9, tap: 0.9, cam: 0.9, cab: 0.9, sock: 1.2, mirror: 0.9, stop: 0.9, give: 0.9 };   // past the barrier (m)
  const ROOM = { cannon: 2.6, stone: 1.6, bin: 1.0, binc: 1.0, table: 2.2, tablec: 2.2, bench: 1.6, board: 1.5, post: 0.9, tap: 0.9, cam: 0.8, cab: 1.1, sock: 1.0, mirror: 0.8, stop: 0.9, give: 0.9 };    // the plants kept off, the things apart (m)

  // the ruins (building=ruins, historic=ruins): outlines without a roof; the bunker: a concrete box with a slit to the sea
  const RUINS = [
    [334.7, 651.5, 327.1, 656, 320.7, 645.6, 323.4, 643.9, 321, 640, 325.9, 637, 331.1, 645.6, 333.2, 644.3, 334.7, 646.9, 332.7, 648.1],   // w1215594697
    [294.1, 751.2, 293.4, 748, 292, 748.2, 291.1, 744, 296.5, 742.9, 297.4, 747.2, 298, 750.4],   // w1215594696
    [305.5, 765.3, 294.9, 767.3, 292.7, 755.5, 303.3, 753.6],   // w1215594700
    [259.4, 770.6, 262.6, 767.8, 266.7, 769, 268.7, 778.6, 261.2, 780.1],   // w1215594699
    [287.5, 799.2, 290.1, 795.8, 296.5, 800.6, 293.8, 804],   // w1215594698
    [234.8, 769.3, 234.5, 768, 234.9, 766.7, 236, 765.9, 237.3, 765.9, 238.5, 766.6, 239, 767.8, 238.8, 769.1, 237.6, 770.2, 236.1, 770.2],   // w1215594703 (round)
    [157.5, 683, 159, 683, 159, 685.1, 157.5, 685.1],   // w1215594704
  ];
  const BUNKER = [162.8, 702.1, 5.4, 4.8, -0.18, 2.6];   // w1215594705 (its middle, length, width, angle; the height above the ground in front)

  const IRON = [0.2, 0.21, 0.22], IRON_D = [0.07, 0.07, 0.08], CONC = [0.7, 0.68, 0.64], CONC_T = [0.76, 0.74, 0.7], CONC_D = [0.56, 0.54, 0.5];
  const WOOD = [0.52, 0.38, 0.25], WOOD_T = [0.6, 0.46, 0.31], WOOD_D = [0.38, 0.27, 0.18], STEEL = [0.6, 0.61, 0.63], GREEN = [0.2, 0.34, 0.24], PANEL = [0.8, 0.77, 0.68];
  const STONE = [[0.62, 0.55, 0.45], [0.55, 0.5, 0.43], [0.66, 0.58, 0.47], [0.57, 0.55, 0.51]];

  const hillOut = (i, si) => { if (!T.hill || !T.hill.on[si][i]) return 0; let m = 0; for (let k = Math.max(0, i - 2); k <= Math.min(T.N - 1, i + 2); k++) m = Math.max(m, T.hill.lim[si][k]); return m; };   // (as js/world-chapman.js)
  const barAt = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]) + hillOut(i, sd > 0 ? 1 : 0);
  const over = (x, z, m) => { const n = vrNear(x, z); if (n.i < 0) return 0; return barAt(n.i, n.lat >= 0 ? 1 : -1) + m - Math.abs(n.lat); };   // how far inside the barrier's line + m (m)
  function onPad(views, x, z, r) {   // on a lay-by's parked cars, bench or wall
    for (const v of views) { const c = Math.cos(T.hd[v.i]), s = Math.sin(T.hd[v.i]), dx = x - v.x, dz = z - v.z, a = Math.abs(dx * c + dz * s), b = (dx * T.nx[v.i] + dz * T.nz[v.i]) * v.sd;
      if (a < v.r + r && ((a < 6.4 + r && b > -4 - r && b < 1 + r) || (a < 1.1 + r && Math.abs(b - v.r + 2) < 0.4 + r) || Math.abs(b - v.r + 0.6) < 0.4 + r)) return true; }
    return false;
  }

  let P = null;
  function pre(o) {   // o: { excluded (only the side roads so far), exclPush, views, toll }
    P = { items: [], ruins: [], skipped: [] };
    const busy = [], free = (x, z, r) => !o.excluded(x, z) && !onPad(o.views, x, z, r * 0.5) && !(o.toll && Math.hypot(x - o.toll[0], z - o.toll[1]) < 24 + r) && busy.every(b => Math.hypot(b[0] - x, b[1] - z) > (b[2] + r) * 0.75);
    for (const Q0 of RUINS) {   // pushed out as a whole, its shape kept
      const Q = Q0.slice(); let ok = false, mv = 0;
      for (let k = 0; k < 12 && !ok; k++) { let w = 0, at = null; for (let j = 0; j < Q.length; j += 2) { const e = over(Q[j], Q[j + 1], 1); if (e > w) { w = e; at = vrNear(Q[j], Q[j + 1]); at = { i: at.i, sd: at.lat >= 0 ? 1 : -1 }; } }
        if (!at) { ok = true; break; } mv += w; for (let j = 0; j < Q.length; j += 2) { Q[j] += T.nx[at.i] * at.sd * (w + 0.05); Q[j + 1] += T.nz[at.i] * at.sd * (w + 0.05); } }
      let cx = 0, cz = 0; const n = Q.length / 2; for (let j = 0; j < Q.length; j += 2) { cx += Q[j] / n; cz += Q[j + 1] / n; }
      let r = 0, clash = false; for (let j = 0; j < Q.length; j += 2) { r = Math.max(r, Math.hypot(Q[j] - cx, Q[j + 1] - cz)); if (o.excluded(Q[j], Q[j + 1]) || onPad(o.views, Q[j], Q[j + 1], 0.3)) clash = true; }
      if (!ok || clash) { P.skipped.push(['ruin', cx, cz]); continue; }
      P.ruins.push({ Q, cx, cz, r, mv }); busy.push([cx, cz, r]);
    }
    busy.push([BUNKER[0], BUNKER[1], 3.6]);
    for (const [k, x0, z0, hx, hz] of ITEMS) {
      let x = x0, z = z0, ok = false; const n0 = vrNear(x0, z0), i0 = n0.i;
      for (let t = 0; t <= 48 && !ok; t++) {   // on the spot; else along the road, up to 12 m each way; past the barrier
        const u = (t % 2 ? 1 : -1) * Math.ceil(t / 2) * 0.5; if (i0 < 0 && t) break;
        x = x0; z = z0; if (i0 >= 0) { x += T.tx[i0] * u; z += T.tz[i0] * u; }
        for (let q = 0; q < 4; q++) { const e = over(x, z, CLEAR[k]); if (e <= 0.01) break; const m = vrNear(x, z), sd = m.lat >= 0 ? 1 : -1, i = m.i; x += T.nx[i] * sd * e; z += T.nz[i] * sd * e; }
        ok = over(x, z, CLEAR[k]) < 0.3 && free(x, z, ROOM[k] * (k === 'cannon' || k === 'cab' ? 0.6 : 1));
      }
      if (!ok) { P.skipped.push([k, x0, z0]); continue; }
      const n = vrNear(x, z), i = n.i, sd = n.lat >= 0 ? 1 : -1;
      P.items.push({ k, x, z, i, sd, a: i >= 0 ? Math.atan2(T.tz[i], T.tx[i]) : 0, hx, hz, mv: Math.hypot(x - x0, z - z0) }); busy.push([x, z, ROOM[k] * (k === 'cannon' || k === 'cab' ? 0.6 : 1)]);
    }
    for (const p of P.items) o.exclPush(p.x, p.z, ROOM[p.k]);
    for (const q of P.ruins) o.exclPush(q.cx, q.cz, q.r + 0.8);
    return P;
  }

  // a pipe of n sides between two points, r0 to r1, its far end closed by a disc
  function barrel(g, a, b, r0, r1, col, cap) {
    const n = 8, dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz), ux = dx / L, uy = dy / L, uz = dz / L, h = Math.hypot(ux, uz), px = -uz / h, pz = ux / h, qx = uy * pz, qy = uz * px - ux * pz, qz = -uy * px;
    const ring = (c, r) => { const o = []; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n * 2 * Math.PI, cs = Math.cos(t) * r, sn = Math.sin(t) * r; o.push([c[0] + px * cs + qx * sn, c[1] + qy * sn, c[2] + pz * cs + qz * sn]); } return o; };
    const A = ring(a, r0), B = ring(b, r1), inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    for (let k = 0; k < n; k++) { const j = (k + 1) % n; g.quadO(A[k], B[k], B[j], A[j], col, inn); if (cap) g.triO(B[k], B[j], b, cap, inn); }
  }

  function lay(o) {   // o: { scen, gH, plate(x, y, z, nx, nz, w, cell), avoid }
    const { scen, gH } = o, R = rng(3091), st = { skipped: P.skipped.length, ruins: 0, bunker: 0 };
    for (const p of P.items) {
      const { k, x, z, a, sd, i } = p, g = scen.get(x, z), y = gH(x, z) - 0.04, nx = i >= 0 ? T.nx[i] * sd : 0, nz = i >= 0 ? T.nz[i] * sd : 1;
      const c = Math.cos(a), s = Math.sin(a), at = (u, v) => [x + c * u + nx * v, z + s * u + nz * v];   // (u along the road, v away from it)
      const key = k === 'binc' ? 'bin' : k === 'tablec' ? 'table' : k; st[key] = (st[key] || 0) + 1;
      if (o.avoid && k !== 'cannon') o.avoid(x, z, 0.6);
      if (k === 'cannon') {   // an old muzzle-loader on a low carriage, pointing over the bay (west, square to the battery's row; OpenStreetMap has no direction)
        const dx = -0.987, dz = 0.161, h = Math.atan2(dz, dx), Pt = (u, v, w) => [x + dx * u - dz * v, y + w, z + dz * u + dx * v];
        for (const v of [-0.3, 0.3]) { const q = Pt(-0.35, v, 0); box(g, q[0], y + 0.18, q[2], 1.5, 0.42, 0.13, h, WOOD_D, WOOD); const f = Pt(0.1, v, 0); box(g, f[0], y + 0.6, f[2], 0.6, 0.16, 0.13, h, WOOD_D, WOOD); }
        for (const u of [-0.85, 0.2]) { const l = Pt(u, -0.5, 0.18), r = Pt(u, 0.5, 0.18), m = Pt(u, 0, 0); box(g, m[0], y + 0.12, m[2], 0.12, 0.12, 0.9, h, IRON);
          for (const e of [l, r]) { const f = [e[0] - dz * 0.05, e[1], e[2] + dx * 0.05], b = [e[0] + dz * 0.05, e[1], e[2] - dx * 0.05]; barrel(g, f, b, 0.19, 0.19, IRON, IRON); barrel(g, b, f, 0.19, 0.19, IRON, IRON); } }
        const S = [[-1.15, 0.05], [-1.02, 0.09], [-0.98, 0.25], [-0.2, 0.22], [-0.18, 0.2], [1.25, 0.145], [1.28, 0.18], [1.42, 0.17]], rise = (u) => 0.82 + u * 0.05;
        for (let j = 0; j + 1 < S.length; j++) barrel(g, Pt(S[j][0], 0, rise(S[j][0])), Pt(S[j + 1][0], 0, rise(S[j + 1][0])), S[j][1], S[j + 1][1], IRON, j + 2 === S.length ? IRON : null);
        barrel(g, Pt(1.40, 0, rise(1.4)), Pt(1.425, 0, rise(1.425)), 0.09, 0.09, IRON_D, IRON_D);   // the bore
      } else if (k === 'stone') { box(g, x, y, z, 1.0, 0.25, 0.7, a, CONC_D, CONC); box(g, x, y + 0.25, z, 0.75, 1.0, 0.4, a, STONE[3], STONE[0]); }   // a plain memorial stone
      else if (k === 'bin') { cyl(g, x, y, z, 0.24, 0.82, 8, GREEN, IRON_D, 0.28); cyl(g, x, y + 0.82, z, 0.3, 0.06, 8, [0.28, 0.44, 0.32], IRON_D, 0.3); }
      else if (k === 'binc') { cyl(g, x, y, z, 0.32, 0.8, 8, CONC, IRON_D, 0.34); cyl(g, x, y + 0.8, z, 0.37, 0.08, 8, CONC_T, IRON_D, 0.37); }
      else if (k === 'table' || k === 'tablec') {   // a top, a bench on each side, the legs
        const C = k === 'tablec', A = C ? CONC : WOOD, B = C ? CONC_T : WOOD_T, D = C ? CONC_D : WOOD_D, th = C ? 0.1 : 0.06;
        box(g, x, y + 0.7, z, 1.8, th, 0.78, a, A, B);
        for (const v of [-0.66, 0.66]) { const [bx, bz] = at(0, v); box(g, bx, y + 0.4, bz, 1.8, th, 0.28, a, A, B); }
        for (const u of [-0.6, 0.6]) { const [lx, lz] = at(u, 0); box(g, lx, y - 0.15, lz, C ? 0.18 : 0.08, 0.86, 0.5, a, D); box(g, lx, y - 0.15, lz, C ? 0.16 : 0.07, 0.55, 1.5, a, D); }
      } else if (k === 'bench') { box(g, x, y + 0.42, z, 1.6, 0.07, 0.4, a, WOOD, WOOD_T); for (const u of [-0.6, 0.6]) { const [lx, lz] = at(u, 0); box(g, lx, y - 0.15, lz, 0.08, 0.57, 0.36, a, WOOD_D); }
        const [bx, bz] = at(0, -0.22); box(g, bx, y + 0.42, bz, 1.6, 0.45, 0.06, a, WOOD, WOOD_T); }   // (its back to the road)
      else if (k === 'board') { for (const u of [-0.6, 0.6]) { const [lx, lz] = at(u, 0); box(g, lx, y - 0.2, lz, 0.1, 1.9, 0.1, a, WOOD_D, WOOD_D); } box(g, x, y + 0.75, z, 1.1, 0.85, 0.05, a, PANEL, WOOD_D); }   // a blank panel on two posts
      else if (k === 'post') { box(g, x, y - 0.2, z, 0.11, 2.3, 0.11, a, WOOD_D, WOOD_D); for (let j = 0; j < 2; j++) { const h = a + 0.4 + j * 2.1; box(g, x + Math.cos(h) * 0.34, y + 1.8 - j * 0.22, z + Math.sin(h) * 0.34, 0.56, 0.15, 0.035, h, WOOD_T, WOOD_T); } }
      else if (k === 'tap') { box(g, x, y - 0.1, z, 0.3, 1.0, 0.3, a, CONC, CONC_T); const [bx, bz] = at(0, -0.22); box(g, bx, y + 0.72, bz, 0.05, 0.05, 0.16, a, STEEL); }
      else if (k === 'cam') { cyl(g, x, y - 0.2, z, 0.06, 4.2, 6, STEEL, STEEL, 0.05); const [bx, bz] = at(0, -0.3); box(g, bx, y + 3.75, bz, 0.05, 0.05, 0.6, a, STEEL); const [ex, ez] = at(0, -0.6); box(g, ex, y + 3.58, ez, 0.14, 0.14, 0.32, a, [0.9, 0.9, 0.88]); }
      else if (k === 'cab') { box(g, x, y - 0.15, z, 1.0, 0.27, 0.46, a, CONC_D); box(g, x, y + 0.12, z, 0.92, 1.05, 0.4, a, GREEN, [0.28, 0.44, 0.32]); }
      else if (k === 'sock') {   // a red-and-white sleeve on a mast, off the sea wind
        cyl(g, x, y - 0.2, z, 0.05, 5.2, 6, STEEL, STEEL, 0.04); const d = [0.94, -0.34]; for (let j = 0; j < 5; j++) { const q = (u) => [x + d[0] * u, y + 4.85 - u * 0.12, z + d[1] * u]; barrel(g, q(0.08 + j * 0.4), q(0.48 + j * 0.4), 0.26 - j * 0.03, 0.23 - j * 0.03, j % 2 ? [0.95, 0.95, 0.93] : [0.88, 0.24, 0.14]); }
      } else if (k === 'mirror') { cyl(g, x, y - 0.2, z, 0.04, 2.9, 6, STEEL, STEEL); const f = [x - nx * 0.06, y + 2.35, z - nz * 0.06], f1 = [x - nx * 0.12, y + 2.35, z - nz * 0.12]; barrel(g, f, f1, 0.42, 0.42, [0.9, 0.42, 0.12], [0.9, 0.42, 0.12]); barrel(g, f1, [x - nx * 0.14, y + 2.35, z - nz * 0.14], 0.35, 0.35, [0.7, 0.78, 0.84], [0.7, 0.78, 0.84]); }
      else {   // stop, give way: facing the drivers who must give way
        let fx = -p.hx, fz = -p.hz; if (!fx && !fz) { fx = -T.tx[i]; fz = -T.tz[i]; } const l = Math.hypot(fx, fz); fx /= l; fz /= l;
        box(g, x - fx * 0.07, y - 0.2, z - fz * 0.07, 0.08, 2.8, 0.08, a, STEEL); o.plate(x, y + 1.85, z, fx, fz, 0.8, k === 'stop' ? 6 : 7);
      }
    }
    for (const q of P.ruins) {   // the walls of broken height, in pieces of ~1.1 m, a gap for the door, a few stones fallen off
      const { Q } = q, n = Q.length / 2, g = scen.get(q.cx, q.cz); let door = false, big = 0; for (let j = 0; j < n; j++) { const e = (j + 1) % n; big = Math.max(big, Math.hypot(Q[2 * e] - Q[2 * j], Q[2 * e + 1] - Q[2 * j + 1])); }
      for (let j = 0; j < n; j++) { const e = (j + 1) % n, ax = Q[2 * j], az = Q[2 * j + 1], dx = Q[2 * e] - ax, dz = Q[2 * e + 1] - az, L = Math.hypot(dx, dz), m = Math.max(1, Math.round(L / 1.1)), h = Math.atan2(dz, dx); let ht = 0.9 + R() * 0.8;
        for (let u = 0; u < m; u++) { ht = Math.max(0.5, Math.min(1.95, ht + (R() - 0.5) * 0.7)); if (!door && L === big && m > 3 && u === (m >> 1)) { door = true; continue; }
          const t = (u + 0.5) / m, px = ax + dx * t, pz = az + dz * t, y0 = Math.min(gH(px, pz), gH(ax + dx * u / m, az + dz * u / m), gH(ax + dx * (u + 1) / m, az + dz * (u + 1) / m)), k = 0.9 + R() * 0.18, col = STONE[Math.floor(R() * 4)].map(v => v * k);
          box(g, px, y0 - 0.3, pz, L / m + (u === m - 1 ? 0.45 : 0.02), gH(px, pz) - y0 + 0.3 + ht, 0.5, h, col, col.map(v => v * 1.1), true); } }
      const r0 = API.ROCK_SMOOTH; API.ROCK_SMOOTH = false;
      for (let k = 0; k < 5; k++) { const t = R() * 6.28, d = q.r * (0.3 + R() * 0.5), px = q.cx + Math.cos(t) * d, pz = q.cz + Math.sin(t) * d; rock(g, px, gH(px, pz) + 0.08, pz, 0.28 + R() * 0.2, 0.2, 0.24 + R() * 0.14, R() * 6.28, STONE[k % 4], R, 0.25); }
      API.ROCK_SMOOTH = r0; st.ruins++;
    }
    {   // the bunker: a flat concrete box, a dark slit towards the bay, a thicker roof
      const [x, z, L, W, a, H] = BUNKER, c = Math.cos(a), s = Math.sin(a), g = scen.get(x, z); let lo = 1e9, hi = -1e9;
      for (const u of [-L / 2, 0, L / 2]) for (const v of [-W / 2, 0, W / 2]) { const y = gH(x + c * u - s * v, z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const top = Math.max(lo + H, hi + 1.1); box(g, x, lo - 0.4, z, L, top - lo + 0.4, W, a, CONC_D, CONC, true); box(g, x, top, z, L + 0.5, 0.35, W + 0.5, a, CONC, CONC_T);
      box(g, x - c * (L / 2 - 0.02), top - 0.75, z - s * (L / 2 - 0.02), 0.1, 0.42, W - 1.4, a, IRON_D); st.bunker = 1;
    }
    return st;
  }
  API.chapmanRoadside = { pre, lay, places: () => P };
})();
