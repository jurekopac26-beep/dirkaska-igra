/* =========================================================================
   WORLD — realizem, skupina 3 (Montréal, Štajerska, Chapman's Peak; docs/realizem.md; Medvode is pending, so frozen): what the chase camera
   sees of these real tracks, on top of their own worlds: World.ext.montreal, .rbring and .chapman wrapped as js/world-realizem1.js and
   js/world-realizem2.js wrap theirs, loaded after them (index.html). The track's own builder runs first and stays as it is; this changes only
   what is listed here. Sources: OSM and the public elevation models only.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.ext) return;

  // (World.ext.rbring is the shared builder of many circuits (js/world-bathurst.js, -batangas.js, ...), which call it by name: so the change
  // goes only on the track whose id is asked, read off the track the world is built for)
  const trackId = (api) => { const T = (api && api.T) || (World.api && World.api.T); return T && T.def ? T.def.id : ''; };
  const wrap = (id, fn) => {
    const base = World.ext[id]; if (!base) return;
    World.ext[id] = function (scene, tex, opts, api) {
      const on = trackId(api) === id;
      return World.api.extThen(base.call(this, scene, tex, opts, api), (out) => {   // (a world built over several frames: what follows waits for it)
        if (on) try { fn(out, (api && api.T) || World.api.T); } catch (e) { console.error('realizem3 (' + id + '):', e); }
        return out;
      });
    };
  };

  /* ---- Chapman's Peak: the cut face. The steep faces of the terrain (pkGroundMat, js/world-pikes.js: the grit projected sideways, stretched
     3.5 times along the face) read from the chase camera as smooth sand, smeared sideways; the cut beside the road is rock (docs/proge/chapman.md,
     »Skale«): grey granite low down in big rounded blocks between its sheet joints, the sandstone above in pale and dark beds with joints across
     them. The same material, on the steep faces only, gets that pattern (on the face, not stretched; the beds' lips in shadow, the joints dark),
     chosen by the rock's own colour (chCol: the granite grey, the sandstone warm); the fine lines fade out with distance. No new draw calls. ---- */
  const K3_ROCK = [
    'float k3H( float p ) { p = fract( p * 0.1031 ); p *= p + 33.33; p *= p + p; return fract( p ); }',   // (hashes without sin)
    'vec2 k3H2( vec2 p ) { vec3 q = fract( p.xyx * vec3( 0.1031, 0.103, 0.0973 ) ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.xx + q.yz ) * q.zy ); }',
    'float k3Rock( vec2 p, float warm, float dist ) {',   // p: along the face (m), height (m); a brightness around 1
    '  float near = 1.0 - smoothstep( 40.0, 150.0, dist ), mid = 1.0 - smoothstep( 100.0, 300.0, dist );',
    // the sandstone: thin beds, pale and dark; ledges every 3-4 m (not all of them), joints across them here and there, not straight
    // (the beds of unequal thickness, 0.3-0.9 m, with thin laminae inside them, each bed's top edge in a soft shade and its tone drifting along the face: beds
    // of one thickness and one flat tone each read from the chase camera at the finish as wide flat-shaded stripes)
    '  float b = p.y * 2.1 + 0.5 * sin( p.x * 0.07 + p.y * 0.05 ) + 0.55 * sin( p.y * 1.7 + 0.4 * sin( p.x * 0.09 ) ), c = p.y * 0.27 + 0.3 * sin( p.x * 0.05 ), C = floor( c ), cf = c - C, bi = floor( b ), bf = b - bi;',
    '  float b2 = p.y * 7.3 + 1.1 * sin( p.x * 0.13 + p.y * 0.21 ), lam = mix( 1.0, mix( 0.94, 1.05, k3H( floor( b2 ) + 57.0 ) ), near );',
    '  float bed = mix( 0.86, 1.12, k3H( bi ) ) * lam * ( 1.0 - 0.12 * smoothstep( 0.8, 1.0, bf ) * near ) * mix( 0.94, 1.05, 0.5 + 0.5 * sin( p.x * 0.23 + 2.0 * sin( p.y * 0.31 + p.x * 0.05 ) ) );',
    '  float ledge = 1.0 - ( 0.34 * smoothstep( 0.86, 0.97, cf ) - 0.12 * ( 1.0 - smoothstep( 0.0, 0.08, cf ) ) ) * step( 0.35, k3H( C + 11.0 ) ) * near;',
    '  float jx = p.x * 0.2 + 0.25 * sin( p.y * 0.8 ) + k3H( C ) * 7.0, J = floor( jx ); vec2 jh = k3H2( vec2( C, J ) );',
    '  float sand = mix( 1.0, bed * mix( 0.92, 1.08, jh.y ), mid ) * ledge * ( 1.0 - 0.32 * smoothstep( 0.93, 0.99, jx - J ) * step( 0.45, jh.x ) * near );',
    // the granite: massive, in blocks wider than they are tall between its sheet joints; the joints dark (the face's coordinates are warped so that no
    // joint runs straight; in patches the joints fade out, the rock there massive, and its tone drifts a little from patch to patch)
    '  vec2 pw = p + vec2( 1.5 * sin( p.y * 0.37 + 1.4 * sin( p.x * 0.13 ) ) + 0.3 * sin( p.y * 1.3 + p.x * 0.4 ), 0.55 * sin( p.x * 0.21 + 1.1 * sin( p.y * 0.19 ) ) + 0.12 * sin( p.x * 1.1 - p.y * 0.6 ) );',
    '  float jf = 0.5 + 0.5 * sin( p.x * 0.085 + 2.1 * sin( p.y * 0.12 + 0.7 ) ) * sin( p.y * 0.16 + 1.6 * sin( p.x * 0.06 ) ), mo = 0.5 + 0.5 * sin( p.x * 0.31 + 2.3 * sin( p.y * 0.23 ) ) * sin( p.y * 0.41 + 1.9 * sin( p.x * 0.17 + 1.0 ) );',
    // (the joints as granite's are: sheet joints lying along the face 2-5 m apart, wavering, and steep joints across the sheets, in about half the places a block
    // could end, each sheet's leaning its own way and shifted against the next; the blocks 5-9 m long. Cells with joints all round them, as it was, read from the
    // chase camera as cracked mud. The rock just under a sheet joint in its shade, just over it lit.)
    '  float gy = pw.y * 0.3 + 0.55 * sin( pw.y * 0.21 + p.x * 0.031 ), R = floor( gy ), fy = gy - R, sx = mix( 0.11, 0.19, k3H( R + 5.0 ) );',
    '  float gx = pw.x * sx + k3H( R ) * 9.0 + fy * ( k3H( R + 2.0 ) - 0.5 ) * 0.7, Cc = floor( gx ), fx = gx - Cc, vb = fx < 0.5 ? Cc : Cc + 1.0;',
    '  float eH = min( fy, 1.0 - fy ) * 3.3, eV = min( fx, 1.0 - fx ) / sx, jH = ( 1.0 - smoothstep( 0.0, 0.09, eH ) ) * mix( 0.2, 1.0, smoothstep( 0.35, 0.65, jf ) );',
    '  float jV = ( 1.0 - smoothstep( 0.0, 0.07, eV ) ) * step( 0.5, k3H( vb * 7.1 + R * 13.3 ) ) * mix( 0.3, 1.0, smoothstep( 0.3, 0.6, jf ) );',
    '  float lip = 0.1 * smoothstep( 0.8, 1.0, fy ) - 0.05 * ( 1.0 - smoothstep( 0.0, 0.15, fy ) );',
    '  float gran = mix( 1.0, ( 1.0 - 0.3 * max( jH, jV ) - lip * mix( 0.3, 1.0, jf ) ) * mix( 0.93, 1.06, k3H( Cc * 3.7 + R * 5.1 + 3.0 ) ) * mix( 0.93, 1.05, mo ), near * 0.85 + 0.15 );',
    '  return mix( gran * 1.05, sand * 1.03, warm );',
    '}',
    // in the rain: water running down the face below its joints and ledges, darker: in about half the 2.4 m columns a streak 0.2-1 m wide,
    // wavering, broken every 6-8 m; gone with distance (a fine line there only flickers)
    'uniform float k3Wet; float k3Dk = 0.0;',
    'float k3Streak( vec2 p, float dist ) {',
    '  float x = p.x * 0.42 + 0.12 * sin( p.y * 0.45 + p.x * 0.3 ), X = floor( x ), f = x - X; vec2 h = k3H2( vec2( X, 71.0 ) );',
    '  float w = mix( 0.08, 0.2, h.y ), a = 1.0 - smoothstep( w * 0.4, w, abs( f - 0.5 ) ), s = p.y * mix( 0.1, 0.16, h.x ) + h.y * 5.0, S = floor( s ), fs = s - S;',
    '  return step( 0.5, h.x ) * a * step( 0.4, k3H( X * 3.1 + S * 17.0 ) ) * smoothstep( 0.0, 0.2, fs ) * ( 1.0 - smoothstep( 0.8, 1.0, fs ) ) * ( 1.0 - smoothstep( 60.0, 200.0, dist ) );',
    '}'].join('\n');
  /* ---- Chapman's Peak in the rain. The road darkens (Render: wetMats), its own ground did not (World.ext.chapman gives Render no dyn.wet): the
     cut face, the verge and the slopes stayed as pale as dry beside the dark asphalt. Wet rough ground and rock are darker than dry (the water in
     the pores and in the film keeps the light in: Lekner & Dorf 1988, Applied Optics 27(7); Twomey, Bohren & Mergenthaler 1986, Applied Optics
     25(3)), the porous sandstone more than the granite, the bush of the slopes least; water runs down the face in darker streaks. Render's water
     (0..1, the drying too) comes through a dyn.wet of this world's own, whose ground.color.setScalar(1 - 0.2 w) is read back as w, into one
     uniform on the terrain's and the verge's shaders: their colours, which the season repaints (seasonWorld), stay as they are. ---- */
  const K3_WET = { slope: 0.15, verge: 0.2, granite: 0.28, sand: 0.38, streak: 0.16 };   // (darker by this much, fully wet)
  const k3f = (v) => v.toFixed(3);
  const K3_STEEP = /pkG = mix\( pkG, mix\( pkR, ([0-9.]+), 0\.25 \), pkSt \);/;
  const k3Steep = (M) => [
    'float k3W = smoothstep( 0.1, 0.22, ( vColor.r - vColor.b ) / max( vColor.r, 0.02 ) ), k3D = length( vPkV );',
    'float k3B = smoothstep( 0.3, 0.7, pkWx ), k3L = 1.0, k3M = 1.0, k3S = 0.0, k3T = 0.0;',   // (one face, one projection: two blended draw a lattice)
    'if ( k3B < 0.999 ) { vec2 k3P = vec2( vUv.x * 10.0, vPkY ); k3L = k3Rock( k3P, k3W, k3D ); if ( k3Wet > 0.0 ) k3S = k3Streak( k3P, k3D ); }',
    'if ( k3B > 0.001 ) { vec2 k3P = vec2( vUv.y * 10.0 + 37.0, vPkY ); k3M = k3Rock( k3P, k3W, k3D ); if ( k3Wet > 0.0 ) k3T = k3Streak( k3P, k3D ); }',
    'k3L = mix( k3L, k3M, k3B ); k3Dk = mix( ' + k3f(K3_WET.granite) + ', ' + k3f(K3_WET.sand) + ', k3W ) + ' + k3f(K3_WET.streak) + ' * mix( k3S, k3T, k3B );',
    'float k3G = mix( texture2D( map, vec2( vUv.x, vPkY * 0.1 ) * 1.8 ).r, texture2D( map, vec2( vUv.y, vPkY * 0.1 ) * 1.8 + 0.5 ).r, k3B );',   // the grain, not stretched
    'pkG = mix( pkG, ' + M + ' * k3L * mix( 1.0, k3G / ' + M + ', 0.45 ), pkSt );'].join('\n    ');
  const K3_DARK = '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - k3Wet * mix( ' + k3f(K3_WET.slope) + ', k3Dk, pkSt ) * ( 1.0 - pkW );';   // (pkW: snow)
  const rockFace = (out, K3W) => {
    let n = 0; const seen = new Set();
    for (const m of (out.ground ? out.ground.children : [])) {
      const mat = m.material; if (!mat || seen.has(mat) || !mat.onBeforeCompile || !mat.customProgramCacheKey || mat.customProgramCacheKey() !== 'pkGround2') continue;
      seen.add(mat); const prev = mat.onBeforeCompile;
      mat.onBeforeCompile = function (sh, r) {
        prev.call(this, sh, r); const M = sh.fragmentShader.match(K3_STEEP); if (!M) return;   // (the material changed: leave it as it is)
        sh.uniforms.k3Wet = K3W;
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + K3_ROCK).replace(K3_STEEP, k3Steep(M[1])).replace('#include <color_fragment>', K3_DARK)
          .replace('#include <lightmap_fragment>', '#include <lightmap_fragment>\nreflectedLight.indirectDiffuse *= 1.0 + 0.6 * pkSt * ( 1.0 - pkW );');   // (a cut face out of the sun is lit by the sky, the sea and the road before it: with the ground's ambient light alone the face at 1.1-1.5 km stood nearly black beside the sunlit verge)
      };
      mat.customProgramCacheKey = () => 'pkGround2k3'; mat.needsUpdate = true; n++;
    }
    return n;
  };
  // the verge beside the road and the land beyond the corridor: World.ext.chapman's other ground material (the grit, World.api.vrGritTex)
  const wetVerge = (out, K3W) => {
    const grit = World.api && World.api.vrGritTex ? World.api.vrGritTex() : null, seen = new Set(); if (!grit || !out.root) return 0;
    out.root.traverse((o) => {
      const mat = o.material; if (!mat || Array.isArray(mat) || seen.has(mat) || mat.map !== grit || !mat.isMeshLambertMaterial || Object.prototype.hasOwnProperty.call(mat, 'onBeforeCompile')) return;
      seen.add(mat);
      mat.onBeforeCompile = function (sh) {
        sh.uniforms.k3Wet = K3W;
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float k3Wet;').replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= 1.0 - ' + k3f(K3_WET.verge) + ' * k3Wet;');
      };
      mat.customProgramCacheKey = () => 'k3WetVerge'; mat.needsUpdate = true;
    });
    return seen.size;
  };
  // Render's water into the uniform (render.js applyRoad: W.ground.color.setScalar(1 - 0.2 * w), the rest of it on stand-ins)
  const wetHook = (out, K3W) => {
    if (!out.dyn || out.dyn.wet) return false;   // (a world with its own: leave it)
    const nop = { setScalar() {}, setHex() {} };
    out.dyn.wet = { puddles: {}, road: { color: nop, specular: nop }, ground: { color: { setScalar: (v) => { K3W.value = Math.min(1, Math.max(0, (1 - v) / 0.2)); if (out.dyn.seaWet) out.dyn.seaWet(K3W.value); } } }, base: { sh: 0, sp: 0 } };
    return true;
  };

  wrap('montreal', (out) => { (out.stats = out.stats || {}).kamera3 = {}; });
  wrap('rbring', (out) => { (out.stats = out.stats || {}).kamera3 = {}; });
  wrap('chapman', (out) => {
    const K3W = { value: 0 };
    (out.stats = out.stats || {}).kamera3 = { skala: rockFace(out, K3W), rob: wetVerge(out, K3W), mokro: wetHook(out, K3W) };
  });
})();
