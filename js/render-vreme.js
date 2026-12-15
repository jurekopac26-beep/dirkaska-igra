/* =========================================================================
   RENDER — the weather's effects on a road over 10 km (the user's choice of 15. 12. 2026 on the Odločitve page, »vreme-nad-10km«: A
   everywhere). The schedule itself: js/vreme-urnik.js; the piece under way comes from the game's vremeStep (Render.setVreme).
   - hail: fast white stones round the camera (the snow on the road, the tyre tracks in it and the hail's crack: js/vreme-ucinki.js)
   - the wind carries leaves and needles: a few before and in the rain, many in a thunderstorm
   (the sky closing before a dry thunderstorm, its far lightning and the falling snow: js/render.js darkStep, strike, Snow)
   Two draw calls at most (the hail, the leaves), each only while it shows.
   Render.ext.vreme: { step(o) (every frame), info() (the tests) }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext) return;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const S = { T: null, race: null, hail: null, leaf: null, h: 0, lf: 0 };

  // ---- hail and leaves: points in a box round the camera (the Snow's way) --
  function pts(o, n, kind) {
    const THREE = o.THREE, P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = Math.random();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const hail = kind === 'hail';
    const mat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(40, 22, 40) }, uA: { value: 0 }, uK: { value: 1 }, uL: { value: 1 }, uScale: { value: 400 } },
      vertexShader: ['uniform float uT; uniform vec3 uC; uniform vec3 uBox; uniform float uScale; uniform float uK; varying float vA; varying float vH;',
        'void main(){',
        hail ? '  vec3 v = vec3(2.5, -24.0, 1.2);'
          : '  vec3 v = vec3(6.5 + 3.0 * position.y, -0.9 + 0.8 * sin(position.x * 31.0 + uT * 1.7), 2.2 + 2.4 * cos(position.z * 29.0 + uT * 1.1));',
        '  vec3 o = uC - 0.5 * uBox, p = o + mod(position * uBox + v * uT - o, uBox);',
        '  vec3 d = abs(p - uC) / (0.5 * uBox); vA = (1.0 - smoothstep(0.55, 1.0, max(d.x, d.z))) * (1.0 - smoothstep(0.6, 1.0, d.y));',
        '  vH = fract(position.x * 17.0 + position.z * 43.0); vA *= step(vH, uK);',
        '  vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;',
        hail ? '  gl_PointSize = clamp(uScale * 0.05 / -mv.z, 1.0, 5.0);' : '  gl_PointSize = clamp(uScale * (0.1 + 0.1 * vH) / -mv.z, 1.5, 11.0);',
        '}'].join('\n'),
      fragmentShader: hail
        ? 'uniform float uA; uniform float uL; varying float vA; varying float vH; void main(){ vec2 q = gl_PointCoord - 0.5; float r = dot(q, q); if (r > 0.25) discard; gl_FragColor = vec4(vec3(0.93, 0.95, 1.0) * (0.55 + 0.45 * uL), uA * vA); }'
        : ['uniform float uA; uniform float uL; uniform float uT; varying float vA; varying float vH;',
          'void main(){ vec2 q = gl_PointCoord - 0.5; float a = vH * 40.0 + uT * (2.0 + 4.0 * vH), c = cos(a), s = sin(a); q = vec2(c * q.x - s * q.y, s * q.x + c * q.y);',
          '  float nd = step(0.55, vH);',                                                                       // (a needle or a leaf)
          '  if (abs(q.y) > mix(0.17, 0.05, nd) * (1.0 - 3.4 * q.x * q.x) || abs(q.x) > 0.48) discard;',
          '  vec3 col = nd > 0.5 ? mix(vec3(0.20, 0.27, 0.12), vec3(0.42, 0.33, 0.16), fract(vH * 7.0)) : mix(vec3(0.55, 0.36, 0.12), vec3(0.70, 0.56, 0.16), fract(vH * 5.0));',
          '  gl_FragColor = vec4(col * uL, uA * vA); }'].join('\n'),
      transparent: true, depthWrite: false,
    });
    const M = new THREE.Points(g, mat); M.name = 'vreme-' + kind; M.frustumCulled = false; M.renderOrder = 8; M.visible = false;
    o.scene.add(M); return M;
  }
  function ptsStep(M, o, a, k, box) {
    M.visible = a > 0.01; if (!M.visible) return;
    const U = M.material.uniforms; U.uBox.value.set(box[0], box[1], box[2]); U.uC.value.set(o.cx, o.cy + box[1] * 0.4, o.cz); U.uT.value = o.time % 600;
    U.uA.value = a; U.uK.value = k; U.uL.value = clamp((1 - 0.4 * o.dark) * (1 - 0.72 * o.todK), 0.16, 1); U.uScale.value = o.scale;
  }

  // ---- every frame ------------------------------------------------------
  function free(o) {
    for (const k of ['hail', 'leaf']) { const M = S[k]; if (M) { if (M.parent) M.parent.remove(M); M.geometry.dispose(); M.material.dispose(); S[k] = null; } }
  }
  function step(o) {
    const T = o.T, W = o.race ? o.W : null;
    if (T !== S.T) { free(o); S.T = T; }
    if (o.race !== S.race) { S.race = o.race; S.h = S.lf = 0; }
    const dt = Math.min(0.1, o.dt || 0);
    // the falling hail
    const hw = W ? clamp(W.hail || 0, 0, 1) : 0; S.h += (hw - S.h) * Math.min(1, dt * 2);
    if (S.h > 0.01 && !S.hail) S.hail = pts(o, 2600, 'hail');
    if (S.hail) ptsStep(S.hail, o, 0.85 * S.h, S.h, [34, 22, 34]);
    // the wind's leaves and needles: a few before and in the rain, many in a thunderstorm (none in the snow)
    const lw = W && !(W.snow > 0) ? Math.max(W.k === 'nevihta' || W.k === 'dez3' ? W.s : W.k ? 0.3 * W.s : 0, 0.55 * (W.prep || 0)) : 0;
    S.lf += (lw - S.lf) * Math.min(1, dt * 0.7);
    if (S.lf > 0.01 && !S.leaf) S.leaf = pts(o, 700, 'leaf');
    if (S.leaf) ptsStep(S.leaf, o, Math.min(1, S.lf * 3), 0.12 + 0.88 * S.lf, [46, 14, 46]);
  }
  Render.ext.vreme = {
    step,
    info: () => ({ hail: +S.h.toFixed(3), leaves: +S.lf.toFixed(3) }),
  };
})();
