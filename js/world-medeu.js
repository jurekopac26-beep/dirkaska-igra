/* =========================================================================
   WORLD — Medeu, Kazakhstan (docs/proge/medeu.md): the valley of the Kishi Almaty above Almaty, built by the shared world of the mountain
   passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.medeu) and its own landmarks (L.pre, L.extra): the great
   open-air ice rink at the start (OpenStreetMap's model of it, part by part: the terraces and stairs up from the square, the deck round
   the ice, the stands, the corner buildings; the eight floodlight masts), the mudflow dam (its crest level out to its downstream edge, a concrete parapet along it
   round the balconies of the pavilions), the open pavilions on it and by the road below it,
   the spillways in the basin behind it, the gondola's cabins on their ropes, the concrete mushrooms of the bus stop, the two monuments and
   the memorial in the gorge. Shapes and heights from OpenStreetMap (ODbL 1.0); all generic: no names, letters or signs
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { TAU, box, caGround, clamp, cone, cyl, gable, ico, lerp, ouRod, rng, rpHash, sstep, vary, vrDist, vrFar, vrNear } = API;
  let LOD, T, TEX = null;   // (World's, for the build under way; TEX: its textures, the water's)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ---- the look: the Ile Alatau in late summer: the Tian Shan spruce in dark columns on the shady slopes, meadows going gold on the sunny ones
     with wild apple, hawthorn and juniper scrub, grey granite with a pink cast in crags and boulder fields, snow only on the high ridges far
     up the valley; Kazakhstan's road markings (white, the centre line dashed 3 m / 9 m) and signs (the red chevrons, the warning triangles) ---- */
  const LOOK = API.PL_LOOK.medeu = {
    seed: 4730, bkSmooth: 1, cragSit: 1, board: 'MEDEU', sub: 'ILE ALATAU', banner: ['MEDEU', 'ILE ALATAU · 2 SERPENTINES'],
    grass: [0.42, 0.5, 0.25], grassDry: [0.62, 0.57, 0.33], grassLush: [0.32, 0.47, 0.2], shrub: [0.2, 0.3, 0.15],
    flowers: 0.1,   // (a late, dry summer: hardly a cushion of flowers left in the grass)
    rock: [0.55, 0.52, 0.5], rockWarm: [0.62, 0.54, 0.49], lichen: [0.38, 0.38, 0.33], scree: [0.64, 0.61, 0.58],
    noCrag: () => true, noRockLC: [0, 1, 2, 3, 4, 5, 6], shoulderAt: () => 0, vergeN: 1,
    sat: 0.5, satV: 1.3, snowLine: 3550, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.55, 0.52, 0.5], [0.6, 0.55, 0.52], [0.48, 0.47, 0.46], [0.64, 0.6, 0.57], [0.52, 0.48, 0.46], [0.45, 0.45, 0.43]],   // (the granite: grey, a little pink, lichened)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,
    shoulder: [0.52, 0.5, 0.47],
    fans: [[0.12, 0.42, 0.72], [0.98, 0.82, 0.14], [0.95, 0.95, 0.95], [0.84, 0.14, 0.14], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.12, 0.14, 0.2], [0.55, 0.62, 0.7]],
    cars: [[0.88, 0.88, 0.86], [0.72, 0.74, 0.76], [0.1, 0.45, 0.86], [0.95, 0.5, 0.1], [0.88, 0.16, 0.14], [0.96, 0.8, 0.12]],   // (the parked cars: light, saturated colours only; no black or dark ones)
    roofs: [[0.24, 0.42, 0.34], [0.55, 0.18, 0.14], [0.3, 0.33, 0.36], [0.2, 0.36, 0.52]],
    mostovi: [[4691, 4753]],   // (the bridge over the Kishi Almaty: its deck and the bed under it below, BED)
    sheep: 0, portal: 0, hotels: true,   // (hotels: a house the road would cut set back from it, not left out)
    // (the far slopes: the spruce forest up to ~2,600 m, the dwarf juniper above it, bare granite from ~3,000 m, the snow from ~3,500 m)
    far: { lo: [0.38, 0.45, 0.26], hi: [0.52, 0.5, 0.48], dw: [0.18, 0.28, 0.16], snow: 3500, tree: [2750, 2500], fc: [0.1, 0.18, 0.11], dwb: [2400, 2650, 3100, 2850], rk: [2900, 3300] },
  };

  /* ---- the woods: which trees OpenStreetMap maps where (natural=wood with its leaf_type, natural=scrub; ODbL 1.0, 12/2026), on the land cover's
     grid (def.lc: 16 m cells) out to 300 m from the road: 0 no type mapped, 1 conifers, 2 broadleaved, 3 mixed, 4 scrub; run-length coded, a
     character value * 8 + length - 1 (7: more characters follow, each up to 63). The heights after the canopy height map (Meta/WRI: a median
     of 5-8 m, the tallest tenth 7-18 m; the bank above the road at 600-800 m a median of 3 m), not the shared builder's 10-22 m.
     LOOK.tree draws no random numbers of its own, so nothing else moves ---- */
  const WOOD = "H///////////////////////////sf//////////iBf//iDf//dHAf//bHBfMX//GHFbBfDTH//VeQaTH//WcXDH//UcXGH//SYXKH/5YHOX//MbHLXJH/5eHLUBTH/6fDHMRFQH/4fHH//TfKHff/9Hbf//CHYf//EHWRf/pEfOHUUf/lHAfPHQXBf/iHCfPHMXGf/fHDfQHJXKf/cHFfQHJX/rZHFfSHJX/pYHGfXHEX/oZHGfYHEX/nZHCfcHEX/nZHBfdHFX/laHBbhfQGZHDX/laHBZjfCHEfBHGX/kaHBbgAgdCfPHEX/kaHAdAbBfWHCX/jaHAcBZBfYHDX/hbHAdCfaHDX/haHGYCaFfRHEX/hZHGZEcBfQHFX/gZHEbCfBCfNHFX/gZHDbCfEDfLHFX/fZHDbDfCHAfJHFX/eZHCcDfAHEfHHGX/eHDcEeHGfGHFX/eHEbFdHGfHH/3aHTfGH/3aHTfHH/3ZHTfIH//UfJH//SYAfJH//QZAfKH//QYBfJH//QZHAfDHCX/iHadEfCHBX/lHZdAZBfCHAQAX/lHXdBZAfFEQAX/pHHZHCdBZBfEEQAX/yFaHCcBaBfCFX/2HJbCaBfCESAX/zDZHEZDbBfBRAgTAX/0CaHEYDbBfBRiSARH/1ZHGYCcBeARjSAQH/1ZBZHGdAeAlSARH/2bHFeBdmSARH/0cHGeBdiHBX/2aHGfBBciHBRH/1YHHfBBcnEBn/2HHfBCbnLH//AfCCbnKAYH/+fCCbnJAZH/+fDCanCFbDf/zHAfCCanCfBEf/0GfCDZAnBfBEf/0HAfBDZAnBcHBf/1HAeFYAnBcHBf/1HAdGYAhHNf/2HAcHBnGHCf/1FcHCnEBhHCf/1DbHFmCjHEf/0DZHIiChAgHJf/yCZHLlAgHSf/oDZHLlHGiHGif/iDYHgiHGif/hEiHehHHif/hEiHimEjf/hEiHjlEjf/gFiHjlDkf/fHAgHniBmf/eHxYCnAf/eHwcAn/kHxcn/kCjHmfCn/kCmBhHGfYAZAn/jCnDHGfYAYDn/iCnCHGfNBhDZAZBYBn/jAnBHHfLAmBYBdAn/sHIfKAnABYAeBn/jCjHIfKBnAJfCAn/jDiHIfKAhPDfAAn/kDiHHfKAhPDfAAn/kEhHHfKAgPAHAbH/clBiEgHGfKAgLHFf/flDgFgGjBfKAgLhH/pJAjDgAgChGkAfKBLiH/oIhAiCgAiAiDRAlfAAfBCJkH/nIlBgBmAhBRCiAeAfBnDH/mlAhBnAAiBQCjAdAeAYjAn/sJjAnBEhChAlBZBf/7MHNnBAaH/8IhYHOnCAZAf/7gbHNnCAaH/7eHMnBAaH/8eHLnBAaBf//FHInCaAf//HHHnCaAf//GHJnBAaAZH/5fBHJnBAaAYBf//BHKmfABYn/5eHJmfABYn/5eHImfEn/5fAHGmfEAn/5fDHCjfIn/6fEhFjfJiH/4fCnAAifHH/+fDmCfIH//AfCnCCfECiH/6fAnDbAfCDiH/6fAnBdBfAEjH/5fAnEaBfBEjH/5bnIZCfBEmH/1bnIbAfCEnBH/yZnLaBfBEnCH/xYnLJgZBfBGmH/ynLJfHFnAH/xnNcAaCbEgBlH/xnLDZgAaBdBiEiH/xnJCahYAZBfACkAhH/ynIBahaBfDBkBgH/znGBhYiYgZAfFCiH/2nQZAfGBhH/4nNbAgfGlH/2nKdAfBAbjAhBgH/znGZhcAfAAaBnDH/ynFbifBiAdBjAjH/ynFbhbAchAdhZAhAhH/0nDYhagcAbhAZAahaDhH/znBfHChBZCYhahBhH/0mfKCbFlBhH/0hfPBbHAjChH/0fAAfKHEjCgH/1gbEfKHBhBhBhH/1hHBfIHBhAJhBhH/1gBYAaEfEHChAJAgChH/0haAaBcheHDjIhH/6aBekdHDjIAhH/6YAfAldHEhBIAgH/6fBmcHEKH//CemfAHAOH/9fAmfBFPCH/8emfCCPEH/9dnAfCBPEH//AbnBfCAPEHWn/jYnCZidPEHUkH/jnAYkcAPEHRlH/njZkdPEH//RfAPEH//RegPEH//RYiZgPFH//VYhPFH//QIBJhOgNH//QLhOiNH//PLgOjNEjH//HIhOjOEnAH//DiNjPADnAH//FhMjPBDnAH//HLiPDDmH//IJiPFDnAH//HIhPHElH//IkPEFlH//IlPDFkH//JlPCFmH//IkPDFmH//HkPDGmH//HkPDFmH//HkPDGmH//HkPCGnAH//HjPDGnAH//HjPCGnBH//HiPCGnBH//IiPBHAnBH//IhPCGn//UPBHAn//UPAgGn//UPAgHAn//VOHAn//XMgH//hJgH////////////////////////////////w";
  let wood = null, nT = null;
  const woodAt = (x, z) => { if (!wood) woodRead(); const L = T.def.lc, i = Math.floor((x - L.x0) / L.cell), j = Math.floor((z - L.z0) / L.cell); return i < 0 || j < 0 || i >= L.nx || j >= L.nz ? 0 : wood[j * L.nx + i]; };
  function woodRead() {
    const L = T.def.lc, A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'; wood = new Uint8Array(L.nx * L.nz);
    for (let p = 0, k = 0; p < WOOD.length;) { const v = A.indexOf(WOOD[p++]); let n = (v & 7) + 1; if ((v & 7) === 7) { let e; do { e = A.indexOf(WOOD[p++]); n += e; } while (e === 63); } wood.fill(v >> 3, k, k + n); k += n; }
  }
  function leafGeo() {   // a broadleaved tree of the valley, height 1 (the species are not mapped): a slim trunk under a rounded crown of three clumps, its lowest down to a third
    const b = new API.AB(), R = rng(4733), col = [0.19, 0.31, 0.13];
    API.aTrunk(b, 0, -0.03, 0, 0.03, 0.5, 5, [0.42, 0.37, 0.31]);
    for (const [x, y, z, r, sy] of [[0.02, 0.74, 0, 0.25, 1.0], [0.13, 0.53, 0.08, 0.22, 0.95], [-0.13, 0.5, -0.07, 0.22, 0.95]]) API.aPuff(b, x, y, z, r, sy, vary(col, R, 0.08), R, 0.3, 0.55, 1.15);
    return b.geometry();
  }
  LOOK.treeGeo = () => { woodRead(); nT = { spruce: 0, leaf: 0, scrub: 0, mix: 0 }; return [leafGeo()]; };
  // scrub mapped by OpenStreetMap (WOOD 4) where the land cover's 16 m cell says grass: shrubs, as on the other mapped scrub (the canopy height map
  // does not see bushes under ~2 m). Only the plants' class; the ground's colour, the draws and every other plant stay as they were
  // (none by the race day's things, js/world-medeu-dan.js, x, z, r: the three parked cars after the second hairpin, a spectator, the tow truck past the line)
  const DAY = [[638.8, 1939.5, 5], [644.4, 1941.7, 5], [649.4, 1943.8, 5], [503.4, 1953.9, 2.5], [1087.7, 2401.6, 6.5]];
  // mixed wood mapped by OpenStreetMap (WOOD 3: relation 3427782) where the land cover's cell says grass, in the cells within MIX_D of the road:
  // forest (the user's choice of 24. 12. 2026), its trees as in the other mixed wood (LOOK.tree). None within MIX_B past the barrier line (the
  // trunk at least that far behind the barrier, a broadleaved crown made narrower until it ends CROWN before the line: nothing of a tree reaches
  // where a car can get to; the trees are drawn only, they have no part in the collisions), there the grass stays as it was. None on a mapped way
  // or lane, nor within WAY_T of one (a shrub: its own reach; LOOK.medeuOffWays, js/world-medeu-obcestje.js). Only the plants' class again
  const MIX_D = 120, MIX_B = 4, CROWN = 1, WAY_T = 1.5, LEAF_R = 0.36, SHRUB_R = 0.67;   // (LEAF_R, SHRUB_R: the unit crowns' reach, of their width)
  const mixAt = (x, z) => { const L = T.def.lc; return vrDist(L.x0 + (Math.floor((x - L.x0) / L.cell) + 0.5) * L.cell, L.z0 + (Math.floor((z - L.z0) / L.cell) + 0.5) * L.cell) <= MIX_D; };
  LOOK.vegLC = (x, z, c) => {
    if (c !== 0) return c; const w = woodAt(x, z); if ((w !== 3 && w !== 4) || DAY.some((d) => Math.hypot(x - d[0], z - d[1]) < d[2])) return c;
    return w === 4 ? 2 : mixAt(x, z) && vrNear(x, z).dd >= MIX_B ? 1 : c;
  };
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    if (inWater(x, z)) return null;   // (nothing grows in the water: WATER)
    const mix = c === 1 && API.vrLC(x, z) === 0;   // (a plant of the mixed wood on the grass's cells: LOOK.vegLC)
    if (mix) { const m = sp === 0 ? WAY_T : Math.max(0.5, wid * SHRUB_R); if ((LOOK.medeuOffWays && !LOOK.medeuOffWays(x, z, m)) || (LOOK.medeuOnLane && LOOK.medeuOnLane(x, z, m))) return null; nT.mix++; }
    if (sp !== 0) return [sp, hgt, wid, col];
    const w = woodAt(x, z), n = vrNear(x, z), s = n.i >= 0 ? n.i * T.ds : -1, u = r3 / 0.7, low = s > 600 && s < 800 && n.lat > 0 ? 0.5 : 1;   // (u: the forest's trees have r3 < 0.7)
    if (w === 4) { nT.scrub++; const h = 1.8 + r4 * 2.4; return [own, h, h * (0.95 + r2 * 0.3), [0.8 + r2 * 0.16, 0.86 + u * 0.14, 0.8]]; }
    if (w === 2 || (w === 3 && u < 0.5)) { nT.leaf++; const h = (4 + 6 * Math.pow(r4, 1.4)) * low, wd = h * (0.85 + r2 * 0.25);
      return [own, h, mix && n.i >= 0 ? Math.min(wd, (n.dd - CROWN) / LEAF_R) : wd, [0.88 + r2 * 0.24, 0.92 + r4 * 0.14, 0.84 + u * 0.16]]; }
    nT.spruce++; const h = (6 + 8 * Math.pow(r4, 1.6)) * low; return [0, h, h * (0.3 + r2 * 0.08), col];
  };

  /* ---- the green areas of the square and the junctions (OpenStreetMap: landuse=grass, natural=grassland): their outlines x,z,x,z... (game metres).
     The ground itself is greener there (LK.gcol in world-medeu-resnica.js) ---- */
  const GREEN = [
    [86.8,77, 86.7,89.4, 85.6,99.8, 82.7,107, 79.6,111, 87.6,110.5, 96,113.4, 102.2,118.5, 100.2,111.3, 97.4,101.5, 95.6,94.5, 91.8,85.5],
    [20.3,150.8, 61.9,108.5, 63.4,109.5, 22.1,152.2],
    [72.7,71.6, 68.6,90, 67.5,104.8, 71.8,96.4, 74.5,86.9, 75.1,77.7],
    [-161.7,-109.5, -162.8,-96.4, -165,-88.7, -170.6,-78, -159.2,-83.7, -145.3,-84.3, -133,-83.9],
    [-140,-75.4, -158.3,-72.9, -169,-66.9, -175.2,-58.4, -169.2,-50.4, -158.8,-49.9, -162.6,-63.3, -151,-71.9, -139.7,-73.1],
    [85,151.3, 74.1,148.3, 73.1,147.6, 68.1,144.1, 65.3,139.1, 62,144.3, 50.4,162.5, 51.6,165.7, 73.7,156.6],
    [74.6,124.1, 71.3,130.6, 72.3,136.4, 76,142, 78.6,143.3, 79.7,139.6, 76.3,136, 74.7,132, 75.6,126.2],
    [83.4,141, 88.9,139.9, 94.1,136.7, 94.8,130.5, 93.8,126.3, 91.1,122.8, 84.9,121.3, 80.7,121.6, 80.2,119.6, 86,118.8, 93.5,121.7, 98.9,127.8, 98.8,133.5, 97.6,138.1, 93.5,143.1, 89.4,143.8, 83.5,144.3],
    [123.7,-7.8, 142.5,-14.2, 147.4,-18.7, 147.5,-25, 137.6,-38, 129.3,-43.7, 130.1,-30.6],
    [458.8,1986.9, 430.3,1973, 444.2,1985.4],
  ];

  LOOK.medeuGreen = GREEN;

  /* the running water by the road: [the line in def.streams (OpenStreetMap), half its width]: the Kishi Almaty by the square 8.5 m (its weirs there are mapped 17-23 m
     wide); above the dam, and the side streams, no width is mapped: 4 m and 2 m are estimates. Left out: the culverts and tunnels (3, 8, 9, 19, 22), the intermittent stream (21, 24) */
  const WATER = [[25, 8.5], [26, 8.5], [18, 8.5], [20, 8.5], [5, 2], [15, 2], [6, 1.5], [16, 1.5], [1, 1], [2, 1], [7, 1], [12, 1]];
  const inWater = (x, z) => WATER.some(([k, hw]) => { const q = T.def.streams[k].p; for (let j = 0; j + 3 < q.length; j += 2) { const dx = q[j + 2] - q[j], dz = q[j + 3] - q[j + 1], t = clamp(((x - q[j]) * dx + (z - q[j + 1]) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - q[j] - dx * t, z - q[j + 1] - dz * t) < hw + 0.8) return true; } return false; });

  /* the mountain stream (its ribbon: 'brook'): shallow grey-green water over a stony bed, deeper in the middle, drawn out ripples and white water running down it (more
     where it is steep), wet gravel with a ragged rim along the banks. aBr: metres across, metres along (downstream, as the map's lines run), steepness, half the ribbon's
     width. The picture stays the shared water's (the sound of water and the clouds' pass know water by it: map), unseen: only its drift is read, the clock (one wrap 83 s
     = 100 m of water; the noises repeat every 100 m along, so nothing jumps at the wrap) */
  const POTOK = ['float pH( vec2 p ) { return fract( sin( dot( p, vec2( 12.71, 31.17 ) ) ) * 4375.85 ); }',
    'float pN( vec2 p, float n ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); float a = mod( i.y, n ), b = mod( i.y + 1.0, n ); return mix( mix( pH( vec2( i.x, a ) ), pH( vec2( i.x + 1.0, a ) ), f.x ), mix( pH( vec2( i.x, b ) ), pH( vec2( i.x + 1.0, b ) ), f.x ), f.y ); }'].join('\n');
  const POTOK_M = ['float pA = mod( vBr.y, 100.0 ), pF = mod( vBr.y - vPt * 100.0, 100.0 ), pS = vBr.z, pE = vBr.w - abs( vBr.x );',
    'float pB = pN( vec2( vBr.x * 4.0, pA * 4.0 ), 400.0 ), pC = pN( vec2( vBr.x * 0.9 + 7.0, pA * 0.5 ), 50.0 );',
    'float pW = pE - 0.35 - 0.8 * pC - 0.3 * pB;',   // (metres in from the waterline)
    'if ( pE < 0.62 * pB * ( 0.35 + pC ) ) discard;',
    'float p1 = pN( vec2( vBr.x * 2.6, pF * 0.5 ), 50.0 ), p2 = pN( vec2( vBr.x * 7.0 + 3.0, pF * 1.7 ), 170.0 ), pR = 0.55 * p1 + 0.45 * p2;',
    'float pQ = 0.12 + 0.88 * smoothstep( 0.42, 0.74, pN( vec2( vBr.x * 0.35 + 21.0, pA * 0.14 ), 14.0 ) + 0.25 * pS );',   // (27. 12.: riffles and pools: the white water in stretches, not all along)
    'vec3 pG = mix( vec3( 0.36, 0.335, 0.285 ), vec3( 0.64, 0.61, 0.54 ), pB * pB );',   // the bed's stones, and the bank's
    'float pD = smoothstep( 0.0, 2.2, pW ), pU = smoothstep( -0.06, 0.1, pW );',
    'vec3 pV = mix( pG * vec3( 0.7, 0.78, 0.72 ), vec3( 0.17, 0.245, 0.235 ), 0.35 + 0.5 * pD ) * ( 0.8 + 0.45 * pR );',
    'float pO = smoothstep( 0.56 - 0.24 * pS, 0.92 - 0.12 * pS, pR + 0.1 * pC ) * ( 0.5 + 0.4 * pS ) * pQ + 0.2 * smoothstep( 0.5, 0.8, p2 ) * ( 1.0 - smoothstep( 0.0, 0.3, pW ) );',
    'diffuseColor.rgb = mix( pG * mix( 0.95, 0.68, smoothstep( -0.5, 0.0, pW ) ), mix( pV, vec3( 0.76, 0.79, 0.78 ), clamp( pO, 0.0, 0.85 - 0.25 * pS ) ), pU );'].join('\n');
  function potokMat() {
    const m = new THREE.MeshPhongMaterial({ map: TEX.water, shininess: 60, specular: 0x1c2428, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aBr; varying vec4 vBr; varying float vPt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvBr = aBr; vPt = uvTransform[ 2 ].x;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vBr; varying float vPt;\n' + POTOK).replace('#include <map_fragment>', POTOK_M); };
    m.customProgramCacheKey = () => 'medeuPotok3'; return m;
  }

  /* ---- the road's bridge over the Kishi Almaty (LOOK.mostovi, metres after the start line; OpenStreetMap way 227761244, bridge=yes, ODbL 1.0: its
     length and place; the deck, the piers and the depth of the bed are ours). The stream's bed is dug under it for the look: the road, its width
     and the barrier's line come from the track's data and stay as they are ---- */
  let BED = null;   // (the stream's line about the bridge: the points, the distance along it, the crossing, the bed's height there)
  function bedOf([a, b]) {
    const p5 = T.def.streams[5].p, q = p5.slice(-16).concat(T.def.streams[15].p.slice(2, 16)), pts = [], cum = [], i0 = T.idx(T.startS + a), i1 = T.idx(T.startS + b); let L = 0;
    for (let j = 0; j + 3 < q.length; j += 2) { const dx = q[j + 2] - q[j], dz = q[j + 3] - q[j + 1], l = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(l / 2));
      for (let k = j ? 1 : 0; k <= n; k++) { pts.push([q[j] + dx * k / n, q[j + 1] + dz * k / n]); cum.push(L + l * k / n); } L += l; }
    let best = 1e9, ic = i0, u0 = 0; for (let i = i0; i <= i1; i++) pts.forEach(([x, z], k) => { const d = Math.hypot(T.px[i] - x, T.pz[i] - z); if (d < best) { best = d; ic = i; u0 = cum[k]; } });
    const keep = pts.map((_, k) => Math.abs(cum[k] - u0) < 60), P2 = pts.filter((_, k) => keep[k]), xs = P2.map((c) => c[0]), zs = P2.map((c) => c[1]), im = (i0 + i1) >> 1;
    return { pts: P2, cum: cum.filter((_, k) => keep[k]), u0, y: T.hy[ic] - 4.6, i0, i1, cx: T.px[im], cz: T.pz[im], tx: T.tx[im], tz: T.tz[im], half: (i1 - i0) * T.ds / 2,
      x0: Math.min(...xs) - 40, x1: Math.max(...xs) + 40, z0: Math.min(...zs) - 40, z1: Math.max(...zs) + 40 };
  }
  function bedFix(x, z, h, dd) {   // (only ever lowers the ground: a flat gravel bed, a gentle bank, then a steep one up to the abutments; back to the land's own bed 48 m up and down the stream)
    const B = BED; if (!B || x < B.x0 || x > B.x1 || z < B.z0 || z > B.z1) return h;
    const p = B.pts; let r2 = 1e18, bu = 0;
    for (let k = 0; k + 1 < p.length; k++) { const ax = p[k][0], az = p[k][1], ex = p[k + 1][0] - ax, ez = p[k + 1][1] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1), 0, 1), d2 = (ax + ex * t - x) ** 2 + (az + ez * t - z) ** 2;
      if (d2 < r2) { r2 = d2; bu = B.cum[k] + (B.cum[k + 1] - B.cum[k]) * t; } }
    const r = Math.sqrt(r2), au = Math.abs(bu - B.u0), al = Math.abs((x - B.cx) * B.tx + (z - B.cz) * B.tz), k = dd < 12 && al > B.half - 2 ? sstep(4, 12, dd) : 1; if (r > 40 || k <= 0) return h;
    const own = B.y - (bu - B.u0) * 0.078, bed = own + (h - own) * sstep(22, 48, au), tg = bed + Math.max(0, r - 2) * 0.18 + Math.max(0, r - 15) * 0.5;
    return tg < h ? h + (tg - h) * k : h;
  }
  const naMostu = (x, z) => { const n = vrNear(x, z); return !!BED && n.i > BED.i0 && n.i < BED.i1; };
  function deck(scen, st) {   // a reinforced concrete slab: the edge beams along both sides from the paved verge's edge (js/world-prelaz.js: the steel rail on the barrier line), its underside, the abutments, two piers in the banks
    const DK = [0.7, 0.69, 0.66], SOF = [0.5, 0.5, 0.48], AB = [0.62, 0.61, 0.58], E = 0.42, Y0 = -0.08, Y1 = -1.2, lo = BED.i0, hi = BED.i1;
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    for (let i = lo; i < hi; i++) { const j = i + 1, g = scen.get(T.px[i], T.pz[i]), oL = -(T.bl[i] + E), oR = T.br[i] + E, pL = -(T.bl[j] + E), pR = T.br[j] + E;
      for (const [oi, oj] of [[oL, pL], [oR, pR]]) g.quadO(Pt(i, oi, Y0), Pt(j, oj, Y0), Pt(j, oj, Y1), Pt(i, oi, Y1), DK, Pt(i, 0, -0.6));
      g.quadO(Pt(i, oL, Y1), Pt(j, pL, Y1), Pt(j, pR, Y1), Pt(i, oR, Y1), SOF, Pt(i, 0, 0)); }
    const wall = (i, w, f) => { const c = Pt(i, (T.br[i] - T.bl[i]) / 2, 0), W = (T.bl[i] + T.br[i] + 2 * E - 0.2) * f, top = T.hy[i] + Y1 - 0.02;
      let yg = 1e9; for (const o of [-T.bl[i], 0, T.br[i]]) { const q = Pt(i, o, 0); yg = Math.min(yg, caGround(q[0], q[2])); } if (top - yg < 0.4) return 0;
      box(scen.get(c[0], c[2]), c[0], yg - 0.6, c[2], w, top - yg + 0.6, W, Math.atan2(T.tz[i], T.tx[i]), AB, null, true); return 1; };
    st.abutments = wall(lo, 1.2, 1) + wall(hi, 1.2, 1); st.piers = [1, 2].reduce((n, k) => n + wall(Math.round(lo + (hi - lo) * k / 3), 1.0, 0.8), 0);
  }

  /* ---- the ice rink: OpenStreetMap's parts of it (building:part, the way they are drawn in 3D): [height, min_height (m above the square in
     front of it), wall colour, top colour (RINK_COL), the outline x0,z0,x1,z1... (game metres), its holes]; the ice at 12 m (the deck round
     it level with the ice), the stands 18-19 m, the corner buildings 27-28 m, the tower 35 m. ALT_B: the square's altitude (the ice ~1,691.5 m) ---- */
  const ALT_B = 1679.5;
  const RINK_COL = ['#dbdbdb', '#8a8585', '#89c9f0', '#878787', '#616161', '#86563c', '#7aa7d6', '#474747', '#856b6b', '#8f4b1e', '#5c5c5c'];
  const RINK = [
    [1,0,0,4,[112.3,143.6,108.4,150.3,120.1,159.5,123.4,153.8,125.2,149.8]],
    [2,0,0,4,[108.4,150.3,105.4,155.3,104,156.8,114.2,167.8,120.1,159.5]],
    [3,0,0,4,[104,156.8,98.3,162.6,104.9,176.4,111.4,171.1,114.2,167.8]],
    [4,0,0,4,[98.3,162.6,94.1,165.8,91.5,167.2,94.1,182.6,97.7,181.1,104.9,176.4]],
    [5,0,0,4,[89.6,168.3,83.9,170.6,83.8,185.8,87.5,184.9,94.1,182.6,91.5,167.2]],
    [6,0,0,4,[49.8,195.3,52.7,193.6,58.9,203.8,63.2,201.3,69.6,198.8,72.5,198,79.1,197.4,83.7,197.5,83.9,170.6,78.2,171.8,65,173.8,60.7,175,56,176.7,51.7,178.7,42.1,184.1]],
    [7,0,0,5,[88,198.1,88.8,191.2,83.8,190.8,83.7,197.5]],
    [7,0,0,5,[58.9,203.8,52.7,193.6,46.5,197.7,54.7,206.9]],
    [8,0,0,5,[92.5,198.9,94.2,192.1,88.8,191.2,88,198.1]],
    [8,0,0,5,[54.7,206.9,46.5,197.7,41.7,201.8,51,210.3]],
    [9,0,0,5,[96.8,200.3,99.4,193.5,94.2,192.1,92.5,198.9]],
    [9,0,0,5,[51,210.3,41.7,201.8,37.7,206.4,47.9,213.7]],
    [10,0,0,5,[101,202.3,104.2,195.3,99.4,193.5,96.8,200.3]],
    [10,0,0,5,[47.9,213.7,37.7,206.4,34.7,211,45.2,217.3]],
    [11,0,0,5,[104.6,204.4,108.6,197.3,104.2,195.3,101,202.3]],
    [11,0,0,5,[45.2,217.3,34.7,211,34,212.2,35.1,212.9,32.8,217.3,42.8,221.6]],
    [12,0,0,1,[108.6,197.3,104.6,204.4,101,202.3,96.8,200.3,92.5,198.9,88,198.1,83.7,197.5,79.1,197.4,72.5,198,69.6,198.8,63.2,201.3,60.4,202.8,54.7,206.9,51,210.3,47.9,213.7,45.2,217.3,42.8,221.6,32.8,217.3,31.1,221.4,29.9,226.2,29.3,230.9,29.2,236.7,30.1,243.1,31.6,248.3,34.1,253.9,36.5,258,39.9,262.5,44.2,259.4,123.7,357.5,127.3,360.9,132.3,364.8,137.8,367.9,143.7,370.2,151.1,371.5,157.3,371.4,166.2,369.7,172.5,367.6,176.2,365.3,182.7,360.2,186.3,356,189.6,350.6,191.7,345.6,193.2,339.3,193.9,332.4,193.7,326.8,192.4,320.8,189.8,314.4,183.5,304.9,120,227.4,109.4,217,107.4,214.5,118.8,204.8,114.5,201.2],[[44.7,223.6,65.1,206.5,63.5,204.6,57.5,207.5,54.7,209.4,49.5,213.7,44.9,218.9,43,221.6],[52.8,264.4,126.7,354.9,132.7,360.4,136.6,362.8,141.3,365,145.8,366.4,150.2,367.1,155.1,367.4,160,367,164.7,366.1,169.1,364.6,173.2,362.6,176.4,360.4,182.8,353.9,185.7,349.9,188,345.1,189.3,340.6,189.9,336.7,190.2,331.8,189.2,323.5,188,319.7,185.9,315.3,181.7,309.3,110.2,223,103.6,216.8,96.4,213.1,93,211.9,85.3,210.6,80.6,210.3,76.5,210.7,70.7,212,63.4,215.8,57.6,220.3,54.7,223.2,52.2,226.6,50.2,230.4,48.7,234.1,47.6,238.1,47.1,242.6,47.6,251.3,48.4,255.1,50.9,261.2]]],
    [12,0,0,2,[52.8,264.4,126.7,354.9,132.7,360.4,136.6,362.8,141.3,365,145.8,366.4,150.2,367.1,155.1,367.4,160,367,164.7,366.1,169.1,364.6,173.2,362.6,176.4,360.4,182.8,353.9,185.7,349.9,188,345.1,189.3,340.6,189.9,336.7,190.2,331.8,189.2,323.5,188,319.7,185.9,315.3,181.7,309.3,110.2,223,103.6,216.8,96.4,213.1,93,211.9,85.3,210.6,80.6,210.3,76.5,210.7,70.7,212,63.4,215.8,57.6,220.3,54.7,223.2,52.2,226.6,50.2,230.4,48.7,234.1,47.6,238.1,47.1,242.6,47.6,251.3,48.4,255.1,50.9,261.2],[[67.5,258.3,138.7,345.2,141,347.4,143.6,349.1,146.8,350.5,150.1,351.5,153.6,352.1,157.3,351.9,160.3,351.1,163.4,349.9,166.2,348.3,168.9,346.1,171.5,342.7,173.2,339.6,174.2,336.6,174.7,333.1,174.4,329.9,173.2,325.4,171.4,322.3,169.4,319.5,98.6,232.8,95.9,230.2,93.3,228.5,90.3,227.2,87.2,226.3,83.5,226,79.1,226.3,74.9,227.6,72.2,229,69,231.4,67,233.3,65,236.7,63.8,239.9,63.1,244.2,63.3,248.4,64.5,252.5,65.7,255.2]]],
    [12,0,0,6,[138.7,345.2,169.4,319.5,98.6,232.8,67.5,258.3]],
    [12,0,0,7,[98.6,232.8,95.9,230.2,93.3,228.5,90.3,227.2,87.2,226.3,83.5,226,79.1,226.3,74.9,227.6,72.2,229,69,231.4,67,233.3,65,236.7,63.8,239.9,63.1,244.2,63.3,248.4,64.5,252.5,65.7,255.2,67.5,258.3]],
    [12,0,0,1,[141,347.4,143.6,349.1,146.8,350.5,150.1,351.5,153.6,352.1,157.3,351.9,160.3,351.1,163.4,349.9,166.2,348.3,168.9,346.1,171.5,342.7,173.2,339.6,174.2,336.6,174.7,333.1,174.4,329.9,173.2,325.4,169.4,319.5,138.7,345.2]],
    [13,0,0,5,[111,215.7,108.9,213.2,107.4,214.5,109.4,217]],
    [13,0,0,5,[47.8,263.8,44.2,259.4,42.1,260.9,45.6,265.5]],
    [14,0,0,5,[112.6,214.4,110.5,211.9,108.9,213.2,111,215.7]],
    [14,0,0,5,[45.6,265.5,42.1,260.9,40,262.4,43.6,267]],
    [15,0,0,5,[114,213.3,111.8,210.8,110.5,211.9,112.6,214.4]],
    [15,0,0,5,[43.6,267,40,262.4,37.6,264.2,41.3,268.7]],
    [16,0,0,5,[115.5,212.2,113.2,209.5,111.8,210.8,114,213.3]],
    [16,0,0,5,[41.3,268.7,37.6,264.2,35.7,265.6,39.4,270.2]],
    [17,0,0,5,[117,211,114.7,208.3,113.2,209.5,115.5,212.2]],
    [17,0,0,5,[39.4,270.2,35.7,265.6,33.4,267.3,37,272.1]],
    [18,0,8,8,[128,237.4,183.5,304.9,189.8,314.4,192.4,320.8,193.7,326.8,193.9,332.4,193.2,339.3,191.7,345.6,189.6,350.6,186.3,356,182.7,360.2,176.2,365.3,172.5,367.6,166.2,369.7,157.3,371.4,151.1,371.5,143.7,370.2,137.8,367.9,132.3,364.8,127.3,360.9,123.7,357.5,47.8,263.8,40.2,269.6,116.8,366.4,122.4,371.3,127.9,375.1,136.1,379,142.6,381,149.9,382.4,156.7,382.8,164.1,382.1,171.4,380.5,177.4,377.8,181.3,375.6,189.4,368.7,193.3,364.4,197,358.7,200.2,352.9,202.7,346,204.1,339.9,204.2,333.7,203.6,327.1,202.7,321.7,201.7,317.5,198.2,308.3,195.8,303.5,193.4,299.7,135.8,230.2]],
    [18,0,0,5,[118.5,209.8,116.2,207,114.7,208.3,117,211]],
    [18,0,0,5,[37,272.1,33.4,267.3,31,269,34.8,273.8]],
    [19,0,0,3,[32.8,217.3,35.1,212.9,25.6,207.5,20.6,218,19.2,222.3,18.4,226.4,18.1,231,18,234.7,18.4,239.5,19.1,243.3,21.2,250.9,22.4,254.5,24.3,258.4,26.3,262,31,269,39.9,262.5,36.5,258,34.1,253.9,31.6,248.3,30.1,243.1,29.2,236.7,29.3,230.9,29.9,226.2,31.1,221.4]],
    [19,0,0,1,[193.4,299.7,195.8,303.5,198.2,308.3,201.7,317.5,202.7,321.7,203.6,327.1,204.2,333.7,204.1,339.9,202.7,346,200.2,352.9,197,358.7,193.3,364.4,189.4,368.7,181.3,375.6,177.4,377.8,171.4,380.5,164.1,382.1,156.7,382.8,149.9,382.4,142.6,381,136.1,379,127.9,375.1,122.4,371.3,116.8,366.4,114.3,363.2,109.4,368.1,31,269,27.4,272,107.6,371.9,111,369,116,374,121.3,378.1,128,382.4,132.9,384.4,147.5,387.8,154.9,388.5,162.6,388.6,162.4,387,166,386.5,173.9,384.1,181.3,380.4,187.7,376.2,193.1,371.2,198.1,365,202.2,359.3,204.2,355.1,206.3,349.3,208.4,339.5,209.1,329.1,208.8,324.5,207.5,315.5,206.5,311.1,204.9,306.7,202.2,301.5,198.5,296.2,120.8,203.2,116.2,207,135.8,230.2]],
    [19,0,0,3,[109.4,217,120,227.4,128,237.4,135.8,230.2,118.5,209.8]],
    [26,21,9,10,[189.7,300.1,194.6,296.1,121.8,208.6,116.9,212.6]],
    [27,0,0,3,[44.7,223.6,65.1,206.5,63.5,204.6,57.5,207.5,54.7,209.4,49.5,213.7,44.9,218.9,43,221.6]],
    [27,0,8,8,[109.5,366.9,114,362.9,40.7,270.2,36,274]],
    [28,0,0,3,[114.3,363.2,114,362.9,109.5,366.9,36,274,40.7,270.2,40.2,269.6,34.8,273.8,109.4,368.1]],
    [35,0,0,3,[112.2,199.6,112.2,195.7,108.6,197.3]]];
  // the floodlight masts (OSM: man_made=mast, tower:type=lighting, height 35): x, z, the way their lamps face (degrees from north)
  const MASTS = [[186.6, 261.6, 225], [155.5, 225.9, 225], [216.0, 300.8, 235], [48.3, 303.6, 50], [76.8, 339.4, 50], [108.1, 378.5, 40], [18.3, 274.4, 65], [111.0, 197.5, 210]];
  const RINK_C = [118.7, 289.0], RINK_A = 0.88;   // (the ice's middle and its long axis)
  // OpenStreetMap's buildings (def.bld) this file draws itself, by where they stand: the stadium's outline (its parts above), the open
  // viewing pavilions (building=roof) below the dam and on it, the bus shelter in the gorge, the spillways in the basin, the mushrooms
  const OWN = [[113.4, 281.7, 'stadium'], [354.8, 942.9, 'roof'], [366.1, 942.9, 'roof'], [380.6, 942.7, 'roof'], [390.7, 942.7, 'roof'], [400.8, 942.9, 'roof'],
    [531.7, 1030.3, 'roof'], [444.5, 1032.5, 'roof'], [355.4, 1033.7, 'roof'], [268.7, 1036.7, 'roof'], [51.1, 1381.9, 'roof'],
    [203.4, 1180.7, 'tower'], [228.1, 1146.3, 'tiers'], [239.8, 1201.3, 'tiers'], [202.4, 1226.8, 'tiers'], [200.2, 1139.9, 'chute'], [-89.2, 128.1, 'mushrooms']];
  // the monuments (OSM nodes): a steel sculpture of a climber on a stone plinth, a bronze bear with her cub, the memorial stone of the mudflow
  const MONU = [[68.3, 149.3, 'climber'], [91.2, 89.4, 'bears'], [771.6, 2064.2, 'stone']];
  const FLAG = [33.8, 249.4];   // (the flagpole by the west stand: 20 m, the national flag, a plain sky blue with the sun in it)
  /* the great staircase up the dam's face, its chain from the foot of the dam to the crest (OSM highway=steps, incline up): [the map's
     step_count, x, z, ...]; 0 is the landing between the pavilions (a footway); 103 + 49 + 206 + 96 + 149 + 5 + 46 + 183 = 837 steps */
  const STAIR = [[103, 366.4, 682.7, 367.2, 708.5, 367.5, 718.4, 367.7, 730.9, 367.7, 733.6], [49, 367.7, 733.6, 367.9, 738.1, 368.4, 750.7, 368.7, 760.6],
    [206, 368.7, 760.6, 369.3, 779, 369.7, 795.2, 371, 839.9], [96, 371, 839.9, 371.7, 863, 372.3, 881.9], [149, 372.3, 881.9, 373.2, 913, 373.6, 928.4, 373.9, 936.8],
    [0, 373.9, 936.8, 374.3, 950.4], [5, 374.3, 950.4, 374.3, 951.6], [46, 374.3, 951.6, 374.5, 958.9, 374.7, 965.9, 374.9, 969.9], [183, 374.9, 969.9, 375.5, 992.7, 376.8, 1037.6]];
  const STAIR_W = 3.5;   // (the map gives no width: the rest spots' footways start ~4.5 m from its line, so ~3.5 m (a guess, docs/proge/medeu.md))
  // its rest spots: a short footway off the stair [from x, z, to x, z, 1 a bench there (amenity=bench) or 0 a platform (leisure=yes), 1 no footway drawn here]; the
  // two highest (by the road) have their footways from js/world-medeu-obcestje.js
  const REST = [[367.2, 708.5, 373.2, 709, 0], [367.5, 718.4, 363, 718.2, 1], [367.7, 730.9, 374.4, 730.6, 1], [368.4, 750.7, 362.1, 750.9, 1], [369.3, 779, 373.6, 778.6, 1],
    [369.7, 795.2, 363, 796.5, 0], [371.7, 863, 366.8, 863.3, 0], [373.2, 913, 376.8, 913, 0, 1], [373.6, 928.4, 368, 928.8, 0, 1]];
  const LAMP = [[367.4, 767.3]];   // (highway=street_lamp by the stair)
  // the terraces at the dam's foot: the retaining walls (barrier=retaining_wall; the low side on the right of the way, OSM's rule) and the two
  // asphalt footways along them (width 4 m, as the map has it); x, z, ...
  const RWALL = [[363, 732.7, 327.9, 733.3, 274.1, 734.2], [438.2, 726.5, 427.6, 729, 371.4, 732.2], [362.6, 755.9, 280.1, 757.5],
    [529.9, 692.6, 506, 719.1, 490.6, 737, 482, 744.5, 469.2, 750.6, 464.1, 753.1, 452.3, 754.9, 371.4, 755.7], [367.4, 831.3, 250.9, 835.9, 242.6, 842.3], [422.3, 828.4, 372.8, 831]];
  const BERM = [[278.3, 740.4, 367.9, 738.1, 435.3, 734.1, 442.6, 731.8, 447.6, 728.5, 449.8, 725.7, 451.2, 723.9, 458.8, 710.1, 460.1, 705.5, 459.8, 700.2, 457.9, 696.4, 457.2, 694.9, 451.9, 690.3, 443.9, 686.7, 433.3, 682.7],
    [283.2, 762.5, 368.7, 760.6, 459.8, 757.9, 469.7, 756.2, 478.3, 752.6, 484.9, 748.6, 492.5, 743.4, 536.9, 696]];
  // the dam's crest: the downstream edge of the dam's area (waterway=dam, area=yes; the road on the crest, along the dam's line), east to west;
  // its notches are the four pavilions on the edge (OWN) and the stair's head; x, z, ...
  const DAM_N = [717.2, 1039.1, 632.9, 1030.5, 571.2, 1029.7, 545.5, 1030.1, 544.7, 1025.9, 519.7, 1026.3, 519.7, 1030.6, 456.7, 1032.0, 456.3, 1027.5,
    432.4, 1027.3, 432.3, 1032.0, 380.6, 1032.4, 368.2, 1028.1, 340.3, 1028.7, 340.7, 1032.7, 277.8, 1033.5, 278.5, 1031.6, 257.7, 1031.8, 258.0, 1035.8,
    152.3, 1036.6, 150.5, 1040.1, 140.9, 1058.4];
  // (a polyline [x, z, ...] cut into pieces of at most m metres: [x0, z0, x1, z1, length, angle] each)
  const pieces = (a, m) => { const r = []; for (let i = 0; i + 3 < a.length; i += 2) { const x0 = a[i], z0 = a[i + 1], dx = a[i + 2] - x0, dz = a[i + 3] - z0, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / m));
    for (let k = 0; k < n; k++) r.push([x0 + dx * k / n, z0 + dz * k / n, x0 + dx * (k + 1) / n, z0 + dz * (k + 1) / n, L / n, Math.atan2(dz, dx)]); } return r; };

  const hex = (h, k) => { const v = parseInt(h.slice(1), 16), f = (k || 1) / 255; return [((v >> 16) & 255) * f, ((v >> 8) & 255) * f, (v & 255) * f]; };
  const ringOf = (a) => { const r = []; for (let i = 0; i + 1 < a.length; i += 2) r.push([a[i], a[i + 1]]); return r; };
  const area = (R) => { let s = 0; for (let i = 0, j = R.length - 1; i < R.length; j = i++) s += R[j][0] * R[i][1] - R[i][0] * R[j][1]; return s / 2; };
  const inPoly = (R, x, z) => { let c = false; for (let i = 0, j = R.length - 1; i < R.length; j = i++) { const [xi, zi] = R[i], [xj, zj] = R[j]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
  let houses = [];   // (the shared builder's buildings, LOOK.pre: their plaster, LOOK.extra)
  const own = [], mon = [];   // (the build under way: the buildings of OWN found in def.bld, with what they are; the monuments where they stand)

  /* the outline R (a ring of [x, z]) as walls from y0 to y1, coloured from cb at the foot to ct at the top; win: bands of dark windows
     every 3.4 m (the corner buildings) */
  function walls(g, R, y0, y1, cb, ct, win) {
    const ccw = area(R) > 0, wc = [0.15, 0.19, 0.24];
    for (let i = 0; i < R.length; i++) {
      const [ax, az] = R[i], [bx, bz] = R[(i + 1) % R.length], l = Math.hypot(bx - ax, bz - az); if (l < 0.05) continue;
      const lx = -(bz - az) / l, lz = (bx - ax) / l, sd = ccw ? 1 : -1, ins = [(ax + bx) / 2 + lx * sd, (y0 + y1) / 2, (az + bz) / 2 + lz * sd];   // (the inside: left of a->b on a ring going round anticlockwise)
      g.quadO([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], cb, ins, null, [cb, cb, ct, ct]);
      if (win && l > 2.5) for (let y = y0 + 3.2; y < y1 - 1.8; y += 3.4) {   // (a window band, a little proud of the wall)
        const ox = -lx * sd * 0.06, oz = -lz * sd * 0.06, a = [ax + ox + (bx - ax) * 0.04, y, az + oz + (bz - az) * 0.04], b = [bx + ox - (bx - ax) * 0.04, y, bz + oz - (bz - az) * 0.04];
        g.quadO(a, b, [b[0], y + 1.5, b[2]], [a[0], y + 1.5, a[2]], wc, ins); }
    }
  }
  // the outline R (with its holes) as a level face at y, facing up (or down: the underside of a part on stilts)
  function face(g, R, holes, y, col, down) {
    const V = (r) => r.map(([x, z]) => new THREE.Vector2(x, z)), all = R.concat(...(holes || []));
    const tris = THREE.ShapeUtils.triangulateShape(V(R), (holes || []).map(V));
    for (const [a, b, c] of tris) { const A = [all[a][0], y, all[a][1]], B = [all[b][0], y, all[b][1]], C = [all[c][0], y, all[c][1]];
      if (down) g.triO(A, B, C, col, [A[0], y + 3, A[2]]); else g.triUp(A, B, C, [col, col, col]); }
  }

  /* ---- before the terrain: the level ground of the stadium (P.pads: the deck's level along the ice, the square's at the foot of the terraces),
     its room and the landmarks' (no trees, rocks or people there), and out of the generic buildings the ones drawn here ---- */
  LOOK.pre = function ({ P, exclPush, blds }) {
    const yB = ALT_B - P.D.base; own.length = 0;
    houses = blds;
    for (const b of blds) if (!(b.h > 0) && b.kind !== 1) b.h = 6;   // (no height mapped: two storeys, not the shared builder's three to six by chance)
    // (out of the map's buildings, the ones drawn here; one the shared rule left out for standing within the road's room (its barrier: the bus
    // stop's shelters, a pavilion on the dam's crest) moved out just beyond it, along the road's normal)
    const B = T.def.bld || [], near = (x, z) => { const n = vrNear(x, z); return n.i >= 0 ? n : null; };
    for (const o of OWN) {
      const q = B.find(b => Math.abs(b[0] - o[0]) < 1.5 && Math.abs(b[1] - o[1]) < 1.5); if (!q) continue;
      const k = blds.findIndex(b => b.ang === q[4] && b.kind === q[6] && Math.hypot(b.x - o[0], b.z - o[1]) < 11); if (k >= 0) blds.splice(k, 1);   // (up to 10 m from its place: L.hotels)
      const b = { x: q[0], z: q[1], L: Math.min(q[2], 34), W: Math.min(q[3], 20), ang: q[4], h: q[5], kind: q[6], what: o[2] };
      if (b.what !== 'stadium') for (let it = 0; it < 3; it++) {
        const c = Math.cos(b.ang), s = Math.sin(b.ang); let need = 0, nn = null;
        for (const [u, v] of [[0, 0], [-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2]]) { const n = near(b.x + c * u - s * v, b.z + s * u + c * v); if (n && 1.5 - n.dd > need) { need = 1.5 - n.dd; nn = n; } }
        if (!nn) break; const sd = nn.lat >= 0 ? 1 : -1; b.x += T.nx[nn.i] * sd * (need + 0.2); b.z += T.nz[nn.i] * sd * (need + 0.2);
      }
      own.push(b);
    }
    const ca = Math.cos(RINK_A), sa = Math.sin(RINK_A);
    for (const u of [-60, -30, 0, 30, 60]) { const x = RINK_C[0] + ca * u, z = RINK_C[1] + sa * u; P.pads.push({ x, z, r: 50, b: 14, h: yB + 11.6 }); exclPush(x, z, 62); }
    for (const p of RINK) if (p[0] < 12) {   // (the terraces and the stairs up from the square: the square's level under them)
      const R = ringOf(p[4]); let cx = 0, cz = 0; for (const [x, z] of R) { cx += x; cz += z; } cx /= R.length; cz /= R.length;
      let r = 0; for (const [x, z] of R) r = Math.max(r, Math.hypot(x - cx, z - cz)); P.pads.push({ x: cx, z: cz, r: r + 1.5, b: 8, h: yB }); exclPush(cx, cz, r + 3); }
    for (const [x, z] of MASTS) exclPush(x, z, 3);
    for (const b of own) if (b.what !== 'stadium') exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2);
    mon.length = 0;   // (a monument the map puts within the road's room (its barrier) stands just beyond it, on its side of the road)
    for (const [x0, z0, what] of MONU) { let x = x0, z = z0; const n = vrNear(x, z);
      if (n.i >= 0 && n.dd < 2.5) { const i = n.i, sd = n.lat >= 0 ? 1 : -1, to = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 3.5); x += T.nx[i] * (to - n.lat); z += T.nz[i] * (to - n.lat); }
      mon.push([x, z, what]); exclPush(x, z, 4); }
    // the staircase, its rest spots, the terraces' walls and footways: no trees, rocks or people on them
    for (const f of STAIR) for (const [x, z] of pieces(f.slice(1), 4)) exclPush(x, z, STAIR_W / 2 + 1.5);
    for (const r of REST) exclPush(r[2], r[3], 3);
    for (const w of RWALL) for (const [x, z] of pieces(w, 4)) exclPush(x, z, 2);
    for (const b of BERM) for (const [x, z] of pieces(b, 4)) exclPush(x, z, 3.2);
    // the dam's crest level from the road out to its downstream edge (the model has it so, within ~2 m: its 32 m cells round the edge off),
    // the slope falling away beyond it; no trees or rocks on the crest or on the face's top just below it
    for (const [x0, z0, x1, z1] of pieces(DAM_N, 12)) {
      const x = (x0 + x1) / 2, z = (z0 + z1) / 2, n = vrNear(x, z); if (n.i < 0 || n.d > 30) continue;
      const i = n.i, h = n.hn - 0.25, tx = T.px[i] - x, tz = T.pz[i] - z, l = Math.hypot(tx, tz) || 1, k = Math.min(6, l / 2);
      P.pads.push({ x: x + tx / l * k, z: z + tz / l * k, r: k + 1, b: 5, h }); exclPush(x, z, 4);
    }
    for (const [x0, z0, x1, z1, L] of pieces(DAM_N, 6)) exclPush((x0 + x1) / 2 - (z1 - z0) / L * 4, (z0 + z1) / 2 + (x1 - x0) / L * 4, 6);   // (nor on the edge of the face below it)
    // the stream's bed under the bridge; the terrain's grid is filled lazily and the shared builder has read some of it already: the cells about the bed are read again
    BED = bedOf(LOOK.mostovi[0]); const D = BED, was = P.hfix, g = P.G, C = API.VRC; P.hfix = was ? (x, z, h, dd) => bedFix(x, z, was(x, z, h, dd), dd) : bedFix;
    for (let j = Math.max(0, Math.floor((D.z0 - g.z0) / C)); j <= Math.min(g.nz - 1, Math.ceil((D.z1 - g.z0) / C)); j++)
      for (let i = Math.max(0, Math.floor((D.x0 - g.x0) / C)); i <= Math.min(g.nx - 1, Math.ceil((D.x1 - g.x0) / C)); i++) g.h[j * g.nx + i] = NaN;
  };

  /* ---- the landmarks, after the rest of the pass is built ---- */
  LOOK.extra = function ({ scen, root, out, P, excluded }) {
    const base = P.D.base, yB = ALT_B - base, RL = rng(LOOK.seed + 71), G = (x, z) => caGround(x, z);
    const st = { parts: 0, masts: 0, pavilions: 0, spillways: 0, cabins: 0, monuments: 0 };
    // the stadium: every part a prism of its outline from its foot (the square, or the deck for the parts standing on it) to its height,
    // the deck and the ice only their tops (the walls between them inside the block); the walls a shade darker at the foot
    {
      const deck = RINK.find(p => p[5] && p[5].length === 2), D = ringOf(deck[4]), ICE = ringOf(RINK.find(p => RINK_COL[p[3]] === '#89c9f0')[4]);
      for (const p of RINK) {
        const [h, mh, wc, rc] = p, R = ringOf(p[4]), holes = (p[5] || []).map(ringOf);
        let cx = 0, cz = 0; for (const [x, z] of R) { cx += x; cz += z; } cx /= R.length; cz /= R.length;
        const g = scen.get(cx, cz), W = hex(RINK_COL[wc], 0.92), foot = W.map(v => v * 0.8), ice = RINK_COL[rc] === '#89c9f0' ? [0.86, 0.92, 0.97] : h === 12 && p !== deck && inPoly(ICE, cx, cz) ? [0.78, 0.86, 0.94] : null;   // (the infield and its two ends ice as well)
        const topOnly = h === 12 && p !== deck, onDeck = h > 12 && R.filter(([x, z]) => inPoly(D, x, z)).length >= R.length * 0.9;
        const y0 = mh ? yB + mh : onDeck ? yB + 11.9 : yB - 1.5, y1 = yB + h;
        if (!topOnly) walls(g, R, y0, y1, mh ? W : foot, W, h >= 26 && !mh);
        face(g, R, holes, y1 + (topOnly ? 0.01 : 0), ice || hex(RINK_COL[rc], 0.95));   // (the ice white and pale blue, as the map has it)
        if (mh) face(g, R, null, y0, foot, true);
        st.parts++;
      }
      // the floodlight masts: a tapering steel column, a cage at the top, the bank of lamps facing the ice
      const steel = [0.58, 0.6, 0.62], dark = [0.3, 0.31, 0.33], lamp = [0.96, 0.95, 0.88];
      for (const [x, z, dir] of MASTS) {
        const y = G(x, z) - 0.4, g = scen.get(x, z), d = dir * Math.PI / 180, fx = Math.sin(d), fz = -Math.cos(d), a = Math.atan2(fz, fx);
        cyl(g, x, y, z, 0.62, 35.4, 6, steel, steel, 0.3);
        box(g, x, y + 33.2, z, 1.4, 0.3, 5.6, a, dark);   // (the platform)
        box(g, x + fx * 0.5, y + 33.5, z + fz * 0.5, 0.5, 2.8, 5.2, a, dark, dark);   // (the frame of the lamps)
        const hx = 2.5, A = [x + fx * 0.78 - fz * hx, y + 33.7, z + fz * 0.78 + fx * hx], B = [x + fx * 0.78 + fz * hx, y + 33.7, z + fz * 0.78 - fx * hx];
        g.quadO(A, B, [B[0], y + 36.1, B[2]], [A[0], y + 36.1, A[2]], lamp, [x, y + 35, z]);   // (the lamps' face, towards the ice)
        st.masts++;
      }
      // the rink's details (shapes only, no letters): the boards round the ice, the lanes painted on the 400 m oval, the railing round the
      // deck where it looks over the square, the rows of seats on the stands' tops (docs/proge/medeu.md, Približki)
      {
        const off = (R, d) => {   // (the ring R moved d m inwards (d < 0: outwards), its corners mitred)
          const sd = area(R) > 0 ? 1 : -1, n = R.length, nm = [];
          for (let i = 0; i < n; i++) { const [ax, az] = R[i], [bx, bz] = R[(i + 1) % n], l = Math.hypot(bx - ax, bz - az) || 1; nm.push([-(bz - az) / l * sd, (bx - ax) / l * sd]); }
          return R.map(([x, z], i) => { const a = nm[(i + n - 1) % n], b = nm[i], ml = Math.hypot(a[0] + b[0], a[1] + b[1]) || 1, mx = (a[0] + b[0]) / ml, mz = (a[1] + b[1]) / ml, k = d / Math.max(0.5, mx * b[0] + mz * b[1]); return [x + mx * k, z + mz * k]; });
        };
        const yI = yB + 12, oval = RINK.find(p => RINK_COL[p[3]] === '#89c9f0'), HOLE = ringOf(oval[5][0]), stands = RINK.filter(p => (p[0] === 18 || p[0] === 19) && !p[1]).map(p => ({ h: p[0], R: ringOf(p[4]) }));
        const inStand = (x, z) => stands.some(q => inPoly(q.R, x, z));
        // the boards: 1.1 m, white, a blue band along the top; round the outside of the oval and round the infield (both faces)
        const white = [0.93, 0.94, 0.95], band = [0.16, 0.36, 0.7];
        st.boards = 0;
        for (const R of [ICE, HOLE]) for (let i = 0; i < R.length; i++) {
          const [ax, az] = R[i], [bx, bz] = R[(i + 1) % R.length], l = Math.hypot(bx - ax, bz - az); if (l < 0.05) continue;
          const g = scen.get((ax + bx) / 2, (az + bz) / 2), nx = -(bz - az) / l, nz = (bx - ax) / l;
          for (const e of [-1, 1]) { const ins = [(ax + bx) / 2 + nx * e, yI + 0.5, (az + bz) / 2 + nz * e];
            g.quadO([ax, yI, az], [bx, yI, bz], [bx, yI + 0.95, bz], [ax, yI + 0.95, az], white, ins);
            g.quadO([ax, yI + 0.95, az], [bx, yI + 0.95, bz], [bx, yI + 1.1, bz], [ax, yI + 1.1, az], band, ins); }
          st.boards++;
        }
        // the lanes (the map has none; a 400 m oval's: two lanes of 4 m from the outer boards, the warm-up lane inside them): a red line
        // between the two lanes, a blue one along the inner lane's edge, 0.25 m wide, on the ice
        st.lanes = 0;
        for (const [d, col] of [[4, [0.78, 0.2, 0.2]], [8, [0.2, 0.36, 0.72]]]) {
          const A = off(ICE, d - 0.125), B = off(ICE, d + 0.125);
          for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length, g = scen.get(A[i][0], A[i][1]), y = yI + 0.02;
            g.quadUp([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], y, B[j][1]], [B[i][0], y, B[i][1]], [col, col, col, col]); st.lanes++; }
        }
        // the deck's railing, where the deck's edge looks over the square (not where a stand rises behind it): steel posts every ~4 m, two rails
        const steelR = [0.62, 0.64, 0.66], DR = off(D, 0.3);
        st.rails = 0;
        for (let i = 0; i < DR.length; i++) {
          const [ax, az] = DR[i], [bx, bz] = DR[(i + 1) % DR.length], l = Math.hypot(bx - ax, bz - az); if (l < 0.5) continue;
          const mx = (ax + bx) / 2, mz = (az + bz) / 2, ox = mx + (D[i][0] - DR[i][0]) * 5, oz = mz + (D[i][1] - DR[i][1]) * 5;   // (1.5 m outside the deck's edge)
          if (inStand(ox, oz) || inPoly(ICE, mx, mz)) continue;
          const g = scen.get(mx, mz), a = Math.atan2(bz - az, bx - ax), np = Math.max(1, Math.round(l / 4));
          for (let q = 0; q <= np; q++) { const t = q / np; box(g, lerp(ax, bx, t), yI, lerp(az, bz, t), 0.07, 1.1, 0.07, a, steelR); }
          for (const h of [0.5, 1.05]) { const ins = [mx - (ox - mx), yI, mz - (oz - mz)];
            g.quadO([ax, yI + h, az], [bx, yI + h, bz], [bx, yI + h + 0.06, bz], [ax, yI + h + 0.06, az], steelR, ins);
            g.quadO([ax, yI + h, az], [bx, yI + h, bz], [bx, yI + h + 0.06, bz], [ax, yI + h + 0.06, az], steelR, [ox, yI, oz]); }
          st.rails++;
        }
        // the rows of seats on the stands' tops: rings round the oval every 0.9 m, a darker stripe where one runs over a stand
        const seat = [0.42, 0.44, 0.47];
        st.rows = 0;
        for (let d = -2; d > -48; d -= 0.9) {
          const A = off(ICE, d), B = off(ICE, d + 0.35);
          for (let i = 0; i < A.length; i++) {
            const j = (i + 1) % A.length, mx = (A[i][0] + A[j][0]) / 2, mz = (A[i][1] + A[j][1]) / 2;
            const p = stands.find(q => inPoly(q.R, mx, mz)); if (!p || !inPoly(p.R, A[i][0], A[i][1]) || !inPoly(p.R, A[j][0], A[j][1])) continue;
            const y = yB + p.h + 0.03, g = scen.get(mx, mz);
            g.quadUp([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], y, B[j][1]], [B[i][0], y, B[i][1]], [seat, seat, seat, seat]); st.rows++;
          }
        }
      }
      // the flagpole by the west stand: a white pole, the flag sky blue with a golden disc (a flag, not anyone's badge)
      { const [x, z] = FLAG, y = G(x, z), g = scen.get(x, z), sky = [0.0, 0.66, 0.78], sun = [0.98, 0.8, 0.12];
        cyl(g, x, y - 0.3, z, 0.12, 20.3, 6, [0.92, 0.92, 0.92], [0.92, 0.92, 0.92], 0.07);
        const P0 = [x, y + 19.6, z], P1 = [x + 3.6, y + 19.6, z + 0.6], P2 = [x + 3.6, y + 17.7, z + 0.6], P3 = [x, y + 17.7, z];
        g.quadO(P0, P1, P2, P3, sky, [x + 1.6, y + 18.6, z - 1]); g.quadO(P0, P1, P2, P3, sky, [x + 1.6, y + 18.6, z + 2]);
        for (const s of [-1, 1]) for (let k = 0; k < 8; k++) { const a0 = k / 8 * TAU, a1 = (k + 1) / 8 * TAU, cx = x + 1.8, cy = y + 18.65, cz = z + 0.3 + s * 0.03, r = 0.42;
          g.triO([cx, cy, cz], [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r, cz + Math.cos(a0) * r / 6], [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r, cz + Math.cos(a1) * r / 6], sun, [cx, cy, cz - s]); } }
      out.marks.rink = RINK_C.slice(); out.marks.masts = MASTS.length;
    }
    const kapa = (x, z, v) => { const k = v * (0.86 + 0.16 * rpHash(Math.round(x), Math.round(z))); return [k * 1.02, k, k * 0.95]; };   // (each cast piece of a wall's top a little its own: old concrete)
    // one step of a stepped spillway (27. 12.): cast in panels some 4 m wide and 1.5 m high, each a little its own shade, dark and damp towards the ground, a lip with its shadow line round the top
    const tier = (g, x, y0, z, L, H, W, ang, col) => { const c = Math.cos(ang), s = Math.sin(ang), n = Math.max(1, Math.round(W / 4)), m = Math.max(1, Math.round((H - 0.5) / 1.5)), h = (H - 0.5) / m, w = W / n;
      for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const v = (i + 0.5) * w - W / 2, k = (0.74 + 0.36 * rpHash(Math.round(x) + i, Math.round(z) + j * 7)) * (0.72 + 0.28 * Math.min(1, (j + 0.5) * h / 3.5));
        box(g, x - s * v, y0 + j * h, z + c * v, L - ((i + j) % 2 ? 0.08 : 0), h, w, ang, [col[0] * k, col[1] * k, col[2] * k * 0.98], [0.3, 0.3, 0.28], true); }
      box(g, x, y0 + H - 0.5, z, L - 0.3, 0.14, W - 0.3, ang, [0.25, 0.25, 0.24], null, true); box(g, x, y0 + H - 0.36, z, L + 0.16, 0.36, W + 0.24, ang, col, kapa(x, z, 0.6)); };
    // the open pavilions (building=roof: the viewing shelters by the road below the dam and on its crest, the bus shelter in the gorge): a
    // concrete floor, steel posts, a low gable roof of painted sheet metal
    for (const b of own) {
      const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v];
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const [x, z] = at(u, v), y = G(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const con = vary([0.66, 0.65, 0.62], RL, 0.05);
      if (b.what === 'roof') {
        box(g, b.x, lo - 0.5, b.z, b.L, hi - lo + 0.62, b.W, b.ang, con, [0.6, 0.59, 0.56]);
        const nu = b.L > 12 ? 4 : 2, rf = LOOK.roofs[Math.floor(rpHash(Math.round(b.x), 17) * LOOK.roofs.length)];
        for (let q = 0; q < nu; q++) for (const f of [-1, 1]) { const [x, z] = at((q / (nu - 1) - 0.5) * (b.L - 0.6), f * (b.W / 2 - 0.3)); box(g, x, hi, z, 0.16, 2.7, 0.16, b.ang, [0.32, 0.33, 0.35]); }
        box(g, b.x, hi + 2.62, b.z, b.L + 0.2, 0.18, b.W + 0.2, b.ang, [0.34, 0.34, 0.35]);   // (the eaves)
        gable(g, b.x, hi + 2.78, b.z, b.L + 0.9, b.W + 0.9, Math.min(b.W, 7) * 0.22, b.ang, rf, [0.34, 0.34, 0.35]);
        st.pavilions++;
      } else if (b.what === 'tower') {   // the tower spillway: a square concrete tower with a slit down each face, a parapet round its top
        const H = 16;
        box(g, b.x, lo - 1, b.z, b.L, H + 1 + hi - lo, b.W, b.ang, con, [0.6, 0.59, 0.56]);
        for (const [u, v, rot] of [[b.L / 2 + 0.03, 0, b.ang], [-b.L / 2 - 0.03, 0, b.ang], [0, b.W / 2 + 0.03, b.ang + Math.PI / 2], [0, -b.W / 2 - 0.03, b.ang + Math.PI / 2]]) {
          const [x, z] = at(u, v); box(g, x, lo + 1.2, z, 0.08, H + hi - lo - 2.5, 0.9, rot, [0.12, 0.12, 0.13]); }
        box(g, b.x, hi + H, b.z, b.L + 0.6, 0.9, b.W + 0.6, b.ang, [0.6, 0.59, 0.56]);
        st.spillways++;
      } else if (b.what === 'tiers') {   // the stepped spillways: three concrete steps along their length, the highest uphill
        const n = 3; for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * b.L / n, [x, z] = at(u, 0), y = G(x, z), [x1, z1] = at(-b.L / 2, 0), up = G(x1, z1) > G(...at(b.L / 2, 0)) ? n - 1 - q : q;
          tier(g, x, Math.min(y, lo) - 1, z, b.L / n + 0.05, 2.2 + up * 2.6 + (y - Math.min(y, lo)), b.W, b.ang, vary(con, RL, 0.03)); }
        st.spillways++;
      } else if (b.what === 'chute') {   // the sloping spillway: a concrete channel down the slope between two walls
        const [x0, z0] = at(-b.L / 2, 0), [x1, z1] = at(b.L / 2, 0), y0 = G(x0, z0), y1 = G(x1, z1);
        for (const f of [-1, 1]) { const A = at(-b.L / 2, f * b.W / 2), B = at(b.L / 2, f * b.W / 2), o = f * 0.25, Q = [[A[0], y0 - 0.5, A[1]], [B[0], y1 - 0.5, B[1]], [B[0], y1 + 1.6, B[1]], [A[0], y0 + 1.6, A[1]]];
          for (const e of [-1, 1]) g.quadO(Q[0], Q[1], Q[2], Q[3], e > 0 ? con : [0.56, 0.55, 0.52], [(A[0] + B[0]) / 2 - s * e * f, (y0 + y1) / 2, (A[1] + B[1]) / 2 + c * e * f]);   // (both faces of the wall)
          g.quadO([A[0], y0 + 1.6, A[1]], [B[0], y1 + 1.6, B[1]], [B[0] - s * o * 2, y1 + 1.6, B[1] + c * o * 2], [A[0] - s * o * 2, y0 + 1.6, A[1] + c * o * 2], [0.6, 0.59, 0.56], [b.x, (y0 + y1) / 2 - 3, b.z]); }
        { const A = at(-b.L / 2, -b.W / 2), B = at(b.L / 2, -b.W / 2), C = at(b.L / 2, b.W / 2), D = at(-b.L / 2, b.W / 2);
          g.quadUp([A[0], y0 + 0.05, A[1]], [B[0], y1 + 0.05, B[1]], [C[0], y1 + 0.05, C[1]], [D[0], y0 + 0.05, D[1]], [[0.52, 0.51, 0.49], [0.52, 0.51, 0.49], [0.52, 0.51, 0.49], [0.52, 0.51, 0.49]]); }
        st.spillways++;
      } else if (b.what === 'mushrooms') {   // the bus stop's shelters: concrete mushrooms, a white stem under a brown cap
        for (let q = 0; q < 3; q++) { const [x, z] = at((q - 1) * b.L * 0.33, (q === 1 ? 0.8 : -0.6)), y = G(x, z), r = q === 1 ? 2.5 : 2.1, hh = q === 1 ? 2.9 : 2.5;
          cyl(g, x, y - 0.3, z, 0.42, hh + 0.3, 8, [0.9, 0.88, 0.82], [0.9, 0.88, 0.82], 0.3);
          cyl(g, x, y + hh - 0.05, z, r, 0.2, 10, [0.86, 0.82, 0.72], [0.86, 0.82, 0.72], r * 1.02);
          cone(g, x, y + hh + 0.15, z, r * 1.02, r * 0.5, 10, [0.52, 0.31, 0.18], [0.62, 0.4, 0.24], q * 0.4); }
        out.marks.mushrooms = [b.x, b.z];
      }
    }
    // the monuments: shapes only, no letters
    for (const [x, z, what] of mon) {
      if (vrDist(x, z) > 300) continue; const g = scen.get(x, z), y = G(x, z), gran = [0.36, 0.35, 0.36];
      if (what === 'climber') {   // a stepped plinth of granite; on it a tall figure of brushed steel, leaning into the slope, an ice axe raised
        box(g, x, y - 0.4, z, 2.6, 0.9, 2.6, 0.3, gran); box(g, x, y + 0.5, z, 1.7, 0.7, 1.7, 0.3, [0.42, 0.41, 0.42]);
        const sv = [0.66, 0.68, 0.7], b0 = y + 1.2; ouRod(g, [x - 0.2, b0, z], [x, b0 + 2.2, z + 0.25], 0.28, sv, 6); ouRod(g, [x + 0.25, b0, z + 0.1], [x, b0 + 2.2, z + 0.25], 0.26, sv, 6);
        ouRod(g, [x, b0 + 2.1, z + 0.25], [x + 0.1, b0 + 3.5, z + 0.6], 0.42, sv, 7); ico(g, x + 0.12, b0 + 3.85, z + 0.7, 0.3, 1.1, sv, RL, 0);
        ouRod(g, [x + 0.2, b0 + 3.3, z + 0.6], [x + 0.6, b0 + 4.4, z + 1.0], 0.1, sv, 5); ouRod(g, [x + 0.6, b0 + 4.4, z + 1.0], [x + 0.85, b0 + 4.0, z + 1.2], 0.06, sv, 4);
      } else if (what === 'bears') {   // a bear and her cub of dark bronze on a low stone
        box(g, x, y - 0.3, z, 3.2, 0.6, 2.0, 0.6, gran); const br = [0.32, 0.24, 0.15];
        ico(g, x - 0.3, y + 1.0, z, 0.8, 0.85, br, RL, 0.1); ico(g, x + 0.45, y + 1.35, z + 0.25, 0.36, 1.0, br, RL, 0.1);
        ico(g, x + 0.9, y + 0.6, z - 0.4, 0.38, 0.85, br, RL, 0.1); ico(g, x + 1.15, y + 0.85, z - 0.25, 0.2, 1.0, br, RL, 0.1);
      } else {   // the memorial stone of the mudflow: a dark granite slab on a step, a pale plaque without words
        box(g, x, y - 0.3, z, 2.2, 0.5, 1.4, 0.4, [0.52, 0.51, 0.49]); box(g, x, y + 0.2, z, 1.3, 2.1, 0.45, 0.4, gran);
        box(g, x + Math.sin(0.4) * 0.24, y + 1.0, z + Math.cos(0.4) * 0.24, 0.8, 0.55, 0.04, 0.4, [0.7, 0.66, 0.52]);
      }
      st.monuments++;
    }
    // the gondola's cabins: on both ropes (as world-prelaz.js hangs them: 4.2 m either side of the line, the pylons' heights, the sag), every
    // ~70 m where they are in sight of the road: a small red cabin with its window band, its hanger up to the grip on the rope
    {
      const red = [0.78, 0.15, 0.13], glass = [0.16, 0.2, 0.25], grey = [0.5, 0.52, 0.54];
      // near the road (27. 12.): a rounded shell of rings [below the rope, half its length, half its width, the colour up to the next ring], cut corners, window posts, a door's leaves on either side, a bent arm and its grip
      const RG = [[4.98, 0.72, 0.62, [0.3, 0.31, 0.33]], [4.8, 0.95, 0.84, red], [4.12, 1.03, 0.92, glass], [3.2, 0.97, 0.86, red], [2.92, 0.86, 0.76, [0.82, 0.82, 0.8]], [2.66, 0.5, 0.42, null]], tint = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
      const kabina = (g, x, y, z, ang) => { const c = Math.cos(ang), s = Math.sin(ang), at = (u, v, h) => [x + c * u - s * v, y - h, z + s * u + c * v], In = at(0, 0, 3.9);
        const ring = ([h, a, b], o) => { const e = 0.24, A = a + o, B = b + o; return [[A, -B + e], [A, B - e], [A - e, B], [-A + e, B], [-A, B - e], [-A, -B + e], [-A + e, -B], [A - e, -B]].map(([u, v]) => at(u, v, h)); };
        RG.forEach((r, k) => { const P = ring(r, 0); if (!r[3]) { for (let j = 1; j < 7; j++) g.triO(P[0], P[j], P[j + 1], [0.74, 0.74, 0.72], In); return; } const Q = ring(RG[k + 1], 0);
          for (let j = 0; j < 8; j++) g.quadO(P[j], P[(j + 1) % 8], Q[(j + 1) % 8], Q[j], j % 2 && r[3] === glass ? red : r[3], In); });   // (the cut corners by the windows: the shell's own posts)
        for (const f of [-1, 1]) { for (const u of [-0.34, 0, 0.34]) { const w = u ? 0.035 : 0.02, h1 = u ? 4.12 : 4.78, b1 = u ? 0.93 : 0.86; g.quadO(at(u - w, f * b1, h1), at(u + w, f * b1, h1), at(u + w, f * 0.875, 3.2), at(u - w, f * 0.875, 3.2), u ? red : tint(red, 0.45), In); }
          g.quadO(at(f * 1.035, -0.03, 4.12), at(f * 1.035, 0.03, 4.12), at(f * 0.98, 0.03, 3.2), at(f * 0.98, -0.03, 3.2), red, In); }
        ouRod(g, at(0, 0, 2.7), at(0, 0.34, 1.9), 0.06, grey, 5); ouRod(g, at(0, 0.34, 1.9), at(0, 0.34, 0.5), 0.06, grey, 5); ouRod(g, at(0, 0.34, 0.5), at(0, 0, 0.06), 0.06, grey, 5); box(g, x, y - 0.14, z, 0.75, 0.24, 0.2, ang, [0.36, 0.37, 0.39]); };
      for (const cb of T.def.cables || []) {
        const p = cb.p, n = p.length / 2, pts = []; for (let k = 0; k < n; k++) pts.push([p[2 * k], p[2 * k + 1]]);
        const dir = (k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
        const H = (k) => (k === 0 || k === n - 1 ? 9 : 18 + 6 * rpHash(k, 91));
        const top = pts.map(([x, z], k) => { const [dx, dz] = dir(k); return [x, vrFar(x, z) + H(k), z, dx, dz]; });
        for (const f of [-1, 1]) for (let k = 0; k + 1 < n; k++) {
          const A = top[k], B = top[k + 1], o = 4.2 * f, ax = A[0] - A[4] * o, az = A[2] + A[3] * o, bx = B[0] - B[4] * o, bz = B[2] + B[3] * o, span = Math.hypot(bx - ax, bz - az);
          const m = Math.max(1, Math.round(span / 70)), ang = Math.atan2(bz - az, bx - ax);
          for (let q = 0; q < m; q++) {
            const t = (q + 0.3 + 0.4 * rpHash(k * 7 + q, f > 0 ? 3 : 5)) / m, x = lerp(ax, bx, t), z = lerp(az, bz, t), y = lerp(A[1], B[1], t) - span * 0.035 * 4 * t * (1 - t);
            if (vrDist(x, z) > LOD.cap(700) || y - G(x, z) < 6) continue;
            const g = scen.get(x, z);
            if (vrDist(x, z) < 220) kabina(g, x, y, z, ang);
            else { ouRod(g, [x, y, z], [x, y - 2.6, z], 0.06, grey, 4); box(g, x, y - 4.9, z, 2.0, 2.3, 1.8, ang, red, [0.86, 0.86, 0.84]); box(g, x, y - 4.15, z, 2.04, 0.9, 1.84, ang, glass, null, true); }
            st.cabins++;
          }
        }
      }
    }
    // the great staircase up the dam's face: every flight with as many steps as the map counts on it, each one a concrete slab the flight's
    // length over that count deep, STAIR_W wide, its tread on the ground at its upper edge (none where the road runs: its crossing at the crest)
    {
      const con = [0.6, 0.59, 0.56], tread = [0.66, 0.65, 0.62], walk = [0.5, 0.49, 0.47];
      const along = (a) => { const seg = []; let L = 0; for (let i = 0; i + 3 < a.length; i += 2) { const l = Math.hypot(a[i + 2] - a[i], a[i + 3] - a[i + 1]); seg.push([a[i], a[i + 1], a[i + 2], a[i + 3], L, l]); L += l; }
        return { L, at: (s) => { const q = seg.find(e => s <= e[4] + e[5]) || seg[seg.length - 1], t = clamp((s - q[4]) / (q[5] || 1), 0, 1); return [lerp(q[0], q[2], t), lerp(q[1], q[3], t), (q[2] - q[0]) / (q[5] || 1), (q[3] - q[1]) / (q[5] || 1)]; } }; };
      const onRoad = (x, z, m) => { const v = vrNear(x, z); return v.i >= 0 && v.dd < m; };
      st.steps = 0; st.landings = 0;
      for (const f of STAIR) {
        const n = f[0], pl = along(f.slice(1));
        if (n > 0) for (let k = 0; k < n; k++) {
          const r = pl.L / n, [x, z, dx, dz] = pl.at((k + 0.5) * r), [ux, uz] = pl.at((k + 1) * r);
          if (onRoad(x, z, 0.8)) continue;
          const y = G(ux, uz) + 0.04; box(scen.get(x, z), x, y - 0.7, z, r + 0.02, 0.7, STAIR_W, Math.atan2(dz, dx), vary(con, RL, 0.02), tread, true); st.steps++;
        }
        // the landing at the flight's foot (where two flights meet, or a rest spot's footway leaves it): a level slab a little wider
        const [x, z, dx, dz] = pl.at(0); if (!onRoad(x, z, 1.5)) { box(scen.get(x, z), x, G(x, z) - 0.5, z, 1.4, 0.56, STAIR_W + 0.6, Math.atan2(dz, dx), con, walk, true); st.landings++; }
      }
      // the rest spots: a short concrete footway out of the stair to a paved square; a bench (a plain seat with a backrest, facing the stair)
      // where the map has one
      st.rests = 0;
      for (const [sx, sz, ex, ez, bench, own] of REST) {
        const L = Math.hypot(ex - sx, ez - sz), ux = (ex - sx) / L, uz = (ez - sz) / L, a = Math.atan2(uz, ux), g = scen.get(ex, ez), y = G(ex, ez);
        if (!own && L > STAIR_W / 2 + 0.5) { const x0 = sx + ux * STAIR_W / 2, z0 = sz + uz * STAIR_W / 2, x1 = ex - ux * 1.2, z1 = ez - uz * 1.2, w = 0.8, nx = -uz * w, nz = ux * w;
          g.quadO([x0 + nx, G(x0 + nx, z0 + nz) + 0.06, z0 + nz], [x1 + nx, G(x1 + nx, z1 + nz) + 0.06, z1 + nz], [x1 - nx, G(x1 - nx, z1 - nz) + 0.06, z1 - nz], [x0 - nx, G(x0 - nx, z0 - nz) + 0.06, z0 - nz], walk, [(x0 + x1) / 2, y - 2, (z0 + z1) / 2]); }
        box(g, ex, y - 0.4, ez, 2.6, 0.47, 2.6, a, con, walk, true);
        if (bench) {   // (its legs, its seat, its backrest on the side away from the stair)
          const bx = ex + ux * 0.7, bz = ez + uz * 0.7, wood = [0.48, 0.34, 0.2], iron = [0.3, 0.3, 0.31], ba = a + Math.PI / 2;
          for (const e of [-0.7, 0.7]) box(g, bx - uz * e, y + 0.06, bz + ux * e, 0.4, 0.38, 0.06, a, iron);
          box(g, bx, y + 0.44, bz, 1.7, 0.06, 0.42, ba, wood); box(g, bx + ux * 0.22, y + 0.5, bz + uz * 0.22, 1.7, 0.42, 0.05, ba, wood);
        }
        st.rests++;
      }
      // the street lamp by the stair: a slim grey pole, its lantern
      for (const [x, z] of LAMP) { const g = scen.get(x, z), y = G(x, z); ouRod(g, [x, y, z], [x, y + 5.5, z], 0.07, [0.42, 0.43, 0.45], 5); box(g, x, y + 5.4, z, 0.5, 0.25, 0.3, 0, [0.42, 0.43, 0.45], [0.9, 0.88, 0.78]); }
      // a piece of a wall th thick between two points, its foot and its top at each of them from at(x, z): the next piece goes on where it ends (a level box to a piece made steps)
      const zid = (g, x0, z0, x1, z1, L, th, c, top, at) => { const nx = -(z1 - z0) / L * th / 2, nz = (x1 - x0) / L * th / 2, ex = (x1 - x0) / L * 0.03, ez = (z1 - z0) / L * 0.03, A = at(x0, z0), B = at(x1, z1), mid = [(x0 + x1) / 2, (A[0] + A[1] + B[0] + B[1]) / 4, (z0 + z1) / 2];
        const P = (e, k, y) => e ? [x1 + ex + nx * k, y, z1 + ez + nz * k] : [x0 - ex + nx * k, y, z0 - ez + nz * k];
        for (const k of [-1, 1]) g.quadO(P(0, k, A[0]), P(1, k, B[0]), P(1, k, B[1]), P(0, k, A[1]), c, mid);
        g.quadO(P(0, -1, A[1]), P(1, -1, B[1]), P(1, 1, B[1]), P(0, 1, A[1]), top, mid);
        g.quadO(P(0, -1, A[0]), P(0, 1, A[0]), P(0, 1, A[1]), P(0, -1, A[1]), c, mid); g.quadO(P(1, -1, B[0]), P(1, 1, B[0]), P(1, 1, B[1]), P(1, -1, B[1]), c, mid); };
      // the terraces at the dam's foot: the retaining walls of concrete, 0.5 m thick, from below the low side's ground to above the high side's
      // (the map gives no heights: at least 1.4 m over the low side, docs/proge/medeu.md), cut in pieces of up to 4 m that follow the ground
      st.walls = 0;
      for (const w of RWALL) for (const [x0, z0, x1, z1, L, a] of pieces(w, 4)) {
        const x = (x0 + x1) / 2, z = (z0 + z1) / 2, nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
        if (onRoad(x, z, 0.5)) continue;
        zid(scen.get(x, z), x0, z0, x1, z1, L, 0.5, vary(con, RL, 0.03), kapa(x, z, 0.61), (px, pz) => { const lo = G(px + nx * 1.5, pz + nz * 1.5), hi = G(px - nx * 1.5, pz - nz * 1.5); return [Math.min(lo, hi) - 0.3, Math.max(hi + 0.4, lo + 1.4)]; }); st.walls++;
      }
      // the dam's crest: a parapet of concrete along its downstream edge (0.5 m thick, 1.0 m over the crest: the map gives no heights, a guess,
      // docs/proge/medeu.md), round the notches of the balconies; none in the pavilions, at the stair's head or where the road crosses the edge
      st.parapet = 0;
      const inOwn = (x, z) => own.some(b => { if (b.what !== 'roof') return false; const c = Math.cos(b.ang), s = Math.sin(b.ang), u = (x - b.x) * c + (z - b.z) * s, v = -(x - b.x) * s + (z - b.z) * c;
        return Math.abs(u) < b.L / 2 + 0.6 && Math.abs(v) < b.W / 2 + 0.6; });
      const atStair = (x, z) => STAIR.some(f => pieces(f.slice(1), 4).some(([ax, az, bx, bz]) => Math.hypot(x - (ax + bx) / 2, z - (az + bz) / 2) < STAIR_W / 2 + 2.4));
      for (const [x0, z0, x1, z1, L, a] of pieces(DAM_N, 4)) {
        const x = (x0 + x1) / 2, z = (z0 + z1) / 2, nx = -(z1 - z0) / L, nz = (x1 - x0) / L;
        if (onRoad(x0, z0, 2.5) || onRoad(x1, z1, 2.5) || inOwn(x, z) || atStair(x, z)) continue;
        zid(scen.get(x, z), x0, z0, x1, z1, L, 0.5, vary(con, RL, 0.02), kapa(x, z, 0.66), (px, pz) => { const lo = G(px + nx * 1.2, pz + nz * 1.2), hi = G(px - nx * 1.2, pz - nz * 1.2), g0 = G(px, pz); return [Math.min(lo, hi, g0) - 0.3, Math.max(hi, g0) + 1.0]; }); st.parapet++;   // (the normal to the left of east to west: downstream)
      }
      out.marks.dam = st.parapet;
      // the two asphalt footways along the terraces (4 m, as the map has them): a ribbon on the ground
      st.berms = 0;
      const asph = [0.33, 0.33, 0.34];
      for (const b of BERM) for (const [x0, z0, x1, z1, L] of pieces(b, 3)) {
        const nx = -(z1 - z0) / L * 2, nz = (x1 - x0) / L * 2, h = (x, z) => G(x, z) + 0.08;
        if (onRoad((x0 + x1) / 2, (z0 + z1) / 2, 0.5)) continue;
        scen.get((x0 + x1) / 2, (z0 + z1) / 2).quadO([x0 + nx, h(x0 + nx, z0 + nz), z0 + nz], [x1 + nx, h(x1 + nx, z1 + nz), z1 + nz], [x1 - nx, h(x1 - nx, z1 - nz), z1 - nz], [x0 - nx, h(x0 - nx, z0 - nz), z0 - nz],
          asph, [(x0 + x1) / 2, G(x0, z0) - 2, (z0 + z1) / 2]); st.berms++;
      }
    }
    // the houses' plaster light and neutral: the shared builder's ochre, peach and timber ones (blue to red under 0.8; its red roofs are under 0.42) made off-white
    st.plaster = 0; for (const b of houses) { if (b.kind === 1) continue; const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), PV = g.P, CV = g.C;
      for (let k = 0; k < PV.length; k += 3) { const dx = PV[k] - b.x, dz = PV[k + 2] - b.z; if (Math.abs(c * dx + s * dz) > b.L / 2 + 0.01 || Math.abs(c * dz - s * dx) > b.W / 2 + 0.01) continue;
        const q = CV[k + 2] / CV[k]; if (!(q > 0.42 && q < 0.8)) continue; const v = (0.3 * CV[k] + 0.6 * CV[k + 1] + 0.1 * CV[k + 2]) * (q < 0.58 ? 1.95 : 1.18); CV[k] = v * 1.02; CV[k + 1] = v; CV[k + 2] = v * 0.93; st.plaster++; } }
    deck(scen, st);
    // the water (WATER): a ribbon on the ground along the map's lines in def.streams (their corners rounded: under ~2 m off the map's line), only what lies wholly past the
    // road's room (or under the bridge, the bed dug there: BED) and within 260 m of it; elsewhere the ground is not dug (the shared builder puts rails by the drop beside the
    // road: they stay as they are); a culvert's or the dam's tunnel's line not drawn. A strip of wet stones along either bank; where the road's room cuts it off, the
    // concrete head of a pipe (ours: the map has the culverts, not their shape); boulders in the bed (ours)
    if (T.def.streams && TEX && TEX.water) { const pos = [], br = [], uv = [], idx = [], BANK = 0.9; st.water = 0; st.heads = 0; st.boulders = 0;
      const past = (x, z) => { const n = vrNear(x, z); return n.i < 0 ? 99 : Math.abs(n.lat) - (n.lat >= 0 ? T.br[n.i] : T.bl[n.i]); };
      for (const [k, hw] of WATER) { const q = T.def.streams[k].p, m = Math.max(2, Math.ceil(hw / 1.5)), tw = hw + BANK; let pts = [], prev = -1, al = 0;
        for (let j = 0; j + 3 < q.length; j += 2) { const n = Math.max(1, Math.ceil(Math.hypot(q[j + 2] - q[j], q[j + 3] - q[j + 1]) / 3)); for (let i = j ? 1 : 0; i <= n; i++) pts.push([q[j] + (q[j + 2] - q[j]) * i / n, q[j + 1] + (q[j + 3] - q[j + 1]) * i / n]); }
        for (let t = 0; t < 2; t++) pts = pts.map((c, i) => { const r = Math.min(2, i, pts.length - 1 - i); let x = 0, z = 0; for (let j = -r; j <= r; j++) { x += pts[i + j][0]; z += pts[i + j][1]; } return [x / (2 * r + 1), z / (2 * r + 1)]; });
        // (where the ground falls over an edge, five rows for one: a 3 m long piece would cut through the edge and the water would be lost in the ground)
        pts = pts.flatMap((c, i) => { const e = pts[i + 1]; if (!e || Math.abs(G(e[0], e[1]) - G(c[0], c[1])) < 2 || vrDist(c[0], c[1]) > 260) return [c]; return [0, 1, 2, 3, 4].map((j) => { const o = [c[0] + (e[0] - c[0]) * j / 5, c[1] + (e[1] - c[1]) * j / 5]; o.vmes = j > 0; return o; }); });
        const rows = pts.map(([x, z], i) => { if (i) al += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]); if (vrDist(x, z) > 260 || API.vrWater(x, z).e > -2) return null;
          const e = pts[Math.min(pts.length - 1, i + 2)], b = pts[Math.max(0, i - 2)], l = Math.hypot(e[0] - b[0], e[1] - b[1]) || 1, nx = -(e[1] - b[1]) / l, nz = (e[0] - b[0]) / l;
          for (let u = -m; u <= m; u++) if (past(x + nx * hw * u / m, z + nz * hw * u / m) < 1.95 && !naMostu(x, z)) return null;
          return [x, z, nx, nz, clamp((Math.abs(G(e[0], e[1]) - G(b[0], b[1])) / l - 0.08) / 0.25, 0, 1), al]; });   // (steepness: whiter where it falls; the metres along)
        // (a line that no other river's line runs on from: it ends in the open; and the ribbon a little higher where the ground rises between its rows)
        const prost = (c) => !WATER.some(([k2, h2]) => k2 !== k && h2 > 3 && T.def.streams[k2].p.some((v, i, p) => i % 2 === 0 && Math.hypot(v - c[0], p[i + 1] - c[1]) < 12)), open0 = prost(pts[0]), open1 = prost(pts[pts.length - 1]);
        const vis = (i, ex, ez) => { let up = 0; for (const j of [i - 1, i + 1]) if (rows[j]) { const dx = (rows[j][0] - rows[i][0]), dz = (rows[j][1] - rows[i][1]), a = G(ex, ez), b = G(ex + dx, ez + dz); for (const t of [0.25, 0.5, 0.75]) up = Math.max(up, G(ex + dx * t, ez + dz * t) - a - (b - a) * t); } return Math.min(up, 0.45); };
        const cut = (i) => { const n = hw > 3 ? 6 : 3; let d = n; for (let j = 0; j < n; j++) if ((i - j >= 0 && !rows[i - j]) || (i + j < rows.length ? !rows[i + j] : hw > 3 && open1) || (i - j < 0 && hw > 3 && open0)) { d = j; break; } return hw > 3 ? Math.max(0.12, Math.sqrt(1 - ((n - d) / (n - 1)) ** 2)) : 0.7 + 0.3 * sstep(0, 3, d); };   // (a river's end round, not a straight edge 17 m wide)
        const head = (r, o, w) => { if (hw > 3 || !r || past(o[0], o[1]) > 6) return; const [x, z, nx, nz] = r, L = 2 * w + 1.6, sx = x - o[0], sz = z - o[1], sl = Math.hypot(sx, sz) || 1, ux = sx / sl, uz = sz / sl;
          for (const e of [-1, 1]) if (past(x + nx * e * L / 2, z + nz * e * L / 2) < 1.6) return;
          const y = Math.min(G(x + nx * w, z + nz * w), G(x - nx * w, z - nz * w), G(x, z)), g = scen.get(x, z), an = Math.atan2(nz, nx), y1 = Math.max(G(x, z), G(x - ux, z - uz)) + 0.75, c = vary([0.55, 0.54, 0.51], RL, 0.03);
          box(g, x, y - 0.5, z, L, y1 - y + 0.5, 0.4, an, c, [0.66, 0.65, 0.61], true);
          const rr = Math.min(0.42, w * 0.7), cx = x + ux * 0.215, cz = z + uz * 0.215, cy = y + 0.12 + rr * 0.6, P0 = (a, r0) => [cx + nx * Math.cos(a) * r0, cy + Math.sin(a) * r0, cz + nz * Math.cos(a) * r0], inn = [x, cy, z], DK = [0.09, 0.1, 0.1], RI = [0.5, 0.5, 0.47];
          for (let j = 0; j < 10; j++) { const a0 = j / 10 * Math.PI * 2, a1 = (j + 1) / 10 * Math.PI * 2; g.triO([cx, cy, cz], P0(a0, rr), P0(a1, rr), DK, inn); g.quadO(P0(a0, rr), P0(a1, rr), P0(a1, rr + 0.1), P0(a0, rr + 0.1), RI, inn); } st.heads++; };
        rows.forEach((r, i) => { if (!r) { if (i && rows[i - 1]) head(rows[i - 1], pts[i], hw * cut(i - 1)); prev = -1; return; } if (i && !rows[i - 1]) head(r, pts[i - 1], hw * cut(i));
          const [x, z, nx, nz, f, s] = r, h = tw * cut(i), v0 = pos.length / 3;
          for (let u = -m; u <= m; u++) { const e = h * u / m, ex = x + nx * e, ez = z + nz * e; pos.push(ex, G(ex, ez) + (Math.abs(u) === m ? 0.04 : 0.12) + vis(i, ex, ez), ez); br.push(e, s, f, h); uv.push(ex / 14, -ez / 14); }
          if (prev >= 0) { for (let u = 0; u < 2 * m; u++) idx.push(prev + u, v0 + u + 1, prev + u + 1, prev + u, v0 + u, v0 + u + 1); st.water += 3; }
          prev = v0;
          if (!pts[i].vmes && vrDist(x, z) < 90 && RL() < 0.5) { const e = (RL() * 2 - 1) * (h - 0.5), ex = x + nx * e, ez = z + nz * e, rr = Math.min(0.2 + 0.4 * RL() * RL() + 0.12 * Math.min(1, hw / 4), hw * 0.45), t = 0.5 + 0.14 * RL(); API.ico(scen.get(ex, ez), ex, G(ex, ez) + 0.1 + rr * 0.12, ez, rr, 0.62, [t, t * 0.97, t * 0.91], RL, 0.4); st.boulders++; } }); }
      if (idx.length) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('aBr', new THREE.Float32BufferAttribute(br, 4)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals();
        const w = new THREE.Mesh(geo, potokMat()); w.name = 'brook'; w.receiveShadow = true; w.matrixAutoUpdate = false; w.updateMatrix(); root.add(w); out.dyn.water = TEX.water; } }
    st.trees = nT;
    if (World.ext.medeuDan) st.dan = World.ext.medeuDan({ scen, excluded, out });   // the race day (js/world-medeu-dan.js; on: decision C)
    out.medeu = st;   // (what was built: the tests)
  };

  World.ext.medeu = (scene, tex, opts) => { TEX = tex; const out = API.buildPrelaz(scene, tex, opts, LOOK);
    if (out) out.fogAt = () => { const D = World.dez && World.dez.S, r = D && D.o === out ? D.r : 0; if (out.medeuDez) out.medeuDez.value = r; return 2.4 - 1.2 * r; };   // (the dry, clear air of the late summer: the valley floor, the river and the other side seen from the road, where a grey haze was; in the rain the haze stays close; how much it rains goes to the ground and the granite too: js/world-medeu-resnica.js)
    return out; };
})();
