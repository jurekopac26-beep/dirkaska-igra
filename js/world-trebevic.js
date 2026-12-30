/* =========================================================================
   WORLD — Trebević, Bosnia and Herzegovina (docs/proge/trebevic.md): the climb from Dolovi on the south-eastern edge of Sarajevo up the
   forested north slope of Trebević past the Vidikovac viewpoint to the ruin of Draguljac on the ridge, built by the shared world of the
   mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.trebevic) and its own landmarks (L.pre, L.extra): the old
   concrete bobsleigh track in the forest beside the road (its pieces near the road, from OpenStreetMap's lines: the trough of its finish, its
   double bend on its concrete bridge over the side road below the road, its start), the side road under it, the Vidikovac lay-by on the
   city side where OpenStreetMap has the viewpoint (its wall, railing and benches), the old quarry's pale limestone face and the low broken
   walls of the ruin on the ridge, the limestone of the cliffs of Pitine stijene past it. The houses are the shared builder's (OpenStreetMap's
   footprints) under red tiles; the gondola's rope is the shared builder's (def.cables). Two narrow lanes, right-hand traffic, the white
   centre line; the steel guardrails are the shared builder's; the car cannot fall (no def.drops). Places from OpenStreetMap (ODbL 1.0); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { GB, TAU, box, caGround, clamp, cyl, ico, rng, vary } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ---- the look: Trebević in early summer (Sentinel-2, 2 July 2025): the dense beech and fir forest of the north slope, the meadows of the
     ridge, pale grey limestone in the cuttings and the quarry, the brown forest earth in the banks; the haze over the Sarajevo basin ---- */
  const LOOK = API.PL_LOOK.trebevic = {
    seed: 4318, bkSmooth: 1, board: 'TREBEVIĆ', sub: 'BOSNA I HERCEGOVINA', banner: ['DOLOVI · DRAGULJAC', '813 M → 1114 M · 4.3 KM'],
    grass: [0.34, 0.5, 0.22], grassDry: [0.5, 0.52, 0.3], grassLush: [0.24, 0.46, 0.16], shrub: [0.16, 0.3, 0.12],
    rock: [0.62, 0.61, 0.58], rockWarm: [0.66, 0.62, 0.54], lichen: [0.5, 0.52, 0.46], scree: [0.56, 0.53, 0.46],
    sat: 0.6, satV: 1.2, snowLine: 9000, snowC: [1.0, 1.02, 1.06], bank: [0.42, 0.34, 0.26],   // (the banks: the brown earth of the forest)
    rockCols: [[0.45, 0.45, 0.41], [0.5, 0.49, 0.45], [0.39, 0.4, 0.35], [0.47, 0.43, 0.36], [0.42, 0.43, 0.4], [0.53, 0.52, 0.48]],   // (limestone out in the weather: grey, with lichen and moss; the pale one is only in a fresh cut)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (white centre line, World.cesta's default)
    // (?presek: OpenStreetMap maps the road from Dolovi up as highway=unclassified, width=2.5 (ways 759892441, 33883736): one lane, no
    // centre line there. a: those two ways only; b: also the untagged piece between them and the lower unclassified way)
    osmBrezSred: { a: [[0.43, 0.9]], b: [[0.37, 0.9]] },
    shoulder: [0.4, 0.45, 0.46], vergeSoft: true, verge: [0.36, 0.41, 0.25, 0.55],   // (the edge of a forest road: grey grit grown through with grass)
    fans: [[0.84, 0.14, 0.14], [0.12, 0.3, 0.62], [0.98, 0.84, 0.12], [0.2, 0.5, 0.32], [0.95, 0.95, 0.95], [0.95, 0.5, 0.14], [0.4, 0.66, 0.82], [0.55, 0.62, 0.7]],
    cars: [[0.9, 0.9, 0.88], [0.62, 0.64, 0.66], [0.2, 0.36, 0.62], [0.66, 0.14, 0.12], [0.78, 0.74, 0.64], [0.36, 0.56, 0.74]],   // (no black or very dark cars)
    roofs: [[0.62, 0.26, 0.18], [0.56, 0.3, 0.22], [0.48, 0.24, 0.2], [0.54, 0.56, 0.58], [0.4, 0.3, 0.26]],   // (red and brown tiles, some sheet metal)
    sheep: 0, portal: 0, far: { lo: [0.16, 0.3, 0.14], hi: [0.4, 0.46, 0.34], dw: [0.12, 0.24, 0.1], snow: 9000 },
  };

  const marks = [];   // (the build under way: [what, x, z, the road's heading, the side, the road's index])
  const VIEW_S = 2566, VIEW_SD = -1;   // (the Vidikovac lay-by: OpenStreetMap's viewpoint on the road, metres from the start line; on the left, the city side)
  // the old bobsleigh track near the road, OpenStreetMap's lines in the track's metres (x east, z as the track's points): its finish (the
  // straight trough that ends by the road at ~1.6 km), its double bend (~2.1 km), its start (~2.5 km)
  const BOB = [
    { pts: [-457.0, 843.1, -446.2, 843.7, -325.2, 849.9], bank: 0 },
    { pts: [-178.5, 1170.0, -181.9, 1171.0, -184.5, 1171.1, -188.3, 1170.3, -191.7, 1168.6, -195.4, 1166.3, -199.1, 1162.1, -200.8, 1158.2, -201.8, 1153.2, -202.2, 1149.0, -202.1, 1146.6, -201.3, 1143.5], bank: 1 },
    { pts: [199.1, 1068.2, 134.3, 1078.3, 118.0, 1080.9, 98.8, 1083.0], bank: 0 },
  ];
  // the side road (OpenStreetMap: unclassified, asphalt, closed to cars without a permit) from its mouth on the road at ~2.14 km (the sixth hairpin) under the
  // double bend: the bend crosses it on a short concrete bridge (OpenStreetMap: bridge, layer 1) at BOB_X; the bridge's height a guess (~4.2 m)
  const SIDE = [-185.4, 1148.0, -189.3, 1150.1, -192.3, 1171.0, -192.5, 1172.6, -191.4, 1183.6, -185.3, 1206.1, -176.7, 1220.2, -165.7, 1233.6];
  const BOB_X = [-192.4, 1170.0], BOB_UP = 4.2;
  // the ruin of Draguljac on the ridge and the old quarry below the viewpoint: their outlines from OpenStreetMap
  const RUIN = [684.4, 998.0, 690.0, 991.7, 722.0, 1004.4, 699.5, 1028.9, 690.5, 1024.6, 684.4, 998.0];
  // the cliffs of Pitine stijene on the city side past Draguljac (OpenStreetMap: natural=cliff; the road above them, their limestone falling away
  // to the north): the pieces of their lines within ~60 m of the road (the rest is drawn by nothing: the forest hides it)
  const CLIFFS = [
    [1344.3, 982.3, 1301.2, 1035.6, 1208.0, 1049.3, 1128.6, 1039.0, 1054.5, 997.8],
    [1299.3, 999.4, 1282.4, 1015.2, 1285.6, 1033.7],
    [1131.9, 1024.7, 1098.5, 1002.5, 1096.9, 968.2],
    [1362.4, 1012.0, 1371.4, 1027.9, 1385.2, 1042.7, 1400.6, 1047.9, 1410.1, 1050.6, 1435.5, 1052.7],
  ];
  const QUARRY = [526.9, 1028.8, 520.9, 1040.8, 523.8, 1048.8, 530.4, 1055.0, 546.3, 1061.9, 563.1, 1057.2, 569.4, 1051.8, 572.7, 1044.5, 572.4, 1034.3, 558.6, 1024.1, 545.2, 1020.6, 534.2, 1023.2, 526.9, 1028.8];

  // a place beside the road at s metres from the start line, o metres beyond the barrier on the side sd (+1 the right): [x, z, heading, sd, i]
  function atS(s, sd, o) {
    const i = T.idx(T.startS + s), bar = sd > 0 ? T.br[i] : T.bl[i], d = sd * (bar + o);
    return [T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.hd[i], sd, i];
  }
  // the distance from (x, z) to the road's centre line (the nearest of its points)
  function roadDist(x, z) { let b = 1e9; for (let i = 0; i < T.px.length; i += 2) { const d = Math.hypot(T.px[i] - x, T.pz[i] - z); if (d < b) b = d; } return b; }
  // walk an outline in steps of about st metres: f(x, z, heading)
  // the distance from (x, z) to an outline
  function lineDist(pts, x, z) { let b = 1e9;
    for (let k = 0; k + 3 < pts.length; k += 2) { const ax = pts[k], az = pts[k + 1], dx = pts[k + 2] - ax, dz = pts[k + 3] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
      b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z)); }
    return b; }
  function walk(pts, st, f) {
    for (let k = 0; k + 3 < pts.length; k += 2) {
      const ax = pts[k], az = pts[k + 1], bx = pts[k + 2], bz = pts[k + 3], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / st)), hd = Math.atan2(bz - az, bx - ax);
      for (let q = 0; q < n; q++) { const t = (q + 0.5) / n; f(ax + (bx - ax) * t, az + (bz - az) * t, hd, L / n); }
    }
  }

  // the shared builder's big loose crags on the steep slopes: none here (OpenStreetMap has no bare rock or cliff by this road but the lines of CLIFFS, the
  // forest runs on over those slopes). They are built out of sight, so the draws of chance, the trees and the animals stay as they were
  LOOK.noCrag = () => LOOK.gozd !== false;

  /* ---- a natural cliff along a line: bare limestone in uneven beds that step back towards the crest, split by upright joints, the crest and some of the
     ledges grown over with grass, a few fallen blocks at the foot and low bushes on top. The heights are not in the sources (OpenStreetMap has the
     line only): a guess, 1.5-5 m over the slope. Scenery only: nothing of it is a barrier, and all of it stays CRAG_OFF from the road's centre ---- */
  const CRAG_OFF = 10;
  // the section across the cliff: [the way out to the road's side (of its half width), the height (of its own), what the face up to the next point is]
  const CRAG = [[1, 0, 'rock'], [0.93, 0.36, 'ledge'], [0.64, 0.42, 'rock'], [0.56, 0.74, 'ledge'], [0.27, 0.8, 'rock'], [0.12, 1, 'top'], [-0.5, 0.95, 'rock'], [-0.78, 0.45, 'rock'], [-1, 0, '']];
  function crag(pts, scen, st) {
    const R = rng(LOOK.seed + 97 + Math.round(pts[0])), cum = [0];   // (its own numbers: nothing else of the build moves)
    for (let k = 2; k < pts.length; k += 2) cum.push(cum[cum.length - 1] + Math.hypot(pts[k] - pts[k - 2], pts[k + 1] - pts[k - 1]));
    const len = cum[cum.length - 1];
    const at = (s) => { s = clamp(s, 0, len); let k = 0; while (k < cum.length - 2 && s > cum[k + 1]) k++; const t = (s - cum[k]) / (cum[k + 1] - cum[k]);
      return [pts[2 * k] + (pts[2 * k + 2] - pts[2 * k]) * t, pts[2 * k + 1] + (pts[2 * k + 3] - pts[2 * k + 1]) * t]; };
    const mix = (a, b, t) => a.map((v, q) => v + (b[q] - v) * t), dim = (c, k) => c.map(v => Math.min(1, v * k));
    const grey = [0.47, 0.47, 0.43], pale = [0.54, 0.53, 0.48], warm = [0.5, 0.45, 0.36], turf = [0.15, 0.29, 0.1], turfDry = [0.27, 0.35, 0.15];
    // which side of the line the road is on, from the line's piece nearest to it
    let sg = 1, near = 1e9; for (let s = 2; s < len; s += 4) { const [x, z] = at(s), d = roadDist(x, z); if (d < near) { near = d; const [x0, z0] = at(s - 1.5), [x1, z1] = at(s + 1.5), l = Math.hypot(x1 - x0, z1 - z0) || 1;
      sg = roadDist(x - (z1 - z0) / l * 3, z + (x1 - x0) / l * 3) < d ? 1 : -1; } }
    for (let s0 = R() * 4; s0 < len - 5;) {   // the outcrops one after another, a gap of grass between them
      const L = Math.min(len - s0, 9 + R() * 24), H = 2 + R() * 2.6, W = 1.7 + R() * 0.9, ph = R() * TAU, dip = (R() - 0.5) * 0.05, tone = mix(grey, warm, R() * 0.5), beds = [0, 1, 2, 3].map(() => 0.88 + R() * 0.24);
      const S = [];   // its stations along the line: [s, 1 in a joint]
      for (let s = 0, j = 3 + R() * 4; s < L;) { S.push([s, 0]); s += 1.1 + R() * 1.3; if (s > j && s < L - 2) { S.push([s, 0], [s + 0.28, 1], [s + 0.56, 0]); s += 1.2 + R(); j = s + 1.6 + R() * 4.5; } }
      S.push([L, 0]);
      // between two joints the rock is one block: its faces flat, its beds and its front at its own height and depth, so they do not run on from block to block
      const block = () => ({ o: CRAG.map((c, k) => k && k < 7 ? (R() - 0.5) * 0.44 : 0), f: CRAG.map((c, k) => k && k < 7 ? (R() - 0.5) * 0.2 : 0), h: 0.6 + R() * 0.55, t: 0.84 + R() * 0.3 });
      let prev = null, B = block(), was = 0; const step = CRAG.map(() => 0);
      for (const [u, joint] of S) {
        if (was && !joint) B = block(); was = joint;
        const [x, z] = at(s0 + u), [x0, z0] = at(s0 + u - 3), [x1, z1] = at(s0 + u + 3), l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l * sg, nz = (x1 - x0) / l * sg, d = roadDist(x, z);
        const wob = 0.8 * Math.sin(u * 0.33 + ph) + 0.4 * Math.sin(u * 0.9 + 2 * ph), cx = x + nx * wob, cz = z + nz * wob;
        const gap = Math.hypot(cx - 1164.3, cz - 1049.4), end = clamp(Math.min(u, L - u, gap - 9) / 3.5, 0, 1),   // (the crag dips into the ground round the roe's glade at 3619 m: the 78 animals stay where they are)
          h = H * Math.sqrt(end) * (0.94 + 0.08 * Math.sin(u * 0.41 + ph * 3) + (R() - 0.5) * 0.1) * B.h * (joint ? 0.6 : 1), w = W * (0.45 + 0.55 * end) * (joint ? 0.72 : 1), y0 = caGround(cx, cz);
        const V = CRAG.map(([o, f], k) => {
          step[k] = step[k] * 0.5 + (R() - 0.5) * 0.16; const out = (o + B.o[k] + step[k] * 0.6) * w, px = cx + nx * out, pz = cz + nz * out, g = caGround(px, pz);
          return [px, f && end ? Math.max(g - 0.35, y0 - 0.25 + h * (f + B.f[k] + step[k] * 0.16) + dip * (u - L / 2)) : g - 0.6, pz]; });
        // how much grass grows at this station on the lower ledge, the upper one and the crest (little in a joint)
        const me = { V, cx, cz, joint, soil: vary(mix(turf, turfDry, R()), R, 0.12), grass: [0.1, 0.15, 0.62].map((a, q) => a + 0.55 * Math.sin(u * (0.5 + q * 0.13) + ph * (q + 2)) + (R() - 0.5) * 0.5 - (joint ? 0.3 : 0)) };
        const ok = d < 60 && V.every(p => roadDist(p[0], p[2]) > CRAG_OFF);
        if (prev && ok) { const g = scen.get(x, z), inn = [(cx + prev.cx) / 2, y0 - 1, (cz + prev.cz) / 2], dark = joint || prev.joint ? 0.62 : 1, wash = (0.92 + R() * 0.14) * B.t;
          for (let k = 0; k + 1 < CRAG.length; k++) {
            const what = CRAG[k][2], c = dim(vary(what === 'rock' ? tone : mix(tone, pale, 0.6), R, 0.07), wash * beds[k >> 1] * (what === 'rock' ? dark : 1));
            const lo = what === 'rock' && k < 6 ? dim(c, 0.82) : c;   // (each bed darker at its foot, under the ledge's edge the light)
            const on = (col, m) => what === 'rock' ? col : mix(col, m.soil, clamp(m.grass[k >> 1], 0, 1));   // (the grass on the ledges and the crest, its edge fading into the stone)
            g.quadO(prev.V[k], V[k], V[k + 1], prev.V[k + 1], c, inn, null, k < 5 ? [on(lo, prev), on(lo, me), on(c, me), on(c, prev)] : k === 5 ? [on(c, prev), on(c, me), on(c, me), on(c, prev)] : [c, c, lo, lo]); } }
        if (ok && !joint && end === 1) {
          if (R() < 0.16) { const r = 0.45 + R() * 0.5, o = -0.2 * w; ico(scen.get(x, z), cx + nx * o, y0 + h * 0.95 + r * 0.25, cz + nz * o, r, 0.75, vary([0.16, 0.32, 0.12], R, 0.12), R, 0.25); }   // a low bush on the crest
          else if (R() < 0.18) { const r = 0.3 + R() * 0.5, o = w + 0.5 + R() * 1.4, px = cx + nx * o, pz = cz + nz * o;   // a fallen block at the foot
            if (roadDist(px, pz) > CRAG_OFF + 1) ico(scen.get(x, z), px, caGround(px, pz) + r * 0.2, pz, r, 0.7, vary(tone, R, 0.1), R, 0.35); } }
        prev = ok ? me : null;
      }
      st.cliffs++; s0 += L + 1 + R() * 5;
    }
  }

  // a rough stone wall or face along a closed outline in steps of about st: its top one uneven line, its courses each a little out of line, moss and grass
  // on its crest. at(x, z, corner) gives { h the height, a, b its reach into the outline and out of it, out the height of its outer edge (of h), lean }
  function broken(scen, pts, st, R, at, col, top) {
    const P = []; let cx = 0, cz = 0, k0 = -1; for (let k = 0; k + 3 < pts.length; k += 2) { cx += pts[k] / (pts.length / 2 - 1); cz += pts[k + 1] / (pts.length / 2 - 1); }
    for (let k = 0; k + 3 < pts.length; k += 2) { const dx = pts[k + 2] - pts[k], dz = pts[k + 3] - pts[k + 1], n = Math.max(1, Math.round(Math.hypot(dx, dz) / st));
      for (let q = 0; q < n; q++) P.push([pts[k] + dx * q / n, pts[k + 1] + dz * q / n, k !== k0]), k0 = k; }
    const S = P.map(([x, z, first], i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; if ((cx - x) * nx + (cz - z) * nz < 0) { nx = -nx; nz = -nz; }
      const w = at(x, z, first), V = (o, y) => { const X = x + nx * o, Z = z + nz * o, g = caGround(X, Z); return [X, y == null ? g - 0.5 : Math.max(g - 0.3, caGround(x, z) + y), Z]; }, j = () => (R() - 0.5) * 0.3 * Math.min(1, w.h / 3);
      return { x, z, h: w.h, m: [x, caGround(x, z), z], c: vary(col, R, 0.12), t: vary(top, R, 0.14), V: [V(w.a + w.lean * w.h), V(w.a + w.lean * w.h * 0.66 + j(), w.h * 0.34), V(w.a + w.lean * w.h * 0.33 + j(), w.h * 0.68), V(w.a + j() * 0.5, w.h), V(-w.b, w.h * w.out), V(-w.b - 0.1)] }; });
    S.forEach((a, i) => { const b = S[(i + 1) % S.length]; if (Math.max(a.h, b.h) < 0.4 || Math.min(roadDist(a.x, a.z), roadDist(b.x, b.z)) < CRAG_OFF) return;
      const g = scen.get(a.x, a.z), m = [(a.m[0] + b.m[0]) / 2, Math.min(a.m[1], b.m[1]) - 1, (a.m[2] + b.m[2]) / 2], d = (c, k) => c.map(v => v * k), f = 0.9 + R() * 0.2;
      for (let k = 0; k < 5; k++) { const lid = k === 3, c = (p, e) => lid ? p.t : d(p.c, (k === 4 ? 0.85 : [0.72, 0.9, 1.02][k] + e * 0.08) * f); g.quadO(a.V[k], b.V[k], b.V[k + 1], a.V[k + 1], lid ? a.t : a.c, m, null, [c(a, 0), c(b, 0), c(b, 1), c(a, 1)]); } });
  }

  /* ---- the forest: Trebević's is a mixed one of beech, fir and spruce (OpenStreetMap: way 34006479 leaf_type=mixed; the sources in
     docs/zasluge/trebevic.md), its floor the brown litter of the beech's leaves; needles alone in OpenStreetMap's needleleaved plots past Draguljac.
     The shared builder's places and random numbers are used, none of our own: a tree is another kind or left out, never moved ---- */
  let PP = null;   // (the build's noises)
  const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // a crown on a grey trunk (height 1): a dark core inside (the shade between the leaves) and n sprays of leaves lying over its lumps like
  // shingles, each its own tone, lit as the rounded crown they make; the underside darker than the top
  function crown(seed, core, lumps, n, w, trunk, col) {
    const g = new GB(), R = rng(seed), rs = API.ROCK_SMOOTH, lo = Math.min(...lumps.map(([, y, , r, sy]) => y - r * sy)), hi = Math.max(...lumps.map(([, y, , r, sy]) => y + r * sy)), sum = lumps.reduce((q, l) => q + l[3] * l[3], 0);
    if (trunk) cyl(g, 0, 0, 0, 0.028, trunk, 4, [0.5, 0.49, 0.45], null, 0.02);
    API.ROCK_SMOOTH = true; for (const [x, y, z, r, sy] of core) ico(g, x, y, z, r, sy, col.map(v => v * 0.5), R, 0.2); API.ROCK_SMOOTH = rs;
    for (const [x, y, z, r, sy] of lumps) for (let k = 0, m = Math.round(n * r * r / sum); k < m; k++) {
      const u = 1 - 1.75 * (k + 0.5) / m, a = k * 2.39996 + R() * 0.5, c = Math.sqrt(1 - u * u), d = [c * Math.cos(a), u, c * Math.sin(a)], o = r * (0.9 + R() * 0.2), P = [x + d[0] * o, y + d[1] * o * sy, z + d[2] * o];
      const e = [-Math.sin(a), 0, Math.cos(a)], f = [-u * Math.cos(a), c, -u * Math.sin(a)], t = R() * TAU, V = [0, 1, 2].map(q => { const h = t + q * TAU / 3 + (R() - 0.5) * 0.5, l = w * (0.8 + R() * 0.5), i = (R() - 0.62) * w * 0.7, ca = Math.cos(h) * l, sa = Math.sin(h) * l; return [0, 1, 2].map(j => P[j] + e[j] * ca + f[j] * sa * (j === 1 ? 0.8 : 1) + d[j] * i); });
      const N = V.map(v => { const q = [v[0] - x + d[0] * r, (v[1] - y) / sy + (d[1] + 0.35) * r, v[2] - z + d[2] * r], l = Math.hypot(...q) || 1; return q.map(j => j / l); }), tone = vary(col, R, 0.16).map(v => v * (0.86 + R() * 0.3));
      const C = V.map(v => { const l = 0.62 + 0.5 * clamp((v[1] - lo) / (hi - lo), 0, 1); return tone.map(j => j * l); });
      g.triON(V[0], V[1], V[2], N[0], N[1], N[2], [x - d[0], y - d[1], z - d[2]], C[0], C[1], C[2]);
    }
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  const LEAVES = [0.29, 0.43, 0.14];
  LOOK.treeGeo = () => [
    crown(4319, [[0, 0.66, 0, 0.25, 0.95]], [[0.02, 0.82, -0.02, 0.2, 0.78], [0.17, 0.64, 0.11, 0.21, 0.7], [-0.18, 0.66, 0.09, 0.2, 0.75], [0.01, 0.6, -0.2, 0.21, 0.7], [-0.03, 0.46, 0.05, 0.22, 0.55]], 98, 0.095, 0.5, LEAVES),   // (own: the beech)
    crown(4320, [[0, 0.42, 0, 0.3, 1]], [[-0.05, 0.56, 0, 0.3, 1.05], [0.2, 0.3, 0.14, 0.26, 0.95]], 34, 0.165, 0, LEAVES),   // (own + 1: a young beech or a hazel, leaves to the ground)
  ];
  // OpenStreetMap's plots of conifers alone (leaf_type=needleleaved: w751161940, w751161942), their bounds: [x0, z0, x1, z1]
  const NEEDLES = [[1358, 1373, 1624, 1758], [1443, 1532, 1664, 1751]];
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    if (LOOK.gozd === false) return [sp, hgt, wid, col];
    if (c !== 1) {   // (the clearings: hazel and beech bushes; the dwarf pine grows far above the road, by the summit)
      if (sp !== 1 && sp !== 2) return [sp, hgt, wid, col];
      const h = 0.7 + r4 * r4 * 2; return [own + 1, h, h * (1 + r2 * 0.6), [0.9 + r3 * 0.35, 0.95 + r4 * 0.16, 0.85 + r2 * 0.3]]; }
    if (sp !== 0) {   // the understorey: young beech for the mountain's dwarf pine and juniper, half as many
      if (r2 > 0.5) return null;
      const h = 1.2 + r4 * 2.6; return [own + 1, h, h * (0.8 + r2 * 0.5), [0.95 + r2 * 0.3, 0.98 + r4 * 0.14, 0.9]];
    }
    const u = r3 / 0.7, clump = PP ? PP.n2(x * 0.6 + 31, z * 0.6 - 17) : 0.5;   // (sp 0 in the forest: r3 < 0.7)
    if (u < 0.3 + clump * 0.7 && !NEEDLES.some(([x0, z0, x1, z1]) => x > x0 && x < x1 && z > z0 && z < z1)) {   // the beech, seven in ten of its places (its crown is wide)
      if (r2 > 0.72) return null;
      const h = 12 + r4 * 11; return [own, h, h * (0.62 + r2 * 0.22), [0.86 + r2 * 0.34, 0.9 + r4 * 0.2, 0.82 + u * 0.3]];
    }
    const fir = r2 > 0.5;   // the fir (bluer, slimmer) and the spruce
    return [0, hgt * 1.08, hgt * (0.46 + r4 * 0.14), fir ? [1.5, 1.62, 1.55] : [1.75, 1.7, 1.3]];
  };
  // (the narrow mountain road has no gravel edge of its own: the grass comes up to the asphalt)
  LOOK.shoulderAt = () => LOOK.gozd === false ? 1 : 0;
  // the building site of a house on the left at ~4.07 km (OpenStreetMap: way 1380338273, landuse=construction, 2025): dug brown earth, weeds coming up in it
  const SITE = [1454.1, 1295.2, 1423.4, 1350.8, 1458.1, 1366.5, 1469.4, 1345.7, 1488.2, 1297.8, 1473.8, 1298.2, 1454.1, 1295.2];
  function siteCol(x, z, C, dd) {
    if (x < 1395 || x > 1515 || z < 1268 || z > 1394) return;
    let inn = false; for (let k = 0; k + 3 < SITE.length; k += 2) if ((SITE[k + 1] > z) !== (SITE[k + 3] > z) && x < SITE[k] + (SITE[k + 2] - SITE[k]) * (z - SITE[k + 1]) / (SITE[k + 3] - SITE[k + 1])) inn = !inn;
    const n = PP ? PP.n2(x * 0.7, z * 0.7) : 0.5, m = PP ? PP.n3(x + 31, z) : 0.5, d = lineDist(SITE, x, z), e = smooth(-2.5, 2.5, (inn ? d : -d) + (n - 0.5) * 5) * smooth(3, 7, dd);
    // (the land cover's bare cells reach out past the site: grass there)
    const b = Math.min(1, API.vrLCf(x, z, 7) * 1.6) * (1 - e), g = [0.27 + 0.1 * m, 0.36 + 0.07 * m, 0.17 + 0.04 * m], w = 0.84 + 0.32 * n, k = e * (1 - 0.65 * smooth(0.55, 0.75, m));
    for (let q = 0; q < 3; q++) { C[q] += (g[q] - C[q]) * Math.max(b, e); C[q] += ([0.4, 0.35, 0.25][q] * w - C[q]) * k; }
  }
  // how far the wood's floor reaches at (x, z) inside the barrier or just behind it, 0 to 1: none in the first ~1.5 m from the asphalt, whole at the barrier
  let RP = null;   // (the road's points in squares of 16 m, for one track)
  function robTla(x, z) {
    if (!RP || RP.T !== T) { RP = { T, M: new Map() }; for (let i = 0; i < T.N; i++) { const k = Math.floor(T.px[i] / 16) * 4096 + Math.floor(T.pz[i] / 16), a = RP.M.get(k); if (a) a.push(i); else RP.M.set(k, [i]); } }
    const u = Math.floor(x / 16), v = Math.floor(z / 16); let b = 256, i = -1;
    for (let p = -1; p < 2; p++) for (let q = -1; q < 2; q++) for (const k of RP.M.get((u + p) * 4096 + v + q) || []) { const d = (T.px[k] - x) ** 2 + (T.pz[k] - z) ** 2; if (d < b) { b = d; i = k; } }
    if (i < 0) return 1;
    const o = Math.sqrt(b), w = T.w, bar = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] >= 0 ? T.br[i] : T.bl[i], n = PP ? PP.n2(x * 0.45 + 3, z * 0.45) : 0.5;
    return smooth(0.12, 0.8, (o - w) / Math.max(2, bar - w) + (n - 0.5) * 0.9) * smooth(0.4, 2.2, o - w);
  }
  LOOK.gcol = (x, z, A, C, dd) => {   // the litter under the trees by the road (farther off the crowns hide it: the ground keeps their green)
    if (LOOK.gozd === false || dd > 150) return;
    siteCol(x, z, C, dd);
    const lc = API.vrLCf(x, z, 1) * smooth(150, 70, dd); if (lc <= 0) return;
    // (between the asphalt and the barrier, dd 0, and just behind it: the wood's floor comes in from the trees in uneven tongues and thins out into the
    // grass by the asphalt, so the verge is no even green lawn with a line at its far edge. By the map's own land cover: a meadow's or a yard's verge keeps
    // its grass. The colour only)
    const f = LOOK.rob === false || dd >= 5 ? lc * smooth(0.8, 5, dd) : lc * Math.max(smooth(0.8, 5, dd), robTla(x, z)); if (f <= 0) return;
    const n = PP ? PP.n2(x * 1.1 + 9, z * 1.1) : 0.5, m = PP ? PP.n3(x, z) : 0.5, k = f * (0.62 + 0.3 * smooth(0.3, 0.6, n)), w = 0.86 + 0.28 * m;
    const h = 0.55 * smooth(0.45, 0.7, m);   // (h: herbs and moss in the litter)
    C[0] += ((0.35 - 0.12 * h) * w - C[0]) * k; C[1] += ((0.3 + 0.05 * h) * w - C[1]) * k; C[2] += (0.2 * w - C[2]) * k;
  };

  // points along a line about st apart, its corners rounded, each with the way along it: { x, z, tx, tz }
  function along(pts, st) {
    let P = []; walk(pts, st, (x, z) => P.push([x, z])); P.unshift([pts[0], pts[1]]); P.push(pts.slice(-2));
    for (let r = 0; r < 6; r++) P = P.map((p, k) => k && k < P.length - 1 ? [0, 1].map(q => (P[k - 1][q] + 2 * p[q] + P[k + 1][q]) / 4) : p);
    return P.map(([x, z], k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, z, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l }; });
  }
  // the side road under the double bend: old grey asphalt lying on the ground, its edges broken and mossy
  function sideRoad(scen) {
    const R = rng(LOOK.seed + 131), O = [-1.55, -1.1, 0, 1.1, 1.55]; let prev = null;
    for (const p of along(SIDE, 1.6)) {
      if (roadDist(p.x, p.z) < 5.5) { prev = null; continue; }
      const j = (R() - 0.5) * 0.3, row = O.map((o, q) => { const e = q % 4 ? o : o + Math.sign(o) * j, x = p.x - p.tz * e, z = p.z + p.tx * e; return [x, caGround(x, z) + (q % 4 ? 0.09 : 0.01), z]; });
      const C = O.map((o, q) => q % 4 ? vary(q === 2 ? [0.4, 0.4, 0.38] : [0.36, 0.36, 0.34], R, 0.1) : [0.27, 0.31, 0.18]);
      if (prev) { const g = scen.get(p.x, p.z), A = prev.row, K = prev.C; for (let q = 0; q < 4; q++) { g.triUp(A[q], A[q + 1], row[q + 1], [K[q], K[q + 1], C[q + 1]]); g.triUp(A[q], row[q + 1], row[q], [K[q], C[q + 1], C[q]]); } }
      prev = { row, C };
    }
  }
  // the bobsleigh track's double bend: one smooth concrete trough, its outer wall high and curling in over the ice, on its bridge over the side road
  const BEND = [[1.18, 0], [1.18, 2.3], [0.62, 2.36], [0.6, 2.18], [0.9, 1.75], [0.95, 0.75], [0.62, 0.15], [-0.62, 0.15], [-0.92, 0.6], [-0.96, 1.55], [-1.18, 1.55], [-1.18, 0]];   // (across, up; the first and the last: down into the ground)
  function bend(pts, scen) {
    const R = rng(LOOK.seed + 132), G = caGround, yX = G(BOB_X[0], BOB_X[1]), conc = [0.6, 0.6, 0.57], top = [0.7, 0.7, 0.67], moss = [0.54, 0.55, 0.48], leaf = [0.36, 0.34, 0.26];
    const S = along(pts, 1.25).map((p) => { const dX = Math.hypot(p.x - BOB_X[0], p.z - BOB_X[1]), gr = G(p.x, p.z), gy = dX < 14 ? Math.max(gr, yX + BOB_UP * smooth(14, 6, dX)) : gr, at = (o, y) => [p.x - p.tz * o, y, p.z + p.tx * o];
      return { ...p, gy, over: gy > gr + 0.3 && lineDist(SIDE, p.x, p.z) < 2.4, ok: roadDist(p.x, p.z) >= 9, V: BEND.map(([o, h], k) => k % 11 ? at(o, gy + h) : at(o, Math.min(gr, G(...at(o, 0).filter((v, q) => q !== 1))) - 0.4)), D: [1.18, -1.18].map(o => at(o, gy - 0.75)) }; });
    const cap = (s, q) => { const g = scen.get(s.x, s.z), V = s.V, inn = [s.x - s.tx * q * 3, s.gy, s.z - s.tz * q * 3], y0 = Math.min(V[0][1], V[11][1]); for (let k = 0; k < 11; k++) { const a = V[k], b = V[k + 1]; g.quadO(a, b, [b[0], y0, b[2]], [a[0], y0, a[2]], conc, inn); } };
    for (let k = 0; k + 1 < S.length; k++) {
      const a = S[k], b = S[k + 1]; if (!a.ok || !b.ok) { if (a.ok) cap(a, 1); if (b.ok) cap(b, -1); continue; }
      if (!k) cap(a, -1); if (k === S.length - 2) cap(b, 1);
      const g = scen.get(a.x, a.z), over = a.over && b.over, A = a.V.slice(), B = b.V.slice(); if (over) { A[0] = a.D[0]; A[11] = a.D[1]; B[0] = b.D[0]; B[11] = b.D[1]; }
      const wash = 0.9 + R() * 0.16;
      for (let q = 0; q < 11; q++) {
        const [o0, h0] = q ? BEND[q] : [1.18, 1], [o1, h1] = q < 10 ? BEND[q + 1] : [-1.18, 1], n = [-(h1 - h0), o1 - o0];   // (the face's inner side: to the left of the way along the section)
        const up = q === 0 ? [1, 0] : q === 10 ? [-1, 0] : [n[0], -n[1]], m = [0, 1, 2].map(v => (A[q][v] + A[q + 1][v] + B[q][v] + B[q + 1][v]) / 4), ins = [m[0] + a.tz * up[0] * 2, m[1] - up[1] * 2, m[2] - a.tx * up[0] * 2];
        const base = q === 1 || q === 9 ? top : q === 6 ? leaf : (q === 0 || q === 10) && R() < 0.4 ? moss : conc; g.quadO(A[q], A[q + 1], B[q + 1], B[q], vary(base, R, 0.05).map(v => v * wash), ins);
      }
      if (over) g.quadO(A[0], A[11], B[11], B[0], conc.map(v => v * 0.8), [a.x, a.gy, a.z]);
      if (!over && (a.over || b.over)) { const s = a.over ? a : b, t = a.over ? b : a; g.quadO(s.V[0], s.V[11], s.D[1], s.D[0], conc.map(v => v * 0.85), [t.x, s.gy - 1, t.z]); }   // (the bridge's abutment)
      API.trebevicGrafit(g, B[4], B[5], A[5], A[4], R, [a.x, a.gy + 1.2, a.z]); API.trebevicGrafit(g, A[0].map((v, y) => y === 1 ? Math.max(v, a.gy + 0.1) : v), A[1], B[1], B[0].map((v, y) => y === 1 ? Math.max(v, b.gy + 0.1) : v), R, [a.x - a.tz * 5, a.gy + 1.2, a.z + a.tx * 5]);
    }
  }
  // the paint on the abandoned track's walls: blots of colour one over another, no letters, no signs. a, b, c, d: the wall's face; eye: the side it is seen from
  const PAINT = [[0.75, 0.2, 0.22], [0.2, 0.42, 0.7], [0.88, 0.7, 0.2], [0.24, 0.55, 0.38], [0.86, 0.86, 0.82], [0.62, 0.32, 0.62], [0.88, 0.48, 0.2], [0.3, 0.62, 0.68]];
  API.trebevicGrafit = (g, a, b, c, d, R, eye) => {
    if (LOOK.grafiti === false) return;
    const n = R() < 0.72 ? 1 + Math.floor(R() * 2.2) : 0, m = [0, 1, 2].map(k => (a[k] + b[k] + c[k] + d[k]) / 4), e = [0, 1, 2].map(k => eye[k] - m[k]), u = [0, 1, 2].map(k => b[k] - a[k]), v = [0, 1, 2].map(k => d[k] - a[k]);
    let w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...w) || 1, sg = w[0] * e[0] + w[1] * e[1] + w[2] * e[2] > 0 ? 1 : -1;
    for (let q = 0; q < n; q++) { const s0 = R() * 0.5, s1 = s0 + 0.25 + R() * 0.25, t0 = R() * 0.35, t1 = t0 + 0.3 + R() * 0.35, off = sg * (0.02 + 0.012 * q) / l;
      const at = (s, t) => { s += (R() - 0.5) * 0.12; t += (R() - 0.5) * 0.2; return [0, 1, 2].map(k => { const x = a[k] + (d[k] - a[k]) * s, y = b[k] + (c[k] - b[k]) * s; return x + (y - x) * t + w[k] * off; }); };
      g.quadO(at(s0, t0), at(s0, t1), at(s1, t1), at(s1, t0), vary(PAINT[Math.floor(R() * PAINT.length)], R, 0.08), m.map((x, k) => x - w[k] * sg / l)); }
  };

  /* ---- before the terrain: the viewpoint's level plot on the city side ---- */
  LOOK.pre = function ({ P, exclPush }) {
    marks.length = 0; PP = P;
    const [x, z, hd, , i] = atS(VIEW_S, VIEW_SD, 4.5);
    P.pads.push({ x, z, r: 6, b: 8, h: T.hy[i] - 0.25 }); exclPush(x, z, 8); marks.push(['view', x, z, hd, VIEW_SD, i]);
    // the ruin, the quarry, the side road and the bob track's bridge keep the forest off them
    for (const pts of [RUIN, QUARRY]) walk(pts, 8, (x2, z2) => exclPush(x2, z2, 6));
    for (const pts of CLIFFS) walk(pts, 8, (x2, z2) => { if (roadDist(x2, z2) < 60) exclPush(x2, z2, 4); });   // (the bare rock of the cliffs' edge)
    walk(SIDE, 5, (x2, z2) => exclPush(x2, z2, 4)); exclPush(BOB_X[0], BOB_X[1], 9);
  };

  /* ---- the landmarks, after the rest of the road is built ---- */
  LOOK.extra = function ({ scen, out, excluded }) {
    const G = (x, z) => caGround(x, z), R = rng(LOOK.seed + 17);
    // a box standing on the ground or on another box: no bottom face (it is never seen; the phone's vertices)
    const gbox = (g, x, y, z, w, h, d, hd, col, top) => box(g, x, y, z, w, h, d, hd, col, top || null, true);
    const st = { views: 0, bob: 0, bridges: 0, side: 0, ruin: 0, quarry: 0, cliffs: 0 };
    const stone = [0.6, 0.58, 0.54], stoneT = [0.68, 0.66, 0.62], conc = [0.66, 0.66, 0.64], concT = [0.76, 0.76, 0.74], lime = [0.74, 0.73, 0.7];
    for (const [what, x, z, hd, sd, i] of marks) {
      const g = scen.get(x, z), c = Math.cos(hd), s = Math.sin(hd), nx = -s * sd, nz = c * sd;   // (nx, nz: the way from the road out to it)
      if (what === 'view') {   // the viewpoint: a paved lay-by beside the road, a low wall of limestone blocks on its outer edge
        const yy = T.hy[i] - 0.25;
        for (let k = -3; k <= 3; k++) { const u = k * 1.6, px = x + c * u + nx * 4.4, pz = z + s * u + nz * 4.4, gy = Math.min(yy, G(px, pz));
          gbox(g, px, gy - 0.6, pz, 1.7, yy - gy + 1.3, 0.5, hd, stone, stoneT); }
        // the steel railing on the wall (its posts, the top rail) and two plain benches of planks facing the city below
        const rx = x + nx * 4.4, rz = z + nz * 4.4, ry = yy + 0.7, steel = [0.42, 0.44, 0.46];
        for (let k = -5; k <= 5; k++) gbox(g, rx + c * k * 1.08, ry, rz + s * k * 1.08, 0.06, 0.95, 0.06, hd, steel);
        box(g, rx, ry + 0.9, rz, 11.2, 0.06, 0.06, hd, steel);
        for (const u of [-2.6, 2.6]) { const bx = x + c * u + nx * 2.8, bz = z + s * u + nz * 2.8;
          gbox(g, bx, yy, bz, 1.8, 0.45, 0.42, hd, [0.5, 0.36, 0.22]); gbox(g, bx - nx * 0.22, yy + 0.45, bz - nz * 0.22, 1.8, 0.4, 0.06, hd, [0.5, 0.36, 0.22]); }
        st.views++;
      }
      out.marks[what] = (out.marks[what] || 0) + 1;
    }

    // the side road under the double bend: a strip of old grey asphalt on the ground, from the road's verge down past the bridge
    walk(SIDE, 4, (x, z, hd, len) => {
      if (roadDist(x, z) < 5.5) return;
      vary([0.36, 0.36, 0.35], R, 0.04); st.side++;   // (the draws of chance kept)
    });
    sideRoad(scen); for (const b of BOB) if (b.bank) bend(b.pts, scen);
    // the bobsleigh track: a concrete trough (its floor, its two walls; the walls of the double bend higher, its outer wall tilted in), on the
    // ground of the forest, its pieces that cross the road's corridor left out. The double bend crosses the side road on its bridge: the
    // trough rises to BOB_UP over it on a solid concrete ramp each side, the span over the asphalt open
    const yX = G(BOB_X[0], BOB_X[1]);
    for (const b of BOB) walk(b.pts, b.bank ? 1.25 : 3, (x, z, hd, len0) => {
      if (roadDist(x, z) < 9 || excluded(x, z) && roadDist(x, z) < 14 && !b.bank) return;
      if (!b.bank && LOOK.zlebRavno) { vary(conc, R, 0.06); vary(conc, R, 0.06); st.bob++; return; }   // (js/world-trebevic-obcestje.js draws the straight pieces as one smooth trough; the draws of chance kept)
      if (b.bank) { const dX = Math.hypot(x - BOB_X[0], z - BOB_X[1]), gr = G(x, z);   // (the double bend: bend() draws it; the draws of chance kept)
        if (dX < 14 && yX + BOB_UP * clamp((14 - dX) / 8, 0, 1) > gr + 0.3) { if (lineDist(SIDE, x, z) >= 2.4) vary(conc, R, 0.04); else if (!st.bridges) st.bridges++; }
        vary(conc, R, 0.06); vary(conc, R, 0.06); st.bob++; return; }
      const g = scen.get(x, z), c = Math.cos(hd), s = Math.sin(hd), gy = G(x, z);
      gbox(g, x, gy - 0.3, z, len0 + 0.05, 0.45, 1.8, hd, conc, concT);
      for (const q of [-1, 1]) gbox(g, x - s * q * 1.05, gy - 0.3, z + c * q * 1.05, len0 + 0.05, 1.2, 0.22, hd, vary(conc, R, 0.06), concT);
      st.bob++;
    });

    // the ruin of the fort of Draguljac (its wall: OpenStreetMap, way 611264445) and the old quarry (way 567044640): see broken() (the draws of chance of
    // the boxes they were kept: nothing else moves)
    walk(RUIN, 2.2, () => { if (R() < 0.18) return; R(); R(); vary(stone, R, 0.1); st.ruin++; });
    walk(QUARRY, 3, () => { R(); R(); R(); vary(lime, R, 0.08); vary([0.56, 0.6, 0.48], R, 0.08); st.quarry++; });
    { const R2 = rng(LOOK.seed + 133); let h = 2;
      broken(scen, RUIN, 1.7, R2, (x, z, first) => { h = clamp(h + (R2() - 0.5) * 1.5, 0.5, 3.3); return { h: first ? Math.max(h, 2.4) : h, a: 0.55, b: 0.55, out: 1, lean: 0.06 }; }, [0.5, 0.48, 0.43], [0.44, 0.46, 0.34]);
      // the quarry: cut into the slope, so its face is high on the uphill side and runs out to nothing below, where the stone was carted away
      const gc = G(548, 1041); let j = 0;
      broken(scen, QUARRY, 2.1, R2, (x, z) => { j = j * 0.4 + (R2() - 0.5) * 1.4; const up = G(x, z) - gc; return { h: clamp(1.6 + up * 0.55 + j, 0.15, 7) * smooth(-3, 1.5, up), a: 0.2 + R2() * 1.1, b: 2.6, out: 0.12, lean: 0.22 }; }, [0.58, 0.56, 0.5], [0.3, 0.38, 0.2]); }
    { const cx = 548, cz = 1041, g = scen.get(cx, cz);
      for (let k = 0; k < 7; k++) { const a = R() * TAU, r = R() * 12, x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r, w = 0.8 + R() * 1.6;
        gbox(g, x, G(x, z) - 0.2, z, w, w * (0.6 + R() * 0.5), w * (0.7 + R() * 0.6), R() * TAU, vary(lime, R, 0.1)); } }
    // the cliffs of Pitine stijene: outcrops of bedded grey limestone along OpenStreetMap's lines, set into the slope, within ~60 m of the road and
    // not on its verge
    for (const pts of CLIFFS) crag(pts, scen, st);
    if (World.ext.trebevicDan) World.ext.trebevicDan({ scen, excluded, out, roadDist, marks });   // the race day beside the road (js/world-trebevic-dan.js)
    out.trebevic = st;   // (what was built: the tests)
  };

  World.ext.trebevic = (scene, tex, opts) => { API.TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();
