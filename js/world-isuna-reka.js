/* ===================================================================================================================================
   WORLD — Isuna, Bhutan: the water of the Paro Chhu (23. 12. 2026), laid over the gore world js/world-isuna.js builds
   -----------------------------------------------------------------------------------------------------------------------------------
   The river (OSM w28800199, def.riverBeds: its line and its 18 m) had its bed dug (js/world-vrsic.js vrFar) and its level computed
   (VR.rivers), but js/world-gore.js draws the water of lakes only: the two footbridges crossed dry gravel. This file draws the
   water at that level, between the banks, in the game's own water (the picture, colours and shine of js/world-gore.js's lakes).
   How: World.ext.isuna is wrapped as in js/world-isuna-obcestje.js: while it runs, World.gore.build gets this file's extra after its own.
   Scenery only: the ground, the driving, the physics and the barriers are unchanged.
   Data: © OpenStreetMap contributors, ODbL 1.0; Copernicus GLO-30 (the level) (README.md, »Zasluge«)
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.isuna !== 'function') return;
  const API = World.api, { vrGround, vrNear, clamp } = API;
  const CO = World.isunaReka = { stats: null, boulders, noiseTex };
  const OVER = 1.5, SHOAL = 0.6;   // the water runs this far into the banks (the ground hides its edge); a hump of the bed up to this high is covered, a higher one is not
  // the soft edge (23. 12. 2026, review B555): the water thins out over the last ~2 m before the bank instead of ending in a line where its
  // level meets the ground. Two more columns each side, in from the bank line (the bed's shore crosses the level ~2.6 m in, vrFar): the
  // water is clear where it is less than 5 cm deep and full from DEPTH on
  const EDGE = [2.2, 4.5], DEPTH = 0.5;
  const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  /* The look (25. 12. 2026): clear green-grey water over stones, quick shallow stretches with white water, boulders in the bed and along the banks.
     Why so: the Paro Chhu is described as a clear river, a class III+ white-water run among boulders (whitewaterguidebook.com/bhutan/paro-chhu,
     littlebhutan.com/attractions/paro/paro-river); before, the lakes' blue picture lay on it. No source gives the place of each stone or
     rapid: these are made up. The gravel of the banks is painted on the land by js/world-isuna-faza3.js, which also draws the boulders. */
  const NS = 128, QU = [37, 170];   // the noise picture's side; the size (across, along, m) of the pattern that tells the quick stretches
  let PIX = null, TEX = null;
  function pix() {   // four even noises that repeat: r, g: large and middle lumps; b: long streaks' own; a: fine
    if (PIX) return PIX; PIX = new Uint8Array(NS * NS * 4); let q = 90210; const R = () => { q = Math.imul(q ^ q >>> 15, 2246822507) + 0x9E3779B9 | 0; return ((q ^ q >>> 13) >>> 0) / 4294967296; };
    [[4, 8, 16], [8, 16, 32], [6, 13, 27], [16, 32, 64]].forEach((oct, ch) => { const v = new Float32Array(NS * NS);
      oct.forEach((n, w) => { const L = Array.from({ length: n * n }, R), k = Math.pow(0.55, w); for (let y = 0; y < NS; y++) for (let x = 0; x < NS; x++) { const u = x * n / NS, t = y * n / NS, i = u | 0, j = t | 0, a = u - i, b = t - j, sa = a * a * (3 - 2 * a), sb = b * b * (3 - 2 * b), i1 = (i + 1) % n, j1 = (j + 1) % n;
        v[y * NS + x] += k * ((L[j * n + i] * (1 - sa) + L[j * n + i1] * sa) * (1 - sb) + (L[j1 * n + i] * (1 - sa) + L[j1 * n + i1] * sa) * sb); } });
      const s = Float32Array.from(v).sort(), at = new Map(); for (let k = 0; k < s.length; k++) if (!at.has(s[k])) at.set(s[k], k / s.length); for (let k = 0; k < v.length; k++) PIX[k * 4 + ch] = Math.round(255 * at.get(v[k])); });   // (every value as common as any other)
    return PIX;
  }
  function noiseTex() { if (TEX) return TEX; const t = TEX = new THREE.DataTexture(pix(), NS, NS, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
  const noise = (u, v, ch) => { const P = pix(), x = (u - Math.floor(u)) * NS, y = (v - Math.floor(v)) * NS, i = (x | 0) % NS, j = (y | 0) % NS, a = x - (x | 0), b = y - (y | 0), g = (p, q) => P[((q % NS) * NS + p % NS) * 4 + ch] / 255; return (g(i, j) * (1 - a) + g(i + 1, j) * a) * (1 - b) + (g(i, j + 1) * (1 - a) + g(i + 1, j + 1) * a) * b; };
  const quick = (o, s) => sst(0.56, 0.78, noise(o / QU[0], s / QU[1], 0));   // 1: a quick, shallow stretch (the shader's own words below)

  // the river's line: at each point { x, z, nx, nz, s, h }: across to the left, metres from its start, the water's level
  function line(R) {
    const P = R.pts, n = P.length, L = []; let s = 0;
    for (let k = 0; k < n; k++) { const a = P[Math.max(0, k - 1)], b = P[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (k) s += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]);
      L.push({ x: P[k][0], z: P[k][1], nx: -(b[1] - a[1]) / l, nz: (b[0] - a[0]) / l, s, h: R.h[k] }); }
    return L;
  }
  // the boulders { x, y, z, r, h, h2, wet, o, s }: most along the banks, in the quick stretches in the middle too; only those within the road's reach
  let made = null; API.sync.push(() => { made = null; });   // (of this build only: it holds the build's whole elevation model)
  function boulders(ctx) {
    if (made && made.P === ctx.P) return made.list; const list = [], R0 = API.rng(7331); made = { P: ctx.P, list };
    for (const R of (ctx.P && ctx.P.rivers) || []) { const L = line(R), hw = R.w / 2; let k = 0;
      for (let s = 2; s < L[L.length - 1].s - 2; s += 1.15) { const p = R0(), a = R0(), b = R0(), c = R0(), h = R0(), h2 = R0(), sd = R0() < 0.5 ? -1 : 1; while (k < L.length - 2 && L[k + 1].s < s) k++;
        const mid = a < 0.3, o = mid ? (b * 2 - 1) * (hw - 3) : sd * (hw - 3.4 + 6.2 * b), qk = quick(o, s); if (p > (mid ? 0.9 * qk : 0.45 + 0.5 * qk)) continue;
        const A = L[k], B = L[k + 1], t = (s - A.s) / Math.max(0.01, B.s - A.s), x = A.x + (B.x - A.x) * t + A.nx * o, z = A.z + (B.z - A.z) * t + A.nz * o, lv = A.h + (B.h - A.h) * t, r = 0.26 + (mid ? 0.95 : 1.25) * c * c * Math.sqrt(c), nr = vrNear(x, z);
        if (nr.i < 0 || nr.dd < r + 0.5 || nr.dd > 130 || (ctx.excluded && ctx.excluded(x, z))) continue; const g = vrGround(x, z), wet = g < lv - 0.05;
        list.push({ x, y: wet ? Math.max(g, lv - r * 0.5) : g, z, r, h, h2, wet, o, s, lv }); } }
    return list;
  }

  const LOOK = `
    {
      float rO = vRv.x, rS = vRv.y, rD = vRv.z;
      vec4 rA = texture2D( rvN, vec2( rO / 13.0, rS / 34.0 - vRt * 5.0 ) ), rB = texture2D( rvN, vec2( rO / 5.0 + 0.37, rS / 11.0 - vRt * 17.0 ) + ( rA.rg - 0.5 ) * 0.1 );   // two layers drifting down at about 2 m/s (whole turns of the clock)
      vec4 rC = texture2D( rvN, vec2( rO / ${QU[0].toFixed(1)}, rS / ${QU[1].toFixed(1)} ) ), rE = texture2D( rvN, vec2( rO, rS ) / 7.0 + ( rA.rg - 0.5 ) * 0.03 );
      float rQ = smoothstep( 0.56, 0.78, rC.r ), rF, rK = smoothstep( 0.05, 0.9, rD * 1.1 - 0.35 * rQ - ( rC.g - 0.5 ) * 0.5 );
      vec3 rX = mix( mix( vec3( 0.2, 0.225, 0.18 ), vec3( 0.37, 0.38, 0.31 ), smoothstep( 0.3, 0.9, rE.b * 0.6 + rE.a * 0.4 ) ), vec3( 0.14, 0.182, 0.16 ), rK );
      rX *= 0.8 + 0.4 * ( rA.g * 0.4 + rB.g * 0.6 ); rX += vec3( 0.15, 0.19, 0.21 ) * smoothstep( 0.55, 0.95, rA.r * 0.4 + rB.r * 0.6 );   // (the sky on the small waves)
      rF = smoothstep( 0.7 - 0.3 * rQ, 0.96 - 0.12 * rQ, rA.b * 0.42 + rB.b * 0.58 ) * ( 0.12 + 0.88 * rQ ) * ( 0.3 + 0.7 * smoothstep( 0.3, 0.7, rB.g * 0.6 + rE.b * 0.4 ) );   // (broken white water, not white patches)
      diffuseColor.a *= smoothstep( 0.0, 0.3, rD + ( rE.r - 0.5 ) * 0.3 );
      if ( vRw.z > 0.5 ) {   // the white water about a boulder: a collar and a tail downstream
        float rT = vRw.y * 0.5 + 0.5, rN = abs( vRw.x ) / mix( 0.95, 0.35, rT ); rF = smoothstep( 0.35, 0.75, ( 1.0 - rN * rN ) * ( 1.15 - rT ) * smoothstep( 0.0, 0.12, rT ) + ( rB.b - 0.5 ) * 0.9 );
        diffuseColor.a = rF * 0.6 * smoothstep( 1.0, 0.75, abs( vRw.x ) ) * smoothstep( 1.0, 0.7, rT ); rF = 1.0;
      }
      diffuseColor.rgb = diffuse * mix( rX, vec3( 0.74, 0.78, 0.77 ), rF * ( 0.5 + 0.45 * rE.a ) );
    }`;

  function extra(ctx, tex) {
    const st = CO.stats = { rows: 0, tris: 0, boulders: 0 };
    const V = ctx && ctx.P; if (!V || !ctx.root || !tex || !tex.water) return;
    const p = [], f = [], w = [], uv = [], ix = [], put = (x, y, z, o, s, d, a, b, c) => { p.push(x, y, z); f.push(o, s, d); w.push(a, b, c); uv.push(x / 14, -z / 14); return p.length / 3 - 1; };
    for (const R of V.rivers || []) {
      const L = line(R), hw = R.w / 2, OF = [-hw - OVER, -hw + EDGE[0], -hw + EDGE[1], 0, hw - EDGE[1], hw - EDGE[0], hw + OVER], last = OF.length - 1; let prev = -1;
      for (const q of L) {
        const at = p.length / 3;
        OF.forEach((o, c) => { const x = q.x + q.nx * o, z = q.z + q.nz * o, gr = vrGround(x, z), up = c === 3 ? gr + 0.08 - q.h : 0; put(x, q.h + (up > 0 && up < SHOAL ? up : 0), z, o, q.s, c === 0 || c === last ? 0 : c === 3 ? 1 : sst(0.05, DEPTH, q.h - gr), 0, 0, 0); });
        if (prev >= 0) for (let c = 0; c < last; c++) { const a = prev + c, b = at + c; ix.push(a, b, b + 1, a, b + 1, a + 1); st.tris += 2; } prev = at; st.rows++;
      }
      // the water must face up: the first triangle tells which way round they were laid
      if (ix.length >= 3) { const [a, b, c] = ix, X = (i) => p[i * 3], Z = (i) => p[i * 3 + 2]; if ((Z(b) - Z(a)) * (X(c) - X(a)) - (X(b) - X(a)) * (Z(c) - Z(a)) < 0) for (let k = 0; k < ix.length; k += 3) { const t = ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t; } }
    }
    if (!ix.length) return;
    const L0 = V.rivers.length === 1 ? line(V.rivers[0]) : null;
    if (L0) for (const b of boulders(ctx)) { st.boulders++; if (!b.wet || b.r < 0.3) continue; let k = 0; while (k < L0.length - 2 && L0[k + 1].s < b.s) k++; const A = L0[k], tx = L0[k + 1].x - A.x, tz = L0[k + 1].z - A.z, l = Math.hypot(tx, tz) || 1, dx = tx / l, dz = tz / l, W = b.r * 1.9, up = b.r * 1.5, dn = b.r * 5.5, q = p.length / 3;
      for (const [a, c] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const e = c < 0 ? -up : dn; put(b.x + A.nx * a * W + dx * e, b.lv + 0.03, b.z + A.nz * a * W + dz * e, b.o + a * W, b.s + e, 1, a, c, 1); }
      const cr = (A.nz * dx - A.nx * dz) > 0; ix.push(q, cr ? q + 1 : q + 2, cr ? q + 2 : q + 1, q, cr ? q + 2 : q + 3, cr ? q + 3 : q + 2); }
    const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', p, 3], ['aRv', f, 3], ['aRw', w, 3], ['uv', uv, 2]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(p.map((_, k) => k % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix); g.computeBoundingSphere();
    const mat = new THREE.MeshLambertMaterial({ map: tex.water, transparent: true, depthWrite: false });   // (the lakes' picture stays on it as the clock and as the mark for the sound of water, js/sfx-okolje.js; the colours are its own)
    mat.onBeforeCompile = (sh) => { sh.uniforms.rvN = { value: noiseTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aRv, aRw; varying vec3 vRv, vRw; varying float vRt;').replace('#include <project_vertex>', '#include <project_vertex>\nvRv = aRv; vRw = aRw; vRt = uvTransform[ 2 ].x;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRv, vRw; varying float vRt; uniform sampler2D rvN;').replace('#include <map_fragment>', LOOK); };
    mat.customProgramCacheKey = () => 'isunaReka';
    for (const o of ctx.root.children.filter(c => c.name === 'river')) ctx.root.remove(o);   // (the shared builder's own ribbon, where it has one: one river, not two)
    const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'river'; m.renderOrder = 1; ctx.root.add(m);
    if (ctx.out && ctx.out.dyn) ctx.out.dyn.water = tex.water;   // (the water's picture moves, as the lakes')
  }

  // ---- the hook (as js/world-isuna-obcestje.js) ----
  const ext = World.ext, baseExt = ext.isuna;
  ext.isuna = function () {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      const S2 = Object.assign({}, S, { extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx, tx); return r; } });
      return build.call(this, sc, tx, op, S2);
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
