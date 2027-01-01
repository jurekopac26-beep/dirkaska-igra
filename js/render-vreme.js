/* =========================================================================
   RENDER — the weather's effects on a road over 10 km (the user's choice of 15. 12. 2026 on the Odločitve page, »vreme-nad-10km«: A
   everywhere). The schedule itself: js/vreme-urnik.js; the piece under way comes from the game's vremeStep (Render.setVreme).
   - hail: white stones round the camera, each with a short tail up along its fall, a third of them jumping off the road (the stones lying
     on the road, the snow with the tyre tracks in it and the hail's crack: js/vreme-ucinki.js)
   - the wind carries leaves and needles: a few before and in the rain, many in a thunderstorm
   (the sky closing before a dry thunderstorm, its far lightning and the falling snow: js/render.js darkStep, strike, Snow)
   Two draw calls at most (the hail, the leaves), each only while it shows; made hidden at the start of such a race (prep).
   Render.ext.vreme: { prep(o) (attachRace), step(o) (every frame), info() (the tests) }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext) return;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const S = { T: null, race: null, hail: null, leaf: null, flake: null, h: 0, lf: 0 };

  // ---- the hail: a stone is a small quad in the box round the camera (the Snow's way): a round head, its tail up along the fall ---------
  function stones(o, n) {
    const THREE = o.THREE, P = new Float32Array(n * 12), Q = new Float32Array(n * 8), I = [];
    for (let i = 0; i < n; i++) {
      const x = Math.random(), y = Math.random(), z = Math.random();
      for (let v = 0; v < 4; v++) { const j = i * 4 + v; P[j * 3] = x; P[j * 3 + 1] = y; P[j * 3 + 2] = z; Q[j * 2] = v & 1 ? 1 : -1; Q[j * 2 + 1] = v >> 1; }
      I.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 2, i * 4 + 1, i * 4 + 3);
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aQ', new THREE.BufferAttribute(Q, 2)); g.setIndex(I);
    const mat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(40, 22, 40) }, uA: { value: 0 }, uK: { value: 1 }, uL: { value: 1 }, uScale: { value: 400 }, uG: { value: new THREE.Vector3() } },
      vertexShader: ['attribute vec2 aQ; uniform float uT; uniform vec3 uC; uniform vec3 uBox; uniform float uK; uniform vec3 uG; varying float vA; varying vec3 vQ;',
        'void main(){',
        '  float h = fract(position.x * 17.0 + position.z * 43.0), low = step(0.67, fract(position.y * 91.0 + position.x * 7.0));',   // (low: it jumps off the road)
        '  vec3 v = vec3(2.5, -21.0, 1.2) * (1.0 - low), o = uC - 0.5 * uBox, p = o + mod(position * uBox + v * uT - o, uBox);',
        '  vec3 d = abs(p - uC) / (0.5 * uBox); vA = (1.0 - smoothstep(0.55, 1.0, max(d.x, d.z))) * mix(1.0 - smoothstep(0.6, 1.0, d.y), 1.0, low) * step(h, uK);',
        '  float u = fract(uT * (1.4 + h) + h * 9.0);',
        '  if (low > 0.5) { p.y = uG.x + uG.y * (p.x - uC.x) + uG.z * (p.z - uC.z) + 0.08 + (1.0 + 1.6 * h) * u * (1.0 - u); p.xz += (vec2(fract(h * 31.0), fract(h * 57.0)) - 0.5) * 1.5 * u; vA *= 1.0 - u * u; }',
        '  vec4 a = viewMatrix * vec4(p, 1.0); vec2 s = (viewMatrix * vec4(p - v * 0.032, 1.0)).xy - a.xy; float r = 0.065 + 0.05 * fract(h * 13.0), l = length(s);',
        '  s = l > 0.001 ? s / l : vec2(0.0, 1.0); l /= r; vQ = vec3(aQ.x, aQ.y * (l + 2.0) - 1.0, l);',
        '  gl_Position = projectionMatrix * vec4(a.xy + r * (s * vQ.y + vec2(-s.y, s.x) * vQ.x), a.z, 1.0);',
        '}'].join('\n'),
      fragmentShader: ['uniform float uA; uniform float uL; varying float vA; varying vec3 vQ;',
        'void main(){ float a = 1.0 - smoothstep(0.7, 1.0, length(vQ.xy)), t = vQ.y > 0.0 ? 0.42 * (1.0 - smoothstep(0.25, 0.6, abs(vQ.x))) * max(0.0, 1.0 - vQ.y / (vQ.z + 1.0)) : 0.0;',
        '  a = max(a, t) * uA * vA; if (a < 0.02) discard;',
        '  gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * (0.55 + 0.45 * uL) * (1.0 - 0.22 * smoothstep(0.0, 0.9, -vQ.y)), a); }'].join('\n'),
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    const M = new THREE.Mesh(g, mat); M.name = 'vreme-hail'; M.frustumCulled = false; M.renderOrder = 8; M.visible = false;
    o.scene.add(M); return M;
  }
  function ground(o) {   // the road's plane under the view: its height at the view's centre, its slope along x and z (the jumping stones)
    const c = o.race && o.race.player, T = o.T, G = S.hail.material.uniforms.uG.value, i = c && c.q ? c.q.i : -1;
    if (!(i >= 0) || !T || !T.tx || !(c.roadY > -1e6)) { G.set(o.cy, 0, 0); return; }
    const g = c.gradeNow || 0, gx = g * T.tx[i], gz = g * T.tz[i]; G.set(c.roadY + gx * (o.cx - c.x) + gz * (o.cz - c.z), gx, gz);
  }

  // ---- the leaves and the schedule's own snowflakes (with the winter's, render.js Snow): points in a box round the camera --
  function pts(o, n, kind) {
    const flake = kind === 'flake';
    const THREE = o.THREE, P = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) P[i] = Math.random();
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const mat = new THREE.ShaderMaterial({
      uniforms: { uT: { value: 0 }, uC: { value: new THREE.Vector3() }, uBox: { value: new THREE.Vector3(40, 22, 40) }, uA: { value: 0 }, uK: { value: 1 }, uL: { value: 1 }, uScale: { value: 400 } },
      vertexShader: ['uniform float uT; uniform vec3 uC; uniform vec3 uBox; uniform float uScale; uniform float uK; varying float vA; varying float vH;',
        'void main(){',
        flake ? '  vec3 v = vec3(1.1 + 0.9 * sin(position.x * 40.0 + uT * 0.6), -2.2, 0.7 + 0.8 * cos(position.z * 37.0 + uT * 0.5));'
          : '  vec3 v = vec3(6.5 + 3.0 * position.y, -0.9 + 0.8 * sin(position.x * 31.0 + uT * 1.7), 2.2 + 2.4 * cos(position.z * 29.0 + uT * 1.1));',
        '  vec3 o = uC - 0.5 * uBox, p = o + mod(position * uBox + v * uT - o, uBox);',
        '  vec3 d = abs(p - uC) / (0.5 * uBox); vA = (1.0 - smoothstep(0.55, 1.0, max(d.x, d.z))) * (1.0 - smoothstep(0.6, 1.0, d.y));',
        '  vH = fract(position.x * 17.0 + position.z * 43.0); vA *= step(vH, uK);',
        '  vec4 mv = viewMatrix * vec4(p, 1.0); gl_Position = projectionMatrix * mv;',
        flake ? '  gl_PointSize = clamp(uScale * (0.07 + 0.07 * vH) / -mv.z, 1.5, 15.0);' : '  gl_PointSize = clamp(uScale * (0.1 + 0.1 * vH) / -mv.z, 1.5, 11.0);',
        '}'].join('\n'),
      fragmentShader: flake ? 'uniform float uA; uniform float uL; varying float vA; void main(){ float r = length(gl_PointCoord - 0.5); if (r > 0.5) discard; gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * (0.45 + 0.55 * uL), uA * vA * (1.0 - smoothstep(0.2, 0.5, r))); }'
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
    for (const k of ['hail', 'leaf', 'flake']) { const M = S[k]; if (M) { if (M.parent) M.parent.remove(M); M.geometry.dispose(); M.material.dispose(); S[k] = null; } }
  }
  const made = (o, k) => S[k] || (S[k] = k === 'hail' ? stones(o, 1300) : pts(o, k === 'flake' ? 4200 : 700, k));
  function prep(o) {   // what the schedule will show, made hidden: its shaders compiled with the others' at the start, not in the frame it begins
    const U = (o.race && o.race.vreme && o.race.vreme.U) || [], has = (re) => U.some(p => re.test(p.k));
    if (o.T !== S.T) { free(o); S.T = o.T; }
    if (has(/^toca/)) made(o, 'hail'); if (has(/^sneg/)) made(o, 'flake'); if (has(/^(?!sneg)/)) made(o, 'leaf');
  }
  function step(o) {
    const T = o.T, W = o.race ? o.W : null;
    if (T !== S.T) { free(o); S.T = T; }
    if (o.race !== S.race) { S.race = o.race; S.h = S.lf = 0; }
    const dt = Math.min(0.1, o.dt || 0);
    // the falling hail
    const hw = W ? clamp(W.hail || 0, 0, 1) : 0; S.h += (hw - S.h) * Math.min(1, dt * 2);
    if (S.h > 0.01) made(o, 'hail');
    if (S.hail) { ptsStep(S.hail, o, 0.95 * Math.min(1, S.h * 2), S.h, [36, 22, 36]); if (S.hail.visible) ground(o); }
    // the falling snow: as strong as the piece (render.js vSn shows the winter's flakes with it)
    const sn = W ? clamp(W.snow || 0, 0, 1) : 0;
    if (sn > 0) made(o, 'flake');
    if (S.flake) ptsStep(S.flake, o, 0.95 * Math.min(1, sn * 2), sn, [46, 20, 46]);
    // the wind's leaves and needles: a few before and in the rain, many in a thunderstorm (none in the snow)
    const lw = W && !(W.snow > 0) ? Math.max(W.k === 'nevihta' || W.k === 'dez3' ? W.s : W.k ? 0.3 * W.s : 0, 0.55 * (W.prep || 0)) : 0;
    S.lf += (lw - S.lf) * Math.min(1, dt * 0.7);
    if (S.lf > 0.01) made(o, 'leaf');
    if (S.leaf) ptsStep(S.leaf, o, Math.min(1, S.lf * 3), 0.12 + 0.88 * S.lf, [46, 14, 46]);
  }
  Render.ext.vreme = {
    prep, step,
    info: () => ({ hail: +S.h.toFixed(3), leaves: +S.lf.toFixed(3) }),
  };
})();
