/* =========================================================================
   RENDER — the sun's shadow box (Grafika AAA, docs/grafika-aaa.md on the branch raziskava/grafika-aaa: H6 and H7).
   H6, a soft edge of the shadow box: the sun's shadows are drawn only inside its box (on NIZKA fitted round the ground the camera sees, on
   SREDNJA and VISOKA a 160 m square round the view's centre: js/render.js fitShadow), and where the box ends a shadow ended in a straight
   line across the road ahead (Spa, Belgija, m 3420 on VISOKA). On a track of ROB, on SREDNJA and VISOKA, the shadows fade out over the
   last ROB_M metres inside the box's edges instead (the shadow's darkness × smoothstep of the distance to the nearest edge), so the box's
   edge no longer shows.
   (The light rectangle on the slope at Killar, Indija, m 1780 is not the box's edge but the terrain's own shading: the same with a box
   three times as large; H6 leaves it.) Not on NIZKA (the user, 26. 11.): its fitted box's edge is the screen's, and there the fade lit
   real trees' shadows at the view's side (Killar m 1300, upright).
   How: three.js r128's shadow part of the shaders (THREE.ShaderChunk.shadowmap_pars_fragment) is changed here once, when the page loads,
   before any shader is compiled (the menu's, the garage's, the race's): r128 does not count a chunk's text in its programs' key, so a
   program compiled before the change would be used on as it was. getShadow becomes a wrapper round the old one, which fades by the uniform
   uShEdge (the fade's width in the box's own units, x and y); every material gets that one uniform object (Material.onBuild, called by
   three.js before onBeforeCompile each time a material's program is built), so a value set here reaches them all without new programs.
   uShEdge 0 (everywhere but a track of ROB on SREDNJA and VISOKA: NIZKA, the frozen tracks, the menu, the garage and its showroom, the
   cars' pictures) skips the fade in the shader: the picture the same to the bit as before.
   H7, the fitted box on SREDNJA and VISOKA too (only where FIT, after H0's measurement: the box smaller, so fewer casters in the shadow pass
   and finer shadows); debug.fit (the perf test's --h0 rows) sets it on (1) or off (0) on every track, null as FIT says; debug.rob the same
   for H6 (tests/browser/senca.test.mjs, tools/shot.mjs).
   Soft and calm shadows (veja grafika/svetloba-2512, 25. 12. 2026) on the tracks of js/render-svetloba.js's light (svet.on: the live ones and
   Monaco); a frozen track, the menu and the garage as before, to the bit:
   - the filter (uShSoft 1): three.js's PCF takes 17 whole samples at steps of whole texels, so a shadow's edge is a staircase of them; here
     the 16 samples of its PCF_SOFT, weighed by the point's place inside its texel: a smooth edge about 2.4 texels wide (6 to 38 cm: a crown
     10 m up blurs its shadow by 13 cm, a house of 20 m by 26). r128's own PCF_SOFT would be a program of its own for every material, on the
     frozen tracks too. Not with the plain shadows of a weak phone (shadowLite: THREE.BasicShadowMap has no such branch);
     On NIZKA (uShSoft 2; 28. 12.) four samples, not 16: the edge one texel wide (6 to 14 cm) instead of 2.4. Every pixel of the ground paid for
     the 16 (docs/hitrost-nizka.md);
   - the grid (calm, js/render.js fitShadow): the 160 m square is set on the shadow map's texels in the sun's own axes, as the fitted box is.
     Set in the world's x and z before, it moved by a part of a texel every frame, and every edge of a shadow shimmered at speed;
   - the fitted box keeps its size until it needs one KEEP metres smaller: each new size is a new grid, and the edges jump once;
   - H6 on every one of them (above NIZKA). In a fitted box the fade is narrower, FIT_M: its edge stands close to the view's.
   - the crowns (plants, LEAF): a tree's shape is a closed body of some 60 triangles and its shadow was one dark patch. A real crown lets the
     sun through between its leaves, more so towards its rim: specks of light, each a picture of the sun (9 cm wide from 10 m up). Here the
     shadow pass alone leaves those holes out of the green instanced plants (js/world.js IChunks marks them, userData.th), by a small picture
     laid across the light's rays and fixed to each plant, so the specks stand still. The trunk and small bushes stay whole. No draw call and
     no triangle more. Not on NIZKA (a crown's shadow there is a body of 8 triangles) nor with the plain shadows (shadowLite);
   - the trees a track builds without a shadow (tree; Chapman: every one of its 5868) seemed to float over the slope: a chunk of them now
     casts when one at least TREE metres high stands within NEAR metres of the road's barrier. The far woods, the maize and the shrubs stay
     without, as their tracks chose them. On Chapman 5 to 7 draw calls and 5 to 22 thousand triangles more a frame; twelve other live tracks
     have one to three such chunks, the rest none.
   The uniforms are set for the drawing of the race's scene (box) and 0 again after it (off).
   Render.ext.senca: { ROB, FIT, ROB_M, FIT_M, KEEP, TREE, NEAR, LEAF, uniform, soft, holes, on(def, tier), fit(tier, def), calm(def),
   plants(world, def, tier), leaves(sh, lf), box(sc, def, tier, lite), off(), debug } (js/render.js buildWorldSteps: plants; fitShadow: fit, calm, box; frame: off)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const ROB = new Set(['spa', 'killar']);   // (H6 on these tracks: the pilot, N4; the others in G0, each with its own look)
  const FIT = new Set();   // (H7 on these tracks, SREDNJA and VISOKA; NIZKA fits its box everywhere, as before)
  const ROB_M = 12;   // (the fade's width, m: NIZKA's margin round the view's corners, so on the ground the camera sees the shadows stay whole)
  const FIT_M = 4;   // (the same in a fitted box: a slope beside the road reaches into the margin, and its shadows stay whole)
  const KEEP = 32;   // (m: a fitted box shrinks only when it needs more than this less)
  const TREE = 3, NEAR = 40;   // (m: the height of a tree that has to throw a shadow, and how near the road's barrier it stands)
  // (the crowns: the picture's side, m; the share of holes inside a crown and at its rim; whole within axis metres of the trunk's middle)
  const LEAF = { tile: 8, inside: 0.24, rim: 0.7, axis: 0.4 };
  const uniform = { value: new THREE.Vector2(0, 0) }, soft = { value: 0 }, holes = { value: new THREE.Vector4(1 / LEAF.tile, 0, 0, LEAF.axis) };
  const debug = { fit: null, rob: null, soft: null, leaf: null, low: null };   // (soft: the filter and the calm grid, leaf: the crowns' holes, low: the four-texel filter, 0 or 1 for the harness; null as calm and the quality say)
  const real = (def) => !!def && !def.test && !def.pending;
  const calm = (def) => debug.soft != null ? !!debug.soft : !!(def && Render.ext.svet && Render.ext.svet.on(def));   // (js/render-svetloba.js is loaded after this file)
  const on = (def, tier) => debug.rob != null ? !!debug.rob : tier > 0 && (calm(def) || (real(def) && ROB.has(def.id)));   // (not on NIZKA: the user, 26. 11., #382, H6 option 1)

  // the shader: getShadow wrapped (the old one renamed), the wrapper before getPointShadow, in the same #ifdef USE_SHADOWMAP block
  {
    const C = THREE.ShaderChunk, src = C.shadowmap_pars_fragment;
    const head = 'float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {';
    const pt = 'float getPointShadow(';
    // (three.js r128's PCF_SOFT branch: nine samples each blended between the texels' four, 16 of the map in all)
    const at = (x, y) => 'texture2DCompare( shadowMap, uv + vec2( ' + x + ', ' + y + ' ) * d, z )';
    const SOFT = [
      '#if defined( SHADOWMAP_TYPE_PCF )',
      'uniform float uShSoft;',
      'float getShadowSoft( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, vec4 shadowCoord ) {',
      '  vec3 c = shadowCoord.xyz / shadowCoord.w; float z = c.z + shadowBias;',
      '  if ( c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || z > 1.0 ) return 1.0;',
      '  vec2 d = 1.0 / shadowMapSize, f = fract( c.xy * shadowMapSize + 0.5 ), uv = c.xy - f * d;',
      '  return ( ' + [at('0.0', '0.0'), at('1.0', '0.0'), at('0.0', '1.0'), at('1.0', '1.0'),
        'mix( ' + at('-1.0', '0.0') + ', ' + at('2.0', '0.0') + ', f.x )', 'mix( ' + at('-1.0', '1.0') + ', ' + at('2.0', '1.0') + ', f.x )',
        'mix( ' + at('0.0', '-1.0') + ', ' + at('0.0', '2.0') + ', f.y )', 'mix( ' + at('1.0', '-1.0') + ', ' + at('1.0', '2.0') + ', f.y )',
        'mix( mix( ' + at('-1.0', '-1.0') + ', ' + at('2.0', '-1.0') + ', f.x ), mix( ' + at('-1.0', '2.0') + ', ' + at('2.0', '2.0') + ', f.x ), f.y )'].join('\n    + ') + ' ) / 9.0;',
      '}',
      // NIZKA (uShSoft 2): only the map's four texels round the point, blended by its place between them
      'float getShadowLow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, vec4 shadowCoord ) {',
      '  vec3 c = shadowCoord.xyz / shadowCoord.w; float z = c.z + shadowBias;',
      '  if ( c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || z > 1.0 ) return 1.0;',
      '  vec2 d = 1.0 / shadowMapSize, f = fract( c.xy * shadowMapSize + 0.5 ), uv = c.xy - f * d;',
      '  return mix( mix( ' + at('0.0', '0.0') + ', ' + at('1.0', '0.0') + ', f.x ), mix( ' + at('0.0', '1.0') + ', ' + at('1.0', '1.0') + ', f.x ), f.y );',
      '}',
      '#endif', ''].join('\n');
    if (src.split(head).length === 2 && src.split(pt).length === 2) {
      C.shadowmap_pars_fragment = src.replace(head, head.replace('getShadow(', 'getShadowH6(')).replace(pt,
        'uniform vec2 uShEdge;\n' + SOFT +
        '\t' + head + '\n' +
        '\t\tfloat s;\n' +
        '\t\t#if defined( SHADOWMAP_TYPE_PCF )\n' +
        '\t\tif ( uShSoft > 1.5 ) s = getShadowLow( shadowMap, shadowMapSize, shadowBias, shadowCoord );\n' +
        '\t\telse if ( uShSoft > 0.0 ) s = getShadowSoft( shadowMap, shadowMapSize, shadowBias, shadowCoord ); else\n' +
        '\t\t#endif\n' +
        '\t\ts = getShadowH6( shadowMap, shadowMapSize, shadowBias, shadowRadius, shadowCoord );\n' +
        '\t\tif ( uShEdge.x > 0.0 ) {\n' +
        '\t\t\tvec2 c = shadowCoord.xy / shadowCoord.w;\n' +
        '\t\t\tvec2 e = min( c, 1.0 - c ) / uShEdge;\n' +
        '\t\t\ts = mix( 1.0, s, smoothstep( 0.0, 1.0, clamp( min( e.x, e.y ), 0.0, 1.0 ) ) );\n' +
        '\t\t}\n' +
        '\t\treturn s;\n' +
        '\t}\n\t' + pt);
      const b0 = THREE.Material.prototype.onBuild;
      THREE.Material.prototype.onBuild = function (sh, r) { if (sh && sh.uniforms) { sh.uniforms.uShEdge = uniform; sh.uniforms.uShSoft = soft; } return b0.call(this, sh, r); };
    } else console.warn('render-senca: three.js shadow chunk not as expected, H6 off');
  }

  // H7: is the box fitted on this tier (1 SREDNJA, 2 VISOKA) and track
  function fit(tier, def) { return debug.fit != null ? !!debug.fit : tier > 0 && real(def) && FIT.has(def.id); }
  // the crowns' holes: one picture and one depth material for every plant of every track, made with the first world that needs them
  const leaf = { value: null }; let leafMat = null, copyMat = null, from = null; const first = [];
  // 128 x 128 numbers, repeating: broad and middling patches (value noise, 5 and 13 to a side) and 1100 round specks 5 to 20 cm in radius, then
  // each number replaced by its rank, so that »above 1 - k« is a share k of the picture whatever k is
  function leafTex() {
    const N = 128; let a = 7; const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const V = new Float32Array(N * N), S = new Float32Array(N * N);
    for (const [c, w] of [[5, 0.5], [13, 0.35]]) {
      const G = Array.from({ length: c * c }, rnd), ease = (f) => f * f * (3 - 2 * f), g = (i, j) => G[(j % c) * c + i % c];
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const u = x / N * c, v = y / N * c, i = Math.floor(u), j = Math.floor(v), s = ease(u - i), t = ease(v - j);
        V[y * N + x] += w * ((g(i, j) * (1 - s) + g(i + 1, j) * s) * (1 - t) + (g(i, j + 1) * (1 - s) + g(i + 1, j + 1) * s) * t); } }
    for (let k = 0; k < 1100; k++) {
      const u = rnd(), r = (0.05 + 0.15 * u * u * u) / LEAF.tile * N, cx = rnd() * N, cy = rnd() * N, w = 0.6 + 0.4 * rnd(), q = Math.ceil(r * 2);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) {
        const x = Math.floor(cx) + i, y = Math.floor(cy) + j, v = w * Math.max(0, 1 - 0.5 * Math.hypot(x + 0.5 - cx, y + 0.5 - cy) / r), p = ((y % N + N) % N) * N + (x % N + N) % N;
        if (v > S[p]) S[p] = v; } }
    for (let p = 0; p < V.length; p++) V[p] += 0.5 * S[p];
    const D = new Uint8Array(N * N); Array.from(V.keys()).sort((p, q) => V[p] - V[q]).forEach((p, k) => { D[p] = Math.round(k / (N * N - 1) * 255); });
    const t = new THREE.DataTexture(D, N, N, THREE.LuminanceFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  }
  // the picture and its numbers for a depth material's shader, and the holes in its fragment part (the vertex part fills vLf: here, and in js/world-vrste.js for the crown's silhouette; lf: how the fragment part reads it)
  function leaves(sh, lf) {
    if (!leaf.value) World.api.ownRnd(() => { leaf.value = leafTex(); });
    sh.uniforms.uLeaf = leaf; sh.uniforms.uHoles = holes;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uLeaf; uniform vec4 uHoles; varying vec4 vLf;').replace('#include <logdepthbuf_fragment>', ['#include <logdepthbuf_fragment>', 'vec4 lf = ' + (lf || 'vLf') + ';',
      'if ( uHoles.z > 0.0 && lf.z > uHoles.w && texture2D( uLeaf, lf.xy ).r > 1.0 - mix( uHoles.z, uHoles.y, smoothstep( 0.0, 0.65, lf.w ) ) ) discard;'].join('\n'));
  }
  function leafDepth() {
    const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    m.customProgramCacheKey = () => 'senca-leaf';
    m.onBeforeCompile = (sh) => {
      leaves(sh);
      // (vLf: the place in the picture, across the light's rays from the plant's foot; the distance from the trunk's middle, m; how squarely the crown's side faces the sun, 0 at its rim)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec4 uHoles; varying vec4 vLf;').replace('#include <project_vertex>', ['#include <project_vertex>',
        'vLf = vec4( 0.0 );', '#ifdef USE_INSTANCING',
        'vec4 lo = modelViewMatrix * vec4( instanceMatrix[ 3 ].xyz, 1.0 ); vec3 ln = mat3( modelViewMatrix ) * mat3( instanceMatrix ) * normal;',
        'vLf = vec4( ( mvPosition.xy - lo.xy ) * uHoles.x + fract( instanceMatrix[ 3 ].xz * 0.37 ), length( transformed.xz ) * length( instanceMatrix[ 0 ].xyz ), dot( ln, ln ) > 1e-8 ? abs( normalize( ln ).z ) : 1.0 );',
        '#endif'].join('\n'));
    };
    return m;
  }
  // does a chunk of plants hold a tree near the road (H: the heights of the shapes seen so far, a shape's numbers to its height)
  function tree(o, H) {
    const g = o.geometry.attributes, p = (o.userData.tb || o.geometry).attributes.position, e = o.instanceMatrix.array, x = o.position.x, z = o.position.z; if (!o.userData.vb || g.aPart || g.aCrowd) return false;
    let h = H.get(p.array); if (h == null) { let a = 1e9, b = -1e9; for (let i = 0; i < p.count; i++) { const y = p.getY(i); a = Math.min(a, y); b = Math.max(b, y); } H.set(p.array, h = b - a); }
    for (let n = 0; n < o.count * 16; n += 16) if (h * Math.hypot(e[n + 4], e[n + 5], e[n + 6]) >= TREE && World.api.clearance(x + e[n + 12], z + e[n + 14]) < NEAR) return true;
    return false;
  }
  // a plant drawn as a picture (a flat card that its shader sizes and turns to the camera) has no shape of its own to cast: the builder's shape
  // does it, a copy that only the shadow pass draws, beside NIZKA's (world.shadowLo)
  function copy(o) {
    const b = o.userData.tb, g = new THREE.BufferGeometry(); g.setAttribute('position', b.attributes.position); if (b.index) g.setIndex(b.index); g.boundingSphere = o.geometry.boundingSphere;
    const m = new THREE.InstancedMesh(g, copyMat || (copyMat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), o.count); m.instanceMatrix = o.instanceMatrix;
    m.position.copy(o.position); m.updateMatrix(); m.matrixAutoUpdate = false; m.frustumCulled = m.castShadow = true; m.visible = false; o.parent.add(m); return m;
  }
  // a new world, before the season paints it: from SREDNJA up its trees near the road all cast, and its green instanced plants cast their
  // shadows through that material. How many
  function plants(world, def, tier) {
    gone(); if (!world || !world.root || !calm(def)) return 0;
    const n = tier < 1 ? 0 : crowns(world); World.api.ownRnd(() => ready(world)); return n;
  }
  function crowns(world) {
    const own = World.api.ownRnd, list = world.shadowLo || (world.shadowLo = []), lo = new Map(list.map(([m, of]) => [of, m])), H = new Map(), all = []; let n = 0;
    world.root.traverse((o) => { if (o.isInstancedMesh && o.userData.th) all.push(o); });
    for (const o of all) { let m = lo.get(o) || o; const b = o.userData.tb;
      if (m === o && !o.castShadow && tree(o, H)) { if (!b || b.attributes.position === o.geometry.attributes.position) o.castShadow = true; else list.push([m = own(() => copy(o)), o]); }
      if (!m.castShadow || m.customDepthMaterial || (b && b.userData.open)) continue;   // (open: a palm of single fronds, the light already falls between them; with holes in them too its shadow was only crumbs)
      m.customDepthMaterial = leafMat || (leafMat = own(leafDepth)); n++; }
    return n;
  }
  // the shadow pass makes its shader programs only when a caster first comes into the sun's box: a herd or a tree met on the road, so a hitch
  // in the race. A stand-in of no size for every kind of caster this world has goes into the shadow map of the first frame alone (as the
  // copies: world.shadowLo), and all are ready behind the loading screen
  function ready(world) {
    const seen = new Set(), side = (m) => (m.shadowSide != null ? m.shadowSide : m.side), no = new THREE.Matrix4().makeScale(0, 0, 0), of = { visible: true, userData: {} };
    from = world.shadowLo || (world.shadowLo = []);
    world.root.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || !o.castShadow) return;
      const d = o.customDepthMaterial, k = [d ? d.uuid : '', o.isInstancedMesh ? (o.instanceColor ? 2 : 1) : 0, [].concat(o.material).map(side)].join(); if (seen.has(k)) return; seen.add(k);
      const m = o.isInstancedMesh ? new THREE.InstancedMesh(o.geometry, o.material, 1) : new THREE.Mesh(o.geometry, o.material);
      if (o.isInstancedMesh) { m.setMatrixAt(0, no); if (o.instanceColor) m.setColorAt(0, new THREE.Color(1, 1, 1)); }
      m.matrixAutoUpdate = m.frustumCulled = m.visible = false; m.matrix.copy(no); m.matrixWorld.copy(no); m.castShadow = true; if (d) m.customDepthMaterial = d;
      Render.scene.add(m); first.push([m, of]);
    });
    from.push(...first);
  }
  function gone() { for (const e of first) { const m = e[0]; from.splice(from.indexOf(e), 1); if (m.parent) m.parent.remove(m); if (m.dispose) m.dispose(); } first.length = 0; from = null; }

  // every frame, once the box is set (sc: the sun's shadow camera, tier 0 NIZKA, 1 SREDNJA, 2 VISOKA; lite: the plain shadows of a weak
  // phone): the filter, the crowns' holes, and the fade's width on SREDNJA and VISOKA, else 0
  function box(sc, def, tier, lite) {
    const w = sc.right - sc.left, h = sc.top - sc.bottom, m = w > 159.5 && h > 159.5 ? ROB_M : FIT_M, k = (debug.leaf != null ? debug.leaf : calm(def) && !lite) ? 1 : 0;
    soft.value = !calm(def) ? 0 : (debug.low != null ? debug.low : tier === 0) ? 2 : 1; holes.value.set(1 / LEAF.tile, k * LEAF.inside, k * LEAF.rim, LEAF.axis);
    if (on(def, tier) && w > 0 && h > 0) uniform.value.set(Math.min(0.5, m / w), Math.min(0.5, m / h));
    else uniform.value.set(0, 0);
  }
  // the race's scene is drawn: the garage, the showroom and the cars' pictures get their shadows as before
  function off() { soft.value = 0; uniform.value.set(0, 0); gone(); }

  Render.ext.senca = { ROB, FIT, ROB_M, FIT_M, KEEP, TREE, NEAR, LEAF, uniform, soft, holes, on, fit, calm, plants, leaves, box, off, debug };
})();
