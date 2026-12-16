/* Career Atlas, the close view (docs/kariera-atlas.md, step 3, 12. 12.): a tap on a place with a diorama (AtlasElementi.NEAR; TRUCK DEPOT
   behind its window, #1573) shows it as its picture in docs/kariera-atlas/elementi/ does (the slab on the lawn, the
   picture's azimuth and pitch, every small thing and the people, soft shadows). Built only then: this file is loaded at the first tap
   (index.html: link rel="x-lazy-script" data-lazy="atlas-blizu"), the scene at each tap, and it is gone at its close. Drawn with the map's
   own renderer (no second WebGL context), light B: the sun and the sky's direction cast shadows, the picture averaged over up to 100 frames (6 draw calls a frame), then 1 draw call.
   window.AtlasBlizu = { build(T3, id, map) → { scene, cam, verts, fit(W, H, box), draw, dispose() } | null }
   On the map (P838, 16. 12.): build(T3, id, map), map = { x, z, hAt, cam, sun }: the same diorama built at its place on the map's own land (its slab
   with the earth under it), lit from the map's sun, no lawn; fit() gives the camera that looks at it there with the map's field of view; draw(r, W, H,
   box, under, f) draws the map (under.scene) and the diorama over it with one camera into the averaged picture, and shows it mixed by f with the map
   alone (the map's own small element, under.hide(false)): the dissolve between the two models, no jump. */
