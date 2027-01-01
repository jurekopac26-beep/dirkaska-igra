/* =========================================================================
   WORLD — Šipka, Bulgaria (docs/proge/sipka.md): the north side of the road over the Shipka Pass and the old road up to the summit of Šipka,
   built by the shared world of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.sipka), trees of their
   own (L.treeGeo, L.tree) in place of the shared builder's spruce and one landmark (L.pre, L.extra): the beech forest of the Balkan range's
   northern slopes (Fagus sylvatica, the tall smooth grey trunks under the oval crowns), a few conifers of the plantings between them, and on
   the summit above the finish the stone tower of the monument on its stepped plinth, after OpenStreetMap's footprint (~16 m square; its
   height from the sources, ~31 m) — a shape only: no inscription, no figure, no name; its door on the north face, where OpenStreetMap's
   steps come up to it, the steps, the two cannons of the summit and the flagpole (each an OpenStreetMap node); below, by the second
   hairpin, the battery of four cannons and two memorial stones (OpenStreetMap's historic=cannon, historic=memorial), and in the beech forest
   the spring by the road (natural=spring). No wayside shrine: OpenStreetMap has none on the road. Places from OpenStreetMap (ODbL 1.0); the trees' places
   the land cover's (the shared builder's), not the real ones; the species from the sources (README »Zasluge«), their shares estimated
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { box, caGround, cyl, rng, vary } = API;

  /* ---- the look: the Balkan range in summer: the deep green beech forest on the north slopes, the meadows of the ridge going pale in the
     dry weeks, grey sandstone and schist in the cuttings; Bulgaria's road markings (white, the centre line dashed 3 m / 6 m on the main road)
     and its signs (the warning triangles, the red and white chevrons), a steel barrier on the drop ---- */
  const SMREKE = new Set(), NIZKO = new Set(), size = (g) => g.attributes.position.count + '/' + (g.index ? g.index.count : 0);   // the spruce's shape (one a tier of detail): the builder copies it, its size stays
  const LOOK = API.PL_LOOK.sipka = {
    seed: 6600, eaves: 1, board: 'SHIPKA', sub: 'STARA PLANINA', banner: ['SHIPKA PASS', '4 HAIRPINS · SHIPKA PEAK'],
    grass: [0.4, 0.5, 0.25], grassDry: [0.56, 0.55, 0.34], grassLush: [0.32, 0.47, 0.2], shrub: [0.17, 0.27, 0.13],
    rock: [0.52, 0.5, 0.46], rockWarm: [0.58, 0.53, 0.46], lichen: [0.38, 0.39, 0.33], scree: [0.6, 0.58, 0.54],
    sat: 0.55, satV: 1.25, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.5, 0.49, 0.46], [0.56, 0.54, 0.5], [0.44, 0.43, 0.41], [0.6, 0.57, 0.52], [0.48, 0.46, 0.42], [0.46, 0.46, 0.43]],   // (the sandstone and the schist of the cuttings: grey, a little warm)
    centre: [0.95, 0.95, 0.92], dash: [3, 6], solidNear: 70,
    setts: [[3508.5, 3596.2]],   // (OSM: the old road just past the saddle, surface=sett; the look only)
    noCentre: [[3508.5, 3596.2], [3638.1, 1e9]],   // (no centre line on the setts, nor on the old road past OSM's two-lane tertiary stretch: a service road without lanes)
    chev: ['#d8261c', '#ffffff'], warn: 'tri', rail: 'steel', shoulder: [0.52, 0.51, 0.48],
    fans: [[0.95, 0.95, 0.95], [0.16, 0.5, 0.3], [0.84, 0.14, 0.14], [0.98, 0.82, 0.14], [0.14, 0.3, 0.62], [0.95, 0.5, 0.14], [0.55, 0.62, 0.7], [0.5, 0.36, 0.22]],
    cars: [[0.9, 0.9, 0.88], [0.72, 0.73, 0.74], [0.18, 0.32, 0.6], [0.66, 0.16, 0.14], [0.55, 0.56, 0.58], [0.7, 0.66, 0.56]],   // (no black or very dark car: CLAUDE.md)
    flowers: 0.02, roofs: [[0.43, 0.262, 0.2], [0.36, 0.36, 0.37], [0.46, 0.27, 0.225], [0.3, 0.3, 0.32]],
    sheep: 0, portal: 0, bankS: [4100, 5200], vergeN: 1, mouthLine: 1, cragK: 0.45, cragSeat: 1, scRoom: true, aoCell: 380,
    flatV: [[3296, 3474, 1], [3460, 3512, -1], [3558, 3604, 1]],   // (no ditch between the road and the three car parks by the saddle; the two farther up lie in bankS's stretch)
    // (the far slopes: the beech forest to ~1,400 m on the north side, the meadows of the ridge above it, the plain of Gabrovo hazy below)
    far: { lo: [0.34, 0.44, 0.24], hi: [0.46, 0.5, 0.32], dw: [0.18, 0.28, 0.14], snow: 9000, tree: [1500, 1400], fc: [0.15, 0.25, 0.12] },
  };

  /* ---- the monument's footprint on the summit (OpenStreetMap, game metres: x east, z south from the start line; ~47 m west of the line) ---- */
  const TOWER = [888.6, 2463.0], TW = 15.6, TH = 31;
  // (the rest from OpenStreetMap's nodes and ways, game metres: the steps up to the door (two ways of highway=steps), the summit's two
  // cannons and its flagpole, the battery by the second hairpin (four cannons in a row north-south, 35-46 m from the road), two memorial
  // stones there (19 m and 44 m from the road), the spring in the forest (2.2 m from the line: its basin set out to 6.5 m, the same way))
  const STEPS = [[893.4, 2444.5], [890.8, 2455.2]], FLAG = [896.1, 2445.4];
  const CANNONS = [[913.6, 2453.9, 'out'], [878.7, 2447.2, 'out'], [1273.0, 2287.0, 'W'], [1274.9, 2265.5, 'W'], [1276.9, 2275.3, 'W'], [1275.7, 2281.9, 'W']];
  const MEMORIALS = [[1228.8, 2327.4], [1280.6, 2280.4]], SPRING = [997.8, 1026.5], SPRING_ROAD = [1004.3, 1025.9];

  /* ==== the look of the real place (25. 12. 2026, #2308; docs/proge/sipka.md, "Videz kot v resnici"): the ground under the beeches, the dry ridge meadows, the
     verge, the trees, the grass by the road. All of it this pass's own, laid over what the shared builder makes; own random streams, so nothing else moves ==== */
  const VIDEZ = (() => {
    const { vrLCf } = API, TAU = Math.PI * 2;
    const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    let T = null, LOD = null; API.sync.push(() => { ({ LOD, T } = API); });
    const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
    const vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash(i, j), hash(i + 1, j), a), lerp(hash(i, j + 1), hash(i + 1, j + 1), a), b); };

    /* ---- the ground's colours. Under the beeches (WorldCover: trees) last year's leaves with green patches; the open ridge a summer meadow half gone to straw, the
       drier the higher (the photograph in docs/zasluge/sipka.md); the shader below reads from the colour what lies there: brown is leaves, green or straw grass, grey bare ---- */
    const LEAVES = [0.425, 0.328, 0.225], LEAVES2 = [0.335, 0.258, 0.177], HERB = [0.262, 0.335, 0.165], GREEN = [0.355, 0.405, 0.21], STRAW = [0.6, 0.54, 0.352], BUSH = [0.3, 0.355, 0.178];
    function gcol(x, z, A, C, dd) {
      const wf = vrLCf(x, z, 1), ws = vrLCf(x, z, 2), w3 = vrLCf(x, z, 3), n1 = vn(x / 31 + 7, z / 31 - 3), n2 = vn(x / 8.5 - 11, z / 8.5 + 5);
      const hi = sstep(1180, 1290, A), bare = (1 - sstep(0.2, 0.34, (C[1] - C[2]) / Math.max(0.05, C[1]))) * (1 - 0.94 * sstep(1190, 1215, A) * (1 - sstep(0.25, 0.55, vrLCf(x, z, 4) + vrLCf(x, z, 7)))), dry = clamp(0.3 + 0.32 * hi + 0.95 * (n1 - 0.5) + 0.5 * (n2 - 0.5), 0, 1);
      const f = sstep(0.3, 0.7, wf + 0.25 * (n2 - 0.5)) * sstep(1.2, 4.2, dd + 2.6 * (n2 - 0.5)), h = sstep(0.55, 0.78, n1 * 0.6 + n2 * 0.4) * 0.8, k = 0.86 * (1 - bare * 0.85) * (1 - w3 * 0.6);
      for (let q = 0; q < 3; q++) {
        let m = lerp(lerp(GREEN[q], STRAW[q], dry), BUSH[q], clamp(ws * 0.7, 0, 1)); m = lerp(m, GREEN[q] * 0.94, sstep(0.3, 0.7, wf) * 0.6);
        C[q] = lerp(C[q], m, k); C[q] = lerp(C[q], lerp(lerp(LEAVES[q], LEAVES2[q], n2), HERB[q], h), f * (1 - bare * 0.5));
      }
    }

  function noiseTile(S, R, oct) {   // a seamless noise, 0..1: value noise of oct[k] cells to the tile, each octave as strong as given
    const a = new Float32Array(S * S), I0 = new Int32Array(S), I1 = new Int32Array(S), W = new Float64Array(S); let sum = 0;
    for (const [n, k] of oct) {
      const g = new Float32Array(n * n); for (let q = 0; q < g.length; q++) g[q] = R(); sum += k;
      for (let x = 0; x < S; x++) { const u = x / S * n, i = Math.floor(u), f = u - i; I0[x] = i; I1[x] = (i + 1) % n; W[x] = f * f * (3 - 2 * f); }   // (a row's cells and weights: the same for every row, and for the columns)
      for (let y = 0, o = 0; y < S; y++) { const j0 = I0[y] * n, j1 = I1[y] * n, sv = W[y];
        for (let x = 0; x < S; x++, o++) { const i = I0[x], i1 = I1[x], su = W[x], p = g[j0 + i], q = g[j1 + i], A = p + (g[j0 + i1] - p) * su, B = q + (g[j1 + i1] - q) * su; a[o] += k * (A + (B - A) * sv); } }
    }
    let lo = 9, hi = -9; for (let q = 0; q < a.length; q++) { const v = a[q] /= sum; if (v < lo) lo = v; if (v > hi) hi = v; }
    for (let q = 0; q < a.length; q++) a[q] = (a[q] - lo) / (hi - lo); return a;
  }
  // a grey picture of S x S px (a power of two) without a seam: what runs over one side comes in at the other. bilka: a stroke w wide along the curve (x0, y0), (x1, y1),
  // (x2, y2), round at both ends; pega: a filled ellipse, half axes a and b, turned by k. Soft edges one pixel wide
  function platno(S, base) {
    const o = new Float32Array(S * S).fill(base), M = S - 1;
    const bilka = (x0, y0, x1, y1, x2, y2, w, v) => {
      const h = w / 2 + 0.5, top = Math.min(1, w), X = Math.abs(x2 - x0) > Math.abs(y2 - y0); let p0 = (X ? x0 : y0) - 0.5, p2 = (X ? x2 : y2) - 0.5, r0 = (X ? y0 : x0) - 0.5, r2 = (X ? y2 : x2) - 0.5; const p1 = (X ? x1 : y1) - 0.5, r1 = (X ? y1 : x1) - 0.5;
      if (p2 < p0) { let c = p0; p0 = p2; p2 = c; c = r0; r0 = r2; r2 = c; }
      const A = p0 - 2 * p1 + p2, B = p1 - p0, C = r0 - 2 * r1 + r2, D = r1 - r0;
      for (let p = Math.ceil(p0 - h); p <= p2 + h; p++) {   // (one pixel at a time along the longer side, the few pixels across the stroke there)
        const e = p < p0 ? p0 - p : p > p2 ? p - p2 : 0, l = p < p0 ? 0 : p > p2 ? p2 - p0 : p - p0, t = l / (B + Math.sqrt(Math.max(0, B * B + A * l)) || 1), r = r0 + (2 * D + C * t) * t, m = (D + C * t) / (B + A * t || 1), cs = 1 / Math.sqrt(1 + m * m), g = e ? h : h / cs;
        for (let n = Math.ceil(r - g); n <= r + g; n++) { const y = n - r, c = h - (e ? Math.sqrt(e * e + y * y) : Math.abs(y) * cs); if (c > 0) { const q = X ? (n & M) * S + (p & M) : (p & M) * S + (n & M); o[q] += (v - o[q]) * (c < top ? c : top); } }
      }
    };
    const pega = (x, y, a, b, k, v) => {
      const c = Math.cos(k), s = Math.sin(k), r = Math.max(a, b) + 0.5, top = Math.min(1, 2 * a, 2 * b); x -= 0.5; y -= 0.5;
      for (let j = Math.ceil(y - r); j <= y + r; j++) for (let i = Math.ceil(x - r); i <= x + r; i++) {
        const u = ((i - x) * c + (j - y) * s) / a, w = ((j - y) * c - (i - x) * s) / b, q = Math.sqrt(u * u + w * w), g = Math.sqrt(u * u / (a * a) + w * w / (b * b)), d = 0.5 - (g > 1e-9 ? q * (q - 1) / g : -1);   // (q: 1 on the rim; the distance from it to first order)
        if (d > 0) { const z = (j & M) * S + (i & M); o[z] += (v - o[z]) * (d < top ? d : top); }
      }
    };
    return { o, bilka, pega };
  }
  function tex3(S, r, g, b) {   // three grey pictures in one texture -> { t, mean: [r, g, b] }
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), D = im.data, m = [r, g, b].map((a) => { let s = 0; for (let q = 0; q < a.length; q++) s += a[q]; return s; });
    for (let q = 0, p = 0; q < S * S; q++, p += 4) { D[p] = 255 * r[q]; D[p + 1] = 255 * g[q]; D[p + 2] = 255 * b[q]; D[p + 3] = 255; }
    x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; return { t, S, r, g, b, mean: m.map(v => v / (S * S)) };
  }
  // r: the meadow from above (2.4 m to the tile: blades 6 to 18 cm long lying every way, dark between them, a few broad leaves), g: gravel and grit, b: noise
  function grassPic(S) {
    const R = API.rng(7411), k = S / 512;
    const gr = platno(S, 0.2), st = platno(S, 0.44), n = 15000;
    for (let q = 0; q < n; q++) {
      const t = q / n, x = R() * S, y = R() * S, a = R() * 6.283, l = (13 + 25 * R()) * k, b = (R() - 0.5) * 0.9, v = 0.16 + 0.5 * t + (R() - 0.5) * 0.3;
      gr.bilka(x, y, x + Math.cos(a) * l * 0.55, y + Math.sin(a) * l * 0.55, x + Math.cos(a + b) * l, y + Math.sin(a + b) * l, (1.1 + 1.5 * R()) * k, v);
      if (q % 23 === 0) { const w = (2.4 + 3.2 * R()) * k; gr.pega(x, y, w * 1.6, w, a, v * 0.9); }
    }
    for (let q = 0; q < 7000; q++) {
      const w = (0.8 + 5.4 * Math.pow(R(), 4)) * k, e = 0.6 + 0.4 * R(), a = R() * 3.14, v = 0.3 + 0.5 * R(), x = R() * S, y = R() * S;
      st.pega(x + w * 0.25, y + w * 0.3, w * 1.12, w * e * 1.12, a, 0.2); st.pega(x, y, w, w * e, a, v);
    }
    return tex3(S, gr.o, st.o, noiseTile(S, R, [[5, 1], [11, 0.8], [23, 0.55], [47, 0.35], [97, 0.2]]));
  }

    // a second picture, 2 m to the tile: r the leaves of the beech, 6 to 9 cm long, lying one over another on dark soil, g each leaf's own shade, b fine noise
    function leafPic(S) {
      const R = rng(6631), k = S / 512, a = platno(S, 0.12), b = platno(S, 0.5), n = 5200;
      for (let q = 0; q < n; q++) {
        const x = R() * S, y = R() * S, l = (8 + 5 * R()) * k, w = l * (0.42 + 0.2 * R()), t = R() * 3.1416, v = 0.24 + 0.46 * q / n + 0.3 * (R() - 0.3), h = R();
        a.pega(x + 1.6 * k, y + 2 * k, l * 1.05, w * 1.1, t, 0.1); a.pega(x, y, l, w, t, v); b.pega(x, y, l, w, t, h);
        const c = Math.cos(t) * l * 0.9, s = Math.sin(t) * l * 0.9; a.bilka(x - c, y - s, x, y, x + c, y + s, 1.1 * k, v * 0.66);
      }
      return tex3(S, a.o, b.o, noiseTile(S, R, [[7, 1], [17, 0.8], [43, 0.6], [101, 0.5]]));
    }
    /* the same ground for the lowest tier (27. 12. 2026): what the ground is (grass, leaves, bare earth) and its patches are worked out at the vertices, each pixel reads one picture
       (r grass, g grit and litter, b slow patches; a steep bank takes it from the side) in place of up to ten: the ground fills most of a phone's screen. Nothing of the shared shader is kept, its own
       four readings went under this colour anyway */
    function groundLow(mat, G, verge) {
      const f3 = (v) => v.toFixed(3), m = G.s.mean, V = 'varying vec4 vSkP;\nvarying vec3 vSkN;\nvarying vec3 vSkC;\nvarying vec4 vSkW;\n' + (verge ? 'varying float vSkO;\n' : '');
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.skS = { value: G.s.t }; sh.uniforms.skTop = TOP; sh.vertexShader = 'uniform float skTop;\n' + sh.vertexShader;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (verge ? 'attribute float gdO;\n' : '') + V).replace('#include <project_vertex>', ['#include <project_vertex>', 'vSkP = vec4( position, 0.2 ); vSkN = normal;' + (verge ? ' vSkO = gdO;' : ''), '#ifdef USE_COLOR', '{',
          '  float n1 = 0.5 + 0.25 * ( sin( position.x * 0.31 + 1.7 * sin( position.z * 0.23 ) ) + sin( position.z * 0.37 + 1.9 * sin( position.x * 0.19 + 1.0 ) ) ), n2 = 0.5 + 0.25 * ( sin( position.x * 0.061 + 2.0 * sin( position.z * 0.043 ) ) + sin( position.z * 0.071 + 1.3 ) );',
          '  float gN = n1 * 0.55 + n2 * 0.45, gg = max( color.g, 0.05 ), ge = ( color.g - color.b ) / gg, sn = smoothstep( -0.02, 0.03, color.b - color.r ) * smoothstep( 0.45, 0.6, color.b );',
          '  float gl = smoothstep( 1.14, 1.27, color.r / gg + 0.22 * ( n1 - 0.5 ) ) * smoothstep( 0.2, 0.3, ge ), gk = smoothstep( 0.18, 0.34, ge + 0.12 * ( n1 - 0.5 ) );',
          '  gk *= 1.0 - mix( 0.3, 0.1, smoothstep( 120.0, 145.0, position.y ) ) * smoothstep( 0.86, 0.66, normal.y ) * smoothstep( 0.46, 0.62, gN );',
          '  float gK = max( gk, gl ), gr = 0.84 + 0.32 * n2;',
          '  vec3 gG = color;' + (verge ? ' gG = mix( gG, vec3( 0.6, 0.53, 0.33 ), 0.24 * smoothstep( 2.6, 0.5, gdO ) );' : ''),
          '  vec3 gB = color * vec3( 1.01, 0.97, 0.9 ) * ( 0.8 + 0.4 * n1 ), gE = mix( color, vec3( 0.47, 0.41, 0.33 ), smoothstep( 0.1, 0.3, ge ) ) * ( 0.84 + 0.32 * n1 );',
          '  float sz = ( 1.0 - skTop ) * ( 1.0 - sn ) * ( 0.62 + 0.3 * n1 ); vSkP.w = 0.4 * n2; vSkC = mix( mix( gE, mix( gG, gB, gl ), gK ) * gr, color, sn ); vSkW = vec4( vec3( gK * ( 1.0 - gl ) * 1.0 / ' + f3(m[0]) + ', ( 1.0 - gK * ( 1.0 - gl ) ) * 0.77 / ' + f3(m[1]) + ', 0.0 ) * ( 1.0 - sn ), mix( 0.22 - 0.2 * gK * ( 1.0 - gl ), 1.0, sn ) );',
          '  vSkC = mix( vSkC, vec3( 0.8, 0.84, 0.89 ), sz ); vSkW = mix( vSkW, vec4( 0.0, 0.0, 0.0, 1.0 ), sz );',   // (the winter: on steep ground in the wood the season leaves no snow at all; a thin one lies there too)
          '}', '#endif'].join('\n'));
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skS;\n' + V).replace('#include <map_fragment>', '').replace('#include <color_fragment>', ['#ifdef USE_COLOR',
          '  vec3 gn = abs( vSkN ); vec2 gp = gn.y > 0.62 * ( gn.x + gn.y + gn.z ) || gn.y > gn.x + gn.z ? vSkP.xz : gn.x > gn.z ? vSkP.zy : vSkP.xy; vec3 gt = texture2D( skS, gp * 0.137 ).rgb;',
          '  vec3 gC = vSkC * ( vSkW.w + dot( gt, vSkW.xyz ) ); gC = mix( gC * mix( vec3( 0.85, 0.94, 0.8 ), vec3( 1.12, 1.03, 0.96 ), smoothstep( 0.36, 0.64, gt.b * 0.75 + vSkP.w * 0.625 ) ), vSkC, smoothstep( 0.25, 0.7, vSkW.w ) );',
          verge ? '  gC = mix( gC, vec3( 0.5, 0.48, 0.44 ) * ( 0.3 + 0.7 * gt.g / ' + f3(m[1]) + ' ), smoothstep( 0.62, 0.05, vSkO + 0.75 * ( gt.b - 0.5 ) ) * smoothstep( 0.7, 0.25, vSkW.w ) );' : '',
          '  diffuseColor.rgb = diffuse * gC * ' + f3(G.mean) + ';', '#endif'].join('\n'));
      };
      const key = 'sipkaTlaN|' + (verge ? 1 : 0); mat.customProgramCacheKey = () => key; mat.needsUpdate = true;
    }
    /* the shade (27. 12. 2026): the sun's shadow left only the sky's blue light, and the road and the forest floor under the beeches came out nearly black-blue. In a sunlit wood the
       lit grass and leaves around throw warm light back into the shade: more of the ambient light, warmer, in step with the sun (none at night, little under the rain's cloud); what the
       sun lights gives a little back, so that it does not get brighter */
    // in winter not at all (skTop 0): the shade on the snow stays the sky's blue
    const TOP = { value: 1 }, top = (sh) => { sh.uniforms.skTop = TOP; sh.fragmentShader = 'uniform float skTop;\n' + sh.fragmentShader; };
    /* leaves and blades take five readings of the sun's shadow map, not seventeen (three.js r128's plain way, softened in js/render.js): on their small, broken
       faces the finer edge is not seen, and they lie many deep (28. 12. 2026) */
    // (with the cheaper shadows, shadowLite, every material takes those five already: here one, on the same grounds)
    const SENCA5 = (sh, ena1, tri3) => {
      const c = THREE.ShaderChunk.shadowmap_pars_fragment, a = c.indexOf('vec2 lt = shadowRadius * 0.75 / shadowMapSize;'), b = a < 0 ? -1 : c.indexOf('/ 6.0;', a), inc = '#include <shadowmap_pars_fragment>';
      const ena = b < 0 ? inc : c.slice(0, a) + 'shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );' + c.slice(b + 6);
      const tri = b < 0 ? inc : c.slice(0, a) + 'vec2 lt = shadowRadius * 0.75 / shadowMapSize; shadow = ( texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, lt.y ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( -lt.x, -0.6 * lt.y ), shadowCoord.z ) + texture2DCompare( shadowMap, shadowCoord.xy + vec2( lt.x, -0.6 * lt.y ), shadowCoord.z ) ) / 3.0;' + c.slice(b + 6);
      sh.fragmentShader = sh.fragmentShader.replace(inc, () => '#ifdef SHADOWMAP_TYPE_BASIC\n' + (ena1 ? ena : tri) + '\n#else\n#undef SHADOWMAP_TYPE_PCF\n' + (tri3 ? tri : inc) + '\n#endif');
    };
    // (the winter's dust: the grit and the dust swept from the road, warm and pale in summer, came through as pink patches on the snow; now it is grey slush. After every other hand has coloured the ground)
    const SIVO = (sh, k) => { sh.fragmentShader = sh.fragmentShader.replace('#include <alphatest_fragment>', '{ float sl = dot( diffuseColor.rgb, vec3( 0.3, 0.59, 0.11 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, sl * vec3( 0.98, 1.0, 1.035 ), ( 1.0 - skTop ) * ' + k.toFixed(2) + ' ); }\n#include <alphatest_fragment>'); };
    const NEBO = (r, g, b) => '#if NUM_DIR_LIGHTS > 0\n{ float nbS = skTop * clamp( directionalLights[ 0 ].color.g, 0.0, 1.0 ); reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), vec3( ' + [r, g, b].map(v => v.toFixed(3)).join(', ') + ' ), nbS ); reflectedLight.directDiffuse *= 1.0 - 0.1 * nbS; }\n#endif\n';
    function nebo(m, r, g, b) {   // onto a shared material of this track
      if (!m || LOD.tier === 0 || m.userData.nebo) return; m.userData.nebo = true; const prev = m.onBeforeCompile, key = m.customProgramCacheKey() + '|sipkaNebo' + r;
      m.onBeforeCompile = (sh, q) => { prev.call(m, sh, q); top(sh); SIVO(sh, 1); sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', NEBO(r, g, b) + '#include <aomap_fragment>'); }; m.customProgramCacheKey = () => key; m.needsUpdate = true;
    }
    function groundShader(mat, G, verge) {   // onto a ground material (its map already in): the picture's grey gives way to grass, leaves, gravel or earth, per pixel
      const prev = mat.onBeforeCompile, f3 = (v) => v.toFixed(3), [mG, mS] = G.a.mean, mL = G.l.mean[0], mid = LOD.tier === 1;
      mat.onBeforeCompile = (sh, r) => {
        prev.call(mat, sh, r); sh.uniforms.skA = { value: G.a.t }; sh.uniforms.skL = { value: G.l.t };
        const V = 'varying vec3 vSkP;\nvarying vec3 vSkN;\nvarying float vSkO;\n';
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (verge ? 'attribute float gdO;\n' : '') + V)
          .replace('#include <project_vertex>', '#include <project_vertex>\nvSkP = position; vSkN = normal; vSkO = ' + (verge ? 'gdO' : '9.0') + ';');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skA;\nuniform sampler2D skL;\n' + V).replace('#include <color_fragment>', ['#include <color_fragment>', verge ? 'float gdE = 0.0;' : '',
          '#ifdef USE_COLOR', '{',
          '#ifdef SHADOWMAP_TYPE_BASIC', '  float gz = smoothstep( ' + (mid ? '0.024, 0.034' : '0.016, 0.022') + ', gl_FragCoord.w );', '#else', '  float gz = smoothstep( ' + (mid ? '0.016, 0.022' : '0.0095, 0.0125') + ', gl_FragCoord.w );', '#endif', '  vec3 gM = vec3( ' + f3(mG) + ', ' + f3(mS) + ', 0.5 );',   // (blade by blade to 80 m, by 105 m only their mean: from there they are finer than a pixel; the middle tier to 45 and 63 m)
          '  vec2 gp = vSkP.xz; vec3 gn = normalize( vSkN ), gU = vColor;',
          '  vec3 g1 = gM, g2 = texture2D( skA, vec2( gp.y, -gp.x ) * 0.067 + 0.37 ).rgb, l1 = vec3( 0.0 );',
          '  float gx = smoothstep( 0.35, 0.65, abs( gn.x ) / ( abs( gn.x ) + abs( gn.z ) + 1e-4 ) ), gv = smoothstep( 0.8, 0.6, gn.y );',
          '  if ( gz > 0.0 ) g1 = texture2D( skA, gp * 0.41 ).rgb;',
          '#ifdef SHADOWMAP_TYPE_BASIC',   // (the cheaper shadows: a picture from the one side it faces, not two mixed; the side chosen before the condition, or the points along its edge take their mip from a neighbour that never chose)
          '  vec2 ga = gx > 0.5 ? vSkP.zy + 0.31 : vSkP.xy;', '  if ( gv > 0.01 ) { if ( gz > 0.0 ) g1 = mix( g1, texture2D( skA, ga * 0.41 ).rgb, gv ); g2 = mix( g2, texture2D( skA, ga.yx * 0.067 ).rgb, gv ); }', '#else',
          '  if ( gv > 0.01 ) {',   // (a steep bank takes its pictures from the side, from above they were drawn out into a curtain)
          '    vec2 ga = vSkP.xy, gb = vSkP.zy + 0.31;',
          '    if ( gz > 0.0 ) g1 = mix( g1, mix( texture2D( skA, ga * 0.41 ).rgb, texture2D( skA, gb * 0.41 ).rgb, gx ), gv ); g2 = mix( g2, mix( texture2D( skA, ga.yx * 0.067 ).rgb, texture2D( skA, gb.yx * 0.067 ).rgb, gx ), gv );',
          '  }', '#endif',
          '  g1 = mix( gM, g1, gz );',
          '  float gw = texture2D( skA, gp * 0.0113 + 0.11 ).b, gN = g2.b * 0.55 + gw * 0.45, gg = max( gU.g, 0.05 ), ge = ( gU.g - gU.b ) / gg;',
          '  float sn = smoothstep( -0.02, 0.03, gU.b - gU.r ) * smoothstep( 0.45, 0.6, gU.b );',   // (the winter's snow, as the season painter colours the ground)
          '  float gl = smoothstep( 1.14, 1.27, gU.r / gg + 0.22 * ( g2.b - 0.5 ) ) * smoothstep( 0.2, 0.3, ge );',   // (leaves: their picture is read only where they lie)
          '  if ( gl > 0.0 ) { l1 = texture2D( skL, gp * 0.5 ).rgb; if ( gv > 0.01 ) l1 = mix( l1, mix( texture2D( skL, vSkP.xy * 0.5 ).rgb, texture2D( skL, ( vSkP.zy + 0.31 ) * 0.5 ).rgb, gx ), gv ); }',
          '  float gk = smoothstep( 0.24, 0.42, ge + 0.2 * ( g2.b - 0.5 ) + 0.08 * ( g1.b - 0.5 ) );',   // (grass, or bare ground)
          '  gk *= 1.0 - mix( 0.5, 0.15, smoothstep( 120.0, 145.0, vSkP.y ) ) * smoothstep( 0.86, 0.66, gn.y ) * smoothstep( 0.46, 0.62, gN + 0.25 * ( g1.b - 0.5 ) );',   // (a steep bank: earth and grit through the turf)
          '  float gs = smoothstep( 0.62, 0.05, vSkO + 0.75 * ( g2.b - 0.5 ) + 0.5 * ( g1.b - 0.5 ) );',   // (grit swept off the asphalt: a ragged hand's breadth to half a metre, then grass)
          '  float gt = smoothstep( 2.6, 0.5, vSkO + 1.6 * ( g2.b - 0.5 ) );',   // (the strip by the road stands in the dust, dry and short)
          '  vec3 gG = gU * mix( vec3( 0.84, 0.95, 0.84 ), vec3( 1.16, 1.03, 1.0 ), smoothstep( 0.3, 0.72, gN ) ); gG = mix( gG, vec3( 0.6, 0.53, 0.33 ) * ( 0.8 + 0.4 * g2.b ), gt * 0.55 );',
          '  gG *= mix( vec3( 0.9, 0.98, 0.84 ), vec3( 1.1, 1.02, 1.04 ), g1.r ) * ( 0.2 + 0.8 * g1.r / ' + f3(mG) + ' ) * ( 0.55 + 0.45 * g2.r / ' + f3(mG) + ' ) * ( 0.84 + 0.32 * gw );',
          '  vec3 gB = gU * mix( vec3( 0.8, 0.77, 0.74 ), vec3( 1.22, 1.17, 1.05 ), l1.g ) * ( 0.22 + 0.78 * l1.r / ' + f3(mL) + ' ) * ( 0.66 + 0.68 * g2.b ) * ( 0.8 + 0.4 * gw );',
          '  vec3 gE = mix( mix( gU, vec3( 0.47, 0.41, 0.33 ), smoothstep( 0.1, 0.3, ge ) ), vec3( 0.5, 0.48, 0.44 ), gs );',   // (bare: earth on the banks, grey grit by the asphalt)
          '  gE *= ( 0.25 + 0.75 * g1.g / ' + f3(mS) + ' ) * ( 0.78 + 0.44 * g2.b ) * mix( 1.0, clamp( 0.42 + 0.58 * g2.g / ' + f3(mS) + ', 0.55, 1.45 ), 0.85 - 0.6 * gs );',
          '  float gK = max( gk, gl ) * ( 1.0 - gs ); vec3 gC = mix( gE, mix( gG, gB, gl ), gK );',
          '  gC = mix( gC, gU * ( 0.9 + 0.12 * gw + 0.08 * g2.b ), sn );',
          '  gC = mix( gC, mix( vec3( 0.8, 0.84, 0.89 ), vec3( 0.55, 0.57, 0.6 ), gs ), ( 1.0 - skTop ) * ( 1.0 - sn ) * ( 0.6 + 0.35 * g2.b ) );',   // (the winter's thin snow where the season leaves none: steep ground in the wood; grey slush by the asphalt)
          '  diffuseColor.rgb = diffuse * gC * ' + f3(G.mean) + ';',
          mid ? '' : ['  #if NUM_DIR_LIGHTS > 0 && ! defined( SHADOWMAP_TYPE_BASIC )',
            '  if ( gl_FragCoord.w > 0.035 ) {',   // (the relief of blades and grit: to 28 m, farther off it is finer than a pixel; not on the middle tier)
            '    vec3 gL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; float gq = length( gL.xz ); vec2 gd = gL.xz / max( gq, 1e-3 );',
            '    vec3 g3 = texture2D( skA, ( gp + gd * 0.022 ) * 0.41 ).rgb; float l3 = gl > 0.0 ? texture2D( skL, ( gp + gd * 0.014 ) * 0.5 ).r : l1.r;',
            '    ' + (verge ? 'gdE' : 'pkE') + ' = mix( g1.g - g3.g, mix( g1.r - g3.r, l1.r - l3, gl ), gK ) * 1.1 * min( gq / max( gL.y, 0.2 ), 2.0 ) * ( 1.0 - gv ) * ( 1.0 - 0.9 * sn ) * smoothstep( 0.035, 0.047, gl_FragCoord.w );', '  }',
            '  #endif'].join('\n'),
          '}', '#endif'].join('\n'));
        top(sh); SIVO(sh, 1); SENCA5(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', NEBO(1.5, 1.32, 1.08) + '#include <aomap_fragment>');
        if (verge) sh.fragmentShader = sh.fragmentShader.replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + gdE, 0.4, 1.7 );');
      };
      const key = 'sipkaTla|' + (verge ? 1 : 0) + (mid ? 'm' : ''); mat.customProgramCacheKey = () => key; mat.needsUpdate = true;
    }
    function ground(o) {
      const low = LOD.tier === 0, S = low ? 256 : 512, grit = API.vrGritTex(), G = { a: grassPic(S), l: leafPic(S) }, gi = grit.image, d = gi.getContext('2d').getImageData(0, 0, gi.width, gi.height).data; let m = 0, n = 0;
      for (let q = 0; q < d.length; q += 4) m += d[q]; G.mean = m / (d.length / 4) / 255;
      if (!low) G.a.t.minFilter = THREE.LinearMipmapNearestFilter;
      if (low) {   // (one picture of it all: three by three tiles of grass and grit under one tile of the slow noise, 7.3 m)
        const W = 512, P = [0, 1, 2].map(() => new Float32Array(W * W)), [M, N] = G.a.mean, at = (v, n) => Math.floor(v * n * S / W) % S;
        for (let y = 0, q = 0; y < W; y++) for (let x = 0; x < W; x++, q++) { const k = at(y, 3) * S + at(x, 3), l = at(y, 1) * S + at(x, 1); P[0][q] = clamp(M + (G.a.r[k] - M) * 0.8 + (G.a.r[l] - M) * 0.95, 0, 1); P[1][q] = clamp(N + (G.a.g[k] - N) * 0.9 + (G.a.g[l] - N) * 0.8, 0, 1); P[2][q] = G.a.b[l]; }
        G.s = tex3(W, ...P);
      }
      const sh = low ? groundLow : groundShader; if (o.out.ownTex) o.out.ownTex.push(...low ? [G.s.t] : [G.a.t, G.l.t]); sh(o.tMat, G, false);
      // (the ground, the dearest of all to paint, after what stands on it: what is hidden is not painted)
      const seen = new Set(); o.root.traverse((q) => { const M = q.isMesh && q.material; if (M && (M === o.tMat || M.map === grit && !M.transparent)) q.renderOrder = 1; if (!M || M === o.tMat || M.map !== grit || M.transparent) return; if (!seen.has(M)) { seen.add(M); sh(M, G, true); } vergeOff(q.geometry); n++; });
      brezine(o); G.n = n; return G;
    }
    // a steep bank running slantwise across the ground's 5 m grid is cut by it into steps, and lit step by step it stood in dark and pale teeth (km 4.25, plainest on snow). Its vertices
    // take the slope of a wider piece of ground, 13 m either way, by their place alone, so that no seam shows between the pieces; only the light on it, not a height is changed
    function brezine(o) {
      const cg = tla(), R = [[5, 0.5], [9, 1], [13, 0.6]], seen = new Set();
      o.root.traverse((q) => { const g = q.isMesh && !q.isInstancedMesh && q.material === o.tMat && q.geometry; if (!g || seen.has(g) || !g.attributes.normal) return; seen.add(g);
        const P = g.attributes.position.array, N = g.attributes.normal.array; let ch = false;
        for (let k = 0; k < P.length; k += 3) { if (N[k + 1] > 0.965) continue; const x = P[k], z = P[k + 2]; let u = 0, w = 0, t = 0;
          for (const [d, m] of R) { const e = d * 0.7071, a = cg(x - d, z) - cg(x + d, z), b = cg(x, z - d) - cg(x, z + d), c = cg(x - e, z - e) - cg(x + e, z + e), f = cg(x - e, z + e) - cg(x + e, z - e); u += m * (a + (c + f) * 0.7071) / (4 * d); w += m * (b + (c - f) * 0.7071) / (4 * d); t += m; }
          u /= t; w /= t; if (!(Math.abs(u) + Math.abs(w) < 20)) continue; const s1 = sstep(0.965, 0.9, N[k + 1]), l = Math.sqrt(u * u + 1 + w * w), a = lerp(N[k], u / l, s1), b = lerp(N[k + 1], 1 / l, s1), c = lerp(N[k + 2], w / l, s1), h = Math.sqrt(a * a + b * b + c * c) || 1;
          N[k] = a / h; N[k + 1] = b / h; N[k + 2] = c / h; ch = true; }
        if (ch) g.attributes.normal.needsUpdate = true; });
    }

  // the road samples within r metres of a place, of those the shared vrNear() looks at (every second one and the last): walked in leaps, as long as the road needs at least to come near
  function blizu(X, Z, r) {
    const L = [], N = T.N, e = N - 2 + N % 2;
    for (let j = 0; j < N;) { const d = Math.sqrt((T.px[j] - X) ** 2 + (T.pz[j] - Z) ** 2) - r; if (d < 0) L.push(j); j = j < e ? Math.min(e, j + Math.max(2, 2 * Math.floor(d / T.ds / 2.1))) : j + 1; }
    return L;
  }
  // the same height as caGround(), straight from its grid of heights where they are known already
  function tla() {
    const G = API.VR.G, h = G.h, C = API.VRC, n = G.nx, mx = G.nx - 2, mz = G.nz - 2, cg = API.caGround;
    return (x, z) => { const a = (x - G.x0) / C, b = (z - G.z0) / C, i = Math.floor(a), j = Math.floor(b); if (i < 0 || j < 0 || i > mx || j > mz) return cg(x, z);
      const u = a - i, v = b - j, k = j * n + i, p = h[k + 1], q = h[k + n]; let r; if (u + v <= 1) { const c = h[k]; r = c + u * (p - c) + v * (q - c); } else { const c = h[k + n + 1]; r = c + (1 - u) * (q - c) + (1 - v) * (p - c); } return r === r ? r : cg(x, z); };
  }
  // how far past the asphalt's edge each vertex of the verge lies (attribute gdO); the vertices stand on the road's cross-sections, in order along it
  function vergeOff(geo) {
    const p = geo.attributes.position, nr = geo.attributes.normal, P = p.array, N = nr && nr.array, a = new Float32Array(p.count), { px, pz, tx, tz, nx, nz } = T, cg = tla(); let i = 0;
    for (let q = 0, o = 0; q < p.count; q++, o += 3) {
      const x = P[o], z = P[o + 2];
      if (!q) { let b = Infinity; for (let k = 0; k < T.N; k++) { const d = (x - px[k]) ** 2 + (z - pz[k]) ** 2; if (d < b) { b = d; i = k; } } }
      let bi = i, bd = Infinity; for (let k = Math.max(0, i - 6), e = Math.min(T.N - 1, i + 6); k <= e; k++) { const dx = x - px[k], dz = z - pz[k], al = Math.abs(dx * tx[k] + dz * tz[k]) + 0.001 * Math.abs(dx * nx[k] + dz * nz[k]); if (al < bd) { bd = al; bi = k; } }
      i = bi; a[q] = Math.max(0, Math.abs((x - px[i]) * nx[i] + (z - pz[i]) * nz[i]) - T.wAt(i));
      const t = sstep(0.5, 1.5, a[q]); if (!N || !t) continue;   // (where the strip dives under the terrain it is lit as the terrain is: its last narrow facet drew a pale or a dark line along the whole road)
      let u = cg(x - 1.5, z) - cg(x + 1.5, z), v = 3, w = cg(x, z - 1.5) - cg(x, z + 1.5); const l = Math.sqrt(u * u + 9 + w * w); u = lerp(N[o], u / l, t); v = lerp(N[o + 1], v / l, t); w = lerp(N[o + 2], w / l, t);
      const m = Math.sqrt(u * u + v * v + w * w) || 1; N[o] = u / m; N[o + 1] = v / m; N[o + 2] = w / m;
    }
    geo.setAttribute('gdO', new THREE.BufferAttribute(a, 1));
  }

    /* ---- the trees: soft round clumps as everywhere in the game (docs/drevesa-a.md), here more and smaller ones, each lit as a part of its crown, so that a beech is a
       domed crown of foliage and not six balls. By the road (within 11 m of its middle line) a finer one, with a trunk forking into its limbs ---- */
    const nrm = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const ICO = (() => {   // the unit icosahedron (12 vertices, 20 faces) and the same divided once (42, 80)
      const t = (1 + Math.sqrt(5)) / 2, V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(v => nrm(...v));
      const F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
      const V2 = V.slice(), F2 = [], M = new Map(), mid = (a, b) => { const k = a < b ? a * 64 + b : b * 64 + a; if (!M.has(k)) { M.set(k, V2.length); V2.push(nrm(V[a][0] + V[b][0], V[a][1] + V[b][1], V[a][2] + V[b][2])); } return M.get(k); };
      for (const [a, c, d] of F) { const p = mid(a, c), q = mid(c, d), r = mid(d, a); F2.push([a, p, r], [p, c, q], [r, q, d], [p, q, r]); }
      return [{ V, F }, { V: V2, F: F2 }, { V: [[0, 1, 0], [0, -1, 0], [1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]], F: [0, 1, 2, 3].flatMap(k => [[2 + k, 2 + (k + 1) % 4, 0], [2 + (k + 1) % 4, 2 + k, 1]]) }];   // (and an octahedron, 8 faces: far off, and for the shadows)
    })();
    /* the same plant in fewer faces, for the distance and for the shadow map (above the lowest tier, which has its own shadow copies): its faces stand in the same index
       behind the plant's own, so a group draws the one or the other with the same buffers and in one call (crowns(), lod): [the plant's own faces, those far off, those farthest] */
    const LODI = new WeakMap();
    function redkeje(b, f1, f2) { if (LOD.tier === 0) return; const a = b.I.length; f1(); const c = b.I.length; f2(); b.lod = [[0, a], [a, c - a], [c, b.I.length - c]]; }
    // the vertices that are leaves or needles, for crownShader below: attribute aLf = [the way from the clump's middle; how fine its leaves are + 8 x (its height to its width in 16ths + 32 x its number)]; needles [0, how near the
    // twig's tip, 0, below 0]; wood all 0
    const lf = (b, i, v, w) => { (b.lf || (b.lf = []))[i] = [v[0], v[1], v[2], w]; return i; };
    const done = (b) => { const g = b.geometry(), n = g.attributes.position.count, a = new Float32Array(n * 4), L = b.lf || []; for (let i = 0; i < n; i++) if (L[i]) a.set(L[i], i * 4); g.setAttribute('aLf', new THREE.BufferAttribute(a, 4)); if (b.lod) LODI.set(g.index, b.lod); return g; };
    // the clumps [x, y, z, r, sy] of a crown round (0, cy, 0): dark inside and underneath, warm and light on the outside and on top; g: the grain of the leaves, from vertex to vertex
    function crown(b, L, col, R, fine, cy, jit, g, cut, lv) {
      for (const [x, y, z, r0, sy, fi] of L) {   // (fi: a clump of its own fineness)
        const no = 8 * (Math.round(16 * sy) + 32 * (b.no = (b.no || 0) + 1));
        const r = r0 * 1.09, { V, F } = ICO[fi == null ? fine : fi], id = [], tone = 0.9 + 0.2 * R(), warm = 0.94 + 0.12 * R();
        for (const v of V) {
          const k = 1 + (R() - 0.5) * jit, px = x + v[0] * r * k, py = y + v[1] * r * sy * k, pz = z + v[2] * r * k, o = nrm(px, (py - cy) * 0.9 + 0.1, pz);
          const n = nrm(v[0] * 0.6 + o[0] * 0.5, v[1] / sy * 0.6 + o[1] * 0.5 + 0.22, v[2] * 0.6 + o[2] * 0.5), up = v[1] * 0.5 + 0.5, ou = clamp((v[0] * o[0] + v[1] * o[1] + v[2] * o[2]) * 0.5 + 0.5, 0, 1);
          const s = (0.6 + 0.56 * (0.5 * up * up + 0.5 * ou * ou)) * tone * (1 + (R() - 0.5) * g), t = up * ou;
          id.push(lf(b, b.v(px, py, pz, n[0], n[1], n[2], [col[0] * s * (0.94 + 0.2 * t) * warm, col[1] * s, col[2] * s * (1.04 - 0.22 * t)]), [v[0] * r, v[1] * r * sy, v[2] * r], (lv || 1) + no));
        }
        for (const f of F) if (cut == null || (V[f[0]][1] + V[f[1]][1] + V[f[2]][1]) / 3 >= cut) b.t(id[f[0]], id[f[1]], id[f[2]], [x, y, z]);
      }
    }
    // a limb or a trunk through the points [x, y, z, r], n-sided, the colours c along it
    function limb(b, Q, n, c) {
      const rg = Q.map(([x, y, z, r], q) => { const id = []; for (let k = 0; k < n; k++) { const a = k / n * TAU + 0.3, ca = Math.cos(a), sa = Math.sin(a), v = 1 - 0.1 * (k % 2); id.push(b.v(x + ca * r, y, z + sa * r, ca, 0.05, sa, [c[q][0] * v, c[q][1] * v, c[q][2] * v])); } return id; });
      for (let q = 0; q + 1 < Q.length; q++) { const A = Q[q], B = Q[q + 1], inn = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2]; for (let k = 0; k < n; k++) { const j = (k + 1) % n; b.t(rg[q][k], rg[q][j], rg[q + 1][j], inn); b.t(rg[q][k], rg[q + 1][j], rg[q + 1][k], inn); } }
    }
    const BARK = [0.57, 0.56, 0.51], MOSS = [0.36, 0.385, 0.27], BARK2 = [0.5, 0.49, 0.44];   // (the beech's smooth grey bark, green at its foot)
    const ring = (n, r, y, s, sy, R, a0) => { const L = []; for (let k = 0; k < n; k++) { const a = a0 + (k + (R() - 0.5) * 0.5) / n * TAU, q = r * (0.88 + 0.24 * R()); L.push([Math.cos(a) * q, y + (R() - 0.5) * 0.07, Math.sin(a) * q, s * (0.9 + 0.2 * R()), sy]); } return L; };
    // (the shapes are one unit high and wide; LOOK.tree draws the forest's beech about 1.7 times as high as wide, so a clump of sy 0.5 comes out nearly round)
    function beech(fine) {   // the high forest's beech: bare grey trunk to a third of its height or more, a tall dome of many clumps over it
      const b = new API.AB(), R = rng(6621), col = [0.25, 0.352, 0.15], n = fine ? 7 : 5;
      limb(b, fine ? [[0, -0.03, 0, 0.044], [0, 0.03, 0, 0.029], [0.004, 0.22, 0.003, 0.024], [0.002, 0.52, 0, 0.018]] : [[0, -0.02, 0, 0.032], [0, 0.5, 0, 0.019]], n, fine ? [MOSS, BARK2, BARK, BARK] : [BARK2, BARK]);
      if (fine) for (let q = 0; q < 6; q++) { const a = q * 2.4 + 0.5, y0 = 0.29 + q * 0.04, l = 0.2 + 0.05 * R(); limb(b, [[0, y0, 0, 0.013], [Math.cos(a) * l, y0 + 0.13, Math.sin(a) * l, 0.005]], 4, [BARK, BARK2]); }
      const L = fine ? [[0, 0.62, 0, 0.27, 0.85, 0], ...ring(5, 0.27, 0.47, 0.17, 0.5, R, 0.4), ...ring(4, 0.27, 0.63, 0.175, 0.52, R, 1.0), ...ring(3, 0.17, 0.79, 0.165, 0.52, R, 0.2).map(a => [...a, 0]), [0.02, 0.91, -0.01, 0.13, 0.6, 0]]
        : [[0, 0.62, 0, 0.29, 0.9], ...ring(4, 0.26, 0.48, 0.205, 0.5, R, 0.4), ...ring(3, 0.2, 0.71, 0.205, 0.54, R, 1.0), [0.02, 0.9, -0.01, 0.15, 0.62]];
      crown(b, L, col, R, fine ? 1 : 0, 0.58, fine ? 0.26 : 0.3, fine ? 0.26 : 0.14, fine ? -0.5 : -0.4);
      const R2 = rng(6631), deblo = () => limb(b, [[0, -0.02, 0, 0.034], [0, 0.5, 0, 0.02]], 3, [BARK2, BARK]);
      redkeje(b, () => { deblo(); crown(b, [[0, 0.61, 0, 0.32, 0.9], ...ring(4, 0.25, 0.48, 0.25, 0.54, R2, 0.4), ...ring(2, 0.17, 0.72, 0.25, 0.56, R2, 1.0), [0.02, 0.89, -0.01, 0.17, 0.66]], col, R2, 2, 0.58, 0.2, 0.14); },
        () => { deblo(); crown(b, [[0, 0.65, 0, 0.36, 0.95], ...ring(3, 0.2, 0.52, 0.32, 0.6, R2, 0.4)], col, R2, 2, 0.58, 0.2, 0.14); });
      return done(b);   // (the undersides, which no one sees from behind the car, left out)
    }
    function lone() {   // a deciduous tree on its own in the meadow: a short trunk, a broad low dome
      const b = new API.AB(), R = rng(6623), col = [0.262, 0.358, 0.155]; limb(b, [[0, -0.03, 0, 0.05], [0, 0.05, 0, 0.034], [0.01, 0.4, 0, 0.024]], 6, [MOSS, BARK2, BARK]);
      crown(b, [[0, 0.58, 0, 0.32, 0.9], ...ring(5, 0.3, 0.41, 0.19, 0.7, R, 0.1), ...ring(4, 0.25, 0.63, 0.19, 0.72, R, 0.7), [0.05, 0.84, 0.02, 0.18, 0.75]], col, R, 0, 0.5, 0.3, 0.2, -0.4, 1.15);
      const R2 = rng(6633), deblo = () => limb(b, [[0, -0.03, 0, 0.04], [0, 0.4, 0, 0.024]], 3, [BARK2, BARK]);
      redkeje(b, () => { deblo(); crown(b, [[0, 0.57, 0, 0.37, 0.9], ...ring(4, 0.28, 0.42, 0.25, 0.72, R2, 0.1), ...ring(2, 0.2, 0.66, 0.25, 0.72, R2, 0.7), [0.05, 0.82, 0.02, 0.2, 0.78]], col, R2, 2, 0.5, 0.2, 0.2, null, 1.15); },
        () => { deblo(); crown(b, [[0, 0.62, 0, 0.42, 0.92], ...ring(3, 0.22, 0.44, 0.32, 0.78, R2, 0.1)], col, R2, 2, 0.5, 0.2, 0.2, null, 1.15); });
      return done(b);
    }
    function bush(fine) {   // a deciduous bush, wide and rounded, of many small clumps; its lowest ones half in the ground, so that it stands on a slope as well
      const b = new API.AB(), R = rng(6627), col = [0.272, 0.352, 0.165];
      crown(b, [[0, 0.36, 0, 0.36, 0.95], ...ring(4, 0.32, 0.13, 0.26, 1.0, R, 0.2), ...ring(2, 0.2, 0.52, 0.25, 0.95, R, 0.9)], col, R, fine, 0.2, 0.42, 0.34, -0.4, 2.3);
      const R2 = rng(6637); redkeje(b, () => crown(b, [[0, 0.37, 0, 0.42, 0.95], ...ring(3, 0.29, 0.17, 0.34, 1.0, R2, 0.2)], col, R2, 2, 0.2, 0.26, 0.24, null, 2.3), () => crown(b, [[0, 0.27, 0, 0.56, 0.72]], col, R2, 0, 0.2, 0.2, 0.2, null, 2.3));
      const G = done(b); NIZKO.add(size(G)); return G;
    }
    function spruce() {   // a spruce: nine drooping tiers (seven on the lowest tier of detail), their twigs' tips light, the gaps between them dark
      const b = new API.AB(), R = rng(6625), lo0 = LOD.tier === 0, n = lo0 ? 7 : 8, K = lo0 ? 7 : 9, TIP = [0.192, 0.262, 0.15], IN = [0.086, 0.128, 0.08]; limb(b, [[0, -0.02, 0, 0.03], [0, 0.3, 0, 0.02]], 5, [[0.33, 0.27, 0.21], [0.38, 0.3, 0.23]]);
      const veje = (K, n, R) => { for (let q = 0; q < K; q++) {
        const u = q / (K - 1), y = 0.08 + 0.81 * Math.pow(u, 0.94), r = lerp(0.5, 0.06, Math.pow(u, 0.86)) * (0.93 + 0.14 * R()), h = lerp(0.21, 0.11, u) * 9 / K, a0 = R() * TAU, inn = [0, y + h * 0.3, 0], id = [], v0 = 0.92 + 0.16 * R(), tip = lf(b, b.v(0, y + h, 0, 0, 1, 0, IN.map(v => v * 1.25)), [0, 0, 0], -2.6);
        for (let k = 0; k < 2 * n; k++) { const a = a0 + (k + (R() - 0.5) * 0.5) / (2 * n) * TAU, lo = k % 2 === 0, rr = r * (lo ? 0.9 + 0.2 * R() : 0.76 + 0.06 * R()), c = Math.cos(a), s = Math.sin(a), N = nrm(c, lo ? 0.8 : 0.6, s), v = v0 * (0.9 + 0.2 * R()); id.push(lf(b, b.v(c * rr, y - (lo ? 0.032 : -0.006) * (1.2 - u), s * rr, N[0], N[1], N[2], (lo ? TIP : IN).map((w, m) => (lo ? w : lerp(w, TIP[m], 0.35)) * v)), [0, 1, 0], -2.6)); }
        for (let k = 0; k < 2 * n; k++) b.t(id[k], id[(k + 1) % (2 * n)], tip, inn);
      } };
      veje(K, n, R); redkeje(b, () => veje(6, 5, rng(6641)), () => veje(3, 4, rng(6643)));
      const G = done(b); SMREKE.add(size(G)); return G;   // (evergreen: World.ext.sipka)
    }
    /* the crowns' leaves: the picture of the leaves laid over the clumps, as sprays of leaves some 40 cm across and once more finer, light ones over dark gaps; towards a clump's
       outline, and towards the tips of the spruce's twigs, the gaps are open (discard), so that no ball and no cone shows its edge. Leaves let light through: more of the sky's
       light. The eye's side from the view space, as Lambert's cameraPosition stays at 0 in three r128; not on the lowest tier. Only where aLf is set: other shapes with the same
       material stay as they are */
    /* (the picture of the leaves lies on the round clump, from its middle outwards: laid on the few flat faces it is drawn out into long streaks and breaks at their edges. Needles:
       from the side the face looks to) */
    const lfV = ['#include <project_vertex>', 'vec3 lfS = vec3( 1.0 ), lfT = vec3( 0.0 ), lfD = aLf.xyz; float lfK = floor( aLf.w / 8.0 ), lfY = max( mod( lfK, 32.0 ), 1.0 ) / 16.0; lfD.y /= lfY * lfY;', '#ifdef USE_INSTANCING',
      '  lfS = vec3( length( instanceMatrix[ 0 ].xyz ), length( instanceMatrix[ 1 ].xyz ), length( instanceMatrix[ 2 ].xyz ) ); lfT.xz = mod( instanceMatrix[ 3 ].xz * vec2( 0.37, 0.61 ), 19.0 );',
      '  lfD = mat3( instanceMatrix ) * ( lfD / ( lfS * lfS ) );', '#endif', 'vLf = aLf; vLfN = normal; vLfP = position * lfS + lfT;',
      'if ( aLf.w > 0.0 ) { vLf = vec4( normalMatrix * lfD, mod( aLf.w, 8.0 ) ); vLfN = aLf.xyz * lfS; vLfP = lfT + floor( lfK / 32.0 ) * vec3( 3.7, 0.0, 6.1 ); }'].join('\n');
    const lfF = ['  vec2 lu; if ( vLf.w > 0.0 ) {', '    float lr = length( vLfN ); vec3 ld = vLfN / lr, lw = abs( ld );', '#ifndef SK_CENEJE', '    if ( lz < 45.0 ) lw += ( 1.0 - smoothstep( 30.0, 45.0, lz ) ) * 0.1 * sin( vLfN.yzx * 9.0 + vLfN.zxy * 5.0 );', '#endif',
      '    vec3 lq = lw.y > max( lw.x, lw.z ) ? ld.xzy : lw.x > lw.z ? ld.zyx : ld; lu = lq.xy * ( lr * sqrt( 2.0 / ( 1.0 + abs( lq.z ) ) ) ) + vLfP.xz;',
      '  } else { vec3 lw = abs( vLfN ); lu = lw.y > max( lw.x, lw.z ) ? vLfP.xz : lw.x > lw.z ? vLfP.zy : vLfP.xy; }', '  lu *= abs( vLf.w );'].join('\n');
    function crownShader(mat, P) {
      const prev = mat.onBeforeCompile, mean = P.mean[0].toFixed(3), mid = LOD.tier === 1, [z0, z1, z2, z3] = ['LZ0', 'LZ1', 'LZ2', 'LZ3'], LZ = (...a) => a.map((v, i) => '#define LZ' + i + ' ' + v.toFixed(1) + '\n').join('');   // (the finer sprays only where they are seen: to 90 m, the finest to 26 m; the middle tier nearer)
      const CENEJE = mid ? '#define SK_CENEJE\n' : '#ifdef SHADOWMAP_TYPE_BASIC\n#define SK_CENEJE\n#endif\n';   // (the middle tier and the cheaper shadows: a crown's slow light and shade from its vertices, no wavering of the pictures' seams)
      mat.onBeforeCompile = (sh, r) => {
        if (prev) prev.call(mat, sh, r); top(sh); SENCA5(sh, true, mid); sh.uniforms.skC = { value: P.t };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aLf; varying vec4 vLf; varying vec3 vLfP, vLfN, vLfE;\n' + CENEJE + '#ifdef SK_CENEJE\nvarying float vLfB;\n#endif')
          .replace('#include <project_vertex>', lfV + '\nvLfE = - mvPosition.xyz;\n#ifdef SK_CENEJE\n{ vec3 b = ( vLfP + vLfN ) * abs( vLf.w ); vLfB = 1.0 + 0.16 * ( sin( b.x * 0.9 + 1.7 * sin( b.z * 0.7 ) ) + sin( b.y * 1.1 + b.z * 0.8 ) ); }\n#endif');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#ifdef SHADOWMAP_TYPE_BASIC\n' + (mid ? LZ(4, 9, 16, 26) : LZ(5, 12, 28, 42)) + '#else\n' + (mid ? LZ(6, 14, 35, 55) : LZ(8, 26, 60, 90)) + '#endif\n' + '#include <common>\nuniform sampler2D skC; varying vec4 vLf; varying vec3 vLfP, vLfN, vLfE;\n' + CENEJE + '#ifdef SK_CENEJE\nvarying float vLfB;\n#endif')
          .replace('#include <color_fragment>', ['#include <color_fragment>', 'if ( abs( vLf.w ) > 0.5 ) {', '  float lz = length( vLfE );', lfF,
            '  vec2 l1 = texture2D( skC, lu * 0.105 ).rg; float lt = l1.r;', '#ifdef SK_CENEJE', '  float lb = vLfB;', '#else', '  float lb = texture2D( skC, lu * 0.021 + 0.13, 1.0 ).r / ' + mean + ';', '#endif',
            '  if ( lz < ' + z3 + ' ) { float l2 = texture2D( skC, lu.yx * 0.27 + 0.37 ).r; lt = mix( l1.r, l2, 0.4 * ( 1.0 - smoothstep( ' + z2 + ', ' + z3 + ', lz ) ) );',
            '    if ( lz < ' + z1 + ' ) lt = mix( lt, 0.2 * l1.r + 0.34 * l2 + 0.46 * texture2D( skC, lu * 0.74 + 0.19 ).r, 1.0 - smoothstep( ' + z0 + ', ' + z1 + ', lz ) ); }', '  lt /= ' + mean + ';',
            '  float rim = vLf.w > 0.0 ? 1.0 - abs( dot( normalize( vLf.xyz ), normalize( vLfE ) ) ) : vLf.y * vLf.y;',
            '  if ( lt < 1.12 * smoothstep( 0.14, 0.68, rim ) ) discard;',
            '  diffuseColor.rgb *= ( 0.5 + 0.5 * lt ) * ( 0.7 + 0.3 * lb ) * mix( vec3( 1.0 ), vec3( 1.1, 1.02, 0.85 ), ( l1.g - 0.35 ) * 0.8 );',
            '  float gz = 0.36 * smoothstep( 0.0, 0.06, diffuseColor.g - max( diffuseColor.r, diffuseColor.b ) ) * smoothstep( 0.0, 0.05, diffuseColor.r - diffuseColor.b ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.29, 0.35, 0.2 ) * ( diffuseColor.r + 2.0 * diffuseColor.g ), gz );',   // (green like leaves, not like paint: the photographs' forest is a dull olive green)
            '} else {',   // (the bark: smooth and pale, blotched with lichen, moss up its foot)
            '  float bs = vLfP.x + vLfP.z, bk = texture2D( skC, vec2( bs * 0.13, vLfP.y * 0.09 ) ).b, bl = texture2D( skC, vec2( ( vLfP.z - vLfP.x ) * 0.5, vLfP.y * 0.21 ) + 0.4 ).b, lm = 1.0 - smoothstep( 0.3, 2.6, vLfP.y + 2.2 * bk - 0.8 );',
            '  diffuseColor.rgb *= ( 0.62 + 0.62 * bk + 0.3 * bl ) * ( 0.92 + 0.08 * smoothstep( -0.5, 0.2, sin( vLfP.y * 7.0 + 5.0 * bl + bs ) ) );',   // (grey lichen in patches a hand to a metre wide, the faint rings of the old twigs' scars)
            '  diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.62, 0.72, 0.36 ), 0.85 * lm );', '}'].join('\n'))
          .replace('#include <aomap_fragment>', [   // (a leaf lets the sun through: the side turned away glows a little, yellow-green, and the lit one is no paint in full sun)
            '#if NUM_DIR_LIGHTS > 0', '{ float ks = skTop * clamp( directionalLights[ 0 ].color.g, 0.0, 1.0 );', '  if ( abs( vLf.w ) > 0.5 ) { reflectedLight.indirectDiffuse *= mix( vec3( 1.75 ), vec3( 2.35, 2.25, 1.75 ), ks ) * ( vLf.w > 2.0 ? 0.66 : 1.0 ); reflectedLight.directDiffuse *= mix( vec3( 1.0 ), vec3( 0.8, 0.77, 0.86 ), skTop ); }',
            '  else reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), vec3( 2.3, 1.95, 1.75 ), ks ); }', '#endif', '#include <aomap_fragment>'].join('\n'));
      };
      const k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : ''; mat.customProgramCacheKey = () => k0 + '|sipkaKrosnje' + (mid ? 1 : 0); mat.needsUpdate = true;
    }
    /* the beeches' shadows (a bush's and a spruce's are plain: small, or dark right through): leafy as the crowns are, the same picture of the leaves seen from the sun, open towards the outline of every clump and with flecks of light through its
       middle (a beech's shade on the road is dappled); without it a clump throws the outline of its few faces. The sun's camera has no perspective: its view's z is the direction.
       One reading of the picture, its place worked out at the vertices (seen from above) and no anisotropy: the crowns lie many deep in the shadow map, and two readings with
       the crowns' own lay cost more than the whole rest of the picture (28. 12. 2026) */
    let shade = null;
    // Another track is being built: the leafy shade goes, and with it the lists of copies below. Both reach the whole of this world: kept, they held it all the while the next tracks were driven
    API.sync.push((other) => { if (other && shade) { shade.dispose(); shade = null; } });
    function crownShade(P) {
      if (shade) shade.dispose(); const m = shade = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), mean = P.mean[0].toFixed(3);
      m.onBeforeCompile = (sh) => {
        sh.uniforms.skC = { value: P.s };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aLf; varying vec4 vLf; varying vec2 vLu;')
          .replace('#include <project_vertex>', lfV.replace('vLf = aLf;', 'vec3 vLfN, vLfP; vLf = aLf;') + '\nif ( aLf.w > 0.0 ) vLfP += vLfN; vLu = ( vLfP.xz + 0.4 * vLfP.y ) * abs( vLf.w ) * 0.09;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skC; varying vec4 vLf; varying vec2 vLu;')
          .replace('#include <map_fragment>', ['if ( abs( vLf.w ) > 0.5 ) {',
            '  float rim = vLf.w > 0.0 ? 1.0 - abs( vLf.z ) * inversesqrt( dot( vLf.xyz, vLf.xyz ) ) : vLf.y * vLf.y;',
            '  if ( texture2D( skC, vLu ).r < ' + mean + ' * ( 0.84 + 0.6 * smoothstep( 0.1, 0.62, rim ) ) ) discard;', '}'].join('\n'));
      };
      m.customProgramCacheKey = () => 'sipkaSence'; return m;
    }
    /* the lowest tier's crowns (29. 12. 2026): there the clumps are few and flat-faced, and without a picture each face stood there as one plain dark plate. The same picture of the leaves
       lies on them, read once and with no gaps cut (nothing discarded: a phone's chip then still skips what is hidden), and the shade is lifted as on the higher tiers. The beeches'
       shadows beside the road: the low tier's shadow is an eight-sided body, its outline fell on the asphalt as great pointed teeth; the picture of the leaves opens it towards its waist */
    let senceN = null; const KOPIJE = [], LISTNE = [];
    API.sync.push((other) => { if (other) KOPIJE.length = LISTNE.length = 0; });
    // (a tree taken away later, or felled, is gone from its group's own places alone: its shadow follows)
    // Under the rain's overcast the sun's shade is so faint that no gap between the leaves is seen in it: there the plain copies again (the cheaper ones)
    let mokro = false;
    const senceSledi = (out) => { const C = out.dyn.clouds, w = !!C && C.k0 > 0 && C.K.value < 0.5 * C.k0;
      if (w !== mokro) { mokro = w; for (const m of LISTNE) m.customDepthMaterial = w ? undefined : m.userData.listi;
        for (const k of KOPIJE) { k.m.count = w ? 0 : k.n.count; k.q.instanceMatrix = w ? k.a : k.d; k.q.count = w ? k.a.count : k.d.count; } }
      for (const k of KOPIJE) { if (k.a.version === k.v) continue; k.v = k.a.version;
      k.kam.forEach((j, i) => { const [t, o] = j < 0 ? [k.d, -1 - j] : [k.n, j]; for (let e = 0; e < 16; e++) t.array[o + e] = k.a.array[i * 16 + e]; }); k.n.needsUpdate = k.d.needsUpdate = true; } };
    function crownsLow(o, P) {
      const mean = P.mean[0].toFixed(3), seen = new Set(); P.t.minFilter = THREE.LinearMipmapNearestFilter;
      const krosnja = (mat) => { const prev = mat.onBeforeCompile, k0 = mat.customProgramCacheKey ? mat.customProgramCacheKey() : '';
        mat.onBeforeCompile = (sh, r) => { if (prev) prev.call(mat, sh, r); top(sh); sh.uniforms.skC = { value: P.t };
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aLf; varying vec4 vLn; varying vec2 vLo;').replace('#include <project_vertex>', ['#include <project_vertex>', '{ vec3 ls = vec3( 1.0 ); vLo = vec2( 0.0 );', '#ifdef USE_INSTANCING',
            '  ls = vec3( length( instanceMatrix[ 0 ].xyz ), length( instanceMatrix[ 1 ].xyz ), length( instanceMatrix[ 2 ].xyz ) ); vLo = mod( instanceMatrix[ 3 ].xz * vec2( 0.37, 0.61 ), 19.0 );', '#endif',
            '  float lk = floor( aLf.w / 256.0 ); vLn = aLf.w > 0.0 ? vec4( aLf.xyz * ls, mod( aLf.w, 8.0 ) ) : vec4( position * ls, aLf.w ); if ( aLf.w > 0.0 ) vLo += lk * vec2( 3.7, 6.1 ); }'].join('\n'));
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skC; varying vec4 vLn; varying vec2 vLo;').replace('#include <color_fragment>', ['#include <color_fragment>', '{ vec3 lw = abs( vLn.xyz ); vec2 lu = lw.y > max( lw.x, lw.z ) ? vLn.xz : lw.x > lw.z ? vLn.zy : vLn.xy;',   // (chosen before the condition, as in groundShader)
            'if ( abs( vLn.w ) > 0.5 ) {', '  vec2 lt = texture2D( skC, ( lu + vLo ) * 0.27 ).rg;',
            '  diffuseColor.rgb *= ( 0.44 + 0.56 * lt.r / ' + mean + ' ) * mix( vec3( 1.0 ), vec3( 1.1, 1.02, 0.85 ), ( lt.g - 0.35 ) * 0.8 );',
            '  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.29, 0.35, 0.2 ) * ( diffuseColor.r + 2.0 * diffuseColor.g ), 0.45 * skTop ); } }'].join('\n'))
            .replace('#include <aomap_fragment>', '#if NUM_DIR_LIGHTS > 0\nif ( abs( vLn.w ) > 0.5 ) reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), vLn.w > 2.0 ? vec3( 1.35, 1.3, 1.1 ) : vec3( 1.9, 1.8, 1.4 ), skTop * clamp( directionalLights[ 0 ].color.g, 0.0, 1.0 ) );\n#endif\n#include <aomap_fragment>'); };
        mat.customProgramCacheKey = () => k0 + '|sipkaKrosnjeN'; mat.needsUpdate = true; };
      // (its own small picture, one reading without smoothing: a texel of the shadow map is as wide as one of the picture's)
      const mala = () => { const c = document.createElement('canvas'); c.width = c.height = 64; c.getContext('2d').drawImage(P.t.image, 0, 0, 64, 64); const t = P.s = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.NearestFilter; if (o.out && o.out.ownTex) o.out.ownTex.push(t); return t; };
      const senca = () => { if (shade) shade.dispose(); const st = mala(), m = shade = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
        m.onBeforeCompile = (sh) => { sh.uniforms.skC = { value: st };
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vLu;').replace('#include <project_vertex>', ['#include <project_vertex>', '{ vec4 lp = vec4( position, 1.0 );', '#ifdef USE_INSTANCING', '  lp = instanceMatrix * lp;', '#endif',
            '  lp = modelMatrix * lp; float lw = step( 0.1, length( position.xz ) ); vLu = vec4( ( lp.xz + 0.4 * lp.y ) * 0.07, lw * 2.0 - 1.0, ( 1.0 - lw ) * step( 0.7, position.y ) * 1.65 - 0.6 ); }'].join('\n'));   // (z: the waist's corners, w: the top; from 0 to 1 only near them)
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skC; varying vec4 vLu;').replace('#include <map_fragment>', 'if ( texture2D( skC, vLu.xy ).r < ' + mean + ' * ( 0.82 + 0.7 * clamp( max( vLu.z, vLu.w ), 0.0, 1.0 ) ) ) discard;'); };
        m.customProgramCacheKey = () => 'sipkaSenceN'; return m; };
      o.root.traverse((q) => { const m = q.isInstancedMesh && q.geometry.attributes.aLf && q.material; if (m && !seen.has(m)) { seen.add(m); krosnja(m); } });
      // (called once the world stands, World.ext.sipka: only then are the trees that stood in the way of something taken out of their groups)
      senceN = (out) => { let dep = null; const mx = new THREE.Matrix4(), SL = []; KOPIJE.length = LISTNE.length = 0; mokro = false; const listna = (m) => { m.customDepthMaterial = m.userData.listi = dep; LISTNE.push(m); };
        for (const [q, c] of out.shadowLo || []) { if (!q.isInstancedMesh || !c.isInstancedMesh || !c.geometry.attributes.aLf || q.instanceMatrix !== c.instanceMatrix) continue;
          const k = size(c.geometry); if (NIZKO.has(k) || SMREKE.has(k)) continue;
          // (the leafy shade only from the trees within 20 m of the road, a group of their own in the shadow pass: the leaves' gaps are the dear part, the wood behind keeps its plain shade)
          const N = [], D = [], kam = []; for (let i = 0; i < c.count; i++) { c.getMatrixAt(i, mx); const b = blizu(mx.elements[12] + c.position.x, mx.elements[14] + c.position.z, 20).length ? N : D; kam.push(b === N ? b.length : -1 - b.length); b.push(...mx.elements); }
          if (!N.length) continue; const att = (A) => new THREE.InstancedBufferAttribute(new Float32Array(A), 16); if (!dep) dep = senca();
          if (!D.length) { listna(q); continue; }
          const g = new THREE.BufferGeometry(), S = q.geometry.boundingSphere; g.setAttribute('position', q.geometry.attributes.position); g.setIndex(q.geometry.index);
          let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < N.length; i += 16) { x0 = Math.min(x0, N[i + 12]); x1 = Math.max(x1, N[i + 12]); z0 = Math.min(z0, N[i + 14]); z1 = Math.max(z1, N[i + 14]); }
          g.boundingSphere = new THREE.Sphere(new THREE.Vector3((x0 + x1) / 2, S.center.y, (z0 + z1) / 2), Math.min(S.radius, Math.hypot(x1 - x0, z1 - z0) / 2 + 24));
          const m = new THREE.InstancedMesh(g, q.material, N.length / 16); m.instanceMatrix = att(N); m.position.copy(q.position); m.updateMatrix(); m.matrixAutoUpdate = false;
          m.frustumCulled = true; m.castShadow = true; m.receiveShadow = false; m.visible = false; listna(m); q.parent.add(m); SL.push([m, c]); q.instanceMatrix = att(D); q.count = D.length / 16; KOPIJE.push({ m, q, a: c.instanceMatrix, v: c.instanceMatrix.version, n: m.instanceMatrix, d: q.instanceMatrix, kam }); }
        if (SL.length) out.shadowLo.push(...SL); };
      return seen.size;
    }
    function crowns(o, P) {
      if (LOD.tier === 0) return crownsLow(o, P);
      { const c = document.createElement('canvas'); c.width = c.height = 128; c.getContext('2d').drawImage(P.t.image, 0, 0, 128, 128);   // (the shadows' own small picture, read without smoothing: the shadow map's edge is smoothed anyway)
        const t = P.s = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; t.minFilter = THREE.NearestMipmapNearestFilter; t.magFilter = THREE.NearestFilter; if (o.out && o.out.ownTex) o.out.ownTex.push(t); }
      P.t.minFilter = THREE.LinearMipmapNearestFilter;   // (one size of the picture at a time, not two mixed: half the reading, on leaves its steps are not seen)
      const seen = new Set(), dep = crownShade(P);
      const mx = new THREE.Matrix4(), obCesti = (q, m) => { for (let i = 0; i < q.count; i++) { q.getMatrixAt(i, mx); if (blizu(mx.elements[12] + q.position.x, mx.elements[14] + q.position.z, m).length) return true; } return false; };   // (only the groups that shade the asphalt: a tree within 12 m of it)
      // which faces a group draws: by how far its nearest plant stands from the camera; the shadow map comes first in every picture, so the group's range waits set for it
      // (the middle tier changes over sooner: beside the start, under the trees, the crowns are over half of its picture; 28. 12. 2026)
      // (beside the road the tree's own shape, its shadow lies on the asphalt; else the simplest)
      const lod = (q, bush, near, leafy) => {
        const L = LODI.get(q.geometry.index); if (!L) return; const G = q.geometry, B = G.boundingSphere, mid = LOD.tier === 1, d1 = mid ? (bush ? 15 : 22) : bush ? 20 : 35, d2 = mid ? (bush ? 45 : 75) : bush ? 60 : 100, S = L[near && !bush ? 0 : near ? 1 : 2], c = new THREE.Vector3(), oko = new THREE.Vector3(); G.setDrawRange(S[0], S[1]);
        q.onBeforeRender = (r, sc, cam) => { const d = c.copy(B.center).applyMatrix4(q.matrixWorld).distanceTo(oko.setFromMatrixPosition(cam.matrixWorld)) - B.radius, A = L[d < d1 ? 0 : d < d2 ? 1 : 2]; G.setDrawRange(A[0], A[1]); };
        q.onAfterRender = () => G.setDrawRange(S[0], S[1]);
      };
      o.root.traverse((q) => { if (!q.isInstancedMesh || !q.geometry.attributes.aLf) return; const k = size(q.geometry), near = obCesti(q, 30), leafy = near && !NIZKO.has(k) && !SMREKE.has(k) && obCesti(q, 12); lod(q, NIZKO.has(k), near, leafy); if (leafy) q.customDepthMaterial = dep; if (!seen.has(q.material)) { seen.add(q.material); crownShader(q.material, P); } }); return seen.size;
    }
    /* ---- what stands beside the road: the summer meadow of the pass (the photograph in docs/zasluge/sipka.md: green and straw grass, many white umbels, a few purple heads),
       short at the asphalt, tall farther out; under the beeches ferns and beech seedlings, few. Each plant three crossed pictures, lit as the ground it stands on ---- */
    const TRAVA = { ch: 80, far: 78, per: 0.17, reach: 14, uCvet: { value: 1 } }, SLIKE = [2.2, 2.2, 1.5, 1.2, 1.4, 2.1, 1.1, 1.7];   // stretch (m), sight (m), groups per m2, how far off the asphalt (m); each picture's width over its height
    function bladePic(low) {   // eight pictures side by side: 0 short dry grass, 1 short green with broad leaves, 2 grass in seed, 3 white umbels, 4 herbs in flower, 5 fern, 6 beech seedlings, 7 tall dry grass
      const S = low ? 64 : 128, k = S / 128, n = SLIKE.length, H = 128, c = document.createElement('canvas'), R = rng(7463); c.width = S * n; c.height = S; const x = c.getContext('2d'); x.lineCap = 'round';
      const rgb = (r, g, b) => 'rgb(' + [r, g, b].map(v => Math.round(255 * clamp(v, 0, 1))).join(',') + ')';
      SLIKE.forEach((asp, q) => {
        const W = H * asp, lim = (v) => clamp(v, 4, W - 4), leaf = (px, py, a, b, rot, r, g, bl) => { x.fillStyle = rgb(r, g, bl); x.beginPath(); x.ellipse(lim(px), py, a, b, rot, 0, 6.3); x.fill(); };
        x.setTransform(k / asp, 0, 0, k, q * S, 0);   // (drawn at its true width; the picture holds it pressed together)
        const stalk = (bx, l, lean, w, r, g, bl, seed) => {   // a blade or a stem from the ground up, darker at its foot -> where it is at t
          const X = (t) => lim(bx + lean * t * t), Y = (t) => H - l * (1.08 * t - 0.08 * t * t);
          for (let i = 0; i < 6; i++) { const e = i / 6, f = (i + 1) / 6, s = 0.44 + 0.56 * e, h = seed && e > 0.6; x.strokeStyle = rgb(r * s * (h ? 1.05 : 1), g * s, bl * s * (h ? 0.95 : 1)); x.lineWidth = Math.max(1, h ? w * 1.5 : w * (1 - 0.62 * e)); x.beginPath(); x.moveTo(X(e), Y(e)); x.lineTo(X(f), Y(f)); x.stroke(); }
          return (t) => [X(t), Y(t)];
        };
        const blades = (m, lo, hi, w, bow, seed) => { for (let j = 0; j < m; j++) { const u = (R() - 0.5) * 0.86, l = H * (lo + hi * R()) * (1 - 1.05 * u * u), v = 0.56 + 0.34 * j / m + 0.14 * (R() - 0.5); stalk(W * (0.5 + u), l, (u * 0.6 + (R() - 0.5) * bow) * l, w + 1.3 * R(), v * 1.03, v, v * 0.88, seed); } };
        const umbel = (px, py, r, cr, cg, cb) => {   // (a flat round head, drawn as the camera behind the car sees it: from above, at a slant)
          for (let j = 0; j < 5; j++) { x.strokeStyle = rgb(0.56, 0.64, 0.46); x.lineWidth = 1; x.beginPath(); x.moveTo(px, py + r * 0.8); x.lineTo(lim(px + (j / 2 - 1) * r * 0.8), py + 1); x.stroke(); }
          for (let j = 0; j < 48; j++) { const a = R() * 6.283, d = r * Math.sqrt(R()), s = 0.84 + 0.16 * R(); leaf(px + Math.cos(a) * d, py + Math.sin(a) * d * 0.48, 1.8 + R(), 1.4 + 0.7 * R(), 0, cr * s, cg * s, cb * s); } };
        if (q === 0) blades(84, 0.42, 0.5, 2.2, 0.5);
        if (q === 1) { blades(44, 0.4, 0.5, 2.3, 0.5); for (let j = 0; j < 40; j++) { const v = 0.55 + 0.35 * j / 40; leaf(W * (0.08 + 0.84 * R()), H * (0.96 - 0.42 * R()), 9 + 5 * R(), 4.6, (R() - 0.5) * 2, v * 0.88, v, v * 0.8); } }
        if (q === 2) { blades(46, 0.3, 0.34, 2, 0.5); blades(26, 0.62, 0.34, 1.7, 0.4, true); }
        if (q === 7) { blades(70, 0.45, 0.45, 2, 0.8); blades(9, 0.75, 0.2, 1.6, 0.5, true); }
        if (q === 3) {
          blades(24, 0.28, 0.3, 2.2, 0.5);
          for (let j = 0; j < 6; j++) { const p = stalk(W * (0.17 + 0.132 * j), H * [0.6, 0.84, 0.7, 0.9, 0.76, 0.54][j], (j - 2.5) * 7, 2.6, 0.72, 0.8, 0.58), dry = j === 2, [a, b] = p(1), [d, e] = p(0.62), s = j % 2 ? 1 : -1;
            for (let i = 0; i < 6; i++) { const [f, g] = p(0.12 + 0.08 * i), v = 0.6 + 0.25 * R(); leaf(f + (i % 2 ? 8 : -8), g + 2, 8, 2.5, i % 2 ? -0.5 : 0.5, v * 0.88, v, v * 0.76); }
            x.strokeStyle = rgb(0.66, 0.74, 0.53); x.lineWidth = 1.6; x.beginPath(); x.moveTo(d, e); x.lineTo(lim(d + s * 12), e - 17); x.stroke();
            if (dry) { umbel(a, b, 11, 0.9, 0.84, 0.66); umbel(d + s * 12, e - 19, 7, 0.9, 0.84, 0.66); } else { umbel(a, b, 13 + 3 * R(), 0.95, 0.96, 0.96); umbel(d + s * 12, e - 19, 9, 0.93, 0.94, 0.94); } }
        }
        if (q === 4) {
          blades(34, 0.3, 0.36, 2, 0.5);
          for (let j = 0; j < 15; j++) { const p = stalk(W * (0.12 + 0.76 * R()), H * (0.5 + 0.42 * R()), (R() - 0.5) * 34, 2, 0.72, 0.8, 0.6); for (let i = 0; i < 6; i++) { const [a, b] = p(0.15 + 0.11 * i), v = 0.6 + 0.3 * R(); leaf(a + (i % 2 ? 6 : -6), b, 6.5, 2.4, i % 2 ? -0.6 : 0.6, v * 0.88, v, v * 0.76); }
            const [a, b] = p(1); if (R() < 0.68) { leaf(a, b, 4.4, 3.8, 0, 0.6, 0.4, 0.72); leaf(a, b - 1.6, 2.6, 1.8, 0, 0.78, 0.56, 0.88); } else leaf(a, b, 3.4, 3, 0, 1, 0.84, 0.3); }
        }
        if (q === 5) for (let j = 0; j < 9; j++) {   // (fronds rising from one root and arching over, small towards the tip)
          const d = (j % 2 ? 1 : -1) * (0.2 + 0.8 * R()), l = W * 0.47, top = H * (0.62 + 0.34 * R()) * (1 - 0.3 * Math.abs(d)), P = (t) => [W / 2 + d * l * t, H - top * Math.sin(2.15 * t)], v = 0.56 + 0.04 * j;
          for (let t = 0.1; t < 1; t += 0.05) { const [a, b] = P(t), [e, f] = P(t + 0.02), m = Math.hypot(e - a, f - b) || 1, nx = -(f - b) / m, ny = (e - a) / m, z = 23 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 0.93 + 0.1)), 0.8);
            for (const s of [-1, 1]) { x.strokeStyle = rgb(v * 0.92, v * (1.02 + 0.1 * R()), v * 0.72); x.lineWidth = 2.7; x.beginPath(); x.moveTo(a, b); x.lineTo(lim(a + nx * s * z + (e - a) / m * z * 0.35), b + ny * s * z + (f - b) / m * z * 0.35); x.stroke(); } }
          x.strokeStyle = rgb(v * 0.8, v * 0.82, v * 0.55); x.lineWidth = 1.5; x.beginPath(); for (let t = 0; t <= 1; t += 0.1) { const [a, b] = P(t); if (t) x.lineTo(a, b); else x.moveTo(a, b); } x.stroke();
        }
        if (q === 6) for (let j = 0; j < 4; j++) { const p = stalk(W * (0.3 + 0.13 * j), H * [0.72, 0.95, 0.6, 0.84][j], (j - 1.5) * 16, 2.6, 0.62, 0.56, 0.46);
          for (let i = 0; i < 34; i++) { const t = 0.24 + 0.76 * i / 34, [a, b] = p(t), s = i % 2 ? 1 : -1, v = 0.6 + 0.36 * R(); leaf(a + s * (5 + 20 * R() * (1.2 - t)), b - 4 * R(), 6, 3.3, s * (0.15 + 0.5 * R()), v * 0.9, v, v * 0.7); } }
      });
      // as plain bytes, not as a canvas: where nothing is drawn the colour stays that of the grass (no black fringe), which a canvas forgets
      const W = c.width, d = x.getImageData(0, 0, W, S).data, o = new Uint8Array(W * S * 4);
      for (let y = 0; y < S; y++) for (let i = 0; i < W; i++) { const a = (y * W + i) * 4, b = ((S - 1 - y) * W + i) * 4, e = d[a + 3] > 24; o[b] = e ? d[a] : 122; o[b + 1] = e ? d[a + 1] : 122; o[b + 2] = e ? d[a + 2] : 104; o[b + 3] = d[a + 3]; }
      const t = new THREE.DataTexture(o, W, S, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
    }
    function tuftMat(map, W, far, low) {   // far off the plants sink into the ground and their pictures close up (thin blades fade in the smaller pictures); flowers keep their own colour until the autumn
      const m = new THREE.MeshLambertMaterial({ map, vertexColors: true, side: THREE.DoubleSide, alphaTest: 0.3 });
      m.onBeforeCompile = (sh) => {
        if (!low) top(sh); SENCA5(sh, true); sh.uniforms.uWind = W || { value: 0 }; sh.uniforms.uCvet = TRAVA.uCvet;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;\nattribute float tfU;\nvarying float vTfD;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvUv.x += tfU;').replace('#include <begin_vertex>', ['#include <begin_vertex>',
          'vec4 tfO = modelMatrix * instanceMatrix * vec4( 0.0, 0.0, 0.0, 1.0 ); vTfD = length( ( viewMatrix * tfO ).xyz ); transformed.y *= 1.0 - smoothstep( ' + (far - 45).toFixed(1) + ', ' + (far - 8).toFixed(1) + ', vTfD );',
          low ? '' : 'float tfP = tfO.x * 0.31 + tfO.z * 0.23; transformed.x += position.y * position.y * 0.09 * sin( uWind * 2.1 + tfP ); transformed.z += position.y * position.y * 0.06 * sin( uWind * 1.63 + tfP * 1.3 );'].join('\n'));
        sh.fragmentShader = sh.fragmentShader.replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('#include <common>', '#include <common>\nuniform float uCvet;\nvarying float vTfD;')
          .replace('#include <color_fragment>', 'vec3 tfT = diffuseColor.rgb;\n#include <color_fragment>\ndiffuseColor.rgb = mix( diffuseColor.rgb, tfT * 0.86, uCvet * max( smoothstep( 0.93, 1.0, tfT.b / max( tfT.g, 0.01 ) ), smoothstep( 1.1, 1.17, tfT.r / max( tfT.g, 0.01 ) ) ) );')
          .replace('#include <alphatest_fragment>', (low ? 'diffuseColor.rgb *= mix( vec3( 0.74, 0.78, 0.74 ), vec3( 0.98, 0.99, 0.92 ), smoothstep( 0.0, 0.7, vUv.y ) );\n' : '') + 'if ( diffuseColor.a < mix( 0.36, 0.16, smoothstep( 10.0, 55.0, vTfD ) ) ) discard;');
        if (!low) sh.fragmentShader = sh.fragmentShader.replace('#include <aomap_fragment>', NEBO(1.72, 1.6, 1.32) + '#include <aomap_fragment>');   // (in the shade the light thrown back by the ground they stand on, as groundShader(); a little more, thin blades let light through: without it they stood almost black on it)
      };
      const key = 'sipkaTravaN' + (low ? 1 : 0) + far; m.customProgramCacheKey = () => key; return m;
    }
    function tint(G) {   // the ground shader's slow patches of green and dry grass, read here for the plants that stand on them
      const { b, S } = G.a, at = (u, v) => b[(((Math.floor(v * S) % S) + S) % S) * S + ((Math.floor(u * S) % S) + S) % S];
      return (x, z) => { const t = sstep(0.3, 0.72, at(z * 0.067 + 0.37, -x * 0.067 + 0.37) * 0.55 + at(x * 0.0113 + 0.11, z * 0.0113 + 0.11) * 0.45); return [lerp(0.84, 1.16, t), lerp(0.95, 1.03, t), lerp(0.84, 1, t)]; };
    }
    const NAJ = { i: 0, l: 0 };   // the road sample odRoba() found nearest, and how far to its side the place lies
    function odRoba(L, x, z) {   // how far a place lies past the asphalt's edge; L: the road samples around it
      let m = 1e9, mi = 0, ml = 0; for (const j of L) { const a = x - T.px[j], b = z - T.pz[j], al = Math.abs(a * T.tx[j] + b * T.tz[j]) - T.ds, lat = a * T.nx[j] + b * T.nz[j], d = lat * lat + (al > 0 ? al * al : 0); if (d < m) { m = d; mi = j; ml = lat; } }
      NAJ.i = mi; NAJ.l = ml; return Math.abs(ml) - T.wAt(mi);
    }
    function vrh(vp, g, x, z) {   // the drawn top of the ground at the place odRoba() was just asked about: the verge (vp: its profile at every sample), or the terrain g where that lies higher
      const i = NAJ.i, l = NAJ.l, d = Math.abs(l), f = ((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]) / T.ds, j = clamp(i + (f < 0 ? -1 : 1), 0, T.N - 1), u = Math.min(1, Math.abs(f)), A = vp[l > 0 ? 1 : 0][i], B = vp[l > 0 ? 1 : 0][j];
      for (let k = 1; k < A.length; k++) {
        const b = lerp(A[k][0], B[k][0], u); if (d > b) continue; const a = lerp(A[k - 1][0], B[k - 1][0], u), e = clamp((d - a) / (b - a || 1), 0, 1);
        return Math.max(g, lerp(T.hy[i], T.hy[j], u) + lerp(lerp(A[k - 1][1], B[k - 1][1], u), lerp(A[k][1], B[k][1], u), e));
      }
      return g;
    }
    const V0 = [[0.22, 0.2], [0.18, 0.18], [0.5, 0.4], [0.6, 0.42], [0.36, 0.28], [0.36, 0.3], [0.45, 0.65], [0.45, 0.35]];   // each kind's height: from, and how much more (m)
    function tufts(o, G) {
      const low = LOD.tier === 0, mid = LOD.tier === 1, far = low ? 70 : mid ? 55 : TRAVA.far, R = rng(7487), { root, out, excluded, inLake } = o, cg = tla(), map = bladePic(low), mat = tuftMat(map, out.dyn && out.dyn.wind, far, low), tn = tint(G), grp = new THREE.Group(), M = []; let sum = 0;
      if (out.ownTex) out.ownTex.push(map); grp.name = 'sipkaTrava';
      const P = [], U = [], C = [], N = [], I = [], ku = 1 / SLIKE.length;
      for (const [a, l] of low ? [[0.3, 0.2], [1.87, -0.2]] : [[0.3, 0.22], [1.347, -0.22], [2.394, 0.22]]) {   // (their tops leaning out of the middle, each to its own side, as a tuft's blades do: seen from above no bare cross)
        const cx = Math.cos(a) * 0.5, cz = Math.sin(a) * 0.5, ox = -Math.sin(a) * l, oz = Math.cos(a) * l, v = P.length / 3; P.push(-cx - ox * 0.2, -0.06, -cz - oz * 0.2, cx - ox * 0.2, -0.06, cz - oz * 0.2, cx + ox, 1, cz + oz, -cx + ox, 1, -cz + oz);
        U.push(0.002, 0, ku - 0.002, 0, ku - 0.002, 1, 0.002, 1); for (let k = 0; k < 4; k++) { C.push(1, 1, 1); N.push(0, 1, 0); } I.push(v, v + 1, v + 2, v, v + 2, v + 3);
      }
      const attr = { position: new THREE.Float32BufferAttribute(P, 3), uv: new THREE.Float32BufferAttribute(U, 2), color: new THREE.Float32BufferAttribute(C, 3), normal: new THREE.Float32BufferAttribute(N, 3) };
      const step = Math.round(TRAVA.ch / (low ? 1 : 4) / T.ds), mx = new THREE.Matrix4(), col = new THREE.Color();
      for (let i0 = 0; i0 < T.N - 1; i0 += step) {
        const i1 = Math.min(T.N - 1, i0 + step), L = [], im = (i0 + i1) >> 1, x0 = T.px[im], z0 = T.pz[im], y0 = T.hy[im];
        for (let n = Math.round((i1 - i0) * T.ds * 2 * TRAVA.reach * TRAVA.per * (low ? 0.4 : mid ? 0.6 : 1)); n-- > 0;) {
          const f = i0 + R() * (i1 - i0), i = Math.min(T.N - 2, Math.floor(f)), s = R() < 0.5 ? -1 : 1, e = 0.5 + TRAVA.reach * Math.pow(R(), 1.35), r1 = R(), r3 = R(), w = T.wAt(i) + e, t = f - i, m0 = R();
          const X = lerp(T.px[i], T.px[i + 1], t) + T.nx[i] * s * w, Z = lerp(T.pz[i], T.pz[i + 1], t) + T.nz[i] * s * w, g = API.plGCol(X, Z), wood = vrLCf(X, Z, 1) > 0.5, leaves = wood && g[0] - g[1] > 0.15 * g[0], k = tn(X, Z);   // (leaves: the brown litter under the beeches, by the ground's own colour)
          if (leaves ? r3 < 0.55 || e < 1.5 : sstep(0.05, 0.12, g[1] - g[2]) < 0.12 + 0.6 * r3) continue;   // (few plants in the shade of the beeches, none on bare ground)
          const dry = sstep(-0.05, 0.05, g[0] - g[1]), kind = leaves ? (r1 < 0.62 ? 5 : 6) : r1 < lerp(0.1, 0.32, dry) ? 0 : r1 < lerp(0.34, 0.4, dry) ? 1 : r1 < lerp(0.52, 0.66, dry) ? 2 : r1 < lerp(0.79, 0.82, dry) ? 3 : r1 < lerp(0.9, 0.88, dry) ? 4 : 7;
          const B = blizu(X, Z, w + 2 * T.ds + 3), m = leaves ? 1 + Math.floor(2.4 * m0) : 3 + Math.floor(4 * m0);
          for (let j = 0; j < m; j++) {
            const a = R() * 6.283, d = 0.2 + 1.3 * R(), q1 = R(), q2 = R(), q3 = R(), x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d, off = odRoba(B, x, z); if (off < 0.42 || excluded(x, z) || inLake && inLake(x, z)) continue;
            const y = vrh(o.vp, cg(x, z), x, z); if (!(y > -1e5)) continue;
            const kd = leaves ? kind : off < 1.6 || q3 < 0.3 ? (kind === 1 || kind === 3 || q3 < 0.12 ? 1 : 0) : kind, h = (V0[kd][0] + V0[kd][1] * q1) * (kd < 2 ? lerp(0.62, 1.4, sstep(0.4, 4, off)) : wood && !leaves ? 0.75 : 1), wd = h * SLIKE[kd] * (0.88 + 0.3 * q2);
            const v = (kd < 1 || kd === 2 || kd === 7 ? 1.62 : 1.46) * (0.86 + 0.26 * q2), gr = kd === 1 || kd === 3 || kd === 4 ? 0.6 : 0, sl = kd === 2 || kd === 7 ? 0.45 : kd < 1 ? 0.25 : 0, c = leaves ? HERB : g;
            const cc = [0, 1, 2].map(p => (leaves ? c[p] * (kd === 5 ? 1.12 : 1.05) : lerp(lerp(c[p], GREEN[p], gr), STRAW[p], sl) * k[p]) * v), gr1 = (a, b) => { odRoba(B, a, b); const h1 = vrh(o.vp, cg(a, b), a, b); return h1 > -1e5 ? clamp((h1 - y) * 2.5, -1, 1) : 0; };
            L.push([x - x0, y - y0, z - z0, a + q1, wd, h, cc[0], cc[1], cc[2], kd * ku, gr1(x + 0.4, z), gr1(x, z + 0.4)]);
          }
        }
        if (!L.length) continue;
        const geo = new THREE.BufferGeometry(); for (const k in attr) geo.setAttribute(k, attr[k]); geo.setIndex(I); geo.setAttribute('tfU', new THREE.InstancedBufferAttribute(new Float32Array(L.map(a => a[9])), 1)); let rad = 0;
        const m = new THREE.InstancedMesh(geo, mat, L.length); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(L.length * 3), 3); m.instanceColor.ground = true;   // (ground: in the autumn the painter turns them to straw with the meadow, not to red leaves)
        L.forEach((a, k) => {   // (upright, their feet along the slope of the ground: a10, a11)
          const cs = Math.cos(a[3]) * a[4], sn = Math.sin(a[3]) * a[4]; mx.set(cs, 0, sn, a[0], a[10] * cs - a[11] * sn, a[5], a[10] * sn + a[11] * cs, a[1], -sn, 0, cs, a[2], 0, 0, 0, 1); m.setMatrixAt(k, mx); m.setColorAt(k, col.setRGB(a[6], a[7], a[8])); rad = Math.max(rad, Math.hypot(a[0], a[1], a[2])); });
        geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), rad + 1); m.position.set(x0, y0, z0); m.castShadow = false; m.receiveShadow = true; m.name = 'sipkaTrava'; m.updateMatrix(); m.matrixAutoUpdate = false; grp.add(m); M.push({ m, r: rad }); sum += L.length;
      }
      root.add(grp);
      // (cam null: no car, the pose the world test looks at: all there, whatever the camera saw last)
      return { sum, upd(cam) { const key = out.seasonKey, snow = key === 'winter'; TOP.value = snow ? 0 : 1; TRAVA.uCvet.value = key === 'autumn' ? 0 : 1; for (const { m, r } of M) { const q = m.position, p = cam && cam.position; m.visible = !snow && (!p || Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < far + r);
        if (!low) m.geometry.setDrawRange(0, p && Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > (mid ? 8 : 38 + r) ? 12 : 18); } } };   // (farther off two planes of the three; on SREDNJA everywhere but in the stretch the car is in)
    }

    /* ---- the ridge's meadows (above ~1195 m): on the photograph from the top of the monument (docs/zasluge/sipka.md, »Пътят към Шипка«) the grass along the
       road to the summit is strewn with low dark shrubs, singly and in clumps, and a few young spruces. They stand past the line where a car is stopped
       (T.bl, T.br) on every leg near them, so that none is driven through; their own random draws, the shared planting stays as it was ---- */
    function grmicje(o) {
      let mat = null; o.root.traverse((c) => { if (!mat && c.isInstancedMesh && c.geometry.attributes.aLf) mat = c.material; }); if (!mat) return 0;
      const B = new API.IChunks(bush(0), mat, 96), S = new API.IChunks(spruce(), mat, 96), R = rng(5147), cg = tla(); let n = 0;
      const sadi = (x, z, h, w, smreka, q1, q2, q3) => {
        const g = cg(x, z), r = w * 0.5; if (g < 132 || vrLCf(x, z, 1) > 0.3 || vrLCf(x, z, 3) > 0.3 || o.excluded(x, z) || o.inLake(x, z)) return;
        const L = blizu(x, z, 22); for (const j of L) { const a = x - T.px[j], b = z - T.pz[j], l = a * T.nx[j] + b * T.nz[j]; if (Math.abs(a * T.tx[j] + b * T.tz[j]) < T.ds * 1.5 && Math.abs(l) < (l > 0 ? T.br[j] : T.bl[j]) + r) return; }
        let y = g; if (L.length) { odRoba(L, x, z); y = vrh(o.vp, g, x, z); }
        (smreka ? S : B).add(x, y - 0.08 * h, z, q3 * 70, w, h, smreka ? [1.05 + q1 * 0.3, 1.1 + q2 * 0.25, 1.0 + q3 * 0.25] : [0.62 + q1 * 0.24, 0.68 + q2 * 0.18, 0.62 + q3 * 0.22]); n++;
      };
      for (let i = 0; i < T.N; i += 3) for (let s = -1; s < 2; s += 2) for (let k = 0; k < 3; k++) {
        const q = [R(), R(), R(), R(), R(), R()], lim = s > 0 ? T.br[i] : T.bl[i], d = lim + 0.5 + 34 * q[0] ** 1.6, x = T.px[i] + T.nx[i] * s * d + (q[1] - 0.5) * 5, z = T.pz[i] + T.nz[i] * s * d + (q[2] - 0.5) * 5;
        if (T.hy[i] < 128 || vn(x / 17 + 5, z / 17 - 8) * 0.7 + q[3] * 0.3 < 0.48) continue;   // (in clumps, open grass between them)
        const smreka = q[3] > 0.9 && d > lim + 3, h = smreka ? 1.1 + 2.2 * q[4] : 0.45 + 0.95 * q[4] * q[4];
        sadi(x, z, h, h * (smreka ? 0.62 + 0.18 * q[5] : 1.3 + 0.9 * q[5]), smreka, q[1], q[2], q[5]);
        if (!smreka && q[5] > 0.45) sadi(x + (q[4] - 0.5) * 3.4, z + (q[0] - 0.5) * 3.4, h * 0.72, h * 1.15, false, q[2], q[4], q[1]);   // (a smaller one beside it)
      }
      B.addTo(o.root, true); S.addTo(o.root, true); return n;
    }
    /* ---- no boulders on the meadows: the shared planting strews some over every grassland, but on the photographs of the saddle and of the ridge (docs/zasluge/sipka.md)
       the grass bears shrubs and flowers, no blocks of stone. Taken out of their instances (only a look: nothing was ever stopped by them) ---- */
    function balvani(o) {
      const g = API.ownRnd(() => API.btPlantGeo(2)), P = g.attributes.position, same = (q) => { const p = q.attributes.position; if (p.count !== P.count) return false; for (let k = 0; k < 24; k++) if (p.array[k] !== P.array[k]) return false; return true; }, out = []; let n = 0;
      o.root.traverse((q) => {
        if (!q.isInstancedMesh || !same(q.geometry)) return;
        const m = q.instanceMatrix.array, c = q.instanceColor && q.instanceColor.array; let k = 0;
        for (let i = 0; i < q.count; i++) {
          if (API.vrLC(m[i * 16 + 12] + q.position.x, m[i * 16 + 14] + q.position.z) === 0) { n++; continue; }
          if (k !== i) { m.copyWithin(k * 16, i * 16, i * 16 + 16); if (c) c.copyWithin(k * 3, i * 3, i * 3 + 3); } k++;
        }
        q.count = k; if (!k) out.push(q);
      });
      for (const q of out) q.visible = false; g.dispose(); return n;
    }
    /* ---- the blocks that stay (at the foot of the cuts; the car's soft limit goes round them, so not one is moved): the shared boulder is widest half-way up and hangs over the
       lower side of a slope, a lens above the grass. Here its foot spreads and goes down into the ground on every side, the soil's colour creeping up it. The boulders are found in
       the batches by the order of their 33 faces and the three shades of their one colour (lower faces 0.84, upper 0.98, top 1.1); not a vertex more ---- */
    function bloki(scen) {
      const KAMEN = 2, cg = tla(), near = (a, b) => Math.abs(a - b) < 1e-5, SOIL = [0.35, 0.34, 0.22]; let n = 0;
      for (const { P, N, C, A } of scen.map.values()) if (!A) for (let i = 0; i + 297 <= P.length; i += 9) {
        let ok = true; for (let q = 0; q < 3 && ok; q++) { const b = C[i + q] / 0.84; ok = near(C[i + 18 + q], b * 0.98) && near(C[i + 36 + q], b * 0.84) && near(C[i + 252 + q], b * 1.1); } if (!ok) continue;
        let x = 0, z = 0; for (let k = 0; k < 7; k++) for (let v = 0; v < 6; v++) { x += P[i + k * 36 + v * 3] / 42; z += P[i + k * 36 + v * 3 + 2] / 42; }
        for (let k = 0; k < 7; k++) {
          const a = i + k * 36, up = (j) => { for (let u = a + 18; u < a + 36; u += 3) if (P[u] === P[j] && P[u + 1] === P[j + 1] && P[u + 2] === P[j + 2]) return true; return false; }, foot = [];
          for (let j = a; j < a + 18; j += 3) if (!up(j)) foot.push(j);
          for (const j of foot) {
            const dx = P[j] - x, dz = P[j + 2] - z, f = API.vrDist(x + dx * 1.4, z + dz * 1.4) < 0.5 ? 1.12 : 1.4; P[j] = x + dx * f; P[j + 2] = z + dz * f; P[j + 1] = Math.min(P[j + 1], cg(P[j], P[j + 2]) - 0.12);
            for (let q = 0; q < 3; q++) C[j + q] = lerp(C[j + q], SOIL[q], 0.6);
          }
          for (let t = a; t < a + 18; t += 9) {
            const ux = P[t + 3] - P[t], uy = P[t + 4] - P[t + 1], uz = P[t + 5] - P[t + 2], vx = P[t + 6] - P[t], vy = P[t + 7] - P[t + 1], vz = P[t + 8] - P[t + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz) || 1;
            for (let v = 0; v < 9; v += 3) { N[t + v] = nx / l; N[t + v + 1] = ny / l; N[t + v + 2] = nz / l; }
          }
        }
        let lo = 1e9, hi = -1e9, w = 0; for (let j = i; j < i + 297; j += 3) { lo = Math.min(lo, P[j + 1]); hi = Math.max(hi, P[j + 1]); w = Math.max(w, Math.hypot(P[j] - x, P[j + 2] - z)); }
        const ym = lerp(lo, hi, 0.35), hh = Math.max(0.2, hi - ym);
        for (let j = i; j < i + 297; j += 3) {   // (worn, not cut: each corner's light half the face's, half a round stone's, a little towards the sky, so its shaded side is stone too, not a black hole; the stone's own blotches)
          let a = (P[j] - x) / w, b = (P[j + 1] - ym) / hh, c = (P[j + 2] - z) / w; const r = Math.hypot(a, b, c) || 1; a = N[j] * 0.55 + a / r * 0.45; b = N[j + 1] * 0.55 + b / r * 0.45 + 0.42; c = N[j + 2] * 0.55 + c / r * 0.45;
          const l = Math.hypot(a, b, c) || 1, m = 0.84 + 0.32 * vn(P[j] * 1.7 + P[j + 1], P[j + 2] * 1.7 - P[j + 1]); const e = l * KAMEN; N[j] = a / e; N[j + 1] = b / e; N[j + 2] = c / e; for (let q = 0; q < 3; q++) C[j + q] *= m;
        }
        n++; i += 288;
      }
      return n;
    }
    /* ---- the blocks from close up (28. 12. 2026): bare facets of one grey read as plaster. The rock's own face, laid on each facet from the side it looks to: grain and bedding, cracks, pale
       lichen, moss on what lies level. The blocks share one material and one batch with all that stands by the road, so bloki() marks them by normals half as long (the light
       makes them whole again): no batch and no call more, one comparison for everything else ---- */
    function skalPic(S) {   // r: grain and bedding (2.6 m to the tile), g: cracks, b: noise
      const R = rng(LOOK.seed + 233), k = S / 256, a = platno(S, 0.5), c = platno(S, 1);
      for (let q = 0; q < 70; q++) { const y = R() * S, x = R() * S, l = (30 + 90 * R()) * k; a.bilka(x, y, x + l / 2, y + (R() - 0.5) * 9 * k, x + l, y + (R() - 0.5) * 7 * k, (1 + 5 * R() * R()) * k, 0.3 + 0.42 * R()); }
      for (let q = 0; q < 1500; q++) { const e = (0.7 + 2.6 * R() * R()) * k; a.pega(R() * S, R() * S, e, e * (0.5 + 0.5 * R()), R() * 3.14, 0.2 + 0.62 * R()); }
      for (let q = 0; q < 9; q++) { let x = R() * S, y = R() * S, d = R() < 0.6 ? (R() - 0.5) * 0.6 : 1.2 + R() * 0.7; for (let j = 0, n = 4 + R() * 6; j < n; j++) { const l = (9 + 16 * R()) * k, x1 = x + Math.cos(d) * l, y1 = y + Math.sin(d) * l; c.bilka(x, y, (x + x1) / 2, (y + y1) / 2 + (R() - 0.5) * 4 * k, x1, y1, (0.9 + 1.5 * R()) * k, 0.12 + 0.3 * R()); x = x1; y = y1; d += (R() - 0.5) * 1.1; } }
      return tex3(S, a.o, c.o, noiseTile(S, R, [[4, 1], [9, 0.8], [21, 0.7], [47, 0.4]]));
    }
    function skale(m, out) {
      if (!m) return; const P = skalPic(LOD.tier === 0 ? 128 : 256), prev = m.onBeforeCompile, key = m.customProgramCacheKey() + '|sipkaSkale'; P.t.anisotropy = 4; if (out.ownTex) out.ownTex.push(P.t); m.extensions = Object.assign({}, m.extensions, { derivatives: true });
      m.onBeforeCompile = (sh, q) => { if (prev) prev.call(m, sh, q); sh.uniforms.skR = { value: P.t };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vSkR;').replace('#include <project_vertex>', '#include <project_vertex>\n{ float l = dot( normal, normal ); vSkR = vec4( position, step( 0.1, l ) * step( l, 0.5 ) ); }');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skR; varying vec4 vSkR;').replace('#include <color_fragment>', ['#include <color_fragment>', '{',   // (the side it is laid on from: before the condition, as above)
          '  vec3 sn = cross( dFdx( vSkR.xyz ), dFdy( vSkR.xyz ) ); sn = abs( sn ) / max( length( sn ), 1e-9 ); vec2 su = sn.y > max( sn.x, sn.z ) ? vSkR.xz : sn.x > sn.z ? vSkR.zy : vSkR.xy;', '  if ( vSkR.w > 0.99 ) {',
          '  vec3 s1 = texture2D( skR, su * 0.38 ).rgb; vec2 s2 = texture2D( skR, su.yx * 0.13 + 0.41 ).gb; float li = smoothstep( 0.54, 0.66, 0.6 * s2.y + 0.4 * s1.b );',
          '  diffuseColor.rgb *= ( 0.42 + 1.1 * s1.r ) * ( 0.35 + 0.65 * s1.g ) * ( 0.55 + 0.45 * s2.x ) * ( 0.8 + 0.4 * s1.b );',
          '  diffuseColor.rgb = mix( diffuseColor.rgb, ( 0.5 + s1.r ) * mix( vec3( 0.52, 0.52, 0.42 ), vec3( 0.29, 0.32, 0.17 ), smoothstep( 0.6, 0.9, sn.y ) ) * dot( vColor, vec3( 0.45 ) ) * 1.45, 0.62 * li ); }', '}'].join('\n')); };
      m.customProgramCacheKey = () => key; m.needsUpdate = true;
    }
    const trees = () => { const f = LOD.tier === 0 ? 0 : 1; return [beech(0), lone(), beech(f), bush(0), spruce()]; };   // (the kinds own .. own + 4 of LOOK.tree)
    const byRoad = (x, z) => API.vrDist(x, z) < 11;
  // asphalt worn by the weather, seamless. r: the stone in it (2 m to the tile), g: cracks, mended places and their tarred seams (read ~9 m to the tile), b: noise
  function asfPic(S) {
    const R = rng(LOOK.seed + 211), k = S / 512, a = platno(S, 0.42), c = platno(S, 0.62);
    for (let q = 0; q < 6400; q++) { const r = (0.9 + 1.7 * R() * R()) * Math.max(0.7, k), v = R(); a.pega(R() * S, R() * S, r, r * (0.55 + 0.45 * R()), R() * 3.14, v < 0.3 ? 0.14 + 0.2 * R() : 0.5 + 0.45 * R()); }
    for (let q = 0; q < 5; q++) {   // (mended places, a tarred seam round each)
      const x = R() * S, y = R() * S, w = (40 + 90 * R()) * k, h = (30 + 60 * R()) * k, v = 0.55 + 0.13 * R(), e = 0.5, t = Math.max(0.7, 1.3 * k);
      for (let j = 0; j < h; j++) c.bilka(x, y + j, x + w / 2, y + j, x + w, y + j, 1.3, v);
      c.bilka(x, y, x + w / 2, y + 1, x + w, y, t, e); c.bilka(x, y + h, x + w / 2, y + h - 1, x + w, y + h, t, e); c.bilka(x, y, x + 1, y + h / 2, x, y + h, t, e); c.bilka(x + w, y, x + w - 1, y + h / 2, x + w, y + h, t, e);
    }
    const crack = (x, y, d, n, w) => { for (let q = 0; q < n; q++) {
      const l = (14 + 22 * R()) * k, x1 = x + Math.cos(d) * l, y1 = y + Math.sin(d) * l, b = (R() - 0.5) * 9 * k; c.bilka(x, y, (x + x1) / 2 - Math.sin(d) * b, (y + y1) / 2 + Math.cos(d) * b, x1, y1, w, 0.32 + 0.12 * R()); x = x1; y = y1; d += (R() - 0.5) * 1.1;
      if (n > 5 && R() < 0.3) crack(x, y, d + (R() < 0.5 ? 1 : -1) * (0.7 + 0.6 * R()), 2 + Math.floor(R() * 4), w * 0.75);
    } };
    for (let q = 0; q < 4; q++) crack(R() * S, R() * S, R() * TAU, 7 + Math.floor(R() * 7), Math.max(0.7, 1.1 * k));
    return tex3(S, a.o, c.o, noiseTile(S, R, [[4, 1], [9, 0.6], [24, 0.35], [70, 0.2]]));
  }
  // the car parks' material: that asphalt, its colour the vertices' own; towards the outer edge (attribute skE: metres from there) dust and grit lie on it and the ground comes in, in a ragged line
  function asfalt(out) {
    const P = asfPic(LOD.tier === 0 ? 256 : 512), f3 = (v) => v.toFixed(3), [mA, mC] = P.mean, mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); if (out.ownTex) out.ownTex.push(P.t);
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.skP = { value: P.t }; const V = 'varying vec3 vSkP;\nvarying float vSkE;\n';
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float skE;\n' + V).replace('#include <project_vertex>', '#include <project_vertex>\nvSkP = position; vSkE = skE;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skP;\n' + V).replace('#include <color_fragment>', ['#include <color_fragment>', '#ifdef USE_COLOR', '{',
        '  vec2 pp = vSkP.xz; vec3 p1 = texture2D( skP, pp * 0.5 ).rgb, p2 = texture2D( skP, vec2( pp.y, -pp.x ) * 0.113 + 0.31 ).rgb; float pw = texture2D( skP, pp * 0.019 + 0.17 ).b;',
        '  float pe = vSkE + 1.3 * ( p2.b - 0.5 ) + 0.5 * ( p1.b - 0.5 ); if ( pe < 0.06 ) discard;',
        '  vec3 pA = vColor * ( 0.45 + 0.55 * p1.r / ' + f3(mA) + ' ) * clamp( p2.g / ' + f3(mC) + ', 0.5, 1.15 ) * ( 0.82 + 0.34 * pw ) * ( 0.88 + 0.24 * p2.b );',
        '  vec3 pG = mix( vec3( 0.52, 0.47, 0.37 ), vColor, smoothstep( 0.48, 0.58, vColor.b ) ) * ( 0.3 + 0.7 * p1.r / ' + f3(mA) + ' );',   // (in winter the snow on it)
        '  diffuseColor.rgb = diffuse * mix( pA, pG, 0.85 * smoothstep( 1.6, 0.1, pe ) );',
        '}', '#endif'].join('\n'));
    };
    mat.customProgramCacheKey = () => 'sipkaAsfalt'; return mat;
  }
  /* masonry of pale stone, 3.5 m to the tile (the shared walls' own UVs), seamless: on the photographs in docs/zasluge/sipka.md every wall at the pass and at the monument is white to
     pale grey (which stone it is no source says). Rough blocks in courses, joints a little darker, the upper edge lit, the foot in shade, a little lichen */
  // (a pale wall in shade still takes the light the ground and the road throw back at it: the ambient part of the light, so it follows the time of day)
  const odboj = (mat) => {
    const low = LOD.tier === 0;
    mat.onBeforeCompile = (sh) => { top(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <lightmap_fragment>', '#include <lightmap_fragment>\n  \n  #if NUM_DIR_LIGHTS > 0\n  reflectedLight.indirectDiffuse *= mix( vec3( 1.4, 1.22, 1.2 ), mix( vec3( 1.95, 1.7, 1.9 ), vec3( 2.3, 2.0, 1.94 ), skTop ), smoothstep( 0.45, 0.9, directionalLights[ 0 ].color.g ) );\n  #endif');
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSkZ;').replace('#include <project_vertex>', '#include <project_vertex>\nvSkZ = normal.y;');   // (in winter snow on every tread and coping)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSkZ;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.8, 0.83, 0.87 ), ( 1.0 - skTop ) * smoothstep( 0.6, 0.9, vSkZ ) * 0.82 );');
      if (!low) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', ['#include <map_fragment>',   // (weather: broad paler and darker areas, the wet's streaks down the face, a little moss where it is dark: one wall is not one pattern)
        '{ float zp = texture2D( map, vUv * vec2( 0.17, 0.11 ) + 0.31, 3.0 ).g, zs = texture2D( map, vUv * vec2( 0.83, 0.045 ) + 0.13, 2.0 ).g, zk = clamp( ( 0.6 * zp + 0.4 * zs - 0.36 ) * 5.0, 0.0, 1.0 );',
        '  diffuseColor.rgb *= mix( 0.72, 1.1, zk ); diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.9, 0.93, 0.74 ), 0.35 * ( 1.0 - smoothstep( 0.05, 0.5, zk ) ) ); }'].join('\n')); };
    mat.customProgramCacheKey = () => 'sipkaZid|' + low; return mat;
  };
  const platnoC = (W, H, col) => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, W, H); return [c, x]; };
  const tekstura = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  function zidPic(S) {   // rubble (28. 12. 2026): blocks of every size in rough courses, a big one here and there through two of them, small stones wedged between; each its own grey, hewn, not a brick's face
    const R = rng(LOOK.seed + 223), [c, x] = platnoC(S, S, '#625c50'), k = S / 512, N = 9, C = 10, U = S / C, G = [], hs = [0]; let tot = 0;
    for (let q = 0; q < N; q++) { tot += 0.7 + 0.65 * R(); hs.push(tot); } const yy = (j) => hs[j % N] / tot * S + (j >= N ? S : 0), jx = []; for (let q = 0; q < (N + 1) * C; q++) jx.push((R() - 0.5) * 0.5 * U);
    for (let j = 0; j < N; j++) for (let i = 0; i < C; i++) { if (G[j * C + i]) continue; let w = 1; const r = R(), free = (n) => i + n <= C && [...Array(n).keys()].every(q => !G[j * C + i + q]), h = r < 0.2 && j + 1 < N && free(2) && !G[(j + 1) * C + i] && !G[(j + 1) * C + i + 1] ? 2 : 1; w = h === 2 ? 2 : r < 0.72 && free(2) ? (r > 0.6 && free(3) ? 3 : 2) : 1;
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) G[(j + b) * C + i + a] = 1;
      const jo = (a, b) => jx[(b % N) * C + (a % C)], x0 = i * U, x1 = (i + w) * U, y0 = yy(j), y1 = yy(j + h), g = (1.6 + 1.8 * R()) * k, m = (h === 1 ? 1 : 0.8), L = 118 + 82 * R(), wm = 16 * R() - 4, u0 = x0 + jo(i, j) * m, u1 = x1 + jo(i + w, j) * m, f = () => R() * 7 * k;
      const T1 = [[u0 + g + f(), y0 + g], [(u0 + u1) / 2, y0 + g + f() * 0.5], [u1 - g - f(), y0 + g + f() * 0.3], [u1 - g, y0 + g + f()], [u1 - g - f() * 0.5, (y0 + y1) / 2], [u1 - g, y1 - g - f()], [u1 - g - f(), y1 - g], [(u0 + u1) / 2, y1 - g - f() * 0.5], [u0 + g + f(), y1 - g], [u0 + g, y1 - g - f()], [u0 + g + f() * 0.5, (y0 + y1) / 2], [u0 + g, y0 + g + f()]];
      const d = []; for (let q = 0; q < 14 * w * h; q++) d.push([R() < 0.52 ? `rgba(52,46,36,${(0.08 + 0.12 * R()).toFixed(3)})` : `rgba(255,251,238,${(0.07 + 0.13 * R()).toFixed(3)})`, u0 + R() * (u1 - u0), y0 + R() * (y1 - y0), (2 + 11 * R()) * k, (1.5 + 5 * R()) * k, (R() - 0.5) * 1.2]); const li = R() < 0.3 ? [u0 + R() * (u1 - u0), y0 + R() * (y1 - y0), (6 + 12 * R()) * k] : null;
      for (const ox of [-S, 0, S]) { if (u1 + ox < 0 || u0 + ox > S) continue; x.save(); x.translate(ox, 0); x.beginPath(); T1.forEach((p, q) => q ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath();
        x.fillStyle = `rgb(${Math.round(L + wm)},${Math.round(L + wm * 0.45)},${Math.round(L - wm * 0.8 - 5)})`; x.fill(); x.clip();
        for (const [cl, a, b, r1, r2, t] of d) { x.fillStyle = cl; x.beginPath(); x.ellipse(a, b, r1, r2, t, 0, TAU); x.fill(); }
        if (li) { x.fillStyle = 'rgba(150,152,108,0.42)'; x.beginPath(); x.ellipse(li[0], li[1], li[2], li[2] * 0.7, 0.5, 0, TAU); x.fill(); }
        x.lineWidth = 7 * k; x.strokeStyle = 'rgba(40,35,27,0.34)'; x.beginPath(); for (const q of [3, 4, 5, 6, 7, 8]) q === 3 ? x.moveTo(T1[q][0], T1[q][1]) : x.lineTo(T1[q][0], T1[q][1]); x.stroke();   // (each stone stands out: its lower and one side dark, its upper edge lit)
        x.strokeStyle = 'rgba(255,252,242,0.36)'; x.lineWidth = 5 * k; x.beginPath(); for (const q of [10, 11, 0, 1, 2]) q === 10 ? x.moveTo(T1[q][0], T1[q][1]) : x.lineTo(T1[q][0], T1[q][1]); x.stroke(); x.restore(); }
      if (R() < 0.35) { const a = (4 + 5 * R()) * k, v = Math.round(110 + 50 * R()); x.fillStyle = `rgb(${v + 6},${v},${v - 10})`; x.beginPath(); x.ellipse(clamp(u0, a, S - a), clamp(y0, a, S - a), a, a * 0.7, R() * 3, 0, TAU); x.fill(); }   // (a small stone wedged in)
    }
    return tekstura(c);
  }
  /* the setts of the car park by the saddle (OpenStreetMap: surface=sett; how they are laid is a GUESS): 4 m to the tile, cubes of about 11 cm in rows, not two the same, sand and a little moss in the joints; farther
     across (above the lowest tier) worn paler, damp and dusty in patches, so the square is no printed pattern */
  function sett(out) {
    const low = LOD.tier === 0, S = low ? 256 : 512, R = rng(LOOK.seed + 229), [c, x] = platnoC(S, S, '#4e4a40'), k = S / 512, N = low ? 24 : 36, W = noiseTile(64, R, [[3, 1], [7, 0.8], [15, 0.5]]), h = S / N;
    for (let j = 0; j < N; j++) { const n = N - 2 + Math.floor(R() * 4), ws = []; let t = 0, px = R() * h; for (let q = 0; q < n; q++) { ws.push(0.75 + 0.5 * R()); t += ws[q]; }
      for (const w1 of ws) { const w = w1 / t * S, m = W[Math.min(63, Math.floor((j + 0.5) / N * 64)) * 64 + Math.floor((px % S) / S * 64)], L = (90 + 58 * R()) * (0.95 + 0.1 * m), v = R(), a = v < 0.14 ? 12 : v > 0.9 ? -9 : 2, g = (0.7 + 0.8 * R()) * k, y = j * h + g + (R() - 0.5) * 1.2 * k;
        for (const ox of [0, -S]) { const X = px + ox + g; if (X > S || X + w < 0) continue; const e = 2.2 * k, w0 = w - 2 * g, h0 = h - 2 * g;
          x.fillStyle = `rgb(${Math.round(L + a)},${Math.round(L + a * 0.4)},${Math.round(L - a * 0.7)})`; x.beginPath(); x.moveTo(X + e, y); x.lineTo(X + w0 - e, y); x.lineTo(X + w0, y + e); x.lineTo(X + w0, y + h0 - e); x.lineTo(X + w0 - e, y + h0); x.lineTo(X + e, y + h0); x.lineTo(X, y + h0 - e); x.lineTo(X, y + e); x.closePath(); x.fill();
          x.fillStyle = 'rgba(255,252,240,0.2)'; x.fillRect(X + e, y, w0 - 2 * e, 2 * k); x.fillStyle = 'rgba(30,27,20,0.22)'; x.fillRect(X + e, y + h0 - 2.4 * k, w0 - 2 * e, 2.4 * k); }
        px = (px + w) % S; }
    }
    for (let q = 0; q < 260; q++) { const a = R() * S, b = R() * S, m = W[Math.floor(b / S * 64) * 64 + Math.floor(a / S * 64)]; if (m > 0.6) continue; x.fillStyle = R() < 0.4 ? 'rgba(88,92,52,0.2)' : 'rgba(150,136,104,0.18)'; x.beginPath(); x.ellipse(a, b, (3 + 9 * R()) * k, (2 + 4 * R()) * k, 0, 0, TAU); x.fill(); }
    const t = tekstura(c); t.repeat.set(0.5, 0.5); if (out.ownTex) out.ownTex.push(t); const mat = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
    if (!low) { const Z = tex3(128, noiseTile(128, R, [[4, 1], [9, 0.8], [21, 0.6], [47, 0.4]]), noiseTile(128, R, [[6, 1], [17, 0.6], [40, 0.4]]), new Float32Array(16384)).t; if (out.ownTex) out.ownTex.push(Z);   // (30 m to the tile)
      mat.onBeforeCompile = (sh) => { top(sh); SIVO(sh, 1); sh.uniforms.skZ = { value: Z }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D skZ;').replace('#include <map_fragment>', ['#include <map_fragment>',
        '{ vec2 z = texture2D( skZ, vUv * 0.1333 ).rg; diffuseColor.rgb *= mix( vec3( 0.82, 0.83, 0.79 ), vec3( 1.14, 1.12, 1.07 ), smoothstep( 0.2, 0.75, z.r ) );',   // (damp and paler, worn)
        '  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.5, 0.46, 0.36 ) * ( 0.45 + diffuseColor.g ), 0.6 * smoothstep( 0.6, 0.85, z.g ) ); }'].join('\n')); }; mat.customProgramCacheKey = () => 'sipkaKocka'; }   // (sand blown over it)
    return mat;
  }
  const zid = (out) => { const t = zidPic(LOD.tier === 0 ? 256 : 512); if (out.ownTex) out.ownTex.push(t); return t; };
  // a batch of boxes takes the masonry by where it stands: a level face from above, an upright one along it and up
  function vzorec(geo) { const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv; for (let q = 0; q < p.count; q++) { const up = Math.abs(n.getY(q)) > 0.7, x = p.getX(q), z = p.getZ(q); u.setXY(q, (up ? x : x * n.getZ(q) - z * n.getX(q)) / 3.5, (up ? z : p.getY(q)) / 3.5); } u.needsUpdate = true; }

  /* ---- the kerb of the summit road: on the photograph from the top of the monument (docs/zasluge/sipka.md, »Пътят към Шипка«) a low row of pale stones runs along both edges of the
     asphalt through all its bends. Here from the old road's beginning (km 3.64) to the end, 26 cm wide, its top ~5 cm over the asphalt (a GUESS by eye), a stone missing here and there;
     to be looked at only: no car feels it. Left out where a car park or a side road opens ---- */
  function robPic(S) {   // eight stones to 7.2 m; up the picture: the face to the road, the top, the back
    const H = S / 8, R = rng(LOOK.seed + 227), k = S / 512, [c, x] = platnoC(S, H, '#6d685c'), ws = []; let tw = 0, px = 0; for (let q = 0; q < 8; q++) { ws.push(0.8 + 0.4 * R()); tw += ws[q]; }
    for (const w1 of ws) { const w = w1 / tw * S, L = 128 + 58 * R(), wm = 10 * R(); x.fillStyle = `rgb(${Math.round(L + wm)},${Math.round(L + wm * 0.5)},${Math.round(L - wm)})`; x.fillRect(px + 1.4 * k, 0, w - 2.8 * k, H);
      for (let q = 0; q < 9; q++) { x.fillStyle = R() < 0.55 ? 'rgba(70,62,48,0.13)' : 'rgba(255,253,244,0.16)'; x.beginPath(); x.ellipse(px + w * (0.12 + 0.76 * R()), R() * H, (3 + 9 * R()) * k, (2 + 5 * R()) * k, R() * 3, 0, TAU); x.fill(); }
      if (R() < 0.6) { x.fillStyle = 'rgba(80,72,58,0.6)'; x.beginPath(); x.ellipse(px + (R() < 0.5 ? 0 : w), H * 0.68, (3 + 5 * R()) * k, (3 + 4 * R()) * k, 0, 0, TAU); x.fill(); } px += w; }   // (a corner knocked off)
    x.fillStyle = 'rgba(64,58,46,0.34)'; x.fillRect(0, H * 0.84, S, H * 0.16); x.fillStyle = 'rgba(64,58,46,0.2)'; x.fillRect(0, H * 0.72, S, H * 0.12); x.fillStyle = 'rgba(74,72,46,0.4)'; x.fillRect(0, 0, S, H * 0.2);   // (dirt at the foot of the face; grass and earth over the back)
    return tekstura(c);
  }
  function robnik({ out, addM, excluded, sStart }) {
    const t = robPic(LOD.tier === 0 ? 256 : 512), mat = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }), w = T.w, i0 = Math.round((sStart + 3646) / T.ds), i1 = T.N - 2, U = T.ds / 7.2; if (out.ownTex) out.ownTex.push(t); let n = 0;
    for (let a = i0; a < i1; a += 60) { const g = new World.GB(true), b = Math.min(i1, a + 60);
      for (const sd of [-1, 1]) {
        const ok = (i) => i >= i0 && i <= i1 && hash(i, 77 + sd) > 0.035 && !excluded(T.px[i] + T.nx[i] * sd * (w + 1.2), T.pz[i] + T.nz[i] * sd * (w + 1.2)), at = (i, o, y) => [T.px[i] + T.nx[i] * sd * (w + o), T.hy[i] + y, T.pz[i] + T.nz[i] * sd * (w + o)];
        const vr = (i) => 0.072 + 0.016 * hash(i, 91 + sd), ton = (i) => { const v = 0.93 + 0.12 * hash(i, 53 + sd); return [v, v * 0.99, v * 0.96]; };
        for (let i = a; i < b; i++) { const j = i + 1; if (!ok(i) || !ok(j)) continue; const h0 = vr(i), h1 = vr(j), c0 = ton(i), c1 = ton(j), inn = at(i, 0.15, -1), u0 = i * U, u1 = u0 + U;
          const q = (o0, y0, y1, v0, o1, y2, y3, v1) => g.quadO(at(i, o0, y0), at(j, o0, y1), at(j, o1, y3), at(i, o1, y2), null, inn, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], [c0, c1, c1, c0]);
          q(0.02, 0, 0, 0.02, 0.035, h0, h1, 0.3); q(0.035, h0, h1, 0.3, 0.26, h0 - 0.006, h1 - 0.006, 0.78); q(0.26, h0 - 0.006, h1 - 0.006, 0.78, 0.3, -0.12, -0.12, 0.98);
          for (const [m, e] of [[i, i - 1], [j, j + 1]]) if (!ok(e)) { const hh = vr(m); g.quadO(at(m, 0.02, 0), at(m, 0.035, hh), at(m, 0.26, hh - 0.006), at(m, 0.3, -0.12), null, m === i ? at(j, 0.15, 0) : at(i, 0.15, 0), [[0.01, 0.05], [0.01, 0.3], [0.03, 0.7], [0.03, 0.95]], [c0, c0, c0, c0]); }
          n++; }
      }
      addM(g, mat, false); }
    return n * T.ds;
  }

    return { gcol, ground, crowns, sence: (out) => { const f = senceN; senceN = null; if (f) API.ownRnd(() => f(out)); }, senceSledi, tufts, grmicje, balvani, bloki, skale, sett, nebo, trees, byRoad, asfalt, zid, odboj, vzorec, robnik, vn, tla, blizu, odRoba, vrh };
  })();

  /* ---- the ridge on foot: the paths and the stone stairs that leave the road (OpenStreetMap, ODbL 1.0: highway=path, track with width=1, steps), each cut
     off ~65 m from the road (the stairs 140 m), the map board on the saddle and the guidepost (tourism=information). The line and the width of 1 m are
     OpenStreetMap's; how worn they are, the width of the stairs (2.4 m) and the look of the board and the post are ESTIMATES. No text, no name on either;
     on the post the mark of the route Kom - Emine that runs here (osmc:symbol, a red bar on white). Only a look: nothing here stops a car ---- */
  const POTI = (() => {
    let T = null, LOD = null; API.sync.push(() => { ({ LOD, T } = API); meshi = []; });   // (meshi holds the whole world it is from: not through the other tracks)
    const POT = [
      [844356105, [[1229.3, 2308.5], [1218, 2316.5], [1208.6, 2319.6], [1174.7, 2340.5], [1147.1, 2364.5], [1135.6, 2375.4], [1118, 2392.4], [1095.7, 2413.2], [1076.5, 2431.1], [1066, 2440.3], [1053.6, 2450.1], [1044.8, 2454.4], [1012.1, 2459.9], [996.6, 2464.8], [967.3, 2479.3], [952.8, 2483.9]]],
      [30089946, [[1234.9, 2301], [1243.9, 2301.1], [1251.9, 2298.3], [1259, 2291.3], [1263.4, 2290.8], [1307.1, 2300.7]]],
      [1257335300, [[1234.9, 2301], [1236.3, 2307.2], [1235.1, 2314.2], [1219.2, 2368.9], [1217.6, 2372.8]]],
      [1090639097, [[925.7, 2409.6], [901.4, 2402.7], [890.8, 2400.3]]],
      [75909814, [[945.2, 2485.7], [957, 2498.5], [969, 2508.8], [974.5, 2515.6], [976, 2520.5], [975.9, 2526.3], [973.5, 2533.5], [973.6, 2538.4], [974.5, 2543]]],
      [1257335302, [[925.2, 2485.5], [917.6, 2479], [908.7, 2473.7], [899.3, 2470.7]]],
      [793235162, [[945.5, 1276.4], [970.9, 1240.6], [998, 1241.1], [1010.8, 1229.3]]],
      [793235165, [[954.3, 1291.7], [934.3, 1298.2], [916.5, 1298.2], [890.4, 1310]]],
      [750316342, [[913.3, 2360.4], [901.4, 2402.7], [891, 2442.1], [893.4, 2444.5]]],
    ];
    const STOPNICE = [[82651302, [[744.2, 1930.6], [740.4, 1940.6], [744.7, 1954.8], [759, 2004.8], [783.6, 2090.8]]], [82651302, [[819.9, 2220.2], [827.6, 2247.6], [855.9, 2350.4], [859.1, 2352.2]]]];
    const KONEC = new Set([30089946, 1257335300, 75909814, 793235162, 793235165]);   // (their lines go on, cut off here)
    const TABLA = [736.4, 1891.9], KAZIPOT = [1282.4, 2293.0], BLIZU = 62, KORAK = 0.72, SIR = 2.4;   // (BLIZU: so near the road the stairs are built step by step, past it a drawn strip)
    const hod = (p, d, f) => {   // (along a line in even strides of about d: f(x, z, the direction, metres from its beginning, its length))
      const L = []; let len = 0; for (let k = 0; k + 1 < p.length; k++) { const l = Math.hypot(p[k + 1][0] - p[k][0], p[k + 1][1] - p[k][1]); L.push([p[k], p[k + 1], len, l]); len += l; }
      const m = Math.max(1, Math.round(len / d)); for (let q = 0, k = 0; q <= m; q++) { const s = len * q / m; while (k < L.length - 1 && s > L[k][2] + L[k][3]) k++; const [a, b, s0, l] = L[k], t = (s - s0) / l; f(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l, s, len); }
    };
    // nothing grows on them (circles kept apart, sc, as the car parks')
    function pre(exclPush) {
      for (const [, p] of POT) hod(p, 1.4, (x, z) => { exclPush(x, z, 1.15).sc = 1; });
      for (const [, p] of STOPNICE) hod(p, 2, (x, z) => { exclPush(x, z, 1.9).sc = 1; });
      exclPush(TABLA[0], TABLA[1], 1.6).sc = 1; exclPush(KAZIPOT[0], KAZIPOT[1], 1.2).sc = 1;
    }
    // the picture, across a path its u, 4 m of it its v; the left half trodden earth with small stones, its edges eaten by the grass, the right half the stairs from afar
    function slika(S) {
      const R = rng(LOOK.seed + 331), c = document.createElement('canvas'); c.width = S; c.height = S; const x = c.getContext('2d'), I = x.createImageData(S, S), D = I.data, H = S / 2, n = 16, G = Array.from({ length: n * n }, () => R());
      const at = (u, v, f) => { const a = u * f, b = v * f, i = Math.floor(a), j = Math.floor(b), p = a - i, q = b - j, g = (k, l) => G[((l % f + f) % f % n) * n + (k % n + n) % n]; return (g(i, j) * (1 - p) + g(i + 1, j) * p) * (1 - q) + (g(i, j + 1) * (1 - p) + g(i + 1, j + 1) * p) * q; };
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
        const o = (j * S + i) * 4, v = j / S;
        if (i < H) { const u = (i + 0.5) / H, e = 1 - Math.abs(u - 0.5) * 2, a = at(u, v, 8) * 0.6 + at(u + 0.3, v, 16) * 0.4, t = Math.max(0, Math.min(1, (e - 0.08 - 0.5 * a) / 0.42)), g = 0.8 + 0.22 * at(u, v, 16) + 0.12 * (R() - 0.5) + 0.1 * e, st = R() > 0.985 ? 1.18 : 1;
          D[o] = 214 * g * st; D[o + 1] = 198 * g * st; D[o + 2] = 166 * g * st; D[o + 3] = 235 * t; }
        else { const u = (i - H + 0.5) / H, k = v * 6 % 1, g = (k < 0.16 ? 0.62 : 0.94) * (0.93 + 0.14 * R()) * (0.9 + 0.2 * at(u, v, 16)), t = u < 0.04 || u > 0.96 ? 0 : 1; D[o] = 206 * g; D[o + 1] = 200 * g; D[o + 2] = 186 * g; D[o + 3] = 255 * t; }
      }
      x.putImageData(I, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
    }
    function zgradi(X, G) {   // (G: what VIDEZ knows of the ground: tla, blizu, odRoba, vrh)
      const { scen, kam, out, addM, vp } = X, w = T.w, cg = G.tla(), R = rng(LOOK.seed + 337), sv = new Map(); let m = 0, nSt = 0;
      const top = (x, z) => { const L = G.blizu(x, z, 22), g = cg(x, z); if (!L.length) return [g, 99]; const off = G.odRoba(L, x, z); return [G.vrh(vp, g, x, z), off]; };
      const park = (x, z) => PARKS.some(k => { let c = false; for (let a = 0, b = k.p.length - 1; a < k.p.length; b = a++) { const [xa, za] = k.p[a], [xb, zb] = k.p[b]; if ((za > z) !== (zb > z) && x < xa + (z - za) / (zb - za) * (xb - xa)) c = !c; } return c; });
      const trak = (p, sir, u0, u1, d, ton, izgin) => { let last = -1;
        hod(p, d, (x, z, dx, dz, s, len) => {
          const kos = Math.round(x / 260) + '|' + Math.round(z / 260), [, o0] = top(x, z); if (o0 < -0.3 || park(x, z)) { last = -1; return; }
          let b = sv.get(kos); if (!b) sv.set(kos, b = { P: [], U: [], C: [], I: [] }); if (last >= 0 && last !== kos) last = -1;
          const f = sir > 2 ? 1 : 0.74 + 0.5 * G.vn(x / 7 + 3, z / 7 - 5), a = f * (izgin ? Math.min(1, (len - s) / 9) : 1), k = ton * (0.94 + 0.12 * R()), sr = sir > 2 ? sir : sir * (0.82 + 0.4 * G.vn(x / 5, z / 5 + 11)), q = b.P.length / 3;   // (worn more here, less there; izgin: where the line is cut off it goes out in the grass)
          for (const [e, u] of [[-0.5, u0], [0, (u0 + u1) / 2], [0.5, u1]]) { const px = x - dz * e * sr, pz = z + dx * e * sr, [y, o] = top(px, pz); b.P.push(px, y + 0.045, pz); b.U.push(u, s / 4); b.C.push(k, k * 0.97, k * 0.92, Math.max(0, Math.min(1, (o - 0.3) / 0.5, a))); }
          if (last === kos) { for (const h of [0, 1]) b.I.push(q - 3 + h, q - 2 + h, q + h, q - 2 + h, q + 1 + h, q + h); m += len / Math.max(1, Math.round(len / d)); } last = kos; }); };
      for (const [id, p] of POT) trak(p, 1.7, 0.004, 0.496, 1.2, 0.64, KONEC.has(id));
      for (const [, p] of STOPNICE) {
        // near the road the steps one by one: a level tread over the higher of its two edges, its riser and its sides down into the ground
        const T0 = []; hod(p, KORAK, (x, z, dx, dz) => T0.push([x, z, dx, dz]));
        const blz = T0.map(([x, z]) => G.blizu(x, z, BLIZU).length > 0), stone = [0.92, 0.89, 0.83];
        for (let k = 0; k + 1 < T0.length; k++) { if (!blz[k] || !blz[k + 1]) continue; const [ax, az, dx, dz] = T0[k], [bx, bz] = T0[k + 1], [ya, oa] = top(ax, az), [yb, ob] = top(bx, bz); if (Math.min(oa, ob) < 0.6 || park(ax, az) || park(bx, bz)) continue;
          const h = SIR / 2, L = [], v = 0.93 + 0.12 * R(), c = stone.map(q => q * v), cd = c.map(q => q * 0.72); let y = Math.max(ya, yb) + 0.03;
          for (const [x, z] of [[ax, az], [bx, bz]]) for (const e of [-h, h]) { const px = x - dz * e, pz = z + dx * e, g = top(px, pz)[0]; L.push([px, g, pz]); if (g > y && g < y + 0.25) y = g + 0.02; }
          const P = ([x, , z], q) => [x, q, z], lo = Math.min(L[0][1], L[1][1], L[2][1], L[3][1]) - 0.12, ins = [(ax + bx) / 2, lo - 1, (az + bz) / 2], g = kam(ax, az), uv = [[0, 0], [0, 0], [0, 0], [0, 0]];
          g.quadO(P(L[0], y), P(L[1], y), P(L[3], y), P(L[2], y), c, ins, uv);
          const f = ya < yb ? [L[0], L[1]] : [L[2], L[3]]; g.quadO(P(f[0], y), P(f[1], y), P(f[1], lo), P(f[0], lo), cd, ins, uv);
          for (const [i, j] of [[0, 2], [1, 3]]) g.quadO(P(L[i], y), P(L[j], y), P(L[j], lo), P(L[i], lo), cd, ins, uv);
          nSt++; }
        trak(p, SIR, 0.504, 0.996, 2, 0.74, false); }
      if (sv.size) { const t = slika(LOD.tier === 0 ? 128 : 256), mat = new THREE.MeshLambertMaterial({ map: t, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); out.ownTex.push(t);
        for (const b of sv.values()) { if (!b.I.length) continue; const g = new THREE.BufferGeometry(), N = new Float32Array(b.P.length); for (let q = 1; q < N.length; q += 3) N[q] = 1;
          g.setAttribute('position', new THREE.Float32BufferAttribute(b.P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(b.U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(b.C, 4)); g.setIndex(b.I);
          const q = new THREE.Mesh(g, mat); q.name = 'sipkaPoti'; q.receiveShadow = true; q.matrixAutoUpdate = false; X.root.add(q); meshi.push(q); } }
      // the map board on two posts under a little roof, its face to the road; past the line where a car is stopped (0.9 m from its place in OpenStreetMap)
      const les = [0.42, 0.33, 0.23], lesS = [0.5, 0.41, 0.3];
      { let [x, z] = TABLA; const L = G.blizu(x, z, 30); let i = L[0], bd = 1e9; for (const j of L) { const d = Math.hypot(T.px[j] - x, T.pz[j] - z); if (d < bd) { bd = d; i = j; } }
        const l = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i], sg = l < 0 ? -1 : 1, lim = (sg > 0 ? T.br[i] : T.bl[i]) + 0.35; if (Math.abs(l) < lim) { x += T.nx[i] * sg * (lim - Math.abs(l)); z += T.nz[i] * sg * (lim - Math.abs(l)); }
        const g = scen.get(x, z), y = top(x, z)[0], a = Math.atan2(-T.nx[i] * sg, -T.nz[i] * sg), c = Math.cos(a), s = Math.sin(a), W = (u, v) => [x + u * c + v * s, z - u * s + v * c];
        for (const u of [-0.85, 0.85]) { const [px, pz] = W(u, 0); box(g, px, y - 0.4, pz, 0.12, 2.5, 0.12, -a, les); }
        const at = (u, v, h0, ww, hh, dd, col) => { const [px, pz] = W(u, v); box(g, px, y + h0, pz, ww, hh, dd, -a, col); };
        at(0, 0, 0.85, 1.62, 1.1, 0.06, lesS); at(0, 0.05, 0.92, 1.46, 0.96, 0.03, [0.86, 0.87, 0.8]);
        at(-0.2, 0.075, 1.02, 0.86, 0.72, 0.012, [0.62, 0.72, 0.5]); at(-0.32, 0.085, 1.2, 0.4, 0.3, 0.01, [0.48, 0.62, 0.4]); at(-0.1, 0.09, 1.16, 0.05, 0.5, 0.01, [0.8, 0.42, 0.26]); at(0.5, 0.075, 1.1, 0.34, 0.6, 0.012, [0.74, 0.76, 0.72]);   // (the relief and a road of a map that cannot be read; its key)
        at(0, 0, 2.08, 2.1, 0.08, 0.5, les); st.tabla = [x, z]; }
      { const [x, z] = KAZIPOT, y = cg(x, z), g = scen.get(x, z); cyl(g, x, y - 0.4, z, 0.06, 3.0, 6, les);   // (the guidepost: three plain boards, two along the path, one down the other; the mark under them)
        for (const [a, h, k] of [[-0.18, 2.2, 1], [-0.18, 1.94, -1], [1.35, 1.68, 1]]) { const c = Math.cos(a), s = Math.sin(a); box(g, x + c * k * 0.42, y + h, z - s * k * 0.42, 0.8, 0.18, 0.035, -a, [0.88, 0.78, 0.42]); }
        for (const [h, col] of [[1.32, [0.93, 0.92, 0.88]], [1.24, [0.78, 0.14, 0.12]], [1.16, [0.93, 0.92, 0.88]]]) cyl(g, x, y + h, z, 0.075, 0.08, 6, col);
        st.kazipot = 1; }
      st.poti = Math.round(m); st.stopnice = nSt;
    }
    let meshi = [];
    return { pre, zgradi, reset() { meshi = []; }, zima(out) { const v = out.seasonKey !== 'winter'; for (const q of meshi) q.visible = v; } };
  })();

  // the road and the shadows' plants as they are handed over: accessors that hold nothing of the world (V8 keeps an object's accessors in its shape, and the shape of
  // `out` with the literal in buildPrelaz, shared by all the tracks: a getter closed over `out` kept the whole old world, 80 MB, through the tracks after it)
  const CM = new WeakMap(), SM = new WeakMap(), cesta = (m) => VIDEZ.nebo(m, 1.75, 1.5, 1.15);
  const CESTA = { configurable: true, enumerable: true, get() { return CM.get(this) || null; }, set(m) { CM.set(this, m); cesta(m); cesta(this.asphaltMat); } };
  const SENCE = { configurable: true, enumerable: true, get() { return SM.get(this) || null; }, set(x) { SM.set(this, x); if (x) VIDEZ.sence(this); } };
  let PP = null, st = null;   // (the build's terrain (its noise) and what it planted and built: the tests)
  API.sync.push((other) => { if (other) PP = null; });
  LOOK.pre = ({ P, exclPush }) => {
    PP = P; st = { beech: 0, edge: 0, conifer: 0, towers: 0, parks: 0, walls: [] };
    st.cannons = 0; st.flag = 0; st.steps = 0; st.memorials = 0; st.spring = 0;
    st.poti = 0; st.stopnice = 0; POTI.reset(); POTI.pre(exclPush);
    // (nothing grows or stands on the car parks: their outlines covered with circles on a 5 m grid, kept apart as the side roads' are (sc), so
    //  that what the roadside's random sequences would put there is still drawn, unseen, and nothing after it moves)
    for (const pk of PARKS) { const xs = pk.p.map(q => q[0]), zs = pk.p.map(q => q[1]), ins = (x, z) => { let c = false; for (let a = 0, b = pk.p.length - 1; a < pk.p.length; b = a++) { const [xa, za] = pk.p[a], [xb, zb] = pk.p[b]; if ((za > z) !== (zb > z) && x < xa + (z - za) / (zb - za) * (xb - xa)) c = !c; } return c; };
      for (let x = Math.floor(Math.min(...xs) / 5) * 5 + 2.5; x < Math.max(...xs); x += 5) for (let z = Math.floor(Math.min(...zs) / 5) * 5 + 2.5; z < Math.max(...zs); z += 5) if (ins(x, z)) exclPush(x, z, 3.6).sc = 1; }
    exclPush(TOWER[0], TOWER[1], TW * 0.75 + 3);   // (the summit clear of trees round the tower)
    for (const [cx, cz] of CANNONS) exclPush(cx, cz, 4);
    for (const [mx, mz] of MEMORIALS) exclPush(mx, mz, 3);
    exclPush(FLAG[0], FLAG[1], 3); exclPush(SPRING[0], SPRING[1], 3.5);
    exclPush((STEPS[0][0] + STEPS[1][0]) / 2, (STEPS[0][1] + STEPS[1][1]) / 2, 7);
  };
  LOOK.gcol = VIDEZ.gcol; LOOK.verge = [0.555, 0.505, 0.345, 0.35]; LOOK.shoulderAt = () => 0;   // (grass right up to the asphalt, as in the photograph; the shader draws the dusty, gritty edge)
 
  LOOK.treeGeo = VIDEZ.trees;   // (the kinds own .. own + 4 of LOOK.tree: the forest's beech, one alone in the meadow, the finer beech by the road, a bush, a spruce)

  /* ---- each tree the shared builder plants (its place by the land cover, its random numbers r2..r4): the forest's tall trees (lc 1) are
     beech, about one in seven of them left the shared conifers (the plantings of spruce and pine in patches, a slow noise); on the meadows
     (lc 0) a few lone beeches; the shrubs as the shared builder's ---- */
  LOOK.tree = (x, z, c, sp, hgt, wid, col, r2, r3, r4, own) => {
    const w = VIDEZ.vn(x / 46 + 3, z / 46 + 9);   // (the shade of the leaves changes from patch to patch of the forest, not only from tree to tree)
    if (c === 1 && sp === 0) {
      if (PP && PP.n2(x * 0.4 + 210, z * 0.4 - 90) + (r4 - 0.5) * 0.25 > 0.68) { st.conifer++; const h = Math.max(hgt, 13 + r4 * 9); return [own + 4, h, h * (0.34 + r2 * 0.1), [0.86 + r2 * 0.22, 0.9 + r4 * 0.16, 0.9 + w * 0.2]]; }
      st.beech++; const h = 18 + r4 * 12, v = 0.84 + r4 * 0.24; return [VIDEZ.byRoad(x, z) ? own + 2 : own, h, h * (0.5 + r2 * 0.16), [v * (0.82 + 0.24 * w), v * (0.95 + 0.1 * r2), v * (1.04 - 0.14 * w)]];
    }
    if (c === 0 && r2 < 0.05) { const v = r2 / 0.05; st.edge++; const h = 10 + r4 * 8; return [own + 1, h, h * (0.75 + v * 0.2), [0.9 + v * 0.2, 0.93 + r4 * 0.1, 0.86]]; }
    if (sp === 1 || sp === 2) { const h = sp === 1 ? 0.9 + hgt * 0.85 : 0.6 + hgt * 0.9; return [own + 3, h, h * (1.15 + r2 * 0.75), [0.76 + r4 * 0.2 + w * 0.08, 0.86 + r2 * 0.16, 0.84 + r3 * 0.26]]; }   // (hazel, thorn and young beech in place of the shared builder's dwarf pine and juniper)
    if (sp === 0) return [own + 4, hgt, hgt * (0.34 + r2 * 0.1), [0.86 + r2 * 0.22, 0.9 + r4 * 0.16, 0.9 + w * 0.2]];
    return [sp, hgt, wid, col];
  };

  /* ---- a field gun of the old kind on its two spoked wheels (no maker's mark, no inscription): the wheels octagons, the barrel an
     eight-sided cone on the carriage, its trail to the ground; local +z the muzzle (~200 vertices). It stands on the slope as it lies: the
     ground read under both wheels and under the trail's end, the whole gun leant to that plane ---- */
  function cannon(g, x, z, h, RL) {
    const c = Math.cos(h), s = Math.sin(h), at = (lx, lz) => caGround(x + lx * c - lz * s, z + lx * s + lz * c);
    const yl = at(-0.78, 0), yr = at(0.78, 0), y = (yl + yr) / 2, pr = (yr - yl) / 1.56, pf = (y - at(0, -2.1)) / 2.1;   // (the slope across and along the gun)
    const fl = Math.hypot(1, pf), F3 = [-s / fl, pf / fl, c / fl], k0 = pr * F3[1], q = [c - k0 * F3[0], pr - k0 * F3[1], s - k0 * F3[2]], ql = Math.hypot(...q), R3 = q.map(v => v / ql);
    const U3 = [F3[1] * R3[2] - F3[2] * R3[1], F3[2] * R3[0] - F3[0] * R3[2], F3[0] * R3[1] - F3[1] * R3[0]];
    const W = (lx, ly, lz) => [x + lx * R3[0] + ly * U3[0] + lz * F3[0], y + lx * R3[1] + ly * U3[1] + lz * F3[1], z + lx * R3[2] + ly * U3[2] + lz * F3[2]];
    const bx = (cy, cz, sx, sy, sz, col) => {   // (a box in the gun's own frame: box() keeps to the level)
      const v = []; for (const lz of [cz - sz / 2, cz + sz / 2]) for (const [lx, ly] of [[-sx / 2, cy], [sx / 2, cy], [sx / 2, cy + sy], [-sx / 2, cy + sy]]) v.push(W(lx, ly, lz));
      const inn = W(0, cy + sy / 2, cz);
      for (const [a, b, d, e] of [[1, 2, 6, 5], [0, 4, 7, 3], [3, 7, 6, 2], [0, 1, 5, 4], [4, 5, 6, 7], [1, 0, 3, 2]]) g.quadO(v[a], v[b], v[d], v[e], col, inn);
    };
    const iron = vary([0.27, 0.28, 0.25], RL, 0.03), wood = vary([0.36, 0.29, 0.21], RL, 0.04), dark = [0.1, 0.1, 0.09];
    for (const sx of [-1, 1]) {   // (the wheels: 0.62 m in radius, their faces both ways)
      const lx = sx * 0.78, rim = [];
      for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; rim.push(W(lx, 0.62 + Math.sin(a) * 0.62, Math.cos(a) * 0.62)); }
      const hub = W(lx, 0.62, 0);
      for (let k = 0; k < 8; k++) { const r0 = rim[k], r1 = rim[(k + 1) % 8]; g.triO(hub, r0, r1, wood, W(lx - sx, 0.62, 0)); g.triO(hub, r1, r0, wood, W(lx + sx, 0.62, 0)); }
    }
    bx(0.5, 0, 1.62, 0.12, 0.12, wood);   // (the axle)
    bx(0.02, -1.15, 0.34, 0.5, 1.9, wood);   // (the trail, down to the ground behind)
    bx(0.6, -0.1, 0.56, 0.3, 1.2, wood);   // (the cheeks under the barrel)
    const ring = (lz, r, ly) => { const o = []; for (let k = 0; k < 8; k++) { const a = (k + 0.5) * Math.PI / 4; o.push(W(Math.cos(a) * r, ly + Math.sin(a) * r, lz)); } return o; };
    const B = ring(-0.75, 0.22, 0.92), F = ring(1.55, 0.13, 1.06), ax = W(0, 0.99, 0.4);
    for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; g.quadO(B[k], B[j], F[j], F[k], iron, ax); }
    const bc = W(0, 0.92, -0.75), fc = W(0, 1.06, 1.55);
    for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; g.triO(bc, B[j], B[k], iron, ax); g.triO(fc, F[k], F[j], dark, ax); }   // (the breech, the bore)
    st.cannons++;
  }

  /* ---- the tower of the monument: a square tower of grey stone, a little narrower towards the top, on a three-stepped plinth, a plain
     cornice and a low parapet round the viewing platform on top; its door on the north face under a plain stone frame, narrow slits of
     windows up the four faces; no inscription, no figure, no name ---- */
  /* ---- the car parks by the road and the two walls, from OpenStreetMap (the ways' numbers below; ODbL 1.0), in the game's metres (east, south of the
     start line). A car park is a surface only: its outline the way's, cut off at the asphalt's edge, laid 5 cm over the ground's own triangles (the terrain's
     5 m cells and the verge's strips, each piece in one triangle's plane: no gap under it, nothing through it); nothing stands on it and no car is parked.
     The surface: w82651381 is surface=sett in OpenStreetMap; the other four have no surface tag: asphalt is a GUESS (they lie against the road).
     A wall is barrier=wall with no height and no material in OpenStreetMap: 1.0 m of grey stone 0.45 m thick is a GUESS. w228197124's
     near end is moved out to stand just past the model's own limit there (by at most ~1.3 m). w228197120 is built whole (`full`; the user, 24. 12. 2026: »Zgradi, z oviro«):
     its last 13.7 m stand inside the barrier's line, from 1.6 m off the asphalt, and are solid for the cars (def.solids in js/tracks/sipka.js, the same way's points) ---- */
  const PARKS = [
    { way: 82651381, sett: 1, s: [3290, 3480], p: [[719.55, 1891.97], [712.33, 1857.44], [691.03, 1807.04], [681.15, 1776.93], [672.37, 1751.96], [661.57, 1757.58], [649.39, 1764.06], [669.72, 1811.35], [681.44, 1840.75], [676.62, 1842.69], [684.53, 1858.71], [688.35, 1857.33], [693.81, 1872.0], [702.54, 1893.57], [706.05, 1898.01]] },
    { way: 301965552, s: [3452, 3520], p: [[734.45, 1893.68], [743.56, 1913.15], [748.28, 1923.33], [746.27, 1924.04], [742.69, 1923.7], [729.44, 1908.29], [725.61, 1890.81], [731.82, 1888.32]] },
    { way: 75911253, s: [3550, 3612], p: [[785.29, 1960.89], [819.88, 1956.25], [820.5, 1964.83], [789.08, 1969.72]] },
    { way: 236076420, s: [4474, 4558], p: [[955.19, 2287.82], [948.47, 2291.26], [946.58, 2299.28], [987.96, 2314.22], [994.95, 2313.29], [993.78, 2302.04], [991.54, 2297.05], [987.99, 2293.47], [982.48, 2290.26], [974.77, 2287.26], [967.54, 2286.4], [961.69, 2286.51]] },
    { way: 82651300, s: [4582, 4658], p: [[943.32, 2331.68], [939.14, 2332.18], [937.87, 2339.55], [943.03, 2342.7], [949.17, 2345.34], [979.16, 2358.47], [981.8, 2352.89], [979.71, 2331.35], [976.24, 2325.52], [963.03, 2322.4], [956.74, 2324.53], [953.54, 2329.13]], maxX: 969.5 },
  ];
  // (way 82651300: east of x = 969.5 the model's ground falls ~8 m down the bank to the road's lower leg (a 5 m grid, not levelled), where the
  //  real car park is level: the paving ends in a straight edge at the top of the bank, the rest of the outline is left as ground)
  for (const pk of PARKS) if (pk.maxX !== undefined) { const X = pk.maxX, q = []; for (let k = 0; k < pk.p.length; k++) { const a = pk.p[k], b = pk.p[(k + 1) % pk.p.length], ia = a[0] <= X, ib = b[0] <= X;
    if (ia) q.push(a); if (ia !== ib) { const t = (X - a[0]) / (b[0] - a[0]); q.push([X, +(a[1] + t * (b[1] - a[1])).toFixed(2)]); } } pk.p = q; }
  const WALLS = [
    { way: 228197124, s: [3536, 3612], p: [[774.08, 1947.85], [776.85, 1948.72], [780.7, 1947.98], [785.53, 1944.13], [799.28, 1930.54], [803.08, 1927.27], [809.3, 1922.57], [813.84, 1920.79], [816.2, 1920.5]] },
    { way: 228197120, full: 1, s: [4590, 4624], p: [[921.24, 2365.25], [922.11, 2362.29], [925.93, 2363.72], [935.06, 2347.42], [938.06, 2349.42]] },
  ];
  const WALL_H = 1.0, WALL_T = 0.45;   // (a guess: OpenStreetMap gives no height)
  function parks({ kam, out, T, vp, addM, sStart }) {
    const VR = API.VR, G = VR.G, C = API.VRC, w = T.w, EDGE = w + 0.45, UP = 0.05, N = T.N;
    const ears = (p) => {   // (a simple polygon's triangles: ear clipping)
      let area = 0; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length]; area += a[0] * b[1] - b[0] * a[1]; }
      const v = area < 0 ? p.slice().reverse() : p.slice(), tri = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
      for (let guard = 0; v.length > 3 && guard < 500; guard++) { let cut = false;
        for (let k = 0; k < v.length; k++) { const a = v[(k + v.length - 1) % v.length], b = v[k], c = v[(k + 1) % v.length]; if (cr(a, b, c) <= 1e-9) continue;
          if (v.some(q => q !== a && q !== b && q !== c && cr(a, b, q) >= 0 && cr(b, c, q) >= 0 && cr(c, a, q) >= 0)) continue;
          tri.push([a, b, c]); v.splice(k, 1); cut = true; break; }
        if (!cut) break; }
      if (v.length === 3) tri.push(v); return tri; };
    const clip = (poly, t) => {   // (a convex polygon cut to a triangle, both [x, z])
      const sg = (t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[1][1] - t[0][1]) * (t[2][0] - t[0][0]) >= 0 ? 1 : -1; let o = poly;
      for (let k = 0; k < 3 && o.length; k++) { const p = t[k], q = t[(k + 1) % 3], f = (v) => sg * ((q[0] - p[0]) * (v[1] - p[1]) - (q[1] - p[1]) * (v[0] - p[0])), inp = o; o = [];
        for (let n = 0; n < inp.length; n++) { const u = inp[n], v = inp[(n + 1) % inp.length], fu = f(u), fv = f(v); if (fu >= 0) o.push(u);
          if ((fu > 0 && fv < 0) || (fu < 0 && fv > 0)) { const tt = fu / (fu - fv); o.push([u[0] + (v[0] - u[0]) * tt, u[1] + (v[1] - u[1]) * tt]); } } }
      return o; };
    const near = (x, z, i0, i1) => { let bd = 1e9, bi = i0, bl = 0;   // (the nearest of the road's samples i0..i1: its index, the metres across, right +)
      for (let i = i0; i < i1; i++) { const ax = T.px[i], az = T.pz[i], dx = T.px[i + 1] - ax, dz = T.pz[i + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ex = x - ax - dx * t, ez = z - az - dz * t, d = Math.hypot(ex, ez);
        if (d < bd) { bd = d; bi = i; bl = ex * T.nx[i] + ez * T.nz[i] >= 0 ? d : -d; } }
      return { i: bi, d: bd, lat: bl }; };
    const idx = (m) => Math.max(0, Math.min(N - 2, Math.round((sStart + m) / T.ds)));
    const gSett = new World.GB(true), gAsf = new World.GB(true), rob = []; let nTri = 0;   // (rob: the outer edges of the asphalt ones, those along the road left out)
    const odRoba = (x, z) => { let d = 9; for (const [ax, az, dx, dz, l] of rob) { const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l)); d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t)); } return d; };
    const put = (g, pc, A, B, Cc, tone) => {   // (a piece in the plane of the ground's triangle A, B, Cc ([x, y, z]), a little above it)
      if (pc.length < 3) return; const d = (B[0] - A[0]) * (Cc[2] - A[2]) - (Cc[0] - A[0]) * (B[2] - A[2]); if (Math.abs(d) < 1e-6) return;
      const P3 = pc.map(([x, z]) => { const u = ((x - A[0]) * (Cc[2] - A[2]) - (Cc[0] - A[0]) * (z - A[2])) / d, v = ((B[0] - A[0]) * (z - A[2]) - (x - A[0]) * (B[2] - A[2])) / d; return [x, A[1] + u * (B[1] - A[1]) + v * (Cc[1] - A[1]) + UP, z]; });
      const uv = (q) => [q[0] / 2, -q[2] / 2], ins = [P3[0][0], P3[0][1] - 5, P3[0][2]];
      for (let k = 1; k + 1 < P3.length; k++) { const a = P3[0], b = P3[k], c = P3[k + 1]; if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (c[0] - a[0]) * (b[2] - a[2])) < 1e-4) continue;
        g.triO(a, b, c, tone, ins, tone, tone, uv(a), uv(b), uv(c)); nTri++; } };
    for (const pk of PARKS) {
      const i0 = idx(pk.s[0]), i1 = idx(pk.s[1]), g = pk.sett ? gSett : gAsf, base = pk.sett ? 1 : 0.44;
      const tris = ears(pk.p), xs = pk.p.map(q => q[0]), zs = pk.p.map(q => q[1]);
      if (!pk.sett) pk.p.forEach((a, k) => { const b = pk.p[(k + 1) % pk.p.length], ob = (t) => near(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, i0, i1).d < EDGE + 0.8; if (!(ob(0) && ob(0.5) && ob(1))) rob.push([a[0], a[1], b[0] - a[0], b[1] - a[1], (b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2 || 1]); });
      const tone = () => [base, base, base * 0.98];   // (one tone: the ground's own triangles under it are not to show as a patchwork)
      // the terrain's cells under it (each cell's two triangles as caGround's; near the road in sixteenths, so that what is dropped over the asphalt is small)
      for (let cj = Math.floor((Math.min(...zs) - G.z0) / C); cj <= Math.floor((Math.max(...zs) - G.z0) / C); cj++) for (let ci = Math.floor((Math.min(...xs) - G.x0) / C); ci <= Math.floor((Math.max(...xs) - G.x0) / C); ci++) {
        const x0 = G.x0 + ci * C, z0 = G.z0 + cj * C, m = near(x0 + C / 2, z0 + C / 2, i0, i1).d < EDGE + 9 || (!pk.sett && odRoba(x0 + C / 2, z0 + C / 2) < 6) ? 4 : 1, c = C / m;
        for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const xa = x0 + a * c, za = z0 + b * c, xb = xa + c, zb = za + c;
          for (const t of [[[xa, za], [xb, za], [xa, zb]], [[xb, zb], [xa, zb], [xb, za]]]) {
            const mx = (t[0][0] + t[1][0] + t[2][0]) / 3, mz = (t[0][1] + t[1][1] + t[2][1]) / 3; if (m > 1 && near(mx, mz, i0, i1).d < EDGE + 0.25) continue;   // (not over the asphalt and its shoulder)
            const V = t.map(([x, z]) => [x, caGround(x, z), z]);
            for (const pt of tris) put(g, clip(pt, t), V[0], V[1], V[2], tone(mx, mz)); } } }
      // the verge's strips under it (the same two triangles per strip as the verge's own mesh)
      for (const si of [0, 1]) { const side = si ? 1 : -1, q = vp[si];
        for (let i = i0; i < i1; i++) { const j = i + 1;
          for (let k = 0; k < 4; k++) { const at = (n, e) => [T.px[n] + T.nx[n] * side * q[n][e][0], T.hy[n] + q[n][e][1], T.pz[n] + T.nz[n] * side * q[n][e][0]];
            const A = at(i, k), B = at(i, k + 1), Cc = at(j, k + 1), D = at(j, k);
            for (const [a, b, c] of [[A, B, Cc], [A, Cc, D]]) { const t = [[a[0], a[2]], [b[0], b[2]], [c[0], c[2]]];
              for (const pt of tris) put(g, clip(pt, t), a, b, c, tone((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3)); } } } }
      st.parks++;
    }
    // (lit as level ground, every normal straight up: the paving does not show the facets of the terrain's cells)
    const level = (m) => { if (!m) return; const n = m.geometry.attributes.normal; for (let k = 0; k < n.count; k++) n.setXYZ(k, 0, 1, 0); n.needsUpdate = true; };
    if (!gSett.empty) { level(addM(gSett, VIDEZ.sett(out), false)); }
    if (!gAsf.empty) { const m = addM(gAsf, VIDEZ.asfalt(out), false), p = m.geometry.attributes.position, e = new Float32Array(p.count); level(m); for (let k = 0; k < p.count; k++) e[k] = odRoba(p.getX(k), p.getZ(k)); m.geometry.setAttribute('skE', new THREE.BufferAttribute(e, 1)); }
    st.parkTris = nTri;
    // the walls: short lengths of stone on the ground, each from a little under its lower end
    const RW = rng(LOOK.seed + 73), stone = [1.12, 1.1, 1.05], stoneD = [0.98, 0.96, 0.91];
    for (const wl of WALLS) { const i0 = idx(wl.s[0]), i1 = idx(wl.s[1]); let len = 0;
      const lim = (n) => (n.lat > 0 ? T.br[n.i] : T.bl[n.i]) + WALL_T / 2 + 0.15, pts = [];
      for (let k = 0; k + 1 < wl.p.length; k++) { const [ax, az] = wl.p[k], [bx, bz] = wl.p[k + 1], L = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(L / 1.5));
        for (let e = k ? 1 : 0; e <= m; e++) pts.push([ax + (bx - ax) * e / m, az + (bz - az) * e / m]); }
      const ok = pts.map(([x, z]) => { if (wl.full) return [x, z]; const n = near(x, z, i0, i1); return wl.way === 228197124 ? (() => { const o = lim(n); if (Math.abs(n.lat) >= o) return [x, z]; const sg = n.lat < 0 ? -1 : 1, i = n.i; return o - Math.abs(n.lat) < 1.6 ? [x + T.nx[i] * sg * (o - Math.abs(n.lat)), z + T.nz[i] * sg * (o - Math.abs(n.lat))] : null; })() : Math.abs(n.lat) >= lim(n) ? [x, z] : null; });
      // (the ground under a wall: the terrain's; under a whole one (`full`), which comes in over the verge, the verge's own strips where it lies on them)
      const gr = !wl.full ? caGround : (x, z) => { const n = near(x, z, i0, i1), i = n.i, si = n.lat > 0 ? 1 : 0, q = vp[si], d = Math.abs(n.lat);
        const dx = T.px[i + 1] - T.px[i], dz = T.pz[i + 1] - T.pz[i], t = Math.max(0, Math.min(1, ((x - T.px[i]) * dx + (z - T.pz[i]) * dz) / (dx * dx + dz * dz || 1)));
        const at = (m) => { const e = q[m]; if (d < e[0][0] || d > e[4][0]) return null; let k = 0; while (k < 3 && d > e[k + 1][0]) k++; const f = (d - e[k][0]) / (e[k + 1][0] - e[k][0] || 1); return T.hy[m] + e[k][1] + (e[k + 1][1] - e[k][1]) * f; };
        const y0 = at(i), y1 = at(i + 1); return y0 === null || y1 === null ? caGround(x, z) : y0 + (y1 - y0) * t; };
      for (let k = 0; k + 1 < ok.length; k++) { const a = ok[k], b = ok[k + 1]; if (!a || !b) continue;
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const ya = gr(a[0], a[1]), yb = gr(b[0], b[1]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, lo = Math.min(ya, yb, gr(mx, mz)) - 0.35;
        box(kam(mx, mz), mx, lo, mz, WALL_T, (ya + yb) / 2 + WALL_H - lo, L + 0.06, Math.atan2(-(b[0] - a[0]), b[1] - a[1]), vary(stoneD, RW, 0.03), vary(stone, RW, 0.03)); len += L; }
      st.walls.push(+len.toFixed(1));
    }
  }

  let trava = null;   // the standing grass, for the frame's update below
  // (the open ridge is grass on every photograph in docs/zasluge/sipka.md, not a boulder in it: the shared builder's crags only where the land cover has trees; no car ever met one)
  LOOK.noCrag = (x, z) => API.vrLCf(x, z, 1) < 0.35;
  LOOK.extra = (X) => { const { scen, out } = X, blok = VIDEZ.bloki(scen);
    // (what is built of stone goes into batches of its own with the masonry's picture, one to a neighbourhood; the shared retaining walls, the only ones here whose picture runs with the height / 3.5, get it too)
    const zid = VIDEZ.zid(out), KAM = new Map(), kam = X.kam = (x, z) => { const k = Math.round(x / 400) + '|' + Math.round(z / 400); let b = KAM.get(k); if (!b) KAM.set(k, b = new World.GB(true)); return b; };
    for (const m of X.root.children) { const M = m.isMesh && m.material, u = M && M.map && M.map.image && M.map.image.width === 256 && out.ownTex.includes(M.map) && m.geometry.attributes.uv, p = m.isMesh && m.geometry.attributes.position; if (!u) continue; let ok = true; for (let q = 0; q < 40 && q < u.count; q++) if (Math.abs(u.getY(q) * 3.5 - p.getY(q)) > 0.02) ok = false; if (ok) { M.map = zid; VIDEZ.odboj(M); st.walled = (st.walled || 0) + 1; } }
    const RL = rng(LOOK.seed + 71), [x, z] = TOWER, g = scen.get(x, z), k0 = kam(x, z);
    let y = Infinity; for (const [u, v] of [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, caGround(x + u * TW / 2, z + v * TW / 2));
    const stone = [1.12, 1.1, 1.05], stoneD = [0.98, 0.96, 0.91], slit = [0.16, 0.16, 0.15], hd = 0.26;   // (the footprint's turn from OpenStreetMap: its sides 0.26 rad off north)
    const c = Math.cos(hd), s = Math.sin(hd), L = (lx, lz) => [x + lx * c - lz * s, z + lx * s + lz * c];   // (the tower's frame: local -z the north face)
    for (let k = 0; k < 3; k++) box(k0, x, y - 1.2 + k * 0.9, z, TW - k * 1.6, 1.6, TW - k * 1.6, hd, vary(stoneD, RL, 0.03), vary(stone, RL, 0.03));
    const y0 = y + 1.6, w0 = TW - 6.2, w1 = w0 * 0.84, n = 5, hh = (TH - 4.5) / n;
    for (let k = 0; k < n; k++) {
      const w = w0 + (w1 - w0) * k / (n - 1);
      box(k0, x, y0 + k * hh, z, w, hh + 0.02, w, hd, vary(stone, RL, 0.025));
      if (k === 0) continue;   // (the slits: one up each face of the four upper courses)
      const yw = y0 + k * hh + hh * 0.25, f = w / 2 + 0.03;
      for (const [fx, fz, sx, sz] of [[0, -f, 0.5, 0.1], [0, f, 0.5, 0.1], [-f, 0, 0.1, 0.5], [f, 0, 0.1, 0.5]]) { const [px, pz] = L(fx, fz); box(g, px, yw, pz, sx, hh * 0.5, sz, hd, slit); }
    }
    { const [px, pz] = L(0, -w0 / 2 - 0.2); box(k0, px, y0, pz, 3.4, 4.8, 0.5, hd, vary(stoneD, RL, 0.02), stone);   // (the door's frame)
      const [qx, qz] = L(0, -w0 / 2 - 0.5); box(g, qx, y0, qz, 2.2, 3.7, 0.12, hd, [0.3, 0.26, 0.2]); }   // (the door)
    const yt = y0 + n * hh;
    box(k0, x, yt, z, w1 + 1.0, 0.7, w1 + 1.0, hd, stoneD, stone);   // (the cornice)
    for (const [fx, fz, sx, sz] of [[0, -1, 1, 0], [0, 1, 1, 0], [-1, 0, 0, 1], [1, 0, 0, 1]]) {   // (the parapet round the viewing platform)
      const e = (w1 + 0.6) / 2 - 0.25, [px, pz] = L(fx * e, fz * e);
      box(k0, px, yt + 0.7, pz, sx ? w1 + 0.6 : 0.5, 1.1, sz ? w1 + 0.6 : 0.5, hd, vary(stone, RL, 0.03), stoneD);
    }
    box(k0, x, yt + 0.7, z, w1 + 0.1, 0.15, w1 + 0.1, hd, stoneD);   // (the platform's floor)
    cyl(g, x, yt + 1.8, z, 0.08, 1.2, 4, [0.55, 0.57, 0.6]);   // (the lightning rod)
    st.towers++;

    { // the steps up to the door, along OpenStreetMap's way: slabs of stone, each a little above the ground under it
      const [[ax, az], [bx, bz]] = STEPS, len = Math.hypot(bx - ax, bz - az), r = Math.atan2(-(bx - ax), bz - az), m = 9, gs = kam(ax, az);
      for (let i = 0; i < m; i++) {
        const t = (i + 0.5) / m, sx = ax + (bx - ax) * t, sz = az + (bz - az) * t, gy = caGround(sx, sz);
        box(gs, sx, gy - 0.5, sz, 3.2, 0.72, len / m + 0.05, r, vary(stoneD, RL, 0.03), vary(stone, RL, 0.03));
      }
      st.steps = m;
    }
    { // the flagpole: a white steel mast ~10 m with the national flag (white, green, red: the flag of the country, OpenStreetMap's flag:type=national)
      const [fx, fz] = FLAG, fy = caGround(fx, fz), gf = scen.get(fx, fz);
      box(kam(fx, fz), fx, fy - 0.3, fz, 1.1, 0.6, 1.1, 0, stoneD, stone);
      cyl(gf, fx, fy + 0.3, fz, 0.07, 9.8, 6, [0.86, 0.87, 0.86]);
      const cols = [[0.95, 0.95, 0.94], [0.0, 0.59, 0.43], [0.84, 0.15, 0.0]];
      for (let k = 0; k < 3; k++) box(gf, fx + 1.0, fy + 9.4 - k * 0.42, fz, 1.9, 0.42, 0.04, 0, cols[k]);
      st.flag++;
    }
    // the cannons: the summit's two turned out from the tower; the battery's four abreast in their row (north-south), their muzzles west
    // towards the road (the way they point not in OpenStreetMap: a guess)
    for (const [cx, cz, dir] of CANNONS) cannon(scen.get(cx, cz), cx, cz, dir === 'out' ? Math.atan2(-(cx - x), cz - z) : Math.PI / 2, RL);
    for (const [mx, mz] of MEMORIALS) {   // (the memorial stones: a plain block of grey stone on a low base; no inscription, no name)
      const my = caGround(mx, mz), gm = kam(mx, mz), r = RL() * Math.PI;
      box(gm, mx, my - 0.4, mz, 2.2, 0.7, 1.6, r, stoneD, vary(stone, RL, 0.03));
      box(scen.get(mx, mz), mx, my + 0.3, mz, 1.1, 1.7, 0.5, r, vary([0.8, 0.78, 0.72], RL, 0.03), [0.84, 0.82, 0.76]);
      st.memorials++;
    }
    { // the spring by the road in the beech forest: a low wall of stone with a pipe, the water into a trough below it, its back to the forest
      const [sx, sz] = SPRING, sy = caGround(sx, sz), gw = scen.get(sx, sz), r = Math.atan2(-(SPRING_ROAD[0] - sx), SPRING_ROAD[1] - sz);   // (its face to the road)
      const c2 = Math.cos(r), s2 = Math.sin(r), W = (lx, lz) => [sx + lx * c2 - lz * s2, sz + lx * s2 + lz * c2];
      box(kam(sx, sz), sx, sy - 0.4, sz, 1.8, 1.9, 0.5, r, vary(stoneD, RL, 0.03), stone);   // (the wall)
      let [px, pz] = W(0, 0.55); box(gw, px, sy - 0.2, pz, 1.2, 0.6, 0.6, r, [0.62, 0.6, 0.55], [0.3, 0.38, 0.42]);   // (the trough, the water in it)
      [px, pz] = W(0, 0.38); box(gw, px, sy + 0.85, pz, 0.06, 0.06, 0.3, r, [0.5, 0.48, 0.4]);   // (the pipe)
      st.spring++;
    }
    // (the setts on the road, drawn by the shared builder just before this: its last mesh; in winter grey as the asphalt beside them, not brown with the summer's dust)
    { const k = X.root.children, q = out.setts && k[k.length - 1]; if (q && q.isMesh && q.material.map && !q.material.transparent) VIDEZ.nebo(q.material, 1.75, 1.5, 1.15); }
    parks(X); st.kerb = VIDEZ.robnik(X);
    POTI.zgradi(X, VIDEZ);
    const zMat = VIDEZ.odboj(new THREE.MeshLambertMaterial({ map: zid, vertexColors: true })); for (const b of KAM.values()) { const m = X.addM(b, zMat, true); if (m) VIDEZ.vzorec(m.geometry); }
    // the road takes the sky only over its shared wear (js/world-cesta.js): World.cesta.finish leaves a road with a shader of its own as it is (no cracks, no broken
    // edge, no worn lines), so not here but as finish hands over the worn material (o.cestaMat), before render.js lays its wet road on it; the asphalt it left (side roads) with it
    Object.defineProperty(out, 'cestaMat', CESTA);
    VIDEZ.skale(X.matV, out); VIDEZ.nebo(X.matV, 1.8, 1.65, 1.45);   // (the road and what stands by it, in the shade)
    const G = VIDEZ.ground(X); st.grm = VIDEZ.grmicje(X); st.brez = VIDEZ.balvani(X); st.blok = blok; VIDEZ.crowns(X, G.l); trava = VIDEZ.tufts(X, G);
    out.sipka = st;   // (what was planted and built: the tests)
  };

  /* ---- the houses at the pass: the shared builder of the houses (js/world-stavbe.js: windows, doors, eaves, chimneys) with Bulgaria's kit. On the
     photograph of the saddle from the summit (docs/zasluge/sipka.md, »Shipka pass«) the walls are white and pale, the roofs light grey sheet metal
     (one of them hipped) and tiles faded to a pale red. No stone finish: that one stands on a grey base, and no house does (the user, 24. 11. 2026). ---- */
  if (World.stavbe) {
    World.stavbe.PROGE.sipka = { raven: 3, d2: 34, d1: 64 };
    if (!World.stavbe.KOMPLETI['Bolgarija']) World.stavbe.KOMPLETI['Bolgarija'] = { style: 'alp',
      walls: [[4, [0.93, 0.92, 0.88], 0], [2, [0.88, 0.85, 0.78], 0], [2, [0.92, 0.9, 0.85], 1]],
      roofs: [[3, [0.62, 0.65, 0.68], 1], [2, [0.66, 0.43, 0.37], 0], [1, [0.52, 0.34, 0.28], 0]], opts: { hip: 0.35, pitch: 0.6, noDrive: true } };
  }

  World.ext.sipka = (scene, tex, opts) => {
    const out = API.buildPrelaz(scene, tex, opts, LOOK), F = out.dyn.irFar, G = trava; trava = null;
    if (API.LOD.tier === 0) Object.defineProperty(out, 'shadowLo', SENCE);   // (World.finish hands the shadows' plants out only after this file)
    // the seasons of this road's own trees and bushes. Spruces stay green in autumn: render.js's season turns every green leaf yellow and red, here the colours as built come back.
    // Winter paints them all itself: render.js draws the leaves and the bark nearly to white but leaves each plant's own tint, which then alone gives the hue (turquoise crowns,
    // green trunks, pink bushes). Here a dull grey green and a grey bark under a little snow from above, and the tints nearly grey: a plant is lighter or darker, not another colour
    const LG = [], IC = new Map(), DAL = []; let sea = 'summer';
    out.root.traverse(o => {
      const g = o.geometry, f = o.isInstancedMesh && g.attributes.aLf; if (!f) return; const sm = SMREKE.has(size(g)), c = g.attributes.color, t = o.instanceColor;
      let e = LG.find(q => q.c === c); if (!e) LG.push(e = { c, v: c.array.slice(), f, n: g.attributes.normal, sm }); DAL.push({ m: o, e, c }); if (t && !IC.has(t)) IC.set(t, { v: t.array.slice(), sm });
    });
    const lerp = (a, b, t) => a + (b - a) * t, sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const lum = (v, i) => 0.3 * v[i] + 0.59 * v[i + 1] + 0.11 * v[i + 2], NI = API.LOD.tier === 0, JK = NI ? 1.7 : 1, SNEG = NI ? [0.8, 0.84, 0.86] : [0.6, 0.63, 0.66];   // (the low tier has no light through the leaves: lighter paint)
    // the low tier's far shapes (World.treeLod) come onto the meshes only on the way, so no season had painted them: in winter the forest farther off stood there in summer green. Each is
    // noted when it first shows, and takes the season then
    const daljni = () => { for (const d of DAL) { const g = d.m.geometry, c = g.attributes.color; if (c === d.c || d.x === c) continue; d.x = c; if (LG.some(q => q.c === c)) continue;
      const e = { c, v: c.array.slice(), f: g.attributes.aLf, n: g.attributes.normal, sm: d.e.sm, od: d.e }; LG.push(e); if (sea !== 'summer') barvaj(e); } };
    const barvaj = (e) => {   // (a far shape's vertices are taken from the near one's: in autumn each takes over what its own became there)
      if (sea === 'winter') return zimaR([e]); const { c, v, od } = e, S = c.itemSize;
      if (sea === 'summer' || e.sm) c.array.set(v); else {
        if (!e.iz) { const at = new Map(), k3 = (a, i) => a[i] + ',' + a[i + 1] + ',' + a[i + 2]; for (let i = 0; i < od.v.length; i += S) at.set(k3(od.v, i), i); e.iz = Array.from({ length: c.count }, (_, k) => at.get(k3(v, k * S))); }
        for (let k = 0; k < c.count; k++) if (e.iz[k] !== undefined) for (let m = 0; m < 3; m++) c.array[k * S + m] = od.c.array[e.iz[k] + m]; }
      c.needsUpdate = true;
    };
    const zimaR = (L) => {
      for (const { c, v, f, n, sm } of L || LG) {
        const a = c.array, S = c.itemSize;
        for (let k = 0; k < c.count; k++) {
          const i = k * S, list = f.getW(k) !== 0, l = lum(v, i) * (list ? JK : 1), w = list ? (sm ? 0.75 : 0.6) * sstep(0.35, 0.95, n.getY(k)) : 0, T = !list ? [0.9, 0.87, 0.82] : sm ? [0.86, 1, 0.9] : [0.95, 1.02, 0.93];
          for (let m = 0; m < 3; m++) a[i + m] = lerp(l * T[m], SNEG[m], w);
        }
        c.needsUpdate = true;
      }
      if (L) return; for (const [t, { v }] of IC) { const a = t.array; for (let i = 0; i < v.length; i += 3) { const l = lum(v, i); for (let m = 0; m < 3; m++) a[i + m] = lerp(l, v[i + m], 0.2); } t.needsUpdate = true; }
    };
    const letni = () => {
      if (NI) { daljni(); VIDEZ.senceSledi(out); } if (out.seasonKey === sea) return; sea = out.seasonKey; if (sea === 'winter') zimaR(); else for (const e of LG) if (e.od) barvaj(e); if (sea !== 'autumn') return;
      for (const { c, v, sm } of LG) if (sm) { c.array.set(v); c.needsUpdate = true; } for (const [t, { v, sm }] of IC) if (sm) { t.array.set(v); t.needsUpdate = true; }
    };
    if (F && G) { const upd = F.upd || API.irFarUpdate; F.upd = (f, cam) => { upd(f, cam); G.upd(cam); letni(); POTI.zima(out); }; }   // (the only call a frame makes into a road's own part: the far view's)
    return out;
  };
})();
