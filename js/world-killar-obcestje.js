/* ===================================================================================================================================
   WORLD — Killar, India: the roads by the track from OpenStreetMap (22. 11. 2026), laid over the world js/world-killar.js builds
   -----------------------------------------------------------------------------------------------------------------------------------
   How: js/world-killar.js (Killar only) hands keepOut its exclusions before it plants trees, rocks, tufts and spectators (nothing
   grows nor stands on the ways), and calls extra before it finishes the crowd (their meshes). js/tracks/killar.js is not changed.
   Drawn (OSM):
     w62102290 (primary, lanes=2, surface=asphalt): 7.0 m of asphalt (lanes=2 × 3.5 m, the national hill road standard's two-lane
     carriageway), nodes 49–175: 3.5 km down to the junction by the track's first point; beside the track's first 470 m (30–60 m from
     it, closer at the junction), then 80–300 m away across the slope, its hairpins too;
     w230880725 (the same tags): its first 83 m east of the junction, behind the start line;
     w272368520 (tertiary, no width nor surface tagged): 6 m by its class (as tools/proga-uvoz.mjs gives the side roads), gravel as the
     game's road, 320 m on past the end blocks (laid from the road's last 8 m, so it starts square at the road's end).
   Where a way meets the road it stops at the asphalt's edge; its free ends and the buildings fade it into the ground.
   No new def.sideRoads, stubs or gaps: driving, physics and def.hills are unchanged.
   The race day (CO.dan, at the end; docs/proge/killar-dan-dirke.md): closures on these ways, marshals, police, tape and vans as
   static scenery; off until the decision (DAN.on false, ?dan=A|B|C for the shots).
   Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«), 22. 11. 2026
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { GB, clamp } = API;

  // ---- the data: x east, z south, metres from the track's origin (the start line); flat x, z lists: [kind (WK), x, z, ...] ----
  const WAYS = [
    [0, -176.7, 301.1, -224.0, 284.2, -245.6, 270.3, -303.2, 247.2, -319.3, 234.3, -335.3, 201.8, -395.2, 165.5, -436.2, 139.1, -470.1, 105.7,
      -492.4, 49.8, -505.7, 33.8, -568.7, 13.0, -607.4, -12.8, -633.2, -27.4, -657.6, -52.3, -691.8, -90.5, -716.2, -126.6, -745.5, -165.4, -775.7,
      -184.5, -800.2, -207.9, -809.9, -237.9, -822.1, -265.3, -854.9, -288.2, -890.8, -325.1, -916.9, -338.9, -938.5, -356.2, -969.2, -372.2, -980.4,
      -384.0, -1016.2, -417.0, -1048.0, -444.1, -1067.3, -460.9, -1077.7, -483.0, -1086.9, -489.3, -1100.0, -494.7, -1116.6, -495.3, -1124.8, -505.1,
      -1132.3, -556.7, -1137.2, -588.6, -1142.1, -597.3, -1149.3, -610.8, -1152.8, -624.0, -1155.3, -649.0, -1152.8, -678.0, -1164.7, -700.0,
      -1172.1, -727.3, -1176.2, -747.5, -1181.3, -769.2, -1191.2, -787.7, -1206.8, -796.0, -1226.2, -802.3, -1243.8, -806.0, -1250.0, -807.6,
      -1253.7, -809.6, -1255.4, -815.5, -1251.0, -818.2, -1241.0, -816.7, -1231.6, -813.6, -1204.2, -807.6, -1188.7, -799.8, -1168.5, -779.7,
      -1145.1, -737.3, -1119.7, -674.7, -1115.9, -652.4, -1113.8, -633.0, -1108.4, -612.3, -1080.1, -554.7, -1055.5, -541.9, -1045.0, -532.5,
      -1031.3, -518.7, -1024.5, -499.8, -1015.6, -489.9, -1001.4, -482.9, -983.9, -470.1, -959.4, -466.5, -929.4, -455.6, -911.3, -449.7, -890.5,
      -434.7, -879.3, -422.2, -861.2, -410.4, -819.5, -400.1, -798.8, -391.0, -790.3, -382.8, -769.2, -370.5, -752.6, -354.4, -744.1, -345.2, -721.8,
      -332.0, -702.9, -314.7, -686.9, -294.6, -657.1, -256.7, -606.8, -211.3, -552.8, -187.3, -525.5, -171.7, -492.8, -149.1, -437.3, -120.3, -423.1,
      -109.1, -409.2, -83.5, -384.8, -66.4, -351.9, -43.8, -334.9, -30.5, -314.7, -7.4, -286.0, 8.5, -273.5, 21.4, -262.0, 39.3, -244.6, 50.5,
      -208.4, 52.2, -195.8, 46.6, -164.5, 45.3, -112.9, 48.2, -94.7, 43.8, -64.5, 46.5, -41.8, 44.7, -11.5, 46.5, 0.6, 41.1, 9.7, 31.8, 19.3, 28.8,
      57.8, 36.4, 107.3, 42.0, 129.7, 41.3, 139.5, 42.3, 146.4, 45.3, 156.1, 46.1, 160.6, 42.4, 158.3, 37.3, 149.4, 35.8, 133.5, 34.3, 130.9, 32.3,
      131.3, 29.6],   // w62102290, nodes 49–175
    [0, 131.3, 29.6, 145.9, 31.4, 159.1, 32.2, 179.0, 33.5, 191.4, 32.9, 212.5, 42.0],   // w230880725, nodes 0–5
    [1, -632.8, -2418.3, -640.7, -2416.8, -722.1, -2398.3, -949.5, -2463.4],   // w272368520 on past the road's end (from its last 8 m)
  ];
  // the ways' kinds: half width, the soft edge beyond it, colour (times the map), the map ('a' asphalt, 'm' the game road's gravel)
  const WK = [[3.5, 0.45, [0.8, 0.8, 0.81], 'a'], [3.0, 0.45, [0.86, 0.86, 0.877], 'm']];
  const FADE = 8, TILE = 400;
  const CO = World.killarObcestje = { keepOut, extra, stats: null };

  // ---- helpers (no rng: the world's own random sequence stays as it was) ----
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const patch = (x, z) => { const u = x / 9, v = z / 9, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv; };
  const tone = (c, x, z) => { const f = 0.95 + 0.08 * patch(x + 500, z); return [c[0] * f, c[1] * f, c[2] * f]; };
  const segD = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(px - ax - dx * t, pz - az - dz * t); };
  const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const resample = (L, step) => {   // a flat x, z list -> points at most step m apart, its corners kept
    const out = [L[0], L[1]];
    for (let q = 0; q + 3 < L.length; q += 2) {
      const ax = L[q], az = L[q + 1], bx = L[q + 2], bz = L[q + 3], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step));
      for (let t = 1; t <= m; t++) out.push(ax + (bx - ax) * t / m, az + (bz - az) * t / m);
    }
    return out;
  };
  const frame = (Q) => {   // per point: the unit normal (to the way's right, as the road's), the tangent and the mitre (how much wider a corner must be)
    const n = Q.length / 2, F = [];
    const segN = (j) => { const dx = Q[2 * j + 2] - Q[2 * j], dz = Q[2 * j + 3] - Q[2 * j + 1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; };
    for (let k = 0; k < n; k++) {
      const a = k > 0 ? segN(k - 1) : null, b = k < n - 1 ? segN(k) : null, m = a && b ? [a[0] + b[0], a[1] + b[1]] : (a || b), l = Math.hypot(m[0], m[1]) || 1, nx = m[0] / l, nz = m[1] / l;
      F.push({ nx, nz, tx: nz, tz: -nx, mi: a && b ? 1 / Math.max(0.5, nx * a[0] + nz * a[1]) : 1 });
    }
    return F;
  };
  const along = (L, step, fn) => { const Q = resample(L, step); for (let k = 0; k < Q.length; k += 2) fn(Q[k], Q[k + 1]); };
  // on the game's road: within its asphalt (the half width and 5 cm), and not before its first nor past its last sample (vrNear's
  // samples reach a sample's spacing beyond them: the road's ends are cut square there, as the road mesh ends)
  const onRoad = (T, x, z) => {
    const nr = API.vrNear(x, z); if (nr.i < 0) return false;
    const i = nr.i, N1 = T.N - 1; if (nr.d >= (T.wAt ? T.wAt(i) : T.w) + 0.05) return false;
    if (i <= 1 && (x - T.px[0]) * T.tx[0] + (z - T.pz[0]) * T.tz[0] < 0) return false;
    return !(i >= N1 - 1 && (x - T.px[N1]) * T.tx[N1] + (z - T.pz[N1]) * T.tz[N1] > 0);
  };
  // the terrain as js/world-killar.js draws it: its tiles (G.on: the full ones near the track, 5 m cells; the ring beyond them every
  // other vertex, 10 m cells), the same two triangles per cell (u + v <= 1); on a full tile's edge against the ring every other vertex
  // halfway between its neighbours (unTileGeo: no cracks). gnd: the terrain's height at a grid vertex (unGround)
  const drawnGround = (gnd) => {
    const G = API.VR && API.VR.G, C = API.VRC || 5, NT = API.VRT || 20;
    if (!G || !G.on) return gnd;
    const full = (a, b) => a >= 0 && b >= 0 && a < G.ntx && b < G.ntz && G.on[b * G.ntx + a] === 1;
    const node = (i, j) => gnd(G.x0 + i * C, G.z0 + j * C);
    const tri = (u, v, a, b, c, d) => (u + v <= 1 ? a + u * (b - a) + v * (c - a) : d + (1 - u) * (c - d) + (1 - v) * (b - d));   // (a: the cell's corner (i, j), b: (i + 1, j), c: (i, j + 1), d: (i + 1, j + 1))
    return (x, z) => {
      const gx = (x - G.x0) / C, gz = (z - G.z0) / C, ti = Math.floor(gx / NT), tj = Math.floor(gz / NT);
      if (!full(ti, tj)) { const i = 2 * Math.floor(gx / 2), j = 2 * Math.floor(gz / 2); return tri((gx - i) / 2, (gz - j) / 2, node(i, j), node(i + 2, j), node(i, j + 2), node(i + 2, j + 2)); }
      const i = Math.floor(gx), j = Math.floor(gz), i0 = ti * NT, j0 = tj * NT;
      const h = (p, q) => {
        if (((q - j0) & 1) && ((p === i0 && !full(ti - 1, tj)) || (p === i0 + NT && !full(ti + 1, tj)))) return (node(p, q - 1) + node(p, q + 1)) / 2;
        if (((p - i0) & 1) && ((q === j0 && !full(ti, tj - 1)) || (q === j0 + NT && !full(ti, tj + 1)))) return (node(p - 1, q) + node(p + 1, q)) / 2;
        return node(p, q);
      };
      return tri(gx - i, gz - j, h(i, j), h(i + 1, j), h(i, j + 1), h(i + 1, j + 1));
    };
  };

  // ---- nothing grows nor stands on the ways: js/world-killar.js calls this with its exclusion circles before it plants anything ----
  function keepOut(push, T) {
    if (typeof push !== 'function' || !T) return;
    for (const W of WAYS) { const hw = WK[W[0]][0]; along(W.slice(1), 3, (x, z) => { if (!onRoad(T, x, z)) push(x, z, hw + 1.2); }); }
  }

  // ---- the meshes: js/world-killar.js calls this (ctx: its root, the track, the terrain's height, buildings, levelled plots) ----
  function extra(ctx, tex) {
    const st = CO.stats = { ways: 0, wayM: 0, meshes: 0, endStep: null };
    if (!ctx || !ctx.root || !ctx.T || typeof ctx.ground !== 'function') return;
    const pads = ctx.pads || [], blds = ctx.blds || [];
    const U = {
      T: ctx.T,
      inPad: (x, z, m) => { for (const p of pads) if (Math.hypot(x - p.x, z - p.z) < p.r + m) return true; return false; },
      inBld: (x, z, m) => { for (const b of blds) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0);
        if (Math.abs(c * dx + s * dz) < b.L / 2 + m && Math.abs(-s * dx + c * dz) < b.W / 2 + m) return true; } return false; },
    };
    lay(ctx, tex || {}, st, U);
  }

  // the ways: rows across every 1.25 m (both soft edges, the half widths, the middle), on the drawn terrain; one mesh per 400 m square
  // for the opaque middle and one see-through for the soft edges and the fading stretches, per map
  function lay(ctx, tex, st, U) {
    const T = U.T, N1 = T.N - 1, gnd = drawnGround(ctx.ground), tiles = new Map();
    const grit = typeof API.vrGritTex === 'function' ? API.vrGritTex() : null;
    const hard = (x, z) => onRoad(T, x, z) || U.inPad(x, z, 0.3);   // the cuts the ways run up to without fading: the road, a levelled plot
    const gbAt = (x, z, kind, fade) => { const key = kind + (fade ? 'f' : 'o') + Math.floor(x / TILE) + ',' + Math.floor(z / TILE);
      let t = tiles.get(key); if (!t) tiles.set(key, t = { g: new GB(true, fade), kind, fade }); return t.g; };
    const joined = (W, x, z) => { for (const V of WAYS) if (V !== W) for (let q = 1; q + 3 < V.length; q += 2) if (segD(x, z, V[q], V[q + 1], V[q + 2], V[q + 3]) < 1.5) return true; return false; };
    WAYS.forEach((W, wi) => {
      const L = W.slice(1), [hw, e, col, kind] = WK[W[0]], Q = resample(L, 1.25), n = Q.length / 2, F = frame(Q);
      const up = 0.07 + 0.015 * wi;   // (over the drawn terrain; a little more per way, where two meet)
      // the gravel's map runs on from the road's (its u across from the road's left edge, v along: the road's metres at its end)
      const vOff = kind === 'm' ? N1 * T.ds - Math.hypot(T.px[N1] - L[0], T.pz[N1] - L[1]) : 0, uOff = kind === 'm' ? (T.w || 4.5) : 4;
      const OF = [-hw - e, -hw, 0, hw, hw + e], AX = [0, 1, 1, 1, 0];
      const s = [0], H = [], Sf = [], fd = new Float64Array(n);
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
        const f = F[k], x = Q[2 * k], z = Q[2 * k + 1], aL = sm(fd[k] / FADE);
        // near a hard cut each vertex slides along the way to its edge, so the end follows the road's edge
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
          p.push([vx, gnd(vx, vz) + up, vz]); cl.push([c3[0], c3[1], c3[2], AX[q] * aL]); uv.push([(OF[q] + uOff) / 8, (s[k] + vOff) / 8]);
        }
        if (kind === 'm' && st.endStep === null) st.endStep = +(p[2][1] - up - T.hy[N1]).toFixed(2);   // (the first row past the road's end: the terrain under it against the road's end)
        rows[k] = { p, cl, uv, aL, x, z };
      }
      let drawn = false;
      for (let k = 1; k < n; k++) {
        const r0 = rows[k - 1], r1 = rows[k]; if (!r0 || !r1) continue;
        const xm = (r0.x + r1.x) / 2, zm = (r0.z + r1.z) / 2, full = r0.aL > 0.999 && r1.aL > 0.999;
        for (let q = 0; q + 1 < OF.length; q++) {
          const g = gbAt(xm, zm, kind, !(full && AX[q] === 1 && AX[q + 1] === 1));
          g.quadUp(r0.p[q], r1.p[q], r1.p[q + 1], r0.p[q + 1], [r0.cl[q], r1.cl[q], r1.cl[q + 1], r0.cl[q + 1]], [r0.uv[q], r1.uv[q], r1.uv[q + 1], r0.uv[q + 1]]);
        }
        st.wayM += Math.hypot(r1.x - r0.x, r1.z - r0.z); drawn = true;
      }
      if (drawn) st.ways++;
    });
    st.wayM = Math.round(st.wayM);
    const mats = {};
    const mat = (kind, fade) => {
      const key = kind + (fade ? 'f' : 'o'); if (mats[key]) return mats[key];
      const P = Object.assign({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }, fade ? { transparent: true, depthWrite: false } : {});
      return (mats[key] = kind === 'm'
        ? new THREE.MeshPhongMaterial(Object.assign({ map: tex.makadam || grit, bumpMap: tex.makadamBump || null, bumpScale: 0.05, shininess: 4, specular: 0x14110d }, P))   // (as the road: rMat)
        : new THREE.MeshLambertMaterial(Object.assign({ map: tex.asphalt || grit }, P)));
    };
    for (const t of tiles.values()) {
      if (t.g.empty) continue;
      const m = new THREE.Mesh(t.g.geometry(), mat(t.kind, t.fade));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'roadside-ways'; if (t.fade) m.renderOrder = 1;
      ctx.root.add(m); st.meshes++;
    }
  }

  /* ---- the race day (CO.dan, called by js/world-killar.js after its spectators, before the trees, the rocks and the tufts, which keep off what
     stands here): docs/proge/killar-dan-dirke.md. The road shut for the run where the side roads from OpenStreetMap meet it (the hill road to the
     junction, its stretch east of the start line, the track past the road's end): steel barricades in red and white bands across them, a policeman
     in khaki at each, cones before them; marshals in orange vests at the start, along the road on the hillside (never on a drop's side: there is
     the fence and nobody), at the sharp bend and at the finish; a light jeep as the course car, a white rescue van with a red band at the start
     and the finish, plain canopies. No lettering, no emblems. Three degrees (docs/vprasanja.md, killar-dan-dirke): A modest, B medium, C full.
     Behind a flag: off until the decision (DAN), or chosen by the address (?dan=A|B|C, tools/shot.mjs --q dan=B). Everything is static scenery in
     the builder's chunks (no new material, no new draw call) beside the road or across the side roads, out of the cars' reach: nothing here
     collides. The people go into the builder's instanced crowd as staff. Own random stream: the builder's is not drawn from. ---- */
  const DAN = { on: false, opt: 'B' };
  const want = () => { let q = null; try { q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('dan') : null; } catch (_) { q = null; }
    if (q === '0') return null; if (/^[ABC]$/.test(q || '')) return q; if (q === '1') return DAN.opt; return DAN.on ? DAN.opt : null; };
  // a way's point d metres from its first point (rev: from its last), its direction (tx, tz) and its normal (nx, nz)
  const wayAt = (W, d, rev) => {
    const P = []; for (let k = 1; k + 1 < W.length; k += 2) P.push([W[k], W[k + 1]]); if (rev) P.reverse();
    let acc = 0;
    for (let k = 1; k < P.length; k++) { const a = P[k - 1], b = P[k], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      if (acc + l >= d || k === P.length - 1) { const f = Math.min(1, Math.max(0, (d - acc) / l)), tx = (b[0] - a[0]) / l, tz = (b[1] - a[1]) / l;
        return { x: a[0] + (b[0] - a[0]) * f, z: a[1] + (b[1] - a[1]) * f, tx, tz, nx: tz, nz: -tx }; }
      acc += l; }
    return null;
  };

  function klDan(K, opt) {
    const { box, clamp: cl, cone, crAt, crowdPut, cyl, parkedCar, rng } = API;
    const T = K.T, R = rng(7351), { scen, sStart, sFin, CR, gy, near } = K, PI = Math.PI;
    const B = opt === 'B' || opt === 'C', C = opt === 'C', sMax = (T.N - 3) * T.ds;
    const WHITE = [0.94, 0.94, 0.91], RED = [0.8, 0.12, 0.1], STEEL = [0.64, 0.66, 0.68], POLE = [0.52, 0.52, 0.54], ORANGE = [0.97, 0.46, 0.08];
    const KHAKI = [0.62, 0.55, 0.38], BLUE = [0.3, 0.45, 0.9], TENTS = [[0.92, 0.92, 0.9], [0.22, 0.42, 0.68], [0.86, 0.3, 0.18]];
    const JEEP = [[0.86, 0.84, 0.78], [0.92, 0.92, 0.9], [0.7, 0.72, 0.6]], HELD = [[0.92, 0.92, 0.9], [0.78, 0.8, 0.82], [0.7, 0.16, 0.14], [0.86, 0.82, 0.7], [0.3, 0.42, 0.66]];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const pick = (a) => a[Math.floor(R() * a.length)], G = (x, z) => scen.get(x, z);
    const pt = (s, side, ex) => { const q = crAt(cl(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    // no-go: a drop on that side within 12 m (the fence and the void: nothing and nobody there), the bridge over the Hangrung Nala, a gallery
    const BR = (T.def.bridges || []).map(([a, b]) => [sStart + a - 15, sStart + b + 15]);
    const noGo = (s, side) => { if (BR.some(([a, b]) => s > a && s < b)) return true;
      for (let d = -12; d <= 12; d += T.ds) { const i = T.idx(cl(s + d, 0, sMax)); if ((T.dropAt && T.dropAt[side > 0 ? 1 : 0][i]) || (K.galAt && K.galAt[i])) return true; } return false; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    const mine = [], taken = (x, z, r) => mine.some(m => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2);
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const free = (p, r, dd, mr) => !noGo(p.s, p.side) && near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.8 : mr);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r + 0.6); return p; };
    const spot = (sa, sb, side, exs, r, dd, mr) => { const st = sb >= sa ? 3 : -3; for (let s = sa; st > 0 ? s <= sb : s >= sb; s += st) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const safe = (s) => noGo(s, 1) ? (noGo(s, -1) ? 0 : -1) : 1;   // the side to stand on (the hillside: the drops are all on the left)
    const dq = (g, a, b, c, d, col, nn) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - nn[0], m[1], m[2] - nn[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + nn[0], m[1], m[2] + nn[1]]); };
    const n = { marshals: 0, police: 0, people: 0, tape: 0, barricades: 0, cones: 0, vehicles: 0, canopies: 0, digger: 0 };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => near(x, z).dd >= 0.5 && crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1);
    const stand = (p, col, k) => { if (!p) return false; for (const ds of [0, 2, -2, 4, -4, 7, -7]) for (const de of [0, 0.8, 1.6, 2.6]) { const q = ds || de ? pt(p.s + ds, p.side, p.ex + de) : p;
      if (!noGo(q.s, q.side) && !hard(q.x, q.z) && man(q.x, q.z, -q.ox, -q.oz, col)) { n[k]++; K.exclPush(q.x, q.z, 1); return true; } } return false; };
    const marshal = (p) => stand(p, ORANGE, 'marshals'), police = (p) => stand(p, KHAKI, 'police');
    const tape = (sa, sb, side, ex) => {   // red-and-white tape at 0.9 m on steel pins every 3 m, each span in four red and white pieces
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (noGo(s, side) || near(p.x, p.z).dd < 0.4 || hard(p.x, p.z)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.15, p.z, 0.05, 1.1, 0.05, p.rot, POLE, null, true); K.exclPush(p.x, p.z, 0.8);
        if (a) for (let k = 0; k < 4; k++) { const f0 = k / 4, f1 = (k + 1) / 4, L = (f) => [a.x + (p.x - a.x) * f, a.y + (p.y - a.y) * f + 0.86, a.z + (p.z - a.z) * f];
          const A = L(f0), Bq = L(f1); dq(g, A, Bq, [Bq[0], Bq[1] + 0.07, Bq[2]], [A[0], A[1] + 0.07, A[2]], k % 2 ? WHITE : RED, [p.ox, p.oz]); }
        a = p; n.tape++; }
    };
    const coneAt = (x, z, rot) => { const g = G(x, z), y = gy(x, z); box(g, x, y, z, 0.36, 0.04, 0.36, rot, ORANGE, null, true); cone(g, x, y + 0.03, z, 0.15, 0.68, 6, ORANGE, ORANGE, 0);
      cyl(g, x, y + 0.3, z, 0.1, 0.13, 6, WHITE, WHITE, 0.08); n.cones++; };
    const trafficCone = (p) => coneAt(p.x, p.z, p.rot);
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.7, 4, col, lite(col, 1.1), p.rot + PI / 4); n.canopies++;
    };
    const table = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.75, p.rot, WHITE, null, true);
      for (const d of [-0.8, 0.8]) box(g, p.x + p.tx * d, p.y - 0.02, p.z + p.tz * d, 0.05, 0.74, 0.6, p.rot, STEEL, null, true); };
    const extinguisher = (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.56, 6, RED, lite(RED, 1.1), 0.09); cyl(g, p.x, p.y + 0.54, p.z, 0.03, 0.08, 4, STEEL, STEEL, 0.03); };
    const bar = (g, x, y, z, nx, nz, col) => box(g, x, y, z, 0.22, 0.12, 1.1, Math.atan2(nz, nx), col, col === RED ? BLUE : RED, true);   // (a light bar: its length across the car)
    const jeep = (x, y, z, rot) => { parkedCar(G(x, z), x, y, z, rot, pick(JEEP), 3); n.vehicles++; };
    const policeCar = (x, y, z, rot) => { const g = G(x, z); parkedCar(g, x, y, z, rot, WHITE, 3); box(g, x, y + 0.72, z, 4.3, 0.14, 1.9, rot, RED, null, true);
      bar(g, x, y + 1.84, z, Math.cos(rot), Math.sin(rot), RED); n.vehicles++; };
    const rescue = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z);   // white van, a red band, a light bar
      parkedCar(g, p.x, y, p.z, rot, [0.92, 0.92, 0.9], 4); box(g, p.x, y + 0.8, p.z, 4.62, 0.18, 1.94, rot, RED, null, true);
      bar(g, p.x, y + 1.86, p.z, Math.cos(rot), Math.sin(rot), RED); n.vehicles++; };
    const toilet = (p) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox), col = [0.28, 0.5, 0.66];
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true); };
    const tank = (p) => { const g = G(p.x, p.z), y = lowY(p, 1) - 0.02;   // a water tank on a low stand
      box(g, p.x, y, p.z, 1.3, 0.5, 1.3, p.rot, STEEL, null, true); cyl(g, p.x, y + 0.5, p.z, 0.75, 1.5, 8, [0.22, 0.36, 0.58], [0.26, 0.42, 0.64], 0.75); };
    const scaffold = (p) => {   // a 2.5 m camera stand with its operator
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.1) - 0.05, H = 2.5 + p.y - y;
      for (const [u, v] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2, 0.1, 2, p.rot, [0.56, 0.47, 0.34], null, true);
      crowdPut(CR, p.x + p.ox * 0.2, y + H + 0.1, p.z + p.oz * 0.2, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1);
    };
    const digger = (p) => {   // a backhoe loader parked for the landslides (yellow, a pale cab, the front bucket down, the arm folded behind); no brand
      const g = G(p.x, p.z), r = p.rot, c = Math.cos(r), s = Math.sin(r), y = lowY(p, 2.2) + 0.02, YEL = [0.93, 0.7, 0.12], CAB = [0.78, 0.82, 0.84], TYRE = [0.32, 0.31, 0.3];
      const at = (u, v) => [p.x + u * c - v * s, p.z + u * s + v * c];
      for (const [u, v, rr] of [[-1.3, -0.95, 0.72], [-1.3, 0.95, 0.72], [1.25, -0.95, 0.5], [1.25, 0.95, 0.5]]) { const [x, z] = at(u, v); box(g, x, y, z, rr * 2, rr * 2, 0.45, r, TYRE, null, true); }
      { const [x, z] = at(0, 0); box(g, x, y + 0.55, z, 3.6, 0.7, 1.7, r, YEL, null, true); }
      { const [x, z] = at(1.25, 0); box(g, x, y + 1.25, z, 1.3, 0.55, 1.2, r, YEL, null, true); }
      { const [x, z] = at(-0.6, 0); box(g, x, y + 1.25, z, 1.4, 1.55, 1.5, r, CAB, YEL, true); }
      { const [x, z] = at(2.75, 0); box(g, x, y + 0.02, z, 0.6, 0.6, 2.3, r, YEL, null, true); }
      { const [x, z] = at(-2.35, 0); box(g, x, y + 0.9, z, 1.4, 0.3, 0.3, r - 0.9, YEL, null, true); }
      { const [x, z] = at(-2.6, 0); box(g, x, y + 0.1, z, 0.5, 0.6, 0.8, r, YEL, null, true); }
      n.digger++; n.vehicles++;
    };
    const group = (sa, sb, side, ex, k) => {   // a few people behind the tape (the village above the road)
      for (let j = 0; j < k; j++) { const p = pt(sa + (sb - sa) * (j + 0.5) / k + (R() - 0.5), side, ex + 0.8 + R() * 1.2); if (!free(p, 0.4, 2, 1.2)) continue;
        if (man(p.x, p.z, -p.ox, -p.oz, pick(K.fans), R() < 0.2 ? 3 : 0)) { n.people++; K.exclPush(p.x, p.z, 0.8); } } };
    // a steel barricade across a side road (2 m, two rails in red and white bands on two legs with feet), its length along (nx, nz)
    const barricade = (x, z, nx, nz) => {
      const g = G(x, z), y = gy(x, z), r = Math.atan2(nz, nx), rf = r + PI / 2;
      for (const u of [-0.95, 0.95]) { const lx = x + nx * u, lz = z + nz * u; box(g, lx, y - 0.04, lz, 0.05, 1.08, 0.05, r, STEEL, null, true); box(g, lx, y - 0.02, lz, 0.6, 0.06, 0.07, rf, STEEL, null, true); }
      for (const h of [0.5, 0.88]) for (let k = 0; k < 4; k++) { const u = -0.75 + k * 0.5; box(g, x + nx * u, y + h, z + nz * u, 0.5, 0.13, 0.04, r, k % 2 ? WHITE : RED, null, false); }
      n.barricades++;
    };
    const stopAt = (x, z, fx, fz, col, k) => { for (const o of [0, 0.7, -0.7, 1.4, -1.4]) { const px = x + fz * o, pz = z - fx * o;
      if (crowdPut(CR, px, gy(px, pz), pz, fx, fz, { col, staff: true, pose: 0 }, 1)) { n[k]++; return true; } } return false; };
    // the road shut where a side road meets it: d metres out along the way (from its first point, rev: from its last), the barricades
    // across it, cones before them, a policeman at the edge facing the side road's traffic; more with B and C
    const closure = (W, rev, d) => {
      const hw = WK[W[0]][0], q = wayAt(W, d, rev); if (!q) return;
      for (const u of [-1, 0, 1]) barricade(q.x + q.nx * u * (hw - 1.1), q.z + q.nz * u * (hw - 1.1), q.nx, q.nz);
      for (const u of [-1, 1]) coneAt(q.x + q.tx * 4 + q.nx * u * (hw - 0.7), q.z + q.tz * 4 + q.nz * u * (hw - 0.7), Math.atan2(q.tz, q.tx));
      stopAt(q.x + q.nx * (hw + 0.9) + q.tx * 1.5, q.z + q.nz * (hw + 0.9) + q.tz * 1.5, q.tx, q.tz, KHAKI, 'police');
      if (B) { const vx = q.x + q.tx * 13 + q.nx * hw * 0.45, vz = q.z + q.tz * 13 + q.nz * hw * 0.45, v = wayAt(W, d + 13, rev) || q;
        policeCar(vx, gy(vx, vz) + 0.02, vz, Math.atan2(-v.tz, -v.tx)); coneAt(q.x + q.tx * 4, q.z + q.tz * 4, Math.atan2(q.tz, q.tx)); }
      if (C) { stopAt(q.x - q.nx * (hw + 0.9) + q.tx * 2.5, q.z - q.nz * (hw + 0.9) + q.tz * 2.5, q.tx, q.tz, KHAKI, 'police');
        for (const e of [24, 31]) { const h = wayAt(W, d + e, rev); if (!h) continue; const x = h.x - h.nx * hw * 0.45, z = h.z - h.nz * hw * 0.45;
          parkedCar(G(x, z), x, gy(x, z) + 0.02, z, Math.atan2(-h.tz, -h.tx), pick(HELD), pick([0, 1, 3, 5])); n.vehicles++; } }
    };

    /* ---- the places ---- */
    const SH = (T.names || []).find(e => /^Ostri/.test(e.n)), hp = SH ? sStart + SH.d : null;   // the sharp bend
    const KM = (T.names || []).find(e => /^Kmetije/.test(e.n)), km = KM ? sStart + KM.d : null;   // the fields of the village above the road
    const cps = T.cpS.filter(s => s > sStart + 40 && s < sFin - 40);
    const posts = []; for (let s = sStart + 150; s < sFin - 60; s += C ? 220 : B ? 300 : 420) posts.push(s);

    // the side roads (js/world-killar-obcestje.js: WAYS): the hill road and its stretch east (both from the junction), the track past the road's end
    closure(WAYS[0], true, 22); closure(WAYS[1], false, 22); closure(WAYS[2], false, 34);
    { const sd = safe(sStart); if (sd) {   // the start: a policeman and a marshal by the line, the course jeep and the rescue van before it
      police(pt(sStart - 6, sd, 1.4)); marshal(pt(sStart + 8, sd, 1.4));
      for (const s of [-1, 1]) { if (noGo(sStart - 18, s)) continue; const p = pt(sStart - 18, s, 0.4); if (free(p, 0.4, 0.3, 1)) { claim(p, 0.4); trafficCone(p); } }
      const a = spot(sStart - 30, sStart - 80, sd, [4, 6, 9], 2.6, 3, 1.4); if (a) jeep(a.x, lowY(a, 2) + 0.02, a.z, a.rot);
      const b = spot(sStart - 40, sStart - 100, sd, [4, 6, 9], 2.6, 3, 1.4); if (b) rescue(b, b.rot);
      if (B) { const c = spot(sStart - 6, sStart - 40, sd, [3.5, 5, 7], 2, 2.5, 1.2); if (c) { canopy(c, TENTS[0]); table(pt(c.s, sd, c.ex - 1.6)); }
        tape(sStart - 40, sStart + 30, sd, 2.2); }
    } }
    if (hp != null) { const sd = safe(hp); if (sd) {   // the sharp bend: two marshals on the hillside, a camera above them with C
      marshal(pt(hp - 26, sd, 1.6)); marshal(pt(hp + 24, sd, 1.6));
      if (B) tape(hp - 26, hp - 12, sd, 3.2);
      if (C) { const s = spot(hp - 10, hp + 30, sd, [6, 8, 10], 1.5, 5, 1.6); if (s) scaffold(s); }
    } }
    for (const s of posts) { if (hp != null && Math.abs(s - hp) < 50) continue;   // the marshals' posts, on the hillside
      const sd = safe(s); if (!sd) continue; const p = spot(s, s + 30, sd, [1.6, 2.4], 0.5, 1.2, 1.2); if (!p) continue; marshal(p);
      if (B) { const e = pt(p.s - 2, sd, 0.9); if (free(e, 0.3, 0.6, 1.2)) { claim(e, 0.3); extinguisher(e); } }
      if (C) marshal(pt(p.s + 3, sd, 2.2)); }
    if (B) cps.forEach((s0) => { const sd = safe(s0 + 25); if (!sd) return; const c = spot(s0 + 16, s0 + 40, sd, [3.5, 5], 2, 2.5, 1.2);
      if (c) { canopy(c, pick(TENTS)); marshal(pt(c.s - 3, sd, 1.4)); }
      if (C) tape(s0 - 14, s0 + 12, sd, 2.2); });
    if (C && km != null) { const sd = safe(km); if (sd) { tape(km - 16, km + 16, sd, 2.4); group(km - 14, km + 14, sd, 2.4, 6); marshal(pt(km - 20, sd, 1.6)); } }
    if (C) { const a = sStart + 2560, b = sStart + 2740, sd = safe((a + b) / 2) || 1; const p = spot(a, b, sd, [5, 7, 9], 3, 4, 1.6) || spot(a, b, sd, [4, 6, 8, 11], 3, 3, 2.6) || (noGo((a + b) / 2, -sd) ? null : spot(a, b, -sd, [4, 6, 8], 3, 3, 2.6)); if (p) digger(p); }
    { const pad = K.padF, sd = pad ? pad.sd : safe(sFin) || 1;   // the finish: marshals and cones past the line, the rescue van by the car park
      for (const s of [-1, 1]) { if (noGo(sFin + 24, s)) continue; marshal(pt(sFin + 24, s, 1.6)); for (const d of [30, 36]) { const p = pt(sFin + d, s, 0.4); if (free(p, 0.4, 0.3, 1)) { claim(p, 0.4); trafficCone(p); } } }
      const r = spot(sFin + 40, sFin + 90, sd, [3.5, 5, 7], 2.6, 3, 1.4); if (r) rescue(r, r.rot);
      if (B) { const c = spot(sFin + 4, sFin + 40, sd, [3.5, 5], 2, 2.5, 1.2); if (c) canopy(c, TENTS[0]); tape(sFin - 40, sFin + 14, sd, 2.2); police(pt(sFin + 10, sd, 1.6)); }
      if (C) { for (let k = 0; k < 2; k++) { const t = spot(sFin + 20 + k * 3, sFin + 80, sd, [5, 7, 9], 0.8, 4, 1.2); if (t) toilet(t); }
        const w = spot(sFin + 30, sFin + 90, sd, [6, 8, 10], 1, 4, 1.2); if (w) tank(w);
        const c2 = spot(sFin + 10, sFin + 50, sd, [4, 6], 2, 2.5, 1.2); if (c2) canopy(c2, TENTS[1]);
        const r2 = spot(sFin + 50, sFin + 110, sd, [4, 6, 8], 2.6, 3, 1.4); if (r2) jeep(r2.x, lowY(r2, 2) + 0.02, r2.z, r2.rot + PI); }
    }
    return n;
  }
  CO.dan = function (K) { const opt = want(); return opt && K && K.T ? Object.assign(klDan(K, opt), { opt }) : null; };
  CO.dan.DAN = DAN;
})();
