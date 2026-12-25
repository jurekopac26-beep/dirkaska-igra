/* =========================================================================
   WORLD — the shared world of the mountain passes (docs/nove-proge.md: Bâlea, Furka, Gudauri, Llogara, Porto Moniz, Yungas; docs/nove-proge-1-0.md:
   Izoard, Sa Calobra, Kotor): one builder
   (buildPrelaz) for every pass, read from the track file's data (made by tools/proga/proga.py: def.dem, def.lc, def.col, def.bld, def.lakes,
   def.streams, def.cables, def.pylons, def.pulls, def.farDem, def.trees) and a look of each road's own (PL_LOOK[theme]: the colours of its
   ground and rock, the snow line, the plants, the signs and markings of its country, its landmarks). A new pass: its data from the tool, a
   PL_LOOK entry, World.ext[theme] below. What it uses of World comes from World.api (as the other worlds in files of their own).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, TAU, VRC, VRT, atSf, box, caCar, caGH, caGround, caSlope, clamp, cone, crowdCtx, crowdFinish, crowdPut, crowdRun, cyl,
    gable, ico, lerp, ouCutMat, ouRod, pkGroundMat, propFloorTable, rng, roadsideProps, rock, rpHash, sstep, starCone, tuftWindMat, valueNoise2,
    stubExcl, stubGeo, stubVerge, vary, vrDist, vrFar, vrGritTex, vrLC, vrLCf, vrNear, vrPrep, vrStubAt
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ---- the looks of the passes. Land cover classes (def.lc, tools/proga): 0 alpine grass, 1 forest, 2 dwarf pine and shrubs, 3 built-up,
     4 rock faces, 5 water, 6 snow, 7 scree and bare ground ---- */
  const PL_LOOK = {
    // Furka (Switzerland, the west side of the pass above Gletsch): green alpine pasture on the slope above the Rhône Glacier, mats of alpine rose,
    // juniper and green alder in the gullies, the light grey granite and gneiss of the Aar massif in ice-worn slabs, crags and boulder fields,
    // grey scree under the Furkastock, the last snow high in the shady gullies; the glacier's lake below the old hotel, the glacier itself on the
    // horizon in the north (def.farDem.ice: plFarIce); the closed hotel by the hairpin (def.hotel: its shape, no name or lettering), the old
    // milestone by the road (def.milestone); the Swiss signs: black chevrons on white in the hairpins, the centre line in 4 m dashes; sheep on
    // the pasture, no tunnel at the end (the road goes on over the pass)
    furka: {
      seed: 4900, board: 'FURKA', sub: 'WALLIS', banner: ['FURKASTRASSE', '7 KEHREN · GLETSCH – FURKA'],
      grass: [0.41, 0.5, 0.25], grassDry: [0.56, 0.55, 0.34], grassLush: [0.34, 0.48, 0.21], shrub: [0.17, 0.26, 0.14],
      rock: [0.58, 0.58, 0.56], rockWarm: [0.61, 0.58, 0.53], lichen: [0.4, 0.41, 0.38], scree: [0.62, 0.62, 0.6],
      sat: 0.5, satV: 1.35, snowLine: 2500, snowC: [1.0, 1.02, 1.06],
      cragFar: 35, blockFar: 22,   // (the crags within 35 m of the road only, the blocks at the cuts' foot within 22 m: the slopes' rock where the camera behind the car sees it; under the ~900 thousand vertices, #1627)
      rockCols: [[0.58, 0.58, 0.57], [0.64, 0.63, 0.61], [0.5, 0.5, 0.5], [0.61, 0.59, 0.55], [0.54, 0.55, 0.53], [0.46, 0.47, 0.46]],   // (the granite and the gneiss: light grey, a little warm, lichened)
      centre: [0.95, 0.95, 0.92], dash: [4, 8], solidNear: 40,   // (the Swiss centre line: 4 m dashes, 8 m gaps; solid through the hairpins)
      shoulder: [0.52, 0.52, 0.5],
      fans: [[0.86, 0.1, 0.12], [0.96, 0.96, 0.96], [0.12, 0.24, 0.62], [0.98, 0.82, 0.12], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
      cars: [[0.88, 0.88, 0.86], [0.2, 0.22, 0.25], [0.6, 0.62, 0.64], [0.14, 0.26, 0.5], [0.66, 0.12, 0.1], [0.74, 0.72, 0.66]],
      roofs: [[0.28, 0.29, 0.31], [0.36, 0.35, 0.34], [0.24, 0.25, 0.27], [0.4, 0.3, 0.22]],   // (grey stone slabs and metal, a few of old larch)
      shrubR: 120, plantR: [140, 45], plantLo: 1, sheep: 1, portal: 0, far: { lo: [0.38, 0.46, 0.27], hi: [0.52, 0.51, 0.48], dw: [0.18, 0.26, 0.16], snow: 2950 },
    },
    // Bâlea: its look is in js/world-balea.js, the track's own world (its dodelava)
    // edgeL: the left edge line's colour when it is not white (a divided road's median edge: yellow in the Emirates; Jebel Hafeet)
    // Izoard (the Hautes-Alpes, France): the north side of the col above Le Laus: an open forest of larch with Swiss stone pine on a grassy floor,
    // the trees lower and sparser towards the treeline (~2250 m); above it dry alpine pasture with juniper and rhododendron, pale grey and ochre
    // limestone and dolomite in crags and in wide scree slopes under the col, hardly any snow left in summer; the refuge by the road, the stalls at
    // the col, the power line along the road (def.power), the col's stone obelisk (def.obelisk); the French signs: white chevrons on blue in the
    // hairpins, the centre line in short dashes; the shrubs drawn only within 120 m of the road (shrubR: the phone's load, the forest has many)
    izoard: {
      seed: 4300, eaves: 1, board: "COL D'IZOARD", sub: 'HAUTES-ALPES', banner: ["ROUTE DU COL D'IZOARD", '18 LACETS · HAUTES-ALPES'],
      grass: [0.46, 0.5, 0.27], grassDry: [0.62, 0.58, 0.36], grassLush: [0.37, 0.49, 0.22], shrub: [0.22, 0.3, 0.16],
      rock: [0.62, 0.6, 0.56], rockWarm: [0.68, 0.6, 0.48], lichen: [0.45, 0.44, 0.39], scree: [0.71, 0.68, 0.61],
      sat: 0.5, satV: 1.35, snowLine: 2700, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.62, 0.6, 0.57], [0.68, 0.66, 0.61], [0.55, 0.54, 0.52], [0.7, 0.62, 0.5], [0.61, 0.57, 0.51], [0.66, 0.64, 0.6]],   // (the limestone and the dolomite: pale grey, a little ochre)
      centre: [0.95, 0.95, 0.92], dash: [3, 10], solidNear: 40,   // (the French centre line: 3 m dashes, 10 m gaps; solid through the hairpins)
      noCentre: 4879, cycle: [[-160, 2365, 1, 1.5, 0.25, 3, 1.33], [2365, 3527, -1, 1.5, 0.25, 3, 1.33], [3527, 3545, 1, 1.5, 0.25, 3, 1.33]],   // (OpenStreetMap, D902, as mapped on 21. 12. 2026: lane_markings=no as far as the col, cycleway:right=lane up to the second bridge, but cycleway:left=lane between the two bridges, the user's choice; the lane's line T3 5u, IISR part 7; its width is not mapped)
      shoulder: [0.56, 0.55, 0.51],
      fans: [[0.12, 0.26, 0.62], [0.95, 0.95, 0.95], [0.84, 0.14, 0.14], [0.98, 0.82, 0.12], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
      cars: [[0.85, 0.85, 0.83], [0.2, 0.22, 0.25], [0.6, 0.62, 0.64], [0.14, 0.24, 0.46], [0.62, 0.14, 0.12], [0.74, 0.72, 0.66]],
      roofs: [[0.3, 0.32, 0.34], [0.42, 0.26, 0.17], [0.24, 0.26, 0.28], [0.5, 0.48, 0.44]],   // (grey slate and metal, old larch shingles)
      sheep: 0, portal: 0, forest: 'larch', treeline: 2250, power: 1, shrubR: 120,
      bkCap: 4, bkTol: 0, wlMin: 3, bkGrass: [0.64, 0.64, 0.4], bkRockDeg: [55, 60], fansK: 0.45,   // (the walls between the legs at most 4 m, the user's choice of 23. 12. 2026: BD TOPO and OpenStreetMap have a wall only at ~4140 and ~4710 m, elsewhere grassy embankments: under them a bank of rock and dry grass; wlMin: a drop over 2.6 m on fewer sections than this gets no wall of its own, a lone 2 m patch of masonry in the slope; bkRockDeg: a bank steeper than these degrees is bare rock, no grass holds on it, between them the one passes into the other: the user's choice of 23. 12. 2026)
      treeFar: 90, plantR: [110, 70], shrubShadow: 0, roadChunk: 120,   // (#1456: beyond 90 m one tree spot in four, the pasture's plants to 110 m, the low shrubs without a shadow, the road in chunks twice as long: the phone's load)
      far: { lo: [0.42, 0.47, 0.28], hi: [0.6, 0.58, 0.54], dw: [0.24, 0.31, 0.18], snow: 2950, tree: [2250, 2050], fc: [0.16, 0.25, 0.13], rk: [2400, 2750], dwb: [2150, 2300, 2650, 2450] },
    },
    // Sa Calobra (Mallorca, the Serra de Tramuntana): the karst of the north coast: pale grey limestone in walls, ribs and bare pavements (lc 7: the
    // bare rock with a few plants in its cracks), weathered warm ochre where it faces the sun; between them the dry Mediterranean scrub, the
    // macchia (lc 2: mastic, holm oak and wild olive bushes, dark), tussocks of càrritx on the dry grass (lc 0) and Aleppo pines with holm oaks
    // lower down (lc 1; def.forest 'med'); no snow; the road edged with low stone parapets (rail 'stone'), the knot's stone arch bridge over the
    // road below (Track.cross); the Spanish signs: white chevrons on blue in the hairpins, the centre line in 3.5 m dashes; no hairpin numbers on
    // the road (plates 0); the sea beyond the mountains to the north (far.wet: the far land's water, deep blue), the far mountains deeper in
    // the haze than the passes' (far.hz: irFar's [floor, rise]; the near world's own haze before them)
    sacalobra: {
      seed: 4500, board: 'SA CALOBRA', sub: 'SERRA DE TRAMUNTANA', banner: ['CARRETERA DE SA CALOBRA', 'MA-2141 · SERRA DE TRAMUNTANA'],
      grass: [0.5, 0.5, 0.38], grassDry: [0.6, 0.57, 0.45], grassLush: [0.38, 0.44, 0.27], shrub: [0.22, 0.27, 0.16],
      rock: [0.6, 0.59, 0.56], rockWarm: [0.66, 0.58, 0.48], lichen: [0.48, 0.48, 0.43], scree: [0.62, 0.61, 0.57],
      bank: [0.52, 0.42, 0.33], flowers: 0.3, roadK: 3, plantLo: 1, plantBig: 1,   // (the steep banks by the road: the red earth of the karst, terra rossa; few flowers in the dry summer)
      sat: 0.35, satV: 1.1, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.56, 0.55, 0.52], [0.62, 0.61, 0.57], [0.5, 0.49, 0.47], [0.63, 0.56, 0.46], [0.56, 0.52, 0.45], [0.6, 0.59, 0.56]],   // (the limestone: pale grey, a little ochre)
      centre: [0.95, 0.95, 0.92], dash: [3.5, 9], solidNear: 40,   // (the Spanish centre line: 3.5 m dashes, 9 m gaps; solid through the hairpins)
      plates: 0, shoulder: [0.6, 0.58, 0.53], hills: 1,
      fans: [[0.95, 0.95, 0.95], [0.12, 0.26, 0.62], [0.84, 0.14, 0.14], [0.98, 0.82, 0.12], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
      cars: [[0.9, 0.9, 0.88], [0.2, 0.22, 0.25], [0.62, 0.64, 0.66], [0.14, 0.3, 0.55], [0.7, 0.16, 0.12], [0.8, 0.78, 0.72]],
      roofs: [[0.62, 0.36, 0.24], [0.56, 0.32, 0.22], [0.52, 0.5, 0.46], [0.68, 0.44, 0.3]],   // (the island's terracotta tiles, the stone)
      sheep: 0, portal: 0, forest: 'med', treeline: 9000, shrubR: 110, bkCap: 4, bkTol: 0.6, bkRock: 0.7, bkClear: 0.3, bkEven: 1, bkSign: 1, cragSit: 1, bkEnd: 1, wlEnd: 0.5,   // (every wall between the legs at most 4 m, the user's word of 23. 12. 2026: OpenStreetMap has none there; the slope below it steep rock and scrub; wlEnd: a wall runs on past its end, lower and lower, till the ground is only that far under the road)
      far: { lo: [0.44, 0.45, 0.36], hi: [0.64, 0.63, 0.6], dw: [0.3, 0.33, 0.23], snow: 9000, tree: [550, 200], fc: [0.21, 0.27, 0.17], rk: [350, 800], dwb: [0, 150, 900, 650], wet: [0.1, 0.3, 0.48], hz: [0.5, 0.35] },
    },
    // Kotor (Montenegro, the Bay of Kotor): the steep karst slope over the bay under Krstac: pale grey limestone in ribs, slabs and bare
    // pavements (lc 7) and in the walls of the gullies (lc 4), the dry karst scrub between them (lc 2: hornbeam, downy oak, juniper and
    // Christ's thorn, dark), patches of dry grass (lc 0) and the oak and hornbeam woods in the hollows (lc 1; def.forest 'med'); no snow; the
    // road held up the slope by dry-stone retaining walls and edged with low stone parapets (rail 'stone'); red and white chevrons in the
    // hairpins, only edge lines on the asphalt, no centre line (OpenStreetMap: lane_markings=no; the edges are kept for readability); no hairpin numbers (plates 0: the real road's own run from the bay up, not the game's); the
    // bay below to the north and west (far.wet: the far land's water, deep green-blue), the mountains round it in the sea haze (far.hz)
    kotor: {
      seed: 4700, bkSmooth: 1, board: 'KOTORSKE SERPENTINE', sub: 'BOKA KOTORSKA', banner: ['KOTOR · NJEGUŠI · CETINJE', '13 SERPENTINA · BOKA KOTORSKA'],
      grass: [0.5, 0.5, 0.36], grassDry: [0.6, 0.57, 0.44], grassLush: [0.36, 0.45, 0.25], shrub: [0.2, 0.27, 0.15],
      rock: [0.63, 0.62, 0.59], rockWarm: [0.67, 0.61, 0.51], lichen: [0.49, 0.49, 0.45], scree: [0.65, 0.64, 0.6],
      bank: [0.54, 0.42, 0.32], flowers: 0.35,   // (the banks by the road: the karst's red earth; few flowers in the dry summer)
      sat: 0.4, satV: 1.15, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.6, 0.59, 0.56], [0.67, 0.66, 0.62], [0.54, 0.53, 0.51], [0.66, 0.6, 0.5], [0.6, 0.57, 0.5], [0.64, 0.63, 0.6]],   // (the limestone: pale grey, a little ochre)
      lines: 1, centre: [0.95, 0.95, 0.92], dash: [3, 6], solidNear: 40,   // (edge lines only, no centre line: OpenStreetMap lane_markings=no on the whole road; the edges stay so that the road reads well; the centre line's values are for lines: 2)
      plates: 0, shoulder: [0.6, 0.58, 0.54],
      fans: [[0.8, 0.12, 0.12], [0.95, 0.95, 0.95], [0.92, 0.74, 0.18], [0.12, 0.26, 0.62], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
      cars: [[0.9, 0.9, 0.88], [0.5, 0.56, 0.62], [0.62, 0.64, 0.66], [0.14, 0.3, 0.55], [0.7, 0.16, 0.12], [0.8, 0.78, 0.72]],
      roofs: [[0.64, 0.36, 0.24], [0.58, 0.32, 0.21], [0.52, 0.5, 0.46], [0.68, 0.44, 0.3]],   // (the Boka's terracotta tiles, the stone)
      sheep: 0, portal: 0, forest: 'med', treeline: 9000, shrubR: 110, bkCap: 4, view: 1,   // (bkCap: the walls between the legs at most 4 m, a steep bank of rock and scrub below; view: the viewpoints' wall, cars, people)
      far: { lo: [0.4, 0.44, 0.31], hi: [0.64, 0.63, 0.6], dw: [0.26, 0.32, 0.2], snow: 9000, tree: [900, 350], fc: [0.19, 0.27, 0.15], rk: [800, 1500], dwb: [0, 150, 1300, 1000], wet: [0.09, 0.27, 0.36], hz: [0.3, 0.4] },
    },
    // Hải Vân (the Trường Sơn's spur to the sea, Vietnam): the old road over the pass, the steep slopes under a dense, bright tropical forest of
    // broadleaves (L.trop) right down to the sea, red-brown earth in the cuttings, grey granite in the crags; no snow, no sheep, no tunnel portal
    // at the top (the tunnels run under the pass); white concrete walls and a steel rail on the drop
    haivan: {
      seed: 4200, board: 'ĐÈO HẢI VÂN', sub: 'THỪA THIÊN · ĐÀ NẴNG', banner: ['HẢI VÂN', 'ĐỈNH ĐÈO · 477 m'], trop: 1,
      grass: [0.34, 0.5, 0.18], grassDry: [0.5, 0.52, 0.26], grassLush: [0.26, 0.48, 0.15], shrub: [0.14, 0.3, 0.1],
      rock: [0.52, 0.46, 0.4], rockWarm: [0.6, 0.44, 0.32], lichen: [0.38, 0.36, 0.3], scree: [0.62, 0.48, 0.36],
      sat: 0.55, satV: 1.3, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.55, 0.52, 0.5], [0.6, 0.56, 0.52], [0.47, 0.45, 0.44], [0.62, 0.5, 0.4], [0.5, 0.47, 0.44], [0.56, 0.54, 0.5]],   // (granite, a little red with the laterite)
      centre: [0.95, 0.74, 0.14], dash: [3, 9], solidNear: 70,   // (yellow centre line, as the country's markings (World.cesta CRTE): dashed 3 m / 9 m, solid through the hairpins)
      chev: ['#1c1c1c', '#f2d21a'], warn: 'tri', rail: 'steel', shoulder: [0.56, 0.48, 0.4],
      fans: [[0.84, 0.14, 0.14], [0.98, 0.84, 0.12], [0.95, 0.95, 0.95], [0.12, 0.3, 0.62], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
      cars: [[0.9, 0.9, 0.88], [0.62, 0.12, 0.1], [0.14, 0.26, 0.5], [0.16, 0.16, 0.18], [0.55, 0.57, 0.6], [0.78, 0.72, 0.6]],
      roofs: [[0.62, 0.26, 0.16], [0.36, 0.38, 0.4], [0.7, 0.34, 0.2], [0.24, 0.3, 0.36]],
      sheep: 0, portal: 0, far: { lo: [0.16, 0.3, 0.12], hi: [0.44, 0.42, 0.36], dw: [0.12, 0.24, 0.1], snow: 9000 },
    },
    // Kanaba (the Kigezi highlands, Uganda): the Kisoro road over the Kanaba gap, the hills terraced to their tops: green fields of beans,
    // potatoes and sorghum in strips, the red soil between them, eucalyptus woods and bamboo in the gullies, little bare rock (weathered
    // volcanic ash and old schists, red-brown); no snow (the line far above the Virunga tops); tin roofs of the farms and the roadside
    // houses; generic signs (no name of a lodge, a shop or a builder of the road), the yellow centre line of the country's roads
    kanaba: {
      seed: 5400, eaves: 1, bkSmooth: 1, board: 'KANABA', sub: 'KIGEZI', banner: ['KIGEZI', 'KANABA GAP · 2343 M'],
      grass: [0.36, 0.48, 0.2], grassDry: [0.52, 0.5, 0.26], grassLush: [0.26, 0.42, 0.15], shrub: [0.16, 0.26, 0.1],
      rock: [0.42, 0.33, 0.27], rockWarm: [0.52, 0.34, 0.24], lichen: [0.4, 0.4, 0.3], scree: [0.56, 0.36, 0.26],
      sat: 0.6, satV: 1.25, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.42, 0.32, 0.26], [0.5, 0.36, 0.27], [0.36, 0.3, 0.27], [0.56, 0.38, 0.28], [0.44, 0.38, 0.33], [0.38, 0.33, 0.28]],   // (the weathered rock of the cuttings: red-brown, the laterite's)
      centre: [0.95, 0.74, 0.14], dash: [3, 6], solidNear: 70,   // (yellow centre line, as the country's markings (World.cesta CRTE, the Ministry's Traffic Signs Manual 2004, M01–M03): dashed, solid through the tight bends)
      shoulder: [0.56, 0.36, 0.26],
      fans: [[0.95, 0.95, 0.93], [0.16, 0.42, 0.24], [0.9, 0.76, 0.16], [0.72, 0.16, 0.14], [0.2, 0.3, 0.6], [0.5, 0.36, 0.22], [0.12, 0.12, 0.14], [0.86, 0.84, 0.78]],
      cars: [[0.9, 0.9, 0.88], [0.86, 0.86, 0.84], [0.16, 0.3, 0.62], [0.62, 0.5, 0.32], [0.55, 0.56, 0.58], [0.66, 0.16, 0.14]],   // (no black or very dark car: CLAUDE.md)
      roofs: [[0.62, 0.63, 0.64], [0.5, 0.3, 0.22], [0.55, 0.56, 0.58], [0.42, 0.24, 0.18]],
      sheep: 1, portal: 0, far: { lo: [0.3, 0.42, 0.2], hi: [0.3, 0.36, 0.22], dw: [0.22, 0.3, 0.14], snow: 9000 },
      bkRun: 14, bkJoin: 12, mouthLap: 0.6, cragK: 0.45, bkMore: [[4255, 4345, 0.3]], railMore: [[4300, 4336, -1]],   // (m: the walls between the legs run out into the slope, two less than 12 m apart are one; the few crags small and sunk into it)
    },
    // Sogeri (the Owen Stanley foothills above Port Moresby, Papua New Guinea): the Sogeri road up the Laloki gorge to the plateau, the slopes
    // under tall dry grass (kunai) with pale eucalypts, a dense tropical forest of broadleaves (L.trop) in the gully of the river, grey-brown
    // conglomerate and red earth in the cuttings and the rock walls along the road; no snow, no sheep, no tunnel portal; white lines (the
    // country's Australian-style markings), a steel rail on the drop; generic signs only (no name of a lodge, a plantation or a builder)
    sogeri: {
      seed: 6100, board: 'SOGERI', sub: 'CENTRAL', banner: ['SOGERI', 'LALOKI'], trop: 1,
      grass: [0.44, 0.5, 0.22], grassDry: [0.62, 0.56, 0.3], grassLush: [0.3, 0.46, 0.16], shrub: [0.16, 0.3, 0.1],
      rock: [0.5, 0.44, 0.38], rockWarm: [0.6, 0.42, 0.3], lichen: [0.4, 0.38, 0.3], scree: [0.6, 0.48, 0.36],
      sat: 0.58, satV: 1.25, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.5, 0.45, 0.4], [0.56, 0.46, 0.38], [0.44, 0.41, 0.38], [0.62, 0.46, 0.34], [0.48, 0.44, 0.4], [0.54, 0.5, 0.45]],   // (the conglomerate of the gorge, a little red with the earth)
      centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (white centre line, as the country's markings (World.cesta CRTE): dashed 3 m / 9 m, solid through the tight bends)
      chev: ['#111111', '#f2d21a'], warn: 'tri', rail: 'steel', shoulder: [0.58, 0.44, 0.32],
      fans: [[0.84, 0.14, 0.14], [0.98, 0.8, 0.12], [0.95, 0.95, 0.95], [0.12, 0.12, 0.14], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.14, 0.3, 0.62], [0.55, 0.62, 0.7]],
      cars: [[0.9, 0.9, 0.88], [0.86, 0.86, 0.84], [0.16, 0.18, 0.2], [0.55, 0.56, 0.58], [0.62, 0.14, 0.12], [0.2, 0.32, 0.56]],
      roofs: [[0.62, 0.63, 0.64], [0.55, 0.56, 0.58], [0.5, 0.3, 0.22], [0.36, 0.4, 0.42]],
      sheep: 0, portal: 0, far: { lo: [0.36, 0.44, 0.2], hi: [0.22, 0.34, 0.16], dw: [0.14, 0.26, 0.1], snow: 9000 },
    },
    // Canaries (Saint Lucia): its own file, js/world-canaries.js (PL_LOOK.canaries, its trees and houses)
    // Savusavu (the south coast of Vanua Levu, Fiji): the coast road over a low ridge of wet tropical forest, coconut palms and gardens by the
    // houses, red-brown volcanic soil in the cuttings, dark basalt in the few crags; no snow, no sheep, no tunnel; a steel rail only by the drop
    savusavu: {
      seed: 6790, board: 'SAVUSAVU', sub: 'VANUA LEVU', banner: ['SAVUSAVU', 'VANUA LEVU'], trop: 1, eaves: 1,
      grass: [0.3, 0.5, 0.17], grassDry: [0.46, 0.5, 0.24], grassLush: [0.22, 0.47, 0.14], shrub: [0.13, 0.29, 0.1],
      rock: [0.4, 0.37, 0.34], rockWarm: [0.52, 0.38, 0.28], lichen: [0.34, 0.34, 0.28], scree: [0.56, 0.44, 0.34],
      sat: 0.55, satV: 1.3, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.36, 0.35, 0.34], [0.42, 0.4, 0.38], [0.3, 0.3, 0.3], [0.5, 0.4, 0.32], [0.38, 0.36, 0.34], [0.44, 0.42, 0.4]],   // (basalt, reddened by the soil)
      centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (white centre line, as the country's markings (World.cesta CRTE): dashed 3 m / 9 m, solid before the blind bends)
      railDrop: 8, shoulder: [0.52, 0.46, 0.38],   // (railDrop: the rail only by the drop, the user's word of 23. 12. 2026)
      fans: [[0.12, 0.3, 0.62], [0.95, 0.95, 0.95], [0.84, 0.14, 0.14], [0.98, 0.84, 0.12], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.4, 0.66, 0.82]],
      cars: [[0.9, 0.9, 0.88], [0.4, 0.62, 0.7], [0.55, 0.57, 0.6], [0.2, 0.36, 0.62], [0.62, 0.12, 0.1], [0.78, 0.72, 0.6]],   // (no black or very dark cars)
      roofs: [[0.52, 0.54, 0.56], [0.62, 0.24, 0.18], [0.24, 0.36, 0.5], [0.3, 0.42, 0.3]],   // (corrugated iron: bare, red, blue, green)
      sheep: 0, portal: 0, far: { lo: [0.14, 0.3, 0.12], hi: [0.3, 0.4, 0.24], dw: [0.1, 0.24, 0.1], snow: 9000 },
    },
    koror: {
      seed: 7340, eaves: 1, board: 'KOROR', sub: 'PALAU', banner: ['KOROR', 'PALAU'], trop: 1,
      grass: [0.28, 0.5, 0.17], grassDry: [0.44, 0.5, 0.24], grassLush: [0.2, 0.46, 0.14], shrub: [0.12, 0.28, 0.1],
      rock: [0.62, 0.6, 0.55], rockWarm: [0.66, 0.6, 0.5], lichen: [0.4, 0.42, 0.36], scree: [0.7, 0.67, 0.6],
      sat: 0.55, satV: 1.3, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.62, 0.6, 0.56], [0.68, 0.66, 0.6], [0.52, 0.52, 0.5], [0.58, 0.54, 0.48], [0.46, 0.47, 0.44], [0.7, 0.68, 0.64]],   // (the limestone and the weathered volcanic rock of the islands)
      centre: [0.98, 0.8, 0.12], dash: [3, 9], solidNear: 70,   // (yellow centre line, as the country's markings (World.cesta CRTE): dashed 3 m / 9 m, solid before the blind bends)
      shoulder: [0.56, 0.54, 0.5],
      fans: [[0.12, 0.3, 0.62], [0.95, 0.95, 0.95], [0.98, 0.84, 0.12], [0.84, 0.14, 0.14], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.4, 0.66, 0.82]],
      cars: [[0.9, 0.9, 0.88], [0.4, 0.62, 0.7], [0.55, 0.57, 0.6], [0.2, 0.36, 0.62], [0.62, 0.12, 0.1], [0.78, 0.72, 0.6]],   // (no black or very dark cars)
      roofs: [[0.52, 0.54, 0.56], [0.62, 0.24, 0.18], [0.24, 0.36, 0.5], [0.3, 0.42, 0.3]],   // (corrugated iron: bare, red, blue, green)
      hip: 1,   // (the houses under hipped roofs: every house OpenStreetMap gives a roof:shape in Koror has a hipped one, 8 of 8)
      sheep: 0, portal: 0, far: { lo: [0.13, 0.3, 0.12], hi: [0.26, 0.38, 0.22], dw: [0.1, 0.24, 0.1], snow: 9000 },
    },
    // Irishtown (the Blue Mountains above Kingston, Jamaica): the B1 up the south slope, a dense wet montane forest of broadleaves (L.trop) in the
    // gullies, the coffee on the terraced ridges at Craighton, red-brown weathered earth in the cuttings, grey shale and volcanic rock in the crags;
    // no snow, no sheep, no tunnel portal; the houses of the hamlets with tin roofs, a steel rail on the drop; generic signs only (no name of a hotel,
    // a guest house or a coffee estate)
    irishtown: {
      seed: 7610, board: 'IRISHTOWN', sub: 'SAINT ANDREW', banner: ['IRISHTOWN', 'BLUE MOUNTAINS'], trop: 1,
      grass: [0.3, 0.5, 0.18], grassDry: [0.46, 0.5, 0.25], grassLush: [0.22, 0.46, 0.14], shrub: [0.13, 0.29, 0.1],
      rock: [0.46, 0.43, 0.4], rockWarm: [0.56, 0.42, 0.32], lichen: [0.36, 0.37, 0.3], scree: [0.58, 0.47, 0.37],
      sat: 0.56, satV: 1.28, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.46, 0.44, 0.42], [0.52, 0.48, 0.44], [0.4, 0.39, 0.38], [0.58, 0.46, 0.36], [0.44, 0.42, 0.4], [0.5, 0.47, 0.43]],   // (the grey shale and weathered volcanic rock of the range, reddened by the earth)
      centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (white centre line, as the country's markings (World.cesta CRTE): dashed 3 m / 9 m, solid through the hairpins)
      chev: ['#1c1c1c', '#f2d21a'], warn: 'tri', rail: 'steel', shoulder: [0.54, 0.45, 0.36],
      fans: [[0.98, 0.84, 0.12], [0.2, 0.55, 0.32], [0.95, 0.95, 0.95], [0.84, 0.14, 0.14], [0.12, 0.3, 0.62], [0.95, 0.5, 0.14], [0.4, 0.66, 0.82], [0.55, 0.62, 0.7]],
      cars: [[0.9, 0.9, 0.88], [0.55, 0.57, 0.6], [0.2, 0.36, 0.62], [0.68, 0.14, 0.12], [0.78, 0.72, 0.6], [0.3, 0.5, 0.36]],   // (no black or very dark cars)
      roofs: [[0.52, 0.54, 0.56], [0.62, 0.24, 0.18], [0.24, 0.36, 0.5], [0.3, 0.44, 0.3]],   // (corrugated iron: bare, red, blue, green)
      sheep: 0, portal: 0, far: { lo: [0.13, 0.29, 0.12], hi: [0.28, 0.38, 0.24], dw: [0.1, 0.23, 0.1], snow: 9000 },
    },
    // Vaoala (Samoa, Upolu): the wet rain forest of the island's central ridge, darker and lusher than the coast's, the gardens, the taro and
    // the banana round the villages, dark basalt in the cuttings under a red-brown soil; the houses' roofs of corrugated iron
    vaoala: {
      seed: 7710, board: 'MALOLOLELEI', sub: 'UPOLU', banner: ['VAOALA', 'UPOLU'], trop: 1,
      grass: [0.26, 0.48, 0.16], grassDry: [0.4, 0.48, 0.22], grassLush: [0.18, 0.44, 0.13], shrub: [0.11, 0.27, 0.09],
      rock: [0.32, 0.31, 0.3], rockWarm: [0.48, 0.36, 0.28], lichen: [0.32, 0.34, 0.27], scree: [0.5, 0.4, 0.32],
      sat: 0.55, satV: 1.3, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
      rockCols: [[0.3, 0.3, 0.3], [0.36, 0.35, 0.34], [0.26, 0.26, 0.27], [0.46, 0.36, 0.3], [0.34, 0.33, 0.32], [0.4, 0.38, 0.36]],   // (basalt, reddened by the soil)
      centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (white centre line, World.cesta's default: the country's markings not in its table (no source))
      shoulder: [0.5, 0.44, 0.36],
      fans: [[0.12, 0.3, 0.62], [0.95, 0.95, 0.95], [0.84, 0.14, 0.14], [0.98, 0.84, 0.12], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.36, 0.36, 0.4], [0.4, 0.66, 0.82]],
      cars: [[0.9, 0.9, 0.88], [0.3, 0.52, 0.72], [0.55, 0.57, 0.6], [0.2, 0.36, 0.62], [0.62, 0.12, 0.1], [0.78, 0.72, 0.6]],
      roofs: [[0.52, 0.54, 0.56], [0.62, 0.24, 0.18], [0.24, 0.36, 0.5], [0.3, 0.42, 0.3]],   // (corrugated iron: bare, red, blue, green)
      sheep: 0, portal: 0, far: { lo: [0.12, 0.28, 0.11], hi: [0.24, 0.36, 0.2], dw: [0.1, 0.24, 0.1], snow: 9000 },
    },
  };
  // Gudauri (Georgia, the Greater Caucasus): the open slopes above the deep valley of the White Aragvi, late-summer alpine meadow, yellowing,
  // grazed short, with mats of Caucasian rhododendron and juniper, the pine planted round the lower village (lc 1), dark grey-brown andesite and
  // shale in crags and in scree on the steep faces, no snow left in summer this low; the ski village along the road (L.hotels: the hotels and the
  // apartment blocks, storeys of plaster with bands of windows and balconies, the guesthouses, under roofs of coloured metal), the ski slopes'
  // chair lifts and drag lifts above it (L.chairs), the power line across the road (def.power), the first avalanche gallery at the end of the road
  // (portal 2); the Georgian signs: white chevrons on red in the hairpins, the centre line in 3 m dashes; sheep on the pasture
  PL_LOOK.gudauri = {
    seed: 5100, bkSmooth: 1, cragDraws: [12960, 16398, 16398], board: 'GUDAURI', sub: 'MTSKHETA-MTIANETI', banner: ['GEORGIAN MILITARY ROAD', '4 HAIRPINS · GUDAURI'],
    grass: [0.45, 0.5, 0.26], grassDry: [0.62, 0.58, 0.35], grassLush: [0.36, 0.48, 0.21], shrub: [0.2, 0.28, 0.15],
    rock: [0.44, 0.42, 0.4], rockWarm: [0.52, 0.46, 0.39], lichen: [0.37, 0.37, 0.33], scree: [0.52, 0.5, 0.47],
    sat: 0.55, satV: 1.3, snowLine: 3300, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.42, 0.41, 0.4], [0.48, 0.46, 0.43], [0.36, 0.35, 0.35], [0.52, 0.47, 0.42], [0.44, 0.4, 0.37], [0.4, 0.4, 0.38]],   // (the andesite and the shale: dark grey, a little brown)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 40,   // (the centre line: 3 m dashes, 9 m gaps; solid through the hairpins)
    shoulder: [0.5, 0.5, 0.47],
    fans: [[0.9, 0.12, 0.14], [0.96, 0.96, 0.96], [0.12, 0.24, 0.6], [0.98, 0.82, 0.12], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
    cars: [[0.9, 0.9, 0.88], [0.18, 0.2, 0.22], [0.62, 0.64, 0.66], [0.76, 0.75, 0.71], [0.55, 0.12, 0.1], [0.16, 0.26, 0.45]],
    roofs: [[0.6, 0.17, 0.14], [0.2, 0.36, 0.27], [0.22, 0.33, 0.5], [0.34, 0.35, 0.37], [0.5, 0.27, 0.18]],   // (the coloured metal of the village's roofs)
    sheep: 1, portal: 2, power: 1, hotels: 1, chairs: 1,
    far: { lo: [0.43, 0.47, 0.27], hi: [0.47, 0.45, 0.42], dw: [0.23, 0.3, 0.17], snow: 3350, tree: [1900, 1650], fc: [0.19, 0.27, 0.15], rk: [2700, 3100], dwb: [1900, 2100, 2500, 2300] },
  };

  // Kali Gandaki (the gorge between Dhaulagiri and Annapurna, Nepal): an arid, high valley in the rain shadow of the peaks — bare brown and grey
  // rock walls, long fans of pale scree, only thin dry grass and sparse scrub on the benches, no forest down here; the river's grey braids far
  // below, the snow of the great massifs only high above the gorge; dusty stone-and-metal houses at the villages, no cable car, no tunnel portal
  PL_LOOK.kaligandaki = {
    seed: 4300, board: 'KALI GANDAKI', sub: 'MYAGDI · NEPAL', banner: ['KALI GANDAKI', 'KOPCHEPANI · 1.672 m'],
    grass: [0.5, 0.48, 0.3], grassDry: [0.6, 0.55, 0.36], grassLush: [0.4, 0.5, 0.26], shrub: [0.3, 0.32, 0.2],
    rock: [0.55, 0.5, 0.42], rockWarm: [0.62, 0.52, 0.4], lichen: [0.45, 0.44, 0.36], scree: [0.66, 0.6, 0.5],
    sat: 0.5, satV: 1.25, snowLine: 4200, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.52, 0.48, 0.42], [0.58, 0.52, 0.44], [0.46, 0.43, 0.4], [0.62, 0.54, 0.44], [0.5, 0.46, 0.42], [0.56, 0.5, 0.43]],   // (the gorge's rock: brown and grey, warmed by the sun)
    centre: [0.92, 0.92, 0.88], dash: [3, 6], solidNear: 60,   // (white centre line, as the country's markings (World.cesta CRTE): dashed 3 m / 6 m, solid through the hairpins)
    chev: ['#d8261c', '#ffffff'], warn: 'tri', rail: 'steel', shoulder: [0.6, 0.54, 0.44],
    fans: [[0.84, 0.14, 0.14], [0.95, 0.5, 0.12], [0.95, 0.95, 0.95], [0.12, 0.3, 0.62], [0.2, 0.5, 0.32], [0.98, 0.82, 0.12], [0.12, 0.14, 0.2], [0.55, 0.5, 0.42]],
    cars: [[0.85, 0.85, 0.82], [0.62, 0.12, 0.1], [0.14, 0.26, 0.5], [0.16, 0.16, 0.18], [0.5, 0.52, 0.55], [0.72, 0.68, 0.6]],
    roofs: [[0.5, 0.42, 0.32], [0.58, 0.5, 0.4], [0.4, 0.4, 0.42], [0.36, 0.3, 0.24]],
    sheep: 1, portal: 0, far: { lo: [0.5, 0.44, 0.32], hi: [0.56, 0.5, 0.42], dw: [0.3, 0.4, 0.5], snow: 4200 },
  };

  // Limalimo (the Simien escarpment, Ethiopia): the B30 in its hairpins under the basalt walls of the escarpment, the highland grass gold and
  // straw-coloured in the dry season (December), dark green scrub and lone trees in the gullies, the dark basalt of the traps in crags and
  // ledges, weathered red-brown, the red soil and scree under the walls; no snow (the line far above the tops); tin and thatch roofs of the
  // farms; generic signs (no name of a park office, a lodge or a builder of the road), the white centre line of the country's roads
  PL_LOOK.limalimo = {
    seed: 5300, board: 'LIMALIMO', sub: 'SIMIEN', banner: ['SIMIEN', '3 SERPENTINES · LIMALIMO'],
    grass: [0.62, 0.55, 0.31], grassDry: [0.74, 0.63, 0.38], grassLush: [0.44, 0.47, 0.22], shrub: [0.2, 0.26, 0.12],
    rock: [0.34, 0.31, 0.29], rockWarm: [0.46, 0.34, 0.26], lichen: [0.4, 0.38, 0.31], scree: [0.52, 0.41, 0.32],
    sat: 0.55, satV: 1.3, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.3, 0.28, 0.27], [0.36, 0.32, 0.29], [0.26, 0.25, 0.25], [0.44, 0.34, 0.27], [0.39, 0.36, 0.33], [0.33, 0.3, 0.26]],   // (the basalt: near black, weathered red-brown, dusty)
    centre: [0.95, 0.95, 0.92], dash: [3, 6], solidNear: 70,   // (white centre line: dashed, solid through the hairpins)
    chev: ['#111111', '#f2d21a'], warn: 'tri', rail: 'steel', shoulder: [0.52, 0.44, 0.36], kraki: 24, fansVse: 0.4, railSmooth: 4, pinWall: true,
    fans: [[0.95, 0.95, 0.93], [0.16, 0.42, 0.24], [0.9, 0.76, 0.16], [0.72, 0.16, 0.14], [0.2, 0.3, 0.6], [0.5, 0.36, 0.22], [0.12, 0.12, 0.14], [0.86, 0.84, 0.78]],
    cars: [[0.9, 0.9, 0.88], [0.16, 0.3, 0.62], [0.82, 0.82, 0.8], [0.18, 0.18, 0.2], [0.55, 0.56, 0.58], [0.7, 0.62, 0.5]],
    roofs: [[0.62, 0.63, 0.64], [0.5, 0.32, 0.22], [0.56, 0.48, 0.3], [0.44, 0.45, 0.47]],
    sheep: 1, portal: 0, far: { lo: [0.6, 0.53, 0.32], hi: [0.4, 0.34, 0.3], dw: [0.3, 0.33, 0.18], snow: 9000 },
  };

  /* ---- Realizem G (docs/proge/balea.md, »Realizem G«): Bâlea's land cover measured in the band 8–60 m from the road (ESA WorldCover 2021 and its
     Sentinel-2 composite, tools/proga-podatki.py's cover step): alpine grass 88.9 %, trees 4.7 %, built-up 2.6 % (bare 1.7, moss 1.6, water 0.4);
     the median colours of each. Only Bâlea has them: every other pass is built as before, to the number (World.rastje.aktivna) ---- */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.balea) {
    World.rastje.MERITVE.balea = { podnebje: 'ET', lat: 45.6107785, lon: 24.6144425, delez: { drevesa: 0.047, trava: 0.889, pozidano: 0.026 },
      barva: { drevesa: 0x353e37, trava: 0x4f5b4d, pozidano: 0x737169 }, drevesa: ['smreka', 'rusje', 'brin'] };
  }
  let PLT = null;   // the measured hue's multiplier for what grows on the ground (World.rastje.tla); null: the game's own colours, to the number

  let L = PL_LOOK.furka;   // (the look of the build under way)

  // ?presek=a|b (realizem, presek ceste; preview only, off by default): the centre line follows OpenStreetMap where the look carries
  // L.osmBrezSred = { a: [[f0, f1], ...], b: [...] } (fractions of the way from the start to the finish line): no centre line on those parts
  let PRESEK = null; try { PRESEK = new URLSearchParams(location.search).get('presek'); } catch (_) { PRESEK = null; }
  // the old snow in summer (docs/realizem.md, »Stanje«, »Stari sneg poleti«; the choice »Sneg 2« of 6. 12.): on the passes with a snow line of their look
  // (snowLine under 9000: Furka, Bâlea, Izoard, Gudauri, Medeu) 2, the land cover's snow (lc 6: Sentinel-2's clear summer scene of
  // tools/proga, its NDSI, the real places of the snow left that day) in the ground's colour and as flat patches over its cells where the
  // terrain's tiles reach (Furka: 7 cells at ~290-550 m from the road), and none of the snow line's own patches, which no source puts there
  // (Bâlea: ~2,070-2,200 m on the north faces, where the summer scene of 26. 7. 2025 has none). The looks without a snow line (9000) build
  // as before (0). The address's sneg= (read at each build) is for the pictures before and after: 0 the snow line's patches and the land
  // cover's colour as before, 1 those and the patches over the cells, 2 as above
  let SNEG = 0;
  const PLCOL = [0, 0, 0], PLBANK = [0.5, 0.47, 0.36];   // (PLBANK: the banks' earth, unless the look has its own: L.bank)
  let SAT = null;          // the satellite colours on the terrain grid (def.col), RGB, NaN outside the rows near the road
  function plPrep() {   // the satellite colours (def.col: RGB 5-6-5 in each row's span of the 32 m grid, as the terrain's residuals)
    const D = T.def.dem, Cd = T.def.col; SAT = null; if (!Cd) return;
    const b = atob(Cd.b64), a = new Float32Array(D.nx * D.nz * 3).fill(NaN); let q = 0;
    for (let j = 0; j < D.nz; j++) { const [s, n] = D.rows[j]; for (let i = s; i < s + n; i++) { const v = b.charCodeAt(q) * 256 + b.charCodeAt(q + 1); q += 2; const k = (j * D.nx + i) * 3;
      a[k] = (v >> 11) / 31; a[k + 1] = ((v >> 5) & 63) / 63; a[k + 2] = (v & 31) / 31; } }
    SAT = a;
  }
  const SC = [0, 0, 0];
  function plSat(x, z) {   // the satellite colour at (x, z), bilinear (null outside)
    if (!SAT) return null; const D = T.def.dem, gx = (x - D.x0) / D.cell, gz = (z - D.z0) / D.cell, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    if (i < 0 || j < 0 || i >= D.nx - 1 || j >= D.nz - 1) return null;
    let w = 0; SC[0] = SC[1] = SC[2] = 0;
    for (const [a, b, f] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const k = ((j + b) * D.nx + i + a) * 3; if (SAT[k] !== SAT[k] || f <= 0) continue; SC[0] += SAT[k] * f; SC[1] += SAT[k + 1] * f; SC[2] += SAT[k + 2] * f; w += f; }
    if (w < 0.3) return null; SC[0] /= w; SC[1] /= w; SC[2] /= w; return SC;
  }
  function plSnow(x, z, A, ny, sz, sx) {   // how much of the old snow lies at (x, z): above the look's snow line on the shady north- and east-facing slopes (higher on
    // the sunny ones), in patches and in the hollows, off the steepest faces; and the snowfields of the land cover (lc 6)
    const P = API.VR, face = clamp(-sz * 2.2 - (sx || 0) * 0.8, -1, 1), line = L.snowLine + 160 - 200 * face + (P.c4(x, z) - 0.5) * 160;
    const k = SNEG === 2 ? 0 : sstep(line, line + 60, A) * sstep(0.45, 0.72, ny) * sstep(0.62, 0.78, P.c5(x, z) + 0.2 * sstep(line, line + 300, A));
    return Math.max(k, vrLCf(x, z, 6) * sstep(0.32, 0.6, ny));
  }
  const PLVERGE = [0.56, 0.55, 0.5, 0.45];
  function plCol(x, z, h, ny, sz, dd, sx) {   // ground colour (times the grey grit map): the pasture (fresh, lush and dry patches), the satellite's colour over it,
    // the dwarf pine's dark mats, the scree, the rock (every steep face too) in bands with lichen, the snow, a gravel verge by the road
    const P = API.VR, A = h + P.D.base, m = P.c1(x, z), q = P.c2(x, z), f = P.n4(x, z);
    const sh = vrLCf(x, z, 2) + vrLCf(x, z, 1), rk = vrLCf(x, z, 4), sc = vrLCf(x, z, 7), vi = vrLCf(x, z, 3);
    const dry = sstep(0.55, 0.82, m) * 0.7, lush = sstep(0.6, 0.85, q) * (1 - dry);
    let R = lerp(lerp(L.grass[0], L.grassDry[0], dry), L.grassLush[0], lush), G = lerp(lerp(L.grass[1], L.grassDry[1], dry), L.grassLush[1], lush), B = lerp(lerp(L.grass[2], L.grassDry[2], dry), L.grassLush[2], lush);
    const s = plSat(x, z); if (s) { const k = L.sat * (L.satNear == null ? 1 : lerp(L.satNear, 1, sstep(0, 8, dd))), m0 = (s[0] + s[1] + s[2]) / 3, q = L.satL && m0 > L.satL ? L.satL / m0 : 1, m3 = m0 * q, sv = L.satV || 1.3; R = lerp(R, m3 + (s[0] * q - m3) * sv, k); G = lerp(G, m3 + (s[1] * q - m3) * sv, k); B = lerp(B, m3 + (s[2] * q - m3) * sv, k); }   // (L.satL: a cap on the satellite's brightness, its pale pixels roofs and concrete)
    R += (f - 0.5) * 0.08; G += (f - 0.5) * 0.08; B += (f - 0.5) * 0.06;
    R = lerp(R, L.shrub[0], sh * 0.75); G = lerp(G, L.shrub[1], sh * 0.75); B = lerp(B, L.shrub[2], sh * 0.75);
    if (PLT) { R *= PLT[0]; G *= PLT[1]; B *= PLT[2]; }   // (Realizem G: the pasture and the dwarf pine's mats; not the huts' ground, the scree, the rock or the snow)
    R = lerp(R, 0.55, vi * 0.5); G = lerp(G, 0.52, vi * 0.5); B = lerp(B, 0.46, vi * 0.5);
    if (sc > 0) { const k = sc * (0.7 + 0.3 * P.n3(x, z)); R = lerp(R, L.scree[0], k); G = lerp(G, L.scree[1], k); B = lerp(B, L.scree[2], k); }
    // the rock: the faces of the land cover and the steepest ground away from the road; the steep banks between the hairpins' legs and by the road stay
    // grass over earth (in streaks down the fall line)
    const nearR = sstep(30, 12, dd), st = Math.max(sstep(0.66, 0.48, ny) * (1 - 0.8 * nearR), rk * (0.6 + 0.4 * sstep(0.35, 0.65, P.n3(x, z))));
    const bank = sstep(0.86, 0.62, ny) * (1 - st); if (bank > 0) { const e = bank * (0.35 + 0.35 * P.n2(x * 1.3, z * 1.3)), bc = L.bank || PLBANK; R = lerp(R, bc[0], e); G = lerp(G, bc[1], e); B = lerp(B, bc[2], e); }
    if (st > 0) { const w = sstep(0.45, 0.75, P.c3(x, z)), li = sstep(0.55, 0.8, P.n2(x * 1.7, z * 1.7)) * 0.5, band = 0.88 + 0.12 * Math.sin(A / 4.5 + P.c2(x * 0.4, z * 0.4) * 6);
      const r0 = lerp(L.rock[0], L.rockWarm[0], w) * band, g0 = lerp(L.rock[1], L.rockWarm[1], w) * band, b0 = lerp(L.rock[2], L.rockWarm[2], w) * band;
      R = lerp(R, lerp(r0, L.lichen[0], li), st); G = lerp(G, lerp(g0, L.lichen[1], li), st); B = lerp(B, lerp(b0, L.lichen[2], li), st); }
    const sn = plSnow(x, z, A, ny, sz, sx); R = lerp(R, L.snowC[0], sn); G = lerp(G, L.snowC[1], sn); B = lerp(B, L.snowC[2], sn);
    if (dd < 2) { const vg = L.verge || PLVERGE, t = sstep(2, 0.3, dd) * vg[3] * (1 - sn); R = lerp(R, vg[0], t); G = lerp(G, vg[1], t); B = lerp(B, vg[2], t); }   // (L.verge: a pass's own verge [r, g, b, share]; L.satNear: the satellite's share at the road, its 10 m pixels half asphalt)
    PLCOL[0] = R; PLCOL[1] = G; PLCOL[2] = B; if (L.gcol) L.gcol(x, z, A, PLCOL, dd); return PLCOL;   // (L.gcol: a pass's own ground over it, e.g. a beach's sand)
  }
  API.plGCol = plGCol;   // (the ground's colours at a place: the soft edge of Trebević's scree)
  function plGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (bilinear over the grid vertices, each coloured as in plTileGeo)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = caGH(ii, jj);
      const nx = -(caGH(ii + 1, jj) - caGH(ii - 1, jj)) / (2 * VRC), nz = -(caGH(ii, jj + 1) - caGH(ii, jj - 1)) / (2 * VRC), l = Math.hypot(nx, 1, nz), c = plCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / l, nz / l, G.dd[jj * G.nx + ii], nx / l);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function plTileOn(ti, tj) {   // 0: none, 1: full tile (5 m cells), 2: coarse outer ring (10 m cells, in the haze)
    const G = API.VR.G, Lt = VRC * VRT, x = G.x0 + (ti + 0.5) * Lt, z = G.z0 + (tj + 0.5) * Lt, d = vrDist(x, z);
    return d < 300 ? 1 : d < 440 ? 2 : 0;
  }
  function plTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by plCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = caGH(i, j);
      let nx = -(caGH(i + st, j) - caGH(i - st, j)) / (2 * VRC * st), nz = -(caGH(i, j + st) - caGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = plCol(x, z, h, ny, nz, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)], nx); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny);
    }
    if (st === 1) {   // (no cracks against a coarse neighbour: as vrTileGeo)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? plTileOn(a, b) : 0);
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
  function plSettTex() {   // a stretch of sett paving on a 2 m tile (256 px, seamless): rows of small granite setts (~0.12 x 0.15 m) across the road, each row offset by half a stone,
    // each stone its own grey with a worn, lighter crown and dark sandy joints (L.setts: the OSM surface=sett ways; the colour is not in the sources)
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(9161), rows = 16, per = 13, rh = S / rows;
    x.fillStyle = '#4a463f'; x.fillRect(0, 0, S, S);
    for (let k = 0; k < rows; k++) { const off = (k & 1) * 0.5, ww = S / per;
      for (let q = -1; q < per + 1; q++) { const L0 = 104 + r() * 46, wm = (r() - 0.5) * 10, g = 1.2 + r() * 1.1, jx = (r() - 0.5) * 2, x0 = (q + off) * ww + g + jx, y0 = k * rh + g;
        for (const ox of [0, -S, S]) { const xx = x0 + ox; if (xx > S || xx + ww < 0) continue;
          x.fillStyle = `rgb(${Math.round(L0 + wm)},${Math.round(L0 + wm * 0.5)},${Math.round(L0 - 2)})`; x.fillRect(xx, y0, ww - 2 * g, rh - 2 * g);
          x.fillStyle = 'rgba(255,255,255,0.1)'; x.fillRect(xx + 2, y0 + 2, ww - 2 * g - 4, (rh - 2 * g) * 0.45);   // (the worn crown)
          x.fillStyle = 'rgba(0,0,0,0.16)'; x.fillRect(xx, y0 + (rh - 2 * g) * 0.78, ww - 2 * g, (rh - 2 * g) * 0.22); } } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  let plWT = null;
  function plWallTex() {   // the retaining walls' masonry on a 3.5 m tile (256 px, seamless): courses of rough schist blocks of the valley's greys and
    // brown-greys, each stone its own tone with a lit top edge and a shadowed foot, dark mortar joints, lichen and damp streaks
    if (plWT) return plWT;
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(7307);
    x.fillStyle = '#3c3a35'; x.fillRect(0, 0, S, S);
    const hs = []; let tot = 0; for (let k = 0; k < 9; k++) { const h = 0.6 + r() * 0.9; hs.push(h); tot += h; }
    let y = 0;
    for (let k = 0; k < hs.length; k++) {
      const hh = hs[k] / tot * S, nB = 4 + Math.floor(r() * 3), ws = []; let tw = 0; for (let q = 0; q < nB; q++) { const w = 0.5 + r(); ws.push(w); tw += w; }
      let xx = r() * S;
      for (let q = 0; q < nB; q++) {
        const ww = ws[q] / tw * S, L0 = 112 + r() * 70, wm = (r() - 0.4) * 14, g = 2 + r() * 2.5, col = (l) => `rgb(${Math.round(l + wm)},${Math.round(l + wm * 0.4)},${Math.round(l - wm * 0.3)})`;
        const w0 = ww - 2 * g, h0 = hh - 2 * g, jt = [r() * 3, r() * 2, r() * 3, r() * 2, r() * 2, r() * 3, r() * 2, r() * 2], dt = [];   // (every stone's random values once: the copy past the edge the same)
        for (let d = 0; d < 10; d++) dt.push([r() < 0.5 ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.08)', r() * w0, r() * h0, 1 + r() * 4, 1 + r() * 2]);
        const lc = r() < 0.25 ? [r() * w0 * 0.5, r() * h0 * 0.4] : null;
        if (w0 >= 2 && h0 >= 2) for (const ox of [0, -S]) {
          const x0 = xx + ox + g, y0 = y + g;
          x.fillStyle = col(L0); x.beginPath(); x.moveTo(x0 + jt[0], y0 + jt[1]); x.lineTo(x0 + w0 - jt[2], y0 + jt[3]); x.lineTo(x0 + w0 - jt[4], y0 + h0 - jt[5]); x.lineTo(x0 + jt[6], y0 + h0 - jt[7]); x.closePath(); x.fill();
          x.fillStyle = 'rgba(255,255,255,0.13)'; x.fillRect(x0 + 2, y0 + 1, w0 - 4, Math.max(1.5, h0 * 0.12));   // (the lit top)
          x.fillStyle = 'rgba(0,0,0,0.2)'; x.fillRect(x0 + 1, y0 + h0 * 0.8, w0 - 2, h0 * 0.2);   // (the shadowed foot)
          for (const [c, a, b, e, f] of dt) { x.fillStyle = c; x.fillRect(x0 + a, y0 + b, e, f); }
          if (lc) { x.fillStyle = 'rgba(150,160,96,0.28)'; x.fillRect(x0 + lc[0], y0 + lc[1], w0 * 0.3, h0 * 0.35); }   // (lichen)
        }
        xx = (xx + ww) % S;
      }
      y += hh;
    }
    for (let d = 0; d < 7; d++) { const sx = r() * S, sw = 4 + r() * 10; x.fillStyle = 'rgba(20,18,14,0.12)'; x.fillRect(sx, 0, sw, S); x.fillRect(sx - S, 0, sw, S); }   // (damp streaks down the face)
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return (plWT = t);
  }
  // the glaciers on the horizon (def.farDem.ice: WorldCover's snow and ice as runs over the far mesh's nodes, tools/proga; Furka's Rhône Glacier
  // in the north): the nodes are the far mesh's first vertices, in the grid's order (irFar), so they are coloured over here once it is made:
  // white under the firn high up, grey with the rock flour down the tongue, a cold blue on the steep icefall; a lake's nodes left as they are
  function plFarIce(F) {
    const D = T.def.farDem, nx = D.nx, nz = D.nz, n = nx * nz, C = F.mesh.geometry.attributes.color, base = API.VR.D.base, m = [new Uint8Array(n), new Uint8Array(n)];
    [D.lake || [], D.ice].forEach((runs, r) => { for (let k = 0, p = 0, v = 0; k < runs.length; k++) { if (v) m[r].fill(1, p, p + runs[k]); p += runs[k]; v ^= 1; } });
    const y = (i, j) => F.P0[3 * (Math.min(nz - 1, Math.max(0, j)) * nx + Math.min(nx - 1, Math.max(0, i))) + 1];
    for (let k = 0; k < n; k++) { if (!m[1][k] || m[0][k]) continue;
      const i = k % nx, j = (k - i) / nx, A = F.P0[3 * k + 1] + base, q = rpHash(i, j) - 0.5, sl = Math.hypot(y(i + 1, j) - y(i - 1, j), y(i, j + 1) - y(i, j - 1)) / (2 * D.cell);
      const hi = sstep(2300, 2800, A), bl = sstep(0.3, 0.6, sl) * 0.6;
      C.setXYZ(k, lerp(lerp(0.64, 0.92, hi) + q * 0.04, 0.66, bl), lerp(lerp(0.67, 0.95, hi) + q * 0.04, 0.8, bl), lerp(lerp(0.7, 0.98, hi) + q * 0.03, 0.9, bl)); }
    C.needsUpdate = true;
  }
  const plATex = {};   // (the board atlases of each look, made once and reused by every build of the road)
  function plAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): START, FINISH, CP1-CP4 with the altitude, the pass's board, the race's banner
    const key = L.seed + '|' + cps.join('|') + '|' + finA; if (plATex.a && plATex.ak === key) return plATex.a;
    if (plATex.a) plATex.a.dispose(); plATex.ak = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('START', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(292, 142, 440, 100); txt('FINISH', 512, 196, 92, '#111', 420);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#23466e'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd23a', 520); });
    x.fillStyle = '#4a3a2a'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#f1e6cc'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt(L.board, 512, 812, 60, '#f3ead6', 900); txt(finA, 512, 862, 46, '#f3ead6', 900);
    x.fillStyle = '#f2f2ee'; x.fillRect(0, 896, 1024, 64); x.fillStyle = '#23466e'; x.fillRect(0, 960, 1024, 64);
    txt(L.banner[0], 512, 930, 54, '#16181c', 960); txt(L.banner[1], 512, 994, 44, '#fff', 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (plATex.a = t);
  }
  function plAtlas2() {   // the small signs (8 x 8 cells of 128): 0-1 the bend warning (a red-bordered triangle with the bent arrow, right and left), 2-3 the
    // chevrons (the look's colours, right and left), 4 the speed limit (40), 5 the end of the limit; 8-31 the hairpins' numbers (1-24) on a small white plate
    if (plATex.b && plATex.bk === L.seed) return plATex.b;
    if (plATex.b) plATex.b.dispose(); plATex.bk = L.seed;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 110); };
    for (const [k, dir] of [[0, 1], [1, -1]]) {   // the triangle: white, a red border, the black arrow bending the road's way
      const x0 = k * 128; x.fillStyle = '#c8201a'; x.beginPath(); x.moveTo(x0 + 64, 6); x.lineTo(x0 + 124, 116); x.lineTo(x0 + 4, 116); x.fill();
      x.fillStyle = '#f6f6f2'; x.beginPath(); x.moveTo(x0 + 64, 30); x.lineTo(x0 + 106, 104); x.lineTo(x0 + 22, 104); x.fill();
      x.strokeStyle = '#16181c'; x.lineWidth = 8; x.beginPath(); x.moveTo(x0 + 64 - 8 * dir, 98); x.lineTo(x0 + 64 - 8 * dir, 70); x.quadraticCurveTo(x0 + 64 - 8 * dir, 54, x0 + 64 + 10 * dir, 54); x.stroke();
      x.fillStyle = '#16181c'; x.beginPath(); x.moveTo(x0 + 64 + 8 * dir, 44); x.lineTo(x0 + 64 + 24 * dir, 54); x.lineTo(x0 + 64 + 8 * dir, 64); x.fill(); }
    for (const [k, dir] of [[2, 1], [3, -1]]) {   // the chevrons
      const x0 = k * 128; x.fillStyle = L.chev[0]; x.fillRect(x0, 0, 128, 128); x.fillStyle = L.chev[1];
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, 22); x.lineTo(cx + 18 * dir, 64); x.lineTo(cx - 14 * dir, 106); x.lineTo(cx - 34 * dir, 106); x.lineTo(cx - 2 * dir, 64); x.lineTo(cx - 34 * dir, 22); x.closePath(); x.fill(); } }
    { const x0 = 512; x.fillStyle = '#c8201a'; x.beginPath(); x.arc(x0 + 64, 64, 60, 0, TAU); x.fill(); x.fillStyle = '#f6f6f2'; x.beginPath(); x.arc(x0 + 64, 64, 46, 0, TAU); x.fill(); txt('40', x0 + 64, 68, 56, '#16181c', 80); }
    { const x0 = 640; x.fillStyle = '#f6f6f2'; x.beginPath(); x.arc(x0 + 64, 64, 60, 0, TAU); x.fill(); x.strokeStyle = '#16181c'; x.lineWidth = 3; x.stroke(); txt('40', x0 + 64, 68, 54, '#8a8a8a', 80);
      x.strokeStyle = '#16181c'; x.lineWidth = 7; x.beginPath(); x.moveTo(x0 + 24, 104); x.lineTo(x0 + 104, 24); x.stroke(); }
    for (let k = 0; k < 24; k++) { const x0 = (k % 8) * 128, y0 = 128 * (1 + (k >> 3)); x.fillStyle = '#16181c'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#f6f6f2'; x.fillRect(x0 + 6, y0 + 6, 116, 116); txt(String(k + 1), x0 + 64, y0 + 68, 84, '#16181c', 110); }
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (plATex.b = t);
  }
  function plTreeGeo(kind) {   // unit trees (height 1; the instances scale and tint them): 0 Norway spruce (a narrow dark spire), 1 dwarf pine (a low mat of
    // crooked branches with dark tufts), 2 juniper (a smaller, flatter, grey-green mat), 3 European larch (an airy cone of soft light-green tiers,
    // drooping, the trunk showing under them), 4 Swiss stone pine (a dense dark blue-green crown, rounded, in clumps on a short trunk); the
    // Mediterranean's (forest 'med'): 5 Aleppo pine (a tall bare grey trunk under an open, flat-topped crown of light green clumps), 6 a bush of
    // the macchia (mastic, wild olive, holm oak scrub: dark rounded clumps), 7 a tussock of càrritx (a fountain of stiff leaves, straw at the
    // tips), 8 holm oak (a dense rounded crown of the darkest green on a short trunk)
    const g = new GB(), R = rng(4140 + kind), rs = API.ROCK_SMOOTH;
    const NOG = { triO() {}, triON() {} };   // (kind 9: lumps drawn into nothing, their randoms still drawn, so the others stay as they were)
    if (kind === 0 && L.trop) {   // (L.trop: a broadleaf of the tropical forest instead: a slim pale trunk under a wide, lumpy, bright crown)
      cyl(g, 0, 0, 0, 0.035, 0.5, 5, [0.42, 0.38, 0.32]);
      API.ROCK_SMOOTH = true; const col = [0.13, 0.27, 0.1];
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R() * 0.6, d = k ? 0.2 + R() * 0.08 : 0; ico(g, Math.cos(a) * d, 0.62 + (k ? R() * 0.14 : 0.12), Math.sin(a) * d, 0.24, 0.62, vary(col, R, 0.22), R, 0.3); }
    } else if (kind === 5) {
      const col = [0.25, 0.35, 0.17], bark = [0.42, 0.37, 0.33];
      cyl(g, 0, 0, 0, 0.028, 0.7, 5, bark, null, 0.018);
      API.ROCK_SMOOTH = true;
      for (const [x, y, z, r, sy] of [[0, 0.8, 0, 0.3, 0.4], [0.21, 0.74, 0.1, 0.21, 0.45], [-0.19, 0.76, -0.08, 0.22, 0.42], [0.05, 0.9, -0.13, 0.17, 0.45], [-0.07, 0.87, 0.18, 0.16, 0.45]]) ico(g, x, y, z, r, sy, vary(col, R, 0.12), R, 0.35);
    } else if (kind === 8) {
      const col = [0.13, 0.2, 0.11], bark = [0.32, 0.28, 0.24];
      cyl(g, 0, 0, 0, 0.05, 0.34, 5, bark, null, 0.04);
      API.ROCK_SMOOTH = true;
      for (const [x, y, z, r, sy] of [[0, 0.56, 0, 0.36, 0.75], [0.2, 0.5, 0.12, 0.24, 0.8], [-0.18, 0.52, -0.1, 0.25, 0.8], [0.04, 0.78, 0, 0.22, 0.8]]) ico(g, x, y, z, r, sy, vary(col, R, 0.1), R, 0.3);
    } else if (kind === 7) {
      starCone(g, 0, 0, 0, 0.5, 0.95, 7, [0.38, 0.42, 0.22], [0.74, 0.68, 0.45], 0, 0.1);
      starCone(g, 0.04, 0, -0.03, 0.34, 0.75, 5, [0.42, 0.45, 0.24], [0.8, 0.74, 0.5], 0.6, 0.08);
    } else if (kind === 3) {
      const col = [0.3, 0.42, 0.18], tip = [0.46, 0.58, 0.27], bark = [0.34, 0.24, 0.17];
      cyl(g, 0, 0, 0, 0.032, 0.42, 5, bark, null, 0.02);
      [[0.16, 0.27, 0.2, 0.07], [0.31, 0.24, 0.19, 0.065], [0.45, 0.2, 0.18, 0.055], [0.58, 0.155, 0.17, 0.045], [0.7, 0.11, 0.16, 0.035]].forEach(([y, r, h, dr], k) => {
        const kk = k % 2 ? 1.12 : 0.94; starCone(g, 0, y, 0, r, h, 5, [col[0] * kk, col[1] * kk, col[2] * kk], tip, k * 1.1, dr); });
      cone(g, 0, 0.82, 0, 0.05, 0.18, 4, col, tip, 0.3);
    } else if (kind === 4) {
      const col = [0.11, 0.2, 0.13], bark = [0.3, 0.23, 0.18];
      cyl(g, 0, 0, 0, 0.05, 0.3, 5, bark, null, 0.035);
      API.ROCK_SMOOTH = true;
      for (const [x, y, z, r, sy] of [[0, 0.38, 0, 0.32, 0.85], [0.07, 0.62, 0.04, 0.24, 0.9], [-0.04, 0.82, -0.03, 0.15, 0.9]]) ico(g, x, y, z, r, sy, vary(col, R, 0.12), R, 0.3);
    } else if (kind === 0) {
      const col = [0.08, 0.15, 0.1], tip = [0.14, 0.25, 0.17];
      [[0.0, 0.24, 0.3, 0.05], [0.18, 0.2, 0.27, 0.045], [0.36, 0.17, 0.24, 0.04], [0.52, 0.13, 0.22, 0.035], [0.67, 0.09, 0.2, 0.03]].forEach(([y, r, h, dr], k) => {
        const kk = k % 2 ? 1.1 : 1; starCone(g, 0, y, 0, r, h, 6, [col[0] * kk, col[1] * kk, col[2] * kk], tip, k * 0.7, dr); });
      cone(g, 0, 0.84, 0, 0.04, 0.16, 4, col, tip, 0.4);
    } else {
      API.ROCK_SMOOTH = true; const col = kind === 1 ? [0.1, 0.2, 0.11] : kind === 6 ? [0.16, 0.23, 0.12] : [0.2, 0.28, 0.2], n = kind === 1 ? 6 : kind === 6 ? 5 : 4;
      for (let k = 0; k < n; k++) { const a = k / n * TAU + R() * 0.5, d = k ? 0.32 : 0; ico(kind === 9 && (!k || k === 2) ? NOG : g, Math.cos(a) * d, 0.4 - d * 0.45, Math.sin(a) * d, 0.32, 0.7, vary(col, R, 0.18), R, 0.35); }
    }
    if (kind === 9) {   // a light clump of scrub (two lumps: the banks between Kotor's legs, many of them, L.bkCap), with two of the generic four above (not their
      // middle one, inside this bigger one and never seen, nor the one opposite this second one: the phone's load, the busiest place's most-drawn mesh, 72 -> 48 vertices)
      API.ROCK_SMOOTH = true; const col = [0.17, 0.24, 0.12];
      ico(g, 0, 0.42, 0, 0.38, 0.72, vary(col, R, 0.12), R, 0.3); ico(g, 0.32, 0.34, 0.14, 0.27, 0.75, vary(col, R, 0.16), R, 0.35);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function plSheepGeo() {   // a sheep (cream fleece, dark face and legs): x forward, ~1.2 m long
    const g = new GB(), R = rng(4151), fl = [0.88, 0.85, 0.76], dk = [0.16, 0.13, 0.12], rs = API.ROCK_SMOOTH;
    API.ROCK_SMOOTH = true; ico(g, 0, 0.72, 0, 0.44, 0.8, fl, R, 0.15); ico(g, -0.26, 0.7, 0, 0.38, 0.85, fl, R, 0.15); API.ROCK_SMOOTH = rs;
    box(g, 0.56, 0.86, 0, 0.32, 0.22, 0.2, 0, dk);
    for (const [u, v] of [[0.3, -0.13], [0.3, 0.13], [-0.4, -0.13], [-0.4, 0.13]]) box(g, u, 0, v, 0.08, 0.5, 0.08, 0, dk);
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function plFarCol(A, sl, q) {   // the land beyond the corridor (irFar): the pasture green low down, grey-brown rock higher up and on the steep faces, the dwarf pine darker
    // on the lower slopes, snow in the high gullies (the look's bands: far.tree the forest's upper edge [top, full], far.dwb the dwarf pine's
    // [from, full, to, full], far.rk the rock's [from, full]; far.fc the forest's colour)
    const F = L.far, B = F.dwb || [1500, 1700, 2100, 1850], Rk = F.rk || [2050, 2350], Tl = F.tree || [1650, 1450], fc = F.fc || [0.12, 0.2, 0.12];
    const dw = sstep(B[0], B[1], A) * sstep(B[2], B[3], A) * 0.6, rk = Math.min(1, sstep(Rk[0], Rk[1], A) * 0.8 + sstep(0.55, 0.95, sl) * 0.8);
    let c = [F.lo[0] + q * 0.04, F.lo[1] + q * 0.05, F.lo[2] + q * 0.03];
    const fo = sstep(Tl[0], Tl[1], A); c = [lerp(c[0], fc[0], fo), lerp(c[1], fc[1], fo), lerp(c[2], fc[2], fo)];   // the forest below the treeline
    c = [lerp(c[0], F.dw[0], dw), lerp(c[1], F.dw[1], dw), lerp(c[2], F.dw[2], dw)];
    c = [lerp(c[0], F.hi[0], rk), lerp(c[1], F.hi[1], rk), lerp(c[2], F.hi[2], rk)];
    const sn = sstep(F.snow, F.snow + 150, A) * sstep(0.9, 0.5, sl) * (0.5 + q); return [lerp(c[0], 0.95, sn), lerp(c[1], 0.96, sn), lerp(c[2], 0.98, sn)];
  }

  // The storeys under a house's floor on its downhill side (the user's decision of 4. 12., option 1 of the question hise-840-pobocje: where a
  // house stands on a slope it has lower storeys with windows on its lower side, as houses on a hillside do, not a tall blank wall or a
  // foundation). Under the floor F0 a storey every o.SH metres down, as far as the lowest ground under the footprint (lo) leaves room; on each
  // of the four sides a window (o.us(len, long): where along a side of that length) wherever its sill is 0.3 m clear of the ground under both
  // its ends, so none on the uphill side and on the side walls only as far down as the slope lets. o.band (the hotels' window bands): one
  // band a storey and side, over the longest run of the wall clear of the ground. One face each, 0.03 m off the wall (not a box: 6 indices,
  // not 36; they stand only where a tall wall was). b: the footprint (x, z, L, W, ang). No draw from any random stream.
  function plLower(g, b, F0, lo, o) {
    const c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v]; let n = 0;
    const face = (long, off, a0, a1, wy) => { const A = long ? at(a0, off) : at(off, a0), B = long ? at(a1, off) : at(off, a1);
      g.quadO([A[0], wy, A[1]], [B[0], wy, B[1]], [B[0], wy + o.h, B[1]], [A[0], wy + o.h, A[1]], o.col, [b.x, wy + o.h / 2, b.z]); n++; };
    const clear = (long, off, a, wy) => { const [x, z] = long ? at(a, off) : at(off, a); return wy >= caGround(x, z) + 0.3; };
    for (let k = 1; k <= 8; k++) { const wy = F0 - k * o.SH + o.sill; if (wy < lo + 0.3) break;
      for (const long of [1, 0]) { const len = long ? b.L : b.W; if (!long && o.ends && !o.ends(b)) continue;
        for (const sd of [-1, 1]) { const off = sd * ((long ? b.W : b.L) / 2 + 0.03);
          if (o.band != null) { const h = len / 2 - o.band(long), st = 0.5; let r0 = null, best = null;   // (the longest clear run, in half-metre steps)
            for (let a = -h; a <= h + st; a += st) { const ok = a <= h + 1e-6 && clear(long, off, a, wy); if (ok && r0 == null) r0 = a;
              if (!ok && r0 != null) { if (!best || a - st - r0 > best[1] - best[0]) best = [r0, a - st]; r0 = null; } }
            if (best && best[1] - best[0] >= 2) face(long, off, best[0], best[1], wy);
          } else for (const a of o.us(len, long)) if (clear(long, off, a - o.w / 2, wy) && clear(long, off, a + o.w / 2, wy)) face(long, off, a - o.w / 2, a + o.w / 2, wy);
        } } }
    return n;
  }

  function buildPrelaz(scene, tex, opts, look) {

    L = look; SNEG = L.snowLine < 9000 ? 2 : 0; try { const v = new URLSearchParams(location.search).get('sneg'); if (v === '0' || v === '1' || v === '2') SNEG = +v; } catch (_) { }
    {   // the country's chevron board, warning sign and barrier (where the look gives none): js/data/drzave.js, the one source, each with its .vir
      const n = (T.def && T.def.name) || '', k = n.lastIndexOf(','), D = (typeof DRZAVE !== 'undefined' && k >= 0 && DRZAVE[n.slice(k + 1).trim()]) || {};
      if (L.chev === undefined) L.chev = D.smerna;
      if (L.warn === undefined) L.warn = D.opozorilo;
      if (L.rail === undefined) L.rail = D.ograja === 'kamen' ? 'stone' : D.ograja === 'jeklena' ? 'steel' : undefined;
    }
    const FROZEN = !!(T.def.test || T.def.pending);   // (the frozen tracks, CLAUDE.md »Proge«: Hải Vân and Sogeri (test), Irishtown (pending) keep their houses and timing hut as they were; a track that leaves the freeze takes the others' houses, its references then anew)
    const R = rng(L.seed), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: caGround, camFloor: caGround, props: [], farClip: true, ownTex: [], dust: [0.7, 0.68, 0.62], wearPinch: L.wearPinch };
    vrPrep(); plPrep(); if (L.blend) API.VR.blend = L.blend;   // (L.blend: how far past the barrier the road's height has passed into the real terrain, 42 m by itself; js/world-caracoles.js, caH)
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS, base = P.D.base;
    const holds = L.hills || def.hillAt ? [] : null, hold = (x, z, r) => { if (holds) holds.push([x, z, r]); };   // (L.hills: what stands near the road past its barrier line, [x, z, radius]: the soft limits there stop short of it, tools/sacalobra-hribi.mjs)
    P.c1 = valueNoise2(L.seed + 11, 140); P.c2 = valueNoise2(L.seed + 12, 60); P.c3 = valueNoise2(L.seed + 13, 190); P.c4 = valueNoise2(L.seed + 14, 110); P.c5 = valueNoise2(L.seed + 15, 24);
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the buildings (def.bld [x, z, length, width, angle, height, kind 0 a hut / 1 a stall or shed / 2 a big house]), clear of the road
    const inSea = (x, z) => P.sea !== null && caGround(x, z) < P.sea + 0.4;   // (the lagoon: nothing stands in the sea, def.sea)
    const blds = [];
    // (an eighth value 'obris': OpenStreetMap's outline of a site, tagged as a building, with its buildings mapped inside it: kept in the list, so
    // the houses after it keep their colours and the plants their places, but not drawn)
    for (let [x, z, Lb, Wb, ang, hb, kind, what] of def.bld || []) { if (Lb < 2 || Wb < 2) continue; const c = Math.cos(ang), s = Math.sin(ang); let ok = true, hit = null;
      if (L.hotels) { Lb = Math.min(Lb, 34); Wb = Math.min(Wb, 20); }   // (L.hotels: the footprint as it is drawn)
      for (let k = 0; k < (L.hotels ? 5 : 1); k++) {   // (L.hotels, Gudauri's: a house the game's wider road would cut is moved back from it, up to 10 m: the
        // village's hotels and guesthouses stand close along the real road)
        if (hit) { const i = hit.i, sd = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1; x += T.nx[i] * sd * 2.5; z += T.nz[i] * sd * 2.5; hit = null; }
        for (const [u, v] of [[0, 0], [-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2], [Lb / 2, Wb / 2], [-Lb / 2, Wb / 2]]) { const n = vrNear(x + c * u - s * v, z + s * u + c * v); if (n.i >= 0 && n.dd < 1.2) { ok = false; hit = hit || n; } }
        if (!hit) { ok = true; break; } }
      if (ok && vrDist(x, z) < 430 && !inSea(x, z)) blds.push({ x, z, L: Math.min(Lb, 34), W: Math.min(Wb, 20), L0: Lb, W0: Wb, ang, h: hb, kind, site: what === 'obris' }); }
    // the car parks by the road (def.pulls [x, z, radius, distance]): a level plot at the road's height
    const pulls = [];
    for (let [x, z, r] of def.pulls || []) { const n = vrNear(x, z); if (n.i < 0) continue; let i = n.i; const s = i * T.ds; if (s < 30 || s > T.len - 20) continue;
      if (L.view) {   // (L.view, Kotor's viewpoints at the hairpins' tips: the plot at the tip itself, on its outside, a terrace out over the slope towards
        // the view; inside the hairpin, where OpenStreetMap has the car park, the game's wider road leaves no room between the walls of its legs)
        const cv = (def.curves || []).find(c => Math.abs(sStart + c[0] - s) < 60); if (cv) i = T.idx(sStart + cv[0]);
        r = Math.min(r, 6.5); const a = Math.max(0, i - 4), b = Math.min(N - 1, i + 4), turn = Math.sign(T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b]) || 1, sd = -turn, o = (sd > 0 ? T.br[i] : T.bl[i]) + 3;
        x = T.px[i] + T.nx[i] * sd * o; z = T.pz[i] + T.nz[i] * sd * o; }
      const pad = { x, z, r: Math.max(5, Math.min(r, 22)), b: 12, h: T.hy[i] - 0.25, i, view: !!L.view }; P.pads.push(pad); pulls.push(pad); }
    // a house the barrier line cuts (the game's road and its verge are wider than the real ones) keeps its place by the road if a small change is
    // enough: moved up to 3 m straight away from the road and / or up to a quarter less deep on the road's side, the least change that clears the line
    // by 1.2 m and does not push it into a neighbour; the others are left out (out.hise.brez). They come last, so the other houses stay as they were; not on the frozen tracks
    // (L0, W0: the footprint once more, for the code that asks for a house's full size)
    if (!L.hotels && !def.test && !def.pending) {
      const kljuc = (b) => b.x + '/' + b.z + '/' + b.ang, so = new Set(blds.map(kljuc)), tesne = (def.bld || []).filter(([x, z, l, w, ang, h, kind, what]) => what !== 'obris' && l >= 2 && w >= 2 && !so.has(kljuc({ x, z, ang })) && vrDist(x, z) < 430 && !inSea(x, z))
        .map(([x, z, l, w, ang, h, kind]) => ({ x, z, L: Math.min(l, 34), W: Math.min(w, 20), ang, h, kind }));
      const POSK = []; for (const f of [1, 0.9, 0.8, 0.75]) for (let m = 0; m <= 3; m += 0.5) POSK.push([m + (1 - f) * 10, f, m]);
      POSK.sort((a, b) => a[0] - b[0]);
      const prosto = (b) => { const c = Math.cos(b.ang), s = Math.sin(b.ang);
        for (let u = -1; u <= 1; u++) for (let v = -1; v <= 1; v++) { const n = vrNear(b.x + c * u * b.L / 2 - s * v * b.W / 2, b.z + s * u * b.L / 2 + c * v * b.W / 2); if (n.i >= 0 && n.dd < 1.2) return false; } return true; };
      const vdor = (a, b) => {   // how deep two footprints overlap (0: apart)
        let m = 1e9; const dx = b.x - a.x, dz = b.z - a.z;
        for (const q of [a.ang, a.ang + Math.PI / 2, b.ang, b.ang + Math.PI / 2]) { const ux = Math.cos(q), uz = Math.sin(q), h = (o) => (Math.abs(ux * Math.cos(o.ang) + uz * Math.sin(o.ang)) * o.L + Math.abs(uz * Math.cos(o.ang) - ux * Math.sin(o.ang)) * o.W) / 2; m = Math.min(m, h(a) + h(b) - Math.abs(dx * ux + dz * uz)); }
        return Math.max(0, m); };
      out.hise = { premaknjene: 0, brez: [] };
      for (const b of tesne) {
        const n = vrNear(b.x, b.z), i = n.i, sd = n.lat >= 0 ? 1 : -1; let nov = null;
        if (i >= 0) { const nx = T.nx[i] * sd, nz = T.nz[i] * sd, poL = Math.abs(nx * Math.cos(b.ang) + nz * Math.sin(b.ang)) > 0.7071, sos = blds.filter((o) => Math.hypot(o.x - b.x, o.z - b.z) < 45);
          for (const [, f, m] of POSK) { const g = (poL ? b.L : b.W) * (1 - f), q = { ...b, x: b.x + nx * (m + g / 2), z: b.z + nz * (m + g / 2) }; if (poL) q.L = b.L * f; else q.W = b.W * f;
            if (Math.min(q.L, q.W) < 2 || !prosto(q) || inSea(q.x, q.z) || sos.some((o) => vdor(q, o) > vdor(b, o) + 0.3)) continue; nov = q; break; } }
        if (nov) { nov.L0 = nov.L; nov.W0 = nov.W; blds.push(nov); out.hise.premaknjene++; } else out.hise.brez.push([Math.round(b.x), Math.round(b.z), i < 0 ? -1 : Math.round(i * T.ds), sd]);
      }
    }
    const padBeside = (s, r) => { const i = T.idx(s), gd = (sd) => Math.abs(vrFar(T.px[i] + T.nx[i] * sd * r, T.pz[i] + T.nz[i] * sd * r) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + r + 1;
      return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 14, h: T.hy[i] - 0.25, sd, i }; };
    const padF = pulls.find(p => Math.abs(p.i * T.ds - sFin) < 160) || padBeside(sFin + 60, 12); if (!padF.sd) { const i = padF.i, sd = (padF.x - T.px[i]) * T.nx[i] + (padF.z - T.pz[i]) * T.nz[i] > 0 ? 1 : -1; padF.sd = sd; }
    if (P.pads.indexOf(padF) < 0) P.pads.push(padF);
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the rocks and trees between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (buildings, crowds, plots) for the plants and the rocks, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lq = eh.get(k); if (!Lq) eh.set(k, Lq = []); Lq.push(e); } return e; };
    const excluded = (x, z, own) => { const Lq = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lq) return false; for (let k = 0; k < Lq.length; k++) { const e = Lq[k], dx = x - e.x, dz = z - e.z; if (own === 1 ? e.sc : own === 2 ? !e.sc : own === 3 ? e.late : own === 4 && !e.late) continue; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // (own 1: without the side roads' circles, 2: only theirs, 3: without the late circles, 4: only they; e.late: a pass's own, added after its roadside's small material was set, Gudauri's: js/world-chase-bt6.js hid)
    const inLake = (x, z) => { if (inSea(x, z)) return true; for (const Lk of P.lakes) if (x > Lk.x0 - 2 && x < Lk.x1 + 2 && z > Lk.z0 - 2 && z < Lk.z1 + 2 && API.vrWater(x, z).e > -2) return true; return false; };
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5);
    stubExcl(exclPush);   // (nothing grows or stands on the side roads)
    if (def.hotel) { const [x, z, Lh, Wh, a] = def.hotel; for (let u = -Lh / 2; u <= Lh / 2 + 0.01; u += Lh / Math.ceil(Lh / 6)) exclPush(x + Math.cos(a) * u, z + Math.sin(a) * u, Wh / 2 + 3); }   // (the hotel, drawn with the buildings)
    for (const p of pulls) exclPush(p.x, p.z, p.r + 2);
    exclPush(padF.x, padF.z, padF.r + 4);
    if (L.pre) L.pre({ P, exclPush, blds });   // (a pass's own landmarks, before the terrain: their level plots in P.pads, their room; out of blds the houses they replace)
    out.marks = {};   // (where the landmarks stand: the tests look for them)

    /* ---- the retaining walls between the legs of the hairpins: the game's road is wider than the real one (11 m against ~7 m), so where two
       legs lie close the lower one's barrier comes within a few metres of the upper one's (or under its verge) and ~10-25 m of the climb fall
       in between: the terrain's 5 m grid could only draw that as a dark sheer face over jagged teeth. There, as on the real road where it is
       built into the hillside, a masonry wall stands under the upper verge's edge (bar + 0.42), battered 1 in 20, its foot on a level shelf at
       the lower leg's height; from the road alone, before the terrain, and the terrain kept down to the shelf from under the upper verge out
       to the lower leg's barrier (API.caBank in caH), so no tooth of the grid shows in front of it. bk[si][i]: { p: [[offset, height above the
       road] top, foot], o1: where the level shelf ends, hl: the lower leg's height, bank: the bank under a wall the look keeps low (L.bkCap, Kotor's:
       the real road's walls a few metres high, the slope between the legs steep rock and scrub), [[offset, height] top, toe] } or null ---- */
    const xPair = (i, j) => { for (const c of T.cross) if (Math.abs(i - c.up) * T.ds < 40 && Math.abs(j - c.lo) * T.ds < 40) return true; return false; };   // (where the road passes under itself: no bank, the bridge below)
    const tip = [new Array(N).fill(null), new Array(N).fill(null)];   // (L.kraki: the flat verge round a hairpin's pin, per sample how far it reaches past the coping)
    const bk0 = [[], []], kr0 = new Map();   // (L.kraki: the walls without it, and the terrain's grid points where they left another height: the rocks' random sequence below still runs by them)
    // L.bankS [s0, s1] (m after the start line; Šipka's last hairpins): there the ground between two close legs has no stepped edge the 5 m grid sticks out of:
    // the wall begins where the lower leg is 1.6 m down (not 4), elsewhere the earth bank of L.embank, no ditch; nothing changes outside it
    const bankS = (i) => !!L.bankS && i * T.ds >= sStart + L.bankS[0] && i * T.ds <= sStart + L.bankS[1], ebAt = (i) => L.embank || (bankS(i) ? 0.9 : 0);
    const bkMore = (L.bkMore || []).map(([a, b, k]) => [T.idx(sStart + a), T.idx(sStart + b), k]), bkS = (i) => { for (const m of bkMore) if (i >= m[0] && i <= m[1]) return m[2]; return 1.2; };   // (L.bkMore, Kanaba's:
    // [from, to (m of the race, along the upper leg), the least slope between the legs that still gets a wall]: there the wall goes on over a gentler slope too, not a wall for a part and a bank for the rest)
    const flatV = (i, side) => !!L.flatV && L.flatV.some(([a, b, sd]) => sd === side && i * T.ds >= sStart + a && i * T.ds <= sStart + b);   // (L.flatV: [[from, to, side], ...] in m after the start line: no ditch beside a car park, the verge at the road's level, Šipka's; the look only)
    const BKC = 24, BKH = new Map(), bk = [-1, 1].map((side, si) => { const a = new Array(N).fill(null);
      for (let i = 0; i < N; i++) {
        const bar = side > 0 ? T.br[i] : T.bl[i], o0 = bar + 0.42, y = T.hy[i], at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
        const other = (o) => { const [x, z] = at(o), n = vrNear(x, z); return n.i >= 0 && Math.abs(n.i - i) * T.ds > 40 && T.hy[n.i] < y - (bankS(i) ? 1.6 : 4) && !xPair(i, n.i) ? n : null; };
        if (![1, 6, 12, 18].some(d => { const n = other(o0 + d); return n && n.dd < 3; })) continue;   // (a quick look first: most of the road has no leg below it)
        let oL = -1, hl = 0, oF = 0;
        for (let o = o0; o < o0 + 26; o += 0.5) { const n = other(o); if (n && n.dd < 0.5) { oL = o; hl = T.hy[n.i]; oF = o - Math.min(0.5, 0.5 - n.dd); break; } }
        const H = y - hl; if (oL < 0 || H / Math.max(0.5, oL - o0) < bkS(i)) continue;
        const ob = Math.max(o0, Math.min(o0 + 0.05 * H, oL - 0.5)); a[i] = { p: [[o0, -0.08], [ob, -H - 0.6]], o1: Math.max(ob + 0.8, oL + 0.4), hl };
        if (L.bkCap && H + 0.6 > L.bkCap + (L.bkTol ?? 1.5)) { const cw = L.bkCap, of = Math.max(o0, Math.min(o0 + 0.05 * cw, oL - 0.5)), toe = Math.max(of + 0.6, oL - 0.3);   // (L.bkCap: the wall only so high, a steep bank of rock and scrub from its foot down to the lower leg)
          a[i].p = [[o0, -0.08], [of, -cw]]; a[i].bank = [[of, -cw], [toe, -H - 0.6]]; a[i].oF = oF; a[i].o1 = Math.max(toe + 0.8, oL + 0.4); } }
      for (let i = 1; i < N - 1; i++) if (a[i] && !a[i - 1] && !a[i + 1]) a[i] = null;   // (no lone slivers)
      if (L.embank || L.bankS) for (let i = 0, m = Math.round(16 / T.ds); i < N;) { if (!a[i]) { i++; continue; } let j = i; while (j < N && a[j]) j++; if (j - i < m && ebAt(i)) a.fill(null, i, j); i = j; }   // (L.embank: nor a bank shorter than 16 m, where the slope is just at the limit: the ground's own slope there)
      // L.kraki (Limalimo; metres): a wall does not end where the slope between the legs falls under the limit above, with the terrain's shelf cut off
      // beside it (a hole with the grid's teeth in it): towards the hairpin's pin it goes on, lower and lower, until the legs meet, and at its other end
      // it falls over L.kraki metres to nothing, the ground before it rising from the shelf to its own slope (w: the share of that slope)
      if (L.kraki) { bk0[si] = a.slice(); const bar = side > 0 ? T.br : T.bl, B = (j) => [T.px[j] + T.nx[j] * side * bar[j], T.pz[j] + T.nz[j] * side * bar[j]];
        const hit = (i, dir) => {   // (from the barrier at i across to the same side's barrier of the other leg: the distance and the height there)
          const [x, z] = B(i), dx = T.nx[i] * side, dz = T.nz[i] * side; let best = null;
          for (let n = 2; n < 130; n++) { const j = i + dir * n, j1 = j + dir; if (j1 < 0 || j1 >= N || j < 0 || j >= N) break; const p = B(j), q = B(j1), ex = q[0] - p[0], ez = q[1] - p[1], det = ex * dz - ez * dx; if (Math.abs(det) < 1e-9) continue;
            const wx = p[0] - x, wz = p[1] - z, d = (ex * wz - ez * wx) / det, u = (dx * wz - dz * wx) / det; if (d < 0 || d > 48 || u < -0.001 || u > 1.001) continue; if (!best || d < best.d) best = { d, j, y: lerp(T.hy[j], T.hy[j1], u) }; }
          return best; };
        const below = (i) => { for (let o = bar[i] + 0.42; o < bar[i] + 46; o += 0.5) { const n = vrNear(T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o);   // (across to any leg below)
          if (n.i >= 0 && Math.abs(n.i - i) * T.ds > 40 && n.dd < 0.5) return T.hy[n.i] < T.hy[i] - 1 && !xPair(i, n.i) ? { o, y: T.hy[n.i] } : null; } return null; };
        const kr = (i) => { const x0 = T.px[i + 1] - T.px[i - 1], z0 = T.pz[i + 1] - T.pz[i - 1]; return side * ((T.nx[i + 1] - T.nx[i - 1]) * x0 + (T.nz[i + 1] - T.nz[i - 1]) * z0) / (x0 * x0 + z0 * z0 || 1); }, tight = (i) => kr(i) * (bar[i] + 1.9) < -0.8;   // (the sections' width at an offset o: 1 + kr * o; tight: they cross before the ditch's toe)
        const fall = (end, dir) => { const m = Math.round(L.kraki / T.ds); for (let n = 1, k = end + dir; n <= m && k > 1 && k < N - 2 && !a[k] && !tight(k); n++, k += dir) { const q = below(k); if (!q) break; const H = T.hy[k] - q.y, w = n / (m + 1), hw = H * (1 - w), o0 = bar[k] + 0.42;
          a[k] = { p: [[o0, -0.08], [o0 + 0.05 * hw, -hw - 0.6]], o1: Math.max(o0 + 1, q.o + 0.4), hl: q.y, w, hw }; } };
        const runs = []; for (let i = 0; i < N;) { if (!a[i]) { i++; continue; } let j = i; while (j < N && a[j]) j++;
          const R = runs[runs.length - 1], add = [];   // (a gap shorter than the two falls in it: the wall goes on, not a notch in it with the slope standing out over the lower leg's verge)
          if (R && i - R[1] <= 2 * Math.round(L.kraki / T.ds)) for (let k = R[1] + 1; k < i; k++) { const q = tight(k) ? null : below(k); if (!q) break; add.push([k, q]); }
          if (R && add.length === i - R[1] - 1) { for (const [k, q] of add) { const H = T.hy[k] - q.y, o0 = bar[k] + 0.42, ob = Math.max(o0, Math.min(o0 + 0.05 * H, q.o - 0.5)); a[k] = { p: [[o0, -0.08], [ob, -H - 0.6]], o1: Math.max(ob + 0.8, q.o + 0.4), hl: q.y }; } R[1] = j - 1; }
          else runs.push([i, j - 1]); i = j; }
        for (const [r0, r1] of runs) for (const [end, dir] of [[r0, -1], [r1, 1]]) {   // (an end is a pin's when the leg across it is the same bend's, met within 40 m of road)
          const add = []; let i = end + dir, last = hit(end, dir), pin = false;
          for (; last && i > 1 && i < N - 2 && !a[i]; i += dir) { const q = hit(i, dir); if (!q || T.hy[i] - q.y < 0.25 || q.d > last.d + 1.5) break; last = q; add.push([i, q]); }
          if (last && Math.abs(last.j - i) * T.ds < 40) pin = true;
          if (!pin) { fall(end, dir); continue; }
          for (const [k, q] of add) { const H = T.hy[k] - q.y, o0 = bar[k] + 0.42, ob = Math.max(o0, Math.min(o0 + 0.05 * H, bar[k] + q.d - 0.5)); a[k] = { p: [[o0, -0.08], [ob, -H - 0.6]], o1: Math.max(ob + 0.8, bar[k] + q.d + 0.4), hl: q.y }; }
          const e = a[i - dir], He = T.hy[i - dir] - e.hl;   // (a wide bend's inside, the wall still high where the legs meet across it: down to nothing round the bend, not cut off)
          if (He > 2.5) { const m = Math.round(L.kraki / T.ds); for (let n = 1; n <= m && i > 1 && i < N - 2 && !a[i]; n++, i += dir) { const kk = kr(i), w = n / (m + 1), hw = (T.hy[i] - e.hl) * (1 - w), o0 = bar[i] + 0.42; if (hw < 0.3 || kk * (o0 + 0.05 * hw) < -0.9) break;   // (its own face the sections' limit, no ditch there)
            a[i] = { p: [[o0, -0.08], [o0 + 0.05 * hw, -hw - 0.6]], o1: Math.max(o0 + 1, Math.min(e.o1, kk < 0 ? 0.95 / -kk : e.o1)), hl: e.hl, w, hw }; } continue; }
          const c = []; for (; i > 1 && i < N - 2 && !a[i] && c.length < 90; i += dir) { const q = hit(i, -dir), g = q ? q.d - 0.42 : 0; if (c.length < 8) { c.push([i, g < 3 ? Math.max(0, g) : 0]); continue; } if (!q || g > 14) break; c.push([i, Math.max(0, g)]); }   // (round the pin and down the lower leg, as far as the wall stands near: no ditch, whose sections would cross, but its verge level to the wall's foot)
          c.forEach(([k, g], n) => { const kk = kr(k);
            tip[si][k] = Math.max(0, Math.min(g, 0.5 + (c.length - 1 - n) * 0.8, kk < 0 ? 0.9 / -kk - bar[k] - 0.42 : 99)); }); }
        for (let i = 1; i < N - 1; i++) if (a[i]) a[i].k = kr(i); else if (tip[si][i] === null && tight(i)) tip[si][i] = -1; }   // (-1: a bend's inside with no wall by it: the verge ends at the barrier line)
      if (L.bkEven) {   // (L.bkEven, Sa Calobra's: the bank's toe not in the search's half-metre steps, which folded a steep bank into jagged light and dark
        // triangles, but where the lower leg's barrier begins, evened over the neighbours ~6 m either way, never nearer to that leg than 0.2 m)
        const ev = a.map((b, i) => { if (!b || !b.bank) return null; let w = 0, o = 0, h = 0;
          for (let d = -3; d <= 3; d++) { const q = a[i + d]; if (!q || !q.bank) continue; const g = 4 - Math.abs(d); w += g; o += g * q.oF; h += g * (T.hy[i + d] + q.bank[1][1]); }
          return [Math.max(b.bank[0][0] + 0.6, Math.min(o / w, b.oF + 0.3)), h / w - T.hy[i]]; });
        ev.forEach((e, i) => { if (e) a[i].bank[1] = e; }); }
      if (L.bkJoin) for (let i = 1, m = Math.round(L.bkJoin / T.ds); i < N; i++) { if (a[i] || !a[i - 1]) continue; let j = i; while (j < N && !a[j]) j++; if (j < N && j - i <= m) {   // (L.bkJoin, Kanaba's: two walls no more
        // than so many metres apart are one, its foot and shelf even between them: else both ends run out into the short gap, sharp wedges of ground there)
        const A = a[i - 1], B = a[j], d = (k) => (side > 0 ? T.br[k] : T.bl[k]) + 0.42; for (let k = i; k < j; k++) { const t = (k - i + 1) / (j - i + 1), mx = (u, v) => lerp(u, v, t), o0 = d(k);
          a[k] = { p: [[o0, -0.08], [o0 + mx(A.p[1][0] - d(i - 1), B.p[1][0] - d(j)), mx(A.p[1][1], B.p[1][1])]], o1: o0 + mx(A.o1 - d(i - 1), B.o1 - d(j)), hl: mx(A.hl, B.hl) }; } } i = j; }
      for (let i = 0; i < N; i++) if (a[i]) { const o0 = a[i].p[0][0];   // (hashed by the cells the shelf crosses, for the terrain's look-up)
        for (const o of [o0 - 6, o0, a[i].o1]) { const k = Math.floor((T.px[i] + T.nx[i] * side * o) / BKC) * 65536 + Math.floor((T.pz[i] + T.nz[i] * side * o) / BKC);
          for (let da = -1; da <= 1; da++) for (let db = -1; db <= 1; db++) { const kk = k + da * 65536 + db; let Lq = BKH.get(kk); if (!Lq) BKH.set(kk, Lq = []); if (Lq[Lq.length - 1] !== si * N + i) Lq.push(si * N + i); } } }
      return a; });
    if (L.bkRun) for (const a of bk) for (let i = 0; i < N;) { if (!a[i]) { i++; continue; } let j = i; while (j < N && a[j]) j++; const m = Math.min(L.bkRun, (j - i) * T.ds / 2);   // (L.bkRun, Kanaba's: over the last
      // so many metres of a wall the shelf under it rises back to the slope, so the wall runs out into the hillside and the terrain does not jump beside its end)
      for (let k = i; k < j; k++) a[k].e = sstep(0, m, Math.min(k - i, j - 1 - k) * T.ds); i = j; }
    if (L.bkJoin) bk.forEach((a, si) => { const q = (k, o) => [T.px[k] + T.nx[k] * (si ? o : -o), T.pz[k] + T.nz[k] * (si ? o : -o)];   // (and outside a bend the sections fan out: how far apart they are
      // at the shelf's end, so that no point of the terrain between two of them stays up)
      for (let i = 1; i < N - 1; i++) if (a[i]) { const o = a[i].o1, c = q(i, o); a[i].fan = Math.max(T.ds, ...[i - 1, i + 1].map(k => { const e = q(k, o); return Math.hypot(e[0] - c[0], e[1] - c[1]); })); } });
    // the terrain at a wall: at most the lower leg's shelf, from under the upper verge (6 m in from the wall: out of sight under it) to the lower barrier
    API.caBank = !BKH.size ? null : { T, f: (x, z, h) => {
      const Lq = BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC)); if (!Lq) return h;
      if (L.kraki) { let lo = Infinity;   // (the sections open out on a bend: as wide a strip as lies between them at that offset)
        for (const v of Lq) { const si = v >= N ? 1 : 0, i = v - si * N, side = si ? 1 : -1, b = bk[si][i], dx = x - T.px[i], dz = z - T.pz[i], o = (dx * T.nx[i] + dz * T.nz[i]) * side, o0 = b.p[0][0];
          if (o < o0 - 6 || o > b.o1 || Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds * 0.75 * Math.max(1, 1 + (b.k || 0) * o)) continue;
          if (!b.w) lo = Math.min(lo, h, b.hl - 0.35);
          else { const y = T.hy[i] - b.hw, f = clamp((o - o0) / Math.max(1, b.o1 - o0), 0, 1); lo = Math.min(lo, o < o0 + 0.5 ? Math.min(h, y - 0.35) : Math.min(lerp(lerp(y, b.hl, f) - 0.35, h, b.w), lerp(T.hy[i], b.hl, f) - 0.3)); } }
        if (lo < h) { const n = vrNear(x, z), sd = n.i >= 0 && (x - T.px[n.i]) * T.nx[n.i] + (z - T.pz[n.i]) * T.nz[n.i] > 0 ? 1 : 0;   // (but beside a leg with no wall of its own not under its verge: from its edge a slope down to the shelf, not a step)
          if (n.i >= 0 && !bk[sd][n.i]) lo = Math.min(h, Math.max(lo, T.hy[n.i] - 0.3 - Math.max(0, n.dd - 2.5) * 0.35)); }
        const y1 = lo < Infinity ? lo : h, G = P.G, gi = (x - G.x0) / VRC, gj = (z - G.z0) / VRC;
        if (gi === Math.floor(gi) && gj === Math.floor(gj)) { const y0 = shelf(Lq, bk0, x, z, h); if (y0 !== y1) kr0.set(gj * G.nx + gi, y0); }
        return y1; }
      return shelf(Lq, bk, x, z, h); } };
    function shelf(Lq, bk, x, z, h) { let lo = Infinity;
      for (let q = 0; q < Lq.length; q++) { const si = Lq[q] >= N ? 1 : 0, i = Lq[q] - si * N, side = si ? 1 : -1, b = bk[si][i], dx = x - T.px[i], dz = z - T.pz[i];
        if (!b) continue; const al = Math.abs(dx * T.tx[i] + dz * T.tz[i]); if (al > (b.fan || T.ds) * 0.75) continue;
        const o = (dx * T.nx[i] + dz * T.nz[i]) * side; if (b.fan && al > lerp(T.ds, b.fan, clamp(o / b.o1, 0, 1)) * 0.75) continue; if (o < b.p[0][0] - (b.fan ? 10 : 6) || o > b.o1) continue;
        if (b.hl - 0.35 < h) { if (b.e === undefined) h = b.hl - 0.35; else lo = Math.min(lo, lerp(h, b.hl - 0.35, b.e)); } }
      return Math.min(h, lo); }

    PLT = null;   // (Realizem G: the game's own colours first, measured on the open land 8–60 m from the road, then the ground's vertex colours take the measured hue)
    if (World.rastje) PLT = World.rastje.tla(def, { lc: vrLC, dist: vrDist, gcol: plGCol, x0: P.G.x0, z0: P.G.z0, x1: P.G.x0 + P.G.ntx * VRC * VRT, z1: P.G.z0 + P.G.ntz * VRC * VRT });

    /* ---- terrain tiles; the lakes (def.lakes: OpenStreetMap's shores, the water a little below them) ---- */
    let nFar = 0;
    const tMat = pkGroundMat(), gMat = new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true });
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = plTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(plTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m);
      }
      const wMat = new THREE.MeshPhongMaterial({ map: (L.water || {}).map === false ? null : tex.water, vertexColors: true, shininess: 70, specular: (L.water || {}).spec || 0x2a3a44 });   // (L.water.spec: the sun's glare on it)
      if (!wMat.map) wMat.customProgramCacheKey = () => 'water|silt';   // (water.map false: a silty river's own colour, not the lake's blue picture; the key: the ambience still hears it)
      for (const Lk of P.lakes) {   // a 4 m grid near the road, 8 m farther out: the glacial lake's deep blue-green, paler at the shore, the sky in it
        const Wc = L.water || {}, deep = Wc.deep || [0.05, 0.2, 0.26], shal = Wc.shal || [0.22, 0.4, 0.4], sky = Wc.sky || [0.5, 0.62, 0.74];   // (L.water: a river's own)
        const g = new GB(true), uv = (q) => [q[0] / 14, -q[2] / 14], cc = new Map();
        const wc = (x, z) => { const key = Math.round(x) + ',' + Math.round(z); let c = cc.get(key); if (c) return c;
          const e = API.vrWater(x, z).e, ks = 0.35 * sstep(0.55, 0.8, P.n2(x * 2.2, z * 2.2)); c = [0, 1, 2].map(k => lerp(lerp(shal[k], deep[k], sstep(2, 26, e)), sky[k], ks)); cc.set(key, c); return c; };
        for (let z0 = Math.floor((Lk.z0 - 8) / 8) * 8; z0 < Lk.z1 + 8; z0 += 8) for (let x0 = Math.floor((Lk.x0 - 8) / 8) * 8; x0 < Lk.x1 + 8; x0 += 8) {
          const d = vrDist(x0 + 4, z0 + 4); if (d > 600) continue;
          const cs = d < 320 ? 4 : 8;
          for (let zz = z0; zz < z0 + 8; zz += cs) for (let xx = x0; xx < x0 + 8; xx += cs) {
            if (!(caGround(xx, zz) < Lk.h + 0.4 || caGround(xx + cs, zz) < Lk.h + 0.4 || caGround(xx, zz + cs) < Lk.h + 0.4 || caGround(xx + cs, zz + cs) < Lk.h + 0.4)) continue;
            const A = [xx, Lk.h, zz], B = [xx + cs, Lk.h, zz], C = [xx + cs, Lk.h, zz + cs], D = [xx, Lk.h, zz + cs];
            g.quadUp(A, B, C, D, [wc(A[0], A[2]), wc(B[0], B[2]), wc(C[0], C[2]), wc(D[0], D[2])], [uv(A), uv(B), uv(C), uv(D)]); }
        }
        if (!g.empty) { const m = new THREE.Mesh(g.geometry(), wMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); out.dyn.water = tex.water; }
      }
      const big = P.lakes.reduce((a, b) => (!a || b.area > a.area ? b : a), null); if (big) out.marks.lake = [big.cx, big.cz];
      if (P.sea !== null) {   // the sea (def.sea.y; Koror's lagoon): one plane at its level wherever the land is below it, turquoise over the shallows by the
        // shore, deeper blue farther out, the sky in it; 8 m cells within 330 m of the road, 24 m out to 620 m, 48 m to 1.5 km, then 240 m out to the far land's edge (480 m chunks near, 3 km ones far out; culled)
        const seaY = P.sea, sc = new Chunks(480, true), sf = new Chunks(3000, true), deep = [0.05, 0.26, 0.4], mid = [0.09, 0.44, 0.52], shal = [0.3, 0.66, 0.62], sky = [0.62, 0.76, 0.86];
        const gH = (x, z) => vrDist(x, z) < 470 ? caGround(x, z) : vrFar(x, z), uv = (x, z) => [x / 14, -z / 14];
        const wc = (x, z) => { const k = seaY - gH(x, z), c = k < 2 ? shal : k < 6 ? [0, 1, 2].map(q => lerp(shal[q], mid[q], sstep(2, 6, k))) : [0, 1, 2].map(q => lerp(mid[q], deep[q], sstep(6, 30, k)));
          const ks = 0.18 * sstep(0.55, 0.85, P.n2(x * 2.4, z * 2.4)); return [0, 1, 2].map(q => lerp(c[q], sky[q], ks)); };
        const FD = def.farDem, X0 = Math.floor(FD.x0 / 240) * 240, Z0 = Math.floor(FD.z0 / 240) * 240, X1 = FD.x0 + (FD.nx - 1) * FD.cell, Z1 = FD.z0 + (FD.nz - 1) * FD.cell;
        for (let z0 = Z0; z0 < Z1; z0 += 240) for (let x0 = X0; x0 < X1; x0 += 240) {
          const d = vrDist(x0 + 120, z0 + 120), bs = d < 1500 ? 48 : 240;
          for (let zb = z0; zb < z0 + 240; zb += bs) for (let xb = x0; xb < x0 + 240; xb += bs) {
            const db = bs < 240 ? vrDist(xb + 24, zb + 24) : d, cs = bs < 240 ? (db < 330 ? 8 : db < 620 ? 24 : 48) : 240, g = (bs < 240 ? sc : sf).get(xb + bs / 2, zb + bs / 2);
            for (let zz = zb; zz < zb + bs; zz += cs) for (let xx = xb; xx < xb + bs; xx += cs) {
              const lo = (a, b) => gH(a, b) < seaY + 0.4;
              if (!(lo(xx, zz) || lo(xx + cs, zz) || lo(xx, zz + cs) || lo(xx + cs, zz + cs))) continue;
              const A = [xx, seaY, zz], B = [xx + cs, seaY, zz], C = [xx + cs, seaY, zz + cs], E = [xx, seaY, zz + cs];
              g.quadUp(A, B, C, E, [wc(xx, zz), wc(xx + cs, zz), wc(xx + cs, zz + cs), wc(xx, zz + cs)], [uv(xx, zz), uv(xx + cs, zz), uv(xx + cs, zz + cs), uv(xx, zz + cs)]); }
          }
        }
        sc.addTo(root, wMat, false, true); sf.addTo(root, wMat, false, true); out.dyn.water = tex.water; out.sea = seaY;
      }
    }

    /* ---- the road: asphalt with white edge lines and the country's centre line (dashed; solid through the hairpins), a gravel shoulder, then the verge out to a
       ditch past the barrier line, up or down onto the ground (120 m chunks); where the ground drops away below the barrier a dry-stone retaining wall ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true });
    // a gravel road (def.roadSurface 'makadam', Core's own surface: Darvaz, as OpenStreetMap has it): the same road mesh in a material of its own,
    // the makadam's picture and grain as the core World's gravel road (js/world.js); no painted lines, and none of World.cesta's asphalt wear
    const MK = T.def.roadSurface === 'makadam' && !!tex.makadam;
    const rMat = MK ? new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.045, shininess: 7, specular: 0x1c1813, vertexColors: true }) : aMat;
    if (MK) out.asphaltMat = rMat;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const sw = 0.45;
    /* ---- the bridge where the road passes under itself (Track.cross: Sa Calobra's knot, the road looping round and under its own bridge): over the lower
       road a stone arch, segmental, springing 3.2 m above it at its barriers; the upper road's verges end at the deck's edge (kn), its face walls go down
       from there to the arch and, either side of it, to the ground, as far as the ground lies more than 2.6 m below the road (the masonry in the road's
       block, the parapets with the rails); KN: each bridge's frame (the lower road's across u and along t from c.lo), its arch and its stretch of the
       upper road (p: fractional samples) ---- */
    const kn = [new Uint8Array(N), new Uint8Array(N)], KN = [], fadeI = new Uint8Array(N);
    for (const c of T.cross) {
      const il = Math.round(c.lo), iu = Math.round(c.up), ox = T.px[il], oz = T.pz[il], nlx = T.nx[il], nlz = T.nz[il], tlx = T.tx[il], tlz = T.tz[il];
      const A = Math.min(T.bl[il], T.br[il]) - 0.06, uOf = (x, z) => (x - ox) * nlx + (z - oz) * nlz, tOf = (x, z) => (x - ox) * tlx + (z - oz) * tlz;
      const yL = (t) => { const f = clamp(il + t / T.ds, 0, N - 1.001), i0 = Math.floor(f); return T.hy[i0] + (T.hy[i0 + 1] - T.hy[i0]) * (f - i0); };
      const fp = (p, side, e, y) => { const i = clamp(Math.floor(p), 0, N - 2), f = p - i, j = i + 1, b = side > 0 ? T.br : T.bl, o = side * (lerp(b[i], b[j], f) + e);
        return [lerp(T.px[i], T.px[j], f) + lerp(T.nx[i], T.nx[j], f) * o, lerp(T.hy[i], T.hy[j], f) + y, lerp(T.pz[i], T.pz[j], f) + lerp(T.nz[i], T.nz[j], f) * o]; };
      const uAt = (p) => { const i = clamp(Math.floor(p), 0, N - 2), f = p - i; return uOf(lerp(T.px[i], T.px[i + 1], f), lerp(T.pz[i], T.pz[i + 1], f)); };   // (the upper road's centre line across the lower road)
      const cut = (u0) => { let a = c.up - 20 / T.ds, b = c.up + 20 / T.ds; if ((uAt(a) - u0) * (uAt(b) - u0) > 0) return -1;   // (where the upper road's centre line crosses u0)
        for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if ((uAt(a) - u0) * (uAt(m) - u0) <= 0) b = m; else a = m; } return (a + b) / 2; };
      const pA = cut(uAt(c.up - 1) < uAt(c.up + 1) ? -A : A), pB = cut(uAt(c.up - 1) < uAt(c.up + 1) ? A : -A); if (pA < 0 || pB < 0 || A < 3) continue;
      let dyMin = 1e9; for (const side of [-1, 1]) { const q = fp((pA + pB) / 2, side, 0.42, -0.08); dyMin = Math.min(dyMin, q[1] - yL(tOf(q[0], q[2]))); }
      const hc = Math.min(9.5, dyMin - 1.0), hs = Math.min(3.2, hc - 1.5); if (hc - hs < 1) continue;
      const rr = (A * A + (hc - hs) * (hc - hs)) / (2 * (hc - hs)), yc = hc - rr, arch = (u) => { u = clamp(u, -A, A); return yc + Math.sqrt(Math.max(0, rr * rr - u * u)); };
      const ret = (i, side) => { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.45); return caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i] < -2.6; };
      const K = { c, A, hs, hc, arch, yL, uOf, tOf, fp, pA, pB, z: [] }, ts = [pA, pB].flatMap(p => [-1, 1].map(sd => { const q = fp(p, sd, 0.42, 0); return tOf(q[0], q[2]); }));
      K.t0 = Math.min(...ts); K.t1 = Math.max(...ts); K.s0 = il * T.ds + K.t0; K.s1 = il * T.ds + K.t1;
      for (let i = Math.max(0, Math.floor(Math.min(pA, pB)) - 3); i <= Math.min(N - 1, Math.ceil(Math.max(pA, pB)) + 3); i++) fadeI[i] = 1;   // (the deck over the lower road: it fades while the followed car drives under it)
      for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0, a = kn[si], in0 = Math.floor(Math.min(pA, pB)), in1 = Math.ceil(Math.max(pA, pB));
        let i0 = in0, i1 = in1; for (let i = in0; i <= in1; i++) a[i] = 1;
        while (i0 > 1 && (c.up - i0) * T.ds < 60 && ret(i0 - 1, side) && !bk[si][i0 - 1]) a[--i0] = 1;
        while (i1 < N - 2 && (i1 - c.up) * T.ds < 60 && ret(i1 + 1, side) && !bk[si][i1 + 1]) a[++i1] = 1;
        K.z[si] = [i0, i1]; }
      KN.push(K);
    }
    /* L.mostovi (Bâlea): the road's own bridges over the streams (def.bridges [from, to], metres after the start line) as kn's decks: the verge paved
       to the deck's edge, no retaining wall's face down to the gully under them (the world's own look draws the deck, its edge beams and abutments);
       an array (Medeu): the bridges given here instead, the track's data without them */
    if (L.mostovi) for (const [a, b] of Array.isArray(L.mostovi) ? L.mostovi : def.bridges || []) for (let s = sStart + a; s <= sStart + b; s += T.ds / 2) { const i = T.idx(s); kn[0][i] = kn[1][i] = 1; }
    let abut = null;   // (the bridges' abutments at the lower road's barriers, [left, right] per sample: railNeed's noRail, kept for out.barKind)
    const railNeed = () => {   // (where a rail or wall stands along each side, [left, right] per sample: the bends' outsides, the drops, the bridges; not near the ends, the pull-ins, the viewpoints)
      const need = [new Uint8Array(N), new Uint8Array(N)];
      if (L.hills) for (const side of [-1, 1]) {   // (L.hills, the user's word of 13. 11. 2026: a wall on both sides nearly everywhere, none only under a steep hill, where no car can drive up)
        const nd = need[side > 0 ? 1 : 0], st = new Uint8Array(N), m = Math.round(16 / T.ds);
        for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i], gAt = (d) => { const o = side * (bar + d); return API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]; };
          st[i] = gAt(3) > -0.6 && gAt(8) > 1.5 && gAt(12) > 3.5 ? 1 : 0; }
        for (let i = 0; i < N;) { if (!st[i]) { i++; continue; } let j = i; while (j < N && st[j]) j++; if (j - i < m) for (let k = i; k < j; k++) st[k] = 0; i = j; }   // (a steep stretch shorter than 16 m keeps its wall)
        for (let i = 0; i < N; i++) nd[i] = st[i] ? 0 : 1; }
      else for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) need[sd][k] = 1; }
      if (!L.hills) for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (API.caGroundRail(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      if (L.railDrop) for (const side of [-1, 1]) { const nd = need[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl;   // (L.railDrop, Savusavu's: no source for a rail there, so it is drawn only by the drop, where the land 26 m out lies this many metres under the road; the limit of the road, T.bl / T.br, does not change)
        for (let i = 0; i < N; i++) if (nd[i]) { const o = side * (bar[i] + 26); if (caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) > T.hy[i] - L.railDrop) nd[i] = 0; } }
      if (L.mostovi) for (let i = 0; i < N; i++) if (kn[0][i]) need[0][i] = need[1][i] = 1;   // (L.mostovi: the rails along both sides of each bridge)
      const noRail = [new Uint8Array(N), new Uint8Array(N)];   // (the bridges: parapets along the upper road's barriers, low walls along the lower road's, none in the arch where its abutments stand)
      abut = noRail;
      for (const K of KN) { const c = K.c;
        for (let i = 0; i < N; i++) { if (Math.abs(i - c.up) * T.ds < c.upZ || kn[0][i] || kn[1][i]) need[0][i] = need[1][i] = 1; if (Math.abs(i - c.lo) * T.ds < c.loZ + 24) need[0][i] = need[1][i] = 1; }
        for (let i = 0; i < N; i++) { const t = (i - Math.round(c.lo)) * T.ds; if (t > K.t0 - 0.6 && t < K.t1 + 0.6 && Math.abs(i - c.lo) * T.ds < 30) noRail[0][i] = noRail[1][i] = 1; } }
      if (L.railMore) for (const [a, b, sd] of L.railMore) for (let i = T.idx(sStart + a); i <= T.idx(sStart + b); i++) need[sd > 0 ? 1 : 0][i] = 1;   // (L.railMore, Kanaba's: [from, to (m of the race), side]: the rail goes on to there, not ending a little short of the bend)
      const iS0 = T.idx(sStart + 30), iS1 = T.idx(sFin - 30), near = (i, side) => { for (const p of pulls) if (Math.hypot(T.px[i] - p.x, T.pz[i] - p.z) < p.r + 6 && !(L.hills && ((p.x - T.px[i]) * T.nx[i] + (p.z - T.pz[i]) * T.nz[i]) * side < 0)) return true; return false; };   // (L.hills: the wall across the road from a pull-in goes on)
      for (const side of [-1, 1]) {
        const nd = need[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || near(i, side)) nd[i] = 0;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < (L.hills ? 14 : 12)) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        const nearV = (i) => { const o = side * (bar[i] + 0.12), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; for (const p of pulls) if (p.view && Math.hypot(x - p.x, z - p.z) < p.r - 0.3) return true; return false; };
        if (L.kraki) for (let i = 0; i < N; i++) if (tip[side > 0 ? 1 : 0][i] >= 0 && tip[side > 0 ? 1 : 0][i] !== null) nd[i] = 0;   // (no rail where the verge runs level to the wall's foot)
        if (L.kraki) for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) nd.fill(0, i, j); i = j; }   // (nor a lone piece left beside it)
        for (let i = 0; i < N; i++) if (noRail[side > 0 ? 1 : 0][i] || (L.view && nearV(i))) nd[i] = 0;   // (L.view: the viewpoints' plots open to the road, their gaps not closed)
      }
      return need; };
    const RN = L.hills ? railNeed() : null;
    // def.hillAt (Šipka; the user, 24. 12. 2026: »Tam, kjer je hrib, ni treba, da je ograja, saj avto zapelje v hrib«): [[from, to (m after the start
    // line), side]], the only stretches where a hill may stand behind the barrier line of a road without L.hills. HW: those samples per side
    // (hillProbe below, tools/sipka-hribi.mjs), no ditch drawn there (vProf: the verge runs on into the slope); hOn: where def.hills has a hill there (Track.hill): no rail drawn
    const HW = !L.hills && def.hillAt ? [new Uint8Array(N), new Uint8Array(N)] : null;
    if (HW) for (const [a, b, sd] of def.hillAt) for (let i = Math.max(0, T.idx(sStart + a)); i <= Math.min(N - 1, T.idx(sStart + b)); i++) HW[sd > 0 ? 1 : 0][i] = 1;
    const hOn = (i, si) => !!(HW && T.hill && HW[si][i] && T.hill.on[si][i]);   // (L.hills: known here already, the verge without its ditch where no rail stands, the hills' soft limits there)
    // the side roads (def.sideRoads, from OpenStreetMap; def.sideLook: only for the look, closed at the barrier, the cars never in one): their mouths
    // and surfaces in the road's chunks below, the verge at their surface across the mouths (stubVerge), the edge line broken there
    const SB = stubGeo({ gCol: plGCol, gravC: L.shoulder, shC: L.shoulder, line: 'none', lap: L.mouthLap });
    // L.bkSmooth (off without it; Izoard's bkTol 0 has it too): how the verges and the banks are drawn; the walls' heights, the lines and the driving limits stay. The
    // ditch's far lip on the ground, the verge lit as one smooth surface, the bank under a low wall facing out from the hill. The knocked
    // props' floor (propFloor, from the same profile) lies on that ground too, behind the barrier up to about 3 m lower than without it. L.embank's earth banks,
    // where a look has them, come before the ditch's profile and stay as they are
    const GLB = !!L.bkSmooth || L.bkTol === 0;
    // L.embank (Bâlea; the bank's fall per metre): where the ground falls away under the barrier the road stands on an earth bank down to its toe, not on
    // a stepped edge: the toe's distance from the barrier per section (0: none). Inside a bend it stays short of where the sections would cross, it ends
    // before another leg and within 9 m (a drop over 2.6 m without that room keeps its wall), and it moves at most 0.5 m a section
    const nasip = (side) => { const a = new Float32Array(N), si = side > 0 ? 1 : 0; for (let i = 0; i < N; i++) { const eb = ebAt(i); if (!eb || bk[si][i] || kn[si][i]) continue;
        const o0 = (side > 0 ? T.br[i] : T.bl[i]) + 0.42, gAt = (o) => caGround(T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o) - T.hy[i]; if (gAt(o0) >= -0.15) continue;
        const i0 = Math.max(0, i - 3), i1 = Math.min(N - 1, i + 3), dx = T.px[i1] - T.px[i0], dz = T.pz[i1] - T.pz[i0], k = side * ((T.nx[i1] - T.nx[i0]) * dx + (T.nz[i1] - T.nz[i0]) * dz) / (dx * dx + dz * dz || 1);   // (the sections' width at an offset o: 1 + k * o)
        const mx = Math.max(0.15, Math.min(9, k < 0 ? 0.8 / -k - o0 : 9)); let d = 0.4; for (; d < mx && gAt(o0 + d) < -0.08 - d * eb; d += 0.25) { const n = vrNear(T.px[i] + T.nx[i] * side * (o0 + d), T.pz[i] + T.nz[i] * side * (o0 + d)); if (n.i >= 0 && Math.abs(n.i - i) * T.ds > 24 && n.dd < 0.3) break; }
        d = Math.min(d, mx); a[i] = gAt(o0 + 0.03) < -2.6 && gAt(o0 + d) < -0.08 - d * eb * 2 ? 0 : d; }
      for (let i = 1; i < N; i++) if (a[i] && a[i - 1]) a[i] = Math.min(a[i], a[i - 1] + 0.5);
      for (let i = N - 2; i >= 0; i--) if (a[i] && a[i + 1]) a[i] = Math.min(a[i], a[i + 1] + 0.5);
      return a; };
    const overMid = (gAt, o0, d) => { let h = -99; for (const t of [0.125, 0.25, 0.375]) h = Math.max(h, (gAt(o0 + d * t) + 0.05 + 0.08 * (1 - 2 * t)) / (2 * t)); return Math.min(h, -0.1); };   // (L.bankS: the bank's middle so high that its upper half clears the ground)
    const vProf = (i, side, nsp, fw) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      const y = T.hy[i], gAt = (o) => { const q = side * o; return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (bk[side > 0 ? 1 : 0][i] || kn[side > 0 ? 1 : 0][i]) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, -0.08], [bar + 0.42, -0.08], [bar + 0.42, -0.08]];   // (a bank down to the leg below, or a bridge: the wall's coping, then the bank or the face)
      { const g = tip[side > 0 ? 1 : 0][i]; if (g === -1) { const q = gAt(bar + 0.45); return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, -0.08], [bar + 0.42, Math.min(-0.1, q / 2)], [bar + 0.42, Math.min(-0.3, q - 0.3)]]; }
        if (g !== null) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, -0.08], lift(bar + 0.42 + g / 2, -0.14), lift(bar + 0.42 + g, -0.2)]; }   // (L.kraki: round a hairpin's pin)
      { const ms = stubVerge(SB, i, side, e + sw, bar); if (ms) return ms; }   // (a side road's mouth: no ditch, the verge at its surface)
      if (L.bkTol === 0 && gAt(bar + 0.42) < -L.bkCap) {   // (a retaining wall only L.bkCap high, then a bank out to the ground, at most to the barrier of the leg below)
        const o0 = bar + 0.42, on = (o) => { const q = side * o, n = vrNear(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q); return n.i >= 0 && Math.abs(n.i - i) * T.ds > 40 && n.dd < 0.5; };
        let t = o0 + 0.5; while (t < o0 + 24 && gAt(t) < -L.bkCap - (t - o0) * 0.9 && !on(t + 0.5)) t += 0.5;
        const m = (o0 + t) / 2, g = gAt(t); return [[e + sw, -0.02], [bar + 0.3, -0.04], [o0, -L.bkCap], [m, Math.max((g - L.bkCap) / 2, gAt(m)) + 0.03], [t, g + 0.03]]; }
      if (nsp && nsp[i]) { const o0 = bar + 0.42, d = nsp[i], m = o0 + d / 2, gt = gAt(o0 + d); return [[e + sw, -0.02], [bar + 0.3, -0.04], [o0, -0.08], [m, Math.max(gt / 2, gAt(m) + 0.03, bankS(i) ? overMid(gAt, o0, d) : -99)], [o0 + d, gt + 0.03]]; }   // (an earth bank: L.embank)
      if (fw || (gAt(bar + 0.45) < -2.6 && !(wlNo && wlNo[side > 0 ? 1 : 0][i])) || (wlOn && wlOn[side > 0 ? 1 : 0][i])) return [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, gAt(bar + 0.42) - 0.08], [bar + 1.15, gAt(bar + 1.15) + 0.03], [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (a retaining wall: its top flush with the verge)
      if (RN || bankS(i) || flatV(i, side) || (HW && HW[side > 0 ? 1 : 0][i])) return [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.06), lift(bar + 0.45, -0.07), lift(bar + 1.15, -0.1), [bar + 1.9, gAt(bar + 1.9) + 0.03]];   // (L.hills: no ditch, rail or not: the verge runs on at the road's level into the ground or to the wall)
      if (L.vergeFlat) { const o1 = Math.max(e + sw + 0.6, bar - 0.7); return [[e + sw, -0.02], [o1, Math.max(-0.12, gAt(o1) + 0.12)], [bar + 0.45, gAt(bar + 0.45) + 0.14], [bar + 1.15, gAt(bar + 1.15) + 0.1], [bar + 1.9, gAt(bar + 1.9) + 0.03]]; }   // (L.vergeFlat: no ditch: its bottom lay under the terrain and only its far edge showed, a dark broken line; the verge runs out on the ground itself)
      return [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], GLB ? [bar + 1.15, gAt(bar + 1.15) + 0.05] : lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]; };   // (GLB: the ditch's far lip on the ground, not a ridge up to 2 m over it where the ground falls away behind the barrier)
    // L.vergeSoft: where a bend is tighter than its verge is wide the barrier's line loops over itself: the samples whose barrier point lies on the verge
    // of the road a little before or after (at about its height or under it). Their rail, wall and ditch would stand in the grass inside the bend: not drawn
    const zanka = L.vergeSoft ? [-1, 1].map(side => { const bar = side > 0 ? T.br : T.bl, a = new Uint8Array(N); for (let i = 0; i < N; i++) { const o = side * (bar[i] + 0.12), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      for (let m = Math.max(0, i - 40); m <= Math.min(N - 1, i + 40) && !a[i]; m++) { const dx = x - T.px[m], dz = z - T.pz[m], q = (dx * T.nx[m] + dz * T.nz[m]) * side; if (q > 0 && q < bar[m] - 0.35 && Math.abs(dx * T.tx[m] + dz * T.tz[m]) < T.ds * 0.6 && T.hy[m] - T.hy[i] > -1.5) a[i] = 1; } }
      for (let i = 1, l = -9; i < N; i++) if (a[i]) { if (i - l > 1 && i - l < 11) a.fill(1, l, i); l = i; } return a; }) : null;
    // (L.wlMin: the drops too short for a retaining wall of their own, fewer sections than that with no wall beside them: the verge there falls to the slope as next to it)
    const wlNo = L.wlMin ? [-1, 1].map((side, si) => { const a = new Uint8Array(N), wa = (i) => { if (bk[si][i] || kn[si][i]) return true; const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.45); return caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i] < -2.35; };   // (-2.35: with the ditch's 0.25 the verge is 2.6 m down)
      for (let i = 0; i < N; i++) { if (!wa(i)) continue; let j = i, own = true; for (; j < N && wa(j); j++) if (bk[si][j] || kn[si][j]) own = false; if (own && j - i < L.wlMin) a.fill(1, i, j); i = j; } return a; }) : null;
    // (L.wlEnd: a wall's run-out: from its last section on along the road while the ground lies more than that below it; without it the wall broke off at a drop of
    // 2.6 m and the verge beside it fell 0.7 m further out as a dark blade standing free of the wall)
    const wlOn = L.wlEnd ? [-1, 1].map((side, si) => { const a = new Uint8Array(N), g = (i) => { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.45); return caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]; };
      const wa = (i) => !!bk[si][i] || (!kn[si][i] && g(i) < -2.6);
      for (const d of [1, -1]) for (let i = d > 0 ? 1 : N - 2; i >= 0 && i < N; i += d) if (!bk[si][i] && !kn[si][i] && (wa(i - d) || a[i - d]) && g(i) < -L.wlEnd) a[i] = 1; return a; }) : null;
    const vp = [-1, 1].map(side => { const a = []; const nsp = L.embank || L.bankS ? nasip(side) : null; for (let i = 0; i < N; i++) a.push(vProf(i, side, nsp)); return a; });
    // (such a loop's corner X, where the barrier's line before it (up to p) meets the one after it (from q): the drawn verges of the samples between them end
    // where the other leg is nearer, there at the mean of the two heights (a grass bank between the legs); vogal: [p, q, x, z, the height at X from p, from q])
    const vogal = zanka ? [-1, 1].map((side, si) => { const bar = side > 0 ? T.br : T.bl, z = zanka[si], out = [], P2 = (i) => { const o = side * (bar[i] + 0.12); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; }; let min = 0;
      for (let a = 0; a < N; a++) { if (!z[a]) continue; let b = a; while (b + 1 < N && z[b + 1]) b++;
        let c = null; for (let p = Math.max(min, a - 6); p <= a; p++) for (let q = Math.max(b, p + 2); q < Math.min(N - 1, b + 6); q++) { const A = P2(p), B = P2(p + 1), C = P2(q), D = P2(q + 1), rx = B[0] - A[0], rz = B[1] - A[1], ux = D[0] - C[0], uz = D[1] - C[1], d = rx * uz - rz * ux; if (Math.abs(d) < 1e-9) continue;
          const t = ((C[0] - A[0]) * uz - (C[1] - A[1]) * ux) / d, u = ((C[0] - A[0]) * rz - (C[1] - A[1]) * rx) / d; if (t >= 0 && t <= 1 && u >= 0 && u <= 1 && (!c || q + 1 - p > c[1] - c[0])) c = [p, q + 1, A[0] + rx * t, A[1] + rz * t, lerp(T.hy[p], T.hy[p + 1], t), lerp(T.hy[q], T.hy[q + 1], u)]; }
        if (!c) { let m = 1e9; for (let p = Math.max(min, a - 3); p < Math.max(a, min + 1); p++) for (let q = b + 1; q <= Math.min(N - 1, b + 3); q++) { const A = P2(p), B = P2(q), d = Math.hypot(A[0] - B[0], A[1] - B[1]); if (d < m) { m = d; c = [p, q, (A[0] + B[0]) / 2, (A[1] + B[1]) / 2, T.hy[p], T.hy[q]]; } } }   // (they only come close: the middle between them)
        if (c) { out.push(c); min = c[1]; } a = b; }
      return out; }) : null;
    if (zanka) for (const V of vp) for (let i = 0; i < N; i++) { const v = V[i]; if (v[2][1] < -1.5 && v[3][1] > v[2][1] + 0.8 && v[4][1] < v[2][1] + 0.3) V[i] = [v[0], v[1], v[2], [v[3][0], (v[2][1] + v[4][1]) / 2], v[4]]; }   // (a bank going down on both sides of a point goes down there too: no fins)
    const vZanki = zanka ? [new Uint8Array(N), new Uint8Array(N)] : null, brezZidu = zanka ? [new Uint8Array(N), new Uint8Array(N)] : null;   // (the samples inside a corner; a wall of under four samples beside one: grass)
    if (zanka) for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br : T.bl;
      for (const [p, q] of vogal[si]) for (let i = p + 1; i < q; i++) { if (kn[si][i]) continue; const e = w + sw, top = bar[i] + 0.3; let r = top, y = T.hy[i];
        for (let o = e + 0.2; o < top && r === top; o += 0.15) { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o; let b = (o - 0.05) * (o - 0.05), m = -1;
          for (let k = p; k <= q; k++) { if (Math.abs(k - i) < 2) continue; const d = (x - T.px[k]) ** 2 + (z - T.pz[k]) ** 2; if (d < b) { b = d; m = k; } } if (m >= 0) { r = o; y = T.hy[m]; } }
        const dy = (y - T.hy[i]) / 2 - 0.06, r0 = Math.max(e + 0.1, r - 0.6 - Math.abs(dy) * 1.4), end = [r + 0.15, dy]; vZanki[si][i] = 1; vp[si][i] = [[e, -0.02], [r0, -0.04], end, end, end]; }
      const zid = (i) => vp[si][i][2][1] < -2.6 && !bk[si][i] && !kn[si][i];
      for (let i = 0; i < N;) { if (!zid(i)) { i++; continue; } let j = i; while (j < N && zid(j)) j++; const low = !bk[si][i - 1] && !bk[si][j] || Math.min(...vp[si].slice(i, j).map(v => v[2][1])) > -3.2; if (j - i < 4 && low && [1, 2, 3].some(k => vZanki[si][i - k] || vZanki[si][j - 1 + k])) brezZidu[si].fill(1, i, j); i = j; }
      for (let i = 0; i < N; i++) if (brezZidu[si][i]) { let m = 1; while (m < 5 && !vZanki[si][i - m] && !vZanki[si][i + m]) m++; const e = vZanki[si][i - m] ? i - m : i + m; if (vZanki[si][e]) { const y0 = Math.min(0, vp[si][e][2][1]) - 0.9 * m; vp[si][i] = vp[si][i].map(([o, y]) => [o, Math.max(y, y0)]); } } }   // (that grass goes down gently from the corner)
    const isW0 = (si, i) => (vp[si][i][2][1] < -2.6 && !(wlNo && wlNo[si][i])) || !!(wlOn && wlOn[si][i]);   // (a retaining wall's own section)
    // L.embank: the verge and its bank lie on the ground. The strip and the terrain's 5 m triangles are two surfaces: where the ground is no lower than the ditch
    // the strip has no ditch, and where a triangle still stands through the strip its points rise by as much (the look only: the terrain and the cars stay)
    if (L.embank) [-1, 1].forEach((side, si) => { const q = vp[si];
      const fix = (i) => bk[si][i] || kn[si][i] || q[i][2][1] < -2.6 || isW0(si, i) || SB.mouthV[si][i], at = (i, o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
      for (let i = 0; i < N; i++) if (!fix(i) && q[i][2][1] !== -0.08) { const [x, z] = at(i, q[i][2][0]), g = caGround(x, z) - T.hy[i]; if (g > -0.45) q[i][2][1] = g + 0.04; }
      const top = q.map(p => p.map(([, y], k) => y + (k === 4 ? 0.2 : 0.7)));   // (never more than this)
      const ok = (i) => i >= 0 && i < N - 1 && !(fix(i) && fix(i + 1)) && Math.abs(q[i][2][1] - q[i + 1][2][1]) < 2;   // (the step at a wall's end is no ground)
      let todo = []; for (let i = 0; i < N - 1; i++) if (ok(i)) todo.push(i);
      for (let r = 0; r < 6 && todo.length; r++) { const nx = new Set();
        for (const i of todo) { const j = i + 1, fi = fix(i), fj = fix(j);
          for (let k = 0; k < 4; k++) { const V = [[i, k], [i, k + 1], [j, k + 1], [j, k]], P4 = V.map(([n, c]) => at(n, q[n][c][0])), mv = V.map(([n, c]) => c > 0 && !(n === i ? fi : fj));
            for (let u = 0.2; u < 1; u += 0.3) for (const v of [0, 0.33, 0.67]) { const W = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v];
              let x = 0, z = 0, y = 0, ww = 0; for (let n = 0; n < 4; n++) { x += W[n] * P4[n][0]; z += W[n] * P4[n][1]; y += W[n] * (q[V[n][0]][V[n][1]][1] + T.hy[V[n][0]]); if (mv[n]) ww += W[n] * W[n]; }
              const d = caGround(x, z) + 0.02 - y; if (d <= 0.005 || !ww) continue;
              for (let n = 0; n < 4; n++) if (mv[n] && W[n]) { const [a, c] = V[n], p = q[a][c]; p[1] = Math.min(top[a][c], p[1] + d * W[n] / ww); }
              nx.add(i - 1); nx.add(i); nx.add(j); } } }
        todo = [...nx].filter(ok); } });
    // L.wallRound [m below the road, m along it], Chamarel's: a wall (down to the leg below, or a retaining wall) runs on past its end while the ground
    // behind the barrier lies so far below the road, so many metres at most: one wall round the inside of a hairpin, where else the ditch's outer lip
    // stood as a second, dark face of earth at a corner to the wall. WX[si][i]: 1 where the wall was drawn on so (not with L.embank: its banks first)
    const WX = !L.wallRound || L.embank ? null : [-1, 1].map((side, si) => { const a = new Uint8Array(N), [dep, len] = L.wallRound, m = Math.round(len / T.ds), w0 = (k) => !!bk[si][k] || isW0(si, k);
      const top = (k) => { const o = side * ((side > 0 ? T.br[k] : T.bl[k]) + 0.42); return [T.px[k] + T.nx[k] * o, T.pz[k] + T.nz[k] * o]; }, gapT = (k, j) => { const p = top(k), q = top(j); return Math.hypot(p[0] - q[0], p[1] - q[1]); };
      const low = (k) => { const bar = side > 0 ? T.br[k] : T.bl[k], q = side * (bar + 0.45); return !kn[si][k] && !stubVerge(SB, k, side, w + sw, bar) && caGround(T.px[k] + T.nx[k] * q, T.pz[k] + T.nz[k] * q) - T.hy[k] < -dep; };
      for (let i = 0; i < N; i++) if (w0(i)) for (const d of [-1, 1]) for (let s = 1, k = i + d; s <= m && k >= 0 && k < N && !w0(k) && low(k) && gapT(k, k - d) > 0.8 && k + d >= 0 && k + d < N && gapT(k + d, k) > 0.5; s++, k += d) a[k] = 1;   // (not into the pin of a hairpin, where the barrier's points close up and fold)
      for (let i = 0; i < N; i++) if (!bk[si][i] && isW0(si, i) && low(i)) a[i] = 1;   // (and where the ditch's own depth made a wall of it: the wall's profile there too, not the ditch's lip behind its face)
      for (let i = 0; i < N; i++) if (a[i]) vp[si][i] = vProf(i, side, null, true);
      return a; });
    const isW = (si, k) => isW0(si, k) || !!(WX && WX[si][k]);   // (a retaining wall here: its own section, or the wall drawn on, L.wallRound)
    // the roads of the map that meet this one, for the look only (package Realizem E, World.cesta.stranske; def.stranske, from OpenStreetMap through
    // tools/cesta/izvoz.py): measured here, drawn with the road's chunks and the scenery below; the model, the barrier's line and the cars know nothing
    // of them. A pass is an open road: its edge line is broken at the mouths and the rail opens there. drzava (from the track's name): the country whose rules for the lines
    // are known (World.cesta's CRTE); without it the mouths stay without paint (no stop line, no broken line across)
    const vergeAt = (i, side, d) => { const pr = vp[side > 0 ? 1 : 0][i];   // (the drawn top: the verge, or the terrain's tile where it lies above the ditch, open in a mouth's gap)
      for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) { const o = side * d; return Math.max(lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)), caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]); }
      return -9; };
    const vergeTop = (x, z) => { const q = vrNear(x, z), i = q.i, lt = q.lat, g = caGround(x, z); if (i < 0) return g;   // (the drawn top at a point of the map, between two samples' profiles as the band is drawn: the edge files' tufts stand on it, js/world-chase-bt24.js)
      const f = ((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]) / T.ds, j = clamp(i + (f < 0 ? -1 : 1), 0, N - 1), u = clamp(Math.abs(f), 0, 1), d = Math.abs(lt), A = vp[lt > 0 ? 1 : 0][i], B = vp[lt > 0 ? 1 : 0][j];
      for (let k = 1; k < A.length; k++) { const o1 = lerp(A[k][0], B[k][0], u); if (d > o1) continue; const o0 = lerp(A[k - 1][0], B[k - 1][0], u);
        return Math.max(g, lerp(T.hy[i], T.hy[j], u) + lerp(lerp(A[k - 1][1], B[k - 1][1], u), lerp(A[k][1], B[k][1], u), clamp((d - o0) / (o1 - o0 || 1), 0, 1))); }
      return g; };
    const edgeTone = (i) => { let sd = 1; for (const u of SR.ustja) if (i * T.ds >= u[0] - T.ds && i * T.ds <= u[1] + T.ds) sd = u[2]; const o = sd * w, d = o - T.rl[i]; return (0.8 - 0.12 * Math.exp(-d * d / 5.5)) * (0.96 + 0.08 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5)); };   // (the asphalt's tone at its edge on the mouth's side: shade below)
    const drzava = ((c) => World.cesta && World.cesta.CRTE && World.cesta.CRTE[c] ? c : null)(String(def.name || '').split(',').pop().trim());   // (the country in the track's name, if World.cesta's CRTE knows its lines)
    const SR = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: caGround, rob: vergeAt, ton: MK ? () => 1.45 : edgeTone, odprta: true, drzava: drzava || undefined, barva: drzava ? undefined : false }) : null;
    const naSR = (x, z) => (!!SR || !!L.scRoom) && excluded(x, z, 2), off = SR || L.scRoom || L.noCrag || L.kraki ? new GB() : null, noR = (x, z) => !!L.noRockLC && L.noRockLC.includes(vrLC(x, z)); const offR = L.noRockLC ? out.root.userData.brezSkal = new GB() : null, noRg = (x, z, g) => { if (!noR(x, z)) return null; (g || scen.get(x, z)).skala = 1; return offR; };   // (offR: the rocks left out, L.noRockLC; never drawn, World.life still keeps its herds and glades off their places, so the woods round them stay)
    let nStb = 0, nStop = 0;   // (what stands in a side road's circle is still drawn, into off, never shown: the random sequence behind it stays; L.scRoom: a look's own side roads, Llogara's; L.noCrag: where none of the crags' blocks may reach, Porto Moniz'; L.noRockLC: the land cover on which a look has no rocks, Canaries' grass and forest: noR, drawn into off too; noRg marks the chunk the rock would have filled: skala, the look plants by it as before)
    if (SR) { out.cestaRob = (out.cestaRob || []).concat(SR.ustja); for (const k of SR.krogi) exclPush(k[0], k[1], k[2]).sc = 1; out.stranske = SR.n; lMat.userData.crte = 1; }
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a; if (t < 1e-4) return Pt(a, o, y); const p = Pt(a, o, y), q = Pt(a + 1, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    const flat3 = (q) => q[1][1] > -0.3 && q[3][1] > -0.3 && q[3][0] > q[1][0] + 0.1 && Math.abs(q[2][1] - q[1][1] - (q[3][1] - q[1][1]) * (q[2][0] - q[1][0]) / (q[3][0] - q[1][0])) < 0.03;   // (L.bankS: a section whose point 2 lies on the line from 1 to 3)
    const bankNS = (i, si) => { const side = si ? 1 : -1, at = (m, k) => Pt(m, side * vp[si][m][k][0], vp[si][m][k][1]), i0 = Math.max(0, i - 2), i1 = Math.min(N - 1, i + 2), p = at(i0, 2), q = at(i1, 2), t = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], d = [0, 0, 0];   // (L.bankS: the bank's light over five sections, so its facets do not show as triangles)
      for (let m = i0; m <= i1; m++) { if (bk[si][m]) continue; const u = at(m, 2), v = at(m, 4); for (let c = 0; c < 3; c++) d[c] += v[c] - u[c]; }
      const n = [t[1] * d[2] - t[2] * d[1], t[2] * d[0] - t[0] * d[2], t[0] * d[1] - t[1] * d[0]], l = Math.hypot(n[0], n[1], n[2]); if (l < 1e-6) return [0, 1, 0]; const f = (n[1] < 0 ? -1 : 1) / l; return n.map(v => v * f); };
    // L.vergeN (Šipka): the verge is lit as the terrain where it runs into it (within 6 cm of its triangles: their light; 0.5 m above or below: its own), so no
    // pale patches with straight edges show where the two surfaces cross. Per section and point: the terrain's normal and how much of it
    const vergeN = L.vergeN ? [-1, 1].map((side, si) => vp[si].map((q, i) => (bk[si][i] || kn[si][i] || q[2][1] < -2.6 ? null : q.map(([o, y], k) => { if (!k) return null;
      const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, f = 1 - sstep(0.06, 0.5, Math.abs(T.hy[i] + y - caGround(x, z))); if (f <= 0) return null;
      const gx = (caGround(x + 4, z) - caGround(x - 4, z)) / 8, gz = (caGround(x, z + 4) - caGround(x, z - 4)) / 8, l = Math.hypot(gx, 1, gz); return [-gx / l, 1 / l, -gz / l, f]; })))) : null;
    const hairS = (def.curves || []).map(([d]) => sStart + d);
    let wallG = null, wallMat = null;   // (the walls' masonry: one mesh, finished after the stone parapets where there are any)
    const FB = KN.length ? { gr: new GB(true), gl: new GB(), gs: new GB(true), gv: new GB(true), gw: new GB(true) } : null;   // (the bridges' deck, verges, masonry and parapets: their own meshes, they fade)
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;
      const shade = (i, o) => { const rl = (T.gl || T.rl)[i]; let k = 0.84 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5.5); if (Math.abs(o) > w * 0.88) k -= 0.04; k *= 0.96 + 0.08 * P.n2(T.px[i] * 0.5 + o, T.pz[i] * 0.5); return [k, k, k * 1.02]; };
      const wht = [0.95, 0.95, 0.92], gc = L.shoulder;
      // L.deckTone (Bâlea): how much of the bridge's deck a sample's verge is: 1 on it, over 10 m to 0 past its ends (the colour only)
      const deckT = L.deckTone ? new Float32Array(N) : null; if (deckT) { const m = Math.round(10 / T.ds);
        for (let i = 0; i < N; i++) if (kn[0][i]) for (let j = Math.max(0, i - m); j <= Math.min(N - 1, i + m); j++) deckT[j] = Math.max(deckT[j], 1 - Math.abs(j - i) / (m + 1)); }
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (deckT && k < 2 && !(k === 1 && bk[si][i])) { const m = deckT[i]; if (m > 0) {   // (L.deckTone: the bridge's verge is the verge beside it, a little greyer in patches, and that runs out past the bridge's ends)
            const g = plCol(x, z, T.hy[i] + y, 1, 0, Math.max(0, o - bar), 0), n = P.n6(x * 1.7, z * 1.7), t = L.deckTone * sstep(0.12, 0.75, m * (0.55 + 0.9 * n)); return [lerp(g[0], 0.58, t), lerp(g[1], 0.56, t), lerp(g[2], 0.5, t)]; } }
          if (kn[si][i] && k === 0) { const q = 0.92 + 0.1 * rpHash(i >> 1, 45 + si); return [0.6 * q, 0.58 * q, 0.54 * q]; }   // (the bridge's paved verge)
          const wl = isW(si, i) && !(brezZidu && brezZidu[si][i]) || bk[si][i] && !(vZanki && vZanki[si][i]) || kn[si][i]; if (wl && (k === 2 || k === 1 && !L.vergeSoft)) { const q = 0.9 + 0.14 * rpHash(i >> 1, 43 + si); return k === 1 ? [0.62 * q, 0.6 * q, 0.56 * q] : [0.47 * q, 0.45 * q, 0.42 * q]; }   // (the wall's coping, its stones)
          if (k === 4 || (L.vergeFlat && k === 3)) return plGCol(x, z);   // (L.vergeFlat: the ground's colour from 1.15 m past the barrier's line: where the terrain comes through, no edge of another colour)
          const sl = k === 2 ? caSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl); return plCol(x, z, T.hy[i] + y, 1 / l, 0, Math.max(0, o - bar), 0).slice(); })); } return a; });
      // the retaining walls (between the legs and wherever the ground drops away under the barrier): one mesh of masonry for the whole road, the
      // stones' picture on 3.5 m along the road and up the face, a little lighter at the coping and darker and damper at the foot
      const gW = new GB(true), wMat2 = new THREE.MeshLambertMaterial({ map: plWallTex(), vertexColors: true }); out.ownTex.push(wMat2.map);
      const wallQ = (i, j, ti, bi, tj, bj, side, gq) => { const si = side > 0 ? 1 : 0, s0 = i * T.ds / 3.5, s1 = j * T.ds / 3.5, a = Pt(i, side * ti[0], ti[1]), b = Pt(i, side * bi[0], bi[1]), c = Pt(j, side * bj[0], bj[1]), d = Pt(j, side * tj[0], tj[1]);
        const q = (k) => 0.92 + 0.12 * rpHash(k >> 2, 47 + si), top = [1.38 * q(i), 1.36 * q(i), 1.32 * q(i)], foot = [1.05 * q(i), 1.04 * q(i), 1.0 * q(i)], topj = [1.38 * q(j), 1.36 * q(j), 1.32 * q(j)], footj = [1.05 * q(j), 1.04 * q(j), 1.0 * q(j)];
        (gq || gW).quadO(a, b, c, d, null, Pt(i, side * (ti[0] - 3), (ti[1] + bi[1]) / 2), [[s0, a[1] / 3.5], [s0, b[1] / 3.5], [s1, c[1] / 3.5], [s1, d[1] / 3.5]], [top, foot, footj, topj]); };
      // (L.vergeSoft: a wall that reaches such a corner runs on along the barrier to the corner itself, its foot rising to the bank between the legs; kon: the samples it passes, without a wall or a bank of their own)
      const kon = zanka ? [new Uint8Array(N), new Uint8Array(N)] : null;
      if (zanka) for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br : T.bl;
        for (const [p, q, x, z, yp, yq] of vogal[si]) for (const [e, dir, y] of [[p, -1, yp], [q, 1, yq]]) {
          const foot = (i) => bk[si][i] ? bk[si][i].p[1][1] : vp[si][i][2][1]; let s = e; while (Math.abs(s - e) < 6 && s > 0 && s < N - 1 && !((bk[si][s] ? foot(s) < -1.5 : foot(s) < -2.6) && !brezZidu[si][s] && !kn[si][s] && !vZanki[si][s])) s += dir;   // (from a real wall only: a slope without one gets no end of a wall)
          if (Math.abs(s - e) >= 6 || s <= 0 || s >= N - 1 || kon[si][s]) continue;
          const at = (i) => { const o = bar[i] + 0.42, c = Pt(i, side * o, -0.08); return [c[0], c[1], c[2], Pt(i, side * (o - 3), -1)]; }, L1 = []; for (let i = s; i !== e - dir; i -= dir) L1.push(at(i)); L1.push([x, y - 0.08, z, L1[L1.length - 1][3]]);
          const D = [0]; for (let k = 1; k < L1.length; k++) D.push(D[k - 1] + Math.hypot(L1[k][0] - L1[k - 1][0], L1[k][2] - L1[k - 1][2])); const len = D[D.length - 1]; if (len < 0.1 || len > 16) continue;
          const f0 = T.hy[s] + foot(s), f1 = Math.min(y - 0.1, (yp + yq) / 2 - 0.3), fy = (k) => lerp(f0, f1, D[k] / len), u = (k) => (s * T.ds + D[k]) / 3.5, tC = [1.32, 1.3, 1.26], fC = [1.02, 1.01, 0.97];
          for (let i = s - dir; i !== e - dir; i -= dir) if (i !== s) kon[si][i] = 1;
          for (let k = 0; k + 1 < L1.length; k++) { const a = L1[k], d = L1[k + 1], b = [a[0], fy(k), a[2]], c = [d[0], fy(k + 1), d[2]]; gW.quadO(a.slice(0, 3), b, c, d.slice(0, 3), null, a[3], [[u(k), a[1] / 3.5], [u(k), b[1] / 3.5], [u(k + 1), c[1] / 3.5], [u(k + 1), d[1] / 3.5]], [tC, fC, fC, tC]); } } }
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      // where a retaining wall ends (the next sample k has none): it runs on to k in its own shape, down to the ground there, and stops square, its end closed
      // against that sample's verge; the frozen tracks and L.embank's keep the slanted end
      const zar = !!(def.test || def.pending), konec = (k, side) => { const q = vp[side > 0 ? 1 : 0][k], bar = side > 0 ? T.br[k] : T.bl[k]; if (zar || ebAt(k) || Math.abs(q[2][0] - bar - 0.45) > 0.01) return null;
        const g = (o) => caGround(T.px[k] + T.nx[k] * side * o, T.pz[k] + T.nz[k] * side * o) - T.hy[k]; return [q[0], [bar + 0.3, -0.04], [bar + 0.42, Math.min(g(bar + 0.42) - 0.08, q[2][1])], [bar + 1.15, Math.min(g(bar + 1.15) + 0.03, q[3][1])], q[4]]; };
      const celo = (k, side, e, d) => { const q = vp[side > 0 ? 1 : 0][k], P3 = (p) => Pt(k, side * p[0], p[1]), c = [1.2, 1.18, 1.14], h = T.hd[k], m = P3([e[2][0], -1]), at = (s) => [m[0] + Math.sin(h) * s, m[1], m[2] + Math.cos(h) * s];
        const F = (p, s) => { const v = p.map(P3); gW.quadO(v[0], v[1], v[2], v[3], null, at(s), p.map(a => [a[0] / 3.5, a[1] / 3.5]), [c, c, c, c]); };
        F([q[2], q[3], e[3], e[2]], d); F([q[3], q[4], q[4], e[3]], d); F([q[1], e[1], [e[2][0], -0.04], q[2]], -d); };
      const dno = (p) => zar ? p : [p[0], p[1] - 0.5];   // (the wall's foot 0.6 m under the ground: the drawn terrain is coarser than its measure)
      const upN = (i) => { const a = Math.max(0, i - 1), b = Math.min(N - 1, i + 1), g = (T.hy[b] - T.hy[a]) / ((b - a) * T.ds), l = Math.hypot(1, g); return [-g * T.tx[i] / l, 1 / l, -g * T.tz[i] / l]; };   // (the road's own up, with its climb)
      const bankN = (i, side, b) => { const h = b[0][1] - b[1][1], o = b[1][0] - b[0][0], l = Math.hypot(h, o) || 1; return [T.nx[i] * side * h / l, o / l, T.nz[i] * side * h / l]; };   // (out from a bank [[offset, height] top, toe], square to its slope)
      const under = (a, b, c, d) => [(a[0] + c[0]) / 2, Math.min(a[1], b[1], c[1], d[1]) - 5, (a[2] + c[2]) / 2];   // (GB.quadUp's point below)
      // L.noCentre: the stretches without the centre line, m after the start line: a number (up to there: Izoard) or [[s0, s1], ...] (Šipka's old
      // road past the pass: OSM's service road, no lanes)
      const noC = typeof L.noCentre === 'number' ? [[-Infinity, L.noCentre]] : L.noCentre || [];
      // L.bkFine (Bâlea): the bank under a low wall in seven rows instead of three: its shape and its patches of rock and scrub come from a noise over the
      // face (along it and down it, no steps from section to section), its light from the face's own slope across the sections, and the grit lies on it at its real
      // length both ways. The top and the toe stay the bank's own points
      const BR = 6, bkF = L.bkFine ? [-1, 1].map((side, si) => {
        const E = new Array(N).fill(null), F = new Array(N).fill(null), sm = Math.round(6 / T.ds), rc = L.rockCols, sh = L.bkGrass || L.shrub;
        const own = (k) => bk[si][k] && (bk[si][k].bank || [bk[si][k].p[1], bk[si][k].p[1]]);
        for (let k = 0; k < N; k++) { if (bk[si][k]) { if (bk[si][k].bank || (k && bk[si][k - 1] && bk[si][k - 1].bank) || (k < N - 1 && bk[si][k + 1] && bk[si][k + 1].bank)) E[k] = own(k); continue; }
          const ob = [k - 1, k + 1].map(q => bk[si][q]).find(q => q && q.bank); if (!ob) continue;   // (past the bank's end: the neighbour's shape from this barrier)
          const d = (side > 0 ? T.br[k] : T.bl[k]) + 0.42 - ob.p[0][0]; E[k] = ob.bank.map(q => [q[0] + d, q[1]]); }
        let u = 0;
        for (let k = 0; k < N; k++) { const e = E[k]; if (!e) continue; const [t, f] = e; let so = 0, sy = 0, n = 0;
          for (let q = Math.max(0, k - sm); q <= Math.min(N - 1, k + sm); q++) if (E[q]) { const w = sm + 1 - Math.abs(q - k); so += (E[q][1][0] - E[q][0][0]) * w; sy += (E[q][1][1] - E[q][0][1]) * w; n += w; }
          so /= n; sy /= n; const R = []; let last = t[0];
          for (let r = 0; r <= BR; r++) { const v = r / BR; let o = t[0], y = t[1];
            if (r === BR) { o = f[0]; y = f[1]; }
            else if (r) { const l = lerp(so, f[0] - t[0], v * v), h = lerp(sy, f[1] - t[1], v * v); y = t[1] + h * v;   // (a smooth line between the sections, at the toe the bank's own point)
              o = t[0] + l * v + Math.sin(v * Math.PI) * (0.35 + 1.5 * (P.n6(k * T.ds, y * 1.6 + 200 * si) - 0.5)); o = Math.max(last, Math.min(o, lerp(last, f[0] - 0.05, 0.75))); }
            last = o; R.push(Pt(k, side * o, y)); }
          const M = R[BR >> 1], pr = k && F[k - 1] ? F[k - 1].R[BR >> 1] : null; if (pr) u += Math.hypot(M[0] - pr[0], M[1] - pr[1], M[2] - pr[2]);
          let len = 0; const uv = [], col = [];
          for (let r = 0; r <= BR; r++) { const p = R[r], v = r / BR; if (r) len += Math.hypot(p[0] - R[r - 1][0], p[1] - R[r - 1][1], p[2] - R[r - 1][2]);
            uv.push([u / 4, len / 4]);
            const a = P.n6(u * 0.8, len * 1.1 + 90 + 300 * si), b = P.n4(u, len * 1.5 + 40 + 300 * si), c = P.n6(u * 2.1 + 70, len * 2.3 + 300 * si), z = sstep(0.55, 0.8, 0.6 * a + 0.4 * b), m = lerp(0.25, 0.92, 1 - z), dk = lerp(0.96, 0.74, v) * (0.9 + 0.2 * c);
            col.push([0, 1, 2].map(q => lerp(lerp(rc[0][q], rc[3][q], b), sh[q], m) * dk)); }
          F[k] = { R, uv, col, N: null }; }
        for (let k = 0; k < N; k++) if (F[k]) { const A = (k && F[k - 1] || F[k]).R, B = (k < N - 1 && F[k + 1] || F[k]).R, C = F[k].R, ox = T.nx[k] * side, oz = T.nz[k] * side;
          F[k].N = C.map((_, r) => { const a = B[r], b = A[r], c = C[Math.min(BR, r + 1)], d = C[Math.max(0, r - 1)], ax = a[0] - b[0], ay = a[1] - b[1], az = a[2] - b[2], dx = c[0] - d[0], dy = c[1] - d[1], dz = c[2] - d[2];
            let x = ay * dz - az * dy, y = az * dx - ax * dz, z = ax * dy - ay * dx, l = Math.hypot(x, y, z); if (l < 1e-6) return [ox * 0.8, 0.6, oz * 0.8]; if (x * ox + z * oz + 0.3 * y < 0) l = -l; return [x / l, y / l, z / l]; }); }   // (away from the road)
        return F; }) : null;
      const bankFine = (gv, si, i, j) => { const A = bkF[si][i], B = bkF[si][j];
        for (let r = 0; r < BR; r++) for (const V of [[[A, r], [A, r + 1], [B, r + 1]], [[A, r], [B, r + 1], [B, r]]]) { const [a, b, c] = V.map(([f, q]) => f.R[q]);
          const n = V[0][0].N[V[0][1]], ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2];
          if ((uy * wz - uz * wy) * n[0] + (uz * wx - ux * wz) * n[1] + (ux * wy - uy * wx) * n[2] < 0) V.reverse();   // (wound to face away from the road, where it is near upright too)
          const q = (n, w) => V[n][0][w][V[n][1]]; gv.tri(q(0, 'R'), q(1, 'R'), q(2, 'R'), q(0, 'col'), q(1, 'col'), q(2, 'col'), q(0, 'uv'), q(1, 'uv'), q(2, 'uv'));
          const at = gv.N.length - 9; for (let n = 0; n < 3; n++) { const m = q(n, 'N'); for (let c = 0; c < 3; c++) gv.N[at + n * 3 + c] = m[c]; } } };
      const solid = (s) => hairS.some(h => Math.abs(s - h) < L.solidNear) || s < sStart + 20 || s > sFin - 10;
      // (the gravel: darker and packed in the two wheel tracks along the line, the loose stones lighter at the edges, damp patches; over L.gravel's tint)
      const shadeA = shade, gt = L.gravel || [1, 1, 1], shadeM = (i, o) => { const rl = (T.gl || T.rl)[i], rut = Math.exp(-((o - rl) * (o - rl)) / 7.5);
        const pat = 0.94 + 0.08 * Math.sin(i * 0.071 + o * 0.35) * Math.sin(i * 0.023 + 1.3) + 0.05 * Math.sin(i * 0.53 + o * 1.1), damp = Math.max(0, Math.sin(i * 0.047 + 0.6) * Math.sin(i * 0.019 + o * 0.21) - 0.72) * 1.6;
        const k = pat * (1.05 - 0.3 * rut) * (1 - damp * 0.35) * (1 + 0.07 * sstep(w - 1.6, w, Math.abs(o)));
        return [gt[0] * k * (1 + 0.05 * rut), gt[1] * k * (1 - 0.015 * rut), gt[2] * k * (1 - 0.08 * rut)]; };
      const shadeR = MK ? shadeM : shadeA;
      const osmR = PRESEK && L.osmBrezSred && L.osmBrezSred[PRESEK], brezSred = (s) => !!osmR && osmR.some(r => s > sStart + r[0] * (sFin - sStart) && s < sStart + r[1] * (sFin - sStart));
      const rK = L.roadK || 1;   // (L.roadK: the asphalt, its lines and the shoulder in chunks of rK road chunks, fewer draws; the verge, heavier, stays at one)
      let gr0, gl0, gs0;
      const lines = MK ? 0 : L.lines ?? 2;   // (L.lines: the painted lines: 2 edge and centre (default), 1 edge only, 0 none, a road without markings; the start, finish and checkpoint lines stay)
      // L.bkSmooth: where a wall or a bank to the leg below ends, the next sample its last one: beside a drop over open ground (a wall, or a verge a metre down or more) the verge's wall and the
      // ground at its foot run on behind the bank (vEnd, not a fin from its foot up to the coping), and the bank runs out into that wall or the ground (with L.vergeSoft, Trebević, kon and tz below close that end)
      const wlE = (si, i, j) => !!L.bkSmooth && !zanka && !!bk[si][i] !== !!bk[si][j] && !kn[si][i] && !kn[si][j] && vp[si][bk[si][i] ? j : i][2][1] < -1;
      const vEnd = (i, side) => { const q = vp[side > 0 ? 1 : 0][i], b = q[2][0], g = (o) => caGround(T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o) - T.hy[i]; return [q[0], q[1], [b, g(b) - 0.08], [b + 0.73, g(b + 0.73) + 0.03], [b + 1.48, g(b + 1.48) + 0.03]]; };
      const fold = (b, c, i, j) => ((c[0] - b[0]) * (T.tx[i] + T.tx[j]) + (c[2] - b[2]) * (T.tz[i] + T.tz[j])) / 2 / T.ds, sunk = (p) => p[1] < caGround(p[0], p[2]) + 0.06;   // (how much of the road's step is left at b..c; a point no higher than the ground)
      for (let c0 = 0, RC = L.roadChunk || 60; c0 < N - 1; c0 += RC) {   // (L.roadChunk: longer chunks, fewer draw calls)
        if (c0 % (RC * rK) === 0) { gr0 = new GB(true); gl0 = new GB(); gs0 = new GB(true); }
        const gv0 = new GB(true);
        if (SR && !MK) { const cE = Math.min(c0 + RC, N - 1);   // (with side roads: the white edge lines open at their mouths, then broken across them where the rules say so)
          for (const si of [0, 1]) { const o0 = si ? w - 0.45 : -(w - 0.3), o1 = si ? w - 0.3 : -(w - 0.45);
            for (const run of SR.tek(si, 2, c0, cE)) for (let k = 0; k + 1 < run.length; k++) { const f0 = run[k], f1 = run[k + 1], g = FB && fadeI[Math.floor(f0)] ? FB.gl : gl0;
              g.quadUp(PtF(f0, o0, 0.036), PtF(f0, o1, 0.036), PtF(f1, o1, 0.036), PtF(f1, o0, 0.036), [wht, wht, wht, wht]); } }
          if (drzava) for (const [f0, f1, sd] of SR.prekinjena(c0, Math.min(c0 + RC, N))) { const o0 = sd > 0 ? w - 0.45 : -(w - 0.3), o1 = sd > 0 ? w - 0.3 : -(w - 0.45);
            gl0.quadUp(PtF(f0, o0, 0.036), PtF(f0, o1, 0.036), PtF(f1, o1, 0.036), PtF(f1, o0, 0.036), [wht, wht, wht, wht]); } }
        for (let i = c0; i < Math.min(c0 + RC, N - 1); i++) {
          const fb = FB && fadeI[i], gr = fb ? FB.gr : gr0, gl = fb ? FB.gl : gl0, gs = fb ? FB.gs : gs0, gv = fb ? FB.gv : gv0;
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, s0 = i * T.ds / 6, s1 = j * T.ds / 6;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shadeR(i, o0), shadeR(i, o1), shadeR(j, o1), shadeR(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          if (!SR && lines) for (const [o0a, o1a, ec] of [[-(w - 0.3), -(w - 0.45), L.edgeL || wht], [w - 0.45, w - 0.3, wht]]) for (const [o0, o1] of L.mouthLine ? (SB.edgeOn(o0a > 0 ? 1 : 0, i, j) ? [[o0a, o1a]] : []) : SB.edges(i, j, [[o0a, o1a]])) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [ec, ec, ec, ec]);   // (SB: the six passes' side roads; L.mouthLine, Šipka: open on the mouth's own side; SR: def.stranske elsewhere)
          if (lines > 1) { const sm = (i + 0.5) * T.ds, ph = ((sm % (L.dash[0] + L.dash[1])) + (L.dash[0] + L.dash[1])) % (L.dash[0] + L.dash[1]);
            if (!noC.some(([a, b]) => sm >= sStart + a && sm < sStart + b) && !brezSred(sm) && (solid(sm) || ph < L.dash[0])) gl.quadUp(Pt(i, -0.07, 0.036), Pt(i, 0.07, 0.036), Pt(j, 0.07, 0.036), Pt(j, -0.07, 0.036), [L.centre, L.centre, L.centre, L.centre]); }
          for (const [a, b, sd, off, wd, on, gap] of L.cycle || []) {   // (the cycle lane's broken line: [from, to (m after the start line), side, m from the edge line, its width, dash, gap])
            const m0 = Math.max(i * T.ds, sStart + a), m1 = Math.min(j * T.ds, sStart + b), q = on + gap, oc = sd * (w - 0.45 - off), oa = oc - wd / 2, ob = oc + wd / 2;
            for (let k = Math.floor(m0 / q); k * q < m1; k++) { const f0 = Math.max(m0, k * q) / T.ds, f1 = Math.min(m1, k * q + on) / T.ds;
              if (f1 - f0 > 1e-3) gl.quadUp(PtF(f0, oa, 0.036), PtF(f0, ob, 0.036), PtF(f1, ob, 0.036), PtF(f1, oa, 0.036), [wht, wht, wht, wht]); } }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], we = wlE(si, i, j), zi = isW(si, i), zj = isW(si, j), pri = zanka && [i, j].some(k => vZanki[si][k] || brezZidu[si][k] || kon[si][k]);
            const zv = zi !== zj && !pri && !bk[si][i] && !bk[si][j] && !kn[si][i] && !kn[si][j] ? konec(zi ? j : i, side) : null;   // (zv: a wall's end; at L.vergeSoft's corners the wall runs on along the barrier instead)
            const qi = zv && zj ? zv : we && bk[si][i] ? vEnd(i, side) : vp[si][i], qj = zv && zi ? zv : we && bk[si][j] ? vEnd(j, side) : vp[si][j]; if (zv) celo(zi ? j : i, side, zv, zi ? -1 : 1);
            const hc = Math.hypot(T.px[j] - T.px[i], T.pz[j] - T.pz[i]) || 1, ozek = (o0, o1) => !zar && ((T.px[j] + T.nx[j] * side * o1 - T.px[i] - T.nx[i] * side * o0) * (T.px[j] - T.px[i]) + (T.pz[j] + T.nz[j] * side * o1 - T.pz[i] - T.nz[i] * side * o0) * (T.pz[j] - T.pz[i])) / hc / hc < 0.35;   // (the sections meet or cross at this offset: a hairpin's inside)
            const A = Pt(i, side * w, 0.012), B = Pt(i, side * (w + sw), -0.02), C = Pt(j, side * (w + sw), -0.02), D = Pt(j, side * w, 0.012), ei = L.shoulderAt ? L.shoulderAt(i, side) : 1, ej = L.shoulderAt ? L.shoulderAt(j, side) : 1;   // (a pass's own shoulder, Chamarel: how bare the earth is here, 0 to 1; grass, the verge's own, where it is not)
            if (ei + ej > 1) { const gi = ei < 1 ? gc.map((v, q) => lerp(ci[0][q], v, 0.5 + 0.5 * ei)) : gc, gj = ej < 1 ? gc.map((v, q) => lerp(cj[0][q], v, 0.5 + 0.5 * ej)) : gc; gs.quadUp(A, B, C, D, [gi, gi, gj, gj], [[0, s0], [sw / 4, s0], [sw / 4, s1], [0, s1]]); }
            else gv.quadUp(A, B, C, D, [ci[0], ci[0], cj[0], cj[0]], [wuv(A), wuv(B), wuv(C), wuv(D)]);
            const zk = zanka && (vZanki[si][i] || vZanki[si][j]), bz = zanka && (brezZidu[si][i] || brezZidu[si][j]), kz = zanka && (kon[si][i] || kon[si][j] || zk && [i - 1, i, j, j + 1].some(k => k > 0 && (kon[si][k] || bk[si][k])));
            const tz = kz || zanka && !bk[si][i] !== !bk[si][j] && Math.min(qi[2][1], qj[2][1]) < -1;   // (the step between such a wall and the slope beside it: the wall's end closes it)
            const ob = (q) => tz && q[2][1] < -1 ? q[1] : q[2];   // (above such a wall the grass ends at its coping)
            // (L.bkEnd: between a bank's last section and a deep wall's first only the coping goes on, to nothing, and the last piece of the wall ends on the next one's edge; the strips at that wall's foot rose to the coping as a pale blade)
            const konB = L.bkEnd && !kn[si][i] && !kn[si][j] && !bk[si][i] !== !bk[si][j] && (bk[si][i] ? qj : qi)[2][1] < -0.6, cop = (q, b) => konB ? [q[0], q[1], b ? q[2] : q[1]] : q, wi = cop(qi, bk[si][i]), wj = cop(qj, bk[si][j]);
            const bi = bk[si][i], bj = bk[si][j];
            for (let k = 0; k < 4; k++) { if ((zk || tz || konB) && k > 1) break; if (k > 1 && bk[si][i] && bk[si][j] && bankS(i) && bankS(j)) break;   // (L.bankS: at a wall those two strips have no width)
              const e1 = k === 1 && bankS(i) && bankS(j) && flat3(qi) && flat3(qj) ? 3 : k + 1;   // (L.bankS: the level verge's two middle strips as one)
              const qb = k === 1 && e1 === 2 ? ob(wi) : wi[e1], qc = k === 1 && e1 === 2 ? ob(wj) : wj[e1], a = Pt(i, side * wi[k][0], wi[k][1]), b = Pt(i, side * qb[0], qb[1]), c = Pt(j, side * qc[0], qc[1]), d = Pt(j, side * wj[k][0], wj[k][1]);
              if (L.pinWall && k > 1 && (tip[si][i] === -1 || bi) && (tip[si][j] === -1 || bj) && !(bi && bj) && Math.min(qi[4][1], qj[4][1]) < -0.8) {   // (L.pinWall: where the ground falls away at a hairpin's pin, tip -1, the drop under the verge's edge in the wall's own masonry, not the grass hung down it; beside a wall's end the wall below covers it)
                if (k === 2 && !bi && !bj) { const u = Pt(i, side * qi[2][0], 0), v = Pt(j, side * qj[2][0], 0), tx = T.px[j] - T.px[i], tz = T.pz[j] - T.pz[i];
                  if ((v[0] - u[0]) * tx + (v[2] - u[2]) * tz > 0.15 * (tx * tx + tz * tz)) wallQ(i, j, qi[2], qi[4], qj[2], qj[4], side); }   // (not where the verge's edge crowds or turns back at the pin)
                continue; }
              const st = zanka && k === 1 && Math.min(qb[1], qc[1]) < -1.5, uv = (p, m) => st ? [m * T.ds / 10, p[1] / 10] : wuv(p);   // (L.vergeSoft: a steep grass bank's picture runs down it, not in stripes)
              if (WX && !we && k > 0 && !bk[si][i] !== !bk[si][j] && isW(si, bk[si][i] ? j : i)) {   // (L.wallRound: where the wall drawn on meets the wall down to the leg below, the coping alone
                // (that wall's end piece is the face here): else the ground behind this wall's foot was joined to that wall's top, a blade of earth standing before the two)
                if (k === 1) { const b2 = bk[si][i] ? b : Pt(i, side * qi[2][0], -0.08), c2 = bk[si][j] ? c : Pt(j, side * qj[2][0], -0.08); gv.quadUp(a, b2, c2, d, [ci[1], ci[2], cj[2], cj[1]], [wuv(a), wuv(b2), wuv(c2), wuv(d)]); }
                continue; }
              if (k === 1 && !zk && !bz && !tz && (isW(si, i) || isW(si, j)) && (we ? isW(si, bk[si][i] ? j : i) : !bk[si][i] && !bk[si][j]) && !kn[si][i] && !kn[si][j]) { if (!(L.bkSmooth && fold(a, d, i, j) <= 0 && fold(b, c, i, j) <= 0)) wallQ(i, j, qi[1], dno(qi[2]), qj[1], dno(qj[2]), side); }   // (the wall's face: out, towards the slope below; not where it is folded back on itself)
              else if (L.bkSmooth && k > 1 && fold(b, c, i, j) < (sunk(a) && sunk(d) ? 0.45 : 0)) continue;   // (past the ditch or a wall's foot, where a hairpin's inner side is folded back on itself: the ground alone)
              else if (GLB && (k < 2 || (L.bkSmooth && fold(b, c, i, j) < 0.85))) { const ni = upN(i), nj = upN(j); gv.quadON(a, b, c, d, ni, ni, nj, nj, under(a, b, c, d), ci[k], ci[e1], cj[e1], cj[k], [uv(a, i), uv(b, i), uv(c, j), uv(d, j)]); }   // (the verge lit as the smooth surface it is: at a hairpin's inner barrier its triangles are slivers, tilted by the climb, dark rays when lit each on its own)
              else gv.quadUp(a, b, c, d, [ci[k], ci[e1], cj[e1], cj[k]], [uv(a, i), uv(b, i), uv(c, j), uv(d, j)]);
              if (k < 2 && (ebAt(i) || (L.kraki && (tip[si][i] !== null || bi)) || L.vergeSoft || L.bkEnd || !GLB && k === 0 && ozek(qb[0], qc[0]))) { const h = Math.hypot(T.px[j] - T.px[i], T.pz[j] - T.pz[i]) || 1, gy = (T.hy[j] - T.hy[i]) / h, l = Math.hypot(gy, 1), n = [-gy * (T.px[j] - T.px[i]) / h / l, 1 / l, -gy * (T.pz[j] - T.pz[i]) / h / l]; for (let q = gv.N.length - 18; q < gv.N.length; q++) gv.N[q] = n[q % 3]; }   // (the verge is lit as the road beside it: at a hairpin's pin its narrow inner triangles are steep; L.vergeSoft, Trebević: that alone, and the grass right up to a wall's coping)
              if (k > 1 && bankS(i)) { const ni = bankNS(i, si), nj = bankNS(j, si), q0 = gv.N.length - 18; for (let v = q0; v < q0 + 18; v += 3) { const x = gv.P[v], z = gv.P[v + 2], n = (x === a[0] && z === a[2]) || (x === b[0] && z === b[2]) ? ni : nj; for (let c = 0; c < 3; c++) gv.N[v + c] = n[c]; } }
              if (vergeN && vergeN[si][i] && vergeN[si][j]) { const R = [[a, vergeN[si][i][k]], [b, vergeN[si][i][e1]], [c, vergeN[si][j][e1]], [d, vergeN[si][j][k]]];
                for (let v = gv.N.length - 18; v < gv.N.length; v += 3) { const r = R.find(([p]) => p[0] === gv.P[v] && p[1] === gv.P[v + 1] && p[2] === gv.P[v + 2]), t = r && r[1]; if (!t) continue; let l = 0;
                  for (let m = 0; m < 3; m++) l += (gv.N[v + m] = lerp(gv.N[v + m], t[m], t[3])) ** 2; l = Math.sqrt(l) || 1; for (let m = 0; m < 3; m++) gv.N[v + m] /= l; } }
              if (e1 === 3) k = Math.max(k, 2); }
            const bEnd = (k, o) => caGround(T.px[k] + T.nx[k] * side * o, T.pz[k] + T.nz[k] * side * o) - T.hy[k] - 0.2;   // (L.bkEnd, Sa Calobra's: past its last piece a wall and its bank run down into the ground there; their open end stood out of the slope as a hollow wedge)
            if ((bi || bj) && !zk && !kz) { const pe = (k, d) => { if (konB) return [vp[si][k][1], vp[si][k][2]]; const o = (side > 0 ? T.br[k] : T.bl[k]) + 0.42; if (L.bkEnd) d = Math.min(d, bEnd(k, o)); return [[o, -0.08], [o - 0.05 * d, d]]; }, pi = bi ? bi.p : pe(i, bj.p[1][1]), pj = bj ? bj.p : pe(j, bi.p[1][1]); wallQ(i, j, pi[0], pi[1], pj[0], pj[1], side); }   // (a wall down to the leg below; at its ends down to that depth too)
            if (bkF && bkF[si][i] && bkF[si][j]) bankFine(gv, si, i, j);
            else if (!kz && ((bi && bi.bank) || (bj && bj.bank))) {   // (the bank under a low wall: rock and scrub, darker at its toe; at its ends the same shape from this barrier)
              const bOf = (b, k, ob) => { if (b) return b.bank || [b.p[1], b.p[1]]; const o = (side > 0 ? T.br[k] : T.bl[k]) + 0.42, d = o - ob.p[0][0]; return [[ob.bank[0][0] + d, ob.bank[0][1]], [ob.bank[1][0] + d, ob.bank[1][1]]]; };
              // three rows down the bank (its top, a ledge of rock or a clump of scrub a little out from the straight line, its toe), in patches
              // of grey limestone and dark scrub along it (~6-12 m), darker towards the toe
              const ba = bOf(bi, i, bj), bb = bOf(bj, j, bi), rc = L.rockCols, sh = L.bkGrass || L.shrub, P3 = (k, e) => { const t = e[0], f = e[1], h = 0.45 + 0.12 * ((L.bkEven ? P.n2(k * T.ds / 16, 65 + si) : rpHash(k >> 2, 65 + si)) - 0.5);
                const m = lerp(t[0], f[0], h) + (0.5 + 1.1 * (P.n2(k * T.ds / (L.bkEven ? 16 : 7), si * 9.1) - 0.5)) * 0.6;
                return [t, [L.bkEven ? Math.min(m, lerp(t[0], f[0], 0.8)) : L.embank ? Math.min(m, f[0] - 0.05) : m, lerp(t[1], f[1], h)], f]; };   // (L.bkEven, L.embank: the ledge never out past the toe: under a steep bank the lower row would overhang, quadUp would turn it away and leave a hole)
              const gr = (b) => L.bkRockDeg ? 1 - sstep(L.bkRockDeg[0], L.bkRockDeg[1], Math.atan2(b[0][1] - b[1][1], b[1][0] - b[0][0]) * 180 / Math.PI) : 1, ra = gr(ba), rb = gr(bb);   // (L.bkRockDeg [from, to] degrees: the grass's share, none on a steeper bank)
              // (L.bkRock, 0-1: less scrub and more bare rock on the bank)
              const bc = (k, r) => { const z = sstep(0.6, 0.76, P.n2(k * T.ds / 9, 3.3 + si * 5.7)), w = P.n2(k * T.ds / 5, 7.7 + si * 3.1), g = [0, 1, 2].map(c => lerp(rc[0][c], rc[3][c], w)), m = lerp(0.2, 0.92, 1 - z) * (r === 1 ? 1 : 0.85) * (1 - (L.bkRock || 0)) * (k === i ? ra : rb), dk = [0.94, 0.86, 0.7][r] * (0.92 + 0.12 * rpHash(k >> 1, 63 + si));
                return [lerp(g[0], sh[0], m) * dk, lerp(g[1], sh[1], m) * dk, lerp(g[2], sh[2], m) * dk]; };
              const inG = (b, k, p) => b || !L.bkEnd ? p : p.map(q => [q[0], Math.min(q[1], bEnd(k, q[0]))]), pa = inG(bi, i, P3(i, ba)), pb = inG(bj, j, P3(j, bb));
              if (L.bkSmooth && !(bi && bj)) { const k = bi ? j : i, pe = bi ? pb : pa, o = pe[0][0]; for (let r = 0; r < 3; r++) { if (we) pe[r] = [Math.min(pe[r][0], o + 0.3 * r), pe[r][1]];
                pe[r][1] = Math.max(pe[r][1], caGround(T.px[k] + T.nx[k] * side * pe[r][0], T.pz[k] + T.nz[k] * side * pe[r][0]) - T.hy[k] - 0.1); } }   // (its end: against the wall beside it, or on the ground)
              const u0 = i * T.ds / 4, u1 = j * T.ds / 4;
              for (let r = 0; r < 2; r++) { const a = Pt(i, side * pa[r][0], pa[r][1]), b = Pt(i, side * pa[r + 1][0], pa[r + 1][1]), c = Pt(j, side * pb[r + 1][0], pb[r + 1][1]), d = Pt(j, side * pb[r][0], pb[r][1]);
                const bcs = [bc(i, r), bc(i, r + 1), bc(j, r + 1), bc(j, r)], buv = [[u0, a[1] / 4], [u0, b[1] / 4], [u1, c[1] / 4], [u1, d[1] / 4]];
                if (GLB) { const flat = (b) => b[0][0] === b[1][0] && b[0][1] === b[1][1], ni = bankN(i, side, flat(ba) ? bb : ba), nj = bankN(j, side, flat(bb) ? ba : bb); gv.quadON(a, b, c, d, ni, ni, nj, nj, Pt(i, side * (pa[0][0] - 12), (pa[r][1] + pa[r + 1][1]) / 2 - 3), bcs[0], bcs[1], bcs[2], bcs[3], buv); }   // (facing out from the hill, as the wall above it: quadUp turned some of a nearly sheer bank's triangles inwards, holes in it; lit smoothly along the road; where it runs out to a point at a full wall, as its other end: a point has no slope, and was lit black)
                else { const n0 = gv.N.length; gv.quadUp(a, b, c, d, bcs, buv);
                if (L.bkEnd && gv.N.length === n0 + 18) { const n = [0, 1, 2].map(c => gv.N[n0 + c] + gv.N[n0 + 9 + c]), l = Math.hypot(n[0], n[1], n[2]) || 1; for (let q = 0; q < 18; q++) gv.N[n0 + q] = n[q % 3] / l; } } } }   // (one light per piece: the two tall narrow triangles of a twisted piece made dark stripes down the bank)
          }
        }
        SB.emit(c0, c0 + RC, gr0, gs0, gl0);   // (the side roads that meet the road in this chunk)
        if ((c0 + RC) % (RC * rK) === 0 || c0 + RC >= N - 1) { addM(gr0, rMat); addM(gl0, lMat); addM(gs0, sMat); } addM(gv0, gMat);
        if (SR) { const gb = new API.RB(true); SR.robovi(gb, c0, Math.min(c0 + RC, N), plGCol); addM(gb, gMat); }   // (the side roads' shoulders: the ground's colour and the verges' material)
      }
      if (SR) { const sM = rMat.clone(); if (MK) { const gt = L.gravel || [1, 1, 1]; sM.color.setRGB(gt[0] * 0.69, gt[1] * 0.69, gt[2] * 0.69); }   // (on gravel the strips' pale tones, made for the asphalt's dark picture, come down to the road's own)
        for (const g of SR.asfalt(API.RB, plGCol)) { const m = addM(g, sM); if (m) m.userData.stranska = 1; } }   // (their strips: a clone of the asphalt's material)
      // the bridges (KN): the face walls under the upper road's verges (to the arch, with a ring of lighter dressed stones round it, and either side of it to
      // the ground; at the ends on to the verge's ditch), the arch's barrel, darker, and its abutments at the lower road's barriers
      for (const K of KN) {
        const { A, hs, arch, yL, uOf, tOf, fp, pA, pB } = K, ring = 0.7, M = Math.max(8, Math.ceil((pB - pA) * T.ds / 0.7));
        const shade = (k, f) => { const q = 0.92 + 0.12 * rpHash(k, 49); return [lerp(1.05, 1.38, f) * q, lerp(1.04, 1.36, f) * q, lerp(1.0, 1.32, f) * q]; }, ringC = [1.56, 1.52, 1.43], barC = [0.86, 0.85, 0.82];
        const inArch = (p) => p >= pA - 1e-6 && p <= pB + 1e-6;
        const bot = (q, a) => a ? yL(tOf(q[0], q[2])) + arch(uOf(q[0], q[2])) : caGround(q[0], q[2]) - 0.6;
        const face = (side, p0, p1, a) => {   // one stretch of a face wall: from the deck's edge down to the arch or the ground
          const t0 = fp(p0, side, 0.42, -0.08), t1 = fp(p1, side, 0.42, -0.08), b0 = [t0[0], bot(t0, a), t0[2]], b1 = [t1[0], bot(t1, a), t1[2]], s0 = p0 * T.ds / 3.5, s1 = p1 * T.ds / 3.5;
          const ins = fp((p0 + p1) / 2, side, 0.42 - 3, -2), k = Math.floor(p0), gq = fadeI[Math.floor((p0 + p1) / 2)] ? FB.gw : gW;
          const q = (A0, B0, B1, A1, c0, c1) => gq.quadO(A0, B0, B1, A1, null, ins, [[s0, A0[1] / 3.5], [s0, B0[1] / 3.5], [s1, B1[1] / 3.5], [s1, A1[1] / 3.5]], [c0, c1, c1, c0]);
          if (!a) { q(t0, b0, b1, t1, shade(k, 1), shade(k, 0)); return; }
          const r0 = [b0[0], Math.min(b0[1] + ring, t0[1] - 0.12), b0[2]], r1 = [b1[0], Math.min(b1[1] + ring, t1[1] - 0.12), b1[2]];
          q(r0, b0, b1, r1, ringC, ringC); q(t0, r0, r1, t1, shade(k, 1), shade(k, 0.3)); };
        const ps = []; for (const [i0, i1] of K.z) for (let i = i0; i <= i1; i++) ps.push(i);
        for (let m = 0; m <= M; m++) ps.push(pA + (pB - pA) * m / M);
        const P = [...new Set(ps.map(p => Math.round(p * 1e4) / 1e4))].sort((a, b) => a - b);
        for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0, [i0, i1] = K.z[si];
          for (let k = 0; k + 1 < P.length; k++) { const p0 = P[k], p1 = P[k + 1]; if (p0 < i0 - 1e-6 || p1 > i1 + 1e-6) continue; face(side, p0, p1, inArch(p0) && inArch(p1)); }
          for (const [i, j] of [[i0, i0 - 1], [i1, i1 + 1]]) { if (j < 0 || j >= N) continue;   // (the ends: on to the next sample's verge, its ditch or its own retaining wall)
            const bar = side > 0 ? T.br[i] : T.bl[i], q = vp[si][j], gj = (o) => caGround(T.px[j] + T.nx[j] * side * o, T.pz[j] + T.nz[j] * side * o) - T.hy[j], fq = fp(i, side, 0.42, 0), gi = caGround(fq[0], fq[2]) - T.hy[i];
            const wl = isW(si, j); wallQ(i, j, [bar + 0.42, -0.08], [bar + 0.42, gi - 0.6], wl ? q[1] : q[2], wl ? q[2] : [q[2][0], gj(q[2][0]) - 0.6], side, fadeI[i] && fadeI[j] ? FB.gw : null); } }
        for (let k = 0; k + 1 < P.length; k++) { const p0 = P[k], p1 = P[k + 1]; if (!(inArch(p0) && inArch(p1))) continue;   // the barrel: from face to face, facing down
          const a = fp(p0, -1, 0.42, 0), b = fp(p0, 1, 0.42, 0), c = fp(p1, 1, 0.42, 0), d = fp(p1, -1, 0.42, 0); for (const v of [a, b, c, d]) v[1] = bot(v, true);
          const uv = (v) => [tOf(v[0], v[2]) / 3.5, uOf(v[0], v[2]) / 3.5], up = [(a[0] + c[0]) / 2, Math.max(a[1], c[1]) + 3, (a[2] + c[2]) / 2];
          FB.gw.quadO(a, b, c, d, null, up, [uv(a), uv(b), uv(c), uv(d)], [barC, barC, barC, barC]); }
        for (const p of [pA, pB]) {   // the abutments: from the ground to the springing, facing the lower road
          const a0 = fp(p, -1, 0.42, 0), b0 = fp(p, 1, 0.42, 0), ya = yL(tOf(a0[0], a0[2])), yb = yL(tOf(b0[0], b0[2]));
          const a = [a0[0], ya - 0.4, a0[2]], b = [b0[0], yb - 0.4, b0[2]], c = [b0[0], yb + hs, b0[2]], d = [a0[0], ya + hs, a0[2]], mx = (a[0] + b[0]) / 2, mz = (a[2] + b[2]) / 2, sg = Math.sign(uOf(mx, mz)) || 1;
          const uv = (v) => [tOf(v[0], v[2]) / 3.5, v[1] / 3.5];
          FB.gw.quadO(a, b, c, d, null, [mx + sg * 3 * T.nx[Math.round(K.c.lo)], (ya + yb) / 2 + 1, mz + sg * 3 * T.nz[Math.round(K.c.lo)]], [uv(a), uv(b), uv(c), uv(d)], [shade(1, 0), shade(1, 0), shade(1, 0.5), shade(1, 0.5)]); }
      }
      if (L.aoCell) out.aoCell = L.aoCell; wallMat = wMat2; if (L.rail === 'stone') wallG = gW; else addM(gW, wMat2);
      // chequered start and finish lines, a white line at each checkpoint
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];
      // (their height as the asphalt's between the samples: the nearest sample's sinks into the road or floats over it on a grade; the frozen tracks stay as they are)
      const frz = !!(def.test || def.pending), hyF = (s, p) => { if (frz) return T.hy[p[3]]; const f = clamp(s / T.ds, 0, N - 1), i = Math.min(N - 2, Math.floor(f)); return lerp(T.hy[i], T.hy[i + 1], f - i); };
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => hyF(p === a || p === b ? s0 - 0.8 : s0 + 0.8, p) + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => hyF(p === a || p === b ? s0 - 0.25 : s0 + 0.25, p) + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat);
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (ban: the race's boards, ban2: the signs)
    if (offR) scen.brezSkal = offR;
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = L.fans;
    const CR = crowdCtx({ gH: caGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: inLake, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, Wd, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = Wd / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const cell = (k) => { const u0 = (k % 8) / 8, v1 = 1 - Math.floor(k / 8) / 8; return [v1 - 1 / 8, v1, u0, u0 + 1 / 8]; };   // a small sign of the second atlas
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol); hold(x - nx * L1, z - nz * L1, 0.3); hold(x + nx * L2, z + nz * L2, 0.3);
      const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
      const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 12.8, 1.6, v0, v1);
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, caGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    // (L.bkSign, Sa Calobra's: where a wall stands down to the leg below (bk) the ground beside the road is that leg's, so a sign there stood metres under
    // its own road, inside the bank of L.bkCap: its post is fixed to the wall's outer face instead, just past the barrier, the board as high over the road
    // as the others; [x, y, z] or null. What the sign keeps clear (hold, exclPush, CR.avoid) stays where it was)
    const wallSign = (i, side) => { if (!L.bkSign || !bk[side > 0 ? 1 : 0][i]) return null; const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.48); return [T.px[i] + T.nx[i] * o, T.hy[i] - 0.35, T.pz[i] + T.nz[i] * o]; };
    const signPost = (s, side, extra, k, Wd, H, tall) => {   // a sign of the second atlas on a steel post beside the road, facing the cars coming up
      let [px, pz, ii] = onSide(s, side, extra); if (excluded(px, pz)) return null; const ws = wallSign(ii, side), dn = ws ? 0.6 : 0.2, c = cell(k); hold(px, pz, 0.1); exclPush(px, pz, 1.5); CR.avoid(px, pz, 0.8);
      if (ws) { px = ws[0]; pz = ws[2]; } const py = ws ? ws[1] : caGround(px, pz), g = scen.get(px, pz);
      box(g, px, py - dn, pz, 0.08, (tall || 2.1) + dn, 0.08, T.hd[ii], [0.6, 0.61, 0.63]);
      bannerQ(px, py + (tall || 2.1) - H * 0.4, pz, -T.tx[ii], -T.tz[ii], Wd, H, c[0], c[1], c[2], c[3], ban2); return [px, py, pz, ii];
    };
    const carCols = L.cars;
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));

    // a hipped roof over the box L x D turned by rot, its eaves at y: the ridge along L (L - D long; a pyramid on a square), the far slopes a shade darker
    const hipRoof = (g, cx, y, cz, L, D, h, rot, col) => {
      const c = Math.cos(rot), s = Math.sin(rot), P = (lx, ly, lz) => [cx + lx * c - lz * s, y + ly, cz + lx * s + lz * c], r = Math.max(0, (L - D) / 2), dk = [col[0] * 0.86, col[1] * 0.86, col[2] * 0.86];
      const a = P(-L / 2, 0, -D / 2), b = P(L / 2, 0, -D / 2), cc = P(L / 2, 0, D / 2), d = P(-L / 2, 0, D / 2), r0 = P(-r, h, 0), r1 = P(r, h, 0), inn = [cx, y + h * 0.3, cz];
      g.quadO(a, b, r1, r0, col, inn); g.quadO(cc, d, r0, r1, dk, inn); g.triO(b, cc, r1, dk, inn); g.triO(d, a, r0, col, inn);
    };
    /* ---- the buildings (OpenStreetMap's footprints, generic: no names or signs): the huts of stone and timber under steep metal roofs, the big houses
       (a hut's two storeys), the stalls and sheds (timber, a tarp or a low roof) ---- */
    let nBld = 0;
    // the huts and the big houses by the builder of houses where the track has it (js/world-stavbe.js: Romania's kit; docs/realizem/paket-s.md,
    // S2), on their whole footprints (the stalls stay as below). A cable car's station: the building its line ends in (or 3 m short of), as
    // tall as its rope deck (flat roofed: the deck on it), drawn instead of the plain station box
    const HS = typeof World !== 'undefined' && World.stavbe ? World.stavbe.setup({ Chunks, list: blds.map(b => [b.x, b.z, b.L0, b.W0, b.ang, b.h, b.kind]), T, near: vrNear, gH: caGround }) : null;
    const inBld = (b, x, z, m) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c + dz * s) < b.L0 / 2 + m && Math.abs(-dx * s + dz * c) < b.W0 / 2 + m; };
    if (HS) for (const cb of def.cables || []) { if (L.chairs && /chair_lift|magic_carpet|drag|platter|t-bar|j-bar|rope_tow/.test(cb.k || '')) continue; const p = cb.p, n = p.length / 2; for (const k of [0, n - 1]) { const x = p[2 * k], z = p[2 * k + 1], b = blds.find(q => q.kind !== 1 && inBld(q, x, z, 3)); if (b) b.station = { x, z }; } }
    {
      const RB = rng(L.seed + 21), RP = rng(L.seed + 29), stone = [[0.58, 0.56, 0.52], [0.52, 0.5, 0.47], [0.62, 0.6, 0.56]], wood = [[0.46, 0.32, 0.2], [0.4, 0.28, 0.18], [0.54, 0.4, 0.26]], tarps = [[0.2, 0.34, 0.6], [0.7, 0.16, 0.14], [0.86, 0.86, 0.84], [0.22, 0.46, 0.3]];
      const PLASTER = [[0.88, 0.85, 0.77], [0.9, 0.9, 0.87], [0.85, 0.75, 0.58], [0.8, 0.64, 0.52], [0.7, 0.7, 0.68], [0.54, 0.4, 0.27]], GLASS = [0.15, 0.19, 0.23], BALC = [[0.74, 0.73, 0.7], [0.3, 0.26, 0.22]];   // (L.hotels: the walls' plaster, a few of timber; the windows; the balconies' slabs and rails)
      for (const b of blds) {
        const g = b.site ? new GB() : scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang); let lo = 1e9, hi = -1e9;   // (a site's outline: its random numbers drawn as a house's, its shape thrown away)
        for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const y = caGround(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        if (L.hotels && b.kind !== 1) {   // (L.hotels, Gudauri's) the hotels and the apartment blocks (a big house: 3-6 storeys, or as many as OpenStreetMap's height
          // gives), the guesthouses (2-3): plastered walls down to the ground (the house is cut into the slope by up to 0.75 m, so that the ground-floor windows stay 0.4 m clear of the ground on the uphill side: its floor ~0.25 m over the footprint's lowest corner, or 0.5 m under the highest on a steeper plot; what is left on the downhill side is the wall itself in its own colour, no grey plinth under the house: the user's decision of 24. 11.), a dark band of windows along each storey (beyond ~220 m none), balconies
          // along the long sides of the big ones, a low roof of coloured metal
          const big = b.kind === 2, FL = 3, nF = b.h > 0 ? clamp(Math.round(b.h / FL), 2, 8) : big ? 3 + Math.floor(RB() * 4) : 2 + (RB() < 0.35 ? 1 : 0);
          const wl = vary(PLASTER[Math.floor(RB() * PLASTER.length)], RB, 0.05), rf = vary(L.roofs[Math.floor(RB() * L.roofs.length)], RB, 0.08), y0 = Math.max(lo, hi - 0.75) + 0.25, det = vrDist(b.x, b.z) < 220;
          const sunk = (px, pz, ex, ez, wy) => wy < Math.max(caGround(px - ex, pz - ez), caGround(px, pz), caGround(px + ex, pz + ez)) + 0.3;   // (a ground-floor window band with its sill in the ground: where the hillside rises over the footprint's corners; that band is left out)
          RB();   // (the draw of the former plinth's colour: the stream, so every house's storeys and colours, as before)
          box(g, b.x, lo - 0.4, b.z, b.L, y0 - lo + 0.4 + nF * FL, b.W, b.ang, wl, null, true);   // the storeys, their wall down to the ground
          if (det) for (let f = 0; f < nF; f++) { const wy = y0 + f * FL + 0.9;
            for (const sd of [-1, 1]) { const v = sd * (b.W / 2 + 0.03); if (!f && sunk(b.x - s * v, b.z + c * v, c * (b.L / 2 - 0.8), s * (b.L / 2 - 0.8), wy)) continue;
              box(g, b.x - s * v, wy, b.z + c * v, b.L - 1.6, 1.3, 0.06, b.ang, GLASS, null, true);   // (the windows)
              if (big && f > 0) { const v1 = sd * (b.W / 2 + 0.6), v2 = sd * (b.W / 2 + 1.17);   // (a balcony: its slab and its rail)
                box(g, b.x - s * v1, wy - 0.95, b.z + c * v1, b.L - 1.2, 0.18, 1.2, b.ang, BALC[0]);
                box(g, b.x - s * v2, wy - 0.77, b.z + c * v2, b.L - 1.2, 0.95, 0.05, b.ang, BALC[1], null, true); } }
            if (b.W > 7) for (const sd of [-1, 1]) { const u = sd * (b.L / 2 + 0.03); if (!f && sunk(b.x + c * u, b.z + s * u, -s * (b.W / 2 - 1.2), c * (b.W / 2 - 1.2), wy)) continue; box(g, b.x + c * u, wy, b.z + s * u, 0.06, 1.3, b.W - 2.4, b.ang, GLASS, null, true); }
          }
          if (det) plLower(g, b, y0, lo, { SH: FL, sill: 0.9, h: 1.3, col: GLASS, band: (long) => long ? 0.8 : 1.2, ends: (q) => q.W > 7 });   // (the storeys under the floor on the downhill side: their window bands)
          gable(g, b.x, y0 + nF * FL, b.z, b.L + 1.0, b.W + 1.0, Math.min(b.W, 18) * 0.3, b.ang, rf, wl);
        } else if (b.kind === 1) {   // a stall: timber walls, a tarp roof
          box(g, b.x, lo - 0.3, b.z, b.L, hi - lo + 2.5, b.W, b.ang, vary(wood[nBld % 3], RB, 0.1), null, true);
          gable(g, b.x, hi + 2.2, b.z, b.L + 0.5, b.W + 0.6, 0.5, b.ang, vary(tarps[Math.floor(RB() * tarps.length)], RB, 0.08), vary(wood[0], RB, 0.1));
        } else if (HS) {   // (the builder's: R's draws as below, so that the rest stays as it was)
          vary(stone[nBld % 3], RB, 0.08); vary(wood[nBld % 3], RB, 0.1); vary(L.roofs[Math.floor(RB() * L.roofs.length)], RB, 0.08);
          const rec = {}, big = b.kind === 2, sy = b.station ? vrFar(b.station.x, b.station.z) + 9 : 0;
          HS.put({ x: b.x, z: b.z, L: b.L0, W: b.W0, ang: b.ang, y0: hi, hh: b.station ? Math.max(4, sy - hi - 0.15) : b.h > 0 ? b.h : big ? 6.2 : 3.6, fl: b.station ? 2 : big ? 2 : 1, type: 'house', shape: b.station ? 3 : undefined, id: blds.indexOf(b), out: rec });
          if (b.station) b.station.roof = (rec.y0 != null ? rec.y0 : hi + 0.15) + Math.max(4, sy - hi - 0.15);
        } else {
          const H1 = b.kind === 2 ? 6.2 : 3.2, st = vary(stone[nBld % 3], RB, 0.08), wd = vary(wood[nBld % 3], RB, 0.1), rf = vary(L.roofs[Math.floor(RB() * L.roofs.length)], RB, 0.08);
          // the house on the ground, as in reality: on a slope it is cut into the hillside by up to half its wall's height (the windows stay clear
          // of the ground on the uphill side), so its floor is ~0.25 m over the footprint's lowest corner, on a steeper plot half a wall's height
          // under the highest one; what then is left on the downhill side is the wall itself, on down to the ground in the house's own colour,
          // no grey foundation block under the house (the user's decision of 24. 11.: no grey base under a house on any track; one box fewer per house).
          // L.trop (Fiji, Palau, Samoa, Saint Lucia): painted walls in one colour, no stone storey; elsewhere a masonry ground storey
          // under a timber upper one, as the mountain villages build
          const F0 = Math.max(lo, hi - H1 * 0.5) + 0.25, pl = L.trop ? vary(PLASTER[nBld % 5], RP, 0.05) : null;   // (its own stream: the roofs' colours as before)
          if (FROZEN) {   // (Hải Vân, Sogeri, Irishtown: frozen, CLAUDE.md »Proge«: their houses as before)
            box(g, b.x, lo - 0.4, b.z, b.L, hi - lo + 0.4 + H1 * 0.45, b.W, b.ang, st, null, true);
            box(g, b.x, hi + H1 * 0.45 - 0.02, b.z, b.L, H1 * 0.55, b.W, b.ang, wd, null, true);
            for (const f of [-1, 1]) for (let q = -1; q <= 1; q++) { if (b.L < 7 && q) continue; const u = q * b.L * 0.28, v = f * (b.W / 2 + 0.03);
              box(g, b.x + c * u - s * v, hi + H1 * 0.55, b.z + s * u + c * v, 1.0, 0.9, 0.06, b.ang, [0.14, 0.17, 0.2]); }
            if (L.hip && RB() < L.hip) hipRoof(g, b.x, hi + H1, b.z, b.L + 0.8, b.W + 0.8, Math.min(b.W, 12) * 0.32, b.ang, rf);   // (L.hip, Koror's: the share of houses under a hipped roof)
            else gable(g, b.x, hi + H1, b.z, b.L + 0.8, b.W + 0.8, Math.min(b.W, 12) * 0.42, b.ang, rf, wd);
            CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); nBld++; continue;
          }
          RP();   // (the draw of the former foundation's colour: the stream, so the walls' colours, as before)
          if (pl) box(g, b.x, lo - 0.4, b.z, b.L, F0 - lo + 0.4 + H1, b.W, b.ang, pl, null, true);
          else { const S1 = lo + 0.25 + H1 * 0.45;   // (the masonry storey's top: as tall over the downhill ground as on a flat plot, never taller; on a steeper plot the timber wall is the taller one)
            box(g, b.x, lo - 0.4, b.z, b.L, S1 - lo + 0.4, b.W, b.ang, st, null, true); box(g, b.x, S1 - 0.04, b.z, b.L, F0 + H1 - S1, b.W, b.ang, wd, null, true); }
          for (const f of [-1, 1]) for (let q = -1; q <= 1; q++) { if (b.L < 7 && q) continue; const u = q * b.L * 0.28, v = f * (b.W / 2 + 0.03), wx = b.x + c * u - s * v, wz = b.z + s * u + c * v;   // (windows on the long sides)
            if (F0 + H1 * 0.55 < caGround(wx, wz) + 0.3) continue;   // (none with its sill in the ground: where the hillside rises over the footprint's corners)
            box(g, wx, F0 + H1 * 0.55, wz, 1.0, 0.9, 0.06, b.ang, [0.14, 0.17, 0.2]); }
          plLower(g, b, F0, lo, { SH: 2.9, sill: 1.0, w: 1.0, h: 0.9, col: [0.14, 0.17, 0.2], us: (len, long) => long ? (len < 7 ? [0] : [-len * 0.28, 0, len * 0.28]) : len < 6.5 ? [0] : [-len * 0.24, len * 0.24] });   // (the storeys under the floor on the downhill side: their windows, under the upper ones on the long sides, one or two on an end)
          if (L.etaze) for (const f of [-1, 1]) {   // (L.etaze, Kali Gandaki's: the lower storey of a house dug into its slope has a door too, on the ground beside the middle window, where that storey is as tall as one)
            const u = b.L * (b.L < 7 ? 0.28 : 0.14), v = f * (b.W / 2 + 0.03), wx = b.x + c * u - s * v, wz = b.z + s * u + c * v, y = caGround(wx, wz); if (F0 - y > 2) box(g, wx, y - 0.1, wz, 0.8, 1.9, 0.06, b.ang, [0.3, 0.2, 0.13]); }
          if (L.hip && RB() < L.hip) hipRoof(g, b.x, F0 + H1, b.z, b.L + 0.8, b.W + 0.8, Math.min(b.W, 12) * 0.32, b.ang, rf);   // (L.hip, Koror's: the share of houses under a hipped roof)
          else gable(g, b.x, F0 + H1, b.z, b.L + 0.8, b.W + 0.8, Math.min(b.W, 12) * 0.42, b.ang, rf, pl || wd);
          if (L.eaves) {   // (L.eaves, the looks that have it: the roof's underside, which gable and hipRoof leave out. The shadow map draws a surface's back faces alone, so without it the sun shone through the 0.4 m of eaves: a light strip along the wall in the house's shade)
            const E = (u, v) => [b.x + c * u - s * v, F0 + H1, b.z + s * u + c * v], eu = b.L / 2 + 0.4, ev = b.W / 2 + 0.4;
            g.quadO(E(-eu, -ev), E(eu, -ev), E(eu, ev), E(-eu, ev), (pl || wd).map(q => q * 0.8), [b.x, F0 + H1 + 1, b.z]);
          }
        }
        CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); nBld++;
      }
      // the closed hotel at a hairpin (def.hotel [x, z, length, width, angle], Furka's: between the legs of the fifth hairpin, the road round
      // it on three sides; smaller than its footprint in OpenStreetMap, 49 x 11 m, to fit between the game's wider road, whose barriers close
      // in to its walls there, def.narrow): three storeys of plastered walls on a stone plinth, the windows' frames round closed shutters, a
      // mansard roof of slate with its dormers and chimneys; its shape only, no name or lettering
      if (def.hotel) {
        const [x, z, Lh, Wh, a] = def.hotel, g = scen.get(x, z), c = Math.cos(a), s = Math.sin(a), P = (u, v) => [x + c * u - s * v, z + s * u + c * v], RH = rng(L.seed + 23);
        let lo = 1e9; for (const [u, v] of [[-Lh / 2, -Wh / 2], [Lh / 2, -Wh / 2], [Lh / 2, Wh / 2], [-Lh / 2, Wh / 2], [0, 0]]) lo = Math.min(lo, caGround(...P(u, v)));
        const plinth = [0.56, 0.55, 0.52], wall = [0.92, 0.86, 0.7], frame = [0.92, 0.91, 0.87], shut = [0.3, 0.37, 0.31], slate = [0.25, 0.26, 0.29], zinc = [0.42, 0.43, 0.45];
        const FL = 3.2, H0 = 1.3, top = lo + H0 + 3 * FL, nW = Math.max(2, Math.round((Lh - 4.4) / 3.2)), du = (Lh - 4.4) / nW;
        box(g, x, lo - 1.5, z, Lh + 0.3, H0 + 1.5, Wh + 0.3, a, plinth, null, true);
        box(g, x, lo + H0, z, Lh, 3 * FL, Wh, a, wall, null, true);
        box(g, x, top - 0.1, z, Lh + 0.4, 0.3, Wh + 0.4, a, frame, frame, true);   // (the cornice)
        for (let f = 0; f < 3; f++) { const wy = lo + H0 + f * FL + 0.75;
          for (const sd of [-1, 1]) {
            for (let k = 0; k <= nW; k++) { const u = -Lh / 2 + 2.2 + k * du, [fx, fz] = P(u, sd * (Wh / 2 + 0.03)), [sx, sz] = P(u, sd * (Wh / 2 + 0.07));
              box(g, fx, wy - 0.12, fz, 1.3, 1.95, 0.06, a, frame, null, true); box(g, sx, wy, sz, 1.0, 1.7, 0.05, a, vary(shut, RH, 0.06), null, true); }
            for (const v of [-Wh / 4, Wh / 4]) { const [fx, fz] = P(sd * (Lh / 2 + 0.03), v), [sx, sz] = P(sd * (Lh / 2 + 0.07), v);
              box(g, fx, wy - 0.12, fz, 0.06, 1.95, 1.3, a, frame, null, true); box(g, sx, wy, sz, 0.05, 1.7, 1.0, a, vary(shut, RH, 0.06), null, true); } } }
        const ring = (yy, e) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => { const [rx, rz] = P(p * (Lh / 2 + e), q * (Wh / 2 + e)); return [rx, yy, rz]; });
        const r0 = ring(top + 0.2, 0.35), r1 = ring(top + 2.9, -0.75), inn = [x, top, z];
        for (let k = 0; k < 4; k++) g.quadO(r0[k], r0[(k + 1) % 4], r1[(k + 1) % 4], r1[k], k % 2 ? vary(slate, RH, 0.04) : slate, inn);   // (the mansard's steep slopes)
        g.quadO(r1[0], r1[1], r1[2], r1[3], zinc, [x, top, z]);   // (its low top, sheeted)
        for (const sd of [-1, 1]) for (let k = 0; k < nW; k += 2) { const u = -Lh / 2 + 2.2 + (k + 0.5) * du, [dx, dz] = P(u, sd * (Wh / 2 - 0.45)), [wx, wz] = P(u, sd * (Wh / 2 + 0.17));   // the dormers
          box(g, dx, top + 0.5, dz, 1.4, 1.5, 1.2, a, wall, null, true); gable(g, dx, top + 2.0, dz, 1.4, 1.7, 0.7, a + Math.PI / 2, slate, wall); box(g, wx, top + 0.75, wz, 0.9, 1.0, 0.05, a, vary(shut, RH, 0.06), null, true); }
        for (const u of [-Lh * 0.3, 0, Lh * 0.3]) { const [hx, hz] = P(u, (RH() - 0.5) * Wh * 0.3); box(g, hx, top + 2.4, hz, 0.9, 1.7, 0.6, a, [0.62, 0.56, 0.5], [0.16, 0.15, 0.15]); }   // (the chimneys)
        CR.block(x, z, Lh + 1, Wh + 1, a); nBld++; out.marks.hotel = [x, top + 3, z];
      }
      // the old milestone by the road (def.milestone [s after the start, side]: Furka's, of granite from the 19th century): a stone a metre high
      // with a rounded top, just past the barrier
      if (def.milestone) { const [mx, mz, mi] = onSide(T.startS + def.milestone[0], def.milestone[1], 0.7), my = caGround(mx, mz), g = scen.get(mx, mz), gr = [0.7, 0.69, 0.66]; hold(mx, mz, 0.4);
        box(g, mx, my - 0.3, mz, 0.5, 1.2, 0.36, T.hd[mi], gr, [0.76, 0.75, 0.72]); box(g, mx, my + 0.9, mz, 0.4, 0.14, 0.3, T.hd[mi], gr, [0.78, 0.77, 0.74]); exclPush(mx, mz, 1.2); CR.avoid(mx, mz, 0.8); out.marks.milestone = [mx, my, mz]; }
      // a viewpoint past the barrier (def.lookout [s after the start, side]: Furka's, over the glacier's valley): a bench and a coin telescope on a
      // gravel plot, facing out from the road
      if (def.lookout) { const s0 = T.startS + def.lookout[0], sd = def.lookout[1], [bx, bz, bi] = onSide(s0, sd, 1.6), [tx, tz] = onSide(s0 + 3.2, sd, 1.4), by = caGround(bx, bz), ty = caGround(tx, tz), g = scen.get(bx, bz), h = T.hd[bi], nx = T.nx[bi] * sd, nz = T.nz[bi] * sd;
        box(g, (bx + tx) / 2, Math.min(by, ty) - 0.3, (bz + tz) / 2, 6.0, 0.36, 2.6, h, [0.6, 0.58, 0.53], null, true);   // (the plot)
        box(g, bx, by + 0.42, bz, 1.8, 0.08, 0.45, h, [0.5, 0.36, 0.22]); box(g, bx - nx * 0.22, by + 0.5, bz - nz * 0.22, 1.8, 0.45, 0.07, h, [0.5, 0.36, 0.22]);   // (the bench: seat and back)
        for (const o of [-0.75, 0.75]) box(g, bx + T.tx[bi] * o, by, bz + T.tz[bi] * o, 0.08, 0.45, 0.4, h, [0.24, 0.25, 0.27]);
        cyl(g, tx, ty - 0.1, tz, 0.07, 1.3, 6, [0.24, 0.3, 0.26]); box(g, tx + nx * 0.1, ty + 1.2, tz + nz * 0.1, 0.32, 0.3, 0.62, h, [0.24, 0.3, 0.26]);   // (the telescope)
        exclPush((bx + tx) / 2, (bz + tz) / 2, 4); CR.avoid(bx, bz, 1.5); out.marks.lookout = [bx, by, bz]; }
    }

    /* ---- START: gantry with the start lights, the timing hut, pennants along the grid, the road closed behind it ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
      const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
      for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
      out.dyn.lights = lights;
      const [hx, hz] = onSide(sStart - 5, -1, 3.2), gh = scen.get(hx, hz); hold(hx, hz, 2.2);   // the timing hut
      let hlo = 1e9, hy = -1e9; { const c = Math.cos(T.hd[i]), s = Math.sin(T.hd[i]); for (const [u, v] of [[-2, -1.4], [2, -1.4], [2, 1.4], [-2, 1.4], [0, 0]]) { const y = caGround(hx + c * u - s * v, hz + s * u + c * v); hlo = Math.min(hlo, y); hy = Math.max(hy, y); } }
      if (FROZEN) hy = caGround(hx, hz); else hy += 0.15;   // (Hải Vân, Sogeri, Irishtown, frozen: as before; the others: its floor just over the highest corner, its walls down into the ground: it never floats over a slope, no tall base under it)
      if (FROZEN) box(gh, hx, hy, hz, 4.0, 2.7, 2.8, T.hd[i], [0.62, 0.44, 0.28], [0.4, 0.28, 0.18], true); else box(gh, hx, hlo - 0.3, hz, 4.0, hy - hlo + 0.3 + 2.7, 2.8, T.hd[i], [0.62, 0.44, 0.28], [0.4, 0.28, 0.18], true); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.3, 0.42], null, true); gable(gh, hx, hy + 2.7, hz, 4.4, 3.2, 1.1, T.hd[i], [0.3, 0.32, 0.3], [0.62, 0.44, 0.28]);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const pc = [[0.84, 0.14, 0.14], [0.95, 0.95, 0.95], [0.14, 0.26, 0.6], [0.95, 0.72, 0.16]];
      for (let s = 8, k = 0; s < sStart + 50; s += 12, k++) for (const side of [-1, 1]) { const [px, pz, ii] = onSide(s, side, 1.3); if (excluded(px, pz) && s > sStart - 8) continue; hold(px, pz, 0.1);   // pennants on poles
        const g = scen.get(px, pz), py = caGround(px, pz); cyl(g, px, py - 0.2, pz, 0.05, 5.2, 5, [0.9, 0.9, 0.92]);
        const tri = (yy, c) => { const a = [px, py + yy, pz], b = [px, py + yy - 1.0, pz], cc = [px + T.tx[ii] * 1.6, py + yy - 0.5, pz + T.tz[ii] * 1.6]; g.triO(a, b, cc, c, [px - T.nx[ii], py + yy, pz - T.nz[ii]]); g.triO(a, cc, b, c, [px + T.nx[ii], py + yy, pz + T.nz[ii]]); };
        tri(4.9, pc[(k + (side > 0 ? 1 : 0)) % 4]); }
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road below: concrete barriers across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = onSide(sStart + 16, 1, 1.6), by = caGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) { box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]); hold(bx + T.tx[bi] * o, bz + T.tz[bi] * o, 0.1); }
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
    }

    /* ---- the checkpoints: a blue gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.14, 0.27, 0.43]));

    /* ---- FINISH: chequered gantry and flags, the pass's board, the car park with cars, people about; the end of the road (the tunnel's portal, def.portal,
       or concrete barriers) ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      for (const side of [-1, 1]) for (let s = sFin - 28; s < sFin + 12; s += 7) { const [px, pz, ii] = onSide(s, side, 1.4); if (excluded(px, pz) && Math.abs(s - sFin) > 8) continue; hold(px, pz, 0.15); const py = caGround(px, pz), gg = scen.get(px, pz);
        cyl(gg, px, py, pz, 0.06, 5, 5, [0.9, 0.9, 0.92]);
        for (let a = 0; a < 3; a++) for (let b = 0; b < 2; b++) box(gg, px + T.tx[ii] * (0.36 + a * 0.55), py + 3.8 + b * 0.55, pz + T.tz[ii] * (0.36 + a * 0.55), 0.55, 0.55, 0.05, T.hd[ii], (a + b) % 2 ? [0.08, 0.08, 0.08] : [0.96, 0.96, 0.96], null, true); }
      const sdP = padF.sd, [sx, sz, si] = onSide(sFin + 14, -sdP, 2.4), sy = caGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;   // the board: timber on posts leaning back, on a stone plinth
      if (!excluded(sx, sz)) {
        for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; hold(px, pz, 0.6); box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.36, 0.24, 0.14]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.36, 0.24, 0.14]); }
        box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.58, 0.56, 0.52], [0.64, 0.62, 0.58]);
        { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
        exclPush(sx, sz, 5); }
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh), RC = rng(L.seed + 41);
      for (let k = 0; k < 10; k++) { const a = -14 + (k % 5) * 7, b = (k < 5 ? -4.5 : 4.5), px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5 || inLake(px, pz)) continue;
        if (k !== 4) { hold(px, pz, 2.3); } if (k !== 4) caCar(scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[Math.floor(RC() * carCols.length)], R, 0.15)); }
      for (let k = 0; k < 16; k++) { const px = padF.x + (R() - 0.5) * 26, pz = padF.z + (R() - 0.5) * 26; if (vrNear(px, pz).dd < 1 || inLake(px, pz)) continue; person(px, pz, R() * TAU); }
      if (L.view) for (const p of pulls) { if (p === padF) continue;   // the viewpoints (L.view, Kotor's): the low dry-stone wall round the plot's far edge, a few cars
        // parked nose to it, people at it looking out over the view (the plot's far half: the road's barrier is left open to it)
        const i = p.i, dx = p.x - T.px[i], dz = p.z - T.pz[i], dl = Math.hypot(dx, dz) || 1, ux = dx / dl, uz = dz / dl, tx = -uz, tz = ux, RV = rng(L.seed + 71 + i);
        const g = scen.get(p.x, p.z), st = L.rockCols, n = Math.max(10, Math.round(p.r * 3));
        for (let k = 0; k <= n; k++) { const a = (k / n - 0.5) * 4.1, ca = Math.cos(a), sa = Math.sin(a), wx = ux * ca + tx * sa, wz = uz * ca + tz * sa, r = p.r - 0.3, px = p.x + wx * r, pz = p.z + wz * r;
          if (vrNear(px, pz).dd < 0.8) continue; const c = st[Math.floor(RV() * st.length)];
          box(g, px, caGround(px, pz) - 0.1, pz, 0.55, 0.95 + RV() * 0.1, r * 4.1 / n + 0.12, Math.atan2(wz, wx), [c[0] * 0.92, c[1] * 0.92, c[2] * 0.92], [c[0] * 1.05, c[1] * 1.05, c[2] * 1.05]); }
        for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.42, ca = Math.cos(a), sa = Math.sin(a), wx = ux * ca + tx * sa, wz = uz * ca + tz * sa, px = p.x + wx * (p.r - 3.0), pz = p.z + wz * (p.r - 3.0);
          if (RV() < 0.25 || vrNear(px, pz).dd < 1.6) continue; hold(px, pz, 2.3); caCar(scen.get(px, pz), px, caGround(px, pz), pz, Math.atan2(wz, wx), vary(carCols[Math.floor(RV() * carCols.length)], R, 0.15)); }
        for (let k = 0; k < 4; k++) { const a = (RV() - 0.5) * 1.8, ca = Math.cos(a), sa = Math.sin(a), wx = ux * ca + tx * sa, wz = uz * ca + tz * sa, px = p.x + wx * (p.r - 1.1), pz = p.z + wz * (p.r - 1.1);
          if (vrNear(px, pz).dd < 1) continue; person(px, pz, Math.atan2(-wx, wz) + (RV() - 0.5) * 0.6); } }
      const eX = T.px[iE] + T.tx[iE] * 1.0, eZ = T.pz[iE] + T.tz[iE] * 1.0, eY = T.hy[iE];
      if (L.portal === 2) {   // (Gudauri's) the avalanche gallery over the road beyond: a concrete roof on a solid wall up the slope and a row of square pillars on
        // the valley side, dark in under it, earth heaped on its roof against the slides and grassed over, the portal's lintel across the road
        const g = scen.get(eX, eZ), hd = T.hd[iE], tx = T.tx[iE], tz = T.tz[iE], nx = T.nx[iE], nz = T.nz[iE], con = [0.68, 0.67, 0.64], con2 = [0.6, 0.59, 0.56], dk = [0.05, 0.05, 0.055];
        const up = caGround(eX + nx * (w + 12), eZ + nz * (w + 12)) > caGround(eX - nx * (w + 12), eZ - nz * (w + 12)) ? 1 : -1, Lg = 40, Hg = 6.4, hw = w + 1.4, at = (u, v) => [eX + tx * u + nx * v, eZ + tz * u + nz * v];
        { const [cx, cz] = at(Lg / 2, 0); box(g, cx, eY - 0.3, cz, Lg, Hg - 0.1, w * 2 + 0.4, hd, dk, dk); }   // the dark inside, the road going in
        { const [cx, cz] = at(Lg / 2, up * (hw + 0.5)); box(g, cx, eY - 1.5, cz, Lg, Hg + 1.5, 1.4, hd, con2); }   // the wall up the slope
        for (let u = 1.2; u < Lg; u += 4.5) { const [px, pz] = at(u, -up * (hw - 0.2)), gy = Math.min(eY, caGround(px, pz)); box(g, px, gy - 0.6, pz, 0.9, eY + Hg - gy + 0.6, 0.9, hd, con); }   // the pillars
        { const [cx, cz] = at(Lg / 2 + 0.3, 0); box(g, cx, eY + Hg - 0.2, cz, Lg + 0.6, 1.0, hw * 2 + 1.6, hd, con, con2);   // the roof, the earth on it
          box(g, cx + nx * up * 1.2, eY + Hg + 0.8, cz + nz * up * 1.2, Lg - 2, 1.4, hw * 2 - 1, hd, [0.42, 0.36, 0.28], L.grass); }
        { const [cx, cz] = at(0.2, 0); box(g, cx, eY + Hg - 1.6, cz, 1.0, 1.6, hw * 2 + 1.6, hd, con); }   // the lintel
        for (let u = 0; u <= Lg; u += 8) { const [x, z] = at(u, 0); exclPush(x, z, hw + 4); }
        out.marks.portal = [eX, eZ];
      } else if (L.portal) {   // the tunnel's portal: a concrete face across the road's end, the dark mouth of the tunnel in it, the rock of the mountain over it
        const g = scen.get(eX, eZ), hd = T.hd[iE], Wp = w * 2 + 5, Hp = 8.5, tx = T.tx[iE], tz = T.tz[iE], nx = T.nx[iE], nz = T.nz[iE], con = [0.7, 0.69, 0.66], dk = [0.03, 0.03, 0.035];
        box(g, eX + tx * 6, eY - 0.3, eZ + tz * 6, 12, 6.3, w * 2 + 0.6, hd, dk, dk);   // the mouth: a dark box going in
        for (const f of [-1, 1]) box(g, eX + nx * f * (w + 1.6) + tx * 0.5, eY - 0.6, eZ + nz * f * (w + 1.6) + tz * 0.5, 2.0, Hp + 0.6, 3.0, hd, con);   // the sides
        box(g, eX + tx * 0.5, eY + 5.6, eZ + tz * 0.5, 2.0, Hp - 5.6 + 0.4, Wp, hd, con, [0.64, 0.63, 0.6]);   // the lintel
        box(g, eX + tx * 0.6, eY + Hp, eZ + tz * 0.6, 2.4, 0.6, Wp + 0.6, hd, [0.6, 0.6, 0.58]);
        const RV = rng(L.seed + 47);
        for (let k = 0; k < 9; k++) { const a = (k / 8 - 0.5) * 2.6, d = 14 + RV() * 8, r0 = 8 + RV() * 7; rock(g, eX + tx * (d * Math.cos(a) * 0.6 + 8) + nx * d * Math.sin(a), eY + Hp + r0 * 0.25 - 2, eZ + tz * (d * Math.cos(a) * 0.6 + 8) + nz * d * Math.sin(a), r0 * 1.2, r0, r0, RV() * TAU, vary(L.rockCols[k % L.rockCols.length], RV, 0.06), RV, 0.3); }
        exclPush(eX, eZ, 16); out.marks.portal = [eX, eZ];
      } else for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, eY - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
    }

    /* ---- guardrails where the ground falls away and round the outside of the bends; chevrons on the outside of every hairpin, the bend warning and the
       hairpin's number before each (the game's numbering); the speed limit at the start ---- */
    let nRail = 0;
    {
      const need0 = RN || railNeed(), need = SR ? need0.map((a, si) => { const b = a.slice(), r = SR.rez[si]; for (let i = 0; i < N; i++) if (r[i] & 1) b[i] = 0;   // (a side road's mouth: no rail across it, nor a stub under 6 samples beside it)
        for (let i = 0; i < N;) { if (!b[i]) { i++; continue; } let j = i; while (j < N && b[j]) j++; if (j - i < 6 && ((i > 0 && r[i - 1] & 1) || (j < N && r[j] & 1))) for (let k = i; k < j; k++) b[k] = 0; i = j; }
        return b; }) : need0;
      // (L.mouthLine: no rail standing on a side road's asphalt or shoulder, where the barrier line crosses it past its mouth)
      if (L.mouthLine && T.stubs) { const sp = {}; need.forEach((nd, si) => { for (const S of T.stubs) if ((S.side > 0 ? 1 : 0) === si) for (let i = Math.max(0, S.i0 - 80); i <= Math.min(N - 1, S.i0 + 80); i++) { const o = (si ? T.br[i] : -T.bl[i]);
        if (nd[i] && T._stubProj(S, T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, sp) && sp.t > 0 && sp.t < S.L && Math.abs(sp.u) <= T.stubHw(S, sp.t, sp.u) + 1.2) nd[i] = 0; } }); }
      // (def.hillAt: no rail on a hill, nor a stub under 6 samples left beside it; needS: the rails as without the hills, for the delineator posts below: their places and the props' random numbers as before)
      const needS = HW ? need.map(a => a.slice()) : need;
      if (HW) need.forEach((b, si) => { let cut = 0; for (let i = 0; i < N; i++) if (b[i] && hOn(i, si)) { b[i] = 0; cut = 1; } if (!cut) return;
        for (let i = 0; i < N;) { if (!b[i]) { i++; continue; } let j = i; while (j < N && b[j]) j++; if (j - i < 6 && ((i > 0 && hOn(i - 1, si)) || (j < N && hOn(j, si)))) for (let k = i; k < j; k++) b[k] = 0; i = j; } });
      const iS0 = T.idx(sStart + 30), iS1 = T.idx(sFin - 30), steel = [0.8, 0.82, 0.84], steelB = [0.56, 0.58, 0.6], postC = [0.5, 0.52, 0.54], stone = L.rail === 'stone' && wallG, wallG0 = wallG;
      const near = (i) => { for (const p of pulls) if (Math.hypot(T.px[i] - p.x, T.pz[i] - p.z) < p.r + 6) return true; return false; };
      for (const side of [-1, 1]) {
        const nd = need[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl;
        nRail += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        if (stone) {   // a low wall of the limestone's masonry (Sa Calobra's): the inner face, its top, the outer face down to the ground (to the wall or the bridge's face below, where one is)
          const si = side > 0 ? 1 : 0, ob = (k) => (kn[si][k] || bk[si][k] || isW(si, k)) ? -0.06 : -0.6, q = (k) => 0.9 + 0.14 * rpHash(k >> 1, 53 + si);
          const cF = (k) => [1.12 * q(k), 1.1 * q(k), 1.04 * q(k)], cT = (k) => [1.44 * q(k), 1.4 * q(k), 1.32 * q(k)], cC = (k) => [1.6 * q(k), 1.56 * q(k), 1.47 * q(k)];
          for (let i = 0; i < N - 1; i++) {
            if (!(nd[i] && nd[i + 1])) continue; const j = i + 1, s0 = i * T.ds / 3.5, s1 = j * T.ds / 3.5, inn = Q(i, 0.2, 0.06), wallG = FB && fadeI[i] ? FB.gw : wallG0;
            const a = Q(i, -0.4, -0.18), b = Q(j, -0.4, -0.18), c = Q(j, 0.8, -0.18), d = Q(i, 0.8, -0.18), a2 = Q(i, ob(i), 0.3), b2 = Q(j, ob(j), 0.3), c2 = Q(j, 0.8, 0.3), d2 = Q(i, 0.8, 0.3);
            wallG.quadO(a, b, c, d, null, inn, [[s0, a[1] / 3.5], [s1, b[1] / 3.5], [s1, c[1] / 3.5], [s0, d[1] / 3.5]], [cF(i), cF(j), cT(j), cT(i)]);
            wallG.quadO(a2, b2, c2, d2, null, inn, [[s0, a2[1] / 3.5], [s1, b2[1] / 3.5], [s1, c2[1] / 3.5], [s0, d2[1] / 3.5]], [cF(i), cF(j), cT(j), cT(i)]);
            wallG.quadO(d, c, c2, d2, null, inn, [[s0, 0], [s1, 0], [s1, 0.14], [s0, 0.14]], [cC(i), cC(j), cC(j), cC(i)]);
            for (const [k, kk, e] of [[i, j, i === 0 || !nd[i - 1]], [j, i, j + 1 >= N || !nd[j + 1]]]) if (e) {   // (the ends of a stretch)
              const p = Q(k, -0.4, -0.18), p2 = Q(k, ob(k), 0.3), p3 = Q(k, 0.8, 0.3), p4 = Q(k, 0.8, -0.18);
              wallG.quadO(p, p2, p3, p4, null, Q(kk, 0.2, 0.06), [[0, p[1] / 3.5], [0.14, p2[1] / 3.5], [0.14, p3[1] / 3.5], [0, p4[1] / 3.5]], [cF(k), cF(k), cT(k), cT(k)]); }
          }
          continue;
        }
        if (L.railSmooth) {   // (L.railSmooth, m: the drawn rail alone, not the barrier's line: where the sections crowd on the inside of a bend the line steps in and out within a metre and the beam crumpled; the crowded samples left out, the rest evened over so many metres, no point moved more than 0.45 m, the posts 4 m apart along the beam)
          const tesno = (i) => { const a = Q(i, 0), b = Q(i + 1, 0); return ((b[0] - a[0]) * (T.px[i + 1] - T.px[i]) + (b[2] - a[2]) * (T.pz[i + 1] - T.pz[i])) / ((T.px[i + 1] - T.px[i]) ** 2 + (T.pz[i + 1] - T.pz[i]) ** 2) < 0.15; };   // (crowded or turned back at a hairpin's pin: no rail ends in there, folded under the verge)
          const pokrito = (i) => { const p = Q(i, 0); for (let j = Math.max(0, i - 12); j < Math.min(N - 1, i + 13); j++) { const x = p[0] - T.px[j], z = p[2] - T.pz[j], o = side * (x * T.nx[j] + z * T.nz[j]), tx = T.px[j + 1] - T.px[j], tz = T.pz[j + 1] - T.pz[j]; if (o > w && o < bar[j] && Math.abs(x * tx + z * tz) < T.ds * T.ds && T.hy[j] - T.hy[i] > 0.2) return true; } return false; };   // (or under the verge of the leg above)
          const gub = (i) => i >= 0 && i < N - 1 && tesno(i) && pokrito(i), nr = nd.map((v, i) => { if (!v || !gub(i)) return v; let a = i, b = i; while (gub(a - 1)) a--; while (gub(b + 1)) b++; return b - a < 5 ? v : 0; });   // (broken where six samples or more fold back under the pin's verge: the beam no longer sticks out past the wall there)
          for (let i0 = 0; i0 < N - 1;) { if (!(nr[i0] && nr[i0 + 1])) { i0++; continue; } let i1 = i0 + 1; while (i1 < N - 1 && nr[i1 + 1]) i1++;
            const kon = i1, po = i0 > 0 && nd[i0 - 1]; while (i0 < i1 && (tesno(i0) || (!po && pokrito(i0)))) i0++; while (i1 > i0 && (tesno(i1 - 1) || pokrito(i1))) i1--; if (i1 - i0 < 2) { i0 = kon + 1; continue; }
            const R = [], A = [0]; for (let i = i0; i <= i1; i++) { const p = Q(i, 0), q = R[R.length - 1]; if (q && Math.hypot(p[0] - q[0], p[2] - q[2]) < 1.2) { if (i < i1) continue; if (R.length > 1) R.pop(); } R.push(p); }
            for (let k = 1; k < R.length; k++) A.push(A[k - 1] + Math.hypot(R[k][0] - R[k - 1][0], R[k][2] - R[k - 1][2]));
            const n = R.length, U = R.map((p, k) => { const h = Math.min(L.railSmooth, A[k], A[n - 1] - A[k]); if (h < 0.5) return p; let s = 0; const m = [0, 0, 0];
              for (let j = 0; j < n; j++) { const v = 1 - Math.abs(A[j] - A[k]) / h; if (v > 0) { s += v; for (let c = 0; c < 3; c++) m[c] += v * R[j][c]; } }
              const d = [0, 1, 2].map(c => m[c] / s - p[c]), l = Math.hypot(d[0], d[2]), f = l > 0.45 ? 0.45 / l : 1; return [p[0] + d[0] * f, p[1] + d[1], p[2] + d[2] * f]; });
            const V = U.map((p, k) => { const a = U[Math.max(0, k - 1)], b = U[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, im = (i0 + i1) >> 1, sg = side * Math.sign(T.nx[im] * (T.pz[im + 1] - T.pz[im]) - T.nz[im] * (T.px[im + 1] - T.px[im])); return [sg * (b[2] - a[2]) / l, -sg * (b[0] - a[0]) / l]; });   // (out, away from the road)
            const W = (k, y, e) => [U[k][0] + V[k][0] * (e || 0), U[k][1] + y, U[k][2] + V[k][1] * (e || 0)]; let next = 0;
            for (let k = 0; k < n; k++) { const g = scen.get(U[k][0], U[k][2]);
              if (k < n - 1) { const a = W(k, 0.45), b = W(k + 1, 0.45), c = W(k + 1, 0.8), d = W(k, 0.8); g.quadO(a, b, c, d, steel, W(k, 0.6, 3)); g.quadO(a, b, c, d, steelB, W(k, 0.6, -3)); g.quadUp(d, c, W(k + 1, 0.79, 0.1), W(k, 0.79, 0.1), [steel, steel, steel, steel]); }
              if (A[k] >= next - 0.6) { const p = W(k, -0.35, 0.14); box(g, p[0], p[1], p[2], 0.12, 1.13, 0.12, Math.atan2(V[k][1], V[k][0]), postC, null, true); next = A[k] + 4; } }
            i0 = kon + 1; }
          continue;
        }
        for (let i = 0; i < N - 1; i++) {
          if (!(nd[i] && nd[i + 1])) continue; if (zanka && (vZanki[side > 0 ? 1 : 0][i] || vZanki[side > 0 ? 1 : 0][i + 1])) continue; const g = scen.get(T.px[i], T.pz[i]);   // W-beam: a front and a back face, a steel post every 4 m
          const a = Q(i, 0.45), b = Q(i + 1, 0.45), c = Q(i + 1, 0.8), d = Q(i, 0.8), ins = Q(i, 0.6, 3), ino = Q(i, 0.6, -3);
          g.quadO(a, b, c, d, steel, ins); g.quadO(a, b, c, d, steelB, ino); if (L.kraki) g.quadUp(d, c, Q(i + 1, 0.79, 0.1), Q(i, 0.79, 0.1), [steel, steel, steel, steel]);   // (its top edge: seen from above along the road the beam alone is a line)
          if (i % 2 === 0) { const f = L.railDown ? Math.min(-0.35, vergeAt(i, side, bar[i] + 0.26) - 0.15) : -0.35, p = Q(i, f, 0.14); box(g, p[0], p[1], p[2], 0.12, 0.78 - f, 0.12, T.hd[i], postC, null, true); }   // (L.railDown, Canaries: the post down into the drawn ground, the ditch behind the barrier too)
        }
        // (L.vergeSoft: the rail before a loop and the one after it, each at its own road's height, run on to the corner where they meet: the line the cars are held at)
        if (zanka) for (const [p, q, x, z, yp, yq] of vogal[side > 0 ? 1 : 0]) for (const [i, y] of [[p, yp], [q, yq]]) { if (!nd[i]) continue; const a = Q(i, 0.45), d = Q(i, 0.8), l = Math.hypot(a[0] - x, a[2] - z); if (l < 0.05 || l > 6) continue;
          const g = scen.get(a[0], a[2]), b = [x, y + 0.45, z], c = [x, y + 0.8, z]; g.quadO(a, b, c, d, steel, Q(i, 0.6, 3)); g.quadO(a, b, c, d, steelB, Q(i, 0.6, -3)); box(g, x, y - 0.35, z, 0.12, 1.13, 0.12, T.hd[i], postC, null, true); }
      }
      { const kd = stone ? 1 : 0; out.barKind = (i, side) => { const si = side > 0 ? 1 : 0, nd = need[si]; return nd[i] && (nd[i + 1] || nd[i - 1]) ? kd : abut[si][i] ? 1 : -1; }; }   // (Render: what stands on the barrier line at sample i: -1 nothing, 0 the steel rail, 1 masonry: the low stone wall of rail 'stone', a bridge's abutment under its arch; the grit of a wall strike only off 1)
      if (SR) { const bk0 = out.barKind, rz = SR.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
      if (SR) { nStb = SR.predmeti((x, z) => scen.get(x, z)); out.stebricki = SR.stebricki; }   // (the posts across each mouth on the barrier's line; their paint only where the rules are known)
      if (SR && World.cesta.postaja) for (const [sd, side, dist, shel] of def.postaje || []) for (const k of [0, 2, -2, 4, -4, 6, -6]) {   // (the bus stops of the map, def.postaje: [s from the start, side, m from the centre line, shelter]; behind the barrier's line, off the walls, the bridges and the scenery's circles)
        const i = T.idx(sStart + sd + k * T.ds), si = side > 0 ? 1 : 0; if (bk[si][i] || kn[si][i]) continue;
        const o = side * Math.max(dist, (side > 0 ? T.br[i] : T.bl[i]) + (shel ? 1.3 : 1.0)), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = caGround(x, z);
        if (Math.abs(y - T.hy[i]) > 1.5 || excluded(x, z)) continue;
        World.cesta.postaja(scen.get(x, z), x, y, z, Math.atan2(-side * T.nz[i], -side * T.nx[i]), shel); exclPush(x, z, shel ? 2.6 : 1.4).sc = 1; out.postaja = [x, y, z]; nStop++; break; }
      if (wallG) addM(wallG, wallMat);
      if (FB) {   // the bridges' own meshes and materials: they fade while the followed car drives under (Render: dyn.tunnel; Sfx: the engine rings under the arch)
        const mA = rMat.clone(), mL = lMat.clone(), mS = sMat.clone(), mG = gMat.clone(), mW = wallMat.clone();
        addM(FB.gr, mA); addM(FB.gl, mL); addM(FB.gs, mS); addM(FB.gv, mG); addM(FB.gw, mW);
        const under = (car, m) => { const s = car && car.q ? car.q.s : -1e9; return KN.some(K => m != null ? s > K.s0 - m && s < K.s1 + m : s > K.s0 - 5 && s < K.s1 + 14); };   // (the fade: from just before the arch until the camera behind is past it; the ring: m, under it)
        out.dyn.tunnel = { mat: mW, mats: [mA, mL, mS, mG, mW], s0: Math.min(...KN.map(K => K.s0)), s1: Math.max(...KN.map(K => K.s1)), test: under };
      }
      out.propR = 150; out.propFloor = propFloorTable(null, (i, side) => { const si = side > 0 ? 1 : 0, b = bk[si][i], q = vp[si][i]; return b ? [q[0], q[1], q[2], [b.p[1][0] + 0.01, b.p[1][1]], ...(b.bank ? [b.bank[1]] : []), [b.o1, b.hl - T.hy[i] - 0.35]] : q; });   // (at a wall between the legs: down its face (and its bank) to the shelf)
      const spots = [];
      for (let i = T.idx(sStart + 30); i < T.idx(sFin - 30); i += 25) for (const side of [-1, 1]) if (!needS[side > 0 ? 1 : 0][i] && !near(i) && !(SR && SR.rez[side > 0 ? 1 : 0][i] & 1) && !SB.mouthV[side > 0 ? 1 : 0][i]) spots.push([i, side]);   // (white delineator posts where there is no rail)
      out.propStats = roadsideProps(out.props, { spots, postEdge: [1.2, 1.6], postCol: () => 0, exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
        floor: out.propFloor, skip: (i, side, x, z) => { const s = i * T.ds; return s < sStart + 30 || s > sFin - 30 || (x !== undefined && naSR(x, z)); } });
    }
    // L.embank: a sign keeps clear of the bank that comes down from the leg above, nearer to the road (its place at 0.9 m can lie inside the bank)
    const bankAt = (x, z) => { let y = -1e9; for (const m of BKH.get(Math.floor(x / BKC) * 65536 + Math.floor(z / BKC)) || []) { const si = m >= N ? 1 : 0, i = m - si * N, b = bk[si][i].bank, dx = x - T.px[i], dz = z - T.pz[i]; if (!b || Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds * 0.75) continue;
      const o = (dx * T.nx[i] + dz * T.nz[i]) * (si ? 1 : -1); if (o > b[0][0] - 1 && o < b[1][0] + 0.3) y = Math.max(y, T.hy[i] + lerp(b[0][1], b[1][1], clamp((o - b[0][0]) / (b[1][0] - b[0][0] || 1), 0, 1))); } return y; };
    const prosto = (s, side, e) => { if (L.embank) for (; e > 0.1; e -= 0.2) { const [x, z] = onSide(s, side, e); if (bankAt(x, z) < caGround(x, z) + 0.1) break; } return Math.max(0.1, e); };
    (def.curves || []).forEach(([d, , turn], k) => {
      const r = signPost(sStart + d - 90, 1, prosto(sStart + d - 90, 1, 0.9), turn > 0 ? 0 : 1, 0.95, 0.85, 2.3);
      if (r && k < 24 && L.plates !== 0) { const [px, py, pz, ii] = r, c2 = cell(8 + k); bannerQ(px, py + 0.2, pz, -T.tx[ii], -T.tz[ii], 0.5, 0.5, c2[0], c2[1], c2[2], c2[3], ban2); }
      const c = T.corners.find(q => sStart + d >= q.i0 * T.ds - 6 && sStart + d <= q.i1 * T.ds + 6); if (!c || c.sev < 2) return;
      const out_ = -turn, cc = cell(turn > 0 ? 2 : 3);
      for (const o of [-14, 0, 14]) { let [cx, cz, ci] = onSide(sStart + d + o, out_, 0.7); if (excluded(cx, cz)) continue; hold(cx, cz, 0.1); CR.avoid(cx, cz, 0.6);
        const ws = wallSign(ci, out_), dn = ws ? 0.6 : 0.2; if (ws) { cx = ws[0]; cz = ws[2]; }
        const cy = ws ? ws[1] : caGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
        box(g, cx, cy - dn, cz, 0.08, 1.3 + dn, 0.08, T.hd[ci], [0.6, 0.61, 0.63]);
        bannerQ(cx, cy + 0.75, cz, tx / tl, tz / tl, 0.7, 0.7, cc[0], cc[1], cc[2], cc[3], ban2); }
    });
    signPost(sStart + 40, 1, 1.2, 4, 0.8, 0.8, 2.2);   // the speed limit up the pass

    /* ---- the cable car (def.cables, def.pylons: OpenStreetMap): steel pylons along the line, the two ropes sagging between them, a cabin on each, the
       stations at the ends as plain concrete blocks; the ski slopes' lifts (L.chairs, Gudauri's, by cb.k): a chair lift's lower pylons (a steel tube,
       the cross-arm with a sheave train at each end), the loop of its rope with the chairs hanging every ~24 m, a pylon at least every ~110 m (where
       OpenStreetMap has the stations only, the pylons between them evenly), its stations a hut under the bull wheel's housing; a drag lift lower
       still, without the chairs; the conveyors on the slope not drawn ---- */
    let nPyl = 0;
    const ROPE_CLEAR = 7;   // m: the ropes over the road, at least (the asphalt and 2 m past its edge)
    if ((def.cables || []).length) {
      const gp = new GB(), steel = [0.42, 0.44, 0.46], rope = [0.12, 0.12, 0.13], top = [], seat = [0.22, 0.3, 0.5], frame = [0.3, 0.31, 0.33];
      const pyl = []; for (let k = 0; k + 2 < (def.pylons || []).length; k += 3) pyl.push(def.pylons.slice(k, k + 3));
      for (const cb of def.cables) {
        const ch = !L.chairs ? 0 : cb.k === 'chair_lift' ? 1 : cb.k === 'magic_carpet' ? 3 : /drag|platter|t-bar|j-bar|rope_tow/.test(cb.k || '') ? 2 : 0;   // (1 a chair lift, 2 a drag lift, 3 a conveyor)
        if (ch === 3) continue;
        const p = cb.p, pts = [];
        for (let k = 0; k < p.length / 2; k++) { const q = [p[2 * k], p[2 * k + 1]], a = pts[pts.length - 1];
          if (ch && a) { const m = Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / (ch === 1 ? 110 : 70)); for (let j = 1; j < m; j++) pts.push([lerp(a[0], q[0], j / m), lerp(a[1], q[1], j / m)]); }
          pts.push(q); }
        const n = pts.length;
        const dir = (k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
        const H = (k) => (ch ? (k === 0 || k === n - 1 ? 5 : ch === 1 ? 9 + 4 * rpHash(k, 91) : 6) : k === 0 || k === n - 1 ? 9 : 18 + 6 * rpHash(k, 91)), end = (k) => k === 0 || k === n - 1;   // (the stations' rope height, the pylons')
        const RO = ch ? 2.3 : 4.2, SG = ch ? 0.02 : 0.035;   // (the ropes' half gauge, their sag)
        for (let k = 0; k < n; k++) { const [x, z] = pts[k], [dx, dz] = dir(k); top.push([x, vrFar(x, z) + H(k), z, dx, dz]); }
        // the ropes clear the road: where a span crosses it (the asphalt and 2 m past its edge), both its ropes stay ROPE_CLEAR m above the road. Its
        // ends go up: a pylon by all of it, a station (whose rope deck rises with it) by a quarter as much, so the pylon by a station grows the most
        // (S19, docs/pregled-sveta.md: on Balea the last span hung 1-6 m over the road). A few rounds: a lifted end changes its other span too
        const ropeY = (A, B, t, span) => lerp(A[1], B[1], t) - span * SG * 4 * t * (1 - t);
        for (let it = 0, up = 1; it < 4 && up; it++) { up = 0; for (let k = 0; k + 1 < n; k++) {
          const A = top[k], B = top[k + 1]; let need = 0.05, tw = 0;
          for (const f of [-1, 1]) { const o = RO * f, ax = A[0] - A[4] * o, az = A[2] + A[3] * o, bx = B[0] - B[4] * o, bz = B[2] + B[3] * o, span = Math.hypot(bx - ax, bz - az), m = Math.ceil(span);
            for (let q = 1; q < m; q++) { const t = q / m, x = lerp(ax, bx, t), z = lerp(az, bz, t); if (vrDist(x, z) > 16) continue;
              const r = vrNear(x, z); if (r.i < 0 || r.dd > 2) continue;
              const nd = ROPE_CLEAR - (ropeY(A, B, t, span) - r.hn); if (nd > need) { need = nd; tw = t; } } }
          if (tw > 0) { const wa = end(k) ? 0.25 : 1, wb = end(k + 1) ? 0.25 : 1, s = need / ((1 - tw) * wa + tw * wb); A[1] += s * wa; B[1] += s * wb; up = 1; }
        } }
        for (let k = 0; k < n; k++) { const [x, z] = pts[k], y = vrFar(x, z), [dx, dz] = dir(k), dist = vrDist(x, z), hh = top[k][1] - y;
          if (end(k) && ch) { if (dist < 600) { const g = scen.get(x, z), a = Math.atan2(dz, dx);   // (a lift's station: the hut, the bull wheel's housing over the loop)
            box(g, x, y - 0.5, z, 6, 4.2, 5, a, [0.72, 0.71, 0.68], [0.5, 0.5, 0.5], true); box(g, x, y + 3.7, z, 8.5, 1.3, 6.2, a, [0.84, 0.82, 0.78], [0.42, 0.44, 0.47]); exclPush(x, z, 7); } continue; }
          if (end(k)) { const sb = HS ? blds.find(q => q.station && q.station.x === x && q.station.z === z) : null;
            if (sb) { const ry = sb.station.roof, t = top[k][1]; if (t - ry > 0.3) box(scen.get(x, z), x, ry - 0.1, z, 14, t - ry + 0.1, 9, Math.atan2(dz, dx), [0.72, 0.71, 0.68], [0.5, 0.5, 0.5], true); continue; }   // (the deck on the station's roof, where its rope was lifted over the road)
            if (dist < 600) { if (!(L.ownSt && L.ownSt(x, z))) box(scen.get(x, z), x, y - 0.5, z, 14, hh + 0.5, 9, Math.atan2(dz, dx), [0.72, 0.71, 0.68], [0.5, 0.5, 0.5], true); exclPush(x, z, 10); } continue; }
          if (dist > 900) continue;
          const g = scen.get(x, z), a = Math.atan2(dz, dx);   // a pylon: a tapering steel mast, the cross-arm with the two rope saddles
          if (ch) { cyl(g, x, y - 0.4, z, 0.34, hh + 0.4, 6, steel, steel, 0.24); box(g, x, y + hh - 0.3, z, 0.4, 0.4, 5.2, a, steel, null, true);   // (a lift's: the tube, the cross-arm, the sheaves)
            for (const o of [-2.3, 2.3]) box(g, x - dz * o, y + hh - 0.45, z + dx * o, 2.2, 0.3, 0.3, a, [0.26, 0.27, 0.29], null, true);
            exclPush(x, z, 2); nPyl++; continue; }
          for (let q = 0; q < 4; q++) { const f0 = q / 4, f1 = (q + 1) / 4, r0 = lerp(1.6, 0.6, f0), r1 = lerp(1.6, 0.6, f1); box(g, x, y + hh * f0 - (q ? 0 : 0.5), z, r0 * 0.9 + r1 * 0.1, hh / 4 + (q ? 0 : 0.5), r0 * 0.9 + r1 * 0.1, a, steel, null, true); }
          box(g, x, y + hh, z, 0.6, 0.5, 9, a, steel, null, true); exclPush(x, z, 3); nPyl++; }
        for (const f of [-1, 1]) for (let k = 0; k + 1 < top.length; k++) {   // the ropes: ~16 segments each span, sagging
          const A = top[k], B = top[k + 1], o = RO * f, ax = A[0] - A[4] * o, az = A[2] + A[3] * o, bx = B[0] - B[4] * o, bz = B[2] + B[3] * o, span = Math.hypot(bx - ax, bz - az);
          if (Math.min(vrDist(ax, az), vrDist(bx, bz)) > 1100) continue;
          let px = ax, py = A[1], pz = az;
          for (let q = 1; q <= 16; q++) { const t = q / 16, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = lerp(A[1], B[1], t) - span * SG * 4 * t * (1 - t);
            ouRod(gp, [px, py, pz], [x, y, z], 0.06, rope, 3); px = x; py = y; pz = z; }
          if (ch === 1 && Math.min(vrDist(ax, az), vrDist(bx, bz)) < 700) {   // (a chair lift's chairs: the hanger, the seat across the line, its back)
            const m = Math.max(1, Math.round(span / 24)), a = Math.atan2(bz - az, bx - ax), hx = (bx - ax) / (span || 1) * f * 0.28, hz = (bz - az) / (span || 1) * f * 0.28;
            for (let q = 0; q < m; q++) { const t = (q + 0.5) / m, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = lerp(A[1], B[1], t) - span * SG * 4 * t * (1 - t), g = scen.get(x, z);
              ouRod(gp, [x, y, z], [x, y - 2.3, z], 0.035, frame, 3); box(g, x, y - 2.45, z, 0.6, 0.12, 1.9, a, seat, null); box(g, x - hx, y - 2.4, z - hz, 0.07, 0.62, 1.9, a, seat, null, true); } }
        }
        top.length = 0;
        if (!ch) { const k = Math.floor(n * 0.4), A = pts[k], B = pts[Math.min(n - 1, k + 1)], x = lerp(A[0], B[0], 0.5), z = lerp(A[1], B[1], 0.5), y = (vrFar(A[0], A[1]) + vrFar(B[0], B[1])) / 2 + 12, a = Math.atan2(B[1] - A[1], B[0] - A[0]);   // a cabin
          const g = scen.get(x, z); box(g, x, y, z, 4.2, 2.6, 2.6, a, [0.8, 0.14, 0.12], [0.86, 0.86, 0.84], true); box(g, x, y + 1.1, z, 4.25, 0.9, 2.65, a, [0.18, 0.22, 0.26], null, true); ouRod(g, [x, y + 2.6, z], [x, y + 5.6, z], 0.08, steel, 4); }
      }
      addM(gp, lMat, false);
      out.marks.cable = pyl.length ? [pyl[0][0], pyl[0][1]] : null;
    }

    /* ---- the power line along the road (def.power: OpenStreetMap's line, a pole at each of its points; def.poles: which are steel towers): wooden
       poles with a steel cross-arm and three insulators, the three wires sagging between them, high over the road where the line crosses it; a pole
       that would stand on the road or its verge moved out past the barrier (or left out: the wires span its place) ---- */
    let nPole = 0, wireD = null;   // (wireD(x, z): the distance to the line on the ground, for the trees: its cleared strip through the forest)
    if (L.power && (def.power || []).length) {
      const WC = 40, wh = new Map(), segs = [];
      for (const ln of def.power) for (let k = 0; k + 3 < ln.p.length; k += 2) { const s = [ln.p[k], ln.p[k + 1], ln.p[k + 2], ln.p[k + 3]], q = segs.push(s) - 1;
        for (let a = Math.floor((Math.min(s[0], s[2]) - 8) / WC); a <= Math.floor((Math.max(s[0], s[2]) + 8) / WC); a++) for (let b = Math.floor((Math.min(s[1], s[3]) - 8) / WC); b <= Math.floor((Math.max(s[1], s[3]) + 8) / WC); b++) {
          const key = a * 65536 + b; let Lq = wh.get(key); if (!Lq) wh.set(key, Lq = []); Lq.push(q); } }
      wireD = (x, z) => { const Lq = wh.get(Math.floor(x / WC) * 65536 + Math.floor(z / WC)); let d = 1e9; if (!Lq) return d;
        for (const q of Lq) { const [ax, az, bx, bz] = segs[q], ex = bx - ax, ez = bz - az, l2 = ex * ex + ez * ez || 1, t = clamp(((x - ax) * ex + (z - az) * ez) / l2, 0, 1); d = Math.min(d, Math.hypot(x - ax - ex * t, z - az - ez * t)); }
        return d; };
      const gw = new GB(), wood = [0.4, 0.3, 0.21], steel = [0.5, 0.52, 0.54], ins = [0.74, 0.77, 0.8], wire = [0.13, 0.13, 0.14], RW = rng(L.seed + 51);
      const tow = new Set(); for (let k = 0; k + 2 < (def.poles || []).length; k += 3) if (def.poles[k + 2]) tow.add(Math.round(def.poles[k]) + ',' + Math.round(def.poles[k + 1]));
      for (const ln of def.power) {
        const p = ln.p, n = p.length / 2, top = [];
        for (let k = 0; k < n; k++) {
          let x = p[2 * k], z = p[2 * k + 1];
          const a = [p[2 * Math.max(0, k - 1)], p[2 * Math.max(0, k - 1) + 1]], b = [p[2 * Math.min(n - 1, k + 1)], p[2 * Math.min(n - 1, k + 1) + 1]], dl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, dx = (b[0] - a[0]) / dl, dz = (b[1] - a[1]) / dl;
          let nn = vrNear(x, z), ok = true;
          if (nn.i >= 0 && nn.dd < 2) { const i = nn.i, sd = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] >= 0 ? 1 : -1, o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 3.5);
            x = T.px[i] + T.nx[i] * o; z = T.pz[i] + T.nz[i] * o; nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2) ok = false; }
          const big = tow.has(Math.round(p[2 * k]) + ',' + Math.round(p[2 * k + 1])), H = big ? 16 : 9.5 + RW() * 1.5, y = caGround(x, z);
          top.push([x, y + H - 0.3, z, dx, dz]);
          if (!ok || vrDist(x, z) > 420 || excluded(x, z, 1)) continue;
          const g = scen.get(x, z), ang = Math.atan2(dz, dx);
          if (big) { for (let q = 0; q < 3; q++) box(g, x, y + H * q / 3 - (q ? 0 : 0.5), z, 1.4 - q * 0.35, H / 3 + (q ? 0 : 0.5), 1.4 - q * 0.35, ang, steel, null, true); }
          else cyl(g, x, y - 0.4, z, 0.14, H + 0.4, 5, wood, wood, 0.1);
          box(g, x, y + H - 0.62, z, 0.1, 0.12, 2.1, ang, steel, null, true);   // the cross-arm, across the line
          for (const o of [-0.85, 0, 0.85]) cyl(g, x - dz * o, y + H - 0.5, z + dx * o, 0.06, 0.3, 4, ins, ins, 0.045);   // the insulators
          exclPush(x, z, 1.6); CR.avoid(x, z, 0.8); if (!nPole) out.marks.power = [x, z]; nPole++;
        }
        for (const o of [-0.85, 0, 0.85]) for (let k = 0; k + 1 < top.length; k++) {   // the wires: ~10 segments a span, sagging (less over a hump of the ground)
          const A = top[k], B = top[k + 1], ax = A[0] - A[4] * o, az = A[2] + A[3] * o, bx = B[0] - B[4] * o, bz = B[2] + B[3] * o, span = Math.hypot(bx - ax, bz - az);
          if (Math.min(vrDist(ax, az), vrDist(bx, bz)) > 600) continue;
          let sag = span * 0.025; const mid = caGround((ax + bx) / 2, (az + bz) / 2), cl = (A[1] + B[1]) / 2 - sag - mid; if (cl < 6) sag = Math.max(0, sag - (6 - cl));
          let px = ax, py = A[1], pz = az;
          for (let q = 1; q <= 10; q++) { const t = q / 10, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = lerp(A[1], B[1], t) - sag * 4 * t * (1 - t);
            ouRod(gw, [px, py, pz], [x, y, z], 0.03, wire, 3); px = x; py = y; pz = z; }
        }
      }
      addM(gw, lMat, false);
    }

    /* ---- the col's obelisk (def.obelisk: OpenStreetMap's memorial at the top): a plain stone obelisk on a stepped plinth, no inscription ---- */
    if (def.obelisk) {
      const [x, z] = def.obelisk, y = caGround(x, z), g = scen.get(x, z), rot = PI / 4, st = [0.68, 0.65, 0.6], st2 = [0.6, 0.57, 0.52];   // (rot: the plinth's faces square with the shaft's four)
      box(g, x, y - 0.6, z, 3.4, 1.0, 3.4, rot, st2, [0.64, 0.61, 0.56]);   // the steps
      box(g, x, y + 0.35, z, 2.5, 0.55, 2.5, rot, st2, st);
      box(g, x, y + 0.9, z, 1.5, 1.2, 1.5, rot, st, st);   // the pedestal
      cyl(g, x, y + 2.1, z, 0.6, 5.2, 4, st, null, 0.36);   // the shaft, tapering (four faces)
      cone(g, x, y + 7.3, z, 0.36, 0.6, 4, st, [0.74, 0.72, 0.68], 0);   // the pyramidion
      exclPush(x, z, 4); CR.block(x, z, 3.6, 3.6, rot); out.marks.obelisk = [x, z];
    }

    // L.kraki: the ground, its slope and the spectators' circles as they were without it, only for the rocks' choices (their one random sequence runs
    // round the whole pass: another choice at a wall would shuffle every rock behind it); nobody of CR0 is drawn
    const ground0 = (x, z) => { const y = caGround(x, z); if (!kr0.size) return y;
      const G = P.G, gx = clamp((x - G.x0) / VRC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / VRC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, k = j * G.nx + i;
      if (!kr0.has(k) && !kr0.has(k + 1) && !kr0.has(k + G.nx) && !kr0.has(k + G.nx + 1)) return y;
      const at = (q) => (kr0.has(q) ? kr0.get(q) : G.h[q]), b = at(k + 1), c = at(k + G.nx);
      if (u + v <= 1) { const a = at(k); return a + u * (b - a) + v * (c - a); }
      const d = at(k + G.nx + 1); return d + (1 - u) * (c - d) + (1 - v) * (b - d); };
    const slope0 = (x, z) => Math.hypot(ground0(x + 2.5, z) - ground0(x - 2.5, z), ground0(x, z + 2.5) - ground0(x, z - 2.5)) / 5;
    const circ0 = [], CR0 = L.kraki ? Object.assign(Object.create(CR), { ppl: { put() {} }, sp: new Map([...CR.sp].map(([k, q]) => [k, q.slice()])), log: [], exclAdd: (x, z, r) => { circ0.push({ x, z, r }); } }) : null;

    /* ---- spectators: the start and the finish, the checkpoints, both sides of every hairpin, a few groups along the road ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return inLake(x, z); };
      const M = { first: 2.6, gap: 1.05, below: 1.2, maxSlope: 0.55, excluded: hard, sit: 0.25, flag: 0.12, keepBar: 1.6 };
      const run = (sa, sb, side, o) => { sa = Math.max(sa, 8); sb = Math.min(sb, T.len - 8);
        if (CR0) crowdRun(CR0, sa, sb, side, Object.assign({}, M, o, { gH: ground0, strip: false }));
        crowdRun(CR, sa, sb, side, Object.assign({}, M, o, L.fansVse ? { dens: o.dens * L.fansVse } : null)); };   // (L.fansVse: a pass with all its groups thinner)
      for (const sd of [-1, 1]) { run(sStart - 70, sStart + 70, sd, { rows: 3, dens: 0.6, label: 'PL start' }); run(sFin - 70, sFin + 14, sd, { rows: 3, dens: 0.6, label: 'PL finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 24, s0 + 20, side, { rows: 2, dens: 0.55, label: 'PL cp+' }); run(s0 - 20, s0 + 16, -side, { rows: 2, dens: 0.4, label: 'PL cp-' }); });
      const fw = L.fansK ?? 1;   // (L.fansK: fewer of them at the hairpins and along the road)
      (def.curves || []).forEach(([d, , turn], k) => { const sm = sStart + d; for (const sd of [-1, 1]) run(sm - 22, sm + 22, sd, { rows: 3, dens: (sd === turn ? 0.5 : 0.35) * fw, flag: 0.18, label: 'PL hairpin ' + (k + 1) }); });
      for (let s = sStart + 400; s < sFin - 300; s += 600) { const sd = rpHash(Math.round(s), 7) < 0.5 ? -1 : 1; run(s, s + 24, sd, { rows: 2, dens: 0.35 * fw, clump: 0.9, label: 'PL group' }); }
    }
    const crowdE = new Set(CR.circ.map((e) => exclPush(e.x, e.z, e.r)));
    const inC = (e, x, z) => (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r;
    const excluded0 = !CR0 ? (x, z) => excluded(x, z, 1) : (x, z) => excl.some((e) => !e.sc && !crowdE.has(e) && inC(e, x, z)) || circ0.some((e) => inC(e, x, z));
    const moved = (x, z, r) => { if (!CR0) return false; if (excluded(x, z, 1)) return true;   // (a rock that would now stand among the people or at a new wall: drawn into off)
      for (const k of kr0.keys()) { const G = P.G; if (Math.hypot(G.x0 + (k % G.nx) * VRC - x, G.z0 + Math.floor(k / G.nx) * VRC - z) < r + VRC) return true; } return false; };

    /* ---- the trees and shrubs (instanced per 96 m chunk): spruce in the forest (lc 1), dwarf pine and juniper in mats (lc 2), a few dwarf pines on the
       pasture; none on the rock, the scree, the snow or the cliffs. L.vegLC(x, z, c): a pass's own class for them alone (Gudauri's woods
       and scrub from the map, js/world-gudauri-obcestje.js); the ground's stays ---- */
    const tMatT = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut);
    const larch = L.forest === 'larch', med = L.forest === 'med';   // (the forest's tall trees first: the spruce, or the larch and then the stone pine in tk[3]; the Mediterranean's: the Aleppo pine, the macchia, the càrritx, the holm oak)
    const tk = (larch ? [3, 1, 2, 4] : med ? [5, 6, 7, 8] : [0, 1, 2]).map(k => new IChunks(plTreeGeo(k), tMatT, 96));
    const tkOwn = tk.length; if (L.treeGeo) for (const geo of L.treeGeo()) tk.push(new IChunks(geo, tMatT, 96));   // (a pass's own trees after the shared ones, kinds tkOwn, tkOwn + 1, ... for L.tree: Kanaba's, js/world-kanaba.js)
    let nTrees = 0;
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(70000 * dens), RT = rng(L.seed + 61), SP = 3.6 / Math.sqrt(dens);
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(240)) continue;
          if (hd > LOD.radius(90) && ((Math.floor(xx / SP) + Math.floor(zz / SP)) & 1)) continue;   // (farther out every other spot)
          if (L.treeFar && hd > LOD.radius(L.treeFar) && (Math.floor(zz / SP) & 1)) continue;   // (L.treeFar: beyond it one spot in four, its draws as ever)
          const c0 = vrLC(x, z), c = L.vegLC ? L.vegLC(x, z, c0) : c0, p = med ? (c === 1 ? 0.5 : c === 2 ? 0.55 : c === 0 ? 0.16 : c === 7 ? 0.07 : c === 4 ? 0.02 : 0)   // (the karst: shrubs and tussocks in the grass, a few in the cracks of the bare rock)
            : c === 1 ? 0.55 : c === 2 ? 0.62 : c === 0 ? 0.015 + 0.05 * sstep(0.62, 0.8, P.n5(x * 1.3 + 40, z * 1.3)) : 0;
          if (r1 > p) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2.2) continue; if (holds && nn.i >= 0 && nn.dd < 7) hold(x, z, 0.35);
          if (excluded(x, z) || inLake(x, z)) continue;
          const sl = caSlope(x, z); if (sl > 1.1) continue;
          const y = caGround(x, z); if (plSnow(x, z, y + base, 1 / Math.sqrt(1 + sl * sl), 0, 0) > 0.4) continue;
          let sp = med ? (c === 1 ? (r3 < 0.6 ? 0 : r3 < 0.8 ? 3 : 1) : c === 2 ? (r3 < 0.08 ? 3 : r3 < 0.8 ? 1 : 2) : c === 0 ? (r3 < 0.03 ? 0 : r3 < 0.08 ? 3 : r3 < 0.45 ? 1 : 2) : r3 < 0.5 ? 1 : 2)
            : c === 1 && r3 < 0.7 ? 0 : r3 < 0.75 ? 1 : 2;
          if (larch && c === 0 && r3 < 0.3 && y + base < L.treeline + 60) sp = 0;   // (the larch forest: lone larches and stone pines on the pasture up to the treeline)
          if (larch && sp === 0 && P.n2(x * 0.8 + 70, z * 0.8 - 40) + (r4 - 0.5) * 0.3 > 0.6) sp = 3;   // (the stone pine: in clumps, about a third of the trees)
          if ((sp === 0 || sp === 3) && wireD && wireD(x, z) < 7) continue;   // (none under the power line: its strip is kept clear)
          if (L.shrubR && (sp === 1 || sp === 2) && hd > LOD.radius(L.shrubR)) continue;   // (shrubR: the dwarf pine and the juniper only so far from the road, beyond it the ground's own shrub colour; the phone's load where they are many)
          let hgt, wid, col;
          if (sp === 0) { hgt = 10 + r4 * 12; wid = hgt * (L.trop ? 0.62 + r2 * 0.2 : 0.3 + r2 * 0.08); col = [0.9 + r2 * 0.2, 0.92 + r4 * 0.16, 0.92 + r3 * 0.16]; }
          else if (sp === 1) { hgt = 0.9 + r4 * 1.4; wid = 2.2 + r2 * 3.2; col = [0.9 + r3 * 0.2, 0.95 + r4 * 0.1, 0.9]; }
          else { hgt = 0.5 + r4 * 0.6; wid = 1.4 + r2 * 2; col = [0.95 + r3 * 0.1, 0.98, 0.95]; }
          if (med) {   // the Aleppo pine (tall, its crown wide and flat), the holm oak (round, dark), the macchia's bushes and the càrritx's tussocks
            if (sp === 0) { hgt = 7 + r4 * 8; wid = hgt * (0.6 + r2 * 0.2); col = [0.9 + r2 * 0.2, 0.92 + r4 * 0.16, 0.9 + r3 * 0.14]; }
            else if (sp === 3) { hgt = 4 + r4 * 4; wid = hgt * (0.8 + r2 * 0.2); col = [0.9 + r3 * 0.16, 0.92 + r4 * 0.14, 0.92 + r2 * 0.12]; }
            else if (sp === 1) { hgt = 0.8 + r4 * 1.4; wid = 1.6 + r2 * 2; col = [0.88 + r3 * 0.24, 0.92 + r4 * 0.16, 0.9 + r2 * 0.12]; }
            else { hgt = 0.6 + r4 * 0.5; wid = 0.9 + r2 * 0.7; col = [0.92 + r3 * 0.16, 0.95 + r4 * 0.1, 0.95]; }
          }
          if (larch && (sp === 0 || sp === 3)) {   // the larch and the stone pine: broader than the spruce, lower and stunted towards the treeline
            const tl = sstep(L.treeline + 100, L.treeline - 150, y + base);
            if (sp === 0) { hgt = (9 + r4 * 11) * (0.5 + 0.5 * tl); wid = hgt * (0.36 + r2 * 0.1); col = [0.9 + r2 * 0.2, 0.92 + r4 * 0.14, 0.86 + r3 * 0.14]; }
            else { hgt = (6 + r4 * 7) * (0.55 + 0.45 * tl); wid = hgt * (0.52 + r2 * 0.12); col = [0.9 + r3 * 0.16, 0.94 + r4 * 0.12, 0.94 + r2 * 0.12]; }
          }
          if (L.tree) { const t = L.tree(x, z, c, sp, hgt, wid, col, r2, r3, r4, tkOwn); if (!t) continue; [sp, hgt, wid, col] = t; }   // (a pass's own species and sizes, no random draws of its own: L.treeGeo's kinds)
          tk[sp].add(x, y - 0.15, z, r1 * 70, wid, hgt, col);
          if (++nTrees >= maxT) break grid;
        }
      }
    }
    if (L.bkCap && med) {   // the scrub on the banks under the low walls between the legs (L.bkCap, Kotor's): the macchia's bushes every few metres down
      // the bank, now and then a small holm oak on its lower half (the real slope between the legs is green with them); none over
      // the asphalt: a crown stays 0.3 m behind the barrier's line of every leg near it, smaller where the bank is narrow, left out under 40 % (the frozen as they were)
      const RB = rng(L.seed + 67), clump = new IChunks(plTreeGeo(9), tMatT, 96);
      // (L.bkClear, Sa Calobra's: none whose crown would hang over the asphalt of any leg, the lower one's above all, with so many metres to spare: its
      // widest reach round its stem and its top against every sample of the road; the draws below stay the same, so the others stand where they stood)
      const reach = (ic) => { const p = ic.base.attributes.position.array; let r = 0, h = 0; for (let k = 0; k < p.length; k += 3) { r = Math.max(r, Math.hypot(p[k], p[k + 2])); h = Math.max(h, p[k + 1]); } return [r, h]; };
      const rcC = L.bkClear && reach(clump), rcO = L.bkClear && reach(tk[3]);
      const hangs = (x, y, z, wid, hgt, rc) => { const R = T.w + rc[0] * wid + L.bkClear, top = y + rc[1] * hgt; for (let k = 0; k < N; k++) { const dx = x - T.px[k], dz = z - T.pz[k]; if (dx * dx + dz * dz < R * R && top > T.hy[k]) return true; } return false; };
      for (const [si, side] of [[0, -1], [1, 1]]) for (let i = 0; i < N; i++) { const b = bk[si][i]; if (!b || !b.bank) continue;
        const r1 = RB(), r2 = RB(), r3 = RB(), r4 = RB(); if (r1 < 0.6) continue;
        const [t, f] = b.bank, oak = r3 < 0.08 && f[1] < -6, u = oak ? 0.55 + 0.25 * r2 : 0.15 + 0.7 * r2, o = lerp(t[0], f[0], u) + 0.35, yy = T.hy[i] + lerp(t[1], f[1], u) - 0.3;
        const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
        const hgt = oak ? 3.8 + r4 * 3 : 2.0 + r4 * 1.8, W = oak ? hgt * (0.75 + r2 * 0.2) : 3.6 + r2 * 2.8, km = def.test || def.pending ? 1 : Math.min(1, (vrNear(x, z).dd - 0.3) / (W * 0.62)); if (km < 0.4) continue;   // (km: the crown, 0.6 of its width, up to the barrier)
        const rcT = oak ? rcO : rcC; if (rcT && hangs(x, yy, z, W * km, hgt * km, rcT)) continue;
        if (oak) tk[3].add(x, yy, z, r1 * 70, W * km, hgt * km, [0.9 + r3 * 0.16, 0.92 + r4 * 0.14, 0.92 + r2 * 0.12]);
        else clump.add(x, yy, z, r1 * 70, W * km, hgt * km, [0.86 + r3 * 0.26, 0.9 + r4 * 0.18, 0.88 + r2 * 0.14]);
        nTrees++; }
      clump.addTo(root, true); }
    const lt = World.rastje ? World.rastje.listje(def, tk) : null;   // (Realizem G: the measured hue on the spruce's and the mats' green vertices)
    tk.forEach((t, k) => t.addTo(root, !(L.shrubShadow === 0 && (k === 1 || k === 2))));   // (L.shrubShadow 0: the dwarf pine and the juniper cast none)
    treeLod(root, out, tMatT);   // (the trees' LOD past 60 m on NIZKA: below)

    /* ---- the pasture's plants (instanced per 96 m chunk): tufts of grass, cushions of flowers, boulders; stones on the scree and by the road ---- */
    const pMat = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut);
    const wMat = tuftWindMat(out.dyn.wind || (out.dyn.wind = { value: 0 })), wB = wMat.onBeforeCompile; ouCutMat(wMat, cut);   // (the grass: in the wind, and the cut)
    { const cB = wMat.onBeforeCompile; wMat.onBeforeCompile = (sh) => { wB(sh); cB(sh); }; wMat.customProgramCacheKey = () => 'tuftWindCut'; wMat.side = THREE.FrontSide; }
    const plo = !!L.plantLo && LOD.tier === 0;   // (L.plantLo, Furka's: on NIZKA the flower cushions and the stones lighter, at the same spots, as Beartooth's)
    const big = plo && !!L.plantBig;   // (L.plantBig, with plantLo: the grass and the boulders in bigger chunks too, fewer draws)
    const pk = [0, 1, 2, 3].map(k => new IChunks(plo && (k === 1 || k === 3) ? API.ownRnd(() => API.btPlantGeo(k, true)) : API.btPlantGeo(k), k === 0 ? wMat : pMat, k === 3 ? 64 : !big ? 96 : k === 0 ? 128 : k === 2 ? 192 : 96));
    const flowerC = [[1.0, 0.92, 0.35], [0.66, 0.5, 0.95], [1, 1, 1], [0.95, 0.5, 0.75], [0.5, 0.65, 1.0]];
    let nPlants = 0;
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(60000 * dens), RT = rng(L.seed + 71), SP = 3.4 / Math.sqrt(dens);
      const rc = L.rockCols;
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(L.plantR ? L.plantR[0] : 220)) continue;   // (L.plantR: a pass's own reach for the small plants, Furka's)
          if (hd > LOD.radius(L.plantR ? L.plantR[1] : 70) && ((Math.floor(xx / SP) + Math.floor(zz / SP)) & 1)) continue;
          const c = vrLC(x, z);
          let kind = -1;
          if (c === 0) kind = r1 < 0.5 ? 0 : r1 < 0.58 ? 1 : r1 < 0.62 ? 2 : -1;
          else if (c === 2) kind = r1 < 0.2 ? 0 : -1;
          else if (c === 4) kind = r1 < 0.16 ? 2 : r1 < 0.2 ? 0 : -1;
          else if (c === 7) kind = r1 < 0.12 ? 2 : r1 < 0.4 ? 3 : -1;
          else if (c === 1) kind = r1 < 0.05 ? 0 : -1;
          if (kind === 1 && L.flowers != null && RT() > L.flowers) continue;   // (L.flowers: fewer cushions of flowers, Sa Calobra's dry summer)
          if (kind < 0) continue;
          const y0 = caGround(x, z), sl = caSlope(x, z); if (sl > (kind >= 2 ? 1.1 : 0.85)) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 1.6) continue;
          if (excluded(x, z) || inLake(x, z)) continue;
          const ny = 1 / Math.sqrt(1 + sl * sl); if (plSnow(x, z, y0 + base, ny, 0, 0) > 0.35) continue;
          if (kind < 2 && L.brezTrave && L.brezTrave(x, z)) continue;   // (Darvaz: no tuft in the brook)
          if (kind === 0) pk[0].add(x, y0 - 0.05, z, r2 * TAU, 0.45 + r3 * 0.5, 0.25 + r4 * 0.3, [0.92 + r2 * 0.16, 0.95 + r3 * 0.1, 0.9 + r4 * 0.16]);
          else if (kind === 1) pk[1].add(x, y0 - 0.06, z, r2 * TAU, 0.4 + r3 * 0.6, 0.25 + r4 * 0.25, flowerC[Math.floor(r4 * flowerC.length)]);
          else if (kind === 3 || !noR(x, z)) { const q = rc[Math.floor(r2 * rc.length)], k = (0.85 + r3 * 0.3) / 0.62, dp = L.skaleV && kind === 2 ? 1.35 * sl * (0.6 + r3 * 1.8) : 0;   // (L.skaleV: a block on a slope reaches as much deeper, its top where it was)
            pk[kind].add(x, y0 - (kind === 2 ? 0.15 : 0.04) - dp * 0.45, z, r4 * TAU, kind === 2 ? 0.6 + r3 * 1.8 : 0.8 + r3, (kind === 2 ? 0.45 + r4 * 1.2 : 0.8 + r4) + dp, [q[0] * k, q[1] * k, q[2] * k]); }
          if (++nPlants >= maxT) break grid;
        }
      }
      const RS = rng(L.seed + 77), maxS = Math.round(16000 * dens); let nS = 0;   // the stones by the road: little clusters strewn beside it, thinning out over ~30 m
      edge: for (let s = 12; s < T.len - 12; s += 1.3 / dens) for (const side of [-1, 1]) {
        const o = 1.7 + Math.pow(RS(), 2) * 30, [x, z] = onSide(s, side, o), r1 = RS(), r2 = RS(), r3 = RS();
        if (vrNear(x, z).dd < 1.2 || excluded(x, z) || inLake(x, z)) continue;
        const y0 = caGround(x, z), sl = caSlope(x, z), c = vrLC(x, z); if (sl > 1.15 || (c !== 4 && c !== 7 && r1 < 0.5)) continue;
        const q = rc[Math.floor(r2 * rc.length)], k = (0.84 + r3 * 0.28) / 0.62, sc = 0.8 + r1 * 1.1; pk[3].add(x, y0 - 0.04, z, r2 * TAU, sc, sc * (0.8 + r3 * 0.5), [q[0] * k, q[1] * k, q[2] * k]);
        if (++nS >= maxS) break edge;
      }
    }
    if (PLT) { const ca = pk[0].base.attributes.color, q = ca.array;   // (Realizem G: the tufts take the ground's hue: their green vertices; the unit tuft is this build's own)
      for (let k = 0; k < q.length; k += ca.itemSize) if (q[k + 1] > q[k]) { q[k] *= PLT[0]; q[k + 1] *= PLT[1]; q[k + 2] *= PLT[2]; } ca.needsUpdate = true; }
    if (PLT || lt) out.rastje = { moc: World.rastje.MOC, tla: PLT, drevesa: lt };
    for (const t of pk) t.addTo(root, false);

    /* ---- the slopes: blocks at the foot of the cuts, crags and slabs where the slope rises steep beside the road, old snow in the shady gullies high up ---- */
    let nSnow = 0;
    {
      let RV = rng(L.seed + 81); const rc = L.rockCols;
      /* L.skaleV (Darvaz): no rock hangs over a steep slope: each one lies along it. A writer in place of the batch g: every corner of the
         rock (its centre x, z, its foot yb, its top yt) goes up or down with the ground under it, the foot by all of it and 0.35 m into the
         ground, the top by three quarters. The same corners, the same random numbers: no vertices or draw calls of its own */
      const seat = !L.skaleV ? (g) => g : (g, x, z, yb, yt) => { const y0 = caGround(x, z), mv = (p) => { const t = clamp((p[1] - yb) / (yt - yb), 0, 1); return [p[0], p[1] - 0.35 * (1 - t) + (1 - 0.25 * t) * (caGround(p[0], p[2]) - y0), p[2]]; };
        return { quadO: (a, b, c, d, col, inn) => g.quadO(mv(a), mv(b), mv(c), mv(d), col, mv(inn)), triO: (a, b, c, col) => { a = mv(a); b = mv(b); c = mv(c); g.triO(a, b, c, col, [a[0], Math.min(a[1], b[1], c[1]) - 50, a[2]]); } }; };
      // (P.nagib0, Darvaz: the slope before the pass's own shaping of the ground: what decides where a rock stands, so the random sequence and the rocks'
      // places stay. L.skaleV: a rock at most as wide as the room to the rail, dd the way to the barrier line; 1.15: the corners' jitter)
      const slRV = P.nagib0 || slope0, kRail = (r, dd) => L.skaleV ? Math.min(1, (dd - 0.5) / (r * 1.15)) : 1;
      // (L.cragSit, Sa Calobra's: a stone stands on the lowest ground under its outline, up to k times its own height tall, so a ledge out of the slope;
      // set by the ground under its middle alone it hung in the air on the downhill side of a steep slope, a dark slab over its own shadow. The random
      // numbers stay as they were: only the height and the foot are others). Gives [the middle's height, the half height] as rock() takes them
      const sit = (x, y, z, rx, ry, rz, rot, top, k) => { if (!L.cragSit) return [y, ry]; const c = Math.cos(rot), s = Math.sin(rot), y0 = y - 0.4 * ry, h = (0.4 + top) * ry; let lo = y0;
        for (let q = 0; q < 12; q++) { const a = q / 12 * TAU, u = Math.cos(a) * rx * 0.95, v = Math.sin(a) * rz * 0.95; lo = Math.min(lo, caGround(x + u * c - v * s, z + u * s + v * c) - 0.1); }
        const r = Math.min(y0 + h - lo, h * k) / (0.4 + top);
        return [lo + 0.4 * r, r]; };
      for (let s = 10; s < T.len - 10; s += 6) for (const side of [-1, 1]) {   // blocks at the foot of the cuts
        if (RV() > 0.32) continue;
        const o = 1.6 + Math.pow(RV(), 1.5) * 36, [x, z] = onSide(s, side, o), sz = 0.4 + RV() * 1.4; if (vrNear(x, z).dd < sz + 0.6 || excluded0(x, z) || inLake(x, z) || vrDist(x, z) > Math.min(LOD.cap(90), L.blockFar || Infinity)) continue;   // (L.blockFar: a pass's own reach, Furka's)
        const y = caGround(x, z), sl = slRV(x, z), c = vrLC(x, z), kb = kRail(sz * 1.25, vrNear(x, z).dd); if (sl < 0.3 && c !== 4 && c !== 7) continue; hold(x, z, sz * 0.65);
        const rot = RV() * TAU, [cy, ry] = sit(x, y + sz * 0.3, z, sz * 1.25 * kb, sz, sz * kb, rot, 0.28, 1.4);
        rock(seat(naSR(x, z) || moved(x, z, sz) ? off : noRg(x, z) || scen.get(x, z), x, z, cy - 0.4 * ry, cy + 0.28 * ry), x, cy, z, sz * 1.25 * kb, ry, sz * kb, rot, vary(rc[Math.floor(RV() * rc.length)], RV, 0.1), RV, 0.28);
      }
      if (L.cragDraws) { RV = rng(L.seed + 81); for (let k = 0, n = L.cragDraws[LOD.tier]; k < n; k++) RV(); }   // (L.cragDraws: the crags' numbers start where they did when the blocks above drew that many: a pass's crags stay where they stood when its ground changed under a few blocks, Gudauri's; by the graphics tier, NIZKA first: the blocks' reach, and with it their draws, is the tier's)
      for (let s = 16; s < T.len - 16; s += 14) for (const side of [-1, 1]) {   // crags and slabs where the slope is steep (the schist: flatter, tilted slabs)
        if (RV() < 0.4) continue;
        const [x, z] = onSide(s, side, 8 + RV() * 80); if (excluded0(x, z) || vrNear(x, z).dd < 6 || vrDist(x, z) > Math.min(LOD.cap(110), L.cragFar || Infinity)) continue;   // (L.cragFar: a pass's own reach, Furka's; L.blend: on its steeper slope a crag as tall as the slope is steep, no slab hanging over it)
        const sl = slRV(x, z); if (sl < 0.6 && vrLC(x, z) !== 4) continue;
        const y = caGround(x, z), g = scen.get(x, z), n = 2 + Math.floor(RV() * 3), b0 = vary(rc[Math.floor(RV() * rc.length)], RV, 0.06);
        for (let q = 0; q < n; q++) { const rF = 2 + RV() * 4, r0 = rF * (L.cragK || 1), qx = x + (RV() - 0.5) * 9, qz = z + (RV() - 0.5) * 9, qs = L.blend && !L.cragK ? Math.min(1.2, caSlope(qx, qz)) : 0, qy = caGround(qx, qz) - (L.cragK ? r0 * 0.6 * Math.min(caSlope(qx, qz), 1.6) : r0 * 0.5 * qs), dd = vrNear(qx, qz).dd; if (dd < (L.cragSeat ? rF : r0) + 1) continue;   // (L.cragK: smaller crags, sunk into the slope so none stands out over its lower side, Kanaba's)
          const go = naSR(qx, qz) || moved(qx, qz, r0) || (L.noCrag && L.noCrag(qx, qz, r0 * 1.35)) || (L.skaleV && inLake(qx, qz)) ? off : noRg(qx, qz, g) || g, kd = 0.4 + RV() * 0.3, kr = L.skaleV ? Math.min(1 / Math.hypot(1, caSlope(qx, qz)), kRail(r0 * 1.3, dd)) : 1;   // (L.skaleV: none in the river; as long along the slope as elsewhere on the flat)
          const rz = r0 * (0.8 + RV() * 0.4) * kr, rot = RV() * TAU; let yc = qy + r0 * 0.15, ry = r0 * (L.cragSeat ? kd : Math.max(kd, qs));
          if (L.cragSeat) {   // (L.cragSeat, Šipka's: the same crags stand as at full size (the same draws: nothing else moves), and each sits down to the lowest ground under it, no gap on its lower side)
            const rr = Math.max(r0 * 1.3 * kr, rz) * 0.95; let lo = 1e9; for (let k = 0; k < 8; k++) lo = Math.min(lo, caGround(qx + Math.cos(k * PI / 4) * rr, qz + Math.sin(k * PI / 4) * rr));
            yc = Math.min(yc, lo + ry * 0.6 - 0.1); }
          else [yc, ry] = sit(qx, yc, qz, r0 * 1.3 * kr, ry, rz, rot, 0.22, 2.2);
          if (L.skaleDol) {   // (L.skaleDol, Kali Gandaki's: the block's foot on the lowest ground under it, not on that at its middle: on a steep slope its lower side hung in the air)
            const c = Math.cos(rot), sn = Math.sin(rot); let low = qy;
            for (let k = 0; k < 16; k++) for (const f of [0.5, 0.95]) { const lx = Math.cos(k * TAU / 16) * r0 * 1.3 * kr * f, lz = Math.sin(k * TAU / 16) * rz * f; low = Math.min(low, caGround(qx + lx * c - lz * sn, qz + lx * sn + lz * c)); }
            yc = Math.min(yc, low + ry * 0.4 - 0.2); }
          rock(seat(go, qx, qz, yc - 0.4 * ry, yc + 0.22 * ry), qx, yc, qz, r0 * 1.3 * kr, ry, rz, rot, vary(b0, RV, 0.06), RV, 0.22); }
      }
      API.ROCK_SMOOTH = true;
      const G = P.G, Lt = VRC * VRT;   // the old snow: flat white patches where the snow lies, on the full tiles
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        for (let k = 0; k < 6; k++) { const x = G.x0 + (ti + RV()) * Lt, z = G.z0 + (tj + RV()) * Lt, y = ground0(x, z), sl = slope0(x, z), nn = vrNear(x, z);
          if (nn.i >= 0 && nn.dd < 4) continue; const sn = plSnow(x, z, y + base, 1 / Math.sqrt(1 + sl * sl), 0, 0); if (sn < 0.6) continue;
          ico(naSR(x, z) || moved(x, z, 7) ? off : scen.get(x, z), x, y - 0.4, z, 3 + RV() * 4, 0.16, L.snowC, RV, 0.1); nSnow++; }
      }
      if (SNEG) {   // (sneg=1, 2) the land cover's snow cells (16 m): two to four flat patches over each cell the terrain's tiles reach, smaller and
        // sunk on the uphill side where the gully is steep, none on a face steeper than the ground colour's snow (plSnow); their own numbers,
        // so nothing else of the build moves
        const RS = rng(L.seed + 61), LC = P.L, lc = P.lc;
        for (let j = 0; j < LC.nz; j++) for (let i = 0; i < LC.nx; i++) {
          if (lc[j * LC.nx + i] !== 6) continue;
          const cx = LC.x0 + (i + 0.5) * LC.cell, cz = LC.z0 + (j + 0.5) * LC.cell, ti = Math.floor((cx - G.x0) / Lt), tj = Math.floor((cz - G.z0) / Lt);
          if (ti < 0 || tj < 0 || ti >= G.ntx || tj >= G.ntz || !plTileOn(ti, tj)) continue;
          const n = 2 + Math.floor(RS() * 3);
          for (let q = 0; q < n; q++) { const x = cx + (RS() - 0.5) * LC.cell * 0.8, z = cz + (RS() - 0.5) * LC.cell * 0.8, y = caGround(x, z), sl = caSlope(x, z), nn = vrNear(x, z);
            if ((nn.i >= 0 && nn.dd < 4) || 1 / Math.sqrt(1 + sl * sl) < 0.4) continue;
            const r = (3 + RS() * 3) / (1 + sl);
            ico(naSR(x, z) ? off : scen.get(x, z), x, y - 0.3 - r * sl * 0.6, z, r, 0.16, L.snowC, RS, 0.12); nSnow++; }
        }
      }
      API.ROCK_SMOOTH = false;
    }

    /* ---- the flocks: sheep grazing on the pasture, a shepherd with each ---- */
    let nSheep = 0;
    if (L.sheep) {
      const RF = rng(L.seed + 91), sh = new IChunks(plSheepGeo(), pMat, 96);
      for (const f of [0.18, 0.55, 0.82]) {
        for (let tries = 0; tries < 30; tries++) { const s = sStart + f * (sFin - sStart) + (RF() - 0.5) * 200, side = RF() < 0.5 ? -1 : 1, ex = 25 + RF() * 60, [cx, cz, ci] = onSide(s, side, ex);
          if (excluded(cx, cz, 1) || inLake(cx, cz) || vrLC(cx, cz) !== 0 || caSlope(cx, cz) > 0.5) continue;
          const n = 14 + Math.floor(RF() * 14); let placed = 0;
          for (let k = 0; k < n * 3 && placed < n; k++) { const x = cx + (RF() - 0.5) * 40, z = cz + (RF() - 0.5) * 40, nn = vrNear(x, z); if ((nn.i >= 0 && nn.dd < 4) || excluded(x, z, 1) || inLake(x, z) || caSlope(x, z) > 0.6) continue;
            const a0 = RF() * TAU, s0 = 0.9 + RF() * 0.25, s1 = 0.9 + RF() * 0.2; if (!naSR(x, z)) { sh.add(x, caGround(x, z), z, a0, s0, s1, [1, 1, 1]); nSheep++; } placed++; }
          const pa = RF() * TAU; if (!naSR(cx + 6, cz - 4)) person(cx + 6, cz - 4, pa, [0.32, 0.26, 0.2]); exclPush(cx, cz, 24);
          (out.flocks || (out.flocks = [])).push([Math.round(s - sStart), side, Math.round((side > 0 ? T.br[ci] : T.bl[ci]) + ex), placed]);   // (for their sound, js/sfx-okolje.js FLOCKS: metres after the start, the side, the middle's metres off the road's centre, how many)
          break; }
      }
      sh.addTo(root, true);
    }

    /* ---- sett paving over the asphalt (L.setts: [[s0, s1], ...] in m after the start line, the OSM ways tagged surface=sett; Šipka just past the pass): one mesh,
       the stones' picture 2 m across and along, a little above the road and its lines (a sett stretch has no painted lines); the look only, the grip the road's ---- */
    if (L.setts && L.setts.length) {
      const gS = new GB(true), sMat2 = new THREE.MeshLambertMaterial({ map: plSettTex(), vertexColors: true }); out.ownTex.push(sMat2.map);
      for (const [a0, a1] of L.setts) { const i0 = clamp(Math.round((sStart + a0) / T.ds), 0, N - 1), i1 = clamp(Math.round((sStart + a1) / T.ds), 0, N - 1);
        for (let i = i0; i < i1; i++) { const j = i + 1, v0 = i * T.ds / 2, v1 = j * T.ds / 2, q = (k) => { const l = 0.95 + 0.08 * rpHash(k >> 1, 91); return [l, l, l]; };
          for (const [o0, o1] of [[-w, 0], [0, w]]) gS.quadUp(Pt(i, o0, 0.045), Pt(i, o1, 0.045), Pt(j, o1, 0.045), Pt(j, o0, 0.045), [q(i), q(i), q(j), q(j)], [[(o0 + w) / 2, v0], [(o1 + w) / 2, v0], [(o1 + w) / 2, v1], [(o0 + w) / 2, v1]]); } }
      addM(gS, sMat2, false); out.setts = L.setts.length;
    }

    API.vergeTop = vergeTop;   // (for L.extra and the edge files chained after it only)
    if (L.extra) L.extra({ scen, root, out, P, excluded, onSide, verge: vergeAt, matV, CR, crSoft, excl, exclPush, hold, inLake, fans, sStart, sFin, padF, pulls, vergeAt, tMat, T, vp, addM, settTex: plSettTex });   // (a pass's own landmarks, built by its own file: js/world-medeu.js)
    API.vergeTop = null;

    /* ---- the puddles of a race in the rain (T.puddles; as Sani Pass') ---- */
    if (T.puddles && T.puddles.length) {
      const g = new GB(), PP = (s, d) => { const f = s / T.ds, i = clamp(Math.floor(f), 0, T.N - 2), t = f - i, j = i + 1, nx = lerp(T.nx[i], T.nx[j], t), nz = lerp(T.nz[i], T.nz[j], t);
        return [lerp(T.px[i], T.px[j], t) + nx * d, lerp(T.hy[i], T.hy[j], t) + 0.035, lerp(T.pz[i], T.pz[j], t) + nz * d]; };
      const SKY = [0.55, 0.59, 0.63], MID = [0.36, 0.36, 0.37], RIM = [0.3, 0.3, 0.31], n = 14, RP = rng(L.seed + 97);
      for (const [s, d, hl, hw] of T.puddles) {
        const c = PP(s, d), below = [c[0], c[1] - 5, c[2]], ph = RP() * TAU, wob = [];
        for (let k = 0; k < n; k++) { const a = k / n * TAU; wob.push([Math.cos(a), Math.sin(a), 0.84 + 0.16 * Math.sin(a * 3 + ph) * Math.cos(a * 2 - ph)]); }
        const ring = (f) => wob.map(([cx, sz, ww]) => PP(s + cx * hl * ww * f, d + sz * hw * ww * f)), I = ring(0.62), O = ring(1);
        for (let k = 0; k < n; k++) { const m = (k + 1) % n; g.triO(c, I[k], I[m], SKY, below); g.triO(I[k], O[k], O[m], MID, below, RIM, RIM); g.triO(I[k], O[m], I[m], MID, below, RIM, MID); }
      }
      const m = new THREE.Mesh(g.geometry(), new THREE.MeshBasicMaterial({ vertexColors: true })); m.matrixAutoUpdate = false; m.visible = false; m.name = 'puddles'; root.add(m);
      out.dyn.wet = { puddles: m, road: rMat, ground: gMat, base: { sh: 0, sp: 0 } };
    }

    /* ---- the view beyond the corridor (def.farDem: the ridges of the cirque, the valley below; irFar, World.update moves it with the camera); finish the meshes ---- */
    const FAR = API.irFar ? API.irFar(L.far.wet || L.far.hz ? Object.assign((A, sl, q) => plFarCol(A, sl, q), { wet: L.far.wet, hz: L.far.hz }) : plFarCol) : null; if (FAR) { FAR.mesh.visible = false; root.add(FAR.mesh); out.dyn.irFar = FAR; }   // (hidden until the first World.update)
    if (FAR && L.farPost) L.farPost(FAR);   // (a road's own touch to the far view's colours: Vaoala's reef and mangroves)
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    if (HS) HS.addTo(sceneryGroup);   // (the builder's houses: one material, the façade atlas)
    if (FAR && def.farDem.ice) plFarIce(FAR);   // (the glaciers on the horizon)
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: plAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: plAtlas2(), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    crowdFinish(CR, root, out);
    const hpG = (i, side, o) => { const si = side > 0 ? 1 : 0, v = vp[si][i]; if (o <= v[v.length - 1][0]) { let k = 1; while (k < v.length - 1 && o > v[k][0]) k++; const [o0, y0] = v[k - 1], [o1, y1] = v[k]; return y0 + (y1 - y0) * Math.max(0, Math.min(1, (o - o0) / Math.max(1e-6, o1 - o0))); }
        const q = side * o; return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i]; };
    if (RN) out.hillProbe = { holds, rail: RN, bk, kn, g: hpG,   // (L.hills: the ground a car finds past the barrier line, o m from the centre line: the verge as drawn, the terrain past it; where no hill may be; tools/sacalobra-hribi.mjs)
      skip: (i, side) => { const si = side > 0 ? 1 : 0; return !!(RN[si][i] || bk[si][i] || kn[si][i] || isW(si, i)); } };
    if (HW) out.hillProbe = { holds, g: hpG, skip: (i, side) => { const si = side > 0 ? 1 : 0; return !!(!HW[si][i] || bk[si][i] || kn[si][i] || SB.mouthV[si][i] || isW(si, i)); } };   // (def.hillAt: tools/sipka-hribi.mjs)
    out.stats = { sideRoads: SB.n, trees: nTrees, plants: nPlants, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), snow: nSnow, sheep: nSheep, pylons: nPyl, poles: nPole, lakes: P.lakes.length, pulls: pulls.length, sat: !!SAT };   // (read by the tests)
    if (SR) Object.assign(out.stats, { stranske: SR.n, stebricki: nStb, stops: nStop });
    if (HS) out.stats.stavbe = HS.stats;
    return out;
  }

  /* ---- the trees' LOD (O-3-14; #1451, #1452, #1456, #1459 and #1481 together), for buildPrelaz and World.gore's build: on NIZKA (the phones)
     a chunk of trees none of whose trees is nearer the camera than d m is drawn with a lighter shape of the same tree, swapped in place every
     frame (dyn.afterCam): the mesh, its instances and its NIZKA shadow copy as they were, so no new draw calls. The light shape is made from
     the full one, whatever the tree: each lump (a connected piece: a crown's ico, a trunk, a rod) of more than 8 faces an octahedron in its
     box, a little larger (the same outline seen from any side), its six corners with the colours of the lump's own extreme vertices. The new
     buffers under World's own numbers (ownRnd: the seeded race as it was). The distance: 60 m, the user's choice of three (option C; A was
     90 m, B 90 m and a second level past 180 m: docs/optimizacija-lod-dreves.md). Not on the frozen tracks (test: true, pending: true:
     CLAUDE.md keeps them as they are); ?lodd=0 off (for the pictures before and after) ---- */
  const TREE_LOD_D = 60;   // (m)
  const OCT_V = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]], OCT_F = [0, 2, 4, 4, 2, 1, 1, 2, 5, 5, 2, 0, 4, 3, 0, 1, 3, 4, 5, 3, 1, 0, 3, 5], OCT_K = 1.17;
  const treeLodOff = () => typeof location !== 'undefined' && /[?&]lodd=0(&|$)/.test(location.search || '');
  const frozen = () => !!(T && T.def && (T.def.test || T.def.pending));
  function treeLite(base) {   // the light shape of an IChunks base (indexed or not), the same attributes
    const P = base.attributes.position.array, nV = base.attributes.position.count, I = base.index ? base.index.array : null, nI = I ? I.length : nV;
    const up = new Int32Array(nV); for (let k = 0; k < nV; k++) up[k] = k;
    const find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, join = (a, b) => { a = find(a); b = find(b); if (a !== b) up[a] = b; };
    const at = new Map(); for (let k = 0; k < nV; k++) { const key = Math.round(P[k * 3] * 1e4) + ',' + Math.round(P[k * 3 + 1] * 1e4) + ',' + Math.round(P[k * 3 + 2] * 1e4); const o = at.get(key); if (o === undefined) at.set(key, k); else join(k, o); }
    for (let t = 0; t < nI; t += 3) { const a = I ? I[t] : t, b = I ? I[t + 1] : t + 1, c = I ? I[t + 2] : t + 2; join(a, b); join(a, c); }
    const parts = new Map(); for (let t = 0; t < nI; t += 3) { const r = find(I ? I[t] : t); let p = parts.get(r); if (!p) parts.set(r, p = { tris: [], vs: new Set() }); for (let j = 0; j < 3; j++) { const v = I ? I[t + j] : t + j; p.tris.push(v); p.vs.add(v); } }
    const box = (vs) => { const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (const v of vs) for (let j = 0; j < 3; j++) { b[j] = Math.min(b[j], P[v * 3 + j]); b[j + 3] = Math.max(b[j + 3], P[v * 3 + j]); } return b; };
    const names = Object.keys(base.attributes), A = {}; for (const n of names) A[n] = [];
    const idx = [], put = (src, pos, nrm) => { for (const n of names) { const a = base.attributes[n], s = a.itemSize; for (let j = 0; j < s; j++) A[n].push(a.array[src * s + j]); }
      const k = A.position.length / 3 - 1; if (pos) { A.position[k * 3] = pos[0]; A.position[k * 3 + 1] = pos[1]; A.position[k * 3 + 2] = pos[2]; }
      if (nrm && A.normal) { A.normal[k * 3] = nrm[0]; A.normal[k * 3 + 1] = nrm[1]; A.normal[k * 3 + 2] = nrm[2]; } return k; };
    for (const p of parts.values()) {
      if (p.tris.length <= 24) { const map = new Map(); for (const v of p.tris) { if (!map.has(v)) map.set(v, put(v)); idx.push(map.get(v)); } continue; }   // (8 faces or fewer: as it was)
      const b = box(p.vs), c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], h = [(b[3] - b[0]) / 2 * OCT_K, (b[4] - b[1]) / 2 * OCT_K, (b[5] - b[2]) / 2 * OCT_K];
      const k0 = A.position.length / 3;
      for (const d of OCT_V) { let best = -1, bv = -Infinity; for (const v of p.vs) { const s = (P[v * 3] - c[0]) * d[0] + (P[v * 3 + 1] - c[1]) * d[1] + (P[v * 3 + 2] - c[2]) * d[2]; if (s > bv) { bv = s; best = v; } }
        put(best, [c[0] + d[0] * h[0], c[1] + d[1] * h[1], c[2] + d[2] * h[2]], d); }
      for (const f of OCT_F) idx.push(k0 + f);
    }
    const g = new THREE.BufferGeometry();
    for (const n of names) { const a = base.attributes[n]; g.setAttribute(n, new THREE.BufferAttribute(new a.array.constructor(A[n]), a.itemSize, a.normalized)); }
    g.setIndex(idx); return g;
  }
  function treeLod(root, out, mat) {   // after the trees' chunks are in root: the chunks of mat (the shadow copies have their own material)
    out.treeLod = 0;
    if (!root || LOD.tier !== 0 || frozen() || treeLodOff()) return;
    const lite = new Map(), L = [];
    for (const m of root.children) {
      if (!m.isInstancedMesh || m.material !== mat || !m.count) continue;
      const g = m.geometry, key = g.attributes.position;
      if (!lite.has(key)) lite.set(key, API.ownRnd(() => treeLite(g)));
      const lg = lite.get(key), lo = API.ownRnd(() => { const lo = new THREE.BufferGeometry(); for (const n in lg.attributes) lo.setAttribute(n, lg.attributes[n]); lo.setIndex(lg.index);
        lo.boundingSphere = g.boundingSphere.clone(); if (g.boundingBox) lo.boundingBox = g.boundingBox.clone(); return lo; });
      const e = m.matrix.elements, a = m.instanceMatrix.array, xz = new Float32Array(m.count * 2); let cx = 0, cz = 0, rr = 0;
      for (let k = 0; k < m.count; k++) { const x = a[k * 16 + 12], y = a[k * 16 + 13], z = a[k * 16 + 14]; xz[k * 2] = e[0] * x + e[4] * y + e[8] * z + e[12]; xz[k * 2 + 1] = e[2] * x + e[6] * y + e[10] * z + e[14]; cx += xz[k * 2]; cz += xz[k * 2 + 1]; }
      cx /= m.count; cz /= m.count; for (let k = 0; k < m.count; k++) rr = Math.max(rr, Math.hypot(xz[k * 2] - cx, xz[k * 2 + 1] - cz));
      L.push({ m, full: g, lo, xz, cx, cz, rr });
    }
    out.treeLod = L.length;
    if (!L.length) return;
    const prev = out.dyn.afterCam;
    const nearer = (c, d, px, pz) => { const dc = Math.hypot(c.cx - px, c.cz - pz); if (dc < d - c.rr) return true; if (dc >= d + c.rr) return false;   // (the whole chunk inside, or wholly beyond)
      const P = c.xz, d2 = d * d; for (let k = 0; k < P.length; k += 2) { const dx = P[k] - px, dz = P[k + 1] - pz; if (dx * dx + dz * dz < d2) return true; } return false; };
    out.dyn.afterCam = (cam, car) => {
      if (prev) prev(cam, car);
      const px = cam.position.x, pz = cam.position.z;
      for (const c of L) { const g = nearer(c, TREE_LOD_D, px, pz) ? c.full : c.lo; if (c.m.geometry !== g) c.m.geometry = g; }
    };
  }

  Object.assign(API, { PL_LOOK, buildPrelaz, plLower, treeLod });   // (what World and the other worlds use of this one)
  for (const th of Object.keys(PL_LOOK)) World.keep('caBank', th);   // (the walls' terrain kept between the passes' builds; World.build frees it for the other worlds: caBank.f's closure holds this build's whole world)
  for (const th of Object.keys(PL_LOOK)) World.ext[th] = (scene, tex, opts) => buildPrelaz(scene, tex, opts, PL_LOOK[th]);
})();
