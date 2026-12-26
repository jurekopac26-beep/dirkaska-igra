/* Medeu, Kazakhstan: what else OpenStreetMap has along the road (the package "čim bolj kot v resnici", 21. 12. 2026), for the look only,
   nothing to hit: the street lamps of the lit stretches (lit=yes; the lamps themselves are not mapped: one about every 40 m is ours), the
   walls beside the road behind the dam and the concrete retaining walls by the finish, the mapped guard rails where the builder has none of its
   own, the fences, the fountain on its ring of paving, the paved square by the start, the two escape lanes before the finish, the rows
   of trees and the rock faces. The mapped lines are © OpenStreetMap contributors, ODbL (docs/zasluge/medeu.md); no height is mapped on
   any of them: the heights below are ours. The course's data, the road, its barriers and the physics stay as they are.

   The road's room in the game is wider than the real verge (its barrier stands ~5 m past the asphalt), so what the map has closer than that is
   set back to just past the barrier, at the same place along the road. All of it goes into the scenery's own chunks (scen): no draw calls
   of its own. Loaded after js/world-medeu-obcestje.js, whose hooks it wraps. */
(() => { 'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api, { TAU, cyl, ico, ouRod, caGround, clamp, rpHash, vrNear } = API, LK = API.PL_LOOK.medeu; if (!LK) return;
  let T, LAMP = [], ROW = [], FACE = [], FOUNT = null, HOUSES = [];
  API.sync.push(() => { ({ T } = API); LAMP = []; ROW = []; FACE = []; FOUNT = null; HOUSES = []; });   // (the last build's places freed at the next build)

  /* ---- the data (game metres, x east, z south; s: metres along the course from its first point) ---- */
  const LIT = [[0, 2868], [3584, 5191]];                 // the stretches with lit=yes, metres after the start line (behind the dam there is none)
  const STEP = 40, SIDE = 1;                             // the lamps' spacing and side: ours
  // [from s, to s (after the start line), side (1 right), height, thickness]: the ways 1524302609 (barrier=yes) and 1524302610 (barrier=wall)
  const BYROAD = [[2944, 3332, -1, 0.8, 0.3], [3058, 3306, 1, 1.2, 0.35]];
  // the retaining walls: [height over the ground, the line]: 1379300569, 1379300572, 1379300573, 1340540634
  const WALLS = [
    [1.2, [1102.9, 2321.2, 1137.2, 2317.9]],
    [1.6, [1101.7, 2339.9, 1150.2, 2337.0, 1160.0, 2337.2, 1167.4, 2340.1, 1172.8, 2346.3]],
    [1.6, [1217.6, 2363.8, 1190.9, 2361.1, 1170.3, 2358.8, 1157.0, 2359.5, 1144.5, 2361.4, 1134.8, 2364.9, 1114.1, 2373.0]],
    [1.4, [-578.3, 194.0, -578.2, 189.6, -571.4, 185.7, -570.3, 178.1, -562.9, 178.4, -564.5, 193.3, -566.7, 192.9, -570.9, 193.0, -578.3, 194.0]]];
  // the guard rails of the map where the builder has none (its own stand along 1340540820, s 826-836, and the rest of 1448570121):
  // [from s, to s, side]: 1448570113, 1448570122, 1448570121
  const RAILS = [[2074, 2098, -1], [2100, 2180, -1], [2188, 2232, -1], [2392, 2424, -1]];
  // the fences 1317810290, 1421544116
  const FENCES = [
    [-122.9, 10.1, -150.5, 6.6, -198.7, -21.1, -200.9, -44.2, -195.1, -45.9, -178.4, -47.8, -169.1, -48.9, -151.8, -47.9, -122.6, -41.2, -112.1, -39.8],
    [539.6, 2019.9, 542.3, 2022.8, 547.8, 2024.6, 554.4, 2026.7]];
  // 1317807541: the middle and the radius (mapped: 83.7, 129.6 and 5.4 m; there it would reach over the game's barrier, so it is smaller and set
  // back within its ring of paving: just past the road's room)
  const FOUNTAIN = [83.7, 129.6, 3.4];
  const SQUARE = [15.6, -10.4, 17.2, -14.9, 24.9, -34.2, 18.0, -43.8, 12.9, -42.5, 15.6, -37.1, -2.7, -21.8, -2.6, -19.0, 2.2, -16.8, 6.5, -14.7];   // 1504085563
  // the escape lanes (highway=escape, asphalt) 1379300575 and 1379300578, from the road out: [width, the line]
  const ESCAPE = [[4.5, [1089.3, 2345.7, 1079.8, 2324.8, 1059.8, 2290.1]], [4.5, [1187.2, 2459.2, 1198.8, 2495.9, 1207.8, 2521.0, 1209.5, 2530.6]]];
  // the rows of trees 1279246590-92, 1317810303 (no species mapped) and two single trees
  const TREES = [[252.4, 1042.7, 326.1, 1040.1], [336.6, 1040.3, 371.7, 1038.8], [431.1, 1038.5, 383.1, 1038.6], [-176.7, -123.0, -188.9, -136.9, -336.1, -211.3]];
  const LONE = [[-166.9, -62.6], [-145.2, -48.8]];
  // the rock faces (natural=cliff) 1326228626, 1326228270, 1326228269
  const CLIFFS = [
    [-172.7, 402.5, -174.0, 392.2, -177.3, 383.7, -177.1, 372.1, -181.2, 360.4, -178.7, 352.3, -180.2, 343.6, -185.8, 336.7, -198.2, 333.0, -212.7, 325.5, -225.8, 317.6, -244.6, 314.7,
      -260.2, 313.0, -275.9, 308.6, -286.9, 305.9, -298.5, 309.5, -307.8, 304.7, -313.8, 296.4, -325.2, 295.3, -334.6, 297.6, -339.8, 303.8],
    [103.1, 810.3, 104.8, 798.4, 106.8, 776.0, 100.0, 742.9, 96.3, 723.7, 96.3, 701.8, 94.0, 688.0, 91.8, 674.7, 83.0, 657.1, 68.8, 630.2, 65.1, 618.6, 45.1, 591.7, 23.3, 545.0, 3.7, 510.1,
      -5.1, 501.3, -18.4, 497.5, -31.3, 506.3, -47.1, 511.1, -70.5, 490.6],
    [200.9, 834.7, 196.1, 828.0, 202.3, 812.6, 209.4, 797.3, 204.1, 788.8, 196.1, 777.0, 192.9, 758.2, 173.4, 747.0, 169.9, 725.5, 168.4, 704.9, 161.0, 694.0, 144.5, 681.7, 127.3, 675.8,
      118.3, 665.9, 117.9, 655.2]];

  const CONC = [0.6, 0.59, 0.56], CONC_T = [0.68, 0.67, 0.64], STEEL = [0.62, 0.64, 0.66], PAVE = [0.62, 0.6, 0.56], ASPH = [0.3, 0.3, 0.31], WATER = [0.3, 0.47, 0.53];
  const ROCK = [[0.5, 0.47, 0.45], [0.56, 0.52, 0.49], [0.45, 0.44, 0.42], [0.6, 0.55, 0.52]], LEAF = [[0.21, 0.31, 0.13], [0.25, 0.34, 0.15], [0.19, 0.29, 0.13]], BARK = [0.36, 0.31, 0.26];
  const OUT = 1.95, SIGN_LINE = 1.6;                     // (past the barrier: where things may stand; no exclusion reaches the signs' line)

  /* ---- where a point is by the road ---- */
  const bar = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const near = (x, z) => { const n = vrNear(x, z); if (n.i < 0) return null; const i = n.i; return { i, lat: n.lat, sd: n.lat >= 0 ? 1 : -1, s: i * T.ds + (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i] }; };
  const past = (x, z) => { const n = near(x, z); return n ? Math.abs(n.lat) - bar(n.i, n.sd) : 99; };   // (metres past the barrier's line of the nearest road)
  const at = (s, o) => { const f0 = s / T.ds, i = clamp(Math.floor(f0), 0, T.N - 2), f = f0 - i, L = (a) => a[i] + (a[i + 1] - a[i]) * f; return [L(T.px) + L(T.nx) * o, L(T.pz) + L(T.nz) * o, L(T.hy)]; };
  const byBar = (s, sd, extra) => { const i = clamp(Math.round(s / T.ds), 0, T.N - 1); return at(s, sd * (bar(i, sd) + extra)); };
  const inBld = (b, x, z, m) => { const c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c + dz * s) < (b.L || 0) / 2 + m && Math.abs(-dx * s + dz * c) < (b.W || 0) / 2 + m; };
  // a line of the map (x0,z0,x1,z1...) as points no more than d apart
  const walk = (Q, d) => { const R = [[Q[0], Q[1]]]; for (let j = 2; j < Q.length; j += 2) { const ax = Q[j - 2], az = Q[j - 1], n = Math.max(1, Math.ceil(Math.hypot(Q[j] - ax, Q[j + 1] - az) / d)); for (let k = 1; k <= n; k++) R.push([ax + (Q[j] - ax) * k / n, az + (Q[j + 1] - az) * k / n]); } return R; };
  // the distance to a line of the map
  const dLine = (Q, x, z) => { let m = 1e9; for (let j = 2; j < Q.length; j += 2) { const ax = Q[j - 2], az = Q[j - 1], dx = Q[j] - ax, dz = Q[j + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); m = Math.min(m, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return m; };

  /* ---- before the terrain: the places, and the builder's trees, plants and rocks kept off them ---- */
  const basePre = LK.pre;
  LK.pre = function (o) {
    const taken = [], rec = (x, z, r) => { taken.push([x, z, r]); return o.exclPush(x, z, r); };
    const r = basePre ? basePre.call(this, Object.assign({}, o, { exclPush: rec })) : undefined; if (!T) return r;
    const pads = (o.P && o.P.pads) || [], blds = o.blds || [], own = (T.def.bld || []).map((b) => ({ x: b[0], z: b[1], L: b[2], W: b[3], ang: b[4] }));
    HOUSES = blds.concat(own);
    const roads = (T.def.stranske || []).map((q) => [q[3] || 5, q[q.length - 1]]).filter((q) => Array.isArray(q[1]) && q[1].length >= 4);   // (side roads in the course's data, should it have them)
    const keep = (x, z, rr) => { for (; rr >= 0.45; rr *= 0.8) { let ok = true; for (let k = 0; k < 8 && ok; k++) if (past(x + Math.cos(k * TAU / 8) * rr, z + Math.sin(k * TAU / 8) * rr) < SIGN_LINE) ok = false; if (ok) { const e = o.exclPush(x, z, rr); if (e) e.mr = 1; return true; } } return false; };
    const free = (x, z, m) => past(x, z) >= OUT - 0.1 && !pads.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + m) && !blds.some((b) => inBld(b, x, z, m)) && !own.some((b) => inBld(b, x, z, m)) &&
      !taken.some((q) => Math.hypot(x - q[0], z - q[1]) < q[2] + m) && !roads.some((q) => dLine(q[1], x, z) < q[0] / 2 + 0.8 + m) && !ESCAPE.some((q) => dLine(q[1], x, z) < q[0] / 2 + 0.8 + m);

    // the lamps: at each step of a lit stretch the first free place of a few about it, on their own side of the road, else across it
    LAMP = []; for (const [a, b] of LIT) for (let s = a + STEP / 2; s < b; s += STEP) {
      let hit = null; for (const sd of [SIDE, -SIDE]) { for (const ds of [0, 3, -3, 6, -6, 9, -9]) { const S = T.startS + s + ds; if (Math.abs(S - T.startS) < 14 || Math.abs(S - T.finishS) < 14) continue;
        const [x, z] = byBar(S, sd, 2.0); if (free(x, z, 0.4)) { hit = { x, z, s: S, sd }; break; } } if (hit) break; }
      if (hit && !LAMP.some((q) => Math.hypot(q.x - hit.x, q.z - hit.z) < 18)) { LAMP.push(hit); keep(hit.x, hit.z, 1.2); } }

    // the trees of the rows, ~6 m apart; one within the road's room set back past the barrier
    ROW = []; const tree = (x, z) => { const n = near(x, z); if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 2.6) [x, z] = byBar(n.s, n.sd, 2.6);
      if (!free(x, z, 0.6) || LAMP.some((q) => Math.hypot(q.x - x, q.z - z) < 4.5) || ROW.some((q) => Math.hypot(q[0] - x, q[1] - z) < 4)) return; ROW.push([x, z]); keep(x, z, 1.8); };
    for (const Q of TREES) for (const [x, z] of walk(Q, 6)) tree(x, z); for (const [x, z] of LONE) tree(x, z);

    FOUNT = null; { let [x, z, R] = FOUNTAIN; const n = near(x, z), d = R + OUT + 0.05 - past(x, z); if (n && d > 0 && d < 5) { x += T.nx[n.i] * n.sd * d; z += T.nz[n.i] * n.sd * d; } if (past(x, z) >= R + OUT - 0.2) { FOUNT = [x, z, R]; keep(x, z, R + 0.6); } }
    FACE = CLIFFS.map((Q) => walk(Q, 4)); for (const Q of FACE) for (const [x, z] of Q) keep(x, z, 3);
    for (const [, Q] of WALLS) for (const [x, z] of walk(Q, 2.5)) keep(x, z, 1.2);
    for (const Q of FENCES) for (const [x, z] of walk(Q, 2.5)) keep(x, z, 1);
    for (const [a, b, sd] of BYROAD) for (let s = a; s <= b; s += 2.5) { const p = byBar(T.startS + s, sd, 2.1); keep(p[0], p[1], 1); }
    for (const [W, Q] of ESCAPE) for (const [x, z] of walk(Q, 3)) keep(x, z, W / 2 + 0.8);
    { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let j = 0; j < SQUARE.length; j += 2) { x0 = Math.min(x0, SQUARE[j]); x1 = Math.max(x1, SQUARE[j]); z0 = Math.min(z0, SQUARE[j + 1]); z1 = Math.max(z1, SQUARE[j + 1]); }
      for (let x = x0; x <= x1; x += 3) for (let z = z0; z <= z1; z += 3) if (inPoly(SQUARE, x, z)) keep(x, z, 2.2); }
    return r;
  };
  const inPoly = (Q, x, z) => { let c = false; for (let j = 0, k = Q.length - 2; j < Q.length; k = j, j += 2) if ((Q[j + 1] > z) !== (Q[k + 1] > z) && x < (Q[k] - Q[j]) * (z - Q[j + 1]) / (Q[k + 1] - Q[j + 1]) + Q[j]) c = !c; return c; };

  /* ---- after the terrain: the drawing ---- */
  /* ---- the ground (25. 12.): mountain grass and grit instead of one grey grit over everything ---- */
  // One own picture, 10 m of ground: r = tussocks of grass seen from above, g = gravel and stones, b = soft blotches (all with the mean 0.5). The terrain and the verges
  // take it in the same way, so that they meet without a seam: how much grass there is comes from the vertex colour (grit and rock are nearly grey, grass is not) and
  // is broken up by the blotches, so that the grass ends in tufts and tongues; the sun lights the tussocks' and the stones' near side. Rock faces and snow stay as they were.
  function tlaTex() {
    const S = 512, R = API.rng(8841), cv = () => { const c = document.createElement('canvas'); c.width = c.height = S; return c; }, grey = (v, a) => 'rgba(' + v + ',' + v + ',' + v + ',' + a + ')';
    const wrap = (c, x, y, r, f) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const X = x + i * S, Y = y + j * S; if (X < -r || Y < -r || X > S + r || Y > S + r) continue; c.save(); c.translate(X, Y); f(c); c.restore(); } };
    const a = cv().getContext('2d'), b = cv().getContext('2d'); a.fillStyle = b.fillStyle = grey(118, 1); a.fillRect(0, 0, S, S); b.fillRect(0, 0, S, S); a.lineCap = 'round';
    const blade = (c, ang, l, bend, v, w) => { const x = Math.cos(ang) * l, y = Math.sin(ang) * l; c.strokeStyle = grey(v, 0.8); c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(x * 0.5 - y * bend, y * 0.5 + x * bend, x, y); c.stroke(); };
    for (let k = 0; k < 5200; k++) { const an = R() * 6.283, l = 5 + R() * 9, v = 70 + R() * 105 | 0; wrap(a, R() * S, R() * S, 16, (c) => blade(c, an, l, 0.2, v, 1.6)); }   // the turf between them
    for (let k = 0; k < 620; k++) { const q = R(), r = 7 + 14 * q * q, x = R() * S, y = R() * S, lum = 150 + R() * 75, n = 12 + r * 0.7 | 0, B = []; for (let j = 0; j < n; j++) B.push([R() * 6.283, r * (0.55 + 0.5 * R()), (R() - 0.5) * 0.7, lum * (0.72 + 0.42 * R()) | 0, 1.4 + R() * 1.4]);
      wrap(a, x, y, r * 1.7, (c) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, r * 1.35); g.addColorStop(0, grey(28, 0.75)); g.addColorStop(0.7, grey(34, 0.42)); g.addColorStop(1, grey(40, 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r * 1.35, 0, 6.283); c.fill();
        for (const [an, l, bd, v, w] of B) blade(c, an, l, bd, Math.min(250, v), w); }); }
    for (let k = 0; k < 15000; k++) { const q = R(), r = 0.7 + 1.5 * q * q, x = R() * S, y = R() * S, v = 88 + R() * 82 | 0; b.fillStyle = grey(52, 0.4); b.fillRect(x - r * 0.7, y - r * 0.7, r * 2.2, r * 2.2); b.fillStyle = grey(v, 0.95); b.fillRect(x - r, y - r, r * 2, r * 1.7); }   // the grit
    for (let k = 0; k < 420; k++) { const q = R(), r = 2 + 6.5 * q ** 4, x = R() * S, y = R() * S, v = 112 + R() * 62 | 0, el = 0.62 + 0.38 * R(), rot = R() * 3.14, V = []; for (let j = 0; j < 8; j++) { const an = j / 8 * 6.283, d = r * (0.82 + 0.22 * R()); V.push([Math.cos(an) * d, Math.sin(an) * d * el]); }   // the stones in it
      const poly = (c) => { c.beginPath(); V.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
      wrap(b, x, y, r * 1.6, (c) => { c.rotate(rot); c.save(); c.scale(1.22, 1.22); c.fillStyle = grey(45, 0.4); poly(c); c.fill(); c.restore(); c.fillStyle = grey(v, 1); poly(c); c.fill(); c.scale(0.6, 0.6); c.fillStyle = grey(v + 16, 0.6); poly(c); c.fill(); }); }
    const da = a.getImageData(0, 0, S, S).data, db = b.getImageData(0, 0, S, S).data, G = 64, N = new Float32Array(G * G), lat = (n) => { const L = new Float32Array(n * n); for (let i = 0; i < n * n; i++) L[i] = R(); return (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f *= f * (3 - 2 * f); g *= g * (3 - 2 * g); const q = (p, r) => L[((r % n + n) % n) * n + (p % n + n) % n]; return (q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g; }; };
    const n1 = lat(3), n2 = lat(7), n3 = lat(16); for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) N[j * G + i] = n1(i / G, j / G) * 0.45 + n2(i / G, j / G) * 0.35 + n3(i / G, j / G) * 0.2;
    const stat = (at, n) => { let m = 0, q = 0; for (let k = 0; k < n; k++) m += at(k); m /= n; for (let k = 0; k < n; k++) q += (at(k) - m) ** 2; return [m, Math.sqrt(q / n) || 1]; }, sa = stat((k) => da[k * 4], S * S), sb = stat((k) => db[k * 4], S * S), sn = stat((k) => N[k], G * G);
    const out = cv(), x = out.getContext('2d'), im = x.createImageData(S, S), d = im.data, u8 = (v) => Math.max(0, Math.min(255, v * 255)), bil = (px, py) => { const u = px / S * G, v = py / S * G, i = u | 0, j = v | 0, f = u - i, g = v - j, i1 = (i + 1) % G, j1 = (j + 1) % G; return (N[j * G + i] * (1 - f) + N[j * G + i1] * f) * (1 - g) + (N[j1 * G + i] * (1 - f) + N[j1 * G + i1] * f) * g; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = (j * S + i) * 4; d[k] = u8(0.5 + (da[k] - sa[0]) / sa[1] * 0.17); d[k + 1] = u8(0.5 + (db[k] - sb[0]) / sb[1] * 0.13); d[k + 2] = u8(0.5 + (bil(i, j) - sn[0]) / sn[1] * 0.2); d[k + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(out); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const meanR = (t) => { try { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'); x.drawImage(t.image, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let m = 0; for (let k = 0; k < d.length; k += 4) m += d[k]; return m / 1024 / 255; } catch (e) { return 0.75; } };
  const TLA_GLSL = (mean) => ['#include <color_fragment>', '#ifdef USE_COLOR', '{',
    'float mdL = max( vColor.r + vColor.g, 1e-3 ), mdK = ( 1.0 - smoothstep( 0.3, 0.8, pkSt ) ) * ( 1.0 - pkSc ) * ( 1.0 - pkW );',
    'if ( mdK > 0.01 ) {',
    '  vec4 mdA = texture2D( mdTla, vUv ), mdB = texture2D( mdTla, mat2( 0.79, 0.61, -0.61, 0.79 ) * vUv * 0.31 + vec2( 0.17, 0.63 ) );',
    '  float mdC = texture2D( mdTla, mat2( 0.34, -0.94, 0.94, 0.34 ) * vUv * 0.083 + vec2( 0.4, 0.1 ) ).b, mdN = mdA.b * 0.3 + mdB.b * 0.4 + mdC * 0.3;',
    '  float mdG = smoothstep( 0.1, 0.4, 1.0 - 2.0 * vColor.b / mdL ), mdH = smoothstep( -0.12, 0.12, mdG - 0.12 - 0.72 * mdN + ( mdA.r - 0.5 ) * 0.5 );',   // the share of grass, and the same as patches with a ragged edge
    '  vec3 mdV = max( vColor + ( mdH - mdG ) * vec3( -0.11, -0.05, -0.4 ) * mdL * 0.5, vec3( 0.03 ) );',
    '  float mdQ = mix( 1.0 + ( mdA.g - 0.5 ) * 0.95 + ( mdB.g - 0.5 ) * 0.5, 1.0 + ( mdA.r - 0.5 ) * 1.05 + ( mdB.r - 0.5 ) * 0.6, mdH );',
    '  mdV *= mix( vec3( 1.0 + ( mdB.b - 0.5 ) * 0.25 ), vec3( 1.0 ) + ( mdB.b * 0.5 + mdC * 0.5 - 0.5 ) * vec3( 0.62, 0.34, 0.2 ) + ( mdA.b - 0.5 ) * 0.22, mdH ) * mdQ;',   // straw and green by turns
    '  diffuseColor.rgb = mix( diffuseColor.rgb, diffuse * ' + mean + ' * mdV, mdK );',
    '  #if NUM_DIR_LIGHTS > 0',
    '    vec3 mdS = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 mdO = vec2( mdS.x, -mdS.z ); float mdM = length( mdO ); vec2 mdE = mdA.rg - texture2D( mdTla, vUv + mdO / max( mdM, 1e-3 ) * 0.008 ).rg;',
    '    pkE = mix( pkE, mix( mdE.y, mdE.x, mdH ) * 0.9 * min( mdM / max( mdS.y, 0.2 ), 2.5 ), mdK );',
    '  #endif',
    '} }', '#endif'].join('\n');
  const DIR = 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();';
  function tla({ root, tMat, out }) {
    const t = tlaTex(), mean = meanR(tMat.map).toFixed(3), u = (sh) => { sh.uniforms.mdTla = { value: t }; }, had = tMat.onBeforeCompile, G = TLA_GLSL(mean); (out.ownTex = out.ownTex || []).push(t);
    tMat.onBeforeCompile = function (sh, r) { had.call(this, sh, r); u(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mdTla;').replace('#include <color_fragment>', G); };
    tMat.customProgramCacheKey = () => 'medeuTla1'; tMat.needsUpdate = true;
    const grit = API.vrGritTex(), done = new Set(); root.traverse((m) => { const q = m.isMesh && m.material; if (!q || Array.isArray(q) || q.map !== grit || q.transparent || !q.vertexColors || !q.isMeshLambertMaterial || done.has(q)) return; done.add(q);
      q.onBeforeCompile = (sh) => { u(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D mdTla;')
        .replace('#include <map_fragment>', 'float pkE = 0.0, pkSt = 0.0, pkSc = 0.0, pkW = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) );\ndiffuseColor.rgb *= ' + mean + ';').replace('#include <color_fragment>', G).replace(DIR, DIR.replace('getShadowMask()', 'getShadowMask() * clamp( 1.0 + pkE, 0.4, 1.7 )')); };
      q.customProgramCacheKey = () => 'medeuTla1R'; q.needsUpdate = true; });
    return done.size;
  }

  // The ground's own colours by the road (LOOK.gcol, over the shared ones): the satellite's 10 m pixels are half asphalt there, so its share gives way to late-summer grass
  // (green, straw and lush by turns), the forest's floor under trees and bare earth on the steep. On the verge grit lies along the asphalt and gives way to the grass
  // before the barrier, somewhere sooner and somewhere (where cars stop) later; behind the barrier the slope goes on in the same colour. Rock, scree and snow stay.
  const GC = { grass: [0.44, 0.465, 0.245], straw: [0.59, 0.515, 0.34], lush: [0.335, 0.425, 0.205], floor: [0.37, 0.36, 0.22], litter: [0.45, 0.355, 0.25], soil: [0.51, 0.435, 0.345], grit: [0.57, 0.535, 0.435] };
  const ss = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, to = (C, q, k) => { C[0] += (q[0] - C[0]) * k; C[1] += (q[1] - C[1]) * k; C[2] += (q[2] - C[2]) * k; }, GQ = [0, 0, 0];
  LK.verge = [0.56, 0.55, 0.5, 0];
  LK.gcol = (x, z, A, C, dd) => {
    const P = API.VR, lc = API.vrLC(x, z); if (Math.min(C[0], C[1], C[2]) > 0.7) return;
    const n2 = P.n2(x, z), n4 = P.n4(x, z), n6 = P.n6(x, z), own = lc === 4 || lc === 5 || lc === 7 ? 0.25 : lc === 3 ? 0.45 : 0.78 - 0.4 * ss(20, 160, dd);
    if (lc === 1) { GQ[0] = GC.floor[0]; GQ[1] = GC.floor[1]; GQ[2] = GC.floor[2]; to(GQ, GC.litter, 0.6 * ss(0.5, 0.8, n4)); to(GQ, GC.lush, 0.5 * ss(0.5, 0.75, n2)); }
    else { GQ[0] = GC.grass[0]; GQ[1] = GC.grass[1]; GQ[2] = GC.grass[2]; to(GQ, GC.straw, 0.85 * ss(0.42, 0.75, n2 * 0.6 + n4 * 0.4)); to(GQ, GC.lush, 0.8 * ss(0.5, 0.78, P.c5(x, z) * 0.6 + P.c2(x, z) * 0.4)); }
    to(GQ, GC.soil, 0.55 * ss(0.62, 0.85, n6 * 0.6 + n4 * 0.4)); to(C, GQ, own);
    if (dd < 4) { const q = API.vrNear(x, z), e = q.i < 0 ? 9 : q.d - T.w; to(C, GC.grit, dd > 0 ? 0.35 * (1 - dd / 4) * ss(0.4, 0.8, n2) : e < 1 ? 1 : 0.12 + 0.6 * ss(0.5, 0.85, n2 * 0.65 + n4 * 0.35)); }
  };

  const baseX = LK.extra;
  const onLane = (x, z, m) => ESCAPE.some((q) => dLine(q[1], x, z) < q[0] / 2 + m) || !!(LK.medeuOnWay && LK.medeuOnWay(x, z, m));
  LK.medeuOnLane = () => true;   // (out here, not in the hook below: asked by js/world-chase-bt35.js, whose loose roadside patches stay off this road; kept free of the built world)
  LK.extra = function (o) { const r = baseX ? baseX.call(this, o) : undefined; if (!T) return r; o.out.medeuResnica = lay(o);
    o.out.medeuResnica.tla = tla(o); o.excluded = () => true; return r; };   // (the shared roadside patches and tufts, js/world-chase-bt20.js, -bt35.js, -bt80.js, stay off this road: its verges are drawn below, »Medeu, resnični kraj« 25. 12.)

  function lay({ scen, out, P, excl, CR }) {
    const st = { lamps: 0, low: 0, walls: 0, byroad: 0, rails: 0, fence: 0, fountain: 0, square: 0, escape: 0, trees: 0, faces: 0, verts: 0 }, count = () => { let v = 0; for (const g of scen.map.values()) v += g.P.length / 3; return v; }, v0 = count();
    const PF = out.propFloor, others = (excl || []).filter((e) => !e.mr), G = (x, z) => scen.get(x, z), pads = (P && P.pads) || [];
    const taken = (x, z, m) => others.some((e) => Math.hypot(x - e.x, z - e.z) < e.r + m), inPad = (x, z) => pads.some((p) => Math.hypot(x - p.x, z - p.z) < p.r - 0.5);

    // a wall on the ground along points [x, z]: its two faces and its top; a piece whose end is within the road's room or in something else's place left out
    const wall = (Q, h, th, col, top) => { let n = 0; for (let j = 0; j + 1 < Q.length; j++) { const [ax, az] = Q[j], [bx, bz] = Q[j + 1], L = Math.hypot(bx - ax, bz - az); if (L < 0.2 || L > 7) continue;
      if (past(ax, az) < OUT - 0.1 || past(bx, bz) < OUT - 0.1 || taken((ax + bx) / 2, (az + bz) / 2, 0.2)) continue;
      const nx = -(bz - az) / L * th / 2, nz = (bx - ax) / L * th / 2, ga = caGround(ax, az), gb = caGround(bx, bz), g = G((ax + bx) / 2, (az + bz) / 2), mid = [(ax + bx) / 2, (ga + gb) / 2, (az + bz) / 2];
      const V = (x, y, z, s) => [x + nx * s, y, z + nz * s], a0 = ga - 0.8, b0 = gb - 0.8, a1 = ga + h, b1 = gb + h;
      for (const s of [-1, 1]) g.quadO(V(ax, a0, az, s), V(bx, b0, bz, s), V(bx, b1, bz, s), V(ax, a1, az, s), col, mid);
      g.quadO(V(ax, a1, az, -1), V(bx, b1, bz, -1), V(bx, b1, bz, 1), V(ax, a1, az, 1), top, mid);
      for (const [x, z, y0, y1] of [[ax, az, a0, a1], [bx, bz, b0, b1]]) g.quadO(V(x, y0, z, -1), V(x, y0, z, 1), V(x, y1, z, 1), V(x, y1, z, -1), col, mid);
      n += L; } return n; };

    for (const q of LAMP) { const y = caGround(q.x, q.z), i = clamp(Math.round(q.s / T.ds), 0, T.N - 1), d = T.hy[i] - y; if (Math.abs(d) > 4 || taken(q.x, q.z, 0.3)) { st.low++; continue; }   // (none on a bank far below or above the road)
      World.cesta.svetilka(G(q.x, q.z), q.x, y, q.z, Math.atan2(-q.sd * T.nz[i], -q.sd * T.nx[i]), 8.2 + Math.max(0, d)); CR.avoid(q.x, q.z, 0.7); st.lamps++; }

    for (const [a, b, sd, h, th] of BYROAD) { const Q = []; for (let s = a; s <= b; s += 4) { const p = byBar(T.startS + s, sd, 2.1); Q.push([p[0], p[1]]); } st.byroad += wall(Q, h, th, CONC, CONC_T); }
    for (const [h, Q] of WALLS) st.walls += wall(walk(Q, 3), h, 0.4, CONC, CONC_T);

    // the guard rails: a post every 4 m and the beam between them (two bands, as the wave of a real one); the mapped rail runs between this road and the
    // old one, and the game's wider verge pushes it out onto the old road: no post on a way's surface
    const onWay = LK.medeuOnWay || (() => false);
    for (const [a, b, sd] of RAILS) { let A = null; for (let s = a; s <= b; s += 4) { const p = byBar(T.startS + s, sd, 2.0), B = past(p[0], p[1]) >= OUT - 0.1 && !taken(p[0], p[1], 0.2) && !onWay(p[0], p[1], 0.3) ? [p[0], caGround(p[0], p[1]), p[1]] : null;
      if (B) { cyl(G(B[0], B[2]), B[0], B[1] - 0.3, B[2], 0.06, 1.0, 4, STEEL); if (A) { for (const y of [0.5, 0.66]) ouRod(G(B[0], B[2]), [A[0], A[1] + y, A[2]], [B[0], B[1] + y, B[2]], 0.075, STEEL, 4); st.rails += 4; } } A = B; } }

    // the fences: posts and three rails
    for (const F of FENCES) { let A = null; for (const [x, z] of walk(F, 3)) { const B = past(x, z) >= OUT && !taken(x, z, 0) ? [x, caGround(x, z), z] : null;
      if (B) { cyl(G(x, z), x, B[1] - 0.3, z, 0.045, 1.9, 4, STEEL); if (A) { for (const y of [0.25, 0.85, 1.5]) ouRod(G(x, z), [A[0], A[1] + y, A[2]], [x, B[1] + y, z], 0.03, STEEL, 3); st.fence += Math.hypot(x - A[0], z - A[2]); } } A = B; } }

    // the fountain: a round basin, its wall 0.5 m over the highest ground about it, the water still
    if (FOUNT) { const [fx, fz, R] = FOUNT, n = 20, g = G(fx, fz), P0 = (r, k, y) => [fx + Math.cos(k * TAU / n) * r, y, fz + Math.sin(k * TAU / n) * r]; let hi = caGround(fx, fz), lo = hi;
      for (let k = 0; k < n; k++) { const p = P0(R, k, 0), y = caGround(p[0], p[2]); hi = Math.max(hi, y); lo = Math.min(lo, y); } const y1 = hi + 0.5, yw = hi + 0.32, c = [fx, hi, fz];
      for (let k = 0; k < n; k++) { const mid = P0(R - 0.2, k + 0.5, y1 - 0.4); g.quadO(P0(R, k, lo - 0.4), P0(R, k + 1, lo - 0.4), P0(R, k + 1, y1), P0(R, k, y1), CONC, mid); g.quadO(P0(R - 0.4, k, yw), P0(R - 0.4, k + 1, yw), P0(R - 0.4, k + 1, y1), P0(R - 0.4, k, y1), CONC, mid);
        g.quadUp(P0(R - 0.4, k, y1), P0(R, k, y1), P0(R, k + 1, y1), P0(R - 0.4, k + 1, y1), [CONC_T, CONC_T, CONC_T, CONC_T]); g.triUp([fx, yw, fz], P0(R - 0.4, k, yw), P0(R - 0.4, k + 1, yw), [WATER, WATER, WATER]); }
      cyl(g, fx, hi - 0.2, fz, 0.55, 0.95, 10, CONC, CONC_T); CR.avoid(fx, fz, R + 0.5); st.fountain = 1; }

    // the square's paving: its outline in triangles, each split three times, on the ground
    { const V = []; for (let j = 0; j < SQUARE.length; j += 2) V.push(new THREE.Vector2(SQUARE[j], SQUARE[j + 1])); const F = THREE.ShapeUtils.triangulateShape(V, []);
      const M = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], split = (a, b, c, d) => { if (d) { const p = M(a, b), q = M(b, c), r = M(c, a); split(a, p, r, d - 1); split(p, b, q, d - 1); split(r, q, c, d - 1); split(p, q, r, d - 1); return; }
        const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; if ([a, b, c].every((p) => past(p[0], p[1]) < OUT) || HOUSES.some((q) => inBld(q, m[0], m[1], 0.1))) return; const w = 0.95 + 0.08 * rpHash(Math.floor(m[0]), Math.floor(m[1])), col = PAVE.map((v) => v * w), Y = (p) => { const n = near(p[0], p[1]), d = n ? OUT - past(p[0], p[1]) : 0, q = d > 0 ? [p[0] + T.nx[n.i] * n.sd * d, p[1] + T.nz[n.i] * n.sd * d] : p; return [q[0], caGround(q[0], q[1]) + 0.05, q[1]]; };   // (a corner within the road's room set back to its edge)
        G(m[0], m[1]).triUp(Y(a), Y(b), Y(c), [col, col, col]); st.square++; };
      for (const f of F) split([V[f[0]].x, V[f[0]].y], [V[f[1]].x, V[f[1]].y], [V[f[2]].x, V[f[2]].y], 3); }

    // the escape lanes: a ribbon of asphalt six cells wide, over the verge at its own height and in under the road's edge (world-medeu-obcestje.js's
    // rule, without the culvert); its rows 0.5 m apart within the road's room (the verge's ditch has folds that narrow), 1.5 m past it
    const yAt = (x, z) => { const g = caGround(x, z), n = near(x, z); if (!n) return [g + 0.07, 0]; const a = Math.abs(n.lat), w = T.wAt ? T.wAt(n.i) : T.w, ry = at(n.s, 0)[2]; if (a > bar(n.i, n.sd) + 1.9) return [g + 0.07, 0];
      if (a <= w - 0.3) return [ry - 0.06, 1]; if (a <= w) return [ry + 0.02, 0]; const f = clamp(n.s / T.ds, 0, T.N - 1), i = Math.min(T.N - 2, Math.floor(f)), v = (d) => PF({ d, i, s: -1 }, true) * (1 - f + i) + PF({ d, i: i + 1, s: -1 }, true) * (f - i); if (!PF) return [g + 0.07, 0];
      let y = v(n.lat); for (const e of [0.5, 1]) y = Math.max(y, Math.min(v(n.sd * Math.max(w, a - e)), v(n.lat + n.sd * e))); return [Math.max(g, ry + y) + 0.07, 0]; };   // (the ditch filled under the lane)
    // (the lane meets the road at a sharp angle: its cells are cut along the asphalt's edge, whole ones left a saw's teeth of the verge between them and
    // lay over the edge line; lit by one normal to a row, as the other ways: each triangle's own showed as lighter and darker pieces)
    const edge = (v) => { const n = near(v[0], v[2]); return n ? Math.abs(n.lat) - (T.wAt ? T.wAt(n.i) : T.w) : 9; };
    const cut = (Q) => { const D = Q.map(edge), O = []; if (D.every((d) => d >= 0)) return Q; for (let k = 0; k < Q.length; k++) { const n = (k + 1) % Q.length, a = Q[k], b = Q[n]; if (D[k] >= 0) O.push(a);
      if ((D[k] >= 0) !== (D[n] >= 0)) { let lo = 0, hi = 1, x = 0, z = 0; for (let t = 0; t < 14; t++) { const f = (lo + hi) / 2; x = a[0] + (b[0] - a[0]) * f; z = a[2] + (b[2] - a[2]) * f; if ((edge([x, 0, z]) >= 0) === (D[k] >= 0)) lo = f; else hi = f; } O.push([x, at(near(x, z).s, 0)[2] + 0.01, z]); } } return O; };
    for (const [W, Q0] of ESCAPE) { const M = 6, Q = walk(Q0, 0.5).filter((p, j, A) => j % 3 === 0 || j === A.length - 1 || past(p[0], p[1]) < OUT + W), R = Q.map((p, j) => { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(Q.length - 1, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, r = []; for (let m = 0; m <= M; m++) { const e = (m / M - 0.5) * W, x = p[0] - (b[1] - a[1]) / L * e, z = p[1] + (b[0] - a[0]) / L * e, y = yAt(x, z); r.push([x, y[0], z, y[1]]); } return r; }); if (LK.medeuDrape) LK.medeuDrape(R, 3); const NR = LK.medeuRowN ? LK.medeuRowN(R) : R.map(() => [0, 1, 0]);
      for (let j = 0; j + 1 < R.length; j++) for (let m = 0; m < M; m++) { const q = cut([R[j][m], R[j][m + 1], R[j + 1][m + 1], R[j + 1][m]]); if (q.length < 3) continue; const w = 0.95 + 0.08 * rpHash(j >> 4, 77), c = ASPH.map((v) => v * w); const g = G(R[j][m][0], R[j][m][2]), V = q.map((v) => v.slice(0, 3)), nv = (k) => { const v = q[k]; return R[j + 1].includes(v) ? NR[j + 1] : NR[j]; }; for (let k = 1; k + 1 < V.length; k++) g.triON(V[0], V[k], V[k + 1], nv(0), nv(k), nv(k + 1), [V[0][0], V[0][1] - 9, V[0][2]], c, c, c); st.escape++; } }

    // the rows' trees: broadleaved, a trunk and three clumps of leaves
    let jt = 0; ROW.forEach(([x, z], k) => { if (taken(x, z, 0.3)) return; const y = caGround(x, z), g = G(x, z), h = 6.5 + 2.5 * rpHash(k, 51), c = LEAF[k % 3]; cyl(g, x, y - 0.3, z, 0.17, h * 0.5, 5, BARK, null, 0.11);
      for (let m = 0; m < 3; m++) { const a = m * 2.1 + k, d = m ? 0.8 : 0; ico(g, x + Math.cos(a) * d, y + h * (0.5 + 0.17 * m), z + Math.sin(a) * d, h * (0.25 - 0.035 * m), 1.15, c.map((v) => v * (0.9 + 0.12 * m)), () => rpHash(k * 7 + m, 60 + (jt++ % 12)), 0.3); } CR.avoid(x, z, 0.8); st.trees++; });

    // the rock faces: along the mapped line a broken face up from it, then back into the slope behind; none where the ground is too flat for one
    for (const Q of FACE) { const row = Q.map(([x, z], j) => { const e = 3, gx = (caGround(x + e, z) - caGround(x - e, z)) / (2 * e), gz = (caGround(x, z + e) - caGround(x, z - e)) / (2 * e), sl = Math.hypot(gx, gz); if (sl < 0.28 || past(x, z) < 3) return null;
        const ux = gx / sl, uz = gz / sl, k = rpHash(j, Math.round(x)), rise = caGround(x + ux * 6, z + uz * 6) - caGround(x, z); if (rise < 1.4) return null; const h = clamp(rise * 0.95, 1.2, 4.2) * (0.75 + 0.35 * k), B = [x - ux * 0.5, 0, z - uz * 0.5]; B[1] = caGround(B[0], B[2]) - 0.5; const F = [x + ux * (0.5 + 0.7 * k), 0, z + uz * (0.5 + 0.7 * k)]; F[1] = caGround(x, z) + h * 0.6;
        const C = [x + ux * (1.5 + k), 0, z + uz * (1.5 + k)]; C[1] = caGround(x, z) + h; const D = [x + ux * 6.5, 0, z + uz * 6.5]; D[1] = caGround(D[0], D[2]) - 0.3; C[1] = Math.max(C[1], caGround(C[0], C[2]) + 0.4); return [B, F, C, D]; });
      for (let j = 0; j + 1 < row.length; j++) { const A = row[j], B = row[j + 1]; if (!A || !B || taken(Q[j][0], Q[j][1], 1)) continue; const g = G(A[1][0], A[1][2]), ins = [(A[3][0] + B[3][0]) / 2, Math.min(A[0][1], B[0][1]) - 1, (A[3][2] + B[3][2]) / 2];
        for (let m = 0; m < 3; m++) { const c = ROCK[(rpHash(j, m + 40) * 4) | 0], q = m === 2 ? c.map((v) => v * 1.08) : c, c2 = q.map((v) => v * 0.92); if (j & 1) { g.triO(A[m], B[m], B[m + 1], q, ins); g.triO(A[m], B[m + 1], A[m + 1], c2, ins); } else { g.triO(A[m], B[m], A[m + 1], q, ins); g.triO(B[m], B[m + 1], A[m + 1], c2, ins); } } st.faces++; } }

    st.verts = count() - v0; for (const k in st) st[k] = Math.round(st[k]); return st;
  }
})();
