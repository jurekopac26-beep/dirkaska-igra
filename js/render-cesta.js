/* =========================================================================
   RENDER — the road's surface up close: the grain of the asphalt, the concrete, the gravel and the paving, the tyre marks broken on it, and
   the film of water on it in the rain
   (docs/realizem/cesta-povrsina.md; paket E, 25. 12. 2026).
   A layer in the shader of the materials the road already has, in the world's own coordinates: no new meshes, no draw calls, no vertices.
   The same field runs over the road, its wear decals, the pit lane, the run-offs and the drying line, so no seam shows between them.
     dry: the stones in the binder (a speckle the size of a pixel at every distance: the texture's own mip levels), patches of a richer
          and a leaner mix 0.2 to 6 m across, the sun on the stones; an aged road's lighter, more neutral grey than the shared texture's
     wet: the sky in the water by Fresnel's law (little of it looking down at the car, much of it far ahead), broken on the rough film
          between the stones, whole where the water stands: in the hollows and, where the road's own shader knows them (js/world-cesta.js),
          in the wheel tracks; the drops' rings in it while it rains
     puddles (the live tracks, LUZE): water with an outline of its own, the sky in it and a dark wet rim, only where js/world-cesta.js
          says it would stand (ceVoda: hollows, worn wheel tracks, the low edge, the gravel's potholes); a gravel road's water is muddy
          (ceBla) and shows little of the sky in a small hole (ceNeb). A picture only: the grip knows nothing of them
     gravel, setts, paving, concrete: the same field with their own strengths; on a slope steeper than about 45 degrees it fades out (the
          gravel's picture also lies on banks and faces of rock, and the field is laid from above)
     tyre marks: the rubber stays on the tops of the stones and goes first where the road is worn; an open road keeps little of it
   The colours are the screen's (no tone mapping in the race), so the reflection is added on their squares: near the light's own sum.
   Frozen tracks (test: true, pending: true, and MIRUJE) keep their look, bit for bit.
   Render.ext.cesta: { look(m, def, dry, open, asf) (js/render.js asphaltLook), world(w, tex, def, open) (asphaltWorld), step(…) (asStep), U, K }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext) return;
  const MIRUJE = { london: 1, koli: 1 };   // (frozen by the list in CLAUDE.md, O-22-5, though their files carry no flag)
  const staro = (def) => !def || !!def.test || !!def.pending || !!MIRUJE[def.id];
  const nizka = () => !!(World.api && World.api.LOD && World.api.LOD.tier === 0);   // (NIZKA: only the dry grain on the asphalt; its road and its water stay js/world-cesta.js's and js/render.js's own)

  // how strong, by kind: tone (the shared texture's colour times this), grain (the speckle), blot (the patches of the mix), sun (its light on
  // the stones), film (the sky on the rough wet surface), pool (the standing water)
  const K = {
    cesta: { tone: [1.16, 1.14, 1.07], grain: 0.52, blot: 0.34, sun: 0.5, film: 0.8, pool: 1 },       // (an open road: aged)
    dirka: { tone: [1.08, 1.06, 1.02], grain: 0.45, blot: 0.24, sun: 0.4, film: 0.8, pool: 0.8 },     // (a circuit: a finer, darker mix; its own puddles, js/render.js puddles)
    beton: { tone: [1, 1, 1], grain: 0.26, blot: 0.12, sun: 0.25, film: 0.5, pool: 0.8 },              // (concrete)
    tlak: { tone: [1, 1, 1], grain: 0.2, blot: 0.16, sun: 0.2, film: 0.6, pool: 0.7 },                 // (setts and paving: their own picture carries the joints)
    prod: { tone: [0.94, 1, 1.08], grain: 0.45, blot: 0.12, sun: 0.5, film: 0.3, pool: 1 }            // (gravel: the shared picture's mean is 0.60, 0.50, 0.39, a strong orange; crushed stone is greyer)
  };

  /* ---------------- the detail picture: 256 px over D1 m (2 cm a pixel), seamless; R the stones' tone, G and B the slope of the surface
     along x and z, A the slow field of the mix and of the hollows. Its smaller levels are made here, each with its own contrast (SIG, a part
     of the finest): averaged away as usual, a grain would be gone a few metres from the camera ---------------- */
  const NP = 256, D1 = 5.2, D2 = 22.9;
  const SIG = [1, 0.86, 0.64, 0.42, 0.28, 0.16, 0.07, 0, 0];
  let DT = null;
  function detail() {
    const mf = World.api && World.api.LOD && World.api.LOD.tier < 2 ? THREE.LinearMipmapNearestFilter : THREE.LinearMipmapLinearFilter;
    if (DT) { if (DT.minFilter !== mf) { DT.minFilter = mf; DT.needsUpdate = true; } return DT; }
    const R = Core.rng(25127), n = NP * NP, T0 = new Float32Array(n), H0 = new Float32Array(n), A0 = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      T0[i] = R() + R() - 1; H0[i] = R() + R() - 1;
      const c = R(); if (c < 0.035) T0[i] += 1.1; else if (c > 0.94) T0[i] -= 0.9;   // (light stones; pits between them)
    }
    // the slow field: value noise of whole cells a tile, 3 to 24 of them
    let amp = 1, sum = 0;
    for (const c of [3, 6, 12, 24]) {
      const V = new Float32Array(c * c); for (let i = 0; i < V.length; i++) V[i] = R();
      for (let y = 0; y < NP; y++) {
        const fy = y / NP * c, y0 = Math.floor(fy), v = fy - y0, sv = v * v * (3 - 2 * v), y1 = (y0 + 1) % c;
        for (let x = 0; x < NP; x++) {
          const fx = x / NP * c, x0 = Math.floor(fx), u = fx - x0, su = u * u * (3 - 2 * u), x1 = (x0 + 1) % c;
          const a = V[y0 * c + x0], b = V[y0 * c + x1], d = V[y1 * c + x0], e = V[y1 * c + x1];
          A0[y * NP + x] += amp * (a + (b - a) * su + (d - a) * sv + (a - b - d + e) * su * sv);
        }
      }
      sum += amp; amp *= 0.62;
    }
    for (let i = 0; i < n; i++) A0[i] /= sum;
    const half = (F, s) => { const h = s >> 1, G = new Float32Array(h * h); for (let y = 0; y < h; y++) for (let x = 0; x < h; x++) { const o = 2 * (y * s + x); G[y * h + x] = (F[o] + F[o + 1] + F[o + s] + F[o + s + 1]) / 4; } return G; };
    const norm = (F, k) => { let m = 0, q = 0; for (const v of F) m += v; m /= F.length; for (const v of F) q += (v - m) * (v - m); q = Math.sqrt(q / F.length) || 1; const G = new Float32Array(F.length); for (let i = 0; i < F.length; i++) G[i] = (F[i] - m) / q * k; return G; };
    // (a little of its neighbours in every stone, 1-4-1 both ways: a stone a pixel, stretched between the pixels, shows their rows as a weave)
    const soft = (F, s) => { const b = (F, p, q) => { const G = new Float32Array(s * s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) G[y * s + x] = (4 * F[y * s + x] + F[(y + s - q) % s * s + (x + s - p) % s] + F[(y + q) % s * s + (x + p) % s]) / 6; return G; }; return b(b(F, 1, 0), 0, 1); };
    const by = (v) => Math.max(0, Math.min(255, Math.round((v + 0.5) * 255)));
    const mips = []; let T = T0, H = H0, A = A0;
    for (let s = NP, l = 0; s >= 1; s >>= 1, l++) {
      const k = (SIG[l] || 0) * 0.17, t = norm(soft(T, s), k), h = soft(H, s), a = A, px = new Uint8Array(s * s * 4), gx = new Float32Array(s * s), gz = new Float32Array(s * s);
      for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = y * s + x; gx[i] = h[y * s + (x + s - 1) % s] - h[y * s + (x + 1) % s]; gz[i] = h[((y + s - 1) % s) * s + x] - h[((y + 1) % s) * s + x]; }
      const nx = norm(gx, k), nz = norm(gz, k);
      for (let i = 0; i < s * s; i++) { px[i * 4] = by(t[i]); px[i * 4 + 1] = by(nx[i]); px[i * 4 + 2] = by(nz[i]); px[i * 4 + 3] = by((a[i] - 0.5) * 1.6); }
      mips.push({ data: px, width: s, height: s });
      if (s > 1) { T = half(T, s); H = half(H, s); A = half(A, s); }
    }
    DT = new THREE.DataTexture(mips[0].data, NP, NP, THREE.RGBAFormat);
    DT.mipmaps = mips; DT.generateMipmaps = false; DT.wrapS = DT.wrapT = THREE.RepeatWrapping;
    DT.magFilter = THREE.LinearFilter; DT.minFilter = mf; DT.needsUpdate = true;
    return DT;
  }

  // shared by every material: the water (x on the road, y the rain now, z the clock), the sky low and high in it, the sun;
  // W: the sky's gain (it is brighter than the fog's colour that stands for it), the drops' rings, the film's roughness, where water stands
  const U = { P: { value: new THREE.Vector4(0, 0, 0, 0) }, H: { value: new THREE.Color(0.6, 0.62, 0.65) }, Z: { value: new THREE.Color(0.5, 0.56, 0.62) }, S: { value: new THREE.Vector3(0, 1, 0) }, W: { value: new THREE.Vector4(1.7, 3, 0.5, 0.56) } };

  const VS = '#include <beginnormal_vertex>\nvCqN = mat3( modelMatrix[ 0 ].xyz, modelMatrix[ 1 ].xyz, modelMatrix[ 2 ].xyz ) * objectNormal;';
  // (cqEye: the camera from the view matrix; three r128 gives a Lambert material no cameraPosition: it stays at the world's origin)
  const PARS = 'vec3 cqEye() { vec3 t = viewMatrix[ 3 ].xyz; return - vec3( dot( viewMatrix[ 0 ].xyz, t ), dot( viewMatrix[ 1 ].xyz, t ), dot( viewMatrix[ 2 ].xyz, t ) ); }\n' +
    'uniform sampler2D uCqD; uniform vec4 uCqK; uniform vec4 uCqT; uniform vec4 uCqP; uniform vec3 uCqH; uniform vec3 uCqZ; uniform vec3 uCqS; uniform vec4 uCqW; varying vec3 vCqN;\n' +
    'float cqHash( vec2 p ) { p = fract( p * vec2( 0.1031, 0.1030 ) ); p += dot( p, p.yx + 33.33 ); return fract( ( p.x + p.y ) * p.x ); }\n' +
    // (a drop's ring: one in each cell, at its own time, every next drop at another place, so that no grid shows)
    'float cqRing( vec2 q, float t ) { vec2 c = floor( q ); float h = cqHash( c + 3.1 ), s = t * ( 0.9 + 0.6 * h ) + h, ph = fract( s ), n = mod( floor( s ), 61.0 );\n' +
    '  vec2 f = fract( q ) - 0.5 - ( vec2( cqHash( c + n * 1.3 ), cqHash( c + n * 2.1 + 7.3 ) ) - 0.5 ) * 0.56;\n' +
    '  return ( 1.0 - smoothstep( 0.0, 0.055, abs( length( f ) - ph * ( 0.14 + 0.1 * h ) ) ) ) * ( 1.0 - ph ) * ( 0.4 + 0.6 * h ) * step( 0.35, cqHash( c + n * 1.7 ) ); }';
  // dry: before the light. wt (the wheel tracks' own polish) comes from the road's shader where it has one
  const FIELD = 'vec4 cqA = texture2D( uCqD, vAsW.xz * ' + (1 / D1).toFixed(5) + ' ), cqB = texture2D( uCqD, mat2( 0.829, -0.559, 0.559, 0.829 ) * vAsW.xz * ' + (1 / D2).toFixed(5) + ' );\n';
  // (a steep face: no field, no standing water; cqF0: 1 on the flat)
  const RAVNO = 'float cqF0 = smoothstep( 0.35, 0.7, abs( vCqN.y ) / max( length( vCqN ), 0.001 ) ); cqA = mix( vec4( 0.5 ), cqA, cqF0 ); cqB = mix( vec4( 0.5 ), cqB, cqF0 );\n';
  // (a road with the second round's wear, js/world-cesta.js: its own broad noise, ceNz, in the place of the second tile: a fetch less)
  const FIELDZ = FIELD.replace(/, cqB = .*;\n$/, ', cqB = vec4( ceNz.g, 0.5, 0.5, ceNz.r );\n');
  const FIELD1 = FIELD.replace(/, cqB = .*;\n$/, ', cqB = vec4( 0.5 );\n');   // (NIZKA: one tile, one fetch)
  const DRY = (wt, svoj, Z, lo) => (lo ? FIELD1 : Z ? FIELDZ : FIELD) + (svoj ? RAVNO : '') +
    'float cqW = ' + wt + ';\n' +
    'diffuseColor.rgb *= uCqT.rgb * max( 0.2, 1.0 + uCqK.x * ( 1.0 - 0.4 * cqW ) * ( ( cqA.r - 0.5 ) + 0.55 * ( cqB.r - 0.5 ) ) + uCqK.y * ( 0.45 * ( cqA.a - 0.5 ) + ( cqB.a - 0.5 ) ) );\n';
  const SUN = 'max( 0.0, 1.0 + uCqK.z * dot( cqA.gb - 0.5, uCqS.xz ) / max( uCqS.y, 0.25 ) )';
  // wet: after the light. cqP the water: 0 the stones above the film, 1 a puddle
  const WET = (rut) => 'if ( uCqP.x > 0.01 ) {\n' +
    '  vec3 cqV = cqEye() - vAsW; float cqL = length( cqV ); cqV /= cqL;\n' +
    '  float cqD = 0.42 * cqA.a + 0.58 * cqB.a + ' + rut + ';\n' +
    '  float cqP = smoothstep( uCqW.w, uCqW.w + 0.1, cqD + 0.12 * uCqP.x ) * uCqT.w * smoothstep( 0.1, 0.6, uCqP.x );\n' +
    '  vec3 cqM = dot( vCqN, vCqN ) < 0.1 ? vec3( 0.0, 1.0, 0.0 ) : normalize( vCqN ); if ( cqM.y < 0.0 ) cqM = - cqM;\n' +
    '  float cqR = uCqP.y > 0.02 && cqL < 34.0 ? ( cqRing( mat2( 0.8, 0.6, -0.6, 0.8 ) * vAsW.xz / 0.42, uCqP.z ) + cqRing( mat2( 0.28, 0.96, -0.96, 0.28 ) * vAsW.xz / 0.36 + 11.7, uCqP.z * 1.13 ) ) * uCqP.y * ( 1.0 - smoothstep( 14.0, 34.0, cqL ) ) : 0.0;\n' +
    '  cqM = normalize( cqM + vec3( cqA.g - 0.5, 0.0, cqA.b - 0.5 ) * uCqW.z * ( 1.0 - cqP ) );\n' +
    '  float cqC = clamp( dot( cqM, cqV ), 0.0, 1.0 ), cqF = 1.0 - cqC; cqF = 0.02 + 0.98 * cqF * cqF * cqF * cqF * cqF;\n' +
    '  vec3 cqY = mix( uCqH, uCqZ, smoothstep( 0.0, 0.6, reflect( - cqV, cqM ).y ) );\n' +
    '  float cqG = clamp( cqF * mix( uCqK.w, 1.0, cqP ) + cqR * uCqW.y * ( 0.11 + 0.12 * cqP ), 0.0, 1.0 ) * smoothstep( 0.0, 0.5, uCqP.x );\n' +
    '  outgoingLight *= 1.0 - 0.3 * cqP * uCqP.x;\n' +
    '  outgoingLight = sqrt( mix( outgoingLight * outgoingLight, cqY * cqY * uCqW.x * uCqW.x, cqG ) );\n' +
    '}\n';

  /* the puddles of the second round (26. 12. 2026; the roads of js/world-cesta.js, with their ceVoda: how much water this place holds, by the
     road's own slopes, its wheel tracks and its hollows). cqD the ground's height of water against cqT; the outline as soft as a pixel is
     wide there; round it a dark wet rim, 10-20 cm; in it the bottom dark and smooth, over it the sky as a mirror: more of it the flatter
     one looks (Fresnel), and on asphalt the deeper the water: a thin film by the shore stays dark, over the middle never under 0.15; on gravel never under 0.02-0.07 (a puddle
     close by reads as water from the driver's height too: more than a real one's, 0.03-0.06, »domneva«), with the clouds' lighter and darker parts, by the reflected ray, so that they stay put in the sky while the road
     runs under them. film: the road between is this file's as well (else js/world-dez.js's, with its rings) */
  // (a puddle is darker than the wet road about it but for the soft sky in it: at most half of what is seen, and low over the water it is the land that shows, not the sky's own light)
  const LUZE = (film, bla) => 'if ( uCqP.x > 0.01 ) {\n' +
    '  vec3 cqV = cqEye() - vAsW; float cqL = length( cqV ); cqV /= cqL;\n' +
    '  float cqD = ceVoda * ( 0.75 + ' + (bla ? '0.3' : '0.6') + ' * ( cqA.a - 0.5 ) ) + 0.34 * ( cqB.a - 0.5 ) + ' + (bla ? '0.1' : '0.18') + ' * ( cqA.a - 0.5 ) + 0.05 * ( cqA.r - 0.5 );\n' +
    '  float cqT = ' + (bla ? '0.375' : '0.345') + ' - 0.14 * uCqP.x, cqS = 0.03 + 0.0022 * cqL, cqU = uCqT.w * smoothstep( 0.1, 0.6, uCqP.x );\n' +
    '  float cqP = smoothstep( cqT, cqT + cqS, cqD ) * cqU, cqE = smoothstep( cqT - 0.09 - cqS, cqT - 0.02, cqD ) * cqU * ( 1.0 - cqP ), cqZ = smoothstep( 0.0, ' + (bla ? '0.16' : '0.25') + ', cqD - cqT );\n' +
    '  vec3 cqM = dot( vCqN, vCqN ) < 0.1 ? vec3( 0.0, 1.0, 0.0 ) : normalize( vCqN ); if ( cqM.y < 0.0 ) cqM = - cqM;\n' +
    (film ? '  float cqR = uCqP.y > 0.02 && cqL < 34.0 ? ( cqRing( mat2( 0.8, 0.6, -0.6, 0.8 ) * vAsW.xz / 0.42, uCqP.z ) + cqRing( mat2( 0.28, 0.96, -0.96, 0.28 ) * vAsW.xz / 0.36 + 11.7, uCqP.z * 1.13 ) ) * uCqP.y * ( 1.0 - smoothstep( 14.0, 34.0, cqL ) ) : 0.0;\n' +
      '  cqM = normalize( cqM + vec3( cqA.g - 0.5, 0.0, cqA.b - 0.5 ) * uCqW.z * ( 1.0 - cqP ) );\n' : '') +
    '  float cqC = clamp( dot( cqM, cqV ), 0.0, 1.0 ), cqF = 1.0 - cqC; cqF = 0.02 + 0.98 * cqF * cqF * cqF * cqF * cqF;\n' +
    '  vec3 cqO = reflect( - cqV, cqM ), cqY = mix( uCqH, uCqZ, smoothstep( 0.0, 0.6, cqO.y ) ) * ( 1.0 + 0.9 * cqP * ( texture2D( uCqD, cqO.xz / max( cqO.y, 0.2 ) * 0.17 ).a - 0.5 ) );\n' +
    '  float cqG = clamp( mix( cqF * ' + (film ? 'uCqK.w' : '0.0') + ', ' + (bla ? '( ( 0.02 + 0.055 * ceNeb ) + 0.92 * cqF ) * ( 0.6 + 0.4 * cqZ )' : 'min( 0.02 + 0.06 * cqZ + 0.8 * cqF * ( 0.35 + 0.65 * cqZ ), 0.5 )') + ', cqP )' + (film ? ' + cqR * uCqW.y * ( 0.11 + 0.12 * cqP )' : '') + ', 0.0, 1.0 ) * smoothstep( 0.0, 0.5, uCqP.x )' + (film ? '' : ' * 0.8') + ';\n' +
    (bla ? '  outgoingLight = mix( outgoingLight, outgoingLight / max( diffuseColor.rgb, vec3( 0.04 ) ) * ceBla, 0.8 * cqP );\n' : '') +   // (gravel's water is muddy: the stones under it do not show, and less of the sky in it than on the dark asphalt)
    '  outgoingLight *= 1.0 - ( ( 0.3 + 0.25 * cqZ ) * cqP' + (bla ? ' * 0.5' : '') + ' + ' + (bla ? '0.45' : '0.42') + ' * cqE ) * uCqP.x;\n' +
    '  outgoingLight = sqrt( mix( outgoingLight * outgoingLight, cqY * cqY * ( cqP > 0.0 ? mix( uCqW.x * uCqW.x, 1.0 + 0.5 * smoothstep( 0.05, 0.45, cqO.y ), cqP ) : uCqW.x * uCqW.x ), cqG ) );\n' +
    '}\n';

  for (const n in K) { const k = K[n]; k.uK = { value: new THREE.Vector4(k.grain, k.blot, k.sun, k.film) }; k.uT = { value: new THREE.Vector4(k.tone[0], k.tone[1], k.tone[2], k.pool) }; }
  // the layer on the shader sh, after js/render.js asphaltLook (it hands over the world's position vAsW) or, svoj, after kraj() below
  function patch(sh, k, dry, svoj, luze, lo) {   // (luze: a dry layer that lays the puddles all the same, on a road whose wet film is js/world-dez.js's)
    sh.uniforms.uCqD = { value: detail() }; sh.uniforms.uCqK = k.uK; sh.uniforms.uCqT = k.uT;
    sh.uniforms.uCqP = dry && !luze ? { value: new THREE.Vector4(0, 0, 0, 0) } : U.P; sh.uniforms.uCqH = U.H; sh.uniforms.uCqZ = U.Z; sh.uniforms.uCqS = U.S; sh.uniforms.uCqW = U.W;
    let v = sh.vertexShader, f = sh.fragmentShader;
    const E = f.indexOf('float ceKol') >= 0, Z = f.indexOf('float ceVoda') >= 0;   // (E: js/world-cesta.js's road, its wheel tracks; Z: and the water's places, the live tracks)
    v = v.replace('#include <common>', '#include <common>\nvarying vec3 vCqN;').replace('#include <beginnormal_vertex>', VS);
    f = f.replace('#include <common>', '#include <common>\n' + PARS)
      .replace('#include <alphamap_fragment>', DRY(E ? 'ceKol' : '0.0', svoj, Z, lo) + '#include <alphamap_fragment>')
      .replace('BRDF_Diffuse_Lambert( diffuseColor.rgb ) * asSm;', 'BRDF_Diffuse_Lambert( diffuseColor.rgb ) * asSm * ' + SUN + ';')
      .replace('vec3 asV = normalize( cameraPosition - vAsW );', 'vec3 asV = normalize( cqEye() - vAsW );');
    if (Z && (!dry || luze)) f = f.replace('#include <envmap_fragment>', LUZE(!dry, f.indexOf('vec3 ceBla') >= 0) + '#include <envmap_fragment>');
    else if (!dry) f = f.replace('#include <envmap_fragment>', WET(svoj ? '0.4 * ( cqF0 - 1.0 )' : E ? '0.16 * cqW' : '0.0') + '#include <envmap_fragment>');
    // (a Lambert material's light is one a vertex: the slope of the stones as a factor on the sun; a Phong one's is a pixel's: on its normal)
    if (svoj) f = f.replace('BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * ' + SUN + ';')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize( normal + mat3( viewMatrix ) * vec3( cqA.g - 0.5, 0.0, cqA.b - 0.5 ) * uCqK.z );');
    sh.vertexShader = v; sh.fragmentShader = f;
  }

  function kraj(sh) {   // the place in the world, for the materials js/render.js asphaltLook leaves alone
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vAsW;').replace('#include <project_vertex>', '#include <project_vertex>\nvAsW = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vAsW;');
  }
  function veriga(m, key, fn) {   // after the material's own shader changes, once
    if (m.userData.asLook || m.userData.cqLook) return; m.userData.cqLook = true;
    const prev = m.onBeforeCompile, k = key + '|' + m.customProgramCacheKey();
    m.onBeforeCompile = function (sh, r) { prev.call(m, sh, r); kraj(sh); fn(sh); };
    m.customProgramCacheKey = () => k; m.needsUpdate = true;
  }
  const sloj = (m, k) => { const d = !!m.userData.dez, z = d && !!m.userData.ceProd; veriga(m, z ? 'cqsp' : d ? 'cqsd' : 'cqs', (sh) => patch(sh, k, d, true, z)); };   // (gravel, paving; dez: as look() below)
  // the tyre marks (js/world.js tyreMarks): broken by the stones and by the wear; on an open road half as strong and gone in long stretches
  function marks(m, open) {
    const g = open ? 0.5 : 0.85, c = open ? 0.8 : 0.35;
    veriga(m, 'cqm' + (open ? 'c' : 'd'), (sh) => {
      sh.uniforms.uCqD = { value: detail() }; sh.uniforms.uCqP = U.P;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uCqD; uniform vec4 uCqP;').replace('#include <alphamap_fragment>', FIELD +
        'diffuseColor.a *= ' + g.toFixed(2) + ' * clamp( 0.75 + 2.2 * ( cqA.r - 0.5 ), 0.0, 1.3 ) * mix( 1.0, smoothstep( 0.36, 0.62, cqB.a ), ' + c.toFixed(2) + ' ) * ( 1.0 - 0.6 * uCqP.x );\n#include <alphamap_fragment>');
    });
  }
  // js/render.js asphaltWorld, after its own round: what else the wheels run on or beside
  function world(w, tex, def, open) {
    if (staro(def) || nizka() || !w || !w.root) return;
    const seen = new Set();
    w.root.traverse((o) => {
      if (!o.isMesh || o.isInstancedMesh || !o.material) return;
      for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
        if (seen.has(m)) continue; seen.add(m);
        if (o.name === 'tyremarks') { marks(m, open); continue; }
        if (!m.map || !(m.isMeshPhongMaterial || m.isMeshLambertMaterial)) continue;
        const map = m.userData.map0 || m.map;   // (map0: the picture under the winter's snow, js/render.js seasonWorld)
        if (map === tex.makadam || (m.isMeshPhongMaterial && (m.userData.wear || (def.roadSurface === 'makadam' && m === w.asphaltMat)))) sloj(m, K.prod);
        else if (map === tex.paving) sloj(m, K.tlak);
      }
    });
  }

  // js/render.js asphaltLook: the layer of a road's material (dry: the drying line, never wet), or null: as it was. asf: the shared asphalt
  // picture; a road with a picture of its own (setts, cobbles, concrete) keeps its colour. Where js/world-dez.js has already laid its film of water
  // on the material (userData.dez: the tracks of its LOOK, the user's choice B of 5. 12., docs/mokra-cesta.md) this layer adds only the dry grain and,
  // on a road with the second round's wear, the puddles (key cqp)
  function look(m, def, dry, open, asf) {
    if (staro(def)) return null;
    const svoja = m.map && asf && m.map !== asf && m.map.image !== asf.image, k = m.userData.beton ? K.beton : svoja ? K.tlak : open ? K.cesta : K.dirka, lo = nizka(), z = !dry && !lo && !!m.userData.dez, d = dry || lo;
    return { key: 'cq' + (lo ? 'n' : z ? 'p' : d ? 'd' : '') + '|', patch: (sh) => patch(sh, k, d || z, false, z, lo) };
  }
  // every frame: the water on the road (w), the rain (r), the clock, the sky low (fog) and high (top), the sun's direction; snow: a winter world,
  // where js/render.js seasonWorld packs the gravel roads with snow: no stones and no water to see on them
  function step(w, r, t, fog, dim, top, sun, snow) {
    U.P.value.set(w, r, t % 600, 0);
    if (typeof World !== 'undefined' && World.prehod && Render.world) World.prehod.barve(Render.world);   // (the season repaints the ground: the road's rim and shoulder follow, js/world-prehod.js)
    U.H.value.copy(fog).multiplyScalar(dim); top(U.Z.value); U.S.value.copy(sun);
    const k = K.prod, s = snow ? 0 : 1, c = k.tone;
    k.uK.value.set(k.grain * s, k.blot * s, k.sun * s, k.film * s); k.uT.value.set(1 + (c[0] - 1) * s, 1 + (c[1] - 1) * s, 1 + (c[2] - 1) * s, k.pool * s);
    for (const n in K) K[n].uT.value.w = K[n].pool * s;   // (no dark water standing on ice or on a road in the snow, on any of them: as js/render.js puddles)
  }
  Render.ext.cesta = { look, world, step, U, K, detail };
})();
