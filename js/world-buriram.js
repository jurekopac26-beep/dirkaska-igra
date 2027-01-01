/* =========================================================================
   WORLD — Buriram, Tajska (theme 'buriram'): the circuit among the rice fields of the plateau of north-east Thailand by the town of
   Buriram, its own parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look
   (RB_LOOK.buriram) goes on API.rbLook; World.ext.buriram builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A15), the track:
   docs/proge/buriram.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.pad, LK.fl, LK.colMod): the trees of the plateau (sugar palms standing alone on
   the paddies, the broad umbrella crowns of the rain trees, bushes: brTreeGeo), the paddies round the circuit in a patchwork of green and
   golden rice, stubble and wet fields, the circuit's watered lawns; the pond inside the lefts of Turns 4-6 (def.sk.lakes: OpenStreetMap) as still water
   in its dug bed and the wetlands by it (def.sk.wet: OpenStreetMap) with tufts of rank grass and reeds; the big main grandstand over the
   pit garages under one long roof, the Thai flags along its front; the service roads round the circuit (def.sk.svc: OpenStreetMap), the
   building behind the pits (def.sk.bld: OpenStreetMap), the flat horizon of the plateau (def.far: Riverside's rsFar), red turn numbers.
   Only place names on its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, IChunks, NRC, RB, TAU, addShore, atSf, box, clamp, cyl, inPoly, lerp, mergeBands, nrDem, nrDist, nrGH, nrGround, nrLCf, nrNear, pitKerbs, polyDist, puff, rng, shoreBand, sstep, tuftGeo, tuftWindMat, waterMat, waterline, wrapS } = API;
  // the text boards: place names (the town and the province, the region, the country, the towns and the districts round it, the old
  // temple's hill), the grandstands' names (def.stands), the start line's, the DRS boards
  const BR_BAN = [['BURIRAM', '#a51931', '#fff', '#fff'], ['ISAN', '#2d2a4a', '#fff', '#a51931'], ['START · FINISH', '#16181c', '#fff', '#a51931'], ['THAILAND', '#a51931', '#fff', '#fff'],
    ['NANG RONG', '#2d2a4a', '#fff', '#fff'], ['PHANOM RUNG', '#3b5d2a', '#fff', '#a51931'], ['SATUEK', '#2d2a4a', '#fff', '#a51931'], ['KRASANG', '#3b5d2a', '#fff', '#fff'],
    ['KHORAT', '#2d2a4a', '#fff', '#fff'], ['DRS', '#101114', '#fff', '#39c84a']];
  const BR_AT = { num: 0, brake: 12, ban: 15, rbr: 15, spielberg: 16 };   // atlas cells: the 12 turn numbers, the braking boards, the banners
  const BR_SHIRTS = [[0.65, 0.1, 0.19], [0.95, 0.95, 0.93], [0.18, 0.17, 0.3], [0.14, 0.14, 0.16], [0.16, 0.36, 0.72], [0.42, 0.44, 0.48], [0.97, 0.8, 0.14], [0.92, 0.92, 0.9],
    [0.95, 0.55, 0.12], [0.2, 0.5, 0.82], [0.55, 0.42, 0.3], [0.8, 0.12, 0.16]];   // the fans' shirts in the tropics: red and white, navy, black and grey, blue, a few yellow and orange
  const TH = [[0.65, 0.1, 0.19], [0.96, 0.96, 0.97], [0.18, 0.17, 0.29], [0.18, 0.17, 0.29], [0.96, 0.96, 0.97], [0.65, 0.1, 0.19]];   // the Thai flag: red, white, a double blue band, white, red (1 : 1 : 2 : 1 : 1)

  // ---- the trees (unit height 1, instanced; LK.woods): 0 a sugar palm (a straight grey trunk, a round crown of stiff fan leaves on short
  //      stalks, both faces, the old leaves hanging brown under it), 1 a rain tree (a short trunk, a wide flat umbrella of soft clumps), 2 a
  //      bush; far from the road (k >= 3) plainer ----
  function brTreeGeo(kind, far) {
    const g = new GB(), R = rng(8111 + kind * 7 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.58, 0.55, 0.5], barkD = [0.5, 0.47, 0.43];
    if (kind === 0) {
      const seg = far ? 2 : 4;
      for (let s = 0; s < seg; s++) { const y0 = 0.86 * s / seg, y1 = 0.86 * (s + 1) / seg; cyl(g, 0, y0, 0, 0.027 - 0.007 * s / seg, y1 - y0 + 0.01, far ? 3 : 5, s % 2 ? bark : barkD, null, 0.027 - 0.007 * (s + 1) / seg); }
      const C = [0, 0.89, 0], n = far ? 9 : 13, LF = [0.42, 0.53, 0.33], LFD = [0.3, 0.38, 0.24], DEAD = [0.5, 0.4, 0.27], DEADD = [0.38, 0.3, 0.21];
      const fan = (a, el, st, rf, col, colB) => {   // a fan leaf: its stalk from the crown's middle out along (a, el), the fan spread across it, cupped a little
        const ce = Math.cos(el), d = [ce * Math.cos(a), Math.sin(el), ce * Math.sin(a)], l = [-Math.sin(a), 0, Math.cos(a)], up = [-Math.sin(el) * Math.cos(a), ce, -Math.sin(el) * Math.sin(a)];
        const P = [C[0] + d[0] * st, C[1] + d[1] * st, C[2] + d[2] * st], arc = [];
        for (const t of [-1.4, -0.47, 0.47, 1.4]) { const cu = 0.22 * rf * (1 - Math.cos(t)); arc.push([0, 1, 2].map(k => P[k] + rf * (Math.cos(t) * d[k] + Math.sin(t) * l[k]) + cu * up[k])); }
        for (let q = 0; q + 1 < arc.length; q++) { g.tri(P, arc[q], arc[q + 1], col); g.tri(P, arc[q + 1], arc[q], colB); }
      };
      for (let f = 0; f < n; f++) {   // (on a spiral round the crown: up, out and a little down, a round ball)
        const t = (f + 0.5) / n, el = lerp(1.25, -0.45, t) + (R() - 0.5) * 0.2, a = f * 2.39996 + R() * 0.3;
        fan(a, el, 0.06 + R() * 0.02, 0.1 + R() * 0.025, R() < 0.5 ? LF : [0.37, 0.49, 0.3], LFD);
      }
      if (!far) for (let f = 0; f < 3; f++) fan(f * TAU / 3 + R() * 0.6, -1.15 + R() * 0.2, 0.045, 0.09, DEAD, DEADD);   // (the old leaves, dry and brown, hanging under the crown)
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.05, 0.44, far ? 4 : 5, barkD, null, 0.036);
      const LF = [[0.25, 0.39, 0.15], [0.29, 0.44, 0.17], [0.33, 0.49, 0.19], [0.27, 0.42, 0.16]];
      const cl = far ? [[0, 0.62, 0, 0.44, 0.5], [0.04, 0.74, 0.02, 0.32, 0.52]]
        : [[0.3, 0.6, 0.08, 0.28, 0.56], [-0.29, 0.61, 0.12, 0.27, 0.58], [0.02, 0.6, -0.31, 0.27, 0.56], [0.05, 0.62, 0.31, 0.26, 0.58], [0, 0.74, 0, 0.32, 0.6]];   // (four round the edge of the umbrella, one on top)
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, LF[q % 4], R, 0.22, 0.5, 1.12, !far));
    } else {
      const cl = far ? [[0, 0.45, 0, 0.5, 0.8]] : [[0.12, 0.42, 0.05, 0.42, 0.8], [-0.16, 0.38, -0.06, 0.38, 0.8], [0.02, 0.5, -0.18, 0.34, 0.8]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, q % 2 ? [0.25, 0.37, 0.15] : [0.29, 0.41, 0.17], R, 0.28, 0.55, 1.08, false));
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // on the land cover (0 the lawns and the grass, 1 the trees, 2 the paddies and the wetlands, 3 the car parks and the villages): the tree
  // belts rain trees with palms and bushes among them; on the paddies sugar palms alone or in twos and threes on the bunds, a rain tree here
  // and there; on the lawns a few palms and trees; palms and trees by the houses
  const BR_WOODS = {
    n: 3, geo: (k) => brTreeGeo(k % 3, k >= 3), cr: [0.2, 0.48, 0.42], p: [0.012, 0.55, 0.026, 0.05],
    pick(cl, R, far) {
      const r = R(), r2 = R(), r3 = R();
      const sp = cl === 1 ? (r < 0.6 ? 1 : r < 0.82 ? 0 : 2) : cl === 2 ? (r < 0.84 ? 0 : r < 0.96 ? 1 : 2) : cl === 3 ? (r < 0.5 ? 0 : r < 0.85 ? 1 : 2) : r < 0.4 ? 0 : r < 0.75 ? 1 : 2;
      let h = sp === 0 ? 11 + r2 * 8 : sp === 1 ? 9 + r2 * 8 : 1.6 + r2 * 2; if (far) h *= 1.06;
      return [sp, h, h * (sp === 0 ? 0.95 + r3 * 0.15 : sp === 1 ? 1.05 + r3 * 0.3 : 1.3 + r3 * 0.4)];
    },
    // along the lap (90 m of its centre line: tools/buriram/build.py, CROWN_D) no random trees: one where the canopy height says a tree, as high
    // as it says (def.sk.crowns: [x, z, height, ...], its 10 m cells: 3 m either way), mostly rain trees; a sugar palm among those of 9 m and more
    near: 90, at(R) {
      const C = (API.T.def.sk || {}).crowns || [], out = [];
      for (let k = 0; k < C.length; k += 3) {
        const h = C[k + 2] * (0.95 + R() * 0.1), sp = h >= 9 && R() < 0.3 ? 0 : 1;
        out.push([C[k] + (R() - 0.5) * 6, C[k + 1] + (R() - 0.5) * 6, sp, h, h * (sp === 0 ? 1 : 1.05 + R() * 0.3)]);
      }
      return out;
    },
  };

  // the service roads round the circuit (def.sk.svc: OSM's highway=service and =unclassified): plain asphalt 5 m wide on the ground, its two
  // edges every 4 m (the terrain under them), 8 cm over it and drawn over it; up to 0.5 m from the barriers (at the gates, vrata, to them), not inside them (the
  // run-offs are the builder's), the trees and the people off them. Along the flag poles (RB_LOOK's poles, 1.4 m past the barrier) its edge
  // keeps 2 m off the barrier (3.5 m of the road left at the narrowest); a gap round the legs of the big screen (def.zaslon, js/world-zaslon.js)
  // the bends rounded (each corner of OSM's line a short curve, up to 7 m back along both its sides, the line inside by 2.5 m at a right angle)
  // and the edges worn: half a metre each side lighter and dusty, unevenly so
  const brSmooth = (p) => {
    const out = [p[0]];
    for (let q = 1; q + 1 < p.length; q++) {
      const [ax, az] = p[q - 1], [x, z] = p[q], [bx, bz] = p[q + 1], la = Math.hypot(ax - x, az - z), lb = Math.hypot(bx - x, bz - z);
      if (la < 0.5 || lb < 0.5 || ((x - ax) * (bx - x) + (z - az) * (bz - z)) / (la * lb) > 0.985) { out.push(p[q]); continue; }
      const fa = Math.min(7, la * 0.45) / la, fb = Math.min(7, lb * 0.45) / lb;
      for (let t = 0; t <= 4; t++) { const u = t / 4, v = 1 - u; out.push([x + (ax - x) * fa * v * v + (bx - x) * fb * u * u, z + (az - z) * fa * v * v + (bz - z) * fb * u * u]); }
    }
    out.push(p[p.length - 1]); return out;
  };
  const brH = (x, z, j) => { let h = Math.imul(Math.round(x * 4) + j * 7919, 374761393) + Math.imul(Math.round(z * 4), 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  // (the roads OSM draws on into the lap, the look's vrata: [the gate's metre, side, half its width, from, to]: from … to the road goes on to
  // the barrier, its edge cut along the barrier's line, on the verge where that lies over the ground; every metre a row)
  const brVrata = (i, lat, V) => { const m = i * API.T.ds; for (const v of V) if (lat * v[1] > 0 && m >= v[3] && m <= v[4]) return true; return false; };
  const brObOgraji = (x, z, vergeAt) => {   // -> [x, y, z, inside]: the point, at least 0.15 m behind the barrier's line
    const T = API.T, N = T.N, nn = nrNear(x, z), i0 = nn.i, g = nrGround(x, z) + 0.08; if (i0 < 0) return [x, g, z, false];
    const side = nn.lat > 0 ? 1 : -1, al = ((x - T.px[i0]) * T.tx[i0] + (z - T.pz[i0]) * T.tz[i0]) / T.ds, i = (i0 + (al < 0 ? N - 1 : 0)) % N, j = (i + 1) % N, t = Math.min(1, al < 0 ? Math.max(0, 1 + al) : al);
    const L = (A) => lerp(A[i], A[j], t), nx = L(T.nx), nz = L(T.nz), bar = L(side > 0 ? T.br : T.bl), px = L(T.px), pz = L(T.pz), d = ((x - px) * nx + (z - pz) * nz) * side, dc = Math.max(d, bar + 0.15);
    if (dc > bar + 3.2) return [x, g, z, false];
    if (d < dc) { x += nx * side * (dc - d); z += nz * side * (dc - d); }
    return [x, Math.max(nrGround(x, z) + 0.08, L(T.hy) + lerp(vergeAt(i, side, dc), vergeAt(j, side, dc), t) + 0.035), z, d < dc];
  };
  // the closed gates in the barrier at those roads' ends (the drawn barrier is open there, World.cesta.stranske's vrata; the barrier of the
  // track's model stays): two leaves of galvanised tubes, 2 m high, between two posts, a bolt box in the middle; the shape is an estimate
  function brGates({ scen, CR, vergeAt }, V, st) {
    const T = API.T, N = T.N, GALV = [0.7, 0.72, 0.74], DARK = [0.24, 0.25, 0.27];
    const at = (m, side) => { const f = m / T.ds, i = Math.floor(f) % N, j = (i + 1) % N, t = f - Math.floor(f), L = (A) => lerp(A[i], A[j], t), bar = L(side > 0 ? T.br : T.bl), o = side * (bar + 0.24); return [L(T.px) + L(T.nx) * o, L(T.hy) + lerp(vergeAt(i, side, bar + 0.24), vergeAt(j, side, bar + 0.24), t), L(T.pz) + L(T.nz) * o]; };
    const beam = (g, a, b, r) => {   // a square tube from a to b
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[2]) || 1, u = [-d[2] / l * r, 0, d[0] / l * r], n = Math.hypot(l, d[1]), w = [-d[0] * d[1] / (l * n) * r, l / n * r, -d[2] * d[1] / (l * n) * r], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      const P = (p, s, t) => [p[0] + u[0] * s + w[0] * t, p[1] + w[1] * t, p[2] + u[2] * s + w[2] * t], q = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (let k = 0; k < 4; k++) { const [s0, t0] = q[k], [s1, t1] = q[(k + 1) % 4]; g.quadO(P(a, s0, t0), P(b, s0, t0), P(b, s1, t1), P(a, s1, t1), GALV, c); }
    };
    st.vrata = 0;
    for (const [m, side, h] of V) {
      const A = at(m - h + 0.1, side), C = at(m, side), B = at(m + h - 0.1, side), g = scen.get(C[0], C[2]), rot = Math.atan2(B[2] - A[2], B[0] - A[0]), up = (p, y) => [p[0], p[1] + y, p[2]];
      for (const p of [A, B]) box(g, p[0], p[1] - 0.4, p[2], 0.16, 2.6, 0.16, rot, GALV, GALV, true);
      for (const p of [A, B]) {   // (a leaf: from its post to a hand's breadth short of the middle)
        const l = Math.hypot(C[0] - p[0], C[2] - p[2]) || 1, q = (e) => [0, 1, 2].map(k => p[k] + (C[k] - p[k]) * e), a = q(0.16 / l), b = q(1 - 0.05 / l), mid = q(0.5);
        for (const y of [0.14, 0.5, 0.86, 1.22, 1.58, 1.98]) beam(g, up(a, y), up(b, y), y === 0.14 || y === 1.98 ? 0.035 : 0.022);
        for (const e of [a, mid, b]) box(g, e[0], e[1] + 0.12, e[2], 0.06, 1.88, 0.06, rot, GALV, GALV, false);
        beam(g, up(a, 0.16), up(mid, 1.96), 0.02); beam(g, up(b, 0.16), up(mid, 1.96), 0.02);
      }
      box(g, C[0], C[1] + 0.98, C[2], 0.3, 0.2, 0.12, rot, DARK, DARK, false);
      CR.avoid(C[0], C[2], h + 0.5); st.vrata++;
    }
  }
  function brWays({ root, exclPush, CR, naCesti, vergeAt }, S, HW, col, map, name, st) {
    const rb = new RB(true, true), NP = API.NR, na = (p) => !!naCesti && naCesti(p[0], p[1], -1.8);   // (on a side road's asphalt: World.cesta's, def.stranske)
    const T = API.T, L = T.len, PL = API.rbLook.buriram.poles, VR = API.rbLook.buriram.vrata || [], UA = API.rbLook.buriram.ustjeAsfalt || [], zs = T.def.zaslon, zi = zs ? T.idx((((T.startS || 0) + zs.d) % L + L) % L) : -1;
    const zx = zs ? T.px[zi] + T.nx[zi] * zs.side * zs.off : 0, zz = zs ? T.pz[zi] + T.nz[zi] * zs.side * zs.off : 0;
    const byPoles = (i) => { let d = i * T.ds - (T.startS || 0); if (d > L / 2) d -= L; else if (d < -L / 2) d += L; return d > PL[0] - 4 && d < PL[1] + 4; };
    const VSE = []; for (let k = 0; k < S.length; k += 1 + S[k] * 2) { const a = []; for (let q = 0; q < S[k]; q++) a.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); VSE.push(a); }
    for (const p0 of VSE) {
      const p = brSmooth(p0), n = p.length;
      const pts = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
      pts.push(p[n - 1]);
      const ob = pts.map(([x, z]) => { const nn = nrNear(x, z); return nn.i >= 0 && nn.dd < 8 && brVrata(nn.i, nn.lat, VR); });   // (by a gate: the points every metre)
      for (let q = pts.length - 2; q >= 0; q--) if (ob[q] || ob[q + 1]) { const [ax, az] = pts[q], [bx, bz] = pts[q + 1], m = Math.ceil(Math.hypot(bx - ax, bz - az)), add = []; for (let t = 1; t < m; t++) add.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); pts.splice(q + 1, 0, ...add); }
      const prost = [p[0], p[n - 1]].map(([x, z]) => nrDist(x, z) > 8 && !na([x, z]) && !VSE.some(o => o !== p0 && o.some((a, q) => { const b = o[q + 1]; if (!b) return false; const dx = b[0] - a[0], dz = b[1] - a[1], t = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) < 4; })));   // (an end that meets no other way)
      let prev = -1, along = 0; const on = naCesti ? pts.map(na) : null, uf = pts.map(() => 1), ud = pts.map(() => 1), S0 = p[0], S1 = p[n - 1];
      if (on) for (const s of [1, -1]) for (let q = s > 0 ? 0 : pts.length - 1, d = 99; q >= 0 && q < pts.length; q += s) { const o = pts[q - s]; d = on[q] ? 0 : o ? d + Math.hypot(pts[q][0] - o[0], pts[q][1] - o[1]) : 99; uf[q] = Math.min(uf[q], clamp((d - 1) / 14, 0, 1)); ud[q] = Math.min(ud[q], clamp((d - 1) / 60, 0, 1)); }   // (the sandy shoulders narrow to nothing over the last 15 m before a mouth, which has none)
      for (let q = 0; q < pts.length; q++) {
        const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const nn = nrNear(x, z), ni = nn.i, nd = nn.dd, gate = ni >= 0 && nd < 0.5 + HW + 4 && brVrata(ni, nn.lat, VR); if (ni >= 0 && nd < 0.5 + HW && !gate) { prev = -1; continue; }
        const u = UA.some(m => Math.abs(ni * T.ds - m) < 70) ? 2 : 1;   // (a mouth in the same asphalt: a row more under its end, no strip of grass between them)
        if (on && on[q] && on[Math.max(0, q - 1)] && on[Math.min(pts.length - 1, q + 1)] && on[Math.max(0, q - u)] && on[Math.min(pts.length - 1, q + u)]) { prev = -1; continue; }   // (the side road is drawn there already; one step over its end, no gap)
        const nx = -dz / dl, nz = dx / dl, ed = [-HW, HW];
        if (nn.i >= 0 && nn.dd < HW + 2 && byPoles(nn.i)) {   // (the edge towards the lap, drawn in)
          const c = nx * T.nx[nn.i] * PL[2] + nz * T.nz[nn.i] * PL[2], lat = ((x - T.px[nn.i]) * T.nx[nn.i] + (z - T.pz[nn.i]) * T.nz[nn.i]) * PL[2];
          if (lat > 0 && Math.abs(c) > 0.8) ed[c > 0 ? 0 : 1] = -Math.sign(c) * (nn.dd - 2);
        }
        // (its shoulders: worn, sandy ground beside the asphalt, 0.35-1 m wide, not under the barrier; at the gates none)
        const sh = [0, 1].map(j => { const e = ed[j], sg = j ? 1 : -1; if (gate) return e; let wd = (0.35 + 0.65 * brH(x, z, 11 + j)) * uf[q]; if (ni >= 0 && nd < HW + 3 && Math.abs(e) < HW + 0.01) { const la = ((x + nx * e - T.px[ni]) * T.nx[ni] + (z + nz * e - T.pz[ni]) * T.nz[ni]) * Math.sign(nn.lat || 1), lc = Math.abs(nn.lat); if (la < lc) wd = Math.min(wd, Math.max(0, nd - (lc - la) - 0.2)); } else if (Math.abs(e) < HW) wd = Math.min(wd, 0.2); return e + sg * wd; });
        const mi = (ed[0] + ed[1]) / 2, os = [sh[0], ed[0], ed[0] + 0.5, mi, ed[1] - 0.5, ed[1], sh[1]];   // (mi: the crown between the wheel tracks)
        let row = os.map((o, j) => { const px = x + nx * o, pz = z + nz * o; return gate ? brObOgraji(px, pz, vergeAt) : [px, nrGround(px, pz) + (j === 0 || j === 6 ? 0.05 : 0.08), pz]; });   // (left to right in the way's direction: (nx, nz) its right)
        const znotraj = gate && row.every(p => p[3]); if (znotraj && prev < 0) continue;   // (wholly inside the barrier: one row closes the road along it)
        if (gate) row = row.map(p => p.slice(0, 3));
        if (zs && Math.hypot(x - zx, z - zz) < 6) prev = -1;
        else {
          const kon = Math.min(zs ? sstep(9, 22, Math.hypot(x - zx, z - zz)) : 1, prost[0] ? sstep(0, 4, Math.hypot(x - S0[0], z - S0[1])) : 1, prost[1] ? sstep(0, 4, Math.hypot(x - S1[0], z - S1[1])) : 1), C0 = col.map(v => v * lerp(0.8, 0.92, ud[q]));   // (kon: a free end thins out into the grass; C0: the mouths' grey, a little paler further off)
          const soil = (j) => { const w = 0.95 + 0.35 * brH(x, z, j); return [1.12 * w, 1.0 * w, 0.76 * w, gate ? 1 : 0]; };   // (the shoulder runs out into the grass)
          const wear = (j) => { const w = (0.3 + 0.45 * brH(x, z, j)) * uf[q]; return [lerp(C0[0], 1.14, w), lerp(C0[1], 1.05, w), lerp(C0[2], 0.88, w), kon]; };
          const fade = NP ? sstep(0.3, 0.72, NP.n1(x * 1.3 + 40, z * 1.3)) : 0.5, sand = NP ? sstep(0.5, 0.75, NP.n4(x * 0.9 - 70, z * 0.9)) : 0;   // (asphalt bleached by the sun, in long stretches; red-brown dust blown over some of them, thickest on the crown)
          const track = (d) => { const g = 1 + (0.16 * fade + d * 0.1) * ud[q], e = sand * (0.08 + 0.2 * d) * ud[q]; return [lerp(C0[0] * g * 1.01, 1.4, e), lerp(C0[1] * g, 1.22, e), lerp(C0[2] * g * 0.98, 0.98, e), kon]; };
          const r = rb.row(row, [soil(4), wear(0), track(0), track(1), track(0), wear(1), soil(5)], os.map(o => [(o + HW) / 4, along / 4]));
          if (prev >= 0) for (let j = 0; j < 6; j++) rb.link(prev, r, j, j + 1); prev = znotraj ? -1 : r;
        }
        if (q % 2 === 0) { exclPush(x, z, HW + 1.5); if (ni >= 0 && nd < 70) { CR.avoid(x, z, HW + 0.5); st.way.push(x, z); } }
        st.road += gate ? 1 : 4;
      }
    }
    if (rb.empty) return;
    const m = new THREE.Mesh(rb.geometry(), new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));   // (its soft edges: the vertices' alpha)
    m.renderOrder = -2; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m);
  }

  // outlines from the track's file: [x, z, ...] from k0 on, with their boxes
  const brPolys = (arr, k0) => (arr || []).map(a => {
    const p = []; for (let k = k0; k + 1 < a.length; k += 2) p.push([a[k], a[k + 1]]);
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
    return { p, b: [x0, x1, z0, z1] };
  });

  // the pond (def.sk.lakes: [name, x, z, ...]) per build: the outline, its box, the water's level: a little under the ground round its shore
  // (the lowest quarter of the terrain model there), under the road by it (0.9 m below the road within 40 m) (as Biķernieki's lakes)
  let BRL = [];
  function brLakes() {
    const T = API.T, out = [];
    for (const { p: poly, b } of brPolys((T.def.sk || {}).lakes, 1)) {
      const [x0, x1, z0, z1] = b, hs = poly.map(([x, z]) => nrDem(x, z)).sort((u, v) => u - v); let lvl = hs[Math.floor(hs.length / 4)] - 0.3;
      for (let i = 0; i < T.N; i++) { const x = T.px[i], z = T.pz[i]; if (x > x0 - 50 && x < x1 + 50 && z > z0 - 50 && z < z1 + 50 && polyDist(poly, x, z) < 40) lvl = Math.min(lvl, T.hy[i] - 0.9); }
      out.push({ poly, b, lvl });
    }
    return out;
  }
  // LK.pad (the builder's ground round the circuit, before it is built): the pond's bed dug and the land kept above the water, both on one
  // even slope through the shore (0.1 m per metre from the outline), the bed shelving on to 1.5 m, the land back to its own height within
  // 10 m; not inside the barriers, fully only 6 m past them
  function brPad(pad0) {
    BRL = brLakes();
    const NRN = API.NRN;
    return (x, z, h) => {   // (NRN: the nearest road sample of the point being built, its offset and its distance past the barriers: js/world.js nrH)
      h = pad0(x, z, h);
      for (const L of BRL) {
        const b = L.b; if (x < b[0] - 8 || x > b[1] + 8 || z < b[2] - 8 || z > b[3] + 8) continue;
        const d = polyDist(L.poly, x, z), f = sstep(1, 6, NRN.dd);
        if (inPoly(L.poly, x, z)) return lerp(h, Math.min(h, L.lvl - Math.min(1.5, 0.1 * d + 0.02 * d * d)), f);
        if (d < 10) { const t = L.lvl + 0.1 * d; return lerp(h, lerp(t, Math.max(h, t), sstep(0, 10, d)), f); }
      }
      return h;
    };
  }

  // the water: flat at the pond's level (World's waterMat: still water in the open, wavelets, the sky mirrored, darker near the land round
  // it), a shore band round it (the shallows, the foam at the waterline: where the terrain meets the water); nothing stands in it
  function brWater({ root, tex, exclPush, CR, out }, st) {
    if (!BRL.length) return;
    const G = API.NR.G, gw = new GB(true), wc = [1, 1, 1], bands = [], gi = (v, o, n) => clamp(Math.floor((v - o) / NRC), 0, n - 1);
    for (const L of BRL) {
      const y = L.lvl, Q = (p) => [p[0], y, p[1]], uv = (p) => [p[0] / 16, -p[1] / 16];
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(L.poly.map(p => new THREE.Vector2(p[0], p[1])), [])) {
        const A = L.poly[a], B = L.poly[b], C = L.poly[c]; gw.triO(Q(A), Q(B), Q(C), wc, [A[0], y - 5, A[1]], wc, wc, uv(A), uv(B), uv(C)); }
      const [x0, x1, z0, z1] = L.b;
      for (let z = z0 + 6; z < z1; z += 12) for (let x = x0 + 6; x < x1; x += 12) if (inPoly(L.poly, x, z) && polyDist(L.poly, x, z) > 4) { exclPush(x, z, 9); CR.avoid(x, z, 8); }   // (no tree, nobody in it)
      for (const [x, z] of L.poly) exclPush(x, z, 2);
      const wl = waterline(nrGH, G.x0, G.z0, NRC, gi(x0 - 14, G.x0, G.nx), gi(x1 + 22, G.x0, G.nx), gi(z0 - 14, G.z0, G.nz), gi(z1 + 22, G.z0, G.nz), y);   // (where the terrain meets the water)
      const sd = (x, z) => { const d = polyDist(L.poly, x, z); return Math.min(inPoly(L.poly, x, z) ? d : -d, wl(x, z)); };
      bands.push(shoreBand(x0 - 6, z0 - 6, x1 + 6, z1 + 6, y + 0.015, sd, 16));
      st.lakes++;
    }
    // (murky, greenish grey: a pond of the plain, the user's decision of 23 December 2026: no picture of blue water with light lines on it (plain: the colour alone), less of the sky in it, its margin hardly paler; the hue itself is an estimate)
    const WO = { plain: true, color: 0x3a4634, len: 0.9, amp: 0.5, refl: 0.35, land: 0.9, shal: 0.25, lap: 0.25, surf: 0 }, wm = new THREE.Mesh(gw.geometry(), waterMat(tex, WO));
    wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); wm.name = 'buriram pond'; wm.material.userData.noCloud = true; root.add(wm); out.dyn.water = tex.water;   // (noCloud: the cloud shadows know the water by its picture, this one has none)
    const sh = addShore(root, mergeBands(bands), { map: tex.water, color: wm.material.color }, WO); if (sh) sh.material.userData.noCloud = true;   // (the pond's material has no picture: the waves' clock from the shared one)
  }

  // the wetlands (def.sk.wet: OSM) and the pond's shore: tufts of rank grass and reeds (World's wind-swayed tufts) on a 2.8 m grid in the
  // wetlands, a ring of them on the pond's margin; within 90 m of the road (thinning out past 45 m: the chase camera sees ~60 m), none
  // within 3 m past the barriers, none in the water
  function brMarsh({ excluded }, st, tu) {
    const sk = API.T.def.sk || {}, R = rng(8123), P = API.NR;
    const near = (x, z) => { const q = nrNear(x, z); return q.i >= 0 && q.dd < 3; }, far = (x, z) => { const d = nrDist(x, z); return d > 90 || (d > 45 && R() < sstep(45, 90, d) * 0.75); };   // (thinning out past 45 m, none past 90 m)
    const wetIn = (x, z) => { for (const L of BRL) if (inPoly(L.poly, x, z) && polyDist(L.poly, x, z) > 0.8) return true; return false; };
    const H = World.buriramHooks, DS = H && typeof H.dry === 'function' ? H.dry() : null;   // (the dry season, js/world-realizem9.js: the wetlands' rank grass yellowed with the ground under it; the reeds at the pond's waterline stay green)
    const vTla = (c, x, z, t) => { if (!t) return c; const g = groundAt(x, z); return c.map((v, i) => lerp(v, g[i] * OL[i] * 1.08, t)); };   // (more than half the ground's own colour under it: straw-yellow on the dark meadow it looked stuck on)
    const tuft = (x, z, s, shore) => {
      const dry = P.n3(x * 0.7 + 40, z * 0.7), cv = 0.9 + R() * 0.2, y = nrGround(x, z) - 0.05, c = [lerp(0.3, 0.5, dry) * cv, lerp(0.41, 0.49, dry) * cv, lerp(0.17, 0.24, dry) * cv];
      tu.add(x, y, z, R() * TAU, s * (1 + R() * 0.3), s * (1.1 + R() * 0.5), vTla(DS ? (shore ? c : DS.tint(c, true)) : CALM.tint(c, true), x, z, shore ? 0 : 0.55)); st.reeds++;
    };
    for (const { p, b } of brPolys(sk.wet, 0)) {
      for (let z = b[2], w = 0; z <= b[3]; z += 2.42, w++) for (let x = b[0] - (w % 2) * 1.6; x <= b[1]; x += 3.2) {   // (a grid turned to triangles, each clump off its place by more than half of it: no rows)
        const px = x + (R() - 0.5) * 3.6, pz = z + (R() - 0.5) * 3.6; if (!inPoly(p, px, pz) || R() > sstep(0.25, 0.6, P.n2(px * 0.8, pz * 0.8))) continue;   // (in clumps and beds, open water-meadow between)
        if (near(px, pz) || far(px, pz) || excluded(px, pz) || wetIn(px, pz)) continue;
        tuft(px, pz, 0.6 + 1.2 * R() * R() + 0.5 * P.n3(px * 0.5, pz * 0.5 + 60));
      }
    }
    for (const L of BRL) {   // the pond's margin: a ring of reeds at the waterline, in stretches with gaps
      const n = L.poly.length;
      for (let k = 0; k < n; k++) {
        const [ax, az] = L.poly[k], [bx, bz] = L.poly[(k + 1) % n], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        for (let t = R() * 3; t < len; t += 2.5 + R() * 3) {
          if (P.n1(lerp(ax, bx, t / len) * 2, lerp(az, bz, t / len) * 2) < 0.38) continue;
          const u = t / len, o = (R() - 0.3) * 3, x = lerp(ax, bx, u) - (bz - az) / len * o, z = lerp(az, bz, u) + (bx - ax) / len * o;
          if (near(x, z) || far(x, z) || excluded(x, z)) continue;
          tuft(x, z, 0.9 + R() * 0.6, true);
        }
      }
    }
  }

  // the main grandstand over the pit garages (OSM: one building over the pits on the left of the main straight, 32 m high): stations every
  // 5 m from 160 m before the finish line to 55 m after it; its 23 tiers of seats rise from over the garages' roof (10 m past the garages'
  // front, the first tier 9.5 m up) 22 m back, 14 m higher; the crowd on every tier; one long roof slab over it all on columns at the back,
  // tilted up towards the track, its fascia white; end walls; the Thai flags on poles along the roof's front
  function brMain({ root, scen, exclPush, CR }, st) {
    const T = API.T, L = T.len, sAt = (d) => (((T.startS + d) % L) + L) % L, hyS = (s) => T.elevAt(wrapS(s)).y, at = (s, o) => atSf(s, -o);   // (the left: negative offsets)
    const ROWS = 23, DEP = 0.95, RISE = 0.62, Y0 = 9.45, CONC = [[0.8, 0.8, 0.78], [0.64, 0.64, 0.62], [0.72, 0.72, 0.7]], W1 = [1, 1, 1], RF = [[0.93, 0.94, 0.95], [0.6, 0.62, 0.66], [0.95, 0.95, 0.96]];
    const cg = new GB(true), rows = [];
    for (let d = -160; d <= 55.01; d += 5) {
      const s = sAt(d), i = T.idx(s), o0 = T.bl[i] + 28, gy = hyS(s), back = o0 + ROWS * DEP, prof = [[o0 - 0.3, gy - 0.6]]; let y = gy;
      for (let k = 0; k < ROWS; k++) { const o = o0 + k * DEP; y = gy + Y0 + k * RISE; prof.push([o, y], [o + DEP, y]); }
      prof.push([back, y + 1.2], [back + 0.35, y + 1.2], [back + 0.35, gy - 0.5]);
      rows.push({ s, gy, prof, pts: prof.map(([o, yy]) => { const [x, z] = at(s, o); return [x, yy, z]; }), o0, back, top: y });
    }
    for (let m = 0; m + 1 < rows.length; m++) {   // the concrete: the front, riser and tread per tier, the back wall; each face looks out of the stand
      const A = rows[m], B = rows[m + 1], g = scen.get(A.pts[1][0], A.pts[1][2]), n = A.pts.length;
      for (let e = 0; e + 1 < n; e++) {
        const a0 = A.pts[e], a1 = A.pts[e + 1], b0 = B.pts[e], b1 = B.pts[e + 1], up = Math.abs(a1[1] - a0[1]) < 0.05, om = (A.prof[e][0] + A.prof[e + 1][0]) / 2, ym = (a0[1] + a1[1]) / 2;
        const [ix, iz] = at(A.s, up ? om : e >= n - 3 ? om - 1 : om + 1);   // (treads: below; risers: behind; the back wall: in front)
        g.quadO(a0, a1, b1, b0, up ? CONC[0] : e >= n - 3 ? CONC[1] : CONC[2], [ix, up ? ym - 1 : ym, iz]);
      }
    }
    for (const [A, B] of [[rows[0], rows[1]], [rows[rows.length - 1], rows[rows.length - 2]]]) {   // the end walls: strips from the profile down to the ground
      const g = scen.get(A.pts[1][0], A.pts[1][2]), n = A.pts.length, ins = B.pts[n >> 1];
      for (let e = 0; e + 2 < n; e++) {
        const a = A.pts[e], b = A.pts[e + 1]; if (Math.hypot(b[0] - a[0], b[2] - a[2]) < 0.01) continue;   // (the risers: no strip)
        g.quadO(a, b, [b[0], A.gy - 0.5, b[2]], [a[0], A.gy - 0.5, a[2]], CONC[1], ins);
      }
    }
    for (let m = 0; m + 1 < rows.length; m++) {   // the crowd on the treads (a strip on each tier)
      const A = rows[m], B = rows[m + 1], len = Math.hypot(B.pts[1][0] - A.pts[1][0], B.pts[1][2] - A.pts[1][2]), u0 = (m * 5) / 12;
      for (let k = 0; k < ROWS; k++) {
        const a0 = A.pts[1 + k * 2], a1 = A.pts[2 + k * 2], b0 = B.pts[1 + k * 2], b1 = B.pts[2 + k * 2], v = (k * 0.11) % 1;
        cg.quadUp([a0[0], a0[1] + 0.02, a0[2]], [a1[0], a1[1] + 0.02, a1[2]], [b1[0], b1[1] + 0.02, b1[2]], [b0[0], b0[1] + 0.02, b0[2]], [W1, W1, W1, W1], [[u0, v], [u0, v + 0.1], [u0 + len / 12, v + 0.1], [u0 + len / 12, v]]);
      }
    }
    const q = (R2, o, y) => { const [x, z] = at(R2.s, o); return [x, y, z]; }, DR = 1.6, TOP = 30.4;   // (the roof: its front TOP m over the road, DR m lower at the back)
    for (let m = 0; m + 1 < rows.length; m++) {   // the roof: a slab from 4 m before the first tier to 1.2 m past the back wall, columns at the back
      const A = rows[m], B = rows[m + 1], g = scen.get(A.pts[1][0], A.pts[1][2]), fa = A.o0 - 4, ba = A.back + 1.2, fb = B.o0 - 4, bb = B.back + 1.2, tA = A.gy + TOP, tB = B.gy + TOP;
      g.quadO(q(A, fa, tA + 0.7), q(B, fb, tB + 0.7), q(B, bb, tB - DR + 0.7), q(A, ba, tA - DR + 0.7), RF[0], q(A, (fa + ba) / 2, tA - 5));   // (seen from above: light)
      g.quadO(q(A, fa, tA), q(B, fb, tB), q(B, bb, tB - DR), q(A, ba, tA - DR), RF[1], q(A, (fa + ba) / 2, tA + 5));
      g.quadO(q(A, fa, tA - 0.9), q(B, fb, tB - 0.9), q(B, fb, tB + 0.9), q(A, fa, tA + 0.9), RF[2], q(A, fa + 3, tA));   // the fascia
      g.quadO(q(A, ba, tA - DR), q(B, bb, tB - DR), q(B, bb, tB - DR + 0.7), q(A, ba, tA - DR + 0.7), RF[1], q(A, ba - 3, tA - DR));
      if (m % 2 === 0) { const [x, z] = at(A.s, A.back + 0.8), y0 = A.gy - 0.3; box(g, x, y0, z, 0.7, tA - DR - y0, 0.7, T.hd[T.idx(A.s)], [0.86, 0.87, 0.9]); }
    }
    for (const [A, B] of [[rows[0], rows[1]], [rows[rows.length - 1], rows[rows.length - 2]]]) {   // the roof's ends
      const g = scen.get(A.pts[1][0], A.pts[1][2]), fa = A.o0 - 4, ba = A.back + 1.2, tA = A.gy + TOP, ins = q(B, (fa + ba) / 2, tA);
      g.quadO(q(A, fa, tA - 0.9), q(A, ba, tA - DR), q(A, ba, tA - DR + 0.7), q(A, fa, tA + 0.9), RF[2], ins);
      const [x, z] = at(A.s, A.back + 0.8), y0 = A.gy - 0.3; box(g, x, y0, z, 0.7, tA - DR - y0, 0.7, T.hd[T.idx(A.s)], [0.86, 0.87, 0.9]);
    }
    const fl = [], WROT = Math.atan2(API.RB_WIND[1], API.RB_WIND[0]), FR = rng(8129);
    for (let m = 1; m < rows.length - 1; m += 4) {   // the Thai flags on poles along the roof's front
      const A = rows[m], [x, z] = at(A.s, A.o0 - 3.2), y = A.gy + TOP + 0.75;
      cyl(scen.get(x, z), x, y - 0.2, z, 0.06, 4.4, 5, [0.88, 0.88, 0.9]); fl.push([x, y + 4.2, z, WROT + (FR() - 0.5) * 0.3, TH, 2.2, 1.45]);
    }
    if (fl.length) root.add(API.rbFlags(fl, CR.U.uTime));
    for (const r of rows) { const [x, z] = at(r.s, (r.o0 + r.back) / 2); exclPush(x, z, ROWS * DEP / 2 + 6); CR.exclAdd(x, z, ROWS * DEP / 2 + 3); }
    const tx = API.rbCrowdTex(false), cm = new THREE.Mesh(cg.geometry(), API.crowdUV(new THREE.MeshLambertMaterial({ map: tx, vertexColors: true }), 1, 0.11, 0.1));
    cm.matrixAutoUpdate = false; cm.updateMatrix(); cm.name = 'buriram main grandstand crowd'; root.add(cm);
    st.main = rows.length; return tx;
  }

  // the horizon (def.far, Riverside's rsFar): the plateau's paddies and tree belts, flat to the edge of sight, in the humid haze
  const brFarCol = (h, d) => {
    const c = h < 185 ? [0.4, 0.46, 0.25] : h < 240 ? [0.32, 0.41, 0.22] : [0.3, 0.37, 0.23], f = (1 - Math.exp(-d / 13000)) * 0.9;
    return c.map((v, k) => lerp(v, [0.8, 0.85, 0.88][k], f));
  };

  // LK.build (before the builder's marshal posts): the service roads' places right behind the barriers, laid later (brWays in LK.extra), so
  // that a marshal post (a hut 2.4 m past the barrier) keeps off the road: the same steps of 4 m and the same circles as there
  function brBuild({ exclPush, nrNear }) {
    const S = (API.T.def.sk || {}).svc || [];
    for (let k = 0; k < S.length; k += 1 + S[k] * 2) for (let q = 0; q + 1 < S[k]; q++) {
      const ax = S[k + 1 + q * 2], az = S[k + 2 + q * 2], bx = S[k + 3 + q * 2], bz = S[k + 4 + q * 2], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
      for (let t = 0; t < m; t++) { const x = lerp(ax, bx, t / m), z = lerp(az, bz, t / m), nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 6) exclPush(x, z, 4); }
    }
  }

  // the tan gravel and bare sandy ground outside the bends, behind the game's barriers (inside them the source shows asphalt too: the game's
  // surface stays as it was): per patch [side, m, from, to, m, from, to, ...]: metres after the line, metres past the barrier, read every
  // 12 m from the mean of six clear Sentinel-2 L2A scenes (24. 11. 2023 - 8. 12. 2025, 10 m; contains modified Copernicus Sentinel data); its
  // colour and coarse stones from two openly licensed photographs (docs/proge/buriram.md). Look only
  const BR_PESEK = [
    [-1, 287, 13, 29, 299, 13, 39, 311, 16, 39, 323, 17, 39, 335, 19, 39, 347, 20, 39, 359, 20, 39, 371, 20, 37, 383, 20, 33, 395, 18, 32, 407, 17, 32, 419, 15, 32, 431, 15, 25, 443, 11, 25, 455, 11, 24, 467, 12, 22],
    [-1, 1303, 8, 39, 1315, 4, 39, 1327, 4, 39, 1339, 10, 39, 1351, 10, 35, 1363, 8, 25, 1375, 8, 20],
    [-1, 2887, 4, 14, 2899, 1, 15, 2911, 5, 15, 2923, 5, 15, 2935, 3, 20, 2947, 6, 23, 2959, 12, 28, 2971, 16, 33, 2983, 18, 35, 2995, 19, 35, 3007, 19, 33, 3019, 18, 33, 3031, 17, 32, 3043, 16, 29, 3055, 14, 27, 3067, 12, 24, 3079, 11, 21, 3091, 9, 19, 3103, 9, 13],
    [-1, 3247, 6, 34, 3259, 3, 34, 3271, 3, 31, 3283, 8, 31, 3295, 10, 31, 3307, 14, 30, 3319, 15, 28, 3331, 14, 25, 3343, 11, 18, 3355, 4, 9],
    [-1, 3439, 15, 38, 3451, 5, 31, 3463, 1, 17, 3475, 1, 7],
    [-1, 3839, 1, 7, 3851, 1, 15, 3863, 1, 20, 3875, 1, 22, 3887, 5, 22, 3899, 5, 20, 3911, 2, 17, 3923, 2, 17, 3935, 1, 16, 3947, 1, 16, 3959, 3, 18, 3971, 10, 24, 3983, 11, 24, 3995, 10, 23, 4007, 10, 22, 4019, 8, 21, 4031, 8, 16],
    [-1, 4263, 12, 39, 4275, 5, 32, 4287, 5, 26, 4299, 6, 23],
    [1, 2383, 34, 39, 2395, 31, 39, 2407, 28, 39, 2419, 25, 39, 2431, 20, 39, 2443, 19, 36],
    [1, 2543, 17, 33, 2555, 9, 28, 2567, 7, 17, 2579, 9, 16, 2591, 12, 18, 2603, 7, 15, 2615, 6, 10],
    [1, 2659, 8, 13, 2671, 9, 14, 2683, 8, 13, 2695, 5, 12, 2707, 3, 10, 2719, 1, 8, 2731, 1, 6, 2743, 1, 5, 2755, 1, 9, 2767, 6, 11, 2779, 11, 14],
    [1, 3627, 1, 4, 3639, 1, 5, 3651, 1, 7, 3663, 1, 7, 3675, 1, 6, 3687, 1, 6, 3699, 1, 6, 3711, 1, 8, 3723, 1, 13, 3735, 4, 10, 3747, 7, 13, 3759, 9, 15, 3771, 12, 18, 3783, 14, 18]
  ];
  const PESEK = [1.2, 1.12, 1.14];
  // -> [x, y, z, sample]: m metres after the line (fractional), o metres past the barrier on that side; y on the ground, or on the drawn verge by the barrier
  const brZaOgrajo = (m, side, o, vergeAt) => {
    const T = API.T, N = T.N, f = m / T.ds, i = ((Math.floor(f) % N) + N) % N, j = (i + 1) % N, t = f - Math.floor(f), L = (A) => lerp(A[i], A[j], t), d = L(side > 0 ? T.br : T.bl) + o, x = L(T.px) + L(T.nx) * side * d, z = L(T.pz) + L(T.nz) * side * d;
    let y = nrGround(x, z); if (vergeAt && o < 3.2) y = Math.max(y, L(T.hy) + lerp(vergeAt(i, side, d), vergeAt(j, side, d), t));
    return [x, y, z, i];
  };
  function brGumaTex() {   // a panel of the black belting over the tyres: 2.5 m, its seam, pale bolts in rows, dust along the foot
    const c = document.createElement('canvas'); c.width = 128; c.height = 64; const x = c.getContext('2d'), r = rng(2310);
    const g = x.createLinearGradient(0, 0, 0, 64); g.addColorStop(0, '#3a3d43'); g.addColorStop(0.55, '#2b2e34'); g.addColorStop(1, '#6a5a48'); x.fillStyle = g; x.fillRect(0, 0, 128, 64);
    for (let k = 0; k < 40; k++) { x.fillStyle = `rgba(${r() < 0.5 ? '150,138,120' : '10,11,14'},0.12)`; x.fillRect(r() * 128, r() * 60, 6 + r() * 30, 1 + r() * 3); }
    x.fillStyle = '#121418'; x.fillRect(0, 0, 2, 64); x.fillStyle = '#c9c7c0'; for (const y of [12, 31, 50]) for (let k = 0; k < 4; k++) x.fillRect(14 + k * 32 + (y === 31 ? 8 : 0), y, 3, 3);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // the trap's gravel (js/world-rbring.js's rbGravelTex repeated every 2.4 m: a grid from the car): 9 m along the trap by 9 m across, coarse and
  // fine stones, the rake's furrows along the lap, a few ruts where a car was dug out; an estimate from the two photographs of the patches
  function brPesekTex() {
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(2712), w2 = (X, Y, q, f) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) if (X + a > -q && X + a < S + q && Y + b > -q && Y + b < S + q) f(X + a, Y + b); };
    x.fillStyle = '#97928a'; x.fillRect(0, 0, S, S);
    for (let k = 0; k < 26; k++) { const q = 40 + r() * 70, d = r() < 0.5; w2(r() * S, r() * S, q, (X, Y) => { const g = x.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, d ? 'rgba(84,76,66,0.2)' : 'rgba(214,208,196,0.2)'); g.addColorStop(1, 'rgba(150,146,138,0)'); x.fillStyle = g; x.fillRect(X - q, Y - q, 2 * q, 2 * q); }); }
    const line = (y0, wd, st, am, f, ph) => { x.strokeStyle = st; x.lineWidth = wd; x.beginPath(); for (let X = -8; X <= S + 8; X += 8) { const Y = y0 + am * Math.sin(X / S * TAU * f + ph); if (X < 0) x.moveTo(X, Y); else x.lineTo(X, Y); } x.stroke(); };
    for (let k = 0; k < 16; k++) { const y = (k + 0.5) * 32, am = 2 + r() * 3, ph = r() * TAU, a = 0.04 + r() * 0.07; line(y, 11, `rgba(66,56,46,${a})`, am, 1, ph); line(y + 10, 8, `rgba(232,226,212,${a * 0.9})`, am, 1, ph); }   // (a furrow every 0.56 m, its lit side)
    for (const [y, a] of [[118, 0.13], [208, 0.11], [388, 0.07]]) { line(y, 15, `rgba(58,48,40,${a})`, 16, 1, y); line(y + 13, 6, `rgba(236,230,216,${a})`, 16, 1, y); }
    for (let k = 0; k < 5200; k++) { const q = 0.7 + r() * r() * 3, v = 112 + Math.floor(r() * 104); w2(r() * S, r() * S, 5, (X, Y) => {
      x.fillStyle = 'rgba(40,36,32,0.42)'; x.beginPath(); x.arc(X + 0.7, Y + 0.8, q, 0, TAU); x.fill(); x.fillStyle = `rgb(${v},${v - 5},${v - 13})`; x.beginPath(); x.arc(X, Y, q, 0, TAU); x.fill(); }); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  // the wear of the asphalt run-offs (look only; the marks' places and number are an estimate): 72 m along by the run-off's whole width (v 0 at
  // the kerb, 1 at the barrier): the paver's lanes and their seams, bleached and darker spots, the tracks of cars that ran wide, the plateau's
  // dust blown up against the barrier. One mesh a few mm over js/world-rbring.js's run-offs (LK.roTaper), whose shape it follows
  function brObrabaTex() {
    const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(2713), wx = (X, q, f) => { for (const a of [-W, 0, W]) if (X + a > -q && X + a < W + q) f(X + a); };
    x.fillStyle = 'rgba(50,57,72,0.28)'; x.fillRect(0, 0, W, H);   // (the whole of it greyer: it was as pale as sand)
    const lanes = [0, 0.27, 0.52, 0.78, 1]; for (let k = 0; k < 4; k++) { x.fillStyle = ['rgba(18,18,22,0.12)', 'rgba(200,203,207,0.06)', 'rgba(18,18,22,0.05)', 'rgba(200,203,207,0.07)'][k]; x.fillRect(0, lanes[k] * H, W, (lanes[k + 1] - lanes[k]) * H); }
    for (let k = 0; k < 46; k++) { const q = 26 + r() * 80, y = r() * H, d = r() < 0.5; wx(r() * W, q, (X) => { const g = x.createRadialGradient(X, y, 0, X, y, q), a = 0.07 + r() * 0.1, C = d ? '20,20,24' : '196,198,200'; g.addColorStop(0, `rgba(${C},${a})`); g.addColorStop(1, `rgba(${C},0)`); x.fillStyle = g; x.fillRect(X - q, y - q, 2 * q, 2 * q); }); }
    x.lineCap = 'round';
    for (const v of lanes.slice(1, 4)) { x.strokeStyle = 'rgba(20,20,23,0.3)'; x.lineWidth = 2; x.beginPath(); x.moveTo(0, v * H); for (let X = 16; X <= W; X += 16) x.lineTo(X, v * H + (X === W ? 0 : (r() - 0.5) * 0.7)); x.stroke(); }
    for (const [X, a, b] of [[150, 0, 1], [610, 0, 0.52], [860, 0.27, 1]]) { x.strokeStyle = 'rgba(20,20,23,0.24)'; x.lineWidth = 2; x.beginPath(); x.moveTo(X, a * H); x.lineTo(X, b * H); x.stroke(); }   // (a day's joint across)
    const PAR = [[30, 0.72, 330, 0.5], [120, 0.42, 420, 0.34], [330, 0.9, 380, 0.46], [470, 0.55, 300, 0.4], [600, 0.34, 460, 0.32], [700, 0.82, 340, 0.52], [860, 0.6, 420, 0.4], [945, 0.3, 260, 0.3]];   // (from px, how far across, over px, how dark)
    for (const [x0, far, len, al] of PAR) for (const dv of [0, 0.105]) for (let k = 0; k < 40; k++) {   // (two wheels 1.6 m apart, away from the lap and slowly along; they thin out)
      const f = (t) => [x0 + len * t, (0.01 + dv + (far - 0.1) * Math.sin(t * Math.PI / 2) ** 1.25) * H], t0 = k / 40, [ax, ay] = f(t0), [bx, by] = f(t0 + 1 / 40), a = al * 0.62 * Math.min(1, t0 * 7 + 0.15, (1 - t0) * 1.5) * (0.8 + 0.2 * Math.sin(k * 1.7 + x0));
      for (const s of [-W, 0]) { if (Math.max(ax, bx) + s < -9 || ax + s > W + 9) continue; x.lineCap = 'butt'; for (const [q, wd] of [[0.3, 9], [0.36, 4.5]]) { x.strokeStyle = `rgba(16,16,19,${a * q})`; x.lineWidth = wd; x.beginPath(); x.moveTo(ax + s, ay); x.lineTo(bx + s, by); x.stroke(); } }   // (soft at its sides)
    }
    for (let k = 0; k < 150; k++) { const q = 14 + r() * 46, y = H * (1 - 0.2 * r() * r()); wx(r() * W, q * 2, (X) => { const g = x.createRadialGradient(X, y, 0, X, y, q); g.addColorStop(0, 'rgba(150,146,138,0.1)'); g.addColorStop(1, 'rgba(150,146,138,0)'); x.fillStyle = g; x.save(); x.translate(X, 0); x.scale(2, 1); x.translate(-X, 0); x.fillRect(X - q, y - q, 2 * q, 2 * q); x.restore(); }); }
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  // the paint of the run-offs, one picture for all of it, 40 m along a repeat: the band along the track limit (blue between white lines, as in the
  // photograph from the main grandstand; widths and shade an estimate), the blue field outside Turn 1 and the turquoise ones at 2.5-2.7 km (Sentinel-2,
  // ten scenes of both seasons; solid or striped cannot be told at its 10 m: an estimate). Matte and worn: specks rubbed down to the asphalt, more of
  // them in patches, the paver's seams, the marks of wheels that crossed it
  const BARVE = { pas: [4, 60, 1.58], modra: [72, 264, 17.5], turk: [280, 436, 13] }, brV = (s, o) => 1 - (BARVE[s][0] + o / BARVE[s][2] * (BARVE[s][1] - BARVE[s][0])) / 512;   // (from px, to px of 512, metres across)
  function brBarvaTex() {
    const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }), r = rng(2714), AS = [103, 106, 113], ROBA = [191, 189, 182], TR = [[0, 66, [62, 92, 148]], [66, 272, [76, 97, 150]], [272, 440, [116, 144, 158]], [440, H, AS]];
    const v = ([y0, y1], f) => { x.save(); x.beginPath(); x.rect(0, y0, W, y1 - y0); x.clip(); f(y0, y1 - y0); x.restore(); };
    x.fillStyle = 'rgb(30,30,30)'; x.fillRect(0, 0, W, H);   // first how much of the paint is gone (of 255), read back below
    for (const [t, n, q0, dq] of [[TR[0], 34, 8, 22], [TR[1], 46, 16, 50], [TR[2], 38, 16, 50]]) v(t, (y0, h) => { for (let k = 0; k < n; k++) {
      const q = q0 + r() * dq, X = r() * W, y = y0 + r() * h, C = r() < 0.55 ? 205 : 14, a = 0.25 + r() * 0.5;
      for (const s of [-W, 0, W]) { x.save(); x.translate(X + s, y); x.scale(2.4, 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, q); g.addColorStop(0, `rgba(${C},${C},${C},${a})`); g.addColorStop(1, `rgba(${C},${C},${C},0)`); x.fillStyle = g; x.fillRect(-q, -q, 2 * q, 2 * q); x.restore(); }
    } });
    const im = x.getImageData(0, 0, W, H), D = im.data;
    for (const [y0, y1, B] of TR) for (let y = y0, k = y0 * W * 4; y < y1; y++) { const P = y0 === 0 && (y < 9 || y >= 55) ? ROBA : B; for (let X = 0; X < W; X++, k += 4) { const C = r() * 255 < D[k] ? AS : P, m = 0.93 + 0.14 * r(); D[k] = C[0] * m; D[k + 1] = C[1] * m; D[k + 2] = C[2] * m; } }
    x.putImageData(im, 0, 0);
    for (const t of [TR[1], TR[2]]) v(t, (y0, h) => { x.fillStyle = 'rgba(24,26,32,0.24)'; for (let y = y0 + 42; y < y0 + h; y += 42) x.fillRect(0, y, W, 1.5); for (const X of [330, 790]) x.fillRect(X, y0, 1.5, h); });   // (the paver's lanes, a day's joints)
    for (const [t, n, d] of [[TR[0], 9, 0], [TR[1], 6, 19], [TR[2], 6, 19]]) v(t, (y0, h) => { for (let k = 0; k < n; k++) {   // (wheels 1.6 m apart, slowly away from the lap)
      const X = r() * W, len = d ? 560 + r() * 420 : 120 + r() * 240, a0 = y0 + (d ? r() * 0.5 * h : 0), a1 = d ? a0 + (0.2 + r() * 0.35) * h : y0 + h, al = (d ? 0.08 : 0.12) + r() * 0.16;
      for (const s of [-W, 0]) for (const e of d ? [0, d] : [0]) for (const wd of d ? [3.4, 1.8] : [7, 4]) { x.strokeStyle = `rgba(20,20,24,${al * 0.6})`; x.lineWidth = wd; x.beginPath(); for (let q = 0; q <= 12; q++) { const p = q / 12, Y = a0 + e + (a1 - a0) * Math.sin(p * Math.PI / 2); if (q) x.lineTo(X + s + len * p, Y); else x.moveTo(X + s, Y); } x.stroke(); }
    } });
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  // tables with a row every few metres of the lap, s numbers a row (brGl: their corners rounded)
  const brKl = (K, s, m, c) => { const n = K.length / s; let q = 0; while (q < n - 2 && m > K[(q + 1) * s]) q++; return lerp(K[q * s + c], K[(q + 1) * s + c], clamp((m - K[q * s]) / (K[(q + 1) * s] - K[q * s]), 0, 1)); };
  const brGl = (K, s, m, c) => (brKl(K, s, m - 6, c) + brKl(K, s, m - 3, c) + brKl(K, s, m, c) + brKl(K, s, m + 3, c) + brKl(K, s, m + 6, c)) / 5;
  // the painted fields on the run-offs: [side, strip of BARVE, the strip's inner line, then: m after the line, from, to (metres from the centre line)]; the first one
  // starts 10 m late: the builder paints the name of a place there (2517.6-2521.3 m) and the field would cover half of it
  const BR_POLJA = [
    [1, 'turk', 10.5, 2521.7, 10.6, 18.7, 2532, 10.6, 22.5, 2544, 10.8, 23, 2556, 10.8, 22, 2564, 11, 21.5],
    [1, 'turk', 10.5, 2576, 13.5, 23, 2588, 14, 23, 2604, 13.5, 22.5, 2620, 12, 21, 2640, 11, 20.5, 2664, 11, 21, 2680, 10.8, 22.5, 2696, 10.7, 20.5, 2708, 10.7, 18.5]];
  // Turn 1, left, behind the barrier: the blue's outer limit, and the paved ground's (the paddock beside the first 280 m, then the asphalt up to the gravel); only to be seen
  const BR_MODRA = [224, 10.9, 228, 11, 240, 14, 252, 14, 264, 15, 276, 16, 288, 18, 300, 21, 312, 22.5, 324, 23.5, 336, 25, 348, 26, 360, 27, 372, 26.5, 384, 24.5, 396, 22, 408, 20, 420, 18, 432, 15, 444, 13, 452, 11];
  const BR_TLAK = [56, 62, 250, 62, 262, 52, 274, 38, 286, 27.3, 299, 28.8, 311, 31.8, 323, 32.8, 335, 34.8, 347, 35.8, 371, 35.8, 383, 35.5, 395, 32.8, 407, 30.7, 419, 27.7, 431, 26.8, 443, 22.3, 467, 22.3, 478, 16.5];
  const brTlakY = (hy, rob, out, o, x, z) => { const g = nrGround(x, z) + 0.05; return o <= rob ? hy + 0.036 : Math.max(g, lerp(hy + 0.036, g, sstep(0, clamp(out - rob, 2, 16), o - rob))); };
  // rows across a painted field: cols(m, i, j, t) -> [[metres from the centre line, alpha], ...]; vez: which columns to join; crisp ends (0.35 m)
  function brPolje(rb, side, s, o0, m0, m1, cols, y, vez) {
    const T = API.T, N = T.N, M = [m0 - 0.35, m0]; for (let m = m0 + 4; m < m1 - 1; m += 4) M.push(m); M.push(m1, m1 + 0.35); let pr = -1;
    for (let q = 0; q < M.length; q++) {
      const m = M[q], f = m / T.ds, i = ((Math.floor(f) % N) + N) % N, j = (i + 1) % N, t = f - Math.floor(f), L = (A) => lerp(A[i], A[j], t), g = 0.95 + 0.1 * brH(Math.round(m / 12), side, 3), kon = q && q < M.length - 1 ? 0.92 : 0, row = [], col = [], uv = [];
      for (const [o, a] of cols(m, i, j, t)) { const x = L(T.px) + L(T.nx) * side * o, z = L(T.pz) + L(T.nz) * side * o; row.push([x, y(i, j, t, o, x, z), z]); col.push([g, g, g, a * kon]); uv.push([m / 40, brV(s, o - o0)]); }
      const n = row.length - 1; if (side < 0) { row.reverse(); col.reverse(); uv.reverse(); }
      const r = rb.row(row, col, uv); if (pr >= 0) for (const [a, b] of vez) rb.link(pr, r, side < 0 ? n - b : a, side < 0 ? n - a : b); pr = r;
    }
  }
  function brModra(rp) {   // (over the pit exit lane too, as there; a gap for its two white lines)
    const T = API.T, V = T._pv || T._pave(), e = (c, i, j, t) => lerp(V[3 * i + c], V[3 * j + c], t);
    brPolje(rp, -1, 'modra', 9.7, 224, 450, (m, i, j, t) => { const a = lerp(T.bl[i], T.bl[j], t) + 0.35, b = Math.max(a + 0.3, brGl(BR_MODRA, 2, m, 1)), q = (o) => clamp(o, a, b), e0 = e(0, i, j, t), e1 = e(1, i, j, t); return [[a, 1], [q(e0 + 0.08), 1], [q(e0 + 0.38), 1], [q(e1 - 0.38), 1], [q(e1 - 0.08), 1], [b - 0.15, 1], [b, 0]]; },
      (i, j, t, o, x, z) => { const hy = lerp(T.hy[i], T.hy[j], t), e1 = e(1, i, j, t); return o <= e1 ? hy + 0.034 : brTlakY(hy, e1, brGl(BR_TLAK, 2, (i + t) * T.ds, 1), o, x, z) + 0.01; }, [[0, 1], [2, 3], [4, 6]]);
  }
  function brTlak({ exclPush, root, tex }, rt, rb) {
    const T = API.T, N = T.N, V = T._pv || T._pave(), P2 = API.NR || { n1: () => 0.5 }, n = Math.round((BR_TLAK[BR_TLAK.length - 2] - BR_TLAK[0]) / 4); let pr = -1, pw = -1;
    for (let q = 0; q <= n; q++) {
      const m = BR_TLAK[0] + q * 4, i = Math.round(m / T.ds) % N, e = V[3 * i + 1], d = Math.max(1, brGl(BR_TLAK, 2, m, 1) - e), p = sstep(292, 262, m), kon = clamp(Math.min(q, n - q) / 2, 0, 1), row = [], col = [], uv = [], ob = [], obc = [], obu = [];
      for (const f of [0, 0.05, 0.13, 0.25, 0.4, 0.6, 0.8, 0.94, 1]) {
        const o = e - 0.12 + f * (d + 0.12), x = T.px[i] - T.nx[i] * o, z = T.pz[i] - T.nz[i] * o, g = 0.92 + 0.16 * P2.n1(x * 0.5, z * 0.5);
        row.push([x, brTlakY(T.hy[i], e, e + d, o, x, z), z]); col.push([lerp(1, 1.4, p) * g, lerp(1, 1.41, p) * g, lerp(1.03, 1.42, p) * g, f < 1 ? kon : 0]); uv.push([x / 8, -z / 8]);
        ob.push([x, row[row.length - 1][1] + 0.008, z]); obc.push([1, 1, 1, f < 1 ? 0.85 * p * kon : 0]); obu.push([m / 72 + 0.2, 1 - 0.9 * (o - e) / 52]);   // (the paver's lanes, seams and wheels of the run-offs' wear)
        if (f > 0.1 && f < 1 && p > 0.5) exclPush(x, z, 5);   // (no trees and tufts on it)
      }
      for (const A of [row, col, uv, ob, obc, obu]) A.reverse(); const r = rt.row(row, col, uv); if (pr >= 0) rt.link(pr, r, 0, 8); pr = r;
      if (p > 0) { const r2 = rb.row(ob, obc, obu); if (pw >= 0) rb.link(pw, r2, 0, 8); pw = r2; } else pw = -1;
    }
    const mt = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -3 }), b = new THREE.Mesh(rt.geometry(), mt);
    mt.userData.wet = true; b.renderOrder = -5; b.receiveShadow = true; b.matrixAutoUpdate = false; b.updateMatrix(); b.name = 'buriram paved ground'; root.add(b);
  }
  function brObraba(o9, st) {
    const { root, out, vergeAt } = o9, T = API.T, N = T.N, ds = T.ds, w = T.w, rp = new RB(true, true), rt = new RB(true, true), nS = Math.max(1, Math.round(API.rbLook.buriram.roTaper[1] / ds)), nB = Math.max(1, Math.round(26 / ds)), nP = Math.max(1, Math.round(9 / ds)), rb = new RB(true, true), nT = Math.max(1, Math.round(API.rbLook.buriram.roTaper[0] / ds)), ST = 2, V = [0, 0.12, 0.5, 1], RIM = [[0.6, 0.75, 0.98], [2.6, 0, 0.93]], kerb = [new Uint8Array(N), new Uint8Array(N)]; st.obraba = 0;
    for (let i = 0; i < N; i++) if (T.curb[i]) for (const side of [-1, 1]) if (side * T.k[i] > 0 || Math.abs(T.k[i]) > 1 / 70) kerb[side > 0 ? 1 : 0][i] = 1;   // (the kerbs as the builder lays them: the inside of a bend, both sides of a tight one)
    pitKerbs(kerb); if (T.gravL) brModra(rp);
    for (const side of [-1, 1]) {
      const flag = side > 0 ? T.gravR : T.gravL, bar = side > 0 ? T.br : T.bl, K = kerb[side > 0 ? 1 : 0]; if (!flag) continue;
      const O = new Float32Array(N), HO = new Float32Array(N).fill(0.028), I = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        let k = 0; if (flag[i]) { k = 1; while (k < nT && flag[(i + k) % N] && flag[(i - k + N) % N]) k++; }
        I[i] = w + (K[i] ? T.curbW : 0.05); if (!k) continue;
        O[i] = lerp(I[i] + 0.1, bar[i] - 0.7, sstep(0, 1, k / nT)); HO[i] = Math.max(0.028, vergeAt(i, side, O[i]) + 0.03);
      }
      for (let q = 0; q < 2 * N; q++) { const i = q % N, j = (i + 1) % N, a = N - 1 - i, b = (a - 1 + N) % N; if (flag[j]) HO[j] = Math.max(HO[j], HO[i] - 0.012); if (flag[b]) HO[b] = Math.max(HO[b], HO[a] - 0.012); }   // (as the builder's own rise)
      const wide = (k) => O[k] && O[k] - I[k] >= 2.7;
      const rise = (k, o) => T.hy[k] + 0.034 + (HO[k] - 0.028) * clamp((o - I[k]) / Math.max(0.1, O[k] - I[k]), 0, 1);
      for (const F of BR_POLJA) if (F[0] === side) { const Kp = F.slice(3); brPolje(rp, side, F[1], F[2], Kp[0], Kp[Kp.length - 3], (m) => { const a = brGl(Kp, 3, m, 1), b = brGl(Kp, 3, m, 2); return [[a, 0], [a + 0.12, 1], [b - 0.2, 1], [b, 0]]; }, (i, j, t, o) => lerp(rise(i, o), rise(j, o), t), [[0, 3]]); }
      for (let i = 0, pr = -1; i <= N; i++) {   // (the band, sample by sample; round a kerb it swings out over 26 m, no kink; the builder's own band under it is in the asphalt's grey: LK.grn)
        const k = i % N; if (!O[k] || O[k] - I[k] < 2.7) { pr = -1; continue; }
        let e = nP; for (let q = 1; q < nP; q++) if (!wide((k + q) % N) || !wide((k - q + N) % N)) { e = q; break; }   // (the paint thins out over 9 m at its ends, no point and no cut)
        let m = nB; for (let q = 0; q < nB; q++) if (K[(k + q) % N] || K[(k - q + N) % N]) { m = q; break; }
        const b0 = w + lerp(T.curbW, 0.05, sstep(0, 1, m / nB)), row = [0.76, 2.34].map(o => { const v = Math.min(b0 + o, Math.max(I[k] + 0.05, O[k] - 0.2)); return [T.px[k] + T.nx[k] * side * v, T.hy[k] + 0.038 + (HO[k] - 0.028) * clamp((v - I[k]) / (O[k] - I[k]), 0, 1), T.pz[k] + T.nz[k] * side * v]; }), uv = [[i * ds / 40, brV('pas', 0)], [i * ds / 40, brV('pas', 1.58)]], g = 0.95 + 0.1 * brH(Math.round(i / 6), side, 5), al = 0.94 * sstep(0, 1, e / nP);
        if (side < 0) { row.reverse(); uv.reverse(); }
        const r = rp.row(row, [[g, g, g, al], [g, g, g, al]], uv); if (pr >= 0) rp.link(pr, r, 0, 1); pr = r;
      }
      for (let i = 0, pr = -1; i <= N; i++) {   // (the builder's own band is one flat colour: under this asphalt, the run-off's own, it is gone; only the blue one is left)
        const k = i % N; if (!flag[k] && !flag[(k + 1) % N] && !flag[(k - 1 + N) % N]) { pr = -1; continue; }
        let m = nS; for (let q = 0; q < nS; q++) if (K[(k + q) % N] || K[(k - q + N) % N]) { m = q; break; }
        const row = [0.84, 2.26].map(d => { const v = Math.min(w + lerp(T.curbW, 0.05, sstep(0, 1, m / nS)) + d, O[k] ? Math.max(I[k] + 0.1, O[k] - 0.3) : I[k] + 0.1); return [T.px[k] + T.nx[k] * side * v, (O[k] ? rise(k, v) : T.hy[k] + 0.034) + 0.002, T.pz[k] + T.nz[k] * side * v]; }); if (side < 0) row.reverse();
        const r = rt.row(row, [[1.02, 1.02, 1.04, 1], [1.02, 1.02, 1.04, 1]], row.map(([x, , z]) => [x / 8, -z / 8])); if (pr >= 0) rt.link(pr, r, 0, 1); pr = r;
      }
      let prev = -1, pi = 0;
      for (let i = 0; i <= N; i++) {   // (where a run-off begins and ends, every sample: the wear starts and stops with it, no cut)
        const k = i % N; if (!flag[k]) { prev = -1; continue; } if (i % ST && flag[(k + nT + 2) % N] && flag[(k - nT - 2 + N) % N]) continue;
        const row = [], col = [], uv = [], u = i * ds / 72 + (side > 0 ? 0.41 : 0), a = sstep(1.2, 8, O[k] - I[k]);
        for (const v of V) { const o = lerp(I[k], O[k], v), y = T.hy[k] + lerp(0.028, HO[k], v) + 0.012; row.push([T.px[k] + T.nx[k] * side * o, y, T.pz[k] + T.nz[k] * side * o]); col.push([1, 1, 1, v ? a : 0.25 * a]); uv.push([u, 1 - v]); }
        const sl = Math.min(4, Math.hypot(1, (O[(k + ST) % N] - O[(k - ST + N) % N]) / (2 * ST * ds)));   // (where the edge cuts across the road's direction, the rim as wide square to it)
        for (const [d, al, tv] of RIM) { const m = d * sl * (0.75 + 0.5 * Math.sin(i * 0.9 + side) * Math.sin(i * 0.37)), o = Math.min(O[k] + m, bar[k] - 0.15); row.push([T.px[k] + T.nx[k] * side * o, T.hy[k] + Math.max(0.03, vergeAt(k, side, o) + 0.045), T.pz[k] + T.nz[k] * side * o]); col.push([1, 1, 1, a * al]); uv.push([u, 1 - tv]); }   // (over the edge onto the grass, dust and grit unevenly: no knife-cut line between the asphalt and the turf)
        if (side < 0) { row.reverse(); col.reverse(); uv.reverse(); }
        const r = rb.row(row, col, uv); if (prev >= 0) { rb.link(prev, r, 0, V.length + RIM.length - 1); st.obraba += (i - pi) * ds; } prev = r; pi = i;
      }
    }
    brTlak(o9, rt, rb);
    if (rb.empty) return;
    const tx = brObrabaTex(), mt = new THREE.MeshLambertMaterial({ map: tx, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -3 }), m = new THREE.Mesh(rb.geometry(), mt);
    mt.userData.wet = true; if (out.ownTex) out.ownTex.push(tx);   // (darker with the road in the rain: js/render.js, applyRoad)
    m.renderOrder = -3; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'buriram run-off wear'; root.add(m);
    if (rp.empty) return;
    const tp = brBarvaTex(), mp = new THREE.MeshLambertMaterial({ map: tp, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -3 }), b = new THREE.Mesh(rp.geometry(), mp);   // (transparent for its place in the order only: the tyre marks and the dust go over it)
    mp.userData.wet = true; if (out.ownTex) out.ownTex.push(tp); b.renderOrder = -4; b.receiveShadow = true; b.matrixAutoUpdate = false; b.updateMatrix(); b.name = 'buriram track limit band'; root.add(b);
  }
  // the patches: one mesh, a row every 4 m, the edge towards the lap ragged; the service roads cross it (drawn over it). At the far edge of the
  // wide ones, as in the photograph: a wall of tyres under black belting and behind it a fence of welded mesh on grey posts, their tops bent
  // towards the lap (which bends have it is an estimate); none across a road, a marshal's hut or a grandstand (excluded)
  function brPesek({ scen, exclPush, CR, root, out, tex, excluded, vergeAt }, st) {
    const T = API.T, N = T.N, rb = new RB(true, true), rw = new RB(true), rf = new RB(true), Q = 9, STEP = 4, POST = [0.6, 0.61, 0.61], W1 = [1, 1, 1], TOP = [0.75, 0.75, 0.78], P2 = API.NR || { n1: () => 0.5 }; st.pesek = 0; st.zid = 0;
    const add = (r, mat, name, shade, ord) => { if (r.empty) return; const m = new THREE.Mesh(r.geometry(), mat); if (ord) m.renderOrder = ord; m.receiveShadow = shade; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m); }, own = (t) => { if (out.ownTex) out.ownTex.push(t); return t; };
    for (const P of BR_PESEK) {
      const side = P[0], K = []; for (let k = 1; k < P.length; k += 3) K.push([P[k], P[k + 1], P[k + 2]]);
      const a0 = K[0][0], a1 = K[K.length - 1][0], m0 = a0 - 9, n = Math.round((a1 - a0 + 18) / STEP), at = (m, c) => { let k = 0; while (k < K.length - 2 && m > K[k + 1][0]) k++; return lerp(K[k][c], K[k + 1][c], clamp((m - K[k][0]) / (K[k + 1][0] - K[k][0]), 0, 1)); };
      const avg = (m, c) => (at(m - 8, c) + at(m - 4, c) + at(m, c) + at(m + 4, c) + at(m + 8, c)) / 5, E = [], LIM = [];
      for (let q = 0; q <= n; q++) {   // (no further out than this stretch is the nearest part of the lap; at most 2.4 m a row: no teeth in the wall)
        const m = m0 + q * STEP, lo = Math.max(0.55, avg(m, 1)); let hi = Math.max(lo + 0.4, avg(m, 2));
        for (; hi > lo + 0.4; hi -= 1) { const p = brZaOgrajo(m, side, hi), nn = nrNear(p[0], p[2]); if (nn.i < 0) break; const di = Math.abs(nn.i - p[3]); if (Math.min(di, N - di) * T.ds < 45 && nn.dd > hi - 4) break; }
        LIM.push(hi);
      }
      const even = (q) => { let v = 1e9; for (let k = 0; k <= n; k++) v = Math.min(v, LIM[k] + 2.4 * Math.abs(k - q)); return v; };
      for (let q = 0; q <= n; q++) {
        const m = m0 + q * STEP, end = Math.sqrt(clamp(Math.min(q, n - q) / 2.4, 0.01, 1)), mid = (avg(m, 1) + avg(m, 2)) / 2, hw = Math.max(1.2, (avg(m, 2) - avg(m, 1)) / 2) * end;
        const lo = Math.max(0.55, mid - hw + (P2.n1(m * 0.9, a0) - 0.5) * 2.4), hi = Math.max(lo + 0.4, Math.min(mid + hw, even(q)));
        const w = brZaOgrajo(m, side, hi + 0.5), zid = q > 1 && q < n - 1 && hi - lo > 8 && !excluded(w[0], w[2]);
        E.push([m, lo, zid ? hi : Math.max(lo + 0.3, hi - P2.n1(m * 0.9 + 50, a0) * 1.8), zid]);
      }
      let prev = -1;
      for (const [m, lo, hi, zid] of E) {
        if (hi - lo < 1.8 && m > m0 && m < m0 + n * STEP) { prev = -1; continue; }   // (no thread of sand between two parts)
        const row = [], col = [], uv = [], r0 = (hi - lo) / Q * 0.6, kon = Math.min(1, Math.max(0, hi - lo - 1.6) / 3, Math.min(m - m0, m0 + n * STEP - m) / 7);   // (kon: it thins out towards its ends, no cut corner)
        for (let j = 0; j < Q; j++) {
          const rob = Math.min(1.7, (hi - lo) * 0.24), o = j === 0 ? lo : j === Q - 1 ? hi : lerp(lo + rob, zid ? hi - 0.05 : hi - rob, (j - 1) / (Q - 3)), p = brZaOgrajo(m, side, o, vergeAt), w = (0.86 + 0.26 * P2.n1(p[0] * 1.4, p[2] * 1.4)) * (j === 0 ? 0.84 : 1);   // (raked beds, a little lighter and darker; the outer 0.9 m thins out into the grass)
          row.push([p[0], p[1] + 0.05, p[2]]); col.push([...PESEK.map(v => v * w), j === 0 || j === Q - 1 && !zid ? 0 : kon]); uv.push([m / 9, (o + 2.6 * P2.n1(m * 0.7, a0 + 9)) / 9]);
          exclPush(p[0], p[2], r0 + 1.2); CR.avoid(p[0], p[2], r0 + 1);
        }
        if (side < 0) { row.reverse(); col.reverse(); uv.reverse(); }
        const r = rb.row(row, col, uv); if (prev >= 0) { rb.link(prev, r, 0, Q - 1); st.pesek += (hi - lo) * STEP; } prev = r;
      }
      let w0 = -1, f0 = -1, al = 0;
      for (let q = 0; q <= n; q++) {
        const [m, , hi, zid] = E[q]; if (!zid || !(E[q - 1][3] || E[q + 1][3])) { w0 = f0 = -1; continue; }
        const A = brZaOgrajo(m, side, hi + 0.1), B = brZaOgrajo(m, side, hi + 0.9), F = brZaOgrajo(m, side, hi + 1.3), C = brZaOgrajo(m, side, hi + 0.85), y = Math.min(A[1], B[1]), u = al / 2.5, yf = F[1]; al += STEP;
        let p = [[A[0], y - 0.3, A[2]], [A[0], y + 1.02, A[2]], [B[0], y + 1.02, B[2]], [B[0], y - 0.3, B[2]]], uv = [[u, 0], [u, 0.98], [u, 0.8], [u, 0.05]], c = [W1, W1, TOP, W1];
        let pf = [[F[0], yf + 0.1, F[2]], [F[0], yf + 2.7, F[2]], [C[0], yf + 3.15, C[2]]], uf = [[u, 0], [u, 1.06], [u, 1.3]], cf = [POST, POST, POST];
        const g = scen.get(F[0], F[2]), rot = Math.atan2(T.tz[F[3]], T.tx[F[3]]); box(g, F[0], yf - 0.2, F[2], 0.08, 2.95, 0.1, rot, POST, null, true);
        if (side < 0) { p.reverse(); uv.reverse(); c.reverse(); pf.reverse(); uf.reverse(); cf.reverse(); }
        const r = rw.row(p, c, uv), rr = rf.row(pf, cf, uf); if (w0 >= 0) { rw.link(w0, r, 0, 3); rf.link(f0, rr, 0, 2); st.zid += STEP; } w0 = r; f0 = rr;
        exclPush(F[0], F[2], 3); CR.avoid(F[0], F[2], 2.5);
      }
    }
    const gm = new THREE.MeshLambertMaterial({ map: own(brPesekTex()), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); gm.userData.wet = true;   // (wet gravel darkens with the road)
    add(rb, gm, 'buriram gravel', true, -3);
    add(rw, new THREE.MeshLambertMaterial({ map: own(brGumaTex()), vertexColors: true }), 'buriram tyre walls', true);
    add(rf, new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), 'buriram mesh fences', false);
  }

  // the floodlight masts round the circuit (seen in the photograph from the main grandstand: thin grey poles, 22 m, a cross-arm with four
  // lamps; their height from the horizon in it, their places an estimate: every 170 m, by turns outside and inside the lap, clear of the
  // roads and the buildings); in the scenery's chunks, no draws of their own.
  // At night the game's own 9 m poles stay the light: from the chase camera these lamps are above the picture
  function brStebri({ scen, exclPush, CR, excluded }, st) {
    const T = API.T, L = T.len, GREY = [0.44, 0.48, 0.54], LAMP = [0.9, 0.9, 0.86], n = Math.round(L / 170); st.stebri = 0;
    for (let k = 0; k < n; k++) for (let t = 0; t < 8; t++) {
      const m = (k + 0.45) / n * L + (t % 4) * 9, side = (k + (t > 3 ? 1 : 0)) % 2 ? 1 : -1, o = 4 + (t % 2) * 5, [x, y, z, i] = brZaOgrajo(m, side, o), nn = nrNear(x, z), d = m > L / 2 ? m - L : m;
      if (d > -200 && d < 120 && side < 0 || T.k[i] * side > 1 / 120 || nn.i < 0 || nn.dd < 3 || excluded(x, z)) continue;   // (not among the pits, nor inside a bend: there it stands before the camera)
      const g = scen.get(x, z), fx = -T.nx[i] * side, fz = -T.nz[i] * side, rot = Math.atan2(T.tz[i], T.tx[i]), c = Math.cos(rot), s = Math.sin(rot);
      cyl(g, x, y - 0.3, z, 0.17, 22.3, 5, GREY, GREY, 0.09);
      box(g, x, y + 21.75, z, 3.4, 0.12, 0.12, rot, GREY, null, true);
      for (const u of [-1.55, -0.55, 0.55, 1.55]) { box(g, x + c * u + fx * 0.25, y + 21.45, z + s * u + fz * 0.25, 0.55, 0.42, 0.4, rot, GREY, null, true); box(g, x + c * u + fx * 0.48, y + 21.5, z + s * u + fz * 0.48, 0.45, 0.32, 0.05, rot, LAMP, LAMP, true); }
      exclPush(x, z, 2); CR.avoid(x, z, 1); st.stebri++; break;
    }
  }

  /* the puddles without a drawn outline: the shared puddles (js/render-cesta.js LUZE) lay a dark wet rim, 10-20 cm, round each: on a lap as flat and
     as evenly paved as this one it reads, from the chase camera, as cracks in loops. Just before them (their piece is put in after this one, before
     envmap_fragment) the light of the rim is raised by as much as they take, so that only the water is left, its shore fading out (BR_OB). The same cqD, cqT, cqS and
     cqE as there. Only the road with the second round's wear has them (uCeX: not on NIZKA, whose rain has no such puddles); the road's material comes from
     World.cesta.finish later, before js/render.js lays the rain on it: hence the setter (as js/world-sipka.js) */
  const BR_OB = 0.42, BR_LUZE = `if ( uCqP.x > 0.01 ) {
  float brS = 0.03 + 0.0022 * length( cqEye() - vAsW ), brT = 0.345 - 0.14 * uCqP.x, brU = uCqT.w * smoothstep( 0.1, 0.6, uCqP.x );
  float brD = ceVoda * ( 0.75 + 0.6 * ( cqA.a - 0.5 ) ) + 0.34 * ( cqB.a - 0.5 ) + 0.18 * ( cqA.a - 0.5 ) + 0.05 * ( cqA.r - 0.5 );
  float brP = smoothstep( brT, brT + brS, brD ) * brU, brE = smoothstep( brT - 0.09 - brS, brT - 0.02, brD ) * brU * ( 1.0 - brP );
  outgoingLight /= 1.0 - ${BR_OB} * brE * uCqP.x;
}
`;
  const BR_CM = new WeakMap(), BR_CESTA = { configurable: true, enumerable: true, get() { return BR_CM.get(this); }, set(m) { BR_CM.set(this, m); brLuze(m); } };   // (an accessor that holds nothing of the world: V8 keeps it in the shape of `out`, shared by all the tracks, docs/nestabilni-testi.md, 51)
  function brLuze(m) {
    const U = m && m.userData.ceU; if (!U || !U.uCeX || m.userData.brLuze) return; m.userData.brLuze = true;
    const prej = m.onBeforeCompile, kljuc = 'brLuze|' + m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { prej.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', BR_LUZE + '#include <envmap_fragment>'); };
    m.customProgramCacheKey = () => kljuc; m.needsUpdate = true;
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
  // LK.extra: the service roads, the pond and the wetlands, the main grandstand, the building behind the pits (an OSM outline as a box:
  // white render, a grey roof), the horizon; before the crowds and the trees, which keep clear of them
  /* ---- the open ground past the barriers (LK.ground): the earth is bare on large parts of this site, as the satellite shows it, and the
     grass thin and straw-coloured round it; only the infield's strips, the loops' middles and the fields are green. BR_GOLO: how bare, 0-9,
     in cells of 12 m (69 x 128, from x -409.1, z -1271.2, by rows), from the vegetation index of five clear passes of Sentinel-2 at the
     end of the rainy season (14. 10. and 3. 12. 2024, 3. 12. and 8. 12. 2025, 8. 12. 2026; 10 m; paint, asphalt, roofs and water left
     out, filled from the ground beside them): docs/zasluge/buriram.md. The bare patches' edges come from noise (approximate: a cell is 12 m).
     The lawns keep World's own look (grassLook, js/world.js: its tones are repeated here, a material marked with userData.grassLook is
     left alone there). In the ground's shader: no mesh, no draw call more ---- */
  const BR_GOLO = '000000001340001000000000000000000000000000000000122000000000110000000000000000240000000100021000000000000000000000000134000000000021000000000000000000000000540031012121001231000001000000032000000000000000000000000000000000000432000015421232431000001000000040000000000000000000'
    + '000000000110000000111000013244555510000000000000010000000000000111000000000000210000000000000013588876641000100110000110000000000000000000000000000120000000000000014899999984000000451101420000000000000000000000000000020000000000000016999999997200000562656620000000000000000000'
    + '000000000010000000000000028999999999620000221236200000000000000000000000000000000000000000000018999999999840000011001000000000000000000000000000000000000000000000139999999999974100016410000000000000000000000000000000000430000000000249999878999997100017652100000012200000000000'
    + '000000000000661000000000369974101379997200002211100000012100000000000000000000000520000000000479810000238985100100000000000000000000000000000000000000310000000001479700001216974001200000000000000000000000000000000000000110000000001488500012105972000100001000000000000000000000'
    + '000000000000000000000001489410001005971002643323100000000000000000000000000000000000000000002688210013105961016996411000000000000000000000000000000000000000000002898100013017951027876100000000000000000000000000000000000000000000001898100027239950001111200000000000000000000000'
    + '000000000000000000000002898100026559720000016710000000000000000000000000000000000000000000004884100024457510000048400000000000000000000000000000000000000000000018884100001022210001233000000024100000000000000000000000110000000000029982000001011110000000000000012000000000000000'
    + '000000000220000000000039981000001000120000000000000000000000000000000000000000020000000000049992000010131120000000100000000000000000000000000000000020000000000039993000030121100000000200000000000000000000000000000000000000000000026893100030110100000000020000000000000000000000'
    + '000000000000000000000025771000240000000000000120000000000000000000000000000000000000000000025850000230000000000001660000000000000000000000000000000000000000000147850000111000000001203640000000000000000000000000000000000000000000158950001211000011000000000000000000000000000000'
    + '000000000000000000000158950000000000011000000000000000000000000000000000000000000000000000157720000000000023000000000000000000000000000001000000000000000000000156610001100000043000000000000000000000000000012000000000000000000000157600013100000133000000000000000000000000000114'
    + '000000000000000000000169710013101000100000002220000000000000000000234000000000000000000000159600011002100111000004660000000000000000000243000000000000000000000359600010002100111000004420000000000000000001123000000000000000000000479600000001000100000001000000000000000000002224'
    + '000000000000000000001568400000000000000000000000000000000000000002335000000000000000000000566312201123100000000000000000000000000000003565000000000000000000000466434421245200000000000000000000000000000012566000000000121000000001365445531045200004200000000000000012201123333699'
    + '000000000221001000001254235551055200005431334544333211266432246799999000000000100000012002255227772156634347777423576665433577667788999999000000000001142123323255326772146777899998644565553333579999688999999000000000001364443122223337742233579899999988776542356789998389999999'
    + '000000000122355788788762127950242247899999999999864568999999459999999000000000122258999878994126850341256899999999886532246899997359988897000000001333489999757985238840342254899877554210000011279998477764431000000002434899999756863368751332232795100000000001121049998575321010'
    + '000000002415999999887742489544443133561000000000013653138997664310000000000002326999999997543599533452014520021100000004654337996575400000000000003459999999999623799523452004610362000000001664237984377400000000000003459999998777634888502351004612530000000000342028983169500000'
    + '000000003469999963245445765301240004755300000000000210049972017500000110001003557889930134444543211110012698300000000000100389841003300000222001003432699843233332443222110013597200000000001214999710002100000001010013213699855543331365112110036786100000000111359998400002000000'
    + '000000013103699856665432353012121048774100000002442599996111011100000000000013103688644555421122111243148663000000014887477661012121100000000000014102355555543310003311341488553000000137983012120012101100000000000014012244455553200005522432798453000000149961000000112113200000'
    + '000000014021144434444200017833524998542000001279820000000023132200001000000014010013444333200038834627997553000001589810000000012122200013000000013010113566433200047756528996663100002699810000000001104200001001300013012233135335200047656359998762210002589810000000001114300000'
    + '100210022024445333114100057434279986643330002589920000000111123300000101320011147764444101000058521179986654441001589960000000011123300100000110022368952255310000027420289998766541000479982110000012224300200000000054689733455322000124431499999854210000159997100000013343300000'
    + '000000054579533444233000155431499987731000000048999300000013234300000000000054456555223334000265431499976720000000026899711000001134200000000000043334554201223000275332699966720000000005689941110001124200000000000051114652100132000285332799843430000000002327983210001124300000'
    + '000000064458753013240001365443799711251000000001414895321001025300000000000167789930012440002665564699711264000000000122698433101135200000000000366679941212420002775575699710146400110000023379767530045300000000000368999962221500004874575599710013431000000012156799761135400000'
    + '000000357899985232500005874556699942100145200000002211289871027400000000000468999999412400005972467899962223112432000003510189971127200000000000478999988413200015740257899984367442233332125840189982013000000110000156898843324000027730035899998589888642222234881289972023000000'
    + '000000157999810113000028830024679998778999987311113883389972223000000111023358999500122000028950012468997788988999862126973389962011000000232368889988202231000038970002225899989853489997437984489965010000000124898999996103331000159982000014489999851014899866883389973121000000'
    + '125676899994001131000369994000024337999984100159985662279971231000000334566898992011220000379997100012235689986221014586442279962341000000234676898981023310000389999610001255569975453003378541179965520000000123678999981034520000489999961000144324765566202468841179964410000000'
    + '232589999972012630001599999997200012111235676301558861179961220000000364499999962101640002799999999720000111114764201568772179950220000000895599999972100353014899999999983000111125421100478774489830110000000995799999995300166456888999999998300011354321100499874489840110000000'
    + '997999999997431255678865789999999962001353354100699843269861110000000997789999999642255468865347999999998300023456101898411149881000000000975678999999963355468877446898999999830101111004998310027860000000000854567899999986554568777567653489999985110000017998511016661000000000'
    + '655578999999999986667777444310125999999742000049998742015541100000000555579789999999999987775443221113676678872000289983445116753200000000321148579999999999998764432223342210013444102799961137335578500000000975469899999999999999854332232353320000011368999831015447789700000000'
    + '999789999999999999999844322333443552000000589999820012447999710000000888899999999999999999954334555532541012100479999720000226999620000000999999999999999999999996555555510221123221028999410000004999720000000999999999999999999999999865555410112322221324897210010003999730000000'
    + '999999999999999999999999998754200013311212311354210022002999840000000999999999999999999999999999998411114211112210133100012002999830000000999999999999999999999999999999831124111000210144300022002999930000000999999999999999999999999999999962223210001210365310010001898740000000'
    + '899999999999999999999999999999993223221101111898411000000676520000000788999999999999999999999999999995234553122112899963100000777520000000247999999999999999999999999999985468999743433898999620002986540000000157999999999999999999999999999975579999998643653689985115994430000000'
    + '289999999999999999999999999999975558999999953444247999668982120000122369999999999999999999999999999985557999999985443224899999982110000144779999999999999999999999999999996558999999998654357999999983100000255899999999999999999999999999999997789999999999999899899999996100000134'
    + '799999999999999999999999999999999999999999999999999888899998300000001599999999999999999999999999999999999999999999999999884257999400000000399999999999999999999999999999999999999999999999999986667998400000000899999999999999999999999999999999999999999998899999569889776200000000'
    + '999999999999999999999999999999999999999999977767543016545510000000000999999999999999999999999999999999999999997763532000000100000000000000999999999999999999999999999999999999977444562000000000000000000000000999999999999999999999999999999999996202101561000000000000000000000000';
  const BR_G = { x: -409.1, z: -1271.2, c: 12, w: 69, h: 128, s: 5, tex: null, tier: 2, soil: [0.448, 0.42, 0.398], thin: [0.42, 0.41, 0.31] };   // (s: the texture's cell, m; soil, thin: the colours of the earth and of the thin grass)
  const brGolo = (x, z) => {   // how bare the ground is at (x, z), 0-1
    const a = clamp((x - BR_G.x) / BR_G.c - 0.5, 0, BR_G.w - 1.001), b = clamp((z - BR_G.z) / BR_G.c - 0.5, 0, BR_G.h - 1.001), i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, at = (p, q) => BR_GOLO.charCodeAt(q * BR_G.w + p) - 48;
    return lerp(lerp(at(i, j), at(i + 1, j), u), lerp(at(i, j + 1), at(i + 1, j + 1), u), v) / 9;
  };
  function brNoiseTex() {   // two tiling noises: red broad, green fine
    const S = 256, d = new Uint8Array(S * S * 4), R = rng(5521), oct = (g) => { const v = new Float32Array(g * g); for (let k = 0; k < v.length; k++) v[k] = R();
      return (i, j) => { const a = i * g / S, b = j * g / S, p = Math.floor(a), q = Math.floor(b), x = a - p, y = b - q, su = x * x * (3 - 2 * x), sv = y * y * (3 - 2 * y), p1 = (p + 1) % g, q1 = (q + 1) % g;
        return lerp(lerp(v[q * g + p], v[q * g + p1], su), lerp(v[q1 * g + p], v[q1 * g + p1], su), sv); }; };
    const A = [oct(5), oct(11), oct(23)], B = [oct(19), oct(43), oct(97)], sum = (n, i, j) => clamp(Math.round((0.5 + (n[0](i, j) * 0.5 + n[1](i, j) * 0.3 + n[2](i, j) * 0.2 - 0.5) * 1.8) * 255), 0, 255);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4; d[o] = sum(A, i, j); d[o + 1] = sum(B, i, j); d[o + 2] = 128; d[o + 3] = 255; }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter;
    t.minFilter = BR_G.tier === 0 ? THREE.LinearMipmapNearestFilter : THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }
  function brGround(m, ownTex) {
    const W = Math.ceil(BR_G.w * BR_G.c / BR_G.s), H = Math.ceil(BR_G.h * BR_G.c / BR_G.s), map = BR_G.tex = ownTex(new THREE.DataTexture(new Uint8Array(W * H * 4), W, H, THREE.RGBAFormat)), noise = ownTex(brNoiseTex());
    map.magFilter = map.minFilter = THREE.LinearFilter; map.generateMipmaps = false;
    const dry = !!(World.buriramHooks && World.buriramHooks.dry && World.buriramHooks.dry()), nat = API.T.def.grassNat || 0, fine = BR_G.tier > 0, avg = (m.map && m.map.avgCol) || [0.345, 0.486, 0.22], L0 = avg[0] * 0.3 + avg[1] * 0.59 + avg[2] * 0.11;
    const col = (c, k) => ({ value: new THREE.Vector3(c[0] * k[0], c[1] * k[1], c[2] * k[2]) });
    m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      const U = sh.uniforms; U.uNat = { value: nat }; U.uPat = m.userData.uPat || (m.userData.uPat = { value: 1 }); U.uBrG = { value: map }; U.uBrN = { value: noise };
      U.uBrA = { value: new THREE.Vector4(BR_G.x, BR_G.z, 1 / (W * BR_G.s), 1 / (H * BR_G.s)) }; U.uBrK = { value: dry ? 0.12 : 0 };   // (uBrK: barer still in the dry season)
      U.uBrS = col(BR_G.soil, dry ? [1.03, 1.02, 1.02] : [1, 1, 1]); U.uBrT = col(BR_G.thin, dry ? [1.08, 1.02, 1.02] : [1, 1, 1]);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGw; varying float vGd;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvGw = (modelMatrix * vec4(transformed, 1.0)).xz; vGd = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + API.GRASS_GLSL + '\nuniform float uPat; uniform sampler2D uBrG; uniform sampler2D uBrN; uniform vec4 uBrA; uniform float uBrK; uniform vec3 uBrS; uniform vec3 uBrT;').replace('#include <color_fragment>', `#include <color_fragment>
        { const vec3 LUM = vec3(0.3, 0.59, 0.11); vec3 gc = diffuseColor.rgb; float gg = clamp((gc.g - max(gc.r, gc.b)) * 8.0, 0.0, 1.0), lum0 = dot(gc, LUM);
          float n1 = gNoise(vGw * 0.025) * 0.65 + gNoise(vGw * 0.07 + 13.1) * 0.35, n2 = gNoise(vGw * 0.045 + 57.3);
          if (gg > 0.0) {   // the lawns: grassLook's patches, clumps and natural green
            gc *= mix(1.0, 0.84 + 0.3 * n1, gg * uPat);
            gc = mix(gc, gc * vec3(1.12, 1.04, 0.7), gg * smoothstep(0.62, 0.95, n2) * 0.6 * uPat);
            if (vGd < 160.0) { float cl = gNoise(vGw * 0.55 + 3.7) * 0.6 + gNoise(vGw * 1.7 + 9.1) * 0.4; gc *= 1.0 + gg * (cl - 0.5) * 0.22 * (1.0 - smoothstep(70.0, 160.0, vGd)); }
            if (uNat > 0.0) { float L = dot(gc, LUM); gc = mix(gc, mix(vec3(L), gc, 0.72) * vec3(1.04, 0.96, 0.86), gg * uNat); }
          }
          float gw = texture2D(uBrG, (vGw - uBrA.xy) * uBrA.zw).r;
          if (gw > 0.03) {   // the thin grass, and the earth where it gives out
            vec4 a = texture2D(uBrN, vGw * 0.027 + 0.17), b = texture2D(uBrN, vGw * 0.11 + 0.61);
            float w = gw + uBrK * min(gw * 5.0, 1.0) + (a.r - 0.5) * 0.55 + (b.r - 0.5) * 0.4, c = 0.0;
            ${fine ? 'if (vGd < 120.0) c = (texture2D(uBrN, vGw * 0.43 + 0.33).g - 0.5) * (1.0 - smoothstep(45.0, 120.0, vGd));' : ''}
            float bare = smoothstep(0.4, 0.58, w + (b.g - 0.5) * 0.3 + c * 0.45), thin = smoothstep(0.06, 0.4, w);
            gc = mix(gc, uBrT * (lum0 / ${L0.toFixed(3)}), thin * 0.8);
            gc = mix(gc, uBrS * (0.94 + 0.12 * n1 + (b.g - 0.5) * 0.14 + c * 0.3), bare * 0.93);
          }
          diffuseColor.rgb = gc; }`);
    };
    m.customProgramCacheKey = () => 'brGround' + (fine ? 'F' : '') + 'N';   // (N: the lawn toned as grassLook's natural grass; the look's test counts it)
    m.needsUpdate = true;
  }
  function brGoloTex() {   // the ground's map, once the barriers are known: nothing inside them (the strip beside the road stays grass)
    const t = BR_G.tex; if (!t) return;
    const { data: d, width: W, height: H } = t.image;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = BR_G.x + (i + 0.5) * BR_G.s, z = BR_G.z + (j + 0.5) * BR_G.s, o = (j * W + i) * 4; let k = brGolo(x, z);
      if (k > 0.02 && nrDist(x, z) < 70) k *= sstep(1, 6, nrNear(x, z).dd);
      d[o] = d[o + 1] = d[o + 2] = Math.round(k * 255); d[o + 3] = 255;
    }
    t.needsUpdate = true;
  }
  function brExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    if (o.excluded) { const ex = o.excluded; o.excluded = (x, z) => { CALM.at = [x, z]; return ex(x, z); }; }   // (each lawn patch asks this right before its colour: CALM.tint)
    const { scen, exclPush, CR, root, out, tex } = o, sk = API.T.def.sk || {}, R = rng(8137), st = { road: 0, lakes: 0, reeds: 0, main: 0, buildings: 0, far: 0, way: [] };
    brWays(o, sk.svc || [], 2.5, [0.9, 0.9, 0.92], tex.asphalt, 'buriram service roads', st);
    if (o.vergeAt) brGates(o, API.rbLook.buriram.vrata, st);
    brGoloTex(); brPesek(o, st); brStebri(o, st); if (o.vergeAt) brObraba(o, st);
    BR_CM.set(out, out.cestaMat); Object.defineProperty(out, 'cestaMat', BR_CESTA);
    const way = st.way; delete st.way;   // the animals of js/world-zivali.js keep off the service roads (flat on the ground: its cells do not show them)
    out.lifeAvoid = (x, z, r) => { const d2 = (r + 4) * (r + 4); for (let k = 0; k < way.length; k += 2) if ((way[k] - x) ** 2 + (way[k + 1] - z) ** 2 < d2) return true; return false; };
    brWater(o, st);
    const tm = tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), tu = new IChunks(tuftGeo(false), tm, 512);   // (one material, the tufts in big chunks: a few draws)
    brMarsh(o, st, tu); tu.addTo(root, false);
    const ct = brMain(o, st); if (ct && out.ownTex) out.ownTex.push(ct);
    const b6 = sk.bld || [], WALL = [[0.94, 0.93, 0.9], [0.9, 0.88, 0.82]], ROOF = [[0.5, 0.52, 0.54], [0.38, 0.4, 0.42]];
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, WALL[Math.floor(R() * 2)], ROOF[Math.floor(R() * 2)], true);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    if (API.T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, API.T.def.far, 'summer', 6, brFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    if (World.ext.buriramDan) st.dan = World.ext.buriramDan(o);   // (the race day: js/world-buriram-dan.js)
    return st;
  }

  // the paddies: fields 34-56 m long and 30 m wide in rows on a grid turned 22 degrees from north, each its own: the rice golden and ripe,
  // green and tall, green and young, cut to the pale stubble, or the field wet and bare (the terrain's 8 m vertices: soft bunds between them)
  const PADDY = [[1.66, 1.04, 1.02], [1.54, 0.98, 0.96], [0.8, 0.9, 0.75], [1.0, 1.08, 0.92], [1.8, 1.2, 1.62], [1.08, 0.9, 1.22]];
  const hsh = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const PC = Math.cos(0.38), PS = Math.sin(0.38), PQ = [0, 0, 0];
  function paddy(x, z, P) {
    const u = x * PC + z * PS, v = -x * PS + z * PC, row = Math.floor(v / 30), hr = hsh(row, 77), wd = 34 + 22 * hr, col = Math.floor((u + hr * 97) / wd), r = hsh(row * 31 + 7, col);
    const C = PADDY[r < 0.3 ? 0 : r < 0.42 ? 1 : r < 0.64 ? 2 : r < 0.75 ? 3 : r < 0.94 ? 4 : 5], j = 0.95 + 0.1 * hsh(col, row) + (P.n4(x, z) - 0.5) * 0.08;
    PQ[0] = C[0] * j; PQ[1] = C[1] * j; PQ[2] = C[2] * j; return PQ;
  }

  // the calmer grass of the game's summer and autumn (the user's decision of 23 December 2026: more natural colours, the grass less loud): a
  // colour of the grass keeps its own brightness and goes part of the way (k) to the hue the satellite sees by the track at the end of the
  // rains (Sentinel-2 L2A, 14. 10. 2024, the median 6-30 m from the track, 0.323/0.334/0.272: js/world-realizem9.js); the paddies and
  // their golds half as far. How far is an estimate: the whole way the grass would be all but grey. The winter's dry season keeps its own
  // hues (DRY). Taken over by the grass of js/world-chase-bt41.js, js/world-chase-bt62.js and js/world-realizem-bt.js (World.buriramHooks.grass)
  const lum = (r, g, b) => 0.2126 * r + 0.7152 * g + 0.0722 * b, OL = [88 / 255, 124 / 255, 56 / 255];   // (OL: the olive grass map the ground's vertex colours multiply: nrGrassTex in js/world.js)
  const TURF = [0.365, 0.447, 0.216];   // (the turf as it stands in the picture: the grass map under the lawn's vertex colour, calmed)
  const ROB = [0.415, 0.455, 0.245];   // (the mown verge inside the barriers as it stands: browner than the lawn, worn at the asphalt)
  const lisa = (A) => {   // (on the bare and the thin ground the patches take its colour: no green scraps lie on the earth)
    const g = groundAt(A[0], A[1]), k = brGolo(A[0], A[1]), q = sstep(0.05, 0.4, k), s = sstep(0.3, 0.7, k); return [0, 1, 2].map(c => lerp(g[c] * OL[c] * (c === 1 ? 0.86 : 0.87), lerp(BR_G.thin[c], BR_G.soil[c], s), q));
  };   // (a lawn patch: lit a little brighter and greener than the mown ground beside it)
  const groundAt = (x, z) => { const c = [1, 1.02, 0.97]; API.NR.colMod(x, z, c, nrDist(x, z)); return c; };   // (not API.nrGCol: it keeps the ground's colours before the trees have shaded them)
  const CALM = { k: 0.45, h: [0.323, 0.334, 0.272].map(v => v / lum(0.323, 0.334, 0.272)),
    map: (c, q) => { const y = lum(c[0] * OL[0], c[1] * OL[1], c[2] * OL[2]), k = CALM.k * q; for (let i = 0; i < 3; i++) c[i] = lerp(c[i], CALM.h[i] * y / OL[i], k); return c; },   // (a vertex colour on the grass map, in place; q: how much of k)
    at: null,   // (the place the lawn's patches are asked for: brExtra)
    tint: (c, ...f) => { const far = f[0], A = f.length && !far && CALM.at, G = A ? lisa(A) : c[1] > 0.56 && c[2] > 0.24 ? TURF : ROB, y = lum(c[0], c[1], c[2]), k = CALM.k * (far ? 0.5 : 1), t = far ? 0 : 0.95; return c.map((v, i) => lerp(lerp(v, CALM.h[i] * y, k), G[i], t)); } };   // (a colour of its own: tufts, patches; the lawn's patches, the light ones and the dark ones, all but the turf's own colour: they were hard-edged flat scraps. The tall grass behind the barriers, js/world-realizem-bt.js, greener and paler than the verge's own patches, takes the lawn's TURF, those the verge's ROB. Called with two arguments, js/world-chase-bt41.js: the lawn behind the barriers, there the ground's own colour at the very place)
  // (the dry season's patches the same way: the ground's own colour at the place, by the barriers the turf's in the satellite's hue; the paddies as they are)
  const DRYG = (D) => Object.assign({}, D, { tint: (c, ...f) => { const d = D.tint(c, f[0]); if (f[0]) return d; const A = f.length && CALM.at, G = A ? lisa(A) : D.tint(TURF); return d.map((v, i) => lerp(v, G[i], 0.92)); } });
  World.buriramHooks = Object.assign(World.buriramHooks || {}, { grass: () => { const D = World.buriramHooks.dry && World.buriramHooks.dry(); return D ? DRYG(D) : CALM; } });   // (what colours the grass of this build: the dry season or the calmer green)

  // the worn edge of the asphalt (look only; an estimate from the plateau's red-brown sandy soil, no measured source): the first 1.2 m of the
  // turf worn to dust, most on the inside of the bends and on the way out of them, thin on the straights; drier patches in the mown verge
  // behind it, a dusty foot of the barriers. Every place's share changes evenly between knots about 16 m apart: the ribbon's rows stay
  // as thinned as they were (js/world-rbring.js)
  const DUST = [1.78, 1.05, 1.95], DRYT = [1.32, 1.04, 0.98], DUSTD = [1.12, 0.94, 0.84];   // (DUSTD: on the dry season's straw)
  let WR = null;
  function brWear() {   // -> per side (0 left, 1 right): e the dust at the asphalt, b its reach at 1.2 m, m the dry patches, f the barrier's foot
    const T = API.T, N = T.N; if (WR && WR.T === T) return WR;
    const q = Math.max(4, Math.round(N * T.ds / 16)), kn = (sd, j, s) => hsh(j % q + 1000 * s, 311 + sd * 97), raw = [new Float32Array(q), new Float32Array(q)];
    for (let j = 0; j < q; j++) {   // (how hard the cars use the edge at each knot)
      const i = Math.round(j / q * N) % N;
      let kIn = 0; for (let o = -6; o <= 6; o += 2) { const k = T.k[T.idx(i * T.ds + o)]; if (Math.abs(k) > Math.abs(kIn)) kIn = k; }
      let kEx = 0; for (let o = 8; o <= 60; o += 4) { const k = T.k[T.idx(i * T.ds - o)]; if (Math.abs(k) > Math.abs(kEx)) kEx = k; }
      for (const sd of [0, 1]) { const side = sd ? 1 : -1, a = kIn * side > 0.004 ? 1 : 0, b = kEx * side < -0.005 ? 0.85 : 0; raw[sd][j] = Math.max(0.42, a, b); }
    }
    const out = { T, e: [], b: [], m: [], f: [] };
    for (const sd of [0, 1]) {
      const K = { e: [], b: [], m: [], f: [] };
      for (let j = 0; j < q; j++) {
        const w = raw[sd][j]; K.e.push(clamp(w * (0.62 + 0.5 * kn(sd, j, 1)), 0, 0.95)); K.b.push(clamp(w * (0.1 + 0.75 * kn(sd, j, 2)), 0, 0.8));
        K.m.push(Math.max(0, kn(sd, j, 3) - 0.35) * 0.85); K.f.push(0.12 + 0.34 * kn(sd, j, 4));
      }
      for (const c of ['e', 'b', 'm', 'f']) { const A = new Float32Array(N); for (let i = 0; i < N; i++) { const u = i / N * q, j = Math.floor(u); A[i] = lerp(K[c][j % q], K[c][(j + 1) % q], u - j); } out[c].push(A); }
    }
    return WR = out;
  }
  const brVerge = (cols, pr, nb, i, side, dry) => {   // (the builder's row: the asphalt's edge, 1.2 m, the mower's bands, the barrier's foot, 0.8 m behind it, the ground)
    const W = brWear(), sd = side > 0 ? 1 : 0, vg = cols[0].slice(), DU = dry ? DUSTD.map((v, q) => v * vg[q]) : DUST, mix = (k, C, t) => { const c = cols[k]; for (let q = 0; q < 3; q++) c[q] = lerp(c[q], C[q], t); };
    mix(0, DU, W.e[sd][i]); mix(1, DU, W.b[sd][i]);
    const w0 = pr[1][0], w1 = pr[nb][0];
    for (let k = 2; k < nb; k++) { const u = w1 > w0 ? (pr[k][0] - w0) / (w1 - w0) : 1; if (!dry) mix(k, DRYT, W.m[sd][i] * (1 - 0.7 * u)); mix(k, DU, W.b[sd][i] * Math.max(0, 1 - (pr[k][0] - w0) / 2.2)); }   // (thinning towards the barrier; the dust 2.2 m further, past the kerbs)
    mix(nb, DU, W.f[sd][i]); mix(nb + 1, DU, W.f[sd][i] * 0.75);
  };

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    buriram: { tablaZad: true, ban: BR_BAN, at: BR_AT, nums: 12, numC: ['#a51931', '#fff', '#fff'], shirts: BR_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.08, 1.04, 0.92], gravel: false, noVid: true,
      pitBox: [-160, 50, -1], pitTower: 0, mow: 0.55, vg: [0.96, 0.98, 0.76],   // (the pit garages on the left of the main straight, under the main grandstand, as long as the building in OSM, way 442694158: 162 m before the line to 53 m after it; race control stays at the line; the coarse tropical turf hardly shows the mower's stripes; no farms by the circuit)
      woods: BR_WOODS, ribnik: () => BRL, build: brBuild, extra: brExtra, pad: brPad, lane: true, fl: { th: TH }, ck: 2, tableEnkrat: true, roTaper: [14, 10], pasOdmik: true, grn: [0.41, 0.42, 0.45], ground: brGround,
      ustjeAsfalt: [845, 960, 1264, 1445, 1531, 2864, 3152, 3409, 3599, 4009, 4152],   // (the mouths, def.stranske's metres, in the service roads' asphalt instead of pale gravel: the user's decision of 23 December 2026)
      vrata: [[1606, -1, 3.3, 1575, 1640], [1717, -1, 3.3, 1708, 1734], [2182, 1, 3.3, 2158, 2218], [2461, 1, 3.3, 2454, 2470], [2814, -1, 3.3, 2798, 2826], [3575, 1, 3.3, 3557, 3593], [3757, -1, 3.3, 3737, 3766], [3739, 1, 3.3, 3733, 3748], [4223, 1, 3.3, 4217, 4230],
        [2294, 1, 3.5, 2284, 2306], [2565, 1, 3.3, 2559, 2570], [2586, 1, 3.3, 2582, 2592], [2631.5, 1, 3.3, 2628, 2636], [2684.5, 1, 4.4, 2676, 2692], [2850, -1, 4.6, 2840, 2861], [3383.5, -1, 3.5, 3377, 3390], [3637.3, 1, 3.5, 3630, 3644], [3819, -1, 4.4, 3808, 3830]],   // (roTaper: the asphalt run-offs' ends widen over 14 m, the green band goes round a kerb over 10 m, instead of in one step; tableEnkrat: one set of braking boards a corner, not a second beside Track.brakeBoards; ck: chunks twice as big: fewer draws where much of the circuit is in view)
      flags: { stand: [{ th: 0.8, tm: 0.2 }, { th: 0.7, tm: 0.15, rb: 0.15 }], ga: { th: 0.8, tm: 0.2 }, camp: { th: 0.85, tm: 0.15 }, pole: 'th', podium: 'th' },
      vid: [], poles: [-250, 200, 1], runoff: ['BURIRAM', 'ISAN', 'THAILAND'], straight: [-260, 160, 1],
      farm: { wall: [0.94, 0.92, 0.86], roof: [0.62, 0.3, 0.22], end: [0.9, 0.88, 0.82], barn: [0.55, 0.45, 0.35], barnRoof: [0.62, 0.3, 0.22], barnEnd: [0.52, 0.42, 0.32] },
      tvSkip: [1, 10], recov: [0, 2, 11], photo: [0, 2, 4, 8, 11], jets: [TH[0], [0.97, 0.97, 0.97], TH[2]],   // (TV towers at the big corners, not at the two kinks)
      // (the dry season, as in colMod below: the mown verge inside the barriers yellowed too, its stripes kept)
      verge: (cols, pr, nb, i, side) => { const H = World.buriramHooks, D = H && typeof H.dry === 'function' ? H.dry() : null; for (let k = 0; k <= nb + 1; k++) cols[k] = (D || CALM).map(cols[k].slice(), D ? 0 : k <= nb ? 1 : 0.5); brVerge(cols, pr, nb, i, side, !!D); },   // (nb + 1: half of it the ground's own colour, calmed already)
      colMod: (P) => {   // the plateau at the end of the rainy season: the circuit's watered lawns an even fresh green; the paddies a patchwork of golden and green rice, stubble and wet fields; the wetlands and the pond's margins rank and dark; the car parks dusty grey
        const sk = API.T.def.sk || {}, WET = brPolys(sk.wet, 0).concat(brPolys(sk.lakes, 1));
        const wet = (x, z) => { let w = 0; for (const { p, b } of WET) { if (x < b[0] - 10 || x > b[1] + 10 || z < b[2] - 10 || z > b[3] + 10) continue; w = Math.max(w, inPoly(p, x, z) ? 1 : sstep(10, 0, polyDist(p, x, z))); } return w; };
        // the dry season (the game's winter; js/world-realizem9.js through World.buriramHooks.dry(): the satellite's hues of the yellowed grass
        // by the track (near) and of the fields further out (far), each with its change of brightness, or nothing): the grass, the paddies
        // and the wetlands keep their own light and dark and take the satellite's hue (DRY.map); the car parks stay grey
        const H = World.buriramHooks, DRY = H && typeof H.dry === 'function' ? H.dry() : null, TLA = World.ext.buriramDan && World.ext.buriramDan.tla ? World.ext.buriramDan.tla() : null;   // (TLA: the ground trodden bare by the open stands, js/world-buriram-dan.js)
        return (x, z, c, dd) => {
          dd = dd == null ? 99 : dd;
          const m = P.n3(x * 1.6 + 300, z * 1.6), v = 0.92 + 0.12 * m, k = 0.95 + (P.n5(x * 0.55 + 700, z * 0.55) - 0.5) * 0.14 + (m - 0.5) * 0.1;
          c[0] *= k; c[1] *= k; c[2] *= k * 0.97;
          const fm = nrLCf(x, z, 0), pd = nrLCf(x, z, 2), se = nrLCf(x, z, 3), far = sstep(6, 22, dd);
          const lawn = fm * sstep(150, 70, dd) * 0.8;   // (the lawns by the track: no fields, no hay)
          if (lawn > 0) { c[0] = lerp(c[0], 0.97 * v, lawn); c[1] = lerp(c[1], 1.07 * v, lawn); c[2] = lerp(c[2], 0.84 * v, lawn); }
          if (lawn > 0) {   // (the turf of the tropics, coarse and uneven: paler, yellower beds where the red soil of the plateau drains fast, deeper green in the hollows)
            const d = sstep(0.4, 0.7, P.n4(x * 0.07 + 90, z * 0.07)) * lawn * 0.8, g = sstep(0.45, 0.72, P.n2(x * 0.16 + 510, z * 0.16)) * lawn;
            c[0] = lerp(c[0], 1.32 * v, d) * (1 - 0.27 * g); c[1] = lerp(c[1], 1.08 * v, d) * (1 - 0.17 * g); c[2] = lerp(c[2], 0.76 * v, d) * (1 - 0.24 * g);
          }
          const w = WET.length ? wet(x, z) : 0; let q0 = 1;
          if (pd > 0) { const t = pd * far * (1 - w); if (t > 0) { const q = paddy(x, z, P); c[0] = lerp(c[0], q[0] * v, t); c[1] = lerp(c[1], q[1] * v, t); c[2] = lerp(c[2], q[2] * v, t); q0 = 1 - 0.5 * t; } }
          if (w > 0) { const t = w * 0.8; c[0] = lerp(c[0], 0.64 * v, t); c[1] = lerp(c[1], 0.74 * v, t); c[2] = lerp(c[2], 0.46 * v, t); }
          if (DRY) DRY.map(c, sstep(DRY.d0, DRY.d1, dd)); else CALM.map(c, q0);
          const tl = TLA ? TLA(x, z) * 0.8 * sstep(1, 5, dd) : 0; if (tl > 0) { const D = DRY ? DUSTD : DUST; for (let q = 0; q < 3; q++) c[q] = lerp(c[q], D[q] * v, tl); }
          if (se > 0) { const t = se * 0.8 * far; c[0] = lerp(c[0], 1.75 * v, t); c[1] = lerp(c[1], 1.3 * v, t); c[2] = lerp(c[2], 2.2 * v, t); }
        };
      } },
  });
  World.keep('NR', 'buriram');   // (its grids kept between its builds; World.build frees the others')
  World.ext.buriram = (scene, tex, opts) => { BR_G.tier = opts && opts.tier != null ? opts.tier : 2; return World.ext.rbring(scene, tex, opts); };   // (the shared builder: js/world-rbring.js)
})();
