/* Career Atlas, the close view (docs/kariera-atlas.md, step 3, 12. 12.): a tap on a place with a diorama (AtlasElementi.NEAR; AIRFIELD
   and TRUCK DEPOT behind their windows, #1573) shows it as its picture in docs/kariera-atlas/elementi/ does (the slab on the lawn, the
   picture's azimuth and pitch, every small thing and the people, soft shadows). Built only then: this file is loaded at the first tap
   (index.html: link rel="x-lazy-script" data-lazy="atlas-blizu"), the scene at each tap, and it is gone at its close. Drawn with the map's
   own renderer (no second WebGL context), 3 draw calls (the shadow, the diorama, the lawn's shadow).
   window.AtlasBlizu = { build(T3, id) → { scene, cam, verts, fit(W, H, box), dispose() } | null } */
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

  function build(T3, id) {
    const E = window.AtlasElementi;
    if (!E || !(E.NEAR || []).includes(id)) return null;   // (the huts and the places without a diorama: no close view)
    const d = E.build(T3, [{ id, x: 0, z: 0 }], () => 0, { v: 1, flat: true, all: true }), inf = d.info[id], top = d.top[id];
    if (!inf || !top) { d.mesh.geometry.dispose(); d.mesh.material.dispose(); return null; }
    const k = inf.k, y0 = inf.base - (inf.th || .6) * k, hw = inf.w / 2 + .4 * k, hd = inf.d / 2 + .4 * k, R0 = Math.hypot(hw, hd, top.y - y0);
    const ao = bakeAo(T3, d, inf, hw, hd);
    { const m = d.mesh.material, f = m.onBeforeCompile.toString() + 'ao'; m.userData.ao = ao; m.customProgramCacheKey = () => f; }   // (its own program: the map's has no contact shadows)
    const scene = new T3.Scene();
    scene.add(new T3.HemisphereLight(0xeef2f8, 0x6c7566, .82));
    // the sun from behind on the left (the pictures' shadows fall towards the front, to the right)
    const a = (inf.az || 0) * RAD, th = (inf.pitch || 38) * RAD, rx = Math.cos(a), rz = -Math.sin(a), fx = -Math.sin(a), fz = -Math.cos(a);
    const sn = inf.sun || [.75, .55, 1.16];   // (forward, left, up, strength; a place may have its picture's own: CLUB, lower, ~20°, as its shadows, stronger)
    const sun = new T3.DirectionalLight(0xfff0dc, sn[3] || 1);   // (low, ~32°: the shadows long, as the plan's; as bright on the tops)
    sun.position.set(inf.x + (fx * sn[0] - rx * sn[1]) * R0 * 2, y0 + R0 * sn[2], inf.z + (fz * sn[0] - rz * sn[1]) * R0 * 2);
    sun.target.position.set(inf.x, y0, inf.z); scene.add(sun, sun.target);
    sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0008; sun.shadow.normalBias = .02;
    sun.shadow.radius = 3;   // (softer edges; js/kariera-atlas-zemljevid.js: PCF, which reads the radius)
    const sc = sun.shadow.camera, S = R0 * 1.25; sc.left = -S; sc.right = S; sc.top = S; sc.bottom = -S; sc.near = R0 * .5; sc.far = R0 * 6; sc.updateProjectionMatrix();
    d.mesh.castShadow = d.mesh.receiveShadow = true; scene.add(d.mesh);
    // the lawn round the slab: only its shadow (the page's colour behind the canvas, as the pictures' plain green)
    const lawn = new T3.Mesh(new T3.PlaneGeometry(R0 * 12, R0 * 12), new T3.ShadowMaterial({ opacity: .4 }));
    lawn.material.onBeforeCompile = (sh) => {   // (the slab's soft contact shadow on the lawn round it)
      sh.uniforms.aoM = { value: ao.tex }; sh.uniforms.aoT = { value: ao.T };
      sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ = (modelMatrix * vec4(position, 1.)).xz;');
      sh.fragmentShader = 'uniform sampler2D aoM;\nuniform vec4 aoT;\nvarying vec2 vXZ;\n' + sh.fragmentShader.replace('gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );',
        'gl_FragColor = vec4( color, 1. - (1. - opacity * ( 1.0 - getShadowMask() )) * (1. - texture2D(aoM, (vXZ - aoT.xy) * aoT.zw).g) );');
    };
    lawn.rotation.x = -Math.PI / 2; lawn.position.set(inf.x, y0, inf.z); lawn.receiveShadow = true; scene.add(lawn);
    const cam = new T3.PerspectiveCamera(30, 1, .1, 100), tgt = new T3.Vector3(inf.x, (y0 + top.y) / 2, inf.z), v = new T3.Vector3();
    const dir = new T3.Vector3(Math.sin(a) * Math.cos(th), Math.sin(th), Math.cos(a) * Math.cos(th));
    const corners = [];
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (const yy of [y0, top.y]) corners.push(new T3.Vector3(inf.x + sx * hw, yy, inf.z + sz * hd));
    // the camera: the picture's view, the slab filling the free part of the screen (box: left of the list, or above it)
    function fit(W, H, box) {
      const b = box || { x0: 0, y0: 0, x1: W, y1: H }, bw = Math.max(40, (b.x1 - b.x0) * .93), bh = Math.max(40, (b.y1 - b.y0) * .9);
      cam.aspect = W / H; cam.clearViewOffset();
      let D = R0 / Math.tan(15 * RAD), x0 = 0, x1 = 0, ya = 0, yb = 0;
      const look = () => {
        cam.position.copy(tgt).addScaledVector(dir, D); cam.near = D * .1; cam.far = D * 4; cam.lookAt(tgt); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
        x0 = ya = 1e9; x1 = yb = -1e9;
        for (const p of corners) { v.copy(p).project(cam); const px = (v.x + 1) * .5 * W, py = (1 - v.y) * .5 * H; x0 = Math.min(x0, px); x1 = Math.max(x1, px); ya = Math.min(ya, py); yb = Math.max(yb, py); }
      };
      for (let i = 0; i < 4; i++) { look(); D *= Math.max((x1 - x0) / bw, (yb - ya) / bh); }
      look();
      cam.setViewOffset(W, H, (x0 + x1) / 2 - (b.x0 + b.x1) / 2, (ya + yb) / 2 - (b.y0 + b.y1) / 2, W, H);
    }
    function dispose() {
      d.mesh.geometry.dispose(); d.mesh.material.dispose(); lawn.geometry.dispose(); lawn.material.dispose();
      if (sun.shadow.map) sun.shadow.map.dispose();
      ao.tex.dispose();
    }
    return { scene, cam, verts: d.verts, fit, dispose };
  }

  window.AtlasBlizu = { build };
})();
