// WORLD — Llogara, Albanija: the wind-bent pines of the open top and the stop sign of the gravel track (docs/proge/llogara.md)
// Hooked by wrapping the look's own hooks (PL_LOOK.llogara.pre, .tree, .extra): loaded after js/world-llogara.js and js/world-realizem15-llogara.js.
//
// Drawn:
//  - the lone black pines of the open ground at the top as »flags«: the sea wind bends them, the crown grows on the lee side only
//    (docs/proge/llogara.md, »Raziskava kraja«). No pines added: the lone ones that stood there upright (the shared builder's, LOOK.tree, and
//    the roadside ones, LOOK.flag in js/world-llogara.js) stand on the same spots in the bent shape. The forest's pines stay upright.
//  - the stop sign of the gravel track that leaves the road at the pass (OSM node 6470054941, highway=stop, on way 234933628): a plain red
//    octagon with its white rim and bar, no word, its face to the drivers who come up the track, on their right-hand side.
//  - eight side roads of the map that the pass's own def.sideRoads leaves out: the gravel track at the pass (OSM way 234933628, two wheel ruts),
//    the drive by it (1319029068), the car park's way at the first hairpin (312064075) and, on the north side, five that meet the road
//    between the village at the start and the forest's upper end (756104894 a dirt street, 527283423 and 1392318544 service roads,
//    497188055 and 635438584 tracks; 1392318544 is the first 17 m only, beyond it the drawn line is its continuation, way 1319029094).
//    For the look only, as the other two: closed at the barrier, drawn to 60 m from the road, the plants kept off them. Left out: the loops of the two lay-bys (1319029136, 1319029095: def.pulls draws their ground), the footpaths
//    (js/world-realizem15-llogara.js) and steps (js/world-llogara-faza3.js), and four more mapped side roads (756104892, 756079896, 1007778262, 1319029098): the room kept free for them makes the
//    shared scenes with people (js/world-ljudje.js) clear other trees along the whole road (docs/proge/llogara.md, »Druga faza«).
// Assumed and said so in the pull request: »the top« = open ground no more than 60 m below the highest point of the road; the wind from the
//   south-west (as the windsock at the launch), so the crowns point to the north-east; how much they lean, a quarter lower than the upright
//   ones; the sign's size, post and side of the track; the side roads 3.5 m wide where no width is mapped (mapped for
//   one: width=2 on 1392318544 and on its continuation 1319029094, drawn 2 m wide) and all drawn as gravel (a surface mapped for four:
//   gravel 234933628 and 1392318544 with 1319029094, dirt 756104894, ground 635438584), wheel ruts on the first only (tracktype=grade2;
//   635438584 is tracktype=grade5, a soft earth track, drawn as the others; no tracktype mapped for the rest). The room kept free of
//   plants is the same for all eight (2.75 m either side of the line). The game's road is wider than the real one: the sign stands
//   beyond its barrier line.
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
  // outwards, metres from the finish point: x, z; its width in metres where one is mapped]
  const TRACKS = [
    [234933628, 1, [-668.5, -1123.9, -668.8, -1118.1, -661.9, -1093, -659.8, -1079.8, -641.9, -1053.5, -621.8, -1024.2, -614.5, -1016.3, -604.7, -1007.7, -583.4, -992.9, -576.3, -985.3]],
    [1319029068, 0, [-616.5, -1088.7, -610.1, -1093.1, -599.1, -1095.9, -574.1, -1090, -550.5, -1082.8]],
    [312064075, 0, [-1198, -1826, -1200.1, -1819.6, -1202.4, -1813.5, -1204.6, -1808.3, -1207.2, -1803.2, -1209.7, -1797.8, -1211.5, -1793.2, -1212.6, -1788.7, -1213.6, -1783.8, -1214, -1775.3, -1213.6, -1766.4, -1213.3, -1764.6, -1212.9, -1761.4]],
    [756104894, 0, [-2035.7, -4627, -2043.8, -4618.9, -2049.4, -4609.5, -2054.6, -4602.9, -2062.6, -4597, -2076.7, -4589.2, -2097.7, -4579.6]],
    [527283423, 0, [-1750.2, -3112.9, -1760.8, -3115, -1782.2, -3153.6, -1794.9, -3175.2]],
    [497188055, 0, [-1741.4, -2602.9, -1673.2, -2591.8]],
    [1392318544, 0, [-1724.9, -2421.3, -1742.9, -2421.6, -1767.1, -2403.8, -1795.4, -2388.9], 2],   // (width=2; from its second point on way 1319029094, width=2 as well)
    [635438584, 0, [-1479.4, -2131.2, -1474.9, -2112.5, -1463.7, -2088.4, -1448.7, -2080.5, -1445.5, -2063.6]],
  ];
  const HW = 1.75, STEP = 1, BAND = 60, VERGE = 1.9, LIP = 1.15, FILL = 5;   // (half the width: 3.5 m, the project's own for a track or a service road with no width mapped; a sample every metre; the band by the road; the road's own verge and ditch end this far beyond the barrier line; the ditch's outer lip stands this far beyond it; a track's fill beyond the lip, no longer than this)

  // a track's samples from the asphalt's edge outwards, corners rounded (a mean over 3 m either way), until the band, another leg's verge or the end
  function trackLine(p, fx, fz) {
    const raw = [], out = [], sm = [];
    for (let k = 0; k + 3 < p.length; k += 2) { const m = Math.max(1, Math.round(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) / STEP));
      for (let j = 0; j < m; j++) raw.push([lerp(p[k], p[k + 2], j / m) + fx, lerp(p[k + 1], p[k + 3], j / m) + fz]); }
    raw.push([p[p.length - 2] + fx, p[p.length - 1] + fz]);
    let past = false;
    for (let i = 0; i < raw.length; i++) { const h = Math.min(3, i, raw.length - 1 - i); let x = 0, z = 0;
      for (let j = i - h; j <= i + h; j++) { x += raw[j][0]; z += raw[j][1]; }
      x /= 2 * h + 1; z /= 2 * h + 1; const v = vrNear(x, z);
      if (v.i >= 0) { if (v.dd > VERGE + 1) past = true; else if (past) break; }
      let d = 1e9; for (let q = 0; q < T.N; q++) d = Math.min(d, Math.hypot(T.px[q] - x, T.pz[q] - z));
      if (d > BAND) break; if (d >= T.w - 0.3) out.push([x, z]); else if (!out.length) sm.push([x, z]); }
    out.inn = out.length ? inner(sm, out[0]) : [];
    return out;
  }

  // the side of the road a point lies on; the samples under the asphalt on the side the track leaves it, the last ones before its edge: the
  // mouth is drawn from them (aside), so it ends along the asphalt and not square to the track, a cut-off end lying askew on the shoulder
  const sideOf = (x, z) => { const i = vrNear(x, z).i; return i < 0 ? 0 : (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? 1 : -1; };
  function inner(sm, first) { const s = sideOf(first[0], first[1]); let q = sm.length; while (q > 0 && sm.length - q < 12 && sideOf(sm[q - 1][0], sm[q - 1][1]) === s) q--; return sm.slice(q); }

  // the road's height beside it, between its samples (on the outside of a hairpin two of them stand metres apart)
  function roadY(x, z, i) {
    const al = q => (x - T.px[q]) * T.tx[q] + (z - T.pz[q]) * T.tz[q];
    for (let q = Math.max(0, i - 3), a = al(q); q < Math.min(T.N - 1, i + 3); q++) { const c = al(q + 1); if (a >= 0 && c < 0) return lerp(T.hy[q], T.hy[q + 1], a / (a - c)); a = c; }
    return T.hy[i];
  }

  // the ground a track lies on: the terrain; on the road's shoulder its level, from 0.7 m before the barrier line a gentle fall across the ditch
  // to just above its outer lip (the shared builder's verge stands 0.3 m below the road there: nothing of it shows across the track), beyond
  // the lip a fill down to the terrain, a metre along for every 0.25 m of height (0.75 to 5 m); edge: the ribbon's edge, on the terrain there,
  // before the lip below the ditch's bed (the builder's: 0.42 m below the road or 0.25 m below the terrain): the track's sides close the ditch under it
  function bed(x, z, edge) {
    const g = caGround(x, z), v = vrNear(x, z); if (v.i < 0 || v.dd >= LIP + FILL) return g;
    const i = v.i, o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], s = o > 0 ? 1 : -1, d = Math.abs(o), bar = s > 0 ? T.br[i] : T.bl[i], a = Math.max(T.w, bar - 0.7), lip = bar + LIP, y = roadY(x, z, i);
    if (d <= lip) return edge ? Math.min(g, y - 0.42) - 0.25 : Math.max(g, lerp(y - 0.07, y - 0.22, Math.max(0, Math.min(1, (d - a) / (lip - a)))));
    const gAt = q => caGround(T.px[i] + T.nx[i] * s * q, T.pz[i] + T.nz[i] * s * q), len = Math.max(0.75, Math.min(FILL, (y - 0.22 - gAt(bar + VERGE)) * 4));
    return edge || d >= lip + len ? g : Math.max(g, lerp(y - 0.22, gAt(lip + len), (d - lip) / len));
  }

  // a point of a track's mouth that would lie on the asphalt is drawn aside to its edge: nothing of the track on the road, no gap beside it
  function aside(x, z, sd) {   // (sd: the track's side, a corner past the axis is drawn to that edge too)
    const v = vrNear(x, z); if (v.i < 0) return [x, z];
    const i = v.i, o = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], s = sd || (o > 0 ? 1 : -1), d = T.w + 0.03 - o * s;
    return d > 0 ? [x + T.nx[i] * s * d, z + T.nz[i] * s * d] : [x, z];
  }

  // a track: a ribbon in the shoulder's gravel, seven points across, the edges sinking into the ground; with ruts the strip between the wheels grassed.
  // Its first rows (t.pts.inn) lie under the asphalt and are drawn aside to its edge. tla: the see-through mesh of the ground's patches, the gravel
  // thinning out into the grass on both sides (null: none)
  function drawTrack(scen, t, R, tla) {
    const mak = L.llMak;   // (the seventh round: the track's own gravel picture, soft into the ground on both sides; without the picture as before)
    const { ruts, hw } = t, inn = t.pts.inn || [], m = inn.length, pts = inn.concat(t.pts), sd = m ? sideOf(t.pts[0][0], t.pts[0][1]) : 0;
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], gr = L.gravel, ed = mix(gr, L.grass, 0.6), S = [], E = [], n = pts.length;
    for (let q = 0; q < n; q++) { const k = q - m, a = pts[Math.max(0, q - 1)], b = pts[Math.min(n - 1, q + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
      const sh = k < 0 ? 1 : 0.93 + R() * 0.12, ex = k > 5 ? 0.92 + R() * 0.16 : 1.7 - 0.14 * Math.max(0, k), sa = k < 12 ? sd : 0, at = u => aside(pts[q][0] + nx * u * hw * ex, pts[q][1] + nz * u * hw * ex, sa);
      S.push([-1.35, -1, -0.62, 0, 0.62, 1, 1.35].map((u, j) => { const [x, z] = at(u), side = j === 0 || j === 6;
        const c = side ? ed : j === 3 && ruts && k > 5 ? mix(gr, L.grass, 0.45) : Math.abs(u) === 1 ? mix(gr, L.grass, 0.25) : gr;
        return [[x, bed(x, z, side) + (side ? -0.12 : 0.1), z], c.map(q => q * sh)]; }));
      if (tla) E.push([-1, 1].map(u => { const p = S[q][u < 0 ? 1 : 5], [x, z] = at(u * 1.75), c = p[1]; return [[p[0][0], p[0][1] + 0.02, p[0][2]], [x, bed(x, z) + 0.06, z], [c[0], c[1], c[2], 0.85], [c[0], c[1], c[2], 0]]; })); }
    const flat = (a, b, c, d) => Math.abs((c[0] - a[0]) * (d[2] - b[2]) - (c[2] - a[2]) * (d[0] - b[0])) < 0.01;   // (a piece whose corners all came to the asphalt's edge)
    if (mak) {
      const lift = (q, j) => { const p = S[q][j][0], out = j === 0 || j === 6, [x, z] = out ? at0(q, j) : [p[0], p[2]]; return [x, out ? bed(x, z) + 0.06 : p[1], z]; };
      function at0(q, j) { const a = S[q][3][0], b = S[q][j ? 5 : 1][0]; return [a[0] + (b[0] - a[0]) * 1.7, a[2] + (b[2] - a[2]) * 1.7]; }
      const tone = (q, j) => { const f = j === 3 && ruts && q - m > 5 ? 0.4 : j === 1 || j === 5 ? 0.25 : j === 0 || j === 6 ? 0.55 : 0, s = 0.94 + 0.12 * (((q * 7 + j * 13) % 11) / 10), p = S[q][j][0]; return mak.col(p[0], p[2], f, s); };
      const V = S.map((r, q) => r.map((_, j) => { const a = j === 0 || j === 6 ? 0 : j === 1 || j === 5 ? 0.8 : 1; return [lift(q, j), [...tone(q, j), q === n - 1 ? 0 : a]]; }));
      for (const r of S) for (const c of r) mak.taken(c[0]);
      for (let k = 0; k + 1 < n; k++) for (let j = 0; j < 6; j++) { const a = V[k][j], b = V[k][j + 1], c = V[k + 1][j + 1], d = V[k + 1][j]; if (k >= m || !flat(a[0], b[0], c[0], d[0])) mak.quad(a, b, c, d); }
      return;
    }
    for (let k = 0; k + 1 < n; k++) { const A = S[k], B = S[k + 1], g = scen.get((pts[k][0] + pts[k + 1][0]) / 2, (pts[k][1] + pts[k + 1][1]) / 2);
      for (let j = 0; j < 6; j++) if (k >= m || !flat(A[j][0], A[j + 1][0], B[j + 1][0], B[j][0])) g.quadUp(A[j][0], A[j + 1][0], B[j + 1][0], B[j][0], [A[j][1], A[j + 1][1], B[j + 1][1], B[j][1]]);
      if (tla) for (const u of [0, 1]) { const P = E[k][u], Q = E[k + 1][u]; if (!flat(P[0], P[1], Q[1], Q[0])) tla.quad(P[0], P[1], Q[1], Q[0], P[2], P[3], Q[3], Q[2]); } }
  }

  // a wind-bent black pine (unit height 1, 60-odd faces): the trunk leans to lee (+x), the crown in flat puffs on that side only
  function flagGeo() {
    const b = new API.AB(), R = rng(4831), col = [0.175, 0.235, 0.165];
    API.aTrunk(b, 0, -0.02, 0, 0.03, 0.88, 5, [0.42, 0.39, 0.35]);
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
    tracks = TRACKS.map(([id, ruts, p, wid]) => ({ id, ruts, hw: wid ? wid / 2 : HW, pts: trackLine(p, T.px[f], T.pz[f]) })).filter(t => t.pts.length > 6);
    for (const t of tracks) t.pts.forEach((q, j) => { if (j % 2 === 0) k.exclPush(q[0], q[1], HW + 1).sc = true; });   // (sc: asked after the draw, as the side roads' room: the plants past it stay put; the same room for the 2 m one)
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
  /* ---- the seventh round (29. 12. 2026): the bare ground's patches of the four shared layers and the gravel of the tracks and the car parks
     (js/world-llogara-faza3.js) with a soft rim. The patches had hard corners and colours far from the ground they lay on; here each thins out to
     nothing at its rim and goes half way to the ground's own colour (API.chaseBt.mehka, the shared hook of js/world-chase-bt6.js: the same random draws,
     so nothing else moves). The gravel wears the shared gravel picture its side roads have, so the rain darkens it and the snow covers it as theirs ---- */
  const TILE = [160, 512], MAKADAM = [0.597, 0.496, 0.388], WARM = [0.96, 0.92, 0.8];   // (the mean colour of the shared gravel picture; WARM: from the side roads' tint to the limestone's warm grey)
  function plane(c, P) {   // (least squares, about the centre: the height there and the two slopes)
    let xx = 0, xz = 0, zz = 0, xy = 0, zy = 0, my = 0, mx = 0, mz = 0; const n = P.length; for (const p of P) { mx += p[0] / n; mz += p[2] / n; my += p[1] / n; }
    for (const p of P) { const x = p[0] - mx, z = p[2] - mz, y = p[1] - my; xx += x * x; xz += x * z; zz += z * z; xy += x * y; zy += z * y; }
    const d = xx * zz - xz * xz || 1, a = (xy * zz - zy * xz) / d, b = (zy * xx - xy * xz) / d; return [my + a * (c[0] - mx) + b * (c[2] - mz), a, b]; }
  function softGround(k) {
    const LOW = !!API.LOD && API.LOD.tier === 0, SEEN = LOW ? 0.08 : 0.05, RIM = LOW ? 1 : 1.12;   // (quality low: fewer of the faint ones and no wider than the shared builder's; they are painted over the ground, so each costs its area twice)
    const BT = API.chaseBt, grit = typeof API.vrGritTex === 'function' ? API.vrGritTex() : null; L.llMak = null; if (!BT || !k.root) return null;
    const maps = [new Map(), new Map()], tile = (w, x, z) => { const key = Math.floor(x / TILE[w]) + ',' + Math.floor(z / TILE[w]); let g = maps[w].get(key); if (!g) maps[w].set(key, g = new API.GB(true, true)); return g; };
    const u = k.root.userData, busy = (u.brezSkal || (u.brezSkal = { P: [] })).P, taken = (p) => busy.push(p[0], p[1], p[2]);   // (World.life keeps clear of what lay in the merged scenery: the same places taken, so the animals stay where they were)
    const uv = (p) => [p[0] / 3, p[2] / 3], scen = k.scen, cnt = [0, 0]; let last = null;
    k.scen = Object.create(scen, { get: { value: (x, z) => { last = x; return scen.get(x, z); } } });
    BT.mehka = (ctr, P, col) => {
      const x0 = ctr[0], z0 = ctr[2], own = last === x0; last = null; if (k.llOff && k.llOff(x0, z0)) return;   // (on a new car park or house: not drawn, as before)
      if (own) { taken(ctr); for (const p of P) taken(p); }
      const g = API.plGCol(x0, z0), c = [0, 1, 2].map(j => lerp(g[j], col[j], 0.5) * 0.98), C = [...c, 0.85], M = [...c, 0.65], E = [...c, 0], n = P.length;
      cnt[0]++; if (Math.max(...c.map((v, j) => Math.abs(v - g[j]))) < SEEN) return; cnt[1]++;   // (next to the ground's own colour: not seen from the road, not drawn)
      const b = tile(0, x0, z0);
      // (the heights: the drawn ground's; on the road's own verge, laid over the drawn ground, the plane through the patch's corners)
      const off = P.map(p => p[1] - caGround(p[0], p[2])), lo = Math.min(...off), verge = Math.max(...off) - lo > 0.06 || lo > 0.15, pl = verge ? plane(ctr, P) : null, rr = Math.max(...P.map(p => Math.hypot(p[0] - x0, p[2] - z0)));
      const Y = (x, z) => pl ? pl[0] + pl[1] * (x - x0) + pl[2] * (z - z0) + 0.05 : caGround(x, z) + 0.09, ring = (f) => P.map(p => { const x = x0 + (p[0] - x0) * f, z = z0 + (p[2] - z0) * f; return [x, Y(x, z), z]; });
      const O = ring(RIM), I = rr > 5 ? ring(0.6) : null, c1 = [x0, Y(x0, z0) + 0.01, z0];
      for (let q = 0; q < n; q++) { const r = (q + 1) % n; if (!I) { b.triUp(c1, O[q], O[r], [C, E, E], [uv(c1), uv(O[q]), uv(O[r])]); continue; }   // (a small one without the middle ring: 7 faces, not 35; there are some ten thousand of them)
        b.triUp(c1, I[q], I[r], [C, M, M], [uv(c1), uv(I[q]), uv(I[r])]); b.triUp(I[q], O[q], O[r], [M, E, E], [uv(I[q]), uv(O[q]), uv(O[r])]); b.triUp(I[q], O[r], I[r], [M, E, M], [uv(I[q]), uv(O[r]), uv(I[r])]); }
    };
    const mak = L.llTex && L.llTex.makadam; if (mak) L.llMak = { taken,
      col: (x, z, f, s) => { const g = API.plGCol(x, z), S = L.shoulder; return [0, 1, 2].map(j => lerp(S[j] * WARM[j], g[j] / MAKADAM[j], f) * s); },   // (f: the share of the ground's colour)
      quad(a, b, c, d) { const g = tile(1, a[0][0], a[0][2]); g.triUp(a[0], b[0], c[0], [a[1], b[1], c[1]], [uv(a[0]), uv(b[0]), uv(c[0])]); g.triUp(a[0], c[0], d[0], [a[1], c[1], d[1]], [uv(a[0]), uv(c[0]), uv(d[0])]); } };
    return () => {   // (after the last layer: js/world-llogara-faza3.js, L.pre)
      BT.mehka = null; L.llMak = null; k.scen = scen; let n = 0;
      [grit, mak].forEach((map, w) => { if (!maps[w].size) return; const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 - w, polygonOffsetUnits: -2 - 2 * w });
        for (const g of maps[w].values()) { const m = new THREE.Mesh(g.geometry(), mat); m.name = w ? 'llMakadam' : 'rob'; m.userData.lj = m.userData.llSoft = true; if (!w) m.userData.rob = true; m.receiveShadow = true; m.renderOrder = 1 + w; m.matrixAutoUpdate = false; m.updateMatrix(); k.root.add(m); n++; } });
      if (k.out.llogara) { k.out.llogara.softGround = n; k.out.llogara.softPatches = cnt; } };
  }
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    k.llSoft = softGround(k);
    const st = k.out.llogara; let n = 0;
    if (flags.length) {
      const tf = new IChunks(flagGeo(), k.matV, 192);
      for (const [x, z, wid, hgt, tint, r] of flags) { tf.add(x, caGround(x, z) - 0.2, z, LEE + (r - 0.5) * 0.5, wid * LOW, hgt * LOW, tint); n++; }
      tf.addTo(k.root, true);
    }
    flags = [];
    // one see-through mesh for the bare ground's patches of the four layers chained after this one (js/world-chase-bt6.js, bt28, bt69) and the
    // tracks' edges; `konec`, called after the last of them, puts it in the world
    const BT = API.chaseBt, F = BT && BT.fadeSoil && k.root ? BT.fadeSoil(k.root, { one: 1.9 }) : null; k.tlaLlogara = F && { add: F.add, quad: F.quad, done() {}, konec() { if (!this.v) { this.v = 1; F.done(); } } };
    // `ovira`: the same mesh for the two layers whose patches lay in the merged scenery before (bt6, bt69). World.life took those for something
    // standing there, so their corners go on its list of cells taken (brezSkal, js/world-zivali.js occGrid): the animals stay where they were
    if (F) { const u = k.root.userData, P = (u.brezSkal || (u.brezSkal = { P: [] })).P;
      k.tlaLlogara.ovira = { quad: F.quad, done() {}, add(gH, x, z, rr, col, R, lift, sides) { const D = [], up = lift || 0.05, put = (a, b, h) => P.push(a, gH(a, b) + h, b);
        F.add(gH, x, z, rr, col, () => { const v = R(); D.push(v); return v; }, lift, sides); put(x, z, up + 0.02);
        for (let q = 0; q + 1 < D.length; q++) { const a = D[0] * Math.PI * 2 + q / (D.length - 1) * Math.PI * 2, r = rr * (0.65 + D[q + 1] * 0.6); put(x + Math.cos(a) * r, z + Math.sin(a) * r * 0.75, up); } } }; }
    const R = rng(L.seed + 1504); for (const t of tracks) drawTrack(k.scen, t, R, k.tlaLlogara);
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
