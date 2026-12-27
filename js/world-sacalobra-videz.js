/* WORLD — Sa Calobra: the look of the road's edge (docs/proge/sacalobra.md, »Videz, krog 1«), on top of the shared world of the passes
   (js/world-prelaz.js, PL_LOOK.sacalobra; its hook extra wrapped last, after every other file's). The shared builder drew the shoulder as one
   even orange-brown band with a ruler-straight edge, the verge in one olive tone, the loose patches as flat stickers with hard corners and the
   dry-stone parapet as an unbroken pale kerb that stops square. Here: no band; pale limestone grit that thins out unevenly from the asphalt,
   earth and dry straw at the wall's foot, the same patches with soft rims, the parapet's top uneven from stone to stone, its foot stained,
   its free ends stepped down, a few stones fallen from it and dry tufts at its foot. What the limestone, the reddish earth in the pockets and
   the dry-stone walls look like: docs/proge/sacalobra.md. Graphics only: where the wall stands, its line for the cars and the road's shape are
   the shared builder's. Round 3 (»Videz, krog 3«): the high retaining walls and the bare banks turned away from the sun were nearly black;
   pale limestone and a pale road throw light back on them, so their colour is lifted there, warm, and they are uneven along the road (rain's
   streaks, ochre where the earth washes through): colours only, not a vertex more. The band's draw calls pay for the soft ones (one mesh for each stretch
   of 90 sections at most; fewer rows where the road is straight and even). Round 4 (»Videz, krog 4«): the rock is the Tramuntana's grey
   limestone (weathered grey on top, paler and streaked down its faces, ochre only here and there), not peach; the ground between the
   bushes is the dry garrigue of the summer instead of a lawn, with grey ribs of bare rock down the steep slopes. Colours only again. Round 5 (»Videz, krog 5«):
   the grey stones have the grain of weathered limestone when seen close up (grain() below), the orange banks go toward the stone. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.sacalobra) return;
  const API = World.api, LK = API.PL_LOOK.sacalobra, { lerp, sstep, clamp, rng, vary, box, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const GRIT = [0.62, 0.595, 0.53], EARTH = [0.47, 0.39, 0.3], STRAW = [0.6, 0.56, 0.42], STONE = [0.6, 0.59, 0.55];
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const barAt = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  // 0..1 along the road, by its metres (k: another line of it)
  const wave = (s, k) => 0.5 + 0.26 * Math.sin(s * 0.31 + k * 2.1) + 0.15 * Math.sin(s * 0.83 + k * 4.7) + 0.09 * Math.sin(s * 2.17 + k * 1.3);
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  LK.shoulderAt = () => 0;   // (the strip beside the asphalt goes into the verge's own mesh, in the verge's colour: no orange band, its meshes saved)

  // round 4: the limestone and the ground, for everything the shared builder makes of them
  LK.noCentre = [[61, 215]];   // (phase 3: no centre line round the knot's loop, past the bridge and back to it: OpenStreetMap way 453466724, lane_markings=no)
  LK.rockCols = [[0.47, 0.475, 0.465], [0.53, 0.53, 0.51], [0.42, 0.425, 0.42], [0.53, 0.5, 0.455], [0.49, 0.48, 0.45], [0.51, 0.515, 0.505]]; LK.rock = [0.52, 0.52, 0.505];
  const GARIGA = [0.48, 0.44, 0.315], KAMEN = [0.53, 0.545, 0.55];
  const field = (x, z, k) => 0.5 + 0.25 * Math.sin(x * 0.11 + k + 1.7 * Math.sin(z * 0.07 + k)) + 0.25 * Math.sin(z * 0.13 - k + 1.7 * Math.sin(x * 0.09 - k));
  LK.gcol = (function (base) { return (x, z, A, c, dd) => {
    if (base) base(x, z, A, c, dd);
    const l = (c[0] + c[1] + c[2]) / 3, green = sstep(-0.03, 0.02, c[1] - c[0]) * sstep(0.03, 0.08, c[1] - c[2]), t = (0.6 + 0.35 * field(x, z, 2)) * green, lt = lerp(l, 0.42, 0.6 * sstep(0.45, 0.3, l)),   // (greener than dry grass: toward the garrigue, the darkest of it lighter)
      pale = Math.max(0.55 * sstep(0.04, 0.12, c[0] - c[2]) * sstep(0.42, 0.55, l), 0.72 * sstep(0.06, 0.13, c[0] - c[2]) * sstep(0.015, 0.05, c[0] - c[1]) * sstep(0.27, 0.34, (c[0] - c[1]) / Math.max(0.01, c[0] - c[2])) * sstep(0.36, 0.45, l));   // (the peach of the bare bank: toward the stone; the dry grass is yellower and stays)
    for (let q = 0; q < 3; q++) c[q] = lerp(lerp(c[q], GARIGA[q] * lt / 0.413, t), KAMEN[q] * l / 0.542, pale);
    if (dd > 3) { const sl = API.caSlope ? API.caSlope(x, z) : 0, rib = sstep(0.62, 0.86, field(x * 1.9, z * 1.9, 5)) * sstep(0.35, 0.8, sl) * sstep(3, 9, dd), k = 0.86 + 0.24 * hash(Math.round(x), Math.round(z));   // (bare rock down the slope: patches a few grid cells wide)
      for (let q = 0; q < 3; q++) c[q] = lerp(c[q], KAMEN[q] * k, rib * 0.75); } }; })(LK.gcol);

  // the rocks that stand on it (boulders, cliffs, ribs): grey and darker where the rain and the lichen lie, paler down the faces, in streaks
  // that the shared corners of the faces agree on
  const isRock = (r, g, b) => { const h = Math.max(r, g, b), l = Math.min(r, g, b); return h > 0.33 && h < 0.85 && h - l < 0.17 && r >= g - 0.02 && g >= b - 0.02; };
  function limestone(P, Nr, C, W) {
    let n = 0; for (let v = 0, m = P.length / 3; v < m; v++) { const p = v * 3, c = v * W, h = Math.max(C[c], C[c + 1], C[c + 2]);
      if (h > 0.18 && h <= 0.335 && h - Math.min(C[c], C[c + 1], C[c + 2]) < 0.08) { const f = (0.335 + 0.45 * (h - 0.18)) / h; for (let q = 0; q < 3; q++) C[c + q] *= f; }   // (the clefts of the cliffs: dark, not black)
      if (!isRock(C[c], C[c + 1], C[c + 2])) continue;
      const up = Nr[p + 1], x = P[p], y = P[p + 1], z = P[p + 2], s = hash(Math.round(x * 2), Math.round(z * 2)), k = lerp(0.9 + 0.3 * s, 0.84 + 0.14 * s, sstep(0.35, 0.85, up)) * bounce(Nr[p], up, Nr[p + 2], 1.35), w = up < 0.5 && hash(Math.round(x / 5), Math.round(z / 5)) > 0.8 ? [1.04, 0.99, 0.91] : [1, 1, 0.985];
      for (let q = 0; q < 3; q++) C[c + q] *= k * w[q]; n++; }
    return n;
  }

  // the road's section a built vertex stands on: the builder's points lie on the sections' normals, one after another
  function finder(deep = 14) {
    let last = 0; const at = (k, x, y, z) => { if (k < 0 || k >= T.N) return null; const dx = x - T.px[k], dz = z - T.pz[k];
      if (Math.abs(dx * T.tx[k] + dz * T.tz[k]) > 0.02 || Math.abs(y - T.hy[k]) > deep) return null; const o = dx * T.nx[k] + dz * T.nz[k]; return Math.abs(o) < 30 ? o : null; };
    return (x, y, z) => { for (const d of [0, 1, -1, 2, -2, 3]) { const o = at(last + d, x, y, z); if (o !== null) return [last += d, o]; }
      const n = vrNear(x, z); if (n.i < 0) return null; for (const d of [0, 1, -1]) { const o = at(n.i + d, x, y, z); if (o !== null) return [last = n.i + d, o]; } return null; };
  }
  const each = (m, f) => { const p = m.geometry.attributes.position, c = m.geometry.attributes.color, P = p.array, C = c.array, W = c.itemSize;
    for (let v = 0; v < p.count; v++) f(P, v * 3, C, v * W); c.needsUpdate = p.needsUpdate = true; };

  // how much a face turned away from the sun is lifted by the light the bright stone and road throw on it (n: its normal; 1 where the sun is on it)
  const SUN = (() => { const d = (typeof TRACK_DEFS !== 'undefined' && TRACK_DEFS.find((t) => t.id === 'sacalobra') || {}).look, o = d && d.sunOff || [-92, 80, 26], l = Math.hypot(...o); return o.map((v) => v / l); })();
  const bounce = (x, y, z, k) => lerp(k, 1, sstep(-0.05, 0.4, x * SUN[0] + y * SUN[1] + z * SUN[2]));
  const normals = (m) => { const a = m.geometry.attributes.normal; return a ? a.array : null; };

  // the retaining walls: lifted in the shade, uneven from piece to piece (every second section, so that the streaks run down the face), a darker
  // streak where the water comes over the top, ochre where the earth washes through the joints
  function walls(meshes) {
    let n = 0;
    for (const m of meshes) { const find = finder(60), Nr = normals(m); if (Nr) each(m, (P, p, C, c) => {
      const q = find(P[p], P[p + 1], P[p + 2]); if (!q) return; const [i, o] = q, y = P[p + 1] - T.hy[i]; if (y > -0.41 || Math.abs(Nr[p + 1]) > 0.7) return;
      const sd = o > 0 ? 1 : -1, h = hash(i >> 1, sd + 21), g = hash(i >> 1, sd + 27), low = sstep(-1, -5, y), k = bounce(Nr[p], Nr[p + 1], Nr[p + 2], 1.9) * (0.84 + 0.3 * h) * (g > 0.86 ? 0.74 : 1), t = g < 0.2 ? [1.08, 0.97, 0.8] : [1.03, 1, 0.94];
      for (let v = 0; v < 3; v++) C[c + v] *= k * lerp(1, t[v], 0.4 + 0.6 * low); n++; }); }
    return n;
  }

  // the verge as it is drawn, tinted: grit by the asphalt, earth and straw at the wall, and the bank below it uneven
  function verge(meshes, N3) {
    const find = finder(); let n = 0;
    for (const m of meshes) { const Nr = normals(m); each(m, (P, p, C, c) => {
      const q = find(P[p], P[p + 1], P[p + 2]); if (!q) return; const [i, o] = q, sd = o > 0 ? 1 : -1, d = Math.abs(o), bar = barAt(i, sd), s = i * T.ds, a = wave(s, sd * 3), b = N3(P[p] * 0.9, P[p + 2] * 0.9); let col = [C[c], C[c + 1], C[c + 2]];
      if (d < T.w + 0.6) col = mix(col, GRIT, 0.22 + 0.3 * a);
      else if (d < bar + 0.06) col = mix(col, a > 0.5 ? STRAW : EARTH, 0.35 + 0.35 * b);
      else { const k = (0.8 + 0.36 * b) * (Nr ? bounce(Nr[p], Nr[p + 1], Nr[p + 2], 1.7) : 1); col = mix(col, STONE, 0.3 * sstep(0.45, 0.8, wave(s * 1.7, sd + 7))).map((v) => v * k); }
      C[c] = col[0]; C[c + 1] = col[1]; C[c + 2] = col[2]; n++; }); }
    return n;
  }

  // the parapet: its top uneven, its face greyer and stained at the foot, its free ends stepped down
  function parapet(meshes) {
    const top = [new Uint8Array(T.N), new Uint8Array(T.N)], hit = [];
    for (const m of meshes) { const find = finder(); each(m, (P, p, C, c) => { const q = find(P[p], P[p + 1], P[p + 2]); if (!q) return; const [i, o] = q, sd = o > 0 ? 1 : -1, e = Math.abs(o) - barAt(i, sd), y = P[p + 1] - T.hy[i];
      if (e < -0.2 || e > 0.5 || y > 0.9) return; if (y > 0.79) { top[sd > 0 ? 1 : 0][i] = 1; hit.push([P, p, C, c, i, sd, 1, e]); } else if (Math.abs(y + 0.4) < 0.01 && e < 0) hit.push([P, p, C, c, i, sd, 0, e]); }); }
    // (how many sections to the wall's free end: 0 at it)
    const far = (i, si) => { let k = 0; for (; k < 3; k++) if (!top[si][i - k - 1] || !top[si][i + k + 1]) break; return k; }, ends = [];
    for (const [P, p, C, c, i, sd, up, e] of hit) { const si = sd > 0 ? 1 : 0, r = hash(i, sd + 5), r2 = hash(i >> 2, sd + 9), w = wave(i * T.ds, sd * 5);
      let f = up ? 0.6 + 0.2 * r + 0.08 * r2 : 0.46 + 0.14 * w; const t = up ? [1, 0.985, 0.94] : [1, 0.94, 0.83];   // (up: weathered grey, stone by stone; down: the earth's stain)
      if (up) { const k = far(i, si); P[p + 1] += k < 3 ? [-0.5, -0.3, -0.12][k] : (r - 0.55) * 0.13 - (r2 > 0.9 ? 0.16 : 0); if (e > 0.2) P[p + 1] -= 0.05 * hash(i, 31); if (r2 > 0.72) t[2] = 0.86; }
      for (let q = 0; q < 3; q++) C[c + q] *= f * t[q] * (up ? 1.12 : 1); }
    for (const si of [0, 1]) for (let i = 1; i < T.N - 1; i++) if (top[si][i] && (!top[si][i - 1] || !top[si][i + 1])) ends.push([i, si ? 1 : -1, top[si][i - 1] ? 1 : -1]);
    return { top, ends };
  }

  /* round 5 (»Videz, krog 5«): the limestone close up. Its faces were flat, one colour from corner to corner; here every grey stone of the scenery
     and of the instanced boulders gets the rock's grain from one small picture (made here, no file): R the faces (the runnels the rain cuts down
     the karst, short cracks), G the tops (pits, lichen). Laid from the world's metres, so no texture coordinates and not a vertex or a draw call
     more; its mipmaps fade it with the distance, so nothing shimmers. Only what is grey is touched (roofs, bushes and paint stay as they are) */
  let grainT = null;
  function grainTex() {
    if (grainT) return grainT;
    const n = 256, D = new Uint8Array(n * n * 4), R = rng(8815), L = Array.from({ length: 6 }, () => Float32Array.from({ length: 4096 }, () => R()));
    const vn = (q, x, y, a, b) => { const u = x / n * a, v = y / n * b, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, F = f * f * (3 - 2 * f), G = g * g * (3 - 2 * g), h = (p, r) => L[q][((r % b) * 64 + (p % a)) & 4095];   // (repeats without a seam: a, b cells across, 64 at most)
      return lerp(lerp(h(i, j), h(i + 1, j), F), lerp(h(i, j + 1), h(i + 1, j + 1), F), G); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const w = 14 * (vn(0, x, y, 5, 5) - 0.5), X = (x + w + n) % n, Y = (y + 2 * w + 2 * n) % n, fine = vn(1, x, y, 64, 64), mid = vn(2, x, y, 20, 20), big = vn(3, x, y, 7, 7);
      const run = vn(4, X, y, 24, 11), crack = 1 - sstep(0.02, 0.09, Math.abs(vn(5, X, Y, 11, 4) - 0.5)), pit = sstep(0.68, 0.86, mid);
      const face = 0.86 + 0.16 * run + 0.34 * (big - 0.5) + 0.2 * (fine - 0.5) - 0.16 * pit - 0.26 * crack * sstep(0.5, 0.72, big), top = 0.93 + 0.34 * (big - 0.5) + 0.2 * (fine - 0.5) - 0.24 * pit, o = (y * n + x) * 4;
      D[o] = clamp(face, 0, 1.25) * 204; D[o + 1] = clamp(top, 0, 1.25) * 204; D[o + 2] = 204; D[o + 3] = 255;
    }
    const t = grainT = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true;
    return t;
  }
  function grain(m) {
    if (!m || m.userData.zrno || !m.isMeshLambertMaterial || !m.vertexColors || m.map) return false; m.userData.zrno = true;
    const prev = m.onBeforeCompile, key = 'zrno|' + m.customProgramCacheKey(), tex = { value: grainTex() };
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r); sh.uniforms.zrT = tex;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 zrU;\nvarying vec2 zrK;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 zrP = vec4( transformed, 1.0 ); vec3 zrN = objectNormal; vec3 zrC = vec3( 1.0 );\n' +
        '#ifdef USE_INSTANCING\nzrP = instanceMatrix * zrP; zrN = mat3( instanceMatrix ) * zrN;\n#endif\n#ifdef USE_COLOR\nzrC = vColor.rgb;\n#endif\n' +
        'zrP = modelMatrix * zrP; zrN = abs( normalize( mat3( modelMatrix ) * zrN ) ); float zrA = max( zrC.r, max( zrC.g, zrC.b ) ), zrB = min( zrC.r, min( zrC.g, zrC.b ) );\n' +
        'zrK = vec2( ( 1.0 - smoothstep( 0.11, 0.17, zrA - zrB ) ) * ( 1.0 - smoothstep( 0.015, 0.04, zrC.g - max( zrC.r, zrC.b ) ) ) * smoothstep( 0.2, 0.32, zrA ) * ( 1.0 - smoothstep( 0.8, 0.95, zrA ) ), step( 0.72, zrN.y ) );\n' +
        'zrU = ( zrN.y > 0.72 ? zrP.xz : zrN.x > zrN.z ? zrP.zy : zrP.xy ) / 4.2; }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D zrT;\nvarying vec2 zrU;\nvarying vec2 zrK;').replace('#include <color_fragment>', '#include <color_fragment>\n' +
        '{ vec2 zrG = texture2D( zrT, zrU ).rg * 1.25, zrH = texture2D( zrT, zrU * 0.27 + 0.37 ).rg * 1.25; diffuseColor.rgb *= mix( 1.0, mix( zrG.x * ( 0.45 + 0.6 * zrH.x ), zrG.y * ( 0.4 + 0.65 * zrH.y ), zrK.y ) * 1.12, zrK.x ); }');
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true; return true;
  }

  LK.extra = (function (base) { return function (o) {
    if (!T) T = API.T; const { root, out } = o, B = API.chaseBt, grit = API.vrGritTex(), soft = [];
    if (!T || !root || !out) return base ? base.call(this, o) : undefined;
    const ground = [], stone = [];
    for (const m of root.children) if (m.isMesh && m.geometry.attributes.color && !m.geometry.index && m.material.map) { if (m.material.map === grit && !m.material.transparent) ground.push(m); else if ((out.ownTex || []).includes(m.material.map)) stone.push(m); }
    const was = B && B.mehka; if (B) B.mehka = (ctr, P, col) => { soft.push([ctr, P, col]); };
    let r; try { r = base ? base.call(this, o) : undefined; } finally { if (B) B.mehka = was || null; }
    const st = { verge: verge(ground, o.P.n6), patches: soft.length }, W = parapet(stone); st.walls = walls(stone); st.ends = W.ends.length; st.rock = 0;
    for (const g of o.scen.map.values()) st.rock += limestone(g.P, g.N, g.C, g.A ? 4 : 3);
    root.traverse((m) => { if (!m.isMesh || !m.userData.rob || m.material.transparent) return; const { position: p, normal: q, color: c } = m.geometry.attributes; if (p && q && c) { st.rock += limestone(p.array, q.array, c.array, c.itemSize); c.needsUpdate = true; } });
    const done = new Set([o.matV]); st.grain = grain(o.matV) ? 1 : 0;
    root.traverse((m) => { const q = m.isInstancedMesh && m.material; if (!q || Array.isArray(q) || done.has(q) || q.side !== THREE.FrontSide || q.transparent) return; done.add(q); if (grain(q)) st.grain++; });
    Object.assign(st, edge(o, soft, W, grit)); out.sacalobraVidez = st; return r; }; })(LK.extra);

  function edge(o, soft, W, grit) {
    const { root, out, scen, vergeAt, excluded, P } = o, N = T.N, w = T.w, SEC = 90, R = rng(45127), st = { soft: 0, rows: 0, stones: 0, tufts: 0 };
    // the bridge's deck over the lower road fades with its own materials: nothing of this stands on it
    const fade = new Uint8Array(N), tun = out.dyn && out.dyn.tunnel; if (tun) for (const c of T.cross || []) { const a = Math.round(26 / T.ds); for (let i = Math.max(0, Math.round(c.up) - a); i <= Math.min(N - 1, Math.round(c.up) + a); i++) fade[i] = 1; }
    const rb = Array.from({ length: Math.ceil(N / SEC) }, () => new API.RB(true, true)), uv = (p) => [p[0] / 3, p[2] / 3];
    const at = (i, sd, d, y) => [T.px[i] + T.nx[i] * sd * d, T.hy[i] + y, T.pz[i] + T.nz[i] * sd * d];
    const yAt = (i, sd, d) => (d <= w ? 0.026 : d < w + 0.45 ? 0.022 - 0.032 * (d - w) / 0.45 : Math.max(vergeAt(i, sd, d), -0.6) + 0.012);
    // the patches the other files lay down: the same places and tones, the rim to nothing, the tone nearer to the ground's
    // (soft as they are, five corners do for seven, of the smallest every other is enough and the ones far down the slope are not seen)
    let small = 0; for (const [c, Q7, col] of soft) {
      if (Math.max(...Q7.map((p) => Math.hypot(p[0] - c[0], p[2] - c[2]))) < 1.2 && small++ % 2) continue; const Q = Q7.length === 7 ? [0, 1, 3, 4, 6].map((q) => Q7[q]) : Q7;
      let i = vrNear(c[0], c[2]).i; if (i < 0) { let b = 1600; for (let k = 0; k < N; k += 8) { const d = (T.px[k] - c[0]) ** 2 + (T.pz[k] - c[2]) ** 2; if (d < b) { b = d; i = k; } } if (i < 0) continue; } st.soft++;
      const g = rb[Math.floor(i / SEC)], m = mix(col, API.plGCol(c[0], c[2]), 0.35), O = Q.map((p) => [c[0] + (p[0] - c[0]) * 1.2, c[1] + (p[1] - c[1]) * 1.2, c[2] + (p[2] - c[2]) * 1.2]);
      const b = g.row([c, ...O], [[...m, 0.7], ...O.map(() => [...m, 0])], [uv(c), ...O.map(uv)]), A = O[0], D = O[1], up = (A[2] - c[2]) * (D[0] - c[0]) - (A[0] - c[0]) * (D[2] - c[2]) > 0;
      for (let q = 0; q < O.length; q++) { const u = b + 1 + q, v = b + 1 + (q + 1) % O.length; up ? g.I.push(b, u, v) : g.I.push(b, v, u); }
    }
    // how far the next row may be: up to four sections where the road runs straight and even, so that neither the line nor the height is off by more than a few cm
    const next = (i, sd, end) => { let n = i + 1;
      for (let j = i + 2; j <= Math.min(i + 4, end); j++) { let ok = !fade[j];
        for (let m = i + 1; ok && m < j; m++) { const t = (m - i) / (j - i); if (fade[m] || Math.abs(lerp(barAt(i, sd), barAt(j, sd), t) - barAt(m, sd)) > 0.12) { ok = false; break; }
          for (const [f, tol] of [[0, 0.035], [0.5, 0.06], [1, 0.09]]) { const d = (k) => w + (barAt(k, sd) - w) * f, a = at(i, sd, d(i), yAt(i, sd, d(i))), b = at(j, sd, d(j), yAt(j, sd, d(j))), c = at(m, sd, d(m), yAt(m, sd, d(m)));
            if (Math.hypot(lerp(a[0], b[0], t) - c[0], lerp(a[2], b[2], t) - c[2]) > tol || Math.abs(lerp(a[1], b[1], t) - c[1]) > 0.012) { ok = false; break; } } }
        if (!ok) break; n = j; }
      return n; };
    // the grit along the asphalt and the earth at the wall's foot
    for (const sd of [-1, 1]) for (let k0 = 0; k0 < N - 1; k0 += SEC) {
      const g = rb[k0 / SEC]; let last = -1, prev = null;
      for (let i = k0; i <= Math.min(k0 + SEC, N - 1);) {
        const bar = barAt(i, sd), s = i * T.ds, a = wave(s, sd * 2 + 1), b = wave(s * 1.31, sd * 2 + 6), room = bar - w; if (fade[i] || room < 0.5) { last = -1; i++; continue; }
        let soft = 1; for (let q = 1; q < 4; q++) if (fade[i - q] || fade[i + q]) { soft = (q - 1) / 3; break; }
        const e = [w - 0.27, w + 0.03 + 0.12 * a, Math.min(w + 0.4 + 0.4 * b, w + room * 0.45), Math.min(w + 0.95 + 1.1 * a, bar - 0.12)]; e.push(Math.max(e[3], bar - 0.45 - 0.8 * b), bar - 0.05);
        const wall = W.top[sd > 0 ? 1 : 0][i], cg = GRIT.map((v) => v * (0.92 + 0.14 * b)), ce = mix(EARTH, STRAW, sstep(0.35, 0.7, wave(s * 0.6, sd + 11))), al = [0, 0.52 + 0.3 * b, 0.4 + 0.3 * a, 0, 0, wall ? 0.8 : 0.35];
        const pts = e.map((d) => at(i, sd, d, yAt(i, sd, d))), row = g.row(pts, pts.map((_, q) => [...(q < 4 ? cg : q === 5 && wall ? ce.map((v) => v * 0.72) : ce), al[q] * soft]), pts.map(uv));
        // (inside the tightest hairpins the sections cross before they reach the wall: no piece there, it would face down)
        const on = (q) => (pts[q][0] - prev[q][0]) * T.tx[i] + (pts[q][2] - prev[q][2]) * T.tz[i] > 0.01;
        if (last >= 0) for (const q of [0, 1, 2, 4]) if (on(q) && on(q + 1)) sd > 0 ? g.link(last, row, q, q + 1) : flip(g, last, row, q);
        last = row; prev = pts; st.rows++; if (i >= Math.min(k0 + SEC, N - 1)) break; i = next(i, sd, Math.min(k0 + SEC, N - 1));
      }
    }
    const mat = new THREE.MeshLambertMaterial({ map: grit, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), grp = new THREE.Group();
    for (const g of rb) if (!g.empty) { const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.renderOrder = 1; m.matrixAutoUpdate = false; m.name = 'robVidez'; m.userData.rob = m.userData.lj = true; grp.add(m); }
    root.add(grp); st.meshes = grp.children.length;
    // at the wall's foot: stones fallen from it, the dry tufts; the rubble where it ends
    const put = (i, sd, d, along, sz) => { const p = at(i, sd, d, 0), x = p[0] + T.tx[i] * along, z = p[2] + T.tz[i] * along; if (excluded(x, z)) return; const y = T.hy[i] + yAt(i, sd, d), k = 0.86 + 0.24 * R();
      box(scen.get(x, z), x, y - sz * 0.22, z, sz * (1 + 0.5 * R()), sz * (0.55 + 0.3 * R()), sz * 0.85, R() * 3.1, STONE.map((v) => v * k), null, true); st.stones++; };
    for (let i = 4; i < N - 4; i++) for (const sd of [-1, 1]) { const q = R(), v = R(), bar = barAt(i, sd); if (!W.top[sd > 0 ? 1 : 0][i] || fade[i] || bar - w < 1.4) continue;
      if (q < 0.055) put(i, sd, bar - 0.28 - 0.5 * v * v, v, 0.13 + 0.16 * R());
      else if (q > 0.9) { const p = at(i, sd, bar - 0.2 - 0.25 * v, 0); if (!excluded(p[0], p[2])) { tuft(scen.get(p[0], p[2]), p[0], T.hy[i] + yAt(i, sd, bar - 0.3), p[2], 0.2 + 0.14 * v, 0.26 + 0.24 * R(), vary(v < 0.6 ? [0.62, 0.57, 0.4] : [0.42, 0.44, 0.27], R, 0.03), R); st.tufts++; } } }
    for (const [i, sd, dir] of W.ends) if (!fade[i]) for (let k = 0; k < 5; k++) put(i, sd, barAt(i, sd) + 0.05 + (R() - 0.5) * 0.5, dir * (0.2 + 1.5 * R()), 0.18 + 0.2 * R());
    return st;
  }
  // a dry tuft: narrow blades leaning out of one foot, dark there and pale at the tips
  const tuft = (g, x, y, z, w, h, col, R) => { const n = 5, a0 = R() * 6.28, lo = [col[0] * 0.55, col[1] * 0.58, col[2] * 0.55];
    for (let q = 0; q < n; q++) { const a = a0 + q * 6.28 / n + (R() - 0.5) * 0.7, c = Math.cos(a), t = Math.sin(a), l = w * (0.7 + 0.6 * R()), k = h * (0.65 + 0.45 * R()), b = 0.055;
      g.triUp([x - t * b, y - 0.03, z + c * b], [x + t * b, y - 0.03, z - c * b], [x + c * l, y + k, z + t * l], [lo, lo, col]); } };
  const flip = (g, r0, r1, k) => { const a = r0 + k, b = a + 1, c = r1 + k + 1, d = r1 + k; g.I.push(a, d, b, b, d, c); };
})();
