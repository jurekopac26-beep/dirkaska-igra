/* =========================================================================
   WORLD — Sepang, Malezija (theme 'sepang'): the circuit among the oil palm estates south of Kuala Lumpur, its own parts on the shared
   builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.sepang) goes on API.rbLook;
   World.ext.sepang builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A13), the track: docs/proge/sepang.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.fl, LK.colMod): the trees of the lowlands of Selangor (the oil palms of the
   estates, young and grown, the wide rain trees and the secondary growth on the circuit's grounds: spTreeGeo), the lawns lush green, the
   service roads round the circuit (def.sk.svc: OpenStreetMap) as plain asphalt on the ground, the buildings by the circuit (def.sk.bld:
   OpenStreetMap), the lone trees (def.sk.tr: OpenStreetMap: palms in the courtyard of the big grandstand, broadleaved trees along the
   roads), the further surroundings (def.okolica: OpenStreetMap, tools/sepang/okolica.py: spOkolica), the Malaysian flag among the fans' flags (World.flagMesh's grid and emblems), navy and gold turn numbers, sand-coloured gravel traps
   in the mown grass where the map has them (LK.gravel; def.gravelStrips, runoffGrass). Only place names on its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, IChunks, RB, TAU, box, clamp, cone, cyl, ico, lerp, nrGround, nrLCf, nrLump, nrNear, nrShade, rng, sstep, vary } = API;
  // the text boards: place names (the district, the state, the country, the towns round the circuit, the federal capital next door), the
  // grandstands' names (def.stands), the start line's (Malay), the DRS boards
  const SP_BAN = [['SEPANG', '#0b1f6b', '#fff', '#f5c400'], ['SELANGOR', '#c8102e', '#fff', '#f5c400'], ['MULA · TAMAT', '#16181c', '#fff', '#c8102e'], ['MALAYSIA', '#0b1f6b', '#f5c400', '#c8102e'],
    ['PUTRAJAYA', '#7a1f2b', '#fff', '#f5c400'], ['BANTING', '#0f5a3a', '#fff', '#fff'], ['NILAI', '#0b1f6b', '#fff', '#c8102e'], ['DENGKIL', '#0f5a3a', '#fff', '#f5c400'],
    ['SALAK TINGGI', '#c8102e', '#fff', '#fff'], ['DRS', '#101114', '#fff', '#39c84a']];
  const SP_AT = { num: 0, brake: 15, ban: 18, rbr: 18, spielberg: 19 };   // atlas cells: the 15 turn numbers, the braking boards, the banners
  const SP_SHIRTS = [[0.86, 0.1, 0.12], [0.96, 0.96, 0.94], [0.05, 0.13, 0.45], [0.99, 0.79, 0.06], [0.13, 0.13, 0.15], [0.84, 0.08, 0.12], [0.2, 0.34, 0.66], [0.93, 0.93, 0.9],
    [0.45, 0.47, 0.5], [0.98, 0.55, 0.1], [0.18, 0.5, 0.32], [0.1, 0.55, 0.7]];   // the fans' shirts in the heat: lots of red and white, navy, yellow, black, a few orange, green and teal
  // the Malaysian flag: 14 red and white stripes, the blue canton over the upper 8 and half the length with the yellow crescent and 14-pointed
  // star (World.flagMesh's grid and emblems, look.sym, as assets/flags/malaysia.svg): in the canton's height C (8/14 of the flag's) and length K
  // (in the flag's height: half a cloth 1.5 times as long as high), the crescent between the circles of 3/8 C round 0.411 K from the pole and of
  // 1/3 C 0.0835 C further on, the star 5/16 C out and 1/8 C in round 0.625 K, a point up
  const MY = ((r, w, b, y) => {
    const C = 8 / 14, K = 0.75, vs = [], rows = [];
    for (let k = 0; k <= 14; k++) vs.push(k / 14);
    for (let k = 0; k < 14; k++) { const st = k % 2 ? w : r; rows.push([k < 8 ? b : st, st]); }
    return { grid: [[0, 0.5, 1], vs, rows], sym: [['moon', y, 0.411 * K, C / 2, 0.375 * C, 0.0835 * C, C / 3], ['star', y, 0.625 * K, C / 2, 0.3125 * C, 0.125 * C, 14, -Math.PI / 2]] };
  })([0.8, 0.06, 0.12], [0.96, 0.96, 0.95], [0.03, 0.1, 0.42], [1, 0.8, 0.0]);

  // ---- the trees (unit height 1, instanced; LK.woods): 0 an oil palm (a stout trunk, a fountain of long fronds arching out and down, folded
  //      along their ribs, both faces: the crowns are seen from below), 1 a rain tree (a short trunk, a wide umbrella of soft lumps), 2 a tree
  //      of the secondary growth (a round dark crown; squat: a bush); far from the road (k >= 3) plainer ----
  function spTreeGeo(kind, far) {
    const g = new GB(), R = rng(9131 + kind * 7 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      const top = 0.6, n = far ? 6 : 9;
      cyl(g, 0, -0.02, 0, 0.036, top + 0.04, far ? 3 : 5, [0.35, 0.3, 0.21], null, 0.03);
      for (let k = 0; k < n; k++) {
        const a = (k + R() * 0.4) / n * TAU, up = k % 3 === 0, ca = Math.cos(a), sa = Math.sin(a), L = (up ? 0.36 : 0.5) * (0.9 + R() * 0.15), w = 0.075 + R() * 0.015;
        const b = [ca * 0.025, top, sa * 0.025], m = [ca * L * 0.48, top + (up ? 0.24 : 0.13), sa * L * 0.48], t = [ca * L, top + (up ? 0.36 : -0.1 - R() * 0.12), sa * L];
        const pl = [m[0] - sa * w, m[1] - 0.05, m[2] + ca * w], pr = [m[0] + sa * w, m[1] - 0.05, m[2] - ca * w];   // (the leaflets either side, lower: the frond folded along its rib)
        const old = !up && k === n - 1, cU = old ? [0.47, 0.39, 0.18] : vary(up ? [0.26, 0.37, 0.16] : [0.2, 0.3, 0.13], R, 0.08), cD = old ? [0.42, 0.36, 0.18] : [cU[0] * 1.15 + 0.03, cU[1] * 1.1 + 0.02, cU[2] * 1.05];
        const below = [m[0], m[1] - 1, m[2]], above = [m[0], m[1] + 1, m[2]], tris = far ? [[b, pl, t], [b, t, pr]] : [[b, pl, m], [b, m, pr], [pl, t, pr]];
        for (const [p, q, r] of tris) { g.triO(p, q, r, cU, below); g.triO(p, q, r, cD, above); }
      }
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.045, 0.46, far ? 3 : 5, [0.36, 0.31, 0.25], null, 0.035);
      ico(g, 0, 0.68, 0, 0.44, 0.5, [0.21, 0.335, 0.13], R, far ? 0.14 : 0.22);
      if (!far) { nrLump(g, 0.22, 0.72, 0.1, 0.26, 0.55, [0.24, 0.365, 0.15], R, 0.2); nrLump(g, -0.2, 0.74, -0.14, 0.24, 0.55, [0.19, 0.31, 0.12], R, 0.2); }
    } else {
      cyl(g, 0, -0.02, 0, 0.05, 0.32, 3, [0.32, 0.28, 0.22], null, 0.035);
      ico(g, 0, 0.58, 0, 0.43, 0.7, [0.16, 0.3, 0.12], R, 0.28);
      if (!far) nrLump(g, 0.15, 0.68, 0.1, 0.24, 0.7, [0.19, 0.34, 0.13], R, 0.3);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // ---- the lone trees by the road (within SP_BLIZU m), looked down on from the chase camera: 0 an oil palm with the stubs of its cut fronds up the
  //      trunk and a fuller fountain of fronds, 1 a rain tree (Samanea saman, the broad umbrella planted along Malaysian roads): a short trunk that
  //      forks low into spreading limbs, the crown a flat umbrella of many clumps with the light between them, a ragged rim of leaf sprays ----
  const SP_BLIZU = 62, SP_BLIZU_GOZD = 40;   // (the lone trees, the woods' trees: many more of these)
  function spClump(g, cx, cy, cz, r, sy, col, R) {   // the upper face of a clump of leaves (28 faces): the top sunlit, the rim ragged, dark and a little drooping
    const n = 7, in0 = [cx, cy - r, cz], a0 = R() * TAU, top = [cx + (R() - 0.5) * r * 0.3, cy + r * sy, cz + (R() - 0.5) * r * 0.3], A = [], B = [], Na = [], Nb = [], Ca = [], Cb = [];
    const sh = (k) => [col[0] * k * (1 + 0.12 * (k - 0.8)), col[1] * k, col[2] * k * 0.96];
    for (let i = 0; i < n; i++) {
      const a = a0 + (i + (R() - 0.5) * 0.4) / n * TAU, b = a0 + (i + 0.5 + (R() - 0.5) * 0.4) / n * TAU, q = r * (0.5 + R() * 0.16), u = r * (0.84 + R() * 0.32);
      A.push([cx + Math.cos(a) * q, cy + r * sy * (0.66 + R() * 0.22), cz + Math.sin(a) * q]); B.push([cx + Math.cos(b) * u, cy - r * sy * (0.1 + R() * 0.35), cz + Math.sin(b) * u]);
      Na.push([Math.cos(a) * 0.42, 0.9, Math.sin(a) * 0.42]); Nb.push([Math.cos(b) * 0.85, 0.5, Math.sin(b) * 0.85]); Ca.push(sh(0.94 + R() * 0.26)); Cb.push(sh(0.52 + R() * 0.2));
    }
    const ct = sh(1.24), up = [0, 1, 0];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n;
      g.triON(top, A[i], A[j], up, Na[i], Na[j], in0, ct, Ca[i], Ca[j]); g.triON(A[i], B[i], A[j], Na[i], Nb[i], Na[j], in0, Ca[i], Cb[i], Ca[j]); g.triON(A[j], B[i], B[j], Na[j], Nb[i], Nb[j], in0, Ca[j], Cb[i], Cb[j]); g.sen.push(...top, ...B[i], ...B[j]); }
  }
  function spLimb(g, a, b, r0, r1, col) {   // a limb from a to b, three sides
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz) || 1, h = Math.hypot(dx, dz) || 1, u = [-dz / h, 0, dx / h], v = [-dy * dx / (h * l), h / l, -dy * dz / (h * l)], inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const P = (o, r, k) => { const t = k / 3 * TAU + 0.5, c = Math.cos(t) * r, s = Math.sin(t) * r; return [o[0] + u[0] * c + v[0] * s, o[1] + u[1] * c + v[1] * s, o[2] + u[2] * c + v[2] * s]; };
    for (let k = 0; k < 3; k++) g.quadO(P(a, r0, k), P(b, r1, k), P(b, r1, k + 1), P(a, r0, k + 1), col, inn);
  }
  function spNearGeo(kind) {
    const g = new GB(), R = rng(9171 + kind); g.sen = [];   // (sen: the triangles of its shadow, the same outline in a third of the corners: spSencaBl)
    for (let k = 0; k < 3; k++) { const P = (q, y, r) => [Math.cos(q / 3 * TAU) * r, y, Math.sin(q / 3 * TAU) * r], h = kind ? 0.55 : 0.6, b = P(k, 0, 0.04), c = P(k + 1, 0, 0.04), d = P(k + 1, h, 0.03), e = P(k, h, 0.03); g.sen.push(...b, ...c, ...d, ...b, ...d, ...e); }
    if (kind === 0) {
      const top = 0.6, BR = [0.33, 0.28, 0.19], n = 13;
      cyl(g, 0, -0.02, 0, 0.034, top + 0.04, 6, BR, null, 0.03);
      for (let k = 0; k < 11; k++) { const a = k * 2.4, y = 0.05 + k * 0.05, c = Math.cos(a), s = Math.sin(a), w = 0.018; g.triO([c * 0.026 - s * w, y, s * 0.026 + c * w], [c * 0.026 + s * w, y, s * 0.026 - c * w], [c * 0.062, y + 0.05, s * 0.062], k % 4 === 1 ? [0.2, 0.32, 0.11] : [0.41, 0.34, 0.22], [0, y - 0.1, 0]); }   // (the stubs, a fern growing on some)
      for (let k = 0; k < n; k++) {
        const lay = k % 3, a = k * 2.4 + R() * 0.3, ca = Math.cos(a), sa = Math.sin(a), L = [0.34, 0.47, 0.52][lay] * (0.9 + R() * 0.18), w = 0.062 + R() * 0.014, ym = [0.25, 0.17, 0.08][lay], yt = [0.3, 0.08, -0.13][lay] - R() * 0.06;
        const at = (t, y, o, d) => [ca * L * t - sa * o, top + y - d, sa * L * t + ca * o], b = at(0.04, 0, 0, 0), m = at(0.45, ym, 0, 0), q = at(0.8, lerp(ym, yt, 0.5) + 0.02, 0, 0), t = at(1, yt, 0, 0);
        const old = k === 5 || k === 11, cU = old ? [0.36, 0.29, 0.17] : vary((spNizka() ? [[0.3, 0.355, 0.21], [0.26, 0.315, 0.185], [0.23, 0.285, 0.165]] : [[0.32, 0.43, 0.2], [0.28, 0.385, 0.18], [0.25, 0.35, 0.165]])[lay], R, 0.08), cT = [cU[0] * 1.16, cU[1] * 1.12, cU[2] * 1.1], below = [m[0], m[1] - 1, m[2]];
        for (const sd of [-1, 1]) { const p = at(0.36, ym, sd * w, 0.05), r = at(0.78, lerp(ym, yt, 0.5), sd * w * 0.9, 0.06); g.triO(b, p, m, cU, below); g.triO(m, p, r, cT, below); g.triO(m, r, q, cU, below); g.triO(q, r, t, cT, below); g.sen.push(...b, ...p, ...r, ...b, ...r, ...t); }
        g.triO(b, at(0.4, ym, -w, 0.055), at(0.4, ym, w, 0.055), [cU[0] * 0.7, cU[1] * 0.7, cU[2] * 0.7], [m[0], m[1] + 1, m[2]]);
      }
    } else {
      const BK = [0.4, 0.34, 0.27], BL = [0.34, 0.29, 0.22], K = 5, y0 = 0.2;
      cyl(g, 0, -0.03, 0, 0.056, 0.09, 6, BK, null, 0.036); cyl(g, 0, 0.06, 0, 0.036, y0 - 0.05, 6, BK, null, 0.032);
      for (let k = 0; k < K; k++) { const a = (k + (R() - 0.5) * 0.4) / K * TAU, c = Math.cos(a), s = Math.sin(a), d = 0.15 + R() * 0.05, e = [c * d, 0.45 + R() * 0.05, s * d]; spLimb(g, [c * 0.012, y0, s * 0.012], e, 0.024, 0.015, BL); spLimb(g, e, [c * (d + 0.15), 0.62, s * (d + 0.15)], 0.014, 0.006, BL); }
      const gr = [[0.23, 0.335, 0.125], [0.27, 0.375, 0.145], [0.195, 0.3, 0.115], [0.3, 0.39, 0.165]];   // (a dusty, olive green: a fresh one shone out of the lawns)
      for (let k = 0; k < 7; k++) { const a = (k + (R() - 0.5) * 0.35) / 7 * TAU, d = 0.31 + R() * 0.07; spClump(g, Math.cos(a) * d, 0.64 + R() * 0.06, Math.sin(a) * d, 0.165 + R() * 0.04, 0.62, vary(gr[k % 4], R, 0.06), R); }
      for (let k = 0; k < 4; k++) { const a = (k + R() * 0.5) / 4 * TAU + 0.4, d = 0.13 + R() * 0.04; spClump(g, Math.cos(a) * d, 0.75 + R() * 0.05, Math.sin(a) * d, 0.17 + R() * 0.03, 0.68, vary(gr[(k + 1) % 4], R, 0.06), R); }
      for (let k = 0; k < 12; k++) { const a = k / 12 * TAU + R() * 0.25, d = 0.43 + R() * 0.05, c = Math.cos(a), s = Math.sin(a), w = 0.03 + R() * 0.02, y = 0.6 + R() * 0.07; g.triO([c * d - s * w, y + 0.03, s * d + c * w], [c * d + s * w, y + 0.03, s * d - c * w], [c * (d + 0.09), y - 0.03, s * (d + 0.09)], vary(gr[k % 4], R, 0.1), [c * d, y - 1, s * d]); g.sen.push(c * d - s * w, y + 0.03, s * d + c * w, c * d + s * w, y + 0.03, s * d - c * w, c * (d + 0.09), y - 0.03, s * (d + 0.09)); }   // (the rim's sprays)
    }
    const geo = g.geometry(); geo.computeBoundingSphere(); geo.userData.senca = new Float32Array(g.sen); return geo;
  }
  // on the land cover (0 the lawns and the grass, 1 the oil palms, 2 the other trees, 3 the car parks and the town): the estates' palms in
  // blocks of one age (the noise: replanted blocks young and low, the others grown), a few trees of the secondary growth along them; on the
  // circuit's grounds palms, rain trees and the dark secondary growth (bushes in its clearings); lone rain trees and palms on the lawns
  let spOdprto = null, spPick = null, spIzbran = null, spMokro = null;   // (the ground's mesh of the world now building, open until its trees stand: spObcestje; the tree just picked: its crown for the leaves under it, its kind and size; the water on the lawns, spVoda)
  const SP_WOODS = {
    n: 3, geo: (k) => spTreeGeo(k % 3, k >= 3), cr: [0.34, 0.42, 0.4], p: [0.006, 0.5, 0.42, 0.015],
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R(), r3 = R(); let sp;
      if (cl === 1) sp = r < 0.93 ? 0 : r < 0.97 ? 2 : 1;
      else if (cl === 2) sp = r < 0.3 ? 0 : r < 0.6 ? 1 : 2;
      else sp = r < 0.45 ? 1 : r < 0.8 ? 0 : 2;
      if (sp === 0) {
        const young = cl === 1 && API.NR.n1(x * 0.8 + 77, z * 0.8 - 31) < 0.32, h = (young ? 4 + r2 * 2.5 : 8.5 + r2 * 4.5) * (far ? 1.04 : 1);
        const wp = h * (young ? 1.3 + r3 * 0.2 : 0.8 + r3 * 0.18); spPick = null; spIzbran = far ? null : [0, h, wp]; return [0, h, wp];
      }
      const bush = sp === 2 && cl === 2 && r3 < 0.5;
      let h = sp === 1 ? 11 + r2 * 7 : bush ? 2 + r2 * 2 : 7 + r2 * 5; if (far) h *= 1.06;
      const wd = h * (sp === 1 ? 1.0 + r3 * 0.3 : bush ? 1.3 + r3 * 0.3 : 0.8 + r3 * 0.2); spPick = far || bush || sp === 0 || cl === 1 ? null : [x, z, wd * 0.4]; spIzbran = !far && sp === 1 ? [1, h, wd] : null;
      return [sp, h, wd];
    },
    // (asked last, just before the tree is planted: its place kept for the leaves under it, spSence; a palm or a rain tree by the road is left
    // out here and planted as the near one instead, spNearGeo, in konec)
    skip(x, z) {
      if (spPick && spOdprto) spOdprto.krosnje.push(spPick); const b = spIzbran; spPick = spIzbran = null; if (!b || !spOdprto) return false;
      const nn = nrNear(x, z); if (nn.i < 0 || nn.dd >= SP_BLIZU_GOZD) return false; spOdprto.bliznja.push([x, z, ...b]); return true;
    },
    done() { if (spOdprto) spOdprto.konec(); spOdprto = null; },
  };

  // the height of what lies on top at a point: the terrain, or the builder's grass verge over it from the barrier to 3.2 m past it (rbVerge's last
  // two rows, between two samples of the track; the asphalt laid on the terrain alone was under that grass)
  function spTop(x, z) {
    const y = nrGround(x, z), T = API.T, nn = nrNear(x, z), i = nn.i, d = nn.d, sd = nn.lat > 0 ? 1 : -1; if (i < 0) return y;   // (nrNear's result is one object, written over by the next call)
    const N = T.px.length, bar = i => sd > 0 ? T.br[i] : T.bl[i]; if (d > bar(i) + 3.3 || d < bar(i)) return y;
    const u = ((x - T.px[i]) * T.nz[i] - (z - T.pz[i]) * T.nx[i]) / T.ds, j = (i + (u > 0 ? 1 : N - 1)) % N;
    const h = i => { const b = bar(i), at = (o, k) => Math.max(T.hy[i] - k, nrGround(T.px[i] + T.nx[i] * sd * o, T.pz[i] + T.nz[i] * sd * o) + 0.06); return lerp(at(b + 0.8, 0.16), at(b + 3.2, 0.4), clamp((d - b - 0.8) / 2.4, 0, 1)); };
    return Math.max(y, lerp(h(i), h(j), clamp(Math.abs(u), 0, 1)));
  }

  // the points of a road's axis, more where the terrain between two rows comes within 3 cm of the asphalt (lift over it) or falls 12 cm more
  // away from it: the piece halved, down to 0.75 m (a bank under a flat 8 m piece came through the road and cut it into pieces)
  function spFit(pts, hw, lift) {
    const at = (a, b, t, o) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return spTop(a[0] + dx * t - dz / l * o, a[1] + dz * t + dx / l * o); };
    for (let q = 0; q + 1 < pts.length;) {
      const a = pts[q], b = pts[q + 1]; let bad = false;
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 1.5) for (const o of [-hw, 0, hw]) { const y0 = at(a, b, 0, o), y1 = at(a, b, 1, o); for (const t of [0.25, 0.5, 0.75]) { const e = at(a, b, t, o) - lerp(y0, y1, t); if (e > lift - 0.03 || e < -0.12) bad = true; } }
      if (bad) pts.splice(q + 1, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); else q++;
    }
  }

  // a row across a road: where the terrain between two of its points comes within 4 cm of the asphalt (a crease of the grid), both up, 20 cm at most
  function spCrease(row) {
    for (let j = 0; j + 1 < row.length; j++) {
      const a = row[j], b = row[j + 1]; let e = 0; if (Math.hypot(b[0] - a[0], b[2] - a[2]) < 1) continue;
      for (const t of [0.25, 0.5, 0.75]) e = Math.max(e, spTop(lerp(a[0], b[0], t), lerp(a[2], b[2], t)) + 0.04 - lerp(a[1], b[1], t));
      if (e > 0) { e = Math.min(e, 0.2); a[1] += e; b[1] += e; }
    }
  }
  // ---- the materials seen from close by (round 5): four textures of its own, computed pixel by pixel (a DataTexture: a canvas multiplies its
  //      colour by the alpha and leaves dark fringes), made for a build and freed with it (o.out.ownTex) ----
  const spSum = (P, seed) => { const r = rng(seed), g = new Float32Array(P * P); for (let i = 0; i < g.length; i++) g[i] = r();   // (value noise repeating every P cells)
    return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), u = sstep(0, 1, x - xi), v = sstep(0, 1, y - yi), q = (a, b) => g[((b % P + P) % P) * P + (a % P + P) % P]; return lerp(lerp(q(xi, yi), q(xi + 1, yi), u), lerp(q(xi, yi + 1), q(xi + 1, yi + 1), u), v); }; };
  const spSlika = (w, h, f, an) => { const d = new Uint8Array(w * h * 4); for (let j = 0, o = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = f(i, j); for (let k = 0; k < 4; k++) d[o++] = clamp(c[k] === undefined ? 255 : c[k], 0, 255); }
    const t = new THREE.DataTexture(d, w, h, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = an || 4; t.needsUpdate = true; return t; };
  // cracks: random walks drawn into a w x h field that repeats, dark 1 .. 0 away from the line
  const spRazpoke = (w, h, seed, L) => { const F = new Float32Array(w * h), R = rng(seed);
    const pika = (x, y, r, a) => { for (let j = Math.floor(y - r - 1); j <= y + r + 1; j++) for (let i = Math.floor(x - r - 1); i <= x + r + 1; i++) { const q = a * clamp(r + 1 - Math.hypot(i - x, j - y), 0, 1), o = ((j % h + h) % h) * w + (i % w + w) % w; if (q > F[o]) F[o] = q; } };
    const hod = (x, y, a, n, r, k, veja) => { for (let q = 0; q < n; q++) { pika(x, y, r, k); a += (R() - 0.5) * 0.55; x += Math.cos(a) * 1.5; y += Math.sin(a) * 1.5; if (veja && R() < veja) hod(x, y, a + (R() < 0.5 ? -1 : 1) * (0.7 + R() * 0.8), n * (0.2 + R() * 0.3), r * 0.7, k * 0.85, 0); } };
    L(hod, R); return F; };
  const spTex = {
    // the traps' stones, 2.5 m: river gravel of 2-5 cm lying close, pale, each its own tone, dark in the gaps between them (no ripples: the shared sand has them)
    prod() {
      const W = 256, a = spSum(5, 5251), b = spSum(18, 5252), R = rng(5253), K = new Float32Array(W * W), T = new Float32Array(W * W).fill(0.8);
      for (let q = 0; q < 5200; q++) { const x = R() * W, y = R() * W, r = 1.1 + R() * R() * 2, t = 0.9 + R() * 0.17, e = 0.8 + R() * 0.45;
        for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { const d = Math.hypot(i * e, j / e) / r; if (d < 1) { const o = ((Math.floor(y) + j + W) % W) * W + (Math.floor(x) + i + W) % W; K[o] = 0.78 + 0.22 * Math.sqrt(1 - d * d) - 0.03 * (i + j) / r; T[o] = t; } } }
      return spSlika(W, W, (i, j) => { const o = j * W + i, k = 248 * (K[o] || 0.72) * T[o] * (0.98 + 0.06 * (a(i / W * 5, j / W * 5) - 0.5) + 0.08 * (b(i / W * 18, j / W * 18) - 0.5)); return [k, k * 0.98, k * 0.93]; }, 8);
    },
    // an old service road, 5 m across and 32 m along: weathered grey, the stones of the mix worn bare in the two wheel tracks, a little red-brown soil washed over
    // its edges, which crumble into the grass (alpha), a sealed crack or two and a net of open ones by the edge
    cesta() {
      const W = 256, H = 1024, a = spSum(8, 5101), b = spSum(32, 5102), c = spSum(64, 5103), R = rng(5104);
      const tar = spRazpoke(W, H, 5105, (hod, R) => { hod(60, 40, 1.5, 190, 0.7, 1, 0.006); hod(14, 700, 0.1, 150, 0.7, 1, 0); });
      const mreza = spRazpoke(W, H, 5106, (hod, R) => { for (let q = 0; q < 26; q++) hod(196 + R() * 34, 190 + R() * 90, R() * 6.3, 18, 0.2, 0.8, 0.06); });
      return spSlika(W, H, (i, j) => {
        const u = i / W, v = j / H, n = a(u * 8, v * 48), m = b(u * 32, v * 192), f = c(u * 64, v * 384), kol = Math.exp(-(((u - 0.32) / 0.075) ** 2)) + Math.exp(-(((u - 0.68) / 0.075) ** 2)), rob = Math.min(u, 1 - u) * 5 - 0.1;   // (m from the edge)
        let k = 0.85 + 0.12 * n + 0.13 * (m - 0.5) + 0.12 * kol + (R() - 0.5) * 0.17; if (R() < 0.05 + 0.07 * kol) k += 0.28 * R(); if (R() < 0.05) k -= 0.22 * R();
        const o = j * W + i; k *= 1 - 0.5 * tar[o] * (0.7 + 0.3 * f); k *= 1 - 0.55 * mreza[o];
        const z = clamp(1.15 - rob / (0.14 + 0.42 * n) + (f - 0.5) * 0.9, 0, 1) * 0.5, q = 0.88 + 0.24 * f + (R() - 0.5) * 0.14;   // (the soil on it)
        return [lerp(98 * k, 126 * q, z), lerp(97 * k, 98 * q, z), lerp(93 * k, 72 * q, z), rob < -0.02 + 0.3 * (m * 0.6 + n * 0.6 - 0.35) + (f - 0.5) * 0.1 ? 0 : 255];
      }, 8);
    },
    // the soil by the road, 2.3 m: clods and small stones, laterite; alpha: how high the ground stands there (spTla: where the grass wins)
    zemlja() {
      const W = 256, a = spSum(6, 5201), b = spSum(20, 5202), c = spSum(56, 5203), R = rng(5204), K = new Float32Array(W * W), T = new Float32Array(W * W);
      for (let q = 0; q < 420; q++) { const x = R() * W, y = R() * W, r = 0.9 + R() * R() * 4.2, t = 0.7 + R() * 0.75, e = 0.7 + R() * 0.6; for (let j = -6; j <= 6; j++) for (let i = -6; i <= 6; i++) { const d = Math.hypot(i * e, j / e) / r; if (d < 1) { const o = ((Math.floor(y) + j + W) % W) * W + (Math.floor(x) + i + W) % W; K[o] = Math.sqrt(1 - d * d); T[o] = t * (1 - 0.35 * (j / r)); } } }   // (stones, lit from one side)
      return spSlika(W, W, (i, j) => { const u = i / W, v = j / W, n = a(u * 6, v * 6), m = b(u * 20, v * 20), f = c(u * 56, v * 56), o = j * W + i, s = K[o]; let k = 0.62 + 0.3 * n + 0.42 * (m - 0.5) + 0.36 * (f - 0.5) + 0.2 + (R() - 0.5) * 0.12;
        const e = [212 * k, 194 * k, 164 * k]; if (s > 0) { const t = T[o]; e[0] = lerp(e[0], 216 * t, 0.8); e[1] = lerp(e[1], 206 * t, 0.8); e[2] = lerp(e[2], 188 * t, 0.8); }
        return [e[0], e[1], e[2], 255 * clamp(0.5 + (n - 0.5) * 0.75 + (m - 0.5) * 0.7 + (f - 0.5) * 0.5 - s * 0.3, 0.04, 0.96)]; }, 8);
    },
    // the walls: the lowest quarter of the picture ribbed metal sheet (the halls), the next one render, the upper half roofs, each from the foot (v 0) to the eaves; 4 m across.
    // The rain of the lowlands draws black streaks of algae down from the eaves and splashes the red soil up the foot
    stena() {
      const W = 512, H = 1024, h = H / 4, a = spSum(8, 5301), b = spSum(48, 5302), c = spSum(128, 5303), R = rng(5304), P = new Float32Array(W);
      for (let q = 0; q < 26; q++) { const x = R() * W, r = 2 + R() * 9, k = 0.3 + R() * 0.7; for (let i = -24; i <= 24; i++) P[(Math.floor(x) + i + W) % W] = Math.max(P[(Math.floor(x) + i + W) % W], k * Math.exp(-((i / r) ** 2))); }
      const pl = Array.from({ length: 16 }, () => 0.94 + R() * 0.1), Q = new Float32Array(W);
      for (let q = 0; q < 30; q++) { const x = R() * W, r = 1.5 + R() * 6, k = 0.3 + R() * 0.7; for (let i = -18; i <= 18; i++) Q[(Math.floor(x) + i + W) % W] = Math.max(Q[(Math.floor(x) + i + W) % W], k * Math.exp(-((i / r) ** 2))); }
      return spSlika(W, H, (i, j) => { if (j >= W) {   // a roof of ribbed sheets, 8 m of its length, from the eaves (v 0.5) to the ridge (v 1): the sheets' laps, a row of screws, dirt washed down the ribs and gathered at the eaves, algae
          const v = clamp((j - W - 3) / (W - 6), 0, 1), u = i / W, n = a(u * 8, v * 4), m = b(u * 48, v * 24), f = c(u * 128, v * 64), g = (i % 16) / 16, sh = Math.floor(i / 64), y = (v * 3 + (sh & 1) * 0.06) % 1;
          let k = pl[sh + (Math.floor(v * 3) & 1) * 8] * (0.97 + 0.12 * (n - 0.5) + 0.06 * (f - 0.5) + (R() - 0.5) * 0.03); k *= g < 0.16 ? 0.78 : g < 0.32 ? 1.06 : 1; if (i % 64 < 2) k *= 0.72; if (y < 0.012) k *= 0.6; else if (y < 0.03 && i % 16 > 12) k *= 0.8;
          const t = clamp(Q[i] * (0.25 + 0.75 * (1 - v)) * (0.35 + 0.6 * m) * 0.42 + 0.2 * sstep(0.62, 0.95, n + (m - 0.5) * 0.5) + 0.3 * sstep(0.12, 0, v) * m, 0, 0.36); return [255 * lerp(k, 0.36, t), 255 * lerp(k, 0.36, t), 255 * lerp(k, 0.31, t), 255]; }
        const kov = j < h, v = clamp((j % h - 3) / (h - 6), 0, 1), u = i / W, n = a(u * 8, v * 4), m = b(u * 48, v * 24), f = c(u * 128, v * 64), dol = 0.25 + 0.75 * a(u * 8 + 3.3, 1.5);
        let k = 0.97 + 0.07 * (n - 0.5) + 0.06 * (f - 0.5) + (R() - 0.5) * 0.03; const alge = P[i] * clamp((v - 1 + dol) / dol, 0, 1) * (0.6 + 0.5 * m) + 0.35 * sstep(0.9, 1, v) * m, blato = clamp(1 - v / (0.05 + 0.1 * n), 0, 1) * (0.5 + 0.5 * m);
        if (kov) { const g = (i % 32) / 32; k *= g < 0.14 ? 0.7 : g < 0.28 ? 1.08 : g > 0.92 ? 0.84 : 1; if (Math.abs(v - 0.5) < 0.008) k *= 0.62; }
        const t = clamp(alge * (kov ? 0.42 : 0.62), 0, 0.7), z = blato * 0.55; return [255 * lerp(lerp(k, 0.36, t), 0.6, z), 255 * lerp(lerp(k, 0.38, t), 0.45, z), 255 * lerp(lerp(k, 0.34, t), 0.32, z), 255]; }, 8);
    },
  };

  // the mended pieces of a road, in the fragment shader: a texture of 32 m showed the same two all along every road. Every `cell` metres of the
  // road's own length has one or none (its hash): in a wheel track, by an edge or right across, 1 to 6 m long, newer or older than the road round it, sealed with
  // bitumen along its cut; and the whole road lighter and darker over tens of metres. sx, sy: metres of a texture's unit, x0 the road's left edge, w its width, fuga: a joint down its middle
  function spKrpe(mat, key, { sx, sy, x0, w, cell, del, fuga }) {
    const f = (v) => v.toFixed(3);
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        float spKh( float a, float b ) { return fract( sin( mod( a * 12.9898 + b * 78.233, 6.2831853 * 40.0 ) ) * 4375.85 ); }
        float spKn( float a ) { float i = floor( a ), g = a - i; g = g * g * ( 3.0 - 2.0 * g ); return mix( spKh( i, 9.0 ), spKh( i + 1.0, 9.0 ), g ); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec2 kM = vec2( vUv.x * ${f(sx)} - ( ${f(x0)} ), vUv.y * ${f(sy)} ); float kC = floor( kM.y / ${f(cell)} ), kF = 0.06 + 0.006 / gl_FragCoord.w, kL = dot( diffuseColor.rgb, vec3( 0.33 ) ), kW = ( kL - 0.4 ) * 0.3 + 0.1 * ( spKn( kM.y * 1.7 + kM.x * 2.3 ) - 0.5 );
        diffuseColor.rgb *= 0.86 + 0.26 * spKn( kM.y / 19.0 ) + 0.08 * ( spKn( kM.y / 4.3 + 50.0 ) - 0.5 );
        if ( spKh( kC, 1.0 ) < ${f(del)} ) { float kS = spKh( kC, 2.0 ), kH = 0.5 + 2.4 * spKh( kC, 3.0 ) * spKh( kC, 4.0 ), kY = ( kC + 0.35 + 0.3 * spKh( kC, 5.0 ) ) * ${f(cell)};
          vec2 kX = kS < 0.4 ? vec2( 0.14, 0.44 ) : kS < 0.78 ? vec2( 0.56, 0.9 ) : vec2( -0.1, 1.1 ); kX *= ${f(w)};
          float kE = min( min( kM.x - kX.x, kX.y - kM.x ), kH - abs( kM.y - kY ) ) + kW, kA = smoothstep( 0.0, kF, kE ), kT = 0.82 + 0.25 * spKh( kC, 6.0 );
          diffuseColor.rgb = mix( diffuseColor.rgb, mix( diffuseColor.rgb, vec3( 0.5, 0.5, 0.49 ), 0.3 ) * kT, kA ); diffuseColor.rgb *= 1.0 - 0.15 * kA * ( 1.0 - smoothstep( 0.05, 0.05 + kF, kE ) ); }
        ${fuga ? `diffuseColor.rgb *= 1.0 - 0.16 * ( 1.0 - smoothstep( 0.015, 0.015 + kF, abs( kM.x - ${f(w / 2)} + kW ) ) );` : ''} }`); };
    mat.customProgramCacheKey = () => key;
  }

  // the rows of a road's ribbon ([points, colours, uvs]) put into the ribbons of(x, z) gives, without the ones that lie on the straight line
  // between their neighbours (4 cm across, 2 cm in height, a tenth in colour): spFit halves a piece for one fold of the terrain, and most
  // of the rows it leaves say nothing new. A run crosses from one tile to the next with its row in both
  function spTrak(run, of) {
    const on = (a, j, b) => { const A = run[a], J = run[j], B = run[b], d = (R) => Math.hypot(R[0][0][0] - A[0][0][0], R[0][0][2] - A[0][0][2]), t = d(J) / (d(B) || 1);
      for (let k = 0; k < J[0].length; k++) { for (let c = 0; c < 3; c++) if (Math.abs(J[0][k][c] - lerp(A[0][k][c], B[0][k][c], t)) > (c === 1 ? 0.02 : 0.04)) return false;
        for (let c = 0; c < J[1][k].length; c++) if (Math.abs(J[1][k][c] - lerp(A[1][k][c], B[1][k][c], t)) > 0.1) return false; }
      return true; };
    const len = (a, b) => Math.hypot(run[b][0][0][0] - run[a][0][0][0], run[b][0][0][2] - run[a][0][0][2]);
    let g = null, prev = -1; const put = (q) => { const R = run[q], t = of(R[0][0][0], R[0][0][2]); if (prev >= 0) { const r = g.row(...R); g.link(prev, r, 0, R[0].length - 1); prev = r; } if (prev < 0 || t !== g) { g = t; prev = g.row(...R); } };
    for (let a = 0; a < run.length;) { put(a); if (a === run.length - 1) break; let b = a + 1; while (b + 1 < run.length && len(a, b + 1) < 26) { let ok = true; for (let j = a + 1; j <= b && ok; j++) ok = on(a, j, b + 1); if (!ok) break; b++; } a = b; }
  }

  // the service roads round the circuit (def.sk.svc: OSM's highway=service): plain asphalt 5 m wide on the ground, three points across at
  // every bend of the way and every 8 m between (more where the terrain bends: spFit), 8 cm over it and drawn over it; not
  // inside the barriers nor within 1 m past them (the run-offs are the builder's), the trees and the people off them (as Tuzla's; there
  // every 4 m: here the two straights side by side show most of the ~10 km of them at once). A way that crosses a run-off of the game (wider than the
  // real one: OSM's way past 3200 m runs up to 4 m inside the barrier) runs out along the barrier (spPast, rows 2 m apart there), not cut off square in the grass
  // a point inside the barriers moved out to 0.8 m past them (third: 1), so that a road along or across them ends at the barrier
  function spPast(x, z) {
    const T = API.T, nn = nrNear(x, z), i = nn.i, l = nn.lat; if (i < 0) return [x, z, 0];
    const b = (l > 0 ? T.br[i] : T.bl[i]) + 0.8; if (nn.d >= b) return [x, z, 0];
    const o = l > 0 ? b : -b; return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, 1];
  }

  const spNizka = () => !!API.LOD && API.LOD.tier < 1;   // (NIZKA: bigger chunks, fewer draws; above it smaller ones, fewer vertices)
  function spRoads({ root, out, exclPush, CR, naCesti }, st) {
    const S = ((API.T.def.sk || {}).svc || []).concat((API.T.def.okolica || {}).svc || []), rbs = new Map(), of = (x, z) => { const k = Math.floor(x / CK + C0) + ',' + Math.floor(z / CK + C0); return rbs.get(k) || rbs.set(k, new RB(true)).get(k); }, col = [1, 1, 1], HW = 2.5, CK = spNizka() ? 6000 : 1100, C0 = spNizka() ? 0.5 : 0, na = (p) => !!naCesti && naCesti(p[0], p[1], -1.8);   // (on a side road's asphalt: World.cesta's, def.stranske)
    const spobi = [], dodaj = (Q, r, mine) => { for (let k = 0; Q && k < Q.length;) { const n = Q[k]; for (let q = 0; q + 1 < n; q++) spobi.push({ ax: Q[k + 1 + q * 2], az: Q[k + 2 + q * 2], bx: Q[k + 3 + q * 2], bz: Q[k + 4 + q * 2], r, p: mine ? k : -1, q }); k += 1 + n * 2; } };
    const o4 = (p, b) => p.every(q => Math.hypot(q[0] - b[0], q[1] - b[1]) > 0.8); dodaj(S, 4.5, true); dodaj((API.T.def.okolica || {}).link, 8); st.konci = [];
    for (let k = 0; k < S.length;) {
      const n = S[k], p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); const k0 = k; k += 1 + n * 2;
      const pts = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
      pts.push(p[n - 1]);
      const rob = ([x, z]) => { const nn = nrNear(x, z); return nn.i >= 0 && Math.abs(nn.dd) < 4 + HW; };   // (at a barrier)
      for (let q = 0; q + 1 < pts.length;) { const a = pts[q], b = pts[q + 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 2 && (rob(a) || rob(b))) pts.splice(q + 1, 0, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); else q++; }
      // an end that meets nothing (OSM's way just stops in the grass): its last 4 m narrow and crumble away, with bare earth round them (spSence)
      const prost = [0, 1].map(e => { const a = p[e ? n - 1 : 0]; const na0 = nrNear(a[0], a[1]); if (naCesti && naCesti(a[0], a[1], -4)) return false;
        if (na0.i >= 0 && na0.dd < 3.4) {   // (right at a barrier: it goes on under it; where OSM's way stops short of it, on in its own direction to the barrier, 7 m at most, or it ended square in the grass; a way that runs along the barrier narrows as any other)
          if (na0.dd <= 0) return false; const c = p[e ? n - 2 : 1], l = Math.hypot(a[0] - c[0], a[1] - c[1]) || 1, ux = (a[0] - c[0]) / l, uz = (a[1] - c[1]) / l;
          for (let d = 1; d <= 7; d++) { const x = a[0] + ux * d, z = a[1] + uz * d; if (nrNear(x, z).dd > 0) continue; const nov = [[x, z], [x + ux * 2, z + uz * 2]]; if (e) pts.push(...nov); else pts.unshift(...nov.reverse()); return false; }
        }
        const doK = [(q) => { let l = 0; for (let j = 0; j < q; j++) l += Math.hypot(p[j + 1][0] - p[j][0], p[j + 1][1] - p[j][1]); return l; }, (q) => { let l = 0; for (let j = q + 1; j < n - 1; j++) l += Math.hypot(p[j + 1][0] - p[j][0], p[j + 1][1] - p[j][1]); return l; }];   // (how far along itself a piece of the same road is from this end: the last 16 m of a bend are not another road, or the end stayed cut off square)
        let bl = 1e9, bp = null; for (const o of spobi) { if (o.p === k0 && doK[e](o.q) < 16) continue; const dx = o.bx - o.ax, dz = o.bz - o.az, t = clamp(((a[0] - o.ax) * dx + (a[1] - o.az) * dz) / (dx * dx + dz * dz || 1), 0, 1), X = o.ax + dx * t, Z = o.az + dz * t, d = Math.hypot(a[0] - X, a[1] - Z) - o.r; if (d < bl) { bl = d; bp = [X, Z, d + o.r]; } }
        if (bl < 2.5) { if (bp[2] > 1 && o4(p, bp)) { if (e) pts.push([bp[0], bp[1]]); else pts.unshift([bp[0], bp[1]]); } return false; }   // (a road ending within a road's width of another one runs into it: no strip of grass between)
        const L = e ? pts.slice().reverse() : pts, A = L[0], B = L[1], l = Math.hypot(B[0] - A[0], B[1] - A[1]), nov = [0.25, 0.9, 1.9, 3, 4.2].filter(d => d < l - 0.3).map(d => [lerp(A[0], B[0], d / l), lerp(A[1], B[1], d / l)]);
        if (e) pts.splice(pts.length - 1, 0, ...nov.reverse()); else pts.splice(1, 0, ...nov); (st.konci = st.konci || []).push([a[0], a[1], (B[0] - A[0]) / (l || 1), (B[1] - A[1]) / (l || 1)]); return true; });
      const lift = pts.every(([x, z]) => { const nn = nrNear(x, z); return nn.i < 0 || nn.dd > 90; }) ? 0.17 : 0.08; spFit(pts, HW, lift);   // (a road far from the circuit: higher over the grass, fewer pieces)
      let run = []; const konec = () => { if (run.length > 1) spTrak(run, of); run = []; }, zamik = k % 97;
      const rL = [], rR = []; (st.rame = st.rame || []).push(rL, rR); let prev0 = -1;
      let along = 0; const on = naCesti ? pts.map(na) : null, sv = [0]; for (let q = 1; q < pts.length; q++) sv.push(sv[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]));
      const naDolgo = q => { for (let j = q; j >= 0 && sv[q] - sv[j] < 8.01; j--) if (!on[j]) return false; for (let j = q; j < pts.length && sv[j] - sv[q] < 8.01; j++) if (!on[j]) return false; return true; };   // (on it for 8 m both ways: the same road; a road that only joins it goes on over it)
      for (let q = 0; q < pts.length; q++) {
        const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const nn = nrNear(x, z), near = nn.i >= 0, dd = nn.dd;
        if (on && naDolgo(q)) { konec(); prev0 = -1; continue; }   // (the side road is drawn there already; 8 m over its end, no gap)
        const kd = Math.min(prost[0] ? sv[q] : 9, prost[1] ? sv[pts.length - 1] - sv[q] : 9), hw = kd >= 4.2 ? HW : Math.max(0.3, HW * Math.sqrt(1 - (1 - kd / 4.2) ** 2) * (0.86 + 0.28 * API.NR.n3(x * 1.7, z * 1.7)));
        const nx = -dz / dl, nz = dx / dl, e = [-hw, 0, hw].map(o => spPast(x + nx * o, z + nz * o)); if (e[0][2] + e[1][2] + e[2][2] > 2) { konec(); prev0 = -1; continue; }   // (inside the barriers)
        const row = e.map(([px, pz]) => [px, spTop(px, pz) + lift, pz]);   // (left to right in the way's direction: (nx, nz) its right)
        spCrease(row);
        const cr = e.map(([px, pz], j) => { const v = 0.8 + 0.26 * API.NR.n3(px * 0.09 + 15, pz * 0.09) + 0.14 * (API.NR.n3(px * 0.7, pz * 0.7 + 60) - 0.5), d = j === 1 ? 0 : 0.35 + 0.45 * API.NR.n3(px * 0.25 + 8, pz * 0.25); return [col[0] * v * (1 + 0.16 * d), col[1] * v * (1 + 0.02 * d), col[2] * v * (1 - 0.16 * d)]; });   // (old asphalt in lighter and darker lengths, the earth of the shoulders dusted over its edges)
        run.push([row, cr, row.map((e, j) => [j / 2, (along + zamik) / 32])]);
        if (prev0 < 0) { rL.push(null); rR.push(null); }
        const nt = nrNear(x, z), far = nt && nt.dd > 70; if (far) { rL.push(null); rR.push(null); }
        else for (const [sd, R1, e1] of [[-1, rL, e[0]], [1, rR, e[2]]]) {   // its shoulders (spObcestje): bare earth by the asphalt, thinning out into the grass, in patches; none at a barrier, nor over 70 m from the circuit's (too small to see from the road)
          const f = API.NR.n3(x * 0.3 + 70 * sd, z * 0.3 - 20), f2 = API.NR.n3(x * 1.4 + 33 * sd, z * 1.4), k = e1[2] ? 0 : clamp(0.35 + f * 0.6 + (f2 - 0.5) * 0.5, 0.2, 0.95), W = 0.5 + 0.9 * f + 0.5 * f2;
          const S3 = [[hw - 0.06, 0.85], [hw + W * 0.4, 0.5], [hw + W, 0]].map(([o, q]) => { const px = x + nx * o * sd, pz = z + nz * o * sd; return [[px, spTop(px, pz) + 0.07, pz], 0.8 - 0.5 * f, q * k]; }); R1.push(sd < 0 ? S3.reverse() : S3); }
        prev0 = 1;
        exclPush(x, z, HW + 1.5); if (near && dd < 70) CR.avoid(x, z, HW + 0.5);
        if (q) st.road += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
      }
      konec();
    }
    const map = spTex.cesta(); if (out.ownTex) out.ownTex.push(map);
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.5, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); spKrpe(mat, 'sepang-cesta', { sx: 5, sy: 32, x0: 0, w: 5, cell: 13, del: 0.55 }); mat.userData.wear = true;   // (wear: the rain darkens it and the sun shines on it as on the asphalt: js/render.js)
    for (const rb of rbs.values()) { if (rb.empty) continue; const m = new THREE.Mesh(rb.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'sepang service roads'; root.add(m); }
  }

  // the ground by the road as it is worn (docs/proge/sepang.md: a thin turf on red-brown laterite soil): one mesh of soft-edged earth and sand
  // over the grass, its edges fading out (a colour's fourth number: how much of it covers the grass), nothing here collides or changes the
  // surface under a car. Along the asphalt and behind the kerbs a trodden, patchy edge, wider on the outside of the bends, where cars run wide;
  // under the barriers a strip the mowers do not reach; round the gravel traps their stones thrown out into the turf, thinning out, and a
  // tongue of them past each end, so that a trap's straight pieces and cut ends do not show; by the service roads their earthen shoulders (spRoads, st.rame)
  const SP_ZEM = [0.57, 0.44, 0.31], SP_ZEM2 = [0.48, 0.42, 0.28], SP_PESEK = [0.73, 0.725, 0.7];   // (the earth, the earth grown through with dry grass, the traps' stones)
  const SP_ZEL = [0.12, 0.33, 0.185];   // (the paint behind the kerbs: green at least 1.2 times the red and the blue, dusty and rubbered too: the sign for it in spTla's shader)
  function spObcestje({ root, tex, vergeAt }, st) {
    const T = API.T, NR = API.NR, N = T.N, w = T.w, ds = T.ds, L = T.len, CHM = API.LOD && API.LOD.tier < 1 ? 1000 : 330, rbs = new Map(), uv = (p) => [p[0] / 2.3, -p[2] / 2.3];
    const tile = (x, z) => { const k = Math.floor(x / CHM) + ',' + Math.floor(z / CHM); let g = rbs.get(k); if (!g) rbs.set(k, g = new RB(true, true)); return g; };
    tile.rbs = rbs; const n1 = (x, z, f, o) => NR.n3(x * f + o, z * f - o), mixC = (t, a) => [lerp(SP_ZEM[0], SP_ZEM2[0], t), lerp(SP_ZEM[1], SP_ZEM2[1], t), lerp(SP_ZEM[2], SP_ZEM2[2], t), a];
    const pt = (i, side, o, h) => [T.px[i] + T.nx[i] * side * o, T.hy[i] + vergeAt(i, side, o) + h, T.pz[i] + T.nz[i] * side * o];
    // a strip along the track: sec(i) gives [[offset, colour], ...] across it at sample i, or null where there is none
    const pas = (side, n, h, sec, redko, uvO) => {   // (redko: 4 m pieces in the bends too; uvO: the picture's coordinates are metres along and across the track)
      let g = null, prev = -1; const Q = []; for (let i = 0; i < N; i++) Q.push(sec(i));
      const near = (a, b) => a && b && Math.abs(a[0][0] - b[0][0]) < 0.35 && Math.abs(a[n - 1][0] - b[n - 1][0]) < 1.6;
      for (let ii = 0; ii <= N; ii++) {
        const i = ii % N, q = Q[i]; if (!q) { prev = -1; continue; }
        if (i & 1 && (redko ? Q[i - 1] && Q[(i + 1) % N] : Math.abs(T.k[i]) < 1 / 90 && near(Q[i - 1], q) && near(q, Q[(i + 1) % N]))) continue;   // (4 m pieces where the road is nearly straight: half the vertices)
        const P = q.map(([o]) => pt(i, side, o, h)), C = q.map(e => e[1]), U = uvO ? q.map(([o]) => [i * ds, o]) : P.map(uv); if (side < 0) { P.reverse(); C.reverse(); if (uvO) U.reverse(); }
        const add = (G) => G.row(P, C, U), t = tile(P[0][0], P[0][2]);
        if (prev >= 0) { const r = add(g); g.link(prev, r, 0, n - 1); prev = r; }
        if (prev < 0 || t !== g) { g = t; prev = add(g); }
      }
    };
    const kerb = [-1, 1].map(side => { const K = new Uint8Array(N); for (let i = 0; i < N; i++) if (T.curb[i]) { const k = T.k[i]; if (side * k > 0 || Math.abs(k) > 1 / 70) K[i] = 1; } return K; });   // (as the builder draws them)
    // how much a car runs wide here, 0 .. 1: the outside of a bend and 70 m past it
    const wide = [-1, 1].map(side => { const W = new Float32Array(N); let v = 0; for (let q = 0; q < N * 2; q++) { const i = q % N, on = -side * T.k[i] > 1 / 260 ? 1 : 0; v = on ? Math.min(1, v + ds / 45) : Math.max(0, v - ds / 70); W[i] = v; } return W; });
    // is there pit asphalt between a and b (m from the centre, on the right) round sample i (Core's T._pv: the lane, its lanes in and out, the hatched gore)
    const PV = T._pv || T._pave(), paved = (i, a, b) => { for (const d of [-1, 0, 1]) { const k = 3 * ((i + d + N) % N); if (PV[k + 1] > 0 && Math.max(a, PV[k]) < Math.max(PV[k + 1], PV[k + 2]) && PV[k] < b) return true; } return false; };
    for (const side of [-1, 1]) {
      const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br : T.bl;
      // the painted concrete behind the kerbs (round 17; the coating of 2023 on the kerbs and the areas past them, a public notice; its green, its width and that it lies behind every kerb are an estimate):
      // 1.5 m outside a bend, 0.9 m inside, never into a trap or up to the barrier. Only the picture: the cars drive on grass there, as before
      const zel = new Float32Array(N); for (let i = 0; i < N; i++) if (kerb[si][i]) { const e = w + T.curbW, tr = T.gstrip && T.gstrip[si] && T.gstrip[si][i] > 0 ? (T.gstrip0 ? T.gstrip0[si][i] : 0) - 0.5 : 99, q = Math.min(side * T.k[i] > 0 ? 0.9 : 1.5, tr, bar[i] - 1 - e); if (q >= 0.5 && !(side > 0 && paved(i, e, e + q + 0.3))) zel[i] = q; }
      pas(side, 4, 0.034, (i) => { const q = zel[i], e = w + T.curbW; if (!q) return null;
        const x = T.px[i] + T.nx[i] * side * e, z = T.pz[i] + T.nz[i] * side * e, a = n1(x, z, 0.12, 510), b = n1(x, z, 0.7, 560), v = 0.92 + 0.16 * a, gum = 1 - 0.3 * wide[si][i] * sstep(0.35, 0.75, b), c = (k, um, al) => [lerp(SP_ZEL[0], 0.3, um) * v * k, SP_ZEL[1] * v * k, lerp(SP_ZEL[2], 0.24, um) * v * k, al];
        return [[e - 0.02, c(gum, 0.1, 1)], [e + q * 0.5, c(1, 0.12, 1)], [e + q - 0.06, c(0.95, 0.3 + 0.4 * b, 1)], [e + q, c(0.9, 0.7, 0)]]; });
      pas(side, 3, 0.03, (i) => {   // the edge along the asphalt
        const e0 = w + (kerb[si][i] ? T.curbW + zel[i] : 0), room = bar[i] - 0.5 - e0; if (room < 0.6) return null; if (side > 0 && paved(i, e0, e0 + 2.6)) return null;
        const x = T.px[i] + T.nx[i] * side * e0, z = T.pz[i] + T.nz[i] * side * e0, a = n1(x, z, 0.32, 40), b = n1(x, z, 1.3, 90), W = wide[si][i];
        const k = clamp(0.2 + sstep(0.35, 0.75, a) * 0.5 + W * 0.45 + (b - 0.5) * 0.7, 0.1, 1), wd = Math.min(room, (0.35 + 0.8 * a + 1.3 * W * (0.4 + b)) * 1.15), t = 0.9 - 0.6 * k;
        return [[e0 - 0.02, mixC(t, 0.9 * k)], [e0 + wd * 0.42, mixC(t, 0.55 * k)], [e0 + wd, mixC(t + 0.1, 0)]];
      });
      pas(side, 3, 0.03, (i) => {   // the strip under the barrier
        if (side > 0 && paved(i, bar[i] - 1.2, bar[i] + 1.2)) return null;
        const x = T.px[i] + T.nx[i] * side * bar[i], z = T.pz[i] + T.nz[i] * side * bar[i], a = n1(x, z, 0.24, 210), b = n1(x, z, 1.1, 330), k = clamp(0.35 + a * 0.5 + (b - 0.5) * 0.6, 0.15, 0.9);
        const i0 = Math.min(0.5 + 0.7 * a + 0.4 * b, (bar[i] - w) * 0.45), t = 0.85 - 0.5 * a;
        return [[bar[i] - i0, mixC(t, 0)], [bar[i] - 0.1, mixC(t, 0.85 * k)], [bar[i] + 0.8 + 0.3 * b, mixC(t, 0)]];
      });
      // the gravel traps (Core's T.gstrip, T.gstrip0): their edges as the builder draws them
      if (!T.gstrip || !T.gstrip[si]) { spSledi({ side, w, wide: wide[si], kerb: kerb[si], bar, E: null, paved }, tile, pt, uv, st); continue; }
      const nS = Math.round(5 / ds), o0 = w + T.curbW, on = (i) => T.gstrip[si][(i + N) % N] > 0;
      const mean = (E, i) => { let sum = E[si][i], n = 1; for (const dir of [-1, 1]) for (let q = 1; q <= nS; q++) { const u = (i + dir * q + N * 2) % N; if (!on(u)) break; sum += E[si][u]; n++; } return sum / n; };
      const edge = (i) => { if (!on(i)) return null;
        let m = 4; for (let q = 1; q < 4; q++) if (!on(i - q) || !on(i + q)) { m = q; break; }
        const a = o0 + (T.gstrip0 ? mean(T.gstrip0, i) : 0), b = Math.min(o0 + mean(T.gstrip, i), bar[i] - 0.7), c = (a + b) / 2, h = Math.max(0, b - a) / 2 * [0, 0.45, 0.75, 0.92, 1][m]; return [c - h, c + h, m]; };
      const E = []; for (let i = 0; i < N; i++) E.push(edge(i));
      // past a trap's ends, which the builder cuts straight: the stones close in a round end over 4 samples (8 m), as the areas are drawn on the map. The same stones lie over the whole trap, one tone from end to end
      const Z = new Array(N).fill(null);
      for (let i = 0; i < N; i++) if (E[i]) for (const dir of [-1, 1]) if (!E[(i + dir + N) % N]) { const c0 = E[(i - dir * 4 + N) % N] || E[i], c = (c0[0] + c0[1]) / 2, h = (c0[1] - c0[0]) / 2;
        for (let q = -3; q <= 4; q++) { const u = (i + dir * q + N * 2) % N; if (q > 0 ? E[u] : !E[u]) { if (q > 0) break; continue; } const t = (q + 4) / 8; Z[u] = [c, h * Math.sqrt(1 - t * t * t)]; } }
      const meje = (i) => { const f = E[i], z = Z[i]; return z ? [z[0] - z[1], z[0] + z[1]] : f; };
      pas(side, 4, 0.06, (i) => { const z = meje(i); if (!z) return null; const c = (z[0] + z[1]) / 2, h = (z[1] - z[0]) / 2, lo = w + (kerb[si][i] ? T.curbW : 0) + 0.1, hi = bar[i] - 0.3, co = (q) => [...SP_PESEK, q];
        return [[c - h - 0.12, co(0)], [c - h, co(1)], [c + h, co(1)], [c + h + 0.12, co(0)]].map(([o, k]) => [clamp(o, lo, hi), k]); });
      // raked along the circuit (round 15): even furrows 0.7 m apart, drawn in spTla's shader from the metres across the track (white: the shader's sign for them), deeper and shallower in lengths
      pas(side, 4, 0.064, (i) => { const f = meje(i); if (!f) return null; const m = (f[0] + f[1]) / 2, a = 0.75 + 0.25 * n1(T.px[i] + T.nx[i] * side * f[0], T.pz[i] + T.nz[i] * side * f[0], 0.08, 820), c = (q) => [1, 1, 1, q * a];
        return [[f[0] + 0.15, c(0)], [f[0] + 0.45, c(1)], [f[1] - 0.45, c(1)], [f[1] - 0.15, c(0)]].map(([o, k], n) => [n < 2 ? Math.min(o, m) : Math.max(o, m), k]); }, false, true);
      // the cut edge of the turf round the stones: a narrow lip of earth, bare in places only, elsewhere the grass has grown to the stones (g, round 19: an unbroken orange seam before)
      for (const s of [-1, 1]) pas(side, 4, 0.062, (i) => {
        const f = meje(i); if (!f) return null; const e = s < 0 ? f[0] : f[1], b = n1(T.px[i] + T.nx[i] * side * e, T.pz[i] + T.nz[i] * side * e, 0.6, 620), g = 0.12 + 0.68 * sstep(0.45, 0.75, n1(T.px[i] + T.nx[i] * side * e, T.pz[i] + T.nz[i] * side * e, 0.17, 655)), lim = s < 0 ? e - (w + (kerb[si][i] ? T.curbW : 0)) - 0.1 : bar[i] - 0.2 - e;
        const q = [[-0.12, 0], [0.02, g], [0.1 + 0.2 * b * g, 0.75 * g], [0.3 + 0.4 * b, 0]].map(([o, k]) => [e + s * Math.min(o, Math.max(0.1, lim)), mixC(1 - 0.25 * g, k)]); return s < 0 ? q.reverse() : q;
      });
      spSledi({ side, w, wide: wide[si], kerb: kerb[si], bar, E, paved }, tile, pt, uv, st);
    }
    // the service roads' shoulders (spRoads collected them: rows of points with their alpha)
    for (const rows of st.rame || []) { let run = []; for (const row of rows.concat(null)) { if (row) { const P = row.map(e => e[0]); run.push([P, row.map(e => mixC(e[1], e[2])), P.map(uv)]); continue; } if (run.length > 1) spTrak(run, tile); run = []; } }
    delete st.rame;
    spKanalete({ kerb }, tile, pt, uv, st);
    st.tla = { tile, uv, mixC };   // (the rest of the ground's wear comes in from spSence; spTla makes the meshes)
  }
  // the grass the mowers do not reach: tufts at the foot of the barriers, knee-high at most, in lengths with gaps between them, their blades bent over, olive to
  // straw as the lawn. Three-sided blades without a picture, one mesh a stretch; nothing to hit, none on paving or on the traps' stones
  function spSopi({ root, vergeAt }, st) {
    const T = API.T, NR = API.NR, R = rng(9317), niz = spNizka(), CK = niz ? 1e5 : 260, K = new Map(), PV = T._pv || T._pave(); st.sopi = 0;   // (NIZKA: one mesh, one draw)
    for (const side of [-1, 1]) { const bar = side > 0 ? T.br : T.bl, si = side > 0 ? 1 : 0;
      for (let i = 0; i < T.N; i++) for (let e = 0; e < (niz ? 1 : 3); e++) {
        const b = bar[i], u = R(), o = b + (R() < 0.55 ? -0.12 - 0.3 * R() : 0.2 + 0.7 * R()), v = R(), q = R(), j = (i + 1) % T.N;
        if (b - T.w < 1.6 || Math.abs(bar[j] - b) > 0.6 || (side > 0 && PV[3 * i + 1] > 0 && Math.max(PV[3 * i + 1], PV[3 * i + 2]) > o - 1.2)) continue;
        if (T.gstrip && T.gstrip[si] && T.gstrip[si][i] > 0 && o < b) continue;
        const x = lerp(T.px[i] + T.nx[i] * side * o, T.px[j] + T.nx[j] * side * o, u), z = lerp(T.pz[i] + T.nz[i] * side * o, T.pz[j] + T.nz[j] * side * o, u), g = NR.n3(x * 0.11 + 520, z * 0.11); if (v > sstep(0.36, 0.62, g) * 0.95) continue;
        const y = lerp(T.hy[i] + vergeAt(i, side, o), T.hy[j] + vergeAt(j, side, o), u) - 0.03, key = Math.floor(x / CK + 0.5) + ',' + Math.floor(z / CK + 0.5); let m = K.get(key); if (!m) K.set(key, m = { p: [], c: [], n: [] });
        const s = 0.8 + 0.9 * q * g, c = q < 0.3 ? [0.66, 0.57, 0.3] : [0.45 + 0.1 * v, 0.48 + 0.06 * v, 0.2], n = niz ? 5 : 8, a0 = u * TAU;
        for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + (R() - 0.5) * 0.7, h = s * (0.24 + 0.2 * R()), l = h * (0.35 + 0.6 * R()), w = 0.05 + 0.04 * R(), ca = Math.cos(a), sa = Math.sin(a), rx = x + ca * 0.07 * s, rz = z + sa * 0.07 * s;
          m.p.push(rx - sa * w, y, rz + ca * w, rx + sa * w, y, rz - ca * w, rx + ca * l, y + h, rz + sa * l); m.n.push(0, 1, 0, 0, 1, 0, 0, 1, 0); m.c.push(c[0] * 0.72, c[1] * 0.72, c[2] * 0.72, c[0] * 0.72, c[1] * 0.72, c[2] * 0.72, c[0] * 1.15, c[1] * 1.12, c[2] * 1.1); }
        st.sopi++;
      } }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }); mat.userData.wet = true; mat.color.multiplyScalar = function (k) { return THREE.Color.prototype.multiplyScalar.call(this, 1 - (1 - k) * 0.45); };
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace(/\( gl_FrontFacing \)/g, '( true )'); }; mat.customProgramCacheKey = () => 'sepang-sopi';   // (lit as the lawn from both sides)
    for (const m of K.values()) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(m.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(m.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(m.c, 3)); g.computeBoundingSphere();
      const o = new THREE.Mesh(g, mat); o.name = 'sepang tufts'; o.receiveShadow = true; o.matrixAutoUpdate = false; o.updateMatrix(); root.add(o); }
  }
  // the two drainage grids of Turn 13, put in when the whole circuit was resurfaced in 2016 against the pool that stood there: iron grids in a concrete
  // frame at the inside kerb by the apex (reported: two of them, and a cover at the inside kerb; their exact place and size are an estimate). In
  // spObcestje's own mesh (no draw call more), over the earth and under the wheel marks' height; flat on the ground, nothing to hit
  function spKanalete({ kerb }, tile, pt, uv, st) {
    const T = API.T, N = T.N, ds = T.ds, BET = [0.68, 0.72, 0.78, 1], GRID = [0.17, 0.175, 0.17, 0.72]; st.kanalete = 0;
    const [x, z] = T.def.turns[12], c = T.nearestIdx(x, z), side = Math.sign(T.k[c]) || 1, K = kerb[side > 0 ? 1 : 0], e = T.w + T.curbW + 0.12;
    const at = (m, o) => { const f = m / ds, i = Math.floor(f), u = f - i, A = pt(((i % N) + N) % N, side, o, 0.064), B = pt((((i + 1) % N) + N) % N, side, o, 0.064); return A.map((v, q) => lerp(v, B[q], u)); };
    const kos = (m0, m1, o0, o1, co) => { const g = tile(...[0, 2].map(q => at(m0, o0)[q])), rs = [m0, m1].map(m => { const P = [at(m, o0), at(m, o1)]; if (side < 0) P.reverse(); return g.row(P, P.map(() => co), P.map(uv)); }); g.link(rs[0], rs[1], 0, 1); };
    for (const d of [-7, 7]) { const m = c * ds + d, i = ((Math.floor(m / ds) % N) + N) % N; if (!K[i] || !K[(i + 1) % N] || (side > 0 ? T.br : T.bl)[i] < e + 1.6) continue;
      kos(m - 1, m + 1, e, e + 0.7, BET); for (const q of [-0.9, 0.04]) kos(m + q, m + q + 0.86, e + 0.1, e + 0.6, GRID); st.kanalete++; }
  }

  // the water standing on the lawns in the afternoon's downpour (an estimate: where and how much; the climate's own: ~2500 mm a year, most of it in
  // short storms the ground cannot take in): shallow pools in the hollows and on the flat, their edge ragged in the grass, the blades standing
  // out of them, the soil round them dark with the wet, brown with the red soil, the sky in them and the drops' rings. Hidden while it is dry: spMokro, stepped by World.ext.sepang
  function spVoda({ root, excluded }, st) {
    const T = API.T, NR = API.NR, R = rng(9283), rbs = new Map(), shut = st.shut; delete st.shut; st.pools = 0; spMokro = null;
    const PV = T._pv || T._pave(), top = (x, z) => [x, spTop(x, z) + 0.074, z];
    for (let s = 6; s < T.len; s += 9) for (const sd of [-1, 1]) for (let ring = 0; ring < 3; ring++) {
      const u = R(), v = R(), e = R(), i = T.idx(s + u * 8), b = sd > 0 ? T.br[i] : T.bl[i], room = b - T.w, si = sd > 0 ? 1 : 0; let r, o;
      if (ring === 0) {   // between the road and the barrier
        if (room < 5 || v < 0.45 || (T.gstrip && T.gstrip[si] && T.gstrip[si][i] > 0) || (sd > 0 && PV[3 * i + 1] > 0)) continue; r = Math.min(1.1 + e * 2.2, (room - 2.4) / 2.6); o = T.w + 1.3 + r * 1.3 + (room - 2.2 - r * 2.6) * R();
      } else { if (v < 0.4) continue; r = 1.5 + e * e * 4.2; o = b + 2.4 + r * 1.3 + (ring - 1) * 15 + R() * 12; }
      const x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o, nn = nrNear(x, z), l = nn.i < 0 ? -1 : (nn.lat > 0 ? T.br[nn.i] : T.bl[nn.i]), d = nn.d; if (l < 0 || (ring ? d < l + 1.2 + r * 1.2 : d < T.w + 1 + r)) continue;   // (not on another part of the lap)
      const y = spTop(x, z), H = [0, 1, 2, 3].map(k => spTop(x + [1, 0, -1, 0][k] * r * 1.2, z + [0, 1, 0, -1][k] * r * 1.2) - y), m = (H[0] + H[1] + H[2] + H[3]) / 4; if (Math.max(...H.map(Math.abs)) > 0.05 + r * 0.05 || m < -0.05) continue;   // (on the level or in a hollow)
      let no = ring > 0 && excluded(x, z); const st2 = 0.7 + R() * 0.9, rot = R() * TAU, cr = Math.cos(rot), sr = Math.sin(rot), n = 9, P = [];
      for (let k = 0; k < n; k++) { const a = -k / n * TAU, q = r * (0.72 + 0.56 * NR.n3(x + Math.cos(a) * 2.7, z + Math.sin(a) * 2.7)), c = Math.cos(a) * q * Math.sqrt(st2), w = Math.sin(a) * q / Math.sqrt(st2); P.push([c * cr - w * sr, c * sr + w * cr]); }
      no = no || shut(x, z) || P.some(([a, c]) => shut(x + a * 1.05, z + c * 1.05)); if (no) continue;
      const key = Math.floor(x / 420) + ',' + Math.floor(z / 420); let g = rbs.get(key); if (!g) rbs.set(key, g = { p: [], a: [], x: [] });
      const n0 = g.a.length, put = (q, a) => { g.p.push(...q); g.a.push(a); }; put(top(x, z), 1); for (const [a, c] of P) { put(top(x + a * 0.6, z + c * 0.6), 0.8); put(top(x + a, z + c), 0); }
      for (let k = 0; k < n; k++) { const A = n0 + 1 + k * 2, B = n0 + 1 + (k + 1) % n * 2; g.x.push(n0, A, B, A, A + 1, B, B, A + 1, B + 1); } st.pools++;
    }
    if (!rbs.size) return;
    const W = World.waterSky || API.WSKY, U = Object.assign({ uK: { value: 0 }, uT: { value: 0 }, uRain: { value: 0 } }, THREE.UniformsLib.fog), mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, fog: true,
      uniforms: Object.assign(THREE.UniformsUtils.clone(U), { uHor: W.hor, uTop: W.top }),
      vertexShader: '#include <fog_pars_vertex>\nattribute float aW; varying float vA; varying vec3 vW;\nvoid main(){ vA = aW; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vec4 mvPosition = viewMatrix * w; gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: '#include <fog_pars_fragment>\nuniform float uK; uniform float uT; uniform float uRain; uniform vec3 uHor; uniform vec3 uTop; varying float vA; varying vec3 vW;\n' +
        'float h2(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }\n' +
        'float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h2(i), h2(i + vec2(1.0, 0.0)), f.x), mix(h2(i + vec2(0.0, 1.0)), h2(i + vec2(1.0, 1.0)), f.x), f.y); }\n' +
        'float ring(vec2 q, float t) { vec2 c = floor(q), f = fract(q) - 0.5 - (vec2(h2(c), h2(c + 7.3)) - 0.5) * 0.3; float h = h2(c + 3.1), g = t * (0.55 + 0.5 * h) + h, ph = fract(g); return smoothstep(0.06, 0.0, abs(length(f) - ph * 0.42)) * (1.0 - ph) * step(0.35, h2(c + floor(g) * 1.7)); }\n' +
        'void main(){ vec3 V = normalize(cameraPosition - vW); float cs = clamp(V.y, 0.0, 1.0), F = 0.04 + 0.96 * pow(1.0 - cs, 5.0), dp = vA + (ns(vW.xz * 0.55) - 0.5) * 0.85 + (ns(vW.xz * 1.9) - 0.5) * 0.24;\n' +   // (dp: how deep)
        '  float m0 = 0.36 + 0.42 * (1.0 - uK), a = smoothstep(m0 - 0.1, m0 + 0.42, dp), rob = smoothstep(0.0, 0.6, vA), wet = smoothstep(m0 - 0.5, m0 + 0.1, dp) * rob, bl = smoothstep(0.42, 0.72, ns(vW.xz * vec2(5.0, 6.5))) * (1.0 - smoothstep(m0 + 0.02, m0 + 0.26, dp)), rg = (ring(vW.xz / 1.1, uT * 0.8) + ring(vW.xz / 0.8 + 11.7, uT)) * uRain;\n' +
        '  vec2 cl = V.xz / max(V.y, 0.15) * 1.6 + vW.xz * 0.05; float ob = ns(cl) * 0.65 + ns(cl * 2.3 + 5.0) * 0.35;\n' +   // (the clouds in it: they glide over the water as the camera moves)
        '  vec3 sky = mix(uHor, uTop, smoothstep(0.0, 0.6, cs)) * (0.78 + 0.4 * ob), mud = mix(vec3(0.27, 0.27, 0.16), vec3(0.24, 0.23, 0.15), smoothstep(m0, 1.1, dp)), c = mix(mud, sky, clamp(F + 0.4 + 0.16 * smoothstep(0.3, 0.7, ob) + rg * 0.3, 0.0, 1.0));\n' +
        '  a *= (1.0 - 0.7 * bl) * rob; float t = mix(0.12 * wet, 0.7, a); gl_FragColor = vec4(mix(vec3(0.09, 0.085, 0.04), c, a), t);\n#include <fog_fragment>\n}' });
    const M = [];
    for (const g of rbs.values()) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); geo.setAttribute('aW', new THREE.Float32BufferAttribute(g.a, 1)); geo.setIndex(g.x); geo.computeBoundingSphere();
      const m = new THREE.Mesh(geo, mat); m.name = 'sepang pools'; m.renderOrder = 0; m.visible = false; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); M.push(m); }
    spMokro = { M, u: mat.uniforms };
  }
  // the mesh fades out softly, but earth and grass do not: from close by the soil's own height (the texture's alpha) against the cover decides
  // for every spot, so the edge is a ragged one of bare spots, stones and tufts; from ~90 m on the soft mean of it. The rubber on
  // the pit lane (red under 0.2) stays soft and smooth
  function spTla({ root, out }, st) {
    const map = spTex.zemlja(); if (out.ownTex) out.ownTex.push(map);
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); mat.userData.wet = true; mat.color.multiplyScalar = function (k) { return THREE.Color.prototype.multiplyScalar.call(this, 1 - (1 - k) * 0.45); };   // (wet earth darker, but not black beside the wet grass)
   
    mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', `{
      float spV = texture2D( map, vUv * 0.19 + 0.37 ).a, spH = clamp( diffuseColor.a * 0.7 + spV * 0.75 - 0.22, 0.03, 0.97 ), spG = step( 0.2, vColor.r ), spB = smoothstep( 90.0, 35.0, 1.0 / gl_FragCoord.w ) * ( 0.45 + 0.55 * smoothstep( 0.44, 0.5, vColor.r ) );   // (the wheel marks: half and half)
      vec3 spC = mix( vec3( 0.72 ), diffuseColor.rgb * ( 0.82 + 0.36 * spV ), spG );
      spC = mix( spC, diffuse * diffuse * mix( vec3( 1.0 ), texture2D( map, vUv ).rgb * 1.35, 0.55 ) * ( 0.86 + 0.28 * texture2D( map, vUv * 0.07 + 0.11 ).a ) * vec3( ${spNizka() ? '0.62, 0.625, 0.62' : '0.78, 0.79, 0.8'} ), smoothstep( 0.6, 0.7, vColor.b ) );   // (the traps' stones past the trap's edge: as pale and as even as in it, and as much darker in the rain, hence diffuse twice; NIZKA has no tone mapping, there they would burn out)
      float spA = mix( vColor.a, mix( vColor.a, smoothstep( spH - 0.1, spH + 0.16, vColor.a * 1.12 ) * min( 1.0, 0.55 + vColor.a * 0.6 ), spB ), spG );
      float spP = step( vColor.r * 1.2, vColor.g ) * step( vColor.b * 1.2, vColor.g ) * step( 0.1, vColor.g );   // (the paint behind the kerbs, told by the ratio, so that its rubbered and dusty parts count too: clean, a little faded in patches, darker in the rain as the rest)
      spC = mix( spC, diffuse * ( 0.8 + 0.3 * spV ), spP ); spA = mix( spA, vColor.a, spP );
      diffuseColor = vec4( spC * vColor.rgb, spA );
      // the rake's furrows in the traps (white, spObcestje; vUv: metres along and across): shade in the troughs, the pale stones on the crests, gone where they would shimmer far off
      float spR = step( 0.98, vColor.r ) * step( 0.98, vColor.b ), spW = sin( vUv.y * 8.976 + 0.5 * sin( vUv.x * 0.21 ) + 0.35 * sin( vUv.x * 0.9 + vUv.y ) );
      float spS = vColor.a * smoothstep( 85.0, 35.0, 1.0 / gl_FragCoord.w ) * ( 0.15 + 0.85 * smoothstep( 0.42, 0.62, texture2D( map, vUv * vec2( 0.021, 0.09 ) + 0.23 ).a ) );   // (round 19: levelled out in places, the rows broken off, not planks from end to end)
      diffuseColor = mix( diffuseColor, vec4( diffuse * mix( vec3( 0.2, 0.18, 0.15 ), vec3( 0.95, 0.93, 0.88 ), step( 0.0, spW ) ), spS * ( spW < 0.0 ? 0.2 : 0.1 ) * smoothstep( 0.0, 0.6, abs( spW ) ) ), spR ); }`); };
    mat.customProgramCacheKey = () => 'sepang-tla19' + (spNizka() ? '-n' : '');
    st.obcestje = { pieces: 0, vertices: 0 };
    for (const g of st.tla.tile.rbs.values()) { if (g.empty) continue; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'sepang roadside'; m.renderOrder = -1; root.add(m); st.obcestje.pieces++; st.obcestje.vertices += g.n; }
    delete st.tla;
  }

  // the marks of the cars that ran wide: on the outside of the bends two wheels leave the asphalt (or the kerb) at a shallow angle, earth-brown
  // through the turf, dark furrows where they cut into a gravel trap; some come back to the road, the others thin out in the stones.
  // Own random stream, never as far as the barrier, none over pit asphalt
  function spSledi({ side, w, wide, kerb, bar, E, paved }, tile, pt, uv, st) {
    const T = API.T, N = T.N, ds = T.ds, R = rng(9200 + side); st.sledi = st.sledi || 0;
    for (let i0 = 0; i0 < N;) {
      const W = wide[i0]; if (W < 0.45) { i0 += 4; continue; }
      const n = Math.round((22 + R() * 34) / ds), back = R() < 0.45, e0 = w + (kerb[i0] ? T.curbW : 0) - 0.1, D = (back ? 1.6 + R() * 2.4 : 3 + R() * 8) * (0.6 + 0.4 * W), al = 0.5 + R() * 0.4;
      const im = (i0 + (n >> 1)) % N, ie = (i0 + n) % N; let ok = true; for (let q = 0; q <= n; q += 2) if (side > 0 && paved((i0 + q) % N, w, w + D + 2)) ok = false;
      const G = !back && E && (E[ie] || E[im]), room = Math.min(bar[i0], bar[im], bar[ie]) - 2.2 - e0, d = Math.min(G ? Math.max(D, lerp(G[0], G[1], 0.25 + R() * 0.5) - e0) : D, room);   // (by a trap: into its stones)
      if (ok && d > 1) { st.sledi++;
        for (const o1 of [0, 1.55]) { let g = null, prev = -1;
          for (let q = n & 1; q <= n; q += 2) { const i = (i0 + q) % N, u = q / n, c = e0 - 1.7 + o1 + (back ? Math.sin(Math.PI * u) * (d + 1.7) : (1 - (1 - u) * (1 - u)) * (d + 1.7)); if (c < e0 + 0.1) { prev = -1; continue; }
            const f = E && E[i], sand = f && c > f[0] && c < f[1], fade = Math.min(1, (back ? 1 : (1 - u) * 2.2)) * al, hw = sand ? 0.3 : 0.2, co = sand ? [0.42, 0.34, 0.23] : [0.36, 0.26, 0.16];
            const P = [c - hw, c, c + hw].map(o => pt(i, side, o, 0.066)), C = [[...co, 0], [...co, fade], [...co, 0]]; if (side < 0) { P.reverse(); C.reverse(); }
            const t = tile(P[0][0], P[0][2]); if (prev >= 0) { const r = g.row(P, C, P.map(uv)); g.link(prev, r, 0, 2); prev = r; } if (prev < 0 || t !== g) { g = t; prev = g.row(P, C, P.map(uv)); } } } }
      i0 += Math.round((18 + R() * 44) / ds);
    }
  }

  // the small shade and dirt on the ground (into spObcestje's mesh): dry leaves and thin turf under the trees on the lawns, the splash of earth along
  // the foot of the buildings by the circuit, the rubber the cars leave on the pit lane and on their way in and out of the crews' boxes
  function spSence(krosnje, hise, st) {
    const T = API.T, NR = API.NR, { tile, uv, mixC } = st.tla, NEAR = 45, by = (x, z) => { const nn = nrNear(x, z); return nn.i >= 0 && nn.dd < NEAR; };
    const top = (x, z, h) => [x, spTop(x, z) + h, z];
    for (const [x, z, r0] of krosnje) { const od = API.clearance(x, z); if (!by(x, z) || (od < 35 && API.crH(x, z, 7.7) >= (od < 12 ? 0.5 : 0.72))) continue;   // (not where the game leaves the tree out by the road: THIN in js/world.js, the same hash and distances)
      const g = tile(x, z); let prev = -1; for (let k = 0; k <= 7; k++) { const a = -(k % 7) * TAU / 7, c = Math.cos(a), s = Math.sin(a), f = NR.n3(x + c * 3 + 11, z + s * 3), r = r0 * (0.7 + 0.6 * f);
        const P = [top(x, z, 0.07), top(x + c * r * 0.5, z + s * r * 0.5, 0.07), top(x + c * r, z + s * r, 0.07)], q = g.row(P, [[0.34, 0.22, 0.13, 0.74], [0.4, 0.26, 0.15, 0.3 + 0.36 * f], [0.42, 0.31, 0.17, 0]], P.map(uv)); if (prev >= 0) g.link(prev, q, 0, 2); prev = q; } }
    for (const [x, z, dx, dz] of st.konci || []) { const nn = nrNear(x, z); if (nn.i < 0 || nn.dd > 90) continue;   // where a service road runs out: trodden earth round its last metres, thinning out past it
      const g = tile(x, z), cx = x + dx * 1.2, cz = z + dz * 1.2; let prev = -1; for (let k = 0; k <= 10; k++) { const a = -(k % 10) * TAU / 10, c = Math.cos(a), s = Math.sin(a), f = NR.n3(x + c * 4 + 31, z + s * 4), r = 3 + 2.4 * f;
        const P = [top(cx, cz, 0.07), top(cx + c * r * 0.62, cz + s * r * 0.62, 0.07), top(cx + c * r, cz + s * r, 0.07)], q = g.row(P, [mixC(0.2, 0.95), mixC(0.35, 0.5 + 0.4 * f), mixC(0.7, 0)], P.map(uv)); if (prev >= 0) g.link(prev, q, 0, 2); prev = q; } }
    delete st.konci;
    for (const [x, z, r0] of st.plosce || []) { const nn = nrNear(x, z); if (nn.i < 0 || nn.dd > 90) continue;   // round a helipad's concrete: the soil washed off it, thin turf
      const g = tile(x, z); let prev = -1; for (let k = 0; k <= 20; k++) { const a = -(k % 20) * TAU / 20, c = Math.cos(a), s = Math.sin(a), f = NR.n3(x + c * r0 * 0.6 + 51, z + s * r0 * 0.6);
        const P = [r0 - 0.3, r0 + 0.4 + 0.5 * f, r0 + 1 + 1.5 * f].map(r => top(x + c * r, z + s * r, 0.07)), q = g.row(P, [mixC(0.3, 0.95), mixC(0.45, 0.4 + 0.4 * f), mixC(0.8, 0)], P.map(uv)); if (prev >= 0) g.link(prev, q, 0, 2); prev = q; } }
    delete st.plosce;
    for (const [x, z, L, W, rot] of hise || []) { if (!by(x, z)) continue;
      const c = Math.cos(rot), s = Math.sin(rot), at = (a, b) => top(x + a * c - b * s, z + a * s + b * c, 0.07), Q = [], cor = [[-1, -1], [-1, 1], [1, 1], [1, -1]];
      for (let e = 0; e < 4; e++) { const A = cor[e], B = cor[(e + 1) % 4], l = e & 1 ? L : W, m = Math.max(1, Math.ceil(l / 6)); for (let q = 0; q < m; q++) Q.push([lerp(A[0], B[0], q / m), lerp(A[1], B[1], q / m)]); } Q.push(Q[0]);
      const g = tile(x, z); let prev = -1; for (const [a, b] of Q) { const ea = Math.abs(a) > 0.999 ? Math.sign(a) : 0, eb = Math.abs(b) > 0.999 ? Math.sign(b) : 0, w = 0.7 + 1.1 * NR.n3(x + a * 9, z + b * 9), P = [at(a * L / 2 - ea * 0.1, b * W / 2 - eb * 0.1), at(a * L / 2 + ea * w, b * W / 2 + eb * w)];
        const q = g.row(P, [mixC(0.7, 0.85), mixC(0.8, 0)].map(k => [k[0] * 0.8, k[1] * 0.8, k[2] * 0.8, k[3]]), P.map(uv)); if (prev >= 0) g.link(prev, q, 0, 1); prev = q; } }
    // the pit lane
    const D = API.T.def, PD = D.pit, row = D.pitRow; if (!PD || !row) return;
    const RU = [0.13, 0.13, 0.14], R = rng(9311), sd = PD[0] < 0 ? -1 : 1, at = (s, off) => { const f = (((s % T.len) + T.len) % T.len) / T.ds, i = Math.floor(f) % T.N, j = (i + 1) % T.N, t = f - Math.floor(f), m = (A) => lerp(A[i], A[j], t); return [m(T.px) + m(T.nx) * sd * off, m(T.hy) + 0.042, m(T.pz) + m(T.nz) * sd * off]; };
    const trak = (q0, q1, step, off, a) => { let g = null, prev = -1; for (let q = q0; q <= q1 + 0.01; q += step) { const p = T.pitAt(T.startS + q); if (!p || p.t < 0.999) { prev = -1; continue; } const c = off(q, p), al = a(q), P = [c - 0.2, c, c + 0.2].map(k => at(T.startS + q, k)), C = [[...RU, 0], [...RU, al], [...RU, 0]]; if (sd < 0) { P.reverse(); C.reverse(); }
      const t = tile(P[0][0], P[0][2]); if (prev >= 0) { const r = g.row(P, C, P.map(uv)); g.link(prev, r, 0, 2); prev = r; } if (prev < 0 || t !== g) { g = t; prev = g.row(P, C, P.map(uv)); } } };
    for (const e of [-0.78, 0.78]) trak(PD[1], PD[2], 6, (q, p) => p.o + e, (q) => 0.2 + 0.25 * NR.n3(q * 0.07, 5 + e));
    for (let q = row[0]; q <= row[1]; q += 10) { const j = (R() - 0.5) * 0.7, al = 0.12 + 0.34 * R() * R() + 0.1 * R();
      for (const e of [-0.78, 0.78]) { trak(q - 9, q + 5, 2, (u, p) => p.o + e + sstep(q - 9, q + 3, u) * (7.6 + j), (u) => al * sstep(q - 10, q - 4, u));
        trak(q + 5, q + 20, 1.5, (u, p) => p.o + e + sstep(q + 19, q + 7, u) * (7.6 + j), (u) => 1.25 * al * sstep(q + 20, q + 8, u)); } }
  }

  // round the circuit (def.okolica: OSM, tools/sepang/okolica.py): the link roads of the short circuits and the real pit entry road (12 m of
  // race asphalt with white edge lines, open where two of them join), the footpaths (2.2 m of pale paving), the helipads (a concrete disc 25 cm over the ground, a white
  // ring and the H), the wire fences (2.2 m, a post every 3 m); the roads up to the barriers (the second pit lane along the
  // back straight behind its own wall: def.walls, 4450-4846 m), the fences from 3 m past them on, open where a road crosses.
  // The roads and paths one mesh, the fences one, the rest in the scenery's chunks
  // the gates on the service roads (OpenStreetMap's barrier=gate within ~60 m of the lap): x, z, the road's direction there in degrees
  // (then, where two roads meet in it: half its width and how far its middle is off the point)
  const SP_GATES = [[-342.1, -5.7, -95], [-237.5, -451.8, -4, 4.1, -0.6], [-226.1, -492.6, -18], [-206.9, -503.5, 85], [-190.8, -500.7, -16], [-81.6, -534.5, 150], [-314.2, 120.4, 176], [-320.5, 74.3, -4], [-261.4, 209.6, -145], [-65, 153.6, 121], [94.1, -33.7, 86], [71.1, -66.2, -93], [36.6, -35.1, -94]];
  function spOkolica({ root, tex, scen, exclPush, excluded, CR }, st) {
    const O = API.T.def.okolica; if (!O) return;
    { const T = API.T; for (let d = T.def.pit[1]; d <= T.def.pit[2]; d += 4) { const p = T.pitAt(T.startS + d), i = T.idx(T.startS + d); if (p) exclPush(T.px[i] + T.nx[i] * p.o * p.sd, T.pz[i] + T.nz[i] * p.o * p.sd, 5.5); } }   // (no random tree on the pit lane or its exit road past the barrier)
    const lines = (S, f) => { for (let k = 0; S && k < S.length;) { const n = S[k], p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); k += 1 + n * 2; f(p); } };
    const cut = (p, step) => { const r = []; for (let q = 0; q + 1 < p.length; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let t = 0; t < m; t++) r.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); } r.push(p[p.length - 1]); return r; };
    const dirAt = (p, q) => { const a = p[Math.max(0, q - 1)], b = p[Math.min(p.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dx / l, dz / l]; };
    const out = (x, z, m) => { const nn = nrNear(x, z); return nn.i < 0 || nn.dd >= m; };
    const past = spPast;
    st.link = 0; st.path = 0; st.fence = 0; st.heli = 0;
    const rb = new RB(true), A = [0.8, 0.8, 0.83], E = [1.7, 1.7, 1.68], P = [1.02, 0.98, 0.9];
    // the link roads' junctions: a point on another link road's asphalt (within m of its axis) has no edge line, the rows there 1 m apart
    const links = []; lines(O.link, p => links.push(p));
    const onOther = (p, x, z, m) => links.some(l => l.some((a, q) => {
      const b = l[q + 1]; if (!b || l[0][0] === p[0][0] && l[0][1] === p[0][1] && l.length === p.length) return false;
      const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < m;
    }));
    const cutLink = p => { const c = cut(p, 7), r = []; c.forEach((a, q) => { const b = c[q + 1]; if (b && (onOther(p, a[0], a[1], 16) || onOther(p, b[0], b[1], 16))) r.push(...cut([a, b], 1).slice(0, -1)); else r.push(a); }); return r; };
    const ribbon = (p, off, col, lift, hw, key) => {
      const link = key === 'link', pts = link ? cutLink(p) : cut(p, 7); spFit(pts, hw, lift); let run = [], along = 0; const konec = () => { if (run.length > 1) spTrak(run, () => rb); run = []; };
      const inAt = (q, o) => { if (q < 0 || q >= pts.length) return 0; const [tx, tz] = dirAt(pts, q); return past(pts[q][0] - tz * o, pts[q][1] + tx * o)[2]; };
      for (let q = 0; q < pts.length; q++) {
        const [x, z] = pts[q], [tx, tz] = dirAt(pts, q); if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        let inn = 0; const row = off.map(o => { const e = past(x - tz * o, z + tx * o); inn += e[2]; return [e[0], spTop(e[0], e[1]) + lift, e[1]]; });
        if (inn === off.length || (key === 'path' && excluded(x, z))) { konec(); continue; }   // (a path ends at the road, the building it meets)
        spCrease(row);
        run.push([row, link ? col.map((c, j) => c === E && (inAt(q - 1, off[j]) || inAt(q, off[j]) || inAt(q + 1, off[j]) || onOther(p, row[j][0], row[j][2], 5.6)) ? A : c) : col, off.map(o => [o / 4, along / 4])]);   // (inAt: no edge line where the road ends at the barrier, nor in the rows beside it: a white wedge)
        if (run.length > 1) st[key] += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
      }
      konec();
      if (link) for (const sd of [-1, 1]) { let rob = []; const kon = () => { if (rob.length > 1) spTrak(rob, st.tla.tile); rob = []; };   // their edges: the earth and thin turf mowers leave by the asphalt, no ruled line against the lawn
        for (let q = 0; q < pts.length; q++) { const [x, z] = pts[q], [tx, tz] = dirAt(pts, q), nn = nrNear(x, z), f = API.NR.n3(x * 0.3 + 50 * sd, z * 0.3), f2 = API.NR.n3(x * 1.4 + 9 * sd, z * 1.4), W = 0.5 + 1.1 * f + 0.5 * f2;
          const S3 = [[hw - 0.1, 0.85], [hw + W * 0.4, 0.5], [hw + W, 0]].map(([o, a]) => [x - tz * o * sd, z + tx * o * sd, a]); if (nn.i < 0 || nn.dd > 70 || past(S3[2][0], S3[2][1])[2] || onOther(p, S3[1][0], S3[1][1], 6.2)) { kon(); continue; }
          const k = clamp(0.4 + f * 0.6 + (f2 - 0.5) * 0.5, 0.25, 0.95), R = S3.map(([a, b, c]) => [[a, spTop(a, b) + 0.07, b], st.tla.mixC(0.8 - 0.5 * f, c * k)]); if (sd < 0) R.reverse(); const P = R.map(e => e[0]); rob.push([P, R.map(e => e[1]), P.map(st.tla.uv)]); }
        kon(); }
      return pts;
    };
    const keep = (pts, hw) => { for (const [x, z] of pts) { exclPush(x, z, hw + 1.5); if (!out(x, z, 0) || out(x, z, 70)) continue; CR.avoid(x, z, hw + 0.5); } };
    const paths = []; lines(O.path, p => paths.push(ribbon(p, [-1.1, 1.1], [P, P], 0.07, 1.1, 'path')));
    lines(O.link, p => keep(ribbon(p, [-6, -5.75, -5.6, -2, 2, 5.6, 5.75, 6], [A, E, A, A, A, A, E, A], 0.11, 6, 'link'), 6));
    for (const p of paths) keep(p, 1.1);
    if (!rb.empty) {
      const lm = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); spKrpe(lm, 'sepang-link', { sx: 4, sy: 4, x0: -6, w: 12, cell: 24, del: 0.45, fuga: true });
      const m = new THREE.Mesh(rb.geometry(), lm);
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'sepang link roads'; root.add(m);
    }
    const CON = [0.5, 0.49, 0.455], WH = [0.86, 0.86, 0.82], N = 24;
    for (let k = 0; O.heli && k + 2 < O.heli.length; k += 3) {
      const [cx, cz, r] = O.heli.slice(k, k + 3); if (!out(cx, cz, r + 1)) continue;
      const g = scen.get(cx, cz), V = (d, a, l) => { const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; return [x, nrGround(x, z) + l, z]; }, R4 = [0.02, 0.4, 0.72, 0.78, 1], C4 = [CON, CON, WH, CON], lo = [cx, nrGround(cx, cz), cz];
      const cc = (j, d, a, e) => { const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, v = (0.78 + 0.34 * API.NR.n3(x * 0.55 + 40, z * 0.55) + 0.16 * (API.NR.n3(x * 2.1, z * 2.1 + 12) - 0.5)) * (e > 0.9 ? 0.8 : e < 0.1 ? 0.88 : 1), c = C4[j]; return [c[0] * v, c[1] * v * (e > 0.9 ? 0.97 : 1), c[2] * v * (e > 0.9 ? 0.88 : 1)]; };   // (old concrete: weathered in patches, stained along its rim and where the skids stand)
      (st.plosce = st.plosce || []).push([cx, cz, r]);
      for (let i = 0; i < N; i++) {
        const a = i / N * TAU, b = (i + 1) / N * TAU;
        for (let j = 0; j < 4; j++) g.quadUp(V(r * R4[j], a, 0.25), V(r * R4[j + 1], a, 0.25), V(r * R4[j + 1], b, 0.25), V(r * R4[j], b, 0.25), [cc(j, r * R4[j], a, R4[j]), cc(j, r * R4[j + 1], a, R4[j + 1]), cc(j, r * R4[j + 1], b, R4[j + 1]), cc(j, r * R4[j], b, R4[j])]);
        g.quadO(V(r, a, 0.25), V(r, b, 0.25), V(r, b, -0.3), V(r, a, -0.3), [0.55, 0.55, 0.53], lo);
      }
      const y = nrGround(cx, cz) + 0.24, h = r * 0.5; for (const [ox, lx, lz] of [[-h * 0.42, 0.7, h], [h * 0.42, 0.7, h], [0, h * 0.84, 0.7]]) box(g, cx + ox, y, cz, lx, 0.07, lz, 0, WH, null, true);
      exclPush(cx, cz, r + 1.5); CR.avoid(cx, cz, r + 1); st.heli++;
    }
    const fb = new RB(true), W1 = [0.82, 0.86, 0.82], PO = [0.5, 0.53, 0.52];
    // a fence stands wherever no asphalt, building or grandstand is (the builder's own keep-clear circles are for trees: metres wider)
    const T = API.T, way = [], K = T.def.sk || {}, B = (K.bld || []).concat(O.bld || []), roads = (S, hw) => lines(S, p => { for (let q = 0; q + 1 < p.length; q++) way.push([p[q][0], p[q][1], p[q + 1][0], p[q + 1][1], (hw + 0.4) ** 2]); });
    roads(O.link, 6); roads(O.path, 1.1); roads(K.svc, 2.5); roads(O.svc, 2.5);
    const shut = (x, z) => {
      for (const [ax, az, bx, bz, r2] of way) { const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ex = x - ax - dx * t, ez = z - az - dz * t; if (ex * ex + ez * ez < r2) return true; }
      for (let k = 0; k + 5 < B.length; k += 6) { const dx = x - B[k], dz = z - B[k + 1], a = B[k + 4] * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); if (Math.abs(dx * c + dz * n) < B[k + 2] / 2 + 0.3 && Math.abs(dz * c - dx * n) < B[k + 3] / 2 + 0.3) return true; }
      const nn = nrNear(x, z); if (nn.i < 0) return false; const d0 = (((nn.i * T.ds - T.startS) % T.len) + T.len) % T.len;
      for (const [a, b, sd, rows, , , , , front] of T.def.stands) for (const d of [d0, d0 - T.len]) if (nn.lat * sd > 0 && d > a - 6 && d < b + 6 && nn.dd < (front ? front + 25 : rows > 10 ? 45 : 25)) return true;
      return false;
    };
    lines(O.fence, p => {
      // (a run of less than 9 m between two roads says nothing: left out; a run's last post is held by a slanting stay, as a wire fence's is)
      const pts = cut(p, 3), al = [0]; for (let q = 1; q < pts.length; q++) al.push(al[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1]));
      let run = []; const konec = () => { const R = run; run = []; if (R.length < 4) return; let prev = -1;
        R.forEach((q, e) => { const [x, z] = pts[q], y = nrGround(x, z), r = fb.row([[x, y - 0.05, z], [x, y + 2.2, z]], [W1, W1], [[al[q] / 3, 0], [al[q] / 3, 1]]), g = scen.get(x, z); if (prev >= 0) { fb.link(prev, r, 0, 1); st.fence += 3; } prev = r;
          box(g, x, y - 0.3, z, 0.07, 2.6, 0.07, 0, PO, null, true);
          if (!e || e === R.length - 1) { const [a, b] = pts[R[e ? e - 1 : 1]], X = lerp(x, a, 0.62), Z = lerp(z, b, 0.62); spLimb(g, [x, y + 1.95, z], [X, nrGround(X, Z) - 0.05, Z], 0.04, 0.04, PO); } }); };
      for (let q = 0; q < pts.length; q++) { const [x, z] = pts[q]; if (!out(x, z, 3) || shut(x, z)) konec(); else run.push(q); }
      konec();
    });
    // the closed gates where a service road goes through a fence: two leaves of mesh in a frame of pipes, posts beside the road
    st.gates = 0;
    for (const [x, z, deg, hw = 2.95, o0 = 0] of SP_GATES) {
      if (!out(x, z, 3)) continue; const a = deg * Math.PI / 180, ux = -Math.sin(a), uz = Math.cos(a), g = scen.get(x, z), at = (o, h) => { const X = x + ux * (o + o0), Z = z + uz * (o + o0); return [X, Math.max(spTop(X, Z), nrGround(X, Z)) + h, Z]; };
      for (const o of [-hw, hw]) { const p = at(o, -0.3); box(g, p[0], p[1], p[2], 0.14, 2.75, 0.14, -a, PO, null, true); }
      for (const sd of [-1, 1]) {
        const e = [0.05, hw / 2 - 0.04, hw - 0.13].map(o => [at(sd * o, 0.14), at(sd * o, 2.12)]); let prev = -1; e.forEach(([lo, hi], k) => { const q = fb.row([lo, hi], [W1, W1], [[k * 0.47, 0], [k * 0.47, 0.9]]); if (prev >= 0) fb.link(prev, q, 0, 1); prev = q; });
        for (const k of [0, 2]) { const p = e[k][0]; box(g, p[0], p[1], p[2], 0.07, 1.98, 0.07, -a, W1, null, true); }
        for (const h of [0, 0.5, 1]) spLimb(g, [0, 1, 2].map(c => lerp(e[0][0][c], e[0][1][c], h)), [0, 1, 2].map(c => lerp(e[2][0][c], e[2][1][c], h)), 0.04, 0.04, W1);
      }
      st.gates++;
    }
    st.shut = shut;   // (spVoda: no water where a road, a building or a stand is)
    if (!fb.empty) {
      const m = new THREE.Mesh(fb.geometry(), new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }));
      m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'sepang fences'; root.add(m);
    }
  }

  // a building's four walls (their roof: spFacade's edge), ribbed sheet or streaked render (spTex.stena), one mesh for all of them
  function spStene(st, x, y, z, L, W, h, rot, col, hall) {
    const g = st.stene || (st.stene = new RB(true)), c = Math.cos(rot), s = Math.sin(rot), P = (a, b, v) => [x + a * c - b * s, y + v, z + a * s + b * c], v0 = hall ? 0.002 : 0.252, K = [[-1, 1], [1, 1], [1, -1], [-1, -1]], zam = Math.abs(x * 0.37 + z * 0.21) % 1;
    for (let e = 0; e < 4; e++) { const [a0, b0] = K[e], [a1, b1] = K[(e + 1) % 4], l = (e & 1 ? W : L) / 4, k = e & 1 ? 0.95 : 1, C = col.map(q => q * k), A = [a0 * L / 2, b0 * W / 2], B = [a1 * L / 2, b1 * W / 2];
      const r = g.row([P(...B, -0.4), P(...A, -0.4)], [C, C], [[zam + l, v0], [zam, v0]]), q = g.row([P(...B, h), P(...A, h)], [C, C], [[zam + l, v0 + 0.246], [zam, v0 + 0.246]]); g.link(q, r, 0, 1); }
  }

  // a sheet roof's piece, eaves a -> b, ridge d -> c (seen from above; whichever way round they come), 8 m of the picture along the eaves
  function spStreha(st, a, b, c, d, col, u0 = 0, v0 = 0.503, v1 = 0.997) {   // (v0, v1: the strip of the picture: the ribbed sheet, or a smooth one, SP_PLATNO)
    const g = st.stene || (st.stene = new RB(true)), l = Math.hypot(b[0] - a[0], b[2] - a[2]) / 8, up = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) > 0; if (!up) { [a, b] = [b, a]; [c, d] = [d, c]; }
    const r = g.row([b, a], [col, col], [[u0 + l, v0], [u0, v0]]), q = g.row([c, d], [col, col], [[u0 + l, v1], [u0, v1]]); g.link(q, r, 0, 1);
  }
  // the big grandstand's roofs: smooth pale panels a little stained by the rain (the wall picture's plain middle), a raised seam between them. The ribbed sheet's
  // dark lines ran together over so large a roof and it read as planks, on the round hall as thatch
  const SP_PLATNO = [0.4, 0.31], SP_KREM = [0.87, 0.84, 0.75], SP_OKER = [0.87, 0.77, 0.57];
  const spPlatno = (c, k) => { const n = spNizka() ? 0.78 : 1; return c.map(q => q * k * n); };   // (NIZKA has no tone mapping: as pale there, they would burn out to white)
  function spSiv(g, a, b, wa, wb, col, inn) {   // (a seam from a to b, wa and wb wide at its ends)
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, P = (p, w) => [p[0] - dz / l * w / 2, p[1] + 0.05, p[2] + dx / l * w / 2];
    g.quadO(P(a, wa), P(a, -wa), P(b, -wb), P(b, wb), col, inn);
  }
  // a hall's or a house's roof over its edge (spFacade): two slopes of sheet to a ridge along its length, their gables and a cap; on a hall a row of turning vents
  function spStrehe(st, g, x, y, z, L, W, h, rot, hall, rc) {
    const c = Math.cos(rot), s = Math.sin(rot), dolga = L >= W, l = (dolga ? L : W) / 2 + 0.45, w = (dolga ? W : L) / 2 + 0.45, y0 = y + h + 0.16, n = hall ? w * 0.09 : w * 0.2;
    const P = (u, v, k) => { const a = dolga ? u : v, b = dolga ? v : u; return [x + a * c - b * s, y0 + k, z + a * s + b * c]; }, inn = [x, y0 - 3, z], C = rc.map(q => Math.min(1, q * 1.3)), rob = rc.map(q => q * 0.72), zam = Math.abs(x * 0.21 + z * 0.13) % 1;
    for (const e of [-1, 1]) { spStreha(st, P(-l, e * w, 0), P(l, e * w, 0), P(l, 0, n), P(-l, 0, n), C, zam); g.triO(P(e * l, -w, -0.02), P(e * l, w, -0.02), P(e * l, 0, n), rob, inn); g.quadO(P(-l, e * 0.35, n - 0.02), P(l, e * 0.35, n - 0.02), P(l, 0, n + 0.06), P(-l, 0, n + 0.06), rob, inn); }
    if (hall) for (let u = -l + 5; u < l - 3; u += 11) { const p = P(u, 0, n - 0.05); box(g, p[0], p[1], p[2], 0.9, 0.55, 0.9, rot + 0.6, [0.66, 0.68, 0.7], [0.8, 0.82, 0.83], true); }
  }

  // a building's face (no blank boxes): a dark plinth, a band of windows in panes on each floor, a roof edge wider than the
  // walls and, on the halls, roller doors along the long sides; flat quads 4 cm off the wall. (x, y, z) the middle of its foot, u along L
  function spFacade(g, x, y, z, L, W, h, rot, hall, rc) {
    const c = Math.cos(rot), s = Math.sin(rot), inn = [x, y + h / 2, z], GL = [0.2, 0.27, 0.34], GL2 = [0.29, 0.38, 0.46], PL = [0.5, 0.5, 0.49], DO = [0.55, 0.59, 0.63], FR = [0.82, 0.83, 0.83];
    const edge = [rc[0] * 0.8, rc[1] * 0.8, rc[2] * 0.8]; box(g, x, y + h - 0.35, z, L + 0.9, 0.5, W + 0.9, rot, edge, rc);
    const floors = hall ? [h * 0.62] : h > 4.2 ? [1.0, h * 0.5 + 0.7] : [1.0], wh = hall ? Math.min(1.5, h * 0.16) : 1.3;
    for (const [len, dep, ax] of [[L, W, 0], [W, L, 1]]) for (const sd of [-1, 1]) {
      const Q = (u, v, e) => { const w = sd * (dep / 2 + e), a = ax ? w : u, b = ax ? u : w; return [x + a * c - b * s, y + v, z + a * s + b * c]; };
      const quad = (u0, u1, v0, v1, col, e) => g.quadO(Q(u0, v0, e), Q(u1, v0, e), Q(u1, v1, e), Q(u0, v1, e), col, inn);
      quad(-len / 2, len / 2, -0.4, 0.45, PL, 0.04);
      const n = Math.max(1, Math.round((len - 2) / (hall ? 7 : 3.4))), p = (len - 2) / n;
      floors.forEach((v, f) => { for (let i = 0; i < n; i++) { const u = -len / 2 + 1 + i * p; if (!hall && !f && !ax && i === n >> 1) { quad(u + 0.5, u + 1.7, 0, 2.2, DO, 0.05); continue; } quad(u + 0.25, u + p - 0.25, v, v + wh, (i + f) % 3 ? GL : GL2, 0.05); } });
      if (hall && !ax) for (let i = 0; i < n; i += 2) { const u = -len / 2 + 1 + (i + 0.5) * p; quad(u - 1.9, u + 1.9, 0, Math.min(3.6, h * 0.5), FR, 0.05); quad(u - 1.7, u + 1.7, 0, Math.min(3.4, h * 0.5 - 0.2), DO, 0.08); }
    }
  }

  // the near trees' leaves: the crowns' smooth lumps and fronds broken up in the fragment shader (no vertex more), on the green parts only: sprays of
  // leaves ~40 cm and ~15 cm in the tree's own space, light on their tops and dark in the gaps between, the lumps' rim torn against the sky
  function spListje() {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide });   // (shadowSide: the crowns have upper faces only, which the shadow pass, drawing the backs, left out: bare limbs and crumbs on the grass)
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpP; varying float vSpR;').replace('#include <project_vertex>', `#include <project_vertex>
        vSpP = position; vSpR = abs( dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) ) );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vSpP; varying float vSpR;
        float spHs( vec3 p ) { p = fract( p * vec3( 0.1031, 0.1030, 0.0973 ) ); p += dot( p, p.yxz + 33.33 ); return fract( ( p.x + p.y ) * p.z ); }
        float spNs( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
          return mix( mix( mix( spHs( i ), spHs( i + vec3( 1, 0, 0 ) ), f.x ), mix( spHs( i + vec3( 0, 1, 0 ) ), spHs( i + vec3( 1, 1, 0 ) ), f.x ), f.y ),
            mix( mix( spHs( i + vec3( 0, 0, 1 ) ), spHs( i + vec3( 1, 0, 1 ) ), f.x ), mix( spHs( i + vec3( 0, 1, 1 ) ), spHs( i + vec3( 1, 1, 1 ) ), f.x ), f.y ), f.z ); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        if ( vColor.g > vColor.r * 1.04 ) { float a = spNs( vSpP * vec3( 26.0, 44.0, 26.0 ) ), b = spNs( vSpP * vec3( 62.0, 100.0, 62.0 ) + 7.0 ), n = a * 0.6 + b * 0.4;
          if ( n < 0.74 - vSpR * 1.25 ) discard;
          diffuseColor.rgb *= 0.58 + 0.6 * smoothstep( 0.2, 0.75, n ) + 0.08 * smoothstep( 0.62, 0.8, b ); diffuseColor.r *= 1.0 + 0.16 * smoothstep( 0.5, 0.8, a ); }`);
    };
    mat.customProgramCacheKey = () => 'sepang-listje13'; return mat;
  }

  // the lone trees (def.sk.tr: [x, z, kind]: OSM natural=tree): the palms in the courtyard of the big grandstand, the broadleaved trees along
  // the service roads; not where the builder put a stand, a building or a road (excluded), nor by the track; one instanced draw a kind
  function spLoneTrees({ root, exclPush, excluded }, st) {
    const tr = ((API.T.def.sk || {}).tr || []).concat((API.T.def.okolica || {}).tr || []), R = rng(9139), mat = new THREE.MeshLambertMaterial({ vertexColors: true }), ch = [0, 1].map(k => new IChunks(spTreeGeo(k, false), mat, 4096)), listje = spListje(), bl = [0, 1].map(k => { const g = spNearGeo(k); return Object.assign(new IChunks(g, listje, spNizka() ? 768 : 300), { senca: g.userData.senca }); });
    st.blizu = 0;
    for (let k = 0; k + 2 < tr.length; k += 3) {
      const x = tr[k], z = tr[k + 1], kind = tr[k + 2], nn = nrNear(x, z);
      if ((nn.i >= 0 && nn.dd < 16) || excluded(x, z)) continue;
      const h = kind === 0 ? 9 + R() * 4 : 10 + R() * 6, w = h * (kind === 0 ? 0.75 + R() * 0.15 : 0.95 + R() * 0.3), cv = 0.9 + R() * 0.2;
      const near = nn.i >= 0 && nn.dd < SP_BLIZU; if (near) st.blizu++;
      (near ? bl : ch)[kind ? 1 : 0].add(x, nrGround(x, z) - 0.1, z, R() * TAU, w, h, [cv, cv, cv]); nrShade(x, z, w * (kind === 0 ? 0.34 : 0.42), 1); exclPush(x, z, w * 0.4); (st.krosnje = st.krosnje || []).push([x, z, w * 0.4]); st.trees++;
    }
    for (const c of ch) c.addTo(root, true);
    st.bl = bl;   // (the woods' near trees come in too: spGozd)
  }

  // ---- the race day (P990, PR #1706; after Pikes Peak's, #1702): what the grounds look like on a race day in Selangor, from the
  //      reports of the race weekends (the fans in the grandstands and on the hill stands under umbrellas and in raincoats when the
  //      afternoon storm comes, the shade canopies, the shuttle buses and the jams on the roads to the circuit; the circuit's own pages
  //      on the hill stand as an open grass bank from Turn 9 to Turn 14): the white pyramid canopies of every Malaysian event (khemah) in
  //      rows behind the grandstands and by the banks (drinks, first aid, the marshals' rest), the steel crowd fences, the organisers'
  //      staff in orange and yellow vests, a few small groups of fans on the grass banks of Turns 9 to 14 with their umbrellas up, the
  //      rows of parked motorcycles and the shuttle buses on the service roads, traffic cones and the red and white water-filled barriers
  //      at the canopies. No lettering, no emblems (no red cross: a protected sign). Static scenery in the builder's chunks, beyond the
  //      barriers and off the service roads: nothing collides. Own random stream. Its level: SP_DAN ('A' the canopies, fences and staff
  //      only; 'B' and the fans on the banks, the motorcycles and the buses; 'C' and the fans at every big corner too)
  const SP_DAN = 'C';   // (C chosen by Matej, 9. 12.; A and B: the pictures in docs/slike/sepang-dan-dirke/)
  const SP_FANS = true;   // the fans on the banks (with their umbrellas and fences): false leaves B without them (as A recommends, until Matej's choice)
  function spGozd(drevesa, { root }, st) {   // the woods' palms and rain trees within SP_BLIZU_GOZD m of the road (SP_WOODS.skip), the near kind
    const R = rng(9157); for (const [x, z, sp, h, w] of drevesa) { const c = 0.86 + R() * 0.28; st.bl[sp].add(x, nrGround(x, z) - 0.1, z, R() * TAU, w, h, [c * (0.95 + R() * 0.1), c, c * (0.95 + R() * 0.1)]); nrShade(x, z, w * SP_WOODS.cr[sp], 1); st.trees++; st.blizu++; }
    for (const c of st.bl) {   // (their shadows from copies that only the shadow pass draws, the shared builder's own, but in the tree's own outline (userData.senca) in place of its few big faces: a ragged crown, not a square one)
      const n0 = root.children.length, at = new THREE.BufferAttribute(c.senca, 3); c.addTo(root, true, true);
      for (const m of root.children.slice(n0)) if (m.isInstancedMesh && !m.visible && m.castShadow) { m.geometry.setIndex(null); m.geometry.setAttribute('position', at); }
    }
    delete st.bl;
  }
  function spRaceDay({ scen, exclPush, excluded, CR }, st) {
    const T = API.T, def = T.def, R = rng(9143), L = T.len, PI = Math.PI, nrSlope = API.nrSlope, nrLCf = API.nrLCf, crAt = API.crAt, crowdPut = API.crowdPut;
    const WHITE = [0.95, 0.95, 0.93], POLE = [0.62, 0.63, 0.65], STEEL = [0.68, 0.7, 0.72], DARK = [0.2, 0.21, 0.23], HIO = [1, 0.5, 0.08], HIY = [0.95, 0.86, 0.12];
    const VAL = [[0.8, 0.08, 0.12], [0.06, 0.16, 0.5], [0.95, 0.95, 0.93], [0.98, 0.78, 0.08]];   // the canopies' valances: red, navy, white, yellow (the roofs white)
    const UMB = [[0.86, 0.1, 0.14], [0.1, 0.3, 0.75], [0.98, 0.8, 0.1], [0.95, 0.95, 0.93], [0.2, 0.6, 0.35], [0.95, 0.45, 0.6], [0.98, 0.52, 0.1], [0.3, 0.7, 0.85]];
    const BIKE = [[0.86, 0.12, 0.14], [0.92, 0.92, 0.9], [0.12, 0.3, 0.72], [0.78, 0.8, 0.82], [0.96, 0.72, 0.1], [0.2, 0.55, 0.4]];   // (no black ones: the house rule for the vehicles)
    const BUS = [[0.94, 0.94, 0.92], [0.86, 0.88, 0.9], [0.95, 0.93, 0.86]], STRIPE = [[0.8, 0.08, 0.12], [0.06, 0.2, 0.55], [0.98, 0.72, 0.08]];
    const pick = (a) => a[Math.floor(R() * a.length)], dim = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const sAt = (d) => (((T.startS + d) % L) + L) % L;
    const mine = [], taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const lawn = (x, z) => nrLCf(x, z, 1) < 0.2 && nrLCf(x, z, 2) < 0.2 && nrLCf(x, z, 3) < 0.3;
    // a free spot of radius r at (x, z): dd metres off every part of the track, not on what the builder put down (stands, buildings, roads,
    // trees), none of ours, level
    const free = (x, z, r, dd) => { const nn = nrNear(x, z); return !(nn.i >= 0 && nn.dd < dd) && !excluded(x, z) && !taken(x, z, r) && nrSlope(x, z) < 0.12; };
    const claim = (x, z, r) => { mine.push([x, z, r]); exclPush(x, z, r); CR.avoid(x, z, r); };
    // the frame 'ex' metres beyond the barrier at d metres from the start line on 'side'
    const at = (d, side, ex) => { const q = crAt(sAt(d)); if (!q) return null; const o = side * ((side > 0 ? q.br : q.bl) + ex);
      return { x: q.px + q.nx * o, z: q.pz + q.nz * o, rot: Math.atan2(q.tz, q.tx), ox: q.nx * side, oz: q.nz * side, tx: q.tx, tz: q.tz }; };
    const staff = (x, z, fx, fz, k) => { if (crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col: k % 2 ? HIO : HIY, staff: true, pose: 0 }, 1)) st.dan.people++; };
    const fan = (x, z, fx, fz) => { if (crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col: pick(SP_SHIRTS), staff: true, pose: R() < 0.25 ? 6 : R() < 0.5 ? 4 : 0 }, 1)) st.dan.people++; };

    /* ---- the pieces ---- */
    const khemah = (x, z, rot, w, vc) => {   // a pyramid canopy w x w: four white posts, the white roof to a high point, a valance round it
      const g = scen.get(x, z), y = nrGround(x, z) - 0.03, c = Math.cos(rot), s = Math.sin(rot), P = (a, h, b) => [x + a * c - b * s, y + h, z + a * s + b * c], hw = w / 2, H = 2.4;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, ...P(a * hw * 0.97, 0, b * hw * 0.97), 0.06, H, 0.06, rot, POLE, null, true);
      const C = [P(-hw, H, -hw), P(hw, H, -hw), P(hw, H, hw), P(-hw, H, hw)], C2 = [P(-hw, H - 0.3, -hw), P(hw, H - 0.3, -hw), P(hw, H - 0.3, hw), P(-hw, H - 0.3, hw)], apex = P(0, H + w * 0.3, 0), inn = P(0, H - 1, 0);
      for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; g.triO(C[k], C[j], apex, WHITE, inn); g.triO(C[k], apex, C[j], dim(WHITE, 0.82), P(0, H + w, 0)); g.quadO(C2[k], C2[j], C[j], C[k], vc, inn); }
      st.dan.canopies++;
    };
    const table = (x, z, rot, cool) => { const g = scen.get(x, z), y = nrGround(x, z); box(g, x, y, z, 1.8, 0.76, 0.7, rot, WHITE, WHITE, true); if (cool) box(g, x + Math.cos(rot) * 1.3, y, z + Math.sin(rot) * 1.3, 0.6, 0.45, 0.4, rot, cool, WHITE, true); };
    const loo = (x, z, rot) => { box(scen.get(x, z), x, nrGround(x, z) - 0.03, z, 1.15, 2.25, 1.15, rot, [0.3, 0.52, 0.68], WHITE, true); };
    const tcone = (x, z) => { cone(scen.get(x, z), x, nrGround(x, z), z, 0.17, 0.7, 5, HIO, WHITE, 0); };
    const water = (x, z, rot, k) => { box(scen.get(x, z), x, nrGround(x, z) - 0.02, z, 1.95, 0.8, 0.5, rot, k % 2 ? WHITE : [0.82, 0.1, 0.12], null, true); };
    const fence = (x, z, rot) => {   // a steel crowd fence 2.5 m x 1.1 m: the frame (the bars between it: too thin to see from the car) on two feet
      const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot);
      box(g, x, y + 1.02, z, 2.45, 0.06, 0.06, rot, STEEL, null, true); box(g, x, y + 0.2, z, 2.45, 0.05, 0.05, rot, STEEL, null, true);
      for (const a of [-1.2, 1.2]) { box(g, x + a * c, y, z + a * s, 0.06, 1.08, 0.06, rot, STEEL, null, true); box(g, x + a * c, y, z + a * s, 0.12, 0.05, 0.7, rot, DARK, null, true); }
      for (const a of [-0.6, 0, 0.6]) box(g, x + a * c, y + 0.2, z + a * s, 0.03, 0.82, 0.03, rot, STEEL, null, true);
      st.dan.fences++;
    };
    const umbrella = (x, z, col) => { const g = scen.get(x, z), y = nrGround(x, z); box(g, x, y + 0.9, z, 0.03, 1.15, 0.03, 0, DARK, null, true); cone(g, x, y + 1.85, z, 0.55 + R() * 0.15, 0.28, 8, col, col, R() * TAU); };
    const bike = (x, z, rot) => {   // a parked motorcycle (a step-through or a small sports bike, 1.9 m), on its stand
      const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot), col = pick(BIKE), lean = 0.06;
      for (const a of [-0.7, 0.7]) box(g, x + a * c, y, z + a * s, 0.56, 0.56, 0.1, rot, DARK, DARK, true);
      box(g, x - lean * s, y + 0.38, z + lean * c, 1.25, 0.34, 0.28, rot, col, dim(col, 1.08), true);
      box(g, x - 0.2 * c - lean * s, y + 0.72, z - 0.2 * s + lean * c, 0.6, 0.1, 0.26, rot, DARK, DARK, true);
      box(g, x + 0.62 * c, y + 0.6, z + 0.62 * s, 0.06, 0.45, 0.6, rot, DARK, DARK, true);
      st.dan.bikes++;
    };
    const bus = (x, z, rot) => {   // a shuttle bus 11 m: light paint, a stripe, the dark band of its windows, the wheels
      const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot), col = pick(BUS), sc = pick(STRIPE), L2 = 5.5, W2 = 1.25, P = (a, h, b) => [x + a * c - b * s, y + h, z + a * s + b * c];
      box(g, x, y + 0.35, z, 11, 2.85, 2.5, rot, col, dim(col, 0.96), true);
      for (const sd of [1, -1]) { const b = sd * (W2 + 0.005), inn = P(0, 1.6, 0);
        g.quadO(P(-L2 + 0.4, 1.55, b), P(L2 - 0.3, 1.55, b), P(L2 - 0.3, 2.75, b), P(-L2 + 0.4, 2.75, b), [0.16, 0.2, 0.24], inn);
        g.quadO(P(-L2 + 0.2, 0.75, b), P(L2 - 0.2, 0.75, b), P(L2 - 0.2, 1.15, b), P(-L2 + 0.2, 1.15, b), sc, inn);
        for (const a of [-3.6, 3.6]) g.quadO(P(a - 0.5, 0, b * 1.002), P(a + 0.5, 0, b * 1.002), P(a + 0.5, 0.95, b * 1.002), P(a - 0.5, 0.95, b * 1.002), DARK, inn); }
      g.quadO(P(L2 + 0.005, 1.2, -W2 + 0.15), P(L2 + 0.005, 1.2, W2 - 0.15), P(L2 + 0.005, 2.9, W2 - 0.15), P(L2 + 0.005, 2.9, -W2 + 0.15), [0.16, 0.2, 0.24], P(0, 1.6, 0));
      st.dan.buses++;
    };

    /* ---- the canopies behind the grandstands: a row of 3 to 6 (one in five 5 m wide), tables under some, two portable toilets at the end of
       the row, the water-filled barriers and cones along the front, two of the staff ---- */
    const row = (d, side, n, exs) => {
      for (const ex of exs) {
        const p0 = at(d, side, ex); if (!p0) return false;
        const pts = []; let ok = true;
        for (let k = 0; k < n + 1 && ok; k++) { const a = (k - n / 2) * 4.2, x = p0.x + p0.tx * a, z = p0.z + p0.tz * a; if (!free(x, z, 2.6, 12) || !lawn(x, z)) ok = false; else pts.push([x, z]); }
        if (!ok) continue;
        const vc = pick(VAL);
        pts.forEach(([x, z], k) => {
          if (k === n) { const c = Math.cos(p0.rot), s = Math.sin(p0.rot); loo(x - c * 0.7, z - s * 0.7, p0.rot); loo(x + c * 0.7, z + s * 0.7, p0.rot); claim(x, z, 2.2); return; }
          const w = R() < 0.2 ? 5 : 3; khemah(x, z, p0.rot, w, vc); if (R() < 0.6) table(x, z, p0.rot, R() < 0.5 ? [0.2, 0.42, 0.78] : null); claim(x, z, w * 0.75);
        });
        for (let k = 0; k < n; k++) { const a = (k - n / 2 + 0.5) * 4.2, x = p0.x + p0.tx * a - p0.ox * 3, z = p0.z + p0.tz * a - p0.oz * 3; if (!free(x, z, 0.8, 8)) continue; if (k % 2) water(x, z, p0.rot, k); else tcone(x, z); }
        for (const a of [-n * 2.1 - 3.6, n * 2.1 + 3.6]) { const x = p0.x + p0.tx * a - p0.ox * 1.5, z = p0.z + p0.tz * a - p0.oz * 1.5; staff(x, z, -p0.ox + p0.tx * 0.3, -p0.oz + p0.tz * 0.3, st.dan.people); }
        st.dan.rows++; return true;
      }
      return false;
    };
    for (const sd of def.stands || []) { const [d0, d1, side] = sd, n = Math.max(3, Math.min(6, Math.round((d1 - d0) / 40))), exs = sd[8] && sd[7] !== 'BANTING' ? [0, 12, 24, 36].map(e => sd[8] + e) : [26, 32, 40, 50];   // (a stand set back from the barrier: behind its rear edge)
      for (let d = d0 + 20; d < d1 - 10; d += Math.max(60, (d1 - d0) / 2)) row(d, side, n, exs); }

    /* ---- the banks: small groups of fans on the grass (two to six, a few sitting), their umbrellas up, a run of crowd fences between them
       and the barrier, a canopy behind them now and then, one of the staff at the fence's end ---- */
    const near = (tx0, tz0) => { let bd = 1e9, bs = 0; for (let s = 0; s < L; s += 4) { const q = crAt(s); const dd = (q.px - tx0) ** 2 + (q.pz - tz0) ** 2; if (dd < bd) { bd = dd; bs = s; } } return ((bs - T.startS) % L + L) % L; };
    const bank = (d, side) => {
      for (const ex of [7, 10, 14, 20]) {
        const p = at(d, side, ex); if (!p || !free(p.x, p.z, 4, 14) || !lawn(p.x, p.z)) continue;
        const nf = 3 + Math.floor(R() * 3); let fences = 0;
        for (let k = 0; k < nf; k++) { const a = (k - (nf - 1) / 2) * 2.5, x = p.x + p.tx * a - p.ox * 2.6, z = p.z + p.tz * a - p.oz * 2.6; if (free(x, z, 0.5, 6) && !excluded(x, z)) { fence(x, z, p.rot); fences++; } }
        if (!fences) continue;
        const nfan = 2 + Math.floor(R() * 5), nu = 1 + Math.floor(R() * Math.min(3, nfan));
        for (let k = 0; k < nfan; k++) { const a = (R() - 0.5) * nf * 2.2, b = R() * 2.4, x = p.x + p.tx * a + p.ox * b, z = p.z + p.tz * a + p.oz * b; fan(x, z, -p.ox, -p.oz); if (k < nu) umbrella(x + p.tx * 0.15, z + p.tz * 0.15, pick(UMB)); }
        staff(p.x + p.tx * (nf * 1.25 + 0.8) - p.ox * 1.6, p.z + p.tz * (nf * 1.25 + 0.8) - p.oz * 1.6, -p.ox, -p.oz, 1);
        if (R() < 0.5) { const x = p.x + p.ox * 9, z = p.z + p.oz * 9; if (free(x, z, 2.4, 16) && lawn(x, z)) { khemah(x, z, p.rot, 3, pick(VAL)); claim(x, z, 2.4); } }
        claim(p.x + p.ox * 1.2, p.z + p.oz * 1.2, nf * 1.3 + 1); st.dan.groups++; return true;
      }
      return false;
    };
    if (SP_DAN !== 'A') {
      const turns = def.turns || [], pickT = SP_DAN === 'C' ? [0, 1, 3, 8, 9, 10, 11, 12, 13, 14] : [8, 9, 10, 11, 12, 13];   // (the hill stand's banks, Turns 9 to 14; with C every big corner)
      if (SP_FANS) for (const k of pickT) { if (!turns[k]) continue; const d0 = near(turns[k][0], turns[k][1]);
        for (const dd of [-50, -20, 15, 45]) for (const side of [1, -1]) if (R() < 0.6) bank(d0 + dd + (R() - 0.5) * 10, side); }

      /* ---- the service roads: rows of parked motorcycles (8 to 20 at a time, side by side), the shuttle buses waiting nose to tail ---- */
      const S = (def.sk || {}).svc || []; let buses = 0, rowsB = 0;
      for (let k = 0, w = 0; k < S.length; w++) {
        const n = S[k], p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); k += 1 + n * 2;
        for (let q = 0; q + 1 < n; q++) {
          const [ax, az] = p[q], [bx, bz] = p[q + 1], len = Math.hypot(bx - ax, bz - az); if (len < 30) continue;
          const tx = (bx - ax) / len, tz = (bz - az) / len, rot = Math.atan2(tz, tx), mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz);
          if (nn.i >= 0 && (nn.dd < 30 || nn.dd > 260)) continue;
          const sd = R() < 0.5 ? 1 : -1, ox = -tz * sd, oz = tx * sd;
          if (buses < 6 && len > 40 && R() < 0.3) {
            const nb = Math.min(3, Math.floor((len - 10) / 13)); let ok = nb > 0;
            for (let b = 0; b < nb && ok; b++) { const a = (b - (nb - 1) / 2) * 13, x = mx + tx * a + ox * 4.8, z = mz + tz * a + oz * 4.8; if (taken(x, z, 6) || nrSlope(x, z) > 0.1 || (nrNear(x, z).i >= 0 && nrNear(x, z).dd < 20)) ok = false; }
            if (ok) { for (let b = 0; b < nb; b++) { const a = (b - (nb - 1) / 2) * 13, x = mx + tx * a + ox * 4.8, z = mz + tz * a + oz * 4.8; bus(x, z, rot); claim(x, z, 6); buses++; } continue; }
          }
          if (rowsB < 12 && R() < 0.5) {
            const nb = 8 + Math.floor(R() * 13), x0 = mx + ox * 4.6, z0 = mz + oz * 4.6; let put = 0;
            if (taken(x0, z0, nb * 0.45) || nrSlope(x0, z0) > 0.1) continue;
            for (let b = 0; b < nb; b++) { const a = (b - (nb - 1) / 2) * 0.9, x = x0 + tx * a, z = z0 + tz * a; if (nrNear(x, z).i >= 0 && nrNear(x, z).dd < 20) continue; bike(x, z, rot + sd * PI / 2 + (R() - 0.5) * 0.25); put++; }
            if (put) { claim(x0, z0, nb * 0.45 + 1); rowsB++; }
          }
        }
      }
    }
  }

  // the big grandstand between the straights as its outline (OSM: one building round both stands and the courtyard with the palms): behind
  // each stand the roof goes on over the concourse to the outline's rear edge (35 m from the road, a bay 8 m deeper every 50 m), a step under
  // the builder's roof over the tiers, on columns at the corners; the round end inside the last hairpin: a low round hall under a shallow
  // cone, as big as fits behind the barrier there
  function spStandRoofs(o, st) {
    const { scen, exclPush, CR } = o, T = API.T, def = T.def, sk = def.sk || {}, RC = [0.93, 0.94, 0.95], RU = [0.68, 0.64, 0.55], RE = [0.88, 0.85, 0.77], COL = [0.86, 0.87, 0.9];
    const big = (def.stands || []).filter(q => q[4] && (q[3] >= 12 || q[8])), L = T.len, dOf = (s) => { let d = s - T.startS; d = ((d % L) + L) % L; return d > L / 2 ? d - L : d; };
    st.roofs = 0;
    for (const line0 of sk.gs || []) {
      const P = [], line = [];
      for (let k = 0; k + 1 < line0.length; k += 2) {   // (a point every 10 m at most: the roof follows the stand along the long edges)
        if (k) { const x0 = line0[k - 2], z0 = line0[k - 1], n = Math.ceil(Math.hypot(line0[k] - x0, line0[k + 1] - z0) / 10); for (let e = 1; e < n; e++) line.push(x0 + (line0[k] - x0) * e / n, z0 + (line0[k + 1] - z0) * e / n); }
        line.push(line0[k], line0[k + 1]); }
      for (let k = 0; k + 1 < line.length; k += 2) {
        const x = line[k], z = line[k + 1], i = T.nearestIdx(x, z), s = i * T.ds, d = dOf(s);
        const sd = big.find(q => { const a = q[0], b = q[1]; return (d >= a - 2 && d <= b + 2) || (d + L >= a - 2 && d + L <= b + 2) || (d - L >= a - 2 && d - L <= b + 2); });
        if (!sd) { P.push(null); continue; }
        const rows = sd[3], f0 = Math.max(T.bl[i] + 2.6, sd[8] || 0), oF = f0 + rows * 0.95 + 0.55, [fx, fz] = API.atSf(s, -oF), [gx, gz] = API.atSf(s, -f0);
        const top = nrGround(gx, gz) + 0.1 + 0.55 + (rows - 1) * 0.6 + 1.2 + 3.1 - 0.4, dep = Math.hypot(x - fx, z - fz);
        P.push({ x, z, fx, fz, yF: top, yR: top - 0.05 * dep, i });
      }
      for (let k = 0; k + 1 < P.length; k++) {
        const A = P[k], B = P[k + 1]; if (!A || !B) continue;
        const g = scen.get(A.x, A.z), mx = (A.x + B.x + A.fx + B.fx) / 4, mz = (A.z + B.z + A.fz + B.fz) / 4, my = (A.yF + B.yF) / 2;
        if (Math.hypot(A.fx - B.fx, A.fz - B.fz) > 0.5) {   // (the bays' side edges: no roof of their own, the fascia only)
          spStreha(st, [A.x, A.yR, A.z], [B.x, B.yR, B.z], [B.fx, B.yF, B.fz], [A.fx, A.yF, A.fz], spPlatno(SP_KREM, 0.98 + 0.04 * (k & 1)), k * 1.25, ...SP_PLATNO);
          spSiv(g, [A.x, A.yR, A.z], [A.fx, A.yF, A.fz], 0.22, 0.22, spPlatno(SP_KREM, 0.8), [mx, my - 5, mz]);
          g.quadO([A.fx, A.yF - 0.3, A.fz], [B.fx, B.yF - 0.3, B.fz], [B.x, B.yR - 0.3, B.z], [A.x, A.yR - 0.3, A.z], RU, [mx, my + 5, mz]);
          st.roofs++;
        }
        g.quadO([A.x, A.yR, A.z], [B.x, B.yR, B.z], [B.x, B.yR - 0.3, B.z], [A.x, A.yR - 0.3, A.z], RE, [mx, my, mz]);   // the fascia along the rear edge
      }
      for (let k = 0; k < P.length; k++) { const A = P[k]; if (!A) continue;   // the columns at the corners, a little in from the edge
        const x = A.x + (A.fx - A.x) * 0.06, z = A.z + (A.fz - A.z) * 0.06, y0 = nrGround(x, z) - 0.3;
        box(scen.get(x, z), x, y0, z, 0.5, A.yR - 0.3 - y0, 0.5, T.hd[A.i], COL);
        exclPush(A.x, A.z, 6); exclPush((A.x + A.fx) / 2, (A.z + A.fz) / 2, 8); CR.avoid((A.x + A.fx) / 2, (A.z + A.fz) / 2, 7); }
    }
    if (sk.gsr) {
      const [cx, cz, r0] = sk.gsr, N = 24; let r = r0;
      for (let k = 0; k < N; k++) { const a = k / N * TAU, ux = Math.cos(a), uz = Math.sin(a);   // (as big as stays 4 m behind the barrier all round)
        while (r > 8) { const x = cx + ux * r, z = cz + uz * r, i = T.nearestIdx(x, z); if (Math.hypot(x - T.px[i], z - T.pz[i]) >= T.bl[i] + 4) break; r -= 0.5; } }
      if (r > 8) {
        const g = scen.get(cx, cz), y0 = nrGround(cx, cz), H = 6.2, ri = r * 0.72, WALL = [0.9, 0.89, 0.86], GL = [0.36, 0.46, 0.55];
        const rim = (rr, y) => { const q = []; for (let k = 0; k <= N; k++) { const a = k / N * TAU; q.push([cx + Math.cos(a) * rr, y, cz + Math.sin(a) * rr]); } return q; };
        const e0 = rim(r, y0 + H), e1 = rim(r, y0 + H - 0.35), w0 = rim(ri, y0 + H - 0.35), w1 = rim(ri, y0 + 3.0), w2 = rim(ri, y0 + 1.0), w3 = rim(ri, y0 - 0.6), ap = [cx, y0 + H + 1.6, cz], lo = [cx, y0, cz];
        for (let k = 0; k < N; k++) {
          { const mid = [(e0[k][0] + e0[k + 1][0]) / 2, 0, (e0[k][2] + e0[k + 1][2]) / 2]; spStreha(st, e0[k], e0[k + 1], [ap[0] + (mid[0] - ap[0]) * 0.001, ap[1], ap[2] + (mid[2] - ap[2]) * 0.001], ap, spPlatno(SP_OKER, 0.98 + 0.04 * (k & 1)), k * 0.31, ...SP_PLATNO); spSiv(g, e0[k], ap, 0.26, 0.05, spPlatno(SP_OKER, 0.8), lo); }   // the shallow cone
          g.quadO(e0[k], e0[k + 1], e1[k + 1], e1[k], RE, lo);   // its edge
          g.quadO(e1[k], e1[k + 1], w0[k + 1], w0[k], RU, ap);   // the eaves from below
          g.quadO(w0[k], w0[k + 1], w1[k + 1], w1[k], WALL, lo); g.quadO(w1[k], w1[k + 1], w2[k + 1], w2[k], k % 3 ? GL : WALL, lo); g.quadO(w2[k], w2[k + 1], w3[k + 1], w3[k], WALL, lo);   // the hall: a band of windows
          if (k % 2 === 0) { const a = k / N * TAU, x = cx + Math.cos(a) * (r - 0.6), z = cz + Math.sin(a) * (r - 0.6), yb = nrGround(x, z) - 0.3; box(g, x, yb, z, 0.4, y0 + H - 0.35 - yb, 0.4, -a, COL); }
        }
        exclPush(cx, cz, r + 3); CR.avoid(cx, cz, r + 2); st.round = Math.round(r * 10) / 10;
      }
    }
  }

  // ---- the stands on the banks (P30): the grass banks round the circuit (OSM: the ten hill stands' outlines as drawn there, ways
  //      1105232828-35, 1106524868, 1106762515; their names not taken) get a small open stand on each run of bank along the barrier, as the
  //      reports of the race weekends show them: low concrete terraces of four to six steps cut into the grass, 22 to 32 m long, a steel
  //      rail at the front (most of the bank stays grass: the fans sit on it, spRaceDay). Not within 20 m of
  //      the builder's stands (def.stands, untouched: the barriers' logic reads them), not on what the builder put down. Static scenery
  //      in the builder's chunks; the trees and the race day keep clear of it. Own random stream. Its look: B (chosen 18. 12.;
  //      white shade sails on posts over the terraces; A, the open terraces, and B: the pictures on claude/sepang-tribune-11-12). No fans
  //      on the steps: the race day's fans on the banks stay as they are (as few spectators as may be)
  const SP_HS = [[-624, -113, -623.5, -130.5, -633.5, -178.5, -634.5, -220, -620.5, -287.5, -613.5, -309, -592.5, -351.5, -604.5, -366, -618, -375, -652.5, -382, -669.5, -377.5, -676.5, -366.5, -689.5, -296.5, -698, -267.5, -696, -260.5, -690.5, -260.5, -676.5, -287, -671.5, -285, -642, -354.5, -638.5, -353, -686, -245, -694.5, -191.5, -693.5, -165, -683, -131.5, -653.5, -129.5],
    [-14.5, -564.5, 6, -530.5, 8.5, -502, -6.5, -439, -9.5, -409, -13.5, -300, 29, -303, 29.5, -355.5, 44.5, -470, 44, -510, 39.5, -526, 27, -548.5, 31.5, -551, 21.5, -582],
    [-13.5, -300, -12.5, -278.5, -2.5, -238, 18, -209.5, 29, -201.5, 67.5, -189.5, 86.5, -190, 129.5, -205, 108.5, -246, 85, -238.5, 72.5, -238, 47.5, -245.5, 35, -267, 29, -303],
    [129.5, -205, 143, -215.5, 222, -318.5, 201, -318.5, 186, -329.5, 170.5, -310, 175.5, -306.5, 108.5, -246],
    [541.5, 148, 520.5, 165.5, 477.5, 189, 490.5, 229.5, 527, 226, 518.5, 208.5, 579.5, 160.5, 632.5, 95, 612.5, 85.5, 606.5, 78.5, 601, 80, 570.5, 120],
    [490.5, 229.5, 444, 240.5, 441, 250, 426, 252, 407.5, 247, 408, 236, 359, 223.5, 355, 236, 317, 229, 315.5, 226, 307, 227.5, 311, 171.5, 433.5, 193, 477.5, 189],
    [307, 227.5, 268, 222.5, 228.5, 230, 222, 166, 311, 171.5],
    [16.5, 577, -18, 573, -45.5, 563.5, -74, 544, -78, 548.5, -110.5, 520.5, -67.5, 495.5, -47.5, 513, -24, 524, -1, 530, 15, 529],
    [16.5, 577, 15, 529, 34, 527, 61, 516.5, 85, 499.5, 121, 462.5, 130.5, 448.5, 153.5, 398.5, 161, 364.5, 162.5, 317, 155.5, 274.5, 143.5, 243.5, 140, 215.5, 143, 204, 157, 185, 179, 168.5, 222, 166, 228, 222, 204, 226, 196.5, 234.5, 207.5, 294, 211, 343, 203, 395, 180, 453, 153.5, 497.5, 112, 538, 68.5, 564, 32.5, 575.5],
    [-648, 200.5, -640.5, 254.5, -633, 252.5, -628.5, 269.5, -637, 271.5, -634.5, 285, -612.5, 326.5, -576, 368, -544, 392, -516, 408.5, -479.5, 419.5, -419, 419, -396, 414.5, -341, 390.5, -283.5, 360, -247.5, 359, -229.5, 374.5, -209.5, 357, -198, 330, -218, 313.5, -257, 305.5, -284, 321, -319, 352, -371.5, 380, -422.5, 396.5, -459, 398, -492.5, 392, -535, 372, -562.5, 348, -602, 296.5, -617.5, 254, -618.5, 233, -611.5, 198.5]];
  function spBanks({ scen, exclPush, excluded, CR }, st) {
    const T = API.T, def = T.def, L = T.len, R = rng(9161), crAt = API.crAt;
    const CON = [0.66, 0.66, 0.64], CONT = [0.8, 0.8, 0.77], RAIL = [0.7, 0.72, 0.74], SAIL = [0.96, 0.96, 0.94], POST = [0.62, 0.63, 0.65], GRS = [0.28, 0.35, 0.17];   // (GRS: the grass, multiplied by the terrain's colour; measured against the lawn beside it)
    const dOf = (s) => (((s - T.startS) % L) + L) % L;
    const inP = (P, x, z) => { let c = false; for (let a = 0, b = P.length - 2; a < P.length; b = a, a += 2) if ((P[a + 1] > z) !== (P[b + 1] > z) && x < (P[b] - P[a]) * (z - P[a + 1]) / (P[b + 1] - P[a + 1]) + P[a]) c = !c; return c; };
    const busy = (d, side, h) => (def.stands || []).some(q => q[2] === side && [0, L, -L].some(e => d + e + h > q[0] - 20 && d + e - h < q[1] + 20));
    const B = st.banks = { stands: 0, steps: 0, sails: 0 };
    const stand = (sa, sb, side, fr) => {   // from sa to sb (m along the track), fr metres beyond the barrier
      const rows = 4 + Math.floor(R() * 3), dep = 0.9, n = Math.max(2, Math.round((sb - sa) / 4)), S = [];
      for (let m = 0; m <= n; m++) {
        const q0 = crAt(sa + (sb - sa) * m / n); if (!q0) return false; const q = Object.assign({}, q0);   // (crAt's frame is shared: a copy)
        const f0 = (side > 0 ? q.br : q.bl) + fr, P = (o) => [q.px + q.nx * side * o, q.pz + q.nz * side * o], gr = [];
        for (let k = 0; k <= rows; k++) { const [x, z] = P(f0 + k * dep); if (excluded(x, z)) return false; gr.push(nrGround(x, z)); }
        S.push({ P, gr, f0 });
      }
      const hi = new Array(rows + 1).fill(-1e9);   // the highest ground under each step's edge, every metre along the stand (a hump between two frames would stick out of the steps)
      for (let u = 0; u <= n * 4; u++) { const q = crAt(sa + (sb - sa) * u / (n * 4)); if (!q) return false; const f0 = (side > 0 ? q.br : q.bl) + fr; for (let k = 0; k <= rows; k++) { const o = side * (f0 + k * dep); hi[k] = Math.max(hi[k], nrGround(q.px + q.nx * o, q.pz + q.nz * o)); } }
      const y = []; for (let k = 0; k < rows; k++) { const v = Math.max(hi[k], hi[k + 1]); y.push(Math.max(v + 0.25, k ? y[k - 1] + 0.32 : -1e9)); }   // (the steps level along the stand, over the bank's highest point under each)
      for (let m = 0; m < n; m++) {
        const A = S[m], C = S[m + 1];
        for (let k = 0; k < rows; k++) {
          const o = A.f0 + (k + 0.5) * dep, oc = C.f0 + (k + 0.5) * dep, [ax, az] = A.P(o), [cx, cz] = C.P(oc), len = Math.hypot(cx - ax, cz - az) + 0.06;
          const yb = Math.min(A.gr[k], A.gr[k + 1], C.gr[k], C.gr[k + 1]) - 0.3, mx = (ax + cx) / 2, mz = (az + cz) / 2;
          box(scen.get(mx, mz), mx, yb, mz, len, y[k] - yb, dep + 0.04, Math.atan2(cz - az, cx - ax), CON, CONT, true); B.steps++;
        }
        const [ax, az] = A.P(A.f0 - 0.15), [cx, cz] = C.P(C.f0 - 0.15), mx = (ax + cx) / 2, mz = (az + cz) / 2;   // the rail: a bar and a post at each end
        box(scen.get(mx, mz), mx, y[0] + 0.95, mz, Math.hypot(cx - ax, cz - az) + 0.05, 0.05, 0.05, Math.atan2(cz - az, cx - ax), RAIL, null, true);
        for (const [px, pz] of m ? [[cx, cz]] : [[ax, az], [cx, cz]]) { const g0 = nrGround(px, pz) - 0.1; box(scen.get(px, pz), px, g0, pz, 0.05, y[0] + 1 - g0, 0.05, 0, RAIL, null, true); }
      }
      for (let m = 0; m < n; m += 2) {   // the shade sails: white cloth from the front posts up to the back ones, every 8 m (an odd stand's last one 4 m)
        const A = S[m], C = S[Math.min(m + 2, n)], yf = y[0] + 2.7, yr = y[rows - 1] + 3.4, f = (Q, o, yy) => { const [x, z] = Q.P(o); return [x, yy, z]; };
        const ob = rows * dep + 0.3, a0 = f(A, A.f0 + 0.2, yf), c0 = f(C, C.f0 + 0.2, yf), a1 = f(A, A.f0 + ob, yr), c1 = f(C, C.f0 + ob, yr), g = scen.get(a0[0], a0[2]);
        const mid = [(a0[0] + c1[0]) / 2, (yf + yr) / 2, (a0[2] + c1[2]) / 2];
        g.quadO(a0, c0, c1, a1, SAIL, [mid[0], mid[1] - 5, mid[2]]); g.quadO(a0, c0, c1, a1, [0.84, 0.84, 0.82], [mid[0], mid[1] + 5, mid[2]]);
        for (const p of [a0, c0, a1, c1]) { const g0 = nrGround(p[0], p[2]) - 0.1; box(scen.get(p[0], p[2]), p[0], g0, p[2], 0.1, p[1] - g0, 0.1, 0, POST, null, true); }
        B.sails++;
      }
      // the grass bank round the front and the two ends (OSM has only grass there, no concrete: no bare walls where the ground falls along the stand):
      // from just under the steps' edge down to the ground at 1:1.5, steeper where there is no room (at least 1 m clear of the barrier; at least 1.2 m: the service roads keep 1.5 m clear)
      const rim = [], grass = (x, z) => API.nrGCol(x, z).map((v, i) => v * GRS[i]);
      const toe = (m, k, a, f) => {   // the edge at frame m under the step edge k, the bank falling away along the track (a: -1, 0, 1) and towards the barrier (f: 0, 1)
        const Q = S[m], [x, z] = Q.P(Q.f0 + k * dep), yc = y[Math.max(0, k - 1)] - 0.08, E = S[a < 0 ? 1 : n - 1].P(S[a < 0 ? 1 : n - 1].f0 + k * dep), [fx, fz] = Q.P(Q.f0 + k * dep - 1);
        const el = Math.hypot(x - E[0], z - E[1]), h = Math.hypot(a, f), dx = ((a ? (x - E[0]) / el : 0) + f * (fx - x)) / h, dz = ((a ? (z - E[1]) / el : 0) + f * (fz - z)) / h, lim = f ? (fr - 1) * h : 9;
        let t = 1.2; for (let u = 1.2; u <= lim && !excluded(x + dx * u, z + dz * u); u += 0.25) { t = u; if (nrGround(x + dx * u, z + dz * u) >= yc - u / 1.5) break; }
        const tx = x + dx * t, tz = z + dz * t; rim.push([[x, yc, z], [tx, nrGround(tx, tz) - 0.06, tz], grass(x, z), grass(tx, tz)]);
      };
      for (let k = rows; k >= 0; k--) toe(0, k, -1, 0);
      toe(0, 0, -1, 1); for (let m = 0; m <= n; m++) toe(m, 0, 0, 1); toe(n, 0, 1, 1);
      for (let k = 0; k <= rows; k++) toe(n, k, 1, 0);
      for (let i = 1; i < rim.length; i++) {
        const [a, b, ca, cb] = rim[i - 1], [d, c, cd, cc] = rim[i], inn = [(a[0] + d[0]) / 2, Math.min(b[1], c[1]) - 4, (a[2] + d[2]) / 2], g = scen.get(a[0], a[2]);
        if (a[0] === d[0] && a[2] === d[2]) g.triO(a, b, c, ca, inn); else g.quadO(a, b, c, d, ca, inn, null, [ca, cb, cc, cd]);
      }
      for (const s of S) { const [x, z] = s.P(s.f0 + rows * dep / 2); exclPush(x, z, rows * dep / 2 + 6); CR.avoid(x, z, rows * dep / 2 + 0.5); }
      B.stands++; return true;
    };
    for (const P of SP_HS) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < P.length; k += 2) { x0 = Math.min(x0, P[k]); x1 = Math.max(x1, P[k]); z0 = Math.min(z0, P[k + 1]); z1 = Math.max(z1, P[k + 1]); }
      const hits = { 1: [], '-1': [] };   // where the bank begins outward of the barrier, every 4 m along the track (up to 30 m beyond it)
      for (let s = 0; s < L; s += 4) {
        const q = crAt(s); if (!q || q.px < x0 - 50 || q.px > x1 + 50 || q.pz < z0 - 50 || q.pz > z1 + 50) continue;
        for (const side of [1, -1]) { const b = side > 0 ? q.br : q.bl; for (let f = 3; f <= 30; f += 1.5) { const o = side * (b + f); if (inP(P, q.px + q.nx * o, q.pz + q.nz * o)) { hits[side].push([s, f]); break; } } }
      }
      for (const side of [1, -1]) {
        const H = hits[side];
        for (let a = 0, k = 1; k <= H.length; k++) {
          if (k < H.length && H[k][0] - H[k - 1][0] <= 8) continue;
          const run = H.slice(a, k), len = run.length ? run[run.length - 1][0] - run[0][0] : 0; a = k;
          if (len < 28) continue;
          const n = len < 140 ? 1 : 2;   // (one stand on a short run, two on a long one)
          for (let j = 0; j < n; j++) {
            const sl = 22 + R() * 10, sm = run[0][0] + len * (j + 0.5) / n, sa = sm - sl / 2, sb = sm + sl / 2;
            if (busy(dOf(sm), side, sl / 2)) continue;
            let f = 0; for (const [s, ff] of run) if (s >= sa - 2 && s <= sb + 2) f = Math.max(f, ff);
            stand(sa, sb, side, f + 0.5);
          }
        }
      }
    }
  }

  // the paving, the bins and the lamps round the open stands on OSM's banks end at the service roads behind them (out.paveOff: outlines, 0.3 m
  // past the asphalt's edge; js/world-ljudje.js): behind SALAK TINGGI the road runs 101-106 m from the centre line
  function spProsto(o) {
    const T = API.T, S = (T.def.sk || {}).svc || [], H = 2.8, off = o.out.paveOff || (o.out.paveOff = []);
    const F = (T.def.stands || []).filter(s => s[8] > 60).map(s => { const i = T.idx(T.startS + (s[0] + s[1]) / 2), e = s[2] * (s[8] + 7); return [T.px[i] + T.nx[i] * e, T.pz[i] + T.nz[i] * e, (s[1] - s[0]) / 2 + 25]; });
    for (let k = 0; k < S.length; k += 1 + S[k] * 2) for (let q = 0; q + 1 < S[k]; q++) {
      const [ax, az, bx, bz] = S.slice(k + 1 + q * 2, k + 5 + q * 2), dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz); if (l < 0.1) continue;
      if (!F.some(([x, z, r]) => { const t = clamp(((x - ax) * dx + (z - az) * dz) / (l * l), 0, 1); return Math.hypot(ax + dx * t - x, az + dz * t - z) < r; })) continue;
      const nx = -dz / l * H, nz = dx / l * H, ex = dx / l, ez = dz / l;   // (a metre longer each way: no wedge open at a bend)
      off.push([[ax - ex + nx, az - ez + nz], [bx + ex + nx, bz + ez + nz], [bx + ex - nx, bz + ez - nz], [ax - ex - nx, az - ez - nz]]);
    }
  }

  // LK.extra: the service roads, the buildings by the circuit (OSM outlines as boxes: white, cream and grey render, grey cladding on the big
  // halls; flat roofs, grey, blue or red metal), the lone trees; before the crowds and the builder's trees, which keep clear of them
  // the lawns as on the photographs of the circuit: short, an uneven olive with straw-coloured and worn, brownish parts, no mower's stripes
  // (instead of World's own look of a mown lawn: the key's N counts it among the natural ones)
  // no drawn relief on the traps (js/vzmetenje.js colours every ground's waves; raked stones show none): only the look, the ground under the wheels keeps its height
  function spMirno(m) {
    const prej = m.onBeforeCompile, kljuc = 'spMirno|' + m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { prej.call(m, sh, r); sh.fragmentShader = sh.fragmentShader.replace('void main() {', '#define uVzK 0.0\nvoid main() {'); };
    m.customProgramCacheKey = () => kljuc; m.needsUpdate = true;
  }
  function spTrava(m) {
    m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uPat = m.userData.uPat || (m.userData.uPat = { value: 1 });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSpG;').replace('#include <project_vertex>', '#include <project_vertex>\nvSpG = vec3((modelMatrix * vec4(transformed, 1.0)).xz, -mvPosition.z);');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
        varying vec3 vSpG; uniform float uPat;
        float spH(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
        float spN(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(spH(i), spH(i + vec2(1.0, 0.0)), u.x), mix(spH(i + vec2(0.0, 1.0)), spH(i + vec2(1.0, 1.0)), u.x), u.y); }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
        { vec3 gc = diffuseColor.rgb; float gg = clamp((gc.g - max(gc.r, gc.b)) * 8.0, 0.0, 1.0);
          gg = max(gg, smoothstep(0.2, 0.34, (gc.g - gc.b) / max(gc.g, 0.01)) * (1.0 - smoothstep(1.08, 1.24, gc.r / max(gc.g, 0.01))));   // (a verge's corner as yellow as it is green is grass too: left out it was a brown patch with straight sides; the red earth and the grey paving stay)
          if (gg > 0.0) {
            vec2 q = vec2(vSpG.x * 0.8 - vSpG.y * 0.6, vSpG.x * 0.6 + vSpG.y * 0.8); float nr = 1.0 - smoothstep(45.0, 130.0, vSpG.z), L = dot(gc, vec3(0.3, 0.59, 0.11));
            float a = spN(q * 0.024) * 0.6 + spN(vSpG.xy * 0.071 + 13.1) * 0.4, b = spN(q * 0.31 + 3.7), c = spN(vSpG.xy * 1.9 + 9.1);
            float e = spN(q * 5.7 + 21.0) - 0.5, nb = 1.0 - smoothstep(18.0, 48.0, vSpG.z);   // (e: the single tufts, close by only)
            float d = 0.5 + (a - 0.5) * 0.48 + (b - 0.5) * 0.34 + (c - 0.5) * 0.3 * nr;
            vec3 s = mix(vec3(L), gc, 0.42) * vec3(0.96, 0.95, 0.75);   // (olive green: rain falls here all the year round)
            s = mix(s, L * vec3(1.16, 1.06, 0.62), smoothstep(0.46, 0.74, d) * 0.42 * uPat);   // (the drier parts, straw)
            s = mix(s, L * vec3(1.1, 0.97, 0.7), smoothstep(0.6, 0.78, d) * 0.36 * uPat);   // (worn thin)
            diffuseColor.rgb = mix(gc, s * (1.0 + (a - 0.5) * 0.24 + ((b - 0.5) * 0.16 + (c - 0.5) * 0.26) * nr + e * 0.26 * nb), gg);
          } }`);
    };
    m.customProgramCacheKey = () => 'spTravaN14';
    m.needsUpdate = true;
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
  function spExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const o0 = Object.assign({}, o), { scen, exclPush, CR } = o, sk = API.T.def.sk || {}, R = rng(9137), st = { road: 0, buildings: 0, trees: 0 };
    o.out.paveFine = 1.5;   // (the paving in front of the stands laid on the ground every 1.5 m: before PUTRAJAYA it rose and sank through the bank's grass)
    spProsto(o);
    spRoads(o, st); spObcestje(o, st); spSopi(o, st); spOkolica(o, st);
    const b6 = (sk.bld || []).concat((API.T.def.okolica || {}).bld || []), WALL = [[0.94, 0.93, 0.9], [0.9, 0.87, 0.78], [0.84, 0.85, 0.86], [0.72, 0.74, 0.77]], ROOF = [[0.42, 0.44, 0.47], [0.24, 0.34, 0.52], [0.6, 0.26, 0.18]];
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const wc = h > 6 ? WALL[3] : WALL[Math.floor(R() * 3)], rc = ROOF[h > 6 ? 0 : Math.floor(R() * 3)];
      spStene(st, x, y, z, L, W, h, rot, wc, h > 6); spFacade(scen.get(x, z), x, y, z, L, W, h, rot, h > 6, rc); spStrehe(st, scen.get(x, z), x, y, z, L, W, h, rot, h > 6, rc);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); (st.hise = st.hise || []).push([x, z, L, W, rot]); st.buildings++;
    }
    spStandRoofs(o, st);
    if (st.stene) { const map = spTex.stena(), m = new THREE.Mesh(st.stene.geometry(), new THREE.MeshLambertMaterial({ map, vertexColors: true })); if (o.out.ownTex) o.out.ownTex.push(map); delete st.stene;
      m.receiveShadow = m.castShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'sepang walls'; o.root.add(m); }
    spBanks(o, st);
    spLoneTrees(o, st);
    const kr = st.krosnje || [], hi = st.hise; delete st.krosnje; delete st.hise; const bliznja = []; spOdprto = { krosnje: kr, bliznja, konec() { spGozd(bliznja, o0, st); spSence(kr, hi, st); spVoda(o0, st); spTla(o0, st); } };   // (closed by SP_WOODS.done)
    st.dan = { level: SP_DAN, rows: 0, canopies: 0, fences: 0, groups: 0, people: 0, bikes: 0, buses: 0 };
    spRaceDay(o, st);
    o.excluded = () => true;   // (the shared passes chained after this one, with this same object: no square-cornered patches of soil on the lawns, no round tufts brighter than the grass)
    return st;
  }

  /* ---- the circuit's asphalt (round 16): the rubbered line in the tyres' long streaks, darker where they brake, the part nobody drives on paler with dust
     (both fainter on NIZKA, whose picture has more contrast),
     and the whole stretch from Turn 7 to Turn 12 laid anew (in 2023, the rest is the asphalt of 2016: the resurfacing's designer and press reports; where
     exactly it starts and ends, a guess): darker, a tarred joint at each end and down the middle. Only the shader, no meshes: aSpR on the road's own meshes (the racing line's offset, how
     hard they brake there, 1); the pit lane and the rest with the same material have none and stay as they were ---- */
  const SP_NOVO = [[2496, 3920]];   // (metres along the road's own samples, from the finish line)
  function spAsfalt(out) {
    const T = API.T, N = T.N, ds = T.ds, w = T.w, rl = T.gl || T.rl, brk = new Float32Array(N), mat = out.asphaltMat;
    for (const c of T.corners) if (c.sev >= 2) for (let k = -60; k <= 14; k++) { const i = (c.i0 + k + N) % N; brk[i] = Math.max(brk[i], k < -10 ? sstep(-60, -14, k) : 1 - sstep(-4, 14, k)); }
    out.root.traverse((m) => {
      const g = m.isMesh && m.material === mat && m.geometry, u = g && g.attributes.uv, p = g && g.attributes.position; if (!u) return;
      const A = new Float32Array(u.count * 3);
      for (let i = 0; i < u.count; i++) {
        const j = Math.round(u.getY(i) * 8 / ds) % N, o = u.getX(i) * 8 - w; if (!(j >= 0) || Math.hypot(p.getX(i) - T.px[j] - T.nx[j] * o, p.getZ(i) - T.pz[j] - T.nz[j] * o) > 0.05) return;   // (not the road itself)
        A[i * 3] = rl[j]; A[i * 3 + 1] = brk[j]; A[i * 3 + 2] = 1;
      }
      g.setAttribute('aSpR', new THREE.BufferAttribute(A, 3));
    });
    const niz = spNizka(), F = (v) => v.toFixed(2), P = SP_NOVO.map(([a, b]) => `spJ(s, ${F(a)}, ${F(b)}, nw, jo, pd);`).join(' ');
    // (on a prototype of its own, not on the material: js/world-cesta.js wears only an asphalt without a shader of its own, and takes this one in)
    Object.setPrototypeOf(mat, Object.assign(Object.create(Object.getPrototypeOf(mat)), {
      onBeforeCompile(sh) {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aSpR; varying vec3 vSpR; varying vec3 vSpU;')
          .replace('#include <project_vertex>', `#include <project_vertex>\nvSpR = aSpR; vSpU = vec3(uv.y * 8.0, uv.x * 8.0 - ${F(w)}, -mvPosition.z);`);
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
          varying vec3 vSpR; varying vec3 vSpU;
          float spAh(vec2 p) { p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
          float spAn(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(spAh(i), spAh(i + vec2(1.0, 0.0)), u.x), mix(spAh(i + vec2(0.0, 1.0)), spAh(i + vec2(1.0, 1.0)), u.x), u.y); }
          void spJ(float s, float a, float b, inout float nw, inout float jo, inout float pd) { float i = step(a, s) * step(s, b); nw = max(nw, i); pd = min(pd, 0.4 + 0.6 * smoothstep(0.0, 40.0, max(a - s, s - b))); jo = max(jo, 1.0 - smoothstep(0.12, 0.2, min(abs(s - a), abs(s - b)))); }`)
          .replace('#include <color_fragment>', `#include <color_fragment>
          if (vSpR.z > 0.5) {
            float s = vSpU.x, o = vSpU.y, d = o - vSpR.x, nr = 1.0 - smoothstep(35.0, 110.0, vSpU.z), e = smoothstep(0.0, 25.0, min(s, ${F(T.len)} - s));   // (e: the noise fades out at the finish line, where the lap's metres start again)
            float a = 0.5 + (spAn(vec2(o * 3.1 + 40.0, s * 0.045)) - 0.5) * nr * e, b = 0.5 + (spAn(vec2(o * 0.35 + 9.0, s * 0.06)) - 0.5) * e;
            float nw = 0.0, jo = 0.0, pd = 1.0; ${P}   // (pd: the dust, thinner on the new asphalt and thinning out over the 40 m before it, so the joint is no hard step from pale to dark)
            jo = max(jo, nw * (1.0 - smoothstep(0.05, 0.11, abs(o + 0.4))) * nr) * step(abs(o), ${F(w - 0.5)});
            float gu = exp(-d * d / 7.0) * (${niz ? '0.14 + 0.16' : '0.2 + 0.22'} * vSpR.y) * (0.45 + 1.1 * a), pr = smoothstep(2.6, 7.5, abs(d) + (b - 0.5) * 2.0);
            diffuseColor.rgb *= mix(vec3(1.0), vec3(${niz ? '1.1, 1.09, 1.06' : '1.14, 1.125, 1.09'}), pr * pd) * (1.0 - gu * (1.0 - 0.35 * nw)) * (1.0 - 0.13 * nw) * (1.0 - 0.5 * jo);
          }`);
      },
      customProgramCacheKey() { return 'spAsfalt17' + (niz ? 'N' : ''); },
    }));
  }

  /* Fewer draw calls from SREDNJA up (»Videz, 18. krog«; NIZKA has js/telefon-spoj.js), the picture kept. The still meshes of one look (material, name,
     order, shadow) are joined, on VISOKA with the small instanced things laid out as plain points among them, and cut again into fewer, compact pieces,
     their triangles in order by squares of 24 m; of each piece js/perf-mesta.js draws only the stretch in the view. Nothing is left out. As on Pembrey
     (js/world-pembrey.js, peZdruzi). Called by js/perf-mesta.js once the world is whole */
  const SP_KOS = [15000, 9000, 20000, 18000], SP_ID = new THREE.Matrix4(), SP_P0 = THREE.Object3D.prototype;   // (points to a piece: without a shadow, with one (that one is drawn twice), the clumps of the verge, on VISOKA things with no picture and the lap's asphalt)
  // materials with no picture that look alike: one of them does for all
  const spEnak = (t) => (!t.isMeshLambertMaterial || t.map || t.transparent || t.alphaMap || t.emissiveMap || t.clippingPlanes ? t.uuid :
    [t.color.getHex(), t.emissive.getHex(), t.emissiveIntensity, t.side, t.shadowSide, t.vertexColors, t.opacity, t.alphaTest, t.polygonOffset, t.polygonOffsetFactor, t.polygonOffsetUnits, t.flatShading, t.depthWrite, t.depthTest, t.fog, t.visible, t.customProgramCacheKey(), JSON.stringify(Object.keys(t.userData).sort())].join());
  // an instanced mesh as plain points in the world: the same places, normals and colours
  function spRazpri(m) {
    const g = m.geometry, A = g.attributes, I = g.index, nv = A.position.count, n = m.count, ni = I ? I.count : nv, P = new Float32Array(n * ni * 3), N = new Float32Array(n * ni * 3), C = new Float32Array(n * ni * 3), M = new THREE.Matrix4(), K = new THREE.Matrix3(), v = new THREE.Vector3(), c = m.instanceColor && m.instanceColor.array;
    for (let k = 0, o = 0; k < n; k++) { m.getMatrixAt(k, M); M.premultiply(m.matrix); K.getNormalMatrix(M); const r = M.determinant() < 0;
      for (let q = 0; q < ni; q++, o += 3) { const j = r ? q - q % 3 + 2 - q % 3 : q, i = I ? I.getX(j) : j; v.fromBufferAttribute(A.position, i).applyMatrix4(M).toArray(P, o); v.fromBufferAttribute(A.normal, i).applyMatrix3(K).normalize().toArray(N, o);
        for (let e = 0; e < 3; e++) C[o + e] = A.color.array[i * A.color.itemSize + e] * (c ? c[k * 3 + e] : 1); } }
    const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.BufferAttribute(P, 3)); h.setAttribute('normal', new THREE.BufferAttribute(N, 3)); h.setAttribute('color', new THREE.BufferAttribute(C, 3)); return h;
  }
  function spZdruzi(w, tier) {
    const lo = new Set(), L = new Map(), cull = new Map(), noter = (v, d) => { if (!v || typeof v !== 'object' || d > 3) return; if (v.isObject3D) { if (v !== w.root) lo.add(v); return; } if (ArrayBuffer.isView(v) || v.isBufferGeometry || v.isMaterial || v.isTexture) return;
      for (const e of Array.isArray(v) ? v.slice(0, 400) : Object.values(v)) noter(e, d + 1); };
    for (const k in w) if (k !== 'root' && k !== 'cull') noter(w[k], 0);   // (what the world hands out by itself stays its own)
    for (const c of w.cull || []) cull.set(c.m, c);
    const st = (p) => { for (; p && p !== w.root; p = p.parent) if (lo.has(p) || !p.visible || p.type !== 'Group' || p.name || Object.keys(p.userData).length || !p.matrix.equals(SP_ID)) return false; return p === w.root; };
    const moj = (m) => m.isMesh && !m.isSkinnedMesh && !m.children.length && m.visible && m.frustumCulled && !lo.has(m) && !m.matrixAutoUpdate && !Array.isArray(m.material) && !m.material.wireframe && !m.customDepthMaterial && m.onBeforeRender === SP_P0.onBeforeRender && m.onAfterRender === SP_P0.onAfterRender;
    if (tier > 1) { const V = []; w.root.traverse((m) => { const A = m.isInstancedMesh && m.geometry.attributes; if (!A || !moj(m) || m.castShadow || !st(m.parent) || Object.keys(A).sort().join() !== 'color,normal,position' || m.material.map || !m.material.isMeshLambertMaterial || !/function\s*\(/.test(m.material.customProgramCacheKey().split('|').pop()) || Object.keys(m.userData).some(k => !/^(vb|th|tb|vbw|ov)$/.test(k))) return; V.push(m); });
      const S = new Set((w.shadowLo || []).flat());
      for (const m of V) { if (S.has(m)) continue; const q = new THREE.Mesh(spRazpri(m), m.material); q.receiveShadow = m.receiveShadow; q.renderOrder = m.renderOrder; q.layers.mask = m.layers.mask; q.name = m.name; q.matrixAutoUpdate = false; m.parent.add(q); m.parent.remove(m); if (cull.has(m)) { cull.delete(m); w.cull = w.cull.filter(c => c.m !== m); } } }
    w.root.traverse((m) => {
      const t = m.material, g = m.geometry; if (!m.isMesh || m.isInstancedMesh || !moj(m) || cull.has(m) || !m.matrix.equals(SP_ID)) return;
      if (Object.keys(m.userData).some(k => k !== 'rob' && k !== 'lj') || g.groups.length || Object.keys(g.morphAttributes).length || g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return;
      const p = st(m.parent) ? w.root : m.parent, A = g.attributes; if (Object.values(A).some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute)) return;
      const k = [p.uuid, spEnak(t), m.name, m.castShadow, m.receiveShadow, m.renderOrder, m.layers.mask, !!m.userData.rob, !!m.userData.lj, Object.keys(A).filter(n => n !== 'aPr' && n !== 'aVz').sort().map(n => n + A[n].itemSize + A[n].normalized + A[n].array.constructor.name + !!A[n].noSeason)].join('|');
      if (!L.has(k)) L.set(k, []); L.get(k).push(m);
    });
    let iz = 0, v = 0;
    for (const M of L.values()) {
      if (M.length < 2) continue;
      const m0 = M[0], g = new THREE.BufferGeometry(), nv = M.reduce((n, m) => n + m.geometry.attributes.position.count, 0), names = new Map(), ix = M.some(m => m.geometry.index);
      for (const m of M) for (const n in m.geometry.attributes) if (!names.has(n)) names.set(n, m.geometry.attributes[n]);
      for (const [n, a0] of names) { const B = new a0.array.constructor(nv * a0.itemSize); let o = 0;   // (aPr, aVz, the worn edge's and the dust's: nought where a mesh has none, as the shader reads it)
        for (const m of M) { const a = m.geometry.attributes[n], c = m.geometry.attributes.position.count * a0.itemSize; if (a) B.set(a.array.subarray(0, c), o); o += c; }
        const b = new THREE.BufferAttribute(B, a0.itemSize, a0.normalized); if (a0.noSeason) b.noSeason = true; g.setAttribute(n, b); }
      if (ix) { const C = (m) => (m.geometry.index || m.geometry.attributes.position).count, U = new Uint32Array(M.reduce((n, m) => n + C(m), 0)); let o = 0, b = 0;
        for (const m of M) { const I = m.geometry.index; for (let i = 0, n = C(m); i < n; i++) U[o++] = (I ? I.array[i] : i) + b; b += m.geometry.attributes.position.count; } g.setIndex(new THREE.BufferAttribute(U, 1)); }
      // the pieces go into the group's own first meshes: their places in the scene, by which the see-through ones are drawn one over another, stay
      const G = spKosi(g, M.length, tier > 1 && !m0.name && (!m0.material.map || g.attributes.aSpR) ? SP_KOS[3] : SP_KOS[m0.castShadow ? 1 : 0]); G.forEach((h, i) => { M[i].geometry.dispose(); M[i].geometry = h; M[i].material = m0.material; });
      for (const m of M.slice(G.length)) { m.parent.remove(m); m.geometry.dispose(); }
      if (w.cullFog && w.cullFog.includes(m0)) w.cullFog = w.cullFog.filter(m => m.parent);
      iz += M.length; v += G.length;
    }
    return { iz, v };
  }
  // a geometry cut into at most mx pieces of about kos points, each a compact place, its triangles in order by squares of 24 m halved again and again across the longer side
  // (without an index: things made one after another; triangles that touch stay together and in their order, for a patch lies on another by the order they are drawn in)
  function spKosi(g, mx, kos) {
    const p = g.attributes.position.array, I = g.index ? g.index.array : null, n = (I ? I.length : g.attributes.position.count) / 3 | 0, Q = new Map();
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, od = 0; const daj = (t, x, z) => { const a = Math.floor(x / 24), b = Math.floor(z / 24), k = a + ',' + b; let q = Q.get(k); if (!q) Q.set(k, q = { x: a * 24, z: b * 24, T: [] }); q.T.push(t); };
    const konec = (t) => { for (let i = od; i < t; i++) daj(i, (x0 + x1) / 2, (z0 + z1) / 2); od = t; };
    for (let t = 0; t < n; t++) { const a = (I ? I[t * 3] : t * 3) * 3, b = (I ? I[t * 3 + 1] : t * 3 + 1) * 3, c = (I ? I[t * 3 + 2] : t * 3 + 2) * 3;
      if (I) { daj(t, (p[a] + p[b] + p[c]) / 3, (p[a + 2] + p[b + 2] + p[c + 2]) / 3); continue; }
      const a0 = Math.min(p[a], p[b], p[c]), a1 = Math.max(p[a], p[b], p[c]), b0 = Math.min(p[a + 2], p[b + 2], p[c + 2]), b1 = Math.max(p[a + 2], p[b + 2], p[c + 2]);
      if (t > od && (a0 > x1 + 0.3 || a1 < x0 - 0.3 || b0 > z1 + 0.3 || b1 < z0 - 0.3 || x1 - x0 > 60 || z1 - z0 > 60)) { konec(t); x0 = z0 = 1e9; x1 = z1 = -1e9; }   // (60 m: a strip along the whole lap is no one thing)
      x0 = Math.min(x0, a0); x1 = Math.max(x1, a1); z0 = Math.min(z0, b0); z1 = Math.max(z1, b1); }
    if (!I) konec(n);
    const deli = (L, m) => { if (L.length < 2) return m > 1 ? [L] : L; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, s = 0, u = 0, i = 0; for (const q of L) { a0 = Math.min(a0, q.x); a1 = Math.max(a1, q.x); b0 = Math.min(b0, q.z); b1 = Math.max(b1, q.z); s += q.T.length; }
      if (a1 - a0 >= b1 - b0) L.sort((q, r) => q.x - r.x || q.z - r.z); else L.sort((q, r) => q.z - r.z || q.x - r.x);
      const h = m >> 1, f = m > 1 ? h / m : 0.5; while (i < L.length - 1 && (i === 0 || u < s * f)) u += L[i++].T.length;
      return m > 1 ? [...(h > 1 ? deli(L.slice(0, i), h) : [L.slice(0, i)]), ...(m - h > 1 ? deli(L.slice(i), m - h) : [L.slice(i)])] : [...deli(L.slice(0, i), 1), ...deli(L.slice(i), 1)]; };
    const m = Math.min(mx, Math.max(1, Math.round(n * 3 / kos))), S = m > 1 ? deli([...Q.values()], m) : [[...Q.values()]], R = new Int32Array(g.attributes.position.count);
    return S.filter(L => L.length).map((L) => {
      const T = deli(L, 1).flatMap(q => q.T), V = [], J = new Uint32Array(T.length * 3), h = new THREE.BufferGeometry(); R.fill(-1);
      for (let t = 0; t < T.length; t++) for (let k = 0; k < 3; k++) { const a = I ? I[T[t] * 3 + k] : T[t] * 3 + k; if (R[a] < 0) { R[a] = V.length; V.push(a); } J[t * 3 + k] = R[a]; }
      for (const n in g.attributes) { const a = g.attributes[n], s = a.itemSize, B = new a.array.constructor(V.length * s); for (let i = 0; i < V.length; i++) for (let k = 0; k < s; k++) B[i * s + k] = a.array[V[i] * s + k];
        const b = new THREE.BufferAttribute(B, s, a.normalized); if (a.noSeason) b.noSeason = true; h.setAttribute(n, b); }
      if (I) h.setIndex(new THREE.BufferAttribute(V.length > 65535 ? J : new Uint16Array(J), 1)); h.computeBoundingSphere(); h.computeBoundingBox(); return h;
    });
  }
  /* »Videz, 19. krog«: the clumps of the verge, instanced in chunks of 160 m (eight of them in one view), laid out as plain points in fewer, longer pieces: the same
     blades, normals, colours and wind (each blade's own sway in spW and spV, its phase in spW.w). A season that repaints the instances repaints these; they stay on
     the world's distance list for the lower settings */
  function spTrate(w) {
    const L = new Map(), S = new Map((w.cull || []).map(c => [c.m, c])), M4 = new THREE.Matrix4(); let n = 0;
    w.root.traverse((m) => { const t = m.material; if (!m.isInstancedMesh || !m.visible || !m.parent || m.parent.name !== 'verge' || !m.instanceColor || m.castShadow || Array.isArray(t) || !/(^|\|)tuftWind$/.test(t.customProgramCacheKey())) return; if (!L.has(t)) L.set(t, []); L.get(t).push(m); });
    for (const [t, M] of L) {
      const nv = M.reduce((k, m) => k + m.count * m.geometry.attributes.position.count, 0), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), W = new Float32Array(nv * 4), V = new Float32Array(nv * 2), Id = new Float32Array(nv), J = [], od = []; let o = 0;
      for (const m of M) { const g = m.geometry, p = g.attributes.position, q = g.attributes.normal, I = g.index, D = m.position; od.push(o);
        for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M4); const e = M4.elements, sx = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], sy = e[4] * e[4] + e[5] * e[5] + e[6] * e[6], sz = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
          for (let k = 0; k < (I ? I.count : p.count); k++) J.push(o + (I ? I.array[k] : k));
          for (let v = 0; v < p.count; v++, o++) { const x = p.getX(v), y = p.getY(v), z = p.getZ(v), a = q.getX(v) / sx, b = q.getY(v) / sy, c = q.getZ(v) / sz, k = y * y * 0.16; Id[o] = o;
            P[o * 3] = e[0] * x + e[4] * y + e[8] * z + e[12] + D.x; P[o * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13] + D.y; P[o * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] + D.z;
            const nx = e[0] * a + e[4] * b + e[8] * c, ny = e[1] * a + e[5] * b + e[9] * c, nz = e[2] * a + e[6] * b + e[10] * c, l = Math.hypot(nx, ny, nz) || 1; N[o * 3] = nx / l; N[o * 3 + 1] = ny / l; N[o * 3 + 2] = nz / l;
            W[o * 4] = k * e[0]; W[o * 4 + 1] = k * e[2]; W[o * 4 + 2] = k * 0.7 * e[8]; W[o * 4 + 3] = e[12] * 0.31 + e[14] * 0.23; V[o * 2] = k * 0.7 * e[10]; } } }
      const g = new THREE.BufferGeometry(); for (const [a, A, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 3], ['spW', W, 4], ['spV', V, 2], ['spId', Id, 1]]) g.setAttribute(a, new THREE.BufferAttribute(A, s)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(J), 1));
      const G = spKosi(g, 64, SP_KOS[2]), kje = new Uint8Array(nv), v1 = new Uint32Array(nv); g.dispose();
      G.forEach((h, q) => { const a = h.attributes.spId.array; for (let v = 0; v < a.length; v++) { kje[a[v]] = q; v1[a[v]] = v; } h.deleteAttribute('spId'); h.attributes.color.noSeason = true; });
      const f = t.onBeforeCompile, key = t.customProgramCacheKey; t.customProgramCacheKey = function () { return key.call(this) + 'Sp'; };
      t.onBeforeCompile = function (sh, r) { f.call(this, sh, r); sh.vertexShader = sh.vertexShader.replace('uniform float uWind;', 'uniform float uWind;\nattribute vec4 spW;\nattribute vec2 spV;').replace('float wPh = 0.0;', 'float wPh = spW.w;')
        .replace(/float wK = [^;]*;\s*transformed\.x \+= [^;]*;\s*transformed\.z \+= [^;]*;/, 'float wA = sin(uWind * 2.1 + wPh), wB = sin(uWind * 1.63 + wPh * 1.3);\ntransformed.x += spW.x * wA + spW.z * wB;\ntransformed.z += spW.y * wA + spV.x * wB;'); };
      const p0 = M[0].parent; for (const h of G) { const m = new THREE.Mesh(h, t), c = h.boundingSphere; m.receiveShadow = M[0].receiveShadow; m.renderOrder = M[0].renderOrder; m.matrixAutoUpdate = false; p0.add(m); spOkno(m, 0.5); n++; if (w.cull && S.has(M[0])) w.cull.push({ m, x: c.center.x, z: c.center.z, r: c.radius }); }
      M.forEach((m, j) => { const c = m.geometry.attributes.color, u = m.instanceColor, s = c.itemSize;
        const barve = () => { let q = od[j]; for (let i = 0; i < m.count; i++) for (let v = 0; v < c.count; v++, q++) { const d = G[kje[q]].attributes.color.array, x = v1[q] * 3; for (let k = 0; k < 3; k++) d[x + k] = c.array[v * s + k] * u.array[i * 3 + k]; } for (const h of G) h.attributes.color.needsUpdate = true; };
        barve(); Object.defineProperty(u, 'needsUpdate', { set(v) { if (v === true) { this.version++; barve(); } } }); m.visible = false; });
      const R = new Set(M); if (w.cull) w.cull = w.cull.filter(c => !R.has(c.m));
    }
    return n;
  }
  // what js/perf-mesta.js does, for a mesh whose material moves its points a little (it draws those whole): only the stretch of triangles in the view; pad: m around the boxes
  function spOkno(m, pad, min = 16) {
    const F = new THREE.Frustum(), M4 = new THREE.Matrix4(), v = new THREE.Vector3(), g = m.geometry, p = g.attributes.position.array, I = g.index && g.index.array, T = I ? I.length : g.attributes.position.count, seg = Math.max(min, Math.ceil(T / 3 / 1536)) * 3, B = [], K = [];   // (B: the runs' boxes, K: those of sixteen runs)
    for (let a = 0; a < T; a += seg) { const b = new THREE.Box3(); for (let j = a; j < Math.min(T, a + seg); j++) b.expandByPoint(v.fromArray(p, (I ? I[j] : j) * 3)); if (!(B.length & 15)) K.push(new THREE.Box3()); B.push(b.expandByScalar(pad)); K[K.length - 1].union(b); }
    m.onBeforeRender = (r, sc, cam) => { F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let a = 0, b = B.length;
      while (a < b) { if (!(a & 15) && !F.intersectsBox(K[a >> 4])) a += 16; else if (!F.intersectsBox(B[a])) a++; else break; }
      while (b > a) { if ((!(b & 15) || b === B.length) && !F.intersectsBox(K[(b - 1) >> 4])) b = (b - 1) & ~15; else if (!F.intersectsBox(B[b - 1])) b--; else break; }
      if (a < b) g.setDrawRange(a * seg, Math.min(T, b * seg) - a * seg); else g.setDrawRange(0, 0); };
    m.onAfterRender = () => g.setDrawRange(0, Infinity);
  }
  // the rows of the stands' seats and the flags: drawn whole up to now; their triangles set in order by place, only those in the view drawn
  function spVrste(w) {
    w.root.traverse((m) => { const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || m.castShadow || (m.name !== 'standSteps' && m.name !== 'flags') || !m.matrix.equals(SP_ID) || m.onBeforeRender !== SP_P0.onBeforeRender || g.groups.length || g.drawRange.count !== Infinity || Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute)) return;
      const s = g.boundingSphere && g.boundingSphere.clone(), h = spKosi(g, 1, 1e9)[0]; if (!h) return; if (s) h.boundingSphere = s; h.boundingBox = null; m.geometry = h; g.dispose(); spOkno(m, m.name === 'flags' ? 4 : 1); });
  }
  // the small still things of the whole lap (up to 12000 triangles; js/perf-mesta.js draws those under 600 whole, the others in long runs): cut in short runs of their own, so not drawn at all when none of them is in the view
  function spDrobno(w) {
    const lo = new Set((w.cull || []).map(c => c.m));
    w.root.traverse((m) => { const g = m.geometry, t = m.material; if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || Array.isArray(t) || !m.frustumCulled || lo.has(m) || m.matrixAutoUpdate || !m.matrix.equals(SP_ID) || m.onBeforeRender !== SP_P0.onBeforeRender || m.onAfterRender !== SP_P0.onAfterRender) return;
      for (let p = m; p; p = p.parent) if (/^(people|scene|scenes|sceneThings|life)$/.test(p.name) || !p.matrix.equals(SP_ID)) return;
      const n = (g.index || g.attributes.position).count / 3; if (!(n > 0 && n <= 12000) || g.groups.length || g.drawRange.count !== Infinity || Object.values(g.attributes).some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute || a.usage !== THREE.StaticDrawUsage)) return;
      spOkno(m, 0.2, 1); });
  }
  // the jets' three ribbons of smoke in one mesh: each still written by js/world-rbring.js (rbAirStep) in its own part of the arrays; what a ribbon does not use yet lies in one point
  function spDim(A) {
    const X = A && A.trails; if (!X || X.length !== 3 || X.some(t => !t.m.isMesh || t.P.length !== X[0].P.length)) return;
    const np = X[0].P.length / 6, m = X[0].m, U = X[0].m.geometry.attributes.uv.array, P = new Float32Array(np * 18), C = new Float32Array(np * 24), V = new Float32Array(np * 12), I = [], g = new THREE.BufferGeometry(), vid = [false, false, false];
    X.forEach((t, j) => { V.set(U, j * np * 4); for (let k = 1; k < np; k++) { const a = (j * np + k - 1) * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } });
    const p = new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage), c = new THREE.BufferAttribute(C, 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', p); g.setAttribute('color', c); g.setAttribute('uv', new THREE.BufferAttribute(V, 2)); g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const vse = { set needsUpdate(v) { p.needsUpdate = c.needsUpdate = v; } };
    X.forEach((t, j) => { if (j) { t.m.parent.remove(t.m); t.m.material.dispose(); } t.m.geometry.dispose(); t.P = P.subarray(j * np * 6, (j + 1) * np * 6); t.C = C.subarray(j * np * 8, (j + 1) * np * 8);
      const skrij = (n) => { for (let i = n * 6; i < t.P.length; i++) t.P[i] = n ? t.P[n * 6 - 6 + i % 3] : 0; for (let i = n * 8; i < t.C.length; i++) t.C[i] = 0; vse.needsUpdate = true; };
      t.m = { get visible() { return vid[j]; }, set visible(v) { if (vid[j] && !v) skrij(0); vid[j] = v; m.visible = vid.some(Boolean); }, geometry: { attributes: { position: vse, color: vse }, setDrawRange(a, n) { skrij(n ? n / 6 + 1 : 0); } } }; });
    m.geometry = g; m.visible = false;
  }
  function spLahko(w, track, opts, scene) {   // (NIZKA as before)
    if (!(opts.tier > 0)) return World.perfMesta.mark(w, track, opts, scene);
    return API.ownRnd(() => { const r = spZdruzi(w, opts.tier); if (opts.tier > 1) spTrate(w); spVrste(w); spDrobno(w); const q = World.perfMesta.mark(w, track, opts, scene, 600); return { iz: r.iz, v: r.v, meshes: q.meshes, tris: q.tris }; });
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    sepang: { tablaZad: true, ban: SP_BAN, at: SP_AT, nums: 15, numC: ['#0b1f6b', '#fff', '#f5c400'], shirts: SP_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.04, 1.0, 0.88], gravel: true, noVid: true, railProfil: true, barTone: (c, i, side, k) => { if (k) return c; const v = 0.8 + 0.1 * API.NR.n3(i * 0.21, side * 40 + 300); return c.map(q => [q[0] * v, q[1] * v, q[2] * v * 0.99]); },   // (the steel barrier as the W beam it is, galvanised steel dulled by the weather, not a smooth pale band)
      pitBox: [-30, 300, 1], mow: 0.22, mowB: 0, edge: [1.05, 1.0, 0.82], ground: spTrava, paveC: [0.62, 0.6, 0.56],   // (the pit building on the right of the main straight; sand-coloured gravel traps, def.gravelStrips; no farms among the estates)
      woods: SP_WOODS, extra: spExtra, lane: true, postSh: false, fl: { my: MY }, get ck() { return spNizka() ? 2 : 1; }, tableEnkrat: true, tierCast: false,   // (ck: chunks twice as big on NIZKA, fewer draws; above it the start drew ~100k more vertices with them for no fewer calls; tableEnkrat: one set of braking boards a corner, not a second beside Track.brakeBoards)
      // standKot: BANTING, moved back to its place in the sources (phase 3): the random placement round the lap goes on as if it stood where it was
      // (its keep-out circles in js/world-rbring.js; here its old rows of seats [k, seats, ...], for the people on the stands in js/world-ljudje.js)
      // (read by those two shared files only once they have phase 3's changes; without them it does nothing)
      standKot: { BANTING: [[0, 31, 1000, 28], [0, 31, 1000, 28], [0, 30, 1000, 27], [0, 13, 16, 14, 1000, 4, 1008, 19], [0, 30, 1000, 27], [0, 30, 1000, 27], [0, 30, 1000, 27], [0, 27, 1000, 27], [0, 27, 1000, 27], [0, 9, 12, 14, 1000, 2, 1005, 16], [0, 26, 1000, 26], [0, 26, 1000, 26], [0, 25, 1000, 25], [0, 25, 1000, 25]] },
      flags: { stand: [{ my: 0.8, tm: 0.2 }, { my: 0.7, tm: 0.2, rb: 0.1 }], ga: { my: 0.75, tm: 0.25 }, camp: { my: 0.85, tm: 0.15 }, pole: 'my', podium: 'my' },
      vid: [], poles: [-220, 300, -1], runoff: ['SEPANG', 'SELANGOR', 'MALAYSIA'], straight: [4520, 4680, 1],
      farm: { wall: [0.93, 0.92, 0.88], roof: [0.42, 0.44, 0.47], end: [0.9, 0.88, 0.84], barn: [0.55, 0.45, 0.35], barnRoof: [0.42, 0.44, 0.47], barnEnd: [0.52, 0.42, 0.32] },
      tvSkip: [5, 7, 9, 12], recov: [0, 3, 8, 14], tvAt: { 14: [15, 0] }, photo: [0, 1, 3, 8, 14], jets: [[0.8, 0.06, 0.12], [0.96, 0.96, 0.95], [0.03, 0.1, 0.42]],   // (TV towers at the big corners, not at the second parts of the double corners; the last corner's tower and truck before the link road that joins there)
      colMod: (P) => (x, z, c, dd) => {   // Selangor's lowlands: the lawns a deep, lush green in patches; the floor under the oil palms darker (their shade, the old fronds stacked between the rows); the secondary growth's floor dark; the car parks paved grey
        const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.95 + (n - 0.5) * 0.14 + (m - 0.5) * 0.08;
        const pl = nrLCf(x, z, 1), fo = nrLCf(x, z, 2), se = nrLCf(x, z, 3), far = sstep(8, 26, dd == null ? 99 : dd), v = 0.92 + 0.12 * m;
        c[0] *= k * 0.96; c[1] *= k * 1.02; c[2] *= k * 0.9;
        if (pl > 0) { const t = pl * 0.6; c[0] = lerp(c[0], 0.8 * v, t); c[1] = lerp(c[1], 0.84 * v, t); c[2] = lerp(c[2], 0.6 * v, t); }
        if (fo > 0) { const t = fo * 0.5; c[0] = lerp(c[0], 0.72 * v, t); c[1] = lerp(c[1], 0.78 * v, t); c[2] = lerp(c[2], 0.56 * v, t); }
        c[0] = Math.min(c[0], c[1] * 0.92);   // (never redder than green: such corners of the verge fell out of the grass as dark patches with straight sides, in the rain above all)
        if (se > 0) { const t = se * 0.85 * far; c[0] = lerp(c[0], 1.8 * v, t); c[1] = lerp(c[1], 1.24 * v, t); c[2] = lerp(c[2], 2.4 * v, t); }
      } },
  });
  World.keep('NR', 'sepang');   // (its grids kept between its builds; World.build frees the others')
  World.ext.sepang = (scene, tex, opts) => API.extThen(World.ext.rbring(scene, tex, opts), (out) => {
    if (World.perfMesta) World.perfMesta.BY.sepang = spLahko;
    const v = spMokro; spMokro = null; if (out) spDim(out.air);
    const prod = spTex.prod(); if (out && out.ownTex) out.ownTex.push(prod); const pesek = [];
    (out && out.root || scene).traverse(m => {
      if (!m.isMesh || m.name || !m.material || m.material.map !== tex.sand || !m.material.color) return;
      m.material.map = prod; spMirno(m.material); if (!pesek.includes(m.material)) pesek.push(m.material); m.material.color.setRGB(0.98, 1.0, 1.05);   // (the traps' stones, natural=shingle on the map: grey, not a cream sand)
      const c = m.geometry.attributes.color; if (c) { const M = [0.8, 0.78, 0.73]; for (let i = 0; i < c.array.length; i++) { const q = i % c.itemSize; if (q < 3) c.array[i] = M[q] + (c.array[i] - M[q]) * 0.3; } c.needsUpdate = true; }   // (raked even: no waves over the stones)
    });
    // the track's asphalt: almost black on the photographs, the service roads round it much paler (its own colour, over the shared picture); in the rain it
    // darkens by less than the others' (js/render.js), which are pale to begin with
    if (out && out.asphaltMat) { const c = out.asphaltMat.color; c.setRGB(0.6, 0.6, 0.595); c.multiplyScalar = function (k) { return THREE.Color.prototype.multiplyScalar.call(this, 1 - (1 - k) * 0.55); }; spAsfalt(out); }
    // the repair patches of the builder's marks (the last row of their picture): laid for the greyer roads elsewhere they lay on this nearly black asphalt like pale slabs of concrete; here a shade of the road itself
    (out && out.root || scene).traverse(m => {
      const g = m.isMesh && m.renderOrder === 0.45 && m.geometry.attributes, c = g && g.color, u = g && g.uv; if (!c || !u || c.itemSize < 4) return;
      for (let i = 0; i < c.count; i++) if (u.getY(i) < 0.125 && c.getW(i) > 0.84) { c.setXYZ(i, 0.36, 0.36, 0.365); c.setW(i, 0.6); }
      c.needsUpdate = true; });
    // the kerbs: painted anew (the coating of 2023 on the kerbs along the whole circuit, a public notice): clean red and white with a little dust in lengths, the tyres' rubber along the edge they climb
    (out && out.root || scene).traverse(m => {
      if (!m.isMesh || !m.material || m.material.map !== tex.curb) return;
      const g = m.geometry.attributes, c = g.color, p = g.position, u = g.uv; if (!c || !u) return;
      for (let i = 0; i < c.count; i++) { const x = p.getX(i), z = p.getZ(i), a = API.NR.n3(x * 0.09 + 930, z * 0.09), b = API.NR.n3(x * 0.55 + 77, z * 0.55), gum = (1 - sstep(0.1, 0.75, u.getX(i))) * sstep(0.35, 0.8, a * 0.6 + b * 0.5), k = 1.06 - 0.12 * b - 0.36 * gum, d = 0.5 + 0.5 * a;
        c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * (1 - 0.02 * d), c.getZ(i) * k * (1.03 - 0.05 * d)); }
      c.needsUpdate = true; });
    // the tyre walls: rubber greyed by the sun and the dust of the traps, not a black band along them
    (out && out.root || scene).traverse(m => {
      const c = m.isMesh && m.material && m.material.map === tex.tires && m.geometry.attributes.color; if (!c) return;
      m.material.color.setRGB(2.5, 2.42, 2.28); const p = m.geometry.attributes.position;
      for (let i = 0; i < c.count; i++) { const x = p.getX(i), z = p.getZ(i), k = 0.86 + 0.3 * API.NR.n3(x * 0.35 + 510, z * 0.35), t = c.getX(i) < 0.5 ? 2.1 : 1; c.setXYZ(i, k * t, k * t, k * t); }   // (t: the top, on the picture's darkest row)
      c.needsUpdate = true; });
    // the service drives that meet the track: the builder's pale gravel ran as a light band up to the kerb; here old grey tarmac with the soil washed on it, like the service roads
    (out && out.root || scene).traverse(m => {
      const c = m.isMesh && m.userData.stranska && m.geometry.attributes.color; if (!c) return; const p = m.geometry.attributes.position;
      for (let i = 0; i < c.count; i++) { if (c.getX(i) < 1.2) continue; const x = p.getX(i), z = p.getZ(i), k = 0.6 + 0.14 * (API.NR.n3(x * 0.2 + 610, z * 0.2) - 0.5), t = API.NR.n3(x * 0.5, z * 0.5 + 640); c.setXYZ(i, c.getX(i) * k, c.getY(i) * k * (1.03 - 0.07 * t), c.getZ(i) * k * (1.1 - 0.2 * t)); }
      c.needsUpdate = true; });
    let worn = out && out.root;   // (the shared worn patches, which the world adds after this: square on these lawns, whose own colour has the worn grass in it (spTrava); hidden at the first frame)
    if (out && out.dyn) out.dyn.ext = (t, car, cam, race) => { if (worn) { const w = worn.children.find(m => m.name === 'worn'); if (w) w.visible = false;
        worn.traverse(m => { const g = m.isMesh && !m.name && m.material.userData.grassLook && m.geometry, a = g && g.attributes.aPr; if (!a) return;
          const p = g.attributes.position, I = g.index && g.index.array, n = I ? I.length : p.count, D = (i, j) => Math.hypot(p.getX(i) - p.getX(j), p.getZ(i) - p.getZ(j));
          for (let q = 0; q + 2 < n; q += 3) { const i = I ? I[q] : q, j = I ? I[q + 1] : q + 1, l = I ? I[q + 2] : q + 2; if (Math.max(D(i, j), D(j, l), D(l, i)) > 4.8) a.array[i * 2 + 1] = a.array[j * 2 + 1] = a.array[l * 2 + 1] = 0; } a.needsUpdate = true; });   // (the soil strip along the lawns' rims, js/world-prehod.js: on the open land's 8 m grid and the verge's big corners it was a dark heart in the middle of a lawn; it stays on the narrow triangles, where the rims are)
        worn = null; }   // the traps' stones darker when wet; the lawns' pools with the water on the road (race.water), the rings while it rains
      const k = race ? Math.min(1, race.water || 0) : 0, on = k > 0.05, w = 1 - 0.17 * k; for (const m of pesek) m.color.setRGB(0.98 * w, 1 * w, 1.05 * w * (1 - 0.05 * k)); if (!v) return; for (const m of v.M) m.visible = on; if (on) { v.u.uK.value = k; v.u.uT.value = t % 1000; v.u.uRain.value = Math.min(1, race.rain || 0); } };
    return out;
  });   // (the shared builder: js/world-rbring.js)
})();
