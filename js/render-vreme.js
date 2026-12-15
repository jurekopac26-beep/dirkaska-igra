/* =========================================================================
   RENDER — the weather's effects on a road over 10 km (the user's choice of 15. 12. 2026 on the Odločitve page, »vreme-nad-10km«: A
   everywhere). The schedule itself: js/vreme-urnik.js; the piece under way comes from the game's vremeStep (Render.setVreme).
   - snow on the road: one ribbon over the road along the schedule's snow pieces, in three depths (1: the edges and a dusting between the
     wheel tracks; 2: the road covered, two dark wheel tracks; 3: nearly all white), whiter towards the top of the piece
   - hail: fast white stones round the camera; the first of them cracks the windscreen: a crack in the top left corner of the screen that
     stays until the end of the race and spoils the view a little
   - the wind carries leaves and needles: a few before and in the rain, many in a thunderstorm
   (the sky closing before a dry thunderstorm, its far lightning and the falling snow: js/render.js darkStep, strike, Snow)
   Three draw calls at most (the ribbon, the hail, the leaves), each only while it shows.
   Render.ext.vreme: { step(o) (every frame), info() (the tests) }
   ========================================================================= */
(function () {
  'use strict';
  if (typeof Render === 'undefined' || !Render.ext) return;
  const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
  const S = { T: null, race: null, road: null, hail: null, leaf: null, crack: null, crackT: -1, d: 0, h: 0, lf: 0 };

  // ---- snow on the road -------------------------------------------------
  // the ribbon: over the road's width along every snow piece of the schedule (a little before and after it: the snow comes and goes with
  // the piece's strength); aX: metres across, metres along, the share of the piece behind (0 its start .. 1 its end: whiter towards the top)
  function roadBuild(o) {
    const THREE = o.THREE, T = o.T, U = (typeof VremeUrnik !== 'undefined' ? VremeUrnik.urnik(T.def) : []).filter(p => VremeUrnik.KINDS[p.k].snow);
    if (!U.length) return null;
    const N = T.N, st = T.ds < 1.5 ? 2 : 1, hw = T.w, O = [-1, -0.5, 0, 0.5, 1], pos = [], ax = [], idx = [], bk = { dy: 0, sl: 0 };
    for (const p of U) {
      const i0 = T.open ? Math.max(0, Math.floor((p.od - 0.03) * N)) : 0, i1 = T.open ? Math.min(N - 1, Math.ceil((p.do + 0.03) * N)) : N;
      const b0 = pos.length / 3, n = Math.floor((i1 - i0) / st) + 1;
      for (let j = 0; j < n; j++) {
        const i = (i0 + j * st) % N, s = i * T.ds, a = clamp((i / N - p.od) / (p.do - p.od), 0, 1);
        for (let v = 0; v < 5; v++) {
          const x = O[v] * hw; let y = (T.hasElev && T.hy ? T.hy[i] : 0) + 0.035;
          if (T.bank) y += T.bankAt(s, x, bk).dy;
          pos.push(T.px[i] + T.nx[i] * x, y, T.pz[i] + T.nz[i] * x); ax.push(x, s, T.open ? a : 0.5);
        }
        if (j < n - 1) for (let v = 0; v < 4; v++) { const q = b0 + j * 5 + v, c = q + 5; idx.push(q, q + 1, c, q + 1, c + 1, c); }   // (facing up)
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pos), 3)); g.setAttribute('aX', new THREE.BufferAttribute(new Float32Array(ax), 3)); g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ color: 0xeef2f8, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const uD = { value: 0 }, uW = { value: hw };
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uD = uD; sh.uniforms.uW = uW;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aX; varying vec3 vX;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvX = aX;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', ['#include <common>', 'uniform float uD; uniform float uW; varying vec3 vX;',
        'float vh(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }',
        'float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(vh(i), vh(i + vec2(1.0, 0.0)), f.x), mix(vh(i + vec2(0.0, 1.0)), vh(i + vec2(1.0, 1.0)), f.x), f.y); }'].join('\n'))
        .replace('#include <map_fragment>', ['#include <map_fragment>',
          '{ float d = uD * (0.72 + 0.5 * vX.z), n = vn(vX.xy * vec2(1.4, 0.35)), n2 = vn(vX.xy * vec2(5.0, 1.1));',
          '  float e = abs(vX.x) / uW + (n - 0.5) * 0.22, d1 = min(d, 1.0);',
          '  float edge = smoothstep(0.98 - 0.5 * d1, 1.12 - 0.5 * d1, e) * d1;',                                    // (1: from the edges inwards)
          '  float rut = exp(-pow((abs(vX.x + (n - 0.5) * 0.5) - 0.82) / 0.3, 2.0));',                              // (the two wheel tracks)
          '  float dust = 0.5 * d1 * smoothstep(0.25, 0.8, n2 + 0.25 * d1) * (1.0 - rut);',                         // (a dusting between them)
          '  float full = smoothstep(1.0, 2.0, d) * (1.0 - rut * (1.0 - 0.8 * smoothstep(2.0, 3.0, d)));',         // (2: covered, the tracks dark; 3: white)
          '  float c = max(max(edge, dust), full);',
          '  diffuseColor.rgb *= 0.9 + 0.1 * n2 - 0.1 * rut * smoothstep(1.0, 3.0, d);',
          '  diffuseColor.a *= clamp(c * (0.62 + 0.36 * min(1.0, d * 0.6)), 0.0, 0.97); }'].join('\n'));
    };
    const M = new THREE.Mesh(g, m); M.name = 'vreme-sneg'; M.receiveShadow = true; M.renderOrder = 0.3; M.matrixAutoUpdate = false; M.visible = false; M.userData.uD = uD;
    o.scene.add(M); return M;
  }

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

  // ---- the cracked windscreen -------------------------------------------
  // (a hailstone's crack in the top left corner of the screen: drawn once, stays until the end of the race; a faint haze round it)
  function crackEl() {
    const host = document.getElementById('vignette'); if (!host || !host.parentNode) return null;
    const el = document.createElement('div'); el.id = 'vreme-razpoka';
    el.style.cssText = 'position:absolute;left:0;top:0;width:44vmin;height:38vmin;pointer-events:none;opacity:0;transition:opacity .12s';
    let r = 4711; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
    const cx = 27, cy = 24; let d = '', d2 = '';
    for (let i = 0; i < 11; i++) {   // (rays from the hit, each a little crooked, some forked)
      const a = i / 11 * 6.283 + rnd() * 0.4, L = 12 + rnd() * 26; let x = cx, y = cy, b = a; d += 'M' + cx + ' ' + cy;
      for (let k = 0; k < 4; k++) { b += (rnd() - 0.5) * 0.5; x += Math.cos(b) * L / 4; y += Math.sin(b) * L / 4; d += 'L' + x.toFixed(1) + ' ' + y.toFixed(1); if (k === 1 && rnd() < 0.5) { const c = b + (rnd() < 0.5 ? 0.7 : -0.7); d2 += 'M' + x.toFixed(1) + ' ' + y.toFixed(1) + 'l' + (Math.cos(c) * L * 0.3).toFixed(1) + ' ' + (Math.sin(c) * L * 0.3).toFixed(1); } }
    }
    for (const R of [5, 9.5]) { let p = ''; for (let i = 0; i <= 11; i++) { const a = i / 11 * 6.283, q = R * (0.8 + rnd() * 0.4); if (rnd() < 0.3) { p += 'M'; } else p += (p && p.slice(-1) !== 'M' ? 'L' : p ? '' : 'M'); p += (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); } d2 += p.replace(/M$/, ''); }   // (two broken rings)
    el.innerHTML = '<svg viewBox="0 0 88 76" width="100%" height="100%" preserveAspectRatio="xMinYMin meet" aria-hidden="true">'
      + '<defs><radialGradient id="vrz-g" cx="' + cx + '" cy="' + cy + '" r="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset=".3" stop-color="#dfe8f0" stop-opacity=".09"/><stop offset="1" stop-color="#dfe8f0" stop-opacity="0"/></radialGradient></defs>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="34" fill="url(#vrz-g)"/>'
      + '<path d="' + d + '" fill="none" stroke="#10161c" stroke-opacity=".3" stroke-width=".9" transform="translate(.35 .35)"/>'
      + '<path d="' + d + '" fill="none" stroke="#f4f8fb" stroke-opacity=".75" stroke-width=".42" stroke-linejoin="round"/>'
      + '<path d="' + d2 + '" fill="none" stroke="#f4f8fb" stroke-opacity=".55" stroke-width=".3"/>'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="1.5" fill="#fff" fill-opacity=".7"/></svg>';
    host.parentNode.insertBefore(el, host.nextSibling); return el;
  }
  function crackSet(on) { if (!on && !S.crack) return; if (!S.crack) S.crack = crackEl(); if (S.crack) S.crack.style.opacity = on ? '1' : '0'; }

  // ---- every frame ------------------------------------------------------
  function free(o) {
    for (const k of ['road', 'hail', 'leaf']) { const M = S[k]; if (M) { if (M.parent) M.parent.remove(M); M.geometry.dispose(); M.material.dispose(); S[k] = null; } }
  }
  function step(o) {
    const T = o.T, W = o.race ? o.W : null;
    if (T !== S.T) { free(o); S.T = T; S.roadNo = false; }
    if (o.race !== S.race) { S.race = o.race; S.crackT = -1; S.d = S.h = S.lf = 0; crackSet(false); }   // (a new race: a whole windscreen)
    const dt = Math.min(0.1, o.dt || 0);
    // the snow on the road: its depth follows the piece (it lies down in a few seconds and melts as slowly)
    const dw = W ? clamp(W.snow, 0, 3) : 0; S.d += (dw - S.d) * Math.min(1, dt * 0.5); if (!dw && S.d < 0.01) S.d = 0;
    if (S.d > 0 && !S.road && !S.roadNo && T) { S.road = roadBuild(o); S.roadNo = !S.road; }
    if (S.road) { S.road.visible = S.d > 0.01; S.road.userData.uD.value = S.d; }
    // the hail, and its crack
    const hw = W ? clamp(W.hail, 0, 1) : 0; S.h += (hw - S.h) * Math.min(1, dt * 2);
    if (S.h > 0.01 && !S.hail) S.hail = pts(o, 2600, 'hail');
    if (S.hail) ptsStep(S.hail, o, 0.85 * S.h, S.h, [34, 22, 34]);
    if (hw > 0.6 && S.crackT < 0 && o.race) { S.crackT = o.time; crackSet(true); if (o.onCrack) o.onCrack(); }
    // the wind's leaves and needles: a few before and in the rain, many in a thunderstorm (none in the snow)
    const lw = W && !(W.snow > 0) ? Math.max(W.k === 'nevihta' || W.k === 'dez3' ? W.s : W.k ? 0.3 * W.s : 0, 0.55 * (W.prep || 0)) : 0;
    S.lf += (lw - S.lf) * Math.min(1, dt * 0.7);
    if (S.lf > 0.01 && !S.leaf) S.leaf = pts(o, 700, 'leaf');
    if (S.leaf) ptsStep(S.leaf, o, Math.min(1, S.lf * 3), 0.12 + 0.88 * S.lf, [46, 14, 46]);
  }
  Render.ext.vreme = {
    step,
    info: () => ({ snowD: +S.d.toFixed(3), road: !!(S.road && S.road.visible), hail: +S.h.toFixed(3), leaves: +S.lf.toFixed(3), crack: S.crackT >= 0 }),
  };
})();
