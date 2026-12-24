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
  const { TAU, box, caGround, clamp, ico, rng, vary } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ---- the look: Trebević in early summer (Sentinel-2, 2 July 2025): the dense beech and fir forest of the north slope, the meadows of the
     ridge, pale grey limestone in the cuttings and the quarry, the brown forest earth in the banks; the haze over the Sarajevo basin ---- */
  const LOOK = API.PL_LOOK.trebevic = {
    seed: 4318, bkSmooth: 1, board: 'TREBEVIĆ', sub: 'BOSNA I HERCEGOVINA', banner: ['DOLOVI · DRAGULJAC', '813 M → 1114 M · 4.3 KM'],
    grass: [0.34, 0.5, 0.22], grassDry: [0.5, 0.52, 0.3], grassLush: [0.24, 0.46, 0.16], shrub: [0.16, 0.3, 0.12],
    rock: [0.62, 0.61, 0.58], rockWarm: [0.66, 0.62, 0.54], lichen: [0.5, 0.52, 0.46], scree: [0.7, 0.68, 0.64],
    sat: 0.6, satV: 1.2, snowLine: 9000, snowC: [1.0, 1.02, 1.06], bank: [0.42, 0.34, 0.26],   // (the banks: the brown earth of the forest)
    rockCols: [[0.64, 0.63, 0.6], [0.7, 0.68, 0.64], [0.56, 0.55, 0.52], [0.66, 0.6, 0.52], [0.6, 0.6, 0.58], [0.74, 0.72, 0.68]],   // (limestone)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (white centre line, World.cesta's default)
    // (?presek: OpenStreetMap maps the road from Dolovi up as highway=unclassified, width=2.5 (ways 759892441, 33883736): one lane, no
    // centre line there. a: those two ways only; b: also the untagged piece between them and the lower unclassified way)
    osmBrezSred: { a: [[0.43, 0.9]], b: [[0.37, 0.9]] },
    shoulder: [0.5, 0.46, 0.4], vergeSoft: true,
    fans: [[0.84, 0.14, 0.14], [0.12, 0.3, 0.62], [0.98, 0.84, 0.12], [0.2, 0.5, 0.32], [0.95, 0.95, 0.95], [0.95, 0.5, 0.14], [0.4, 0.66, 0.82], [0.55, 0.62, 0.7]],
    cars: [[0.9, 0.9, 0.88], [0.62, 0.64, 0.66], [0.2, 0.36, 0.62], [0.66, 0.14, 0.12], [0.78, 0.74, 0.64], [0.36, 0.56, 0.74]],   // (no black or very dark cars)
    roofs: [[0.62, 0.26, 0.18], [0.56, 0.3, 0.22], [0.48, 0.24, 0.2], [0.54, 0.56, 0.58], [0.4, 0.3, 0.26]],   // (red and brown tiles, some sheet metal)
    // (VISOKA's load, K174: ~1.6 M vertices a frame, 1.9 M at the busiest place, against ~0.9 M: the trees' shadows from the coarser copy
    // above NIZKA (treeShadowLo), the forest 70 m and more from the road one spot in four on VISOKA (treeFarHi), the lighter tree past 90 m
    // from the camera on VISOKA (treeLodHi, treeLodMin), the low mats of dwarf pine and juniper without shadows on VISOKA (shrubShadowHi); NIZKA as it was.
    // K187, after the review B671 (the whole lap, 116 places 40 m apart, 1600x900: every place under 900 thousand): treeShadowLo 2: the
    // shadow from a hull over the crown that casts from its far faces alone, its waist 0.65 of the crown's (the crowns no darker than under
    // their own shadows); treeLodFar: past 170 m from the camera the far shape (one spindle of 8 faces; K206: one pyramid of 6); treeLodMed: the light tree and
    // the far shape on SREDNJA too. K206, after the review B705 (the light spruces were chains of six-sided lumps from the chase camera):
    // treeLodCone: the light spruce's tiers pyramids of six sides, the far shape one pyramid, so spires as the full ones; the shapes held
    // 6 m past 90 m and 170 m (no flicker at the line). tests/browser/trebevic-visoka.test.mjs and tests/lod-dreves.test.js fail when one is taken out)
    treeShadowLo: 2, treeFarHi: 70, treeLodHi: 90, treeLodMin: 2, treeLodFar: 170, treeLodMed: 90, treeLodCone: 1, shrubShadowHi: 0,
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
    const grey = [0.6, 0.59, 0.55], pale = [0.68, 0.66, 0.6], warm = [0.64, 0.57, 0.46], turf = [0.15, 0.29, 0.1], turfDry = [0.27, 0.35, 0.15];
    // which side of the line the road is on, from the line's piece nearest to it
    let sg = 1, near = 1e9; for (let s = 2; s < len; s += 4) { const [x, z] = at(s), d = roadDist(x, z); if (d < near) { near = d; const [x0, z0] = at(s - 1.5), [x1, z1] = at(s + 1.5), l = Math.hypot(x1 - x0, z1 - z0) || 1;
      sg = roadDist(x - (z1 - z0) / l * 3, z + (x1 - x0) / l * 3) < d ? 1 : -1; } }
    for (let s0 = R() * 4; s0 < len - 5;) {   // the outcrops one after another, a gap of grass between them
      const L = Math.min(len - s0, 9 + R() * 24), H = 2 + R() * 2.6, W = 1.7 + R() * 0.9, ph = R() * TAU, dip = (R() - 0.5) * 0.05, tone = mix(grey, warm, R() * 0.5), beds = [0, 1, 2, 3].map(() => 0.88 + R() * 0.24);
      const S = [];   // its stations along the line: [s, 1 in a joint]
      for (let s = 0, j = 3 + R() * 4; s < L;) { S.push([s, 0]); s += 1.1 + R() * 1.3; if (s > j && s < L - 2) { S.push([s, 0], [s + 0.28, 1], [s + 0.56, 0]); s += 1.2 + R(); j = s + 3 + R() * 6; } }
      S.push([L, 0]);
      let prev = null; const step = CRAG.map(() => 0);
      for (const [u, joint] of S) {
        const [x, z] = at(s0 + u), [x0, z0] = at(s0 + u - 3), [x1, z1] = at(s0 + u + 3), l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l * sg, nz = (x1 - x0) / l * sg, d = roadDist(x, z);
        const wob = 0.8 * Math.sin(u * 0.33 + ph) + 0.4 * Math.sin(u * 0.9 + 2 * ph), cx = x + nx * wob, cz = z + nz * wob;
        const gap = Math.hypot(cx - 1164.3, cz - 1049.4), end = clamp(Math.min(u, L - u, gap - 9) / 3.5, 0, 1),   // (the crag dips into the ground round the roe's glade at 3619 m: the 78 animals stay where they are)
          h = H * Math.sqrt(end) * (0.82 + 0.2 * Math.sin(u * 0.41 + ph * 3) + (R() - 0.5) * 0.22) * (joint ? 0.72 : 1), w = W * (0.45 + 0.55 * end) * (joint ? 0.72 : 1), y0 = caGround(cx, cz);
        const V = CRAG.map(([o, f], k) => {
          step[k] = step[k] * 0.5 + (R() - 0.5) * 0.34; const out = (o + step[k] * 0.6) * w, px = cx + nx * out, pz = cz + nz * out, g = caGround(px, pz);
          return [px, f && end ? Math.max(g - 0.35, y0 - 0.25 + h * (f + step[k] * 0.16) + dip * (u - L / 2)) : g - 0.6, pz]; });
        // how much grass grows at this station on the lower ledge, the upper one and the crest (little in a joint)
        const me = { V, cx, cz, joint, soil: vary(mix(turf, turfDry, R()), R, 0.12), grass: [0.1, 0.15, 0.62].map((a, q) => a + 0.55 * Math.sin(u * (0.5 + q * 0.13) + ph * (q + 2)) + (R() - 0.5) * 0.5 - (joint ? 0.3 : 0)) };
        const ok = d < 60 && V.every(p => roadDist(p[0], p[2]) > CRAG_OFF);
        if (prev && ok) { const g = scen.get(x, z), inn = [(cx + prev.cx) / 2, y0 - 1, (cz + prev.cz) / 2], dark = joint || prev.joint ? 0.62 : 1, wash = 0.88 + R() * 0.22;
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

  /* ---- before the terrain: the viewpoint's level plot on the city side ---- */
  LOOK.pre = function ({ P, exclPush }) {
    marks.length = 0;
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
      const g = scen.get(x, z); gbox(g, x, G(x, z) - 0.1, z, len + 0.15, 0.16, 2.5, hd, vary([0.36, 0.36, 0.35], R, 0.04)); st.side++;
    });
    // the bobsleigh track: a concrete trough (its floor, its two walls; the walls of the double bend higher, its outer wall tilted in), on the
    // ground of the forest, its pieces that cross the road's corridor left out. The double bend crosses the side road on its bridge: the
    // trough rises to BOB_UP over it on a solid concrete ramp each side, the span over the asphalt open
    const yX = G(BOB_X[0], BOB_X[1]);
    for (const b of BOB) walk(b.pts, b.bank ? 1.25 : 3, (x, z, hd, len0) => {
      if (roadDist(x, z) < 9 || excluded(x, z) && roadDist(x, z) < 14 && !b.bank) return;
      if (!b.bank && LOOK.zlebRavno) { vary(conc, R, 0.06); vary(conc, R, 0.06); st.bob++; return; }   // (js/world-trebevic-obcestje.js draws the straight pieces as one smooth trough; the draws of chance kept)
      const len = len0 + (b.bank ? 0.15 : 0), g = scen.get(x, z), c = Math.cos(hd), s = Math.sin(hd), wall = b.bank ? 1.6 : 0.9, dX = Math.hypot(x - BOB_X[0], z - BOB_X[1]);
      const gr = G(x, z), gy = b.bank && dX < 14 ? Math.max(gr, yX + BOB_UP * clamp((14 - dX) / 8, 0, 1)) : gr;
      if (gy > gr + 0.3) { const over = lineDist(SIDE, x, z) < 2.4;   // (the bridge: its deck over the side road, the ramps solid below)
        if (!over) gbox(g, x, gr - 0.3, z, len + 0.05, gy - gr, 2.3, hd, vary(conc, R, 0.04), concT);
        else { box(g, x, gy - 0.75, z, len + 0.05, 0.5, 2.3, hd, conc, concT); if (!st.bridges) st.bridges++; } }
      gbox(g, x, gy - 0.3, z, len + 0.05, 0.45, 1.8, hd, conc, concT);
      for (const q of [-1, 1]) gbox(g, x - s * q * 1.05, gy - 0.3, z + c * q * 1.05, len + 0.05, wall + 0.3 + (b.bank && q > 0 ? 0.5 : 0), 0.22, hd, vary(conc, R, 0.06), concT);
      // the rounded lip along the top of the outer wall in the double bend, leaning in over the trough (the curve's overhang)
      if (b.bank) box(g, x - s * 0.85, gy + wall + 0.5, z + c * 0.85, len + 0.05, 0.2, 0.55, hd, conc, concT);
      st.bob++;
    });

    // the ruin of Draguljac: low broken walls of grey limestone along its outline, a corner standing higher
    walk(RUIN, 2.2, (x, z, hd, len) => {
      if (R() < 0.18) return;   // (the gaps of the fallen wall)
      const g = scen.get(x, z), gy = G(x, z), h = 1.2 + R() * 2.4 + (R() < 0.08 ? 2.5 : 0);
      gbox(g, x, gy - 0.4, z, len + 0.1, h + 0.4, 1.1, hd, vary(stone, R, 0.1), stoneT); st.ruin++;
    });

    // the old quarry: its pale limestone face, blocks of different heights round the pit, a few loose blocks on its floor
    walk(QUARRY, 3, (x, z, hd, len) => {
      const g = scen.get(x, z), gy = G(x, z), h = 3 + R() * 6;
      gbox(g, x, gy - 1, z, len + 0.6, h + 1, 2.4 + R() * 2, hd + (R() - 0.5) * 0.3, vary(lime, R, 0.08), vary([0.56, 0.6, 0.48], R, 0.08)); st.quarry++;
    });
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
