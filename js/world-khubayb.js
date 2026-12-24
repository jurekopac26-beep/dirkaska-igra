/* =========================================================================
   WORLD — Khubayb ar Rim, Savdova Arabija (theme 'khubayb'): the permanent circuit in the desert on the plateau west of Riyadh, its own
   parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.khubayb) goes on
   API.rbLook; World.ext.khubayb builds it with World.ext.rbring. The track: docs/proge/khubayb.md (docs/proge-15.md, #4).
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.ground, LK.fl, LK.colMod): the plateau's orange-pink sand (its colours: the
   circuit's own graded sand paler and even, the open desert redder in drifts, grey-brown gravel plains, the car parks grey; in the ground's
   shader the grass picture taken out, long wind ripples across the drifts and pebbles scattered near the camera: khGround), its plants
   (acacias with flat crowns, low grey-green shrubs, dry tufts: khPlantGeo), the asphalt of the circuit's other links and the pit lane's
   loop and the service roads (def.sk.alt, def.sk.svc), the karting track with red and white kerbs in its bends and its pit lane
   (def.sk.kart), the motocross course's brown dirt (def.sk.moto), the car parks' white shade canopies (def.sk.park), the building behind
   the pit garages (def.sk.pitb), the plateau's low horizon in the haze (def.far: Riverside's rsFar), a plain green flag with a white bar
   (no text: World.flagMesh's look.grid), green turn numbers. Only place names on its boards (no names of the circuit, its people, races
   or sponsors). Camels: def.zivali (js/world-zivali.js).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, IChunks, RB, TAU, box, clamp, cyl, inPoly, lerp, nrGround, nrLCf, nrNear, puff, rng, sstep } = API;
  const GREEN = [0.0, 0.42, 0.21], WHITE = [0.97, 0.97, 0.96];
  // the text boards: place names only (the village, the country, the start line's, the capital, the town to the south, the region, the escarpment)
  const KH_BAN = [['KHUBAYB AR RIM', '#006c35', '#fff', '#fff'], ['SAUDI ARABIA', '#006c35', '#fff', '#fff'], ['START · FINISH', '#16181c', '#fff', '#006c35'],
    ['RIYADH', '#7a4a32', '#fff', '#fff'], ['MUZAHIMIYAH', '#7a4a32', '#fff', '#006c35'], ['NAJD', '#006c35', '#fff', '#f3e7d3'], ['TUWAIQ', '#7a4a32', '#fff', '#f3e7d3']];
  const KH_AT = { num: 0, brake: 15, ban: 18, rbr: 18, spielberg: 19 };   // atlas cells: the 12 turn numbers, the braking boards, the banners
  const KH_SHIRTS = [[0.97, 0.97, 0.95], [0.95, 0.95, 0.93], [0.93, 0.92, 0.88], [0.86, 0.14, 0.16], [0.82, 0.76, 0.64], [0.0, 0.42, 0.21], [0.5, 0.52, 0.56], [0.72, 0.62, 0.48],
    [0.3, 0.36, 0.52], [0.9, 0.88, 0.84]];   // (the few on the bank: mostly white robes and pale shirts, red-checked headscarves, beige, a little green)
  const SA = { grid: [[0, 0.2, 0.8, 1], [0, 0.64, 0.7, 1], [[GREEN, GREEN, GREEN], [GREEN, WHITE, GREEN], [GREEN, GREEN, GREEN]]] };   // a plain green flag, a white bar low across it (no text, no emblem)

  // ---- the plants (unit height 1, instanced; LK.woods): 0 an acacia (a thin trunk forking low, a wide flat crown in layers, as the plateau's
  //      wadis have them), 1 a desert shrub (a low grey-green dome of thin twigs), 2 a dry tuft (pale straw, a few stems); far from the road
  //      (k >= 3) plainer ----
  function khPlantGeo(kind, far) {
    const g = new GB(), R = rng(9417 + kind * 11 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      const bark = [0.42, 0.33, 0.26], barkD = [0.34, 0.27, 0.21];
      cyl(g, 0, -0.02, 0, 0.045, 0.34, far ? 3 : 5, bark, null, 0.035);
      const arms = far ? 2 : 3;
      for (let k = 0; k < arms; k++) {   // the forks: out and up from the trunk's top to under the crown
        const a = k / arms * TAU + 0.4, ca = Math.cos(a), sa = Math.sin(a), n = far ? 1 : 3;
        for (let q = 0; q < n; q++) { const t0 = q / n, t1 = (q + 1) / n; cyl(g, ca * 0.2 * t0, 0.32 + 0.4 * t0, sa * 0.2 * t0, 0.03 - 0.01 * t0, 0.4 / n + 0.02, 3, q % 2 ? barkD : bark, null, 0.03 - 0.01 * t1); }
      }
      const LF = [[0.38, 0.43, 0.25], [0.33, 0.38, 0.22], [0.42, 0.46, 0.29]];
      const cl = far ? [[0, 0.8, 0, 0.62, 0.22]] : [[0.18, 0.78, 0.06, 0.4, 0.2], [-0.2, 0.8, -0.05, 0.42, 0.2], [0.02, 0.86, 0.2, 0.36, 0.18], [-0.02, 0.84, -0.22, 0.35, 0.18], [0, 0.92, 0, 0.3, 0.16]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, LF[q % 3], R, 0.2, 0.5, 1.05, !far));   // (the crown: flat discs, its top flat in the sun)
    } else if (kind === 1) {
      const cl = far ? [[0, 0.45, 0, 0.55, 0.7]] : [[0.1, 0.42, 0.04, 0.46, 0.68], [-0.14, 0.38, -0.08, 0.4, 0.66], [0.02, 0.5, 0.12, 0.32, 0.6]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, q % 2 ? [0.46, 0.47, 0.36] : [0.52, 0.52, 0.4], R, 0.35, 0.6, 1.1, false));
    } else {
      const ST = [0.78, 0.68, 0.48], STD = [0.66, 0.56, 0.4], n = far ? 4 : 9;
      for (let k = 0; k < n; k++) {   // the stems: thin blades leaning out from the middle
        const a = k * 2.39996 + R() * 0.4, lean = 0.25 + R() * 0.3, ca = Math.cos(a), sa = Math.sin(a), w = 0.05, tip = [ca * lean, 0.75 + R() * 0.25, sa * lean];
        const l = [-sa * w, 0, ca * w], r = [sa * w, 0, -ca * w]; g.tri(l, r, tip, k % 2 ? ST : STD); g.tri(r, l, tip, STD);
      }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // on the land cover (0 the circuit's own graded sand, 2 the open desert, 3 the car parks and the paddock): the circuit's sand a dry tuft
  // or a shrub now and then; the desert shrubs and tufts, an acacia here and there; the car parks' edges a planted acacia or two
  const KH_WOODS = {
    n: 3, geo: (k) => khPlantGeo(k % 3, k >= 3), cr: [0.5, 0.32, 0.22], p: [0.004, 0, 0.005, 0.003],
    pick(cl, R, far) {
      const r = R(), r2 = R(), r3 = R();
      const sp = cl === 3 ? (r < 0.55 ? 0 : 1) : cl === 0 ? (r < 0.04 ? 0 : r < 0.45 ? 1 : 2) : r < 0.1 ? 0 : r < 0.65 ? 1 : 2;
      let h = sp === 0 ? 3.5 + r2 * 2.8 : sp === 1 ? 0.6 + r2 * 0.8 : 0.35 + r2 * 0.4; if (far) h *= 1.05;
      return [sp, h, h * (sp === 0 ? 1.5 + r3 * 0.4 : sp === 1 ? 1.7 + r3 * 0.5 : 1.2 + r3 * 0.4)];
    },
  };

  // the ground's shader (LK.ground; in place of World's grassLook, which leaves a material it finds marked): all sand, the grass picture's
  // blades and flowers taken out (a little of its light and dark kept: grain); long ripples across the south-westerly wind where the colours
  // are redder (the drifts), pebbles scattered on the paler gravel near the camera (world-space noise: no texture, no extra draw)
  const KH_GLSL = [
    'varying vec2 vKhW; varying float vKhD; uniform vec3 uKhAvg;',
    'float khHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(0.1031, 0.103, 0.0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',   // (no sine: steady on phones' GPUs)
    'float khNoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(khHash(i), khHash(i + vec2(1.0, 0.0)), u.x), mix(khHash(i + vec2(0.0, 1.0)), khHash(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float khPebble(vec2 p) { vec2 i = floor(p), f = fract(p) - 0.5; vec2 o = vec2(khHash(i + 7.1), khHash(i + 3.3)) - 0.5; float r = 0.12 + 0.16 * khHash(i + 1.9); return 1.0 - smoothstep(r * 0.6, r, length(f - o * 0.5)); }'].join('\n');
  function khGround(m) {
    const avg = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22];
    m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uKhAvg = { value: new THREE.Vector3(avg[0], avg[1], avg[2]) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKhW; varying float vKhD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvKhW = (modelMatrix * vec4(transformed, 1.0)).xz; vKhD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + KH_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 base = vColor * uKhAvg;   // (the colour the vertex colours mean: over the grass picture's average)
          float near = 1.0 - smoothstep(40.0, 120.0, vKhD), mid = 1.0 - smoothstep(150.0, 400.0, vKhD);
          float red = clamp((base.r - base.b) * 3.0 - 0.6, 0.0, 1.0), grey = 1.0 - red;   // (the drifts redder, the gravel greyer)
          float n1 = khNoise(vKhW * 0.025) * 0.6 + khNoise(vKhW * 0.08 + 5.1) * 0.4, n2 = khNoise(vKhW * 0.7 + 2.3) * 0.6 + khNoise(vKhW * 2.1 + 8.7) * 0.4;
          float rip = khNoise(vec2(dot(vKhW, vec2(0.64, 0.77)) * 0.9, dot(vKhW, vec2(-0.77, 0.64)) * 0.08));   // (the ripples' crests across the wind, 1 m or so apart)
          float tl = dot(texelColor.rgb, vec3(0.3, 0.59, 0.11)) / dot(uKhAvg, vec3(0.3, 0.59, 0.11));
          float peb = khPebble(vKhW * 1.6) * grey * near * step(0.45, n1);
          vec3 c = diffuse * base * (0.92 + 0.16 * n1) * (1.0 + (n2 - 0.5) * 0.12 * near + (rip - 0.5) * 0.12 * red * mid) * mix(1.0, tl, 0.12);
          diffuseColor.rgb = mix(c, c * vec3(0.62, 0.58, 0.56), peb * 0.8);
        }`);
    };
    m.customProgramCacheKey = () => 'khGround';
    m.needsUpdate = true;
  }

  // the lines of def.sk's [n, x, z, ...] lists, each a list of [x, z] resampled every `step` metres (closed: back to its first point)
  function khLines(arr, step) {
    const out = [];
    for (let k = 0; k < arr.length;) {
      const n = Math.abs(arr[k]), p = []; for (let q = 0; q < n; q++) p.push([arr[k + 1 + q * 2], arr[k + 2 + q * 2]]); k += 1 + n * 2;
      const pts = []; for (let q = 0; q + 1 < n; q++) { const [ax, az] = p[q], [bx, bz] = p[q + 1], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / step)); for (let t = 0; t < m; t++) pts.push([lerp(ax, bx, t / m), lerp(az, bz, t / m)]); }
      pts.push(p[n - 1]); out.push(pts);
    }
    return out;
  }
  // a ribbon on the ground along a line (hw: its half-width), 8 cm over the terrain and drawn over it; kerbs (red and white, 1 m wide just
  // outside both edges) where the line bends hard over 8 m; beside the circuit it is cut along the barrier's own line, gap m past it
  // (API.rbWayCut; the run-offs are the builder's); the trees and the people kept off it. rb: the asphalt or dirt, kb: the kerbs
  function khRibbon(o, rb, kb, pts0, hw, gap, col, kerbs, st) {
    const { exclPush, CR } = o, pts = kerbs ? pts0 : API.rbWayFine(pts0, gap + hw), n = pts.length;
    let prev = -1, prevK = [-1, -1], along = 0, kept = -99;
    for (let q = 0; q < n; q++) {
      const [x, z] = pts[q], a = pts[Math.max(0, q - 1)], b = pts[Math.min(n - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
      const step = q ? Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]) : 0; along += step;
      const nx = -dz / dl, nz = dx / dl, cut = API.rbWayCut(x, z, nx, nz, hw, gap); if (!cut) { prev = -1; prevK = [-1, -1]; continue; }
      const P = (off) => { const px = x + nx * off, pz = z + nz * off; return [px, nrGround(px, pz) + 0.08, pz]; };
      const r = rb.row(cut.map(P), [col, col], cut.map(u => [(u + hw) / 4, along / 4]));
      if (prev >= 0) rb.link(prev, r, 0, 1); prev = r;
      if (kerbs) {   // (the bend: the heading's turn between the points 4 m before and after)
        const A = pts[Math.max(0, q - 2)], B = pts[Math.min(n - 1, q + 2)];
        let turn = Math.atan2(B[1] - z, B[0] - x) - Math.atan2(z - A[1], x - A[0]);
        turn = Math.abs(((turn + Math.PI) % TAU + TAU) % TAU - Math.PI);
        const hard = turn > 0.09 && q > 1 && q < n - 2 && cut[0] === -hw && cut[1] === hw, kc = Math.floor(along / 1.5) % 2 ? [0.86, 0.12, 0.12] : WHITE;
        for (const [k, s] of [[0, -1], [1, 1]]) {
          if (!hard) { prevK[k] = -1; continue; }
          const kr = kb.row([P(s * hw), P(s * (hw + 1))], [kc, kc], [[0, 0], [1, 0]]);
          if (prevK[k] >= 0) kb.link(prevK[k], kr, 0, 1); prevK[k] = kr;
        }
      }
      if (along - kept > 3.5) { kept = along; const nn = nrNear(x, z); exclPush(x, z, hw + 1.5); if (nn.i >= 0 && nn.dd < 70) CR.avoid(x, z, hw + 0.5); }
      st.ways += step;
    }
  }
  function khMesh(root, rb, mat, name) {
    if (rb.empty) return;
    const m = new THREE.Mesh(rb.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m);
  }

  // the white shade canopies over the car parks (def.sk.park's outlines, OSM amenity=parking): rows of sloped steel-framed sunshades along each
  // car park's longest side, 5 x 12 m on four posts, 2.6-3.1 m up; in the scenery's chunks (no draws of their own)
  function khShades({ scen, exclPush, CR }, park, st) {
    const POST = [0.72, 0.72, 0.74], TOP = [0.95, 0.95, 0.93], UND = [0.74, 0.74, 0.72];
    for (const pts of khLines(park, 1e9)) {
      const poly = pts; if (poly.length < 3) continue;
      let best = 0, ang = 0; for (let k = 0; k < poly.length; k++) { const [ax, az] = poly[k], [bx, bz] = poly[(k + 1) % poly.length], l = Math.hypot(bx - ax, bz - az); if (l > best) { best = l; ang = Math.atan2(bz - az, bx - ax); } }
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const ux = Math.cos(ang), uz = Math.sin(ang), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ext = Math.hypot(x1 - x0, z1 - z0) / 2;
      for (let v = -ext; v <= ext; v += 16) for (let u = -ext; u <= ext; u += 13) {   // (rows 16 m apart across the car park, a shade every 13 m along)
        const x = cx + ux * u - uz * v, z = cz + uz * u + ux * v;
        if (!inPoly(poly, x, z) || !inPoly(poly, x + ux * 7 - uz * 4, z + uz * 7 + ux * 4) || !inPoly(poly, x - ux * 7 + uz * 4, z - uz * 7 - ux * 4)) continue;
        const q = nrNear(x, z); if (q.i >= 0 && q.dd < 12) continue;
        const y = nrGround(x, z), g = scen.get(x, z);
        for (const [a, b] of [[-5.5, -2], [5.5, -2], [-5.5, 2], [5.5, 2]]) box(g, x + ux * a - uz * b, y - 0.2, z + uz * a + ux * b, 0.16, 2.8 + (b > 0 ? 0.5 : 0) + 0.2, 0.16, ang, POST);
        box(g, x, y + 2.85, z, 12.4, 0.5, 5.2, ang, UND, TOP);   // (the cloth, its back edge higher: the posts' tops under it)
        exclPush(x, z, 7.5); CR.avoid(x, z, 7); st.shades++;
      }
    }
  }

  // the horizon (def.far, Riverside's rsFar): the plateau's low ridges and wide plains, orange-pink, into the dry pale haze
  const khFarCol = (h, d) => {
    const c = h < 20 ? [0.78, 0.6, 0.47] : h < 50 ? [0.72, 0.56, 0.45] : [0.64, 0.52, 0.44], f = (1 - Math.exp(-d / 7500)) * 0.92;
    return c.map((v, k) => lerp(v, [0.91, 0.84, 0.77][k], f));
  };

  // LK.extra: the ways, the karting track and the motocross course, the car parks' shades, the building behind the pits, the horizon; before
  // the crowds and the plants, which keep clear of them
  function khExtra(o) {
    const { root, out, tex } = o, sk = API.T.def.sk || {}, st = { ways: 0, shades: 0, far: 0 };
    const asp = new RB(true), dirt = new RB(true), kerb = new RB(true), kerbNo = new RB(true);
    const svc = khLines(sk.svc || [], 4), last = svc[svc.length - 1];   // (the last one ends some 10 m short of the barrier on the map: on to the barrier, no square end lying in the sand)
    if (last && last.length > 1) { const [ax, az] = last[last.length - 2], [bx, bz] = last[last.length - 1], l = Math.hypot(bx - ax, bz - az) || 1; for (let d = 2; d <= 24; d += 2) { const x = bx + (bx - ax) / l * d, z = bz + (bz - az) / l * d, nn = nrNear(x, z); if (nn.i < 0 || nn.dd < -4) break; last.push([x, z]); } }
    for (const p of svc) khRibbon(o, asp, kerbNo, p, 2.5, p === last ? 0.8 : 4, [0.86, 0.85, 0.86], false, st);   // (OSM highway=service: 5 m)
    for (const p of khLines(sk.alt || [], 4)) khRibbon(o, asp, kerbNo, p, 6, 0.8, [0.8, 0.79, 0.8], false, st);   // (the circuit's links and the pit lane's loop: 12 m)
    khLines(sk.kart || [], 2).forEach((p, k) => khRibbon(o, asp, kerb, p, k ? 3 : 4, 2, [0.74, 0.74, 0.76], !k, st));   // (the karting track 8 m, its pit lane 6 m)
    if (sk.moto && sk.moto.length) khRibbon(o, dirt, kerbNo, khLines([sk.moto.length / 2, ...sk.moto], 3)[0], 3, 2, [0.74, 0.56, 0.42], false, st);   // (the motocross course: 6 m of brown dirt)
    const og = { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 };
    khMesh(root, asp, new THREE.MeshLambertMaterial(Object.assign({ map: tex.asphalt, vertexColors: true }, og)), 'khubayb ways');
    khMesh(root, dirt, new THREE.MeshLambertMaterial(Object.assign({ map: tex.sand, vertexColors: true }, og)), 'khubayb motocross');
    khMesh(root, kerb, new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true }, og, { polygonOffsetFactor: -3, polygonOffsetUnits: -6 })), 'khubayb kerbs');
    khShades(o, sk.park || [], st);
    if (sk.pitb) {   // the building behind the pit garages (OSM: three storeys): pale sand render, a band of tinted glass towards the pits, a flat roof
      const [x, z, L, W, deg, h] = sk.pitb, a = deg * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a); let y = 1e9;
      for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (p * L * ca - q * W * sa) / 2, z + (p * L * sa + q * W * ca) / 2));
      const g = o.scen.get(x, z); box(g, x, y - 0.4, z, L, h + 0.4, W, a, [0.9, 0.84, 0.74], [0.66, 0.64, 0.62], true);
      box(g, x, y + h * 0.55, z, L + 0.3, h * 0.28, W + 0.3, a, [0.22, 0.32, 0.36], [0.66, 0.64, 0.62], true);
      for (let t = -L / 2; t <= L / 2; t += 12) { const px = x + ca * t, pz = z + sa * t; o.exclPush(px, pz, W / 2 + 3); o.CR.avoid(px, pz, W / 2 + 1); }
    }
    if (API.T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, API.T.def.far, 'summer', 6, khFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    khubayb: { ban: KH_BAN, at: KH_AT, nums: 12, numC: ['#006c35', '#fff', '#fff'], shirts: KH_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [2.1, 1.3, 2.35], gravel: false, noVid: true,
      pitBox: [115, 250, 1], mow: 0.001, vg: [2.36, 1.38, 2.45],   // (the pit garages on the right of the main straight; the verges inside the barriers the circuit's sand, no mowing stripes)
      woods: KH_WOODS, extra: khExtra, ground: khGround, lane: true, roTaper: [14, 10], roName: true, fl: { sa: SA }, ck: 2,   // (ck: chunks twice as big: much of the open circuit in view at once)
      flags: { stand: [{ sa: 1 }, { sa: 1 }], ga: { sa: 1 }, camp: { sa: 1 }, pole: 'sa', podium: 'sa' },
      vid: [], poles: [-150, 160, -1], runoff: ['KHUBAYB AR RIM', 'SAUDI ARABIA', 'RIYADH'], straight: [-100, 100, -1],
      farm: { wall: [0.9, 0.84, 0.74], roof: [0.66, 0.64, 0.62], end: [0.88, 0.82, 0.72], barn: [0.78, 0.68, 0.56], barnRoof: [0.62, 0.62, 0.62], barnEnd: [0.74, 0.65, 0.54] },
      tvSkip: [2, 4, 5, 9, 10], recov: [0, 1, 6, 7, 8], photo: [0, 1, 6, 7, 11], jets: [GREEN, WHITE, GREEN],   // (TV towers and recovery at the big corners, not at the kinks)
      colMod: (P) => (x, z, c) => {   // the plateau: orange-pink sand, redder drifts, grey-brown gravel plains; the circuit's own sand paler and even; the car parks grey
        const pv = sstep(0.3, 0.65, nrLCf(x, z, 3)), own = nrLCf(x, z, 0), sa = 1 - pv;
        const n1 = P.n5(x * 0.4 - 210, z * 0.4 + 330), n2 = P.n3(x * 1.2 + 55, z * 1.2 - 80), n3 = P.n1(x * 0.28 - 640, z * 0.28 + 170), v = 0.95 + 0.1 * n2;
        const grav = sstep(0.42, 0.72, n3) * lerp(0.85, 0.3, own), drift = sstep(0.5, 0.8, n1) * (1 - grav) * lerp(1, 0.4, own);
        let r = lerp(2.3, 1.95, grav), g = lerp(1.27, 1.18, grav), b = lerp(2.12, 2.27, grav);
        r = lerp(r, 2.42, drift); g = lerp(g, 1.22, drift); b = lerp(b, 1.88, drift);
        r = lerp(r, 2.36, own * 0.5); g = lerp(g, 1.38, own * 0.5); b = lerp(b, 2.45, own * 0.5);   // (graded: paler, less red)
        c[0] = (r * sa + 1.6 * pv) * v; c[1] = (g * sa + 1.12 * pv) * v; c[2] = (b * sa + 2.2 * pv) * v;
      } },
  });
  World.keep('NR', 'khubayb');   // (its grids kept between its builds; World.build frees the others')
  World.ext.khubayb = (scene, tex, opts) => World.ext.rbring(scene, tex, opts);   // (the shared builder: js/world-rbring.js)
})();
