/* =========================================================================
   WORLD — Rio do Rastro (theme 'rastro'): its own builder (World.ext.rastro), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (LOD, T)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, RB, TAU, VRC, VRT, atSf, box, caCar, caGH, caGround, caSlope, caTileOn, clamp, cone, crowdCtx, crowdFinish, crowdPut,
    crowdRun, cyl, gable, ico, lerp, ouCutMat, ouRod, pkGroundMat, propFloorTable, rng, roadsideProps, rock, rpHash, sstep, valueNoise2, vary,
    vrDist, vrFar, vrGritTex, vrHouse, vrLC, vrLCf, vrNear, vrPrep, vrWater, parkOn
  } = API;
  let LOD, T;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T } = API); });

  /* ================= SERRA DO RIO DO RASTRO (theme 'rastro') =================
     Serra do Rio do Rastro (Brazil, road SC-390): the top 5 km of the climb up the wall of the Serra Geral, 17 bends stacked on the cliff, through
     the Atlantic rainforest (Mata Atlântica) to the viewpoint at the edge of the plateau (~1420 m), on a humid afternoon. Built on Vršič's
     corridor (vrPrep and Los Caracoles' terrain helpers caH / caGround read the same forms: def.dem, def.lc, def.lakes, def.bridges, def.bld) with a
     look of its own: the ground colours (rrCol: the forest floor, the plateau's grassland, the rock of the escarpment, dark basalt above and pink
     sandstone below, the red earth of the cuts), the dense forest (rrTreeGeo: broadleaf crowns, emergent trees, palms, tree ferns, bamboo) and the
     araucarias on the plateau, crags on the cliffs, the waterfalls (def.falls: a ribbon of water down the rock, flowing), the viewpoint with its
     railing on the cliff edge (def.mirante), the concrete walls holding the legs of the ladder, the numbered bends' signs, and the mist rising
     out of the valley (rrMist: soft banks drifting up the cliff, World.update moves them). Everything named is generic: no business on a sign. */
  const RRCOL = [0, 0, 0];
  function rrCol(x, z, h, ny, dd) {   // ground colour (times the grey grit map): the plateau's grass with straw patches (lc 0), the dark forest floor (lc 1),
    // the shrubs (lc 2), the yards by the viewpoint (lc 3); on the steep faces the rock of the escarpment in bands (basalt above ~1150 m, the pink and
    // ochre sandstone below it), streaked with moss and ferns (the road's own cuts mostly overgrown); the red earth of a trodden verge
    const P = API.VR, A = h + P.D.base, f = P.n4(x, z), q = P.c2(x, z);
    const hi = sstep(1360, 1400, A), fo = vrLCf(x, z, 1), sh = vrLCf(x, z, 2), se = vrLCf(x, z, 3) * hi;   // (WorldCover's built-up below the plateau: the road's own strip, overgrown)   // (the plateau's grassland: tawny patches; below it the lush green of the clearings)
    let R = lerp(0.27, 0.4, hi), G = lerp(0.42, 0.5, hi), B = lerp(0.16, 0.23, hi);
    const straw = sstep(0.56, 0.8, q) * 0.55 * hi; R = lerp(R, 0.6, straw); G = lerp(G, 0.57, straw); B = lerp(B, 0.3, straw);
    R = lerp(R, 0.19, fo); G = lerp(G, 0.26, fo); B = lerp(B, 0.12, fo);
    R = lerp(R, 0.29, sh * 0.7); G = lerp(G, 0.38, sh * 0.7); B = lerp(B, 0.16, sh * 0.7);
    R = lerp(R, 0.56, se * 0.6); G = lerp(G, 0.54, se * 0.6); B = lerp(B, 0.49, se * 0.6);
    R += (f - 0.5) * 0.08; G += (f - 0.5) * 0.08; B += (f - 0.5) * 0.05;
    const st = sstep(0.64, 0.42, ny);
    if (st > 0) { const band = 0.5 + 0.5 * Math.sin(A / 6.5 + P.c2(x * 0.4, z * 0.4) * 6), k = 0.8 + 0.22 * band, ss = sstep(1180, 1110, A + (P.c1(x, z) - 0.5) * 60);
      const moss = Math.max(sstep(0.42, 0.72, P.c5(x, z)) * 0.55, 0.95 * sstep(60, 22, dd)), rr = lerp(0.35, 0.66, ss) * k, rg = lerp(0.34, 0.49, ss) * k, rb = lerp(0.33, 0.4, ss) * k;
      R = lerp(R, lerp(rr, 0.18, moss), st); G = lerp(G, lerp(rg, 0.31, moss), st); B = lerp(B, lerp(rb, 0.1, moss), st); }
    if (dd < 1.6) { const t = sstep(1.6, 0.2, dd) * 0.35; R = lerp(R, 0.5, t); G = lerp(G, 0.36, t); B = lerp(B, 0.24, t); }
    RRCOL[0] = R; RRCOL[1] = G; RRCOL[2] = B; return RRCOL;
  }
  function rrGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (as caGCol, coloured by rrCol)
    const G = API.VR.G, gx = clamp((x - G.x0) / VRC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / VRC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = caGH(ii, jj);
      const nx = -(caGH(ii + 1, jj) - caGH(ii - 1, jj)) / (2 * VRC), nz = -(caGH(ii, jj + 1) - caGH(ii, jj - 1)) / (2 * VRC), l = Math.hypot(nx, 1, nz), c = rrCol(G.x0 + ii * VRC, G.z0 + jj * VRC, h, 1 / l, G.dd[jj * G.nx + ii]);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function rrTileGeo(ti, tj, st) {   // one 100 m terrain tile (every st-th grid vertex), as caTileGeo, coloured by rrCol
    const G = API.VR.G, m = VRT / st, n = m + 1, pos = new Float32Array(n * n * 3), nor = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2), stp = new Float32Array(n * n), i0 = ti * VRT, j0 = tj * VRT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * VRC, z = G.z0 + j * VRC, h = caGH(i, j);
      let nx = -(caGH(i + st, j) - caGH(i - st, j)) / (2 * VRC * st), nz = -(caGH(i, j + st) - caGH(i, j - st)) / (2 * VRC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = rrCol(x, z, h, ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny);
    }
    if (st === 1) {   // (no cracks against a coarse neighbour: as vrTileGeo)
      const nb = (a, b) => (a >= 0 && b >= 0 && a < G.ntx && b < G.ntz ? caTileOn(a, b) : 0);
      const fix = (k0, dk) => { for (let q = 1; q < m; q += 2) { const a = k0 + (q - 1) * dk, b = k0 + (q + 1) * dk; pos[(k0 + q * dk) * 3 + 1] = (pos[a * 3 + 1] + pos[b * 3 + 1]) / 2; } };
      if (nb(ti, tj - 1) === 2) fix(0, 1); if (nb(ti, tj + 1) === 2) fix(m * n, 1); if (nb(ti - 1, tj) === 2) fix(0, n); if (nb(ti + 1, tj) === 2) fix(m, n);
    }
    const idx = new Uint16Array(m * m * 6); k = 0;
    for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const p = b * n + a, q = p + 1, c = p + n, d = c + 1; idx[k++] = p; idx[k++] = c; idx[k++] = q; idx[k++] = q; idx[k++] = c; idx[k++] = d; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('steep', new THREE.BufferAttribute(stp, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeBoundingSphere(); return g;
  }
  let rrATex = null, rrAKey = '', rrA2Tex = null, rrA2Key = '';   // (the board atlases, made once and reused by every build of the road)
  function rrAtlas(cps, finA) {   // text boards (8 rows of 1024 x 128): LARGADA (the start), CHEGADA (the finish), CP1-CP4 with the altitude, the viewpoint's sign, the race's banner
    const key = cps.join('|') + '|' + finA; if (rrATex && rrAKey === key) return rrATex;
    if (rrATex) rrATex.dispose(); rrAKey = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('LARGADA', 512, 68, 100, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(262, 142, 500, 100); txt('CHEGADA', 512, 196, 92, '#111', 470);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#1e7a46'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#ffd23a', 520); });
    x.fillStyle = '#5a3a22'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#efe3c8'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt('MIRANTE DA SERRA', 512, 812, 58, '#f3ead6', 900); txt(finA, 512, 862, 46, '#f3ead6', 900);
    x.fillStyle = '#1e7a46'; x.fillRect(0, 896, 1024, 128); x.fillStyle = '#f2c81e'; x.fillRect(0, 956, 1024, 8);
    txt('SUBIDA DA SERRA DO RIO DO RASTRO', 512, 930, 50, '#fff', 980); txt('17 CURVAS · SC-390', 512, 994, 44, '#f2c81e', 900);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (rrATex = t);
  }
  const RR_BOARDS = [['MIRANTE  →', '#6b4a22'], ['BOM JARDIM DA SERRA', '#1d4f9a'], ['LAURO MÜLLER', '#1d4f9a'], ['CASCATA', '#6b4a22'], ['SERRA DO RIO DO RASTRO', '#6b4a22'], ['NEBLINA', '#f2c81e'], ['CURVAS SINUOSAS', '#f2c81e'], ['SERRA GERAL', '#6b4a22']];
  function rrAtlas2(curves) {   // the small signs: rows 0-3, the bends' numbers (8 a row, 128 x 128: a white board with the number) and two chevrons; rows 4-7, the place boards (two a row, 512 x 128)
    const key = curves.length; if (rrA2Tex && rrA2Key === key) return rrA2Tex;
    if (rrA2Tex) rrA2Tex.dispose(); rrA2Key = key;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w, wt) => { x.fillStyle = col; x.font = (wt || 900) + ' ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 470); };
    curves.forEach((cv, k) => { const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128;
      x.fillStyle = '#16181c'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#f6f5f0'; x.fillRect(x0 + 7, y0 + 7, 114, 114);
      txt('CURVA', x0 + 64, y0 + 30, 24, '#16181c', 108, 700); txt(String(k + 1), x0 + 64, y0 + 80, 64, '#16181c', 110); });
    for (const [k, dir] of [[30, 1], [31, -1]]) {   // the chevrons: black arrows on yellow, pointing the way the road turns
      const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 128; x.fillStyle = '#f1c21b'; x.fillRect(x0, y0, 128, 128); x.fillStyle = '#16181c';
      for (const o of [-26, 14]) { x.beginPath(); const cx = x0 + 64 + o * dir; x.moveTo(cx - 14 * dir, y0 + 22); x.lineTo(cx + 18 * dir, y0 + 64); x.lineTo(cx - 14 * dir, y0 + 106); x.lineTo(cx - 34 * dir, y0 + 106); x.lineTo(cx - 2 * dir, y0 + 64); x.lineTo(cx - 34 * dir, y0 + 22); x.closePath(); x.fill(); } }
    RR_BOARDS.forEach(([n, bg], k) => { const x0 = (k % 2) * 512, y0 = 512 + Math.floor(k / 2) * 128, warn = bg === '#f2c81e';
      x.fillStyle = bg; x.fillRect(x0, y0, 512, 128); x.strokeStyle = warn ? '#16181c' : '#f2f2ee'; x.lineWidth = 6; x.strokeRect(x0 + 8, y0 + 8, 496, 112);
      txt(n, x0 + 256, y0 + 66, 54, warn ? '#16181c' : '#f2f2ee', 470); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (rrA2Tex = t);
  }
  // the retaining walls' concrete (24 m along the road x 6 m of height): cast in lifts and panels, the joints between them, the formwork's boards, a row of
  // weep holes with the damp under them, runs of dark water and lime down the face. Grey values close to white: the vertex colours give the hue
  const RR_NOC = 0.13;   // (how much of its own colour the road gives back at night)
  function rrWallTex() {
    const W = 512, H = 256, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), R = rng(3371);
    x.fillStyle = '#d6d5d0'; x.fillRect(0, 0, W, H);
    const lift = H / 3, pan = W / 8;
    for (let a = 0; a < 8; a++) for (let b = 0; b < 3; b++) { const v = 196 + Math.floor(R() * 34); x.fillStyle = `rgba(${v},${v},${v - 5},0.75)`; x.fillRect(a * pan, b * lift, pan, lift); }
    for (let b = 0; b < H; b += 5) { x.fillStyle = `rgba(60,60,55,${(0.03 + R() * 0.06).toFixed(3)})`; x.fillRect(0, b, W, 1); }   // (the boards)
    const soft = (cx, cy, rx, ry, col, al) => { for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { x.save(); x.translate(cx + ox, cy + oy); x.scale(rx, ry); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); } };
    for (let k = 0; k < 46; k++) soft(R() * W, R() * H, 14 + R() * 46, 8 + R() * 24, R() < 0.6 ? '84,86,74' : '240,238,228', 0.1 + R() * 0.16);
    for (let k = 0; k < 34; k++) soft(R() * W, R() * H, 2 + R() * 6, 30 + R() * 70, R() < 0.75 ? '58,60,52' : '236,234,224', 0.16 + R() * 0.24);   // (the runs)
    x.fillStyle = 'rgba(52,52,48,0.34)'; for (let b = 0; b < 3; b++) x.fillRect(0, Math.round(b * lift), W, 2);
    x.fillStyle = 'rgba(52,52,48,0.2)'; for (let a = 0; a < 8; a++) x.fillRect(Math.round(a * pan), 0, 2, H);
    for (let a = 0; a < 8; a++) { const cx = (a + 0.5) * pan, cy = lift * 1.55; soft(cx, cy + 26, 5, 30, '48,52,42', 0.6); x.fillStyle = '#24241f'; x.beginPath(); x.arc(cx, cy, 2.6, 0, TAU); x.fill(); }
    const d = x.getImageData(0, 0, W, H); for (let o = 0; o < d.data.length; o += 4) { const n = (R() - 0.5) * 16; d.data[o] += n; d.data[o + 1] += n; d.data[o + 2] += n; } x.putImageData(d, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // the canopy's material: the crowns' green broken up into leaves and gaps by a small map laid over the world (no vertices of its own), trunks left alone
  function rrLeafTex() {
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(3373);
    x.fillStyle = '#8c8c8c'; x.fillRect(0, 0, S, S);
    for (let k = 0; k < 900; k++) { const a = R() * TAU, l = 3 + R() * 4, q = k / 900, v = Math.floor(R() < 0.42 ? 40 + R() * 50 : 120 + 60 * q + R() * 70), px = R() * S, py = R() * S; x.fillStyle = `rgb(${v},${v},${v})`;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const X = px + ox, Y = py + oy; if (X < -9 || Y < -9 || X > S + 9 || Y > S + 9) continue; x.beginPath(); x.ellipse(X, Y, l, l * 0.45, a, 0, TAU); x.fill(); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
  }
  /* A stream: clear water over a dark bed, by the distance u from its middle (1: the water's edge, 1.8: the bank's), the edge uneven by the pebbles.
     The sky of the moment lies on it (the haze's colour, stronger where the look is flatter, broken by the ripples), the sun glints on the ripples
     (Phong, only on the water), white water only where it falls (pena: the bed's own slope); the bank dark and wet by the water, the ground's colour farther out */
  function rrVodaMat(map) {
    const m = new THREE.MeshPhongMaterial({ map, vertexColors: true, specular: 0x34342f, shininess: 90 });
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float pena;\nvarying vec3 vRrV;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvRrV = vec3( uv, pena );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRrV;').replace('#include <map_fragment>', '')
        .replace('#include <color_fragment>', 'float rvR = texture2D( map, vec2( vRrV.x * 0.42, vRrV.y * 0.16 ) ).r, rvK = texture2D( map, vec2( vRrV.x * 0.3, vRrV.y * 0.23 ) ).g;\n' +
          'float rvU = abs( vRrV.x ) + ( rvK - 0.5 ) * 0.7, rvW = 1.0 - smoothstep( 0.92, 1.02, rvU ), rvP = rvW * smoothstep( 0.6 - 0.2 * vRrV.z, 0.95 - 0.2 * vRrV.z, 0.6 * rvR + 0.4 * texture2D( map, vRrV.xy * vec2( 0.9, 0.37 ) ).r ) * vRrV.z;\n' +
          'vec3 rvB = mix( vec3( 0.13, 0.12, 0.09 ) * ( 0.5 + rvK ), vColor.rgb, smoothstep( 1.1, 1.7, rvU ) ), rvG = mix( vec3( 0.17, 0.2, 0.13 ) * ( 0.5 + rvK ), vec3( 0.045, 0.1, 0.09 ), smoothstep( 1.0, 0.45, rvU ) );\n' +
          'diffuseColor.rgb = mix( mix( rvB, rvG, rvW ), vec3( 0.68, 0.74, 0.73 ), rvP * 0.8 );')
        .replace('#include <specularmap_fragment>', 'float specularStrength = rvW * ( 1.0 - rvP );')
        .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = normalize( normal + rvW * vec3( rvR - 0.5, 0.0, rvK - 0.5 ) * 0.5 );')
        .replace('#include <fog_fragment>', '#ifdef USE_FOG\nfloat rvF = 1.0 - max( dot( normalize( vViewPosition ), normal ), 0.0 );\ngl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, rvW * ( 1.0 - rvP ) * ( 0.1 + 0.55 * rvF * rvF ) * smoothstep( 0.2, 0.75, rvR + 0.15 ) );\n#endif\n#include <fog_fragment>'); };
    m.customProgramCacheKey = () => 'rrVoda';
    return m;
  }
  const RRCVET = [1, 1, 1.3];   // (the tint that marks a tree in flower: bluer than any other's)
  // one read of the leaf map by the way the face looks, not two blended ones, and the map without anisotropy: the canopy
  // fills much of the picture, and with the cheaper shadows the reads were what the crowns cost most
  function rrLeafMat(m, map) {
    const prev = m.onBeforeCompile, key = m.customProgramCacheKey();
    m.onBeforeCompile = (sh, rd) => { prev.call(m, sh, rd); sh.uniforms.rrLeaf = { value: map };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRrN;\nvarying float vRrF;\nvarying vec3 vRrB;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvRrN = objectNormal;\n#ifdef USE_INSTANCING\nvRrN = mat3( instanceMatrix ) * vRrN;\n#endif\nvRrF = 0.0;\n#ifdef USE_INSTANCING_COLOR\nvRrF = step( 1.2, instanceColor.b / max( instanceColor.g, 0.01 ) );\n#endif\nvRrB = vec3( 0.0 );\n#ifdef USE_INSTANCING\nvRrB = mix( vec3( 0.46, 0.27, 0.41 ), vec3( 0.62, 0.45, 0.53 ), fract( sin( dot( instanceMatrix[3].xz, vec2( 12.99, 78.23 ) ) ) * 437.58 ) );\n#endif')
        .replace('#include <color_vertex>', '#include <color_vertex>\n#if defined( USE_INSTANCING_COLOR ) && defined( USE_COLOR )\nif ( vRrF > 0.5 && color.g - max( color.r, color.b ) < 0.02 ) vColor.rgb = color.rgb;\n#endif');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D rrLeaf;\nvarying vec3 vRrN;\nvarying float vRrF;\nvarying vec3 vRrB;').replace('#include <color_fragment>', '#include <color_fragment>\n' +
        '  float rrG = smoothstep( 0.02, 0.09, diffuseColor.g - max( diffuseColor.r, diffuseColor.b ) );\n' +
        '  vec3 rrA = abs( normalize( vRrN ) ); vec2 rrS = rrA.y > 0.6 ? vOuW.xz * 0.2 : ( rrA.x > rrA.z ? vOuW.zy : vOuW.xy ) * 0.2 + 0.37;\n  if ( vRrF > 0.5 ) rrS *= 2.3;\n  float rrT = texture2D( rrLeaf, rrS ).r;\n' +   // (from above or from the side: no streaks; in flower a finer grain)
        '  diffuseColor.rgb *= mix( 1.0, 0.42 + 1.12 * rrT, rrG );\n' +
        // (a tree in flower, marked by its tint, RRCVET: the whole crown in one colour, a little different from tree to tree as the manaca-da-serra's flowers age
        // from white to purple, the leaves only a finer, softer grain in it and a shade of green low down where the sun does not reach: no patches)
        '  if ( vRrF > 0.5 ) diffuseColor.rgb = mix( diffuseColor.rgb, vRrB * ( 0.62 + 0.62 * rrT ), rrG * ( 0.6 + 0.24 * smoothstep( -0.5, 0.5, vRrN.y ) ) );'); };
    m.customProgramCacheKey = () => key + '|rrLeaf';
    return m;
  }
  // a crag or a boulder of the mountain's layered rock (lava flows, sandstone beds): three beds (a stone at the foot of a cut, rx < 1.5: two) stepping in towards the top
  // and back into the slope, so it reads as the bedrock coming out, not as a tower; its foot let into the ground all the
  // way round (the downhill side too), moss on the ledges. Draws as many random numbers as API's rock with 7 sides (63), so nothing after it moves
  function rrCrag(g, cx, cy, cz, rx, ry, rz, rot, col, R, jit) {
    const e = rx * 0.6, gx = caGround(cx + e, cz) - caGround(cx - e, cz), gz = caGround(cx, cz + e) - caGround(cx, cz - e), gl = Math.hypot(gx, gz) || 1, bk = Math.min(1, gl / (2 * e)) * 0.15 * rx, ux = gx / gl * bk, uz = gz / gl * bk, g0 = caGround(cx, cz), fol = 0.75 * sstep(0.5, 1.2, gl / (2 * e));   // (uphill; fol: on a steep slope the beds follow the ground)
    const n = 7, Q = []; for (let k = 0; k < n * 9; k++) Q.push(R());
    const c = Math.cos(rot), s = Math.sin(rot), yb = cy - 0.4 * ry, yt = cy + 0.6 * ry, inn = [cx, yb, cz], moss = [0.21, 0.29, 0.13], sh = (k) => [col[0] * k, col[1] * k, col[2] * k], mx = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
    const ring = (b, f, y, own) => { const out = []; for (let k = 0; k < n; k++) { const a = (k + (Q[k] - 0.5) * 0.5) / n * TAU, kk = f * (1 + (Q[n + k] - 0.5) * jit + (Q[2 * n + (k + b * 3) % n] - 0.5) * jit * 0.5), lx = Math.cos(a) * rx * kk, lz = Math.sin(a) * rz * kk, px = cx + ux * b + lx * c - lz * s, pz = cz + uz * b + lx * s + lz * c;
      out.push([px, own ? Math.min(yb, caGround(px, pz) - 0.35) : y + (Q[(3 + b) * n + k] - 0.5) * ry * 0.1 + (caGround(px, pz) - g0) * fol, pz]); } return out; };
    const H = yt - yb, two = rx < 1.5, L = two ? [ring(0, 1.02, 0, true), ring(0, 1, yb + H * 0.52), ring(1, 0.84, yb + H * 0.55), ring(1, 0.72, yt)] : [ring(0, 1.02, 0, true), ring(0, 1, yb + H * 0.4), ring(1, 0.84, yb + H * 0.43), ring(1, 0.8, yb + H * 0.74), ring(2, 0.64, yb + H * 0.77), ring(2, 0.56, yt)];
    for (let q = 0; q < L.length - 1; q++) { const led = q % 2 === 1, t = 0.86 + 0.07 * (q >> 1); for (let k = 0; k < n; k++) { const j = (k + 1) % n, v = t * (0.9 + 0.2 * Q[(6 + (q >> 1)) * n + k]);
      const lo = led ? mx(sh(1.08), moss, 0.35 + 0.5 * Q[7 * n + k]) : sh(v * (q === 0 ? 0.8 : 0.88)), hi = led ? mx(sh(1.0), moss, 0.6) : sh(v * 1.05);
      g.quadO(L[q][k], L[q][j], L[q + 1][j], L[q + 1][k], null, led ? [cx, yb - ry * 3, cz] : inn, null, [lo, lo, hi, hi]); } }
    const LT = L[L.length - 1], top = [cx + ux * 2, yt + ry * 0.05 + (caGround(cx + ux * 2, cz + uz * 2) - g0) * fol, cz + uz * 2], gr = col[0] > col[2] * 1.25 ? 0.5 : 0, ct = mx(sh(1.12), moss, Math.min(1, 0.3 + gr + 0.4 * Q[8 * n]));   // (gr: the sandstone lies low, in the forest: overgrown on top)
    for (let k = 0; k < n; k++) g.triO(LT[k], LT[(k + 1) % n], top, mx(sh(1.06), moss, gr), [cx, yb - 5, cz], mx(sh(1.06), moss, gr), ct);
  }
  function rrTreeGeo(kind) {   // unit plants (height 1; the instances scale and tint them): 0 a broadleaf of the rainforest (a lumpy crown of three clumps on a pale trunk),
    // 1 an emergent tree (a tall bare trunk, a wide flat umbrella crown), 2 a palm (palmito juçara: a slim ringed trunk, a crown of arching fronds),
    // 3 a tree fern (xaxim: a dark fibrous trunk, a rosette of long fronds), 4 an araucaria (a straight trunk, the branches turned up at their ends
    // into a flat-topped candelabra), 5 a clump of bamboo and shrubs
    const g = new GB(), R = rng(860 + kind), rs = API.ROCK_SMOOTH, frond = (cx, cy, cz, a, L, lift, droop, w, col, tip) => {   // a long leaf, both faces: out along a, rising then drooping
      const ux = Math.cos(a), uz = Math.sin(a), px = -uz * w, pz = ux * w, m = [cx + ux * L * 0.55, cy + lift, cz + uz * L * 0.55], e = [cx + ux * L, cy + lift - droop, cz + uz * L];
      const b = [cx, cy, cz], l1 = [m[0] + px, m[1], m[2] + pz], r1 = [m[0] - px, m[1], m[2] - pz], up = [cx, cy + 1, cz], dn = [cx, cy - 1, cz];
      g.triO(b, l1, m, col, dn, col, col); g.triO(b, m, l1, col, up, col, col); g.triO(b, m, r1, col, dn, col, col); g.triO(b, r1, m, col, up, col, col);
      g.triO(l1, e, m, col, dn, tip, col); g.triO(l1, m, e, col, up, col, tip); g.triO(m, e, r1, col, dn, tip, col); g.triO(m, r1, e, col, up, col, tip); };
    if (kind === 0) {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.024, 0.5, 5, [0.43, 0.39, 0.32], null, 0.014);
      const cs = [[0.24, 0.38, 0.145], [0.2, 0.34, 0.125], [0.285, 0.42, 0.16], [0.22, 0.37, 0.15]];
      API.puff(g, 0, 0.7, 0, 0.25, 0.66, cs[0], R, 0.3, 0.6, 1.34); [[0.21, 0.58, 0.06, 0.2, 3], [-0.03, 0.57, 0.22, 0.19, 2], [-0.21, 0.6, 0, 0.2, 0], [0.02, 0.56, -0.21, 0.2, 1]].forEach(([x, y, z, q, k]) => API.puff(g, x, y, z, q, 0.72, cs[k], R, 0.34, 0.52, 1.3));   // (a lumpy crown of five clumps: dark inside and underneath, sunlit on top)
    } else if (kind === 1) {
      API.ROCK_SMOOTH = true; cyl(g, 0, -0.02, 0, 0.018, 0.76, 5, [0.52, 0.48, 0.4], null, 0.01);
      const cs = [[0.27, 0.4, 0.15], [0.22, 0.35, 0.13], [0.31, 0.43, 0.17]]; API.puff(g, 0, 0.87, 0, 0.24, 0.42, cs[0], R, 0.3, 0.62, 1.28);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R() * 0.5, d = 0.24 + R() * 0.07; API.puff(g, Math.cos(a) * d, 0.8 + R() * 0.05, Math.sin(a) * d, 0.17 + R() * 0.05, 0.46, cs[k % 3], R, 0.34, 0.55, 1.28); }
    } else if (kind === 2) {
      API.ROCK_SMOOTH = false; cyl(g, 0, -0.02, 0, 0.022, 0.86, 4, [0.55, 0.53, 0.46], null, 0.016); cyl(g, 0, 0.78, 0, 0.026, 0.1, 4, [0.36, 0.48, 0.2]);   // (the green crown shaft)
      for (let k = 0; k < 8; k++) { const a = k / 8 * TAU + R() * 0.4; frond(0, 0.88, 0, a, 0.42 + R() * 0.1, 0.07, 0.26, 0.05, k % 2 ? [0.2, 0.36, 0.12] : [0.24, 0.4, 0.14], [0.3, 0.44, 0.18]); }
      frond(0, 0.88, 0, 0, 0.05, 0.14, -0.05, 0.02, [0.3, 0.46, 0.16], [0.3, 0.46, 0.16]);
    } else if (kind === 3) {
      API.ROCK_SMOOTH = false; cyl(g, 0, -0.02, 0, 0.06, 0.62, 5, [0.2, 0.15, 0.1], null, 0.05);
      for (let k = 0; k < 9; k++) { const a = k / 9 * TAU + R() * 0.3; frond(0, 0.6, 0, a, 0.55 + R() * 0.12, 0.12, 0.36, 0.08, k % 2 ? [0.22, 0.42, 0.14] : [0.27, 0.48, 0.16], [0.36, 0.54, 0.2]); }
    } else if (kind === 4) {
      API.ROCK_SMOOTH = false; const bark = [0.4, 0.3, 0.22], nd = [0.155, 0.275, 0.115], ndt = [0.22, 0.35, 0.14];
      cyl(g, 0, -0.02, 0, 0.03, 0.9, 5, bark, null, 0.018);
      // (three whorls, the lowest the widest: each branch leaves the trunk level and turns up at its end, where it carries a flat tuft of needles, dark
      // underneath, closed from below, as the driver sees it; all of them end at nearly one height, the flat-topped candelabra of the grown tree)
      const dk = [0.085, 0.165, 0.07]; [[0.69, 0.36, 6, 0.12], [0.78, 0.27, 5, 0.115], [0.86, 0.15, 4, 0.1]].forEach(([y, len, n, q], w) => { for (let k = 0; k < n; k++) { const a = (k + w * 0.5) / n * TAU + R() * 0.35, L = len * (0.88 + R() * 0.2), ca = Math.cos(a), sa = Math.sin(a), mx = ca * L * 0.62, mz = sa * L * 0.62, ey = lerp(y + 0.1, 0.93, 0.45) + R() * 0.025;
        ouRod(g, [0, y, 0], [mx, y + 0.015, mz], 0.008, bark, 3); ouRod(g, [mx, y + 0.015, mz], [ca * L, ey, sa * L], 0.007, bark, 3);
        cone(g, ca * L, ey, sa * L, q, 0.06, 5, k % 2 ? nd : ndt, ndt, a); cone(g, ca * L, ey, sa * L, q, -0.045, 5, nd, dk, a); } });
      cone(g, 0, 0.92, 0, 0.11, 0.08, 5, nd, ndt, 0); cone(g, 0, 0.92, 0, 0.11, -0.05, 5, nd, dk, 0);
    } else {
      API.ROCK_SMOOTH = true; const cs = [[0.3, 0.44, 0.15], [0.36, 0.5, 0.18], [0.26, 0.38, 0.14]];
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + R() * 0.5, d = k ? 0.3 : 0; API.puff(g, Math.cos(a) * d, 0.45 - d * 0.3, Math.sin(a) * d, 0.33, 1.1, cs[k % 3], R, 0.4, 0.55, 1.2); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  /* A chunk of the forest whose nearest tree stands more than RR_DALEC() metres from the camera draws its crowns with fewer faces. The light
     crown is the full one with edges closed up (a clump's corner moved onto its neighbour, those hidden inside the other clumps first): the same
     vertices and colours, a closed surface still, only another index, so a chunk stays one draw call and no tree moves, goes or comes. The index is
     there only while the camera draws the chunk; between the draws the mesh is as World's IChunks made it (the tests) on NIZKA, whose shadows are
     copies of their own, and from SREDNJA up it holds the index its shadow is drawn from (three.js calls onBeforeRender for the camera alone):
     the light crowns, and while the sun stands above 32 degrees without the faces that look up at it, which the shadow pass, drawing the far
     side of a body, skips anyway (at dusk and at dawn the sun is lower, and they are in: rrSonce) */
  const RR_DALEC = () => LOD.tier === 0 ? 110 : 120;   // (farther where the picture is sharper)
  function rrLahka(geo, keep) {   // the index of the light crowns, `keep` of the clumps' faces left (a clump: a closed part of 20 faces; the trunk stays whole)
    const I = geo.index.array, A = geo.attributes.position.array, n = A.length / 3, par = Array.from({ length: n }, (_, i) => i), root = (i) => { while (par[i] !== i) i = par[i]; return i; };
    for (let t = 0; t < I.length; t += 3) { par[root(I[t])] = root(I[t + 1]); par[root(I[t + 1])] = root(I[t + 2]); }
    const by = new Map(), vol = (a, b, c, d) => { const q = (i, k) => A[i * 3 + k] - A[d * 3 + k], x = (i, j) => [q(i, 1) * q(j, 2) - q(i, 2) * q(j, 1), q(i, 2) * q(j, 0) - q(i, 0) * q(j, 2), q(i, 0) * q(j, 1) - q(i, 1) * q(j, 0)], m = x(b, c); return (q(a, 0) * m[0] + q(a, 1) * m[1] + q(a, 2) * m[2]) / 6; };
    for (let t = 0; t < I.length; t += 3) { const r = root(I[t]); let L = by.get(r); if (!L) by.set(r, L = []); L.push([I[t], I[t + 1], I[t + 2]]); }
    const rest = [], cl = []; for (const F of by.values()) { if (F.length !== 20) { rest.push(...F); continue; }
      const V = [...new Set(F.flat())], c = [0, 1, 2].map(k => V.reduce((s, v) => s + A[v * 3 + k], 0) / V.length), r = [0, 1, 2].map(k => V.reduce((s, v) => Math.max(s, Math.abs(A[v * 3 + k] - c[k])), 0)); cl.push({ F, V, c, r }); }
    const hid = new Set(); for (const p of cl) for (const v of p.V) if (cl.some(o => o !== p && Math.hypot(...[0, 1, 2].map(k => (A[v * 3 + k] - o.c[k]) / o.r[k])) < 0.85)) hid.add(v);   // (a corner inside another clump)
    let nF = cl.length * 20; const want = Math.round(nF * keep);
    while (nF > want) {
      let best = null;
      for (const p of cl) { if (p.F.length <= 8) continue;
        for (const f of p.F) for (let k = 0; k < 3; k++) for (const [v, u] of [[f[k], f[(k + 1) % 3]], [f[(k + 1) % 3], f[k]]]) {   // v onto u
          const Nv = p.F.filter(q => q.includes(v)), nb = (w) => new Set(p.F.filter(q => q.includes(w)).flat()), a = nb(v), b = nb(u); let com = 0; for (const w of a) if (w !== u && w !== v && b.has(w)) com++; if (com !== 2) continue;
          let cost = 0, ok = true; for (const q of Nv) { if (q.includes(u)) continue; cost += Math.abs(vol(q[0], q[1], q[2], u));
            const m = q.map(w => w === v ? u : w), e = [0, 1, 2].map(j => A[m[1] * 3 + j] - A[m[0] * 3 + j]), g = [0, 1, 2].map(j => A[m[2] * 3 + j] - A[m[0] * 3 + j]), o = [0, 1, 2].map(j => (A[m[0] * 3 + j] + A[m[1] * 3 + j] + A[m[2] * 3 + j]) / 3 - p.c[j]);
            if ((e[1] * g[2] - e[2] * g[1]) * o[0] + (e[2] * g[0] - e[0] * g[2]) * o[1] + (e[0] * g[1] - e[1] * g[0]) * o[2] <= 1e-9) { ok = false; break; } }
          if (!ok) continue; if (hid.has(v)) cost *= 0.1; if (!best || cost < best.cost) best = { cost, p, v, u }; } }
      if (!best) break;
      best.p.F = best.p.F.filter(q => !(q.includes(best.v) && q.includes(best.u))).map(q => q.map(w => w === best.v ? best.u : w)); nF -= 2;
    }
    return new THREE.BufferAttribute(new Uint16Array(rest.concat(...cl.map(p => p.F)).flat()), 1);
  }
  /* What stands between the camera and the car fades out (ouCutMat): its shader may throw a pixel away, so the graphics chip cannot skip the
     pixels hidden behind nearer ones. Only what is within some 6 m of the line from the camera to the car can fade, so a mesh wholly farther
     away is drawn with a twin of its material without that code: the same picture to the bit, the hidden pixels not computed */
  function rrBrezReza(root, mats, cut) {
    const F = new Map(mats.map(M => [M, { f: null, v: -1 }])), b = new THREE.Box3(), mid = new THREE.Vector3();
    const twin = (M) => API.ownRnd(() => { const f = M.clone(); f.color = M.color; f.emissive = M.emissive; f.userData = M.userData;   // (one colour for both: the season and the light change them together)
      f.onBeforeCompile = (sh, rd) => { M.onBeforeCompile(sh, rd); const F = sh.fragmentShader, a = F.indexOf('  vec3 ouD ='), z = F.indexOf('discard;', a); if (a >= 0 && z > a) sh.fragmentShader = F.slice(0, a) + F.slice(z + 8); };
      f.customProgramCacheKey = () => M.customProgramCacheKey() + '|brez';
      let on = false; const both = () => { if (on) return; on = true; M.dispose(); f.dispose(); on = false; }; M.addEventListener('dispose', both); f.addEventListener('dispose', both);   // (freed together, whichever the meshes hold then)
      return f; });
    root.traverse((o) => { const M = o.material, E = o.isMesh && F.get(M); if (!E) return;
      o.updateWorldMatrix(true, false); const B = (o.userData.vb || (o.isInstancedMesh ? [] : [b.setFromBufferAttribute(o.geometry.attributes.position)])).map(q => q.clone().applyMatrix4(o.matrixWorld)); if (!B.length) return;
      const prev = o.onBeforeRender;
      o.onBeforeRender = function (rd, sc, cam, g, m, gr) { prev.call(this, rd, sc, cam, g, m, gr);
        const f = E.f || (E.f = twin(M)); if (o.material !== M && o.material !== f) return;   // (another material put on it: left alone)
        if (M.version + f.version !== E.v) { f.version = M.version = Math.max(M.version, f.version) + 1; E.v = 2 * M.version; }   // (one compiled afresh: the other too)
        const p = mid.addVectors(cut.uCam.value, cut.uCar.value).multiplyScalar(0.5), d = p.distanceTo(cut.uCar.value) + 11; o.material = B.some(q => q.distanceToPoint(p) < d) ? M : f; }; });   // (round the middle of that line; for the next frame: 5 m to spare)
  }
  // the araucaria indexed (the corners its faces share are transformed once; the same faces, the same look), and its far index without the
  // thin limbs, which at that distance are narrower than a phone's pixel: the trunk and the tufts of needles stay
  function rrArauc(geo) {
    const A = ['position', 'normal', 'color'].map(k => geo.attributes[k]), n = A[0].count, by = new Map(), I = [], keep = [];
    for (let i = 0; i < n; i++) { const key = A.map(a => a.array.slice(i * a.itemSize, (i + 1) * a.itemSize).join()).join('|'); if (!by.has(key)) { const j = by.size; by.set(key, j); keep.push(i); } I.push(by.get(key)); }
    const out = new THREE.BufferGeometry(); A.forEach((a, k) => out.setAttribute(['position', 'normal', 'color'][k], new THREE.BufferAttribute(new a.array.constructor(keep.flatMap(i => [...a.array.slice(i * a.itemSize, (i + 1) * a.itemSize)])), a.itemSize, a.normalized)));
    const P = out.attributes.position.array, C = out.attributes.color.array, L = [];
    for (let t = 0; t < I.length; t += 3) { const v = I.slice(t, t + 3), limb = C[v[0] * 3] > C[v[0] * 3 + 1] && v.some(q => Math.hypot(P[q * 3], P[q * 3 + 2]) > 0.04); if (!limb) L.push(...v); }   // (bark away from the trunk)
    out.setIndex(I); out.computeBoundingSphere(); geo.dispose(); return { geo: out, lite: new THREE.BufferAttribute(new Uint16Array(L), 1) };
  }
  function rrBrez(geo, I, up) {   // the index I without the faces that look up (up 1) or down (-1), within 30 degrees
    const P = geo.attributes.position.array, A = I.array, L = [];
    for (let t = 0; t < A.length; t += 3) { const [a, b, c] = [A[t] * 3, A[t + 1] * 3, A[t + 2] * 3], u = [0, 1, 2].map(k => P[b + k] - P[a + k]), v = [0, 1, 2].map(k => P[c + k] - P[a + k]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      if (n[1] * up < Math.cos(Math.PI / 6) * Math.hypot(...n)) L.push(A[t], A[t + 1], A[t + 2]); }
    return new THREE.BufferAttribute(new Uint16Array(L), 1);
  }
  function rrSonce() {   // the sun of the scene, high or low; ask(scene): looked at when a chunk is drawn, and every chunk's shadow index follows a change
    const S = { hi: false, all: [], sun: null, ask(sc) { const s = S.sun || (S.sun = sc.children.find(o => o.isDirectionalLight)); if (!s) return;
      const a = s.position, b = s.target.position, hi = a.y - b.y > 0.625 * Math.hypot(a.x - b.x, a.z - b.z); if (hi === S.hi) return; S.hi = hi; for (const f of S.all) f(hi); } };
    return S;
  }
  // a chunk's trees in the order of their distance from the road, the nearest first: the camera is always over it, so a near crown is drawn before
  // the ones it hides, and those are not shaded (the same trees, the same picture)
  function rrOdCeste(m) {
    const M = m.instanceMatrix, C = m.instanceColor; if (!M || M.rrOd) return; M.rrOd = true;   // (rrOd: a shadow copy may share it)
    const P = M.array.slice(), K = C && C.array.slice(), D = []; for (let i = 0; i < m.count; i++) D.push([vrNear(P[i * 16 + 12] + m.position.x, P[i * 16 + 14] + m.position.z).dd, i]);
    D.sort((a, b) => a[0] - b[0]); D.forEach(([, i], j) => { M.array.set(P.subarray(i * 16, i * 16 + 16), j * 16); if (K) C.array.set(K.subarray(i * 3, i * 3 + 3), j * 3); });
    M.needsUpdate = true; if (C) C.needsUpdate = true;
  }
  // the chunks just added to root (its children from `from` on); far: the far index; low, high: the shadow's under a low and a high sun (none: the full one, NIZKA)
  function rrDalec(chunks, root, from, far, S, low, high, dalec = RR_DALEC()) {
    const full = chunks.base.index;
    for (let i = from; i < root.children.length; i++) { const m = root.children[i], g = m.geometry; if (!m.isInstancedMesh || g.index !== full) continue;
      const M = m.instanceMatrix.array; let r = 0; for (let k = 0; k < M.length; k += 16) r = Math.max(r, Math.hypot(M[k + 12], M[k + 14]));
      let rest = full; if (low) { g.index = rest = S.hi ? high : low; S.all.push((hi) => { g.index = rest = hi ? high : low; }); }
      m.onBeforeRender = (rd, sc, cam) => { const e = cam.matrixWorld.elements; g.index = Math.hypot(e[12] - m.position.x, e[14] - m.position.z) - r > dalec ? far : full; };
      m.onAfterRender = (rd, sc) => { g.index = rest; if (low) S.ask(sc); }; }
  }
  // the knockable roadside posts: white with a black top
  function rrProps(out, spots, prof) {
    out.propR = 150;
    out.floodLook = { k: 0.5, wet: [0.6, 0.3] };   // (Render.floodLook: the street lamps' pools at half strength; whole, they add up with the headlights' beam to a near-white spot on the wet road at night; wet: on the wet road the pools at 0.6 of that and the lamps' reflections at 0.3, which lie on the same spot)
    out.propFloor = propFloorTable(null, prof);
    const sA = T.startS + 30, sB = T.finishS - 30;
    return out.propStats = roadsideProps(out.props, { spots, postEdge: [1.2, 1.6], postCol: () => 0, exits: 0, apexes: 0, wallEdge: [1.4, 1.9], stacks: [5, 6], rows2: 0, maxLat: T.w + 2,
      floor: out.propFloor, skip: (i) => { const s = i * T.ds; return s < sA || s > sB; } });
  }
  // the mist rising out of the valley: soft banks (sprites) over the low ground below the road, drifting up the cliff and fading out as they rise,
  // then coming up again from below; a fixed pose at t (no car: the world test's pose at time 0)
  function rrMist(M, t) {
    const sc = M.root && M.root.parent, fc = sc && sc.fog ? sc.fog.color : null;   // (the mist in the haze's colour: pale by day, dark at night)
    for (const b of M.L) {
      if (fc) b.s.material.color.copy(fc).multiplyScalar(1.12);
      const ph = (b.p0 + t * b.v / b.H) % 1, k = Math.sin(ph * Math.PI);
      b.s.position.set(b.x + Math.sin(t * 0.013 + b.p0 * 9) * 18, b.y + ph * b.H, b.z + Math.cos(t * 0.011 + b.p0 * 7) * 18);
      b.s.material.opacity = b.a * k * k;
      b.s.scale.set(b.r * (0.8 + 0.4 * ph), b.r * 0.55 * (0.8 + 0.4 * ph), 1);
    }
  }
  // the plateau's rim by the viewpoint, along the map's own line of the cliff (OpenStreetMap natural=cliff, via Overture 2026-12-16.0). The 32 m
  // height model rounds the edge off, so the viewpoint, the helipad and the car parks, which the map has on the level ground up to that line,
  // hung over the slope and the plaza stood on a pillar 50 m high. Level inside the line, a rock face outside it down to the model's ground;
  // only raised, never lowered, and nothing within 9 m of the barriers (vrBlend: the road and its verge keep their ground)
  const RROB = [[-575, -82], [-562, -105], [-554, -111], [-545, -116], [-529, -152], [-530, -158], [-527, -171], [-533, -180], [-542, -189], [-547, -193], [-539, -198], [-529, -201], [-520, -239], [-526, -272], [-530, -297], [-545, -326], [-545, -356], [-592, -356], [-592, -82]];
  function rrRob(x, z, h, dd) {
    if (x < -600 || x > -495 || z < -384 || z > -56 || dd <= 9) return h;
    let ins = false, q = 1e9;
    for (let k = 0, m = RROB.length - 1; k < RROB.length; m = k++) {
      const a = RROB[m], b = RROB[k], ex = b[0] - a[0], ez = b[1] - a[1], u = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez), 0, 1), gx = x - a[0] - ex * u, gz = z - a[1] - ez * u;
      q = Math.min(q, gx * gx + gz * gz);
      if ((a[1] > z) !== (b[1] > z) && x < a[0] + ex * (z - a[1]) / ez) ins = !ins;
    }
    const lev = 409 - 3.5 * sstep(-190, -100, z) - 3 * sstep(-310, -356, z), t = ins ? lev : lev - Math.sqrt(q) * 3.2;
    return t > h ? lerp(h, t, sstep(9, 20, dd)) : h;
  }
  function buildRastro(scene, tex, opts) {
    const R = rng(3311), N = T.N, w = T.w, dens = opts.density || 1, def = T.def, PI = Math.PI;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: caGround, camFloor: caGround, props: [], farClip: true, ownTex: [], dust: [0.55, 0.42, 0.32] };
    vrPrep(); const hGrid0 = API.VR.G.h.slice(); API.VR.hfix = rrRob;   // (before any of the ground is read)
    // the ground as it was before the plateau's rim was raised (a grid of its own): for the places of the rocks (their random sequence runs on along the
    // whole track, so none of them moves) and for the rule of the rails (the barriers' kinds stay as in js/data/ograje.js, which the knocks read)
    const railMap0 = new Map(), prej = (f, x, z) => {
      if (x < -610 || x > -485 || z < -394 || z > -46) return f(x, z);
      const G = API.VR.G, h = G.h, r = G.rail; G.h = hGrid0; G.rail = railMap0; API.VR.hfix = null; try { return f(x, z); } finally { G.h = h; G.rail = r; API.VR.hfix = rrRob; } };
    const slope0 = (x, z) => prej(caSlope, x, z), rail0 = (x, z) => prej(API.caGroundRail, x, z);
    const P = API.VR, iE = N - 1, sStart = T.startS, sFin = T.finishS, base = P.D.base;
    P.c1 = valueNoise2(811, 150); P.c2 = valueNoise2(812, 64); P.c3 = valueNoise2(813, 210); P.c4 = valueNoise2(814, 120); P.c5 = valueNoise2(815, 26);
    P.fin = [T.px[T.finishIdx], T.pz[T.finishIdx]];
    // the buildings (def.bld: the kiosks and halls by the viewpoint, the houses on the plateau): clear of the road and the ponds
    const blds = [];
    for (const b of def.bld || []) {
      let [x, z, L, W, ang, hgt] = b; L = Math.min(L, 40); W = Math.min(W, 22);
      if (L < 2.5 || W < 2.5) continue;
      const c = Math.cos(ang), s = Math.sin(ang), clear = () => { for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const px = x + c * u - s * v, pz = z + s * u + c * v, n = vrNear(px, pz);
        if ((n.i >= 0 && n.dd < 1.5) || vrWater(px, pz).e > -2) return false; } return true; };
      if (clear()) blds.push({ x, z, L, W, ang, hgt });
    }
    // the viewpoint (def.mirante): a level paved plaza on the cliff edge; the car park beside the road past the finish line
    const mir = def.mirante ? { x: def.mirante[0], z: def.mirante[1] } : null;
    if (mir) { const i = T.nearestIdx(mir.x, mir.z); mir.h = T.hy[i] + 0.1; mir.i = i; mir.pad = { x: mir.x, z: mir.z, r: 13, b: 10, h: mir.h }; P.pads.push(mir.pad); }
    const padBeside = (s, r) => { const i = T.idx(s), gd = (sd) => Math.abs(vrFar(T.px[i] + T.nx[i] * sd * r, T.pz[i] + T.nz[i] * sd * r) - T.hy[i]), sd = gd(1) < gd(-1) ? 1 : -1, o = (sd > 0 ? T.br[i] : T.bl[i]) + r + 1;
      return { x: T.px[i] + T.nx[i] * sd * o, z: T.pz[i] + T.nz[i] * sd * o, r, b: 16, h: T.hy[i] - 0.25, sd, i }; };
    const padF = padBeside(sFin + 60, 14); P.pads.push(padF);
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) } };   // (the trees and buildings between the camera and the car fade out)
    const matV = ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 32;   // exclusion circles (buildings, crowds, plots) for the plants and the rocks, hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let L = eh.get(k); if (!L) eh.set(k, L = []); L.push(e); } return e; };
    const excluded = (x, z, own) => { const L = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!L) return false; for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (!(own && e.sc) && dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // (own: without the circles of the look-only side roads and their lamps, e.sc: see the verges)
    for (const b of blds) exclPush(b.x, b.z, Math.hypot(b.L, b.W) / 2 + 2.5);
    exclPush(padF.x, padF.z, padF.r + 4); if (mir) exclPush(mir.x, mir.z, 17);
    out.marks = {}; if (mir) out.marks.Mirante = [mir.x, mir.z];   // (where the landmarks stand: the tests look for them)

    /* ---- terrain tiles, the ponds on the plateau ---- */
    let nFar = 0;
    const tMat = pkGroundMat();
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = caTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; else nFar++;
        const m = new THREE.Mesh(rrTileGeo(ti, tj, on), tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m);
      }
      const wMat = new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 40, specular: 0x24302c });
      for (const L of P.lakes) {   // a 4 m grid, only where the corridor is built: dark peaty water
        const deep = [0.1, 0.16, 0.12], shal = [0.26, 0.32, 0.2], sky = [0.5, 0.58, 0.62];
        const g = new GB(true), uv = (q) => [q[0] / 14, -q[2] / 14];
        const wc = (x, z) => { const e = vrWater(x, z).e, ks = 0.4 * sstep(0.55, 0.8, P.n2(x * 2.2, z * 2.2)); return [0, 1, 2].map(k => lerp(lerp(shal[k], deep[k], sstep(2, 14, e)), sky[k], ks)); };
        for (let zz = Math.floor((L.z0 - 4) / 4) * 4; zz < L.z1 + 4; zz += 4) for (let xx = Math.floor((L.x0 - 4) / 4) * 4; xx < L.x1 + 4; xx += 4) {
          if (vrDist(xx, zz) > 600) continue;
          if (!(caGround(xx, zz) < L.h + 0.4 || caGround(xx + 4, zz) < L.h + 0.4 || caGround(xx, zz + 4) < L.h + 0.4 || caGround(xx + 4, zz + 4) < L.h + 0.4)) continue;
          const A = [xx, L.h, zz], B = [xx + 4, L.h, zz], C = [xx + 4, L.h, zz + 4], D = [xx, L.h, zz + 4];
          g.quadUp(A, B, C, D, [wc(A[0], A[2]), wc(B[0], B[2]), wc(C[0], C[2]), wc(D[0], D[2])], [uv(A), uv(B), uv(C), uv(D)]);
        }
        if (!g.empty) { const m = new THREE.Mesh(g.geometry(), wMat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); }
      }
      for (const b of P.gul) {   // the stream in its bed under the bridge
        const g = new GB(true), cw = [0.3, 0.4, 0.34], hw = Math.min(2.4, b.bw * 0.4), y = b.y + 0.35;
        for (let a = -56; a < 56; a += 4) { const P0 = (q, o) => [b.x + b.nx * q + b.tx * o, y, b.z + b.nz * q + b.tz * o];
          g.quadUp(P0(a, -hw), P0(a, hw), P0(a + 4, hw), P0(a + 4, -hw), [cw, cw, cw, cw], [[a / 14, 0], [a / 14, 0.3], [(a + 4) / 14, 0.3], [(a + 4) / 14, 0]]); }
        const m = new THREE.Mesh(g.geometry(), wMat); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
      out.dyn.water = tex.water;
    }

    /* ---- the road: asphalt with white edge lines and a double yellow centre line, a narrow shoulder, then the verge out to a ditch past the barrier
       line; where the leg below lies far beneath, the concrete retaining wall that holds the road on the cliff (its face out towards the valley);
       on the bridge the deck out to its parapets (120 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    // the concrete road (OSM surface=concrete to 2898 m past the start, asphalt beyond; the user's choice rastro-beton 2, 23. 12. 2026: an even grey
    // concrete, no joints and no marks): its own material with a fine grain, so World.cesta's asphalt wear leaves it alone. The shade is assumed.
    // The shared tyre marks, patches and tar bands begin where the asphalt does (slediOd in js/tracks/rastro.js, the user's choice rastro-asfalt-sledi 2,
    // 23. 12. 2026); the rubber along the driven line stays on the concrete too (docs/zgumirana-linija.md).
    const cTex = (() => { const S = 64, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), im = x.createImageData(S, S), R = rng(2898);
      for (let o = 0; o < im.data.length; o += 4) { const v = 236 + Math.floor(R() * 19); im.data[o] = im.data[o + 1] = im.data[o + 2] = v; im.data[o + 3] = 255; }
      x.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; out.ownTex.push(t); return t; })();
    const cMat = new THREE.MeshLambertMaterial({ map: cTex, vertexColors: true }), iConc = T.idx(sStart + 2898), concC = [0.5, 0.5, 0.485]; out.betonDo = 2898; cMat.userData.wear = cMat.userData.beton = true;   // (wear: the rain darkens it and lies on it as on the asphalt; beton: js/render-cesta.js)
    // at night the road past the headlights' beam a little lighter (the user's decision rastro-noc, 27. 12. 2026): a glow of the road's own colour, so its wear, lines and
    // joints stay; on with the time of day (out.nightK, Render's litWindows: 0 by day). The beam is Render's and stays as it is; the wet road is darker, so it gains less
    const uNoc = { value: 0 }; out.nightK = (k) => { uNoc.value = RR_NOC * k; };
    const nocM = (m) => { const prev = m.onBeforeCompile, key = m.customProgramCacheKey(); m.onBeforeCompile = (sh, rd) => { prev.call(m, sh, rd); sh.uniforms.uRrNoc = uNoc;
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uRrNoc;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * vec3( 0.86, 0.95, 1.12 ) * uRrNoc;'); };
      m.customProgramCacheKey = () => key + '|rrNoc'; return m; };
    nocM(aMat); nocM(cMat);
    const lMat = nocM(new THREE.MeshLambertMaterial({ vertexColors: true })), SL = API.sled(T, { ground: caGround, gCol: rrGCol }), gMat = SL ? SL.mat() : new THREE.MeshLambertMaterial({ map: vrGritTex(), vertexColors: true });
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true });
    const wTex = rrWallTex(); wTex.userData = { rrWall: true }; out.ownTex.push(wTex); const wallMat = new THREE.MeshLambertMaterial({ map: wTex, vertexColors: true }); out.oporniZid = 0;   // (the retaining walls' faces: .oporniZid counts their metres)
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const onBr = new Uint8Array(N), sw = 0.5;
    for (const [a, b] of def.bridges || []) for (let s = sStart + a - 3; s <= sStart + b + 3; s += T.ds / 2) onBr[T.idx(s)] = 1;
    const vProf = (i, side) => { const bar = side > 0 ? T.br[i] : T.bl[i], e = w;
      if (onBr[i]) return [[e + sw, -0.02], [bar - 0.45, -0.02], [bar + 0.58, -0.02], [bar + 0.62, -1.3], [bar + 0.68, -1.4]];
      const y = T.hy[i], gAt = (o) => { const q = side * o; return caGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; }, lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)];
      if (gAt(bar + 0.45) < -2.6) { const r = [[e + sw, -0.02], [bar + 0.3, -0.04], [bar + 0.42, gAt(bar + 0.42) - 0.08], [bar + 1.15, gAt(bar + 1.15) + 0.03], [bar + 1.9, gAt(bar + 1.9) + 0.03]]; r.ret = 1; return r; }   // (a retaining wall: its top flush with the verge; .ret: the roadside wall stands on its coping)
      const p = [[e + sw, -0.02], lift(Math.max(e + sw + 0.6, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]; return SL ? SL.prof(i, side, p) : p; };   // (js/world-sled.js: no ditch and no edge on the barrier's line where no barrier stands)
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    // the roads of the map that meet this one, for the look only (package Realizem E, World.cesta.stranske; def.stranske): measured here,
    // drawn with the road's chunks and the scenery below. The model, the barrier's line and the cars know nothing of them
    const vergeAt = (i, side, d) => { const pr = vp[side > 0 ? 1 : 0][i]; for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    // (the verge as it is drawn between the samples i and i + 1, a share t along, d from the centre line: the profiles' points joined one to one)
    const vergeF = (si, i, t, d) => { const A = vp[si][i], B = vp[si][Math.min(N - 1, i + 1)]; let o0 = lerp(A[0][0], B[0][0], t), y0 = lerp(A[0][1], B[0][1], t);
      for (let k = 1; k < A.length; k++) { const o1 = lerp(A[k][0], B[k][0], t), y1 = lerp(A[k][1], B[k][1], t); if (d <= o1) return lerp(y0, y1, clamp((d - o0) / (o1 - o0 || 1), 0, 1)); o0 = o1; y0 = y1; } return y0; };
    const edgeTone = (i) => { let sd = 1; for (const u of SC.ustja) if (i * T.ds >= u[0] - T.ds && i * T.ds <= u[1] + T.ds) sd = u[2]; const d = sd * w - T.rl[i]; return 0.8 - 0.13 * Math.exp(-d * d / 5.5); };   // (the asphalt's tone at its edge on the mouth's side: shade below)
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: caGround, rob: vergeAt, ton: edgeTone, odprta: true, drzava: 'Brazilija' }) : null;
    if (SC) { out.cestaRob = SC.ustja.slice(); for (const k of SC.krogi) exclPush(k[0], k[1], k[2]).sc = 1; out.stranske = SC.n; }
    // the map's passing places (def.izogibalisca: [x, z] on the centre line, side, length, width in metres): the asphalt widened between the
    // edge line and the barrier, for the look only (the model's edge, the barrier and the grip stay; its spots are kept free of bushes)
    const IZ = (def.izogibalisca || []).map(([x, z, side, len, wid]) => {
      const c = T.nearestIdx(x, z), h = Math.round(len / 2 / T.ds), tp = Math.max(1, Math.round(10 / T.ds)), a = c - h, b = c + h, bar = side > 0 ? T.br : T.bl, r = [];
      for (let i = a; i <= b; i++) r.push([i, Math.max(0.02, Math.min(wid, bar[i] - w - 0.35) * sstep(0, tp, Math.min(i - a, b - i)))]);
      for (const [i, q] of r) if (i % 2 === 0) exclPush(T.px[i] + T.nx[i] * side * (w + q / 2), T.pz[i] + T.nz[i] * side * (w + q / 2), q / 2 + 1).sc = 1;
      return { side, a, b, r };
    });
    out.cestaCelo = IZ.map(q => [q.a * T.ds, q.b * T.ds, q.side]);
    let kanDo = null;   // (how far from the centre line the gutter reaches at a sample, 0 = none: read after the roadside ground is laid)
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a; if (t < 1e-4) return Pt(a, o, y); const p = Pt(a, o, y), q = Pt(a + 1, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a point at a fractional station)
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;
      const shade = (i, o) => { if (i < iConc) return concC; const rl = (T.gl || T.rl)[i]; let k = 0.84 - 0.13 * Math.exp(-((o - rl) * (o - rl)) / 5.5); if (Math.abs(o) > w * 0.88) k -= 0.04; return [k, k, k * 1.02]; };
      const wht = [0.95, 0.95, 0.92], ylw = [0.96, 0.76, 0.16], gc = [0.66, 0.6, 0.54], deck = [0.46, 0.46, 0.445];   // (deck: the bridge's concrete beside the carriageway, OSM bridge + surface=concrete)
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o;
          if (onBr[i]) return k < 3 ? deck : [0.52, 0.51, 0.49];
          const wl = vp[si][i][2][1] < -2.6; if (wl && (k === 1 || k === 2)) { const q = 0.92 + 0.12 * rpHash(i >> 2, 51 + si); return k === 1 ? [0.72 * q, 0.71 * q, 0.67 * q] : [0.5 * q, 0.5 * q, 0.46 * q]; }   // (the retaining wall's coping, its weathered, damp foot)
          if (k === 4) return rrGCol(x, z);
          const sl = k === 2 ? caSlope(x, z) : 0, l = Math.sqrt(1 + sl * sl), c = rrCol(x, z, T.hy[i] + y, 1 / l, wl ? Math.max(0, o - bar) : [0, 1.1, 1.6, 1.6][k]).slice();
          if (k !== 3 || wl) return c; const g = rrGCol(x, z); return [(c[0] + g[0]) / 2, (c[1] + g[1]) / 2, (c[2] + g[2]) / 2]; }));   // (the trodden red earth only by the shoulder, farther out grass to the barrier, as the map's grassland comes up to the road)
          const p1 = vp[si][i][1], x1 = T.px[i] + T.nx[i] * side * p1[0], z1 = T.pz[i] + T.nz[i] * side * p1[0]; a[i].push(!onBr[i] && vp[si][i][2][1] < -2.6 ? rrCol(x1, z1, T.hy[i] + p1[1], 1, 0).slice() : a[i][1]); } return a; });   // ([5]: the verge at the coping: earth and grass up to the wall, only the wall's face is concrete)
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      // the wall's face in four bands from the coping (a, d) to the foot (b, c), so its joints lie level and the stains hang from the coping: the damp dirt under it,
      // the bare concrete, the greenish lower part, the mossy foot. The shades wander along the wall (hashed by the station), the texture runs along the road and down
      const wNoise = (i, si, q, n) => { const f = i / n, k = Math.floor(f), t = f - k; return lerp(rpHash(k, 71 + si * 2 + q * 5), rpHash(k + 1, 71 + si * 2 + q * 5), t * t * (3 - 2 * t)); };
      const wallFace = (gz, i, si, a, b, c, d, inn) => {
        const P = [i, i + 1].map((m, e) => { const t = e ? d : a, f = e ? c : b, h = Math.max(0.05, t[1] - f[1]), n1 = wNoise(m, si, 0, 5), n2 = wNoise(m, si, 1, 17), n3 = wNoise(m, si, 2, 9), k = 0.9 + 0.16 * n2, u = m * T.ds / 24;
          return [[0, 0.8 - 0.14 * n1, 0], [Math.min(0.45 + 0.9 * n1, h * 0.3), 0.9, 0], [h * (0.62 - 0.1 * n3), 0.82, 0.18 + 0.2 * n3], [Math.max(h * 0.7, h - 0.5 - 1.1 * n3), 0.64, 0.5], [h, 0.44, 0.85]].map(([o, v, m2]) => { const q = o / h, g = v * k;
            return { p: [lerp(t[0], f[0], q), t[1] - o, lerp(t[2], f[2], q)], c: [lerp(g, 0.27 * k, m2 * 0.8), lerp(g * 0.99, 0.34 * k, m2 * 0.8), lerp(g * 0.93, 0.2 * k, m2 * 0.8)], uv: [u, 1 - o / 6] }; }); });
        for (let q = 0; q < 4; q++) { const A = P[0][q], B = P[0][q + 1], C = P[1][q + 1], D = P[1][q]; gz.quadO(A.p, B.p, C.p, D.p, null, inn, [A.uv, B.uv, C.uv, D.uv], [A.c, B.c, C.c, D.c]); } };
      // the gutter (canaleta) on the hill's side of the concrete road, past its shoulder: where the ground behind the barrier rises, off the bridge, the passing places and the side
      // roads' mouths, in runs of 20 m or more; a strip laid on the verge, its hollow only in the colours (the model knows nothing of it), its floor dark with silt and moss
      const KD = [0.04, 0.27, 0.55, 0.8].map(q => w + sw + q), kan = [-1, 1].map((side, si) => { const ok = new Uint8Array(N), bar = side > 0 ? T.br : T.bl, rz = SC ? SC.rez[si] : null;
        for (let i = 0; i < iConc; i++) { const at = (e) => { const o = side * (bar[i] + e); return caGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]; };
          ok[i] = bar[i] > KD[3] + 0.35 && !onBr[i] && !(rz && rz[i]) && Math.max(at(3), at(6)) > 0.5 && at(3) > -0.6 && !IZ.some(q => q.side === side && i >= q.a - 1 && i <= q.b + 1) ? 1 : 0; }
        const runs = (v, max) => { for (let a = 0; a < iConc;) { if (ok[a] !== v) { a++; continue; } let b = a; while (b < iConc && ok[b] === v) b++; if ((b - a) * T.ds < max && (v || (a > 0 && b < iConc))) for (let k = a; k < b; k++) if (v || (bar[k] > KD[3] + 0.35 && !onBr[k] && !(rz && rz[k]) && !IZ.some(q => q.side === side && k >= q.a - 1 && k <= q.b + 1))) ok[k] = 1 - v; a = b; } };
        runs(0, 12); runs(1, 20); return ok; });
      out.kanaleta = [0, 1].map(si => { const r = []; for (let i = 0; i < iConc; i++) if (kan[si][i] && kan[si][i + 1]) { const l = r[r.length - 1]; if (l && l[1] === i) l[1] = i + 1; else r.push([i, i + 1]); } return r; });
      // (each run ends in a point against the shoulder over its last 4 samples, not cut off square: kE is the share of its width at a sample)
      const kE = [0, 1].map(si => { const e = new Float32Array(N); for (const [a, b] of out.kanaleta[si]) for (let i = a; i <= b; i++) e[i] = Math.min(1, (i - a) / 4, (b - i) / 4); return e; });
      kanDo = (i, si) => (kan[si][i] ? KD[0] + (KD[3] - KD[0]) * kE[si][i] : 0);
      const kanC = (i, si) => { const n = wNoise(i, si, 3, 4), m = wNoise(i, si, 4, 11), k = 0.82 + 0.2 * m, d = 0.75 + 0.35 * n, g = 0.35 + 0.5 * m; return [[0.86 * k, 0.85 * k, 0.79 * k], [lerp(0.46, 0.3, g) * d, lerp(0.44, 0.34, g) * d, lerp(0.38, 0.2, g) * d], [lerp(0.38, 0.27, g) * d, lerp(0.36, 0.31, g) * d, lerp(0.31, 0.18, g) * d], [0.8 * k, 0.8 * k, 0.72 * k]]; };
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gr = new GB(true), grc = new GB(true), gl = new GB(), gs = new GB(true), gv = new GB(true), gz = new GB(true), cE = Math.min(c0 + 60, N - 1);
        for (const si of [0, 1]) { const o0 = si ? w - 0.45 : -(w - 0.3), o1 = si ? w - 0.3 : -(w - 0.45);   // (the white edge lines, open at the side roads' mouths)
          for (const run of SC ? SC.tek(si, 2, c0, cE) : [Array.from({ length: cE - c0 + 1 }, (_, k) => c0 + k)]) for (let k = 0; k + 1 < run.length; k++) { const f0 = run[k], f1 = run[k + 1];
            gl.quadUp(PtF(f0, o0, 0.036), PtF(f0, o1, 0.036), PtF(f1, o1, 0.036), PtF(f1, o0, 0.036), [wht, wht, wht, wht]); } }
        for (let i = c0; i < cE; i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, s0 = i * T.ds / 6, s1 = j * T.ds / 6;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            (j <= iConc ? grc : gr).quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          for (const [o0, o1] of [[-0.21, -0.09], [0.09, 0.21]]) gl.quadUp(Pt(i, o0, 0.036), Pt(i, o1, 0.036), Pt(j, o1, 0.036), Pt(j, o0, 0.036), [ylw, ylw, ylw, ylw]);
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, br = onBr[i] && onBr[j], ci = vc[si][onBr[i] && !br ? j : i], cj = vc[si][onBr[j] && !br ? i : j], qi = vp[si][i], qj = vp[si][j], sc = br ? deck : gc;   // (the deck ends in a clean edge at the abutment: the piece before it has the verge's own colours)
            (br ? grc : gs).quadUp(Pt(i, side * w, 0.012), Pt(i, side * (w + sw), -0.02), Pt(j, side * (w + sw), -0.02), Pt(j, side * w, 0.012), [sc, sc, sc, sc], [[0, s0], [sw / 4, s0], [sw / 4, s1], [0, s1]]);
            if (kan[si][i] && kan[si][j]) { const A = kanC(i, si), B = kanC(j, si), D = (m) => KD.map(d => KD[0] + (d - KD[0]) * kE[si][m]), Di = D(i), Dj = D(j), y = (m, L) => L.map(d => vergeAt(m, side, d) + 0.03), yi = y(i, Di), yj = y(j, Dj);
              for (let k = 0; k < 3; k++) grc.quadUp(Pt(i, side * Di[k], yi[k]), Pt(i, side * Di[k + 1], yi[k + 1]), Pt(j, side * Dj[k + 1], yj[k + 1]), Pt(j, side * Dj[k], yj[k]), [A[k], A[k + 1], B[k + 1], B[k]], [[Di[k] / tileL, v0], [Di[k + 1] / tileL, v0], [Dj[k + 1] / tileL, v1], [Dj[k] / tileL, v1]]); }
            for (let k = 0; k < 4; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (k === 1 && (qi[2][1] < -2.6 || qj[2][1] < -2.6)) { wallFace(gz, i, si, a, b, c, d, Pt(i, 0, Math.min(qi[2][1], qj[2][1]) * 0.5)); out.oporniZid += T.ds; }   // (the wall's face: out, towards the leg below)
              else (br && k < 2 ? grc : gv).quadUp(a, b, c, d, [ci[k], ci[k ? k + 1 : 5], cj[k ? k + 1 : 5], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
          }
        }
        if (SL) SL.tla(gv, vp, c0, Math.min(c0 + 60, N));
        addM(gr, aMat); addM(grc, cMat); addM(gl, lMat); addM(gs, sMat); addM(gv, gMat); addM(gz, wallMat);
        if (SC) { const gb = new RB(true); SC.robovi(gb, c0, Math.min(c0 + 60, N), rrGCol); addM(gb, gMat); }   // (the side roads' shoulders: the ground's colour and material)
      }
      if (SC) { const sM = nocM(aMat.clone()); for (const g of SC.asfalt(RB, rrGCol)) { const m = addM(g, sM); if (m) m.userData.stranska = 1; } }   // (their strips: a clone of the asphalt's material)
      if (IZ.length) { const gi = new GB(true), iM = nocM(cMat.clone()); iM.polygonOffset = true; iM.polygonOffsetFactor = -1; iM.polygonOffsetUnits = -2;   // (the passing places: one mesh, a clone of the asphalt's material)
        const lay = (i, side, d) => Math.max(vergeAt(i, side, d) + 0.03, lerp(0.02, -0.06, (d - w) / 3));   // (a slight fall to the outside, never under the verge)
        for (const { side, r } of IZ) for (let k = 0; k + 1 < r.length; k++) {
          const row = ([i, q]) => [0, 1 / 3, 2 / 3, 1].map(t => { const d = w - 0.02 + q * t, y = lay(i, side, d), s = shade(i, side * w)[0] - (i < iConc ? (t === 1 ? 0.05 : 0.02) : t === 1 ? 0.12 : 0.07); return { p: Pt(i, side * d, y), c: [s, s, s * 1.02], uv: [(side * d + w) / tileL, i * T.ds / tileL], f: Pt(i, side * (d + 0.12), vergeAt(i, side, d + 0.12) - 0.03) }; });
          const A = row(r[k]), B = row(r[k + 1]);
          for (let t = 0; t < 3; t++) gi.quadUp(A[t].p, A[t + 1].p, B[t + 1].p, B[t].p, [A[t].c, A[t + 1].c, B[t + 1].c, B[t].c], [A[t].uv, A[t + 1].uv, B[t + 1].uv, B[t].uv]);
          gi.quadUp(A[3].p, A[3].f, B[3].f, B[3].p, [A[3].c, A[3].c, B[3].c, B[3].c], [A[3].uv, A[3].uv, B[3].uv, B[3].uv]); }   // (the asphalt's broken outer edge down to the verge)
        addM(gi, iM); }
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1];   // chequered start and finish lines, a white line at each checkpoint
      for (const s0 of [sStart, sFin]) { const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.045;
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); }
      for (const s0 of T.cpS) { const a = atSf(s0 - 0.25, -w + 0.1), b = atSf(s0 - 0.25, w - 0.1), c = atSf(s0 + 0.25, w - 0.1), d = atSf(s0 + 0.25, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat);
    }

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110), fac = new Chunks(110, true), ban = new GB(true), ban2 = new GB(true), W1 = [1, 1, 1];   // (fac: the walls with windows; ban: the race's boards, ban2: the signs)
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.12, 0.55, 0.3], [0.96, 0.82, 0.12], [0.95, 0.95, 0.95], [0.14, 0.26, 0.62], [0.84, 0.14, 0.12], [0.2, 0.62, 0.38], [0.98, 0.86, 0.2], [0.12, 0.14, 0.2], [0.46, 0.7, 0.92], [1, 0.55, 0.1]];
    // How far beyond the barrier line the cars get at sample i of a side (m; 0: a barrier holds them there). Measured with the core (96,000 runs off the
    // road, four cars, 25 to 60 m/s, up to the rescue): 23.7 m where nothing stands, and past the end of a barrier 22.3 to 20 m, 15.2 to 30, 13.5 to 40, 7.3 to 100.
    // People stand beyond it; the posts, the tape and the cones within it are knocked over.
    const odDo = [-1, 1].map(side => { const og = side > 0 ? T.ogr : T.ogl, d = new Float32Array(N).fill(1e9); if (!og) return d;
      for (let i = 0; i < N; i++) d[i] = og[i] === -1 ? 0 : i ? d[i - 1] + T.ds : 1e9; for (let i = N - 2; i >= 0; i--) d[i] = Math.min(d[i], d[i + 1] + T.ds); return d; });
    const doseg = (i, side) => { const d = odDo[side > 0 ? 1 : 0][clamp(i, 0, N - 1)]; return d <= 20 ? 25 : d <= 30 ? 16.5 : d <= 40 ? 14.5 : d <= 50 ? 8.5 : d <= 100 ? 8 : 0; };
    const vDosegu = (x, z) => { for (let i = 0; i < N; i++) { const dx = x - T.px[i], dz = z - T.pz[i]; if (dx * dx + dz * dz > 2500 || Math.abs(dx * T.tx[i] + dz * T.tz[i]) > T.ds) continue;
      const l = dx * T.nx[i] + dz * T.nz[i], r = doseg(i, l < 0 ? -1 : 1); if (r > 0 && Math.abs(l) < (l > 0 ? T.br[i] : T.bl[i]) + r) return true; } return false; };
    const CR = crowdCtx({ gH: caGround, near: (x, z) => vrNear(x, z).dd, excluded, maxSlope: 0.6, water: (x, z) => vrWater(x, z).e > -4, shirts: fans }), crSoft = new Set();
    const bannerQ = (cx, cy, cz, tx, tz, W, H, v0, v1, u0, u1, gb, tilt) => {   // double-sided board (bottom centre cx, cy, cz) readable from +t and -t; atlas cell u0..u1 x v0..v1; tilt leans its top towards +t
      const ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa; u0 = u0 || 0; u1 = u1 == null ? 1 : u1;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        (gb || ban).quadO(A, B, C, D, W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const row = (k) => [1 - (k + 1) / 8, 1 - k / 8];   // atlas row k (0 = top) -> [v0, v1]
    const board = (k) => { const v1 = 1 - (4 + Math.floor(k / 2)) / 8; return [v1 - 1 / 8, v1, (k % 2) * 0.5, (k % 2) * 0.5 + 0.5]; };   // a place board of the second atlas: [v0, v1, u0, u1]
    const signAt = (s, side, k, o) => { const [bx, bz, bi] = onSide(s, side, o || 1.4); if (excluded(bx, bz)) return;   // a place board on a post, facing the cars coming up
      const by = caGround(bx, bz), [v0, v1, u0, u1] = board(k); box(scen.get(bx, bz), bx, by - 0.2, bz, 0.1, 2.6, 0.1, T.hd[bi], [0.6, 0.61, 0.63]); bannerQ(bx, by + 1.7, bz, -T.tx[bi], -T.tz[bi], 3.2, 0.8, v0, v1, u0, u1, ban2); exclPush(bx, bz, 2); };
    const arch = (s, rowK, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(rowK, i);
      else {
        box(g, x - nx * L1, y - 0.6, z - nz * L1, 0.6, 7.4, 0.6, hd, postCol); box(g, x + nx * L2, y - 0.6, z + nz * L2, 0.6, 7.4, 0.6, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.55, 0.65, L1 + L2 + 0.6, hd, beamCol);
        const [v0, v1] = row(rowK); bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 12.8, 1.6, v0, v1);
      }
      const e = exclPush(x, z, Math.max(L1, L2) + 6); crSoft.add(e); return [x, y, z, i];
    };
    const person = (x, z, ro, col) => crowdPut(CR, x, caGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: col || fans[Math.floor(R() * fans.length)] }, 1);
    const carCols = [[0.85, 0.85, 0.83], [0.72, 0.12, 0.1], [0.12, 0.28, 0.6], [0.16, 0.16, 0.18], [0.6, 0.62, 0.64], [0.24, 0.45, 0.28], [0.95, 0.95, 0.94]];

    /* ---- the buildings: kiosks and halls by the viewpoint, houses on the plateau (plastered walls with windows, tiled or metal roofs) ---- */
    let nBld = 0;
    {
      const RB = rng(3321), walls = [[0.95, 0.94, 0.9], [0.93, 0.88, 0.76], [0.9, 0.84, 0.7]], roofs = [[0.6, 0.28, 0.18], [0.52, 0.24, 0.16]], woods = [[0.42, 0.28, 0.16], [0.5, 0.34, 0.2], [0.36, 0.24, 0.15]];
      // (the user's choice rastro-stavbe 1, 23. 12. 2026: low houses of one floor, light plaster, a brick-red roof; an upper floor only on the two
      // public buildings by the finish: the two largest within 160 m of the line. The map gives the outlines only: floors and colours are assumed)
      const fX = T.px[T.idx(sFin)], fZ = T.pz[T.idx(sFin)], pub = blds.filter(b => Math.hypot(b.x - fX, b.z - fZ) < 160).sort((a, b) => b.L * b.W - a.L * a.W).slice(0, 2);
      for (const b of blds) {
        const c = Math.cos(b.ang), s = Math.sin(b.ang); let lo = 1e9, hi = -1e9;
        for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const y = caGround(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
        const fl = pub.includes(b) ? 2 : 1;
        // (on a slope the house stands on a plastered lower wall, weathered at its foot, not on one tall dark plinth: that is left as a band of stone under the floor)
        if (hi - lo > 0.9) { const gb = scen.get(b.x, b.z), hh = hi - lo + 0.15; box(gb, b.x, lo - 0.5, b.z, b.L + 0.12, 1.0, b.W + 0.12, b.ang, [0.5, 0.47, 0.42]); box(gb, b.x, lo + 0.5, b.z, b.L + 0.02, hh - 0.5, b.W + 0.02, b.ang, [0.78, 0.74, 0.65]); lo = hi + 0.35; }
        vrHouse(scen.get(b.x, b.z), fac.get(b.x, b.z), b.x, lo, hi, b.z, b.ang, b.L, b.W, fl, { wall: walls[Math.floor(RB() * walls.length)], wood: vary(woods[Math.floor(RB() * 3)], RB, 0.1), roof: vary(roofs[Math.floor(RB() * roofs.length)], RB, 0.1) });
        CR.block(b.x, b.z, b.L + 1, b.W + 1, b.ang); nBld++;
      }
    }
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt(T.hy[T.idx(s)])));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, at: vergeAt, ground: caGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- LARGADA (the start, in the forest below the hairpins): gantry with the start lights, the timing hut, the road closed behind it ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i];
      if (!TB) {
        box(scen.get(x, z), x, y + 6.75, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.3, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      const [hx, hz] = onSide(sStart - 5, -1, 3.2), hy = caGround(hx, hz), gh = scen.get(hx, hz);   // the timing hut
      box(gh, hx, hy, hz, 4.0, 2.7, 2.8, T.hd[i], [0.92, 0.9, 0.84], [0.5, 0.3, 0.2], true); box(gh, hx, hy + 1.3, hz, 4.05, 0.9, 2.85, T.hd[i], [0.2, 0.3, 0.42], null, true); gable(gh, hx, hy + 2.7, hz, 4.4, 3.2, 1.1, T.hd[i], [0.6, 0.28, 0.18], [0.92, 0.9, 0.84]);
      exclPush(hx, hz, 5); CR.block(hx, hz, 4.2, 3, T.hd[i]);
      const e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];   // the end of the road: concrete blocks across it
      for (let o = -T.bl[0]; o < T.br[0]; o += 2.05) { const bx = e0[0] + T.nx[0] * (o + 1), bz = e0[1] + T.nz[0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      { const [bx, bz, bi] = onSide(sStart + 16, 1, 1.6), by = caGround(bx, bz), gb = scen.get(bx, bz), [v0, v1] = row(7);   // the race's banner beside the road after the line
        for (const o of [-3.3, 3.3]) box(gb, bx + T.tx[bi] * o, by - 0.2, bz + T.tz[bi] * o, 0.14, 3.0, 0.14, T.hd[bi], [0.3, 0.3, 0.32]);
        bannerQ(bx, by + 1.5, bz, -T.nx[bi], -T.nz[bi], 6.6, 0.82, v0, v1); exclPush(bx, bz, 4.5); }
      signAt(sStart + 60, 1, 6);   // CURVAS SINUOSAS
    }

    /* ---- the checkpoints: a green gantry "CPn  altitude" ---- */
    T.cpS.forEach((s, k) => arch(s, 2 + k, [0.86, 0.86, 0.88], [0.12, 0.42, 0.25]));

    /* ---- CHEGADA (the viewpoint): chequered gantry, the viewpoint's sign, the plaza on the cliff edge with its railing and the people looking out
       over the hairpins, the car park; the road closed farther on ---- */
    {
      arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      // the viewpoint's sign (a board on posts leaning back): on the side the map has the viewpoint on (def.mirante), at the first place past the
      // line where the whole board stands clear of the map's side roads (SC.krogi) and street lamps; without a free place where it stood before
      const sdP = padF.sd, iF = T.idx(sFin), sdM = mir ? ((mir.x - T.px[iF]) * T.nx[iF] + (mir.z - T.pz[iF]) * T.nz[iF] > 0 ? 1 : -1) : sdP;
      const sgFree = ([x, z, i]) => [-2.9, 0, 2.9].every(o => { const qx = x + T.nx[i] * o, qz = z + T.nz[i] * o;
        return !(SC && SC.krogi.some(k => Math.hypot(qx - k[0], qz - k[1]) < k[2] + 1)) && !(def.svetilke || []).some(l => Math.hypot(qx - l[0], qz - l[1]) < 4); });
      let sg = null; for (const sd of [sdM, -sdM]) for (const o of [18, 24, 30, 36, 42, 12]) { if (sg) break; const q = onSide(sFin + o, sd, 3.2); if (sgFree(q)) sg = q; }
      const [sx, sz, si] = sg || onSide(sFin + 18, sdP, 3.2), sy = caGround(sx, sz), gs = scen.get(sx, sz), tl = 0.9, W2 = 7, H2 = W2 / 8;
      for (const o of [-2.9, 2.9]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.26, 1.3, 0.26, T.hd[si], [0.36, 0.24, 0.14]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.26, 1.25 + H2 * Math.cos(tl), 0.26, T.hd[si], [0.36, 0.24, 0.14]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.5, 0.65, W2 + 1.1, T.hd[si], [0.42, 0.36, 0.32], [0.5, 0.44, 0.38]);
      { const [v0, v1] = row(6); bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, v0, v1, 0, 1, null, tl); }
      exclPush(sx, sz, 5);
      signAt(sFin + 110, -sdP, 1);   // BOM JARDIM DA SERRA ahead
      const hh = T.hd[padF.i], c = Math.cos(hh), sn = Math.sin(hh);
      for (let k = 0; k < 10; k++) { const a = -12 + (k % 5) * 6, b = (k < 5 ? -4.5 : 4.5) * sdP, px = padF.x - sn * b + c * a, pz = padF.z + c * b + sn * a; if (vrNear(px, pz).dd < 1.5 || k === 2 || k === 7) continue;
        parkOn(caCar, caGround, 4.4, scen.get(px, pz), px, caGround(px, pz), pz, hh + PI / 2, vary(carCols[k % carCols.length], R, 0.2)); }
      for (let k = 0; k < 12; k++) { const px = padF.x + (R() - 0.5) * 22, pz = padF.z + (R() - 0.5) * 22; if (vrNear(px, pz).dd < 1) continue; if (vDosegu(px, pz)) { R(); R(); continue; } person(px, pz, R() * TAU); }
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;   // the end of the road: concrete blocks across it
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.05) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; box(scen.get(bx, bz), bx, T.hy[iE] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[iE], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      if (mir) {   // the plaza: stone paving, a railing round its outer half (the side away from the road, over the cliff), benches, the people at the railing
        const g = scen.get(mir.x, mir.z), y = mir.h, rx = mir.x - T.px[mir.i], rz = mir.z - T.pz[mir.i], rl = Math.hypot(rx, rz) || 1, ox = rx / rl, oz = rz / rl, oa = Math.atan2(oz, ox), rr = 11;
        const pv = new GB(); for (let k = 0; k < 16; k++) { const a0 = k / 16 * TAU, a1 = (k + 1) / 16 * TAU, col = k % 2 ? [0.62, 0.6, 0.56] : [0.66, 0.64, 0.6];
          pv.quadUp([mir.x, y + 0.06, mir.z], [mir.x + Math.cos(a0) * rr, y + 0.06, mir.z + Math.sin(a0) * rr], [mir.x + Math.cos(a1) * rr, y + 0.06, mir.z + Math.sin(a1) * rr], [mir.x, y + 0.06, mir.z], [col, col, col, col]); }
        addM(pv, matV);
        const rail = [0.2, 0.22, 0.24], post = [0.3, 0.32, 0.34];
        for (let k = -9; k <= 9; k++) { const a = oa + k / 9 * 1.45, a2 = oa + (k + 1) / 9 * 1.45, px = mir.x + Math.cos(a) * rr, pz = mir.z + Math.sin(a) * rr;
          box(g, px, y - 0.3, pz, 0.12, 1.4, 0.12, a, post, null, true);
          if (k < 9) { const qx = mir.x + Math.cos(a2) * rr, qz = mir.z + Math.sin(a2) * rr; for (const hgt of [0.5, 1.08]) ouRod(g, [px, y + hgt, pz], [qx, y + hgt, qz], 0.035, rail, 4); }
          if (k % 2 === 0 && k > -8 && k < 8) { const d = rr - 0.9 - R() * 0.4, fx = mir.x + Math.cos(a) * d, fz = mir.z + Math.sin(a) * d, col = fans[Math.floor(R() * fans.length)]; if (!vDosegu(fx, fz)) crowdPut(CR, fx, y + 0.06, fz, Math.cos(a), Math.sin(a), { col }, 1); } }
        for (const k of [-1, 1]) { const a = oa + PI + k * 0.7, bx = mir.x + Math.cos(a) * 6, bz = mir.z + Math.sin(a) * 6; box(g, bx, y + 0.06, bz, 2.0, 0.45, 0.5, a + PI / 2, [0.46, 0.32, 0.2], null, true); }
        { const a = oa + PI * 0.75, bx = mir.x + Math.cos(a) * 8.5, bz = mir.z + Math.sin(a) * 8.5, [v0, v1, u0, u1] = board(4);   // its name board
          box(g, bx, y - 0.2, bz, 0.1, 2.6, 0.1, 0, [0.36, 0.24, 0.14]); bannerQ(bx, y + 1.7, bz, Math.cos(oa), Math.sin(oa), 3.2, 0.8, v0, v1, u0, u1, ban2); }
        CR.block(mir.x, mir.z, 2 * rr + 2, 2 * rr + 2, 0);
      }
    }

    /* ---- to 2568 m past the start a concrete wall 1 m high on the barrier's line on both sides (OSM barrier=wall, concrete, height 1; the user's
       choice rastro-zid 1, 23. 12. 2026: the wall in place of the W-beam and the marker posts, on the line the cars hit already, so the collision
       stays where it was; open across a side road's mouth; its foot follows the verge down, so it stands in the ground wherever the verge falls to the
       ditch, on a retaining wall's coping it is thinner, an end has a face, and it runs into the bridge's parapet and into the W-beam); beyond it guardrails where the ground falls away and round the outside of the bends
       (on the bridge a concrete parapet), a marker post every ~50 m where there is neither (knockable where it fits: rrProps) ---- */
    let nRail = 0, zid = null;   // (zid: the wall's samples, [left, right])
    {
      const mkPosts = [], need = [new Uint8Array(N), new Uint8Array(N)];
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 8); k <= Math.min(N - 1, c.i1 + 8); k++) need[sd][k] = 1; }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];
        for (const d of [4, 8, 13, 19, 26]) { const o = side * (bar + d);
          if (rail0(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 8 ? 2.4 : 2.4 + (d - 8) * 0.35)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      const iWall = T.idx(sStart + 2568), wl = zid = [new Uint8Array(N), new Uint8Array(N)];
      const zidF = [new Float32Array(N), new Float32Array(N)], zidO = [new Float32Array(N), new Float32Array(N)];   // (the wall's foot from the road's height and how far its outer face stands past Q's line, [left, right])
      const iS0 = T.idx(sStart + 40), iS1 = T.idx(sFin - 40), steel = [0.8, 0.82, 0.84], steelB = [0.56, 0.58, 0.6], postC = [0.48, 0.49, 0.52];
      for (const side of [-1, 1]) {
        const nd = need[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1 || onBr[i]) nd[i] = 0;
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 12) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }
        const open = SC ? SC.rez[side > 0 ? 1 : 0] : null;   // (a side road's mouth: no rail and no marker post across it)
        if (open) for (let i = 0; i < N; i++) if (open[i] & 1) nd[i] = 0;
        const wz = wl[side > 0 ? 1 : 0]; for (let i = 0; i <= iWall; i++) if (!onBr[i] && !(open && open[i] & 1)) { wz[i] = 1; nd[i] = 0; }
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6) for (let k = i; k < j; k++) nd[k] = 0; i = j; }
        for (let i = 0; i < N - 1; i++) if (wz[i] && !wz[i + 1] && !onBr[i + 1]) for (let k = i + 1; k <= i + 3 && k < N; k++) if (nd[k]) { for (let m = i + 1; m < k; m++) if (!(open && open[m] & 1)) nd[m] = 1; break; }   // (the W-beam begins at the wall's end: no gap of a sample or two between them)
        // inside a hairpin the barrier's line (further out than the bend's own radius) folds back on itself: the wall is drawn to where its two
        // legs meet and the loop past it is left out, for the look only (cut: the piece's drawn share, null = left out; [side, m, m] in out.zidZanke for the tests)
        const cut = new Map(); {
          const lx = (i) => T.px[i] + T.nx[i] * side * (bar[i] + 0.07), lz = (i) => T.pz[i] + T.nz[i] * side * (bar[i] + 0.07), has = (i) => (wz[i] && wz[i + 1]) || (nd[i] && nd[i + 1]);
          const meet = (i, j) => { const ax = lx(i + 1) - lx(i), az = lz(i + 1) - lz(i), bx = lx(j + 1) - lx(j), bz = lz(j + 1) - lz(j), q = ax * bz - az * bx, cx = lx(j) - lx(i), cz = lz(j) - lz(i); if (Math.abs(q) < 1e-9) return null;
            const t = (cx * bz - cz * bx) / q, u = (cx * az - cz * ax) / q; return t >= 0 && t < 1 && u >= 0 && u < 1 ? [t, u] : null; };
          for (let i = 0; i < N - 3; i++) if (has(i)) for (let j = Math.min(N - 2, i + 20); j > i + 1; j--) { const m = has(j) && Math.abs(T.hy[i] - T.hy[j]) < 1.2 ? meet(i, j) : null; if (!m) continue;
            cut.set(i, [0, m[0]]); for (let k = i + 1; k < j; k++) cut.set(k, null); cut.set(j, [m[1], 1]); (out.zidZanke = out.zidZanke || []).push([side, (i + m[0]) * T.ds - sStart, (j + m[1]) * T.ds - sStart]); i = j; break; }
        }
        // the wall's foot: 0.12 m under the lowest verge beneath its two faces, measured along each piece as it is drawn (never above the old 0.35 m below the road)
        const si = side > 0 ? 1 : 0, zf = zidF[si].fill(-0.35), zo = zidO[si];
        const str = (k) => k >= 0 && k + 2 < N && wz[k] && wz[k + 1] && wz[k + 2] && !cut.has(k) && !cut.has(k + 1) && Math.abs(Math.sin(T.hd[k + 2] - T.hd[k])) < 0.05;   // (two samples a piece where the road runs straight)
        for (let i = 0; i < N; i++) zo[i] = vp[si][i].ret ? 0.16 : 0.25;
        for (let i = 0; i < N - 1; i++) { if (!(wz[i] && wz[i + 1]) || (i % 2 && str(i - 1))) continue; const j = !(i % 2) && str(i) ? i + 2 : i + 1, n = (j - i) * 8; let m = -0.23;
          for (let q = 0; q <= n; q++) { const u = q / n, f = i + u * (j - i), k = Math.min(j - 1, Math.floor(f)), t = f - k, b = lerp(bar[i], bar[j], u); m = Math.min(m, vergeF(si, k, t, b + 0.07), vergeF(si, k, t, b + 0.12 + lerp(zo[i], zo[j], u))); }
          zf[i] = Math.min(zf[i], m - 0.12); zf[j] = Math.min(zf[j], m - 0.12); }
        // the wall's weathered concrete (colours at the corners only, no vertex more): green and dark at the damp foot, streaks and lichen that wander along the coping, the outer face, in the
        // shade of the forest, greener. e: 0 the face to the road, 1 the outer face, 2 the coping's inner edge, 3 its outer edge; up: 1 the top, 0 the foot
        const zN = (i, n, q) => { const f = i / n, k = Math.floor(f), t = f - k; return lerp(rpHash(k, 177 + side + q * 7), rpHash(k + 1, 177 + side + q * 7), t * t * (3 - 2 * t)); };
        const zC = (i, e, up) => { const a = zN(i, 3, 0), b = zN(i, 13, 1), c = zN(i, 6, 2), v = [0.68, 0.58, 0.77, 0.7][e] * (0.86 + 0.2 * b) * (1 - 0.32 * sstep(0.6, 0.9, a)), m = up ? (e > 1 ? 0.6 * sstep(0.58, 0.9, c) : 0.05 + 0.2 * c) + (e === 3 ? 0.08 : 0) : (e === 1 ? 0.6 : 0.3 + 0.35 * c), k = up ? 1 : 0.76;
          return [lerp(v, 0.33, m) * k, lerp(v * 0.985, 0.38, m) * k, lerp(v * 0.94, 0.23, m) * k]; };
        const zS = (g, i, j, a, b, c, d, a2, b2, c2, d2, inn) => { g.quadO(a, b, c, d, null, inn, null, [zC(i, 0, 0), zC(j, 0, 0), zC(j, 0, 1), zC(i, 0, 1)]); g.quadO(a2, b2, c2, d2, null, inn, null, [zC(i, 1, 0), zC(j, 1, 0), zC(j, 1, 1), zC(i, 1, 1)]);
          g.quadO(d, c, c2, d2, null, inn, null, [zC(i, 2, 1), zC(j, 2, 1), zC(j, 3, 1), zC(i, 3, 1)]); };   // (a piece from i to j: the road's face, the outer face, the coping)
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        for (let i = 0; i < N - 1; i++) {
          const g = scen.get(T.px[i], T.pz[i]), both = (a) => a[i] && a[i + 1];
          if (cut.has(i)) {   // (a piece cut where the legs meet: the wall or the W-beam to that point, the wall with its end face)
            const c = cut.get(i); if (!c) continue; const [u0, u1] = c, j = i + 1, P = (u, yi, yj, ei, ej) => { const p = Q(i, yi, ei), r = Q(j, yj, ej); return [lerp(p[0], r[0], u), lerp(p[1], r[1], u), lerp(p[2], r[2], u)]; };
            if (both(wz)) { const vC = (u, e, up) => zC(u < 0.5 ? i : j, e, up), B = (u, o) => P(u, zf[i], zf[j], o ? zo[i] : -0.05, o ? zo[j] : -0.05), H = (u, o) => P(u, 1, 1, o ? zo[i] : -0.05, o ? zo[j] : -0.05), inn = P((u0 + u1) / 2, 0.4, 0.4, 0.1, 0.1), e = u1 < 1 ? u1 : u0;
              for (const [A, D, e] of [[B(u0), H(u0), 0], [B(u0, 1), H(u0, 1), 1]]) g.quadO(A, B(u1, e), H(u1, e), D, null, inn, null, [vC(u0, e, 0), vC(u1, e, 0), vC(u1, e, 1), vC(u0, e, 1)]);
              g.quadO(H(u0), H(u1), H(u1, 1), H(u0, 1), null, inn, null, [vC(u0, 2, 1), vC(u1, 2, 1), vC(u1, 3, 1), vC(u0, 3, 1)]);
              g.quadO(B(e), B(e, 1), H(e, 1), H(e), vC(e, 0, 1), inn);
            } else { const a = P(u0, 0.45, 0.45), b = P(u1, 0.45, 0.45), k = P(u1, 0.8, 0.8), d = P(u0, 0.8, 0.8); g.quadO(a, b, k, d, steel, Q(i, 0.6, 3)); g.quadO(a, b, k, d, steelB, Q(i, 0.6, -3)); }
          } else if (both(onBr)) {   // the bridge: a concrete parapet
            const a = Q(i, -0.1, -0.05), b = Q(i + 1, -0.1, -0.05), c = Q(i + 1, 0.95, -0.05), d = Q(i, 0.95, -0.05), a2 = Q(i, -0.1, 0.4), b2 = Q(i + 1, -0.1, 0.4), c2 = Q(i + 1, 0.95, 0.4), d2 = Q(i, 0.95, 0.4), inn = Q(i, 0.4, 0.18);
            zS(g, i, i + 1, a, b, c, d, a2, b2, c2, d2, inn);
          } else if (wz[i] && wz[i + 1]) {   // the roadside wall: 1 m high, 0.3 m thick, its foot in the verge (two samples a piece where the road runs straight)
            if (i % 2 && str(i - 1)) continue; const j = !(i % 2) && str(i) ? i + 2 : i + 1;
            const a = Q(i, zf[i], -0.05), b = Q(j, zf[j], -0.05), c = Q(j, 1.0, -0.05), d = Q(i, 1.0, -0.05), a2 = Q(i, zf[i], zo[i]), b2 = Q(j, zf[j], zo[j]), c2 = Q(j, 1.0, zo[j]), d2 = Q(i, 1.0, zo[i]), inn = Q(i, 0.4, 0.1);
            zS(g, i, j, a, b, c, d, a2, b2, c2, d2, inn);
            if (i === 0) g.quadO(a, a2, d2, d, zC(0, 0, 1), Q(1, 0.4, 0.1));   // (its face at the road's very beginning)
          } else if ((wz[i] && onBr[i + 1]) || (onBr[i] && wz[i + 1])) {   // the wall runs into the bridge's parapet: one piece from the one's section to the other's
            const k = wz[i] ? i : i + 1, F = zf[k], E = (m) => (m === k ? zo[k] : 0.4), H = (m) => (m === k ? 1.0 : 0.95), j = i + 1;
            const a = Q(i, F, -0.05), b = Q(j, F, -0.05), c = Q(j, H(j), -0.05), d = Q(i, H(i), -0.05), a2 = Q(i, F, E(i)), b2 = Q(j, F, E(j)), c2 = Q(j, H(j), E(j)), d2 = Q(i, H(i), E(i)), inn = Q(i, 0.4, 0.1);
            zS(g, i, j, a, b, c, d, a2, b2, c2, d2, inn);
          } else if (wz[i]) {   // the wall's end: its end face, and the W-beam out of it where one follows (its first post past the wall)
            g.quadO(Q(i, zf[i], -0.05), Q(i, zf[i], zo[i]), Q(i, 1.0, zo[i]), Q(i, 1.0, -0.05), zC(i, 0, 1), Q(i - 1, 0.4, 0.1));
            if (nd[i + 1]) { const a = Q(i, 0.45), b = Q(i + 1, 0.45), c = Q(i + 1, 0.8), d = Q(i, 0.8); g.quadO(a, b, c, d, steel, Q(i, 0.6, 3)); g.quadO(a, b, c, d, steelB, Q(i, 0.6, -3)); }
          } else if (nd[i] && nd[i + 1]) {   // W-beam: a front and a back face, a post every 4 m
            const a = Q(i, 0.45), b = Q(i + 1, 0.45), c = Q(i + 1, 0.8), d = Q(i, 0.8), ins = Q(i, 0.6, 3), ino = Q(i, 0.6, -3);
            g.quadO(a, b, c, d, steel, ins); g.quadO(a, b, c, d, steelB, ino);
            if (i % 2 === 0) { const p = Q(i, -0.35, 0.14); box(g, p[0], p[1], p[2], 0.13, 1.13, 0.13, T.hd[i], postC, null, true); }
          } else if (!nd[i] && !onBr[i] && i % 25 === 0 && i > 2 && i < iE - 2 && !(open && open[i] & 1)) mkPosts.push([i, side]);
        }
      }
      out.barKind = (i, side) => (onBr[i] || wl[side > 0 ? 1 : 0][i] ? 1 : need[side > 0 ? 1 : 0][i] ? 0 : -1); out.zidDo = 2568;   // (Render: what stands on the barrier line at sample i: 1 concrete, the bridge's parapet or the roadside wall, 0 the W-beam, -1 nothing)
      if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
      const kp = rrProps(out, mkPosts, (i, side) => vp[side > 0 ? 1 : 0][i]).spots;
      for (const sp of mkPosts) { if (kp.has(sp)) continue;   // (the rest of them: knocked over like the others)
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42);
        out.props.push({ kind: 'post', x: T.px[i] + T.nx[i] * o, y: T.hy[i], z: T.pz[i] + T.nz[i] * o, yaw: T.hd[i], col: 0, i });
      }
    }

    /* ---- the side roads' posts across each mouth on the barrier's line and their paint; the street lamps of the map (def.svetilke) behind the
       barrier's line, off the houses, the car park and the side roads (package Realizem E: for the look, nothing to hit) ---- */
    let nStb = 0, nLamp = 0;
    const LP = [];   // ([x, z, yaw]: the map's lamps that stand; the night's street lamps along the road: out.cestneLuci below)
    if (SC) {   // (the posts are props the cars knock over, kind 'ustje' in js/core.js; the scenery gets only their paint on the ground)
      const nic = () => {}; nStb = SC.predmeti((x, z) => { const g = scen.get(x, z); return { quadO: nic, triO: nic, quadUp: (...a) => g.quadUp(...a), triUp: (...a) => g.triUp(...a) }; }); out.stebricki = SC.stebricki;
      for (let k = 0; k < SC.stebricki.length; k += 4) { const [x, y, z] = SC.stebricki.slice(k, k + 3), i = vrNear(x, z).i; out.props.push({ kind: 'ustje', x, y, z, yaw: i >= 0 ? T.hd[i] : 0, col: 0, i }); }
    }
    if (World.cesta && World.cesta.svetilka) {
      for (const [lx, lz] of def.svetilke || []) {
        const n = vrNear(lx, lz), i = n.i, sg = n.lat < 0 ? -1 : 1; if (i < 0) continue;
        let x = lx, z = lz; if (n.dd < 0.9) { const o = sg * ((sg > 0 ? T.br[i] : T.bl[i]) + 1.0); x = T.px[i] + T.nx[i] * o; z = T.pz[i] + T.nz[i] * o; }   // (one that would stand inside the barrier's line goes behind it)
        if (onBr[i] || excluded(x, z) || LP.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 36)) continue;
        LP.push([x, z, Math.atan2(-sg * T.nz[i], -sg * T.nx[i])]); World.cesta.svetilka(scen.get(x, z), x, caGround(x, z), z, Math.atan2(-sg * T.nz[i], -sg * T.nx[i])); exclPush(x, z, 1.2).sc = 1; CR.avoid(x, z, 0.7); nLamp++;
      } }

    // the map's gates on the farm ways beside the road (def.vrata: [x, z, the way the leaf runs (radians), width])
    let nVrata = 0;
    if (World.cesta && World.cesta.vrata) for (const [x, z, a, vw] of def.vrata || []) { World.cesta.vrata(scen.get(x, z), x, caGround(x, z), z, a, vw); exclPush(x, z, vw / 2 + 0.8).sc = 1; CR.avoid(x, z, vw / 2 + 0.5); nVrata++; }

    /* ---- the bends' signs (CURVA and the number) 30 m before each, on the right, facing the cars coming up; three chevrons on the outside of each
       hairpin; the place boards (the waterfall, the mist warning on the ladder, the plateau) ---- */
    out.tableDrogovi = []; out.tableCurva = []; out.tableXZ = []; const rocks = [];   // (rocks: [x, z, how near a lamp's post may not stand])
    (def.curves || []).forEach(([d, , turn], k) => {
      const [px, pz, ii] = onSide(sStart + d - 30, 1, 0.9);
      if (!excluded(px, pz)) { const py = caGround(px, pz), g = scen.get(px, pz), u0 = (k % 8) / 8, v1 = 1 - Math.floor(k / 8) / 8, steel = [0.6, 0.61, 0.63];
        // (where the wall holds the road up, the ground lies 4 to 18 m below: the board at the road's edge, held by the wall like the chevrons below: the user's choice rastro-table-curva 1, 23. 12. 2026; for the look only)
        const naZidu = !!zid[1][ii] && py < T.hy[ii] - 1, by = naZidu ? T.hy[ii] + 1.15 : py + 1.2, foot = naZidu ? T.hy[ii] + 0.3 : py - 0.2, drog = naZidu ? by + 0.7 - foot : 2.1;
        box(g, px, foot, pz, 0.08, drog, 0.08, T.hd[ii], steel);
        if (naZidu) { const [ax, az] = onSide(sStart + d - 30, 1, 0.57); for (const h of [0.4, 0.8]) box(g, ax, T.hy[ii] + h, az, 0.06, 0.06, 0.66, T.hd[ii], steel); }
        out.tableCurva.push({ n: k + 1, d: +(d - 30).toFixed(1), zid: naZidu, drog: +drog.toFixed(2), noga: +(foot - (naZidu ? T.hy[ii] : py)).toFixed(2), tabla: +(by - T.hy[ii]).toFixed(2) });
        out.tableXZ.push([px, pz]);
        bannerQ(px, by, pz, -T.tx[ii], -T.tz[ii], 0.85, 0.85, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2);
        exclPush(px, pz, 1.5); CR.avoid(px, pz, 0.8); }
      const c = T.corners.find(q => sStart + d >= q.i0 * T.ds - 6 && sStart + d <= q.i1 * T.ds + 6); if (!c || c.sev < 2) return;
      const out_ = -turn, cell = turn > 0 ? 30 : 31, u0 = (cell % 8) / 8, v1 = 1 - Math.floor(cell / 8) / 8;
      for (const o of [-10, 0, 10]) { const [cx, cz, ci] = onSide(sStart + d + o, out_, 0.7); if (excluded(cx, cz)) continue;
        const cy = caGround(cx, cz), g = scen.get(cx, cz), fx = T.px[ci] - cx, fz = T.pz[ci] - cz, fl = Math.hypot(fx, fz) || 1, tx = -T.tx[ci] * 0.75 + fx / fl * 0.25, tz = -T.tz[ci] * 0.75 + fz / fl * 0.25, tl = Math.hypot(tx, tz);
        // (behind the 1 m wall the whole board stands above its top: the user's choice rastro-puscice-za-zidom 1, 23. 12. 2026; for the look only)
        const by = zid[out_ > 0 ? 1 : 0][ci] ? Math.max(cy + 0.75, T.hy[ci] + 1.15) : cy + 0.75;
        // (where the wall holds the road up, the ground lies 8 to 40 m below: the post starts beside the wall and two steel arms hold it to the wall's outer face)
        const naZidu = !!zid[out_ > 0 ? 1 : 0][ci] && cy < T.hy[ci] - 1, foot = naZidu ? T.hy[ci] + 0.3 : cy - 0.2, steel = [0.6, 0.61, 0.63];
        box(g, cx, foot, cz, 0.08, by + 0.55 - foot, 0.08, T.hd[ci], steel);
        if (naZidu) { const [ax, az] = onSide(sStart + d + o, out_, 0.47); for (const h of [0.4, 0.8]) box(g, ax, T.hy[ci] + h, az, 0.06, 0.06, 0.46, T.hd[ci], steel); }
        out.tableDrogovi.push({ d: d + o, side: out_, zid: naZidu, drog: +(by + 0.55 - foot).toFixed(2), noga: +(foot - (naZidu ? T.hy[ci] : cy)).toFixed(2), tabla: +(by - T.hy[ci]).toFixed(2) });   // (the tests: the post's length, its foot over the road or the ground)
        out.tableXZ.push([cx, cz]);
        bannerQ(cx, by, cz, tx / tl, tz / tl, 0.7, 0.7, v1 - 1 / 8, v1, u0, u0 + 1 / 8, ban2); CR.avoid(cx, cz, 0.6); }
    });
    { const nm = (n) => T.names.find(q => q.n.startsWith(n));
      for (const [n, k, o] of [['Cascata', 3, -40], ['Serpentina 4', 5, -60], ['Alto da Serra', 7, 20]]) { const q = nm(n); if (q) signAt(sStart + q.d + o, 1, k); } }

    /* ---- the waterfalls (def.falls): the water down the rock in a ribbon that follows the ground (its texture flows: dyn.water), white with foam,
       from the lip above the fall line down to its foot (or to the road, where the stream passes under it), dark wet rock and boulders round it ---- */
    let nFalls = 0;
    {
      const fMat = new THREE.MeshLambertMaterial({ map: tex.water, vertexColors: true, transparent: true, opacity: 0.86, depthWrite: false }), RW = rng(3331);
      const gradAt = (x, z) => { const e = 6, gx = vrFar(x + e, z) - vrFar(x - e, z), gz = vrFar(x, z + e) - vrFar(x, z - e), l = Math.hypot(gx, gz) || 1; return [-gx / l, -gz / l]; };   // (downhill)
      for (const [fx, fz, drop0, name] of def.falls || []) {
        if (vrDist(fx, fz) > 430) continue;
        const drop = drop0 || 26, wid = name ? 4.2 : 3 + RW() * 1.5, up = [], dn = [];
        let x = fx, z = fz; for (let k = 0; k < 40; k++) { const [dx, dz] = gradAt(x, z), nx = x - dx * 1.6, nz = z - dz * 1.6; if (caGround(nx, nz) - caGround(fx, fz) > drop * 0.55 || vrNear(nx, nz).dd < 4) break; x = nx; z = nz; up.push([x, z]); }
        x = fx; z = fz; for (let k = 0; k < 40; k++) { const [dx, dz] = gradAt(x, z), nx = x + dx * 1.6, nz = z + dz * 1.6; if (caGround(fx, fz) - caGround(nx, nz) > drop * 0.55 || vrNear(nx, nz).dd < 4) break; x = nx; z = nz; dn.push([x, z]); }
        const line = [...up.reverse(), [fx, fz], ...dn]; if (line.length < 4) continue;
        const g = new GB(true), foam = [1, 1, 1], blue = [0.78, 0.86, 0.88];
        for (let k = 0; k < line.length - 1; k++) {
          const [x0, z0] = line[k], [x1, z1] = line[k + 1], ux = z1 - z0, uz = -(x1 - x0), ul = Math.hypot(ux, uz) || 1, px = ux / ul * wid / 2, pz = uz / ul * wid / 2;
          const y0 = caGround(x0, z0) + 0.35, y1 = caGround(x1, z1) + 0.35, c0 = k % 3 ? blue : foam, c1 = (k + 1) % 3 ? blue : foam;
          g.quadUp([x0 - px, y0, z0 - pz], [x0 + px, y0, z0 + pz], [x1 + px, y1, z1 + pz], [x1 - px, y1, z1 - pz], [c0, c0, c1, c1], [[0, k * 0.35], [1, k * 0.35], [1, (k + 1) * 0.35], [0, (k + 1) * 0.35]]);
        }
        const m = new THREE.Mesh(g.geometry(), fMat); m.matrixAutoUpdate = false; m.renderOrder = 1; root.add(m);
        const gr = scen.get(fx, fz);   // the wet rock beside it, boulders at its foot
        for (let k = 0; k < line.length; k += 3) for (const sd of [-1, 1]) { const [lx, lz] = line[Math.min(k, line.length - 1)], [ax, az] = line[Math.min(k + 1, line.length - 1)], ux = az - lz, uz = -(ax - lx), ul = Math.hypot(ux, uz) || 1, bx = lx + ux / ul * sd * (wid / 2 + 1.2), bz = lz + uz / ul * sd * (wid / 2 + 1.2);
          if (vrNear(bx, bz).dd < 2) continue; const r0 = 0.8 + RW() * 1.6; rock(gr, bx, caGround(bx, bz) + r0 * 0.3, bz, r0 * 1.2, r0, r0, RW() * TAU, vary([0.26, 0.26, 0.25], RW, 0.15), RW, 0.3); }
        for (const [x2, z2] of line) exclPush(x2, z2, wid / 2 + 1.5);
        nFalls++;
      }
    }

    /* ---- what else the map has by the road (OpenStreetMap via Overture 2026-12-16.0; for the look only, no draw from the world's random numbers, no tree
       moved): two communication towers and the helipad in its chain-link fence by the viewpoint. The places
       and the outlines are the map's; the heights (towers 30 and 24 m, fence 2 m), the lattice are assumed ---- */
    {
      const st = out.karta = { stolpi: 0, heliport: 0, ograja: 0 }, steel = [0.62, 0.64, 0.65], beton = [0.56, 0.555, 0.53];
      for (const [x, z, H] of [[-561.9, -292.8, 30], [-562.5, -286.6, 24]]) {
        const g = scen.get(x, z), y = caGround(x, z), n = 6, P = (k, c) => { const q = lerp(1.25, 0.35, k / n), a = PI / 4 + c * PI / 2; return [x + Math.cos(a) * q, y - 0.3 + (H + 0.3) * k / n, z + Math.sin(a) * q]; };
        for (let c = 0; c < 4; c++) { ouRod(g, P(0, c), P(n, c), 0.07, steel, 3); for (let k = 0; k < n; k++) { ouRod(g, P(k, c), P(k + 1, (c + 1) % 4), 0.035, steel, 3); ouRod(g, P(k + 1, c), P(k + 1, (c + 1) % 4), 0.035, steel, 3); } }
        ouRod(g, [x, y + H - 1, z], [x, y + H + 3, z], 0.04, steel, 3); for (const a of [0.4, 2.5, 4.6]) box(g, x + Math.cos(a) * 0.7, y + H - 2.2, z + Math.sin(a) * 0.7, 0.16, 1.9, 0.3, a, [0.8, 0.81, 0.8]);
        st.stolpi++;
      }
      {   // the helipad: its square of concrete, level, the white H; the fence round it with the gate's gap
        const Q = [[-567.2, -126.3], [-562.1, -119.0], [-554.5, -124.3], [-559.6, -131.6]], y = Math.max(...Q.map(q => caGround(q[0], q[1]))) + 0.12, cx = -560.85, cz = -125.3, g = scen.get(cx, cz), at = (u, v, h) => [lerp(lerp(Q[0][0], Q[1][0], u), lerp(Q[3][0], Q[2][0], u), v), y + h, lerp(lerp(Q[0][1], Q[1][1], u), lerp(Q[3][1], Q[2][1], u), v)];
        const sq = (u0, v0, u1, v1, h, c) => g.quadUp(at(u0, v0, h), at(u1, v0, h), at(u1, v1, h), at(u0, v1, h), [c, c, c, c]), wh = [0.9, 0.9, 0.88];
        sq(0, 0, 1, 1, 0, beton); sq(0.32, 0.25, 0.4, 0.75, 0.03, wh); sq(0.6, 0.25, 0.68, 0.75, 0.03, wh); sq(0.4, 0.46, 0.6, 0.54, 0.03, wh);
        for (let k = 0; k < 4; k++) { const a = Q[k], b = Q[(k + 1) % 4], A = [a[0], y, a[1]], B = [b[0], y, b[1]]; g.quadO(A, B, [b[0], caGround(b[0], b[1]) - 0.3, b[1]], [a[0], caGround(a[0], a[1]) - 0.3, a[1]], beton, [cx, y - 0.2, cz]); }
        st.heliport = 1;
        const F = [[-574.6, -126.4], [-564.5, -109.3], [-547.7, -125.0], [-558.0, -142.7], [-559.8, -140.7], [-566.8, -133.2], [-574.6, -126.4]];
        for (let k = 0; k < 6; k++) { if (k === 3) continue;   // (the gate's own piece stays open)
          const [ax, az] = F[k], [bx, bz] = F[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 3)), p = (m, h) => { const x = lerp(ax, bx, m / n), z = lerp(az, bz, m / n); return [x, caGround(x, z) + h, z]; };
          for (let m = 0; m <= n; m++) { if (m < n || k === 2) ouRod(g, p(m, -0.3), p(m, 2), 0.035, steel, 3); if (m < n) for (const h of [0.15, 0.75, 1.35, 1.95]) ouRod(g, p(m, h), p(m + 1, h), 0.012, steel, 3); }
          st.ograja += l; }
      }
    }

    /* ---- the streams of the map (def.potoki), their culverts under the road and the drovers' monument by the waterfall (def.spomenik): for the look only, nothing to
       hit, no draw from the world's random numbers. A stream is a narrow ribbon of white water down its own line on the map, left out inside every leg's
       barriers; where it goes under the road (def.prepusti: [metres after the start, side it comes from]) the hill's side has a drop inlet at the wall's foot, the
       valley's side a concrete headwall with the pipe's dark mouth. Widths, stones and the shapes of the concrete and the monument are assumed ---- */
    const mokro = [];   // ([x, z, r]: kept clear of trees and rocks, pushed after the spectators so that nobody moves)
    {
      const st = out.voda = { potoki: 0, prepusti: 0, spomenik: 0 }, beton = [0.6, 0.595, 0.56], temen = [0.42, 0.43, 0.36], jama = [0.05, 0.055, 0.05], hh = (a, b) => rpHash(Math.round(a * 8), Math.round(b * 8));
      // the ribbon: five points across (the bank, the water's edge, the middle and back), the bank's outer edge in the ground's own colour and on the ground, so nothing shows where it ends
      const g = { p: [], c: [], u: [], a: [], i: [] };
      const pTex = (() => { const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), R = rng(2712), img = x.createImageData(S, S), d = img.data;   // (red: ripples drawn out along the flow; green: the pebbles of the bed and the bank)
        const sloj = (n, a, b, f) => { x.fillStyle = '#808080'; x.fillRect(0, 0, S, S); for (let k = 0; k < n; k++) { const v = f(R()), X = R() * S, Y = R() * S, rx = a + R() * a, ry = b + R() * b, h = (R() - 0.5) * 0.3; x.fillStyle = `rgba(${v | 0},${v | 0},${v | 0},0.6)`; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { x.beginPath(); x.ellipse(X + ox, Y + oy, rx, ry, h, 0, TAU); x.fill(); } } return x.getImageData(0, 0, S, S).data; };
        const r = sloj(420, 2, 7, q => 40 + 190 * q), p = sloj(700, 2.2, 2.2, q => 50 + 170 * q); for (let o = 0; o < d.length; o += 4) { d[o] = r[o]; d[o + 1] = p[o]; d[o + 2] = 128; d[o + 3] = 255; } x.putImageData(img, 0, 0);
        const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; out.ownTex.push(t); return t; })();
      // (a stream on the map ends in a culvert under the road's centre: here it is led on to the inlet's side of the wall and from the headwall's mouth)
      const usta = (def.prepusti || []).map(([d, sd]) => { const i = T.idx(sStart + d), at = (o) => [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; return { not: at(sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 1.6)), ven: at(-sd * ((sd > 0 ? T.bl[i] : T.br[i]) + 2.2)) }; });
      const naj = (x, z, k) => { let b = null, d = 16; for (const u of usta) { const e = Math.hypot(u[k][0] - x, u[k][1] - z); if (e < d) { d = e; b = u[k]; } } return b || []; };
      for (const q0 of def.potoki || []) {
        const q = [...naj(q0[0], q0[1], 'ven'), ...q0, ...naj(q0[q0.length - 2], q0[q0.length - 1], 'not')];
        const L = []; for (let k = 0; k + 3 < q.length; k += 2) { const l = Math.hypot(q[k + 2] - q[k], q[k + 3] - q[k + 1]), n = Math.max(1, Math.round(l / 2.5)); for (let m = 0; m < n; m++) L.push([lerp(q[k], q[k + 2], m / n), lerp(q[k + 1], q[k + 3], m / n)]); } L.push(q.slice(-2));
        for (let k = 1; k < L.length - 1; k++) { const a = L[k - 1], b = L[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = 0.7 * Math.sin(k * 0.9) + 0.4 * Math.sin(k * 2.3); L[k] = [L[k][0] - (b[1] - a[1]) / l * e, L[k][1] + (b[0] - a[0]) / l * e]; }   // (it winds a little between the map's points)
        const P = L.map((p, k) => { const a = L[Math.max(0, k - 1)], b = L[Math.min(L.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, wd = 0.55 + 0.75 * hh(p[0], p[1]), ux = (b[1] - a[1]) / l * wd, uz = -(b[0] - a[0]) / l * wd, n = vrNear(p[0], p[1]);
          const y = caGround(p[0], p[1]) + 0.12, B = n.i < 0 ? 1.8 : clamp((n.dd - 0.1) / wd, 1.02, 1.8), at = (e) => caGround(p[0] + ux * e, p[1] + uz * e), pad = sstep(0.12, 0.6, Math.abs(caGround(b[0], b[1]) - caGround(a[0], a[1])) / l);   // (the water level across, its banks up or down to the ground)
          return { p, ux, uz, y, B, at, pad, ok: vrDist(p[0], p[1]) < LOD.cap(130) && (n.i < 0 || n.dd > 1.3) }; });
        const vrsta = (a, k) => { if (a.n0 != null) return a.n0; a.n0 = g.p.length / 3; for (const e of [-a.B, -1, 0, 1, a.B]) { const x = a.p[0] + a.ux * e, z = a.p[1] + a.uz * e, r = Math.abs(e) > 1; g.p.push(x, r ? a.at(e) + 0.04 : Math.max(a.y, e ? Math.min(a.at(e) + 0.04, a.y + 0.25) : a.y), z); g.c.push(...rrGCol(x, z)); g.u.push(r ? Math.sign(e) * 1.8 : e, k * 2.5); g.a.push(a.pad); } return a.n0; };
        for (let k = 0; k + 1 < P.length; k++) { const a = P[k], b = P[k + 1]; if (!a.ok || !b.ok) continue; const i0 = vrsta(a, k), i1 = vrsta(b, k + 1);
          for (let m = 0; m < 4; m++) g.i.push(i0 + m, i1 + m, i0 + m + 1, i0 + m + 1, i1 + m, i1 + m + 1);
          st.potoki += Math.hypot(b.p[0] - a.p[0], b.p[1] - a.p[1]); mokro.push([a.p[0], a.p[1], 2.6]);
          const sd = k % 2 ? 1 : -1, h = hh(a.p[1], a.p[0]), r0 = 0.45 + 0.6 * h, bx = a.p[0] + a.ux * sd * 1.35, bz = a.p[1] + a.uz * sd * 1.35; if (vrNear(bx, bz).dd < r0 + 0.5) continue;
          let u = k * 7 + 1; const own = () => rpHash(Math.round(a.p[0] * 4) + (u++), Math.round(a.p[1] * 4)); rock(scen.get(bx, bz), bx, caGround(bx, bz) + r0 * 0.15, bz, r0 * 1.2, r0 * 0.8, r0, h * TAU, [0.25 + 0.06 * h, 0.27 + 0.05 * h, 0.23 + 0.04 * h], own, 0.3, null, 5); }
      }
      if (g.i.length) { const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2)); G.setAttribute('pena', new THREE.Float32BufferAttribute(g.a, 1)); G.setIndex(g.i); G.computeVertexNormals(); G.computeBoundingSphere();
        const m = new THREE.Mesh(G, rrVodaMat(pTex)); m.matrixAutoUpdate = false; m.receiveShadow = true; m.name = 'potoki'; root.add(m); }
      for (const [d, sd] of def.prepusti || []) {
        const i = T.idx(sStart + d), hd = T.hd[i], y = T.hy[i], P = (al, o, h) => [T.px[i] + T.tx[i] * al + T.nx[i] * o, y + h, T.pz[i] + T.tz[i] * al + T.nz[i] * o], b0 = sd > 0 ? T.br[i] : T.bl[i], b1 = sd > 0 ? T.bl[i] : T.br[i], bx = (al, o, h, sa, sh, so, c) => { const p = P(al, o, h); box(scen.get(p[0], p[2]), p[0], p[1], p[2], sa, sh, so, hd, c); };
        // the inlet: a low concrete kerb round a dark grate on the verge, against the wall
        const o0 = sd * (b0 - 0.42), fy = vergeAt(i, sd, b0 - 0.42);
        bx(0, o0, fy - 0.25, 1.7, 0.31, 0.8, beton); { const a = P(-0.68, o0 - 0.27, fy + 0.075), b = P(0.68, o0 - 0.27, fy + 0.075), c = P(0.68, o0 + 0.27, fy + 0.075), e = P(-0.68, o0 + 0.27, fy + 0.075); scen.get(a[0], a[2]).quadUp(a, b, c, e, [jama, jama, jama, jama]); }
        for (let k = -3; k <= 3; k++) bx(k * 0.2, o0, fy + 0.07, 0.035, 0.03, 0.56, [0.36, 0.35, 0.33]);
        // the outlet: the headwall across the slope under the road's edge, the pipe's mouth in it, its sill
        let ez = 1.5; for (; ez < 3; ez += 0.1) if ([-1.85, 0, 1.85].every(al => [-0.3, 0.3].every(d => { const p = P(al, -sd * (b1 + ez + d), 0), v = vrNear(p[0], p[2]); return v.i < 0 || v.dd > 0.25; }))) break;   // (in a bend farther out, until its corners too stand clear of the barrier's line)
        (st.celni = st.celni || []).push([d, +ez.toFixed(1), [-1.8, 1.8].map(al => { const p = P(al, -sd * (b1 + ez - 0.25), 0), v = vrNear(p[0], p[2]); return v.i < 0 ? 9 : +v.dd.toFixed(2); })]);   // (read by the tests)
        const o1 = -sd * (b1 + ez), q = P(0, -sd * (b1 + ez + 0.8), 0), gy = Math.min(caGround(q[0], q[2]) - y, -1.1);
        bx(0, o1, gy - 0.6, 3.4, 2.2, 0.4, temen); bx(0, o1, gy + 1.6, 3.6, 0.16, 0.5, beton); for (const e of [-1, 1]) bx(e * 1.6, o1 - sd * 0.7, gy - 0.6, 0.3, 1.75, 1.2, temen);
        { const r = 0.55, f = o1 - sd * 0.215, c = P(0, f, gy + 0.65), inn = P(0, o1, gy + 0.65), G = scen.get(c[0], c[2]); for (let k = 0; k < 8; k++) { const v = (m) => P(Math.cos(m * PI / 4) * r, f, gy + 0.65 + Math.sin(m * PI / 4) * r); G.triO(c, v(k), v(k + 1), jama, inn); } }
        mokro.push([q[0], q[2], 3]); st.prepusti++;
      }
      if (def.spomenik) {   // a plain tapering stone slab on two steps of field stone, with a blank bronze-brown plate: no figure, no lettering
        const [x, z] = def.spomenik, n = vrNear(x, z), i = n.i, sg = n.lat < 0 ? -1 : 1, al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], at = (e) => sg * ((sg > 0 ? T.br[i] : T.bl[i]) + e), dd = (e) => vrNear(T.px[i] + T.tx[i] * al + T.nx[i] * at(e), T.pz[i] + T.tz[i] * al + T.nz[i] * at(e)).dd, o = at([1.2, 1.4, 1.6, 1.8, 2, 2.3, 2.6].reduce((a, b) => (dd(b) > dd(a) + 0.01 ? b : a))),   // (midway between the walls of the two legs)
          mx = T.px[i] + T.tx[i] * al + T.nx[i] * o, mz = T.pz[i] + T.tz[i] * al + T.nz[i] * o, y = caGround(mx, mz), hd = T.hd[i], G = scen.get(mx, mz), top = Math.max(y, T.hy[i] - 0.1), kam = [0.5, 0.47, 0.42];
        st.spomenik = [mx, mz, +(top - y).toFixed(2), +(y - T.hy[i]).toFixed(2)];
        box(G, mx, y - 1, mz, 2.3, top + 0.3 - y + 1, 1.5, hd, [0.43, 0.41, 0.37]); box(G, mx, top + 0.3, mz, 1.8, 0.35, 1.1, hd, kam);
        { const V = (a, o, h) => [mx + T.tx[i] * a + T.nx[i] * o, top + h, mz + T.tz[i] * a + T.nz[i] * o], Q = [[-1, -1], [1, -1], [1, 1], [-1, 1]], lo = Q.map(q => V(q[0] * 0.75, q[1] * 0.36, 0.65)), hi = Q.map(q => V(q[0] * 0.55, q[1] * 0.26, 2.95)), inn = V(0, 0, 1.8), c = [0.58, 0.56, 0.51];
          for (let k = 0; k < 4; k++) { const m = (k + 1) % 4; G.quadO(lo[k], lo[m], hi[m], hi[k], c, inn); } G.quadO(hi[0], hi[1], hi[2], hi[3], c, inn); }
        box(G, mx - T.nx[i] * sg * 0.33, top + 1.3, mz - T.nz[i] * sg * 0.33, 0.8, 0.5, 0.12, hd, [0.36, 0.27, 0.17]); mokro.push([mx, mz, 3.4]);
      }
    }

    /* ---- spectators: the start and the finish, the checkpoints, the insides and outsides of every third bend, a few groups along the road ---- */
    {
      const hard = (x, z) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
      const M = { first: (i, side) => Math.max(2.6, doseg(i, side)), gap: 1.05, below: 1.2, maxSlope: 0.55, excluded: (x, z) => hard(x, z) || vDosegu(x, z), sit: 0.25, flag: 0.12, keepBar: 1.6 };
      // (no barrier near by: beyond the cars' reach, a little lower or higher than the road if need be, no trodden strip up to them)
      const run = (sa, sb, side, o) => { sa = Math.max(sa, 8); sb = Math.min(sb, T.len - 8); let far = false; for (let i = T.idx(sa); i <= T.idx(sb); i++) if (doseg(i, side) > 0) far = true;
        return crowdRun(CR, sa, sb, side, Object.assign({}, M, far ? { below: 4, above: 8, strip: false } : null, o)); };
      for (const sd of [-1, 1]) { run(sStart - 70, sStart + 70, sd, { rows: 3, dens: 0.6, label: 'RR start' }); run(sFin - 70, sFin + 14, sd, { rows: 3, dens: 0.6, label: 'RR finish' }); }
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 24, s0 + 20, side, { rows: 2, dens: 0.55, label: 'RR cp+' }); run(s0 - 20, s0 + 16, -side, { rows: 2, dens: 0.4, label: 'RR cp-' }); });
      (def.curves || []).forEach(([d, , turn], k) => { if (k % 3 !== 1) return; const sm = sStart + d; for (const sd of [-1, 1]) run(sm - 18, sm + 18, sd, { rows: 2, dens: sd === turn ? 0.5 : 0.35, label: 'RR bend ' + (k + 1) }); });
      for (let s = sStart + 400; s < sFin - 300; s += 600) { const sd = rpHash(Math.round(s), 7) < 0.5 ? -1 : 1; run(s, s + 24, sd, { rows: 2, dens: 0.35, clump: 0.9, label: 'RR group' }); }
    }
    for (const e of CR.circ) exclPush(e.x, e.z, e.r);
    if (World.ext.rastroDan) World.ext.rastroDan({ scen, CR, excl, crSoft, exclPush, sStart, sFin, padF, mir, zidDo: 2568, props: out.props, doseg, vDosegu }, { gy: caGround, near: vrNear, slope: caSlope });   // the race day beside the road (js/world-rastro-dan.js)

    for (const q of mokro) exclPush(q[0], q[1], q[2]).sc = 1;   // (the streams, the culverts and the monument)

    /* ---- the forest (instanced per 96 m chunk): the closed canopy of the Atlantic rainforest on the slopes (broadleaf crowns in many greens, emergent
       trees over them, palms, tree ferns in the gullies, bamboo at the edges); on the plateau's grassland the araucarias, alone and in groves, and
       shrubs. Right up to the ditch, thinner and bigger farther out, none on the cliffs ---- */
    const leafT = rrLeafTex(); out.ownTex.push(leafT); const tMatT = rrLeafMat(ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut), leafT);
    const arL = rrArauc(rrTreeGeo(4)); arL.geo.userData.drevo = 1.05;   // (a tree for world.js ZALET, its height; not mostly green, so treeGeo does not know it)
    const tk = [0, 1, 2, 3, 4, 5].map(k => new IChunks(k === 4 ? arL.geo : rrTreeGeo(k), tMatT, k === 4 ? 48 : 96));
    let nTrees = 0, nArauc = 0, nCvet = 0;
    {
      const G = P.G, Lt = VRC * VRT, maxT = Math.round(100000 * dens), RT = rng(3341), SP = 4.5 / Math.sqrt(dens);
      grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
          const x = xx + (RT() - 0.5) * SP * 0.9, z = zz + (RT() - 0.5) * SP * 0.9, r1 = RT(), r2 = RT(), r3 = RT(), r4 = RT();
          const hd = vrDist(x, z); if (hd > LOD.radius(250)) continue;
          if (hd > 130 && ((Math.floor(xx / SP) + Math.floor(zz / SP)) & 1)) continue;   // farther out every other spot (bigger trees: a closed canopy from above)
          const c = vrLC(x, z), grove = sstep(0.6, 0.78, P.n5(x * 1.2 + 90, z * 1.2));
          const low = (c === 0 || c === 2 || c === 3) && caGround(x, z) + base < 1370;   // (below the plateau the clearings grow over: shrubs, ferns, young trees)
          const p = c === 1 ? 0.95 : low ? 0.6 : c === 2 ? 0.55 : c === 0 ? 0.04 + 0.4 * grove : c === 3 ? 0.04 : 0;
          if (r1 > p) continue;
          if (!low && (c === 0 || c === 3) && r3 < 0.82 && r1 > p * 0.05) continue;   // (Realizem G, 9. 12.: on the open plateau the araucarias stand far apart: WorldCover 10 m puts 4–14 % trees 6–30 m from the road at 3.05–4.2 km, the game had 34–52 %; the groves are its own forest cells, lc 1; the shrubs stay)
          if (vrWater(x, z).e > -4) continue;
          const nn = vrNear(x, z); if (nn.i >= 0 && nn.dd < 2.2) continue; if (nn.i >= 0 && nn.dd < 5 && r2 < 0.2) continue;
          if (excluded(x, z)) continue;
          const sl = caSlope(x, z), cutF = sl > 1.2 && nn.i >= 0 && nn.dd < 30 && sl < 2.6;   // (the road's steep cuts: ferns and shrubs cling to them)
          if (!cutF && (sl > 1.9 || (sl > 1.2 && r2 < (sl - 1.2) / 0.7))) continue;   // (none on the sheer cliffs, thinner on the rock faces)
          const y = caGround(x, z), far = hd > 130 ? 1.15 : 1;
          let sp;
          if (cutF) sp = r3 < 0.5 ? 3 : 5;
          else if (low) sp = r3 < 0.45 ? 5 : r3 < 0.7 ? 3 : r3 < 0.8 ? 2 : 0;
          else if (c === 0 || c === 3) sp = r3 < 0.82 ? 4 : 5;
          else if (c === 2) sp = r3 < 0.6 ? 5 : r3 < 0.8 ? 3 : 0;
          else { const wet = sstep(0.62, 0.8, P.n7(x + 200, z)); sp = r3 < 0.1 ? 1 : r3 < 0.25 ? 2 : r3 < 0.25 + 0.12 + 0.18 * wet ? 3 : r3 < 0.62 + 0.1 * wet ? 0 : r3 < 0.94 ? 0 : 5;
            if (y + base > 1390 && r4 < 0.25) sp = 4; }   // (araucarias at the forest's top edge too)
          let hgt, wid, col;
          if (sp === 0) { hgt = 13 + r4 * 11; wid = hgt * (0.72 + r2 * 0.25); col = r2 < 0.2 ? [1.12, 1.08, 0.9] : r2 < 0.6 ? [1, 1, 1] : r2 < 0.85 ? [0.86, 0.94, 0.88] : [1.05, 0.96, 0.82]; }
          else if (sp === 1) { hgt = 24 + r4 * 9; wid = hgt * (0.8 + r2 * 0.2); col = r2 < 0.12 ? [1.25, 1.0, 1.05] : r2 < 0.5 ? [1, 1, 1] : [1.08, 1.06, 0.92]; }   // (now and then one in flower, pink: a quaresmeira)
          else if (sp === 2) { hgt = 9 + r4 * 6; wid = hgt * 0.75; col = [0.95 + r2 * 0.1, 1, 0.95]; }
          else if (sp === 3) { hgt = 3 + r4 * 3.2; wid = hgt * 1.1; col = [0.92 + r2 * 0.16, 1, 0.92]; }
          else if (sp === 4) { hgt = 14 + r4 * 12; wid = hgt * (0.85 + r2 * 0.2); col = [0.95 + r2 * 0.1, 0.97 + r4 * 0.06, 0.95]; nArauc++; }
          else { hgt = 2.2 + r4 * 2.6; wid = 2.4 + r2 * 2.4; col = [0.92 + r3 * 0.18, 0.98 + r4 * 0.1, 0.9]; }
          if (!(def.brezDreves || []).some(q => Math.abs(q[0] - x) < 0.1 && Math.abs(q[1] - z) < 0.1))   // (def.brezDreves: [x, z] of a tree left out, its numbers drawn and counted as before, so no other tree moves)
            { if ((sp === 1 && r2 < 0.12) || (sp === 0 && rpHash(Math.round(x * 4), Math.round(z * 4)) < (vrNear(x, z).dd < 28 ? 0.08 : 0.03))) { col = RRCVET; nCvet++; }   // (in flower: a pioneer of open, disturbed ground on the humid slopes, so mostly along the road; the colour only, no random number drawn)
            tk[sp].add(x, y - 0.15, z, r1 * 70, wid * far, hgt * far, col); }
          if (++nTrees >= maxT) break grid;
        }
      }
    }
    const sonce = rrSonce();
    tk.forEach((t, k) => { const n0 = root.children.length; t.addTo(root, LOD.tier > 0 || (k !== 3 && k !== 5)); const hi = LOD.tier > 0;
      for (let q = n0; q < root.children.length; q++) { root.children[q].renderOrder = -0.5; rrOdCeste(root.children[q]); }   // (the forest before the ground: it hides much of it, and what lies behind a crown is then not shaded at all; the picture stays the same)
      if (k < 2) { const L = rrLahka(t.base, 0.6); rrDalec(t, root, n0, L, sonce, hi && L, hi && rrBrez(t.base, L, 1)); }
      if (k === 4) rrDalec(t, root, n0, arL.lite, sonce, hi && arL.lite, hi && rrBrez(t.base, arL.lite, 1), hi ? 90 : undefined); });   // (NIZKA: the tree ferns and the bamboo, low under the canopy, cast no shadow)

    /* ---- the verges and the cliffs: ferns and shrubs right behind the barrier, the red earth and rocks at the foot of the cuts, crags of dark basalt
       (pink sandstone lower down) where the slope rises steep beside the road and out on the escarpment. All three share one random sequence, and one
       that is placed draws more numbers than one that is not: a shrub, rock or crag in the way of a look-only side road or its lamp is therefore still
       drawn, into a builder that is thrown away (off), so that a junction takes away only what stood in it and never re-rolls the verges after it
       (and with them the spots the animals find free) ---- */
    {
      const off = new GB(), RV = rng(3351), bushC = [[0.24, 0.4, 0.13], [0.2, 0.34, 0.12], [0.3, 0.44, 0.16], [0.26, 0.42, 0.18]], basalt = [[0.32, 0.31, 0.3], [0.38, 0.36, 0.34], [0.28, 0.28, 0.27]], sand = [[0.45, 0.37, 0.31], [0.49, 0.41, 0.34], [0.42, 0.34, 0.29]];
      const rockC = (A) => (A > 1150 ? basalt : sand)[Math.floor(RV() * 3)];
      API.ROCK_SMOOTH = true;
      for (let s = 4; s < T.len - 4; s += 3.4) for (const side of [-1, 1]) {
        const i = T.idx(s), r = RV(), [x, z] = onSide(s, side, 1.2 + RV() * 6);
        if (r > 0.3 || vrNear(x, z).dd < 0.8 || excluded(x, z, 1) || vrWater(x, z).e > -3 || vrLC(x, z) === 0) continue;
        ico(excluded(x, z) ? off : scen.get(x, z), x, caGround(x, z) + 0.3, z, 0.6 + RV() * 0.8, 0.85, vary(bushC[Math.floor(RV() * bushC.length)], RV, 0.15), RV, 0.3);
      }
      API.ROCK_SMOOTH = false;
      for (let s = 10; s < T.len - 10; s += 7) for (const side of [-1, 1]) {   // rocks at the foot of the cuts
        const i = T.idx(s); if (RV() > 0.3) continue;
        const o = 1.6 + Math.pow(RV(), 1.5) * 30, [x, z] = onSide(s, side, o), sz = 0.5 + RV() * 1.2; if (vrNear(x, z).dd < sz + 0.6 || excluded(x, z, 1) || vrDist(x, z) > LOD.cap(90)) continue;
        const y = caGround(x, z), sl = slope0(x, z); if (sl < 0.4) continue;
        const flat = sl !== caSlope(x, z) && caSlope(x, z) < 0.4;   // (on the raised level ground now: not drawn)
        if (!flat) rocks.push([x, z, sz * 1.3 + 0.2]); rrCrag(flat || excluded(x, z) ? off : scen.get(x, z), x, y + sz * 0.3, z, sz * 1.2, sz, sz, RV() * TAU, vary(rockC(T.hy[i] + base), RV, 0.1), RV, 0.3);
      }
      for (let s = 16; s < T.len - 16; s += 14) for (const side of [-1, 1]) {   // crags where the slope is steep
        if (RV() < 0.35) continue;
        const [x, z] = onSide(s, side, 8 + RV() * 120); if (excluded(x, z, 1) || vrNear(x, z).dd < 6 || vrDist(x, z) > LOD.cap(90)) continue;
        const sl = slope0(x, z); if (sl < 0.85) continue;
        const flat = sl !== caSlope(x, z) && caSlope(x, z) < 0.85, y = caGround(x, z), g = flat || excluded(x, z) ? off : scen.get(x, z), n = 2 + Math.floor(RV() * 3), b0 = vary(rockC(y + base), RV, 0.08);
        const mv = (def.skalePremik || []).find((e) => e[0] === s && e[1] === side);   // (def.skalePremik: [s, side, dx, dz]: this crag moved, its numbers drawn as before, so nothing after it re-rolls)
        for (let q = 0; q < n; q++) { const r0 = 2.2 + RV() * 4; let qx = x + (RV() - 0.5) * 9, qz = z + (RV() - 0.5) * 9; if (vrNear(qx, qz).dd < r0 + 1) continue;
          if (mv) { qx += mv[2]; qz += mv[3]; } const qy = caGround(qx, qz); if (!flat) rocks.push([qx, qz, r0 * 1.2 + 0.2]);
          rrCrag(g, qx, qy + r0 * 0.15, qz, r0 * 1.15, r0 * (0.65 + RV() * 0.45), r0 * (0.7 + RV() * 0.4), RV() * TAU, vary(b0, RV, 0.08), RV, 0.35); }
      }
    }

    /* ---- finish the meshes ---- */
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    fac.addTo(sceneryGroup, ouCutMat(new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true }), cut), true, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: rrAtlas(cpAlt, fmtAlt(T.altAt(T.hy[T.finishIdx]))), side: THREE.FrontSide }), true); if (bm) bm.castShadow = false;
    const bm2 = addM(ban2, new THREE.MeshLambertMaterial({ map: rrAtlas2(def.curves || []), side: THREE.FrontSide }), true); if (bm2) bm2.castShadow = false;
    {   // the mist out of the valley: banks over the ground lying well below the road near it (the valley under the cliff), rising up it
      const cv = document.createElement('canvas'); cv.width = cv.height = 64; const x2 = cv.getContext('2d'), gr = x2.createRadialGradient(32, 32, 2, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x2.fillStyle = gr; x2.fillRect(0, 0, 64, 64);
      const mt = new THREE.CanvasTexture(cv); out.ownTex.push(mt);
      const RM = rng(3361), L = [];
      for (let k = 0, tries = 0; k < 18 && tries < 400; tries++) {
        const s = sStart + RM() * (sFin - sStart), i = T.idx(s), sd = RM() < 0.5 ? -1 : 1, o = 60 + RM() * 220, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
        const gy = caGround(x, z); if (gy > T.hy[i] - 30 || vrDist(x, z) < 45) continue;
        const s2 = new THREE.Sprite(new THREE.SpriteMaterial({ map: mt, color: 0xe9eeee, transparent: true, opacity: 0, depthWrite: false, fog: true }));
        root.add(s2); L.push({ s: s2, x, z, y: gy + 8, H: 70 + RM() * 60, v: 0.6 + RM() * 0.6, p0: RM(), a: 0.3 + RM() * 0.2, r: 70 + RM() * 60 }); k++;
      }
      out.dyn.rrMist = { L, root }; rrMist(out.dyn.rrMist, 0);
    }
    crowdFinish(CR, root, out);
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'rastro', { gH: caGround, slope: slope0, near: vrNear, lc: vrLC, prof: (i, sd) => vp[sd > 0 ? 1 : 0][i] });   // (the roadside ground for the chase camera: js/world-chase-bt15.js)
    // the ground's patches (seven triangles round one centre) laid across the gutter: their rim drawn back to its outer edge, one with its centre in it left out
    { let n = 0; const over = (x, z) => { const v = vrNear(x, z); if (v.i < 0) return 0; const a = Math.abs(v.lat), e = Math.max(kanDo(v.i, v.lat > 0 ? 1 : 0), kanDo(Math.min(N - 1, v.i + 1), v.lat > 0 ? 1 : 0)); return e && a > w && a < e + 0.06 ? 1 : 0; };
      root.traverse((m) => { if (!m.isMesh || !m.userData.rob || !m.geometry || m.geometry.index) return; const pa = m.geometry.attributes.position, p = pa.array, V = pa.count; let hit = 0;
        const at = (a, b) => Math.abs(p[3 * a] - p[3 * b]) < 1e-3 && Math.abs(p[3 * a + 1] - p[3 * b + 1]) < 1e-3 && Math.abs(p[3 * a + 2] - p[3 * b + 2]) < 1e-3;
        for (let v = 0; v + 21 <= V;) { let ok = true; for (let q = 1; q < 7 && ok; q++) ok = at(v, v + 3 * q); if (!ok) { v += 3; continue; }
          const x = p[3 * v], y = p[3 * v + 1], z = p[3 * v + 2], c = over(x, z); let h = 0;
          for (let k = v; k < v + 21; k++) { if ((k - v) % 3 === 0) continue; let f = 1; if (c) f = 0; else for (; f > 0 && over(x + (p[3 * k] - x) * f, z + (p[3 * k + 2] - z) * f); ) f = Math.max(0, f - 0.1);
            if (f < 1) { p[3 * k] = x + (p[3 * k] - x) * f; p[3 * k + 1] = y + (p[3 * k + 1] - y) * f; p[3 * k + 2] = z + (p[3 * k + 2] - z) * f; h = 1; } }
          hit += h; v += 21; }
        if (hit) { pa.needsUpdate = true; n += hit; } });
      out.voda.krpe = n; }
    /* ---- the night's street lamps (OSM lit=yes on the whole road but the bridge; the user's choices rastro-luci 1 and rastro-razmik-luci 1 of 23. 12. 2026:
       every ~35 m on the outside of the bends, none on the bridge). Drawn by Render at night only, as the other tracks' (js/render.js, floodlights: this
       list in place of its poles every 30 m); no prop, nothing to hit. The post stands against the outer face of the roadside wall or a little behind
       the W-beam, its foot in the verge; where the retaining wall drops away under it, it is bolted to the wall's face, the foot half a metre under the coping.
       A place that is taken (a side road's mouth, a board, people, the race day's things) moves up to 12 m along the road; one of the map's own lamps
       (def.svetilke) lights the road itself ---- */
    {
      const L = { glow: [], pool: [], mast: [], os: [] }, STEP = 35, H = 8, BR = 13;   // (os: [m past the start, side, how it stands: 1 on the retaining wall, 0 in the ground], for the tests)
      const BZ = (def.bridges || []).map(([a, b]) => [sStart + a - 3 - BR, sStart + b + 3 + BR]);   // (no pool of light on the bridge either)
      const bend = (s) => { let c = null, m = 1e9; for (const q of T.corners) { const a = q.i0 * T.ds, b = q.i1 * T.ds, d = s < a ? a - s : s > b ? s - b : 0; if (d < m) { m = d; c = q; } } return c && -c.dir < 0 ? -1 : 1; };   // (the outside of the bend at s, on a straight of the nearest)
      const rez = SC ? SC.rez : null, signs = out.tableXZ;
      const pool = (i, x, z) => { const k = Math.abs(Math.sin(T.hd[Math.min(N - 1, i + 3)] - T.hd[Math.max(0, i - 3)])) / (6 * T.ds); L.pool.push([i, x, z, k > 0.03 ? 17 : 26, w * 2.4, 1]); };   // (long along the road, in a tight bend round: its ends would lie off the road)
      const behind = (x, z, i, si, o) => {   // (at least o m off its own barrier's line, which flares and narrows along the road, and off every other leg's)
        for (let j = 0; j < N; j++) { const dx = x - T.px[j], dz = z - T.pz[j]; if (dx * dx + dz * dz > 1600) continue;
          if (Math.abs(j - i) > 8) { const al = dx * T.tx[j] + dz * T.tz[j], la = dx * T.nx[j] + dz * T.nz[j]; if (Math.abs(al) <= T.ds && Math.abs(la) < (la > 0 ? T.br[j] : T.bl[j]) + 0.4) return false; continue; }
          if (j + 1 >= N) continue; const sg = si ? 1 : -1, B = si ? T.br : T.bl, ax = T.px[j] + T.nx[j] * sg * B[j], az = T.pz[j] + T.nz[j] * sg * B[j], ex = T.px[j + 1] + T.nx[j + 1] * sg * B[j + 1] - ax, ez = T.pz[j + 1] + T.nz[j + 1] * sg * B[j + 1] - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)));
          if (Math.hypot(x - ax - ex * t, z - az - ez * t) < o) return false; }
        return true; };
      const free = (s, side) => { const i = T.idx(s), si = side > 0 ? 1 : 0, bar = side > 0 ? T.br[i] : T.bl[i], wall = !!zid[si][i], ret = !!vp[si][i].ret; if (onBr[i] || BZ.some(q => s > q[0] && s < q[1])) return null;
        if (rez) for (let k = Math.max(0, i - 1); k <= Math.min(N - 1, i + 1); k++) if (rez[si][k] & 1) return null;
        const d = bar + (ret ? 0.42 : wall ? 0.49 : 0.8), x = T.px[i] + T.nx[i] * side * d, z = T.pz[i] + T.nz[i] * side * d;
        if (!behind(x, z, i, si, d - bar - 0.08) || excluded(x, z) || signs.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 1.44) || rocks.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < q[2] * q[2])) return null;
        const foot = ret ? T.hy[i] - 0.5 : T.hy[i] + vergeF(si, i, 0, d) - 0.3; return { i, x, z, foot, ret, side, s }; };
      for (let s = STEP / 2; s < T.len - 8; s += STEP) {
        const own = LP.find(q => (q[0] - T.px[T.idx(s)]) ** 2 + (q[1] - T.pz[T.idx(s)]) ** 2 < 24 * 24); if (own) continue;
        const sd = bend(s); let q = null; for (const ds of [0, 3, -3, 6, -6, 9, -9, 12, -12]) if ((q = free(s + ds, sd))) break; if (!q) continue;
        const nx = -q.side * T.nx[q.i], nz = -q.side * T.nz[q.i], top = T.hy[q.i] + H;
        L.mast.push([q.x, q.foot, q.z, top - q.foot, nx, nz]); L.glow.push([q.x + nx * 0.3, top - 0.3, q.z + nz * 0.3, 5]); L.os.push([+(q.s - sStart).toFixed(1), q.side, q.ret ? 1 : 0]);
        pool(q.i, T.px[q.i] + T.nx[q.i] * q.side * w * 0.12, T.pz[q.i] + T.nz[q.i] * q.side * w * 0.12);
      }
      for (const [x, z, a] of LP) { const n = vrNear(x, z), ax = Math.cos(a), az = Math.sin(a); if (n.i < 0) continue; L.glow.push([x + ax * 1.6, caGround(x, z) + 7.65, z + az * 1.6, 4.5]); if (n.dd < 6) pool(n.i, x + ax * 3.2, z + az * 3.2); }
      out.cestneLuci = L;
    }
    rrBrezReza(root, [matV, tMatT], cut);
    out.stats = { trees: nTrees, araucarias: nArauc, cvetoca: nCvet, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, buildings: nBld, rails: +(nRail / (2 * N)).toFixed(3), falls: nFalls, mist: out.dyn.rrMist.L.length, stranske: SC ? SC.n : 0, stebricki: nStb, svetilke: nLamp, izogibalisca: IZ.length, vrata: nVrata };   // (read by the tests)
    return out;
  }

  Object.assign(API, { rrMist });   // (what World and the other worlds use of this one)
  World.keep('VR', 'rastro');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.rastro = (scene, tex, opts) => buildRastro(scene, tex, opts);
})();
