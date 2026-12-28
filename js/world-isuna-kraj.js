/* ===================================================================================================================================
   WORLD — Isuna, Bhutan: the place itself (dodelava O-28-11, 28. 11. 2026), laid over the gore world js/world-isuna.js builds and the
   roadside js/world-isuna-obcestje.js adds. This track's own builder, not a shared template.
   -----------------------------------------------------------------------------------------------------------------------------------
   How: World.ext.isuna is wrapped (as js/world-isuna-obcestje.js does); while it runs, World.gore.build gets this file's ownHouse
   (every house of def.bld is drawn here, gore keeps its collision block), keepOut (no trees on the terraces, the temple's plot) and extra.
   Drawn:
     the footbridge beside the chain bridge (OSM w452848827, bridge=yes; about 44 m): a cable suspension footbridge, its form assumed (steel
     portals, sagging main cables, a plank deck 1.2 m wide, handrails), lungta along its cables;
     the houses (def.bld, OpenStreetMap; the outline, drawn from the air, is taken for the edge of the roof: the walls stand in by the
     eaves): the Paro valley's farmhouse (research in docs/proge/isuna.md): a stone plinth, the ground floor of whitewashed rammed earth
     with small windows, the upper floor a little wider, with a timber bay of windows (rabsel) on the side facing the road, a painted
     cornice (red-brown) with its row of beam ends, the open loft under a low gable roof of corrugated metal (grey, green, red, blue-
     grey) standing on posts, a small white flag on the ridge of some; small ones (under 45 m²) one storey; two or three storeys by size;
     the storeys, the colour of each roof, the places of the door and the windows are assumed (OSM gives none of them here).
     Houses, temple, chorten and the chain bridge's gatehouses share one material of their own (buildingMat: whitewash, field stones, timber, corrugated sheets by the
     kind in the uv; no picture is read), in one mesh for each 250 m;
     the chorten by the village (OSM w1117014047, building=chorten): stepped white base, a red band, the white dome, gilded spire;
     the village lhakhang (OSM w977067470, building=lhakhang) and Tamchog Lhakhang above the chain bridge (OSM node 4502255223,
     amenity=place_of_worship, buddhist; a node, no outline: 14 × 10 m and two storeys assumed): white walls, the red-ochre band (kemar)
     under the roof, a raised roof lantern and a gilded pinnacle (serto), on a stone terrace;
     prayer flags (not in OSM: placed by the custom at sacred places, an approximation): strings of five-coloured flags (lungta: blue,
     white, red, green, yellow) and tall upright banners on poles (darchor, waving: js/world-zastave.js) by the bridge's car park and along the road there, below
     the temple (white ones, manidar), by the chorten and the lhakhang;
     terraced fields where ESA WorldCover 2021 (10 m, CC BY 4.0) has cropland (class 40), sampled to strips about 8 m × 18 m: on
     a slope level strips along the contours with low grassy banks, on flat ground plots (harvested rice and wheat stubble, ploughed earth, some green).
   Not changed: driving, physics, def.sideRoads, def.hills, js/world-isuna.js, js/world-isuna-obcestje.js.
   Data: © OpenStreetMap contributors, ODbL 1.0; ESA WorldCover 2021 (CC BY 4.0) (README.md, »Zasluge«)
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.isuna !== 'function') return;
  const API = World.api, { box, cyl, clamp, vrGround, vrNear } = API;

  // ---- the data: x east, z south, metres from the start line ----
  const CHORTEN = [-3175.2, 258.6], LHAKHANG = [-3225.5, 314.7];   // (def.bld's own: OSM's building=chorten and building=lhakhang)
  const TAMCHOG = { x: -1421, z: 89, L: 14, W: 10 };               // (OSM node 4502255223; its outline assumed)
  const PARK = [-1419.9, 257.1];                                   // (the car park by the chain bridge: def.pulls)
  const GATE = [-1385.3, 261.2];                                   // (the bridge's near gatehouse, js/world-isuna.js)
  const GATES = [[-1388, 263.4], [-1348.6, 230]];                  // (def.bld's own: the chain bridge's two gatehouses, buildings in OSM too; the landmark draws them)
  const FOOT = [-1377.9, 268.6, -1335.3, 256.6];                    // (the newer footbridge beside it: OSM w452848827, bridge=yes; near end, far end)
  // the cropland strips (ESA WorldCover 2021, class 40): [x west end, x east end, z middle] (18.4 m deep in z), flat
  const CROP = [-3600.3,-3559.1,119.8,-3559.1,-3526.1,119.8,-3616.8,-3575.6,138.2,-3575.6,-3534.4,138.2,-3616.8,-3575.6,156.6,-3575.6,-3550.9,156.6,-3616.8,-3592.1,175,-3443.7,-3402.5,193.5,-3402.5,-3377.8,193.5,-3583.8,-3542.6,211.9,-3542.6,-3526.1,211.9,-3468.5,-3427.3,211.9,-3427.3,-3386,211.9,-3386,-3344.8,211.9,-3344.8,-3303.6,211.9,-3303.6,-3287.2,211.9,-3608.6,-3567.3,230.3,-3567.3,-3534.4,230.3,-3476.7,-3435.5,230.3,-3435.5,-3394.3,230.3,-3394.3,-3353.1,230.3,-3353.1,-3311.9,230.3,-3311.9,-3270.7,230.3,-3592.1,-3567.3,248.8,-3476.7,-3435.5,248.8,-3435.5,-3394.3,248.8,-3394.3,-3353.1,248.8,-3353.1,-3311.9,248.8,-3311.9,-3270.7,248.8,-3616.8,-3575.6,267.2,-3575.6,-3534.4,267.2,-3534.4,-3493.2,267.2,-3493.2,-3452,267.2,-3452,-3410.8,267.2,-3410.8,-3369.6,267.2,-3369.6,-3328.4,267.2,-3328.4,-3287.2,267.2,-3105.9,-3064.6,267.2,-3064.6,-3039.9,267.2,-3616.8,-3575.6,285.6,-3575.6,-3534.4,285.6,-3534.4,-3493.2,285.6,-3493.2,-3452,285.6,-3452,-3410.8,285.6,-3410.8,-3369.6,285.6,-3369.6,-3328.4,285.6,-3105.9,-3064.6,285.6,-3064.6,-3023.4,285.6,-3023.4,-2982.2,285.6,-3616.8,-3575.6,304,-3575.6,-3534.4,304,-3534.4,-3493.2,304,-3493.2,-3452,304,-3452,-3410.8,304,-3410.8,-3369.6,304,-3369.6,-3328.4,304,-3188.3,-3147.1,304,-3147.1,-3105.9,304,-3081.1,-3039.9,304,-3039.9,-2998.7,304,-2998.7,-2957.5,304,-3616.8,-3575.6,322.5,-3575.6,-3534.4,322.5,-3534.4,-3493.2,322.5,-3493.2,-3452,322.5,-3452,-3410.8,322.5,-3410.8,-3369.6,322.5,-3196.5,-3155.3,322.5,-3155.3,-3114.1,322.5,-3114.1,-3097.6,322.5,-3048.2,-3007,322.5,-3007,-2965.8,322.5,-2965.8,-2941,322.5,-3616.8,-3575.6,340.9,-3550.9,-3509.7,340.9,-3509.7,-3468.5,340.9,-3468.5,-3427.3,340.9,-3427.3,-3386,340.9,-3204.7,-3163.5,340.9,-3163.5,-3122.3,340.9,-3122.3,-3089.4,340.9,-3616.8,-3600.3,359.3,-3575.6,-3542.6,359.3,-3534.4,-3493.2,359.3,-3493.2,-3452,359.3,-3452,-3410.8,359.3,-3410.8,-3369.6,359.3,-3369.6,-3353.1,359.3,-3237.7,-3196.5,359.3,-3196.5,-3155.3,359.3,-3155.3,-3114.1,359.3,-3114.1,-3072.9,359.3,-3616.8,-3600.3,377.8,-3592.1,-3550.9,377.8,-3550.9,-3509.7,377.8,-3509.7,-3468.5,377.8,-3468.5,-3427.3,377.8,-3427.3,-3386,377.8,-3386,-3344.8,377.8,-3344.8,-3311.9,377.8,-3295.4,-3254.2,377.8,-3254.2,-3213,377.8,-3213,-3171.8,377.8,-3171.8,-3130.6,377.8,-3130.6,-3089.4,377.8,-3608.6,-3567.3,396.2,-3567.3,-3526.1,396.2,-3526.1,-3484.9,396.2,-3484.9,-3443.7,396.2,-3443.7,-3402.5,396.2,-3402.5,-3361.3,396.2,-3361.3,-3320.1,396.2,-3320.1,-3278.9,396.2,-3278.9,-3237.7,396.2,-3237.7,-3196.5,396.2,-3196.5,-3155.3,396.2,-2743.2,-2710.3,396.2,-3616.8,-3575.6,414.6,-3575.6,-3534.4,414.6,-3534.4,-3493.2,414.6,-3493.2,-3452,414.6,-3452,-3410.8,414.6,-3410.8,-3369.6,414.6,-3369.6,-3328.4,414.6,-3328.4,-3287.2,414.6,-3287.2,-3262.4,414.6,-3229.5,-3196.5,414.6,-2751.5,-2710.3,414.6,-2710.3,-2693.8,414.6,-3616.8,-3575.6,433,-3575.6,-3534.4,433,-3534.4,-3493.2,433,-3493.2,-3452,433,-3452,-3410.8,433,-3410.8,-3369.6,433,-3369.6,-3328.4,433,-3122.3,-3081.1,433,-3081.1,-3064.6,433,-2743.2,-2702,433,-2702,-2685.6,433,-3616.8,-3575.6,451.5,-3575.6,-3534.4,451.5,-3534.4,-3493.2,451.5,-3493.2,-3452,451.5,-3452,-3427.3,451.5,-3122.3,-3081.1,451.5,-3081.1,-3039.9,451.5,-2743.2,-2702,451.5,-2702,-2669.1,451.5,-3616.8,-3575.6,469.9,-3575.6,-3534.4,469.9,-3534.4,-3493.2,469.9,-3493.2,-3476.7,469.9,-3130.6,-3089.4,469.9,-3089.4,-3048.2,469.9,-3048.2,-3023.4,469.9,-2726.8,-2685.6,469.9,-2685.6,-2652.6,469.9,-2471.3,-2430.1,469.9,-2430.1,-2413.6,469.9,-3616.8,-3575.6,488.3,-3575.6,-3534.4,488.3,-3534.4,-3517.9,488.3,-3130.6,-3089.4,488.3,-3089.4,-3048.2,488.3,-3048.2,-3007,488.3,-3007,-2982.2,488.3,-2710.3,-2669.1,488.3,-2652.6,-2619.6,488.3,-2529,-2487.8,488.3,-2487.8,-2446.6,488.3,-2446.6,-2413.6,488.3,-3616.8,-3583.8,506.8,-3114.1,-3072.9,506.8,-3015.2,-2982.2,506.8,-2660.8,-2619.6,506.8,-2619.6,-2578.4,506.8,-2578.4,-2537.2,506.8,-2537.2,-2496,506.8,-2496,-2454.8,506.8,-2454.8,-2413.6,506.8,-3089.4,-3072.9,525.2,-3015.2,-2990.5,525.2,-2644.4,-2603.1,525.2,-2603.1,-2561.9,525.2,-2561.9,-2520.7,525.2,-2520.7,-2479.5,525.2,-2479.5,-2438.3,525.2,-2438.3,-2421.8,525.2,-2627.9,-2586.7,543.6,-2586.7,-2553.7,543.6,-2545.5,-2504.3,543.6,-2504.3,-2463,543.6,-2463,-2446.6,543.6,-2586.7,-2561.9,562,-2545.5,-2504.3,562,-2504.3,-2479.5,562];
  const DEEP = 18.4;

  // ---- colours ----
  const WHITE = [0.93, 0.895, 0.85], STONE = [0.5, 0.48, 0.44], TIMBER = [0.46, 0.28, 0.16], CORNICE = [0.5, 0.2, 0.12], DARK = [0.12, 0.1, 0.09];
  const KEMAR = [0.62, 0.24, 0.12], GOLD = [0.86, 0.66, 0.22], LOFT = [0.18, 0.14, 0.11];
  const ROOFS = [[0.6, 0.62, 0.64], [0.6, 0.62, 0.64], [0.33, 0.405, 0.335], [0.45, 0.235, 0.2], [0.4, 0.46, 0.54]];
  const CHILLI = [0.17, 0.082, 0.062], CHILLI2 = [0.21, 0.125, 0.08];
  const LUNGTA = [[0.16, 0.34, 0.78], [0.93, 0.93, 0.9], [0.82, 0.16, 0.12], [0.16, 0.58, 0.26], [0.95, 0.8, 0.16]];
  // (the fields in the dry season, as the grass about them: straw, stubble, turned earth, one in six green with a winter crop)
  const FIELDS = [[0.66, 0.605, 0.525], [0.625, 0.565, 0.485], [0.59, 0.54, 0.475], [0.45, 0.38, 0.32], [0.4, 0.335, 0.28], [0.4, 0.45, 0.255]];

  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const tint = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
  const st = { houses: 0, chilli: 0, temples: 0, flags: 0, banners: 0, fields: 0, footbridge: 0, mouths: 0 };

  // the footprint's lowest and highest ground
  const lowHigh = (x, z, L, W, ang) => { const c = Math.cos(ang), s = Math.sin(ang); let lo = 1e9, hi = -1e9;
    for (const [u, v] of [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2], [0, 0]]) { const y = vrGround(x + c * u - s * v, z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    return [lo, hi]; };
  // the face (0: +z, 1: -z, 2: +x, 3: -x in the house's own frame) that looks most towards (tx, tz)
  const faceTo = (x, z, ang, tx, tz) => { const c = Math.cos(ang), s = Math.sin(ang), dx = tx - x, dz = tz - z, pz = -s * dx + c * dz, px = c * dx + s * dz;
    return Math.abs(pz) >= Math.abs(px) ? (pz >= 0 ? 0 : 1) : (px >= 0 ? 2 : 3); };
  // ---- the buildings' own surfaces ----
  // The buildings stand in meshes of their own (a piece every 250 m) under one material that paints what a wall is made of. A vertex's uv says what:
  // uv.x = kind * 64 + u, uv.y = v. On a panel (a window, a rabsel) u and v are the place on it; on a box u is a seed and v the height its courses are
  // counted from.
  const K = { PLAIN: 0, PLASTER: 1, STONE: 2, WOOD: 3, METAL: 4, CORNICE: 5, WINDOW: 6, RABSEL: 7, LOFT: 8, CHILLI: 9 }, PIECE = 250;
  const kind = (g, k, base, seed) => { g.dUV = [k * 64 + 1 + 60 * (seed || 0), base || 0]; return g; };
  const hiseOf = (ctx, x, z) => { const m = ctx.isunaHise || (ctx.isunaHise = new Map()), k = Math.floor(x / PIECE) + ',' + Math.floor(z / PIECE); let g = m.get(k); if (!g) { g = new API.GB(true); m.set(k, g); } return kind(g, K.PLAIN); };
  const HISE_HEAD = `
varying vec3 vHiP; varying vec3 vHiN; varying vec2 vHiK; varying float vHiD;
float hiH( vec2 p ) { p = mod( p, 113.0 ); return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); }
float hiV( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( hiH( i ), hiH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( hiH( i + vec2( 0.0, 1.0 ) ), hiH( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
`;
  const HISE_LOOK = `
  vec3 hiL = vec3( 1.0 );
  {
    vec3 hiN = normalize( vHiN ), hiC = diffuseColor.rgb;
    float hiK = floor( vHiK.x / 64.0 + 0.001 ), hiW = length( hiN.xz );                      // (hiW: 1 on an upright wall, 0 on a flat top)
    vec2 hiU = vec2( vHiK.x - hiK * 64.0, vHiK.y ), hiT = hiW > 0.02 ? vec2( - hiN.z, hiN.x ) / hiW : vec2( 1.0, 0.0 );
    float hiA = hiW > 0.02 ? dot( vHiP.xz, hiT ) : vHiP.x, hiY = hiW > 0.02 ? vHiP.y - vHiK.y : vHiP.z, hiS = hiU.x / 60.0;   // along the wall or the ridge; above the floor or the eaves; the seed
    float hiF = 1.0 - smoothstep( 28.0, 80.0, vHiD );                                         // the small pattern fades out where a pixel is larger than it
    if ( hiK > 0.5 && hiK < 1.5 ) {                                                           // whitewashed rammed earth: mottled, washed by the rain, earth splashed up its foot
      float a = hiV( vec2( hiA * 0.8, vHiP.y * 0.9 ) + hiS * 31.0 ), b = hiV( vec2( hiA * 4.3, vHiP.y * 3.7 ) ), r = hiV( vec2( hiA * 3.9, vHiP.y * 0.3 ) );
      hiC *= 0.84 + 0.15 * a + 0.08 * b;
      hiC *= mix( vec3( 1.0 ), vec3( 0.88, 0.81, 0.72 ), smoothstep( 0.45, 0.95, r ) * 0.5 );
      hiC *= 1.0 - 0.045 * hiF * smoothstep( 0.44, 0.5, abs( fract( vHiP.y / 0.72 ) - 0.5 ) );
      hiC = mix( hiC, vec3( 0.47, 0.38, 0.28 ), ( 1.0 - smoothstep( 0.0, 0.8, hiY + 0.55 * a - 0.25 ) ) * 0.62 * step( 0.5, hiW ) );
    } else if ( hiK > 1.5 && hiK < 2.5 ) {                                                    // field stones in mud, in rough courses
      float y = hiY / 0.25 + 0.18 * hiV( vec2( hiA * 1.3, 2.0 ) ), i = floor( y ), f = fract( y ), w = 0.34 + 0.26 * hiH( vec2( i, 3.0 ) ), x = hiA / w + 9.0 * hiH( vec2( i, 7.0 ) ), k = floor( x ), e = fract( x );
      float j = smoothstep( 0.0, 0.16, min( f, 1.0 - f ) ) * smoothstep( 0.0, 0.12, min( e, 1.0 - e ) ), q = hiH( vec2( k, i ) );
      hiC *= mix( 0.92, ( 0.66 + 0.52 * q ) * ( 0.55 + 0.5 * j ), hiF ) * mix( vec3( 1.0 ), mix( vec3( 1.08, 1.0, 0.88 ), vec3( 0.94, 1.0, 1.06 ), hiH( vec2( k + 5.0, i ) ) ), hiF );
      hiC *= 0.86 + 0.24 * hiV( vec2( hiA * 0.6, hiY * 0.5 ) );
    } else if ( hiK > 2.5 && hiK < 3.5 ) {                                                    // planks and their grain
      hiC *= 0.8 + 0.34 * hiV( vec2( hiA * 9.0, hiY * 0.9 ) );
      hiC *= 1.0 - 0.3 * hiF * smoothstep( 0.43, 0.5, abs( fract( hiA / 0.24 ) - 0.5 ) );
    } else if ( hiK > 3.5 && hiK < 4.5 ) {                                                    // sheets of corrugated metal, 0.82 m wide, 2.4 m down the slope, some newer than others, rust running down them
      float x = hiA / 0.82, i = floor( x ), e = fract( x ), l = hiY / max( 0.12, sqrt( 1.0 - hiN.y * hiN.y ) ), y = l / 2.4, k = floor( y );
      float q = hiH( vec2( i, k ) + hiS * 17.0 ), r = hiV( vec2( hiA * 2.1, l * 0.33 ) + hiS * 53.0 ), b = hiV( vec2( hiA * 0.35, l * 0.5 ) + hiS * 11.0 );
      hiC *= 0.8 + 0.2 * q + 0.16 * b;
      hiC = mix( hiC, vec3( 0.42, 0.33, 0.26 ), smoothstep( 0.55, 0.95, r ) * ( 0.12 + 0.2 * hiS ) );   // (28. 12. 2026: half as strong, browner)
      hiC *= 1.0 - 0.3 * hiF * ( 1.0 - smoothstep( 0.03, 0.09, e ) );
      hiC *= 1.0 - 0.24 * hiF * ( 1.0 - smoothstep( 0.01, 0.05, fract( y ) ) );
      hiC *= 1.0 + 0.17 * sin( hiA * 41.3 ) * ( 1.0 - smoothstep( 12.0, 34.0, vHiD ) );
    } else if ( hiK > 4.5 && hiK < 5.5 ) {                                                    // the painted cornice: a row of beam ends between two boards
      float x = hiA / 0.44, o = abs( fract( x ) - 0.5 ), m = step( 0.11, hiY ) * step( hiY, 0.31 ) * step( o, 0.27 );
      vec3 q = mix( vec3( 0.74, 0.6, 0.36 ), vec3( 0.8, 0.76, 0.68 ), step( 0.5, fract( floor( x ) * 0.5 ) ) );
      hiC = mix( hiC, mix( mix( hiC, q, 0.3 ), mix( hiC * 0.7, q, m ), hiF ), step( 0.5, hiW ) );
    } else if ( hiK > 5.5 && hiK < 6.5 ) {                                                    // a window set deep in the wall: sill, posts, lintel, a mullion
      float g = step( 0.13, hiU.x ) * step( hiU.x, 0.87 ) * step( 0.1, hiU.y ) * step( hiU.y, 0.82 ) * step( 0.045, abs( hiU.x - 0.5 ) );
      hiC = mix( hiC * ( 0.85 + 0.3 * step( 0.82, hiU.y ) ), mix( vec3( 0.15, 0.135, 0.12 ), vec3( 0.045, 0.04, 0.04 ), smoothstep( 0.1, 0.75, hiU.y ) ), g );
    } else if ( hiK > 6.5 && hiK < 7.5 ) {                                                    // the rabsel: white panels below, a row of openings between carved posts, beam ends above
      float e = abs( fract( hiU.x ) - 0.5 ), i = floor( hiU.x ), o = step( 0.32, hiU.y ) * step( hiU.y, 0.76 ) * step( e, 0.37 ), l = step( 0.07, hiU.y ) * step( hiU.y, 0.26 ) * step( e, 0.4 );
      hiC *= 0.8 + 0.4 * hiH( vec2( i, floor( hiU.y * 9.0 ) ) );
      hiC = mix( hiC, vec3( 0.78, 0.74, 0.66 ) * ( 0.85 + 0.2 * hiV( hiU * vec2( 3.0, 9.0 ) ) ), l );
      hiC = mix( hiC, mix( vec3( 0.16, 0.14, 0.12 ), vec3( 0.045, 0.04, 0.04 ), smoothstep( 0.32, 0.72, hiU.y ) ), o );
      float m = step( 0.84, hiU.y ) * step( hiU.y, 0.93 ) * step( abs( fract( hiU.x * 2.0 ) - 0.5 ), 0.27 );
      hiC = mix( hiC, vec3( 0.76, 0.66, 0.46 ), m * ( 0.35 + 0.65 * hiF ) );
    } else if ( hiK > 7.5 && hiK < 8.5 ) {                                                    // the open loft: posts before the dark
      float o = abs( fract( hiA / 1.7 ) - 0.5 );
      hiC = mix( hiC * ( 0.7 + 0.5 * hiV( vec2( hiA * 1.1, hiY * 1.7 ) ) ), vec3( 0.42, 0.3, 0.19 ), ( 1.0 - step( 0.07, o ) ) * step( 0.5, hiW ) );
    }
    diffuseColor.rgb = hiC;
    // (the shared light gives an upright wall in the shade almost nothing; a white one stands in the light of the sunlit ground and of the walls about it)
    hiL += hiW * vec3( 0.72, 0.64, 0.54 );
  }
`;
  // the chillies are taken in before the rain: Render tells the world how wet the road is through out.dyn.wet (js/render.js applyRoad:
  // ground.color.setScalar(1 - 0.2 w)); lying out only on a dry road. The rest of the hook is stand-ins, nothing else of the world changes
  const CHILLI_ON = { value: 1 };
  function chilliWet(ctx) {
    CHILLI_ON.value = 1; const D = ctx.out && ctx.out.dyn; if (!D) return;
    const prev = D.wet, nop = { setScalar() {}, setHex() {} }, w = prev || { puddles: {}, road: { color: nop, specular: nop }, ground: { color: nop }, base: { sh: 0, sp: 0 } }, was = w.ground.color;
    D.wet = Object.assign({}, w, { ground: { color: { setScalar: (v) => { was.setScalar(v); CHILLI_ON.value = v > 0.999 ? 1 : 0; } } } });
  }
  function buildingMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vHiP; varying vec3 vHiN; varying vec2 vHiK; varying float vHiD; uniform float uChilli;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvHiP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vHiN = normal; vHiK = uv; vHiD = - mvPosition.z;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nif ( uChilli < 0.5 && uv.x > 576.0 ) transformed = vec3( 0.0 );');   // (K.CHILLI: 9 * 64; folded to a point in the rain)
      sh.uniforms.uChilli = CHILLI_ON;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + HISE_HEAD)
        .replace('#include <color_fragment>', '#include <color_fragment>\n' + HISE_LOOK)
        .replace('#include <lightmap_fragment>', '#include <lightmap_fragment>\nreflectedLight.indirectDiffuse *= hiL;');
    };
    m.customProgramCacheKey = () => 'isunaHise2';
    return m;
  }
  function buildings(ctx) {
    if (!ctx.isunaHise) return;
    const m = buildingMat(); chilliWet(ctx);
    for (const g of ctx.isunaHise.values()) { if (g.empty) continue;
      const o = new THREE.Mesh(g.geometry(), m); o.name = 'hise'; o.castShadow = true; o.receiveShadow = true; o.matrixAutoUpdate = false; o.updateMatrix(); ctx.root.add(o); }
    gatehouses(ctx, m);
  }
  // the chain bridge's gatehouses in the houses' whitewash, their roofs in its planks, once their model is here (js/znamenitost.js: one mesh for each level, the
  // model's base colours as the vertex colours: the walls and the roofs are known by them); the rest of the bridge stays plain
  function gatehouses(ctx, m) {
    const p = ctx.out && ctx.out.landmarkLoad; if (!p) return;
    p.then((ok) => { const lod = ctx.out.landmark; if (!ok || !lod) return;
      for (const l of lod.levels) { const g = l.object.geometry, q = g.attributes.position, c = g.attributes.color, uv = new Float32Array(q.count * 2);
        for (let i = 0; i < q.count; i++) { const r = c.getX(i), b = c.getZ(i), wall = r > 0.9 && b > 0.8, roof = Math.abs(r - 0.3) < 0.01 && Math.abs(b - 0.17) < 0.01;
          uv[i * 2] = (wall ? K.PLASTER : roof ? K.WOOD : K.PLAIN) * 64 + 20; uv[i * 2 + 1] = wall ? vrGround(q.getX(i) + lod.position.x, q.getZ(i) + lod.position.z) : 0; }
        g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); l.object.material = m; } });
  }

  // a flat panel on a face (a window, a bay's panes, a door): u along the face, y up, out from the wall; its uv from 0 to n across, 0 to 1 up
  function panel(g, x, z, ang, L, W, face, u, y, w, h, out, col, k, n) {
    const c = Math.cos(ang), s = Math.sin(ang), P = (lx, ly, lz) => [x + lx * c - lz * s, ly, z + lx * s + lz * c];
    const sd = face === 0 || face === 2 ? 1 : -1, d = (face < 2 ? W : L) / 2 + out;
    const at = face < 2 ? (a, b) => P(a, b, sd * d) : (a, b) => P(sd * d, b, a);
    const inn = face < 2 ? P(u, y + h / 2, sd * (d - 1)) : P(sd * (d - 1), y + h / 2, u), o = (k || 0) * 64;
    g.quadO(at(u - w / 2, y), at(u + w / 2, y), at(u + w / 2, y + h), at(u - w / 2, y + h), col, inn, k === K.WOOD ? null : [[o, 0], [o + (n || 1), 0], [o + (n || 1), 1], [o, 1]]);
  }
  // a box standing out of a face (the rabsel)
  function bay(g, x, z, ang, L, W, face, y, w, h, d, col, colTop) {
    const c = Math.cos(ang), s = Math.sin(ang), sd = face === 0 || face === 2 ? 1 : -1;
    if (face < 2) { const o = sd * (W / 2 + d / 2); box(g, x - o * s, y, z + o * c, w, h, d, ang, col, colTop); }
    else { const o = sd * (L / 2 + d / 2); box(g, x + o * c, y, z + o * s, d, h, w, ang, col, colTop); }
  }
  // a low gable roof of sheet metal, L x D its eaves: two slopes, a ridge cap, the boards under it, the open gables set back by set
  function roof(g, x, y, z, L, D, h, rot, col, seed, set) {
    const c = Math.cos(rot), s = Math.sin(rot), P = (a, b, o) => [x + a * c - o * s, y + b, z + a * s + o * c], inn = [x, y + h * 0.3, z], up = [x, y + h + 40, z];
    for (const sd of [-1, 1]) {
      const e0 = P(-L / 2, 0, sd * D / 2), e1 = P(L / 2, 0, sd * D / 2), r0 = P(-L / 2, h, 0), r1 = P(L / 2, h, 0), f0 = P(-L / 2, -0.12, sd * D / 2), f1 = P(L / 2, -0.12, sd * D / 2);
      kind(g, K.METAL, y, seed); g.quadO(e0, e1, r1, r0, tint(col, sd < 0 ? 1 : 0.96), inn);
      kind(g, K.WOOD, y, seed); g.quadO(e0, e1, f1, f0, tint(TIMBER, 0.7), inn);
      g.quadO(f0, f1, P(L / 2, h - 0.12, 0), P(-L / 2, h - 0.12, 0), tint(TIMBER, 0.45), up);
    }
    const b = L / 2 - set, d = D / 2 * (1 - 0.12 / h);
    kind(g, K.LOFT, y, seed);
    for (const sd of [-1, 1]) g.triO(P(sd * b, 0, -d), P(sd * b, 0, d), P(sd * b, h - 0.12, 0), LOFT, inn);
    kind(g, K.PLAIN); box(g, x, y + h - 0.05, z, L, 0.08, 0.4, rot, tint(col, 0.86), null, true);
  }

  // ---- the farmhouse ----
  // (the outline in OSM is drawn from the air, so it is the roof's: the walls stand in from it by the eaves)
  function house(g, b, i, T) {
    const { x, z, ang } = b, ev = clamp(0.1 * Math.min(b.L, b.W), 0.5, 1.3), L = b.L - 2 * ev, W = b.W - 2 * ev, A = b.L * b.W, [lo, hi] = lowHigh(x, z, L, W, ang);
    const r = (k) => hash(i * 7.3 + k, x * 0.01 + z * 0.013);
    const fl = b.hgt ? clamp(Math.round(b.hgt / 2.9), 1, 3) : A < 45 ? 1 : A < 110 ? 2 : r(1) < 0.35 ? 3 : 2;
    const wall = tint(WHITE, 0.95 + 0.1 * r(2)), wood = tint(TIMBER, 0.85 + 0.3 * r(5)), FH = 2.75, base = Math.min(hi + 0.45, Math.max(lo + 1.0, hi - 1.5)), foot = Math.min(base, lo + 1.0);   // (on a slope the house is dug in uphill; the stone foot at most ~1 m, a whitewashed lower storey above it)
    kind(g, K.STONE, lo, r(3)); box(g, x, lo - 0.3, z, L + 0.3, foot - lo + 0.3, W + 0.3, ang, tint(STONE, 0.95 + 0.2 * r(3)), null, true);
    kind(g, K.PLASTER, foot, r(2));
    box(g, x, foot, z, L, base - foot + FH, W, ang, wall, null, true);
    let top = base + FH, Lu = L, Wu = W;
    if (fl > 1) { Lu = L + 0.3; Wu = W + 0.3; kind(g, K.PLASTER, foot, r(12)); box(g, x, top, z, Lu, FH * (fl - 1), Wu, ang, wall, null); top += FH * (fl - 1); }
    kind(g, K.CORNICE, top); box(g, x, top, z, Lu + 0.3, 0.42, Wu + 0.3, ang, tint(CORNICE, 0.9 + 0.2 * r(4)), null); top += 0.42;
    // the open loft under the roof
    const lf = fl > 1 ? 0.95 : 0.4;
    kind(g, K.LOFT, top); box(g, x, top, z, Lu - 0.4, lf, Wu - 0.4, ang, LOFT, null, true);
    const n = vrNear(x, z), tx = n.i >= 0 ? T.px[n.i] : x, tz = n.i >= 0 ? T.pz[n.i] : z + 1, f = faceTo(x, z, ang, tx, tz), fw = f < 2 ? Lu : Wu, rab = fl > 1 && fw > 4.4;
    // the windows, framed in timber: small ones below, a row above; the door and the rabsel on the face to the road
    for (const ff of [0, 1, 2, 3]) {
      const wl = ff < 2 ? L : W, nW = Math.max(1, Math.floor(wl / 3.4)), door = ff === f ? Math.floor(nW / 2) : -1;
      for (let k = 0; k < nW; k++) { const u = (k + 0.5) * wl / nW - wl / 2;
        if (k === door && base - foot < 1.0) { kind(g, K.WOOD, base); panel(g, x, z, ang, L, W, ff, u, base, 1.15, 2.0, 0.04, tint(wood, 0.62), K.WOOD); }
        else panel(g, x, z, ang, L, W, ff, u, base + 0.95, 0.85, 1.0, 0.04, wood, K.WINDOW);
        for (let q = 1; q < fl; q++) if (!(rab && ff === f && q === fl - 1)) panel(g, x, z, ang, Lu, Wu, ff, u, base + FH * q + 0.75, 1.2, 1.45, 0.04, wood, K.WINDOW); }
    }
    if (rab) { const w = Math.min(fw - 1.4, Math.max(3, fw * 0.7), 10), y = base + FH * (fl - 1) + 0.35;
      kind(g, K.WOOD, y); bay(g, x, z, ang, Lu, Wu, f, y, w, 2.3, 0.55, tint(wood, 0.9), CORNICE);
      panel(g, x, z, ang, Lu, Wu, f, 0, y, w, 2.3, 0.57, wood, K.RABSEL, Math.max(3, Math.round(w / 0.85))); }
    // the roof: low, wide eaves, the ridge along the longer side
    const along = L >= W, rL = along ? b.L : b.W, rD = along ? b.W : b.L, rh = 0.2 * rD + 0.25, sh = tint(ROOFS[Math.floor(r(6) * ROOFS.length)], 0.92 + 0.14 * r(7)), ra = along ? ang : ang + Math.PI / 2;
    roof(g, x, top + lf, z, rL, rD, rh, ra, sh, r(13), ev);
    // (28. 12. 2026) chillies drying on the sheet metal, in autumn like the fields and the river: several travel sources tell of it, none which houses, so which ones and how much is an estimate; taken in when it rains (chilliWet)
    // (on a green roof they read as bright red rust from the chase camera: fewer patches there, their colour half-way to the sheet's)
    if (fl > 1 && r(14) < 0.6) { const green = sh[1] > sh[0] && sh[1] > sh[2], c = Math.cos(ra), s = Math.sin(ra), nr = Math.min(5, Math.floor((rL - 1.6) / 1.7)), at = (a, q, sd) => { const o = sd * rD / 2 * (1 - q); return [x + a * c - o * s, top + lf + rh * q + 0.05, z + a * s + o * c]; };
      kind(g, K.CHILLI);
      for (const sd of [-1, 1]) for (let k = 0; k < nr; k++) { const j = (sd > 0 ? 40 : 20) + k * 3; if (r(j) < (green ? 0.6 : 0.3)) continue;
        const a0 = (k - nr / 2) * 1.7 + 0.1, a1 = a0 + 1.3 + 0.25 * r(j + 1), q0 = 0.12 + 0.12 * r(j + 2), q1 = 0.55 + 0.3 * r(j + 0.5);
        const c0 = r(j + 1.5) < 0.25 ? CHILLI2 : CHILLI, cc = green ? c0.map((v, e) => (v + sh[e]) / 2) : c0, am = (a0 + a1) / 2, qm = (q0 + q1) / 2;   // (strewn by hand: small pieces, the edge thinner, the metal showing through)
        for (let n = 0; n < 64; n++) { const q = (m) => r(j + 0.017 * n + 0.31 * m + 0.003), f = q(1) * Math.PI * 2, w = Math.pow(q(2), 0.62), u = am + clamp(Math.cos(f) * 1.25, -1, 1) * w * (a1 - a0) / 2, v = qm + clamp(Math.sin(f) * 1.25, -1, 1) * w * (q1 - q0) / 2, t = q(3) * 6.3, z0 = (0.3 - 0.14 * w) * (0.8 + 0.5 * q(4)), sl = z0 / Math.hypot(rD / 2, rh);
          const c3 = [0, 2.1, 4.2].map((d) => { const o = at(u + Math.cos(t + d) * z0, v + Math.sin(t + d) * sl, sd); o[1] += 0.0006 * n; return o; }); g.triO(c3[0], c3[1], c3[2], tint(cc, 0.65 + 0.7 * q(5)), [x, top + lf - 20, z]); }
        st.chilli++; } }
    if (r(8) < 0.5) { const c = Math.cos(ra), s = Math.sin(ra), o = rL * 0.3 * (r(9) < 0.5 ? 1 : -1), px = x + c * o, pz = z + s * o, py = top + lf + rh; kind(g, K.PLAIN);
      cyl(g, px, py - 0.2, pz, 0.04, 2.6, 4, TIMBER);
      flag2(g, [px, py + 2.3, pz], [px + 0.55 * s, py + 2.3, pz - 0.55 * c], 0.4, r(10) < 0.6 ? LUNGTA[1] : LUNGTA[Math.floor(r(11) * 5)]); }
    st.houses++;
  }

  // a cloth seen from both sides: its top edge a → b, h down
  function flag2(g, a, b, h, col) {
    const a2 = [a[0], a[1] - h, a[2]], b2 = [b[0], b[1] - h, b[2]], m = [(a[0] + b[0]) / 2, a[1] - h / 2, (a[2] + b[2]) / 2];
    const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
    g.quadO(a, b, b2, a2, col, [m[0] + nx, m[1], m[2] + nz]); g.quadO(a, a2, b2, b, col, [m[0] - nx, m[1], m[2] - nz]);
  }
  // a string of lungta from a (on a pole) to b (on a pole or a stake), sagging
  function lungta(ctx, a, b, poles) {
    const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(2, Math.floor(L / 0.62)), sag = 0.05 * L + 0.2, g = ctx.scen.get((a[0] + b[0]) / 2, (a[2] + b[2]) / 2);
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t];
    for (let k = 0; k < n; k++) { const t0 = (k + 0.1) / n, t1 = (k + 0.68) / n; flag2(g, at(t0), at(t1), 0.42, LUNGTA[k % 5]); st.flags++; }
    for (const p of poles || []) cyl(ctx.scen.get(p[0], p[2]), p[0], vrGround(p[0], p[2]) - 0.2, p[2], 0.06, p[1] - vrGround(p[0], p[2]) + 0.4, 5, TIMBER);
  }
  // a darchor: a tall pole, an upright banner on it that waves (white, or one of the five colours)
  function darchor(ctx, x, z, h, col, rot) {
    const y = vrGround(x, z), g = ctx.scen.get(x, z);
    cyl(g, x, y - 0.3, z, 0.08, h + 0.6, 5, tint(WHITE, 0.95), null, 0.05);
    cyl(g, x, y + h + 0.2, z, 0.14, 0.4, 5, GOLD, GOLD, 0.02);
    if (!(API.flags && API.flags.add(x, y + h - 0.2, z, rot, [col], 0.9, Math.min(5, h * 0.62)))) {
      const c = Math.cos(rot), s = Math.sin(rot); flag2(g, [x, y + h - 0.2, z], [x + c * 0.9, y + h - 0.2, z + s * 0.9], Math.min(5, h * 0.62), col); }
    st.banners++;
  }

  // ---- the temple: white walls, the kemar band, a raised lantern and the serto on top; on a stone terrace ----
  function lhakhang(g, x, z, L, W, ang, fl, terrace) {
    const [lo, hi] = lowHigh(x, z, L + 2 * terrace, W + 2 * terrace, ang), base = hi + 0.5, FH = 3.2, SHEET = [0.58, 0.6, 0.6];
    kind(g, K.STONE, lo, 0.4); box(g, x, lo - 0.5, z, L + 2 * terrace, base - lo + 0.5, W + 2 * terrace, ang, STONE, tint(STONE, 1.15), true);
    kind(g, K.PLASTER, base, 0.2); box(g, x, base, z, L, FH * fl - 1.0, W, ang, WHITE, null, true);
    let top = base + FH * fl - 1.0;
    kind(g, K.PLAIN); box(g, x, top, z, L + 0.1, 1.0, W + 0.1, ang, KEMAR, null, true); top += 1.0;
    kind(g, K.CORNICE, top); box(g, x, top, z, L + 0.4, 0.42, W + 0.4, ang, CORNICE, null, true); top += 0.42;
    for (const ff of [0, 1, 2, 3]) { const wl = ff < 2 ? L : W, nW = Math.max(1, Math.floor(wl / 3.5));
      for (let k = 0; k < nW; k++) { const u = (k + 0.5) * wl / nW - wl / 2;
        panel(g, x, z, ang, L, W, ff, u, base + 1.2, 0.8, 1.15, 0.04, TIMBER, K.WINDOW);
        if (fl > 1) panel(g, x, z, ang, L, W, ff, u, base + FH + 0.4, 1.2, 1.5, 0.04, TIMBER, K.WINDOW); } }
    kind(g, K.LOFT, top); box(g, x, top, z, L - 1.0, 0.8, W - 1.0, ang, LOFT, null, true);
    const along = L >= W, rL = Math.max(L, W) + 2.4, rD = Math.min(L, W) + 2.4, ra = along ? ang : ang + Math.PI / 2, rh = 0.2 * Math.min(L, W) + 0.5;
    roof(g, x, top + 0.8, z, rL, rD, rh, ra, SHEET, 0.1, 1.2);
    // the lantern (jabju) astride the ridge, its own little roof, the serto
    const yl = top + 0.8 + rh - 0.3, Ll = Math.min(L, W) * 0.4;
    kind(g, K.PLASTER, yl - 2, 0.6); box(g, x, yl, z, Ll, 1.3, Ll, ang, WHITE); kind(g, K.PLAIN); box(g, x, yl + 1.0, z, Ll + 0.1, 0.35, Ll + 0.1, ang, KEMAR);
    roof(g, x, yl + 1.35, z, Ll + 1.4, Ll + 1.4, 0.7, ra, SHEET, 0.1, 0.6);
    kind(g, K.PLAIN); cyl(g, x, yl + 1.9, z, 0.32, 0.5, 8, GOLD); cyl(g, x, yl + 2.4, z, 0.26, 1.3, 8, GOLD, GOLD, 0.03);
    st.temples++;
    return { lo, hi, top: yl + 3.6, base };
  }

  // ---- the chorten: three white steps, the red band, the dome, the gilded spire ----
  function chorten(g, x, z, S, ang) {
    const [lo, hi] = lowHigh(x, z, S, S, ang); let y = hi + 0.1;
    kind(g, K.PLASTER, y, 0.3); box(g, x, lo - 0.3, z, S, y - lo + 0.3 + 0.9, S, ang, WHITE, null, true); y += 0.9;
    kind(g, K.PLASTER, y - 0.4, 0.5); box(g, x, y, z, S * 0.82, 0.8, S * 0.82, ang, tint(WHITE, 0.97)); y += 0.8;
    kind(g, K.PLAIN); box(g, x, y, z, S * 0.66, 0.45, S * 0.66, ang, KEMAR); y += 0.45;
    kind(g, K.PLASTER, y - 2, 0.7); box(g, x, y, z, S * 0.6, 0.5, S * 0.6, ang, WHITE); y += 0.5;
    cyl(g, x, y, z, S * 0.3, 1.2, 10, WHITE, WHITE, S * 0.2); y += 1.2;
    kind(g, K.PLAIN); box(g, x, y, z, S * 0.22, 0.4, S * 0.22, ang, KEMAR); y += 0.4;
    cyl(g, x, y, z, S * 0.09, 1.9, 8, GOLD, GOLD, 0.03);
    st.temples++;
    return { lo, top: y + 1.9 };
  }

  // ---- the footbridge beside the chain bridge (OSM w452848827): a cable suspension footbridge, as the newer ones over Bhutan's rivers; its
  // form assumed (OSM gives only the line): concrete abutments, a steel portal at each end, two main cables sagging from the portals' tops, hangers
  // every 2 m, a deck of planks 1.2 m wide that sags a little, two handrail cables; strings of lungta hung along both main cables ----
  const STEEL = [0.55, 0.56, 0.57], CONC = [0.62, 0.6, 0.56], PLANK = [0.42, 0.33, 0.24];
  function footbridge(ctx) {
    const [ax, az, bx, bz] = FOOT, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L, nx = -uz, nz = ux, ang = Math.atan2(uz, ux);
    const at = (t, o) => [ax + ux * t + nx * o, az + uz * t + nz * o], W = 1.2, g = ctx.scen.get((ax + bx) / 2, (az + bz) / 2);
    const yA = vrGround(ax, az) + 0.6, yB = vrGround(bx, bz) + 0.6, sag = 0.02 * L;
    const dy = (u) => { const [x, z] = at(u * L, 0); return Math.max(yA + (yB - yA) * u - sag * 4 * u * (1 - u), vrGround(x, z) + 0.6); };
    const cy = (u) => yA + (yB - yA) * u + 1.25 + 1.0 * (2 * u - 1) ** 2;   // (the main cables: 2.25 m above the deck at the portals, 1.25 m at the middle)
    // the abutments and the portals
    for (const [u, t] of [[0, -1.2], [1, L + 1.2]]) {
      const [cx, cz] = at(t, 0), y = u ? yB : yA, lo = Math.min(vrGround(cx, cz), y) - 0.6;
      box(g, cx, lo, cz, 2.6, y - lo, W + 1.2, ang, CONC, tint(CONC, 1.1), true);
      for (const sd of [-1, 1]) { const [px, pz] = at(u ? L : 0, sd * (W / 2 + 0.15)); box(g, px, y, pz, 0.16, 2.35, 0.16, ang, STEEL, STEEL, true); }
      const [px, pz] = at(u ? L : 0, 0); box(g, px, y + 2.2, pz, 0.16, 0.16, W + 0.46, ang, STEEL, STEEL, true);
    }
    // the deck, the cables, the hangers (step boxes, as the chain bridge's)
    const n = Math.ceil(L / 1.0);
    for (let k = 0; k < n; k++) {
      const um = (k + 0.5) / n, [mx, mz] = at(um * L, 0), seg = L / n + 0.04, d = dy(um), c = cy(um);
      box(g, mx, d - 0.12, mz, seg, 0.12, W, ang, PLANK, tint(PLANK, 1.12), false);
      for (const sd of [-1, 1]) {
        const [px, pz] = at(um * L, sd * (W / 2 + 0.06));
        box(g, px, c - 0.05, pz, seg, 0.05, 0.05, ang, STEEL, STEEL, false);
        box(g, px, d + 1.0, pz, seg, 0.04, 0.04, ang, STEEL, STEEL, false);
        box(g, px, d + 0.5, pz, seg, 0.03, 0.03, ang, STEEL, STEEL, false);
        if (k % 2 === 0) box(g, px, d, pz, 0.03, c - d, 0.03, ang, STEEL, STEEL, true);
      }
    }
    // the lungta: five colours in turn, hanging from both main cables
    const m = Math.floor(L / 0.62);
    for (const sd of [-1, 1]) for (let k = 0; k < m; k++) {
      const t0 = (k + 0.1) / m, t1 = (k + 0.68) / m, [x0, z0] = at(t0 * L, sd * (W / 2 + 0.1)), [x1, z1] = at(t1 * L, sd * (W / 2 + 0.1));
      flag2(g, [x0, cy(t0) - 0.06, z0], [x1, cy(t1) - 0.06, z1], 0.36, LUNGTA[k % 5]); st.flags++;
    }
    st.footbridge = Math.round(L);
  }

  // ---- the terraces ----
  // The cropland on the terrain mesh's own grid (5 m). On a slope (over 7 %) the fields follow the contours, as js/world-kanaba.js's do: every DV
  // metres of height a low bank in the grass's own colour and a level strip above it into the slope; on the flatter ground plots laid on the
  // ground, their edges running out into the grass. No box stands on the slope: no dark sides (popis #2098, najdba 2).
  const CSET = (() => { const m = new Map(); for (let k = 0; k < CROP.length; k += 3) { const j = Math.round((CROP[k + 2] - 119.8) / 18.43); let L = m.get(j); if (!L) m.set(j, L = []); L.push([CROP[k], CROP[k + 1], k / 3]); } return m; })();
  const cropAt = (x, z) => { const L = CSET.get(Math.round((z - 119.8) / 18.43)); if (L) for (const c of L) if (x >= c[0] && x < c[1]) return c[2]; return -1; };
  function fieldCells() {   // (the squares of the grid with crops on them, clear of the road: [column, row, strip])
    const T = API.T, G = API.VR.G, C = [];
    for (let j = 0; j + 1 < G.nz; j++) for (let i = 0; i + 1 < G.nx; i++) {
      const x = G.x0 + (i + 0.5) * CELL, z = G.z0 + (j + 0.5) * CELL, k = cropAt(x, z); if (k < 0) continue;
      const n = vrNear(x, z); if (n.i < 0 || n.dd > 230 || n.dd < Math.max(T.bl[n.i], T.br[n.i]) + 5) continue;
      C.push([i, j, k, x, z]);
    }
    return C;
  }
  const CELL = 5;
  function terraces(ctx, cells) {
    const T = API.T, G = API.VR.G, blds = ctx.blds || [], pads = API.VR.pads || [], stub = API.vrStubAt || (() => false), DV = 1.5, pts = new Map(), vs = new Map(), segs = [], parts = new Map();
    const part = (x, z) => { const key = Math.floor(x / 250) + ',' + Math.floor(z / 250); let p = parts.get(key); if (!p) parts.set(key, p = { f: new API.GB(true, true), b: new API.GB(true) }); return p; };
    const free = (x, z) => !blds.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 2) && !pads.some(p => Math.hypot(p.x - x, p.z - z) < p.r + p.b * 0.5) && !stub(x, z, 2)
      && Math.hypot(CHORTEN[0] - x, CHORTEN[1] - z) > 9 && (() => { const n = vrNear(x, z); return n.i < 0 || n.dd > Math.max(T.bl[n.i], T.br[n.i]) + 3; })();
    const vtx = (i, j) => { const key = j * G.nx + i; let v = vs.get(key); if (!v) { const x = G.x0 + i * CELL, z = G.z0 + j * CELL; vs.set(key, v = { x, z, y: vrGround(x, z), ok: free(x, z) }); } return v; };
    const on = new Map(), kind = [];   // (the squares drawn flat: a corner whose four squares are not all of one plot fades out)
    const plot = (c, x) => c[2] * 8 + Math.floor((x + 5000) / 21) % 8;
    cells.forEach((c, n) => { const [i, j] = c, q = [vtx(i, j), vtx(i + 1, j), vtx(i + 1, j + 1), vtx(i, j + 1)], sl = Math.hypot(q[1].y + q[2].y - q[0].y - q[3].y, q[3].y + q[2].y - q[0].y - q[1].y) / (2 * CELL);
      const ok = q.every(p => p.ok); kind[n] = !ok ? 0 : sl < 0.07 ? 1 : sl < 0.75 ? 2 : 0; if (kind[n] === 1) on.set(j * G.nx + i, plot(c, c[3])); });
    const colOf = (h, w) => tint(FIELDS[Math.floor(h * FIELDS.length)], 0.92 + 0.14 * w);
    const pt = (key, x, z, top, h) => {   // (a point of a contour, once: both squares at an edge share it, so the strips join)
      let p = pts.get(key); if (p !== undefined) return p;
      const e = 2.5, gx = (vrGround(x + e, z) - vrGround(x - e, z)) / (2 * e), gz = (vrGround(x, z + e) - vrGround(x, z - e)) / (2 * e), g = Math.hypot(gx, gz);
      if (g < 0.05 || g > 0.85) p = null;
      else { const ux = gx / g, uz = gz / g, len = Math.min(h / g, 11), bx = x - ux * 1.3, bz = z - uz * 1.3, fx = x + ux * len, fz = z + uz * len;
        p = free(fx, fz) ? { x, z, ux, uz, b: [bx, vrGround(bx, bz) - 0.15, bz], t: [x, top, z], u: [fx, Math.min(top, vrGround(fx, fz) + 0.04), fz] } : null; }
      pts.set(key, p); return p;
    };
    cells.forEach((c, n) => {
      if (!kind[n]) return;
      const [i, j] = c, q = [vtx(i, j), vtx(i + 1, j), vtx(i + 1, j + 1), vtx(i, j + 1)];
      if (kind[n] === 1) {
        const id = plot(c, c[3]), f = colOf(hash(id, 3.7), hash(id, 9.1)), th = hash(id, 5.3) * Math.PI, ca = Math.cos(th), sa = Math.sin(th), flat = part(c[3], c[4]).f;
        const P = q.map(p => [p.x, p.y + 0.05, p.z]), C = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b], m) => {
          let e = 1; for (const [da, db] of [[0, 0], [-1, 0], [-1, -1], [0, -1]]) { const o = on.get((b + db) * G.nx + a + da); if (o === undefined) e = Math.min(e, 0.12); else if (o !== id) e = Math.min(e, 0.34); }   // (a grass balk between two plots)
          return [f[0], f[1], f[2], e]; }), U = P.map(p => [hash(id, 1.9), p[0] * ca + p[2] * sa]);   // (uv: a shift of its own, the metres across its rows)
        flat.triUp(P[0], P[1], P[3], [C[0], C[1], C[3]], [U[0], U[1], U[3]]); flat.triUp(P[1], P[2], P[3], [C[1], C[2], C[3]], [U[1], U[2], U[3]]);   // (the terrain's own two triangles)
        st.fields++; return;
      }
      const [h0, h1, h2, h3] = q.map(p => p.y), x = q[0].x, z = q[0].z, S = CELL;
      for (let k = Math.ceil(Math.min(h0, h1, h2, h3) / DV + 1e-4); k <= Math.floor(Math.max(h0, h1, h2, h3) / DV - 1e-4); k++) {
        const Lv = k * DV, h = DV * (0.56 + (k * 7 % 5) * 0.02), top = Lv + h, e = [];
        if ((h0 - Lv) * (h1 - Lv) < 0) e.push(pt('h' + i + ',' + j + ',' + k, x + S * (Lv - h0) / (h1 - h0), z, top, h));
        if ((h1 - Lv) * (h2 - Lv) < 0) e.push(pt('v' + (i + 1) + ',' + j + ',' + k, x + S, z + S * (Lv - h1) / (h2 - h1), top, h));
        if ((h3 - Lv) * (h2 - Lv) < 0) e.push(pt('h' + i + ',' + (j + 1) + ',' + k, x + S * (Lv - h3) / (h2 - h3), z + S, top, h));
        if ((h0 - Lv) * (h3 - Lv) < 0) e.push(pt('v' + i + ',' + j + ',' + k, x, z + S * (Lv - h0) / (h3 - h0), top, h));
        for (let m = 0; m + 1 < e.length; m += 2) {
          const A = e[m], B = e[m + 1]; if (!A || !B) continue;
          A.n = (A.n || 0) + 1; B.n = (B.n || 0) + 1; segs.push([A, B, k, top]);
        }
      }
    });
    // a strip: its crop runs out into the grass along the bank's edge, at the uphill side and where the strip ends
    for (const [A, B, k, top] of segs) {
      if (A.n < 2 && B.n < 2) continue;   // (a lone square's bit)
      const mx = (A.x + B.x) / 2, mz = (A.z + B.z) / 2, p = part(mx, mz), pl = Math.floor(mx / 24) + Math.floor(mz / 24) * 57, col = colOf(hash(k, pl), hash(pl, k)), g0 = ctx.gColAt(mx, mz), bk = [g0[0] * 0.86, g0[1] * 0.91, g0[2] * 0.9], sh = hash(k, 4.1), up = (P) => P.n < 2 ? [P.t[0], vrGround(P.t[0], P.t[2]) + 0.02, P.t[2]] : P.t;   // (up: the bank comes down to the ground at its end)
      const row = (P) => { const l = Math.hypot(P.u[0] - P.t[0], P.u[2] - P.t[2]) || 1, a = P.n < 2 ? 0 : 1;
        return [[0, 0], [Math.min(0.3, 0.6 / l), a], [1 - Math.min(0.35, 1.2 / l), a], [1, 0]].map(([f, q]) => [[P.t[0] + (P.u[0] - P.t[0]) * f, P.t[1] + (P.u[1] - P.t[1]) * f, P.t[2] + (P.u[2] - P.t[2]) * f], [col[0], col[1], col[2], q], [sh, l * f]]); };
      const a = row(A), b = row(B);
      for (let m = 0; m < 3; m++) { const q = [a[m], b[m], b[m + 1], a[m + 1]]; p.f.quadUp(q[0][0], q[1][0], q[2][0], q[3][0], q.map(v => v[1]), q.map(v => v[2])); }
      const l = Math.hypot(B.x - A.x, B.z - A.z);
      p.b.quadO(A.b, B.b, up(B), up(A), bk, [mx + A.ux * 4, top - 3, mz + A.uz * 4], [[0, 0], [l / 10, 0], [l / 10, 0.15], [0, 0.15]]);
      st.fields++;
    }
    // (the ground's own look, its rows and its worn edges: js/world-isuna-faza3.js)
    const grit = API.vrGritTex(), bm = new THREE.MeshLambertMaterial({ map: grit, vertexColors: true }), fm = new THREE.MeshLambertMaterial({ map: grit, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    fm.userData.njive = true;
    for (const p of parts.values()) for (const [g, mat] of [[p.b, bm], [p.f, fm]]) { if (g.empty) continue;
      const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = mat === fm ? 'njive' : 'meje'; if (mat === fm) m.renderOrder = 1; ctx.root.add(m); }
  }

  // ---- the side roads' mouths: where a side road bends away from its corner, its curved edge and the straight side of the corner's fan
  // (js/world-vrsic.js stubGeo) leave a wedge of grass between them (popis #2098, najdba 12: 1312 L, 1732 D, 3706 L); asphalt laid in it ----
  function mouths(ctx) {
    const T = API.T, g = new API.GB(true), F = {}, Q = {}, pc = tint((ctx.S.road && ctx.S.road.paveC) || [0.8, 0.8, 0.82], 0.96);
    for (const S of T.stubs || []) { if (S.grav || !S.tv) continue;
      for (const c of [0, 1]) {
        const sg = c ? 1 : -1, t0 = S.tv[c], t1 = t0 + S.lt[c], n = Math.max(2, Math.ceil(S.lt[c])), at = (t) => { const p = T.stubPt(S.k, t, F); return [p.x - p.tz * sg * S.hw, p.z + p.tx * sg * S.hw]; };
        const a = at(t0), b = at(t1), P = (x, z) => [x, T.yAt(T.queryLook(x, z, S.i0, Q)) + 0.05, z], uv = (p) => [p[0] / 8, p[2] / 8];
        let pe = null, pm = null;
        for (let k = 0; k <= n; k++) { const f = k / n, e = at(t0 + (t1 - t0) * f), x = a[0] + (b[0] - a[0]) * f, z = a[1] + (b[1] - a[1]) * f;
          const E = P(e[0], e[1]), M = P(x, z);
          if (pe && Math.hypot(E[0] - M[0], E[2] - M[2]) + Math.hypot(pe[0] - pm[0], pe[2] - pm[2]) > 0.06) { g.quadUp(pe, E, M, pm, [pc, pc, pc, pc], [uv(pe), uv(E), uv(M), uv(pm)]); st.mouths++; }
          pe = E; pm = M; }
      } }
    if (g.empty) return;
    const m = new THREE.Mesh(g.geometry(), ctx.out.asphaltMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'mouths'; ctx.root.add(m);
  }

  // ---- this file's part of the build ----
  let CELLS = null;
  function keepOut(push) {
    CELLS = fieldCells();
    for (const c of CELLS) push(c[3], c[4], 3.6);
    push(TAMCHOG.x, TAMCHOG.z, 24);
    push(CHORTEN[0], CHORTEN[1], 8);
    for (let t = 0; t <= 1.001; t += 0.125) push(FOOT[0] + (FOOT[2] - FOOT[0]) * t, FOOT[1] + (FOOT[3] - FOOT[1]) * t, 4);
  }
  const near = (b, p, d) => Math.hypot(b.x - p[0], b.z - p[1]) < d;

  function extra(ctx) {
    const T = API.T, blds = ctx.blds || [];
    let ch = null, lh = null;
    blds.forEach((b, i) => {
      if (!b.own || GATES.some(p => near(b, p, 2))) return;   // (25. 12. 2026: no farmhouse inside each of the chain bridge's gatehouses)
      const g = hiseOf(ctx, b.x, b.z);
      if (near(b, CHORTEN, 2)) { ch = chorten(g, b.x, b.z, Math.min(b.L, b.W), b.ang); ch.x = b.x; ch.z = b.z; return; }
      if (near(b, LHAKHANG, 2)) { lh = lhakhang(g, b.x, b.z, b.L, b.W, b.ang, 2, 0.6); lh.x = b.x; lh.z = b.z; lh.b = b; return; }
      house(g, b, i, T);
    });
    // Tamchog Lhakhang, facing down to the river and the road
    const n = vrNear(TAMCHOG.x, TAMCHOG.z), ang = n.i >= 0 ? Math.atan2(T.pz[n.i] - TAMCHOG.z, T.px[n.i] - TAMCHOG.x) - Math.PI / 2 : 0;
    const tm = lhakhang(hiseOf(ctx, TAMCHOG.x, TAMCHOG.z), TAMCHOG.x, TAMCHOG.z, TAMCHOG.L, TAMCHOG.W, ang, 2, 2.5);
    if (ctx.CR) ctx.CR.block(TAMCHOG.x, TAMCHOG.z, TAMCHOG.L + 6, TAMCHOG.W + 6, ang);
    // its flags: strings from the lantern down to poles around it, white manidar in an arc below it towards the river
    const c = Math.cos(ang), s = Math.sin(ang), P = (u, v) => [TAMCHOG.x + u * c - v * s, TAMCHOG.z + u * s + v * c];
    for (const [u, v] of [[-14, 9], [14, 9], [-15, -7], [15, -7]]) { const [px, pz] = P(u, v), ph = vrGround(px, pz) + 5.5;
      lungta(ctx, [TAMCHOG.x, tm.top - 1.2, TAMCHOG.z], [px, ph, pz], [[px, ph, pz]]); }
    for (let k = 0; k < 11; k++) { const t = (k / 10 - 0.5) * 2.1, [px, pz] = P(Math.sin(t) * 18, 6 + Math.cos(t) * 9);
      darchor(ctx, px, pz, 7 + 1.5 * hash(k, 3), LUNGTA[1], ang + Math.PI / 2 + 0.3); }
    // the car park by the chain bridge: a row of darchor along its far edge, strings to the gatehouse
    {
      const nn = vrNear(PARK[0], PARK[1]);
      if (nn.i >= 0) {
        const rx = T.px[nn.i], rz = T.pz[nn.i], l = Math.hypot(PARK[0] - rx, PARK[1] - rz) || 1, ux = (PARK[0] - rx) / l, uz = (PARK[1] - rz) / l, tx = T.tx[nn.i], tz = T.tz[nn.i];
        const R = 12.5;
        for (let k = 0; k < 6; k++) { const o = (k - 2.5) * 3.2, px = PARK[0] + ux * R + tx * o, pz = PARK[1] + uz * R + tz * o;
          if (vrNear(px, pz).dd < Math.max(T.bl[nn.i], T.br[nn.i]) + 3) continue;
          darchor(ctx, px, pz, 7.5 + hash(k, 9), LUNGTA[k % 5], Math.atan2(tz, tx)); }
        const a0 = [PARK[0] + ux * R + tx * 10, 0, PARK[1] + uz * R + tz * 10]; a0[1] = vrGround(a0[0], a0[2]) + 6;
        const gx = GATE[0] - a0[0], gz = GATE[1] - a0[2], gl = Math.hypot(gx, gz) || 1;
        for (const off of [-2.5, 2.5]) { const b0 = [GATE[0] - gx / gl * 4 - gz / gl * off, 0, GATE[1] - gz / gl * 4 + gx / gl * off]; b0[1] = vrGround(b0[0], b0[2]) + 4.5;
          lungta(ctx, a0, b0, [b0]); }
        cyl(ctx.scen.get(a0[0], a0[2]), a0[0], a0[1] - 6.3, a0[2], 0.08, 6.6, 5, TIMBER);
      }
    }
    // the village: strings from the chorten's spire, darchor by the lhakhang
    if (ch) for (let k = 0; k < 4; k++) { const t = k * Math.PI / 2 + 0.6, px = ch.x + Math.cos(t) * 11, pz = ch.z + Math.sin(t) * 11, ph = vrGround(px, pz) + 4;
      if (vrNear(px, pz).dd < 6) continue; lungta(ctx, [ch.x, ch.top - 0.6, ch.z], [px, ph, pz], [[px, ph, pz]]); }
    if (lh) { const b = lh.b, c2 = Math.cos(b.ang), s2 = Math.sin(b.ang);
      for (let k = 0; k < 4; k++) { const u = (k - 1.5) * 3, v = b.W / 2 + 4, px = b.x + u * c2 - v * s2, pz = b.z + u * s2 + v * c2;
        if (vrNear(px, pz).dd < 6) continue; darchor(ctx, px, pz, 8, LUNGTA[k % 5], b.ang); } }
    footbridge(ctx);
    roadFlags(ctx);
    mouths(ctx);
    terraces(ctx, CELLS || fieldCells());
    buildings(ctx);
    World.isunaKraj = { stats: Object.assign({}, st), tamchog: { x: TAMCHOG.x, z: TAMCHOG.z, ang, y: tm.base }, vas: lh ? { x: lh.x, z: lh.z, y: lh.base } : null };
  }

  // the road by the chain bridge: a row of white manidar along its river side, as by Bhutan's bridges and on its passes (seen from the chase
  // camera, as the car park's row is not); their places approximate, one every 14 m from 1500 to 1660 m after the start, none on the car park,
  // the path to the bridge or another road
  function roadFlags(ctx) {
    const T = API.T; if (!T || typeof T.idx !== 'function') return;
    for (let d = 1500, k = 0; d <= 1660; d += 14, k++) {
      const i = T.idx(T.startS + d), x0 = T.px[i], z0 = T.pz[i], tx = T.tx[i], tz = T.tz[i];
      let nx = -tz, nz = tx; if (nx * (PARK[0] - x0) + nz * (PARK[1] - z0) < 0) { nx = -nx; nz = -nz; }
      const w = Math.max(T.bl[i], T.br[i]), off = w + 3.2 + hash(k, 5) * 1.2, px = x0 + nx * off, pz = z0 + nz * off;
      if (Math.hypot(px - PARK[0], pz - PARK[1]) < 16 || Math.hypot(px - GATE[0], pz - GATE[1]) < 12 || vrNear(px, pz).dd < 2.4) continue;   // (dd: from the nearest road's edge)
      darchor(ctx, px, pz, 6.5 + 1.5 * hash(k, 7), LUNGTA[1], Math.atan2(tz, tx));
    }
  }

  // ---- the hook: World.ext.isuna runs as before, gore.build handed this file's ownHouse, keepOut and extra after its own ----
  const ext = World.ext, baseExt = ext.isuna;
  ext.isuna = function (scene, tex, opts) {
    const gore = World.gore, build = gore.build;
    for (const k in st) st[k] = 0;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      const S2 = Object.assign({}, S, {
        ownHouse: () => true,
        keepOut: (push) => { if (typeof S.keepOut === 'function') S.keepOut(push); keepOut(push); },
        extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx); return r; },
      });
      return build.call(this, sc, tx, op, S2);
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
