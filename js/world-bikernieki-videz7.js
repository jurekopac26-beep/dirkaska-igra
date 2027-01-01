/* =====================================================================================================================================
   WORLD — Biķernieki, Latvija: the look from behind the car, seventh and eighth round (docs/proge/bikernieki.md, »Sedmi krog« and »Osmi
   krog«). Nothing is moved and no tree is added: what the shared builder and this track's own files lay out is drawn less smooth.
   The seventh round:
     - the woods' crowns, the berry mats and the low shrubs get leaves and needles from one small tiling picture, by the place on the plant
       in metres; at a crown's outline the gaps are left out (not on NIZKA), so it ends ragged. Not one vertex more;
     - the bare patches on the lawns and on the forest floor thin out to a ragged edge instead of ending in a seven-sided outline;
     - the paths' and gravel ways' edges are overgrown by the ground beside them, unevenly;
     - the traps' gravel without the wavy stripes; the unmown grassland (OSM natural=grassland, ways 554499898, 554499899, 930687803
       and 1094957610) taller and drier than the mown strips (landuse=grass) beside it.
   The eighth round:
     - the lawns and the mown verge as dry or as green as the satellite saw them in June (the grid DRY, 20 m); the verge's first strip worn
       to the dune sand; the woods' floor sand under needles, with moss;
     - the ground's own shader (not on NIZKA): needles and cones, moss, blades and tufts, sand grains, all from one small tiling picture;
     - the traps' gravel in stones with weeds at the rim, the ways with two ruts, a grassy middle and litter at the edges, the forest paths
       trodden in the middle;
     - the near trees of js/world-bikernieki.js (bkTree) with boughs, needle cushions, leaves and bark; pines and spruces green in autumn.
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-12-29; metres, origin = the start line, x east, z south.
   Contains modified Copernicus Sentinel data (Sentinel-2 L2A, 2024-06-27 and 2026-06-07); ESA WorldCover 10 m 2021 (CC BY 4.0) only to tell
   the lawns from the woods and the asphalt.
   Its own random streams (the builder's is not drawn from). Loaded after the track's other files.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.bikernieki, inner = World.ext && World.ext.bikernieki;
  if (!LK || !inner || typeof LK.extra !== 'function') return;
  const { rng, sstep, clamp, lerp, inPoly, nrGround, nrGCol, nrNear, nrLC } = A;

  const GRASSLAND = [
    [-172,-112,-177,-109,-181,-103,-182,-88,-187,-77,-196,-69,-213,-46,-218,-39,-222,-32,-223,-24,-214,42,-203,128,-200,134,-196,137,-190,138,-182,133,-180,126,-179,103,-188,39,-189,20,-187,8,-179,-3,-169,-5,-149,-2,-154,-23,-184,-19,-208,-2,-207,-38,-176,-72,-175,-86,-168,-94],
    [-260,-136,-255,-134,-250,-131,-221,-123,-207,-105,-205,-80,-231,-42,-236,-32,-237,-19,-214,136,-208,145,-198,148,-181,146,-171,139,-168,132,-166,108,-162,49,-158,41,-153,41,-141,40,-132,82,-150,88,-147,124,-144,134,-165,144,-189,152,-221,154,-215,173,-204,195,-198,197,-201,200,-205,200,-207,195,-217,173,-228,138,-232,120,-243,37,-247,14,-255,-11,-255,-16,-264,-48,-266,-54,-266,-61,-264,-73,-265,-77],
    [-226,-172,-236,-170,-244,-167,-251,-163,-255,-156,-255,-145,-249,-143,-232,-140,-222,-137,-214,-133,-206,-125,-200,-118,-195,-109,-192,-99,-191,-94,-187,-94,-188,-112,-175,-119,-185,-169,-187,-164,-180,-127,-190,-123,-201,-136,-219,-146,-236,-151,-249,-154,-246,-160,-240,-163,-233,-167],
    [-73,-364,-80,-373,-85,-373,-94,-351,-62,-362,-59,-358,-47,-360,-46,-367,-29,-373,-30,-379],
  ].map(f => { const P = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < f.length; k += 2) { P.push([f[k], f[k + 1]]); x0 = Math.min(x0, f[k]); x1 = Math.max(x1, f[k]); z0 = Math.min(z0, f[k + 1]); z1 = Math.max(z1, f[k + 1]); } return { P, x0, x1, z0, z1 }; });
  const wild = (x, z) => GRASSLAND.some(g => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1 && inPoly(g.P, x, z));

  // ---- how dry the lawns are (docs/proge/bikernieki.md, »Osmi krog«): 0 lush .. 9 straw, a grid of 54 x 82 points 20 m apart from (-840, -1020), x first. From the red and the near infrared of
  // Sentinel-2 on two clear June days, the open grass alone (ESA WorldCover's grassland, no crowns over it, clear of the roads), spread over ~13 m; 4 or 5 where no lawn is near
  const DRY =
    '444444444444444444444444443321332233444444444444444444444444444444444444444444443321333334444444444444444444444444444444444444444444443333333344444444444444444444' +
    '444444444444444444444444443333334454444444444444334444444444444444444444444444444333334554344444444443333344444454444444444444444444444433333543333444444554333344' +
    '555555544444444444444444444433332233333344444653223334555555554444444444444444444433221012222344444442112334555555555444444444444444444432211000112234444331112334' +
    '555555555554444444444444444432111000011222233332122334555555555555444444444444444432111000011122222222223344555555555555544444444444444432110000012211111222233343' +
    '555555555555555444444444444443211000024310111122233433555555555555555544444444444444311111124310011122233333555555555555555554444444444444322111122210011211233333' +
    '555555555555555555444444444444432221211112111111233333555555555555555555544444444444443322221113322222333222555555555555555555554444444444444322221113443443322222' +
    '555555555555555555554444444444444432222223664444222222555555555555555555555444444444444432223224564343222222555555555555555555555444444444444433333335554344542211' +
    '555666655555555555555444444444444443334456655555543110556688665555555555555444444444444433334567767665554110556788765555555555555444444444444433335566666565355321' +
    '556788765555555555555444444444444443345555543444345443555677655555555555555444444444444444444444433334444345555566555555555555555444444444444444444444333323554333' +
    '555555555555555555555444444444444444444443333322554444555555555555555555555444444444444444444433333422455444555555555555555555555444444444444444444333333322345445' +
    '555555555555555555554444444444444444443332222322235545555555555555555555544444444444444444443222222211125557555555555555555555444444444444554444433221112110113567' +
    '555555555555555554444444444444554444432221113210012366555555555555555444444444444444455444432222223211111354555555555555554444444444444444444444432222222211112464' +
    '555555555555544444444444444444444444433222111221122343555555555555444444444444444444444444443321223552222233555555555544444444444444444444444444444333334552221224' +
    '555555555444444444444444444444444444443334344332221123555555554444444444444444444444444554554444443332111112455555444444444444444444444444445544565555443332111123' +
    '444444444444444444444444444444345544555555544332211123444444444444444444444433334443344444555555554432222223444444444444444444444333333445663444445566555444433453' +
    '444444444444444444443333223433564554335666555545443565444444444444444444443322222431266554345665665544433456444444444444444444443322323541256444555666666555444443' +
    '444444444444444444443332324542366333455676665565544321444444444444444444444333334432466433445665654566654321444444444444444444444433344444564555556665665577764322' +
    '444444444444444444444444444555653567667766787788775433444444444444444444444444455555653567766666677888776433444444444444444444444444555555653456765555666788776432' +
    '444444444444444444444445555555653467765445655688775322444444444444444444444455555555653577645456655676664211444444444444444444444555555555664576544456667445553211' +
    '444444444444444444445555556666775676643334788434542212444444444444444444455555556666776675654336887545542212444444444444444445555555555666666665554446777655432211' +
    '444444444444444455555555555666666665544445666665433331444444444444444555555555555566666665544445566665434652444444444444445555555555555555666655544445666655433642' +
    '444444444444445555555555555555555555544455566554332221444444444444445555555555555555555555544455555544322211444444444444444555555555555555555555544555555544322211' +
    '444444444444444555555555555555555555544555555444332211444444444444444455555555555555555555544444444444433222444444444444444455555555555555555555444444444454443433' +
    '444444444444444444555555555555555554444444444445544544444444444444444444555555555555555444444444333344556654444444444444444444455555555555554444444443322234456654' +
    '444444444444444444445555555555444444444433222223345554444444444444444444444455555544444444444432211122333564444444444444444444444444554444444444444332211112222333' +
    '444444444444444444444444444444444444444332211122222222444444444444444444444444444444444444444332221222332111444444444444444444444444444444444444444333333333332111' +
    '444444444444444444444444444444444444444333344433332111444444444444444444444444444444444444443333444443332222444444444444444444444444444444444444443333345544433333' +
    '444444444444444444444444444444444444443333346654443444';
  const dry = (x, z) => { const u = clamp((x + 840) / 20, 0, 52.99), v = clamp((z + 1020) / 20, 0, 80.99), i = Math.floor(u), j = Math.floor(v), at = (p, q) => DRY.charCodeAt(q * 54 + p) - 48;
    return Math.sqrt(lerp(lerp(at(i, j), at(i + 1, j), u - i), lerp(at(i, j + 1), at(i + 1, j + 1), u - i), v - j) / 9) * 0.95; };   // (the root: the real lawns' red nears their green early, 0.86 of it in a picture at NDVI 0.75, 0.94 at 0.65, 0.97 at 0.55, 1 below 0.5)
  const tint = (d, f) => [lerp(0.94, 1.2, d) * f, lerp(0.99, 0.96, d) * f, lerp(0.96, 1.26, d) * f];   // (over the grass picture, itself a lush green)
  const NEEDLE = [1.2, 0.73, 0.76], MOSS = [0.86, 0.7, 0.6], SAND = [1.5, 1.08, 1.55];   // (the bare dune sand over the same picture; the ground's shader knows it by its red against its green)

  // the unmown grass in the ground's own colours: drier, with greener hollows
  const mod0 = LK.colMod;
  LK.colMod = (P) => { const f = mod0(P); return (x, z, c, dd) => {
    f(x, z, c, dd); const g = A.nrLCf(x, z, 0), fo = A.nrLCf(x, z, 1);
    if (fo > 0.05 && c[1] > 0.84 && c[0] > c[1] * 1.1) { const t = fo * 0.9 * (1 - 0.75 * sstep(0.64, 0.8, P.n3(x * 1.4 + 70, z * 1.4 + 11))); for (let q = 0; q < 3; q++) c[q] = lerp(c[q], NEEDLE[q], t); }   // (the wood on the dunes: its sand under needles, bare in places only)
    if (g <= 0) return;
    const m = P.n3(x * 1.6 + 800, z * 1.6), k = 0.95 + (P.n5(x * 0.55 + 300, z * 0.55) - 0.5) * 0.14 + (m - 0.5) * 0.06, w = dd >= 0.5 && wild(x, z) ? lerp(0.3, 0.02, P.n3(x * 1.9 + 45, z * 1.9 - 12)) : 0;
    const t = tint(clamp(dry(x, z) + w, 0, 1), k), s = sstep(0.66, 0.86, P.n3(x * 0.8 - 130, z * 0.8 + 60)) * 0.55;   // (the sand of the old dunes through thin grass, where the track's own colours have it)
    for (let q = 0; q < 3; q++) c[q] = lerp(c[q], lerp(t[q], SAND[q] * k, s), g); }; };
  LK.seC = [1.2, 1, 1.22];   // (the service areas' trampled grass: the driest in the scenes)
  // the mown verge between the asphalt and the barriers: as dry as the lawn beside it, the mowing stripes kept; its first strip worn to sand, not at the kerbs, the traps and the pits
  const VG = LK.vg || [0.9, 0.99, 0.86], NODE = 16;
  LK.verge = (cols, pr, nb, i, side) => {
    const T = A.T, n = T.px.length, st = Math.max(1, Math.round(NODE / T.ds)), i0 = Math.floor(i / st) * st, i1 = Math.min(n - 1, i0 + st), at = (j) => dry(T.px[j] + T.nx[j] * side * (T.w + 4), T.pz[j] + T.nz[j] * side * (T.w + 4));
    const t = tint(lerp(at(i0), at(i1), i1 > i0 ? (i - i0) / (i1 - i0) : 0), 0.95);   // (straight between points 16 m apart: the ribbon keeps its rows there only)
    const g = side > 0 ? T.gravR : T.gravL, pd = T.def.pit, pit = pd && (pd[0] < 0 ? -1 : 1) === side && (T.pitAt(i * T.ds) || (T.pitLead ? T.pitLead(i * T.ds) >= 0 : false));
    let bare = !pit; for (let d = -3; bare && d <= 3; d++) { const j = ((i + d) % n + n) % n; if ((g && g[j]) || (T.curb && T.curb[j] && (side * T.k[j] > 0 || Math.abs(T.k[j]) > 1 / 70))) bare = false; }
    for (let k = 0; k <= nb; k++) cols[k] = k === 0 && bare ? SAND.map(v => v * 0.95) : cols[k].map((v, q) => v / VG[q] * t[q]);
    cols[nb + 1] = cols[nb + 1].map((v, q) => v + (t[q] - VG[q]) * 0.5);
  };

  // ---- the picture: how light each leaf is, tiling
  function leafTex() {
    const S = 128, R = rng(5741), h = new Float32Array(S * S);
    for (let k = 0; k < 640; k++) {   // leaves and twigs' ends: small slanted ovals, the later ones over the earlier
      const x0 = Math.floor(R() * S), y0 = Math.floor(R() * S), a = R() * Math.PI, l = 3.2 + R() * 5, w = 1.3 + R() * 1.6, v = 0.3 + 0.7 * k / 640 * (0.7 + 0.3 * R()), c = Math.cos(a), n = Math.sin(a);
      for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const u = (i * c + j * n) / l, t = (j * c - i * n) / w, d = u * u + t * t; if (d < 1) h[((y0 + j + S) % S) * S + (x0 + i + S) % S] = v * (1 - 0.35 * d); }
    }
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S);
    for (let k = 0; k < S * S; k++) { im.data[4 * k] = im.data[4 * k + 1] = im.data[4 * k + 2] = Math.round(255 * h[k]); im.data[4 * k + 3] = 255; }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  const VAR = '#include <common>\nvarying vec3 vLf;\nvarying float vLe;';
  const VTX = `#include <project_vertex>
    vLf = position;
    #ifdef USE_INSTANCING
      vLf = position * vec3( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ), length( instanceMatrix[2].xyz ) ) + instanceMatrix[3].xyz * vec3( 0.37, 0.0, 0.37 );
    #endif
    vLe = dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) );`;
  // (chained on what the material has: World's own additions come after this and chain on it in turn)
  function patch(m, key, frag, tex, vtx, head, att) {   // (att: the mesh's attribute aPo passed on as vPo; 'inst': only its instanced meshes have one, in the others it is 0)
    const base = m.onBeforeCompile, k0 = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) {
      if (base) base.call(this, sh, r);
      sh.uniforms.uLeaf = { value: tex }; sh.uniforms.uSneg = World.sneg ? World.sneg.K.g : { value: new THREE.Vector4() };   // (uSneg.x: how strong the shared snow lies on the ground, 0 but in winter; what it leaves out, roads and see-through strips, takes it from here)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', VAR + (att ? '\n' + (att === 'inst' ? '#ifdef USE_INSTANCING\nattribute vec3 aPo;\n#else\nconst vec3 aPo = vec3( 0.0 );\n#endif\n' : 'attribute vec3 aPo; ') + 'varying vec3 vPo;' : '')).replace('#include <project_vertex>', (vtx || VTX) + (att ? '\nvPo = aPo;' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', VAR + '\nuniform sampler2D uLeaf;\nuniform vec4 uSneg;' + (att ? '\nvarying vec3 vPo;' : '') + (head || '')).replace('#include <color_fragment>', '#include <color_fragment>\n{' + frag + '\n}');
    };
    m.customProgramCacheKey = function () { return k0.call(this) + key; }; m.needsUpdate = true;
  }
  // the crowns: only what is green (the trunks have no more green than red); conifers (bluer) in finer, drooping sprays, birches in small leaves
  const CROWN = (cut) => `
    vec3 lc = diffuseColor.rgb; float gr = smoothstep( 0.0, 0.04, lc.g - max( lc.r, lc.b ) ), q = lc.b / max( lc.g, 0.01 ), con = smoothstep( 0.4, 0.5, q ), sp = smoothstep( 0.57, 0.6, q );
    vec2 pA = mix( vLf.xz + vLf.y * vec2( 0.62, 0.35 ), vec2( vLf.x + vLf.z * 0.7, vLf.y * 0.5 + ( vLf.z - vLf.x ) * 0.22 ), con );
    float a = texture2D( uLeaf, pA * mix( 0.42, 0.24, con ) ).r, b = texture2D( uLeaf, ( vLf.zx * vec2( 1.0, -1.0 ) + vLf.y * vec2( -0.5, 0.8 ) ) * 0.17 ).r, lf = a * 0.55 + b * 0.45;
    float w = fract( vLf.y * 0.72 + b * 0.75 ), tier = mix( 1.0, 0.5 + 0.95 * smoothstep( 0.0, 0.25, w ) * ( 1.0 - 0.6 * w ), sp );
    ${cut ? 'if ( gr > 0.5 && vLe < 0.5 && lf < 0.62 - vLe * 1.1 ) discard;' : ''}
    diffuseColor.rgb = lc * mix( vec3( 1.0 ), vec3( 0.2 + 1.55 * lf ) * tier * mix( vec3( 1.0 ), vec3( 1.35, 1.22, 1.0 ), con ), gr );`;   // (the whorls: a spruce's branches in layers ~1.4 m apart, each lit at its edge and dark under the next)
  // the near trees' own shapes (bkTree, js/world-bikernieki.js; aPo.x the kind of face): a spruce's boughs in slanting twigs with gaps between them, a pine's needles in tufts, a birch's fine leaves with the sky
  // between them, furrowed bark, a birch's dark marks. CL: the leaf picture as a cloud in space (layers hy metres apart), so that no side of a crown shows stripes or a weave
  const CL = `
    float CL( vec3 p, float s, float hy ) {
      float y = p.y / hy, k = floor( y ), f = y - k; f = f * f * ( 3.0 - 2.0 * f ); vec2 g = p.xz * s, o = vec2( 0.371, 0.713 );
      #if __VERSION__ >= 300
        vec2 gx = dFdx( g ), gy = dFdy( g ); float a = textureGrad( uLeaf, g + k * o, gx, gy ).r, b = textureGrad( uLeaf, g + ( k + 1.0 ) * o, gx, gy ).r;
      #else
        float a = texture2D( uLeaf, g + k * o ).r, b = texture2D( uLeaf, g + ( k + 1.0 ) * o ).r;
      #endif
      return clamp( 0.5 + ( mix( a, b, f ) - 0.5 ) / sqrt( f * f + ( 1.0 - f ) * ( 1.0 - f ) ), 0.0, 1.0 );
    }`;
  const TREE = `
    float kd = floor( vPo.x + 0.5 );
    if ( kd < 0.5 ) {${CROWN(1)}
    } else {
      vec3 lc = diffuseColor.rgb; float nr = 1.0 - smoothstep( 45.0, 100.0, 1.0 / gl_FragCoord.w );
      if ( kd < 1.5 ) {
        float u = vPo.y, v = vPo.z, rel = v / max( u < 0.45 ? u / 0.45 : ( 1.0 - u ) / 0.55, 0.04 ), n = texture2D( uLeaf, vLf.xz * 0.23 + vLf.y * vec2( 0.17, 0.11 ) ).r;
        float tw = 1.0 - abs( fract( u * 7.0 - v * 2.4 + n * 0.7 ) - 0.5 ) * 2.0, ed = max( rel, ( u - 0.5 ) * 1.5 );
        if ( tw < ( ed - 0.3 ) * 0.95 * nr ) discard;
        diffuseColor.rgb = lc * ( ( 0.42 + 0.5 * tw + 0.35 * n ) * ( 0.5 + 0.7 * smoothstep( 0.05, 0.8, u ) ) + vec3( 0.5, 0.45, 0.1 ) * smoothstep( 0.72, 1.0, ed ) * tw );
      } else if ( kd < 3.5 ) {
        float bi = step( 2.5, kd ), lf = CL( vLf, mix( 0.46, 0.5, bi ), mix( 0.16, 0.18, bi ) ) * 0.58 + CL( vLf + 5.3, mix( 0.17, 0.15, bi ), mix( 0.4, 0.65, bi ) ) * 0.42;
        if ( lf < mix( 0.54 - vLe * 0.5, 0.5 - vLe * 0.2, bi ) * nr ) discard;
        diffuseColor.rgb = lc * ( 0.28 + 1.5 * lf ) * mix( vec3( 1.1, 1.08, 1.12 ), vec3( 1.12, 1.05, 0.95 ), bi );
      } else {
        float a = texture2D( uLeaf, vec2( ( vLf.x + vLf.z ) * 1.1, vLf.y * 0.22 ) ).r, k = texture2D( uLeaf, vec2( ( vLf.x + vLf.z ) * 0.35, vLf.y * 0.8 ) ).r;
        diffuseColor.rgb = lc * ( kd < 4.5 ? 0.68 + 0.55 * a : 1.0 - 0.72 * smoothstep( 0.62, 0.72, k ) );
      }
    }`;
  // ... and in the vertex shader, on every tier: in autumn World's season paints every plant's vertex colour, and the almost white tint of every whole tree with its trunk, yellow, orange or red. By what aPo
  // says a face is (kv: 1 a spruce's needles, 2 a pine's, 3 birch leaves, 4 bark, 5 a birch's white bark), needles go back to green, birches turn golden yellow (not red as a maple), each as light as it then
  // is, and bark keeps its own colour. In summer and under snow no colour is this red: nothing changes
  const EVER = VTX + `
    float kv = aPo.x > 0.5 ? aPo.x : aPo.y > 0.5 ? aPo.z + 1.0 : aPo.z;
    if ( kv > 0.5 && kv < 3.5 ) {
      float mx = max( vColor.r, max( vColor.g, vColor.b ) ), mn = min( vColor.r, min( vColor.g, vColor.b ) );
      vec3 own = kv < 1.5 ? vec3( 0.28, 0.5, 0.285 ) : kv < 2.5 ? vec3( 0.29, 0.5, 0.25 ) : vec3( 0.95, 0.72, 0.15 );
      vColor.rgb = mix( vColor.rgb, own * ( mx + mn ), kv < 2.5 ? smoothstep( 0.15, 0.3, ( vColor.r - vColor.b ) / max( mx, 0.001 ) ) : smoothstep( 0.0, 0.1, ( vColor.r - vColor.g ) / max( mx, 0.001 ) ) );
    }
    #if defined( USE_COLOR ) && defined( USE_INSTANCING_COLOR )
      if ( kv > 3.5 ) {
        vec3 bc = color.rgb, ti = instanceColor.rgb;
        if ( kv > 4.5 ) bc = mix( bc, vec3( 0.89, 0.89, 0.85 ), smoothstep( 0.12, 0.3, ( bc.r - bc.b ) / max( bc.r, 0.001 ) ) );
        vColor.rgb = bc * mix( ti, vec3( 0.95 ), smoothstep( 0.12, 0.3, ( ti.r - ti.b ) / max( ti.r, 0.001 ) ) );
      }
    #endif`;
  const LOW = (cut) => `
    float a = texture2D( uLeaf, ( vLf.xz + vLf.y * vec2( 0.62, 0.35 ) ) * 0.9 ).r, b = texture2D( uLeaf, ( vLf.zx * vec2( 1.0, -1.0 ) + vLf.y * vec2( -0.5, 0.8 ) ) * 0.47 ).r, lf = a * 0.6 + b * 0.4;
    ${cut ? 'if ( lf < max( 0.62 - vLe * 0.75, 0.42 ) ) discard;' : ''}
    diffuseColor.rgb *= ( 0.3 + 1.45 * lf ) * vec3( 1.2, 1.12, 0.95 );`;
  // the traps' pebbles: the picture's own 2.5 m repeat drew slanting stripes across a bed. A second layer of it, turned, and from ~12 m on the
  // picture's mean, with broad raked unevenness
  const FAR = VTX.replace(/vLe = [^;]*;/, 'vLe = - mvPosition.z;'), GRAV = `
    vec3 g0 = texture2D( map, vUv ).rgb, g1 = texture2D( map, mat2( 0.8, 0.6, -0.6, 0.8 ) * vUv * 0.83 + 0.37 ).rgb, gm = texture2D( map, vUv, 12.0 ).rgb;
    float un = texture2D( uLeaf, vLf.xz * 0.043 ).r * 0.5 + texture2D( uLeaf, vLf.zx * 0.13 ).r * 0.5;
    diffuseColor.rgb *= mix( mix( g0, g1, 0.5 ), gm, smoothstep( 9.0, 30.0, vLe ) * 0.8 ) / max( g0, vec3( 0.05 ) ) * ( 0.88 + 0.22 * un );`;
  // ---- the ground: the grass picture alone is one even green from 30 m up. Tufts, clumps and broad patches, from lush to straw as the vertex colours say (red against green), bare sand with a ragged
  // edge where they are SAND; in the woods (a low green) needles, moss and litter. The picture: r clouds, g tufts, b grain
  function tlaTex() {
    const S = 256, R = rng(5807), N = S * S, cl = new Float32Array(N), tu = new Float32Array(N), gr = new Float32Array(N); let lo = 9, hi = -9;
    for (const [c, a] of [[4, 1], [8, 0.7], [16, 0.5], [32, 0.36]]) { const L = Array.from({ length: c * c }, () => R()), q = S / c;
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / q, v = y / q, i = Math.floor(u), j = Math.floor(v), e = sstep(0, 1, u - i), f = sstep(0, 1, v - j), at = (s, t) => L[(t % c) * c + s % c];
        cl[y * S + x] += a * lerp(lerp(at(i, j), at(i + 1, j), e), lerp(at(i, j + 1), at(i + 1, j + 1), e), f); } }
    for (const v of cl) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    for (let k = 0; k < 1500; k++) { const x0 = Math.floor(R() * S), y0 = Math.floor(R() * S), r = 4 + R() * 7, e = 0.6 + R() * 0.8, v = 0.25 + 0.75 * R();   // (tufts: domes lit from one side, the later ones over the earlier)
      for (let j = -12; j <= 12; j++) for (let i = -12; i <= 12; i++) { const d = (i * i * e + j * j / e) / (r * r); if (d < 1 - 0.4 * R()) tu[((y0 + j + S) % S) * S + (x0 + i + S) % S] = clamp(v * (1 - 0.45 * d) + 0.16 * (i + j) / r, 0, 1); } }
    for (let k = 0; k < N; k++) gr[k] = R();
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S);
    for (let k = 0; k < N; k++) { im.data[4 * k] = Math.round(255 * (cl[k] - lo) / (hi - lo)); im.data[4 * k + 1] = Math.round(255 * tu[k]); im.data[4 * k + 2] = Math.round(255 * (gr[k] * 0.6 + gr[(k + 1) % N] * 0.25 + gr[(k + S) % N] * 0.15)); im.data[4 * k + 3] = 255; }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const TLA = `
    vec3 gm = texture2D( map, vUv, 12.0 ).rgb; float su = smoothstep( 1.12, 1.25, gm.g / max( gm.r, 0.05 ) );
    if ( su > 0.0 ) {   // (the picture is a green one: not under snow)
      vec2 p = vLf.xz; vec3 n0 = texture2D( uLeaf, p * 0.0213 ).rgb, n1 = texture2D( uLeaf, vec2( p.y, - p.x ) * 0.083 + 0.37 ).rgb, n2 = texture2D( uLeaf, mat2( 0.8, 0.6, -0.6, 0.8 ) * p * 0.29 ).rgb;
      float rg = vColor.r / max( vColor.g, 0.05 ), d = ( rg - 0.93 ) / 0.33, tf = n1.g * 0.55 + n2.g * 0.45;
      float th = mix( 0.72, 0.86, smoothstep( 1.18, 1.34, rg ) ), wd = 1.0 - smoothstep( th, th + 0.12, vColor.g + ( n1.r - 0.5 ) * 0.16 );
      float e = d + ( n0.r - 0.5 ) * 0.9 + ( n1.r - 0.5 ) * 0.9 + ( n1.g - 0.5 ) * 0.35;
      vec3 lw = mix( mix( vec3( 0.2, 0.3, 0.12 ), vec3( 0.29, 0.42, 0.19 ), smoothstep( -0.45, 0.05, e ) ), vec3( 0.5, 0.49, 0.335 ), smoothstep( 0.0, 1.15, e ) ) * ( 0.74 + 0.52 * tf );
      float sd = smoothstep( 0.98, 1.2, d + ( n1.r - 0.5 ) * 1.0 + ( n2.r - 0.5 ) * 0.5 + ( 0.5 - n1.g ) * 0.3 ) * ( 1.0 - wd ) * smoothstep( 0.82, 0.96, vColor.g );
      float au = clamp( ( 0.85 - diffuse.b / max( diffuse.r, 0.001 ) ) * 3.2, 0.0, 1.0 );   // (autumn: World tints the whole ground orange; sand keeps its colour, needles nearly)
      vec3 sn = vec3( 0.66, 0.585, 0.45 ) * ( 0.9 + 0.2 * n1.r ) * ( 0.88 + 0.24 * n2.b ) * mix( vec3( 1.0 ), vec3( 0.9, 1.06, 1.45 ), au );
      float nd = smoothstep( 0.2, 0.8, ( rg - 1.2 ) / 0.45 + ( n1.r - 0.5 ) * 1.5 + ( n0.r - 0.5 ) * 0.9 );
      vec3 fl = mix( vec3( 0.315, 0.385, 0.15 ), vec3( 0.46, 0.36, 0.235 ), nd ) * ( 0.66 + 0.5 * tf + 0.18 * n2.b ) * mix( vec3( 1.0 ), vec3( 0.92, 1.05, 1.22 ), au );
      float lu = clamp( vColor.g / mix( 0.93, 0.72, wd ), 0.5, 1.15 );
      diffuseColor.rgb = mix( diffuseColor.rgb, diffuse * mix( mix( lw, sn, sd * 0.9 ), fl, wd ) * lu, su );
    }`;
  // the soft strips and patches: the same ground drawn over what lies under them, its edge eaten out by the tufts
  const RIM = `
    diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.88, 0.91, 0.95 ), uSneg.x );
    float lf = texture2D( uLeaf, vLf.xz * 0.31 ).g * 0.55 + texture2D( uLeaf, vLf.zx * 0.083 ).r * 0.45;
    diffuseColor.a = smoothstep( 0.4, 0.6, diffuseColor.a * ( 0.35 + 1.3 * lf ) );`;
  // the traps' gravel: grey, in clumps and hollows, harrowed along the track (vPo.x: metres from its middle; the furrows gone where they would be finer than a pixel), here and there a weed
  const PROD = `
    vec2 p = vLf.xz; vec3 n0 = texture2D( uLeaf, p * 0.0213 ).rgb, n1 = texture2D( uLeaf, vec2( p.y, - p.x ) * 0.083 + 0.37 ).rgb, n2 = texture2D( uLeaf, mat2( 0.8, 0.6, -0.6, 0.8 ) * p * 0.29 ).rgb, n3 = texture2D( uLeaf, p.yx * 0.71 ).rgb;
    vec3 gm = texture2D( map, vUv, 12.0 ).rgb * vColor.rgb;
    float fu = sin( ( vPo.x + ( n1.r - 0.5 ) * 0.9 ) * 13.1 ) * ( 1.0 - smoothstep( 20.0, 55.0, vLe ) ) * step( 0.1, vPo.x );
    float k = ( 0.8 + 0.2 * n2.b + 0.2 * n3.b ) * ( 0.8 + 0.24 * n2.g + 0.16 * n3.g ) * ( 0.88 + 0.2 * n1.r ) * ( 0.92 + 0.12 * n0.r ) * ( 1.0 + 0.09 * fu );
    float we = smoothstep( 0.77, 0.88, n1.g * 0.55 + n0.r * 0.45 + ( n2.g - 0.5 ) * 0.2 ) * ( 1.0 - smoothstep( 0.97, 1.02, vColor.b / max( vColor.r, 0.05 ) ) );
    diffuseColor.rgb = diffuse * mix( gm * vec3( 0.93, 0.95, 1.02 ) * k, vec3( 0.27, 0.32, 0.16 ) * ( 0.7 + 0.6 * n2.g ), we * 0.7 );`;
  // the ways (aPo: metres from the middle, half the width, the class 0 asphalt, 1 gravel, 2 earth + how far it is gone at a cut end): two ruts and grass between them where cars drive, a path
  // trodden in its middle, needles and litter at the sides of both; asphalt with sand and litter along its edges; in winter snow beside and between the ruts and on the asphalt's edges
  const POT = `
    vec2 p = vLf.xz; vec3 n0 = texture2D( uLeaf, p * 0.0213 ).rgb, n1 = texture2D( uLeaf, vec2( p.y, - p.x ) * 0.083 + 0.37 ).rgb, n2 = texture2D( uLeaf, mat2( 0.8, 0.6, -0.6, 0.8 ) * p * 0.29 ).rgb;
    float cl = floor( vPo.z + 0.02 ), gone = clamp( ( vPo.z - cl ) / 0.45, 0.0, 1.0 ), h = vPo.y, o = vPo.x + ( n1.r - 0.5 ) * 0.5, tf = n1.g * 0.5 + n2.g * 0.5;
    if ( gone > 0.03 && tf * 0.7 + n0.r * 0.3 < gone * 0.95 ) discard;
    if ( cl > 0.5 ) {
      float ea = step( 1.5, cl ), car = smoothstep( 1.0, 1.5, h ), rut = car * ( 1.0 - smoothstep( 0.16, 0.5, abs( abs( o ) - 0.8 ) ) ), tr = ( 1.0 - car ) * ( 1.0 - smoothstep( 0.25, 0.95, abs( o ) / max( h, 0.1 ) ) );
      vec3 c = mix( mix( vec3( 0.5, 0.475, 0.42 ), vec3( 0.46, 0.375, 0.26 ), ea ), mix( vec3( 0.6, 0.575, 0.52 ), vec3( 0.62, 0.54, 0.41 ), ea ), max( rut, tr ) );
      float gs = car * ( 1.0 - smoothstep( 0.12, 0.5, abs( o ) ) ) * smoothstep( 0.36, 0.56, n0.r * 0.6 + tf * 0.4 );
      c = mix( c, vec3( 0.38, 0.41, 0.22 ), gs * 0.8 ) * ( 0.82 + 0.18 * n2.b + 0.2 * n2.g ) * ( 0.86 + 0.28 * n1.r ) * ( 1.0 - 0.2 * rut * smoothstep( 0.55, 0.75, n0.r ) );
      float un = 1.0 - smoothstep( 0.87, 0.96, vColor.b / max( vColor.r, 0.05 ) );
      diffuseColor.rgb = mix( mix( diffuseColor.rgb, diffuse * c, un ), vec3( 0.88, 0.91, 0.95 ), uSneg.x * un * ( 1.0 - max( rut, tr ) * smoothstep( 0.1, 0.75, n1.r * 0.6 + n2.g * 0.4 ) ) );
    } else {
      float rim = smoothstep( h - 0.6, h - 0.05, abs( vPo.x ) + ( n1.r - 0.5 ) * 0.7 + ( n2.g - 0.5 ) * 0.4 ) * step( 0.1, h );
      diffuseColor.rgb = mix( diffuseColor.rgb * ( 0.86 + 0.28 * n1.r ) * ( 0.93 + 0.14 * n2.b ), mix( diffuse * vec3( 0.47, 0.42, 0.32 ) * ( 0.75 + 0.5 * n2.g ), vec3( 0.88, 0.91, 0.95 ), uSneg.x ), rim * ( 0.7 + 0.25 * step( 0.01, uSneg.x ) ) );
    }`;
  // the faint paths through the wood: trodden earth, needles on it, broken off in places (the steps' gravel and the asphalt keep their colours)
  const STZ = `
    vec2 p = vLf.xz; vec3 n1 = texture2D( uLeaf, vec2( p.y, - p.x ) * 0.083 + 0.37 ).rgb, n2 = texture2D( uLeaf, mat2( 0.8, 0.6, -0.6, 0.8 ) * p * 0.29 ).rgb;
    float q = vColor.b / max( vColor.r, 0.05 ), tf = n2.g * 0.6 + n1.r * 0.4; if ( q < 0.83 && tf < 0.3 ) discard;
    vec3 c = mix( vec3( 0.43, 0.345, 0.235 ), vec3( 0.58, 0.5, 0.375 ), smoothstep( 0.3, 0.62, n1.r * 0.6 + n2.g * 0.4 ) ) * ( 0.74 + 0.3 * n2.g + 0.16 * n2.b );
    diffuseColor.rgb = mix( diffuseColor.rgb, diffuse * c, 1.0 - smoothstep( 0.82, 0.86, q ) );`;
  // ---- soft patches and strips: one see-through mesh per 256 m
  function soft(name) {
    const ch = new Map(), cell = (x, z) => { const k = Math.floor(x / 256) + ',' + Math.floor(z / 256); let B = ch.get(k); if (!B) ch.set(k, B = { p: [], c: [], i: [] }); return B; };
    const put = (B, p, c, a) => { B.p.push(p[0], p[1], p[2]); B.c.push(c[0], c[1], c[2], a); return B.p.length / 3 - 1; };
    return {
      n: 0, want: [], put, cell,   // (want: whose colour is still to be taken from the ground beside them)
      patch(ctr, P, col) {
        if (LK.onWay && LK.onWay(ctr[0], ctr[2], 0.9)) return;   // (not over a path or a service road)
        const B = cell(ctr[0], ctr[2]), v0 = put(B, ctr, col, 1.6), k = P.length;   // (over 1 in the middle: solid out to about three quarters, without a second ring)
        for (const p of P) put(B, ctr.map((v, q) => v + (p[q] - v) * (q === 1 ? 1 : 1.18)), col, 0);
        const [p0, p1] = P, up = (p0[2] - ctr[2]) * (p1[0] - ctr[0]) - (p0[0] - ctr[0]) * (p1[2] - ctr[2]) > 0;
        for (let q = 0; q < k; q++) { let a = v0 + 1 + q, b = v0 + 1 + (q + 1) % k; if (!up) [a, b] = [b, a]; B.i.push(v0, a, b); }
        this.n++;
      },
      done(root, mat) {
        for (const B of ch.values()) { if (!B.i.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 4)); g.setIndex(B.i);
          const n = new Float32Array(B.p.length); for (let q = 1; q < n.length; q += 3) n[q] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); const u = new Float32Array(B.p.length / 3 * 2); for (let q = 0; q < u.length / 2; q++) { u[2 * q] = B.p[3 * q] / 14; u[2 * q + 1] = -B.p[3 * q + 2] / 14; } g.setAttribute('uv', new THREE.BufferAttribute(u, 2));
          const m = new THREE.Mesh(g, mat); m.name = name; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
      } };
  }
  const softMat = (lift, map) => new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: lift, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });   // (only the paths' edges in front of what they lie on: a patch stays under the paved strips laid over it)

  // a patch's own colour -> the ground's kinds that its shader knows: needles, sand, moss or a little lighter or darker grass
  const kind = (p, c) => {
    if (c[0] > c[1] * 1.15 && c[0] < 0.66) return NEEDLE; if (c[0] > c[1] * 1.05 && c[0] > 0.6) return SAND; if (c[1] < 0.47 && c[2] < 0.26) return MOSS;
    const g = nrGCol(p[0], p[2]), f = clamp((c[0] + c[1]) / 0.84, 0.88, 1.1); return [g[0] * f, g[1] * f, g[2] * f]; };

  // the seven-sided patches: through the shared hook (chaseBt.mehka) and, from js/world-realizem-bt.js's own soil, by their rim's colour
  function layExtra(all, o, S) {
    const BT = A.chaseBt, was = BT && BT.mehka, get0 = o.scen.get, had = Object.prototype.hasOwnProperty.call(o.scen, 'get'), seen = new Set(); let P = [], c0 = null;
    const own = (g) => { if (!g || seen.has(g)) return g; seen.add(g); const triO = g.triO;
      g.triO = function (a, b, c, col, inn, cb, cc, ...uv) {
        if (!(cb && cb === cc && Math.abs(cb[0] - col[0] * 0.9 - 0.05) + Math.abs(cb[1] - col[1] * 0.9 - 0.07) + Math.abs(cb[2] - col[2] * 0.9 - 0.03) < 1e-6)) return triO.call(this, a, b, c, col, inn, cb, cc, ...uv);
        if (a !== c0) { c0 = a; P = []; } P.push(b); if (P.length > 2 && c === P[0]) { S.patch(a, P, kind(a, col)); c0 = null; } };
      return g; };
    if (BT) BT.mehka = (ctr, Q, col) => S.patch(ctr, Q, kind(ctr, col));
    o.scen.get = function (x, z) { return own(get0.call(this, x, z)); };
    try { return all.call(LK, o); } finally { if (BT) BT.mehka = was; if (had) o.scen.get = get0; else delete o.scen.get; for (const g of seen) delete g.triO; }
  }

  // the overgrown edges of the unpaved ways: along every open edge of their meshes a strip of the ground itself, over the gravel and beside it
  const isTrap = (m) => { const g = m.geometry.attributes, t = m.material.map; return !!(t && t.image && t.image.width === 128 && g.color && g.uv && Math.abs(g.uv.getX(0) - g.position.getX(0) / 2.5) < 1e-3); };
  function edges(root, S) {
    const E = new Map(), key = (x, z) => Math.round(x * 50) + ',' + Math.round(z * 50);
    root.traverse(m => {
      if (!m.isMesh || Array.isArray(m.material) || (m.name !== 'osmWays' && m.name !== 'poti')) return;
      const g = m.geometry, P = g.attributes.position, C = g.attributes.color, H = g.attributes.aPo, I = g.index, n = I ? I.count : P.count, at = (k) => (I ? I.getX(k) : k); if (!C) return;
      for (let k = 0; k + 2 < n; k += 3) {
        const t = [at(k), at(k + 1), at(k + 2)]; if (C.itemSize === 4 && Math.min(...t.map(v => C.getW(v))) < 0.5) continue;
        if (!t.every(v => C.getX(v) - C.getZ(v) > (m.name === 'poti' ? 0.05 : 0.12))) continue;   // (gravel and earth only: asphalt's edge is an edge)
        for (let q = 0; q < 3; q++) { const a = t[q], b = t[(q + 1) % 3], c = t[(q + 2) % 3], ka = key(P.getX(a), P.getZ(a)), kb = key(P.getX(b), P.getZ(b)); if (ka === kb) continue; const id = ka < kb ? ka + '|' + kb : kb + '|' + ka; E.set(id, E.has(id) ? null : [...[a, b, c].map(v => [P.getX(v), P.getY(v), P.getZ(v)]), Math.max(0.3, H ? H.getY(a) : 0.35)]); }
      } });
    let n = 0;
    for (const e of E.values()) {
      if (!e) continue; const [a, b, c, hw] = e, dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); if (l < 0.15) continue;
      let nx = -dz / l, nz = dx / l; if (nx * (c[0] - a[0]) + nz * (c[2] - a[2]) < 0) { nx = -nx; nz = -nz; }   // (towards the way)
      const w = (p) => 0.2 + Math.min(1, 0.35 * hw) * A.NR.n3(p[0] * 14, p[2] * 14), dc = Math.max(0.05, nx * (c[0] - a[0]) + nz * (c[2] - a[2]));
      const tc = ((c[0] - a[0]) * dx + (c[2] - a[2]) * dz) / (l * l), sl = (c[1] - lerp(a[1], b[1], tc)) / dc, B = S.cell(a[0], a[2]), R = [];
      for (const p of [a, b]) { const col = nrGCol(p[0] - nx * 0.5, p[2] - nz * 0.5).slice(0, 3), i = w(p); R.push([S.put(B, [p[0] - nx * 0.4, p[1] + 0.012, p[2] - nz * 0.4], col, 0), S.put(B, [p[0], p[1] + 0.012, p[2]], col, 1), S.put(B, [p[0] + nx * i, p[1] + 0.012 + sl * i, p[2] + nz * i], col, 0)]); S.want.push([B, R[R.length - 1], p[0] - nx * 0.5, p[2] - nz * 0.5]); }
      band(B, R[0], R[1]); n++;
    }
    return n;
  }
  const band = (B, r, t) => { for (let q = 0; q + 1 < r.length; q++) { const [a, b, c, d] = [r[q], r[q + 1], t[q + 1], t[q]], X = (k) => B.p[3 * k], Z = (k) => B.p[3 * k + 2], up = (Z(b) - Z(a)) * (X(c) - X(a)) - (X(b) - X(a)) * (Z(c) - Z(a)) + (Z(c) - Z(a)) * (X(d) - X(a)) - (X(c) - X(a)) * (Z(d) - Z(a)) > 0;   // (two rows of a strip joined, its faces up whichever way round it runs)
    B.i.push(...(up ? [a, b, c, a, c, d] : [a, c, b, a, d, c])); } };

  // what is drawn at (x, z): the highest triangle there of the meshes that pass, as [height, r, g, b] (near: only these cells of 4 m are kept)
  const cell4 = (x, z) => Math.floor(x / 4) * 8192 + Math.floor(z / 4);
  function drawn(root, pass, near) {
    const H = new Map();
    root.traverse(m => {
      if (!m.isMesh || m.isInstancedMesh || Array.isArray(m.material) || !pass(m)) return; const P = m.geometry.attributes.position, C = m.geometry.attributes.color, I = m.geometry.index, c = I ? I.count : P.count;
      for (let k = 0; k + 2 < c; k += 3) {
        const v = [0, 1, 2].map(q => (I ? I.getX(k + q) : k + q)), X = v.map(q => P.getX(q)), Z = v.map(q => P.getZ(q)), i1 = Math.max(...X) / 4, j0 = Math.floor(Math.min(...Z) / 4), j1 = Math.max(...Z) / 4; let t = null;
        for (let i = Math.floor(Math.min(...X) / 4); i <= i1; i++) for (let j = j0; j <= j1; j++) { const id = i * 8192 + j; if (near && !near.has(id)) continue; t = t || [X, Z, v, P, C]; const L = H.get(id); L ? L.push(t) : H.set(id, [t]); }
      } });
    return (x, z) => { let o = null;
      for (const [X, Z, v, P, C] of H.get(cell4(x, z)) || []) { const d = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]); if (Math.abs(d) < 1e-6) continue;
        const a = ((Z[1] - Z[2]) * (x - X[2]) + (X[2] - X[1]) * (z - Z[2])) / d, b = ((Z[2] - Z[0]) * (x - X[2]) + (X[0] - X[2]) * (z - Z[2])) / d; if (a < -0.01 || b < -0.01 || a + b > 1.01) continue;
        const mix = (f) => a * f(v[0]) + b * f(v[1]) + (1 - a - b) * f(v[2]), y = mix(q => P.getY(q)); if (!o || y > o[0]) o = [y, mix(q => C.getX(q)), mix(q => C.getY(q)), mix(q => C.getZ(q))]; }
      return o; };
  }
  // the strips in the colour of the ground drawn beside them: along the track that is the broad verge, and not the terrain under it, whose colour they were laid in
  function asGround(root, S, mat) {
    const at = drawn(root, m => m.material === mat, new Set(S.want.map(w => cell4(w[2], w[3]))));
    for (const [B, ks, x, z] of S.want) { const c = at(x, z); if (c) for (const k of ks) for (let q = 0; q < 3; q++) B.c[4 * k + q] = c[q + 1]; }
    S.want.length = 0;
  }

  // the traps' edges: OpenStreetMap draws a trap with straight lines and sharp corners. The ground grows over it from outside, a hand's breadth along the track and the barriers, in bays of up to a metre and a half at
  // the ends, and the corners are round. For the look only: T.sand, the figures the cars drive on, stays as it is
  function trapEdges(root, S) {
    const T = A.T, N = T.px.length, n3 = A.NR.n3, bed = drawn(root, isTrap), yAt = (x, z, y0) => { const h = bed(x, z); return h ? h[0] : y0; }; let n = 0;   // (the drawn heights, the ruts' too)
    for (const side of [-1, 1]) {
      const G = T.sand[side > 0 ? 1 : 0], br = side > 0 ? T.br : T.bl, o1 = (i) => Math.min(G[2 * i + 1], br[i] - 0.1), o0 = (i) => Math.min(G[2 * i], o1(i)), on = (i) => { const j = (i + 1) % N; return o1(i) > 0 && o1(j) > 0 && (o1(i) > o0(i) || o1(j) > o0(j)); };
      let s = 0; while (s < N && on(s)) s++;
      for (let t = 0; t < N; t++) {
        if (!on((s + t) % N)) continue; const Q = []; let k = t; while (k < N && on((s + k) % N)) Q.push((s + k++) % N); Q.push((s + k) % N); t = k;
        // its outline, a point every ~0.8 m (the corners among them): x, z, how much it runs across the track
        const V = [...Q.map(i => [i, o0(i)]), ...Q.slice().reverse().map(i => [i, o1(i)])].map(([i, o]) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o, i]), O = [];
        V.forEach((a, q) => { const b = V[(q + 1) % V.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), c = Math.max(1, Math.round(l / 0.8)); if (l < 0.05) return; const x = Math.abs((b[0] - a[0]) * T.nx[a[2]] + (b[1] - a[1]) * T.nz[a[2]]) / l; for (let g = 0; g < c; g++) O.push([lerp(a[0], b[0], g / c), lerp(a[1], b[1], g / c), sstep(0.2, 0.55, x)]); });
        const M = O.length, sm = (L) => L.map((p, q) => p.map((v, c) => { let r = 0; for (let e = -2; e <= 2; e++) r += L[(q + e + M) % M][c]; return r / 5; })), F = sm(sm(sm(O)));   // (a mean over ~2 m each way: the corners round)
        let ar = 0; O.forEach((p, q) => { const r = O[(q + 1) % M]; ar += p[0] * r[1] - r[0] * p[1]; }); const inw = ar > 0 ? 1 : -1, B = S.cell(O[0][0], O[0][1]), R = [];
        for (let q = 0; q < M; q++) {
          const [x, z] = O[q], [fx, fz, e] = F[q], a = F[(q + M - 1) % M], b = F[(q + 1) % M], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * inw, nz = (b[0] - a[0]) / l * inw;
          const big = n3(x * 12, z * 12), fine = n3(x * 34 + 90, z * 34), d = Math.max(lerp(0.3 * fine, 1.5 * big * big + 0.5 * fine, e), 0.05 - ((fx - x) * nx + (fz - z) * nz)), g = 0.35 + 0.5 * fine, y = yAt(x, z, T.hy ? T.hy[0] : 0);
          const col = nrGCol(x - nx * 0.5, z - nz * 0.5).slice(0, 3), at = (px, pz, al) => S.put(B, [px, yAt(px, pz, y) + 0.012, pz], col, al);
          R.push([at(x - nx * 0.4, z - nz * 0.4, 0), at(x, z, 1), at(fx + nx * d, fz + nz * d, 1), at(fx + nx * (d + g), fz + nz * (d + g), 0)]); S.want.push([B, R[q], x - nx * 0.5, z - nz * 0.5]);
        }
        for (let q = 0; q < M; q++) band(B, R[q], R[(q + 1) % M]); n += M;
      }
    }
    return n;
  }

  // the unmown grassland's stems: thin blades in loose bunches, 0.4–0.8 m, off the ways and the lap's verge
  function stems(root) {
    const R = rng(7129), P = [], C = [], N = [], way = LK.onWay || (() => false); let n = 0;
    GRASSLAND.forEach((g, gi) => {
      const p0 = P.length; for (let z = g.z0; z < g.z1; z += 1.9) for (let x = g.x0; x < g.x1; x += 1.9) {
        const px = x + R() * 1.9, pz = z + R() * 1.9, h = 0.4 + R() * 0.4, t = R(), a0 = R() * 6.283; if (!inPoly(g.P, px, pz)) continue;
        const near = nrNear(px, pz); if (near.i < 0 || near.dd < 1.2 || near.dd > 45 || nrLC(px, pz) === 2 || way(px, pz, 0.5)) continue;
        const y = nrGround(px, pz) - 0.04, hi = [lerp(0.44, 0.66, t), lerp(0.5, 0.58, t), lerp(0.22, 0.34, t)], lo = [0.2, 0.29, 0.11];
        for (let k = 0; k < 5; k++) { const a = a0 + k * 2.4, r = 0.12 + 0.16 * ((k * 7) % 5) / 4, bx = px + Math.cos(a) * r, bz = pz + Math.sin(a) * r, ux = -Math.sin(a) * 0.05, uz = Math.cos(a) * 0.05, hk = h * (0.7 + 0.1 * k % 0.4);
          P.push(bx - ux, y, bz - uz, bx + ux, y, bz + uz, bx + Math.cos(a) * 0.2, y + hk, bz + Math.sin(a) * 0.2); C.push(...lo, ...lo, ...hi); for (let q = 0; q < 3; q++) N.push(0, 1, 0); }
        n++;
      }
    });
    if (!n) return 0;
    const cells = new Map(); for (let k = 0; k < P.length; k += 9) { const id = Math.floor(P[k] / 128) + ',' + Math.floor(P[k + 2] / 128); let L = cells.get(id); if (!L) cells.set(id, L = []); L.push(k); }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    for (const L of cells.values()) { const g = new THREE.BufferGeometry(), pick = (S) => { const o = new Float32Array(L.length * 9); L.forEach((k, i) => { for (let q = 0; q < 9; q++) o[i * 9 + q] = S[k + q]; }); return new THREE.BufferAttribute(o, 3); }; g.setAttribute('position', pick(P)); g.setAttribute('color', pick(C)); g.setAttribute('normal', pick(N));
      const m = new THREE.Mesh(g, mat); m.name = 'travnik'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    return n;
  }

  World.ext.bikernieki = function* (scene, tex, opts, api) {
    const cut = !opts || opts.tier !== 0, S = soft('robMehki'), E = soft('robPoti'), all = LK.extra, ground = LK.ground; let pic = null, tla = null, map = null, tlaMat = null, gCol = null, nStem = 0, out;
    try {
      LK.ground = (m, ownTex) => { if (ground) ground(m, ownTex); pic = ownTex(leafTex()); if (cut) { tlaMat = m; map = m.map; tla = ownTex(tlaTex()); m.userData.grassLook = true; patch(m, 'bkTlaN', TLA, tla, FAR); } };   // (marked: World's grassLook would put its own shader in place of this one)
      LK.extra = (o) => { gCol = A.NR.G.col; const r = cut ? layExtra(all, o, S) : all.call(LK, o); if (cut) nStem = stems(o.root); return r; };
      const it = inner(scene, tex, opts, api); out = it && typeof it.next === 'function' ? yield* it : it;
    } finally { LK.extra = all; LK.ground = ground; }
    const root = out.root, st = LK.videz7 = { patches: S.n, edges: 0, stems: nStem, crowns: 0, gravel: 0 };
    yield;
    const G = A.NR.G; G.col = gCol; if (cut) { st.edges = edges(root, E); st.trapEdges = trapEdges(root, E); asGround(root, E, tlaMat); } G.col = null;   // (the ground's colours, let go by the builder at its end: once more for the strips)
    if (cut) for (const [B, lift] of [[S, false], [E, true]]) { const sm = softMat(lift, map); sm.userData.grassLook = true; patch(sm, 'bkRobN', TLA + RIM, tla, FAR); B.done(root, sm); }
    const low = new THREE.MeshLambertMaterial({ vertexColors: true }); patch(low, 'bkLow' + cut, LOW(cut), pic);
    const trees = new Set(), beds = new Set(), ways = new Set(), paths = new Set(), T = A.T, sine = (x, z) => 1 + 0.08 * Math.sin(x * 0.23 + 2 * Math.sin(z * 0.19)) + 0.06 * Math.sin(z * 0.61 + x * 0.14) + 0.04 * Math.sin(x * 1.7 - z * 1.3);
    root.traverse(m => {
      if (!m.isMesh || Array.isArray(m.material)) return;
      if (m.isInstancedMesh && m.userData.tb) trees.add(m.material);
      else if (m.name === 'woodFloor') m.material = low;
      else if (m.name === 'osmWays') ways.add(m.material);
      else if (m.name === 'poti') paths.add(m.material);
      else if (isTrap(m)) {   // the traps: the builder's waves taken out of the colours, low broad unevenness left
        const { position: P, color: C } = m.geometry.attributes, O = new Float32Array(P.count * 3);
        for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k), f = (0.97 + 0.08 * (A.NR.n3(x * 0.9, z * 0.9) - 0.5)) / (C.getX(k) > 0.7 ? sine(x, z) : 1); C.setXYZ(k, C.getX(k) * f, C.getY(k) * f, C.getZ(k) * f);
          if (cut) { const i = nrNear(x, z).i; if (i >= 0) O[3 * k] = Math.abs((x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]); } }   // (metres from the track's middle: the harrow's furrows run along it)
        if (cut) m.geometry.setAttribute('aPo', new THREE.BufferAttribute(O, 3)); C.needsUpdate = true; st.gravel++; beds.add(m.material);
      }
    });
    for (const m of beds) patch(m, 'bkPr' + cut, cut ? PROD : GRAV, cut ? tla : pic, FAR, '\n#define uVzK ( uVzK * 0.15 )', cut);   // (js/vzmetenje.js shades every sand as wind-blown waves, as on a dune: a raked trap has hardly any)
    if (cut) for (const m of ways) patch(m, 'bkPot', POT, tla, FAR, '', true);
    if (cut) for (const m of paths) patch(m, 'bkStz', STZ, tla, FAR, '\n#define uVzK ( uVzK * 0.15 )');
    for (const m of trees) { patch(m, cut ? 'bkKrT' : 'bkKr', cut ? TREE : CROWN(cut), pic, EVER, cut ? CL : '', 'inst'); st.crowns++; }
    // (only the instanced ones: the world's own joined meshes are of the same material, and with an attribute more js/world-ljudje.js no longer finds the stands' roofs among them)
    const Z = new Map(), zero = (n) => { let a = Z.get(n); if (!a) Z.set(n, a = new THREE.BufferAttribute(new Float32Array(n * 3), 3)); return a; };   // (the plain shapes: aPo = 0)
    root.traverse(m => { if (m.isInstancedMesh && trees.has(m.material) && !m.geometry.attributes.aPo) m.geometry.setAttribute('aPo', zero(m.geometry.attributes.position.count)); });
    return out;
  };
})();
