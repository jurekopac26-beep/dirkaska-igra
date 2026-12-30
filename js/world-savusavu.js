// WORLD — Savusavu, Fiji: the track's own world (docs/proge/savusavu.md, »Dodelava«), on top of the shared pass (js/world-prelaz.js,
// PL_LOOK.savusavu). Hooked by wrapping PL_LOOK.savusavu.pre and .extra. Changes the shared pass for Savusavu only; graphics only: the terrain,
// the road, its invisible barriers and the driving are untouched.
// What it adds, by the land cover along the road (def.lc: ESA WorldCover 2021) and OpenStreetMap's houses and water:
//   - the open ground and the gardens (lc 0 and 3, or a house within 30 m): coconut palms, leaning, with their nuts (the plateau by the
//     airfield and the town's slope down to the bay), banana and breadfruit beside the houses, a few hibiscus bushes;
//   - the forest on the slope (lc 1) and the bush (lc 2): at its edge tree ferns, wild banana and the African tulip tree (Spathodea
//     campanulata, gone wild over Vanua Levu: its broad crown with the orange flowers on top);
//   - the reeds round the two ponds OpenStreetMap maps by the road (def.lakes);
//   - the two mangrove areas across the bay (OpenStreetMap 1184782367 on Nawi island and 1184782368, natural=wetland, wetland=mangrove), 400-550 m
//     from the main road (OSM; ~220 m from the nearest side street), drawn over their whole mapped area: a low, dense, dark crown
//     standing in the sea on its roots, seen from the town's slope and the finish;
//   - the mangroves along the shore left of the road, 2800-3290 m, from ESA WorldCover 2021 (SHORE; the user's word of 23. 12. 2026);
//   - the houses OpenStreetMap maps in an L, a U or longer than 34 m: on their outline instead of the rectangle round them (OUTLINE).
// Where each plant stands is not the real place of a plant (OSM maps no single tree here): they are spread by the land cover, the slope and
// a hash, as the shared world's trees are; the palms' and the tulip trees' share is an assumption, said in the pull request.
//   - the road's edge: grass, creepers, ferns, taro and bushes as instanced cards of one leaf picture (roadEdge), instead of the shared angular
//     patches and pointed clumps; palms, tree ferns and bananas with cut-out leaves that cast their own shade.
// Trunks, houses, reeds and mangroves are drawn into the scenery chunks the shared world already fills (no new draw calls; the mangroves into
// the chunk nearest to them). The leaves and the road's edge are meshes of their own: one for each 96 m or 64 m of the map, gone past their reach.
// Data: © OpenStreetMap contributors, ODbL 1.0; ESA WorldCover 2021, CC BY 4.0; Copernicus DEM GLO-30 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.savusavu) return;
  const API = World.api, L = API.PL_LOOK.savusavu;
  const { box, caGround, caSlope, cyl, ico, lerp, rng, rpHash, vary, vrLC, vrLCf, vrNear, vrWater } = API;
  let T, LOD; API.sync.push(() => { ({ T, LOD } = API); });

  // THE ONE SWITCH for the source of the trees' heights near the road. true: Meta / WRI's open canopy-height map (CC BY 4.0). false: that map is not used at
  // all; then only OpenStreetMap's road, ponds and coast say where the growth is low. OSM gives no tree's height here, so the heights are a plain assumption:
  // 6 to 9 m, lower by the road, half of the spots with a tree; the ponds' and the shore's mangroves all alike.
  const CANOPY_MAP = true;
  const TREES = CANOPY_MAP
    ? { share: (dd) => dd < 12 ? 0.34 : dd < 30 ? 0.5 : 0.56, low: 4.6, spread: 3.4, rise: 0.75, pond: (x) => x < 120 ? 3.6 : x < 210 ? 6.6 : 10, shore: 4.6, shoreSpread: 2 }
    : { share: (dd) => dd < 12 ? 0.34 : 0.5, low: 6, spread: 3, rise: 0.4, pond: () => 6, shore: 5, shoreSpread: 1.5 };

  // the far sea: Savusavu bay and the Koro Sea seen from the ridge, open blue water instead of the default grey-blue
  L.far = Object.assign({}, L.far, { wet: [0.06, 0.28, 0.42] });

  // the two mangrove areas OpenStreetMap maps across the bay (natural=wetland, wetland=mangrove), in the game's metres, as closed rings:
  // Nawi island's (way 1184782367) and the smaller one west of it (way 1184782368), 400-550 m from the main road
  const MANGROVES = [
    [-461, -2836, -450, -2823, -429, -2797, -319, -2692, -342, -2623, -333, -2536, -364, -2492, -371, -2478, -377, -2464, -384, -2433, -357, -2418,
      -342, -2407, -326, -2402, -290, -2409, -262, -2443, -234, -2469, -199, -2469, -170, -2493, -157, -2527, -154, -2575, -159, -2621, -168, -2650,
      -194, -2679, -221, -2714, -263, -2739, -286, -2751, -315, -2750, -352, -2759, -399, -2801, -441, -2838, -461, -2836],
    [-622, -2432, -608, -2440, -573, -2436, -548, -2429, -540, -2417, -550, -2401, -579, -2392, -623, -2407, -622, -2432]];

  // the mangroves along the shore left of the road, 2800-3290 m, which OpenStreetMap does not map: the cells of ESA WorldCover 2021 v200 (class
  // 95, CC BY 4.0; tools/savusavu/lc.png, 10 m) at most 125 m from the road, as runs of cells: z, the first and the last cell's x (the
  // middles, in the game's metres)
  const SHORE = [
    -2435, 285, 435, -2425, 275, 305, -2425, 385, 435, -2415, 255, 295, -2415, 395, 435, -2405, 245, 295, -2405, 395, 425, -2395, 235, 255, -2395, 295,
    295, -2395, 415, 415, -2385, 235, 245, -2355, 175, 195, -2345, 25, 65, -2345, 125, 195, -2335, 25, 195, -2325, 55, 195, -2315, 105, 185, -2305,
    145, 175];
  // the bare ground (yards, gravel, forecourts) at most 115 m from the road, as a satellite sees it: the share of each 10 m cell that is neither plants,
  // roof nor road, 0-9 ninths, from the vegetation index (NDVI) of ESA WorldCover's Sentinel-2 composite of 2021 and of the median of eight clear Copernicus
  // Sentinel-2 pictures of 2025-2026, half each, less OpenStreetMap's houses and road. Rows 10 m apart from z = -2560: the first cell's number (from
  // x = -620), then its cells; an empty row has none
  const BARE = (';;;113,32;113,432;113,532;113,323;113,4442;112,54333;111,2550022;112,250004;113,30004;112,200024;112,200255;112,220432;112,2033;84,3300022200000000000' +
    '0000000000242;84,2200020000000000000000000000032;100,2000000000003;99,36400000000032;98,24662000000243;99,2432000022232;64,332232000000000000000000000' +
    '000000002300000320022000023;64,233222222200000000000000000000000003432000020000000032;64,224200000000000000000000000000000000220000000000022;85,2;86,2' +
    '3;85,32;54,2222000000000000000000000000232;52,233333200000000000000000000022;51,23333334300000200000000000000000000000000000000022;50,3444444343000003' +
    '00000000000000000000000000000000023;48,23454445543200034300000000000000000000000000000000022;48,244455666522202332;48,24445677643542000002;46,22244456' +
    '7765563;44,2354444455566653;41,4202356654544553464200253;41,6303568876775334055203552;41,65568999999863465773;41,78999988999865777884;41,9999988878998' +
    '7787763;40,99999877778999888863;40,9999975577889999885;40,9999854566779988863;40,9986544446878776532;40,8842233237885344322;39,7873000244576422;39,564' +
    '3000044345322;39,643230000033543;39,54045000003042;38,45548620000003;38,35605500023332;38,24643220024242;34,20000355300002303;28,322004500022450003440' +
    '032320003;26,33300006722443430023440533322242;24,30332230255357655300022205333344722;24,202223443434567574022330430024544322;24,2320000576333443400333' +
    '305320246423;23,442200000540002202002330444443443;23,342200000020000004000230545564200002;23,223330000002000027434323566752;20,20000043000000200000655' +
    '633566764;20,45200020000000200000344434678763;19,45520000000000000000023434658853;19,66400000000000000000000456458853;19,66400200000000000022224556457' +
    '732;18,33330050002000000000000335456654;18,23220250025200000002002446346643;18,220000200042200000230024230365;19,2022000025330030000002200022;19,33330' +
    '0003754203;18,2333300005744302;19,3332000056333002;19,20000000463320023;26,2442300002;30,2;29,22000432;33,2753;33,2443;30,2223;31,223;;36,22;35,234;32' +
    ',2333342;32,2842042;32,5652233;26,2000027953232002;30,3787432200002;30,4653332000003;30,22000320000244;29,200002200000233;44,2;38,2000002;20,200000000' +
    '000003222320332;20,320000000000003202322323;19,2420000000000000200023222;28,20002022;20,2200003442022030002;17,222200002454220000000002;17,33220000035' +
    '3200000000244;16,2444200000230000000000463;15,23345200000000000000000442;16,434420000000000000002232;14,2243243200000000000002432;15,24334342000000000' +
    '0002342;14,245455464020000000000255;14,244453465330000000000022;14,22032346530200022;16,342234400200054;15,3663223220023342;15,245433222002;16,3444443' +
    ';8,2200000033346532222;8,23000002333453345442;15,2344443456553000000022;14,223354346866442200000230000002;13,2003355236765453422;13,332225620465676444' +
    '2;12,2420003420002467653;18,230244200043;11,20000000000344332020003;10,232000042000244443000024;11,4300025300002234300023400022;11,3200233200000000000' +
    '000200232;32,2000022;45,2;34,220000000022;33,35432;33,67542002;32,477530034002;32,257422254003;33,243000000030000022;35,300000002000002;;35,2200000000' +
    '0003;48,3;47,23;47,24;38,2;31,200000022;31,4;45,2002;45,22033;45,20032;38,33000000022;38,3420002343;39,420002463;43,46872;43,7874;43,774223;43,642004;' +
    '43,420003;43,202023;43,20232;43,2344;43,23342;44,3342;44,3343;44,2045;44,2366;44,2476;44,2345;45,2252;45,2352;46,23;46,22;47,2;47,322442;45,340324452;' +
    '45,352043243;45,344034334;45,245423444;42,2332565433423;37,3300244424786533242;38,500344333688532332;38,43224442337753033;40,2204422378650342220000022' +
    ';43,242248964004435432332;43,343037532004323432;45,323443200432342;49,32323642443;43,300422203435303332;43,432453202434202343;43,542442003434002453;43' +
    ',564320003423223442;43,454300004524332232;43,343000004777652223;43,2320002078999742232;43,2430000267899954452;42,3023000022579976323;42,32440000264687' +
    '652;42,2300000035246432;42,3400232233034332;42,2423544465223453;42,2444544476324534;41,223333344863356232;41,22302023586324543;41,532220035642234322;4' +
    '1,632320023532223302;41,732035224763223;41,84337853387402303;41,76668965697434324;41,67789987798656243;41,666799999999876632;41,653588789889878852;42,' +
    '3237666655986763;44,234343347665400000023;50,234344200000022;54,33;46,23;;54,22;54,22;54,20022;54,2334400022;54,24373000332;54,34362022342;52,20442320' +
    '32253;51,24243202323243;50,256332002223232;47,23236733200422222;46,2344577440035232;47,457654340056232;46,265876334200532;45,3689997324002333;44,24799' +
    '9983230000000022;43,2578888984220000000022;43,3678876974300000000002;43,4788876873;43,57789768732;43,46778766533;42,366567544433;42,465346544322;41,22' +
    '43235444322;43,22234433202;46,33322202;43,232332223233000000032;42,35544337753330000000222;42,4654220872223;42,5554200664323;42,54432003555342;42,5332' +
    '000244433302;43,222222333330423;43,33332000000043300022;43,554540000000054;44,66540000000053;44,66430000000224000002;44,220000000000303256463;51,22220' +
    '006778763;49,233322203476433;49,2333322035553;49,23333220242232;50,2222200343223200000242;57,332200220000002;57,322200023;57,200000002320023;57,200220' +
    '2222320233;50,32000003002300220022220222;51,20000032002333200023200020000002;56,232023432000003000000240003;56,32234540200000220000036202;55,232568875' +
    '3000020200223463;55,20367888752000000334333552002;57,368888752000000033332332232;58,47876443200000043233220243;59,6752223320000364023022002;60,6400022' +
    '33200254002233;61,40000245400233200304;62,20222465200232;62,42223576300222;63,3345787420022;64,556888620022;64,434788740022;66,3578752002;67,356763222' +
    ';69,4432223;;;;;;;;;;').split(';').map((r) => { const [a, c] = r.split(','); return c ? [+a, c] : null; });
  const bareAt = (i, j) => { const r = BARE[j]; return r && i >= r[0] && i < r[0] + r[1].length ? r[1].charCodeAt(i - r[0]) - 48 : 0; };
  const bareF = (x, z) => { x = (x + 620) / 10 - 0.5; z = (z + 2560) / 10 - 0.5; const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j;
    return lerp(lerp(bareAt(i, j), bareAt(i + 1, j), u), lerp(bareAt(i, j + 1), bareAt(i + 1, j + 1), u), v) / 9; };
  // no source for them on this coast: cushions of alpine flowers, loose blocks at the foot of the cuts, crags
  L.flowers = 0; L.blockFar = 0.01; L.cragFar = 0.01;
  // nor for loose boulders in the grass, the forest and the gardens, nor on the track data's »bare ground« (class 7, cells of a low vegetation index in
  // one satellite picture): the land-cover map itself (ESA WorldCover 2021, 10 m) has grass and built-up ground there, OpenStreetMap houses and yards.
  // The small stones by the road in basalt greys (the shared list's orange one off)
  L.noRockLC = [0, 1, 2, 3, 7]; L.rockCols = [[0.34, 0.33, 0.3], [0.3, 0.29, 0.27], [0.37, 0.35, 0.31], [0.27, 0.27, 0.26]];
  // the verge grown over to the asphalt (the shared pale gravel strip off), the bare shoulder only in places, few onlookers (CLAUDE.md)
  L.verge = [0.285, 0.35, 0.215, 0.72]; L.fansK = 0.25;
  // no ditch beside the road (the look only): the shared one is a single dark straight line from the chase camera, and no source says where drains run here
  L.flatV = [[-90, 4000, -1], [-90, 4000, 1]];
  // the ground beside the road: in the satellite's 10 m picture the asphalt, the roofs and the grass run together into a pale mixture; within some
  // 20 m of the barrier the ground goes back to grass here, in greener and drier patches, so that no straight edge runs beside the road
  const gcol0 = L.gcol, YARD = [0.5, 0.475, 0.415], EARTH = [0.53, 0.49, 0.4], PAVED = [0.53, 0.515, 0.46]; L.scree = [0.47, 0.455, 0.385];
  // the open grass is no even lawn: over 26 m and over 9 m patches of taller dry grass (yellower, paler) and of damp low growth (darker, bluer green)
  // take turns, about the measured mean (js, once at the build: nothing per picture). An assumption, not a map of the real patches
  const vn = (x, z, d, k) => { x /= d; z /= d; const i = Math.floor(x), j = Math.floor(z), e = (t) => t * t * (3 - 2 * t), u = e(x - i), v = e(z - j), h = (a, b) => rpHash(a * 13 + k, b * 17 - k);
    return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), v) * 2 - 1; };
  L.gcol = (x, z, A, c, dd) => {
    ground(x, z, A, c, dd);
    if (A < 0.8 || !(c[1] > c[0] && c[1] > c[2])) return;
    const wood = vrLC(x, z), k = wood === 1 || wood === 2 ? 0.45 : 1, q = Math.max(-1, Math.min(1, 1.25 * vn(x, z, 26, 5) + 0.6 * vn(x, z, 9, 11))) * k;
    if (q > 0) { c[0] *= 1 + 0.24 * q; c[1] *= 1 + 0.12 * q; } else { c[0] *= 1 + 0.24 * q; c[1] *= 1 + 0.13 * q; c[2] *= 1 + 0.16 * q; }
  };
  const ground = (x, z, A, c, dd) => {
    if (gcol0) gcol0(x, z, A, c, dd);
    if (A < 0.8) return;
    // the greens as measured (ESA WorldCover's Sentinel-2 composite of 2021, the pure cells of each class in this track's box, red : green : blue):
    // grass 0.67 : 1 : 0.55, forest 0.45 : 1 : 0.49 (and of 2025-2026: 0.75 : 1 : 0.59 and 0.51 : 1 : 0.5); the picture on the screen comes out about as the square of these colours' ratios
    const wood = vrLC(x, z), dark = wood === 1 || wood === 2;
    if (c[1] > c[0] && c[1] > c[2]) { const kr = dark ? 0.7 : 0.84, kb = dark ? 0.63 : 0.7; for (const [q, k] of [[0, kr], [2, kb]]) { const v = c[1] * k; if (c[q] < v) c[q] = lerp(c[q], v, 0.8); } if (!dark) for (let q = 0; q < 3; q++) c[q] *= 0.94; }
    const bare = vrLCf(x, z, 7), open = bareF(x, z); if (!(dd < 26) && !(bare > 0.02) && !(open > 0.05)) return;
    const a = Math.sin(x * 0.31 + 1.7 * Math.sin(z * 0.17)), b = Math.sin(z * 0.27 + 1.9 * Math.sin(x * 0.13)), f = Math.sin(x * 0.93 + z * 0.41) * Math.sin(z * 0.87 - x * 0.33), n = 0.5 + 0.25 * (a + b);
    // the track data's »bare ground« (see L.noRockLC): grass with trodden, grey-brown patches on about a quarter of it (the yards as measured there,
    // 1.13 : 1 : 0.82, about 1.5 times as bright as the grass) instead of orange scree
    if (bare > 0.02) {
      const y = Math.max(0, Math.min(1, (0.25 * (a - b) + 0.18 * f + 0.06) * 3.2)), k = Math.min(1, bare * 1.35), q = [lerp(0.33, YARD[0], y), lerp(0.415, YARD[1], y), lerp(0.25, YARD[2], y)];
      for (let j = 0; j < 3; j++) c[j] = lerp(c[j], q[j] * (0.95 + 0.08 * f), k);
    }
    if (dd < 26) {
    const w = Math.max(0, Math.min(1, (24 - dd + 6 * (n - 0.5)) / 20)) * (dd < 0.05 ? 0.55 : 0.8), d = 0.94 + 0.09 * f;
    const g = dark ? [0.185 + 0.05 * n, 0.27 + 0.05 * n, 0.155 + 0.03 * n] : [0.265 + 0.1 * n * n, 0.345 + 0.045 * n, 0.205 + 0.035 * n];
    for (let q = 0; q < 3; q++) c[q] = lerp(c[q], g[q] * d, w);
    }
    // the bare ground the satellite sees (BARE): in patches, so that they cover the measured share of the cell; as measured 1.03 : 1 : 0.8 and about 1.8
    // times as bright as the grass, in the town (more of it paved) greyer
    if (open > 0.05) {
      const t = Math.max(0, Math.min(1, 0.5 + 2.6 * (open - 0.5) + 0.42 * vn(x, z, 11, 23) + 0.3 * vn(x, z, 4.5, 29))) * (dd < 0.05 ? 0.7 : 0.94), town = Math.max(0, Math.min(1, (-1650 - z) / 150)), e = (0.96 + 0.07 * f + 0.05 * vn(x, z, 7, 31));
      for (let q = 0; q < 3; q++) c[q] = lerp(c[q], lerp(EARTH[q], PAVED[q], town) * e, t);
    }
  };
  L.shoulderAt = () => -1;   // (grass up to the asphalt; the worn earth is drawn below, wornEdge, without square ends)
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const PALM = [0.27, 0.5, 0.14], PALM2 = [0.5, 0.58, 0.2], PALMDRY = [0.56, 0.46, 0.24], FALLEN = [0.4, 0.37, 0.27], PTRUNK = [0.45, 0.39, 0.31], NUT = [0.36, 0.4, 0.12];
  const FERN = [0.22, 0.44, 0.12], FERN2 = [0.34, 0.54, 0.17], TRUNK = [0.25, 0.18, 0.12];
  const BAN = [0.33, 0.57, 0.16], BAN2 = [0.5, 0.6, 0.22], BANDRY = [0.55, 0.47, 0.26], STEM = [0.44, 0.5, 0.26];
  const BREAD = [0.12, 0.3, 0.1], TULIP = [0.13, 0.3, 0.1], FLOWER = [[0.93, 0.36, 0.08], [0.86, 0.22, 0.06], [0.96, 0.5, 0.12]];
  const HIBISCUS = [0.17, 0.36, 0.12], HFLOWER = [0.84, 0.12, 0.14], REED = [0.42, 0.52, 0.2], REED2 = [0.6, 0.6, 0.3];
  const LPALM = [0.265, 0.42, 0.2], LPALM2 = [0.41, 0.53, 0.28], LFERN = [0.29, 0.48, 0.22], LFERN2 = [0.45, 0.6, 0.3], LBAN = [0.4, 0.58, 0.27], LBAN2 = [0.53, 0.67, 0.34];   // (the leaves with their own outline: the picture darkens them)
  const MANG = [0.1, 0.24, 0.08], MANG2 = [0.15, 0.32, 0.1], ROOT = [0.3, 0.25, 0.18];

  // one leaf triangle, wound so it faces up (the chase camera looks down on it)
  function leafTri(g, a, b, c, ca, cc) {
    const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
    if (uz * vx - ux * vz >= 0) g.tri(a, b, c, ca, ca, cc); else g.tri(a, c, b, ca, cc, ca);
  }
  // a frond or a leaf: from the base out to the tip at angle a, arching up by rise at its middle and drooping by fall at the tip
  function frond(g, x, y, z, a, len, wid, rise, fall, cb, ct) {
    const c = Math.cos(a), s = Math.sin(a), px = -s, pz = c;
    const m = [x + c * len * 0.5, y + rise, z + s * len * 0.5], t = [x + c * len, y - fall, z + s * len];
    const l = [m[0] + px * wid, m[1], m[2] + pz * wid], r = [m[0] - px * wid, m[1], m[2] - pz * wid], b = [x, y, z];
    leafTri(g, b, l, m, cb, cb); leafTri(g, b, m, r, cb, cb); leafTri(g, l, t, m, cb, ct); leafTri(g, m, t, r, cb, ct);
  }
  // a frond's underside, 0.15 m under it (the same kite in two triangles): the shadow map draws a surface's back faces alone, so a frond of one
  // sheet facing up casts no shade; with it the palm's crown does
  function under(g, x, y, z, a, len, wid, rise, fall, col) {
    const c = Math.cos(a), s = Math.sin(a), px = -s * wid, pz = c * wid, mx = x + c * len * 0.5, mz = z + s * len * 0.5, y0 = y - 0.15;
    const l = [mx + px, y0 + rise, mz + pz], r = [mx - px, y0 + rise, mz - pz], inn = [mx, y + 9, mz];
    g.triO([x, y0, z], l, r, col, inn); g.triO(l, [x + c * len, y0 - fall, z + s * len], r, col, inn);
  }
  /* ---- leaves with their own outline ----
     One 512 px picture, painted here (no file): a coconut frond's leaflets either side of its rib, a banana leaf torn between its side veins, a
     tree fern's pinnae, broad creeper leaves, and four tufts of grass. The three upper rows are pale grey (the colour is the vertices'), the tufts
     carry their own (the creeper on the ground has yellow flowers). */
  const AT = 512, AH = 1024, UV_PALM = [0.004, 0.99, 0.005, 0.12], UV_BAN = [0.004, 0.99, 0.131, 0.244], UV_FERN = [0.004, 0.496, 0.256, 0.369], UV_VINE = [0.504, 0.996, 0.252, 0.373];
  function leafAtlas() {
    const cv = document.createElement('canvas'); cv.width = AT; cv.height = AH;
    const c = cv.getContext('2d'); if (!c || !c.getImageData || !c.quadraticCurveTo || !c.bezierCurveTo) return null;
    const R = rng(4177), grey = (v) => { const q = Math.max(0, Math.min(255, Math.round(v))); return `rgb(${q},${q},${q})`; };
    // one leaflet: from (x, y) along (dx, dy), w wide at its belly
    const blade = (x, y, dx, dy, w, col) => { const l = Math.hypot(dx, dy) || 1, nx = -dy / l * w, ny = dx / l * w, mx = x + dx * 0.42, my = y + dy * 0.42;
      c.fillStyle = col; c.beginPath(); c.moveTo(x - nx * 0.18, y - ny * 0.18); c.quadraticCurveTo(mx - nx, my - ny, x + dx, y + dy); c.quadraticCurveTo(mx + nx, my + ny, x + nx * 0.18, y + ny * 0.18); c.closePath(); c.fill(); };
    // the coconut frond: 30 leaflets a side, long in the middle, lying ever closer to the rib toward the tip
    for (const sd of [-1, 1]) for (let k = 0; k < 30; k++) {
      const f = k / 29, len = 61 * Math.min(1, 0.45 + 2.6 * f) * (f > 0.62 ? 1 - (f - 0.62) * 1.75 : 1) * (0.86 + 0.14 * R()), an = lerp(1.2, 0.36, f) + (R() - 0.5) * 0.14;
      blade(30 + f * 452, 64, Math.cos(an) * len, sd * Math.sin(an) * len, 8.2 - 2.6 * f, grey(k % 2 ? 150 + 40 * R() : 205 + 45 * R()));
    }
    c.strokeStyle = grey(250); c.lineWidth = 5; c.beginPath(); c.moveTo(0, 64); c.lineTo(500, 64); c.stroke();
    // the banana leaf: an oval blade, side veins, the pale midrib, tears from the edge toward it
    c.save(); c.beginPath(); c.rect(0, 130, 512, 124); c.clip();
    c.fillStyle = grey(206); c.beginPath(); c.moveTo(12, 192); c.bezierCurveTo(70, 118, 390, 112, 508, 192); c.bezierCurveTo(390, 272, 70, 266, 12, 192); c.closePath(); c.fill();
    for (const sd of [-1, 1]) for (let x = 24; x < 480; x += 7) { c.strokeStyle = grey(180 + 58 * R()); c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, 192); c.lineTo(x + 16, 192 + sd * 60); c.globalCompositeOperation = 'source-atop'; c.stroke(); }
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000';
    for (const sd of [-1, 1]) for (let k = 0; k < 12; k++) { const x = 46 + k * 36 + R() * 20, d = 10 + R() * 34, w = 4 + R() * 9;
      c.beginPath(); c.moveTo(x + 14, 192 + sd * 64); c.lineTo(x + 14 + w, 192 + sd * 64); c.lineTo(x, 192 + sd * d); c.closePath(); c.fill(); }
    c.globalCompositeOperation = 'source-over'; c.strokeStyle = grey(252); c.lineWidth = 6; c.beginPath(); c.moveTo(0, 192); c.lineTo(500, 192); c.stroke(); c.restore();
    // the tree fern's frond: 26 pinnae a side
    for (const sd of [-1, 1]) for (let k = 0; k < 26; k++) {
      const f = k / 25, len = 48 * Math.min(1, 0.55 + 1.8 * f) * (1 - Math.max(0, f - 0.4) * 1.35), an = 1.3 - 0.45 * f;
      blade(12 + f * 228, 320, Math.cos(an) * len, sd * Math.sin(an) * len, 8.5 - 4 * f, grey(176 + 62 * R()));
    }
    c.strokeStyle = grey(214); c.lineWidth = 3; c.beginPath(); c.moveTo(0, 320); c.lineTo(246, 320); c.stroke();
    // broad leaves of a creeper, heaped, thinner toward the lower edge
    for (let k = 0; k < 190; k++) { const x = 276 + R() * 216, y = 264 + Math.pow(R(), 1.25) * 82, r = 8 + R() * 6, an = 1.57 + (R() - 0.5) * 1.5, dx = Math.cos(an) * r * 1.5, dy = Math.sin(an) * r * 1.5, v = 148 + 100 * R();
      blade(x, y - r * 0.5, dx, dy, r * 1.35, grey(v)); c.strokeStyle = grey(v * 0.8); c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - r * 0.5); c.lineTo(x + dx * 0.8, y - r * 0.5 + dy * 0.8); c.stroke(); }
    // the four tufts: short verge grass, tall grass with pale stalks, the creeping plant with yellow flowers, grass half gone to straw
    const rgb = (q, k) => `rgb(${Math.round(Math.min(255, q[0] * k))},${Math.round(Math.min(255, q[1] * k))},${Math.round(Math.min(255, q[2] * k))})`;
    const tuft = (x0, n, h0, h1, lean, w, cols) => { for (let k = 0; k < n; k++) { const f = (k + R()) / n, bx = x0 + 64 + (f - 0.5) * 62, h = h0 + (h1 - h0) * R(), tx = bx + (f - 0.5) * lean + (R() - 0.5) * 22; blade(bx, 510, tx - bx, -h, w * (0.8 + 0.5 * R()), rgb(cols[(R() * cols.length) | 0], 0.8 + 0.3 * R())); } };
    c.save(); c.beginPath(); c.rect(0, 385, 512, 127); c.clip();
    tuft(0, 34, 46, 112, 62, 6.5, [[102, 124, 66], [108, 130, 68], [94, 117, 60], [113, 130, 75]]);
    tuft(128, 30, 60, 120, 50, 6, [[98, 121, 64], [108, 128, 70], [120, 132, 80]]);
    for (let k = 0; k < 4; k++) { const x = 164 + k * 18 + R() * 8, tx = x + (R() - 0.5) * 30, up = 92 + R() * 24; blade(x, 508, tx - x, -up, 2.2, 'rgb(142,138,84)'); blade(tx, 512 - up, (R() - 0.5) * 8, -20, 4, 'rgb(150,136,92)'); }
    for (let k = 0; k < 74; k++) { const x = 256 + 16 + R() * 96, y = 510 - Math.pow(R(), 1.3) * 66, an = -1.57 + (R() - 0.5) * 2.4, r = 9 + R() * 6; blade(x, y, Math.cos(an) * r * 1.5, Math.sin(an) * r * 1.5, r * 0.95, rgb([[80, 120, 46], [98, 136, 54], [66, 106, 40]][k % 3], 0.8 + 0.35 * R())); }
    for (let k = 0; k < 4; k++) { const x = 256 + 24 + R() * 80, y = 446 + R() * 34; c.fillStyle = 'rgb(222,178,44)'; c.beginPath(); c.arc(x, y, 4.2, 0, 6.3); c.fill(); c.fillStyle = 'rgb(206,146,24)'; c.beginPath(); c.arc(x, y, 1.8, 0, 6.3); c.fill(); }
    tuft(384, 32, 44, 106, 66, 5.5, [[120, 130, 76], [110, 126, 70], [100, 120, 64], [128, 132, 84]]);
    c.restore();
    bushes(c, R, rgb, blade);
    const im = c.getImageData(0, 0, AT, AH), p = im && im.data; if (!p || p.length !== AT * AH * 4) return null;
    // the clear pixels take their cell's own mean colour: no dark rim where the picture shrinks
    for (let j = 0; j < 8; j++) for (let i = 0; i < 4; i++) { const m = [0, 0, 0]; let n = 0; const each = (f) => { for (let y = j * 128; y < j * 128 + 128; y++) for (let x = i * 128; x < i * 128 + 128; x++) f((y * AT + x) * 4); };
      each((q) => { if (p[q + 3] > 127) { m[0] += p[q]; m[1] += p[q + 1]; m[2] += p[q + 2]; n++; } });
      if (n) each((q) => { if (p[q + 3] < 128) { p[q] = m[0] / n; p[q + 1] = m[1] / n; p[q + 2] = m[2] / n; } });
      if (n && j === 3) for (let y = 366; y < 384; y++) for (let x = i * 128; x < i * 128 + 128; x++) { const q = (y * AT + x) * 4; p[q] = m[0] / n; p[q + 1] = m[1] / n; p[q + 2] = m[2] / n; p[q + 3] = 0; } }   // (and the grey rows above end short of them: no pale rim on the grass far off)
    return new Uint8Array(p.buffer, p.byteOffset, p.length);
  }
  // the cells of 128 px below the tufts, each in its own colours: 4 a broad-leaved bush, 5 the same with red flowers (hibiscus), 6 a heap of the
  // creeper's heart-shaped leaves, 7 a fern's rosette, 8 taro (big arrow-shaped leaves on their stalks), 9 sedge at the water, 10 a shrub of small leaves
  function bushes(c, R, rgb, blade) {
    const leafy = (cx, cy, n, r0, r1, cols, wide) => {   // a round heap of leaves, the dark ones first, the light ones over them at the top
      c.fillStyle = rgb(cols[0], 0.44); c.beginPath(); c.arc(cx + 64, cy + 70, 34, 0, 6.3); c.fill();
      for (let k = 0; k < n; k++) {
        const f = k / n, a = R() * 6.283, rr = Math.sqrt(R()), x = cx + 64 + Math.cos(a) * rr * 46, y = cy + 70 + Math.sin(a) * rr * 44, r = r0 + (r1 - r0) * R(), an = Math.atan2(y - cy - 84, x - cx - 64) + (R() - 0.5) * 1.6;
        const up = 1 - (y - cy) / 128, col = cols[(R() * cols.length) | 0], v = 0.46 + 0.42 * f + 0.34 * up * f + 0.12 * R();
        blade(x - Math.cos(an) * r * 0.5, y - Math.sin(an) * r * 0.5, Math.cos(an) * r * 1.7, Math.sin(an) * r * 1.7, r * wide, rgb(col, v));
      }
    };
    c.save(); c.beginPath(); c.rect(1, 513, 126, 126); c.clip(); leafy(0, 512, 170, 8, 13, [[78, 124, 44], [92, 140, 50], [66, 108, 42]], 0.8); c.restore();
    c.save(); c.beginPath(); c.rect(129, 513, 126, 126); c.clip(); leafy(128, 512, 170, 7, 11, [[74, 120, 46], [90, 138, 52]], 0.85);
    for (let k = 0; k < 9; k++) { const x = 128 + 22 + R() * 84, y = 512 + 26 + R() * 74; for (let q = 0; q < 5; q++) { const a = q * 1.2566 + k; blade(x, y, Math.cos(a) * 6.5, Math.sin(a) * 6.5, 5, rgb([196, 44, 40], 0.8 + 0.28 * R())); } c.fillStyle = 'rgb(236,200,90)'; c.beginPath(); c.arc(x, y, 1.4, 0, 6.3); c.fill(); }
    c.restore();
    c.save(); c.beginPath(); c.rect(257, 513, 126, 126); c.clip();
    for (let k = 0; k < 120; k++) { const f = k / 120, a = R() * 6.283, rr = Math.sqrt(R()), x = 320 + Math.cos(a) * rr * 50, y = 584 + Math.sin(a) * rr * 46, r = 9 + 6 * R(), v = 0.5 + 0.5 * f + 0.14 * R(), an = 1.57 + (R() - 0.5) * 1.4, dx = Math.cos(an) * r * 1.5, dy = Math.sin(an) * r * 1.5;
      blade(x, y - r * 0.6, dx, dy, r * 1.5, rgb([[96, 150, 52], [112, 164, 62], [84, 136, 48]][k % 3], v)); c.strokeStyle = rgb([150, 190, 100], v * 0.8); c.lineWidth = 1; c.beginPath(); c.moveTo(x, y - r * 0.5); c.lineTo(x + dx * 0.8, y - r * 0.5 + dy * 0.8); c.stroke(); }
    c.restore();
    c.save(); c.beginPath(); c.rect(385, 513, 126, 126); c.clip();
    for (let k = 0; k < 11; k++) { const f = k / 10 - 0.5, a = -1.57 + f * 2.5 + (R() - 0.5) * 0.2, len = 100 - Math.abs(f) * 60, bx = 448, by = 636, ca = Math.cos(a), sa = Math.sin(a), col = [[96, 148, 52], [80, 130, 46], [112, 162, 62]][k % 3];
      for (let m = 0; m < 15; m++) { const q = 0.14 + 0.86 * m / 15, l = 17 * (1 - 0.8 * q) + 4, x = bx + ca * len * q, y = by + sa * len * q + q * q * Math.abs(f) * 40; for (const sd of [-1, 1]) { const b = a + sd * 1.15; blade(x, y, Math.cos(b) * l, Math.sin(b) * l, 3.2, rgb(col, 0.6 + 0.5 * q + 0.14 * R())); } } }
    c.restore();
    c.save(); c.beginPath(); c.rect(1, 641, 126, 126); c.clip();
    for (let k = 0; k < 9; k++) { const f = (k + 0.5) / 9 - 0.5, x = 64 + f * 92, y = 672 + Math.abs(f) * 60 + R() * 22, v = 0.72 + 0.4 * R(), r = 17 + 6 * R(); c.strokeStyle = rgb([128, 160, 84], v); c.lineWidth = 3; c.beginPath(); c.moveTo(64 + f * 16, 767); c.quadraticCurveTo(64 + f * 60, 730, x, y); c.stroke();
      const an = 1.57 - f * 1.5; blade(x, y - r * 0.7, Math.cos(an) * r * 1.9, Math.sin(an) * r * 1.9, r * 1.25, rgb([92, 146, 62], v)); c.strokeStyle = rgb([160, 196, 120], v); c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y - r * 0.6); c.lineTo(x + Math.cos(an) * r, y - r * 0.6 + Math.sin(an) * r * 1.5); c.stroke(); }
    c.restore();
    c.save(); c.beginPath(); c.rect(129, 641, 126, 126); c.clip();
    for (let k = 0; k < 44; k++) { const f = (k + R()) / 44 - 0.5; blade(192 + f * 40, 766, f * 74 + (R() - 0.5) * 16, -70 - 50 * R(), 4.4, rgb([[96, 128, 56], [122, 146, 70], [146, 152, 84]][k % 3], 0.66 + 0.45 * R())); }
    c.restore();
    c.save(); c.beginPath(); c.rect(257, 641, 126, 126); c.clip(); leafy(256, 640, 330, 4, 7, [[84, 122, 50], [100, 136, 58], [70, 106, 46]], 0.75); c.restore();
    c.save(); c.beginPath(); c.rect(385, 641, 126, 126); c.clip(); leafy(384, 640, 90, 7, 11, [[74, 118, 44], [90, 136, 52]], 0.8);   // 11: the tulip tree's flowers among its leaves
    for (let k = 0; k < 9; k++) {
      const x = 384 + 22 + R() * 84, y = 640 + 26 + R() * 72;
      for (let q = 0; q < 7; q++) { const a = q * 0.898 + k; blade(x, y, Math.cos(a) * 11, Math.sin(a) * 11, 7, rgb([226, 84, 26], 0.78 + 0.34 * R())); }
      c.fillStyle = 'rgb(250,180,60)'; c.beginPath(); c.arc(x, y, 2.4, 0, 6.3); c.fill();
    }
    c.restore();
    for (const [x0, cols, n, r0, r1] of [[0, [[84, 128, 48], [98, 144, 56], [70, 112, 42]], 1500, 7, 11], [256, [[86, 124, 52], [102, 138, 60], [72, 108, 48]], 2600, 4, 7]]) {   // rows 6 and 7: two full tiles of leaves for the crowns' balls
      c.save(); c.beginPath(); c.rect(x0, 768, 256, 256); c.clip(); c.fillStyle = rgb(cols[2], 0.42); c.fillRect(x0, 768, 256, 256);
      for (let k = 0; k < n; k++) {
        const a = R() * 6.283, r = r0 + (r1 - r0) * R(), x = x0 + R() * 256, y = 768 + R() * 256;
        blade(x - Math.cos(a) * r * 0.85, y - Math.sin(a) * r * 0.85, Math.cos(a) * r * 1.7, Math.sin(a) * r * 1.7, r * 0.8, rgb(cols[(R() * 3) | 0], 0.5 + 0.5 * k / n + 0.16 * R()));
      }
      c.restore();
    }
  }
  // the three levels of detail (NIZKA, SREDNJA, VISOKA), so that a frame takes about as long as before these plants: how many tufts of five stand, leaf cards on a
  // ball of a crown, fronds of a palm and of a tree fern, the step between the cards of a bush's skirt, and whether dry fronds lie under the palms. On all of them
  // the plants catch no shade and the pictures are read without anisotropy
  const FEW = [{ tuft: 2, crown: 3, palm: 14, fern: 8, skirt: 2, seg: 2 }, { tuft: 2, crown: 3, palm: 14, fern: 8, skirt: 2, seg: 2 }, { tuft: 3, crown: 4, palm: 20, fern: 11, skirt: 1, fallen: true }];
  const few = () => FEW[LOD ? LOD.tier : 2] || FEW[2], low0 = () => few() === FEW[0];
  // the leaves' material: both faces lit as the upper one (light comes through a leaf); the depth material cuts the same outline in the shade
  function leafMaterial(out) {
    const px = leafAtlas(); if (!px) return null;
    const tex = new THREE.DataTexture(px, AT, AH, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.magFilter = THREE.LinearFilter; tex.minFilter = low0() ? THREE.LinearMipmapLinearFilter : THREE.LinearMipmapNearestFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
    if (out && out.ownTex) out.ownTex.push(tex);
    const mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.34, side: THREE.DoubleSide });
    mat.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront'); };
    mat.customProgramCacheKey = () => 'svLeaf';
    return { tex, mat, depth: new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.34 }) };
  }
  /* ---- the road's edge ----
     Grass, creepers, ferns, taro and bushes with their own outline: each plant is a few cards cut out of the leaf picture, all of them instanced, in
     every 64 m of the map one mesh of tufts (two cards leaning out) and one of bushes (a dome with a ragged skirt), gone past EFAR. A plant is ten numbers: x, y, z,
     its turn, width, height, tint r g b, and the picture's cell. They stand on the drawn ground and cast no shade. */
  const EK = 64, EFAR = 46, WFAR = 60, DFAR = 105;   // (DFAR: on the banks and in the clumps of the open ground) (WFAR: by the water and the paths, where they hide the bare bed)
  function cards(list, dome) {   // each card: the middle of its foot, half its width along (wx, wz), the way to its top edge; the shade at the foot and at the top; the normal
    const P = [], N = [], U = [], C = [], I = [];
    for (const [x, y, z, wx, wz, tx, ty, tz, c0, c1, nr] of list) {
      const n0 = P.length / 3;
      for (const [a, b] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
        const p = [x + wx * a + tx * b, y + ty * b, z + wz * a + tz * b], n = nr(p), l = Math.hypot(n[0], n[1], n[2]) || 1, v = b ? c1 : c0;
        P.push(p[0], p[1], p[2]); N.push(n[0] / l, n[1] / l, n[2] / l); C.push(v, v, v); U.push(a < 0 ? 0.006 : 0.244, b ? 0.379 : 0.4975);
      }
      I.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
    }
    if (dome) {   // the bush's body, on the tile of small leaves (u past 10: edgeMat leaves it where it is): rings of five [radius, height, shade, px from the middle of the tile]
      const n0 = P.length / 3, ring = (k, q) => n0 + 1 + (k - 1) * 5 + (q % 5);
      dome.forEach(([r0, y, v, t], k) => { for (let q = 0; q < (k ? 5 : 1); q++) { const a = (q + k * 0.5) * 1.2566, r = r0 * [1, 0.86, 1.06, 0.92, 1.1][q], x = Math.cos(a) * r, z = Math.sin(a) * r, l = Math.hypot(x, y + 0.35, z); P.push(x, y, z); N.push(x / l, (y + 0.35) / l, z / l); C.push(v, v, v); U.push(10 + (384 + Math.cos(a) * t) / AT, (896 + Math.sin(a) * t) / AH); } });
      for (let q = 0; q < 5; q++) { I.push(n0, ring(1, q + 1), ring(1, q)); for (let k = 1; k < dome.length - 1; k++) I.push(ring(k, q), ring(k, q + 1), ring(k + 1, q), ring(k, q + 1), ring(k + 1, q + 1), ring(k + 1, q)); }
    }
    const f = (a, k) => new THREE.BufferAttribute(new Float32Array(a), k);
    return { position: f(P, 3), normal: f(N, 3), uv: f(U, 2), color: f(C, 3), index: new THREE.BufferAttribute(new Uint16Array(I), 1) };
  }
  const tuftGeo = () => cards([0, 1.5].map((q) => { const a = q * 1.0472 + 0.2, w = [Math.cos(a), Math.sin(a)], d = [-w[1], w[0]];
    return [d[0] * -0.1, 0, d[1] * -0.1, w[0] * 0.5, w[1] * 0.5, d[0] * 0.4, 1, d[1] * 0.4, 0.6, 1.0, (p) => [p[0] * 0.5, 1.2, p[2] * 0.5]]; }));
  const bushGeo = () => { const nr = (p) => [p[0], p[1] + 0.35, p[2]], L = [];
    for (let q = 0; q < 5; q += few().skirt) { const a = q * 1.2566 + 0.3, c = Math.cos(a), s = Math.sin(a), y = 0.2 + 0.12 * (q % 3); L.push([c * 0.42, y, s * 0.42, -s * 0.56, c * 0.56, c * 0.74, 0.34, s * 0.74, 0.6, 0.94, nr]); }   // the skirt, leaning far out
    for (const [a, x, z] of [[0.6, 0.12, 0.2], [2.9, -0.24, -0.1]]) { const c = Math.cos(a), s = Math.sin(a); L.push([x - c * 0.4, 0.66, z - s * 0.4, -s * 0.46, c * 0.46, c * 0.72, 0.42, s * 0.72, 0.9, 1.16, nr]); }   // the top
    return cards(L, [[0, 0.95, 1.2, 0], [0.6, 0.74, 1.05, 62], [0.94, 0.06, 0.55, 116]]); };
  function edgeMat(tex, far) {
    const m = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.34, side: THREE.DoubleSide });
    m.onBeforeCompile = (h) => {
      h.vertexShader = 'attribute float aKind;\n' + h.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvUv += uv.x > 5.0 ? vec2( -10.0, 0.0 ) : vec2( mod( aKind, 4.0 ) * 0.25, floor( aKind * 0.25 + 0.01 ) * 0.125 );')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n{ vec4 svP = modelViewMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ); transformed *= 1.0 - smoothstep( ' + (far * 0.7).toFixed(1) + ', ' + far.toFixed(1) + ', length( svP.xyz ) ); }\n#endif');
      h.fragmentShader = h.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront');
    };
    m.customProgramCacheKey = () => 'svRob' + Math.round(far);
    return m;
  }
  function edgeMeshes(root, tex, sets, far, st) {   // sets: [geometry's attributes, Map of the 64 m cells' lists, name]
    const mat = edgeMat(tex, far), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), Z = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), C = new THREE.Color();
    for (const [at, map, name] of sets) for (const [key, L] of map) {
      const n = L.length / 10; if (!n) continue;
      const [a, b] = key.split(',').map(Number), cx = (a + 0.5) * EK, cz = (b + 0.5) * EK; let cy = 0; for (let q = 0; q < L.length; q += 10) cy += L[q + 1] / n;
      const geo = new THREE.BufferGeometry(); for (const g of ['position', 'normal', 'uv', 'color']) geo.setAttribute(g, at[g]); geo.setIndex(at.index);
      const kind = new Float32Array(n), mesh = new THREE.InstancedMesh(geo, mat, n);
      for (let k = 0, q = 0; k < n; k++, q += 10) {
        M.compose(V.set(L[q] - cx, L[q + 1] - cy - 0.03, L[q + 2] - cz), Q.setFromAxisAngle(UP, L[q + 3]), Z.set(L[q + 4] * (1 + 0.24 * Math.sin(L[q] * 7.3)), L[q + 5], L[q + 4] * (1 - 0.2 * Math.sin(L[q] * 7.3)))); mesh.setMatrixAt(k, M);
        mesh.setColorAt(k, C.setRGB(L[q + 6], L[q + 7], L[q + 8])); kind[k] = L[q + 9];
      }
      geo.setAttribute('aKind', new THREE.InstancedBufferAttribute(kind, 1)); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, 0), EK * 0.75 + 8);
      mesh.instanceMatrix.needsUpdate = true; mesh.instanceColor.needsUpdate = true; mesh.instanceColor.ground = true;   // (the seasons paint them as grass)
      mesh.name = name; mesh.castShadow = false; mesh.matrixAutoUpdate = false; mesh.frustumCulled = true;
      const lod = new THREE.LOD(); lod.name = name; lod.addLevel(mesh, 0); lod.addLevel(new THREE.Object3D(), far + EK * 0.75);
      root.add(lod); lod.position.set(cx, cy, cz); lod.matrixAutoUpdate = false; lod.updateMatrix(); lod.updateMatrixWorld(true);
      st.rob += n; st.robM++;
    }
  }
  // where they stand: metre by metre on both sides, a strip inside the barrier (short grass, with gaps), four metres behind it (long grass, creepers),
  // and thinner to 16 m; by the land cover (ESA WorldCover): the open ground grass, the forest and the bush creepers, ferns and bushes, the village
  // short grass and hibiscus
  // the two footpaths (OpenStreetMap, ways 401660090 and 1434987933) and the streams (401620127, 1087123980) where js/world-realizem15-savusavu.js draws
  // them, at the same samples (every 0.5 m, a mean of nine). In the composite of 2021 none of the streams' 84 pixels shows open water; their NDVI is
  // 0.82 and 0.68: they run under plants. So here the banks are grown over and the paths fade into the grass (which plants stand there no source says)
  const PATHS = [[-79.6, -363.2, -102.4, -356.3, -122.4, -345.5, -149, -330.4], [-138.4, -2163.8, -143.6, -2194.2, -145.6, -2228.6]];
  function smallWays(P) {
    const off = (x, z) => { const v = vrNear(x, z); return v.i >= 0 ? v.dd : 99; }, paths = [], brooks = [];   // (metres beyond the barrier line)
    const band = (x, z) => { for (let i = 0; i < T.N; i++) { const dx = T.px[i] - x, dz = T.pz[i] - z; if (dx * dx + dz * dz <= 3600) return true; } return false; };
    const line = (p) => { const raw = [];
      for (let q = 0; q + 3 < p.length; q += 2) { const n = Math.max(1, Math.round(Math.hypot(p[q + 2] - p[q], p[q + 3] - p[q + 1]) / 0.5)); for (let j = 0; j < n; j++) raw.push([lerp(p[q], p[q + 2], j / n), lerp(p[q + 1], p[q + 3], j / n)]); }
      raw.push([p[p.length - 2], p[p.length - 1]]);
      const L = raw.map((_, i) => { const w = Math.min(4, i, raw.length - 1 - i); let x = 0, z = 0; for (let j = i - w; j <= i + w; j++) { x += raw[j][0]; z += raw[j][1]; } return { x: x / (2 * w + 1), z: z / (2 * w + 1) }; });
      L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], b = L[Math.min(L.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; q.nx = -(b.z - a.z) / l; q.nz = (b.x - a.x) / l; });
      return L; };
    for (const p of PATHS) { const L = line(p).filter((q) => off(q.x, q.z) >= 0.6 && band(q.x, q.z)); if (L.length > 8) paths.push(L); }
    for (const w of T.def.streams || []) { let run = [];
      const end = () => { if (run.length > 11) brooks.push(run); run = []; };
      for (const q of line(w.p)) {
        const wet = (u) => { const x = q.x + q.nx * u, z = q.z + q.nz * u; return off(x, z) >= 0.4 && vrWater(x, z).e <= -0.6; };
        if ([-1.75, 0, 1.75].every(wet) && band(q.x, q.z) && !(P.sea !== null && caGround(q.x, q.z) < P.sea + 0.35)) { q.y = Math.max(...[-0.75, -0.4, 0, 0.4, 0.75].map((u) => caGround(q.x + q.nx * u, q.z + q.nz * u))); run.push(q); } else end();
      }
      end(); }
    return { paths, brooks, off };
  }
  function roadEdge(k, tex, st, free, ways) {
    const { excluded, root, P } = k, R = rng(90217), keep = LOD ? LOD.count(1000) / 1000 : 1, far = EFAR, some = few().tuft;
    const low = new Map(), high = new Map(), gc = new Map(), G = L.grass; const wet = new Map(); let nth = 0, bank = null; const thin = 0.4 + 0.6 * keep;   // (thin: the wet places' and the paths' plants on the lower levels of detail)
    const tint = (x, z) => { const key = Math.floor(x / 4) + ',' + Math.floor(z / 4); let c = gc.get(key); if (!c) gc.set(key, c = API.plGCol ? API.plGCol(x, z) : G); return c; };
    // grass takes the ground's own colour at its foot (GM: the mean of its picture), a little lighter; the broad leaves keep their own, a little lighter and darker with it
    const GM = [0.392, 0.47, 0.252], WM = [0.95, 0.95, 1.1], own = (c, kind, q) => (kind === 0 || kind === 1 || kind === 3 ? Math.max(0.55, Math.min(1.25, c[q] / GM[q] * 1.08)) : WM[q] * (0.86 + 0.14 * Math.min(1.3, c[1] / 0.36)));
    const put = (map, x, y, z, w, h, v, kind) => { const key = Math.floor(x / EK) + ',' + Math.floor(z / EK), c = tint(x, z); const M = bank || map; let a = M.get(key); if (map === low && !bank && kind !== 8 && ++nth % 5 >= some) { R(); return; } if (!a) M.set(key, a = []); a.push(x, y, z, R() * 6.283, w, h, own(c, kind, 0) * v, own(c, kind, 1) * v, own(c, kind, 2) * v, kind); };
    const clumps = (x, z) => 0.5 + 0.5 * Math.sin(x * 0.83 + 1.3 * Math.sin(z * 0.47)) * Math.sin(z * 0.77 + 1.2 * Math.sin(x * 0.53));   // (0 to 1, some 4 m across)
    const top = API.vergeTop || caGround, pick = (r, L) => { for (let q = 0; q < L.length; q += 2) { if (r < L[q]) return L[q + 1]; r -= L[q]; } return L[1]; };
    for (let s = Math.max(1, T.startS - 40); s < Math.min(T.len - 2, T.finishS + 150); s++) {
      const i = Math.min(T.N - 1, Math.round(s / T.ds));
      for (const side of [-1, 1]) {
        const bar = side > 0 ? T.br[i] : T.bl[i], at = (d, a) => [T.px[i] + T.nx[i] * side * d + T.tx[i] * a, T.pz[i] + T.nz[i] * side * d + T.tz[i] * a];
        const a0 = s - i * T.ds, gr = (T.hy[Math.min(T.N - 1, i + 1)] - T.hy[Math.max(0, i - 1)]) / (2 * T.ds);   // (from the sample to the metre, and the road's gradient)
        const [mx, mz] = at(bar + 3, 0), cov = vrLC(mx, mz), wood = cov === 1 || cov === 2, town = cov === 3;
        const n1 = Math.min(6, bar - T.w - 0.4), patch = 0.5 + 0.5 * Math.sin(s * 0.13 + side) * Math.sin(s * 0.047 + 2 * side);
        for (let q = 0; q < n1 * 1.9; q++) {   // inside the barrier
          const f = Math.pow(R(), 0.8), d = T.w + 0.4 + f * n1, a = a0 + R() - 0.5, r = R(), r2 = R(), r3 = R();
          if (r > keep) continue;
          const [x, z] = at(d, a), cl = clumps(x, z); if (r2 > 0.12 + 0.3 * f + 0.25 * patch + 0.75 * cl * cl || excluded(x, z) || !free(x, z)) continue;
          put(low, x, k.vergeAt(i, side, d) > -8 ? T.hy[i] + gr * a + k.vergeAt(i, side, d) : top(x, z), z, 0.42 + 0.34 * r3, (0.1 + 0.1 * r3 + 0.13 * cl) * (town ? 0.8 : 1), 0.92 + 0.16 * R(), pick(R(), wood ? [0.75, 0, 0.25, 2] : [0.85, 0, 0.13, 2, 0.02, 3]));
        }
        const n2 = bar - T.w - 6.2;   // the rest of a wide verge, the run-off in the bends (up to 12 m): grass less often cut, taller in its clumps and towards the barrier
        for (let q = 0; q < n2 * 1.7; q++) {
          const f = R(), d = T.w + 6 + f * n2, a = a0 + R() - 0.5, r = R(), r2 = R(), r3 = R(); if (r > keep) continue;
          const [x, z] = at(d, a), cl = clumps(x * 0.7, z * 0.7); if (r2 > 0.2 + 0.2 * f + 0.9 * cl * cl || excluded(x, z) || !free(x, z)) continue;
          const kind = pick(R(), wood ? [0.46, 0, 0.36, 2, 0.1, 1, 0.08, 7] : [0.62, 0, 0.17, 2, 0.12, 1, 0.09, 3]), h = (kind === 1 ? 0.3 + 0.22 * r3 : kind === 7 ? 0.32 + 0.2 * r3 : 0.16 + 0.12 * r3 + 0.16 * cl) * (town ? 0.7 : 1) * (0.8 + 0.3 * f);
          put(low, x, k.vergeAt(i, side, d) > -8 ? T.hy[i] + gr * a + k.vergeAt(i, side, d) : top(x, z), z, 0.55 + 0.45 * r3 + (kind === 2 ? 0.3 : 0), h, 0.9 + 0.2 * R(), kind); st.robS = (st.robS || 0) + 1;
        }
        for (let q = 0; q < 13; q++) {   // behind it
          const d = q < 6 ? R() * 4 : 4 + R() * R() * 13, a = a0 + R() - 0.5, r = R(), r2 = R(), r3 = R(); if (r > keep) continue;
          const [x, z] = at(bar + 0.3 + d, a); if (excluded(x, z) || !free(x, z, d)) continue;
          const sl = caSlope(x, z); if (sl > 1.4) continue;
          const kind = pick(r2, wood ? [0.42, 2, 0.1, 1, 0.24, 7, 0.24, 0] : town ? [0.86, 0, 0.12, 2, 0.02, 3] : [0.6, 0, 0.14, 1, 0.06, 3, 0.2, 2]), y = top(x, z);
          const h = town ? 0.16 + 0.16 * r3 : kind === 1 ? 0.55 + 0.6 * r3 : kind === 7 ? 0.5 + 0.5 * r3 : kind === 2 ? 0.3 + 0.35 * r3 : 0.28 + 0.36 * r3;
          put(low, x, y, z, kind === 2 ? 0.9 + 0.7 * r3 : kind === 7 ? 0.9 + 0.8 * r3 : 0.55 + 0.5 * r3, h, 0.88 + 0.2 * R(), kind);
        }
        if (R() < (wood ? 0.62 : town ? 0.09 : 0.07)) {   // a bush, a clump of taro
          const d = 1.7 + R() * (wood ? 8 : 12), r3 = R(), r2 = R(), r = R(), [x, z] = at(bar + d, a0 + R() - 0.5), w = wood ? 0.8 + 0.8 * r3 : 0.6 + 0.5 * r3;
          if (r > keep || excluded(x, z) || !free(x, z, d) || caSlope(x, z) > 1.3) continue;
          if (r2 < (wood ? 0.16 : 0.1)) { put(low, x, top(x, z), z, 1.2 + 0.7 * r3, 0.8 + 0.6 * r3, 0.95 + 0.2 * R(), 8); st.taro++; }
          else { put(high, x, top(x, z), z, w * (0.72 + 0.5 * r2), w * (0.5 + 0.75 * R()), 0.82 + 0.3 * R(), pick(R(), wood ? [0.46, 4, 0.34, 6, 0.2, 10] : town ? [0.45, 5, 0.3, 10, 0.25, 4] : [0.5, 10, 0.4, 4, 0.1, 5])); st.grm++; }
        }
      }
    }
    for (const [x, z, w, q, kind] of brush) {   // (instead of the shared pass's low mats, and the gardens' hibiscus)
      if (q > keep || !free(x, z)) continue;
      put(high, x, top(x, z), z, w * (0.75 + 0.5 * rpHash(Math.round(x * 5), Math.round(z * 5))), w * (0.45 + 0.7 * R()), 0.8 + 0.3 * R(), kind >= 0 ? kind : pick(R(), [0.4, 4, 0.36, 6, 0.24, 10])); st.grm = (st.grm || 0) + 1;
    }
    // sedge in the grown-over pond at 420 m, and long grass left standing round the pitch
    for (const Lk of k.P.lakes) if (meadow(Lk)) for (let x = Lk.x0 - 1; x < Lk.x1 + 1; x += 1.15) for (let z = Lk.z0 - 1; z < Lk.z1 + 1; z += 1.15) {
      const px = x + R(), pz = z + R(), e = vrWater(px, pz).e, r = R(), r2 = R(); if (e < -1.2 || r > (0.35 + 0.45 * clumps(px * 0.6, pz * 0.6)) * thin) continue;
      const w = 0.7 + 0.6 * r2; put(low, px, Math.max(Lk.h, caGround(px, pz)), pz, w, w * (0.8 + 0.5 * R()), 0.68 + 0.26 * R(), r2 < 0.62 ? 9 : 1); st.sas = (st.sas || 0) + 1;
    }
    for (let j = 0; j < 4; j++) { const [ax, az] = FIELD[j], [bx, bz] = FIELD[(j + 1) % 4], l = Math.hypot(bx - ax, bz - az), ox = (bz - az) / l * -FIELD_IN, oz = (bx - ax) / l * FIELD_IN;
      for (let q = 0; q < l; q += 0.45) { const o = 1.1 + 1.5 * R(), x = ax + (bx - ax) * q / l + ox * o, z = az + (bz - az) * q / l + oz * o, n = vrNear(x, z), w = 0.55 + 0.4 * R(); if (n.i >= 0 && n.dd < 0.5) continue; put(low, x, caGround(x, z), z, w, w * (0.55 + 0.4 * R()), 0.9 + 0.25 * R(), R() < 0.6 ? 1 : 3); } }
    // the streams' banks: sedge, long grass, ferns and some taro leaning over the water, a bush here and there; short grass along both edges of the paths
    st.breg = 0; bank = wet;   // (the water's plants all stay on NIZKA too, in their own cells and to 60 m: without them the stream is a bare dark strip)
    for (const L of ways.brooks) L.forEach((q, i) => { for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) {
      const r = R(), r2 = R(), u = sd * (0.5 + 1.9 * R() * R() + 0.1 * j), t = R() - 0.5, x = q.x + q.nx * u - q.nz * t * 0.5, z = q.z + q.nz * u + q.nx * t * 0.5, o = ways.off(x, z), c = clumps(x, z); if (r > (0.5 + 0.45 * c) * thin || o < 0.5) continue;
      const y = Math.abs(u) < 1.2 ? Math.max(q.y + 0.08, caGround(x, z)) : caGround(x, z), kind = pick(r2, [0.42, 9, 0.24, 1, 0.22, 7, 0.12, 8]), w = (kind === 8 ? 1.05 : kind === 7 ? 0.95 : 0.7) + 0.45 * R();
      put(low, x, y, z, w, w * (0.72 + 0.4 * R()), 0.7 + 0.24 * R(), kind); st.breg++;
      if (j === 0 && i % 5 === 0 && r2 < 0.5 && o > 2.2) { const b = sd * (1.7 + 0.9 * r2), bx = q.x + q.nx * b, bz = q.z + q.nz * b, bw = 1 + 0.9 * R(); if (free(bx, bz)) put(high, bx, caGround(bx, bz), bz, bw, bw * (0.7 + 0.3 * R()), 0.78 + 0.24 * R(), pick(R(), [0.4, 4, 0.36, 6, 0.24, 10])); }
    } });
    bank = null;
    for (const L of ways.paths) L.forEach((q) => { for (const sd of [-1, 1]) for (let j = 0; j < 2; j++) {
      const u = sd * (0.52 + 0.75 * R() * (0.5 + R())), t = (R() - 0.5) * 0.5, x = q.x + q.nx * u - q.nz * t, z = q.z + q.nz * u + q.nx * t, w = 0.4 + 0.35 * R(), r = R(); if (r > (0.45 + 0.5 * clumps(x, z)) * thin || ways.off(x, z) < 0.5) continue;
      put(low, x, caGround(x, z), z, w, w * (0.45 + 0.45 * Math.min(1, Math.abs(u) - 0.3) + 0.2 * R()), 0.88 + 0.24 * R(), r < 0.62 ? 0 : r < 0.8 ? 1 : 3); st.breg++;
    } });
    // seen from farther off: the banks of the side roads and the steep ground by the road, grown over (a bare steep face showed only the ground's
    // picture, stretched); clumps of bushes and tall grass in the open ground, which the composite shows uneven at 10 m; the mangroves' edge towards the land
    { const far = new Map(), Q = rng(61403); bank = far; st.breza = 0; let road = 1;   // (road: the shared pass's circles without the side roads' own while their banks are planted)
      const plant = (x, z, y, w, h, v, kind, big) => { if (Q() > thin || ways.off(x, z) < 1 || excluded(x, z, road) || !free(x, z, 0)) return; put(big ? tall : far, x, y, z, w, h, v, kind); st.breza++; }, tall = new Map();
      const shrub = (x, z, y, s) => { bank = tall; plant(x, z, y, s * (0.8 + 0.7 * Q()), s * (0.55 + 0.6 * Q()), 0.78 + 0.3 * Q(), pick(Q(), [0.42, 4, 0.34, 6, 0.24, 10]), true); bank = far; };
      const grass = (x, z, y, s) => plant(x, z, y, s * (0.8 + 0.5 * Q()), s * (0.5 + 0.5 * Q()), 0.84 + 0.24 * Q(), pick(Q(), [0.6, 1, 0.25, 7, 0.15, 2]), false);
      for (const q of ways.gravel) for (const sg of [1, -1]) { const E = sg > 0 ? q.A : q.B, g0 = caGround(E[0], E[2]), drop = E[1] - g0, wd = Math.min(3, 0.5 + 1.5 * Math.max(0, drop)), n = vrNear(E[0], E[2]); if (n.i >= 0 && n.dd < 3.5) continue;
        for (let j = 0; j < (drop > 0.7 ? 5 : 1); j++) { const d = 0.7 + Q() * (drop > 0.7 ? wd + 1.8 : 1.3), a = (Q() - 0.5) * 2.5, x = E[0] + sg * q.ox * d - q.oz * a, z = E[2] + sg * q.oz * d + q.ox * a, g = caGround(x, z), y = Math.max(g, lerp(E[1], g - 0.12, Math.min(1, d / wd)));
          if (drop > 0.7 && d > 1.2 && Q() < 0.5) shrub(x, z, y, Math.min(1.7, 0.8 + 0.4 * drop)); else grass(x, z, y, drop > 0.7 ? 0.95 : 0.6); } }
      road = undefined; const D = 4.5, seen = new Set(); for (let i = Math.max(1, Math.round((T.startS - 40) / T.ds)); i < Math.min(T.N - 2, (T.finishS + 150) / T.ds); i += 2) for (let a = -14; a <= 14; a++) {
        const cx = Math.floor((T.px[i] + T.nx[i] * a * D) / D), cz = Math.floor((T.pz[i] + T.nz[i] * a * D) / D), key = cx + ',' + cz; if (seen.has(key)) continue; seen.add(key);
        const x = (cx + Q()) * D, z = (cz + Q()) * D, n = vrNear(x, z), r = Q(); if (n.i < 0 || Math.abs(n.lat) < (n.lat > 0 ? T.br[n.i] : T.bl[n.i]) + 2) continue;
        const sl = caSlope(x, z), c = vrLC(x, z), y = top(x, z); if (c === 3 && sl < 0.55) continue;
        if (sl > 0.5) { const m = Math.min(1, (sl - 0.5) / 0.4); if (r < 0.75 * m) shrub(x, z, y - 0.15, 1.2 + 0.7 * r); if (Q() < 0.9 * m) grass(x + 1.6 * (Q() - 0.5), z + 1.6 * (Q() - 0.5), top(x, z) - 0.1, 1); continue; }
        const f = Math.sin(x * 0.083 + 1.9 * Math.sin(z * 0.047)) * Math.sin(z * 0.091 + 1.6 * Math.sin(x * 0.039)); if (f < 0.42) continue;   // (a clump a dozen metres across in every forty or so)
        if (r < 0.34 * (f - 0.2)) shrub(x, z, y, 0.8 + 0.8 * Q()); for (let j = 0; j < 3; j++) { const u = x + 3 * (Q() - 0.5), v = z + 3 * (Q() - 0.5); if (Q() < 1.1 * f) grass(u, v, top(u, v), 1.05); }
      }
      for (const [x, , z, h] of ways.swamp) { const n = vrNear(x, z); if (n.i < 0 || n.dd > 85) continue; const sd = n.lat > 0 ? -1 : 1; for (let j = 0; j < 2; j++) { const d = 0.45 * h + 2.2 * Q(), a = 5 * (Q() - 0.5), u = x + sd * T.nx[n.i] * d + T.tx[n.i] * a, v = z + sd * T.nz[n.i] * d + T.tz[n.i] * a; shrub(u, v, top(u, v), 1 + 0.7 * Q()); } }
      bank = null; edgeMeshes(root, tex, [[tuftGeo(), far, 'svBreza'], [bushGeo(), tall, 'svBrezaGrm']], DFAR, st); }
    edgeMeshes(root, tex, [[tuftGeo(), low, 'svTrava'], [bushGeo(), high, 'svGrm']], far, st);
    if (wet.size) edgeMeshes(root, tex, [[tuftGeo(), wet, 'svBreg']], WFAR, st);
  }
  // the football pitch, OpenStreetMap's outline (way 1232624466; js/world-realizem15-savusavu.js draws its turf and its goals)
  const meadow = (Lk) => Lk.z1 > -1000;   // the grassed-over pond at 420 m (the other three lie by the shore, past 2800 m)
  const FIELD = [[-256.9, -1231.1], [-278.1, -1229.9], [-280.0, -1261.0], [-258.8, -1262.2]], FIELD_IN = ((FIELD[1][1] - FIELD[0][1]) * (FIELD[2][0] - FIELD[0][0]) - (FIELD[1][0] - FIELD[0][0]) * (FIELD[2][1] - FIELD[0][1])) > 0 ? 1 : -1;   // (which side of the outline is inside)
  // The worn earth beside the asphalt: a strip on the verge whose outline comes from a noise picture, wide in one place and gone in the next (more of it
  // on the inside of the bends and in the settlement: an assumption, no source maps the shoulders). Its colour is measured: the unpaved roads here in the
  // same composite, against the ground beside them, with the road over half of a 10 m cell: 1.03 : 1 : 0.73, a third brighter than the grass
  function wornEdge(k, out, free, P0, ways) {
    if (typeof document === 'undefined') return 0;
    const N = 128, px = new Uint8Array(N * N * 4), R = rng(5521), grid = (n) => { const g = Array.from({ length: n * n }, R), at = (a, b) => g[(a % n) + (b % n) * n]; return (u, v) => { const i = Math.floor(u * n), j = Math.floor(v * n), t = u * n - i, w = v * n - j, p = t * t * (3 - 2 * t), q = w * w * (3 - 2 * w); return lerp(lerp(at(i, j), at(i + 1, j), p), lerp(at(i, j + 1), at(i + 1, j + 1), p), q); }; };
    const n1 = grid(5), n2 = grid(13), n3 = grid(37), n4 = grid(64);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N, v = (y + 0.5) / N, h = 0.46 * n1(u, v) + 0.32 * n2(u, v) + 0.22 * n3(u, v), l = 0.78 + 0.2 * n3(u, v) + 0.2 * (n4(u, v) - 0.5) + (n4(v, u) > 0.93 ? 0.16 : 0), o = (x + y * N) * 4;
      for (let q = 0; q < 3; q++) px[o + q] = Math.max(0, Math.min(255, l * [255, 252, 246][q])); px[o + 3] = Math.max(0, Math.min(255, (h - 0.2) / 0.6 * 255));
    }
    const tex = new THREE.DataTexture(px, N, N, THREE.RGBAFormat, THREE.UnsignedByteType);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapNearestFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
    if (out && out.ownTex) out.ownTex.push(tex);
    const mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    mat.onBeforeCompile = (h) => { h.fragmentShader = h.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb *= vColor.rgb; diffuseColor.a = 0.92 * smoothstep( 0.0, 0.2, vColor.a - diffuseColor.a * 0.9 );'); };
    mat.customProgramCacheKey = () => 'svPrst';
    let parts = 0;
    const lay = (P, U, Q, I, name) => {
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(Q, 4)); geo.setIndex(I); geo.computeVertexNormals(); geo.computeBoundingSphere();
      if (geo.attributes.normal.array[1] < 0) { for (let q = 0; q < I.length; q += 3) { const t = I[q + 1]; I[q + 1] = I[q + 2]; I[q + 2] = t; } geo.setIndex(I); geo.computeVertexNormals(); }
      const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; k.root.add(m); parts++;
    };
    const i0 = Math.max(1, Math.round((T.startS - 40) / T.ds)), i1 = Math.min(T.N - 2, Math.round((T.finishS + 150) / T.ds)), PART = Math.round(170 / T.ds), C = [0.47, 0.455, 0.385];
    const gy = API.vergeTop || caGround;
    const yards = new Map(), yard = (b, r) => {   // a house's outline as points along its walls: x, z, the way out of it, the cover; into the part of the road nearest to it
      const n = vrNear(b.x, b.z); if (n.i < i0 || n.i >= i1 || n.dd > 55) return;
      let A = 0; const m = r.length, pt = [], h = rpHash(Math.round(b.x), Math.round(b.z)); for (let q = 0; q < m; q++) A += r[q][0] * r[(q + 1) % m][1] - r[(q + 1) % m][0] * r[q][1]; if (A < 0) r = r.slice().reverse();
      const N1 = r.map((a, q) => { const e = r[(q + 1) % m], l = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1; return [(e[1] - a[1]) / l, (a[0] - e[0]) / l, l]; });
      for (let q = 0; q <= m; q++) { const a = r[q % m], u = N1[(q + m - 1) % m], w = N1[q % m], x = u[0] + w[0], z = u[1] + w[1], f = Math.min(1.6, 2 / Math.max(0.5, x * x + z * z)); pt.push([a[0], a[1], x * f, z * f, 0.45 + 0.4 * h]);
        if (q < m) { const e = r[(q + 1) % m], c = Math.floor(w[2] / 3); for (let j = 1; j <= c; j++) { const t = j / (c + 1); pt.push([lerp(a[0], e[0], t), lerp(a[1], e[1], t), w[0], w[1], 0.35 + 0.6 * rpHash(Math.round(a[0] * 3) + j, Math.round(a[1] * 3))]); } } }
      const p = Math.floor((n.i - i0) / PART); (yards.get(p) || yards.set(p, []).get(p)).push(pt); };
    for (const { b, r } of shaped) yard(b, Array.from({ length: r.length / 2 }, (_, q) => [r[2 * q], r[2 * q + 1]]));
    for (const { b, far } of plain) if (!far) { const c = Math.cos(b.ang), s = Math.sin(b.ang); yard(b, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [b.x + (c * u * b.L - s * v * b.W) / 2, b.z + (s * u * b.L + c * v * b.W) / 2])); }
    for (let p0 = i0; p0 < i1; p0 += PART) {
      const P = [], U = [], Q = [], I = [], e = Math.min(i1, p0 + PART);
      for (const side of [-1, 1]) for (let i = p0; i <= e; i++) {
        const s = i * T.ds, a = Math.max(1, i - 4), b = Math.min(T.N - 2, i + 4), turn = (T.tx[a] * T.tz[b] - T.tz[a] * T.tx[b]) * side, x3 = T.px[i] + T.nx[i] * side * (T.w + 3), z3 = T.pz[i] + T.nz[i] * side * (T.w + 3);
        const ns = 0.5 + 0.3 * Math.sin(s * 0.043 + side * 1.7 + 1.3 * Math.sin(s * 0.017)) + 0.2 * Math.sin(s * 0.19 + side * 3), v = (free(x3, z3) ? 1 : 0) * Math.max(0, Math.min(1, 0.95 * ns - 0.05 + Math.max(-0.2, Math.min(0.35, turn * 0.7)) + (vrLC(x3, z3) === 3 ? 0.14 : 0)));
        const w = 0.55 + 0.85 * v, n0 = P.length / 3;
        for (const [d, y, f] of [[T.w - 0.03, 0.03, 1], [T.w + 0.4 * w, 0, 0.72], [T.w + w, 0, 0]]) {
          const o = side * d, g = y || Math.max(-0.02, k.vergeAt(i, side, Math.max(T.w + 0.46, d))) + 0.02; P.push(T.px[i] + T.nx[i] * o, T.hy[i] + g, T.pz[i] + T.nz[i] * o);
          U.push(s / 3.4, (d - T.w) / 3.4 + (side > 0 ? 0.5 : 0)); Q.push(C[0], C[1], C[2], v * f);
        }
        if (i < e) for (let q = 0; q < 2; q++) { const m = n0 + q; if (side < 0) I.push(m, m + 3, m + 1, m + 1, m + 3, m + 4); else I.push(m, m + 1, m + 3, m + 1, m + 4, m + 3); }
      }
      for (const o of yards.get((p0 - i0) / PART) || []) {   // the bare strip under the eaves round a house: dark at the wall, gone in the grass
        const n0 = P.length / 3; o.forEach((c, q) => { for (const [d, y, f] of [[-0.1, 0.05, 1], [0.75, 0.05, 0.85], [1.9, 0.04, 0]]) { const x = c[0] + c[2] * d, z = c[1] + c[3] * d, e = vrNear(x, z), v = f && e.i >= 0 && e.dd > 0.7 && vrWater(x, z).e < -0.5 ? f * c[4] : 0, sd = d < 0 ? 0.5 : 0.92;
          P.push(x, gy(x, z) + y, z); U.push(x / 3.4, z / 3.4); Q.push(C[0] * sd, C[1] * sd, C[2] * sd, v); }
          if (q) for (let j = 0; j < 2; j++) { const m = n0 + (q - 1) * 3 + j; I.push(m, m + 3, m + 1, m + 1, m + 3, m + 4); } });
      }
      lay(P, U, Q, I, 'svPrst');
    }
    // two grounds more in the same material, each a grid with a colour and a cover at every corner: at(x, z) = [height, r, g, b, cover]
    const soft = (name, x0, z0, x1, z1, dx, at) => {
      const P = [], U = [], Q = [], I = [], on = [], nx = Math.ceil((x1 - x0) / dx), nz = Math.ceil((z1 - z0) / dx);
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * dx, z = z0 + j * dx, c = at(x, z); P.push(x, c[0], z); U.push(x / 5.3, z / 5.3); Q.push(c[1], c[2], c[3], Math.max(0, c[4])); on.push(c[4] > 0.01); }
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; if (on[a] || on[b] || on[c] || on[d]) I.push(a, c, b, b, c, d); }
      if (I.length) lay(P, U, Q, I, name);
    };
    const c01 = (v) => Math.max(0, Math.min(1, v)), wob = (x, z, q) => 0.5 + 0.5 * Math.sin(x * 0.31 * q + 1.4 * Math.sin(z * 0.23 * q)) * Math.sin(z * 0.27 * q + 1.1 * Math.sin(x * 0.19 * q));   // (0 to 1)
    // the football pitch: trodden, half bare brown grass, not a lawn (the composite there: 1.04 to 1.22 : 1 : 0.73, some 1.4 times as bright as the grass
    // beside it); barest before the goals and in the middle (an assumption: a pixel is 10 m)
    { const edge = (x, z) => { let e = 1e9; for (let j = 0; j < 4; j++) { const [ax, az] = FIELD[j], [bx, bz] = FIELD[(j + 1) % 4], l = Math.hypot(bx - ax, bz - az); e = Math.min(e, ((bz - az) * (x - ax) - (bx - ax) * (z - az)) / l * FIELD_IN); } return e; };
      const [cx, cz] = [0, 1].map((q) => (FIELD[0][q] + FIELD[1][q] + FIELD[2][q] + FIELD[3][q]) / 4), goal = [[0, 1], [2, 3]].map(([a, b]) => [(FIELD[a][0] + FIELD[b][0]) / 2, (FIELD[a][1] + FIELD[b][1]) / 2]);
      soft('svIgrisce', cx - 14, cz - 19, cx + 14, cz + 19, 1, (x, z) => {
        const e = edge(x, z), n = vrNear(x, z), a = Math.min(c01((e + 2.2) / 1.7), n.i < 0 ? 1 : c01((n.dd - 0.2) / 1.6));
        const bare = Math.min(1, 0.25 + 0.55 * wob(x, z, 2.1) + 0.5 * Math.max(0, 1 - Math.hypot(x - cx, z - cz) / 7) + 0.7 * Math.max(0, ...goal.map(([gx, gz]) => 1 - Math.hypot(x - gx, z - gz) / 6))), g = mix([0.35, 0.42, 0.25], [0.475, 0.45, 0.375], bare);
        return [caGround(x, z) + 0.14, g[0], g[1], g[2], a];
      }); }
    // the ponds: OpenStreetMap maps water, the composite of 2021 has none in the open: the one at 420 m is grown over with grass (its NDVI 0.73), the
    // three by the shore stand under mangroves and trees (0.63 to 0.79). So a mat of plants lies on the water, with darker, wetter hollows in it
    P0.forEach((Lk, w) => { const sea = !meadow(Lk);
      soft('svMlaka', Lk.x0 - 3, Lk.z0 - 3, Lk.x1 + 3, Lk.z1 + 3, sea ? 2.5 : 1.6, (x, z) => {
        const e = vrWater(x, z).e, wet = c01((wob(x, z, 1.3) - (sea ? 0.4 : 0.62)) * 3) * c01(e / 3), g = sea ? mix([0.16, 0.24, 0.13], [0.115, 0.15, 0.115], wet) : mix(mix([0.28, 0.36, 0.215], [0.34, 0.41, 0.23], wob(z, x, 2.3)), [0.17, 0.215, 0.15], wet);
        return [Math.max(Lk.h + 0.07, caGround(x, z) + 0.06), g[0], g[1], g[2], c01((e + 2.4) / 1.8)];
      }); });
    // a strip along a way, rows across it at the offsets us: at(q, u, x, z) = [height, colour, cover]; its last metre and a half fades
    const strip = (name, L, step, us, at) => {
      const P = [], U = [], Q = [], I = [], S = L.filter((_, i) => i % step === 0), n = us.length;
      S.forEach((q, i) => us.forEach((u) => { const x = q.x + q.nx * u, z = q.z + q.nz * u, [y, c, a] = at(q, u, x, z); P.push(x, y, z); U.push(x / 3.4, z / 3.4); Q.push(c[0], c[1], c[2], a * c01(Math.min(i, S.length - 1 - i) * step / 3)); }));
      for (let i = 0; i + 1 < S.length; i++) for (let j = 0; j + 1 < n; j++) { const a = i * n + j; I.push(a, a + 1, a + n + 1, a, a + n + 1, a + n); }
      if (I.length) lay(P, U, Q, I, name);
    };
    const green = (x, z) => { const c = API.plGCol ? API.plGCol(x, z) : L.grass; return [c[0] * 0.96, c[1] * 0.98, c[2] * 0.94]; };
    // the gravel roads' verges: the grit runs out into the grass unevenly on both sides, over the straight edge of the strip and its bank (inside the edge it follows the strip's
    // own cross fall, and lies lower by the mouth: the posts there stand on the strip, their feet not under the grit)
    { const P = [], U = [], Q = [], I = [], us = [[-0.55, 0.5], [0, 1.15], [0.6, 0.75], [1.5, 0]]; let was = false;
      for (const q of ways.gravel) { const n0 = P.length / 3;
        for (const sg of [1, -1]) { const E = sg > 0 ? q.A : q.B, hw = Math.hypot(E[0] - q.M[0], E[2] - q.M[2]) || 1, w = 0.6 + 0.9 * wob(E[0] + 40 * sg, E[2], 1.7), wd = Math.min(3, 0.5 + 1.5 * Math.max(0, E[1] - caGround(E[0], E[2])));
          for (const [u, a] of us) { const d = u > 0 ? u * w : q.g > 0.3 ? u : u * 0.1, x = E[0] + sg * q.ox * d, z = E[2] + sg * q.oz * d, g = d <= 0 ? lerp(E[1], q.M[1], Math.min(1, -d / hw)) : Math.max(caGround(x, z), lerp(E[1], caGround(x, z) - 0.12, Math.min(1, d / wd))), n = vrNear(x, z);
            P.push(x, g + (n.i >= 0 && n.dd < 12 ? 0.012 : d <= 0 ? 0.025 : 0.045), z); U.push(x / 3.4, z / 3.4); const c = mix([0.5, 0.485, 0.41], green(x, z), d > 0 ? 0.35 : 0.1); Q.push(c[0], c[1], c[2], n.i >= 0 && n.dd < 1 ? 0 : a * (0.72 + 0.28 * Math.min(1, q.g * 1.5))); } }
        if (was && !q.first) for (const o of [0, 4]) for (let j = 0; j < 3; j++) { const m = n0 + o + j; if (o) I.push(m, m + 1, m - 8, m + 1, m - 7, m - 8); else I.push(m, m - 8, m + 1, m + 1, m - 8, m - 7); }
        was = true; }
      if (I.length) lay(P, U, Q, I, 'svMakadam'); }
    // the waterline: wet mud and sand, three metres either way, darker towards the water (the shore cells of the land cover are mangrove and mud)
    if (ways.sea !== null) { const S = ways.sea, D = 3, cell = new Map(), H = new Map(), h = (i, j) => { const key = i + ',' + j; let v = H.get(key); if (v === undefined) H.set(key, v = caGround(i * D, j * D)); return v; };
      const seen = new Set(), st = Math.max(1, Math.round(24 / T.ds)); for (let i = i0; i < i1; i += st) for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) {   // (blocks of 24 m within some 200 m of the road; the cells of those that the waterline crosses)
        const X = (Math.floor(T.px[i] / 24) + a) * 8, Z = (Math.floor(T.pz[i] / 24) + b) * 8, key = X + ',' + Z; if (seen.has(key)) continue; seen.add(key);
        let lo = 1e9, hi = -1e9; for (let u = 0; u <= 8; u += 4) for (let v = 0; v <= 8; v += 4) { const y = h(X + u, Z + v); lo = Math.min(lo, y); hi = Math.max(hi, y); } if (lo > S + 0.6 || hi < S - 0.6) continue;
        for (let x = X; x < X + 8; x++) for (let z = Z; z < Z + 8; z++) { const v = [h(x, z), h(x + 1, z), h(x, z + 1), h(x + 1, z + 1)]; if (Math.min(...v) < S + 0.7 && Math.max(...v) > S - 0.7) cell.set(x + ',' + z, [x, z]); } }
      const P = [], U = [], Q = [], I = [], V = new Map(), vert = (i, j) => { const key = i + ',' + j; let n = V.get(key); if (n !== undefined) return n; V.set(key, n = P.length / 3); const x = i * D, z = j * D, y = h(i, j) - S, sl = Math.max(0.05, Math.hypot(h(i + 1, j) - h(i - 1, j), h(i, j + 1) - h(i, j - 1)) / (2 * D)), d = y / sl;
        const c = mix([0.17, 0.215, 0.165], [0.4, 0.375, 0.29], c01(0.45 + d / 5)); P.push(x, S + Math.max(0.05, y + 0.06), z); U.push(x / 4.3, z / 4.3); Q.push(c[0], c[1], c[2], c01(1.35 - Math.abs(d - 0.4) / (2.6 + 2.4 * wob(x, z, 0.8)))); return n; };
      for (const c of cell.values()) { const [i, j] = c, a = vert(i, j), b = vert(i + 1, j), e = vert(i, j + 1), f = vert(i + 1, j + 1); I.push(a, e, b, b, e, f); }
      if (I.length) lay(P, U, Q, I, 'svObala'); }
    for (const W of ways.paths) strip('svSteza', W, 1, [-1.5, -0.95, -0.58, -0.24, 0.24, 0.58, 0.95, 1.5], (q, u, x, z) => { const d = Math.abs(u);
      return [caGround(x, z) + (d > 1 ? 0.03 : d > 0.7 ? 0.1 : 0.13), mix(C, green(x, z), d < 0.3 ? 0.12 : d < 0.7 ? 0.45 + 0.25 * wob(x, z, 5) : 1), d > 1 ? 0 : 1.2]; });
    for (const W of ways.brooks) strip('svPotok', W, 2, [-2.7, -1.9, -1.15, -0.8, -0.42, 0, 0.42, 0.8, 1.15, 1.9, 2.7], (q, u, x, z) => { const d = Math.abs(u), g = caGround(x, z);
      return [d > 1.5 ? g + 0.04 : d > 0.6 ? Math.max(g + 0.13, q.y + 0.18) : q.y + 0.09, d > 1.5 ? green(x, z) : d > 1 ? mix(green(x, z), [0.17, 0.215, 0.15], 0.55) : d > 0.6 ? [0.15, 0.185, 0.13] : [0.085, 0.11, 0.095], d > 2 ? 0 : 1.2]; });
    return parts;
  }
  /* ---- the sea ----
     In both Sentinel-2 composites the water off this shore is a dull green, not a blue lagoon: 0.40 : 1 : 0.94 (2021) and 0.38 : 1 : 0.97 (the median of
     the years) in the middle, 0.60 : 1 : 0.86 along the shore, in the green as bright as the forest. So the shared sea's colours are laid anew by its
     depth, its picture is a quiet ripple without the light wave lines, and a soft strip of wet mud and sand lies along the waterline. */
  const SEA = [[0.215, 0.36, 0.3], [0.125, 0.3, 0.275], [0.09, 0.25, 0.25]];   // (the shallows, 6 m, 25 m: the last two a little bluer by the sky they mirror)
  function seaLook(k) {
    const out = k.out, P = k.P; if (!out || !out.dyn || !out.dyn.water || P.sea === null) return 0;
    const N = 128, px = new Uint8Array(N * N * 4), W = 2 * Math.PI, R = rng(3307), w = Array.from({ length: 22 }, (_, q) => { const f = 2 + q * 0.95, a = 0.5 + (R() - 0.5) * 1.5; return [Math.round(f * Math.cos(a)), Math.round(f * Math.sin(a)) || 1, R() * W, 1 / (1 + 0.07 * q)]; });
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {   // (whole numbers of waves: the picture tiles)
      const u = x / N, v = y / N, e = 0.05 * Math.sin(W * (2 * v + u) + 1); let h = 0; for (const [a, b, f, c] of w) h += c * Math.sin(W * (a * (u + e) + b * v) + f);
      const l = Math.max(0, Math.min(1, 0.86 + 0.026 * h)), o = (x + y * N) * 4; px[o] = 255 * l; px[o + 1] = 255 * l; px[o + 2] = 255 * l; px[o + 3] = 255;
    }
    const tex = new THREE.DataTexture(px, N, N, THREE.RGBAFormat, THREE.UnsignedByteType); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapNearestFilter; tex.generateMipmaps = true; tex.needsUpdate = true;
    if (out.ownTex) out.ownTex.push(tex);
    const old = out.dyn.water, c01 = (v) => Math.max(0, Math.min(1, v)); let n = 0;
    k.root.traverse((o) => { if (!o.isMesh || !o.material || o.material.map !== old) return; const c = o.geometry.attributes.color, p = o.geometry.attributes.position; if (!c) return; n++;
      for (let j = 0; j < c.count; j++) { const x = p.getX(j) + o.position.x, z = p.getZ(j) + o.position.z, r = c.getX(j), e = vrNear(x, z), t = e.i >= 0 && Math.abs(e.lat) < 330 ? (P.sea - caGround(x, z)) / 6 : r > 0.2 ? 0.6 : r > 0.07 ? 1.2 : 3;
        const q = t < 1 ? mix(SEA[0], SEA[1], c01((t - 0.12) / 0.88)) : mix(SEA[1], SEA[2], c01((t - 1) / 3)), g = 1 + 0.07 * Math.sin(x * 0.031 + 1.7 * Math.sin(z * 0.017)) * Math.sin(z * 0.041 + 1.3 * Math.sin(x * 0.013)); c.setXYZ(j, q[0] * g, q[1] * g, q[2] * g); } c.needsUpdate = true; });
    k.root.traverse((o) => { if (o.isMesh && o.material && o.material.map === old) { o.material.map = tex; if (o.material.specular) o.material.specular.setRGB(0.1, 0.12, 0.125); } });
    out.dyn.water = tex; return n;
  }
  // the side roads' strips as rows of five points across (js/world-cesta.js, asfalt): [left edge, right edge, the way out to the left (x, z), a new road starts, how far it is gravel]
  function gravel(root) {
    const rows = [];
    root.traverse((o) => { if (!o.isMesh || !o.userData.stranska) return; const p = o.geometry.attributes.position, c = o.geometry.attributes.color; let last = null;
      for (let j = 0; j + 4 < p.count; j += 5) {
        const g = Math.max(0, Math.min(1, (c.getX(j + 2) - 0.95) / 0.35)), at = (q) => [p.getX(j + q) + o.position.x, p.getY(j + q) + o.position.y, p.getZ(j + q) + o.position.z], A = at(0), M = at(2), B = at(4), l = Math.hypot(A[0] - B[0], A[2] - B[2]) || 1;
        const far = !last || Math.hypot(M[0] - last[0], M[2] - last[2]) > 9; last = M;
        rows.push({ A, B, M, ox: (A[0] - B[0]) / l, oz: (A[2] - B[2]) / l, first: far, g }); if (g <= 0) continue;
        // two wheel tracks, and between and beside them grit with grass in it (an assumption, as the strip's width is)
        const w = 0.5 + 0.5 * Math.sin(M[0] * 0.33 + 1.6 * Math.sin(M[2] * 0.21)), v = 0.95 + 0.1 * rpHash(Math.round(M[0] * 5), Math.round(M[2] * 5));
        for (let q = 0; q < 5; q++) { const t = g * (q === 2 ? 0.45 + 0.45 * w : q % 2 ? 0 : 0.75), b = 1 - 0.1 * g; c.setXYZ(j + q, c.getX(j + q) * v * b * (1 - 0.3 * t), c.getY(j + q) * v * b * (1 - 0.23 * t), c.getZ(j + q) * v * b * (1 - 0.42 * t)); }
      } });
    return rows;
  }
  // the broad-leaved trees: soft round balls as before, now with leaves on them (a leaf tile round each ball, leaf cards on its outer side)
  const CROWN = [[0, 0.66, 0, 0.3], [0.27, 0.56, 0.04, 0.24], [0.06, 0.5, 0.27, 0.23], [-0.25, 0.6, 0.12, 0.25], [-0.16, 0.52, -0.23, 0.22], [0.14, 0.61, -0.24, 0.24], [0.05, 0.84, -0.03, 0.21]];   // balls: x, y, z, r in a tree 1 high and 1 wide
  const ICOV = (() => { const p = 1.618034, l = Math.hypot(1, p); return [[-1, p, 0], [1, p, 0], [-1, -p, 0], [1, -p, 0], [0, -1, p], [0, 1, p], [0, -1, -p], [0, 1, -p], [p, 0, -1], [p, 0, 1], [-p, 0, -1], [-p, 0, 1]].map((v) => v.map((w) => w / l)); })();
  const ICOF = [0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1];
  function crownGeo(lumps, per) {
    const P = [], N = [], U = [], C = [], I = [], R = rng(4177), KY = 0.8;   // (a tree is a quarter higher than wide: KY keeps its balls round)
    const lit = (y, up) => (0.6 + 0.5 * Math.max(0, Math.min(1, (y - 0.34) / 0.64))) * (0.78 + 0.22 * up);
    const add = (p, n, u, v, c) => { const l = Math.hypot(n[0], n[1], n[2]) || 1; P.push(p[0], p[1], p[2]); N.push(n[0] / l, n[1] / l, n[2] / l); U.push(u, v); C.push(c[0], c[1], c[2]); return P.length / 3 - 1; };
    for (let k = 0; k <= 5; k++) for (const [y, r] of [[-0.03, 0.03], [0.5, 0.018]]) { const a = k * 1.2566, c = Math.cos(a), s = Math.sin(a); add([c * r, y, s * r], [c, 0.1, s], 0.25 + k * 0.02, y > 0 ? 0.91 : 0.86, [0.86, 0.5, 0.95]); }   // the trunk (the leaves' tile, tinted brown)
    for (let k = 0; k < 5; k++) { const a = k * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); }
    for (const [lx, ly, lz, r] of lumps) {
      const n0 = P.length / 3, ra = R() * 6.283, ca = Math.cos(ra), sa = Math.sin(ra);
      for (const v of ICOV) {
        const d = [v[0] * ca - v[2] * sa, v[1], v[0] * sa + v[2] * ca], q = r * (0.95 + 0.12 * R()), p = [lx + d[0] * q, ly + d[1] * q * KY, lz + d[2] * q], m = Math.min(1, Math.acos(d[1]) / 2.45), f = Math.atan2(d[2], d[0]), e = 0.88 * lit(p[1], d[1] * 0.5 + 0.5);
        add(p, [d[0] + p[0], d[1] / KY + 0.3, d[2] + p[2]], 0.25 + Math.cos(f) * m * 0.234, 0.875 + Math.sin(f) * m * 0.117, [e, e, e]);
      }
      for (let j = 0; j < ICOF.length; j += 3) {
        const q = [0, 1, 2].map((m) => (P[(n0 + ICOF[j]) * 3 + m] + P[(n0 + ICOF[j + 1]) * 3 + m] + P[(n0 + ICOF[j + 2]) * 3 + m]) / 3);
        if (!lumps.some((b) => (b[0] !== lx || b[1] !== ly || b[2] !== lz) && Math.hypot(q[0] - b[0], (q[1] - b[1]) / KY, q[2] - b[2]) < b[3] * 0.72)) I.push(n0 + ICOF[j], n0 + ICOF[j + 1], n0 + ICOF[j + 2]);   // (a face deep in another ball is never seen)
      }
      for (let k = 0, got = 0; k < 40 && got < per; k++) {   // leaf cards on the ball's outer side, leaning out of it
        const ny = 1 - 1.5 * R(), a = R() * 6.283, s = Math.sqrt(1 - ny * ny), d = [Math.cos(a) * s, ny, Math.sin(a) * s], p = [lx + d[0] * r, ly + d[1] * r * KY, lz + d[2] * r];
        if (lumps.some((b) => Math.hypot(p[0] - b[0], (p[1] - b[1]) / KY, p[2] - b[2]) < b[3] * 0.86)) continue;
        let e = [0, 1, 2].map((j) => d[j] + (R() - 0.5) * 1.1); const le = Math.hypot(...e) || 1; e = e.map((w) => w / le);
        const up = Math.abs(e[1]) > 0.92 ? [Math.cos(a), 0, Math.sin(a)] : [0, 1, 0], dt = up[0] * e[0] + up[1] * e[1] + up[2] * e[2]; let t = [0, 1, 2].map((j) => up[j] - e[j] * dt); const lt = Math.hypot(...t) || 1; t = t.map((w) => w / lt);
        const w = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], h = r * (0.56 + 0.2 * R()), fl = R() < 0.5 ? -1 : 1, g0 = 0.95 + 0.2 * R(), cell = R() < 0.6 ? 4 : 10, m0 = P.length / 3;
        for (const [i, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          const c = [p[0] + (w[0] * i + t[0] * b) * h, p[1] + (w[1] * i + t[1] * b) * h * KY, p[2] + (w[2] * i + t[2] * b) * h], z = g0 * lit(c[1], d[1] * 0.5 + 0.5) * (b > 0 ? 1.06 : 0.86);
          add(c, [d[0] + c[0], d[1] / KY + 0.4, d[2] + c[2]], (cell % 4) * 0.25 + (i * fl < 0 ? 0.006 : 0.244), (cell >> 2) * 0.125 + (b > 0 ? 0.379 : 0.4975), [z, z, z]);
        }
        I.push(m0, m0 + 1, m0 + 2, m0, m0 + 2, m0 + 3); got++;
      }
    }
    const geo = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k);
    geo.setAttribute('position', f(P, 3)); geo.setAttribute('normal', f(N, 3)); geo.setAttribute('uv', f(U, 2)); geo.setAttribute('color', f(C, 3)); geo.setIndex(I); geo.computeBoundingSphere(); return geo;
  }
  function treeMat(tex, cut) {   // as the leaves', and cut away between the camera and the car as the shared trees (ouCutMat, js/world-ouni.js)
    const m = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.34, side: THREE.DoubleSide }); if (cut) API.ouCutMat(m, cut);
    const c0 = cut ? m.onBeforeCompile : null;
    m.onBeforeCompile = (h, r) => { if (c0) c0(h, r); h.fragmentShader = h.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront'); };
    m.customProgramCacheKey = () => 'svDrevo' + (cut ? 1 : 0); return m;
  }
  function leafCard(g, p, w, t, n, c, cell) {   // one card of the picture's cell in the leaves' mesh
    const u0 = (cell % 4) * 0.25 + 0.006, u1 = u0 + 0.238, v0 = 0.379 + (cell >> 2) * 0.125, v1 = v0 + 0.1185, q = (a, b) => [p[0] + w[0] * a + t[0] * b, p[1] + w[1] * a + t[1] * b, p[2] + w[2] * a + t[2] * b], A = q(-1, -1), B = q(1, -1), D = q(1, 1), E = q(-1, 1);
    g.triN(A, B, D, n, n, n, c, c, c, [u0, v1], [u1, v1], [u1, v0]); g.triN(A, D, E, n, n, n, c, c, c, [u0, v1], [u1, v0], [u0, v0]);
  }

  // the leaves' own meshes, one for each 96 m of the map (null: no picture, the leaves are kites in the shared chunk as before)
  let cells = null; const CELL = 96;
  const leafAt = (x, z) => { if (!cells) return null; const key = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let g = cells.get(key); if (!g) cells.set(key, g = new API.GB(true)); return g; };
  // one leaf: from its base out along the angle an, at the pitch e0 there and `bend` less at its tip, in `seg` pieces, folded along the rib (the
  // two halves hang by `fold` of their width)
  function leaf(g, x, y, z, an, e0, bend, len, hw, seg, uv, cb, ct, fold) {
    seg = few().seg || seg;
    const ca = Math.cos(an), sa = Math.sin(an), dl = len / seg, vm = (uv[2] + uv[3]) / 2; let px = x, py = y, pz = z, A = null;
    for (let k = 0; k <= seg; k++) {
      const f = k / seg, e = e0 - bend * f, se = Math.sin(e), ce = Math.cos(e), u = lerp(uv[0], uv[1], f), dn = hw * fold;
      const nrm = (sd) => { const a = -se * ca - sa * sd * fold, b = ce + 0.45, c = -se * sa + ca * sd * fold, l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
      const B = { m: [px, py, pz], l: [px - sa * hw, py - dn, pz + ca * hw], r: [px + sa * hw, py - dn, pz - ca * hw], nl: nrm(1), nr: nrm(-1), c: mix(cb, ct, f), um: [u, vm], ul: [u, uv[2]], ur: [u, uv[3]] };
      if (A) {
        g.triN(A.m, A.l, B.l, A.nl, A.nl, B.nl, A.c, A.c, B.c, A.um, A.ul, B.ul); g.triN(A.m, B.l, B.m, A.nl, B.nl, B.nl, A.c, B.c, B.c, A.um, B.ul, B.um);
        g.triN(A.m, B.r, A.r, A.nr, B.nr, A.nr, A.c, B.c, A.c, A.um, B.ur, A.ur); g.triN(A.m, B.m, B.r, A.nr, B.nr, B.nr, A.c, B.c, B.c, A.um, B.um, B.ur);
      }
      A = B; const em = e0 - bend * (f + 0.5 / seg); px += Math.cos(em) * dl * ca; py += Math.sin(em) * dl; pz += Math.cos(em) * dl * sa;
    }
  }
  // a coconut palm: a grey trunk in four segments, leaning away (angle a) and curving back up, a crown of twenty drooping feathered fronds (the
  // lowest ones dry), the bunch of nuts under it
  function palm(g, x, y, z, h, a, lean, q, r_) {
    const ca = Math.cos(a), sa = Math.sin(a), ring = [];
    // the trunk's axis: out along a, most of the lean low down, the top coming back up; tapering, thicker at the foot; the old fronds' scars as
    // rings: each length pale at its lower end and dark at its upper one (a palm far from the road keeps four lengths)
    const nr = vrNear(x, z), KN = nr.i >= 0 && nr.dd < 22 ? 11 : 4;
    for (let k = 0; k <= KN; k++) { const f = k / KN, off = lean * (1 - (1 - f) * (1 - f)); ring.push([x + ca * off, y - 0.3 + (h + 0.3) * f, z + sa * off, 0.22 - 0.08 * f + (KN > 4 && !k ? 0.12 : 0)]); }
    for (let k = 0; k < KN; k++) {
      const A = ring[k], B = ring[k + 1], inn = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], col = sh(PTRUNK, 0.92 + 0.2 * k / KN), lo = KN > 4 ? sh(col, 1.22) : col, up = KN > 4 ? sh(col, 0.74) : col;
      for (let i = 0; i < 5; i++) {
        const a0 = i / 5 * 6.283, a1 = (i + 1) / 5 * 6.283, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        g.quadO([A[0] + c0 * A[3], A[1], A[2] + s0 * A[3]], [B[0] + c0 * B[3], B[1], B[2] + s0 * B[3]], [B[0] + c1 * B[3], B[1], B[2] + s1 * B[3]], [A[0] + c1 * A[3], A[1], A[2] + s1 * A[3]], null, inn, null, [lo, up, up, lo]);
      }
    }
    const px = ring[KN][0], pz = ring[KN][2], top = ring[KN][1], gl = leafAt(px, pz);
    if (gl && few().fallen) for (let k = 0; k < 3; k++) {   // dry fronds fallen under the crown, lying on the ground (none on the road; only on VISOKA: with less detail they look like boards)
      const j = rpHash(k + 3, q * 47), an = k * 2.2 + q * 17, d = 0.9 + 2.2 * j, len = 2.9 + 0.8 * j, bx = px + Math.cos(an) * d, bz = pz + Math.sin(an) * d, ex = bx + Math.cos(an + 1.9) * len, ez = bz + Math.sin(an + 1.9) * len, n = vrNear(ex, ez), m = vrNear(bx, bz), y0 = caGround(bx, bz);
      if (j < 0.3 || (n.i >= 0 && n.dd < 0.6) || (m.i >= 0 && m.dd < 0.6)) continue;
      leaf(gl, bx, y0 + 0.14, bz, an + 1.9, Math.atan2(caGround(ex, ez) - y0, len) + 0.06, 0.12, len, len * 0.2, 2, UV_PALM, sh(FALLEN, 0.75 + 0.5 * j), sh(FALLEN, 1.1), 0.12);
    }
    if (gl) {   // (twenty feathered fronds round the golden angle: the youngest stand up in the middle, the old ones hang below, the last dry)
      const n = few().palm, R = 4.4 + 0.9 * rpHash(7, q * 59), tone = 0.92 + 0.16 * rpHash(3, q * 83);
      for (let k = 0; k < n; k++) {
        const t = k / (n - 1), dry = k >= n - 1 - (q > 0.5 ? 1 : 0), j = rpHash(k, q * 71), len = R * (0.66 + 0.34 * Math.min(1, t * 2.2)) * (0.92 + 0.16 * j);
        const c0 = dry ? PALMDRY : sh(mix(LPALM2, LPALM, Math.min(1, t * 1.7)), tone * (0.94 + 0.12 * j)), c1 = dry ? sh(PALMDRY, 1.05) : mix(c0, LPALM2, 0.45);
        leaf(gl, px, top + 0.12 - 0.3 * t, pz, k * 2.39996 + q * 6.283, dry ? -0.55 : 1.2 - 1.35 * t + 0.16 * (j - 0.5), dry ? 0.85 : 0.95 + 0.45 * j, len, len * (dry ? 0.085 : 0.125), 3, UV_PALM, c0, c1, 0.42);
      }
      for (let k = 0; k < 3; k++) ico(g, px + Math.cos(k * 2.1 + q * 9) * 0.3, top - 0.35 - 0.1 * k, pz + Math.sin(k * 2.1 + q * 9) * 0.3, 0.2, 1, NUT, r_, 0.1);
      return;
    }
    for (let k = 0; k < 10; k++) {
      const dry = k >= 8 && q > 0.35, an = (k + q) / 10 * 6.283 + 0.3 * rpHash(k, q * 113), len = 4 + 1.2 * rpHash(k, q * 59);
      const fall = dry ? 2.6 : 1.5 + 0.5 * rpHash(k, q * 71);
      frond(g, px, top, pz, an, len, 0.5, 0.5, fall, dry ? PALMDRY : PALM, dry ? PALMDRY : PALM2);
      under(g, px, top, pz, an, len, 0.5, 0.5, fall, sh(dry ? PALMDRY : PALM, 0.7));
    }
    ico(g, px + 0.3, top - 0.4, pz, 0.34, 0.9, NUT, r_, 0.1);
  }
  function treeFern(g, x, y, z, h, r, q) {   // a tree fern: a thin dark trunk, a crown of eleven fronds
    cyl(g, x, y - 0.2, z, 0.11, h + 0.2, 4, TRUNK, null, 0.09); const gl = leafAt(x, z);
    if (gl) { const m = few().fern; for (let k = 0; k < m; k++) { const j = rpHash(k, q * 97), t = k / (m - 1); leaf(gl, x, y + h, z, k * 2.39996 + q * 6.283, 0.95 - 0.75 * t, 1.05 + 0.3 * j, r * (0.85 + 0.3 * j), r * 0.2, 3, UV_FERN, sh(LFERN, 0.9 + 0.2 * j), LFERN2, 0.3); } return; }
    for (let k = 0; k < 7; k++) frond(g, x, y + h, z, (k + q) / 7 * 6.283, r * (0.85 + 0.3 * rpHash(k, q * 97)), 0.38, 0.25, r * 0.45, FERN, FERN2);
  }
  function banana(g, x, y, z, h, q, wild) {   // a banana plant: the green pseudostem, seven long paddle leaves, one of them dry and torn, a younger shoot beside it
    cyl(g, x, y - 0.2, z, 0.13, h + 0.2, 4, STEM, null, 0.1); const gl = leafAt(x, z);
    if (gl) {   // (a plant and the younger shoot beside it)
      const shoot = (px, pz, hh, n, L0, w) => { for (let k = 0; k < n; k++) { const j = rpHash(k, q * 31 + hh), t = k / (n - 1), dry = wild && k === n - 1;
        leaf(gl, px, y + hh, pz, k * 2.39996 + q * 7 + hh, dry ? -0.3 : 1.25 - 0.95 * t, dry ? 0.9 : 1.05 + 0.5 * j, L0 * (0.8 + 0.3 * j), w, 3, UV_BAN, dry ? BANDRY : sh(LBAN, 0.92 + 0.16 * j), dry ? BANDRY : LBAN2, 0.3); } };
      shoot(x, z, h, 7, 2.3, 0.33); const a1 = q * 11, h1 = h * 0.55, x1 = x + Math.cos(a1) * 0.8, z1 = z + Math.sin(a1) * 0.8;
      cyl(g, x1, y - 0.2, z1, 0.09, h1 + 0.2, 4, STEM, null, 0.07); shoot(x1, z1, h1, 5, 1.6, 0.25); return;
    }
    for (let k = 0; k < 6; k++) frond(g, x, y + h, z, (k + q) / 6 * 6.283 + q, 1.7 + 0.5 * rpHash(k, q * 31), 0.34, 0.45, 0.7,
      k === 5 && wild ? BANDRY : BAN, k === 5 && wild ? BANDRY : BAN2);
  }
  function breadfruit(g, x, y, z, q, r_) {   // a breadfruit tree: a short trunk, a broad dark crown
    if (cells) { wood.push([x, z, 6.5 + 2 * q, 6 + 2 * q, [0.86, 0.9, 0.8], q]); return; }
    cyl(g, x, y - 0.2, z, 0.22, 3.6, 4, TRUNK, null, 0.17);
    ico(g, x, y + 5.2, z, 3.1 + q, 0.72, BREAD, r_, 0.25);
  }
  // an African tulip tree: a tall trunk, a broad crown, the orange flowers in three clusters on its top
  function tulip(g, x, y, z, q, r_) {
    const h = 7 + 3 * q;
    const lv = leafAt(x, z);
    if (lv) {   // the crown as the other trees', its red-orange flowers on the crown's upper side
      const w = 6 + 2 * q; wood.push([x, z, h, w, [0.94, 1, 0.84], q]);
      for (let k = 0; k < 10; k++) {
        const a = k * 2.4 + q * 6, e = 0.2 + 0.32 * ((k * 0.37 + q) % 1), n = [Math.cos(a) * e * 1.5, 0.9, Math.sin(a) * e * 1.5], c = 0.92 + 0.2 * r_(), hw = 0.75 + 0.3 * r_();
        leafCard(lv, [x + Math.cos(a) * w * e * 0.86, y + h * (0.93 - e * 0.44), z + Math.sin(a) * w * e * 0.86], [-Math.sin(a) * hw, 0, Math.cos(a) * hw], [Math.cos(a) * hw * 0.8, -hw * 0.6, Math.sin(a) * hw * 0.8], n, [c, c, c], 11);
      }
      return;
    }
    cyl(g, x, y - 0.2, z, 0.3, h * 0.6, 5, TRUNK, null, 0.22);
    ico(g, x, y + h * 0.72, z, 3.4 + q, 0.62, sh(TULIP, 0.95 + 0.15 * q), r_, 0.25);
    for (let k = 0; k < 3; k++) {
      const an = k * 2.1 + q * 6, rr = 1.2 + 0.8 * rpHash(k, q * 41);
      ico(g, x + Math.cos(an) * rr, y + h * 0.72 + 1.4 + 0.4 * rpHash(k, q * 43), z + Math.sin(an) * rr, 1.1 + 0.3 * rpHash(k, q * 47), 0.5, FLOWER[k % 3], r_, 0.2);
    }
  }
  function hibiscus(g, x, y, z, q, r_) {   // a hibiscus bush with a few red flowers
    if (cells) { brush.push([x, z, 0.8 + 0.35 * q, q, 5]); return; }
    ico(g, x, y + 0.7, z, 1 + 0.3 * q, 0.85, HIBISCUS, r_, 0.3);
    for (let k = 0; k < 2; k++) { const an = k * 3.1 + q * 5; ico(g, x + Math.cos(an) * 0.75, y + 1.2, z + Math.sin(an) * 0.75, 0.16, 1, HFLOWER, r_, 0.1); }
  }
  function reeds(g, x, y, z, q) {   // a clump of reeds: seven thin blades, leaning a little
    for (let k = 0; k < 7; k++) {
      const an = k * 0.9 + q * 6, d = 0.35 * rpHash(k, q * 17), bx = x + Math.cos(an) * d, bz = z + Math.sin(an) * d, h = 1.3 + 0.7 * rpHash(k, q * 19);
      const lx = Math.cos(an) * 0.25, lz = Math.sin(an) * 0.25, wx = -Math.sin(an) * 0.05, wz = Math.cos(an) * 0.05, c = mix(REED, REED2, rpHash(k, q * 23));
      const a = [bx - wx, y - 0.1, bz - wz], b = [bx + wx, y - 0.1, bz + wz], t = [bx + lx, y + h, bz + lz];
      g.tri(a, b, t, REED, REED, c); g.tri(b, a, t, REED, REED, c);
    }
  }
  // a mangrove clump: its arching roots in the water, a low dense crown over them
  function mangrove(g, x, y, z, r, q, r_) {
    for (let k = 0; k < 3; k++) { const an = k * 2.1 + q * 5; cyl(g, x + Math.cos(an) * r * 0.45, y - 0.4, z + Math.sin(an) * r * 0.45, 0.12, 1.5, 4, ROOT, null, 0.08); }
    ico(g, x, y + 1.3 + r * 0.35, z, r, 0.5, mix(MANG, MANG2, q), r_, 0.3);
  }

  // the houses OpenStreetMap maps in an L, a U or another shape that is no rectangle (their area under 80 % of the rectangle round them), or longer
  // than the 34 m (or wider than the 20 m) the shared pass draws a house at most: the shops along the town's main street, the market, the
  // school's wings; 101 of the about 850 houses within 430 m of the road. [def.bld index, the outline: x, z, counter-clockwise, in
  // the game's metres, simplified to 0.3 m] (OpenStreetMap, from Overture Maps' buildings, release 2026-11-18.0). The shared pass would draw each
  // as the rectangle round it (cut to 34 x 20 m); here its walls stand on the outline, one painted storey (a big house two) with windows,
  // under a low roof of corrugated iron on the outline: OpenStreetMap maps no height, roof shape or colour on any of them, so the storeys
  // are assumed, the roof is low and its colour one of L.roofs.
  const OUTLINE = [
    [18, [-295.2, 187.2, -289.1, 183.5, -283.9, 191.9, -280.5, 189.8, -272.7, 202.4, -280.2, 207, -287.1, 195.9, -289.1, 197.1]],
    [37, [-339.8, 226.4, -343.1, 222.8, -339.4, 219.5, -337.1, 222, -335.5, 220.6, -329.6, 227.1, -328.2, 225.8, -324.9, 229.4, -328.8, 233, -327.4, 234.6, -331.5, 238.3, -341.1, 227.7]],
    [86, [-180.1, 409.4, -177.3, 409.3, -177, 415.2, -173.3, 415, -173.2, 417.5, -187.2, 418.4, -187.9, 405.6, -180.4, 405.1]],
    [133, [-595, -2122.9, -598.6, -2141.2, -588.5, -2134.1]],
    [155, [-722, -2035.7, -722.9, -2041.7, -714.6, -2048.7, -707.7, -2049.7, -704, -2027.9, -714, -2026.5, -716.6, -2036.2]],
    [156, [-537.9, -1988.6, -541.5, -1990.3, -539, -1995.5, -530.6, -1991.6, -538, -1976.1, -542.8, -1978.3]],
    [159, [-465.1, -2039.5, -457.9, -2035.3, -467.8, -2027.8, -481.7, -2029.9, -479.9, -2041.2]],
    [164, [-394.3, -2019.5, -392.7, -2020.2, -392.8, -2026.5, -379.3, -2026.8, -378.9, -2013.3, -383.3, -2013.2, -385, -2012.4, -383.6, -2009.4, -390.9, -2006, -393.2, -2010.7, -398.5, -2008.2, -403.1, -2017.7, -400.6, -2018.9, -402.1, -2022.1, -396.8, -2024.6]],
    [172, [-295.6, -2010.7, -296.1, -2016.2, -281.3, -2017.7, -279.6, -2001.4, -284.5, -2000.9, -282.8, -1984.2, -300.8, -1982.4, -303.6, -2009.9]],
    [184, [-342.6, -2064, -340.9, -2064, -340.7, -2051.9, -362.8, -2051.6, -363, -2068.1, -355.9, -2073.6, -342.9, -2074]],
    [193, [-272.1, -2088.2, -255.2, -2058.4, -265.5, -2052.6, -284.8, -2086.4, -275.7, -2091.5, -273.3, -2087.5]],
    [194, [-278.8, -2049.4, -299.6, -2081.2, -290.5, -2087.1, -269.7, -2055.3]],
    [195, [-265.4, -2090.3, -260, -2081.3, -254.7, -2084.4, -249.9, -2076.2, -251.2, -2075.4, -245.6, -2065.8, -252.4, -2061.8, -255.9, -2067.7, -253.5, -2069.1, -256.7, -2074.6, -262.2, -2071.3, -272.1, -2088.2, -273.3, -2087.5, -275.7, -2091.5, -275, -2091.9, -276, -2093.6, -269.2, -2097.5, -261.8, -2092.4]],
    [199, [-202.5, -2103.5, -208.2, -2111.7, -211.5, -2109.5, -209, -2105.8, -213.1, -2103, -219.8, -2112.7, -217, -2114.6, -223.3, -2123.8, -217.1, -2128, -201, -2104.5]],
    [201, [-343, -2113.7, -346.5, -2117.2, -346.7, -2121.8, -324.1, -2122.9, -323, -2100.4, -330.5, -2100, -331.2, -2114.3]],
    [202, [-348.7, -2117.4, -344.1, -2112.7, -340.1, -2111.8, -343.9, -2094.5, -349.5, -2095.7, -346.7, -2108.4, -359, -2111.1, -356.6, -2122, -351.1, -2122.8]],
    [218, [-564.8, -2088.6, -575.9, -2094.7, -573.9, -2097.8, -580.8, -2101.8, -567.9, -2124.3, -550.2, -2115.2]],
    [220, [-403.1, -2109.3, -437, -2116, -434.2, -2130, -400.3, -2123.3]],
    [221, [-434.6, -2140.9, -424.9, -2139.1, -421.9, -2154.9, -412.5, -2153.1, -413.7, -2146.9, -396.7, -2143.7, -400.3, -2123.3, -436.6, -2130.3]],
    [222, [-385.8, -2149.5, -389.1, -2149.5, -389.2, -2136.4, -395.8, -2136.5, -395.7, -2150.3, -393.8, -2150.2, -393.7, -2159.7, -385.7, -2159.7]],
    [230, [-392.9, -2200.7, -392.3, -2175.3, -420.7, -2174.6, -421.4, -2200]],
    [236, [-273.2, -2123.3, -294.4, -2110.8, -308.1, -2133.7, -286.8, -2146.2]],
    [245, [-146.3, -2156.1, -137.7, -2157.3, -134.7, -2134.3, -131.5, -2134.7, -130.1, -2123.6, -126.7, -2124, -124.5, -2107.3, -126.2, -2106.6, -149.9, -2104, -156.1, -2152.6, -146, -2153.9]],
    [258, [-71.8, -2216.7, -74.7, -2222.5, -82.2, -2218.8, -79.3, -2213, -89.7, -2207.8, -99.5, -2227.2, -39.4, -2257, -29.7, -2237.7]],
    [262, [-39.7, -2092.2, -85.2, -2105.7, -81.9, -2123.3, -35.3, -2117.8]],
    [271, [-148.7, -2079.5, -148, -2071.8, -162.4, -2070.3, -163.3, -2078.9, -158.6, -2079.3, -158.8, -2081.7, -162, -2081.3, -162.2, -2083.4, -159.8, -2083.6, -160.3, -2088.3, -151.9, -2089.1, -150.6, -2079.3]],
    [283, [-85.2, -1989.8, -78.7, -1987.2, -81.7, -1979.8, -95.5, -1985.4, -89.2, -2000.8, -81.9, -1997.9]],
    [328, [740, -2417.1, 738.8, -2416.8, 736.4, -2417.3, 734.7, -2419.2, 734.6, -2421.7, 735.1, -2422.8, 737, -2424.4, 739.7, -2424.4, 741.7, -2422.7, 742.3, -2420.1, 741.8, -2418.8]],
    [347, [935.5, -2449.7, 929.4, -2462.6, 927.9, -2461.8, 922.5, -2473.3, 924, -2474, 922.2, -2478, 926.1, -2479.8, 924.7, -2482.7, 930.4, -2485.4, 931.8, -2482.4, 934.3, -2483.6, 936.6, -2478.8, 940.3, -2480.5, 945.8, -2468.8, 942.1, -2467.1, 947.6, -2455.4]],
    [351, [1026, -2505.7, 1037.7, -2507.6, 1038.8, -2500.7, 1035.7, -2500.2, 1036.6, -2494.2, 1030, -2493.2, 1029.1, -2499.1, 1027.1, -2498.8]],
    [357, [832.3, -2506, 825.7, -2501.1, 827.1, -2499.2, 823.6, -2496.6, 820.6, -2500.7, 822, -2501.7, 817.3, -2508.1, 826, -2514.5]],
    [361, [841.5, -2459.8, 835.1, -2470.2, 843.7, -2475.4, 846.4, -2471, 842.8, -2468.8, 846.5, -2462.8]],
    [363, [752.5, -2475.2, 757.2, -2482.1, 760.5, -2479.9, 761.8, -2481.9, 765.9, -2479.1, 761.8, -2473, 765, -2470.8, 761.5, -2465.7, 753.6, -2471, 755.1, -2473.4]],
    [374, [594.7, -2469, 597.8, -2473.3, 594.8, -2475.5, 598.8, -2480.9, 609.1, -2473.3, 605.6, -2468.5, 602.7, -2470.6, 599.2, -2465.8]],
    [392, [747.5, -2580.7, 752.8, -2583.3, 753.9, -2581.1, 757.4, -2582.9, 764, -2570, 756.5, -2566.2, 753.4, -2572.3, 748.6, -2569.9, 745.5, -2575.9, 749.1, -2577.6]],
    [397, [821.9, -2567.2, 826.1, -2554.3, 821.7, -2552.8, 820.1, -2557.7, 814.2, -2555.8, 811.6, -2563.8]],
    [403, [779.6, -2531.7, 772, -2543.3, 776.7, -2546.4, 779.8, -2541.6, 784.3, -2544.6, 788.9, -2537.7]],
    [409, [983.3, -2519.7, 979.9, -2526.3, 985.2, -2529, 982.9, -2533.5, 992.7, -2538.4, 995.4, -2533.1, 990.9, -2530.8, 993.9, -2525.1]],
    [411, [967.9, -2555.7, 974.7, -2558.5, 973.8, -2560.8, 976.8, -2562.1, 979.4, -2556, 984.1, -2558, 986.6, -2551.9, 982.1, -2550, 983.3, -2547.1, 973.3, -2542.9]],
    [412, [997.9, -2567.4, 998.5, -2571, 1002.4, -2570.3, 1000.3, -2558.3, 994.3, -2559.4, 995, -2563, 992.4, -2563.4, 993.3, -2568.2]],
    [423, [929.2, -2610, 929.8, -2608.6, 934.9, -2610.7, 937, -2605.5, 931.7, -2603.3, 933, -2600.1, 926.5, -2597.5, 922.4, -2607.3]],
    [447, [817.6, -2663.2, 837.2, -2615.7, 834.1, -2614.5, 814.5, -2662]],
    [448, [793.6, -2625.6, 781.6, -2660.9, 793.4, -2664.8, 805.4, -2629.6]],
    [449, [755.2, -2631.1, 751.9, -2636.1, 755.5, -2638.5, 753.1, -2641.9, 756.7, -2644.3, 757.9, -2642.6, 761.3, -2645, 765.9, -2638.3]],
    [466, [817.6, -2663.2, 798.7, -2656, 794.9, -2665.7, 828.1, -2678.4, 831.8, -2668.6]],
    [506, [-271.8, -1473.4, -270.2, -1467.3, -286, -1463.4, -285.3, -1460.4, -302.4, -1456.2, -304.2, -1463.1, -289.1, -1466.8, -290.4, -1471.6, -273, -1476, -273.9, -1479.7, -267.9, -1481.2, -266.2, -1474.8]],
    [527, [-281.8, -1677.5, -288.1, -1660, -310.4, -1667.8, -305, -1690.7, -291.7, -1686]],
    [528, [-326.8, -1664.6, -323.5, -1665.2, -323.1, -1663.1, -320.7, -1663.5, -320.5, -1661.9, -315.1, -1662.8, -314.1, -1660.9, -311.6, -1661.3, -311.3, -1659.3, -306, -1660.2, -303.6, -1646.1, -318.8, -1643.6, -319.2, -1646, -323.7, -1645.2, -324, -1647.2, -330.6, -1646.1, -331.1, -1648.6, -336, -1647.8, -339.1, -1666, -327.3, -1668]],
    [539, [-494.2, -1824.7, -492.6, -1826.4, -488.8, -1822.8, -490.8, -1820.7, -484.4, -1814.7, -488.8, -1810, -486.7, -1808, -490.5, -1804, -505.2, -1817.7, -496.6, -1826.8]],
    [541, [-571.3, -1805.8, -571.4, -1806.7, -576, -1806.2, -577, -1817.2, -571.9, -1817.7, -571.6, -1814.8, -553, -1816.5, -552.1, -1807.6]],
    [544, [-463.1, -1839.7, -472.8, -1837, -475.2, -1837.4, -476.8, -1833.7, -480.4, -1833.7, -483.4, -1835.4, -481.3, -1839.2, -484.2, -1840.8, -486.2, -1845.2, -487.1, -1852, -479.7, -1852.9, -467.5, -1849.1, -463.2, -1842.9]],
    [565, [-163.7, -1875.3, -156.8, -1878.5, -151.6, -1867.1, -146.6, -1869.4, -143.8, -1863.3, -152.1, -1859.5, -154.5, -1864.7, -157.7, -1863.3, -156.1, -1859.7, -165, -1855.6, -168, -1862.1, -174.3, -1859.2, -183, -1877.9, -168.1, -1884.8]],
    [566, [-151.5, -1903.7, -143.9, -1899.3, -145.5, -1896.5, -143.1, -1895.1, -147.2, -1888, -151.9, -1890.7, -153.6, -1887.8, -159.1, -1890.9, -156.2, -1895.9, -161.3, -1898.8, -155.5, -1908.9, -150.2, -1905.9]],
    [576, [-174.6, -1975.4, -169.2, -1973.1, -171.4, -1967.9, -192.4, -1976.9, -190, -1982.5, -185.9, -1980.8, -184, -1985.1, -172.5, -1980.2]],
    [582, [-287.6, -1949.4, -322.1, -1953.8, -320.7, -1964.9, -286.2, -1960.6]],
    [591, [-219.9, -1923.6, -222.1, -1928.3, -228.3, -1925.4, -229.1, -1927.2, -232.3, -1925.7, -236.6, -1934.9, -220.5, -1942.4, -213.1, -1926.7]],
    [592, [-214.4, -1875.8, -210.6, -1874.4, -211.8, -1870.8, -215.6, -1872.2, -216.4, -1870.2, -221.2, -1871.8, -222.1, -1869.3, -225, -1870.4, -222.7, -1876.8, -225.5, -1877.8, -224, -1882, -213.5, -1878.3]],
    [601, [-424.9, -1890.9, -424.1, -1893.9, -426.9, -1894.7, -425.8, -1898.8, -434.9, -1901.4, -432, -1911.6, -411.5, -1905.9, -416.4, -1888.5]],
    [602, [-417.3, -1878.9, -411.2, -1877.9, -412.4, -1870.2, -418.1, -1871.1, -418.4, -1869.1, -424.4, -1870, -422.2, -1884.6, -416.6, -1883.7]],
    [604, [-526.3, -1852.4, -530.5, -1858.4, -534.5, -1859.4, -535.2, -1862, -534.5, -1864.1, -531.8, -1865.9, -532.4, -1866.8, -520.6, -1874.9, -509, -1858.1, -527.5, -1845.4, -530.5, -1849.6]],
    [608, [-489.4, -1908.6, -490, -1906.1, -499.5, -1908.3, -498.7, -1911.9, -507.4, -1913.9, -506.5, -1918, -510.2, -1918.8, -509.3, -1922.6, -498.7, -1920.2, -494.2, -1922.9, -482.4, -1920.1, -485.4, -1907.7]],
    [622, [-501.6, -1961.7, -506.1, -1963.6, -503.9, -1968.8, -496.5, -1965.7, -500.3, -1956.7, -503.2, -1957.9]],
    [665, [-703, -1827.7, -699.4, -1828.3, -698.2, -1821.4, -702.2, -1820.7, -701.6, -1817.2, -708.7, -1816, -709.3, -1819.6, -711, -1819.3, -712.2, -1826.5, -710.9, -1826.8, -711.6, -1830.6, -703.8, -1831.9]],
    [671, [-683.1, -1741.3, -674.8, -1735.7, -676.7, -1732.9, -678.7, -1734.3, -681.1, -1730.6, -684, -1732.6, -682.2, -1735.1, -685.7, -1737.5]],
    [710, [-711.5, -1690.3, -728.1, -1678, -726.3, -1675.7, -731.4, -1672, -736.7, -1679.1, -715.1, -1695.1]],
    [721, [-644.1, -1653.2, -641.2, -1655, -637.2, -1648.6, -643, -1645.1, -645.4, -1649, -642.6, -1650.7]],
    [729, [-741.9, -1620.6, -744.5, -1619.8, -741, -1614.1, -743.9, -1612.4, -747.6, -1618.6, -750.8, -1621.2, -744.2, -1624.3]],
    [736, [-647.5, -1494, -654.9, -1491.9, -658, -1498.7, -650.1, -1499.2]],
    [751, [-270.2, -960.9, -276, -954.7, -279.1, -953.8, -286.5, -960.6, -284, -963.3, -281.5, -961, -276.3, -966.5]],
    [754, [86.5, -929.2, 84.5, -919.1, 47.1, -927.5, 49.1, -937.6]],
    [758, [42.3, -1001, 50.3, -999.9, 47.7, -981.4, 43, -982, 42.1, -976, 21.1, -978.9, 23.5, -995.5, 41.2, -993.1]],
    [762, [-138.6, -1002.6, -148.2, -1003.6, -148.6, -999.9, -152.5, -1000.3, -151.6, -1008.9, -138.1, -1007.6]],
    [779, [-234.3, -1107.9, -238.4, -1103.9, -242.5, -1111.2, -236, -1114.8]],
    [804, [-208.2, -1382.9, -242.7, -1379.9, -246.4, -1388.5, -244.4, -1388.7, -245.1, -1396.9, -248.4, -1396.6, -249.2, -1405.9, -210.6, -1409.3]],
    [830, [146.5, -638.9, 152.8, -639.4, 156.4, -646.7, 165.5, -642.1, 154.2, -632.7, 151.6, -635, 147.8, -630.9, 139.4, -638.6, 142.8, -642.2]],
    [846, [-8.2, -618.3, -5.8, -620.2, -2.8, -616.4, -9, -611.3, -11.2, -614, -13.9, -611.8, -19.1, -618.1, -12.4, -623.5]],
    [858, [57.3, -389.9, 68.6, -384.1, 64.8, -377, 47.7, -385.9, 55, -399.8, 60.9, -396.8]],
    [886, [-197.8, -759.7, -200.5, -764.4, -187.7, -771.7, -184, -765.4, -179.7, -767.8, -176.9, -763, -192.4, -754.2, -196.1, -760.7]],
    [892, [-198.2, -716.1, -195.9, -718.1, -188.8, -709.7, -197, -702.8, -202.1, -708.9, -196.2, -713.8]],
    [893, [-202.3, -697.5, -203.3, -693.2, -200.6, -689.2, -202.8, -683.8, -210.4, -689.6, -207.6, -698.7]],
    [896, [-290.7, -655, -293.9, -656.8, -290.2, -663.4, -285.7, -660.9, -287.3, -658.1, -283.8, -656.1, -286.1, -652.1, -284.7, -651.4, -287.6, -646.1, -293.8, -649.5]],
    [898, [-224.1, -667.2, -229.8, -668.6, -229, -671.8, -232, -672.6, -231, -676.8, -228.6, -676.2, -226.6, -684.1, -216.7, -681.6, -219.8, -669.2, -219.2, -661.6, -221.2, -663.5, -224.8, -664.4]],
    [947, [-271.7, -790.3, -269, -788.2, -271.5, -785, -276, -788.4, -278, -785.8, -286.4, -792.3, -285, -794.1, -286.7, -795.4, -284.1, -798.7, -282.4, -797.4, -281.7, -798.4, -280.1, -797.1, -278.3, -799.6, -269.6, -792.9]],
    [973, [-214.6, 29.3, -212.9, 26.8, -210.2, 28.5, -207.5, 24.4, -202.2, 27.8, -206.6, 34.5]],
    [975, [-266.6, 45.4, -262.2, 45.2, -261.9, 51.8, -270.8, 52.3, -271, 47.9, -273.6, 48, -274, 41.3, -266.9, 41]],
    [993, [20.8, 83, 24.3, 81.7, 25.7, 85, 14.5, 89.3, 10.8, 79.4, 18.2, 76.7]],
    [1005, [140.1, 83.5, 143.2, 90.9, 135.3, 94.2, 132, 86.4, 128.3, 88, 124.5, 79.2, 140.1, 72.6, 144, 81.8]],
    [1008, [164.7, 73.7, 158, 81.1, 148.2, 72.2, 152.3, 67.7, 147.4, 63.3, 149.9, 60.5]],
    [1036, [-19.3, -56.2, -28.2, -55.4, -29, -63.5, -16.5, -64.6, -16.9, -69.8, 7.4, -71.9, 8.4, -60.4, 2.3, -59.9, 2.5, -57.6, -7, -56.8, -5.9, -44, -18.1, -42.9]],
    [1037, [-228.1, -127.1, -216.9, -123.4, -216.8, -117.2, -220, -117.2, -217.5, -100.6, -227.4, -101.6, -229.4, -122.5, -228, -122.5]],
    [1050, [-265.1, -34.5, -260.9, -34.5, -260.8, -29.4, -257.2, -29.4, -257.1, -23.7, -266, -23.5, -266, -25.6, -268.7, -25.6, -268.8, -36.6, -265.1, -36.6]],
    [1055, [-449.7, -68.9, -446.7, -67.2, -450.1, -61.3, -452.2, -62.5, -454.2, -59, -458.5, -57.2, -462.4, -59.5, -463.1, -63.3, -464.9, -65.7, -459.6, -74.8, -456.1, -72.8, -454.6, -75.5, -448.1, -71.7]],
    [1062, [-218.9, -190.4, -216.6, -177.1, -228, -175.1, -227.5, -172.3, -232.6, -171.5, -235.4, -187.2, -230.4, -188, -231.7, -195.5, -217.5, -198, -216.2, -190.9]],
    [1064, [-264.4, -185.2, -266, -184.7, -266.2, -192.9, -263.3, -193.4, -255.7, -198.2, -253.8, -185, -263.8, -183.1]],
    [1065, [-185.7, -197.2, -183.2, -185.2, -193.4, -183.1, -194.6, -188.7, -208.2, -186, -210.6, -198.2, -198.2, -200.7, -199.4, -206.8, -191, -208.5, -188.6, -196.6]],
    [1066, [-209.3, -205.1, -208.5, -199.4, -210.6, -198.2, -210.1, -189, -213.9, -188.5, -216, -204.2]],
    [1067, [-200.2, -217.5, -200.3, -221.8, -196.6, -221.9, -196.5, -219.5, -178.9, -220.1, -178.6, -213.4, -202, -212.7, -202.1, -217.4]],
    [1071, [-211.4, -317, -210.4, -319.9, -207.2, -320.2, -205, -318, -206.1, -314.8, -209.2, -314.2]],
    [1082, [-105.5, -305.4, -132.1, -306.1, -131.4, -329, -104.8, -328.2]],
    [1090, [-37.5, -342.3, -37, -343.9, -33.2, -342.8, -34.2, -339.2, -36.2, -339.8, -38.3, -332.4, -47.9, -335.1, -45.2, -344.5]],
    [1110, [81, -150.5, 86.1, -149.4, 86.5, -151.4, 89.9, -150.7, 89.4, -148.4, 91.4, -148, 89.9, -140.3, 82.8, -141.8, 83.4, -144.9, 80, -145.5]]
  ];
  const OUT = new Map(OUTLINE.map(([i, r]) => [i, r]));
  let shaped = [], plain = [];   // (this build's: the houses drawn on their outline, {b, r}, and those on their rectangle, {b, f, far}: f 1 or -1, the long side towards the road; far: over 64 m from it)
  const pre0 = L.pre;
  L.pre = function (k) {
    if (pre0) pre0.call(this, k);   // (the side streets first: a way still ends at the house)
    const { P, exclPush, blds } = k, def = T.def; shaped = []; plain = [];
    const at = new Map(); (def.bld || []).forEach((b, i) => { if (OUT.has(i)) at.set(b[0] + ',' + b[1], i); });
    for (let j = blds.length - 1; j >= 0; j--) {
      const b = blds[j], i = at.get(b.x + ',' + b.z); if (i === undefined || b.kind === 1) continue;
      const r = OUT.get(i), n = r.length / 2; let ok = true;
      for (let q = 0; q < n && ok; q++) { const x = r[2 * q], z = r[2 * q + 1], e = vrNear(x, z);
        if ((e.i >= 0 && e.dd < 1.2) || (P.sea !== null && caGround(x, z) < P.sea + 0.4)) ok = false; }   // (a corner the game's wider road or the sea would take: the rectangle stays)
      if (!ok) continue;
      blds.splice(j, 1); shaped.push({ b, r });
      // its room: the plants, the rocks and the crowd keep off the whole outline, also past the 34 m the shared pass's circle covers
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let q = 0; q < n; q++) { x0 = Math.min(x0, r[2 * q]); x1 = Math.max(x1, r[2 * q]); z0 = Math.min(z0, r[2 * q + 1]); z1 = Math.max(z1, r[2 * q + 1]); }
      for (let x = x0; x <= x1 + 0.01; x += 4) for (let z = z0; z <= z1 + 0.01; z += 4) if (inPoly(r, x, z)) exclPush(x, z, 4.5);
      for (let q = 0; q < n; q++) { const ax = r[2 * q], az = r[2 * q + 1], bx = r[(2 * q + 2) % (2 * n)], bz = r[(2 * q + 3) % (2 * n)], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 4));
        for (let t = 0; t < m; t++) exclPush(lerp(ax, bx, t / m), lerp(az, bz, t / m), 2.5); }
    }
    for (let j = blds.length - 1; j >= 0; j--) {   // the others but the stalls, on their rectangle (the shared pass has kept their room already)
      const b = blds[j], e = vrNear(b.x, b.z), far = e.i < 0; if (b.kind === 1) continue;
      blds.splice(j, 1); plain.push({ b, far, f: far || (T.pz[e.i] - b.z) * Math.cos(b.ang) - (T.px[e.i] - b.x) * Math.sin(b.ang) > 0 ? 1 : -1 });
    }
  };
  function inPoly(r, x, z) { let c = false; for (let a = 0, n = r.length / 2, b = n - 1; a < n; b = a++) { const xa = r[2 * a], za = r[2 * a + 1], xb = r[2 * b], zb = r[2 * b + 1];
    if ((za > z) !== (zb > z) && x < (xb - xa) * (z - za) / (zb - za) + xa) c = !c; } return c; }
  /* ---- the houses ----
     Painted walls in one colour down to the ground (no base under a house: the decision of 24. 11.), a framed window to about 3 m of wall on every
     storey, a door, and a low roof of corrugated sheets with eaves; most of those by the road have a veranda along it (over it a balcony), inside the
     mapped outline. Sheets and verandas as on the islands' older timber houses; the roof's pitch, the depths and the colours are assumed. */
  const WALL = [[0.88, 0.85, 0.77], [0.9, 0.9, 0.87], [0.85, 0.75, 0.58], [0.8, 0.64, 0.52], [0.7, 0.7, 0.68]], FRAME = [0.93, 0.93, 0.9], GLASS = [0.14, 0.18, 0.22], DOOR = [0.42, 0.33, 0.25], RUST = [0.46, 0.27, 0.16], FL = 3.1;
  const storeys = (b) => b.h > 0 ? Math.max(1, Math.min(6, Math.round(b.h / FL))) : b.kind === 2 ? 2 : 1;
  // the roofs' colours, by the house's number in def.bld: w white or cream, z bare zinc, d weathered, r red, b blue, g green (12. = twelve not measured), from the same Sentinel-2 pictures
  // as BARE: each house's cells less the ground round it, for the houses at most 130 m from the road and big enough for a 10 m picture. Seven in ten are pale. The
  // others take the measured shares by chance
  const ROOF = ('7.b.g159.dgdbddzz.r10.r.dr4.wwww40.zzrwzzw.rdzrzr.zwzzdzrwwzzd.w.zdd.ddzzzzdwwzdz18.w.zzwgdz.z56.gwdz.zdd.rdzz.z.dggr102.g..z.b.bgzzwwddrrrzdzzg...d..' +
    'zdgbbwzzzdgwg10.gzg.wzzgdzzzb.z.dz.rrwwwzgzr.wzzzrwgzzgzwdggzzzzzzrwddb.rz10.dg...z131.wdzz7.zzzw.zwzz.ddz.z..zgz.wzbzz.dgzrzzw.zzdddz..d.zggzzwzz.bzd' +
    'd14.zzzzw.gbzr.zggzzzrzgzdzwz.zzzzbzrzz.wz...zw..zzz..wzrrg...dgz7.zz.ddwzd7.g4.wzzg.zzzzrzzrdzzzzz4.w.z46.dw.z.wwwwzg.zzgwzzw.zzgz.b.z.zw...dw4.z.dz.' +
    'bz8.w12.w...wzw..z.zzr.zgzzzzr.rrrzzzzzzzz.d5.zr.zwzw..wz').replace(/(\d+)\./g, (_, n) => '.'.repeat(+n));
  let roofNo = new Map();   // (this build's)
  const ROOFS = { w: [0.8, 0.79, 0.74], z: [0.63, 0.64, 0.63], d: [0.52, 0.49, 0.44], r: [0.56, 0.26, 0.2], b: [0.31, 0.41, 0.52], g: [0.33, 0.43, 0.33] }, SHARES = 'wwwzzzzzzzzzdddrrggb';
  const roofOf = (b) => { const c = ROOF[roofNo.get(b.x + ',' + b.z)]; return ROOFS[c && c !== '.' ? c : SHARES[Math.floor(rpHash(Math.round(b.x * 10), Math.round(b.z * 10)) * SHARES.length)]]; };
  const sheets = (n, R, b) => { R(); const rf = vary(roofOf(b), R, 0.08), old = R() < 0.3; return Array.from({ length: n }, () => sh(old ? mix(rf, RUST, 0.6 * R() * R()) : rf, 0.92 + 0.14 * R())); };   // (a roof's sheets: more or less rusty ones on an old roof)
  // a quad with its own colour at the bottom and at the top, seen from the side (ox, oz): a, b its foot, c above b, d above a
  function quadG(g, a, b, c, d, ox, oz, c0, c1) {
    const out = (c[1] - b[1]) * ((b[0] - a[0]) * oz - (b[2] - a[2]) * ox) > 0;
    if (out) { g.tri(a, b, c, c0, c0, c1); g.tri(a, c, d, c0, c1, c1); } else { g.tri(a, c, b, c0, c1, c0); g.tri(a, d, c, c0, c1, c1); }
  }
  // a wall from a to b: its foot splashed with earth, a clean middle, the top darker under the eaves
  const SOIL = [0.36, 0.31, 0.24];
  // boards (0 or the height of one, m): a timber house's weatherboards, each pale at its lower edge and shaded at the top by the next one
  function wall(g, ax, az, bx, bz, ox, oz, y0, yA, yB, wl, boards) {
    const ga = Math.min(caGround(ax, az), yA - 1.6), gb = Math.min(caGround(bx, bz), yB - 1.6), dirt = mix(wl, SOIL, 0.5), low = mix(wl, SOIL, 0.62);
    const row = [[y0, y0, low], [Math.max(y0 + 0.02, ga + 0.05), Math.max(y0 + 0.02, gb + 0.05), dirt], [ga + 0.7, gb + 0.7, wl], [yA - 0.75, yB - 0.75, wl], [yA, yB, sh(wl, 0.62)]];
    for (let q = 1; q < row.length; q++) { const l = row[q - 1], h = row[q];
      if (boards && q === 3) {
        const n = Math.max(1, Math.round((h[0] - l[0] + h[1] - l[1]) / 2 / boards)), a = sh(wl, 1.05), b = sh(wl, 0.8);
        for (let j = 0; j < n; j++) { const t = j / n, u = (j + 1) / n, y = (k, f) => lerp(l[k], h[k], f); quadG(g, [ax, y(0, t), az], [bx, y(1, t), bz], [bx, y(1, u), bz], [ax, y(0, u), az], ox, oz, a, b); }
        continue;
      } if (h[0] - l[0] < 0.005 && h[1] - l[1] < 0.005) continue; quadG(g, [ax, l[0], az], [bx, l[1], bz], [bx, h[1], bz], [ax, h[0], az], ox, oz, l[2], h[2]); }
  }
  function facade(g, ax, az, bx, bz, ox, oz, F0, nF, door, far, stain, wl) {   // the windows (none with its sill in the ground) and a door of the wall from a to b; (ox, oz): out of it
    const len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.floor(len / 3.1)), dx = (bx - ax) / len, dz = (bz - az) / len; if (len < 2.2) return;
    const hole = (t, y, w, h, col) => {
      const x = ax + dx * t, z = az + dz * t, q = (a, yy, d) => [x + dx * a + ox * d, yy, z + dz * a + oz * d], ins = q(0, y, -1);
      if (col === GLASS && y < caGround(x + ox * 0.4, z + oz * 0.4) + 0.25) return;
      if (col === GLASS && !far) {   // the glass: dark under the lintel, below it the sky's pale light; in one window of three a curtain
        const e = rpHash(Math.round(x * 9), Math.round(z * 9 + y * 5)), lo = e < 0.33 ? [0.62, 0.6, 0.54] : [0.3 + 0.1 * e, 0.38 + 0.1 * e, 0.43 + 0.1 * e], up = e < 0.33 ? [0.3, 0.29, 0.27] : [0.07, 0.09, 0.11], W2 = w / 2;
        g.quadO(q(-W2 - 0.1, y - 0.1, 0.03), q(W2 + 0.1, y - 0.1, 0.03), q(W2 + 0.1, y + h + 0.1, 0.03), q(-W2 - 0.1, y + h + 0.1, 0.03), FRAME, ins);
        quadG(g, q(-W2, y, 0.06), q(W2, y, 0.06), q(W2, y + h, 0.06), q(-W2, y + h, 0.06), ox, oz, lo, up);
        if (stain && e > 0.3) for (const u of e < 0.7 ? [-W2 - 0.02] : [-W2 - 0.02, W2 + 0.02]) {   // (rain streaks down the plaster from the sill's ends)
          const l = 0.45 + 0.7 * e, A = q(u - 0.05, y - 0.1 - l, 0.02), B = q(u + 0.05, y - 0.1 - l, 0.02), C = q(u + 0.13, y - 0.1, 0.02), D = q(u - 0.13, y - 0.1, 0.02); quadG(g, A, B, C, D, ox, oz, stain, sh(stain, 0.86)); }
        return;
      }
      for (const [m, d, cl] of far ? [[0, 0.05, col]] : [[0.1, 0.03, FRAME], [0, 0.06, col]]) g.quadO(q(-w / 2 - m, y - m, d), q(w / 2 + m, y - m, d), q(w / 2 + m, y + h + m, d), q(-w / 2 - m, y + h + m, d), cl, ins);
    };
    if (!far && wl && nF > 1 && len > 7) for (let fl = -2; fl < nF; fl++) { if (F0 + fl * FL - 0.8 < Math.max(caGround(ax, az), caGround(bx, bz), caGround((ax + bx) / 2, (az + bz) / 2)) + 1.6) continue;   // (a bigger house's floors: a narrow concrete ledge over the windows, its shade under it; an assumption, as the windows are)
      const y = F0 + fl * FL - 0.32, q = (t, yy, d) => [ax + dx * t + ox * d, yy, az + dz * t + oz * d], c = [0.66, 0.65, 0.6], m = q(len / 2, y - 3, -1), u = q(len / 2, y + 3, -1);
      g.quadO(q(0, y, 0.34), q(len, y, 0.34), q(len, y + 0.13, 0.34), q(0, y + 0.13, 0.34), c, q(len / 2, y, -1)); g.quadO(q(0, y + 0.13, 0), q(len, y + 0.13, 0), q(len, y + 0.13, 0.34), q(0, y + 0.13, 0.34), sh(c, 0.9), m);
      quadG(g, q(0, y - 0.42, 0.012), q(len, y - 0.42, 0.012), q(len, y, 0.012), q(0, y, 0.012), ox, oz, sh(wl, 0.96), sh(wl, 0.6));
    }
    for (let fl = -3; fl < nF; fl++) for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n * len;
      if (door && !fl && j === n >> 1) hole(t, F0 + 0.02, 0.95, 2.05, DOOR); else hole(t, F0 + fl * FL + 0.95, Math.min(1.25, len * 0.4), 1.15, GLASS);
    }
  }
  // what the houses within 40 m of the road have from close by: two in five of one storey weatherboards 0.26 m high, the others plaster with rain streaks
  // under the windows; the roofs' sheets in ribs, dirtier at the eaves. OpenStreetMap maps no wall or roof material here: an assumption
  const near = (b) => { const e = vrNear(b.x, b.z); return e.i >= 0 && e.dd < 40; }, DUST = [0.3, 0.27, 0.22];
  const skin = (b, nF, wl) => { if (!near(b)) return [0, null]; return nF < 2 && rpHash(Math.round(b.x * 3), Math.round(b.z * 3)) < 0.4 ? [0.26, null] : [0, mix(wl, [0.33, 0.33, 0.3], 0.18)]; };
  function house(g, b, f, far, R) {   // a house on its rectangle, under a gable roof along it
    const c = Math.cos(b.ang), s = Math.sin(b.ang), p = (u, y, v) => [b.x + c * u - s * v, y, b.z + s * u + c * v], G = (u, v) => { const q = p(u, 0, v); return caGround(q[0], q[2]); };
    const nF = storeys(b), hl = b.L / 2, hw = b.W / 2, vd = far || R() < 0.25 ? 0 : b.W > 6.5 ? 1.9 : b.W > 5 ? 1.3 : 0, vA = f > 0 ? -hw : vd - hw, vB = f > 0 ? hw - vd : hw, nd = Math.max(1, Math.floor(b.L / 3.1)), ud = ((nd >> 1) + 0.5) / nd * b.L - hl;
    let lo = 1e9, hi = -1e9; for (const [u, v] of [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw], [0, 0]]) { const y = G(u, v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const F0 = Math.max(lo, hi - 1.55) + 0.3, yT = F0 + nF * FL, wl = vary(WALL[(R() * 5) | 0], R, 0.06), deck = vary([0.5, 0.4, 0.3], R, 0.1), open = !far && (vd > 0 || F0 - G(ud, f * (hw + 0.9)) < 1.6);   // (open: a door on this side, with a veranda or steps down to the ground)
    const [boards, stain] = far ? [0, null] : skin(b, nF, wl), ribs = !far && near(b) ? 2 : 0;
    const bar = (u, y, v, lu, h, lv, col, nb) => { const q = p(u, y, v); box(g, q[0], y, q[2], lu, h, lv, b.ang, col, null, nb); };
    if (far) bar(0, lo - 0.4, (vA + vB) / 2, b.L, yT - lo + 0.4, vB - vA, wl, true);
    for (const o of [-1, 1]) {
      const v = o < 0 ? vA : vB, A = p(-hl, 0, v), B = p(hl, 0, v), C = p(o * hl, 0, vA), D = p(o * hl, 0, vB);
      if (!far) { wall(g, A[0], A[2], B[0], B[2], -s * o, c * o, lo - 0.4, yT, yT, wl, boards); wall(g, C[0], C[2], D[0], D[2], c * o, s * o, lo - 0.4, yT, yT, wl, boards); }
      facade(g, A[0], A[2], B[0], B[2], -s * o, c * o, F0, nF, o === f && open, far, stain, wl); facade(g, C[0], C[2], D[0], D[2], c * o, s * o, F0, nF, false, far, stain, wl);
    }
    if (vd) {   // the veranda: its decks, its posts down to the ground, its rails
      const vo = f * (hw - 0.1), n = Math.max(2, Math.ceil(b.L / 3) + 1);
      for (let j = 0; j < n; j++) { const u = -hl + 0.1 + j * (b.L - 0.2) / (n - 1), y = Math.min(G(u, vo), F0) - 0.2; bar(u, y, vo, 0.13, yT - y, 0.13, FRAME, true); }
      for (let fl = 0; fl < nF; fl++) { const y = F0 + fl * FL; bar(0, y - 0.16, f * (hw - vd / 2), b.L, 0.16, vd, deck); if (fl || F0 - G(0, vo) > 0.6) for (const h of [0.5, 0.92]) bar(0, y + h, vo, b.L, 0.06, 0.06, FRAME, true); }
    } else if (open) for (let j = 0; j < 8; j++) { const v = f * (hw + 0.2 + 0.3 * j), y = F0 - 0.19 * j, gy = G(ud, v); if (y <= gy + 0.02) break; bar(ud, gy - 0.2, v, 1.3, y - gy + 0.2, 0.32, [0.66, 0.65, 0.62], true); }
    const ov = far ? 0.4 : 0.55, rise = Math.min(b.W, 14) * 0.24, yR = yT + 0.12 + rise, V = hw + ov, E = hl + ov, yE = yR - rise / hw * V, n = Math.max(2, Math.round(2 * E / (far ? 2.6 : 0.95))), cl = sheets(2 * n, R, b), in0 = p(0, yT - 3, 0), up = p(0, yR + 6, 0);
    for (const o of [-1, 1]) {
      for (let j = 0; j < n; j++) { const u0 = -E + 2 * E * j / n, u1 = u0 + 2 * E / n, cs = cl[j + (o > 0 ? n : 0)];
        for (let i = 0; i < ribs; i++) { const a = lerp(u0, u1, i / ribs), e = lerp(u0, u1, (i + 1) / ribs), w = mix(cs, DUST, 0.3); g.quadO(p(a, yE, o * V), p(e, yE, o * V), p(e, yR, 0), p(a, yR, 0), null, in0, null, [sh(w, 1.06), sh(w, 0.84), sh(cs, 0.88), sh(cs, 1.08)]); }
        if (!ribs) g.quadO(p(u0, yE, o * V), p(u1, yE, o * V), p(u1, yR, 0), p(u0, yR, 0), cs, in0); }
      g.triO(p(o * hl, yT, -hw), p(o * hl, yT, hw), p(o * hl, yR - 0.1, 0), wl, p(0, yT, 0)); if (far) continue;
      g.quadO(p(-E, yE - 0.1, o * V), p(E, yE - 0.1, o * V), p(E, yR - 0.1, 0), p(-E, yR - 0.1, 0), sh(wl, 0.5), up);   // (the underside: also the roof's shade)
      g.quadO(p(-E, yE - 0.1, o * V), p(E, yE - 0.1, o * V), p(E, yE, o * V), p(-E, yE, o * V), FRAME, p(0, yE, 0));
      for (const e of [-1, 1]) g.quadO(p(e * E, yE - 0.1, o * V), p(e * E, yR - 0.1, 0), p(e * E, yR, 0), p(e * E, yE, o * V), FRAME, p(0, yE, 0));
    }
    if (!far) bar(0, yR - 0.04, 0, 2 * E, 0.08, 0.36, sh(cl[0], 1.1), true);
  }
  const cut = (r, a, b, c) => { const o = []; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length], d = a * p[0] + b * p[1] - c, e = a * q[0] + b * q[1] - c;   // (a convex outline cut to a u + b v <= c)
    if (d <= 0) o.push(p); if (d * e < 0) o.push([p[0] + (q[0] - p[0]) * d / (d - e), p[1] + (q[1] - p[1]) * d / (d - e)]); } return o; };
  function shapedHouse(g, b, r, R) {   // a house on its outline: the walls up to a low roof, its ridge along the middle of the house
    const n = r.length / 2, c = Math.cos(b.ang), s = Math.sin(b.ang), W = Array.from({ length: n }, (_, q) => { const x = r[2 * q] - b.x, z = r[2 * q + 1] - b.z; return [c * x + s * z, c * z - s * x]; });   // (u along the house, v across it)
    const p = (q, y) => [b.x + c * q[0] - s * q[1], y, b.z + s * q[0] + c * q[1]];
    let lo = caGround(b.x, b.z), hi = lo, v0 = 1e9, v1 = -1e9, u0 = 1e9, u1 = -1e9;
    for (const q of W) { const e = p(q, 0), y = caGround(e[0], e[2]); lo = Math.min(lo, y); hi = Math.max(hi, y); v0 = Math.min(v0, q[1]); v1 = Math.max(v1, q[1]); u0 = Math.min(u0, q[0]); u1 = Math.max(u1, q[0]); }
    const nF = storeys(b), F0 = Math.max(lo, hi - 1.55) + 0.3, yT = F0 + nF * FL, vm = (v0 + v1) / 2, wl = vary(WALL[(R() * 5) | 0], R, 0.06), Y = (q) => yT + 0.12 + 0.2 * ((v1 - v0) / 2 - Math.abs(q[1] - vm)), Q = p([(u0 + u1) / 2, vm], 0);
    const split = (A) => { const o = []; A.forEach((a, i) => { const e = A[(i + 1) % A.length], d = a[1] - vm, h = e[1] - vm; o.push(a); if (d * h < 0) o.push([a[0] + (e[0] - a[0]) * d / (d - h), vm]); }); return o; };   // (a corner more where an edge runs under the ridge)
    const e = vrNear(b.x, b.z), to = e.i < 0 ? [0, 0] : [T.px[e.i] - b.x, T.pz[e.i] - b.z]; const [boards, stain] = skin(b, nF, wl), rib = near(b) ? 2 : 1; let door = 0, best = -1e9;
    W.forEach((a, i) => { const A = p(a, 0), B = p(W[(i + 1) % n], 0), w = (B[2] - A[2]) * to[0] - (B[0] - A[0]) * to[1]; if (w > best) { best = w; door = i; } });   // (the door: in the widest wall towards the road)
    W.forEach((a, i) => { const A = p(a, 0), B = p(W[(i + 1) % n], 0), l = Math.hypot(B[0] - A[0], B[2] - A[2]); if (l > 0.05) facade(g, A[0], A[2], B[0], B[2], (B[2] - A[2]) / l, (A[0] - B[0]) / l, F0, nF, i === door, false, stain, wl); });
    split(W).forEach((a, i, A) => { const h = A[(i + 1) % A.length], m = [(a[0] + h[0]) / 2 - (h[1] - a[1]) * 0.1, (a[1] + h[1]) / 2 + (h[0] - a[0]) * 0.1]; if (Math.hypot(h[0] - a[0], h[1] - a[1]) > 0.05) { const A0 = p(a, 0), H0 = p(h, 0), M = p(m, 0), ox = (A0[0] + H0[0]) / 2 - M[0], oz = (A0[2] + H0[2]) / 2 - M[2]; wall(g, A0[0], A0[2], H0[0], H0[2], ox, oz, lo - 0.4, Y(a) - 0.05, Y(h) - 0.05, wl, boards); } });
    const K = W.map((x, i) => {   // the roof's outline: each corner pushed out 0.5 m along its bisector (at most 0.9 m at a sharp one)
      const a = W[(i + n - 1) % n], h = W[(i + 1) % n], l1 = Math.hypot(x[0] - a[0], x[1] - a[1]) || 1, l2 = Math.hypot(h[0] - x[0], h[1] - x[1]) || 1, n1 = [(x[1] - a[1]) / l1, (a[0] - x[0]) / l1], n2 = [(h[1] - x[1]) / l2, (x[0] - h[0]) / l2];
      const mx = n1[0] + n2[0], mz = n1[1] + n2[1], ml = Math.hypot(mx, mz) || 1, d = Math.min(0.9, 0.5 / Math.max(0.2, (mx * n1[0] + mz * n1[1]) / ml)); return [x[0] + mx / ml * d, x[1] + mz / ml * d];
    });
    const st = 1.05, k0 = Math.floor((u0 - 1) / st), nK = Math.ceil((u1 + 1) / st) - k0, cl = sheets(2 * nK, R, b), below = [Q[0], yT - 6, Q[2]], above = [Q[0], yT + 40, Q[2]], fan = (o, y, col, ins) => { for (let i = 2; i < o.length; i++) g.triO(p(o[0], Y(o[0]) + y), p(o[i - 1], Y(o[i - 1]) + y), p(o[i], Y(o[i]) + y), col, ins); };
    for (const t of THREE.ShapeUtils.triangulateShape(K.map(q => new THREE.Vector2(q[0], q[1])), [])) for (const o of [-1, 1]) {
      const h = cut(t.map(i => K[i]), 0, o, o * vm); if (h.length < 3) continue; fan(h, -0.12, sh(wl, 0.5), above);
      for (let k = 0; k < nK; k++) for (let i = 0; i < rib; i++) fan(cut(cut(h, -1, 0, -(k0 + k + i / rib) * st), 1, 0, (k0 + k + (i + 1) / rib) * st), 0, rib > 1 ? sh(cl[k + (o > 0 ? nK : 0)], i ? 0.9 : 1.05) : cl[k + (o > 0 ? nK : 0)], below);
    }
    split(K).forEach((a, i, A) => { const h = A[(i + 1) % A.length], m = [(a[0] + h[0]) / 2 - (h[1] - a[1]) * 0.1, (a[1] + h[1]) / 2 + (h[0] - a[0]) * 0.1]; if (Math.hypot(h[0] - a[0], h[1] - a[1]) > 0.05) g.quadO(p(a, Y(a) - 0.12), p(h, Y(h) - 0.12), p(h, Y(h)), p(a, Y(a)), FRAME, p(m, yT)); });
  }

  const ex0 = L.extra;
  L.extra = function (k) {
    if (ex0) ex0.call(this, Object.assign({}, k, { onSide: () => [1e7, 1e7, -1] }));   // (js/world-realizem8.js strews its faceted bushes and pointed clumps by `onSide`: this track has its own, below)
    const { scen, excluded, onSide, P } = k, def = T.def, leaves = leafMaterial(k.out); roofNo = new Map((def.bld || []).map((b, i) => [b[0] + ',' + b[1], i])); cells = leaves ? new Map() : null;
    { const RB = rng(L.seed + 29); shaped.forEach(({ b, r }) => shapedHouse(scen.get(b.x, b.z), b, r, RB)); plain.forEach(({ b, f, far }) => house(scen.get(b.x, b.z), b, f, far, RB)); if (k.out) k.out.shaped = shaped.length; }   // (the houses: in the chunk the shared pass draws a house in)
    // the asphalt (its side roads' strips, clones of its material, too): sun-bleached, a warm pale grey, never bluish: 0.9 : 1 : 0.77 and 1.6 to 2 times as bright as the forest in the same Sentinel-2 pictures
    // the ground is drawn after the other opaque things (houses, trunks, crowns, road), so that its dear pixels behind them are never shaded: the same
    // picture, a frame about a tenth shorter on every level of detail
    k.root.traverse((o) => { const m = o.isMesh && o.material; if (m && m.customProgramCacheKey && /pkGround2/.test(m.customProgramCacheKey())) o.renderOrder = 5; });
    { const am = k.out && k.out.asphaltMat, seen = new Set(); if (am && am.color) { const tint = (m) => { if (m && m.color && !seen.has(m)) { seen.add(m); m.color.setRGB(1.13, 1.06, 0.93); } }; tint(am); k.root.traverse((o) => { if (!o.isMesh || !o.userData.stranska) return; tint(o.material);
      const c = o.geometry.attributes.color, q = c && c.array; if (q) for (let j = 0; j < q.length; j += 3) { const g = Math.max(0, Math.min(1, (q[j] - 0.95) / 0.35)); if (g > 0) { q[j] *= 1 - 0.2 * g; q[j + 1] *= 1 - 0.14 * g; q[j + 2] *= 1 - 0.03 * g; } } }); } }   // (the gravel drives keep their own pale grey-brown)
    // only the scenery chunks the shared world already fills: a new chunk would be a new draw call (and one more in the shadow pass)
    const chunk = (x, z) => { const g = scen.map.get(Math.floor(x / scen.size) + ',' + Math.floor(z / scen.size)); return g && (!g.empty || g.skala) ? g : null; };   // (g.skala: a chunk that only a left-out boulder would have filled)
    let seed = 6791; const r_ = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // the houses (OpenStreetMap, def.bld) in a 40 m grid, to tell a garden from the bush
    const hg = new Map(); for (const b of def.bld || []) { const key = Math.floor(b[0] / 40) + ',' + Math.floor(b[1] / 40); (hg.get(key) || hg.set(key, []).get(key)).push(b); }
    const nearHouse = (x, z, d) => { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const b of hg.get((Math.floor(x / 40) + a) + ',' + (Math.floor(z / 40) + c)) || [])
      if (Math.hypot(b[0] - x, b[1] - z) < d + Math.max(b[2], b[3]) * 0.5) return true; return false; };
    const s0 = T.startS, sF = T.finishS, st = { palm: 0, fern: 0, banana: 0, bread: 0, tulip: 0, hibiscus: 0, reeds: 0, mangrove: 0 };
    const clearOf = (x, z, r) => { const n = vrNear(x, z); return n.i >= 0 && Math.abs(n.lat) > (T.bl[n.i] + T.br[n.i]) * 0.5 + r; };
    const dry = (x, z, r) => !(P.sea !== null && caGround(x, z) < P.sea + 0.5) && vrWater(x, z).e <= -r;
    for (let s = s0 - 40; s < sF + 150; s += 3.1) {
      if (Math.abs(s - s0) < 22 || Math.abs(s - sF) < 30) continue;   // (the start's and the finish's gantries, the marshals, the crowd)
      for (const side of [-1, 1]) {
        const q = rpHash(Math.round(s * 10), side + 31);
        const o = 1.4 + q * q * 18, [x, z] = onSide(s, side, o);
        if (excluded(x, z) || !clearOf(x, z, 1.8) || caSlope(x, z) > 1.1 || !dry(x, z, 1.5)) continue;
        const g = chunk(x, z); if (!g) continue;
        const y = caGround(x, z), c = vrLC(x, z), vil = c === 3 || nearHouse(x, z, 30), q2 = rpHash(Math.round(s * 7), side + 43);
        if (!vil && (c === 1 || c === 2)) {   // the forest's edge and the bush
          if (q2 < 0.3) { treeFern(g, x, y, z, 2.2 + 2.6 * q, 2.2 + q, q2 * 9); st.fern++; }
          else if (q2 < 0.48) { banana(g, x, y, z, 2.3 + q, q2 * 5, 1); st.banana++; }
          else if (q2 < 0.58 && o > 5) { tulip(g, x, y, z, q, r_); st.tulip++; }
        } else if (vil) {   // the gardens by the houses
          if (q2 < 0.22 && o > 3) { palm(g, x, y, z, 8 + 6 * q, q2 * 29, 1.2 + 2 * q, q, r_); st.palm++; }
          else if (q2 < 0.48) { banana(g, x, y, z, 2.1 + q * 0.8, q2 * 5, 0); st.banana++; }
          else if (q2 < 0.58 && o > 6) { breadfruit(g, x, y, z, q, r_); st.bread++; }
          else if (q2 < 0.7) { hibiscus(g, x, y, z, q, r_); st.hibiscus++; }
        } else if (q2 < 0.36) {   // the open ground: coconut palms in ones and twos, a little bush
          if (q2 < 0.2 && o > 3) { palm(g, x, y, z, 9 + 7 * q, q2 * 31, 1 + 2.4 * q, q, r_); st.palm++; }
          else if (q2 < 0.27) { banana(g, x, y, z, 2 + q, q2 * 5, 1); st.banana++; }
          else { hibiscus(g, x, y, z, q, r_); st.hibiscus++; }
        }
      }
    }
    const swamp = [];   // the mangroves and trees by the shore: x, height of the water, z, height, width to height, 0 to 1
    // (without the leaf picture) the reeds round the ponds: along each pond's shore, 1.6 m apart, from its edge to 1 m into the water
    if (!leaves) for (const lk of def.lakes || []) {
      for (let j = 1; j + 3 < lk.length; j += 2) {
        const ax = lk[j], az = lk[j + 1], bx = lk[j + 2], bz = lk[j + 3], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.6));
        for (let m = 0; m < n; m++) {
          const t = m / n, h = rpHash(Math.round(ax * 7 + m * 13), Math.round(az * 3));
          if (h < 0.3) continue;
          const x = lerp(ax, bx, t) + (h - 0.6) * 1.4, z = lerp(az, bz, t) + (rpHash(m, Math.round(ax)) - 0.5) * 1.4, g = chunk(x, z);
          if (!g || excluded(x, z) || !clearOf(x, z, 2)) continue;
          reeds(g, x, caGround(x, z), z, h); st.reeds++;
        }
      }
    }
    // the mangroves: clumps 7 m apart along each ring OSM maps, a second row 9 m inside it, and the inside filled on a 16 m grid; into the
    // nearest chunk the world fills (they stand ~220 m from the road: no chunk of their own)
    if (P.sea !== null) {
      const filled = [...scen.map.entries()].filter(([, g]) => !g.empty).map(([key, g]) => { const [a, b] = key.split(',').map(Number); return [(a + 0.5) * scen.size, (b + 0.5) * scen.size, g]; });
      const nearest = (x, z) => { let best = null, bd = 1e18; for (const f of filled) { const d = (f[0] - x) ** 2 + (f[1] - z) ** 2; if (d < bd) { bd = d; best = f[2]; } } return best; };
      const clump = (x, z, h, near) => {
        if (near && leaves) { swamp.push([x, Math.max(caGround(x, z), P.sea), z, TREES.shore + TREES.shoreSpread * h, 1.45, h]); st.mangrove++; return; }
        const g = nearest(x, z); if (g) { mangrove(g, x, Math.max(caGround(x, z), P.sea), z, 3.2 + 1.6 * h, h, r_); st.mangrove++; } };
      MANGROVES.forEach((R, w) => {
        let area = 0; for (let j = 0; j + 3 < R.length; j += 2) area += R[j] * R[j + 3] - R[j + 2] * R[j + 1];
        const sg = area < 0 ? 1 : -1;   // (which side of the ring is inside)
        for (let j = 0; j + 3 < R.length; j += 2) {
          const ax = R[j], az = R[j + 1], bx = R[j + 2], bz = R[j + 3], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 7));
          const ix = sg * (bz - az) / len, iz = -sg * (bx - ax) / len;
          for (let m = 0; m < n; m++) for (const row of [0, 9]) {
            const t = m / n, h = rpHash(w * 997 + j * 31 + m, row + 5);
            clump(lerp(ax, bx, t) + ix * row + (h - 0.5) * 3, lerp(az, bz, t) + iz * row, h);
          }
        }
        const inside = (x, z) => { let c = false; for (let j = 0; j + 3 < R.length; j += 2) { const ax = R[j], az = R[j + 1], bx = R[j + 2], bz = R[j + 3];
          if ((az > z) !== (bz > z) && x < ax + (z - az) * (bx - ax) / (bz - az)) c = !c; } return c; };
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let j = 0; j < R.length; j += 2) { x0 = Math.min(x0, R[j]); x1 = Math.max(x1, R[j]); z0 = Math.min(z0, R[j + 1]); z1 = Math.max(z1, R[j + 1]); }
        for (let x = x0 + 8; x < x1; x += 16) for (let z = z0 + 8; z < z1; z += 16) {
          const h = rpHash(Math.round(x) + w * 7, Math.round(z));
          const px = x + (h - 0.5) * 6, pz = z + (rpHash(Math.round(z), Math.round(x)) - 0.5) * 6;
          if (inside(px, pz)) clump(px, pz, h);
        }
      });
      // and the shore's by the road: a clump a cell, off its middle by up to 3 m
      for (let j = 0; j < SHORE.length; j += 3) for (let cx = SHORE[j + 1]; cx <= SHORE[j + 2]; cx += 10) {
        const h = rpHash(cx, SHORE[j]), x = cx + (h - 0.5) * 6, z = SHORE[j] + (rpHash(SHORE[j], cx) - 0.5) * 6;
        if (excluded(x, z) || !clearOf(x, z, 7) || nearHouse(x, z, 5)) continue;
        clump(x, z, h, true);
      }
    }
    // the three ponds by the shore are wooded in the land-cover map and the composite: crowns 7.5 m apart on them, as high as the canopy-height map has them (TREES, at the top)
    // (its means there, from the west: 1 m, 6.6 m and 11 m); the easternmost keeps its wet middle open (NDVI below 0.6)
    if (leaves) P.lakes.forEach((Lk) => { if (meadow(Lk)) return; const top = TREES.pond((Lk.x0 + Lk.x1) / 2);
      for (let x = Lk.x0 + 2; x < Lk.x1; x += 7.5) for (let z = Lk.z0 + 2; z < Lk.z1; z += 7.5) { const h = rpHash(Math.round(x), Math.round(z)), px = x + (h - 0.5) * 4.5, pz = z + (rpHash(Math.round(z), Math.round(x)) - 0.5) * 4.5;
        if (vrWater(px, pz).e < -1 || excluded(px, pz) || !clearOf(px, pz, 5) || nearHouse(px, pz, 4) || (top < 5 && h > 0.72) || (top > 9 && vrWater(px, pz).e > 8)) continue;
        swamp.push([px, Math.max(caGround(px, pz), Lk.h), pz, top * (1.15 + 0.4 * h), top > 9 ? 0.95 : 1.4, h]); st.mlaka = (st.mlaka || 0) + 1; } });
    if (leaves) {   // the trees: at the shared pass's spots (L.tree, at the end) and the gardens' own
      const ic = new API.IChunks(crownGeo(CROWN, few().crown), treeMat(leaves.tex, k.out && k.out.dyn.ouCut), 96);
      for (const [x, z, h, w, c, q] of wood) if (!excluded(x, z)) ic.add(x, caGround(x, z) - 0.15, z, q * 70, w, h, [c[0] * 1.2, c[1] * 1.08, c[2] * 1.36], true);   // (towards the measured forest, as the ground above)
      // the mangroves: the same crowns, wide and sunk by a third, so that the leaves begin at the water; darker (the composite: 0.8 of the forest)
      const ton = (x, z) => 0.95 + 0.13 * Math.sin(x * 0.11 + 1.5 * Math.sin(z * 0.07)) * Math.sin(z * 0.13 + x * 0.03);
      for (const [x, y, z, h, w, q] of swamp) ic.add(x, y - 0.31 * h, z, q * 70, w * h, h, [(0.84 + 0.3 * q) * ton(x, z), (0.76 + 0.24 * q) * ton(x, z), 0.88 * ton(x, z)], true);
      // a crown's shade comes from its plain balls, a touch wider and without the leaf cards, through the shared pass's coarser copies (shadowLo in
      // js/world.js: drawn into the shadow map alone; it leaves cut-out pictures alone, so the cut-out is off while the copies are made)
      const n0 = k.root.children.length, at = ic.mat.alphaTest; ic.mat.alphaTest = 0;
      st.drevesa = ic.addTo(k.root, true); ic.mat.alphaTest = at;
      const body = crownGeo(CROWN.map(([x, y, z, r]) => [x, y, z, r * 1.12]), 0);
      for (let j = n0; j < k.root.children.length; j++) { const m = k.root.children[j];
        if (!m.visible && m.castShadow) { m.name = 'svDrevoSenca'; m.geometry.setAttribute('position', body.attributes.position); m.geometry.setIndex(body.index); continue; }
        m.name = 'svDrevo'; m.receiveShadow = false; }
    }
    // the road's edge: not in the water, not on another stretch of the road
    if (leaves) { st.rob = st.robM = st.grm = st.taro = 0; const t0 = typeof performance !== 'undefined' ? performance.now() : 0, ways = smallWays(P); ways.gravel = gravel(k.root); ways.swamp = swamp; ways.sea = P.sea;
      roadEdge(k, leaves.tex, st, (x, z, d) => { if (vrWater(x, z).e > -0.3 || (P.sea !== null && caGround(x, z) < P.sea + 0.35)) return false; if (d === undefined) return true; const n = vrNear(x, z); return n.i < 0 || n.dd > 0.15; }, ways);
      st.prst = wornEdge(k, k.out, (x, z) => !excluded(x, z), P.lakes, ways);
      st.robMs = typeof performance !== 'undefined' ? Math.round(performance.now() - t0) : 0; }
    // the leaves' meshes: named, so that js/perf-gore.js leaves them alone
    if (cells) { let n = 0; for (const g of cells.values()) { const m = k.addM(g, leaves.mat, true); if (m) { m.name = 'svListje'; m.receiveShadow = false; m.customDepthMaterial = leaves.depth; n++; } } st.listje = n; cells = null; }
    st.morje = seaLook(k); if (k.out) k.out.savusavu = st;
    if (leaves) k.excluded = () => true;   // (the shared roadside groups that come after draw angular patches and clumps on the ground: here the own edge stands instead)
  };
  // The trees near the road are lower than the shared pass draws them (10 to 22 m; the numbers: TREES, at the top): in the open canopy-height map (Meta / WRI, 1 m, the mean of each 10 m
  // cell) nine in ten wooded cells are at most 4 m high within 15 m of the road, 7 m to 30 m and 8 m to 60 m, and only every sixth, then every third has 3 m or more.
  const wood = [], brush = [], tree0 = L.tree, pre1 = L.pre;
  L.pre = function (...a) { wood.length = brush.length = 0; return pre1 ? pre1.apply(this, a) : undefined; };
  L.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    if (tree0) { const t = tree0(x, z, c, sp, hgt, wid, col, r2, r3, r4, own); if (!t) return null; [sp, hgt, wid, col] = t; }
    if (sp > 2 || typeof document === 'undefined') return [sp, hgt, wid, col];
    const n = vrNear(x, z), dd = n.i < 0 ? 70 : n.dd, q = rpHash(Math.round(x * 16), Math.round(z * 16));
    if (sp) { if (dd < (c === 2 ? 71 : 45)) brush.push([x, z, 0.34 * wid, q, -1]); return null; }
    const lim = TREES.share(dd);
    if (q > lim) { if (dd < 45) brush.push([x, z, 0.9 + 0.9 * r4, (q - lim) / (1 - lim), -1]); return null; }   // (undergrowth where no tree stands)
    const f = Math.max(0, Math.min(1, dd / 60)); hgt = (TREES.low + TREES.spread * r4) * (1 + TREES.rise * f); wid = hgt * (0.78 + 0.3 * r2);
    wood.push([x, z, hgt, wid, col, q / lim]); return null;
  };
})();
