/* =========================================================================
   WORLD — the water of the live tracks: sea, lakes and rivers (the user's order of 25. 12. 2026: »veliko boljša grafika, čim bolj kot v
   resnici«). It stands behind World.api.waterMat: the same options, the same clock (tex.water's drift, one turn
   in 83 s, every movement a whole number of times in it), no draw call more. The frozen tracks (test, pending) keep the water of
   js/world.js as it was.
   1. THE WAVES: no sines and no drawn picture (tex.water's bright lines) but one picture of a random sea, made once from a spectrum of
      3 to 60 waves across its side (a heavier share along the wind): its slopes in red and green, its height in blue, the slopes' square
      in alpha. Three layers of it, about 6, 17 and 53 m on a side, turned and drifting as fast as waves that long run; a fourth far
      larger one makes the wind's patches, so nothing repeats. What the smaller mip levels lose of the slopes far off is known from alpha
      and widens the sun's path there: no flicker, no plain mirror. The picture is read from one mip level, not
      anisotropically: the finer reading was most of the water's whole cost and does not show.
   2. THE COLOUR: the water's own (BARVE by the track, or the builder's vertex colours by depth) lit by the scene, paler where the light
      shines through a crest; over it the sky by Fresnel (the zenith in the near slopes, the horizon in the far ones; the dark land with
      `land`), added up as light is (squares of the picture's values, which are not linear). The sun's path from the share of slopes that
      mirror it into the eye, none in a shadow.
   3. THE SHORE (the band, World.api.shoreBand): the bottom shows through by depth, red lost first, to about 16 m out; a wet lace of foam
      at the waterline and, with `surf`, broken lines of it rolling in.
   4. THE END OF THE BUILD (finish): the older waters of a live track get this one too, and a sea of one great square is cut into cells.
   ========================================================================= */
