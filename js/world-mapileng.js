/* =========================================================================
   WORLD — Mã Pí Lèng, Vietnam (theme 'mapileng'): the road's own world (docs/dodelava-prog.md; O-28-11, O-28-18), split off the shared world of
   the short roads outside Europe (js/world-kratke.js, which keeps the other four) to grow its own: the karst plateau of Đồng Văn, the canyon
   of the Nho Quế far below (def.farDem on a 150 m grid, its valleys as deep as they are; the river and the reservoir: its wet nodes), the terraced
   maize fields between the limestone (the terraces: KR.mapileng.terr, LK.terr). What it uses of World comes from World.api, as js/world-kratke.js; Vršič's corridor and
   Los Caracoles' terrain helpers read the same forms (def.dem, def.lc); the walls between the legs of the hairpins as js/world-prelaz.js.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, TAU, VRC, VRT, atSf, box, caCar, caGH, caGround, caH, caSlope, caTileOn, clamp, cone, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl,
    gable, ico, lerp, ouCutMat, pkGroundMat, propFloorTable, rng, roadsideProps, rock, rpHash, sstep, valueNoise2, vary, vrDist, vrFar, vrGritTex, vrLC,
    vrLCf, vrNear, vrPrep, parkOn
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ================= THE SHORT ROADS OUTSIDE EUROPE =================
     One builder (buildMapileng) for the short roads of docs/nove-proge-1-0.md (Del 4), each with its own look (KR[theme]): the ground's colours
     (pal: krCol), the far land's (far), the plants (kinds: krTreeGeo, KS; mix: their share on each land cover), the stones and the rock (rocks;
     karst: the limestone showing through the grass), the road's lines (lines), the parapets' and the walls' colours (para), the boards' words
     (words, boards: krAtlas, krAtlas2), its houses (house) and its own signs and spectators (signs, fans). Only geographic names on the boards;
     the landmarks by the road (def.marks: a memorial, a shrine, a museum, a café) generic, no names or signs of their own. */
  const KR = {
    // Mã Pí Lèng (Vietnam): the grey limestone of the karst plateau showing through the grass in patches and outcrops everywhere, maize in
    // the pockets of soil between the rocks with low walls of loose stones round the fields, shrubs and a few trees, the hazy karst peaks
    // beyond; the narrow asphalt with a dashed white centre line, low concrete parapets on the drops (red and white blocks round the
    // hairpins); the memorial to the road's builders (a white obelisk on a stepped plinth, a small shrine beside it), a little museum and a
    // café by the road
    mapileng: {
      seed: 5311, dan: 'mapilengDan', dust: [0.56, 0.52, 0.45],
      // (round 2 of the look, by openly licensed photographs of the pass: a deep green under dense scrub, not a dry meadow; the bank: the raw cut behind the ditch)
      pal: { grass: [0.335, 0.387, 0.246], dry: [0.43, 0.45, 0.32], soil: [0.465, 0.385, 0.29], shrub: [0.215, 0.305, 0.195], tree: [0.175, 0.27, 0.165], bank: [0.53, 0.5, 0.42],
        field: [0.37, 0.44, 0.27], field2: [0.5, 0.49, 0.35], wall: [0.62, 0.62, 0.6], built: [0.6, 0.58, 0.54], bare: [0.6, 0.6, 0.58],
        rock: [0.64, 0.64, 0.62], rock2: [0.5, 0.51, 0.5], path: [0.56, 0.5, 0.4], verge: [0.5, 0.47, 0.41], karst: 0.5, scrub: 0.75 },
      sopi: { rob: 0.85, odmik: 1.1, siv: 0.62, zunaj: 2.8, strmo: 1.7, suha: 0.13, barve: [[0.42, 0.44, 0.27], [0.34, 0.44, 0.25], [0.39, 0.475, 0.25], [0.3, 0.4, 0.23]] },
      grmi: [[0.45, [0.93, 0.98, 0.98]], [0.72, [0.95, 1.03, 0.86]], [0.92, [0.74, 0.88, 0.94]], [1.01, [1.0, 0.95, 0.86]]],
    trave: { korak: 5, od: 1.0, sirina: 7, h: [0.5, 0.6, 1.5], max: [1.3, 2.2], barve: [[1.08, 0.98, 0.8], [0.86, 1.04, 0.7]] },   // (tall grass: metres between clumps, from and how far beyond the barrier, heights, the tallest on the valley's side and on the slope's, golden green low ones and bright green tall ones)
      vrstaG: ['grm', 0.78], scrub: { sp: 3, near: 62, share: 0.9, bare: 0.05, h: [0.6, 1.3] },   // (the dense low scrub by the road, over the mix below: a 3 m grid, its share in the closed patches and between them)
      far: (A, sl, q) => { const rk = Math.min(1, sstep(0.42, 0.85, sl) * 0.75), wood = sstep(1250, 1600, A) * 0.4;
        let c = [0.32 + q * 0.05, 0.42 + q * 0.04, 0.27 + q * 0.03]; c = [lerp(c[0], 0.21, wood), lerp(c[1], 0.31, wood), lerp(c[2], 0.2, wood)];
        return [lerp(c[0], 0.6 + q * 0.06, rk), lerp(c[1], 0.6 + q * 0.05, rk), lerp(c[2], 0.57 + q * 0.04, rk)]; },
      wet: [0.2, 0.4, 0.35],   // (the Nho Quế down in its canyon: jade green, as it is seen from the pass)
      // the terraces of maize on the slopes between the limestone (no paddies on the dry karst: level strips of earth held by dry-stone walls of
      // the grey limestone, ~1.6 m high; on the fields and on the grassy slopes by the road, not on the steep, the maize planted on their floors)
      terr: { dh: 1.6, smooth: true, d0: 7, reach: 95, slope: 0.95, steep: [1.05, 1.25], flat: 0.08, rob: [[0.3, 0.6, 528, 70, 50]], patch: 12, lip: 0.25, dikeW: 0.35, dikeFar: 24, flood: false, lcs: [[6, 1], [0, 0.75]], crop: 'maize', cropDens: 0.6,
        paddy: [[0.34, [0.45, 0.39, 0.31]], [0.25, [0.42, 0.45, 0.29]], [0.3, [0.35, 0.425, 0.255]], [0.11, [0.52, 0.485, 0.355]]], rows: [1.15, 1.7, 40],   // (round 10: muted, as the slopes; rows [m between the maize's rows along the contour, m of the grid they're sown on, within m of the road])
       
        wall: [0.6, 0.6, 0.57], dike: [0.52, 0.5, 0.42] },
      lines: { centre: [0.93, 0.93, 0.89], dash: [3, 5], edge: [1, 1, 0.98], rob: 0.9 },   // (round 14: the solid white edge lines, QCVN 41's line 3.1; rob: m from the asphalt's edge to their inner side, clear of its broken edge and the gravel over it)
      bankina: [[0.34, 0.415, 0.2], [0, 0, 0, 0.35, 0.8, 0.9, 0.75]],   // (round 14: the verge under grass and weeds, only the strip at the asphalt bare: the green, how much of it in the shoulder's seven columns)
      paraBk: [[464, 528, -1], [3044, 3076, -1], [762, 814, 1]],
      // the road on past its end at the blocks, drawn only (P26): [x, z, height over the road's end], the line of the QL.4C by OSM way 321471537, beside the leg above 3-6 m further out than in
      // nature (the track's verges are wider than the real ones); the heights by the DEM where the 10 % down reaches it. hw: half the asphalt [at the blocks, further on], sh, br: the shoulder, the verge
      naprej: { p: [[1978.3, 835.4, 0], [1981.3, 830.9, -0.2], [1985.5, 827.5, -0.5], [1989.2, 825.8, -0.85], [2003.3, 821, -2.2], [2012.5, 817.9, -3.2], [2022, 815, -4.2], [2031.5, 814.2, -5.1], [2040.5, 816.4, -6.1],
          [2047.5, 821.8, -7.1], [2052.3, 829.5, -8.1], [2058.9, 843.4, -9.7], [2066, 863.8, -12], [2077, 893, -15.1], [2088.6, 917.2, -17.1], [2102.6, 935.1, -17.6], [2118.2, 949.6, -18.3], [2152.3, 980.5, -19.7], [2178.5, 999.7, -22.2]],
        hw: [4.5, 3.7], sh: [[0, 0.034], [0, 0.026], [0.45, -0.02], [0.75, -0.05], [1.05, -0.09], [1.35, -0.13], [1.7, -0.18]], br: [[2.2, -0.26], [2.8, -0.34], [3.5, -0.4]] },
      para: { stone: [0.7, 0.7, 0.68], top: [0.86, 0.86, 0.84], hp: [0.8, 0.16, 0.13], back: [0.56, 0.56, 0.54], wall: [0.56, 0.56, 0.54], cope: [0.72, 0.72, 0.7] },
      rocks: { main: [[0.335, 0.34, 0.33], [0.375, 0.375, 0.358], [0.29, 0.295, 0.285], [0.415, 0.41, 0.39]], alt: [[0.3, 0.288, 0.262], [0.335, 0.32, 0.288]], karst: 1, zleb: 1 },
      // the karst's scrub, 1-3 m, and a single tree here and there (the crowns' heights by the canopy height map: under 2 m almost everywhere
      // by the road); sizes: over KS, for this look
      // (round 4: the thin mist hanging in the canyon under the road: sheets this far below the road, [m, the most it hides]; k: how much of it, dry and wet)
      mist: { sheets: [[13, 0.85], [36, 0.95]], white: 0.35, cell: 32, near: [45, 120], far: [240, 330], k: [0.65, 1.35] },
      rel: [0.045, 0.018], shade: { far: 42, a: [0.5, 0.34] },   // (rel: krRel; shade: the contact shade under the bushes nearer the road than far m, on NIZKA and on the higher tiers, where they cast a shadow too)
      // (round 5: the close detail in the shaders, krDet: list [tiles a metre, contrast, the outline's raggedness], skala [tiles a metre, contrast], trava [the greenness from, to, the grass's tint])
      det: { list: [0.45, 1.5, 0.62], skala: [0.34, 1.7], trava: [0.02, 0.24, [1.1, 1.16, 0.76]] },
      // (round 6: the slopes' cover in the ground's shader, krPob: grm [how dense the scrub, how much it changes from place to place], temno the scrub's tint, svetlo the open grass between, prst the bare red earth, police the old strips' edges;
      // zid: how much of the terraces' walls is overgrown, and its green; dalec: the contrast on the far canyon sides)
      stranska: [0.98, 0.95, 0.86], kanjon: [0.68, 0.75, 0.65, 0.2, 0.25, [0.12, 0.6], [1500, 250, 0.35, 0.16], [0.2, 0.7, 0.9], [640, 440, 1.3, 0.75, [1.13, 1.07, 0.86], [0.52, 0.62, 0.46], 2, 0.6, [0.785, 0.797, 0.624], 0.22, 0.29, 40]], pob: { apnenec: [0.88, 0.7, 0.43], kamen: [0.43, 0.43, 0.405], skladi: [2.9, 0.8, 0.32, [0.45, 0.45, 0.425]], grm: [0.5, 1.8], temno: [0.74, 0.8, 0.68], svetlo: [1.08, 1.04, 0.98], prst: [0.5, 0.4, 0.31], police: 0.3, zid: [0.42, 0.62], zel: [0.36, 0.405, 0.22], dalec: 0.75, trava: [0.85, [1.08, 1.14, 0.74], 40, 90, 0.62], skale: [0.94, 0.78], skala: [0.6, 0.6, 0.56], police13: [5.2, [0.17, 0.25, 0.115], [0.49, 0.5, 0.485]] },
      kinds: ['broad', 'shrub', 'tuft', 'maize'],
      tint: { shrub: [0.92, 0.87, 0.97], broad: [0.92, 0.88, 0.97], maize: [0.98, 0.92, 1.03] },   // (round 10: the plants' greens as muted as the slopes')
      sizes: { broad: { h: [4, 3.5], w: [0.85, 0, 0.6] }, shrub: { h: [1, 2], w: [0.45, 0.8, 0.9] }, tuft: { h: [0.4, 0.45], w: [0.95, 0.1, 0.2] } },
      mix: { 0: [0.3, [0.006, 0.784, 0.21, 0]], 1: [0.5, [0.03, 0.89, 0.08, 0]], 2: [0.46, [0.015, 0.845, 0.14, 0]], 3: [0.05, [0.12, 0.88, 0, 0]],
        4: [0.008, [0, 1, 0, 0]], 5: [0, [0, 1, 0, 0]], 6: [0.55, [0.004, 0.036, 0.06, 0.9]] },
      house: { cols: [[0.66, 0.56, 0.44], [0.72, 0.66, 0.56], [0.86, 0.85, 0.8]], roof: [0.34, 0.34, 0.36], flat: [0.56, 0.55, 0.52], gable: 0.85, tall: 0.15 },
      words: { start: 'XUẤT PHÁT', finish: 'VỀ ĐÍCH', fin: 'MÃ PÍ LÈNG', title: 'MÃ PÍ LÈNG', sub: 'ĐỒNG VĂN · QL4C', cp: ['#1f4f8f', '#f7d116'], finBg: '#1d4f9a', ban: ['#c8261c', '#f7d116'] },
      boards: [['ĐỒNG VĂN', '#1d4f9a'], ['MÈO VẠC', '#1d4f9a'], ['MÃ PÍ LÈNG', '#1d4f9a'], ['ĐIỂM NGẮM CẢNH', '#6b4a22'], ['ĐƯỜNG ĐÈO NGUY HIỂM', '#f2f0ea'], ['ĐI CHẬM', '#f2f0ea'], ['QL4C', '#1d4f9a'], ['LŨNG CÚ', '#1d4f9a']],
      // the signs (krAtlas2's boards by number): Đồng Văn and Lũng Cú behind the start for the cars coming down, the road's number after the
      // start, the dangerous pass road before the first hairpin, slow before the third, Mã Pí Lèng before the memorial, Mèo Vạc ahead past the
      // finish, the viewpoint's board before it
      signs: (c) => { c.signAt(c.sStart - 60, -1, 0); c.signAt(c.sStart - 110, -1, 7); c.signAt(c.sStart + 40, 1, 6);
        if (c.cv[0]) c.signAt(c.sStart + c.cv[0][0] - 110, 1, 4); if (c.cv[2]) c.signAt(c.sStart + c.cv[2][0] - 70, 1, 5);
        const q = c.names.find(n => n.n.startsWith('Spomenik')); if (q) c.signAt(c.sStart + q.d - 90, 1, 2);
        c.signAt(c.sFin + 110, -c.sdP, 1); for (const v of c.views) c.signAt(v.i * c.ds - 45, v.sd || 1, 3); },
      // a group of spectators by the memorial (the top of the climb)
      fans: (c) => { const q = c.names.find(n => n.n.startsWith('Spomenik')); if (q) c.run(c.sStart + q.d - 30, c.sStart + q.d + 10, -1, { rows: 1, dens: 0.35, clump: 0.9, label: 'KR memorial' }); },
    },
  };

  // the plants' kinds (krTreeGeo): h [base, + random] height (m), w [width over height, + m, + random m], c the instance's tint [r, + random,
  // g, + random, b], near: only within so many metres of the road (LOD.radius), tree: a tree (on NIZKA only the trees cast shadows), shade:
  // casts a shadow on the higher tiers
  const KS = {
    broad: { h: [7, 7], w: [0.95, 0, 0], c: [0.94, 0.12, 0.95, 0.1, 0.94], tree: true },
    pine: { h: [9, 8], w: [0.5, 0, 0], c: [0.95, 0.1, 0.97, 0.06, 0.95], tree: true },
    shrub: { h: [1.0, 1.2], w: [0, 1.0, 1.2], c: [0.92, 0.16, 0.95, 0.1, 0.9], shade: true },
    tuft: { h: [0.35, 0.35], w: [0, 0.6, 0.5], c: [0.92, 0.18, 0.95, 0.1, 0.9], near: 70 },
    maize: { h: [1.9, 0.6], w: [0.45, 0, 0.3], c: [0.94, 0.1, 0.96, 0.08, 0.92], near: 60, shade: true },
    acacia: { h: [3.4, 3.2], w: [1.35, 0, 0.8], c: [0.94, 0.12, 0.95, 0.1, 0.94], tree: true },
    rain: { h: [10, 10], w: [0.66, 0, 0.18], c: [0.9, 0.16, 0.94, 0.12, 0.9], tree: true },   // (the rainforest's trees)
    palm: { h: [8, 9], w: [0.5, 0, 0.25], c: [0.95, 0.1, 0.97, 0.06, 0.94], tree: true },   // (coconut palms)
    fern: { h: [2.4, 3.2], w: [0.95, 0, 0.6], c: [0.92, 0.14, 0.96, 0.08, 0.9], shade: true },   // (tree ferns)
    banana: { h: [2.6, 1.6], w: [0.95, 0, 0.5], c: [0.94, 0.12, 0.97, 0.08, 0.9], near: 110, shade: true },
    cypress: { h: [8, 9], w: [0.34, 0, 0.12], c: [0.94, 0.1, 0.96, 0.08, 0.95], tree: true },   // (the highlands' cypresses: tall narrow spires)
  };
  const SCOL = [0, 0, 0];
  let PA = null;   // the footpaths (def.paths, prepared at each build): { x, z: their points, H: a hash of their segments by PAC m cells }
  const PAC = 16;
  function pathD(x, z) {   // the distance to the nearest footpath within ~PAC m (or 1e9)
    if (!PA) return 1e9;
    const L = PA.H.get(Math.floor(x / PAC) * 65536 + Math.floor(z / PAC)); if (!L) return 1e9;
    let best = 1e9;
    for (let q = 0; q < L.length; q++) { const k = L[q], ax = PA.x[k], az = PA.z[k], ux = PA.x[k + 1] - ax, uz = PA.z[k + 1] - az, ll = ux * ux + uz * uz || 1;
      const t = clamp(((x - ax) * ux + (z - az) * uz) / ll, 0, 1), dx = x - ax - ux * t, dz = z - az - uz * t, d = dx * dx + dz * dz; if (d < best) best = d; }
    return Math.sqrt(best);
  }
  // NIZKA (the phone; docs/hitrost-nizka.md) on the road with a cover of its own (LK.pob: Mapileng alone): the same look with fewer reads of the pictures
  const krNiz = () => !!LK && !!LK.pob && LOD.tier === 0;
  function krBranja() {   // the pictures kept between builds: how many reads a slanted pixel takes of them, and of how many of their sizes
    const lo = krNiz(), f = lo ? THREE.LinearMipmapNearestFilter : THREE.LinearMipmapLinearFilter;
    for (const [t, n] of [[krDetTex(), 2], [krGrmTex(), 4]]) { const an = lo ? 1 : n; if (t.anisotropy !== an || t.minFilter !== f) { t.anisotropy = an; t.minFilter = f; t.needsUpdate = true; } }
  }
  let LK = null;   // the look of the road being built (KR[theme])
  function krBand(A, x, z) {   // the colour of the bed at altitude A (the look's strata: a colour of its own for each band, a little wavy; darker at its foot)
    const S = LK.pal.strata, P = API.VR, u = A / S.per + (P.c2(x * 0.5, z * 0.5) - 0.5) * S.wav, k = Math.floor(u), fr = u - k, n = S.cols.length;
    const ca = S.cols[Math.floor(rpHash(k, 17) * n)], cb = S.cols[Math.floor(rpHash(k + 1, 17) * n)], t = sstep(0.8, 1, fr), sh = 0.86 + 0.18 * sstep(0, 0.7, fr);
    BCOL[0] = lerp(ca[0], cb[0], t) * sh; BCOL[1] = lerp(ca[1], cb[1], t) * sh; BCOL[2] = lerp(ca[2], cb[2], t) * sh; return BCOL;
  }
  const BCOL = [0, 0, 0], krScrub = (x, z) => sstep(0.4, 0.6, API.VR.c4(x * 1.5 + 57, z * 1.5));   // (krScrub: where the scrub closes, 0-1, in patches: the ground's colour under it and the bushes themselves)
  function krFarSplit(F, E) {   // the far view (irFar: one mesh, drawn whole wherever the camera looks) in 8 meshes by the compass round the corridor, all on the
    // same vertices: the ones out of the picture aren't drawn. The nodes move with the camera, so each part's bounding sphere is measured again
    // after every move (from all its nodes, so exact: between two moves they stand still). The picture stays the same
    const m = F.mesh, g = m.geometry, I = g.index.array, P0 = F.P0, V = API.VR, cx = (V.bx0 + V.bx1) / 2, cz = (V.bz0 + V.bz1) / 2, NS = 8, L = Array.from({ length: NS + 1 }, () => []), nf = F.fill || I.length;   // (the cells krFarFill put back: a part of their own; among the rest they'd bring every part up to the camera, never out of the picture)
    for (let k = 0; k < I.length; k += 3) { const a = I[k] * 3; if (k < nf && krObrnjen(E, P0, a, I[k + 1] * 3, I[k + 2] * 3)) continue;   // (round 16: moved with the camera, each node stays on its line of sight, so a slope turned away stays so)
      L[k >= nf ? NS : Math.floor((Math.atan2(P0[a + 2] - cz, P0[a] - cx) / TAU + 1) * NS) % NS].push(I[k], I[k + 1], I[k + 2]); }
    const parts = [];
    for (const idx of L) { if (!idx.length) continue; let q = m;
      if (parts.length) { q = new THREE.Mesh(new THREE.BufferGeometry(), m.material); for (const n in g.attributes) q.geometry.setAttribute(n, g.attributes[n]);
        q.renderOrder = m.renderOrder; q.matrixAutoUpdate = false; q.name = m.name; q.onBeforeRender = m.onBeforeRender; m.add(q); }
      q.geometry.setIndex(idx); q.geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); q.frustumCulled = true; q.userData.v = Uint16Array.from(new Set(idx)); parts.push(q); }
    F.upd = (F2, cam) => { const x = F2.cx, y = F2.cy, z = F2.cz, f = F2.cf; API.irFarUpdate(F2, cam); if (x === F2.cx && y === F2.cy && z === F2.cz && f === F2.cf) return; if (cam && F2.near) F2.near(cam);
      const p = g.attributes.position.array;
      for (const q of parts) { const J = q.userData.v, b = q.geometry.boundingSphere; let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9;
        for (let k = 0; k < J.length; k++) { const v = J[k] * 3, a = p[v], c = p[v + 1], d = p[v + 2]; if (a < x0) x0 = a; if (a > x1) x1 = a; if (c < y0) y0 = c; if (c > y1) y1 = c; if (d < z0) z0 = d; if (d > z1) z1 = d; }
        b.center.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); const o = b.center; let r = 0;
        for (let k = 0; k < J.length; k++) { const v = J[k] * 3, a = p[v] - o.x, c = p[v + 1] - o.y, d = p[v + 2] - o.z, e = a * a + c * c + d * d; if (e > r) r = e; }
        b.radius = Math.sqrt(r) + 1; } };
  }
  function krFarFill(F) {   // the far view leaves out everything nearer than 470 m to the road, and the ground's own tiles end at the camera's far plane, well before
    // that: down in the canyon nothing was drawn between them (a flat pale patch). Its cells there put back in, their nodes as low as the lowest ground round
    // them (always under the ground's own tiles) and at their own place while the camera's far plane reaches them, not pushed out as the far mountains are
    const g = F.mesh.geometry, D = T.def.farDem, P0 = F.P0, c = D.cell, I = Array.from(g.index.array), had = new Set(I), cel = new Set(), J = []; F.fill = I.length; for (let k = 0; k < I.length; k += 6) cel.add(I[k]);
    for (let j = 0; j + 1 < D.nz; j++) for (let i = 0; i + 1 < D.nx; i++) { const a = j * D.nx + i, b = a + 1, d = a + D.nx, e = d + 1; if (cel.has(a)) continue; I.push(a, d, b, b, d, e); for (const v of [a, b, d, e]) if (!had.has(v)) { had.add(v); J.push(v); } }
    if (!J.length) return;
    for (const v of J) { let h = P0[v * 3 + 1]; for (let q = -6; q <= 6; q++) for (let r = -6; r <= 6; r++) h = Math.min(h, vrFar(P0[v * 3] + q * c / 6, P0[v * 3 + 2] + r * c / 6)); P0[v * 3 + 1] = h - 3; }
    if (LK.kanjon && g.attributes.color) { const C = g.attributes.color, K = LK.kanjon; for (let v = 0; v < C.count; v++) { const q = sstep(0.18, 0.32, F.rim[v]); if (!q) continue;
      C.setXYZ(v, C.getX(v) * lerp(1, K[0], q), C.getY(v) * lerp(1, K[1], q), C.getZ(v) * lerp(1, K[2], q)); F.rim[v] = Math.min(F.rim[v], K[3]); } C.needsUpdate = true; }   // (round 11: the canyon's side nearest the road was pale rock under the haze of the rim: a white patch below the edge)
    if (LK.kanjon) { const C = P0.length / 3, E = new Float32Array(C);   // (krRb: 1 where the ground's own tiles end, 0 from 900 m from the road on: krPob's 'dalec' takes the tiles' fog there)
      for (let v = 0; v < C; v++) if (F.rim[v] > 0) E[v] = sstep(800, 420, krRoadY(P0[v * 3], P0[v * 3 + 2])[1]);
      const A = g.attributes.color; if (A) { for (let v = 0; v < C; v++) { if (!E[v]) continue; const a = A.getX(v), b = A.getY(v), c = A.getZ(v), k = lerp(1, Math.min(1, 0.27 / Math.max(a, b, c)), E[v]), t = 0.5 * E[v] * (1 - k), m = b * k; A.setXYZ(v, lerp(a * k, m * 0.8, t), m, lerp(c * k, m * 0.66, t)); } A.needsUpdate = true; }   // (round 12: the bare rock down there no lighter than the green slopes by it: a pale fan under the edge at 2200 m)
      if (krNiz()) for (let v = 0; v < C; v++) E[v] *= 0.8;   // (and on NIZKA, without the mist's sheets over it, less of the fog)
      g.setAttribute('krRb', new THREE.BufferAttribute(E, 1)); }
    g.attributes.position.array.set(P0); g.setIndex(I); g.computeVertexNormals();
    F.near = (cam) => { const p = g.attributes.position.array, o = cam.position, R = cam.far - 70;
      for (const v of J) { const k = v * 3; if (Math.hypot(P0[k] - o.x, P0[k + 1] - o.y, P0[k + 2] - o.z) < R) { p[k] = P0[k]; p[k + 1] = P0[k + 1]; p[k + 2] = P0[k + 2]; } } };
  }
  function krRoadY(x, z) {   // [the road's height by here (the near stretches weigh the most: smooth from one leg to the next), the distance to it]
    let a = 0, b = 0, m = 1e18; for (let q = 0; q < T.N; q += 6) { const dx = x - T.px[q], dz = z - T.pz[q], d = dx * dx + dz * dz + 1, w = 1 / (d * d); a += w * T.hy[q]; b += w; if (d < m) m = d; }
    return [a / b, Math.sqrt(m)];
  }
  function krMist(root, out) {   // the mist in the canyon (round 4): one mesh of flat sheets under the road, none by the road itself nor where the slope comes up to it (no
    // hard edge on the ground), a soft drifting pattern over it. On NIZKA one sheet. Fixed in the world; it only drifts
    const M = LK.mist, V = API.VR, sh = LOD.tier === 0 ? M.sheets.slice(-1) : M.sheets, c = M.cell, pad = M.far[1], x0 = V.bx0 - pad, z0 = V.bz0 - pad, nx = Math.ceil((V.bx1 - V.bx0 + 2 * pad) / c), nz = Math.ceil((V.bz1 - V.bz0 + 2 * pad) / c), pos = [], col = [], uv = [], idx = [];
    const R = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * c, z = z0 + j * c, r = krRoadY(x, z); R.push(r[1] < pad ? [x, z, r[0], r[1], vrFar(x, z)] : null); }
    sh.forEach(([dy, am], s) => { const at = new Map(), al = (k) => { const r = R[k]; return r ? am * M.k[1] * sstep(3, 26, r[2] - dy - r[4]) * sstep(M.near[0], M.near[1], r[3]) * sstep(M.far[1], M.far[0], r[3]) : 0; };
      const node = (k) => { let v = at.get(k); if (v === undefined) { const r = R[k], x = x0 + (k % (nx + 1)) * c, z = z0 + Math.floor(k / (nx + 1)) * c; at.set(k, v = pos.length / 3); pos.push(x, (r ? r[2] : 0) - dy, z); col.push(1, 1, 1, al(k)); uv.push(x / 260 + s * 0.37, z / 260 + s * 0.61); } return v; };
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const k = j * (nx + 1) + i, q = [k, k + 1, k + nx + 1, k + nx + 2]; if (!q.every((v) => R[v]) || !q.some((v) => al(v) > 0.01)) continue;
        const [a, b, d, e] = q.map(node); idx.push(a, d, b, b, d, e); } });
    if (!idx.length) return;
    const N0 = 128, cv = document.createElement('canvas'); cv.width = cv.height = N0; const x2 = cv.getContext('2d'), im = x2.createImageData(N0, N0);   // (soft, tileable value noise in the alpha)
    const nse = (x, y, f, o) => { const i = Math.floor(x * f), j = Math.floor(y * f), u = x * f - i, v = y * f - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => rpHash((p % f) + o, (q % f) + o * 3); return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); };
    for (let j = 0; j < N0; j++) for (let i = 0; i < N0; i++) { const u = i / N0, v = j / N0, m = 0.52 * nse(u, v, 4, 11) + 0.3 * nse(u, v, 9, 23) + 0.18 * nse(u, v, 20, 37), k = (j * N0 + i) * 4; im.data[k] = im.data[k + 1] = im.data[k + 2] = 255; im.data[k + 3] = Math.round(255 * sstep(0.3, 0.72, m)); }
    x2.putImageData(im, 0, 0); const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; out.ownTex.push(tx);
    const mt = new THREE.MeshBasicMaterial({ map: tx, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }), g = new THREE.BufferGeometry(), wh = new THREE.Color(0.96, 0.97, 0.97);
    mt.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vMg;').replace('#include <project_vertex>', '#include <project_vertex>\nvMg = length( mvPosition.xyz );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vMg;').replace('#include <dithering_fragment>', '#include <dithering_fragment>\n#ifdef USE_FOG\ngl_FragColor.a *= 1.0 - smoothstep( fogFar * 0.4, fogFar - 45.0, vMg );\n#endif'); };   // (gone before the far view's hills cut it: no hard line)
    mt.customProgramCacheKey = () => 'krMist';
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere();
    const m = new THREE.Mesh(g, mt); m.name = 'meglica'; m.renderOrder = 3; m.matrixAutoUpdate = false; m.userData.rob = m.userData.lj = m.userData.noAO = true; root.add(m);
    m.onBeforeRender = (r, sc, cm) => { if (sc && sc.fog) mt.color.copy(sc.fog.color).lerp(wh, M.white * Math.min(1, sc.fog.color.g * 1.15)); };   // (the colour of the haze, a little whiter by day)
    const prev = out.dyn.ext; out.dyn.ext = (t, car, cam, race) => { if (prev) prev(t, car, cam, race); const q = car ? t : 0; tx.offset.set((q * 0.0045) % 1, (q * 0.0018) % 1); mt.opacity = lerp(M.k[0], M.k[1], race ? clamp(+race.rain || 0, 0, 1) : 0) / M.k[1]; };
    out.meglica = pos.length / 3;
  }
  function krRel(x, z) {   // the lie of the land in the ground's own colour (round 3): a hollow keeps the damp and less of the sky, darker; a brow lies dry and open,
    // lighter. From the grid's own heights, 10 m and 25 m round; nothing at run time
    const G = API.VR.G, i = Math.round((x - G.x0) / VRC), j = Math.round((z - G.z0) / VRC), h = caGH(i, j), m = (d) => (caGH(i - d, j) + caGH(i + d, j) + caGH(i, j - d) + caGH(i, j + d)) / 4 - h;
    return clamp(1 - m(2) * LK.rel[0] - m(5) * LK.rel[1], 0.84, 1.14);
  }
  function krCol(x, z, h, ny, dd) {   // ground colour (times the grey grit map), from the look's palette (LK.pal): the grass (lc 0) with patches of dry
    // grass and of bare soil, the shrubs (lc 2) and the trees (lc 1) darker, the fields (lc 6) in bands along the contours with their walls
    // between, the yards (lc 3) grey, the bare rock (lc 4); the limestone (pal.karst) showing through the grass in patches; on the steep faces
    // the rock's grey in bands, the grass hanging on in the ledges; the paths and the verge trodden
    const P = API.VR, C = LK.pal, A = h + P.D.base, f = P.n4(x, z), q = P.c2(x, z), m = P.c1(x, z), s5 = P.c5(x * 1.3, z * 1.3);
    let R = C.grass[0], G = C.grass[1], B = C.grass[2];
    const mix = (c, t) => { if (t > 0) { R = lerp(R, c[0], t); G = lerp(G, c[1], t); B = lerp(B, c[2], t); } };
    mix(C.dry, sstep(0.5, 0.82, m) * 0.5);
    mix(C.soil, sstep(0.66, 0.88, q) * 0.38);
    mix(C.shrub, Math.max(vrLCf(x, z, 2) * 0.7, C.scrub ? krScrub(x, z) * C.scrub : 0));
    const tr = vrLCf(x, z, 1); mix(C.tree, tr * 0.75);
    const fd = vrLCf(x, z, 6) * 0.85;
    if (fd > 0) { const fbd = C.fband, band = 0.5 + 0.5 * Math.sin(A / (fbd || 2.2) + P.c3(x, z) * 3), wall = sstep(0.82, 0.96, band) * 0.8 * (fbd ? sstep(330, 220, vrDist(x, z)) * sstep(0.68, 0.88, ny) : sstep(200, 90, vrDist(x, z)) * sstep(0.68, 0.86, ny));   // (fband: closer bands, gone where the grid's 5 m and 10 m can't draw them: far out, on the steep)
      const fr = lerp(C.field[0], C.field2[0], s5), fg = lerp(C.field[1], C.field2[1], s5), fb = lerp(C.field[2], C.field2[2], s5);
      R = lerp(R, lerp(fr, C.wall[0], wall), fd); G = lerp(G, lerp(fg, C.wall[1], wall), fd); B = lerp(B, lerp(fb, C.wall[2], wall), fd); }
    mix(C.built, vrLCf(x, z, 3) * 0.6);
    mix(C.bare, vrLCf(x, z, 4) * 0.8);
    if (C.karst) mix(C.rock, sstep(0.56, 0.8, P.c2(x * 2.6 + 311, z * 2.6)) * C.karst * (1 - fd) * (1 - tr * 0.6));
    if (C.patch) mix(C.patch, sstep(0.5, 0.78, P.c4(x * 1.8 + 77, z * 1.8)) * C.patchK * (1 - fd));   // (the limestone showing through the grass, in patches of ~10-25 m)
    const nz = C.noise || 0.08; R += (f - 0.5) * nz; G += (f - 0.5) * nz; B += (f - 0.5) * (C.noise ? nz * 0.62 : 0.05);
    const st = sstep(0.7, 0.42, ny) * (1 - 0.6 * fd);
    if (C.strata) {   // the canyon's beds: on the steep faces and (less) on the bare slopes, bands of the strata's colours by height (each band a colour of
      // its own, a little wavy), darker at their feet
      const S = C.strata, sb = Math.max(st, sstep(S.ny[0], S.ny[1], ny) * (S.all + (1 - S.all) * vrLCf(x, z, 4)) * (1 - fd));
      if (sb > 0) { const c = krBand(A, x, z); R = lerp(R, c[0], sb); G = lerp(G, c[1], sb); B = lerp(B, c[2], sb); }
    } else if (st > 0) { const band = 0.5 + 0.5 * Math.sin(A / 5.5 + P.c2(x * 0.4, z * 0.4) * 6), alt = sstep(0.6, 0.9, band) * sstep(0.4, 0.7, P.c3(x, z)), k = 0.88 + 0.14 * band;
      const ledge = sstep(0.5, 0.75, s5) * 0.4 * sstep(0.3, 0.5, ny);
      const rr = lerp(lerp(C.rock[0], C.rock2[0], alt) * k, R, ledge), rg = lerp(lerp(C.rock[1], C.rock2[1], alt) * k, G, ledge), rb = lerp(lerp(C.rock[2], C.rock2[2], alt) * k, B, ledge);
      R = lerp(R, rr, st); G = lerp(G, rg, st); B = lerp(B, rb, st); }
    if (C.scrub && st > 0) mix(C.shrub, st * sstep(0.12, 0.3, ny) * sstep(0.42, 0.6, P.c4(x * 2.1 + 131, z * 2.1 + h * 0.8)) * 0.62);   // (the scrub holds on the steep too, in ragged patches between the rock)
    const pd = pathD(x, z); if (pd < 1.3) mix(C.path, sstep(1.3, 0.4, pd) * 0.7);
    if (C.bank && dd < 15) { const n = vrNear(x, z), up = n.i >= 0 ? h - n.h : 0; if (up > 0.25) mix(C.bank, sstep(0.25, 0.8, up) * sstep(2.8, 1.3, up + (s5 - 0.5) * 2.4) * sstep(0.985, 0.93, ny) * 0.85); }   // (the cut above the ditch: raw earth and broken limestone, ragged at its top)
    if (dd < 1.8) mix(C.verge, sstep(1.8, 0.2, dd) * 0.45);
    const rl = LK.rel ? krRel(x, z) : 1; SCOL[0] = R * rl; SCOL[1] = G * rl; SCOL[2] = B * rl; return SCOL;
  }
  let kSG = null, kSH = null;
  function krSH(i, j) {   // the ground's height smoothed over the 5 x 5 vertices round (i, j) (round 7), each once a world: its own 5 m unevenness drew dark stripes down the steep slopes
    const G = API.VR.G; if (kSG !== G) { kSG = G; kSH = new Float32Array(G.nx * G.nz).fill(NaN); }
    i = clamp(i, 0, G.nx - 1); j = clamp(j, 0, G.nz - 1); const k = j * G.nx + i, W = [1, 4, 6, 4, 1]; if (kSH[k] === kSH[k]) return kSH[k];
    let a = 0; for (let v = -2; v <= 2; v++) for (let u = -2; u <= 2; u++) a += caGH(i + u, j + v) * W[u + 2] * W[v + 2]; return (kSH[k] = a / 256);
  }
  function krNor(i, j, st) {   // the light's normal at the ground's vertex, from the smoothed heights (the ground itself as it is)
    const nx = -(krSH(i + st, j) - krSH(i - st, j)) / (2 * VRC * st), nz = -(krSH(i, j + st) - krSH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); return [nx / l, 1 / l, nz / l];
  }
  function krNorMix(geo, f) {   // a mesh's facets that lie on the ground lit as the ground under them (round 7), by the share f(q, x, z) at each vertex (0: the facet as it is); same place, same light: no cut edge between them
    const G = API.VR.G, P = geo.attributes.position, N = geo.attributes.normal;
    for (let q = 0; q < P.count; q++) { const x = P.getX(q), z = P.getZ(q), t = f(q, x, z); if (t <= 0) continue;
      const gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j; let a = 0, b = 0, c = 0;
      const ad = (n, w) => { a += n[0] * w; b += n[1] * w; c += n[2] * w; };
      if (u + v <= 1) { ad(krNor(i, j, 1), 1 - u - v); ad(krNor(i + 1, j, 1), u); ad(krNor(i, j + 1, 1), v); } else { ad(krNor(i + 1, j + 1, 1), u + v - 1); ad(krNor(i, j + 1, 1), 1 - u); ad(krNor(i + 1, j, 1), 1 - v); }
      a = lerp(N.getX(q), a, t); b = lerp(N.getY(q), b, t); c = lerp(N.getZ(q), c, t); const l = Math.hypot(a, b, c) || 1; N.setXYZ(q, a / l, b / l, c / l); }
  }
  function krGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (as caGCol, coloured by krCol)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = caGH(ii, jj);
      const c = krCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, krNor(ii, jj, 1)[1], G.dd[jj * G.nx + ii]);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  const KR_GR = 150, KR_PL = 200, KR_CE = 400;   // m: the ground's 100 m tiles joined 2 x 2; the road's 120 m strips joined by cells of 400 m (300 before: at night 307 draw calls at 2210 m), its lines of 800 m
  /* round 16: fewer draw calls (at most ~300 with 22 cars): still meshes of one material joined, their triangles as they are. kl(mesh, its middle)
     names the group a mesh goes to (none: it stays); one a member lacks an attribute of gets zeros there, as WebGL gives it. Under World's own numbers */
  function krZdruzi(grp, kl) {
    const M = new Map(); for (const m of grp.children) { if (!m.isMesh || m.isInstancedMesh) continue; const k = kl(m, (m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere)).center); if (k) M.has(k) ? M.get(k).push(m) : M.set(k, [m]); }
    API.ownRnd(() => { for (const L of M.values()) { if (L.length < 2) continue;
      const G = L.map(m => m.geometry), n = G.reduce((a, g) => a + g.attributes.position.count, 0), out = new THREE.BufferGeometry(), sizes = {}; for (const g of G) for (const a in g.attributes) sizes[a] = g.attributes[a].itemSize;
      for (const a in sizes) { const q = sizes[a], A = new Float32Array(n * q); let o = 0; for (const g of G) { if (g.attributes[a]) A.set(g.attributes[a].array, o); o += g.attributes.position.count * q; } out.setAttribute(a, new THREE.BufferAttribute(A, q)); }
      if (G.some(g => g.index)) { const I = []; let o = 0; for (const g of G) { const c = g.attributes.position.count; if (g.index) for (const v of g.index.array) I.push(v + o); else for (let v = 0; v < c; v++) I.push(v + o); o += c; } out.setIndex(I); }
      out.computeBoundingSphere(); L[0].geometry = out; for (let k = 1; k < L.length; k++) grp.remove(L[k]); for (const g of G) g.dispose(); } });
  }
  /* round 16: the triangles of a still, one-sided mesh that face away from the whole road are left out (they were only counted, never drawn): the
     terraces' walls below it, the far slopes beyond the ridges. krOci: a point of the road every ~20 m; krObrnjen: a, b, c (the first places of a
     triangle's corners in P) turned away from all of them, 14 m round each and 9 m above it (the chase camera is nearer) */
  function krOci(T) { const st = Math.max(1, Math.round(20 / T.ds)), E = []; for (let q = 0; q < T.N; q += st) E.push(T.px[q], T.hy[q], T.pz[q]); return E; }
  function krObrnjen(E, P, a, b, c) {
    const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    const m = 14 * Math.hypot(x, z) + 9 * Math.abs(y) - x * P[a] - y * P[a + 1] - z * P[a + 2];
    for (let q = 0; q < E.length; q += 3) if (x * E[q] + y * E[q + 1] + z * E[q + 2] + m > 0) return false;
    return true;
  }
  function krHrbet(geo, E) {   // (how many it left out)
    const P = geo.attributes.position.array, I = geo.index ? geo.index.array : null, n = I ? I.length : P.length / 3, J = [];
    for (let k = 0; k < n; k += 3) { const a = I ? I[k] : k, b = I ? I[k + 1] : k + 1, c = I ? I[k + 2] : k + 2; if (!krObrnjen(E, P, a * 3, b * 3, c * 3)) J.push(a, b, c); }
    if (J.length === n) return 0;
    if (I) { geo.setIndex(J); return (n - J.length) / 3; }
    for (const k in geo.attributes) { const A = geo.attributes[k], w = A.itemSize, O = new A.array.constructor(J.length * w); for (let v = 0; v < J.length; v++) for (let u = 0; u < w; u++) O[v * w + u] = A.array[J[v] * w + u]; geo.setAttribute(k, new THREE.BufferAttribute(O, w, A.normalized)); }
    geo.boundingSphere = null; if (J.length) geo.computeBoundingSphere(); return (n - J.length) / 3;
  }
  function krTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by krCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = caGH(i, j);
      const [nx, ny, nz] = krNor(i, j, st);
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = krCol(x, z, h, ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny);
    }
    if (st === 1) {   // (no cracks against a coarse neighbour: as vrTileGeo)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? caTileOn(a, b) : 0);
      const fix = (k0, dk) => { for (let q = 1; q < m; q += 2) { const a = k0 + (q - 1) * dk, b = k0 + (q + 1) * dk; pos[(k0 + q * dk) * 3 + 1] = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2; } };
      if (nb(ti, tj - 1) === 2) fix(0, 1); if (nb(ti, tj + 1) === 2) fix(m * n, 1); if (nb(ti - 1, tj) === 2) fix(0, n); if (nb(ti + 1, tj) === 2) fix(m, n);
    }
    const idx = new Uint16Array(m * m * 6); k = 0;
    for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const p = b * n + a, q = p + 1, c = p + n, d = c + 1; idx[k++] = p; idx[k++] = c; idx[k++] = q; idx[k++] = q; idx[k++] = c; idx[k++] = d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('steep', new THREE.BufferAttribute(stp, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); return g;
  }
  let kATex = null, kAKey = '', kA2Tex = null, kA2Key = '';   // (the board atlases, made once and reused while the same road is built again)
  function krAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): the start, the finish, CP1-CP4 with the altitude, the board at the finish, the race's banner
    const W = LK.words, key = LK.seed + '|' + cps.join('|') + '|' + finA; if (kATex && kAKey === key) return kATex;
    if (kATex) kATex.dispose(); kAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt(W.start, 512, 68, 96, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(232, 142, 560, 100); txt(W.finish, 512, 196, 88, '#111', 530);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = W.cp[0]; x.fillRect(0, y, 1024, 128); x.fillStyle = W.cp[1]; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, W.cp[1], 520); });
    x.fillStyle = W.finBg; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#eef0e6'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt(W.fin, 512, 812, 58, '#f2f4ea', 900); txt(finA, 512, 862, 46, '#f2f4ea', 900);
    x.fillStyle = W.ban[0]; x.fillRect(0, 896, 1024, 128); x.fillStyle = W.ban[1]; x.fillRect(0, 956, 1024, 8);
    txt(W.title, 512, 930, 52, '#fff', 980); txt(W.sub, 512, 994, 44, W.ban[1], 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (kATex = t);
  }
  function krAtlas2() {   // the small signs: cells 30-31 the chevrons (white on red, pointing the way the road turns), cells 28-29 the viewpoint's board (a
    // picture of the hills and the valley, no words); rows 4-7, the place boards (LK.boards, two a row, 512 x 128)
    if (kA2Tex && kA2Key === LK.seed) return kA2Tex;
    if (kA2Tex) kA2Tex.dispose(); kA2Key = LK.seed;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    for (const [k, dir] of [[30, 1], [31, -1]]) {
      const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128; x.fillStyle = '#c8261c'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#f6f5f0';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); }
    }
    for (const k of [30, 31]) { x.strokeStyle = '#f6f5f0'; x.lineWidth = 7; x.strokeRect((k % 8) * 128 + 5, 384 + 5, 118, 118); }   // (the chevrons' white border)
    { x.fillStyle = '#8d9092'; x.fillRect(0, 384, 128, 128); x.fillStyle = '#75787a'; for (const y of [30, 90]) x.fillRect(0, 384 + y, 128, 9); x.fillStyle = 'rgba(96,70,46,0.25)'; for (let q = 0; q < 9; q++) x.fillRect((q * 47) % 120, 384 + (q * 31) % 90, 3, 26); }   // cell 24: the signs' backs, grey metal with two ribs and a little rust
    { const x0 = 512, y0 = 384, W = 256, H = 128;   // the viewpoint's board: the sky, the hills in green, the valley, the road's line in red
      x.fillStyle = '#6b4a22'; x.fillRect(x0, y0, W, H); x.fillStyle = '#dfe9ee'; x.fillRect(x0 + 8, y0 + 8, W - 16, H - 16);
      for (const [cx, hw, hh, col] of [[60, 70, 62, '#7d9a5a'], [150, 80, 78, '#5f7f46'], [222, 52, 50, '#6f8d50']]) { x.fillStyle = col; x.beginPath(); x.moveTo(x0 + cx - hw, y0 + 112); x.lineTo(x0 + cx, y0 + 112 - hh); x.lineTo(x0 + cx + hw, y0 + 112); x.closePath(); x.fill(); }
      x.fillStyle = '#8a7a5a'; x.fillRect(x0 + 8, y0 + 108, W - 16, 12);
      x.strokeStyle = '#c8261c'; x.lineWidth = 4; x.beginPath(); x.moveTo(x0 + 30, y0 + 104); x.lineTo(x0 + 70, y0 + 80); x.lineTo(x0 + 110, y0 + 92); x.lineTo(x0 + 150, y0 + 64); x.lineTo(x0 + 186, y0 + 76); x.lineTo(x0 + 230, y0 + 52); x.stroke();
      x.fillStyle = '#f7d116'; x.beginPath(); x.arc(x0 + 186, y0 + 76, 6, 0, TAU); x.fill(); }
    LK.boards.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128, warn = bg === '#f2f0ea', L = n.split('\n');
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = warn ? '#c8261c' : '#f2f2ee'; x.lineWidth = warn ? 12 : 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112);
      if (L.length > 1) { txt(L[0], x0 + 256, y0 + 46, 44, warn ? '#16181c' : '#f2f2ee', 460); txt(L[1], x0 + 256, y0 + 92, 36, warn ? '#16181c' : '#f2f2ee', 460); }   // (two lines: the local script over the Latin)
      else txt(n, x0 + 256, y0 + 66, 52, warn ? '#16181c' : '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (kA2Tex = t);
  }
  let kRobTex = null;
  function krRobTex() {   // the shoulder's crushed limestone: pale, nearly neutral (the vertex colours give the earth, the trodden places and the grass), pebbles with a lit and a
    // shaded side, coarser ones here and there, short dry blades; it repeats every 4 m, made once and kept, as the boards' atlases
    if (kRobTex) return kRobTex;
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(2712);
    x.fillStyle = '#cfccc4'; x.fillRect(0, 0, S, S);
    const wrap = (px, py, q, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (px + dx > -q && px + dx < S + q && py + dy > -q && py + dy < S + q) f(px + dx, py + dy); };
    for (let q = 0; q < 5200; q++) { const px = r() * S, py = r() * S, a = r() < 0.06 ? 3 + r() * 3.4 : 0.9 + r() * 1.7, k = 150 + Math.floor(r() * 90), t = r() * 3;
      wrap(px, py, 8, (u, v) => { x.fillStyle = 'rgba(58,54,46,0.5)'; x.beginPath(); x.ellipse(u + a * 0.35, v + a * 0.45, a, a * 0.8, t, 0, TAU); x.fill(); x.fillStyle = 'rgb(' + k + ',' + (k - 3) + ',' + (k - 10) + ')'; x.beginPath(); x.ellipse(u, v, a, a * 0.75, t, 0, TAU); x.fill(); }); }
    x.lineWidth = 1; for (let q = 0; q < 700; q++) { const px = r() * S, py = r() * S, t = r() * TAU, l = 4 + r() * 7; x.strokeStyle = r() < 0.5 ? 'rgba(84,88,52,0.45)' : 'rgba(226,218,176,0.5)'; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(t) * l, py + Math.sin(t) * l); x.stroke(); }
    // no part of the tile darker than the rest: what is uneven over half a metre or more repeats every 4 m and lies across the shoulder as rows of dark waves
    const B = 32, n = S / B, im = x.getImageData(0, 0, S, S), d = im.data, M = new Float32Array(n * n); let mm = 0;
    for (let k = 0; k < S * S; k++) M[Math.floor((k / S | 0) / B) * n + Math.floor((k % S) / B)] += d[k * 4 + 1] / (B * B);
    for (const v of M) mm += v / (n * n);
    for (let k = 0; k < S * S; k++) { const u = (k % S + 0.5) / B - 0.5 + n, v = ((k / S | 0) + 0.5) / B - 0.5 + n, a = Math.floor(u), b = Math.floor(v), at = (e, f) => M[(f % n) * n + e % n];
      const q = mm / lerp(lerp(at(a, b), at(a + 1, b), u - a), lerp(at(a, b + 1), at(a + 1, b + 1), u - a), v - b); for (let h = 0; h < 3; h++) d[k * 4 + h] *= q; }
    x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (kRobTex = t);
  }
  let kPTex = null, kCTex = null, kDTex = null, kGTex = null, kZTex = null;
  function krDetTex() {   // the close detail (round 5), one tile, a grey pattern in each channel round the same middle, so from afar (the small mips) nothing changes: r the leaves of
    // a bush (lit ones over dark gaps), g the weathered limestone (pits, runnels, cracks), b the grass (clumps of blades); made once and kept
    if (kDTex) return kDTex;
    const S = 256, r = rng(2715), ch = [0, 1, 2].map((k) => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.fillStyle = ['#2c2c2c', '#909090', '#4a4a4a'][k]; x.fillRect(0, 0, S, S); return x; });
    const wrap = (x, px, py, q, f) => { for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) if (px + dx > -q && px + dx < S + q && py + dy > -q && py + dy < S + q) { x.save(); x.translate(px + dx, py + dy); f(x); x.restore(); } };
    const el = (x, a, b, t, k, al) => wrap(x, r() * S, r() * S, a + 2, (y) => { y.rotate(t); y.fillStyle = 'rgba(' + k + ',' + k + ',' + k + ',' + al + ')'; y.beginPath(); y.ellipse(0, 0, a, b, 0, 0, TAU); y.fill(); });
    for (let q = 0; q < 900; q++) { const u = q / 900; el(ch[0], 6 + r() * 6, 3 + r() * 3, r() * TAU, Math.floor(60 + u * 120 + r() * 60), 0.85); }
    for (let q = 0; q < 60; q++) el(ch[1], 14 + r() * 30, 8 + r() * 16, r() * TAU, r() < 0.5 ? 60 : 225, 0.12);
    for (let q = 0; q < 420; q++) { const a = 1 + r() * 3; el(ch[1], a, a * 0.8, 0, r() < 0.7 ? 56 : 235, 0.35); }
    for (let q = 0; q < 46; q++) { const L = 20 + r() * 60, w = 1 + r() * 2.4, d = r() < 0.75 ? 50 : 235; wrap(ch[1], r() * S, r() * S, L + 4, (y) => { y.strokeStyle = 'rgba(' + d + ',' + d + ',' + d + ',0.3)'; y.lineWidth = w; y.beginPath(); y.moveTo(0, 0); y.quadraticCurveTo(L * 0.12, L * 0.5, -L * 0.05, L); y.stroke(); }); }
    for (let q = 0; q < 26; q++) el(ch[2], 16 + r() * 26, 12 + r() * 18, r() * TAU, r() < 0.5 ? 225 : 15, 0.5);
    for (let q = 0; q < 2600; q++) { const L = 5 + r() * 9, t = r() * TAU, k = Math.floor(40 + r() * 200); wrap(ch[2], r() * S, r() * S, 16, (y) => { y.strokeStyle = 'rgba(' + k + ',' + k + ',' + k + ',0.6)'; y.lineWidth = 1.3; y.beginPath(); y.moveTo(0, 0); y.lineTo(Math.cos(t) * L, Math.sin(t) * L); y.stroke(); }); }
    const D = ch.map((x) => x.getImageData(0, 0, S, S)), o = D[0], m = D.map((d) => { let a = 0; for (let i = 0; i < d.data.length; i += 4) a += d.data[i]; return a / (S * S); });
    for (let i = 0; i < o.data.length; i += 4) { const v = D.map((d, k) => d.data[i] - m[k] + 128); o.data[i] = v[0]; o.data[i + 1] = v[1]; o.data[i + 2] = v[2]; }
    ch[0].putImageData(o, 0, 0); const t = new THREE.CanvasTexture(ch[0].canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 2; return (kDTex = t);
  }
  // (round 17: grass from above, 4 m: some six hundred clumps of short blades that fan out from their middle, dark at the foot and light at the tips, green, olive, straw
  //  and brown, over dark litter. Every channel's mean is 0.5, so the tile only shades the verge's own colour; the blotches are evened out as on the shoulder's gravel)
  let kTrTex = null;
  const krTravTex = () => {
    if (kTrTex) return kTrTex;
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1701), B = 32, n = S / B;
    x.fillStyle = 'rgb(74,80,44)'; x.fillRect(0, 0, S, S);
    const risi = (L, col, w) => { x.strokeStyle = col; x.lineWidth = w; x.beginPath(); for (const q of L) for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) { const a = q[0] + dx, b = q[1] + dy, e = q[2] + dx, f = q[3] + dy; if (Math.max(a, e) > -2 && Math.min(a, e) < S + 2 && Math.max(b, f) > -2 && Math.min(b, f) < S + 2) { x.moveTo(a, b); x.lineTo(e, f); } } x.stroke(); };
    for (const col of ['rgb(104,104,58)', 'rgb(56,60,34)', 'rgb(92,98,50)', 'rgb(84,76,48)']) { const L = []; for (let k = 0; k < 1500; k++) { const a = r() * TAU, l = 5 + r() * 11, px = r() * S, py = r() * S; L.push([px, py, px + Math.cos(a) * l, py + Math.sin(a) * l]); } risi(L, col, 1.1); }
    const BA = [[76, 88, 42], [84, 98, 44], [68, 82, 42], [94, 102, 50], [104, 100, 56], [92, 82, 50]], TE = [0.3, 0.56, 0.74, 0.88, 0.96, 1];   // (the clumps' colours and their shares)
    for (let pl = 0; pl < 6; pl++) { const F = BA.map(() => []), V = BA.map(() => []), W = BA.map(() => []);
      for (let k = 0; k < 105; k++) { const cx = r() * S, cy = r() * S, u = r(), b = TE.findIndex((v) => u <= v), m = 34 + Math.floor(r() * 26), R0 = 9 + r() * 15, na = r() * TAU, nx = Math.cos(na) * R0 * 0.45, ny = Math.sin(na) * R0 * 0.45;
        for (let e = 0; e < m; e++) { const a = r() * TAU, l = R0 * (0.3 + 0.8 * r()), h = 0.45 * l, q0 = r() * R0 * 0.35, mx = cx + Math.cos(a) * (q0 + h), my = cy + Math.sin(a) * (q0 + h), g = 0.4 + 0.9 * r();
          F[b].push([cx + Math.cos(a) * q0, cy + Math.sin(a) * q0, mx, my]); (r() < 0.3 ? W : V)[b].push([mx, my, mx + Math.cos(a) * (l - h) * 0.8 + nx * g, my + Math.sin(a) * (l - h) * 0.8 + ny * g]); } }
      const q = 0.84 + 0.06 * pl, rgb = (b, f) => 'rgb(' + b.map((v) => Math.round(Math.min(255, v * f * q))).join(',') + ')';
      BA.forEach((b, k) => risi(F[k], rgb(b, 0.8), 1.5)); BA.forEach((b, k) => { risi(V[k], rgb(b, 1.14), 1.1); risi(W[k], rgb(b, 1.4), 0.9); }); }
    const im = x.getImageData(0, 0, S, S), d = im.data, M = new Float32Array(n * n), sr = [0, 0, 0]; let mm = 0;
    for (let k = 0; k < S * S; k++) M[Math.floor((k / S | 0) / B) * n + Math.floor((k % S) / B)] += d[k * 4 + 1] / (B * B);
    for (const v of M) mm += v / (n * n);
    const E = new Float32Array(S * S);
    for (let k = 0; k < S * S; k++) { const u = (k % S + 0.5) / B - 0.5 + n, v = ((k / S | 0) + 0.5) / B - 0.5 + n, a = Math.floor(u), b = Math.floor(v), at = (e, f) => M[(f % n) * n + e % n];
      E[k] = mm / lerp(lerp(at(a, b), at(a + 1, b), u - a), lerp(at(a, b + 1), at(a + 1, b + 1), u - a), v - b); for (let h = 0; h < 3; h++) sr[h] += d[k * 4 + h] * E[k] / (S * S); }
    for (let k = 0; k < S * S; k++) for (let h = 0; h < 3; h++) d[k * 4 + h] = d[k * 4 + h] * E[k] * 127.5 / sr[h];
    x.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (kTrTex = t);
  };
  /* the close detail in a material of the track's own (on top of what its shader has already), by the look's det:
     'list' the leaves on the round bushes and trees, their outline ragged; 'skala' the limestone's surface, on what is grey (the colour's own
     greyness: not on the painted things); 'trava' the shoulder: the grass stands in clumps with gravel between them where the vertices only fade from the one to the other */
  function krDet(m, kind, D, U, sled, rim) {   // (sled: the ribbon of js/world-sled.js, where it's the terrain's look, vSled, without the gravel; rim: a mesh with krRg, how much of the slope's scrub it takes on)
    const nz = krNiz(), rob = kind === 'trava' && (sled || rim) && !nz && LK.pob, prev = m.onBeforeCompile, key = m.customProgramCacheKey(), own = m.map ? '' : 'varying vec3 vKrP;\nvarying vec3 vKrN;\nvarying float vKrF;\n', num = (v) => v.toFixed(3);
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.uniforms.krDt = { value: krDetTex() }; if (kind === 'trava') { sh.uniforms.krTr = { value: krTravTex() }; if (!nz) sh.uniforms.krGt = { value: krGrmTex() }; } if (kind === 'skala' && !nz) sh.uniforms.krAp = { value: krApTex() }; if (U) sh.uniforms.krLc = U.krLc;
      if (own) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + own).replace('#include <project_vertex>', '#include <project_vertex>\n' +
        '{ vec4 krQ = vec4( transformed, 1.0 );\nvec3 krM = objectNormal;\n#ifdef USE_INSTANCING\nkrQ = instanceMatrix * krQ; krM = mat3( instanceMatrix ) * krM;\n#endif\nvKrP = ( modelMatrix * krQ ).xyz;\n' +
        'vKrN = normalize( mat3( modelMatrix ) * krM ); vKrF = abs( dot( normalize( transformedNormal ), normalize( mvPosition.xyz ) ) ); }');
      if (rob) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float krRg;\nvarying float vKrRg;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKrRg = krRg;');
      const side = 'vec2 krU = abs( vKrN.y ) > 0.7 ? vKrP.xz : vec2( abs( vKrN.x ) > abs( vKrN.z ) ? vKrP.z : vKrP.x, vKrP.y );\n';
      const G = kind === 'list' ? side + 'float krT = texture2D( krDt, krU * ' + num(D.list[0]) + ' ).r;\n' +
          'if ( krT < ' + num(D.list[2]) + ' * smoothstep( 0.62, 0.05, vKrF ) ) discard;\ndiffuseColor.rgb *= 1.0 + ( krT - 0.5 ) * ' + num(D.list[1]) + ';\ndiffuseColor.r *= 1.0 + ( krT - 0.5 ) * 0.35;' + (U ? '\nfloat krQl = diffuseColor.g;\ndiffuseColor.rgb *= mix( vec3( 1.0 ), mix( 1.14, 0.76, smoothstep( 0.1, 0.42, krQl ) ) * vec3( 1.02, 0.93, 0.92 ), 1.0 - krLc.x );' : '')
        : kind === 'skala' ? 'float krH = max( max( vColor.r, vColor.g ), vColor.b ) - min( min( vColor.r, vColor.g ), vColor.b );\n' +
          side + 'float krT = texture2D( krDt, krU * ' + num(D.skala[0]) + ' ).g * 0.65 + texture2D( krDt, krU * ' + num(D.skala[0] * 0.31) + ' ).g * 0.35;\n' + (krNiz() ? 'diffuseColor.rgb *= 1.0 + ( krT - 0.5 ) * ' + num(D.skala[1]) + ' * smoothstep( 0.13, 0.06, krH );'
          // (round 17: the rain's dark runs down the steep faces of the rocks; round 19: cracked limestone instead of the wood-like grain, moss in its joints; concrete and plaster, which are paler, keep the smooth look)
          : 'vec4 krAy = texture2D( krAp, krU / 6.0 );\nfloat krAz = texture2D( krAp, krU / vec2( 19.0, 23.0 ) + 0.3 ).r, krAx = 1.0 - smoothstep( 0.06, 0.13, krH ), krAw = krAx * ( 1.0 - smoothstep( 0.5, 0.62, vColor.g ) );\n' +
            'diffuseColor.rgb *= mix( 1.0 + ( krT - 0.5 ) * ' + num(D.skala[1]) + ' * krAx, ( 0.3 + 1.4 * krAy.r ) * ( 0.6 + 0.8 * krAz ), krAw );\ndiffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.2, 0.25, 0.11 ), krAy.g * 0.6 * krAw );')
        : 'float krGz = ( vColor.g - max( vColor.r, vColor.b ) ) / max( vColor.g, 0.01 ), krG = smoothstep( ' + num(D.trava[0]) + ', ' + num(D.trava[1]) + ', krGz );\n' +
          (sled ? 'krG = mix( krG, smoothstep( -0.03, 0.05, krGz ), vSled );\n' : '') + (rob ? 'krG = mix( krG, smoothstep( -0.03, 0.05, krGz ), smoothstep( 0.5, 1.0, vKrRg ) );\n' : '') +   // (round 17: behind the parapet the ribbon lies as the terrain, in its trodden colour: grass there too, it was a pale blue strip between two greens)
          'if ( krG > 0.0 ) { vec2 krU = vUv * ' + num(m.map === kRobTex ? 1 : 2.5) + ';\n' +
          'float krVl = texture2D( krDt, vUv * ' + num(m.map === kRobTex ? 0.043 : 0.1075) + ', 1.0 ).b * 0.6 + texture2D( krDt, vUv * ' + num(m.map === kRobTex ? 0.0177 : 0.0442) + ' + 0.31, 1.0 ).b * 0.4;\n' +   // (round 15: patches of 5-20 m, here the grass closes, there the gravel is trodden bare: the wide verge was one even carpet)
          // (round 17: real clumps of grass from above (krTravTex) instead of the leaves' even grain, in two turned layers that change over with the patches, so the 4 m tile does not show; in the grass the gravel's own pebbles go out: their dots lay over the whole verge. krB = the verge's colour without its map, the same on both sides of the seam)
          'vec3 krT = mix( texture2D( krTr, krU ).rgb, texture2D( krTr, mat2( 0.8, 0.6, -0.6, 0.8 ) * krU * 0.61 ).rgb, smoothstep( 0.4, 0.6, krVl ) ); float krA = dot( krT, vec3( 0.34 ) );\n' +
          // (round 17: bare patches of 3-8 m with frayed edges where the verge is trodden: limestone gravel, reddish earth, single stones (on LOW
          // without the stones); the grass closed everywhere, one even carpet up to 12 m wide)
          'vec2 krGp = vUv * ' + num(m.map === kRobTex ? 4 : 10) + '; float krGo = texture2D( krDt, krGp * 0.021 + 0.13, 1.6 ).b * 0.6 + texture2D( krDt, krGp * 0.061 + 0.57, 1.2 ).b * 0.4;\n' +
          'float krGl = smoothstep( 0.505, 0.63, krGo + ( krA - 0.5 ) * 0.5 )' + (sled ? ' * ( 1.0 - smoothstep( 0.15, 0.8, vSled ) )' : rob ? ' * ( 1.0 - smoothstep( 0.4, 0.9, vKrRg ) )' : '') + ';\n' +   // (towards the ribbon's outer edge the slope's own ground takes over: the patches were cut off there)
          'float krW = smoothstep( -0.2, 0.2, krG * 0.9 - 0.28 + ( krVl - 0.5 ) * 2.0 + ( krA - 0.5 ) * 0.9 - krGl * 1.1 );\n' +
          'float krL = dot( diffuseColor.rgb, vec3( 0.34 ) ), krB = dot( vColor.rgb, vec3( 0.34 ) ) * ' + num(m.map === kRobTex ? 0.812 : 0.909) + ';\n' +
          'diffuseColor.rgb = mix( diffuseColor.rgb, mix( mix( krL, krB, 0.3 ) * ( 0.6 + 0.8 * krA ) * vec3( 1.28, 1.19, 0.92 ), krB * vec3( ' + D.trava[2].map(num).join(', ') + ' ) * mix( vec3( 1.0 ), krT * 2.0, 0.72 ) * ( 0.82 + krVl * 0.36 )' + (sled ? ' * mix( vec3( 1.0 ), vec3( 0.86, 0.9, 0.95 ), vSled )' : rob ? ' * mix( vec3( 1.0 ), vec3( 0.86, 0.9, 0.95 ), vKrRg )' : '') + ', krW ), min( 1.0, krG * 4.0 ) );\n' +
          'diffuseColor.rgb = mix( diffuseColor.rgb, min( krB, 0.36 ) * ' + (sled ? '0.82 * ' : '') + 'mix( vec3( 1.42, 1.37, 1.26 ), vec3( 1.27, 1.11, 0.91 ), smoothstep( 0.4, 0.66, krVl ) ) * ( 0.72 + 0.56 * krA ) * mix( 1.0, krL / max( krB, 0.01 ), 0.5 ), krGl * ( 1.0 - krW ) * min( 1.0, krG * 4.0 ) );' + (nz ? '' : '\ndiffuseColor.rgb = mix( diffuseColor.rgb, min( krB, 0.36 ) * vec3( 1.7, 1.68, 1.62 ), smoothstep( 0.90, 0.97, texture2D( krGt, krGp * 0.31 ).g ) * ( 0.25 + 0.75 * krGl ) * min( 1.0, krG * 4.0 ) * 0.8 );') + ' }\n' +
          'if ( krLc.x > 0.0 ) { vec2 krU = vUv * ' + num(m.map === kRobTex ? 1 : 2.5) + '; float krS = texture2D( krDt, krU * 0.23 ).b * 0.6 + texture2D( krDt, krU * 1.7 ).b * 0.4;\n' +   // (winter: the shoulder under trodden snow, the gravel through it in places)
          'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.86, 0.9, 0.96 ), max( smoothstep( 0.25, 0.65, krS ) * 0.7, min( 1.0, krG * 6.0 ) * 0.92 ) ); }' +
          // (round 19: towards its outer edge the verge takes on the slope's own scrub, the same bushes at the same places as krPob has them beyond it; it ended as a pale yellow-green strip)
          (rob ? '\nif ( vKrRg > 0.01 && krLc.x < 1.0 ) { vec2 krGq = vec2( vUv.x, -vUv.y ) * ' + num(m.map === kRobTex ? 4 : 10) + ', krGg = texture2D( krGt, krGq / 32.0 ).rg; float krGr = texture2D( krDt, krGq * 0.21 ).r, krGm = ' + num(rob.grm[0]) + ' + ( texture2D( krDt, krGq / 130.0, 3.0 ).b + texture2D( krDt, krGq / 610.0 + 0.37, 3.0 ).b - 1.0 ) * ' + num(rob.grm[1]) + ';\n' +
            'float krGs = smoothstep( -0.15, 0.15, krGm - krGg.y + ( krGr - 0.5 ) * 0.5 - ( 1.0 - vKrRg ) * 0.6 );\n' +
            'diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( ' + rob.svetlo.map(num).join(', ') + ' ) * ( 0.72 + 0.56 * krGr ), vec3( ' + rob.temno.map(num).join(', ') + ' ) * ( 0.42 + krGg.x * 0.72 ) * ( 0.62 + 0.76 * krGr ), krGs ), vKrRg * ( 1.0 - krLc.x ) * smoothstep( -0.07, 0.05, ( vColor.g - max( vColor.r, vColor.b ) ) / max( vColor.g, 0.01 ) ) ) * mix( vec3( 1.0 ), vec3( ' + KRRIM.map(num).join(', ') + ' ), vKrRg * ( 1.0 - krLc.x ) ); }' : '');   // (round 18: and over the grass whose pale green the season leaves as it is, colours above white)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D krDt;\n' + (kind === 'trava' ? 'uniform sampler2D krTr;\n' + (nz ? '' : 'uniform sampler2D krGt;\n') : '') + (U ? 'uniform vec2 krLc;\n' : '') + (kind === 'skala' && !nz ? 'uniform sampler2D krAp;\n' : '') + (rob ? 'varying float vKrRg;\n' : '') + own).replace('#include <color_fragment>', '#include <color_fragment>\n{ ' + G + ' }');
      if (kind === 'trava') sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', KRZAR + '#include <envmap_fragment>');
      if (kind === 'skala') sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', '{ float krH = max( max( vColor.r, vColor.g ), vColor.b ) - min( min( vColor.r, vColor.g ), vColor.b );\n' +   // (round 7: the light thrown back by the pale slope on the faces turned from the sun: where the sky alone left them blue-black; round 18: by day it takes back the yellow-green of the light from the ground, the limestone is grey)
        '#if NUM_DIR_LIGHTS > 0\nvec3 krSo = directionalLights[ 0 ].color; outgoingLight += reflectedLight.indirectDiffuse * mix( vec3( 0.88, 0.76, 0.92 ), vec3( 0.95, 0.72, 0.3 ), ' + KRSON + (U ? ' * ( 1.0 - krLc.x )' : '') + ' ) * smoothstep( 0.13, 0.06, krH ) * ( 1.0 - smoothstep( 0.0, 0.8, reflectedLight.directDiffuse.g / max( diffuseColor.g, 0.01 ) ) );\n#endif\n }\n#include <envmap_fragment>'); };
    m.customProgramCacheKey = () => key + '|kr-' + kind + (kind === 'trava' ? (nz ? '3n' : '3') : U ? '2' : '') + (m.map === kRobTex ? '1' : '') + (sled ? '|s' : '') + (rob && !sled ? '|r' : ''); return m;
  }
  function krGrmTex() {   // the scrub seen from above (round 6), one tile of 32 m: round bushes 0.7-2 m across, packed close; r how lit (their tops light, dark between them), g the bush's own
    // number, 0-1: the slope's density picks whole bushes by it; made once and kept
    if (kGTex) return kGTex;
    const S = 256, r = rng(2716), d = new Uint8Array(S * S * 4), H = new Float32Array(S * S);
    for (let k = 0; k < S * S; k++) { d[k * 4] = 70; d[k * 4 + 1] = 255; d[k * 4 + 3] = 255; }
    for (let q = 0; q < 1500; q++) { const R = 3 + r() * r() * 6, cx = r() * S, cy = r() * S, id = r() * 235, e = 0.8 + r() * 0.4, w = r() * TAU, n = Math.ceil(R * 1.2);
      for (let b = -n; b <= n; b++) for (let a = -n; a <= n; a++) { const i = Math.floor(cx) + a, j = Math.floor(cy) + b, u = i + 0.5 - cx, v = j + 0.5 - cy, l = Math.hypot(u, v) / (R * (1 + 0.16 * Math.sin(Math.atan2(v, u) * 5 + w))); if (l >= 1) continue;
        const k = ((j + S) % S) * S + (i + S) % S, h = Math.sqrt(1 - l * l) * R * e; if (h <= H[k]) continue; H[k] = h;
        d[k * 4] = clamp((0.3 + 0.62 * Math.sqrt(1 - l * l) * e + (r() - 0.5) * 0.12) * 215, 30, 255); d[k * 4 + 1] = id; } }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return (kGTex = t);
  }
  function krZlTex() {   // (round 18: the gullies of the canyon's slopes, one tile; its rows run down the slope: water cuts channels into a rough sheet of ground and joins them, 40 steps on a torus,
    // so the tile repeats without a seam) r rib 1, channel 0; g which side of the rib one looks at, the slope along the contour; made once and kept, NIZKA does without it
    if (kZTex) return kZTex;
    const S = 256, M = S - 1, q = S * S, r = rng(7919), A = new Float32Array(q), R = new Int32Array(q), W = new Float32Array(q), d = new Uint8Array(q * 4); let Z = new Float32Array(q), F = new Float32Array(q);
    const lat = (nx, ny) => { const L = new Float32Array(nx * ny); for (let i = 0; i < L.length; i++) L[i] = r() - 0.5;
      return (x, y) => { x = x / S * nx; y = y / S * ny; const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), g = (p, o) => L[(o % ny) * nx + p % nx];
        return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; }; };
    const l1 = lat(5, 4), l2 = lat(12, 9); for (let i = 0; i < q; i++) { const x = i % S, y = (i - x) / S; Z[i] = r() * 2 + 50 * l1(x, y) + 16 * l2(x, y); }
    for (let t = 0; t < 40; t++) {
      for (let y = 0; y < S; y++) { const o = ((y + 1) & M) * S; for (let x = 0; x < S; x++) { const i = y * S + x, a = o + ((x + M) & M), b = o + x, c = o + ((x + 1) & M), z = Z[i] + 0.8, u = (z - Z[a]) * 0.7071, v = z - Z[b], w = (z - Z[c]) * 0.7071;
        if (u > v && u > w) { R[i] = a; W[i] = 0.7071; } else if (w > v) { R[i] = c; W[i] = 0.7071; } else { R[i] = b; W[i] = 1; } } }   // (each point drains into the lowest of the three below it)
      if (!t) A.fill(1);
      for (let y = 0; y < S; y++) { const p = ((y + M) & M) * S; A.fill(1, y * S, y * S + S); for (let x = 0; x < S; x++) A[R[p + x]] += A[p + x] * 0.98; }
      let m = 0;
      for (let y = S - 1; y >= 0; y--) for (let x = 0; x < S; x++) { const i = y * S + x, f = 0.072 * Math.sqrt(A[i]) * W[i]; Z[i] = Math.max(-60, (Z[i] + 0.05 + f * (Z[R[i]] - 0.8)) / (1 + f)); }
      for (let y = 0; y < S; y++) { const o = y * S, u = ((y + 1) & M) * S, v = ((y + M) & M) * S; for (let x = 0; x < S; x++) m += F[o + x] = Z[o + x] * 0.68 + 0.08 * (Z[o + ((x + 1) & M)] + Z[o + ((x + M) & M)] + Z[u + x] + Z[v + x]); }
      m /= q; for (let i = 0; i < q; i++) F[i] -= m; const k = Z; Z = F; F = k;
    }
    const bl = (I) => { const O = new Float32Array(q), Q = new Float32Array(q); for (let y = 0; y < S; y++) { const o = y * S; let s = 0; for (let k = -7; k <= 7; k++) s += I[o + (k & M)]; for (let x = 0; x < S; x++) { O[o + x] = s / 15; s += I[o + ((x + 8) & M)] - I[o + ((x - 7) & M)]; } }
      for (let x = 0; x < S; x++) { let s = 0; for (let k = -7; k <= 7; k++) s += O[(k & M) * S + x]; for (let y = 0; y < S; y++) { Q[y * S + x] = s / 15; s += O[((y + 8) & M) * S + x] - O[((y - 7) & M) * S + x]; } } return Q; };
    const B = bl(bl(Z)); let s1 = 0, s2 = 0;   // (less the large shape: what is left are ribs and channels)
    for (let i = 0; i < q; i++) { const o = i & ~M, g = (Z[o + ((i + 1) & M)] - Z[o + ((i + M) & M)]) / 2; B[i] = Z[i] - B[i]; F[i] = g; s1 += B[i] * B[i]; s2 += g * g; } s1 = Math.sqrt(s1 / q); s2 = Math.sqrt(s2 / q);
    for (let i = 0; i < q; i++) { d[i * 4] = 127.5 + 127.5 * Math.tanh(B[i] / s1 * 0.55); d[i * 4 + 1] = 127.5 + 127.5 * Math.tanh(F[i] / s2 * 0.5); d[i * 4 + 3] = 255; }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return (kZTex = t);
  }
  let kLimTex = null;
  function krApTex() {   // (round 19: limestone from close by, 8 m across; it was smeared with a brush on the slopes and grained like wood on the boulders: blocks between joints, finer cracks in them, runnels down their faces, pits; lit from above.
    // r the tone, 0.5 the mean; g earth and moss in the joints. Made once and kept, NIZKA does without it)
    if (kLimTex) return kLimTex;
    const S = 512, M = S - 1, q = S * S, r = rng(4111), d = new Uint8Array(q * 4), H = new Float32Array(q), G = new Float32Array(q), C = new Float32Array(q);
    const no = (nx, ny) => { const L = new Float32Array(nx * ny), O = new Float32Array(q); for (let i = 0; i < L.length; i++) L[i] = r();   // (noise 0 to 1 that repeats with the tile)
      for (let y = 0; y < S; y++) { const fy = y / S * ny, j = Math.floor(fy), v = fy - j, b = v * v * (3 - 2 * v), p = j * nx, o = (j + 1) % ny * nx;
        for (let x = 0; x < S; x++) { const fx = x / S * nx, i = Math.floor(fx), u = fx - i, a = u * u * (3 - 2 * u), k = (i + 1) % nx; O[y * S + x] = (L[p + i] * (1 - a) + L[p + k] * a) * (1 - b) + (L[o + i] * (1 - a) + L[o + k] * a) * b; } } return O; };
    const w1 = no(5, 5), w2 = no(5, 5), w3 = no(26, 26), w4 = no(26, 26);
    const ce = (nx, ny) => { const P = new Float32Array(nx * ny * 5); for (let i = 0; i < P.length; i++) P[i] = r();   // (cells: how far to the joint between two, which cell, where in it)
      return (x, y, o) => { const fx = x * nx, fy = y * ny, i = Math.floor(fx), j = Math.floor(fy); let a = 9, b = 9, k = 0, l = 0, kx = 0, ky = 0;
        for (let t = -1; t < 2; t++) for (let s = -1; s < 2; s++) { const n = (((j + t) % ny + ny) % ny * nx + ((i + s) % nx + nx) % nx) * 5, u = i + s + P[n] - fx, v = j + t + P[n + 1] - fy, e = Math.sqrt(u * u + v * v); if (e < a) { b = a; l = k; a = e; k = n; kx = u; ky = v; } else if (e < b) { b = e; l = n; } }
        o[0] = b - a; o[1] = P[k + 2]; o[2] = (P[k + 3] - 0.5) * kx + (P[k + 4] - 0.5) * ky; o[3] = (P[k + 2] + P[l + 2]) * 5.37 % 1; }; };
    const c1 = ce(8, 5), c2 = ce(21, 13), o1 = [0, 0, 0], o2 = [0, 0, 0], n1 = no(6, 5), n2 = no(40, 4), n3 = no(23, 3), n4 = no(64, 64), n5 = no(150, 150), n6 = no(5, 4), n7 = no(17, 2), n8 = no(38, 38);
    const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const i = y * S + x, wx = (w1[i] - 0.5) * 0.09 + (w3[i] - 0.5) * 0.016, wy = (w2[i] - 0.5) * 0.09 + (w4[i] - 0.5) * 0.016;
      c1(x / S + wx, y / S + wy, o1); c2(x / S + wx * 1.4, y / S + wy, o2);
      const j1 = (1 - ss(0.0, 0.07, o1[0])) * (0.12 + 0.88 * ss(0.45, 0.7, o1[3])) * (0.35 + 0.65 * n8[i]), j2 = (1 - ss(0.0, 0.09, o2[0])) * ss(0.5, 0.75, o2[3]) * ss(0.3, 0.62, n1[i]), k = y * S + ((x + Math.round((w1[i] - 0.5) * 46) + S) & M), f = 1 - Math.abs(2 * n2[k] - 1), f2 = 1 - Math.abs(2 * n3[k] - 1), am = 0.35 + 0.65 * ss(0.3, 0.6, n6[i]);
      H[i] = o1[1] * 0.07 + o1[2] * 0.3 + o2[1] * 0.015 + o2[2] * 0.05 - j1 * 0.13 - j2 * 0.05 - am * (0.07 * (1 - f) * (1 - f) + 0.08 * (1 - f2) * (1 - f2)) + (n8[i] - 0.5) * 0.04 + (n4[i] - 0.5) * 0.03 + (n5[i] - 0.5) * 0.014;
      G[i] = j1 * ss(0.42, 0.62, 1 - n1[i]); C[i] = (0.9 + 0.2 * o1[1]) * (1 - 0.5 * ss(0.5, 0.8, n7[k]) * ss(0.25, 0.6, 1 - n1[i])) * (0.9 + 0.2 * n8[i]); }
    const bl = (I, R) => { const O = new Float32Array(q), Q = new Float32Array(q), n = 2 * R + 1; for (let y = 0; y < S; y++) { const o = y * S; let s = 0; for (let k = -R; k <= R; k++) s += I[o + (k & M)]; for (let x = 0; x < S; x++) { O[o + x] = s / n; s += I[o + ((x + R + 1) & M)] - I[o + ((x - R) & M)]; } }
      for (let x = 0; x < S; x++) { let s = 0; for (let k = -R; k <= R; k++) s += O[(k & M) * S + x]; for (let y = 0; y < S; y++) { Q[y * S + x] = s / n; s += O[((y + R + 1) & M) * S + x] - O[((y - R) & M) * S + x]; } } return Q; };
    const B = bl(H, 9); let m = 0;
    for (let y = 0; y < S; y++) { const o = y * S, u = ((y + 1) & M) * S, v = ((y + M) & M) * S; for (let x = 0; x < S; x++) { const i = o + x, gx = (H[o + ((x + 1) & M)] - H[o + ((x + M) & M)]) * 32, gy = (H[u + x] - H[v + x]) * 32, l = (0.74 + 0.3 * gx - 0.6 * gy) / (0.74 * Math.sqrt(1 + 0.5 * (gx * gx + gy * gy)));
      C[i] *= l > 1 ? 1 + 0.3 * Math.tanh((l - 1) * 2.2) : 1 - 0.62 * Math.tanh((1 - l) * 1.5) * (1 + Math.min(0.16, Math.max(-0.5, (H[i] - B[i]) * 5))); m += C[i]; } } m /= q;
    for (let i = 0; i < q; i++) { d[i * 4] = Math.min(255, 127.5 * C[i] / m); d[i * 4 + 1] = 255 * G[i]; d[i * 4 + 3] = 255; }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return (kLimTex = t);
  }
  // (round 15, at night only, where the far beam is on: the lamps' light on the land beside the road falls off softly; its faint outer part stronger, what is bright already as it was)
  const KRZAR = '#if NUM_SPOT_LIGHTS > 0\n{ float krFl = max( reflectedLight.directDiffuse.r, reflectedLight.directDiffuse.g ); outgoingLight += reflectedLight.directDiffuse * 1.6 * exp( -7.0 * krFl ); }\n#endif\n';
  const krMokro = () => (typeof Render !== 'undefined' && Render.ext && Render.ext.cesta && Render.ext.cesta.U ? Render.ext.cesta.U.P : { value: new THREE.Vector4() });   // (the road's wetness: wet limestone is much darker)
  const KRSON = 'smoothstep( 0.45, 0.95, max( krSo.r, max( krSo.g, krSo.b ) ) )';   // (how much of a sun there is: none at night, little in the rain)
  // the fog on the near world, never whole (round 17, LK.kanjon[4]): the far view behind the tiles is clear, so the tiles' end stood in front of it as a grey band, on NIZKA with the bushes as pale blue balls
  const krMeg = (f) => { const k = LK.kanjon[4].toFixed(3); return k + ' * ( 1.0 - exp( -' + f + ' / ' + k + ' ) )'; };
  const krMegF = (t) => LK.kanjon ? t.replace('#include <fog_fragment>', '#ifdef USE_FOG\ngl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, ' + krMeg('smoothstep( fogNear, fogFar, fogDepth )') + ' );\n#endif') : t;
  function krMegla(m) {
    if (!LK.kanjon) return m;
    const pr = m.onBeforeCompile, ky = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { pr.call(m, sh, r); sh.fragmentShader = krMegF(sh.fragmentShader); }; m.customProgramCacheKey = () => ky + '|mg'; return m;
  }
  // (a maize leaf lets the light through: the far clumps' thin leaves are lit as the ground they stand on, on both their sides and a little weaker, as the near ones are on the whole; those turned from the sun were black triangles on sticks)
  function krList(m) {
    const pr = m.onBeforeCompile, ky = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { pr.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nobjectNormal = normalize( objectNormal * 0.35 + vec3( 0.0, 1.0, 0.0 ) );')
      .replace('#include <lights_lambert_vertex>', '#include <lights_lambert_vertex>\nvLightFront *= 0.7; vIndirectFront *= 0.7;\n#ifdef DOUBLE_SIDED\nvLightBack = vLightFront; vIndirectBack = vIndirectFront;\n#endif'); };
    m.customProgramCacheKey = () => ky + '|kl'; return m;
  }
  // (the verge's outer edge: its last column runs out in tufts over the slope's own grass underneath, by krRb (1 on the edge, 0 inwards); it was a ruler's line between two grounds)
  function krRob(m) {
    const pr = m.onBeforeCompile, ky = m.customProgramCacheKey(), um = (m.map === kRobTex ? 4 : 10).toFixed(1);
    m.onBeforeCompile = (sh, r) => { pr.call(m, sh, r); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float krRb;\nvarying float vKrRb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKrRb = krRb;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vKrRb;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n{ vec2 krQ = vUv * ' + um + '; float krV = ' + (LOD.tier === 0 ? 'texture2D( krDt, krQ * 0.47 ).b' : 'texture2D( krDt, krQ * 0.11 ).b * 0.55 + texture2D( krDt, krQ * 0.83 ).b * 0.45') + ';\n' +
        'if ( vKrRb > 0.0 && vKrRb > 0.1 + 1.1 * smoothstep( 0.25, 0.75, krV ) ) discard; }'); };
    m.customProgramCacheKey = () => ky + '|kb'; return m;
  }
  // (render-svetloba's lift of dark colours to a least brightness, point by point, made the far slopes' dark scrub as light as the grass round it: there the slope is lifted as a whole, by its mean, as Tapini's pictures are)
  const KRDVIG = /(#include <emissivemap_fragment>)\n#ifndef SV_LOW\n\tif \( uSvF > 0\.0 \) \{[^}]*\}\n#endif/;
  // (near by the map's greens drawn together to one: its deepest ones were teal beside the slope's own; its bare ground duller, or it lay there as pale sheets)
  // (round 20: the museum and the café built as the plateau's houses are: a plinth of limestone blocks, plaster that is darker at its foot and under the eaves, a door and windows with a frame and
  // shutters of dark wood; the museum under rows of grey tiles with their ends along the eaves. All in the landmarks' one mesh, no signs, no names; within the old walls' outline but for the eaves)
  function krHisa(gm, h) {
    const { x, z, hd, sd, L, W, H, y, tla, big, col } = h, c = Math.cos(hd), s = Math.sin(hd), X = L / 2, Z = W / 2, R = rng(h.seed), inn = [x, y + H / 2, z], yE = y + H;
    const les = [0.34, 0.2, 0.165], lesT = [0.235, 0.145, 0.125], lesS = [0.43, 0.27, 0.225], kam = [0.57, 0.57, 0.55], x3 = (q, k) => [q[0] * k, q[1] * k, q[2] * k];
    const P = (u, v, q) => [x + u * c - v * s, q, z + u * s + v * c];
    // (a point on wall w (0 to the road, 1 from it, 2 the end met first, 3 the other), t along it, d out of it, at height q)
    const st = (w, t, d, q) => w < 2 ? P(t, (w ? 1 : -1) * sd * (Z + d), q) : P((w > 2 ? 1 : -1) * (X + d), t, q);
    const pl = (w, t0, t1, q0, q1, d, a, b) => gm.quadO(st(w, t0, d, q0), st(w, t1, d, q0), st(w, t1, d, q1), st(w, t0, d, q1), a, inn, undefined, b ? [a, a, b, b] : undefined);
    const kv = (w, t0, t1, q0, q1, d, a, top) => { const q = st(w, (t0 + t1) / 2, 0, (q0 + q1) / 2); pl(w, t0, t1, q0, q1, d, a);   // (a block that stands d out of the wall)
      gm.quadO(st(w, t0, 0, q1), st(w, t1, 0, q1), st(w, t1, d, q1), st(w, t0, d, q1), top || a, q); gm.quadO(st(w, t0, 0, q0), st(w, t1, 0, q0), st(w, t1, d, q0), st(w, t0, d, q0), x3(a, 0.6), q);
      for (const t of [t0, t1]) gm.quadO(st(w, t, 0, q0), st(w, t, d, q0), st(w, t, d, q1), st(w, t, 0, q1), x3(a, 0.9), q); };
    const okno = (w, t, b, wd, hg, krila) => { const a = wd / 2;
      pl(w, t - a - 0.1, t + a + 0.1, b - 0.1, b + hg + 0.12, 0.03, les); pl(w, t - a, t + a, b, b + hg, 0.045, [0.15, 0.19, 0.21], [0.24, 0.3, 0.33]); pl(w, t - a, t + a, b + hg - 0.16, b + hg, 0.055, [0.07, 0.085, 0.09]);
      pl(w, t - 0.035, t + 0.035, b, b + hg, 0.065, lesS); pl(w, t - a, t + a, b + hg * 0.64, b + hg * 0.64 + 0.06, 0.065, lesS); kv(w, t - a - 0.16, t + a + 0.16, b - 0.2, b - 0.1, 0.13, kam);
      if (krila) for (const q of [-1, 1]) { const m = t + q * (a + 0.12 + wd * 0.25), f = wd * 0.25 - 0.01, k = 0.92 + R() * 0.16; kv(w, m - f, m + f, b - 0.04, b + hg + 0.04, 0.05, x3(lesS, k));
        for (const e of [0.16, 0.8]) pl(w, m - f, m + f, b + hg * e, b + hg * e + 0.09, 0.062, lesT); } };
    const vrata = (w, t, b, wd, hg) => { const a = wd / 2; pl(w, t - a - 0.14, t + a + 0.14, b, b + hg + 0.16, 0.085, lesT); pl(w, t - a, t + a, b, b + hg, 0.095, les, x3(les, 0.8)); pl(w, t - a, t + a, b + hg - 0.13, b + hg, 0.1, x3(les, 0.45));
      for (let k = 1; k < 6; k++) { const q = t - a + wd * k / 6, e = k === 3 ? 0.022 : 0.012; pl(w, q - e, q + e, b, b + hg, 0.105, x3(les, 0.5)); }
      kv(w, t - a - 0.5, t + a + 0.5, b - 0.5, b, 0.9, [0.6, 0.6, 0.58], [0.68, 0.68, 0.66]); };
    for (let w = 0; w < 4; w++) {
      const a = w < 2 ? X : Z, n = Math.round(a * 2 / 1.5), yT = yE + (big ? 0.2 : 0), g = []; for (let k = 0; k <= n; k++) { const q = st(w, -a + 2 * a * k / n, 0.1, 0); g.push(tla(q[0], q[2])); }
      const hp = Math.min(Math.max(y + 0.4, Math.max(...g) + 0.28), y + 1.05), lo = Math.min(...g) - 0.3;
      // the plinth: joints' dark face, its blocks laid in rows
      pl(w, -a - 0.05, a + 0.05, lo, hp, 0.05, [0.33, 0.33, 0.32]); gm.quadO(st(w, -a - 0.07, 0, hp), st(w, a + 0.07, 0, hp), st(w, a + 0.07, 0.07, hp), st(w, -a - 0.07, 0.07, hp), x3(kam, 1.15), st(w, 0, 0, hp - 1));
      const nr = Math.max(1, Math.ceil((hp - lo) / 0.36)), rh = (hp - lo) / nr;
      for (let r = 0; r < nr; r++) for (let t = -a - 0.07 - (r % 2) * 0.35; t < a;) { const e = t + 0.55 + R() * 0.5, t0 = Math.max(t, -a - 0.07), t1 = Math.min(e, a + 0.07), k = 0.84 + R() * 0.3; if (t1 - t0 > 0.1) pl(w, t0, t1 - 0.035, lo + r * rh + 0.03, lo + (r + 1) * rh, 0.07, x3(kam, k * 0.94), x3(kam, k)); t = e; }
      // the plaster: splashed and damp at the foot, in the eaves' shade at the top, a little uneven
      const ys = [hp, hp + 0.3, hp + 1, yT - 0.95, yT - 0.35, yT], ks = [0.7, 0.86, 1, 1, 0.84, 0.62], kk = ys.map(() => Array.from({ length: n + 1 }, () => R()));
      for (let r = 0; r < 5; r++) for (let k = 0; k < n; k++) { const t0 = -a + 2 * a * k / n, t1 = t0 + 2 * a / n, C = (i, j) => x3(col, ks[i] * (1 + (kk[i][j] - 0.5) * (i < 2 ? 0.16 : 0.05)));
        gm.quadO(st(w, t0, 0.015, ys[r]), st(w, t1, 0.015, ys[r]), st(w, t1, 0.015, ys[r + 1]), st(w, t0, 0.015, ys[r + 1]), col, inn, undefined, [C(r, k), C(r, k + 1), C(r + 1, k + 1), C(r + 1, k)]); }
      const b = Math.max(y + 1.05, hp + 0.35);
      if (big && !w) { vrata(w, 0, Math.max(y + 0.12, g[n >> 1] + 0.12), 1.7, 2.35); for (const t of [-4.4, -2.35, 2.35, 4.4]) okno(w, t, b, 0.95, 1.35, true); }
      else if (big) for (const t of w < 2 ? [-3.9, 0, 3.9] : [0]) okno(w, t, b, 0.95, 1.2, true);
      else if (w < 2) { vrata(w, -2.6, Math.max(y + 0.12, g[1] + 0.12), 1.0, 2.1); for (const t of [-0.4, 2.3]) okno(w, t, y + 0.95, 1.9, 1.3); } else okno(w, 0, y + 0.95, 1.5, 1.3);
    }
    if (!big) return;
    // the museum's roof: dark boards below, grey tiles in rows from the ridge to the eaves
    const XL = X + 0.45, ZL = Z + 0.5, hR = 2.05, S = (q, u, t, up) => P(u, q * ZL * (1 - t), yE + hR * t + up), pod = [x, yE - 3, z], nad = [x, yE + 9, z], nt = Math.round(2 * XL / 0.34);
    for (const q of [-1, 1]) {
      gm.quadO(S(q, -XL, 0, 0), S(q, XL, 0, 0), S(q, XL, 1, 0), S(q, -XL, 1, 0), [0.235, 0.23, 0.225], pod, undefined, [[0.22, 0.215, 0.21], [0.22, 0.215, 0.21], [0.26, 0.255, 0.25], [0.26, 0.255, 0.25]]);
      gm.quadO(S(q, -XL, 0, -0.1), S(q, XL, 0, -0.1), S(q, XL, 1, -0.1), S(q, -XL, 1, -0.1), x3(lesT, 0.8), nad);   // (the eaves' underside)
      gm.quadO(S(q, -XL, 0, -0.13), S(q, XL, 0, -0.13), S(q, XL, 0, 0.02), S(q, -XL, 0, 0.02), lesT, [x, yE, z]);
      for (let k = 0; k < nt; k++) { const u0 = -XL + 2 * XL * (k + 0.16) / nt, u1 = u0 + 2 * XL / nt * 0.66, f = 0.88 + R() * 0.24, a = [0.375 * f, 0.37 * f, 0.362 * f];
        gm.quadO(S(q, u0, -0.008, 0.07), S(q, u1, -0.008, 0.07), S(q, u1, 1, 0.07), S(q, u0, 1, 0.07), a, pod, undefined, [x3(a, 0.9), x3(a, 0.9), x3(a, 1.05), x3(a, 1.05)]);
        gm.quadO(S(q, u0, -0.008, -0.03), S(q, u1, -0.008, -0.03), S(q, u1, -0.008, 0.07), S(q, u0, -0.008, 0.07), x3(a, 1.25), [x, yE, z]); }
      for (const e of [-1, 1]) gm.quadO(S(q, e * XL, 0, -0.14), S(q, e * XL, 0, 0.09), S(q, e * XL, 1, 0.09), S(q, e * XL, 1, -0.14), lesT, [x, yE, z]);
    }
    box(gm, x, yE + hR, z, 2 * XL, 0.2, 0.34, hd, [0.35, 0.345, 0.34], [0.42, 0.415, 0.41]);
    for (const w of [2, 3]) { const d = 0.015, yk = yE + 0.2, t = x3(col, 0.62); gm.triO(st(w, -Z, d, yk), st(w, Z, d, yk), st(w, 0, d, yE + hR - 0.1), x3(col, 0.72), inn, x3(col, 0.72), t); pl(w, -Z, Z, yE + 0.14, yE + 0.26, 0.05, lesT); pl(w, -0.08, 0.08, yE + 0.26, yE + hR - 0.15, 0.05, lesT); }
  }
  const KRRIM = [0.82, 0.83, 0.86];   // (round 19: how much darker the outer rim of the verge is, so that it doesn't stand against the slope as a pale ribbon)
  const KRHUE = 'krKc = mix( krKc * vec3( 0.84, 0.84, 0.74 ), mix( krKc, dot( krKc, vec3( 0.299, 0.587, 0.114 ) ) * vec3( 0.87, 1.12, 0.56 ), 0.6 ), krKg );\n';
  function krPob(m, kind, D, U) {   // the cover of the slopes (round 6) in the ground's own shader, from the world's position (no plants, no vertices), by the look's pob: 'tla' the ground:
    // dark scrub in patches, open lighter grass between, a little bare red earth, the edges of old strips along the contours (from ~20 m on: nearer the plants themselves stand there);
    // 'terase' the same and the terraces' walls overgrown, piled stones here and there; 'dalec' the far view (its nodes move with the camera: by their own places, kr0).
    // U.krLc the season (seasonWorld has painted the vertices by then): winter, the scrub stands grey out of the snow, nothing green; autumn, straw where it paints the steep faces as red leaves
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey(), n = (v) => v.toFixed(3), v3 = (a) => 'vec3( ' + a.map(n).join(', ') + ' )', far = kind === 'dalec', nz = krNiz(), lo = !far && nz, rb = far && !!LK.kanjon, kt = far && !!U.krKan, ko = (kind === 'tla' || kind === 'terase') && !nz && !!U.krKan && !!LK.kanjon, ZL = (LK.kanjon || [])[8], list = lo ? 'krG.r' : 'texture2D( krDt, krF * 0.4 ).r', bt = !far && !lo && D.trava, vid = lo ? ' && krHz < 0.9' : '';
    const KRST = 'texture2D( krDt, vec2( krH / 610.0, krQ.y / 1300.0 ), 1.0 ).b';
    const P = far ? 'vec3 krQ = vKr0; float krD = 1.0;\n' : 'vec3 krQ = vec3( vUv.x * 10.0, vPkY, vUv.y * 10.0 ); float krD = smoothstep( 14.0, 60.0, length( vPkV ) );\n';
    // (round 17: where the vertex colours mix the grass with the rock, a grid of 5 m smeared both into a grey-green veil; here the mix is taken apart again: krMw how much of it is rock (from the colour's greyness), krMk where the rock
    // stands: on the steep faces beds of limestone in blocks with grass on the ledges between, on the gentler ground single stones. By D.skladi [a bed's height, how much rock on the steep part, on the gentle one, the rock's tone]. Pure rock and the built walls stay)
    // (round 18: the same measure of steep for the ground's tiles and the terraces' mesh: with two a slab ended in a straight line where one meets the other)
    const SK = D.skladi && !far ? 'float krMx = max( max( vColor.r, vColor.g ), vColor.b ), krMs = ( krMx - min( min( vColor.r, vColor.g ), vColor.b ) ) / max( krMx, 0.01 ), krMw = clamp( ( 0.141 - 0.387 * krMs ) / ( 0.121 + 0.253 * krMs ), 0.0, 1.0 ), krMk = 0.0, krMr = 0.5' + (lo ? '' : ', krAw = 0.0') + ';\n' +
      'float krMa = smoothstep( 0.06, 0.16, krMw ) * smoothstep( 1.0, 0.88, krMw ) * smoothstep( 0.06, 0.025, ( vColor.r - vColor.g ) / max( krMx, 0.01 ) ) * ( 1.0 - krLc.x )' + (kind === 'terase' ? ' * ( 1.0 - smoothstep( 0.0, 0.3, vKrZ ) )' : '') + ';\n' +
      'if ( krMa > 0.01' + vid + ' ) { float krMst = 1.0 - smoothstep( 0.8, 0.87, krN.y / length( krN ) ), krMe = 0.035 + length( vPkV ) * 0.0006;\n' +
      (lo ? 'vec2 krMp = krQ.xz / 70.0, krMq = krF * vec2( 0.0111, 0.0217 ) + 0.3, krMu = krF * vec2( 0.0294, 0.077 ), krMj = krQ.xz / 21.0; float krM1 = krMst > 0.5 ? texture2D( krDt, krMq, 2.0 ).b : texture2D( krDt, krMp, 2.0 ).b, krC1 = krMst > 0.0 ? texture2D( krGt, krMu ).g : 0.5, krC2 = krMst < 1.0 ? texture2D( krGt, krMj ).g : 0.0, krC3 = 0.51;\n' :
      'float krM1 = mix( texture2D( krDt, krQ.xz / 70.0, 2.0 ).b, texture2D( krDt, krF * vec2( 0.0111, 0.0217 ) + 0.3, 2.0 ).b, krMst ), krC1 = texture2D( krGt, krF * vec2( 0.0294, 0.077 ) ).g, krC2 = texture2D( krGt, krQ.xz / 21.0 ).g;\nvec4 krAy = mix( texture2D( krAp, krQ.xz / 8.0 ), texture2D( krAp, krF / 8.0 ), krMst ), krAz = mix( texture2D( krAp, krQ.xz / 31.0 + 0.3 ), texture2D( krAp, krF / vec2( 27.0, 37.0 ) + 0.3 ), krMst );\n') +   // (round 19: cracked and runnelled from close by, not smeared)
      'float krMv = krQ.y / ' + n(D.skladi[0]) + ' + krM1 * 0.8 + ( krC1 - 0.5 ) * 0.2, krMb = fract( krMv ), krMh = clamp( ( krMw * ' + n(D.skladi[1]) + ' + ( krM1 - 0.5 ) * 1.5 ) * ( 0.35 + fract( sin( floor( krMv ) * 12.99 ) * 437.5 ) ), 0.0, 0.85 );\n' +
      'float krMg = krC2 - 1.0 + clamp( krMw * ' + n(D.skladi[2]) + ' + ( krM1 - 0.5 ) * 0.7 - 0.06, 0.0, ' + (kind === 'terase' ? 'mix( 0.16, 0.36, krMst )' : '0.36') + ' );\nkrMk = mix( smoothstep( -0.05, 0.05, krMg ), smoothstep( krMh + krMe, krMh - krMe, krMb ) * smoothstep( 0.0, krMe, krMb ) * smoothstep( 0.02, 0.12, krMh ), krMst );\n' +
      (lo ? '' : 'krAw = krMa * mix( smoothstep( -0.16, -0.05, krMg ), smoothstep( krMh, krMh + 0.08, krMb ) * ( 1.0 - smoothstep( krMh + 0.16, krMh + 0.42, krMb ) ) * smoothstep( 0.05, 0.2, krMh ), krMst );\n') +   // (round 19: the scrub stands thickest on the ledges above the limestone and round its patches, where the soil gathers)
      (lo ? 'krMr = mix( max( 0.4 + krC2 * 0.3 + ( krC3 - 0.51 ) * 2.4, 0.28 ) * ( 0.62 + 0.38 * smoothstep( 0.0, 0.14, krMg ) ), max( 0.5 + krC1 * 0.52 + ( krC3 - 0.51 ) * 3.6, 0.3 ) * ( 1.0 - 0.55 * smoothstep( krMh - 0.17, krMh + 0.02, krMb ) ), krMst );\n' :
      'krMr = mix( ( 0.42 + krC2 * 0.26 ) * ( 0.62 + 0.38 * smoothstep( 0.0, 0.14, krMg ) ), ( 0.58 + krC1 * 0.36 ) * ( 1.0 - 0.55 * smoothstep( krMh - 0.17, krMh + 0.02, krMb ) ), krMst ) * ( 0.14 + 1.72 * krAy.r ) * ( 0.55 + 0.9 * krAz.r ); krMk *= 1.0 - 0.85 * krAy.g;\n') +
      'diffuseColor.rgb *= mix( vec3( 1.0 ), max( 1.0 + ( krMk - krMw ) * vec3( 0.305, 0.253, 0.374 ) * krMx / ( ( 0.387 + 0.253 * krMw ) * max( vColor.rgb, vec3( 0.05 ) ) ), vec3( 0.2 ) ), krMa ) * ( 1.0 - krMa * krMst * 0.3 * ( 1.0 - krMk ) * smoothstep( 0.72, 0.98, krMb ) * smoothstep( 0.05, 0.2, krMh ) );\n' +
      'krV = mix( krV, 1.0 - krMk, krMa ); }\n' : '';
    const G = P + 'float krV = smoothstep( 0.0, 0.1, ( vColor.g - max( vColor.r, vColor.b ) ) / max( vColor.g, 0.01 ) );\nvec3 krP = diffuseColor.rgb;\n' +
      'if ( krLc.y > 0.0 ) { float krX = max( max( vColor.r, vColor.g ), vColor.b ), krY = smoothstep( 0.18, 0.4, ( krX - min( min( vColor.r, vColor.g ), vColor.b ) ) / max( krX, 0.01 ) ); krV = max( krV, krY );\n' +
      'diffuseColor.rgb = mix( diffuseColor.rgb, dot( diffuseColor.rgb, vec3( 0.34 ) ) * vec3( 1.16, 1.07, 0.74 ), krY ); }\n' + (far ?
      'vec2 krW = krQ.xz + krQ.y * vec2( 0.6, 0.5 ), krA = texture2D( krGt, krW / 230.0 ).rg; float krB = ' + (nz ? 'KRSRED + KRVELIK' : 'texture2D( krDt, krW / 700.0, 3.0 ).b + texture2D( krDt, krW / 1900.0 + 0.37, 3.0 ).b') + ';\n' +
      'float krS = smoothstep( -0.38, 0.38, ' + n(D.grm[0]) + ' + ( krB - 1.0 ) * ' + n(D.grm[1]) + ' - krA.y );\n' +
      'diffuseColor.rgb *= mix( vec3( 1.0 ), mix( ' + v3(D.svetlo) + ', ' + v3(D.temno) + ' * ( 0.3 + krA.x ), krS ), ' + n(D.dalec) + ' * mix( 0.5, 1.0, krV ) );\n' +
      (D.skale ? 'float krSk = ( 1.0 - krLc.x ) * smoothstep( ' + n(D.skale[0]) + ', ' + n(D.skale[1]) + ', vKrNy );\n' +   // (round 13: the karst's limestone faces across the gorge and on the cones: grey rock on their steep sides, ribs and dark runnels down it, green ledges along it; no vertices. Round 15: seen from the pass the runnels, stretched six times down the face, were streaks of a brush: the patterns nearly as wide as high, their edges soft)
      'if ( krSk > 0.01 ) { float krH = krQ.x * 0.7 + krQ.z * 0.72, krN1 = ' + KRST + ', krN2 = texture2D( krDt, vec2( krH / 190.0 + krQ.y / 640.0, krQ.y / 270.0 ), 1.0 ).b, krN3 = texture2D( krDt, vec2( krH / 82.0, krQ.y / 118.0 + krN1 ), 0.5 ).g;\n' +
      'float krPl = abs( fract( krQ.y / 74.0 + krN1 * 2.2 + krN2 * 0.5 ) - 0.5 ) * 2.0;\n' +
      'float krRk = smoothstep( 0.36, 0.66, krN1 * 0.4 + krN2 * 0.42 + krN3 * 0.18 + ( krSk - 0.5 ) * 0.34 ) * smoothstep( 0.04, 0.4, krPl );\n' +
      'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.skala) + ' * ( 0.5 + krN2 * 0.42 + krN3 * 0.56 ), krRk * min( krSk * 1.6, 1.0 ) * 0.85 ); }\n' : '') :
      'vec3 krN = abs( ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz ); vec2 krF = vec2( krN.x > krN.z ? krQ.z : krQ.x, krQ.y );\n' +   // (krF: from the side it faces; chosen before any condition, or the points along the condition's edge take their mip from a neighbour that never chose)
      (lo ? '' : SK) +
      (lo ?   // (NIZKA: read only where the cover lies, one side of the two, the edges of the strips only where they show)
      'vec2 krA = vec2( 0.0 ), krG = vec2( 0.5 ); float krS = 0.0, krE = 0.0, krO = 0.0, krC = 0.0, krHz = 0.0, krNy = krN.y / length( krN );\n' +
      '#if defined( USE_FOG ) && ! defined( FOG_EXP2 )\nkrHz = smoothstep( fogNear, fogFar, fogDepth );\n#endif\n' + SK +   // (krHz: how much of the point the mist takes; what is finer than the bushes is read only where it still shows)
      'float krBl = 1.0 - smoothstep( 50.0, 75.0, pkDl ); if ( krBl > 0.0 && ( krV > 0.0 || krLc.x > 0.0 ) ) krG = mix( krG, texture2D( krDt, krF * 0.4 ).rg, krBl );\n' +   // (krG: the leaves and the stone, one read for the bushes, the grass, the patches' edges and the limestone)
      'if ( krD * krV > 0.0 || krLc.x > 0.0 ) {\n' +
      'vec2 krI = krQ.xz / 32.0, krJ = krF / 32.0, krR = krQ.xz / 47.0 + 0.19;\nif ( krNy > 0.66 ) krA = texture2D( krGt, krI, 1.5 ).rg; else krA = texture2D( krGt, krJ, 1.5 ).rg;\n' +
      'float krB = KRSRED; krC = KRVELIK; float krM = ' + n(D.grm[0]) + ' + ( krB + krC - 1.0 ) * ' + n(D.grm[1]) + ';\n' +
      'krS = smoothstep( -0.15, 0.15, krM - krA.y + ( krG.r - 0.5 ) * 0.5 ); krE = smoothstep( 0.6, 0.72, krB * 0.55 + ( 1.0 - krC ) * 0.55 ) * ( 1.0 - krS );\n' +
      'if ( krS < 1.0 && krC < 0.65 && krHz < 0.9 ) krO = abs( fract( krQ.y / 2.4 + krC * 3.0 + krB * 1.6 ) - 0.5 ) * 2.0 * smoothstep( 0.42, 0.62, texture2D( krDt, krR, 2.0 ).b );\n}\n' :
      'vec2 krA = mix( texture2D( krGt, krQ.xz / 32.0 ).rg, texture2D( krGt, krF / 32.0 ).rg, step( krN.y / length( krN ), 0.66 ) );\n' +
      'krA.y = mix( texture2D( krGt, krQ.xz / 32.0, 3.0 ).g, texture2D( krGt, krF / 32.0, 3.0 ).g, step( krN.y / length( krN ), 0.66 ) );\n' +   // (round 10: how dense, softly: cut round whole bushes the patches had edges as a camouflage cloth)
      'float krB = texture2D( krDt, krQ.xz / 130.0, 3.0 ).b, krC = texture2D( krDt, krQ.xz / 610.0 + 0.37, 3.0 ).b, krM = ' + n(D.grm[0]) + ' + ( krB + krC - 1.0 ) * ' + n(D.grm[1]) + (D.skladi ? ' + krAw * 0.5' : '') + ';\n' +
      'float krS = smoothstep( -0.15, 0.15, krM - krA.y + ( texture2D( krDt, krF * 0.21 ).r - 0.5 ) * 0.5 ), krE = smoothstep( 0.6, 0.72, krB * 0.55 + ( 1.0 - krC ) * 0.55 ) * ( 1.0 - krS );\n' +
      'float krO = abs( fract( krQ.y / 2.4 + krC * 3.0 + krB * 1.6 ) - 0.5 ) * 2.0 * smoothstep( 0.42, 0.62, texture2D( krDt, krQ.xz / 47.0 + 0.19, 2.0 ).b );\n') +
      'vec3 krK = mix( ' + v3(D.svetlo) + ' * ( 1.0 - ' + n(D.police) + ' * smoothstep( 0.45, 0.95, krO ) * smoothstep( 0.35, 0.65, 1.0 - krC ) ) * ( 0.72 + 0.56 * ' + list + ' ), ' + v3(D.temno) + ' * ( 0.42 + krA.x * 0.72 ) * ( 0.62 + 0.76 * ' + list + ' ), krS );\n' +   // (round 10: the bushes darker than the grass between them, leaves on them: they were pale blots with a dark outline)
      'diffuseColor.rgb *= mix( vec3( 1.0 ), krK, krD * krV );\n' +
      // (round 17: near the road the same clumps of grass as on the verge (krTravTex), where the cover above is not drawn yet: the slope right behind the parapet was one smooth smear beside the sharp verge)
      (bt ? 'vec3 krTt = mix( texture2D( krTr, krF * 0.25 ).rgb, mix( texture2D( krTr, krQ.xz * 0.25 ).rgb, texture2D( krTr, mat2( 0.8, 0.6, -0.6, 0.8 ) * krQ.xz * 0.157 ).rgb, 0.45 ), smoothstep( 0.55, 0.75, krN.y / length( krN ) ) );\n' +
      'float krZe = smoothstep( 0.08, 0.2, ( max( max( vColor.r, vColor.g ), vColor.b ) - min( min( vColor.r, vColor.g ), vColor.b ) ) / max( vColor.g, 0.01 ) ), krTl = dot( krTt, vec3( 0.34 ) ), krTd = dot( diffuseColor.rgb, vec3( 0.34 ) );\n' +
      'diffuseColor.rgb = mix( diffuseColor.rgb, mix( diffuseColor.rgb, krTd * ' + v3(bt[1]) + ', ' + n(bt[4]) + ' * krV ) * mix( vec3( krTl ), krTt, krV ) * 2.0, max( krV, 0.6 * krZe ) * ( 1.0 - krLc.x ) * ( 1.0 - smoothstep( ' + n(bt[2]) + ', ' + n(bt[3]) + ', length( vPkV ) ) ) * ' + n(bt[0]) + ' );\n' : '') +
      (kind === 'tla' && D.apnenec ? 'float krL2 = krV * ' + (SK ? '( 1.0 - krMa ) * ' : '') + '( 1.0 - krLc.x ) * smoothstep( ' + n(D.apnenec[0]) + ', ' + n(D.apnenec[1]) + ', krN.y / length( krN ) );\n' +   // (round 11: the limestone through the scrub where the slope is steep: ledges and ribs down it, runnels in them. Round 15: the patterns from above on the gentler slope; from the side they smeared down it as grey streaks, 200 m)
      (lo ?   // (NIZKA: the same patterns, each side read only where it shows, the fine one only near, the runnels only where there is rock)
      'if ( krL2 > 0.01 && krHz < 0.9 ) { float krTs = smoothstep( 0.72, 0.5, krNy ), krR1 = texture2D( krDt, krQ.xz / 41.0 + krQ.y * vec2( 0.013, 0.009 ), 1.0 ).b, krR3 = krG.g; vec2 krO1 = krQ.xz * 0.12, krO2 = vec2( krF.x * 0.17, krF.y * 0.09 ), krO3 = krQ.xz * 0.33;\n' +
      'if ( krTs < 1.0 && krBl > 0.0 ) krR3 = mix( mix( 0.5, texture2D( krDt, krO3 ).g, krBl ), krG.g, krTs );\n' +
      'float krR = smoothstep( ' + n(D.apnenec[2]) + ', ' + n(D.apnenec[2] + 0.42) + ', krR1 * 0.7 + krR3 * 0.3 + ( krL2 - 1.0 ) * 0.2 ) * krL2 * 1.15;\n' +
      'if ( krR > 0.0 ) { float krR2 = 0.0; if ( krTs < 1.0 ) krR2 += texture2D( krDt, krO1 ).g * ( 1.0 - krTs ); if ( krTs > 0.0 ) krR2 += texture2D( krDt, krO2 ).g * krTs;\n' +
      'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.kamen) + ' * ( 0.4 + krR2 * 0.7 + krR3 * 0.5 ), min( krR, 1.0 ) * 0.9 ); } }\n' :
      'if ( krL2 > 0.01 ) { float krTs = smoothstep( 0.72, 0.5, krN.y / length( krN ) ), krR1 = texture2D( krDt, krQ.xz / 41.0 + krQ.y * vec2( 0.013, 0.009 ), 1.0 ).b, krR2 = mix( texture2D( krDt, krQ.xz * 0.12 ).g, texture2D( krDt, vec2( krF.x * 0.17, krF.y * 0.09 ) ).g, krTs ), krR3 = mix( texture2D( krDt, krQ.xz * 0.33 ).g, texture2D( krDt, krF * 0.33 ).g, krTs );\n' +
      'float krR = smoothstep( ' + n(D.apnenec[2]) + ', ' + n(D.apnenec[2] + 0.42) + ', krR1 * 0.7 + krR3 * 0.3 + ( krL2 - 1.0 ) * 0.2 ) * krL2 * 1.15;\n' +
      'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.kamen) + ' * ( 0.4 + krR2 * 0.7 + krR3 * 0.5 ), min( krR, 1.0 ) * 0.9 ); }\n') : '') +
      'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.prst) + ' * dot( diffuseColor.rgb, vec3( 0.75, 0.75, 0.75 ) ), krE * krV * krD * 0.8 );\n' +
      (SK ? 'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.skladi[3]) + ' * krMr * ( 1.0 - 0.42 * krMoP.x ), krMk * krMa * 0.9 );\n' : '') +
      'float krU2 = ( 1.0 - krV ) * ( 1.0 - krLc.x ) * smoothstep( 0.9, 0.6, krN.y / length( krN ) );\n' +   // (round 10: the bare steep ground weathered as the limestone, runnels down it; it was one smooth tone)
      'float krSt = smoothstep( 0.66, 0.46, krN.y / length( krN ) );\n' +   // (the side view's patterns only where it is steep; on the gentler part of the bank they smeared into marble, there the same from above: 2600 m)
      (lo ?   // (NIZKA: one read for the stone and the grass's edge in it instead of seven, each side only where it shows; what the mist takes keeps the mean tone)
      'if ( krU2 > 0.01 ) { vec2 krY1 = krQ.xz * 0.16, krY2 = krF * 0.16, krY3 = vec2( krF.x * 0.27, krF.y * 0.07 ), krY4 = krQ.xz / 19.0 + 0.41, krY5 = krF / 31.0 + 0.41, krY6 = krF / 53.0; vec3 krWs = vec3( 0.5 ); float krZl = 0.5, krBlz = step( krHz, 0.9 );\n' +
      'if ( krBlz > 0.0 ) { krWs = vec3( 0.0 ); krZl = 0.0; if ( krSt < 1.0 ) { vec3 krWa = texture2D( krDt, krY1 ).rgb; krWs += krWa * ( 1.0 - krSt ); krZl += krWa.g * ( 1.0 - krSt ); }\n' +
      'if ( krSt > 0.0 ) { krWs += texture2D( krDt, krY2 ).rgb * krSt; krZl += texture2D( krDt, krY3 ).g * krSt; } }\n' +
      'diffuseColor.rgb *= 1.0 + ( krZl - 0.5 ) * 1.06 * krU2;\n' +
      (D.police13 ? 'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.police13[2]) + ' * ( 0.7 + 0.6 * krWs.g ), krU2 * 0.65 );\n' +
      'float krTr = 0.0, krW2 = krWs.r; if ( krBlz > 0.0 && krSt < 1.0 ) krTr = 0.6 * smoothstep( 0.3, 0.85, texture2D( krDt, krY4, 1.0 ).b + ( krW2 - 0.5 ) * 0.25 ) * ( 1.0 - krSt ); else krTr = 0.17 * ( 1.0 - krSt );\n' +
      'if ( krBlz > 0.0 && krSt > 0.0 ) { float krW1 = texture2D( krDt, krY6, 1.0 ).b, krLg = fract( krQ.y / ' + n(D.police13[0]) + ' + krW1 * 1.7 + krF.x / 160.0 ), krStik = smoothstep( 0.0, 0.07, krLg ) * smoothstep( 1.0, 0.9, krLg ), krRn = smoothstep( 0.62, 0.4, texture2D( krDt, vec2( krF.x / 7.0 + krW1, krF.y / 48.0 ) ).b );\n' +
      'diffuseColor.rgb *= mix( 1.0, ( 0.5 + 0.5 * krStik ) * ( 0.86 + 0.34 * krLg ) * ( 0.72 + 0.34 * krRn ), krU2 * krSt ); float krPv = smoothstep( 0.62, 0.8, krLg + ( krW2 - 0.5 ) * 0.5 );\n' +
      'if ( krPv > 0.0 ) krTr += krPv * smoothstep( 0.42, 0.6, texture2D( krDt, krY5, 1.0 ).b + ( krW2 - 0.5 ) * 0.4 ) * krSt; } else { diffuseColor.rgb *= mix( 1.0, 0.86, krU2 * krSt ); krTr += 0.2 * krSt; }\n' +
      'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.police13[1]) + ' * ( 0.5 + krW2 ), krTr * krU2 * 0.85 );' : '') + ' }' :
      'float krAu = 0.5; if ( krU2 > 0.01 ) { krAu = mix( texture2D( krAp, krQ.xz / 8.0 ).r, texture2D( krAp, krF / 8.0 ).r, krSt ); diffuseColor.rgb *= mix( 1.0, ( 0.5 + krAu ) * ( 0.55 + 0.9 * mix( texture2D( krAp, krQ.xz / 31.0 + 0.3 ).r, texture2D( krAp, krF / vec2( 27.0, 37.0 ) + 0.3 ).r, krSt ) ), krU2 ); }' +
      (D.police13 ? '\nif ( krU2 > 0.01 ) { float krW1 = texture2D( krDt, krF / 53.0, 1.0 ).b, krW2 = mix( texture2D( krDt, krQ.xz * 0.23 ).r, texture2D( krDt, krF * 0.23 ).r, krSt ), krLg = fract( krQ.y / ' + n(D.police13[0]) + ' + krW1 * 1.7 + krF.x / 160.0 );\n' +   // (round 13: the bare steep in the limestone's beds: a dark joint under each, its face lit towards its top, grass on the ledges, here and there; it was one flat plane)
      'float krStik = smoothstep( 0.0, 0.07, krLg ) * smoothstep( 1.0, 0.9, krLg ), krRn = smoothstep( 0.62, 0.4, texture2D( krDt, vec2( krF.x / 7.0 + krW1, krF.y / 48.0 ) ).b );\n' +
      'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.police13[2]) + ' * ( 0.3 + 1.4 * krAu ), krU2 * 0.65 );\ndiffuseColor.rgb *= mix( 1.0, ( 0.5 + 0.5 * krStik ) * ( 0.86 + 0.34 * krLg ) * ( 0.72 + 0.34 * krRn ), krU2 * krSt );\n' +
      'float krTr = mix( 0.6 * smoothstep( 0.3, 0.85, texture2D( krDt, krQ.xz / 19.0 + 0.41, 1.0 ).b + ( krW2 - 0.5 ) * 0.25 ), smoothstep( 0.62, 0.8, krLg + ( krW2 - 0.5 ) * 0.5 ) * smoothstep( 0.42, 0.6, texture2D( krDt, krF / 31.0 + 0.41, 1.0 ).b + ( krW2 - 0.5 ) * 0.4 ), krSt );\n' +
      'diffuseColor.rgb = mix( diffuseColor.rgb, ' + v3(D.police13[1]) + ' * ( 0.5 + krW2 ), krTr * krU2 * 0.85 ); }' : ''))) +
      (kt ? '\nvec2 krKu = ( krQ.xz + ( krA - 0.5 ) * 14.0 - krKb.xy ) * krKb.zw; vec3 krKc = texture2D( krKan, vec2( krKu.x, 1.0 - krKu.y ) ).rgb;\n' +
        'float krKw = krKo * ( 1.0 - krLc.x ) * smoothstep( 0.0, 0.06, krKu.x ) * smoothstep( 1.0, 0.94, krKu.x ) * smoothstep( 0.0, 0.05, krKu.y ) * smoothstep( 1.0, 0.95, krKu.y );\n' +
        'float krKg = smoothstep( 0.02, 0.07, krKc.g - max( krKc.r, krKc.b ) );\n' +
        // (round 18: the map's brightness is evened first: the scrub's dark green was one flat sheet, the grass pale clouds. The light too: the relief is in the map already, a second shading by the grid's
      // 150 m facets made lit cones; krLr the light of an open slope, so dusk and night stay as dark as they are)
      'float krKl = max( dot( krKc, vec3( 0.3, 0.55, 0.15 ) ), 0.02 ); krKc *= mix( pow( krKl / 0.25, ' + n(LK.kanjon[6][2]) + ' ), pow( ' + n(LK.kanjon[6][3]) + ' / krKl, 0.45 ), krKg );\n' +
        KRHUE +
      'float krLd = dot( vLightFront, vec3( 0.3333 ) ), krLi = dot( vIndirectFront, vec3( 0.3333 ) ), krLr = dot( ambientLightColor, vec3( 0.3333 ) );\n#if NUM_DIR_LIGHTS > 0\nkrLr += 0.6 * dot( directionalLights[ 0 ].color, vec3( 0.3333 ) );\n#endif\n' +
      '#if NUM_HEMI_LIGHTS > 0\nkrLr += dot( hemisphereLights[ 0 ].skyColor + hemisphereLights[ 0 ].groundColor, vec3( 0.16667 ) );\n#endif\nkrLr = max( krLr * 2.6, 0.01 );\n' +
      'vec3 krLk = mix( vec3( 1.0 ), pow( krLr / max( krLd + krLi, krLr * 0.1 ), 0.65 ) * mix( vec3( 1.2, 0.98, 0.84 ), vec3( 1.0 ), smoothstep( 0.0, 0.6, krLd / max( krLd + krLi, 0.01 ) ) ), krKg );\n' +
      (nz ? 'vec2 krZn = texture2D( krGt, krW / 48.0 ).rg;\nkrKc *= krLk * 1.38 * mix( vec3( 1.0 ), mix( vec3( 1.04, 1.01, 0.84 ), vec3( 0.6, 0.68, 0.51 ) * ( 0.55 + 0.75 * krZn.r ), 1.0 - smoothstep( 0.25, 0.6, krZn.g + 0.42 - 0.62 * krS ) ), krKg );\n' :   // (NIZKA has not that lift: a little lighter by itself)
      // (the gullies: the tile's rows follow the slope's fall, its columns the contour, of the eight directions the two nearest; the scrub stands in the channels and in patches, from near by whole bushes)
      'float krKn = 1.0 - smoothstep( ' + n(LK.kanjon[6][1]) + ', ' + n(LK.kanjon[6][0]) + ', vKrB.y ), krKm = smoothstep( 0.4, 0.62, texture2D( krDt, krW / 46.0 ).b * 0.5 + texture2D( krDt, krW / 173.0 + 0.3 ).b * 0.5 );\n' +
      'float krAn = atan( vKrNn.z, vKrNn.x ) / 0.7853982, krAe = 2.0 * floor( krAn * 0.5 + 0.5 ), krAo = 2.0 * floor( krAn * 0.5 ) + 1.0, krAw = smoothstep( 0.35, 0.65, 1.0 - abs( krAn - krAe ) );\n' +
      'vec2 krDe = vec2( -sin( krAe * 0.7853982 ), cos( krAe * 0.7853982 ) ), krDo = vec2( -sin( krAo * 0.7853982 ), cos( krAo * 0.7853982 ) );\n' +
      'float krZw = ( texture2D( krDt, krW / 900.0, 4.0 ).b - 0.5 ) * 0.1, krZg = mix( 0.3, 0.85, krKm );\n' +   // (small gullies in wide ones; both wander, in places the small ones hardly show)
      'vec2 krZa = krGs( vec2( dot( krQ.xz, krDe ) / ' + n(ZL[0]) + ' + krZw, - krQ.y / ' + n(ZL[1]) + ' ), krZg ), krZb = krGs( vec2( dot( krQ.xz, krDo ) / ' + n(ZL[0]) + ' + 0.37 + krZw, 0.21 - krQ.y / ' + n(ZL[1]) + ' ), krZg );\n' +
      'float krZs = 1.0 - smoothstep( 0.8, 0.94, vKrNy ), krZr = mix( 0.5, mix( krZb.x, krZa.x, krAw ), krZs );\n' +
      'float krZu = mix( ( krZb.y - 0.5 ) * dot( krDo, vec2( 0.825, -0.566 ) ), ( krZa.y - 0.5 ) * dot( krDe, vec2( 0.825, -0.566 ) ), krAw ) * krZs;\n' +
      'vec2 krZk = vec2( dot( krQ.xz, krDe ), - krQ.y * 1.25 ), krZq = vec2( dot( krQ.xz, krDo ) + 37.0, - krQ.y * 1.25 );\n' +   // (metres along the contour and up the slope)
      'vec2 krZn = mix( texture2D( krGt, krW / ' + n(ZL[11]) + ' ).rg, mix( texture2D( krGt, krZq / ' + n(ZL[11]) + ' ).rg, texture2D( krGt, krZk / ' + n(ZL[11]) + ' ).rg, krAw ), krZs ); float krBs = mix( 0.35, 0.16, krKn ), krBd = clamp( ' + n(ZL[10]) + ' + ( 0.5 - krZr ) * ' + n(ZL[2]) + ' + ( krKm - 0.5 ) * ' + n(ZL[3]) + ' + ' + n(ZL[9]) + ' * smoothstep( 0.5, 0.95, 1.0 - abs( dot( normalize( cameraPosition - krQ ), normalize( vKrNn ) ) ) ), 0.0, 1.0 ), krBu = 1.0 - smoothstep( krBd - krBs, krBd + krBs, krZn.g );\n' +
      'if ( krKw > 0.0 ) krMl = mix( dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), dot( krKc * krLk, vec3( 0.299, 0.587, 0.114 ) ) * 0.9, krKw );\n' +
      'krKc *= krLk * mix( vec3( mix( 1.0, mix( 0.86, 1.14, texture2D( krDt, krW / 31.0 ).g ), krKn ) ), mix( ' + v3(ZL[8]) + ', mix( ' + v3(ZL[4]) + ' * mix( vec3( 1.04, 1.0, 0.9 ), vec3( 0.94, 1.02, 0.96 ), krKm ) * ( 1.0 + 0.24 * krKn * ( texture2D( krDt, krZk / 6.0 ).b - 0.5 ) ), ' + v3(ZL[5]) + ' * ( 0.35 + 0.9 * krZn.r ), krBu ), mix( 0.6, 0.85, krKn ) ), krKg );\n' +
      'krKc *= clamp( 1.0 - ' + n(ZL[6]) + ' * krZu, 0.6, 1.35 ) * ( 1.0 + ' + n(ZL[7]) + ' * ( min( krZr, 0.6 ) - 0.5 ) );\n') +
      // (the roads on the far slopes: the pale surface and, just above it, the cut in the slope)
      (U.krCe ? 'vec2 krCu = ( krQ.xz - krKb.xy ) * krKb.zw, krCv = texture2D( krCe, krCu ).ra; float krCm = krCv.x, krSn = smoothstep( 0.55, 0.8, krCv.y ), krBa = smoothstep( 0.1, 0.3, krCv.y ) * ( 1.0 - krSn ), krCh = texture2D( krCe, krCu + normalize( vKrNn.xz + 1e-4 ) * 9.0 * krKb.zw, 1.0 ).r;\n' + (nz ? '' : 'krCm = mix( krCm, smoothstep( 0.25, 0.7, krCm ), krKn );\n') +
      'float krZ2 = pow( krLr / max( krLd + krLi, krLr * 0.1 ), 0.65 );\nkrKc = mix( mix( krKc, vec3( 0.34, 0.31, 0.25 ), 0.55 * krCh * ( 1.0 - krCm ) ), vec3( 0.33, 0.328, 0.32 ) * krZ2, krCm * 0.92 );\n' +
'krKc = mix( mix( krKc, vec3( 0.45, 0.44, 0.39 ) * krZ2, krBa * 0.8 ), ' + (nz ? 'vec3( 0.16, 0.34, 0.29 )' : 'mix( vec3( 0.21, 0.41, 0.345 ), vec3( 0.13, 0.305, 0.26 ), smoothstep( 0.55, 0.95, texture2D( krCe, krCu, 3.0 ).a ) )') + ' * krZ2, krSn * 0.95 );\nkrBb = vec4( mix( vec3( 0.52 ), vec3( 0.26, 0.42, 0.4 ), step( krCm, krSn ) ), max( krCm * 0.5, krSn * 0.9 ) * krKw );\n' +
      (nz ? '' : 'if ( krMl >= 0.0 ) krMl = mix( krMl, 0.33, max( krCm, max( krSn, krBa * 0.75 ) ) * krKw );\n') : '') +
      'diffuseColor.rgb = mix( diffuseColor.rgb, krKc, krKw );' : '') +
      // (round 17: the ground's own tiles end 95-110 m from the road; towards that end they take the canyon's map, or its dark green began at a line)
      (ko ? '\n#ifdef USE_FOG\nfloat krFo = krKo * ( 1.0 - krLc.x ) * smoothstep( ' + n(LK.kanjon[7][0]) + ', ' + n(LK.kanjon[7][1]) + ', smoothstep( fogNear, fogFar, vPkV.z ) );\n' +
        'if ( krFo > 0.0 ) { vec2 krKu = ( krQ.xz + ( krA - 0.5 ) * 14.0 - krKb.xy ) * krKb.zw; vec3 krKc = texture2D( krKan, vec2( krKu.x, 1.0 - krKu.y ) ).rgb;\n' +
        'krFo *= step( 0.0, krKu.x ) * step( krKu.x, 1.0 ) * step( 0.0, krKu.y ) * step( krKu.y, 1.0 ); float krKg = smoothstep( 0.02, 0.07, krKc.g - max( krKc.r, krKc.b ) ), krKl = max( dot( krKc, vec3( 0.3, 0.55, 0.15 ) ), 0.02 );\n' +
        'krKc *= mix( pow( krKl / 0.25, ' + n(LK.kanjon[6][2]) + ' ), pow( ' + n(LK.kanjon[6][3]) + ' / krKl, 0.45 ), krKg );\n' +
        KRHUE +
        'vec2 krW = krQ.xz + krQ.y * vec2( 0.6, 0.5 ), krZn = texture2D( krGt, krW / ' + n(ZL[11]) + ' ).rg; float krBd = clamp( ' + n(ZL[10]) + ' + ( smoothstep( 0.4, 0.62, texture2D( krDt, krW / 46.0 ).b * 0.5 + texture2D( krDt, krW / 173.0 + 0.3 ).b * 0.5 ) - 0.5 ) * ' + n(ZL[3]) + ', 0.0, 1.0 );\n' +
        'krMl = mix( dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ), dot( krKc, vec3( 0.299, 0.587, 0.114 ) ) * 0.9, krFo * ' + n(LK.kanjon[7][2]) + ' );\n' +
        'krKc *= mix( vec3( 1.0 ), mix( ' + v3(ZL[8]) + ', mix( ' + v3(ZL[4]) + ', ' + v3(ZL[5]) + ' * ( 0.35 + 0.9 * krZn.r ), 1.0 - smoothstep( krBd - 0.16, krBd + 0.16, krZn.g ) ), 0.85 ), krKg );\n' +
        'diffuseColor.rgb = mix( diffuseColor.rgb, krKc, krFo * ' + n(LK.kanjon[7][2]) + ' ); }\n' +
        // (the far plane cut the terraces in a saw's teeth, pale against the far view: before it they and the ground take its colour and its scrub, and the terraces run out along it; the depth is vPkV.z, see pkGroundMat)
        (kind === 'terase' ? 'if ( vPkV.z > fogFar - 12.0 && texture2D( krGt, ( krQ.xz + krQ.y * vec2( 0.6, 0.5 ) ) / 230.0 ).g * 0.8 + 0.1 < smoothstep( fogFar - 12.0, fogFar + 33.0, vPkV.z ) ) discard;\n' : '') + '#endif' : '') +
      '\nif ( krLc.x > 0.0 ) diffuseColor.rgb = mix( mix( krP, vec3( 0.7, 0.74, 0.8 ) * ( 0.85 + krA.x * 0.3 ), krV * 0.85 ), vec3( 0.4, 0.41, 0.38 ) * ( 0.5 + krA.x ), krS * krD * krV * ' + (far ? '0.35' : '0.8') + ' );' + (kt && U.krCe ? '\ndiffuseColor.rgb = mix( diffuseColor.rgb, krBb.rgb, krBb.a * krLc.x );' : '') +
      (kind === 'terase' ? '\nif ( vKrZ > 0.01' + vid + ' ) { ' + (lo ? 'vec4 krT1 = texture2D( krDt, krF * 0.36 ); float krT = krT1.b * 0.5 + texture2D( krDt, krF * 0.06 ).b * 0.5, krH = krT1.r;\n' :
      'float krT = texture2D( krDt, krF * 0.31 ).b * 0.5 + texture2D( krDt, krF * 0.06 ).b * 0.5, krH = texture2D( krDt, krF * 0.42 ).r;\n' +
      'vec2 krKm = vec2( krF.x * 2.1 + krH * 0.25, krF.y * 3.9 + krH * 0.3 ); krKm.x += 0.5 * mod( floor( krKm.y ), 2.0 ) + 0.3 * sin( floor( krKm.y ) * 2.7 ); vec2 krKi = floor( krKm ), krKf = abs( krKm - krKi - 0.5 );\n' +
      'float krKt = fract( sin( dot( krKi, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ), krKr = 1.0 - smoothstep( 0.36, 0.5, max( krKf.x * 0.94, krKf.y ) );\n' +
      'diffuseColor.rgb *= mix( 1.0, ( 0.72 + 0.62 * krKt ) * ( 0.42 + 0.66 * krKr ), ( 1.0 - krD ) * smoothstep( 0.15, 0.85, vKrZ ) );\n') +
      'float krZ = 1.0 - smoothstep( ' + n(D.zid[0]) + ', ' + n(D.zid[1]) + ', krT );\ndiffuseColor.rgb = mix( diffuseColor.rgb, mix( diffuseColor.rgb * ( 0.45 + krH * 1.1 ), ( krLc.x > 0.0 ? vec3( 0.74, 0.78, 0.84 ) : krLc.y > 0.0 ? vec3( 0.4, 0.36, 0.2 ) : ' + v3(D.zel) + ' ) * ( 0.55 + krH * 0.9 ), max( krZ, 0.12 ) ), min( vKrZ, 1.0 ) ); }' : '');
    m.onBeforeCompile = (sh, r) => { prev.call(m, sh, r); sh.uniforms.krDt = { value: krDetTex() }; sh.uniforms.krGt = { value: krGrmTex() }; if (!far && !nz) sh.uniforms.krAp = { value: krApTex() }; if (bt) sh.uniforms.krTr = { value: krTravTex() }; sh.uniforms.krLc = U.krLc; sh.uniforms.krMoP = krMokro(); if (kt || ko) for (const k of ['krKan', 'krKo', 'krKb']) sh.uniforms[k] = U[k]; if (kt && U.krCe) sh.uniforms.krCe = U.krCe; if (kt && !nz) sh.uniforms.krGrp = { value: krZlTex() };
      if (!far) sh.fragmentShader = krMegF(sh.fragmentShader);
      if (far) sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 kr0;\nvarying vec3 vKr0;\nvarying float vKrNy;\nvarying vec3 vKrNn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKr0 = kr0;\nvKrNy = abs( normal.y );\nvKrNn = normal;');
      if (rb) { sh.uniforms.krFg = U.krFg; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float krRb;\nvarying vec2 vKrB;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKrB = vec2( krRb, -( viewMatrix * vec4( kr0, 1.0 ) ).z );');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 krFg;\nvarying vec2 vKrB;').replace('uHz, vHz )', 'uHz, max( vHz, vKrB.x * ' + krMeg('smoothstep( krFg.x, krFg.y, vKrB.y )') + ' ) )'); }   // (the far view beside the ground's own tiles in the same fog as they are, by its true distance: a stepped pale edge lay across the canyon at 2600 m)
      if (kind === 'terase') sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float krZid;\nvarying float vKrZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKrZ = krZid;');   // (krZid: the terraces' walls, 0 on their floors)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D krDt;\nuniform sampler2D krGt;\n' + (bt ? 'uniform sampler2D krTr;\n' : '') + 'uniform vec2 krLc;\nuniform vec4 krMoP;\n' + (far || nz ? '' : 'uniform sampler2D krAp;\n') + (kt || ko ? 'uniform sampler2D krKan;\nuniform float krKo;\nuniform vec4 krKb;\n' : '') + (kt && U.krCe ? 'uniform sampler2D krCe;\nvec4 krBb = vec4( 0.0 );\n' : '') + (ko ? 'float krMl = -1.0;\n' : '') + (kt && !nz ? 'uniform sampler2D krGrp;\nfloat krMl = -1.0;\nvec2 krGs( vec2 p, float k ) { return clamp( 0.5 + ( texture2D( krGrp, p ).rg - 0.5 ) * k + ( texture2D( krGrp, p * vec2( 0.31, 0.37 ) + vec2( 0.43, 0.17 ) ).rg - 0.5 ) * 0.85, 0.0, 1.0 ); }\n' : '') + (far ? 'varying vec3 vKr0;\nvarying float vKrNy;\nvarying vec3 vKrNn;\n' : kind === 'terase' ? 'varying float vKrZ;\n' : '')).replace('#include <color_fragment>', '#include <color_fragment>\n{ ' + G + ' }');
      // (round 22: the ground's own tiles and the terraces lift by the mean too where they take the canyon's map, or the shared floor levelled their scrub with the grass and the slope read as one smooth green)
      if ((kt && !nz) || ko) sh.fragmentShader = sh.fragmentShader.replace(KRDVIG, '$1\n#if defined( SV_LAM ) && ! defined( SV_LOW )\nif ( uSvF > 0.0 ) { float krMm = ( krMl < 0.0 ? dot( diffuseColor.rgb, vec3( 0.299, 0.587, 0.114 ) ) : krMl ) + 0.002, krMo = krMm * krMm; diffuseColor.rgb = ( diffuseColor.rgb + 0.002 ) * ( sqrt( sqrt( krMo * krMo + uSvF ) ) / krMm ); }\n#endif');
      if (nz) {   // (NIZKA: the widest patches, hundreds of metres across, read at the mesh's corners instead of at every point; a phone that cannot read a picture there reads it as before)
        const w0 = far ? '( kr0.xz + kr0.y * vec2( 0.6, 0.5 ) ) / ' : 'uv * 10.0 / ', [a, b] = far ? ['700.0', '1900.0'] : ['130.0', '610.0'], og = !!(r && r.capabilities && r.capabilities.maxVertexTextures > 0), q = far ? 'krW / ' : 'krQ.xz / ';
        let f = sh.fragmentShader.replace('KRSRED', og ? 'vKrC.x' : 'texture2D( krDt, ' + q + a + ', 3.0 ).b').replace('KRVELIK', og ? 'vKrC.y' : 'texture2D( krDt, ' + q + b + ' + 0.37, 3.0 ).b');
        if (og) { f = f.replace('#include <common>', '#include <common>\nvarying vec2 vKrC;');
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform sampler2D krDt;\nvarying vec2 vKrC;\n#if __VERSION__ >= 300\n#define krBeri textureLod\n#else\n#define krBeri texture2DLod\n#endif')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nvKrC = vec2( krBeri( krDt, ' + w0 + a + ', 4.0 ).b, krBeri( krDt, ' + w0 + b + ' + 0.37, 3.0 ).b );'); }
        if (lo) { const mn = f.match(/0\.57 \) \)\.r \/ ([\d.]+)/);   // (the grit: finer than a pixel further off, its mean there; the ~58 m copy of it stays)
          if (mn) for (const [a, b] of [['vec4 pkT = texture2D( map, vUv );', 'float krBm = 1.0 - smoothstep( 70.0, 110.0, pkDl ); vec4 pkT = vec4( ' + mn[1] + ' ); if ( krBm > 0.0 ) pkT = mix( pkT, texture2D( map, vUv ), krBm );'],
            ['if ( pkSt > 0.01 ) {', 'if ( pkSt * krBm > 0.0 ) {'], ['0.25 ), pkSt );', '0.25 ), pkSt * krBm );']]) { if (f.indexOf(a) < 0) console.warn('mapileng, NIZKA: ' + a.slice(0, 60)); f = f.replace(a, b); } }
        sh.fragmentShader = f; }
      if (!far) sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', '#if NUM_DIR_LIGHTS > 0\n{ vec3 krSo = directionalLights[ 0 ].color; ' +   // (round 10: the light the sunlit valley throws back on the ground turned from the sun: the steep at 2200 m and the terraces' walls were near black)
        'float krNL = dot( normalize( vPkN ), directionalLights[ 0 ].direction ); outgoingLight -= reflectedLight.directDiffuse * smoothstep( 0.38, 0.04, krNL );\n' +   // (the grazing sun fades out before the ground's own shadow begins: its edge ran along the mesh's crease, a black wedge)
        'outgoingLight += reflectedLight.indirectDiffuse * mix( vec3( 0.62, 0.55, 0.38 ), vec3( 0.12 ), krLc.x ) * smoothstep( 0.45, -0.15, krNL ) * ' + KRSON + '; }\n#endif\n' + KRZAR + '#include <envmap_fragment>'); };
    m.customProgramCacheKey = () => key + '|kp-' + kind + (nz ? 'n' : '') + (bt ? 't' : '') + (rb ? '|r' : '') + (kt ? '|k' : '') + (ko ? '|o' : ''); return m;
  }
  function krConcTex() {   // the concrete road (lines.concrete: Banaue's) in place of the asphalt: its slabs light grey, a fine grain, faint stains and a few
    // hairline cracks, a joint across it every 4 m (the road's uv: a repeat every 8 m along v); made once and kept, as the boards' atlases
    if (kCTex) return kCTex;
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(8642);
    x.fillStyle = '#bebbb2'; x.fillRect(0, 0, S, S);
    for (let q = 0; q < 7000; q++) { x.fillStyle = r() < 0.5 ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.07)'; x.fillRect(r() * S, r() * S, 1 + r() * 1.5, 1 + r() * 1.5); }
    for (let q = 0; q < 16; q++) { x.fillStyle = r() < 0.7 ? 'rgba(46,42,36,0.06)' : 'rgba(255,255,255,0.06)'; x.beginPath(); x.ellipse(r() * S, r() * S, 10 + r() * 34, 6 + r() * 20, r() * 3, 0, TAU); x.fill(); }
    x.strokeStyle = 'rgba(52,49,44,0.45)'; x.lineWidth = 1;
    for (let q = 0; q < 5; q++) { let px = r() * S, py = r() * S; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < 6; k++) { px += (r() - 0.5) * 30; py += (r() - 0.3) * 14; x.lineTo(px, py); } x.stroke(); }
    x.fillStyle = 'rgba(48,46,42,0.8)'; for (const v of [0, S / 2]) x.fillRect(0, v, S, 2);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (kCTex = t);
  }
  // (LK.kanjon: [0..2] the far view's tint near the road, [3] the most haze there, [4] the most fog on the ground's tiles and on the far view beside them, [5] the haze far off,
  // [6] how near the map gets its finer texture, how much of its contrast stays on the bare ground, and the brightness its green is drawn to, [7] from which share of the fog the
  // tiles take the map's colours, and how much of them, [8] the slopes' gullies and scrub: the gullies' tile in metres (along the slope, in height), how much the scrub gathers in
  // them and in patches, the tints of the grass and of the scrub, the relief's light, how much darker the channels are, the tint at the tiles' end, how the scrub closes up seen along the slope)
  // the canyon's far side from above (def.kanjon: an aerial picture of 10 m a point, kept in the track's own file) for the far view's shader; one for all builds.
  // Until the browser has read it (and in Node) krKo is 0 and the far view keeps its plain colours
  let krKanT = null;
  // The roads on the far slopes, drawn from above into a mask over the canyon's map: this track's own road and the OSM roads and paths that can be seen from it.
  let krPotiT = null;
  function krPoti(K, T) {
    if (krPotiT) return krPotiT;
    const n = LOD.tier === 0 ? 512 : 1024, c = document.createElement('canvas'), sx = n / (K.x1 - K.x0), sz = n / (K.z1 - K.z0); c.width = c.height = n;
    const g = c.getContext('2d'), line = (w, p) => { g.lineWidth = w; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
    g.fillStyle = '#000'; g.fillRect(0, 0, n, n); g.setTransform(sx, 0, 0, sz, -K.x0 * sx, -K.z0 * sz); g.strokeStyle = '#fff'; g.lineJoin = g.lineCap = 'round';
    const own = []; for (let i = 0; i < T.N; i += 4) own.push(T.px[i], T.pz[i]);
    g.globalCompositeOperation = 'lighten'; g.strokeStyle = '#f00'; line(8, own); for (const [w, ...p] of K.poti) line(w, p);
    const R = K.reka || [], n3 = R.length / 3, O = [];   // (green: the river; its gravel at 0.38, a thin strip that widens to a bar on the inside of every bend)
    for (let i = 0; i < n3; i++) {
      const a = Math.max(0, i - 2) * 3, b = Math.min(n3 - 1, i + 2) * 3, c = i * 3, ux = R[c] - R[a], uz = R[c + 1] - R[a + 1], vx = R[b] - R[c], vz = R[b + 1] - R[c + 1];
      const q = clamp((ux * vz - uz * vx) / Math.max(1, Math.hypot(ux, uz) * Math.hypot(vx, vz)) * 45, -20, 20), dx = ux + vx, dz = uz + vz, l = Math.hypot(dx, dz) || 1;
      O.push([R[c] - dz / l * q, R[c + 1] + dx / l * q, R[c + 2] + 9 + Math.abs(q)]);
    }
    g.strokeStyle = '#006000'; for (let i = 0; i + 1 < n3; i++) line((O[i][2] + O[i + 1][2]) / 2, [O[i][0], O[i][1], O[i + 1][0], O[i + 1][1]]);
    g.strokeStyle = '#00ff00'; for (let i = 0; i + 5 < R.length; i += 3) line((R[i + 2] + R[i + 5]) / 2, [R[i], R[i + 1], R[i + 3], R[i + 4]]);
    const d = g.getImageData(0, 0, n, n).data, a = new Uint8Array(n * n * 2); for (let i = 0; i < n * n; i++) { a[i * 2] = d[i * 4]; a[i * 2 + 1] = d[i * 4 + 1]; }
    krPotiT = new THREE.DataTexture(a, n, n, THREE.LuminanceAlphaFormat); krPotiT.generateMipmaps = true; krPotiT.minFilter = THREE.LinearMipmapLinearFilter; krPotiT.magFilter = THREE.LinearFilter; krPotiT.anisotropy = 4; krPotiT.needsUpdate = true;
    return krPotiT;
  }
  function krKanjon(K, U, T) {
    if (!K || typeof Image === 'undefined') return;
    if (!krKanT) { const im = new Image(); krKanT = new THREE.Texture(im); krKanT.anisotropy = 4; im.onload = () => { krKanT.needsUpdate = true; }; im.src = K.img; }
    U.krKan = { value: krKanT }; U.krKo = { get value() { return krKanT.version ? 1 : 0; } }; U.krKb = { value: new THREE.Vector4(K.x0, K.z0, 1 / (K.x1 - K.x0), 1 / (K.z1 - K.z0)) }; if (K.poti) U.krCe = { value: krPoti(K, T) };
  }
  function krPot(geo, m, E, L) {   // an unpaved lane's edge (round 18): not a ruled line, the gravel runs out in tongues 0.2-0.8 m deep and the grass comes in between; E: [first vertex, end, path, half width drawn, metres over which its end thins out into the grass]
    const P = geo.attributes.position, A = new Float32Array(P.count * 2); for (let v = 0; v < P.count; v++) A[v * 2 + 1] = 99;
    for (const [v0, v1, S, h, tp] of E) { const C = [0]; for (let k = 1; k < S.length; k++) C.push(C[k - 1] + Math.hypot(S[k][0] - S[k - 1][0], S[k][1] - S[k - 1][1]));
      for (let v = v0; v < v1; v++) { const x = P.getX(v), z = P.getZ(v); let d = 1e9, o = 0, a = 0;
      for (let k = 0; k + 1 < S.length; k++) { const [ax, az] = S[k], ux = S[k + 1][0] - ax, uz = S[k + 1][1] - az, l2 = ux * ux + uz * uz || 1, t = clamp(((x - ax) * ux + (z - az) * uz) / l2, 0, 1), q = Math.hypot(x - ax - ux * t, z - az - uz * t);
        if (q < d) { d = q; a = C[k] + (C[k + 1] - C[k]) * t; o = ux * (z - az) - uz * (x - ax) < 0 ? -q : q; } }
      A[v * 2] = o; A[v * 2 + 1] = tp ? Math.min(h, (C[S.length - 1] - a) / tp * (h + 0.3) - 0.3) : h; } }   // (signed, so it runs through 0 in the middle of a piece whose corners lie on both edges)
    geo.setAttribute('krE', new THREE.BufferAttribute(A, 2));
    krPotS(m, false, L);
  }
  function krPotS(m, trak, L) {   // (trak: a side road's strip, its edge grown over, nothing cut away: under it there is no ground)
    m.onBeforeCompile = (sh) => { sh.uniforms.krDt = { value: krDetTex() }; sh.uniforms.krLc = L;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 krE;\nvarying vec4 vKrE;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKrE = vec4( krE, position.xz );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D krDt;\nuniform vec2 krLc;\nvarying vec4 vKrE;').replace('#include <color_fragment>', '#include <color_fragment>\n' +
        'if ( vKrE.y < 50.0 ) { float krA = texture2D( krDt, vKrE.zw * 0.07 ).b, krB = texture2D( krDt, vKrE.zw * 0.31 + 0.3 ).r, krO = vKrE.y - abs( vKrE.x ) - ' + (trak ? '0.75 * krA - 0.3 * ( krB - 0.5 )' : '0.9 * krA - 0.45 * ( krB - 0.5 )') + ';\n' +
        (trak ? 'float krT = max( 1.0 - smoothstep( -0.06, 0.1, krO ), 0.8 * ( 1.0 - smoothstep( 0.0, 0.6, krO ) ) * smoothstep( 0.38, 0.62, krB ) );\n' :
        'if ( krO < 0.0 ) discard;\nfloat krT = ( 1.0 - smoothstep( 0.0, 0.75, krO ) ) * smoothstep( 0.38, 0.62, krB );\n') +
        'diffuseColor.rgb = mix( diffuseColor.rgb * ( 0.8 + 0.3 * krA ), mix( vec3( 0.245, 0.275, 0.155 ), vec3( 0.33, 0.295, 0.2 ), max( krLc.x, 0.5 * krLc.y ) ) * ( 0.6 + 0.8 * krB ), krT );\n' +
        'if ( krLc.x > 0.0 ) diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.86, 0.9, 0.96 ) * ( 0.92 + 0.16 * krB ), krLc.x * ( ' +   // (winter: snow on the edges and between the wheel tracks; the tracks are trodden out of it in places)
        (trak ? '1.0 - ( 1.0 - smoothstep( 0.16, 0.5, abs( abs( vKrE.x ) - 0.8 ) + 0.4 * ( krA - 0.45 ) ) ) * ( 0.95 - 0.6 * krB )' : 'max( krT, 0.85 * smoothstep( 0.38, 0.62, 0.6 * krA + 0.4 * krB ) )') + ' ) ); }'); };
    m.customProgramCacheKey = () => 'krPot' + (trak ? 1 : 0);
  }
  function krPlosTex() {   // the paved area round the memorial (def.plazas): cast concrete in bays of 4 m, each of a slightly different grey, the faint joints between them (strong ones drew the ground's folds) with
    // some moss, stains and a few hairline cracks; a tile of 16 m, the middle grey of old concrete (not bleached: from the road it read as one white sheet); made once and kept
    if (kPTex) return kPTex;
    const S = 512, B = S / 4, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1665);
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) { const q = Math.round(184 + (r() - 0.5) * 20); x.fillStyle = `rgb(${q},${q - 3},${q - 11})`; x.fillRect(a * B, b * B, B, B); }
    const wrap = (px, py, R, f) => { for (const u of [-S, 0, S]) for (const v of [-S, 0, S]) if (px + u > -R && px + u < S + R && py + v > -R && py + v < S + R) { x.save(); x.translate(px + u, py + v); f(); x.restore(); } };   // (over the tile's edge on the other side: no seam)
    for (let q = 0; q < 60; q++) { const R = 10 + r() * 60, k = 0.4 + r() * 0.5, a = r() * 3, dark = r() < 0.7, g = x.createRadialGradient(0, 0, 0, 0, 0, R);
      g.addColorStop(0, dark ? 'rgba(66,62,52,0.13)' : 'rgba(255,253,244,0.1)'); g.addColorStop(1, 'rgba(120,116,104,0)');
      wrap(r() * S, r() * S, R, () => { x.rotate(a); x.scale(1, k); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); }); }
    for (let q = 0; q < 16000; q++) { x.fillStyle = r() < 0.55 ? 'rgba(30,28,22,0.09)' : 'rgba(255,255,255,0.09)'; x.fillRect(r() * S, r() * S, 1 + r() * 1.6, 1 + r() * 1.6); }
    x.strokeStyle = 'rgba(58,54,46,0.4)'; x.lineWidth = 1;
    for (let q = 0; q < 5; q++) { let px = (Math.floor(r() * 4) + 0.2 + r() * 0.3) * B, py = Math.floor(r() * 4) * B; const y1 = py + B; x.beginPath(); x.moveTo(px, py); while (py < y1) { px += (r() - 0.5) * 16; py = Math.min(y1, py + 8 + r() * 14); x.lineTo(px, py); } x.stroke(); }
    for (let k = 0; k < 4; k++) for (const v of [0, 1]) { const box = (u, l, w, o, col) => { x.fillStyle = col; if (v) x.fillRect(u, k * B + o, l, w); else x.fillRect(k * B + o, u, w, l); };
      box(0, S, 2, 0, 'rgba(78,74,64,0.42)');
      for (let q = 0; q < 22; q++) box(r() * S, 8 + r() * 30, 3 + r() * 4, 0, r() < 0.6 ? 'rgba(70,82,48,0.2)' : 'rgba(60,54,44,0.18)'); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (kPTex = t);
  }
  // --- a tussock of tall grass: bent cards, each with a fan of arching blades (greyscale; its green is in the vertices, so the seasons recolour it) ---
  let kVisTex = null;
  function krVisTex() { if (kVisTex) return kVisTex;
    const R = rng(4177), n = 27, B = [], M = [];
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n * 2 - 1, c = clamp(u + (R() - 0.5) * 0.45, -1, 1);
      B.push({ k, x0: 0.5 + u * 0.13 + (R() - 0.5) * 0.05, x1: 0.5 + c * 0.47, h: (0.5 + Math.sqrt(R()) * 0.48) * (1 - 0.25 * c * c), w: 0.006 + R() * 0.006, g: 0.5 + R() * 0.5, d: 0.25 * R() + Math.abs(c) * 0.75 }); }
    for (let S = 256; S >= 1; S >>= 1) { const D = new Uint8Array(S * S * 4), m = Math.min(n, Math.max(3, Math.round(S * 0.3))), K = new Set(); for (let j = 0; j < m; j++) K.add(Math.floor((j + 0.5) * n / m));
      for (let k = 0; k < D.length; k += 4) D[k] = D[k + 1] = D[k + 2] = 176;   // (every size drawn anew: no blade under a pixel, and fewer of them the smaller it is. Averaged ones would thin out and vanish a few metres off, all of them would close into a solid cup)
      for (const b of B.filter(b => K.has(b.k)).sort((a, b) => a.g - b.g)) { const q = Math.PI / 2 * (1 + 0.45 * b.d), L = Math.max(2, Math.ceil(S * 1.5));
        for (let j = 0; j <= L; j++) { const t = j / L, x = (b.x0 + (b.x1 - b.x0) * Math.pow(t, 1.75)) * S, y = b.h * Math.sin(t * q) * S, hw = Math.max(0.5, b.w * S * Math.pow(1 - t, 0.55) * (0.75 + 0.6 * t)), r = hw + 0.5;
          for (let Y = Math.max(0, Math.floor(y - r)); Y <= Math.min(S - 1, y + r); Y++) for (let X = Math.max(0, Math.floor(x - r)); X <= Math.min(S - 1, x + r); X++) {
            const dx = X + 0.5 - x, a = Math.min(1, hw + 0.5 - Math.hypot(dx, Y + 0.5 - y)); if (a <= 0) continue;
            const o = (Y * S + X) * 4, v = 255 * b.g * (0.72 + 0.28 * t) * (dx * (b.x1 - 0.5) > 0 ? 0.78 : 1), c = D[o] + (v - D[o]) * a; D[o] = D[o + 1] = D[o + 2] = c; D[o + 3] = Math.max(D[o + 3], a * 255); } } }
      M.push({ data: D, width: S, height: S }); }
    const t = new THREE.DataTexture(M[0].data, 256, 256, THREE.RGBAFormat); t.mipmaps = M; t.generateMipmaps = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return (kVisTex = t); }
  function krVisGeo() {   // (6 cards leaning out all round, their tips hanging over, 2 upright in the middle; normals mostly up, so that a tussock is lit as the ground it stands on)
    const P = [], U = [], C = [], Q = [], I = [], R = rng(611), c0 = [0.1, 0.13, 0.07], c1 = [0.21, 0.27, 0.13], c2 = [0.38, 0.44, 0.23], c3 = [0.5, 0.53, 0.31];
    const list = (a, v) => { const cx = Math.cos(a), cz = Math.sin(a), o = P.length / 3;
      v.forEach(([r, y, h, c, t], k) => { for (const q of [-1, 1]) { P.push(cx * r - cz * h * q, y, cz * r + cx * h * q); const ny = 0.9, nr = 0.15 + r * 0.7, l = Math.hypot(ny, nr); Q.push(cx * nr / l, ny / l, cz * nr / l); U.push(0.5 + q * 0.5, t); C.push(...c); }
        if (k) { const e = o + k * 2; I.push(e - 2, e - 1, e, e - 1, e + 1, e); } }); };
    for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + (R() - 0.5) * 0.6, h = 0.74 + R() * 0.26, r = 0.52 + R() * 0.2; list(a, [[0.02, -0.06, 0.2, c0, 0], [0.12, 0.5 * h, 0.3, c1, 0.42], [r * 0.6, 0.86 * h, 0.38, c2, 0.76], [r, 0.8 * h, 0.4, c3, 1]]); }
    for (let k = 0; k < 2; k++) list(0.4 + k * 1.5, [[0.02, -0.06, 0.24, c0, 0], [-0.03, 1, 0.4, c3, 1]]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere(); return g; }
  const krVisMat = (m) => { const pr = m.onBeforeCompile, ky = m.customProgramCacheKey(); m.onBeforeCompile = (sh, r) => { pr.call(m, sh, r); for (const k of ['vertexShader', 'fragmentShader']) sh[k] = '#undef DOUBLE_SIDED\n' + sh[k]; }; m.customProgramCacheKey = () => ky + '|vis'; return m; };   // (both sides of a card lit alike)
  function krTreeGeo(kind, lv) {   // unit plants (height 1; the instances scale and tint them): broad a broadleaved tree (a short trunk, a round crown of
    // a few blobs), pine (a tall trunk, tiers of dark needles), shrub (a rounded mound), tuft (a tuft of grass, straw-tipped blades), maize (a
    // clump of four stalks with long drooping leaves and the tassels on top), cypress (a tall narrow spire)
    const g = new GB(), R = rng(1980 + kind.length * 7 + kind.charCodeAt(0)), rs = API.ROCK_SMOOTH, frond = (cx, cy, cz, a, L, lift, droop, w, col, tip) => {
      const ux = Math.cos(a), uz = Math.sin(a), px = -uz * w, pz = ux * w, m = [cx + ux * L * 0.55, cy + lift, cz + uz * L * 0.55], e = [cx + ux * L, cy + lift - droop, cz + uz * L];
      const b = [cx, cy, cz], l1 = [m[0] + px, m[1], m[2] + pz], r1 = [m[0] - px, m[1], m[2] - pz], up = [cx, cy + 1, cz], dn = [cx, cy - 1, cz];
      g.triO(b, l1, m, col, dn, col, col); g.triO(b, m, l1, col, up, col, col); g.triO(b, m, r1, col, dn, col, col); g.triO(b, r1, m, col, up, col, col);
      g.triO(l1, e, m, col, dn, tip, col); g.triO(l1, m, e, col, up, col, tip); g.triO(m, e, r1, col, dn, tip, col); g.triO(m, r1, e, col, up, col, tip) }, frondL = (cx, cy, cz, a, L, lift, droop, w, col, tip) => {   // (the same leaf as a flat one-sided diamond, a quarter of the triangles: the maize away from the road, lv, in a two-sided material)
      const ux = Math.cos(a), uz = Math.sin(a), px = -uz * w, pz = ux * w, m = [cx + ux * L * 0.55, cy + lift, cz + uz * L * 0.55], e = [cx + ux * L, cy + lift - droop, cz + uz * L];
      const b = [cx, cy, cz], l1 = [m[0] + px, m[1], m[2] + pz], r1 = [m[0] - px, m[1], m[2] - pz], up = [cx, cy + 1, cz], dn = [cx, cy - 1, cz];
      g.triO(b, l1, e, col, dn, col, tip); g.triO(b, e, r1, col, dn, tip, col); };
    if (kind === 'broad') {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.03, 0.42, 4, [0.36, 0.3, 0.24], null, 0.022);
      const cs = [[0.26, 0.38, 0.18], [0.3, 0.42, 0.2], [0.24, 0.35, 0.17]];
      ico(g, 0, 0.62, 0, 0.3, 0.9, cs[0], R, 0.3); ico(g, 0.2, 0.52, 0.1, 0.22, 0.85, cs[1], R, 0.3); ico(g, -0.18, 0.55, -0.12, 0.22, 0.9, cs[2], R, 0.3); ico(g, 0.03, 0.8, 0.04, 0.18, 0.8, cs[1], R, 0.3);
    } else if (kind === 'pine') {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.022, 0.4, 4, [0.38, 0.3, 0.24], null, 0.014);
      cone(g, 0, 0.22, 0, 0.26, 0.42, 6, [0.17, 0.27, 0.15], [0.2, 0.31, 0.17], 0); cone(g, 0, 0.45, 0, 0.2, 0.36, 6, [0.19, 0.3, 0.16], [0.22, 0.33, 0.18], 0); cone(g, 0, 0.66, 0, 0.13, 0.34, 6, [0.2, 0.32, 0.17], [0.24, 0.35, 0.19], 0);
    } else if (kind === 'shrub') {
      // (three blobs as ico's smooth ones, without the faces turned to the ground and those inside another blob: never seen, a third fewer)
      const B = [[0, 0.42, 0, 0.52, 0.8, [0.3, 0.42, 0.22]], [0.28, 0.32, 0.16, 0.32, 0.85, [0.35, 0.47, 0.24]], [-0.24, 0.3, -0.18, 0.3, 0.8, [0.27, 0.38, 0.2]]], p = new THREE.IcosahedronGeometry(1, 0).attributes.position;
      const inB = (q, b) => Math.hypot(q[0] - b[0], (q[1] - b[1]) / b[4], q[2] - b[2]) < b[3] * 0.92;
      for (const b of lv ? B.slice(0, 3 - lv) : B) { const jit = new Map(), at = (i) => { const k = [0, 1, 2].map(j => p.array[i * 3 + j].toFixed(3)).join(); if (!jit.has(k)) jit.set(k, 1 + (R() - 0.5) * 0.4); const u = b[3] * jit.get(k); return [b[0] + p.getX(i) * u, b[1] + p.getY(i) * u * b[4], b[2] + p.getZ(i) * u]; };
        const nn = (q) => { const x = (q[0] - b[0]) / b[3], y = (q[1] - b[1]) / (b[3] * b[4] * b[4]), z = (q[2] - b[2]) / b[3], l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
        const sc = (q) => { const k = 0.66 + 0.5 * clamp((q[1] - b[1]) / (b[3] * b[4]) * 0.5 + 0.5, 0, 1); return [b[5][0] * k, b[5][1] * k, b[5][2] * k]; };
        for (let f = 0; f < p.count; f += 3) { const v = [at(f), at(f + 1), at(f + 2)]; if ((p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3 < -0.45 || B.some(o => o !== b && v.every(q => inB(q, o)))) continue;
          g.triON(v[0], v[1], v[2], nn(v[0]), nn(v[1]), nn(v[2]), [b[0], b[1], b[2]], sc(v[0]), sc(v[1]), sc(v[2])); } }
    } else if (kind === 'tuft') {
      const gc = [[0.5, 0.52, 0.28], [0.58, 0.56, 0.32]], gt = [0.72, 0.66, 0.42];
      for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + R() * 0.5; frond(0, 0, 0, a, 0.28 + R() * 0.12, 0.62, -0.3, 0.035, gc[k % 2], gt); }
    } else if (kind === 'acacia') {   // (an umbrella thorn: a short trunk forking low into a few limbs, a wide flat crown of flattened blobs)
      API.ROCK_SMOOTH = true; const bk = [0.38, 0.32, 0.26], cs = [[0.36, 0.4, 0.22], [0.41, 0.44, 0.25], [0.33, 0.37, 0.2]];
      cyl(g, 0, -0.02, 0, 0.035, 0.34, 4, bk, null, 0.026);
      for (const [a, d] of [[0.3, 0.2], [2.4, 0.17], [4.3, 0.19]]) cyl(g, Math.cos(a) * d * 0.45, 0.28, Math.sin(a) * d * 0.45, 0.02, 0.48, 4, bk, null, 0.013);
      ico(g, 0, 0.8, 0, 0.44, 0.24, cs[0], R, 0.25); ico(g, 0.24, 0.76, 0.12, 0.25, 0.3, cs[1], R, 0.3); ico(g, -0.22, 0.77, -0.14, 0.27, 0.28, cs[2], R, 0.3); ico(g, 0.04, 0.87, -0.22, 0.21, 0.3, cs[1], R, 0.3);
    } else if (kind === 'maize') {
      const sc = [0.42, 0.52, 0.22], lc = [[0.36, 0.5, 0.2], [0.42, 0.55, 0.24]], tp = [0.62, 0.6, 0.34], ts = [0.78, 0.68, 0.4];
      for (let q = 0; q < 4; q++) { const a0 = q / 4 * TAU + R() * 0.8, r0 = 0.12 + R() * 0.16, cx = Math.cos(a0) * r0, cz = Math.sin(a0) * r0, h = 0.82 + R() * 0.18;
        if (!lv) cyl(g, cx, 0, cz, 0.012, h, 3, sc, null, 0.008); else for (let k = 0; k < Math.max(1, 3 - lv); k++) { const c = Math.cos(a0 + k * 1.57), s = Math.sin(a0 + k * 1.57), w = 0.007 + 0.006 * Math.min(lv, 2); g.triO([cx - c * w, 0, cz - s * w], [cx + c * w, 0, cz + s * w], [cx, h, cz], sc, [cx + s, h, cz - c]); }   // (round 12: away from the road the stalk one or two flat blades, each leaf at lv 2 one triangle as wide: 12 triangles a clump, it was 40)
        for (let k = 0; k < 3; k++) { const a = a0 + k * 2.3 + R() * 0.6, L = 0.28 + R() * 0.1; if (!lv) frond(cx, h * (0.32 + k * 0.17), cz, a, L, 0.06, 0.16, 0.03, lc[k % 2], tp); else if (lv > 1) { if (lv > 2 ? k === 1 + q % 2 : k) { const u = Math.cos(a), v = Math.sin(a), y = h * (0.32 + k * 0.17), w = lv > 2 ? 0.05 : 0.034; g.triO([cx, y, cz], [cx + u * L * 0.45 - v * w, y + 0.06, cz + v * L * 0.45 + u * w], [cx + u * L, y - 0.1, cz + v * L], lc[k % 2], [cx, y - 1, cz], lc[k % 2], tp); } } else frondL(cx, h * (0.32 + k * 0.17), cz, a, L, 0.06, 0.16, 0.03, lc[k % 2], tp); }
        const ta = R() * TAU; if (!lv) frond(cx, h, cz, ta, 0.07, 0.1, -0.02, 0.012, ts, ts); else if (lv < 2) frondL(cx, h, cz, ta, 0.07, 0.1, -0.02, 0.012, ts, ts); }   // (lv 1: diamond leaves; lv 2: also without the lowest leaf and the tassel; lv 3, round 16: one broader leaf a stalk, 8 triangles a clump)
    } else if (kind === 'rain') {   // (a rainforest tree: a tall straight pale trunk, two limbs, a broad flattened crown of a few blobs high up)
      API.ROCK_SMOOTH = true; const bk = [0.56, 0.53, 0.47], cs = [[0.2, 0.33, 0.14], [0.25, 0.38, 0.17], [0.18, 0.3, 0.13], [0.28, 0.41, 0.19]];
      cyl(g, 0, -0.02, 0, 0.026, 0.68, 5, bk, null, 0.016);
      cyl(g, 0.06, 0.5, 0.02, 0.012, 0.22, 4, bk, null, 0.008); cyl(g, -0.05, 0.52, -0.03, 0.012, 0.2, 4, bk, null, 0.008);
      ico(g, 0, 0.8, 0, 0.36, 0.42, cs[0], R, 0.3); ico(g, 0.24, 0.74, 0.08, 0.24, 0.5, cs[1], R, 0.3); ico(g, -0.22, 0.75, -0.1, 0.25, 0.48, cs[2], R, 0.3); ico(g, 0.06, 0.9, -0.2, 0.2, 0.5, cs[3], R, 0.3);
    } else if (kind === 'palm') {   // (a coconut palm: a slender trunk leaning a little and curving up, a crown of long arching fronds, its nuts)
      API.ROCK_SMOOTH = true; const bk = [0.55, 0.5, 0.42], fc = [[0.3, 0.45, 0.17], [0.35, 0.49, 0.2]], ft = [0.5, 0.52, 0.26];
      cyl(g, 0, -0.02, 0, 0.03, 0.34, 5, bk, null, 0.026); cyl(g, 0.05, 0.31, 0, 0.026, 0.32, 5, bk, null, 0.023); cyl(g, 0.12, 0.6, 0, 0.023, 0.33, 5, bk, null, 0.02);
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + R() * 0.4; frond(0.16, 0.92, 0, a, 0.62 + R() * 0.14, 0.05, 0.16 + R() * 0.08, 0.06, fc[k % 2], ft); }
      ico(g, 0.16, 0.89, 0, 0.05, 1, [0.4, 0.34, 0.18], R, 0.2);
    } else if (kind === 'fern') {   // (a tree fern: a thin dark trunk, a rosette of long fronds arching out from its top)
      API.ROCK_SMOOTH = true; const bk = [0.3, 0.25, 0.19], fc = [[0.3, 0.5, 0.18], [0.36, 0.55, 0.21]], ft = [0.42, 0.56, 0.24];
      cyl(g, 0, -0.02, 0, 0.05, 0.62, 4, bk, null, 0.04);
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU + R() * 0.3; frond(0, 0.6, 0, a, 0.5 + R() * 0.1, 0.16, 0.34, 0.08, fc[k % 2], ft); }
    } else if (kind === 'cypress') {   // (a cypress: a short trunk, a tall narrow spire of dark blue-green in two tiers, the upper a little turned)
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.022, 0.16, 4, [0.36, 0.29, 0.23], null, 0.016);
      cone(g, 0, 0.08, 0, 0.32, 0.6, 7, [0.17, 0.28, 0.19], [0.2, 0.31, 0.21], 0); cone(g, 0, 0.4, 0, 0.24, 0.6, 7, [0.18, 0.3, 0.2], [0.22, 0.34, 0.23], 0.45);
    } else if (kind === 'banana') {   // (a clump of bananas: three soft stems, each with a few long broad leaves arching out)
      const sc = [0.42, 0.5, 0.26], lc = [[0.36, 0.55, 0.2], [0.42, 0.58, 0.24]], tp = [0.5, 0.55, 0.28];
      for (let q = 0; q < 3; q++) { const a0 = q / 3 * TAU + R() * 0.8, r0 = 0.06 + R() * 0.1, cx = Math.cos(a0) * r0, cz = Math.sin(a0) * r0, h = 0.5 + R() * 0.2;
        cyl(g, cx, 0, cz, 0.04, h, 4, sc, null, 0.03);
        for (let k = 0; k < 4; k++) { const a = a0 + k * 1.6 + R() * 0.5; frond(cx, h, cz, a, 0.48 + R() * 0.1, 0.25, 0.32, 0.11, lc[k % 2], tp); } }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // the knockable roadside posts: white with a red top
  function krProps(out, spots, prof) {
    out.propR = 150;
    out.propFloor = propFloorTable(null, prof);
    const sA = T.startS + 30, sB = T.finishS - 30;
    return out.propStats = roadsideProps(out.props, { spots, postEdge: [1.2, 1.6], postCol: () => 0, exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
      floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB; } });
  }

  /* the road past its end (LK.naprej): a smooth line through the points. S: its stations { x, z, y, tx, tz, nx, nz, q the distance from the end, w half the asphalt }, near(x, z): the nearest place
     on it { d, q, y, w } or null (over 30 m away), tla(x, z, h): the ground h bent to its bed, no change where a car can get to (the leg above within its barriers, the road before the end) */
  function krNaprej(T, L) {
    const iE = T.N - 1, x0 = T.px[iE], z0 = T.pz[iE], y0 = T.hy[iE], tx = T.tx[iE], tz = T.tz[iE], V = [[x0 - tx * 3, z0 - tz * 3, 0], [x0, z0, 0], ...L.p], S = [], n = V.length;
    V.push(V[n - 1].map((v, k) => 2 * v - V[n - 2][k]));
    const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), F = [];
    for (let k = 1; k < n - 1; k++) { const m = Math.max(2, Math.ceil(Math.hypot(V[k + 1][0] - V[k][0], V[k + 1][1] - V[k][1]))); for (let j = 0; j < m; j++) F.push([0, 1, 2].map((e) => cr(V[k - 1][e], V[k][e], V[k + 1][e], V[k + 2][e], j / m))); }
    F.push(V[n - 1]);
    let q = 0, nx = 0; for (let k = 0; k < F.length; k++) { if (k) q += Math.hypot(F[k][0] - F[k - 1][0], F[k][1] - F[k - 1][1]); if (q < nx && k < F.length - 1) continue; nx = q + 1.9 + 2 * sstep(70, 130, q); S.push({ x: F[k][0], z: F[k][1], y: y0 + F[k][2], q }); }
    for (let k = 0; k < S.length; k++) { const a = S[Math.max(0, k - 1)], b = S[Math.min(S.length - 1, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z), e = S[k]; e.tx = k ? (b.x - a.x) / l : tx; e.tz = k ? (b.z - a.z) / l : tz; e.nx = -e.tz; e.nz = e.tx;
      e.w = lerp(L.hw[0], L.hw[1], sstep(8, 60, e.q)); }
    const bb = [1e9, 1e9, -1e9, -1e9]; for (const e of S) { bb[0] = Math.min(bb[0], e.x - 30); bb[1] = Math.min(bb[1], e.z - 30); bb[2] = Math.max(bb[2], e.x + 30); bb[3] = Math.max(bb[3], e.z + 30); }
    const near = (x, z) => { if (x < bb[0] || x > bb[2] || z < bb[1] || z > bb[3]) return null; let d2 = 900, r = null;
      for (let k = 0; k < S.length - 1; k++) { const a = S[k], b = S[k + 1], ux = b.x - a.x, uz = b.z - a.z, t = clamp(((x - a.x) * ux + (z - a.z) * uz) / (ux * ux + uz * uz), 0, 1), dx = x - a.x - ux * t, dz = z - a.z - uz * t, e = dx * dx + dz * dz;
        if (e < d2) { d2 = e; r = { d: Math.sqrt(e), s: dx * a.nx + dz * a.nz < 0 ? -1 : 1, q: lerp(a.q, b.q, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t) }; } }
      return r; };
    const doseg = (x, z) => { let m = 1e9; for (let i = iE - 90; i <= iE - 11; i++) { const dx = x - T.px[i], dz = z - T.pz[i], e = Math.hypot(dx, dz) - (dx * T.nx[i] + dz * T.nz[i] > 0 ? T.br[i] : T.bl[i]); if (e < m) m = e; } return m; };   // (m past the barriers of the leg above)
    const tla = (x, z, h) => { const al = (x - x0) * tx + (z - z0) * tz; if (x < bb[0] || x > bb[2] || z < bb[1] || z > bb[3]) return h; const e = near(x, z); if (!e || e.q < 60 && al < 0.5) return h;
      const f = sstep(0, 26, e.q), p = lerp(e.s < 0 ? T.bl[iE] + 2 : T.br[iE] + 2, e.w + 3.4, f), W = (1 - sstep(p, p + 9, e.d)) * sstep(0.2, 2.4, doseg(x, z)) * (e.q < 60 ? sstep(0.5, 4, al) : 1); return W > 0 ? lerp(h, e.y - 0.4, W) : h; };
    return { S, near, tla, L: S[S.length - 1].q };
  }

  function buildMapileng(scene, tex, opts, look) {
    LK = look; if (LK.pob) krBranja();
    const R = rng(LK.seed), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const krLv = new THREE.Vector2(), KRU = { krLc: { get value() { const z = out.seasonKey; return krLv.set(z === 'winter' ? 1 : 0, z === 'autumn' ? 1 : 0); } } };   // (the season for the shaders: x winter, y autumn)
    const out = { root, dyn: {}, groundH: caGround, camFloor: caGround, props: [], farClip: true, ownTex: [], dust: LK.dust };
    vrPrep();
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS;
    P.c1 = valueNoise2(921, 150); P.c2 = valueNoise2(922, 64); P.c3 = valueNoise2(923, 90); P.c4 = valueNoise2(924, 120); P.c5 = valueNoise2(925, 26);
    const NP = LK.naprej ? krNaprej(T, LK.naprej) : null; if (NP) P.hfix = (x, z, h) => NP.tla(x, z, h);   // (before the first look at the ground: its heights are kept)
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the footpaths (def.paths: [x, z, ...]): their points and a hash of their segments
    PA = null;
    { const xs = [], zs = [], H = new Map();
      for (const p of def.paths || []) { const n = p.length / 2; if (n < 2) continue; const k0 = xs.length;
        for (let k = 0; k < n; k++) { xs.push(p[2 * k]); zs.push(p[2 * k + 1]); }
        for (let k = k0; k < k0 + n - 1; k++) { const a0 = Math.floor((Math.min(xs[k], xs[k + 1]) - 2) / PAC), a1 = Math.floor((Math.max(xs[k], xs[k + 1]) + 2) / PAC), b0 = Math.floor((Math.min(zs[k], zs[k + 1]) - 2) / PAC), b1 = Math.floor((Math.max(zs[k], zs[k + 1]) + 2) / PAC);
          for (let a = a0; a <= a1; a++) for (let b = b0; b <= b1; b++) { const kk = a * 65536 + b; let L = H.get(kk); if (!L) H.set(kk, L = []); L.push(k); } }
        xs.push(NaN); zs.push(NaN); }   // (a gap between two paths: the segment across it is never hashed)
      if (xs.length) PA = { x: Float32Array.from(xs), z: Float32Array.from(zs), H }; }
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the trees between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV; if (LK.det) krDet(matV, 'skala', LK.det, KRU); krMegla(matV); if (LK.rocks.zleb) matV.userData.wet = true;   // (round 8: the rocks, the walls and the drain darken in the rain with the road)
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (crowds, plots, signs) for the plants and the rocks, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    if (NP) for (const e of NP.S) exclPush(e.x, e.z, e.w + 2.4);   // (the road past its end)

    /* ---- the retaining walls between the legs of the hairpins (as js/world-prelaz.js builds them): the game's road is wider than the real one
       (9 m against ~6 m), so where two legs lie close the lower one's barrier comes within a few metres of the upper one's and the climb between
       them falls in between: the terrain's 5 m grid could only draw that as a sheer face over jagged teeth. There a masonry wall stands under
       the upper verge's edge (bar + 0.42), battered 1 in 20, its foot on a level shelf at the lower leg's height; the terrain kept down to the
       shelf from under the upper verge out to the lower leg's barrier (API.caBank in caH). bk[si][i]: { p: [[offset, height above the road]
       top, foot], o1: where the shelf ends, hl: the lower leg's height } or null ---- */
    const BK = LK.bank || {}, bkReach = BK.reach || [1, 6, 12, 18], bkRatio = BK.ratio || 1.2, bkBatter = BK.batter || 0.05;   // (the look's own: Wadi Mujib's cuts in the rock)
    const BKC = 24, BKH = new Map(), bk = [-1, 1].map((side, si) => { const a = new Array(N).fill(null);
      for (let i = 0; i < N; i++) {
        const bar = side > 0 ? T.br[i] : T.bl[i], o0 = bar + 0.42, y = T.hy[i], at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
        const other = (o) => { const [x, z] = at(o), n = vrNear(x, z); return n.i >= 0 && Math.abs(n.i - i) * T.ds > 40 && T.hy[n.i] < y - 4 ? n : null; };
        if (!bkReach.some(d => { const n = other(o0 + d); return n && n.dd < 3; })) continue;
        let oL = -1, hl = 0;
        for (let o = o0; o < o0 + 26; o += 0.5) { const n = other(o); if (n && n.dd < 0.5) { oL = o; hl = T.hy[n.i]; break; } }
        const H = y - hl; if (oL < 0 || H / Math.max(0.5, oL - o0) < bkRatio) continue;
        const ob = Math.max(o0, Math.min(o0 + bkBatter * H, oL - 0.5)); a[i] = { p: [[o0, -0.08], [ob, -H - 0.6]], o1: Math.max(ob + 0.8, oL + 0.4), hl }; }
      for (let i = 1; i < N - 1; i++) if (a[i] && !a[i - 1] && !a[i + 1]) a[i] = null;
      for (let i = 0; i < N; i++) if (a[i]) { const o0 = a[i].p[0][0];
        for (const o of [o0 - 6, o0, a[i].o1]) { const k = Math.floor((T.px[i] + T.nx[i] * side * o) / BKC) * 65536 + Math.floor((T.pz[i] + T.nz[i] * side * o) / BKC);
          for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const kk = k + da * 65536 + db; let Lq = BKH.get(kk); if (!Lq) BKH.set(kk, Lq = []); if (Lq[Lq.length - 1] !== si * N + i) Lq.push(si * N + i); } } }
      return a; });
    const saBank = (x, z, h) => {
      const Lq = BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC));
      if (Lq) for (let q = 0; q < Lq.length; q++) { const si = Lq[q] >= N ? 1 : 0, i = Lq[q] - si * N, side = si ? 1 : -1, b = bk[si][i], dx = x - T.px[i], dz = z - T.pz[i];
        if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds * 0.75) continue;
        const o = (dx * T.nx[i] + dz * T.nz[i]) * side; if (o < b.p[0][0] - 6 || o > b.o1) continue;
        if (b.hl - 0.35 < h) h = b.hl - 0.35; }
      return h; };
    API.caBank = { T, f: saBank };

    /* ---- the level plots: the viewpoints (def.views, the look's viewAt: on the road itself in the map, so each one a terrace beside it, on the
       side the ground falls the more), the cars' park past the finish (on the side the ground lies nearer the road's height), the landmarks'
       (def.marks, below). One beside the road is tried where it is wanted, then 10, 20 and 30 m along the road either way, on the other side,
       then smaller, until the terrain can lie level all over it (padFit: caH with the plot in, the ground's ceiling under the road around and
       the banks between the legs of the hairpins never more than 0.2 m below its level, no leg of the road across it) ---- */
    const padFit = (p) => {   // how far the terrain falls short of the plot's level at most (its middle, 6 points half out, 12 round its rim); -1e9: a road across it
      P.pads.push(p); let mn = 1e9;
      for (let k = 0; k < 19; k++) { const a = k < 12 ? k * PI / 6 : k * PI / 3, f = k < 12 ? 0.97 : k < 18 ? 0.55 : 0, x = p.x + Math.cos(a) * p.r * f, z = p.z + Math.sin(a) * p.r * f;
        if (vrNear(x, z).dd < 0.3) { mn = -1e9; break; } mn = Math.min(mn, caH(x, z) - p.h); }
      P.pads.pop(); return mn; };
    const DS = [0, 10, -10, 20, -20, 30, -30];
    const plotBeside = (i0, pref, r, o0, hb, b, sideFirst, sLo, sHi) => {   // the first place that fits (sideFirst: every place on the preferred side before the other's), else the best
      let best = null;
      for (const f of [1, 0.75, 0.5]) for (let k = 0; k < 2 * DS.length; k++) {
        const d = DS[sideFirst ? k % DS.length : k >> 1], sd = (sideFirst ? k < DS.length : !(k & 1)) ? pref : -pref, s1 = i0 * T.ds + d; if (d && (s1 < sLo || s1 > sHi)) continue;
        const i = d ? T.idx(s1) : i0, rr = r * f, o = (sd > 0 ? T.br[i] : T.bl[i]) + rr + o0, p = { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r: rr, b, h: T.hy[i] - hb, i, sd }, q = padFit(p);
        if (q >= -0.2) return p; if (!best || q > best.q) best = { p, q }; }
      return best.p; };
    const views = [];
    { const VW = (def.views || []).concat((LK.viewAt || []).map(([d, r]) => { const i = T.idx(sStart + d); return [T.px[i], T.pz[i], r]; }));
      for (const [x, z, rv] of VW) { const n = vrNear(x, z); if (n.i < 0 || n.dd > (LK.viewR || 25)) continue; const i = n.i, s = i * T.ds; if (s < sStart + 20 || s > T.len - 30) continue;   // (and past the finish: Mã Pí Lèng's viewpoint)
        if (n.dd > w + 1.5 && !LK.viewR) { const pad = { x, z, r: 6, b: 8, h: T.hy[i] - 0.15, i }, q = padFit(pad); if (q < -0.2 && q > -1e8) pad.h += q; P.pads.push(pad); views.push(pad); continue; }   // (off the road: where the map has it, down to the ground's ceiling)
        const gd = (sd) => vrFar(T.px[i] + T.nx[i] * sd * 14, T.pz[i] + T.nz[i] * sd * 14) - T.hy[i];
        const pad = plotBeside(i, gd(1) < gd(-1) ? 1 : -1, rv || 5, 0.8, 0.15, 8, true, sStart + 20, T.len - 30); P.pads.push(pad); views.push(pad); } }
    const iF = T.idx(sFin + 60), gdF = (sd) => Math.abs(vrFar(T.px[iF] + T.nx[iF] * sd * 12, T.pz[iF] + T.nz[iF] * sd * 12) - T.hy[iF]);
    const padF = plotBeside(iF, gdF(1) < gdF(-1) ? 1 : -1, 12, 1, 0.25, 14, false, sFin + 25, T.len - 20); P.pads.push(padF);
    for (const p of views) exclPush(p.x, p.z, p.r + 2);
    exclPush(padF.x, padF.z, padF.r + 4);
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const hutAt = onSide(sStart - 5, -1, 3.2), banAt = onSide(sStart + 16, 1, 1.6), brdAt = onSide(sFin + 18, padF.sd, 3.2);   // (the timing hut, the race's banner, the board at the finish: drawn below, kept clear from here on)
    exclPush(hutAt[0], hutAt[1], 5); exclPush(banAt[0], banAt[1], 4.5); exclPush(brdAt[0], brdAt[1], 5);

    /* ---- the houses' places (def.bld [x, z, length, width, angle, height, kind]: OpenStreetMap's footprints within 450 m, generic: the game
       names none; drawn below): only where the terrain is drawn under them, at most 34 x 20 m (as the passes'); one reaching into the barrier's
       verge (the game's road is wider than the real one) pulled back from the road, up to 5 m and clear of the others, or else made shallower
       from the road's side; none with its middle on the road, nor on a slope falling more than 12 m under it; the plants, the rocks and the
       landmarks kept out of them ---- */
    const bPts = (b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), o = []; for (let a = -1; a <= 1; a++) for (let e = -1; e <= 1; e++) o.push([b.x + c * a * b.L / 2 - s * e * b.W / 2, b.z + s * a * b.L / 2 + c * e * b.W / 2]); return o; };   // (its corners, its edges' middles, its middle)
    const B = []; let nBldMoved = 0, nBldOut = 0;
    {
      const G = P.G, Lt = VRC * VRT;
      const clearOf = (b) => { let m = 1e9; for (const [px, pz] of bPts(b)) m = Math.min(m, vrNear(px, pz).dd); return m; };   // (the least distance beyond a barrier under it)
      const apart = (a, b) => { for (const t of [a.ang, a.ang + PI / 2, b.ang, b.ang + PI / 2]) { const ux = Math.cos(t), uz = Math.sin(t), pa = bPts(a).map(([px, pz]) => px * ux + pz * uz), pb = bPts(b).map(([px, pz]) => px * ux + pz * uz);
        if (Math.max(...pa) <= Math.min(...pb) + 0.05 || Math.max(...pb) <= Math.min(...pa) + 0.05) return true; } return false; };   // (an axis between the two footprints)
      for (const [x, z, L0, W0, ang, h0, kind] of def.bld || []) {
        const ti = Math.floor((x - G.x0) / Lt), tj = Math.floor((z - G.z0) / Lt); if (ti < 0 || tj < 0 || ti >= G.ntx || tj >= G.ntz || !caTileOn(ti, tj)) continue;
        B.push({ x, z, L: Math.min(Math.max(4, L0), 34), W: Math.min(Math.max(3.5, W0), 20), ang, h0, kind: kind | 0 }); }
      for (const b of B) {
        if (clearOf(b) >= 0.8) continue;
        const n = vrNear(b.x, b.z), i = n.i; if (i < 0) { b.out = true; continue; }
        const lat = (b.x - T.px[i]) * T.nx[i] + (b.z - T.pz[i]) * T.nz[i], sd = lat >= 0 ? 1 : -1, ux = T.nx[i] * sd, uz = T.nz[i] * sd;
        if (Math.abs(lat) < w + 1) { b.out = true; continue; }
        let m = Object.assign({}, b), moved = 0;   // pulled back from the road
        for (let k = 0; k < 12 && moved < 5; k++) { const c0 = clearOf(m); if (c0 >= 1) break; const d = Math.min(5 - moved, Math.max(0.25, 1.1 - c0)); m.x += ux * d; m.z += uz * d; moved += d; }
        if (clearOf(m) >= 0.8 && B.every(o => o === b || o.out || apart(m, o))) { Object.assign(b, { x: m.x, z: m.z }); b.moved = true; continue; }
        const c = Math.cos(b.ang), s = Math.sin(b.ang), aL = c * ux + s * uz, aW = -s * ux + c * uz, byL = Math.abs(aL) >= Math.abs(aW), k0 = byL ? 'L' : 'W', mn = byL ? 4 : 3.5;
        const ax = byL ? [c, s] : [-s, c], sg = (byL ? aL : aW) > 0 ? 1 : -1;   // (shallower: its side across the road shortened from the road's end, the far end kept)
        m = Object.assign({}, b);
        while (clearOf(m) < 0.8 && m[k0] - 0.5 >= mn) { m[k0] -= 0.5; m.x += ax[0] * sg * 0.25; m.z += ax[1] * sg * 0.25; }
        if (clearOf(m) >= 0.8) { Object.assign(b, { x: m.x, z: m.z, L: m.L, W: m.W }); b.moved = true; } else b.out = true;
      }
      for (const b of B) {
        if (b.out) { nBldOut++; continue; }
        let lo = 1e9, hi = -1e9; for (const [px, pz] of bPts(b)) { const h = caH(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h); }   // (the ground's fall under it: caH, the terrain's grid not filled before the plots are all in)
        if (hi - lo > 12 || views.some(v => bPts(b).some(([px, pz]) => Math.hypot(px - v.x, pz - v.z) < v.r + 1.5))) { b.out = true; nBldOut++; continue; }   // (and none on a viewpoint's terrace)
        const { x, z, L, W, ang } = b, lw = Math.max(L, W), sw2 = Math.min(L, W), al = L >= W ? ang : ang + PI / 2, nc = Math.ceil(lw / sw2 - 1e-6);   // (circles along its long side: the plants, the rocks and the landmarks clear of it)
        for (let k = 0; k < nc; k++) { const t = nc > 1 ? -lw / 2 + sw2 / 2 + k * (lw - sw2) / (nc - 1) : 0; exclPush(x + Math.cos(al) * t, z + Math.sin(al) * t, 0.71 * sw2 + 1); }
        if (b.moved) nBldMoved++;
      }
    }

    // the landmarks' plots (def.marks, drawn below; set back to clear the barrier, the café's with its terrace on the far side): each level, a
    // little wider than the building, at the ground's height under its middle, lowered as far as the road's ceiling or a bank asks; its edge
    // blended into the slope over at most the gap to the plots before it (a later plot's edge would tilt theirs). A landmark is placed only
    // clear of all that stands before it (the plots, the gantries, the timing hut, the banner, the board at the finish, the houses, the
    // landmarks before it): none is left out once its plot is levelled
    const MK = { monument: [4.5, 5.4, 0], shrine: [2.5, 2.8, 0], museum: [7, 7.3, 0], cafe: [5.5, 6.4, 1.75], trail: [2.2, 2.6, 0] };   // [the clearance as ever, the plot's level radius, its middle that much farther out]
    const nearArch = (x, z) => [sStart, sFin].concat(T.cpS).some(s0 => { const i = T.idx(s0); return Math.hypot(x - T.px[i], z - T.pz[i]) < Math.max(T.bl[i], T.br[i]) + 6.9; });   // (the gantries' exclusions, pushed below)
    const marks = [];
    for (const [mx, mz, kind] of def.marks || []) {
      const K = MK[kind], n = vrNear(mx, mz); if (!K || n.i < 0) continue;   // (only the kinds drawn below)
      const i = n.i, sd = (mx - T.px[i]) * T.nx[i] + (mz - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1, bar = sd > 0 ? T.br[i] : T.bl[i], r = K[0], d0 = Math.abs((mx - T.px[i]) * T.nx[i] + (mz - T.pz[i]) * T.nz[i]);
      const o = Math.max(bar + r + 1.5, d0), x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
      if (excluded(x, z) || nearArch(x, z) || marks.some(q => Math.hypot(x - q.x, z - q.z) < q.r + 1.5)) continue;   // (the landmarks' own exclusions pushed as they are drawn)
      const cx = x + T.nx[i] * sd * K[2], cz = z + T.nz[i] * sd * K[2];
      let b = 6; for (const q of P.pads) b = Math.min(b, Math.hypot(cx - q.x, cz - q.z) - q.r - K[1] - 0.3);
      let pad = { x: cx, z: cz, r: K[1], b: Math.max(2, b), h: caH(cx, cz) }; const f = padFit(pad);
      if (f > -1e8) { if (f < -0.2) pad.h += f; P.pads.push(pad); } else pad = null;   // (a road across it: none, the building on the slope as it lies)
      marks.push({ x, z, i, sd, kind, r, pad });
    }
    out.marks = {}; if (views.length) out.marks.view = [views[0].x, views[0].z];   // (where the landmarks stand: the tests look for them)

    /* ---- terrain tiles ---- */
    let nFar = 0;
    krKanjon(T.def.kanjon, KRU, T);
    const tMat = pkGroundMat(krNiz()); if (LK.pob) krPob(tMat, 'tla', LK.pob, KRU);
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = caTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(krTileGeo(ti, tj, on), tMat); if (on === 1) m.userData.ti = [ti, tj]; m.receiveShadow = true; m.matrixAutoUpdate = false; if (LK.pob) m.userData.noAO = true; grp.add(m);   // (round 10: the steep ground is no wall: World's contact shading laid black wedges on it, at 2200 m)
      }
    }

    /* ---- the road: asphalt (tex.asphalt) with the look's lines (LK.lines: a dashed or solid centre line, double or single, the edge lines), a
       narrow gravel shoulder, then the verge out to a ditch past the barrier line; where the ground falls far below, the retaining wall that
       holds the road (its face out over the drop); by a leg below, the wall's coping, then the bank; on the bridges (def.bridges [from, to],
       metres after the start line: vrPrep digs the stream's gully under the longer ones) the deck out to its concrete parapets (120 m chunks,
       culled) ---- */
    const oci = krOci(T);
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: LK.lines.concrete ? krConcTex() : tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    if (LK.lines.concrete) aMat.userData.wear = true;   // (the concrete: darker in the rain, the sun's glint on it, as the asphalt: Render applyRoad, asphaltLook)
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), sMat = new THREE.MeshLambertMaterial({ map: krRobTex(), vertexColors: true });
    // (round 14: the edge lines, the only paint of a full white, worn but never through to the asphalt: js/world-cesta.js wears all the paint alike)
    if (LK.lines.edge) { lMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'if ( vColor.r > 0.97 ) diffuseColor.rgb = max( diffuseColor.rgb, vColor.rgb * 0.78 );\n#include <normal_fragment_begin>'); }; lMat.customProgramCacheKey = () => 'krRobneCrte'; }
    if (LK.det) krDet(sMat, 'trava', LK.det, KRU, false, true);
    if (LK.kanjon) { const pr = sMat.onBeforeCompile, ky = sMat.customProgramCacheKey();   // (js/vzmetenje.js draws the ground's relief three times steeper than it is: on this trodden, level verge it lay as dark waves. 0.25 of it is left, for the eye alone: the wheels feel what they felt; as on js/world-killar.js)
      sMat.onBeforeCompile = (sh, r) => { pr.call(sMat, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n#define uVzK ( uVzK * 0.25 )'); }; sMat.customProgramCacheKey = () => ky + '|vz'; }
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const sw = 0.45, onBr = new Uint8Array(N), deck = [0.64, 0.63, 0.6];
    for (const [a, b] of def.bridges || []) for (let s = sStart + a - 3; s <= sStart + b + 3; s += T.ds / 2) onBr[T.idx(s)] = 1;
    /* where a parapet stands (built further down, the mouths cut out of it): outside the bends and over the drops, the short gaps closed. Known here already:
       the verge under a parapet has its trough, the open one runs into the ground (js/world-sled.js; js/data/ograje.js does not know this road) */
    const need = [new Uint8Array(N), new Uint8Array(N)], drop = [new Uint8Array(N), new Uint8Array(N)], hp = new Uint8Array(N), iS0 = T.idx(sStart + 30), iS1 = T.idx(sFin - 30);
    for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) { need[sd][k] = 1; hp[k] = 1; } }
    for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
      for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
        if (API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { const si = side > 0 ? 1 : 0; need[si][i] = drop[si][i] = 1; if (i + 1 < N) need[si][i + 1] = drop[si][i + 1] = 1; break; } } }
    const kratke = (nd) => { for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; } };   // (no parapet shorter than six samples)
    for (const si of [0, 1]) { const nd = need[si];
      for (let i = 0; i < N; i++) if (((i < iS0 || i > iS1) && !drop[si][i]) || i < 3 || i > iE - 3 || bk[si][i] || onBr[i]) nd[i] = 0;
      for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
      kratke(nd);
      for (const [a, b, sd] of LK.paraBk || []) if ((sd > 0 ? 1 : 0) === si) for (let i = T.idx(sStart + a); i <= T.idx(sStart + b); i++) if (!onBr[i]) nd[i] = 1; }   // (LK.paraBk: [from, to (m of the race), side]: a parapet on the coping of a retaining wall too, where the coping holds a car)
    // (the verge's grass draws a pale ground colour, the limestone's and the yards', as a bright lime strip beside the terrain's own: it is held down there)
    const mir = (c) => { const L = c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114, f = L > 0.34 ? (0.34 + (L - 0.34) * 0.3) / L : 1; return f < 1 ? [c[0] * f, c[1] * f * 0.97, c[2] * f] : c; };
    const SL = API.sled(T, { ground: caGround, gCol: (x, z) => mir(krGCol(x, z)), og: need.map((nd) => Int8Array.from(nd, (v) => v - 1)) }), gMat = SL ? SL.mat() : new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true });
    if (LK.det) krRob(krDet(gMat, 'trava', LK.det, KRU, !!SL));
    const rbK = (x, z) => Math.fround(x) + '|' + Math.fround(z), rb = new Set(), kf = new Map(), rg = new Map(), ks = new Map(), WG = [0, 0, 0.45, 1, 1], rbP = (p) => { if (p[1] - caGround(p[0], p[2]) < 0.12) rb.add(rbK(p[0], p[2])); };   // (the verge's outer points where the slope lies close under them: krRob)
    const rbA = (m) => { const P = m.geometry.attributes.position, A = new Float32Array(P.count), G = new Float32Array(P.count); for (let q = 0; q < P.count; q++) { const u = rbK(P.getX(q), P.getZ(q)); if (rb.has(u)) A[q] = 1; G[q] = rg.get(u) || 0; const v = kf.get(u), S = v && m.geometry.attributes.sled, a = S ? S.getX(q) : 1; if (a < (v ? v[0] : 0)) { const t = 1 - (1 - v[0]) / (1 - a), c = mir(krGCol(P.getX(q), P.getZ(q))), C = m.geometry.attributes.color, V = m.geometry.attributes.normal, n = [lerp(V.getX(q), v[1], t), lerp(V.getY(q), v[2], t), lerp(V.getZ(q), v[3], t)], l = Math.hypot(n[0], n[1], n[2]) || 1; S.setX(q, v[0]); C.setXYZ(q, lerp(C.getX(q), c[0], t), lerp(C.getY(q), c[1], t), lerp(C.getZ(q), c[2], t)); V.setXYZ(q, n[0] / l, n[1] / l, n[2] / l); } } m.geometry.setAttribute('krRb', new THREE.BufferAttribute(A, 1)); m.geometry.setAttribute('krRg', new THREE.BufferAttribute(G, 1));
      krNorMix(m.geometry, (q) => (A[q] ? 1 : 0.7) * sstep(0.45, 0.65, m.geometry.attributes.normal.getY(q))); };
    const KG = 1.12, KL = krNiz() ? [0.76, 0.88, 0.84] : [1, 1, 1];   // (the shoulder's texture is darker than the verge's own grit; LOW has no rim in its shader: the slope's darker green by the vertex colour)
    const rgA = (m) => { if (!m) return m; const P = m.geometry.attributes.position, G = new Float32Array(P.count); for (let q = 0; q < P.count; q++) { const x = P.getX(q), z = P.getZ(q), u = rbK(x, z), t = ks.get(u); G[q] = rg.get(u) || 0;
      if (t) { const c = mir(krGCol(x, z)), C = m.geometry.attributes.color, V = m.geometry.attributes.normal, a = (caGround(x + 2, z) - caGround(x - 2, z)) / 4, b = (caGround(x, z + 2) - caGround(x, z - 2)) / 4, n = [lerp(V.getX(q), -a, t), lerp(V.getY(q), 1, t), lerp(V.getZ(q), -b, t)], l = Math.hypot(n[0], n[1], n[2]); C.setXYZ(q, lerp(C.getX(q), c[0] * KG * KL[0], t), lerp(C.getY(q), c[1] * KG * KL[1], t), lerp(C.getZ(q), c[2] * KG * KL[2], t)); V.setXYZ(q, n[0] / l, n[1] / l, n[2] / l); } }
      if (!krNiz()) m.geometry.setAttribute('krRg', new THREE.BufferAttribute(G, 1)); return m; };   // (the same on the shoulder; round 20: where the slope comes right up to it, its outer edge has the slope's colour and light as well)
    let ustja = null;   // (the mouths of the plots by the road, for the tall grass)
    const vProf = (i, side, konec) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      if (onBr[i]) return [[e + sw, -0.02], [bar - 0.45, -0.02], [bar + 0.58, -0.02], [bar + 0.62, -1.3], [bar + 0.68, -1.4]];   // (the deck out past its parapet, its edge beam)
      const y = T.hy[i], gAt = (o) => { const q = side * o; return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (bk[side > 0 ? 1 : 0][i] && !konec) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, -0.08], [bar + 0.42, -0.08], [bar + 0.42, -0.08]];   // (a bank down to the leg below: the wall's coping, then the bank; konec: the piece where that wall ends, its foot on the ground as at the next sample)
      if (gAt(bar + 0.45) < (need[side > 0 ? 1 : 0][i] ? -0.5 : -2.6)) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, gAt(bar + 0.42) - 0.08], [bar + 1.15, gAt(bar + 1.15) + 0.03], [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (a retaining wall: its top flush with the verge; under a parapet from half a metre's drop on, otherwise a pit opens between the verge and the parapet's foot)
      const p = [[e + sw, -0.02], need[side > 0 ? 1 : 0][i] ? lift(bar + 0.3, -0.05) : lift(Math.max(e + sw + 0.6, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]; if (SL) SL.prof(i, side, p); if (!need[side > 0 ? 1 : 0][i]) { const gd = gAt(bar + 0.45), f = sstep(-0.9, -0.5, gd), f2 = sstep(-2.6, -1.9, gd); if (f > 0) { p[2][1] = Math.max(p[2][1], lerp(p[2][1], gd + 0.05, f)); p[3][1] = Math.max(p[3][1], lerp(p[3][1], gAt(bar + 1.15) + 0.08, f)); }
        if (f2 > 0) { for (let k = 1; k < 5; k++) { const x = T.px[i] + T.nx[i] * side * p[k][0], z = T.pz[i] + T.nz[i] * side * p[k][0], t = f2 * (k === 4 ? 1 : sstep(p[1][0] - 0.6, p[4][0], p[k][0] + 0.5 * (rpHash(i * 4 + k, 413 + side) - 0.5))), a = (caGround(x + 2, z) - caGround(x - 2, z)) / 4, b = (caGround(x, z + 2) - caGround(x, z - 2)) / 4, l = Math.hypot(a, 1, b); if (t > 0.02) kf.set(rbK(x, z), [t, -a / l, 1 / l, -b / l]); } } } return p; };   // (level up to a parapet's foot; js/world-sled.js: no trough where nothing stands; nor by the plaza, where its far lip alone came up through the ground)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    // the side roads of the map (def.stranske, package E, docs/realizem/paket-e.md), for the look only, as js/world-prelaz.js lays them: the edge line opens at their
    // mouths, the wall and the posts open there, the plants and the rocks keep off their strips. drzava (from the track's name): the country whose rules for the lines
    // are known (World.cesta's CRTE); without it the mouths stay without paint. (A track without def.stranske: nothing of this, its world as it was.)
    const vergeAt = (i, side, d) => { const pr = vp[side > 0 ? 1 : 0][i];   // (the drawn top: the verge, or the terrain where it lies above it)
      for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) { const o = side * d; return Math.max(lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)), caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]); }
      return -9; };
    const edgeTone = (i) => { let sd = 1; for (const u of SR.ustja) if (i * T.ds >= u[0] - T.ds && i * T.ds <= u[1] + T.ds) sd = u[2]; const o = sd * w, rl = T.rl[i];   // (the asphalt's tone at its edge on the mouth's side: shade below)
      return 1.05 * (0.84 - 0.07 * Math.exp(-((o - rl - 0.9) ** 2) / 0.6) - 0.07 * Math.exp(-((o - rl + 0.9) ** 2) / 0.6)) * (0.95 + 0.1 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5)); };
    const drzava = ((c) => World.cesta && World.cesta.CRTE && World.cesta.CRTE[c] ? c : null)(String(def.name || '').split(',').pop().trim());
    const srB = [];   // (the side roads' shoulders as built, for the lanes that leave them)
    const SR = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske.map(q => LK.stranska ? [...q.slice(0, 7), LK.stranska] : q), { tla: caGround, rob: vergeAt, ton: edgeTone, odprta: !!T.open, drzava: drzava || undefined, barva: drzava ? undefined : false }) : null;
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a; if (t < 1e-4) return Pt(a, o, y); const p = Pt(a, o, y), q = Pt(a + 1, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    let nStb = 0;
    if (SR) { out.cestaRob = (out.cestaRob || []).concat(SR.ustja); for (const k of SR.krogi) exclPush(k[0], k[1], k[2]); out.stranske = SR.n; lMat.userData.crte = 1; }   // (their circles: no plant, no rock)
    let nWall = 0;
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8, LN = LK.lines, eR = LN.rob || 0.45;
      const shade = (i, o) => { const rl = T.rl[i]; let k = 0.88 - 0.07 * Math.exp(-((o - rl - 0.9) * (o - rl - 0.9)) / 0.6) - 0.07 * Math.exp(-((o - rl + 0.9) * (o - rl + 0.9)) / 0.6); if (Math.abs(o) > w * 0.86) k -= 0.13;
        k *= 1.05 * (0.95 + 0.1 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5)); return [k, k, k * 1.02]; };   // (pale, dusty asphalt; round 15: 1.05, it was 1.16 and burnt out white in the sun)
      const wallC = LK.para.wall, copeC = LK.para.cope;
      const jeZid = (pr, bar) => pr[2][1] < -2.6 || (pr[2][1] < -0.5 && pr[2][0] < bar + 0.44);   // (a profile with the wall's top flush with the verge)
      const vCol = (i, side, si, pr, bank) => { const bar = side > 0 ? T.br[i] : T.bl[i];
        return pr.map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (onBr[i]) return k < 3 ? deck : [0.52, 0.51, 0.49];
          if (bank) { const q = 0.92 + 0.12 * rpHash(i >> 2, 61 + si); return k < 2 ? [copeC[0] * q, copeC[1] * q, copeC[2] * q] : [wallC[0] * q, wallC[1] * q, wallC[2] * q]; }
          const wl = jeZid(pr, bar); if (wl && (k === 1 || k === 2)) { const q = 0.92 + 0.12 * rpHash(i >> 2, 51 + si); return k === 1 ? [copeC[0] * q, copeC[1] * q, copeC[2] * q] : [wallC[0] * 0.85 * q, wallC[1] * 0.85 * q, wallC[2] * 0.85 * q]; }
          if (k === 4) return mir(krGCol(x, z));
          const sl = k === 2 ? caSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl); const c = krCol(x, z, T.hy[i] + y, 1 / l, Math.max(0, o - bar)).slice(), g = mir(krGCol(x, z)), t = k ? 0.9 : 0; return [lerp(c[0], g[0], t), lerp(c[1], g[1], t), lerp(c[2], g[2], t)]; }); };
      const vc = [-1, 1].map((side, si) => vp[si].map((pr, i) => vCol(i, side, si, pr, bk[si][i])));   // (round 10: the verge runs over into the slope's own colour, no paler strip with a straight edge)
      const wuv = (p) => [p[0] / 10, -p[2] / 10], suv = (p) => [p[0] / 4, -p[2] / 4];
      // the road's edge and the shoulder (round 1 of the look of 27 December): the asphalt's edge ragged under the limestone gravel (0 to 0.45 m in over it), the
      // gravel uneven out from it, then the grass in tongues and patches between bare trodden places; the last column is the verge's own colour, so the ditch joins it.
      // [offset, height above the road, colour] in seven columns, on the verge's profile (vp: nothing here moves it)
      const grav = [0.6, 0.6, 0.57], silt = [0.52, 0.485, 0.41], mixC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
      const robP = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) {
        const q = vp[si][i], e0 = w + sw, L = q[1][0] - e0, x0 = T.px[i], z0 = T.pz[i], at = (o) => [x0 + T.nx[i] * side * o, z0 + T.nz[i] * side * o];
        if (onBr[i]) { a.push([w, w + 0.2, e0, e0 + L * 0.2, e0 + L * 0.5, e0 + L * 0.8, e0 + L].map((o, k) => [o, k ? -0.02 : 0.012, deck])); continue; }
        const open = SR && (SR.rez[si][i] & 1), rag = open ? 0.12 + 0.3 * rpHash(i, 145 + si) : 0.34 * clamp(P.n2(x0 * 0.27 + side * 9, z0 * 0.27) * 1.8 - 0.5, 0, 1) + 0.1 * rpHash(i, 141 + si);
        const wv = (m) => 0.8 + 0.5 * P.n2(x0 * 0.31 + m * 5 + side * 13, z0 * 0.31 + m), cols = [w - rag, w + 0.04, e0, e0 + Math.min(0.45, L * 0.16) * wv(1), e0 + Math.min(1.1, L * 0.42) * wv(2), e0 + Math.min(2.6, L * 0.74) * wv(3), e0 + L];   // (round 8: the bands' edges wander, no two parallel lines; round 17: measured from the asphalt, not as a share of the verge: on the real road the grass reaches right up to a thin bare edge, however wide the ledge is)
        a.push(cols.map((o, k) => { const [x, z] = at(o), y = k === 0 ? (rag > 0.01 ? 0.034 : 0.012) : k === 1 ? (rag > 0.01 ? 0.026 : 0.012) : lerp(q[0][1], q[1][1], clamp((o - e0) / Math.max(0.01, L), 0, 1));
          if (k === 6) return [o, y, vc[si][i][1]];
          const n = P.n2(x * 0.17 + 3, z * 0.17), n1 = P.n2(x * 0.085, z * 0.085 + 11), t = clamp((o - e0) / Math.max(0.01, L), 0, 1), u = 0.9 + 0.16 * n;
          const g = mixC(grav, silt, clamp(n1 * 0.7 - 0.2 + t * 0.2, 0, 1)), nat = krCol(x, z, T.hy[i] + y, 1, 2.2);
          const gr = k < 2 ? 0 : sstep(0.34, 0.74, Math.min(1, (o - e0) / 1.1) * 0.95 + (n - 0.5) * 0.9 + (0.6 - n1) * 0.5), c = mixC(g, [nat[0] * 1.06, nat[1] * 1.05, nat[2] * 0.96], gr);
          return [o, y, [c[0] * u, c[1] * u, c[2] * u]]; })); }
        // the colours evened out along the road, the more the farther out: the vertices stand 2 m apart along it and up to 5 m across, so what changed from one to the next lay
        // across the shoulder as dark waves; the clumps and the gravel are the texture's (krDet). Then over into the slope's own tone, no straight edge at the verge
        const K0 = a.map((p) => p.map((q) => q[2])), RW = [0, 0, 1, 3, 5, 6, 6];
        for (let i = 0; i < N; i++) { if (onBr[i]) continue; for (let k = 2; k < 7; k++) { const R = RW[k], c = [0, 0, 0]; let s = 0;
          for (let d = -R; d <= R; d++) { const j = T.open ? i + d : (i + d + N) % N; if (j < 0 || j >= N || onBr[j]) continue; const w1 = 1 + Math.cos(Math.PI * d / (R + 1)), q = K0[j][k]; s += w1; for (let h = 0; h < 3; h++) c[h] += q[h] * w1; }
          a[i][k][2] = [c[0] / s, c[1] / s, c[2] / s]; }
          for (let h = 0; h < 3; h++) { const e = a[i][6][2][h] * KG; a[i][6][2][h] = e; a[i][5][2][h] = lerp(a[i][5][2][h], e, 0.45); }
          if (LK.bankina) { const [zel, kol] = LK.bankina, x0 = T.px[i] + side * 40, z0 = T.pz[i], u = 0.88 + 0.24 * P.n2(x0 * 0.05, z0 * 0.05 + 7);
            for (let k = 3; k < 7; k++) { const t = kol[k] * clamp(2.1 * P.n2(x0 * 0.075 + k * 1.3, z0 * 0.075) - 0.1, 0.5, 1), c = a[i][k][2]; a[i][k][2] = [lerp(c[0], zel[0] * u, t), lerp(c[1], zel[1] * u, t), lerp(c[2], zel[2] * u, t)]; } } }
        return a; });
      // (LK.bankina: the ditch and its bank take the verge's green over at the join and lose it on the way out, else the strip past the shoulder began in the slope's own dark tone along a ruled line)
      if (LK.bankina) for (const si of [0, 1]) for (let i = 0; i < N; i++) { if (onBr[i] || bk[si][i] || jeZid(vp[si][i], (si ? T.br : T.bl)[i])) continue; const r = robP[si][i][6][2], o = vc[si][i], d = r.map((v, h) => v / KG - o[1][h]);
        for (let k = 1; k < 4; k++) { const f = [0, 0.85, 0.45, 0.15][k]; o[k] = o[k].map((v, h) => clamp(v + d[h] * f, 0.02, 1.2)); } }
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), gv = new GB(true), gw = new GB(true), gl = new GB(), gs = new GB(true);
        if (SR && LN.edge) { const cE = Math.min(c0 + 60, N - 1), ec = [LN.edge, LN.edge, LN.edge, LN.edge];   // (with side roads: the edge lines open at their mouths, then broken across them where the rules say so)
          for (const si of [0, 1]) { const o0 = si ? w - eR : -(w - eR + 0.2), o1 = si ? w - eR + 0.2 : -(w - eR);
            for (const run of SR.tek(si, 2, c0, cE)) for (let k = 0; k + 1 < run.length; k++) gl.quadUp(PtF(run[k], o0, 0.036), PtF(run[k], o1, 0.036), PtF(run[k + 1], o1, 0.036), PtF(run[k + 1], o0, 0.036), ec); }
          if (drzava) for (const [f0, f1, sd] of SR.prekinjena(c0, Math.min(c0 + 60, N))) { const o0 = sd > 0 ? w - eR : -(w - eR + 0.2), o1 = sd > 0 ? w - eR + 0.2 : -(w - eR);
            gl.quadUp(PtF(f0, o0, 0.036), PtF(f0, o1, 0.036), PtF(f1, o1, 0.036), PtF(f1, o0, 0.036), ec); } }
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          const sm = (i + 0.5) * T.ds, pq = (a, b, col) => gl.quadUp(Pt(i, a, 0.036), Pt(i, b, 0.036), Pt(j, b, 0.036), Pt(j, a, 0.036), [col, col, col, col]);
          if (LN.edge && !SR) { pq(-(w - eR + 0.2), -(w - eR), LN.edge); pq(w - eR, w - eR + 0.2, LN.edge); }
          if (LN.centre && (!LN.dash || sm % (LN.dash[0] + LN.dash[1]) < LN.dash[0])) { if (LN.double) { pq(-0.21, -0.09, LN.centre); pq(0.09, 0.21, LN.centre); } else pq(-0.07, 0.07, LN.centre); }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, zk = !bk[si][i] !== !bk[si][j];   // (zk: the wall between two legs ends in this piece)
            const qi = zk && bk[si][i] ? vProf(i, side, true) : vp[si][i], qj = zk && bk[si][j] ? vProf(j, side, true) : vp[si][j], ci = qi === vp[si][i] ? vc[si][i] : vCol(i, side, si, qi), cj = qj === vp[si][j] ? vc[si][j] : vCol(j, side, si, qj);
            const ri = robP[si][i], rj = robP[si][j];
            for (let k = 0; k < 6; k++) { const a = Pt(i, side * ri[k][0], ri[k][1]), b = Pt(i, side * ri[k + 1][0], ri[k + 1][1]), c = Pt(j, side * rj[k + 1][0], rj[k + 1][1]), d = Pt(j, side * rj[k][0], rj[k][1]);
              gs.quadUp(a, b, c, d, [ri[k][2], ri[k + 1][2], rj[k + 1][2], rj[k][2]], [suv(a), suv(b), suv(c), suv(d)]);
              if (k === 5 && !zk && !bk[si][i] && !onBr[i]) for (const [q, o, h] of [[Pt(i, side * qi[2][0], qi[2][1]), b, a], [Pt(j, side * qj[2][0], qj[2][1]), c, d]]) if (q[1] - caGround(q[0], q[2]) < 0.02) { rg.set(rbK(o[0], o[2]), 1); rg.set(rbK(h[0], h[2]), 0.4); ks.set(rbK(o[0], o[2]), 1); ks.set(rbK(h[0], h[2]), 0.4); } }   // (the gravel edge and the shoulder; the deck's on a bridge. Round 19: where the slope lies over the verge right behind it, the shoulder's outer edge takes on the slope's scrub, so it isn't a ruled line)
            for (let k = 1; k < 4; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (k === 3 && !zk && !bk[si][i]) { rbP(b); rbP(c); }
              if (!zk && !bk[si][i] && !onBr[i] && !(k === 1 && (jeZid(qi, side > 0 ? T.br[i] : T.bl[i]) || jeZid(qj, side > 0 ? T.br[j] : T.bl[j])))) { rg.set(rbK(b[0], b[2]), WG[k + 1]); rg.set(rbK(c[0], c[2]), WG[k + 1]); }   // (round 19: how much of the slope's scrub the verge takes on there)
              if (k === 1 && (qi[2][1] < -2.6 || qj[2][1] < -2.6) && (zk || !bk[si][i])) gv.quadO(a, b, c, d, null, Pt(i, 0, Math.min(qi[2][1], qj[2][1]) * 0.5), [wuv(a), wuv(b), wuv(c), wuv(d)], [ci[k], ci[k + 1], cj[k + 1], cj[k]]);   // (the wall's face: out, over the drop)
              else gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
            const bi = bk[si][i], bj = bk[si][j];   // the wall down to the leg below: its battered face from the coping to the shelf, the shelf out to the lower barrier
            if (bi && bj && !onBr[i] && !onBr[j]) { const top = (q, b2) => Pt(q, side * b2.p[0][0], b2.p[0][1]), foot = (q, b2) => Pt(q, side * b2.p[1][0], b2.p[1][1]), A = top(i, bi), B = top(j, bj), C = foot(j, bj), D = foot(i, bi);
              const q = 0.9 + 0.14 * rpHash(i >> 1, 71 + si), wc2 = [wallC[0] * q, wallC[1] * q, wallC[2] * q], dk = [wallC[0] * 0.78 * q, wallC[1] * 0.78 * q, wallC[2] * 0.78 * q];
              if (BK.strata) {   // a cut in the layered rock (the look's bank.strata): the face in rows between levels 1.6 m apart, each vertex the colour of its bed
                const base = P.D.base, inn = Pt(i, 0, -bi.p[1][1] * 0.2 - 1), lv = [0], ya = A[1], yd = D[1], yb = B[1], yc = C[1], hi = Math.max(ya, yb), lo2 = Math.min(yd, yc);
                for (let y = Math.floor(hi / 1.6) * 1.6; y > lo2; y -= 1.6) if (y < hi) lv.push(y); lv.push(-1e9);
                const ptI = (y) => { const t = y < -1e8 ? 1 : clamp((ya - y) / Math.max(0.01, ya - yd), 0, 1); return [A[0] + (D[0] - A[0]) * t, A[1] + (D[1] - A[1]) * t, A[2] + (D[2] - A[2]) * t]; };
                const ptJ = (y) => { const t = y < -1e8 ? 1 : clamp((yb - y) / Math.max(0.01, yb - yc), 0, 1); return [B[0] + (C[0] - B[0]) * t, B[1] + (C[1] - B[1]) * t, B[2] + (C[2] - B[2]) * t]; };
                const col = (p) => krBand(p[1] + base, p[0], p[2]).map(v => v * q * 0.94), fuv = (p) => [(p[0] + p[2]) / 8, p[1] / 8];
                let pi0 = A, pj0 = B, ci0 = col(A), cj0 = col(B);
                for (let k = 1; k < lv.length; k++) { const pi1 = ptI(lv[k]), pj1 = ptJ(lv[k]), ci1 = col(pi1), cj1 = col(pj1);
                  gw.quadO(pi0, pj0, pj1, pi1, null, inn, [fuv(pi0), fuv(pj0), fuv(pj1), fuv(pi1)], [ci0, cj0, cj1, ci1]); pi0 = pi1; pj0 = pj1; ci0 = ci1; cj0 = cj1; }
              } else gw.quadO(A, B, C, D, null, Pt(i, 0, -bi.p[1][1] * 0.2 - 1), [wuv(A), wuv(B), [B[0] / 10, -(B[2]) / 10 + 0.4], [A[0] / 10, -(A[2]) / 10 + 0.4]], [wc2, wc2, dk, dk]);
              const E = Pt(i, side * bi.o1, -(T.hy[i] - bi.hl) - 0.32), F = Pt(j, side * bj.o1, -(T.hy[j] - bj.hl) - 0.32), sh = rpHash(i, 811) * 0.05, sc = [0.27 + sh, 0.32 + sh * 0.8, 0.21 + sh * 0.5];   // (grass, as the ground round it: of bare earth it showed through the coarse terrain as pale wedges)
              gw.quadUp(D, C, F, E, [sc, sc, sc, sc], [wuv(D), wuv(C), wuv(F), wuv(E)]); nWall++; }
            else if ((bi || bj) && !onBr[i] && !onBr[j]) {   // the wall's end: its face on to the next sample's verge, down to its own foot (else one looks in under the road through the gap)
              const b = bi || bj, f = (q, qq, bq) => bq ? [Pt(q, side * b.p[0][0], b.p[0][1]), Pt(q, side * b.p[1][0], b.p[1][1])] : [Pt(q, side * qq[2][0], qq[2][1]), Pt(q, side * qq[2][0], Math.min(qq[2][1], b.hl - 0.6 - T.hy[q]))];
              const [A, D] = f(i, qi, bi), [B, C] = f(j, qj, bj), q = 0.9 + 0.14 * rpHash(i >> 1, 71 + si), wc2 = [wallC[0] * q, wallC[1] * q, wallC[2] * q], dk = [wallC[0] * 0.78 * q, wallC[1] * 0.78 * q, wallC[2] * 0.78 * q];
              gw.quadO(A, B, C, D, null, Pt(i, 0, -b.p[1][1] * 0.2 - 1), [wuv(A), wuv(B), [B[0] / 10, -(B[2]) / 10 + 0.4], [A[0] / 10, -(A[2]) / 10 + 0.4]], [wc2, wc2, dk, dk]); }
          }
        }
        { const zd = (m, k) => { if (m) m.userData.zd = k; }; zd(addM(gr, aMat), 'a'); zd(addM(gl, lMat), 'c'); zd(rgA(addM(gs, sMat)), 'b'); zd(addM(gw, gMat), 'v'); }   // (zd: joined below, krZdruzi)
        if (SL) SL.tla(gv, vp, c0, Math.min(c0 + 60, N - 1));
        { const m = addM(gv, gMat); if (m) m.userData.zd = 'v'; if (m) rbA(m); }   // (the ditch and its bank: their facets' own light softened, dark shards where they dip in and out of the ground)
        if (SR) { const gsr = new API.RB(true); SR.robovi(gsr, c0, Math.min(c0 + 60, N), krGCol); const mB = addM(gsr, tMat); srB.push(gsr);   // (the side roads' banks: the ground's colour and its own material, so on a steep slope the grit is not smeared)
          if (mB) { const g = mB.geometry, P0 = g.attributes.position, U0 = g.attributes.uv, N0 = g.attributes.normal, st = new Float32Array(P0.count); for (let k = 0; k < P0.count; k++) { U0.setXY(k, P0.getX(k) / 10, -P0.getZ(k) / 10); st[k] = sstep(0.78, 0.5, N0.getY(k)); } g.setAttribute('steep', new THREE.BufferAttribute(st, 1)); krNorMix(g, (q) => 0.75 * sstep(0.5, 0.7, N0.getY(q))); } }
      }
      if (SR) { const sM = aMat.clone(), mok = sM.color.multiplyScalar; sM.color.multiplyScalar = function (k) { if (krNiz()) return mok.call(this, 1 - (1 - k) * 0.35); const e = (1 - k) / 0.36; mok.call(this, 1); this.r *= 1 + 0.18 * e; this.g *= 1 + 0.15 * e; this.b *= 1 + 0.03 * e; return this; };   // (round 12: the film of water darkens the worn, dusty strips as much as the new asphalt, a black band across the grass at 1400 m: their own colour makes up for part of it in the rain; NIZKA has no film, there they only darken less)
        krPotS(sM, true, KRU.krLc);
        for (const g of SR.asfalt(API.RB, krGCol)) { const m = addM(g, sM); if (m) { m.userData.stranska = 1; const U = m.geometry.attributes.uv, E = new Float32Array(U.count * 2); for (let k = 0; k < U.count; k++) { E[k * 2] = U.getX(k) * 8 - 1.75; E[k * 2 + 1] = 1.75; } m.geometry.setAttribute('krE', new THREE.BufferAttribute(E, 2)); } } }   // (their strips: a clone of the asphalt's material)
      if (NP) {   /* the road past its end (P26, drawn only): the last sample's section narrows into a plain one within 26 m (LK.naprej.sh, br), the lines go on in phase, the colours are the road's own,
          mirrored about its end; the verge never under the ground as drawn, its edge on it and in its colour. The same materials and keys as the road: joined with it (krZdruzi) */
        const S = NP.S, NL = LK.naprej, sE = (N - 1) * T.ds, m0 = (q) => Math.max(0, N - 1 - Math.round(q / T.ds)), pN = (e, o, y) => [e.x + e.nx * o, e.y + y, e.z + e.nz * o];
        const atQ = (q) => { let k = 0; while (k < S.length - 2 && S[k + 1].q < q) k++; const a = S[k], b = S[k + 1], t = clamp((q - a.q) / (b.q - a.q), 0, 1), r = { q }; for (const c of ['x', 'z', 'y', 'nx', 'nz', 'w']) r[c] = lerp(a[c], b[c], t); return r; };
        const reb = S.map((e) => [-1, 1].map((side, si) => { const f = sstep(0, 26, e.q), i = m0(e.q), A = robP[si][N - 1], V = vp[si][N - 1], r = [], g = 0.35 * sstep(4, 20, e.q) * P.n2(e.x * 0.3 + side * 9, e.z * 0.3);
          for (let m = 0; m < 10; m++) { const a = m < 7 ? A[m] : V[m - 5], t = m < 7 ? NL.sh[m] : NL.br[m - 7], o = lerp(a[0] - w, m < 1 ? -0.3 * g : t[0] + (m > 2 ? g : 0), f) + e.w, X = pN(e, side * o, lerp(a[1], t[1], f)), G = m > 2 ? caGround(X[0], X[2]) : -1e9;
            let c = m < 7 ? robP[si][i][m][2] : vc[si][i][m - 5]; if (m > 6 && e.q > 0) { const z = krGCol(X[0], X[2]), u = f * (m - 6) / 3; c = [0, 1, 2].map((k) => lerp(c[k], z[k], u)); }
            if (e.q > 0) { if (m === 9) X[1] = lerp(X[1], G + 0.03, sstep(0, 8, e.q)); else if (X[1] < G + 0.02) X[1] = G + 0.02; } r.push([X, c]); }
          return r; }));
        /* js/world-cesta.js wears a mesh only if four fifths of its vertices lie on the road by their UVs, and its paint only if nothing off the road is as bright (0.86). So the asphalt here is one indexed
           sheet of two columns, joined with the road's last piece (that piece's sphere: the same cell): the wear runs on over it. And the lines are a shade under that white */
        { const last = root.children.filter((m) => m.userData.zd === 'a').pop(), n = S.length, A = { position: [], normal: [], color: [], uv: [] }, I = [], g = new THREE.BufferGeometry();
          for (let k = 0; k < n; k++) { const e = S[k], a = S[Math.max(0, k - 1)], b = S[Math.min(n - 1, k + 1)], gr = (b.y - a.y) / (b.q - a.q), l = Math.hypot(1, gr), c = shade(m0(e.q), 0);
            for (const sd of [-1, 1]) { A.position.push(...pN(e, sd * e.w, 0.02)); A.normal.push(-gr * e.tx / l, 1 / l, -gr * e.tz / l); A.color.push(...c); A.uv.push((sd + 1) * w / tileL, (sE + e.q) / tileL); }
            if (k) I.push(2 * k - 2, 2 * k - 1, 2 * k + 1, 2 * k - 2, 2 * k + 1, 2 * k); }
          for (const a in A) g.setAttribute(a, new THREE.Float32BufferAttribute(A[a], a === 'uv' ? 2 : 3)); g.setIndex(I);
          const c = (last.geometry.boundingSphere || (last.geometry.computeBoundingSphere(), last.geometry.boundingSphere)).center.clone(); g.boundingSphere = new THREE.Sphere(c, Math.max(...S.map((e) => c.distanceTo(new THREE.Vector3(e.x, e.y, e.z)) + w)));
          addM({ geometry: () => g }, aMat).userData.zd = 'a'; }
        const bel = (c) => { const k = 0.85 / Math.max(...c); return c.map((v) => v * Math.min(1, k)); }, cE = bel(LN.edge), cC = bel(LN.centre);
        for (let c0 = 0; c0 < S.length - 1; c0 += 30) { const gl = new GB(), gs = new GB(true), gv = new GB(true);
          for (let k = c0; k < Math.min(c0 + 30, S.length - 1); k++) { const a = S[k], b = S[k + 1];
            for (const sd of [-1, 1]) { const o = (e, d) => sd * (e.w - eR + d); gl.quadUp(pN(a, o(a, 0), 0.036), pN(a, o(a, 0.2), 0.036), pN(b, o(b, 0.2), 0.036), pN(b, o(b, 0), 0.036), [cE, cE, cE, cE]); }
            for (let si = 0; si < 2; si++) { const A = reb[k][si], B = reb[k + 1][si];
              for (let m = 0; m < 9; m++) { const Q = [A[m], A[m + 1], B[m + 1], B[m]], X = Q.map((z) => z[0]); (m < 6 ? gs : gv).quadUp(...X, Q.map((z) => z[1]), X.map(m < 6 ? suv : wuv)); } } }
          const qa = S[c0].q, qb = S[Math.min(c0 + 30, S.length - 1)].q, D = LN.dash[0] + LN.dash[1];   // (the centre's dashes)
          for (let s = Math.floor((sE + qa) / D) * D; s < sE + qb; s += D) { const a = Math.max(qa, s - sE), b = Math.min(qb, s + LN.dash[0] - sE); if (b - a < 0.05) continue; const m = b - a > 1.6 ? 2 : 1;
            for (let u = 0; u < m; u++) { const e = atQ(lerp(a, b, u / m)), g = atQ(lerp(a, b, (u + 1) / m)); gl.quadUp(pN(e, -0.07, 0.036), pN(e, 0.07, 0.036), pN(g, 0.07, 0.036), pN(g, -0.07, 0.036), [cC, cC, cC, cC]); } }
          const zd = (m, k) => { if (m) m.userData.zd = k; return m; }; zd(addM(gl, lMat), 'c'); zd(addM(gs, sMat), 'b');
          const mv = zd(addM(gv, gMat), 'v'); krNorMix(mv.geometry, (q) => 0.7 * sstep(0.45, 0.65, mv.geometry.attributes.normal.getY(q))); }
      }
      const gq = new GB(true), gw2 = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1], wht = [0.94, 0.93, 0.88];   // chequered start and finish lines, a white line at each checkpoint
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw2.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw2, lMat);
    }

    /* ---- the village's lanes and drives (def.lanes [width, dirt, x, z, ...]: OpenStreetMap's, from the road out): a strip of concrete (dirt 1:
       of earth; 2: the pale gravel of the side roads, def.stranske, its last 8 m fading into the ground; laid by armQ) on the ground every ~1.5 m from the asphalt's edge out to 70 m beyond the barrier: on the verge as it lies, over the ditch a
       slab from the verge's end to the ground beyond it, then on the ground (an edge that would lie on the asphalt drawn at the shoulder's
       edge instead: the mouth widens along the road); the plants, the rocks and the signs kept off the whole lane, the parapets and the posts
       open where it leaves the road (laneM: the mouths, below). One mesh, drawn over the ground (polygonOffset). In the same mesh the paved
       areas (def.plazas [x, z, ...]: a polygon, OpenStreetMap's highway=pedestrian area): cut along the terrain's own triangles (halved), so
       they lie on the ground and on the verge, not over the asphalt. keepT: [x, z, r] kept clear of the field terraces' steps (the side roads' strips too, they lie on the slope as it is: 5.4 m past
       their edge, not the cell's diagonal: the terraces beside the way to the memorial stay, no step reaches the strip: 1340 points measured) ---- */
    const laneM = [], laneE = [], plazaX = [], keepT = SR ? SR.krogi.map(k => { let h = -1e9; for (const g of srB) for (let o = 0; o < g.P.length; o += 3) if (Math.hypot(g.P[o] - k[0], g.P[o + 2] - k[1]) < k[2] + 0.5) h = Math.max(h, g.P[o + 1]); return [k[0], k[1], k[2] - 1.8 + 5.4, h]; }) : [];   // (the fourth: the strip's height there)
    if (NP) for (const e of NP.S) keepT.push([e.x, e.z, e.w + 3.4 + VRC * 1.42]);
     let nLane = 0, nPlaza = 0;
    if ((def.lanes || []).length || (def.plazas || []).length) {
      const gL = new GB(true), gP = new GB(true), con = [0.56, 0.55, 0.52], dirtC = LK.pal.path, grav = [0.62, 0.605, 0.555], RL = rng(LK.seed + 80);
      const vAtQ = (q, o) => { for (let k = 0; k + 1 < q.length; k++) if (o <= q[k + 1][0]) { const t = clamp((o - q[k][0]) / Math.max(1e-3, q[k + 1][0] - q[k][0]), 0, 1); return q[k][1] + (q[k + 1][1] - q[k][1]) * t; } return q[q.length - 1][1]; };
      const edgeAt = (x, z, snap) => {   // [x, y, z, on the road?, i, side] of one edge of the lane (snap: drawn at the asphalt's edge)
        const n = vrNear(x, z), i = n.i, dd = n.dd; if (i < 0) return [x, caGround(x, z) + 0.05, z, false, -1, 0, 1e9];
        const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], o = Math.abs(lat), side = lat > 0 ? 1 : -1, q = vp[side > 0 ? 1 : 0][i], e0 = q[0][0], e1 = q[1][0], e4 = q[4][0];
        const al = clamp((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], -T.ds, T.ds), k = al < 0 ? Math.max(0, i - 1) : Math.min(N - 1, i + 1), hy = T.hy[i] + (T.hy[k] - T.hy[i]) * Math.abs(al) / T.ds;   // (the road's height between its samples)
        if (o < e0 || snap) { const ox = T.px[i] + T.tx[i] * al + T.nx[i] * side * e0, oz = T.pz[i] + T.tz[i] * al + T.nz[i] * side * e0; return [ox, hy + q[0][1] + 0.05, oz, true, i, side, dd]; }
        if (o >= e4) return [x, caGround(x, z) + 0.05, z, false, i, side, dd];
        const t = clamp((o - e1) / Math.max(0.1, e4 - e1), 0, 1), slab = o > e1 ? q[1][1] + (q[4][1] - q[1][1]) * t : -1e9;
        return [x, hy + Math.max(slab, vAtQ(q, o)) + 0.05, z, false, i, side, dd]; };
      const cut = (poly, a, b, c) => {   // the part of a convex polygon inside the triangle a, b, c
        const sg = Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]));
        for (const [p, q] of [[a, b], [b, c], [c, a]]) { const f = (v) => sg * ((q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0])), o = [];
          for (let k = 0; k < poly.length; k++) { const u = poly[k], v = poly[(k + 1) % poly.length], fu = f(u), fv = f(v); if (fu >= 0) o.push(u); if ((fu > 0 && fv < 0) || (fu < 0 && fv > 0)) { const t = fu / (fu - fv); o.push([u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t]); } }
          poly = o; if (poly.length < 3) return poly; }
        return poly; };
      // the gravel arm (dirt 2) between two stations: cut along the drawn ground's own triangles, so the ground's folds (5 m cells) stay under it, and
      // along the shoulder of the side road it leaves (its bank up to that road's strip), laid over both; ca, cb: the colours at its two ends
      const armQ = (pA, pB, B, A, ca, cb) => {
        const E = [pA, pB, B, A].map(v => [v[0], v[2]]), G = P.G, m0 = [(E[0][0] + E[1][0]) / 2, (E[0][1] + E[1][1]) / 2], m1 = [(E[2][0] + E[3][0]) / 2, (E[2][1] + E[3][1]) / 2], dx = m1[0] - m0[0], dz = m1[1] - m0[1], d2 = dx * dx + dz * dz || 1;
        const strip = (x, z) => { for (const [a, b, c, end] of [[pA, pB, B], [pA, B, A, true]]) { const D = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]); if (Math.abs(D) < 1e-6) continue;   // (the plain strip's own height, over the ditch too)
          const u = ((x - a[0]) * (c[2] - a[2]) - (z - a[2]) * (c[0] - a[0])) / D, v = ((b[0] - a[0]) * (z - a[2]) - (b[2] - a[2]) * (x - a[0])) / D; if (end || v < 0 || u >= -1e-6) return a[1] + (b[1] - a[1]) * u + (c[1] - a[1]) * v; } return -1e9; };
        const lay = (tri, hAt) => { const pc = cut(E, ...tri); if (pc.length < 3) return;
          const V = pc.map(([x, z]) => [x, hAt(x, z), z]), C = pc.map(([x, z]) => { const t = clamp(((x - m0[0]) * dx + (z - m0[1]) * dz) / d2, 0, 1); return [0, 1, 2].map(k => ca[k] + (cb[k] - ca[k]) * t); });
          for (let k = 1; k + 1 < V.length; k++) gL.triUp(V[0], V[k], V[k + 1], [C[0], C[k], C[k + 1]], [V[0], V[k], V[k + 1]].map(v => [v[0] / 4, -v[2] / 4])); };
        const xs = E.map(v => v[0]), zs = E.map(v => v[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), onG = (x, z) => Math.max(strip(x, z), caGround(x, z) + 0.05);
        for (let b = Math.floor((z0 - G.z0) / VRC); G.z0 + b * VRC < z1; b++) for (let a = Math.floor((x0 - G.x0) / VRC); G.x0 + a * VRC < x1; a++) {
          const x = G.x0 + a * VRC, z = G.z0 + b * VRC, Bc = [x + VRC, z], Cc = [x, z + VRC]; lay([[x, z], Bc, Cc], onG); lay([[x + VRC, z + VRC], Cc, Bc], onG); }
        for (const g of srB) for (let k = 0; k < g.I.length; k += 3) {
          const [a, b, c] = [0, 1, 2].map(q => g.I[k + q] * 3).map(o => [g.P[o], g.P[o + 2], g.P[o + 1]]); if (Math.max(a[0], b[0], c[0]) < x0 || Math.min(a[0], b[0], c[0]) > x1 || Math.max(a[1], b[1], c[1]) < z0 || Math.min(a[1], b[1], c[1]) > z1) continue;
          const D = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (Math.abs(D) < 1e-6) continue;
          lay([a, b, c], (x, z) => { const u = ((x - a[0]) * (c[1] - a[1]) - (z - a[1]) * (c[0] - a[0])) / D, v = ((b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])) / D; return a[2] + (b[2] - a[2]) * u + (c[2] - a[2]) * v + 0.02; }); }
      };
      for (const Ln of def.lanes || []) {
        const hw = Ln[0] / 2, hd = hw + (Ln[1] ? 0.45 : 0), v0 = gL.P.length / 3, c0 = Ln[1] === 2 ? grav : Ln[1] ? dirtC : con, P0 = []; for (let k = 2; k + 1 < Ln.length; k += 2) P0.push([Ln[k], Ln[k + 1]]); if (P0.length < 2) continue;
        const S = []; for (let k = 0; k + 1 < P0.length; k++) { const [ax, az] = P0[k], [bx, bz] = P0[k + 1], d = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(d / 1.5)); for (let q = 0; q < m; q++) S.push([ax + (bx - ax) * q / m, az + (bz - az) * q / m]); }
        S.push(P0[P0.length - 1]);
        for (let k = 0; k < S.length; k += 2) exclPush(S[k][0], S[k][1], hw + 0.7);
        for (const [x, z] of S) keepT.push([x, z, hw + VRC * 1.42]);   // (a terrace's step reaches a cell's diagonal past its vertex)
        let prev = null;
        for (let k = 0; k < S.length; k++) {
          const [x, z] = S[k], a = S[Math.max(0, k - 1)], b = S[Math.min(S.length - 1, k + 1)], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, px = -(b[1] - a[1]) / dl * hd, pz = (b[0] - a[0]) / dl * hd;
          let A = edgeAt(x + px, z + pz), Bq = edgeAt(x - px, z - pz); const road = A[3] && Bq[3], far = Math.min(A[6], Bq[6]) > 70;
          if (road || far) { prev = null; continue; }
          { const n = vrNear(x, z), i = n.i; if (i >= 0) { const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], si = lat > 0 ? 1 : 0;   // (across the parapets' line: a mouth)
            if (Math.abs(lat) < (si ? T.br[i] : T.bl[i]) + 2.5) laneM.push([si, i, hw]); } }
          const q = 0.93 + 0.1 * RL(), col = [c0[0] * q, c0[1] * q, c0[2] * q], one = !prev && A[3] !== Bq[3]; if (one) { if (A[3]) Bq = edgeAt(x - px, z - pz, true); else A = edgeAt(x + px, z + pz, true); }   // (the mouth: both its edges begin at the asphalt)
          if (Ln[1] === 2) { const f = sstep(8, 0.5, (S.length - 1 - k) * 1.5), gc = krGCol(x, z); for (let c = 0; c < 3; c++) col[c] += (gc[c] - col[c]) * f; }
          const cur = [A, Bq, col];
          if (prev) { const [pA, pB, pc] = prev; if (Ln[1] === 2) armQ(pA, pB, Bq, A, pc, col); else gL.quadUp([pA[0], pA[1], pA[2]], [pB[0], pB[1], pB[2]], [Bq[0], Bq[1], Bq[2]], [A[0], A[1], A[2]], [pc, pc, col, col], [[pA[0] / 4, -pA[2] / 4], [pB[0] / 4, -pB[2] / 4], [Bq[0] / 4, -Bq[2] / 4], [A[0] / 4, -A[2] / 4]]); nLane++; }
          prev = cur;
        }
        if (Ln[1] && gL.P.length / 3 > v0) laneE.push([v0, gL.P.length / 3, S, hd, Ln[1] === 2 ? 7 : 0]);
      }
      for (const Pz of def.plazas || []) {
        const P0 = []; for (let k = 0; k + 1 < Pz.length; k += 2) P0.push(new THREE.Vector2(Pz[k], Pz[k + 1]));
        const h = VRC / 2, G = P.G, c0 = LK.pal.plaza || [0.8, 0.79, 0.76], done = new Set();
        let ux = 1, uz = 0, lm = 0; P0.forEach((p, k) => { const e = P0[(k + 1) % P0.length], l = Math.hypot(e.x - p.x, e.y - p.y); if (l > lm) { lm = l; ux = (e.x - p.x) / l; uz = (e.y - p.y) / l; } });   // (the bays along its longest edge)
        const uvP = (e) => [(e[0] * ux + e[2] * uz) / 16, (e[2] * ux - e[0] * uz) / 16], shP = (e) => { const q = 1 + 0.07 * Math.sin(e[0] * 0.31 + 1.7 * Math.sin(e[2] * 0.17)) * Math.cos(e[2] * 0.27 + e[0] * 0.11); return [c0[0] * q, c0[1] * q, c0[2] * q]; };   // (broad faint patches, so the tile does not show)
        const offV = (e) => e[4] >= 0 ? Math.hypot(e[0] - T.px[e[4]], e[2] - T.pz[e[4]]) - vp[e[5] > 0 ? 1 : 0][e[4]][4][0] : 1e9;   // [m past the verge's outer edge]
        for (const tri of THREE.ShapeUtils.triangulateShape(P0, [])) {
          const E = tri.map(k => [P0[k].x, P0[k].y]), xs = E.map(v => v[0]), zs = E.map(v => v[1]);
          for (let b = Math.floor((Math.min(...zs) - G.z0) / h); G.z0 + b * h < Math.max(...zs); b++) for (let a = Math.floor((Math.min(...xs) - G.x0) / h); G.x0 + a * h < Math.max(...xs); a++) {
            const x0 = G.x0 + a * h, z0 = G.z0 + b * h, A = [x0, z0], B = [x0 + h, z0], C = [x0, z0 + h], D = [x0 + h, z0 + h];
            let any = false;
            for (const [u, v, w2] of [[A, B, C], [D, C, B]]) { const pc = cut(E, u, v, w2); if (pc.length < 3) continue;
              const Q = pc.map(([x, z]) => edgeAt(x, z)); if (Q.every(e => e[3])) continue;   // (all on the asphalt)
              any = true;
              const put = (t, n) => {   // a triangle; over the verge and the ditch in 16 (their profile bends inside it)
                if (n) { const m = [0, 1, 2].map(k => [(t[k][0] + t[(k + 1) % 3][0]) / 2, (t[k][1] + t[(k + 1) % 3][1]) / 2]); for (const f of [[t[0], m[0], m[2]], [m[0], t[1], m[1]], [m[2], m[1], t[2]], m]) put(f, n - 1); return; }
                const V = t.map(([x, z]) => edgeAt(x, z)); if (V.every(e => e[3])) return;
                for (const e of V) { const o = offV(e); if (o < 3) e[1] += (e[3] ? 0 : 0.07 * sstep(3, 0.5, o)) + 0.12 * Math.max(0, 1 - Math.abs(o) / 1.5); }   // (over the seam of the verge and the ground; 7 cm more over the verge, whose folds showed through it, run out over 2.5 m past it: a step between the cells left slits)
                gP.triUp(V[0], V[1], V[2], V.map(shP), V.map(uvP)); };
              const vg = Q.some(e => offV(e) < 3);
              for (let k = 1; k + 1 < pc.length; k++) put([pc[0], pc[k], pc[k + 1]], vg ? 2 : 0);
              nPlaza++; }
            const key = a + ',' + b; if (!any || done.has(key)) continue; done.add(key);
            const x = x0 + h / 2, z = z0 + h / 2, i = vrNear(x, z).i; plazaX.push([x, z, h * 0.71 + 0.5]); keepT.push([x, z, h * 0.71 + VRC * 1.42]);
            if (i >= 0) { const lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], si = lat > 0 ? 1 : 0; if (Math.abs(lat) < (si ? T.br[i] : T.bl[i]) + 2.5) laneM.push([si, i, h / 2]); } } }   // (as the lanes: the parapets open across it)
      }
      if (!gL.empty) { const m = new THREE.Mesh(gL.geometry(), new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
        krNorMix(m.geometry, () => 0.85);   // (the side roads: no darker facets where they follow the ground's folds)
        if (laneE.length) krPot(m.geometry, m.material, laneE, KRU.krLc);
        m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
      if (!gP.empty) { const m = new THREE.Mesh(gP.geometry(), new THREE.MeshLambertMaterial({ map: krPlosTex(), vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
        krNorMix(m.geometry, () => 0.85); m.material.userData.wet = true; m.name = 'ploscad';   // (the paved area: as the side roads; darker in the rain, as the road)
        m.material.onBeforeCompile = (sh) => { sh.uniforms.krLc = KRU.krLc;   // (winter: snow over the concrete, the season's white of the vertices with only a trace of the bays)
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec2 krLc;')
            .replace('#include <map_fragment>', '#include <map_fragment>\nif ( krLc.x > 0.0 ) diffuseColor.rgb = diffuse * ( 0.7 + 0.32 * texture2D( map, vUv ).rgb );'); };
        m.material.customProgramCacheKey = () => 'krPlos';
        m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110), ledg = new Chunks(110), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (ban: the race's boards, ban2: the signs; ledg: the canyon's ledges, no shadow)
    const fans = [[0.84, 0.16, 0.14], [0.95, 0.95, 0.94], [0.12, 0.26, 0.56], [0.97, 0.82, 0.1], [0.18, 0.46, 0.3], [0.5, 0.32, 0.2], [0.12, 0.14, 0.2], [0.86, 0.62, 0.42], [0.46, 0.66, 0.86], [0.7, 0.2, 0.36]];
    const CR = crowdCtx({ gH: caGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: () => false, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const board = (k) => { const v1 = 1 - (4 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };   // a place board of the second atlas: [v0, v1, u0, u1]
    const tabla = (g, x, y, z, tx, tz, W, H, yb, [v0, v1, u0, u1]) => {   // a sign on two posts, read from +t only, its back the grey metal of cell 24 (y the ground at its foot, yb its lower edge)
      const ux = tz, uz = -tx, hd = Math.atan2(tx, tz);
      for (const f of [-1, 1]) { const px = x + ux * W * 0.32 * f - tx * 0.05, pz = z + uz * W * 0.32 * f - tz * 0.05, yg = Math.min(y, caGround(px, pz)) - 0.2; box(g, px, yg, pz, 0.07, yb + H * 0.9 - yg, 0.07, hd, [0.6, 0.61, 0.63]); }
      const q = (d, y0) => [x + ux * W / 2 * d, y0, z + uz * W / 2 * d], put = (o, A, B, C, D, uv) => { const sh = (p) => [p[0] + tx * o, p[1], p[2] + tz * o]; ban2.quadO(sh(A), sh(B), sh(C), sh(D), W1, [x - tx * o, yb + H / 2, z - tz * o], uv); };
      put(0.03, q(-1, yb), q(1, yb), q(1, yb + H), q(-1, yb + H), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      put(-0.012, q(-1, yb), q(1, yb), q(1, yb + H), q(-1, yb + H), [[0.005, 0.505], [0.12, 0.505], [0.12, 0.62], [0.005, 0.62]]); };
    const signAt = (s, side, k, o) => { const [bx, bz, bi] = onSide(s, side, o || 1.4); if (excluded(bx, bz)) return;   // a place board on a post, facing the cars
      const by = caGround(bx, bz), [v0, v1, u0, u1] = board(k); tabla(scen.get(bx, bz), bx, by, bz, -T.tx[bi], -T.tz[bi], 3.2, 0.8, by + 1.7, [v0, v1, u0, u1]); exclPush(bx, bz, 2); };
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(rowK, i);
      else {
        box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
        const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 12.8, 1.6, v0, v1);
      }
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, caGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    const carCols = [[0.9, 0.9, 0.88], [0.72, 0.12, 0.1], [0.62, 0.6, 0.56], [0.16, 0.16, 0.18], [0.82, 0.76, 0.62], [0.24, 0.36, 0.5], [0.95, 0.95, 0.94]];
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, at: vergeAt, ground: caGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- the houses (placed above): walls in the look's colours (LK.house), a tiled gable roof or a flat concrete one; by their kind (def.bld's
       last: 0 a house, 1 a temple, a shrine or a church, 2 a shop, a school or a hall) the temples whitewashed, taller, under a steeper gable,
       the halls a little taller under a flat roof. The walls from under the lowest ground to the highest; the people kept out of them (one
       mesh) ---- */
    let nBld = 0;
    {
      const RB = rng(LK.seed + 20), gh = new GB(), HS = LK.house;
      for (const b of B) {
        if (b.out) continue;
        let lo = 1e9, hi = -1e9; for (const [px, pz] of bPts(b)) { const h = caGround(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
        const { x, z, L, W, ang, h0, kind } = b, tmpl = kind === 1, hall = kind === 2;
        const col = tmpl ? vary([0.92, 0.9, 0.85], RB, 0.04) : vary(HS.cols[Math.floor(RB() * HS.cols.length)], RB, 0.05), H = h0 > 0 ? clamp(h0, 2.6, 12) : tmpl ? 5.6 : hall ? 4.2 : RB() < HS.tall ? 5.8 : 3.0;
        box(gh, x, lo - 1.2, z, L, hi - lo + H + 1.2, W, ang, col, col);
        if (tmpl || (!hall && RB() < HS.gable)) gable(gh, x, hi + H, z, L + 0.5, W + 0.5, tmpl ? Math.min(W * 0.6, 4) : Math.min(W * 0.42, 2.4), ang, vary(HS.roofs ? HS.roofs[Math.floor(RB() * HS.roofs.length)] : HS.roof, RB, 0.05), col);   // (the look's roofs: one of its colours each)
        else box(gh, x, hi + H, z, L + 0.3, 0.22, W + 0.3, ang, HS.flat, HS.flat);
        CR.block(x, z, L + 1, W + 1, ang); nBld++;
      }
      addM(gh, lMat);
    }

    /* ---- the start: gantry with the start lights, the timing hut, the road closed behind it ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      if (!TB) {
        box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const [hx, hz] = hutAt, hy = caGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut: plastered white, a flat roof (kept clear above)
      box(gh, hx, hy - 0.4, hz, 4.0, 3.1, 2.8, T.hd[i], [0.9, 0.89, 0.85], [0.58, 0.57, 0.54]); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.26, 0.3], null, true);
      CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = banAt, by = caGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); }
    }

    /* ---- the checkpoints: a blue gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.12, 0.3, 0.56]));

    /* ---- the finish: chequered gantry, the board of the place, the cars' park with cars, people about; the road closed farther on ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      const sdP = padF.sd, [sx, sz, si] = brdAt, sy = caGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;   // the board: on posts, leaning back (kept clear above)
      for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.3, 0.3, 0.3]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.3, 0.3, 0.3]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.38, 0.37, 0.35], [0.5, 0.49, 0.46]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh), fq = Math.min(1, padF.r / 12);   // (two rows of four, a little towards the road: within the plot's level part, the 5 m mesh bending towards the slope round its last 3 m)
      for (let k = 0; k < 10; k++) { const a = ((k % 5) - 2) * 4.6 * fq, b = ((k < 5 ? -3.8 : 3.8) - 1) * fq * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5 || k === 2 || k === 7) continue;
        parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[k % carCols.length], R, 0.2)); }
      for (let k = 0; k < 8; k++) { const px = padF.x + (R() - 0.5) * 22 * fq, pz = padF.z + (R() - 0.5) * 22 * fq; if (vrNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }   // (people about, on the plot as it is)
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      out.marks.finish = [padF.x, padF.z];
    }

    /* ---- the viewpoints (def.views): a level terrace beside the road, a low stone wall round its outer half with a light top, a few people
       looking out; on the first a board with a picture of the hills (no words) ---- */
    {
      const st = [0.38, 0.37, 0.35], top = [0.88, 0.87, 0.83];
      views.forEach((v, kv) => {
        const g = scen.get(v.x, v.z), y = v.h, rx = v.x - T.px[v.i], rz = v.z - T.pz[v.i], rl = Math.hypot(rx, rz) || 1, oa = Math.atan2(rz / rl, rx / rl), rr = v.r;
        const at = (a, r, yy) => [v.x + Math.cos(a) * r, yy, v.z + Math.sin(a) * r];   // the wall: one curve of 16 pieces, its inner face, its outer face down onto the slope, its top
        { const F = (a, r, m) => { const q = m * (0.82 + 0.3 * P.n2(v.x * 0.7 + Math.cos(a) * r * 0.9, v.z * 0.7 + Math.sin(a) * r * 0.9)); return [0.47 * q, 0.467 * q, 0.45 * q]; };   // (round 8: grey gravel, uneven, lighter where it is trodden: no more one flat colour of red earth)
            // the terrace's floor of gravel, level where the 5 m mesh bends down towards the drop round its rim, its edge down to the ground
          for (let k = 0; k < 16; k++) { const A = at(k / 16 * TAU, rr - 0.2, y + 0.04), B = at((k + 1) / 16 * TAU, rr - 0.2, y + 0.04);
            const a = k / 16 * TAU;
            g.quadO(A, B, [B[0], Math.min(caGround(B[0], B[2]), y) - 0.3, B[2]], [A[0], Math.min(caGround(A[0], A[2]), y) - 0.3, A[2]], F(a, rr, 0.7), [v.x, y + 0.04, v.z]); } }
        {   // (round 17: the floor in the shoulder's own gravel (sMat), pebbles and trodden silt, weeds along the wall's foot: it was one smooth grey polygon)
          const gF = new GB(true), RK = [0, 0.3, 0.58, 0.8, 1], uvF = (p) => [p[0] / 4, -p[2] / 4], T0 = (k, j) => at(k / 20 * TAU, (rr - 0.2) * RK[j], y + 0.045), Fc = (p, j) => { const n = P.n2(p[0] * 0.43 + 5, p[2] * 0.43), n1 = P.n2(p[0] * 0.19, p[2] * 0.19 + 11), q = 1.08 * (0.88 + 0.22 * n), t = clamp(n1 * 0.9 - 0.1, 0, 1),
            c = krCol(p[0], p[2], y, 1, 2.2), w = clamp(sstep(0.62, 1.05, RK[j] * 0.9 + (n - 0.5) * 0.7), 0, 1); return [0, 1, 2].map((e) => lerp(lerp([0.6, 0.6, 0.57][e], [0.52, 0.485, 0.41][e], t), c[e], w) * q); };
          for (let k = 0; k < 20; k++) for (let j = 0; j < 4; j++) { const V = [T0(k, j), T0(k, j + 1), T0(k + 1, j + 1), T0(k + 1, j)], C = [Fc(V[0], j), Fc(V[1], j + 1), Fc(V[2], j + 1), Fc(V[3], j)]; if (j) gF.quadUp(...V, C, V.map(uvF)); else gF.triUp(V[0], V[1], V[2], [C[0], C[1], C[2]], [uvF(V[0]), uvF(V[1]), uvF(V[2])]); }
          const m = new THREE.Mesh(gF.geometry(), sMat); m.receiveShadow = true; m.name = 'razgledTla'; root.add(m); }
        for (let k = 0; k < 16; k++) { const a = oa - 1.35 + 2.7 * k / 16, b = oa - 1.35 + 2.7 * (k + 1) / 16, am = (a + b) / 2, mx = v.x + Math.cos(am) * rr, mz = v.z + Math.sin(am) * rr; if (vrNear(mx, mz).dd < 1.2) continue;
          const q = 0.9 + 0.16 * rpHash(k, 91 + kv), fc = [st[0] * q, st[1] * q, st[2] * q], inn = at(am, rr, y + 0.1), lo = Math.min(caGround(mx, mz), y) - 1.2;
          g.quadO(at(a, rr - 0.25, y - 0.3), at(b, rr - 0.25, y - 0.3), at(b, rr - 0.25, y + 0.6), at(a, rr - 0.25, y + 0.6), fc, inn);
          g.quadO(at(a, rr + 0.25, lo), at(b, rr + 0.25, lo), at(b, rr + 0.25, y + 0.6), at(a, rr + 0.25, y + 0.6), fc, inn);
          g.quadO(at(a, rr - 0.25, y + 0.6), at(b, rr - 0.25, y + 0.6), at(b, rr + 0.25, y + 0.6), at(a, rr + 0.25, y + 0.6), top, inn); }
        for (let k = 0; k < 3; k++) { const a = oa + (R() - 0.5) * 1.6, d = rr - 1 - R(); const px = v.x + Math.cos(a) * d, pz = v.z + Math.sin(a) * d; if (vrNear(px, pz).dd < 1.5) continue;
          crowdPut(CR, px, y + 0.05, pz, Math.cos(a), Math.sin(a), { col: fans[Math.floor(R() * fans.length)], staff: true }, 1); }   // (the view's own visitors, not the race's spectators: kept on a real road as its crew are, fewFans)
        if (kv === 0) {   // the board: on two posts at the terrace's edge by the road, facing it
          const fx = -rx / rl, fz = -rz / rl, bx = v.x + fx * (rr - 1.2), bz = v.z + fz * (rr - 1.2), ux = -fz, uz = fx;
          for (const o of [-0.75, 0.75]) box(g, bx + ux * o, y - 0.2, bz + uz * o, 0.1, 1.9, 0.1, -oa, [0.36, 0.26, 0.16]);
          bannerQ(bx, y + 0.75, bz, fx, fz, 1.8, 0.9, 1 - 4 / 8, 1 - 3 / 8, 4 / 8, 6 / 8, ban2, -0.15);
        }
      });
    }

    /* ---- the landmarks by the road (def.marks [x, z, kind]; all generic, no names or signs of their own): the memorial (a white obelisk on a
       stepped plinth of grey stone), the shrine (a small altar under a tiled roof, red pillars), the museum (a low hall with a tiled roof), the
       café (a small house with a flat roof and a terrace with a railing); each where the map has it, set back to clear the barrier ---- */
    const jarT = [];   // (where the drain lies: no rock on it)
    let nMarks = 0, nBoards = 0, nGates = 0, nKarst = 0, nLedge = 0, nX = 0, nGranite = 0;
    {
      const gm = new GB(), RM = rng(LK.seed + 40);
      for (const { x, z, i, sd, kind, r, pad } of marks) {   // (placed with their plots above, clear of all that stands before them)
        const hd = T.hd[i], c = Math.cos(hd), s = Math.sin(hd);
        const under = (L, W, v0) => { let lo = 1e9, hi = -1e9;   // the terrain mesh under a footprint (L along the road, W across, its middle v0 out): its corners, its edges' middles and its middle
          for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = a * L / 2, v = sd * v0 + b * W / 2, h = caGround(x + u * c - v * s, z + u * s + v * c); lo = Math.min(lo, h); hi = Math.max(hi, h); }
          return [lo, hi]; };
        let y0 = pad ? pad.h : null;
        if (y0 == null) { let lo = 1e9, hi = -1e9; for (const [a, b] of [[-r, -r], [r, -r], [r, r], [-r, r], [0, 0]]) { const h = caGround(x + a * 0.7, z + b * 0.7); lo = Math.min(lo, h); hi = Math.max(hi, h); } y0 = Math.max(lo, hi - 1.6); }   // (no plot: cut into the slope, its outer edge on a footing)
        if (kind === 'monument') {   // (the plinth's top at least 0.15 m out of the ground all round, its foot under it)
          const st = [0.6, 0.6, 0.58], st2 = [0.7, 0.69, 0.66], wh = [0.92, 0.92, 0.9], [lo, hi] = under(7, 7, 0), y = Math.max(y0, hi - 0.25), yb = Math.min(y - 2.5, lo - 0.15);
          box(gm, x, yb, z, 7, y + 0.4 - yb, 7, hd, st, st2); box(gm, x, y + 0.4, z, 4.6, 0.6, 4.6, hd, st2, st2); box(gm, x, y + 1.0, z, 3, 0.6, 3, hd, st2, st2);
          box(gm, x, y + 1.6, z, 1.25, 8.4, 1.25, hd, wh, wh); cone(gm, x, y + 10.0, z, 0.9, 1.3, 4, wh, wh, hd + Math.PI / 4);
        } else if (kind === 'shrine') {
          const red = [0.66, 0.16, 0.12], roofC = [0.36, 0.3, 0.27], wall = [0.84, 0.8, 0.7], [lo, hi] = under(3.2, 3.2, 0), y = Math.max(y0, hi - 0.15), yb = Math.min(y - 2, lo - 0.15);
          box(gm, x, yb, z, 3.2, y + 0.3 - yb, 3.2, hd, [0.58, 0.58, 0.56], [0.62, 0.62, 0.6]); box(gm, x, y + 0.3, z, 1.8, 1.4, 1.4, hd, wall, wall);
          for (const [a, b] of [[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]]) box(gm, x + a * c - b * s, y + 0.3, z + a * s + b * c, 0.18, 2.0, 0.18, hd, red, red);
          gable(gm, x, y + 2.3, z, 3.4, 3.4, 1.0, hd, roofC, red);
        } else if (kind === 'trail') {   // the trailhead: the trails' map board under a little roof on two posts facing the road (generic: a blank panel, no words), stone
          // steps up from it into the forest
          const wd = [0.4, 0.28, 0.17], pn = [0.84, 0.82, 0.74], st = [0.56, 0.55, 0.52], [lo, hi] = under(2.4, 1.2, 0), y = Math.max(y0, hi - 0.2);
          for (const u of [-0.95, 0.95]) box(gm, x + u * c, lo - 0.3, z + u * s, 0.12, y - lo + 2.55, 0.12, hd, wd, wd);
          box(gm, x, y + 0.85, z, 1.95, 1.1, 0.08, hd, wd, wd); box(gm, x - T.nx[i] * sd * 0.05, y + 0.9, z - T.nz[i] * sd * 0.05, 1.75, 0.95, 0.02, hd, pn, pn);
          gable(gm, x, y + 2.2, z, 2.5, 0.95, 0.35, hd, [0.38, 0.24, 0.17], wd);
          for (let k = 0; k < 5; k++) { const v = 1.4 + k * 0.75, px = x + T.nx[i] * sd * v + c * 1.5, pz = z + T.nz[i] * sd * v + s * 1.5, gy = caGround(px, pz);
            box(gm, px, gy - 0.35, pz, 1.3, 0.47, 0.62, hd, st, [st[0] * 1.08, st[1] * 1.08, st[2] * 1.08]); }
        } else {   // the museum, the café
          const big = kind === 'museum', Lb = big ? 12 : 8, Wb = big ? 6.5 : 5.5, H = big ? 4.2 : 3.2, col = vary(big ? [0.86, 0.84, 0.78] : [0.9, 0.86, 0.72], RM, 0.04);
          const [lo, hi] = under(Lb, Wb, 0), vt = Wb / 2 + 1.8, [loT, hiT] = big ? [lo, hi] : under(Lb, 3.4, vt);
          const y = Math.max(y0, hi - 1.6, big ? -1e9 : hiT - 0.05), yb = Math.min(y - 2.2, lo - 0.15);   // (the walls' foot under the ground all round; the café's terrace out of it)
          box(gm, x, yb, z, Lb, y + H - yb, Wb, hd, col, col);
          krHisa(gm, { x, z, hd, sd, L: Lb, W: Wb, H, y, tla: caGround, big, col, seed: LK.seed + 41 + nMarks });
          if (!big) { box(gm, x, y + H, z, Lb + 0.4, 0.25, Wb + 0.4, hd, [0.58, 0.56, 0.52], [0.58, 0.56, 0.52]);
            const tx = x + T.nx[i] * sd * vt, tz = z + T.nz[i] * sd * vt, dk = [0.5, 0.4, 0.3], tb = Math.min(y - 2.4, loT - 0.15);   // the terrace on the far side from the road, its railing
            box(gm, tx, tb, tz, Lb, y + 0.1 - tb, 3.4, hd, [0.6, 0.6, 0.58], dk);
            const ox = tx + T.nx[i] * sd * 1.65, oz = tz + T.nz[i] * sd * 1.65; for (const q of [0.45, 0.9]) box(gm, ox, y + 0.1 + q, oz, Lb, 0.07, 0.07, hd, dk, dk);   // (round 20: posts and rails, it was one board)
            for (let k = 0; k <= 5; k++) { const u = (k / 5 - 0.5) * (Lb - 0.1); box(gm, ox + c * u, y + 0.1, oz + s * u, 0.09, 0.95, 0.09, hd, dk, dk); } }
          for (let k = 0; k < (big ? 3 : 4); k++) { const a = RM() * TAU, d = r + 1 + RM() * 2, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (vrNear(px, pz).dd < 1.5 || excluded(px, pz)) continue; person(px, pz, RM() * TAU); }
        }
        exclPush(x, z, r + 1.5); CR.block(x, z, 2 * r, 2 * r, hd); nMarks++;
      }
      for (const [mx, mz] of def.boards || []) {   // the information boards (def.boards): a blank panel in a wooden frame on two posts, facing the road (generic: no text, no names)
        const n = vrNear(mx, mz); if (n.i < 0) continue;
        const i = n.i, lat = (mx - T.px[i]) * T.nx[i] + (mz - T.pz[i]) * T.nz[i], sd = lat >= 0 ? 1 : -1, back = Math.max(0, (sd > 0 ? T.br[i] : T.bl[i]) + 1.2 - Math.abs(lat));   // (where the map has it, or pushed out to 1.2 m beyond the barrier)
        const x = mx + T.nx[i] * sd * back, z = mz + T.nz[i] * sd * back; if (excluded(x, z) || vrNear(x, z).dd < 0.8) continue;   // (none in the verge of another leg)
        const hd = T.hd[i], g = scen.get(x, z), wd = [0.36, 0.26, 0.16], fc = [0.86, 0.84, 0.76], ends = [-0.62, 0.62].map(u => [x + T.tx[i] * u, z + T.tz[i] * u]), gy = ends.map(([px, pz]) => caGround(px, pz)), y = Math.max(gy[0], gy[1]);
        ends.forEach(([px, pz], k) => box(g, px, gy[k] - 0.25, pz, 0.08, y + 2.0 - gy[k], 0.08, hd, wd));   // (each post into the ground where it stands)
        box(g, x, y + 0.85, z, 1.4, 0.9, 0.07, hd, wd, wd); box(g, x - T.nx[i] * sd * 0.04, y + 0.9, z - T.nz[i] * sd * 0.04, 1.28, 0.8, 0.02, hd, fc, fc);   // (the frame, the panel on its face to the road)
        exclPush(x, z, 1.6); CR.avoid(x, z, 1.0); nBoards++;
      }
      for (const [gx, gz, ga] of def.gates || []) {   // the lift gate (def.gates [x, z, the side road's heading]; OSM barrier=lift_gate): across the concrete road
        // to the memorial ~20 m off the track, its boom down, striped red and white; a post each side of the road's 3.5 m, the counterweight on one
        const g = scen.get(gx, gz), hb = ga + Math.PI / 2, c = Math.cos(hb), s = Math.sin(hb), red = [0.78, 0.16, 0.13], wh = [0.93, 0.92, 0.9], gr = [0.6, 0.61, 0.6];
        const ends = [-2.3, 2.3].map(u => [gx + c * u, gz + s * u]), gy = ends.map(([px, pz]) => caGround(px, pz)), y = Math.max(gy[0], gy[1]);
        ends.forEach(([px, pz], k) => box(g, px, gy[k] - 0.3, pz, 0.2, y + 1.3 - gy[k], 0.2, hb, gr, gr));   // (the posts, each into the ground where it stands)
        box(g, ends[0][0], y + 1.0, ends[0][1], 0.45, 0.3, 0.35, hb, gr, gr);   // (the pivot's housing)
        for (let k = 0; k < 6; k++) { const u = -2.1 + (k + 0.5) * 4.2 / 6; box(g, gx + c * u, y + 1.05, gz + s * u, 4.2 / 6, 0.1, 0.1, hb, k % 2 ? wh : red, k % 2 ? wh : red); }
        box(g, ends[0][0] - c * 0.55, y + 1.0, ends[0][1] - s * 0.55, 0.6, 0.2, 0.2, hb, gr, gr);   // (the counterweight behind the pivot)
        exclPush(gx, gz, 2.8); CR.avoid(gx, gz, 2.5); nGates++;
      }
      addM(gm, lMat, true);
    }
    if (LK.extras) { const RX = rng(LK.seed + 60);   // (the look's own pieces: their own random numbers, the others' unchanged)
      nX = LK.extras({ scen, R: RX, onSide, excluded, exclPush, CR, views, sStart, sFin, marks: out.marks, root, person: (x, z, ro, own, y) => crowdPut(CR, x, y == null ? caGround(x, z) : y, z, -Math.sin(ro), Math.cos(ro), { col: fans[Math.floor(RX() * fans.length)], staff: !!own }, 1) }); }   // (own: the place's own people, not spectators; y: on a floor)

    for (const [x, z, r] of plazaX) crSoft.add(exclPush(x, z, r));   // (the paved areas: no plant and no rock on them; the boards and the people above and the crowd stand there)
    /* ---- the low parapets where the ground falls away and round the outside of the bends (LK.para: the face, the top, its blocks round the
       hairpins in the warning colour; the ends of each run shut; before the start and past the finish only over the drops), a concrete one on the bridges, a marker post every ~50 m where there is none
       (knockable where it fits: krProps); chevrons on the outside of each hairpin ---- */
    let nRail = 0;
    {
      const mkPosts = [];
      const white = LK.para.hp, stone = LK.para.stone, back = LK.para.back;
      const mouth = ustja = [new Uint8Array(N), new Uint8Array(N)];   // the mouths of the plots beside the road (the viewpoints' terraces, the lay-bys, the cars' park): open, no post in them
      for (const p of P.pads) if (p.sd) { const si = p.sd > 0 ? 1 : 0, bar = p.sd > 0 ? T.br : T.bl, n = Math.ceil((p.r + 8) / T.ds);
        for (let j = Math.max(0, p.i - n); j <= Math.min(N - 1, p.i + n); j++) { const dx = p.x - T.px[j], dz = p.z - T.pz[j], al = dx * T.tx[j] + dz * T.tz[j], lat = (dx * T.nx[j] + dz * T.nz[j]) * p.sd;
          if (Math.abs(al) < p.r + 1 && lat > 0 && lat < bar[j] + p.r + 3) mouth[si][j] = 1; } }
      for (const [si, i, hw] of laneM) { const n = Math.ceil((hw + 1.5) / T.ds); for (let j = Math.max(0, i - n); j <= Math.min(N - 1, i + n); j++) mouth[si][j] = 1; }   // (and the lanes', def.lanes)
      if (SR) for (const si of [0, 1]) for (let i = 0; i < N; i++) if (SR.rez[si][i] & 1) mouth[si][i] = 1;   // (and the side roads', def.stranske)
      let nTuft = 0;
      const tuft = (i, side, o, y, h, s) => {   // a tuft of grass by the road's edge (round 3): three blades of a triangle each, fanned out and bent over away from the cars coming, so the sky lights them as it does the ground; dark at the root
        const g = scen.get(T.px[i], T.pz[i]), sd = 200 + side, dry = rpHash(s, sd) < 0.38, c = dry ? [0.74, 0.68, 0.42] : [0.5, 0.62, 0.27], c0 = [c[0] * 0.5, c[1] * 0.54, c[2] * 0.5];
        for (let b = 0; b < 3; b++) { const u = rpHash(s, sd + 3 + b), v = rpHash(s, sd + 9 + b), hb = h * (0.65 + 0.5 * v), ob = o + (b - 1) * h * 0.2, wd = h * (0.13 + 0.08 * u), lean = (b - 1) * hb * 0.55 + (u - 0.5) * hb * 0.7, bk2 = (v - 0.5) * 0.3, f = 1.05 * hb;
          const P = (oo, yy, a) => { const q = Pt(i, side * oo, yy); return [q[0] + T.tx[i] * a, q[1], q[2] + T.tz[i] * a]; };
          g.triO(P(ob - wd, y - 0.05, bk2), P(ob + wd, y - 0.05, bk2), P(ob + lean, y + hb, bk2 + f), c0, P(o, y + h * 0.3, bk2 + 4), c0, c); }
        nTuft++;
      };
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, nd = need[si], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (mouth[si][i] || onBr[i]) nd[i] = 0;   // (once the gaps are filled: the mouths stay open, the bridges have their own)
        kratke(nd);
        nRail += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.15 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        const wl = (i) => vp[si][i][2][0] < bar[i] + 0.44, ft = (i, e, y) => Math.min(y, vergeAt(i, side, bar[i] + 0.15 + e) - 0.1), eB = (i) => wl(i) ? 0.3 : 0.5;   // (the parapet's foot down into the drawn verge, nowhere over it; on a retaining wall its back flush with the wall's face, where the wall gives way to the bank down to the ground: no hole under it)
        for (let i = 0; i < N - 1; i++) {
          if (onBr[i] && onBr[i + 1]) {   // the bridge: a concrete parapet (its face, its back, its top; its ends shut)
            const g = scen.get(T.px[i], T.pz[i]), a = Q(i, -0.1, -0.05), b = Q(i + 1, -0.1, -0.05), c = Q(i + 1, 0.95, -0.05), d = Q(i, 0.95, -0.05), a2 = Q(i, -0.1, 0.4), b2 = Q(i + 1, -0.1, 0.4), c2 = Q(i + 1, 0.95, 0.4), d2 = Q(i, 0.95, 0.4), inn = Q(i, 0.4, 0.18);
            g.quadO(a, b, c, d, [0.68, 0.67, 0.64], inn); g.quadO(a2, b2, c2, d2, [0.6, 0.59, 0.56], inn); g.quadO(d, c, c2, d2, [0.76, 0.74, 0.7], inn);
            if (!onBr[i - 1]) g.quadO(a, a2, d2, d, [0.64, 0.63, 0.6], Q(i + 1, 0.4, 0.18)); if (!onBr[i + 2]) g.quadO(b, b2, c2, c, [0.64, 0.63, 0.6], inn);
          } else if (nd[i] && nd[i + 1]) {   // the parapet: its face to the road in stones of a shade each, its top (whitewashed in 2 m blocks round the hairpins), the back
            const g = scen.get(T.px[i], T.pz[i]), blk = Math.floor(i * T.ds / 2), q = 0.9 + 0.16 * rpHash(blk, 83 + si), fc = [stone[0] * q, stone[1] * q, stone[2] * q];
            const tc = hp[i] && blk % 2 ? white : LK.para.top;
            const j = i + 1, e = eB(i), f = eB(j), wf = wl(i) && wl(j), a = Q(i, ft(i, 0, -0.2)), b = Q(j, ft(j, 0, -0.2)), c = Q(j, 0.6), d = Q(i, 0.6);
            const a2 = Q(i, wf ? -0.6 : ft(i, e, -0.6), e), b2 = Q(j, wf ? -0.6 : ft(j, f, -0.6), f), c2 = Q(j, 0.6, f), d2 = Q(i, 0.6, e), inn = Q(i, 0.2, 0.15);
            // the face weathered: a dirty foot with moss where the water stands, a joint at every block, drain holes, dark streaks down from the top, the paint worn
            const K = (v, k) => [v[0] * k, v[1] * k, v[2] * k], ms = rpHash(blk, 91 + si), m = Q(i, 0.17), n = Q(j, 0.17), ft0 = ms < 0.35 ? [0.36, 0.4, 0.27] : [0.42, 0.39, 0.33], fu = K(fc, 0.9 + 0.12 * ms), fm = K(fc, 0.86);
            g.quadO(a, b, n, m, null, inn, null, [ft0, ft0, fm, fm]); g.quadO(m, n, c, d, null, inn, null, [fm, fm, fc, fu]);
            const wr = 0.72 + 0.28 * rpHash(blk, 95 + si), tw = [lerp(LK.para.top[0] * 0.86, tc[0], wr), lerp(LK.para.top[1] * 0.86, tc[1], wr), lerp(LK.para.top[2] * 0.86, tc[2], wr)];
            g.quadO(a2, b2, c2, d2, back, inn); g.quadO(d, c, c2, d2, tw, inn);
            if (rpHash(i, 161 + si) < 0.4) tuft(i, side, bar[i] + 0.06, vergeAt(i, side, bar[i] + 0.06), 0.14 + 0.2 * rpHash(i, 163 + si), i * 2 + 7001);
            const Z = (t, y) => { const u = Q(i, y, -0.012), v = Q(j, y, -0.012); return [lerp(u[0], v[0], t), lerp(u[1], v[1], t), lerp(u[2], v[2], t)]; }, pl = (t0, t1, y0, y1, t2, t3, col) => g.quadO(Z(t0, y0), Z(t1, y0), Z(t3, y1), Z(t2, y1), col, inn);
            pl(0, 0.03, -0.1, 0.6, 0, 0.03, [0.3, 0.29, 0.27]);
            if (blk % 3 === 1) pl(0.4, 0.58, -0.04, 0.12, 0.4, 0.58, [0.13, 0.12, 0.11]);
            if (ms > 0.45) { const t0 = 0.12 + rpHash(blk, 97 + si) * 0.6; pl(t0 + 0.02, t0 + 0.05, 0.6 - 0.18 - 0.36 * ms, 0.6, t0 - 0.02, t0 + 0.1, K(fc, 0.74)); }
            if (!nd[i - 1]) g.quadO(a, a2, d2, d, fc, Q(i + 1, 0.2, 0.25)); if (!nd[i + 2]) g.quadO(b, b2, c2, c, fc, inn);   // (where the run starts and ends: its end shut, no hollow towards the cars)
          } else if (!nd[i] && !mouth[si][i] && !onBr[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !bk[si][i]) mkPosts.push([i, side]);
        }
      }
      // the drain along the hill's side (round 1): a shallow channel of concrete beyond the posts, its two pale lips over a dark, silted bed, a joint every 4 m; only where
      // there is no parapet, no mouth and no drop, in runs of at least 24 m, drawn on the ground (it goes over the verge and the terrain, it moves neither)
      let nJar = 0;
      for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br : T.bl, J = new Array(N).fill(null);
        for (let i = 3; i < iE - 3; i++) { if (need[si][i] || need[si][i - 1] || need[si][i + 1] || mouth[si][i] || bk[si][i] || onBr[i] || drop[si][i] || vp[si][i][2][1] < -2.6 || bar[i] > w + 5 || Math.abs(bar[i] - bar[i - 1]) > 0.5) continue;
          const b0 = bar[i] + 0.6, y = (o) => { const q = side * o; return Math.max(vergeAt(i, side, o), caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i]); }, yb = Math.max(y(b0 + 0.25), y(b0 + 0.5), y(b0 + 0.75)) + 0.03;
          if (yb > 0.5 || yb < -0.75 || y(b0 + 2.4) < yb - 0.3 || excluded(T.px[i] + T.nx[i] * side * (b0 + 0.5), T.pz[i] + T.nz[i] * side * (b0 + 0.5))) continue;
          const yl = Math.max(yb + 0.2, y(b0) + 0.04), yr = Math.max(yb + 0.24, y(b0 + 1.1) + 0.05); J[i] = [[b0 - 0.02, yl - 0.35], [b0, yl], [b0 + 0.2, yl], [b0 + 0.3, yb], [b0 + 0.72, yb], [b0 + 0.84, yr], [b0 + 1.04, yr], [b0 + 1.06, yr - 0.4]]; }
        const mix2 = (A, B, t) => A.map((a, q) => [lerp(a[0], B[q][0], t), lerp(a[1], B[q][1], t)]);   // (round 8: a gap of up to 4 samples bridged where nothing else stands in it; the runs at least 36 m long, both their ends sunk into the grass over 8 m: no short pieces, no cut ends)
        for (let i = 4; i < N - 6; i++) if (!J[i] && J[i - 1]) { let e = i; while (e < N && e - i < 4 && !J[e]) e++; if (!J[e] || Math.abs(J[e][3][1] - J[i - 1][3][1]) > 0.4) continue;
          let ok = true; for (let k = i; k < e; k++) if (need[si][k] || mouth[si][k] || bk[si][k] || onBr[k] || drop[si][k] || vp[si][k][2][1] < -2.6) ok = false; if (!ok) continue;
          const A = J[i - 1], B = J[e]; for (let k = i; k < e; k++) J[k] = mix2(A, B, (k - i + 1) / (e - i + 1)); }
        for (let i = 0; i < N;) { if (!J[i]) { i++; continue; } let j = i; while (j < N && J[j]) j++; const dolg = j - i >= 18;
          if (dolg) for (let k = 0; k < 4; k++) for (const q of [i + k, j - 1 - k]) J[q] = J[q].map(v => [v[0], v[1] - [0.5, 0.33, 0.18, 0.07][k]]);
          // (round 18: the colours are those of the two stations, blended along the piece: silt, moss and lip run on along the drain, no flat piece ends beside another)
          const jn = (k, st, sd) => { const a = Math.floor(k / st), f = k / st - a; return lerp(rpHash(a, sd + si), rpHash(a + 1, sd + si), f * f * (3 - 2 * f)); },
            jcs = (k) => { const h = jn(k, 5, 151), lip = 0.4 + 0.08 * h, wet = 0.25 + 0.07 * jn(k, 3, 153), mo = 0.55 * sstep(0.45, 0.8, jn(k, 8, 155)), bed = [lerp(wet * 1.3, wet * 1.02, mo), lerp(wet * 1.2, wet * 1.1, mo), lerp(wet * 1.0, wet * 0.74, mo)];
              return [[0.4, 0.38, 0.33], [lip, lip * 0.985, lip * 0.94], [0.36, 0.35, 0.31], bed, [0.37, 0.36, 0.32], [lip * 0.95, lip * 0.94, lip * 0.88]]; };
          if (dolg) for (let k = i, c0 = jcs(i), c1; k + 1 < j; k++, c0 = c1) { const g = scen.get(T.px[k], T.pz[k]), jt = k % 2 === 0; c1 = jcs(k + 1);
            for (let q = 0; q < 6; q++) { const A = J[k][q], B = J[k][q + 1], C = J[k + 1][q + 1], D = J[k + 1][q];
              const inn = Pt(k, side * (bar[k] + 1.1), -6); g.quadO(Pt(k, side * A[0], A[1]), Pt(k, side * B[0], B[1]), Pt(k + 1, side * C[0], C[1]), Pt(k + 1, side * D[0], D[1]), c0[q], q === 0 ? Pt(k, side * (A[0] + 0.5), A[1]) : inn, null, [c0[q], c0[q], c1[q], c1[q]]); }
            if (jt) for (const q of [1, 5]) { const A = J[k][q], B = J[k][q + 1], f = (o, y, t) => { const u = Pt(k, side * o, y + 0.012), v = Pt(k + 1, side * (o - J[k][1][0] + J[k + 1][1][0]), J[k + 1][q][1] + 0.012); return [lerp(u[0], v[0], t), lerp(u[1], v[1], t), lerp(u[2], v[2], t)]; };
              g.quadUp(f(A[0], A[1], 0), f(B[0], B[1], 0), f(B[0], B[1], 0.03), f(A[0], A[1], 0.03), [[0.27, 0.26, 0.24], [0.27, 0.26, 0.24], [0.27, 0.26, 0.24], [0.27, 0.26, 0.24]]); }
            jarT.push(T.px[k] + T.nx[k] * side * (bar[k] + 1.1), T.pz[k] + T.nz[k] * side * (bar[k] + 1.1)); nJar++;
            for (const [q, o0, od, pr] of [[0, 1.72, 0.55, 0.62], [1, 0.12, 0.4, 0.3]]) if (rpHash(k, 165 + si * 2 + q) < pr) { const o = bar[k] + o0 + od * rpHash(k, 171 + si * 2 + q), qq = side * o;   // (beyond its outer lip, thicker; before the inner one a few)
              tuft(k, side, o, Math.max(vergeAt(k, side, o), caGround(T.px[k] + T.nx[k] * qq, T.pz[k] + T.nz[k] * qq) - T.hy[k]), (q ? 0.14 : 0.24) + (q ? 0.16 : 0.3) * rpHash(k, 175 + si + q), k * 2 + q + 9001); } }
          if (dolg) for (const [k, u] of [[i, i + 1], [j - 1, j - 2]]) { const E = J[k], P = (q, y) => Pt(k, side * E[q][0], y == null ? E[q][1] : y), c = [0.47, 0.46, 0.43];   // (its two ends shut by a wall of concrete, in and out)
            for (const t of [u, 2 * k - u]) scen.get(T.px[k], T.pz[k]).quadO(P(1, E[1][1] - 0.35), P(6, E[1][1] - 0.35), P(6), P(1), c, Pt(t, side * (bar[t] + 1.1), E[3][1])); }
          i = j; } }
      out.jarek = nJar; out.trave = nTuft;
      // (round 17) clumps of grass that stand up, from the shared undergrowth (js/world-podrast.js): short ones over the verge, in patches, shorter towards the asphalt; long arching ones along the foot of
      // the parapets; bigger ones, ferns and low leafy shrubs on the first metres of the slope beyond. By hashes, so no random number of the rest moves
      if (LK.sopi && World.podrast && World.podrast.sop) { const SO = LK.sopi, H = rpHash; let nSop = 0;
        for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br : T.bl;
          for (let i = 0; i < N - 1; i++) { if (mouth[si][i] || mouth[si][i + 1] || onBr[i] || onBr[i + 1]) continue;
            const b = Math.min(bar[i], bar[i + 1]), sir = b - T.w - SO.odmik, gost = P.n2(T.px[i] / 6.5 + side * 17, T.pz[i] / 6.5);
            const da = (vr, q, d, w, h, za) => { const t = H(i, 1200 + si * 100 + q), o = side * d, x = lerp(T.px[i] + T.nx[i] * o, T.px[i + 1] + T.nx[i + 1] * o, t), z = lerp(T.pz[i] + T.nz[i] * o, T.pz[i + 1] + T.nz[i + 1] * o, t);
              if (excluded(x, z)) return;
              let y; if (za) { if (vrNear(x, z).dd < 0.8 || caSlope(x, z) > SO.strmo) return; y = caGround(x, z); } else { const ya = vergeAt(i, side, d), yb = vergeAt(i + 1, side, d); if (ya < -1.5 || yb < -1.5) return; y = lerp(T.hy[i] + ya, T.hy[i + 1] + yb, t); }
              const r = H(i, 1400 + si * 100 + q), c = SO.barve[r < SO.suha ? (vr ? 1 : 0) : 1 + Math.floor((r - SO.suha) / (1 - SO.suha) * (SO.barve.length - 1))], f = 0.9 + 0.2 * H(i, 1600 + si * 100 + q);
              if (World.podrast.sop(vr, x, y - 0.03, z, w, h, [c[0] * f, c[1] * f, c[2] * f], TAU * H(i, 1800 + si * 100 + q))) nSop++; };
            if (sir > 0.5) for (let q = 0, m = Math.floor(sir * T.ds * SO.rob * 2.4 * Math.pow(clamp((gost - 0.34) / 0.4, 0, 1), 1.5) + 0.9 * H(i, 1100 + si)); q < m && q < 40; q++) { const u = H(i, 2000 + si * 100 + q), v = H(i, 2200 + si * 100 + q);
              da(0, q, T.w + SO.odmik + sir * Math.pow(u, 0.6), 0.2 + 0.09 * v, 0.14 + (0.1 + 0.3 * u) * v, false); }
            if (H(i, 1102 + si) < SO.siv * (0.5 + gost)) { const v = H(i, 1104 + si); da(0, 50, b - 0.12 - 0.3 * H(i, 1106 + si), 0.27 + 0.1 * v, 0.62 + 0.3 * v, false); }
            for (let q = 52; q < 54; q++) if (H(i, 2600 + si * 100 + q) < 0.3 + 0.5 * gost) { const v = H(i, 2200 + si * 100 + q); da(0, q, b + 1.75 + 0.35 * H(i, 2000 + si * 100 + q), 0.28 + 0.14 * v, 0.64 + 0.36 * v, false); }   // (over the line where the ribbon meets the slope)
            for (let q = 60, m = 60 + Math.floor(SO.zunaj * (0.4 + 1.2 * gost) + H(i, 1108 + si)); q < m && q < 90; q++) { const u = H(i, 2000 + si * 100 + q), v = H(i, 2200 + si * 100 + q), k = H(i, 2400 + si * 100 + q);
              if (k < 0.6) da(0, q, b + 1.7 + 5.2 * u, 0.28 + 0.12 * v, 0.66 + 0.34 * v, true); else da(0, q, b + 1.7 + 5.2 * u, 0.24 + 0.05 * v, 0.3 + 0.2 * v, true); } } }
        out.sopi = nSop; }
      const kp = krProps(out, mkPosts, (i, side) => vp[side > 0 ? 1 : 0][i]).spots;
      if (SR) { nStb = SR.predmeti((x, z) => scen.get(x, z)); out.stebricki = SR.stebricki; }   // (the posts across each mouth on the wall's line; their paint only where the rules are known)
      const vAt = (q, o) => { for (let k = 0; k + 1 < q.length; k++) if (o <= q[k + 1][0]) { const t = clamp((o - q[k][0]) / Math.max(1e-3, q[k + 1][0] - q[k][0]), 0, 1); return q[k][1] + (q[k + 1][1] - q[k][1]) * t; } return q[q.length - 1][1]; };   // (the verge's height above the road at o, on its profile)
      for (const sp of mkPosts) { if (kp.has(sp)) continue;   // (its foot in the verge: down on the ditch's floor or the ground, whichever lies lower; on a retaining wall's coping, back from its edge)
        const [i, side] = sp, q = vp[side > 0 ? 1 : 0][i], wl = q[2][1] < -2.6, op = (side > 0 ? T.br[i] : T.bl[i]) + (wl ? 0.24 : 0.42), o = side * op, p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]);
        const f = (wl ? vAt(q, op) : Math.min(vAt(q, op), caGround(p[0], p[2]) - T.hy[i])) - 0.08;
        box(g, p[0], p[1] + f, p[2], 0.13, 1.0 - f, 0.13, T.hd[i], [0.94, 0.94, 0.92], null, true); box(g, p[0], p[1] + 0.72, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.76, 0.12, 0.1], null, true);
      }
      (def.curves || []).forEach(([d, , turn]) => {   // five chevrons, each on two posts, their backs grey metal, on the outside of each hairpin, facing the cars
        const c = T.corners.find(q => sStart + d >= q.i0 * T.ds - 6 && sStart + d <= q.i1 * T.ds + 6); if (!c || c.sev < 2) return;
        const out_ = -turn, cell = turn > 0 ? 30 : 31, u0 = (cell % 8) / 8, v1 = 1 - Math.floor(cell / 8) / 8;
        for (const o of [-16, -8, 0, 8, 16]) { const [cx, cz, ci] = onSide(sStart + d + o, out_, 0.9); if (excluded(cx, cz)) continue;
          const cy = caGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
          const yb = Math.max(cy, T.hy[ci]) + 0.72; tabla(g, cx, cy, cz, tx / tl, tz / tl, 0.95, 0.95, yb, [v1 - 1 / 8, v1, u0, u0 + 1 / 8]); CR.avoid(cx, cz, 0.6); }
      });
      if (LK.signs) LK.signs({ signAt, sStart, sFin, cv: def.curves || [], names: T.names, sdP: padF.sd, views, ds: T.ds });
    }

    /* ---- the buses' stops (def.stops [d, side, , shelter]: OpenStreetMap's, each on the side of the road of the buses it serves): the blue
       board with the white bus on a pole by the asphalt's edge and a bench by it (both knockable: Render.propGeometry 'bsign', 'bench'); where
       the map has a shelter and the barrier lies near the road, a shelter beyond it, out of the cars' way (a concrete back and sides under a
       flat roof, the bench inside), someone waiting in it (the place's own people, not spectators: kept as the crews are, fewFans) ---- */
    let nStops = 0;
    if ((def.stops || []).length) {
      const RS = rng(LK.seed + 90), wallC = [0.88, 0.86, 0.78], roofC = [0.42, 0.47, 0.5];
      const atW = (s, side, o) => { const i = T.idx(s), q = side * (w + o); return [T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q, i]; };
      for (const [d, side, , shelter] of def.stops) {
        const s0 = sStart + d; if (s0 < 10 || s0 > T.len - 10) continue;
        const [bx, bz, bi] = atW(s0 - 4, side, 1.0);
        if (!excluded(bx, bz)) { out.props.push({ kind: 'bsign', x: bx, z: bz, yaw: T.hd[bi], col: 0, i: bi }); exclPush(bx, bz, 1.2); CR.avoid(bx, bz, 0.6); }
        const i = T.idx(s0), bar = side > 0 ? T.br[i] : T.bl[i], hd = T.hd[i], nx = T.nx[i] * side, nz = T.nz[i] * side;
        if (shelter && bar < w + 8) {
          const [hx, hz] = onSide(s0, side, 1.7), gy = caGround(hx, hz), g = scen.get(hx, hz); let lo = gy, hi = gy;
          for (const [u, v] of [[-2, -1], [2, -1], [2, 1], [-2, 1]]) { const h = caGround(hx + T.tx[i] * u + nx * v, hz + T.tz[i] * u + nz * v); lo = Math.min(lo, h); hi = Math.max(hi, h); }
          const y = hi + 0.05;
          box(g, hx, lo - 0.4, hz, 4.0, y - lo + 0.55, 2.0, hd, [0.6, 0.6, 0.58], [0.64, 0.64, 0.62]);   // (its floor, on a footing down to the ground)
          box(g, hx + nx * 0.85, y + 0.15, hz + nz * 0.85, 3.8, 2.2, 0.16, hd, wallC, wallC);   // (the back, away from the road)
          for (const u of [-1.85, 1.85]) box(g, hx + T.tx[i] * u + nx * 0.25, y + 0.15, hz + T.tz[i] * u + nz * 0.25, 0.16, 2.2, 1.3, hd, wallC, wallC);
          box(g, hx + nx * 0.15, y + 2.35, hz + nz * 0.15, 4.3, 0.14, 2.3, hd, roofC, roofC);
          const kx = hx + nx * 0.45, kz = hz + nz * 0.45; out.props.push({ kind: 'bench', x: kx, z: kz, yaw: hd, col: 0, i });
          const np = 1 + (RS() < 0.5 ? 1 : 0); for (let k = 0; k < np; k++) { const u = (k - 0.5) * 1.1 + (RS() - 0.5) * 0.4, px = hx + T.tx[i] * u - nx * 0.2, pz = hz + T.tz[i] * u - nz * 0.2;
            crowdPut(CR, px, y + 0.15, pz, -nx, -nz, { col: fans[Math.floor(RS() * fans.length)], staff: true }, 1); }
          exclPush(hx, hz, 2.8); CR.block(hx, hz, 4.4, 2.4, hd);
        } else { const [cx, cz, ci] = atW(s0 + 1, side, 1.5); if (!excluded(cx, cz)) { out.props.push({ kind: 'bench', x: cx, z: cz, yaw: T.hd[ci], col: 0, i: ci }); exclPush(cx, cz, 1.4); CR.avoid(cx, cz, 0.8); } }
        nStops++;
      }
    }

    /* ---- spectators, few (fewFans): the start and the finish, the checkpoints, the insides of two hairpins, the look's own (LK.fans) ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: 2.6, gap: 1.1, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.3, flag: 0.1, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, 8), Math.min(sb, T.len - 8), side, Object.assign({}, M, o));
      for (const sd of [-1, 1]) { run(sStart - 50, sStart + 40, sd, { rows: 2, dens: 0.45, label: 'KR start' }); run(sFin - 50, sFin + 14, sd, { rows: 2, dens: 0.45, label: 'KR finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 16, s0 + 14, side, { rows: 1, dens: 0.4, label: 'KR cp' }); });
      (def.curves || []).forEach(([d, , turn], k) => { if (k !== 1 && k !== 4) return; const sm = sStart + d; run(sm - 14, sm + 14, turn, { rows: 1, dens: 0.4, label: 'KR hairpin ' + (k + 1) }); });
      if (LK.fans) LK.fans({ run, sStart, names: T.names });
    }
    // the race day beside the road (LK.dan: js/world-mapileng-dan.js; on, option C, decided 11. 12.)
    if (LK.dan && World.ext[LK.dan]) World.ext[LK.dan]({ scen, CR, excl, crSoft, exclPush, excluded, sStart, sFin, padF, fans });
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);

    /* ---- the rice terraces (LK.terr: Banaue's): on the fields (lc 6) beyond the verge the slope cut into level paddies along its contours,
       one every dh m of height. Built on the terrain's own 5 m mesh (the near tiles, each cell's two triangles as caGround reads them): the
       ground g at each vertex, each triangle cut along the levels m dh (the contours) into the pieces of its bands; each piece level at its
       band's top ((k + 1) dh: the paddy filled up to the height of its upper edge, never under the ground), at each contour the wall up to
       the next level (its face down the slope) and the dike along its top (a bevel back down onto the paddy above it). How much of that shows
       (tf: the fields' share of the land cover, beyond d0 m past the barrier, within the reach, not on the steep nor on the flat (flat: the
       wide floors of a gentle slope), not on a plot, a lane or under a house: the exclusions; sharpened, mostly 0 or 1: a narrow edge where
       the floors lean) blends the steps into the ground at each vertex (y = g + (level - g) tf) and the paddies' colours into the ground's
       (krCol). Each paddy's colour by its band and its patch (patch m): flooded (the sky's silver), muddy, the young rice, the rice grown,
       ripening; the walls grassy, the dikes lighter. Their own 110 m chunks just over the ground (polygonOffset) in the ground's own
       material (pkGroundMat: its grit, the walls' projected sideways by their 'steep'; the flooded paddies' grit 6 times wider, smoother), no
       shadow of their own; TG keeps tf at each vertex (tfG: the plants and the rocks keep off the paddies) ---- */
    let nTerr = 0, nTerrW = 0, TG = null, tFloor = null, tRow = null;
    const tfG = (x, z) => { const G = P.G, gx = (x - G.x0) / VRC, gz = (z - G.z0) / VRC, i = Math.floor(gx), j = Math.floor(gz); if (i < 0 || j < 0 || i >= G.nx - 1 || j >= G.nz - 1) return 0;
      const u = gx - i, v = gz - j, k = j * G.nx + i; return TG[k] * (1 - u) * (1 - v) + TG[k + 1] * u * (1 - v) + TG[k + G.nx] * (1 - u) * v + TG[k + G.nx + 1] * u * v; };
    if (LK.terr) {
      const TR = LK.terr, G = P.G, NX = G.nx, dh = TR.dh, rA = LOD.radius(TR.reach), rB = rA + 25, terr = new Chunks(55, true), tKos = new Set();   // (round 12: in chunks of 55 m, half as large: fewer vertices out of the picture; tKos: the 110 m ones they were)
     
      TG = new Float32Array(G.nx * G.nz); const TS = TR.steep ? new Float32Array(G.nx * G.nz) : null, TX = new Uint8Array(G.nx * G.nz), CG = new Float32Array(G.nx * G.nz * 3), cDone = new Uint8Array(G.nx * G.nz);
      // (round 7: the terraces' contours by the ground's height smoothed, sGH, over the 5 x 5 vertices round each: the ground's own 5 m unevenness made their walls zigzag; the floors level by it, the ground itself as it is)
      const SG = new Float32Array(G.nx * G.nz).fill(NaN), W5 = [1, 4, 6, 4, 1], sG1 = (i, j) => { const k = j * NX + i; if (SG[k] === SG[k]) return SG[k];
        if (!TR.smooth) return (SG[k] = caGH(i, j)); let q = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) q += caGH(clamp(i + a, 0, NX - 1), clamp(j + b, 0, G.nz - 1)) * W5[a + 2] * W5[b + 2]; return (SG[k] = q / 256); },
        S2 = new Float32Array(G.nx * G.nz).fill(NaN), sGH = (i, j) => { const k = j * NX + i; if (S2[k] === S2[k]) return S2[k];   // (round 8: smoothed once more, over 9 x 9: the contours run on in long curves)
          if (!TR.smooth) return (S2[k] = sG1(i, j)); let q = 0; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) q += sG1(clamp(i + a, 0, NX - 1), clamp(j + b, 0, G.nz - 1)) * W5[a + 2] * W5[b + 2]; return (S2[k] = q / 256); };
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {   // the weight at each vertex of the near tiles
        if (!G.on[tj * G.ntx + ti]) continue;
        for (let j = tj * VRT; j <= Math.min(G.nz - 1, (tj + 1) * VRT); j++) for (let i = ti * VRT; i <= Math.min(NX - 1, (ti + 1) * VRT); i++) {
          const k = j * NX + i, x = G.x0 + i * VRC, z = G.z0 + j * VRC; caGH(i, j); const d = vrDist(x, z); if (d > rB) continue;
          const lc = TR.lcs ? Math.min(1, TR.lcs.reduce((s, [c, w]) => s + w * vrLCf(x, z, c), 0)) : vrLCf(x, z, 6), dd = G.dd[k];   // (TR.lcs: the land covers the terraces are cut on, each with its weight)
          if (dd <= TR.d0 || excluded(x, z)) continue; TX[k] = 1; if (lc <= 0.3) continue;   // (none on the road's verge and none under the landmarks, the walls and the lanes)
          const sl = Math.hypot(caGH(i + 1, j) - caGH(i - 1, j), caGH(i, j + 1) - caGH(i, j - 1)) / (2 * VRC);
          const w = sstep(0.3, 0.7, lc) * sstep(TR.d0, TR.d0 + 6, dd) * sstep(rB, rA, d) * (TR.flat ? sstep(TR.flat, TR.flat * 2.5, sl) : 1);
          TG[k] = sstep(0.3, 0.7, w * sstep(TR.slope + 0.35, TR.slope, sl));
          if (TS) TS[k] = sstep(0.3, 0.7, w) * sstep(TR.steep[1], TR.steep[0], Math.hypot(sG1(i + 1, j) - sG1(i - 1, j), sG1(i, j + 1) - sG1(i, j - 1)) / (2 * VRC)); }   // (TR.steep: the steep hillside's own terraces, by the smoothed slope: whole strips along it, not the odd vertex)
      }
      for (const [x, z, r, h] of keepT) for (let j = Math.max(0, Math.ceil((z - r - G.z0) / VRC)); j <= Math.min(G.nz - 1, (z + r - G.z0) / VRC); j++) for (let i = Math.max(0, Math.ceil((x - r - G.x0) / VRC)); i <= Math.min(NX - 1, (x + r - G.x0) / VRC); i++)   // (the lanes and the paved areas on the slope as it lies)
        if (Math.hypot(G.x0 + i * VRC - x, G.z0 + j * VRC - z) < r) { const k = j * NX + i; TG[k] = 0; if (TS && h - caGH(i, j) > 3) continue; TX[k] = 0; if (TS) TS[k] = 0; }
      if (TR.smooth) {   // (round 7: the terraces' rim falls over two cells, their walls with it: it fell within one, a jagged cut edge; what is excluded - TX: the verge, the landmarks, the lanes - stays so)
        const T0 = TG.slice(); for (let j = 1; j < G.nz - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (!TX[k]) continue;
          const sl = Math.hypot(caGH(i + 1, j) - caGH(i - 1, j), caGH(i, j + 1) - caGH(i, j - 1)) / (2 * VRC); TG[k] = sstep(TR.slope + 0.45, TR.slope + 0.25, sl) * (4 * T0[k] + 2 * (T0[k - 1] + T0[k + 1] + T0[k - NX] + T0[k + NX]) + T0[k - NX - 1] + T0[k - NX + 1] + T0[k + NX - 1] + T0[k + NX + 1]) / 16;
          if (TS) TG[k] = Math.max(TG[k], sstep(0.05, 0.6, (4 * TS[k] + 2 * (TS[k - 1] + TS[k + 1] + TS[k - NX] + TS[k + NX]) + TS[k - NX - 1] + TS[k - NX + 1] + TS[k + NX - 1] + TS[k + NX + 1]) / 16)); }
        for (const [lo, hi, x, z, r] of TR.rob || []) {   // (round 21: where a bank rises out of the road's shelf the smoothed ground cuts its corner, and the walls of the steps stood there as tall slabs seen from the side; the steps run out into the grass at the places named in `rob`: limits of the misfit of slopes, place, radius)
          const hr = (i, j) => caGH(i, j) - sGH(i, j), q = (i, j) => Math.hypot(hr(i + 1, j) - hr(i - 1, j), hr(i, j + 1) - hr(i, j - 1)) / (2 * VRC), ic = Math.round((x - G.x0) / VRC), jc = Math.round((z - G.z0) / VRC), R = Math.ceil(r / VRC);
          for (let j = jc - R; j <= jc + R; j++) for (let i = ic - R; i <= ic + R; i++) { const k = j * NX + i; if (!(TG[k] > 0)) continue;
            let m = 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) m = Math.max(m, q(i + a, j + b) || 0);
            TG[k] *= 1 - sstep(r, 0.7 * r, Math.hypot(i - ic, j - jc) * VRC) * sstep(lo, hi, m); } }
        const T1 = TG.slice(); for (let j = 1; j < G.nz - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; if (TX[k] && T1[k] > 0) TG[k] = (4 * T1[k] + 2 * (T1[k - 1] + T1[k + 1] + T1[k - NX] + T1[k + NX]) + T1[k - NX - 1] + T1[k - NX + 1] + T1[k + NX - 1] + T1[k + NX + 1]) / 16; } }   // (round 8: evened once more over the 3 x 3: one weak vertex pulled the wall's top down, a zigzag)
      const vert = (i, j) => {   // [x, g, z, tf, the ground's colour r, g, b, the smoothed height] at the mesh's vertex (i, j)
        const k = j * NX + i, x = G.x0 + i * VRC, z = G.z0 + j * VRC, g = caGH(i, j);
        if (!cDone[k]) { cDone[k] = 1; const c = krCol(x, z, g, krNor(i, j, 1)[1], G.dd[k]);
          CG[k * 3] = c[0]; CG[k * 3 + 1] = c[1]; CG[k * 3 + 2] = c[2]; }
        return [x, g, z, TG[k], CG[k * 3], CG[k * 3 + 1], CG[k * 3 + 2], sGH(i, j)]; };
      const lv = (a, b, t) => { const o = new Array(8); for (let q = 0; q < 8; q++) o[q] = a[q] + (b[q] - a[q]) * t; return o; };
      const clip = (poly, L, up) => {   // the part of a convex polygon with its ground above the level L (up) or below it
        const o = [];
        for (let q = 0; q < poly.length; q++) { const a = poly[q], b = poly[(q + 1) % poly.length], ia = up ? a[7] >= L : a[7] <= L, ib = up ? b[7] >= L : b[7] <= L;
          if (ia) o.push(a); if (ia !== ib) o.push(lv(a, b, (L - a[7]) / (b[7] - a[7]))); }
        return o; };
      const PD = TR.paddy, pdSum = PD.reduce((s, p) => s + p[0], 0);
      const PS = TR.patch || 22, pCol = (k, x, z) => { const pu = Math.floor((x * 0.62 + z * 0.78) / PS), pv = Math.floor((x * 0.78 - z * 0.62) / PS); let h = rpHash(k * 131 + pu * 7 + pv * 977, 113) * pdSum, q = 0;
        while (q < PD.length - 1 && (h -= PD[q][0]) > 0) q++;
        const c = PD[q][1], e = 0.93 + 0.12 * rpHash(k * 31 + pu * 3 + pv * 5, 117); return [c[0] * e, c[1] * e, c[2] * e, q === 0 && TR.flood !== false ? 60 : 10]; };   // (TR.flood false: no flooded paddies, all earth)
      const pMeh = (k, x, z) => { const o = [0, 0, 0]; for (const [a, b] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) { const c = pCol(k, x + a, z + b); for (let q = 0; q < 3; q++) o[q] += c[q] / 4; } return o; };   // (round 10: the crops' patches run into each other by the vertex: each triangle had one flat colour, a wedge with a hard edge)
      const mixC = (v, c, f) => { const t = TR.smooth ? sstep(0.2, 0.6, f) : sstep(0.12, 0.4, f); return [lerp(v[4], c[0], t), lerp(v[5], c[1], t), lerp(v[6], c[2], t)]; };
      const zW = (f) => TR.smooth ? sstep(0.4, 0.85, f) : f, mixW = (v, c) => TR.smooth ? mixC(v, c, lerp(0.2, 0.6, zW(v[3]))) : mixC(v, c, v[3]);   // (round 12: how much of a wall at the weight f is stone: where it runs out it is a grassy step, lit and coloured as the ground; it was a dark spike)
      const uvT = (a, s) => [a[0] / s, -a[2] / s];   // (the ground's top-down UVs: the grit every 10 m; the flooded paddies' smoother, every 60 m)
      const triU = (g, a, b, c, ca, cb, cc, s = 10) => {   // a triangle facing up
        if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) >= 0) g.tri(a, b, c, ca, cb, cc, uvT(a, s), uvT(b, s), uvT(c, s)); else g.tri(a, c, b, ca, cc, cb, uvT(a, s), uvT(c, s), uvT(b, s)); };
      const triH = (g, a, b, c, ca, cb, cc, dx, dz) => {   // a triangle facing the horizontal (dx, dz)
        const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
        const U = (v) => { const t = uvT(v, 10); if (LK.pob) t[0] += 1024 * Math.round(1 + 7 * clamp(zW(v[3]), 0, 1)); return t; };   // (the walls marked in their UVs by whole repeats, with their weight: read back as krZid)
        if ((uy * vz - uz * vy) * dx + (ux * vy - uy * vx) * dz > 0) g.tri(a, b, c, ca, cb, cc, U(a), U(b), U(c)); else g.tri(a, c, b, ca, cc, cb, U(a), U(c), U(b)); };
      const piece = (g, tri) => {
        let lo = 1e9, hi = -1e9; for (const v of tri) { lo = Math.min(lo, v[7]); hi = Math.max(hi, v[7]); }
        if (tri[0][3] + tri[1][3] + tri[2][3] <= 0) return;
        const x0 = tri[0][0], z0 = tri[0][2], ex = tri[1][0] - x0, ez = tri[1][2] - z0, fx = tri[2][0] - x0, fz = tri[2][2] - z0, eg = tri[1][7] - tri[0][7], fg = tri[2][7] - tri[0][7], det = ex * fz - fx * ez;
        let ux = (eg * fz - fg * ez) / det, uz = (ex * fg - fx * eg) / det; const ul = Math.hypot(ux, uz) || 1; ux /= ul; uz /= ul;   // (uphill)
        for (let k = Math.floor(lo / dh); k * dh < hi; k++) {   // the paddies: the triangle's part in each band, level at its top
          const poly = clip(clip(tri, k * dh, true), (k + 1) * dh, false); if (poly.length < 3) continue;
          let cx = 0, cz = 0; for (const v of poly) { cx += v[0]; cz += v[2]; } const pc = pCol(k, cx / poly.length, cz / poly.length), yk = (k + 1) * dh, pv = TR.smooth ? poly.map(v => pMeh(k, v[0], v[2])) : null;
          const P3 = poly.map(v => [v[0], v[1] + (TR.smooth ? Math.max(0, yk - v[1]) : yk - v[1]) * v[3], v[2]]), C3 = poly.map((v, q) => mixC(v, pv ? pv[q] : pc, v[3]));
          if (TR.smooth && poly.every((v, q) => v[3] <= 0.2 && P3[q][1] - v[1] < 0.03)) continue;   // (nothing but the ground itself)
          for (let q = 1; q + 1 < poly.length; q++) triU(g, P3[0], P3[q], P3[q + 1], C3[0], C3[q], C3[q + 1], pc[3]);
          nTerr++;
        }
        for (let m = Math.floor(lo / dh) + 1; m * dh <= hi; m++) {   // the walls: along each contour across the triangle, from the paddy below up to the dike's top
          const L = m * dh, pts = [];
          for (let q = 0; q < 3; q++) { const a = tri[q], b = tri[(q + 1) % 3]; if ((a[7] < L) !== (b[7] < L)) pts.push(lv(a, b, (L - a[7]) / (b[7] - a[7]))); }
          if (pts.length !== 2 || pts[0][3] + pts[1][3] <= (TR.smooth ? 0.3 : 0.02)) continue;
          const [p, q] = pts, wc = TR.wall, e = 0.9 + 0.16 * rpHash(m * 17 + Math.floor(p[0] / 9) * 5 + Math.floor(p[2] / 9) * 101, 119), cw = [wc[0] * e, wc[1] * e, wc[2] * e];
          const yT = (v, l) => v[1] + (l - v[1]) * v[3], pb = [p[0], yT(p, L), p[2], p[3]], qb = [q[0], yT(q, L), q[2], q[3]], pt = [p[0], yT(p, L + dh + TR.lip), p[2], p[3]], qt = [q[0], yT(q, L + dh + TR.lip), q[2], q[3]];
          const cp = mixW(p, cw), cq = mixW(q, cw), dp = mixW(p, TR.dike), dq = mixW(q, TR.dike), fp = zW(p[3]), fq = zW(q[3]);
          const K = (c, k) => [c[0] * k, c[1] * k, c[2] * k], ft = TR.smooth ? 0.24 : 0.4, bp = K(cp, 1 - ft * fp), bq = K(cq, 1 - ft * fq), up = K(cp, 1 + 0.05 * fp), uq = K(cq, 1 + 0.05 * fq);   // (the wall's foot damp and in its own shade, its top in the light)
          triH(g, pb, qb, qt, bp, bq, uq, -ux, -uz); triH(g, pb, qt, pt, bp, uq, up, -ux, -uz);
          const pi = [p[0] + ux * TR.dikeW, yT(p, L + dh) - 0.02, p[2] + uz * TR.dikeW], qi = [q[0] + ux * TR.dikeW, yT(q, L + dh) - 0.02, q[2] + uz * TR.dikeW];   // (the dike: its top back onto the paddy above)
          if (!TR.dikeFar || vrDist(p[0], p[2]) < TR.dikeFar) { triU(g, pt, qt, qi, dp, dq, dq); triU(g, pt, qi, pi, dp, dq, dp); }   // (the dike's top: only nearer the road than TR.dikeFar m; further a strip under a pixel)
          nTerrW++;
        }
      };
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        for (let j = tj * VRT; j < Math.min(G.nz - 1, (tj + 1) * VRT); j++) for (let i = ti * VRT; i < Math.min(NX - 1, (ti + 1) * VRT); i++) {
          const k = j * NX + i; if (TG[k] + TG[k + 1] + TG[k + NX] + TG[k + NX + 1] <= 0) continue;
          const gx = G.x0 + (i + 0.5) * VRC, gz = G.z0 + (j + 0.5) * VRC, g = terr.get(gx, gz), a = vert(i, j), b = vert(i + 1, j), c = vert(i, j + 1), d = vert(i + 1, j + 1);
          piece(g, [a, c, b]); piece(g, [b, c, d]); if (!g.empty) tKos.add(Math.floor(gx / 110) + ',' + Math.floor(gz / 110));   // (the mesh's two triangles: split on the cell's anti-diagonal, as krTileGeo)
        }
      }
      const tMt = pkGroundMat(krNiz()); Object.assign(tMt, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); if (LK.pob) krPob(tMt, 'terase', LK.pob, KRU);   // (the ground's own material: its grit, the walls' projected sideways)
      for (const g of terr.map.values()) { if (g.empty) continue; API.ownRnd(() => { const geo = g.geometry(), N = geo.attributes.normal.array, st = new Float32Array(N.length / 3);
        if (TR.smooth) krNorMix(geo, (q, x, z) => (1 - (geo.attributes.uv.getX(q) > 512 ? zW(tfG(x, z)) : sstep(0.2, 0.6, tfG(x, z)))));   // (the floors that run out into the ground)
        for (let q = 0; q < st.length; q++) st[q] = sstep(0.78, 0.5, N[q * 3 + 1]);
        if (LK.pob) { const U = geo.attributes.uv, zd = new Float32Array(st.length); for (let q = 0; q < zd.length; q++) { const o = Math.round(U.getX(q) / 1024); if (o > 0) { zd[q] = o / 8; U.setX(q, U.getX(q) - 1024 * o); } } geo.setAttribute('krZid', new THREE.BufferAttribute(zd, 1)); }
        geo.setAttribute('steep', new THREE.BufferAttribute(st, 1)); out.hrbet = (out.hrbet || 0) + krHrbet(geo, oci); if (!geo.attributes.position.count) return; const m = new THREE.Mesh(geo, tMt); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix();
          m.name = 'terr'; m.userData.rob = m.userData.lj = m.userData.noAO = true; root.add(m); }); }
      for (let q = 0; q < tKos.size * 2; q++) THREE.MathUtils.generateUUID();   // (as many names drawn as with the larger chunks: a seeded race runs as before)
      // (ground: the animals' and the people's tests of a free place leave them out)
      const tGround = (x, z) => { const y = caGround(x, z), tf = tfG(x, z); if (tf <= 0) return y;
        const gx = (x - G.x0) / VRC, gz = (z - G.z0) / VRC, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, b = sGH(i + 1, j), c = sGH(i, j + 1);
        const h = u + v <= 1 ? sGH(i, j) * (1 - u - v) + b * u + c * v : sGH(i + 1, j + 1) * (u + v - 1) + c * (1 - u) + b * (1 - v), yk = (Math.floor(h / dh) + 1) * dh; return y + (TR.smooth ? Math.max(0, yk - y) : yk - y) * tf; }; tFloor = tGround;
      tRow = (x, z) => {   // (round 10) the place on the nearest of the maize's rows along the contour, on the floor of the terrace at (x, z), or null where it's too narrow or lies fallow
        const gx = (x - G.x0) / VRC, gz = (z - G.z0) / VRC, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, a = sGH(i, j), b = sGH(i + 1, j), c = sGH(i, j + 1), d = sGH(i + 1, j + 1);
        const lo = u + v <= 1, h = lo ? a * (1 - u - v) + b * u + c * v : d * (u + v - 1) + c * (1 - u) + b * (1 - v), hx = (lo ? b - a : d - c) / VRC, hz = (lo ? c - a : d - b) / VRC, g = Math.hypot(hx, hz); if (g < 0.05) return null;
        const k = Math.floor(h / dh), t = (h - k * dh) / g, W = dh / g, D = TR.rows[0], q = 0.65 + Math.round((t - 0.65) / D) * D; if (q < 0.5 || q > W - 0.4) return null;
        return [x + hx / g * (q - t), z + hz / g * (q - t), rpHash(k * 131 + Math.floor((x * 0.62 + z * 0.78) / PS) * 7 + Math.floor((x * 0.78 - z * 0.62) / PS) * 977, 113)]; };
      out.groundH = out.camFloor = tGround;   // (the herds, the people and the camera on the terraces' floors, as the plants)
    }

    /* ---- the plants (instanced per 96 m chunk): the look's kinds (LK.kinds: krTreeGeo, KS) and their mix on each land cover (LK.mix[lc]: the
       share of the 4 m grid's points planted, the weight of each kind); the small ones only near the road (KS.near) ---- */
    const tMatT = krMegla(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut));
    const KN = LK.kinds, KZ = KN.map(k => ({ ...KS[k], ...((LK.sizes || {})[k] || {}) })), tMatL = LK.det ? krMegla(krDet(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), 'list', LK.det, KRU)) : tMatT, tMatV = LK.trave && krMegla(krVisMat(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, map: krVisTex(), alphaTest: 0.5, side: THREE.DoubleSide }), cut))),
      tk = KN.map(k => k === 'tuft' && tMatV ? new IChunks(krVisGeo(), tMatV, 96) : new IChunks(krTreeGeo(k), k === 'broad' || k === 'shrub' ? tMatL : tMatT, 96));
    if (LK.grmi) KN.forEach((k, j) => { if (k !== 'broad' && k !== 'shrub') return; const t = tk[j], f = t.add;   // (no two shrubs alike: each has a shade of its own, by its place)
      t.add = (x, y, z, r, a, b, c, keep) => { const h = rpHash(Math.round(x * 10), Math.round(z * 10)), g = LK.grmi.find(q => h < q[0]) || LK.grmi[0], v = 0.84 + 0.3 * rpHash(Math.round(z * 10), 77); return f.call(t, x, y, z, r, a, b, c.map((u, n) => u * g[1][n] * v), keep); }; });
    let nTrees = 0, nShrubs = 0, nScrub = 0, nVis = 0; const cropK = LK.terr && LK.terr.crop ? KN.indexOf(LK.terr.crop) : -1;
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(60000 * dens), RT = rng(LK.seed + 30), SP = 4 / Math.sqrt(dens);
      const pick = (wt, r) => { let t = 0; for (let k = 0; k < wt.length; k++) t += wt[k]; let a = r * t; for (let k = 0; k < wt.length; k++) { a -= wt[k]; if (a <= 0 && wt[k] > 0) return k; } return wt.length - 1; };
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(260)) continue;
          const tf = TG ? tfG(x, z) : 0, onT = tf > 0.25;   // (on the terraces: only their crop, LK.terr.crop, on their floors; else none)
          if (onT && (cropK < 0 || r1 > LK.terr.cropDens)) continue;
          const M = LK.mix[vrLC(x, z)] || LK.mix[0]; if (!onT && r1 > M[0]) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2.4) continue; if (nn.i >= 0 && nn.dd < 6 && r2 < 0.3) continue;
          if (excluded(x, z) || pathD(x, z) < 1.2) continue;
          const sl = caSlope(x, z); if (!onT && (sl > 1.25 || (sl > 0.7 && r2 < (sl - 0.7) / 0.55))) continue;
          const sp = onT ? cropK : pick(M[1], r3), S = KZ[sp];
          if (S.near && hd > LOD.radius(S.near)) continue;
          const hgt = S.h[0] + r4 * S.h[1], wid = hgt * S.w[0] + S.w[1] + r2 * S.w[2], col = [S.c[0] + r2 * S.c[1], S.c[2] + r4 * S.c[3], S.c[4]];
          const tn = LK.tint && LK.tint[KN[sp]]; if (tn) { col[0] *= tn[0]; col[1] *= tn[1]; col[2] *= tn[2]; }
          let y = caGround(x, z); if (onT) y = tFloor(x, z);   // (the floor: its band's top, as the terraces' mesh)
          tk[sp].add(x, y - 0.1, z, r1 * 70, wid, hgt, col);
          if (S.tree) nTrees++; else nShrubs++;
          if (nTrees + nShrubs >= maxT) break grid;
        }
      }
      const SC = LK.scrub, ks = KN.indexOf('shrub');   // (the dense scrub on the slopes by the road, in the same chunks as the shrubs: no draw call of its own)
      if (SC && ks >= 0) { const SP2 = SC.sp / Math.sqrt(dens), rad = LOD.radius(SC.near), RS = rng(LK.seed + 77), S = KZ[ks];
        for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { if (!G.on[tj * G.ntx + ti]) continue; const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
          for (let zz = za; zz < za + Lt - 0.01; zz += SP2) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP2) {
            const x = xx + (RS() - 0.5) * SP2, z = zz + (RS() - 0.5) * SP2, r1 = RS(), r2 = RS(), r3 = RS(); if (vrDist(x, z) > rad) continue;
            if (r1 > lerp(SC.bare, SC.share, krScrub(x, z))) continue;
            const lc = vrLC(x, z); if (lc > 2 || (TG && tfG(x, z) > 0.05)) continue;   // (not on the yards, the bare rock, the water, the fields, the terraces)
            const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 3.2) continue; if (excluded(x, z) || pathD(x, z) < 1.4) continue; const sl = caSlope(x, z); if (sl > 2.6) continue;
            const hgt = SC.h[0] + r2 * r2 * SC.h[1], wid = hgt * (0.9 + r3 * 0.5) + 0.4;
            const tn = (LK.tint && LK.tint.shrub) || [1, 1, 1], ot = 0.74 + 0.36 * r1; tk[ks].add(x, caGround(x, z) - 0.12 * hgt - Math.min(0.55 * hgt, sl * wid * 0.3), z, r1 * 90, wid, hgt, [(S.c[0] + r3 * 0.22) * tn[0] * ot, (S.c[2] + r2 * 0.12) * tn[1] * ot, (S.c[4] + r3 * 0.1) * tn[2] * ot]); nScrub++; } } }
      const TV = LK.trave, kv = KN.indexOf('tuft');   // (tall grass in clumps by the road: along the slope's edge beyond the parapet, behind the drain and at the slope's foot; low tussocks mostly, a few as tall as a man)
      if (TV && kv >= 0) { const R = rng(LK.seed + 91);
        for (const sd of [-1, 1]) for (let s = T.startS - 60; s < T.finishS + 120; s += TV.korak * (0.45 + 1.1 * R())) {
          const i0 = T.idx(s), d0 = TV.od + R() * R() * TV.sirina, n = 3 + Math.floor(R() * R() * 7), vel = R(), ton = R();
          for (let k = 0; k < n; k++) { const a = R() * TAU, r = k ? 0.5 + R() * 2.2 : 0, r1 = R(), r2 = R(), r3 = R(), i = T.idx(s + Math.cos(a) * r * 1.4), si = sd > 0 ? 1 : 0, d = (sd > 0 ? T.br[i] : T.bl[i]) + Math.max(TV.od, d0 + Math.sin(a) * r);
            if (onBr[i] || onBr[i0] || (ustja && ustja[si][i])) continue;
            const x = T.px[i] + T.nx[i] * sd * d, z = T.pz[i] + T.nz[i] * sd * d, nn = vrNear(x, z), bo = nn.i >= 0 ? Math.min(T.bl[nn.i], T.br[nn.i]) - w : 9; if (nn.i >= 0 && nn.dd < Math.min(bo, 6) + TV.od * 0.8) continue;
            if (excluded(x, z) || pathD(x, z) < 1.3 || (TG && tfG(x, z) > 0.05)) continue; const sl = caSlope(x, z); if (sl > 2.2) continue;
            const y = caGround(x, z), nad = y - T.hy[i], hgt = Math.min((TV.h[0] + r1 * TV.h[1]) * (k ? 0.75 + 0.35 * r2 : 1) * (1 + vel * vel * vel * TV.h[2]), nad > -0.6 ? TV.max[1] : TV.max[0]), wid = hgt * (0.8 + r3 * 0.35) + 0.12, v = clamp((hgt - 0.5) / 0.8, 0, 1), c = (j) => lerp(TV.barve[0][j], TV.barve[1][j], clamp(v * 0.8 + ton * 0.35, 0, 1)) * (0.86 + 0.26 * r2);
            tk[kv].add(x, y - 0.05 - Math.min(0.3, sl * wid * 0.18), z, r3 * 90, wid, hgt, [c(0), c(1), c(2)]); nVis++; } } }
      const kb = KN.indexOf('broad');
      if (kb >= 0) for (const [x, z] of def.trees || []) { if (excluded(x, z) || vrNear(x, z).dd < 3) continue; tk[kb].add(x, caGround(x, z) - 0.1, z, 1.3, 6, 6, [1, 1, 0.95]); nTrees++; }   // (the map's lone trees)
    }
    const kM = KN.indexOf('maize'), MZ = [10, 16, 22];   // (the maize by its distance from the road: diamond leaves beyond MZ[0] m, and fewer and no shadow beyond MZ[1] m; those
    // chunks made under World's own numbers, a chunk left empty near the road its names drawn as ever, IChunks.gone: a seeded race runs as before)
    const mzLv = kM >= 0 && tk[kM].map.size ? API.ownRnd(() => { const m2 = krList(krMegla(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), cut))); return [1, 2].map(l => new IChunks(krTreeGeo('maize', l), m2, 96)); }) : null;
    if (mzLv) { const src = tk[kM];
      for (const [key, L] of [...src.map]) { const keep = [];
        for (let k = 0; k < L.length; k += 9) { const d = vrDist(L[k], L[k + 2]), D = d > MZ[1] ? mzLv[1].map : d > MZ[0] ? mzLv[0].map : null, out = D ? (D.get(key) || (D.set(key, []), D.get(key))) : keep; for (let u = 0; u < 9; u++) out.push(L[k + u]); }
        if (keep.length) src.map.set(key, keep); else { src.map.delete(key); (src.gone || (src.gone = new Set())).add(key); } } }
    const kSh = KN.indexOf('shrub'), vrG = LOD.tier > 0 && !!LK.vrstaG && kSh >= 0 && tk[kSh].map.size > 0 && !!World.vrste && !World.vrste.IZKLOP && !!World.rastje && World.rastje.nova(def);
    // (round 17: above NIZKA the shrubs as leaves, js/world-vrste.js: near the camera a leafy shape, farther its picture, 8 vertices a shrub instead of 42-102; one set in chunks of 192 m. Before, each was one to three smooth balls)
    const shV = vrG ? API.ownRnd(() => { const V = new IChunks(krTreeGeo('shrub', 1), tMatL, 192), K = LK.vrstaG[1]; V.vrsta = LK.vrstaG[0]; V.th = 0; V.tf = null;
      for (const [key, L] of tk[kSh].map) { const kk = key.split(',').map(v => Math.floor(v / 2)).join(','); let D = V.map.get(kk); if (!D) V.map.set(kk, D = []); for (let k = 0; k < L.length; k++) D.push(k % 9 > 5 ? L[k] * K : L[k]); (tk[kSh].gone || (tk[kSh].gone = new Set())).add(key); }
      tk[kSh].map.clear(); return V; }) : null;
    const shD = !shV && LOD.tier > 0 && kSh >= 0 && tk[kSh].map.size ? API.ownRnd(() => new IChunks(krTreeGeo('shrub', 1), tMatL, 96)) : null;   // (round 12: beyond 21 m (round 16; 28, 38 before) from the road the shrubs without their third, smallest blob, beyond 42 m the largest blob alone, in chunks of 192 m, without a shadow)
    const shE = shD && API.ownRnd(() => new IChunks(krTreeGeo('shrub', 2), tMatL, 192));
    if (shD) { const src = tk[kSh];
      for (const [key, L] of [...src.map]) { const a = [], b = []; for (let k = 0; k < L.length; k += 9) { const d = vrDist(L[k], L[k + 2]); let o = d > 21 ? b : a; if (d > 42) { const kk = Math.floor(L[k] / 192) + ',' + Math.floor(L[k + 2] / 192); o = shE.map.get(kk); if (!o) shE.map.set(kk, o = []); } for (let u = 0; u < 9; u++) o.push(L[k + u]); }
        if (b.length) shD.map.set(key, b);
        if (a.length) src.map.set(key, a); else { src.map.delete(key); (src.gone || (src.gone = new Set())).add(key); } }
      // (the chunks with few of them joined, up to KR_GR a chunk, with their neighbours in the square of 192 m, the smallest first: at night 307 draw calls at 2210 m without)
      const Q = new Map(); for (const [key, L] of [...shD.map].sort((a, b) => a[1].length - b[1].length)) { const kk = key.split(',').map(v => Math.floor(v / 2)).join(','), D = Q.get(kk);
        if (D && D.length + L.length <= 9 * KR_GR) { for (const v of L) D.push(v); shD.map.delete(key); } else Q.set(kk, L); } }
    let nVrst = 0;   // (round 10: the maize in rows along the terraces' contours, besides the plants strewn above; their own random numbers, only in the chunks that have maize already: no new draw call)
    if (mzLv && tRow && LK.terr.rows) { const G = P.G, Lt = VRC * VRT, SP3 = LK.terr.rows[1] / Math.sqrt(dens), rad = LOD.radius(LK.terr.rows[2]), RZ = rng(LK.seed + 91), S = KZ[kM], tn = (LK.tint && LK.tint.maize) || [1, 1, 1];
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { if (!G.on[tj * G.ntx + ti]) continue; const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP3) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP3) { const x1 = xx + RZ() * SP3, z1 = zz + RZ() * SP3, r1 = RZ(), r2 = RZ(); if (vrDist(x1, z1) > rad || tfG(x1, z1) < 0.6) continue;
          const p = tRow(x1, z1); if (!p || p[2] > 0.89) continue; const [x, z] = p, hd = vrDist(x, z), key = Math.floor(x / 96) + ',' + Math.floor(z / 96), D = mzLv[hd > MZ[1] ? 1 : 0].map, L = D.get(key); if (!L || tfG(x, z) < 0.6 || excluded(x, z) || pathD(x, z) < 1.2 || vrNear(x, z).dd < 2.8) continue;
          const hg = (S.h[0] + r1 * S.h[1]) * (p[2] < 0.34 ? 0.62 : 0.95); L.push(x, tFloor(x, z) - 0.08, z, r2 * 70, hg * S.w[0] + r1 * S.w[2], hg, (S.c[0] + r2 * S.c[1]) * tn[0], (S.c[2] + r1 * S.c[3]) * tn[1], S.c[4] * tn[2]); nVrst++; } } }
    out.vrste = nVrst;
    // (round 16: the kinds with few plants by the road (not the shrubs) in chunks of 192 m: half their draw calls; their names drawn as with those of 96 m, IChunks.gone)
    tk.forEach((t, k) => { if (KN[k] === 'shrub') return; const B = API.ownRnd(() => new IChunks(t.base, t.mat, 192)); B.th = t.th; B.tf = t.tf; B.gone = null;
      for (const [key, L] of t.map) { const kk = key.split(',').map(v => Math.floor(v / 2)).join(','); let D = B.map.get(kk); if (!D) B.map.set(kk, D = []); for (const v of L) D.push(v); (t.gone || (t.gone = new Set())).add(key); }
      t.map.clear(); const S = KS[KN[k]]; API.ownRnd(() => B.addTo(root, S.tree || (LOD.tier > 0 && !!S.shade), false)); });
    tk.forEach((t, k) => { const S = KS[KN[k]]; t.addTo(root, S.tree || (LOD.tier > 0 && !!S.shade), k === kSh); });   // (round 12: the shrubs' shadows from their coarser copy on every tier)
    if (shD) API.ownRnd(() => { shD.addTo(root, true, true); shE.addTo(root, false); });
    if (shV) API.ownRnd(() => shV.addTo(root, true));
    if (mzLv) API.ownRnd(() => { const k0 = root.children.length; mzLv[0].addTo(root, LOD.tier > 0, true);
      if (LOD.tier > 0) for (const m of root.children.slice(k0)) if (!m.visible && m.castShadow) { m.geometry.setAttribute('position', mzLv[1].base.attributes.position); m.geometry.setIndex(mzLv[1].base.index); }   // (round 13: their shadow from the furthest maize's shape, its stalks and leaves, 12 triangles a clump, not 40; not the coarser copy's slab)
      const V = new IChunks(krTreeGeo('maize', 3), mzLv[1].mat, 192); let n3 = 0;   // (round 16: beyond MZ[2] m a coarser clump yet, in larger chunks)
      for (const [key, L] of [...mzLv[1].map]) { const keep = []; for (let k = 0; k < L.length; k += 9) { const x = L[k], z = L[k + 2]; let D = keep;
          if (vrDist(x, z) > MZ[2]) { const kk = Math.floor(x / 192) + ',' + Math.floor(z / 192); n3++; D = V.map.get(kk); if (!D) V.map.set(kk, D = []); } for (let u = 0; u < 9; u++) D.push(L[k + u]); }
        if (keep.length) mzLv[1].map.set(key, keep); else mzLv[1].map.delete(key); }
      out.koruza3 = n3; for (const q of [mzLv[1], V]) q.addTo(root, false); });   // (NIZKA: only the trees cast shadows; the maize its own shadow, not the coarser copy's: that one is a dark slab under each plant, 600 m)

    /* ---- the stones and the rock: stones strewn on the grass by the road, blocks at the foot of the cuts, crags where the slope rises steep
       beside the road, along the map's cliffs and on its bare rock (def.cliffs, def.rocks); the karst's limestone (LK.rocks.karst) ---- */
    {
      const RW = rng(LK.seed + 50), dark = LK.rocks.main, tuff = LK.rocks.alt, NUL = new GB();   // (NUL: never drawn)
      const PPL = []; for (const L of CR.sp.values()) for (let q = 0; q < L.length; q += 2) PPL.push([L[q], L[q + 1], 0.35]);
      if (CR.own) PPL.push(...CR.own);   // (where the people stand, and the race day's own things: the parked motorbikes, the tents)
      for (let q = 0; q < jarT.length; q += 2) PPL.push([jarT[q], jarT[q + 1], 0.6]);   // (and the drain)
      if (SR) for (const k of SR.krogi) PPL.push([k[0], k[1], k[2] - 1.6]);   // (and the side roads' strips)
      const rockC = () => (RW() < 0.9 ? dark[Math.floor(RW() * dark.length)] : tuff[Math.floor(RW() * tuff.length)]);
      const rockFit = (x, z, dy, rx, ry, rz, rot, jit, flat) => {   // where rockOn puts a rock's open foot and its top: [the foot (below the ground all round: on a slope deeper on the
        // downhill side; its ring 0.86 of the radii, up to jit / 2 more, its heights jit * 0.15 * ry either way), the top (dy + its top's share of ry over the ground under its middle)]
        const c = Math.cos(rot), s = Math.sin(rot), fr = 0.86 * (1 + jit / 2), fl = flat == null ? 0.6 : flat, g0 = caGround(x, z); let lo = g0;
        for (let k = 0; k < 12; k++) { const a = k * PI / 6, lx = Math.cos(a) * rx * fr, lz = Math.sin(a) * rz * fr; lo = Math.min(lo, caGround(x + lx * c - lz * s, z + lx * s + lz * c)); }
        return [Math.min(g0 + dy - 0.4 * ry, lo - 0.04 - 0.225 * jit * ry), g0 + dy + fl * ry]; };
      const zleb = (g, cx, cz, yb, yt, rx, rz, rot, col) => {   // round 8: a limestone rock of the karst (35 faces; round 16: 25 beyond 24 m from the road, 15 beyond 45 m: its foot straight up to its teeth): its sides fluted by the rain, a rib and a groove in turn, the top broken into teeth of
        // different heights, each face its own grey, the grooves and the foot darker, with a breath of moss (round 18: a third of it, the sides stood yellow-green as hay, in the snow most of all). Its shape from where it stands (its own hash, no random numbers of RW)
        let q0 = Math.round(cx * 100) * 73856093 ^ Math.round(cz * 100) * 19349663; const h = () => { q0 = Math.imul(q0 ^ (q0 >>> 15), 0x2c1b3c6d) + 0x9e3779b9 | 0; return ((q0 ^ (q0 >>> 13)) >>> 0) / 4294967296; };
        h(); h(); const dal = vrDist(cx, cz), n = dal > 24 ? 5 : 7, c = Math.cos(rot), s = Math.sin(rot), H = yt - yb, inn = [cx, yb + H * 0.4, cz], K = [], lx0 = (h() - 0.5) * rx * 0.5, lz0 = (h() - 0.5) * rz * 0.5;
        for (let k = 0; k < n; k++) { const a = (k + (h() - 0.5) * 0.45) / n * TAU, rib = k % 2 ? 0.7 + h() * 0.16 : 0.94 + h() * 0.2, e = 0.36 + h() * 0.34, y1 = yb + H * (0.5 + h() * 0.2), y2 = yb + H * (k % 2 ? 0.66 + h() * 0.2 : 0.8 + h() * 0.2);
          const P = (f, y, lx, lz) => { const u = Math.cos(a) * rx * f + lx, v = Math.sin(a) * rz * f + lz; return [cx + u * c - v * s, y, cz + u * s + v * c]; };
          K.push({ b: P(rib, yb, 0, 0), m: P(rib * (0.86 + h() * 0.14), y1, lx0 * 0.4, lz0 * 0.4), u: P(rib * e * 1.25, y2, lx0, lz0), t: (k % 2 ? 0.74 : 1) * (0.88 + h() * 0.2) }); }
        const sh = (f, gr) => [col[0] * f * (1 - 0.05 * gr), col[1] * f * (1 - 0.02 * gr), col[2] * f * (1 - 0.09 * gr)], top = [cx + lx0 * c - lz0 * s, yb + H * (0.78 + h() * 0.18), cz + lx0 * s + lz0 * c];
        for (let k = 0; k < n; k++) { const p = K[k], q = K[(k + 1) % n], f = 0.88 + h() * 0.22, g1 = h();
          if (dal > 45) g.quadO(p.b, q.b, q.u, p.u, null, inn, null, [sh(0.72 * p.t, 0.7), sh(0.72 * q.t, 0.7), sh(1.08 * f * q.t, 0), sh(1.08 * f * p.t, 0)]);
          else { g.quadO(p.b, q.b, q.m, p.m, null, inn, null, [sh(0.56 * p.t, 1), sh(0.56 * q.t, 1), sh(f * q.t, 0.25 * g1), sh(f * p.t, 0.25 * g1)]);
          g.quadO(p.m, q.m, q.u, p.u, null, inn, null, [sh(f * p.t, 0.25 * g1), sh(f * q.t, 0.25 * g1), sh(1.1 * f * q.t, 0), sh(1.1 * f * p.t, 0)]); }
          const ft = 0.88 + h() * 0.26; g.triO(p.u, q.u, top, sh(ft, 0), [cx, yb - 5, cz], sh(ft, 0), sh(ft * 0.84, 0.5)); }
      };
      const rockOn = (g, x, z, dy, rx, ry, rz, rot, col, r_, jit, flat, cap) => {   // a rock (rock()) from its foot (rockFit) up to its top, stretched to keep it, up to cap times its height (or half again)
        const kZ = LK.rocks.zleb; if (kZ) { const m = (v) => (v > 1.5 ? 1.5 + (v - 1.5) * 0.45 : v); rx = m(rx); ry = m(ry); rz = m(rz); }   // (the largest smaller)
        const fl = flat == null ? 0.6 : flat, [yb, yt] = rockFit(x, z, dy, rx, ry, rz, rot, jit, flat), ry2 = Math.min((cap || 1.5) * ry, (yt - yb) / (fl + 0.4));
        const R0 = Math.max(rx, rz), hit = PPL.some(e => Math.hypot(e[0] - x, e[1] - z) < R0 + e[2]);   // (nobody and nothing stands in a rock: built into nothing, its random numbers taken all the same)
        rock(hit || kZ ? NUL : g, x, yb + 0.4 * ry2, z, rx, ry2, rz, rot, col, r_, jit, flat); if (kZ && !hit) zleb(g, x, z, yb, yb + (fl + 0.4) * ry2, rx, rz, rot, col); };
      if (LK.rocks.karst) for (let s = 4; s < T.len - 4; s += 2.6) for (const side of [-1, 1]) {   // the karst: limestone boulders and knobs in the grass and the fields, more of them farther out
        if (RW() > 0.55 * LK.rocks.karst) continue; const o = 2.5 + Math.pow(RW(), 1.3) * 90, [x, z] = onSide(s, side, o), sz = 0.3 + Math.pow(RW(), 2) * 2.2;
        if (vrNear(x, z).dd < sz + 0.8 || excluded(x, z) || vrDist(x, z) > LOD.cap(100)) continue; const c = vrLC(x, z); if (c === 5 || c === 3) continue;
        rockOn(scen.get(x, z), x, z, sz * 0.15, sz * (1 + RW() * 0.6), sz * (0.8 + RW() * 0.9), sz, RW() * TAU, vary(rockC(), RW, 0.06), RW, 0.4);
      }
      if (LK.rocks.karst) for (let s = 6; s < T.len - 6; s += 3.4) for (const side of [-1, 1]) {   // the karst's pinnacles: clumps of grey limestone knobs taller than wide, where its patches show through the grass (the ground's own grey, pal.karst)
        const o = 3 + Math.pow(RW(), 1.15) * 62, [x, z] = onSide(s, side, o), k = sstep(0.56, 0.8, P.c2(x * 2.6 + 311, z * 2.6));
        if (RW() > k * 0.95 * LK.rocks.karst || excluded(x, z) || vrDist(x, z) > LOD.cap(90)) continue; const c = vrLC(x, z); if (c === 5 || c === 3 || (c === 6 && RW() < 0.7)) continue;
        const g = scen.get(x, z), b0 = vary(rockC(), RW, 0.05), m = 2 + Math.floor(RW() * 3);
        for (let q = 0; q < m; q++) { const r0 = 0.45 + RW() * 0.8, qx = x + (RW() - 0.5) * 5, qz = z + (RW() - 0.5) * 5, hh = r0 * (1.6 + RW() * 1.8);
          if (vrNear(qx, qz).dd < r0 + 1.2) continue;
          const off = excluded(qx, qz);   // (a knob on a plot, a terrace, the start's ground: built into nothing, its random numbers taken all the same, so the karst after it stays as it was)
          rockOn(off ? NUL : g, qx, qz, hh * 0.35, r0, hh, r0 * (0.7 + RW() * 0.4), RW() * TAU, vary(b0, RW, 0.06), RW, 0.45); if (!off) nKarst++; }
      }
      API.ROCK_SMOOTH = false;
      if (LK.rocks.ledges) for (let s = 8; s < T.len - 8; s += 4.5) for (const side of [-1, 1]) {   // the canyon's beds: long low ledges of rock along the contours of the steep slopes (the harder strata standing out of the scree;
        // each keeps its top over the ground: where its foot down the slope would stretch it to more than twice its height, shorter and shallower, up to 4 times, else none; in their
        // own chunks (ledg) that cast no shadow: on the steep slopes the sun's shadow of a ledge's buried foot fell far down the slope, an outline with no rock to it)
        if (RW() > 0.6 * LK.rocks.ledges) continue;
        const o = 4 + Math.pow(RW(), 1.25) * 70, [x, z] = onSide(s, side, o), m = 1 + Math.floor(RW() * 3), b0 = vary(rockC(), RW, 0.05).map(v => v * 0.96);
        if (excluded(x, z) || vrNear(x, z).dd < 6 || vrDist(x, z) > LOD.cap(90) || vrLC(x, z) === 5) continue;
        const grad = (px, pz) => [caGround(px + 1.5, pz) - caGround(px - 1.5, pz), caGround(px, pz + 1.5) - caGround(px, pz - 1.5)];
        const [gx, gz] = grad(x, z); if (Math.hypot(gx, gz) / 3 < 0.5) continue;
        const h0 = caGround(x, z); let ux = -gz, uz = gx, cx = x, cz = z;
        for (let q = 0; q < m; q++) {   // (a run of them along the same bed: each along the contour where it lies, the next on from its end along the same bed's height)
          const L = 5 + RW() * 8, hh = 0.55 + RW() * 0.8, dp = 1.0 + RW() * 0.8, gap = 0.5 + RW() * 2;
          const along = (px, pz) => { const [ax, az] = grad(px, pz), l = Math.hypot(ax, az) || 1; let vx = -az / l, vz = ax / l; if (vx * ux + vz * uz < 0) { vx = -vx; vz = -vz; } return [vx, vz, ax / 3, az / 3]; };
          let [vx, vz] = along(cx, cz), qx = cx + vx * L / 2, qz = cz + vz * L / 2;
          { const [, , ax, az] = along(qx, qz), gl = Math.max(0.2, Math.hypot(ax, az)), e = clamp((h0 - caGround(qx, qz)) / gl, -3, 3); qx += ax / gl * e; qz += az / gl * e; }   // (back onto the bed's height, up to 3 m across the slope)
          [vx, vz] = along(qx, qz); ux = vx; uz = vz; cx = qx + vx * (L / 2 + gap); cz = qz + vz * (L / 2 + gap);
          if (vrNear(qx, qz).dd < L / 2 + 2.5 || excluded(qx, qz)) continue;
          const rot = Math.atan2(vz, vx), col = vary(b0, RW, 0.04); let l = L / 2, d = dp, fit = false;
          for (let t = 0; t < 5 && !fit; t++) { if (t) { l *= 0.75; d *= 0.7; } const [yb, yt] = rockFit(qx, qz, hh * 0.2, l, hh, d, rot, 0.25, 0.5); fit = yt - yb <= 0.9 * 2 * hh; }
          rockOn(fit ? ledg.get(qx, qz) : NUL, qx, qz, hh * 0.2, l, hh, d, rot, col, RW, 0.25, 0.5, 2); if (fit) nLedge++; }   // (none: built into nothing, its random numbers taken all the same, so the rocks after it stay as they were)
      }
      if (LK.rocks.scree) for (let s = 6; s < T.len - 6; s += 2.2) for (const side of [-1, 1]) {   // the scree: stones strewn down the slopes near the road
        if (RW() > LK.rocks.scree) continue; const o = 2.5 + Math.pow(RW(), 1.4) * 45, [x, z] = onSide(s, side, o), sz = 0.16 + Math.pow(RW(), 2) * 0.55;
        if (vrNear(x, z).dd < sz + 0.6 || excluded(x, z) || vrLC(x, z) === 5 || caSlope(x, z) < 0.3) continue;
        rockOn(scen.get(x, z), x, z, sz * 0.2, sz * 1.3, sz * 0.8, sz, RW() * TAU, vary(rockC(), RW, 0.1), RW, 0.35);
      }
      for (let s = 6; s < T.len - 6; s += 4.2) for (const side of [-1, 1]) {   // stones beside the road
        if (RW() > 0.4) continue; const o = 1.8 + Math.pow(RW(), 1.6) * 34, [x, z] = onSide(s, side, o), sz = 0.18 + RW() * 0.45;
        if (vrNear(x, z).dd < sz + 0.5 || excluded(x, z) || vrLC(x, z) === 6 || (TG && tfG(x, z) > 0.2)) continue;
        rockOn(scen.get(x, z), x, z, sz * 0.2, sz * 1.3, sz, sz, RW() * TAU, vary(rockC(), RW, 0.08), RW, 0.35);
      }
      for (let s = 10; s < T.len - 10; s += 7) for (const side of [-1, 1]) {   // blocks at the foot of the cuts
        if (RW() > 0.32) continue;
        const o = 1.6 + Math.pow(RW(), 1.5) * 30, [x, z] = onSide(s, side, o), sz = 0.5 + RW() * 1.3; if (vrNear(x, z).dd < sz + 0.6 || excluded(x, z) || vrDist(x, z) > LOD.cap(90)) continue;
        if (caSlope(x, z) < 0.4 || (TG && tfG(x, z) > 0.2)) continue;
        rockOn(scen.get(x, z), x, z, sz * 0.3, sz * 1.2, sz, sz, RW() * TAU, vary(rockC(), RW, 0.1), RW, 0.3);
      }
      const crag = (x, z, n, rMax) => { const g = scen.get(x, z), b0 = vary(rockC(), RW, 0.06);
        for (let q = 0; q < n; q++) { const r0 = 1.1 + RW() * rMax, qx = x + (RW() - 0.5) * 10, qz = z + (RW() - 0.5) * 10; if (vrNear(qx, qz).dd < r0 + 1 || excluded(qx, qz)) continue;
          rockOn(g, qx, qz, r0 * 0.35, r0, r0 * (0.9 + RW() * 0.9), r0 * (0.7 + RW() * 0.4), RW() * TAU, vary(b0, RW, 0.07), RW, 0.35); } };
      for (let s = 16; s < T.len - 16; s += 12) for (const side of [-1, 1]) {   // crags where the slope is steep
        if (RW() < 0.6) continue;
        const [x, z] = onSide(s, side, 12 + RW() * 120); if (excluded(x, z) || vrNear(x, z).dd < 10 || vrDist(x, z) > LOD.cap(110) || (TG && tfG(x, z) > 0.2)) continue;
        if (caSlope(x, z) < (LK.rocks.crag || 1.0)) continue;
        crag(x, z, 1 + Math.floor(RW() * 3), 2.6);
      }
      for (const p of def.cliffs || []) for (let k = 0; k + 3 < p.length; k += 2) {   // the map's cliffs: crags along them, every ~12 m
        const ax = p[k], az = p[k + 1], bx = p[k + 2], bz = p[k + 3], L = Math.hypot(bx - ax, bz - az);
        for (let t = 0; t < L; t += 12) { const x = ax + (bx - ax) * t / L, z = az + (bz - az) * t / L; if (vrDist(x, z) > LOD.cap(130) || vrNear(x, z).dd < 8) continue; crag(x, z, 2, 2.4); }
      }
      for (const p of def.rocks || []) {   // the map's bare rock: crags inside its outlines, on a 14 m grid
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < p.length; k += 2) { x0 = Math.min(x0, p[k]); x1 = Math.max(x1, p[k]); z0 = Math.min(z0, p[k + 1]); z1 = Math.max(z1, p[k + 1]); }
        const inside = (x, z) => { let c = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) { const ya = p[a + 1], yb = p[b + 1]; if ((ya > z) !== (yb > z) && x < (p[b] - p[a]) * (z - ya) / (yb - ya) + p[a]) c = !c; } return c; };
        for (let z = z0 + 7; z < z1; z += 14) for (let x = x0 + 7; x < x1; x += 14) { if (!inside(x, z) || RW() < 0.65 || vrDist(x, z) > LOD.cap(130) || vrNear(x, z).dd < 8) continue; crag(x, z, 1 + Math.floor(RW() * 2), 2.4); }
      }
      if (LK.rocks.boulders) {   // the granite (Mahé's): rounded grey boulders among the trees and on the slopes, half sunk in the ground, a few of them huge, more where the
        // slope is steep, now and then a second one leaning on a big one (their own random numbers: the rocks before them as they were)
        const RG = rng(LK.seed + 70), rs0 = API.ROCK_SMOOTH, gc = () => vary(RG() < 0.88 ? dark[Math.floor(RG() * dark.length)] : tuff[Math.floor(RG() * tuff.length)], RG, 0.05);
        API.ROCK_SMOOTH = true;
        for (let s = 6; s < T.len - 6; s += 3.2) for (const side of [-1, 1]) {
          if (RG() > 0.45 * LK.rocks.boulders) continue;
          const o = 2 + Math.pow(RG(), 1.35) * 58, [x, z] = onSide(s, side, o), big = RG(), r0 = 0.5 + Math.pow(big, 2.4) * 3.4, sl = caSlope(x, z);
          if (RG() > 0.35 + sl * 0.9 || vrNear(x, z).dd < r0 + 0.8 || excluded(x, z) || vrDist(x, z) > LOD.cap(110)) continue;
          const c = vrLC(x, z); if (c === 5 || (c === 3 && RG() < 0.7)) continue;
          const g = scen.get(x, z), rot = RG() * TAU;
          rockOn(g, x, z, -r0 * 0.12, r0 * (0.95 + RG() * 0.5), r0 * (0.55 + RG() * 0.3), r0 * (0.8 + RG() * 0.35), rot, gc(), RG, 0.16, 0.55); nGranite++;
          if (big > 0.7 && RG() < 0.55) { const a = rot + (RG() - 0.5) * 2, r1 = r0 * (0.35 + RG() * 0.3), qx = x + Math.cos(a) * r0 * 1.1, qz = z + Math.sin(a) * r0 * 1.1;
            if (vrNear(qx, qz).dd > r1 + 0.8 && !excluded(qx, qz)) { rockOn(g, qx, qz, 0, r1 * 1.1, r1 * 0.7, r1, RG() * TAU, gc(), RG, 0.18, 0.55); nGranite++; } }
        }
        API.ROCK_SMOOTH = rs0;
      }
    }

    /* ---- the contact shade under the bushes by the road (round 3): a soft dark patch on the ground under each, drawn out a little away from the
       sun, laid on the ground; under World's own numbers, a seeded race's draws as they were ---- */
    const ksh = LK.kinds.indexOf('shrub');
    if (LK.shade && ksh >= 0) API.ownRnd(() => {
      const so = (def.look && def.look.sunOff) || [70, 92, -48], sl = Math.hypot(so[0], so[2]) || 1, ax = -so[0] / sl, az = -so[2] / sl, al = LK.shade.a[LOD.tier === 0 ? 0 : 1], parts = Array.from({ length: 5 }, () => ({ pos: [], col: [], uv: [], idx: [] }));   // (five stretches of the road (round 16; ten), so the ones out of the picture aren't drawn)
      for (const L of [...tk[ksh].map.values(), ...(shD ? shD.map.values() : []), ...(shV ? shV.map.values() : [])]) for (let k = 0; k < L.length; k += 9) { const x = L[k], z = L[k + 2], w = L[k + 4], d = vrDist(x, z); if (d > LK.shade.far) continue;
        const { pos, col, uv, idx } = parts[clamp(Math.floor(vrNear(x, z).i / N * 5), 0, 4)];
        const h0 = caGround(x, z), ga = caGround(x + ax * 0.5, z + az * 0.5) - caGround(x - ax * 0.5, z - az * 0.5), gb = caGround(x - az * 0.5, z + ax * 0.5) - caGround(x + az * 0.5, z - ax * 0.5);
        if (!isFinite(h0) || Math.hypot(ga, gb) > 1.6) continue;   // (none on the near-vertical cuts)
        const r = w * 0.58 + 0.1, ra = r * 1.2 / Math.sqrt(1 + ga * ga), rb = r / Math.sqrt(1 + gb * gb), cx = x + ax * ra * 0.22, cz = z + az * ra * 0.22, n = pos.length / 3;   // (ra, rb: as long along the slope as on the flat, not on the plan)
        const a = al * sstep(LK.shade.far, LK.shade.far * 0.7, d) * (1 - 0.5 * sstep(0.7, 1.6, Math.hypot(ga, gb)));
        const cn = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const px = cx + ax * u * ra - az * v * rb, pz = cz + az * u * ra + ax * v * rb; return [px, caGround(px, pz), pz, tFloor ? tFloor(px, pz) : caGround(px, pz), u, v]; }), rise = cn.map((q) => q[3] - q[1]);
        if (Math.max(...rise) - Math.min(...rise) > 0.2) continue;   // (round 18: across a terrace's wall only a dark strip of it looked out from under the floor; else it lies on the floor)
        for (const q of cn) { pos.push(q[0], q[3] + 0.05, q[2]); col.push(0, 0, 0, a); uv.push(q[4] * 0.5 + 0.5, q[5] * 0.5 + 0.5); }
        idx.push(n, n + 2, n + 1, n, n + 3, n + 2); }
      if (!parts.some((q) => q.idx.length)) return;
      const c = document.createElement('canvas'); c.width = c.height = 32; const x2 = c.getContext('2d'), im = x2.createImageData(32, 32);
      for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) im.data[(j * 32 + i) * 4 + 3] = Math.round(255 * sstep(1, 0.3, Math.hypot(i - 15.5, j - 15.5) / 15.5));
      x2.putImageData(im, 0, 0);
      const mt = new THREE.MeshBasicMaterial({ color: 0x000000, map: new THREE.CanvasTexture(c), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
      mt.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', '#include <fog_fragment>\n#ifdef USE_FOG\ngl_FragColor = vec4( vec3( 0.0 ), gl_FragColor.a * ( 1.0 - fogFactor ) );\n#endif'); };   // (as js/world.js aoWorld: it fades into the fog, never darkens it)
      mt.customProgramCacheKey = () => 'aoFoot';
      out.senceGrmov = 0; for (const { pos, col, uv, idx } of parts) { if (!idx.length) continue;
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
        g.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1)); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, mt); m.name = 'sencaGrmov'; m.renderOrder = 1; m.matrixAutoUpdate = false; m.userData.rob = m.userData.lj = m.userData.noAO = true; root.add(m); out.senceGrmov += pos.length / 12; }
    });

    /* ---- the view beyond the corridor (def.farDem: the hills and the valleys round; irFar, World.update moves it with the camera); finish
       the meshes ---- */
    if (LK.wet) LK.far.wet = LK.wet; if (LK.kanjon) LK.far.hz = LK.kanjon[5];   // (the water's own colour in the far view: the Nho Quế's jade green)
    const FAR = API.irFar ? API.irFar(LK.far, LK.farWet) : null; if (FAR) { FAR.th = 4; FAR.rim.forEach((v, k) => { FAR.rim[k] = v * 0.24; }); krFarFill(FAR); if (LK.pob) { FAR.mesh.geometry.setAttribute('kr0', new THREE.BufferAttribute(new Float32Array(FAR.P0), 3)); if (LK.kanjon) { const f = FAR.mesh.onBeforeRender, F2 = KRU.krFg = { value: new THREE.Vector2(1e8, 1e9) }; FAR.mesh.onBeforeRender = (r, sc, cm) => { f(r, sc, cm); if (sc && sc.fog && sc.fog.far) F2.value.set(sc.fog.near, sc.fog.far); }; }
      krPob(FAR.mesh.material, 'dalec', LK.pob, KRU); } krFarSplit(FAR, oci); FAR.mesh.visible = false; root.add(FAR.mesh); out.dyn.irFar = FAR;
      // (the far view is drawn 168-232 m from the camera, before all else; its depth is cleared right after it, or its coarse slopes hid the ground's own tiles, their scrub and the road further off than that)
      const zg = new THREE.BufferGeometry(); zg.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); const z = new THREE.Mesh(zg, FAR.mesh.material); z.name = 'irFarZ'; z.frustumCulled = false; z.renderOrder = -49; z.matrixAutoUpdate = false; z.userData.noAO = true; z.onAfterRender = (r) => r.clearDepth(); root.add(z); }   // (hidden until the first World.update; th: moved on again once the camera is 4 m on, as Mount Baldy's, not every frame: the lines of sight to the hills hardly change; rim: the haze of its nearest edge beside the corridor's as the ground behind it, no white triangle there)
    if (LK.mist) krMist(root, out);
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true); ledg.addTo(sceneryGroup, matV, false, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: krAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: krAtlas2(), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    /* round 16: the ground under the terraces (their floors and walls lie on or above it, the same triangles cut into bands) is never seen where all
       three corners carry them by half or more: those triangles left out, then the tiles and the road's strips joined (krZdruzi) */
    { const G = P.G, grp = out.ground, n = VRT + 1; let nPod = 0;
      if (TG && LK.terr.smooth) for (const m of grp.children) { const t = m.userData.ti; if (!t) continue; const I = m.geometry.index.array, J = [], tg = (v) => TG[(t[1] * VRT + Math.floor(v / n)) * G.nx + t[0] * VRT + v % n];
        for (let k = 0; k < I.length; k += 3) { if (tg(I[k]) >= 0.5 && tg(I[k + 1]) >= 0.5 && tg(I[k + 2]) >= 0.5) nPod++; else J.push(I[k], I[k + 1], I[k + 2]); }
        if (J.length < I.length) m.geometry.setIndex(new THREE.BufferAttribute(new Uint16Array(J), 1)); }
      for (const m of [...grp.children]) { out.hrbet = (out.hrbet || 0) + krHrbet(m.geometry, oci); if (m.geometry.index && !m.geometry.index.count) grp.remove(m); }
      for (const m of grp.children) delete m.userData.ti; out.podTerasami = nPod;
      krZdruzi(grp, (m, c) => Math.floor((c.x - G.x0) / KR_PL) + ',' + Math.floor((c.z - G.z0) / KR_PL)); }
    /* the terraces' (55 m) and the rocks' and buildings' (110 m) chunks with little in them joined with their neighbours, in squares of twice their size */
    const krMali = (grp, B, max, on) => { const V = new Map(), K = (c) => Math.floor(c.x / B) + ',' + Math.floor(c.z / B), je = (m) => m.isMesh && !m.isInstancedMesh && on(m), sr = (m) => (m.geometry.boundingSphere || (m.geometry.computeBoundingSphere(), m.geometry.boundingSphere)).center;
      for (const m of grp.children) if (je(m)) { const k = K(sr(m)); V.set(k, (V.get(k) || 0) + m.geometry.attributes.position.count); }
      krZdruzi(grp, (m, c) => { if (!je(m)) return null; const k = K(c); return V.get(k) <= max && k; }); };
    krMali(root, 110, 9000, (m) => m.name === 'terr'); krMali(sceneryGroup, 220, 10000, (m) => m.material === matV && m.castShadow);
    for (const m of root.children) if (m.userData.zd === 'v' && !m.castShadow) out.hrbet += krHrbet(m.geometry, oci);
    krZdruzi(root, (m, c) => m.userData.zd && m.userData.zd + Math.floor(c.x / (m.userData.zd === 'c' ? 2 * KR_CE : KR_CE)) + ',' + Math.floor(c.z / (m.userData.zd === 'c' ? 2 * KR_CE : KR_CE))); for (const m of root.children) delete m.userData.zd;
    if (NP) out.naprej = NP.S;   // (the road past its end, read by the test)
    out.stats = { trees: nTrees, shrubs: nShrubs + nScrub, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), walls: nWall, views: views.length, marks: nMarks, boards: nBoards, gates: nGates, karst: nKarst, far: !!FAR };   // (read by the tests)
    if (LK.rocks.ledges) out.stats.ledges = nLedge; if (LK.extras) out.stats.extras = nX; if ((def.bld || []).length) Object.assign(out.stats, { bldMoved: nBldMoved, bldOut: nBldOut });
    if (LK.terr) Object.assign(out.stats, { terr: nTerr, terrWalls: nTerrW });
    if (LK.rocks.boulders) out.stats.granite = nGranite; if ((def.lanes || []).length) out.stats.lanes = nLane; if ((def.plazas || []).length) out.stats.plaza = nPlaza; if ((def.stops || []).length) out.stats.stops = nStops;
    if (SR) Object.assign(out.stats, { stranske: SR.n, stebricki: nStb });
    return out;
  }


  // its grids kept between its builds; World.build frees the others' (tools/razdeli-proge.mjs)
  World.keep('VR', 'mapileng');
  World.ext.mapileng = (scene, tex, opts) => buildMapileng(scene, tex, opts, KR.mapileng);
})();
