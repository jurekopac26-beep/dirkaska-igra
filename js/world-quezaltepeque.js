/* =========================================================================
   WORLD — Quezaltepeque, Salvador (theme 'quezaltepeque'): the circuit on the lava plain at the foot of the San Salvador volcano, its own
   parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.quezaltepeque)
   goes on API.rbLook; World.ext.quezaltepeque builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md, the track:
   docs/proge/quezaltepeque.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.fl, LK.colMod): the trees of the valley (the broadleaf trees, the palms, the
   bushes: qzTreeGeo), its grass green in the wet tropics, browner and barer where the satellite sees it so (qzSoil), the dense scrub
   (qzScrub), the old lava flow (def.sk.lava: OSM's bare rock) broken grey-brown rock with low scrub on it (qzRock), the volcano and the
   ranges on the horizon (def.far: Riverside's rsFar), the service roads round the circuit (def.sk.svc: OpenStreetMap) with the surface OSM tags (def.sk.svs), the houses and the marshals'
   huts by the circuit (def.sk.bld: OpenStreetMap), the flag of El Salvador among the fans' flags, blue turn numbers. Only place names on
   its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;

  /* ---- the seasons (out.ownSeason, as Cusco and Isalo in js/world-realizem9.js): the valley lies at 13.8° N, ~450 m: the wet season
     May to October (the game's summer and autumn: the green of the builder), the dry season November to April (its winter: the grass and
     the scrub tan, the valley on the horizon paler); never snow (out.noSnow: none in Sentinel-2's scene classification on either date).
     Copernicus Sentinel-2 L2A, tile 16PBA, WorldCover's classes within the circuit's box (tools/realizem9/s2barve.py, 120 m pixels;
     reflectance^(1/2.2)): dry 12. 2. 2026: grassland (30) 0.371/0.324/0.296 (R/G 1.145, B/G 0.914; its quartiles 0.35/0.307/0.277
     and 0.394/0.342/0.311: the same tint), shrubland (20) 0.269/0.246/0.204, all 0.35/0.307/0.278; wet 1. 8. 2025 (cloud 2.6 %):
     grassland 0.279/0.309/0.24 (R/G 0.90), all 0.262/0.294/0.225. The tint only: the builder's brightness is kept. */
  let qzDry = false;   // (set by World.ext.quezaltepeque before each build: opts.season)
  const QZ_DRY = { grass: [0.371, 0.324, 0.296], shrub: [0.269, 0.246, 0.204], tree: [0.238, 0.242, 0.195], valley: [0.35 / 0.262, 0.307 / 0.294, 0.278 / 0.225] };   // (valley: dry over wet, all the land)
  const lum = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
  /* the canopies in the dry season (9. 12.): the same tile, WorldCover's classes within 600 m of the road (tools/realizem9/s2barve.py, 120 m
     pixels, ~28 thousand of the trees (10), ~10 thousand of the scrub (20)): dry 7. 2. 2025 (cloud 3.3 %) trees 0.238/0.242/0.195 (R/G 0.98),
     scrub 0.256/0.25/0.203; wet 1. 8. 2025 trees 0.18/0.257/0.173 (R/G 0.70), scrub 0.184/0.268/0.18: the leaves of the broadleaves and the
     bushes by dry over wet (a ratio: Realizem G's multiplier on the leaves comes after and keeps it); the palms as built (evergreen; no
     class of their own to measure) */
  const QZ_LEAF = { tree: [0.238 / 0.18, 0.242 / 0.257, 0.195 / 0.173], shrub: [0.256 / 0.184, 0.25 / 0.268, 0.203 / 0.18] };
  const qzLeaf = (c, k) => (qzDry ? c.map((v, i) => v * QZ_LEAF[k][i]) : c);
  const qzDryOf = (c, T) => { const A = [0.345, 0.486, 0.22], L = lum([c[0] * A[0], c[1] * A[1], c[2] * A[2]]); return T.map((v, i) => L * v / A[i]); };   // (a ground multiplier with the tint T, unit luma, at c's brightness over the builder's grass picture, js/world.js nrGrassTex's average)
  // the dry season by the plant: some shed their leaves (pale brown, the crown thin), the others keep them (greener), as in a tropical savanna;
  // which and how many (QZ_GOL of them) is ours, the mean of all stays the satellite's (QZ_LEAF)
  const QZ_GOL = 0.36, QZ_SUH = [1.34, 1.1, 1.16], qzGol = (h) => qzDry && h < QZ_GOL, qzSuh = (c, h) => (qzDry ? c.map((v, i) => v * (h < QZ_GOL ? QZ_SUH[i] : (1 - QZ_GOL * QZ_SUH[i]) / (1 - QZ_GOL))) : c);
  const QZ_DRYN = { grass: QZ_DRY.grass.map(v => v / lum(QZ_DRY.grass)), shrub: QZ_DRY.shrub.map(v => v / lum(QZ_DRY.shrub)), tree: QZ_DRY.tree.map(v => v / lum(QZ_DRY.tree)) };   // (unit luma)
  const { GB, RB, TAU, box, cyl, ico, lerp, nrGround, nrLCf, nrNear, puff, rng, sstep } = API;
  // the text boards: place names (the town by the circuit, the country, the department, the towns round the valley and the volcano), the
  // grandstands' names (def.stands), the start line's, the DRS boards
  const QZ_BAN = [['QUEZALTEPEQUE', '#0047ab', '#fff', '#fff'], ['OPICO', '#2b4a2e', '#fff', '#fff'], ['START · FINISH', '#16181c', '#fff', '#0047ab'], ['EL SALVADOR', '#0047ab', '#fff', '#fff'],
    ['LA LIBERTAD', '#1f6f8b', '#fff', '#fff'], ['SAN SALVADOR', '#0f3d5e', '#fff', '#fff'], ['APOPA', '#2b4a2e', '#fff', '#0047ab'], ['NEJAPA', '#1f6f8b', '#fff', '#fff'],
    ['SAN JUAN OPICO', '#0f3d5e', '#fff', '#0047ab'], ['LOURDES', '#2b4a2e', '#fff', '#fff'], ['EL PLAYÓN', '#3a2f2a', '#fff', '#fff'], ['CENTROAMÉRICA', '#0047ab', '#fff', '#fff'],
    ['DRS', '#101114', '#fff', '#39c84a']];
  const QZ_AT = { num: 0, brake: 11, ban: 14, rbr: 14, spielberg: 15 };   // atlas cells: the 11 turn numbers, the braking boards, the banners
  const QZ_SHIRTS = [[0.0, 0.28, 0.67], [0.95, 0.95, 0.93], [0.1, 0.36, 0.72], [0.13, 0.13, 0.15], [0.16, 0.2, 0.36], [0.42, 0.44, 0.48], [0.97, 0.8, 0.14], [0.8, 0.1, 0.14],
    [0.92, 0.92, 0.9], [0.55, 0.42, 0.3], [0.18, 0.5, 0.3], [0.0, 0.3, 0.7]];   // the fans' shirts in the tropics: lots of blue and white, black, navy and grey, a few yellow, red and green
  const SV = [[0.0, 0.28, 0.67], [0.97, 0.97, 0.97], [0.0, 0.28, 0.67]];   // the flag of El Salvador: blue, white, blue (the coat of arms left out)

  // a layer on World's land-cover grid (16 m cells, 0-3, run-length coded as def.lc), decoded once per build: its value round (x, z),
  // bilinear over the cell centres
  const qzLayer = (code) => {
    let g = null, key = null;
    return (x, z) => {
      const NR = API.NR, L = NR && NR.L, S = code(); if (!L || !S) return 0;
      if (key !== L) { key = L; g = new Uint8Array(L.nx * L.nz); const A = API.NR_A64;
        for (let p = 0, k = 0; k < g.length && p < S.length;) { const v = A.indexOf(S[p++]); let n = (v & 15) + 1; if ((v & 15) === 15) { let e; do { e = A.indexOf(S[p++]); n += e; } while (e === 63); } g.fill(v >> 4, k, Math.min(g.length, k + n)); k += n; } }
      const fx = (x - L.x0) / L.cell - 0.5, fz = (z - L.z0) / L.cell - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j;
      const at = (a, b) => (a < 0 || b < 0 || a >= L.nx || b >= L.nz ? 0 : g[b * L.nx + a]);
      return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
    };
  };
  // the old lava flow (def.sk.lava: 1 the lava; its share is the soft edge of the black rock)
  const qzLava = qzLayer(() => (API.T.def.sk || {}).lava);
  // where the satellite sees the lawns browner and barer (Sentinel-2 2021, 10 m: red over green from 1.02 on, all of it (3) at 1.1; only
  // open ground in WorldCover with a canopy up to 2 m, no paving or roofs, 13 m and more from the axis; a mean over 9 m): 0-3
  const QZ_BARE = 'P______________________________zSP0RPfhP1RPfQgQP1QPWwgGQhQPrQPdgxgQFQhQP6QPOgygQEQgwgRPnQOSPNgzgQEQxgQPmRPARPNQwgQhQEQxgQPnUJTgPFQFQgRhQEQhQPpSIRhRgPDgQHRAhRBRASPoSHQARgSPDQgQASDRAQgVPrXBRhPKQBREQBXPrUAUiPYQP4WPERMRP2QFSPNRDTgQPwQCSDQAQDUPFRDhRgRPyQhEQFQxgQPFRDgwgAQhPySLgxgPGQEQgQBQgP_CgxRCQIQgQKSBRP_CQhRBRIRPBSP7QERCQgQPDQiQESP_GRPFiQFRP_eRGSP_aRKRPzQPVRP_BQPVRP_fRFRPXRPhRPCRFQFTPMQiQPfRPDRMSPMQgxgPYRPMRPbQgwPYSPJQCRIQPNUPahQPJQPCSPGRhQPaQgRPSQJRPHQgLQgPPQPUQPORPBQgQPnQgRHRPNQgQEQKQPoQhQHRFUOQBRESPzQhQHREQhRORGhTPzhQCQKQhQPBQEkTPyiQMQgwgQPGSgwjQPyQgwgLQAQgQPAQCgUiSPVRPNSNROSkRCQPZSPNSFQFQORjSJQPSXPKRGRPFRjRPdWhPaTLRATPeShQjPZSPORPPSkQkPaQPqQgTgQiwhRhQPBQPBQPgRMQkQlxgBRPCQJQPmSMQygRi0gQPFQJRPZTAQGRGQCQgzgRi0gQPFQJRPYQlQIRCRBQgzrQPvQKQgwiRCQhQBTBQAQgziQiUFQPoSgwgQgQDRhUCRgQCSDQgzgOSPFQGRPJQByiThRARhQDRJQgwgwPBRPFiFRPJQGjQhdJiNRPKiPamUAShQPMRPHQBRPbRjWhRgQPHQDRPvQGShVgxgTFQiLQgRPTQPRQgRjRgRjzhRFQiFRDQiGRPITPQThxm1hRFQhAwiCRCRgBQHSPETPARNSizj1hSDQAQgAxiQBQgRBQCQIQPHQHREQhQNVgykyjRCUmQBQhQPfRhQBRgwgQNUmRlSAQBQiRiQgCQiQPfQjRhyQOShQgQiXGQiShDQgSKQPUQlwgxgQCVgRBSgwiTNShQhFRNRCRPIREUjRDQgQAZgxgTNQiTPHQgTgQPFSJQgSFVhxgThQBQNWAQPHQhTPGRHUJSg0gSKRHSBQARPEgAVPRUKSg1gRgQMQgSBQCTPEiRPQThTGVgwiThQLQjQFUPFiPMVlQHUASFRiRFQjSGQAQPlQjQgxiQIQiQFSixgQEQiQPHQPaXiSIQiVoQERhQPIQPbUDQAQJRlRgxgRASEQhQP2QPGQgVjRCQFSP_SQCShQPERP0UPGQPFRgQPyUJgQBRPLRiQPySDQFwgQBRDgPDQhwiP0QESEwgQBQDhQhOQgyhP6QhQDhRGgRAQNQgxiPESPlREwhHRPCQgwgPGRPtxQIQPDgxP_GwgQP_mhQNSP_VhQKQBRP_jUGQPy';
  const qzBare = qzLayer(() => QZ_BARE), QZ_BARE_C = [1.125, 0.983, 1.046];   // (that ground's colour over the green lawns', measured in the same picture)
  // the ground between the houses, over the grass picture: the satellite's built-up cells are 1.40 / 1.30 / 1.47 times the lawns with their roofs
  // and paving, which the game draws on their own, so the ground gets about half of that (the lawns' mean here: 0.943 / 0.924 / 1.033)
  const QZ_BUILT = [1.13, 1.06, 1.27];
  // how much of the bare ground's colour lies at (x, z): its mean is the satellite's share, a third of it even, the rest in soft patches (their shape is ours)
  const qzSoil = (x, z) => {
    const s = qzBare(x, z) / 3; if (s <= 0) return 0;
    const P = API.NR, t = 0.79 - 0.257 * s, n = P.n4(x * 0.8 + 35, z * 0.8 - 310) * 0.7 + P.n7(x * 1.1 + 150, z * 1.1 + 20) * 0.3;
    return s * 0.35 + 1.444 * sstep(t - 0.08, t + 0.08, n) * Math.min(1, s * 4);
  };
  API.qzLava = qzLava;   // (the stones on the flow: js/world-realizem-bt.js)
  API.qzBare = (x, z) => qzBare(x, z) / 3;
  API.qzDry = () => qzDry;   // (the dry season's tufts and patches by the road: js/world-chase-bt47.js, js/world-chase-bt68.js)

  // ---- the trees (unit height 1, instanced; LK.woods): 0 a palm (a slender ringed trunk leaning a little, a crown of drooping fronds,
  //      both faces), 1 a broadleaf tree of the valley (a short trunk, a wide crown of soft clumps in two tiers), 2 a bush (low green clumps);
  //      far from the road (k >= 3) plainer ----
  function qzTreeGeo(kind, far) {
    const g = new GB(), R = rng(7331 + kind * 7 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.52, 0.45, 0.36], barkD = [0.41, 0.35, 0.28];
    // a clump of leaves: a small dark heart and round it n sprays of leaves, each a triangle lying nearly along the clump's skin, its tip out of
    // it (a ragged rim, no smooth ball), dark at the foot and below, light at the tip and on top
    const leafy = (x, y, z, r, sy, c, n, w) => {
      puff(g, x, y, z, r * 0.86, sy, c, R, 0.3, 0.5, 0.95, false); const inn = [x, y, z];
      for (let k = 0; k < n; k++) {
        const v = 1 - 1.75 * (k + 0.5) / n, a = k * 2.39996 + (R() - 0.5) * 0.9, h = Math.sqrt(1 - v * v), t = R() * TAU, S = r * w * (0.75 + 0.6 * R()), N = [h * Math.cos(a), v, h * Math.sin(a)], A = [-Math.sin(a), 0, Math.cos(a)], B = [-v * Math.cos(a), h, -v * Math.sin(a)];
        const pt = (e, f, q) => { const u = Math.cos(t) * e - Math.sin(t) * f, m = Math.sin(t) * e + Math.cos(t) * f, i = (j) => N[j] * r * q + (A[j] * u + B[j] * m) * S; return [x + i(0), y + i(1) * sy, z + i(2)]; };
        const ny = N[1] / sy + 0.3, l = Math.hypot(N[0], ny, N[2]) || 1, nn = [N[0] / l, ny / l, N[2] / l], b = (0.62 + 0.5 * (v * 0.5 + 0.5)) * (0.84 + 0.32 * R()), lo = [c[0] * b * 0.72, c[1] * b * 0.72, c[2] * b * 0.72], hi = [c[0] * b * 1.22, c[1] * b * 1.17, c[2] * b * 1.02];
        g.triON(pt(-0.62, -0.55, 0.84), pt(0.62, -0.55, 0.84), pt(0, 1.05, 1.06), nn, nn, nn, inn, lo, lo, hi);
      }
    };
    if (kind === 0) {
      const lean = 0.06, seg = far ? 2 : 4;
      for (let s = 0; s < seg; s++) { const y0 = 0.9 * s / seg, y1 = 0.9 * (s + 1) / seg; cyl(g, lean * y0 * y0, y0, 0, 0.028 - 0.008 * s / seg, y1 - y0 + 0.01, far ? 3 : 5, s % 2 ? bark : barkD, null, 0.028 - 0.008 * (s + 1) / seg); }
      const cx = lean * 0.81, n = far ? 6 : 11, fr = [0.36, 0.5, 0.19], frD = [0.23, 0.34, 0.13];
      const both = (p, q, r, c, d) => { const up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2]) > 0; if (!up) [q, r] = [r, q]; g.tri(p, q, r, c); g.tri(p, r, q, d); };   // (the light face up)
      for (let f = 0; f < n; f++) {
        const a = f / n * TAU + (R() - 0.5) * 0.4, c = Math.cos(a), sn = Math.sin(a), up = f % 2 ? 0.05 : 0, L = 0.4 + R() * 0.1, dr = 0.17 + R() * 0.1 - up, w0 = R() * 0.02;
        if (far) {
          const B = [cx + c * 0.02, 0.91, sn * 0.02], M = [cx + c * L * 0.5, 0.97 + up, sn * L * 0.5], Tp = [cx + c * L, 0.91 - dr, sn * L], w = 0.06 + w0;
          const Ml = [M[0] - sn * w, M[1] - 0.02, M[2] + c * w], Mr = [M[0] + sn * w, M[1] - 0.02, M[2] - c * w];
          for (const [p, q, r] of [[B, Mr, M], [B, M, Ml], [M, Mr, Tp], [M, Tp, Ml]]) both(p, q, r, fr, frD);
          continue;
        }
        // near the road: a feathered frond, its rib an arch (up, then hanging), pairs of long leaflets swept to the tip and hanging a little
        const m = qzLow ? 5 : 6, rib = (s) => [cx + c * (0.02 + L * s), 0.91 + (0.24 + 2 * up) * s - (0.24 + 2 * up + dr) * s * s, sn * (0.02 + L * s)];
        for (let k = 0; k < m; k++) for (const e of [-1, 1]) {
          const s0 = k / m, s1 = (k + 0.92) / m, q = rib(Math.min(1.04, s0 + 1.55 / m)), w = (0.1 + w0) * Math.sin(Math.PI * (0.16 + 0.78 * (k + 0.5) / m)) * (e > 0 ? 1 : 0.92), h = 0.9 + 0.2 * ((k + f) % 2);
          both(rib(s0), rib(s1), [q[0] - sn * w * e, q[1] - 0.45 * w, q[2] + c * w * e], fr.map(v => v * h), frD);
        }
      }
      if (!far) for (let q = 0; q < 3; q++) { const a = q / 3 * TAU + 0.5; ico(g, cx + Math.cos(a) * 0.03, 0.88, Math.sin(a) * 0.03, 0.022, 1, [0.4, 0.33, 0.14], R, 0.2); }   // (the coconuts)
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.05, 0.46, far ? 4 : 5, barkD, null, 0.04);
      const LF = [[0.16, 0.34, 0.11], [0.2, 0.4, 0.13], [0.24, 0.45, 0.15], [0.18, 0.37, 0.12]].map(c => qzLeaf(c, 'tree'));
      const cl = far ? [[0, 0.64, 0, 0.38, 0.6], [0.1, 0.8, 0.05, 0.26, 0.6]]
        : [[0.24, 0.62, 0.1, 0.27, 0.7], [-0.22, 0.63, 0.12, 0.26, 0.7], [0, 0.62, -0.25, 0.26, 0.7], [0.02, 0.67, 0.26, 0.23, 0.7], [0.04, 0.8, 0.02, 0.27, 0.72]];   // (four round the lower tier, one on top)
      cl.forEach(([x, y, z, r, sy], q) => leafy(x, y, z, r, sy, LF[q % 4], far ? 16 : qzLow ? 60 : 84, far ? 0.5 : qzLow ? 0.25 : 0.2));
    } else {
      const cl = far ? [[0, 0.45, 0, 0.5, 0.8]] : [[0.12, 0.42, 0.05, 0.42, 0.8], [-0.16, 0.38, -0.06, 0.38, 0.8], [0.02, 0.5, -0.18, 0.34, 0.8]];
      cl.forEach(([x, y, z, r, sy], q) => leafy(x, y, z, r, sy, qzLeaf(q % 2 ? [0.17, 0.3, 0.155] : [0.21, 0.35, 0.18], 'shrub'), far ? 10 : 32, far ? 0.56 : 0.34));
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); if (kind === 0 && !far) { geo.userData.open = true; geo.userData.treeH = 0; } return geo;   // (open: single fronds, no holes cut into their shadow, js/render-senca.js; treeH: the palms by the road all stand, IChunks thins green shapes there)
  }
  // on the land cover (0 the grass and the fields, 1 the trees, 2 the scrub, 3 the houses and the car parks): the groves broadleaf trees with
  // palms and bushes; the scrub bushes, a tree here and there; on the old lava only low bushes, few; lone trees, palms and bushes in the open
  /* Realizem G (docs/realizem/paket-g.md): the measured band 8–60 m from the road (tools/proga-podatki.py `cover`, ESA WorldCover 2021 and
     the Sentinel-2 mosaic of the same year; 65 sections of 50 m; the frame of the track's data as it is: def.lc's grass on WorldCover's
     grass with a correlation of 0.95 by section and side, its built-up land 0.94, no better with any shift; tools/quezaltepeque/meritev.py).
     Tree cover 42.4 %, grass 50.6 %, built-up 4.5 %, shrubs 2.2 %. Only the hue of the plants moves (World.rastje.MOC): the ground by the
     grass's colour, the leaves of the palms, the broadleaves and the bushes by the tree cover's (the bark and the coconuts as they were). */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.quezaltepeque) {
    World.rastje.MERITVE.quezaltepeque = { podnebje: 'Aw', lat: 13.8095457, lon: -89.3328803, delez: { drevesa: 0.424, grmovje: 0.022, trava: 0.506, pozidano: 0.045 },
      barva: { drevesa: 0x364435, grmovje: 0x42483a, trava: 0x4d4d40, pozidano: 0x65615b }, drevesa: ['listavec', 'palma', 'grmovje'] };
  }
  // the ground's multiplier of Realizem G as the builder measures it on this track (Render.world.rastje.tla; World.rastje.tla on the grass
  // 8–60 m from the road). The builder puts it on the whole ground material, so the lava and the houses' pale ground, which are no plants,
  // are divided by it beforehand and come out as they were (tools/quezaltepeque/izvoz.mjs prints the builder's and warns if they part).
  // The dry season (winter) has its own: its tan ground is nearer the measured grass, so the builder's multiplier is weaker there.
  const QZ_TLA = [1.113, 0.967, 1.293], QZ_TLA_ZIMA = [0.954, 1.018, 0.977];
  // is (x, z) on the pit lane or its outer line (7 m wide round Core.Track.pitAt's centre, and a bush's half width)? The builder keeps the
  // woods off the circuit's own barriers only
  const qzPit = (x, z) => {
    const T = API.T, n = API.nrNear(x, z); if (n.i < 0) return false;
    const p = T.pitAt(n.i * T.ds); return !!p && Math.abs((x - T.px[n.i]) * T.nx[n.i] + (z - T.pz[n.i]) * T.nz[n.i] - p.o) < 5.2;
  };
  let qzKind = 0, qzMera = null, qzPozno = null, qzSami = [];
  /* the woods' broadleaf trees near the road (up to 70 m: the builder's near set) stand with the thickets' crowns (qzTrees: leaves cut out of a
     picture, a trunk and branches) instead of the instanced ones of big plain triangles: the same places and heights, told apart by QZ_WOODS.skip
     after the draws. The crown never reaches past the barrier's line towards the road (its half width at most the way there) */
  const qzSam = (x, z) => {
    const [h0, w] = qzMera, n = nrNear(x, z), dd = n.i < 0 ? 70 : n.dd, a = Math.round(x * 7), b = Math.round(z * 7), sh = [0, 1, 3, 0][Math.floor(hash3(a, b, 65) * 4)];
    let r = Math.min(4.6, h0 * QZ_KR[sh].k, dd - 1.2), h = Math.min(h0, r / 0.23, qzTr ? qzTr.top(x, z, r) : 99); if (r < 1.3 || h < 3.4) return;
    r = Math.min(r, h * QZ_KR[sh].k * 1.25); qzSami.push({ x, z, y: nrGround(x, z), h, r, sh, dd, m: 5, a, b, e: dd < 40 }); API.nrShade(x, z, w * 0.44, 1);
  };
  const QZ_WOODS = {
    done: () => { if (qzPozno) qzPozno(); qzPozno = null; qzNear(null); }, n: 3, geo: (k) => qzTreeGeo(k % 3, k >= 3), cr: [0.3, 0.44, 0.42], p: [0.012, 0.6, 0.32, 0.03],
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R(), r3 = R();
      qzKind = x != null && qzLava(x, z) > 0.5 ? 2 : -1; qzMera = null;
      if (x != null && qzPit(x, z)) return [2, 0.02, 0.02];   // (none on the pit lane: a speck under the ground, so the rest of the woods stay where they were)
      if (x != null && qzLava(x, z) > 0.5) { const n = nrNear(x, z), dd = n.i < 0 ? 99 : n.dd, y = far ? 0 : Math.max(0, qzRockH(x, z, dd, qzRockE(x, z, dd) * sstep(ROCK_W, ROCK_W - 8, dd), 0.3)); return [2, y + 0.9 + r2 * 1.2, 1.5 + r3 * 0.9]; }   // (on the lava: low bushes only)
      const sp = cl === 1 ? (r < 0.65 ? 1 : r < 0.85 ? 0 : 2) : cl === 2 ? (r < 0.85 ? 2 : r < 0.95 ? 1 : 0) : cl === 3 ? (r < 0.5 ? 0 : 1) : r < 0.25 ? 0 : r < 0.6 ? 1 : 2;
      qzKind = sp;
      let h = sp === 0 ? 10 + r2 * 7 : sp === 1 ? 7 + r2 * 6 : 1.4 + r2 * 1.8; if (far) h *= 1.06;
      const w = h * (sp === 0 ? 0.42 + r3 * 0.12 : sp === 1 ? 1.05 + r3 * 0.3 : 1.3 + r3 * 0.4); if (!far && sp === 1) qzMera = [h, w, x, z];
      return [sp, h, w];
    },
    skip(x, z) {   // (no round bush of the woods' among qzScrub's: asked after the draws, so the others stay where they were)
      if (qzKind === 1 && nrLCf(x, z, 2) > 0.5 || qzKind >= 0 && qzTr && qzTr.cov(x, z) > 0.1) return true;   // (the trees in the scrub: qzTrees)
      if (qzMera && qzMera[2] === x && qzMera[3] === z) { qzSam(x, z); return true; }   // (drawn with the thickets' trees, qzPozno; the place: QZ_WOODS.at's trees come without a pick)
      if (qzKind !== 2) return false;
      const n = nrNear(x, z), dd = n.i < 0 ? 99 : n.dd; return dd < 41 && nrLCf(x, z, 2) > 0.5 || dd < 54 && qzLava(x, z) > 0.5;
    },
  };

  // the service roads round the circuit (def.sk.svc, sk.trk: OSM's highway=service and =track): 5 m wide with OSM's surface (def.sk.svs: 0 asphalt,
  // 1 unpaved, 2 paving stones; the tracks: compacted earth 3.5 m wide) on the ground, three points across every 4 m (the terrain under it), 6-10 cm
  // over it (paving stones over the asphalt where they meet, the unpaved ones under it) and drawn over it, one mesh per surface; not inside the
  // barriers nor within 4 m past them (the run-offs are the builder's), the trees and the people off them
  function qzWays({ root, exclPush, CR, naCesti, tex }, sk, st) {
    const SF = [[tex.asphalt, 'quezaltepeque service roads', 0.08, [0.9, 0.9, 0.92]], [tex.sand, 'quezaltepeque dirt tracks', 0.06, [0.98, 0.8, 0.66]], [tex.paving, 'quezaltepeque paved service roads', 0.1, [0.8, 0.79, 0.77]]];
    const RBS = SF.map(() => new RB(true)), svs = sk.svs || [], na = (p) => !!naCesti && naCesti(p[0], p[1], -1.8);   // (on a side road's asphalt: World.cesta's, def.stranske)
    for (const [S, HW, of] of [[sk.svc || [], 2.5, (w) => svs[w] || 0], [sk.trk || [], 1.75, () => 1]]) for (let k = 0, w = 0; k < S.length; w++) {
      const sf = of(w), rb = RBS[sf], lift = SF[sf][2], col = SF[sf][3], n = S[k], p = []; for (let q = 0; q < n; q++) p.push([S[k + 1 + q * 2], S[k + 2 + q * 2]]); k += 1 + n * 2;
      const pts = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
      pts.push(p[n - 1]);
      let prev = -1, along = 0; const on = naCesti ? pts.map(na) : null;
      for (let q = 0; q < pts.length; q++) {
        const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(pts.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
        if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
        const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 4 + HW) { prev = -1; continue; }
        if (on && on[q] && on[Math.max(0, q - 1)] && on[Math.min(pts.length - 1, q + 1)]) { prev = -1; continue; }   // (the side road is drawn there already; one step over its end, no gap)
        const nx = -dz / dl, nz = dx / dl, row = [-HW, 0, HW].map(o => { const px = x + nx * o, pz = z + nz * o; return [px, nrGround(px, pz) + lift, pz]; });   // (left to right in the way's direction: (nx, nz) its right)
        const r = rb.row(row, [col, col, col], row.map((e, j) => [j * HW / 4, along / 4]));
        if (prev >= 0) rb.link(prev, r, 0, 2); prev = r;
        if (q % 2 === 0) { exclPush(x, z, HW + 1.5); if (nn.i >= 0 && nn.dd < 70) CR.avoid(x, z, HW + 0.5); }
        st.road += 4;
      }
    }
    SF.forEach(([map, name, lift], i) => {
      const mesh = () => {
        const m = new THREE.Mesh(RBS[i].geometry(), new THREE.MeshLambertMaterial({ map, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -25 * lift, polygonOffsetUnits: -50 * lift }));
        m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m);
      };
      if (!RBS[i].empty) { if (i === 2) API.ownRnd(mesh); else mesh(); }   // (the paving: one mesh more, named without Math.random, a seeded race runs as before)
    });
  }

  // A house on its OSM outline (length L along rot, width W, h to the ridge): OSM has no roof, door or window tags here, so these are assumed, as
  // the country's plain houses and halls are built: rendered walls with a darker foot, a low sheet-metal roof with the eaves out over the
  // walls, its sheets a little lighter and darker, a door and windows on both long sides. In the scenery's own chunk: no draw of its own.
  function qzHouse(g, x, y, z, L, W, rot, h, wall, roof) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (a, b, e) => [x + a * c - b * s, y + e, z + a * s + b * c], inn = P(0, 0, h / 2);
    const al = L >= W, A = al ? L : W, B = al ? W : L, Q = al ? P : (a, b, e) => P(b, a, e), hx = A / 2, hz = B / 2;   // (Q: a along the ridge, b across it)
    const rise = Math.min(1.3, hz * 0.22), ev = h - rise, ov = Math.min(0.6, 0.25 + B * 0.03), dr = rise * ov / hz, foot = wall.map(v => v * 0.62), GL = [0.17, 0.21, 0.25], FR = [0.98, 0.97, 0.94], DO = [0.36, 0.25, 0.17];
    for (const q of [-1, 1]) {
      g.quadO(Q(-hx, q * hz, -0.4), Q(hx, q * hz, -0.4), Q(hx, q * hz, ev), Q(-hx, q * hz, ev), wall, inn);
      g.quadO(Q(q * hx, -hz, -0.4), Q(q * hx, hz, -0.4), Q(q * hx, hz, ev), Q(q * hx, -hz, ev), wall, inn);
      g.quadO(Q(q * hx, -hz, ev), Q(q * hx, hz, ev), Q(q * hx, 0, h), Q(q * hx, 0, h), wall, inn);   // (the gable)
      g.quadO(Q(-hx, q * (hz + 0.04), -0.4), Q(hx, q * (hz + 0.04), -0.4), Q(hx, q * (hz + 0.04), 0.5), Q(-hx, q * (hz + 0.04), 0.5), foot, inn);
      g.quadO(Q(q * (hx + 0.04), -hz, -0.4), Q(q * (hx + 0.04), hz, -0.4), Q(q * (hx + 0.04), hz, 0.5), Q(q * (hx + 0.04), -hz, 0.5), foot, inn);
      const X = hx + ov, Z = q * (hz + ov), n = Math.max(2, Math.round(2 * X / 2.2));   // (the roof's sheets, ~2.2 m wide)
      for (let i = 0; i < n; i++) { const a = -X + 2 * X * i / n, b = -X + 2 * X * (i + 1) / n, m = [1, 0.96, 1.03][i % 3]; g.quadO(Q(a, 0, h + 0.1), Q(b, 0, h + 0.1), Q(b, Z, ev - dr + 0.1), Q(a, Z, ev - dr + 0.1), roof.map(v => v * m), inn); }
      const dk = roof.map(v => v * 0.6);
      g.quadO(Q(-X, Z, ev - dr + 0.1), Q(X, Z, ev - dr + 0.1), Q(X, Z, ev - dr - 0.08), Q(-X, Z, ev - dr - 0.08), dk, inn);   // (the eaves' edge, the gables' boards)
      for (const e of [-1, 1]) g.quadO(Q(e * X, 0, h + 0.1), Q(e * X, Z, ev - dr + 0.1), Q(e * X, Z, ev - dr - 0.08), Q(e * X, 0, h - 0.08), dk, inn);
      const pane = (a, w, e0, e1, col) => { for (const [d, m, cc] of [[0.05, 0.09, FR], [0.09, 0, col]]) g.quadO(Q(a - w / 2 - m, q * (hz + d), e0 - m), Q(a + w / 2 + m, q * (hz + d), e0 - m), Q(a + w / 2 + m, q * (hz + d), e1 + m), Q(a - w / 2 - m, q * (hz + d), e1 + m), cc, inn); };
      const bays = Math.max(1, Math.floor((A - 0.8) / 3.2)), dw = A / bays, dq = Math.floor(bays / 2), top = Math.min(2.15, ev - 0.35);
      for (let i = 0; i < bays; i++) { const a = -hx + dw * (i + 0.5); if (i === dq) pane(a, 1, 0.12, top, DO); else pane(a, 1.3, 1, top, GL); }
    }
  }

  // the horizon (def.far, Riverside's rsFar): the valley's fields and groves, the wooded slopes of the San Salvador volcano and the ranges
  // round the valley, in the humid haze (the lake to the north: green-blue)
  const qzFarCol = (h, d) => {
    let c = h < 2 ? [0.34, 0.5, 0.56] : h < 200 ? [0.3, 0.42, 0.22] : h < 600 ? [0.24, 0.36, 0.19] : [0.26, 0.34, 0.22], f = (1 - Math.exp(-d / 20000)) * 0.85;
    if (qzDry && h >= 2 && h < 600) c = c.map((v, k) => v * QZ_DRY.valley[k]);   // (the dry season: the valley's fields and pastures paler, tan; the volcano's slopes above 600 m, coffee under shade trees and forest, not measured: as built; the canopies by the road: QZ_LEAF)
    return c.map((v, k) => lerp(v, [0.8, 0.86, 0.88][k], f));
  };

  // The ground under the run-offs: the terrain's grid is 8 m wide, so beside a higher leg of the lap (up to 10 m above it, 5 m behind the barrier:
  // 1194-1222 m left) its triangles climbed over the asphalt, and the grass verge with them. The highest ground a grid point may have: under the
  // run-off 0.3 m below the road, behind its barrier so much that the triangle to it is still 0.1 m under the asphalt at the barrier
  function qzRunoffCap() {
    const T = API.T, R = 8 * Math.SQRT2, C = 48, M = new Map();   // (R: a grid triangle's longest side; no barrier here is farther than C - R out)
    for (let i = 0; i < T.N; i++) for (const sd of [-1, 1]) if (sd > 0 ? T.gravR[i] : T.gravL[i]) { const k = Math.floor(T.px[i] / C) + ',' + Math.floor(T.pz[i] / C); let L = M.get(k); if (!L) M.set(k, L = []); L.push([i, sd]); }
    return (x, z) => {
      const a = Math.floor(x / C), b = Math.floor(z / C); let c = Infinity;
      for (let p = a - 1; p <= a + 1; p++) for (let q = b - 1; q <= b + 1; q++) for (const [i, sd] of M.get(p + ',' + q) || []) {
        const dx = x - T.px[i], dz = z - T.pz[i], lat = (dx * T.nx[i] + dz * T.nz[i]) * sd; if (lat < 0) continue;
        const t = Math.hypot(Math.max(0, Math.abs(dx * T.tx[i] + dz * T.tz[i]) - T.ds), Math.max(0, lat - (sd > 0 ? T.br[i] : T.bl[i]))); if (t >= R - 0.1) continue;
        c = Math.min(c, T.hy[i] + (t > 0 ? Math.max(-0.3, (0.3 * t - 0.1 * R) / (R - t)) : -0.3));
      }
      return c;
    };
  }
  // the ground beside the leg 944-1066 m level with it inside its barriers
  function qzLegPad(base) {
    let leg = null, bb = null;
    return (x, z, h) => {
      const v = base(x, z, h), T = API.T;
      if (!leg) { leg = []; bb = [1e9, -1e9, 1e9, -1e9]; for (let m = 944; m <= 1066; m += 2) { const i = T.idx(T.startS + m); leg.push(i);
        bb = [Math.min(bb[0], T.px[i] - 60), Math.max(bb[1], T.px[i] + 60), Math.min(bb[2], T.pz[i] - 60), Math.max(bb[3], T.pz[i] + 60)]; } }
      if (x < bb[0] || x > bb[1] || z < bb[2] || z > bb[3]) return v;
      let j = -1, dj = 60; for (const i of leg) { const d = Math.hypot(x - T.px[i], z - T.pz[i]); if (d < dj) { dj = d; j = i; } }
      if (j < 0 || j === leg[0] || j === leg[leg.length - 1]) return v;
      const sd = (x - T.px[j]) * T.nx[j] + (z - T.pz[j]) * T.nz[j] > 0, t = dj - (sd ? T.br[j] : T.bl[j]); if (t <= 0) return h;
      const B = lerp(h, v, sstep(12, 28, t)); if (!sd) return B;
      const n = nrNear(x, z), i = n.i; if (i < 0) { n.dd = 999; return B; }   // (dd as World's nrH leaves it for the grid)
      const mi = ((i * T.ds - T.startS) % T.len + T.len) % T.len, k = mi < 200 || mi > T.len - 200 ? sstep(1, 6, n.d - (n.lat > 0 ? T.br[i] : T.bl[i])) : 1;   // (by the straight's own barrier: its ground as it was)
      const mj = ((j * T.ds - T.startS) % T.len + T.len) % T.len, w = sstep(946, 960, mj) * sstep(1034, 1020, mj);   // (from 1030 m the pit building stands at the barrier: its ground as the pad has it)
      return lerp(B, lerp(v, lerp(T.hy[j] - 0.3, v, sstep(8, 18, t)), k), w);
    };
  }
  /* ---- the old lava (OSM natural=bare_rock, def.sk.lava) as ground of its own: broken rock of the aa kind, as the flows of this flank are.
     From the barriers up to ROCK_W m behind them hard faces some 1.6 m across over a picture of clinker, its relief and the picture from noise
     (no source gives them); farther out the painted ground (colMod), the stones of js/world-realizem-bt.js and the shrubs ---- */
  const ROCK_S = 1.6, ROCK_W = 26, ROCK_T = 5, ROCK_M = 0.315, KEY = 8192;
  const qzRockAt = (x, z) => sstep(0.4, 0.62, qzLava(x, z) + (API.NR.n4(x * 1.3 + 50, z * 1.3) - 0.5) * 0.3);   // (the 16 m cells' edge broken up; the ground's colour and the rock have the same)
  const QZ_MOW = [0.9333, 0.9547, 0.9455];   // (the lawns' mean under the former stripes, mow 0.7, over the mean now, mow 0.1)
  const qzPocket = (x, z) => sstep(0.66, 0.78, API.NR.n7(x * 0.9 - 400, z * 0.9 + 70));   // (the hollows between the rock where soil and grass have gathered)
  const hash3 = (a, b, k) => { let h = Math.imul(a, 374761393) + Math.imul(b, 668265263) + Math.imul(k, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  // how much rock there is, dd = metres past the barrier; its height over the ground (below 0: none), j = the corner's own share (0.3: the mean)
  const qzRockE = (x, z, dd) => qzRockAt(x, z) * sstep(0, 1.4, dd) * (1 - 0.85 * qzPocket(x, z));
  const qzRockH = (x, z, dd, e, j) => {
    const P = API.NR, up = sstep(1.5, 9, dd), hump = sstep(0.3, 0.75, P.n4(x * 1.1 - 90, z * 1.1)), rid = 1 - Math.abs(2 * P.n7(x * 1.6, z * 1.6 + 40) - 1);
    return -0.4 + e * (0.5 + (0.25 + 0.85 * up) * hump + 0.45 * up * rid * rid + (0.35 + 0.3 * up) * (j - 0.3));
  };
  // the strip behind the barriers in square cells of S m: cell -> how far it is from the strip's outer edge; width(at) = how wide it is at a place (0: none), at(ex) = the point ex m past the barrier
  function qzBand(S, width) {
    const T = API.T, cells = new Map(), d = S * 0.87, past = (i, side, ex) => { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; };
    for (const side of [-1, 1]) for (let i = 0; i < T.N; i++) {
      const W = width((ex) => past(i, side, ex), T.hy[i]); if (!W) continue;
      for (let ex = 0; ex <= W; ex += d) {
        const A = past(i, side, ex), B = past((i + 1) % T.N, side, ex), n = Math.max(1, Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / d));
        for (let q = 0; q < n; q++) { const k = Math.floor(lerp(A[0], B[0], q / n) / S) * KEY + Math.floor(lerp(A[1], B[1], q / n) / S) + KEY / 2; cells.set(k, Math.max(cells.get(k) || 0, W - ex)); }
      }
    }
    return cells;
  }
  const qzFront = (at, y) => Math.max(...[34, 46, 58].map((ex) => { const p = at(ex); return nrGround(p[0], p[1]); })) - y > 3;   // (the flow's front, a bank of up to 10 m behind the barrier: m 1160-1340)
  const cellOf = (key) => { const b = (key % KEY + KEY) % KEY - KEY / 2; return [Math.round((key - b - KEY / 2) / KEY), b]; };
  let qzRockT = null;
  function qzRockTex() {   // ROCK_T m of it, repeating: blocks of some 80 cm, half of them broken into smaller ones and those again, dark gaps between; each its own grey or rusty brown and with a ridge across it
    if (qzRockT) return qzRockT;
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(7351), val = new Float32Array(S * S), tint = new Float32Array(S * S); let sum = 0;
    const layer = (G, whole, gap) => {
      const p = new Float32Array(G * G * 6).map(() => r());
      return (i, j) => {   // [the block's shade (0 in the gap), its tint, whole or broken further]
        const u = i / S * G, v = j / S * G, cu = Math.floor(u), cv = Math.floor(v); let a = 9, b = 9, q = 0, ax = 0, ay = 0;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          const k = ((cv + dj + G) % G * G + (cu + di + G) % G) * 6, ex = cu + di + p[k] - u, ey = cv + dj + p[k + 1] - v, e = Math.hypot(ex, ey);
          if (e < a) { b = a; a = e; q = k; ax = ex; ay = ey; } else if (e < b) b = e;
        }
        const t = p[q + 3] * TAU, f = ax * Math.cos(t) + ay * Math.sin(t), g = sstep(0, gap, b - a);
        return [(0.66 + 0.3 * p[q + 2] + (f > 0 ? 0.1 : -0.08) + f * 0.16) * (0.2 + 0.8 * g), p[q + 4], p[q + 5] < whole];
      };
    };
    const L = [layer(6, 0.5, 0.1), layer(13, 0.6, 0.16), layer(27, 1, 0.3)];
    for (let j = 0, k = 0; j < S; j++) for (let i = 0; i < S; i++, k++) {
      let A = L[0](i, j), w = 1; if (!A[2]) { A = L[1](i, j); w = 0.92; } if (!A[2]) { A = L[2](i, j); w = 0.8; }
      val[k] = A[0] * w * (0.93 + 0.14 * r()); tint[k] = A[1]; sum += val[k];
    }
    for (let k = 0, m = ROCK_M * S * S / sum; k < S * S; k++) {   // (its mean ROCK_M)
      const v = val[k] * m * 255, b = sstep(0.7, 0.95, tint[k]);
      d[k * 4] = Math.min(255, v * lerp(1, 1.02, b)); d[k * 4 + 1] = Math.min(255, v * lerp(0.975, 0.93, b)); d[k * 4 + 2] = Math.min(255, v * lerp(0.97, 0.86, b)); d[k * 4 + 3] = 255;
    }
    x.putImageData(img, 0, 0); qzRockT = new THREE.CanvasTexture(c); qzRockT.wrapS = qzRockT.wrapT = THREE.RepeatWrapping; return qzRockT;
  }
  // the plants' and the rock's meshes, drawn before the ground: what they hide of it (most of what lies behind the barriers) is not shaded at all.
  // The leaves take no shadows from the map: their own dark feet and hollows and the dark ground in the thickets (colMod) are their shade, and it is
  // most of what the thickets cost; the rock takes them, but on NIZKA (qzLow)
  let qzLow = false;
  /* a mesh's triangles in their order along the lap (by squares of 3 m, those side by side as they were): js/perf-mesta.js draws of a big mesh
     only the stretch of its list from the first triangles in view to the last ones, and with the crowns in the order of chance that was all of
     it. The same triangles, so the same picture from any camera */
  function qzOrder(geo) {
    const T = API.T, p = geo.attributes.position.array, I = geo.index ? geo.index.array : null, n = (I ? I.length : p.length / 3) / 3, by = new Map();
    const at = (x, z) => {
      const i = nrNear(x, z).i; if (i >= 0) return i;
      let m = Infinity, q = 0; for (let k = 0; k < T.N; k += 8) { const d = (T.px[k] - x) ** 2 + (T.pz[k] - z) ** 2; if (d < m) { m = d; q = k; } } return q;   // (too far from the road for nrNear)
    };
    for (let t = 0; t < n; t++) {
      const v = 3 * (I ? I[3 * t] : 3 * t), a = Math.floor(p[v] / 3), b = Math.floor(p[v + 2] / 3), key = a * KEY + b; let c = by.get(key);
      if (!c) by.set(key, c = { i: at((a + 0.5) * 3, (b + 0.5) * 3), t: [] }); c.t.push(t);
    }
    const L = [...by.values()].sort((c, d) => c.i - d.i); let g = L[0].i + T.N - L[L.length - 1].i, q = 0;
    for (let k = 1; k < L.length; k++) if (L[k].i - L[k - 1].i > g) { g = L[k].i - L[k - 1].i; q = k; }   // (begun after the longest empty stretch, so the start line does not part it)
    const out = []; for (const c of [...L.slice(q), ...L.slice(0, q)]) for (const t of c.t) for (let k = 0; k < 3; k++) out.push(I ? I[3 * t + k] : 3 * t + k);
    geo.setIndex(out);
  }
  /* a material of meshes no shadow falls on, without the map of the shadows in its shader: three.js puts it in whatever the mesh says (receiveShadow
     only picks the answer), and where a shader runs both ways of a choice each point paid for the look-ups. The picture is the same */
  const qzNoMap = (s) => { s.vertexShader = '#undef USE_SHADOWMAP\n' + s.vertexShader; s.fragmentShader = '#undef USE_SHADOWMAP\n' + s.fragmentShader; };
  const qzMesh = (m, name, root) => { if (name !== 'quezaltepeque sence krosenj') { qzOrder(m.geometry); if (World.perfMesta) World.perfMesta.markOne(m, null, 300); } m.renderOrder = -0.5; m.receiveShadow = !qzLow && name !== 'quezaltepeque grmovje' && name !== 'quezaltepeque drevesa'; if (!m.receiveShadow) m.material.onBeforeCompile = qzNoMap; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m); return m; };
  /* blocks of the flow standing on its rubble, as an aa flow carries them: broken, leaning, up to some 2.5 m over the rock round them, lower by the
     barrier. Where the rock is and that it is aa: sources; each block's place, size and shape: ours; the tops paler and a little greenish (lichens). [five corners at the foot, four of them carried up to a slanted top] */
  function qzBlocks(parts, vergeAt, bad, st) {
    const G = 3.6, T = API.T; st.bloki = 0;
    const seen = qzBand(G, (at) => [3, 10, 18].some((ex) => { const p = at(ex); return qzLava(p[0], p[1]) > 0.2; }) ? 22 : 0);
    for (const key of seen.keys()) {
      const [a, b] = cellOf(key), H = (k) => hash3(a, b, 200 + k); if (H(0) > 0.62) continue;
      const x = (a + 0.15 + 0.7 * H(1)) * G, z = (b + 0.15 + 0.7 * H(2)) * G, n = nrNear(x, z), dd = n.i < 0 ? 99 : n.dd, near = sstep(1.8, 9, dd), R = lerp(0.6, 2, H(3) * H(3)) * lerp(0.6, 1, near), e = qzRockE(x, z, dd);
      if (dd < R * 1.3 + 0.7 || dd > 23 || e < 0.35 || bad(x, z, R)) continue;
      const g = parts.get(Math.floor(x / 160) + ',' + Math.floor(z / 160)); if (!g) continue;   // (in the rock's own meshes: no draw call more)
      const y = Math.max(nrGround(x, z), dd < 3.4 ? T.hy[n.i] + vergeAt(n.i, n.lat > 0 ? 1 : -1, n.d) : -99) + qzRockH(x, z, dd, e, 0.3) - 0.35, h = 0.35 + R * lerp(0.7, 1.5, H(4)) * lerp(0.55, 1, near), t0 = H(5) * TAU, lx = (H(6) - 0.5) * R, lz = (H(7) - 0.5) * R, f = 0.86 + 0.3 * H(8), B = [], U = [];
      for (let k = 0; k < 5; k++) {
        const w = t0 + (k + 0.5 * H(10 + k)) / 5 * TAU, c = Math.cos(w), s = Math.sin(w), q = R * (0.8 + 0.4 * H(16 + k)), o = q * lerp(0.35, 0.8, H(22 + k));
        B.push([x + c * q, y, z + s * q, 0.5]); U.push([x + c * o + lx, y + h * lerp(0.62, 1.05, H(28 + k)), z + s * o + lz, 1.3]);
      }
      const tri = (P, Q, S) => {
        const ux = Q[0] - P[0], uy = Q[1] - P[1], uz = Q[2] - P[2], vx = S[0] - P[0], vy = S[1] - P[1], vz = S[2] - P[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
        const s = Math.abs(ny) > Math.max(Math.abs(nx), Math.abs(nz)) ? [0, 2] : Math.abs(nx) > Math.abs(nz) ? [2, 1] : [0, 1];
        for (const q of [P, Q, S]) { const v = f * q[3]; g.p.push(q[0], q[1], q[2]); g.n.push(nx / l, ny / l, nz / l); g.u.push(q[s[0]] / ROCK_T + H(9), q[s[1]] / ROCK_T); const li = q[3] > 1 ? 0.06 : 0; g.c.push(v * (1 - li), v * 0.99, v * (0.975 - li)); }
      };
      for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; tri(B[k], U[k], U[j]); tri(B[k], U[j], B[j]); if (k > 1) tri(U[0], U[k], U[k - 1]); }
      st.bloki++;
    }
  }
  function qzRock({ root, naCesti, excluded, vergeAt }, st) {
    const T = API.T, P = API.NR, S = ROCK_S, nodes = new Map(), parts = new Map();
    const cells = qzBand(S, (at, y) => [3, 13, 23].some((ex) => { const p = at(ex); return qzLava(p[0], p[1]) > 0.2; }) ? (qzFront(at, y) ? 62 : ROCK_W) : 0);
    // a corner of the cells: its place off the grid by up to a third of a cell, its height over the ground (below it where there is no rock)
    const node = (a, b) => {
      const key = a * KEY + b; let v = nodes.get(key); if (v) return v;
      const x = (a + (hash3(a, b, 1) - 0.5) * 0.66) * S, z = (b + (hash3(a, b, 2) - 0.5) * 0.66) * S, n = nrNear(x, z), dd = n.i < 0 ? 99 : n.dd, vg = dd < 3.4 ? T.hy[n.i] + vergeAt(n.i, n.lat > 0 ? 1 : -1, n.d) : -99;   // (vg: the verge's ribbon, which reaches 3.2 m past the barrier)
      const out = Math.min(...[[0, 0], [-1, 0], [0, -1], [-1, -1]].map(([p, q]) => cells.get((a + p) * KEY + b + q + KEY / 2) || 0));
      let e = qzRockE(x, z, dd) * sstep(0, 8, out);
      if (e > 0 && (excluded(x, z) || (naCesti && naCesti(x, z, 0.5)))) e = 0;
      const h = qzRockH(x, z, dd, e, hash3(a, b, 3));
      nodes.set(key, v = [x, Math.max(nrGround(x, z), vg) + h, z, h]); return v;
    };
    st.lava = 0;
    for (const key of cells.keys()) {
      const [a, b] = cellOf(key), Q = [node(a, b), node(a, b + 1), node(a + 1, b + 1), node(a + 1, b)];
      if (Q.every((q) => q[3] <= 0)) continue;
      const pk = Math.floor(Q[0][0] / 160) + ',' + Math.floor(Q[0][2] / 160); let g = parts.get(pk); if (!g) parts.set(pk, g = { p: [], n: [], c: [], u: [] });
      for (const t of hash3(a, b, 4) < 0.5 ? [[0, 1, 2], [0, 2, 3]] : [[0, 1, 3], [1, 2, 3]]) {
        const [A, B, C] = t.map((k) => Q[k]), ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
        const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
        const hm = (A[3] + B[3] + C[3]) / 3, f = lerp(0.7, 1.05, sstep(-0.1, 0.9, hm)) * (0.9 + 0.2 * hash3(a, b, 5 + t[1])), br = sstep(0.45, 0.8, P.n4(A[0] * 0.8 + 300, A[2] * 0.8));
        const s = ny > Math.max(Math.abs(nx), Math.abs(nz)) ? [0, 2] : Math.abs(nx) > Math.abs(nz) ? [2, 1] : [0, 1];   // (the picture laid on from above, on steep faces from the side)
        const up = ny / l, top = sstep(0.55, 0.85, up), side = sstep(0.3, 0.7, up);
        for (const q of [A, B, C]) {
          // the first plants on the flow are lichens and mosses (a study of these lavas: docs/proge/quezaltepeque.md): pale crusts on the blocks' tops, green cushions lower and between them; how much and where is ours
          const li = top * sstep(0.1, 0.5, q[3]) * sstep(0.54, 0.7, P.n7(q[0] * 1.3 + 500, q[2] * 1.3 - 60)), mo = side * (1 - li) * sstep(0.52, 0.72, P.n4(q[0] * 1.1 - 200, q[2] * 1.1 + 140) * 0.6 + P.n7(q[0] * 1.6 + 80, q[2] * 1.6 + 220) * 0.4);
          g.p.push(q[0], q[1], q[2]); g.n.push(nx / l, ny / l, nz / l); g.u.push(q[s[0]] / ROCK_T, q[s[1]] / ROCK_T);
          g.c.push(f * lerp(1, 1.09, li) * lerp(1, 0.82, mo), f * lerp(0.985, 0.95, br) * lerp(1, 1.13, li) * lerp(1, 1.04, mo), f * lerp(0.975, 0.9, br) * lerp(1, 1.09, li) * lerp(1, 0.62, mo));
        }
        st.lava++;
      }
    }
    qzBlocks(parts, vergeAt, (x, z, r) => excluded(x, z) || !!(naCesti && naCesti(x, z, r + 0.4)), st);
    const mat = new THREE.MeshLambertMaterial({ map: qzRockTex(), vertexColors: true });
    for (const g of parts.values()) {
      const geo = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', g.p, 3], ['normal', g.n, 3], ['color', g.c, 3], ['uv', g.u, 2]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, n));
      qzMesh(new THREE.Mesh(geo, mat), 'quezaltepeque lava', root);
    }
  }
  /* ---- the scrub: what OSM maps as heath beside the lap is dense growth (WorldCover: trees; canopy heights mostly over 3 m) and on the old lava
     about two fifths of the ground carry growth over 1 m. As one cover of rounded crowns standing into each other, a cell of SCR_S m and a picture
     of leaves: shrubs up to some 3.5 m, their species and shapes assumed; the trees among them: qzTrees ---- */
  const SCR_S = 1.1, SCR_P = 2.6;
  let qzLeafT = null;
  function qzLeafTex() {   // 2.6 m of foliage, repeating: 150 bunches of 26 leaves, each dark round its foot and light on top, a little towards the sun
    if (qzLeafT) return qzLeafT;
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d'), r = rng(9127); x.fillStyle = 'rgb(66,70,62)'; x.fillRect(0, 0, S, S);
    for (let k = 0; k < 150; k++) for (let q = 0, cx = r() * S, cy = r() * S, B = 15 + 17 * r(), top = 0.8 + 0.4 * r(); q < 26; q++) {
      const e = q / 25, d = B * Math.pow(1 - e, 0.55), t = r() * TAU, px = cx + Math.cos(t) * d - 3 * e, py = cy + Math.sin(t) * d + 3 * e, l = 3.4 + 4.4 * r(), a = r() * TAU, v = lerp(82, 240, e) * top * (0.84 + 0.32 * r());
      x.fillStyle = `rgb(${Math.min(255, Math.round(v))},${Math.min(255, Math.round(v * 1.03))},${Math.min(255, Math.round(v * 0.93))})`;
      for (const dx of px < 9 ? [0, S] : px > S - 9 ? [0, -S] : [0]) for (const dy of py < 9 ? [0, S] : py > S - 9 ? [0, -S] : [0]) { x.beginPath(); x.ellipse(px + dx, py + dy, l, l * 0.46, a, 0, TAU); x.fill(); }
    }
    const im = x.getImageData(0, 0, S, S), d = im.data; for (let i = 0; i < d.length; i += 4) d[i + 3] = 102 + 153 * Math.min(1, Math.max(0, (d[i + 1] - 80) / 120)); x.putImageData(im, 0, 0);   // (the gaps between the leaves thinner: the rim of a shrub, whose vertices fade out, comes out ragged)
    qzLeafT = new THREE.CanvasTexture(c); qzLeafT.wrapS = qzLeafT.wrapT = THREE.RepeatWrapping; return qzLeafT;
  }
  function qzScrub({ root, naCesti, excluded }, st, tr) {
    const P = API.NR, S = SCR_S, G = SCR_P, lava = !!(API.T.def.sk || {}).lava, bush = new Map(), nodes = new Map(), parts = new Map();
    const cells = qzBand(S, (at, y) => ([6, 14, 24, 34].some((ex) => { const p = at(ex); return nrLCf(p[0], p[1], 2) > 0.4 || lava && qzLava(p[0], p[1]) > 0.2; }) ? (lava && qzFront(at, y) ? 60 : 46) : 0));
    const LEAF = [[0.37, 0.62, 0.34], [0.31, 0.57, 0.3], [0.43, 0.62, 0.36], [0.25, 0.48, 0.27], [0.46, 0.63, 0.36]].map((c) => qzLeaf(c, 'shrub'));
    // the shrub of a square of G m: [x, z, radius, height, shade, on rock], or null
    const shrub = (a, b) => {
      const key = a * KEY + b; let v = bush.get(key); if (v !== undefined) return v; v = null;
      const x = (a + 0.5 + (hash3(a, b, 11) - 0.5) * 0.8) * G, z = (b + 0.5 + (hash3(a, b, 12) - 0.5) * 0.8) * G, n = nrNear(x, z), dd = n.i < 0 ? 99 : n.dd, lv = lava ? qzRockAt(x, z) : 0;
      if (dd > 2.6 && dd < 58) {
        const m = P.n2(x * 1.2 + 60, z * 1.2 - 20), near = sstep(2.6, 9, dd), cv = tr.cov(x, z), foot = cv > 0.55 ? 0 : 0.66 * sstep(0.03, 0.25, Math.max(cv, tr.cov(x + 1.8, z), tr.cov(x - 1.8, z), tr.cov(x, z + 1.8), tr.cov(x, z - 1.8)));   // (foot: round the trees at the edges, from their crowns down to the grass)
        const hs = Math.max(foot, sstep(0.35, 0.75, nrLCf(x, z, 2)) * lerp(0.45, 1, sstep(0.3, 0.55, m))) * (1 - lv) * lerp(0.4, 1, near) * (1 - sstep(36, 46, dd));
        const ls = lv * lerp(0.15, 1, near) * (1 - sstep(48, 58, dd)) * lerp(0.1, 0.8, sstep(0.45, 0.68, m)), h5 = hash3(a, b, 13);
        if (h5 < Math.max(hs, ls) && !excluded(x, z) && !(naCesti && naCesti(x, z, 1.6)) && !qzPit(x, z) && !(dd > 9 && cv > 0.55)) {   // (under the trees' crowns nobody sees them)
          const big = hash3(a, b, 14), k = lerp(0.6, 1, near) * (ls > hs ? 0.72 : 1);
          v = [x, z, lerp(1.5, 2.35, hash3(a, b, 15)) * (0.6 + 0.4 * k), lerp(1.5, 3.5, big * big * 0.6 + big * 0.4) * k, qzSuh(LEAF[Math.floor(hash3(a, b, 16) * LEAF.length)], hash3(a, b, 18)), 0.86 + 0.28 * hash3(a, b, 17)];
        }
      }
      bush.set(key, v); return v;
    };
    const node = (a, b) => {
      const key = a * KEY + b; let v = nodes.get(key); if (v !== undefined) return v; v = null;
      const x = (a + (hash3(a, b, 21) - 0.5) * 0.5) * S, z = (b + (hash3(a, b, 22) - 0.5) * 0.5) * S, p = Math.floor(x / G), q = Math.floor(z / G); let h = 0, nx = 0, nz = 0, B = null;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const s = shrub(p + i, q + j); if (!s) continue;
        const dx = x - s[0], dz = z - s[1], d2 = (dx * dx + dz * dz) / (s[2] * s[2]); if (d2 >= 1) continue;
        const w = Math.sqrt(1 - d2), y = s[3] * w; if (y > h) { h = y; B = s; const f = s[3] / (s[2] * s[2] * Math.max(0.3, w)); nx = dx * f; nz = dz * f; }
      }
      const gr = nrGround(x, z), n = nrNear(x, z), ni = n.i, sd = n.lat < 0 ? -0.7 : 0.7, dd = ni < 0 ? 99 : n.dd; let y = gr, ax = 0, az = 0;
      if (lava) { const e = qzRockE(x, z, dd) * sstep(ROCK_W, ROCK_W - 8, dd); if (e > 0) y += Math.max(0, qzRockH(x, z, dd, e, 0.3)); }
      if (ni >= 0) { const T = API.T; ax = T.tx[ni] + sd * T.nx[ni]; az = T.tz[ni] + sd * T.nz[ni]; const q = 0.7 / Math.hypot(ax, az); ax *= q; az *= q; }   // (the way the sides seen from the road rise)
      if (B) { h += (hash3(a, b, 24) - 0.5) * 0.7 * Math.min(1, h); nx += (hash3(a, b, 25) - 0.5) * 0.9; nz += (hash3(a, b, 26) - 0.5) * 0.9; }   // (lumps: crowns are not balls)
      y += B ? h : -0.5;
      const l = Math.hypot(nx, 1, nz), dk = lerp(0.36, 1.06, sstep(0.1, 0.85, B ? h / B[3] : 0)) * (B ? B[5] : 1) * (0.92 + 0.16 * hash3(a, b, 23)) * (1 - 0.35 * tr.cov(x, z));   // (in the trees' shade darker)
      nodes.set(key, v = [x, y, z, B, nx / l, 1 / l, nz / l, dk, (x + (y - gr) * ax) / 2.6, (z + (y - gr) * az) / 2.6, B ? lerp(0.15, 1, sstep(0, 1.6, h)) : 0]); return v;   // (the height in the picture's place too, so that it is not drawn out down those sides)
    };
    st.scrub = 0; const tint = new Map();
    for (const key of cells.keys()) {
      const [a, b] = cellOf(key), Q = [[a, b], [a, b + 1], [a + 1, b + 1], [a + 1, b]], N = Q.map((q) => node(q[0], q[1])), F = N.find((q) => q[3]); if (!F) continue;
      const pk = Math.floor(N[0][0] / 60) + ',' + Math.floor(N[0][2] / 60); let g = parts.get(pk); if (!g) parts.set(pk, g = { p: [], n: [], c: [], u: [], i: [], at: new Map() });
      const tk = Math.floor(N[0][0] / 160) + ',' + Math.floor(N[0][2] / 160) + ',';
      const I = N.map((v, k) => {
        const id = tk + (Q[k][0] * KEY + Q[k][1]); let i = g.at.get(id); if (i !== undefined) return i;
        g.at.set(id, i = g.p.length / 3); let c = tint.get(id); if (!c) tint.set(id, c = (v[3] || F[3])[4]);   // (a corner without a bush: its first neighbour's colour, by squares of 160 m)
        g.p.push(v[0], v[1], v[2]); g.n.push(v[4], v[5], v[6]); g.c.push(c[0] * v[7], c[1] * v[7], c[2] * v[7], v[10]); g.u.push(v[8], v[9]); return i;
      });
      if (Math.abs(N[0][1] - N[2][1]) < Math.abs(N[1][1] - N[3][1])) g.i.push(I[0], I[1], I[2], I[0], I[2], I[3]); else g.i.push(I[0], I[1], I[3], I[1], I[2], I[3]);
      st.scrub += 2;
    }
    const mat = new THREE.MeshLambertMaterial({ map: qzLeafTex(), vertexColors: true, alphaTest: 0.3 });
    for (const g of parts.values()) {
      const geo = new THREE.BufferGeometry(); for (const [k, v, n] of [['position', g.p, 3], ['normal', g.n, 3], ['color', g.c, 4], ['uv', g.u, 2]]) geo.setAttribute(k, new THREE.Float32BufferAttribute(v, n)); geo.setIndex(g.i);
      qzMesh(new THREE.Mesh(geo, mat), 'quezaltepeque grmovje', root);
    }
  }
  /* ---- the trees among the scrub (the user's answer of 25. 12. to question 697, in place of the choice A of 8. 12.): where and how tall the open map of
     canopy heights says (QZ_CHM, tools/quezaltepeque/kronje.py), so 5 m and more over some 56 % of the scrub up to 60 m from the barrier and lower
     towards its edges. Their species are not known and not named; the four outlines, the branches and the spacing are ours. None is on the
     road, a run-off or in front of a barrier (a crown ends a metre behind it), and none stands taller than the camera behind the car can look over
     to both edges of the road ahead (qzCeil) ---- */
  const QZ_CHM = { x0: -407.79, z0: -284.27, nx: 96, nz: 62, d: '_____oDEEFFFFF__1GDDFEGGHHGHH__xJGFEEFGHGHIHJJFF__uKJGFGHHHIGFEBBDCCC__rIHHHEGHIFGDBlBF__pJJHIIFGGHHCBnBB__nIKMLKKLKKKJGBpB__lFGKLLKJJKMLIFBqBCCB__hEGIJKJGHIJJDmCEBjBCCB__GEEGHIJIFHHGDmCIOK__lEEFEEEFHIHDDCBlBHLPQQK__iEFFEEDFGHIIGEBmBBEINMOSE__FGGFFFEDEJJFCBkBDEGFGKLJJKHC_9GHEGHGFECDEFFjBGDFFFGJLLLJJKHCGILC_5FGGFGHGECBCBkELNKIKIGIKKHEMOGCHORJ_3DFFFFEGGFDnCMNHEFLMJGFEEFNOIDIONND_0CCCCCBBDDCCBkBCBGPMIFDMQPKLJFEFJLLGHJMD_yBgBCjBoCLKIMOLHHHMPPROhDDILOMLLJB_xBBBBBjCoELKLNMIGGGJLLOjGKJMNLLJBiDB_qCBBCBBvGIKLJHHGEFImMJHIIKHiCHC_oEEEDCCBuBDEFIJFEGEDnKKGFHIICiBEhBC_jFFFFEEDCuDIIGGIHDCDgHFDFDCDIHKJJJJIFBiCBhDF_hFFFGGGFDBvDKHIIKJHFBCDDCBCDENMKJKKJFBjDBhF_gFFGGGHGFCyDFJKLKIFCBgBgCDEHJIIHHKIDjBFEFCF_FFGGGEC3CHKGEEDBCDEIEIMJIFFFHFBjDDIJF-EEDCBBB6CJIDCGEEBFLKIKKJHFGHEiBDCEGD9CDB_hCDgEJHEBBFFDFFHGGIGCiEFDEIHE6BBBBjB_gFHDnFEGHJDhBGFBCHGG_iDB_sBDDBhBDDDEFE3DB_uCBgBCqBCCCEDE2BB_pCEEBgBIIgCBnBiBCDEDD0FC_qCEFEiBDvCDDEzEFDB_pBDDFDmBrCDEEDxFEEFDBlB_kBCDEyBCDEwEEFFFGGGEBjB_lDDBzBBwEEFFGGGHIFDD_rBD_jJFDEFFEEDGHDgB_sEB_gJKKHDEGEDCBCDB_uCG_KJJJHFGGFDBkCB_rDM-IHGFHGEGGEBlJ_sEO-HEDDEECBC_1CJiBB4LJIGHHFC_4CDgDHFB2MMLKJJKID_4BBDFDCD2LMNMKKKHC_5CDCBBDD1JLNOONIC_5BBgBCCDC0HGIMPQOFhB_9CCBzGGIMNOMD__iBzGHILMKIC__3LLJIGJHBoG__tLLLJCFGEBlEBhB__rJJKLJJJJGBBlFKIH__rHJKKKKJIHHBiEHMMKHC__qFFHIJJJIIHFCEHMLLKKKG__rECFHIIHFFHHJLMMKJKLHC__qEEEGHHFDEGIJKLKJIJJHFB_zD1EEEEEDCEGHHHHIHHHGEDEE__qDDCBBDEFGFEEEEEFECCED__tBBBCCBBkB_______zB___1' };
  let qzCh = null, qzTr = null;
  const qzChm = (x, z) => {   // the canopy's height in m, bilinear over the centres of the 10 m cells
    const { x0, z0, nx, nz, d } = QZ_CHM;
    if (!qzCh) { qzCh = new Uint8Array(nx * nz); let k = 0; for (const c of d) { const v = API.NR_A64.indexOf(c); if (v < 32) qzCh[k++] = v; else k += v - 31; } }
    const gx = (x - x0) / 10 - 0.5, gz = (z - z0) / 10 - 0.5; if (gx < 0 || gz < 0 || gx >= nx - 1 || gz >= nz - 1) return 0;
    const i = Math.floor(gx), j = Math.floor(gz), k = j * nx + i, u = gx - i, v = gz - j;
    return lerp(lerp(qzCh[k], qzCh[k + 1], u), lerp(qzCh[k + nx], qzCh[k + nx + 1], u), v);
  };
  // the outlines: k = the crown's radius over the height; its parts b = [aside (of the radius), aside, middle, half its height (of the height), its share of the radius]
  const QZ_KR = [{ k: 0.44, b: [[0, 0, 0.64, 0.34, 1]] }, { k: 0.55, b: [[0, 0, 0.72, 0.26, 1]] }, { k: 0.32, b: [[0, 0, 0.59, 0.4, 1]] }, { k: 0.45, b: [[0.24, 0.1, 0.74, 0.25, 0.76], [-0.42, -0.2, 0.5, 0.21, 0.6]] }];
  // how tall a tree may stand (m over the ground, cells of 3 m) for the camera behind the car (landscape and portrait: js/render.js, chasePose) to see both edges of
  // the road before it, from the middle and both halves of the road, looking along the road and as it looked 9 m earlier (it turns in after the car)
  function qzCeil() {
    const T = API.T, { x0, z0, nx, nz } = QZ_CHM, C = 3, w = Math.ceil(nx * 10 / C), hh = Math.ceil(nz * 10 / C), top = new Float32Array(w * hh).fill(99), gy = new Float32Array(w * hh).fill(NaN);
    const N = T.N, ds = T.ds, step = Math.max(1, Math.round(6 / ds)), lag = Math.round(9 / ds), by = new Uint8Array(N);
    for (let i = 0; i < N; i += step) for (const o of [-45, -30, -18, 18, 30, 45]) if (qzChm(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) >= 2) { for (let k = -Math.round(100 / ds); k <= Math.round(40 / ds); k++) by[(i + k + N) % N] = 1; break; }
    for (const [D, p, a0, R, cf] of [[30, 0.63, 8.5, 125, 0.72], [36.1, 0.686, 13, 130, 0.9]]) {
      const back = D * Math.cos(p) - a0, eh = D * Math.sin(p);
      for (let i = 0; i < N; i += step) if (by[i]) for (const lat of [-3.5, 3.5]) for (const q of [i, (i - lag + N) % N]) {
        const fx = T.tx[q], fz = T.tz[q], ex = T.px[i] + T.nx[i] * lat - fx * back, ez = T.pz[i] + T.nz[i] * lat - fz * back, ey = T.hy[i] + eh;
        for (let u = -4; u < 130; u += 6) {
          const j = (i + Math.round(u / ds) + N) % N, py = T.hy[j];
          for (const o of [-T.w, T.w]) {
            const px = T.px[j] + T.nx[j] * o, pz = T.pz[j] + T.nz[j] * o; let dx = ex - px, dz = ez - pz;
            const L = Math.hypot(dx, dz); if (L < 1 || L > R || -(dx * fx + dz * fz) < cf * L) continue;
            dx /= L; dz /= L; const sl = (ey - py) / L;
            for (let d = 3; d < L && d * sl < 17; d += 2.5) {
              const a = Math.floor((px + dx * d - x0) / C), b = Math.floor((pz + dz * d - z0) / C); if (a < 0 || b < 0 || a >= w || b >= hh) continue;
              const k = b * w + a; if (gy[k] !== gy[k]) gy[k] = nrGround(x0 + (a + 0.5) * C, z0 + (b + 0.5) * C);
              const c = py + d * sl - gy[k] - 0.9; if (c < top[k]) top[k] = c;
            }
          }
        }
      }
    }
    return (x, z, r) => {
      let m = 99; const n = Math.ceil(r / C), a0 = Math.floor((x - x0) / C), b0 = Math.floor((z - z0) / C);
      for (let b = b0 - n; b <= b0 + n; b++) for (let a = a0 - n; a <= a0 + n; a++) {
        if (a < 0 || b < 0 || a >= w || b >= hh) continue; const d = Math.hypot(x0 + (a + 0.5) * C - x, z0 + (b + 0.5) * C - z) / r;
        if (d < 1.2) m = Math.min(m, top[b * w + a] / (1 - 0.35 * Math.min(1, d * d)));   // (a crown is lower towards its rim)
      }
      return m;
    };
  }
  // where they stand, and how much of the sky their crowns take over (x, z)
  function qzTreeList({ naCesti, excluded }) {
    const { x0, z0, nx, nz } = QZ_CHM, D = 2.4, C = 1.5, W = nx * 10, Z = nz * 10, cw = Math.ceil(W / C), ch = Math.ceil(Z / C), cv = new Uint8Array(cw * ch), cand = [], list = [], hood = new Map(), top = qzCeil();
    for (let b = 0; b * D < Z; b++) for (let a = 0; a * D < W; a++) {
      const x = x0 + (a + (b & 1) * 0.5 + 0.15 + 0.7 * hash3(a, b, 61)) * D, z = z0 + (b + 0.15 + 0.7 * hash3(a, b, 62)) * D, m = qzChm(x, z);
      if (m < 3 || (m < 4.5 && hash3(a, b, 63) > (m - 2.4) / 2.6) || nrLCf(x, z, 2) < 0.4 || qzLava(x, z) > 0.3) continue;   // (towards the edges fewer and lower, into the shrubs)
      cand.push([hash3(a, b, 64), x, z, m, a, b]);
    }
    cand.sort((p, q) => p[0] - q[0]);
    for (const [, x, z, m, a, b] of cand) {
      const n = nrNear(x, z), dd = n.i < 0 ? 64 : n.dd, v = hash3(a, b, 65), sh = v < 0.4 ? 0 : v < 0.6 ? 1 : v < 0.78 ? 2 : 3, k = QZ_KR[sh].k;
      let h = (m < 4.5 ? 3.7 + 0.35 * (m - 3) : 1.25 * m + 1.6) * (0.84 + 0.32 * hash3(a, b, 66)), r = Math.min(5.2, Math.max(1.3, h * k), dd - 1.2);   // (a mean over 10 m is lower than the tops)
      if (r < 1.3 || excluded(x, z) || (naCesti && naCesti(x, z, r * 0.7 + 0.6)) || qzPit(x, z)) continue;
      h = Math.min(h, r / 0.23, top(x, z, r)); if (h < 3.6) continue; r = Math.min(r, h * k * 1.25);
      const p = Math.floor(x / 10), q = Math.floor(z / 10); let ok = true;
      for (let j = -1; j <= 1 && ok; j++) for (let i = -1; i <= 1 && ok; i++) for (const t of hood.get((p + i) * KEY + q + j) || []) if (Math.hypot(t.x - x, t.z - z) < 0.54 * (t.r + r)) { ok = false; break; }
      if (!ok) continue;
      const t = { x, z, y: nrGround(x, z), h, r, sh, dd, m, a, b }, key = p * KEY + q; list.push(t); if (hood.has(key)) hood.get(key).push(t); else hood.set(key, [t]);
      const R = r + 1.2, i0 = Math.max(0, Math.floor((x - R - x0) / C)), i1 = Math.min(cw - 1, Math.floor((x + R - x0) / C)), j0 = Math.max(0, Math.floor((z - R - z0) / C)), j1 = Math.min(ch - 1, Math.floor((z + R - z0) / C));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const s = 255 * sstep(R, r * 0.55, Math.hypot(x0 + (i + 0.5) * C - x, z0 + (j + 0.5) * C - z)), c = j * cw + i; if (s > cv[c]) cv[c] = s; }
    }
    const cov = (x, z) => { const i = Math.floor((x - x0) / C), j = Math.floor((z - z0) / C); return i < 0 || j < 0 || i >= cw || j >= ch ? 0 : cv[j * cw + i] / 255; }, T = API.T;
    for (const t of list) {   // (e: at the edge, open towards the road or on three sides of eight; the others show only their tops)
      const n = nrNear(t.x, t.z), i = n.i, s = n.lat < 0 ? 1 : -1; let c = 0, f = 0;
      for (let k = 0; k < 8; k++) if (cov(t.x + Math.cos(k * TAU / 8) * (t.r + 1.8), t.z + Math.sin(k * TAU / 8) * (t.r + 1.8)) < 0.3) c++;
      if (i >= 0) for (const q of [1.3, 3, 4.7]) if (cov(t.x + s * T.nx[i] * (t.r + q), t.z + s * T.nz[i] * (t.r + q)) < 0.35) f++;
      t.e = c >= 3 || f >= 2;
    }
    // the lone trees OSM maps on the lawns (LK.samo: js/world-realizem15-quezaltepeque.js, 6 m high with a narrow crown, lower where the camera could not look over them: their heights are not mapped): the same crowns as the thickets'
    const LK = API.rbLook.quezaltepeque;
    (LK.samo ? LK.samo() : []).forEach(([x, z], k) => { const n = nrNear(x, z), h = Math.min(6, Math.max(2.6, top(x, z, 2.3))), r = Math.min(2.3, h * 0.55); list.push({ x, z, y: nrGround(x, z), h, r, sh: k % 2 ? 2 : 0, dd: n.i < 0 ? 64 : n.dd, m: 5, a: 9001 + k, b: 77, e: true }); });
    return { list, cov, top };
  }
  /* the trees in three meshes to a square of 60 m (as the scrub: less of what is out of view is drawn than with 80 or 160 m; the third: the crowns' shades). The foliage: a body of leaves (an uneven dome with qzLeafTex's picture, light on top, dark and
     ragged at its lower rim) and on it bunches of leaves of uneven size, light in the middle, darker at their ragged rims. The wood, at the thickets'
     edges by the road: the trunk, the branches out into the crown. The trees inside the thickets and away from the road show only their tops: no wood,
     fewer bunches, the crown down into the shrubs.
     A crown's shade (qzShade): one square in the middle of it for the map of the shadows alone (for the camera its corners lie in one point). The depth
     material turns it towards the sun, to the outline of the crown seen from there (half-axes across and up: color.r, color.g), and cuts its rim with
     qzLeafTex: leafy shade for two triangles. normal.xy: the corner, color.b: its place in the picture, color.a: below 0 (the wood: 1) */
  const qzShade = () => {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: qzLeafTex(), alphaTest: 0.3, vertexColors: true });
    m.onBeforeCompile = (s) => {
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vKr;').replace('#include <project_vertex>', `#include <project_vertex>
        vKr = vec3(normal.xy, color.a);
        if (color.a < 0.0) {
          vec2 u = modelViewMatrix[1].xy; float c = dot(u, u); u = c > 1e-4 ? u / sqrt(c) : vec2(0.0, 1.0);
          vec2 d = normal.x * color.r * vec2(u.y, -u.x) + normal.y * sqrt(color.r * color.r * (1.0 - c) + color.g * color.g * c) * u;
          mvPosition.xy += d; mvPosition.z -= 0.2 * color.r; gl_Position = projectionMatrix * mvPosition; vUv = d / 4.2 + color.b;
        }`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vKr;').replace('#include <map_fragment>',
        `if (vKr.z < 0.0) {
          float r = length(vKr.xy); if (r > 0.99) discard;   // (the corners: cut away whatever the picture says)
          diffuseColor.a = 0.5 * (texture2D(map, vUv).a + texture2D(map, vUv * 0.17).a) * (1.25 - 0.95 * r);
        }`);
    };
    return m;
  };
  function qzTrees({ root }, st, tr) {   // (the thickets' trees; gives back a function that adds the woods' to the same meshes and fills them)
    const parts = new Map(), UV = 1 / 4.2, LF = [[0.62, 0.86, 0.47], [0.53, 0.78, 0.42], [0.67, 0.86, 0.48], [0.48, 0.73, 0.42], [0.68, 0.82, 0.45]].map((c) => qzLeaf(c, 'tree')), BK = [[0.42, 0.37, 0.31], [0.5, 0.46, 0.4], [0.34, 0.29, 0.25]];
    const limb = (g, A, B, ra, rb, m, c) => {
      const ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], l = Math.hypot(ux, uy, uz) || 1, q = Math.hypot(ux, uz), ax = q > 1e-3 ? uz / q : 1, az = q > 1e-3 ? -ux / q : 0, bx = uy * az / l, by = (uz * ax - ux * az) / l, bz = -uy * ax / l, i0 = g.p.length / 3;
      for (let k = 0; k < m; k++) {
        const t = k / m * TAU, s = Math.cos(t), w = Math.sin(t), nx = ax * s + bx * w, ny = by * w, nz = az * s + bz * w, j = i0 + 2 * k, e = i0 + 2 * ((k + 1) % m);
        g.p.push(A[0] + nx * ra, A[1] + ny * ra, A[2] + nz * ra, B[0] + nx * rb, B[1] + ny * rb, B[2] + nz * rb); g.n.push(nx, ny, nz, nx, ny, nz); g.c.push(c[0], c[1], c[2], 1, c[0] * 0.6, c[1] * 0.6, c[2] * 0.6, 1); g.i.push(j, e, e + 1, j, e + 1, j + 1);
      }
    };
    const shade = (g, x, y, z, R, V, o) => {
      const i0 = g.p.length / 3; for (const [a, b] of [[-0.995, -0.995], [-0.995, 0.995], [0.995, 0.995], [0.995, -0.995]]) { g.p.push(x, y, z); g.n.push(a, b, 0); g.c.push(R, V, o, -1); }
      g.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);   // (seen from the sun clockwise: the map of the shadows takes the back sides)
    };
    const body = (g, x, y, z, R, V, m, c, k, out, H, id, low, op) => {   // (the picture: from the top down along the arc, on the sides round them)
      const i0 = g.p.length / 3, p = i0 + 1 + m, q = p + m + 1, ou = H(id + 15), ov = H(id + 23), v = (e, w, q, s, al, side) => {
        const a = Math.cos(e), b = Math.sin(e), o = R * a * out(w) * q, cw = Math.cos(w), sw = Math.sin(w), nx = a * cw / R, ny = (b + 0.7) / V, nz = a * sw / R, l = Math.hypot(nx, ny, nz), arc = (Math.PI / 2 - e) * (R + V) / 2 * q * UV;
        g.p.push(x + o * cw, y + V * b * q, z + o * sw); g.n.push(nx / l, ny / l, nz / l); g.c.push(c[0] * k * s, c[1] * k * s, c[2] * k * s, al * op); if (side) g.u.push(ou + w * R * 0.9 * UV, ov + arc); else g.u.push(ou + cw * arc, ov + sw * arc);
      };
      v(Math.PI / 2, 0, 1, 1, 1);
      for (const s of [0, 1]) for (let j = 0; j < m + s; j++) v(0.7, (j + 0.6 * H(id + j % m)) / m * TAU, 0.86 + 0.26 * H(id + 8 + j % m), 0.84, 0.66, s);
      for (let j = 0; j <= m; j++) v(low, (j + 0.5 + 0.6 * H(id + 16 + j % m)) / m * TAU, 0.86 + 0.26 * H(id + 24 + j % m), 0.5, 0.28, 1);
      for (let j = 0; j < m; j++) g.i.push(i0, i0 + 1 + (j + 1) % m, i0 + 1 + j, p + j, p + j + 1, q + j, p + j + 1, q + j + 1, q + j);
    };
    const tuft = (g, x, y, z, nx, ny, nz, R, c, k, m, H, id, op) => {   // (radius R, facing n)
      const q = Math.hypot(nx, nz), ax = q > 1e-3 ? nz / q : 1, az = q > 1e-3 ? -nx / q : 0, bx = ny * az, by = nz * ax - nx * az, bz = -ny * ax, i0 = g.p.length / 3, up = 0.42 * R, ou = H(id), ov = H(id + 1), t0 = ou * 9;
      g.p.push(x + nx * up, y + ny * up, z + nz * up); g.n.push(nx, ny, nz); g.c.push(c[0] * k * 1.1, c[1] * k * 1.09, c[2] * k * 1.05, op); g.u.push(ou, ov);
      for (let j = 0; j < m; j++) {
        const t = t0 + (j + 0.5 * H(id + 2 + j)) / m * TAU, s = Math.cos(t), w = Math.sin(t), h = H(id + 9 + j), rr = R * (0.78 + 0.44 * h), dn = 0.2 * R * h, dx = ax * s + bx * w, dy = by * w, dz = az * s + bz * w, mx = 0.5 * nx + 0.85 * dx, my = 0.5 * ny + 0.85 * dy + 0.1, mz = 0.5 * nz + 0.85 * dz, l = Math.hypot(mx, my, mz) || 1;
        g.p.push(x + dx * rr - nx * dn, y + dy * rr - ny * dn, z + dz * rr - nz * dn); g.n.push(mx / l, my / l, mz / l); g.c.push(c[0] * k * 0.74, c[1] * k * 0.76, c[2] * k * 0.74, 0.2); g.u.push(ou + s * rr * UV, ov + w * rr * UV); g.i.push(i0, i0 + 1 + j, i0 + 1 + (j + 1) % m);
      }
    };
    const plant = (list) => { for (const t of list) {
      const key = Math.floor(t.x / 60) + ',' + Math.floor(t.z / 60); let g = parts.get(key); if (!g) parts.set(key, g = { W: { p: [], n: [], c: [], i: [] }, S: { p: [], n: [], c: [], i: [] }, L: { p: [], n: [], c: [], u: [], i: [] } });
      const { a, b, x, y, z, h, r } = t, H = (k) => hash3(a, b, k), lod = t.e && t.dd < 22 ? 0 : t.dd < 26 ? 1 : t.dd < 45 ? 2 : 3, rot = H(71) * TAU, cr = Math.cos(rot), sr = Math.sin(rot), gol = qzGol(H(78)), al = gol && lod < 2 ? 0.66 : 1, leaf = qzSuh(LF[Math.floor(H(72) * LF.length)], H(78)), sh = 0.88 + 0.22 * H(73), bark = BK[Math.floor(H(74) * BK.length)];
      const K = QZ_KR[t.sh], two = K.b.length > 1, tw = 0.017 * h + 0.04, F = [x + (H(76) - 0.5) * 0.12 * h, y + lerp(0.26, 0.4, H(75)) * h, z + (H(77) - 0.5) * 0.12 * h]; let id = 80;
      if (!lod) limb(g.W, [x, y - 0.4, z], F, tw * 1.3, tw * 0.85, 4, bark);
      for (const [ox, oz, cy, vy, s] of K.b) {
        const R = r * s, V = vy * h * (lod ? 1.2 : 1), bx = x + (ox * cr - oz * sr) * r, by = y + cy * h - (lod ? 0.2 * vy * h : 0), bz = z + (ox * sr + oz * cr) * r, p1 = H(id) * TAU, p2 = H(id + 1) * TAU, out = (w) => 1 + 0.18 * Math.sin(2 * w + p1) + 0.12 * Math.sin(3 * w + p2);
        const n = Math.max(1, Math.round((qzLow ? [6, 3, 2, 1] : [8, 5, 3, 1])[lod] * (two ? 0.62 : 1))), s0 = lod ? 0.1 : -0.15, S0 = [0.5, 0.55, 0.62, 0.62][lod] * Math.pow(R, 0.65) * Math.pow(V, 0.35); id += 2;
        body(g.L, bx, by, bz, R * 0.84, V * 0.86, [7, 6, 5, 5][lod], leaf, sh, out, H, id, lod ? -0.3 : -0.62, al); id += 32;
        for (let k = 0; k < n; k++, id += 24) {
          const se = lerp(0.95, s0, (k + 0.2 + 0.6 * H(id)) / n), ce = Math.sqrt(1 - se * se), w = p1 + k * 2.4 + (H(id + 1) - 0.5) * 0.9, q = lerp(0.74, 0.9, H(id + 2)), cw = Math.cos(w), sw = Math.sin(w);
          let nx = ce * cw / R, ny = se / V, nz = ce * sw / R, l = Math.hypot(nx, ny, nz); nx = nx / l + (H(id + 3) - 0.5) * 0.6; ny = ny / l + 0.2; nz = nz / l + (H(id + 4) - 0.5) * 0.6; l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
          let X = bx + R * ce * q * out(w) * cw - x, Z = bz + R * ce * q * out(w) * sw - z, d = Math.hypot(X, Z); if (d > 0.84 * r) { X *= 0.84 * r / d; Z *= 0.84 * r / d; d = 0.84 * r; }
          const S = Math.min(S0 * lerp(0.74, 1.26, H(id + 5)), (1.2 * r - d) / (1.2 * Math.max(0.35, ny))), Y = by + Math.min(V * q * se, V - 0.42 * S * ny);
          tuft(g.L, x + X, Y, z + Z, nx, ny, nz, S, leaf, sh * lerp(0.76, 1.08, sstep(-0.2, 0.8, se)) * (0.88 + 0.24 * H(id + 6)), lod ? 5 : 6, H, id + 7, al);
          if (!lod && k >= n - (two ? 2 : 3)) limb(g.W, F, [x + X * 0.8, Y - 0.2 * S, z + Z * 0.8], tw * 0.6, tw * 0.22, 3, bark);
        }
        if (t.e && t.dd < 14) shade(g.S, bx, by, bz, R * 1.04, V * 0.96, H(id + 7));
      }
    } };
    plant(tr.list);
    const wood = new THREE.MeshLambertMaterial({ vertexColors: true }), sun = qzShade(), leaves = new THREE.MeshLambertMaterial({ map: qzLeafTex(), vertexColors: true, alphaTest: 0.3 });
    wood.addEventListener('dispose', () => sun.dispose());   // (the world's teardown frees the meshes' own materials only)
    /* the meshes of the thickets' squares are made here and filled when the woods are planted: the builder's random numbers go on as they were
       (a mesh's and a geometry's names take some); the squares with the woods' trees alone are made under World's own ones */
    const make = () => { for (const g of parts.values()) for (const [q, mat, name] of [[g.W, wood, 'quezaltepeque drevesa les'], [g.S, wood, 'quezaltepeque sence krosenj'], [g.L, leaves, 'quezaltepeque drevesa']]) if (q.i.length && !q.m) { q.m = new THREE.Mesh(new THREE.BufferGeometry(), mat); q.m.name = name; } };
    const fill = (q) => {
      const geo = q.m.geometry; geo.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 4)); if (q.u) geo.setAttribute('uv', new THREE.Float32BufferAttribute(q.u, 2)); geo.setIndex(q.i);
      const m = qzMesh(q.m, q.m.name, root);
      if (m.material === wood) m.castShadow = true;
      if (m.name === 'quezaltepeque sence krosenj') {
        m.customDepthMaterial = sun; geo.computeBoundingSphere(); geo.boundingSphere.radius += 6;   // (the squares reach out from the crowns' middles)
        m.onBeforeRender = () => { geo.drawRange.count = 0; }; m.onAfterRender = () => { geo.drawRange.count = Infinity; };   // (for the map of the shadows alone, which calls neither)
      }
    };
    make();
    return (list) => API.ownRnd(() => { plant(list); make(); for (const g of parts.values()) for (const q of [g.W, g.S, g.L]) if (q.m) fill(q); tr.list.push(...list); st.drevesa = tr.list.length; });
  }
  /* The ground beside the road for the camera behind the car. The game's shared roadside layers (js/world-chase-bt47.js, -bt68.js,
     js/world-realizem-bt.js) plant their tufts, cushions and patches of bare ground through API.chaseBt's shapes; from close behind the car the
     plain ones showed as cones and hard-edged polygons, so while this world is built they are its own: a tuft of leaning blades, a low bush
     of leaves, and patches kept for qzPatches. The same random draws as the plain ones, so nothing moves. realizem-bt.js draws its cones
     straight into the chunks: those are caught there (a cone of a tuft's size and colour, its five faces with one tip) and drawn as the tufts */
  let qzKrpe = [];
  const dryTuft = (c) => (qzDry && c[1] > c[0] * 1.05 ? qzLeaf(c, 'shrub') : c);   // (what a shared layer still plants green in the dry season)
  const qzSnop = (g, x, y, z, w, h, c, rot) => {
    c = dryTuft(c);
    const a0 = Math.round(x * 7), b0 = Math.round(z * 7), under = [x, y - 3, z], lo = [c[0] * 0.56, c[1] * 0.6, c[2] * 0.54]; if (hash3(a0, b0, 131) < 0.35) return;   // (a third left out, the others fuller)
    for (let i = 0; i < 5; i++) {
      const q = hash3(a0, b0, 132 + i), p = hash3(a0, b0, 140 + i), a = rot + (i + (q - 0.5) * 0.9) / 5 * TAU, C = Math.cos(a), S = Math.sin(a), b = w * (0.13 + 0.07 * p), l = w * (0.35 + 0.65 * p), f = 0.86 + 0.26 * q, u = [C * 0.45, 0.87, S * 0.45];
      g.triON([x - S * b, y - 0.05, z + C * b], [x + S * b, y - 0.05, z - C * b], [x + C * l, y + h * (1.2 - 0.5 * p), z + S * l], u, u, u, under, lo, lo, [c[0] * f, c[1] * f, c[2] * f * 0.95]);
    }
  };
  const qzGrm = (g, x, y, z, w, h, c, rot) => { c = dryTuft(c);   // (eight sprays in two rings round the root, the upper ring steeper)
    const a0 = Math.round(x * 7), b0 = Math.round(z * 7), under = [x, y - 3, z]; if (hash3(a0, b0, 151) < 0.25) return;
    for (let i = 0; i < 8; i++) {
      const up = i > 4, n = up ? 3 : 5, q = hash3(a0, b0, 152 + i), p = hash3(a0, b0, 162 + i), a = rot + (i + (q - 0.5) * 0.6 + (up ? 0.5 : 0)) / n * TAU, C = Math.cos(a), S = Math.sin(a), b = w * (up ? 0.34 : 0.4) * (0.8 + 0.4 * p), r0 = w * (up ? 0.02 : 0.12), r1 = w * (up ? 0.5 : 1.12) * (0.8 + 0.4 * q);
      const y0 = y + (up ? 0.3 * h : -0.06), y1 = y + h * (up ? 1.12 : 0.62) * (0.8 + 0.4 * p), m = up ? 0.3 : 0.6, u = [C * m, Math.sqrt(1 - m * m), S * m], k = up ? 0.72 : 0.54, f = (up ? 1.16 : 0.94) * (0.9 + 0.24 * q);
      g.triON([x + C * r0 - S * b, y0, z + S * r0 + C * b], [x + C * r0 + S * b, y0, z + S * r0 - C * b], [x + C * r1, y1, z + S * r1], u, u, u, under, [c[0] * k, c[1] * k, c[2] * k], [c[0] * k, c[1] * k, c[2] * k], [c[0] * f, c[1] * f, c[2] * f]);
    }
  };
  let qzOff = null;
  function qzNear(scen) {   // scen: the builder's chunks, from here on with this world's shapes; null: as they were
    if (qzOff) { qzOff(); qzOff = null; }
    const B = API.chaseBt; if (!scen || !B) return;
    const get = scen.get, own = Object.prototype.hasOwnProperty.call(scen, 'get'), seen = new Set();
    B.snop = (g, x, y, z, w, h, c, R) => qzSnop(g, x, y, z, w, h, c, R() * TAU);
    B.bush = (g, x, y, z, w, h, c, R) => qzGrm(g, x, y, z, w, h, c, R() * TAU);
    B.mehka = (ctr, P, c) => { qzKrpe.push([ctr, P, c]); };
    const wrap = (g) => {
      if (seen.has(g)) return g; seen.add(g); let tip = null;
      g.triON = function (a, b, c, na, nb, nc, inn, ca, cb, cc, ua, ub, uc) {
        if (b === tip) return;   // (the cone's other faces)
        const h = b[1] - a[1]; tip = null;
        if (ca === cc && ca !== cb && b[0] === inn[0] && b[2] === inn[2] && h > 0.38 && h < 0.95 && cb[1] > cb[2] * 1.25) {
          const r = Math.hypot(a[0] - b[0], a[2] - b[2]); if (r > 0.5 && r < 1.3) { tip = b; qzSnop(g, b[0], a[1] + 0.08, b[2], r, h, cb, Math.atan2(a[2] - b[2], a[0] - b[0])); return; }
        }
        GB.prototype.triON.call(g, a, b, c, na, nb, nc, inn, ca, cb, cc, ua, ub, uc);
      };
      return g;
    };
    scen.get = function (x, z) { return wrap(get.call(scen, x, z)); };
    const off = qzOff = () => { B.snop = B.bush = B.mehka = null; if (own) scen.get = get; else delete scen.get; for (const g of seen) delete g.triON; };
    Promise.resolve().then(() => { if (qzOff === off) { off(); qzOff = null; } });   // (a build given up on between two of its steps leaves nothing behind for the next track's)
  }
  /* the ground's colour a side road's far end fades into (def.stranske, LK.stranskaBarva): nrGCol is a multiplier over the grass picture, the
     strip wears the asphalt's, so each channel is turned over by the two pictures' averages (the dry season's came out violet);
     0.6: the asphalt's material is drawn that much lighter than the grass (measured on NIZKA and VISOKA pictures at 2500 m) */
  const QZ_UVOZ = [0.343 / 0.402, 0.479 / 0.413, 0.219 / 0.432].map((v) => v * 0.6);
  const qzUvoz = (x, z, gc) => gc(x, z).map((v, i) => v * QZ_UVOZ[i]);
  /* the patches: the ground's own grain and colour, a little barer (or, under the crowns, darker), thinning out to nothing at the rim: no
     outline on the grass. After the ground is coloured (LK.after); one see-through mesh to a square of 512 m */
  function qzPatches({ root, gMat }) {
    const K = qzKrpe, map = new Map(), REF = [0.4, 0.5, 0.25]; qzKrpe = []; if (!K.length) return;
    for (const [c, P, col] of K) {
      const key = Math.floor(c[0] / 512) + ',' + Math.floor(c[2] / 512), gc = API.nrGCol(c[0], c[2]), n = P.length, up = (a, b, d, i, j, k) => ((b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]) > 0 ? g.I.push(i, j, k) : g.I.push(i, k, j));
      let g = map.get(key); if (!g) map.set(key, g = new RB(true, true));
      const m = typeof col === 'number' ? col : qzDry ? Math.min(1.22, Math.max(0.82, (col[0] + col[1] + col[2]) / (gc[0] + gc[1] + gc[2]))) : 0, k = m ? [m, m, m] : col.map((v, i) => lerp(1, Math.min(1.6, Math.max(0.6, v / REF[i])), 0.85)), t = [gc[0] * k[0], gc[1] * k[1], gc[2] * k[2]], q = typeof col === 'number' ? 1 : 1.25;
      const O = P.map((p) => [c[0] + (p[0] - c[0]) * q, p[1] + (p[1] - c[1]) * (q - 1), c[2] + (p[2] - c[2]) * q]), pts = [c, ...O], r = g.row(pts, pts.map((_, i) => [...t, i ? 0 : 0.85]), pts.map((p) => [p[0] / 14, -p[2] / 14]));
      for (let i = 0; i < n; i++) up(c, O[i], O[(i + 1) % n], r, r + 1 + i, r + 1 + (i + 1) % n);
    }
    const mat = gMat.clone(); mat.transparent = true; mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -2;
    for (const g of map.values()) { const m = new THREE.Mesh(g.geometry(), mat); m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
  }
  // the soft shade on the grass under the crowns that stand open by the road (a crown darkens the ground at any hour, also where the map of the shadows is off: LOW)
  function qzCrownShade(list) {
    const S = list.filter((t) => t.e && t.dd < 18); let n = 0;
    for (const t of S) {
      if (S.some((o) => o !== t && o.dd < t.dd - 1 && Math.hypot(o.x - t.x, o.z - t.z) < (o.r + t.r) * 0.7)) continue;   // (behind another crown: not seen from the road)
      const R = Math.min(t.r * 1.3, t.dd + 1.5), P = []; for (let q = 0; q < 6; q++) { const a = q / 6 * TAU, x = t.x + Math.cos(a) * R, z = t.z + Math.sin(a) * R; P.push([x, nrGround(x, z) + 0.06, z]); }
      qzKrpe.push([[t.x, t.y + 0.08, t.z], P, 0.5]); n++;
    }
    return n;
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
  // LK.extra: the service roads, the houses and the huts by the circuit (OSM outlines as boxes: white or pale render, a grey or rusty red
  // roof of sheet metal), the horizon; before the crowds and the trees, which keep clear of them
  function qzExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, exclPush, CR, root, out } = o, sk = API.T.def.sk || {}, R = rng(7341), st = { road: 0, buildings: 0, far: 0 };
    qzKrpe = []; qzNear(scen);
    qzWays(o, sk, st);
    const b6 = sk.bld || [], WALL = [[0.94, 0.93, 0.9], [0.9, 0.88, 0.82]], ROOF = [[0.5, 0.52, 0.54], [0.56, 0.3, 0.22]];
    const part = (k) => { for (let q = 0; q < b6.length; q += 6) if (q !== k && Math.hypot(b6[q] - b6[k], b6[q + 1] - b6[k + 1]) < 4) return true; return false; };   // (the observation tower: OSM's parts one on the other; its colours: js/world-realizem15-quezaltepeque.js)
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const wall = WALL[Math.floor(R() * 2)], roof = ROOF[Math.floor(R() * 2)];
      if (part(k)) box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, wall, roof, true); else qzHouse(scen.get(x, z), x, y, z, L, W, rot, h, wall, roof);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    if (API.T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, API.T.def.far, 'summer', 6, qzFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    if (World.ext && World.ext.quezaltepequeDan) st.dan = World.ext.quezaltepequeDan(o);   // the race day (js/world-quezaltepeque-dan.js)
    if (sk.lava) qzRock(o, st);
    qzTr = qzTreeList(o); qzScrub(o, st, qzTr); out.qzTrees = qzTr.list; qzSami = [];   // (the list: tools/quezaltepeque/drevesa.mjs)
    const qzDodaj = qzTrees(o, st, qzTr);
    qzPozno = () => { qzDodaj(qzSami); qzSami = []; st.sence = qzCrownShade(qzTr.list); };   // (when the woods are planted: their broadleaf trees go into the same meshes)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    quezaltepeque: { ban: QZ_BAN, at: QZ_AT, nums: 11, numC: ['#0047ab', '#fff', '#fff'], shirts: QZ_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.04, 1.06, 0.9], gravel: false, noVid: true,
      pitBox: [-72, 72, 1], mow: 0.1,   // (the pit building on the right of the main straight, its garages; no mowing stripes, their mean kept in verge and colMod; no farms by the circuit)
      woods: QZ_WOODS, extra: qzExtra, after: qzPatches, stranskaBarva: qzUvoz, lane: true, fl: { sv: SV }, ck: 2,   // (ck: chunks twice as big: fewer draws where much of the circuit is in view)
      /* the level pit ground (pitBox: up to 70 m right of the main straight) reached the leg after Turn 4, 55-70 m from the straight and some
         6 m lower, and lay as a mound of grass over its asphalt (1008-1046 m). Inside that leg's barriers the ground is the road's own again;
         behind its right barrier (950-1030 m) it stays level for 8 m and climbs to the pit's level by 18 m,
         so no node of the 8 m ground grid lifts the verge over the paved run-off at the barrier line */
      pad: (base) => { const legPad = qzLegPad(base); let cap = null; return (x, z, h) => { const v = legPad(x, z, h); return h === 0 ? v : Math.min(v, (cap = cap || qzRunoffCap())(x, z)); }; },   // (h = 0: the builder's question whether the point is on the level pit complex, not a height)
      flags: { stand: [{ sv: 0.8, rb: 0.2 }, { sv: 0.7, tm: 0.15, rb: 0.15 }], ga: { sv: 0.8, tm: 0.2 }, camp: { sv: 0.85, tm: 0.15 }, pole: 'sv', podium: 'sv' },
      vid: [], poles: [-70, 70, -1], runoff: ['QUEZALTEPEQUE', 'EL SALVADOR', 'OPICO'], straight: [-250, 300, -1],
      farm: { wall: [0.94, 0.92, 0.86], roof: [0.6, 0.3, 0.2], end: [0.9, 0.88, 0.82], barn: [0.55, 0.45, 0.35], barnRoof: [0.6, 0.3, 0.2], barnEnd: [0.52, 0.42, 0.32] },
      tvSkip: [2, 3, 6], recov: [0, 7, 10], photo: [0, 4, 7, 8, 10], jets: [SV[0], SV[1], SV[0]],   // (TV towers at the big corners, not at the second parts of the double corners)
      verge: (cols, pr, nb, i, side) => {   // (the grass between the asphalt and the barrier: soft patches instead of stripes, at the stripes' former mean, so its tint stays; the dry season: the grassland's tint; new arrays: the builder shares its own)
        const T = API.T, P = API.NR, bar = side > 0 ? T.br[i] : T.bl[i];   // (and at the foot of the barrier darker: longer, trodden and shaded grass; it thins out in the first metres)
        for (let k = 0; k <= nb; k++) {
          const o = side * pr[k][0], x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, a = P.n4(x * 0.8 + 210, z * 0.8 - 90) - 0.5, b = P.n7(x * 1.1 - 60, z * 1.1 + 340) - 0.5, f = (1 + a * 0.24 + b * 0.16) * (1 - (0.26 + 0.12 * a) * sstep(1.6, 0.2, Math.abs(Math.abs(o) - bar)));
          const c = [cols[k][0] * QZ_MOW[0] * (f + a * 0.1), cols[k][1] * QZ_MOW[1] * f, cols[k][2] * QZ_MOW[2] * (f - a * 0.06)];
          const so = qzSoil(x, z); if (so > 0) for (let j = 0; j < 3; j++) c[j] *= 1 + (QZ_BARE_C[j] - 1) * so;
          cols[k] = qzDry ? qzDryOf(c, QZ_DRYN.grass) : c;
        }
        if (qzDry) cols[nb + 1] = qzDryOf(cols[nb + 1], QZ_DRYN.grass);   // (the row past the barrier, half the builder's green: tan too, no green ribbon along the rails)
      },
      colMod: (P) => {   // the valley in the wet tropics: the grass green, darker and lighter in patches, browner where the satellite sees it so, the old lava grey-brown and rough, the scrub darker, the houses' ground pale
        const K = World.rastje && World.rastje.aktivna(API.T.def) ? (qzDry ? QZ_TLA_ZIMA : QZ_TLA) : [1, 1, 1];   // (Realizem G: what is no plant is divided by the ground's multiplier)
        return (x, z, c, dd) => {
          const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.95 + (n - 0.5) * 0.16 + (m - 0.5) * 0.1;
          const fm = nrLCf(x, z, 0), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), far = sstep(10, 30, dd == null ? 99 : dd), v = 0.92 + 0.12 * m;
          c[0] *= k * 0.95; c[1] *= k * 1.03; c[2] *= k * 0.92;
          if (dd != null && dd < 42) { const t = sstep(2, 5, dd) * sstep(42, 36, dd) * (1 - sc); for (let j = 0; j < 3; j++) c[j] *= lerp(1, QZ_MOW[j], t); }   // (where the mowing stripes were: their mean kept)
          const so = qzSoil(x, z) * fm;   // (the browner, barer places in the lawns, from the satellite; the rest of the open land's own mean tint)
          if (so > 0) for (let j = 0; j < 3; j++) c[j] *= 1 + (QZ_BARE_C[j] - 1) * so;
          if (sc > 0) { const t = sc * 0.9; c[0] *= lerp(1, 0.66, t); c[1] *= lerp(1, 0.74, t); c[2] *= lerp(1, 0.74, t); }
          if (se > 0) { const t = se * 0.85 * far; for (let j = 0; j < 3; j++) c[j] = lerp(c[j], QZ_BUILT[j] * v / K[j], t); }
          if (qzDry) {   // the dry season (Sentinel-2, 12. 2. 2026; under the trees 7. 2. 2025): each cover takes the satellite's tint at the builder's brightness (the multiplier over the grass picture's average); the built-up land the grass's, paler as it is (QZ_BUILT is over the lawns' colour: without it green)
            const tr = nrLCf(x, z, 1), gr = fm + se, sum = gr + sc + tr;
            if (sum > 0) { const g = qzDryOf(c, QZ_DRYN.grass), b = qzDryOf(c, QZ_DRYN.shrub), w = qzDryOf(c, QZ_DRYN.tree), t = Math.min(1, sum);
              for (let i = 0; i < 3; i++) c[i] = lerp(c[i], (g[i] * gr + b[i] * sc + w[i] * tr) / sum / K[i], t); }   // (/ K: Realizem G multiplies afterwards, as with the lava)
          }
          const wd = sstep(2, 6, qzChm(x, z)) * sstep(3, 14, dd == null ? 99 : dd);   // (under the crowns: shade, whatever the hour)
          if (wd > 0) for (let j = 0; j < 3; j++) c[j] *= 1 - 0.52 * wd;
          const lv = qzRockAt(x, z);   // (the old lava, from the barrier on: grey-brown rock, a little moss and grass in its cracks)
          if (lv > 0) { const r = 0.25 + 0.15 * P.n1(x * 2.6 + 30, z * 2.6 - 80) + 0.08 * m, g = 0.1 + 0.65 * qzPocket(x, z);
            c[0] = lerp(c[0], lerp(r * 2.1 / K[0], 0.76, g), lv); c[1] = lerp(c[1], lerp(r * 1.28 / K[1], 0.68, g), lv); c[2] = lerp(c[2], lerp(r * 2.45 / K[2], 0.55, g), lv); }   // (on the green ground colour: grey-brown)
        };
      } },
  });
  /* NIZKA's shadow of a tree is an octahedron over its crown (js/world.js treeShadow): with the sun high a sharp square on the grass. Here its
     waist has nine corners at uneven distances instead of four (18 faces for 8), so the shade is a ragged round one, at the same area. World hands
     the list of the copies out after the builder (out.shadowLo): changed in place then, before anything is drawn, once for each unit shape */
  const QZ_SENCE = { configurable: true, enumerable: true, get() { return undefined; },   // (an accessor that holds nothing of the world: docs/nestabilni-testi.md, 51)
    set(L) { Object.defineProperty(this, 'shadowLo', { configurable: true, enumerable: true, writable: true, value: L }); if (L) for (const [m] of L) qzKrog(m.geometry); } };
  const qzSenceLo = (out) => Object.defineProperty(out, 'shadowLo', QZ_SENCE);
  function qzKrog(g) {
    const P = g && g.attributes.position, n = 9; if (!P || P.count !== 6 || !g.index || g.index.count !== 24) return;
    const cx = P.getX(0), cz = P.getZ(0), y1 = P.getY(0), y0 = P.getY(1), yw = P.getY(2), rx = P.getX(2) - cx, rz = P.getZ(3) - cz, p = [cx, y1, cz, cx, y0, cz], id = [];
    for (let k = 0; k < n; k++) { const a = (k + 0.3 * hash3(k, 5, 91)) / n * TAU, q = 0.72 + 0.26 * hash3(k, 7, 92); p.push(cx + Math.cos(a) * rx * q, yw + (hash3(k, 9, 93) - 0.5) * 0.12 * (y1 - y0), cz + Math.sin(a) * rz * q); id.push(2 + k, 2 + (k + 1) % n, 0, 2 + (k + 1) % n, 2 + k, 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(id); g.boundingBox = null;
  }
  World.keep('NR', 'quezaltepeque');   // (its grids kept between its builds; World.build frees the others')
  World.ext.quezaltepeque = (scene, tex, opts) => {   // (the shared builder: js/world-rbring.js)
    qzDry = !!(opts && opts.season === 'winter'); qzLow = !!(opts && opts.tier === 0);
    return API.extThen(World.ext.rbring(scene, tex, opts), (out) => {   // (the builder a generator: the season on the world it builds, API.extThen)
    if (out && !out.ownSeason) { out.ownSeason = true; out.season = 'qz-' + (qzDry ? 'dry' : 'wet'); out.paintFor = (s) => 'qz-' + (s === 'winter' ? 'dry' : 'wet'); out.noSnow = true; }
    if (out && qzLow) qzSenceLo(out);
    if (out) out.cloudTh = qzDry ? 0.1 : 0.2;   // (cloud shadows by the season: Sentinel-2 L2A, tile 16PBA, 2021–2025, the scenes' eo:cloud_cover on 741 days: ~52 % in the wet season (May–Oct), ~26 % in the dry (Nov–Apr); the wet keeps the default 0.2, the dry 0.2 × 26/52 = 0.1)
    return out;
    });
  };
})();