(() => {
  'use strict';
  const TAU = Math.PI * 2, f4 = (v) => (+v).toFixed(4);

  /* ---- the picture of the waves ---- */
  const N = 256, K0 = 3, K1 = 60, OSTRO = 0.32, OBSEG = 7;   // side, the shortest and longest wave vector, how much sharper the crests than the troughs, the range of a slope (in its spreads)
  let VALOVI = null;
  function fft(re, im, o, s) {   // N numbers from o, s apart (in place, unscaled)
    for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b;
      if (i < j) { const p = o + i * s, q = o + j * s; let t = re[p]; re[p] = re[q]; re[q] = t; t = im[p]; im[p] = im[q]; im[q] = t; } }
    for (let n = 2; n <= N; n <<= 1) { const h = n >> 1;
      for (let k = 0; k < h; k++) { const c = Math.cos(TAU * k / n), d = Math.sin(TAU * k / n);
        for (let i = k; i < N; i += n) { const p = o + i * s, q = p + h * s, x = re[q] * c - im[q] * d, y = re[q] * d + im[q] * c;
          re[q] = re[p] - x; im[q] = im[p] - y; re[p] += x; im[p] += y; } } }
  }
  function valovi() {
    if (VALOVI) return VALOVI;
    let s = 20261225; const rnd = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   // (its own numbers: the worlds' draws stay as they were)
    const re = new Float32Array(N * N), im = new Float32Array(N * N), h = re, M = N - 1, D = new Uint8Array(N * N * 4), sx = new Float32Array(N * N), sz = new Float32Array(N * N);
    for (let m = -K1; m <= K1; m++) for (let l = -K1; l <= K1; l++) { const k = Math.hypot(l, m), a = rnd(), b = rnd() * TAU; if (k < K0 || k > K1) continue;
      const g = Math.sqrt(-2 * Math.log(1 - a)) * Math.exp(-((4.5 / k) ** 2)) / (k * k) * Math.sqrt(0.2 + 0.8 * (l / k) ** 2), q = (m & M) * N + (l & M);
      re[q] = g * Math.cos(b); im[q] = g * Math.sin(b); }
    for (let j = 0; j < N; j++) fft(re, im, j * N, 1);
    for (let i = 0; i < N; i++) fft(re, im, i, N);
    let v = 0; for (let q = 0; q < N * N; q++) v += h[q] * h[q]; v = 1 / Math.sqrt(v / (N * N));
    for (let q = 0; q < N * N; q++) h[q] = (Math.exp(OSTRO * h[q] * v) - 1) / OSTRO;
    v = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const q = j * N + i, x = h[j * N + ((i + 1) & M)] - h[j * N + ((i - 1) & M)], z = h[((j + 1) & M) * N + i] - h[((j - 1) & M) * N + i]; sx[q] = x; sz[q] = z; v += x * x + z * z; }
    v = 1 / Math.sqrt(v / (2 * N * N));
    const b = (x) => Math.max(0, Math.min(255, Math.round(x * 255)));
    for (let q = 0; q < N * N; q++) { const x = sx[q] * v, z = sz[q] * v; D[q * 4] = b(0.5 + x / OBSEG); D[q * 4 + 1] = b(0.5 + z / OBSEG); D[q * 4 + 2] = b(0.5 + h[q] / 8); D[q * 4 + 3] = b((x * x + z * z) / (OBSEG * OBSEG / 2)); }
    const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true;
    return VALOVI = t;
  }

  /* ---- the water's own colour ---- */
  const SLIKA = [0.202, 0.525, 0.753];   // the old picture's mean: the vertex colours of the shared material were chosen under it
  const VODA = [0.36, 0.60, 0.62];       // a plain colour's (the builders' 0x5b97b8 and the like were a tint of the blue picture)
  const BARVE = {                        // the track's own water by day, before the light (the builders' colours are a tint of the blue picture)
    livorno: [0.07, 0.21, 0.29], lombok: [0.06, 0.27, 0.32], mombasa: [0.09, 0.31, 0.34], portobelo: [0.07, 0.28, 0.31], luanda: [0.13, 0.27, 0.27],
    london: [0.30, 0.28, 0.21], montreal: [0.13, 0.25, 0.26], zurich: [0.08, 0.24, 0.28], zandvoort: [0.15, 0.18, 0.13], bikernieki: [0.13, 0.16, 0.12],
    riohondo: [0.24, 0.26, 0.20], sakhir: [0.12, 0.27, 0.28], pikes: [0.07, 0.18, 0.25] };

  /* ---- the shader ---- */
  const PLASTI = [[6.1, 15, 0.42, 0.070], [17.3, 11, -0.31, 0.075], [53, 6, 0.08, 0.070]];   // the layers: side (m, times len), turns of the clock, direction (rad), slope (times amp)
  // m: a Phong material; q: { L, A, refl, land, shal, surf, lap, band, sm, plain, tone, cap, key }
  function shade(m, tex, q) {
    const T = { value: new THREE.Color(q.tone[0], q.tone[1], q.tone[2]) }, W = World.waterSky, low = World.api.LOD.tier === 0, band = q.band || q.glob;   // (glob: the builder put the depth into uv.x, about three metres of shore to a metre of it)
    const lay = PLASTI.map(([t, n, a], i) => 'wLay( vWw.xz, vec2( ' + f4(Math.cos(a)) + ', ' + f4(Math.sin(a)) + ' ), ' + f4(1 / (t * q.L)) + ', vWt * ' + Math.max(1, Math.round(n / Math.sqrt(q.L))) + '.0 )');
    const [a1, a2, a3] = PLASTI.map((p) => p[3] * q.A);
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uWTop = W.top; sh.uniforms.uWHor = W.hor; sh.uniforms.uWB = T; sh.uniforms.uWN = { value: valovi() };
      sh.uniforms.uWC = { get value() { return m.userData.c0 || m.color; } };   // (its colour as built: js/render.js's winter and autumn change m.color, see finish)
      sh.uniforms.uWT = { get value() { return tex.water ? tex.water.offset.x : 0; } };   // (the waves' clock: the old picture's drift)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWw;\nvarying float vWt;\nuniform float uWT;' + (q.band ? '\nattribute float shore;' : '') + (band ? '\nvarying float vWs;' : ''))
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWw = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;\nvWt = uWT;' + (band ? '\nvWs = ' + (q.band ? 'shore' : 'uv.x * 3.0') + ';' : ''));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', ['#include <common>', 'varying vec3 vWw;', 'varying float vWt;', band ? 'varying float vWs;' : '', 'uniform vec3 uWTop;', 'uniform vec3 uWHor;', 'uniform vec3 uWB;', 'uniform vec3 uWC;', 'uniform sampler2D uWN;',
        'float wHash( vec2 p ) { return fract( sin( dot( p, vec2( 127.1, 311.7 ) ) ) * 43758.5453 ); }',
        'float wNoise( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( wHash( i ), wHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( wHash( i + vec2( 0.0, 1.0 ) ), wHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }',
        // one layer: along the direction e, s its side's inverse, c its drift: the slopes along x and z, the height, the square of the slopes the mip level lost
        'vec4 wLay( vec2 p, vec2 e, float s, float c ) { vec4 t = texture2D( uWN, vec2( dot( p, e ), dot( p, vec2( - e.y, e.x ) ) ) * s - vec2( c, 0.0 ) ); vec2 g = ( t.xy - 0.5 ) * ' + f4(OBSEG) + ';',
        '  return vec4( g.x * e + g.y * vec2( - e.y, e.x ), ( t.z - 0.5 ) * 8.0, max( t.w * ' + f4(OBSEG * OBSEG / 2) + ' - dot( g, g ), 0.0 ) ); }'].join('\n'))
        .replace('#include <map_fragment>', ['diffuseColor.rgb = uWC * uWB;',
          'vec4 wA = ' + lay[0] + ', wB = ' + lay[1] + ', wC = ' + lay[2] + ';',
          low ? 'const float wM = 0.0;' : 'float wM = ( texture2D( uWN, vWw.xz * 0.0047 + vec2( 0.37 - vWt, 0.11 ), 2.0 ).z - 0.5 ) * 8.0;',   // the wind's patches (none on NIZKA: too slow over open sea)
          'float wW = clamp( 1.0 + 0.4 * wM, 0.35, 1.7 ), wT = clamp( wC.z * 0.6 + wB.z * 0.45, -1.6, 2.2 );',
          'float wQ = ' + f4(0.0009 + 0.0011 * q.A) + ' + 0.5 * ( ( wA.w * ' + f4(a1 * a1) + ' + wB.w * ' + f4(a2 * a2) + ' ) * wW * wW + wC.w * ' + f4(a3 * a3) + ' );'].join('\n'))   // the spread of the slopes finer than a pixel
        .replace('#include <color_fragment>', ['#include <color_fragment>', 'float wS = ' + (band ? 'vWs' : '40.0') + ';',   // (metres from the waterline)
          'diffuseColor.rgb *= 1.0 + vec3( 0.75, 1.0, 0.85 ) * ( ' + f4(Math.min(0.12, 0.085 * q.A)) + ' * wT ) + 0.04 * wM;',   // (the light through the crests)
          band && q.shal ? ['{ float wD = max( wS, 0.0 ) * ( 0.13 + 0.05 * wM * wM ) + 0.05; vec3 wX = exp( - wD * vec3( 1.25, 0.42, 0.50 ) );',
            '  diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.50, 0.47, 0.36 ) * wX + diffuseColor.rgb * ( 1.0 - wX ), ' + f4(q.shal) + ' * ( 1.0 - smoothstep( ' + f4(q.sm * 0.45) + ', ' + f4(q.sm) + ', wS ) ) ); }'].join('\n') : ''].join('\n'))
        .replace('#include <normal_fragment_maps>', ['#include <normal_fragment_maps>', 'float wPh = 6.2831853 * vWt;',
          'vec2 wG = ( wA.xy * ' + f4(a1) + ' + wB.xy * ' + f4(a2) + ' ) * wW + wC.xy * ' + f4(a3) + ';', band ? 'wG *= 0.35 + 0.65 * smoothstep( 0.0, 4.0, wS );' : '',
          'normal = normalize( ( viewMatrix * vec4( -wG.x * 0.45, 1.0, -wG.y * 0.45, 0.0 ) ).xyz );'].join('\n'))   // (the water's own light comes from under it: half as steep)
        .replace('#include <envmap_fragment>', ['#include <envmap_fragment>',
          '{ vec3 wV = ( vec4( normalize( vViewPosition ), 0.0 ) * viewMatrix ).xyz, wNw = normalize( vec3( -wG.x, 1.0, -wG.y ) ), wRw = reflect( -wV, wNw );',
          '  float wSg = sqrt( wQ ), wF = 0.02 + 0.98 * pow( 1.0 - max( dot( wNw, wV ), 0.0 ), 5.0 * exp( -2.69 * wSg ) ) / ( 1.0 + 22.7 * pow( wSg, 1.5 ) );',   // (the mean Fresnel over the finer slopes)
          '  vec3 wL = ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse ) / max( diffuseColor.rgb, vec3( 0.03 ) );',   // (the light falling here: the foam's)
          '  vec3 wSk = mix( mix( uWHor, uWTop, pow( smoothstep( 0.0, 0.85, wRw.y ), 0.75 ) ), uWHor * vec3( 0.22, 0.27, 0.22 ), ' + f4(q.land) + ' * ( 1.0 - smoothstep( 0.04, 0.3, wRw.y ) ) );',   // (the sky as skyStep draws it, the land low round it)
          '  outgoingLight = mix( outgoingLight * outgoingLight, wSk * wSk, min( wF, ' + f4(q.refl) + ' ) );',
          '#if NUM_DIR_LIGHTS > 0',   // the sun's path (none in a shadow: how much of its light reaches the water here)
          '  vec3 wU = max( dot( normal, directionalLights[ 0 ].direction ), 0.0 ) * directionalLights[ 0 ].color * diffuseColor.rgb;',
          '  float wSh = clamp( dot( reflectedLight.directDiffuse, vec3( 1.0 ) ) / max( dot( wU, vec3( 1.0 ) ), 1e-4 ), 0.0, 1.0 );',
          '  vec3 wH = normalize( wV + ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz ); vec2 wE = - wH.xz / wH.y - wG; float wY = wH.y * wH.y;',
          '  float wGl = ( 0.02 + 0.98 * pow( 1.0 - max( dot( wV, wH ), 0.0 ), 5.0 ) ) * exp( - dot( wE, wE ) / ( 2.0 * wQ ) ) / ( 8.0 * wQ * wY * wY * max( wV.y, 0.15 ) );',
          '  outgoingLight += directionalLights[ 0 ].color * wSh * ( 0.26 * wGl / ( 1.0 + 0.5 * wGl ) );',
          '#endif',
          '  outgoingLight = sqrt( max( outgoingLight, vec3( 0.0 ) ) );',
          band ? ['  float wN2 = ( texture2D( uWN, vWw.zx * 0.061 - vec2( vWt * 2.0, 0.0 ) ).z - 0.5 ) * 8.0, wN1 = ( texture2D( uWN, vWw.xz * 0.21 + vec2( vWt * 3.0, 0.0 ), -0.5 ).z - 0.5 ) * 8.0;',
            '  float wLc = ( 1.0 - smoothstep( 0.0, 0.55, abs( wN1 + 0.35 * wN2 ) ) ) * ( 0.55 + 0.45 * smoothstep( -0.6, 0.5, wN2 ) );',   // the foam's lace: thin winding lines, thicker in patches
            '  float wD0 = wS + ' + f4(0.1 + 0.25 * q.lap) + ' * wN2 + ' + f4(0.1 + 0.15 * q.lap) + ' * sin( wPh * 7.0 + ( vWw.x - vWw.z ) * 0.12 + wN2 ), wE0 = 1.0 - smoothstep( 0.0, ' + f4(0.35 + 0.5 * q.lap) + ', wD0 + 0.22 * wN1 );',   // (the lap: in and out every 12 s)
            '  float wFl = max( ' + f4(0.2 + 0.65 * q.lap) + ' * wE0 * ( 0.75 + 0.25 * wN1 ), ' + f4(q.lap) + ' * wLc * ( 1.0 - smoothstep( 0.2, ' + f4(0.6 + 2.4 * q.lap) + ', wD0 ) ) );',   // at the waterline
            '  float wFb = ' + f4(q.surf) + ' * smoothstep( 0.35, 1.0, sin( wS * 0.95 + wPh * 23.0 + wN2 * 0.9 ) + 0.2 * wN1 ) * ( 0.25 + 0.75 * wLc ) * ( 1.0 - smoothstep( 2.5, 9.0, wS + wN2 ) ) * smoothstep( 0.2, 1.2, wS );',   // the surf rolling in
            '  outgoingLight = mix( outgoingLight, vec3( 0.78, 0.80, 0.81 ) * wL, 0.9 * clamp( max( wFl, wFb ), 0.0, 1.0 ) );'].join('\n') : '',
          '}'].join('\n'));
    };
    m.userData.voda = q;
    m.customProgramCacheKey = () => q.key + [q.L, q.A, q.refl, q.land, q.shal, q.lap, q.surf, q.band ? 1 : q.glob ? 2 : 0, q.sm].join('|') + (low ? '|n' : '');
    return m;
  }

  // World.api.waterMat's options (js/world.js), on a live track
  function izbire(o, c, def) {
    const B = BARVE[def && def.id], f = (v, i) => B[i] / Math.max(0.02, v);
    return { o, key: 'water|v2|', tone: o.plain ? [1, 1, 1] : o.vc ? SLIKA : B ? [f(c.r, 0), f(c.g, 1), f(c.b, 2)] : VODA, band: !!o.band, L: o.len || 1, A: o.amp == null ? 1 : o.amp, refl: o.refl || 0.55, land: o.land || 0,
      shal: o.shal == null ? 0.5 : o.shal, surf: o.surf || 0, lap: o.lap == null ? 1 : o.lap, sm: o.sm || 10 };
  }
  function mat(tex, o, def) {
    const c = new THREE.Color(o.color == null ? 0xffffff : o.color), m = new THREE.MeshPhongMaterial({ map: o.plain ? null : tex.water, color: c.getHex(), vertexColors: !!o.vc, shininess: 30, specular: 0 });
    if (o.band) Object.assign(m, { polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -4 });   // (over the water under it, never over the shore)
    return shade(m, tex, izbire(o, c, def));
  }

  // the surf of the older seas (a strip of cells along the shore, the amount in the vertices' alpha): the same lace and broken water instead of the old picture
  function pena(m, tex) {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uWN = { value: valovi() }; sh.uniforms.uWHor = World.waterSky.hor; sh.uniforms.uWT = { get value() { return tex.water ? tex.water.offset.x : 0; } };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp = ( modelMatrix * vec4( transformed, 1.0 ) ).xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp;\nuniform sampler2D uWN;\nuniform vec3 uWHor;\nuniform float uWT;').replace('#include <map_fragment>', '')
        .replace('#include <color_fragment>', ['#include <color_fragment>',
          '{ float wN2 = ( texture2D( uWN, vWp.yx * 0.061 - vec2( uWT * 2.0, 0.0 ) ).z - 0.5 ) * 8.0, wN1 = ( texture2D( uWN, vWp * 0.21 + vec2( uWT * 3.0, 0.0 ), -0.5 ).z - 0.5 ) * 8.0;',
          '  float wLc = 1.0 - smoothstep( 0.0, 0.6, abs( wN1 + 0.35 * wN2 ) ), wAl = diffuseColor.a, wPl = smoothstep( 1.1 - wAl, 2.1 - wAl, 0.4 + 0.6 * wN2 + 0.25 * wN1 );',
          '  diffuseColor = vec4( vec3( 0.86, 0.89, 0.90 ) * clamp( dot( uWHor, vec3( 0.4, 0.55, 0.4 ) ), 0.08, 1.0 ), clamp( wAl * ( 0.55 * wLc + 0.9 * wPl ), 0.0, 0.92 ) ); }'].join('\n'));
    };
    m.customProgramCacheKey = () => 'voda-pena';
  }

  // One square of 40 km is too coarse a sea for the depth buffer: at the shore its rounding was more than the 1.5 cm by which the shallows (the band) lie over it, and at some
  // picture sizes they were gone. The same plane in cells: 500 m along the track, outwards each next one twice as wide as the one before (some hundred vertices, one draw).
  function razdeli(x, T) {
    const g = x.geometry, p = g.attributes.position; if (g.type !== 'PlaneGeometry' || p.count !== 4) return;
    x.updateWorldMatrix(true, false);
    const [A, B, C] = [0, 1, 2].map((i) => new THREE.Vector3().fromBufferAttribute(p, i).applyMatrix4(x.matrixWorld)), O = [B.sub(A), C.sub(A)]; if (Math.max(B.length(), C.length()) < 3000) return;
    const [U, V] = O.map((e) => { const c = 500 / e.length(), L = []; let a = 1, b = 0;   // (the shares of a side at which the lines run)
      for (let i = 0; i < T.px.length; i += 4) { const t = ((T.px[i] - A.x) * e.x + (T.pz[i] - A.z) * e.z) / e.lengthSq(); a = Math.min(a, t); b = Math.max(b, t); }
      a = Math.max(0, a - c); b = Math.min(1, Math.max(a, b) + c); const n = Math.max(1, Math.ceil((b - a) / c));
      for (let i = 0; i <= n; i++) L.push(a + (b - a) * i / n);
      for (let d = c * 2, v = a - d; v > 0; d *= 2, v -= d) L.unshift(v);
      for (let d = c * 2, v = b + d; v < 1; d *= 2, v += d) L.push(v);
      if (L[0] > 0) L.unshift(0); if (L[L.length - 1] < 1) L.push(1); return L; });
    const w = U.length, idx = [], out = new THREE.BufferGeometry();
    for (const k in g.attributes) { const s = g.attributes[k].itemSize, q = g.attributes[k].array, r = new Float32Array(w * V.length * s); let o = 0;
      for (const v of V) for (const u of U) for (let j = 0; j < s; j++) r[o++] = (q[j] * (1 - u) + q[s + j] * u) * (1 - v) + (q[2 * s + j] * (1 - u) + q[3 * s + j] * u) * v;
      out.setAttribute(k, new THREE.BufferAttribute(r, s)); }
    for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < w - 1; i++) { const a = j * w + i; idx.push(a, a + w, a + 1, a + w, a + w + 1, a + 1); }
    out.setIndex(idx); out.computeBoundingSphere(); g.dispose(); x.geometry = out;
  }

  // the streams of the live tracks (js/world.js's brookMat and the ones made from it): MeshLambertMaterial, for which three.js r128 does not set cameraPosition (0, so the water
  // was the pale mirror of a flat view from everywhere, damped by hand). The camera from the view matrix: from above the stream's own colour, far along it the sky, its
  // share by the angle alone, added up as light is (squares, as in shade).
  const KAM = 'normalize(cameraPosition - vBw)', ODSEV = /totalEmissiveRadiance \+= (.+?) \* fr \* 0\.\d+ \* \(1\.0 - foam\) \+/;
  function potok(m) {
    const on = m.onBeforeCompile, key = m.customProgramCacheKey; m.userData.potok = true;
    m.onBeforeCompile = function (sh, r) { on.call(this, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace(KAM, 'normalize((vec4(-viewMatrix[3].xyz, 0.0) * viewMatrix).xyz - vBw)').replace(ODSEV, 'wOd = $1; wOd *= wOd * (fr * (1.0 - foam)); totalEmissiveRadiance +=')
        .replace('#include <common>', '#include <common>\nvec3 wOd = vec3(0.0);').replace('#include <envmap_fragment>', '#include <envmap_fragment>\noutgoingLight = sqrt(outgoingLight * outgoingLight + wOd);'); };
    m.customProgramCacheKey = function () { return key.call(this) + '|voda'; };   // (a program of its own: a test track's stream keeps the old one)
  }

  // the older plain waters of the live tracks (tex.water under the vertices' colours, which hold the depth: Koror's lagoon, mountain lakes, rivers): the same
  // waves and sky on them. Not the ones with a shader of their own, nor the see-through films. Once a world is built (World.build, as js/render-megla.js).
  const STARA = [0.64, 0.76, 0.72], MORJE = [0.45, 0.50, 0.52];   // (their colours were lighter, for the blue picture they lay under)
  // the tracks whose water changes: not the frozen ones, nor London and Koli (not on the list of tracks to change, though their files carry no flag)
  const MIRUJE = { london: 1, koli: 1 }, live = (def) => !!def && !def.test && !def.pending && !MIRUJE[def.id];
  const LED = { balea: 1, caracoles: 1 };   // (the mountain lakes that lie under ice and snow in winter)
  function finish(o, tex, T) {
    const d = T && T.def, done = new Set(), sea = o.sea != null; if (!live(d) || !o.root) return;
    const stara = (m) => {
      if (m.map !== tex.water || m.userData.voda || Object.prototype.hasOwnProperty.call(m, 'onBeforeCompile')) return;
      if (m.isMeshBasicMaterial && m.transparent && m.vertexColors) pena(m, tex);
      if (!m.isMeshPhongMaterial) return;
      const glob = !!m.userData.globina; m.specular.set(0);
      shade(m, tex, { old: true, key: 'voda|', tone: sea ? MORJE : STARA, band: false, glob, L: sea ? 1.1 : 0.8, A: sea ? 0.6 : 0.5, refl: 0.5, land: sea ? 0.25 : 0.7,
        shal: glob ? (sea ? 0.7 : 0.5) : 0, surf: glob && sea ? 0.35 : 0, lap: glob ? (sea ? 0.5 : 0.15) : 0, sm: 16 });
    };
    o.root.traverse((x) => { const m = x.material; if (!m || Array.isArray(m)) return;
      if (m.userData.voda) razdeli(x, T);
      if (!done.has(m)) { done.add(m); stara(m); if (m.isMeshLambertMaterial && !m.userData.potok && /(^|\|)brook/.test(m.customProgramCacheKey())) potok(m); }
      // open water keeps its colour in every season: js/render.js's winter took a brown or a green one for soil and grass and painted it as snow, its autumn as straw
      const q = m.userData.voda, c = (m.userData.potok || q && !(q.old && LED[d.id])) && x.geometry.attributes.color; if (c) c.noSeason = true;
      if (q && !m.transparent) x.renderOrder = q.band ? 1 : 2; });   // (after the ground that hides most of it, the water under the shallows last: nothing shaded in vain)
  }

  const build = World.build;
  World.build = function (scene, track, tex) { const w = build.apply(this, arguments); if (w) finish(w, tex, track); return w; };
  World.voda = { live, mat, shade, izbire, valovi, finish, BARVE };
})();
