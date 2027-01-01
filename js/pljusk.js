// The splash of a wheel in a puddle (the user's decision of 31. 12.: a puddle on the road does not hold the car back, it only shows that the car
// drove through water): a sheet of water thrown out to the wheel's sides, drops and a little mist, at the player's wheels and at the near rivals'.
// Drawing only: the race reads nothing here, and nothing draws from Math.random (a seeded race counts the renderer's calls). One mesh, one draw call
// and only while a drop flies: each drop is a quad whose whole flight the vertex shader works out from its start, so a frame without a splash costs
// nothing. The hook is js/render.js's (updateCars), through js/sledi-tal.js; in a replay, which has no such call, round Render.frame (replay below).
// Where a puddle is: the stage's own (a surface of the race, 6); the circuits' (the mesh 'rainpuddles', js/render.js); those the road's shader
// draws (js/render-cesta.js LUZE and WET, with the water's places of js/world-cesta.js): the same sums done here from the same pictures; and those
// of the wet look of js/world-dez.js (World.dez.lisa). The open road's traffic throws the water up as well (traffic below).
const Pljusk = (function () {
  'use strict';
  const MAX = 2400, FAR = 70, VMIN = 2.5, CELL = 8;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sst = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, fr = (v) => v - Math.floor(v), mix = (a, b, t) => a + (b - a) * t;
  function gen(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const R = gen(3112);
  function own(fn) { const r = Math.random; Math.random = gen(78); try { return fn(); } finally { Math.random = r; } }   // (three.js names its objects with it)

  // ---- the drops. aP: the start and when; aV: the speed and how long; aK: the drop's size at the start and at its end, how much of it is drawn out along its flight, how muddy
  const VS = `attribute vec4 aP; attribute vec4 aV; attribute vec4 aK; uniform float uT; varying vec2 vQ; varying vec4 vA;
void main() {
  float a = uT - aP.w, t = a / aV.w; vQ = position.xy; vA = vec4( 0.0 );
  if ( a < 0.0 || t >= 1.0 ) { gl_Position = vec4( 2.0, 2.0, 2.0, 1.0 ); return; }
  float k = mix( 0.5, 2.6, step( 1.0, aK.y ) ), g = mix( 9.8, 3.0, step( 1.0, aK.y ) ), e = exp( - k * a );
  vec3 v = aV.xyz * e - vec3( 0.0, g * a, 0.0 ), p = aP.xyz + aV.xyz * ( 1.0 - e ) / k - vec3( 0.0, 0.5 * g * a * a, 0.0 );
  p.y = max( p.y, aP.y - 0.12 );
  vec4 m = modelViewMatrix * vec4( p, 1.0 ); vec2 d = ( modelViewMatrix * vec4( v, 0.0 ) ).xy; float l = length( d ); d = l > 0.01 ? d / l : vec2( 0.0, 1.0 );
  float s = mix( aK.x, aK.y, sqrt( t ) ), h = 1.0 + aK.z * min( 1.0, l * 0.12 );
  m.xy += ( d * position.y * h + vec2( - d.y, d.x ) * position.x ) * s * 0.5;
  vA = vec4( aP.x * 7.1 + aP.w * 13.0, step( 1.0, aK.y ), aK.w, ( 1.0 - t * t ) * min( 1.0, a * 30.0 ) * smoothstep( 1.4, 3.6, - m.z ) * mix( 0.95, 0.3, step( 1.0, aK.y ) ) );
  gl_Position = projectionMatrix * m;
}`;
  const FS = `uniform vec3 uC; uniform vec3 uM; varying vec2 vQ; varying vec4 vA;
void main() {
  float r = dot( vQ, vQ ); if ( r > 1.0 || vA.w < 0.004 ) discard;
  float n = 0.5 + 0.25 * sin( vQ.x * 7.0 + vA.x ) * sin( vQ.y * 5.0 + vA.x * 1.7 ) + 0.25 * sin( vQ.x * 13.0 - vQ.y * 11.0 + vA.x * 2.3 );   // (a puff of torn water, not a disc)
  float a = vA.w * mix( min( 1.0, 2.2 * ( 1.0 - r ) ), ( 1.0 - r ) * ( 0.35 + 1.1 * n ), vA.y );
  gl_FragColor = vec4( mix( uC, uM, vA.z ) * ( 0.92 + 0.16 * vQ.y * ( 1.0 - vA.y ) ), a );
}`;
  let mesh = null, P = null, V = null, K = null, cur = 0, clock = 0, frame = 1, end = -1, lo = 1e9, hi = -1, born = 0, race0 = null, seen = -9, drawn = false;
  function make() {
    const g = new THREE.InstancedBufferGeometry(), D = (n) => new THREE.InstancedBufferAttribute(new Float32Array(MAX * n), n).setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    P = D(4); V = D(4); K = D(4); g.setAttribute('aP', P); g.setAttribute('aV', V); g.setAttribute('aK', K); P.array.fill(-1e6); V.array.fill(1); g.instanceCount = MAX;
    const m = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color() }, uM: { value: new THREE.Color() } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    mesh = new THREE.Mesh(g, m); mesh.name = 'pljusk'; mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.matrixAutoUpdate = false; mesh.onAfterRender = () => { drawn = true; };
  }
  function clear() { end = -1; cur = 0; lo = 1e9; hi = -1; if (mesh) { P.array.fill(-1e6); V.array.fill(1); up(0, MAX - 1); mesh.layers.mask = drawn ? 0 : 1; } }
  function up(a, b) { for (const q of [P, V, K]) { q.updateRange.offset = a * 4; q.updateRange.count = (b - a + 1) * 4; q.needsUpdate = true; } }
  function drop(x, y, z, vx, vy, vz, life, s0, s1, st, mud) {
    const i = cur * 4, p = P.array, v = V.array, k = K.array; cur = (cur + 1) % MAX; born++;
    p[i] = x; p[i + 1] = y; p[i + 2] = z; p[i + 3] = clock; v[i] = vx; v[i + 1] = vy; v[i + 2] = vz; v[i + 3] = life; k[i] = s0; k[i + 1] = s1; k[i + 2] = st; k[i + 3] = mud;
    if (i / 4 < lo) lo = i / 4; if (i / 4 > hi) hi = i / 4; if (clock + life > end) end = clock + life;
  }

  // ---- the pictures the road's shader reads, read here: one place of a tile (bilinear where the picture's own filter is)
  const ok = (t) => !!(t && t.image && t.image.data && t.image.data.length >= t.image.width * t.image.height * 4);
  function tex(t, u, v, out) {
    const I = t.image, W = I.width, H = I.height, D = I.data, wrap = (i, n, w) => w === THREE.RepeatWrapping ? ((i % n) + n) % n : clamp(i, 0, n - 1);
    if (t.magFilter === THREE.NearestFilter) { const o = (wrap(Math.floor(v * H), H, t.wrapT) * W + wrap(Math.floor(u * W), W, t.wrapS)) * 4; for (let c = 0; c < 4; c++) out[c] = D[o + c] / 255; return out; }
    const x = u * W - 0.5, y = v * H - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, i0 = wrap(i, W, t.wrapS), i1 = wrap(i + 1, W, t.wrapS), j0 = wrap(j, H, t.wrapT) * W, j1 = wrap(j + 1, H, t.wrapT) * W;
    for (let c = 0; c < 4; c++) out[c] = ((D[(j0 + i0) * 4 + c] * (1 - a) + D[(j0 + i1) * 4 + c] * a) * (1 - b) + (D[(j1 + i0) * 4 + c] * (1 - a) + D[(j1 + i1) * 4 + c] * a) * b) / 255;
    return out;
  }
  const A = [0, 0, 0, 0], B = [0, 0, 0, 0], N1 = [0, 0, 0, 0], N2 = [0, 0, 0, 0], PR = [0, 0, 0, 0], VD = [0, 0, 0, 0], C = [0, 0, 0, 0];
  const HT = [[0.021168, 0.063662, 0.25], [-0.014483, 0.049338, 0.56831], [0.018621, 0.087535, 0.88662], [0.0113, 0.036606, 0.409155]], SW = [3, 0, 1, 2];   // (js/world-cesta.js HEAD: ceHt, HITRO's arbg)

  // what is on this track: found again every few seconds (the circuits' puddles are built the first time the road is wet enough)
  let Z = { road: null, plain: false, prod: null, mesh: null, grid: null };
  function look(T) {
    const S = Render.scene; let road = null, plain = null, prod = null, pud = null;
    S.traverse((m) => {
      if (m.name === 'rainpuddles') pud = m;
      const a = m.isMesh && m.material && m.material.userData; if (!a) return;
      if (a.cesta === 'asfalt' && a.ceU) { if (a.ceU.uCeR) road = road || m.material; else if (!a.dez) plain = plain || m.material; } if (a.ceProd) prod = a.ceProd;
    });
    Z.plain = !road && !!plain; Z.prod = prod && ok(prod.uCeN.value) && ok(prod.uCgM.value) ? prod : null; Z.road = null;
    if (road) { const U = road.userData.ceU, k = road.customProgramCacheKey().split('|')[0]; if (ok(U.uCeN.value) && ok(U.uCeP.value) && ok(U.uCeR.value)) Z.road = { U, fast: k.indexOf('H') > 0, rob: !!U.uCeE, rows: U.uCeP.value.image.height }; }
    if (pud !== Z.mesh) { Z.mesh = pud; Z.grid = pud ? puddles(pud) : null; }
  }
  // (js/render.js buildPuddles: four corners a puddle, along the lap from the first to the last, across to the second; puddleTex: its ragged edge)
  function puddles(m) {
    const p = m.geometry.attributes.position, w = m.geometry.attributes.pW, u = m.geometry.attributes.uv, G = new Map();
    for (let b = 0; b + 3 < p.count; b += 4) {
      const film = w && w.count > b && w.getY(b) > 0.5; if (film) continue;
      const q = { x: (p.getX(b) + p.getX(b + 2)) / 2, y: (p.getY(b) + p.getY(b + 2)) / 2, z: (p.getZ(b) + p.getZ(b + 2)) / 2, ax: (p.getX(b + 1) - p.getX(b)) / 2, az: (p.getZ(b + 1) - p.getZ(b)) / 2, bx: (p.getX(b + 3) - p.getX(b)) / 2, bz: (p.getZ(b + 3) - p.getZ(b)) / 2, k: (u.getX(b) > 0.25 ? 1 : 0) + (u.getY(b) > 0.25 ? 2 : 0) };
      const r = Math.hypot(q.ax, q.az) + Math.hypot(q.bx, q.bz);
      for (let i = Math.floor((q.x - r) / CELL); i <= Math.floor((q.x + r) / CELL); i++) for (let j = Math.floor((q.z - r) / CELL); j <= Math.floor((q.z + r) / CELL); j++) { const c = i + ',' + j, L = G.get(c); if (L) L.push(q); else G.set(c, [q]); }
    }
    return G;
  }
  function inMesh(x, y, z) {
    if (!Z.mesh || !Z.mesh.visible || !Z.grid) return false; const L = Z.grid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)); if (!L) return false;
    for (const q of L) {
      const dx = x - q.x, dz = z - q.z, D = q.ax * q.bz - q.az * q.bx; if (Math.abs(y - q.y) > 1.5 || Math.abs(D) < 1e-6) continue;
      const u = (dx * q.bz - dz * q.bx) / D, v = (q.ax * dz - q.az * dx) / D, a = Math.atan2(v, u);
      if (Math.hypot(u, v) < 0.7 + 0.1 * Math.sin(a * 2 + q.k * 1.7) + 0.07 * Math.sin(a * 5 + q.k * 2.9) + 0.035 * Math.sin(a * 11 + q.k * 0.7)) return true;
    }
    return false;
  }
  // how much of the rain stays at this place of the road (js/world-cesta.js OBRABA: ceVoda); N1 is left with its broad noise
  function waterRoad(s, d) {
    const U = Z.road.U, a = U.uCeA.value, X = U.uCeX.value, Y = U.uCeY.value, rows = Z.road.rows, nz = U.uCeN.value;
    tex(U.uCeP.value, s * a.x, 0.5 / rows, PR); tex(U.uCeP.value, s * a.x, ((Z.road.rob ? 2 : 1) + 0.5) / rows, VD);
    const W = PR[3] * 12, o = d, ao = Math.abs(o); tex(nz, o / 9.7, s / 9.7, N1);
    if (Z.road.fast) for (let c = 0; c < 4; c++) { const h = 1 - Math.abs(fr(HT[c][0] * s + HT[c][1] * o + HT[c][2]) * 2 - 1); N2[c] = mix(N1[SW[c]], h * h * (3 - 2 * h), 0.45); }
    else tex(nz, o / 7.3 + 0.31, s / 47, N2);
    let u = s * Y.x, v = o * Y.y + Y.z; const iu = Math.floor(u), iv = Math.floor(v), H = fr(iu * 0.754878 + iv * 0.56984 + 0.31); u -= iu; v -= iv;
    if (fr(H * 7.13) >= 0.5) u = 1 - u; if (fr(H * 31.7) >= 0.5) v = 1 - v;
    tex(U.uCeR.value, u + (N1[0] - 0.5) * 0.006, (v + (fr(H * 113.3) >= 0.5 ? 1 : 0)) * 0.5 + (N1[1] - 0.5) * 0.01, C);
    const lane = mix(ao - W * 0.5, ao, X.y), wt = Math.abs(lane) - 0.8, ex = Math.max(1 - 4 * wt * wt, 0), kol = (1 - a.y) * ex * ex, vr = W - 0.25 - ao;
    return Math.max((o < 0 ? VD[0] : VD[1]) * Math.exp(-vr * vr / 0.4) * (0.45 + 0.9 * N2[3]), VD[2] * Math.max(C[3] * (0.72 + 0.4 * X.x), 0.75 * kol * sst(0.3, 0.7, N2[0]))) - 2 * VD[3];
  }
  // the same on gravel (PROD_FRAG): the holes and the wheels' tracks; the place's numbers as prod() gives them to the vertices
  const _b = { dy: 0, sl: 0 };
  function waterGravel(T, q) {
    const U = Z.prod, Kc = U.uCgK.value, on = clamp(U.uCgT.value.w, 0, 1), i = q.a, r = clamp((T.gl || T.rl || [])[i] || 0, -16, 16), W = T.wAt(i), o = q.d - r, s = q.s, b = W - Math.abs(q.d);
    tex(U.uCeN.value, o / 9.7, s / 9.7, N1); tex(U.uCeN.value, o / 7.3 + 0.31, s / 47, N2);
    const l = o + 0.55 * (N2[0] - 0.5) + 0.18 * (N1[1] - 0.5), a = Math.abs(l) - 0.78, c = Math.abs(l + 1.9 * r) - 0.78, f = 0.3 * (N1[3] - 0.5), eb = sst(0, 0.5, b);
    const kz = Kc.z * (0.45 + 1.1 * N2[3]) * eb, ky = 0.7 * Kc.z * sst(0.4, 2, Math.abs(r)) * (0.4 + 1.2 * N2[1]) * eb;
    const kol = on * Math.min(1, Math.max(kz * (1 - sst(0.12, 0.5, Math.abs(a) + f)), ky * (1 - sst(0.1, 0.5, Math.abs(c) + f))));
    tex(U.uCgM.value, s / 12.8, (o + 0.185 * s) / 6.4, C);
    const J = on * sst(-0.05, 0.05, Kc.x * clamp(2.2 * N2[0] - 0.4, 0, 1) * (0.22 + 0.78 * kol) - C[2]), hole = C[1] * J, at = (k) => T.open ? clamp(k, 0, T.N - 1) : (k + T.N) % T.N;
    let low = 0; if (T.bankAt && T.bankAt.draw) { const h = (e) => { _b.dy = 0; T.bankAt(s, clamp(q.d + e, -W, W), _b); return _b.dy; }; low = clamp(((h(-1) + h(1)) / 2 - h(0)) / 0.04, 0, 1); }
    const e = (1 - 0.58 * sst(0.025, 0.08, Math.abs(T.hy[at(i + 2)] - T.hy[at(i - 2)]) / (4 * T.ds))) * (0.5 + 0.5 * low);
    return on * Math.max(1.3 * hole * Math.min(1, 0.5 + e), 0.95 * kol * sst(0.3, 0.72, N2[0]) * Math.min(1, 2 * e), 1.1 * sst(0.55, 0.95, e));
  }
  // does the road's shader draw a puddle at this place (js/render-cesta.js LUZE, WET); gravel: the road's surface there
  function drawnAt(T, q, x, z, gravel) {
    const E = Render.ext.cesta, w = E && E.U.P.value.x; if (!(w > 0.1) || (World.api && World.api.LOD && World.api.LOD.tier === 0)) return false;
    const dt = E.detail(); if (!ok(dt)) return false;
    if (gravel ? !Z.prod : !Z.road && !Z.plain) return false;
    tex(dt, x / 5.2, z / 5.2, A);
    if (!gravel && !Z.road) { tex(dt, (0.829 * x + 0.559 * z) / 22.9, (-0.559 * x + 0.829 * z) / 22.9, B); return 0.42 * A[3] + 0.58 * B[3] + 0.12 * w > E.U.W.value.w + 0.05; }
    const v = gravel ? waterGravel(T, q) : waterRoad(q.s, q.d);
    return v * (0.75 + (gravel ? 0.3 : 0.6) * (A[3] - 0.5)) + 0.34 * (N1[0] - 0.5) + (gravel ? 0.1 : 0.18) * (A[3] - 0.5) + 0.05 * (A[0] - 0.5) > (gravel ? 0.375 : 0.345) - 0.14 * w + 0.015;
  }
  const Q = { i: -1 }, lisa = (x, z) => { const D = typeof World !== 'undefined' && World.dez; return !!D && D.lisa(x, z, wetN); }; let wetN = 0;   // (wetN: the water on the road, this car's frame)
  // (x, z) a place on the road, y about its height, w the race's surface there: 0 no puddle, 1 one on hard road, 2 a muddy one
  function at(T, x, y, z, w, i) {
    if (w === 6) return 2; if (w !== 0 && w !== 1 && w !== 4 && w !== 5) return 0; if (inMesh(x, y, z)) return 1;
    if (T.def && T.def.galleries && Render.ext.streha && Render.ext.streha.pod(T, T.query(x, z, i, Q).s)) return 0;   // (a gallery's road: no puddle under the roof, js/render.js)
    if (lisa(x, z)) return w === 5 ? 2 : 1;
    if (!Z.road && !Z.plain && !Z.prod) return 0; T.query(x, z, i, Q); return drawnAt(T, Q, x, z, w === 5) ? (w === 5 ? 2 : 1) : 0;
  }

  // ---- a wheel in the water: (ux, uz) the way it goes, side which side of the car it is on, n how many drops
  function splash(x, y, z, c, ux, uz, side, v, n, mud, first) {
    const nx = -uz, nz = ux, f = clamp(v / 22, 0.25, 1.35), big = first ? 1.2 : 1;
    for (let k = 0; k < n; k++) {
      const u = R(), o = (R() < 0.72 ? side : -side) * (2 + 4.6 * R()) * f * big, fw = v * (0.2 + 0.4 * R()), jx = (R() - 0.5) * 0.5, px = x + nx * side * 0.1 + ux * jx, pz = z + nz * side * 0.1 + uz * jx, md = mud * (0.6 + 0.4 * R());
      if (u < 0.2) drop(px, y + 0.15, pz, ux * fw + nx * o * 1.15, (1.4 + 2 * R()) * f * big, uz * fw + nz * o * 1.15, 0.35 + 0.3 * R(), 0.3, 1.02 + 0.8 * f * R(), 1.1, md);   // (the sheet of water, torn into mist)
      else drop(px, y + 0.1, pz, ux * fw + nx * o, (1.6 + 3.4 * R()) * f * big, uz * fw + nz * o, 0.35 + 0.4 * R(), 0.07 + 0.12 * R() * R(), 0.05, 4.2, md);
    }
  }
  function light() {   // (water has the colour of the sky it mirrors: the fog's, by day and at night)
    const U = mesh.material.uniforms, f = Render.scene.fog, c = U.uC.value; if (f) c.copy(f.color); else c.setRGB(0.7, 0.74, 0.78);
    const g = (c.r + c.g + c.b) / 3; c.setRGB(mix(c.r, g, 0.4) * 1.12 + 0.05, mix(c.g, g, 0.4) * 1.12 + 0.055, mix(c.b, g, 0.4) * 1.12 + 0.06); U.uM.value.setRGB(c.r * 0.74, c.g * 0.66, c.b * 0.54);
  }
  // ---- a car, every frame, where it is drawn (as js/sledi-tal.js car)
  function car(v, c, race, x, z, h, dt, wet, ws) {   // (ws: the wheels' surfaces, else the race's own)
    const T = race && race.track; if (!T || !(dt > 0) || !Render.scene) return;
    if (v.pjF === frame) {   // (a car again: a new frame)
      frame++; clock += dt; if (mesh) { mesh.material.uniforms.uT.value = clock; mesh.layers.mask = clock < end || !drawn ? 1 : 0; if (hi >= 0) { up(lo, hi); lo = 1e9; hi = -1; } } }
    v.pjF = frame;
    if (race !== race0) { race0 = race; seen = -9; Z = { road: null, plain: false, prod: null, mesh: null, grid: null }; if (mesh) clear(); }   // (Z: a dry race never looks, so the last track's pictures would stay through it)
    if (!(wet > 0.1) || T.snowK) return; wetN = wet;
    if (!mesh) own(make); if (mesh.parent !== Render.scene) { Render.scene.add(mesh); seen = -9; }
    if (clock - seen > 4) { seen = clock; look(T); }
    const M = c.m, spd = Math.hypot(c.vx, c.vz), cam = Render.camera; if (c.air || c.rl || spd < VMIN) { v.pjW = 0; return; }
    const D = cam ? Math.hypot(cam.position.x - x, cam.position.z - z) : 0; if (D > FAR) { v.pjW = 0; return; }
    const ch = Math.cos(h), sh = Math.sin(h), tw = M.wid * 0.43, ux = c.vx / spd, uz = c.vz / spd, near = 1 - 0.75 * D / FAR, acc = v.pjA || (v.pjA = [0, 0, 0, 0]); let on = 0;
    for (let k = 0; k < 4; k++) {
      if (v.wheelOff && v.wheelOff[k]) continue;
      const lx = k < 2 ? M.a : -M.b, sd = k & 1 ? 1 : -1, lz = sd * tw, px = x + lx * ch - lz * sh, pz = z + lx * sh + lz * ch, w = at(T, px, c.y || 0, pz, ws ? ws(T, c, px, pz) : c.ws[k], c.q ? c.q.i : -1);
      if (!w) { acc[k] = 0; continue; }
      on |= 1 << k; const first = !((v.pjW || 0) >> k & 1), f = clamp(spd / 20, 0.2, 1.4) * near * Math.min(1, wet * 1.6);
      acc[k] += (first ? 34 * f : 0) + 260 * f * dt; const n = Math.min(40, Math.floor(acc[k])); acc[k] -= n; if (n <= 0) continue;
      T.query(px, pz, c.q ? c.q.i : -1, Q); const y = Math.abs((c.y || 0) - (T.hy ? T.yAt(Q) : 0)) < 1.2 && T.hy ? T.yAt(Q) : c.y || 0;
      if (cam && born % 7 === 0) light(); splash(px, y, pz, c, ux, uz, sd * (Math.cos(h) * ux + Math.sin(h) * uz < 0 ? -1 : 1), spd, n, w === 2 ? 1 : 0, first);
    }
    v.pjW = on;
  }
  // ---- the replay: js/game.js draws it without the race's effects (noFx) and without the wheels' surfaces, so the cars are walked here, where the
  // recording has them, on the recording's own time (standing: the drops hang; moved along its timeline, or left: none of them)
  let raceR = null, tR = null; const VR = new WeakMap(), QS = { i: -1 };
  function under(T, c, x, z) { T.query(x, z, c.q ? c.q.i : -1, QS); const s = T.surface(QS, c.phys === 'nova'); return s === 5 && T.surf2 ? T.surf2(x, z, c.y) : s; }   // (as Core's Car.step has it)
  function replay(opt) {
    const W = opt && opt.rp, r = raceR; if (!W || !r) { if (tR !== null && !(opt && opt.noFx)) { tR = null; clear(); } return; }
    const dt = opt.rdt || 0; if (tR === null || Math.abs(W.t - tR - dt) > 1e-3) clear(); tR = W.t; if (!(dt > 0)) return;
    const wet = r.water != null ? r.water : r.rain || 0;
    for (const c of r.cars) { if (c.fall) continue; let v = VR.get(c); if (!v) VR.set(c, v = {}); car(v, c, r, c.x, c.z, c.h, dt, wet, under); }
  }
  // ---- the open road's traffic (race.tf, drawn where it is: js/render.js updateRoad), the vehicles near the camera and on their wheels; in a
  // replay on the recording's own time (dt: its step) and only a vehicle the replay drives along: one it leaves standing where the race had it keeps its speed (and one it moved along its timeline jumps)
  function traffic(dt, opt) {
    const r = raceR, L = r && r.tf && r.tf.veh, cam = Render.camera, rp = !!(opt && opt.rp); if (rp) dt = opt.rdt || 0; if (!L || !cam || !(dt > 0) || opt && opt.noFx && !rp) return;
    const wet = r.water != null ? r.water : r.rain || 0; if (!(wet > 0.1)) return;
    for (const o of L) {
      if (o.off || o.hid || o.tram || o.st !== 0 || !(o.v > VMIN) || Math.hypot(o.x - cam.position.x, o.z - cam.position.z) > FAR) continue;
      let v = VR.get(o); if (!v) VR.set(o, v = { c: { m: { a: o.len * 0.3, b: o.len * 0.3, wid: o.wid }, q: { i: 0 } } });
      const c = v.c, went = Math.hypot(o.x - c.x, o.z - c.z); c.x = o.x; c.y = o.y; c.z = o.z; if (rp && !(went > 0.3 * o.v * dt && went < 3 * o.v * dt)) { v.pjW = 0; continue; }
      c.vx = Math.cos(o.h) * o.v; c.vz = Math.sin(o.h) * o.v; c.q.i = o.i; car(v, c, r, o.x, o.z, o.h, dt, wet, under);
    }
  }
  function warm(T) { if (!T || T.snowK) return null; if (!mesh) own(make); return mesh.parent ? null : mesh; }   // (js/render.js precompile: the shader made behind the loading screen, not in the first puddle of the race)
  const api = { car, traffic, warm, replay, at, look, clear, MAX, get mesh() { return mesh; }, get born() { return born; }, get found() { return Z; } };
  if (typeof Render !== 'undefined' && Render.ext) {
    const S = Render.ext.sledi, was = S && S.car; Render.ext.pljusk = api;
    if (was) S.car = (v, c, race, x, z, h, dt, wet) => { was(v, c, race, x, z, h, dt, wet); car(v, c, race, x, z, h, dt, wet); };
    const fr0 = Render.frame, at0 = Render.attachRace;
    if (fr0 && at0) { Render.attachRace = function (r) { raceR = r; return at0.apply(this, arguments); }; Render.frame = function (dt, alpha, target, mode, opt) { replay(opt); traffic(dt, opt); return fr0.apply(this, arguments); }; }
  }
  return api;
})();