(function () {
  'use strict';
  const RAD = Math.PI / 180;

  /* the contact shadows, baked once from above: every triangle higher than the ground drawn by its footprint, blurred
     at two sizes; r: the slab's ground by the objects, g: the lawn by the slab; no pass, no draw call more. Its uniforms: the map, the
     world's xz to its uv, the ground's height and the strength */
  function bakeAo(T3, d, inf, hw, hd) {
    const k = inf.k, R = Math.max(hw, hd) * 1.25, x0 = inf.x - R, z0 = inf.z - R, N = 512, pm = N / (2 * R);
    const mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return c; };
    const O = mk(), L = mk(), C = mk(), o = O.getContext('2d'), l = L.getContext('2d'), x = C.getContext('2d');
    const g = d.mesh.geometry, P = g.attributes.position.array, I = g.index.array, hb = inf.base + .3 * k;
    o.fillStyle = o.strokeStyle = '#f00'; o.lineWidth = 1.5;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      if (Math.max(P[a + 1], P[b + 1], P[c + 1]) < hb) continue;   // (the ground's own paint, the slab: nothing to shade)
      o.beginPath(); o.moveTo((P[a] - x0) * pm, (P[a + 2] - z0) * pm); o.lineTo((P[b] - x0) * pm, (P[b + 2] - z0) * pm); o.lineTo((P[c] - x0) * pm, (P[c + 2] - z0) * pm);
      o.closePath(); o.fill(); o.stroke();   // (the walls are lines from above: the fences, the poles shade a little too)
    }
    l.fillStyle = '#0f0'; l.fillRect((inf.x - hw - x0) * pm, (inf.z - hd - z0) * pm, 2 * hw * pm, 2 * hd * pm);
    x.fillStyle = '#000'; x.fillRect(0, 0, N, N); x.globalCompositeOperation = 'lighter';
    x.filter = 'blur(' + (.6 * k * pm).toFixed(1) + 'px)'; x.globalAlpha = .5; x.drawImage(O, 0, 0);
    x.filter = 'blur(' + (2.2 * k * pm).toFixed(1) + 'px)'; x.globalAlpha = .45; x.drawImage(O, 0, 0);
    x.filter = 'blur(' + (2.5 * k * pm).toFixed(1) + 'px)'; x.globalAlpha = .8; x.drawImage(L, 0, 0);
    const tex = new T3.CanvasTexture(C); tex.flipY = false; tex.minFilter = T3.LinearFilter; tex.generateMipmaps = false;
    return { tex, T: new T3.Vector4(x0, z0, 1 / (2 * R), 1 / (2 * R)), P: new T3.Vector2(.25 * k, .85) };
  }

  function build(T3, id, map) {
    const E = window.AtlasElementi;
    if (!E || !(E.NEAR || []).includes(id)) return null;   // (the huts and the places without a diorama: no close view)
    const d = map ? E.build(T3, [{ id, x: map.x, z: map.z }], map.hAt, { v: 1, all: true }) : E.build(T3, [{ id, x: 0, z: 0 }], () => 0, { v: 1, flat: true, all: true }), inf = d.info[id], top = d.top[id];
    if (!inf || !top) { d.mesh.geometry.dispose(); d.mesh.material.dispose(); return null; }
    const k = inf.k, y0 = inf.base - (inf.th || .6) * k, hw = inf.w / 2 + .4 * k, hd = inf.d / 2 + .4 * k, R0 = Math.hypot(hw, hd, top.y - y0);
    const ao = bakeAo(T3, d, inf, hw, hd);
    const aoW = { value: .4 };   // (k11, B: the walls' darkening down to the ground, js/kariera-atlas-elementi.js; 0 with the sky's shadows)
    { const m = d.mesh.material, ob = m.onBeforeCompile, f = ob.toString() + 'ao-k11b' + (map ? '-map' : '') + (m.userData.glow ? '-glow' : ''); m.userData.ao = ao; m.customProgramCacheKey = () => f;   // (its own program: the map's has no contact shadows)
      /* k11, B: each light its own shadow (r128's Lambert multiplies the sum of the lights by all the shadows): directionalLights[ 1 ], the sky's
         direction, apart in its own varying, times its own shadow */
      m.onBeforeCompile = (sh) => {
        ob(sh); sh.uniforms.aoW = aoW;
        const vary = 'varying vec3 vSkyF;\n#ifdef DOUBLE_SIDED\nvarying vec3 vSkyB;\n#endif\n';
        sh.vertexShader = vary + sh.vertexShader.replace('#include <lights_lambert_vertex>', ['#include <lights_lambert_vertex>', 'vSkyF = vec3( 0. );', '#ifdef DOUBLE_SIDED', 'vSkyB = vec3( 0. );', '#endif',
          '#if NUM_DIR_LIGHTS > 1', 'getDirectionalDirectLightIrradiance( directionalLights[ 1 ], geometry, directLight );', 'dotNL = dot( geometry.normal, directLight.direction );',
          'vSkyF = saturate( dotNL ) * PI * directLight.color; vLightFront -= vSkyF;', '#ifdef DOUBLE_SIDED', 'vSkyB = saturate( -dotNL ) * PI * directLight.color; vLightBack -= vSkyB;', '#endif', '#endif'].join('\n'));
        sh.fragmentShader = vary + 'uniform float aoW;\n' + sh.fragmentShader.replace('mix(.6, 1.,', 'mix(1. - aoW, 1.,').replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', [
          'float sh0 = 1., sh1 = 1.;', '#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 1', 'if ( receiveShadow ) {',
          '  DirectionalLightShadow q0 = directionalLightShadows[ 0 ], q1 = directionalLightShadows[ 1 ];',
          '  sh0 = getShadow( directionalShadowMap[ 0 ], q0.shadowMapSize, q0.shadowBias, q0.shadowRadius, vDirectionalShadowCoord[ 0 ] );',
          '  sh1 = getShadow( directionalShadowMap[ 1 ], q1.shadowMapSize, q1.shadowBias, q1.shadowRadius, vDirectionalShadowCoord[ 1 ] );', '}', '#endif',
          '#ifdef DOUBLE_SIDED', 'reflectedLight.directDiffuse = ( gl_FrontFacing ) ? vLightFront * sh0 + vSkyF * sh1 : vLightBack * sh0 + vSkyB * sh1;',
          '#else', 'reflectedLight.directDiffuse = vLightFront * sh0 + vSkyF * sh1;', '#endif',
          'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb );'].join('\n'));
      };
    }
    const scene = new T3.Scene();
    const sn = inf.sun || [.75, .55, 1.16], SK = sn[4] || .82;   // (forward, left, up, strength; the sky's strength, the sun's disc in degrees, its shadow's radius, the sky's colour: a place may have its picture's own: CLUB, lower, ~20°, as its shadows, stronger, crisper)
    const hemi = new T3.HemisphereLight(sn[7] || 0xeef2f8, 0x6c7566, SK); scene.add(hemi);
    // the sun from behind on the left (the pictures' shadows fall towards the front, to the right)
    const a = (inf.az || 0) * RAD, th = (inf.pitch || 38) * RAD, rx = Math.cos(a), rz = -Math.sin(a), fx = -Math.sin(a), fz = -Math.cos(a);
    const sun = new T3.DirectionalLight(0xfff0dc, sn[3] || 1);   // (low, ~32°: the shadows long, as the plan's; as bright on the tops)
    sun.position.set(inf.x + (fx * sn[0] - rx * sn[1]) * R0 * 2, y0 + R0 * sn[2], inf.z + (fz * sn[0] - rz * sn[1]) * R0 * 2);
    sun.target.position.set(inf.x, y0, inf.z); scene.add(sun, sun.target);
    if (map && map.sun) { const q = new T3.Vector3(map.sun[0], map.sun[1], map.sun[2]).normalize(); sun.position.copy(sun.target.position).addScaledVector(q, R0 * 3); }   // (on the map: the map's own sun, its shadows the way the land's fall)
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
    sun.shadow.radius = sn[6] || 3;   // (softer edges; js/kariera-atlas-zemljevid.js: PCF, which reads the radius)
    const sc = sun.shadow.camera, S = R0 * 1.25; sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = R0 * .5; sc.far = R0 * 6; sc.updateProjectionMatrix();
    d.mesh.castShadow = d.mesh.receiveShadow = true; scene.add(d.mesh);
    // the sky (k11, B): its light as one shadow-casting direction a frame, averaged over the frames (draw); the hemisphere keeps only the ground's half
    const sky = new T3.DirectionalLight(sn[7] || 0xeef2f8, 0); sky.castShadow = true; sky.shadow.mapSize.set(2048, 2048); sky.shadow.bias = -.0008; sky.shadow.normalBias = .03; sky.shadow.radius = 3;
    { const c = sky.shadow.camera; c.left = -S; c.right = S; c.top = S; c.bottom = -S; c.near = R0 * .5; c.far = R0 * 6; c.updateProjectionMatrix(); }
    sky.target.position.copy(sun.target.position); scene.add(sky, sky.target);
    // the lawn's lit irradiance: the sun's and the sky's parts (luminance), and the alpha of a full sun shadow under the open sky (.4, the game's)
    const lum = (c) => .2126 * c.r + .7152 * c.g + .0722 * c.b, sd = new T3.Vector3().subVectors(sun.position, sun.target.position), sunDist = sd.length(); sd.normalize();
    const Esun = (sn[3] || 1) * lum(sun.color), Esky = SK * lum(hemi.color), Etot = Esun * Math.max(0, sd.y) + Esky, AL = .4 * Etot / (Esun * Math.max(.05, sd.y));
    const wL = [Esun * Math.max(0, sd.y) / Etot, 0], aoG = { value: 1 };
    // the lawn round the slab: only its shadow (the page's colour behind the canvas, as the pictures' plain green)
    const lawn = new T3.Mesh(new T3.PlaneGeometry(R0 * 12, R0 * 12), new T3.ShadowMaterial({ opacity: .4 }));
    lawn.material.onBeforeCompile = (sh) => {   // (the slab's soft contact shadow on the lawn round it)
      sh.uniforms.aoM = { value: ao.tex }; sh.uniforms.aoT = { value: ao.T }; sh.uniforms.wL = { value: wL }; sh.uniforms.aoG = aoG; sh.uniforms.aL = { value: AL };
      sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ = (modelMatrix * vec4(position, 1.)).xz;');
      // (each light's share of the lit lawn times its shadow: the sun's and this frame's sky direction's; linear, so the frames average right)
      sh.fragmentShader = 'uniform sampler2D aoM;\nuniform vec4 aoT;\nuniform float wL[ 2 ];\nuniform float aoG;\nuniform float aL;\nvarying vec2 vXZ;\n' + sh.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );', [
        'float uS = 0.;', '#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0', 'DirectionalLightShadow dLS;', '#pragma unroll_loop_start',
        'for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {', '  dLS = directionalLightShadows[ i ];',
        '  uS += wL[ i ] * ( 1.0 - getShadow( directionalShadowMap[ i ], dLS.shadowMapSize, dLS.shadowBias, dLS.shadowRadius, vDirectionalShadowCoord[ i ] ) );',
        '}', '#pragma unroll_loop_end', '#endif',
        'gl_FragColor = vec4( color, 1. - (1. - aL * uS) * (1. - aoG * texture2D(aoM, (vXZ - aoT.xy) * aoT.zw).g) );'].join('\n'));
    };
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(inf.x, y0, inf.z); lawn.receiveShadow = true; if (!map) scene.add(lawn);   // (on the map the land itself is round the slab)
    const cam = new T3.PerspectiveCamera(30, 1, .1, 100), tgt = new T3.Vector3(inf.x, (y0 + top.y) / 2, inf.z), v = new T3.Vector3();
    const dir = new T3.Vector3(Math.sin(a) * Math.cos(th), Math.sin(th), Math.cos(a) * Math.cos(th));
    const corners = [], out = { D: 0 }, MAPK = [.74, .7];   // (on the map the place fills less of the free part: its land round it in the picture)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const yy of [y0, top.y]) corners.push(new T3.Vector3(inf.x + sx * hw, yy, inf.z + sz * hd));
    // the camera: the picture's view, the slab filling the free part of the screen (box: left of the list, or above it)
    function fit(W, H, box) {
      const b = box || { x0: 0, y0: 0, x1: W, y1: H }, bw = Math.max(40, (b.x1 - b.x0) * (map ? MAPK[0] : .93)), bh = Math.max(40, (b.y1 - b.y0) * (map ? MAPK[1] : .9));
      cam.aspect = W / H; cam.clearViewOffset(); if (map && map.cam) cam.fov = map.cam.fov;
      let D = R0 / Math.tan(15 * RAD), x0 = 0, x1 = 0, ya = 0, yb = 0;
      const look = () => {
        cam.position.copy(tgt).addScaledVector(dir, D); cam.near = map ? Math.max(.5, D * .05) : D * .1; cam.far = map ? 900 : D * 4; cam.lookAt(tgt); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        x0 = ya = 1e9; x1 = yb = -1e9;
        for (const p of corners) { v.copy(p).project(cam); const px = (v.x + 1) * .5 * W, py = (1 - v.y) * .5 * H; x0 = Math.min(x0, px); x1 = Math.max(x1, px); ya = Math.min(ya, py); yb = Math.max(yb, py); }
      };
      for (let i = 0; i < 4; i++) { look(); D *= Math.max((x1 - x0) / bw, (yb - ya) / bh); }
      look(); out.D = D;
      cam.setViewOffset(W, H, (x0 + x1) / 2 - (b.x0 + b.x1) / 2, (ya + yb) / 2 - (b.y0 + b.y1) / 2, W, H);
    }
    /* the progressive picture (k11, B): opt.n frames, each with the sun somewhere in its disc (opt.sun degrees across), one sky direction
       (R2 over the upper hemisphere, uniform; its light 2x the sky's, normalised so a flat top gets exactly the sky's) and the camera moved
       by under a pixel; drawn linear into a half-float target, averaged in a float one, tone-mapped once to the screen. 6 draw calls a
       frame (2 shadows, the diorama, the lawn, the average, the screen); after the last only the screen's, 1. opt.ao: the baked contact
       shadows too (they darken what the sky's shadows already do) */
    const opt = { n: 100, sun: sn[5] || 3, ao: false }, G = 1.32471795724, SKY = [], t1 = new T3.Vector3(), t2 = new T3.Vector3();
    const hal = (i, b) => { let f = 1, r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
    t1.crossVectors(sd, new T3.Vector3(0, 1, 0)).normalize(); t2.crossVectors(t1, sd).normalize();
    let acc = null, myY = .5;
    function reset(r, bw, bh, key, W, H, box, under) {
      if (!acc) {
        const o = { type: T3.HalfFloatType, format: T3.RGBAFormat, minFilter: T3.NearestFilter, magFilter: T3.NearestFilter, generateMipmaps: false, stencilBuffer: false };
        const f = Object.assign({}, o, { type: r.capabilities.isWebGL2 ? T3.FloatType : T3.HalfFloatType, depthBuffer: false });
        const vs = 'varying vec2 vUv;\nvoid main() { vUv = uv; gl_Position = vec4( position.xy, 0., 1. ); }', q = { depthTest: false, depthWrite: false, blending: T3.NoBlending };
        acc = { s: new T3.WebGLRenderTarget(bw, bh, o), a: new T3.WebGLRenderTarget(bw, bh, f), b: new T3.WebGLRenderTarget(bw, bh, f), qs: new T3.Scene(), qc: new T3.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
        acc.mix = new T3.ShaderMaterial(Object.assign({ uniforms: { tS: { value: null }, tA: { value: null }, k: { value: 1 } }, vertexShader: vs, toneMapped: false,
          fragmentShader: 'uniform sampler2D tS;\nuniform sampler2D tA;\nuniform float k;\nvarying vec2 vUv;\nvoid main() { gl_FragColor = mix( texture2D( tA, vUv ), texture2D( tS, vUv ), k ); }' }, q));
        acc.show = new T3.ShaderMaterial(Object.assign({ uniforms: { tA: { value: null } }, vertexShader: vs,   // (un-premultiplied, tone-mapped, premultiplied again: the canvas's alpha over the page's olive)
          fragmentShader: 'uniform sampler2D tA;\nvarying vec2 vUv;\nvoid main() { vec4 a = texture2D( tA, vUv ); float al = clamp( a.a, 0., 1. );\ngl_FragColor = vec4( a.a > 1e-4 ? a.rgb / a.a : vec3( 0. ), 1. );\n#include <tonemapping_fragment>\ngl_FragColor = vec4( gl_FragColor.rgb * al, al ); }' }, q));
        acc.q = new T3.Mesh(new T3.PlaneGeometry(2, 2), acc.mix); acc.q.frustumCulled = false; acc.qs.add(acc.q);
        if (under) {   // (on the map: the map alone kept beside the averaged picture, the two mixed on the screen; both already tone-mapped)
          acc.m = new T3.WebGLRenderTarget(bw, bh, o);
          acc.showM = new T3.ShaderMaterial(Object.assign({ uniforms: { tA: { value: null }, tM: { value: null }, f: { value: 1 } }, vertexShader: vs, toneMapped: false,
            fragmentShader: 'uniform sampler2D tA;\nuniform sampler2D tM;\nuniform float f;\nvarying vec2 vUv;\nvoid main() { gl_FragColor = mix( texture2D( tM, vUv ), texture2D( tA, vUv ), f ); }' }, q));
        }
      } else { acc.s.setSize(bw, bh); acc.a.setSize(bw, bh); acc.b.setSize(bw, bh); if (acc.m) acc.m.setSize(bw, bh); }
      if (under) { fit(W, H, box); under.hide(false); r.setRenderTarget(acc.m); r.render(under.scene, cam); r.setRenderTarget(null); under.hide(true); }
      SKY.length = 0;
      for (let i = 0; i < opt.n; i++) { const y = (.5 + (i + 1) / G) % 1, p = 2 * Math.PI * ((.5 + (i + 1) / (G * G)) % 1), s = Math.sqrt(1 - y * y); SKY.push([s * Math.cos(p), y, s * Math.sin(p)]); }
      myY = SKY.reduce((s, x) => s + x[1], 0) / SKY.length;
      aoG.value = opt.ao ? 1 : 0; ao.P.y = opt.ao ? .85 : 0; aoW.value = opt.ao ? .4 : 0; hemi.color.setRGB(0, 0, 0);
      acc.n = 0; acc.key = key;
    }
    function draw(r, W, H, box, under, f) {
      const pr = r.getPixelRatio(), bw = Math.floor(W * pr), bh = Math.floor(H * pr), b = box || { x0: 0, y0: 0, x1: W, y1: H };
      const key = [bw, bh, opt.n, opt.ao, b.x0, b.y0, b.x1, b.y1].map(String).join();
      if (!acc || acc.key !== key) reset(r, bw, bh, key, W, H, box, under);
      for (let todo = under ? (acc.n ? 2 : 4) : 1; todo > 0 && acc.n < SKY.length; todo--) {   // (on the map two frames a tick, four at first: the picture calm sooner)
        const i = acc.n, vw = (fit(W, H, box), cam.view);
        cam.setViewOffset(vw.fullWidth, vw.fullHeight, vw.offsetX + (hal(i + 1, 5) - .5) / pr, vw.offsetY + (hal(i + 1, 7) - .5) / pr, vw.width, vw.height);
        const ra = Math.tan(opt.sun / 2 * RAD) * Math.sqrt(hal(i + 1, 2)), ph = 2 * Math.PI * hal(i + 1, 3);
        v.copy(sd).addScaledVector(t1, ra * Math.cos(ph)).addScaledVector(t2, ra * Math.sin(ph)).normalize();
        sun.position.copy(sun.target.position).addScaledVector(v, sunDist);
        const k = SKY[i]; sky.position.set(sky.target.position.x + k[0] * sunDist, sky.target.position.y + k[1] * sunDist, sky.target.position.z + k[2] * sunDist);
        sky.intensity = SK / myY; wL[0] = Esun * Math.max(0, v.y) / Etot; wL[1] = Esky * k[1] / myY / Etot;
        const tm = r.toneMapping; if (!under) r.toneMapping = T3.NoToneMapping;   // (r128 tone-maps into targets too: the frames stay linear; on the map they are the map's own tones, averaged as shown)
        r.setRenderTarget(acc.s);
        if (under) { r.render(under.scene, cam); r.autoClear = false; r.render(scene, cam); r.autoClear = true; } else r.render(scene, cam);
        acc.q.material = acc.mix; acc.mix.uniforms.tS.value = acc.s.texture; acc.mix.uniforms.tA.value = acc.a.texture; acc.mix.uniforms.k.value = 1 / (i + 1);
        r.setRenderTarget(acc.b); r.render(acc.qs, acc.qc); r.setRenderTarget(null); r.toneMapping = tm;
        const t = acc.a; acc.a = acc.b; acc.b = t; acc.n++;
      }
      if (under) { acc.q.material = acc.showM; acc.showM.uniforms.tA.value = acc.a.texture; acc.showM.uniforms.tM.value = acc.m.texture; acc.showM.uniforms.f.value = f == null ? 1 : f; }
      else { acc.q.material = acc.show; acc.show.uniforms.tA.value = acc.a.texture; }
      r.render(acc.qs, acc.qc);
      return acc.n < SKY.length;
    }
    function dispose() {
      d.mesh.geometry.dispose(); d.mesh.material.dispose(); lawn.geometry.dispose(); lawn.material.dispose();
      if (sun.shadow.map) sun.shadow.map.dispose();
      if (sky.shadow.map) sky.shadow.map.dispose();
      if (acc) { acc.s.dispose(); acc.a.dispose(); acc.b.dispose(); acc.mix.dispose(); acc.show.dispose(); if (acc.m) { acc.m.dispose(); acc.showM.dispose(); } acc.q.geometry.dispose(); acc = null; }
      ao.tex.dispose();
    }
    return Object.assign(out, { scene, cam, verts: d.verts, fit, draw, opt, frames: () => (acc ? acc.n : 0), dispose });
  }

  window.AtlasBlizu = { build };
})();
