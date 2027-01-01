/* =========================================================================
   WORLD — Batangas, Filipini (theme 'batangas'): the circuit on the plateau of Batangas province near Rosario, its own parts on the shared
   builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.batangas) goes on API.rbLook;
   World.ext.batangas builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md, the track: docs/proge/batangas.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.fl, LK.colMod): the trees of the plateau (coconut palms, the broadleaf mango
   trees, the bushes: btTreeGeo), its grass lush green in the wet tropics with the sugar cane's yellow-green in the fields and the red-brown
   earth bare in a few patches, the hills and the mountains on the horizon (def.far: Riverside's rsFar), the service roads round the circuit
   (def.sk.svc: OpenStreetMap) as plain asphalt on the ground, the houses and the marshals' huts by the circuit (def.sk.bld: OpenStreetMap; btHouse),
   the pit complex's level ground kept off the other legs (btPad), the closed link across the infield (btLink),
   the Philippine flag among the fans' flags, red turn numbers. Only place names on its boards (no names of the circuit, its people, races
   or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, RB, TAU, box, clamp, cyl, ico, lerp, nrGround, nrLCf, nrNear, puff, rng, sstep } = API;
  // the text boards: place names (the province, the town by the circuit, the country, the province's towns, the lake and the volcano), the
  // grandstands' names (def.stands), the start line's, the DRS boards
  const BT_BAN = [['BATANGAS', '#0038a8', '#fff', '#ce1126'], ['ROSARIO', '#ce1126', '#fff', '#fcd116'], ['START · FINISH', '#16181c', '#fff', '#fcd116'], ['PILIPINAS', '#0038a8', '#fff', '#fcd116'],
    ['LIPA', '#1f6f8b', '#fff', '#fff'], ['IBAAN', '#2b4a2e', '#fff', '#fcd116'], ['PADRE GARCIA', '#0f3d5e', '#fff', '#ce1126'], ['SAN JUAN', '#1f6f8b', '#fff', '#ce1126'],
    ['TAAL', '#2b4a2e', '#fff', '#fff'], ['TAYSAN', '#0f3d5e', '#fff', '#fff'], ['MALVAR', '#ce1126', '#fff', '#fff'], ['LUZON', '#2b4a2e', '#fff', '#ce1126'],
    ['DRS', '#101114', '#fff', '#39c84a']];
  const BT_AT = { num: 0, brake: 13, ban: 16, rbr: 16, spielberg: 17 };   // atlas cells: the 13 turn numbers, the braking boards, the banners
  const BT_SHIRTS = [[0.84, 0.08, 0.12], [0.95, 0.95, 0.93], [0.8, 0.07, 0.12], [0.13, 0.13, 0.15], [0.16, 0.2, 0.36], [0.42, 0.44, 0.48], [0.97, 0.8, 0.14], [0.12, 0.42, 0.62],
    [0.92, 0.92, 0.9], [0.55, 0.42, 0.3], [0.18, 0.5, 0.3], [0.86, 0.1, 0.16]];   // the fans' shirts in the tropics: lots of red and white, black, navy and grey, a few yellow, blue and green
  const PH = [[0.0, 0.22, 0.66], [0.81, 0.07, 0.15]];   // the Philippine flag's blue and red
  // the flag (Republic Act 8491): blue over red, the white triangle of equal sides at the pole, in it the sun with its eight rays and three stars (the cloth 1 : 0.66)
  const PHZ = ((y) => ({ wedge: [PH[0], PH[1], [0.96, 0.96, 0.95], 0.866 * 0.66], sym: [['star', y, 0.289, 0.5, 0.19, 0.09, 8, 0], ['star', y, 0.075, 0.13, 0.05, 0.02, 5, -Math.PI / 2], ['star', y, 0.075, 0.87, 0.05, 0.02, 5, -Math.PI / 2], ['star', y, 0.73, 0.5, 0.05, 0.02, 5, -Math.PI / 2]] }))([0.99, 0.82, 0.09]);

  // ---- the trees (unit height 1, instanced; LK.woods): 0 a coconut palm (a slender ringed trunk leaning a little, a crown of drooping
  //      fronds, both faces), 1 a broadleaf tree of the wet tropics (a mango) (a short trunk, a wide crown of soft clumps in two tiers), 2 a bush
  //      (low green clumps), 3 bananas (two stems, long drooping leaves torn at the edge, dry ones hanging under them; only along the fence:
  //      BT_WOODS.at, in the place of bushes); far from the road (k >= 4) plainer ----
  // a tree's triangles that lie wholly inside another of its clumps are never seen, nor do they change its shadow: not drawn. cl: [x, y, z, r, sy, f], f the
  // clump's radius that is surely solid (its least corner's, 1 - half the jitter, by the sphere inscribed in the polyhedron: 0.93 fine, 0.79 plain)
  function btUnseen(g, cl) {
    const n = g.P.length / 9, inn = (c, k) => { for (let v = 0; v < 9; v += 3) if (Math.hypot(g.P[k + v] - c[0], (g.P[k + v + 1] - c[1]) / c[4], g.P[k + v + 2] - c[2]) > c[3] * c[5]) return false; return true; };
    const keep = []; for (let t = 0; t < n; t++) if (!cl.some((c) => inn(c, t * 9))) keep.push(t);
    for (const k of ['P', 'N', 'C']) g[k] = keep.flatMap((t) => Array.from(g[k].slice(t * 9, t * 9 + 9)));
  }
  const BT_KIND = new Map();   // (a tree's shape by its bounding sphere's radius, which its indexed copy keeps: kind, + 4 the far one; btGozd)
  // a coconut palm's leaf close by: a feather, not a blade: the rib from the crown over its bend to the tip, on both sides leaflets a little
  // apart, slanting to the tip and hanging, the longest in the middle (kept few: a pair here stands for some fifteen)
  function btFrond(g, B, M, Tp, c, sn, L, R, fr, frD) {
    const at = (t) => [0, 1, 2].map((k) => t < 0.5 ? B[k] + (M[k] - B[k]) * t * 2 : M[k] + (Tp[k] - M[k]) * (t * 2 - 1)), N = 11;
    for (let j = 0; j < N; j++) for (const e of [-1, 1]) {
      const t = 0.12 + 0.82 * j / N, p = at(t), q = at(t + 0.058), w = (0.045 + 0.05 * Math.sin(Math.PI * (0.2 + 0.7 * t))) * (0.88 + 0.24 * R()), f = L * 0.1 + w * 0.7;
      const z = [p[0] + c * f - e * sn * w, p[1] - w * 0.3 - f * Math.max(0, t - 0.4) * 0.6, p[2] + sn * f + e * c * w], k = 0.92 + 0.16 * R(), a = fr.map((v) => v * k), b = frD.map((v) => v * k * 1.15);
      if (e > 0) { g.tri(p, z, q, a); g.tri(p, q, z, b); } else { g.tri(p, q, z, a); g.tri(p, z, q, b); }
    }
    const u = [-sn * 0.006, 0, c * 0.006], rb = [0.44, 0.44, 0.22], P = [B, M, Tp];   // (the rib, paler)
    for (let j = 0; j < 2; j++) { const A = P[j], C = P[j + 1], w = j ? 0.2 : 1; g.tri(A.map((v, k) => v + u[k]), C.map((v, k) => v + u[k] * w), A.map((v, k) => v - u[k]), rb); g.tri(A.map((v, k) => v - u[k]), C.map((v, k) => v + u[k] * w), A.map((v, k) => v + u[k]), rb); }
  }
  function btTreeGeo(kind, far) {
    const g = new GB(), R = rng(7331 + kind * 7 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.52, 0.45, 0.36], barkD = [0.41, 0.35, 0.28];
    if (kind === 0) {
      const lean = 0.06, seg = far ? 2 : 4;
      for (let s = 0; s < seg; s++) { const y0 = 0.9 * s / seg, y1 = 0.9 * (s + 1) / seg; cyl(g, lean * y0 * y0, y0, 0, 0.028 - 0.008 * s / seg, y1 - y0 + 0.01, far ? 3 : 5, s % 2 ? bark : barkD, null, 0.028 - 0.008 * (s + 1) / seg); }
      const cx = lean * 0.81, n = far ? 6 : 9, fr = [0.36, 0.42, 0.2], frD = [0.23, 0.28, 0.14];
      for (let f = 0; f < n; f++) {
        const a = f / n * TAU + (R() - 0.5) * 0.4, c = Math.cos(a), sn = Math.sin(a), up = f % 2 ? 0.05 : 0, L = 0.4 + R() * 0.1, dr = 0.17 + R() * 0.1 - up;
        const B = [cx + c * 0.02, 0.91, sn * 0.02], M = [cx + c * L * 0.5, 0.97 + up, sn * L * 0.5], Tp = [cx + c * L, 0.91 - dr, sn * L], w = 0.06 + R() * 0.02;
        const Ml = [M[0] - sn * w, M[1] - 0.02, M[2] + c * w], Mr = [M[0] + sn * w, M[1] - 0.02, M[2] - c * w];
        if (!far) { btFrond(g, B, M, Tp, c, sn, L, R, fr, frD); continue; }
        for (const [p, q, r] of [[B, Mr, M], [B, M, Ml], [M, Mr, Tp], [M, Tp, Ml]]) { g.tri(p, q, r, fr); g.tri(p, r, q, frD); }
      }
      if (!far) ico(g, cx, 0.875, 0, 0.045, 0.7, [0.4, 0.33, 0.14], R, 0.2);   // (the coconuts, one cluster)
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.05, 0.46, far ? 4 : 5, barkD, null, 0.04);
      const LF = [[0.15, 0.24, 0.12], [0.2, 0.3, 0.14], [0.25, 0.33, 0.15], [0.17, 0.26, 0.13]];
      const cl = far ? [[0, 0.64, 0, 0.38, 0.6], [0.1, 0.8, 0.05, 0.26, 0.6]]
        : [[0.24, 0.62, 0.1, 0.27, 0.7], [-0.22, 0.63, 0.12, 0.26, 0.7], [0, 0.62, -0.25, 0.26, 0.7], [0.02, 0.67, 0.26, 0.23, 0.7], [0.04, 0.8, 0.02, 0.27, 0.72]];   // (four round the lower tier, one on top)
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, LF[q % 4], R, 0.22, 0.5, 1.12, !far));
      btUnseen(g, cl.map((c) => [...c, 0.89 * (far ? 0.79 : 0.93)]));
    } else if (kind === 3) {
      // (a plant 4-6 m tall: the blade oblong, some 2.8 x 0.9 m, on a stalk, along its pale midrib the wind has torn it between the side veins into
      // strips that hang each a little differently; amid the leaves the next one, still rolled up; the dead ones hang brown along the stem)
      const LF = [[0.36, 0.47, 0.17], [0.31, 0.42, 0.16], [0.42, 0.5, 0.19]], DRY = [[0.46, 0.35, 0.2], [0.38, 0.29, 0.18]], RB = [0.58, 0.62, 0.34];
      for (const [x, z, h, a0] of far ? [[0, 0, 0.6, 0.4]] : [[-0.15, 0.04, 0.6, 0.4], [0.21, -0.12, 0.42, 1.3]]) {
        const k = h / 0.6, n = far ? 4 : h > 0.5 ? 6 : 4, nd = far || h < 0.5 ? 1 : 2;
        cyl(g, x, 0, z, 0.042, h, 3, [0.42, 0.4, 0.22], null, 0.024);
        if (!far) cyl(g, x + 0.01, h - 0.02, z, 0.014 * k, 0.3 * k, 3, [0.5, 0.58, 0.24], null, 0.003);
        for (let f = 0; f < n + nd; f++) {
          const dry = f >= n, a = a0 + f * 2.4, c = Math.cos(a), s = Math.sin(a), st = R(), L = (dry ? 0.13 : 0.62 - 0.16 * st) * k, up = (dry ? -0.05 : 0.19 + 0.19 * st) * k, dn = (dry ? -0.44 + 0.1 * st : -0.2 + 0.42 * st) * k, W = (dry ? 0.032 : 0.088) * k, y = h - (dry ? 0.05 : 0.01);
          // (the rib: a bend through its highest point a little before the middle; u along it, e across, dv down)
          const at = (u, e, dv) => { const v = u < 0.45 ? up * Math.sin(u / 0.45 * Math.PI / 2) : up + (dn - up) * Math.pow((u - 0.45) / 0.55, 1.7); return [x + c * L * u - s * e, y + v - dv, z + s * L * u + c * e]; };
          const N = far || dry ? 2 : 4, u0 = 0.14, cA = dry ? DRY[f % 2] : LF[f % 3];
          for (let j = 0; j < N; j++) for (const e of [-1, 1]) {
            const ua = u0 + (1 - u0) * j / N, ub = u0 + (1 - u0) * (j + 1) / N, end = j === N - 1, w = W * (N === 2 ? 1 : [0.86, 1.04, 1, 0.72][j]) * (0.92 + 0.16 * R()), hang = w * (0.12 + (dry ? 0.2 : 0.62) * R()), sl = 0.05 + 0.04 * R();
            const A = at(ua, 0, 0), B = at(ub, 0, 0), P = at(ua + (j ? sl * 1.3 : 0.03), e * w, hang), q = 0.9 + 0.18 * R(), o = cA.map((v) => v * q * (e > 0 ? 1 : 0.94)), i = cA.map((v) => v * q * 0.8), pt = [[A, P, B]];
            if (!end) pt.push([B, P, at(ub + sl * 0.35, e * w * 0.97, hang * 1.12)]);
            for (const [p, q1, r] of pt) { if (e > 0) { g.tri(p, q1, r, o); if (!far && !dry) g.tri(p, r, q1, i); } else { g.tri(p, r, q1, o); if (!far && !dry) g.tri(p, q1, r, i); } }
          }
          if (!far && !dry) for (const [ua, ub, wa, wb] of [[0, 0.5, 0.015, 0.009], [0.5, 0.95, 0.009, 0]]) {   // (the stalk and the rib, a hair above the blade)
            const p = at(ua, wa * k, -0.004), q = at(ua, -wa * k, -0.004), r = at(ub, wb * k, -0.004), t = at(ub, -wb * k, -0.004); g.tri(q, p, r, RB); if (wb) g.tri(q, r, t, RB);
          }
        }
      }
    } else {
      const cl = far ? [[0, 0.45, 0, 0.5, 0.8]] : [[0.12, 0.42, 0.05, 0.42, 0.8], [-0.16, 0.38, -0.06, 0.38, 0.8], [0.02, 0.5, -0.18, 0.34, 0.8]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, q % 2 ? [0.25, 0.32, 0.15] : [0.31, 0.36, 0.17], R, 0.2, 0.45, 1.12, false));   // (all plain: their rim is cut out by btLeaf)
      btUnseen(g, cl.map((c) => [...c, 0.9 * 0.79]));
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); BT_KIND.set(geo.boundingSphere.radius, kind + (far ? 4 : 0)); if (kind === 0 && !far) geo.userData.treeH = 0; return geo;   // (treeH 0: the shared builder went by the mean colour and thinned no palm of the near shape: the same palms still)
   
  }
  // on the land cover (0 the grass and the fields, 1 the trees, 2 the scrub, 3 the villages and the car parks): the groves palms and broadleaf
  // trees with bushes under them; the scrub bushes, a tree here and there; lone palms, trees and bushes in the open; palms by the houses.
  // The groves and the plantations as tall as the canopy map has them (def.sk.ch: Meta / WRI, the upper quartile of its 10 m means on 32 m
  // cells, tools/batangas/build.py): a tree there 0.75-1.25 x the canopy's height (the bushes under it lower), and where the canopy is
  // under 9 m no palm (a grown coconut palm stands 10 m and more: a lower canopy is the mangoes' and the bushes'); 2-5 m: bushes and low trees
  let btCh = null;
  const btCanopy = (x, z) => {
    const c = API.T.def.sk && API.T.def.sk.ch; if (!c) return 0;
    if (!btCh || btCh.c !== c) { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', a = new Float32Array(c.s.length); for (let k = 0; k < a.length; k++) a[k] = A.indexOf(c.s[k]) / 2; btCh = { c, a }; }
    const i = Math.floor((x - c.x0) / c.cell), j = Math.floor((z - c.z0) / c.cell);
    return i < 0 || j < 0 || i >= c.nx || j >= c.nz ? 0 : btCh.a[j * c.nx + i];
  };
  // the pit road with its way in and out, and the apron before the garages (T.pitLead, T.pitAt: js/core.js), 3 m past their edge for the crowns: the
  // barrier there is the pit wall, so to nrNear they lie behind it as the grass does. Left out by skip: the other trees keep their random numbers
  const btByPit = (x, z) => {
    const T = API.T, n = nrNear(x, z); if (n.i < 0 || !T.def.pit) return false;
    const sd = T.def.pit[0] < 0 ? -1 : 1, l = n.lat * sd; if (l < 0) return false;
    for (let q = -2; q <= 2; q++) {
      const s = (n.i + q) * T.ds, u = T.pitLead(s), p = u < 0 ? T.pitAt(s) : null;
      if (u >= 0 ? l < T.w + 7 * u + 3.1 : p && l < p.lout + (p.t >= 0.999 ? T.def.pitApron || 9 : 0) + 3) return true;
    }
    return false;
  };
  // under a grandstand (def.stands: from, to, side, rows of 0.95 m, their front 2.6 m behind the barrier): on the outside of a bend the builder's
  // circles round its stations every 5 m of the lap lie too far apart (2,380 m)
  const btByStand = (x, z) => {
    const T = API.T, n = nrNear(x, z), d = n.i * T.ds - T.startS;
    return n.i >= 0 && T.def.stands.some(([a, b, sd, rows]) => n.lat * sd > 0 && n.dd < rows * 0.95 + 4 && (((d - a) % T.len) + T.len) % T.len <= b - a);
  };
  const BT_WOODS = {
    skip: (x, z) => btByPit(x, z) || btByStand(x, z) || late.some(([a, b, r]) => (x - a) * (x - a) + (z - b) * (z - b) < r * r), done() { for (const e of late) lateExcl(...e); },
    n: 4, geo: (k) => btTreeGeo(k % 4, k >= 4), cr: [0.3, 0.44, 0.42, 0.34], p: [0.012, 0.6, 0.32, 0.03],
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R(), r3 = R();
      let sp = cl === 1 ? (r < 0.4 ? 1 : r < 0.85 ? 0 : 2) : cl === 2 ? (r < 0.85 ? 2 : r < 0.95 ? 1 : 0) : cl === 3 ? (r < 0.7 ? 0 : 1) : r < 0.4 ? 0 : r < 0.6 ? 1 : 2;
      let h = sp === 0 ? 10 + r2 * 7 : sp === 1 ? 7 + r2 * 6 : 1.4 + r2 * 1.8;
      const ch = cl === 1 || cl === 2 ? btCanopy(x, z) : 0;
      if (ch >= 2) {
        if (sp === 0 && ch < 9) sp = ch < 5 ? 2 : 1;
        h = sp === 2 ? Math.min(1.4 + r2 * 1.8, ch * 0.8) : Math.max(sp === 0 ? 9 : 3, ch * (0.75 + r2 * 0.5));
      }
      if (far) h *= 1.06;
      return [sp, h, h * (sp === 0 ? 0.42 + r3 * 0.12 : sp === 1 ? 1.05 + r3 * 0.3 : 1.3 + r3 * 0.4)];
    },
    // the trees close behind the barriers by the 10 m canopy map (BT_NEAR), each at its own place, up to 2 m off the cell's middle: a
    // palm only where the canopy is 9 m or more, the height the map's (x 0.85-1.15); the builder leaves out those on a pad or a side
    // road, skip those by the pit road
    at() {
      const f = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); }, out = [];
      for (let k = 0; k < BT_NEAR.length; k += 3) {
        const x = BT_NEAR[k], z = BT_NEAR[k + 1], ch = BT_NEAR[k + 2], sp = ch >= 9 && f(x, z) < 0.5 ? 0 : 1, h = Math.max(sp === 0 ? 9 : 5, ch * (0.85 + f(z, x) * 0.3));
        out.push([x + (f(x, z + 1) - 0.5) * 4, z + (f(x + 1, z) - 0.5) * 4, sp, h, h * (sp === 0 ? 0.42 + f(x, -z) * 0.12 : 1.05 + f(-x, z) * 0.3)]);
      }
      // the undergrowth along the fence where trees or scrub stand behind it on the canopy map (2 m and more): bushes by the wall, a young tree here
      // and there, 4-14 m behind the barrier, up to 3 to every 8 m
      const T = API.T; for (let s = 4; s < T.len; s += 8) for (const side of [-1, 1]) for (let q = 0; q < 3; q++) {
        const i = T.idx(s), u = f(s * side, q + 0.5), l = side * ((side > 0 ? T.br : T.bl)[i] + 4 + q * 3.4 + u * 2), a = (f(q + s, side) - 0.5) * 7, x = T.px[i] + T.nx[i] * l + T.tx[i] * a, z = T.pz[i] + T.nz[i] * l + T.tz[i] * a, ch = btCanopy(x, z);
        if (ch < 2 || nrNear(x, z).dd < 3) continue;
        const v = f(x, z), sp = ch >= 4 && v > 0.86 ? 1 : 2, h = sp === 1 ? 3 + 2 * u : 1 + 1.5 * f(z, x);
        if (f(Math.floor(s / 40) + 3, side * 5) < 0.66 && API.crH(x, z, 7.7) < 0.5) { const b = 4 + 2 * f(z, x); out.push([x, z, 3, b, b]); continue; }   // (stands of bananas, 40 m of the fence at a time: an estimate, no map has them; where IChunks would thin a tall plant out, the bush stays)
        out.push([x, z, sp, h, h * (sp === 1 ? 1.05 : 1.3) + 0.4 * u]);
      }
      return out;
    },
  };
  // (x, z, canopy height in m: every canopy cell of 5 m or more up to 16 m behind a barrier where the builder's own scatter left no tree
  // within 6 m, 86 of them, most on the left at 2,300-2,900 m of the lap; tools/batangas/ob-ograji.py lists them from tools/batangas/chm.png.
  // Of them 25 stand: the builder leaves out 21 by a stand, a board or a hut, and the thinning of tall trees near the road (IChunks) 40)
  const BT_NEAR = [-35,45,6,-145,86,5,-165,105,6,-295,105,5,-305,115,15,-368,94,5,-365,85,11,-365,75,11,-305,105,14,-347,63,7,-335,55,7,-335,45,6,-328,52,9,-325,45,12,-315,45,12,-275,5,9,-304,-2,6,-305,5,16,-365,45,6,-375,46,8,-375,55,8,-385,55,8,-394,57,8,-395,65,9,-405,65,8,-415,65,8,-426,60,6,-425,65,9,-435,65,7,-445,55,9,-447,47,7,-455,45,12,-456,35,10,-445,-75,5,-436,-69,5,-425,-75,5,-395,-85,5,-395,-76,5,-285,-75,10,-275,-75,9,-275,-85,12,-265,-85,12,-265,-95,14,-257,-88,5,-255,-95,14,-258,-104,13,-265,-115,6,-275,-125,5,-266,-125,11,-266,-135,13,-259,-156,10,-265,-165,5,-255,-165,7,-255,-175,5,-249,-177,7,-255,-185,5,-245,-185,6,-245,-195,6,-237,-197,8,-235,-205,7,-228,-208,9,-225,-215,8,-225,-225,8,-217,-218,7,-215,-225,8,-205,-225,9,-197,-228,9,-175,-245,6,-155,-255,5,-145,-265,6,-145,-275,10,-145,-285,7,-135,-285,7,-135,-295,7,-126,-296,9,-75,-345,8,-65,-345,13,-55,-345,7,-55,-355,7,-25,-355,7,15,-358,7,145,-305,5,165,-275,5,235,-185,7,245,-185,13,245,-175,15];

  // the service roads round the circuit (def.sk.svc, sk.trk: OSM's highway=service and =track): plain asphalt 5 m wide (and compacted
  // earth 3.5 m wide) on the ground, three points across every 4 m (the terrain under it), 8 cm over it and drawn over
  // it; not inside the barriers nor within 4 m past them (the run-offs are the builder's), the trees and the people off them
  // past the barrier (m): nrNear's dd is the least over the samples around it, 0 still behind a barrier that runs outwards; this one is the nearest sample's
  const btOver = (n) => { const T = API.T; return n.i < 0 ? 99 : Math.abs(n.lat) - (n.lat > 0 ? T.br[n.i] : T.bl[n.i]); };
  // the ground as drawn behind a barrier: the land, or the verge's strip out to 3.2 m past it (rbVerge, js/world-rbring.js) where that lies higher
  const btTop = (x, z) => { const n = nrNear(x, z), dd = btOver(n), hn = n.hn, g = nrGround(x, z); return dd > 5 ? g : Math.max(g + 0.06, lerp(hn - (dd < 0.8 ? 0.13 : lerp(0.16, 0.4, Math.min(1, (dd - 0.8) / 2.4))), g, sstep(3.2, 5, dd))); };
  // the way that OSM leads over the lap at 580 m: drawn up to the right barrier (on the left there is no land between the barriers and no way on the
  // map); [x, z, r]: within r of (x, z) a way goes on to 0.4 m behind the barrier instead of ending 4 m + its half width before it
  const WAY_ON = [[-213, -8, 22]];
  const wayOn = (x, z) => WAY_ON.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
  // the two ends of the pit apron (the builder cuts it off square, 20 m past the garages): broken asphalt and grit thinning out over the grass
  // along its last 14 m and across the end, no ruled corner; drawn only, the paving that drives as such ends where it did
  function btApronEnds(rb) {
    const T = API.T, at = (d, o) => { const i = T.idx(((T.startS + d) % T.len + T.len) % T.len), l = o > 90 ? T.br[i] + 18 + o - 100 : o; return [T.px[i] + T.nx[i] * l, T.pz[i] + T.nz[i] * l, T.hy[i]]; };
    for (const [d0, s] of [[-195, -1], [50, 1]]) {   // (o over 90: 100 = the apron's outer edge)
      const P = [], full = at(d0, 100); let prev = -1;
      for (let a = 14; a > 1; a -= 2.6) P.push([d0 - s * a, 100, 0, 1]);
      P.push([d0, 100, 0.7, 0.7]); const i = T.idx(((T.startS + d0) % T.len + T.len) % T.len), w = T.br[i] + 18;
      for (let o = w - 2; o > 17.6; o -= 2) P.push([d0, o, 1, 0]); P.push([d0, 17.5, 1, 0]); if (s < 0) P.reverse();   // (wound to face up)
      P.forEach(([d, o, u, v], k) => {
        const j = 0.5 + 0.5 * BT_P.n4(k * 7.3 + d0, 40 + k * 3.1), e = o === 100 && Math.abs(d - d0) > 13 ? 0 : 1, L = [0, 0.8 + 1.1 * j, 2 + 2.6 * j];
        const r = L.map((l, n) => n ? at(d + s * u * l, o + v * l) : at(u ? d - s * 2.2 : d, o - v * 0.15)), y = (q, g) => lerp(full[2] + 0.032, nrGround(q[0], q[1]) + 0.09, g);
        const row = rb.row(r.map((q, n) => [q[0], n ? Math.max(y(q, 1), y(q, n / 2) - 0.03) : q[2] + 0.034, q[1]]), [[1.13, 0.99, 0.88, e], [1.12, 0.93, 0.79, 0.72 * e], [1.12, 0.89, 0.72, 0]], r.map(q => [q[0] / 8, -q[1] / 8]));
        if (prev >= 0) rb.link(prev, row, 0, 2); prev = row;
      });
    }
  }
  function btWays({ root, exclPush, CR }, S, HW, col, map, name, st, more, dirt) {
    // across: the grass (nothing yet), the crumbled, dusty edge, the road itself, the middle, and the same again; the edge wanders, a dirt track's
    // middle is half overgrown; where a way stops before a barrier it thins out over its last 4 m
    const rb = new RB(true, true), DU = [0.86, 0.64, 0.5]; if (more) more(rb);
    const cols = (x, z, a) => { const e = 0.72 + 0.2 * BT_P.n4(x * 2.1 + 15, z * 2.1), d = col.map((v, j) => lerp(v, DU[j], 0.7)), g = dirt ? 0.4 + 0.3 * BT_P.n4(x * 1.7, z * 1.7 + 33) : 1, k = 0.94 + 0.12 * BT_P.n4(x * 1.2 - 60, z * 1.2 + 8), c = col.map(v => v * k); return [[...d, 0], [...d, e * a], [...c, a], [...c, g * a], [...c, a], [...d, e * a], [...d, 0]]; };
    const across = (x, z) => { const p = 0.45 * (BT_P.n4(x * 2.7 + 140, z * 2.7) - 0.5), q = 0.45 * (BT_P.n4(x * 2.7 - 90, z * 2.7 + 51) - 0.5); return [-HW - 0.75 + p, -HW + 0.05 + p, -HW + 0.75, 0, HW - 0.75, HW - 0.05 + q, HW + 0.75 + q]; };
    for (let k = 0; k < S.length;) {
      const n = S[k], p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); k += 1 + n * 2;
      const pts = []; let nb = 0; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let t = 0; t < m; t++) { const x = lerp(ax, bx, t / m), z = lerp(az, bz, t / m), on = wayOn(x, z) ? 5 : 1; for (let u = 0; u < on; u++) pts.push([lerp(ax, bx, (t + u / on) / m), lerp(az, bz, (t + u / on) / m), u ? 1 : nb++]); } }   // (five times as close where it runs up to a barrier)
      pts.push([...p[n - 1], nb]);   // ([x, z, the number of its place every 4 m])
      let sm = pts; for (let w = 0; w < 3; w++) { const o = sm; sm = o.map((e, q) => !q || q === o.length - 1 || wayOn(e[0], e[1]) ? e : [(o[q - 1][0] + 2 * e[0] + o[q + 1][0]) / 4, (o[q - 1][1] + 2 * e[1] + o[q + 1][1]) / 4, e[2]]); }   // (OSM's corners rounded, as wheels cut them; the ends stay on the other way)
      const cut = (q) => { const e = sm[q]; if (!e || wayOn(e[0], e[1])) return false; const n = nrNear(e[0], e[1]); return n.i >= 0 && n.dd < 4 + HW; };
      let prev = -1, along = 0;
      for (let q = 0; q < pts.length; q++) {
        const [ox, oz, k4] = pts[q], [x, z] = sm[q], a = sm[Math.max(0, q - 1)], b = sm[Math.min(sm.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        if (q) along += Math.hypot(x - sm[q - 1][0], z - sm[q - 1][1]);
        const nx = -dz / dl, nz = dx / dl, on = wayOn(x, z), nn = nrNear(x, z), by = nn.i >= 0 && nn.dd < 4 + HW;
        if (!by && k4 % 2 === 0) { exclPush(ox, oz, HW + 1.5); if (nn.i >= 0 && nn.dd < 70) CR.avoid(ox, oz, HW + 0.5); }
        if ((!on && by) || inTrench(x, z)) { prev = -1; continue; }
        if (on) {   // (up to the barrier: the part of the row behind it, on the verge's strip where that is the ground)
          const w = btLinkRow(x, z, nx, nz, HW, (a, b) => btOver(nrNear(a, b)) > 0.4); if (!w) { prev = -1; continue; }
          const os = [0, 0.16, 0.3, 0.5, 0.7, 0.84, 1].map(t => lerp(w[0], w[1], t)), r = rb.row(os.map(o => [x + nx * o, btTop(x + nx * o, z + nz * o) + 0.13, z + nz * o]), cols(x, z, 1), os.map(o => [(o + HW) / 4, along / 4]));
          if (prev >= 0) rb.link(prev, r, 0, 6); prev = r; st.wayOn++;
          if (q % 5 === 0) { late.push([x, z, HW + 1.5]); CR.avoid(x, z, HW + 0.5); }
          continue;
        }
        const ac = across(x, z), row = ac.map(o => { const px = x + nx * o, pz = z + nz * o; return [px, nrGround(px, pz) + (inYard(px, pz) ? 0.28 : 0.08), pz]; });   // (left to right in the way's direction: (nx, nz) its right)
        const r = rb.row(row, cols(x, z, cut(q - 1) || cut(q + 1) ? 0 : 1), ac.map(o => [(o + HW) / 4, along / 4]));
        if (prev >= 0) rb.link(prev, r, 0, 6); prev = r;
        st.road += 4;
      }
    }
    if (rb.empty) return;
    const m = new THREE.Mesh(rb.geometry(), new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.renderOrder = dirt ? -4 : -3; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m);
  }

  // The approaches to the underpass at 3.26 km (OSM: a service way under the lap, layer -1), on both sides outside the barriers: the road sinks between
  // concrete walls to a dark portal. OSM gives the line and the tunnel, no levels: the depth D at the portal, the walls and the road's 5 m width are an
  // estimate, as is the line pushed up to 4 m outwards where OSM's runs closer to a barrier than its half width and a wall. p: the middle, from
  // the level road to the portal. The land's own height (nrGround) stays: btCut cuts the trench out of the drawn ground only (LK.after)
  const TRENCH = [
    { D: 3.6, p: [268.3, -135.9, 262, -143.4, 255.6, -151, 249.3, -158.5, 243.9, -166.7, 238.4, -175, 234.5, -180.1, 230.2, -185, 225.5, -189.7, 220.6, -193.8, 215.8, -197.9, 211.5, -200, 208.1, -201.9, 205.2, -203.4] },
    { D: 3.6, p: [157.5, -121.9, 157.4, -138, 158.5, -153.6, 160.9, -166.4, 162.4, -177.2, 166.5, -182, 172.1, -186.6] },
  ];
  const TR_W = 2.5, TR_C = 0.35, TR_H = 0.3;   // (half the road, the walls' thickness, their height over the ground)
  let trMid = [], trCut = [], late = [], lateExcl = null;   // (the middles of the trenches, their outlines as convex quads: of this build; late: [x, z, r] where the woods
  // keep clear of the trenches and the yard, looked at after a tree's random draws, so that the trees elsewhere stay where they were: BT_WOODS' skip and
  // done; lateExcl: the builder's exclPush)
  const inTrench = (x, z) => trMid.some((c) => Math.hypot(x - c[0], z - c[1]) < 5);
  function btTrench({ scen, CR }, rb, st) {
    const WL = [0.7, 0.69, 0.66], CP = [0.8, 0.79, 0.76], DK = [0.05, 0.05, 0.06], col = [0.9, 0.9, 0.92, 1];
    for (const { p, D } of TRENCH) {
      const all = btLinkPts(p), pts = all.filter((c, q) => q % 2 === 0 || q === all.length - 1), n = pts.length, R = []; let along = 0, len = 0, prev = -1;
      for (let q = 1; q < n; q++) len += Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]);
      for (let q = 0; q < n; q++) {
        const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(n - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const d = D * sstep(4, len - 2, along), at = (o, y) => [x + nx * o, y, z + nz * o], g = (o) => btTop(x + nx * o, z + nz * o), yc = g(0), k = sstep(0, 0.8, d);
        const road = [-TR_W, 0, TR_W].map(o => at(o, lerp(g(o), yc, k) - d + 0.08)), r = rb.row(road, [col, col, col], road.map((e, j) => [j * TR_W / 4, along / 4]));
        if (prev >= 0) rb.link(prev, r, 0, 2); prev = r;
        R.push({ x, z, d, at, road, g, dir: [dx / dl, dz / dl], top: [-1, 1].map(sd => Math.max(g(sd * TR_W), g(sd * (TR_W + TR_C))) + Math.min(TR_H, d)) });
        trMid.push([x, z]); late.push([x, z, TR_W + 2.2]); CR.avoid(x, z, TR_W + 1.2); st.road += 4;
      }
      for (let q = 0; q + 1 < n; q++) {
        const a = R[q], b = R[q + 1], gb = scen.get(a.x, a.z), W = TR_W + TR_C, mid = [a.x, a.road[1][1] + 1, a.z]; if (b.d < 0.02) continue;
        trCut.push([a.at(-W + 0.1, 0), a.at(W - 0.1, 0), b.at(W - 0.1, 0), b.at(-W + 0.1, 0)].map(e => [e[0], e[2]]));
        [-1, 1].forEach((sd, j) => {
          const ya = a.top[j], yb = b.top[j], out = a.at(sd * 40, ya), i0 = a.road[j * 2][1] - 0.15, i1 = b.road[j * 2][1] - 0.15;
          gb.quadO(a.at(sd * TR_W, i0), b.at(sd * TR_W, i1), b.at(sd * TR_W, yb), a.at(sd * TR_W, ya), WL, out);   // the wall by the road, its coping, its face to the land
          gb.quadO(a.at(sd * TR_W, ya), b.at(sd * TR_W, yb), b.at(sd * W, yb), a.at(sd * W, ya), CP, [a.x, ya - 50, a.z]);
          gb.quadO(a.at(sd * W, ya - TR_H - 0.5), b.at(sd * W, yb - TR_H - 0.5), b.at(sd * W, yb), a.at(sd * W, ya), WL, mid);
        });
      }
      const e = R[n - 1], gb = scen.get(e.x, e.z), W = TR_W + TR_C, y0 = e.road[1][1] - 0.15, y1 = Math.max(...e.top) + 0.35, yo = Math.min(y0 + 3.15, y1 - 0.6);   // the portal: the head wall, the dark mouth under it
      const f = (o, y, b) => [e.x + e.dir[0] * b - e.dir[1] * o, y, e.z + e.dir[1] * b + e.dir[0] * o], behind = f(0, y0, 40), fore = f(0, y0, -40);
      gb.quadO(f(-W, y0, 0.02), f(W, y0, 0.02), f(W, y1, 0.02), f(-W, y1, 0.02), WL, behind);
      gb.quadO(f(-TR_W + 0.3, y0, 0), f(TR_W - 0.3, y0, 0), f(TR_W - 0.3, yo, 0), f(-TR_W + 0.3, yo, 0), DK, behind);
      gb.quadO(f(-W, y1, 0.02), f(W, y1, 0.02), f(W, y1, 0.4), f(-W, y1, 0.4), CP, f(0, -99, 0));
      gb.quadO(f(-W, y1 - 1.6, 0.4), f(W, y1 - 1.6, 0.4), f(W, y1, 0.4), f(-W, y1, 0.4), WL, fore);
      for (const sd of [-1, 1]) gb.quadO(f(sd * W, y1 - 1.6, 0.02), f(sd * W, y1 - 1.6, 0.4), f(sd * W, y1, 0.4), f(sd * W, y1, 0.02), WL, f(0, y1, 0.2));
      st.trench++;
    }
  }
  // cuts the quads (convex, [x, z] corners) out of a drawn ground mesh: each triangle over one is split by the quad's edges, the parts outside it stay
  // (their heights, normals and colours between its corners'), the part inside goes
  function btCutGeo(g, quads) {
    const ix = g.getIndex(), P = g.attributes.position, at = Object.values(g.attributes); if (!ix) return 0;
    const I = ix.array, out = [], add = at.map(() => []); let n = P.count, cut = 0;
    const val = (p) => at.map((A) => { const v = []; for (let c = 0; c < A.itemSize; c++) v.push(A.array[p * A.itemSize + c]); return v; }), ip = at.indexOf(P);
    const mix = (a, b, t) => a.map((v, k) => v.map((e, c) => lerp(e, b[k][c], t)));
    const split = (poly, q) => {   // the parts of a polygon outside a quad
      const res = []; let ar = 0; for (let k = 0; k < 4; k++) { const [a, b] = q[k], [c, d] = q[(k + 1) % 4]; ar += a * d - c * b; }
      for (let k = 0; k < 4 && poly.length; k++) {
        const [ax, az] = q[k], [bx, bz] = q[(k + 1) % 4], sd = (v) => ((bx - ax) * (v[ip][2] - az) - (bz - az) * (v[ip][0] - ax)) * Math.sign(ar), o = [], inn = [];
        for (let j = 0; j < poly.length; j++) { const u = poly[j], v = poly[(j + 1) % poly.length], a = sd(u), b = sd(v); (a >= 0 ? inn : o).push(u); if ((a >= 0) !== (b >= 0)) { const m = mix(u, v, a / (a - b)); o.push(m); inn.push(m); } }
        if (o.length > 2) res.push(o); poly = inn;
      }
      return poly.length > 2 ? res : null;   // (nothing inside: the polygon stays whole)
    };
    for (let k = 0; k < I.length; k += 3) {
      const t = [I[k], I[k + 1], I[k + 2]], xs = t.map(p => P.getX(p)), zs = t.map(p => P.getZ(p)), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      let ps = null;
      for (const q of quads) {
        if (q.x1 <= x0 || q.x0 >= x1 || q.z1 <= z0 || q.z0 >= z1) continue;
        const nx = []; let hit = false; for (const pl of ps || [t.map(val)]) { const r = split(pl, q.c); if (r) { hit = true; nx.push(...r); } else nx.push(pl); }
        if (hit) ps = nx;
      }
      if (!ps) { out.push(...t); continue; }
      cut++;
      for (const pl of ps) { const b = n; for (const v of pl) { v.forEach((e, j) => add[j].push(...e)); n++; } for (let j = 1; j + 1 < pl.length; j++) out.push(b, b + j, b + j + 1); }
    }
    if (!cut) return 0;
    Object.keys(g.attributes).forEach((name, j) => { const A = at[j], a = new Float32Array(A.array.length + add[j].length); a.set(A.array); a.set(add[j], A.array.length); g.setAttribute(name, new THREE.BufferAttribute(a, A.itemSize)); });
    g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(out) : new Uint16Array(out), 1)); return cut;
  }
  function btCut({ root, grp, gMat }) {
    const quads = trCut.map(c => ({ c, x0: Math.min(...c.map(e => e[0])), x1: Math.max(...c.map(e => e[0])), z0: Math.min(...c.map(e => e[1])), z1: Math.max(...c.map(e => e[1])) }));
    if (!quads.length) return;
    const x0 = Math.min(...quads.map(q => q.x0)), x1 = Math.max(...quads.map(q => q.x1)), z0 = Math.min(...quads.map(q => q.z0)), z1 = Math.max(...quads.map(q => q.z1));
    for (const m of [...grp.children, ...root.children]) {
      if (!m.isMesh || m.material !== gMat || m.geometry.attributes.position.isInterleavedBufferAttribute) continue;
      m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
      if (b.max.x > x0 && b.min.x < x1 && b.max.z > z0 && b.min.z < z1) btCutGeo(m.geometry, quads);
    }
  }
  Object.assign(API, { btCutGeo, btTrenches: () => ({ mid: trMid, cut: trCut }) });   // (for tests/batangas.test.js)

  // the light ground behind the pit buildings (the satellite pictures: a bright yard; its material is not known, the colour is an estimate): from the
  // garages' front, seen in the gaps between the four buildings, to 24 m behind it, in the dirt tracks' mesh
  const YD = [17.6, 20.5, 23.5, 27, 31, 36, 41.5], YH = [0.65, 0.3, 0.18, 0.18, 0.18, 0.18, 0.18];   // (from the pits' barrier; over the ground: the drawn one swells to 0.6 m by the garages' pad)
  let yard = [];   // (its rows every 3 m: [the lap's sample, its width's end], of this build)
  function btYardRows() {
    const T = API.T; yard = [];
    for (let q = -184; q <= 44; q += 3) {
      const s = T.startS + q, i = T.idx(((s % T.len) + T.len) % T.len), at = (o) => nrNear(T.px[i] + T.nx[i] * (T.br[i] + o), T.pz[i] + T.nz[i] * (T.br[i] + o));
      let w = YD[6]; while (w > 21 && btOver(at(w)) < 2.5) w -= 0.1;   // (the lap runs back behind the pits at 1.4-1.6 km: the yard ends 2.5 m before its barrier)
      yard.push([i, w]);
    }
    const W = (f, a) => a.map((e, n) => f(a.slice(Math.max(0, n - 2), n + 3)));   // (a smooth edge, nowhere wider than measured: the mean of the least of the neighbours)
    const w = W(a => a.reduce((p, e) => p + e, 0) / a.length, W(a => Math.min(...a), yard.map(e => e[1])));
    yard.forEach((e, n) => { e[1] = w[n] > 21 ? w[n] : 0; });
  }
  const inYard = (x, z) => yard.some(([i, w]) => { const T = API.T, dx = x - T.px[i], dz = z - T.pz[i], l = dx * T.nx[i] + dz * T.nz[i] - T.br[i]; return Math.abs(dx * T.tx[i] + dz * T.tz[i]) < 2 && l > YD[0] && l < w; });
  function btYard(rb) {
    const T = API.T; let prev = -1;
    yard.forEach(([i, w], n) => {
      if (!w) { prev = -1; return; }
      const row = YD.map((e, k) => { const l = T.br[i] + YD[0] + (e - YD[0]) * (w - YD[0]) / (YD[6] - YD[0]), x = T.px[i] + T.nx[i] * l, z = T.pz[i] + T.nz[i] * l; return [x, btTop(x, z) + YH[k] + (k < 2 && n > yard.length - 9 ? 0.5 : 0), z]; });   // (its last rows: over the edge of the garages' pad, the ground beside it lowered by FLAT)
      { const l = T.br[i] + w + 0.9 + 0.9 * BT_P.n4(row[6][0] * 5 + 11, row[6][2] * 5), x = T.px[i] + T.nx[i] * l, z = T.pz[i] + T.nz[i] * l; row.push([x, btTop(x, z) + YH[6], z]); }   // (its edge thins out over the earth, no ruled line)
      const cs = row.map((e, k) => { const v = 0.94 + 0.12 * BT_P.n4(e[0] * 1.3 + 70, e[2] * 1.3 - 30), ed = k > 5 ? 0.86 : 1; return [0.84 * v * ed, 0.83 * v * ed * (k > 6 ? 0.92 : 1), v * ed * (k > 6 ? 0.8 : 1), k > 6 || !(yard[n - 1] || [])[1] || !(yard[n + 1] || [])[1] ? 0 : 1]; });   // (pale concrete, nearly white: Sentinel-2, 10 m, since 2024)
      const r = rb.row(row, cs, row.map(e => [e[0] / 8, -e[2] / 8])); if (prev >= 0) rb.link(prev, r, 0, 7); prev = r;
      const m = row[3]; late.push([m[0], m[2], 13]);
    });
  }

  // the teams' roof on that yard (the user's choice, 27. 12. 2026; no source shows it: its shape is an estimate): low, pale sheets on thin steel
  // posts, in two pieces, where the yard is deep enough behind the garages (their back wall 27 m past the pits' barrier)
  const RF = { in: 28.2, edge: 1, deep: 8.5, least: 3, h: 3.5, fall: 0.35 };   // (from the barrier; off the yard's edge; at most and at least deep; over the ground, falling outwards)
  function btRoofRows() {   // its pieces: rows every metre of [the inner edge, the outer edge], the points on the plan
    const T = API.T, out = []; let cur = null;
    yard.forEach(([i, w], n) => {
      const o1 = w - RF.edge, o0 = Math.max(RF.in, o1 - RF.deep), at = (o) => [T.px[i] + T.nx[i] * (T.br[i] + o), T.pz[i] + T.nz[i] * (T.br[i] + o)];
      if (!w || n < 2 || o1 - o0 < RF.least) { cur = null; return; }
      const r = [at(o0), at(o1)]; if (!cur) { out.push(cur = [r]); return; }
      const p = cur[cur.length - 1]; for (let k = 1; k <= 3; k++) cur.push(r.map((e, m) => [lerp(p[m][0], e[0], k / 3), lerp(p[m][1], e[1], k / 3)]));
    });
    return out.filter(a => a.length > 9);
  }
  function btRoof(o, st) {
    const { scen } = o, TOP = [0.87, 0.89, 0.85], FAS = [0.8, 0.83, 0.79], UND = [0.5, 0.52, 0.5], STL = [0.45, 0.47, 0.48]; st.roof = 0;
    for (const rows of btRoofRows()) {
      const m = rows.length - 1, gy = rows.map(r => Math.max(...r.map(e => btTop(e[0], e[1])))), y = gy.map((_, k) => { const a = gy.slice(Math.max(0, k - 12), k + 13); return RF.h + a.reduce((p, e) => p + e, 0) / a.length; });   // (its height smoothed along it)
      const P = (k, u, d) => { const [a, b] = rows[k]; return [lerp(a[0], b[0], u), y[k] - RF.fall * u - d, lerp(a[1], b[1], u)]; };
      for (let k = 0; k < m; k++) {
        const c = P(k, 0.5, 0), g = scen.get(c[0], c[2]), v = (k % 2 ? 0.97 : 1) * (0.92 + 0.14 * BT_P.n4(c[0] * 1.9 + 12, c[2] * 1.9)), j = k + 3;
        g.quadO(P(k, 0, 0), P(k, 1, 0), P(k + 1, 1, 0), P(k + 1, 0, 0), TOP.map(e => e * v), [c[0], c[1] - 9, c[2]]);   // (sheets a metre wide)
        if (k % 3) continue;   // (below and along the edges in pieces of 3 m, the rows' own straight steps)
        g.quadO(P(k, 0, 0.18), P(k, 1, 0.18), P(j, 1, 0.18), P(j, 0, 0.18), UND, [c[0], c[1] + 9, c[2]]);
        for (const u of [0, 1]) g.quadO(P(k, u, 0), P(k, u, 0.26), P(j, u, 0.26), P(j, u, 0), FAS, P(k, 0.5, 0.1));
      }
      for (const [k, j] of [[0, 1], [m, m - 1]]) { const c = P(k, 0.5, 0); scen.get(c[0], c[2]).quadO(P(k, 0, 0), P(k, 0, 0.26), P(k, 1, 0.26), P(k, 1, 0), FAS, P(j, 0.5, 0.1)); }
      const n = Math.max(1, Math.round(m / 7));
      for (let e = 0; e <= n; e++) for (const u of [0.05, 0.95]) {   // the posts, some 7 m apart
        const k = Math.min(m, Math.max(0, Math.round(e / n * (m - 1) + 0.5))), t = P(k, u, 0.15), b = btTop(t[0], t[2]) - 0.2, g = scen.get(t[0], t[2]), C = [[0, 1.2], [1, -0.6], [-1, -0.6]].map(([a, d]) => [t[0] + a * 0.09, t[2] + d * 0.09]);
        for (let f = 0; f < 3; f++) { const A = C[f], B = C[(f + 1) % 3]; g.quadO([A[0], b, A[1]], [B[0], b, B[1]], [B[0], t[1], B[1]], [A[0], t[1], A[1]], STL, [t[0], (b + t[1]) / 2, t[2]]); }
      }
      st.roof++;
    }
  }

  // the horizon (def.far, Riverside's rsFar): the plateau's fields and groves, the wooded hills and the mountains of Batangas, in the humid
  // haze (the sea and the lake far below the plateau's rim: green-blue)
  const btFarCol = (h, d) => {
    const c = h < 2 ? [0.34, 0.5, 0.56] : h < 200 ? [0.3, 0.42, 0.22] : h < 600 ? [0.24, 0.36, 0.19] : [0.26, 0.34, 0.22], f = (1 - Math.exp(-d / 20000)) * 0.85;
    return c.map((v, k) => lerp(v, [0.8, 0.86, 0.88][k], f));
  };

  // def.far's rings in groups by their height step (F.steps: 2 m to ~11.5 km, 10 m for the mountains out to 50 km, whose 2,160 m a byte
  // of 2 m cannot hold): Riverside's rsFar once per group (its file is frozen: one step per call), their curtains then merged into the
  // first group's mesh, so one draw call as before; the nearer groups 4 % nearer still, so they hide the farther ones behind them
  function btFar(root, F) {
    if (!F.steps) return API.rsFar(root, F, 'summer', 6, btFarCol);
    const bin = atob(F.b64), NA = F.na, gs = [];
    for (let k = 0; k < F.r.length; k++) { const g = gs[gs.length - 1]; if (g && g.step === F.steps[k]) g.n++; else gs.push({ k, n: 1, step: F.steps[k] }); }
    const ms = gs.map((g) => { const f = Object.assign({}, F, { r: F.r.slice(g.k, g.k + g.n), b64: btoa(bin.slice(g.k * NA, (g.k + g.n) * NA)), step: g.step }); delete f.steps; return API.rsFar(root, f, 'summer', 6, btFarCol); });
    const P = [], C = [], I = [];
    ms.forEach((m, j) => {
      const g = m.geometry, p = g.getAttribute('position').array, c = g.getAttribute('aCol').array, ix = g.getIndex().array, b0 = P.length / 3, sc = Math.pow(0.96, ms.length - 1 - j);
      for (let i = 0; i < p.length; i++) P.push(p[i] * sc);
      for (let i = 0; i < c.length; i++) C.push(c[i]);
      for (let i = 0; i < ix.length; i++) I.push(ix[i] + b0);
      if (j) { root.remove(m); g.dispose(); m.material.dispose(); }
    });
    const g = ms[0].geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aCol', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    return ms[0];
  }

  // the ground of the pit complex (LK.pitBox's level pad, js/world-rbring.js: up to 70 m beside the main straight) only on the straight's own
  // side: the leg from Turn 4 to the three lefts runs 62-78 m from the straight, and the pad laid the grass up to 1.7 m over its asphalt and its
  // right barrier (1.39-1.62 km). Where another leg is the nearest, the pad starts 2 m behind that leg's barrier and is whole 9 m behind it.
  // LOW: at 2.66 km the barriers of two legs stand 2 m apart and the other road is 1.4 m higher; the ground between them took its height from
  // the higher one, so its slope lay up to 0.2 m over the lower road's right kerb. the ground there now starts 0.1 m under the lower road and rises from its barrier
  function btPad(pad0) {
    const LOW = [2640, 2670];
    const FLAT = [[1100, 1132, 1, 4], [1200, 1268, 1], [1300, 1348, 1], [1412, 1448, 1], [1552, 1576, 1], [1336, 1376, -1]].map(([a, b, s, o = 0.5]) => [API.T.idx(API.T.startS + a), API.T.idx(API.T.startS + b), s, o]);
    const T = API.T, mod = (v) => ((v % T.len) + T.len) % T.len, FROM = -300, SPAN = 480;   // (the straight and its two ends: -300 ... 180 m from the start line)
    const i0 = T.idx(T.startS + LOW[0]), i1 = T.idx(T.startS + LOW[1]), low = (x, z, h) => {
      for (let i = i0; i <= i1; i++) {
        const dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds) continue;
        const l = dx * T.nx[i] + dz * T.nz[i], dd = Math.max(0, l - T.br[i]); if (l > 0 && dd < 6) h = Math.min(h, T.hy[i] - 0.1 + 0.12 * dd * dd);
      }
      return h;
    };
    // the verge of the upper of two such legs ends before the lower road's barrier (2 m away): it ran on over it, half burying its rail
    const UP = [[690, 732], [2144, 2276]].map((q) => q.map((m) => T.idx(T.startS + m))); T.robRe = robOf(UP);
    return (x, z, h0) => flat(x, z, shape(x, z, h0));
    function shape(x, z, h0) {
      const h = low(x, z, h0), p = pad0(x, z, h); if (p === h) return h;
      const n = nrNear(x, z), dd = n.dd; if (n.i < 0) { n.dd = 999; return p; }   // (nrNear's one shared answer: left as js/world.js nrH leaves it)
      if (mod(n.i * T.ds - T.startS - FROM) <= SPAN) return p;
      return lerp(h, p, sstep(2, 9, dd));
    }
    // FLAT: the terrain's cells are 8 m, so a high corner behind the barrier lifts the ground before it too, up to 0.9 m over the height the
    // car drives at (the road's own, T.hy). a corner up to 4 m behind the barrier stays under that road, then the land rises steeply (2 m per m).
    // not where another leg's barrier is nearer (0.56-0.76 km, up to 2 m higher, 4-7 m between the barriers): its own verge would fall away
    // (o: the metres by which it may be nearer)
    function flat(x, z, h) {
      const near = nrNear(x, z).dd;
      for (const [i0, i1, s, o] of FLAT) for (let i = i0; i <= i1; i++) {
        const dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds) continue;
        const l = (dx * T.nx[i] + dz * T.nz[i]) * s, dd = l - (s > 0 ? T.br[i] : T.bl[i]); if (l > 0 && dd < 24 && dd < near + o) h = Math.min(h, T.hy[i] - 0.2 + 2 * Math.max(0, dd - 4));
      }
      return h;
    }
  }

  // a house of the province at (x, z), its walls L x W x h, turned by rot: rendered or bare concrete-block walls, a low-pitched roof of
  // corrugated sheet metal with wide eaves (gabled, or hipped on some of the squarer ones), a door and windows on its long sides; under
  // 26 m² a hut (one low slope, an open window towards the circuit: face, +1 or -1 along its own z). near: the sheets of the roof drawn.
  // OSM has only the outlines: the shapes and the colours are assumed (docs/proge/batangas.md)
  const HWALL = [[0.93, 0.92, 0.88], [0.9, 0.85, 0.74], [0.66, 0.65, 0.62], [0.78, 0.86, 0.8], [0.9, 0.78, 0.68], [0.76, 0.83, 0.88]];
  const HROOF = [[0.64, 0.66, 0.68], [0.55, 0.3, 0.22], [0.6, 0.44, 0.34], [0.3, 0.46, 0.36], [0.34, 0.44, 0.6], [0.64, 0.66, 0.68]];
  const hsh = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  function btHouse(g, x, y, z, L, W, h, rot, near, face) {
    if (W > L) { [L, W] = [W, L]; rot += Math.PI / 2; face = 0; }
    const c = Math.cos(rot), s = Math.sin(rot), P = (a, b, d) => [x + a * c - d * s, y + b, z + a * s + d * c], inn = P(0, h * 0.5, 0);
    const r1 = hsh(Math.round(x), Math.round(z)), r2 = hsh(Math.round(z), Math.round(x)), hut = L * W < 26, hx = L / 2, hz = W / 2;
    const wc = hut ? HWALL[0] : HWALL[Math.floor(r1 * 6)], rc = hut ? HROOF[r2 < 0.6 ? 0 : 1] : HROOF[Math.floor(r2 * 6)], dk = (v, f) => v.map(q => q * f);
    const e = hut ? 0.35 : 0.7, sl = hut ? 0.12 : 0.3, up = hut ? W * sl : hz * sl, hip = !hut && L < W * 1.5 && r1 * 7 % 1 < 0.5;   // (e: the eaves; sl: the slope)
    for (const [a0, d0, a1, d1] of [[-hx, -hz, hx, -hz], [hx, -hz, hx, hz], [hx, hz, -hx, hz], [-hx, hz, -hx, -hz]]) {   // the walls, the hut's up to its slope
      const t0 = h + (hut ? (d0 + hz) * sl : 0), t1 = h + (hut ? (d1 + hz) * sl : 0);
      g.quadO(P(a0, -0.6, d0), P(a1, -0.6, d1), P(a1, t1, d1), P(a0, t0, d0), wc, inn);
    }
    const ex = hx + e, ez = hz + e, y0 = h - e * sl, top = h + up, under = P(0, -50, 0);   // the roof: seen from above only
    if (hut) g.quadO(P(-ex, y0 + 0.04, -ez), P(ex, y0 + 0.04, -ez), P(ex, h + up + e * sl + 0.04, ez), P(-ex, h + up + e * sl + 0.04, ez), rc, under);
    else {
      const rx = hip ? Math.max(0.3, ex - ez) : ex, n = near && !hip ? Math.max(2, Math.min(14, Math.round(ex * 2 / 1.6))) : 1;
      for (const sd of [-1, 1]) for (let k = 0; k < n; k++) {   // (the sheets a shade lighter and darker in turn)
        const f = (sd < 0 ? 1 : 0.92) * (n > 1 ? (k % 2 ? 0.94 : 1.04) : 1), a = k / n * 2 - 1, b = (k + 1) / n * 2 - 1;
        g.quadO(P(a * ex, y0, sd * ez), P(b * ex, y0, sd * ez), P(b * rx, top, 0), P(a * rx, top, 0), dk(rc, f), under);
      }
      for (const sd of [-1, 1]) {
        if (hip) g.triO(P(sd * ex, y0, -ez), P(sd * ex, y0, ez), P(sd * rx, top, 0), dk(rc, 0.86), under);
        else g.triO(P(sd * hx, h, -hz), P(sd * hx, h, hz), P(sd * hx, top, 0), wc, inn);
      }
    }
    const pane = (sd, a, w, b0, b1, col) => g.quadO(P(a - w / 2, b0, sd * (hz + 0.04)), P(a + w / 2, b0, sd * (hz + 0.04)), P(a + w / 2, b1, sd * (hz + 0.04)), P(a - w / 2, b1, sd * (hz + 0.04)), col, inn);
    const GL = [0.24, 0.3, 0.34], DOOR = [0.44, 0.3, 0.2];
    if (hut) { pane(face || 1, 0, L * 0.6, h * 0.4, h * 0.78, GL); pane(-(face || 1), 0, 0.85, 0, Math.min(2, h - 0.3), DOOR); return; }
    const nw = Math.max(2, Math.min(near ? 6 : 3, Math.round(L / 3.4))), fl = h >= 5 ? 2 : 1, fh = h / fl;
    for (const sd of [-1, 1]) for (let f = 0; f < fl; f++) for (let k = 0; k < nw; k++) {
      const a = ((k + 0.5) / nw - 0.5) * L * 0.94, door = f === 0 && sd > 0 && k === (nw >> 1);
      if (door) pane(sd, a, 1, 0, 2.05, DOOR); else pane(sd, a, 1.3, f * fh + fh * 0.36, f * fh + fh * 0.75, GL);
    }
  }
  API.btHouse = btHouse;   // (js/world-batangas-obcestje.js: the houses farther out)

  // the circuit's other asphalt inside the lap (OSM highway=raceway), [x, z, ...] along its middle, HW half its width (OSM has no width: assumed):
  // the short link across the strip between the leg to the second corner's double and the run beside it (w306992337, 36 m, 5 m wide); the
  // shorter layout (w113961777, 193 m from junction to junction), leaving the lap to the right at 1.99 km and back on it at 2.81 km without the
  // western legs (as wide as the lap). Drawn from one road's edge to the other's under the closed barriers (the barriers and the driving unchanged)
  const LINKS = [
    { HW: 2.5, p: [-110, -185.8, -108, -176.7, -102.2, -170, -94.2, -166.4, -82.6, -165] },
    { HW: 6, p: [-110, -185.9, -149.1, -145.8, -163.5, -133, -182.2, -126.8, -192.2, -131.2, -198.6, -140.4, -201.1, -153.7, -196.9, -169.1, -172.5, -209] },
  ];
  // the middle of a link every ~2 m, its corners rounded like the lap's own line (tools/batangas/build.py: sigma 5 m, here 12 passes over the 2 m points; the ends kept)
  function btLinkPts(p) {
    let pts = []; const n = p.length / 2;
    for (let q = 0; q + 1 < n; q++) { const ax = p[q * 2], az = p[q * 2 + 1], bx = p[q * 2 + 2], bz = p[q * 2 + 3], m = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
    pts.push([p[n * 2 - 2], p[n * 2 - 1]]);
    for (let k = 0; k < 12; k++) pts = pts.map((c, q) => q === 0 || q === pts.length - 1 ? c : [0, 1].map(j => (pts[q - 1][j] + 2 * c[j] + pts[q + 1][j]) / 4));
    return pts;
  }
  // the part of a row across a link, o in [-HW, HW], that is off the lap's road: past its white line and its kerb. free(x, z): is it?
  function btLinkRow(x, z, nx, nz, HW, free) {
    const K = Math.ceil(HW * 4), ok = []; for (let k = -K; k <= K; k++) { const o = k / K * HW; ok.push(free(x + nx * o, z + nz * o) ? o : null); }
    let a = 0, b = -1; for (let k = 0, s = -1; k <= ok.length; k++) { if (k < ok.length && ok[k] !== null) { if (s < 0) s = k; } else { if (s >= 0 && k - 1 - s > b - a) { a = s; b = k - 1; } s = -1; } }
    if (b - a < 1) return null;
    const fine = (k, d) => { if (k + d < 0 || k + d >= ok.length) return ok[k]; let y = ok[k], n = y + d * HW / K; for (let t = 0; t < 4; t++) { const m = (y + n) / 2; if (free(x + nx * m, z + nz * m)) y = m; else n = m; } return y; };   // (the drawn edge: to 2 cm, right up to the kerb)
    return [ok[a], ok[b], fine(a, -1), fine(b, 1)];
  }
  // the height: the road's up to the barrier, down onto the land within 1.2 m behind it. Behind the barrier of the nearest sample (over): nrNear's dd is
  // the least over the samples around, 0 still 2 m behind a barrier that runs outwards, and the asphalt hung 0.3 m over the photographers' feet there.
  // Points across every 0.6 m at most, so that the fall stays at the barrier; the circles in out.cestaKrogi: verge() plants no grass clumps on it
  function btLink({ root, exclPush, CR, tex, out }, st) {
    const T = API.T, ck = out.cestaKrogi || (out.cestaKrogi = []), over = (n) => n.i < 0 ? 99 : Math.abs(n.lat) - (n.lat > 0 ? T.br[n.i] : T.bl[n.i]), rb = new RB(true, true), col = [1.0, 0.88, 0.76], dust = [1.12, 0.9, 0.7], free = (x, z) => {   // (the kerbs: js/world-rbring.js, inside of every bend and outside in the tighter ones)
      const n = nrNear(x, z), kb = (i) => { i = (i + T.N) % T.N; return T.curb[i] && (n.lat * T.k[i] > 0 || Math.abs(T.k[i]) > 1 / 70); };
      if (n.i < 0 || !kb(n.i)) return n.i < 0 || Math.abs(n.lat) >= T.w + 0.05;
      const m = Math.max(1, Math.round(3 / T.ds)); let e = 0; while (e < m && kb(n.i + e + 1) && kb(n.i - e - 1)) e++;   // (a kerb's end runs in to the road over 3 m, robKonec: the asphalt follows it, no brown wedge between)
      return Math.abs(n.lat) >= T.w + (T.curbW + 0.02) * lerp(0.6, 1, Math.sqrt(e / m));
    };
    for (const { HW, p } of LINKS) {
      const pts = [], P0 = btLinkPts(p), W0 = P0.map(([x, z], q) => { const a = P0[Math.max(0, q - 1)], b = P0[Math.min(P0.length - 1, q + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return btLinkRow(x, z, (a[1] - b[1]) / dl, (b[0] - a[0]) / dl, HW, free); });
      const jump = (q) => { const u = W0[q - 1], v = W0[q], w = W0[q + 1]; return !!(u && v && w) && [0, 1].some((j) => Math.abs(u[j] - 2 * v[j] + w[j]) > 0.3); };   // (a kerb begins or ends here: three rows more on both sides, for its short curve)
      P0.forEach((c, q) => { if (q && (jump(q) || jump(q - 1))) for (let t = 1; t < 4; t++) pts.push([lerp(P0[q - 1][0], c[0], t / 4), lerp(P0[q - 1][1], c[1], t / 4), -1]); pts.push([c[0], c[1], q]); });
      const M = Math.ceil(HW * 2 / 0.6); let prev = -1, along = 0, all = 0; for (let q = 1; q < pts.length; q++) all += Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]);
      for (let q = 0; q < pts.length; q++) {
        const [x, z, q0] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1, nx = -dz / dl, nz = dx / dl;
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const w = btLinkRow(x, z, nx, nz, HW, free); if (!w) { prev = -1; continue; }
        const row = [], uv = [], cs = []; for (let k = 0; k <= M; k++) { const o = lerp(w[2], w[3], k / M), px = x + nx * o, pz = z + nz * o, n = nrNear(px, pz), dd = over(n), hn = n.hn; row.push([px, lerp(hn + 0.03, nrGround(px, pz) + 0.08, sstep(0, 1.2, dd)), pz]); uv.push([o / 4, along / 4]);
          const e = HW - Math.abs(o), y = 0.5 + 0.3 * Math.sin(along * 0.83 + (o > 0 ? 2 : 0)) + 0.2 * Math.sin(along * 2.1 + 1), f = sstep(0.4, 1.3 + y, e); cs.push([...col.map((v, j) => lerp(dust[j], v, f)), sstep(0, 0.6 + 0.8 * y, e) * sstep(0, 2.5 + y, Math.min(along, all - along))]); }   // (its own edge wanders under the earth's dust and thins out, and so do its ends; not where the lap's edge cuts it off)
        const r = rb.row(row, cs, uv);
        if (prev >= 0) { rb.link(prev, r, 0, M); st.link++; } prev = r;
        const o = (w[0] + w[1]) / 2, h = (w[1] - w[0]) / 2; ck.push([x + nx * o, z + nz * o, h + 1.6]); if (q0 < 0) continue;   // (verge() takes 1.2 off)
        if (q0 % 3 === 0) { exclPush(x + nx * o, z + nz * o, h + 1); CR.avoid(x + nx * o, z + nz * o, h + 0.5); }
      }
    }
    if (rb.empty) return;
    const m = new THREE.Mesh(rb.geometry(), new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.renderOrder = -1.5; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'batangas link'; root.add(m);
  }

  // The dry spell on the plateau (the grass mixed: green, with brown, dried patches): btDry tints a ground colour c at (x, z) by f (0..1: how
  // much of it shows there); used by LK.colMod (the land), LK.verge (the mown verge inside the barriers) and the run-offs' patches of grass
  // the tones on the grass picture, which is a vivid green: the olive of the living grass and the straw of the dry (Sentinel-2's medians beside
  // the asphalt, 2022-2026: red and green nearly alike, the blue not far below; never a pure green or yellow)
  const BT_VG = [0.92, 0.77, 0.9], BT_DRY = [1.5, 0.95, 1.3];
  let BT_P = null;   // (the builder's noise: API.NR, kept by LK.colMod at the start of each build)
  API.sync.push(() => { BT_P = null; lateExcl = null; });   // (both hold the whole world they are from: not through the other tracks)
  // T.robRe, made here and not in the build: the game keeps its tracks (js/game.js, trackCache), and one made in the build keeps that whole world with it
  const robOf = (UP) => (i, side) => side > 0 && UP.some((q) => i >= q[0] && i <= q[1]) ? 1.6 : 3.2;
  function btDryF(x, z) { const P = BT_P; return Math.max(sstep(0.42, 0.66, P.n3(x * 1.4 + 260, z * 1.4 - 410)), 0.8 * sstep(0.5, 0.7, P.n4(x * 0.7 - 75, z * 0.7 + 190))); }
  function btDry(x, z, c, f) {
    const d = btDryF(x, z) * f; if (d <= 0) return c;
    const L = (c[0] + c[1] + c[2]) / 3, v = 0.94 + 0.12 * BT_P.n4(x * 1.5 + 15, z * 1.5 - 620);
    c[0] = lerp(c[0], L * BT_DRY[0] * v, d); c[1] = lerp(c[1], L * BT_DRY[1] * v, d); c[2] = lerp(c[2], L * BT_DRY[2] * v, d); return c;
  }

  // The run-offs: brown earth with patches of dry grass, no painted names (LK.gravel: the builder lays them in one plain colour on the sand
  // picture, two points across, and paints nothing on them). Its quads are cut here across into cells of ~3 m, on the same surface (each
  // edge by its own length: the neighbours' edges agree, no seams), and coloured point by point: the earth in lighter and darker patches,
  // darker and bare along the kerb where the cars run wide, the grass in dry, straw-coloured patches (a few still green) further out
  const BT_RO_CELL = 3.2, BT_RO_MAX = 7, BT_SAND_DRY = [0.56, 0.52, 0.5], BT_SAND_OL = [0.4, 0.46, 0.36];   // (the dry and the living grass on the sand picture)
  const BT_RO_END = 11, BT_RO_FAR = 3;   // (m: the earth fades into the grass round it, at its two ends and by the barrier)
  function btEarthCol(x, z, wd) {   // (wd: metres from the kerb's outer edge, with or without a kerb there)
    const P = BT_P, a = P.n4(x * 0.9 + 40, z * 0.9 - 90), b = P.n3(x * 1.3 - 330, z * 1.3 + 70), k = (0.86 + 0.2 * a + 0.12 * (b - 0.5)) * lerp(0.86, 1, sstep(0.3, 2.4, wd));
    const c = [0.56 * k, 0.43 * k, 0.38 * k];
    const g = Math.max(sstep(0.53, 0.6, P.n4(x * 1.2 + 500, z * 1.2 + 20)), 0.7 * sstep(0.6, 0.67, P.n2(x * 1.5 - 140, z * 1.5 + 610))) * lerp(0.25, 1, sstep(0.8, 5, wd));
    if (g > 0) { const gr = sstep(0.7, 0.85, P.n3(x * 2 + 222, z * 2 - 333)), v = 0.92 + 0.16 * a;   // (dry grass: straw; where it holds water still green)
      c[0] = lerp(c[0], lerp(BT_SAND_DRY[0], BT_SAND_OL[0], gr) * v, g); c[1] = lerp(c[1], lerp(BT_SAND_DRY[1], BT_SAND_OL[1], gr) * v, g); c[2] = lerp(c[2], lerp(BT_SAND_DRY[2], BT_SAND_OL[2], gr) * v, g); }
    if (x > -25 && x < 75 && z > -235 && z < -190) {   // the lighter strip on the left at 868-928 m (Sentinel-2, 10 m: gravel or bare earth, not known; its edge and its colour are an estimate)
      const T = API.T, n = nrNear(x, z), s = n.i * T.ds, f = n.i >= 0 && n.lat < 0 ? sstep(856, 872, s + (b - 0.5) * 12) * sstep(940, 924, s + (a - 0.5) * 12) * sstep(1.2, 4.5, wd + (b - 0.5) * 3) : 0;
      if (f > 0) { const v = 0.94 + 0.14 * a; c[0] = lerp(c[0], 0.88 * v, f); c[1] = lerp(c[1], 0.8 * v, f); c[2] = lerp(c[2], 0.8 * v, f); }
    }
    return c;
  }
  function btGrassIn(x, z, c, d, t) {   // (d: metres to the end of the run-off, t: to the barrier; the edge wanders, no straight line)
    const P = BT_P, u = P.n3(x * 2.1 + 90, z * 2.1 - 55), f = Math.max(1 - sstep(0.5, 3 + BT_RO_END * u, d), 1 - sstep(0.2, 0.8 + 2 * BT_RO_FAR * u, t));
    if (f <= 0) return c;
    const y = 0.9 * btDryF(x, z), v = 0.94 + 0.12 * P.n4(x * 1.5 + 15, z * 1.5 - 620);
    for (let k = 0; k < 3; k++) c[k] = lerp(c[k], lerp(BT_SAND_OL[k], BT_SAND_DRY[k], y) * v, f);
    return c;
  }
  function btRunoff(o, st) {
    const { root, tex } = o, uv = (p) => [p[0] / 8, -p[2] / 8], eq = (p, q) => Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) + Math.abs(p[2] - q[2]) < 1e-6;
    const cut = (p, q, d, l) => { const n = Math.max(1, Math.min(BT_RO_MAX, Math.ceil(Math.hypot(q[0] - p[0], q[2] - p[2]) / BT_RO_CELL))), r = [];
      for (let k = 0; k <= n; k++) { const t = k / n, x = lerp(p[0], q[0], t), z = lerp(p[2], q[2], t); r.push({ p: [x, lerp(p[1], q[1], t), z], c: btGrassIn(x, z, btEarthCol(x, z, l + Math.hypot(x - p[0], z - p[2])), d, (1 - t) * Math.hypot(q[0] - p[0], q[2] - p[2])).concat(sstep(0, 3 + 11 * BT_P.n3(x * 3.1 - 45, z * 3.1 + 160), d)), t }); } return r; };   // (the fourth: at its two ends the earth thins out over the grass, no line across)
    const M = [], S = [];
    for (const m of root.children) {
      if (!m.isMesh || m.name || !m.material || m.material.map !== tex.sand) continue;
      const g0 = m.geometry, A = g0.attributes.position, n = A.count; if (g0.index || n % 6) continue;
      const V = (k) => [A.getX(k), A.getY(k), A.getZ(k)], Q = [];
      for (let q = 0; q < n; q += 6) {   // (the builder's quad a b c d: a, d by the kerb, b, c by the barrier; two triangles, a b c and a c d, either may be turned over)
        const a = V(q), v1 = V(q + 1), v2 = V(q + 2), v4 = V(q + 4), v5 = V(q + 5), c1 = eq(v1, v4) || eq(v1, v5), c = c1 ? v1 : v2, b = c1 ? v2 : v1, d = eq(v4, c) ? v5 : v4;
        Q.push({ a, b, c, d, A: 0, D: 0 });
      }
      for (let q = 0, e; q < Q.length; q = e) { for (e = q + 1; e < Q.length && eq(Q[e - 1].d, Q[e].a); e++); S.push(Q.slice(q, e)); }   // (quads one after another, each side d the next one's a)
      M.push([m, Q]);
    }
    for (let k = 0; k < S.length; k++) for (let j = 0; j < S.length; j++) if (j !== k && S[k].length && S[j].length && eq(S[k][S[k].length - 1].d, S[j][0].a)) { S[k].push(...S[j]); S[j] = []; j = -1; }   // (a run-off the builder cut in two between its chunks is one)
    const runs = S.filter(q => q.length);
    // where the land by the barrier lies higher than the road, the verge rises to it (rbVerge) and came through the earth, a hard-edged green
    // patch: the outer edge lies on the verge there and eases down along the run-off; only what is drawn, the land stays
    const up = (p) => { const n = nrNear(p[0], p[2]); return n.i < 0 ? 0 : Math.max(0, ...[-1, 0, 1].map(e => { const T = API.T, i = (n.i + e + T.N) % T.N; return T.hy[i] + o.vergeAt(i, n.lat > 0 ? 1 : -1, Math.abs(n.lat)) + 0.05 - p[1]; })); };
    for (const Q of runs) {
      const E = [...Q.map(q => q.b), Q[Q.length - 1].c], H = E.map(up), ez = (j, k) => { H[j] = Math.max(H[j], H[k] - 0.05 * Math.hypot(E[j][0] - E[k][0], E[j][2] - E[k][2])); };
      for (let k = 1; k < E.length; k++) ez(k, k - 1); for (let k = E.length - 2; k >= 0; k--) ez(k, k + 1);
      Q.forEach((q, k) => { if (H[k] > 0) q.b = [q.b[0], q.b[1] + H[k], q.b[2]]; if (H[k + 1] > 0) { q.c = [q.c[0], q.c[1] + H[k + 1], q.c[2]]; st.dvig = Math.max(st.dvig || 0, H[k + 1]); } });
    }
    for (const Q of runs) {   // (each run-off: the metres from every edge to the nearer end)
      let s = 0; for (const q of Q) { q.A = s; s += Math.hypot(q.d[0] - q.a[0], q.d[2] - q.a[2]); q.D = s; }
      for (const q of Q) {
        q.A = Math.min(q.A, s - q.A); q.D = Math.min(q.D, s - q.D);
        q.la = Math.abs(nrNear(q.a[0], q.a[2]).lat); q.ld = Math.abs(nrNear(q.d[0], q.d[2]).lat);   // (how far out the inner edge lies)
        const e = q.la - q.ld, [p, o] = e > 0 ? [q.a, q.b] : [q.d, q.c], w = Math.hypot(o[0] - p[0], o[2] - p[2]);   // (where a kerb begins or ends that edge jumps by the kerb's width and left a wedge of grass by the white line: filled with earth)
        if (Math.abs(e) > 0.3 && Math.abs(e) < 3 && w > 1) { const t = -Math.abs(e) / w, z = [lerp(p[0], o[0], t), p[1], lerp(p[2], o[2], t)]; if (e > 0) { q.a = z; q.la = q.ld; } else { q.d = z; q.ld = q.la; } }
      }
      for (const q of Q) for (const [k, l, f] of [['a', 'la', q.b], ['d', 'ld', q.c]]) {   // (under the kerb: its ends run in towards the road, robKonec, and left a tab of grass there)
        const p = q[k], w = Math.hypot(f[0] - p[0], f[2] - p[2]), t = -0.7 / w; if (q[l] < API.T.w + 1 || w < 1) continue;
        q[k] = [lerp(p[0], f[0], t), p[1], lerp(p[2], f[2], t)]; q[l] -= 0.7;
      }
    }
    const mat = M.length ? new THREE.MeshLambertMaterial({ map: btEarthTex(tex.asphalt.anisotropy), vertexColors: true, transparent: true }) : null; if (mat) o.out.ownTex.push(mat.map);
    for (const [m, Q] of M) {
      const gb = new GB(true, true);
      const tri = (e, f, h) => { const ux = f.p[0] - e.p[0], uz = f.p[2] - e.p[2], vx = h.p[0] - e.p[0], vz = h.p[2] - e.p[2];   // (wound to face up)
        if (uz * vx - ux * vz < 0) gb.tri(e.p, h.p, f.p, e.c, h.c, f.c, uv(e.p), uv(h.p), uv(f.p)); else gb.tri(e.p, f.p, h.p, e.c, f.c, h.c, uv(e.p), uv(f.p), uv(h.p)); };
      const lk = API.T.w + API.T.curbW; for (const { a, b, c, d, A: dA, D: dD, la, ld } of Q) {
        const E = cut(a, b, dA, la - lk), F = cut(d, c, dD, ld - lk); let i = 0, j = 0;
        while (i < E.length - 1 || j < F.length - 1) {   // (the strip between the two edges: the next point on the edge that is behind)
          if (j >= F.length - 1 || (i < E.length - 1 && E[i + 1].t <= F[j + 1].t)) { tri(E[i], E[i + 1], F[j]); i++; } else { tri(E[i], F[j + 1], F[j]); j++; }
        }
        st.runoff++;
      }
      m.geometry.dispose(); m.geometry = gb.geometry(); m.material = mat; m.name = 'batangas run-off'; m.renderOrder = -2; st.runoffV += gb.P.length / 3;
    }
    btTracks(root, runs, st);
  }
  // the earth's own picture (8 m of it, the mean colour of the sand picture, which the colours above are set on): clods, pebbles, ruts of rain
  // and short dry stalks, where the sand picture is only a soft noise
  function btEarthTex(aniso) {
    const N = 512, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), R = rng(4471);
    x.fillStyle = 'rgb(207,189,146)'; x.fillRect(0, 0, N, N);
    const wrap = (px, py, r, f) => { for (const a of [0, -N, N]) for (const b of [0, -N, N]) if (px + a > -r && px + a < N + r && py + b > -r && py + b < N + r) f(px + a, py + b); };
    const dab = (px, py, rx, ry, rot, col) => wrap(px, py, Math.max(rx, ry), (u, v) => { x.fillStyle = col; x.beginPath(); x.ellipse(u, v, rx, ry, rot, 0, TAU); x.fill(); });
    for (let k = 0; k < 90; k++) { const px = R() * N, py = R() * N, r = 22 + R() * 46, d = k % 2;   // (soft, damp and dusty places)
      wrap(px, py, r, (u, v) => { const g = x.createRadialGradient(u, v, 0, u, v, r); g.addColorStop(0, d ? 'rgba(120,98,66,0.2)' : 'rgba(250,236,200,0.2)'); g.addColorStop(1, d ? 'rgba(120,98,66,0)' : 'rgba(250,236,200,0)'); x.fillStyle = g; x.fillRect(u - r, v - r, 2 * r, 2 * r); }); }
    for (let k = 0; k < 2600; k++) { const px = R() * N, py = R() * N, r = 0.9 + 3.4 * R() * R(), t = R() * 3, q = 0.55 + 0.4 * R();   // (clods and pebbles: a shadow, the lit top)
      dab(px + r * 0.45, py + r * 0.45, r * 1.05, r * q * 1.05, t, `rgba(84,64,42,${0.3 + 0.25 * R()})`); dab(px, py, r, r * q, t, R() < 0.2 ? 'rgba(236,228,208,0.75)' : R() < 0.5 ? 'rgba(224,203,158,0.6)' : 'rgba(182,160,118,0.6)'); }
    x.lineCap = 'round';
    for (let k = 0; k < 26; k++) { let u = R() * N, v = R() * N, a = R() * TAU; const n = 5 + R() * 8 | 0, P = [[u, v]]; for (let q = 0; q < n; q++) { a += (R() - 0.5) * 1.3; u += Math.cos(a) * 9; v += Math.sin(a) * 9; P.push([u, v]); }   // (cracks and little ruts)
      x.strokeStyle = `rgba(78,58,38,${0.22 + 0.2 * R()})`; x.lineWidth = 0.8 + R() * 1.2; for (const p of [0, -N, N]) for (const q of [0, -N, N]) { x.beginPath(); P.forEach(([e, f], j) => j ? x.lineTo(e + p, f + q) : x.moveTo(e + p, f + q)); x.stroke(); } }
    for (let k = 0; k < 95; k++) { const px = R() * N, py = R() * N;   // (short dry stalks in tufts)
      for (let q = 0; q < 9; q++) { const a = R() * TAU, l = 4 + R() * 8, w = R(); wrap(px, py, 14, (u, v) => { x.strokeStyle = w < 0.35 ? 'rgba(112,104,58,0.6)' : 'rgba(238,222,164,0.7)'; x.lineWidth = 1; x.beginPath(); x.moveTo(u, v); x.lineTo(u + Math.cos(a) * l, v + Math.sin(a) * l); x.stroke(); }); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso || 4; return t;
  }
  // the marks of cars that ran wide: pairs of darker, pressed ruts that leave the kerb, swing out over the earth and come back, a few on
  // every longer run-off, one mesh for all of them. Where they lie is an estimate (no source shows them)
  function btTracks(root, runs, st) {
    const g = new GB(false, true), R = rng(9127), C = [0.24, 0.165, 0.115], TR = 0.78, HW = 0.15, UP = 0.022; let nT = 0;
    for (const Q of runs) {
      const S = [0]; for (const q of Q) S.push(S[S.length - 1] + Math.hypot(q.d[0] - q.a[0], q.d[2] - q.a[2])); const len = S[S.length - 1]; if (len < 28) continue;
      const at = (s, o) => { let k = 0; while (k < Q.length - 1 && S[k + 1] < s) k++; const q = Q[k], t = clamp((s - S[k]) / Math.max(1e-6, S[k + 1] - S[k]), 0, 1), W = lerp(Math.hypot(q.b[0] - q.a[0], q.b[2] - q.a[2]), Math.hypot(q.c[0] - q.d[0], q.c[2] - q.d[2]), t), m = o - lerp(q.la, q.ld, t), u = clamp(m / W, 0, 1);   // (o from the middle of the road, so a rut does not jog where a kerb begins; m from the earth's edge)
        return { W, m, l: lerp(q.la, q.ld, t), p: [0, 1, 2].map(j => lerp(lerp(q.a[j], q.d[j], t), lerp(q.b[j], q.c[j], t), u) + (j === 1 ? UP : 0)) }; };
      const n = Math.min(4, Math.round(len / 32) + 1);
      for (let k = 0; k < n; k++) {
        const L = Math.min(len - 8, 24 + 30 * R()), s0 = 4 + (len - 8 - L) * R(), w = at(s0 + L / 2, 0).W, D = Math.min(w - 2, w * (0.25 + 0.4 * R()), L * 0.24), sk = 0.75 + 0.5 * R(), al = 0.4 + 0.25 * R(); if (D < 1.4) continue;
        const N = Math.ceil(L / 3.2), in0 = Math.max(at(s0, 0).l, at(s0 + L, 0).l), off = (t) => in0 + D * Math.sin(Math.PI * Math.pow(t, sk)) - 0.5;
        for (const e of [-TR, TR]) {
          let pv = null;
          for (let j = 0; j <= N; j++) {
            const t = j / N, s = s0 + L * t, m = off(t) + e, sl = (off(Math.min(1, t + 0.01)) - off(Math.max(0, t - 0.01))) / (0.02 * L), h = HW * Math.sqrt(1 + sl * sl);   // (h: as wide across the rut, however it slants)
            const m0 = at(s, m).m, a = al * sstep(0, 0.5, m0) * (0.75 + 0.25 * Math.sin(s * 0.7 + k)), row = m0 > h ? [at(s, m - h).p, at(s, m).p, at(s, m + h).p] : null, c = [...C, a], z = [...C, 0];
            if (row && pv) for (const [i, ci, ck] of [[0, z, 1], [1, 1, z]]) { const A = pv.row[i], B = pv.row[i + 1], E = row[i], F = row[i + 1], cA = ci === z ? z : pv.c, cB = ck === z ? z : pv.c, cE = ci === z ? z : c, cF = ck === z ? z : c;
              for (const [p, q, r, cp, cq, cr] of [[A, B, F, cA, cB, cF], [A, F, E, cA, cF, cE]]) { const y = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]); if (y < 0) g.tri(p, r, q, cp, cr, cq); else g.tri(p, q, r, cp, cq, cr); } }
            pv = row ? { row, c } : null;
          }
        }
        nT++;
      }
    }
    if (!g.P.length) return;
    const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    m.name = 'batangas tyre tracks'; m.renderOrder = -1; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); st.ruts = nT; st.rutsV = g.P.length / 3;
  }

  // the foot of the rails and walls, where no mower reaches: a band of dry, dusty ground under them and clumps of long grass, higher and closer in
  // patches, along both faces; not by the pit road nor on the side roads. In eight parts of the lap (out of view: not drawn); on NIZKA a fifth
  // of the clumps, four blades each. The clumps: eight blades leaning out, lit like the ground
  function btFoot(o, st) {
    const { root, naCesti, vergeAt } = o, T = API.T, P = BT_P, low = API.LOD && API.LOD.tier === 0, R = rng(6173), NP = 8, RUN = 14, step = low ? 2.4 : 0.5, bs = low ? 6 : 2.5; if (!P) return;
    const gs = Array.from({ length: NP }, () => [new GB(false, true), new GB(!low, true)]), n1 = Math.floor(T.len / step), D = [0.3, 0.22, 0.14];
    st.foot = 0;
    const cuts = low ? null : gs.map(() => new Map()), tuftAt = (s) => { const M = cuts[Math.min(NP - 1, Math.floor(s / T.len * NP))], rk = Math.floor(s / RUN); let g = M.get(rk); if (!g) M.set(rk, g = new GB(true, true)); return g; };   // (above NIZKA the clumps in runs of 14 m of the lap, both sides together: btPogled draws those near the camera)
    for (const side of [-1, 1]) {
      const br = side > 0 ? T.br : T.bl, pt = (i, d, up) => { const l = side * (br[i] + d); return [T.px[i] + T.nx[i] * l, T.hy[i] + vergeAt(i, side, br[i] + d) + up, T.pz[i] + T.nz[i] * l]; };
      const ok = (i) => { const l = side * br[i], x = T.px[i] + T.nx[i] * l, z = T.pz[i] + T.nz[i] * l; return !btByPit(x, z) && !naCesti(x, z, 0.5); };
      let pv = null;
      for (let q = 0; q * bs <= T.len; q++) {   // the band (on NIZKA in longer pieces and on the road's side only)
        const i = T.idx(q * bs % T.len), u = P.n3(T.px[i] * 2.3 + side * 31, T.pz[i] * 2.3), a = 0.42 + 0.34 * u, on = ok(i), row = on ? [pt(i, -0.75 - 0.5 * u, 0.02), pt(i, -0.1, 0.02), pt(i, 0.35, 0.02), pt(i, 1.2, 0.02)] : null, c = [[...D, 0], [...D, a], [...D, a], [...D, 0]];
        if (row && pv) { const g = gs[Math.min(NP - 1, Math.floor(q * bs / T.len * NP))][0];
          for (let k = 0; k < (low ? 2 : 3); k++) for (const [A, B, C, cA, cB, cC] of [[pv.row[k], pv.row[k + 1], row[k + 1], pv.c[k], pv.c[k + 1], c[k + 1]], [pv.row[k], row[k + 1], row[k], pv.c[k], c[k + 1], c[k]]]) {
            const y = (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]); if (y < 0) g.tri(A, C, B, cA, cC, cB); else g.tri(A, B, C, cA, cB, cC); } }
        pv = row ? { row, c } : null;
      }
      for (let q = 0; q < n1; q++) {   // the clumps
        const s = (q + R()) * step, r1 = R(), r2 = R(), r3 = R(), i = T.idx(s % T.len), x0 = T.px[i], z0 = T.pz[i], w = sstep(0.3, 0.62, P.n4(x0 * 2.6 + side * 57, z0 * 2.6 + 19));
        if (r1 > 0.12 + 0.88 * w || !ok(i)) continue;
        const d = r2 < 0.62 ? -0.32 + 0.3 * r3 : 0.15 + 0.45 * r3, b = pt(i, d, -0.02), h = (0.26 + 0.4 * w) * (0.7 + 0.6 * R()), sz = (low ? 1.4 : 1) * (0.3 + 0.2 * w + 0.16 * R()), a0 = R() * TAU, dry = clamp(btDryF(b[0], b[2]) * 0.7 + 0.45 * R(), 0, 1), v = 0.8 + 0.4 * R();
        b[0] += T.tx[i] * (R() - 0.5) * 2; b[2] += T.tz[i] * (R() - 0.5) * 2;
        const lo = [lerp(0.2, 0.32, dry) * v, lerp(0.25, 0.27, dry) * v, lerp(0.08, 0.13, dry) * v, 1], hi = [lerp(0.32, 0.55, dry) * v, lerp(0.42, 0.5, dry) * v, lerp(0.13, 0.27, dry) * v, 1], pt8 = Math.min(NP - 1, Math.floor((s % T.len) / T.len * NP)), g = gs[pt8][1];
        if (cuts) { btTuft(tuftAt(s % T.len), b, h, sz, a0, 4, btTuftC(dry, v), R); st.foot++; continue; }
        for (let k = 0, n = 4; k < n; k++) {   // (its face up: the camera is always above it)
          const a = a0 + k / n * TAU + (R() - 0.5) * 1.1, c = Math.cos(a), e = Math.sin(a), wd = sz * (low ? 0.28 : 0.17), hh = h * (0.7 + 0.6 * R()), t = 0.45 + 0.6 * R(), ox = b[0] + (R() - 0.5) * sz * 1.1, oz = b[2] + (R() - 0.5) * sz * 1.1, tn = 0.8 + 0.4 * R();
          g.tri([ox - e * wd, b[1] + h * 0.1, oz + c * wd], [ox + c * sz * t, b[1] + hh, oz + e * sz * t], [ox + e * wd, b[1] + h * 0.1, oz - c * wd], lo, [hi[0] * tn, hi[1] * tn, hi[2] * tn, 1], lo);
        }
        st.foot++;
      }
    }
    if (cuts) btField(o, st, tuftAt);
    const mb = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), mt = low ? new THREE.MeshLambertMaterial({ vertexColors: true }) : btTuftMat();
    st.footV = 0;
    if (cuts) cuts.forEach((M, k) => { const g = gs[k][1]; g.runs = []; for (const [, a] of [...M].sort((p, q) => p[0] - q[0])) { const b = new THREE.Box3(), v = new THREE.Vector3(); for (let q = 0; q < a.P.length; q += 3) b.expandByPoint(v.set(a.P[q], a.P[q + 1], a.P[q + 2])); g.runs.push({ b, s: g.P.length / 3, n: a.P.length / 3 }); for (const q of ['P', 'N', 'C', 'U']) for (let i = 0; i < a[q].length; i++) g[q].push(a[q][i]); } });
    gs.forEach((pr, k) => pr.forEach((g, j) => {
      if (!g.P.length) return;
      const geo = g.geometry(), N = geo.attributes.normal; for (let q = 0; q < N.count; q++) N.setXYZ(q, 0, 1, 0);
      const m = new THREE.Mesh(geo, j ? mt : mb); m.name = j ? 'batangas long grass' : 'batangas barrier foot'; if (!j) m.renderOrder = -1; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); if (g.runs) m.userData.btRuns = g.runs; st.footV += g.P.length / 3;
    }));
  }

  const btTuftC = (dry, v) => [lerp(0.35, 0.57, dry) * v, lerp(0.43, 0.5, dry) * v, lerp(0.22, 0.34, dry) * v, 1];
  // one tussock: n of the pictures (btTuftPix) leaning out of one root all round, c the colour at the tips
  function btTuft(g, b, h, sz, a0, n, c, R) {
    for (let k = 0; k < n; k++) {
      const a = a0 + (k + 0.5 * (R() - 0.5)) / n * TAU, x = Math.cos(a), z = Math.sin(a), w = sz * (0.95 + 0.3 * R()), t = sz * (0.5 + 0.45 * R()), hh = h * (0.95 + 0.5 * R()), q = Math.floor(R() * 4), u0 = (q & 1) / 2 + 0.006, v0 = (q >> 1) / 2, f = R() < 0.5, ua = f ? u0 + 0.488 : u0, ub = f ? u0 : u0 + 0.488;
      const y = b[1] - 0.02, l = 0.86 + 0.28 * R() + 0.1 * (x * 0.85 + z * 0.5), C = [c[0] * l, c[1] * l, c[2] * l, 1], x0 = b[0] + x * 0.06 * sz, z0 = b[2] + z * 0.06 * sz;
      const A = [x0 - z * w, y, z0 + x * w], B = [x0 + z * w, y, z0 - x * w], D = [A[0] + x * t, y + hh, A[2] + z * t], E = [B[0] + x * t, y + hh, B[2] + z * t];
      g.tri(A, D, E, C, C, C, [ua, v0], [ua, v0 + 0.49], [ub, v0 + 0.49]); g.tri(A, E, B, C, C, C, [ua, v0], [ub, v0 + 0.49], [ub, v0]);
    }
  }
  // the grass nobody mows, standing: tussocks in drifts over the first metres beyond the barrier, closer towards it (where the ground's picture has it:
  // BT_M); on the floor of the closed woods low dark weeds here and there. Clear of the roads, the buildings and of every other part of the circuit
  function btField(o, st, at) {
    const { naCesti, excluded } = o, T = API.T, P = BT_P, D = BT_M.value && BT_M.value.image, O = BT_MO.value, R = rng(9341), n = Math.floor(T.len * (API.LOD && API.LOD.tier === 1 ? 1.5 : 2.7)); st.field = 0; if (!D || !O) return;
    const mask = (x, z, k) => { const i = Math.floor((x - O.x) * O.z * D.width), j = Math.floor((z - O.y) * O.w * D.height); return i < 1 || j < 1 || i > D.width - 2 || j > D.height - 2 ? 0 : D.data[(j * D.width + i) * 4 + k] / 255; };
    for (const side of [-1, 1]) for (let q = 0; q < n; q++) {
      const s = (q + R()) / n * T.len % T.len, i = T.idx(s), r1 = R(), r2 = R(), d = 0.8 + 7.2 * r2 * r2, l = side * ((side > 0 ? T.br[i] : T.bl[i]) + d), f = (R() - 0.5) * T.ds, x = T.px[i] + T.nx[i] * l + T.tx[i] * f, z = T.pz[i] + T.nz[i] * l + T.tz[i] * f;
      const wood = mask(x, z, 1) > 0.5, w = sstep(0.36, 0.64, P.n4(x * 1.7 + 91, z * 1.7 - 37)); if (r1 > (wood ? 0.3 * w : mask(x, z, 0) * (0.1 + 0.9 * w) * (1.1 - 0.06 * d))) continue;
      if (btByPit(x, z) || naCesti(x, z, 0.9) || excluded(x, z) || nrNear(x, z).dd < 0.6) continue;
      const dry = clamp(btDryF(x, z) * 0.6 + 0.55 * R(), 0, 1), v = (wood ? 0.62 : 0.84) + 0.3 * R(), h = wood ? 0.3 + 0.2 * R() : (0.42 + 0.36 * w) * (0.75 + 0.5 * R());
      btTuft(at(s), [x, nrGround(x, z), z], h, wood ? 0.34 + 0.14 * R() : 0.4 + 0.24 * R(), R() * TAU, 3, wood ? [0.33 * v, 0.42 * v, 0.22 * v, 1] : btTuftC(dry, v), R); st.field++;
    }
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
  // LK.extra: the service roads, the links, the houses and the huts by the circuit (OSM outlines: btHouse), the horizon; before the crowds and the
  // trees, which keep clear of them. A hut whose outline lies inside the game's barriers (two, on the wide run-offs at 0.35 and 3.03 km:
  // the cars drove through them) stands straight behind the barrier
  function btExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, exclPush, CR, root, out, tex } = o, T = API.T, sk = T.def.sk || {}, st = { road: 0, buildings: 0, moved: 0, link: 0, wayOn: 0, trench: 0, far: 0, runoff: 0, runoffV: 0 };
    if (out.asphaltMat) out.asphaltMat.color.setRGB(1.12, 1, 0.9);   // (the asphalt sun-bleached and dusted by the brown earth: a warm grey, never bluish; Sentinel-2, five dates of 2022-2026)
    btRunoff(o, st);   // (first: the dirt tracks below are on the sand picture too)
    trMid = []; trCut = []; late = []; lateExcl = exclPush; btYardRows();
    btWays(o, sk.svc || [], 2.5, [0.92, 0.82, 0.74], tex.asphalt, 'batangas service roads', st, (rb) => { btTrench(o, rb, st); btApronEnds(rb); });
    btWays(o, sk.trk || [], 1.75, [0.7, 0.55, 0.58], tex.sand, 'batangas dirt tracks', st, (rb) => btYard(rb), true);
    btLink(o, st);
    btRoof(o, st);
    const b6 = sk.bld || [];
    for (let k = 0; k < b6.length; k += 6) {
      if (b6[k] === 62.9 && b6[k + 1] === -60.2) continue;   // (the third of the pit buildings: a garage of the complex, LK.pitGaps)
      let [x, z, L, W, deg, h] = b6.slice(k, k + 6); const rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), need = Math.hypot(L, W) / 2 + 0.8;
      let n = nrNear(x, z), face = 0;
      if (n.i >= 0) {
        const sg = n.lat > 0 ? 1 : -1, nx = T.nx[n.i] * sg, nz = T.nz[n.i] * sg;
        if (n.dd <= 0) { for (let q = 0; q < 60 && nrNear(x, z).dd < need; q++) { x += nx * 0.5; z += nz * 0.5; } st.moved++; }
        face = nx * -s + nz * c > 0 ? -1 : 1;   // (its own z axis is (-s, c): the side towards the circuit)
      }
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      btHouse(scen.get(x, z), x, y, z, L, W, h, rot, true, face);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    btFoot(o, st);
    if (API.T.def.far && API.rsFar) { out.dyn.far = btFar(root, API.T.def.far); st.far = 1; }   // (World.update: no car, back where it was built)
    return st;
  }

  // The kerbs: red and white blocks a metre long, sun-bleached and dirty: paint worn off to the concrete, dust, tyres' rubber (8 pairs of blocks
  // before the picture repeats, so the wear does not)
  function btCurbTex() {   // 64 px a metre: the joints between the blocks, chipped corners, flaked paint
    const W = 128, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), R = rng(8125);
    const blob = (px, py, r, col) => { x.fillStyle = col; x.beginPath(); for (let q = 0; q < 7; q++) { const a = q / 7 * TAU, e = r * (0.55 + 0.6 * R()); x[q ? 'lineTo' : 'moveTo'](px + Math.cos(a) * e, py + Math.sin(a) * e * 1.3); } x.fill(); };
    for (let k = 0; k < 16; k++) { const v = 0.86 + 0.2 * R(), C = k % 2 ? [200, 194, 180] : [172, 66, 54]; x.fillStyle = `rgb(${C.map(e => Math.min(255, e * v) | 0)})`; x.fillRect(0, k * 64, W, 64); }
    for (let k = 0; k < 150; k++) { const y = R() * H, r = 1.5 + 7 * R() * R(); blob(R() * W, y, r, `rgba(${R() < 0.6 ? '148,138,122' : '124,112,98'},${0.55 + 0.4 * R()})`); }   // (flaked to the concrete)
    for (let k = 0; k < 900; k++) { x.fillStyle = R() < 0.5 ? `rgba(150,138,122,${0.1 + 0.3 * R()})` : `rgba(110,82,60,${0.1 + 0.25 * R()})`; x.fillRect(R() * W, R() * H, 1 + R() * 5, 1 + R() * 4); }
    for (let k = 0; k < 34; k++) { x.fillStyle = `rgba(38,36,34,${0.1 + 0.2 * R()})`; x.fillRect(R() * 84, R() * H, 3 + R() * 9, 40 + R() * 180); }   // (the tyres' rubber)
    for (let k = 0; k < 16; k++) { x.fillStyle = 'rgba(52,44,38,0.75)'; x.fillRect(0, k * 64 - 1.5, W, 3); if (R() < 0.6) blob(R() < 0.5 ? 6 : W - 6, k * 64, 6 + 7 * R(), 'rgba(96,82,68,0.95)'); }
    const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(60,54,48,0.25)'); g.addColorStop(0.25, 'rgba(60,54,48,0)'); g.addColorStop(0.62, 'rgba(120,80,54,0)'); g.addColorStop(1, 'rgba(116,76,50,0.62)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1 / 8); t.anisotropy = 4; return t;
  }
  // the rails and walls: not new zinc and white concrete, but weathered: dull steel with rust in places, concrete darkened by the rains
  function btBarTone(c, i, side, k) {
    const T = API.T, P = BT_P, j = ((Math.round(i) % T.N) + T.N) % T.N; if (!P) return c;
    const x = T.px[j] + side * 40, z = T.pz[j], u = P.n3(x * 1.7, z * 1.7), r = sstep(0.55, 0.75, P.n4(x * 1.1 + 210, z * 1.1 - 35)), v = 0.9 + 0.2 * u;
    const A = k === 0 ? [[0.47, 0.46, 0.44], [0.31, 0.3, 0.29], [0.5, 0.49, 0.46], [0.58, 0.56, 0.53], [0.46, 0.45, 0.42]] : [[0.36, 0.33, 0.28], [0.5, 0.48, 0.42], [0.54, 0.52, 0.46], [0.58, 0.56, 0.5], [0.52, 0.5, 0.45]], D = k === 0 ? [0.4, 0.26, 0.18] : [0.34, 0.33, 0.27];
    const f = Math.sin(Math.floor(j * T.ds / 4) * 12.9898 + side * 78.233) * 43758.5453, h = f - Math.floor(f), w = v * (0.86 + 0.26 * h), rr = clamp(0.45 * r + (h > 0.8 ? 0.3 : 0.08 * h), 0, 0.7);   // (each 4 m panel its own age: some duller, one in five rusty; the red earth splashed up its foot)
    return A.map((e, m) => e.map((q, n) => lerp(lerp(q, D[n], rr) * w, [0.36, 0.24, 0.16][n], m === 0 ? 0.55 : m === 1 ? 0.25 : 0)));
  }

  // ---- the materials from close by (round 5): what the surfaces look like from the chase camera a few metres away. All in the shaders, by one
  //      small noise picture: not a vertex and not a draw more. Everything multiplies the colour it finds, so the rain darkens it as before. The
  //      patterns are an estimate (no photograph): an old surface in the wet tropics, red-brown volcanic earth beside it ----
  const BT_UU = { s: 8126 }, BT_N = { value: null };
  function btOwn(fn) {   // (THREE's objects named without Math.random: the race with a seed stays the same)
    const r = Math.random; Math.random = () => { BT_UU.s = (BT_UU.s * 48271) % 2147483647; return BT_UU.s / 2147483647; };
    try { return fn(); } finally { Math.random = r; }
  }
  // 256 px, repeats: r soft patches (4, 8, 16 cells), g the finer ones (16, 32, 64), b the net of cracks (0 on a crack, 10 x 10 cells), a the grain
  function btNoiseTex() {
    const S = 256, d = new Uint8Array(S * S * 4), R = rng(8127), G = 10, cx = [], cz = [];
    const oct = (g) => { const v = new Float32Array(g * g); for (let k = 0; k < v.length; k++) v[k] = R();
      return (u, w) => { const a = u * g, b = w * g, i = Math.floor(a), j = Math.floor(b), fu = a - i, fv = b - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv), at = (p, q) => v[(q % g) * g + (p % g)];
        return lerp(lerp(at(i, j), at(i + 1, j), su), lerp(at(i, j + 1), at(i + 1, j + 1), su), sv); }; };
    const A = [oct(4), oct(8), oct(16)], B = [oct(16), oct(32), oct(64)], sum = (n, u, w) => clamp(Math.round((0.5 + (n[0](u, w) * 0.5 + n[1](u, w) * 0.3 + n[2](u, w) * 0.2 - 0.5) * 1.8) * 255), 0, 255);
    for (let k = 0; k < G * G; k++) { cx.push(0.1 + 0.8 * R()); cz.push(0.1 + 0.8 * R()); }
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S, w = j / S, o = (j * S + i) * 4, a = u * G + (d[o] = sum(A, u, w)) * 0.0012, b = w * G + (d[o + 1] = sum(B, u, w)) * 0.0012, ca = Math.floor(a), cb = Math.floor(b); let d1 = 9, d2 = 9;
      for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const n = ((cb + q + G) % G) * G + (ca + p + G) % G, e = Math.hypot(ca + p + cx[n] - a, cb + q + cz[n] - b); if (e < d1) { d2 = d1; d1 = e; } else if (e < d2) d2 = e; }
      d[o + 2] = clamp(Math.round((d2 - d1) * 1020), 0, 255); d[o + 3] = Math.round(R() * 255);
    }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  // the field from above (8 m, repeats, drawn here by numbers, no photograph): r, g uncut grass, how light (the shade between the tussocks dark, the
  // arching blades light) and how dry each blade; b, a the floor under the trees the same way: long fallen leaves and twigs on the earth
  function btFieldPix(S) {
    const d = new Uint8Array(S * S * 4), R = rng(8131), m = S / 8, q8 = (v) => v < 0 ? 0 : v > 255 ? 255 : v;   // (m pixels a metre)
    const put = (x, y, o, l, h) => { const k = ((Math.floor(y) & S - 1) * S + (Math.floor(x) & S - 1)) * 4 + o; d[k] = q8(l); d[k + 1] = q8(h); };
    for (let k = 0; k < S * S * 4; k += 4) { const n = R(); d[k] = 30 + 26 * n; d[k + 1] = 90 + 70 * R(); d[k + 2] = 70 + 50 * n; d[k + 3] = 40 + 50 * R(); }
    for (let t = 0; t < 620; t++) {   // the tussocks: blades outwards and with the wind, arching, the side to the sun lighter
      const cx = R() * S, cy = R() * S, r = m * (0.2 + 0.3 * R() * R() + 0.12 * R()), dry = 255 * (0.1 + 0.8 * R()), v = 0.84 + 0.32 * R(), wf = 0.5 + 1.1 * (R() - 0.5);
      for (let b = Math.round(34 + r * 2.4); b > 0; b--) {
        const p = TAU * R(), o = r * 0.62 * Math.sqrt(R()), dx = Math.cos(p) * o / r * 1.3 + 0.55 * Math.cos(wf) + 0.5 * (R() - 0.5), dy = Math.sin(p) * o / r * 1.3 + 0.55 * Math.sin(wf) + 0.5 * (R() - 0.5), f = Math.atan2(dy, dx);
        const len = r * (0.5 + 0.9 * R()), bend = (R() - 0.5) * 1.2, h = dry + (R() - 0.5) * 120, w = R() < 0.4, sun = v * (1 - 0.24 * (0.85 * Math.cos(p) + 0.53 * Math.sin(p)) * o / r * 1.6) * (0.74 + 0.5 * R()); let x = cx + Math.cos(p) * o, y = cy + Math.sin(p) * o;
        for (let q = 0; q < len; q += 0.8) { const e = q / len, a = f + bend * e, l = sun * (84 + 125 * sstep(0, 0.55, e) - 25 * sstep(0.8, 1, e)); put(x, y, 0, l, h); if (w && e < 0.75) put(x - Math.sin(a) * 0.8, y + Math.cos(a) * 0.8, 0, l * 0.86, h); x += Math.cos(a) * 0.8; y += Math.sin(a) * 0.8; }
      }
    }
    for (let t = 0; t < 4600; t++) {   // the litter: long dry leaves, each with its shade beside it, and twigs
      const cx = R() * S, cy = R() * S, f = TAU * R(), c = Math.cos(f), s = Math.sin(f), twig = R() < 0.03, a = m * (twig ? 0.2 + 0.3 * R() : 0.055 + 0.065 * R()), w = twig ? 0.6 : a * (0.17 + 0.1 * R()), l = 105 + 135 * R(), h = 40 + 215 * R();
      for (let k = 0; k < 2; k++) for (let u = -a; u <= a; u += 0.7) { const e = w * (1 - (u / a) * (u / a)); for (let v = -e; v <= e; v += 0.7) put(cx + u * c - v * s + (k ? 0 : 1.3), cy + u * s + v * c + (k ? 0 : 0.9), 2, k ? l * (v > 0 ? 1 : 0.84) : 42, k ? h : 60); }
    }
    for (const o of [0, 2]) { let n = 0; for (let k = o; k < d.length; k += 4) n += d[k]; n = 115 * S * S / n; for (let k = o; k < d.length; k += 4) d[k] = q8(d[k] * n); }   // (both means 0.45)
    return d;
  }
  // a mango's crown from outside (4 m, repeats, drawn by numbers as well): its long leaves stand in whorls at the shoots' ends, fanned out from the middle,
  // the younger short ones on top, three storeys with the dark between them: r how light, g how yellow each whorl is
  function btCrownPix(S) {
    const d = new Uint8Array(S * S * 4), R = rng(4177), m = S / 4, at = (x, y) => ((Math.floor(y) & S - 1) * S + (Math.floor(x) & S - 1)) * 4;   // (m pixels a metre)
    for (let k = 0; k < S * S * 4; k += 4) { d[k] = 30 + 22 * R(); d[k + 1] = 70; }
    for (let l = 0; l < 3; l++) for (let t = 0; t < 84; t++) {   // three storeys of shoots, the deep ones in the dark
      const cx = R() * S, cy = R() * S, r = m * (0.2 + 0.12 * R()), v = [0.46, 0.74, 1][l] * (0.84 + 0.32 * R()), h = 255 * R(), n = 9 + Math.floor(R() * 5), f0 = R() * TAU;
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const e = Math.hypot(x, y) / r; if (e < 1) d[at(cx + x + 1, cy + y + 1.5)] *= 0.5 + 0.5 * sstep(0.35, 1, e); }   // (the whorl's shade on those beneath)
      for (let i = 0; i < n + 4; i++) {
        const top = i >= n, f = f0 + TAU * (top ? (i - n) / 4 + 0.1 : i / n) + (R() - 0.5) * 0.5, c = Math.cos(f), s = Math.sin(f), len = r * (top ? 0.5 : 0.8 + 0.4 * R()), w = Math.max(0.7, len * (top ? 0.17 : 0.125)), b = v * (top ? 1.16 : 0.74 + 0.4 * R()), hh = h + (R() - 0.5) * 70 + (top ? 40 : 0);
        for (let u = 0; u < len; u += 0.5) { const q = u / len, e = w * Math.sin(Math.PI * Math.pow(q, 0.75)) + 0.25; for (let z = -e; z <= e; z += 0.5) { const k = at(cx + u * c - z * s, cy + u * s + z * c); d[k] = Math.min(255, 168 * b * (z > 0 ? 1 : 0.8) * (0.62 + 0.46 * sstep(0, 0.5, q)) * (Math.abs(z) < 0.3 ? 1.12 : 1)); d[k + 1] = Math.min(255, Math.max(0, hh)); } }
      }
    }
    let n = 0; for (let k = 0; k < d.length; k += 4) n += d[k]; n = 115 * S * S / n; for (let k = 0; k < d.length; k += 4) { d[k] = Math.min(255, d[k] * n); d[k + 3] = 255; } return d;   // (the mean 0.45)
  }
  // a tussock of the tall grass from the side (four of them, 1 m each, drawn by numbers as well): long blades out of one root, arching over, dark at the
  // foot and dry towards the tips; in the second the cogon's pale plumes, the third mostly dry
  function btTuftPix(S) {
    const d = new Uint8Array(S * S * 4), R = rng(5219), h = S / 2, q8 = (v) => v < 0 ? 0 : v > 255 ? 255 : v;
    for (let k = 0; k < d.length; k += 4) { d[k] = 150; d[k + 1] = 155; d[k + 2] = 122; }   // (under the blades' edges no dark rim)
    for (let c = 0; c < 4; c++) for (let b = 0; b < 54; b++) {
      const f = (R() - 0.5) * 2, len = h * (0.55 + 0.5 * R()), dry = R() < [0.22, 0.4, 0.75, 0.3][c], lt = 0.66 + 0.42 * R(), pl = c === 1 && R() < 0.24, bend = (pl ? 0.3 : 0.9) * (f * 0.9 + (R() - 0.5) * 0.9);
      let x = h / 2 + f * h * 0.17, y = 0, a = f * 0.5 + (R() - 0.5) * 0.2;
      for (let q = 0; q < len; q += 0.5) {
        const e = q / len, pu = pl && e > 0.72, w = pu ? 2.6 : 1.5 - 0.8 * e, l = 255 * lt * (0.4 + 0.66 * sstep(0, 0.55, e)), C = pu ? [1, 0.96, 0.95] : dry ? [1, 0.9, 0.78] : [lerp(0.7, 0.95, e * e), lerp(0.84, 0.93, e * e), lerp(0.62, 0.78, e * e)];
        for (let u = -w; u <= w; u += 0.5) { const X = Math.floor(x + u), Y = Math.floor(y); if (X < 2 || X > h - 3 || Y < 0 || Y > h - 4) continue; const k = (((c >> 1) * h + Y) * S + (c & 1) * h + X) * 4; for (let j = 0; j < 3; j++) d[k + j] = q8(l * C[j]); d[k + 3] = 255; }
        x += Math.sin(a) * 0.5; y += Math.cos(a) * 0.5; a += bend / len * (0.4 + 1.2 * e);
      }
    }
    return d;
  }
  function btPixTex(f, S) {
    const t = new THREE.DataTexture(f(S), S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  const btFieldTex = () => btPixTex(btFieldPix, API.LOD && API.LOD.tier === 0 ? 256 : 512);
  // what stands where (3 m a cell, by the world's place; the ground's tiles and the mown verge share one material): r the grass nobody mows, from the
  // barrier's service strip on; g the floor of the woods (the canopy map of def.sk.ch). Villages, stands and the pits' side stay trodden and short
  const BT_M = { value: null }, BT_MO = { value: null }, BT_F = { value: null }, BT_K = { value: null }, BT_T = { value: null }, BT_MC = 3, BT_ME = 96;
  function btMaskTex() {
    const T = API.T, c = (T.def.sk || {}).ch, N = T.N, bb = [1e9, 1e9, -1e9, -1e9], r = Math.ceil(66 / BT_MC), ps = T.def.pit ? (T.def.pit[0] < 0 ? -1 : 1) : 0;
    for (let i = 0; i < N; i++) { bb[0] = Math.min(bb[0], T.px[i]); bb[1] = Math.min(bb[1], T.pz[i]); bb[2] = Math.max(bb[2], T.px[i]); bb[3] = Math.max(bb[3], T.pz[i]); }
    const x0 = bb[0] - BT_ME, z0 = bb[1] - BT_ME, W = Math.ceil((bb[2] - bb[0] + 2 * BT_ME) / BT_MC), H = Math.ceil((bb[3] - bb[1] + 2 * BT_ME) / BT_MC);
    const d = new Uint8Array(W * H * 4), at = new Int16Array(W * H).fill(-1), dq = new Float32Array(W * H).fill(1e9);
    for (let i = 0; i < N; i += 2) {   // (each cell's nearest station)
      const a = Math.floor((T.px[i] - x0) / BT_MC), b = Math.floor((T.pz[i] - z0) / BT_MC);
      for (let q = Math.max(0, b - r); q <= Math.min(H - 1, b + r); q++) for (let p = Math.max(0, a - r); p <= Math.min(W - 1, a + r); p++) { const x = x0 + (p + 0.5) * BT_MC - T.px[i], z = z0 + (q + 0.5) * BT_MC - T.pz[i], e = x * x + z * z, k = q * W + p; if (e < dq[k]) { dq[k] = e; at[k] = i; } }
    }
    const cc = (i, j) => btCanopy(c.x0 + (i + 0.5) * c.cell, c.z0 + (j + 0.5) * c.cell), can = (x, z) => { if (!c) return 0; const u = (x - c.x0) / c.cell - 0.5, v = (z - c.z0) / c.cell - 0.5, i = Math.floor(u), j = Math.floor(v); return lerp(lerp(cc(i, j), cc(i + 1, j), u - i), lerp(cc(i, j + 1), cc(i + 1, j + 1), u - i), v - j); };
    for (let q = 0; q < H; q++) for (let p = 0; p < W; p++) {
      const k = q * W + p, i = at[k], x = x0 + (p + 0.5) * BT_MC, z = z0 + (q + 0.5) * BT_MC; let dd = 99, short = 0;
      if (!p || !q || p === W - 1 || q === H - 1) { d[k * 4] = 255; continue; }
      if (i >= 0) {
        const l = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], s = i * T.ds, e = s - T.startS; dd = Math.sqrt(dq[k]) - (l > 0 ? T.br[i] : T.bl[i]);
        if (l * ps > 0 && (T.pitLead(s) >= 0 || T.pitAt(s))) short = 1;
        else if (T.def.stands.some(([a, b, sd, rows]) => l * sd > 0 && dd < rows * 0.95 + 7 && (((e - a + 4) % T.len) + T.len) % T.len <= b - a + 8)) short = 1;
      }
      const g = sstep(1.5, 5, can(x, z)) * sstep(1, 4, dd); d[k * 4 + 1] = Math.round(255 * g);
      d[k * 4] = Math.round(255 * sstep(0.3, 2.6, dd) * (1 - 0.9 * sstep(0.15, 0.6, nrLCf(x, z, 3))) * (1 - 0.9 * short) * (1 - g));
    }
    const t = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; BT_MO.value = new THREE.Vector4(x0, z0, 1 / (W * BT_MC), 1 / (H * BT_MC)); return t;
  }
  // the rain in these looks: 0 dry .. 1 wet, read off the road's own colour, which Render darkens by up to 0.36 in the wet (userData.dry: its dry one)
  const btWetOf = (a) => ({ get value() { const d = a && a.userData.dry; return d && d.g > 0 ? clamp((1 - a.color.g / d.g) / 0.36, 0, 1) : 0; } });
  let btRoadM = null;   // (the road's material while the looks are given out: btMaterials, which empties it again)
  // the wet road's shine seen low along the ground (the big screen's camera by the track) went white as snow, the lane's lines lost in it: the brightest of it held
  // back, a pale grey as the sky's light on a wet road, before the fog (after js/render-cesta.js's film of water, which stands before the same line)
  function btMokra(m) {
    if (!m || m.userData.btMokra) return; m.userData.btMokra = true; const b = m.onBeforeCompile, k = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) { b.call(this, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', '#include <envmap_fragment>\n{ float btL = dot(outgoingLight, vec3(0.3, 0.59, 0.11)); if (btL > 0.34) outgoingLight *= mix(1.0, (0.34 + (btL - 0.34) / (1.0 + 2.6 * (btL - 0.34))) / btL, uBtR); }'); };
    m.customProgramCacheKey = function () { return k.call(this) + '|btMokra'; };
  }
  function btLook(m, key, v, p, f, u, z) {   // its own lines in a Lambert material's shader: v the varyings, p what the vertices send, f on the colour, u more for the colour's head, z the last word on the whole
    if (!m || m.userData.btLook) return; m.userData.btLook = true; const W = m.userData.btWet = btWetOf(btRoadM);
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uBtN = BT_N; sh.uniforms.uBtR = m.userData.btWet || W;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + v).replace('#include <project_vertex>', '#include <project_vertex>\nvBtW = (modelMatrix * vec4(transformed, 1.0)).xyz; vBtD = -mvPosition.z;\n' + p);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uBtN; uniform float uBtR;\n' + (u || '') + v + '\nfloat btH(float n) { return fract(sin(n * 12.9898) * 43758.547); }').replace('#include <color_fragment>', '#include <color_fragment>\n{\n' + f + '\n}'); if (z) z(sh);
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true;
  }
  const BT_VW = 'varying vec3 vBtW; varying float vBtD;';
  // the asphalt: laid in sections of 40-130 m, some older and paler and some newer and darker, a dark joint across the road where they meet and, in
  // about a third of them, one along it where the paver's two lanes met, each at its own place; stains; nets of cracks in the older ones; pale stones close by; the red earth's dust along both edges (road: its uv is in
  // units of 8 m from the left edge)
  const btAsphalt = (m, road, low = !!(API.LOD && API.LOD.tier === 0)) => { btCesta(m, road, low); btMokra(m); };
  const btCesta = (m, road, low) => btLook(m, 'btAsphalt' + (road ? 'R' : '') + (low ? 'L' : ''), BT_VW + ' varying vec2 vBtU;', 'vBtU = uv * 8.0;', `
      vec4 a = texture2D(uBtN, vBtW.xz * 0.017), b = texture2D(uBtN, vBtW.xz * 0.093), c = texture2D(uBtN, vBtW.xz * 0.61);
      float near = 1.0 - smoothstep(25.0, 90.0, vBtD), close = 1.0 - smoothstep(8.0, 32.0, vBtD), old = a.g;
      vec3 k = vec3(1.0);
      ${road ? `float t = vBtU.y / 86.0, q = floor(t), g = q + 0.6 * btH(q); q -= step(t, g); float age = btH(q + 71.0), e1 = q + 0.6 * btH(q), e2 = q + 1.0 + 0.6 * btH(q + 1.0);
      float jm = step(0.66, btH(q + 37.0)), jx = 4.2 + 3.6 * btH(q + 53.0), side = step(6.0, vBtU.x), lane = age + 0.16 * (btH(q * 2.0 + step(jx, vBtU.x) + 13.0) - 0.5) * jm; old = age;
      k *= (0.86 + 0.42 * lane) * mix(vec3(1.05, 1.0, 0.93), vec3(1.01, 1.0, 0.98), age);
      float wob = (b.g - 0.5) * 0.12, seam = min(min(t - e1, e2 - t) * 86.0 + wob * 0.5, mix(9.0, abs(vBtU.x - jx + wob) + 0.02, jm));
      k *= 1.0 - 0.42 * (1.0 - smoothstep(0.03, 0.09, seam)) * near;` : ''}
      k *= 1.0 + (a.r - 0.5) * 0.12 + (b.r - 0.5) * 0.1;
      k *= 1.0 - 0.13 * smoothstep(0.55, 0.95, b.g * 0.6 + a.b * 0.4) * (0.5 + 0.5 * near);
      float net = smoothstep(0.42, 0.62, a.g * 0.6 + old * 0.4) * smoothstep(0.35, 0.6, b.r);
      k *= 1.0 - 0.5 * net * (1.0 - smoothstep(0.05, 0.2, texture2D(uBtN, vBtW.xz * 0.14).b)) * near;
      k *= 1.0 + (c.a - 0.5) * 0.24 * close + (c.g - 0.5) * 0.14 * near;
      ${road ? `float ed = min(vBtU.x, 12.0 - vBtU.x), du = (1.0 - smoothstep(0.2, 0.7 + 4.2 * b.r * a.r + 0.8 * c.r, ed)) * (0.6 + 0.4 * b.g);
      du *= mix(0.22, 1.0, smoothstep(0.34, 0.66, texture2D(uBtN, vec2(vBtU.y * 0.0043, 0.13 + 0.5 * side)).r));   // (long stretches swept clean, others under it)
      k = mix(k, vec3(1.4, 1.08, 0.8) * (0.9 + 0.2 * c.g), clamp(du * 0.85, 0.0, 0.85));` : ''}
      // (the rain: the old coarse places hold the water and go nearly black, a thin film on the smooth ones takes the grey of the sky; on NIZKA, whose wet road has no shine to soften them, both fainter)
      float wp = a.r * 0.4 + b.r * 0.5 + c.r * 0.1, film = smoothstep(0.5, 0.74, wp) * uBtR;
      k *= mix(1.0, ${low ? '0.93 + 0.11' : '0.82 + 0.3'} * smoothstep(0.34, 0.6, wp), uBtR); diffuseColor.rgb *= k;
      diffuseColor.rgb = mix(diffuseColor.rgb, dot(diffuseColor.rgb, vec3(0.33)) * vec3(1.14, 1.19, 1.23), film * ${low ? '0.25' : '0.6'});`);
  // the grass and the earth: tufts and bare soil a hand to a metre across, the dry straw, crumbs of earth close by (in place of World's grassLook, which
  // leaves a marked material alone; its loud green toned down as there)
  // and, beyond the barrier's service strip, grass nobody mows: tussocks leaning with the wind, green and dry in drifts; under the closed trees no lawn
  // but earth, fallen leaves in drifts and weeds (BT_M says where, BT_F is their picture)
  const btGround = (m) => {
    m.userData.grassLook = true; const avg = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22]; btLook(m, 'btGroundN', BT_VW, '', `
      vec4 a = texture2D(uBtN, vBtW.xz * 0.0091), b = texture2D(uBtN, vBtW.xz * 0.047 + a.gb * 0.2), c = texture2D(uBtN, vBtW.xz * 0.31), F = texture2D(uBtF, vBtW.xz * 0.125 + (b.rg - 0.5) * 0.1), M = texture2D(uBtM, (vBtW.xz - uBtO.xy) * uBtO.zw);
      float near = 1.0 - smoothstep(60.0, 150.0, vBtD), close = 1.0 - smoothstep(12.0, 45.0, vBtD), rag = (c.g - 0.5) * 0.35 + (b.g - 0.5) * 0.3;
      float wood = smoothstep(0.34, 0.6, M.g + rag), wild = smoothstep(0.3, 0.62, M.r + rag) * (1.0 - wood);
      vec3 g = diffuseColor.rgb; float gg = clamp((g.g - max(g.r, g.b)) * 8.0 + 0.25, 0.0, 1.0);
      g *= 0.88 + 0.24 * (a.r * 0.55 + b.r * 0.45);
      float L = dot(g, vec3(0.3, 0.59, 0.11));
      float straw = smoothstep(0.52, 0.78, a.g * 0.45 + b.g * 0.55) * gg; g = mix(g, L * vec3(1.32, 1.08, 0.62), straw * 0.6);
      float tuft = smoothstep(0.5, 0.75, c.r * 0.6 + c.g * 0.4) * gg * near; g *= 1.0 - 0.3 * tuft;
      float dk = smoothstep(0.3, 0.16, L) * near;   // (in a tree's shade: fallen leaves in drifts, brown and straw)
      g = mix(g, L * mix(vec3(1.3, 0.95, 0.62), vec3(1.9, 1.4, 0.85), F.a) * (0.3 + 1.55 * F.b), dk * smoothstep(0.44, 0.62, c.g * 0.55 + b.g * 0.45) * 0.62);
      float bare = smoothstep(0.53, 0.76, b.r * 0.46 + a.r * 0.44 + c.r * 0.1 + rag * 0.16) * (0.55 + 0.45 * near) * (1.0 - 0.85 * max(wild, wood)); g = mix(g, L * vec3(1.36, 1.0, 0.74) * (0.84 + 0.22 * c.g), bare * 0.8);
      // (tussocks of cogon in drifts: each 0.6-1.5 m, dark between them, its lit side paler, the seeded tips straw)
      vec4 h = texture2D(uBtN, vBtW.xz * 0.085 + (c.rg - 0.5) * 0.09); float cog = smoothstep(0.42, 0.62, a.b * 0.25 + b.r * 0.4 + a.g * 0.35) * gg * (1.0 - bare);
      g *= mix(1.0, 0.7 + 0.46 * smoothstep(0.02, 0.6, h.b), cog * near); g = mix(g, L * vec3(1.42, 1.3, 0.8), cog * smoothstep(0.62, 0.95, h.b + (c.g - 0.5) * 0.5) * 0.4 * near);
      g *= 1.0 + ((c.g - 0.5) * 0.3 + (c.a - 0.5) * 0.24 * close) * near;
      vec3 bs = diffuse * vColor.rgb * uBtV; float Lb = dot(bs, vec3(0.3, 0.59, 0.11)) * (0.84 + 0.32 * b.r); bs = mix(bs, Lb * vec3(0.98, 1.06, 0.62), 0.75);
      float dry = smoothstep(0.34, 0.7, a.g * 0.42 + b.g * 0.34 + F.g * 0.24), weed = smoothstep(0.56, 0.68, b.r * 0.55 + c.g * 0.45);
      g = mix(g, bs * mix(vec3(0.95, 0.99, 0.9), vec3(1.34, 1.1, 1.24), dry) * mix(1.0, 0.34 + 1.47 * F.r, near), wild);
      vec3 fl = Lb * mix(vec3(1.2, 0.93, 0.68) * (0.8 + 0.4 * c.g), mix(vec3(1.5, 1.02, 0.62), vec3(1.42, 1.26, 0.96), F.a) * (0.25 + 1.65 * F.b), 0.3 + 0.7 * smoothstep(0.42, 0.62, b.g * 0.6 + c.r * 0.4));
      g = mix(g, mix(fl, Lb * vec3(0.82, 1.0, 0.52) * (0.3 + 1.55 * F.r), weed * 0.85), wood);
      // (the rain: the straw darkens and greens, the bare earth goes deep brown)
      float LR = dot(g, vec3(0.3, 0.59, 0.11)); g = mix(g, mix(g * vec3(0.8, 0.86, 0.74), LR * vec3(1.02, 0.7, 0.48), max(bare, wood * (1.0 - weed)) * 0.7), uBtR);
      diffuseColor.rgb = g;`);
    const f = m.onBeforeCompile, V = { value: new THREE.Vector3(...avg) };
    m.onBeforeCompile = function (sh, r) { f.call(this, sh, r); Object.assign(sh.uniforms, { uBtM: BT_M, uBtO: BT_MO, uBtF: BT_F, uBtV: V }); sh.fragmentShader = 'uniform sampler2D uBtM, uBtF; uniform vec4 uBtO; uniform vec3 uBtV;\n' + sh.fragmentShader; };
  };
  // the run-offs' earth: where bare earth and dry grass meet no soft smear but tufts and crumbs, ragged at a hand's breadth; the grass in tufts with their
  // shade and dry tips, the earth in clods and pale stones, washed into runnels; its thinning edge (the vertices' alpha) breaks up the same way
  const btEarth = (m) => btLook(m, 'btEarth', BT_VW, '', `
      vec4 a = texture2D(uBtN, vBtW.xz * 0.019), b = texture2D(uBtN, vBtW.xz * 0.083 + (a.rg - 0.5) * 0.2), c = texture2D(uBtN, vBtW.xz * 0.29), d = texture2D(uBtN, vBtW.xz * 0.97 + 0.3), e = texture2D(uBtN, mat2(0.8, 0.6, -0.6, 0.8) * vBtW.xz * 1.31 + (c.rg - 0.5) * 0.5);   // (turned and bent: the noise's own grid does not show)
      float near = 1.0 - smoothstep(50.0, 140.0, vBtD), close = 1.0 - smoothstep(14.0, 48.0, vBtD);
      vec3 g = diffuseColor.rgb; float L = dot(g, vec3(0.3, 0.59, 0.11)), rag = (b.g - 0.5) * 0.12 + (c.g - 0.5) * 0.2 + (d.g - 0.5) * 0.12 * near;
      float red = (g.r - g.g) / max(g.r, 0.01), earth = smoothstep(0.17, 0.25, red + rag), olive = smoothstep(0.08, -0.04, red + rag * 0.5);
      float tuft = smoothstep(0.34, 0.74, e.g * 0.45 + d.r * 0.25 + c.r * 0.3), stalk = smoothstep(0.52, 0.78, e.g * 0.7 + c.g * 0.3);
      vec3 gr = L * mix(vec3(1.2, 1.0, 0.62), vec3(0.94, 1.06, 0.56), olive) * (1.08 - 0.3 * tuft * near) * (1.0 + 0.24 * stalk * near);
      float clod = smoothstep(0.05, 0.4, d.b), stone = smoothstep(0.7, 0.8, d.g) * smoothstep(0.45, 0.6, b.r), run = smoothstep(0.16, 0.0, abs(b.r - 0.5)) * smoothstep(0.4, 0.7, a.g);
      vec3 so = L * mix(vec3(1.36, 0.92, 0.62), vec3(1.26, 0.97, 0.72), smoothstep(0.35, 0.7, a.r)) * (0.84 + 0.3 * b.g) * mix(1.0, 0.82 + 0.24 * clod, close) * (1.0 - 0.09 * run);
      so = mix(so, L * vec3(1.5, 1.34, 1.08), stone * 0.6 * near);
      g = mix(gr, so, earth);
      g = mix(g, diffuseColor.rgb * (0.84 + 0.3 * b.g), smoothstep(0.34, 0.2, (diffuseColor.r - diffuseColor.b) / max(diffuseColor.r, 0.01)));   // (the paved corner stays grey)
      g *= 1.0 + (d.a - 0.5) * 0.16 * close;
      diffuseColor.rgb = mix(diffuseColor.rgb, g, 0.45 + 0.45 * near);
      // (the rain: the clay deep brown, brown water standing in its hollows, a little of the grey sky in it; the grass between darker and greener)
      float pud = smoothstep(0.6, 0.72, a.r * 0.42 + b.r * 0.48 + c.r * 0.13) * earth * uBtR, mud = smoothstep(0.5, 0.57, a.r * 0.4 + b.r * 0.45 + c.r * 0.13) * earth;
      diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.76, 0.86, 0.7), vec3(0.8, 0.72, 0.64) * (1.0 - 0.2 * mud), earth), uBtR);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.33, 0.27, 0.21) * (0.94 + 0.12 * c.g), pud * 0.72);
      float n = 0.16 + 0.68 * clamp(0.5 + (c.g - 0.5) * 0.9 + (b.r - 0.5) * 0.7 + (d.g - 0.5) * 0.5, 0.0, 1.0);
      diffuseColor.a = mix(diffuseColor.a, smoothstep(n - 0.15, n + 0.15, diffuseColor.a), near);`);
  // the ruts in it: pressed deep in one place, gone in the next
  const btRut = (m) => btLook(m, 'btRut', BT_VW, '', `
      vec4 b = texture2D(uBtN, vBtW.xz * 0.061 + 0.2), c = texture2D(uBtN, vBtW.xz * 0.43);
      diffuseColor.a *= smoothstep(0.24, 0.62, b.r * 0.62 + c.g * 0.38) * (0.75 + 0.5 * c.r);`);
  // the service roads and the dirt tracks: their worn edge broken by the grass, the red dust lying on them in thin veils
  // (dirt: the dirt tracks and the pale yard behind the pits have no dry and wet colour of their own as the asphalt has: darkened here in the rain)
  const btWay = (m, dirt) => btLook(m, dirt ? 'btWayDirt' : 'btWay', BT_VW, '', `
      vec4 a = texture2D(uBtN, vBtW.xz * 0.023), b = texture2D(uBtN, vBtW.xz * 0.11), c = texture2D(uBtN, vBtW.xz * 0.53);
      float near = 1.0 - smoothstep(60.0, 160.0, vBtD), n = 0.14 + 0.72 * clamp(0.5 + (b.g - 0.5) * 0.9 + (c.g - 0.5) * 0.8, 0.0, 1.0), al = diffuseColor.a;
      vec3 g = diffuseColor.rgb; float L = dot(g, vec3(0.3, 0.59, 0.11));
      g *= (0.84 + 0.3 * a.r) * (1.0 + (c.r - 0.5) * 0.3 * near); g = mix(g, L * vec3(1.22, 1.0, 0.82), 0.5 * smoothstep(0.42, 0.85, b.r * 0.45 + a.g * 0.35 + c.g * 0.2 + (1.0 - al) * 0.35));
      // (the edge: no torn paper but a hand's breadth of trodden earth and crumbs, thinning out into the grass; wet: brown water and mud, not black)
      float w = 0.24 + 0.1 * a.g, sh = 1.0 - smoothstep(n - 0.05, n + 0.34, al); vec3 so = vec3(0.34, 0.25, 0.165) * (0.8 + 0.4 * c.g);
      g = mix(g, so * mix(1.0, 0.66, uBtR), sh * 0.85 * near); g = mix(g, g * vec3(1.3, 1.17, 1.04) + vec3(0.03, 0.024, 0.016), uBtR * (0.5 + 0.5 * b.r));${dirt ? '\n      g *= mix(vec3(1.0), vec3(0.6, 0.585, 0.56) * (0.9 + 0.2 * a.g), uBtR);' : ''}
      diffuseColor = vec4(g, mix(al, smoothstep(n - w, n + w, al), near));`);
  // the standing tussocks: both sides of a picture lit as the ground they stand on, its dark foot kept (as the crowns': the shared lift by the whole's tone), greener in the rain and with less between light and dark: under a grey sky they stood there like holes
  const btTon = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('float svL = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) + 0.002', 'float svL = ( btT > 0.0 ? btT : dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) ) + 0.002'); };
  const btTuftMat = () => { const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: BT_T.value, alphaTest: 0.4, side: THREE.DoubleSide }); m.color.setScalar(1.05);
    btLook(m, 'btTuft', BT_VW, '', `
      btT = dot(diffuse * vColor.rgb, vec3(0.299, 0.587, 0.114)) * 0.62; diffuseColor.rgb = mix(diffuseColor.rgb, mix(diffuseColor.rgb, diffuse * vColor.rgb * 0.66, 0.35) * vec3(0.84, 0.93, 0.81), uBtR);`, 'float btT = -1.0;', (sh) => { btTon(sh); sh.fragmentShader = sh.fragmentShader.replace(/\( gl_FrontFacing \) \? (\w+) : \w+/g, '$1'); }); return m; };
  // the walls, the rails, the houses: the rains' dark streaks down what stands upright, the red dust on it, patches on what lies flat
  // (a picture read inside an if has no sure steps to the neighbouring points, so its level of detail may come out wrong: all five reads stand before
  // it, the side's and the top's each with its own place. One place chosen for both jumps where the rounded normal turns and draws a dashed line along
  // the top edge; steps handed over by textureGrad looked right but cost a fifth of the frame)
  // the sheet roofs: ribbed steel in sheets a metre wide, each its own shade, from the ridge to the eaves; rust from the laps, the screws and the ends down the ribs
  // (a roof's faces carry normals twice as long, btStrehe: three.js makes them one long again for the light, here the length tells them from a wall's top)
  const BT_PLOC = (xz) => `bool btRoof = length(vBtN) > 1.5; vec2 rd = normalize(vBtN.xz + vec2(1e-5, 0.0)), rp = vec2(dot(${xz}, vec2(-rd.y, rd.x)), dot(${xz}, rd));
        vec4 r1 = texture2D(uBtN, rp * vec2(0.31, 0.047)), r2 = texture2D(uBtN, rp * vec2(1.3, 0.11) + 0.37);`;
  const BT_PLOCF = (c, d) => `float rq = rp.x / 1.02, rh = fract(sin(floor(rq) * 12.9898 + 2.7) * 43758.547), rs = min(fract(rq), 1.0 - fract(rq)), rl = fract(rp.y / 2.9 + rh * 0.13), rz = 1.0 - smoothstep(22.0, 60.0, ${d}), rm = 1.0 - smoothstep(60.0, 170.0, ${d});
        ${c} *= (0.84 + 0.24 * rh) * (1.0 + 0.2 * sin(rp.x * 30.8) * rz) * (1.0 - 0.34 * (1.0 - smoothstep(0.01, 0.05, rs)) * rm) * (1.0 - 0.3 * (1.0 - smoothstep(0.004, 0.022, min(rl, 1.0 - rl))) * rm);
        float ru = smoothstep(0.5, 0.8, r1.r * 0.62 + r2.g * 0.38 + 0.1 * (rh - 0.5) + 0.1 * (1.0 - smoothstep(0.0, 0.14, rs)) + 0.12 * (1.0 - smoothstep(0.0, 0.3, rl)));
        ${c} = mix(${c}, mix(vec3(0.43, 0.25, 0.15), vec3(0.58, 0.37, 0.23), r2.r), ru * 0.8);`;
  // which faces are roofs: big flat or gently sloping ones over two metres above the ground (the walls' tops and the rails are narrow or low); a flat one leans a little
  // across its longer side, the way its sheets lie. The thatched ones (straw yellow) stay
  function btStrehe(g, tall, cloth) {   // (cloth: the texture's rows [from, to] of striped cloth, the food stalls' awnings: left as they are)
    const U = cloth && g.attributes.uv, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, I = g.index, n = (I || P).count, e = [0, 0, 0]; let k = 0; if (!N || !C || N.array.constructor !== Float32Array) return 0;
    for (let t = 0; t < n; t += 3) {
      const a = [0, 1, 2].map((q) => (I ? I.array[t + q] : t + q)); if (N.getY(a[0]) < 0.8 || N.getY(a[0]) > 1.01 || N.getY(a[1]) < 0.8 || N.getY(a[2]) < 0.8 || U && a.every((q) => U.getY(q) > cloth[0] && U.getY(q) < cloth[1])) continue;
      const V = a.map((q) => [P.getX(q), P.getY(q), P.getZ(q)]), ar = Math.abs((V[1][0] - V[0][0]) * (V[2][2] - V[0][2]) - (V[2][0] - V[0][0]) * (V[1][2] - V[0][2])) / 2; if (ar < 1.2) continue;
      let sh = 1e9, lo = 0; for (let q = 0; q < 3; q++) { const A = V[q], B = V[(q + 1) % 3], l = Math.hypot(B[0] - A[0], B[2] - A[2]); lo = Math.max(lo, l); if (l < sh) { sh = l; e[0] = (B[0] - A[0]) / l; e[2] = (B[2] - A[2]) / l; } } if (sh < 0.9 && lo > 6 * sh || sh < 0.6) continue;
      if (Math.min(V[0][1], V[1][1], V[2][1]) - nrGround(V[0][0], V[0][2]) < tall) continue; const c = [C.getX(a[0]), C.getY(a[0]), C.getZ(a[0])]; if (c[2] < 0.62 * c[0] && c[1] > 0.75 * c[0]) continue;
      const f = e[0] + e[2] * 0.37 < 0 ? -0.05 : 0.05; for (const q of a) { let x = N.getX(q), y = N.getY(q), z = N.getZ(q); if (Math.hypot(x, z) < 0.03) { x = e[0] * f; z = e[2] * f; } const l = 2 / Math.hypot(x, y, z); N.setXYZ(q, x * l, y * l, z * l); } k++;
    }
    if (k) N.needsUpdate = true; return k;
  }
  // the stalls' and huts' flat dark lids (a box of thirty corners, its top first): sheets sloping to the back, zinc, rust brown or faded green
  function btLope(g) {
    const P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, n = P.count, dk = (i) => Math.abs(C.getX(i) - 0.16) < 0.012 && Math.abs(C.getY(i) - 0.18) < 0.012 && Math.abs(C.getZ(i) - 0.21) < 0.012, COL = [[0.6, 0.6, 0.58], [0.5, 0.33, 0.25], [0.58, 0.58, 0.55], [0.36, 0.47, 0.4]]; let k = 0; if (g.index && g.index.array.some((v, i) => v !== i)) return 0;
    for (let i = 0; i + 30 <= n; i++) {
      if (!dk(i) || N.getY(i) < 0.99) continue; const y = P.getY(i); let ok = true; for (let q = 0; q < 30 && ok; q++) ok = dk(i + q) && (q < 6 ? N.getY(i + q) > 0.99 && Math.abs(P.getY(i + q) - y) < 0.01 : Math.abs(N.getY(i + q)) < 0.01); if (!ok) continue;
      const at = (q) => [P.getX(i + q), P.getZ(i + q)], E = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => { const A = at(a), B = at(b), l = Math.hypot(B[0] - A[0], B[1] - A[1]); return [l, (B[0] - A[0]) / l, (B[1] - A[1]) / l]; }).sort((a, b) => a[0] - b[0]), [w, dx, dz] = E[0]; if (w < 1.3 || E[1][0] > 5) { i += 29; continue; }
      let lo = 1e9; for (let q = 0; q < 6; q++) lo = Math.min(lo, P.getX(i + q) * dx + P.getZ(i + q) * dz); const r = 0.16 * w, L = 1 / Math.hypot(1, 0.16), c = COL[k % 4];
      for (let q = 0; q < 30; q++) { const j = i + q, t = (P.getX(j) * dx + P.getZ(j) * dz - lo) / w; if (Math.abs(P.getY(j) - y) < 0.01) P.setY(j, y + r * t); if (q < 6) N.setXYZ(j, -0.16 * dx * L * 2, L * 2, -0.16 * dz * L * 2); C.setXYZ(j, c[0], c[1], c[2]); }
      k++; i += 29;
    }
    if (k) { P.needsUpdate = N.needsUpdate = C.needsUpdate = true; g.computeBoundingSphere(); if (g.boundingBox) g.computeBoundingBox(); } return k;
  }
  const btWall = (m) => btLook(m, 'btWall', BT_VW + ' varying vec3 vBtN;', 'vBtN = mat3(modelMatrix) * normal;', `
      vec3 n = abs(normalize(vBtN)); float near = 1.0 - smoothstep(40.0, 130.0, vBtD), s = n.x > n.z ? vBtW.z : vBtW.x;
      vec4 a = texture2D(uBtN, vec2(s * 0.043, vBtW.y * 0.021)), b = texture2D(uBtN, vec2(s * 0.37, vBtW.y * 0.031 + 0.3)), c = texture2D(uBtN, vec2(s, vBtW.y) * 0.29),
        ta = texture2D(uBtN, vBtW.xz * 0.06), tc = texture2D(uBtN, vBtW.xz * 0.37); ${BT_PLOC('vBtW.xz')}
      if (btRoof) { ${BT_PLOCF('diffuseColor.rgb', 'vBtD')} } else if (n.y < 0.5) {
        float run = smoothstep(0.5, 0.82, b.r * 0.65 + a.g * 0.35), dirt = smoothstep(0.45, 0.8, a.r * 0.6 + c.g * 0.4);
        diffuseColor.rgb *= mix(vec3(1.05), vec3(0.66, 0.6, 0.52), run * 0.5 * near) * mix(vec3(1.0), vec3(0.98, 0.8, 0.64), dirt * 0.65) * (1.0 + (c.g - 0.5) * 0.2 * near);
      } else {
        diffuseColor.rgb *= (0.86 + 0.26 * ta.r) * mix(vec3(1.0), vec3(0.9, 0.76, 0.62), smoothstep(0.55, 0.8, ta.g * 0.6 + tc.r * 0.4) * 0.6) * (1.0 + (tc.g - 0.5) * 0.16 * near);
      }
      diffuseColor.rgb *= mix(vec3(1.0), vec3(0.88, 0.8, 0.76), uBtR);   // (wet plaster: darker and warmer; under the grey sky it came out mint green)`);
  // the leaves (not the bark: only what is green): clumps with dark gaps between them, 0.3-1.5 m across, and the paler tips of the leaves close by, on
  // the crowns' plain round shapes (their shape is the user's choice and stays); by the place in the world, so no two crowns alike
  // The bushes (under 3.9 m: the instance's height; every kind's shape is 1 m high): not a ball's smooth outline but leaves and gaps, cut out of its rim
  const btLeaf = (m, low = !!(API.LOD && API.LOD.tier === 0)) => { m.userData.noVz = true; btLook(m, 'btLeaf' + (low ? 'L' : ''), BT_VW + ' varying vec3 vBtN; varying float vBtB;', `vBtN = mat3(modelMatrix) * normal; vBtB = 0.0;
#ifdef USE_INSTANCING
vBtW = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz; vBtN = mat3(modelMatrix) * mat3(instanceMatrix) * normal; float btHt = length(instanceMatrix[1].xyz); vBtB = 1.0 - smoothstep(3.8, 4.1, btHt); float btAs = length(instanceMatrix[0].xyz) / btHt; if (btHt > 3.9 && btAs > 0.9 && btAs < 1.03) vBtB = -1.0; if (btHt > 4.1 && length(instanceMatrix[0].xyz) > 1.03 * btHt) vBtB = 2.0;   // (2: a round crown, wider than tall; a palm is narrower, a banana as wide: -1)
if (vBtB > 0.0) vBtN = mat3(modelMatrix) * mat3(instanceMatrix) * (normal / vec3(dot(instanceMatrix[0].xyz, instanceMatrix[0].xyz), dot(instanceMatrix[1].xyz, instanceMatrix[1].xyz), dot(instanceMatrix[2].xyz, instanceMatrix[2].xyz)));   // (a bush wider than tall: its true normal, or the rim is cut askew)
#endif`, `
      vec3 n = abs(normalize(vBtN)), g = diffuseColor.rgb; float leaf = smoothstep(0.0, 0.03, g.g - g.r), near = 1.0 - smoothstep(35.0, 120.0, vBtD), close = 1.0 - smoothstep(10.0, 40.0, vBtD);
      vec2 u = n.y > 0.62 ? vBtW.xz : n.x > n.z ? vBtW.zy : vBtW.xy;
      vec4 a = texture2D(uBtN, u * 0.045), c = texture2D(uBtN, u * 0.37), d = texture2D(uBtN, u * 1.13 + 0.4), b = texture2D(uBtN, u * 0.083 + (a.rg - 0.5) * 0.14 + (c.rg - 0.5) * 0.11);
      float big = smoothstep(0.0, 0.85, b.b + (c.g - 0.5) * 0.7), tuft = smoothstep(0.32, 0.68, c.r * 0.45 + d.r * 0.55);
      float bough = 1.0, crown = step(1.5, vBtB) * leaf, bush = max(vBtB, 0.0) * leaf * (1.0 - step(1.5, vBtB)), blade = texture2D(uBtN, u * vec2(1.9, 0.75) + (c.rg - 0.5) * 0.5).g * 0.6 + d.r * 0.4;
      if (crown > 0.5) blade = blade * 0.55 + (c.g * 0.6 + c.r * 0.4) * 0.45;   // (a mango's leaves hang in bunches half a metre across: its rim in broader notches)
      if (bush + crown > 0.5) {
        float rim = dot(normalize(mat3(viewMatrix) * vBtN), -normalize((viewMatrix * vec4(vBtW, 1.0)).xyz));   // (not cameraPosition: three r128 leaves it at 0, 0, 0 in a Lambert material; under 0: just past the outline)
        if (mix(max((blade - 0.34) * 2.0, 0.04), clamp((blade - 0.36) * 0.7, 0.02, 0.15), crown) > rim + 0.4 * smoothstep(45.0, 90.0, vBtD)) discard;   // (only the outermost tenth or so of the ball: any deeper and a bush close by falls into crumbs; a mango's flat top is seen at a slant all over: less still, or the kerb behind it shimmers through)
        vec3 lv = dot(g, vec3(0.3, 0.59, 0.11)) * mix(vec3(0.82, 1.16, 0.5), vec3(1.08, 1.1, 0.5), a.g) * (0.7 + 0.46 * smoothstep(0.36, 0.62, blade));
        g = mix(lv, g * (0.8 + 0.2 * smoothstep(0.3, 0.66, blade)) * (0.8 + 0.2 * smoothstep(0.1, 0.5, rim)), crown);
      }
      g *= (0.8 + 0.36 * a.r) * mix(1.0, 0.4 + 0.7 * big, (0.45 + 0.55 * near) * (1.0 - 0.5 * crown)) * mix(1.0, 0.7 + 0.42 * tuft, near);
      g = mix(g, g * vec3(1.35, 1.27, 1.05), big * smoothstep(0.5, 0.75, d.r * 0.5 + c.g * 0.5) * 0.7 * near); g *= 1.0 + ((d.g - 0.5) * 0.6 + (d.a - 0.5) * 0.2) * close;
      float top = clamp(normalize(vBtN).y, -1.0, 1.0), kr = texture2D(uBtN, vBtW.xz * 0.0137).g;   // (darker under the crown, the sky on its top; younger, yellower leaves on some of the crowns, in soft patches)
      g *= mix(1.0, 0.8 + 0.2 * smoothstep(-0.7, 0.15, top) + 0.1 * max(top, 0.0), near);
      g = mix(g, dot(g, vec3(0.3, 0.59, 0.11)) * vec3(1.2, 1.02, 0.5), 0.5 * smoothstep(0.52, 0.72, kr) * smoothstep(0.4, 0.75, c.g * 0.4 + a.r * 0.6) * (0.4 + 0.6 * near));
      // (the boughs: soft heads of leaves about two metres across, less than one on a bush, each with its own side to the sun and its shade to the next)
      if (bush + crown > 0.5) {
        btT = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)) * 0.9;
${low ? '        bough = mix(0.74, 1.06, smoothstep(0.0, 0.5, b.b));' : `        vec3 N = normalize(vBtN), P = vBtW * (crown > 0.5 ? 0.5 : 1.25) + vec3(c.r, d.r, c.g) * 0.3, q0 = floor(P - 0.5), e = vec3(0.0); float h = 0.0, id = 0.5;
        for (int i = 0; i < 8; i++) { float f = float(i); vec3 q = q0 + vec3(mod(f, 2.0), mod(floor(f * 0.5), 2.0), floor(f * 0.25)), r = fract(q * vec3(0.1031, 0.103, 0.0973)); r += dot(r, r.yxz + 33.33); r = fract((r.xxy + r.yxx) * r.zyx); vec3 o = P - q - 0.25 - r * 0.5; float w = 1.0 - dot(o, o) * 1.78; if (w > h) { h = w; e = o; id = r.x; } }
        e -= N * dot(e, N); bough = mix(0.56, 1.06, smoothstep(0.02, 0.5, h)) * (0.88 + 0.24 * id);
#if NUM_DIR_LIGHTS > 0
        vec3 sl = (vec4(directionalLights[0].direction, 0.0) * viewMatrix).xyz; bough *= mix(clamp((0.5 + max(dot(normalize(N + e * 1.3), sl), 0.0)) / (0.5 + max(dot(N, sl), 0.0)), 0.6, 1.5), 1.0, 0.5 * uBtR);
#endif`}
        bough = mix(bough, 0.95, smoothstep(200.0, 450.0, vBtD)); if (crown < 0.5) g *= bough;
      }
      // (a mango: deep olive, not a plastic green; btCrownPix's whorls; on a few of the crowns some shoots have just flushed, their young leaves a dull copper)
      if (crown > 0.5) {
        vec4 K = texture2D(uBtK, (n.y + (d.r - 0.5) * 0.3 > 0.62 ? vBtW.xz : n.x > n.z ? vBtW.zy : vBtW.xy) * 0.25 + (c.rg - 0.5) * 0.03);
        float L = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11)) * (0.84 + 0.3 * a.r) * (0.76 + 0.24 * smoothstep(-0.7, 0.3, top) + 0.1 * max(top, 0.0));
        g = L * mix(vec3(0.88, 1.1, 0.5), vec3(1.1, 1.1, 0.5), a.g * 0.4 + K.g * 0.6) * mix(1.0, 0.24 + 1.7 * mix(K.r, 0.45, 0.35 * uBtR), mix(0.7, 1.0, near)) * bough;   // (in the rain the gaps less black: no sun beside them)
        g = mix(g, g * vec3(1.35, 0.95, 1.05), 0.26 * smoothstep(0.58, 0.7, kr) * smoothstep(0.6, 0.85, K.g) * near);
      }
      // (a banana's leaf: one smooth waxy sheet, no clumps: only a soft change of tone, yellower on some plants, a few brown, dried patches)
      if (vBtB < -0.5) { g = diffuseColor.rgb * (0.84 + 0.3 * a.r) * (0.93 + 0.14 * d.r) * mix(vec3(1.0), vec3(1.14, 1.03, 0.85), smoothstep(0.45, 0.7, kr)); g = mix(g, vec3(0.3, 0.22, 0.11), 0.55 * smoothstep(0.62, 0.74, c.r * 0.6 + d.g * 0.4) * near); }
      diffuseColor.rgb = mix(diffuseColor.rgb, g, leaf) * mix(1.0, 0.86, uBtR);`, `uniform sampler2D uBtK; float btT = -1.0;
`, (sh) => {
    // (js/render-svetloba.js lifts every point darker than its FLOOR to it: the shade between the leaves came out as flat green patches. Here the crown as a whole is lifted, by its own tone btT, and the leaves keep their lights and darks; as in js/world-tapini.js)
    sh.uniforms.uBtK = BT_K; sh.fragmentShader = sh.fragmentShader.replace('float svL = dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) + 0.002', 'float svL = ( btT > 0.0 ? btT : dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) ) + 0.002');
  }); };
  // the paths by the stands (the paved band of the stands' kit): not planks but old cast concrete, slabs of two metres, each its own shade, stained by the
  // rains, moss and grass in the joints, the red earth washed over its edges, the edge itself broken; wet: dark, darker in patches
  function btPave(m, W) {
    if (!m || m.userData.btPave) return; m.userData.btPave = true;
    const ob = m.onBeforeCompile, ok = m.customProgramCacheKey, K = Tex.STAND_KIT, v0 = 1 - K.pave[1] / K.H, sv = K.H / (K.pave[1] - K.pave[0]);
    m.onBeforeCompile = function (sh, r) {
      ob.call(this, sh, r); sh.uniforms.uBtN = BT_N; sh.uniforms.uBtR = W;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vBtW; varying vec3 vBtN; varying float vBtY;').replace('#include <project_vertex>', '#include <project_vertex>\nvBtW = vec3((modelMatrix * vec4(transformed, 1.0)).xz, -mvPosition.z); vBtN = normal; vBtY = transformed.y;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uBtN; uniform float uBtR; varying vec3 vBtW; varying vec3 vBtN; varying float vBtY;').replace('vec4 stK = texture2D( map, vUv );', `vec4 stK = texture2D( map, vUv );
        float btQ = (vUv.y - ${v0.toFixed(5)}) * ${sv.toFixed(4)}; vec4 pA = texture2D(uBtN, vBtW.xy * 0.031), pB = texture2D(uBtN, vBtW.xy * 0.13), pC = texture2D(uBtN, vBtW.xy * 0.57);
        vec3 btT = vec3(1.0); ${BT_PLOC('vBtW.xy')} float btS = dot(vBtW.xy, vec2(-rd.y, rd.x)); vec4 pW = texture2D(uBtN, vec2(btS * 0.21, vBtY * 0.05)), pV = texture2D(uBtN, vec2(btS, vBtY) * 0.33);
        if (btRoof) { stK = vec4(1.0, 0.0, 0.0, 1.0); btT = vec3(1.0); }
        else if (abs(vBtN.y) < 0.3) btT = mix(vec3(1.0), vec3(0.7, 0.62, 0.53), (0.55 * smoothstep(0.48, 0.74, pW.r * 0.65 + pV.g * 0.35) + 0.3 * smoothstep(0.55, 0.75, pV.r)) * (1.0 - smoothstep(50.0, 140.0, vBtW.z)));   // (the painted boards and sheets: the rains' streaks, the paint chalky and dusty)
        if (btQ > 0.0 && btQ < 1.0) {
          float u = vUv.x * 2.0, h = fract(sin(floor(u) * 12.9898 + 4.1) * 43758.547), fu = min(fract(u), 1.0 - fract(u)) * 2.0, ed = min(btQ, 1.0 - btQ), near = 1.0 - smoothstep(40.0, 110.0, vBtW.z);
          if (ed < (0.012 + 0.15 * (pB.r * 0.5 + pC.g * 0.5 - 0.36)) * near) discard;
          stK = vec4(1.0, 0.0, 0.0, 1.0);   // (the kit's own strips and lines gone)
          btT = vec3(1.42, 1.33, 1.17) * (0.84 + 0.2 * h) * (0.78 + 0.4 * pB.g) * (0.92 + 0.16 * pC.r);
          btT *= mix(vec3(1.0), vec3(0.76, 0.72, 0.66), smoothstep(0.5, 0.74, pA.g * 0.5 + pB.r * 0.5));
          btT *= 1.0 - 0.4 * (1.0 - smoothstep(0.04, 0.16, pB.b)) * smoothstep(0.5, 0.62, pA.r) * near;   // (cracked here and there)
          float jo = (1.0 - smoothstep(0.02, 0.1 + 0.12 * pC.r, fu)) * (0.45 + 0.55 * smoothstep(0.36, 0.6, pB.r)), so = 1.0 - smoothstep(0.02, 0.13, ed + (pB.g - 0.5) * 0.24 + (pC.r - 0.5) * 0.1);
          jo = max(jo, (1.0 - smoothstep(0.004, 0.012 + 0.016 * pC.r, abs(btQ - 0.5))) * 0.8);   // (and one along the middle)
          btT = mix(btT, vec3(0.62, 0.66, 0.36) * (0.7 + 0.6 * pC.g), jo * 0.85 * near); btT = mix(btT, vec3(1.2, 0.88, 0.6) * (0.8 + 0.4 * pC.g), so * 0.7);
          btT = mix(btT, vec3(1.0, 0.96, 0.87), 0.4 * uBtR) * mix(1.0, 0.72 - 0.1 * smoothstep(0.42, 0.6, pA.r * 0.4 + pB.r * 0.6), uBtR);   // (wet: darker, the stains less plain)
        }`).replace('stK.b ) * stK.r;', 'stK.b ) * stK.r * btT; if (btRoof) { ' + BT_PLOCF('diffuseColor.rgb', 'vBtW.z') + ' diffuseColor.rgb *= mix(1.0, 0.8, uBtR); }');
    };
    m.customProgramCacheKey = function () { return ok.call(this) + '|btPave'; }; m.needsUpdate = true;
  }
  // after the build: the road's own meshes apart from the other asphalt (whose uv has no edges), the rails and the walls, the houses
  function btMaterials(o) {
    let plain = null; btRoadM = o.asphaltMat || null;
    if (o.asphaltMat) o.root.traverse((q) => {
      if (!q.isMesh || q.material !== o.asphaltMat) return; const u = q.geometry.attributes.uv; let mx = 0; for (let k = 0; k < u.count && mx < 1.6; k++) mx = Math.max(mx, u.getX(k), -u.getX(k) * 9);
      if (mx > 1.52) q.material = plain || (plain = btOwn(() => o.asphaltMat.clone()));
    });
    btAsphalt(o.asphaltMat, true); if (plain) btAsphalt(plain, false);
    btWall(o.matV); o.root.traverse((q) => { if (q.isMesh && !q.isInstancedMesh && q.material === o.matV) btStrehe(q.geometry, 2); });
    for (const q of o.root.children) { if (q.name === 'batangas run-off') btEarth(q.material); else if (q.name === 'batangas tyre tracks') btRut(q.material); else if (q.name === 'batangas service roads' || q.name === 'batangas link' || q.name === 'batangas dirt tracks') btWay(q.material, q.name === 'batangas dirt tracks'); }
    o.root.traverse((q) => { const m = q.material; if (q.isMesh && !q.isInstancedMesh && m && !Array.isArray(m) && m.isMeshLambertMaterial && m.vertexColors && !m.map && !m.transparent && m.side === THREE.DoubleSide) btWall(m); });
    o.root.traverse((q) => { const m = q.material; if (q.isInstancedMesh && q.userData.th && m && m.isMeshLambertMaterial) btLeaf(m); });
    o.root.traverse((q) => { const m = q.material; if (m && !Array.isArray(m) && m.userData.btLook) m.userData.btWet = btWetOf(btRoadM); }); btRoadM = null;   // (the ground had its look before the road was there)
  }

  /* ---- what the camera draws (NIZKA too: without it the whole lap there was up to 874 thousand corners; after js/world-koror-obala.js and js/world-medeu-resnica.js) ----
     btGozd: the trees' chunks stay (their places, the trunks to hit, the cull) but on a layer no camera draws; out of them each frame's trees come into one
     mesh a kind and level: the whole shape by the camera, the plain one farther off (both share the pixels between 70 and 78 m, so nothing jumps), the same
     again for the shadows (the whole shape's to 50 m: the plain one's shadow is smaller and has no gaps). btPogled: the large still meshes (the barriers, the verges, the ground, the houses) from the first run of their triangles in
     the view to the last, the clumps of grass by the barriers only to 150 m: what is left out stands outside the view (or is under a pixel) ---- */
  const BT_LV = [[0, 0, 70, 78], [70, 78, 0, 0]], BT_OFF = 29, BT_GR = 150, BT_SH = 50;
  const BT_FADE = { v: 'float btFd = length((modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz - uBtC), btFa = btLv.y > 0.0 ? smoothstep(btLv.x, btLv.y, btFd) : 1.0; vBtF = btFa < 1.0 ? btFa : btLv.z > 0.0 ? 1.0 + smoothstep(btLv.z, btLv.w, btFd) : 1.0;',
    f: '{ vec2 q = mod(floor(gl_FragCoord.xy), 4.0), a = mod(q, 2.0), b = floor(q * 0.5); float t = (4.0 * (2.0 * mod(a.x + a.y, 2.0) + a.y) + 2.0 * mod(b.x + b.y, 2.0) + b.y + 0.5) / 16.0; if (vBtF < 0.999 ? t >= vBtF : t < vBtF - 1.0) discard; }' };
  const btSun = (root) => { let s = null, r = root; while (r.parent) r = r.parent; r.traverse((o) => { if (!s && o.isDirectionalLight && o.castShadow) s = o; }); return s; };
  // several shapes of one look as one instanced mesh: every instance carries all of them, its number (btKi) says which one shows, the others fall into a point.
  // Only for the few and small ones: each instance costs the corners of all the shapes
  function btKupGeo(L) {
    const G = L.map((g) => g.index ? g.toNonIndexed() : g), n = G.reduce((k, g) => k + g.attributes.position.count, 0), g = new THREE.BufferGeometry(), kd = new Float32Array(n); let v = 0;
    G.forEach((q, k) => { kd.fill(k, v, v += q.attributes.position.count); });
    for (const k of Object.keys(G[0].attributes)) { const a = G[0].attributes[k], B = new a.array.constructor(n * a.itemSize); let w = 0; for (const q of G) { const c = q.attributes[k]; B.set(c.array.subarray(0, c.count * c.itemSize), w); w += c.count * c.itemSize; } g.setAttribute(k, new THREE.BufferAttribute(B, a.itemSize, a.normalized)); }
    g.setAttribute('btKd', new THREE.BufferAttribute(kd, 1)); return g;
  }
  const BT_KUP = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float btKd; attribute float btKi;').replace('#include <begin_vertex>', '#include <begin_vertex>\n  if (abs(btKd - btKi) > 0.5) transformed = vec3(0.0);'); };
  function btKupMat(m) { if (m.userData.btKup) return; m.userData.btKup = true; const build = m.onBeforeCompile, key = m.customProgramCacheKey; m.onBeforeCompile = function (sh, r) { build.call(this, sh, r); BT_KUP(sh); }; m.customProgramCacheKey = function () { return key.call(this) + '|btKup'; }; m.needsUpdate = true; }
  // (their shadow: the crowns' own, with its holes, js/render-senca.js, where the crowns have one)
  function btKupSenca(Q) {
    for (const im of new Set(Q.flatMap((q) => q.sh))) { if (!im.userData.btKup) continue; const a = im.customDepthMaterial, d = im.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); if (a) d.side = a.side;
      d.onBeforeCompile = function (sh, r) { if (a) a.onBeforeCompile.call(a, sh, r); BT_KUP(sh); }; d.customProgramCacheKey = () => (a ? a.customProgramCacheKey() : '') + '|btKup'; }
  }
  function btGozd(o) {
    const root = o.root, K = new Map(), Q = [], mats = new Set(), uC = { value: new THREE.Vector2(1e9, 1e9) };
    root.traverse((m) => { const tb = m.isInstancedMesh && m.userData.tb, k = tb && tb.boundingSphere && BT_KIND.get(tb.boundingSphere.radius); if (k == null || !m.instanceColor) return; const e = K.get(k % 4) || {}; K.set(k % 4, e); const L = e[k > 3 ? 1 : 0] || (e[k > 3 ? 1 : 0] = []); if (m.name) L.push(m); else L.unshift(m); });   // (the orchard's trees too, but in the wood's own material)
    btOwn(() => { for (const [, e] of K) {
      const one = !e[0] || !e[1], src = [...(e[0] || []), ...(e[1] || [])]; let n = 0;   // (one: a kind standing only by the road, or only far from it: its one shape at every distance)
      for (const m of src) { n += m.count; m.layers.set(BT_OFF); }
      const pool = (lv, sh) => { const s = (e[lv] || e[1 - lv])[0], b = s.geometry, g = new THREE.BufferGeometry(), z = one ? [0, 0, 0, 0] : BT_LV[lv], nv = b.attributes.position.count, a = new Float32Array(nv * 4);
        for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); if (b.index) g.setIndex(b.index); if (!sh) for (let i = 0; i < nv; i++) a.set(z, i * 4); g.setAttribute('btLv', new THREE.BufferAttribute(a, 4)); g.boundingSphere = s.userData.tb.boundingSphere;
        const im = new THREE.InstancedMesh(g, s.material, n); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.instanceColor.noSeason = true; for (const q of [im.instanceMatrix, im.instanceColor]) q.setUsage(THREE.DynamicDrawUsage); mats.add(s.material);
        im.frustumCulled = false; im.matrixAutoUpdate = false; im.receiveShadow = !sh; im.castShadow = !!sh; im.count = 0; im.visible = false; im.name = 'batangas trees ' + (sh ? 'shadow' : lv); im.userData.poKameri = true; if (sh) im.userData.th = s.userData.th; root.add(im); return im; };
      const bs = [e[0] || e[1], e[1] || e[0]].map(([m]) => m.userData.tb.boundingSphere);
      Q.push({ src, one, lv: one ? [pool(0)] : [pool(0), pool(1)], sh: one ? [pool(1, true)] : [pool(0, true), pool(1, true)], cy: bs[0].center.y, r: Math.max(bs[0].radius, bs[1].radius) + 0.05 }); } });
    // (the kinds of one shape, bananas and shrubs, a dozen or two in the view: one mesh, and one for their shadows)
    const E = Q.filter((q) => q.one && q.lv[0].material === Q[0].lv[0].material && Object.keys(q.lv[0].geometry.attributes).join() === Object.keys(Q[0].lv[0].geometry.attributes).join()); if (E.length > 1) btOwn(() => { for (const w of ['lv', 'sh']) { const L = E.map((q) => q[w][0]), a = L[0], n = L.reduce((k, im) => k + im.instanceMatrix.count, 0), g = btKupGeo(L.map((im) => im.geometry)), ki = new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('btKi', ki); g.boundingSphere = a.geometry.boundingSphere; const im = new THREE.InstancedMesh(g, a.material, n); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.instanceColor.noSeason = true; for (const q of [im.instanceMatrix, im.instanceColor]) q.setUsage(THREE.DynamicDrawUsage);
      im.frustumCulled = false; im.matrixAutoUpdate = false; im.receiveShadow = a.receiveShadow; im.castShadow = a.castShadow; im.count = 0; im.visible = false; im.name = a.name; Object.assign(im.userData, a.userData); if (w === 'sh') im.userData.btKup = true;
      for (const q of L) root.remove(q); root.add(im); E.forEach((q, k) => { q[w] = [im]; q.k = k; }); } });
    if (!Q.length) return;
    if (E.length > 1) for (const m of mats) btKupMat(m);
    for (const m of mats) { const build = m.onBeforeCompile, key = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) { build.call(this, sh, r); sh.uniforms.uBtC = uC;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 btLv; uniform vec2 uBtC; varying float vBtF;').replace('#include <project_vertex>', BT_FADE.v + '\n#include <project_vertex>');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vBtF;').replace('#include <color_fragment>', BT_FADE.f + '\n#include <color_fragment>'); };
      m.customProgramCacheKey = function () { return key.call(this) + '|btLv'; }; m.needsUpdate = true; }
    // (the lists hold for a camera up to MOVE m and TURN on from where they were made: PAD and the turn's share of the distance are added to every tree's reach)
    const MOVE = 3, TURN = 0.05, PAD = MOVE + 1, fr = new THREE.Frustum(), M4 = new THREE.Matrix4(), S = new THREE.Vector3(), c0 = new THREE.Vector3(1e9, 0, 0), t0 = new THREE.Vector3(1e9, 0, 0), d0 = new THREE.Vector3(), d = new THREE.Vector3(), D = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(), Y = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), last = []; let sun = null, tied = false;
    const put = (im, e, i, x, z, c, k) => { const n = im.count++, K = im.geometry.attributes.btKi; if (K) K.array[n] = k; const a = im.instanceMatrix.array, w = n * 16, C = im.instanceColor.array; for (let q = 0; q < 16; q++) a[w + q] = e[i * 16 + q]; a[w + 12] += x; a[w + 14] += z; for (let q = 0; q < 3; q++) C[n * 3 + q] = c[i * 3 + q]; };
    function fill(cam) {
      fr.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const P = fr.planes, px = cam.position.x, py = cam.position.y, pz = cam.position.z, T = sun && sun.target.position, sc = sun && sun.shadow.camera;
      if (sun) { D.subVectors(sun.position, T).normalize(); X.crossVectors(UP, D).normalize(); Y.crossVectors(D, X); } const sl = P.map((p) => -p.normal.dot(D)), tx = sun ? T.dot(X) : 0, ty = sun ? T.dot(Y) : 0;   // (sl: how fast a shadow nears each plane on its way down from the sun)
      const wide = sun ? Math.max(-sc.left, sc.right, -sc.bottom, sc.top) : 0;
      for (const q of Q) for (const im of [...q.lv, ...q.sh]) im.count = 0;
      for (const q of Q) {
        for (const m of q.src) { if (!m.visible && !m.userData.ov) continue; const b = m.geometry.boundingSphere, ox = m.position.x, oz = m.position.z; S.copy(b.center).add(m.position);
          const pc = b.radius + PAD + (Math.hypot(S.x - px, S.y - py, S.z - pz) + b.radius) * TURN; let see = true; for (const p of P) if (p.distanceToPoint(S) < -pc) { see = false; break; }
          const box = sun && Math.abs(S.dot(X) - tx) < wide + b.radius + PAD && Math.abs(S.dot(Y) - ty) < wide + b.radius + PAD; if (!see && !box) continue; const e = m.instanceMatrix.array, c = m.instanceColor.array;
          for (let i = 0, a = 0; i < m.count; i++, a += 16) {
            const sy = e[a + 5], w = Math.max(sy, Math.hypot(e[a], e[a + 2])), x = e[a + 12] + ox, z = e[a + 14] + oz, y = e[a + 13] + q.cy * sy, dh = Math.hypot(x - px, z - pz), pad = q.r * w + PAD + dh * TURN;
            if (see) { let v = true; for (const p of P) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -pad) { v = false; break; }
              if (v) { if (q.one || dh < BT_LV[0][3] + MOVE) put(q.lv[0], e, i, ox, oz, c, q.k); if (!q.one && dh > BT_LV[1][0] - MOVE) put(q.lv[1], e, i, ox, oz, c); } }
            if (box) { const u = x * X.x + y * X.y + z * X.z - tx, v = x * Y.x + y * Y.y + z * Y.z - ty; if (u < sc.left - pad || u > sc.right + pad || v < sc.bottom - pad || v > sc.top + pad) continue;
              const far = (sy + 25) / Math.max(D.y, 0.2); let s = true; for (let k = 0; k < 6; k++) { const p = P[k]; if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant + Math.max(0, sl[k]) * far < -pad) { s = false; break; } }
              if (s) put(q.sh[q.one || dh < BT_SH ? 0 : 1], e, i, ox, oz, c, q.k); } } } }
      for (const q of Q) for (const im of [...q.lv, ...q.sh]) { im.visible = !q.sh.includes(im) && im.count > 0; for (const [a, w] of [[im.instanceMatrix, 16], [im.instanceColor, 3], [im.geometry.attributes.btKi, 1]]) if (a) { a.updateRange.offset = 0; a.updateRange.count = im.count * w; if (im.count) a.needsUpdate = true; } }
    }
    const prev = o.dyn.afterCam;
    o.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car);
      if (!tied) { tied = true; btOwn(() => btKupSenca(Q)); for (const im of new Set(Q.flatMap((q) => q.sh))) (o.shadowLo || (o.shadowLo = [])).push([im, { get visible() { return im.count > 0; }, userData: {} }]); sun = btSun(root); }
      cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); uC.value.set(cam.position.x, cam.position.z); cam.getWorldDirection(d); let n = 0, ch = false; const is = (v) => { if (last[n] !== v) { last[n] = v; ch = true; } n++; };
      is(cam.projectionMatrix.elements[0]); is(cam.projectionMatrix.elements[5]); if (sun) { const s = sun.shadow.camera; for (const v of [s.left, s.right, s.top, s.bottom]) is(Math.round(v / 2)); is(sun.castShadow); }
      for (const q of Q) for (const m of q.src) { is(m.visible || !!m.userData.ov); is(m.instanceColor.version); }
      if (!ch && c0.distanceTo(cam.position) < MOVE && d.dot(d0) > 1 - TURN * TURN / 2 && (!sun || t0.distanceTo(sun.target.position) < MOVE)) return;
      c0.copy(cam.position); d0.copy(d); if (sun) t0.copy(sun.target.position); fill(cam); };
  }
  // the bushes and the weeds: many still instanced meshes along the lap, two to six of a kind in the view: one mesh a kind, filled with the plants in the view
  // (and, if they cast one, near enough for the shadow's box) whenever the camera has moved: a draw a kind. As btGozd, but one shape at every distance
  const BT_GRMI = new Set([30, 1476]);
  function btGrmi(o, rob) {   // (rob: the verges' clumps, js/world.js verge, which come after the build)
    const root = o.root, K = new Map(), KS = new Map(), Q = [];
    root.traverse((m) => { const g = m.isInstancedMesh && m.geometry, P = g && g.attributes.position; if (!P || (rob ? m.parent.name !== 'verge' : !BT_GRMI.has(P.count)) || !m.instanceColor || !m.userData.vb || m.userData.tb || m.layers.mask === 1 << BT_OFF || m.quaternion.w !== 1 || m.scale.x !== 1) return;
      let h = 0; for (let i = 0; i < P.array.length; i++) h = (h * 31 + Math.round(P.array[i] * 1e4)) | 0; const sh = P.count + ',' + h, k = [rob ? Object.keys(g.attributes).join('+') : sh, m.material.uuid, m.castShadow, m.receiveShadow, m.renderOrder].join(); if (!K.has(k)) K.set(k, []); K.get(k).push(m); KS.set(m, sh); });   // (the verge's two shapes, a few dozen corners, share a mesh: btKupGeo)
    btOwn(() => { for (const src of K.values()) { if (src.length < 2) continue; const vr = [...new Set(src.map((m) => KS.get(m)))], a = src[0], b = vr.length > 1 ? btKupGeo(vr.map((h) => src.find((m) => KS.get(m) === h).geometry)) : a.geometry, g = new THREE.BufferGeometry(), v = new THREE.Vector3(); let n = 0, r = 0; for (const m of src) n += m.count;
      for (const k in b.attributes) g.setAttribute(k, b.attributes[k]); if (b.index) g.setIndex(b.index); for (let i = 0; i < b.attributes.position.count; i++) r = Math.max(r, v.fromBufferAttribute(b.attributes.position, i).length());
      const im = new THREE.InstancedMesh(g, a.material, n); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.instanceColor.noSeason = true; for (const q of [im.instanceMatrix, im.instanceColor]) q.setUsage(THREE.DynamicDrawUsage);
      const ki = vr.length > 1 ? new THREE.InstancedBufferAttribute(new Float32Array(n), 1).setUsage(THREE.DynamicDrawUsage) : null; if (ki) { g.setAttribute('btKi', ki); btKupMat(a.material); }
      im.frustumCulled = false; im.matrixAutoUpdate = false; im.receiveShadow = a.receiveShadow; im.castShadow = a.castShadow; im.renderOrder = a.renderOrder; im.count = 0; im.visible = false; im.name = rob ? 'verge' : 'batangas grmi'; im.userData.poKameri = true; root.add(im);
      Q.push({ im, ki, src: src.map((m) => { const e = m.instanceMatrix.array, x = m.position.x, y = m.position.y, z = m.position.z, B = new THREE.Box3(), R = new Float32Array(m.count); for (let i = 0, w = 0; i < m.count; i++, w += 16) { R[i] = r * Math.sqrt(Math.max(e[w] ** 2 + e[w + 1] ** 2 + e[w + 2] ** 2, e[w + 4] ** 2 + e[w + 5] ** 2 + e[w + 6] ** 2, e[w + 8] ** 2 + e[w + 9] ** 2 + e[w + 10] ** 2)); B.expandByPoint(v.set(e[w + 12] + x, e[w + 13] + y, e[w + 14] + z)); } m.layers.set(BT_OFF); const s = B.getBoundingSphere(new THREE.Sphere()); s.radius += Math.max(0, ...R); return { m, R, s, k: vr.indexOf(KS.get(m)) }; }) }); } });
    if (!Q.length) return; const MOVE = 3, TURN = 0.05, PAD = MOVE + 1, fr = new THREE.Frustum(), M4 = new THREE.Matrix4(), c0 = new THREE.Vector3(1e9, 0, 0), d0 = new THREE.Vector3(), d = new THREE.Vector3(), D = new THREE.Vector3(), X = new THREE.Vector3(), Y = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), t0 = new THREE.Vector3(1e9, 0, 0), last = []; let sun = null, tied = false;
    function fill(cam) {
      fr.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const P = fr.planes, px = cam.position.x, py = cam.position.y, pz = cam.position.z, T = sun && sun.castShadow && sun.target.position, sc = T && sun.shadow.camera;
      if (T) { D.subVectors(sun.position, T).normalize(); X.crossVectors(UP, D).normalize(); Y.crossVectors(D, X); } const wide = T ? Math.max(-sc.left, sc.right, -sc.bottom, sc.top) : 0, tx = T ? T.dot(X) : 0, ty = T ? T.dot(Y) : 0;
      const see = (x, y, z, r) => { const q = r + PAD + (Math.hypot(x - px, y - py, z - pz) + r) * TURN; for (const p of P) if (p.normal.x * x + p.normal.y * y + p.normal.z * z + p.constant < -q) return false; return true; };
      const box = (x, y, z, r) => T && Math.abs(x * X.x + y * X.y + z * X.z - tx) < wide + r + PAD && Math.abs(x * Y.x + y * Y.y + z * Y.z - ty) < wide + r + PAD;
      for (const { im, src, ki } of Q) { let n = 0; const A = im.instanceMatrix.array, C = im.instanceColor.array;
        for (const { m, R, s, k: kd } of src) { if (!m.visible && !m.userData.ov) continue; const c = s.center, all = m.castShadow; if (!see(c.x, c.y, c.z, s.radius) && !(all && box(c.x, c.y, c.z, s.radius))) continue;
          const e = m.instanceMatrix.array, k = m.instanceColor.array, ox = m.position.x, oy = m.position.y, oz = m.position.z;
          for (let i = 0, w = 0; i < m.count; i++, w += 16) { const x = e[w + 12] + ox, y = e[w + 13] + oy, z = e[w + 14] + oz; if (!see(x, y, z, R[i]) && !(all && box(x, y, z, R[i]))) continue;
            const u = n * 16; for (let q = 0; q < 16; q++) A[u + q] = e[w + q]; A[u + 12] = x; A[u + 13] = y; A[u + 14] = z; for (let q = 0; q < 3; q++) C[n * 3 + q] = k[i * 3 + q]; if (ki) ki.array[n] = kd; n++; } }
        im.count = n; im.visible = n > 0; for (const [a, w] of [[im.instanceMatrix, 16], [im.instanceColor, 3], [ki, 1]]) if (a) { a.updateRange.offset = 0; a.updateRange.count = n * w; if (n) a.needsUpdate = true; } }
    }
    const prev = o.dyn.afterCam;
    o.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); if (!tied) { tied = true; sun = btSun(root); }
      cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); cam.getWorldDirection(d); let n = 0, ch = false; const is = (v) => { if (last[n] !== v) { last[n] = v; ch = true; } n++; };
      is(cam.projectionMatrix.elements[0]); is(cam.projectionMatrix.elements[5]); if (sun) { const s = sun.shadow.camera; is(sun.castShadow); is(Math.round(Math.max(-s.left, s.right, -s.bottom, s.top) / 2)); } for (const q of Q) for (const { m } of q.src) { is(m.visible || !!m.userData.ov); is(m.instanceColor.version); }
      if (!ch && c0.distanceTo(cam.position) < MOVE && d.dot(d0) > 1 - TURN * TURN / 2 && (!sun || t0.distanceTo(sun.target.position) < MOVE)) return;
      c0.copy(cam.position); d0.copy(d); if (sun) t0.copy(sun.target.position); fill(cam); };
  }
  // (what the big screen's live picture, 512 x 256 through a long lens, leaves out: the tufts, the clods, the ruts and the soft shades under the fences, smaller than its pixels)
  const BT_TV = new Set(['pitFlags', 'batangas run-off', 'roadwear', 'verge', 'life', 'ao', 'worn', 'brakeBoards', 'batangas long grass', 'batangas barrier foot', 'batangas tyre tracks', 'batangas dirt tracks', 'batangas service roads', 'batangas secondary road', 'jet smoke', 'flags', 'batangas link']);
  // the shared builder's and this file's still ground in chunks along the track, a draw each: the chunks of one look as one mesh (the first of them, its place in the order kept), its index
  // refilled with the pieces in the view, then those in the shadow's box (btPogled): one draw instead of up to seven, nothing drawn between the pieces
  // (parents: the root and its unnamed still groups, the builder's ground and scenery; aPr, the attribute only some of the ground's chunks have: 0 in the others, as the shader reads it there)
  // (a ground of the root whose material the still groups use too waits for the first picture, to be joined with theirs)
  function btSpoji(o, eno) {
    const G = new Map(), late = o.btPozno || (o.btPozno = new Set()), par = eno ? [] : [o.root], NOP = THREE.Object3D.prototype.onBeforeRender, one = new THREE.Matrix4(), W = 300, v = new THREE.Vector3();
    if (eno) for (const q of o.root.children) if (q.type === 'Group' && !q.name && q.visible && !Object.keys(q.userData).length) { q.updateMatrix(); if (q.matrix.equals(one)) par.push(q); }
    if (!eno) for (const q of o.root.children) if (q.type === 'Group' && !q.name) for (const m of q.children) if (m.isMesh && !m.name) late.add(m.material);
    if (eno) par.push(o.root); for (const p of par) for (const m of p.children) {
      if (eno && p === o.root && !eno.has(m.name) && (m.name || !late.has(m.material))) continue; if (!eno && !m.name && late.has(m.material)) continue; const g = m.geometry, M = m.material, P = g && g.attributes && g.attributes.position; if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.children.length || !m.visible || !m.frustumCulled || m.layers.mask !== 1 || m.onBeforeRender !== NOP || m.customDepthMaterial || !M || (!M.isMeshLambertMaterial && !eno) || !P) continue;
      if ((m.name && !(eno || BT_ENO).has(m.name)) || Object.keys(m.userData).some((k) => k !== 'btRuns') || g.groups.length || g.drawRange.start || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length) continue;
      m.updateMatrix(); if (!m.matrix.equals(one)) continue; const A = Object.keys(g.attributes).sort(); if (A.some((k) => { const a = g.attributes[k]; return a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.usage !== THREE.StaticDrawUsage; })) continue;
      const k = [eno ? '' : p.uuid, m.name, M.uuid, m.castShadow, m.receiveShadow, m.renderOrder, A.filter((a) => a !== 'aPr').map((a) => { const q = g.attributes[a]; return a + q.itemSize + q.normalized + q.array.constructor.name; })].join(); if (!G.has(k)) G.set(k, []); G.get(k).push(m);
    }
    for (const L of G.values()) { if (L.length < 2) continue;
      const g = new THREE.BufferGeometry(), nv = L.reduce((n, m) => n + m.geometry.attributes.position.count, 0), ni = L.reduce((n, m) => n + (m.geometry.index || m.geometry.attributes.position).count, 0), all = new Uint32Array(ni), off = [], b = []; let v0 = 0, i0 = 0;
      for (const k of new Set(L.flatMap((m) => Object.keys(m.geometry.attributes)))) { const a = L.find((m) => m.geometry.attributes[k]).geometry.attributes[k], B = new a.array.constructor(nv * a.itemSize); let q = 0; for (const m of L) { const c = m.geometry.attributes[k]; if (!c) { q += m.geometry.attributes.position.count * a.itemSize; continue; } B.set(c.array.subarray(0, c.count * c.itemSize), q); q += c.count * c.itemSize; } g.setAttribute(k, new THREE.BufferAttribute(B, a.itemSize, a.normalized)); }
      for (const m of L) { const c = m.geometry, I = c.index, P = c.attributes.position, n = (I || P).count, R = m.userData.btRuns; for (let i = 0; i < n; i++) all[i0 + i] = v0 + (I ? I.array[i] : i);
        if (R) for (const r of R) { off.push(i0 + r.s); b.push(r.b.clone().expandByScalar(0.6)); }
        else for (let t = 0; t < n; t += W) { const x = new THREE.Box3(); for (let i = t; i < Math.min(n, t + W); i++) x.expandByPoint(v.fromBufferAttribute(P, I ? I.array[i] : i)); off.push(i0 + t); b.push(x.expandByScalar(0.6)); }
        v0 += P.count; i0 += n; }
      off.push(ni); const m = L[0], X = new Uint32Array(m.castShadow ? ni * 2 : ni); X.set(all); g.setIndex(new THREE.BufferAttribute(X, 1).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, ni);
      m.userData.btKosi = { all, off, b, near: !!m.userData.btRuns }; delete m.userData.btRuns; m.geometry = g; for (const q of L) if (q !== m) q.parent.remove(q);
      if (o.cull) for (let k = o.cull.length - 1; k >= 0; k--) if (L.includes(o.cull[k].m)) o.cull.splice(k, 1);   // (off the list hidden by the distance below VISOKA, js/render.js cullByDistance: by its first chunk's place the whole of it went, the stands' steps and seats all round the track; its pieces go by the view)
    }
  }
  // the ridges on the horizon (js/world-riverside.js, all round, with the camera): only those towards the view, in pieces of eight strips, by their direction from the eye
  function btDaljava(m) {
    const g = m.geometry, P = g.attributes.position, I = g.index; if (!I || !P) return null;
    const all = I.array.slice(), n = all.length, W = 48, B = [], v = new THREE.Vector3(), d = new THREE.Vector3(); let now = '';
    for (let t = 0; t < n; t += W) { const c = new THREE.Vector3(), e = Math.min(n, t + W); for (let i = t; i < e; i++) c.add(v.fromBufferAttribute(P, all[i]).normalize()); c.normalize(); let r = 0; for (let i = t; i < e; i++) r = Math.max(r, c.angleTo(v.fromBufferAttribute(P, all[i]))); B.push([c, r]); }
    const X = btOwn(() => new THREE.BufferAttribute(all.slice(), 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(X);
    const put = (on) => { let w = 0; for (let k = 0; k < B.length; k++) if (on[k] === '1') { const s = all.subarray(k * W, Math.min(n, k * W + W)); X.array.set(s, w); w += s.length; } X.updateRange.count = w; X.needsUpdate = true; g.setDrawRange(0, w); };
    return { whole() { now = ''; X.array.set(all); X.updateRange.count = n; X.needsUpdate = true; g.setDrawRange(0, Infinity); },
      see(cam) { if (!cam.isPerspectiveCamera || cam.far < 50) return; cam.getWorldDirection(d); const e = cam.projectionMatrix.elements, h = Math.atan(Math.hypot(1 / e[0], 1 / e[5])) + 0.06; let f = ''; for (const [c, r] of B) f += c.angleTo(d) < h + r ? '1' : '0'; if (f !== now) { now = f; put(f); } } };   // (0.06: the eye over the ridges' middle)
  }
  // the scenes' people (js/world-ljudje.js: a mesh a scene, posed near the camera) as one mesh: each scene its own stretch of the shared arrays, posed straight into it, its triangles in the index
  // only while the scene shows (btPogled); the scenes' own meshes stay for their state (visible, the range just posed), not drawn
  // (and the standing animals by the road, js/world-zivali.js, in the same plain material: their stretches come last)
  function btLjudje(o) {
    const W = o.peopleW, L = W && W.scenes ? W.scenes.filter((q) => q.ppl && q.ppl.geometry.attributes.position.count && !q.ppl.geometry.index).sort((a, b) => a.s0 - b.s0) : []; if (L.length < 2) return null;
    const at = ['position', 'normal', 'color'], one = L[0].ppl, ZV = []; o.root.updateMatrixWorld(); o.root.traverse((m) => { const a = m.name === 'life' && m.isMesh && !m.isInstancedMesh && m.geometry.attributes, M = m.material, e = m.matrixWorld.elements; if (a && M.isMeshLambertMaterial && M.vertexColors && !M.map && !M.transparent && !m.customDepthMaterial && M.side === one.material.side && M.customProgramCacheKey() === one.material.customProgramCacheKey() && String(M.onBeforeCompile) === String(one.material.onBeforeCompile) && m.castShadow && m.receiveShadow && at.every((k) => a[k] && a[k].array instanceof Float32Array && a[k].itemSize === 3) && e.every((v, i) => v === (i % 5 ? 0 : 1))) ZV.push(m); });
    const nL = L.reduce((k, q) => k + q.ppl.geometry.attributes.position.count, 0), nv = nL + ZV.reduce((k, m) => k + m.geometry.attributes.position.count, 0), n = nL + ZV.reduce((k, m) => k + (m.geometry.index || m.geometry.attributes.position).count, 0), g = new THREE.BufferGeometry(), all = new Uint32Array(n), off = [], b = []; for (let i = 0; i < nL; i++) all[i] = i;
    for (const k of at) { const a = new THREE.BufferAttribute(new Float32Array(nv * 3), 3); if (k !== 'color') a.setUsage(THREE.DynamicDrawUsage); else a.noSeason = true; g.setAttribute(k, a); }
    let v0 = 0; for (const q of L) { const A = q.ppl.geometry.attributes; off.push(v0); for (const k of at) { const X = g.attributes[k].array.subarray(v0 * 3, (v0 + A.position.count) * 3); X.set(A[k].array); A[k].array = X; if (k === 'position') q.pos = X; if (k === 'normal') q.nor = X; }
      b.push(new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(q.cx, q.cy, q.cz), new THREE.Vector3(2 * q.r, 2 * q.r, 2 * q.r))); v0 += A.position.count; q.ppl.layers.set(BT_OFF); }
    let i0 = nL; for (const m of ZV) { const G = m.geometry, I = G.index, c = (I || G.attributes.position).count; off.push(i0); for (let i = 0; i < c; i++) all[i0 + i] = v0 + (I ? I.array[i] : i); for (const k of at) g.attributes[k].array.set(G.attributes[k].array, v0 * 3); if (!G.boundingBox) G.computeBoundingBox(); b.push(G.boundingBox.clone().expandByScalar(0.3)); i0 += c; v0 += G.attributes.position.count; m.layers.set(BT_OFF); }
    off.push(n); g.setIndex(new THREE.BufferAttribute(new Uint32Array(n * 2), 1).setUsage(THREE.DynamicDrawUsage)); g.index.array.set(all); g.setDrawRange(0, n);
    const m = new THREE.Mesh(g, one.material), ver = L.map((q) => ({ position: q.ppl.geometry.attributes.position.version, normal: q.ppl.geometry.attributes.normal.version })); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.frustumCulled = false; m.name = 'people'; m.userData.lj = true;
    m.userData.btKosi = { all, off, b, near: false, on: (k) => k < L.length ? L[k].grp.visible && L[k].ppl.visible : ZV[k - L.length].visible }; W.root.add(m);
    return () => { for (const k of ['position', 'normal']) { let lo = Infinity, hi = 0; for (let i = 0; i < L.length; i++) { const a = L[i].ppl.geometry.attributes[k], u = a.updateRange; if (a.version === ver[i][k]) continue; ver[i][k] = a.version; const e = off[i] * 3, c = u.count < 0; lo = Math.min(lo, e + (c ? 0 : u.offset)); hi = Math.max(hi, e + (c ? a.array.length : u.offset + u.count)); u.offset = 0; u.count = -1; }
      if (hi > lo) { const a = g.attributes[k], u = a.updateRange; if (u.count >= 0) { hi = Math.max(hi, u.offset + u.count); lo = Math.min(lo, u.offset); } u.offset = lo; u.count = hi - lo; a.needsUpdate = true; } } };
  }
  // the jets' three ribbons of smoke (js/world-rbring.js) as one, in their order
  function btDim(o) {
    const L = o.root.children.filter((m) => m.name === 'jet smoke' && m.isMesh && m.geometry.index); if (L.length < 2) return null; const g = new THREE.BufferGeometry(), N = L.map((m) => m.geometry.attributes.position.count), n = N.reduce((a, b) => a + b, 0), I = new Uint16Array(L.reduce((k, m) => k + m.geometry.index.count, 0));
    for (const k of ['position', 'color', 'uv']) { const a = L[0].geometry.attributes[k], B = new Float32Array(n * a.itemSize); let q = 0; for (const m of L) { B.set(m.geometry.attributes[k].array, q); q += m.geometry.attributes[k].array.length; } const x = new THREE.BufferAttribute(B, a.itemSize); if (k !== 'uv') x.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, x); }
    g.setIndex(new THREE.BufferAttribute(I, 1).setUsage(THREE.DynamicDrawUsage)); g.boundingSphere = L[0].geometry.boundingSphere.clone(); const m = new THREE.Mesh(g, L[0].material); m.frustumCulled = false; m.renderOrder = L[0].renderOrder; m.matrixAutoUpdate = false; m.visible = false; m.name = 'jet smoke'; for (const q of L) q.layers.set(BT_OFF); o.root.add(m); let was = '';
    return () => { let v = 0, w = 0, now = ''; for (const q of L) now += q.visible ? q.geometry.attributes.position.version + ':' + q.geometry.drawRange.count + ',' : '-,'; if (now === was) return; was = now;
      L.forEach((q, k) => { const G = q.geometry; if (q.visible) { const c = G.drawRange.count, X = G.index.array; for (let i = 0; i < c; i++) I[w + i] = X[i] + v; w += c; for (const a of ['position', 'color']) { const A = G.attributes[a]; g.attributes[a].array.set(A.array, v * A.itemSize); } } v += N[k]; });
      m.visible = w > 0; g.setDrawRange(0, w); if (w) g.index.needsUpdate = g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true; };
  }
  const BT_ENO2 = new Set(['ao', 'roadwear', 'standSteps']);   // (these come after the build: joined at the first picture, and the groups with them, for what is placed after the build reads the chunks as they were)
  const BT_ENO = new Set(['batangas long grass', 'batangas barrier foot', 'batangas run-off']);
  const BT_ZR = 22;   // (K1548: so no frame of the lap goes over about 290 draws with 22 cars)
  function btPogled(o) {
    const root = o.root, tv = [], R = [], seen = new Set(), F = new THREE.Frustum(), S = new THREE.Frustum(), M4 = new THREE.Matrix4(), d = new THREE.Vector3(), pl = [], NOP = THREE.Object3D.prototype.onBeforeRender, W = 300; let sun = null, kids = -1, far = null, eno = false, zp = -1, zm = 64, lj = null, dim = null; const cam0 = o.dyn.afterCam;
    o.dyn.afterCam = function () { if (!eno) { eno = true; for (const e of tv) if (e.h) e.m.layers.mask = e.k; h.userData.vse(); tv.length = R.length = 0; seen.clear(); kids = -1; btSpoji(o, BT_ENO2); lj = btOwn(() => btLjudje(o)); dim = btOwn(() => btDim(o)); btGrmi(o, true); return o.dyn.afterCam.apply(this, arguments); } if (cam0) cam0.apply(this, arguments);
      // (the live picture's room, js/world-zaslon.js: as many draws as its dearest so far and BT_ZR more, for the cars that come into the view between the two frames)
      const Z = o.dyn.zaslon, v = Z && Z.pC; if (v != null && v !== zp) { zm = v === Math.max(62, zp * 0.9) ? zm * 0.97 : Math.max(v, zm * 0.97); Z.pC = zp = zm + BT_ZR; } };
    const past = (b, p) => { const n = p.normal; return n.x * (n.x > 0 ? b.max.x : b.min.x) + n.y * (n.y > 0 ? b.max.y : b.min.y) + n.z * (n.z > 0 ? b.max.z : b.min.z) + p.constant < -1; };   // (all of the box outside)
    function take(m) {
      if (seen.has(m) || !m.isMesh || m.isInstancedMesh || m.isSkinnedMesh) return; seen.add(m); const kos = m.userData.btKosi;
      if (kos) { const g = m.geometry, q = { m, g, kos, ver: g.attributes.position.version, st: 0, len: kos.all.length, s0: 0, s1: kos.all.length, now: null }; R.push(q); m.onBeforeRender = () => { if (m.geometry === g) g.setDrawRange(q.st, q.len); }; m.onAfterRender = () => { if (m.castShadow) g.setDrawRange(q.s0, q.s1); }; return; }
      const g = m.geometry, P = g && g.attributes.position; if (!P || !P.array || P.isInterleavedBufferAttribute || g.isInstancedBufferGeometry || P.usage !== THREE.StaticDrawUsage || g.drawRange.count !== Infinity || g.drawRange.start || m.onBeforeRender !== NOP || !m.frustumCulled || Array.isArray(m.material) || m.layers.mask !== 1 || (o.fogOut && o.fogOut.has && o.fogOut.has(m)) || (Array.isArray(o.fogOut) && o.fogOut.includes(m))) return;
      const I = g.index, n = I ? I.count : P.count, gr = m.userData.btRuns; if (n < 900 && !gr) return; m.updateWorldMatrix(true, false); const B = [], v = new THREE.Vector3(); let off = null;
      if (gr) { off = gr.map((r) => r.s); off.push(n); for (const r of gr) B.push(r.b.clone().applyMatrix4(m.matrixWorld).expandByScalar(0.6)); }
      else for (let t = 0; t < n; t += W) { const b = new THREE.Box3(); for (let i = t; i < Math.min(n, t + W); i++) b.expandByPoint(v.fromBufferAttribute(P, I ? I.array[i] : i).applyMatrix4(m.matrixWorld)); B.push(b.expandByScalar(0.6)); }
      const q = { m, g, b: B, n, off, ver: P.version, st: 0, len: Infinity, s0: 0, s1: Infinity }; R.push(q); m.onBeforeRender = () => { if (m.geometry === g) g.setDrawRange(q.st, q.len); }; m.onAfterRender = () => { if (m.castShadow) g.setDrawRange(q.s0, q.s1); };
    }
    const run = (q, see) => { const B = q.b, at = (k) => q.off ? q.off[k] : Math.min(q.n, k * W); let i = 0, j = B.length - 1; while (i <= j && !see(B[i])) i++; if (i > j) return [0, 0]; while (!see(B[j])) j--; return [at(i), at(j + 1) - at(i)]; };
    const inS = (b) => { if (!S.intersectsBox(b)) return false; for (const p of pl) if (past(b, p)) return false; return true; }, inF = (b) => F.intersectsBox(b);
    // (the merged chunks: the index only refilled when another piece comes into the view or leaves it)
    const whole = (q) => { const { all } = q.kos, I = q.g.index; I.array.set(all); I.updateRange.count = all.length; I.needsUpdate = true; q.now = null; q.st = q.s0 = 0; q.len = q.s1 = all.length; q.g.setDrawRange(0, all.length); q.m.layers.mask = 1; };
    const fillK = (q, see, sees) => { const { all, off, b } = q.kos, n = b.length, two = q.m.castShadow, f = q.next || (q.next = new Uint8Array(n)); let ch = !q.now; for (let k = 0; k < n; k++) { f[k] = q.kos.on && !q.kos.on(k) ? 0 : (see(b[k]) ? 1 : 0) | (two && sees && sees(b[k]) ? 2 : 0); if (!ch && f[k] !== q.now[k]) ch = true; }
      if (ch) { const I = q.g.index, X = I.array; let w = 0; const put = (bit) => { for (let k = 0; k < n; k++) if (f[k] & bit) { let e = k + 1; while (e < n && f[e] & bit) e++; X.set(all.subarray(off[k], off[e]), w); w += off[e] - off[k]; k = e; } };
        put(1); q.st = 0; q.len = q.s0 = w; if (two) put(2); q.s1 = w - q.s0; if (w) { I.updateRange.count = w; I.needsUpdate = true; } q.next = q.now; q.now = f; }
      q.g.setDrawRange(two ? q.s0 : 0, two ? q.s1 : q.len); q.m.layers.mask = q.len || (two && q.s1) ? 1 : 0; };
    const h = btOwn(() => new THREE.Object3D()); h.name = 'batangas view'; h.isLOD = true; h.levels = []; h.autoUpdate = true; h.matrixAutoUpdate = false; h.userData.vse = () => { for (const q of R) if (q.kos) whole(q); else { q.g.setDrawRange(0, Infinity); q.m.layers.mask = 1; } if (far) far.whole(); };   // (three.js asks an LOD before what comes after it in the root: it is the root's first)
    h.update = (cam) => {
      if (lj) lj(); if (dim) dim();
      for (const e of tv) if (e.h) { e.h = false; e.m.layers.mask = e.k; }
      if (kids !== root.children.length) { kids = root.children.length; for (const c of root.children) if (c.name === 'rsFar' && !far) far = btDaljava(c); root.traverse(take); tv.length = 0; for (const c of root.children) if (BT_TV.has(c.name)) c.traverse((m) => { if (m.isMesh) tv.push({ m, h: false, k: 1 }); }); }
      if (!sun) sun = btSun(root); const e = cam.matrixWorld.elements, x = e[12], y = e[13], z = e[14], near = (b) => { const dx = Math.max(b.min.x - x, 0, x - b.max.x), dy = Math.max(b.min.y - y, 0, y - b.max.y), dz = Math.max(b.min.z - z, 0, z - b.max.z); return dx * dx + dy * dy + dz * dz < BT_GR * BT_GR && F.intersectsBox(b); };
      F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); pl.length = 0; const sh = !!(sun && sun.castShadow);
      if (sh) { sun.shadow.updateMatrices(sun); S.copy(sun.shadow.getFrustum()); d.subVectors(sun.target.position, sun.position); for (const p of F.planes) if (p.normal.dot(d) <= 0) pl.push(p); }
      for (const q of R) { const m = q.m; if (q.kos) { if (m.geometry !== q.g) continue; if (!q.kos.on && q.g.attributes.position.version !== q.ver) { if (q.now || !q.w) { whole(q); q.w = true; } } else fillK(q, q.kos.near ? near : inF, sh ? inS : null); continue; }
        if (m.geometry !== q.g || q.g.attributes.position.version !== q.ver) { q.st = q.s0 = 0; q.len = q.s1 = Infinity; q.g.setDrawRange(0, Infinity); m.layers.mask = 1; continue; }
        [q.st, q.len] = run(q, q.off ? near : inF); if (m.castShadow) { [q.s0, q.s1] = sh ? run(q, inS) : [0, 0]; q.g.setDrawRange(q.s0, q.s1); } m.layers.mask = q.len || (m.castShadow && q.s1) ? 1 : 0; }
      if (far) far.see(cam);
      const Z = o.dyn && o.dyn.zaslon; if (Z && cam === Z.cam) for (const e of tv) { e.h = true; e.k = e.m.layers.mask; e.m.layers.mask = 0; }
    };
    root.add(h); root.children.unshift(root.children.pop());
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    batangas: { ban: BT_BAN, at: BT_AT, nums: 13, numC: ['#ce1126', '#fff', '#fff'], shirts: BT_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.04, 1.06, 0.9], gravel: true, noVid: true,
      pitBox: [-175, 30, 1], pitGaps: [[-100, -90], [-80, -50]], pitTower: -40, after: btCut, mow: 0.2, mowB: 0, vg: BT_VG, edge: [1.15, 0.92, 1.1], wear: [0, 3600, 1.8],
      ground: (m, ownTex) => { BT_N.value = btOwn(() => ownTex(btNoiseTex())); BT_F.value = btOwn(() => ownTex(btFieldTex())); BT_K.value = btOwn(() => ownTex(btPixTex(btCrownPix, 256))); BT_T.value = API.LOD && API.LOD.tier === 0 ? null : btOwn(() => ownTex(btPixTex(btTuftPix, 256))); BT_M.value = btOwn(() => ownTex(btMaskTex())); btGround(m); }, curbTex: btCurbTex, barTone: btBarTone, paveC: [0.46, 0.44, 0.41], robKonec: 3,
      road: (i, o, k) => { const T = API.T, x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, P = BT_P; return P ? lerp(0.86, k, 0.55) + 0.05 * (P.n4(x * 0.8 + 12, z * 0.8 - 77) - 0.5) + 0.04 * (P.n3(x * 2.2 - 41, z * 2.2 + 8) - 0.5) : k; },   // (an old surface: the driven line fainter, blotches)
      // (the pit buildings on the right of the main straight, their garages: four buildings by OSM's outlines, 70, 10 and 80 m of garages, the small one
      // apart: btExtra; fainter mowing stripes; no farms by the circuit)
      pad: btPad, woods: BT_WOODS, extra: btExtra, lane: true, fl: { ph: PHZ }, ck: 2, postSh: false, mowStep: 2, wearCell: 512, lineCh: 2, tableEnkrat: true,   // (tableEnkrat: one set of braking boards a corner, none across another; ck: chunks twice as big: fewer draws where much of the circuit is in view; postSh, mowStep: the phone's budget, js/world-rbring.js)
      flags: { stand: [{ ph: 0.8, rb: 0.2 }, { ph: 0.7, tm: 0.15, rb: 0.15 }], ga: { ph: 0.8, tm: 0.2 }, camp: { ph: 0.85, tm: 0.15 }, pole: 'ph', podium: 'ph' },
      vid: [], poles: [-170, 30, -1], runoff: ['BATANGAS', 'ROSARIO', 'PILIPINAS'], straight: [-200, 300, -1],
      farm: { wall: [0.94, 0.92, 0.86], roof: [0.6, 0.3, 0.2], end: [0.9, 0.88, 0.82], barn: [0.55, 0.45, 0.35], barnRoof: [0.6, 0.3, 0.2], barnEnd: [0.52, 0.42, 0.32] },
      tvSkip: [3, 5, 9, 12], recov: [0, 7, 12], photo: [0, 2, 7, 10, 12], jets: [PH[0], [0.97, 0.97, 0.97], PH[1]],   // (TV towers at the big corners, not at the second parts of the double corners)
      // (the mown verge inside the barriers: dried in patches as the land, its stripes kept; the row's last point is half the land's colour already)
      verge: (cols, pr, nb, i, side) => { const T = API.T; for (let k = 0; k <= nb + 1; k++) { const o = side * pr[k][0]; cols[k] = btDry(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, cols[k].slice(), k > nb ? 0.45 : 0.9); } },
      colMod: (P) => {   // the plateau of Batangas in a dry spell: the grass mixed, green with brown, dried patches (by the track too), darker and lighter in patches, the sugar cane's yellow-green in the open fields away from the track, the red-brown earth bare in a few patches
        BT_P = P;
        return (x, z, c, dd) => {
          const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.95 + (n - 0.5) * 0.16 + (m - 0.5) * 0.1;
          const fm = nrLCf(x, z, 0), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), far = sstep(10, 30, dd == null ? 99 : dd), v = 0.92 + 0.12 * m;
          c[0] *= k * 1; c[1] *= k * 0.85; c[2] *= k * 0.95;
          const cane = sstep(0.45, 0.7, P.n3(x * 0.35 + 90, z * 0.35 - 40)) * fm * far;   // (the sugar cane's fields: yellow-green)
          if (cane > 0) { const q = sstep(0.3, 0.75, P.n1(x * 0.9 - 210, z * 0.9 + 75));
            c[0] = lerp(c[0], lerp(1.05, 1.25, q) * v, cane * 0.8); c[1] = lerp(c[1], lerp(0.92, 1, q) * v, cane * 0.8); c[2] = lerp(c[2], lerp(0.95, 1.1, q) * v, cane * 0.8); }
          const red = sstep(0.72, 0.86, P.n1(x * 1.3 + 40, z * 1.3 - 510)) * fm * far * 0.6;   // (the red-brown earth bare in a few patches)
          if (red > 0) { c[0] = lerp(c[0], 1.7 * v, red); c[1] = lerp(c[1], 1.0 * v, red); c[2] = lerp(c[2], 0.85 * v, red); }
          btDry(x, z, c, 0.9 * (1 - cane));
          if (sc > 0) { const t = sc * 0.4; c[0] = lerp(c[0], 0.9 * v, t); c[1] = lerp(c[1], 1.1 * v, t); c[2] = lerp(c[2], 0.75 * v, t); }
          if (se > 0) { const t = se * 0.85 * far; c[0] = lerp(c[0], 1.7 * v, t); c[1] = lerp(c[1], 1.22 * v, t); c[2] = lerp(c[2], 2.2 * v, t); }
        };
      } },
  });
  if (World.peopleSteps) {   // (the stands come after the build)
    const base = World.peopleSteps;
    World.peopleSteps = function* (o) {
      const res = yield* base.call(this, o), T = World.api && World.api.T;
      if (o && o.root && T && T.def && T.def.id === 'batangas') {
        let W = null; const st = []; o.root.traverse((q) => { if (q.name === 'standSteps') st.push(q.material); else if (!W && q.material && q.material.userData && q.material.userData.btWet) W = q.material.userData.btWet; });
        const K = Tex.STAND_KIT, cloth = [1 - K.awning[1] / K.H - 1e-4, 1 - K.awning[0] / K.H + 1e-4];
        o.root.traverse((q) => { if (q.name === 'standSteps') { btLope(q.geometry); btStrehe(q.geometry, 2, cloth); } });
        if (W) st.forEach((m) => btPave(m, W));   // (the same wetness as the ground's)
      }
      return res;
    };
  }
  World.keep('NR', 'batangas');   // (its grids kept between its builds; World.build frees the others')
  // (the big screen's live picture: the cheap one of js/world-zaslon.js, the followed car and those by it, only while the frame has room for it, else the standings)
  World.ext.batangas = function* (scene, tex, opts) { const z = API.T && API.T.def && API.T.def.zaslon; if (z && !z.cars) z.cars = 4; const o = yield* World.ext.rbring(scene, tex, opts); btMaterials(o); btGozd(o); btGrmi(o); btSpoji(o); btPogled(o); return o; };   // (the shared builder: js/world-rbring.js)
})();
