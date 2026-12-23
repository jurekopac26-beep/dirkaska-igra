/* ===================================================================================================================================
   WORLD — Isuna, Bhutan: the stream under the road before the last houses, and its little bridge, from OpenStreetMap (21. 12. 2026),
   laid over the gore world js/world-isuna.js builds
   -----------------------------------------------------------------------------------------------------------------------------------
   How: World.ext.isuna is wrapped as in js/world-isuna-obcestje.js (whose helpers it uses): while it runs, World.gore.build gets this
   file's keepOut (no trees in the stream) and extra (its meshes) after its own.
   Drawn (OSM):
     the stream w560265854 (waterway=stream, no width tagged) from some 65 m up the slope on the left, under the road at about 3873 m of
     the race, along the road's right side and down to the Paro Chhu: water 1.5 m wide (assumed) in a bed of grey gravel with stones,
     on the ground as it is. It is cut at the asphalt of the road and of the side road there (def.sideRoads 3), where it runs under them;
     the bridge w615398503 (the road itself, bridge=yes, layer=1, about 24 m, no width, parapet nor material tagged): the stone parapet of its
     deck along the asphalt on both sides, from the stream's crossing to the bridge's end in OSM (the two are mapped some 10 m apart);
     left out across the side road's mouth.
       b) a low stone parapet, 50 cm (drawn, the user's choice of 21. 12. 2026; it has no collision, a car leaving the asphalt there drives through it),
       a) the edge alone, 14 cm high, c) the stream without the bridge's edge (World.isunaPotok.most, or ?isunaMost=a).
   All of it is scenery: no def.riverBeds nor def.bridges, so the ground, the driving, the physics and the barriers are unchanged.
   Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«), 21. 12. 2026
   =================================================================================================================================== */
