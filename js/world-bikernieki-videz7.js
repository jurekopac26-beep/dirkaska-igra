/* =====================================================================================================================================
   WORLD — Biķernieki, Latvija: the look from behind the car, seventh round (docs/proge/bikernieki.md, »Sedmi krog«). Nothing is moved and
   no tree is added: what the shared builder and this track's own files lay out is drawn less smooth.
     - the woods' crowns, the berry mats and the low shrubs get leaves and needles from one small tiling picture, by the place on the plant
       in metres; at a crown's outline the gaps are left out (not on NIZKA), so it ends ragged. Not one vertex more;
     - the bare patches on the lawns and on the forest floor thin out to a ragged edge instead of ending in a seven-sided outline;
     - the paths' and gravel ways' edges are overgrown by the ground beside them, unevenly;
     - the traps' gravel without the wavy stripes; the unmown grassland (OSM natural=grassland, ways 554499898, 554499899, 930687803
       and 1094957610) taller and drier than the mown strips (landuse=grass) beside it.
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-12-29; metres, origin = the start line, x east, z south.
   Its own random streams (the builder's is not drawn from). Loaded after the track's other files.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.bikernieki, inner = World.ext && World.ext.bikernieki;
  if (!LK || !inner || typeof LK.extra !== 'function') return;
  const { rng, sstep, clamp, lerp, inPoly, nrGround, nrGCol, nrNear, nrLC } = A;

  const GRASSLAND = [
    [-172,-112,-177,-109,-181,-103,-182,-88,-187,-77,-196,-69,-213,-46,-218,-39,-222,-32,-223,-24,-214,42,-203,128,-200,134,-196,137,-190,138,-182,133,-180,126,-179,103,-188,39,-189,20,-187,8,-179,-3,-169,-5,-149,-2,-154,-23,-184,-19,-208,-2,-207,-38,-176,-72,-175,-86,-168,-94],
    [-260,-136,-255,-134,-250,-131,-221,-123,-207,-105,-205,-80,-231,-42,-236,-32,-237,-19,-214,136,-208,145,-198,148,-181,146,-171,139,-168,132,-166,108,-162,49,-158,41,-153,41,-141,40,-132,82,-150,88,-147,124,-144,134,-165,144,-189,152,-221,154,-215,173,-204,195,-198,197,-201,200,-205,200,-207,195,-217,173,-228,138,-232,120,-243,37,-247,14,-255,-11,-255,-16,-264,-48,-266,-54,-266,-61,-264,-73,-265,-77],
    [-226,-172,-236,-170,-244,-167,-251,-163,-255,-156,-255,-145,-249,-143,-232,-140,-222,-137,-214,-133,-206,-125,-200,-118,-195,-109,-192,-99,-191,-94,-187,-94,-188,-112,-175,-119,-185,-169,-187,-164,-180,-127,-190,-123,-201,-136,-219,-146,-236,-151,-249,-154,-246,-160,-240,-163,-233,-167],
    [-73,-364,-80,-373,-85,-373,-94,-351,-62,-362,-59,-358,-47,-360,-46,-367,-29,-373,-30,-379],
  ].map(f => { const P = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < f.length; k += 2) { P.push([f[k], f[k + 1]]); x0 = Math.min(x0, f[k]); x1 = Math.max(x1, f[k]); z0 = Math.min(z0, f[k + 1]); z1 = Math.max(z1, f[k + 1]); } return { P, x0, x1, z0, z1 }; });
  const wild = (x, z) => GRASSLAND.some(g => x > g.x0 && x < g.x1 && z > g.z0 && z < g.z1 && inPoly(g.P, x, z));

  // the unmown grass in the ground's own colours: paler and drier, with greener hollows (the mown strips stay as they are)
  const mod0 = LK.colMod;
  LK.colMod = (P) => { const f = mod0(P); return (x, z, c, dd) => { f(x, z, c, dd); if (dd < 0.5 || !wild(x, z)) return; const t = P.n3(x * 1.9 + 45, z * 1.9 - 12); c[0] *= lerp(1.12, 1.3, t); c[1] *= lerp(0.96, 1.02, t); c[2] *= lerp(0.86, 0.94, t); }; };

  // ---- the picture: how light each leaf is, tiling
  function leafTex() {
    const S = 128, R = rng(5741), h = new Float32Array(S * S);
    for (let k = 0; k < 640; k++) {   // leaves and twigs' ends: small slanted ovals, the later ones over the earlier
      const x0 = Math.floor(R() * S), y0 = Math.floor(R() * S), a = R() * Math.PI, l = 3.2 + R() * 5, w = 1.3 + R() * 1.6, v = 0.3 + 0.7 * k / 640 * (0.7 + 0.3 * R()), c = Math.cos(a), n = Math.sin(a);
      for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const u = (i * c + j * n) / l, t = (j * c - i * n) / w, d = u * u + t * t; if (d < 1) h[((y0 + j + S) % S) * S + (x0 + i + S) % S] = v * (1 - 0.35 * d); }
    }
    const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S);
    for (let k = 0; k < S * S; k++) { im.data[4 * k] = im.data[4 * k + 1] = im.data[4 * k + 2] = Math.round(255 * h[k]); im.data[4 * k + 3] = 255; }
    g.putImageData(im, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  const VAR = '#include <common>\nvarying vec3 vLf;\nvarying float vLe;';
  const VTX = `#include <project_vertex>
    vLf = position;
    #ifdef USE_INSTANCING
      vLf = position * vec3( length( instanceMatrix[0].xyz ), length( instanceMatrix[1].xyz ), length( instanceMatrix[2].xyz ) ) + instanceMatrix[3].xyz * vec3( 0.37, 0.0, 0.37 );
    #endif
    vLe = dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) );`;
  // (chained on what the material has: World's own additions come after this and chain on it in turn)
  function patch(m, key, frag, tex, vtx, head) {
    const base = m.onBeforeCompile, k0 = m.customProgramCacheKey;
    m.onBeforeCompile = function (sh, r) {
      if (base) base.call(this, sh, r);
      sh.uniforms.uLeaf = { value: tex };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', VAR).replace('#include <project_vertex>', vtx || VTX);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', VAR + '\nuniform sampler2D uLeaf;' + (head || '')).replace('#include <color_fragment>', '#include <color_fragment>\n{' + frag + '\n}');
    };
    m.customProgramCacheKey = function () { return k0.call(this) + key; }; m.needsUpdate = true;
  }
  // the crowns: only what is green (the trunks have no more green than red); conifers (bluer) in finer, drooping sprays, birches in small leaves
  const CROWN = (cut) => `
    vec3 lc = diffuseColor.rgb; float gr = smoothstep( 0.0, 0.04, lc.g - max( lc.r, lc.b ) ), q = lc.b / max( lc.g, 0.01 ), con = smoothstep( 0.4, 0.5, q ), sp = smoothstep( 0.57, 0.6, q );
    vec2 pA = mix( vLf.xz + vLf.y * vec2( 0.62, 0.35 ), vec2( vLf.x + vLf.z * 0.7, vLf.y * 0.5 + ( vLf.z - vLf.x ) * 0.22 ), con );
    float a = texture2D( uLeaf, pA * mix( 0.42, 0.24, con ) ).r, b = texture2D( uLeaf, ( vLf.zx * vec2( 1.0, -1.0 ) + vLf.y * vec2( -0.5, 0.8 ) ) * 0.17 ).r, lf = a * 0.55 + b * 0.45;
    float w = fract( vLf.y * 0.72 + b * 0.75 ), tier = mix( 1.0, 0.5 + 0.95 * smoothstep( 0.0, 0.25, w ) * ( 1.0 - 0.6 * w ), sp );
    ${cut ? 'if ( gr > 0.5 && vLe < 0.5 && lf < 0.62 - vLe * 1.1 ) discard;' : ''}
    diffuseColor.rgb = lc * mix( vec3( 1.0 ), vec3( 0.2 + 1.55 * lf ) * tier * mix( vec3( 1.0 ), vec3( 1.35, 1.22, 1.0 ), con ), gr );`;   // (the whorls: a spruce's branches in layers ~1.4 m apart, each lit at its edge and dark under the next)
  const LOW = (cut) => `
    float a = texture2D( uLeaf, ( vLf.xz + vLf.y * vec2( 0.62, 0.35 ) ) * 0.9 ).r, b = texture2D( uLeaf, ( vLf.zx * vec2( 1.0, -1.0 ) + vLf.y * vec2( -0.5, 0.8 ) ) * 0.47 ).r, lf = a * 0.6 + b * 0.4;
    ${cut ? 'if ( lf < 0.62 - vLe * 0.75 ) discard;' : ''}
    diffuseColor.rgb *= 0.25 + 1.4 * lf;`;
  // the traps' pebbles: the picture's own 2.5 m repeat drew slanting stripes across a bed. A second layer of it, turned, and from ~12 m on the
  // picture's mean, with broad raked unevenness
  const FAR = VTX.replace(/vLe = [^;]*;/, 'vLe = - mvPosition.z;'), GRAV = `
    vec3 g0 = texture2D( map, vUv ).rgb, g1 = texture2D( map, mat2( 0.8, 0.6, -0.6, 0.8 ) * vUv * 0.83 + 0.37 ).rgb, gm = texture2D( map, vUv, 12.0 ).rgb;
    float un = texture2D( uLeaf, vLf.xz * 0.043 ).r * 0.5 + texture2D( uLeaf, vLf.zx * 0.13 ).r * 0.5;
    diffuseColor.rgb *= mix( mix( g0, g1, 0.5 ), gm, smoothstep( 9.0, 30.0, vLe ) * 0.8 ) / max( g0, vec3( 0.05 ) ) * ( 0.88 + 0.22 * un );`;
  const EDGE = `
    float lf = texture2D( uLeaf, vLf.xz * 0.31 ).r * 0.55 + texture2D( uLeaf, vLf.zx * 0.083 ).r * 0.45;
    diffuseColor.a = smoothstep( 0.2, 0.62, diffuseColor.a * ( 0.45 + 1.1 * lf ) ) * 0.88; diffuseColor.rgb *= 0.8 + 0.4 * lf;`;

  // ---- soft patches and strips: one see-through mesh per 256 m
  function soft(name) {
    const ch = new Map(), cell = (x, z) => { const k = Math.floor(x / 256) + ',' + Math.floor(z / 256); let B = ch.get(k); if (!B) ch.set(k, B = { p: [], c: [], i: [] }); return B; };
    const put = (B, p, c, a) => { B.p.push(p[0], p[1], p[2]); B.c.push(c[0], c[1], c[2], a); return B.p.length / 3 - 1; };
    return {
      n: 0, put, cell,
      patch(ctr, P, col) {
        if (LK.onWay && LK.onWay(ctr[0], ctr[2], 0.9)) return;   // (not over a path or a service road)
        const B = cell(ctr[0], ctr[2]), v0 = put(B, ctr, col, 1.6), k = P.length;   // (over 1 in the middle: solid out to about three quarters, without a second ring)
        for (const p of P) put(B, ctr.map((v, q) => v + (p[q] - v) * (q === 1 ? 1 : 1.18)), col, 0);
        const [p0, p1] = P, up = (p0[2] - ctr[2]) * (p1[0] - ctr[0]) - (p0[0] - ctr[0]) * (p1[2] - ctr[2]) > 0;
        for (let q = 0; q < k; q++) { let a = v0 + 1 + q, b = v0 + 1 + (q + 1) % k; if (!up) [a, b] = [b, a]; B.i.push(v0, a, b); }
        this.n++;
      },
      done(root, mat) {
        for (const B of ch.values()) { if (!B.i.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 4)); g.setIndex(B.i);
          const n = new Float32Array(B.p.length); for (let q = 1; q < n.length; q += 3) n[q] = 1; g.setAttribute('normal', new THREE.BufferAttribute(n, 3));
          const m = new THREE.Mesh(g, mat); m.name = name; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
      } };
  }
  const softMat = (lift) => new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: lift, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });   // (only the paths' edges in front of what they lie on: a patch stays under the paved strips laid over it)

  // the seven-sided patches: through the shared hook (chaseBt.mehka) and, from js/world-realizem-bt.js's own soil, by their rim's colour
  function layExtra(all, o, S) {
    const BT = A.chaseBt, was = BT && BT.mehka, get0 = o.scen.get, had = Object.prototype.hasOwnProperty.call(o.scen, 'get'), seen = new Set(); let P = [], c0 = null;
    const own = (g) => { if (!g || seen.has(g)) return g; seen.add(g); const triO = g.triO;
      g.triO = function (a, b, c, col, inn, cb, cc, ...uv) {
        if (!(cb && cb === cc && Math.abs(cb[0] - col[0] * 0.9 - 0.05) + Math.abs(cb[1] - col[1] * 0.9 - 0.07) + Math.abs(cb[2] - col[2] * 0.9 - 0.03) < 1e-6)) return triO.call(this, a, b, c, col, inn, cb, cc, ...uv);
        if (a !== c0) { c0 = a; P = []; } P.push(b); if (P.length > 2 && c === P[0]) { S.patch(a, P, col); c0 = null; } };
      return g; };
    if (BT) BT.mehka = (ctr, Q, col) => S.patch(ctr, Q, col);
    o.scen.get = function (x, z) { return own(get0.call(this, x, z)); };
    try { return all.call(LK, o); } finally { if (BT) BT.mehka = was; if (had) o.scen.get = get0; else delete o.scen.get; for (const g of seen) delete g.triO; }
  }

  // the overgrown edges of the unpaved ways: along every open edge of their meshes a strip of the ground's colour, over the way and beside it
  function edges(root, avg, S) {
    const E = new Map(), key = (x, z) => Math.round(x * 50) + ',' + Math.round(z * 50);
    root.traverse(m => {
      if (!m.isMesh || (m.name !== 'osmWays' && m.name !== 'poti')) return;
      const g = m.geometry, P = g.attributes.position, C = g.attributes.color, I = g.index, n = I ? I.count : P.count, at = (k) => (I ? I.getX(k) : k); if (!C) return;
      for (let k = 0; k + 2 < n; k += 3) {
        const t = [at(k), at(k + 1), at(k + 2)]; if (C.itemSize === 4 && Math.min(...t.map(v => C.getW(v))) < 0.5) continue;
        if (!t.every(v => C.getX(v) - C.getZ(v) > 0.12)) continue;   // (gravel and earth only: asphalt's edge is an edge)
        for (let q = 0; q < 3; q++) { const a = t[q], b = t[(q + 1) % 3], c = t[(q + 2) % 3], ka = key(P.getX(a), P.getZ(a)), kb = key(P.getX(b), P.getZ(b)); if (ka === kb) continue; const id = ka < kb ? ka + '|' + kb : kb + '|' + ka; E.set(id, E.has(id) ? null : [a, b, c].map(v => [P.getX(v), P.getY(v), P.getZ(v)])); }
      } });
    let n = 0;
    for (const e of E.values()) {
      if (!e) continue; const [a, b, c] = e, dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz); if (l < 0.15) continue;
      let nx = -dz / l, nz = dx / l; if (nx * (c[0] - a[0]) + nz * (c[2] - a[2]) < 0) { nx = -nx; nz = -nz; }   // (towards the way)
      const w = (p) => 0.12 + 0.3 * A.NR.n3(p[0] * 14, p[2] * 14), B = S.cell(a[0], a[2]), v0 = B.p.length / 3;
      for (const p of [a, b]) { const gc = nrGCol(p[0] - nx * 0.5, p[2] - nz * 0.5), col = [gc[0] * avg[0], gc[1] * avg[1], gc[2] * avg[2]], i = w(p); S.put(B, [p[0] - nx * 0.4, p[1] + 0.012, p[2] - nz * 0.4], col, 0); S.put(B, [p[0], p[1] + 0.012, p[2]], col, 1); S.put(B, [p[0] + nx * i * 1.7, p[1] + 0.012, p[2] + nz * i * 1.7], col, 0); }
      const up = -nx * dz + nz * dx > 0 ? 0 : 1;   // (which way round looks up)
      for (const q of [0, 1]) { const r = [v0 + q, v0 + q + 1, v0 + q + 4, v0 + q + 3]; B.i.push(...(up ? [r[0], r[1], r[2], r[0], r[2], r[3]] : [r[0], r[2], r[1], r[0], r[3], r[2]])); }
      n++;
    }
    return n;
  }

  // the unmown grassland's stems: thin blades in loose bunches, 0.4–0.8 m, off the ways and the lap's verge
  function stems(root) {
    const R = rng(7129), P = [], C = [], N = [], way = LK.onWay || (() => false); let n = 0;
    GRASSLAND.forEach((g, gi) => {
      const p0 = P.length; for (let z = g.z0; z < g.z1; z += 1.9) for (let x = g.x0; x < g.x1; x += 1.9) {
        const px = x + R() * 1.9, pz = z + R() * 1.9, h = 0.4 + R() * 0.4, t = R(), a0 = R() * 6.283; if (!inPoly(g.P, px, pz)) continue;
        const near = nrNear(px, pz); if (near.i < 0 || near.dd < 1.2 || near.dd > 45 || nrLC(px, pz) === 2 || way(px, pz, 0.5)) continue;
        const y = nrGround(px, pz) - 0.04, hi = [lerp(0.44, 0.66, t), lerp(0.5, 0.58, t), lerp(0.22, 0.34, t)], lo = [0.2, 0.29, 0.11];
        for (let k = 0; k < 5; k++) { const a = a0 + k * 2.4, r = 0.12 + 0.16 * ((k * 7) % 5) / 4, bx = px + Math.cos(a) * r, bz = pz + Math.sin(a) * r, ux = -Math.sin(a) * 0.05, uz = Math.cos(a) * 0.05, hk = h * (0.7 + 0.1 * k % 0.4);
          P.push(bx - ux, y, bz - uz, bx + ux, y, bz + uz, bx + Math.cos(a) * 0.2, y + hk, bz + Math.sin(a) * 0.2); C.push(...lo, ...lo, ...hi); for (let q = 0; q < 3; q++) N.push(0, 1, 0); }
        n++;
      }
    });
    if (!n) return 0;
    const cells = new Map(); for (let k = 0; k < P.length; k += 9) { const id = Math.floor(P[k] / 128) + ',' + Math.floor(P[k + 2] / 128); let L = cells.get(id); if (!L) cells.set(id, L = []); L.push(k); }
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    for (const L of cells.values()) { const g = new THREE.BufferGeometry(), pick = (S) => { const o = new Float32Array(L.length * 9); L.forEach((k, i) => { for (let q = 0; q < 9; q++) o[i * 9 + q] = S[k + q]; }); return new THREE.BufferAttribute(o, 3); }; g.setAttribute('position', pick(P)); g.setAttribute('color', pick(C)); g.setAttribute('normal', pick(N));
      const m = new THREE.Mesh(g, mat); m.name = 'travnik'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
    return n;
  }

  World.ext.bikernieki = function* (scene, tex, opts, api) {
    const cut = !opts || opts.tier !== 0, S = soft('robMehki'), E = soft('robPoti'), all = LK.extra, ground = LK.ground; let avg = [0.35, 0.49, 0.22], pic = null, gCol = null, nStem = 0, out;
    try {
      LK.ground = (m, ownTex) => { if (ground) ground(m, ownTex); if (m.map && m.map.avgCol) avg = m.map.avgCol; pic = ownTex(leafTex()); };
      LK.extra = (o) => { gCol = A.NR.G.col; const r = cut ? layExtra(all, o, S) : all.call(LK, o); if (cut) nStem = stems(o.root); return r; };
      const it = inner(scene, tex, opts, api); out = it && typeof it.next === 'function' ? yield* it : it;
    } finally { LK.extra = all; LK.ground = ground; }
    const root = out.root, st = LK.videz7 = { patches: S.n, edges: 0, stems: nStem, crowns: 0, gravel: 0 };
    yield;
    const G = A.NR.G; G.col = gCol; if (cut) st.edges = edges(root, avg, E); G.col = null;   // (the ground's colours, let go by the builder at its end: once more for the strips)
    for (const [B, lift] of [[S, false], [E, true]]) { const sm = softMat(lift); patch(sm, 'bkRob', EDGE, pic); B.done(root, sm); }
    const low = new THREE.MeshLambertMaterial({ vertexColors: true }); patch(low, 'bkLow' + cut, LOW(cut), pic);
    const trees = new Set(), beds = new Set(), sine = (x, z) => 1 + 0.08 * Math.sin(x * 0.23 + 2 * Math.sin(z * 0.19)) + 0.06 * Math.sin(z * 0.61 + x * 0.14) + 0.04 * Math.sin(x * 1.7 - z * 1.3);
    root.traverse(m => {
      if (!m.isMesh || Array.isArray(m.material)) return;
      if (m.isInstancedMesh && m.userData.tb) trees.add(m.material);
      else if (m.name === 'woodFloor') m.material = low;
      else if (m.material.map && m.material.map.image && m.material.map.image.width === 128 && m.geometry.attributes.color && m.geometry.attributes.uv) {   // the traps: the builder's waves taken out of the colours, low broad unevenness left
        const { position: P, color: C, uv: U } = m.geometry.attributes; if (Math.abs(U.getX(0) - P.getX(0) / 2.5) > 1e-3) return;
        for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k), f = (0.97 + 0.08 * (A.NR.n3(x * 0.9, z * 0.9) - 0.5)) / (C.getX(k) > 0.7 ? sine(x, z) : 1); C.setXYZ(k, C.getX(k) * f, C.getY(k) * f, C.getZ(k) * f); }
        C.needsUpdate = true; st.gravel++; beds.add(m.material);
      }
    });
    for (const m of beds) patch(m, 'bkPr', GRAV, pic, FAR, '\n#define uVzK ( uVzK * 0.15 )');   // (js/vzmetenje.js shades every sand as wind-blown waves, as on a dune: a raked trap has hardly any)
    for (const m of trees) { patch(m, 'bkKr' + cut, CROWN(cut), pic); st.crowns++; }
    return out;
  };
})();
