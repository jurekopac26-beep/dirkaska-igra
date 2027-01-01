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
   the grey stones have the grain of weathered limestone when seen close up (grain() below), the orange banks go toward the stone. Round 7 (»Videz, krog 7«): the steep ground is limestone in its
   beds (beds(), one picture made here), the straw pyramids of the verge are blades of grass (clumps(), sop()), the tussocks of càrritx too, the low
   cushions have leaves (grm()); as many triangles as before or fewer. Round 8 (»Videz, krog 8«, against open photographs of the road): no regular beds but
   broken, rounded karst with clefts, runnels and scrub in them (bedTex()), stones and red earth on the gentle ground, the retaining walls and the
   parapet of irregular grey rubble (rubbleTex()), the shoulder of pale grey grit, the bushes and trees dark olive with leaves (grain()).
   Round 9 (»Videz, krog 9 (29. 12. 2026)«): the far views' depth behind the near world (behind()), the steel shelves of the poles over a drop on legs
   down to the ground (legs()), the low START panels level (level()). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.sacalobra) return;
  const API = World.api, LK = API.PL_LOOK.sacalobra, { lerp, sstep, clamp, rng, vary, box, vrNear } = API;
  let T; API.sync.push((other) => { ({ T } = API); if (other) { for (const t of [grainT, rubblePic, bedPic]) if (t) t.dispose(); grainT = rubblePic = bedPic = null; } });   // (the three pictures below: let go once another track is built)

  const GRIT = [0.585, 0.585, 0.57], EARTH = [0.46, 0.39, 0.31], STRAW = [0.55, 0.52, 0.42], STONE = [0.6, 0.59, 0.55];
  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
  const barAt = (i, sd) => (sd > 0 ? T.br[i] : T.bl[i]);
  // 0..1 along the road, by its metres (k: another line of it)
  const wave = (s, k) => 0.5 + 0.26 * Math.sin(s * 0.31 + k * 2.1) + 0.15 * Math.sin(s * 0.83 + k * 4.7) + 0.09 * Math.sin(s * 2.17 + k * 1.3);
  const hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  LK.shoulderAt = () => 0;   // (the strip beside the asphalt goes into the verge's own mesh, in the verge's colour: no orange band, its meshes saved)

  // round 4: the limestone and the ground, for everything the shared builder makes of them
  LK.noCentre = [[61, 215]];   // (phase 3: no centre line round the knot's loop, past the bridge and back to it: OpenStreetMap way 453466724, lane_markings=no)
  LK.rockCols = [[0.47, 0.475, 0.465], [0.53, 0.53, 0.51], [0.42, 0.425, 0.42], [0.53, 0.5, 0.455], [0.49, 0.48, 0.45], [0.51, 0.515, 0.505]]; LK.rock = [0.52, 0.52, 0.505];
  const GARIGA = [0.46, 0.43, 0.33], KAMEN = [0.53, 0.545, 0.55];
  const field = (x, z, k) => 0.5 + 0.25 * Math.sin(x * 0.11 + k + 1.7 * Math.sin(z * 0.07 + k)) + 0.25 * Math.sin(z * 0.13 - k + 1.7 * Math.sin(x * 0.09 - k));
  LK.rockWarm = [0.63, 0.575, 0.51];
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
      const up = Nr[p + 1], x = P[p], y = P[p + 1], z = P[p + 2], s = hash(Math.round(x * 2), Math.round(z * 2)), k = lerp(0.9 + 0.3 * s, 0.84 + 0.14 * s, sstep(0.35, 0.85, up)) * bounce(Nr[p], up, Nr[p + 2], 1.35), w = up < 0.5 && hash(Math.round(x / 5), Math.round(z / 5)) > 0.8 ? [1.02, 0.99, 0.94] : [0.99, 1, 1.005], g = (C[c] + C[c + 1] + C[c + 2]) / 3, warm = 0.6 * sstep(0.05, 0.11, C[c] - C[c + 2]);   // (warm: the peach of the shared rock colours, most of it out)
      for (let q = 0; q < 3; q++) C[c + q] = lerp(C[c + q], g, warm) * k * w[q]; n++; }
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
      const sd = o > 0 ? 1 : -1, h = hash(i >> 1, sd + 21), g = hash(i >> 1, sd + 27), low = sstep(-1, -5, y), k = bounce(Nr[p], Nr[p + 1], Nr[p + 2], 1.9) * (0.84 + 0.3 * h) * (g > 0.86 ? 0.74 : 1), t = g < 0.14 ? [1.06, 0.98, 0.86] : [1, 1, 0.985];
      for (let v = 0; v < 3; v++) C[c + v] *= k * lerp(1, t[v], 0.4 + 0.6 * low); n++; }); }
    return n;
  }

  // the verge as it is drawn, tinted: grit by the asphalt, earth and straw at the wall, and the bank below it uneven
  function verge(meshes, N3) {
    const find = finder(); let n = 0;
    for (const m of meshes) { const Nr = normals(m); each(m, (P, p, C, c) => {
      const q = find(P[p], P[p + 1], P[p + 2]); if (!q) return; const [i, o] = q, sd = o > 0 ? 1 : -1, d = Math.abs(o), bar = barAt(i, sd), s = i * T.ds, a = wave(s, sd * 3), b = N3(P[p] * 0.9, P[p + 2] * 0.9); let col = [C[c], C[c + 1], C[c + 2]];
      if (d < T.w + 0.6) col = mix(col, GRIT, 0.6 + 0.2 * a);
      else if (d < bar + 0.06) col = mix(col, mix(GRIT, a > 0.5 ? STRAW : EARTH, (0.25 + 0.45 * b) * sstep(bar - 2.4, bar - 0.4, d)), 0.6 + 0.2 * b);   // (grit right to the wall, a little earth or straw only at its foot)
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
      let f = up ? 0.66 + 0.09 * r + 0.06 * r2 : 0.5 + 0.12 * w; const t = up ? [0.985, 1, 1.01] : [1, 0.97, 0.91];   // (up: weathered grey, stone by stone; down: the earth's stain)
      if (up) { const k = far(i, si); P[p + 1] += k < 3 ? [-0.5, -0.3, -0.12][k] : (r - 0.55) * 0.13 - (r2 > 0.9 ? 0.16 : 0); if (e > 0.2) P[p + 1] -= 0.05 * hash(i, 31); if (r2 > 0.8) t[2] = 0.94; }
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
    const n = 256, D = new Uint8Array(n * n * 4), R = rng(8815), blk = stones(5, 4, rng(8816), 0.9), L = Array.from({ length: 6 }, () => Float32Array.from({ length: 4096 }, () => R()));
    const vn = (q, x, y, a, b) => { const u = x / n * a, v = y / n * b, i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j, F = f * f * (3 - 2 * f), G = g * g * (3 - 2 * g), h = (p, r) => L[q][((r % b) * 64 + (p % a)) & 4095];   // (repeats without a seam: a, b cells across, 64 at most)
      return lerp(lerp(h(i, j), h(i + 1, j), F), lerp(h(i, j + 1), h(i + 1, j + 1), F), G); };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const w = 14 * (vn(0, x, y, 5, 5) - 0.5), X = (x + w + n) % n, Y = (y + 2 * w + 2 * n) % n, fine = vn(1, x, y, 64, 64), mid = vn(2, x, y, 20, 20), big = vn(3, x, y, 7, 7);
      const run = vn(4, X, y, 24, 11), crack = 1 - sstep(0.02, 0.09, Math.abs(vn(5, X, Y, 11, 4) - 0.5)), pit = sstep(0.68, 0.86, mid), K = blk(x / n + 0.09 * (vn(2, x, y, 9, 9) - 0.5) + 0.03 * (mid - 0.5), y / n + 0.09 * (vn(4, x, y, 9, 9) - 0.5) + 0.03 * (vn(0, x, y, 20, 20) - 0.5), 1), cleft = 0.42 * (1 - sstep(0.02, 0.06 + 0.12 * mid, K.d)) * sstep(0.3, 0.55, vn(1, x, y, 6, 6));
      const face = 0.93 + 0.16 * run + 0.34 * (big - 0.5) + 0.2 * (fine - 0.5) - 0.16 * pit - 0.26 * crack * sstep(0.5, 0.72, big) - cleft + 0.13 * clamp(K.v * 1.3, -0.6, 0.6), top = 0.93 + 0.34 * (big - 0.5) + 0.2 * (fine - 0.5) - 0.24 * pit, o = (y * n + x) * 4;
      D[o] = clamp(face, 0, 1.25) * 204; D[o + 1] = clamp(top, 0, 1.25) * 204; D[o + 2] = 255 * clamp(0.5 + 0.5 * (vn(5, x, y, 64, 64) - 0.5) + 0.8 * (vn(0, x, y, 30, 30) - 0.5) + 0.9 * (vn(1, x, y, 15, 15) - 0.5), 0, 1); D[o + 3] = 255;   // (B: leaves, for the bushes and crowns)
    }
    const t = grainT = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 2; t.needsUpdate = true;
    return t;
  }
  function grain(m, crowns) {   // (crowns: the instanced trees' and bushes' materials: their outline broken into leaves too)
    if (!m || m.userData.zrno || !m.isMeshLambertMaterial || !m.vertexColors || m.map) return false; m.userData.zrno = true;
    const prev = m.onBeforeCompile, key = 'zrno|' + (crowns ? 'k|' : '') + m.customProgramCacheKey(), tex = { value: grainTex() };
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r); sh.uniforms.zrT = tex;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 zrU;\nvarying vec4 zrK;' + (crowns ? '\nvarying vec3 zrV;\nvarying vec3 zrM;' : '')).replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 zrP = vec4( transformed, 1.0 ); vec3 zrN = objectNormal; vec3 zrC = vec3( 1.0 );\n' +
        '#ifdef USE_INSTANCING\nzrP = instanceMatrix * zrP; zrN = mat3( instanceMatrix ) * zrN;\n#endif\n#ifdef USE_COLOR\nzrC = vColor.rgb;\n#endif\n' +
        'zrP = modelMatrix * zrP; zrN = abs( normalize( mat3( modelMatrix ) * zrN ) ); float zrA = max( zrC.r, max( zrC.g, zrC.b ) ), zrB = min( zrC.r, min( zrC.g, zrC.b ) );\n' +
        'zrK = vec4( ( 1.0 - smoothstep( 0.11, 0.17, zrA - zrB ) ) * ( 1.0 - smoothstep( 0.015, 0.04, zrC.g - max( zrC.r, zrC.b ) ) ) * smoothstep( 0.2, 0.32, zrA ) * ( 1.0 - smoothstep( 0.8, 0.95, zrA ) ), step( 0.72, zrN.y ), smoothstep( 0.012, 0.045, zrC.g - max( zrC.r, zrC.b ) ) * ( 1.0 - smoothstep( 0.42, 0.55, zrC.g ) ), 0.0 );\n' +
        (crowns ? 'zrK.w = ( 1.0 - smoothstep( 0.05, 0.75, abs( dot( normalize( transformedNormal ), normalize( mvPosition.xyz ) ) ) ) ) * ( 1.0 - smoothstep( 35.0, 80.0, -mvPosition.z ) );\n' : '') + '\n' +
        'zrU = ( zrN.y > 0.72 ? zrP.xz : zrN.x > zrN.z ? zrP.zy : zrP.xy ) / 4.2;' + (crowns ? ' zrV = zrP.xyz / 4.2; zrM = zrN;' : '') + ' }');   // (the crowns are round: which way the picture lies is chosen in the pixel, between two corners it would smear into one tone)
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D zrT;\nvarying vec2 zrU;\nvarying vec4 zrK;' + (crowns ? '\nvarying vec3 zrV;\nvarying vec3 zrM;' : '')).replace('#include <color_fragment>', '#include <color_fragment>\n' +
        '{ vec2 zrQ = ' + (crowns ? 'zrM.y > 0.72 ? zrV.xz : zrM.x > zrM.z ? zrV.zy : zrV.xy' : 'zrU') + ';\nvec3 zrG = texture2D( zrT, zrQ ).rgb * 1.25, zrH = texture2D( zrT, zrQ * 0.27 + 0.37 ).rgb * 1.25;\n' + (crowns ? 'if ( zrK.z * zrK.w > zrG.z * 1.05 + 0.1 ) discard;\n' : '') +
        // (the green: dark olive, light leaves over dark hollows)
        'float zrO = dot( diffuseColor.rgb, vec3( 0.35, 0.55, 0.1 ) ); diffuseColor.rgb = mix( diffuseColor.rgb, mix( diffuseColor.rgb, vec3( 1.02, 1.0, 0.68 ) * zrO, 0.78 ) * ( 0.05 + 1.0 * zrG.z + 0.6 * zrH.z ), zrK.z );\n' +
        'diffuseColor.rgb *= mix( 1.0, mix( zrG.x * ( 0.27 + 0.8 * zrH.x ), zrG.y * ( 0.4 + 0.65 * zrH.y ), zrK.y ) * 1.12, zrK.x ); }');
      // (round 9: the far plants the valley's ground used to cover. In a triangle smaller than a pixel the light and the haze are read outside it: coloured specks)
      if (crowns) sh.fragmentShader = sh.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb = clamp( gl_FragColor.rgb, 0.0, 1.0 );\n#ifdef USE_FOG\nvec4 zrF = clamp( hzV, 0.0, 1.0 );\n#define hzV zrF\n#endif\n#include <fog_fragment>');
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true; return true;
  }

  // a picture of n x n (or W x H) stones: the nearest and second nearest of nx * ny points strewn over the tile (it repeats without a seam);
  // d: how far a point is from the joint, id: the stone's number, u, v: where in the stone (from its middle)
  function stones(nx, ny, R, jit = 0.8) {
    const px = [], py = []; for (let k = 0; k < nx * ny; k++) { px.push((k % nx) + 0.5 + jit * (R() - 0.5) + ((k / nx | 0) % 2) * 0.5); py.push((k / nx | 0) + 0.5 + jit * (R() - 0.5)); }
    const o = { d: 0, id: 0, u: 0, v: 0 };
    return (U, V, asp = 1) => { const X = U * nx, Y = V * ny, i = Math.floor(X), j = Math.floor(Y); let a = 99, b = 99;
      for (let q = j - 1; q <= j + 1; q++) for (let p = i - 2; p <= i + 1; p++) { const m = ((p % nx) + nx) % nx, n = ((q % ny) + ny) % ny, k = n * nx + m, dx = (X - (px[k] + p - m)) * asp, dy = Y - (py[k] + q - n), d = Math.sqrt(dx * dx + dy * dy);
        if (d < a) { b = a; a = d; o.id = k; o.u = dx; o.v = dy; } else if (d < b) b = d; }
      o.d = b - a; return o; };
  }
  // noise that repeats over the tile: cx, cy cells (64 at most)
  const noise = (seed) => { const R = rng(seed), L = Float32Array.from({ length: 4096 }, () => R()); return (u, v, cx, cy) => { const x = (u - Math.floor(u)) * cx, y = (v - Math.floor(v)) * cy, i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, F = f * f * (3 - 2 * f), G = g * g * (3 - 2 * g), h = (p, q) => L[(q % cy) * 64 + (p % cx)]; return lerp(lerp(h(i, j), h(i + 1, j), F), lerp(h(i, j + 1), h(i + 1, j + 1), F), G); }; };
  const picture = (D, W, H) => { const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; };

  /* round 8: the dry-stone walls. The shared masonry's courses with thick black joints read as bricks; the photographs show irregular grey and
     brown-grey rubble fitted close, the joints thin. One picture on the same 3.5 m, in the same material */
  let rubblePic = null;
  function rubbleTex() {
    if (rubblePic) return rubblePic; const S = 256, D = new Uint8Array(S * S * 4), R = rng(3318), big = stones(8, 11, R, 0.85), n = noise(77), n2 = noise(78), tone = Array.from({ length: 88 }, () => [0.8 + 0.34 * R(), R()]);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const u = x / S, v = y / S, w = 0.014 * (n(u, v, 24, 24) - 0.5), q = big(u + w, v - w, 1), [t, h] = tone[q.id], fine = n2(u, v, 64, 64), mid = n(u, v, 16, 16);
      const j = 1 - sstep(0.03, 0.15, q.d + 0.05 * (fine - 0.5)), l = t * (0.86 + 0.2 * fine + 0.14 * mid) * (1 + 0.17 * clamp(q.v * 1.4, -0.6, 0.6)) * (1 - 0.5 * j), k = (y * S + x) * 4, c = h > 0.78 ? [1.05, 0.98, 0.87] : h < 0.25 ? [0.97, 1, 1.03] : [1.01, 1, 0.965];
      for (let e = 0; e < 3; e++) D[k + e] = clamp(142 * l * c[e], 0, 255); D[k + 3] = 255; }
    rubblePic = picture(D, S, S); rubblePic.anisotropy = 4; return rubblePic;
  }

  /* rounds 7 and 8: the steep ground between the legs was one smooth grey sheet, then beds as regular as stairs. The photographs show broken,
     rounded blocks of grey limestone, dark clefts between them, runnels the rain cut down their faces, scrub and earth in the hollows; on
     gentler ground single stones and red earth among the bushes. Laid on by the terrain tiles' own material (tMat: made for this world alone)
     from the world's metres; not a vertex or a draw call more. Worked out once, into one picture that repeats every 32 m along and 13.6 m up (for
     every pixel it cost a fifth of the frame): R the rock's light and dark, G the ground's own colour left in the hollows, B the scrub, A the
     single stones of the gentle ground. Its mipmaps and the fading with the distance keep it from shimmering */
  let bedPic = null;
  function bedTex() {
    if (bedPic) return bedPic;
    const W = 512, H = 256, D = new Uint8Array(W * H * 4), R = rng(5521), n = [1, 2, 3, 4].map((k) => noise(900 + k)), big = stones(8, 4, R, 0.95), small = stones(26, 11, R, 0.95), loose = stones(28, 14, R, 0.95);
    const tone = (m) => Array.from({ length: m }, () => [R(), R(), R()]), tb = tone(32), ts = tone(286), tl = tone(392), R2 = Float32Array.from({ length: W * H }, () => R()); let sum = 0;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = x / W, v = y / H, wx = n[0](u, v, 14, 6) - 0.5 + 0.6 * (n[1](u, v, 56, 24) - 0.5), wy = n[1](u, v, 14, 6) - 0.5 + 0.6 * (n[0](u, v, 56, 24) - 0.5), fine = R2[y * W + x] * 0.45 + 0.55 * n[2](u, v, 64, 64), mid = n[3](u, v, 40, 16), wide = n[2](u, v, 7, 4);
      let q = big(u + 0.05 * wx, v + 0.12 * wy, 1.1); const B = tb[q.id], up = clamp(q.v * 1.3, -0.7, 0.7), side = clamp(q.u, -0.7, 0.7) * (B[1] - 0.5) * 0.7, cb = (1 - sstep(0.02, 0.05 + 0.2 * mid, q.d)) * sstep(0.22, 0.6, wide + 0.3 * (B[2] - 0.5) + 0.12);
      q = small(u + 0.012 * wx, v + 0.04 * wy, 1.1); const S = ts[q.id], us = clamp(q.v * 1.2, -0.6, 0.6), cs = (1 - sstep(0.02, 0.16, q.d)) * sstep(0.42, 0.7, mid * 0.6 + wide * 0.4 + 0.25 * (S[2] - 0.5));
      const run = n[3](u + 0.006 * wx, v, 48, 3), rill = sstep(0.55, 0.2, run) * sstep(0.35, 0.65, n[0](u, v, 10, 5));
      const l = (0.97 + 0.2 * (B[0] - 0.5) + 0.2 * (S[0] - 0.5) * sstep(0.3, 0.6, mid) + 0.3 * up + side + 0.15 * us + 0.42 * (fine - 0.5) + 0.26 * (mid - 0.5)) * (1 - 0.24 * rill) * (1 - 0.6 * cb) * (1 - 0.42 * cs) * 1.16, k = (y * W + x) * 4;
      q = loose(u + 0.008 * wx, v + 0.03 * wy, 1.05); const L = tl[q.id]; sum += clamp(l, 0.12, 1.59);
      D[k] = clamp(l * 160, 20, 255); D[k + 1] = 255 * sstep(0.45, 0.75, 0.55 * wide + 0.45 * n[1](u, v, 20, 9) + 0.16 * up + 0.1 * cb);
      D[k + 2] = 255 * sstep(0.6, 0.74, 0.5 * n[0](u, v, 54, 23) + 0.26 * n[3](u, v, 13, 6) + 0.24 * fine + 0.1 * cb + 0.06 * cs); D[k + 3] = 255 * sstep(0.12, 0.3, q.d - (L[0] < 0.2 + 0.35 * sstep(0.45, 0.75, wide) ? 0 : 9) + 0.2 * (fine - 0.5));
    }
    const t = bedPic = picture(D, W, H); t.mean = sum / (W * H); return t;
  }
  function beds(m, tla) {   // (tla: gentle ground too, with its single stones and red earth; not the verge's material, the shoulder is gravel)
    if (!m || m.userData.plasti || !m.isMeshLambertMaterial || !m.map) return false; m.userData.plasti = true;
    const prev = m.onBeforeCompile, key = 'plasti|' + (tla ? 't|' : '') + m.customProgramCacheKey(), pic = bedTex(), tex = { value: pic };
    m.onBeforeCompile = (sh, r) => {
      prev.call(m, sh, r); sh.uniforms.plT = tex;
      // plP: along x, along z, up (they dip and swell), and how near; plN: which way it faces, how much of a rock it is, how much stays on the ledges
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 plP;\nvarying vec4 plN;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec3 p = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz, n = normalize( mat3( modelMatrix ) * objectNormal );'
        + ' plP = vec4( p.x / 32.0, p.z / 32.0, p.y / 13.6 + 0.03 * sin( 0.13 * ( p.x + p.z ) ), 0.4 + 0.6 * ( 1.0 - smoothstep( 60.0, 190.0, -mvPosition.z ) ) );'
        + ' plN = vec4( abs( n.x ), abs( n.z ), n.y, 0.8 * smoothstep( 0.45, 0.75, n.y ) ); }');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D plT;\nvarying vec4 plP;\nvarying vec4 plN;').replace('#include <color_fragment>', '#include <color_fragment>\n' + [
        '{ float plF = step( 0.75, plN.z ); vec4 plA = texture2D( plT, mix( vec2( plN.x > plN.y ? plP.y : plP.x, plP.z ), vec2( plP.x, plP.y * 2.353 ), plF ) );',
        '  float plG = dot( diffuseColor.rgb, vec3( 0.333 ) ), plM = ' + pic.mean.toFixed(3) + ';',
        '  vec3 plR = mix( diffuseColor.rgb, vec3( 1.095, 1.1, 1.1 ) * plG, 0.82 ) * mix( plM, plA.r * 1.594, plP.w );',
        '  plR = mix( mix( plR, diffuseColor.rgb * 1.02, plN.w * plA.g ), vec3( 0.55, 0.55, 0.38 ) * plG, 0.72 * plA.b * plP.w );',   // (the scrub in the clefts)
        tla ? '  vec3 plE = mix( mix( diffuseColor.rgb, vec3( 1.12, 0.93, 0.7 ) * plG, 0.55 * ( 1.0 - plA.g ) * plA.r ), vec3( 0.56, 0.57, 0.36 ) * plG, 0.6 * plA.b * plP.w ); plE = mix( plE, vec3( 1.0, 1.01, 1.0 ) * plG * ( 0.62 + 0.75 * plA.r ), 0.85 * plA.a * plP.w );' : '  vec3 plE = diffuseColor.rgb;',
        '  diffuseColor.rgb = mix( plE, plR, 1.0 - smoothstep( 0.72, 0.9, plN.z ) ); }'].join('\n'));   // (from about 26 degrees on, all of it from 44)
    };
    m.customProgramCacheKey = () => key; m.needsUpdate = true; return true;
  }

  // the tussock of càrritx was two jagged cones; the same triangles as blades leaning out of one foot, grey-green there and straw at the tips
  function carritx(g) {
    if (!g || g.userData.sopi || !g.attributes.color) return false; g.userData.sopi = true; const p = g.attributes.position, c = g.attributes.color, q = g.attributes.normal, R = rng(7707), n = Math.floor(p.count / 3);
    for (let t = 0; t < n; t++) { const a = t * 2.39996 + (R() - 0.5) * 0.5, inner = t % 3 === 0, l = inner ? 0.16 + 0.14 * R() : 0.34 + 0.2 * R(), h = inner ? 0.8 + 0.25 * R() : 0.42 + 0.34 * R(), b = 0.075, x = Math.cos(a), z = Math.sin(a), k = 0.86 + 0.24 * R();
      const V = [[-z * b, -0.06, x * b], [x * l, h, z * l], [z * b, -0.06, -x * b]], u = [h * x * -0.3, 0.9, h * z * -0.3], len = Math.hypot(...u);
      for (let v = 0; v < 3; v++) { const w = t * 3 + v, col = v === 1 ? [0.7 * k, 0.64 * k, 0.44 * k] : [0.33 * k, 0.35 * k, 0.21 * k]; p.setXYZ(w, ...V[v]); if (q) q.setXYZ(w, u[0] / len, u[1] / len, u[2] / len); c.setX(w, col[0]); c.setY(w, col[1]); c.setZ(w, col[2]); } }
    p.needsUpdate = c.needsUpdate = true; if (q) q.needsUpdate = true; return true;
  }
  /* the clumps of tall grass on the verge (js/world-realizem8.js) were five-sided cones in the scenery's own chunks, olive pyramids with a shadow.
     Found by their straw apex and turned into five blades out of the same foot, triangle for triangle */
  const TIP = [0.62, 0.6, 0.42];
  function clumps(g) {
    const { P, N, C } = g, W = g.A ? 4 : 3; let n = 0; const tip = (v) => TIP.every((t, q) => Math.abs(C[v * W + q] - t) < 1e-4);
    for (let v = 0, m = P.length / 3; v + 15 <= m; v += 3) {
      let a = -1; for (let q = 0; q < 3; q++) if (tip(v + q)) a = v + q; if (a < 0) continue;
      let k = 1; for (; k < 5; k++) { let same = false; for (let q = 0; q < 3; q++) if (tip(v + 3 * k + q) && [0, 1, 2].every((u) => Math.abs(P[(v + 3 * k + q) * 3 + u] - P[a * 3 + u]) < 1e-4)) same = true; if (!same) break; } if (k < 5) continue;
      const b = a === v ? v + 1 : v, x = P[a * 3], z = P[a * 3 + 2], y = P[b * 3 + 1], h = P[a * 3 + 1] - y, r = Math.hypot(P[b * 3] - x, P[b * 3 + 2] - z), rot = 6.28 * hash(Math.round(x * 7), Math.round(z * 7));
      for (let q = 0; q < 5; q++) { const u = hash(Math.round(x * 7) + 3 * q, Math.round(z * 7) - q), w = hash(Math.round(z * 7) + 5 * q, Math.round(x * 7) + q), ang = rot + (q + 0.6 * (u - 0.5)) * 1.257, c = Math.cos(ang), t = Math.sin(ang), wd = 0.05 + 0.1 * r, l = r * (0.55 + 0.75 * w), top = h * (1.1 - 0.5 * w), f = 0.9 + 0.24 * u;
        const V = [[x - t * wd, y, z + c * wd], [x + c * l, y + top, z + t * l], [x + t * wd, y, z - c * wd]], nn = [-c * 0.35, 0.87, -t * 0.35];   // (seen from above and from its hollow side)
        for (let e = 0; e < 3; e++) { const i = v + q * 3 + e, col = e === 1 ? [0.7 * f, 0.64 * f, 0.42 * f] : [0.33 * f, 0.35 * f, 0.2 * f]; for (let d = 0; d < 3; d++) { P[i * 3 + d] = V[e][d]; N[i * 3 + d] = nn[d]; C[i * W + d] = col[d]; } } }
      n++; v += 12; }
    return n;
  }
  // its shape among the instanced ones: straw at the tips, 24 triangles
  const isCarritx = (g) => { const c = g.attributes.color; if (!c || g.index || c.count !== 72) return false; let s = 0; for (let k = 0; k < c.count; k++) if (c.getX(k) > 0.7 && c.getX(k) < 0.84 && c.getZ(k) < 0.54) s++; return s === 24; };

  LK.extra = (function (base) { return function (o) {
    if (!T) T = API.T; const { root, out } = o, B = API.chaseBt, grit = API.vrGritTex(), soft = [];
    if (!T || !root || !out) return base ? base.call(this, o) : undefined;
    const ground = [], stone = [], masonry = new Set();
    for (const m of root.children) if (m.isMesh && m.geometry.attributes.color && !m.geometry.index && m.material.map) { if (m.material.map === grit && !m.material.transparent) ground.push(m); else if ((out.ownTex || []).includes(m.material.map)) stone.push(m); }
    const was = B && [B.mehka, B.snop, B.bush]; if (B) { B.mehka = (ctr, P, col) => { soft.push([ctr, P, col]); }; B.snop = sop; B.bush = grm; }
    for (const m of stone) masonry.add(m.material);
    let r; try { r = base ? base.call(this, o) : undefined; } finally { if (B) { B.mehka = was[0] || null; B.snop = was[1] || null; B.bush = was[2] || null; } }
    const st = { verge: verge(ground, o.P.n6), patches: soft.length }, W = parapet(stone); st.walls = walls(stone); st.masonry = masonry.size; for (const m of masonry) { m.map = rubbleTex(); if (!out.ownTex.includes(m.map)) out.ownTex.push(m.map); } st.ends = W.ends.length; st.rock = 0; st.clumps = 0;
    for (const g of o.scen.map.values()) st.clumps += clumps(g);
    for (const g of o.scen.map.values()) st.rock += limestone(g.P, g.N, g.C, g.A ? 4 : 3);
    root.traverse((m) => { if (!m.isMesh || !m.userData.rob || m.material.transparent) return; const { position: p, normal: q, color: c } = m.geometry.attributes; if (p && q && c) { st.rock += limestone(p.array, q.array, c.array, c.itemSize); c.needsUpdate = true; } });
    const done = new Set([o.matV]); st.grain = grain(o.matV) ? 1 : 0;
    root.traverse((m) => { const q = m.isInstancedMesh && m.material; if (!q || Array.isArray(q) || done.has(q) || q.side !== THREE.FrontSide || q.transparent) return; done.add(q); if (grain(q, true)) st.grain++; });
    st.beds = beds(o.tMat, true) ? 1 : 0;
    root.traverse((m) => { const q = !m.isInstancedMesh && m.isMesh && m.material; if (q && !Array.isArray(q) && q.isMeshLambertMaterial && q.map === grit && !q.transparent && beds(q)) st.beds++; });   // (the banks under the walls: the verge's own material)
    st.grass = 0; const seen = new Set();
    root.traverse((m) => { if (!m.isInstancedMesh) return; const g = m.geometry, p = g.attributes.position; if (seen.has(p)) { st.grass++; return; } if (isCarritx(g) && carritx(g)) { seen.add(p); st.grass++; } });
    Object.assign(st, edge(o, soft, W, grit)); frames(o, st); out.sacalobraVidez = st; return r; }; })(LK.extra);

  /* the far view and the valley's mesh (js/world-iroha.js, js/world-dolina-bt.js) are drawn on a shell 196-265 m from the camera, so they hid the
     near ground behind 196 m while the crowns standing on it stuck out in front: trees in the air, a straight edge where the slope was cut. Their
     depth goes into the last sliver before the far plane (their order among themselves kept): whatever of the near world is drawn, is in front.
     HAZE: near ground ends white in the fog; land farther off, darker than it, stood out as a hard edge, so its haze starts higher */
  const FARZ = 0.004, HAZE = 0.86, uZ = { value: FARZ };
  function behind(mesh) {
    const m = mesh.material, was = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, r) => { was(sh, r); sh.uniforms.scZ = uZ; sh.vertexShader = 'uniform float scZ;\n' + sh.vertexShader.replace('vHz = aHz;', 'vHz = ' + HAZE.toFixed(3) + ' + ' + (1 - HAZE).toFixed(3) + ' * smoothstep( 0.5, 1.0, aHz );')
      .replace('#include <project_vertex>', '#include <project_vertex>\ngl_Position.z = mix( gl_Position.w, gl_Position.z, scZ );'); };
    m.customProgramCacheKey = () => key + '-sacalobra'; m.needsUpdate = true; mesh.userData.zadaj = true;
    mesh.userData.red = [mesh.renderOrder, mesh.name === 'dolina' ? 5 : 6];
  }
  LK.farPost = (function (base) { return function (F) {
    if (base) base.call(this, F);
    /* last of the solid things, so what the near world covers is not shaded. In the rain (the camera ends at 204 m) the fog is full from 164 m: nothing
       near shows behind the shell, so there the old depth and order, else the hidden wet ground cost a tenth of the frame */
    const meshes = [F.mesh], order = (cam) => { const near = !!cam && cam.far < 230; uZ.value = near ? 1 : FARZ; for (const m of meshes) m.renderOrder = m.userData.red[near ? 0 : 1]; };
    behind(F.mesh); let done = false; const prev = F.upd;
    F.upd = (F2, cam) => { (prev || API.irFarUpdate)(F2, cam);   // (the valley's mesh is made in the first frame, after this)
      if (!done && F.mesh.parent) { const D = F.mesh.parent.children.find(m => m.name === 'dolina'); if (D) { done = true; behind(D); meshes.push(D); } } order(cam); }; }; })(LK.farPost);

  // the frames' poles over a drop stand on a steel shelf hung on the wall (js/world-table.js, shelf()): here its legs, from the deck's outer beam
  // down to the ground on concrete footings, tied across; none where another leg of the road runs below
  const STEEL = [0.36, 0.38, 0.4], CONC = [0.6, 0.59, 0.56];
  function legs(o, tb, f, L) {
    for (const sd of [-1, 1]) { const F = f.p.F, b = f.p.bar(sd, 0); if (tb.ring || f.p.gr(tb.O, sd * (b + 0.95), 0) > -2.5) continue;
      const off = (n, z) => { while (n < b + 3 && !f.p.clear(tb.O, sd * n, z, -0.1)) n += 0.1; return n; }, br = (z) => off(Math.max(f.p.bar(sd, z - 0.2), f.p.bar(sd, z), f.p.bar(sd, z + 0.2)), z), a1 = Math.max(b + 2.1, br(-2.4) + 0.95, br(2.4) + 0.95) - 0.15;
      // under the outer beam, or as much nearer to the wall as the leg of the road below needs its own room up to its barrier
      let a = 0, foot = []; const at = (l, y) => [F.x + F.nx * a + F.tx * l, F.y + y, F.z + F.nz * a + F.tz * l], top = -0.26, g = new API.GB(), ang = Math.atan2(F.tz, F.tx);
      for (let q = a1; q >= b + 0.6; q -= 0.1) { a = sd * q; foot = [-1.7, 1.7].map(l => { const p = at(l, 0), y = o.out.groundH(p[0], p[2]); let d = 1e9;
        for (let j = 0; j < T.N; j++) { const dx = p[0] - T.px[j], dz = p[2] - T.pz[j]; if (Math.abs(T.hy[j] - y) < 2.5) d = Math.min(d, Math.hypot(dx, dz) - (dx * T.nx[j] + dz * T.nz[j] < 0 ? T.bl[j] : T.br[j])); }
        return { l, y: y - F.y, free: d > 0.5 }; }); if (foot.every(q => q.free)) break; }
      if (!foot.every(q => q.free)) { L.push({ k: f.k, sd, free: false }); continue; }
      for (const q of foot) { const p = at(q.l, 0); box(g, p[0], F.y + q.y - 0.3, p[2], 0.16, top - q.y + 0.3, 0.16, ang, STEEL); box(g, p[0], F.y + q.y - 0.5, p[2], 0.7, 0.72, 0.7, ang, CONC); }
      const [q0, q1] = foot, n = Math.max(1, Math.round((top - Math.max(q0.y, q1.y)) / 3)), tie = (u, v) => { const A = at(-1.7, u), B = at(1.7, v), nx = F.nx * 0.045, nz = F.nz * 0.045;   // (a flat bar, both its faces)
        for (const s of [1, -1]) g.quadO([A[0], A[1] - 0.05, A[2]], [B[0], B[1] - 0.05, B[2]], [B[0], B[1] + 0.05, B[2]], [A[0], A[1] + 0.05, A[2]], STEEL, [A[0] - s * nx, A[1], A[2] - s * nz]); };
      for (let k = 0; k < n; k++) { const e = (q, t) => lerp(q.y + 0.35, top, t), t0 = k / n, t1 = (k + 1) / n; if (k) tie(e(q0, t0), e(q1, t0)); if (k % 2) tie(e(q0, t1), e(q1, t0)); else tie(e(q0, t0), e(q1, t1)); }
      L.push({ k: f.k, sd, free: true, a, ground: foot.map(q => q.y), top });
      const m = new THREE.Mesh(g.geometry(), o.matV); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'nogeOdra'; o.root.add(m); }
  }

  // the low cloth panels beside the start stood sheared with the slope under them: each on one height, as their frames' feet are set
  function level(f) {
    const gr = f.p.gr; f.p.gr = (O, a, l) => { const m = Math.abs(l); return m >= 0.75 && m <= 3.15 && Math.abs(a) < Math.abs(a < 0 ? f.aL : f.aR) - 0.1 ? gr(O, a, Math.sign(l) * 1.95) : gr(O, a, l); };
  }

  // a frame gets its place (f.p) only when js/world-table.js finishes it, after this: both follow at that moment
  // (an accessor that holds nothing of the world: V8 keeps it in the shape of the frames' literal in js/world-table.js, docs/nestabilni-testi.md, 51)
  const SC_P = new WeakMap(), SC_MESTO = { configurable: true, enumerable: true, get() { return SC_P.get(this).p; }, set(v) { const q = SC_P.get(this); q.p = v; if (v) q.on(); } };
  function frames(o, st) {
    const tb = o.out.table; st.legs = []; st.level = 0; if (!tb || !tb.fr) return;
    for (const f of tb.fr) { SC_P.set(f, { p: undefined, on() { legs(o, tb, f, st.legs); if (f.k === 0) { level(f); st.level++; } } }); Object.defineProperty(f, 'p', SC_MESTO); }
  }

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
  /* the roadside's tufts and cushions (js/world-chase-bt6.js) were four- and six-sided cones: yellow and green pyramids. A tuft is blades out of
     one foot, a cushion a low dark heart with leaves that lean out and break its outline. One R() as the cone, so the rest stays where it stood;
     two fifths of the tufts left out (the others wider) pay for the cushions' leaves */
  const sop = (g, x, y, z, w, h, col, R) => { const rot = R() * 6.28, ix = Math.round(x * 7), iz = Math.round(z * 7); if (hash(ix + 3, iz + 8) < 0.4) return;
    const lo = [col[0] * 0.52, col[1] * 0.56, col[2] * 0.5], under = [x, y - 3, z];
    for (let q = 0; q < 4; q++) { const u = hash(ix + 5 * q, iz - q), v = hash(iz - 3 * q, ix + q), a = rot + (q + 0.6 * (u - 0.5)) * 1.57, c = Math.cos(a), t = Math.sin(a), b = 0.05 + 0.13 * w, l = w * (0.7 + 0.75 * v), k = h * (1.3 - 0.55 * v), f = 0.86 + 0.26 * u, n = [c * 0.4, 0.88, t * 0.4];
      g.triON([x - t * b, y - 0.05, z + c * b], [x + t * b, y - 0.05, z - c * b], [x + c * l, y + k, z + t * l], n, n, n, under, lo, lo, [col[0] * f, col[1] * f, col[2] * f]); } };
  const grm = (g, x, y, z, w, h, col, R) => { const rot = R() * 6.28, ix = Math.round(x * 7), iz = Math.round(z * 7), r = w * (0.85 + 0.4 * hash(ix, iz)), H = h * (0.85 + 0.4 * hash(iz, ix + 9)), inn = [x, y - 0.1, z], sh = (k) => [col[0] * k + 0.02, col[1] * k + 0.02, col[2] * k + 0.01], B = [];
    const nor = (p) => { const a = p[0] - x, b = (p[1] - y) * 1.4 + H * 0.5, c = p[2] - z, l = Math.hypot(a, b, c) || 1; return [a / l, b / l, c / l]; };
    for (let q = 0; q < 5; q++) { const a = rot + (q + 0.5 * hash(ix + q, iz)) * 1.257, f = r * (0.6 + 0.25 * hash(ix, iz + q)); B.push([x + Math.cos(a) * f, y - 0.08, z + Math.sin(a) * f]); }
    const top = [x + 0.15 * r, y + 0.72 * H, z]; for (let q = 0; q < 5; q++) { const a = B[q], b = B[(q + 1) % 5]; g.triON(a, top, b, nor(a), [0, 1, 0], nor(b), inn, sh(0.62), sh(1.05), sh(0.62)); }
    for (let q = 0; q < 5; q++) { const u = hash(ix + 13 * q, iz - 9 * q), v = hash(iz + 17 * q, ix), up = q > 3, a = rot + (q + 0.7 * u) * 1.57, c = Math.cos(a), t = Math.sin(a), a0 = r * (up ? 0.05 : 0.3), a1 = r * (up ? 0.5 : 1.05) * (0.8 + 0.4 * v), b = r * 0.3, ya = y + H * (up ? 0.5 : 0.12), yb = y + H * (up ? 1.1 : 0.62) * (0.8 + 0.4 * u), e = [x + c * a1, yb, z + t * a1], n = nor(e);
      g.triON([x + c * a0 - t * b, ya, z + t * a0 + c * b], [x + c * a0 + t * b, ya, z + t * a0 - c * b], e, n, n, n, [x, y - 3, z], sh(0.75), sh(0.75), sh(1.4)); } };
  // a dry tuft: narrow blades leaning out of one foot, dark there and pale at the tips
  const tuft = (g, x, y, z, w, h, col, R) => { const n = 5, a0 = R() * 6.28, lo = [col[0] * 0.55, col[1] * 0.58, col[2] * 0.55];
    for (let q = 0; q < n; q++) { const a = a0 + q * 6.28 / n + (R() - 0.5) * 0.7, c = Math.cos(a), t = Math.sin(a), l = w * (0.7 + 0.6 * R()), k = h * (0.65 + 0.45 * R()), b = 0.055;
      g.triUp([x - t * b, y - 0.03, z + c * b], [x + t * b, y - 0.03, z - c * b], [x + c * l, y + k, z + t * l], [lo, lo, col]); } };
  const flip = (g, r0, r1, k) => { const a = r0 + k, b = a + 1, c = r1 + k + 1, d = r1 + k; g.I.push(a, d, b, b, d, c); };
})();
