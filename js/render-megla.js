/* =========================================================================
   RENDER — height fog (Grafika AAA, Srednji paket, G0, H4: docs/grafika-aaa.md on raziskava/grafika-aaa).
   A real track that names its air (def.megla: { vid: the visibility at the track's lowest point, km; H: the haze's scale height, m }; the
   numbers the track's own assumption in docs/proge/<id>.md) gets a haze that is thickest low down and thins with height: the valley under
   the road and the far, low ground paler than the near slope above it, a little brighter towards the sun (the light scattered forward).
   It is added on top of the scene's fog (scene.fog, changed in place by js/render.js every frame, also Pikes Peak's own), never instead of
   it, never a new fog object nor another kind of fog (that would compile every material again).
   The density: β0 = 3.912 / visibility (the meteorological visibility: the contrast threshold 2 %) at the lowest point of the road, β(h) = β0 ·
   exp(−(h − h0) / H) above it; along a view ray of length d from the camera (height hc) to a vertex Δh higher, the optical depth is
   β0 · exp(−(hc − h0) / H) · d · (1 − exp(−Δh / H)) / (Δh / H), the haze's share 1 − exp(−depth); nothing nearer than NEAR (the player's car
   as it was). Per vertex (a varying), the world's height and the camera's from the view matrix (WebGL1: no inverse in the shader; three.js r128
   sets cameraPosition only for some materials: in the ground's, the trees' and the rocks' it is always 0, their haze was as from the height 0).
   The fog chunks of three.js are replaced once, when this file loads (before the first material is compiled: no new programs, no stutter,
   #1104); the uniforms are one shared value in every built-in material and in every ShaderMaterial merged from UniformsLib.fog, each only in
   one stage (no precision to match between the stages). Off (hzP.w = 0, the default, and on every track without def.megla, on test and
   pending tracks, in the garage, which does not load this file): the fragment as it was, bit for bit.

   The air's own blue (aerial perspective), on every live track: the light the air scatters into the view is blue over a short way and turns to
   the horizon's white only over the whole of it (the small particles scatter by λ⁻⁴), so distant slopes are bluish and soft before they are
   pale. The scene's fog, the haze and the far views took the horizon's colour with one share f in all three channels: far hills only paler,
   flat grey-green. Now each channel has its own, a = f · (1 + b · (1 − f)) with b = AIR (red less, blue more): the colour of the way's half
   bluer, the end of it (f = 1) still exactly the horizon's, so nothing is seen less far than before. Dusty air (a warm horizon: the Gulf, the
   Sahara), the evening and the rain (large drops scatter all colours alike) have less of it. The far views (js/world-iroha.js irFar, the
   valleys of js/world-dolina-bt.js, the worlds' own: a mesh with the haze's share per vertex, aHz, and no fog) mix it by themselves: farAir
   puts the share into their shader, with its own b = FAR (kilometres of air), before it is first compiled. b = 0 on test and pending
   tracks, their far views not touched: a = f, bit for bit.
   Render.ext.megla: { U, frame(track, sunOff, sunColor, fog, winter, rain, root) (js/render.js, the frame's fog) }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext || typeof THREE === 'undefined') return;
  const NEAR = 30;      // (metres from the camera before the haze starts: the player's car and the road just ahead as they were)
  const SCAT = 0.55;    // (how far the haze turns to the sun's colour looking into the sun; the forward peak: cos^8)
  const MAXA = 0.6;     // (the haze's share never more than this: the far ground still seen)
  const U = { hzP: new Float32Array(4), hzS: new Float32Array(4), hzC: new Float32Array(4), hzF: new Float32Array(4), hzN: new Float32Array(4), hzR: new Float32Array(3) };
  // hzP: β0 (1/m), 1/H (1/m), h0 (the lowest road point, the world's y), on; hzS: the direction to the sun, SCAT; hzC: the sun's colour,
  // NEAR; hzF: the fog's colour, MAXA; hzN: the valley's layer (js/render-nebo.js: the mist pooled low down): β1 (1/m), 1/H1 (1/m), 0, 0; hzR: the air's blue, b per channel
  // AIR: b for red, green, blue in the scene's fog and the haze; FAR: the same for the far views (kilometres of air: a deeper blue, and paler as a
  // whole: softer); Q: the far views' b of the frame. Every |b| < 1: the share always grows with the distance
  const AIR = [-0.3, -0.05, 0.4], FAR = [0, 0.12, 0.6], Q = new Float32Array(3);
  const SH = (f, b) => '( ' + f + ' * ( 1.0 + ' + b + ' * ( 1.0 - ' + f + ' ) ) )';   // (the share per channel, GLSL)

  const C = THREE.ShaderChunk;
  const FV = '#ifdef USE_FOG\n\tfogDepth = - mvPosition.z;\n#endif';
  if (C.fog_vertex === FV) {
    C.fog_pars_vertex += '\n#ifdef USE_FOG\n\tvarying vec4 hzV;\n\tuniform vec4 hzP;\n\tuniform vec4 hzS;\n\tuniform vec4 hzC;\n\tuniform vec4 hzF;\n\tuniform vec4 hzN;\n#endif';
    C.fog_vertex = [
      '#ifdef USE_FOG',
      '\tfogDepth = - mvPosition.z;',
      '\thzV = vec4( 0.0 );',
      '\tif ( hzP.w > 0.0 ) {',
      '\t\tvec3 hzW = vec3( dot( viewMatrix[ 0 ].xyz, mvPosition.xyz ), dot( viewMatrix[ 1 ].xyz, mvPosition.xyz ), dot( viewMatrix[ 2 ].xyz, mvPosition.xyz ) );',
      '\t\tfloat hzD = length( hzW ), hzH = - dot( viewMatrix[ 1 ].xyz, viewMatrix[ 3 ].xyz ) - hzP.z;',   // (hzH: the camera above the lowest road point)
      '\t\tfloat hzB = clamp( hzP.y * hzW.y, - 8.0, 8.0 );',
      '\t\tfloat hzE = abs( hzB ) > 1e-4 ? ( 1.0 - exp( - hzB ) ) / hzB : 1.0;',
      '\t\tfloat hzO = hzP.x * exp( - hzP.y * max( hzH, - 500.0 ) ) * max( 0.0, hzD - hzC.w ) * hzE;',
      '\t\tif ( hzN.x > 0.0 ) {',
      '\t\t\tfloat hzB1 = clamp( hzN.y * hzW.y, - 8.0, 8.0 );',
      '\t\t\thzO += hzN.x * exp( - hzN.y * max( hzH, - 100.0 ) ) * max( 0.0, hzD - hzC.w ) * ( abs( hzB1 ) > 1e-4 ? ( 1.0 - exp( - hzB1 ) ) / hzB1 : 1.0 );',
      '\t\t}',
      '\t\tfloat hzK = hzD > 0.0 ? pow( max( dot( hzW / hzD, hzS.xyz ), 0.0 ), 8.0 ) * hzS.w : 0.0;',
      '\t\thzV = vec4( mix( hzF.rgb, hzC.rgb, hzK ), min( 1.0 - exp( - hzO ), hzF.w ) );',
      '\t}',
      '#endif'].join('\n');
    C.fog_pars_fragment += '\n#ifdef USE_FOG\n\tvarying vec4 hzV;\n\tuniform vec3 hzR;\n#endif';
    C.fog_fragment = C.fog_fragment.replace('fogColor, fogFactor )', 'fogColor, ' + SH('fogFactor', 'hzR') + ' )')
      .replace(/\n#endif\s*$/, '\n\tif ( hzV.a > 0.0 ) gl_FragColor.rgb = mix( gl_FragColor.rgb, hzV.rgb, ' + SH('hzV.a', 'hzR') + ' );\n#endif');
    const add = (u) => { if (u && u.fogColor) for (const k in U) u[k] = { value: U[k] }; };   // (the Float32Array is not cloned: one value everywhere)
    for (const id in THREE.ShaderLib) add(THREE.ShaderLib[id].uniforms);
    add(THREE.UniformsLib.fog);
  }

  const low = new WeakMap();   // (a track's lowest road point, the world's y)
  function lowest(T) {
    let m = low.get(T); if (m != null) return m;
    m = Infinity; const n = 400, o = {}; for (let i = 0; i < n; i++) m = Math.min(m, T.elevAt(T.len * i / n, o).y);
    low.set(T, m = isFinite(m) ? m : 0); return m;
  }
  const MIRUJE = { london: 1, koli: 1 };   // (not on the list of tracks to change, though their files carry no flag: their look stays)
  const live = (def) => !!def && !def.test && !def.pending && !MIRUJE[def.id], real = (def) => !!def && !def.test && !def.pending && !!def.megla;

  // the far views' own mix (the same line in each of them), its share per channel
  const MIX = 'mix( gl_FragColor.rgb, uHz, vHz )', DECL = 'uniform vec3 uHz;';
  function farAir(o) {
    const m = o.material; if (!m || m.hzQ || !o.geometry || !o.geometry.attributes || !o.geometry.attributes.aHz) return;
    const on = m.onBeforeCompile, key = m.customProgramCacheKey; m.hzQ = true;
    m.onBeforeCompile = function (sh, r) {
      on.call(this, sh, r); if (!sh.fragmentShader.includes(MIX)) return;
      sh.uniforms.hzQ = { value: Q };
      sh.fragmentShader = sh.fragmentShader.replace(DECL, DECL + '\nuniform vec3 hzQ;').replace(MIX, 'mix( gl_FragColor.rgb, uHz, ' + SH('vHz', 'hzQ') + ' )');
    };
    m.customProgramCacheKey = function () { return key.call(this) + '|zrak'; };   // (a program of its own: a test track's far view keeps the old one)
  }
  // a live world's far views: those it was built with (before the shaders are made at the loading), then any that joins its root later (the
  // valleys: at the first frame's World.update, before that frame's fog and its drawing)
  const seen = new WeakMap();   // (a world's root: how many of its children were looked at)
  function farOf(root) { const L = root.children, n = seen.get(root) || 0; if (L.length === n) return; for (let i = n < L.length ? n : 0; i < L.length; i++) farAir(L[i]); seen.set(root, L.length); }
  const build = typeof World !== 'undefined' && World.build;
  if (typeof build === 'function') World.build = function (scene, track) {
    const w = build.apply(this, arguments);
    if (w && w.root && live(track && track.def)) { w.root.traverse(farAir); seen.set(w.root, w.root.children.length); }
    return w;
  };

  // the frame's hook: the track on screen (curTrack), the direction to the sun (sunOff), its colour, the scene's fog (its colour), the winter
  // (no height haze then), the rain 0..1, the world's root
  function frame(T, sunOff, sunC, fog, winter, rain, root) {
    const P = U.hzP, def = T && T.def, on = live(def) && !!fog;
    const k = on ? Math.min(1, Math.max(0.25, 1 - 4 * (fog.color.r - fog.color.b))) * (1 - 0.7 * (rain || 0)) : 0;
    for (let i = 0; i < 3; i++) { U.hzR[i] = AIR[i] * k; Q[i] = FAR[i] * k; }
    if (on && root) farOf(root);
    if (winter || !real(def) || !fog) { P[3] = 0; return; }
    const M = def.megla, l = Math.hypot(sunOff[0], sunOff[1], sunOff[2]) || 1;
    P[0] = 3.912 / (Math.max(0.5, M.vid) * 1000); P[1] = 1 / Math.max(50, M.H); P[2] = lowest(T); P[3] = 1;
    const V = Render.ext.nebo ? Render.ext.nebo.dol(def) : null;
    U.hzN[0] = V ? 3.912 / (Math.max(0.5, V.vid) * 1000) : 0; U.hzN[1] = V ? 1 / Math.max(20, V.H) : 0;
    U.hzS[0] = sunOff[0] / l; U.hzS[1] = sunOff[1] / l; U.hzS[2] = sunOff[2] / l; U.hzS[3] = SCAT;
    U.hzC[0] = sunC.r; U.hzC[1] = sunC.g; U.hzC[2] = sunC.b; U.hzC[3] = NEAR;
    U.hzF[0] = fog.color.r; U.hzF[1] = fog.color.g; U.hzF[2] = fog.color.b; U.hzF[3] = MAXA;
  }

  Render.ext.megla = { U, Q, NEAR, AIR, FAR, frame, lowest };
})();
