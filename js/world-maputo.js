/* =========================================================================
   WORLD — Maputo, Mozambik (theme 'maputo'): the permanent circuit by the bay in the KaMaxaquene quarter of Maputo, its own parts on the
   shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.maputo) goes on API.rbLook;
   World.ext.maputo builds it with World.ext.rbring. The track: docs/proge/maputo.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.fl, LK.colMod): the quarter's low houses packed round the circuit (def.sk.hs:
   OpenStreetMap's outlines, cement-grey, whitewashed and pastel walls, flat roofs and low pitched roofs of zinc sheet, some rusty; two
   storeys here and there), the buildings by the paddock (def.sk.bld), the sandy streets of the quarter (def.sk.st: pale packed sand, a few
   paved), the coast road and the street to the north (def.sk.mar), the kart track and the infield's link roads (def.sk.kart), the service
   roads (def.sk.svc), the sports courts by the paddock (def.sk.pad: blue courts in their fences), the bay to the south-east (def.sk.sea:
   its level and the outline of the water, Copernicus DEM's sea) with the surf on the beach, the trees of the coastal flat (coconut palms,
   casuarinas, mango trees, bushes: mpTreeGeo), the pale dry grass of the winter with the bare sand in the yards and on the beach, the
   low coast across the bay on the horizon (def.far: Riverside's rsFar), the Mozambican flag among the fans' flags. Only place names on its
   boards (no names of the circuit, its people, races, clubs or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { Chunks, GB, NRC, RB, TAU, addShore, box, clamp, cyl, ico, lerp, nrDem, nrDist, nrGH, nrGround, nrLCf, nrNear, puff, rng, shoreBand, sstep, waterMat, waterline } = API;
  // the text boards: place names (the city, the country, the circuit's quarter and its neighbours, the beach to the north, the city across
  // the river, the town across the bay, the island at the bay's mouth, the coast road), the grandstand's name (def.stands), the start
  // line's, the DRS boards
  const MP_BAN = [['MAPUTO', '#00785a', '#fff', '#fcd116'], ['MOÇAMBIQUE', '#d21034', '#fff', '#fcd116'], ['START · FINIS', '#1d3a34', '#fff', '#fcd116'],
    ['POLANA', '#1f6f8b', '#fff', '#fff'], ['KAMAXAQUENE', '#00785a', '#fff', '#fff'], ['COSTA DO SOL', '#1f6f8b', '#fff', '#fcd116'], ['MATOLA', '#8a2b1f', '#fff', '#fff'],
    ['KATEMBE', '#0f3d5e', '#fff', '#fcd116'], ['INHACA', '#1f6f8b', '#fff', '#fff'], ['MARGINAL', '#0f3d5e', '#fff', '#d21034'], ['DRS', '#101114', '#fff', '#39c84a']];
  const MP_AT = { num: 0, brake: 12, ban: 15, rbr: 15, spielberg: 16 };   // atlas cells: the 12 turn numbers, the braking boards, the banners
  const MP_SHIRTS = [[0.95, 0.95, 0.93], [0.82, 0.1, 0.15], [0.98, 0.78, 0.12], [0.08, 0.5, 0.36], [0.16, 0.2, 0.36], [0.42, 0.44, 0.48], [0.12, 0.42, 0.62],
    [0.93, 0.55, 0.16], [0.6, 0.2, 0.42], [0.55, 0.42, 0.3], [0.9, 0.9, 0.86], [0.2, 0.62, 0.7]];   // the fans' shirts by the bay: white, the flag's red, yellow and green, navy, grey, bright prints
  // the Mozambican flag: green, black, yellow across with white borders, the red triangle at the hoist (stepped; the emblem left out)
  const MZ_G = [0.0, 0.47, 0.35], MZ_W = [0.96, 0.96, 0.95], MZ_K = [0.1, 0.1, 0.1], MZ_Y = [0.99, 0.82, 0.09], MZ_R = [0.82, 0.06, 0.2];
  const MZ = { grid: [[0, 0.16, 0.32, 1], [0, 0.31, 0.35, 0.65, 0.69, 1], [[MZ_R, MZ_G, MZ_G], [MZ_R, MZ_R, MZ_W], [MZ_R, MZ_R, MZ_K], [MZ_R, MZ_R, MZ_W], [MZ_R, MZ_Y, MZ_Y]]] };

  // ---- the trees (unit height 1, instanced; LK.woods): 0 a coconut palm (a tall thin trunk bowed toward the sea, a crown of long drooping
  //      fronds), 1 a casuarina (a straight thin trunk, a narrow loose crown of grey-green needles in tufts up the stem), 2 a mango tree (a
  //      short thick trunk, a dense round dark crown down to near the ground), 3 a bush of the coastal scrub; far from the road (k >= 4) plainer ----
  function mpTreeGeo(kind, far) {
    const g = new GB(), R = rng(9151 + kind * 11 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.55, 0.5, 0.42], barkD = [0.44, 0.39, 0.32];
    if (kind === 0) {
      const bow = 0.1, seg = far ? 2 : 5, bx = (y) => bow * y * y;
      for (let s = 0; s < seg; s++) { const y0 = 0.92 * s / seg, y1 = 0.92 * (s + 1) / seg; cyl(g, bx(y0), y0, 0, 0.022 - 0.006 * s / seg, y1 - y0 + 0.01, far ? 3 : 5, s % 2 ? bark : barkD, null, 0.022 - 0.006 * (s + 1) / seg); }
      const cx = bx(0.92), n = far ? 7 : 11, fr = [0.4, 0.52, 0.2], frD = [0.27, 0.36, 0.14];
      for (let f = 0; f < n; f++) {
        const a = f / n * TAU + (R() - 0.5) * 0.35, c = Math.cos(a), sn = Math.sin(a), up = f % 3 ? 0 : 0.06, L = 0.34 + R() * 0.1, dr = 0.22 + R() * 0.08 - up;
        const B = [cx + c * 0.015, 0.93, sn * 0.015], M = [cx + c * L * 0.45, 0.99 + up, sn * L * 0.45], Tp = [cx + c * L, 0.93 - dr, sn * L], w = 0.05 + R() * 0.015;
        const Ml = [M[0] - sn * w, M[1] - 0.015, M[2] + c * w], Mr = [M[0] + sn * w, M[1] - 0.015, M[2] - c * w];
        for (const [p, q, r] of [[B, Mr, M], [B, M, Ml], [M, Mr, Tp], [M, Tp, Ml]]) { g.tri(p, q, r, fr); g.tri(p, r, q, frD); }
      }
      if (!far) for (let q = 0; q < 4; q++) { const a = q / 4 * TAU + 0.3; ico(g, cx + Math.cos(a) * 0.025, 0.9, Math.sin(a) * 0.025, 0.018, 1, [0.5, 0.42, 0.16], R, 0.2); }   // (the coconuts)
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.022, 0.97, far ? 3 : 5, barkD, null, 0.008);
      const GG = [[0.33, 0.4, 0.3], [0.38, 0.45, 0.33], [0.29, 0.36, 0.27]], T = far ? 3 : 6;
      for (let q = 0; q < T; q++) {   // (tufts up the stem, narrowing to the top: a loose, see-through spire)
        const t = q / (T - 1), y = 0.3 + 0.62 * t, r = lerp(0.2, 0.08, t), a = q * 2.4, o = (1 - t) * 0.06;
        puff(g, Math.cos(a) * o, y, Math.sin(a) * o, r, 1.25, GG[q % 3], R, 0.32, 0.5, 1.1, !far);
      }
    } else if (kind === 2) {
      cyl(g, 0, -0.02, 0, 0.07, 0.34, far ? 4 : 6, barkD, null, 0.055);
      const LF = [[0.16, 0.3, 0.12], [0.2, 0.35, 0.14], [0.14, 0.27, 0.11], [0.18, 0.33, 0.13]];
      const cl = far ? [[0, 0.58, 0, 0.46, 0.78]]
        : [[0, 0.56, 0, 0.42, 0.8], [0.22, 0.5, 0.1, 0.3, 0.75], [-0.2, 0.52, -0.12, 0.3, 0.75], [0.06, 0.5, -0.24, 0.28, 0.75], [-0.08, 0.5, 0.24, 0.28, 0.75], [0.02, 0.78, 0.02, 0.3, 0.7]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, LF[q % 4], R, 0.16, 0.5, 1.08, !far));
    } else {
      const cl = far ? [[0, 0.45, 0, 0.5, 0.8]] : [[0.1, 0.42, 0.06, 0.42, 0.8], [-0.15, 0.38, -0.05, 0.38, 0.8], [0.04, 0.48, -0.17, 0.34, 0.8]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, q % 2 ? [0.32, 0.38, 0.2] : [0.37, 0.42, 0.23], R, 0.28, 0.55, 1.08, false));
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // on the land cover (0 the sandy grass, 1 the trees, 2 the scrub, 3 the houses and the yards): the groves casuarinas and palms with mango
  // trees and bushes; the scrub bushes, a casuarina here and there; lone palms and casuarinas on the open flat; palms and mango trees in the yards
  const MP_WOODS = {
    n: 4, geo: (k) => mpTreeGeo(k % 4, k >= 4), cr: [0.3, 0.2, 0.46, 0.42], p: [0.045, 0.55, 0.3, 0.1],   // (lone palms, casuarinas and bushes on the open sandy grass; palms and mangos in the yards)
    pick(cl, R, far) {
      const r = R(), r2 = R(), r3 = R();
      const sp = cl === 1 ? (r < 0.4 ? 1 : r < 0.7 ? 0 : r < 0.88 ? 2 : 3) : cl === 2 ? (r < 0.82 ? 3 : r < 0.94 ? 1 : 0) : cl === 3 ? (r < 0.55 ? 0 : r < 0.9 ? 2 : 1) : r < 0.35 ? 0 : r < 0.6 ? 1 : 3;
      let h = sp === 0 ? 11 + r2 * 8 : sp === 1 ? 12 + r2 * 9 : sp === 2 ? 7 + r2 * 5 : 1.3 + r2 * 1.7; if (far) h *= 1.05;
      return [sp, h, h * (sp === 0 ? 0.38 + r3 * 0.1 : sp === 1 ? 0.3 + r3 * 0.08 : sp === 2 ? 1.05 + r3 * 0.25 : 1.3 + r3 * 0.4)];
    },
  };

  // ---- the ways round the circuit (OSM's lines as ribbons on the ground, three points across every 4 m, 8 cm over the terrain and drawn
  //      over it; not inside the barriers nor within 4 m past them, the trees and the people off them). lay: the ways that cross or share a line lie in
  //      layers, the paved ones over the sandy, or the two flicker through each other ----
  const mpLines = (S, hd) => { const o = []; for (let k = 0; k < S.length;) { const h = hd ? S[k] : 0, n = S[k + hd], p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + hd + q * 2], S[k + 2 + hd + q * 2]]); k += 1 + hd + n * 2; o.push({ h, p }); } return o; };
  function mpWays({ root, exclPush, CR }, lines, hw, col, map, name, st, lay) {
    const rb = new RB(true);
    for (const { h, p } of lines) {
      const HW = typeof hw === 'function' ? hw(h) : hw, n = p.length; if (n < 2) continue;
      const pts = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
      pts.push(p[n - 1]);
      let prev = -1, along = 0;
      for (let q = 0; q < pts.length; q++) {
        const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 4 + HW) { prev = -1; continue; }
        const nx = -dz / dl, nz = dx / dl, row = [-HW, 0, HW].map(o => { const px = x + nx * o, pz = z + nz * o; return [px, nrGround(px, pz) + 0.08 + lay * 0.02, pz]; });
        const r = rb.row(row, [col, col, col], row.map((e, j) => [j * HW / 4, along / 4]));
        if (prev >= 0) rb.link(prev, r, 0, 2); prev = r;
        if (q % 2 === 0) { exclPush(x, z, HW + 1.2); if (nn.i >= 0 && nn.dd < 70) CR.avoid(x, z, HW + 0.5); }
        st.road += 4;
      }
    }
    if (rb.empty) return;
    const m = new THREE.Mesh(rb.geometry(), new THREE.MeshLambertMaterial({ map, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2 - lay, polygonOffsetUnits: -4 - lay * 4 }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m);
  }

  // ---- the quarter's houses (def.sk.hs: OSM's outlines as oriented boxes, [x, z, length, width in dm, angle in degrees]): single-storey
  //      houses of cement block, plastered and painted or bare grey, their roofs of zinc sheet low-pitched or flat behind a parapet; the
  //      bigger ones two storeys; the colours from the hash of where they stand (no draw of the builder's random numbers). In their own
  //      chunks (512 m: about 14 draws), casting no shadow; past 250 m from the track flat-topped (fewer vertices) ----
  const mpHs = (x, z) => { const s = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return s - Math.floor(s); };
  const MP_WALL = [[0.78, 0.78, 0.75], [0.7, 0.7, 0.68], [0.93, 0.92, 0.88], [0.95, 0.94, 0.9], [0.93, 0.8, 0.78], [0.95, 0.88, 0.6], [0.74, 0.84, 0.9], [0.86, 0.72, 0.52], [0.82, 0.86, 0.74]];
  const MP_ROOF = [[0.62, 0.64, 0.66], [0.55, 0.57, 0.6], [0.7, 0.72, 0.74], [0.6, 0.42, 0.3], [0.52, 0.38, 0.28], [0.66, 0.6, 0.54]];
  const MP_FLAT = [0.72, 0.72, 0.7];
  function mpHouses({ root, exclPush, CR }, sk, st) {
    if (!sk.hs) return;
    const bin = atob(sk.hs), dv = new DataView(new ArrayBuffer(bin.length)); for (let k = 0; k < bin.length; k++) dv.setUint8(k, bin.charCodeAt(k));
    const n = bin.length / 10, ch = new Chunks(512);
    for (let k = 0; k < n; k++) {
      const x = dv.getInt16(k * 10, true) / 10, z = dv.getInt16(k * 10 + 2, true) / 10, L = dv.getInt16(k * 10 + 4, true) / 10, W = dv.getInt16(k * 10 + 6, true) / 10, deg = dv.getInt16(k * 10 + 8, true);
      const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 6) continue;   // (none on the track's verges)
      const rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), A = L * W, hq = mpHs(x, z), hr = mpHs(z + 31.7, x - 7.3);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const h = A < 25 ? 2.4 : A < 120 ? 2.9 : A < 300 ? (hq < 0.2 ? 6.2 : 3.4) : 6.5, wall = MP_WALL[Math.floor(hq * MP_WALL.length)], g = ch.get(x, z);
      const far = nn.i < 0 || nn.dd > 250, pitched = !far && A < 300 && hr < 0.62;   // (the rest flat behind a parapet: grey cement)
      box(g, x, y - 0.3, z, L, h + 0.3, W, rot, wall, pitched ? wall : MP_FLAT, true);
      if (pitched) {   // a low roof of zinc sheet over the long side, its gables the wall's colour, a little eave
        const roof = MP_ROOF[Math.floor(hr / 0.62 * MP_ROOF.length)], e = 0.25, hl = L / 2 + e, hw = W / 2 + e, rh = Math.min(1.1, W * 0.12) + 0.15, yt = y + h;
        const P = (lx, ly, lz) => [x + lx * c - lz * s, yt + ly, z + lx * s + lz * c], inn = [x, yt - 1, z];
        const a0 = P(-hl, 0, -hw), a1 = P(hl, 0, -hw), b0 = P(-hl, rh, 0), b1 = P(hl, rh, 0), c0 = P(-hl, 0, hw), c1 = P(hl, 0, hw);
        g.quadO(a0, a1, b1, b0, roof, inn); g.quadO(c0, c1, b1, b0, roof.map(v => v * 0.9), inn);
        g.triO(P(-L / 2, 0, -W / 2), P(-L / 2, 0, W / 2), P(-L / 2, rh, 0), wall, inn); g.triO(P(L / 2, 0, -W / 2), P(L / 2, 0, W / 2), P(L / 2, rh, 0), wall, inn);
      }
      exclPush(x, z, Math.hypot(L, W) / 2 + 0.8); if (!far && nn.dd < 90) CR.avoid(x, z, Math.hypot(L, W) / 2 + 0.5);
      st.houses++;
    }
    ch.addTo(root, new THREE.MeshLambertMaterial({ vertexColors: true }), false, true);
  }

  // ---- the sports courts by the paddock (def.sk.pad: OSM's outlines): a blue artificial surface with its white lines, a fence of posts and
  //      rails round it ----
  function mpCourts({ scen, exclPush, CR }, sk, st) {
    for (const { p } of mpLines(sk.pad || [], 0)) {
      if (p.length < 4) continue; const q = p.slice(0, 4), g = scen.get(q[0][0], q[0][1]);
      let y = 1e9; for (const [x, z] of q) y = Math.min(y, nrGround(x, z)); y += 0.06;
      const V = q.map(([x, z]) => [x, y, z]), cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2;
      g.quadUp(V[0], V[1], V[2], V[3], [[0.2, 0.44, 0.74], [0.2, 0.44, 0.74], [0.18, 0.42, 0.72], [0.18, 0.42, 0.72]]);
      const m0 = [(q[0][0] + q[1][0]) / 2, (q[0][1] + q[1][1]) / 2], m1 = [(q[2][0] + q[3][0]) / 2, (q[2][1] + q[3][1]) / 2], m2 = [(q[1][0] + q[2][0]) / 2, (q[1][1] + q[2][1]) / 2], m3 = [(q[3][0] + q[0][0]) / 2, (q[3][1] + q[0][1]) / 2];
      const [la, lb] = Math.hypot(m0[0] - m1[0], m0[1] - m1[1]) < Math.hypot(m2[0] - m3[0], m2[1] - m3[1]) ? [m0, m1] : [m2, m3];   // (the net across the short way)
      box(g, (la[0] + lb[0]) / 2, y, (la[1] + lb[1]) / 2, Math.hypot(lb[0] - la[0], lb[1] - la[1]), 0.9, 0.05, Math.atan2(lb[1] - la[1], lb[0] - la[0]), [0.2, 0.22, 0.24], null, true);
      for (let k = 0; k < 4; k++) {
        const [ax, az] = q[k], [bx, bz] = q[(k + 1) % 4], l = Math.hypot(bx - ax, bz - az), rot = Math.atan2(bz - az, bx - ax), np = Math.max(1, Math.round(l / 3));
        box(g, (ax + bx) / 2, y + 2.9, (az + bz) / 2, l, 0.08, 0.08, rot, [0.4, 0.42, 0.44], null, false);   // (the top rail)
        box(g, (ax + bx) / 2, y + 0.02, (az + bz) / 2, l, 0.03, 0.12, rot, [0.96, 0.96, 0.95], null, true);   // (the line along the edge)
        for (let t = 0; t < np; t++) { const u = t / np; box(g, lerp(ax, bx, u), y, lerp(az, bz, u), 0.08, 3, 0.08, rot, [0.36, 0.38, 0.4], null, true); }
      }
      exclPush(cx, cz, Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]) / 2 + 1.5); CR.avoid(cx, cz, Math.hypot(q[2][0] - q[0][0], q[2][1] - q[0][1]) / 2 + 1);
      st.courts++;
    }
  }

  // ---- the bay (def.sk.sea: y its level, p the outline of the water, closed): one flat mesh of the outline (the terrain hides it where it
  //      stands above the water), the surf along the beach (the band at the waterline of the terrain grid); the trees and the people off the
  //      water and the beach ----
  function mpSea({ root, tex, exclPush, out }, st) {
    const S = (API.T.def.sk || {}).sea, G = API.NR && API.NR.G; if (!S || !S.p || !G) return;
    const Y = S.y, WO = { len: 2.2, amp: 0.9, refl: 0.45, shal: 0.9, lap: 1, surf: 0.7 };
    const pts = []; for (let k = 0; k + 1 < S.p.length; k += 2) pts.push(new THREE.Vector2(S.p[k], S.p[k + 1]));
    const tris = THREE.ShapeUtils.triangulateShape(pts, []), pos = [], nor = [], uv = [];
    for (const t of tris) for (const i of t) { const v = pts[i]; pos.push(v.x, Y, v.y); nor.push(0, 1, 0); uv.push(v.x / 22, -v.y / 22); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    for (let k = 0; k < pos.length; k += 9) { const ax = pos[k + 3] - pos[k], az = pos[k + 5] - pos[k + 2], bx = pos[k + 6] - pos[k], bz = pos[k + 8] - pos[k + 2]; if (az * bx - ax * bz < 0) { for (let j = 0; j < 3; j++) { const t = pos[k + 3 + j]; pos[k + 3 + j] = pos[k + 6 + j]; pos[k + 6 + j] = t; } } }   // (all facing up)
    geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere();
    const sea = new THREE.Mesh(geo, waterMat(tex, Object.assign({ color: 0x5a9fae }, WO))); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); sea.name = 'maputo bay'; root.add(sea);
    out.dyn.water = tex.water;
    addShore(root, shoreBand(G.x0, G.z0, G.x0 + (G.nx - 1) * NRC, G.z0 + (G.nz - 1) * NRC, Y + 0.015, waterline(nrGH, G.x0, G.z0, NRC, 0, G.nx - 1, 0, G.nz - 1, Y), 22, { F: 4 }), sea.material, WO);
    for (let j = 0; j < G.nz; j += 3) for (let i = 0; i < G.nx; i += 3) {
      const x = G.x0 + i * NRC, z = G.z0 + j * NRC; if (nrGH(i, j) < Y + 0.8 && nrDist(x, z) < 320) { exclPush(x, z, NRC * 2.3); st.sea++; }
    }
  }

  // the horizon (def.far, Riverside's rsFar): the bay's blue, the low coast across it green-grey with the scrub and the mangroves, the
  // city's ridge to the south-west, in the haze off the Indian Ocean
  const mpFarCol = (h, d) => {
    const c = h < 1.5 ? [0.36, 0.53, 0.6] : h < 25 ? [0.42, 0.45, 0.32] : h < 60 ? [0.4, 0.42, 0.34] : [0.36, 0.4, 0.3], f = (1 - Math.exp(-d / 18000)) * 0.88;
    return c.map((v, k) => lerp(v, [0.8, 0.85, 0.88][k], f));
  };

  // LK.extra: the ways, the buildings by the paddock (OSM's outlines as boxes: white and pale grey render, grey roofs), the houses, the
  // courts, the bay, the horizon; before the crowds and the trees, which keep clear of them
  function mpExtra(o) {
    const { scen, exclPush, CR, out, tex } = o, sk = API.T.def.sk || {}, R = rng(9157), st = { road: 0, buildings: 0, houses: 0, courts: 0, sea: 0, far: 0 };
    const ASPH = [0.9, 0.9, 0.92], SAND = [1.02, 0.92, 0.78];
    mpWays(o, mpLines(sk.mar || [], 1), (k) => (k === 0 ? 3.6 : k === 1 ? 3.5 : 2.5), ASPH, tex.asphalt, 'maputo coast road', st, 4);
    mpWays(o, mpLines(sk.kart || [], 0), 4, [0.86, 0.86, 0.88], tex.asphalt, 'maputo kart track', st, 3);
    mpWays(o, mpLines(sk.svc || [], 0), 2.5, ASPH, tex.asphalt, 'maputo service roads', st, 1);
    const STR = mpLines(sk.st || [], 1);
    mpWays(o, STR.filter(w => w.h), 2.5, [0.82, 0.82, 0.84], tex.asphalt, 'maputo paved streets', st, 2);
    mpWays(o, STR.filter(w => !w.h), 1.9, SAND, tex.sand, 'maputo sandy streets', st, 0);
    const b6 = sk.bld || [], WALL = [[0.94, 0.93, 0.9], [0.86, 0.86, 0.84]], ROOF = [[0.58, 0.6, 0.62], [0.68, 0.7, 0.72]];
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, WALL[Math.floor(R() * 2)], ROOF[Math.floor(R() * 2)], true);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    mpHouses(o, sk, st);
    mpCourts(o, sk, st);
    mpSea(o, st);
    if (API.T.def.far && API.rsFar) { out.dyn.far = API.rsFar(o.root, API.T.def.far, 'summer', 6, mpFarCol); st.far = 1; }
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    maputo: { ban: MP_BAN, at: MP_AT, nums: 12, numC: ['#00785a', '#fff', '#fcd116'], shirts: MP_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.14, 1.04, 0.88], gravel: false, noVid: true,
      pitBox: [-150, 30, 1], mow: 0.45, vg: [1.12, 1.0, 0.74], grass: 'bt',   // (the dry pasture texture under the vertex colours; the pit garages on the right of the main straight, the main grandstand across it; faint mowing stripes on the dry, straw-tinged verges; no farms in the city)
      woods: MP_WOODS, extra: mpExtra, lane: true, fl: { mz: MZ }, ck: 2,   // (ck: chunks twice as big: fewer draws)
      flags: { stand: [{ mz: 0.8, rb: 0.2 }, { mz: 0.7, tm: 0.15, rb: 0.15 }], ga: { mz: 0.8, tm: 0.2 }, camp: { mz: 0.85, tm: 0.15 }, pole: 'mz', podium: 'mz' },
      vid: [], poles: [-250, 200, -1], runoff: ['MAPUTO', 'KAMAXAQUENE', 'MOÇAMBIQUE'], straight: [-300, 300, -1],
      farm: { wall: [0.94, 0.92, 0.86], roof: [0.6, 0.62, 0.64], end: [0.9, 0.88, 0.82], barn: [0.6, 0.55, 0.48], barnRoof: [0.6, 0.62, 0.64], barnEnd: [0.56, 0.5, 0.44] },
      tvSkip: [0, 3, 8], recov: [1, 9, 11], photo: [1, 2, 4, 9, 11], jets: [MZ_G, [0.97, 0.97, 0.97], MZ_Y],   // (TV towers at the big corners, not at Turn 1's kink and the second parts of the double corners)
      colMod: (P) => {   // the coastal flat in the dry winter: the grass pale and thin, straw-coloured in patches, the grey-white sand showing through it; the circuit's verges a little greener; the yards and the streets bare packed sand; the scrub grey-green; the beach pale sand down to the water
        const SY = ((API.T.def.sk || {}).sea || {}).y;
        return (x, z, c, dd) => {
          dd = dd == null ? 99 : dd;
          const n = P.n5(x * 0.55 + 410, z * 0.55), m = P.n3(x * 1.6 - 220, z * 1.6), k = 0.95 + (n - 0.5) * 0.16 + (m - 0.5) * 0.1, v = 0.92 + 0.12 * m;
          const fm = nrLCf(x, z, 0), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), far = sstep(8, 26, dd);
          c[0] *= k; c[1] *= k; c[2] *= k * 0.96;
          const dry = (0.75 + 0.25 * sstep(0.35, 0.7, P.n3(x * 0.7 - 60, z * 0.7 + 130))) * (fm + sc * 0.5) * far * (1 - 0.35 * sstep(90, 30, dd));   // (the verges by the track watered a little)
          if (dry > 0) { const q = sstep(0.3, 0.75, P.n1(x * 0.9 + 150, z * 0.9 - 95));
            c[0] = lerp(c[0], lerp(1.5, 1.85, q) * v, dry); c[1] = lerp(c[1], lerp(1.25, 1.42, q) * v, dry); c[2] = lerp(c[2], lerp(1.1, 1.5, q) * v, dry); }
          const sand = sstep(0.58, 0.8, P.n1(x * 1.2 - 330, z * 1.2 + 60)) * fm * far * 0.7;   // (the sand bare in patches)
          if (sand > 0) { c[0] = lerp(c[0], 2.1 * v, sand); c[1] = lerp(c[1], 1.7 * v, sand); c[2] = lerp(c[2], 2.0 * v, sand); }
          if (sc > 0) { const t = sc * 0.45; c[0] = lerp(c[0], 1.05 * v, t); c[1] = lerp(c[1], 1.05 * v, t); c[2] = lerp(c[2], 0.95 * v, t); }
          if (se > 0) { const t = se * 0.9 * far; c[0] = lerp(c[0], 2.05 * v, t); c[1] = lerp(c[1], 1.6 * v, t); c[2] = lerp(c[2], 2.05 * v, t); }   // (the yards: packed grey-beige sand)
          if (SY != null) { const b = sstep(1.8, 0.6, nrDem(x, z) - SY) * far;   // (the beach: pale sand down to the water)
            if (b > 0) { c[0] = lerp(c[0], 2.35 * v, b); c[1] = lerp(c[1], 1.85 * v, b); c[2] = lerp(c[2], 2.3 * v, b); } }
          c[0] = clamp(c[0], 0, 3); c[1] = clamp(c[1], 0, 3); c[2] = clamp(c[2], 0, 3);
        };
      } },
  });
  World.keep('NR', 'maputo');   // (its grids kept between its builds; World.build frees the others')
  World.ext.maputo = (scene, tex, opts) => World.ext.rbring(scene, tex, opts);   // (the shared builder: js/world-rbring.js)
})();
