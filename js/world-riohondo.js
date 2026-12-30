/* =========================================================================
   WORLD — Termas de Río Hondo, Argentina (theme 'riohondo'): the circuit on the plain of the Gran Chaco west of the town of Termas de Río
   Hondo, by the reservoir behind the dam on the river, its own parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded
   before it (index.html). Its look (RB_LOOK.riohondo) goes on API.rbLook; World.ext.riohondo builds it with World.ext.rbring. Plan:
   docs/nove-proge-1-0.md (Del 3, A19), the track: docs/proge/riohondo.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.fl, LK.colMod): the trees of the monte (the wide flat crowns of the carob trees,
   the taller loose crowns of the quebrachos, the thorny shrubs: rhTreeGeo), the plain's grass going straw-green in the autumn, the fields
   round the circuit (stubble, bare earth, green crops), the circuit's lawns by the track; the lake to the south and the east (def.sk.lake:
   its level, its water from the ground model, ESA WorldCover and OpenStreetMap; the terrain's water cells lowered under it in the track's
   file) with its muddy shore and the lapping at the waterline; the service roads round the circuit (def.sk.svc: OpenStreetMap), the flat
   horizon of the plain with the lake in it (def.far: Riverside's rsFar), the Argentine flag among the fans' flags, blue turn numbers.
   Only place names on its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, NRC, RB, TAU, addShore, cyl, lerp, nrDem, nrDist, nrGH, nrGround, nrLCf, nrNear, puff, rng, shoreBand, sstep, waterMat, waterline } = API;
  // the text boards: place names (the town, the country, the start line's, the province's capital and towns, the neighbouring province, the
  // plain), the grandstands' names (def.stands), the DRS boards
  const RH_BAN = [['RÍO HONDO', '#5b97cf', '#fff', '#fff'], ['ARGENTINA', '#5b97cf', '#fff', '#f6b40e'], ['LARGADA · LLEGADA', '#16181c', '#fff', '#5b97cf'], ['SANTIAGO', '#1f3a5f', '#fff', '#f6b40e'],
    ['LAS TERMAS', '#1f3a5f', '#fff', '#fff'], ['TUCUMÁN', '#2f4a2a', '#fff', '#fff'], ['LA BANDA', '#1f3a5f', '#fff', '#5b97cf'], ['FRÍAS', '#2f4a2a', '#fff', '#f6b40e'],
    ['LORETO', '#1f3a5f', '#fff', '#fff'], ['GRAN CHACO', '#6b4a2a', '#fff', '#fff'], ['DRS', '#101114', '#fff', '#39c84a']];
  const RH_AT = { num: 0, brake: 14, ban: 17, rbr: 17, spielberg: 18 };   // atlas cells: the 14 turn numbers, the braking boards, the banners
  const RH_SHIRTS = [[0.46, 0.68, 0.88], [0.95, 0.95, 0.93], [0.16, 0.2, 0.36], [0.13, 0.13, 0.15], [0.46, 0.68, 0.88], [0.42, 0.44, 0.48], [0.97, 0.78, 0.14], [0.92, 0.92, 0.9],
    [0.78, 0.12, 0.16], [0.2, 0.42, 0.78], [0.55, 0.42, 0.3], [0.2, 0.45, 0.28]];   // the fans' shirts: lots of light blue and white, navy, black and grey, a few yellow, red and green
  // the Argentine flag: light blue, white, light blue, the golden Sun of May in the middle (World.flagMesh's emblems, look.sym, as
  // assets/flags/argentina.svg): in the flag's height G, the middle of the cloth 0.75 G from the pole (the flags here are 3:2), 32 rays
  // (two stars of 16 points, straight and shorter flaming ones in turn, 5/18 G across), their solid middles the face
  const AR = ((b, w, g) => Object.assign([b, w, b], { sym: [['star', g, 0.75, 0.5, 0.139, 0.062, 16, -Math.PI / 2], ['star', g, 0.75, 0.5, 0.118, 0.062, 16, -Math.PI / 2 + Math.PI / 16]] }))(
    [0.46, 0.68, 0.88], [0.96, 0.96, 0.97], [0.96, 0.71, 0.06]);

  // ---- the trees (unit height 1, instanced; LK.woods): 0 a carob tree of the monte (a short trunk forking low, a wide flat crown of fine
  //      light leaves in loose clumps), 1 a quebracho (a taller straight trunk, a loose grey-green crown in clumps, higher than wide), 2 a
  //      thorny shrub (low olive clumps); far from the road (k >= 3) plainer ----
  // sprays: a shrub's twigs, n leafy triangles that grow out of the skin of its core (an ellipsoid on the ground, k of its size) all round, up and
  // out, so its outline is broken and it does not pass for a boulder, of which the plain has none; r wide, h high, paler at the tips
  function rhSprays(g, x, y, z, r, h, col, R, n, k = 0.72) {
    const cy = y + h * 0.3, D = [x, y - 6, z], O = [x, cy, z];
    for (let q = 0; q < n; q++) {
      const a = (q + R() * 0.8) * 2.4, s = 0.04 + 0.94 * ((q + 0.5) / n), c = Math.sqrt(1 - s * s), X = Math.cos(a) * c, Z = Math.sin(a) * c, w = r * (0.2 + R() * 0.12), f = 1.02 + R() * 0.42, m = 0.84 + R() * 0.3;
      const P = (e, u, t) => [x + X * r * e - Math.sin(a) * t, cy + s * h * 0.62 * e + u, z + Z * r * e + Math.cos(a) * t], up = h * (0.08 + 0.1 * c), ni = [X * 0.5, 0.8, Z * 0.5];
      const A = P(k * 0.86, -h * 0.05, -w), B = P(k * 0.86, -h * 0.05, w), C = P(k * f * 1.12, up, (R() - 0.5) * w * 2), lo = col.map((v) => v * 0.74 * m), hi = col.map((v) => v * 1.1 * m);
      g.triON(A, B, C, ni, ni, ni, O, lo, lo, hi); if (s > 0.4) g.triON(A, B, C, ni, ni, ni, D, lo, lo, hi);   // (the outer face; the upper ones from the inside too, seen across the shrub)
    }
  }
  function rhTreeGeo(kind, far) {
    const g = new GB(), R = rng(8411 + kind * 7 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.42, 0.36, 0.3], barkD = [0.33, 0.28, 0.23];
    if (kind === 0) {
      cyl(g, 0, -0.02, 0, 0.055, 0.3, far ? 4 : 5, barkD, null, 0.045);
      if (!far) for (const [x, z] of [[0.09, 0.03], [-0.08, 0.05], [0.01, -0.09]]) cyl(g, x * 0.5, 0.26, z * 0.5, 0.03, 0.3, 4, bark, null, 0.02);   // (the trunk forked low into three limbs)
      const LF = [[0.52, 0.66, 0.31], [0.58, 0.72, 0.34], [0.48, 0.62, 0.3], [0.61, 0.74, 0.36]];   // (green enough, G 1.08 times R and more over the whole tree with its bark, for the shared thinning by the road to know a tree: world.js treeGeo)
      const cl = far ? [[0, 0.62, 0, 0.46, 0.45], [0.06, 0.74, 0.04, 0.3, 0.45]]
        : [[0.2, 0.6, 0.1, 0.33, 0.45], [-0.2, 0.59, 0.08, 0.33, 0.45], [0.02, 0.61, -0.22, 0.32, 0.45],   // (three big ones: the flat crown; seven small ones, its broken edge and top)
          [0.45, 0.6, 0.0, 0.14, 0.6], [0.3, 0.63, 0.33, 0.15, 0.6], [-0.08, 0.62, 0.4, 0.16, 0.6], [-0.45, 0.62, 0.18, 0.14, 0.6], [-0.33, 0.6, -0.3, 0.15, 0.6], [0.28, 0.64, -0.36, 0.15, 0.6], [0.05, 0.76, 0.04, 0.2, 0.5]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, LF[q % 4], R, q < 3 ? 0.3 : 0.45, 0.46, 1.12, !far && q < 3));
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.032, 0.58, far ? 3 : 5, bark, null, 0.022);
      const LF = [[0.49, 0.62, 0.4], [0.55, 0.68, 0.44], [0.46, 0.59, 0.37]];
      const cl = far ? [[0, 0.7, 0, 0.36, 0.85], [0.04, 0.88, 0.02, 0.24, 0.8]]
        : [[0.14, 0.6, 0.04, 0.24, 0.8], [-0.15, 0.66, -0.06, 0.23, 0.82], [0.02, 0.74, 0.14, 0.22, 0.8], [-0.04, 0.86, -0.02, 0.22, 0.85], [0.12, 0.5, -0.12, 0.17, 0.7]];   // (loose clumps up the crown, one hanging low)
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, LF[q % 3], R, 0.36, 0.5, 1.12, !far));
    } else {
      if (far) puff(g, 0, 0.42, 0, 0.5, 0.75, [0.47, 0.54, 0.33], R, 0.5, 0.5, 1.1, false);
      else for (const [x, z, r, h, c] of [[0.14, 0.06, 0.46, 0.86, [0.5, 0.58, 0.35]], [-0.2, -0.05, 0.4, 0.74, [0.44, 0.53, 0.32]], [0.02, -0.2, 0.34, 1, [0.54, 0.6, 0.38]]]) { puff(g, x, h * 0.3, z, r * 0.7, h * 0.44 / (r * 0.7), c.map((v, q) => v * [0.62, 0.74, 0.68][q]), R, 0.5, 0.42, 1, false); rhSprays(g, x, 0, z, r, h, c, R, 9); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // on the land cover (0 the lawns and the grass, 1 the monte, 2 the fields and the lake's shore, 3 the houses and the car parks): the monte
  // carob trees and quebrachos with shrubs among them; on the grass lone carob trees and shrubs; in the fields a carob tree left standing here
  // and there; trees by the houses
  const RH_WOODS = {
    n: 3, geo: (k) => rhTreeGeo(k % 3, k >= 3), cr: [0.46, 0.36, 0.42], p: [0.022, 0.5, 0.006, 0.05],
    pick(cl, R, far) {
      const r = R(), r2 = R(), r3 = R();
      const sp = cl === 1 ? (r < 0.45 ? 0 : r < 0.72 ? 1 : 2) : cl === 2 ? (r < 0.7 ? 0 : r < 0.85 ? 1 : 2) : cl === 3 ? (r < 0.5 ? 0 : r < 0.8 ? 1 : 2) : r < 0.45 ? 0 : r < 0.6 ? 1 : 2;
      let h = sp === 0 ? 6 + r2 * 4.5 : sp === 1 ? 9 + r2 * 6 : 1.5 + r2 * 1.8; if (far) h *= 1.06;
      return [sp, h, h * (sp === 0 ? 1.25 + r3 * 0.3 : sp === 1 ? 0.65 + r3 * 0.2 : 1.3 + r3 * 0.4)];
    },
    skip: (x, z) => rhOnWay(x, z),   // (after the draws: every other tree stays where it was)
  };
  // on a service road (its lines as drawn: rhExtra) or less than 1.5 m past its edge: rhWays keeps the trees off in circles 8 m apart,
  // and between two of them a trunk could stand on the road (two did, at 2115 and 2860 m, until 24. 12. 2026)
  let rhWayL = [];
  const rhOnWay = (x, z) => rhWayL.some((p) => { for (let q = 0; q + 1 < p.length; q++) {
    const [xa, za] = p[q], ex = p[q + 1][0] - xa, ez = p[q + 1][1] - za, dx = x - xa, dz = z - za; if (dx * dx + dz * dz > 400) continue;
    const t = Math.max(0, Math.min(1, (dx * ex + dz * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(dx - ex * t, dz - ez * t) < 4) return true; } return false; });

  // the lines of the service roads (def.sk.svc) every 4 m, HW half their width: OSM's, but where the game's run-off (wider than the real
  // one) reaches them moved out past its barrier, the near edge RH_WAY_OFF m beyond it (the lap's verge ends 3.2 m out), swinging out and
  // back over 32 m either side: the road whole, as on the map (the user's choice; there it is not quite where OSM has it)
  const RH_WAY_OFF = 3;
  function rhWayPts(S, HW) {
    const T = API.T, W = 8, ways = [];
    for (let k = 0; k < S.length;) {
      const n = S[k], p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); k += 1 + n * 2;
      const pts = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
      pts.push(p[n - 1]);
      for (let round = 0; round < 3; round++) {
        const need = pts.map(([x, z]) => {   // [how far to move it out, the way out]
          const nn = nrNear(x, z), i = nn.i; if (i < 0) return null;
          const sd = nn.lat > 0 ? 1 : -1, past = nn.dd > 0 ? nn.dd : Math.abs(nn.lat) - (sd > 0 ? T.br[i] : T.bl[i]), a = RH_WAY_OFF + HW - past;
          return a > 0.02 ? [a, T.nx[i] * sd, T.nz[i] * sd] : null; });
        if (!need.some(Boolean)) break;
        const N = pts.length, at = (q) => Math.max(0, Math.min(N - 1, q)), top = need.map((e, q) => {   // (the most within W points, its way out: then the mean over as many is never less than needed)
          let b = null; for (let t = -W; t <= W; t++) { const f = need[at(q + t)]; if (f && (!b || f[0] > b[0])) b = f; } return b; });
        const mv = pts.map((e, q) => { let x = 0, z = 0; for (let t = -W; t <= W; t++) { const f = top[at(q + t)]; if (f) { x += f[0] * f[1]; z += f[0] * f[2]; } } return [x / (2 * W + 1), z / (2 * W + 1)]; });
        for (let q = 0; q < N; q++) if (mv[q][0] || mv[q][1]) pts[q] = [pts[q][0] + mv[q][0], pts[q][1] + mv[q][1]];
      }
      ways.push(pts);
    }
    return ways;
  }

  // the service roads round the circuit (def.sk.svc: OSM's highway=service and =unclassified): plain asphalt 5 m wide on the ground, its two
  // edges every 4 m (the terrain under them), 8 cm over it and drawn over it, whole (rhWayPts), the trees and the people off them
  function rhWays({ root, exclPush, CR }, ways, HW, col, map, name, st) {
    const rb = new RB(true);
    for (const pts of ways) {
      let prev = -1, along = 0;
      const rows = pts.map(([x, z], q) => {
        const a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        const nx = -dz / dl, nz = dx / dl; return [-HW, HW].map(o => { const px = x + nx * o, pz = z + nz * o; return [px, nrGround(px, pz) + 0.08, pz]; });   // (left to right in the way's direction: (nx, nz) its right)
      });
      // where the ground rises between its corners (an edge of the terrain's cells under it) both ends of that piece up as much as it takes
      // for the grass to stay 3 cm under it (up to 0.21 m of it showed through the road by the grandstands)
      for (let q = 0; q + 1 < rows.length; q++) { const [A, B] = rows[q], [C, D] = rows[q + 1]; let up = 0;
        for (let u = 0; u <= 8; u++) for (let v = 0; v <= 8; v++) { const f = u / 8, g = v / 8, at = (j) => f + g <= 1 ? A[j] + (B[j] - A[j]) * f + (C[j] - A[j]) * g : D[j] + (C[j] - D[j]) * (1 - f) + (B[j] - D[j]) * (1 - g);
          up = Math.max(up, nrGround(at(0), at(2)) + 0.03 - at(1)); }
        if (up > 0) for (const e of [A, B, C, D]) e[1] += up; }
      for (let q = 0; q < pts.length; q++) {
        const [x, z] = pts[q], row = rows[q], nn = nrNear(x, z);
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const r = rb.row(row, [col, col], row.map((e, j) => [j * HW / 2, along / 4]));
        if (prev >= 0) rb.link(prev, r, 0, 1); prev = r;
        if (q % 2 === 0) { exclPush(x, z, HW + 1.5); if (nn.i >= 0 && nn.dd < 70) CR.avoid(x, z, HW + 0.5); }
        st.road += 4;
      }
    }
    if (rb.empty) return;
    const m = new THREE.Mesh(rb.geometry(), new THREE.MeshLambertMaterial({ map, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m);
  }

  // the lake (def.sk.lake: y its level; near, far: [x0, z0, cell, [row, first, last + 1, ...]] its water as runs of cells, the terrain's and
  // past it the horizon's): one flat mesh at its level (World's waterMat: wavelets, the sky mirrored; a grey-green lake of the plain), the
  // terrain's water cells lowered under it in the track's file (the land by it above it: the terrain hides the water's edge); the lapping
  // along the shore (the band at the waterline of the terrain grid: the shallows' colour, a little foam); the trees and the people off it
  function rhLake({ root, tex, exclPush, out }, st) {
    const L = (API.T.def.sk || {}).lake, G = API.NR && API.NR.G; if (!L || !G) return;
    const Y = L.y, gw = new GB(true), wc = [1, 1, 1];
    for (const [x0, z0, c, runs] of [L.near, L.far]) for (let k = 0; k + 2 < runs.length; k += 3) {
      const j = runs[k], xa = x0 + runs[k + 1] * c, xb = x0 + runs[k + 2] * c, za = z0 + j * c, zb = za + c, uv = (x, z) => [x / 16, -z / 16];
      const A = [xa, Y, za], B = [xb, Y, za], C = [xb, Y, zb], D = [xa, Y, zb], below = [(xa + xb) / 2, Y - 5, (za + zb) / 2];
      gw.triO(A, B, C, wc, below, wc, wc, uv(xa, za), uv(xb, za), uv(xb, zb)); gw.triO(A, C, D, wc, below, wc, wc, uv(xa, za), uv(xb, zb), uv(xa, zb)); st.lake++;
    }
    if (!st.lake) return;
    const WO = { len: 1.6, amp: 0.8, refl: 0.5, land: 0.7, shal: 0.7, lap: 0.6, surf: 0.25 }, wm = new THREE.Mesh(gw.geometry(), waterMat(tex, Object.assign({ color: 0x6b8580 }, WO)));
    wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); wm.name = 'riohondo lake'; root.add(wm); out.dyn.water = tex.water;
    addShore(root, shoreBand(G.x0, G.z0, G.x0 + (G.nx - 1) * NRC, G.z0 + (G.nz - 1) * NRC, Y + 0.015, waterline(nrGH, G.x0, G.z0, NRC, 0, G.nx - 1, 0, G.nz - 1, Y), 18, { F: 3 }), wm.material, WO);
    for (let j = 0; j < G.nz; j += 3) for (let i = 0; i < G.nx; i += 3) {
      const x = G.x0 + i * NRC, z = G.z0 + j * NRC; if (nrGH(i, j) < Y + 0.8 && nrDist(x, z) < 340) exclPush(x, z, NRC * 2.3);
    }
  }

  // the horizon (def.far, Riverside's rsFar): the lake's grey-blue (the pale sky in it), the plain's monte and fields, flat to the edge of
  // sight, in the dusty haze: all of the flat plain lies within a few degrees of the horizon, past the near view's haze, so even its
  // inner rings are mostly haze, a little brighter than the fog's colour (rsFar darkens its curtain's foot and the side away from the
  // sun; darker, the curtain stood as a dark wall over the hazy near ground in a view from above: the menu's corner camera)
  const rhFarCol = (h, d) => {
    const c = h < 273 ? [0.62, 0.7, 0.74] : h < 300 ? [0.36, 0.38, 0.24] : [0.33, 0.35, 0.25], f = 0.75 + 0.2 * (1 - Math.exp(-d / 6000));
    return c.map((v, k) => lerp(v, [1.0, 1.0, 0.97][k], f));
  };

  // where the animals of js/world-zivali.js may not stand: flat asphalt, which its cells (things over 0.5 m high) do not show: on the pits' side
  // the lane, the apron before the garages and the paddock behind them (js/world-rbring.js: up to 62 m behind the garages' front), and the service roads
  function rhLifeAvoid(ways) {
    const T = API.T, D = T.def, sd = Math.sign(D.pit[0]), pb = D.pitBuilding || [-230, 70], q0 = Math.min(D.pit[1], pb[0] - 20), q1 = Math.max(D.pit[2], pb[1] + 60), deep = Math.abs(D.pit[0]) + 12.5 + 62, ax = [], way = [];
    for (let q = q0; q <= q1; q += 4) { const i = T.idx(T.startS + q); ax.push([T.px[i], T.pz[i], T.nx[i] * sd, T.nz[i] * sd]); }
    for (const p of ways) for (let q = 0; q + 1 < p.length; q++) way.push([p[q][0], p[q][1], p[q + 1][0], p[q + 1][1]]);
    return (x, z, r) => {
      for (const [px, pz, nx, nz] of ax) { const dx = x - px, dz = z - pz, o = dx * nx + dz * nz; if (o > 0 && o < deep + r && Math.abs(dx * nz - dz * nx) < 3 + r) return true; }
      for (const [xa, za, xb, zb] of way) { const ex = xb - xa, ez = zb - za, t = Math.max(0, Math.min(1, ((x - xa) * ex + (z - za) * ez) / (ex * ex + ez * ez || 1))); if (Math.hypot(x - xa - ex * t, z - za - ez * t) < 2.5 + r) return true; }
      return false;
    };
  }

  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  // LK.extra: the service roads, the lake, the horizon; before the crowds and the trees, which keep clear of them
  function rhExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { root, out, tex } = o, sk = API.T.def.sk || {}, st = { road: 0, lake: 0, far: 0 };
    const ways = rhWayL = rhWayPts(sk.svc || [], 2.5);
    o.rhWays = ways;   // (their dusty edges: js/world-riohondo-realizem.js)
    out.lifeAvoid = rhLifeAvoid(ways);
    rhWays(o, ways, 2.5, [0.9, 0.9, 0.92], tex.asphalt, 'riohondo service roads', st);
    rhLake(o, st);
    if (API.T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, API.T.def.far, 'summer', 6, rhFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    if (World.ext.riohondoDan) st.dan = World.ext.riohondoDan(o);   // the race day (js/world-riohondo-dan.js)
    return st;
  }

  // the fields of the plain: big rectangles (110-190 m by 240 m) on a grid turned 6 degrees from north, each its own: the stubble of the
  // harvested soy pale gold, the bare earth ploughed brown, a green crop, the dry grass of a fallow field
  const FIELD = [[1.62, 1.26, 1.06], [1.5, 1.08, 0.96], [0.84, 0.97, 0.72], [1.3, 1.14, 0.9], [1.7, 1.32, 1.12]];
  const hsh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const FC = Math.cos(0.1), FS = Math.sin(0.1), FQ = [0, 0, 0];
  function field(x, z, P) {
    const u = x * FC + z * FS, v = -x * FS + z * FC, row = Math.floor(v / 240), hr = hsh(row, 41), wd = 110 + 80 * hr, col = Math.floor((u + hr * 173) / wd), r = hsh(row * 29 + 3, col);
    const C = FIELD[r < 0.3 ? 0 : r < 0.5 ? 1 : r < 0.68 ? 2 : r < 0.86 ? 3 : 4], j = 0.95 + 0.1 * hsh(col, row) + (P.n4(x * 0.5, z * 0.5) - 0.5) * 0.1;
    FQ[0] = C[0] * j; FQ[1] = C[1] * j; FQ[2] = C[2] * j; return FQ;
  }

  // the kerbs light blue and white (the user's choice of 27. 12. 2026, not confirmed by a source), shaded towards the outer edge as the shared ones
  const rhCurb = () => {
    const c = document.createElement('canvas'); c.width = 32; c.height = 64; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 32, 0);
    x.fillStyle = '#56aaff'; x.fillRect(0, 0, 32, 32); x.fillStyle = '#ffffff'; x.fillRect(0, 32, 32, 32);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.75, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.28)'); x.fillStyle = g; x.fillRect(0, 0, 32, 64);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.NearestFilter; t.anisotropy = 4; return t;
  };
  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    riohondo: { ban: RH_BAN, at: RH_AT, nums: 14, numC: ['#5b97cf', '#fff', '#fff'], shirts: RH_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.12, 1.04, 0.9], gravel: true, curbTex: rhCurb, noVid: true,
      pitBox: [-140, 150, -1], mow: 0.4,   // (the pit garages on the left of the main straight; faint mowing stripes; no farms by the circuit)
      woods: RH_WOODS, extra: rhExtra, lane: true, fl: { ar: AR }, ck: 2, tableEnkrat: true, postSh: false, mowStep: 2, wearCell: 512, lineCh: 2, roEnd: 14, robKonec: 3, kerbMin: 12, sprays: rhSprays,   // (ck: chunks twice as big: fewer draws where much of the circuit is in view; postSh, mowStep: the phone's budget; tableEnkrat: one set of braking boards a corner, not a second beside Track.brakeBoards; roEnd: the run-offs' ends slant into the grass over so many metres and close up to the track at a kerb's end, js/world-rbring.js)
      flags: { stand: [{ ar: 0.8, tm: 0.2 }, { ar: 0.7, tm: 0.15, rb: 0.15 }], ga: { ar: 0.8, tm: 0.2 }, camp: { ar: 0.85, tm: 0.15 }, pole: 'ar', podium: 'ar' },
      vid: [], poles: [-200, 160, 1], runoff: ['RÍO HONDO', 'ARGENTINA', 'SANTIAGO'], straight: [-210, 170, 1],
      farm: { wall: [0.93, 0.9, 0.84], roof: [0.55, 0.32, 0.24], end: [0.9, 0.87, 0.8], barn: [0.55, 0.45, 0.35], barnRoof: [0.6, 0.62, 0.64], barnEnd: [0.52, 0.42, 0.32] },
      tvSkip: [1, 5, 7, 9, 11], recov: [0, 4, 12], tvAt: { 12: [30, 20] }, postMv: { 200: [0, 8.5] }, photo: [0, 2, 4, 6, 10, 12], jets: [AR[0], [0.97, 0.97, 0.97], AR[0]],   // (TV towers at the big corners, not at the kinks and the second parts of the long rights; tvAt, postMv: the recovery truck after Turn 13 and the marshals' hut at 200 m off the real pit lane's asphalt, js/world-realizem15-riohondo.js's: until 24. 12. 2026 they stood on it)
      colMod: (P) => {   // the plain in the autumn: the circuit's lawns by the track still green; the grass of the plain straw-green, paler and browner in patches; the monte's floor dark and dusty; the fields a patchwork of stubble, bare earth and green crops; the lake's shore muddy; the car parks dusty grey
        const LY = ((API.T.def.sk || {}).lake || {}).y;
        return (x, z, c, dd) => {
          dd = dd == null ? 99 : dd;
          const m = P.n3(x * 1.6 + 300, z * 1.6), v = 0.92 + 0.12 * m, k = 0.95 + (P.n5(x * 0.55 + 700, z * 0.55) - 0.5) * 0.14 + (m - 0.5) * 0.1;
          c[0] *= k; c[1] *= k; c[2] *= k * 0.97;
          const gr = nrLCf(x, z, 0), mt = nrLCf(x, z, 1), fd = nrLCf(x, z, 2), se = nrLCf(x, z, 3), far = sstep(6, 22, dd);
          const lawn = gr * sstep(17, 8, dd) * 0.7;   // (the lawns by the track: green to some 12 m past the barriers, straw beyond, as the user chose)
          if (lawn > 0) { c[0] = lerp(c[0], 1.02 * v, lawn); c[1] = lerp(c[1], 1.05 * v, lawn); c[2] = lerp(c[2], 0.82 * v, lawn); }
          const dry = gr * sstep(8, 17, dd) * (0.88 + 0.12 * sstep(0.35, 0.7, P.n3(x * 0.7 + 90, z * 0.7 - 40)));   // (the plain's grass: straw-green, paler and browner in patches)
          if (dry > 0) { const q = sstep(0.3, 0.75, P.n1(x * 0.9 - 210, z * 0.9 + 75));
            c[0] = lerp(c[0], lerp(1.72, 1.96, q) * v, dry); c[1] = lerp(c[1], lerp(1.08, 1.17, q) * v, dry); c[2] = lerp(c[2], lerp(1.42, 1.7, q) * v, dry); }
          const bare = sstep(0.62, 0.8, P.n1(x * 1.2 + 40, z * 1.2 - 510)) * (gr + mt) * far * 0.7;   // (the pale grey-brown earth of the plain bare in patches)
          if (bare > 0) { c[0] = lerp(c[0], 1.72 * v, bare); c[1] = lerp(c[1], 1.36 * v, bare); c[2] = lerp(c[2], 1.3 * v, bare); }
          if (mt > 0) { const t = mt * 0.6 * far; c[0] = lerp(c[0], 1.08 * v, t); c[1] = lerp(c[1], 1.0 * v, t); c[2] = lerp(c[2], 0.78 * v, t); }   // (the monte's floor: dust and fallen leaves under the thorny scrub)
          if (fd > 0) { const t = fd * far; const q = field(x, z, P); c[0] = lerp(c[0], q[0] * v, t); c[1] = lerp(c[1], q[1] * v, t); c[2] = lerp(c[2], q[2] * v, t); }
          if (se > 0) { const t = se * 0.8 * far; c[0] = lerp(c[0], 1.75 * v, t); c[1] = lerp(c[1], 1.3 * v, t); c[2] = lerp(c[2], 2.1 * v, t); }
          if (LY != null) { const mud = sstep(1.6, 0.4, nrDem(x, z) - LY) * far;   // (the lake's shore: grey-brown mud down to the water)
            if (mud > 0) { c[0] = lerp(c[0], 1.5 * v, mud); c[1] = lerp(c[1], 1.18 * v, mud); c[2] = lerp(c[2], 1.12 * v, mud); } }
        };
      } },
  });
  World.keep('NR', 'riohondo');   // (its grids kept between its builds; World.build frees the others')
  World.ext.riohondo = (scene, tex, opts) => World.ext.rbring(scene, tex, opts);   // (the shared builder: js/world-rbring.js)
})();
