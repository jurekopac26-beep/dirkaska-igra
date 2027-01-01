/* =========================================================================
   WORLD — Livorno (theme 'livorno'): the old road course of 1922-1930 by Livorno on today's roads (docs/proga-livorno.md). Its own builder
   (World.ext.livorno) in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover,
   as the Nordschleife and Bang Saen) and the scenery data of js/data/livorno.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule (the user's decision): the detailed things only within ~60 m of the road, as far as the chase camera sees them: the houses and
   villas of Ardenza, Montenero and Antignano in their OSM footprints (ochre and cream walls, terracotta roofs), the castles and the coastal tower,
   the pines (umbrella and maritime), holm oaks, cypresses and the macchia, the steel guard rails along the road, the rocks and the sea by the coast
   road, the railway along the shore, the spectators at the hairpins, in the towns and at the start by the seafront terrace. Farther out only the
   terrain from the heights (the woods as their dark canopy colour), the sea to the horizon, the far hills and the town beyond. Only geographic and
   plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, addShore, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable,
    ico, inPoly, lerp, nrDem, nrDist, nrFarCut, nrGH, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, shoreBand,
    sstep, valueNoise2, vary, waterMat, waterline
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const SEA = 0;   // the sea's level: the track's heights are metres above the sea

  // ---- the trees (unit height 1, unit width 1, instanced): 0 an umbrella pine (a tall bare trunk, a wide domed crown flat below), 1 a holm oak (a dense
  //      round crown low to the ground), 2 a cypress (a slim spindle), 3 an Aleppo or maritime pine (a leaning trunk, an open crown of a few
  //      clumps at different heights), 4 a bush of the macchia (lentisk, myrtle, strawberry tree: clumps from the ground up) ----
  const LV_ICO = (() => { const t = (1 + Math.sqrt(5)) / 2, l = Math.hypot(1, t);   // (World's own icosahedron)
    return { V: [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => v.map((a) => a / l)),
      F: [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]] }; })();
  function lvCrown(g, cx, cy, cz, r, sy, col, R, jit, under, fine) {   // an icosahedron (20 faces; fine: split once, 80), smooth shaded, darker below; under: how deep its lower half goes (1 = as the upper)
    const { V, F } = fine ? API.ICO1 : LV_ICO;
    const P = V.map((v) => { const k = 1 + (R() - 0.5) * jit; return [cx + v[0] * r * k, cy + v[1] * r * sy * k * (v[1] < 0 ? under : 1), cz + v[2] * r * k]; }), inn = [cx, cy, cz];
    const nn = V.map((v) => { const y = v[1] / sy, l = Math.hypot(v[0], y, v[2]) || 1; return [v[0] / l, y / l, v[2] / l]; }), cc = V.map((v, i) => { const k = 0.78 + 0.36 * sstep(-0.9, 0.9, v[1]) + ((i * 7) % 5 - 2) * 0.02; return [col[0] * k, col[1] * k, col[2] * k]; });
    for (const [a, b, c] of F) g.triON(P[a], P[b], P[c], nn[a], nn[b], nn[c], inn, cc[a], cc[b], cc[c]);
  }
  function lvTreeGeo(kind) {
    const g = new GB(), R = rng(1922 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.42, 0.32, 0.25], pine = [0.24, 0.36, 0.18], pineD = [0.2, 0.31, 0.16];
    if (kind === 0) {
      cyl(g, 0, -0.02, 0, 0.026, 0.8, 4, bark, null, 0.016);
      lvCrown(g, 0, 0.8, 0, 0.46, 0.4, pine, R, 0.2, 0.35, true); nrLump(g, 0.16, 0.87, 0.08, 0.27, 0.42, pineD, R, 0.2);
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.035, 0.36, 4, bark, null, 0.026);
      lvCrown(g, 0, 0.6, 0, 0.43, 0.82, [0.25, 0.32, 0.18], R, 0.24, 0.9); nrLump(g, 0.2, 0.6, 0.16, 0.27, 0.8, [0.27, 0.34, 0.19], R, 0.24);
    } else if (kind === 2) {
      cyl(g, 0, -0.02, 0, 0.05, 0.12, 4, bark, null, 0.045);
      const n = 6, pr = [[0.05, 0.26], [0.3, 0.46], [0.68, 0.34]], dk = [0.15, 0.24, 0.13], lt = [0.2, 0.31, 0.16];   // (the foliage from near the ground, the widest low)
      const at = (k, j) => { const [y, r] = pr[k], a = (j + (k % 2) * 0.5) / n * TAU, q = r * (1 + (((j * 5 + k * 3) % 4) - 1.5) * 0.08); return [Math.cos(a) * q, y, Math.sin(a) * q]; }, nm = (p) => { const l = Math.hypot(p[0], p[2]) || 1; return [p[0] / l * 0.98, 0.18, p[2] / l * 0.98]; };
      const c = (k) => [lerp(dk[0], lt[0], k / 4), lerp(dk[1], lt[1], k / 4), lerp(dk[2], lt[2], k / 4)], inn = [0, 0.5, 0], top = [0, 1, 0];
      for (let j = 0; j < n; j++) { for (let k = 0; k < 2; k++) { const A = at(k, j), B = at(k, j + 1), C = at(k + 1, j + (k % 2)), D = at(k + 1, j + (k % 2) + 1), E = k % 2 ? A : B, H = k % 2 ? D : C, mi = [0, (A[1] + C[1]) / 2, 0];
        g.triON(A, B, k % 2 ? D : C, nm(A), nm(B), nm(k % 2 ? D : C), mi, c(k), c(k), c(k + 1)); g.triON(E, C, D, nm(E), nm(C), nm(D), mi, c(k), c(k + 1), c(k + 1)); }
        const A = at(2, j), B = at(2, j + 1); g.triON(A, B, top, nm(A), nm(B), nm(A), inn, c(2), c(2), c(4)); }
    } else if (kind === 3) {
      cyl(g, 0, -0.02, 0, 0.034, 0.86, 4, bark, null, 0.016);
      lvCrown(g, 0.03, 0.82, 0, 0.34, 0.42, [0.29, 0.4, 0.2], R, 0.34, 0.6); nrLump(g, -0.24, 0.68, 0.12, 0.2, 0.42, [0.25, 0.36, 0.18], R, 0.3); nrLump(g, 0.24, 0.62, -0.14, 0.2, 0.4, [0.26, 0.37, 0.19], R, 0.3);
    } else if (kind === 5) {   // a low cushion of the cape's garrigue, wide at the foot (many stand grown together: one clump each)
      nrLump(g, 0, 0.3, 0, 0.5, 1.4, [0.27, 0.32, 0.18], R, 0.34);
    } else {
      nrLump(g, 0, 0.42, 0, 0.36, 1.45, [0.27, 0.34, 0.18], R, 0.3); nrLump(g, 0.22, 0.26, 0.15, 0.31, 1.25, [0.31, 0.37, 0.2], R, 0.3);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function lvLeafTex() {   // the leaves' clumps, a neutral multiplier read by the plants' material on the world's place (tileable, 128 px = 5 m)
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1931); x.fillStyle = 'rgb(118,118,118)'; x.fillRect(0, 0, S, S);
    for (let k = 0; k < 900; k++) { const px = r() * S, py = r() * S, q = 1.5 + r() * 4.5, v = Math.round(k < 420 ? 50 + r() * 60 : 110 + r() * 110); x.fillStyle = `rgba(${v},${v},${v},0.5)`;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { if (px + ox < -8 || px + ox > S + 8 || py + oy < -8 || py + oy > S + 8) continue; x.beginPath(); x.ellipse(px + ox, py + oy, q, q * 0.6, k, 0, TAU); x.fill(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 2; return t;
  }
  function lvGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): a neutral dusty tone with flecks (the colours are the vertex colours')
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1923), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(1924, 40), n2 = valueNoise2(1925, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.78 + wr(n1, i, j) * 0.16 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 196 * k); d[o + 1] = Math.min(255, 192 * k); d[o + 2] = Math.min(255, 182 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 500; k++) { const px = r() * S, py = r() * S, g = 80 + r() * 60; x.fillStyle = `rgba(${g},${g + 6},${g - 12},0.35)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  /* Realizem G (docs/realizem/paket-g.md, docs/proge/livorno.md): the band 8-60 m from the road as tools/proga-podatki.py `cover` measured it
     (ESA WorldCover 2021, 5 m cells, 382 sections of 50 m; the frame of tools/livorno/livorno.json, whose def.lc's forest lies on WorldCover's
     trees with a correlation of 0.95 by section and side, its settlement on the built-up 0.93, no shift). Shrubs 3.0 %, bare 1.7 %, water 2.6 %
     and crops 0.1 % besides these three. Only the hue of the plants moves (World.rastje.MOC); the builder draws no tree more. */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.livorno) {
    World.rastje.MERITVE.livorno = { podnebje: 'Csa', lat: 43.51202, lon: 10.3188882, delez: { drevesa: 0.554, trava: 0.104, pozidano: 0.268 },
      barva: { drevesa: 0x3a4236, trava: 0x545548, pozidano: 0x675c52 }, drevesa: ['pinija', 'primorski bor', 'crnika', 'cipresa', 'makija'] };
  }

  /* The pavements and the overhead power lines by the road, OpenStreetMap (© OpenStreetMap contributors, ODbL 1.0), tools/livorno/plocnik-daljnovod.py:
     ploc [d0, d1, side, cycleway beside it]: where the lap's roads have a pavement in OSM (metres after the start; side -1 left, 1 right);
     op [x, z, kind, class]: the lines' supports (kind 1 tower, 0 pole, -1 a bend with no support mapped; class 1 power=line, 0 minor_line);
     zice [x0, z0, x1, z1, class]: the spans between them; luci [x, z]: the street lamps 30 to 60 m from the lap's line (the nearer ones are
     in js/data/livorno.js); bunker [[x, z, ...]]: the footprints of the two bunker ruins by the coast road. Generated: do not edit by hand. */
  const LV_OBC = {ploc:[[0,5,-1,0],[50,185,-1,0],[50,185,1,0],[865,990,1,0],[1045,1115,1,0],[17417,17482,-1,0],[17757,18947,-1,1],[18202,18322,1,0],[19047,19092,-1,0]],op:[[955.3,3830.2,0,0],[960.1,3987.8,0,0],[977.6,3807.0,0,0],[1000.6,3866.7,0,0],[1004.0,4072.1,0,0],[1009.1,3945.4,1,1],[1011.5,3834.2,0,0],[1019.2,4175.1,0,0],[1035.1,3824.4,1,1],[1065.9,4350.3,0,0],[1066.8,4304.0,0,0],[1071.1,3636.3,1,1],[1133.5,4232.9,1,1],[1170.3,4321.6,1,1],[1335.5,4498.7,1,1],[1425.2,4594.8,1,1],[2193.1,5159.1,1,1],[2236.7,5172.5,1,1],[2251.0,5202.0,0,0],[2258.3,5237.9,-1,0],[2264.9,5149.0,0,0],[2271.1,5179.0,1,1],[2531.1,5148.5,1,1],[2879.2,5107.1,1,1],[3102.2,5192.5,1,1],[3129.5,5203.2,-1,1],[3132.1,5205.2,-1,1],[3169.4,5015.2,1,1],[3176.7,5202.1,1,1],[3181.1,4952.5,1,1],[3195.1,4883.7,1,1],[3202.3,4831.6,1,1],[3262.5,5196.1,1,1],[3276.0,4587.3,1,1],[3342.7,5207.9,1,1],[3472.7,4035.5,0,1],[3489.2,3949.2,0,1],[3529.1,3883.8,0,1],[3599.9,3770.9,0,1],[3648.4,3693.6,0,1],[3688.9,3625.8,0,1],[3722.2,3573.2,0,1],[4099.4,3595.5,0,0],[4104.6,3625.3,0,0]],zice:[[960.1,3987.8,1000.6,3866.7,0],[977.6,3807.0,955.3,3830.2,0],[1000.6,3866.7,1011.5,3834.2,0],[1004.0,4072.1,960.1,3987.8,0],[1011.5,3834.2,977.6,3807.0,0],[1019.2,4175.1,1004.0,4072.1,0],[1035.1,3824.4,1009.1,3945.4,1],[1065.9,4350.3,1066.8,4304.0,0],[1066.8,4304.0,1019.2,4175.1,0],[1071.1,3636.3,1035.1,3824.4,1],[1133.5,4232.9,1170.3,4321.6,1],[1170.3,4321.6,1335.5,4498.7,1],[1335.5,4498.7,1425.2,4594.8,1],[2193.1,5159.1,2236.7,5172.5,1],[2236.7,5172.5,2251.0,5202.0,0],[2236.7,5172.5,2264.9,5149.0,0],[2236.7,5172.5,2271.1,5179.0,1],[2251.0,5202.0,2258.3,5237.9,0],[2271.1,5179.0,2531.1,5148.5,1],[2879.2,5107.1,3102.2,5192.5,1],[3102.2,5192.5,3129.5,5203.2,1],[3132.1,5205.2,3176.7,5202.1,1],[3169.4,5015.2,3181.1,4952.5,1],[3176.7,5202.1,3262.5,5196.1,1],[3181.1,4952.5,3195.1,4883.7,1],[3195.1,4883.7,3202.3,4831.6,1],[3202.3,4831.6,3276.0,4587.3,1],[3262.5,5196.1,3342.7,5207.9,1],[3472.7,4035.5,3489.2,3949.2,1],[3489.2,3949.2,3529.1,3883.8,1],[3529.1,3883.8,3599.9,3770.9,1],[3599.9,3770.9,3648.4,3693.6,1],[3648.4,3693.6,3688.9,3625.8,1],[3688.9,3625.8,3722.2,3573.2,1],[4104.6,3625.3,4099.4,3595.5,0]],luci:[[-42.0,-178.3],[-25.6,-199.3],[24.1,529.2],[31.0,516.5],[35.7,548.1],[41.6,570.4],[48.6,590.1],[56.7,610.8],[304.5,1677.1],[491.3,-461.5],[492.6,-437.4],[511.7,-225.3],[518.3,1584.2],[520.9,1573.0],[526.5,-223.3],[538.3,-209.1],[538.9,-235.4],[558.4,-187.6],[621.8,-56.3],[624.6,-29.6],[633.3,-191.0],[638.2,1876.0],[642.2,-23.3],[646.9,-197.6],[652.5,-9.8],[664.9,2180.6],[681.9,2218.3],[748.9,2411.3],[754.9,2424.6],[756.9,2189.5],[758.2,2436.0],[764.3,2402.3],[773.2,2431.7],[781.9,2480.1],[805.1,2492.4],[1926.5,1429.9],[1934.9,1442.8]],bunker:[[1156.2,4415.8,1155.7,4416.3,1155.4,4417.1,1155.5,4417.8,1155.9,4418.2,1156.3,4418.6,1157.1,4418.8,1157.7,4418.7,1158.4,4417.8,1158.6,4417.2,1158.4,4416.5,1159.1,4412.8,1156.8,4412.5],[1282.5,4540.5,1281.8,4540.4,1280.9,4540.8,1280.5,4541.3,1280.4,4541.9,1280.3,4542.5,1280.7,4543.3,1281.1,4543.7,1282.4,4543.7,1283.0,4543.4,1283.4,4542.8,1286.9,4540.8,1285.6,4538.8]]};

  // The bridges' pavements, OpenStreetMap (ODbL 1.0, 26. 12. 2026): [d0, d1, side] where a footway runs over the lap's bridge beside the road
  // (ways 1443979293, 653726464, 653726469, 1204731264, 1204731266, 1119053106); the other bridges have none
  const LV_MOST = [[983, 1019, 1], [12444, 12591, 1], [12444, 12591, -1], [15414, 15455, -1], [15485, 15546, -1], [17474, 17491, -1]];
  const LV_OBOKI = [1000, 1180];   // the railway's viaduct with the stone arches, where it crosses the road (metres after the start)

  function* buildLivorno(scene, tex, opts) {
    const R = rng(1922), N = T.N, ds = T.ds, sStart = T.startS, def = T.def, L = T.len, LD = LV_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: (x, z) => Math.max(nrGround(x, z), SEA), props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => ((s - sStart) % L + L) % L, sAt = (d) => ((sStart + d) % L + L) % L;
    nrPrep();
    yield;
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    // the scenery's surfaces by the vertex's own colour, no vertex more: a terracotta slope in rows of curved tiles (coppi, about 0.25 m apart, courses of 0.42 m
    // down the slope, some darker with lichen), an upright pale wall with uneven, weathered plaster, a clipped hedge in leaves; each fades out where it is finer than a pixel
    // (the varyings after gl_Position: js/perf-mesta.js still draws only the seen stretch of the mesh)
    const videz = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLvP;\nvarying vec3 vLvN;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvLvP = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz; vLvN = mat3( modelMatrix ) * normal;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLvP;\nvarying vec3 vLvN;\n' +
        'float lvH( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }\n' +
        'float lvNo( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( lvH( i ), lvH( i + vec2( 1.0, 0.0 ) ), f.x ), mix( lvH( i + vec2( 0.0, 1.0 ) ), lvH( i + 1.0 ), f.x ), f.y ); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\n{ vec3 n = normalize( vLvN ), c = vColor.rgb; float a = abs( n.y );\n' +
          'if ( c.r > 1.5 * c.g && c.g > c.b && a > 0.5 && a < 0.985 ) { vec2 d = normalize( n.xz ); float u = dot( vLvP.xz, vec2( -d.y, d.x ) ) * 4.0, v = vLvP.y / max( 0.1, sqrt( 1.0 - a * a ) ) * 2.4, w = fwidth( u ), y = fwidth( v );\n' +
          'float row = 0.5 + 0.5 * cos( 6.2832 * u ), t = lvH( vec2( floor( u ), floor( v ) ) ), co = smoothstep( 0.0, 0.2 + y, fract( v ) );\n' +
          'float k = mix( 0.62 + 0.46 * row, 0.85, smoothstep( 0.3, 0.8, w ) ) * mix( 0.8 + 0.2 * co, 0.95, smoothstep( 0.3, 0.8, y ) ) * mix( 0.84 + 0.36 * t, 1.02, smoothstep( 0.5, 1.4, max( w, y ) ) );\n' +
          'float li = smoothstep( 0.5, 0.85, lvNo( vLvP.xz * 0.9 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.5, 0.4, 0.3 ), 0.2 ) * k * 1.1 * mix( vec3( 1.0 ), vec3( 0.8, 0.92, 0.95 ), li ); }\n' +
          'else if ( c.g > c.r * 1.12 && c.g > c.b * 1.3 ) { vec2 q = a > 0.6 ? vLvP.xz : vec2( vLvP.x + vLvP.z, vLvP.y ); float w = fwidth( q.x ) + fwidth( q.y ), l = lvNo( q * 3.1 ) * 0.55 + lvNo( q * 9.0 ) * 0.45; diffuseColor.rgb *= mix( 0.45 + 1.05 * l, 0.97, smoothstep( 0.15, 0.5, w ) ) * ( 0.82 + 0.36 * lvNo( q * 0.6 ) ); }\n' +
          'else if ( a < 0.2 && c.r > 0.7 && c.b > 0.42 ) { float q = vLvP.x + vLvP.z * 1.3; float b = lvNo( vec2( q * 0.45, vLvP.y * 0.6 ) ), st = lvNo( vec2( q * 2.6, vLvP.y * 0.22 ) ), f = lvNo( vec2( q * 5.0, vLvP.y * 6.0 ) );\n' +
          'diffuseColor.rgb *= vec3( 0.86, 0.85, 0.83 ) + vec3( 0.12, 0.13, 0.15 ) * b + 0.08 * st + 0.05 * f; } }');
    };
    // the old towers', the castles' and the ruins' walls: courses of sandstone blocks about 0.4 m high, uneven in length and tone, dark joints, streaks and lichen
    const kamM = new THREE.MeshLambertMaterial({ vertexColors: true });
    kamM.onBeforeCompile = (sh) => { videz(sh); const f = sh.fragmentShader, a = f.indexOf('{ vec3 n = normalize( vLvN )'), b = f.indexOf('#include <map_fragment>') > a ? f.indexOf('#include <map_fragment>') : f.indexOf('#include <alphamap_fragment>');
      sh.fragmentShader = f.slice(0, a) + '{ vec3 n = normalize( vLvN ); if ( abs( n.y ) < 0.5 ) { float z = dot( vLvP.xz, normalize( vec2( - n.z, n.x ) ) ) + 0.05 * lvNo( vLvP.xz * 3.0 ), h = vLvP.y * 2.4 + 0.12 * lvNo( vec2( z * 0.8, vLvP.y ) ), i = floor( h ), t = lvH( vec2( i, 3.0 ) ), u = z * ( 1.1 + 0.8 * t ) + 7.0 * t, m = floor( u ), k = lvH( vec2( m, i ) ), w = fwidth( h ), y = fwidth( u ), p = fract( h ), q = fract( u );\n' +
        'float j = smoothstep( 0.0, 0.09 + w, min( p, 1.0 - p ) ) * smoothstep( 0.0, 0.06 + y, min( q, 1.0 - q ) ), far = smoothstep( 0.35, 0.9, max( w, y ) );\n' +
        'diffuseColor.rgb *= mix( ( 0.7 + 0.3 * j ) * ( 0.92 + 0.3 * k ), 1.0, far ) * ( 0.94 + 0.2 * lvNo( vec2( z * 0.5, vLvP.y * 0.16 ) ) ) * mix( vec3( 1.0 ), vec3( 0.84, 0.88, 0.84 ), smoothstep( 0.55, 0.85, lvNo( vec2( z, vLvP.y ) * 0.7 ) ) ); } }\n' + f.slice(b); };
    kamM.customProgramCacheKey = () => 'lvKamen';
    matV.onBeforeCompile = videz; matV.customProgramCacheKey = () => 'lvVidez';
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    // what keeps the trees off (the buildings, the crowds, the start), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    // ---- the coast: the signed distance to OSM's coastline (+ on the sea: the land lies on the left of each line), the sea's floor under the shore ----
    const CO = [], CH = 48, chash = new Map(), ck = (i, j) => (i + 32768) * 65536 + (j + 32768);   // (a number for a cell's key, not a string: seaD is asked for every vertex and plant, the start on a phone waited for it; the same cells, the same answer)
    for (const fl of LD.coast) { for (let k = 0; k + 3 < fl.length; k += 2) CO.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3]]); }
    CO.forEach((e, n) => { const x0 = Math.floor(Math.min(e[0], e[2]) / CH), x1 = Math.floor(Math.max(e[0], e[2]) / CH), z0 = Math.floor(Math.min(e[1], e[3]) / CH), z1 = Math.floor(Math.max(e[1], e[3]) / CH);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = ck(i, j); let Lc = chash.get(k); if (!Lc) chash.set(k, Lc = []); Lc.push(n); } });
    // (for seaD: the cells' lists in a plain array over the coast's cells (none outside them), and each piece once: its start, its direction and
    // its length squared, in one flat array; the same sums as before, so the same distances)
    let ci0 = 1e9, ci1 = -1e9, cj0 = 1e9, cj1 = -1e9; for (const k of chash.keys()) { const i = Math.floor(k / 65536) - 32768, j = k % 65536 - 32768; ci0 = Math.min(ci0, i); ci1 = Math.max(ci1, i); cj0 = Math.min(cj0, j); cj1 = Math.max(cj1, j); }
    const CW = Math.max(0, cj1 - cj0 + 1), CC = new Array(Math.max(0, (ci1 - ci0 + 1) * CW)).fill(null); for (const [k, Lc] of chash) CC[(Math.floor(k / 65536) - 32768 - ci0) * CW + k % 65536 - 32768 - cj0] = Lc;
    const cell = (i, j) => i < ci0 || i > ci1 || j < cj0 || j > cj1 ? null : CC[(i - ci0) * CW + j - cj0];
    const CF = new Float64Array(CO.length * 5); CO.forEach(([ax, az, bx, bz], n) => { const vx = bx - ax, vz = bz - az; CF.set([ax, az, vx, vz, vx * vx + vz * vz || 1], n * 5); });
    // seaD's last answers by the point (a table of 8192: the ground, its colour and the plants ask for the same points, Livorno 6 calls in 10 again); the same point, the same answer
    const SDM = 8191, sdX = new Float64Array(SDM + 1).fill(NaN), sdZ = new Float64Array(SDM + 1), sdV = new Float64Array(SDM + 1);
    const seaD = (x, z) => {   // (a piece farther than the best one so far is passed over on its squared distance, without Math.hypot: the result is the same, docs/nalaganje-telefon.md)
      const m = ((x * 16) ^ (z * 16 * 31)) & SDM; if (sdX[m] === x && sdZ[m] === z) return sdV[m];
      let bd = 1e9, bd2 = Infinity, bs = 1; const i0 = Math.floor(x / CH), j0 = Math.floor(z / CH);
      for (let r = 0; r <= 3 && bd > r * CH - CH; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const Lc = cell(i, j); if (!Lc) continue;
        for (let q = 0; q < Lc.length; q++) { const o = Lc[q] * 5, ax = CF[o], az = CF[o + 1], vx = CF[o + 2], vz = CF[o + 3], u = ((x - ax) * vx + (z - az) * vz) / CF[o + 4], t = u < 0 ? 0 : u > 1 ? 1 : u, dx = x - ax - vx * t, dz = z - az - vz * t;
          if (dx * dx + dz * dz > bd2) continue; const d = Math.hypot(dx, dz);
          if (d < bd) { bd = d; bd2 = d * d * (1 + 1e-9); bs = (dx * vz - dz * vx) > 0 ? -1 : 1; } } }
      let v;
      if (bd > 25 || bd > 1e8) { const sea = nrDem(x, z) < SEA + 0.6; v = (bd > 1e8 ? 200 : bd) * (sea ? 1 : -1); }   // (away from the line its side by the heights: past a piece's end the line's own side is unreliable)
      else v = bd * bs;
      sdX[m] = x; sdZ[m] = z; sdV[m] = v; return v; };
    // the road on its bridges (over the coves and the streams): the ground under them as the land is, not raised to the road
    const BR = (LD.bridges || []).filter(([a, b]) => b - a > 20).map(([a, b]) => [sAt(a), sAt(b)]);
    const bridgeAt = new Uint8Array(N); for (const [a, b] of BR) for (let s = a - 4; s <= b + 4; s += ds / 2) bridgeAt[T.idx(s)] = 1;
    // (no grass clumps on a bridge: the shared verge leaves out these circles along the decks)
    out.cestaKrogi = []; for (const [a, b] of BR) for (let s = a - 4; s <= b + 4; s += 5) { const i = T.idx(s); out.cestaKrogi.push([T.px[i], T.pz[i], Math.max(T.bl[i], T.br[i]) + 2.4]); }
    const BRC = BR.map(([a, b]) => { const i = T.idx((a + b) / 2); return [T.px[i], T.pz[i], ((b - a) / 2 + 40) ** 2]; });   // (a quick test before nrNear)
    out.cestaRob = BR.map(([a, b]) => [a - 4, (b < a ? b + L : b) + 4, 0]);   // (World.cesta: the asphalt's edge whole on the bridges, between their parapets)
    const underBridge = (n) => { if (n.i < 0 || n.dd > 30) return false; const s = n.i * ds; for (const [a, b] of BR) if (s > a - 6 && s < b + 6) return true; return false; };
    // ---- the railway by the road (OSM): the tracks' own even grade. The 30 m heights do not know the line's cuttings and banks, so each stretch laid
    // on the ground lay buried at one end and in the air at the other, and the viaducts on the valley's floor (the user's list on #1627). The grade:
    // never above the land where the line runs on it and never steeper than 2.5 %, level over the valleys between their two ends, over the road at
    // Ardenza at its bridge's height; the land is cut down to it below (P.pad), a bank carries it where the land falls away ----
    const RL = { runs: [], cut: [], hash: new Map() };
    {
      const sst = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
      const raw = (x, z) => { const n = nrNear(x, z); if (n.i < 0) return nrDem(x, z); const dd = n.dd, hr = n.hn + (n.h - n.hn) * sst(0, 6, dd) - 0.3; return dd <= 1 ? hr : hr + (nrDem(x, z) - hr) * sst(2, 60, dd); };
      const all = [], src = [], tunEnds = [];
      for (const [, tun, fl] of LD.rail) if (tun) tunEnds.push([fl[0], fl[1]], [fl[fl.length - 2], fl[fl.length - 1]]);
      for (const [brg, tun, fl] of LD.rail) {
        if (tun) continue;
        let run = null; const nP = fl.length / 2;
        const put = (x, z, end) => {
          if (nrDist(x, z) > 64) { run = null; return; }
          const q = { x, z, way: !!brg, brg: false, g: 0, y: 0, e: 0, anchor: false, portal: false, def: 0, sx: 0, sz: 0 };
          if (end && !brg) for (const [tx, tz] of tunEnds) if ((tx - x) ** 2 + (tz - z) ** 2 < 4) q.portal = true;
          if (!run) RL.runs.push(run = []); run.push(q); all.push(q);
        };
        put(fl[0], fl[1], true);
        for (let k = 1; k < nP; k++) { const ax = fl[2 * k - 2], az = fl[2 * k - 1], bx = fl[2 * k], bz = fl[2 * k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 8));
          for (let j = 1; j <= n; j++) put(ax + (bx - ax) * j / n, az + (bz - az) * j / n, k === nP - 1 && j === n); }
      }
      RL.runs = RL.runs.filter(r => r.length > 1);
      // (the road here is wider than the real one, and by it OSM's tracks would lie inside its barriers: where a track runs along the road it is moved
      // out to 3 m past the barrier, its neighbour with it; the most 7 m, by the lay-by at 14.1 km)
      for (const run of RL.runs) run.forEach((q, k) => { const p = run[Math.max(0, k - 1)], r = run[Math.min(run.length - 1, k + 1)], dl = Math.hypot(r.x - p.x, r.z - p.z) || 1, n = nrNear(q.x, q.z); if (n.i < 0) return;
        const i = n.i, along = Math.abs(((r.x - p.x) * -T.nz[i] + (r.z - p.z) * T.nx[i]) / dl), sd = n.lat < 0 ? -1 : 1; if (along < 0.8) return;
        q.def = Math.max(0, (sd > 0 ? T.br[i] : T.bl[i]) + 3.0 - Math.abs(n.lat)); q.sx = T.nx[i] * sd; q.sz = T.nz[i] * sd; });
      const mov = all.filter(q => q.def > 0);
      for (const q of all) { let m = 0, mp = null; for (const p of mov) { const d2 = (p.x - q.x) ** 2 + (p.z - q.z) ** 2; if (d2 > 1600) continue; const v = p.def * (1 - d2 / 1600); if (v > m) { m = v; mp = p; } } q.m = m; q.mp = mp; }
      for (const q of all) if (q.mp) { q.x += q.mp.sx * q.m; q.z += q.mp.sz * q.m; }
      for (const q of all) { const n = nrNear(q.x, q.z), over = q.way && n.i >= 0 && Math.abs(n.lat) < T.wAt(n.i) + 3; q.brg = q.way || underBridge(n); q.anchor = over; if (over) q.e = n.hn + 6.62; if (!q.brg) q.g = raw(q.x, q.z); }
      const val = all.filter(q => !q.brg), anc = all.filter(q => q.anchor);
      for (const q of val) { let e = q.g; for (const p of val) { const v = p.g + 0.025 * Math.hypot(p.x - q.x, p.z - q.z); if (v < e) e = v; }
        for (const p of anc) { const v = p.e - 0.02 * Math.hypot(p.x - q.x, p.z - q.z); if (v > e) e = v; } q.e = e; src.push(q); }
      for (const p of anc) src.push(p);
      for (const q of all) { let sw = 0, sy = 0; for (const p of src) { const d2 = (p.x - q.x) ** 2 + (p.z - q.z) ** 2; if (d2 > 160000) continue; const w = 1 / ((d2 + 225) * (d2 + 225)); sw += w; sy += w * p.e; }
        q.y = sw > 0 ? sy / sw : raw(q.x, q.z) + 0.3; }
      for (const q of val) { RL.cut.push(q); for (let a = Math.floor((q.x - 30) / 32); a <= Math.floor((q.x + 30) / 32); a++) for (let b = Math.floor((q.z - 30) / 32); b <= Math.floor((q.z + 30) / 32); b++) { const k = a + ',' + b; let Lc = RL.hash.get(k); if (!Lc) RL.hash.set(k, Lc = []); Lc.push(q); } }
    }
    const railCut = (x, z, h) => {   // (the cutting: level 9 m either side of a track, half a metre under its ballast, then up at 1 in 1; never inside the road's edge)
      const Lc = RL.hash.get(Math.floor(x / 32) + ',' + Math.floor(z / 32)); if (!Lc) return h;
      let lim = h; for (const q of Lc) { const v = q.y - 0.5 + Math.max(0, Math.hypot(q.x - x, q.z - z) - 9); if (v < lim) lim = v; }
      if (lim >= h) return h; const n = nrNear(x, z); return n.i >= 0 && n.dd < 2.5 ? h : lim; };
    // the inside of a bend and the arms of a hairpin: how far from the axis a sample's strip may reach before it crosses another sample's (FL: the
    // middle line between the two arms, or the bend's centre), and the height there over the sample (YM: half way to the other arm). In the hairpins
    // the barrier's offset (13 m) is more than the radius (9-12 m), so the rail and the strip folded back over themselves, and the terrain's 8 m
    // grid ran from the upper arm over the lower one's asphalt (FC: the samples it is cut down to, P.pad). The look alone: T.bl / T.br stay
    const FL = [new Float32Array(N).fill(99), new Float32Array(N).fill(99)], YM = [new Float32Array(N), new Float32Array(N)], FC = new Map();
    { const cell = (v) => Math.floor(v / 32), H = new Map(), put = (M, a, b, v) => { const k = a + ',' + b, l = M.get(k); if (l) l.push(v); else M.set(k, [v]); };
      for (let i = 0; i < N; i++) put(H, cell(T.px[i]), cell(T.pz[i]), i);
      for (let i = 0; i < N; i++) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const j of H.get((cell(T.px[i]) + a) + ',' + (cell(T.pz[i]) + b)) || []) {
        const k = Math.abs(i - j); if (Math.min(k, N - k) < 3) continue; const dx = T.px[j] - T.px[i], dz = T.pz[j] - T.pz[i], d2 = dx * dx + dz * dz; if (d2 > 1000) continue;
        const v = dx * T.nx[i] + dz * T.nz[i], si = v > 0 ? 1 : 0, R = d2 / (2 * Math.abs(v) + 1e-6); if (R < FL[si][i]) { FL[si][i] = R; YM[si][i] = (T.hy[j] - T.hy[i]) / 2; } }
      for (const si of [0, 1]) { const f = FL[si], y0 = YM[si].slice(), bar = si ? T.br : T.bl;
        for (let i = 0; i < N; i++) { if (bridgeAt[i] || f[i] >= bar[i] + 3.2) continue;
          let sw = 0, sy = 0; for (let k = -4; k <= 4; k++) { const j = (i + k + N) % N; if (f[j] < bar[j] + 3.2) { sw += 5 - Math.abs(k); sy += (5 - Math.abs(k)) * y0[j]; } }
          YM[si][i] = sy / sw - 0.3; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) put(FC, cell(T.px[i]) + a, cell(T.pz[i]) + b, si ? i : -i - 1); } } }
    const foldCut = (x, z, h) => { const Lc = FC.get(Math.floor(x / 32) + ',' + Math.floor(z / 32)); if (!Lc) return h;
      for (const q of Lc) { const i = q < 0 ? -q - 1 : q, dx = x - T.px[i], dz = z - T.pz[i]; if ((dx * T.nx[i] + dz * T.nz[i]) * (q < 0 ? -1 : 1) < -1) continue;
        const d = Math.hypot(dx, dz) - T.wAt(i); if (d < 11.5) h = Math.min(h, T.hy[i] - 0.35 + 0.1 * Math.max(0, d)); }
      return h; };
    P.pad = (x, z, h) => {
      const sd = seaD(x, z);
      if (sd > 0) h = Math.min(h, SEA - 0.6 - Math.min(sd, 70) * 0.07);   // the sea's floor, deeper away from the shore
      for (const [bx, bz, r2] of BRC) if ((x - bx) ** 2 + (z - bz) ** 2 < r2) { if (underBridge(nrNear(x, z))) h = Math.min(h, Math.max(nrDem(x, z) - 0.5, SEA - 2)); break; }
      h = foldCut(x, z, h);
      return RL.cut.length ? railCut(x, z, h) : h; };
    // on a bridge the ground is its deck (between the parapets and 1.2 m past them): the boards, the cameras and whatever falls stand on it
    const deckH = (x, z) => { for (const [bx, bz, r2] of BRC) if ((x - bx) ** 2 + (z - bz) ** 2 < r2) { const n = nrNear(x, z); if (!underBridge(n)) return null; const i = n.i, lat = n.lat, hn = n.hn;
      return lat > -(T.bl[i] + 1.2) && lat < T.br[i] + 1.2 ? hn - 0.05 : null; } return null; };
    const groundH = (x, z) => { const g = nrGround(x, z), d = BRC.length ? deckH(x, z) : null; return d != null ? Math.max(g, d) : g; };
    out.groundH = groundH; out.camFloor = (x, z) => Math.max(groundH(x, z), SEA);
    // the ground's colours (the dry Tuscan coast): straw and olive in patches, the macchia, the woods' dark canopy farther out and the needles
    // under the trees near the road, the dust of the towns, the sandstone rocks by the sea and on the steep banks, the sand of the beaches
    let VG = null;
    P.colFn = (x, z, ny, dd, cov, o, plants) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), sd = seaD(x, z), h = nrDem(x, z);
      let r = 0.84 + (m - 0.5) * 0.22, g = 0.86 + (m - 0.5) * 0.14 + (q - 0.5) * 0.08, b = 0.52 + (q - 0.5) * 0.08;
      const gr = sstep(0.55, 0.85, P.n2(x, z)) * 0.5; r -= gr * 0.18; g -= gr * 0.02; b -= gr * 0.06;   // (greener patches)
      r = lerp(r, 0.62, sc * 0.8); g = lerp(g, 0.66, sc * 0.8); b = lerp(b, 0.42, sc * 0.8);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.34 + m * 0.06, can * 0.92); g = lerp(g, 0.45 + m * 0.05, can * 0.92); b = lerp(b, 0.27, can * 0.92);
      r = lerp(r, 0.6, cv * 0.85); g = lerp(g, 0.53, cv * 0.85); b = lerp(b, 0.4, cv * 0.85);
      if (plants) { o[0] = r; o[1] = g; o[2] = b; return o; }
      if (VG) { r *= VG[0]; g *= VG[1]; b *= VG[2]; }   // (Realizem G: the measured hue on the plants' colours, not on the towns, rocks and sand)
      const k = 0.96 + (q - 0.5) * 0.12; const vrt = sstep(0.4, 0.6, P.n4(x * 0.7 + 40, z * 0.7 - 25)), sk = se * 0.8;   // (the towns: watered gardens beside swept yards and gravel)
      r = lerp(r, lerp(0.84, 0.5, vrt) * k, sk); g = lerp(g, lerp(0.79, 0.58, vrt) * k, sk); b = lerp(b, lerp(0.68, 0.36, vrt) * k, sk);
      const rk = Math.max(sstep(-40, -6, sd) * (h > 1.5 ? 1 : 0.35), sstep(0.9, 0.66, ny) * 0.95);
      r = lerp(r, 0.78 + q * 0.1, rk); g = lerp(g, 0.73 + q * 0.09, rk); b = lerp(b, 0.61 + q * 0.08, rk);
      if (sd > -16 && h < 2.0) { const t = sstep(-16, -6, sd) * sstep(2.0, 1.1, h); r = lerp(r, 1.12, t); g = lerp(g, 1.04, t); b = lerp(b, 0.84, t); }
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.86, t); g = lerp(g, 0.82, t); b = lerp(b, 0.72, t); }
      o[0] = r; o[1] = g; o[2] = b; if (OK) OK.tla(x, z, o); return o; };   // (OSM's beaches, rocks and quarry: js/world-livorno-okolica.js)
    let OK = null;
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(lvGroundTex()), vertexColors: true });
    // the sandstone's layers on the steep faces (the coast of Calafuria, the road's cuttings): pale ledges and dark joints about a metre apart, a little tilted
    // and uneven; on the gentle ground nothing
    // the low macchia on the open headlands of Calafuria (the macchia and the garrigue on the sandstone, as the reserve is described; ESA WorldCover has grass and
    // bare ground there, 13.4-14.5 km): dark cushions of about a metre, grown together into clumps, with a lit top and a dark foot, bare sand and stone between them, denser away from the sea; only within
    // the circle round 13.9 km, only on open ground (not under the woods, whose colour is already dark). The cushions' size and shades are an estimate
    const iM = Math.round((13900 + T.startS) / T.ds) % N, uMak = { value: new THREE.Vector4(T.px[iM], T.pz[iM], 620, SEA + 1.6) };
    // (the noise from a table of 256 x 256 random bytes, read alike by the shader and by makiAt below, so the bushes stand exactly on the shader's thickets)
    const NOB = new Uint8Array(65536 * 4), uNo = { value: null }; { const rn = rng(1933); for (let k = 0; k < 65536; k++) NOB[4 * k] = NOB[4 * k + 1] = NOB[4 * k + 2] = NOB[4 * k + 3] = Math.floor(rn() * 256); }
    { const t = new THREE.DataTexture(NOB, 256, 256, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; uNo.value = ownTex(t); }
    const noT = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (m, n) => NOB[((n & 255) * 256 + (m & 255)) * 4] / 255; return lerp(lerp(q(i, j), q(i + 1, j), a), lerp(q(i, j + 1), q(i + 1, j + 1), a), b); };
    // how deep in a thicket the point lies (0 at its edge, about 0.2 in its middle, below 0 outside), as the shader's c - lim; rob: 1 on the land, 0 at the rail
    const makiAt = (x, z, rob) => noT(x * 0.27, z * 0.27) * 0.3 + noT(x * 0.95 + 7, z * 0.95 + 7) * 0.45 + noT(x * 2.3 + 1, z * 2.3 + 1) * 0.25 - lerp(0.7, 0.47, sstep(0.25, 0.75, noT(x * 0.075, z * 0.075))) - (1 - rob) * 0.16;
    const MAKI = '{ vec2 q = vPlast.xz; float o = ( 1.0 - smoothstep( 0.8, 1.0, distance( q, uMak.xy ) / uMak.z ) ) * smoothstep( 0.0, 2.5, vPlast.y - uMak.w ) * smoothstep( 0.6, 0.78, vPlast.w ) * smoothstep( 0.6, 0.74, vColor.r ) * smoothstep( 0.0, 0.5, vRob );\n' +
      'if ( o > 0.0 ) { float g = lvT( q * 0.075 ), c = lvT( q * 0.27 ) * 0.3 + lvT( q * 0.95 + 7.0 ) * 0.45 + lvT( q * 2.3 + 1.0 ) * 0.25, l = lvT( q * 5.0 ), lim = mix( 0.7, 0.47, smoothstep( 0.25, 0.75, g ) ) + ( 1.0 - vRob ) * 0.16;\n' +
      'float e = smoothstep( lim - 0.03, lim + 0.09, c ), foot = smoothstep( lim - 0.07, lim, c ), top = smoothstep( lim, lim + 0.2, c ), y = dot( diffuseColor.rgb, vec3( 0.33 ) );\n' +
      'vec3 tl = mix( diffuseColor.rgb, y * vec3( 1.16, 1.03, 0.82 ), 0.6 ) * ( 0.88 + 0.2 * l ) * ( 1.0 - 0.3 * foot );\n' +
      'vec3 gr = mix( vec3( 0.17, 0.2, 0.115 ), vec3( 0.29, 0.3, 0.17 ), lvT( q * 0.31 + 3.0 ) ) * ( 0.5 + 0.55 * top + 0.35 * l ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( tl, gr, e ), o ); } }\n';
    // the verge's ground close to: tufts of dry grass and bare spots of about a metre (one look at the noise picture, for speed; not on a bridge's
    // concrete, whose colour is not warmer than grey)
    const TRAVA = 'diffuseColor.rgb *= mix( vec3( 1.04, 1.03, 1.0 ), vec3( 0.86, 0.89, 0.78 ), texture2D( uNo, vPlast.xz * 0.0055 ).r * clamp( ( vColor.r - vColor.b ) * 8.0 - 0.6, 0.0, 1.0 ) );\n';
    const plasti = (maki) => (sh) => {
      sh.uniforms.uMak = uMak; sh.uniforms.uNo = uNo;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vPlast;\nvarying float vRob;' + (maki ? '' : '\nattribute float aRob;'))
        .replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 lvW = modelMatrix * vec4( transformed, 1.0 ); vPlast = vec4( lvW.xyz, normalize( mat3( modelMatrix ) * normal ).y ); vRob = ' + (maki ? '1.0' : 'aRob') + '; }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vPlast;\nvarying float vRob;\nuniform vec4 uMak;\nuniform sampler2D uNo;\n' +
        'float lvT( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return texture2D( uNo, ( i + f + 0.5 ) / 256.0 ).r; }\n' +
        'float lvR( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }\n' +
        'float lvN( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( lvR( i ), lvR( i + vec2( 1.0, 0.0 ) ), f.x ), mix( lvR( i + vec2( 0.0, 1.0 ) ), lvR( i + 1.0 ), f.x ), f.y ); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\n{ float lvS = 1.0 - smoothstep( 0.56, 0.74, vPlast.w );\n' +
          'if ( lvS > 0.0 ) { vec3 q = vPlast.xyz; float z = q.x * 0.71 - q.z * 0.71, h = q.y * 0.85 + q.x * 0.09 - q.z * 0.06 + 0.35 * lvN( vec2( z * 0.16, q.y * 0.3 ) ) + 0.12 * lvN( vec2( z * 0.7, q.y ) );\n' +
          'float n = floor( h ), v = lvR( vec2( n, 3.0 ) ), f = fract( h ), w = fwidth( h ), g = 0.45 + 0.4 * lvR( vec2( n, 9.0 ) ), a = z * ( 0.16 + 0.2 * v ) + 7.0 * v + 0.3 * lvN( vec2( z, q.y * 2.0 ) ), m = floor( a ), t = lvR( vec2( n, m ) ), y = fwidth( a );\n' +
          'float j = smoothstep( 0.0, 0.1 + 0.1 * t + w, f ) * ( 0.86 + 0.14 * smoothstep( 0.0, 0.06 + w, abs( f - g ) ) ) * ( 1.0 - 0.22 * step( 0.55, t ) * ( 1.0 - smoothstep( 0.0, 0.03 + y, fract( a ) ) ) );\n' +
          'float kr = smoothstep( 0.46, 0.66, lvN( vec2( z * 0.22, q.y * 0.35 ) ) * 0.7 + lvN( vec2( z * 0.9, q.y * 1.3 ) ) * 0.3 );\n' +
          'diffuseColor.rgb *= mix( 1.0, mix( mix( 0.8 + 0.2 * j, 0.94, smoothstep( 0.12, 0.45, w ) ) * ( 0.86 + 0.12 * t + 0.14 * v ), 0.8, kr * 0.7 ), lvS ); }\n' + (maki ? '' : TRAVA) + MAKI + '}');
    };
    gMat.onBeforeCompile = plasti(true); gMat.customProgramCacheKey = () => 'lvPlasti3m';
    const vMat = gMat.clone(); vMat.onBeforeCompile = plasti(false); vMat.customProgramCacheKey = () => 'lvPlasti4t';   // (the verges: aRob 0 at the asphalt and the rail, 1 at the outer edge, where the thickets of the land behind come in and thin out towards the rail)
    // Realizem G: the ground's multiplier from the plants' colours on the open land (the grass picture's base tone 196 / 192 / 182), before any
    // tile asks for a colour; the leaves' below, before the trees go in
    const Lg = NRC * 32, PL = [0, 0, 0];
    VG = World.rastje ? World.rastje.tla(def, { lc: nrLC, dist: nrDist, gcol: (x, z) => P.colFn(x, z, 1, 99, 0, PL, true).slice(), avg: [196, 192, 182],
      x0: G.x0, z0: G.z0, x1: G.x0 + G.ntx * Lg, z1: G.z0 + G.ntz * Lg }) : null;
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the verges between the asphalt, the walls and the terrain (lifted onto the ground where it rises) ---- */
    const fold = (i, side) => { const si = side > 0 ? 1 : 0; return !bridgeAt[i] && FL[si][i] < (si ? T.br[i] : T.bl[i]) + 0.3; };   // (no rail here: its line lies past the middle)
    /* the hills behind the barrier line (def.hills by tools/livorno-hribi.mjs, Track.hill; the user, 24. 12. 2026: »Tam kjer je hrib ni treba da je
       ograja saj avto zapelje v hrib«): no rail there, the verge runs on up the hill's foot as the cars find it. hillIn: a point (nrNear) nearer
       the road than a car gets there and 0.6 m (no tree there); hold: a solid thing by the road, [x, z, radius], which the hill's soft limit
       stops short of (out.hillProbe.holds, read by the tool) */
    const onHill = (i, side) => !!(T.hill && T.hill.on[side > 0 ? 1 : 0][i]), HOLDS = [], hold = (x, z, r) => HOLDS.push([x, z, r]);
    const hillIn = (nn) => { if (nn.i < 0 || !onHill(nn.i, nn.lat)) return false; const lm = T.hill.lim[nn.lat > 0 ? 1 : 0]; let m = 0; for (let k = -2; k <= 2; k++) m = Math.max(m, lm[(nn.i + k + N) % N]); return nn.dd < m + 0.6; };
    const vergeRow = (i, side, bare) => {   // (bare: without the hills)
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      if (bridgeAt[i]) return [[w, 0.0], [w + 0.8, -0.02], [Math.max(w + 1.2, bar - 0.3), -0.03], [bar + 0.6, -0.03], [bar + 0.95, -0.04]];   // (on a bridge the strip is its deck's concrete, whole between the parapets: no sand, nothing past the deck's edge)
      if (!bare && onHill(i, side)) { const Y = T.hill.y[side > 0 ? 1 : 0], D = T.hill.d, b = i * T.hill.k; return [[w, 0.0], lift(Math.max(w + 0.4, bar - 0.05), -0.02), [bar + D[0], Y[b]], [bar + D[1], Y[b + 1]], [bar + D[2], Y[b + 2]]]; }   // (2.1 m past the line; the terrain on up the hill)
      const si = side > 0 ? 1 : 0, m = Math.max(FL[si][i], w + 1);
      if (m < bar + 3.2) {   // (cut at the middle line, where the two arms' strips meet at one height)
        const c = (o) => Math.min(o, m), u = lerp(-0.4, YM[si][i], sstep(bar + 3.2, bar + 1.6, m)), o2 = c(Math.max(w + 1.2, bar - 0.3)), o3 = c(bar + 0.8), e = clamp(m - 3, w + 0.8, bar - 0.3), t = (o) => sstep(e, m, o), h = (o, b) => lerp(b, u, t(o));
        return [[w, 0.0], [w + 0.8, -0.04], lift(o2, h(o2, -0.08)), lift(o3, h(o3, -0.16)), lift(m, u)];
      }
      return [[w, 0.0], [w + 0.8, -0.04], lift(Math.max(w + 1.2, bar - 0.3), -0.08), lift(bar + 0.8, -0.16), lift(bar + 3.2, -9)];   // (the outer edge on the ground itself: on a steep bank it hung over it as a ledge)
    };

    /* ---- the side roads for the look (World.cesta's stranske, LD.side from OpenStreetMap): measured here, before the road and the
       barriers, whose edge lines, rail and walls leave the mouths open; the strips (over the verges), the barriers and the paint are built
       with the terrain. Nothing of the track's model changes: the invisible barrier stays on the fence line ---- */
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a, i = ((a % N) + N) % N; if (t < 1e-4) return Pt(i, o, y); const p = Pt(i, o, y), q = Pt((i + 1) % N, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    const wF = (f) => { const a = Math.floor(f), i = ((a % N) + N) % N; return lerp(T.wAt(i), T.wAt((i + 1) % N), f - a); };
    const barF = (f, side) => { const a = Math.floor(f), i = ((a % N) + N) % N, j = (i + 1) % N; return side > 0 ? lerp(T.br[i], T.br[j], f - a) : lerp(T.bl[i], T.bl[j], f - a); };
    const edgeL = (f, si) => { const w = wF(f); return si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)]; };   // (an edge line's two points)
    const vergeAt = (i, side, d, bare) => { const pr = vergeRow(i, side, bare); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); const e = pr[pr.length - 1]; return FL[side > 0 ? 1 : 0][i] <= e[0] + 0.01 && d < e[0] + 3 ? e[1] : -9; };
    // the way into the asphalt car park beside the road at 16.01 km, right (OpenStreetMap's car park reaches the road's edge there; def.okolica's
    // polygon is cut at the fence line, so without a mouth it ended in a straight edge behind the rail): a row as LD.side's, asphalt, its end under the park
    const UVOZI = [[16014, 1, 0, 4.6, 0, 0, [926.8, 2715.7, 933.8, 2712.7, 944, 2710.8], 0, 1]];
    // the ground's colour where a side road fades out: on an unpaved car park of OpenStreetMap (def.okolica.osm, kind 0, surface 1) the car park's own brown earth
    const MAK = ((def.okolica && def.okolica.osm) || []).filter((o) => o[0] === 0 && o[1] === 1).map((o) => o.slice(2));
    const tlaBarva = (x, z) => {
      for (const p of MAK) { let v = false; for (let a = 0, b = p.length - 2; a < p.length; b = a, a += 2) if ((p[a + 1] > z) !== (p[b + 1] > z) && x < (p[b] - p[a]) * (z - p[a + 1]) / (p[b + 1] - p[a + 1]) + p[a]) v = !v; if (v) return [0.92, 0.74, 0.53]; }
      return API.nrGCol(x, z);
    };
    const SC = World.cesta && World.cesta.stranske && LD.side ? World.cesta.stranske(T, LD.side.concat(UVOZI), { zaobli: true, mehko: true, ustjeAsfalt: UVOZI.map((c) => c[0]), tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, drzava: 'Italija' }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    if (SC) { for (const u of SC.ustja) out.cestaRob.push(u); for (const k of SC.krogi) exclPush(k[0], k[1], k[2]); out.stranske = SC.n; }

    /* ---- the road: asphalt (resurfaced in sections, darker on the racing line), white edge lines and the centre line by the country's
       rules (World.cesta's crte: white, a dash every 12 m, solid before and through the bends); no kerbs (an old road). In the settlements
       the markings across the road where OpenStreetMap has them on the lap's ways (LD.onRoad): the pedestrian crossings' stripes (no
       centre line through them), the stop lines and the give-way lines' triangles, by the country's rules too (World.cesta's precne), in
       the lines' meshes ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40 }) : null, CL = CZ ? CZ.at : null;
    const XM = CZ && World.cesta.precne ? World.cesta.precne(T, CZ, (LD.onRoad || []).map(([d, k, x]) => [sAt(d), k, x]), { rob: 0.38, sred: 0.08 }) : { kosi: [], brez: [] }, xk = new Map(), wx = [0.9, 0.9, 0.86];
    for (const [a, b] of XM.brez) for (let i = Math.ceil(a / ds); i <= Math.floor(b / ds); i++) CL[((i % N) + N) % N] = 0;
    for (const q of XM.kosi) { const c = Math.floor((((Math.floor(Math.min(q[0], q[1]) / ds) % N) + N) % N) / RC); if (!xk.has(c)) xk.set(c, []); xk.get(c).push(q); }
    const PtS = (s, o, y) => { const f = (((s % L) + L) % L) / ds, i0 = Math.floor(f) % N, t = f - Math.floor(f), a = Pt(i0, o, y), b = Pt((i0 + 1) % N, o, y); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const layX = (gl, [s0, s1, o0, o1, tri]) => {   // (a piece on the road: a rectangle cut at the samples' rows, as the lines are laid, or a triangle)
      if (tri) { const r0 = gl.row([PtS(s0, o0, 0.034), PtS(s0, o1, 0.034)], [wx, wx]), r1 = gl.row([PtS(s1, (o0 + o1) / 2, 0.034)], [wx]); if (s1 > s0) gl.I.push(r0, r0 + 1, r1); else gl.I.push(r0 + 1, r0, r1); return; }
      const S = [s0]; for (let i = Math.floor(s0 / ds) + 1; i * ds < s1 - 0.05; i++) if (i * ds > s0 + 0.05) S.push(i * ds); S.push(s1);
      let pr = -1; for (const s of S) { const r = gl.row([PtS(s, o0, 0.034), PtS(s, o1, 0.034)], [wx, wx]); if (pr >= 0) gl.link(pr, r, 0, 1); pr = r; }
    };
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 50 + Math.floor(crH(k, 3, 37) * 70), t = 0.9 + crH(k, 5, 37) * 0.15; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = (T.gl || T.rl)[i]; let k = (0.84 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.04; return [k, k, k * 1.02]; };
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB(true), gl = new RB(); let pr = -1, pl = -1;
      for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
        const i = ii % N, w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = ii * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        const cl = CL ? CL[i] : 0;
        if (cl) { const l = gl.row([Pt(i, -0.08, 0.034), Pt(i, 0.08, 0.034)], [wx, wx]); if (pl >= 0) gl.link(pl, l, 0, 1); pl = l; } else pl = -1;   // (the centre line, only on the rows it runs over)
      }
      for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N))) {   // (the edge lines, open at the side roads' mouths)
        let p = -1;
        for (const f of run) { const l = gl.row(edgeL(f, si), [wx, wx]); if (p >= 0) gl.link(p, l, 0, 1); p = l; }
      }
      if (SC) for (const [f0, f1, sd] of SC.prekinjena(c0, Math.min(c0 + RC, N))) gl.link(gl.row(edgeL(f0, sd > 0 ? 1 : 0), [wx, wx]), gl.row(edgeL(f1, sd > 0 ? 1 : 0), [wx, wx]), 0, 1);   // (and broken across them)
      for (const q of xk.get(c0 / RC) || []) layX(gl, q);
      addM(gr, aMat); addM(gl, lMat);
    }
    yield;
    {   // the chequered line on the bridge over the Rio Ardenza
      const gq = new GB(true), i = T.startIdx, w = T.wAt(i), uM = Math.round(w * 2 / 0.8) / 16, HYp = (p) => T.hy[p[3]];
      const a = atSf(sStart - 0.8, -w), b = atSf(sStart - 0.8, w), c = atSf(sStart + 0.8, w), d = atSf(sStart + 0.8, -w);
      gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- the barriers (Core's T.bl / T.br) drawn as the steel guard rail of Italy's roads (the galvanised double wave on posts every 4 m);
       concrete parapets on the bridges; at the start a white wall with a catch fence and the crowd behind it. The look alone: the barrier
       is the same line ---- */
    const startArea = (i) => { const d = dS(i * ds); return d > L - 320 || d < 140; };
    const kindAt = (i) => (bridgeAt[i] ? 2 : startArea(i) ? 1 : 0);   // 0 guard rail, 1 white wall and fence, 2 parapet
    out.barKind = (i) => (kindAt(i) ? 1 : 0);   // (Render: what stands on the barrier line at sample i: 0 the steel guard rail, 1 masonry or concrete, the white wall at the start and the bridges' parapets: a wall strike breaks grit off 1 only)
    if (SC) { const bk0 = out.barKind, rz = SC.rez, uv = (i, side) => UVOZI.some((c) => c[1] === side && Math.abs(i * T.ds - c[0]) < 12); out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 && !uv(i, side > 0 ? 1 : -1) ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)   // (the car park's way in, UVOZI, opens the drawn rail alone: the barrier there stays the steel rail it was, js/data/ograje.js)
    if (T.hill) { const bk1 = out.barKind; out.barKind = (i, side) => (onHill(i, side) ? -1 : bk1(i, side)); }   // (nor on a hill)
    // (tools/livorno-hribi.mjs reads the ground behind the barrier line from here to write def.hills: g, the ground's height above the road o m out
    // from the centre line; skip, where no hill may be: the bridges, the start's walls, the side roads' mouths, a hairpin's arms so near each
    // other that their strips meet; mid, how far past the line the middle to the other arm lies; holds, filled below)
    out.hillProbe = { g: (i, side, o) => { const q = side * o; return nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i]; },
      skip: (i, side) => { const si = side > 0 ? 1 : 0; for (let k = -2; k <= 2; k++) if (bridgeAt[(i + k + N) % N]) return true; return startArea(i) || !!(SC && SC.rez[si][i] & 1) || FL[si][i] < (si ? T.br[i] : T.bl[i]) + 0.6; },
      mid: (i, side) => FL[side > 0 ? 1 : 0][i] - (side > 0 ? T.br[i] : T.bl[i]), holds: HOLDS };
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const stone = [0.8, 0.72, 0.6], stoneT = [0.86, 0.8, 0.7], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72], par = [0.82, 0.8, 0.76];
    const wallRow = (gr, f, side, k) => {   // (the start's white wall, k 1, and a bridge's parapet, k 2, its foot 0.35 m in the deck: at 0.45 m the shade at its foot, World's aoWorld, took one piece and left out the next)
      const bar = barF(f, side), o = side * (bar + 0.1), o2 = side * (bar + 0.5), h = k === 1 ? 1.15 : 1.05, c1 = k === 1 ? wh : par;
      let p = [PtF(f, o, k === 1 ? -0.5 : -0.4), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h)], c = [whD, c1, c1, c1];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    const wallCap = (gr, f, side, k) => {   // (a wall's end: at a side road's mouth and where the rail takes over)
      const bar = barF(f, side), o = side * (bar + 0.1), o2 = side * (bar + 0.5), h = k === 1 ? 1.15 : 1.05, cB = k === 1 ? wh : par;
      gr.link(gr.row([PtF(f, o, -0.5), PtF(f, o, h)], [whD, cB]), gr.row([PtF(f, o2, -0.5), PtF(f, o2, h)], [whD, cB]), 0, 1);
    };
    const kindF = (f) => kindAt(((Math.round(f) % N) + N) % N);
    const zn = [0.8, 0.82, 0.84], znD = [0.5, 0.52, 0.55], znE = [0.66, 0.68, 0.71], znP = [0.44, 0.46, 0.49], znV = [0.36, 0.38, 0.41], znT = [0.76, 0.78, 0.8];
    const RAIL = [[0.2, 0.43, znD], [0.1, 0.51, zn], [0.2, 0.595, znV], [0.1, 0.68, zn], [0.2, 0.76, znT]];   // ([beyond the barrier's line, above the ground, colour]: crests to the road, the valley and the lower edge in shade)
    const footF = (f, side) => { const a = Math.floor(f), i = ((a % N) + N) % N, h = (q) => vergeAt(q, side, (side > 0 ? T.br[q] : T.bl[q]) + 0.2); return f - a < 1e-4 ? h(i) : lerp(h(i), h((i + 1) % N), f - a); };   // (the verge under the rail, over the road's height)
    const spust = (f, side) => { let d = 9; for (let k = -5; k <= 5; k++) { const i = Math.floor(f) + k; if (onHill(((i % N) + N) % N, side)) d = Math.min(d, Math.abs(f - i)); } return 0.82 * (1 - sstep(1, 5, d)); };   // (where the rail stops at a hill it runs down into the ground over its last ~8 m: no free end; the look alone, the barrier stays)
    const railRow = (gr, f, side) => {
      const bar = barF(f, side), ft = footF(f, side) - spust(f, side), tone = 0.95 + crH(Math.floor(f) >> 1, side, 73) * 0.1;
      const p = RAIL.map(q => PtF(f, side * (bar + q[0]), ft + q[1])), c = RAIL.map(q => q[2].map(v => v * tone));
      if (side < 0) { p.reverse(); c.reverse(); }
      return gr.row(p, c);
    };
    const railPost = (gr, f, side) => {   // (a post behind the rail: its face across the road and its face to the road)
      const ft = footF(f, side), bar = barF(f, side), o1 = side * (bar + 0.2), o2 = side * (bar + 0.3), y0 = ft - 0.2, y1 = ft + 0.74 - spust(f, side), d = 0.03;
      const A = gr.row([PtF(f - d, o2, y0), PtF(f - d, o2, y1)], [znP, znP]), B = gr.row([PtF(f - d, o1, y0), PtF(f - d, o1, y1)], [znP, znE]), C = gr.row([PtF(f + d, o1, y0), PtF(f + d, o1, y1)], [znP, znE]);
      gr.link(A, B, 0, 1); gr.link(B, C, 0, 1);
    };
    const secRow = (gr, f, side, k) => (k ? [wallRow(gr, f, side, k), 3] : [railRow(gr, f, side), RAIL.length - 1]);   // (the barrier's ribbon at a station: [row, quads across])
    const secLink = (gr, A, B) => gr.link(A[0], B[0], 0, A[1]);
    /* ---- the pavements (LV_OBC.ploc: only where OpenStreetMap has one): a slab 0.13 m over the road's edge and 1.8 m wide, behind the kerb's
       line; on the bridges where OSM has one (LV_MOST), from the kerb to the parapet; not across the side roads' mouths. In the barrier's ribbon (no draw call of its own); the look alone.
       With a cycleway beside it (17.757-18.947 km, left; the user's choice, 23. 12. 2026): the slab's road side in reddish asphalt, a white line,
       the pavement outside it. OSM gives neither the colour nor the split of the width: an estimate ---- */
    const plc = [new Uint8Array(N), new Uint8Array(N)];
    for (const [d0, d1, sd, cy] of LV_OBC.ploc) for (let d = d0; d <= d1; d += ds / 2) plc[sd > 0 ? 1 : 0][T.idx(sAt(d))] = cy ? 2 : 1;   // (2: with the cycleway)
    for (const [d0, d1, sd] of LV_MOST) for (let d = d0; d <= d1; d += ds / 2) { const i = T.idx(sAt(d)); if (bridgeAt[i]) plc[sd > 0 ? 1 : 0][i] = 3; }   // (3: on a bridge, the slab reaches the parapet)
    const plcOk = (i, side) => {
      const si = side > 0 ? 1 : 0; if (!plc[si][i] || (bridgeAt[i] && plc[si][i] !== 3) || (SC && SC.rez[si][i] & 1)) return false;
      const w = T.wAt(i); if ((side > 0 ? T.br[i] : T.bl[i]) - w < 1.2) return false;
      const j = (i + 1) % N, o = side * (w + 0.22), o2 = side * (T.wAt(j) + 0.22), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      if ((T.px[j] + T.nx[j] * o2 - x) * T.tx[i] + (T.pz[j] + T.nz[j] * o2 - z) * T.tz[i] < 0.3 * ds) return false;   // (the inside of a bend tighter than the slab's offset: the edge would fold back)
      const nn = nrNear(x, z); return !(nn.i >= 0 && nn.d < T.wAt(nn.i) + 0.15);   // (nothing on the asphalt: another stretch of the road passes here)
    };
    const plocnik = (gr, c0, cE) => {
      const pv = [0.62, 0.61, 0.59], pvE = [0.7, 0.69, 0.67], pvF = [0.48, 0.47, 0.45], kol = [0.5, 0.31, 0.26], crta = [0.84, 0.84, 0.8];
      for (const side of [-1, 1]) {
        const offs = (i) => { const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i]; return [w + 0.22, plc[side > 0 ? 1 : 0][i] === 3 ? bar + 0.12 : Math.min(w + 2.02, bar - 0.15)]; };
        const cap = (i) => { const [o0, o1] = offs(i); gr.link(gr.row([Pt(i, side * o0, -0.2), Pt(i, side * o1, -0.2)], [pvF, pvF]), gr.row([Pt(i, side * o0, 0.13), Pt(i, side * o1, 0.13)], [pvF, pvF]), 0, 1); };
        let prev = -1, prevCy = false;
        for (let q = c0; q <= cE; q++) {
          const i = q % N; if (!plcOk(i, side)) { prev = -1; continue; }
          const [o0, o1] = offs(i);
          let p = [Pt(i, side * o0, vergeAt(i, side, o0) - 0.06), Pt(i, side * o0, 0.13), Pt(i, side * (o0 + 0.14), 0.13), Pt(i, side * o1, 0.13), Pt(i, side * o1, vergeAt(i, side, o1) - 0.06)], c = [pvF, pvE, pv, pv, pvF];
          const cy = plc[side > 0 ? 1 : 0][i] === 2; let kk = [0, 1, 2, 3];   // (kk: the quads across)
          if (cy) {   // the cycleway 0.6 of the slab, the line 0.12 m; two points at a colour's edge, so the colours do not run into each other
            const a = o0 + 0.14 + (o1 - o0 - 0.14) * 0.6, b = a + 0.12, q2 = (o) => Pt(i, side * o, 0.13);
            p.splice(2, 1, q2(o0 + 0.14), q2(o0 + 0.14), q2(a), q2(a), q2(b), q2(b)); c = [pvF, pvE, pvE, kol, kol, crta, crta, pv, pv, pvF]; kk = [0, 1, 3, 5, 7, 8];
          }
          if (side < 0) { p.reverse(); c.reverse(); kk = kk.map(k => p.length - 2 - k); }
          const r = gr.row(p, c); if (prev >= 0 && cy === prevCy) for (const k of kk) gr.link(prev, r, k, k + 1);
          if (!plcOk((i + N - 1) % N, side) || !plcOk((i + 1) % N, side)) cap(i);   // (the slab's end face)
          prev = r; prevCy = cy;
        }
      }
    };
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB();
      plocnik(gr, c0, Math.min(c0 + RC, N));
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N))) {   // (the rail and the walls, open at the side roads' mouths)
        const cE = Math.min(c0 + RC, N), nR = run.length; let prev = null, pk = -1;
        for (let q = 0; q < nR; q++) {
          const f = run[q], k = kindF(f), fi = ((Math.floor(f) % N) + N) % N;
          if (!k && onHill(fi, side)) { prev = null; continue; }   // (a hill behind the line: no rail)
          if (!k && (fold(fi, side) || (f > Math.floor(f) && fold((fi + 1) % N, side)))) { prev = null; continue; }
          if (!k && !prev && fold((fi + N - 1) % N, side)) {   // (past a fold: from the last whole piece before it straight here, one clean corner)
            let g = fi - 1, n = 0; while (n < 60 && fold((g + N) % N, side)) { g--; n++; }
            const a = PtF((g + N) % N, side * barF(g + N, side), 0), b = PtF(f, side * barF(f, side), 0);
            if (n < 60 && !kindF(g) && !onHill((g + N) % N, side) && Math.hypot(a[0] - b[0], a[2] - b[2]) < 9) { prev = secRow(gr, (g + N) % N, side, 0); pk = 0; }
          }
          if (prev && k !== pk) {
            secLink(gr, prev, secRow(gr, f, side, pk)); prev = null;
            if (!pk || !k) wallCap(gr, f, side, pk || k);   // (the wall's end face, where the rail meets it)
          }
          const r = secRow(gr, f, side, k); if (prev) secLink(gr, prev, r); prev = r; pk = k;
          if (!k) {   // (the rail's posts: at its ends by the mouths and every 4 m between)
            const e0 = (q === 0 && run.z0) || onHill((fi + N - 1) % N, side), e1 = (q === nR - 1 && run.z1) || onHill((fi + 1) % N, side);
            if (e0 || e1 || (f === Math.floor(f) && f % 2 === 0 && f < cE)) railPost(gr, f + (e0 ? 0.05 : e1 ? -0.05 : 0), side);
          }
        }
        if (run.z0 && kindF(run[0])) wallCap(gr, run[0], side, kindF(run[0]));
        if (run.z1 && kindF(run[nR - 1])) wallCap(gr, run[nR - 1], side, kindF(run[nR - 1]));
      }
      addM(gr, rMat, true);
    }
    {   // the catch fence along the start's white walls
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = -320; d <= 140; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15);
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }
    yield;

    /* ---- scenery chunks (vertex coloured, 128 m) and the spectators ---- */
    const scen = new Chunks(128);
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nBld = 0, nCast = 0, nLamp = 0, nLampFar = 0, nStop = 0, nPost = 0, nWallM = 0, nBunk = 0;
    const BLD = [];   // (the houses that stand: [x, z, half length, half width, cos, sin], for the lamps and the stops)

    /* ---- the buildings (OSM footprints within 60 m): houses and villas in ochre, cream, salmon and white with terracotta roofs, blocks of flats with
       flat roofs, churches with a bell tower, the castles and towers in stone (the landmarks' outlines make the castles of their footprints) ---- */
    const marks = LD.marks.map(([lab, kind, s, d, fl]) => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); return { lab, kind, s, d, pts }; });
    const castleAt = (x, z) => { for (const m of marks) if ((m.kind === 'castle' || m.kind === 'tower') && Math.abs(m.d) < 150 && m.pts.length > 2 && inPoly(m.pts, x, z)) return m.kind; return null; };
    const WALL = [[0.93, 0.82, 0.6], [0.96, 0.9, 0.76], [0.92, 0.77, 0.62], [0.97, 0.95, 0.9], [0.9, 0.74, 0.56], [0.95, 0.87, 0.7], [0.9, 0.84, 0.74]];
    const ROOF = [[0.7, 0.36, 0.24], [0.64, 0.31, 0.22], [0.76, 0.42, 0.28], [0.68, 0.4, 0.3]];
    const SHUT = [[0.24, 0.38, 0.26], [0.35, 0.3, 0.22], [0.5, 0.55, 0.5]];
    const crenel = (g, x, y, z, Lx, Wz, ang, col) => {   // the battlements round a flat top
      const c = Math.cos(ang), s = Math.sin(ang);
      for (const [lx, lz, len, alongX] of [[0, Wz / 2, Lx, 1], [0, -Wz / 2, Lx, 1], [Lx / 2, 0, Wz, 0], [-Lx / 2, 0, Wz, 0]]) {
        const n = Math.max(2, Math.round(len / 1.6));
        for (let k = 0; k < n; k++) { const t = (k + 0.5) / n - 0.5, ax = alongX ? lx + t * len : lx, az = alongX ? lz : lz + t * len;
          box(g, x + c * ax - s * az, y, z + s * ax + c * az, 0.7, 0.8, 0.7, ang, col, null, true); } }
    };
    // the flat top of a castle or a tower: worn stone flags of about 2.6 m with dark joints, and a low parapet round it under the battlements (an estimate:
    // OSM has only the outline). Its own picks by place (crH), so the builder's random row stays as it was
    const streha = (g, x, y, z, Lx, Wz, ang, col) => {
      const c = Math.cos(ang), s = Math.sin(ang), p = (a, b, h) => [x + c * a - s * b, y + h, z + s * a + c * b], nx = Math.max(2, Math.round((Lx - 1.4) / 2.6)), nz = Math.max(2, Math.round((Wz - 1.4) / 2.6)), lx = (Lx - 1.4) / nx, lz = (Wz - 1.4) / nz;
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const a = -Lx / 2 + 0.7 + i * lx, b = -Wz / 2 + 0.7 + j * lz, q = 0.88 + crH(x + i * 7, z + j * 5, 91) * 0.2, k = [0.66 * q, 0.62 * q, 0.54 * q];
        g.quadUp(p(a + 0.05, b + 0.05, 0.04), p(a + lx - 0.05, b + 0.05, 0.04), p(a + lx - 0.05, b + lz - 0.05, 0.04), p(a + 0.05, b + lz - 0.05, 0.04), [k, k, k, k]); }
      for (const [a, b, l, w] of [[0, Wz / 2 - 0.35, Lx, 0.7], [0, 0.35 - Wz / 2, Lx, 0.7], [Lx / 2 - 0.35, 0, 0.7, Wz - 1.4], [0.35 - Lx / 2, 0, 0.7, Wz - 1.4]]) { const q = p(a, b, 0); box(g, q[0], y - 0.02, q[2], l, 0.47, w, ang, col, null, true); }
    };
    // the car parks and the unpaved service roads of the map (def.okolica; js/world-stavbe.js okolica); the houses and the paths are the next lines'
    const PK = World.stavbe && World.stavbe.okolica ? World.stavbe.okolica({ Chunks, T, near: nrNear, gH: nrGround, yard: def.yard }) : null;
    // the surroundings from OpenStreetMap (js/world-livorno-okolica.js): the houses with their real outlines and windows, paths, streams, the ground
    if (World.ext.livornoOkolica) OK = World.ext.livornoOkolica({ root, out, scen, matV, exclPush, CR, LD, T, BLD, krogi: SC ? SC.krogi : [], vergeAt, sea: seaD, ROOF, WALL, SHUT });
    for (let bi = 0; bi < LD.bld.length; bi++) {
      const [bx, bz, Lb, Wb, ang, Hb, k0] = LD.bld[bi], obr = OK && k0 !== 1 && k0 !== 2 && k0 !== 3 && k0 !== 8 && !castleAt(bx, bz) ? OK.obris(bi) : null;
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = obr || [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      let clash = false, y0 = 1e9, yHi = -1e9, sea = false; for (const [cx, cz] of corners.concat([[bx, bz]])) { const n = nrNear(cx, cz); if (n.i >= 0 && n.dd < 1.2) clash = true; const gy = nrGround(cx, cz); y0 = Math.min(y0, gy); yHi = Math.max(yHi, gy); if (seaD(cx, cz) > 2) sea = true; }
      if (clash || sea || Lb < 2.2 || Wb < 2.2) continue;
      const yLo = y0, grad = castleAt(bx, bz) === 'castle'; if (!grad) y0 += Math.max(0, yHi - yLo - 2.5);   // (on a slope: the uphill side at most 2.5 m in the ground, not the whole house under the hillside)
      if (y0 - yLo > 0.3) { const gp = scen.get(bx, bz), c = [0.6, 0.56, 0.5];
        if (!obr) box(gp, bx, yLo - 0.5, bz, Lb + 0.3, y0 - yLo + 0.5, Wb + 0.3, ang, c, null, true);
        else for (let q = 0, n = obr.length; q < n; q++) { const a = obr[q], b = obr[(q + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ex = (b[1] - a[1]) / l * 0.04, ez = (a[0] - b[0]) / l * 0.04;   // (under the walls of the real outline, not its bounding rectangle, whose corners stood out as a slab)
          gp.quadO([a[0] + ex, yLo - 0.5, a[1] + ez], [b[0] + ex, yLo - 0.5, b[1] + ez], [b[0] + ex, y0, b[1] + ez], [a[0] + ex, y0, a[1] + ez], c, [(a[0] + b[0]) / 2 - ex * 25, y0, (a[1] + b[1]) / 2 - ez * 25]); } }   // (its stone footing down the slope)
      const g = scen.get(bx, bz), hk = crH(bx, bz, 11), area = Lb * Wb, ck = castleAt(bx, bz);
      const kind = ck === 'castle' ? 3 : ck === 'tower' ? 2 : k0 === 0 && area > 240 ? 9 : k0;
      nBld++; CR.block(bx, bz, Lb, Wb, ang); BLD.push([bx, bz, Lb / 2, Wb / 2, ca, sa]);
      if (nrNear(bx, bz).dd < 40) for (let u = 0; u < 1; u += 1 / Math.ceil((Lb + Wb) / 1.5)) for (const sd of [-1, 1]) for (const [a, b] of [[(u - 0.5) * Lb, sd * Wb / 2], [sd * Lb / 2, (u - 0.5) * Wb]]) hold(bx + ca * a - sa * b, bz + sa * a + ca * b, 0.15);   // (its walls)
      if (OK && OK.hisa(g, bi, LD.bld[bi], kind, y0, area)) continue;
      if (kind === 3 || kind === 2 || kind === 8) {   // stone: a castle block, a tower, a ruin
        const sc = vary([0.74, 0.66, 0.55], R, 0.08), hh = kind === 2 ? Math.max(Hb, 13 + hk * 5) : grad ? yHi - yLo + 1 : kind === 3 ? Math.max(Hb, 9 + hk * 4) : 2.5 + hk * 2;
        // (a castle (14.57 km, left; the user's choice, 23. 12. 2026): low on the slope, its flat top 1 m over the ground's highest corner, the wall
        //  down to the lowest one towards the sea. OSM has no height: an estimate)
        const gk = new GB(), tl = vary(sc, R, 0.05); box(gk, bx, y0 - 0.5, bz, Lb, hh + 0.5, Wb, ang, sc, kind === 8 ? tl : [0.47, 0.45, 0.4], true);
        addM(gk, kamM, true);   // (its walls in courses of cut stone: kamM)
        if (kind !== 8) { streha(g, bx, y0 + hh, bz, Lb, Wb, ang, sc); crenel(g, bx, y0 + hh + 0.45, bz, Lb - 0.7, Wb - 0.7, ang, sc); }
        nCast++; exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 4);
      } else if (kind === 1) {   // a church: cream walls, a terracotta gable, a bell tower at one end
        const hh = Hb || 9 + hk * 3, wc = vary([0.94, 0.88, 0.76], R, 0.04), rc = ROOF[0];
        box(g, bx, y0 - 0.5, bz, Lb, hh + 0.5, Wb, ang, wc, null, true); gable(g, bx, y0 + hh, bz, Lb + 0.4, Wb + 0.4, Math.min(3.5, Wb * 0.3), ang, rc, wc);
        // (tall narrow windows in the long walls, a door and a round window in the front: OSM has only the outline, so their number and size are an estimate)
        if (nrNear(bx, bz).dd < 85) { const V = (a, b, y) => [bx + ca * a - sa * b, y, bz + sa * a + ca * b], inn = [bx, y0 + hh / 2, bz], gl = [0.24, 0.28, 0.31], fr = wc.map(v => v * 0.8), nw = Math.max(2, Math.floor(Lb / 5));
          for (const s of [-1, 1]) for (let q = 0; q < nw; q++) { const a = Lb * ((q + 0.5) / nw - 0.5); for (const [w, o, c, u, v] of [[0.8, 0.04, fr, 0.36, 0.86], [0.55, 0.07, gl, 0.39, 0.83]]) { const b = s * (Wb / 2 + o); g.quadO(V(a - w, b, y0 + hh * u), V(a + w, b, y0 + hh * u), V(a + w, b, y0 + hh * v), V(a - w, b, y0 + hh * v), c, inn); } }
          const f = -Lb / 2 - 0.05; g.quadO(V(f, -1.1, y0 - 0.2), V(f, 1.1, y0 - 0.2), V(f, 1.1, y0 + 3), V(f, -1.1, y0 + 3), [0.34, 0.23, 0.15], inn); g.quadO(V(f, 0, y0 + hh * 0.6), V(f, 0.9, y0 + hh * 0.72), V(f, 0, y0 + hh * 0.84), V(f, -0.9, y0 + hh * 0.72), gl, inn); }
        const tx = bx + ca * (Lb / 2 - 1.8), tz = bz + sa * (Lb / 2 - 1.8), th = hh + 8; box(g, tx, y0 - 0.5, tz, 3.4, th + 0.5, 3.4, ang, wc, null, true); cone(g, tx, y0 + th, tz, 2.3, 2.6, 4, rc, rc, ang + Math.PI / 4);
        exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 3);
      } else if (kind === 9 || kind === 5 || kind === 6) {   // flats, shops, a school: three to five floors, a flat roof with its parapet
        const fl = kind === 9 ? 3 + Math.floor(hk * 3) : 2 + Math.floor(hk * 2), hh = Hb || fl * 3.1, wc = vary(WALL[Math.floor(crH(bx, bz, 12) * WALL.length)], R, 0.05);
        box(g, bx, y0 - 0.5, bz, Lb, hh + 0.5, Wb, ang, wc, vary([0.72, 0.68, 0.62], R, 0.05), true);
        box(g, bx, y0 + hh, bz, Lb, 0.5, Wb, ang, wc.map(v => v * 0.92), [0.66, 0.6, 0.54]);
        for (let f = 1; f <= Math.round(hh / 3.1); f++) box(g, bx, y0 + f * 3.1 - 1.8, bz, Lb + 0.05, 0.9, Wb + 0.05, ang, SHUT[Math.floor(crH(bx, bz, 13) * SHUT.length)].map(v => v * 0.75), null, true);   // (the rows of windows and shutters)
        exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
      } else {   // a house or a villa: two floors (one if small), a terracotta roof, its shutters
        const small = area < 45 || kind === 4 || kind === 7, hh = Hb || (small ? 3 + hk : 5.8 + hk * 1.6), wc = kind === 7 ? [0.86, 0.9, 0.88] : vary(WALL[Math.floor(crH(bx, bz, 12) * WALL.length)], R, 0.05);
        box(g, bx, y0 - 0.5, bz, Lb, hh + 0.5, Wb, ang, wc, null, true);
        if (!small) box(g, bx, y0 + hh * 0.55, bz, Lb + 0.04, 1.1, Wb + 0.04, ang, SHUT[Math.floor(crH(bx, bz, 13) * SHUT.length)], null, true);
        gable(g, bx, y0 + hh, bz, Lb + 0.6, Wb + 0.6, Math.min(2.6, Wb * 0.24), ang, ROOF[Math.floor(crH(bx, bz, 14) * ROOF.length)], wc);
        exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
      }
    }
    yield;
    // the sanctuary on the hill above Montenero (445 m from the road: one simple building for the view, no details)
    for (const m of marks) if (m.kind === 'sanctuary' && m.pts.length > 2) {
      let cx = 0, cz = 0; for (const [x, z] of m.pts) { cx += x; cz += z; } cx /= m.pts.length; cz /= m.pts.length;
      const y = nrGround(cx, cz), g = scen.get(cx, cz), ang = 0.35, wc = [0.95, 0.9, 0.78];
      box(g, cx, y - 1, cz, 34, 15, 14, ang, wc, null, true); gable(g, cx, y + 14, cz, 34.6, 14.6, 4.5, ang, ROOF[0], wc);
      box(g, cx + Math.cos(ang) * 19, y - 1, cz + Math.sin(ang) * 19, 5, 29, 5, ang, wc, null, true); cone(g, cx + Math.cos(ang) * 19, y + 28, cz + Math.sin(ang) * 19, 3.3, 4, 4, ROOF[0], ROOF[0], ang + Math.PI / 4);
      ico(g, cx - Math.cos(ang) * 6, y + 17, cz - Math.sin(ang) * 6, 5, 0.8, [0.6, 0.55, 0.5], R, 0.02);
    }

    /* ---- the railway along the shore (Antignano to Romito, where it runs within 60 m): ballast, two rails, the catenary's masts; the railway's
       bridge over the road in Ardenza ---- */
    {
      // the tracks on their own even grade (RL above): ballast on a bank or in its cutting, a deck on piers over the valleys, a stone portal at each tunnel
      const bal = [0.4, 0.37, 0.345], prag = [0.56, 0.54, 0.51], rl = [0.3, 0.25, 0.21], bank = [0.5, 0.5, 0.38], stone = [0.72, 0.68, 0.6], steel = [0.6, 0.62, 0.64];
      const prism = (g, a, b, wt, ya, yb, la, lb, ra, rb, col, colS) => {   // a piece from a to b: its top wt wide at a.y, b.y; its left and right feet [offset, height]
        const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1, nx = -dz / len, nz = dx / len, h = wt / 2, inn = [(a.x + b.x) / 2, Math.min(la[1], lb[1], ra[1], rb[1]) - 2, (a.z + b.z) / 2];
        const p = (q, o, y) => [q.x + nx * o, y, q.z + nz * o];
        g.quadO(p(a, -h, ya), p(a, h, ya), p(b, h, yb), p(b, -h, yb), col, inn);
        g.quadO(p(a, h, ya), p(a, ra[0], ra[1]), p(b, rb[0], rb[1]), p(b, h, yb), colS, inn);
        g.quadO(p(a, -h, ya), p(a, -la[0], la[1]), p(b, -lb[0], lb[1]), p(b, -h, yb), colS, inn);
      };
      /* the viaduct in Ardenza (LV_OBOKI: the metres after the start where it crosses the road; the user's choice, 23. 12. 2026): stone round arches
         between the piers in place of the bare deck, from the abutments by the road outwards, the piers of both tracks in line. OSM has only the
         bridge's line: the bays (~12 m), the piers and the arches' height are an estimate. In the scenery's chunks: no draw call of its own */
      const obok = { st: null, runs: new Set() };
      for (const run of RL.runs) {
        const S = [0]; for (let k = 1; k < run.length; k++) S.push(S[k - 1] + Math.hypot(run[k].x - run[k - 1].x, run[k].z - run[k - 1].z));
        const at = (s) => { let k = 0; while (k < run.length - 2 && S[k + 1] < s) k++; const a = run[k], b = run[k + 1], l = S[k + 1] - S[k] || 1, u = (s - S[k]) / l; return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, y: a.y + (b.y - a.y) * u, nx: -(b.z - a.z) / l, nz: (b.x - a.x) / l }; };
        let k0 = run.findIndex(q => q.brg), k1 = run.length - 1; if (k0 < 0) continue; while (k1 > k0 && !run[k1].brg) k1--;
        const free = (s) => { const q = at(s), n = nrNear(q.x, q.z); return !(n.i >= 0 && n.dd < 4.6); };   // (outside the abutment: 2.2 m past the barrier's line, 3.2 m thick)
        let r0 = null, r1 = null; for (let s = S[k0]; s <= S[k1]; s += 0.25) if (!free(s)) { if (r0 === null) r0 = s; r1 = s; }
        if (r0 === null) continue;
        const c = at((r0 + r1) / 2), dC = (T.nearestIdx(c.x, c.z) * ds - T.startS + T.len) % T.len; if (dC < LV_OBOKI[0] || dC > LV_OBOKI[1]) continue;
        obok.runs.add(run);
        const parts = [];
        if (!obok.st) { obok.st = [];
          for (const [a, b] of [[r0, S[k0]], [r1, S[k1]]]) { const L = Math.abs(b - a); if (L < 6) continue; const n = Math.max(1, Math.round(L / 12)), part = []; for (let j = 0; j <= n; j++) part.push(a + (b - a) * j / n); parts.push(part); obok.st.push(part.map(at)); }
        } else for (const pts of obok.st) parts.push(pts.map(p => { let best = 0, bd = 1e9; for (let s = S[k0]; s <= S[k1]; s += 0.1) { const q = at(s), d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < bd) { bd = d; best = s; } } return best; }));
        const W = 1.95, PH = 0.9, col = stone.map(v => v * 0.95), colI = stone.map(v => v * 0.8), pc = stone.map(v => v * 0.92), M = 12;
        for (const part of parts) for (let j = 0; j < part.length; j++) {
          const p = at(part[j]), gy = nrGround(p.x, p.z), g = scen.get(p.x, p.z);
          if (p.y - 1 - gy > 0.4) box(g, p.x, gy - 0.6, p.z, 2 * PH, p.y - 1 - gy + 0.6, 2 * W + 0.3, Math.atan2(-p.nx, p.nz), pc, null, true);
          if (!j) continue;
          const sa = Math.min(part[j - 1], part[j]) + PH - 0.02, sb = Math.max(part[j - 1], part[j]) - PH + 0.02, half = (sb - sa) / 2; if (half < 1) continue;
          let top = 1e9, gm = -1e9; for (let m = 0; m <= 4; m++) { const q = at(sa + (sb - sa) * m / 4); top = Math.min(top, q.y - 1); gm = Math.max(gm, nrGround(q.x, q.z)); }
          const rise = Math.min(half, top - 0.45 - gm); if (rise < 0.8) continue;   // (too low for an arch: the deck alone)
          const yS = top - 0.45 - rise, V = [];   // (yS: where the arch springs from the piers)
          for (let m = 0; m <= M; m++) { const f = Math.PI * m / M, q = at((sa + sb) / 2 - Math.cos(f) * half), yA = yS + Math.sin(f) * rise; V.push([-1, 1].map(sd => { const x = q.x + q.nx * sd * W, z = q.z + q.nz * sd * W; return [[x, yA, z], [x, q.y - 0.9, z]]; })); }
          for (let m = 0; m < M; m++) { const A = V[m], B = V[m + 1], mid = [(A[0][0][0] + B[1][0][0]) / 2, (A[0][0][1] + A[0][1][1]) / 2, (A[0][0][2] + B[1][0][2]) / 2];
            for (const h of [0, 1]) g.quadO(A[h][0], B[h][0], B[h][1], A[h][1], col, mid);
            g.quadO(A[0][0], B[0][0], B[1][0], A[1][0], colI, [mid[0], Math.max(A[0][0][1], B[0][0][1]) + 3, mid[2]]); }
        }
      }
      for (const run of RL.runs) {
        let acc = 0;
        const foot = (q, nx, nz, sd) => { const g1 = nrGround(q.x + nx * sd * 3, q.z + nz * sd * 3), o = Math.min(9, 1.7 + Math.max(0.3, q.y - g1 + 0.3) * 1.3); return [o, Math.min(q.y - 0.3, nrGround(q.x + nx * sd * o, q.z + nz * sd * o) - 0.3)]; };
        for (let k = 0; k + 1 < run.length; k++) {
          const a = run[k], b = run[k + 1], dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz); if (len < 0.3) continue;
          const nx = -dz / len, nz = dx / len, ang = Math.atan2(dz, dx), mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, g = scen.get(mx, mz);
          if (a.brg && b.brg) {   // (a deck: over a valley on its piers, over the road on the abutments below)
            prism(g, a, b, 4.2, a.y - 0.02, b.y - 0.02, [2.1, a.y - 1.0], [2.1, b.y - 1.0], [2.1, a.y - 1.0], [2.1, b.y - 1.0], stone, stone.map(v => v * 0.86));
            if (Math.floor(acc / 24) !== Math.floor((acc + len) / 24)) { const gy = nrGround(mx, mz), nn = nrNear(mx, mz), top = (a.y + b.y) / 2 - 1.0;
              if (!obok.runs.has(run) && top - gy > 1.5 && !(nn.i >= 0 && nn.dd < 1.5) && seaD(mx, mz) < 0) box(g, mx, gy - 0.6, mz, 1.8, top - gy + 0.6, 3.6, ang, stone.map(v => v * 0.92), null, true); }
          } else {
            const la = foot(a, nx, nz, -1), lb = foot(b, nx, nz, -1), ra = foot(a, nx, nz, 1), rb = foot(b, nx, nz, 1), tall = Math.max(a.y - la[1], a.y - ra[1]) > 1.6;
            prism(g, a, b, 3.4, a.y, b.y, la, lb, ra, rb, bal, tall ? bank : bal);
          }
          if (a.brg && b.brg) prism(g, a, b, 3.1, a.y, b.y, [1.6, a.y - 0.02], [1.6, b.y - 0.02], [1.6, a.y - 0.02], [1.6, b.y - 0.02], bal, bal);   // (the ballast's bed on the deck, between the stone kerbs)
          { const dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, tx = dx / L, tz = dz / L, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, n = nrDist(mx, mz) < 34 ? Math.round(L / 0.9) : 0;   // (the concrete sleepers, by the road only; drawn a little wider apart than the real 0.6 m)
              for (let j = 0; j < n; j++) { const u = (j + 0.5) / n, cx = a.x + dx * u, cz = a.z + dz * u, y = a.y + (b.y - a.y) * u + 0.035, q = (e, o) => [cx + tx * e - tz * o, y, cz + tz * e + tx * o];
                g.quadO(q(-0.14, -1.2), q(-0.14, 1.2), q(0.14, 1.2), q(0.14, -1.2), prag, [cx, y - 1, cz]); } }
          for (const o of [-0.72, 0.72]) { const qa = { x: a.x + nx * o, z: a.z + nz * o }, qb = { x: b.x + nx * o, z: b.z + nz * o };
            prism(g, qa, qb, 0.08, a.y + 0.16, b.y + 0.16, [0.04, a.y - 0.02], [0.04, b.y - 0.02], [0.04, a.y - 0.02], [0.04, b.y - 0.02], rl, rl); }
          for (let t = (50 - acc % 50) % 50; t < len; t += 50) { const u = t / len, px = a.x + dx * u + nx * 2.6, pz = a.z + dz * u + nz * 2.6, py = a.y + (b.y - a.y) * u;   // (the masts of the overhead line)
            box(g, px, py - 1.0, pz, 0.25, 7.6, 0.25, ang, steel); box(g, px - nx * 1.3, py + 6.1, pz - nz * 1.3, 0.12, 0.12, 2.8, ang, steel); exclPush(px, pz, 1.5); }
          exclPush(mx, mz, 4.6);
          acc += len;
        }
        for (const [q, r] of [[run[0], run[1]], [run[run.length - 1], run[run.length - 2]]]) if (q.portal && r) {   // (the tunnel's mouth: the hill's face in stone, the bore dark)
          const dx = q.x - r.x, dz = q.z - r.z, len = Math.hypot(dx, dz) || 1, ux = dx / len, uz = dz / len, ang = Math.atan2(uz, ux), g = scen.get(q.x, q.z);
          box(g, q.x + ux * 4.4, q.y - 0.6, q.z + uz * 4.4, 8, 8.2, 6.4, ang, stone.map(v => v * 0.95), [0.5, 0.52, 0.38], true);
          box(g, q.x + ux * 0.6, q.y - 0.1, q.z + uz * 0.6, 0.5, 5.6, 4.4, ang, [0.07, 0.07, 0.08], null, true);
          box(g, q.x + ux * 0.6, q.y + 5.5, q.z + uz * 0.6, 0.5, 0.9, 3.2, ang, [0.07, 0.07, 0.08], null, true);
        }
      }
      for (const [x, z] of def.brU || []) {   // the railway over the road at Ardenza Terra: a steel deck on stone abutments
        const i = T.nearestIdx(x, z), hd = T.hd[i], cx = T.px[i], cz = T.pz[i], y = T.hy[i], span = T.bl[i] + T.br[i] + 6, off = (T.br[i] - T.bl[i]) / 2, g = scen.get(cx, cz);
        const mx = cx + T.nx[i] * off, mz = cz + T.nz[i] * off;
        // the tracks cross the road at a slant (OSM's lines, RL above): the deck lies under both along them, the abutments stand along the road where it
        // passes over them (square across the road the deck lay beside the tracks as a slab of its own)
        let dx = 0, dz = 0, qx = 0, qz = 0, nq = 0;
        for (const run of RL.runs) for (let k = 0; k + 1 < run.length; k++) { const a = run[k], b = run[k + 1], la = (a.x - cx) * T.nx[i] + (a.z - cz) * T.nz[i], lb = (b.x - cx) * T.nx[i] + (b.z - cz) * T.nz[i]; if (!a.brg || !b.brg || la * lb > 0 || la === lb) continue;
          const u = la / (la - lb), X = a.x + (b.x - a.x) * u, Z = a.z + (b.z - a.z) * u; if (Math.hypot(X - cx, Z - cz) > 40) continue;
          const l = Math.hypot(b.x - a.x, b.z - a.z), e = lb > la ? 1 : -1; dx += (b.x - a.x) / l * e; dz += (b.z - a.z) / l * e; qx += X; qz += Z; nq++; }
        if (nq) { const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; qx /= nq; qz /= nq; } else { dx = T.nx[i]; dz = T.nz[i]; qx = cx; qz = cz; }
        const sn = Math.max(0.45, dx * T.nx[i] + dz * T.nz[i]), na = (o) => [qx + dx * o / sn, qz + dz * o / sn], [sx, sz] = na(off);
        box(g, sx, y + 5.35, sz, span / sn, 1.12, 9, Math.atan2(dz, dx), [0.36, 0.38, 0.4], [0.5, 0.48, 0.44]);
        for (const sd of [-1, 1]) { const [px, pz] = na(sd > 0 ? T.br[i] + 2.2 : -(T.bl[i] + 2.2)); box(g, px, y - 0.6, pz, Math.min(18, 9 / sn + 1), 6.4, 3.2, hd, [0.72, 0.64, 0.52], null, true); }
        out.brU = { sn, off: Math.hypot(sx - mx, sz - mz), tiri: nq };
        exclPush(mx, mz, span / 2 + 6);
      }
    }

    /* ---- the overhead power lines (LV_OBC.op, .zice: OpenStreetMap's power=line and minor_line with their towers and poles; where they cross the
       road and the supports within 60 m, with the next support each way). OSM gives neither the heights nor the voltage here: a lattice tower
       of 26 m, a line's pole of 13 m, a minor line's pole of 9 m are the usual ones (docs/proge/livorno.md: unknown). In the scenery's chunks:
       no draw call of their own; no support stands on the road or on the barrier's line ---- */
    {
      const st = [0.6, 0.62, 0.64], stD = [0.5, 0.52, 0.54], wr = [0.25, 0.26, 0.28], pc = [0.66, 0.65, 0.62], iz = [0.46, 0.56, 0.54];
      const beam = (g, A, B, t, col, n) => {   // (a prism of n sides between two points)
        const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], l = Math.hypot(dx, dy, dz) || 1, ax = Math.abs(dy) > 0.9 * l ? [1, 0, 0] : [0, 1, 0];
        let ux = dy * ax[2] - dz * ax[1], uy = dz * ax[0] - dx * ax[2], uz = dx * ax[1] - dy * ax[0]; const ul = Math.hypot(ux, uy, uz) || 1; ux /= ul; uy /= ul; uz /= ul;
        const vx = (dy * uz - dz * uy) / l, vy = (dz * ux - dx * uz) / l, vz = (dx * uy - dy * ux) / l, r = t / 2;
        const ring = (Q) => Array.from({ length: n }, (_, k) => { const a = k / n * Math.PI * 2, c = Math.cos(a) * r, sn = Math.sin(a) * r; return [Q[0] + ux * c + vx * sn, Q[1] + uy * c + vy * sn, Q[2] + uz * c + vz * sn]; });
        const a = ring(A), b = ring(B);
        for (let k = 0; k < n; k++) { const k2 = (k + 1) % n; g.tri(a[k], b[k2], b[k], col); g.tri(a[k], a[k2], b[k2], col); }
      };
      const OP = LV_OBC.op.map(([x, z, v, cl]) => ({ x, z, v, cl, y: nrGround(x, z), ex: 0, ez: 0, ok: true })), byK = new Map(OP.map(o => [o.x + ',' + o.z, o]));
      const SP = [];
      for (const [x0, z0, x1, z1, cl] of LV_OBC.zice) {
        const a = byK.get(x0 + ',' + z0), b = byK.get(x1 + ',' + z1); if (!a || !b) continue;
        const l = Math.hypot(x1 - x0, z1 - z0) || 1, ex = (x1 - x0) / l, ez = (z1 - z0) / l; SP.push([a, b, cl, l]);
        for (const o of [a, b]) { const sg = o.ex * ex + o.ez * ez < 0 ? -1 : 1; o.ex += ex * sg; o.ez += ez * sg; }
      }
      const TW = [[-1.5, 2.6], [5, 1.95], [10, 1.4], [14, 0.95], [20, 0.7], [26, 0.45]], ARM = [[16, 3.6], [20, 3.1], [24, 2.6]];   // (a tower: [height, half width] of its body; [height, half length] of its cross arms)
      for (const o of OP) {
        const l = Math.hypot(o.ex, o.ez); if (l > 1e-6) { o.ex /= l; o.ez /= l; } else { o.ex = 1; o.ez = 0; }
        const nn = nrNear(o.x, o.z); if (nn.i >= 0 && nn.dd < 0.5) { o.ok = false; continue; }   // (never on the road or on the barrier's line)
        if (nn.i >= 0 && nn.dd < 2) { const i = nn.i, m = 2.1 - nn.dd;   // (nor within 2 m behind the drive limit: moved straight out from the road)
          for (const sd of [1, -1]) { const x = o.x + T.nx[i] * sd * m, z = o.z + T.nz[i] * sd * m; if (nrNear(x, z).dd >= 1.9) { o.x = x; o.z = z; o.y = nrGround(x, z); break; } } }
        const g = scen.get(o.x, o.z), nx = -o.ez, nz = o.ex, at = (a, b, h) => [o.x + o.ex * a + nx * b, o.y + h, o.z + o.ez * a + nz * b];
        if (o.v === 1) {
          for (let k = 0; k + 1 < TW.length; k++) { const [h0, w0] = TW[k], [h1, w1] = TW[k + 1];
            [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([a, b], q, C4) => { const [a2, b2] = C4[(q + 1) % 4];
              beam(g, at(a * w0, b * w0, h0), at(a * w1, b * w1, h1), 0.2, st, 4);   // (a leg)
              if (k) beam(g, at(a * w0, b * w0, h0), at(a2 * w0, b2 * w0, h0), 0.1, stD, 3);   // (the frame of a level)
              if ((k + q) & 1) beam(g, at(a * w0, b * w0, h0), at(a2 * w1, b2 * w1, h1), 0.1, stD, 3); else beam(g, at(a2 * w0, b2 * w0, h0), at(a * w1, b * w1, h1), 0.1, stD, 3);   // (the bracing of a face)
            }); }
          for (const [h, a] of ARM) { beam(g, at(0, -a, h), at(0, a, h), 0.28, st, 4);
            for (const sd of [-1, 1]) { beam(g, at(0, sd * a, h), at(0, sd * 0.5, h + 2), 0.1, stD, 3); beam(g, at(0, sd * a, h), at(0, sd * a, h - 1.2), 0.14, iz, 3); } }
          exclPush(o.x, o.z, 5); hold(o.x, o.z, 3);
        } else {   // (a pole with its cross arm; a bend of a minor line that OSM maps with no support stands on a pole too)
          const h = o.cl ? 13 : 9, a = o.cl ? 1.1 : 0.6, ang = Math.atan2(o.ez, o.ex);
          box(g, o.x, o.y - 0.6, o.z, o.cl ? 0.34 : 0.24, h + 0.6, o.cl ? 0.34 : 0.24, ang, o.cl ? pc : [0.42, 0.33, 0.24]);
          box(g, o.x, o.y + h - 0.82, o.z, 0.12, 0.12, a * 2 + 0.2, ang, stD);
          exclPush(o.x, o.z, 1.4); hold(o.x, o.z, 0.2);
        }
      }
      const att = (o, cl, n7) => {   // ([across, above the ground] of a span's wires at a support)
        if (o.v === 1) return n7 ? [[-3.6, 14.8], [3.6, 14.8], [-3.1, 18.8], [3.1, 18.8], [-2.6, 22.8], [2.6, 22.8], [0, 26]] : cl ? [[-3.6, 14.8], [0, 26], [3.6, 14.8]] : [[-0.5, 11], [0, 11.2], [0.5, 11]];
        const h = o.cl ? 13 : 9, a = o.cl ? 1.1 : 0.6; return [[-a, h - 0.7], [0, h], [a, h - 0.7]];
      };
      for (const [a, b, cl, len] of SP) {
        if (!a.ok || !b.ok) continue;
        const n7 = cl && a.v === 1 && b.v === 1, A = att(a, cl, n7), B = att(b, cl, n7), fb = a.ex * b.ex + a.ez * b.ez < 0 ? -1 : 1, nS = clamp(Math.round(len / 20), 4, 12);
        let sag = Math.min(cl ? 7 : 1.6, len * len / (cl ? 3500 : 2500));
        const pt = (k, t, sg) => { const xa = a.x - a.ez * A[k][0], za = a.z + a.ex * A[k][0], xb = b.x - b.ez * B[k][0] * fb, zb = b.z + b.ex * B[k][0] * fb;
          return [lerp(xa, xb, t), lerp(a.y + A[k][1], b.y + B[k][1], t) - 4 * sg * t * (1 - t), lerp(za, zb, t)]; };
        for (let it = 0; it < 6; it++) {   // (the wires clear the ground: a span over a rise hangs less)
          let low = 1e9; for (let q = 1; q < nS; q++) { const p = pt(0, q / nS, sag); low = Math.min(low, p[1] - nrGround(p[0], p[2])); }
          if (low >= (cl ? 7.5 : 5.5)) break; sag *= 0.6;
        }
        for (let k = 0; k < A.length; k++) { let p0 = pt(k, 0, sag);
          for (let q = 1; q <= nS; q++) { const p1 = pt(k, q / nS, sag * (n7 && k === 6 ? 0.8 : 1)); beam(scen.get((p0[0] + p1[0]) / 2, (p0[2] + p1[2]) / 2), p0, p1, cl ? 0.09 : 0.06, wr, 3); p0 = p1; } }
      }
    }

    /* ---- the road's bridges over the coves and the streams: a stone deck under the road and its verges, piers down to the ground every ~25 m ---- */
    for (const [a, b] of BR) {
      const gd = new RB(), dk = [0.72, 0.68, 0.6], dkD = [0.56, 0.52, 0.46]; let pr = -1;
      for (let s = a - 3; s <= b + 3.01; s += 2) { const i = T.idx(s), er = T.br[i] + 1.0, el = T.bl[i] + 1.0;
        const r = gd.row([Pt(i, er, -0.05), Pt(i, er, -1.6), Pt(i, -el, -1.6), Pt(i, -el, -0.05)], [dk, dkD, dkD, dk]); if (pr >= 0) gd.link(pr, r, 0, 3); pr = r; }
      addM(gd, rMat, true);
      for (let s = a + 12; s < b - 8; s += 25) { const i = T.idx(s), x = T.px[i], z = T.pz[i], gy = nrGround(x, z), top = T.hy[i] - 1.6; if (top - gy < 2) continue;
        box(scen.get(x, z), x, gy - 0.5, z, 2.6, top - gy + 0.5, Math.min(T.bl[i], T.br[i]) * 2, T.hd[i], dkD, null, true); }
    }

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls; the crowd behind the fences ---- */
    {
      const TB = World.table ? World.table.on(out, T, { at: vergeAt, ground: nrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      if (TB) TB.frame(0, i);
      else {
        for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
        box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.75, 0.2, 0.18]);
        box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.75, 0.2, 0.18]);
      }
      exclPush(x, z, span + 4);
      const FL = [[0.85, 0.15, 0.13], [0.95, 0.95, 0.93], [0.18, 0.5, 0.25], [0.95, 0.78, 0.15], [0.2, 0.35, 0.75]];
      for (let d = -300; d < 130; d += 18) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        if (seaD(px, pz) > -1) continue; CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    let nFans = 0;
    {   // the crowd: deep at the start and along the seafront, rows at the hairpins, by the castle in Antignano and in the streets of Ardenza
      const runs = [[-300, 120, 3, 0.55], [-900, -320, 2, 0.22]];
      const at = { 'Ardenza Terra': [60, 2, 0.4], 'Montenero': [60, 2, 0.4], 'Lasnice Savolano': [520, 2, 0.45], 'Stolp Castellaccio': [70, 2, 0.4], 'Castellaccio': [80, 2, 0.45],
        'Vzhodna lasnica': [80, 3, 0.5], 'Lasnici nad Romitom': [320, 2, 0.45], 'Romito': [60, 2, 0.4], 'Calafuria': [90, 2, 0.4], 'Grad Antignano': [110, 3, 0.55] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return seaD(x, z) < -3; };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) {
        for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
          nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
      }
    }
    yield;

    if (OK) OK.poti();

    /* ---- the trees, within 60 m of the road only: umbrella and maritime pines, holm oaks and cypresses in the woods (pines by the sea, more oaks up
       on the hills), the macchia's bushes on the scrub, garden trees between the houses, umbrella pines in the park by the seafront terrace,
       OSM's single trees (cypresses, olives); the ground under the crowns turns to needles and leaf litter (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    const LEAF = { value: ownTex(lvLeafTex()) };
    tMat.onBeforeCompile = (sh) => {
      const lvVeter = '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );\n';
      sh.uniforms.uWind = WIND;
      // (the crowns of world-vrste.js carry their own leaves: of this pattern only its mean light and the leaves thinner towards the rim, without its two look-ups a pixel)
      if (sh.vrsta) {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;\nvarying float vRim;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + lvVeter)
          .replace('#include <project_vertex>', '#include <project_vertex>\nvRim = dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) );');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRim;')
          .replace('#include <color_fragment>', '#include <color_fragment>\nif ( vColor.g >= vColor.r ) { diffuseColor.rgb *= 1.077; diffuseColor.a -= 1.4 * max( 0.0, 0.45 - vRim ); }'); return;
      }
      sh.uniforms.uLeaf = LEAF;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        lvVeter +
        '{ vec4 lvW = vec4( transformed, 1.0 );\n#ifdef USE_INSTANCING\nlvW = instanceMatrix * lvW;\n#endif\nlvW = modelMatrix * lvW; vLeaf = lvW.xyz * 0.2; vLeafN = abs( normalize( normal ).y ); }')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvRim = dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) );')
        .replace('#include <common>', '#include <common>\nvarying vec3 vLeaf;\nvarying float vLeafN;\nvarying float vRim;');
      // (the leaves' clumps on the green faces only, not on the bark)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLeaf;\nvarying float vLeafN;\nvarying float vRim;\nuniform sampler2D uLeaf;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nif ( vColor.g >= vColor.r ) { float lf = mix( texture2D( uLeaf, vec2( vLeaf.x + vLeaf.z, vLeaf.y * 1.3 ) ).r, texture2D( uLeaf, vLeaf.xz ).r, smoothstep( 0.4, 0.8, vLeafN ) );\n' +
          'if ( vRim < 0.62 * smoothstep( 0.66, 0.3, lf ) ) discard;\ndiffuseColor.rgb *= 0.42 + 1.26 * lf; }');   // (towards a crown's rim the gaps between the clumps of leaves are open: a ragged outline, no vertex more)
    };
    tMat.customProgramCacheKey = () => 'lvTreeWind3';
    const TK = [new IChunks(lvTreeGeo(0), tMat, 256), new IChunks(lvTreeGeo(1), tMat, 256), new IChunks(lvTreeGeo(2), tMat, 256), new IChunks(lvTreeGeo(3), tMat, 256), new IChunks(lvTreeGeo(4), tMat, 256)];
    const terrace = marks.find(m => m.kind === 'terrace');
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 umbrella pine, 1 holm oak, 2 cypress, 3 Aleppo or maritime pine, 4 a bush
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      TK[sp].add(x, y, z, rot, wid, hgt, c);
      nrShade(x, z, wid * (sp === 2 ? 0.12 : sp === 4 ? 0.4 : 0.42), sp === 4 ? 0.6 : 1); nTrees++; };
    {
      const Lt = NRC * 32, maxT = Math.round(60000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 6.5) for (let xx = xa; xx < xa + Lt; xx += 6.5) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 5.6, z = zz + (crH(xx, zz, 23) - 0.5) * 5.6, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24), park = terrace && inPoly(terrace.pts, x, z);
          const p = park ? 0.3 : cl === 1 ? (rd > 40 ? 0.52 : 0.86) : cl === 2 ? 0.8 : cl === 3 ? 0.26 : nrLCf(x, z, 3) > 0.1 ? 0.18 : 0.05;
          if (h1 > p) continue;
          const nn = nrNear(x, z); if (nn.i >= 0 && (nn.dd < 3 || hillIn(nn))) continue;
          if (excluded(x, z) || seaD(x, z) > -2 || (PK && PK.on(x, z, 1.5))) continue;   // (not on a service road or a car park)
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          const coastal = seaD(x, z) > -450 || nrGround(x, z) < 70;
          let sp;
          if (park) sp = 0;
          else if (cl === 1) sp = coastal ? (hs < 0.14 ? 0 : hs < 0.6 ? 3 : 1) : (hs < 0.06 ? 0 : hs < 0.42 ? 3 : 1);
          else if (cl === 2) sp = hs < 0.7 ? 4 : hs < 0.85 ? 1 : 3;
          else if (cl === 3) sp = hs < 0.42 ? 4 : hs < 0.62 ? 0 : hs < 0.78 ? 2 : 1;
          else sp = hs < 0.5 ? 4 : hs < 0.7 ? 0 : hs < 0.88 ? 1 : 2;
          const hgt = sp === 0 ? 11 + hq * 7 : sp === 3 ? 13 + hq * 7 : sp === 1 ? 6.5 + hq * 4.5 : sp === 2 ? 10 + hq * 6 : 1.4 + hq * 1.8;
          const wid = sp === 0 ? hgt * (0.8 + hs * 0.2) : sp === 3 ? hgt * (0.55 + hs * 0.15) : sp === 1 ? hgt * (0.9 + hs * 0.2) : sp === 2 ? hgt * 0.17 : hgt * 1.2;
          if (nn.i >= 0 && nn.dd < 3 + wid * 0.3 && sp !== 4) continue;   // (no crown over the walls)
          plant(sp, x, z, hgt, wid, col);
        }
        // the macchia under and between the woods' trees and thicker on the scrub (the reserve of Calafuria: lentisk, myrtle, strawberry tree), its bushes nearer the road than the crowns
        for (let zz = za; zz < za + Lt; zz += 5) for (let xx = xa; xx < xa + Lt; xx += 5) {
          const x = xx + (crH(xx, zz, 41) - 0.5) * 4.6, z = zz + (crH(xx, zz, 42) - 0.5) * 4.6, rd = nrDist(x, z); if (rd > 28) continue;
          const cl = nrLC(x, z); if (cl !== 1 && cl !== 2 || crH(x, z, 43) > (0.56 - rd * 0.009) * (0.35 + 1.1 * P.n2(x * 1.7, z * 1.7))) continue;   // (in thickets with gaps)
          const nn = nrNear(x, z); if (nn.i >= 0 && (nn.dd < 2 || hillIn(nn))) continue;
          if (excluded(x, z) || seaD(x, z) > -4 || (PK && PK.on(x, z, 1.5))) continue;
          const q = crH(x, z, 44), h = 1.0 + q * (rd < 14 ? 1.0 : 1.9), cv = 0.84 + crH(x, z, 45) * 0.34; plant(4, x, z, h, h * (1.15 + crH(x, z, 46) * 0.6), [cv * (0.92 + q * 0.2), cv, cv * 0.95]);
        }
      }
      for (const [x, z, k] of LD.trees) {   // OSM's single trees
        const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 2.5) continue; if (excluded(x, z)) continue; hold(x, z, 0.3);
        const hq = crH(x, z, 28), sp = k === 'c' ? 2 : k === 'p' ? 0 : 1, hgt = sp === 2 ? 10 + hq * 5 : sp === 0 ? 12 + hq * 5 : 6 + hq * 4, wid = sp === 2 ? hgt * 0.17 : sp === 0 ? hgt * 0.85 : hgt * 0.9;
        plant(sp, x, z, hgt, wid, [0.95, 1, 0.95]);
      }
      if (OK && OK.drevje) OK.drevje((sp, x, z, h, w, c) => { hold(x, z, 0.3); plant(sp, x, z, h, w, c); }, (x, z, m) => { const nn = nrNear(x, z); return nn.dd > 1.5 + m && !hillIn(nn) && !excluded(x, z) && seaD(x, z) < -2 && !(PK && PK.on(x, z, 1)) && !(BRC.length && deckH(x, z) != null); });   // (OSM's rows of trees)
    }
    const LT = World.rastje ? World.rastje.listje(def, TK) : null;   // (Realizem G: the leaves' measured hue, js/world-rastje.js)
    for (const t of TK) t.addTo(root, true);
    if (VG || LT) out.rastje = { moc: World.rastje.MOC, tla: VG, drevesa: LT };
    yield;

    /* ---- the stone walls and hedges of OSM by the road (within 30 m): a low wall or a hedge along each line ---- */
    const WPUSH = [], WOCC = new Map(); let wi = 0;   // (the pieces inside the road here, for the block after the lamps; where a wall stands by the fence: side * (index + 1) -> its line)
    for (const [k, fl] of LD.walls) {
      if (k > 2) continue; wi++;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
        const np = Math.max(1, Math.ceil(len / 5)), hw = k === 2 ? 0.55 : 0.225, hh = k === 2 ? 1.4 : k === 1 ? 1.2 : 0.9, col = k === 2 ? vary([0.23, 0.3, 0.17], R, 0.08) : vary(stone, R, 0.06), colT = k === 2 ? [0.27, 0.34, 0.19] : stoneT;
        const ox = -(bz - az) / len * hw, oz = (bx - ax) / len * hw; let py = nrGround(ax, az), was = false;
        for (let p = 0; p < np; p++) {   // (each piece from the ground at its own two ends: no wall hanging over a slope or sunk in it)
          let x0 = ax + (bx - ax) * p / np, z0 = az + (bz - az) * p / np, x1 = ax + (bx - ax) * (p + 1) / np, z1 = az + (bz - az) * (p + 1) / np, ya = py, yb = nrGround(x1, z1); py = yb;
          const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, near = (x, z) => Object.assign({}, nrNear(x, z)), nn = near(mx, mz);   // (nrNear gives one object, used again by every call)
          if (nn.i >= 0 && nn.dd < 0.8) {   // (inside the road, which is wider here than the real one: a piece along the road is kept for behind the fence, below)
            if (Math.abs(nn.lat) > 1.5 && Math.abs((x1 - x0) * T.tx[nn.i] + (z1 - z0) * T.tz[nn.i]) > 0.8 * Math.hypot(x1 - x0, z1 - z0)) WPUSH.push([k, wi, x0, z0, x1, z1]);
            was = false; continue;
          }
          {   // (a piece that runs at the road ends behind the fence, at the wall along it, not over the rail: 16.625 km, left)
            const n0 = near(x0, z0), n1 = near(x1, z1), l = Math.hypot(x1 - x0, z1 - z0), m0 = Math.abs((x1 - x0) * T.tx[n0.i < 0 ? 0 : n0.i] + (z1 - z0) * T.tz[n0.i < 0 ? 0 : n0.i]) < 0.8 * l ? 1.6 : 0.5;
            for (const e of [0, 1]) { const n = e ? n1 : n0; if (n.i < 0 || n.dd >= m0) continue;
              let a = 0, b = 1; const at = (t) => e ? nrNear(lerp(x0, x1, t), lerp(z0, z1, t)) : nrNear(lerp(x1, x0, t), lerp(z1, z0, t)); if (at(0).dd < m0) a = b = 0.5;
              for (let q = 0; q < 8 && b > a; q++) { const t = (a + b) / 2; if (at(t).dd < m0) b = t; else a = t; }
              if (e) { x1 = lerp(x0, x1, a); z1 = lerp(z0, z1, a); yb = nrGround(x1, z1); } else { x0 = lerp(x1, x0, a); z0 = lerp(z1, z0, a); ya = nrGround(x0, z0); } }
            if (Math.hypot(x1 - x0, z1 - z0) < 0.3) { was = false; continue; }
          }
          if (nn.i >= 0 && nn.dd < 3.2) for (let e = -1; e <= 1; e++) WOCC.set((nn.lat < 0 ? -1 : 1) * ((nn.i + e + N) % N + 1), wi);
          const g = scen.get(mx, mz), inn = [mx, Math.min(ya, yb) - 3, mz], P = (x, z, sd, y) => [x + ox * sd, y, z + oz * sd];
          if (nn.i >= 0 && nn.dd < 12) for (const t of [0, 0.25, 0.5, 0.75, 1]) hold(lerp(x0, x1, t), lerp(z0, z1, t), hw);
          g.quadO(P(x0, z0, -1, ya + hh), P(x0, z0, 1, ya + hh), P(x1, z1, 1, yb + hh), P(x1, z1, -1, yb + hh), colT, inn);
          for (const sd of [-1, 1]) g.quadO(P(x0, z0, sd, ya + hh), P(x0, z0, sd, ya - 0.5), P(x1, z1, sd, yb - 0.5), P(x1, z1, sd, yb + hh), col, inn);
          if (!was) g.quadO(P(x0, z0, -1, ya + hh), P(x0, z0, 1, ya + hh), P(x0, z0, 1, ya - 0.5), P(x0, z0, -1, ya - 0.5), col, inn);
          g.quadO(P(x1, z1, -1, yb + hh), P(x1, z1, 1, yb + hh), P(x1, z1, 1, yb - 0.5), P(x1, z1, -1, yb - 0.5), col, inn); was = true;
        }
      }
    }

    /* ---- the rocks along the shore within 60 m of the road (sandstone boulders where the land meets the sea) ---- */
    {
      const rk = [0.76, 0.68, 0.56]; let nR = 0;
      // two or three layers of the sandstone one on the other, angular and tilted alike (Calafuria's beds dip together), each a six-sided slab drawn in from the one below
      const skala = (g, x, y, z, r, c) => { const n = 6, L = r > 2.6 ? 3 : 2, a0 = R() * TAU, W = []; for (let j = 0; j < n; j++) W.push(0.72 + R() * 0.42);
        for (let l = 0; l < L; l++) { const h = r * 0.95 / L, y0 = y + l * h - (l ? 0 : 0.6), y1 = y + (l + 1) * h * 0.94, s = r * (1 - l * 0.2), ox = x + (R() - 0.5) * r * 0.3 * l, oz = z + (R() - 0.5) * r * 0.3 * l, m = [ox, (y0 + y1) / 2, oz], q = 0.92 + R() * 0.16;
          const pt = (j, yy, f) => { const a = a0 + (j % n) / n * TAU, w = W[(j + l) % n] * s * f, X = Math.cos(a) * w, Z = Math.sin(a) * w; return [ox + X, yy + X * 0.16 - Z * 0.1, oz + Z]; }, sd = [c[0] * 0.8 * q, c[1] * 0.78 * q, c[2] * 0.76 * q], tp = [c[0] * 1.06 * q, c[1] * 1.05 * q, c[2] * 1.03 * q], T0 = [ox, y1, oz];
          for (let j = 0; j < n; j++) { const A = pt(j, y0, 1), B = pt(j + 1, y0, 1), C = pt(j + 1, y1, 0.93), D = pt(j, y1, 0.93), a = a0 + (j + 0.5) / n * TAU, nn = [Math.cos(a), 0.12, Math.sin(a)], u = [-0.15, 0.98, 0.1];
            g.triON(A, B, C, nn, nn, nn, m, sd, sd, sd); g.triON(A, C, D, nn, nn, nn, m, sd, sd, sd); g.triON(D, C, T0, u, u, u, m, tp, tp, tp); } } };
      for (const [ax, az, bx, bz] of CO) {
        const len = Math.hypot(bx - ax, bz - az);
        for (let t = 0; t < len; t += 3.5) {
          const x = ax + (bx - ax) * t / len, z = az + (bz - az) * t / len; if (nrDist(x, z) > 75 || crH(x, z, 31) > 0.8) continue;
          const r0 = 1.4 + crH(x, z, 32) * 2.8, y = Math.max(SEA - 0.6, nrGround(x, z) - r0 * 0.35);
          skala(scen.get(x, z), x, y, z, r0, vary(rk, R, 0.1)); nR++;
        }
      }
      out.rocks = nR;
    }

    /* ---- the sea to the horizon, the shore band (foam) along the coast near the road ---- */
    {
      const WO = { len: 2.4, amp: 1.1, refl: 0.42, shal: 0.6, lap: 0.8, surf: 0.7 }, g = new THREE.PlaneGeometry(40000, 40000, 1, 1).rotateX(-Math.PI / 2);
      const sea = new THREE.Mesh(g, waterMat(tex, Object.assign({ color: 0x5b97b8 }, WO))); sea.position.set(P.x0 - 12000, SEA, (P.z0 + P.z1) / 2); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); root.add(sea);
      out.dyn.water = tex.water; out.sea = sea;
      for (let z = G.z0; z < G.z0 + (G.nz - 1) * NRC; z += 512) for (let x = G.x0; x < G.x0 + (G.nx - 1) * NRC; x += 512) {   // (in 512 m blocks where the coast comes within 250 m of the road: each its own mesh, out of sight not drawn)
        let near = false; for (const [ax, az] of CO) if (ax >= x - 40 && ax < x + 552 && az >= z - 40 && az < z + 552 && nrDist(ax, az) < 250) { near = true; break; }
        if (!near) continue;
        const i0 = Math.max(1, Math.floor((x - G.x0) / NRC)), j0 = Math.max(1, Math.floor((z - G.z0) / NRC)), i1 = Math.min(G.nx - 2, i0 + 64), j1 = Math.min(G.nz - 2, j0 + 64);
        const band = shoreBand(G.x0 + i0 * NRC, G.z0 + j0 * NRC, G.x0 + i1 * NRC, G.z0 + j1 * NRC, SEA + 0.015, waterline(nrGH, G.x0, G.z0, NRC, i0, i1, j0, j1, SEA), 18, { F: 4 });
        if (band && band.attributes.shore.array.some(v => v <= -1.99)) addShore(root, band, sea.material, WO);   // (only a band with a shore in it: reaching 2 m in under the land; no ring of foam round a speck of rock)
      }
    }
    yield;

    /* ---- the far land beyond the corridor (200 m cells, ±12 km): the hills and the town, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const t = clamp(h / 300, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15; return h < SEA + 3 ? [0.82, 0.76, 0.62] : [lerp(0.5, 0.3, t) * k, lerp(0.52, 0.42, t) * k, lerp(0.38, 0.26, t) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1); if (Math.max(A[1], B2[1], C[1], Dd[1]) < SEA - 0.5) continue;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the needles under the trees ---- */
    let nTiles = 0, LV_ROB = null;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { if (k && k % (3 * Math.ceil(tiles.length / 9)) === 0) yield; const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = [0.94, 0.9, 0.74], dirt = [0.98, 0.86, 0.7], conc = [0.86, 0.88, 0.95];   // (conc: a bridge's deck beside the asphalt, light concrete)
      // the verge's colour from the asphalt's edge (u 0: the dust the tyres carry out) to the land behind the barrier (u 1): the land's own colour comes
      // in with the distance, in patches; under the woods the needles and the leaf litter, in the open the dry grass
      const robBarva = (x, z, u, vw) => { const gc = API.nrGCol(x, z).slice(), fo = nrLCf(x, z, 1), q = P.n4(x, z), m = P.n3(x * 1.8, z * 1.8), t = u >= 1 ? 1 : clamp(u + (m - 0.5) * 0.7 * u * (1 - u) * 4 + fo * 0.16, 0, 1);
        const st = [lerp(0.8, 0.6, fo), lerp(0.78, 0.55, fo), lerp(0.54, 0.4, fo)], b = u < 0.05 ? [vw[0] * 0.88, vw[1] * 0.88, vw[2] * 0.92] : st, k = 0.93 + q * 0.14;
        // (uneven along the road: the dry grass in patches, denser away from the asphalt, between them the bare trodden earth; free, in the vertices alone)
        if (u >= 0.05) { const tv = sstep(0.42, 0.68, P.n3(x * 0.8 + 31, z * 0.8 - 12)) * lerp(0.25, 0.6, u) * (1 - fo * 0.4), zm = sstep(0.58, 0.8, P.n4(x * 1.3 - 9, z * 1.3 + 21)) * 0.45 * (1 - u * 0.5);
          for (const [c, w] of [[[0.6, 0.63, 0.34], tv], [[0.66, 0.58, 0.45], zm]]) for (let j = 0; j < 3; j++) st[j] = lerp(st[j], c[j], w); }
        return [lerp(b[0] * k, gc[0], t), lerp(b[1] * k, gc[1], t), lerp(b[2] * k, gc[2], t)]; };
      LV_ROB = robBarva;
      for (let c0 = 0; c0 < N; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1], kR = [];
        for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
          const i = ii % N, wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)];
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => { const p = pts[k]; if (bridgeAt[i]) return conc; return robBarva(p[0], p[2], k === 0 ? 0 : k === 1 ? 0.3 : k === 2 ? 0.72 : k === 3 ? 0.9 : 1, vw); });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            for (let k = 0; k < 5; k++) kR.push(bridgeAt[i] ? 0 : side > 0 ? k : 4 - k);
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        const nR = kR.length;
        if (SC) SC.robovi(gv, c0, Math.min(c0 + RC, N), tlaBarva);
        const mv = addM(gv, vMat); if (mv) { const nv = mv.geometry.attributes.position.count, ar = new Float32Array(nv); for (let k = 0; k < Math.min(nR, nv); k++) { const q = kR[k]; ar[k] = q === 4 ? 1 : q === 3 ? 0.45 : 0; } mv.geometry.setAttribute('aRob', new THREE.BufferAttribute(ar, 1)); }
      }
      /* the macchia on the cape (13.3-14.5 km) as bushes: where the shader has its thickets (makiAt), within 34 m of the road: low at a thicket's edge,
         up to about 1.3 m in its middle; beyond, the shader's thickets alone (placed after the ground's colours, no shade of theirs in the ground) */
      { const ic = new IChunks(lvTreeGeo(5), tMat, 128), H = uMak.value, C = ic.base.attributes.color; let n = 0; if (LT) for (let k = 0; k < C.count; k++) C.setXYZ(k, C.getX(k) * LT[0], C.getY(k) * LT[1], C.getZ(k) * LT[2]);
        const po = (st, r0, r1) => { for (let xx = H.x - 560; xx < H.x + 560; xx += st) for (let zz = H.y - 560; zz < H.y + 560; zz += st) {
          if ((xx - H.x) ** 2 + (zz - H.y) ** 2 > 313600) continue; const x = xx + (crH(xx, zz, 91) - 0.5) * st, z = zz + (crH(xx, zz, 92) - 0.5) * st; if (makiAt(x, z, 1) < 0.02) continue;
          const nn = nrNear(x, z); if (nn.i < 0 || nn.dd < Math.max(r0, 1.3) || nn.dd >= r1 || hillIn(nn)) continue;
          const c = makiAt(x, z, clamp(0.45 + (nn.dd - 0.8) * 0.23, 0, 1)); if (c < 0.02) continue;
          const y = nrGround(x, z); if (y < H.w + 1.4 || excluded(x, z) || seaD(x, z) > -4 || (PK && PK.on(x, z, 1.2)) || (BRC.length && deckH(x, z) != null) || nrLC(x, z) === 1) continue;
          if (Math.hypot(nrGround(x + 1, z) - nrGround(x - 1, z), nrGround(x, z + 1) - nrGround(x, z - 1)) / 2 > 0.85 || API.nrGCol(x, z)[0] < 0.66) continue;
          const Lc = RL.hash.get(Math.floor(x / 32) + ',' + Math.floor(z / 32)); if (Lc && Lc.some(q => (q.x - x) ** 2 + (q.z - z) ** 2 < 20)) continue;
          const q = crH(x, z, 93), t = Math.min(1, c / 0.17), h = (0.38 + 0.72 * t) * (0.8 + 0.45 * q), w = st * (1.05 + 0.35 * t + 0.4 * crH(x, z, 94)), v = 0.8 + 0.42 * crH(x, z, 95), dry = noT(x * 0.31 + 3, z * 0.31 + 3);
          ic.add(x, y - 0.12, z, q * TAU * 7, w, h + 0.12, [v * lerp(0.98, 1.14, dry), v * 1.02, v * lerp(0.95, 0.8, dry)]); n++; } };
        po(1.35, 0, 13); po(2.2, 13, 34); if (n) ic.addTo(root, false); out.makija = n; }
      if (SC) {   // (the side roads' strips, the orange posts across their openings in the wall and the paint)
        const sMat = aMat.clone();
        for (const g of SC.asfalt(RB, tlaBarva)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nPost = SC.predmeti((x, z) => scen.get(x, z)); out.stebricki = SC.stebricki;   // (where the posts stand: read by the tests)
      }
      {   // (OSM's street lamps and bus stops, for the look: behind the fence, off the side roads and the houses, not by a bridge or in the sea)
        const inB = (x, z, m) => { for (const b of BLD) { const dx = x - b[0], dz = z - b[1]; if (Math.abs(dx * b[4] + dz * b[5]) < b[2] + m && Math.abs(dz * b[4] - dx * b[5]) < b[3] + m) return true; } return false; };
        const onS = (x, z, m) => { if (SC) for (const k of SC.krogi) { const r = k[2] - 1.2 + m; if ((x - k[0]) ** 2 + (z - k[1]) ** 2 < r * r) return true; } return false; };
        const spot = (x, z, m) => { const n = nrNear(x, z); return n.i >= 0 && n.dd >= 0.6 + m && !underBridge(n) && seaD(x, z) < -0.5 && !onS(x, z, m) && !inB(x, z, 0.3 + m); };
        const LP = [], STP = [];
        for (const [lx, lz] of LD.lamps || []) {
          const n = nrNear(lx, lz); if (n.i < 0) continue;
          const i = n.i, sg = n.lat < 0 ? -1 : 1; let x = lx, z = lz, ok = false;
          if (n.dd < 0.9) { const o = sg * ((sg > 0 ? T.br[i] : T.bl[i]) + 1.0); x = T.px[i] + T.nx[i] * o; z = T.pz[i] + T.nz[i] * o; }   // (one that would stand inside the fence goes behind it: 0.6 m or so, less on the inside of a bend)
          for (let k = 0; k < 6 && !(ok = spot(x, z, 0)); k++) { x -= sg * T.nx[i] * 0.5; z -= sg * T.nz[i] * 0.5; }   // (out of a house: towards the road)
          if (!ok || LP.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 36)) continue;
          LP.push([x, z]); hold(x, z, 0.15); World.cesta.svetilka(scen.get(x, z), x, nrGround(x, z), z, Math.atan2(-sg * T.nz[i], -sg * T.nx[i])); nLamp++;
        }
        for (const [sd, side, dist, shel] of LD.stops || []) {
          for (const k of [0, 3, -3, 6, -6, 9, -9]) {   // (off a side road's mouth: a few metres along the road)
            const i = T.idx(sAt(sd) + k * ds), o = side * Math.max(dist, (side > 0 ? T.br[i] : T.bl[i]) + (shel ? 1.3 : 1.0)), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
            if (!spot(x, z, shel ? 0.3 : 0) || (shel && !(spot(x + T.tx[i] * 1.8, z + T.tz[i] * 1.8, 0) && spot(x - T.tx[i] * 1.8, z - T.tz[i] * 1.8, 0)))) continue;
            World.cesta.postaja(scen.get(x, z), x, nrGround(x, z), z, Math.atan2(-side * T.nz[i], -side * T.nx[i]), shel); STP.push([x, z]); hold(x, z, shel ? 0.8 : 0.2); if (shel) for (const e of [-1.8, 1.8]) hold(x + T.tx[i] * e, z + T.tz[i] * e, 0.8); nStop++; break;
          }
        }
        /* OSM's street lamps 30 to 60 m from the line (LV_OBC.luci: on the side streets and the squares), where they stand in OSM; the arm
           towards the lap's road (OSM has no direction). Counted apart from the ones by the road. */
        for (const [x, z] of LV_OBC.luci) {
          const n = nrNear(x, z), i = n.i, sg = n.lat < 0 ? -1 : 1; if (i < 0 || !spot(x, z, 0) || excluded(x, z) || LP.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 36)) continue;
          LP.push([x, z]); hold(x, z, 0.15); World.cesta.svetilka(scen.get(x, z), x, nrGround(x, z), z, Math.atan2(-sg * T.nz[i], -sg * T.nx[i])); nLampFar++;
        }
        /* The walls and hedges that OSM has along the real road's edge. The road here is wider than the real one, so those lines fall inside
           it and were left out; each piece along the road now stands behind the fence instead (1.6 m, a hedge 2.0 m: an approximation of
           the place, like the lamps'), from the ground at its own two ends. Not on a side road's mouth, in a house, by a bridge, by a
           stop, or where another wall already stands on that side. Nor where a spectator who stays (see stays below) stands in its place, or where the drawn ground
           (the terrain, or the verge's strip over it where the road runs on a bank) is not where the piece's own base is: more than 0.5 m
           higher or lower at an end or the middle, on the axis or at either face (it would be dug into the bank, or its foot would hang
           over the slope). A piece left out so still takes its place and its draw, so every other piece stays as it was. */
        const drawnY = (x, z) => { const n = nrNear(x, z), g = nrGround(x, z); if (n.i < 0) return g; const i = n.i, v = vergeAt(i, n.lat < 0 ? -1 : 1, Math.abs(n.lat), true); return v > -9 ? Math.max(g, T.hy[i] + v) : g; };
        const stays = (x, z) => !(CR.ppl.fans && CR.ppl.fans.has(x + ',' + z)) || crH(Math.floor(x / 30), Math.floor(z / 30), 77) < 0.07;   // (crowdLayer's own rule, js/world.js: of a circuit's spectators only a few groups stay, CR_KEEPC)
        const fanAt = (x0, z0, x1, z1, r) => {   // (a spectator who stays, within r of the piece's axis; CR.sp: the crowd's own 0.8 m cells)
          const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1;
          for (let a = Math.floor((Math.min(x0, x1) - r) / 0.8); a <= Math.floor((Math.max(x0, x1) + r) / 0.8); a++) for (let b = Math.floor((Math.min(z0, z1) - r) / 0.8); b <= Math.floor((Math.max(z0, z1) + r) / 0.8); b++) {
            const L = CR.sp.get(a + ',' + b); if (!L) continue;
            for (let q = 0; q < L.length; q += 2) { const t = clamp(((L[q] - x0) * dx + (L[q + 1] - z0) * dz) / l2, 0, 1); if ((L[q] - x0 - dx * t) ** 2 + (L[q + 1] - z0 - dz * t) ** 2 < r * r && stays(L[q], L[q + 1])) return true; }
          }
          return false;
        };
        let pe = null;
        for (const [k, w, ax, az, bx, bz] of WPUSH) {
          const off = k === 2 ? 2.0 : 1.6, E = [[ax, az], [bx, bz]].map(([x, z]) => { const n = nrNear(x, z), i = n.i, sg = n.lat < 0 ? -1 : 1; if (i < 0) return null; const o = sg * ((sg > 0 ? T.br[i] : T.bl[i]) + off); return n.dd < off ? [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i, sg] : [x, z, i, sg]; });
          if (!E[0] || !E[1] || E[0][3] !== E[1][3]) continue;
          const [x0, z0, i0, sg] = E[0], [x1, z1, i1] = E[1], len = Math.hypot(x1 - x0, z1 - z0), l0 = Math.hypot(bx - ax, bz - az);
          if (len < 0.4 * l0 || len > 2.5 * l0 || (x1 - x0) * (bx - ax) + (z1 - z0) * (bz - az) <= 0 || Math.abs(i1 - i0) > 8) continue;   // (the inside of a tight bend, where the line behind the fence folds over itself)
          const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2, im = nrNear(mx, mz).i, oc = WOCC.get(sg * (im + 1));
          if ((oc && oc !== w) || !spot(mx, mz, 0.5) || !spot(x0, z0, 0.3) || !spot(x1, z1, 0.3) || STP.some(q => (q[0] - mx) ** 2 + (q[1] - mz) ** 2 < 16)) continue;
          for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) WOCC.set(sg * (i + 1), w);
          const hw = k === 2 ? 0.55 : 0.225, hh = k === 2 ? 1.4 : k === 1 ? 1.2 : 0.9, col = k === 2 ? vary([0.23, 0.3, 0.17], R, 0.08) : vary(stone, R, 0.06), colT = k === 2 ? [0.27, 0.34, 0.19] : stoneT;
          const ox = -(z1 - z0) / len * hw, oz = (x1 - x0) / len * hw, ya = nrGround(x0, z0), yb = nrGround(x1, z1);
          let off0 = 0; for (const t of [0, 0.5, 1]) for (const sd of [-1, 0, 1]) off0 = Math.max(off0, Math.abs(drawnY(lerp(x0, x1, t) + ox * sd, lerp(z0, z1, t) + oz * sd) - lerp(ya, yb, t)));
          const fan = fanAt(x0, z0, x1, z1, hw);
          if (off0 > 0.5 || fan) { pe = null; continue; }
          const g = scen.get(mx, mz), inn = [mx, Math.min(ya, yb) - 3, mz], P = (x, z, sd, y) => [x + ox * sd, y, z + oz * sd];
          for (const t of [0, 0.25, 0.5, 0.75, 1]) hold(lerp(x0, x1, t), lerp(z0, z1, t), hw);
          g.quadO(P(x0, z0, -1, ya + hh), P(x0, z0, 1, ya + hh), P(x1, z1, 1, yb + hh), P(x1, z1, -1, yb + hh), colT, inn);
          for (const sd of [-1, 1]) g.quadO(P(x0, z0, sd, ya + hh), P(x0, z0, sd, ya - 0.5), P(x1, z1, sd, yb - 0.5), P(x1, z1, sd, yb + hh), col, inn);
          if (!pe || pe[0] !== w || (pe[1] - x0) ** 2 + (pe[2] - z0) ** 2 > 0.01) g.quadO(P(x0, z0, -1, ya + hh), P(x0, z0, 1, ya + hh), P(x0, z0, 1, ya - 0.5), P(x0, z0, -1, ya - 0.5), col, inn);
          g.quadO(P(x1, z1, -1, yb + hh), P(x1, z1, 1, yb + hh), P(x1, z1, 1, yb - 0.5), P(x1, z1, -1, yb - 0.5), col, inn); pe = [w, x1, z1]; nWallM += len;
        }
        /* The two bunker ruins by the coast road (LV_OBC.bunker: OSM's footprints, a round part with an arm, some 17 m left of the line at
           13.92 and 14.10 km): a low block of weathered concrete. OSM gives no height: 1.5 m is an estimate (docs/proge/livorno.md). */
        for (const fl of LV_OBC.bunker) {
          const np = fl.length / 2; let cx = 0, cz = 0, y0 = 1e9, y1 = -1e9;
          for (let q = 0; q < np; q++) { cx += fl[2 * q] / np; cz += fl[2 * q + 1] / np; const y = nrGround(fl[2 * q], fl[2 * q + 1]); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
          const nb = nrNear(cx, cz); if (nb.i < 0 || nb.dd < 2 || seaD(cx, cz) > -0.5) continue;
          const g = scen.get(cx, cz), top = y1 + 1.5, inn = [cx, y0 - 3, cz], con = [0.6, 0.59, 0.55], conT = [0.66, 0.65, 0.61];
          for (let q = 0; q < np; q++) {
            const a = [fl[2 * q], fl[2 * q + 1]], b = [fl[2 * ((q + 1) % np)], fl[2 * ((q + 1) % np) + 1]];
            g.quadO([a[0], top, a[1]], [b[0], top, b[1]], [b[0], y0 - 0.5, b[1]], [a[0], y0 - 0.5, a[1]], vary(con, R, 0.04), inn);
            g.triO([cx, top, cz], [a[0], top, a[1]], [b[0], top, b[1]], conT, inn);
          }
          nBunk++;
        }
      }
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    if (PK) { const pred = new Set(); sceneryGroup.traverse((m) => pred.add(m)); PK.addTo(sceneryGroup, tex);   // (the asphalt and the gravel, a material each)
      sceneryGroup.traverse((m) => { if (!pred.has(m) && m.isMesh && m.material.bumpMap && m.material.bumpMap === tex.makadamBump) m.material.color.setRGB(0.86, 1.02, 1.3); }); }   // (the coast's pale limestone gravel: the makadam's own texture is a red-brown earth)
    crowdFinish(CR, root, out);
    yield;
    if (World.ext && World.ext.goreRob) {
      const prej = new Set(), znano = new Map(); root.traverse((m) => prej.add(m));
      World.ext.goreRob({ excluded, root, out }, 'livorno', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear, bad: (x, z) => { const sd = seaD(x, z); return sd > -2 || (sd > -16 && nrDem(x, z) < 2.0) || (BRC.length > 0 && deckH(x, z) != null); } });   // (the roadside ground for the chase camera: js/world-chase-bt18.js)
      // the flat patches of the roadside (js/world-chase-bt18, -bt48, -bt79) lay on the ground as cut paper: what lies on the ground itself takes most of
      // the ground's own colour, the tufts only at the foot
      const ton = (x, y, z) => { const key = Math.round(x * 4) * 131072 + Math.round(z * 4);
        let e = znano.get(key);   // [the colour under the point or null, how much of it, the height above which a tuft's tip stays]
        if (e === undefined) { const nn = nrDist(x, z) < 17 ? nrNear(x, z) : null, rob = !!nn && nn.i >= 0 && nn.dd < 0.6;
          if (rob && Math.abs(nn.lat) < T.wAt(nn.i) + 0.12) e = null;   // (the asphalt's crumbled edge stays)
          else { const c = rob ? LV_ROB(x, z, clamp(0.85 + nn.dd * 0.2, 0.3, 0.8), [0.9, 0.86, 0.7]) : API.nrGCol(x, z); const f = rob ? 0.58 : 0.72; e = [c[0] * f, c[1] * f * 0.99, c[2] * f * 0.95, rob ? Infinity : nrGround(x, z) + 0.14]; }
          znano.set(key, e); }
        return e && y <= e[3] ? e : null; };
      root.traverse((m) => { if (prej.has(m) || !m.isMesh || m.isInstancedMesh || !m.geometry.attributes.color || m.geometry.userData.lvMehko) return; const g = m.geometry, A = g.attributes.position, C = g.attributes.color; g.userData.lvMehko = true; if (C.itemSize !== 3 || C.normalized) return;
        for (let k = 0; k < A.count; k++) { const e = ton(A.getX(k) + m.position.x, A.getY(k) + m.position.y, A.getZ(k) + m.position.z); if (!e) continue;
          C.setXYZ(k, lerp(C.getX(k), e[0], 0.93), lerp(C.getY(k), e[1], 0.93), lerp(C.getZ(k), e[2], 0.93)); }
        C.needsUpdate = true; });
      const LEZI = [0.94, 0.93, 0.8];   // (the patches have no texture of the ground: measured on the verge beside them, they came out so much paler)
      if (World.podrast) World.podrast.popravi((x, y, z, c, lezi) => { const e = lezi && ton(x, -Infinity, z); if (e) for (let j = 0; j < 3; j++) c[j] = lerp(c[j], e[j] * (e[3] === Infinity ? LEZI[j] : 1), 0.93); });   // (the patches with a soft edge, js/world-podrast.js: they lie flat, so at any height, also where the verge stands over the bare ground)
    }
    G.col = G.cov = P.edge = null;   // (build only)
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, stone: nCast, lamps: nLamp, lampsFar: nLampFar, wallsMoved: Math.round(nWallM), bunkers: nBunk, stops: nStop, mouthPosts: nPost, fans: nFans, rocks: out.rocks };   // (read by the tests)
    if (PK) out.stats.parkirisca = PK.stats;
    return out;
  }

  World.ext.livorno = (scene, tex, opts) => buildLivorno(scene, tex, opts);
})();
