/* ===================================================================================================================================
   WORLD — Ujarrás, Costa Rica: the side roads from OpenStreetMap (22. 11. 2026), laid over the gore world js/world-ujarras.js builds
   -----------------------------------------------------------------------------------------------------------------------------------
   How: World.ext.ujarras is wrapped; while it runs, World.gore.build gets this file's keepOut (no trees, rocks nor pennants on the ways)
   and extra (their meshes) after its own. js/world-ujarras.js and js/tracks/ujarras.js (its def.sideRoads too) are not changed.
   Drawn (OSM), all residential with no width nor lanes tagged: 6 m (the class, as tools/proga-uvoz.mjs gives the side roads), asphalt:
     the game's side roads (def.sideRoads, drivable 90 m, drawn to 78–134 m and fading there) on past where they fade:
     w715265997 (side road 4) on along the slope above the road for about 500 m, to where it turns back to the road; w777199058 (side
     road 5) on down to its last node, about 205 m more; the two streets at the crossroads 1584 m into the race (side roads 2 and 3 since
     the start moved 1 km down Vía 224, 9. 12. 2026): w69553558 to the south (to w564087207) and w159754479 to the north, its first
     165 m (World.ujarrasObcestje.chiral: a) drawn, b) not drawn); laid on their drawn ends first, so the asphalt runs on where they fade;
     w564087207 (surface=paved) from 45 m east of w69553558 west for 455 m, 100–210 m south of the road, and w1182074216 on from
     it (unclassified, surface=unpaved: 6 m of gravel), its first 80 m.
     w698803165 (primary, route 10, lanes=2, asphalt): its arm east of the junction at the finish, 200 m of it, as wide as the track (6.6 m),
     and w679616954 (primary_link, one-way, asphalt), the slip road; the track itself takes route 10 west there (23. 12. 2026).
     w326466776 (Calle El Rincón), its first 245 m, straight on where the road turns off by the railway; w374904051 (route 416, tertiary,
     lanes=2), its first 190 m, off the road 73 m behind the start line (23. 12. 2026).
   Where a way meets the road it stops at the asphalt's edge; its free ends and where it is not drawn further fade into the ground.
   Not drawn: the track w1182074214 (over 330 m from the road).
   The park at the lookout, w705644685 (leisure=park, on the left 1.8-2.05 km from the start): inside its outline a lawn without the wild growth of the
   open slopes (ESA WorldCover: no trees on 62 % of its 5 m squares; mown, as on an openly licensed photograph of it: docs/proge/ujarras.md), CO.inPark (26. 12. 2026).
   No new def.sideRoads, stubs or gaps: driving, physics and def.hills are unchanged.
   Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«), 22. 11. 2026; moved to the track's new origin 2. 12. 2026 and 9. 12. 2026
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.ujarras !== 'function') return;
  const API = World.api, { GB, box, clamp, vrGround, vrNear } = API;

  // ---- the data: x east, z south, metres from the track's origin (the start line, 9.834159 N, 83.831094 W); flat x, z lists ----
  // [kind, the side road it carries on (its index in def.sideRoads, its own line from T0 m on) or -1, x, z, ...]
  const CHIRAL = [0, 3, -840.4, -263.9, -859.2, -273.6];   // w159754479 past side road 3
  const ARM = [2, -1, -2178.9, -972.0, -2162.1, -965.2, -2148.4, -962.9, -2138.4, -962.7, -2125.6, -964.9, -2110.6, -971.2, -2095.9, -982.0, -2058.2, -1015.7, -2007.1, -1066.3];   // w698803165: route 10's other arm at the finish
  const LINK = [0, -1, -2159.0, -939.8, -2157.9, -949.9, -2156.5, -955.5, -2152.9, -960.2, -2148.4, -962.9];   // w679616954: the slip road between the two
  const RINCON = [0, -1, -1710.6, -642.1, -1793.7, -581.6, -1836.0, -554.9, -1878.1, -535.4, -1938.1, -531.7];   // w326466776: Calle El Rincón, straight on where the road turns off by the railway
  const V416 = [2, -1, 72.1, 1.0, 73.7, 15.1, 88.3, 134.1, 89.1, 190.1];   // w374904051: route 416, off the road behind the start
  const WAYS = [
    [0, 4, -1076.0, -278.3, -1120.3, -282.7, -1132.4, -278.9, -1160.3, -265.1, -1179.1, -254.8, -1201.1, -254.5, -1224.6, -259.8, -1244.9, -264.2, -1259.9, -273.0, -1280.2, -291.2,
      -1300.8, -308.9, -1321.3, -321.2, -1338.4, -328.0, -1353.4, -335.0, -1364.8, -344.7, -1375.4, -361.2, -1397.7, -424.4, -1410.1, -449.3, -1418.6, -461.4, -1429.5, -469.3,
      -1441.8, -474.6],   // w715265997 past side road 4
    [0, 5, -1563.6, 79.0],   // w777199058 past side road 5
    [0, 2, -851.8, -29.0, -851.2, -9.4, -856.2, 9.6, -866.8, 26.5, -878.2, 42.3, -889.1, 47.6],   // w69553558 past side road 2
    CHIRAL,
    [0, -1, -844.7, 46.7, -872.2, 52.0, -889.1, 47.6, -927.2, 26.5, -979.6, -5.3, -998.0, -19.1, -1018.1, -39.7, -1031.2, -54.9, -1041.6, -60.7, -1055.5, -62.2,
      -1123.2, -55.4, -1168.7, -50.1, -1216.4, -46.0, -1236.6, -45.4, -1259.9, -48.6],   // w564087207
    [1, -1, -1259.9, -48.6, -1287.0, -39.7, -1307.5, -34.2, -1335.1, -22.3],   // w1182074216
    ARM, LINK, RINCON, V416 ];
  // the ways' kinds: half width, the soft edge beyond it, colour (times the map), on the asphalt map
  const WK = [[3.0, 0.45, [0.8, 0.8, 0.81], 1], [3.0, 0.45, [0.58, 0.53, 0.44], 0], [3.3, 0.45, [0.8, 0.8, 0.81], 1]];
  const FLARE = 9;   // ARM, LINK and RINCON leave the road at a slant: the asphalt's outer corner tapers back to the road's edge over so many metres
  const T0 = 86, FADE = 8, TILE = 400;
  const PARK = [-1310.9, -111.6, -1313.9, -95.3, -1175.1, -122.9, -1148.8, -129.3, -1105.7, -113.5, -1076.5, -121.4, -1073.5, -173.6, -1116.6, -193.8, -1137.7, -187.6, -1160.7, -157.8, -1195.9, -134.7];   // w705644685
  function inPark(x, z) {
    if (x < -1314 || x > -1073 || z < -194 || z > -95) return false;
    let q = false; for (let a = 0, b = PARK.length - 2; a < PARK.length; b = a, a += 2) { const z0 = PARK[a + 1], z1 = PARK[b + 1]; if (z0 > z !== z1 > z && x < PARK[a] + (PARK[b] - PARK[a]) * (z - z0) / (z1 - z0)) q = !q; }
    return q;
  }
  // the mown lawn: the park and the strip between its outline and the road (that the strip is mown too is an assumption)
  function inLawn(x, z) {
    if (inPark(x, z)) return true; if (x < -1330 || x > -1056 || z < -210 || z > -78) return false;
    const T = API.T, q = API.vrNear(x, z); if (q.i < 0 || q.lat > 0 || q.lat < -13) return false;
    const dx = x - T.px[q.i], dz = z - T.pz[q.i], l = 5 / (Math.hypot(dx, dz) || 1); return inPark(x + dx * l, z + dz * l);
  }
  const CO = World.ujarrasObcestje = { chiral: 'a', keepOut, extra, inPark, inLawn, stats: null };
  const ways = () => CO.chiral === 'b' ? WAYS.filter((W) => W !== CHIRAL) : WAYS;

  // ---- helpers (no rng: the world's own random sequence stays as it was) ----
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const patch = (x, z) => { const u = x / 9, v = z / 9, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv; };
  const tone = (c, x, z) => { const f = 0.95 + 0.08 * patch(x + 500, z); return [c[0] * f, c[1] * f, c[2] * f]; };
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const ss = (a, b, x) => sm((x - a) / (b - a));
  const resample = (L, step) => {   // a flat x, z list -> points at most step m apart, its corners kept
    const out = [L[0], L[1]];
    for (let q = 0; q + 3 < L.length; q += 2) {
      const ax = L[q], az = L[q + 1], bx = L[q + 2], bz = L[q + 3], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step));
      for (let t = 1; t <= m; t++) out.push(ax + (bx - ax) * t / m, az + (bz - az) * t / m);
    }
    return out;
  };
  const frame = (Q) => {   // per point: the unit normal (to the way's right), the tangent and the mitre (how much wider a corner must be)
    const n = Q.length / 2, F = [];
    const segN = (j) => { const dx = Q[2 * j + 2] - Q[2 * j], dz = Q[2 * j + 3] - Q[2 * j + 1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; };
    for (let k = 0; k < n; k++) {
      const a = k > 0 ? segN(k - 1) : null, b = k < n - 1 ? segN(k) : null, m = a && b ? [a[0] + b[0], a[1] + b[1]] : (a || b), l = Math.hypot(m[0], m[1]) || 1, nx = m[0] / l, nz = m[1] / l;
      F.push({ nx, nz, tx: nz, tz: -nx, mi: a && b ? 1 / Math.max(0.5, nx * a[0] + nz * a[1]) : 1 });
    }
    return F;
  };
  const along = (L, step, fn) => { const Q = resample(L, step); for (let k = 0; k < Q.length; k += 2) fn(Q[k], Q[k + 1]); };
  // a way's line: a side road's carrying on starts on that side road's own (smoothed) line T0 m from the road and runs to its end, then
  // OSM's; S the side road (Track.stubs), t0 where on it the line starts, sEnd the metres of the line along it
  const wayLine = (W, T) => {
    const L = W.slice(2), S = W[1] >= 0 && T && T.stubs ? T.stubs[W[1]] : null;
    if (!S || !S.x || S.n < 3) return { L, S: null, t0: 0, sEnd: -1 };
    const D = S.Lend / (S.n - 1), j0 = clamp(Math.round(T0 / D), 1, S.n - 2), P = [];
    let sEnd = 0; for (let j = j0; j < S.n; j++) { P.push(S.x[j], S.z[j]); if (j > j0) sEnd += Math.hypot(S.x[j] - S.x[j - 1], S.z[j] - S.z[j - 1]); }
    return { L: P.concat(L), S, t0: j0 * D, sEnd };
  };
  // the verge's height at offset o from sample i on a side: js/world-gore.js vProf without snow or side-road mouths
  const vergeY = (T, i, side, o) => {
    const bar = side > 0 ? T.br[i] : T.bl[i], e = T.wAt ? T.wAt(i) : T.w, y = T.hy[i];
    const gAt = (q) => vrGround(T.px[i] + T.nx[i] * side * q, T.pz[i] + T.nz[i] * side * q) - y, lift = (q, h) => [q, Math.max(h, gAt(q) + 0.05)];
    const Q = API.sledProf(T, i, side, [[e + 0.6, -0.02], lift(Math.max(e + 1.2, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]);
    let k = 0; while (k < Q.length - 2 && Q[k + 1][0] < o) k++;
    const a = Q[k], b = Q[k + 1]; return y + a[1] + (b[1] - a[1]) * clamp((o - a[0]) / Math.max(1e-3, b[0] - a[0]), 0, 1);
  };

  Object.assign(CO, { hash, patch, vergeY });   // for the plants (the second part of this file)

  // ---- no trees, rocks nor pennants on what is drawn here: gore.build calls this before it plants them (after vrPrep) ----
  function keepOut(push) {
    const T = API.T;
    for (const W of ways()) { const hw = WK[W[0]][0]; along(wayLine(W, T).L, 3, (x, z) => push(x, z, hw + 1.2)); }
  }

  // ---- the meshes: gore.build calls this (ctx: its scenery chunks, root, car parks, buildings, crowd) after its own extra ----
  function extra(ctx, tex) {
    const st = CO.stats = { chiral: CO.chiral === 'b' ? 'b' : 'a', ways: 0, wayM: 0, stubRows: 0, meshes: 0 };
    if (!ctx || !ctx.scen || !ctx.root) return;
    const T = API.T, pads = (ctx.P && ctx.P.pads) || [], blds = ctx.blds || [], CR = ctx.CR && typeof ctx.CR.avoid === 'function' ? ctx.CR : null;
    const U = {
      T, CR,
      inPad: (x, z, m) => { for (const p of pads) if (Math.hypot(x - p.x, z - p.z) < p.r + m) return true; return false; },
      inBld: (x, z, m) => { for (const b of blds) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0);
        if (Math.abs(c * dx + s * dz) < b.L / 2 + m && Math.abs(-s * dx + c * dz) < b.W / 2 + m) return true; } return false; },
      dd: (x, z) => { const nr = vrNear(x, z); return nr.i < 0 ? 1e9 : nr.dd; },
    };
    lay(ctx, tex, st, U, ways());
    closure(ctx, st);
  }

  // route 10's other arm, Calle El Rincón and route 416 are drawn, not driven: the road's barrier runs on across them, so red and white
  // boards stand along it there (as the closed ends of the drivable side roads have them)
  function closure(ctx, st) {
    st.boards = 0;
    boards(ctx, st, [LINK, ARM], 1, -6, 12);
    boards(ctx, st, [RINCON], -1, -8, 12);
    boards(ctx, st, [V416], -1, -8, 8);
  }
  // the boards across the ways WS on a side of the road (1 right, -1 left), from a samples off the first one's start to b off the last one's
  function boards(ctx, st, WS, side, a, b) {
    const T = API.T, on = (x, z) => WS.some((W) => { for (let q = 2; q + 3 < W.length; q += 2) if (segD(x, z, W[q], W[q + 1], W[q + 2], W[q + 3]) < WK[W[0]][0] + 0.2) return true; return false; });
    const i0 = vrNear(WS[0][2], WS[0][3]).i, E = WS[WS.length - 1], i1 = vrNear(E[2], E[3]).i;
    if (i0 < 0 || i1 < 0) return;
    let last = null;
    for (let i = Math.max(1, i0 + a); i <= i1 + b; i++) {
      const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.7), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; if (!on(x, z) || (last && Math.hypot(x - last[0], z - last[1]) < 2.5)) continue;
      last = [x, z]; st.boards++;
      const g = ctx.scen.get(x, z), rot = Math.atan2(T.pz[i] - T.pz[i - 1], T.px[i] - T.px[i - 1]), tx = Math.cos(rot), tz = Math.sin(rot), y = vrGround(x, z);
      for (const e of [-0.8, 0.8]) box(g, x + tx * e, y - 0.3, z + tz * e, 0.08, 1.35, 0.4, rot, [0.5, 0.5, 0.52]);
      for (const h of [0.42, 0.8]) for (let k = 0; k < 5; k++) box(g, x + tx * (k - 2) * 0.42, y + h, z + tz * (k - 2) * 0.42, 0.42, 0.24, 0.5, rot, k % 2 ? [0.94, 0.94, 0.92] : [0.8, 0.12, 0.08]);
    }
  }

  // the ways: rows across every 1.25 m (both soft edges, the half widths, the middle), on the ground; one mesh per 400 m square for the
  // opaque middle and one see-through for the soft edges and the fading stretches, per map
  function lay(ctx, tex, st, U, WS) {
    const T = U.T, R0 = (T.w || 3.8) + 0.05, tiles = new Map();
    const grit = typeof API.vrGritTex === 'function' ? API.vrGritTex() : null, asphT = (tex && tex.asphalt) || grit;
    const onRoad = (x, z) => { const nr = vrNear(x, z); return nr.i >= 0 && nr.d < R0; };
    const hard = (x, z) => onRoad(x, z) || U.inPad(x, z, 0.3);   // the cuts the ways run up to without fading: the asphalt, a car park
    const gbAt = (x, z, asph, fade) => { const key = (asph ? 'a' : 'g') + (fade ? 'f' : 'o') + Math.floor(x / TILE) + ',' + Math.floor(z / TILE);
      let t = tiles.get(key); if (!t) tiles.set(key, t = { g: new GB(true, fade), asph, fade }); return t.g; };
    const joined = (W, x, z) => { for (const V of WS) if (V !== W) for (let q = 2; q + 3 < V.length; q += 2) if (segD(x, z, V[q], V[q + 1], V[q + 2], V[q + 3]) < 1.5) return true; return false; };
    // the way's height at (x, z): on the ground, or over the verge a straight fill from the road's edge out to the ground past the ditch
    // (its soft edges go down onto the verge, so the fill has no sides to show);
    // [height, the verge's height under it (NaN off the verge)]
    const ground = (x, z) => {
      const nr = vrNear(x, z), gy = vrGround(x, z);
      if (nr.i < 0) return [gy + 0.07, NaN];
      const i = nr.i, side = nr.lat > 0 ? 1 : -1, o = Math.abs(nr.lat), o1 = (side > 0 ? T.br[i] : T.bl[i]) + 1.9, hn = nr.hn, dh = hn - T.hy[i];
      if (o >= o1) return [gy + 0.07, NaN];
      const o0 = (T.wAt ? T.wAt(i) : T.w) + 0.6, yOut = vergeY(T, i, side, o1) + dh, yEdge = hn - 0.02, vb = vergeY(T, i, side, o) + dh;
      return [Math.max(yEdge + (yOut - yEdge) * clamp((o - o0) / Math.max(0.5, o1 - o0), 0, 1), vb) + 0.05, vb];
    };
    // over a side road's drawn end: its surface as js/world-vrsic.js stubGeo draws it (+ 0.055, sunk 0.12 m over its last 6 m), 3 cm
    // up; the ground under it is levelled 0.15 m below it (vrStubH), so that is the check (and the fallback) when the query strays
    const QQ = {}, SP = { S: null, j: -1, f: 0, t: 0, u: 0, kx: 1, kz: 0 };
    const stubT = (S, x, z, tg) => { if (typeof T._stubProj !== 'function') return tg; SP.S = null; return T._stubProj(S, x, z, SP) && SP.t > 0 ? SP.t : tg; };
    const stubTop = (S, x, z, t) => {
      const tEnd = S.end === 2 ? S.L + 0.5 : S.Lend, tt = Math.min(t, tEnd), sink = tEnd > S.L + 10 ? ss(tEnd - 6, tEnd, tt) * 0.12 : 0, ref = vrGround(x, z) + 0.205 - sink;
      let y = ref;
      if (typeof T.query === 'function' && typeof T.yAt === 'function' && typeof T.stubHint === 'function') { const v = T.yAt(T.query(x, z, T.stubHint(S.k, tt), QQ)) + 0.055 - sink; if (Math.abs(v - ref) < 0.5) y = v; }
      return y + 0.03;
    };
    // a free end (not on another way) short of the asphalt but within 8 m of the road's middle (OSM's node is off the road's line):
    // carried on to the middle, so it is cut at the asphalt's edge like the others and does not fade out on the verge
    const toRoad = (W, x, z) => { if (joined(W, x, z)) return null; const nr = vrNear(x, z); return nr.i >= 0 && nr.d >= R0 && nr.d < 8 ? [x - T.nx[nr.i] * nr.lat, z - T.nz[nr.i] * nr.lat] : null; };
    // an end cut at a slant leaves a pointed corner on its outer side: a strip along the road from the cut's near corner to the outer one,
    // then tapering back to the road's edge over FLARE metres
    const along = (p) => { const n = vrNear(p[0], p[2]), i = n.i; return i < 0 ? null : { s: i + ((p[0] - T.px[i]) * T.tx[i] + (p[2] - T.pz[i]) * T.tz[i]) / T.ds, lat: n.lat }; };
    const flare = (r0, r1, r4, col) => {
      const a = along([r0.x, 0, r0.z]), f = along([r4.x, 0, r4.z]), C = along(r1.p[1]), D = along(r1.p[3]); if (!a || !f || !C || !D) return;
      const dir = f.s > a.s ? -1 : 1, side = a.lat > 0 ? 1 : -1, far = (C.s - D.s) * dir > 0, E = far ? C : D, N = far ? D : C;
      const dE = Math.abs(E.lat) - R0, dN = Math.max(0, Math.abs(N.lat) - R0), len = Math.abs(E.s - N.s) * T.ds, n0 = Math.max(1, Math.ceil(len)), n1 = FLARE; if (dE < 0.2) return;
      let pr = null;
      for (let j = 0; j <= n0 + n1; j++) {
        const m = j <= n0 ? len * j / n0 : len + j - n0, w = j <= n0 ? dN + (dE - dN) * j / n0 : dE * Math.pow(1 - (j - n0) / n1, 1.7);
        const s = N.s + dir * m / T.ds, i = Math.floor(s), t = s - i, L = (A) => A[i] + (A[i + 1] - A[i]) * t, c3 = tone(col, L(T.px), L(T.pz));
        const at = (o) => { const x = L(T.px) + L(T.nx) * side * o, z = L(T.pz) + L(T.nz) * side * o; return [x, ground(x, z)[0], z]; };
        const O = [R0, R0 + w / 2, R0 + w, R0 + w + 0.3], cur = { p: O.map(at), c: [1, 1, 1, 0].map((q) => [c3[0], c3[1], c3[2], q]), u: O.map((o) => [o / 8, s * T.ds / 8]) };
        if (pr) for (let q = 0; q < 3; q++) if (q < 2 || j > n0) gbAt(r0.x, r0.z, 1, q === 2).quadUp(pr.p[q], cur.p[q], cur.p[q + 1], pr.p[q + 1], [pr.c[q], cur.c[q], cur.c[q + 1], pr.c[q + 1]], [pr.u[q], cur.u[q], cur.u[q + 1], pr.u[q + 1]]);
        pr = cur;
      }
    };
    for (const W of WS) {
      const WL = wayLine(W, T), S = WL.S;
      let L = WL.L; if (!S) { const a = toRoad(W, L[0], L[1]); if (a) L = a.concat(L); } if (L.length >= 4) { const b = toRoad(W, L[L.length - 2], L[L.length - 1]); if (b) L = L.concat(b); }
      if (L.length < 4) continue;
      const [hw, e, col, asph] = WK[W[0]], Q = resample(L, 1.25), n = Q.length / 2, F = frame(Q);
      const OF = [-hw - e, -hw, 0, hw, hw + e], AX = [0, 1, 1, 1, 0];
      const s = [0], H = [], Sf = [], fd = new Float64Array(n), lift = new Float64Array(OF.length);
      for (let k = 1; k < n; k++) s.push(s[k - 1] + Math.hypot(Q[2 * k] - Q[2 * k - 2], Q[2 * k + 1] - Q[2 * k - 1]));
      for (let k = 0; k < n; k++) { const x = Q[2 * k], z = Q[2 * k + 1]; H.push(hard(x, z)); Sf.push(!H[k] && U.inBld(x, z, 0.3)); }
      // how far to the nearest soft cut (a free end, a building): one pass forwards, one back; a hard cut resets it
      let c = !H[0] && !joined(W, Q[0], Q[1]) ? 0 : -1e9;
      for (let k = 0; k < n; k++) { if (H[k]) c = -1e9; else if (Sf[k]) c = s[k]; fd[k] = s[k] - c; }
      c = !H[n - 1] && !joined(W, Q[2 * n - 2], Q[2 * n - 1]) ? s[n - 1] : 1e9;
      for (let k = n - 1; k >= 0; k--) { if (H[k]) c = 1e9; else if (Sf[k]) c = s[k]; fd[k] = Math.min(fd[k], c - s[k]); }
      const rows = new Array(n).fill(null);
      for (let k = 0; k < n; k++) {
        if (H[k] || Sf[k]) continue;
        const f = F[k], x = Q[2 * k], z = Q[2 * k + 1], aL = sm(fd[k] / FADE), onStub = S && s[k] <= WL.sEnd + 0.01, t = onStub ? stubT(S, x, z, WL.t0 + s[k]) : 0;
        // near a hard cut each vertex slides along the way to its edge, so the end follows the asphalt's edge
        let dir = 0, pull = false;
        for (let j = 1; j <= 6 && !dir; j++) { if (k - j >= 0 && H[k - j]) { dir = 1; pull = j === 1; } else if (k + j < n && H[k + j]) { dir = -1; pull = j === 1; } }
        const c3 = tone(col, x, z), p = [], cl = [], uv = [];
        for (let q = 0; q < OF.length; q++) {
          const o = OF[q] * f.mi; let vx = x + f.nx * o, vz = z + f.nz * o;
          if (dir) {
            const ux = f.tx * dir * 0.1, uz = f.tz * dir * 0.1;
            if (hard(vx, vz)) { for (let m = 0; m < 60 && hard(vx, vz); m++) { vx += ux; vz += uz; } }
            else if (pull) { for (let m = 0; m < 15 && !hard(vx - ux, vz - uz); m++) { vx -= ux; vz -= uz; } }
          }
          const gr = ground(vx, vz); let y = AX[q] === 0 && !isNaN(gr[1]) ? gr[1] + 0.05 : gr[0];
          if (onStub) { y = Math.max(y, stubTop(S, vx, vz, t)); lift[q] = y - gr[0]; }
          else if (S && s[k] < WL.sEnd + 4) y += lift[q] * (1 - (s[k] - WL.sEnd) / 4);   // (off its end: down onto the ground over 4 m)
          p.push([vx, y, vz]); cl.push([c3[0], c3[1], c3[2], AX[q] * aL]); uv.push(asph ? [(OF[q] + 4) / 8, s[k] / 8] : [OF[q] / 3, s[k] / 3]);
        }
        if (onStub) st.stubRows++;
        rows[k] = { p, cl, uv, aL, x, z };
        if (U.CR && k % 2 === 0 && U.dd(x, z) < 60) U.CR.avoid(x, z, hw + 0.4);
      }
      let drawn = false;
      for (let k = 1; k < n; k++) {
        const r0 = rows[k - 1], r1 = rows[k]; if (!r0 || !r1) continue;
        const xm = (r0.x + r1.x) / 2, zm = (r0.z + r1.z) / 2, full = r0.aL > 0.999 && r1.aL > 0.999;
        for (let q = 0; q + 1 < OF.length; q++) {
          const g = gbAt(xm, zm, asph, !(full && AX[q] === 1 && AX[q + 1] === 1));
          g.quadUp(r0.p[q], r1.p[q], r1.p[q + 1], r0.p[q + 1], [r0.cl[q], r1.cl[q], r1.cl[q + 1], r0.cl[q + 1]], [r0.uv[q], r1.uv[q], r1.uv[q + 1], r0.uv[q + 1]]);
        }
        st.wayM += Math.hypot(r1.x - r0.x, r1.z - r0.z); drawn = true;
      }
      if (drawn) st.ways++;
      if (W === ARM || W === LINK || W === RINCON) { const k = rows.findIndex((v) => v); if (k >= 0 && rows[k + 4]) flare(rows[k], rows[k + 1], rows[k + 4], col); }
    }
    const mats = {};
    const mat = (asph, fade) => { const key = (asph ? 'a' : 'g') + (fade ? 'f' : 'o');
      return mats[key] || (mats[key] = new THREE.MeshLambertMaterial(Object.assign({ map: asph ? asphT : grit, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 },
        fade ? { transparent: true, depthWrite: false } : {}))); };
    for (const t of tiles.values()) {
      if (t.g.empty) continue;
      const m = new THREE.Mesh(t.g.geometry(), mat(t.asph, t.fade));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'roadside-ways'; if (t.fade) m.renderOrder = 1;
      ctx.root.add(m); st.meshes++;
    }
  }

  // ---- the hook: World.ext.ujarras runs as before, with gore.build handed this file's keepOut and extra after its own ----
  const ext = World.ext, baseExt = ext.ujarras;
  ext.ujarras = function (scene, tex, opts) {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      const S2 = Object.assign({}, S, {
        keepOut: (push) => { if (typeof S.keepOut === 'function') S.keepOut(push); keepOut(push); },
        extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx, tx); return r; },
      });
      return build.call(this, sc, tx, op, S2);
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();

/* ===================================================================================================================================
   WORLD — Ujarrás, Costa Rica: the plants and the verges (25. 12. 2026, »veliko boljša grafika in realizem«), only this track's own look
   -----------------------------------------------------------------------------------------------------------------------------------
   Leaves painted here on a canvas (no picture files): one atlas of 4 x 4 cells for every plant, the grass on the asphalt's edge and the
   bark, drawn on cards with cut-out leaves; their shadows are cut out too. The trees stand where the gore builder would have planted its
   own (S.trees.omit hands their places over: World.ujarrasRastje.take); the kinds are those of the premontane wet belt (docs/proge/ujarras.md,
   »Razlike«: which of them stand by road 224 no open source says, so their mix is an assumption).
   No draws from the world's own random numbers; nothing here can be hit but the tree trunks within reach (P11, trees()).
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ujarrasObcestje) return;
  const API = World.api, { TAU, rng, clamp } = API;
  const AT = 1024, CE = 256, CUT = 0.4;   // the atlas, its cells, the alpha a leaf is cut at
  const A = { LEAF: 0, FINE: 1, BIG: 2, PALM: 3, FROND: 4, FERN: 5, TALL: 6, SOD: 7, BLOOM: 8, BOUG: 9, WEED: 10, EDGE: 11, BARK: 12, VINE: 13, BANANA: 14, GUN: 15 };
  const R = World.ujarrasRastje = { A, atlas: null, leafMat, take: null, extra: null, stats: null };

  // ---- the atlas ----
  function paint() {
    const cv = document.createElement('canvas'); cv.width = cv.height = AT; const c = cv.getContext('2d'), rn = rng(4177), ra = (a, b) => a + (b - a) * rn();
    const css = (q, k, a) => 'rgba(' + [0, 1, 2].map((i) => Math.round(clamp(q[i] * k, 0, 1) * 255)).join(',') + ',' + (a === undefined ? 1 : a) + ')';
    const cell = (k, fn) => { c.save(); c.translate((k % 4) * CE, Math.floor(k / 4) * CE); c.beginPath(); c.rect(1.5, 1.5, CE - 3, CE - 3); c.clip(); fn(); c.restore(); };
    // one leaf from its stalk (x, y), pointing to a (0: up), l long, w wide; its lit half and its rib
    const leaf = (x, y, a, l, w, col, k, rib) => {
      c.save(); c.translate(x, y); c.rotate(a);
      const half = (s) => { c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * w * 0.7, -l * 0.22, s * w * 0.55, -l * 0.72, 0, -l); c.closePath(); };
      c.fillStyle = css(col, k); half(1); c.fill(); c.fillStyle = css(col, k * 0.82); half(-1); c.fill();
      if (rib) { c.strokeStyle = css([0.72, 0.8, 0.46], k, 0.5); c.lineWidth = Math.max(0.8, w * 0.07); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -l * 0.94); c.stroke(); }
      c.restore();
    };
    // a bough: twigs of leaves, the dark ones behind first, the lit ones last
    const bough = (n, rad, l0, l1, wk, cols, rib) => {
      const tw = []; for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + ra(-0.3, 0.3), q = k ? rad * ra(0.42, 0.72) : 0; tw.push([128 + Math.cos(a) * q, 128 + Math.sin(a) * q, rad * ra(0.34, 0.52)]); }
      for (let k = 0; k < n; k++) {
        const t = k / n, T = tw[Math.floor(rn() * tw.length)], a = rn() * TAU, q = Math.pow(rn(), 0.6) * T[2], x = T[0] + Math.cos(a) * q, y = T[1] + Math.sin(a) * q, l = ra(l0, l1);
        leaf(x, y, Math.atan2(x - 128, 128 - y) + ra(-1, 1), l, l * wk * ra(0.85, 1.15), cols[Math.floor(rn() * cols.length)], 0.36 + 0.64 * Math.pow(t, 0.8) + (128 - y) / 1100, rib && t > 0.6);
      }
    };
    const GR = [[0.36, 0.5, 0.17], [0.31, 0.46, 0.16], [0.42, 0.55, 0.2], [0.28, 0.42, 0.17]], YG = [[0.5, 0.62, 0.22], [0.44, 0.58, 0.2], [0.56, 0.66, 0.28], [0.38, 0.52, 0.18]];
    cell(A.LEAF, () => bough(330, 112, 24, 40, 0.42, GR, true));
    cell(A.FINE, () => bough(560, 114, 13, 24, 0.46, YG, false));
    cell(A.BLOOM, () => { bough(170, 104, 20, 34, 0.5, GR, false); for (let k = 0; k < 230; k++) { const a = rn() * TAU, q = Math.sqrt(rn()) * 104, x = 128 + Math.cos(a) * q, y = 122 + Math.sin(a) * q; leaf(x, y, ra(-1.2, 1.2), ra(12, 22), ra(4, 7), [[0.95, 0.42, 0.12], [0.98, 0.52, 0.16], [0.86, 0.3, 0.1]][Math.floor(rn() * 3)], 0.55 + 0.5 * k / 230, false); } });
    cell(A.BOUG, () => {   // the bougainvillea: arching twigs, small leaves, and the coloured bracts over most of it
      bough(190, 108, 12, 22, 0.5, GR, false);
      for (let k = 0; k < 420; k++) { const a = rn() * TAU, q = Math.sqrt(rn()) * 108, x = 128 + Math.cos(a) * q, y = 126 + Math.sin(a) * q; leaf(x, y, ra(-1.4, 1.4), ra(10, 18), ra(6, 10), [[0.86, 0.2, 0.52], [0.93, 0.36, 0.62], [0.74, 0.14, 0.44]][Math.floor(rn() * 3)], 0.62 + 0.42 * k / 420, false); } });
    const blade = (x, y, a, l, w, bend, col, k, tip) => {   // a blade of grass from (x, y), bending over by bend; `tip` = its light at the end (k at the root)
      const tx = x + Math.sin(a) * l + bend * l * 0.45, ty = y - Math.cos(a) * l + Math.abs(bend) * l * 0.2, mx = x + Math.sin(a) * l * 0.55, my = y - Math.cos(a) * l * 0.62;
      if (tip) { const g = c.createLinearGradient(x, y, tx, ty); g.addColorStop(0, css(col, k)); g.addColorStop(0.8, css(col, tip)); c.fillStyle = g; } else c.fillStyle = css(col, k);
      c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(mx - w * 0.6, my, tx, ty); c.quadraticCurveTo(mx + w * 0.6, my, x + w / 2, y); c.closePath(); c.fill(); };
    const SG = [[0.6, 0.74, 0.3], [0.7, 0.82, 0.38], [0.54, 0.68, 0.27], [0.8, 0.82, 0.46], [0.88, 0.82, 0.52], [0.64, 0.78, 0.34]];   // (sward: light, the ground's colour comes over it)
    const GG = [[0.4, 0.54, 0.2], [0.46, 0.58, 0.24], [0.36, 0.48, 0.18], [0.54, 0.58, 0.3], [0.6, 0.56, 0.34]];
    cell(A.TALL, () => { for (let k = 0; k < 190; k++) { const t = k / 190, x = 128 + ra(-46, 46) * (1.1 - 0.4 * t), a = (x - 128) / 150 + ra(-0.34, 0.34); blade(x, 256, a, ra(110, 236) * (1 - 0.15 * t), ra(4, 8), ra(-0.7, 0.7) + a, GG[Math.floor(Math.pow(rn(), 1.5) * GG.length)], 0.4 + 0.4 * t, 0.94 + 0.2 * t);
      if (k % 13 === 6) { const X = x + Math.sin(a) * 214, Y = 256 - Math.cos(a) * 214; c.strokeStyle = css([0.62, 0.6, 0.36], 0.9); c.lineWidth = 1.6; c.beginPath(); c.moveTo(x, 250); c.quadraticCurveTo(x + (X - x) * 0.4, 130, X, Y); c.stroke(); for (let q = 0; q < 9; q++) leaf(X - Math.sin(a) * q * 4, Y + q * 5, ra(-0.6, 0.6), 11, 3.6, [0.7, 0.62, 0.42], ra(0.8, 1.05), false); } } });
    cell(A.SOD, () => { for (let k = 0; k < 210; k++) { const t = k / 210, x = ra(12, 244), e = 1 - Math.pow((x - 128) / 124, 2), l = ra(60, 236) * (0.3 + 0.7 * e) * (1 - 0.5 * t); blade(x, 256, ra(-0.5, 0.5), l, ra(5.5, 10), ra(-1, 1), SG[Math.floor(Math.pow(rn(), 1.2) * SG.length)], 0.5 + 0.36 * t, 0.96 + 0.14 * t); if (t > 0.2 && rn() < 0.1) { c.fillStyle = css([0.86, 0.78, 0.52], 1); c.fillRect(x + ra(-8, 8), 256 - l * 0.92, 4, 11); } } });
    cell(A.WEED, () => {   // low weeds: broad leaves near the ground, runners, small pale and yellow flowers
      for (let k = 0; k < 170; k++) { const t = k / 170, x = ra(18, 238), e = 1 - Math.pow((x - 128) / 120, 2), y = 252 - rn() * 150 * e * (1 - 0.3 * t), l = ra(20, 42); leaf(x, y, ra(-1.4, 1.4), l, l * ra(0.5, 0.75), GR.concat(YG)[Math.floor(rn() * 8)], 0.4 + 0.62 * t, t > 0.4); }
      for (let k = 0; k < 60; k++) blade(ra(24, 232), 256, ra(-0.4, 0.4), ra(70, 170), 4, ra(-0.6, 0.6), GG[Math.floor(rn() * 3)], ra(0.6, 1));
      for (let k = 0; k < 26; k++) { const x = ra(36, 220), y = ra(96, 214); c.fillStyle = css(k % 3 ? [0.96, 0.94, 0.88] : [0.96, 0.82, 0.22], 1); for (let q = 0; q < 5; q++) { c.beginPath(); c.arc(x + Math.cos(q / 5 * TAU) * 2.6, y + Math.sin(q / 5 * TAU) * 2.6, 2, 0, TAU); c.fill(); } } });
    // a fern's frond along a curve: pinnae on both sides, longest at a third of its length
    const frond = (x0, y0, a, len, bend, wid, col, k) => { let x = x0, y = y0, an = a; const n = 26, st = len / n;
      for (let i = 0; i < n; i++) { const t = i / n, w = wid * Math.sin(Math.PI * Math.pow(0.1 + 0.88 * t, 0.62)); for (const s of [-1, 1]) leaf(x, y, an + s * (1.36 - 0.5 * t), Math.max(3, w), Math.max(2.4, st * 1.15), col, k * (s > 0 ? 1 : 0.86), false);
        const nx = x + Math.sin(an) * st, ny = y - Math.cos(an) * st; c.strokeStyle = css([0.34, 0.3, 0.14], k); c.lineWidth = 2.2 * (1 - t) + 0.6; c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny; an += bend / n; } };
    const FC = [[0.36, 0.52, 0.18], [0.3, 0.46, 0.16], [0.44, 0.58, 0.22]];
    cell(A.FROND, () => frond(128, 254, 0, 246, 0, 104, FC[0], 1));
    cell(A.FERN, () => { for (let k = 0; k < 17; k++) { const t = k / 17, a = (k % 2 ? 1 : -1) * ra(0.08, 1.15); frond(128 + a * 10, 254, a * 0.75, ra(140, 214) * (1 - 0.25 * t), a * 1.15, ra(26, 38), FC[k % 3], 0.42 + 0.6 * t); } });
    // long leaves from the ground (heliconia, wild ginger): a rib, the blade torn here and there
    const strap = (x, y, a, l, w, bend, col, k) => { const X = (t) => x + Math.sin(a) * l * t + bend * l * 0.4 * t * t, Y = (t) => y - Math.cos(a) * l * t + Math.abs(bend) * l * 0.35 * t * t * t, n = 16;
      for (const s of [-1, 1]) { c.fillStyle = css(col, k * (s > 0 ? 1 : 0.8)); c.beginPath(); for (let i = 0; i <= n; i++) { const t = i / n; c.lineTo(X(t), Y(t)); } for (let i = n; i >= 0; i--) { const t = i / n, b = clamp((t - 0.2) / 0.8, 0, 1), W = w * Math.pow(Math.sin(Math.PI * Math.pow(b, 0.8)), 0.65) * (rn() < 0.2 ? 0.72 : 1), dx = X(t + 0.02) - X(t), dy = Y(t + 0.02) - Y(t), q = Math.hypot(dx, dy) || 1; c.lineTo(X(t) - dy / q * W * s, Y(t) + dx / q * W * s); } c.closePath(); c.fill(); }
      c.strokeStyle = css([0.7, 0.76, 0.42], k, 0.8); c.lineWidth = 2; c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(X(i / n), Y(i / n)); c.stroke(); };
    cell(A.BIG, () => { for (let k = 0; k < 19; k++) { const t = k / 19, a = (k % 2 ? 1 : -1) * ra(0.03, 0.62); strap(128 + a * 46, 256, a, ra(150, 236) * (1 - 0.3 * t), ra(15, 22), a * ra(0.3, 1.1), [[0.38, 0.56, 0.18], [0.32, 0.5, 0.17], [0.46, 0.62, 0.22]][k % 3], 0.42 + 0.62 * t);} });
    cell(A.BANANA, () => strap(128, 255, 0, 250, 44, 0, [0.44, 0.62, 0.2], 1));
    cell(A.PALM, () => { for (let k = 0; k < 9; k++) { const t = k / 9, x = 128 + ra(-62, 62) * (1 - 0.3 * t), y = 128 + ra(-62, 62) * (1 - 0.3 * t), a0 = rn() * TAU, l = ra(44, 62), pale = k % 4 === 1; for (let q = 0; q < 10; q++) { const a = a0 + q / 10 * TAU * 0.94; leaf(x, y, a, l * (0.72 + 0.28 * Math.sin((q + 0.5) / 10 * Math.PI)), 21, pale ? [0.62, 0.68, 0.52] : [[0.4, 0.55, 0.22], [0.34, 0.5, 0.2]][q % 2], 0.46 + 0.6 * t, true); } } });
    cell(A.VINE, () => { for (let k = 0; k < 30; k++) { const x = ra(14, 242), n = Math.floor(ra(7, 20)), t = k / 30; let X = x; for (let q = 0; q < n; q++) { const y = 4 + q * 12; X += ra(-4, 4); for (const s of [-1, 1]) leaf(X, y, s * 1.7 + ra(-0.5, 0.5) + Math.PI * 0.12 * s, ra(14, 24), ra(9, 14), GR.concat(YG)[Math.floor(rn() * 6)], 0.4 + 0.62 * t, false); } } });
    // the grass and earth creeping over the asphalt's edge (the cell's lower side: the verge; its upper: over the asphalt)
    cell(A.EDGE, () => {   // (seen from y = 115, over the asphalt, to y = 253, on the verge; the ends of the picture meet)
      const wv = (x, a, b, f, g) => a * Math.sin(x / 256 * TAU * 2 + f) + b * Math.sin(x / 256 * TAU * 5 + g) + 0.6 * b * Math.sin(x / 256 * TAU * 11 + g * 2);
      for (let x = 0; x < 256; x += 1.3) { const y0 = 141 + wv(x, 7, 5, 0.7, 2) + ra(-5, 5), y1 = 208 + wv(x, 12, 9, 2.6, 0.4) + ra(-14, 14); c.fillStyle = css([[0.62, 0.55, 0.4], [0.56, 0.5, 0.36], [0.68, 0.6, 0.45]][Math.floor(rn() * 3)], ra(0.8, 1.05)); c.fillRect(x, y0, 2, y1 - y0); }
      for (let k = 0; k < 240; k++) { const x = ra(0, 256), y = ra(136, 214); c.fillStyle = css([[0.74, 0.71, 0.64], [0.5, 0.45, 0.36], [0.6, 0.57, 0.5]][k % 3], ra(0.75, 1.1)); c.fillRect(x, y, ra(1.5, 4.5), ra(1.5, 3.5)); }
      for (let k = 0; k < 640; k++) { const t = k / 640, x = ra(0, 256), y = 166 + 88 * Math.pow(t, 0.75) + wv(x, 9, 7, 1.1, 3); if (y > 214 && rn() < (y - 206) / 48) continue; const a = ra(-1.1, 1.1), l = ra(14, 46), w = ra(2.4, 4.6), bd = ra(-0.9, 0.9), q = SG[Math.floor(rn() * SG.length)], sh = 0.58 + 0.46 * rn(); for (const o of [-256, 0, 256]) if (x + o > -50 && x + o < 306) blade(x + o, y, a, l, w, bd, q, sh); } });
    // over it, in the part of the cell the asphalt's edge leaves clear: fallen leaves (left) and small flowers seen from above (right, pale: the vertices colour them)
    cell(A.EDGE, () => { const rk = rng(991), rb = (a, b) => a + (b - a) * rk(), PL = [[0.52, 0.38, 0.22], [0.66, 0.5, 0.28], [0.74, 0.58, 0.3], [0.42, 0.3, 0.19], [0.6, 0.42, 0.2], [0.5, 0.54, 0.24]];
      for (let k = 0; k < 58; k++) { const an = rb(0, TAU), q = Math.sqrt(rk()), x = 64 + Math.cos(an) * q * 50, y = 56 + Math.sin(an) * q * 42, a = rb(0, TAU), l = rb(8, 15), w = l * rb(0.4, 0.6), c0 = PL[k % 6]; for (const [d, h, o] of [[1.5, 0.4, 0.8], [0, rb(0.8, 1.15), 1]]) { c.fillStyle = css(c0, h, o); c.beginPath(); c.ellipse(x + d, y + d, l / 2, w / 2, a, 0, TAU); c.fill(); } }
      for (let k = 0; k < 46; k++) { const an = rb(0, TAU), q = Math.sqrt(rk()), x = 192 + Math.cos(an) * q * 50, y = 56 + Math.sin(an) * q * 42, R0 = rb(2.1, 3.5), a = rb(0, TAU), h = rb(0.86, 1); for (let j = 0; j < 5; j++) { c.fillStyle = css([1, 1, 1], h * (0.9 + 0.1 * (j % 2))); c.beginPath(); c.ellipse(x + Math.cos(a + j * 1.257) * R0 * 0.6, y + Math.sin(a + j * 1.257) * R0 * 0.6, R0 * 0.62, R0 * 0.44, a + j * 1.257, 0, TAU); c.fill(); } } });
    cell(A.BARK, () => { c.fillStyle = css([0.52, 0.48, 0.41], 1); c.fillRect(0, 0, 256, 256); for (let k = 0; k < 900; k++) { const x = rn() * 256, y = rn() * 256; c.fillStyle = css([[0.42, 0.38, 0.31], [0.6, 0.57, 0.5], [0.36, 0.33, 0.27], [0.5, 0.52, 0.38]][Math.floor(rn() * 4)], 1, ra(0.25, 0.7)); c.fillRect(x, y, ra(2, 9), ra(5, 30)); }
      for (let k = 0; k < 34; k++) { c.fillStyle = css(k % 2 ? [0.72, 0.73, 0.66] : [0.4, 0.47, 0.25], 1, 0.6); c.beginPath(); c.ellipse(rn() * 256, rn() * 256, ra(5, 16), ra(6, 22), rn(), 0, TAU); c.fill(); } });
    // the gunnera's leaf from above: round, lobed and toothed, a notch at the stalk, thick pale ribs that fork, the blade puckered between them
    cell(A.GUN, () => { const rk = rng(615), X0 = 128, Y0 = 150, L = 9, rad = (t) => { const f = Math.abs(((t * L) % 1) - 0.5) * 2; return (112 - 34 * Math.pow(f, 2.2) + 5 * Math.sin(t * 190)) * (0.86 + 0.2 * Math.sin(Math.PI * t)); }, an = (t) => -Math.PI * 0.93 + t * Math.PI * 1.86;
      const P = (t, q) => [X0 + Math.sin(an(t)) * rad(t) * q, Y0 - Math.cos(an(t)) * rad(t) * q], G0 = [0.33, 0.5, 0.18];
      c.fillStyle = css(G0, 0.86); c.beginPath(); c.moveTo(X0, Y0); for (let i = 0; i <= 260; i++) c.lineTo(...P(i / 260, 1)); c.closePath(); c.fill(); c.save(); c.clip();
      for (let k = 0; k < 900; k++) { const p = P(rk(), Math.sqrt(rk())), w = 2 + rk() * 5; c.fillStyle = css(k % 3 ? G0 : [0.46, 0.6, 0.24], 0.62 + rk() * 0.5, 0.5); c.beginPath(); c.ellipse(p[0], p[1], w, w * 0.6, rk() * TAU, 0, TAU); c.fill(); }
      const rib = (a, b, w) => { c.strokeStyle = css([0.2, 0.32, 0.12], 0.8, 0.7); c.lineWidth = w + 2.5; c.beginPath(); c.moveTo(a[0] + 1.5, a[1] + 1.5); c.lineTo(b[0] + 1.5, b[1] + 1.5); c.stroke(); c.strokeStyle = css([0.64, 0.68, 0.38], 1, 0.8); c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); };
      for (let k = 0; k < L; k++) { const t = (k + 0.5) / L; rib([X0, Y0], P(t, 0.93), 3.4); for (const d of [-1, 1]) { rib(P(t, 0.42), P(t + d * 0.034, 0.84), 1.9); rib(P(t, 0.64), P(t + d * 0.022, 0.92), 1.3); } } c.restore(); });
    return c.getImageData(0, 0, AT, AT);
  }

  // the green of the leaves as the satellite sees the woods (Sentinel-2, 6-64 m from the road: G/R 1.03-1.14, B/R 0.89-0.91, the medians in
  // js/world-realizem5.js). Only the ground had been moved to it: on the game's pictures the crowns stood at 1.5-1.7 and 0.56-0.68, a yellower,
  // brighter green than the grass beside them. A leaf close by is greener than a satellite's pixel (which has the gaps and the shadows in it), so
  // they go part of the way (LEAFSAT: the assumption), every texel's brightness kept; flowers, bracts, bark and the grasses stay
  const LEAFSAT = 0.42, LEAVES = [A.LEAF, A.FINE, A.BIG, A.PALM, A.FROND, A.FERN, A.WEED, A.VINE, A.GUN];
  function satLeaves(d) {
    for (const k of LEAVES) for (let y = 0; y < CE; y++) for (let x = 0; x < CE; x++) {
      const o = (((k >> 2) * CE + y) * AT + (k & 3) * CE + x) * 4, a = d[o], g = d[o + 1], b = d[o + 2]; if (!d[o + 3] || g <= a * 1.12 || g <= b) continue;
      const l = 0.3 * a + 0.59 * g + 0.11 * b, t = l / (0.3 + 0.59 * 1.12 + 0.11 * 0.9), w = LEAFSAT; d[o] = a + (t - a) * w; d[o + 1] = g + (t * 1.12 - g) * w; d[o + 2] = b + (t * 0.9 - b) * w;
    }
  }
  // its mip levels, made here: the colour runs on under the clear texels (no dark rims) and a leaf's share of the picture stays as it is close by
  function atlas() {
    const low = API.LOD && API.LOD.tier === 0; if (R.atlas && R.atlas.userLow === low) return R.atlas;
    if (typeof document === 'undefined' || typeof ImageData === 'undefined') return null;   // the tests in Node: no picture, no plants
    const im = paint(); satLeaves(im.data);
    R.mean = []; for (let q = 0; q < 16; q++) { const m = [0, 0, 0]; let n = 0; for (let y = q === A.EDGE ? 114 : 0; y < 256; y += 2) for (let x = 0; x < 256; x += 2) { const k = (((q >> 2) * 256 + y) * AT + (q & 3) * 256 + x) * 4; if (im.data[k + 3] > 127) { n++; for (let z = 0; z < 3; z++) m[z] += im.data[k + z]; } } R.mean.push(m.map((v) => Math.max(0.05, v / Math.max(1, n) / 255))); }
    const lv = [{ w: AT, d: im.data }];
    while (lv[lv.length - 1].w > 1) {
      const a = lv[lv.length - 1], w = a.w >> 1, d = new Uint8ClampedArray(w * w * 4), s = a.d;
      for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) {
        let r = 0, g = 0, b = 0, t = 0; const o = (y * w + x) * 4;
        for (let k = 0; k < 4; k++) { const q = ((y * 2 + (k >> 1)) * a.w + x * 2 + (k & 1)) * 4, l = s[q + 3]; r += s[q] * l; g += s[q + 1] * l; b += s[q + 2] * l; t += l; }
        if (t) { d[o] = r / t; d[o + 1] = g / t; d[o + 2] = b / t; } d[o + 3] = t / 4;
      }
      lv.push({ w, d });
    }
    for (let l = lv.length - 2; l >= 0; l--) { const a = lv[l], b = lv[l + 1]; for (let y = 0; y < a.w; y++) for (let x = 0; x < a.w; x++) { const o = (y * a.w + x) * 4; if (a.d[o + 3] < 8) { const p = ((y >> 1) * b.w + (x >> 1)) * 4; a.d[o] = b.d[p]; a.d[o + 1] = b.d[p + 1]; a.d[o + 2] = b.d[p + 2]; } } }
    const thr = CUT * 255, share = [], up = new Array(16).fill(1);
    for (let l = 0; l < lv.length; l++) { const c = CE >> l, a = lv[l]; if (c < 1) break;
      for (let k = 0; k < 16; k++) {
        const X = (k % 4) * c, Y = Math.floor(k / 4) * c, h = new Uint32Array(256); for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) h[a.d[((Y + y) * a.w + X + x) * 4 + 3]]++;
        if (!l) { let n = 0; for (let q = Math.ceil(thr); q < 256; q++) n += h[q]; share[k] = n / (c * c); continue; }
        if (c >= 4) { let n = 0, q = 255; while (q > 8 && n + h[q] < share[k] * c * c) n += h[q--]; up[k] = clamp(thr / q, 1, 6); }
        if (up[k] > 1) for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) { const o = ((Y + y) * a.w + X + x) * 4 + 3; a.d[o] = a.d[o] * up[k]; }
      } }
    const px = lv.map((a, l) => l ? new ImageData(a.d, a.w, a.w) : im).slice(low ? 1 : 0), cv = document.createElement('canvas'); cv.width = cv.height = px[0].width; cv.getContext('2d').putImageData(px[0], 0, 0);
    const t = API.ownRnd(() => new THREE.Texture(cv)); t.mipmaps = px; t.generateMipmaps = false; t.flipY = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 1; t.needsUpdate = true; t.userLow = low;   // (crowns' cards mostly face the camera: more readings of the picture cost time and showed nothing)
   
    return (R.atlas = t);
  }

  // the leaves' material: cut out, lit from the outside of the crown on both faces, let the camera see the car (as every tree does)
  const LIT = 1.5;   // vertex colours are kept in bytes: 1 = this much
  // (flat: for the plants on the ground and the edge of the road, on the high level only: their cards do not dissolve, nothing of them stands against the sky)
  function leafMat(out, flat) {
    const map = atlas(); if (!map) return null; const low = API.LOD.tier === 0, high = API.LOD.tier === 2; if (!high) flat = false;
    const m = API.ownRnd(() => API.ouCutMat(new THREE.MeshLambertMaterial({ map, color: new THREE.Color(LIT, LIT, LIT), vertexColors: true, alphaTest: CUT, side: THREE.DoubleSide }), out.dyn.ouCut)), prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      prev(sh, r); sh.fragmentShader = sh.fragmentShader.split('( gl_FrontFacing ) ? vLightFront : vLightBack').join('vLightFront').split('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack').join('vIndirectFront');
      // (the shadow on a leaf from five readings of the shadow map, as the game's cheaper shadows have it, instead of seventeen: its soft edge is lost among the leaves anyway)
      sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replace(low || high ? /#if defined\( SHADOWMAP_TYPE_PCF \)/g : '#if defined( SHADOWMAP_TYPE_PCF )', '#if 0'));
      // (then one reading only, on every level. On the low and the high one the soft filter of js/render-senca.js goes too, or it would still take its sixteen: hence every PCF branch above)
      sh.fragmentShader = sh.fragmentShader.replace(/shadow = \( texture2DCompare\( shadowMap, shadowCoord\.xy, shadowCoord\.z \) \* 2\.0 \+[\s\S]*?\/ 6\.0;/, 'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );');
      if (low || flat) return;   // (the low quality level: the dissolving costs more there than it shows)
      // a card of a crown (its normals are half as long: Buf.nk) that is seen from its edge dissolves: it would be a coloured stick in the air beside the tree
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 ujE;').replace('#include <project_vertex>', '#include <project_vertex>\nujE = vec4( mvPosition.xyz, 1.0 - step( 0.6, dot( normal, normal ) ) );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 ujE;').replace('#include <alphatest_fragment>', '#if __VERSION__ >= 300 || defined( GL_OES_standard_derivatives )\nvec3 ujD = cross( dFdx( ujE.xyz ), dFdy( ujE.xyz ) );\ndiffuseColor.a *= mix( 1.0, smoothstep( 0.12, 0.34, abs( dot( ujD, ujE.xyz ) ) / max( length( ujD ) * length( ujE.xyz ), 1e-9 ) ), ujE.w );\n#endif\n#include <alphatest_fragment>');
    };
    m.extensions = { derivatives: true };   // (WebGL 1; WebGL 2 has them)
    m.customProgramCacheKey = () => 'ujLeaf' + (low ? 0 : flat ? 'F' : high ? 'H' : '');
    m.userData.depth = API.ownRnd(() => new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: CUT }));
    return m;
  }

  // ---- merged cards: 4 vertices each, one mesh per piece of land (typed arrays that double when full: as lists of numbers the plants took a second more to build) ----
  function Buf() { this.n = 0; this.m = 0; this.nk = 127; this.dark = null; this.P = new Float32Array(1536); this.N = new Int8Array(1536); this.C = new Uint8ClampedArray(1536); this.U = new Uint16Array(1024); this.X = new Uint32Array(1536); }
  const twice = (a) => { const b = new a.constructor(a.length * 2); b.set(a); return b; };
  // in the shadow map only the first `half` indices, in the picture all of them (a function of its own: closures made inside mesh() would keep the lists of the whole build, some 100 MB, for as long as the track stands)
  function shadowPart(m, g, half) { g.setDrawRange(0, half); m.onBeforeRender = () => { g.drawRange.count = Infinity; }; m.onAfterRender = () => { g.drawRange.count = half; }; }
  Buf.prototype = {
    // what was added since the index m0 casts no shadow
    noShadow(m0) { const D = this.dark || (this.dark = []); for (let j = m0 / 6; j < this.m / 6; j++) D[j] = true; },
    v(px, py, pz, nx, ny, nz, c, k, u, v) {
      const i = this.n++, a = i * 3, l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1; if (a + 3 > this.P.length) { this.P = twice(this.P); this.N = twice(this.N); this.C = twice(this.C); this.U = twice(this.U); }
      const P = this.P, N = this.N, C = this.C, U = this.U; P[a] = px; P[a + 1] = py; P[a + 2] = pz; const nk = this.nk / l; N[a] = nx * nk; N[a + 1] = ny * nk; N[a + 2] = nz * nk;
      C[a] = c[0] * k * 255 / LIT; C[a + 1] = c[1] * k * 255 / LIT; C[a + 2] = c[2] * k * 255 / LIT; U[i * 2] = Math.round(u * 65535); U[i * 2 + 1] = Math.round(v * 65535); return i;   // (u, v: all within 0 to 1)
    },
    q(a, b, c, d) { const i = this.m; if (i + 6 > this.X.length) this.X = twice(this.X); const X = this.X; X[i] = a; X[i + 1] = b; X[i + 2] = c; X[i + 3] = a; X[i + 4] = c; X[i + 5] = d; this.m = i + 6; },
    // a card of the cell k: its middle (x, y, z), half its width (ax, ay, az), half its height (bx, by, bz), normals away from (ox, oy, oz), k0 and k1: how light its foot and its top are
    card(k, x, y, z, ax, ay, az, bx, by, bz, ox, oy, oz, col, k0, k1, fl) {
      const c = k % 4, r = Math.floor(k / 4), u0 = (c + (fl ? 0.988 : 0.012)) / 4, u1 = (c + (fl ? 0.012 : 0.988)) / 4, v0 = (r + 0.988) / 4, v1 = (r + 0.012) / 4;
      let X = x - ax - bx, Y = y - ay - by, Z = z - az - bz; const a = this.v(X, Y, Z, X - ox, Y - oy, Z - oz, col, k0, u0, v0);
      X = x + ax - bx; Y = y + ay - by; Z = z + az - bz; this.v(X, Y, Z, X - ox, Y - oy, Z - oz, col, k0, u1, v0);
      X = x + ax + bx; Y = y + ay + by; Z = z + az + bz; this.v(X, Y, Z, X - ox, Y - oy, Z - oz, col, k1, u1, v1);
      X = x - ax + bx; Y = y - ay + by; Z = z - az + bz; this.v(X, Y, Z, X - ox, Y - oy, Z - oz, col, k1, u0, v1); this.q(a, a + 1, a + 2, a + 3);
    },
    // a leaf or a frond along the points Q, w wide; normals up and a little outwards
    strip(k, Q, sx, sz, w, col, k0, k1) {
      const n = Q.length - 1; let a = 0, b = 0;
      for (let j = 0; j <= n; j++) { const t = j / n, q = Q[j], v = (Math.floor(k / 4) + 0.988 - 0.976 * t) / 4, l = k0 + (k1 - k0) * t, c = this.v(q[0] - sx * w / 2, q[1], q[2] - sz * w / 2, sz * 0.4 * t - sx * 0.25, 1, -sx * 0.4 * t - sz * 0.25, col, l, (k % 4 + 0.012) / 4, v), d = this.v(q[0] + sx * w / 2, q[1], q[2] + sz * w / 2, sz * 0.4 * t + sx * 0.25, 1, -sx * 0.4 * t + sz * 0.25, col, l, (k % 4 + 0.988) / 4, v); if (j) this.q(a, b, d, c); a = c; b = d; }
    },
    // a stem through the points Q with the radii r, n sides, bark
    tube(Q, r, n, col, k0, k1) {
      let pr = 0; const m = Q.length - 1;
      for (let j = 0; j <= m; j++) {
        const a = Q[Math.max(0, j - 1)], b = Q[Math.min(m, j + 1)]; let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
        let ux = dy * 0.95 - dz * 0.1, uy = dz * 0.3 - dx * 0.95, uz = dx * 0.1 - dy * 0.3; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
        const wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux, st = this.n;
        for (let q = 0; q <= n; q++) { const an = q / n * TAU, c = Math.cos(an), s = Math.sin(an), X = ux * c + wx * s, Y = uy * c + wy * s, Z = uz * c + wz * s; this.v(Q[j][0] + X * r[j], Q[j][1] + Y * r[j], Q[j][2] + Z * r[j], X, Y, Z, col, k0 + (k1 - k0) * j / m, (A.BARK % 4 + 0.08 + 0.84 * q / n) / 4, (Math.floor(A.BARK / 4) + (j % 2 ? 0.08 : 0.92)) / 4); }
        if (j) for (let q = 0; q < n; q++) this.q(pr + q, pr + q + 1, st + q + 1, st + q); pr = st;
      }
    },
    mesh(mat, name, cast) {
      return API.ownRnd(() => {
        const g = new THREE.BufferGeometry(), n = this.n, M = this.m, S = this.X; g.setAttribute('position', new THREE.BufferAttribute(this.P.slice(0, n * 3), 3));
        g.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(new Uint8Array(this.C.buffer.slice(0, n * 3)), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(this.U.slice(0, n * 2), 2, true));
        // into the shadow map go the stems and every second card only (every `cast`-th; first in the index): the shadow hardly changes, its pass costs half
        let half = 0; const x = new (n > 65535 ? Uint32Array : Uint16Array)(M);
        if (cast) { const U = this.U, D = this.dark, on = (j) => !(D && D[j / 6]) && (j / 6 % cast === 0 || (U[S[j] * 2] < 16384 && U[S[j] * 2 + 1] > 49151)); let o = 0; for (let w = 0; w < 2; w++) { for (let j = 0; j < M; j += 6) if (on(j) === !w) for (let q = 0; q < 6; q++) x[o++] = S[j + q]; if (!w) half = o; } } else x.set(S.subarray(0, M));
        g.setIndex(new THREE.BufferAttribute(x, 1)); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, mat); m.name = name; m.castShadow = !!cast; m.receiveShadow = true; if (cast) { m.customDepthMaterial = mat.userData.depth; shadowPart(m, g, half); } m.matrixAutoUpdate = false; m.updateMatrix(); return m;
      });
    },
  };

  // ---- the plants, each into a Buf b; rn: its own random numbers ----
  const GOLD = 2.39996, vary = (rn, c, d) => { const l = 1 + (rn() - 0.5) * d, w = (rn() - 0.5) * d * 0.7; return [c[0] * (l + w), c[1] * l, c[2] * (l - w * 0.6)]; };
  // a crown: n puffs of m cards on an ellipsoid round (x, y, z), the cards s across; lo: how light its underside is
  function crown(b, rn, x, y, z, rx, ry, n, m, s, cell, col, lo) {
    b.nk = 64; const oy = y - ry * 0.55, jit = n < 8 ? 0.4 : 0.7;   // (a far crown has few clumps: they keep together, or one hangs in the air beside the tree)
    for (let j = 0; j < n; j++) {
      const cy = 1 - 1.5 * (j + 0.5) / n, a = j * GOLD + rn() * 0.9, q = Math.sqrt(Math.max(0, 1 - cy * cy)), f = 0.58 + rn() * 0.26, dx = Math.cos(a) * q, dz = Math.sin(a) * q, lie = clamp((0.35 - cy) / 0.6, 0, 1);   // lie: the lowest boughs spread flat
      for (let k = 0; k < m; k++) {
        let nx = (dx + (rn() - 0.5) * 1.2) * (1 - 0.55 * lie), ny = cy * 0.8 + 0.4 + (rn() - 0.5) + 0.5 * lie, nz = (dz + (rn() - 0.5) * 1.2) * (1 - 0.55 * lie); const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
        let ux = nz, uz = -nx; const ul = Math.hypot(ux, uz); if (ul < 0.05) { ux = 1; uz = 0; } else { ux /= ul; uz /= ul; }
        const vx = ny * uz, vy = nz * ux - nx * uz, vz = -ny * ux, r = rn() * TAU, c = Math.cos(r), e = Math.sin(r), h = s * (0.42 + rn() * 0.2);
        let X = dx * rx * f + (rn() - 0.5) * s * jit, Y = y + cy * ry * f + (rn() - 0.5) * s * 0.45, Z = dz * rx * f + (rn() - 0.5) * s * jit; const l = lo + (1.14 - lo) * clamp((Y - y + ry) / (2 * ry), 0, 1);
        // an upright card would hang under the crown like a sheet, or stand beside it: it is lifted and drawn in
        const low = y - ry * 1.05 + Math.abs(vy) * (Math.abs(c) + Math.abs(e)) * h * 0.85, out = Math.max(1, Math.hypot(X, Z) / (rx * 0.9)); Y = Math.max(Y, Math.min(low, y + ry * 0.35)); X = x + X / out; Z = z + Z / out;
        b.card(cell, X, Y, Z, (ux * c + vx * e) * h, vy * e * h, (uz * c + vz * e) * h, (vx * c - ux * e) * h, vy * c * h, (vz * c - uz * e) * h, x, oy, z, col, l, l, rn() < 0.5);
      }
    }
    b.nk = 127;
  }
  // cards round one foot, leaning outwards
  function tuft(b, rn, cell, x, y, z, w, h, n, lean, col, k0, k1) {
    const a0 = rn() * TAU;
    for (let j = 0; j < n; j++) {
      const a = a0 + j / n * TAU + (rn() - 0.5) * 0.7, le = lean * (0.7 + rn() * 0.6), H = h * (0.82 + rn() * 0.36) / 2, W = w * (0.85 + rn() * 0.3) / 2, c = Math.cos(a), s = Math.sin(a), sl = Math.sin(le), cl = Math.cos(le);
      b.card(cell, x + c * sl * H, y + cl * H, z + s * sl * H, -s * W, 0, c * W, c * sl * H, cl * H, s * sl * H, x - c * h * 0.5, y - h * 1.3, z - s * h * 0.5, col, k0, k1, rn() < 0.5);
    }
  }
  // the ground's own colour at a place, with its drifts (set in R.extra); the colour that makes a cell's mean k times that colour
  // the green of the grass and of the forest floor as the satellite sees it (Sentinel-2, js/world-realizem5.js recolours the ground so once
  // the world is built): the same rule here, or the blades standing on it would be yellower than the ground itself
  function sat(x, z, c) {
    if (typeof API.vrLCf !== 'function') return c; const w0 = API.vrLCf(x, z, 0), w1 = API.vrLCf(x, z, 1), W = w0 + w1, [r, g, b] = c; if (W <= 0 || r <= 0) return c;
    const t = clamp((g / r - 1) / 0.06, 0, 1), veg = t * t * (3 - 2 * t) * Math.min(1, W); if (veg <= 0) return c;
    const g2 = g + (Math.min(g, (w0 * 1.1 + w1 * 1.15) / W * r) - g) * veg, b2 = b + (Math.max(b, (w0 * 0.8 + w1 * 0.84) / W * r) - b) * veg, k = (0.3 * r + 0.59 * g + 0.11 * b) / (0.3 * r + 0.59 * g2 + 0.11 * b2);
    c[0] = r * k; c[1] = g2 * k; c[2] = b2 * k; return c;
  }
  let soil = null, sX = NaN, sZ = 0, sC = null;   // (sX, sZ, sC: the ground's colour at the last place; the blades of a tuft share it)
  const fresh = (c) => { c[1] = Math.min(1, c[1] * 1.05); c[2] *= 0.82; return c; };
  // the terrain's own colour at a place, as ctx.gColAt blends it, with the nodes of its grid kept: the plants ask for it a hundred thousand times
  function gridCol(ctx) {
    const G = API.VR.G, V = API.VRC, K = new Map(), node = (i, j) => { const k = j * G.nx + i; let c = K.get(k); if (!c) K.set(k, c = ctx.gColAt(G.x0 + i * V, G.z0 + j * V)); return c; };
    return (x, z) => {
      const gx = clamp((x - G.x0) / V, 1, G.nx - 2.001), gz = clamp((z - G.z0) / V, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
      const a = node(i, j), b = node(i + 1, j), c = node(i, j + 1), d = node(i + 1, j + 1), wa = (1 - u) * (1 - v), wb = u * (1 - v), wc = (1 - u) * v, wd = u * v;
      for (let k = 0; k < 3; k++) o[k] = a[k] * wa + b[k] * wb + c[k] * wc + d[k] * wd;
      return o;
    };
  }
  function like(cell, rn, x, z, k, d) { if (x !== sX || z !== sZ) { sX = x; sZ = z; sC = soil ? soil(x, z) : [0.36, 0.44, 0.22]; } const g = sC, m = R.mean ? R.mean[cell] : [0.5, 0.5, 0.5], a = k * (1 - d / 2 + d * rn()), h = (rn() - 0.5) * d * 0.5; return [Math.min(1, g[0] * a * (1 + h) / m[0]), Math.min(1, g[1] * a / m[1]), Math.min(1, g[2] * a * (1 - h) / m[2])]; }
  // one card across the way (dx, dz), leaning along it: the camera follows the road, so a band of grass is always seen from its broad side.
  // `turn` (radians) is how far the cards stray from it: low grass seen from above needs a wide one, or its rows show like ripples; the more a
  // card is turned away, the flatter it lies, so that the camera above still sees its blades. It takes the light nearly as the ground under it does
  function band(b, rn, cell, x, y, z, dx, dz, w, h, lean, col, k0, k1, turn = 1.1) {
    const q = (rn() - 0.5) * turn; if (turn > 1.1) lean += Math.abs(q) * 0.42; const c = Math.cos(q), s = Math.sin(q), X = dx * c - dz * s, Z = dx * s + dz * c, sl = Math.sin(lean) * h / 2, cl = Math.cos(lean) * h / 2, W = w / 2;
    b.card(cell, x + X * sl, y + cl, z + Z * sl, -Z * W, 0, X * W, X * sl, cl, Z * sl, x - X * h * 0.5, y - h * 1.6 - w * 1.5, z - Z * h * 0.5, col, k0, k1, rn() < 0.5);
  }
  // ground cover: one card that lies on the slope like a shingle, its lower edge on the ground and the upper one q off it; (nx, ny, nz) the slope's
  // normal, (dx, dz) the way the cards take on level ground. `hang` turns it over: fixed at the top, the lower end free (creepers over a bank)
  function shingle(b, rn, cell, x, y, z, nx, ny, nz, dx, dz, w, h, q, hang, col, k0, k1) {
    const nh = Math.hypot(nx, nz), st = clamp((nh - 0.15) * 4, 0, 1); let ux = dx * (1 - st) - (nh > 1e-3 ? nx / nh : 0) * st, uz = dz * (1 - st) - (nh > 1e-3 ? nz / nh : 0) * st;
    const yaw = (rn() - 0.5) * 1.1, c = Math.cos(yaw), s = Math.sin(yaw), ax = ux * c - uz * s, az = ux * s + uz * c; let uy = -(ax * nx + az * nz) / Math.max(0.2, ny); const ul = Math.hypot(ax, uy, az) || 1; ux = ax / ul; uy /= ul; uz = az / ul;
    const wx = uy * nz - uz * ny, wy = uz * nx - ux * nz, wz = ux * ny - uy * nx, cq = Math.cos(q), sq = Math.sin(q) * (hang ? -1 : 1), vx = ux * cq + nx * sq, vy = uy * cq + ny * sq, vz = uz * cq + nz * sq, H = h / 2, W = w / 2, lf = hang ? Math.sin(q) * h * 0.9 : 0;
    const X = x + vx * H + nx * lf, Y = y + vy * H + ny * lf, Z = z + vz * H + nz * lf;
    b.card(cell, X, Y, Z, wx * W, wy * W, wz * W, vx * H, vy * H, vz * H, x - nx * h * 1.3, y - (ny + 0.5) * h * 1.3, z - nz * h * 1.3, col, k0, k1, rn() < 0.5);
  }
  // arching fronds from one foot (ferns, tree ferns, bananas): L long, W wide, rising at e0 and falling to e1
  function rosette(b, rn, cell, x, y, z, L, W, n, e0, e1, col, k0, k1, sg) {
    const a0 = rn() * TAU;
    for (let j = 0; j < n; j++) {
      const a = a0 + j / n * TAU + (rn() - 0.5) * 0.5, c = Math.cos(a), s = Math.sin(a), l = L * (0.8 + rn() * 0.35) / sg, Q = [[x, y, z]], d = (rn() - 0.5) * 0.3; let r = 0, h = 0;
      for (let q = 0; q < sg; q++) { const e = e0 + (e1 - e0) * (sg > 1 ? q / (sg - 1) : 0.5) + d; r += Math.cos(e) * l; h += Math.sin(e) * l; Q.push([x + c * r, y + h, z + s * r]); }
      b.strip(cell, Q, -s, c, W * (0.85 + rn() * 0.3), col, k0, k1);
    }
  }
  // gunnera ("sombrilla de pobre"): a few huge round leaves on thick reddish stalks, each a shallow bowl that leans outwards (docs/proge/ujarras.md, source 17)
  function gunnera(b, rn, x, y, z, R0, low) {
    const n = low ? 4 : 5 + Math.floor(rn() * 3), a0 = rn() * TAU, u0 = 3 / 4 + 0.003, v0 = 3 / 4 + 0.003, S = 0.244;
    for (let j = 0; j < n; j++) {
      const a = a0 + j * GOLD, mid = j === 0, r = R0 * (mid ? 0.8 : 0.72 + rn() * 0.4), q = mid ? 0.15 : R0 * (0.75 + rn() * 0.45), h = R0 * (mid ? 1.25 : 0.62 + rn() * 0.5), ca = Math.cos(a), sa = Math.sin(a), tl = mid ? 0.12 : 0.3 + rn() * 0.35, ct = Math.cos(tl), st = Math.sin(tl);
      const cx = x + ca * q, cy = y + h, cz = z + sa * q, col = vary(rn, [0.92, 0.95, 0.86], 0.24);
      if (!low) b.tube([[x, y - 0.2, z], [x + ca * q * 0.45, y + h * 0.7, z + sa * q * 0.45], [cx, cy - 0.02, cz]], [0.07, 0.055, 0.04], 3, [0.9, 0.62, 0.44], 0.6, 0.95);
      const m = low ? 1 : 2, at = b.n;
      for (let i = 0; i <= m; i++) for (let k = 0; k <= m; k++) {   // (e: outwards, w: across; the notch of the picture towards the plant's middle)
        const e = i / m * 2 - 1, w = k / m * 2 - 1, up = low ? 0.05 : (e || w) ? 0.16 * r : 0, E = e * r, W = w * r;
        b.v(cx + ca * (E * ct + up * st) - sa * W, cy - E * st + up * ct, cz + sa * (E * ct + up * st) + ca * W, ca * (st - e * 0.35) + sa * w * 0.35, 1, sa * (st - e * 0.35) - ca * w * 0.35, col, 0.86 + 0.16 * (mid ? 1 : 0.6 + 0.4 * Math.abs(e)), u0 + (k / m) * S, v0 + (1 - i / m) * S);
      }
      for (let i = 0; i < m; i++) for (let k = 0; k < m; k++) { const t = at + i * (m + 1) + k; b.q(t, t + 1, t + m + 2, t + m + 1); }
    }
  }
  // bromeliads on a tree: on a few of the larger trees, many together, on the stem and the boughs (docs/proge/ujarras.md, source 18)
  function perched(b, rn, S, r0, low) {
    const n = low ? 3 : 11 + Math.floor(rn() * 7);
    for (let k = 0; k < n; k++) {
      const s = S[k % S.length], t = 0.25 + 0.7 * rn(), a = rn() * TAU, L = 0.5 + rn() * 0.45, x = s[0][0] + (s[1][0] - s[0][0]) * t + Math.cos(a) * r0, y = s[0][1] + (s[1][1] - s[0][1]) * t, z = s[0][2] + (s[1][2] - s[0][2]) * t + Math.sin(a) * r0, c = rn() < 0.3 ? vary(rn, [1.7, 0.78, 0.6], 0.2) : vary(rn, [1.3, 1.3, 0.8], 0.24);
      rosette(b, rn, A.BANANA, x, y, z, L, L * 0.62, low ? 5 : 8, 1.05, low ? 0.4 : 0.05, c, 0.62, 1.1, low ? 1 : 2);
    }
  }
  const PALE = [1.35, 1.34, 1.24], BROWN = [0.82, 0.74, 0.64], FERNY = [0.55, 0.45, 0.36];
  // kind: 0 round broadleaf, 1 tall forest tree with a flat crown, 2 guarumo, 3 tree fern, 4 orange-flowered shade tree
  function tree(b, rn, kind, x, y, z, h, wide, near) {
    if (kind === 3) { const H = h, lx = (rn() - 0.5) * 0.7, lz = (rn() - 0.5) * 0.7; b.tube([[x, y - 0.4, z], [x + lx * 0.4, y + H * 0.5, z + lz * 0.4], [x + lx, y + H, z + lz]], [0.17, 0.11, 0.1], near ? 5 : 3, FERNY, 0.75, 0.95); rosette(b, rn, A.FROND, x + lx, y + H - 0.05, z + lz, 2.5, 1.5, near ? 11 : 7, 0.72, -0.5, vary(rn, [1.02, 1.06, 1], 0.24), 0.6, 1.12, near ? 3 : 2); return; }
    const lx = (rn() - 0.5) * h * 0.13, lz = (rn() - 0.5) * h * 0.13, flat = kind === 1 ? 0.34 : kind === 4 ? 0.5 : 0.62 + rn() * 0.16, rx = Math.min(wide, h * (kind === 1 ? 0.27 : kind === 4 ? 0.36 : 0.31) * (0.85 + rn() * 0.3)), ry = rx * flat, cy = h - ry, r0 = 0.07 + h * 0.0155, tone = kind === 0 ? BROWN : PALE;
    const top = [x + lx, y + cy - ry * (kind === 1 ? 1.1 : 0.7), z + lz], wa = [x + lx * 0.35, y + (top[1] - y) * 0.5, z + lz * 0.35];
    if (kind === 2) {   // guarumo: a thin pale stem, a candelabrum of boughs, a parasol of palmate leaves on each
      const n = near ? 6 : 4, H = h * 0.62; b.tube([[x, y - 0.4, z], [x + lx * 0.5, y + H, z + lz * 0.5]], [0.13 + h * 0.006, 0.09], near ? 5 : 3, PALE, 0.8, 1); const g = vary(rn, [1.02, 1.05, 1], 0.2);
      for (let j = 0; j < n; j++) { const a = j * GOLD + rn(), q = j ? 1.1 + rn() * 1.5 : 0.2, e = [x + lx * 0.5 + Math.cos(a) * q, y + H + (h - H) * (0.45 + 0.55 * rn()) + (j ? 0 : 0.8), z + lz * 0.5 + Math.sin(a) * q];
        if (near) b.tube([[x + lx * 0.5, y + H - 0.2, z + lz * 0.5], [e[0] - Math.cos(a) * q * 0.25, y + H + (e[1] - y - H) * 0.45, e[2] - Math.sin(a) * q * 0.25], e], [0.08, 0.06, 0.05], 3, PALE, 0.9, 1);
        tuft(b, rn, A.PALM, e[0], e[1] - 0.15, e[2], 1.9, 1.9, near ? 4 : 2, 1.25, g, 0.8, 1.12); }
      return;
    }
    if (near) b.tube([[x - lx * 0.1, y - 0.5, z - lz * 0.1], [x, y + 0.9, z], wa, top], [r0 * 1.75, r0, r0 * 0.8, r0 * 0.55], 5, tone, 0.62, 0.95); else b.tube([[x, y - 0.5, z], top], [r0, r0 * 0.55], 3, tone, 0.6, 0.85);
    const col = vary(rn, kind === 1 ? [0.84, 0.92, 0.9] : kind === 4 ? [1.24, 1.2, 1.1] : [0.96, 0.98, 0.94], kind === 4 ? 0.16 : 0.36), cell = kind === 4 ? A.BLOOM : kind === 1 || rn() < 0.42 ? A.FINE : A.LEAF, cx = x + lx * 1.2, cz = z + lz * 1.2;
    if (near) {
      const S = [[[x, y + 1.4, z], wa], [wa, top], [[x, y + 1.4, z], wa]];
      for (let j = 0; j < 4; j++) { const a = j * 1.571 + rn() * 1.1, q = rx * (0.45 + rn() * 0.2); b.tube([[top[0], top[1] - ry * 0.25 * j, top[2]], [cx + Math.cos(a) * q, y + cy + ry * (rn() * 0.5 - 0.1), cz + Math.sin(a) * q]], [r0 * 0.42, r0 * 0.16], 3, tone, 0.75, 0.9); S.push([top, [cx + Math.cos(a) * q, y + cy + ry * 0.3, cz + Math.sin(a) * q]]); }
      crown(b, rn, cx, y + cy, cz, rx, ry, (kind === 1 ? 11 : 10) - (API.LOD.tier === 2 ? 2 : 0), API.LOD.tier === 0 ? 2 : 3, Math.min(3.3, rx * 0.86), cell, col, 0.5);
      if (h > 8.5 && rn() < 0.36) { perched(b, rn, S, r0, API.LOD.tier === 0); R.stats.perched = (R.stats.perched || 0) + 1; }
    } else crown(b, rn, cx, y + cy, cz, rx, ry, 5, 2, rx * 1.24, cell, col, 0.54);
  }

  // ---- the trees stand where the gore builder would have planted its own ----
  let places = [];
  // the crowns seen from above (x, z, radius), by 8 m squares: where the wood's roof has gaps
  const roof = new Map(), roofKey = (i, j) => (i + 8192) * 16384 + j + 8192;
  function roofAdd(x, z, r) { const k = roofKey(Math.floor(x / 8), Math.floor(z / 8)); let L = roof.get(k); if (!L) roof.set(k, L = []); L.push(x, z, r); }
  function roofed(x, z, m) { const i = Math.floor(x / 8), j = Math.floor(z / 8); for (let a = i - 1; a <= i + 1; a++) for (let c = j - 1; c <= j + 1; c++) { const L = roof.get(roofKey(a, c)); if (L) for (let q = 0; q < L.length; q += 3) { const u = x - L[q], v = z - L[q + 1], d = L[q + 2] + m; if (d > 0 && u * u + v * v < d * d) return true; } } return false; }
  // plants set one by one (the lookout in js/world-ujarras.js): { kind: a tree's kind or a name from planted(), x, z, h[, y, r, wild: not where spectators stand] }
  const own = R.own = [];
  // the lookout's buildings and their way (js/world-ujarras.js, entrance): rectangles [x, z, the u axis, half lengths along u and v]; nothing grows there
  const bare = R.bare = [];
  R.inBare = (x, z, m, wood) => { for (const r of bare) { if (wood && r[6]) continue; const p = x - r[0], q = z - r[1]; if (Math.abs(p * r[2] + q * r[3]) < r[4] + m && Math.abs(q * r[2] - p * r[3]) < r[5] + m) return true; } return false; };
  R.take = (x, z) => { places.push(x, z); return true; };
  R.begin = () => { places = []; own.length = 0; bare.length = 0; return R.take; };
  function planted(b, rn, o) {
    const y = o.y !== undefined ? o.y : API.vrGround(o.x, o.z) - 0.1;
    if (o.kind === 'boug') { crown(b, rn, o.x, y + o.h * 0.5, o.z, o.r, o.h * 0.5, 7, 3, Math.min(0.75, o.r * 0.95), A.BOUG, o.col || [1, 1, 1], 0.55); return; }
    if (o.kind === 'ginger') {   // red ginger: a clump of leafy canes (its red spikes: js/world-ujarras.js, entrance)
      for (let k = 0; k < 5; k++) { const a = k * 2.4 + rn(), e = k ? 0.1 + rn() * 0.14 : 0, x = o.x + Math.cos(a) * e, z = o.z + Math.sin(a) * e, h = o.h * (0.7 + rn() * 0.4), c = vary(rn, [0.6, 0.76, 0.52], 0.22);
        rosette(b, rn, A.BANANA, x, y, z, h * 1.05, 0.17, 3, 1.4, 0.75, c, 0.6, 1.02, 2); rosette(b, rn, A.BANANA, x, y + h * 0.4, z, h * 0.62, 0.17, 4, 1.05, 0.1, c, 0.7, 1.12, 2); }
      return; }
    if (o.kind === 'cane') {   // long arching grass at the brink (js/world-ujarras.js, brink): a fountain of blades
      const c = like(A.TALL, rn, o.x, o.z, 1.3, 0.3), g = [c[0] * 0.94, c[1] * 1.08, c[2] * 0.8];
      // (260 of them on 66 m of the road: seven blades (six on the low level) of two pieces each, a little wider; with eleven of three they were half of all the plants' triangles there and a sixth of the frame)
      const w = API.LOD.tier === 0 ? 0.52 : 0.56, n = API.LOD.tier === 0 ? 2 : 3;
      rosette(b, rn, A.TALL, o.x, y, o.z, o.h * 1.15, o.h * w, n, 1.4, 0.45, g, 0.62, 1.2, 2); rosette(b, rn, A.TALL, o.x, y, o.z, o.h * 1.1, o.h * w, 4, 1.05, -0.5, g, 0.55, 1.12, 2); return; }
    if (o.kind === 'stump') {   // an old dark stump, broken off, with bromeliads on it
      const h = o.h, r = o.r, lx = (rn() - 0.5) * 0.35, lz = (rn() - 0.5) * 0.35, D = [0.52, 0.45, 0.37];
      b.tube([[o.x, y - 0.35, o.z], [o.x + lx * 0.4, y + h * 0.5, o.z + lz * 0.4], [o.x + lx, y + h, o.z + lz]], [r * 1.35, r, r * 0.86], 7, D, 0.5, 0.95);
      b.tube([[o.x - lx, y - 0.3, o.z - lz + r * 0.9], [o.x - lx * 1.4, y + h * 0.62, o.z - lz + r * 1.1]], [r * 0.62, r * 0.4], 5, D, 0.45, 0.9);
      const c = vary(rn, [1.12, 1.2, 0.62], 0.16);
      rosette(b, rn, A.BANANA, o.x + lx, y + h - 0.12, o.z + lz, 0.62, 0.12, 8, 1.3, 0.4, c, 0.6, 1.15, 2); rosette(b, rn, A.BANANA, o.x + lx, y + h - 0.1, o.z + lz, 0.52, 0.12, 7, 0.8, -0.3, c, 0.55, 1.05, 2);
      rosette(b, rn, A.BANANA, o.x - lx * 1.4, y + h * 0.58, o.z - lz + r * 1.1, 0.42, 0.1, 7, 1.0, 0.1, vary(rn, [1.2, 1.12, 0.6], 0.16), 0.6, 1.1, 2); return; }
    if (o.kind === 'banana') {   // a clump of stems of unlike height, long leaves split by the wind, a dry one or two hanging down the stem
      for (let k = 0; k < (o.n || 4); k++) { const a = k * 2.4 + rn(), e = k ? 0.5 + rn() * 0.5 : 0, x = o.x + Math.cos(a) * e, z = o.z + Math.sin(a) * e, h = o.h * (k ? 0.45 + rn() * 0.5 : 1), lx = Math.cos(a) * 0.16 * h * (k ? 0.6 : 0.2), lz = Math.sin(a) * 0.16 * h * (k ? 0.6 : 0.2), l = 1.35 + 0.42 * h, c = vary(rn, [1, 1.04, 0.9], 0.24);
        b.tube([[x, y - 0.3, z], [x + lx * 0.4, y + h * 0.5, z + lz * 0.4], [x + lx, y + h, z + lz]], [0.17, 0.13, 0.08], 6, [0.86, 0.92, 0.52], 0.6, 1);
        rosette(b, rn, A.BANANA, x + lx, y + h - 0.1, z + lz, l, l * 0.78, 4, 1.35, 0.35, c, 0.72, 1.14, 3); rosette(b, rn, A.BANANA, x + lx, y + h - 0.2, z + lz, l * 0.95, l * 0.74, 4, 0.8, -0.5, vary(rn, [0.96, 1, 0.86], 0.2), 0.62, 1.06, 3);
        if (h > 1.8) rosette(b, rn, A.BANANA, x + lx, y + h - 0.3, z + lz, l * 0.7, l * 0.4, 2, -0.8, -1.5, [1.3, 0.96, 0.6], 0.55, 0.8, 2); }
      return; }
    if (o.kind !== 'palm') { tree(b, rn, o.kind, o.x, y, o.z, o.h, o.r || 9, true); return; }
    // a palm: a slender ringed stem, slightly bent, a head of arching fronds and a few dry ones hanging under it
    const a = rn() * TAU, l = o.h * 0.12, c = Math.cos(a) * l, s = Math.sin(a) * l, q = [o.x + c, y + o.h, o.z + s];
    b.tube([[o.x, y - 0.4, o.z], [o.x + c * 0.18, y + o.h * 0.4, o.z + s * 0.18], [o.x + c * 0.55, y + o.h * 0.75, o.z + s * 0.55], q], [0.22, 0.15, 0.13, 0.12], 7, PALE, 0.7, 1);
    rosette(b, rn, A.FROND, q[0], q[1], q[2], 3.1, 1.35, 9, 1.15, -0.55, [1.02, 1.04, 0.92], 0.62, 1.12, 4);
    rosette(b, rn, A.FROND, q[0], q[1] - 0.05, q[2], 3.0, 1.3, 8, 0.6, -1.0, [0.96, 1, 0.9], 0.56, 1.05, 4);
    rosette(b, rn, A.FROND, q[0], q[1] - 0.15, q[2], 2.2, 0.9, 4, -0.7, -1.4, [1.25, 1, 0.7], 0.6, 0.85, 2);
  }
  function trees(ctx, T, mat, stats) {
    const { vrNear, vrGround, vrLCf } = API, low = API.LOD.tier === 0, C = new Map(), cut = 16, CAST = 10, mine = (World.ext.ujarrasDan && World.ext.ujarrasDan.mine) || [], eye = World.ujarrasOgled; fall.clear(); roof.clear();
    for (let q = 0; q < places.length; q += 2) {
      const x = places[q], z = places[q + 1], nr = vrNear(x, z), dd = nr.i < 0 ? 200 : nr.dd, axis = nr.i < 0 ? 200 : Math.abs(nr.lat), rn = rng(Math.floor(World.ujarrasObcestje.hash(Math.round(x * 8), Math.round(z * 8)) * 2147483000) + 1), near = dd < cut, r = rn(), wood = vrLCf(x, z, 1);
      if (World.ujarrasRastje.inBare(x, z, 2.2, true)) continue;   // (the lookout's buildings)
      if (mine.some((m) => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (m[2] + 1.4) ** 2)) continue;
      if (eye && (x - eye[0]) ** 2 + (z - eye[1]) ** 2 < 17 * 17) continue;   // (the lookout: only its own plants)
      const kind = wood > 0.5 ? (r < 0.44 ? 0 : r < 0.68 ? 1 : r < 0.79 ? 2 : r < 0.95 && dd < 45 ? 3 : 0) : (r < 0.68 ? 0 : r < 0.8 ? 4 : r < 0.9 ? 2 : 1);
      const h = kind === 3 ? 2.2 + rn() * 3.2 : kind === 1 ? 14 + rn() * 7 : kind === 2 ? 8 + rn() * 5 : kind === 4 ? 7 + rn() * 4 : 8 + rn() * 7.5, key = (near ? 'n' : 'f') + Math.floor(x / 96) + ',' + Math.floor(z / 96);
      if (dd < 40) roofAdd(x, z, kind === 3 ? 1.8 : kind === 2 ? 1.6 : Math.min(Math.max(1.8, axis - 4.6), h * (kind === 1 ? 0.27 : 0.32)));
      if (dd < 12 && kind !== 3) drop(x, z, kind === 4 ? 6 : 7, kind === 4 ? 2 : 1);
      let b = C.get(key); if (!b) C.set(key, b = new Buf()); const m0 = b.m; tree(b, rn, kind, x, vrGround(x, z) - 0.1, z, h, Math.max(1.8, axis - 4.6), near); if (near && dd > CAST) b.noShadow(m0);   // (deeper in the wood a tree's shadow falls on other trees; drawing it cost much of the frame)
      if (axis < T.w + 23 && API.trdno) API.trdno(ctx.out, x, z, Math.min(0.45, kind === 3 ? 0.17 : kind === 2 ? 0.13 + h * 0.006 : (0.07 + h * 0.0155) * (near ? 1.3 : 1)), 1);   // P11: a trunk within a car's reach is solid (all of them over 10 cm at bumper height; js/trki/predmeti.js)
      stats.trees++; if (near) stats.near++;
    }
    { const rn = rng(77); for (const o of own) { if ((o.kind === 'banana' || o.wild) && mine.some((m) => (o.x - m[0]) ** 2 + (o.z - m[1]) ** 2 < (m[2] + 1.2) ** 2)) continue; const key = 'n' + Math.floor(o.x / 96) + ',' + Math.floor(o.z / 96); let b = C.get(key); if (!b) C.set(key, b = new Buf()); planted(b, rn, o); } }
    const L = []; for (const [k, b] of C) { const m = b.mesh(mat, k[0] === 'n' ? 'ujDrevje' : 'ujGozd', k[0] === 'n' ? (low ? 6 : 8) : 0); m.receiveShadow = false; ctx.root.add(m); L.push([m, 430]); }
    places = []; return L;
  }
  // the cells (4 m) under the crowns that reach the road's edge: 1 leaves, 2 the petals of a tree in flower
  const fall = new Map(), fallKey = (x, z) => (Math.floor(x / 4) + 8192) * 16384 + Math.floor(z / 4) + 8192;
  function drop(x, z, r, k) { for (let a = -r; a <= r; a += 3) for (let b = -r; b <= r; b += 3) if (a * a + b * b <= r * r) { const q = fallKey(x + a, z + b); if ((fall.get(q) || 0) < k) fall.set(q, k); } }

  // ---- undergrowth: ferns, broad leaves, bushes and tall grass in drifts from the barrier outwards; low grass on the verge ----
  const OFFS = [0.55, 1.2, 1.95, 2.8, 3.8, 5, 6.4, 8, 10, 12.4, 15.2, 18.5], WILD = [14, 17, 20.5, 24, 28, 32.5, 37.5, 43, 49, 56];
  const YOUNG = [2.6, 4.6, 7, 10, 13.5, 17.5], YP = [0.5, 0.5, 0.42, 0.36, 0.3, 0.26];   // the young trees: distance behind the barrier, how likely a place is tried
  // (the middle quality level has the low one's thinner planting: the full one cost it a third of the frame in the wood at 1060-1130 m)
  function under(ctx, T, mat, stats) {
    const { vrNear, vrGround, vrLCf } = API, { hash, patch, vergeY, inLawn } = World.ujarrasObcestje, low = API.LOD.tier < 2, least = API.LOD.tier === 0, C = new Map(), sp = ctx.CR && ctx.CR.sp, mine = (World.ext.ujarrasDan && World.ext.ujarrasDan.mine) || [];
    const buf = (x, z, k) => { const key = k + Math.floor(x / 64) + ',' + Math.floor(z / 64); let b = C.get(key); if (!b) C.set(key, b = new Buf()); return b; };
    // (where the spectators stand, each with the cells round it, as numbers: text keys for every look-up took a quarter of a second)
    const MM = 8192, full = new Set(); if (sp) for (const s of sp.keys()) { const q = s.indexOf(','), a = +s.slice(0, q), b = +s.slice(q + 1); for (let c = -1; c <= 1; c++) for (let d = -1; d <= 1; d++) full.add((a + c + MM) * 2 * MM + b + d + MM); }
    const people = (x, z) => full.has((Math.floor(x / 0.8) + MM) * 2 * MM + Math.floor(z / 0.8) + MM) || World.ujarrasRastje.inBare(x, z, 0.1);   // (nor through the lookout's buildings and their way)
    let near = [];   // the day's own things near the stretch being planted
    const free = (x, z, r) => { if (people(x, z)) return false; for (let q = 0; q < near.length; q++) { const m = near[q], a = x - m[0], b = z - m[1], d = m[2] + r; if (a * a + b * b < d * d) return false; } return true; };
    const look = World.ujarrasOgled || null;   // the lookout: nothing tall in front of it
    // the young trees of the wood's edge, most of them in the gaps of its roof: the crowns covered a third of the ground on the first ten metres and two
    // thirds behind them, so the wood opened towards the road; a real one closes there. Their crowns begin low, near the ground (kinds, height: assumption)
    const feet = new Map(), shaded = (x, z) => { const L = feet.get(fallKey(x, z)); if (L) for (let q = 0; q < L.length; q += 3) if ((x - L[q]) ** 2 + (z - L[q + 1]) ** 2 < L[q + 2]) return true; return false; };
    for (let i = 1; i < T.N - 1; i++) {
      near = mine.filter((m) => Math.hypot(T.px[i] - m[0], T.pz[i] - m[1]) < Math.max(T.bl[i], T.br[i]) + 30 + m[2]);
      for (const side of [-1, 1]) for (let j = 0; j < YOUNG.length; j++) {
        if (hash(i * 53 + j, side * 31 + 3) > YP[j]) continue;
        const o = (side > 0 ? T.br[i] : T.bl[i]) + YOUNG[j] + (hash(i * 53 + j, side * 31 + 1) - 0.5) * 2, al = (hash(i * 53 + j, side * 31 + 2) - 0.5) * T.ds, x = T.px[i] + T.nx[i] * side * o + T.nz[i] * al, z = T.pz[i] + T.nz[i] * side * o - T.nx[i] * al;
        if (vrLCf(x, z, 1) < 0.6 || vrLCf(x, z, 3) > 0.2 || vrLCf(x, z, 5) > 0.2 || (hash(i * 53 + j, side * 31 + 5) > (least ? 0.2 : 0.45) && roofed(x, z, -0.3)) || ctx.excluded(x, z)) continue;
        const nr = vrNear(x, z); if (nr.i < 0 || nr.dd < 2 || inLawn(x, z) || World.ujarrasRastje.inBare(x, z, 2.2) || !free(x, z, 1.7) || (look && (x - look[0]) ** 2 + (z - look[1]) ** 2 < 26 * 26)) continue;
        const rn = rng(Math.floor(hash(i * 53 + j, side * 31 + 4) * 2147483000) + 1), r = Math.min(nr.dd - 0.35, 1.45 + rn() * 0.85), h = r * (1.5 + rn() * 0.9), y = vrGround(x, z) - 0.1, c = rn();
        crown(buf(x, z, 'q'), rn, x, y + h * 0.56, z, r, h * 0.52, low && !least ? 5 : 4, least ? 1 : 2, r * (least ? 1.5 : 1.2), c < 0.45 ? A.LEAF : c < 0.8 ? A.FINE : A.BIG, vary(rn, [0.92, 0.97, 0.9], 0.34), 0.42);
        roofAdd(x, z, r); stats.young = (stats.young || 0) + 1;
        for (let a = -4; a <= 4; a += 4) for (let d = -4; d <= 4; d += 4) { const k = fallKey(x + a, z + d); let L = feet.get(k); if (!L) feet.set(k, L = []); L.push(x, z, r * r * 0.42); }
      }
    }
    for (const side of [-1, 1]) for (let i = 1; i < T.N - 1; i++) {
      const bar = side > 0 ? T.br[i] : T.bl[i], e = T.wAt ? T.wAt(i) : T.w, tx = T.nz[i], tz = -T.nx[i];
      if (!(bar > e)) continue;
      near = mine.filter((m) => Math.hypot(T.px[i] - m[0], T.pz[i] - m[1]) < bar + 64 + m[2]);
      // the verge: tufts of grass between the asphalt and the barrier, taller towards the barrier
      const wide = bar - e - 0.4, nv = clamp(Math.round(wide * (low ? 1.2 : 2)), 2, least ? 5 : low ? 8 : 16), dl = Math.hypot(T.px[i + 1] - T.px[i], T.pz[i + 1] - T.pz[i]) || 1, dx = (T.px[i + 1] - T.px[i]) / dl, dz = (T.pz[i + 1] - T.pz[i]) / dl;
      for (let j = 0; j < nv; j++) {
        const u = (j + hash(i * 37 + j, side * 71 + 5)) / nv, o = e + 0.34 + wide * u, al = (hash(i * 37 + j, side * 71 + 6) - 0.5) * 2.1, x = T.px[i] + T.nx[i] * side * o + tx * al, z = T.pz[i] + T.nz[i] * side * o + tz * al, f = patch(x * 2.2, z * 2.2);
        const mown = inLawn(x, z); if (hash(i * 37 + j, side * 71 + 7) > (f * 1.9 - 0.25) * (mown ? 0.35 : 1) || ctx.excluded(x, z) || people(x, z)) continue;
        const nr = vrNear(x, z); if (nr.i < 0 || nr.dd > 0.1 || Math.abs(nr.lat) < e + 0.2) continue;
        const rn = rng(Math.floor(hash(i * 41 + j, side * 5 + 9) * 2147483000) + 1), t = clamp((o - e) / 3.4, 0, 1), h = (0.17 + 0.27 * t) * (0.65 + 0.7 * rn()) * (0.55 + 0.95 * f) * (mown ? 0.45 : 1), weed = f > 0.55 && rn() < 0.16 && !mown;
        band(buf(x, z, 'g'), rn, weed ? A.WEED : A.SOD, x, vergeY(T, i, side, o) - 0.03, z, dx, dz, 0.3 + h * (1.2 + 1.3 * rn()), h, 0.2 + 0.45 * rn(), like(weed ? A.WEED : A.SOD, rn, x, z, weed ? 1.2 : 1.06, 0.3), 0.92, 1.18, 3); stats.tufts++;
      }
      // the ditch at the barrier line: taller, uneven grass that closes it
      for (let j = 0; j < (low ? 2 : 4); j++) {
        const o = bar - 0.45 + 1.75 * hash(i * 31 + j, side * 7 + 21), al = (hash(i * 31 + j, side * 7 + 22) - 0.5) * T.ds, x = T.px[i] + T.nx[i] * side * o + tx * al, z = T.pz[i] + T.nz[i] * side * o + tz * al, f = patch(x * 1.4 - 80, z * 1.4 + 33);
        if (hash(i * 31 + j, side * 7 + 23) > 0.42 + f || ctx.excluded(x, z) || vrLCf(x, z, 5) > 0.2 || vrLCf(x, z, 3) > 0.5 || !free(x, z, 0.3) || inLawn(x, z)) continue;
        const nr = vrNear(x, z); if (nr.i < 0 || nr.dd < -0.6 || nr.dd > 1.5) continue;
        const rn = rng(Math.floor(hash(i * 43 + j, side * 7 + 24) * 2147483000) + 1), h = (0.34 + 0.42 * f) * (0.7 + 0.6 * rn()), c = rn() < 0.6 ? A.SOD : A.TALL;
        band(buf(x, z, 'g'), rn, c, x, vergeY(T, i, side, o) - 0.04, z, dx, dz, h * (c === A.SOD ? 1.9 : 1.2), h * (c === A.SOD ? 1 : 1.25), 0.15 + 0.45 * rn(), like(c, rn, x, z, 1.1, 0.4), 0.74, 1.24, 2.4); stats.jarek = (stats.jarek || 0) + 1;
      }
      for (let j = 0; j < OFFS.length; j++) {
        const st = j ? OFFS[j] - OFFS[j - 1] : 0.7, per = T.ds / st, n = Math.floor(per + hash(i * 17 + j, side * 3 + 1));
        for (let k = 0; k < n; k++) {
          const a = i * 41 + j * 7 + k, h1 = hash(a, side * 19 + 2), h2 = hash(a, side * 19 + 3), h3 = hash(a, side * 19 + 4);
          const o = bar + OFFS[j] + (h1 - 0.5) * st, al = (h2 - 0.5) * T.ds, x = T.px[i] + T.nx[i] * side * o + tx * al, z = T.pz[i] + T.nz[i] * side * o + tz * al;
          // (the cheap tests first, the nearest point of the road last)
          const wood = vrLCf(x, z, 1), g = patch(x * 0.9, z * 0.9), p = wood > 0.4 ? 0.62 + 0.5 * g : 0.3 + 0.75 * g; if (h3 > p * (least ? 0.4 : low ? 0.5 : OFFS[j] < 4 ? 0.7 : 0.45) || vrLCf(x, z, 5) > 0.2 || vrLCf(x, z, 3) > 0.5) continue;
          const nr = vrNear(x, z); if (nr.i < 0 || nr.dd < 0.32 || inLawn(x, z) || shaded(x, z) || ctx.excluded(x, z) || World.ujarrasRastje.inBare(x, z, 0.1)) continue;   // (shaded: hidden in a young tree)
          const g2 = patch(x * 0.45 + 40, z * 0.45 - 17);
          const rn = rng(Math.floor(hash(a + 5, side * 19 + 8) * 2147483000) + 1), r = rn(), y = (nr.dd < 1.6 ? vergeY(T, i, side, Math.min(o, bar + 1.9)) : vrGround(x, z)) - 0.06, nearby = nr.dd < 1.8 && !low, tall = clamp(0.45 + nr.dd * 0.16, 0.5, 1.15);
          let kind;   // 0 fern, 1 broad leaves, 2 bush, 3 tall grass, 4 weeds
          if (wood > 0.4) kind = g2 < 0.36 ? (r < 0.62 ? 0 : r < 0.8 ? 4 : r < 0.92 ? 1 : 2) : g2 < 0.58 ? (r < 0.42 ? 2 : r < 0.66 ? 1 : r < 0.86 ? 0 : 3) : (r < 0.4 ? 3 : r < 0.66 ? 4 : r < 0.84 ? 2 : 0);
          else kind = g2 < 0.4 ? (r < 0.66 ? 3 : 4) : g2 < 0.62 ? (r < 0.45 ? 4 : r < 0.97 ? 3 : 2) : (r < (g2 > 0.76 ? 0.42 : 0.08) ? 2 : r < 0.5 ? 4 : r < 0.6 ? 0 : 3);   // (open pasture: grass and weeds, the bushes in a few thickets only, not one every few metres)
          // (the front of the shrubs wanders in and out: planted along the barrier line they stood in a row)
          if ((kind === 1 || kind === 2) && nr.dd < 0.4 + (wood > 0.4 ? 2.6 : 5) * patch(x * 0.55 + 11, z * 0.55 - 29)) kind = r * 7 % 1 < 0.55 ? 3 : 4;
          const big = kind === 2 || kind === 1; if (!free(x, z, big ? 0.9 : 0.5)) continue;
          const b = buf(x, z, 'q');   // (the undergrowth casts no shadows: hardly seen under the crowns, but drawn twice)
          if (look && big && (x - look[0]) ** 2 + (z - look[1]) ** 2 < 22 * 22) continue;
          if (kind === 0) { const L = (0.75 + rn() * 0.7) * tall, c = vary(rn, [0.98, 1.04, 0.92], 0.3); if (nearby) rosette(b, rn, A.FROND, x, y, z, L * 1.15, L * 0.62, 7, 1.12, 0.05, c, 0.5, 1.14, 2); else tuft(b, rn, A.FERN, x, y, z, L * 1.9, L * 1.5, 3, 0.62, c, 0.55, 1.1); }
          else if (kind === 1) { const H = (1 + rn() * 1.1) * tall; tuft(b, rn, A.BIG, x, y, z, H * 1.05, H, nearby ? 4 : 3, 0.36, vary(rn, [1, 1.04, 0.95], 0.26), 0.55, 1.12); if (g2 > 0.7 && rn() < 0.4) tuft(b, rn, A.BLOOM, x, y + H * 0.45, z, H * 0.7, H * 0.55, 2, 0.4, [1, 1, 1], 0.8, 1.1); }
          else if (kind === 2) { const R0 = (0.62 + rn() * 0.75) * tall, c = vary(rn, [0.96, 1, 0.94], 0.36); crown(b, rn, x, y + R0 * 0.72, z, R0, R0 * 0.85, nearby ? 5 : 3, nearby ? 2 : 1, R0 * (nearby ? 1.15 : 1.5), rn() < 0.55 ? A.LEAF : A.FINE, c, 0.5); }
          else if (kind === 3) { const H = (0.62 + rn() * 0.7) * tall * (wood > 0.4 ? 1 : 1.22);
            for (let q = 0; q < (nearby ? 4 : 2); q++) band(b, rn, q & 1 ? A.TALL : A.SOD, x + (rn() - 0.5) * H * 1.5, y, z + (rn() - 0.5) * H * 1.5, dx, dz, H * (q & 1 ? 1 : 1.7), H * (q & 1 ? 1 : 0.72) * (0.8 + rn() * 0.3), 0.15 + 0.4 * rn(), fresh(like(q & 1 ? A.TALL : A.SOD, rn, x, z, 1.1, 0.34)), 0.6, 1.1); }
          else { const H = (0.36 + rn() * 0.36) * tall, c = vary(rn, [1, 1.05, 0.94], 0.26); for (let q = 0; q < (nearby ? 3 : 2); q++) band(b, rn, A.WEED, x + (rn() - 0.5) * H * 1.6, y, z + (rn() - 0.5) * H * 1.6, dx, dz, H * 1.7, H, 0.35 + 0.5 * rn(), c, 0.62, 1.1); }
          stats.bushes++;
        }
      }
      // gunnera on the wooded banks, in groups; where exactly is not from a source
      for (let j = 0; j < 4; j++) {
        const h3 = hash(i * 47 + j, side * 29 + 3), o = bar + 2.4 + j * 3.4 + hash(i * 47 + j, side * 29 + 1) * 2.6, al = (hash(i * 47 + j, side * 29 + 2) - 0.5) * T.ds, x = T.px[i] + T.nx[i] * side * o + tx * al, z = T.pz[i] + T.nz[i] * side * o + tz * al;
        if (patch(x * 0.3 + 90, z * 0.3 - 41) < 0.56 || h3 > 0.34 || vrLCf(x, z, 1) < 0.5 || vrLCf(x, z, 3) > 0.2) continue;
        const nr = vrNear(x, z); if (nr.i < 0 || nr.dd < 2 || ctx.excluded(x, z) || inLawn(x, z) || World.ujarrasRastje.inBare(x, z, 1.5) || !free(x, z, 1.8) || (look && (x - look[0]) ** 2 + (z - look[1]) ** 2 < 22 * 22)) continue;
        const rn = rng(Math.floor(hash(i * 47 + j, side * 29 + 4) * 2147483000) + 1); gunnera(buf(x, z, 'q'), rn, x, vrGround(x, z) - 0.05, z, 0.78 + rn() * 0.42, low); stats.gunnera = (stats.gunnera || 0) + 1;
      }
      // the open slopes farther out: thickets with tall grass round them, single tufts in the pasture between
      for (let j = 0; j < WILD.length; j++) {
        const h3 = hash(i * 19 + j, side * 23 + 7), o = bar + WILD[j] + (hash(i * 19 + j, side * 23 + 5) - 0.5) * 4.6, al = (hash(i * 19 + j, side * 23 + 6) - 0.5) * T.ds * 1.5, x = T.px[i] + T.nx[i] * side * o + tx * al, z = T.pz[i] + T.nz[i] * side * o + tz * al;
        if (vrLCf(x, z, 1) > 0.45 || vrLCf(x, z, 5) > 0.2 || vrLCf(x, z, 3) > 0.3) continue;
        const t = patch(x * 0.42 - 71, z * 0.42 + 23) + 0.2 * vrLCf(x, z, 2), core = t > 0.6; if (h3 > (core ? 0.72 : t > 0.48 ? 0.42 : 0.07) * (low ? 0.45 : 0.7)) continue;
        const nr = vrNear(x, z); if (nr.i < 0 || nr.dd < WILD[j] - 5 || ctx.excluded(x, z) || inLawn(x, z) || !free(x, z, 1.4)) continue;
        const rn = rng(Math.floor(hash(i * 19 + j, side * 23 + 8) * 2147483000) + 1), r = rn(), y = vrGround(x, z) - 0.08, b = buf(x, z, low ? 'q' : 'm');
        if (r < (t > 0.7 ? 0.62 : core ? 0.26 : 0.02)) { const R0 = (core ? 0.95 : 0.7) + rn() * 1.05; crown(b, rn, x, y + R0 * 0.7, z, R0 * 1.1, R0 * 0.85, 5, 1, R0 * 1.4, rn() < 0.6 ? A.LEAF : A.FINE, vary(rn, [0.94, 1, 0.9], 0.4), 0.46); }
        else if (core && r < 0.76) tuft(b, rn, A.BIG, x, y, z, 1.7, 1.5 + rn() * 0.6, 3, 0.36, vary(rn, [1, 1.04, 0.95], 0.26), 0.55, 1.12);
        else { const H = 0.75 + rn() * 0.75; for (let q = 0; q < 3; q++) band(b, rn, q & 1 ? A.SOD : A.TALL, x + (rn() - 0.5) * H * 2, y, z + (rn() - 0.5) * H * 2, dx, dz, H * (q & 1 ? 1.8 : 1.1), H * (q & 1 ? 0.7 : 1) * (0.8 + rn() * 0.35), 0.15 + 0.4 * rn(), fresh(like(q & 1 ? A.SOD : A.TALL, rn, x, z, 1.02, 0.34)), 0.56, 1.04); }
        stats.wild = (stats.wild || 0) + 1;
      }
      // the floor under the trees and the overgrown banks: leaves, ferns and creepers that lie on the slope
      const nl = (T.hy[i + 1] - T.hy[i]) / dl, ox = T.nx[i] * side, oz = T.nz[i] * side;
      for (let j = 0; j < (low ? 7 : 10); j++) {
        const far = j > 14, o = bar + (far ? 18.2 + (j - 15) * 2.3 : 0.8 + j * 1.15) + (hash(i * 23 + j, side * 13 + 5) - 0.5) * (far ? 2 : 0.9), al = (hash(i * 23 + j, side * 13 + 6) - 0.5) * T.ds, x = T.px[i] + ox * o + tx * al, z = T.pz[i] + oz * o + tz * al;
        const wood = vrLCf(x, z, 1), g = patch(x * 1.3 + 17, z * 1.3 - 60), p0 = (wood > 0.4 ? 0.5 : -0.15) + 0.55 * g, h9 = hash(i * 23 + j, side * 13 + 7), kp = far ? 0.75 : 1; if (h9 > (p0 + 0.5) * kp || vrLCf(x, z, 5) > 0.2 || vrLCf(x, z, 3) > 0.5) continue;   // (p0 + 0.5: as if on the steepest bank)
        const nr = vrNear(x, z), dd = nr.dd; if (nr.i < 0 || dd < 0.5 || shaded(x, z) || ctx.excluded(x, z) || inLawn(x, z)) continue;
        const so = clamp((vrGround(x + ox * 0.7, z + oz * 0.7) - vrGround(x - ox * 0.7, z - oz * 0.7)) / 1.4, -3, 3);
        if (h9 > (p0 + 0.5 * Math.min(1, Math.abs(so) * 0.9)) * kp || !free(x, z, 0.8)) continue;
        const y0 = dd < 1.6 ? vergeY(T, i, side, Math.min(o, bar + 1.9)) : vrGround(x, z);
        const rn = rng(Math.floor(hash(i * 29 + j, side * 13 + 8) * 2147483000) + 1), nx0 = -so * ox - nl * dx, nz0 = -so * oz - nl * dz, ln = Math.hypot(nx0, 1, nz0), nx = nx0 / ln, ny = 1 / ln, nz = nz0 / ln, b = buf(x, z, 'g'), steep = Math.abs(so) > 0.7, kd = g < 0.4 ? 0 : g < 0.62 ? 1 : 2;
        // (a wooded bank that rises from the road is seen face on: as many plants as its face is long, not as it is wide on the map)
        const up = !low && wood > 0.4 && so > 0.4, n = low ? 1 : up ? Math.round(1.4 * Math.hypot(1, so)) : 1;
        for (let q = 0; q < n; q++) {
          const R0 = up && far && q ? 3.6 : 1.7, X = x + (rn() - 0.5) * R0, Z = z + (rn() - 0.5) * R0, Y = (up && q ? vrGround(X, Z) : y0 - ((X - x) * nx + (Z - z) * nz) / ny) - 0.05, r = rn(), w = (1 + rn() * 0.9) * (far ? 1.9 : up && q > 2 ? 1.3 : 1);
          if (steep && r < 0.45) shingle(b, rn, A.VINE, X, Y, Z, nx, ny, nz, dx, dz, w * 1.15, w * 1.2, 0.16 + 0.14 * rn(), true, vary(rn, [1.04, 1.08, 0.96], 0.34), 1.12, 0.72);
          else if (kd === 0 ? r < 0.75 : r < 0.25) shingle(b, rn, A.FERN, X, Y, Z, nx, ny, nz, dx, dz, w, w * 0.8, 0.35 + 0.45 * rn(), false, vary(rn, [1.02, 1.08, 0.94], 0.34), 0.6, 1.14);
          else if (kd === 2 && r < 0.8) shingle(b, rn, A.BIG, X, Y, Z, nx, ny, nz, dx, dz, w * 0.95, w * 0.8, 0.35 + 0.5 * rn(), false, vary(rn, [0.98, 1.02, 0.94], 0.34), 0.6, 1.12);
          else shingle(b, rn, A.WEED, X, Y, Z, nx, ny, nz, dx, dz, w * 1.1, w * 0.75, 0.3 + 0.5 * rn(), false, vary(rn, [1.02, 1.08, 0.94], 0.34), 0.62, 1.12);
          stats.cover = (stats.cover || 0) + 1;
        }
      }
    }
    const L = []; for (const [k, b] of C) { const m = b.mesh(mat, k[0] === 'g' ? 'ujTrava' : 'ujPodrast', 0); ctx.root.add(m); L.push([m, (k[0] === 'g' ? 90 : k[0] === 'm' ? 190 : 115) * (low ? 1 : 0.78)]); }   // (nearer on the high level: more of them, and each costs more)
    return L;
  }

  // ---- grass and earth creeping over the asphalt's edge, cut out leaf by leaf (outside the white line) ----
  function strewn(b, T, i, side, e, bar, low, stats) {
    const { vergeY, hash, patch, inLawn } = World.ujarrasObcestje, ds = Math.hypot(T.px[i + 1] - T.px[i], T.pz[i + 1] - T.pz[i]) || 1, tx = (T.px[i + 1] - T.px[i]) / ds, tz = (T.pz[i + 1] - T.pz[i]) / ds, sl = (T.hy[i + 1] - T.hy[i]) / ds, X = T.nx[i] * side, Z = T.nz[i] * side;
    const Y = (o) => o < e + 0.05 ? T.hy[i] + 0.04 : vergeY(T, i, side, o) + 0.05, n = Math.max(1, Math.round(T.ds * (low ? 1 : 2)));
    const lay = (o, al, h, w, f, c, k) => { const u0 = (A.EDGE % 4 + (f ? 0.508 : 0.008)) / 4, u1 = u0 + 0.121, v0 = (Math.floor(A.EDGE / 4) + 0.012) / 4, v1 = v0 + 0.104, p = (d, a, u, v) => { const g = o + d * h, q = al + a * w; return b.v(T.px[i] + X * g + tx * q, Y(g) + sl * q, T.pz[i] + Z * g + tz * q, 0, 1, 0, c, k, u, v); }, s = hash(i + f * 7, side * 31 + Math.round(al * 9)) < 0.5 ? -1 : 1; b.q(p(-1, -s, u0, v0), p(1, -s, u0, v1), p(1, s, u1, v1), p(-1, s, u1, v0)); };
    for (let k = 0; k < n; k++) {
      const a = i * 13 + k, h1 = hash(a, side * 37 + 1), h2 = hash(a, side * 37 + 2), h3 = hash(a, side * 37 + 3), al = (h1 - 0.5) * ds;
      // leaves: the cars blow them off the lane, they lie thickest along its edge
      const o = e - 1.15 + 2.6 * Math.pow(h2, 0.75), x = T.px[i] + X * o + tx * al, z = T.pz[i] + Z * o + tz * al, w = fall.get(fallKey(x, z)) || 0;
      if (w && h3 < (o < e - 0.7 ? 0.35 : 0.85) * (0.5 + patch(x * 0.8, z * 0.8)) && o + 0.6 < bar) { const m = 0.34 + 0.3 * hash(a, side * 37 + 4); lay(o, al, m, m * 1.25, w === 2 ? 1 : 0, w === 2 ? [1.35, 0.5, 0.1] : [1, 1, 1], 1.15 + 0.35 * h1); stats.listje = (stats.listje || 0) + 1; }
      // flowers in the verge: patches of one colour each
      const r = e + 0.7 + (bar - e - 1.2) * hash(a, side * 37 + 5), x1 = T.px[i] + X * r + tx * al, z1 = T.pz[i] + Z * r + tz * al, g = patch(x1 * 0.7 + 210, z1 * 0.7 - 90);
      if (r + 0.6 < bar && g > 0.54 && hash(a, side * 37 + 6) < (g - 0.48) * 4 && !inLawn(x1, z1)) { const t = patch(x1 * 0.23 - 33, z1 * 0.23 + 71); lay(r, al, 0.55, 0.62, 1, t < 0.52 ? [0.95, 0.78, 0.2] : [0.85, 0.48, 0.66], 0.95); stats.cvetje = (stats.cvetje || 0) + 1; }
    }
  }
  function edge(ctx, T, mat, stats) {
    const low = API.LOD.tier === 0; const { vergeY, hash, patch } = World.ujarrasObcestje, L = [], IN = 0.08, OUT = 0.95;
    for (const side of [-1, 1]) for (let i0 = 1; i0 < T.N - 2; i0 += 40) {
      const b = new Buf(), i1 = Math.min(T.N - 2, i0 + 40); let pa = null;
      for (let i = i0; i <= i1; i++) {
        const e = T.wAt ? T.wAt(i) : T.w, bar = side > 0 ? T.br[i] : T.bl[i], w = 0.55 + 1.1 * patch(T.px[i] * 1.8 + side * 40, T.pz[i] * 1.8) + 0.45 * hash(i, side + 77), P = [e - IN, e + 0.42, e + OUT * w].map((o, j) => [T.px[i] + T.nx[i] * side * o, (j ? vergeY(T, i, side, o) : T.hy[i]) + (j === 2 ? 0.012 : 0.035), T.pz[i] + T.nz[i] * side * o]), ok = bar > e + 1.1 && !ctx.excluded(P[2][0], P[2][2]);
        if (pa && ok) {
          { const fl = hash(i, side * 9 + 1) < 0.5, U = (t) => (A.EDGE % 4 + 0.012 + 0.976 * (fl ? 1 - t : t)) / 4, V = (t) => (Math.floor(A.EDGE / 4) + 0.45 + 0.54 * t) / 4, c = like(A.EDGE, rng(i * 2 + 7 + side), P[2][0], P[2][2], 0.92, 0.2);
            for (let j = 0; j < 2; j++) { const v0 = V(j ? 0.52 : 0), v1 = V(j ? 1 : 0.52); b.q(b.v(...pa[j], 0, 1, 0, c, 1, U(0), v0), b.v(...P[j], 0, 1, 0, c, 1, U(1), v0), b.v(...P[j + 1], 0, 1, 0, c, 1, U(1), v1), b.v(...pa[j + 1], 0, 1, 0, c, 1, U(0), v1)); } }
        }
        pa = ok ? P : null; if (ok) strewn(b, T, i, side, e, bar, low, stats);
      }
      if (b.m) { const m = b.mesh(mat, 'ujRobCeste', false); ctx.root.add(m); L.push([m, 110]); stats.edge++; }
    }
    // the side roads' edges: the same grass creeps over the asphalt, unevenly and further in than on the main road (they ran out into the pasture as
    // ribbons with ruled edges). The asphalt lies up to 0.25 m over the ground there: the strip's inner side on it, the outer one on the ground
    if (T.stubPt && T.stubHw) for (const S of T.stubs || []) {
      const b = new Buf(), p = {}, step = low ? 3 : 2, end = Math.min(S.Lend, 104);
      for (const side of [-1, 1]) { let pa = null;
        for (let t = 7, q = 0; t < end; t += step, q++) {
          T.stubPt(S.k, t, p); const hw = T.stubHw(S, t, side), w = patch(p.x * 1.7 + side * 31, p.z * 1.7), at = (o, up) => { const x = p.x - p.tz * side * o, z = p.z + p.tx * side * o; return [x, API.vrGround(x, z) + up, z]; };
          const P = [at(hw - 0.12 - 1.15 * w * w - 0.3 * hash(q, S.k * 9 + side), 0.29), at(hw + 0.06, 0.29), at(hw + 0.95 + 0.6 * w, 0.05)], n0 = API.vrNear(P[0][0], P[0][2]), ok = !(n0.i >= 0 && n0.dd < 1.2) && !World.ujarrasRastje.inBare(P[1][0], P[1][2], 0.1);
          if (pa && ok) { const fl = hash(q, S.k * 9 + side + 3) < 0.5, U = (e) => (A.EDGE % 4 + 0.012 + 0.976 * (fl ? 1 - e : e)) / 4, V = (e) => (Math.floor(A.EDGE / 4) + 0.45 + 0.54 * e) / 4, c = like(A.EDGE, rng(S.k * 900 + q * 2 + 7 + side), P[2][0], P[2][2], 0.96, 0.2);
            for (let k = 0; k < 2; k++) { const v0 = V(k ? 0.52 : 0), v1 = V(k ? 1 : 0.52); b.q(b.v(...pa[k], 0, 1, 0, c, 1, U(0), v0), b.v(...P[k], 0, 1, 0, c, 1, U(1), v0), b.v(...P[k + 1], 0, 1, 0, c, 1, U(1), v1), b.v(...pa[k + 1], 0, 1, 0, c, 1, U(0), v1)); } }
          pa = ok ? P : null;
        } }
      if (b.m) { const m = b.mesh(mat, 'ujRobPoti', false); ctx.root.add(m); L.push([m, 110]); stats.robPoti = (stats.robPoti || 0) + 1; }
    }
    return L;
  }

  // ---- the ground: one grass over the terrain, the verges and the shoulders, laid by the world's own coordinates (no seam between them, no
  // repeat: the same picture a second time, turned and three times as large, runs under it); steep faces take it from the side ----
  let GT = null, LT = null;
  const BLUE = 0.84;   // (a satellite's pixel holds the grass and the blue light in its shadows; seen from the car the blades are yellower)
  // the forest's floor: fallen leaves over dark earth, brown and ochre, a few still green (3.3 m across)
  function litterTex() {
    if (LT) return LT; const S = 512, M = S - 1, o = new Uint8Array(S * S * 4), rn = rng(5519), px = (x, y, c, k) => { const q = ((y & M) * S + (x & M)) * 4; for (let i = 0; i < 3; i++) o[q + i] = clamp(o[q + i] + (c[i] - o[q + i]) * k, 0, 255); };
    for (let i = 0; i < S * S; i++) { const f = 0.8 + 0.4 * rn(); o[i * 4] = 62 * f; o[i * 4 + 1] = 48 * f; o[i * 4 + 2] = 32 * f; o[i * 4 + 3] = 255; }
    const PAL = [[96, 70, 42], [126, 94, 56], [150, 116, 70], [172, 138, 86], [142, 126, 98], [178, 132, 62], [112, 74, 44], [92, 108, 50]];
    for (let n = 0; n < 1500; n++) {
      const x = rn() * S, y = rn() * S, L = 7 + rn() * rn() * 17, W = L * (0.3 + 0.24 * rn()), an = rn() * TAU, ca = Math.cos(an), sa = Math.sin(an), c = PAL[Math.floor(rn() * 7.35)], f = 0.62 + 0.46 * n / 1500 + 0.2 * rn(), R0 = Math.ceil(L), cu = (rn() - 0.5) * 0.5;
      for (const top of [0, 1]) for (let v = -R0; v <= R0; v++) for (let u = -R0; u <= R0; u++) { const p = (u * ca + v * sa) / L; if (Math.abs(p) >= 1) continue; const q = (v * ca - u * sa) / W - cu * p * p, e = 1 - p * p; if (Math.abs(q) >= e) continue;
        if (!top) px(Math.round(x + u + 1.6), Math.round(y + v + 2), [26, 20, 14], 0.55); else { const g = f * (Math.abs(q) < 0.09 ? 0.78 : q > 0 ? 1.06 : 0.9); px(Math.round(x + u), Math.round(y + v), [c[0] * g, c[1] * g, c[2] * g], 0.95); } }
    }
    const t = new THREE.DataTexture(o, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 1; t.needsUpdate = true; return LT = t;
  }
  function grassTex() {
    if (GT) return GT; if (typeof ImageData === 'undefined') return null;
    // (drawn straight into the picture's numbers: 60 thousand blades on a canvas take minutes without a graphics card; the edges run into each other)
    const S = 1024, M = S - 1, d = new Float32Array(S * S * 3), rn = rng(8123);
    const spot = (x, y, ru, rv, an, c, a, soft) => {   // (row by row, only the pixels inside the ellipse)
      const R0 = Math.ceil(Math.max(ru, rv)), ca = Math.cos(an), sa = Math.sin(an), X = Math.round(x), Y = Math.round(y), dp = ca / ru, dq = -sa / rv, A2 = dp * dp + dq * dq, r = c[0], g = c[1], b = c[2];
      for (let v = -R0; v <= R0; v++) {
        const p0 = v * sa / ru, q0 = v * ca / rv, B = dp * p0 + dq * q0, D = B * B - A2 * (p0 * p0 + q0 * q0 - 1); if (D <= 0) continue;
        const s = Math.sqrt(D), u1 = Math.min(R0, Math.floor((s - B) / A2)), row = ((Y + v) & M) * S;
        for (let u = Math.max(-R0, Math.ceil((-s - B) / A2)); u <= u1; u++) { const p = p0 + u * dp, q = q0 + u * dq, e = 1 - p * p - q * q; if (e <= 0) continue; const w = soft ? a * e * e : a, k = (row + ((X + u) & M)) * 3; d[k] += (r - d[k]) * w; d[k + 1] += (g - d[k + 1]) * w; d[k + 2] += (b - d[k + 2]) * w; }
      }
    };
    const blade = (x, y, an, l, c, w) => {   // (the bend as one small turn at each step)
      const be = (rn() - 0.5) * 1.1, n = Math.ceil(l), cd = Math.cos(be / n), sd = Math.sin(be / n); let u = x, v = y, ca = Math.cos(an), sa = Math.sin(an);
      for (let i = 0; i < n; i++) { const f = 0.6 + 0.52 * i / n, r = c[0] * f, g = c[1] * f, b = c[2] * f, wi = i > n * 0.7 ? 1 : w;
        for (let k = 0; k < wi; k++) { const q = ((Math.floor(v + ca * (k - 0.5) + 0.5) & M) * S + (Math.floor(u - sa * (k - 0.5) + 0.5) & M)) * 3; d[q] += (r - d[q]) * 0.9; d[q + 1] += (g - d[q + 1]) * 0.9; d[q + 2] += (b - d[q + 2]) * 0.9; }
        u += ca; v += sa; const t = ca * cd - sa * sd; sa = sa * cd + ca * sd; ca = t; }
    };
    for (let i = 0; i < S * S; i++) { d[i * 3] = 50; d[i * 3 + 1] = 62; d[i * 3 + 2] = 34; }
    for (let i = 0; i < 260; i++) spot(rn() * S, rn() * S, 26 + rn() * 60, 20 + rn() * 50, rn() * 3, [[34, 50, 24], [92, 98, 48], [86, 72, 48], [52, 78, 36]][Math.floor(rn() * 4)], 0.55, true);
    const PAL = [[32, 52, 20], [46, 76, 24], [64, 102, 30], [84, 128, 38], [108, 152, 50], [134, 166, 70], [156, 150, 84], [172, 148, 100]];
    // uncut grass lying over in swathes: the blades of a tuft lean one way and the way turns slowly over the ground; shaded at the foot, light at the tip
    const way = (x, y) => { const u = x / S * TAU, v = y / S * TAU; return 0.9 + 1.5 * Math.sin(u + 1.7 * Math.sin(v)) + 1.1 * Math.sin(2 * v + u); };
    for (let L = 0; L < 3; L++) for (let i = 0, n = [1700, 1500, 1100][L]; i < n; i++) {
      const x = rn() * S, y = rn() * S, len = 36 + 46 * rn(), a0 = way(x, y) + (rn() - 0.5) * 1.1, hue = rn() < 0.09 ? 4.9 : L * 1.2 + rn() * 1.9;
      spot(x, y, len * 0.34, len * 0.26, a0, [32, 40, 18], 0.5, true);
      for (let j = 0; j < 6; j++) blade(x + (rn() - 0.5) * len * 0.55, y + (rn() - 0.5) * len * 0.55, a0 + (rn() - 0.5) * 1.2, len * (0.55 + 0.55 * rn()), PAL[Math.min(7, Math.floor(hue + rn() * 1.9))], rn() < 0.25 ? 3 : 2);
    }
    // low broad-leaved weeds among the grass
    for (let i = 0; i < 300; i++) { const x = rn() * S, y = rn() * S, n = 4 + Math.floor(rn() * 4), R0 = 6 + rn() * 10, c = [[70, 104, 46], [86, 122, 58], [58, 92, 44]][Math.floor(rn() * 3)], a0 = rn() * TAU;
      for (let j = 0; j < n; j++) { const a = a0 + j / n * TAU, u = x + Math.cos(a) * R0 * 0.62, v = y + Math.sin(a) * R0 * 0.62; spot(u + 1.4, v + 1.6, R0 * 0.6, R0 * 0.34, a, [24, 36, 16], 0.5); spot(u, v, R0 * 0.58, R0 * 0.32, a, c.map((q) => q * (0.88 + 0.06 * j)), 0.96); } }
    // the mean of each colour to 0.5 (blue to 0.5 x BLUE): the ground's own colour stays with the vertices.
    // (fresh green and straw further apart than their numbers, both with less blue)
    const o = new Uint8Array(S * S * 4), mean = () => { const m = [0, 0, 0]; for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) m[c] += d[i * 3 + c]; return m.map((v, c) => (c === 2 ? BLUE : 1) * 127.5 / (v / (S * S))); };
    let m = mean(); for (let i = 0; i < S * S; i++) { const q = i * 3, R0 = d[q] * m[0], g = d[q + 1] * m[1], l = 0.33 * R0 + 0.67 * g, x = R0 - l, dry = x > 0; d[q] = l + x * (dry ? 1.35 : 1.6); d[q + 1] = l - x * (dry ? 0.12 : 0.8); d[q + 2] = Math.max(l * 0.2, l - (dry ? 1.8 * x : -1.15 * x)); }
    m = mean(); for (let i = 0; i < S * S; i++) for (let c = 0; c < 3; c++) { const v = d[i * 3 + c] * m[c]; o[i * 4 + c] = clamp(v < 127.5 ? v : 127.5 + (v - 127.5) * 0.8, 0, 255); }
    // the fourth number: soft blotches of their own, where the grass opens to bare earth (three sizes, edges into each other as well)
    const G = [14, 29, 61].map((n) => { const a = new Float32Array(n * n); for (let i = 0; i < n * n; i++) a[i] = rn(); return [n, a]; });
    const sum = new Float32Array(S * S), I0 = new Uint16Array(S), I1 = new Uint16Array(S), F = new Float64Array(S);
    for (let k = 0; k < 3; k++) { const [n, a] = G[k], w = [0.55, 0.3, 0.15][k]; for (let x = 0; x < S; x++) { const u = x / S * n, i = Math.floor(u), t = u - i; I0[x] = i; I1[x] = (i + 1) % n; F[x] = t * t * (3 - 2 * t); }
      for (let y = 0; y < S; y++) { const j0 = I0[y] * n, j1 = I1[y] * n, fv = F[y]; for (let x = 0; x < S; x++) { const i = I0[x], i1 = I1[x], fu = F[x]; sum[y * S + x] += w * ((a[j0 + i] * (1 - fu) + a[j0 + i1] * fu) * (1 - fv) + (a[j1 + i] * (1 - fu) + a[j1 + i1] * fu) * fv); } } }
    for (let i = 0; i < S * S; i++) o[i * 4 + 3] = Math.round(sum[i] * 255);
    const t = new THREE.DataTexture(o, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return GT = t;
  }
  function groundMat() {
    const t = grassTex(); if (!t) return null; const low = API.LOD.tier < 2; if (t.anisotropy !== 1) { t.anisotropy = 1; t.needsUpdate = true; } const m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true });
    m.onBeforeCompile = (sh) => {
      // (the shadow from five readings of the shadow map, as on the leaves)
      sh.fragmentShader = sh.fragmentShader.replace('#include <shadowmap_pars_fragment>', THREE.ShaderChunk.shadowmap_pars_fragment.replace('#if defined( SHADOWMAP_TYPE_PCF )', '#if 0'));
      if (!low) sh.uniforms.ujLeaf = { value: litterTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 ujWood;\nvarying vec4 vUjL;\nvarying vec3 vUjW;\nvarying vec3 vUjN;\nvarying float vUjI;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUjW = ( modelMatrix * vec4( position, 1.0 ) ).xyz; vUjN = normal; vUjL = ujWood;\n#if NUM_DIR_LIGHTS > 0 && NUM_HEMI_LIGHTS > 0\n  vUjI = smoothstep( 1.1, 2.0, directionalLights[ 0 ].color.g / max( hemisphereLights[ 0 ].skyColor.g, 0.001 ) );\n#else\n  vUjI = 0.0;\n#endif');
      // (the low and the middle quality level: two readings of one picture instead of three of two. The same grass, floor of the wood, park and side road from less)
      if (low) { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vUjL;\nvarying vec3 vUjW;\nvarying vec3 vUjN;\nvarying float vUjI;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', [
        'float ujS = smoothstep( 0.24, 0.46, 1.0 - vUjN.y ); vec2 ujP = vUjW.xz;',
        'if ( ujS > 0.5 ) ujP = vec2( abs( vUjN.x ) > abs( vUjN.z ) ? vUjW.z : vUjW.x, vUjW.y * 1.15 );',   // (steep faces take the picture from the side, as on the other levels: no long streaks)
        'vec4 ujA = texture2D( map, ujP * 0.172 ), ujB = texture2D( map, ujP * 0.041 + 0.57 ); float ujH = ujB.a + 0.4 * ( ujA.g - 0.5 );',
        'vec3 ujC = vColor * 2.0 * ujA.rgb * ( 0.8 + 0.4 * ujB.g + 0.4 * ujS );',
        'float ujF = vUjL.x * ( 1.0 - vUjL.y ), ujY = vUjL.w * step( vUjL.y, 0.004 );',
        'ujC *= mix( vec3( 1.0 ), mix( vec3( 0.74, 0.86, 0.72 ), vec3( 1.12, 1.07, 0.98 ), smoothstep( 0.34, 0.62, ujH ) ), ( 1.0 - ujF ) * ( 1.0 - 0.8 * ujY ) );',   // (the pasture: tussocks and grazed places, not one even sheet)
        'vec3 ujO = mix( mix( vec3( 0.22, 0.17, 0.11 ), vec3( 0.54, 0.41, 0.26 ), smoothstep( -0.03, 0.05, ujA.r - ujA.g ) ), vec3( 0.27, 0.34, 0.18 ), smoothstep( 0.26, 0.46, ujH ) );',   // (fallen leaves: the grass picture's dry blades; low green plants over most of them, as on the high level)
        'ujC = mix( ujC, ujO * ( 0.4 + 1.2 * ujA.g ), 0.9 * ujF );',
        'ujC = mix( ujC, dot( ujC, vec3( 0.299, 0.587, 0.114 ) ) * vec3( 0.88, 1.1, 0.42 ), 0.85 * ujY );',
        'float ujU = abs( vUjL.z - 0.5 ) * 8.0, ujM = vUjL.w * ( 1.0 - smoothstep( 0.2, 0.5, ujU ) ) * smoothstep( 0.35, 0.6, ujH ), ujR = smoothstep( 0.32, 0.62, vUjL.y + 0.5 * ( 0.5 - ujH ) ) * step( 0.004, vUjL.y );',
        'ujC *= mix( vec3( 1.0 ), vec3( 1.45, 1.38, 1.2 ), vUjI * 0.8 * ujF * smoothstep( 0.57, 0.74, ujA.a ) );',   // (flecks of sun through the crowns; none in the rain or at night: vUjI)
        'diffuseColor.rgb = mix( ujC, vec3( 0.4, 0.33, 0.22 ) * ( 0.5 + ujA.g ), ujR * ( 1.0 - 0.8 * ujM ) );'].join('\n')); return; }
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D ujLeaf;\nvarying vec4 vUjL;\nvarying vec3 vUjW;\nvarying vec3 vUjN;\nvarying float vUjI;').replace('#include <map_fragment>', '').replace('#include <color_fragment>', [
        'vec3 ujN = normalize( vUjN ); float ujS = smoothstep( 0.24, 0.46, 1.0 - ujN.y ); vec2 ujP = vUjW.xz;',
          'if ( ujS > 0.5 ) ujP = vec2( abs( ujN.x ) > abs( ujN.z ) ? vUjW.z : vUjW.x, vUjW.y * 1.15 );',   // (steep faces take the picture from the side)
          'vec3 ujA = texture2D( map, ujP * 0.172 ).rgb; ',
          'vec4 ujZ = texture2D( map, ujP * 0.041 + 0.57 ), ujE = vec4( ujZ.rgb, 1.0 - ujZ.a ); vec3 ujB = ujZ.rgb; float ujG = ujZ.g;',   // (4 times as large: soft lighter and darker drifts; ujE: the same reading's patches the other way round, for what grows between them)
          'vec3 ujC = vColor * 2.0 * ujA * ( 0.7 + 0.6 * ujB ) * ( 0.62 + 0.76 * ujG ) * ( 1.0 + 0.4 * ujS );',
          'float ujD = ujE.a, ujK = smoothstep( 0.68, 0.8, ujD + 0.24 * ( 0.5 - ujA.g ) + 0.2 * ujS ) * ( 1.0 - 0.85 * vUjL.w * step( vUjL.y, 0.004 ) );',   // (bare earth: small blotches with grass over their edges, more of them on the banks)
        // (under the crowns: fallen leaves, with seedlings and moss through them)
        'float ujH = ujZ.a, ujF = vUjL.x * ( 1.0 - vUjL.y ) * smoothstep( 0.3, 0.52, ujH + 0.3 * ( 0.5 - ujA.g ) );',
        // (and low green plants over about three quarters of them: a moist wood's floor is not bare)
        'vec4 ujV = ujE; float ujQ = smoothstep( 0.28, 0.48, ujV.a + 0.45 * ( ujA.g - 0.5 ) );',
        'vec3 ujO = mix( texture2D( ujLeaf, ujP * 0.3 ).rgb * vec3( 0.96, 1.05, 1.12 ) * ( 0.78 + 0.5 * ujG ), vec3( 0.29, 0.37, 0.19 ) * ( 0.3 + 0.9 * ujA.g + 0.6 * ujV.g ) * ( 0.6 + 0.7 * ujG ), 0.88 * ujQ ) * ( 1.0 + 0.3 * ujS );',   // (steep banks face away from the sky: lighter, or they are black holes in the shade)
        'float ujY = vUjL.w * step( vUjL.y, 0.004 ); ujC *= mix( vec3( 1.0 ), mix( vec3( 0.76, 0.87, 0.74 ), vec3( 1.12, 1.07, 0.98 ), smoothstep( 0.34, 0.62, ujH + 0.3 * ( ujA.g - 0.5 ) ) ), ( 1.0 - ujF ) * ( 1.0 - 0.8 * ujY ) ); ujC = mix( ujC, ujO, ujF * 0.92 ); ujC = mix( ujC, dot( ujC, vec3( 0.299, 0.587, 0.114 ) ) * vec3( 0.88, 1.1, 0.42 ), 0.85 * ujY );',
        'ujC = mix( ujC, vec3( 0.37, 0.29, 0.2 ) * ( 0.5 + ujA.g ) * ( 1.0 + 0.45 * ujS ), ujK * ( 0.75 - 0.6 * ujF ) );',
        'ujC *= mix( vec3( 1.0 ), vec3( 1.5, 1.42, 1.22 ), vUjI * 0.85 * ujF * smoothstep( 0.56, 0.74, ujV.a ) * ( 0.35 + 0.65 * smoothstep( 0.35, 0.6, ujG ) ) );',   // (flecks of sun through the crowns, in groups)
        // (an unpaved side road: the verge's packed earth, two paler wheel tracks, grass between them and in tongues over the edges)
        'float ujU = abs( vUjL.z - 0.5 ) * 8.0, ujT = 1.0 - smoothstep( 0.22, 0.6, abs( ujU - 0.85 + 0.5 * ( ujH - 0.5 ) ) );',
        'float ujM = vUjL.w * ( 1.0 - smoothstep( 0.2, 0.5, ujU + 0.5 * ( ujA.g - 0.5 ) ) ) * smoothstep( 0.3, 0.55, ujH + 0.4 * ( ujA.g - 0.5 ) );',
        'float ujR = smoothstep( 0.32, 0.62, vUjL.y + 0.5 * ( ujH - 0.5 ) + 0.7 * ( 0.5 - ujA.g ) ) * step( 0.004, vUjL.y );',
        'diffuseColor.rgb = mix( ujC, vec3( 0.4, 0.33, 0.22 ) * ( 0.5 + ujA.g ) * ( 0.9 + 0.3 * ujT ), ujR * ( 1.0 - 0.8 * ujM ) );'].join('\n'));
    };
    m.userData.toneK = 2;   // (the shader takes the picture twice, vColor * 2.0 * ujA: for the earth the wheels carry off, js/render.js mudSteps)
    m.customProgramCacheKey = () => 'ujTla' + (low ? 0 : 1); return m;
  }
  // the grass's own drifts of colour: fresher and darker in the hollows, yellower where it is dry (factors on the ground's colour)
  function tone(x, z, c, o, w1) {   // (w1: the wood's share there, if already known)
    const { patch } = World.ujarrasObcestje, a = patch(x * 0.62 + 300, z * 0.62 - 120), b = patch(x * 0.21 - 55, z * 0.21 + 410), f = 0.78 + 0.44 * a, y = clamp((b - 0.52) * 2.6, 0, 1);
    c[o] *= f * (0.85 + 0.2 * y); c[o + 1] *= f * (1.05 + 0.02 * y); c[o + 2] *= f * (0.76 - 0.04 * y);
    // among the houses (land cover "built") the shared tint does nothing: there the lawns get the grass's grey green here, a trace greener (assumption)
    const n = typeof API.vrLCf === 'function' ? 1 - Math.min(1, API.vrLCf(x, z, 0) + (w1 === undefined ? API.vrLCf(x, z, 1) : w1)) : 0; if (n <= 0.01 || c[o] <= 0) return;
    const r = c[o], g = c[o + 1], h = c[o + 2], g2 = g + (Math.min(g, 1.13 * r) - g) * n, h2 = h + (Math.max(h, 0.76 * r) - h) * n, k = (0.3 * r + 0.59 * g + 0.11 * h) / (0.3 * r + 0.59 * g2 + 0.11 * h2);
    c[o] = r * k; c[o + 1] = g2 * k; c[o + 2] = h2 * k;
  }
  function ground(ctx, T, stats, gcAt) {
    const mat = groundMat(); if (!mat) return; const { root, out } = ctx, grit = typeof API.vrGritTex === 'function' ? API.vrGritTex() : null, { vrNear } = API, { patch, inLawn } = World.ujarrasObcestje; let vm = null, sm = null;
    for (const m of root.children) { const q = m.material; if (!m.isMesh || !q || q.transparent || q.polygonOffset) continue; if (!vm && q.isMeshLambertMaterial && grit && q.map === grit && q.vertexColors) vm = q; if (!sm && q.isMeshPhongMaterial && q.bumpMap && q.vertexColors) sm = q; }
    // (a coarse map of the strip beside the road: farther out the nearest point of the road need not be looked up)
    const CL = 8, near = new Set(), cell = (x, z) => (Math.floor(x / CL) + 4096) * 8192 + Math.floor(z / CL) + 4096;
    for (let i = 0; i < T.N; i += 2) { const q = Math.ceil((Math.max(T.bl[i], T.br[i]) + 5) / CL) + 1, k = cell(T.px[i], T.pz[i]); for (let a = -q; a <= q; a++) for (let b = -q; b <= q; b++) near.add(k + a * 8192 + b); }
    const seen = new Set(), away = new Map(), c3 = [0, 0, 0], E = [0.4, 0.33, 0.22];
    // the unpaved side roads lie in the verge's own mesh (one at the start: OSM residential, surface unpaved): how much of the road is under a point,
    // how many metres from its middle, and whether it has narrowed to two wheel tracks
    const DIRT = (T.stubs || []).filter((S) => S.grav && T._stubProj && T.stubHw), sp = { t: 0, u: 0 }, way = [0, 0, 0];
    // the yards: the ground round a house is trodden, more of it on the side of the road (that it is, is an assumption); between the graves it is worn in patches
    const yards = new Map(), graves = World.ujarrasPrehod && World.ujarrasPrehod.vault; for (const b of ctx.blds || []) { if (!b.own || b.L * b.W < 24 || inLawn(b.x, b.z) || (graves && graves(b.x, b.z))) continue;
      const n = vrNear(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), F = n.i >= 0 && -s * (T.px[n.i] - b.x) + c * (T.pz[n.i] - b.z) < 0 ? -1 : 1, B = { x: b.x, z: b.z, L: b.L, W: b.W, ang: b.ang, F }, q = Math.ceil((Math.hypot(b.L, b.W) / 2 + 11) / CL), k = cell(b.x, b.z); stats.dvorisca = (stats.dvorisca || 0) + 1;
      for (let a = -q; a <= q; a++) for (let d = -q; d <= q; d++) { const e = k + a * 8192 + d; let L = yards.get(e); if (!L) yards.set(e, L = []); L.push(B); } }
    const dirt = (x, z) => { way[0] = way[1] = way[2] = 0; for (const S of DIRT) { sp.S = null; if (!T._stubProj(S, x, z, sp) || sp.t < -1 || sp.t > S.Lend) continue; const a = clamp(1 - (Math.abs(sp.u) - T.stubHw(S, sp.t, sp.u)) / S.lim, 0, 1) * clamp((S.Lend - 2 - sp.t) / 14, 0, 1); if (a > way[0]) { way[0] = a; way[1] = sp.u; way[2] = clamp((sp.t - 9) / 9, 0, 1); } } if (!way[0] && !inLawn(x, z)) { const L = yards.get(cell(x, z)); if (L) for (const b of L) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ang), s = Math.sin(b.ang), p = Math.abs(dx * c + dz * s) - b.L / 2, q = (dz * c - dx * s) * b.F, o = Math.hypot(Math.max(0, p), Math.max(0, q > 0 ? (q - b.W / 2) * 0.62 : -q - b.W / 2));
      const a = clamp(1 - o / 6.5, 0, 1) * 0.86; if (a > way[0]) { way[0] = a; way[1] = 4; } } if (graves && graves(x, z)) way[0] = Math.max(way[0], 0.2 + 0.24 * patch(x * 1.1, z * 1.1)); } return way; };
    // ujWood: leaves under the trees (not on the verge; fewer in the park), the unpaved road, the metres from its middle, its wheel tracks (off it the park's lawn).
    // The verge takes the terrain's grass, worn to earth beside the asphalt.
    const paint = (m, verge) => { const g = m.geometry, p = g.attributes.position, c = g.attributes.color; if (!c || seen.has(g)) return; seen.add(g); const w = new Uint8Array(p.count * 4), D = verge ? new Float64Array(p.count) : null; if (D) away.set(g, D);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = dirt(x, z), park = inLawn(x, z), w1 = API.vrLCf(x, z, 1); let at = -1, dd = 0, lat = 0;
        if (verge || (w1 > 0.35 && near.has(cell(x, z)))) { const nr = vrNear(x, z); at = nr.i; dd = nr.dd; lat = nr.lat; } if (D) D[i] = at < 0 ? NaN : dd;
        w[i * 4] = Math.round(255 * (clamp((w1 - 0.35) * 2.2, 0, 1) * (at < 0 ? 1 : clamp((dd - 0.6) / 2.4, 0, 1)) * (park ? 0.1 : 1)));
        w[i * 4 + 1] = Math.round(255 * d[0]); w[i * 4 + 2] = Math.round(255 * clamp(d[1] / 8 + 0.5, 0, 1)); w[i * 4 + 3] = d[0] > 0 ? Math.round(255 * d[2]) : park ? 255 : 0;
        c3[0] = c.getX(i); c3[1] = c.getY(i); c3[2] = c.getZ(i);
        if (!verge) tone(x, z, c3, 0, w1);
        else if (at >= 0) { const u = Math.abs(lat) - (T.wAt ? T.wAt(at) : T.w), gc = gcAt ? gcAt(x, z) : null; if (gc) { c3[0] = gc[0]; c3[1] = gc[1]; c3[2] = gc[2]; } tone(x, z, c3, 0, w1);
          const wear = clamp(1.15 - u / (0.55 + 1.1 * patch(x * 1.7, z * 1.7)), 0, 1) * 0.62; for (let k = 0; k < 3; k++) c3[k] += (E[k] - c3[k]) * wear; }
        c.setXYZ(i, c3[0], c3[1], c3[2]); }
      g.setAttribute('ujWood', new THREE.BufferAttribute(w, 4, true)); c.needsUpdate = true; };
    // The verge's profile dips to a ditch behind the barrier line that the terrain covers; all that shows of it is a strip a hand wide on its outer
    // flank, turned from the sun: a dark line ruled through the lawns. The flanks take the terrain's own light there.
    const level = (m) => { const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, G = API.vrGround; if (!n || !G || g.userData.ujLevel) return; g.userData.ujLevel = true; const D = away.get(g);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let dd = D ? D[i] : NaN; if (!D) { const q = vrNear(x, z); if (q.i >= 0) dd = q.dd; } if (!(dd >= -0.9)) continue; const h = G(x, z), a = h - G(x + 1, z), b = h - G(x, z + 1), l = Math.hypot(a, 1, b) || 1; n.setXYZ(i, a / l, 1 / l, b / l); } n.needsUpdate = true; };
    if (out.ground) out.ground.traverse((m) => { if (!m.isMesh || !m.geometry.attributes.steep) return; paint(m, false); m.material = mat; m.renderOrder = 0.95; stats.tla = (stats.tla || 0) + 1; });
    for (const m of root.children.slice()) { if (!m.isMesh || (m.material !== vm && m.material !== sm) || (m.userData && m.userData.stranska)) continue;
      paint(m, true); level(m);
      m.material = mat; m.renderOrder = 0.95; stats.bankina = (stats.bankina || 0) + 1; }
  }

  // ---- the valley: the shared ground ends ~290 m from the road and the far view begins at ~470-640 m; between them the slopes and the floor of the
  // Orosi valley as the chase camera sees them (13 to 25 degrees below the horizon): the ground of the track's own heights (Copernicus GLO-30), its woods,
  // pastures and villages by the land cover (ESA WorldCover 2021, 16 m cells). The woods are rows of crowns turned to the road, the houses plain roofs ----
  const DW = 512, DB = 128;   // the valley's own atlas: six clumps of treetops (32 m wide, 16 m high), then two lone trees, a mottled ground, plain white
  let DT = null;
  function valleyTex() {
    if (DT) return DT;
    const o = new Uint8Array(DW * DW * 4), rn = rng(8231), ra = (a, b) => a + (b - a) * rn(), M = DB / 16;   // texels per metre
    const grain = new Float32Array(4096); for (let i = 0; i < 4096; i++) grain[i] = rn();
    // a ball of leaves at (x, y) texels in the band y0, r texels, colour c, light l at its lit side; its rim ragged
    const ball = (x, y, r, c, l, y0, wrap, x0, x1) => {
      const R0 = Math.ceil(r * 1.15), Y = Math.round(y), X = Math.round(x);
      for (let v = -R0; v <= R0; v++) { const yy = Y + v; if (yy < y0 + 5 || yy >= y0 + DB) continue;
        for (let u = -R0; u <= R0; u++) { let xx = X + u; if (wrap) xx = (xx + DW) % DW; else if (xx < x0 + 3 || xx > x1 - 4) continue;
          const g = grain[(xx * 7 + yy * 131) & 4095], g2 = grain[((xx >> 1) * 13 + (yy >> 1) * 67) & 4095], d = Math.hypot(u, v) / r, e = d + (g2 - 0.5) * 0.45; if (e > 1) continue;
          const nx = u / r, ny = -v / r, nz = Math.sqrt(Math.max(0, 1 - d * d)), li = Math.max(0, nx * -0.42 + ny * 0.8 + nz * 0.42), k = l * (0.52 + 0.54 * li) * (0.82 + 0.36 * g), q = (yy * DW + xx) * 4;
          o[q] = clamp(c[0] * k, 0, 255); o[q + 1] = clamp(c[1] * k, 0, 255); o[q + 2] = clamp(c[2] * k, 0, 255); o[q + 3] = 255; } } };
    // a crown: its balls from the back and the foot to the front and the top; the lower ones in the shade of the upper
    const crownAt = (x, top, rx, ry, c, l, y0, wrap, x0, x1) => {
      const n = Math.round(16 + rx * ry * 1.5), B = []; for (let i = 0; i < n; i++) { const a = rn() * TAU, t = Math.sqrt(rn()), h = 1 - 2 * Math.pow(rn(), 1.35); B.push([Math.cos(a) * t * Math.sqrt(Math.max(0.05, 1 - h * h * 0.8)), h, rn()]); }
      B.sort((p, q) => p[1] * 0.75 + p[2] * 0.6 - q[1] * 0.75 - q[2] * 0.6);
      for (const b of B) ball(x + b[0] * rx * M, y0 + DB - (top - ry + b[1] * ry * 0.92) * M, ra(0.6, 1.15) * M * (0.55 + rx * 0.09), c, l * (0.62 + 0.3 * (b[1] * 0.5 + 0.5) + 0.16 * b[2]), y0, wrap, x0, x1); };
    const HUE = [[88, 118, 62], [78, 106, 58], [100, 126, 66], [110, 126, 72], [80, 112, 70], [96, 116, 56], [72, 98, 52]];
    // six clumps of a wood's edge, 32 m wide: three rows of crowns one before the other, lower and thinner towards both ends (no straight side), the shade between them
    for (let b = 0; b < 3; b++) for (let e = 0; e < 2; e++) {
      const y0 = b * DB, x0 = e * 256, x1 = x0 + 256, env = (m) => 1 - 0.62 * Math.pow(Math.abs(m / 16 - 1), 2.6);   // (m: metres from the clump's left end)
      for (let x = x0 + 18; x < x1 - 18; x++) { const m = (x - x0) / M, y1 = y0 + DB - 10.4 * M * env(m) * (0.86 + 0.24 * grain[(x >> 3) & 4095]); for (let y = Math.round(y1); y < y0 + DB; y++) { const q = (y * DW + x) * 4, g = 0.7 + 0.6 * grain[(x * 31 + y * 57) & 4095]; o[q] = 40 * g; o[q + 1] = 52 * g; o[q + 2] = 29 * g; o[q + 3] = 255; } }
      for (const [row, l] of [[0, 0.82], [1, 0.98], [2, 0.92]]) { let x = ra(2.6, 4.4); while (x < 29.6) { const rx = ra(2.3, b === 1 && row < 2 ? 4.8 : 4), xc = clamp(x + rx * 0.4, rx + 0.5, 31.5 - rx), h = [ra(11.4, 15), ra(7.6, 11.8), ra(4, 6.8)][row] * env(xc); crownAt(x0 + xc * M, Math.max(h, 2.6), rx, rx * ra(0.55, 0.85), HUE[Math.floor(rn() * HUE.length)], l * ra(0.88, 1.1), y0, false, x0, x1); x += rx * ra(row === 2 ? 1.5 : 1.15, row === 2 ? 2.4 : 1.6); } }
    }
    for (let k = 0; k < 2; k++) { const x0 = k * DB, y0 = 3 * DB, cx = x0 + DB / 2;
      for (let y = y0 + DB * 0.55; y < y0 + DB; y++) for (let x = Math.round(cx - 3); x <= cx + 3; x++) { const q = (Math.round(y) * DW + x) * 4; o[q] = 74; o[q + 1] = 64; o[q + 2] = 48; o[q + 3] = 255; }
      crownAt(cx, k ? 14 : 14.4, k ? 6 : 5.4, k ? 3.4 : 5, HUE[k * 2], 1, y0, false, x0, x0 + DB); crownAt(cx + (k ? 12 : -9), k ? 11.4 : 11, k ? 4 : 4.4, 3, HUE[k * 2 + 1], 1.02, y0, false, x0, x0 + DB); }
    // the ground: tussocks, trodden and lush spots (drawn mirrored cell by cell, so it needs no seam)
    const lat = (m) => { const g = new Float32Array((m + 1) * (m + 1)); for (let i = 0; i < g.length; i++) g[i] = rn(); return (u, v) => { u *= m; v *= m; const i = Math.min(m - 1, u | 0), j = Math.min(m - 1, v | 0), a = u - i, c = v - j; return (g[j * (m + 1) + i] * (1 - a) + g[j * (m + 1) + i + 1] * a) * (1 - c) + (g[(j + 1) * (m + 1) + i] * (1 - a) + g[(j + 1) * (m + 1) + i + 1] * a) * c; }; }, n1 = lat(5), n2 = lat(14), n3 = lat(40);
    for (let y = 0; y < DB; y++) for (let x = 0; x < DB; x++) { const q = ((3 * DB + y) * DW + 2 * DB + x) * 4, f = 200 * (0.72 + 0.26 * n1(x / DB, y / DB) + 0.22 * n2(x / DB, y / DB) + 0.18 * n3(x / DB, y / DB)); o[q] = clamp(f, 0, 255); o[q + 1] = clamp(f, 0, 255); o[q + 2] = clamp(f, 0, 255); o[q + 3] = 255;
      const w = q + DB * 4, v = y - 64; o[w] = o[w + 1] = o[w + 2] = o[w + 3] = 255; if (v < 0) continue;   // (the upper half plain white; the lower one the roof of leaves of a chayote trellis, 20 x 10 m, a thinner line along each row of posts)
      const k = (0.74 + 0.3 * n2(x / DB, v / 64) + 0.34 * (grain[((x >> 1) * 29 + (v >> 1) * 83) & 4095] - 0.5)) * ((v & 15) < 2 ? 0.66 : 1); o[w] = 104 * k; o[w + 1] = 134 * k; o[w + 2] = 58 * k; }
    // the mean colour of the bands' treetops and of the lone trees and the ground; clear texels take the mean (no dark rims in the smaller pictures)
    const mean = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], part = (x, y) => (y < 3 * DB ? 0 : x < 2 * DB ? 1 : 2);
    for (let y = 0; y < DW; y++) for (let x = 0; x < DW; x++) { const q = (y * DW + x) * 4, m = mean[part(x, y)]; if (o[q + 3] && !(y < 3 * DB && y % DB > 90) && !(y >= 3 * DB && x >= 3 * DB)) { m[0] += o[q]; m[1] += o[q + 1]; m[2] += o[q + 2]; m[3]++; } }
    for (const m of mean) for (let i = 0; i < 3; i++) m[i] /= Math.max(1, m[3]) * 255;
    for (let y = 0; y < DW; y++) for (let x = 0; x < DW; x++) { const q = (y * DW + x) * 4; if (o[q + 3]) continue; const m = mean[part(x, y)]; for (let i = 0; i < 3; i++) o[q + i] = m[i] * 255 * 0.9; }
    const t = API.ownRnd(() => new THREE.DataTexture(o, DW, DW, THREE.RGBAFormat)); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true;
    return DT = { t, mean };
  }
  // the river Paez and the two unpaved roads down there (OpenStreetMap, ODbL; x east, z south, metres)
  const PAEZ = [[-1694, 223], [-1638, 207], [-1617, 228], [-1615, 255], [-1627, 295], [-1607, 330], [-1598, 382], [-1558, 398], [-1541, 375], [-1538, 353], [-1513, 335], [-1505, 287], [-1473, 260], [-1450, 195], [-1394, 156], [-1295, 138], [-1237, 152], [-1189, 175], [-1150, 179], [-1121, 165], [-1087, 168], [-1044, 188], [-1002, 224], [-973, 271], [-604, 462], [-599, 520], [-579, 550], [-530, 568], [-434, 584], [-403, 600], [-310, 615], [-292, 604], [-270, 562], [-246, 548], [-212, 559], [-191, 575], [-158, 582], [-89, 582], [-61, 552], [33, 559], [40, 549], [36, 505], [43, 490], [106, 450], [134, 446], [161, 429], [180, 404], [217, 384], [260, 384], [295, 364], [348, 378], [383, 366], [413, 313], [432, 301], [512, 289]];
  const WAYS = [[[-1987, 1002], [-1896, 1026], [-1849, 1022], [-1821, 1011], [-1725, 930], [-1661, 894], [-1597, 867], [-1530, 855], [-1372, 875], [-1226, 932], [-1156, 935], [-1126, 930], [-1095, 911], [-1054, 867], [-1049, 844], [-1059, 777], [-1054, 753], [-1033, 715], [-998, 683], [-990, 667], [-995, 520], [-1004, 463], [-1022, 417], [-1066, 332], [-1084, 318], [-1096, 272], [-1135, 223]],
    [[-1260, -49], [-1336, -23], [-1382, 11], [-1398, 41], [-1400, 61], [-1392, 85], [-1401, 112], [-1448, 118], [-1471, 135], [-1515, 225], [-1540, 249], [-1586, 272], [-1611, 272]]];
  const SEE = 780;   // no ground farther from the road than this lies below the upper edge of the chase camera's picture (13 degrees under the horizon)
  // the 100 m tiles that can be seen from the road: more than 9.6 degrees below the horizon and no hill between; [ti, tj, distance from the road, direction to the viewer x, z]
  function valleyTiles(T) {
    const G = API.VR.G, L = 100, cams = [], o = [];
    for (let s = 0; s < T.finishS - T.startS; s += 40) { const i = Math.min(T.N - 3, Math.round((T.startS + s) / T.ds)), dx = T.px[i + 2] - T.px[i], dz = T.pz[i + 2] - T.pz[i], l = Math.hypot(dx, dz) || 1; cams.push([T.px[i], T.hy[i] + 5, T.pz[i], dx / l, dz / l]); }
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
      const x = G.x0 + (ti + 0.5) * L, z = G.z0 + (tj + 0.5) * L, d = API.vrDist(x, z); if (d < 190 || d > SEE) continue;
      let vx = 0, vz = 0, w = 0; const pt = [[0, 0], [-40, -40], [40, -40], [-40, 40], [40, 40]].map(([a, b]) => [x + a, API.vrGround(x + a, z + b), z + b]);
      for (const c of cams) {
        if (Math.hypot(x - c[0], z - c[2]) > SEE + 40) continue;
        const seen = pt.some((p) => { const dx = p[0] - c[0], dz = p[2] - c[2], l = Math.hypot(dx, dz); if ((c[1] - p[1]) / l < 0.165) return false;
          for (let k = 1; k < 10; k++) { const u = 0.08 + 0.084 * k; if (API.vrGround(c[0] + dx * u, c[2] + dz * u) > c[1] + (p[1] + 8 - c[1]) * u + 3) return false; } return true; });
        if (!seen) continue; const dx = x - c[0], dz = z - c[2], l = Math.hypot(dx, dz), f = dx * c[3] + dz * c[4] > 0.45 * l ? 1 : 0.02; vx -= dx / l * f; vz -= dz / l * f; w += f;   // (seen while driving forward: these decide where the crowns turn)
      }
      if (w) { const l = Math.hypot(vx, vz) || 1; o.push([ti, tj, d, vx / l, vz / l]); }
    }
    return o;
  }
  const oneSided = (sh) => { sh.fragmentShader = sh.fragmentShader.split('( gl_FrontFacing ) ? vLightFront : vLightBack').join('vLightFront').split('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack').join('vIndirectFront'); };
  function valley(ctx, T, stats) {
    const G = API.VR.G, L = 100, tiles = valleyTiles(T); if (!tiles.length) return [];
    const { hash } = World.ujarrasObcestje, D = valleyTex(), P = new Map(), set = new Set(tiles.map((t) => t[0] * 1000 + t[1])), LC = API.vrLCf, H = API.vrGround, st = stats.valley = { tiles: tiles.length, cards: 0, lone: 0, fields: 0, houses: 0 };
    const has = (x, z) => set.has(Math.floor((x - G.x0) / L) * 1000 + Math.floor((z - G.z0) / L)), buf = (x, z) => { const k = Math.floor((x - G.x0) / 400) * 1000 + Math.floor((z - G.z0) / 400); let b = P.get(k); if (!b) P.set(k, b = new Buf()); return b; };
    const wood = (x, z) => LC(x, z, 1) + LC(x, z, 6) + 0.6 * LC(x, z, 2), flat = [], houses = [], lin = [];
    for (const [k, Q, e] of [[8, PAEZ, 0], [6, WAYS[0], 1], [6, WAYS[1], 2]]) for (let i = 0; i < Q.length - 1; i++) { const l = Math.hypot(Q[i + 1][0] - Q[i][0], Q[i + 1][1] - Q[i][1]), m = Math.max(1, Math.round(l / 8)); for (let q = 0; q < m; q++) lin.push([Q[i][0] + (Q[i + 1][0] - Q[i][0]) * q / m, Q[i][1] + (Q[i + 1][1] - Q[i][1]) * q / m, k, (Q[i + 1][0] - Q[i][0]) / l, (Q[i + 1][1] - Q[i][1]) / l, e]); }
    const onLine = (x, z, r) => { for (const p of lin) { const a = p[0] - x, b = p[1] - z, q = p[2] + r; if (a * a + b * b < q * q) return p; } return null; };
    const U = (x, y) => [x / DW, y / DW], SOL = U(3.5 * DB, 3.2 * DB), gm = D.mean[2][0];
    const quad = (b, p, n, c, k) => b.q(...p.map((q) => b.v(q[0], q[1], q[2], n[0], n[1], n[2], c, k, SOL[0], SOL[1])));
    // the ground's colour: the pasture's own, the shade under the crowns, trodden earth among the houses
    const land = (x, z) => { const c = soil ? soil(x, z).slice() : [0.2, 0.22, 0.14], w = API.sstep(0.35, 0.75, wood(x, z)) * 0.75, t = LC(x, z, 3) * 0.3; return [0, 1, 2].map((i) => { const v = c[i] + ([0.06, 0.075, 0.045][i] - c[i]) * w; return (v + ([0.3, 0.27, 0.21][i] - v) * t) / gm; }); };
    // the height of the 10 m mesh itself (not of the ground's formula), so that what lies on it neither floats nor sinks
    const mesh = (x, z) => { const i = Math.floor((x - G.x0) / 10), j = Math.floor((z - G.z0) / 10), a = (x - G.x0) / 10 - i, c = (z - G.z0) / 10 - j, h = (p, q) => H(G.x0 + (i + p) * 10, G.z0 + (j + q) * 10), h0 = h(0, 0), h1 = h(1, 1); return a > c ? h0 + (h(1, 0) - h0) * a + (h1 - h(1, 0)) * c : h0 + (h(0, 1) - h0) * c + (h1 - h(0, 1)) * a; };
    // the river Rio Paez and the unpaved roads (their courses: OSM), laid on the ground; where the river falls steeply it is white. That follows from the heights alone; the widths and the stony banks are an assumption
    const ribbon = (p, q, w0, w1, lift, c) => { const e = (m, s, w) => { const x = m[0] - m[4] * w * s, z = m[1] + m[3] * w * s; return [x, mesh(x, z) + lift, z]; }; quad(buf(p[0], p[1]), [e(p, 1, w0), e(q, 1, w1), e(q, -1, w1), e(p, -1, w0)], [0, 1, 0], c, 1); };
    for (let i = 0; i < lin.length - 1; i++) { const p = lin[i], q = lin[i + 1]; if (p[5] !== q[5] || !has(p[0], p[1]) || !has(q[0], q[1])) continue;
      const w = (m) => m[5] ? 2.1 + hash(m[0] | 0, m[1] | 0) * 0.5 : 2.4 + hash(m[0] | 0, m[1] | 0) * 1.4, w0 = w(p), w1 = w(q); if (p[5]) { ribbon(p, q, w0, w1, 0.35, [0.5, 0.44, 0.35]); continue; }
      const f = API.sstep(0.1, 0.3, Math.abs(H(q[0], q[1]) - H(p[0], p[1])) / Math.hypot(q[0] - p[0], q[1] - p[1])); ribbon(p, q, w0 + 2.6 + (i % 3), w1 + 2.6 + ((i + 1) % 3), 0.3, [0.4, 0.39, 0.34]); ribbon(p, q, w0, w1, 0.55, [0.3, 0.36, 0.33].map((v) => v + (0.74 - v) * f)); }
    // houses first (the crowns keep clear of them): on about every third built-up cell, along the road or the slope; place, size and colour are not from a source
    for (const [ti, tj, d, vx, vz] of tiles) { const rn = rng(9100 + ti * 131 + tj * 7);
      for (let j = 0; j < 6; j++) for (let i = 0; i < 6; i++) { const x = G.x0 + ti * L + (i + 0.25 + rn() * 0.5) * L / 6, z = G.z0 + tj * L + (j + 0.25 + rn() * 0.5) * L / 6, r1 = rn(), r2 = rn(), r3 = rn(), r4 = rn();
        if (LC(x, z, 3) < 0.55 || r1 > 0.42 || onLine(x, z, 6) || ctx.blds.some((q) => Math.hypot(q.x - x, q.z - z) < 16)) continue;
        const e = 6, gx = H(x + e, z) - H(x - e, z), gz = H(x, z + e) - H(x, z - e), p = onLine(x, z, 40), a = p ? Math.atan2(p[4], p[3]) : Math.hypot(gx, gz) > 0.8 ? Math.atan2(gx, -gz) : ti * 0.4; houses.push([x, z, a + (r2 > 0.6 ? Math.PI / 2 : 0) + (r3 - 0.5) * 0.2, 7.5 + r3 * 5, 6 + r4 * 2.6, 2.7 + r2 * 0.6, Math.floor(r4 * 97), d]); } }
    for (const [x, z, a, l, w, h, k] of houses) {
      const b = buf(x, z), ca = Math.cos(a), sa = Math.sin(a), hs = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([s, t]) => H(x + ca * s * l / 2 - sa * t * w / 2, z + sa * s * l / 2 + ca * t * w / 2)), y0 = Math.min(...hs) - 0.3, y = Math.max(...hs) + h, pk = y + w * 0.17, at = (s, t, yy) => [x + ca * s - sa * t, yy, z + sa * s + ca * t];
      const W = [[0.8, 0.77, 0.69], [0.8, 0.8, 0.76], [0.76, 0.66, 0.52], [0.6, 0.7, 0.64], [0.72, 0.56, 0.46]][k % 5], Rf = [[0.4, 0.2, 0.15], [0.62, 0.63, 0.63], [0.44, 0.26, 0.19], [0.55, 0.55, 0.54], [0.5, 0.41, 0.34], [0.3, 0.38, 0.33]][(k * 7) % 6], lx = l / 2, wx = w / 2, ex = lx + 0.6, ez = wx + 0.7, yl = y - 0.7 * 0.34;
      quad(b, [at(-lx, wx, y0), at(lx, wx, y0), at(lx, wx, y), at(-lx, wx, y)], [-sa, 0.1, ca], W, 1); quad(b, [at(lx, -wx, y0), at(-lx, -wx, y0), at(-lx, -wx, y), at(lx, -wx, y)], [sa, 0.1, -ca], W, 1);
      for (const s of [1, -1]) { quad(b, [at(s * lx, s * wx, y0), at(s * lx, -s * wx, y0), at(s * lx, -s * wx, y), at(s * lx, s * wx, y)], [ca * s, 0.1, sa * s], W, 0.96); quad(b, [at(s * lx, s * wx, y), at(s * lx, -s * wx, y), at(s * lx, 0, pk), at(s * lx, 0, pk)], [ca * s, 0.1, sa * s], W, 0.96); }
      for (const s of [1, -1]) quad(b, [at(-s * ex, s * ez, yl), at(s * ex, s * ez, yl), at(s * ex, 0, pk + 0.06), at(-s * ex, 0, pk + 0.06)], [-sa * s * 0.33, 1, ca * s * 0.33], Rf, 1);
      st.houses++;
    }
    // chayote, the crop this valley is known for (docs/proge/ujarras.md, "Razlike"): flat roofs of leaves on trellises 2 m above the valley floor; which parcels carry it is not from a source
    const inFlat = (x, z, m) => flat.some((f) => { const a = x - f[0], c = z - f[1]; return Math.abs(a * f[2] + c * f[3]) < f[4] + m && Math.abs(c * f[2] - a * f[3]) < f[5] + m; });
    for (const [ti, tj] of tiles) { const rn = rng(5200 + ti * 131 + tj * 7);
      for (let n = 0; n < 5; n++) { const x = G.x0 + (ti + rn()) * L, z = G.z0 + (tj + rn()) * L, a = 0.35 + (rn() - 0.5) * 0.3 + (rn() < 0.5 ? 0 : Math.PI / 2), lx = 16 + rn() * 20, wz = 11 + rn() * 12, k = 0.88 + rn() * 0.26, ca = Math.cos(a), sa = Math.sin(a), at = (s, t) => [x + ca * s - sa * t, z + sa * s + ca * t];
        const E = [[0, 0], [lx, wz], [-lx, wz], [lx, -wz], [-lx, -wz], [lx, 0], [-lx, 0], [0, wz], [0, -wz]].map(([s, t]) => at(s, t)), hs = E.map((p) => H(p[0], p[1])), lo = Math.min(...hs); if (Math.max(...hs) - lo > 5 || lo > 70 || E.some((p) => !has(p[0], p[1]) || LC(p[0], p[1], 0) < 0.55 || onLine(p[0], p[1], 3))) continue;
        const R1 = Math.hypot(lx, wz); if (flat.some((f) => Math.hypot(f[0] - x, f[1] - z) < Math.max(R1, Math.hypot(f[4], f[5])) + Math.min(wz, f[5]) + 2) || houses.some((h) => Math.hypot(h[0] - x, h[1] - z) < R1 + 7)) continue;
        flat.push([x, z, ca, sa, lx, wz]); st.fields++; const b = buf(x, z), nx = Math.max(2, Math.round(lx / 5)), nz = Math.max(2, Math.round(wz / 5)), i0 = b.n, T0 = 3 * DB, c = [k, k, k];
        for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const p = at((i / nx * 2 - 1) * lx, (j / nz * 2 - 1) * wz), uv = U(T0 + (i % 2 ? DB - 3 : 3), T0 + 64 + (j % 2 ? 61 : 3)); b.v(p[0], mesh(p[0], p[1]) + 1.9 + (hash(i * 7 + ti, j * 5 + tj) - 0.5) * 0.5, p[1], 0, 1, 0, c, 1, uv[0], uv[1]); }
        for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = i0 + j * (nx + 1) + i; b.q(q, q + nx + 1, q + nx + 2, q + 1); }
        for (const [s0, t0, s1, t1] of [[-1, 1, 1, 1], [1, -1, -1, -1], [1, 1, 1, -1], [-1, -1, -1, 1]]) { const p = at(s0 * lx, t0 * wz), q = at(s1 * lx, t1 * wz), hp = mesh(p[0], p[1]), hq = mesh(q[0], q[1]); quad(b, [[p[0], hp - 0.4, p[1]], [q[0], hq - 0.4, q[1]], [q[0], hq + 1.9, q[1]], [p[0], hp + 1.9, p[1]]], [0, 1, 0], [0.09, 0.11, 0.06], 1); } } }
    for (const [ti, tj, d, vx, vz] of tiles) {
      const x0 = G.x0 + ti * L, z0 = G.z0 + tj * L, b = buf(x0 + 50, z0 + 50), rn = rng(7000 + ti * 131 + tj * 17), a0 = Math.atan2(vx, vz);
      if (d >= 290) {   // the ground where the shared one has ended, on the same 10 m nodes
        const at = b.n; for (let j = 0; j <= 10; j++) for (let i = 0; i <= 10; i++) { const x = x0 + i * 10, z = z0 + j * 10, y = H(x, z), uv = U(2 * DB + (i % 2 ? DB - 4 : 4), 3 * DB + (j % 2 ? DB - 4 : 4)); b.v(x, y, z, H(x - 6, z) - H(x + 6, z), 12, H(x, z - 6) - H(x, z + 6), land(x, z), 1, uv[0], uv[1]); }
        for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const q = at + j * 11 + i; b.q(q, q + 11, q + 12, q + 1); }
      }
      // the woods: clumps of crowns, one card to about 200 m2, turned to the viewer
      for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) {
        const x = x0 + (i + rn()) * L / 7, z = z0 + (j + rn()) * L / 7, r = [rn(), rn(), rn(), rn(), rn(), rn()], w = wood(x, z); if (onLine(x, z, 1) || inFlat(x, z, w < 0.5 ? 3 : 9) || houses.some((h) => Math.abs(h[0] - x) < 15 && Math.abs(h[1] - z) < 15 && Math.hypot(h[0] - x, h[1] - z) < 13)) continue;
        const lone = w < 0.5; if (lone && r[0] > (LC(x, z, 3) > 0.4 ? 0.34 : 0.1)) continue;
        const a = a0 + (r[1] - 0.5) * 1.1, hw = (lone ? 6 : 13) + r[2] * (lone ? 2.4 : 5.5), hh = lone ? hw * 2 : hw * (0.86 + r[3] * 0.24), sx = Math.cos(a) * hw, sz = -Math.sin(a) * hw, y = H(x, z) - (lone ? 0.4 : 1.6), bd = Math.floor(r[4] * 3), ce = lone ? 0.25 : 0.5, fl = r[5] < 0.5, uo = ((r[4] * 24) % 2 < 1 ? 0 : ce) + 0.004, u0 = fl ? uo + ce - 0.008 : uo, u1 = fl ? uo : uo + ce - 0.008, v0 = lone ? (3 * DB + 2) / DW : (bd * DB + 4) / DW, v1 = lone ? 0.998 : ((bd + 1) * DB - 3) / DW;
        const m = D.mean[lone ? 1 : 0], c = [0.215 / m[0], 0.255 / m[1], 0.158 / m[2]], k = 0.86 + r[3] * 0.28, nx = Math.sin(a) * 0.4, nz = Math.cos(a) * 0.4;
        b.q(b.v(x - sx, y, z - sz, nx, 0.9, nz, c, k * 0.72, u0, v1), b.v(x + sx, y, z + sz, nx, 0.9, nz, c, k * 0.72, u1, v1), b.v(x + sx, y + hh, z + sz, nx, 0.9, nz, c, k, u1, v0), b.v(x - sx, y + hh, z - sz, nx, 0.9, nz, c, k, u0, v0)); st[lone ? 'lone' : 'cards']++;
      }
    }
    const out = [], mat = valleyMat(D.t); for (const b of P.values()) if (b.n) { const m = b.mesh(mat, 'ujDolina', false); m.receiveShadow = false;   /* (300 m away: no shadow reaches it, reading the shadow map cost time) */ ctx.root.add(m); out.push([m, SEE]); }
    return out;
  }
  function valleyMat(map) { const m = API.ownRnd(() => new THREE.MeshLambertMaterial({ map, color: new THREE.Color(LIT, LIT, LIT), vertexColors: true, alphaTest: CUT, side: THREE.DoubleSide })); m.onBeforeCompile = oneSided; m.customProgramCacheKey = () => 'ujDolina'; return m; }

  API.sync.push((other) => { if (LT) LT.dispose(); R.atlas = R.stats = LT = null; own.length = bare.length = 0; roof.clear(); fall.clear(); if (other) { if (GT) GT.dispose(); if (DT) DT.t.dispose(); GT = DT = null; } });   // (7 MB of pictures and lists held after the race; painted again in 0.2 s. The grass, GT, takes longer, so it and the valley's crowns, DT, 5 MB, go only when another track is built. LT only the shader holds, sh.uniforms.ujLeaf, so Render does not find it on the material: off the GPU here)
  R.extra = (ctx) => {
    const T = API.T, out = ctx.out, mat = leafMat(out); if (!mat) { places = []; return null; }
    const stats = R.stats = { trees: 0, near: 0, bushes: 0, tufts: 0, edge: 0 };
    out.ownSeason = true;   // (a rain forest at 10 degrees north: no autumn)
    const gcAt = ctx.gColAt ? gridCol(ctx) : null;
    soil = gcAt ? (x, z) => { const c = gcAt(x, z); tone(x, z, c, 0); sat(x, z, c); c[2] *= BLUE; if (World.ujarrasObcestje.inLawn(x, z)) { const l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; for (let k = 0; k < 3; k++) c[k] = c[k] * 0.15 + l * [0.88, 1.1, 0.42][k] * 0.85; } return c; } : null; sX = NaN;   // (the park's lawn: as in the ground's own shader)
    ground(ctx, T, stats, gcAt);
    const flat = API.LOD.tier === 2 ? leafMat(out, true) : mat;   // (the plants on the ground: leafMat's flat)
    const L = [...trees(ctx, T, mat, stats), ...under(ctx, T, flat, stats), ...edge(ctx, T, flat, stats), ...valley(ctx, T, stats)];
    soil = null; sC = null;   // (only for the build: it would keep the whole of it in memory)
    // far pieces are not drawn: distance from the camera to the piece's edge (the low grass also not from high above, on the flight over the course)
    const prev = out.dyn.afterCam;
    out.dyn.afterCam = function (cam, car) { if (prev) prev.apply(this, arguments); const p = cam && cam.position; if (!p) return; for (const [m, d] of L) { const s = m.geometry.boundingSphere, c = s.center; const q = Math.hypot(c.x - p.x, c.z - p.z, m.name === 'ujTrava' ? Math.max(0, p.y - c.y - 40) : 0) - s.radius; m.visible = q < d;
      m.renderOrder = 0.1 + 0.8 * clamp(q + 100, 0, 1000) / 1000; } };   // (the near plants first, the ground after them, groundMat: what they hide is not coloured in vain)
    return stats;
  };
})();
