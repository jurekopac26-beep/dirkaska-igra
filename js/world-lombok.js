/* =========================================================================
   WORLD — Lombok, Indonezija (theme 'lombok'): the circuit by the beaches of the south coast of Lombok near Kuta, its own parts on the
   shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.lombok) goes on API.rbLook;
   World.ext.lombok builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A14), the track: docs/proge/lombok.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.ground, LK.fl, LK.colMod, LK.pad, LK.padTrees): the streams of the plain in shallow swales
   (def.sk.str: OpenStreetMap) with their beds, the culverts' concrete headwalls and the bridges' parapets, the trees of the coastal plain (coconut palms, the broadleaf
   trees, the bushes of the dry scrub: lbTreeGeo), the plain's grass straw-green at the end of the dry season with the red earth bare in
   patches and the circuit's watered lawns green by the track (the ground's own material with its grain, clods and ragged edges: lbGround;
   tussocks of dry grass thick over the open land: lbVeg), the sand of the beaches, the sea to the south with the surf along the shore
   (def.sk.sea: its level, the terrain's sea lowered under it), the hills on the horizon (def.far: Riverside's rsFar), the service roads and
   the dirt tracks round the circuit (def.sk.svc, sk.trk: OpenStreetMap) as plain asphalt and earth on the ground, the paved car parks
   (def.sk.park: OpenStreetMap), the bare grey belt round the circuit and the green ground (def.sk.tla: Sentinel-2), the long building past
   the end of the pit lane and ten more (def.sk.bld: OpenStreetMap), the paddock building's front (def.sk.pb), the helipads, the observation deck and the
   fences (LB_HELI, LB_STOLP, LB_OGR: OpenStreetMap), the Indonesian flag among the fans' flags, red turn numbers. Only place names on its
   boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { Chunks, GB, IChunks, NRC, RB, TAU, addShore, atSf, box, brookMat, clamp, cyl, ico, lerp, nrDem, nrDist, nrGH, nrGround, nrLC, nrLCf, nrNear, puff, rng, shoreBand, sstep, waterMat, waterline } = API;
  // the text boards: place names (the island, the village by the circuit, the country, the province's towns and villages, the bays, the hill
  // and the cape by the circuit, the volcano), the grandstands' names (def.stands), the start line's, the DRS boards
  const LB_BAN = [['LOMBOK', '#ce1126', '#fff', '#fff'], ['KUTA', '#0f3d5e', '#fff', '#ce1126'], ['START · FINIS', '#16181c', '#fff', '#ce1126'], ['INDONESIA', '#ce1126', '#fff', '#fff'],
    ['PRAYA', '#0f3d5e', '#fff', '#fff'], ['PUJUT', '#1f6f8b', '#fff', '#fff'], ['SEGER', '#1f6f8b', '#fff', '#ce1126'], ['SENGKOL', '#2b4a2e', '#fff', '#fff'],
    ['GERUPUK', '#0f3d5e', '#fff', '#ce1126'], ['MERESE', '#2b4a2e', '#fff', '#ce1126'], ['TANJUNG', '#1f6f8b', '#fff', '#fff'], ['RINJANI', '#2b4a2e', '#fff', '#fff'],
    ['DRS', '#101114', '#fff', '#39c84a']];
  const LB_AT = { num: 0, brake: 17, ban: 20, rbr: 20, spielberg: 21 };   // atlas cells: the 17 turn numbers, the braking boards, the banners
  const LB_SHIRTS = [[0.84, 0.08, 0.12], [0.95, 0.95, 0.93], [0.8, 0.07, 0.12], [0.13, 0.13, 0.15], [0.16, 0.2, 0.36], [0.42, 0.44, 0.48], [0.97, 0.8, 0.14], [0.12, 0.42, 0.62],
    [0.92, 0.92, 0.9], [0.55, 0.42, 0.3], [0.18, 0.5, 0.3], [0.86, 0.1, 0.16]];   // the fans' shirts in the tropics: lots of red and white, black, navy and grey, a few yellow, blue and green
  const ID = [[0.81, 0.07, 0.12], [0.96, 0.96, 0.95]];   // the Indonesian flag: red over white

  // ---- the trees (unit height 1, instanced; LK.woods): 0 a coconut palm (a slender ringed trunk leaning a little, a crown of drooping
  //      fronds, both faces), 1 a broadleaf tree of the dry tropics (a short trunk, a wide crown of soft clumps in two tiers), 2 a bush of the
  //      scrub (low grey-green clumps); far from the road (k >= 3) plainer ----
  function lbTreeGeo(kind, far) {
    const g = new GB(), R = rng(7331 + kind * 7 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.52, 0.45, 0.36], barkD = [0.41, 0.35, 0.28];
    if (kind === 0) {
      const lean = 0.06, seg = far ? 2 : 4;
      for (let s = 0; s < seg; s++) { const y0 = 0.9 * s / seg, y1 = 0.9 * (s + 1) / seg; cyl(g, lean * y0 * y0, y0, 0, 0.028 - 0.008 * s / seg, y1 - y0 + 0.01, far ? 3 : 5, s % 2 ? bark : barkD, null, 0.028 - 0.008 * (s + 1) / seg); }
      // the crown: feather leaves, each a rib of three pieces rising and then hanging over, with narrow leaflets down both sides of it (far: one long leaflet pair a piece)
      const cx = lean * 0.81, n = far ? 7 : 13, fr = [0.4, 0.5, 0.21], frD = [0.29, 0.38, 0.17], old = [0.52, 0.44, 0.24];
      for (let f = 0; f < n; f++) {
        const a = f * 2.4 + (R() - 0.5) * 0.35, c = Math.cos(a), sn = Math.sin(a), tier = f / (n - 1), L = 0.5 + R() * 0.12, up = 0.13 * (1 - tier), dr = 0.05 + 0.3 * tier, dry = !far && f > n - 3;   // (from the young upright leaves on top to the old hanging ones, the last two browned)
        const at = (t) => [cx + c * L * t * (1 - 0.12 * tier * t), 0.9 + (up * 4 * t * (1 - t * 0.75)) - dr * t * t, sn * L * t * (1 - 0.12 * tier * t)], N = [0.25 * c, 0.94, 0.25 * sn], ca = dry ? old : fr, cb = dry ? old : frD, m = far ? 2 : 5;
        for (let q = 0; q < m; q++) {
          const t0 = 0.08 + 0.92 * q / m, t1 = 0.08 + 0.92 * (q + 1) / m, A = at(t0), B = at(t1), w = (far ? 0.12 : 0.13) * Math.sin(Math.PI * (0.22 + 0.7 * (t0 + t1) / 2)), Q = at(Math.min(1.06, t1 + 0.1));
          for (const sd of [-1, 1]) { const E = [Q[0] - sn * w * sd, Q[1] - w * 0.55, Q[2] + c * w * sd], k = 0.9 + 0.2 * R(), h = [ca[0] * k, ca[1] * k, ca[2] * k], l = [cb[0] * k, cb[1] * k, cb[2] * k];
            const [p, r] = sd > 0 ? [B, E] : [E, B]; g.triN(A, r, p, N, N, N, h, h, h); g.triN(A, p, r, N, N, N, l, l, l); }
        }
      }
      if (!far) for (let q = 0; q < 4; q++) { const a = q / 4 * TAU + 0.5; cyl(g, cx + Math.cos(a) * 0.032, 0.85, Math.sin(a) * 0.032, 0.02, 0.045, 4, [0.45, 0.42, 0.18], [0.5, 0.46, 0.2]); }   // (the coconuts)
    } else if (kind === 1) {
      // a wide, flat, uneven crown on forked boughs: soft clumps on a low dome, light green in the sun, with sprays of leaves breaking its outline
      cyl(g, 0, -0.02, 0, 0.045, 0.36, far ? 4 : 5, barkD, null, 0.034);
      const LF = [[0.27, 0.36, 0.16], [0.33, 0.41, 0.19], [0.38, 0.44, 0.22], [0.3, 0.38, 0.18]], cl = [], nc = far ? 3 : 7;
      for (let q = 0; q < nc; q++) { const a = q * 2.4 + R() * 0.5, d = (far ? 0.22 : 0.34) * Math.sqrt((q + 0.2) / nc); cl.push([Math.cos(a) * d, 0.8 - d * d * 1.5 + (R() - 0.5) * 0.09, Math.sin(a) * d, (far ? 0.3 : 0.19) + R() * 0.05]); }
      if (!far) for (let q = 0; q < 4; q++) { const [x, y, z] = cl[q + 3], u = Math.hypot(x, z) || 1, w = 0.018;   // (the boughs)
        for (const [ex, ez] of [[-z / u, x / u], [z / u, -x / u]]) g.triO([ex * w, 0.32, ez * w], [-ex * w, 0.32, -ez * w], [x, y, z], barkD, [x / 2 - ex, 0.3, z / 2 - ez]); }
      cl.forEach(([x, y, z, r], q) => { const col = LF[q % 4]; puff(g, x, y, z, r, 0.68, col, R, 0.3, 0.62, 1.2, !far);
        if (!far) for (let e = 0; e < 11; e++) { const a = R() * TAU, b = R() * 1.5 - 0.45, cb = Math.cos(b), n = [Math.cos(a) * cb, Math.sin(b), Math.sin(a) * cb], P = [x + n[0] * r * 0.88, y + n[1] * r * 0.6, z + n[2] * r * 0.88], l = r * (0.3 + R() * 0.25), t = R() * TAU, ux = Math.cos(t) * l * 0.55, uz = Math.sin(t) * l * 0.55, k = 0.8 + 0.45 * Math.max(0, n[1]) + R() * 0.15, cc = [col[0] * k, col[1] * k, col[2] * k];
          const A = [P[0] + ux, P[1] - l * 0.2, P[2] + uz], B = [P[0] - ux, P[1] - l * 0.1, P[2] - uz], C = [P[0] + n[0] * l, P[1] + n[1] * l * 0.7 + l * 0.1, P[2] + n[2] * l], N = [n[0] * 0.6, 0.75, n[2] * 0.6];
          g.triN(A, B, C, N, N, N, cc); g.triN(A, C, B, N, N, N, cc); } });
    } else {
      const cl = far ? [[0, 0.45, 0, 0.5, 0.8]] : [[0.12, 0.42, 0.05, 0.4, 0.8], [-0.18, 0.38, -0.06, 0.36, 0.8], [0.02, 0.44, -0.2, 0.33, 0.85], [-0.03, 0.33, 0.24, 0.29, 0.8]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, q % 2 ? [0.33, 0.36, 0.19] : [0.38, 0.4, 0.22], R, 0.28, 0.6, 1.12, false));
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // on the land cover (0 the grass and the bare earth, 1 the trees, 2 the scrub, 3 the villages and the car parks): the groves broadleaf trees
  // and palms with bushes under them; the scrub bushes, a tree here and there; lone palms, trees and bushes on the open plain; palms by the houses
  const LB_WOODS = {
    n: 3, geo: (k) => lbTreeGeo(k % 3, k >= 3), cr: [0.3, 0.44, 0.42], p: [0.012, 0.6, 0.32, 0.03],
    pick(cl, R, far) {   // (the heights: the canopy height model's by the circuit, 3 m and up: median 5 m, a tenth over 9 m, the tallest 11-16 m)
      const r = R(), r2 = R(), r3 = R();
      const sp = cl === 1 ? (r < 0.45 ? 1 : r < 0.8 ? 0 : 2) : cl === 2 ? (r < 0.85 ? 2 : r < 0.95 ? 1 : 0) : cl === 3 ? (r < 0.7 ? 0 : 1) : r < 0.4 ? 0 : r < 0.6 ? 1 : 2;
      let h = sp === 0 ? 6 + r2 * 7 : sp === 1 ? 3.8 + 7 * Math.pow(r2, 1.6) : 1.4 + r2 * 1.8; if (far) h *= 1.06;
      return [sp, h, h * (sp === 0 ? 0.42 + r3 * 0.12 : sp === 1 ? 1.05 + r3 * 0.3 : 1.3 + r3 * 0.4)];
    },
  };

  // the service roads and the dirt tracks round the circuit (def.sk.svc, sk.trk: OSM's highway=service and =track): plain asphalt 5 m wide
  // and compacted red-brown earth 3.5 m wide on the ground, three points across every 4 m (the terrain under it), 8 cm over it and drawn over
  // it, right up to the barriers and never inside them (no gates: OSM maps none), the trees and the people off them
  const LB_WG = 0.2;   // (the asphalt ends this far past the barrier's line, m)
  function lbInside(x, z) {   // between the barriers' own lines (nrNear's metres past them run up to 3 m short where a run-off widens fast)
    const T = API.T, N = T.N, tri = (ax, az, bx, bz, cx, cz) => { const p = (bx - ax) * (z - az) - (bz - az) * (x - ax), q = (cx - bx) * (z - bz) - (cz - bz) * (x - bx), r = (ax - cx) * (z - cz) - (az - cz) * (x - cx); return (p >= 0 && q >= 0 && r >= 0) || (p <= 0 && q <= 0 && r <= 0); };
    for (let i = 0; i < N; i++) {
      if (Math.abs(x - T.px[i]) > 60 || Math.abs(z - T.pz[i]) > 60) continue;
      const j = (i + 1) % N, a = -T.bl[i] - LB_WG, b = T.br[i] + LB_WG, c = -T.bl[j] - LB_WG, d = T.br[j] + LB_WG;
      const ax = T.px[i] + T.nx[i] * a, az = T.pz[i] + T.nz[i] * a, bx = T.px[i] + T.nx[i] * b, bz = T.pz[i] + T.nz[i] * b, cx = T.px[j] + T.nx[j] * c, cz = T.pz[j] + T.nz[j] * c, dx = T.px[j] + T.nx[j] * d, dz = T.pz[j] + T.nz[j] * d;
      if (tri(ax, az, bx, bz, dx, dz) || tri(ax, az, dx, dz, cx, cz)) return true;
    }
    return false;
  }
  // a way's colour at a point: worn in patches, its edges paler with the dust blown over them (Sentinel-2: the service roads and the dirt tracks pale beige)
  function lbDust(c, x, z, edge) {
    const P = API.NR, n = 0.86 + 0.28 * P.n3(x * 1.1 + 40, z * 1.1 - 90), t = (edge ? 0.55 : 0.12) * (0.6 + 0.8 * P.n5(x * 0.8 - 30, z * 0.8 + 60));
    return [lerp(c[0], 1.3, t) * n, lerp(c[1], 1.18, t) * n, lerp(c[2], 1.0, t) * n];
  }
  // a way's bends rounded (OSM draws them with a few points: a road with corners): each corner of 12 to 100 degrees becomes an arc cut back up to
  // 9 m along its two pieces, no more than 45 % of either (90 % towards a bridge's end, def.sk.brg, which is not rounded itself); the bridges' own points as they are
  function lbRound(p) {
    const br = lbPolys((API.T.def.sk || {}).brg || [], 0), out = [p[0]], onBr = (x, z) => br.some(({ p: b }) => b.some(([u, v]) => Math.hypot(u - x, v - z) < 0.5));
    for (let q = 1; q + 1 < p.length; q++) {
      const [ax, az] = p[q - 1], [x, z] = p[q], [bx, bz] = p[q + 1], la = Math.hypot(ax - x, az - z), lb = Math.hypot(bx - x, bz - z), cs = la && lb ? -((ax - x) * (bx - x) + (az - z) * (bz - z)) / (la * lb) : 1;
      if (cs > 0.978 || cs < -0.17 || onBr(x, z)) { out.push(p[q]); continue; }
      const d = Math.min(9, la * (onBr(ax, az) ? 0.9 : 0.45), lb * (onBr(bx, bz) ? 0.9 : 0.45)), A = [x + (ax - x) * d / la, z + (az - z) * d / la], B = [x + (bx - x) * d / lb, z + (bz - z) * d / lb], n = Math.max(2, Math.ceil(d / 2));
      for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; out.push([u * u * A[0] + 2 * u * t * x + t * t * B[0], u * u * A[1] + 2 * u * t * z + t * t * B[1]]); }
    }
    out.push(p[p.length - 1]); return out;
  }
  // the ways as they are drawn (metres, game's frame): two ways whose ends alone meet at a point are one road (OSM cuts a road where a tag changes), then lbRound
  function lbRoads(S) {
    const W = lbPolys(S, 0).map((o) => o.p.map((q) => [q[0], q[1]])), key = (q) => q[0].toFixed(1) + ',' + q[1].toFixed(1), cnt = new Map();
    for (const p of W) p.forEach((q, i) => cnt.set(key(q), (cnt.get(key(q)) || 0) + (i && i < p.length - 1 ? 2 : 1)));   // (a point in the middle of a way counts as two: a junction)
    for (let a = 0; a < W.length; a++) for (let b = a + 1; b < W.length; b++) {
      const A = W[a], B = W[b]; let C = null; const k = (p, e) => key(e ? p[p.length - 1] : p[0]);
      for (const [ea, eb] of [[1, 0], [1, 1], [0, 0], [0, 1]]) if (!C && k(A, ea) === k(B, eb) && cnt.get(k(A, ea)) === 2 && k(A, 0) !== k(A, 1) && k(B, 0) !== k(B, 1)) { const u = ea ? A : A.slice().reverse(), v = eb ? B.slice().reverse() : B; C = u.concat(v.slice(1)); }
      if (C) { W[a] = C; W.splice(b, 1); b = a; }
    }
    return W.map((p) => (p.length > 2 ? lbRound(p) : p));
  }
  function lbWays({ root, exclPush, CR }, S, HW, col, map, name, st, more) {   // (more: other slabs into the same mesh)
    const rb = new RB(true), sk = API.T.def.sk || {}, ALL = [sk.svc || [], sk.trk || []].flatMap((q) => lbPolys(q, 0).map((o) => o.p));
    const dead = (e) => {
      const N = API.nrNear(e[0], e[1]), q = N.i >= 0 ? API.T.pitAt((N.i + 0.5) * API.T.ds) : null; let c = 0;
      if (N.i >= 0 && (N.dd < 2 || (q && N.lat * q.sd > 0 && Math.abs(N.lat) < q.lout + 4))) return false;   // (it meets the circuit or the pit lane)
      for (const a of ALL) for (let q = 0; q + 1 < a.length; q++) if (lbSegD(e[0], e[1], a[q][0], a[q][1], a[q + 1][0], a[q + 1][1]) < 3) { c++; break; } return c < 2; };   // (a way's end with no other way at it: rounded and under dust, no straight cut)
    for (const p of lbRoads(S)) {
      const n = p.length, D = [dead(p[0]) ? p[0] : null, dead(p[n - 1]) ? p[n - 1] : null], toEnd = (x, z) => { let d = 1e9; for (const e of D) if (e) d = Math.min(d, Math.hypot(x - e[0], z - e[1])); return d; };
      const pts = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
      pts.push(p[n - 1]);
      for (const e of [1, 0]) if (D[e] && pts.length > 1) { const a = e ? pts.length - 2 : 0, A = pts[a], B = pts[a + 1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), f = [0.15, 0.6, 1.3, 2.3].filter((d) => d < l - 0.4).map((d) => (e ? 1 - d / l : d / l)).sort((u, v) => u - v); pts.splice(a + 1, 0, ...f.map((t) => [lerp(A[0], B[0], t), lerp(A[1], B[1], t)])); }
      // (rows every 4 m, every metre by the barriers: there a row's points inside them are drawn back onto the barrier's line, and the last row lies along it)
      const free = (x, z) => { const nn = nrNear(x, z); return nn.i < 0 || nn.dd > LB_WG || !lbInside(x, z); };
      const cut = (x, z, nx, nz) => {   // (a row's three offsets across, clipped at the barrier; null: all of it inside)
        const o = [-HW, 0, HW], f = o.map((e) => free(x + nx * e, z + nz * e)); if (f[0] && f[1] && f[2]) return o;
        if (!f[0] && !f[1] && !f[2]) return null;
        const j = f[1] ? 1 : f[0] ? 0 : 2;
        return o.map((e, i) => { if (f[i]) return e; let u = o[j], v = e; for (let t = 0; t < 7; t++) { const w = (u + v) / 2; if (free(x + nx * w, z + nz * w)) u = w; else v = w; } return u; });
      };
      const at = pts.map(([x, z], q) => { const a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1, nn = nrNear(x, z); return [x, z, -dz / dl, dx / dl, nn.i >= 0 && nn.dd < 5 + HW]; });   // ((nx, nz): the way's right)
      const mix = (a, b, t) => { const nx = lerp(a[2], b[2], t), nz = lerp(a[3], b[3], t), l = Math.hypot(nx, nz) || 1; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), nx / l, nz / l]; };
      let prev = -1, along = 0, last = null, off = null, mark = -9;
      const put = (c, o, s, m) => {   // (one row: the point and its right, the offsets, the metres along the way; m: keep the trees and the people off it)
        const de = toEnd(c[0], c[1]), wd = de < HW ? Math.max(0.12, Math.sqrt(1 - (1 - de / HW) ** 2)) : 1, du = 0.85 * sstep(9, 0.5, de); if (wd < 1) o = o.map((e) => e * wd);
        const r = rb.row(o.map((e) => { const px = c[0] + c[2] * e, pz = c[1] + c[3] * e; return [px, nrGround(px, pz) + 0.08, pz]; }), o.map((e) => { const k = lbDust(col, c[0] + c[2] * e, c[1] + c[3] * e, Math.abs(e) > 0.1); return [lerp(k[0], 1.42, du), lerp(k[1], 1.3, du), lerp(k[2], 1.08, du)]; }), o.map((e) => [(e + HW) / 4, s / 4]));
        if (prev >= 0) rb.link(prev, r, 0, 2); prev = r;
        if (m || s - mark >= 3) { exclPush(c[0], c[1], HW + 1.5); st.way.push(c[0], c[1], HW); mark = s; }   // (every 4 m: circles 8 m apart left gaps, with trees on the way in them)
      };
      const edge = (a, b, s, l) => {   // (between a row outside, a, and one inside, b: the last one with anything of it outside)
        let u = 0, v = 1; for (let t = 0; t < 7; t++) { const w = (u + v) / 2, c = mix(a, b, w); if (cut(c[0], c[1], c[2], c[3])) u = w; else v = w; }
        const c = mix(a, b, u); put(c, cut(c[0], c[1], c[2], c[3]) || [0, 0, 0], s + l * u, true); };
      for (let q = 0; q < at.length; q++) {
        const A = at[Math.max(0, q - 1)], B = at[q], l = Math.hypot(B[0] - A[0], B[1] - A[1]), m = q && (A[4] || B[4]) ? Math.max(1, Math.ceil(l)) : 1;
        for (let t = 1; t <= m; t++) {
          const c = t === m ? B : mix(A, B, t / m), o = cut(c[0], c[1], c[2], c[3]), s = along + l * t / m, d = l / m;
          if (o && last && !off) { prev = -1; edge(c, last, s, -d); put(c, o, s); } else if (o) put(c, o, s, t === m); else { if (off) edge(last, c, s - d, d); prev = -1; }
          last = c; off = o;
        }
        along += l; if (!off) continue;
        const nn = nrNear(B[0], B[1]); if (q % 2 === 0 && nn.i >= 0 && nn.dd < 70) CR.avoid(B[0], B[1], HW + 0.5);
        st.road += 4;
      }
    }
    if (more) more(rb);
    if (rb.empty) return;
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    for (const g of lbKosi(rb.geometry(), 640)) { const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m); }
  }
  // An indexed geometry cut into squares of the ground (its triangles by their middles, the vertices with their finished normals as they are):
  // the ways lie all over the plain, and as one mesh all of them were drawn wherever the camera looked
  function lbKosi(g, S) {
    const A = g.attributes, I = g.index.array, P = A.position.array, K = new Map(), out = [];
    for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3, b = I[k + 1] * 3, c = I[k + 2] * 3, key = Math.floor((P[a] + P[b] + P[c]) / 3 / S) + ',' + Math.floor((P[a + 2] + P[b + 2] + P[c + 2]) / 3 / S);
      let L = K.get(key); if (!L) K.set(key, L = []); L.push(I[k], I[k + 1], I[k + 2]); }
    for (const L of K.values()) {
      const nov = new Map(), od = [], ix = L.map((v) => { let q = nov.get(v); if (q == null) { nov.set(v, q = od.length); od.push(v); } return q; }), h = new THREE.BufferGeometry();
      for (const nm of Object.keys(A)) { const T = A[nm], s = T.itemSize, arr = new Float32Array(od.length * s); od.forEach((v, q) => { for (let e = 0; e < s; e++) arr[q * s + e] = T.array[v * s + e]; }); h.setAttribute(nm, new THREE.BufferAttribute(arr, s)); }
      h.setIndex(ix); h.computeBoundingSphere(); out.push(h);
    }
    g.dispose(); return out;
  }

  // ---- the streams (def.sk.str: OSM's waterway=stream, [points, culvert (1: in its pipe under a road, 0: open), x, z, ...]) in shallow
  //      swales cut into the plain (LK.pad: LB_DEEP deep, a flat bottom 2 * LB_R1 wide, 2 * LB_R at the top; narrower toward the barriers,
  //      none within 1.5 m past them, under the grandstands and their concourses, end paths and gates, or by the service roads and dirt
  //      tracks, which cross them on low embankments; ending at the culverts' mouths), their beds (LB_STR), concrete headwalls at the
  //      culverts' mouths, low parapets where the roads cross them on bridges (def.sk.brg: OSM's bridge=yes) ----
  const LB_STR = 'c';   // (the user's choice, 24 Dec 2026; a a dry bed of sand and pebbles at the end of the dry season, damp edges; b a trickle of brown water on a muddy bed; c the trickle, greener banks, bushes)
  const LB_R = 12, LB_R1 = 3.5, LB_DEEP = 1, LB_C = 16, LB_NONE = [];
  const lbKey = (ci, cj) => (ci + 2048) * 4096 + (cj + 2048);
  const lbHash = () => { const m = new Map(); return {
    add(x0, z0, x1, z1, v) { for (let i = Math.floor(x0 / LB_C); i <= Math.floor(x1 / LB_C); i++) for (let j = Math.floor(z0 / LB_C); j <= Math.floor(z1 / LB_C); j++) { const k = lbKey(i, j); let a = m.get(k); if (!a) m.set(k, a = []); a.push(v); } },
    at(x, z) { return m.get(lbKey(Math.floor(x / LB_C), Math.floor(z / LB_C))) || LB_NONE; } }; };
  const lbPolys = (S, hd) => { const o = []; for (let k = 0; k < S.length;) { const n = S[k], c = hd ? S[k + 1] : 0, p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + hd + q * 2], S[k + 2 + hd + q * 2]]); k += 1 + hd + n * 2; o.push({ p, c }); } return o; };
  const lbRes = (p, step) => { const o = []; for (let q = 0; q + 1 < p.length; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let t = 0; t < m; t++) o.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); } o.push(p[p.length - 1]); return o; };
  const lbSegD = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, t = l2 > 0 ? clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1) : 0; return Math.hypot(x - ax - dx * t, z - az - dz * t); };
  const lbHs = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
  let LBC = null;
  function lbCoast() {   // once per track definition: the beaches' sand, the cliffs' rock and the tidal bay's mud on a 5 m raster from OSM's outlines (def.sk.beach, def.sk.cliff, def.sk.mud)
    const def = API.T.def; if (LBC && LBC.def === def) return LBC.at;
    const sk = def.sk || {}, B = lbPolys(sk.beach || [], 0).map((o) => o.p), K = lbPolys(sk.cliff || [], 0).map((o) => o.p), F = lbPolys(sk.mud || [], 0).map((o) => o.p), C = 5, E = 24;
    let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
    for (const p of B.concat(K, F)) for (const [x, z] of p) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    if (x0 > x1) { LBC = { def, at: null }; return null; }
    x0 -= E; z0 -= E; const nx = Math.ceil((x1 + E - x0) / C) + 1, nz = Math.ceil((z1 + E - z0) / C) + 1, sand = new Float32Array(nx * nz), rock = new Float32Array(nx * nz), mud = new Float32Array(nx * nz);
    const cells = (ax, az, bx, bz, f) => { for (let j = Math.max(0, Math.floor((az - z0) / C)); j <= Math.min(nz - 1, Math.ceil((bz - z0) / C)); j++) for (let i = Math.max(0, Math.floor((ax - x0) / C)); i <= Math.min(nx - 1, Math.ceil((bx - x0) / C)); i++) f(j * nx + i, x0 + i * C, z0 + j * C); };
    for (const [A, L] of [[sand, B], [mud, F]]) for (const p of L) {   // (the sand, the mud: soft 4 m round the outline)
      let ax = 1e9, az = 1e9, bx = -1e9, bz = -1e9; for (const [x, z] of p) { ax = Math.min(ax, x); az = Math.min(az, z); bx = Math.max(bx, x); bz = Math.max(bz, z); }
      cells(ax - 5, az - 5, bx + 5, bz + 5, (k, x, z) => { let ins = false, d = 1e9;
        for (let q = 0, r = p.length - 1; q < p.length; r = q++) { const [qx, qz] = p[q], [rx, rz] = p[r];
          if ((qz > z) !== (rz > z) && x < (rx - qx) * (z - qz) / (rz - qz) + qx) ins = !ins; d = Math.min(d, lbSegD(x, z, qx, qz, rx, rz)); }
        A[k] = Math.max(A[k], sstep(-4, 4, ins ? d : -d)); }); }
    for (const p of K) for (let q = 0; q + 1 < p.length; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1];   // (the rock: the cliff's face and 14 m round it, fading out by 22 m)
      cells(Math.min(ax, bx) - 22, Math.min(az, bz) - 22, Math.max(ax, bx) + 22, Math.max(az, bz) + 22, (k, x, z) => { rock[k] = Math.max(rock[k], sstep(22, 12, lbSegD(x, z, ax, az, bx, bz))); }); }
    const bl = (A, k, fu, fw) => lerp(lerp(A[k], A[k + 1], fu), lerp(A[k + nx], A[k + nx + 1], fu), fw);
    const at = (x, z, o) => { const u = (x - x0) / C, w = (z - z0) / C, i = Math.floor(u), j = Math.floor(w); o[0] = o[1] = o[2] = 0;   // (o: [sand, rock, mud], 0..1)
      if (i < 0 || j < 0 || i >= nx - 1 || j >= nz - 1) return o; const k = j * nx + i; o[0] = bl(sand, k, u - i, w - j); o[1] = bl(rock, k, u - i, w - j); o[2] = bl(mud, k, u - i, w - j); return o; };
    LBC = { def, at }; return at;
  }
  // the ground's classes (def.sk.tla: Sentinel-2, 10 m cells, run lengths in base 64; 1 bare grey ground: asphalt or gravel, 2 bare red earth, 3 green):
  // at(x, z, k): how much of class k is here (0..1, soft over a cell); null without the data. Once per track definition
  const LB_64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let LBT = null;
  function lbTla() {
    const def = API.T.def; if (LBT && LBT.def === def) return LBT.at;
    const L = (def.sk || {}).tla; if (!L) { LBT = { def, at: null }; return null; }
    const len = L.nx * L.nz, g = new Uint8Array(len);
    for (let p = 0, k = 0; k < len;) { const v = LB_64.indexOf(L.rle[p++]); let n = (v & 15) + 1; if ((v & 15) === 15) { let e; do { e = LB_64.indexOf(L.rle[p++]); n += e; } while (e === 63); } g.fill(v >> 4, k, Math.min(len, k + n)); k += n; }
    const is = (i, j, k) => (i >= 0 && j >= 0 && i < L.nx && j < L.nz && g[j * L.nx + i] === k ? 1 : 0);
    const at = (x, z, k) => { const u = (x - L.x0) / L.cell - 0.5, w = (z - L.z0) / L.cell - 0.5, i = Math.floor(u), j = Math.floor(w); return lerp(lerp(is(i, j, k), is(i + 1, j, k), u - i), lerp(is(i, j + 1, k), is(i + 1, j + 1, k), u - i), w - j); };
    LBT = { def, at }; return at;
  }
  let LBS = null, lbPad0 = null;
  API.sync.push(() => { LBS = null; lbPad0 = null; LBT = null; });   // (free the last build's grids at the next build, whichever world it is: O-1-31, 5)
  function lbStrPrep() {   // once per track definition (the terrain grid is kept between builds: the same swales every time)
    const T = API.T, def = T.def; if (LBS && LBS.def === def) return LBS;
    const sk = def.sk || {}, L = T.len, sAt = (d) => (((T.startS + d) % L) + L) % L;
    const all = lbPolys(sk.str || [], 1), ways = lbHash(), stands = lbHash(), pads = lbHash(), samp = lbHash(), segs = [];
    for (const [S, hw] of [[sk.svc || [], 2.5], [sk.trk || [], 1.75]]) for (const p of lbRoads(S)) for (let q = 0; q + 1 < p.length; q++) {   // (the ways as drawn, their half widths: lbWays')
      const s = [p[q][0], p[q][1], p[q + 1][0], p[q + 1][1], hw], e = hw + 5; segs.push(s);
      ways.add(Math.min(s[0], s[2]) - e, Math.min(s[1], s[3]) - e, Math.max(s[0], s[2]) + e, Math.max(s[1], s[3]) + e, s); }
    const wayF = (x, z) => { let f = 1; for (const [ax, az, bx, bz, hw] of ways.at(x, z)) f = Math.min(f, sstep(hw + 1, hw + 5, lbSegD(x, z, ax, az, bx, bz))); return f; };
    const wayGap = (x, z) => { let g = 1e9; for (const [ax, az, bx, bz, hw] of ways.at(x, z)) g = Math.min(g, lbSegD(x, z, ax, az, bx, bz) - hw); return g; };
    const RS = LB_R + 4, foot = (x, z) => stands.add(x - RS, z - RS, x + RS, z + RS, [x, z]);
    const strip = (x0, z0, ux, uz, len, hw) => { const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l; for (let a = -4; a <= len + 4; a += 3) for (let w = -hw - 4; w <= hw + 4; w += 3) foot(x0 + ux * a - uz * w, z0 + uz * a + ux * w); };
    for (const [sa, sb, side, rows, , secs, , , front] of def.stands || []) {   // (the grandstands' footprints and 4 m round them: their rows from the barrier out, World.people's concourse behind them with its kiosks and toilets, its paths off their ends and out to their gates, which follow the ground)
      const bk = (d) => { const s = sAt(d), i = T.idx(s); return [s, Math.max((side > 0 ? T.br[i] : T.bl[i]) + 2.6, front || 0) + rows * 0.95]; };   // (its back row)
      const pt = (d, o) => { const [s, f] = bk(d); return atSf(s, side * (f + o)); }, out = (d) => { const a = pt(d, 0), b = pt(d, 1); return [b[0] - a[0], b[1] - a[1]]; };
      for (let d = sa - 2; d <= sb + 2; d += 3) { const [s, f] = bk(d); for (let g = f - rows * 0.95 - 12; g <= f + 10; g += 3) { const [x, z] = atSf(s, side * g); pads.add(x - 3, z - 3, x + 3, z + 3, [x, z]); } }   // (its concrete, before and behind it: no growth on it)
      for (let d = sa - 16; d <= sb + 16; d += 4) { const [s, f] = bk(d); for (let g = f - rows * 0.95 - 4; g <= f + 15; g += 4) { const [x, z] = atSf(s, side * g); foot(x, z); } }
      // its sections (world-rbring's, 3 m apart): World.people joins those whose fronts meet into one stand with its own end paths and gate (mergeChains), so each run of them one maybe
      const n = Math.max(1, secs || 1), sl = (sb - sa) / n, gp = n > 1 ? 3 : 0;
      for (let i = 0; i < n; i++) for (let j = i; j < n; j++) {
        const a = sa + i * sl + gp / 2, b = sa + (j + 1) * sl - gp / 2, p0 = pt(a, 0), p1 = pt(b, 0), cl = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) || 1, tx = (p1[0] - p0[0]) / cl, tz = (p1[1] - p0[1]) / cl;   // (its chord: the way its end paths turn)
        for (const [d, e] of [[a, -1], [b, 1]]) { const [nx, nz] = out(d), [x, z] = pt(d, 3.65); strip(x + tx * e * 5, z + tz * e * 5, tx * e + nx, tz * e + nz, 22, 1.5); }   // (45° out, up to 22 m)
        let tot = 0; const cum = []; for (let d = a; d <= b + 1e-6; d += 2) { if (d > a) { const u = pt(d - 2, 0), v = pt(d, 0); tot += Math.hypot(v[0] - u[0], v[1] - u[1]); } cum.push([d, tot]); }
        const dm = cum.find(([, c]) => c >= tot / 2)[0], [nx, nz] = out(dm), [x, z] = pt(dm, 6.9); strip(x, z, nx, nz, 27, 5.5); }   // (from the middle of its back: up to 26 m, the gate, its ticket booth)
    }
    const standD = (x, z) => { let m = 1e9; for (const [sx, sz] of stands.at(x, z)) m = Math.min(m, Math.hypot(x - sx, z - sz)); return m; };
    const padAt = (x, z) => { for (const [sx, sz] of pads.at(x, z)) if (Math.abs(x - sx) < 3 && Math.abs(z - sz) < 3) return true; return false; };
    const ends = all.map(({ p }) => [p[0], p[p.length - 1]]);
    const join = (k, e) => { const A = ends[k][e]; for (let m = 0; m < all.length; m++) if (m !== k) for (const B of ends[m]) if (Math.hypot(A[0] - B[0], A[1] - B[1]) < 1) return m; return -1; };
    const streams = [], mouths = [];
    all.forEach(({ p, c }, k) => {
      if (c) return;
      const jA = join(k, 0), jB = join(k, 1), pts = lbRes(p, 3), n = pts.length, al = [0];
      let tot = 0; for (let q = 1; q < n; q++) al.push(tot += Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]));
      const cap = (e) => { const m = e ? jB : jA; if (m < 0 || !all[m].c) return null; const a = pts[e ? n - 1 : 0], b = pts[e ? n - 2 : 1], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; return [a[0], a[1], (a[0] - b[0]) / l, (a[1] - b[1]) / l]; };   // (a culvert at that end: its mouth, the way into the pipe)
      const cA = cap(0), cB = cap(1), S = [];
      for (const cp of [cA, cB]) if (cp) mouths.push({ x: cp[0], z: cp[1], ix: -cp[2], iz: -cp[3] });
      for (let q = 0; q < n; q++) {
        const [x, z] = pts[q], nn = nrNear(x, z), dd = nn.i >= 0 ? nn.dd : 1e9, sc = clamp((dd - 1.5) / LB_R, 0, 1);
        const f = (jA >= 0 ? 1 : sstep(0, 12, al[q])) * (jB >= 0 ? 1 : sstep(0, 12, tot - al[q])) * sc * sstep(LB_R, LB_R + 4, standD(x, z));
        const R = LB_R * sc, R1 = LB_R1 * sc, cp = cA && al[q] < 16 ? cA : cB && tot - al[q] < 16 ? cB : null;
        if (f > 0) samp.add(x - R - 4, z - R - 4, x + R + 4, z + R + 4, [x, z, f, R, R1, cp]);
        S.push({ x, z, dd, f, sc, al: al[q] }); }
      streams.push(S); });
    return (LBS = { def, padAt, samp, wayF, wayGap, streams, mouths, segs, brg: lbPolys(sk.brg || [], 0) });
  }
  // where nothing grows and no earth shows: Sentinel-2's bare grey belt, the grandstands' concrete (asked here and by the roadside groups js/world-realizem-bt3.js, js/world-chase-bt46.js);
  // k 2: is the red earth here in the picture?
  API.lbTal = (x, z, k) => { const TL = lbTla(); if (k === 2) return !!TL && TL(x, z, 2) > 0.3; return (!!TL && TL(x, z, 1) > 0.3) || lbStrPrep().padAt(x, z); };
  function lbCarve(x, z, ex) {   // 0..1: how deep the swale is here (ex > 0: the band round it, for the colours); no nrNear (the pad runs inside nrH)
    const S = LBS; if (!S) return 0; let c = 0;
    for (const [sx, sz, f, R, R1, cp] of S.samp.at(x, z)) { const d = Math.hypot(x - sx, z - sz); if (d >= R + ex) continue;
      let v = f * sstep(R + ex, ex ? R1 * 0.6 : R1, d);
      if (cp) { const pr = (x - cp[0]) * cp[2] + (z - cp[1]) * cp[3]; if (pr > 0) v *= sstep(4, 0, pr); }   // (past a culvert's mouth: the bank rises to the plain behind the headwall)
      if (v > c) c = v; }
    return c > 0 ? c * S.wayF(x, z) : 0;
  }
  function lbPad(pad0) { lbPad0 = pad0; lbStrPrep(); return (x, z, h) => { const h0 = pad0(x, z, h); if (h0 !== h) return h0; const c = lbCarve(x, z, 0); return c > 0 ? h - LB_DEEP * c : h; }; }
  function lbWaterMat(U) { const m = brookMat(U), ob = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { ob(sh, r); sh.fragmentShader = sh.fragmentShader.replace('sky * fr * 0.6', 'mix(sky, vec3(0.32, 0.27, 0.18), 0.55) * fr * 0.42'); }; m.customProgramCacheKey = () => 'brook1lb'; return m; }   // (Spa's brook, the sky in it muddier: a trickle of brown water)
  function lbStreams({ root, scen, exclPush, excluded, CR, out }, st) {
    const S = lbStrPrep(), A = LB_STR === 'a', ON = [-2.6, -1.5, 0, 1.5, 2.6], OY = [-0.06, 0.06, 0.08, 0.06, -0.06];
    const CON = [0.76, 0.74, 0.69], CONT = [0.84, 0.82, 0.77], DARK = [0.1, 0.1, 0.09], RS = rng(7351);
    const W = A ? null : new Chunks(512, true), U = { uT: { value: 0 } };
    for (const P of S.streams) {   // the beds (and the water), 5 points across every 3 m on the swale's bottom
      let prev = null, prevW = null, along = 0;
      for (let q = 0; q < P.length; q++) {
        const p = P[q], a = P[Math.max(0, q - 1)], b = P[Math.min(P.length - 1, q + 1)], dx = b.x - a.x, dz = b.z - a.z, dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
        if (q) along += Math.hypot(p.x - P[q - 1].x, p.z - P[q - 1].z);
        if (!(p.f >= 0.2 && p.dd >= 6 && nrDist(p.x, p.z) < 400 && !excluded(p.x, p.z) && S.wayGap(p.x, p.z) >= 0.5)) { prev = prevW = null; continue; }
        const w = p.sc, h = lbHs(p.x, p.z), cur = ON.map((o, j) => { const px = p.x + nx * o * w, pz = p.z + nz * o * w; return [px, nrGround(px, pz) + OY[j], pz]; });
        const bank = A ? [0.42, 0.4, 0.27] : [0.34, 0.36, 0.2], edge = A ? [0.56, 0.5, 0.4].map(v => v * (0.94 + 0.12 * h)) : [0.42, 0.36, 0.26];
        const mid = A ? [0, 1, 2].map(k => lerp([0.74, 0.68, 0.56][k], [0.62, 0.59, 0.53][k], h)) : [0.38, 0.31, 0.22], cols = [bank, edge, mid, edge, bank];
        if (prev) { const g = scen.get(p.x, p.z); for (let j = 0; j < 4; j++) g.quadUp(prev.r[j], prev.r[j + 1], cur[j + 1], cur[j], [prev.c[j], prev.c[j + 1], cols[j + 1], cols[j]]); st.str += 3; }
        prev = { r: cur, c: cols };
        if (W) { const ww = Math.max(0.6, w), wr = [-0.9, 0, 0.9].map(o => { const px = p.x + nx * o * ww, pz = p.z + nz * o * ww; return [px, nrGround(px, pz) + 0.11, pz]; });
          if (prevW) { const g = W.get(p.x, p.z), C0 = [0.4, 0.31, 0.2], C1 = [0.26, 0.2, 0.13], a0 = prevW.al, a1 = along;
            g.quadUp(prevW.r[0], prevW.r[1], wr[1], wr[0], [C0, C1, C1, C0], [[0, a0], [0.5, a0], [0.5, a1], [0, a1]]);
            g.quadUp(prevW.r[1], prevW.r[2], wr[2], wr[1], [C1, C0, C0, C1], [[0.5, a0], [1, a0], [1, a1], [0.5, a1]]); }
          prevW = { r: wr, al: along }; }
      }
    }
    if (W) { W.addTo(root, lbWaterMat(U), false, true); out.dyn.brook = U; }   // (World.update makes it flow, downstream: OSM draws the streams that way)
    const wall = (mx, mz, ix, iz, cM) => {   // a culvert's headwall across the swale's end, its dark opening, wing walls along the sides
      const rot = Math.atan2(ix, -iz), ax = Math.cos(rot), az = Math.sin(rot), g = scen.get(mx, mz);
      const ya = nrGround(mx + ax * 2.3, mz + az * 2.3), yb0 = nrGround(mx - ax * 2.3, mz - az * 2.3), yc = nrGround(mx, mz), yb = Math.min(ya, yb0, yc);
      const top = Math.max(yc + LB_DEEP * cM + 0.45, Math.max(ya, yb0) + 0.4);   // (its top a little above the plain, as by the roads)
      box(g, mx, yb - 0.3, mz, 4.6, top - yb + 0.3, 0.35, rot, CON, CONT);
      box(g, mx + ix * 0.19, yb - 0.05, mz + iz * 0.19, 0.9, Math.min(0.65, LB_DEEP * cM + 0.1) + 0.05, 0.04, rot, DARK, DARK);
      for (const sd of [-1, 1]) { const wx = mx + ax * sd * 2.15 + ix * 0.9, wz = mz + az * sd * 2.15 + iz * 0.9; box(g, wx, Math.min(nrGround(wx, wz), yb) - 0.3, wz, 1.8, top - yb + 0.2, 0.3, rot + Math.PI / 2, CON, CONT); }
      exclPush(mx, mz, 4); CR.avoid(mx, mz, 3); st.culverts++; };
    for (const m of S.mouths) {
      if (S.brg.some(({ p }) => p.some((q, k) => k && lbSegD(m.x, m.z, p[k - 1][0], p[k - 1][1], q[0], q[1]) < 8))) continue;   // (at a bridge: its parapets)
      const nn = nrNear(m.x, m.z), cM = lbCarve(m.x + m.ix * 0.5, m.z + m.iz * 0.5, 0);
      if ((nn.i >= 0 && nn.dd < 2) || S.wayGap(m.x, m.z) < 1 || cM < 0.3) continue;   // (none in the run-offs, on the ways, where the swale is too shallow)
      wall(m.x, m.z, m.ix, m.iz, cM); }
    for (const { p } of S.brg) for (let k = 1; k < p.length; k++) {   // the bridges: low concrete parapets along the road's edges over the stream
      const [ax, az] = p[k - 1], [bx, bz] = p[k], cx = (ax + bx) / 2, cz = (az + bz) / 2, L = Math.hypot(bx - ax, bz - az) || 1, tx = (bx - ax) / L, tz = (bz - az) / L;
      if (!S.streams.some(P => P.some(q => Math.hypot(q.x - cx, q.z - cz) < 6 + L / 2))) continue;
      let hw = 2.5, best = 1e9; for (const [sx0, sz0, sx1, sz1, h] of S.segs) { const d = lbSegD(cx, cz, sx0, sz0, sx1, sz1); if (d < best) { best = d; hw = h; } }
      for (const sd of [-1, 1]) { const px = cx - tz * sd * (hw + 0.3), pz = cz + tx * sd * (hw + 0.3); box(scen.get(px, pz), px, nrGround(px, pz) - 0.12, pz, L + 1, 0.75, 0.25, Math.atan2(tz, tx), CON, CONT); }
      st.bridges++; }
    for (const P of S.streams) P.forEach((p, q) => { if (p.f < 0.05) return; exclPush(p.x, p.z, 3.4 * Math.max(0.5, p.sc)); if (q % 2 === 0 && p.dd < 70) CR.avoid(p.x, p.z, 3); });   // (no trees or people in the beds)
    if (LB_STR === 'c') { const BU = new IChunks(lbTreeGeo(2, false), new THREE.MeshLambertMaterial({ vertexColors: true }), 512);   // bushes along the banks
      for (const P of S.streams) for (let q = 1; q + 1 < P.length; q++) { if (RS() < 0.45) continue;
        const p = P[q], a = P[q - 1], b = P[q + 1], dl = Math.hypot(b.x - a.x, b.z - a.z) || 1, o = (RS() < 0.5 ? -1 : 1) * (3.2 + RS() * 4), x = p.x - (b.z - a.z) / dl * o, z = p.z + (b.x - a.x) / dl * o, nn = nrNear(x, z);
        if (excluded(x, z) || (nn.i >= 0 && nn.dd < 4) || S.wayGap(x, z) < 2 || nrDist(x, z) > 400) continue;
        const h = 1.4 + RS() * 1.8; BU.add(x, nrGround(x, z) - 0.1, z, RS() * TAU, h * (1.3 + RS() * 0.4), h, [0.8, 1.05, 0.8]); exclPush(x, z, 1.5); st.bushes++; }
      BU.addTo(root, false); }
  }

  // the sea (def.sk.sea: y its level, z0 the plane's north edge): one plane south of the coast out past the far clip (north of z0 the land; the
  // terrain hides it where it stands above the water), the surf along the shore (the band at the waterline of the terrain grid: the shallows'
  // colour, the foam); the trees and the people off the water and the beach
  function lbSea({ root, tex, exclPush, out }, st) {
    const S = (API.T.def.sk || {}).sea, G = API.NR && API.NR.G; if (!S || !G) return;
    const Y = S.y, WO = { len: 2.4, amp: 1.1, refl: 0.42, shal: 0.85, lap: 1, surf: 0.85 };
    const D = S.d || 4600, g = new THREE.PlaneGeometry(9000, D, 1, 1).rotateX(-Math.PI / 2);   // (from z0 (the bay to the west) to the south)
    const sea = new THREE.Mesh(g, waterMat(tex, Object.assign({ color: 0x5aaabb }, WO))); sea.position.set(S.x, Y, S.z0 + D / 2); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); sea.name = 'lombok sea'; root.add(sea);
    out.dyn.water = tex.water;
    addShore(root, shoreBand(G.x0, G.z0, G.x0 + (G.nx - 1) * NRC, G.z0 + (G.nz - 1) * NRC, Y + 0.015, waterline(nrGH, G.x0, G.z0, NRC, 0, G.nx - 1, 0, G.nz - 1, Y), 22, { F: 4 }), sea.material, WO);
    for (let j = 0; j < G.nz; j += 3) for (let i = 0; i < G.nx; i += 3) {
      const x = G.x0 + i * NRC, z = G.z0 + j * NRC; if (nrGH(i, j) < Y + 0.8 && nrDist(x, z) < 320) { exclPush(x, z, NRC * 2.3); st.sea++; }
    }
  }

  // the horizon (def.far, Riverside's rsFar): the sea's blue, the plain's dry grass, the wooded hills of the south of the island, in the haze
  // off the sea
  const lbFarCol = (h, d) => {
    const c = h < 1.5 ? [0.34, 0.52, 0.6] : h < 40 ? [0.4, 0.44, 0.26] : h < 160 ? [0.29, 0.38, 0.2] : [0.31, 0.36, 0.22], f = (1 - Math.exp(-d / 22000)) * 0.85;
    return c.map((v, k) => lerp(v, [0.78, 0.84, 0.88][k], f));
  };
  // the far horizon (def.far2, 14-112 km): the forests of the island's middle up to ~2000 m, the bare grey-brown cone of Rinjani above
  // (its scree and ash; the sea to the south), Agung over the strait; a thinner haze than the near rings' (a clear dry-season day)
  const lbFar2Col = (h, d) => {
    const c = h < 1.5 ? [0.36, 0.53, 0.62] : h < 1900 ? [0.25, 0.33, 0.22] : h < 2500 ? [0.36, 0.36, 0.28] : [0.47, 0.43, 0.38], f = (1 - Math.exp(-d / 60000)) * 0.7;
    return c.map((v, k) => lerp(v, [0.74, 0.8, 0.88][k], f));
  };
  // both horizons in one mesh (one draw): far2's curtains 4 % further out than far's furthest (behind them all), its vertices added to far's
  function lbFar(root) {
    const D = API.T.def, m = API.rsFar(root, D.far, 'summer', 6, lbFarCol); if (!D.far2) return m;
    const m2 = API.rsFar(root, D.far2, 'summer', 6, lbFar2Col), g = m.geometry, g2 = m2.geometry, n = g.attributes.position.count;
    const P = Float32Array.from([...g.attributes.position.array, ...g2.attributes.position.array.map((v) => v * 1.04)]);
    const C = Float32Array.from([...g.attributes.aCol.array, ...g2.attributes.aCol.array]), I = [...g.index.array, ...Array.from(g2.index.array, (v) => v + n)];
    const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(P, 3)); ng.setAttribute('aCol', new THREE.BufferAttribute(C, 3)); ng.setIndex(I);
    g.dispose(); m.geometry = ng; root.remove(m2); g2.dispose(); m2.material.dispose(); return m;
  }

  // The plain's own ground (LK.ground: the builder's ground material for the terrain, the verges and the mown bands). Its texture: 256 px,
  // tileable, a fresh one per build (the world owns and frees it): r the dry grass's grain (pale stalks, dark gaps: a speck is a texel or
  // two), g the relief (clods and small tufts as domes, a few mounds: the sun-side emboss and the tint read it), b the bare earth's grit
  // with pale pebbles, a soft blotches (4..16 cells across the tile)
  function lbGTex() {
    const S = 256, d = new Uint8Array(S * S * 4), R = rng(7341);
    const lat = (P, seed) => { const r = rng(seed), v = new Float32Array(P * P); for (let k = 0; k < v.length; k++) v[k] = r();
      return (x, y) => { const a = x * P / S, b = y * P / S, i = Math.floor(a), j = Math.floor(b), fu = a - i, fv = b - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv), at = (p, q) => v[(q % P) * P + (p % P)];
        return lerp(lerp(at(i, j), at(i + 1, j), su), lerp(at(i, j + 1), at(i + 1, j + 1), su), sv); }; };
    const f32 = lat(32, 7342), f64 = lat(64, 7343), f128 = lat(128, 7344), e64 = lat(64, 7345), e128 = lat(128, 7346), a4 = lat(4, 7347), a8 = lat(8, 7348), a16 = lat(16, 7349);
    const H = new Float32Array(S * S), PB = new Float32Array(S * S), G = new Float32Array(S * S);
    const dome = (A, cx, cy, r, h, pw) => { const r0 = Math.ceil(r); for (let dy = -r0; dy <= r0; dy++) for (let dx = -r0; dx <= r0; dx++) { const q = (dx * dx + dy * dy) / (r * r); if (q >= 1) continue;
      const k = (((Math.round(cy) + dy) % S + S) % S) * S + ((Math.round(cx) + dx) % S + S) % S, v = h * Math.pow(1 - q, pw); if (v > A[k]) A[k] = v; } };
    const spot = (A, cx, cy, r, v) => { const r0 = Math.ceil(r); for (let dy = -r0; dy <= r0; dy++) for (let dx = -r0; dx <= r0; dx++) { const q = (dx * dx + dy * dy) / (r * r); if (q >= 1) continue;
      const k = (((Math.round(cy) + dy) % S + S) % S) * S + ((Math.round(cx) + dx) % S + S) % S; A[k] += (v - A[k]) * (1 - q); } };
    for (let k = 0; k < 60; k++) dome(H, R() * S, R() * S, 4 + R() * 3.5, 0.5 + R() * 0.5, 0.7);        // mounds
    for (let k = 0; k < 1500; k++) dome(H, R() * S, R() * S, 1.1 + R() * 2.1, 0.25 + R() * 0.6, 0.8);   // clods and small tufts
    for (let k = 0; k < 900; k++) spot(G, R() * S, R() * S, 0.8 + R() * 1.3, R() < 0.55 ? -0.3 : 0.32);   // the grain's specks: gaps and pale stalks
    for (let k = 0; k < 420; k++) dome(PB, R() * S, R() * S, 1 + R() * 1.5, 0.5 + R() * 0.5, 0.6);   // pale pebbles
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = y * S + x, o = k * 4;
      d[o] = clamp(0.5 + (f64(x, y) - 0.5) * 0.3 + (f128(x, y) - 0.5) * 0.4 + (R() - 0.5) * 0.2 + G[k], 0, 1) * 255;
      d[o + 1] = clamp(0.12 + H[k] * 0.7 + (f128(x, y) - 0.5) * 0.14 + (f32(x, y) - 0.5) * 0.1, 0, 1) * 255;
      d[o + 2] = clamp(0.42 + (e64(x, y) - 0.5) * 0.45 + (e128(x, y) - 0.5) * 0.5 + PB[k] * 0.5, 0, 1) * 255;
      d[o + 3] = clamp(0.5 + (a4(x, y) - 0.5) * 0.9 + (a8(x, y) - 0.5) * 0.55 + (a16(x, y) - 0.5) * 0.3, 0, 1) * 255; }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat, THREE.UnsignedByteType);   // (a DataTexture: a canvas would premultiply the alpha)
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }
  // The ground's look, by the vertex colours' hue (so the seasons' repainting switches it off by itself): the watered lawns keep the shared
  // grassLook's look (the same numbers, its noises from the texture); the dry grass gets blotches, paler straw in patches, and a grit as the
  // gravel hills' ground has (three scales of the texture: 120 m, 23 m turned against the first - a texel 9 cm, what the camera behind the
  // car sees - and 5 m near the car): earth dark between pale clods and tufts, lit from the sun's side; the red earth bare with crisp,
  // ragged edges inside the vertex colours' soft patches
  let lbGT = null;   // (this build's ground texture, for the paint and the soft patches too)
  // On NIZKA and SREDNJA (niz) the same look for less: the wide blotches (a texel half a metre: nothing for the anisotropy to sharpen) and, past
  // 60 m, the finest scale from a copy of the texture without anisotropy; the sun side's two extra reads only where the relief shows
  function lbGround(m, ownTex) {
    const t = lbGT = ownTex(lbGTex()), niz = API.LOD.tier < 2, t1 = niz ? ownTex(t.clone()) : null, nat = API.T.def.grassNat || 0;
    if (t1) { t1.anisotropy = 1; t1.needsUpdate = true; }
    m.userData.grassLook = true;   // (the shared grassLook keeps off this material: its look is done here)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uLbT = { value: t }; if (niz) sh.uniforms.uLbS = { value: t1 }; sh.uniforms.uLbN = { value: nat }; sh.uniforms.uPat = m.userData.uPat || (m.userData.uPat = { value: 1 });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLbW; varying float vLbD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLbW = (modelMatrix * vec4(transformed, 1.0)).xz; vLbD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLbW; varying float vLbD; uniform sampler2D uLbT; uniform float uLbN; uniform float uPat;' + (niz ? ' uniform sampler2D uLbS;' : ''))
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + [
          'float lbE = 0.0;',
          '{ vec3 gc = diffuseColor.rgb, vc = vColor.rgb;',
          '  float gg = clamp((gc.g - max(gc.r, gc.b)) * 8.0, 0.0, 1.0);',
          '  vec2 lbUB = vec2(vLbW.x * 0.8 - vLbW.y * 0.6, vLbW.x * 0.6 + vLbW.y * 0.8) * 0.043;',
          niz ? '  vec4 lA = texture2D(uLbS, vLbW * 0.0083), lB = texture2D(uLbT, lbUB), lC = vLbD < 60.0 ? texture2D(uLbT, vLbW * 0.19) : texture2D(uLbS, vLbW * 0.19);'
            : '  vec4 lA = texture2D(uLbT, vLbW * 0.0083), lB = texture2D(uLbT, lbUB), lC = texture2D(uLbT, vLbW * 0.19);',
          '  float rg = vc.r / max(vc.g, 0.01), bg = vc.b / max(vc.g, 0.01), pale = smoothstep(1.15, 1.3, bg), siv = smoothstep(1.28, 1.76, bg + ((lB.a - 0.5) * 0.5 + (lC.a - 0.5) * 0.4) * smoothstep(1.12, 1.3, bg) * smoothstep(1.3, 1.37, rg));',   // (the edge of the bare grey ground frayed by the grain, no line across the verge; not the sand's)
          '  float dry = smoothstep(0.98, 1.11, rg + (lB.a - 0.5) * 0.1) * (1.0 - pale), rr = clamp((rg - 1.42) / 0.3, 0.0, 1.0) * (1.0 - pale);',
          '  float nearM = 1.0 - smoothstep(90.0, 200.0, vLbD), nearF = 1.0 - smoothstep(22.0, 60.0, vLbD);',
          '  float lw = gg * (1.0 - dry);',
          '  if (lw > 0.0) {',
          '    gc *= mix(1.0, 0.84 + 0.3 * lA.a, lw * uPat);',
          '    gc = mix(gc, gc * vec3(1.12, 1.04, 0.7), lw * smoothstep(0.62, 0.95, lA.a * 0.5 + lB.a * 0.5) * 0.6 * uPat);',
          '    gc *= 1.0 + lw * (lC.a - 0.5) * 0.22 * (1.0 - smoothstep(70.0, 160.0, vLbD));',
          '    if (uLbN > 0.0) { float L = dot(gc, vec3(0.3, 0.59, 0.11)); gc = mix(gc, mix(vec3(L), gc, 0.5) * vec3(1.06, 0.95, 0.82), lw * uLbN); } }',
          '  if (pale > siv) { float L = dot(gc, vec3(0.3, 0.59, 0.11)); gc = mix(gc, L * vec3(1.13, 1.0, 0.8), (pale - siv) * 0.9); }',   // (sand and rock: the grass picture's green out of them too)
          '  if (siv > 0.0) { float L = dot(gc, vec3(0.3, 0.59, 0.11)) * (0.9 + 0.16 * lB.a + 0.1 * lC.r), pr = smoothstep(0.45, 0.75, lB.a * 0.6 + lA.a * 0.25 + lC.a * 0.15);',
          '    L *= 1.0 + (lB.r - 0.5) * 0.24 * nearM + ((lC.r - 0.5) * 0.3 + (lC.g - 0.3) * 0.34) * nearF;',
          '    gc = mix(gc, L * mix(vec3(1.08, 1.0, 0.89), vec3(1.13, 1.01, 0.85), pr), siv * 0.92); }',   // (the bare grey belt and the paved car parks: the grass picture's green taken out, dusty asphalt and gravel)
          '  if (dry > 0.0) {',
          '    float bl = lB.a * 0.6 + lA.a * 0.4;',
          '    gc *= mix(1.0, 0.86 + 0.3 * bl, dry);',
          '    float L = dot(gc, vec3(0.3, 0.59, 0.11));',
          '    gc = mix(gc, L * mix(vec3(1.08, 1.0, 0.76), vec3(1.15, 1.0, 0.82), smoothstep(0.35, 0.7, bl)), dry * 0.95);',   // (Sentinel-2, the dry season: the plain a dull beige straw, R:G:B 1.1 : 1 : 0.89)
          '    float hh = mix(lB.g, lB.g * 0.45 + lC.g * 0.55, nearF);',
          '    gc *= mix(vec3(1.0), mix(vec3(0.92, 0.88, 0.83), vec3(1.08, 1.07, 1.03), smoothstep(0.1, 0.6, hh)), dry * nearM);',
          '    gc *= 1.0 + dry * ((lB.r - 0.5) * 0.38 * nearM + (lC.r - 0.5) * 0.22 * nearF); }',
          '  float e = 0.0;',
          '  if (rr > 0.0) {',
          '    e = smoothstep(-0.08, 0.08, rr - (0.35 + (lB.a - 0.5) * 0.9 + (lC.b - 0.5) * 0.25)) * smoothstep(0.02, 0.12, rr);',
          '    gc *= mix(vec3(1.0), vec3(0.87, 1.15, 1.22), rr * (1.0 - e));',
          '    vec3 earth = mix(vec3(0.6, 0.35, 0.25), vec3(0.68, 0.5, 0.36), lA.a) * (0.78 + 0.24 * lB.b + 0.2 * lC.b) * diffuse;',
          '    gc = mix(gc, earth, e); }',
          '  #if NUM_DIR_LIGHTS > 0',
          '  float lbW = dry * ( 1.0 - e ) + e * 0.4 + siv * 0.45, eM = 0.0, eF = 0.0;',
          (niz ? '  if ( lbW > 0.0 && nearM > 0.0 )' : ' ') + ' { vec3 lbL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 lbO = vec2( lbL.x, lbL.z ); float lbOl = length( lbO ); lbO /= max( lbOl, 1e-3 );',
          '    eM = ( lB.g - texture2D( uLbT, lbUB + vec2( lbO.x * 0.8 - lbO.y * 0.6, lbO.x * 0.6 + lbO.y * 0.8 ) * 0.0045 ).g ) * 1.35 * nearM;',
          (niz ? '    if ( nearF > 0.0 )' : '   ') + ' eF = ( lC.g - texture2D( uLbT, vLbW * 0.19 + lbO * 0.012 ).g ) * 0.8 * nearF;',
          '    lbE = ( eM + eF ) * min( lbOl / max( lbL.y, 0.2 ), 2.5 ) * lbW; }',
          '  #endif',
          '  diffuseColor.rgb = gc; }',
        ].join('\n'))
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + lbE, 0.4, 1.7 );');
    };
    m.customProgramCacheKey = () => niz ? 'lbGroundnN' : 'lbGroundN';   // (ends in N as the shared look's key of the natural grass: render.js look2Info)
    m.needsUpdate = true;
  }

  // The plain's low growth (from lbExtra): tussocks of dry grass thick on the open land (the land cover's classes 0 and 2: grass, scrub) from
  // the lawns' edge outwards (pale dry ones and olive ones side by side), tall dark clumps among them in the scrub; a stray one on the bare
  // red earth and on the mown strip by the barriers; none on the roads, round the buildings, on the paved car park (LB_PARK), in the streams'
  // swales, on the beaches, by the pits. One clump geometry, an InstancedMesh per 32 m chunk under a THREE.LOD (gone past
  // LBV_FAR, each clump shrinking into the ground before that), casting no shadows
  const LBV_FAR = 125, LBV_C = 32, LBV_K = 64, LBV_G = 8;   // (LBV_K: the draw chunks, two cells a side: fewer draws on the phone, the same clumps)
  function lbClumpGeo() {   // a star of 10 broad blades from a small ring (7 leaning far out, 3 steeper inside them): 10 triangles; the normals nearly upright (lit as the ground under them), dark at the foot (as its own shadow), pale at the tips
    const P = [], N = [], C = [], R = rng(7351);
    for (let k = 0; k < 10; k++) { const lo = k < 7, a = (lo ? k / 7 : (k - 7) / 3 + 0.07) * TAU + (R() - 0.5) * 0.5, c = Math.cos(a), s = Math.sin(a);
      const r0 = lo ? 0.06 : 0.03, rt = lo ? 0.4 + R() * 0.16 : 0.12 + R() * 0.1, ht = lo ? 0.3 + R() * 0.2 : 0.6 + R() * 0.25, hw = lo ? 0.1 : 0.08, n = Math.hypot(c * 0.45, 1, s * 0.45);
      P.push(c * r0 - s * hw, 0, s * r0 + c * hw, c * r0 + s * hw, 0, s * r0 - c * hw, c * rt, ht, s * rt);
      for (let v = 0; v < 3; v++) { const sh = v < 2 ? 0.42 : 1.15; N.push(c * 0.45 / n, 1 / n, s * 0.45 / n); C.push(sh, sh, sh); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), LBV_K * 0.75 + 8);   // (a whole chunk's: the instances lie round the chunk's centre)
    return g;
  }
  function lbVegMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ vec4 lbP = modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ); transformed *= 1.0 - smoothstep( ' + (LBV_FAR * 0.72).toFixed(1) + ', ' + LBV_FAR.toFixed(1) + ', length( lbP.xyz ) ); }\n#endif');   // (the clump's distance in view space: a Lambert material is not handed cameraPosition)
      sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront');   // (both faces lit as the front: no dark backs of the blades)
    };
    m.customProgramCacheKey = () => 'lbVeg';
    return m;
  }
  function lbParks() {   // the paved car parks (def.sk.park: OSM's outlines): is (x, z) inside one or within 3 m of it
    const A = lbPolys((API.T.def.sk || {}).park || [], 0).map(({ p }) => { const b = [1e9, 1e9, -1e9, -1e9]; for (const [x, z] of p) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], z); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], z); } return { p, b }; });
    return (x, z) => A.some(({ p, b }) => { if (x < b[0] - 3 || x > b[2] + 3 || z < b[1] - 3 || z > b[3] + 3) return false;
      let ins = false, d = 1e9;
      for (let q = 0, r = p.length - 1; q < p.length; r = q++) { const [qx, qz] = p[q], [rx, rz] = p[r]; if ((qz > z) !== (rz > z) && x < (rx - qx) * (z - qz) / (rz - qz) + qx) ins = !ins; d = Math.min(d, lbSegD(x, z, qx, qz, rx, rz)); }
      return ins || d < 3; });
  }
  // the car parks' slabs into the service roads' mesh: the outline in triangles, every edge over 10 m halved (both its triangles alike: no
  // cracks), 7 cm over the ground; not within 4 m past the barriers; the trees and the people off them
  function lbParkSlabs({ exclPush, CR }, rb, st) {
    const COL = [1.5, 1.47, 1.4], ids = new Map(), inP = lbParks();
    const id = (x, z) => { const k = x.toFixed(2) + ',' + z.toFixed(2); let v = ids.get(k); if (v == null) ids.set(k, v = rb.row([[x, nrGround(x, z) + 0.07, z]], [COL], [[x / 8, z / 8]])); return v; };
    for (const { p } of lbPolys((API.T.def.sk || {}).park || [], 0)) {
      const Q = THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), []).map((t) => t.map((k) => p[k]));
      while (Q.length) {
        const t = Q.pop(); let e = 0, m = 0; for (let k = 0; k < 3; k++) { const l = Math.hypot(t[k][0] - t[(k + 1) % 3][0], t[k][1] - t[(k + 1) % 3][1]); if (l > m) { m = l; e = k; } }
        const [a, b, c] = [t[e], t[(e + 1) % 3], t[(e + 2) % 3]];
        if (m > 10) { const h = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; Q.push([a, h, c], [h, b, c]); continue; }
        const nn = nrNear((a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3); if (nn.i >= 0 && nn.dd < 4) continue;
        const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0; rb.I.push(id(a[0], a[1]), up ? id(b[0], b[1]) : id(c[0], c[1]), up ? id(c[0], c[1]) : id(b[0], b[1]));
      }
      const xs = p.map((q) => q[0]), zs = p.map((q) => q[1]);
      for (let z = Math.min(...zs); z <= Math.max(...zs); z += 6) for (let x = Math.min(...xs); x <= Math.max(...xs); x += 6) if (inP(x, z)) { exclPush(x, z, 4.5); if (nrDist(x, z) < 90) CR.avoid(x, z, 4); }
      st.parks++;
    }
  }
  function lbVeg(o, st) {
    const { root, excluded } = o, T = API.T, def = T.def, P = API.NR, SY = ((def.sk || {}).sea || {}).y, pd = def.pit, pitSide = pd ? (pd[0] < 0 ? -1 : 1) : 0, R = rng(7353);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    x0 = Math.floor((x0 - 72) / LBV_C) * LBV_C; z0 = Math.floor((z0 - 72) / LBV_C) * LBV_C; x1 += 72; z1 += 72;
    // the distance beyond the barriers on an 8 m lattice, filled as it is asked for (nrNear is dear), read bilinearly; by the pits: none
    const gw = Math.ceil((x1 - x0) / LBV_G) + 2, gh = Math.ceil((z1 - z0) / LBV_G) + 2, DD = new Float32Array(gw * gh).fill(-1);
    const ddOf = (x, z) => { const nn = nrNear(x, z); return nn.i < 0 || (pitSide && Math.sign(nn.lat) === pitSide && T.pitAt(nn.i * T.ds)) ? 99 : nn.dd; };
    const node = (a, b) => { const k = b * gw + a; let v = DD[k]; if (v < 0) v = DD[k] = ddOf(x0 + a * LBV_G, z0 + b * LBV_G); return v; };
    // (where the barrier's line crosses the cell the lattice would smear it: asked exactly there; 'far': the caller wants only the land past the bands)
    const ddAt = (x, z, far) => { const fx = (x - x0) / LBV_G, fz = (z - z0) / LBV_G, a = Math.floor(fx), b = Math.floor(fz), u = fx - a, v = fz - b, n0 = node(a, b), n1 = node(a + 1, b), n2 = node(a, b + 1), n3 = node(a + 1, b + 1), lo = Math.min(n0, n1, n2, n3);
      if (lo > 0.01) return lerp(lerp(n0, n1, u), lerp(n2, n3, u), v);
      return Math.max(n0, n1, n2, n3) <= 0.01 || far ? 0 : ddOf(x, z); };
    const inPark = lbParks(), TL = lbTla();
    const SC = 16, NS = 9, STEP = SC / NS, chunks = new Map();
    for (let cz = z0; cz < z1; cz += SC) for (let cx = x0; cx < x1; cx += SC) {
      const dC = nrDist(cx + SC / 2, cz + SC / 2); if (dC > 64 + 50 + 12 || dC < 3) continue;
      for (let b = 0; b < NS; b++) for (let a = 0; a < NS; a++) {
        const x = cx + (a + R()) * STEP, z = cz + (b + R()) * STEP, lc = nrLC(x, z), u = R(), u2 = R(), u3 = R(), u4 = R(), u5 = R();   // (the same draws whatever is kept)
        if (lc !== 0 && lc !== 2) continue;
        const dryN = sstep(0.35, 0.7, P.n3(x * 0.7 + 90, z * 0.7 - 40));
        let dens = 0.55 + 0.45 * dryN;
        if (lc === 0) dens *= 1 - 0.94 * (TL ? TL(x, z, 2) : sstep(0.66, 0.76, P.n1(x * 1.3 + 40, z * 1.3 - 510)));   // (the red earth bare but for a stray clump, thinning toward its edge)
        if (TL) dens *= 1 - 0.985 * sstep(0.2, 0.65, TL(x, z, 1));   // (nothing grows on the bare grey belt but a stray clump)
        if (u > dens) continue;
        const dd = ddAt(x, z, u > dens * 0.8); if (dd < 0.5 || dd >= 52) continue;
        // (unmown at the barrier's foot, a stray one on the mown strip beyond it, thick from the lawns' edge on, thinning far out)
        if (u > dens * (dd < 2.2 ? 0.8 : Math.max(0.05, sstep(5, 10, dd)) * (1 - 0.88 * sstep(32, 52, dd)))) continue;
        if (excluded(x, z) || inPark(x, z) || (LBS && LBS.padAt(x, z)) || (LBS && lbCarve(x, z, 2) > 0) || (SY != null && nrDem(x, z) - SY < 2.2)) continue;
        // (olive clumps and pale dry ones side by side, more of the pale where the land is paler; greener only where Sentinel-2 has green ground; the scrub's tall clumps dark)
        const q = sstep(0.3, 0.75, P.n1(x * 0.9 - 210, z * 0.9 + 75)), wet = TL ? TL(x, z, 3) : 0, big = lc === 2 && u2 < 0.14, pal = !big && u2 > lerp(0.62, 0.45, q) + 0.2 * wet;
        const s = big ? 1.6 + u3 * 0.6 : 0.85 + u3 * 0.65, j = 0.88 + u4 * 0.24;
        const key = Math.floor((x - x0) / LBV_K) * 4096 + Math.floor((z - z0) / LBV_K); let L = chunks.get(key); if (!L) chunks.set(key, L = []);
        L.push(x, nrGround(x, z), z, u5 * TAU, s, s * (0.7 + u4 * 0.5), (big ? 0.3 : pal ? lerp(0.86, 0.94, q) : lerp(0.44, 0.34, wet)) * j, (big ? 0.35 : pal ? lerp(0.76, 0.82, q) : lerp(0.44, 0.46, wet)) * j, (big ? 0.18 : pal ? lerp(0.56, 0.64, q) : lerp(0.25, 0.19, wet)) * j);
      }
    }
    const geo = lbClumpGeo(), mat = lbVegMat(); let rMax = 0;
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
    for (const [key, L] of chunks) {
      const n = L.length / 9, cx = x0 + (Math.floor(key / 4096) + 0.5) * LBV_K, cz = z0 + (key % 4096 + 0.5) * LBV_K; let cy = 0; for (let q = 1; q < L.length; q += 9) cy += L[q]; cy /= n;
      let rad = 0; for (let q = 0; q < L.length; q += 9) rad = Math.max(rad, Math.hypot(L[q] - cx, L[q + 1] - cy, L[q + 2] - cz) + Math.max(L[q + 4], L[q + 5])); rMax = Math.max(rMax, rad);   // (how far the chunk's clumps reach: a blade under 1 m at scale 1)
      const mesh = new THREE.InstancedMesh(geo, mat, n);
      for (let k = 0, q = 0; k < n; k++, q += 9) { M.compose(V.set(L[q] - cx, L[q + 1] - cy - 0.03, L[q + 2] - cz), Q.setFromAxisAngle(UP, L[q + 3]), S.set(L[q + 4], L[q + 5], L[q + 4]));
        mesh.setMatrixAt(k, M); mesh.setColorAt(k, C.setRGB(L[q + 6], L[q + 7], L[q + 8])); }
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.instanceColor.ground = true;   // (the seasons paint the clumps as grass)
      mesh.name = 'lombok tussocks'; mesh.castShadow = false; mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.frustumCulled = true;   // (an InstancedMesh is not culled unless asked: the geometry's sphere is the chunk's)
      const lod = new THREE.LOD(); lod.name = 'lombok tussocks'; lod.addLevel(mesh, 0); lod.addLevel(new THREE.Object3D(), LBV_FAR + rad);
      root.add(lod); lod.position.set(cx, cy, cz); lod.matrixAutoUpdate = false; lod.updateMatrix(); lod.updateMatrixWorld(true);
      st.tufts += n; st.tuftChunks++;
    }
    geo.boundingSphere.radius = rMax;   // (the widest chunk's)
  }

  // LK.extra: the service roads and the dirt tracks, the building past the pit lane (an OSM outline as a box: white render, a grey roof), the
  // sea, the horizon, the low growth; before the crowds and the trees, which keep clear of them
  // The painted asphalt (Sentinel-2, the median of five clear dry-season scenes of 2025 and 2026, 10 m): a red edge along both sides nearly all
  // the way round, and wide red fields on the run-offs on the left, plain (R 0.55, G 0.11) or with white in them (G 0.23 .. 0.31): the metres
  // after the start line, how far out from the run-off's inner edge, white zigzags or not. Paint only: the grip is Core's as before.
  const LB_RED = [0.58, 0.2, 0.16], LB_WHT = [0.84, 0.82, 0.78], LB_POLJA = [[1738, 1830, 8, 0], [2130, 2262, 19, 1], [2428, 2556, 17, 0], [3457, 3835, 16, 1]];
  const LB_ROB = 12;   // (m: the ease of the red edge round a kerb's end: an estimate, the picture's pixel is 10 m)
  function lbPaint({ root, tex }) {
    const T = API.T, P = API.NR, N = T.N, w = T.w || 6.5, pg = new Chunks(512), st = { trak: 0, polj: 0, zelen: 0 };
    const red = (x, z) => { const n = 0.88 + 0.24 * P.n3(x * 0.9 + 11, z * 0.9 - 7), d = 0.22 * P.n5(x * 0.6, z * 0.6 + 33); return [lerp(LB_RED[0], 0.6, d) * n, lerp(LB_RED[1], 0.52, d) * n, lerp(LB_RED[2], 0.45, d) * n]; };
    const quad = (a, b, c, d, col) => { const K = [a, b, c, d].map((p) => col || red(p[0], p[2])); pg.get(a[0], a[2]).quadUp(a, b, c, d, K); };
    const at = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const PS = T.def.pit ? (T.def.pit[0] < 0 ? -1 : 1) : 0, sM = (i) => (i * T.ds - T.startS + T.len) % T.len, iAt = (p) => { const i = nrNear(p[0], p[2]).i; return i < 0 ? i : i + ((p[0] - T.px[i]) * T.tx[i] + (p[2] - T.pz[i]) * T.tz[i]) / T.ds; };
    // (the red edge's outer line runs outside the kerbs as the shared builder draws them by a run-off (the inside of a bend, both sides of a tight
    // one, none shorter than kerbMin), eased in and out over LB_ROB m beyond their ends; its inner line stays at the track's edge, under the kerb: no
    // step in it at a kerb's end and no strip of asphalt between it and the white line)
    const kerbE = [-1, 1].map((side) => {
      const K = new Uint8Array(N), gv = side > 0 ? T.gravR : T.gravL, S = T.kerbLR || T.curbS, e = new Float32Array(N), n = Math.ceil(LB_ROB / T.ds), min = API.rbLook.lombok.kerbMin; if (!T.curb) return e;
      for (let i = 0; i < N; i++) K[i] = S ? S[side > 0 ? 1 : 0][i] : T.curb[i] && (side * T.k[i] > 0 || Math.abs(T.k[i]) > 1 / 70) ? 1 : 0;
      let i0 = 0; while (i0 < N && K[i0]) i0++;
      for (let q = 1, m = 0; q <= N; q++) { const i = (i0 + q) % N; if (K[i]) { m++; continue; } if (m && m * T.ds < min) for (let u = 1; u <= m; u++) K[(i - u + N) % N] = 0; m = 0; }
      for (let i = 0; i < N; i++) if (K[i] && gv && gv[i]) for (let u = -n; u <= n; u++) { const q = (i + u + N) % N; e[q] = Math.max(e[q], (T.curbW || 0) * sstep(LB_ROB, 0, Math.abs(u) * T.ds)); }
      return e; });
    for (const side of [-1, 1]) for (let i = 0; i < N; i++) { const j = (i + 1) % N, sW = i * T.ds;
      if (side === PS && T.pitAt && (T.pitLead(sW) >= 0 || (T.pitAt(sW) || {}).gap)) continue;   // (open where the pit lane leaves and joins)
      const e = kerbE[side > 0 ? 1 : 0];
      quad(at(i, side * w, 0.036), at(i, side * (w + 1 + e[i]), 0.036), at(j, side * (w + 1 + e[j]), 0.036), at(j, side * w, 0.036)); st.trak++; }
    const eq = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 1e-5;
    for (const m of root.children) {
      if (!m.isMesh || m.name || !m.material || !m.material.vertexColors) continue;
      const C = m.geometry.attributes.color, A = m.geometry.attributes.position; if (!C) continue;
      if (!m.material.map) {   // (the shared builder's green band crossing the run-offs: not here, the red edge stands for it; its band under the ground)
        for (let k = 0; k < C.count; k++) if (Math.abs(C.getX(k) - 0.22) + Math.abs(C.getY(k) - 0.55) + Math.abs(C.getZ(k) - 0.32) < 0.01) { A.setY(k, A.getY(k) - 3); st.zelen++; }
        continue; }
      if (m.material.map !== tex.asphalt || m.geometry.index || A.count % 6 || Math.abs(C.getX(0) - 1.02) + Math.abs(C.getZ(0) - 1.04) > 0.01) continue;
      const V = (k) => [A.getX(k), A.getY(k), A.getZ(k)];
      for (let q = 0; q < A.count; q += 6) {   // (the builder's quad a b c d: a, d by the track, b, c by the barrier; two triangles, either may be turned over)
        const a = V(q), v1 = V(q + 1), v2 = V(q + 2), v4 = V(q + 4), v5 = V(q + 5), c1 = eq(v1, v4) || eq(v1, v5), c = c1 ? v1 : v2, b = c1 ? v2 : v1, d = eq(v4, c) ? v5 : v4;
        const nn = nrNear((a[0] + d[0]) / 2, (a[2] + d[2]) / 2); if (nn.i < 0 || nn.lat > 0) continue;
        const s = (nn.i * T.ds - T.startS + T.len) % T.len, F = LB_POLJA.find((f) => s >= f[0] && s < f[1]); if (!F) continue;
        const L0 = Math.hypot(b[0] - a[0], b[2] - a[2]), L1 = Math.hypot(c[0] - d[0], c[2] - d[2]), off = (e) => { const i = nrNear(e[0], e[2]).i; return i < 0 ? 0 : Math.max(0, Math.abs((e[0] - T.px[i]) * T.nx[i] + (e[2] - T.pz[i]) * T.nz[i]) - w); }, oa = off(a), od = off(d),   // (measured from the track's edge: the run-off starts outside a kerb)
          p = (e, f, L, o, y) => { const t = clamp(o - (e === a ? oa : od), 0, L - 0.6) / L; return [lerp(e[0], f[0], t), lerp(e[1], f[1], t) + y, lerp(e[2], f[2], t)]; };
        if (Math.min(L0, L1) < 4) continue;
        for (let o = 0; o < F[2]; o += 4) { const e = Math.min(o + 4, F[2]); quad(p(a, b, L0, o, 0.008), p(a, b, L0, e, 0.008), p(d, c, L1, e, 0.008), p(d, c, L1, o, 0.008)); }
        if (F[3]) { const z = (i) => { const u = (sM(i) % 16 + 16) % 16; return (u < 8 ? u : 16 - u) * 0.5; }, z0 = z(iAt(a)), z1 = z(iAt(d));   // (rows of zigzags, a woven pattern)
          for (let o = 1.6; o + 5.2 <= F[2] + 0.5; o += 4) quad(p(a, b, L0, o + z0, 0.014), p(a, b, L0, o + z0 + 1.2, 0.014), p(d, c, L1, o + z1 + 1.2, 0.014), p(d, c, L1, o + z1, 0.014), LB_WHT); }
        st.polj++;
      }
      for (let k = 0; k < C.count; k++) { const n = 0.92 + 0.16 * P.n3(A.getX(k) * 0.8, A.getZ(k) * 0.8 + 20); C.setXYZ(k, 1.1 * n, 1.02 * n, 0.95 * n); }   // (the run-offs' asphalt a warm dusty grey, as the belt round the circuit)
    }
    const n0 = root.children.length; pg.addTo(root, lbGrain(new THREE.MeshLambertMaterial({ vertexColors: true }), 'paint'), false, true);
    for (let k = n0; k < root.children.length; k++) root.children[k].name = 'lombok paint';
    return st;
  }
  // The circuit's asphalt a neutral, faintly warm grey (Sentinel-2: B:G 0.94 on it, 0.82 on the belt beside it), not the picture's bluish one:
  // the colour of the shared material, so the dry line in the rain has it too
  const LB_ASF = [1.09, 1.0, 0.91];
  // The ground texture's grain on a flat colour. 'paint': the painted asphalt with the stones showing through, worn and dusty in blotches;
  // 'lisa' (a patch of bare earth or straw): the vertices' opacity cut by the grain, so a patch frays out into the ground and has no outline
  function lbGrain(m, kind) {
    const t = lbGT, soft = kind === 'lisa'; if (!t) return m;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uLbT = { value: t };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vLbW; varying float vLbD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLbW = (modelMatrix * vec4(transformed, 1.0)).xz; vLbD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vLbW; varying float vLbD; uniform sampler2D uLbT;')
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + [
          '{ vec4 lB = texture2D(uLbT, vec2(vLbW.x * 0.8 - vLbW.y * 0.6, vLbW.x * 0.6 + vLbW.y * 0.8) * 0.043), lC = texture2D(uLbT, vLbW * 0.19);',
          '  float nearF = 1.0 - smoothstep(22.0, 70.0, vLbD);',
        ].concat(soft ? [
          '  float n = lB.g * 0.45 + lC.g * 0.35 + lB.a * 0.35;',
          '  diffuseColor.a = smoothstep(0.0, 0.34, diffuseColor.a - n * 0.78) * 0.75;',
          '  diffuseColor.rgb *= 0.82 + 0.22 * lB.b + 0.24 * mix(0.5, lC.b, nearF); }',
        ] : [
          '  float obr = smoothstep(0.5, 0.82, lB.a * 0.6 + lB.r * 0.25 + lC.a * 0.25);',
          '  float L = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));',
          '  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.5, 0.45, 0.4) * (0.7 + L), obr * 0.16);',
          '  diffuseColor.rgb *= 0.8 + 0.2 * lB.b + 0.32 * mix(0.45, lC.r, nearF); }',
        ]).join('\n'));
    };
    m.customProgramCacheKey = () => 'lbGrain' + kind;
    return m;
  }
  // The shared patches of bare earth and straw (js/world-chase-bt46.js, bt59, bt79, js/world-realizem-bt3.js) are flat many-cornered pieces of
  // one colour with a hard outline. Their triangles go out of the shared meshes into see-through ones with an opacity at each corner: full in
  // a patch's middle, along a streak's axis, at the asphalt's edge and the fence's foot; none at the rim
  // and at a strip's ends. The tufts stay where they are
  function lbLise(root) {
    if (!lbGT) return 0;
    const CE = new Map(), all = [], PAS = [], KON = new Map(), kl = (B, v) => B.P[v * 3].toFixed(3) + ',' + B.P[v * 3 + 2].toFixed(3); let n = 0;
    root.traverse((m) => { if (m.isMesh && !m.isInstancedMesh && !m.geometry.index && m.material && !m.material.map && m.material.vertexColors && !/^lombok/.test(m.name)) all.push(m); });
    for (const m of all) {
      const G = m.geometry, A = G.attributes.position, C = G.attributes.color, Q = G.attributes.normal; if (!A || !C || !Q || C.itemSize !== 3) continue;
      const rob = !!m.userData.rob, c = C.array, q = Q.array, keep = []; let out = 0;
      const same = (a, b) => Math.abs(c[a] - c[b]) + Math.abs(c[a + 1] - c[b + 1]) + Math.abs(c[a + 2] - c[b + 2]) < 1e-5;
      const rim = (a, b) => Math.abs(c[b] - c[a] * 0.9 - 0.05) + Math.abs(c[b + 1] - c[a + 1] * 0.9 - 0.07) + Math.abs(c[b + 2] - c[a + 2] * 0.9 - 0.03) < 1e-4;   // (soil's rim: that builder's own sum)
      for (let k = 0; k < A.count; k += 3) {
        const a = k * 3, b = a + 3, d = a + 6; let o = null, pas = false;
        if (q[a + 1] > 0.6) {
          if (same(b, d) && rim(a, b)) o = [1, 0, 0];
          else if (rob) { const e = same(a, b), f = same(a, d); if (e && f) o = null; else if (e || f) o = [0.6, e ? 0.6 : 0, f ? 0.6 : 0]; else if (same(b, d)) o = [0.66, 0, 0]; else { pas = true; o = [a, b, d].map((v) => c[v] > 0.49 ? 0.7 : 0); } }
        }
        if (!o) { keep.push(k); continue; }
        const x = A.getX(k), z = A.getZ(k), key = Math.floor(x / 512) + ',' + Math.floor(z / 512); let B = CE.get(key); if (!B) CE.set(key, B = { P: [], N: [], C: [] });
        for (let v = 0; v < 3; v++) { B.P.push(A.getX(k + v), A.getY(k + v), A.getZ(k + v)); B.N.push(0, 1, 0); const u = a + v * 3; B.C.push(c[u], c[u + 1], c[u + 2], o[v]); }
        if (pas) for (let v = B.P.length / 3 - 3, e = v + 3; v < e; v++) { const t = kl(B, v); KON.set(t, (KON.get(t) || 0) + 1); PAS.push(B, v); }
        out++;
      }
      if (!out) continue; n += out;
      for (const nm of Object.keys(G.attributes)) { const T = G.attributes[nm], s = T.itemSize, arr = new T.array.constructor(keep.length * 3 * s); keep.forEach((k, i) => arr.set(T.array.subarray(k * s, (k + 3) * s), i * 3 * s)); G.setAttribute(nm, new THREE.BufferAttribute(arr, s, T.normalized)); }
      G.computeBoundingSphere(); if (!keep.length) m.visible = false;
    }
    for (let k = 0; k < PAS.length; k += 2) if (KON.get(kl(PAS[k], PAS[k + 1])) < 3) PAS[k].C[PAS[k + 1] * 4 + 3] = 0;   // (a strip's two ends: corners of one piece only)
    const mat = lbGrain(new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false }), 'lisa');   // (no polygon offset: the dirt at the asphalt's edge stays under the white line)
    for (const B of CE.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(B.N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.C, 4)); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.name = 'lombok lise'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    return n;
  }
  // The shared realism pass's grass out on the plain (js/world-realizem-bt3.js) is smooth five-sided cones, brown pyramids among lbVeg's bladed
  // clumps: out of the shared meshes (known by that builder's own sum: the foot's colour from the tip's)
  function lbKupi(root) {
    let n = 0;
    root.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || m.geometry.index || !m.material || m.material.map || !m.material.vertexColors || m.userData.rob || /^lombok/.test(m.name)) return;
      const G = m.geometry, A = G.attributes.position, C = G.attributes.color; if (!A || !C || C.itemSize !== 3) return;
      const c = C.array, p = A.array, keep = [], foot = (t, f) => Math.abs(c[f] - c[t] * 0.62) + Math.abs(c[f + 1] - c[t + 1] * 0.66) + Math.abs(c[f + 2] - c[t + 2] * 0.6) < 1e-4;
      for (let k = 0; k < A.count; k += 3) { const a = k * 3, b = a + 3, d = a + 6, t = foot(b, a) && foot(b, d) ? b : foot(d, a) && foot(d, b) ? d : -1;
        if (t < 0 || c[t] < c[t + 2] * 1.2 || p[t + 1] - p[a + 1] > 0.8) keep.push(k); }
      const out = A.count / 3 - keep.length; if (!out) return; n += out;
      for (const nm of Object.keys(G.attributes)) { const T = G.attributes[nm], s = T.itemSize, arr = new T.array.constructor(keep.length * 3 * s); keep.forEach((k, i) => arr.set(T.array.subarray(k * s, (k + 3) * s), i * 3 * s)); G.setAttribute(nm, new THREE.BufferAttribute(arr, s, T.normalized)); }
      if (keep.length) G.computeBoundingSphere(); else m.visible = false; });
    return n;
  }
  // The debris fences' ends: the shared builder has a post every third metre mark only, so where a fence ends between two of them its last
  // bays of netting hang free with a frayed edge. An end post there and a stay from its top down along the netting
  function lbKonci(root, tex) {
    const E = new Map(), C = [0.6, 0.61, 0.64], g = new GB(), key = (x, z) => x.toFixed(2) + ',' + z.toFixed(2);
    root.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || m.geometry.index || !m.material || !tex.fence || m.material.map !== tex.fence) return;
      const A = m.geometry.attributes.position;
      for (let k = 0; k + 5 < A.count; k += 6) {   // (one bay: two triangles on two uprights)
        const U = new Map(); for (let v = k; v < k + 6; v++) { const x = A.getX(v), y = A.getY(v), z = A.getZ(v), h = key(x, z), u = U.get(h); if (u) { u[1] = Math.min(u[1], y); u[3] = Math.max(u[3], y); } else U.set(h, [x, y, z, y]); }
        if (U.size !== 2) continue; const [a, b] = [...U.keys()], p = U.get(a), q = U.get(b);
        for (const [h, u, w] of [[a, p, q], [b, q, p]]) { const o = E.get(h); if (o) o.n++; else E.set(h, { n: 1, u, w }); }
      } });
    let n = 0;
    for (const { n: c, u, w } of E.values()) { if (c !== 1) continue; n++;
      const dx = w[0] - u[0], dz = w[2] - u[2], l = Math.hypot(dx, dz) || 1, rot = Math.atan2(dz, dx), y0 = u[1] - 1.2, h = u[3] + 0.25 - y0;
      box(g, u[0], y0, u[2], 0.12, h, 0.12, rot, C, C, true);
      const nx = -dz / l * 0.03, nz = dx / l * 0.03, ex = u[0] + dx / l * 2, ez = u[2] + dz / l * 2, ey = u[1] - 1, T = u[3] - 0.1, inn = [(u[0] + ex) / 2, (T + ey) / 2, (u[2] + ez) / 2];
      for (const e of [-1, 1]) g.quadO([u[0] + nx * e, T, u[2] + nz * e], [ex + nx * e, ey, ez + nz * e], [ex + nx * e, ey + 0.1, ez + nz * e], [u[0] + nx * e, T + 0.1, u[2] + nz * e], C, inn); }
    if (n) { const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); m.name = 'lombok konci'; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    return n;
  }
  // The shared growth and patches at the track's edge (js/world-chase-bt46.js, bt59, bt79: meshes named 'rob') are coloured for watered lawns:
  // their greens go over to the dry season's straw and dust, save where the ground is green
  function lbSuho(root) {
    const TL = lbTla(); let n = 0;
    const suho = (x, z, r, g, b) => { const t = sstep(0.8, 1.1, g / Math.max(r, 0.01)) * (1 - 0.35 * (TL ? TL(x, z, 3) : 0)); if (t <= 0) return null; const L = (0.3 * r + 0.59 * g + 0.11 * b) * 0.55 + 0.23; return [lerp(r, L * 1.16, t), lerp(g, L * 1.0, t), lerp(b, L * 0.74, t)]; };
    if (World.podrast) World.podrast.popravi((x, y, z, c) => { const e = suho(x, z, c[0], c[1], c[2]); if (e) for (let j = 0; j < 3; j++) c[j] = e[j]; });   // (the tufts and patches of js/world-podrast.js)
    root.traverse((m) => { if (!m.isMesh || !m.userData.rob) return;
      const C = m.geometry.attributes.color, A = m.geometry.attributes.position; if (!C) return;
      for (let k = 0; k < C.count; k++) { const r = C.getX(k), g = C.getY(k), b = C.getZ(k);
        const e = m.name === 'lombok lise' ? sstep(1.22, 1.45, r / Math.max(g, 0.01)) * (1 - (TL ? TL(A.getX(k), A.getZ(k), 2) : 0)) : 0;   // (the red-brown streaks by the kerbs: dust, save on the red earth)
        if (e > 0) { const L = 0.3 * r + 0.59 * g + 0.11 * b, h = L * 0.6 + 0.2; C.setXYZ(k, lerp(r, h * 1.13, e), lerp(g, h, e), lerp(b, h * 0.82, e)); n++; continue; }
        const q = suho(A.getX(k), A.getZ(k), r, g, b); if (q) { C.setXYZ(k, q[0], q[1], q[2]); n++; } }
      C.needsUpdate = true; });
    return n;
  }
  // The strip between the track and the barriers: Sentinel-2 has it bare almost all the way round (NDVI 0.03 .. 0.1), so dust and gravel with
  // short dry grass in patches, green only where the ground beside it is
  function lbVerge(cols, pr, nb, i, side) {
    const T = API.T, P = API.NR, TL = lbTla();
    for (let k = 0; k <= nb + 1; k++) {
      const o = side * pr[k][0], x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, v = 0.92 + 0.16 * P.n3(x * 1.6 + 300, z * 1.6);
      const g = sstep(0.42, 0.62, P.n3(x * 0.9 + 15, z * 0.9 + 70)) * (k < 2 ? 0.3 : 1), t = TL ? 0.7 * TL(x + T.nx[i] * side * 12, z + T.nz[i] * side * 12, 3) : 0;
      const c = [1.5, lerp(1.08, 1.15, g), lerp(1.8, 1.25, g)];
      cols[k] = [lerp(c[0], 1.25, t) * v, lerp(c[1], 1.04, t) * v, lerp(c[2], 0.94, t) * v];
    }
  }
  // What stands by the grounds in OpenStreetMap and was not drawn (metres, game's frame): the fences (barrier=fence, ways 1041715025, ..26,
  // ..27: [x, z, x, z, ...]), the three helipads north of the paddock (aeroway=helipad, ways 1190562136 .. 38: their middles, 28.9 m square,
  // turned by -15.3 degrees) and the observation deck by Turn 2 (man_made=tower, tower:type=observation, tower:construction=observation_deck, way
  // 1041715052: a crescent open to the east, [the inner line, the outer line]). Their looks and heights are not in the sources: estimates
  const LB_OGR = [[-105.7, -282.3, -77.5, -287.1, -57.2, -290.1, -38, -292.5, -21, -298.3, -1.5, -311.6, 34.3, -332, 40.1, -334.3, 45.1, -333.3, 48.2, -329, 68.7, -255.3, 68.1, -251.2, 65.7, -248.7],
    [-289.3, -235.7, -240.5, -254.3, -218.8, -261, -204.5, -264, -182.1, -268.5, -141.4, -276], [-474.3, -196.9, -450.4, -197, -386.1, -209.8, -355.4, -213.1, -303.6, -231.9]];
  const LB_HELI = { at: [[-205.2, -189.1], [-176.1, -197.2], [-146.5, -205.9]], a: 28.9, rot: -15.3 };
  const LB_STOLP = [[587.9, -130.5, 584.6, -131.3, 581.5, -132.8, 578.9, -135, 576.9, -137.8, 575.5, -140.9, 574.9, -144.2, 575.1, -147.5, 576, -150.6, 577.6, -153.5, 579.7, -156, 582.4, -157.9, 585.4, -159.2],
    [587.9, -122.6, 583.5, -123.6, 579.3, -125.4, 575.7, -128.1, 572.6, -131.4, 570.3, -135.2, 568.8, -139.5, 568.1, -144, 568.3, -148, 569.3, -151.9, 570.9, -155.6, 573.2, -159, 576, -161.9, 579.3, -164.2, 583, -165.9]];
  // points evenly along a line [x, z, ...]: n pieces
  function lbEven(a, n) {
    const L = [0]; for (let k = 2; k < a.length; k += 2) L.push(L[L.length - 1] + Math.hypot(a[k] - a[k - 2], a[k + 1] - a[k - 1]));
    const out = []; for (let q = 0, k = 0; q <= n; q++) { const s = L[L.length - 1] * q / n; while (k < L.length - 2 && L[k + 1] < s) k++; const t = (s - L[k]) / (L[k + 1] - L[k]); out.push([lerp(a[2 * k], a[2 * k + 2], t), lerp(a[2 * k + 1], a[2 * k + 3], t)]); }
    return out;
  }
  // the helipads' slabs into the service roads' mesh (no draw of their own): pale concrete, a white ring and a plain H
  function lbHeli({ exclPush, CR }, rb, st) {
    const { at, a, rot } = LB_HELI, c = Math.cos(rot * Math.PI / 180), s = Math.sin(rot * Math.PI / 180), CON = [1.62, 1.58, 1.5], W = [2.6, 2.6, 2.55];
    for (const [x, z] of at) {
      const P = (u, v, y, col) => { const px = x + u * c - v * s, pz = z + u * s + v * c; return rb.row([[px, nrGround(px, pz) + y, pz]], [col], [[px / 8, pz / 8]]); };
      const rect = (u0, v0, u1, v1, y, col) => { const nu = Math.max(1, Math.ceil((u1 - u0) / 5)), nv = Math.max(1, Math.ceil((v1 - v0) / 5)), I = []; for (let q = 0; q <= nv; q++) for (let k = 0; k <= nu; k++) I.push(P(lerp(u0, u1, k / nu), lerp(v0, v1, q / nv), y, col));
        for (let q = 0; q < nv; q++) for (let k = 0; k < nu; k++) { const i = q * (nu + 1) + k, A = I[i], B = I[i + 1], C = I[i + nu + 2], D = I[i + nu + 1]; rb.I.push(A, D, C, A, C, B); } };
      rect(-a / 2, -a / 2, a / 2, a / 2, 0.08, CON);
      const n = 28, R0 = a * 0.36, ring = []; for (let k = 0; k < n; k++) { const t = k / n * TAU; ring.push([P(Math.cos(t) * (R0 - 0.5), Math.sin(t) * (R0 - 0.5), 0.12, W), P(Math.cos(t) * R0, Math.sin(t) * R0, 0.12, W)]); }
      for (let k = 0; k < n; k++) { const [A, B] = ring[k], [D, C] = ring[(k + 1) % n]; rb.I.push(A, D, C, A, C, B); }
      for (const [u0, v0, u1, v1] of [[-2.6, -4.5, -1.5, 4.5], [1.5, -4.5, 2.6, 4.5], [-1.5, -0.55, 1.5, 0.55]]) rect(u0, v0, u1, v1, 0.12, W);
      for (let v = -12; v <= 12; v += 6) for (let u = -12; u <= 12; u += 6) { const px = x + u * c - v * s, pz = z + u * s + v * c; exclPush(px, pz, 4.5); if (nrDist(px, pz) < 90) CR.avoid(px, pz, 4); }
      st.heli++;
    }
  }
  // the fences: steel posts every 3 m, two rails and a low one between them, on the ground's line; open where a way of the circuit crosses
  function lbFences(scen, st) {
    const C = [0.6, 0.62, 0.62], w = st.way, open = (x, z) => { for (let k = 0; k < w.length; k += 3) if ((w[k] - x) ** 2 + (w[k + 1] - z) ** 2 < (w[k + 2] + 0.6) ** 2) return true; return false; };
    for (const a of LB_OGR) {
      let l = 0; for (let k = 2; k < a.length; k += 2) l += Math.hypot(a[k] - a[k - 2], a[k + 1] - a[k - 1]);
      const p = lbEven(a, Math.round(l / 3)).map(([x, z]) => [x, nrGround(x, z), z, open(x, z)]);
      for (let k = 0; k < p.length; k++) { const [x, y, z, o] = p[k]; if (o) continue; const g = scen.get(x, z); box(g, x, y - 0.3, z, 0.09, 2.3, 0.09, 0, C, C, true); st.fence++;
        const q = p[k + 1]; if (!q || q[3]) continue; const dx = q[0] - x, dz = q[2] - z, L = Math.hypot(dx, dz), nx = -dz / L * 0.03, nz = dx / L * 0.03, inn = [(x + q[0]) / 2, 0, (z + q[2]) / 2];
        for (const h of [0.25, 1.05, 1.9]) for (const e of [-1, 1]) g.quadO([x + nx * e, y + h, z + nz * e], [q[0] + nx * e, q[1] + h, q[2] + nz * e], [q[0] + nx * e, q[1] + h + 0.07, q[2] + nz * e], [x + nx * e, y + h + 0.07, z + nz * e], C, [inn[0], y + h, inn[2]]); }
    }
  }
  // the observation deck: OSM's crescent as a deck on columns with a parapet along both its lines and a stair block at its south end
  function lbDeck({ scen, exclPush, CR }, st) {
    const n = 14, A = lbEven(LB_STOLP[0], n), B = lbEven(LB_STOLP[1], n), WH = [0.93, 0.92, 0.89], UN = [0.5, 0.5, 0.49], FL = [0.72, 0.7, 0.66], RAIL = [0.62, 0.64, 0.65];
    let y0 = -1e9; for (const [x, z] of A.concat(B)) y0 = Math.max(y0, nrGround(x, z)); const top = y0 + 6;   // (6 m over the highest ground under it)
    const g = scen.get(576, -145), v = (p, y) => [p[0], y, p[1]];
    for (let k = 0; k < n; k++) {
      const a = A[k], b = B[k], a1 = A[k + 1], b1 = B[k + 1], m = [(a[0] + b1[0]) / 2, top - 0.3, (a[1] + b1[1]) / 2];
      g.quadO(v(a, top), v(b, top), v(b1, top), v(a1, top), FL, m); g.quadO(v(a, top - 0.6), v(b, top - 0.6), v(b1, top - 0.6), v(a1, top - 0.6), UN, m);
      for (const [p, q] of [[a, a1], [b, b1]]) { g.quadO(v(p, top - 0.6), v(q, top - 0.6), v(q, top + 0.15), v(p, top + 0.15), WH, m);
        const c = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], L = Math.hypot(q[0] - p[0], q[1] - p[1]), rot = Math.atan2(q[1] - p[1], q[0] - p[0]);
        for (const h of [0.6, 1.1]) box(g, c[0], top + h, c[1], L, 0.06, 0.06, rot, RAIL, RAIL, true); }
    }
    for (const [p, q] of [[A[0], B[0]], [A[n], B[n]]]) g.quadO(v(p, top - 0.6), v(q, top - 0.6), v(q, top), v(p, top), WH, [576, top, -145]);
    for (let k = 0; k <= n; k++) for (const [p, o, f] of [[A[k], B[k], 0.12], [B[k], A[k], 0.12]]) {
      const x = lerp(p[0], o[0], f), z = lerp(p[1], o[1], f), y = nrGround(x, z) - 0.4; if (k % 2 === 0) cyl(g, x, y, z, 0.28, top - 0.6 - y, 8, WH);
      box(g, p[0], top, p[1], 0.07, 1.12, 0.07, 0, RAIL, RAIL, true); }
    const e = [(A[n][0] + B[n][0]) / 2, (A[n][1] + B[n][1]) / 2], d = [(A[n - 1][0] + B[n - 1][0]) / 2 - e[0], (A[n - 1][1] + B[n - 1][1]) / 2 - e[1]], l = Math.hypot(d[0], d[1]), r = Math.atan2(d[1], d[0]), ex = e[0] + d[0] / l * 2, ez = e[1] + d[1] / l * 2, y = nrGround(ex, ez) - 0.6;
    box(g, ex, y, ez, 3.6, top - 0.6 - y, 5, r, WH, WH, true);
    for (let k = 0; k <= n; k += 2) { const x = (A[k][0] + B[k][0]) / 2, z = (A[k][1] + B[k][1]) / 2; exclPush(x, z, 6.5); CR.avoid(x, z, 6); }
    st.deck = 1;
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
  function lbExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, exclPush, CR, root, out, tex } = o, sk = API.T.def.sk || {}, R = rng(7337), st = { road: 0, parks: 0, buildings: 0, sea: 0, far: 0, str: 0, culverts: 0, bridges: 0, bushes: 0, tufts: 0, tuftChunks: 0, mud: 0, heli: 0, fence: 0, deck: 0, way: [] };
    st.paint = lbPaint(o);
    lbWays(o, sk.svc || [], 2.5, [0.98, 0.94, 0.88], tex.asphalt, 'lombok service roads', st, (rb) => { lbParkSlabs(o, rb, st); lbHeli(o, rb, st); });
    lbWays(o, sk.trk || [], 1.75, [1.62, 1.2, 0.86], tex.asphalt, 'lombok dirt tracks', st);
    lbFences(scen, st); lbDeck(o, st);
    // (the lowest ground under a building's walls, every ~4 m: a long wall over a dip between its corners stood in the air)
    const lowest = (x, z, L, W, c, s) => { let m = 1e9; for (const [A, B, e] of [[L, W, 0], [W, L, 1]]) for (let n = Math.ceil(A / 4), q = 0; q <= n; q++) for (const sd of [-0.5, 0.5]) { const u = (q / n - 0.5) * A, a = e ? sd * B : u, b = e ? u : sd * B; m = Math.min(m, nrGround(x + a * c - b * s, z + a * s + b * c)); } return m; };
    const b6 = sk.bld || [], WALL = [[0.94, 0.93, 0.9], [0.9, 0.88, 0.82]], ROOF = [[0.5, 0.52, 0.54], [0.38, 0.4, 0.42]];
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9, yh = -1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const g = nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2); y = Math.min(y, g); yh = Math.max(yh, g); }
      const g = scen.get(x, z), H = Math.max(h, yh - y + 3), top = y + H, wall = WALL[Math.floor(R() * 2)], roof = ROOF[Math.floor(R() * 2)];
      const y0 = lowest(x, z, L, W, c, s) - 0.4;
      box(g, x, y0, z, L, top - y0, W, rot, wall, roof, true);
      box(g, x, top, z, L + 1.2, 0.25, W + 1.2, rot, [0.8, 0.8, 0.78], roof);   // (the roof's slab, its eaves 0.6 m out)
      if (L > 100) {   // the long building by the pit lane's exit (OSM way 1041715029): bays of 7.4 m between slim piers, a band of glass and a pale floor edge a storey, doors at the ground (its front is not in the sources: an estimate)
        const nb = Math.round(L / 7.4), bw = L / nb, nf = Math.round(h / 3), GL = [0.34, 0.42, 0.48], AL = [0.72, 0.74, 0.75], PALE = [0.98, 0.97, 0.94];
        const put = (u, w, yy, l, hh, d, col, tc) => { const wx = x + u * c - w * s, wz = z + u * s + w * c; box(scen.get(wx, wz), wx, yy, wz, l, hh, d, rot, col, tc || col, true); };
        for (const sd of [-1, 1]) { const w = sd * W / 2;
          for (let q = 0; q <= nb; q++) { const u = (q - nb / 2) * bw, gy = nrGround(x + u * c - w * s, z + u * s + w * c) - 0.3; put(u, w + sd * 0.15, gy, 0.4, top - gy, 0.4, PALE); }
          for (let q = 0; q < nb; q++) { const u = (q + 0.5 - nb / 2) * bw, gy = nrGround(x + u * c - w * s, z + u * s + w * c);
            for (let f = 0; f < nf; f++) { const wy = top - 2.35 - f * 3; if (wy < gy + 0.5) continue;
              if (f === nf - 1 && q % 4 === 1) { put(u, w + sd * 0.03, gy - 0.1, 2.4, wy + 1.5 - gy + 0.1, 0.1, AL); put(u, w + sd * 0.06, gy, 2.1, wy + 1.3 - gy, 0.1, GL); }
              else { put(u, w + sd * 0.02, wy - 0.08, bw - 1.1, 1.66, 0.08, AL); for (const e of [-1, 1]) put(u + e * (bw - 1.3) / 4, w + sd * 0.04, wy, (bw - 1.3) / 2 - 0.12, 1.5, 0.1, GL, AL); } } }
          for (let f = 1; f < nf; f++) put(0, w + sd * 0.1, top - f * 3 - 0.05, L, 0.22, 0.24, PALE); }
      } else for (let f = 0; f < Math.max(1, Math.round(h / 3.3)); f++) for (const [A, B, e] of [[L, W, 0], [W, L, 1]]) for (const sd of [-1, 1]) {   // (plain windows by the storey: the fronts are not in the sources)
        const nw = Math.floor((A - 1.2) / 3.6), wy = top - 1.9 - f * 3.2;
        for (let q = 0; q < nw; q++) { const u = (q + 0.5 - nw / 2) * 3.6, w = sd * (B / 2 + 0.02), a = e ? w : u, b = e ? u : w, wx = x + a * c - b * s, wz = z + a * s + b * c;
          if (wy > nrGround(wx, wz) + 0.4) box(g, wx, wy, wz, e ? 0.08 : 1.6, 1.2, e ? 1.6 : 0.08, rot, [0.2, 0.24, 0.28], [0.7, 0.7, 0.68]); }
      }
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;   // (on a slope: the roof 3 m over the ground at the uphill side)
    }
    const CO = lbCoast(), cs = [0, 0, 0];   // (no trees on the tidal bay's flats)
    if (CO) for (const { p } of lbPolys(sk.mud || [], 0)) { let ax = 1e9, az = 1e9, bx = -1e9, bz = -1e9; for (const [x, z] of p) { ax = Math.min(ax, x); az = Math.min(az, z); bx = Math.max(bx, x); bz = Math.max(bz, z); }
      for (let z = az; z <= bz; z += 10) for (let x = ax; x <= bx; x += 10) if (CO(x, z, cs)[2] > 0.5) { exclPush(x, z, 7.5); st.mud++; } }
    // the pit building's paddock half behind the garages (pitBox: 9 m deep, OSM's building ~23 m) and its annexes: OSM's outline, the
    // garages' white, up to their roof (s's road + 8.25 m)
    const pb = sk.pb || [], T = API.T, PW = [0.95, 0.95, 0.94], PR = [0.84, 0.85, 0.87];
    for (let k = 0; k < pb.length; k += 6) {
      const [x, z, L, W, deg, q] = pb.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      const top = T.elevAt((((T.startS + q) % T.len) + T.len) % T.len).y + 8.25;
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const y0 = lowest(x, z, L, W, c, s) - 0.4;
      box(scen.get(x, z), x, y0, z, L, top - y0, W, rot, PW, PR, true);
      // (its paddock side, away from the garages: piers, a roller door or a glazed front at the ground, a band of windows upstairs under the
      // roof's edge; an annex: windows on its three open sides. The outline is OSM's, way 1041715055; the front is not in the sources: an estimate)
      const put = (u, w, yy, l, hh, d, col, tc) => { const wx = x + u * c - w * s, wz = z + u * s + w * c; box(scen.get(wx, wz), wx, yy, wz, l, hh, d, rot, col, tc || col, true); }, gAt = (u, w) => nrGround(x + u * c - w * s, z + u * s + w * c), GLASS = [0.24, 0.3, 0.35], ALU = [0.7, 0.72, 0.73], ROLL = [0.62, 0.64, 0.66];
      const long = L > 20, nb = long ? 6 : 2, bw = L / nb, wf = -W / 2, ann = (u) => { const ax = x + u * c - wf * s, az = z + u * s + wf * c; for (let j = 0; j < pb.length; j += 6) if (j !== k && pb[j + 2] < 20 && Math.hypot(pb[j] - ax, pb[j + 1] - az) < pb[j + 2] / 2 + 2.2) return true; return false; };
      for (let j = 0; j < nb; j++) { const u = (j + 0.5 - nb / 2) * bw; if (long && ann(u)) continue; const gy = gAt(u, wf);
        put(u, wf - 0.02, top - 2.75, bw - 0.9, 1.6, 0.08, ALU); for (const e of [-1, 1]) put(u + e * (bw - 1.1) / 4, wf - 0.05, top - 2.65, (bw - 1.1) / 2 - 0.1, 1.4, 0.08, GLASS);
        if (long && (j + k / 6) % 3 !== 1) { put(u, wf - 0.02, gy - 0.1, bw - 2, 3.5, 0.08, ALU); put(u, wf - 0.05, gy, bw - 2.3, 3.25, 0.08, ROLL); for (const h of [0.8, 1.6, 2.4]) put(u, wf - 0.08, gy + h, bw - 2.3, 0.05, 0.06, [0.5, 0.52, 0.54]); }
        else { put(u, wf - 0.02, gy - 0.1, Math.min(bw - 1.2, 3.2), 2.8, 0.08, ALU); put(u, wf - 0.05, gy, Math.min(bw - 1.5, 2.9), 2.55, 0.08, GLASS); } }
      if (long) { for (let j = 0; j <= nb; j++) { const u = (j - nb / 2) * bw, gy = gAt(u, wf) - 0.3; if (!ann(u)) put(u, wf - 0.14, gy, 0.36, top - gy, 0.32, [0.86, 0.86, 0.84]); } put(0, wf - 0.45, top - 0.32, L, 0.3, 1.1, PW, PR); put(0, wf - 0.1, top - 4.3, L, 0.24, 0.24, [0.86, 0.86, 0.84]); }
      else { put(0, 0, top, L + 0.5, 0.2, W + 0.5, PW, PR); for (const e of [-1, 1]) for (const h of [2.75, 6.1]) if (top - h > gAt(e * L / 2, 0) + 0.8) put(e * (L / 2 + 0.03), -W / 4, top - h, 0.08, 1.4, W / 2 - 1, GLASS, ALU); }
      const nk = Math.max(1, Math.round(L / W));   // (circles along a long block: none reach the garages or the pit lane)
      for (let j = 0; j < nk; j++) { const f = ((j + 0.5) / nk - 0.5) * L, ex = x + c * f, ez = z + s * f, r = Math.hypot(L / nk, W) / 2; exclPush(ex, ez, r + 1); CR.avoid(ex, ez, r); }
      st.buildings++;
    }
    lbStreams(o, st);
    lbSea(o, st);
    if (World.ext.lombokDan) st.dan = World.ext.lombokDan(o);   // the race day beside the circuit: js/world-lombok-dan.js (before the low growth, which keeps clear of it)
    lbVeg(o, st);
    if (API.T.def.far && API.rsFar) { out.dyn.far = lbFar(root); st.far = 1; }   // (World.update: no car, back where it was built)
    // the animals of the clearings (js/world-zivali.js) not on the service roads, the dirt tracks or the car parks, which the cells' heights do not show
    const way = st.way, inPark = lbParks(); delete st.way; st.wayPts = way.length / 3;
    out.lifeAvoid = (x, z, r) => { if (inPark(x, z)) return true; for (let k = 0; k < way.length; k += 3) { const d = r + way[k + 2] + 1.5; if ((way[k] - x) ** 2 + (way[k + 1] - z) ** 2 < d * d) return true; } return false; };
    out.noSnow = true; out.ownSeason = true;   // (8.9 degrees south: no snow, rain in winter (render.js snowy()); no autumn leaves, as built in every season)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    lombok: { tablaZad: true, ban: LB_BAN, at: LB_AT, nums: 17, numC: ['#ce1126', '#fff', '#fff'], shirts: LB_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.12, 1.02, 0.86], gravel: false, noVid: true,
      pitBox: [-217, 120, -1], mow: 0.05, verge: lbVerge,   // (the pit building on the left of the main straight, its garages along OSM's building (-216.7 .. 120.9 m), its paddock half: LK.extra; fainter mowing stripes; no farms by the circuit)
      woods: LB_WOODS, extra: lbExtra, ground: lbGround, lane: true, fl: { id: ID }, ck: 2, tableEnkrat: true,   // (tableEnkrat: one set of braking boards a corner, none across another; ck: chunks twice as big: fewer draws where much of the circuit is in view)
      kerbMin: 8, roTaper: [14, 10],   // (no scrap of a kerb shorter than 8 m; roTaper, the user's choice, 24 Dec 2026: the asphalt run-offs' ends widen over 14 m, the green band goes round a kerb over 10 m, as on Buriram, no wedge of grass where a kerb ends; the picture only: the grip stays Core's, so a few metres of the drawn grass at the ends hold like asphalt)
      pad: lbPad, padTrees: (x, z) => !!lbPad0 && lbPad0(x, z, 0) === 0,   // (the streams' swales cut into the plain; trees on their banks, not on the pit complex's pad)
      flags: { stand: [{ id: 0.8, rb: 0.2 }, { id: 0.7, tm: 0.15, rb: 0.15 }], ga: { id: 0.8, tm: 0.2 }, camp: { id: 0.85, tm: 0.15 }, pole: 'id', podium: 'id' },
      vid: [], poles: [-240, 130, 1], runoff: ['LOMBOK', 'KUTA', 'INDONESIA'], straight: [-300, 140, 1],
      farm: { wall: [0.94, 0.92, 0.86], roof: [0.6, 0.3, 0.2], end: [0.9, 0.88, 0.82], barn: [0.55, 0.45, 0.35], barnRoof: [0.6, 0.3, 0.2], barnEnd: [0.52, 0.42, 0.32] },
      tvSkip: [3, 5, 8, 11, 13], recov: [0, 9, 15], photo: [0, 2, 9, 15, 16], jets: [ID[0], [0.97, 0.97, 0.97], ID[0]],   // (TV towers at the big corners, not at the kinks and the second parts of the double corners)
      colMod: (P) => {   // the south coast of Lombok at the end of the dry season: the plain's grass straw-green, paler and browner in patches, the red earth bare in places; the circuit's watered lawns green by the track; the scrub's ground dark olive; the car parks dusty grey; the beaches' pale sand
        const SY = ((API.T.def.sk || {}).sea || {}).y, CO = lbCoast(), TL = lbTla(), cs = [0, 0, 0]; lbStrPrep();
        return (x, z, c, dd) => {
          const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.95 + (n - 0.5) * 0.16 + (m - 0.5) * 0.1;
          const fm = nrLCf(x, z, 0), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), far = sstep(-1, 3, dd == null ? 99 : dd), v = 0.92 + 0.12 * m;   // (dry from the barriers' foot on, as Sentinel-2 has it: green only by class 3 below)
          c[0] *= k; c[1] *= k; c[2] *= k * 0.96;
          const dry = (0.7 + 0.3 * sstep(0.35, 0.7, P.n3(x * 0.7 + 90, z * 0.7 - 40))) * (fm + sc);   // (also right behind the barriers and inside the tight corners, where the shared builder has its mown verge)
          if (dry > 0) { const q = sstep(0.3, 0.75, P.n1(x * 0.9 - 210, z * 0.9 + 75));   // (straw-green, paler and browner in patches)
            c[0] = lerp(c[0], lerp(1.45, 1.8, q) * v, dry); c[1] = lerp(c[1], lerp(1.18, 1.3, q) * v, dry); c[2] = lerp(c[2], lerp(1.05, 1.45, q) * v, dry); }
          const fo = nrLCf(x, z, 1) * 0.92;   // (the land cover's trees: under and between them dry litter and brown grass as well, not the shared builder's lush floor)
          if (fo > 0) { c[0] = lerp(c[0], 1.22 * v, fo); c[1] = lerp(c[1], 1.0 * v, fo); c[2] = lerp(c[2], 0.9 * v, fo); }
          const red = Math.max(TL ? TL(x, z, 2) * 0.75 : 0, sstep(0.64, 0.82, P.n1(x * 1.3 + 40, z * 1.3 - 510)) * (TL ? 0.18 : 0.75)) * fm * far;   // (the red earth where Sentinel-2 has it bare, a hint of it in patches elsewhere)
          if (red > 0) { c[0] = lerp(c[0], 1.95 * v, red); c[1] = lerp(c[1], 1.02 * v, red); c[2] = lerp(c[2], 0.95 * v, red); }
          if (sc > 0) { const t = sc * 0.5; c[0] = lerp(c[0], 1.2 * v, t); c[1] = lerp(c[1], 1.0 * v, t); c[2] = lerp(c[2], 0.9 * v, t); }
          if (se > 0) { const t = se * 0.85 * far; c[0] = lerp(c[0], 1.8 * v, t); c[1] = lerp(c[1], 1.24 * v, t); c[2] = lerp(c[2], 2.4 * v, t); }
          if (TL) {   // (Sentinel-2: the green ground, and the bare grey belt of asphalt or gravel round the circuit, from the barrier's foot on)
            const gr = TL(x, z, 3) * 0.7, gy = Math.min(1, TL(x, z, 1) * 1.15) * sstep(0, 3, dd == null ? 99 : dd) * 0.94, q = v * (0.93 + 0.14 * n);
            if (gr > 0) { c[0] = lerp(c[0], 1.33 * v, gr); c[1] = lerp(c[1], 1.03 * v, gr); c[2] = lerp(c[2], 0.86 * v, gr); }   // (a darker brown olive, no lawn, red enough over green that lbGround takes the grass picture's green out of all of it: R:G:B 1.1 : 1 : 0.74 in its pixels 30 .. 60 m from the track)
            if (gy > 0) { c[0] = lerp(c[0], 1.5 * q, gy); c[1] = lerp(c[1], 1.06 * q, gy); c[2] = lerp(c[2], 1.85 * q, gy); } }
          if (CO) CO(x, z, cs); const rk = cs[1] * (0.75 + 0.25 * m) * far;   // (the cliffs' rock (OSM): grey-brown, the scrub thinned on it)
          if (rk > 0) { c[0] = lerp(c[0], 1.55 * v, rk); c[1] = lerp(c[1], 1.38 * v, rk); c[2] = lerp(c[2], 1.6 * v, rk); }
          if (SY != null) { const sand = Math.max(cs[0], sstep(1.8, 0.6, nrDem(x, z) - SY) * (1 - cs[1])) * (1 - cs[2]) * far;   // (the beaches (OSM's outlines) and the shore elsewhere: pale sand down to the water)
            if (sand > 0) { c[0] = lerp(c[0], 2.3 * v, sand); c[1] = lerp(c[1], 1.75 * v, sand); c[2] = lerp(c[2], 2.3 * v, sand); }
            if (cs[2] > 0) { const t = cs[2] * far, w = sstep(1.0, 0.1, nrDem(x, z) - SY), q = v * (0.9 + 0.2 * n);   // (the tidal bay's flats: grey-brown mud, darker and wetter toward the water)
              c[0] = lerp(c[0], lerp(1.5, 1.05, w) * q, t); c[1] = lerp(c[1], lerp(1.08, 0.76, w) * q, t); c[2] = lerp(c[2], lerp(1.55, 1.2, w) * q, t); } }
          if (LBS) { const w = lbCarve(x, z, 4) * far;   // (the streams' swales: damp ground, greener along the banks)
            if (w > 0) { const C = LB_STR === 'c', t = C ? Math.pow(Math.min(1, w * 1.4), 0.56) * 0.8 : Math.min(1, w * 1.4) * 0.6, g = C ? [0.85, 1.05, 0.72] : [1.0, 1.05, 0.82];
              c[0] = lerp(c[0], g[0] * v, t); c[1] = lerp(c[1], g[1] * v, t); c[2] = lerp(c[2], g[2] * v, t); } }
        };
      } },
  });
  World.keep('NR', 'lombok');   // (its grids kept between its builds; World.build frees the others')
  World.ext.lombok = (scene, tex, opts) => API.extThen(World.ext.rbring(scene, tex, opts), (out) => { if (out && out.root) { out.kupi = lbKupi(out.root); out.konci = lbKonci(out.root, tex); out.lise = lbLise(out.root); out.suho = lbSuho(out.root); if (out.asphaltMat) out.asphaltMat.color.setRGB(LB_ASF[0], LB_ASF[1], LB_ASF[2]); } return out; });   // (the shared builder: js/world-rbring.js)
})();
