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
  let T; API.sync.push(() => { ({ T } = API); PATHS = []; BLDS = []; PF = null; MCELLS = []; CITY_AT = null; });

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
  // the earth: the paths worn darker and redder, the roads' murram paler (the gravel of the road's own shoulder, PL_LOOK.kanaba.shoulder, between)
  const SURF = [[0.5, 0.3, 0.2], [0.58, 0.39, 0.28], [0.6, 0.41, 0.3]];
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
    BLDS = o.blds || []; PATHS = paths(); MCELLS = marshCells(); CITY_AT = citySpot();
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
    const Y = new Map(); for (const [k, e] of M) { let t = 0; for (const v of e.values()) t += v; Y.set(k, t / e.size); }
    const was = P.hfix; P.hfix = (x, z, h, dd) => { if (was) h = was(x, z, h, dd); if (dd <= 2.2) return h;
      const gx = (x - G.x0) / cell, gz = (z - G.z0) / cell, i = Math.floor(gx + 1e-6), j = Math.floor(gz + 1e-6), u = gx - i, v = gz - j; let d = 0;
      for (const [p, q, w] of [[i, j, (1 - u) * (1 - v)], [i + 1, j, u * (1 - v)], [i, j + 1, (1 - u) * v], [i + 1, j + 1, u * v]]) { if (w < 1e-4) continue; const y = Y.get(q * G.nx + p); if (y !== undefined) d += w * (y - h); }
      return h + d * sst(2.2, 4.5, dd); };
    for (const k of Y.keys()) G.h[k] = NaN;   // (computed again, with the plots)
    LK.plots = Y.size;
  }
  const basePreF = LK.pre;
  LK.pre = function (o) { const r = basePreF ? basePreF.call(this, o) : undefined; if (T && o && o.P) { fillFix(o.P); BL = o.blds || []; plotFix(o.P, BL); } return r; };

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

  function lay({ scen, P }) {
    const st = { ways: 0, ids: [], per: [], ribbon: 0, cells: 0, skirts: 0, cut: [], joined: [], pads: 0, bldCells: 0, verts: 0, marshCells: 0, pools: 0, tufts: 0, city: 0, cityAt: null };
    let v0 = 0; for (const g of scen.map.values()) v0 += g.P.length / 3;
    const pads = (P && P.pads) || [], need = railNeed(pads);
    const inPad = (x, z) => { for (const p of pads) if (Math.hypot(x - p.x, z - p.z) < p.r - 0.5) return true; return false; };
    const quad = (A, B, C, D, col) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadUp(A, B, C, D, [col, col, col, col]);
    const wall = (A, B, C, D, col, ins) => scen.get((A[0] + C[0]) / 2, (A[2] + C[2]) / 2).quadO(A, B, C, D, col, ins);
    const inRoom = (x, z) => { const n = near(x, z); return !!n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.95; };
    const railed = (rows) => { let lo = 1e9, hi = -1, sd = 0;
      for (const row of rows) { let any = false; for (const v of row) { const n = near(v[0], v[2]); if (n && Math.abs(n.lat) < bar(n.i, n.sd) + 1.95) { any = true; lo = Math.min(lo, n.i); hi = Math.max(hi, n.i); sd = n.sd; } } if (!any) break; }
      if (hi < 0) return false; const nd = need[sd > 0 ? 1 : 0]; for (let i = Math.max(0, lo - 1); i <= Math.min(T.N - 1, hi + 1); i++) if (nd[i]) return true; return false; };

    // a ribbon of cells across (4 on a road, 2 on a path), each corner on the ground one sees; where an edge stands over the ground (the culvert's
    // fill, the ground's folds) a bank of earth down to it; the colour wanders a little along (wheel ruts, puddles dried, fresh murram)
    PATHS.forEach((pa, k) => {
      const M = TO_ROAD.has(pa.id) ? 10 : pa.W >= 3 ? 4 : 2, lift = 0.06 + 0.006 * (k % 4), c0 = SURF[pa.kind], Q = pa.P;
      let rows = Q.map((p, j) => { const a = Q[Math.max(0, j - 1)], b = Q[Math.min(Q.length - 1, j + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, cx = -(b[1] - a[1]) / L, cz = (b[0] - a[0]) / L, R = [];
        for (let m = 0; m <= M; m++) { const o = -p[2] + 2 * p[2] * m / M, x = p[0] + cx * o, z = p[1] + cz * o, h = hAt(x, z, lift); R.push([x, h.y, z, h.b, h.hid]); } return R; });
      if (TO_ROAD.has(pa.id)) st.joined.push(pa.id);
      else if (railed(rows)) { st.cut.push(pa.id); let j = 0; while (j < rows.length && rows[j].some((v) => inRoom(v[0], v[2]))) j++; rows = rows.slice(j); }
      if (rows.length < 2) return;
      st.ways++; st.ids.push(pa.id); const c0n = st.cells;
      for (let j = 0; j + 1 < rows.length; j++) { const A = rows[j], B = rows[j + 1], q = 0.93 + 0.1 * rpHash(j >> 2, 410 + k), col = [c0[0] * q, c0[1] * q, c0[2] * q];
        st.ribbon += Math.hypot(B[M >> 1][0] - A[M >> 1][0], B[M >> 1][2] - A[M >> 1][2]);
        for (let m = 0; m < M; m++) { const a = A[m], b = A[m + 1], c = B[m + 1], d = B[m]; if (a[4] && b[4] && c[4] && d[4]) continue;
          if (Math.hypot(a[0] - b[0], a[2] - b[2]) < 0.02 && Math.hypot(c[0] - d[0], c[2] - d[2]) < 0.02) continue;
          const cxm = (a[0] + c[0]) / 2, czm = (a[2] + c[2]) / 2;
          if (inPad(cxm, czm)) { st.pads++; continue; }
          if (inHouse(cxm, czm, 0.3)) { st.bldCells++; continue; }
          // the paths: the middle a shade paler where the feet go, the edges grown over a little
          const e = M === 2 ? 1 : (m < M / 4 || m >= M - M / 4 ? 0.94 : 1.03), cc = [col[0] * e, col[1] * e, col[2] * e];
          quad([a[0], a[1], a[2]], [b[0], b[1], b[2]], [c[0], c[1], c[2]], [d[0], d[1], d[2]], cc); st.cells++; }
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
    for (const g of scen.map.values()) st.verts += g.P.length / 3; st.verts -= v0;
    return st;
  }
  /* ---- »Videz 25. 12. 2026«: the verge, the drain, the cut faces and the near ground in the colours of the place (docs/proge/kanaba.md)
     One own seamless texture (r = grass, g = earth, b = patches) on two materials of the shared builder: the verge's (gMat) and the ground's (tMat).
     The attribute kv says what lies where: metres from the asphalt edge, metres past the barrier line, share of bare earth (2 = a cut face). ---- */
  LK.satNear = 0.22; LK.satL = 0.42; LK.verge = [0.3, 0.39, 0.17, 0.4]; LK.bank = [0.36, 0.35, 0.17];
  LK.rock = [0.33, 0.33, 0.18]; LK.rockWarm = [0.42, 0.34, 0.2]; LK.lichen = [0.27, 0.32, 0.15];   // (the steep faces: WorldCover shows no bare rock beside the road, they are overgrown; the bare earth of the cuttings comes from tla)
  // WorldCover's built-up class also covers the bare road itself (inside the hairpin there is no house at all): it counts only near a house.
  let BL = [];
  const lived = (x, z) => { let k = 0; for (const b of BL) { const d = Math.abs(b.x - x) + Math.abs(b.z - z); if (d < 56) k = Math.max(k, sst(34, 20, Math.hypot(b.x - x, b.z - z))); } return k; };
  LK.lcAt = (x, z) => { const c = API.vrLC(x, z); return c === 3 && lived(x, z) < 0.5 ? 0 : c; };
  const baseC = LK.gcol; LK.gcol = (x, z, A, C, dd) => { if (baseC) baseC(x, z, A, C, dd); let k = API.vrLCf(x, z, 3) * 0.7; if (k > 0) k *= lived(x, z); if (k > 0) { C[0] += (0.36 - C[0]) * k; C[1] += (0.35 - C[1]) * k; C[2] += (0.2 - C[2]) * k; } };   // (the settlements' ground: trodden earth and grass, no grey paving)
  const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const h1 = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  const vn = (x, c, k) => { const f = x / c + k * 91.3, i = Math.floor(f), u = f - i, w = u * u * (3 - 2 * u); return h1(i) * (1 - w) + h1(i + 1) * w; };   // (smooth noise along the road, 0..1)

  function tlaTex() {
    const S = 512, M = S - 1, R = API.rng(7126), G = new Float32Array(S * S), E = new Float32Array(S * S), B = new Float32Array(S * S);
    const add = (dst, n, k) => { const g = new Float32Array(n * n); for (let i = 0; i < g.length; i++) g[i] = R() - 0.5; const c = n / S;
      for (let y = 0; y < S; y++) { const fy = y * c, j = Math.floor(fy), j1 = (j + 1) % n; let v = fy - j; v = v * v * (3 - 2 * v);
        for (let x = 0; x < S; x++) { const fx = x * c, i = Math.floor(fx), i1 = (i + 1) % n; let u = fx - i; u = u * u * (3 - 2 * u);
          const a = g[j * n + i] * (1 - u) + g[j * n + i1] * u, b = g[j1 * n + i] * (1 - u) + g[j1 * n + i1] * u; dst[y * S + x] += (a * (1 - v) + b * v) * k; } } };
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
    for (let q = 0; q < 1900; q++) {   // (stones in the earth: a lit side, a dark rim)
      const r = 1 + R() * R() * 4.2, cx = R() * S, cy = R() * S, b = 0.5 + R() * 0.3, n = Math.ceil(r + 1);
      for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) { const d = Math.hypot(i, j) / r; if (d > 1.35) continue; const p = ((Math.floor(cy) + j) & M) * S + ((Math.floor(cx) + i) & M);
        E[p] = d > 1 ? E[p] * 0.72 : b + 0.17 * (-i - j) / (r * 1.42); } }
    const cv = document.createElement('canvas'); cv.width = cv.height = S; const c2 = cv.getContext('2d'), im = c2.createImageData(S, S), d = im.data;
    for (let i = 0; i < S * S; i++) { d[i * 4] = 255 * Math.min(1, Math.max(0, G[i])); d[i * 4 + 1] = 235 * Math.min(1, Math.max(0, E[i])); d[i * 4 + 2] = 255 * Math.min(1, Math.max(0, B[i])); d[i * 4 + 3] = 255; }
    c2.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  const TLA_F = 'varying vec3 vKv;\n' +
    'vec3 kSoil( vec4 a, vec4 b ) { return mix( vec3( 0.32, 0.205, 0.14 ), vec3( 0.47, 0.325, 0.23 ), b.b ) * ( 0.5 + a.g ); }\n' +
    'vec3 kGrass( vec3 c, vec4 a, vec4 b ) { vec3 g = c * ( 0.42 + 1.2 * a.r ) * ( 0.8 + 0.4 * b.b ); return mix( g, g.g * vec3( 1.15, 1.0, 0.56 ), smoothstep( 0.55, 0.75, b.b ) * 0.4 ); }\n' +
    'vec3 kClump( vec3 g, float c, float far ) { float t = smoothstep( 0.3, 0.8, c ); return g * mix( vec3( 1.06, 1.03, 0.98 ), vec3( 0.78, 0.85, 0.79 ), t * far ); }\n';   // (short trodden grass, paler; taller dark clumps in it)
  const TLA_V = (v) => v.replace('#include <common>', '#include <common>\nattribute vec3 kv;\nvarying vec3 vKv;').replace('void main() {', 'void main() {\n\tvKv = kv;');
  function vergeMat(m, t) {
    m.map = t; m.customProgramCacheKey = () => 'kanabaVerge';
    m.onBeforeCompile = (sh) => { sh.vertexShader = TLA_V(sh.vertexShader);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + TLA_F).replace('#include <map_fragment>', '')
        .replace('#include <color_fragment>', [
          'vec4 ka = texture2D( map, vUv * 2.0 ), kb = texture2D( map, vUv * 0.262 + vec2( 0.37, 0.11 ) ), kc = texture2D( map, vUv * 0.77 + vec2( 0.13, 0.59 ) ); float kn = ( ka.b + kb.b * 1.4 - 1.2 ) * 0.7;',
          'float ke = 1.0 - smoothstep( -0.28, 0.28, vKv.x - 0.8 - vKv.z * 1.5 - kn * 2.2 );',             // worn earth beside the asphalt
          'ke = max( ke, 0.85 * smoothstep( 0.14, 0.42, kn + vKv.z * 0.5 - 0.2 ) );',                              // bare patches
          'ke = max( ke, ( 1.0 - smoothstep( -0.25, 0.25, abs( vKv.y - 0.5 ) - 0.45 - kn * 0.9 ) ) * smoothstep( 0.0, 0.25, kb.b - 0.5 + vKv.z * 0.35 ) );',   // the earth drain behind the barrier line, overgrown in places
          'ke = max( ke, smoothstep( -0.12, 0.12, vKv.z - 1.5 + kn * 0.8 ) );',                             // the face of a cut
          'float kw = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) );',                // (snow keeps its colour)
          'diffuseColor.rgb *= mix( mix( kClump( kGrass( vColor.rgb, ka, kb ), kc.b * 0.55 + kb.b * 0.45, smoothstep( 0.6, 2.4, vKv.x ) ), kSoil( ka, kb ), ke ), vColor.rgb * 0.92, kw );'].join('\n')); };
    m.needsUpdate = true;
  }
  function groundMat(m, t) {
    const was = m.onBeforeCompile; m.customProgramCacheKey = () => 'kanabaTla';
    m.onBeforeCompile = function (sh, rr) { if (was) was.call(m, sh, rr); sh.uniforms.kTex = { value: t }; sh.vertexShader = TLA_V(sh.vertexShader);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D kTex;\n' + TLA_F)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + [
          'vec4 ka = texture2D( kTex, vUv * 2.0 ), kb = texture2D( kTex, vUv * 0.262 + vec2( 0.37, 0.11 ) ), kc = texture2D( kTex, vUv * 0.77 + vec2( 0.13, 0.59 ) ); float kn = ( ka.b + kb.b * 1.4 - 1.2 ) * 0.7;',
          'if ( vSteep < 1.5 ) { float ke = smoothstep( -0.12, 0.12, vKv.z - 0.5 + kn * 0.9 );',
          'diffuseColor.rgb = mix( diffuse * mix( kClump( kGrass( vColor.rgb, ka, kb ), kc.b * 0.55 + kb.b * 0.45, 1.0 ), kSoil( ka, kb ), ke ), diffuseColor.rgb, pkW ); pkE *= pkW; }'].join('\n')); };
    m.needsUpdate = true;
  }
  const bare = (s, sd) => { const a = vn(s, 34, sd > 0 ? 1 : 2); return 0.1 + 0.42 * a * a; };
  function tla({ root, out, tMat }) {
    const t = tlaTex(); (out.ownTex || (out.ownTex = [])).push(t);
    let gm = null; const ver = [], ter = [];
    root.traverse((m) => { const M = m.material, g = m.geometry; if (!m.isMesh || m.isInstancedMesh || !g || !g.attributes.uv) return;
      if (M === tMat) { ter.push(g); return; }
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
        if (v[3] > 0) C.setXYZ(i, C.getX(i) * (1 - 0.3 * v[3]), C.getY(i) * (1 - 0.26 * v[3]), C.getZ(i) * (1 - 0.26 * v[3]));
        const k = v[1] < 90 ? 0.7 * sst(-1.6, -0.4, v[1]) : 0;   // (the drain's two faces: worn round, no lit and dark line along the road)
        if (k > 0 && N) { const nx = N.getX(i) * (1 - k), ny = N.getY(i) * (1 - k) + k, nz = N.getZ(i) * (1 - k), L = Math.hypot(nx, ny, nz) || 1; N.setXYZ(i, nx / L, ny / L, nz / L); } }
      g.setAttribute('kv', new THREE.BufferAttribute(A, 3)); }
    for (const g of ter) { const p = g.attributes.position, n = g.attributes.normal, C = g.attributes.color, A = new Float32Array(p.count * 3);
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); let e = 0; const q = near(x, z);
        if (q) { const b = Math.abs(q.lat) - bar(q.i, q.sd), up = p.getY(i) - T.hy[q.i]; if (b < 45) e = sst(0.3, 0.9, up) * sst(0.93, 0.76, n.getY(i)) * Math.max(sst(13, 5, b) * (0.62 + 0.5 * vn(q.s, 47, 3)), sst(36, 18, b) * (0.04 + 0.24 * vn(q.s, 61, 4))); e = Math.max(e, 0.75 * home(x, z) * sst(0.82, 0.94, n.getY(i))); }
        A[i * 3] = A[i * 3 + 1] = 99; A[i * 3 + 2] = e;
        if (C && C.count === p.count) { const f = 0.17 * sst(0.35, 0.8, API.vrLCf(x, z, 1) + API.vrLCf(x, z, 2)); if (f > 0) C.setXYZ(i, C.getX(i) * (1 - f), C.getY(i) * (1 - f), C.getZ(i) * (1 - f)); } }   // (leaf litter and shade: as dark as the verge in the forest)
      g.setAttribute('kv', new THREE.BufferAttribute(A, 3)); }
    if (gm) vergeMat(gm, t); groundMat(tMat, t); out.kanabaTla = { verge: ver.length, ground: ter.length };
  }
  const baseV = LK.extra;
  LK.extra = function (o) { const r = baseV ? baseV.call(this, o) : undefined; if (T && o && o.root && o.tMat && o.out) API.ownRnd(() => tla(o)); return r; };
})();
