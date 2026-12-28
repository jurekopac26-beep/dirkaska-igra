// The ground beside the road and the cars' springs, drawing only (26. 12.): grass, sand, gravel, earth and snow lie gently uneven, and the wheels
// follow exactly the ground the picture shows. One function of the place, height(kind, x, z), makes both: its slopes against the sun are the shading
// of the ground (a small texture multiplied into the ground's own colour), its heights are what every wheel stands on. Each wheel moves up into its
// arch and down again by itself; the body follows on four damped springs, as long and as soft as the vehicle's are. The physics never sees any of it:
// nothing here writes to a car (c) or a track (T), and nothing draws from Math.random.
const Vzmetenje = (function () {
  'use strict';
  const N = 512, TILE = 48, CELL = TILE / N, RANGE = 0.6, TAU = Math.PI * 2, TOP = 0.04;   // TOP: how far a crest may stand over the drawn ground, m
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;

  // ---- the relief: a table over a tile of 48 m that meets itself on every side (whole waves only), computed once a page load
  // [shortest, longest wave (m), height (m, root mean square), how many, direction (rad), its spread]
  const BANDS = {
    grass: [[9, 17, 0.030, 8], [4, 8, 0.027, 10], [2, 3.6, 0.011, 9], [1.2, 1.7, 0.0035, 8]],
    snow: [[9, 17, 0.030, 8], [4, 7, 0.022, 9], [1.8, 2.6, 0.005, 8]],
    sand: [[4.5, 11, 0.030, 10], [1.3, 2.1, 0.016, 10, 0.5, 0.35], [0.8, 1.1, 0.004, 6, 0.7, 0.5]],
    soil: [[5, 11, 0.020, 9], [2.2, 4.5, 0.014, 9], [0.9, 1.6, 0.005, 9]]
  };
  const SEED = { grass: 2612, snow: 1226, sand: 7331, soil: 4157 };
  const KINDS = ['grass', 'sand', 'soil'];                      // the texture's three channels; in winter the first one is the snow's
  const SINK = { grass: 0.015, snow: 0.04, sand: 0.035, soil: 0.005 };   // how deep a tyre stands in it (m)
  const tables = {};
  let winter = false;
  let uu = 71993; const own = (fn) => { const r = Math.random; Math.random = () => (uu = (uu * 48271) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = r; } };   // (three.js names its objects with Math.random: a seeded race counts those calls)
  const kindOf = (p) => p === 0 && winter ? 'snow' : KINDS[p];
  function gen(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function table(name) {
    if (tables[name]) return tables[name];
    const h = new Float32Array(N * N), r = gen(SEED[name]), sx = new Float32Array(N), cx = new Float32Array(N), sz = new Float32Array(N), cz = new Float32Array(N);
    for (const [lo, hi, rms, n, dir, spread] of BANDS[name]) for (let w = 0; w < n; w++) {
      const lam = lo * Math.pow(hi / lo, (w + r()) / n), a = dir == null ? r() * TAU : dir + (r() * 2 - 1) * spread, A = rms * Math.sqrt(2 / n), p = r() * TAU;
      let kx = Math.round(TILE / lam * Math.cos(a)); const kz = Math.round(TILE / lam * Math.sin(a)); if (!kx && !kz) kx = 1;
      for (let i = 0; i < N; i++) { const u = TAU * kx * i / N + p, t = TAU * kz * i / N; sx[i] = Math.sin(u) * A; cx[i] = Math.cos(u) * A; sz[i] = Math.sin(t); cz[i] = Math.cos(t); }
      for (let j = 0, o = 0; j < N; j++) { const a1 = cz[j], b1 = sz[j]; for (let i = 0; i < N; i++, o++) h[o] += sx[i] * a1 + cx[i] * b1; }
    }
    let s = 0; for (let o = 0; o < h.length; o++) s += h[o] * h[o];
    const low = 1.5 * Math.sqrt(s / h.length); for (let o = 0; o < h.length; o++) { const v = h[o] - low; h[o] = v > 0 ? TOP * Math.tanh(v / TOP) : v; }   // (its crests about at the drawn surface, its hollows under it: a wheel stands in the grass, never over it)
    return tables[name] = h;
  }
  // the relief's height (m) at a place, kind 0 grass or snow, 1 sand, 2 earth and gravel
  function height(p, x, z) {
    const tb = table(kindOf(p)), u = x / CELL, v = z / CELL, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, m = N - 1;
    const i0 = i & m, i1 = (i + 1) & m, j0 = (j & m) * N, j1 = ((j + 1) & m) * N;
    return (tb[j0 + i0] * (1 - fu) + tb[j0 + i1] * fu) * (1 - fv) + (tb[j1 + i0] * (1 - fu) + tb[j1 + i1] * fu) * fv;
  }

  // ---- what lies at a place of the track: out.p its kind (-1: asphalt, a kerb, paving, setts: flat), out.k how much of the relief (0 at the asphalt's edge, all of it 1.2 m on),
  // out.e how far past the road's edge and its kerb (m)
  const DUNES = new Set(['sakhir', 'lusail', 'giza']);   // (def.offSurface 'gravel' that is a sandy desert: the wind's ripples)
  function half(T, q) {
    const wa = T.wa, b = T.open ? Math.min(T.N - 1, q.a + 1) : (q.a + 1) % T.N; let w = wa ? lerp(wa[q.a], wa[b], q.t) : T.w;
    if (T.walk) { const k = T.walk[q.d > 0 ? 1 : 0]; w += lerp(k[q.a], k[b], q.t); }
    return w;
  }
  // the kerb's width at a place: where a kerb begins or ends it runs out over one sample of the track, so that the ground beside it has no step there
  const at = (T, i) => T.open ? clamp(i, 0, T.N - 1) : (i + T.N) % T.N;
  function kerb(T, q, si) {
    const K = T.kerbLR ? T.kerbLR[si] : T.curbS ? T.curbS[si] : T.curb0 || T.curb; if (!K || !T.curbW) return 0;
    return T.curbW * (K[q.a] ? 1 : Math.max(K[at(T, q.a - 1)] ? 1 - q.t : 0, K[at(T, q.a + 1)] ? q.t : 0));
  }
  // the kind of ground a surface code stands for at a place: 0 grass, 1 sand, 2 earth and gravel; -1 asphalt, a kerb, paving, setts
  function kind(T, q, code) {
    if (code === 5 || code === 6) return 2;
    if (code !== 3) return code === 2 || code === 9 ? 0 : -1;
    if (q.k >= 0) {   // (beside a side road the 'cs' physics has gravel; drawn there is what lies beside the road itself)
      const k = q.k; q.k = -1; code = T.surface(q, 'look'); q.k = k; if (code !== 3) return code === 2 || code === 9 ? 0 : 2;
    }
    const D = T.def, si = q.d > 0 ? 1 : 0; if (T.gmown && T.gmown[si][q.a]) return 0;
    const trap = T.gravW ? T.gravW[si][q.a] : ((si ? T.gravR : T.gravL) || [])[q.a];
    return D.runoffEarth || D.roadSurface === 'makadam' || (D.offSurface === 'gravel' && !trap && !T.sand && !DUNES.has(D.id)) ? 2 : 1;
  }
  // how far a place lies inside its kind of ground p, seen across the road at sample a, t of the way to the next: 0 at the border to asphalt or to another kind,
  // 1 from WIDE m on. The road's own edge, its kerb's and a side road's are not looked at (place)
  const WIDE = 1.1;
  function inside(T, q, p, a, t) {
    const oa = q.a, ot = q.t, o = q.d, sg = o < 0 ? -1 : 1; q.a = a; q.t = t;
    const lb = half(T, q) + kerb(T, q, o > 0 ? 1 : 0) + 0.02, v = Math.max(Math.abs(o), lb), is = (w) => { q.d = sg * w; return kind(T, q, T.surface(q, 'look')) === p; };
    let s = is(v) ? 1 : 0;
    for (let sd = 1; s > 0 && sd > -2; sd -= 2) {
      const end = sd > 0 ? WIDE : Math.min(WIDE, v - lb); let lo = 0, hi = 0;
      for (let n = 1; n < 3 && !hi; n++) { const w = end * n / 2; if (is(v + sd * w)) lo = w; else hi = w; }
      if (!hi) continue;
      for (let n = 0; n < 7; n++) { const m = (lo + hi) / 2; if (is(v + sd * m)) lo = m; else hi = m; }
      s = Math.min(s, lo / WIDE);
    }
    q.a = oa; q.t = ot; q.d = o; return s;
  }
  // how much of its relief the ground has at a place, so that it has no step where one kind ends and another begins: across the road over WIDE m, along it (there the
  // track's surface changes at its samples) over the last sample before
  function inner(T, q, p) {
    const a = q.a, t = q.t, b = at(T, a - 1), f = at(T, a + 1); let s = inside(T, q, p, a, t);
    if (s > 0 && b !== a) s *= lerp(inside(T, q, p, b, 1), 1, t);
    if (s > 0 && f !== a) s *= lerp(1, inside(T, q, p, f, 0), t);
    return s;
  }
  // beside or on a side road (Track.stubs): how far a place lies from the edge of its way (m, up to WIDE): straight past the corner, there as the way's half width goes (Track.stubHw:
  // the corner's arc and the step where that begins)
  function mouth(T, q) {
    const S = T.stubs[q.k], c = q.u < 0 ? 0 : 1, lt = S.lt[c], u = Math.abs(q.u), a = q.st - S.tv[c], w = T.stubHw(S, q.st, q.u), off = u > w; let m = Math.abs(u - w);
    if (a > lt + WIDE || m < 0.02) return m;
    const see = (t) => { const g = T.stubHw(S, t, q.u) - u; m = Math.min(m, Math.hypot(t - q.st, Math.max(0, off ? -g : g))); };
    for (let n = 1; n < 7; n++) { see(q.st + n * 0.2); see(q.st - n * 0.2); }
    const b = S.tv[c] + (S.th[c] < Math.PI / 2 ? lt - S.cr : lt * Math.cos(S.th[c])); see(b - 1e-6); see(b + 1e-6);
    return m;
  }
  // how much of the ground's relief the road itself has: none on asphalt, a little (LOOSE) on gravel; where a road changes from one to the other (def.surf, def.paved) it grows over
  // the gravel's first sample, so that there is no step along the road, nor beside it, where the ground goes on from the road's own share
  const LOOSE = 0.45, isLoose = (T, i) => (i = at(T, i), (T.sf ? T.sf[i] === 5 : T.def.roadSurface === 'makadam' && !(T.pavedAt && T.pavedAt[i])) && !(T.settAt && T.settAt[i]));
  const road = (T, q) => (T.sf || T.def.roadSurface === 'makadam') && isLoose(T, q.a) ? LOOSE * lerp(isLoose(T, q.a - 1) ? 1 : 0, isLoose(T, q.a + 1) ? 1 : 0, q.t) : 0;
  // (drawn: for the vertices of the drawn ground, several metres apart and often right on such a border: the relief there without inner)
  function place(T, q, out, drawn) {
    const code = T.surface(q, 'look'), p = kind(T, q, code); out.code = code; out.p = p; out.k = 0; out.r = 0; out.e = 0; if (p < 0) return out;
    const e = Math.abs(q.d) - half(T, q), o = e - kerb(T, q, q.d > 0 ? 1 : 0), r = road(T, q), full = (m) => clamp((m - 0.1) / 1.1, 0, 1); let k = e <= 0 ? 0 : full(o);
    if (k > 0 && q.k >= 0) { if (!drawn || code !== 5) k = Math.min(k, full(mouth(T, q))); if (code === 5) k *= LOOSE; }
    if (p === 0 && rolled(T)) k = drawn ? 0 : k * LAWN;   // (mown)
    const s = k > 0 && !drawn ? k * inner(T, q, p) : k;
    out.e = o; if (p === 2) out.k = r + (1 - r) * s; else { out.k = s; out.r = r * (1 - s); }
    return out;
  }

  // ---- the ground's look: one texture, its three channels the light on the three reliefs for the race's sun; a material takes them by its vertices' weights (aVz)
  let tex = null, data = null, sunK = null;
  const uni = { uVzT: { value: null }, uVzK: { value: 1 } };
  const STEEP = 3.0, DEEP = 1.5;   // (the slopes drawn steeper than they are: from the camera behind the car, 40 m off, the true ones would hardly be seen)
  function bake(sx, sy, sz) {
    data = data || new Uint8Array(N * N * 4); const l = STEEP / Math.max(sy, 0.45), m = N - 1;
    for (let p = 0; p < 3; p++) {
      const h = table(kindOf(p)); let mean = 0; for (let o = 0; o < h.length; o += 7) mean += h[o]; mean /= Math.ceil(h.length / 7);
      for (let j = 0, o = 0; j < N; j++) {
        const up = ((j - 1) & m) * N, dn = ((j + 1) & m) * N, r = j * N;
        for (let i = 0; i < N; i++, o++) {
          const gx = (h[r + ((i + 1) & m)] - h[r + ((i - 1) & m)]) / (2 * CELL), gz = (h[dn + i] - h[up + i]) / (2 * CELL);
          data[o * 4 + p] = clamp(Math.round(127.5 + 127.5 * clamp(-(gx * sx + gz * sz) * l + (h[o] - mean) * DEEP, -RANGE, RANGE) / RANGE), 0, 255);
        }
      }
    }
    for (let o = 3; o < data.length; o += 4) data[o] = 255;
  }
  // the race's light (render.js, once a frame: it bakes only when the sun or the season has changed): off the way to the sun [x, y, z], k how strongly it draws the relief
  function light(off, k) {
    uni.uVzK.value = k; const n = Math.hypot(off[0], off[1], off[2]) || 1, x = off[0] / n, y = off[1] / n, z = off[2] / n;
    if (tex && sunK && sunK[3] === winter && sunK[0] * x + sunK[1] * y + sunK[2] * z > 0.998) return;
    sunK = [x, y, z, winter]; bake(x, y, z);
    if (!tex) {
      tex = own(() => new THREE.DataTexture(data, N, N, THREE.RGBAFormat)); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapNearestFilter;
      tex.generateMipmaps = true; tex.anisotropy = 1; uni.uVzT.value = tex;
    }
    tex.needsUpdate = true;
  }
  const VH = 'attribute vec3 aVz; varying vec3 vVz; varying vec2 vVzP;\n', VB = 'vVz = aVz; vVzP = position.xz * ' + (1 / TILE).toFixed(8) + ' + ' + (0.5 / N).toFixed(8) + ';\n}';
  const FH = 'uniform sampler2D uVzT; uniform float uVzK; varying vec3 vVz; varying vec2 vVzP;\n';
  // (in a shadow the sky alone lights the ground from all sides: there the relief is softer, a quarter of what the sun makes of it; it fades out from 45 to 80 m off, where
  // it would hardly be seen and only cost time)
  const FB = 'if (gl_FragCoord.w > 0.0125 && vVz.x + vVz.y + vVz.z > 0.004) gl_FragColor.rgb *= 1.0 + uVzK * ' + RANGE.toFixed(2) + ' * min(1.0, 100.0 * gl_FragCoord.w - 1.25) * min(1.0, 0.25 + 0.55 * reflectedLight.directDiffuse.g / (reflectedLight.indirectDiffuse.g + 1e-4)) * dot(vVz, texture2D(uVzT, vVzP).rgb * 2.0 - 1.0);\n#include <fog_fragment>';
  function wrap(m) {
    if (m.userData.vzm) return; m.userData.vzm = true;
    const prev = m.onBeforeCompile, key = 'vzm|' + m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r); sh.uniforms.uVzT = uni.uVzT; sh.uniforms.uVzK = uni.uVzK;
      sh.vertexShader = VH + sh.vertexShader.replace(/\}\s*$/, VB); sh.fragmentShader = FH + sh.fragmentShader.replace('#include <fog_fragment>', FB);
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true;
  }

  // ---- the drawn ground of a new world: every opaque, near level surface beside the road gets its weights, and its triangles an index by place (top)
  let G = null;   // { T, head: Map cell -> first entry, next, tri, geo (typed, growing), n, geos: [{ p, i }] }
  const CG = 6, NEAR = 45, GC = 45, now = () => typeof performance !== 'undefined' ? performance.now() : Date.now();
  const ck = (a, b) => (a + 32768) * 65536 + b + 32768;
  function grow(g) { const f = (A, C) => { const B = new C(A.length * 2); B.set(A); return B; }; g.next = f(g.next, Int32Array); g.tri = f(g.tri, Uint32Array); g.geo = f(g.geo, Uint16Array); }
  const _q = {}, _b = {}, _o = {};
  const plane = (T, q) => T.yAt(q) + (T.bank ? T.bankAt(q.s, q.d, _b).dy : 0);
  const MIRUJE = { london: 1, koli: 1 };   // (not on the list of tracks to change, though their files carry no flag: their look stays)
  const real = (def) => !!def && !def.test && !def.pending && !MIRUJE[def.id];
  // a world with ground of its own (the driving school, the new map: Track.free, set once it is built): track.surf2 and ground2 say there what lies where, so nothing here touches it
  // (and the frozen tracks, London and Koli: all of it as it was)
  const apart = (T) => !!T.free || T.def.theme === 'sola' || !real(T.def);
  // a permanent circuit (it has a pit lane, or it is one of the two without): its grass is mown and rolled, so none of the relief is drawn there and the wheels feel a quarter of it
  const LAWN = 0.25, rolled = (T) => !!T.def.pit || T.def.id === 'nring' || T.def.id === 'sosnova';
  const groundMat = (m, sheet) => !!m && !Array.isArray(m) && (m.isMeshLambertMaterial || m.isMeshPhongMaterial || m.isMeshStandardMaterial) && (!m.transparent || sheet) && !(m.alphaTest > 0) && !(m.userData && m.userData.noVz);
  // what stands beside the road is not ground (people, steps, boards, buildings); a surface of asphalt outside the track is, but flat and hard
  const PROP = new Set(['people', 'standSteps', 'sceneThings', 'life', 'brakeBoards', 'zaslon-okvir']);
  const prop = (o) => PROP.has(o.name) || !!(o.userData && (o.userData.noVz || o.userData.crowdUV || o.userData.stand || o.userData.stavbe));
  const sheet = (o) => o.name === 'runoff-gravel' || !!(o.userData && o.userData.rob);   // (a layer with soft edges laid on the ground: gravel, a verge)
  const soft = (o) => !!(o.material.userData.grassLook || o.userData.rob || o.userData.zameti || o.name === 'zameti' || o.name === 'rob' || o.name === 'runoff-gravel');
  const paved = (m, T) => !!m.userData.asLook || (m.isMeshPhongMaterial && T.def.roadSurface !== 'makadam');
  const thin = [];   // (thin: the see-through layers over the place top() looks at: opacity 0..1, height)
  function* ground(world, T, winterOn) {
    winter = !!winterOn; G = null; if (apart(T)) return;
    // (shade: low detail draws no relief on the ground, it would cost a tenth of the picture; the wheels and the springs move there too)
    const g = { T, head: new Map(), next: new Int32Array(4096), tri: new Uint32Array(4096), geo: new Uint16Array(4096), n: 0, geos: [] };
    const cells = new Map(), look = real(T.def), shade = !(World.api && World.api.LOD && World.api.LOD.tier === 0), st = g.st = { meshes: 0, verts: 0, tris: 0, ms: 0 };
    for (let i = 0; i < T.N; i++) { const k = ck(Math.floor(T.px[i] / GC), Math.floor(T.pz[i] / GC)), L = cells.get(k); if (L) L.push(i); else cells.set(k, [i]); }
    const close = (x, z) => {   // the road's nearest sample, -1 past 45 m
      const a = Math.floor(x / GC), b = Math.floor(z / GC); let bi = -1, bd = NEAR * NEAR;
      for (let u = a - 1; u <= a + 1; u++) for (let v = b - 1; v <= b + 1; v++) { const L = cells.get(ck(u, v)); if (L) for (let n = 0; n < L.length; n++) { const i = L[n], dx = x - T.px[i], dz = z - T.pz[i], d = dx * dx + dz * dz; if (d < bd) { bd = d; bi = i; } } }
      return bi;
    };
    const list = [], seen = new Set();
    if (world.root) world.root.traverse(o => { if (o.isMesh && o.name !== 'irFar' && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry && groundMat(o.material, sheet(o)) && !prop(o) && !seen.has(o.geometry)) { seen.add(o.geometry); list.push(o); } });
    let t0 = now(); const t1 = t0;
    for (const o of list) {
      if (o.matrixAutoUpdate) o.updateMatrix(); const e = o.matrix.elements, P = o.geometry.attributes.position, Nn = o.geometry.attributes.normal;
      if (!P || !Nn || P.isInterleavedBufferAttribute || e[0] !== 1 || e[5] !== 1 || e[10] !== 1 || e[12] || e[13] || e[14]) continue;
      if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
      const bs = o.geometry.boundingSphere; if (!(bs.radius > 0)) continue;
      const pa = P.array, na = Nn.array, ps = P.itemSize, ns = Nn.itemSize, n = P.count, nq = na instanceof Float32Array ? 1 : na instanceof Int8Array ? 127 : 32767, rel = new Float32Array(n).fill(9), hard = paved(o.material, T), whole = soft(o); let w = null, any = false;
      for (let v = 0; v < n; v++) {
        if (na[v * ns + 1] < 0.6 * nq) continue;
        const x = pa[v * ps], y = pa[v * ps + 1], z = pa[v * ps + 2], hi = close(x, z); if (hi < 0) continue;
        const q = T.query(x, z, hi, _q), r = y - plane(T, q); if (!(r > -3 && r < 2)) continue;
        rel[v] = r; any = true;
        if (look && !hard) {
          const pl = place(T, q, _o, true); if (pl.p < 0) continue;
          const f = clamp((NEAR - Math.abs(q.d)) / 20, 0, 1) * (whole ? clamp((3 - Math.abs(r)) / 2, 0, 1) : clamp((0.35 - r) / 0.2, 0, 1) * clamp((1.5 + r) / 0.8, 0, 1)); if (f <= 0 || !(pl.k > 0 || pl.r > 0)) continue;   // (a mesh of paths and things in one: only what lies on the ground)
          if (!shade) continue;
          w = w || new Uint8Array(n * 4); w[v * 4 + pl.p] = Math.round(pl.k * f * 255); if (pl.r > 0) w[v * 4 + 2] = Math.round(pl.r * f * 255);
        }
        if ((v & 255) === 255 && now() - t0 > 8) { yield; t0 = now(); }
      }
      st.verts += n;
      if (!any) continue;
      if (w) { o.geometry.setAttribute('aVz', new THREE.BufferAttribute(w, 4, true)); wrap(o.material); st.meshes++; }
      // its triangles that lie close to the plane the cars drive on, by cells of 6 m
      const ix = o.geometry.index, ia = ix ? ix.array : null, m = (ix ? ix.count : n) / 3, gi = g.geos.length; let put = false;
      if (gi > 65000) continue;
      for (let t = 0; t < m; t++) {
        const a = ia ? ia[t * 3] : t * 3, b = ia ? ia[t * 3 + 1] : t * 3 + 1, c = ia ? ia[t * 3 + 2] : t * 3 + 2;
        if (rel[a] > 2 || rel[b] > 2 || rel[c] > 2 || Math.max(rel[a], rel[b], rel[c]) < -0.9 || Math.min(rel[a], rel[b], rel[c]) > 0.55) continue;
        const ax = pa[a * ps], az = pa[a * ps + 2], bx = pa[b * ps], bz = pa[b * ps + 2], cx = pa[c * ps], cz = pa[c * ps + 2];
        const x0 = Math.floor(Math.min(ax, bx, cx) / CG), x1 = Math.floor(Math.max(ax, bx, cx) / CG), z0 = Math.floor(Math.min(az, bz, cz) / CG), z1 = Math.floor(Math.max(az, bz, cz) / CG);
        if ((x1 - x0 + 1) * (z1 - z0 + 1) > 400) continue;
        for (let u = x0; u <= x1; u++) for (let v = z0; v <= z1; v++) {
          if (g.n === g.next.length) grow(g);
          const k = ck(u, v), h = g.head.get(k); g.next[g.n] = h === undefined ? -1 : h; g.tri[g.n] = t; g.geo[g.n] = gi; g.head.set(k, g.n++); put = true;
        }
        if ((t & 511) === 511 && now() - t0 > 8) { yield; t0 = now(); }
      }
      if (put) { const K = o.geometry.attributes.color, col = K && !K.isInterleavedBufferAttribute ? K : null; g.geos.push({ pa, ps, ia, hard, ca: col && col.array, cs: col ? col.itemSize : 0, thin: col && col.itemSize === 4 && o.material.transparent && o.material.vertexColors ? !col.normalized ? 1 : col.array instanceof Uint8Array ? 255 : 65535 : 0 }); }
      if (now() - t0 > 8) { yield; t0 = now(); }
    }
    g.next = g.next.slice(0, g.n); g.tri = g.tri.slice(0, g.n); g.geo = g.geo.slice(0, g.n); st.tris = g.n; st.ms = now() - t1; G = g;
    if (typeof SlediTal !== 'undefined') SlediTal.ready();   // (the tracks' mesh, js/sledi-tal.js: empty, its program ready behind the loading screen)
  }
  // the drawn ground's own height at a place, relative to y (the plane driven on there): the highest surface within -0.9 .. +0.55 m of it, null where none is drawn
  // (a layer that thins out to nothing at its rim, tinted grass or soil: it lifts a wheel as much as it is seen, by its opacity; a wheel does not climb a rim nobody sees)
  let topHard = false, topDry = false, topGx = 0, topGz = 0;   // (top: the surface it found is asphalt; it is painted earth or dry grass, not green; its slope)
  function top(T, x, z, y) {
    topHard = topDry = false; topGx = topGz = 0; if (!G || G.T !== T) return null; let i = G.head.get(ck(Math.floor(x / CG), Math.floor(z / CG))), best = null; if (i === undefined) return null; thin.length = 0;
    for (; i >= 0; i = G.next[i]) {
      const o = G.geos[G.geo[i]], t = G.tri[i] * 3, p = o.pa, s = o.ps, a = (o.ia ? o.ia[t] : t) * s, b = (o.ia ? o.ia[t + 1] : t + 1) * s, c = (o.ia ? o.ia[t + 2] : t + 2) * s;
      const ax = p[a] - x, az = p[a + 2] - z, bx = p[b] - x, bz = p[b + 2] - z, cx = p[c] - x, cz = p[c + 2] - z;
      const wa = bx * cz - cx * bz, wb = cx * az - ax * cz, wc = ax * bz - bx * az, sum = wa + wb + wc; if (sum === 0) continue;
      const e = -1e-4 * Math.abs(sum); if (sum > 0 ? wa < e || wb < e || wc < e : wa > -e || wb > -e || wc > -e) continue;
      const r = (p[a + 1] * wa + p[b + 1] * wb + p[c + 1] * wc) / sum - y;
      if (o.thin) { const q = o.ca, k = (q[a / s * 4 + 3] * wa + q[b / s * 4 + 3] * wb + q[c / s * 4 + 3] * wc) / sum / o.thin; if (k < 1) { if (r > -0.9 && r < 0.55) thin.push(k, r); continue; } }
      if (r > -0.9 && r < 0.55 && (best === null || r > best)) {
        best = r; topHard = o.hard; if (o.ca) { const q = o.ca, i0 = a / s * o.cs, i1 = b / s * o.cs, i2 = c / s * o.cs; topDry = q[i0 + 1] + q[i1 + 1] + q[i2 + 1] < 1.04 * (q[i0] + q[i1] + q[i2]); }
        topGx = ((bz - cz) * p[a + 1] + (cz - az) * p[b + 1] + (az - bz) * p[c + 1]) / sum; topGz = ((cx - bx) * p[a + 1] + (ax - cx) * p[b + 1] + (bx - ax) * p[c + 1]) / sum;
      }
    }
    if (thin.length && best !== null) { let add = 0; for (let k = 0; k < thin.length; k += 2) add = Math.max(add, thin[k] * (thin[k + 1] - best)); best += add; }
    return best;
  }

  // ---- the springs. By the kind of vehicle: [how fast it rocks (Hz), damping, up into the arch, down out of it (m)]
  const KINDS_V = { dirkalni: [3.4, 0.5, 0.028, 0.03], super: [2.3, 0.36, 0.04, 0.05], sportni: [1.9, 0.32, 0.05, 0.06], reli: [1.7, 0.3, 0.08, 0.1], teren: [1.35, 0.23, 0.11, 0.14], tovornjaki: [1.45, 0.23, 0.08, 0.1], posebni: [1.5, 0.26, 0.08, 0.1] }, ROAD = [1.7, 0.28, 0.055, 0.07];
  function params(M, deli) {
    const soft = clamp((M.sway || 1) - 1, 0, 1.5), D = deli || {}, am = clamp((D.amortizerji || 0) / 16, 0, 1), vz = clamp((D.vzmeti || 0) / 16, 0, 1), B = KINDS_V[M.cat] || ROAD;
    return { w: TAU * B[0] * (1 - 0.12 * soft) * (1 + 0.15 * vz), z: B[1] + 0.35 * am, up: B[2] * (1 + 0.5 * soft) * (1 - 0.15 * vz), dn: B[3] * (1 + 0.5 * soft) };
  }
  // what goes with the wheels inside a body's mesh: a simple car's rear wheels (render.js rearWheel), and where they show the axles, springs, links and
  // wishbones. Each vertex knows how far it goes with each wheel (aVw: front left, front right, rear left, rear right) and the car's own paint material
  // lifts it by uVw, how far each wheel lies from its place in the body: no mesh and no draw more
  const ARMS = { srsen: 1, hudournik: 1, strelica: 1, formula: 1, gozdar: 2, goljat: 3, mamut: 3, nosorogmt: 3, slonmt: 3 };   // (1: open wheels, 2: the timber buggy, 3: the high trucks on solid axles)
  // a vertex dx (m, forward), y, z off the middle of an axle L m from the car's: how far it goes with it (0 .. 1); solid: with both its wheels, not only its side's
  let solid = false;
  function arm(id, front, L, dx, y, z) {
    const kind = ARMS[id], r = Math.abs(dx), s = Math.abs(z), to = front ? -dx : dx; solid = kind === 3 || (kind === 2 && !front);
    if (kind === 1) return r < 0.15 && y > 0.12 && y < 0.9 && s > 0.4 ? clamp((s - 0.17) / 0.38, 0, 1) : 0;   // (their ends at the wheel; the springs stand part way out on the wishbone)
    if (kind === 2) {
      if (front) return r < 0.05 && y > 0.3 && y < 0.38 && s > 0.7 ? 1 : 0;
      if (r < 0.17 && y > 0.27 && y < 0.55 && s < 0.8) return 1;   // (the axle, its differential, the feet of the coil-overs and of the trailing arms)
      return Math.abs(s - 0.56) > 0.08 ? 0 : y > 0.58 && y < 0.66 && dx > 0 && dx < 0.18 ? 0.81 : y > 0.98 && y < 1.06 && dx > 0.14 && dx < 0.32 ? 0.33 : 0;   // (the coils, the lower and the upper end)
    }
    if (r < 0.36 && s < 0.76 && y > 0.6 && y < (s < 0.42 ? 1.06 : 0.95)) return 1;   // (the axle and all that sits on it: the links' and the coil-overs' feet)
    if (to > 0 && to < L && Math.abs(z - 0.12) < 0.085 && y > 0.76 && y < 0.99) return clamp(1 - (to - 0.2) / (L - 0.2), 0, 1);   // (the shaft to the transfer case)
    return id === 'goljat' && !front && y > 1.87 && y < 2 && Math.abs(Math.hypot(r - 0.283, s - 0.488) - 0.14) < 0.012 ? 1 : 0;   // (its high coils: the lower seat)
  }
  function mark(v) {
    const W = v.vzw, g = v.body.geometry, p = g.attributes.position, n = p.count, a = new Uint8Array(n * 4); let moved = 0;
    if (ARMS[W.id]) for (let i = 0; i < n; i++) {
      const x = p.getX(i), front = x > (W.x[0] + W.x[2]) / 2, X = W.x[front ? 0 : 2], z = p.getZ(i), w = arm(W.id, front, Math.abs(X), x - X, p.getY(i), z); if (!w) continue;
      const k = front ? 0 : 2, r = solid ? clamp(0.5 + z / (2 * W.z[k + 1]), 0, 1) : z > 0 ? 1 : 0; a[i * 4 + k] = Math.round(255 * w * (1 - r)); a[i * 4 + k + 1] = Math.round(255 * w * r); moved++;
    }
    for (const e of g.userData.wr || []) { const k = e.z < 0 ? 2 : 3; for (let i = e.a; i < e.b; i++) { a.fill(0, i * 4, i * 4 + 4); a[i * 4 + k] = 255; } moved += e.b - e.a; }
    g.setAttribute('aVw', new THREE.BufferAttribute(a, 4, true)); W.g = g; W.n = moved;
  }
  function fit(v, id) {   // (once, as the car's view is made: its material is not drawn yet)
    const g = v.body && v.body.geometry, m = v.body && v.body.material; if (!g || !m || !m.userData || v.vzw) return;
    const own = v.wr.length || v.wm.length ? [] : g.userData.wr || []; if (!own.length && !(ARMS[id] && v.wf.length && v.wr.length)) return;
    const u = { value: new THREE.Vector4(0, 0, 0, 0) }, ob = m.onBeforeCompile;
    m.onBeforeCompile = function (sh, r) {
      ob.call(this, sh, r); sh.uniforms.uVw = u;
      sh.vertexShader = 'attribute vec4 aVw;\nuniform vec4 uVw;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed.y += dot(aVw, uVw);');
    };
    m.defines = Object.assign({ VZW: '' }, m.defines);   // (a program of its own; the material's key stays: the glint and the dirt are known by it)
    const W = v.vzw = { id, u: u.value, g: null, n: 0, x: [0, 0, 0, 0], z: [0, 0, 0, 0] };
    for (const w of v.wf) { const k = w.position.z < 0 ? 0 : 1; W.x[k] = w.position.x; W.z[k] = w.position.z; }
    for (const e of own.length ? own : v.wr) { const q = own.length ? e : e.position, k = q.z < 0 ? 2 : 3; W.x[k] = q.x; W.z[k] = q.z; }
    mark(v);
  }
  // one frame of the four springs: b the body's height over each wheel, s its speed, g the ground under the wheel (all m, from the plane driven on); g1 the ground now
  function step(S, P, g1, dt) {
    const n = Math.max(1, Math.min(12, Math.ceil(dt * 120))), e = dt / n;
    for (let k = 0; k < 4; k++) {
      const g0 = S.g[k], gv = dt > 0 ? (g1[k] - g0) / dt : 0, gd = clamp(gv, -1, 1); let b = S.b[k], s = S.s[k];
      for (let i = 1; i <= n; i++) {
        const g = g0 + gv * e * i; s += (P.w * P.w * (g - b) + 2 * P.z * P.w * (gd - s)) * e; b += s * e;
        if (g - b > P.up) { b = g - P.up; if (s < gd) s = gd; }   // (at the bump stop: the wheel lifts the body with it)
        else if (b - g > P.dn + 0.015) { b = g + P.dn + 0.015; if (s > gd) s = gd; }   // (the wheel hangs clear of the ground: the body drops after it)
      }
      S.b[k] = b; S.s[k] = s; S.g[k] = g1[k];
    }
  }

  // ---- a car's wheels and body in this frame (render.js updateCars, after its own pose: the body's lean and dive stay as they are, this comes on top)
  const _w = [{}, {}, {}, {}], _g1 = [0, 0, 0, 0], _pl = {}, U = [0, 1, 2, 3].map(() => ({ c: null, x: 0, z: 0, p: -1, e: 0, y: 0, gx: 0, gz: 0, hard: false, dry: false }));
  function under(T, c, k, x, z, was) {   // the ground a wheel stands on at a place, from the plane driven on (was: the drawn ground it was on just before, for a gap in it)
    const q = T.query(x, z, c.wq && c.wq[k] && c.wq[k].a >= 0 ? c.wq[k].a : c.q ? c.q.a : -1, _w[k]), pl = place(T, q, _pl), code = pl.code, u = U[k];
    u.c = c; u.x = x; u.z = z; u.p = -1; u.t = 0;
    if (code === 0 || code === 7 || code === 8) return 0;
    const y = plane(T, q), found = top(T, x, z, y), t = found !== null ? found : was !== undefined ? was : code === 1 ? 0.05 : code === 4 ? 0 : (pl.p === 1 ? 0.03 : -0.05) * pl.k;
    u.p = pl.p; u.e = pl.e; u.t = t; u.y = y + t; u.gx = topGx; u.gz = topGz; u.hard = found !== null && topHard; u.dry = found !== null && topDry;
    if (code === 4) return clamp(t, -0.35, 0.2);   // (paving: up to the real height of a raised pavement)
    if (code === 1) return clamp(t, -0.06, 0.12) + 0.006 * Math.sin((q.s || 0) * TAU / 0.9);   // (a kerb: its own height and its teeth, by the place)
    return pl.p < 0 || u.hard ? t : t + pl.k * (height(pl.p, x, z) - SINK[kindOf(pl.p)]) + (pl.r > 0 ? pl.r * (height(2, x, z) - SINK.soil) : 0);
  }
  // the ground drawn under a wheel, for the tracks it leaves there (js/sledi-tal.js): what lies there (p), how far past the road's edge (e), its height (y) and slope (gx, gz)
  function spot(T, c, k, x, z) { const u = U[k]; if (u.c !== c || u.x !== x || u.z !== z) under(T, c, k, x, z); return u; }
  function state(v, c) { const P = params(c.m, c.deli), E = v.kit && v.kit.E, gap = E && E.W && E.W.gap; if (gap > 0) P.up = Math.min(P.up, Math.max(0.015, gap)); return { P, g: [0, 0, 0, 0], b: [0, 0, 0, 0], s: [0, 0, 0, 0], x: 1e9, z: 0, t: [0, 0, 0, 0], y: 0, vy: 0, air: false, on: false, mean: 0 }; }
  const base = (w) => w.userData.vy0 === undefined ? w.userData.vy0 = w.position.y : w.userData.vy0;
  function still(v) { const S = v.vz; if (!S || !S.on) { if (S) S.x = 1e9; return; } S.on = false; S.x = 1e9; S.mean = 0; for (const L of [v.wf, v.wr, v.wm]) for (const w of L) w.position.y = base(w); if (v.vzw) v.vzw.u.set(0, 0, 0, 0); }
  function car(v, c, T, x, y, z, h, dt, off) {
    if (off || !T || apart(T)) return still(v);
    const S = v.vz || (v.vz = state(v, c)), P = S.P, M = c.m;
    const ch = Math.cos(h), sh = Math.sin(h), tw = M.wid * 0.43, go = Math.hypot(x - S.x, z - S.z), jump = go > 4, air = !!c.air, hang = air ? Math.min(0, (c.roadY == null ? c.y : c.roadY) - c.y) : 0;
    const f = jump ? 1 : 1 - Math.exp(-(go + 0.02) / 0.22);
    for (let k = 0; k < 4; k++) {
      const lx = k < 2 ? M.a : -M.b, lz = k & 1 ? tw : -tw, g = under(T, c, k, x + lx * ch - lz * sh, z + lx * sh + lz * ch, jump ? undefined : S.t[k]) + hang;
      _g1[k] = S.g[k] + (g - S.g[k]) * (air ? 1 : f); S.t[k] = U[k].t;
    }
    if (jump) for (let k = 0; k < 4; k++) { S.b[k] = S.g[k] = _g1[k]; S.s[k] = 0; }
    else {
      if (S.air && !air) for (let k = 0; k < 4; k++) S.s[k] = clamp(S.vy * 0.45, -1.6, 0);   // (just down: the body goes on into its springs)
      if (air) for (let k = 0; k < 4; k++) { const b = S.b[k] * Math.exp(-dt * 6); S.b[k] = b; S.s[k] = 0; S.g[k] = _g1[k]; }   // (in the air: the springs out, the wheels hanging)
      else step(S, P, _g1, dt);
    }
    if (dt > 0) S.vy = air ? (y - S.y) / dt : 0; S.x = x; S.z = z; S.y = y; S.air = air; S.on = true;
    const rw = v.vzw, rigid = !rw && !v.wr.length && !v.wm.length, B = S.b; if (rigid) { B[2] = S.g[2]; B[3] = S.g[3]; S.s[2] = S.s[3] = 0; }   // (rear wheels nothing can move: the body's back stays on them)
    const nY = c.nvY || 0, nP = c.nvP || 0, nR = c.nvR || 0, at = (k, lx, lz) => Math.max(S.g[k], B[k] - P.dn) - (nY + nP * lx - nR * lz);
    for (const w of v.wf) { const s = w.position.z; w.position.y = base(w) + at(s < 0 ? 0 : 1, w.position.x, s); }
    for (const w of v.wr) { const s = w.position.z; w.position.y = base(w) + at(s < 0 ? 2 : 3, w.position.x, s); }
    for (const w of v.wm) { const s = w.position.z; w.position.y = base(w) + at(s < 0 ? 2 : 3, w.position.x, s); }
    const L = M.a + M.b, pitch = ((B[0] + B[1]) - (B[2] + B[3])) / 2 / L, roll = -((B[1] + B[3]) - (B[0] + B[2])) / 2 / (2 * tw), mid = (B[2] + B[3]) / 2 + pitch * M.b;
    v.bodyG.position.y += mid - nY; v.bodyG.rotation.z += pitch - nP; v.bodyG.rotation.x += roll - nR;
    if (rw) {
      if (rw.g !== v.body.geometry) mark(v);   // (a crash gave it another body)
      const b = v.bodyG, y0 = b.position.y, rz = Math.sin(b.rotation.z), rx = Math.sin(b.rotation.x), d = (k) => v.wheelOff && v.wheelOff[k] ? 0 : at(k, rw.x[k], rw.z[k]) - (y0 + rz * rw.x[k] - rx * rw.z[k]);
      rw.u.set(d(0), d(1), d(2), d(3));
    }
    S.mean = (S.g[0] + S.g[1] + S.g[2] + S.g[3]) / 4;
  }
  // how much lower or higher than the plane driven on the ground under a car lies (its soft shadow goes with it)
  const mean = (v) => v.vz && v.vz.on ? v.vz.mean : 0;

  const api = { N, TILE, KINDS, SINK, table, height, place, half, bake, light, wrap, ground, top, params, step, fit, arm, car, still, mean, under, spot, plane, uni, apart, free() { G = null; }, get G() { return G; }, get sun() { return sunK; }, get hard() { return topHard; }, get winter() { return winter; }, set winter(v) { winter = !!v; }, get data() { return data; } };
  if (typeof Render !== 'undefined' && Render.ext) Render.ext.vzmetenje = api;
  return api;
})();
