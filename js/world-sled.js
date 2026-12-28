/* =========================================================================
   WORLD — the ground where no barrier stands (the user's note of 26. 12. 2026: the fence was taken away, its path in the grass stayed). Shared by
   the builders of the open roads whose verge ribbon ends under the barrier's line (T.bl / T.br). That ribbon is made for a standing barrier: a
   trough 0.4 to 1.2 m deep along the posts, the verge's own colour up to 0.75 m before its end and the terrain's at the end, flat faces and a
   plainer grit beside the terrain's smooth, mottled one. Where js/data/ograje.js has no barrier (T.ogl / T.ogr -1) all this lay open: a dark band
   with a straight edge beside the road for kilometres. API.sled(T, { ground, gCol }) is null on the frozen tracks (test, pending) and where the
   barriers are not known sample by sample (the ribbon is then built exactly as before); else
     w(i, side)          the share of open ground at sample i: 0 at a barrier, 1 from two samples past its end
     prof(i, side, p)    the profile p ([offset, height over the road], outwards; its last four points are the trough) with the trough filled there:
                         2 cm over the terrain, so what stands or lies on the terrain does so here too. The offsets and the number of the points stay
     tla(gv, vp, a, b)   before the ribbon's chunk gv (a GB with uv) becomes a mesh: from the verge's edge outwards its vertices at the samples a..b
                         take the terrain's colour, slope and grain, by a border that wanders (nothing runs parallel to the road)
     mat(suh)            the ribbon's material: the grit map as before, the terrain's look (pkGroundMat) by the attribute 'sled'; suh: the rain darkens
                         only this material and not the terrain (js/world-katu.js), so there its darkening fades out towards the terrain too
     zap(x, z, r)        a flat patch on the terrain (bare soil, radius r: js/world-chase-bt6.js) whose near rim would slip under the verge there and be
                         cut off along the old line: [x, z, r] a little further out and down to 0.55 of its radius, whole; null: it lies free
   API.sledProf(T, i, side, p) is prof for the roadsides that keep a copy of the profile (p itself where nothing changes).
   ground(x, z) and gCol(x, z): the height and the vertex colour of the terrain's mesh; og: [left, right], -1 where nothing stands, from a builder that
   places its barriers itself (js/world-mapileng.js) instead of the data's; stoji: [side, from, to] of each rail or parapet that a track's own scenery
   draws and the data do not have (js/world-krasnahorka.js): the ground beside it stays as it was. Only what is drawn changes: the invisible limit,
   the terrain, the road and the cars' physics never read the ribbon (a post or a cone knocked over the line lands on the filled ground, as drawn:
   world.propFloor).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { VRC, clamp, lerp, pkMean, pkTex, rpHash, sstep, vrGritTex } = API;
  const PREHOD = 2;   // samples (about 2 m each) from the last one with a barrier to open ground
  let OD = new WeakMap();   // the last one made for a track (sledOd(T): the roadside's own copies of the profile)
  API.sync.push(() => { OD = new WeakMap(); });   // (for the build under way only: the game keeps its tracks, and the functions in here keep the whole world they are from)

  function mat(suh) {
    const m = new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true }), mean = pkMean().toFixed(3), niz = !!API.LOD && API.LOD.tier === 0;   // (niz, NIZKA: without the relief of the grains, two readings of a texture less on every pixel of the ribbon; the colour, the slope and the mottle stay the terrain's)
    m.onBeforeCompile = (sh) => {
      if (!niz) sh.uniforms.slM = { value: pkTex() };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float sled;\nvarying float vSled;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvSled = sled;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSled;\nuniform sampler2D slM;').replace('#include <map_fragment>', [   // (as pkGroundMat on level ground)
        'float slE = 0.0, slW = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) );',
        'float slR = texture2D( map, vUv ).r, slG = slR * mix( 1.0, texture2D( map, vUv * 0.173 + vec2( 0.31, 0.57 ) ).r / ' + mean + ', 0.55 );',
        (suh ? 'diffuseColor.rgb = mix( diffuse, vec3( 1.0 ), vSled );\n' : '') + 'diffuseColor.rgb *= mix( slR, mix( slG, ' + mean + ' * 1.04, slW * 0.75 ), vSled );',
        niz ? '#if 0' : '#if NUM_DIR_LIGHTS > 0',
        '  vec3 slL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 slO = vec2( slL.x, -slL.z ); float slOl = length( slO );',
        '  slE = ( texture2D( slM, vUv ).g - texture2D( slM, vUv + slO / max( slOl, 1e-3 ) * 0.008 ).g ) * 1.6 * min( slOl / max( slL.y, 0.2 ), 2.5 ) * ( 1.0 - 0.85 * slW ) * vSled;',
        '#endif'].join('\n'))
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + slE, 0.4, 1.7 );');
    };
    m.customProgramCacheKey = () => (suh ? 'sled1s' : 'sled1') + (niz ? 'n' : '');
    return m;
  }

  function sled(T, { ground, gCol, rob, og = [T.ogl, T.ogr], stoji }) {
    const d = T.def, N = T.N; if (d.test || d.pending || d.id === 'koli' || !og[0] || !og[1]) return null;   // (Koli is not on the lists of the tracks being worked on: CLAUDE.md)
    const at = (i) => (T.open ? clamp(i, 0, N - 1) : ((i % N) + N) % N);
    if (stoji) { og = og.map((k) => k.slice()); for (const [side, a, b] of stoji) for (let i = a; i <= b; i++) og[side < 0 ? 0 : 1][at(i)] = 0; }
    const W = og.map((k) => { const w = new Float32Array(N); for (let i = 0; i < N; i++) { let q = 0; while (q < PREHOD && k[at(i - q)] === -1 && k[at(i + q)] === -1) q++; w[i] = sstep(0, PREHOD, q); } return w; });
    const F = new WeakSet();   // the profiles whose trough was filled (a builder may put a wall's or a bank's section in their place later: that one is left alone)
    const xz = (i, o) => [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o];
    const w = (i, side) => W[side < 0 ? 0 : 1][i];
    const prof = (i, side, p) => {
      const s = w(i, side), n = p.length; if (!s || n < 4 || (p[n - 4][1] - p[n - 3][1] > 1.5 && p[n - 3][0] - p[n - 4][0] < 0.3)) return p;   // (the last: the face of a builder's retaining wall)
      const tal = (k) => { const [x, z] = xz(i, side * p[k][0]); return ground(x, z) - T.hy[i]; }; F.add(p);
      if (p[n - 3][1] > tal(n - 3) - 0.1) return p;   // (a level verge, nothing dug: its heights stay)
      for (let k = n - 3; k < n - 1; k++) p[k] = [p[k][0], lerp(p[k][1], tal(k) + 0.02, s)];
      return p;
    };
    const key = (x, z) => Math.round(x * 64) * 4194304 + Math.round(z * 64);
    const tla = (gv, vp, a, b) => {
      const R = new Map(), P = gv.P, C = gv.C, V = gv.N, m = P.length / 3, A = new Float32Array(m), geo = gv.geometry;
      for (let q = a; q <= b; q++) for (let si = 0; si < 2; si++) { const i = at(q), p = vp[si][i]; if (!F.has(p)) continue;
        const n = p.length, sd = si ? 1 : -1, s = W[si][i], nag = (k, m) => (p[m][1] - p[k][1]) / Math.max(0.5, p[m][0] - p[k][0]), ven = nag(n - 4, n - 1), pred = n > 4 ? nag(n - 5, n - 4) : ven;   // (lit by the slope from the verge's edge to the terrain, not by each of its small pieces)
        for (let k = n - 4; k < n; k++) {
          const o = p[k][0], [x, z] = xz(i, sd * o), c = 2 * VRC, g = k === n - 4 ? (pred + ven) / 2 : ven;
          const wob = 0.5 * Math.sin(x * 0.31 + z * 0.17) * Math.sin(z * 0.37 - x * 0.13) + 0.5 * (rpHash(i * 4 + k, 411 + si) - 0.5);
          const f = k === n - 1 ? 1 : sstep(p[n - 4][0] - 0.6, p[n - 1][0], o + wob);
          const sx = lerp(g * sd * T.nx[i] + T.grade[i] * T.tx[i], (ground(x + VRC, z) - ground(x - VRC, z)) / c, f), sz = lerp(g * sd * T.nz[i] + T.grade[i] * T.tz[i], (ground(x, z + VRC) - ground(x, z - VRC)) / c, f), l = Math.hypot(sx, 1, sz);
          const e = rob ? rob(i, sd) : null;   // (rob: the normal and the colour of what the builder joins on at the end, if not the terrain's own)
          R.set(key(x, z), { s, f: s * f, n: e && k === n - 1 ? e.slice(0, 3) : [-sx / l, 1 / l, -sz / l], c: e ? e.slice(3) : gCol(x, z).slice() });
        } }
      if (R.size) for (let q = 0; q < m; q++) { const o = q * 3, r = R.get(key(P[o], P[o + 2])); if (!r) continue;
        A[q] = r.f; for (let h = 0; h < 3; h++) { C[o + h] = lerp(C[o + h], r.c[h], r.f); V[o + h] = lerp(V[o + h], r.n[h], r.s); }
        const l = Math.hypot(V[o], V[o + 1], V[o + 2]) || 1; V[o] /= l; V[o + 1] /= l; V[o + 2] /= l; }
      gv.geometry = function () { const g = geo.call(this); g.setAttribute('sled', new THREE.BufferAttribute(A, 1)); return g; };   // (on every chunk, also one without open ground: js/perf-gore.js joins only meshes with the same attributes)
    };
    const nic = (g) => { const geo = g.geometry; g.geometry = function () { const q = geo.call(this); q.setAttribute('sled', new THREE.BufferAttribute(new Float32Array(q.attributes.position.count), 1)); return q; }; };   // (another mesh of the same material, as before: with the ribbon's attributes the two can be joined)
    const CE = 16, CS = new Map(), ck = (x, z) => Math.floor(x / CE) * 65536 + Math.floor(z / CE);
    for (let i = 0; i < N; i++) { const k = ck(T.px[i], T.pz[i]), c = CS.get(k); if (c) c.push(i); else CS.set(k, [i]); }
    const zap = (x, z, r) => {
      let b = -1, sd = 0, dd = 1e9;
      for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const i of CS.get(ck(x + a * CE, z + c * CE)) || []) {
        const dx = x - T.px[i], dz = z - T.pz[i]; if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds) continue;
        const lat = dx * T.nx[i] + dz * T.nz[i], d = Math.abs(lat) - (lat > 0 ? T.br[i] : T.bl[i]); if (d < dd) { dd = d; b = i; sd = lat > 0 ? 1 : -1; }
      }
      if (b < 0 || dd < 0 || w(b, sd) < 1) return null;   // (on the verge itself, or a barrier stands before it)
      const rob = 0.5 + 0.7 * rpHash(b, 417 + sd), k = clamp((dd - rob) / (1.25 * r), 0.55, 1), o = rob + 1.25 * r * k - dd; if (o <= 0) return null;
      return [x + sd * T.nx[b] * o, z + sd * T.nz[b] * o, r * k];
    };
    const r = { w, prof, tla, nic, mat, zap }; OD.set(T, r); return r;
  }

  Object.assign(API, { sled, sledOd: (T) => OD.get(T) || null, sledProf: (T, i, side, p) => { const s = OD.get(T); return s ? s.prof(i, side, p) : p; }, sledZap: (x, z, r) => { const s = API.T && OD.get(API.T); return s ? s.zap(x, z, r) : null; } });
})();