(function () {
  'use strict';
  const KIT = typeof World !== 'undefined' && World.isunaObcestje && World.isunaObcestje.kit;
  if (!KIT || !World.api || !World.gore || !World.ext || typeof World.ext.isuna !== 'function') return;
  const API = World.api, { GB, clamp, vrGround, vrNear } = API, { hash, patch, resample, frame, sm, along, vergeY } = KIT;

  // ---- the data: x east, z south, metres from the track's origin (the start line) ----
  const STREAM = [-3422.8, 173.0, -3401.0, 170.1, -3368.1, 155.0, -3349.3, 142.5, -3342.9, 128.2, -3346.1, 114.7, -3352.5, 102.8, -3355.4, 89.0, -3355.4, 77.8, -3330.9, 57.5];   // w560265854
  const SM0 = 3867, SM1 = 3903;   // the bridge's edge, metres of the race: the stream's crossing (3873) to the end of w615398503
  const HW = 0.75, BED = 1.5, SOFT = 0.5, FADE = 8;   // half the water's width, half the bed's, its soft edge
  const WATER = [0.1, 0.14, 0.135], FOAM = [0.32, 0.37, 0.36], GRAVEL = [0.27, 0.25, 0.21], STONE = [0.5, 0.49, 0.46], EDGE = [0.6, 0.58, 0.54];
  const KERB = { a: [0.14, 0.32], b: [0.5, 0.4] };   // the bridge's edge: its height and width (the water ends at its outer face)
  const q = typeof location !== 'undefined' && /[?&]isunaMost=([abc])/.exec(location.search);
  const CO = World.isunaPotok = { most: q ? q[1] : 'b', stats: null };

  // OSM's few points as a stream runs: every corner cut twice (Chaikin), its ends kept
  const bends = (L) => { for (let t = 0; t < 2; t++) { const o = [L[0], L[1]];
    for (let k = 0; k + 3 < L.length; k += 2) { const ax = L[k], az = L[k + 1], bx = L[k + 2], bz = L[k + 3]; o.push(ax * 0.75 + bx * 0.25, az * 0.75 + bz * 0.25, ax * 0.25 + bx * 0.75, az * 0.25 + bz * 0.75); }
    o.push(L[L.length - 2], L[L.length - 1]); L = o; } return L; };
  const LINE = bends(STREAM);

  // the visible surface at (x, z): near the road (out to 1.9 m past the barrier line) the higher of the verge and the ground, else the ground;
  // across a side road's mouth (the barrier open, T.gap) the verge has no ditch, it lies at the surface driven on (js/world-vrsic.js stubVerge)
  const QL = {};
  const surf = (x, z) => {
    const nr = vrNear(x, z), g = vrGround(x, z); if (nr.i < 0) return g;
    const T = API.T, i = nr.i, side = nr.lat > 0 ? 1 : -1, o = Math.abs(nr.lat);
    if (o >= (side > 0 ? T.br[i] : T.bl[i]) + 1.9) return g;
    const G = T.gap && T.gap[side > 0 ? 1 : 0], v = vergeY(T, i, side, o) + nr.hn - T.hy[i];
    return G && (G[i - 1] || G[i] || G[i + 1]) ? Math.max(g, v, T.yAt(T.queryLook(x, z, i, QL)) - 0.03) : Math.max(g, v);
  };
  // on a side road's asphalt or shoulder (m: metres more)
  const onStub = (x, z, m) => {
    for (const S of API.T.stubs || []) { if (!S.x) continue;
      for (let j = 0; j + 1 < S.n; j++) { const dx = S.x[j + 1] - S.x[j], dz = S.z[j + 1] - S.z[j], t = clamp(((x - S.x[j]) * dx + (z - S.z[j]) * dz) / (dx * dx + dz * dz || 1), 0, 1);
        if (Math.hypot(x - S.x[j] - dx * t, z - S.z[j] - dz * t) < (S.w || 2.4) + m) return true; } }
    return false;
  };

  function keepOut(push) { along(LINE, 3, 1e9, (x, z) => push(x, z, BED + 1.2)); }

  function stream(ctx, st) {
    const T = API.T, R0 = (T.w || 4.6) + (CO.most === 'c' ? 0.05 : KERB[CO.most][1] + 0.08), Q = resample(LINE, 1), n = Q.length / 2, F = frame(Q), blds = ctx.blds || [];
    const inBld = (x, z) => { for (const b of blds) { const dx = x - b.x, dz = z - b.z, c = Math.cos(b.ang || 0), s = Math.sin(b.ang || 0);
      if (Math.abs(c * dx + s * dz) < b.L / 2 + BED && Math.abs(-s * dx + c * dz) < b.W / 2 + BED) return true; } return false; };
    const road = (x, z) => { const nr = vrNear(x, z); return nr.i >= 0 && nr.d < R0; }, cut = (x, z) => road(x, z) || onStub(x, z, 0.1);
    const OF = [-BED - SOFT, -BED, -HW, 0, HW, BED, BED + SOFT], rows = [], g = new GB(true, true);
    for (let k = 0; k < n; k++) {
      const x = Q[2 * k], z = Q[2 * k + 1], f = F[k]; if (cut(x, z) || inBld(x, z)) { rows.push(null); continue; }
      const aL = sm(Math.min(k, n - 1 - k) / FADE), p = [], cl = [], uv = [], wob = (patch(x * 2.2, z * 2.2) - 0.5) * 0.7;   // (the banks are not ruled lines)
      const dir = k > 0 && cut(Q[2 * k - 2], Q[2 * k - 1]) ? 1 : k + 1 < n && cut(Q[2 * k + 2], Q[2 * k + 3]) ? -1 : 0;   // (next to a cut: which way is on)
      for (let c = 0; c < OF.length; c++) {
        const o = (OF[c] + wob) * f.mi; let vx = x + f.nx * o, vz = z + f.nz * o;
        // at the asphalt: a vertex on it moves in towards the middle, to its edge; the last row is drawn out along the stream to the edge
        if (cut(vx, vz)) { let e = o; for (let m = 0; m < 40 && Math.abs(e) > 0.05 && cut(vx, vz); m++) { e *= 0.9; vx = x + f.nx * e; vz = z + f.nz * e; } }
        else if (dir) { const ux = f.tx * dir * 0.1, uz = f.tz * dir * 0.1; for (let m = 0; m < 30 && !cut(vx - ux, vz - uz); m++) { vx -= ux; vz -= uz; } }
        const w = c >= 2 && c <= 4, h = hash(k, c + 7), t = 0.85 + 0.3 * h, a = c === 0 || c === 6 ? 0 : 1;
        const fo = w && h > 0.86 ? 0.6 : 0, C = w ? WATER.map((v, i) => (v + (FOAM[i] - v) * fo)) : GRAVEL.map(v => v * t);
        p.push([vx, surf(vx, vz) + 0.05, vz]); cl.push([C[0], C[1], C[2], a * aL]); uv.push([OF[c] / 3, k / 3]);
      }
      rows.push({ p, cl, uv, x, z });
      if (ctx.CR && typeof ctx.CR.avoid === 'function' && k % 2 === 0) ctx.CR.avoid(x, z, BED + 0.4);
      // stones along the water, off the verge one can drive on
      const nr = vrNear(x, z), i = nr.i, far = i < 0 || Math.abs(nr.lat) > (nr.lat > 0 ? T.br[i] : T.bl[i]) + 0.8;
      if (far && aL > 0.9) for (const [sd, q] of [[1, 0], [-1, 0], [1, 300], [-1, 300]]) {   // (both banks lined with stones, so the bank reads from the road: popis #2098, najdba 16; what the real bank is made of is not known)
        const e = k + q + (sd > 0 ? 0 : 150); if (hash(e, 91) < (q ? 0.5 : 0.12)) continue;
        const o = sd * (q ? BED - 0.1 + 0.6 * hash(e, 93) : HW + 0.1 + 0.4 * hash(e, 93)), r = (q ? 0.14 : 0.2) + 0.3 * hash(e, 94), sx = x + f.nx * o, sz = z + f.nz * o;
        if (!cut(sx, sz)) { stone(ctx.scen.get(sx, sz), sx, surf(sx, sz), sz, r, e); st.stones++; }
      }
    }
    for (let k = 1; k < n; k++) {
      const a = rows[k - 1], b = rows[k]; if (!a || !b) continue;
      for (let c = 0; c + 1 < OF.length; c++) g.quadUp(a.p[c], b.p[c], b.p[c + 1], a.p[c + 1], [a.cl[c], b.cl[c], b.cl[c + 1], a.cl[c + 1]], [a.uv[c], b.uv[c], b.uv[c + 1], a.uv[c + 1]]);
      st.streamM++;
    }
    if (g.empty) return;
    // lit as the slope lies over some 4 m, not facet by facet: the verge's little steps would show as light and dark blocks in the water
    const geo = g.geometry(), ps = geo.attributes.position, no = geo.attributes.normal;
    for (let i = 0; i < ps.count; i++) { const x = ps.getX(i), z = ps.getZ(i), dx = (vrGround(x - 2, z) - vrGround(x + 2, z)) / 4, dz = (vrGround(x, z - 2) - vrGround(x, z + 2)) / 4, l = Math.hypot(dx, 1, dz); no.setXYZ(i, dx / l, 1 / l, dz / l); }
    const m = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ map: API.vrGritTex(), vertexColors: true, shininess: 40, specular: 0x1c2226, transparent: true, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'stream'; m.renderOrder = 1; ctx.root.add(m);
  }
  function stone(g, x, y, z, r, k) {   // a five-sided block, its foot in the ground
    const P = [], N = 5, top = [x, y + r * 0.85, z], c = 0.8 + 0.35 * hash(k, 95), A = STONE.map(v => v * c), B = STONE.map(v => v * c * 0.7), ins = [x, y, z];
    for (let j = 0; j < N; j++) { const a = (j + 0.5 * hash(k, j + 60)) / N * Math.PI * 2, e = r * (0.8 + 0.5 * hash(k, j + 70)); P.push([Math.cos(a) * e, Math.sin(a) * e]); }
    for (let j = 0; j < N; j++) {
      const a = P[j], b = P[(j + 1) % N], a0 = [x + a[0], y - 0.1, z + a[1]], b0 = [x + b[0], y - 0.1, z + b[1]], a1 = [x + a[0] * 0.75, y + r * 0.55, z + a[1] * 0.75], b1 = [x + b[0] * 0.75, y + r * 0.55, z + b[1] * 0.75];
      g.quadO(a0, b0, b1, a1, B, ins, null, [B, B, A, A]); g.triO(a1, b1, top, A, ins, A, A);
    }
  }

  // the bridge's edge: a stone kerb (a) or parapet (b) along the asphalt, its rows at the road's own samples
  function bridge(ctx, st) {
    if (CO.most === 'c') return;
    const T = API.T, [H, W] = KERB[CO.most], i0 = Math.round((SM0 + T.startS) / T.ds), i1 = Math.round((SM1 + T.startS) / T.ds);
    for (const side of [1, -1]) {
      const R = [], C = [];
      for (let i = i0; i <= i1; i++) {
        const e = (T.wAt ? T.wAt(i) : T.w) + 0.12, at = (o, y) => [T.px[i] + T.nx[i] * side * o, T.hy[i] + y, T.pz[i] + T.nz[i] * side * o], c = at(e, 0);
        R.push(onStub(c[0], c[2], 2.2) ? null : [at(e, -0.3), at(e, H), at(e + W, H), at(e + W, -0.5)]); C.push(0.88 + 0.2 * hash(i, side + 5));
      }
      for (let k = 0; k < R.length; k++) {
        const A = R[k], B = R[k + 1]; if (!A) continue;
        const nb = B || R[k - 1]; if (!nb) continue;
        const g = ctx.scen.get(A[0][0], A[0][2]), E1 = EDGE.map(v => v * C[k]), E2 = STONE.map(v => v * C[k] * 0.85), ins = [(A[0][0] + nb[2][0]) / 2, A[0][1], (A[0][2] + nb[2][2]) / 2];
        if (B) { g.quadO(A[0], B[0], B[1], A[1], E2, ins); g.quadO(A[1], B[1], B[2], A[2], E1, ins); g.quadO(A[2], B[2], B[3], A[3], E2, ins); st.edgeM += T.ds; }
        if (!B || !R[k - 1]) g.quadO(A[0], A[1], A[2], A[3], E2, ins);   // (its ends)
      }
    }
  }

  function extra(ctx) {
    const st = CO.stats = { most: CO.most, streamM: 0, stones: 0, edgeM: 0 };
    if (!ctx || !ctx.scen || !ctx.root) return;
    stream(ctx, st); bridge(ctx, st);
  }

  // ---- the hook (as js/world-isuna-obcestje.js) ----
  const ext = World.ext, baseExt = ext.isuna;
  ext.isuna = function () {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      const S2 = Object.assign({}, S, {
        keepOut: (push) => { if (typeof S.keepOut === 'function') S.keepOut(push); keepOut(push); },
        extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx); return r; },
      });
      return build.call(this, sc, tx, op, S2);
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
