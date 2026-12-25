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
   - the grid (calm, js/render.js fitShadow): the 160 m square is set on the shadow map's texels in the sun's own axes, as the fitted box is.
     Set in the world's x and z before, it moved by a part of a texel every frame, and every edge of a shadow shimmered at speed;
   - the fitted box keeps its size until it needs one KEEP metres smaller: each new size is a new grid, and the edges jump once;
   - H6 on every one of them (above NIZKA). In a fitted box the fade is narrower, FIT_M: its edge stands close to the view's.
   Both uniforms are set for the drawing of the race's scene (box) and 0 again after it (off).
   Render.ext.senca: { ROB, FIT, ROB_M, FIT_M, KEEP, uniform, soft, on(def, tier), fit(tier, def), calm(def), box(sc, def, tier), off(), debug }
   (js/render.js fitShadow: fit, calm, box; frame: off)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const ROB = new Set(['spa', 'killar']);   // (H6 on these tracks: the pilot, N4; the others in G0, each with its own look)
  const FIT = new Set();   // (H7 on these tracks, SREDNJA and VISOKA; NIZKA fits its box everywhere, as before)
  const ROB_M = 12;   // (the fade's width, m: NIZKA's margin round the view's corners, so on the ground the camera sees the shadows stay whole)
  const FIT_M = 4;   // (the same in a fitted box: a slope beside the road reaches into the margin, and its shadows stay whole)
  const KEEP = 32;   // (m: a fitted box shrinks only when it needs more than this less)
  const uniform = { value: new THREE.Vector2(0, 0) }, soft = { value: 0 };
  const debug = { fit: null, rob: null, soft: null };   // (soft: the filter and the calm grid, 0 or 1 for the harness; null as calm says)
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
      '#endif', ''].join('\n');
    if (src.split(head).length === 2 && src.split(pt).length === 2) {
      C.shadowmap_pars_fragment = src.replace(head, head.replace('getShadow(', 'getShadowH6(')).replace(pt,
        'uniform vec2 uShEdge;\n' + SOFT +
        '\t' + head + '\n' +
        '\t\tfloat s;\n' +
        '\t\t#if defined( SHADOWMAP_TYPE_PCF )\n' +
        '\t\tif ( uShSoft > 0.0 ) s = getShadowSoft( shadowMap, shadowMapSize, shadowBias, shadowCoord ); else\n' +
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
  // every frame, once the box is set (sc: the sun's shadow camera, tier 0 NIZKA, 1 SREDNJA, 2 VISOKA): the filter, and the fade's width on
  // SREDNJA and VISOKA, else 0
  function box(sc, def, tier) {
    const w = sc.right - sc.left, h = sc.top - sc.bottom, m = w > 159.5 && h > 159.5 ? ROB_M : FIT_M;
    soft.value = calm(def) ? 1 : 0;
    if (on(def, tier) && w > 0 && h > 0) uniform.value.set(Math.min(0.5, m / w), Math.min(0.5, m / h));
    else uniform.value.set(0, 0);
  }
  // the race's scene is drawn: the garage, the showroom and the cars' pictures get their shadows as before
  function off() { soft.value = 0; uniform.value.set(0, 0); }

  Render.ext.senca = { ROB, FIT, ROB_M, FIT_M, KEEP, uniform, soft, on, fit, calm, box, off, debug };
})();
