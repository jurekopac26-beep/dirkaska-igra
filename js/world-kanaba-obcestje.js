/* =========================================================================
   WORLD — Kanaba, Uganda: the ways from the road (docs/proge/kanaba.md, »Poti in kolovozi«), on top of the pass's own world (js/world-prelaz.js,
   PL_LOOK.kanaba, and js/world-kanaba.js; their hooks LK.pre and LK.extra wrapped, the base hook's own work done first). The footpaths and the
   unpaved roads that meet the road, out to ~60 m from it: ribbons of the hills' red earth (laterite, murram) on the ground one sees, over the
   verge's ditch a little fill on a culvert; the last metres narrow to nothing, as a way that runs on out of sight. Places, kinds and surfaces
   from OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0, read through the OpenStreetMap API 5. 12. 2026; README.md »Zasluge«; the ids by
   each way); the widths are not on the map: by the kind (docs/proge/kanaba.md, Približki). The two roads js/tracks/kanaba.js already has as
   def.sideRoads (w1249344225 in the village, w1280824562 by the finish) are not laid again. Graphics only, into the scenery's chunks (no draw
   call of its own), nothing knockable; no def.sideRoads added: the driving, physics and def.hills untouched. The village's place sign too (CITY). Trees, plants and rocks are kept off
   the ways only past the corner signs' line (bar + 1.6 m), as js/world-gudauri-obcestje.js
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kanaba) return;
  const API = World.api, LK = API.PL_LOOK.kanaba;
  const { box, caGround, vrNear, rpHash } = API;
  let T; API.sync.push(() => { ({ T } = API); PATHS = []; BLDS = []; PF = null; MCELLS = []; CITY_AT = null; ZW = null; WC = null; });

  // [OSM way, kind (0 path, 1 unclassified, 2 tertiary), x, z, ...]: the end at the road first, in the game's metres (x east, z south)
  const WAYS = [
    [1249344224, 0, -506.6, -201.8, -487.9, -157.3, -484.9, -73.7],   // highway=path (no surface on the map), right of 639 m
    [1249344227, 0, -1029.8, -659.1, -1055.7, -675.0, -1074.8, -721.3, -1062.2, -775.8],   // highway=path, left of 1432 m
    [841185883, 2, -1502.6, -840.8, -1517.3, -873.4, -1526.5, -888.7, -1596.6, -1076.0],   // highway=tertiary, surface=unpaved: the crossroads in the village
    [1281978712, 0, -2492.3, -1077.2, -2492.7, -1090.1, -2498.7, -1115.0, -2502.9, -1126.9, -2505.2, -1138.8, -2511.2, -1149.4, -2520.2, -1159.5],   // path, unpaved
    [1281978714, 0, -2746.0, -1091.9, -2752.4, -1102.6, -2758.4, -1112.7, -2765.0, -1122.8, -2766.2, -1134.6, -2769.7, -1146.5, -2778.1, -1154.8],   // path, unpaved
    [1284644179, 1, -2675.7, -939.7, -2656.9, -929.4, -2650.9, -898.6, -2741.7, -842.8],   // highway=unclassified, surface=unpaved
    [1281978710, 0, -2479.4, -993.8, -2473.0, -975.7, -2469.4, -963.8, -2466.4, -952.0, -2461.7, -940.7, -2454.5, -929.4, -2444.9, -921.1]];   // path, unpaved
  // (the user's choice of 23. 12. 2026, card kanaba-kolovoz-f2-2312: the village's unpaved road is drawn on to the asphalt, across the road's room; a look
  // only: the barrier's line, the limit of the driving and def.sideRoads as they were. Whether the real one joins the asphalt there is not on the map's
  // drawing of it other than as a shared node of the two ways)
  const TO_ROAD = new Set([841185883]);
  const WIDTH = [1.5, 3.5, 5], REACH = 60, TAPER = 6;   // (m) the widths by the kind; how far out along the way; the narrowing at its end
  const SKIRT = [0.46, 0.29, 0.2];
  const SIGN_LINE = 1.6;   // (no exclusion of trees reaches within bar + this: the corner signs, the pennants, the finish's posts)

  const near = (x, z) => { const n = vrNear(x, z); if (n.i < 0) return null; const i = n.i, u = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i];
    return { i, lat: n.lat, sd: n.lat >= 0 ? 1 : -1, s: i * T.ds + u }; };
  const bar = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  const wAt = (i) => (T.wAt ? T.wAt(i) : T.w);
  const at = (s, o, y) => { const f0 = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f0))), f = f0 - i, j = i + 1, L = (a) => a[i] + (a[j] - a[i]) * f;
    return [L(T.px) + L(T.nx) * o, L(T.hy) + y, L(T.pz) + L(T.nz) * o]; };
  const inBld = (b, x, z) => { const c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0), dx = x - b.x, dz = z - b.z, u = dx * c + dz * s, v = -dx * s + dz * c;
    return Math.abs(u) < (b.L || 0) / 2 && Math.abs(v) < (b.W || 0) / 2; };
  const inHouse = (x, z, h) => { for (const b of BLDS) if (inBld({ x: b.x, z: b.z, ang: b.ang, L: b.L + 2 * h, W: b.W + 2 * h }, x, z)) return true; return false; };

  let PATHS = [], BLDS = [], PF = null;

  /* ---- the place's board (OSM node 3959532495, traffic_sign=city_limit, name=Kanaba; read through the OpenStreetMap API 23. 12. 2026): the node
     lies on the road's line 2486 m after the start line (the game's metres, x east, z south). Its side and its look are not on the map: on
     the left of the way driven (one drives on the left here), past the signs' line, a grey post and a white board (1.8 m x 0.7 m) in a dark frame across the
     road, facing the way in, with the place's name KANABA on the face one drives towards (the user's choice C, 23. 12. 2026: a geographic name only;
     dark letters of a 5 x 7 grid, each row's runs a thin box on the board: vertex colours, no texture). Moved along and out in half metres until clear of the ways and
     the houses. Graphics only, into the scenery's chunk, nothing knockable ---- */
  const CITY = [-1583.3, -903.8];
  const STEEL = [0.6, 0.61, 0.6], FRAME = [0.3, 0.3, 0.3], WHITE = [0.93, 0.92, 0.9];
  const INK = [0.13, 0.13, 0.14], PX = 0.046;   // (the letters' colour; one cell of their grid, m)
  const GLYPH = { K: ['10001', '10010', '10100', '11000', '10100', '10010', '10001'], A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
    N: ['10001', '11001', '10101', '10011', '10001', '10001', '10001'], B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'] };
  const NAME = 'KANABA';
  let CITY_AT = null;
  const offWays = (x, z, m) => { for (const pa of PATHS) for (const q of pa.P) if (Math.hypot(x - q[0], z - q[1]) < q[2] + m) return false; return true; };
  function citySpot() {
    const n = near(CITY[0], CITY[1]); if (!n || Math.abs(n.lat) > 6) return null;
    const i = n.i, tx = T.tx[i], tz = T.tz[i], sd = T.nx[i] * tz - T.nz[i] * tx >= 0 ? 1 : -1;   // (left of the way driven: (tz, -tx))
    const x0 = CITY[0] - T.nx[i] * n.lat, z0 = CITY[1] - T.nz[i] * n.lat, o = SIGN_LINE + 0.7, C = [];
    for (let a = 0; a <= 8; a++) for (let b = -8; b <= 8; b++) C.push([a * 0.5, b * 0.5, a * 0.5 + Math.abs(b) * 0.5]);
    C.sort((p, q) => p[2] - q[2]);
    for (const [dn, ds] of C) { const d = bar(i, sd) + o + dn, x = x0 + T.nx[i] * sd * d + tx * ds, z = z0 + T.nz[i] * sd * d + tz * ds, nn = near(x, z);
      if (nn && Math.abs(nn.lat) >= bar(nn.i, nn.sd) + o - 0.01 && offWays(x, z, 0.8) && !inHouse(x, z, 0.8))
        return { x, z, i: nn.i, sd, d: +(n.s - T.startS).toFixed(1), moved: +Math.hypot(dn, ds).toFixed(2) }; }
    return null;
  }

  /* ---- the ways' middle lines: the junction's end carried in under the road until its whole end lies under its top; rounded (two passes of
     corner cutting); cut at REACH m along; sampled at 0.3 m across the road's room, 0.6 m to 25 m out, 1.2 m past it; [x, z, half width] ---- */
  function paths() {
    const out = [];
    for (const wy of WAYS) {
      const [id, kind] = wy, W = WIDTH[kind]; let Q = [];
      for (let j = 2; j + 1 < wy.length; j += 2) Q.push([wy[j], wy[j + 1]]);
      const n0 = near(Q[0][0], Q[0][1]); if (!n0 || Math.abs(n0.lat) > 6) continue;
      for (let p = 0; p < 2; p++) { const R = [Q[0]];
        for (let j = 0; j + 1 < Q.length; j++) { const a = Q[j], b = Q[j + 1]; R.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); }
        R.push(Q[Q.length - 1]); Q = R; }
      { const a = Q[0], b = Q[1], n = near(a[0], a[1]); let dx = a[0] - b[0], dz = a[1] - b[1]; const L = Math.hypot(dx, dz) || 1; dx /= L; dz /= L;
        const cs = Math.abs(dx * T.nx[n.i] + dz * T.nz[n.i]), sn = Math.sqrt(Math.max(0, 1 - cs * cs));
        const e = Math.min(8, Math.max(0, (Math.abs(n.lat) + W / 2 * sn - (wAt(n.i) - 0.6)) / Math.max(0.35, cs)));
        if (e > 0.05) Q.unshift([a[0] + dx * e, a[1] + dz * e]); }
      const P = []; let j = 0, x = Q[0][0], z = Q[0][1], run = 0;
      const push = (px, pz) => { P.push([px, pz, run]); };
      push(x, z);
      for (;;) { const n = near(x, z), a = n ? Math.abs(n.lat) : 1e9; let st = n && a < bar(n.i, n.sd) + 2.4 ? 0.3 : a < 25 ? 0.6 : 1.2;
        let moved = 0;
        while (j < Q.length - 1) { const bx = Q[j + 1][0], bz = Q[j + 1][1], L = Math.hypot(bx - x, bz - z);
          if (L >= st) { x += (bx - x) * st / L; z += (bz - z) * st / L; moved += st; st = 0; break; } st -= L; moved += L; x = bx; z = bz; j++; }
        run += moved;
        const nn = near(x, z), out60 = run > REACH && (!nn || Math.abs(nn.lat) > REACH);
        if (j >= Q.length - 1 || out60 || run > REACH * 1.6) { push(x, z); break; }
        push(x, z); }
      const len = P[P.length - 1][2];
      // the half width: full, then down to nothing over the last TAPER metres (the way runs on out of sight)
      for (const p of P) p[2] = W / 2 * Math.max(0, Math.min(1, (len - p[2]) / TAPER));
      out.push({ id, kind, W, P, len });
    }
    return out;
  }

  // keeps the trees, plants and rocks off a circle, made smaller until it stays past the signs' line of every part of the road it is near
  function keep(exclPush, x, z, r) {
    for (let rr = r; rr >= 0.45; rr *= 0.8) { let ok = true;
      for (let k = 0; k < 9 && ok; k++) { const a = k * Math.PI / 4, px = k < 8 ? x + Math.cos(a) * rr : x, pz = k < 8 ? z + Math.sin(a) * rr : z, n = near(px, pz);
        if (n && Math.abs(n.lat) - (k < 8 ? 0 : rr) < bar(n.i, n.sd) + SIGN_LINE) ok = false; }
      if (ok) { exclPush(x, z, rr); return rr; } }
    return 0;
  }

  /* ---- the marsh by the start (OSM w1284644176, natural=wetland, wetland=marsh: the swamp in the Echuya forest, 5.8 km²; its edge 37–60 m
     left of the road over the first ~240 m): its outline near the road (clipped to x −300…110, z −60…200, the game's metres), the cells of a
     3 m grid inside it out to MR m from the road drawn as the sedge's olive and straw, a few pools of dark water and sedge tussocks; trees, plants
     and rocks kept off it (a marsh grows none). The look (sedge, open water between) is what wetland=marsh means on the map, not a photograph ---- */
  const MARSH = [110.0, 200.0, 110.0, -1.8, 54.8, 13.5, 38.1, 25.4, 19.0, 39.6, -0.2, 49.1, -14.5, 60.9, -28.8, 75.2, -148.2, 89.4, -172.1, 84.7,
    -193.6, 84.7, -212.7, 89.4, -227.0, 103.6, -239.0, 120.2, -241.3, 139.2, -241.3, 200.0];
  const MR = 110, MG = 3, M_EDGE = 3;   // (m) how far from the road it is drawn; the grid; the edge's band (the sedge thinner, the ground showing)
  const M_SEDGE = [[0.4, 0.45, 0.22], [0.47, 0.5, 0.26], [0.55, 0.5, 0.3]], M_WATER = [0.16, 0.21, 0.23], M_TUFT = [0.5, 0.52, 0.27];
  const inMarsh = (x, z) => { let c = false; const A = MARSH, n = A.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) { const xi = A[2 * i], zi = A[2 * i + 1], xj = A[2 * j], zj = A[2 * j + 1];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; }
    return c; };
  const edgeDist = (x, z) => { let b = 1e9; const A = MARSH, n = A.length / 2;
    for (let i = 0, j = n - 1; i < n; j = i++) { const ax = A[2 * j], az = A[2 * j + 1], dx = A[2 * i] - ax, dz = A[2 * i + 1] - az, L2 = dx * dx + dz * dz || 1;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L2)); b = Math.min(b, Math.hypot(ax + t * dx - x, az + t * dz - z)); }
    return b; };
  // the road's nearest sample (the first 400 m only: the marsh is by the start) and how far, past its barrier
  const roadOff = (x, z) => { let b = 1e9, bi = 0; const n = Math.min(T.N, Math.ceil(400 / T.ds));
    for (let i = 0; i < n; i++) { const d = Math.hypot(x - T.px[i], z - T.pz[i]); if (d < b) { b = d; bi = i; } }
    const lat = (x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi]; return { d: b, past: b - bar(bi, lat >= 0 ? 1 : -1) }; };
  let MCELLS = [];
  function marshCells() {
    const out = []; if (!T || !T.N) return out;
    for (let x = -300 + MG / 2; x < 110; x += MG) for (let z = -60 + MG / 2; z < 200; z += MG) {
      if (!inMarsh(x, z)) continue; const r = roadOff(x, z); if (r.d > MR || r.past < 4) continue;
      out.push([x, z, edgeDist(x, z)]); }
    return out;
  }
  function layMarsh(scen, st) {
    const quad = (A, B, C, D, col) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadUp(A, B, C, D, [col, col, col, col]);
    const h = (x, z, l) => caGround(x, z) + l, s = MG / 2;
    for (const [x, z, e] of MCELLS) {
      const k = Math.floor(x / MG), m = Math.floor(z / MG), r1 = rpHash(k, m * 7 + 1291), r2 = rpHash(k, m * 7 + 1292);
      const ed = e < M_EDGE, c = M_SEDGE[r1 < 0.45 ? 0 : r1 < 0.82 ? 1 : 2], q = ed ? 0.94 : 0.95 + 0.1 * r2, col = [c[0] * q, c[1] * q, c[2] * q];
      const lift = ed ? 0.05 : 0.08;
      quad([x - s, h(x - s, z - s, lift), z - s], [x + s, h(x + s, z - s, lift), z - s], [x + s, h(x + s, z + s, lift), z + s], [x - s, h(x - s, z + s, lift), z + s], col); st.marshCells++;
      // the open water: about one cell in twelve away from the edge, a pool of 1.2–2.4 m, a shade over the sedge
      if (!ed && e > 6 && r2 > 0.92) { const w = 0.6 + 1.2 * rpHash(m, k + 1293), y = h(x, z, 0.11);
        quad([x - w, y, z - w * 0.8], [x + w, y, z - w * 0.7], [x + w * 0.9, y, z + w], [x - w * 0.8, y, z + w * 0.9], M_WATER); st.pools++; }
      // the sedge's tussocks: a low four-sided tuft, about one cell in four
      else if (r2 < 0.25 && !ed) { const tx = x + (r1 - 0.5) * 1.6, tz = z + (r2 * 4 - 0.5) * 1.6, g = h(tx, tz, 0.06), R = 0.35 + 0.25 * r1, H = 0.45 + 0.35 * r2, top = [tx, g + H, tz];
        const tc = [M_TUFT[0] * (0.9 + 0.2 * r1), M_TUFT[1] * (0.9 + 0.2 * r1), M_TUFT[2]];
        const B = [[tx - R, g, tz], [tx, g, tz - R], [tx + R, g, tz], [tx, g, tz + R]];
        for (let f = 0; f < 4; f++) { const a = B[f], b = B[(f + 1) % 4]; scen.get(tx, tz).quadO(a, b, top, top, tc, [tx, g + H * 0.3, tz]); } st.tufts++; } }
  }

  /* ---- before the terrain: the shared builder's trees, plants and rocks (and js/world-kanaba.js's terraces) kept off the ways ---- */
  const basePre = LK.pre;
  LK.pre = function (o) {
    const r = basePre ? basePre.call(this, o) : undefined; if (!T || !o || !o.exclPush) return r;
    BLDS = (o.blds || []).slice(); PATHS = paths(); MCELLS = marshCells(); CITY_AT = citySpot();
    if (CITY_AT) keep(o.exclPush, CITY_AT.x, CITY_AT.z, 1.2);
    for (const [x, z] of MCELLS) if (Math.floor(x / MG) % 2 === 0 && Math.floor(z / MG) % 2 === 0) o.exclPush(x + MG / 2, z + MG / 2, MG * 1.5);
    for (const pa of PATHS) { const Q = pa.P; let acc = 99;
      for (let j = 1; j < Q.length; j++) { acc += Math.hypot(Q[j][0] - Q[j - 1][0], Q[j][1] - Q[j - 1][1]); if (acc < 2.5) continue; acc = 0;
        const [x, z, hw] = Q[j]; if (hw <= 0) continue; const rr = keep(o.exclPush, x, z, hw + 0.8);
        if (rr < hw + 0.5) { const a = Q[j - 1], L = Math.hypot(x - a[0], z - a[1]) || 1, cx = -(z - a[1]) / L, cz = (x - a[0]) / L;
          for (const sg of [-1, 1]) keep(o.exclPush, x + cx * sg * hw, z + cz * sg * hw, 1.1); } } }
    return r;
  };

  /* ---- the slope below the road right of 4600 m (the user's choice of 23. 12. 2026, card kanaba-mesta, A: »zgladimo«). The road there lies ~30 m
     above the height model, so the shared blend from the road down to the model (js/world-caracoles.js caH: all of it within 42 m) fell at up
     to ~1.9 in 1: a dark, steep face. Here the ground is kept up to an even fill at FILL_K in 1 from the verge on, until it meets the model's own
     slope (~85 m out). Only beyond the barrier, only raised, never lowered; the verge's first metres as they were; faded in and out along the road
     (the houses and the side road past 4650 m untouched). An approximation: the real fill's shape is not in the sources (docs/proge/kanaba.md) ---- */
  const FILL = [4500, 4530, 4625, 4650], FILL_K = 0.95, FILL_OUT = 110;
  const fillRamp = (o) => (o < 5 ? 0.25 * o : o < 13 ? 1.25 + 0.25 * (o - 5) + (FILL_K - 0.25) * (o - 5) * (o - 5) / 16 : 2.25 + 4 * FILL_K + FILL_K * (o - 13));
  function fillFix(P) {
    const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const [i0, i1, i2, i3] = FILL.map((d) => T.idx(T.startS + d)), ds = T.ds; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = i0; i <= i3; i++) for (const o of [0, FILL_OUT]) { const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    const was = P.hfix;
    P.hfix = (x, z, h, dd) => { if (was) h = was(x, z, h, dd);
      if (x < x0 || x > x1 || z < z0 || z > z1 || dd <= 1) return h;
      let bd = 1e9, bi = -1, bo = 0, bh = 0;
      for (let i = i0; i <= i3; i++) { const dx = x - T.px[i], dz = z - T.pz[i], lat = dx * T.nx[i] + dz * T.nz[i]; if (lat <= 0) continue;
        const al = dx * T.tx[i] + dz * T.tz[i], ex = Math.max(0, Math.abs(al) - ds), d = Math.sqrt(lat * lat + ex * ex);
        if (d < bd) { bd = d; bi = i; bo = d - T.br[i]; bh = T.hy[i] + T.grade[i] * Math.max(-2 * ds, Math.min(2 * ds, al)); } }
      if (bi < 0 || bo <= 1 || bo > FILL_OUT) return h;
      const w = ss(i0, i1, bi) * ss(i3, i2, bi) * ss(1, 4, bo); if (w <= 0) return h;
      const tg = bh - 0.3 - fillRamp(bo); return tg > h ? h + (tg - h) * w : h; };
  }
  // Level plots of the houses: the ground itself is laid level under a house (whole cells of the height grid), so its walls stand on the ground
  // all round and no box of earth is needed under them. A house beside the road (under 12 m past the barrier line) stands at about the road's
  // level, dug into the slope behind it (an assumption: no open source gives the plots' heights). Up to 2.2 m past the barrier line nothing changes.
  function plotFix(P, blds) {
    const G = P.G, cell = API.VRC, M = new Map(); if (!G || !G.h) return;
    for (const b of blds || []) { if (b.kind === 1) continue;
      const nat = API.caGround(b.x, b.z), n = API.vrNear(b.x, b.z), r = n && n.i >= 0 ? T.hy[n.i] : 0; let y = nat;
      if (n && n.i >= 0 && n.dd < 12) y = r + Math.max(-2.5, Math.min(1.2, nat - r));
      const c = Math.cos(b.ang), s = Math.sin(b.ang), hl = b.L / 2 + 0.6, hw = b.W / 2 + 0.6, nu = Math.ceil(hl), nv = Math.ceil(hw);
      for (let a = -nu; a <= nu; a++) for (let d = -nv; d <= nv; d++) { const u = hl * a / nu, v = hw * d / nv, x = b.x + c * u - s * v, z = b.z + s * u + c * v, i = Math.floor((x - G.x0) / cell), j = Math.floor((z - G.z0) / cell);
        for (const [p, q] of [[i, j], [i + 1, j], [i, j + 1], [i + 1, j + 1]]) { if (p < 0 || q < 0 || p >= G.nx || q >= G.nz || API.vrStubAt(G.x0 + p * cell, G.z0 + q * cell, 6)) continue; const k = q * G.nx + p; if (!M.has(k)) M.set(k, new Map()); M.get(k).set(b, y); } } }
    const Y = new Map(), id = new Map(), S = [], par = [], up = (a) => { while (par[a] !== a) a = par[a]; return a; };   // neighbours on one level share a bench; where two benches meet, the lower one wins
    for (const e of M.values()) for (const [b, y] of e) if (!id.has(b)) { id.set(b, par.length); par.push(par.length); S.push([y, 1, y, y]); }
    for (const e of M.values()) { const L = [...e.keys()]; for (let q = 1; q < L.length; q++) { const a = up(id.get(L[0])), b = up(id.get(L[q])); if (a === b) continue; const A = S[a], B = S[b], lo = Math.min(A[2], B[2]), hi = Math.max(A[3], B[3]); if (hi - lo > 2.2) continue; par[b] = a; S[a] = [A[0] + B[0], A[1] + B[1], lo, hi]; } }
    for (const [k, e] of M) { let t = 1e9; for (const b of e.keys()) { const s = S[up(id.get(b))]; t = Math.min(t, s[0] / s[1]); } Y.set(k, t); }
    const was = P.hfix; P.hfix = (x, z, h, dd) => { if (was) h = was(x, z, h, dd); if (dd <= 2.2) return h;
      const gx = (x - G.x0) / cell, gz = (z - G.z0) / cell, i = Math.floor(gx + 1e-6), j = Math.floor(gz + 1e-6), u = gx - i, v = gz - j; let d = 0;
      for (const [p, q, w] of [[i, j, (1 - u) * (1 - v)], [i + 1, j, u * (1 - v)], [i, j + 1, (1 - u) * v], [i + 1, j + 1, u * v]]) { if (w < 1e-4) continue; const y = Y.get(q * G.nx + p); if (y !== undefined) d += w * (y - h); }
      return h + d * sst(2.2, 4.5, dd); };
    for (const k of Y.keys()) G.h[k] = NaN;   // (computed again, with the plots)
    LK.plots = Y.size;
  }
  /* ---- the cuts of the mountain road: where the hill rises beside it, the slope begins at a face of bare red-brown earth behind the drain, with grass hanging over its edge.
     (A sidelong road in deep earth has them; where and how tall is taken from this ground, an assumption: docs/proge/kanaba.md, »Videz«) ---- */
  let CUT = null;   // the top of the face over the road per side and sample, m (0: none)
  const noCut = (d, sd) => d < 40 || d > T.finishS - T.startS - 45 || (d > 2355 && d < 2505) || (sd > 0 && d > 4490 && d < 4660) || (d > 4675 && d < 4960) || (sd < 0 && d > 4300 && d < 4595);   // (4300-4410: between the two legs of the hairpin the ground stays as it was, the barrier there is measured on it; 4410-4595: the stone wall there stands on the ground as it was, a cut would lie over it)
  const cutEdge = (i, H) => Math.min(4.7, 1.95 + 0.72 * H + 0.75 * (vn(i * T.ds, 6, 7) - 0.5) + 0.45 * (vn(i * T.ds, 13, 8) - 0.5));   // (a bank of about 50 degrees, not a wall)
  const cutBare = (s, sd, H) => sst(0.36, 0.6, vn(s, 23, sd > 0 ? 17 : 18)) * sst(0.45, 0.85, H);   // (0-1: fresh earth; else the bank is overgrown again)
  function cutPlan(P) {
    const G = P.G, cell = API.VRC, N = T.N, ds = T.ds; CUT = null; if (!G || !G.h) return; const Q = { '-1': new Float32Array(N), 1: new Float32Array(N) };
    const pt = (i, sd, o) => { const b = (bar(i, sd) + o) * sd; return [T.px[i] + T.nx[i] * b, T.pz[i] + T.nz[i] * b]; };
    for (const sd of [-1, 1]) { const H = new Float32Array(N), g = (i, o) => { const p = pt(i, sd, o); return API.caGround(p[0], p[1]) - T.hy[i]; };
      for (let i = 0; i < N; i++) { if (noCut(i * ds - T.startS, sd)) continue; const r = g(i, 13); if (r < 1.5 || g(i, 5) < -0.6) continue; let ok = true;
        for (const o of [2, 5, 9]) { const p = pt(i, sd, o), n = API.vrNear(p[0], p[1]); if (n.i < 0 || Math.abs(n.i - i) > 4 || API.vrStubAt(p[0], p[1], 5) || BL.some((h) => Math.hypot(h.x - p[0], h.z - p[1]) < Math.max(h.L, h.W) / 2 + 4)) { ok = false; break; } }
        if (ok) H[i] = Math.min(2.2, Math.max(0.8, 0.55 * r)); }
      for (let i = 0; i < N; i++) { let m = 9; for (let k = -13; k <= 13; k++) { const j = i + k; m = Math.min(m, (j < 0 || j >= N ? 0 : H[j]) + Math.abs(k) * 0.17); } m *= (0.55 + 0.85 * vn(i * ds, 31, sd > 0 ? 5 : 6)) * (0.12 + 0.88 * sst(0.26, 0.5, vn(i * ds, 47, sd > 0 ? 13 : 14))); Q[sd][i] = m < 0.15 ? 0 : m; } }
    CUT = Q; const was = P.hfix;
    P.hfix = (x, z, h, dd) => { if (was) h = was(x, z, h, dd); if (dd <= 4 || dd >= 17) return h; const n = API.vrNear(x, z); if (n.i < 0) return h; const H = Q[n.lat >= 0 ? 1 : -1][n.i]; if (!H) return h;
      const y = T.hy[n.i] + H + 0.04 + Math.max(0, dd - cutEdge(n.i, H)) * 0.12; return y > h ? h + (y - h) * sst(4, 6.4, dd) * (1 - sst(12, 17, dd)) : h; };
    for (const sd of [-1, 1]) for (let i = 0; i < N; i++) if (Q[sd][i]) for (let o = 0; o <= 22; o += 2.5) { const p = pt(i, sd, o), a = Math.floor((p[0] - G.x0) / cell), b = Math.floor((p[1] - G.z0) / cell);
      for (const [u, v] of [[a, b], [a + 1, b], [a, b + 1], [a + 1, b + 1]]) if (u >= 0 && v >= 0 && u < G.nx && v < G.nz) G.h[v * G.nx + u] = NaN; }   // (computed again, with the cuts)
  }
  const inCut = (x, z) => { if (!CUT) return null; const n = near(x, z), H = n && CUT[n.sd][n.i]; return H ? { H, o: Math.abs(n.lat) - bar(n.i, n.sd), e: cutEdge(n.i, H), hy: T.hy[n.i] } : null; };
  LK.topAt = (x, z) => { const y = (API.vergeTop || API.caGround)(x, z), c = inCut(x, z); return !c || c.o < c.e || c.o > 12 ? y : Math.max(y, c.hy + c.H + 0.05 + (c.o - c.e) * 0.12); };   // (the ground with the cuts' tops)
  LK.onFace = (x, z) => { const c = inCut(x, z); return !!c && c.o > 1.4 && c.o < c.e + 0.1; };
  LK.faceEdge = (i, sd) => (CUT && CUT[sd][i] ? [cutEdge(i, CUT[sd][i]), CUT[sd][i]] : null);   // [m past the barrier line, m over the road]
  function mehka(N, m, x, z, k) {   // (a normal turned by the share k towards that of the ground about it, 4 m each way)
    const e = 4, gx = (API.caGround(x - e, z) - API.caGround(x + e, z)) / (2 * e), gz = (API.caGround(x, z - e) - API.caGround(x, z + e)) / (2 * e), l = Math.hypot(gx, 1, gz), a = N.getX(m) * (1 - k) + gx / l * k, b = N.getY(m) * (1 - k) + k / l, c = N.getZ(m) * (1 - k) + gz / l * k, L = Math.hypot(a, b, c) || 1;
    N.setXYZ(m, a / L, b / L, c / L); }
  function cutBuild(gm, root) {
    const top = API.vergeTop || API.caGround, W = 9; let len = 0;
    for (const sd of [-1, 1]) { const C = CUT[sd], runs = [];
      for (let i = 1; i < T.N - 1; i++) if (C[i] && !C[i - 1]) { let j = i; while (j < T.N - 1 && C[j]) j++; for (let a = i - 1; a < j; a += 120) runs.push([a, Math.min(j, a + 120)]); i = j; }
      for (const [a, b] of runs) { const n = b - a + 1, A = new Float32Array(n * W * 3), K = new Float32Array(n * W * 3), Q = new Float32Array(n * W * 3), U = new Float32Array(n * W * 2), ix = []; len += b - a;
        for (let q = 0; q < n; q++) { const i = a + q, H = C[i], s = i * T.ds, e = cutEdge(i, H), B = bar(i, sd), hy = T.hy[i], pt = (o) => [T.px[i] + T.nx[i] * sd * (B + o), T.pz[i] + T.nz[i] * sd * (B + o)];
          const sl = 0.42 * sst(0.52, 0.8, vn(s, 7, sd > 0 ? 15 : 16)), o0 = 1.6 - sl * 0.6 + 0.4 * (vn(s, 8, sd > 0 ? 19 : 20) - 0.5), ez = 1.1 + 0.78 * cutBare(s, sd, H) - 1.1 * sst(0.75, 0.2, H);   // (where earth has slid: the foot comes forward and swells; the grass climbs in tongues from the foot and hangs over the top, no even band)
          const p0 = pt(o0), f = top(p0[0], p0[1]) - hy, w = e - 1.62, pl = (o) => H + 0.05 + (o - e) * 0.12;
          [[o0, f - 0.08, ez - 0.35 - 0.95 * vn(s, 2.7, 32), 100], [1.62 + w * 0.32 - sl * 0.75 + (vn(s, 3, 9) - 0.5) * 0.42, f + (H - f) * (0.38 - sl * 0.2), ez - 0.55 * vn(s, 3.4, 33), 100.4 - sl], [1.62 + w * 0.68 + sl * 0.3 + (vn(s, 4, 10) - 0.5) * 0.36, f + (H - f) * 0.75, ez, 100.76], [e - 0.08, H - 0.08, ez - 1.15 * vn(s, 2.2, 31), 101], [e + 0.24, H + 0.05, 0.3 + 0.6 * vn(s, 3.8, 34), 99], [e + 1.1, pl(e + 1.1), 0.2, 99], [Math.max(6, e + 1.7), pl(Math.max(6, e + 1.7)), 0.15, 99], [9, pl(9), 0.15, 99], [12.5, 0, 0.15, 99]].forEach(([o, y, z, kx], k) => {
            const p = pt(o), t = top(p[0], p[1]) - hy, m = q * W + k; y = !H || k === 8 ? t - 0.08 : k ? Math.max(y, t + 0.03) : Math.min(y, t - 0.02);
            const c = API.plGCol(p[0], p[1]), d = 1 - 0.17 * sst(0.35, 0.8, API.vrLCf(p[0], p[1], 1) + API.vrLCf(p[0], p[1], 2));
            A[m * 3] = p[0]; A[m * 3 + 1] = hy + y; A[m * 3 + 2] = p[1]; Q[m * 3] = c[0] * d; Q[m * 3 + 1] = c[1] * d; Q[m * 3 + 2] = c[2] * d; K[m * 3] = kx; K[m * 3 + 1] = 99; K[m * 3 + 2] = z; U[m * 2] = s / 10; U[m * 2 + 1] = (o + y) / 10; }); }
        const v = (m) => [A[m * 3], A[m * 3 + 1], A[m * 3 + 2]], m0 = (n >> 1) * W + 5, [p, r, t] = [v(m0), v(m0 - W), v(m0 + 1)], up = (r[2] - p[2]) * (t[0] - p[0]) - (r[0] - p[0]) * (t[2] - p[2]) > 0;   // (which way round is up)
        for (let q = 0; q < n - 1; q++) for (let k = 0; k < W - 1; k++) { const m = q * W + k; if (up) ix.push(m + W, m, m + 1, m + W, m + 1, m + W + 1); else ix.push(m, m + W, m + 1, m + W, m + W + 1, m + 1); }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(A, 3)); g.setAttribute('color', new THREE.BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('kv', new THREE.BufferAttribute(K, 3)); g.setIndex(ix); g.computeVertexNormals();
        { const N = g.attributes.normal; for (let m = 0; m < N.count; m++) { const k = m % W; if (k > 4) mehka(N, m, A[m * 3], A[m * 3 + 2], [0.35, 0.6, 0.9, 1][k - 5]); } }   // (the shelf over the cut goes over into the slope without a crease of light)
        const o = new THREE.Mesh(g, gm); o.name = 'kanabaVkop'; o.receiveShadow = true; root.add(o); } }
    return len * T.ds;
  }
  const basePreF = LK.pre;
  /* ---- the houses by the road (within 45 m; the shared ones are plain boxes): plastered walls in bays with doors and windows, splashed with red earth at the foot, some of bare mud brick, under gable roofs
     of iron sheets. Size, floor and the wall a car meets are the shared house's (js/world-prelaz.js); bays, doors, splash and rust are an assumption ---- */
  const HP = [[0.88, 0.85, 0.77], [0.9, 0.9, 0.87], [0.85, 0.75, 0.58], [0.8, 0.64, 0.52], [0.7, 0.7, 0.68]], HD = [[0.3, 0.42, 0.56], [0.32, 0.43, 0.32], [0.46, 0.29, 0.19], [0.42, 0.42, 0.44]];
  function hiseTex() {   // 1024 x 512, four rows of 128 px, greys for the most part (y upwards): plaster 12 m wide; iron sheets 9.6 x 3 m; the same rusted; a door, three windows, mud brick
    const W = 1024, D = new Uint8Array(W * 512 * 4), L = []; let q = 7919; const R = () => (q = q * 48271 % 2147483647) / 2147483647; for (let k = 0; k < 4096; k++) L.push(R());
    const nz = (x, y, p, f) => { const a = x / W * p, c = y / 128 * f, i = Math.floor(a), j = Math.floor(c), u = a - i, v = c - j, g = (m, n) => L[(m % p + n * 131) & 4095]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
    const put = (x, y, r, g, b) => { const m = (y * W + x) * 4; D[m] = Math.min(255, r * 255); D[m + 1] = Math.min(255, g * 255); D[m + 2] = Math.min(255, b * 255); D[m + 3] = 255; };
    for (let y = 0; y < 128; y++) for (let x = 0; x < W; x++) {
      const a = nz(x, y, 40, 5), h = y / 128, run = nz(x, y, 170, 1.3), fine = nz(x, y, 340, 42);
      const off = sst(0.75, 0.8, nz(x, y, 22, 3.1) * 0.7 + nz(x, y, 90, 13) * 0.3 + 0.1 * (1 - h)), rim = off * (1 - off) * 4, c = (0.86 + 0.1 * a + 0.06 * fine - 0.17 * sst(0.5, 0.95, run) * h) * (1 - 0.3 * rim);   // (plaster: rain runs from the eaves, and where it has come off the brown wall under it)
      put(x, y, c * (1 - 0.18 * off), c * (0.99 - 0.33 * off), c * (0.97 - 0.45 * off));
      const k = Math.floor(x * 12 / W), i = x - k * W / 12, wv = Math.cos((x + 2) * 0.589049), nail = (y > 5 && y < 8) || (y > 62 && y < 65) ? (Math.floor(x * 0.09375 + 0.5) % 2 === 0 && wv > 0.45 ? 1 : 0) : 0;   // (iron sheets 0.8 m wide: waves 10 cm apart, the lap with its shadow, two rows of nails)
      const lap = i < 2.6 ? 0.5 : i < 5 ? 1.1 : y < 4 ? 0.55 : 1, soot = sst(0.42, 0.9, run) * (0.35 + 0.65 * (1 - h)), t = (0.72 + 0.28 * L[k * 7 + 3]) * (0.82 + 0.18 * wv) * lap * (0.9 + 0.1 * a) * (1 - 0.3 * soot) * (nail ? 0.5 : 1);
      const v = sst(0.5, 0.86, nz(x, y, 210, 1.6) * 0.62 + 0.3 * L[k * 5 + 11] + 0.14 * (1 - h)) * 0.75; put(x, y + 128, t * (1 - v * 0.2), t * (1 - v * 0.42), t * (1 - v * 0.56));   // (rust running down from the nails and the laps, more on some sheets)
      const u = sst(0.36, 0.7, nz(x, y, 96, 1.2) * 0.5 + nz(x, y, 24, 4) * 0.3 + 0.2 * L[k * 3 + 5] + 0.14 * (1 - h)); put(x, y + 256, t * (1 - u * 0.24), t * (1 - u * 0.54), t * (1 - u * 0.7)); }
    for (let y = 0; y < 128; y++) for (let x = 0; x < W / 2; x++) { const k = x >> 7, i = x & 127, e = Math.min(i, 127 - i), f = Math.min(y, 127 - y); let c = 1;
      if (k === 0) c = e < 7 || y > 121 ? 0.7 : (i - 7) % 19 < 2 ? 0.58 : 0.86 + 0.1 * L[(i - 7) / 19 | 0]; else if (k === 2) c = e < 8 || f < 8 ? 1 : Math.abs(i - 64) < 2 ? 0.4 : y % 13 < 3 ? 0.66 : 0.88;
      else if (!(e < 9 || f < 9 || Math.abs(i - 64) < 3 || (k === 1 ? Math.abs(y - 64) < 3 : i % 14 < 3))) { put(x, y + 384, 0.12 + y * 0.0008, 0.15 + y * 0.0009, 0.18 + y * 0.001); continue; }
      put(x, y + 384, c, c, c); }
    for (let y = 0; y < 128; y++) for (let x = W / 2; x < W; x++) { const r = y / 6.4 | 0, i = x + (r % 2) * 12, c = y % 6.4 < 1.2 || i % 24 < 2 ? 0.7 : 0.8 + 0.2 * L[((i / 24 | 0) * 37 + r * 11) & 4095]; put(x, y + 384, c, c * 0.98, c * 0.95); }
    const t = new THREE.DataTexture(D, W, 512, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  LK.hise = ({ out, root, CR }) => {
    const own = OWN; if (!T || !own.length) return;
    const tx = hiseTex(), CH = new API.Chunks(128, true), RO = LK.roofs || [[0.62, 0.63, 0.64], [0.56, 0.57, 0.58], [0.45, 0.27, 0.21]], E = [0.4, 0.235, 0.14], mul = (a, k) => a.map((v) => v * k), dirt = (a, k) => a.map((v, j) => v + (E[j] - v) * k), V = (r, t) => (r * 128 + 1.5 + t * 125) / 512, four = (c) => [c, c, c, c];
    for (const b of own) { let q = Math.abs(Math.round(b.x * 13.7 + b.z * 91.3)) % 2147483646 + 1; const R = () => (q = q * 48271 % 2147483647) / 2147483647; R(); R();
      const c = Math.cos(b.ang), s = Math.sin(b.ang), hl = b.L / 2, hw = b.W / 2, P = (u, v, y) => [b.x + c * u - s * v, y, b.z + s * u + c * v], G = (u, v) => API.caGround(b.x + c * u - s * v, b.z + s * u + c * v), far = (u, v) => { const n = API.vrNear(b.x + c * u - s * v, b.z + s * u + c * v); return n && n.i >= 0 ? n.dd : 99; };
      const Y = [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw], [0, 0]].map(([u, v]) => G(u, v)), lo = Math.min(...Y), big = b.kind === 2, H1 = big ? 6.2 : 3.2, F0 = Math.max(lo, Math.max(...Y) - H1 * 0.5) + 0.25, yt = F0 + H1, ys = F0 + 0.55, yb = lo - 0.4, g = CH.get(b.x, b.z), inn = P(0, 0, F0 + 1);
      const mud = !big && R() < 0.2, pl = mud ? [0.62, 0.43, 0.3] : mul(HP[Math.floor(R() * HP.length)], 0.96), dc = HD[Math.floor(R() * HD.length)], x9 = R() * 12, pt = [x9 / 12, V(0, 0.5)], fs = far(0, hw + 1) < far(0, -hw - 1) ? 1 : -1;   // (fs: the front is the long wall nearer to the road)
      const wall = (u0, v0, u1, v1, nu, nv, front) => { const l = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(l / 3)), du = (u1 - u0) / l, dv = (v1 - v0) / l, A = (m, y, f) => P(u0 + du * m + nu * (f || 0), v0 + dv * m + nv * (f || 0), y);
        for (let k = 0; k < n; k++) { const a = l * k / n, e = l * (k + 1) / n, m = (a + e) / 2, r = mud ? 3 : 0, x0 = mud ? 0.502 + k % 2 * 0.25 : (x9 + a) / 12, x1 = mud ? x0 + 0.246 : (x9 + e) / 12, go = G(u0 + du * m + nu * 0.8, v0 + dv * m + nv * 0.8), mid = k === n >> 1;
          g.quadO(A(a, yb), A(e, yb), A(e, ys), A(a, ys), pl, inn, [[x0, V(r, 0)], [x1, V(r, 0)], [x1, V(r, 0.2)], [x0, V(r, 0.2)]], [dirt(pl, 0.92), dirt(pl, 0.92), dirt(pl, 0.2), dirt(pl, 0.2)]);
          g.quadO(A(a, ys), A(e, ys), A(e, yt), A(a, yt), pl, inn, [[x0, V(r, 0.2)], [x1, V(r, 0.2)], [x1, V(r, 1)], [x0, V(r, 1)]], [dirt(pl, 0.2), dirt(pl, 0.2), mul(pl, 0.86), mul(pl, 0.86)]);
          const hole = (w, y, h, j, col) => g.quadO(A(m - w / 2, y, 0.03), A(m + w / 2, y, 0.03), A(m + w / 2, y + h, 0.03), A(m - w / 2, y + h, 0.03), col, inn, [[j / 8 + 0.002, V(3, 0)], [j / 8 + 0.123, V(3, 0)], [j / 8 + 0.123, V(3, 1)], [j / 8 + 0.002, V(3, 1)]], four(col));
          const j = R() < 0.3 ? 2 : R() < 0.5 ? 3 : 1, wc = j === 2 ? dc : [0.92, 0.91, 0.88], door = front === 2 && (n < 4 ? mid : k % 2 === 0) && go < F0 + 0.35;
          if (door) { hole(1.02, F0 + 0.02, 2.05, 0, dc); if (F0 - go > 0.3) { const y1 = F0 - 0.03, y0 = go - 0.3, sc = dirt(pl, 0.65), I = A(m, y0, 0.4), B = (i, f, y) => A(m + i * 0.8, y, f), box = (p1, p2, p3, p4) => g.quadO(p1, p2, p3, p4, sc, I, four(pt), four(sc));   // (a step of earth, where the floor lies higher)
            box(B(-1, 0, y1), B(1, 0, y1), B(1, 0.8, y1), B(-1, 0.8, y1)); box(B(-1, 0.8, y0), B(1, 0.8, y0), B(1, 0.8, y1), B(-1, 0.8, y1)); for (const i of [-1, 1]) box(B(i, 0, y0), B(i, 0.8, y0), B(i, 0.8, y1), B(i, 0, y1)); } }
          else if ((front === 2 || (front === 1 && k % 2 === 0) || (front === 0 && mid && R() < 0.45)) && go < F0 + 0.8) hole(1.05, F0 + 0.95, 0.95, j, wc);
          if (big && (front || mid)) hole(1.05, F0 + 4, 1.05, j, wc); } };
      wall(-hl, fs * hw, hl, fs * hw, 0, fs, 2); wall(-hl, -fs * hw, hl, -fs * hw, 0, -fs, 1); wall(-hl, -hw, -hl, hw, -1, 0, 0); wall(hl, -hw, hl, hw, 1, 0, 0);
      const rise = 0.24 * b.W, sl = rise / hw, ov = 0.45, ue = hl + 0.35, ye = yt - ov * sl, yr = yt + rise, nv = Math.ceil(Math.hypot(hw + ov, yr - ye) / 3), rr = R() < (mud ? 0.75 : 0.35) ? 2 : 1, rc = RO[Math.floor(R() * RO.length)], fc = mul(rc, 0.45), u4 = four(pt), I = P(0, 0, F0);
      for (const e of [-1, 1]) g.triO(P(e * hl, -hw, yt), P(e * hl, hw, yt), P(e * hl, 0, yr), mul(pl, 0.9), inn, mul(pl, 0.9), mul(pl, 0.8), pt, [pt[0] + b.W / 12, pt[1]], [pt[0] + b.W / 24, V(0, 1)]);
      for (const sd of [-1, 1]) { const Q = (u, t, up) => P(u, sd * (hw + ov) * (1 - t), ye + (yr - ye) * t + (up || 0.02));
        for (let k = 0; k < nv; k++) { const cc = mul(rc, 0.9 + R() * 0.18), x0 = R() * 3, x1 = x0 + ue * 2 / 9.6, c0 = mul(cc, 0.92); g.quadO(Q(-ue, k / nv), Q(ue, k / nv), Q(ue, (k + 1) / nv), Q(-ue, (k + 1) / nv), cc, I, [[x0, V(rr, 0)], [x1, V(rr, 0)], [x1, V(rr, 1)], [x0, V(rr, 1)]], [c0, c0, cc, cc]); }
        g.quadO(Q(-ue, 0, -0.14), Q(ue, 0, -0.14), P(ue, sd * (hw - 0.02), yt - 0.14), P(-ue, sd * (hw - 0.02), yt - 0.14), fc, P(0, 0, yr + 4), u4, four(mul(fc, 0.6)));   // (the eaves from below)
        g.quadO(Q(-ue, 0, -0.14), Q(ue, 0, -0.14), Q(ue, 0), Q(-ue, 0), fc, I, u4, four(fc)); for (const e of [-1, 1]) g.quadO(Q(e * ue, 0, -0.14), Q(e * ue, 1, -0.14), Q(e * ue, 1), Q(e * ue, 0), fc, I, u4, four(fc));
        g.quadO(Q(-ue, 0.93, 0.05), Q(ue, 0.93, 0.05), Q(ue, 1, 0.07), Q(-ue, 1, 0.07), mul(rc, 1.1), I, u4, four(mul(rc, 1.1))); }
      CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); }
    (out.ownTex || (out.ownTex = [])).push(tx); const gp = new THREE.Group(); gp.name = 'kanabaHise'; CH.addTo(gp, new THREE.MeshLambertMaterial({ map: tx, vertexColors: true, shadowSide: THREE.DoubleSide }), true, true); root.add(gp); if (out.kanabaTla) out.kanabaTla.houses = own.length;
  };
  LK.pre = function (o) { const r = basePreF ? basePreF.call(this, o) : undefined; if (T && o && o.P) { fillFix(o.P); const B = o.blds || []; BL = B.slice(); plotFix(o.P, BL); cutPlan(o.P);
    OWN = BL.filter((b) => { const n = API.vrNear(b.x, b.z); return b.kind !== 1 && n && n.i >= 0 && n.dd < 45; }); for (const b of OWN) B.splice(B.indexOf(b), 1); } return r; };   // (out of the list before the shared builder draws it: it builds only the others; else it stood over ours, its plain roof over the sheets)

  /* ---- the ways: laid after the road's own landmarks (out.kanabaRoadside: what was built, the tests) ---- */
  const baseX = LK.extra;
  LK.extra = function (o) { const r = baseX ? baseX.call(this, o) : undefined; if (!T || (!PATHS.length && !MCELLS.length && !CITY_AT) || !o || !o.scen) return r; PF = (o.out && o.out.propFloor) || null;
    const st = lay(o); if (o.out) o.out.kanabaRoadside = st; return r; };

  // the verge's own top at a point within the road's room (between the two samples about it)
  function verge(lat, s) { if (!PF) return 0; const f0 = s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f0))), f = f0 - i;
    return PF({ d: lat, i, s: -1 }, true) * (1 - f) + PF({ d: lat, i: i + 1, s: -1 }, true) * f; }
  // a way's height at a point (as js/world-gudauri-obcestje.js): on the ground one sees, a little over it; over the verge's ditch a little fill on
  // a culvert (at most 0.6 m, none where the ditch is deep); on the asphalt under the road's top (hid)
  function hAt(x, z, lift) {
    const g = caGround(x, z), v = vrNear(x, z); if (v.i < 0) return { y: g + lift, b: g, hid: false };
    const i = v.i, lat = v.lat, a = Math.abs(lat), sd = lat >= 0 ? 1 : -1, w = wAt(i), oE = bar(i, sd) + 1.9;
    if (a > oE) return { y: g + lift, b: g, hid: false };
    const s = i * T.ds + (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], ry = at(s, 0, 0)[1];
    if (a <= w - 0.3) return { y: ry - 0.06, b: ry, hid: true };
    if (a <= w) return { y: ry + 0.02, b: ry, hid: false };
    const top = Math.max(ry + verge(lat, s), g), E = at(s, sd * oE, 0), gE = Math.max(caGround(E[0], E[2]), ry + verge(sd * oE, s));
    const d = ry + (gE - ry) * (a - w) / (oE - w) - top, f = d <= 0 ? 0 : d <= 0.6 ? d : d * Math.max(0, Math.min(1, (1.2 - d) / 0.6));
    return { y: top + f + lift, b: top, hid: false };
  }

  // where the road has its rails (world-prelaz.js's own rule, as js/world-gudauri-obcestje.js has it): a junction there has no gap in them, so
  // its way starts past the road's room
  function railNeed(pulls) {
    const N = T.N, need = [new Uint8Array(N), new Uint8Array(N)];
    for (const c of T.corners || []) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) need[sd][k] = 1; }
    for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const b = side > 0 ? T.br[i] : T.bl[i];
      for (const d of [4, 8, 13, 19, 26]) { const o = side * (b + d);
        if (API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
    const iS0 = T.idx(T.startS + 30), iS1 = T.idx(T.finishS - 30), byPull = (i) => { for (const p of pulls) if (Math.hypot(T.px[i] - p.x, T.pz[i] - p.z) < p.r + 6) return true; return false; };
    for (const side of [-1, 1]) { const nd = need[side > 0 ? 1 : 0];
      for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || byPull(i)) nd[i] = 0;
      for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
      for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; } }
    return need;
  }

  /* the ways as one mesh in the ground's own material: its shader lays earth where kv.z is high and grass where it is low, with a ragged edge between (before: flat orange cells with straight
     edges, a shade by every fourth row). Worn wheel lines and a grassier middle on the roads, one trodden line on the paths. One draw call for all */
  function potiMesh(root, mat, C, st) {
    if (!C.length || !mat) return; const id = new Map(), A = [], K = [], V = [], U = [], N = [], ix = [];
    const v = (q) => { const key = q[5]; let i = id.get(key); if (i !== undefined) return i; i = A.length / 3; id.set(key, i); const x = q[0], z = q[2], e = 1.5, c = API.plGCol(x, z), gx = (hAt(x - e, z, 0).y - hAt(x + e, z, 0).y) / (2 * e), gz = (hAt(x, z - e, 0).y - hAt(x, z + e, 0).y) / (2 * e), l = Math.hypot(gx, 1, gz);
      A.push(x, q[1], z); K.push(c[0], c[1], c[2]); V.push(0, q[1], q[6]); U.push(x / 10, -z / 10); N.push(gx / l, 1 / l, gz / l); return i; };
    for (const c of C) { const [a, b, d, e] = c.map(v), up = (c[1][2] - c[0][2]) * (c[2][0] - c[0][0]) - (c[1][0] - c[0][0]) * (c[2][2] - c[0][2]) > 0; if (up) ix.push(a, b, d, a, d, e); else ix.push(a, d, b, a, e, d); }
    const g = new THREE.BufferGeometry(), F = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); F('position', A, 3); F('normal', N, 3); F('color', K, 3); F('uv', U, 2); F('kv', V, 3); F('steep', new Array(A.length / 3).fill(0), 1); g.setIndex(ix);
    const m = new THREE.Mesh(g, mat); m.name = 'kanabaPoti'; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); st.verts += A.length / 3;
  }
  function lay({ scen, P, root, tMat }) {
    const CE = [];   // (the ways' cells)
    const st = { ways: 0, ids: [], per: [], ribbon: 0, cells: 0, skirts: 0, cut: [], joined: [], pads: 0, bldCells: 0, verts: 0, marshCells: 0, pools: 0, tufts: 0, city: 0, cityAt: null };
    let v0 = 0; for (const g of scen.map.values()) v0 += g.P.length / 3;
    const pads = (P && P.pads) || [], need = railNeed(pads);
    const inPad = (x, z) => { for (const p of pads) if (Math.hypot(x - p.x, z - p.z) < p.r - 0.5) return true; return false; };
    const wall = (A, B, C, D, col, ins) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadO(A, B, C, D, col, ins);
    const inRoom = (x, z) => { const n = near(x, z); return !!n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.95; };
    const railed = (rows) => { let lo = 1e9, hi = -1, sd = 0;
      for (const row of rows) { let any = false; for (const v of row) { const n = near(v[0], v[2]); if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.95) { any = true; lo = Math.min(lo, n.i); hi = Math.max(hi, n.i); sd = n.sd; } } if (!any) break; }
      if (hi < 0) return false; const nd = need[sd > 0 ? 1 : 0]; for (let i = Math.max(0, lo - 1); i <= Math.min(T.N - 1, hi + 1); i++) if (nd[i]) return true; return false; };

    // a ribbon of cells across (4 on a road, 2 on a path), each corner on the ground one sees; where an edge stands over the ground (the culvert's
    // fill, the ground's folds) a bank of earth down to it; the colour wanders a little along (wheel ruts, puddles dried, fresh murram)
    PATHS.forEach((pa, k) => {
      const M = TO_ROAD.has(pa.id) ? 10 : pa.W >= 3 ? 4 : 2, lift = 0.06 + 0.006 * (k % 4), Q = pa.P;
      let rows = Q.map((p, j) => { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(Q.length - 1, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, cx = -(b[1] - a[1]) / L, cz = (b[0] - a[0]) / L, R = [];
        for (let m = 0; m <= M; m++) { const o = -p[2] + 2 * p[2] * m / M, x = p[0] + cx * o, z = p[1] + cz * o, h = hAt(x, z, lift), f = Math.abs(2 * m / M - 1); R.push([x, h.y, z, h.b, h.hid, k + ',' + j + ',' + m, f > 0.95 ? 0.12 : M === 2 ? 1 : f < 0.1 && pa.kind < 2 ? 0.62 : f > 0.75 ? 0.8 : 1.1]); } return R; });
      if (TO_ROAD.has(pa.id)) st.joined.push(pa.id);
      else if (railed(rows)) { st.cut.push(pa.id); let j = 0; while (j < rows.length && rows[j].some((v) => inRoom(v[0], v[2]))) j++; rows = rows.slice(j); }
      if (rows.length < 2) return;
      st.ways++; st.ids.push(pa.id); const c0n = st.cells;
      for (let j = 0; j + 1 < rows.length; j++) { const A = rows[j], B = rows[j + 1];
        st.ribbon += Math.hypot(B[M >> 1][0] - A[M >> 1][0], B[M >> 1][2] - A[M >> 1][2]);
        for (let m = 0; m < M; m++) { const a = A[m], b = A[m + 1], c = B[m + 1], d = B[m]; if (a[4] && b[4] && c[4] && d[4]) continue;
          if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.02 && Math.hypot(c[0] - d[0], c[2] - d[2]) < 0.02) continue;
          const cxm = (a[0] + c[0]) / 2, czm = (a[2] + c[2]) / 2;
          if (inPad(cxm, czm)) { st.pads++; continue; }
          if (inHouse(cxm, czm, 0.3)) { st.bldCells++; continue; }
          CE.push([a, b, c, d]); st.cells++; }
        for (const m of [0, M]) { const a = A[m], d = B[m]; if (a[4] || d[4] || Math.max(a[1] - a[3], d[1] - d[3]) <= 0.085) continue;
          if (inPad((a[0] + d[0]) / 2, (a[2] + d[2]) / 2) || inHouse((a[0] + d[0]) / 2, (a[2] + d[2]) / 2, 0.3)) continue;
          const c = A[M >> 1]; wall([a[0], a[3] - 0.1, a[2]], [d[0], d[3] - 0.1, d[2]], [d[0], d[1], d[2]], [a[0], a[1], a[2]], SKIRT, [c[0], c[1] - 0.3, c[2]]); st.skirts++; } }
      st.per.push([pa.id, st.cells - c0n, Math.round(pa.len)]);
    });
    layMarsh(scen, st);
    // the place's board: the post, the frame and the white board across the road (as js/world-gudauri-obcestje.js)
    if (CITY_AT && !inPad(CITY_AT.x, CITY_AT.z)) { const p = CITY_AT, g = scen.get(p.x, p.z), y = caGround(p.x, p.z), hs = Math.atan2(T.tz[p.i], T.tx[p.i]);
      const tx = T.tx[p.i], tz = T.tz[p.i], bx = p.x - tx * 0.07, bz = p.z - tz * 0.07;   // (the board on the post's face towards the one driving in)
      box(g, p.x, y - 0.3, p.z, 0.08, 2.76, 0.08, hs, STEEL);
      box(g, bx, y + 1.7, bz, 0.03, 0.78, 1.88, hs, FRAME, FRAME); box(g, bx, y + 1.74, bz, 0.05, 0.7, 1.8, hs, WHITE, WHITE);
      // the name: read from the left by the one driving in (right of the way driven: (-tz, tx)), centred on the board
      { const rx = -tz, rz = tx, W = (NAME.length * 6 - 1) * PX, yT = y + 2.09 + 3.5 * PX; let n = 0;
        for (let k = 0; k < NAME.length; k++) { const G = GLYPH[NAME[k]];
          for (let r = 0; r < 7; r++) for (let c = 0; c < 5;) { if (G[r][c] !== '1') { c++; continue; } let e = c; while (e < 5 && G[r][e] === '1') e++;
            const u = -W / 2 + (k * 6 + (c + e) / 2) * PX;
            box(g, bx - tx * 0.03 + rx * u, yT - (r + 1) * PX, bz - tz * 0.03 + rz * u, 0.012, PX, (e - c) * PX, hs, INK, INK); n++; c = e; } }
        st.cityName = NAME; st.cityBoxes = n; }
      st.city = 1; st.cityAt = { d: p.d, side: p.sd, moved: p.moved, x: +p.x.toFixed(1), z: +p.z.toFixed(1) }; }
    st.ribbon = Math.round(st.ribbon);
    for (const g of scen.map.values()) st.verts += g.P.length / 3; st.verts -= v0; potiMesh(root, tMat, CE, st);
    return st;
  }
  /* ---- »Videz 25. 12. 2026«: the verge, the drain, the cut faces and the near ground in the colours of the place (docs/proge/kanaba.md)
     One own seamless texture (r = grass, g = earth, b = patches) on two materials of the shared builder: the verge's (gMat) and the ground's (tMat).
     The attribute kv says what lies where: metres from the asphalt edge, metres past the barrier line, share of bare earth (2 = a cut face). ---- */
  LK.shoulder = [0.42, 0.29, 0.205];   // (the mouths of the side roads: the earth of the verge beside them, not a paler, redder wedge)
  LK.satNear = 0.22; LK.satL = 0.42; LK.verge = [0.3, 0.39, 0.17, 0.4]; LK.bank = [0.36, 0.35, 0.17];
  LK.rock = [0.33, 0.33, 0.18]; LK.rockWarm = [0.42, 0.34, 0.2]; LK.lichen = [0.27, 0.32, 0.15];   // (the steep faces: WorldCover shows no bare rock beside the road, they are overgrown; the bare earth of the cuttings comes from tla)
  // WorldCover's built-up class also covers the bare road itself (inside the hairpin there is no house at all): it counts only near a house.
  let BL = [], OWN = [];
  const lived = (x, z) => { let k = 0; for (const b of BL) { const d = Math.abs(b.x - x) + Math.abs(b.z - z); if (d < 56) k = Math.max(k, sst(34, 20, Math.hypot(b.x - x, b.z - z))); } return k; };
  LK.shoulderAt = () => 0;   // (no strip of the shared builder beside the asphalt: half a metre wide, one plain brown with straight edges and square ends. The verge's own earth, vergeMat, lies there, ragged and broken by grass)
  LK.lcAt = (x, z) => { const c = API.vrLC(x, z); return c === 3 && lived(x, z) < 0.5 ? 0 : c; };
  const baseC = LK.gcol; LK.gcol = (x, z, A, C, dd) => { if (baseC) baseC(x, z, A, C, dd); const k3 = API.vrLCf(x, z, 3), lv = k3 > 0 ? lived(x, z) : 0, q = k3 * (1 - lv), k = k3 * 0.7 * lv; if (q > 0) { C[0] += (0.33 - C[0]) * q; C[1] += (0.42 - C[1]) * q; C[2] += (0.19 - C[2]) * q; } if (k > 0) { C[0] += (0.36 - C[0]) * k; C[1] += (0.35 - C[1]) * k; C[2] += (0.2 - C[2]) * k; } };   // (the settlements' ground: trodden earth and grass, no grey paving)
  const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const h1 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const vn = (x, c, k) => { const f = x / c + k * 91.3, i = Math.floor(f), u = f - i, w = u * u * (3 - 2 * u); return h1(i) * (1 - w) + h1(i + 1) * w; };   // (smooth noise along the road, 0..1)

  function tlaTex() {
    const S = 512, M = S - 1, R = API.rng(7126), G = new Float32Array(S * S), E = new Float32Array(S * S), B = new Float32Array(S * S);
    const add = (dst, n, k) => { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = R() - 0.5; const c = n / S;
      for (let y = 0; y < S; y++) { const fy = y * c, j = Math.floor(fy), j1 = (j + 1) % n; let v = fy - j; v = v * v * (3 - 2 * v);
        for (let x = 0; x < S; x++) { const fx = x * c, i = Math.floor(fx), i1 = (i + 1) % n; let u = fx - i; u = u * u * (3 - 2 * u);
          const a = g[j * n + i] * (1 - u) + g[j * n + i1] * u, b = g[j1 * n + i] * (1 - u) + g[j1 * n + i1] * u; dst[y * S + x] += (a * (1 - v) + b * v) * k; } } };
    const SX = 0.864, SY = -0.504;   // (towards the sun, look.sunOff, on this canvas: the ground's u is x and its v is -z, so the light on every clod and blade can lie in the texture itself and costs nothing)
    const relief = (A, w, k) => { const H = A.slice(), dx = Math.round(SX * w), dy = Math.round(SY * w); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) A[y * S + x] += k * (H[((y - dy) & M) * S + ((x - dx) & M)] - H[((y + dy) & M) * S + ((x + dx) & M)]); };
    G.fill(0.3); add(G, 32, 0.2); add(G, 128, 0.16);
    E.fill(0.5); add(E, 16, 0.2); add(E, 64, 0.22); add(E, 256, 0.24);
    B.fill(0.5); add(B, 4, 0.34); add(B, 8, 0.36); add(B, 16, 0.3); add(B, 32, 0.24); add(B, 64, 0.18); add(B, 128, 0.14);
    for (let q = 0; q < 15000; q++) {   // (blades: dark at the root, lighter to the tip)
      const a = R() * Math.PI * 2, L = 7 + R() * 15, dx = Math.cos(a), dy = Math.sin(a), b0 = 0.12 + R() * 0.3, b1 = b0 + 0.2 + R() * 0.38; let x = R() * S, y = R() * S;
      const bend = (R() - 0.5) * 0.06; let ux = dx, uy = dy;
      for (let i = 0; i < L; i++) { const k = i / L, p = (Math.floor(y) & M) * S + (Math.floor(x) & M); G[p] = G[p] * 0.2 + (b0 + (b1 - b0) * k) * 0.8; const nx = ux - uy * bend; uy += ux * bend; ux = nx; x += ux; y += uy; } }
    for (let q = 0; q < 460; q++) {   // (tufts: bold blades from one foot, so the cover reads as rough grass and not as a lawn)
      const X = R() * S, Y = R() * S, m = 6 + Math.floor(R() * 5), top = 0.5 + R() * 0.45;
      for (let j = 0; j < m; j++) { const a = (j + R() * 0.8) / m * Math.PI * 2, L = 12 + R() * 20, dx = Math.cos(a), dy = Math.sin(a), bn = (R() - 0.5) * 0.05; let ux = dx, uy = dy, x = X, y = Y;
        for (let i = 0; i < L; i++) { const k = i / L, v = 0.06 + (top - 0.06) * Math.pow(k, 0.8), n = k < 0.6 ? 2 : 1; for (let e = 0; e < n; e++) { const p = (Math.floor(y + ux * e) & M) * S + (Math.floor(x - uy * e) & M); G[p] = e ? v * 0.7 : v; } const nx = ux - uy * bn; uy += ux * bn; ux = nx; x += ux; y += uy; } } }
    for (let q = 0; q < 2100; q++) {   // (stones and clods in the earth: lit from the sun's side, their shadow on the other)
      const r = q < 150 ? 4.5 + R() * 4.5 : 1 + R() * R() * 4.2, cx = R() * S, cy = R() * S, b = 0.5 + R() * 0.3, n = Math.ceil(r * 1.6 + 1), sq = 0.75 + R() * 0.5;
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot(i * sq, j / sq) / r, sh = Math.hypot(i + SX * r * 0.55, j + SY * r * 0.55) / r; if (d > 1 && sh > 1.05) continue; const p = ((Math.floor(cy) + j) & M) * S + ((Math.floor(cx) + i) & M);
        E[p] = d > 1 ? E[p] * 0.66 : b + 0.24 * (i * SX + j * SY) / r - 0.1 * d * d; } }
    relief(E, 2, 0.55); relief(G, 1, 0.28);
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const c2 = cv.getContext('2d'), im = c2.createImageData(S, S), d = im.data;
    for (let i = 0; i < S * S; i++) { d[i * 4] = 255 * Math.min(1, Math.max(0, G[i])); d[i * 4 + 1] = 235 * Math.min(1, Math.max(0, E[i])); d[i * 4 + 2] = 255 * Math.min(1, Math.max(0, B[i])); d[i * 4 + 3] = 255; }
    c2.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = API.LOD.tier < 2 ? 1 : 2; return t;
  }

  /* the rain's share, 0-1 (js/render.js takes the clouds' shadows off as it comes): wet red earth is darker and deeper in colour, water stands in the worn strip */
  let ZW = null; const ZIMA = { get value() { return ZW && ZW.seasonKey === 'winter' ? 1 : 0; } };   // (1 in winter: snow on the steep banks too, js/render.js paints only what lies flat)
  let WC = null; const WET = { get value() { return WC && WC.k0 ? Math.min(1, Math.max(0, 1 - WC.K.value / WC.k0)) : 0; } };
  const TLA_F = 'varying vec3 vKv;\nuniform float kWet, kZima;\n' +
    'vec3 kSoil( vec4 a, vec4 b ) { vec3 c = mix( vec3( 0.32, 0.2, 0.135 ), vec3( 0.48, 0.33, 0.235 ), clamp( b.b * 1.6 - 0.3, 0.0, 1.0 ) ); c = mix( c, vec3( 0.43, 0.375, 0.32 ), smoothstep( 0.6, 0.74, a.g ) * 0.6 ); return c * ( 0.42 + 1.16 * a.g ) * ( 0.76 + 0.48 * b.g ) * mix( vec3( 1.0 ), vec3( 0.72, 0.6, 0.53 ), kWet ); }\n' +   // (stones greyer than the earth; larger clods and darker, damper places from the wide read)
    'vec3 kGrass( vec3 c, vec4 a, vec4 b ) { vec3 g = c * ( 0.42 + 1.2 * a.r ) * ( 0.8 + 0.4 * b.b ); return mix( g, g.g * vec3( 1.15, 1.0, 0.56 ), 0.12 + smoothstep( 0.5, 0.75, b.b ) * 0.42 ); }\n' +
    'vec3 kClump( vec3 g, float c, float far ) { float t = smoothstep( 0.3, 0.8, c ); return g * mix( vec3( 1.06, 1.03, 0.98 ), vec3( 0.78, 0.85, 0.79 ), t * far ); }\n';   // (short trodden grass, paler; taller dark clumps in it)
  const TLA_V = (v) => v.replace('#include <common>', '#include <common>\nattribute vec3 kv;\nvarying vec3 vKv;').replace('void main() {', 'void main() {\n\tvKv = kv;');
  /* the lower tiers (NIZKA and SREDNJA; docs/proge/kanaba.md, »NIZKA«): the same colours from two reads of the texture instead of five (the verge) and up to eight (the ground), no rills */
  const LOW = 'vec4 ka = texture2D( map, vUv * 2.0 ), kb = texture2D( map, vUv * 0.262 + vec2( 0.37, 0.11 ) ); float kn = ( ka.b + kb.b * 1.4 - 1.2 ) * 0.7, kw = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) );\n';
  function vergeLow(m, t) {
    m.map = t; m.customProgramCacheKey = () => 'kanabaVergeN';
    m.onBeforeCompile = (sh) => { sh.uniforms.kWet = WET; sh.uniforms.kZima = ZIMA; sh.vertexShader = TLA_V(sh.vertexShader);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + TLA_F).replace('#include <map_fragment>', '')
        .replace('#include <color_fragment>', LOW + [
          'float kf = step( 99.5, vKv.x ), kh = clamp( vKv.x - 100.0, 0.0, 1.0 ), ke = 1.0 - smoothstep( -0.28, 0.28, vKv.x - 0.8 - vKv.z * 1.5 - kn * 2.2 );',
          'ke = max( ke, 0.85 * smoothstep( 0.14, 0.42, kn + vKv.z * 0.5 - 0.2 ) * ( 1.0 - kf ) );',
          'ke = max( ke, ( 1.0 - smoothstep( -0.25, 0.25, abs( vKv.y - 0.5 ) - 0.45 - kn * 0.9 ) ) * smoothstep( 0.0, 0.25, kb.b - 0.5 + vKv.z * 0.35 ) );',
          'ke = max( ke, smoothstep( -0.2, 0.2, vKv.z - 1.3 + kn * 1.7 ) );',
          'vec3 kd = kSoil( ka, kb ) * mix( 1.0, mix( 0.95, 1.42, smoothstep( 0.0, 0.45, kh + kn * 0.4 ) ) * ( 1.0 - 0.36 * smoothstep( 0.84, 1.0, kh + kn * 0.3 ) ), kf );',
          'diffuseColor.rgb *= mix( mix( kClump( kGrass( vColor.rgb, ka, kb ), kb.b, smoothstep( 0.6, 2.4, vKv.x ) ), kd, ke ), vColor.rgb * 0.92, kw );',
          'if ( kZima > 0.5 ) { float ks = smoothstep( -0.3, 0.25, kn + 0.2 - 0.34 * kf * smoothstep( 0.05, 0.4, kh ) * ( 1.0 - smoothstep( 0.8, 1.0, kh ) ) ) * ( 1.0 - kw ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.83, 0.87, 0.92 ) * ( 0.86 + 0.2 * ka.b ), ks ); }'].join('\n')); };
    m.needsUpdate = true;
  }
  /* ---- fields on the slopes and the view into the valley (docs/proge/kanaba.md, »Krog 4«) ----
     Where ESA WorldCover 2021 has cropland within 450 m of the road, the ground's own shader draws the hill terraces of Kigezi: a bank under grass at every step of
     the height and between the banks plots in the colours of the crops. No meshes and no texture reads; the attribute kv carries the share of cropland and the height. */
  const FLD = { x0: -3240, z0: -1860, cell: 20, nx: 200, rows: [[5,30,1,45,2],[6,28,4,43,6],[7,29,3,43,6],[8,42,7],[9,41,7],[12,42,6],[13,42,11],[14,43,10,54,1],[15,44,6,52,5,59,1],[16,17,2,45,16,62,1,66,2,72,2],[17,16,3,49,7,57,4,66,2,73,3],[18,17,2,49,1,52,5,58,3,67,2,73,6],[19,52,10,68,1,75,5],[20,53,6,60,2,67,2,76,6],[21,54,9,68,1,78,4],[22,55,7,68,4,77,5],[23,36,2,54,9,64,1,68,7,78,4],[24,37,1,56,7,69,1,71,3,78,4],[25,56,7,77,5],[26,57,6,76,6],[27,60,4,78,5],[28,60,4,78,4],[29,39,1,62,2,80,3],[30,82,2],[33,10,2,18,1,81,1],[34,9,4,14,1,17,2,77,3,81,2],[35,14,5,77,7],[36,13,5,45,1,79,5],[37,11,5,34,2,44,1,78,6],[38,11,8,76,7],[39,11,8,76,6],[40,9,10,76,7],[41,8,9,48,1,77,6],[42,8,10,45,2,48,1,78,5],[43,9,9,39,3,46,2,80,3],[44,9,2,13,5,39,10,81,2],[45,10,8,38,12,82,1],[46,3,1,13,5,39,10,78,3],[47,14,3,38,1,40,2,43,5,77,5],[48,14,2,38,2,44,3,76,5],[49,15,3,37,3,76,5],[50,12,1,15,3,26,1,38,2,44,3,56,1,77,1,81,3],[51,11,4,16,1,26,2,33,2,38,2,43,4,52,1,78,1,82,2],[52,14,3,26,2,33,2,38,2,43,4,83,1],[53,32,3,37,3,42,4,83,2],[54,30,1,32,3,37,1,41,6,53,3,57,2,83,3],[55,16,1,30,1,44,6,53,6,84,1],[56,16,1,38,1,46,5,52,1,54,2],[57,14,3,48,4,54,1],[58,45,2,49,3],[59,14,2,44,3,50,1,85,2],[60,13,4,43,4,70,1,72,3,85,2],[61,13,3,43,4,48,3,63,4,69,2,72,1,85,2],[62,43,8,64,4],[63,43,7,65,3],[64,45,1,61,1,66,2],[65,61,1],[66,56,1],[67,28,2,56,1],[68,53,2,76,1],[73,89,1,91,1]] };
  const fldSet = new Set(); for (const [j, ...r] of FLD.rows) for (let q = 0; q < r.length; q += 2) for (let i = r[q]; i < r[q] + r[q + 1]; i++) fldSet.add(j * FLD.nx + i);
  const fld = (x, z) => { const a = (x - FLD.x0) / FLD.cell - 0.5, b = (z - FLD.z0) / FLD.cell - 0.5, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, c = (m, n) => (fldSet.has(n * FLD.nx + m) ? 1 : 0);
    return i < 0 || i >= FLD.nx - 1 ? 0 : (c(i, j) * (1 - u) + c(i + 1, j) * u) * (1 - v) + (c(i, j + 1) * (1 - u) + c(i + 1, j + 1) * u) * v; };
  const NJIVE = 'if ( vKv.x > 0.05 ) { float nw = smoothstep( 0.3, 0.46, vKv.x + ( kb.b - 0.5 ) * 0.4 ), nh = vKv.y / 2.4 + kb.b * 0.32, ni = floor( nh ), nf = nh - ni;\n' +
    'float nr = fract( sin( ni * 12.99 + floor( ( vUv.x * 0.83 + vUv.y * 0.56 ) / 2.6 + fract( ni * 0.37 ) * 5.0 ) * 78.23 ) * 437.5 );\n' +
    'vec3 nc = nr < 0.2 ? vec3( 0.4, 0.31, 0.2 ) : nr < 0.42 ? vec3( 0.39, 0.46, 0.22 ) : nr < 0.64 ? vec3( 0.27, 0.39, 0.18 ) : nr < 0.76 ? vec3( 0.54, 0.53, 0.28 ) : nr < 0.86 ? vec3( 0.5, 0.41, 0.26 ) : vec3( 0.34, 0.46, 0.2 );\n' +
    'kq = mix( kq, mix( kq * vec3( 0.62, 0.72, 0.6 ), mix( nc * ( 0.6 + 0.8 * ka.g ), kq, 0.42 ), smoothstep( 0.14, 0.24, nf ) * ( 1.0 - smoothstep( 0.95, 1.0, nf ) ) ), nw ); }\n';
  function groundLow(m, t) {   // (every tier: the ground beyond the verge from two reads; own whole: the shared ground's grit, relief and glints are not worked out only to be painted over; its snow and the merged scenery, steep 2, keep the vertices' colour)
    m.map = t; m.customProgramCacheKey = () => 'kanabaTlaN';
    m.onBeforeCompile = (sh) => { sh.uniforms.kWet = WET; sh.uniforms.kZima = ZIMA; sh.vertexShader = TLA_V(sh.vertexShader).replace('attribute vec3 kv;', 'attribute vec3 kv;\nattribute float steep;\nvarying float vSteep;').replace('vKv = kv;', 'vKv = kv; vSteep = steep;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSteep;\n' + TLA_F).replace('#include <map_fragment>', '')
        .replace('#include <color_fragment>', LOW + 'vec3 kq = kClump( kGrass( vColor.rgb, ka, kb ), kb.b, 1.0 );\n' + NJIVE + 'diffuseColor.rgb *= mix( mix( kq, kSoil( ka, kb ), smoothstep( -0.12, 0.12, vKv.z - 0.5 + kn * 0.9 ) ), vColor.rgb * ' + API.pkGMean.toFixed(3) + ', max( kw, step( 1.5, vSteep ) ) );\nif ( kZima > 0.5 ) { float ks = smoothstep( -0.3, 0.25, kn + 0.22 ) * ( 1.0 - max( kw, step( 1.5, vSteep ) ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.83, 0.87, 0.92 ) * ( 0.86 + 0.2 * ka.b ), ks ); }'); };
    m.needsUpdate = true;
  }
  function vergeMat(m, t) {
    m.map = t; m.customProgramCacheKey = () => 'kanabaVerge';
    m.onBeforeCompile = (sh) => { sh.uniforms.kWet = WET; sh.uniforms.kZima = ZIMA; sh.vertexShader = TLA_V(sh.vertexShader);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + TLA_F).replace('#include <map_fragment>', '')
        .replace('#include <color_fragment>', [
          'vec4 ka = texture2D( map, vUv * 2.0 ), kb = texture2D( map, vUv * 0.262 + vec2( 0.37, 0.11 ) ); float kn = ( ka.b + kb.b * 1.4 - 1.2 ) * 0.7;',
          'float kf = step( 99.5, vKv.x ), kh = clamp( vKv.x - 100.0, 0.0, 1.0 ), ke = 1.0 - smoothstep( -0.28, 0.28, vKv.x - 0.8 - vKv.z * 1.5 - kn * 2.2 );',             // worn earth beside the asphalt
          'ke = max( ke, 0.85 * smoothstep( 0.14, 0.42, kn + vKv.z * 0.5 - 0.2 ) * ( 1.0 - kf ) );',                              // bare patches
          'ke = max( ke, ( 1.0 - smoothstep( -0.25, 0.25, abs( vKv.y - 0.5 ) - 0.45 - kn * 0.9 ) ) * smoothstep( 0.0, 0.25, kb.b - 0.5 + vKv.z * 0.35 ) );',   // the earth drain behind the barrier line, overgrown in places
          'ke = max( ke, smoothstep( -0.2, 0.2, vKv.z - 1.3 + kn * 1.7 ) );',                             // the face of a cut
          'vec3 kd = kSoil( ka, kb ); if ( kf > 0.5 ) { float kr = 0.5 + 0.32 * sin( vUv.x * 41.0 + kb.b * 9.0 ) + 0.18 * sin( vUv.x * 97.0 + ka.b * 7.0 ); kd *= mix( 0.95, 1.42, smoothstep( 0.0, 0.45, kh + kn * 0.4 ) ) * ( 1.0 - 0.36 * smoothstep( 0.84, 1.0, kh + kn * 0.3 ) ) * ( 0.78 + 0.44 * kr ); }',   // (dug earth: the slid foot dull, the subsoil light with rain rills down it, the topsoil under the turf dark)
          'float kw = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) );',                // (snow keeps its colour)
          'diffuseColor.rgb *= mix( mix( kClump( kGrass( vColor.rgb, ka, kb ), clamp( ka.b * 0.4 + kb.b * 0.6, 0.0, 1.0 ), smoothstep( 0.6, 2.4, vKv.x ) ), kd, ke ), vColor.rgb * 0.92, kw );',
          'if ( kZima > 0.5 ) { float ks = smoothstep( -0.3, 0.25, kn + 0.2 - 0.34 * kf * smoothstep( 0.05, 0.4, kh ) * ( 1.0 - smoothstep( 0.8, 1.0, kh ) ) ) * ( 1.0 - kw ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.83, 0.87, 0.92 ) * ( 0.86 + 0.2 * ka.b ), ks ); }'].join('\n')); };
    m.needsUpdate = true;
  }
  /* the stone wall under the hairpin (the shared builder's: courses of equal blocks with black joints): rubble of every size in pale mortar, stained where water runs.
     The wall itself stays as it is; that it is of such rubble is an assumption (docs/proge/kanaba.md, »Krog 5«) */
  function zidTex() {
    const S = 512, NX = 9, NY = 13, R = API.rng(4417), P = [], cv = document.createElement('canvas'); cv.width = cv.height = S; const c2 = cv.getContext('2d'), im = c2.createImageData(S, S), D = im.data, f = [];
    for (let i = 0; i < NX * NY; i++) { const j = Math.floor(i / NX), t = 0.62 + R() * 0.3, w = R(); P.push([(i % NX + 0.5 + (j % 2) * 0.5 + (R() - 0.5) * 0.7) / NX * S, (j + 0.5 + (R() - 0.5) * 0.62) / NY * S, t * (0.98 + 0.06 * w), t * (0.95 + 0.02 * w), t * (0.94 - 0.1 * w), R() * 6.28]); }
    for (let i = 0; i < 1024; i++) f.push(R()); const nz = (x, y, n) => { const a = x / S * n, b = y / S * n, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, g = (p, q) => f[((p % n) * 37 + (q % n) * 101) & 1023]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x + (nz(x, y, 16) - 0.5) * 16, Y = y + (nz(y, x, 16) - 0.5) * 12, ci = Math.floor(X / S * NX), cj = Math.floor(Y / S * NY); let a = 1e9, b = 1e9, q = null, qx = 0, qy = 0;
      for (let j = -1; j <= 1; j++) for (let i = -2; i <= 1; i++) { const p = P[((cj + j + NY) % NY) * NX + (ci + i + NX * 2) % NX]; let dx = X - p[0], dy = Y - p[1]; dx -= Math.round(dx / S) * S; dy -= Math.round(dy / S) * S; const d = Math.hypot(dx, dy * 1.35); if (d < a) { b = a; a = d; q = p; qx = dx; qy = dy; } else if (d < b) b = d; }
      const e = b - a, m = sst(3, 6.5, e), g = nz(x, y, 128), lit = 1 + (sst(16, 4, e) * 0.24 + 0.05) * Math.max(-1, Math.min(1, -(qy * 1.2 + qx * 0.5) / 16)) + 0.16 * (g - 0.5) + 0.1 * Math.sin(q[5] + (qx * Math.cos(q[5]) + qy * Math.sin(q[5])) * 0.12), st = 1 - 0.2 * sst(0.55, 0.9, nz(x, y * 0.25, 32)), mo = (0.62 + 0.16 * g) * (0.7 + 0.3 * sst(0, 4, e)), k = (y * S + x) * 4;
      for (let c = 0; c < 3; c++) D[k + c] = Math.min(255, 255 * st * ((mo * [1, 0.95, 0.87][c]) * (1 - m) + q[2 + c] * lit * m)); D[k + 3] = 255; }
    c2.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = API.LOD.tier < 2 ? 1 : 4; return t;
  }
  function zid(root, out, gm) {
    let m0 = null; root.traverse((m) => { const M = m.material, g = m.geometry; if (m0 || !m.isMesh || m.isInstancedMesh || !M || !M.isMeshLambertMaterial || !M.map || M === out.asphaltMat || M === gm || !g.attributes.uv || !g.attributes.color) return; const u = g.attributes.uv; if (u.count > 60 && u.getX(0) > 1000 && !g.attributes.kv) m0 = m; });
    if (!m0) return 0; const t = zidTex(), M = m0.material.clone(); M.map = t; M.color.setRGB(0.74, 0.72, 0.73); out.ownTex.push(t); m0.material = M; m0.name = 'kanabaZid'; return 1;
  }
  const bare = (s, sd) => { const a = vn(s, 34, sd > 0 ? 1 : 2); return 0.1 + 0.42 * a * a; };
  /* the mouths of the side roads (their gravel in the road's chunks): the ground's material, the earth where the gravel lay and the grass where it fades out; before a flat
     brown wedge with its texture drawn out over the slope */
  function ustja(root, tMat) {
    const S = LK.shoulder; let n = 0;
    root.traverse((m) => { const M = m.material, g = m.geometry; if (!m.isMesh || m.isInstancedMesh || !M || !M.isMeshPhongMaterial || !M.map || !M.bumpMap || !g.attributes.color || !g.attributes.uv) return;
      const p = g.attributes.position, C = g.attributes.color, U = g.attributes.uv, A = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), q = API.plGCol(x, z), d = [S[0] - q[0], S[1] - q[1], S[2] - q[2]], k = Math.max(0, Math.min(1, ((C.getX(i) - q[0]) * d[0] + (C.getY(i) - q[1]) * d[1] + (C.getZ(i) - q[2]) * d[2]) / Math.max(1e-4, d[0] * d[0] + d[1] * d[1] + d[2] * d[2])));
        C.setXYZ(i, q[0], q[1], q[2]); U.setXY(i, x / 10, -z / 10); A[i * 3 + 1] = p.getY(i); A[i * 3 + 2] = 0.1 + k; }
      g.setAttribute('kv', new THREE.BufferAttribute(A, 3)); g.setAttribute('steep', new THREE.BufferAttribute(new Float32Array(p.count), 1)); m.material = tMat; n++; });
    return n;
  }
  function tla({ root, out, tMat }) {
    const t = tlaTex(); (out.ownTex || (out.ownTex = [])).push(t);
    let gm = null; const ver = [], ter = [], ust = ustja(root, tMat);
    root.traverse((m) => { const M = m.material, g = m.geometry; if (!m.isMesh || m.isInstancedMesh || !g || !g.attributes.uv) return;
      if (M === tMat) { if (!g.attributes.kv) ter.push(g); return; }   // (the ways bring their own: potiMesh)
      if (!M || !M.isMeshLambertMaterial || !M.map || M === out.asphaltMat || !g.attributes.color) return;
      const p = g.attributes.position, u = g.attributes.uv; if (Math.abs(u.getX(0) - p.getX(0) / 10) > 1e-3 || Math.abs(u.getY(0) + p.getZ(0) / 10) > 1e-3) return;
      if (!gm) gm = M; if (M === gm) ver.push(g); });
    const homes = BLDS.filter((b) => { const q = near(b.x, b.z); return q && Math.abs(q.lat) < 40; });
    const home = (x, z) => { let k = 0; for (const b of homes) { const d = Math.hypot(b.x - x, b.z - z); if (d < 26) k = Math.max(k, sst(26, 12, d)); } return k; };
    for (const g of ver) { const p = g.attributes.position, C = g.attributes.color, N = g.attributes.normal, A = new Float32Array(p.count * 3); let v = null; const seen = new Map();
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), key = Math.round(x * 50) * 1e6 + Math.round(z * 50);
        v = seen.get(key); if (!v) { const q = near(x, z), al = q ? Math.abs(q.lat) : 0, b = q ? al - bar(q.i, q.sd) : 99;
          v = q && b < 4 ? [al - wAt(q.i), b, bare(q.s, q.sd) + 0.6 * home(x, z)] : [99, 99, 0.25];
          v.push(q ? sst(0.35, 0.8, API.vrLCf(x, z, 1) + API.vrLCf(x, z, 2)) * sst(1, 3, al - wAt(q.i)) : 0); seen.set(key, v); }   // (v[3]: the forest's and the shrubs' darker ground, up to the road)
        A[i * 3] = v[0]; A[i * 3 + 1] = v[1]; A[i * 3 + 2] = v[2];
        if (v[4] === undefined) v.push(v[0] > 2.2 && !API.vrStubAt(x, z, 7) ? sst(2.2, 3.6, v[0]) * sst(0.55, 0.75, C.getZ(i) / Math.max(0.05, C.getY(i))) : 0);   // (v[4]: a pale strip far from the asphalt, as between the legs of the hairpin: grass as beside it)
        if (v[4] > 0) { const q = API.plGCol(x, z), k = v[4]; C.setXYZ(i, C.getX(i) + (q[0] - C.getX(i)) * k, C.getY(i) + (q[1] - C.getY(i)) * k, C.getZ(i) + (q[2] - C.getZ(i)) * k); }
        const kq = v[1] < 90 && v[0] > 1.2 && !API.vrStubAt(x, z, 7) ? 0.85 * sst(-1.8, 0.6, v[1] + 1.6 * (vn(x + z * 0.7, 5, 21) - 0.5)) : 0;   // (towards the barrier line the verge takes the ground's colour: no edge where the two meshes meet)
        if (kq > 0) { const q = API.plGCol(x, z); C.setXYZ(i, C.getX(i) + (q[0] - C.getX(i)) * kq, C.getY(i) + (q[1] - C.getY(i)) * kq, C.getZ(i) + (q[2] - C.getZ(i)) * kq); }
        if (v[3] > 0) C.setXYZ(i, C.getX(i) * (1 - 0.3 * v[3]), C.getY(i) * (1 - 0.26 * v[3]), C.getZ(i) * (1 - 0.26 * v[3]));
        const k = v[1] < 90 ? 0.7 * sst(-1.6, -0.4, v[1]) : 0;   // (the drain's two faces: worn round, no lit and dark line along the road)
        if (k > 0 && N) { const nx = N.getX(i) * (1 - k), ny = N.getY(i) * (1 - k) + k, nz = N.getZ(i) * (1 - k), L = Math.hypot(nx, ny, nz) || 1; N.setXYZ(i, nx / L, ny / L, nz / L); } }
      g.setAttribute('kv', new THREE.BufferAttribute(A, 3)); }
    for (const g of ter) { const p = g.attributes.position, n = g.attributes.normal, C = g.attributes.color, A = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let e = 0; const q = near(x, z);
        if (q) { const b = Math.abs(q.lat) - bar(q.i, q.sd), up = p.getY(i) - T.hy[q.i]; if (b < 45) e = sst(0.3, 0.9, up) * sst(0.93, 0.76, n.getY(i)) * Math.max(sst(13, 5, b) * (0.62 + 0.5 * vn(q.s, 47, 3)), sst(36, 18, b) * (0.04 + 0.24 * vn(q.s, 61, 4))); e = Math.max(e, 0.75 * home(x, z) * sst(0.82, 0.94, n.getY(i)));
          const H = CUT ? CUT[q.sd][q.i] : 0; if (H && b > 4 && b < 26) mehka(n, i, x, z, sst(0, 0.5, H) * sst(26, 16, b)); }
        A[i * 3] = fld(x, z); A[i * 3 + 1] = p.getY(i); A[i * 3 + 2] = e;
        if (C && C.count === p.count) { const f = 0.17 * sst(0.35, 0.8, API.vrLCf(x, z, 1) + API.vrLCf(x, z, 2)); if (f > 0) C.setXYZ(i, C.getX(i) * (1 - f), C.getY(i) * (1 - f), C.getZ(i) * (1 - f)); } }   // (leaf litter and shade: as dark as the verge in the forest)
      g.setAttribute('kv', new THREE.BufferAttribute(A, 3)); }
    const cuts = gm && CUT ? cutBuild(gm, root) : 0;
    const lo = API.LOD.tier < 2;
    const VP = []; for (let i = 0; i < T.N; i += 4) VP.push(T.px[i], T.pz[i], sst(2330, 2560, i * T.ds - T.startS));   // (above the village the road opens to the valley: the haze stands farther off, by the place on the road)
    out.fogAt = (x, z) => { let d = 1e12, k = 0; for (let i = 0; i < VP.length; i += 3) { const a = VP[i] - x, b = VP[i + 1] - z, e = a * a + b * b; if (e < d) { d = e; k = VP[i + 2]; } }
      const c = out.dyn && out.dyn.clouds, dry = c && c.k0 ? c.K.value / c.k0 : 1; return 1 + k * (0.3 + 0.7 * dry); };   // (in the rain, when the clouds' shadows are off, a closer haze)
    ZW = out; WC = (out.dyn && out.dyn.clouds) || null; if (gm) (lo ? vergeLow : vergeMat)(gm, t); groundLow(tMat, t); out.kanabaTla = { verge: ver.length, ground: ter.length, cuts, zid: zid(root, out, gm), ust };
  }
  const baseV = LK.extra;
  LK.extra = function (o) { const r = baseV ? baseV.call(this, o) : undefined; if (T && o && o.root && o.tMat && o.out) API.ownRnd(() => tla(o)); return r; };
})();
