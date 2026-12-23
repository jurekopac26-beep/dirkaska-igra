// WORLD — Llogara, Albanija: the wind-bent pines of the open top and the stop sign of the gravel track (docs/proge/llogara.md)
// Hooked by wrapping the look's own hooks (PL_LOOK.llogara.pre, .tree, .extra): loaded after js/world-llogara.js and js/world-realizem15-llogara.js.
//
// Drawn:
//  - the lone black pines of the open ground at the top as »flags«: the sea wind bends them, the crown grows on the lee side only
//    (docs/proge/llogara.md, »Raziskava kraja«). No pines added: the lone ones that stood there upright (the shared builder's, LOOK.tree, and
//    the roadside ones, LOOK.flag in js/world-llogara.js) stand on the same spots in the bent shape. The forest's pines stay upright.
//  - the stop sign of the gravel track that leaves the road at the pass (OSM node 6470054941, highway=stop, on way 234933628): a plain red
//    octagon with its white rim and bar, no word, its face to the drivers who come up the track, on their right-hand side.
//  - twelve side roads of the map that the pass's own def.sideRoads leaves out: the gravel track at the pass (OSM way 234933628, two wheel ruts),
//    the drive by it (1319029068), the car park's way at the first hairpin (312064075) and, on the north side, the nine that meet the road
//    between the village at the start and the forest's upper end (756104894 a dirt street, 756104892, 756079896, 527283423, 1007778262 and
//    1392318544 service roads, 497188055, 1319029098 and 635438584 tracks). For the look only, as the other two: closed at the barrier,
//    drawn to 60 m from the road, the plants kept off them. Left out: the loops of the two lay-bys (1319029136, 1319029095: def.pulls
//    draws their ground) and the footpaths and steps.
// Assumed and said so in the pull request: »the top« = open ground no more than 60 m below the highest point of the road; the wind from the
//   south-west (as the windsock at the launch), so the crowns point to the north-east; how much they lean, a quarter lower than the upright
//   ones; the sign's size, post and side of the track; the side roads 3.5 m wide and all drawn as gravel (no width
//   mapped; a surface mapped for four: gravel 234933628 and 1392318544, dirt 756104894, unpaved 635438584), wheel ruts on the first only (no
//   tracktype mapped for the others). The game's road is wider than the real one: the sign stands beyond its barrier line.
// Places are kept from the finish line, not from the start: a longer approach from the north side leaves them where they are.
// The terrain, the road and the driving are untouched. Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.llogara) return;
  const API = World.api, L = API.PL_LOOK.llogara;
  const { IChunks, box, caGround, lerp, rng, vary, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const STOP = [-668.8, -1118.1], TRACK = [0.385, 0.923], TRACK_HW = 1.75;   // (the sign's node, metres from the finish point: x east, z south; the way the track leaves the road; half its width with the edge)
  const TOP = 60, LEE = Math.atan2(0.6, 0.8), LEAN = 0.35, LOW = 0.75;       // (metres below the road's highest point; the turn that points a tree's +x to the north-east; the lean; the height against an upright pine's)

  // the side roads the pass's own two (def.sideRoads) leave out: [the OSM way, 1: two wheel ruts (tracktype=grade2), its points from the road
  // outwards, metres from the finish point: x, z]
  const TRACKS = [
    [234933628, 1, [-668.5, -1123.9, -668.8, -1118.1, -661.9, -1093, -659.8, -1079.8, -641.9, -1053.5, -621.8, -1024.2, -614.5, -1016.3, -604.7, -1007.7, -583.4, -992.9, -576.3, -985.3]],
    [1319029068, 0, [-616.5, -1088.7, -610.1, -1093.1, -599.1, -1095.9, -574.1, -1090, -550.5, -1082.8]],
    [312064075, 0, [-1198, -1826, -1200.1, -1819.6, -1202.4, -1813.5, -1204.6, -1808.3, -1207.2, -1803.2, -1209.7, -1797.8, -1211.5, -1793.2, -1212.6, -1788.7, -1213.6, -1783.8, -1214, -1775.3, -1213.6, -1766.4, -1213.3, -1764.6, -1212.9, -1761.4]],
    [756104894, 0, [-2035.7, -4627, -2043.8, -4618.9, -2049.4, -4609.5, -2054.6, -4602.9, -2062.6, -4597, -2076.7, -4589.2, -2097.7, -4579.6]],
    [756104892, 0, [-1914.4, -4590, -1923.6, -4574.1, -1944, -4548.8, -1953.1, -4535.5, -1961.1, -4525.2]],
    [756079896, 0, [-1894.6, -4588.6, -1880.2, -4601.3, -1869.6, -4608.8, -1856.6, -4614.5, -1852.3, -4617.8, -1850.2, -4623.4, -1848.9, -4631.7, -1849.7, -4639.1, -1852.4, -4644.9]],
    [527283423, 0, [-1750.2, -3112.9, -1760.8, -3115, -1782.2, -3153.6, -1794.9, -3175.2]],
    [1007778262, 0, [-1739.3, -3005.9, -1725.1, -3005.3, -1710.8, -3017.4, -1706.7, -3025, -1704, -3061.3]],
    [497188055, 0, [-1741.4, -2602.9, -1673.2, -2591.8]],
    [1319029098, 0, [-1752.2, -2528.6, -1757.4, -2523.3, -1767.5, -2510.2, -1773.9, -2499.1, -1782.6, -2489.6, -1792.8, -2484.2, -1805.1, -2482.8, -1811.5, -2484.1]],
    [1392318544, 0, [-1724.9, -2421.3, -1742.9, -2421.6, -1767.1, -2403.8, -1795.4, -2388.9]],
    [635438584, 0, [-1479.4, -2131.2, -1474.9, -2112.5, -1463.7, -2088.4, -1448.7, -2080.5, -1445.5, -2063.6]],
  ];
  const HW = 1.75, STEP = 1, BAND = 60, VERGE = 1.9;   // (half the width: 3.5 m, the project's own for a track or a service road with no width mapped; a sample every metre; the band by the road; the road's own verge and ditch end this far beyond the barrier line)

  // a track's samples from the asphalt's edge outwards, corners rounded (a mean over 3 m either way), until the band, another leg's verge or the end
  function trackLine(p, fx, fz) {
    const raw = [], out = [];
    for (let k = 0; k + 3 < p.length; k += 2) { const m = Math.max(1, Math.round(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) / STEP));
      for (let j = 0; j < m; j++) raw.push([lerp(p[k], p[k + 2], j / m) + fx, lerp(p[k + 1], p[k + 3], j / m) + fz]); }
    raw.push([p[p.length - 2] + fx, p[p.length - 1] + fz]);
    let past = false;
    for (let i = 0; i < raw.length; i++) { const h = Math.min(3, i, raw.length - 1 - i); let x = 0, z = 0;
      for (let j = i - h; j <= i + h; j++) { x += raw[j][0]; z += raw[j][1]; }
      x /= 2 * h + 1; z /= 2 * h + 1; const v = vrNear(x, z);
      if (v.i >= 0) { if (v.dd > VERGE + 1) past = true; else if (past) break; }
      let d = 1e9; for (let q = 0; q < T.N; q++) d = Math.min(d, Math.hypot(T.px[q] - x, T.pz[q] - z));
      if (d > BAND) break; if (d >= T.w - 0.3) out.push([x, z]); }
    return out;
  }

  // the road's height beside it, between its samples (on the outside of a hairpin two of them stand metres apart)
  function roadY(x, z, i) {
    const al = q => (x - T.px[q]) * T.tx[q] + (z - T.pz[q]) * T.tz[q];
    for (let q = Math.max(0, i - 3), a = al(q); q < Math.min(T.N - 1, i + 3); q++) { const c = al(q + 1); if (a >= 0 && c < 0) return lerp(T.hy[q], T.hy[q + 1], a / (a - c)); a = c; }
    return T.hy[i];
  }

  // the ground a track lies on: the terrain; on the road's shoulder its level, from 0.7 m before the barrier line across the ditch a ramp down (or up) to the terrain
  function bed(x, z) {
    const g = caGround(x, z), v = vrNear(x, z); if (v.i < 0 || v.dd >= VERGE) return g;
    const i = v.i, o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], s = o > 0 ? 1 : -1, d = Math.abs(o), bar = s > 0 ? T.br[i] : T.bl[i], a = Math.max(T.w, bar - 0.7), e = bar + VERGE;
    return Math.max(g, lerp(roadY(x, z, i) - 0.07, caGround(T.px[i] + T.nx[i] * s * e, T.pz[i] + T.nz[i] * s * e), Math.max(0, Math.min(1, (d - a) / (e - a)))));
  }

  // a point of a track's mouth that would lie on the asphalt is drawn aside to its edge: nothing of the track on the road, no gap beside it
  function aside(x, z) {
    const v = vrNear(x, z); if (v.i < 0) return [x, z];
    const i = v.i, o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], d = T.w + 0.03 - Math.abs(o), s = o > 0 ? 1 : -1;
    return d > 0 ? [x + T.nx[i] * s * d, z + T.nz[i] * s * d] : [x, z];
  }

  // a track: a ribbon in the shoulder's gravel, seven points across, the edges sinking into the ground; with ruts the strip between the wheels grassed
  function drawTrack(scen, pts, ruts, R) {
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], gr = L.shoulder, ed = mix(gr, L.grass, 0.6), S = [], n = pts.length;
    for (let k = 0; k < n; k++) { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, sh = 0.93 + R() * 0.12, ex = k > 5 ? 0.92 + R() * 0.16 : 1.7 - 0.14 * k;   // (the mouth widens to the asphalt)
      S.push([-1.35, -1, -0.62, 0, 0.62, 1, 1.35].map((u, j) => { const o = u * HW * ex, [x, z] = aside(pts[k][0] + nx * o, pts[k][1] + nz * o), side = j === 0 || j === 6;
        const c = side ? ed : j === 3 && ruts && k > 5 ? mix(gr, L.grass, 0.45) : Math.abs(u) === 1 ? mix(gr, L.grass, 0.25) : gr;
        return [[x, bed(x, z) + (side ? -0.12 : 0.1), z], c.map(q => q * sh)]; })); }
    for (let k = 0; k + 1 < n; k++) { const A = S[k], B = S[k + 1], g = scen.get((pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2);
      for (let j = 0; j < 6; j++) g.quadUp(A[j][0], A[j + 1][0], B[j + 1][0], B[j][0], [A[j][1], A[j + 1][1], B[j + 1][1], B[j][1]]); }
  }

  // a wind-bent black pine (unit height 1, 60-odd faces): the trunk leans to lee (+x), the crown in flat puffs on that side only
  function flagGeo() {
    const b = new API.AB(), R = rng(4831), col = [0.1, 0.19, 0.11];
    API.aTrunk(b, 0, -0.02, 0, 0.03, 0.88, 5, [0.36, 0.3, 0.25]);
    for (const [x, y, z, r, sy] of [[0.07, 0.9, 0, 0.16, 0.55], [0.26, 0.86, 0.07, 0.22, 0.42], [0.47, 0.81, -0.05, 0.2, 0.4], [0.2, 0.71, -0.09, 0.18, 0.45], [0.66, 0.77, 0.03, 0.14, 0.42]])
      API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.08), R, 0.3, 0.55, 1.15);
    const g = b.geometry(), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + LEAN * Math.max(0, p.getY(i)));
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }

  let flags = [], top = 0, sign = null, tracks = [];
  const open = (x, z, c) => c !== 1 && c !== 3 && caGround(x, z) > top - TOP;   // (neither the forest nor among the houses)
  L.flag = (x, z, c, wid, hgt, tint, r) => { if (!open(x, z, c)) return false; flags.push([x, z, wid, hgt, tint, r]); return true; };

  L.scRoom = true;   // (the shared builder's rocks: none drawn in the room of the tracks, their random sequence unchanged)
  const pre0 = L.pre, tree0 = L.tree, extra0 = L.extra;
  L.pre = function (k) {
    if (pre0) pre0.call(this, k);
    flags = []; top = -1e9; for (let i = 0; i < T.N; i++) if (T.hy[i] > top) top = T.hy[i];
    const f = T.idx(T.finishS);
    tracks = TRACKS.map(([id, ruts, p]) => ({ id, ruts, pts: trackLine(p, T.px[f], T.pz[f]) })).filter(t => t.pts.length > 6);
    for (const t of tracks) t.pts.forEach((q, j) => { if (j % 2 === 0) k.exclPush(q[0], q[1], HW + 1).sc = true; });   // (sc: asked after the draw, as the side roads' room: the plants past it stay put)
    const x0 = T.px[f] + STOP[0], z0 = T.pz[f] + STOP[1], n = vrNear(x0, z0); sign = null;
    if (n.i < 0) return;
    // from the track's mouth out along the track until the post is 1.2 m beyond the barrier line, then to the right of the drivers coming up it
    const [ux, uz] = TRACK, o = TRACK_HW + 0.8;
    let x = x0 + uz * o, z = z0 - ux * o;
    for (let q = 0; q < 60; q++) { const v = vrNear(x, z); if (v.i < 0 || v.dd >= 1.2) break; x += ux * 0.25; z += uz * 0.25; }
    sign = [x, z]; k.exclPush(x, z, 1).sc = true;
  };
  L.tree = function (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) {
    const t = tree0 ? tree0.apply(this, arguments) : [sp, hgt, wid, col];
    return t && t[0] === own && L.flag(x, z, c, t[2], t[1], t[3], r3) ? null : t;
  };
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    const st = k.out.llogara; let n = 0;
    if (flags.length) {
      const tf = new IChunks(flagGeo(), k.matV, 192);
      for (const [x, z, wid, hgt, tint, r] of flags) { tf.add(x, caGround(x, z) - 0.2, z, LEE + (r - 0.5) * 0.5, wid * LOW, hgt * LOW, tint); n++; }
      tf.addTo(k.root, true);
    }
    flags = [];
    const R = rng(L.seed + 1504); for (const t of tracks) drawTrack(k.scen, t.pts, t.ruts, R);
    if (sign) {   // the octagon: grey at the back, the white rim, the red face, the white bar
      const [x, z] = sign, y = caGround(x, z) - 0.25, g = k.scen.get(x, z), [fx, fz] = TRACK, ux = -fz, uz = fx, cy = y + 2.4, wh = [0.95, 0.95, 0.94];
      const oct = (s, r, d, col) => { for (let q = 0; q < 8; q++) { const p = a => [x + ux * Math.cos(a) * r + fx * s * d, cy + Math.sin(a) * r, z + uz * Math.cos(a) * r + fz * s * d];
        g.triO([x + fx * s * d, cy, z + fz * s * d], p((q + 0.5) / 8 * Math.PI * 2), p((q + 1.5) / 8 * Math.PI * 2), col, [x - fx * s, cy, z - fz * s]); } };
      box(g, x, y, z, 0.07, 2.75, 0.07, 0, [0.62, 0.63, 0.65], null, true);
      oct(-1, 0.4, 0.05, [0.5, 0.52, 0.53]); oct(1, 0.4, 0.05, wh); oct(1, 0.36, 0.06, [0.76, 0.08, 0.08]);
      box(g, x + fx * 0.065, cy - 0.06, z + fz * 0.065, 0.44, 0.12, 0.01, Math.atan2(uz, ux), wh);
    }
    if (st) { st.flags = n; st.stops = sign ? 1 : 0; st.tracks = tracks.map(t => [t.id, t.pts.length]); }
    if (sign) k.out.marks.stop = sign;
  };
})();
