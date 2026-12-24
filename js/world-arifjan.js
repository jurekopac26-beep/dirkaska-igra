/* =========================================================================
   WORLD — Arifjan, Kuvajt (theme 'arifjan'): the permanent circuit in the coastal desert south-east of Arifjan, its own parts on the
   shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.arifjan) goes on API.rbLook;
   World.ext.arifjan builds it with World.ext.rbring. The track: docs/proge/arifjan.md.
   Its character: a flat gravel plain under a white sky, falling gently east to the sea, swept by the north-west wind (the shamal). Its
   own parts (the builder's hooks LK.woods, LK.ground, LK.pad, LK.extra, LK.fl):
   - the land cover (def.lc, ESA WorldCover and OSM): 0 the compacted gravel plain, pale grey-beige; 1 the watered grass by the buildings
     (OSM landuse=grass); 2 the loose sand, warmer, in ripples across the wind; 3 the dry basin by the long straight (def.sk.basin), a
     shallow hollow of pale silt cracked into plates (the ground's shader: its outline as a uniform, so no texture and no extra draw);
   - its plants (own unit geometry): the planted conocarpus, a dense dark-green column, on the watered grass; the arfaj, a low rounded
     grey-green shrub, and a twiggy saltbush (Haloxylon) scattered thinly on the plain and the sand;
   - the circuit's other layouts, the kart track, the motocross earth and the service roads (def.sk.alt, kart, dirt, svc: OSM) on the
     ground; the drag strip by the long straight (def.sk.drag) with its concrete launch pad at the south end, the lane line and the walls;
   - the car parks and the paddock (def.sk.park) grey in the ground's colours, the buildings (def.sk.bld), the race control with its
     glazed upper floor (def.sk.rc) and the grandstand building behind the pits (def.sk.gs: its tiers facing the track, a canopy over
     them; no crowd in it), the complex's fence (def.sk.fence), the flags of Kuwait, and the far desert and the sea (def.far).
   Only place names on its own banners and the gantry (no names of the circuit, its people or races); on the concrete walls the boards of
   the shared builder: the game's own invented brands (tex.sponsors, js/tex.js), no real ones.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, RB, TAU, box, clamp, cyl, inPoly, lerp, nrGround, nrLCf, nrNear, polyDist, puff, rng, sstep } = API;

  // the boards: the place (the gantry's: the first two), the start line, the towns along the coast north and south of it, the country
  const AJ_BAN = [['ARIFJAN', '#007a3d', '#fff', '#fff'], ['KUWAIT', '#ce1126', '#fff', '#fff'], ['START · FINISH', '#1b1d22', '#fff', '#ce1126'], ['AHMADI', '#1d3f6e', '#fff', '#f2c21a'],
    ['FAHAHEEL', '#007a3d', '#fff', '#ce1126'], ['MANGAF', '#1d3f6e', '#fff', '#fff'], ['ABU HALIFA', '#ce1126', '#fff', '#fff'], ['ZOUR', '#1d3f6e', '#fff', '#f2c21a']];
  const AJ_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const AJ_SHIRTS = [[0.95, 0.95, 0.93], [0.93, 0.92, 0.88], [0.96, 0.96, 0.95], [0.82, 0.78, 0.68], [0.0, 0.48, 0.24], [0.81, 0.07, 0.15], [0.3, 0.48, 0.72], [0.6, 0.62, 0.64],
    [0.88, 0.86, 0.8], [0.55, 0.42, 0.3]];   // (white robes the most, sand and grey, the flag's green and red, a few blue)
  const KW = { trap: [[0.0, 0.48, 0.24], [0.96, 0.96, 0.95], [0.81, 0.07, 0.15], [0.06, 0.06, 0.07], 0.25] };   // the flag of Kuwait: green, white, red, the dark trapezoid at the pole
  const SAND = [2.3, 1.46, 2.36], GRAVEL = [2.06, 1.38, 2.6], SILT = [2.12, 1.46, 2.95], PAVE = [1.62, 1.12, 2.45], LAWN = [0.9, 1.05, 0.78];   // (over the grass picture's average)

  // ---- the plants, unit height (the instances scale them), foliage as soft clumps; far from the road (k >= 3) plainer ----
  function ajPlantGeo(kind, far) {
    const g = new GB(), R = rng(4801 + kind * 13 + (far ? 5 : 0));
    if (kind === 0) {   // the conocarpus: a short trunk, a dense column of small dark leaves, clipped narrow as it is planted in rows
      cyl(g, 0, -0.02, 0, 0.035, 0.24, far ? 3 : 5, [0.44, 0.37, 0.29], null, 0.028);
      const LF = [[0.16, 0.3, 0.13], [0.19, 0.34, 0.15], [0.14, 0.27, 0.12]], n = far ? 2 : 5;
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, y = 0.2 + t * 0.66, r = 0.23 * (1 - 0.35 * Math.abs(t - 0.35) * 2) + 0.04;
        puff(g, (R() - 0.5) * 0.05, y, (R() - 0.5) * 0.05, r, 0.95, LF[k % 3], R, 0.22, 0.5, 1.05, !far && k % 2 === 0); }
    } else if (kind === 1) {   // the arfaj: a low dome of fine grey-green twigs, wider than high, its foot open
      const LF = [[0.44, 0.47, 0.33], [0.5, 0.5, 0.36], [0.4, 0.43, 0.31]], cl = far ? [[0, 0.48, 0, 0.5, 0.9]] : [[0.14, 0.42, 0.06, 0.36, 0.95], [-0.15, 0.4, -0.04, 0.34, 0.9], [0.02, 0.56, -0.12, 0.3, 0.9], [0, 0.5, 0.14, 0.3, 0.9]];
      cl.forEach(([x, y, z, r, sy], q) => puff(g, x, y, z, r, sy, LF[q % 3], R, 0.35, 0.55, 1.08, false));
    } else {   // the saltbush: stiff pale stems from one root, sparse tufts at their tips (a twiggy grey shrub, mostly air)
      const ST = [0.58, 0.55, 0.46], LF = [[0.56, 0.56, 0.44], [0.6, 0.58, 0.46]], n = far ? 3 : 7;
      for (let k = 0; k < n; k++) { const a = k / n * TAU + R() * 0.6, o = 0.12 + R() * 0.22, h = 0.55 + R() * 0.4, x = Math.cos(a) * o, z = Math.sin(a) * o;
        if (!far) cyl(g, x * 0.5, -0.02, z * 0.5, 0.018, h * 0.8, 3, ST, null, 0.008);
        puff(g, x, h * 0.78, z, 0.12 + R() * 0.06, 1.25, LF[k % 2], R, 0.5, 0.6, 1.1, false); }
    }
    return g.geometry();
  }

  // LK.woods on the land cover (0 gravel, 1 the watered grass, 2 sand, 3 the basin): the conocarpus only where it is watered, the shrubs
  // thin on the plain, thinner on the loose sand, the odd one in the basin
  const AJ_WOODS = {
    n: 3, geo: (k) => ajPlantGeo(k % 3, k >= 3), cr: [0.3, 0.46, 0.4], p: [0.028, 0.55, 0.018, 0.004],
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R();
      if (cl === 1 && r < 0.86) { const h = 5.5 + r2 * 3.5; return [0, h, h * (0.36 + R() * 0.08)]; }   // (the conocarpus: 5.5-9 m, narrow)
      const sp = cl === 2 ? (r < 0.4 ? 1 : 2) : r < 0.62 ? 1 : 2, h = sp === 1 ? 0.45 + r2 * 0.6 : 0.6 + r2 * 0.7;
      return [sp, far ? h * 1.15 : h, h * (sp === 1 ? 1.5 + R() * 0.5 : 1.1 + R() * 0.4)];
    },
  };

  // ---- the polygons of the ground (def.sk.grass, park, basin) with their boxes: inside 1, a soft metre round the edge ----
  const box2 = (p) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let k = 0; k < p.length; k += 2) { a = Math.min(a, p[k]); b = Math.max(b, p[k]); c = Math.min(c, p[k + 1]); d = Math.max(d, p[k + 1]); } return [a, b, c, d]; };
  const ajPolys = (list) => (list || []).filter(p => p && p.length >= 6).map(p => { const q = []; for (let k = 0; k < p.length; k += 2) q.push([p[k], p[k + 1]]); return { q, b: box2(p) }; });
  const inside = (PO, x, z, edge) => { let w = 0; for (const { q, b } of PO) { if (x < b[0] - edge || x > b[1] + edge || z < b[2] - edge || z > b[3] + edge) continue;
    w = Math.max(w, inPoly(q, x, z) ? 1 : sstep(edge, 0, polyDist(q, x, z))); if (w >= 1) break; } return w; };
  let GROUND = null;   // (the build under way's polygons: colMod makes them, the pad and the shader read them)
  const ajGround = (def) => { const sk = def.sk || {}; return { grass: ajPolys(sk.grass), park: ajPolys(sk.park), basin: ajPolys(sk.basin ? [sk.basin] : []) }; };

  // LK.pad: the dry basin a shallow hollow, 0.8 m at its middle, its banks over the first 14 m in (never at the road)
  function ajPad(pad0) {
    return (x, z, h) => {
      h = pad0(x, z, h);
      const G = GROUND || (GROUND = ajGround(API.T.def));
      for (const { q, b } of G.basin) { if (x < b[0] || x > b[1] || z < b[2] || z > b[3] || !inPoly(q, x, z)) continue;
        return h - 0.8 * sstep(0, 14, polyDist(q, x, z)) * sstep(4, 12, nrNear(x, z).dd); }
      return h;
    };
  }

  // LK.ground: the ground's shader (in place of World's grassLook, which leaves a material it finds marked). Where the vertex colours
  // are green (the watered grass) the grass picture as it is, a little patchier; elsewhere the desert: the picture's blades taken out (a
  // little of its light and dark kept, as grain), and three touches of world-space noise: the gravel's pebbles near the camera, the
  // wind's ripples (their steep faces to the south-east, away from the shamal), the basin's silt cracked into plates (its outline in
  // uAjB: an even-odd test only inside its box)
  const AJ_GLSL = [
    'varying vec2 vAjW; varying float vAjD; uniform vec3 uAjAvg; uniform vec4 uAjBox; uniform vec2 uAjB[32]; uniform int uAjN;',
    'float ajH(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }',
    'float ajN(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(ajH(i), ajH(i + vec2(1.0, 0.0)), u.x), mix(ajH(i + vec2(0.0, 1.0)), ajH(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float ajIn(vec2 p) { if (p.x < uAjBox.x || p.x > uAjBox.y || p.y < uAjBox.z || p.y > uAjBox.w) return 0.0; bool c = false;',
    '  for (int k = 0; k < 32; k++) { if (k >= uAjN) break; vec2 a = uAjB[k], b = uAjB[k + 1 < uAjN ? k + 1 : 0];',
    '    if ((a.y > p.y) != (b.y > p.y) && p.x < a.x + (p.y - a.y) * (b.x - a.x) / (b.y - a.y)) c = !c; } return c ? 1.0 : 0.0; }',
    'float ajCrack(vec2 p) { vec2 i = floor(p), f = fract(p); float d1 = 9.0, d2 = 9.0;',   // (the plates: the gap between the two nearest cell points)
    '  for (int b = -1; b <= 1; b++) for (int a = -1; a <= 1; a++) { vec2 o = vec2(float(a), float(b)), c = o + vec2(ajH(i + o), ajH(i + o + 17.1)) * 0.8 + 0.1 - f; float d = dot(c, c);',
    '    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return 1.0 - smoothstep(0.02, 0.09, sqrt(d2) - sqrt(d1)); }'].join('\n');
  function ajShader(m) {
    const avg = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22], G = GROUND || (GROUND = ajGround(API.T.def)), B = G.basin[0];
    const pts = B ? B.q.slice(0, 32).map(([x, z]) => new THREE.Vector2(x, z)) : [new THREE.Vector2(0, 0)];
    while (pts.length < 32) pts.push(new THREE.Vector2(0, 0));
    m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uAjAvg = { value: new THREE.Vector3(avg[0], avg[1], avg[2]) };
      sh.uniforms.uAjBox = { value: B ? new THREE.Vector4(B.b[0], B.b[1], B.b[2], B.b[3]) : new THREE.Vector4(1, 0, 1, 0) };
      sh.uniforms.uAjB = { value: pts }; sh.uniforms.uAjN = { value: B ? Math.min(32, B.q.length) : 0 };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vAjW; varying float vAjD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvAjW = (modelMatrix * vec4(transformed, 1.0)).xz; vAjD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + AJ_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 base = vColor * uAjAvg;
          float green = clamp((base.g - max(base.r, base.b)) * 7.0, 0.0, 1.0), near = 1.0 - smoothstep(35.0, 120.0, vAjD), close = 1.0 - smoothstep(8.0, 30.0, vAjD);
          float lum = dot(texelColor.rgb, vec3(0.3, 0.59, 0.11)) / dot(uAjAvg, vec3(0.3, 0.59, 0.11));
          float big = ajN(vAjW * 0.021 + 4.1) * 0.65 + ajN(vAjW * 0.07 - 2.3) * 0.35;
          vec2 wd = vec2(0.8, 0.6), wq = vec2(-0.6, 0.8);   // (the ripples' crests across the wind from the north-west)
          float ph = dot(vAjW, wd) * 1.7 + ajN(vAjW * 0.11) * 3.0 + ajN(vec2(dot(vAjW, wq) * 0.3, 0.0)) * 1.5, s = fract(ph);
          float rip = smoothstep(0.0, 0.8, s) - smoothstep(0.8, 1.0, s), peb = ajH(floor(vAjW * 5.0));
          vec3 ds = diffuse * base * (0.94 + 0.12 * big) * mix(1.0, lum, 0.12);
          ds *= 1.0 + (rip - 0.5) * 0.09 * near + (step(0.9, peb) * -0.2 + step(peb, 0.06) * 0.1) * close;
          float bn = ajIn(vAjW);
          if (bn > 0.0) ds *= 1.0 - ajCrack(vAjW * 0.7) * 0.22 * (1.0 - smoothstep(25.0, 90.0, vAjD));
          vec3 gc = diffuseColor.rgb * (0.9 + 0.2 * big);
          diffuseColor.rgb = mix(ds, gc, green);
        }`);
    };
    m.customProgramCacheKey = () => 'ajGround';
    m.needsUpdate = true;
  }

  // the colours of the open land (LK.colMod): the gravel plain pale grey-beige in patches tens of metres across, darker gravel
  // streaks with the wind; the loose sand warmer; the basin pale silt; the watered grass green within its outlines (sharp: it ends where
  // the water does); the car parks and the paddock grey
  function ajColMod(P) {
    const G = GROUND = ajGround(API.T.def);
    return (x, z, c) => {
      const n1 = P.n5(x * 0.42 + 310, z * 0.42 - 90), n2 = P.n3(x * 1.2 - 40, z * 1.2 + 70), st = P.n1(x * 0.6 + z * 0.45 + 120, z * 0.18 - x * 0.24);
      const sa = nrLCf(x, z, 2), si = Math.max(nrLCf(x, z, 3), inside(G.basin, x, z, 6)), dark = sstep(0.55, 0.8, st) * 0.6, v = 0.95 + 0.1 * n2;
      let r = lerp(GRAVEL[0], 1.86, dark), g = lerp(GRAVEL[1], 1.28, dark), b = lerp(GRAVEL[2], 2.3, dark);
      const lw = sstep(0.4, 0.7, n1) * 0.5; r = lerp(r, 2.24, lw); g = lerp(g, 1.45, lw); b = lerp(b, 2.62, lw);   // (paler patches of fine grit)
      r = lerp(r, SAND[0], sa); g = lerp(g, SAND[1], sa); b = lerp(b, SAND[2], sa);
      r = lerp(r, SILT[0], si); g = lerp(g, SILT[1], si); b = lerp(b, SILT[2], si);
      const pv = inside(G.park, x, z, 2) * 0.85; r = lerp(r, PAVE[0], pv); g = lerp(g, PAVE[1], pv); b = lerp(b, PAVE[2], pv);
      const gr = Math.max(inside(G.grass, x, z, 1.5), sstep(0.5, 0.8, nrLCf(x, z, 1)) * 0.7), lv = 0.94 + 0.12 * n1;
      r = lerp(r, LAWN[0] * lv, gr); g = lerp(g, LAWN[1] * lv, gr); b = lerp(b, LAWN[2] * lv, gr);
      c[0] = r * v; c[1] = g * v; c[2] = b * v;
    };
  }

  // a way's points every 4 m along a polyline (flat [x, z, ...]), with its direction
  function ajAlong(p, step) {
    const out = [];
    for (let k = 2; k < p.length; k += 2) { const ax = p[k - 2], az = p[k - 1], bx = p[k], bz = p[k + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / step));
      for (let t = 0; t < n; t++) out.push([lerp(ax, bx, t / n), lerp(az, bz, t / n), (bx - ax) / (L || 1), (bz - az) / (L || 1)]); }
    if (p.length >= 4) { const n = p.length, L = Math.hypot(p[n - 2] - p[n - 4], p[n - 1] - p[n - 3]) || 1; out.push([p[n - 2], p[n - 1], (p[n - 2] - p[n - 4]) / L, (p[n - 1] - p[n - 3]) / L]); }
    return out;
  }
  // a ribbon of a way on the ground (its two edges 7 cm over the terrain); beside the circuit it is cut along the barrier's own line, gap m
  // past it (API.rbWayCut); lines: [offset, width, colour, from, to] painted along it (m along the way), where it has its full width
  function ajRibbon(rb, pts0, HW, col, gap, exclPush, CR, st, lines, lg) {
    const pts = API.rbWayFine(pts0, gap + HW);
    let prev = -1, along = 0, lp = [], kept = -99;
    for (let q = 0; q < pts.length; q++) {
      const [x, z, dx, dz] = pts[q]; if (q) along += Math.hypot(x - pts[q - 1][0], z - pts[q - 1][1]);
      const nx = -dz, nz = dx, cut = API.rbWayCut(x, z, nx, nz, HW, gap); if (!cut) { prev = -1; lp = []; continue; }
      const row = cut.map(o => [x + nx * o, nrGround(x + nx * o, z + nz * o) + 0.07, z + nz * o]);
      const r = rb.row(row, [col, col], cut.map(o => [(o + HW) / 4, along / 4])); if (prev >= 0) rb.link(prev, r, 0, 1); prev = r;
      const full = cut[0] === -HW && cut[1] === HW;
      if (lines) lines.forEach(([o, w, lc, a, b], k) => { if (!full || along < a || along > b) { lp[k] = -1; return; }
        const ln = [o - w / 2, o + w / 2].map(u => [x + nx * u, nrGround(x + nx * u, z + nz * u) + 0.1, z + nz * u]), j = lg.row(ln, [lc, lc]);
        if (lp[k] >= 0 && lp[k] != null) lg.link(lp[k], j, 0, 1); lp[k] = j; });
      if (along - kept > 7) { kept = along; const nn = nrNear(x, z); exclPush(x, z, HW + 1.5); if (nn.i >= 0 && nn.dd < 80) CR.avoid(x, z, HW + 0.5); }
      st.ways += pts[q + 1] ? Math.hypot(pts[q + 1][0] - x, pts[q + 1][1] - z) : 0;
    }
  }

  // a footprint's lowest ground and whether it stays clear of the circuit (all its corners 3 m past the barriers)
  function ajFoot(x, z, L, W, rot) {
    const c = Math.cos(rot), s = Math.sin(rot); let y = 1e9, ok = true;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const px = x + (a * L * c - b * W * s) / 2, pz = z + (a * L * s + b * W * c) / 2;
      y = Math.min(y, nrGround(px, pz)); const nn = nrNear(px, pz); if (nn.i >= 0 && nn.dd < 3) ok = false; }
    return { y, ok, c, s };
  }

  // the horizon (def.far, Riverside's rsFar): the plain pale in the dust haze, the ridge inland a little darker, the sea grey-blue
  const ajFarCol = (h, d) => {
    const c = h < 0.6 ? [0.52, 0.6, 0.64] : h < 40 ? [0.78, 0.69, 0.54] : h < 90 ? [0.72, 0.63, 0.5] : [0.66, 0.58, 0.47], f = (1 - Math.exp(-d / 7000)) * 0.92;
    return c.map((v, k) => lerp(v, [0.9, 0.85, 0.76][k], f));
  };

  // LK.extra: the ways, the drag strip, the buildings, the race control, the grandstand building, the fence, the flags, the horizon;
  // before the crowds and the plants, which keep clear of them
  function ajExtra({ root, tex, scen, exclPush, CR, out }) {
    const T = API.T, sk = T.def.sk || {}, R = rng(6037), st = { ways: 0, drag: 0, buildings: 0, stand: 0, fence: 0, flags: 0, far: 0 };
    const ASP = [0.92, 0.92, 0.94], rb = new RB(true), eb = new RB(true), lg = new RB(), WH = [1.1, 1.1, 1.08];
    for (const p of sk.alt || []) ajRibbon(rb, ajAlong(p, 4), 5, ASP, 0.8, exclPush, CR, st);   // the other layouts' asphalt, 10 m wide, up to the barriers
    for (const p of sk.kart || []) ajRibbon(rb, ajAlong(p, 4), 4, ASP, 3, exclPush, CR, st);   // the kart track, 8 m
    for (const p of sk.svc || []) ajRibbon(rb, ajAlong(p, 4), 3, [0.98, 0.97, 0.96], 4, exclPush, CR, st);   // the service roads, 6 m
    for (const p of sk.dirt || []) ajRibbon(eb, ajAlong(p, 4), 4, [0.7, 0.58, 0.46], 4, exclPush, CR, st);   // the motocross track's packed earth, 8 m
    if (sk.drag && sk.drag.length === 4) {   // the drag strip, 18 m: from its launch at the south end, the concrete pad 100 m, the lane line 400 m, its walls 600 m
      const [ax, az, bx, bz] = sk.drag, L = Math.hypot(bx - ax, bz - az), tx = (bx - ax) / L, tz = (bz - az) / L, pts = ajAlong(sk.drag, 4), d0 = st.ways;
      ajRibbon(rb, pts, 9, ASP, 1.5, exclPush, CR, st, [[0, 0.2, WH, 0, 420], [-8.6, 0.15, WH, 0, L], [8.6, 0.15, WH, 0, L], [0, 0.4, WH, 8, 8.4]], lg);
      ajRibbon(lg, pts.slice(0, 26), 8.9, [0.86, 0.84, 0.8], 1.5, () => {}, CR, { ways: 0 });   // (the launch pad: pale concrete over the asphalt)
      for (let d = 0; d < 600; d += 6) for (const sd of [-1, 1]) {   // its concrete walls, 0.8 m, a gap every 120 m
        if (d % 120 > 108) continue; const x = ax + tx * (d + 3) - tz * sd * 10.2, z = az + tz * (d + 3) + tx * sd * 10.2, nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 3) continue;
        box(scen.get(x, z), x, nrGround(x, z) - 0.1, z, 6, 0.9, 0.5, Math.atan2(tz, tx), [0.86, 0.85, 0.82], [0.9, 0.89, 0.86], true); }
      { const x = ax + tx * 5, z = az + tz * 5, y = nrGround(x, z), g = scen.get(x, z);   // the starting lights between the lanes: a post, its lamps up the front
        box(g, x, y, z, 0.3, 2.6, 0.3, Math.atan2(tz, tx), [0.75, 0.76, 0.78]); box(g, x, y + 2.6, z, 0.35, 1.3, 0.55, Math.atan2(tz, tx), [0.2, 0.21, 0.23], [0.3, 0.3, 0.32]);
        for (let k = 0; k < 5; k++) box(g, x - tx * 0.18, y + 2.75 + k * 0.24, z - tz * 0.18, 0.04, 0.14, 0.4, Math.atan2(tz, tx), k < 3 ? [1, 0.72, 0.2] : k === 3 ? [0.4, 0.9, 0.4] : [1, 0.3, 0.25]); }
      st.drag = Math.round(st.ways - d0);
    }
    const addR = (g, map, name, po) => { if (g.empty) return; const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial(Object.assign({ map, vertexColors: true, polygonOffset: true, polygonOffsetFactor: po, polygonOffsetUnits: po * 2 }, map ? {} : {})));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m); };
    addR(rb, tex.asphalt, 'arifjan ways', -2); addR(eb, tex.sand || tex.asphalt, 'arifjan earth', -2); addR(lg, null, 'arifjan lines', -4);
    st.ways = Math.round(st.ways);

    // the buildings (OSM outlines as boxes): sand-coloured render, the flat roofs pale; the tall one by the drag strip its tower
    const b6 = sk.bld || [], WALL = [[0.88, 0.82, 0.7], [0.92, 0.9, 0.86], [0.84, 0.78, 0.66]];
    for (let k = 0; k + 5 < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, F = ajFoot(x, z, L, W, rot); if (!F.ok) continue;
      box(scen.get(x, z), x, F.y - 0.4, z, L, h + 0.4, W, rot, WALL[Math.floor(R() * 3)], [0.74, 0.73, 0.7], true);
      box(scen.get(x, z), x, F.y + h, z, L + 0.3, 0.5, W + 0.3, rot, [0.93, 0.92, 0.89], [0.76, 0.75, 0.72]);   // (the parapet)
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    if (sk.rc && sk.rc.length === 5) {   // the race control: a white ground floor, the upper floor glazed all round under a broad roof slab
      const [x, z, L, W, deg] = sk.rc, rot = deg * Math.PI / 180, F = ajFoot(x, z, L, W, rot);
      if (F.ok) { const g = scen.get(x, z), y = F.y;
        box(g, x, y - 0.4, z, L, 4.4, W, rot, [0.93, 0.92, 0.88], [0.8, 0.8, 0.78], true);
        box(g, x, y + 4, z, L - 1.2, 3.4, W - 1.2, rot, [0.36, 0.46, 0.54], null, true);
        box(g, x, y + 7.4, z, L + 2.4, 0.7, W + 2.4, rot, [0.95, 0.95, 0.93], [0.78, 0.78, 0.76]);
        for (const [a, b] of [[0.38, 0.38], [-0.38, 0.38], [0.38, -0.38]]) { const px = x + a * L * F.c - b * W * F.s, pz = z + a * L * F.s + b * W * F.c;   // the flags of Kuwait on the roof
          cyl(g, px, y + 8.1, pz, 0.05, 5, 5, [0.9, 0.9, 0.92]); API.flags.add(px, y + 13, pz, -0.75, KW, 1.8, 0.9); st.flags++; }
        exclPush(x, z, Math.hypot(L, W) / 2 + 3); CR.avoid(x, z, Math.hypot(L, W) / 2 + 2); st.buildings++; }
    }
    if (sk.gs && sk.gs.length === 5) {   // the grandstand building: a concourse block, its tiers rising away from the track, a canopy on columns over them
      const [x, z, L, W, deg] = sk.gs, rot = deg * Math.PI / 180, F = ajFoot(x, z, L, W, rot), nx = -F.s, nz = F.c;
      const tw = (sd) => { const nn = nrNear(x + nx * sd * W * 0.6, z + nz * sd * W * 0.6); return nn.dd; }, sd = tw(1) < tw(-1) ? 1 : -1;   // (sd: its face to the track)
      if (F.ok) {
        const y = F.y, N = 12, D = W * 0.72 / N, g0 = scen.get(x, z), at = (o) => [x + nx * sd * o, z + nz * sd * o];
        box(g0, x, y - 0.4, z, L, 4.4, W, rot, [0.9, 0.87, 0.8], [0.8, 0.79, 0.76], true);   // the concourse under the stand
        for (let k = 0; k < N; k++) { const o = W / 2 - 2 - (k + 0.5) * D, [px, pz] = at(o); box(scen.get(px, pz), px, y + 4, pz, L - 4, 0.75 + k * 0.75, D + 0.02, rot, [0.78, 0.78, 0.76], k % 2 ? [0.7, 0.71, 0.72] : [0.8, 0.8, 0.79]); }
        { const [px, pz] = at(W / 2 - 3 - N * D - 2); box(scen.get(px, pz), px, y + 4, pz, L, 10.5, 4, rot, [0.9, 0.87, 0.8], [0.8, 0.79, 0.76], true); }   // its back wall
        const [cx, cz] = at(W / 2 - 2 - N * D * 0.45); box(scen.get(cx, cz), cx, y + 17, cz, L + 2, 0.5, N * D + 6, rot, [0.97, 0.97, 0.96], [0.93, 0.93, 0.92]);   // the canopy
        for (let a = -L / 2 + 6; a <= L / 2 - 6; a += 24) { const [bx, bz] = at(W / 2 - 3 - N * D - 1), px = bx + F.c * a, pz = bz + F.s * a; cyl(scen.get(px, pz), px, y + 4, pz, 0.35, 13, 8, [0.92, 0.92, 0.93]); }
        for (let a = -L / 2 + 20; a < L / 2 - 10; a += 50) { const [bx, bz] = at(W / 2 - 3 - N * D - 1), px = bx + F.c * a, pz = bz + F.s * a;   // flags along its roof
          cyl(scen.get(px, pz), px, y + 17.5, pz, 0.05, 4, 5, [0.9, 0.9, 0.92]); API.flags.add(px, y + 21.5, pz, -0.75, KW, 1.8, 0.9); st.flags++; }
        exclPush(x, z, Math.hypot(L, W) / 2 + 3); for (let a = -L / 2; a <= L / 2; a += 12) CR.avoid(x + F.c * a, z + F.s * a, W / 2 + 2); st.stand = 1; st.buildings++;
      }
    }

    // the complex's fence: steel mesh 2.4 m on posts every 3.5 m, broken where it would run in the circuit's barriers or run-offs
    const fg = new RB(true), keep = (x, z) => { const nn = nrNear(x, z); return !(nn.i >= 0 && nn.dd < 3) && !T.pitAt(nn.i * T.ds); };
    for (const f of sk.fence || []) {
      let prev = -1, acc = 0, lx = null, lz = null;
      for (const [x, z] of ajAlong(f, 3.5)) {
        if (lx != null) acc += Math.hypot(x - lx, z - lz); lx = x; lz = z;
        if (!keep(x, z)) { prev = -1; continue; }
        const y = nrGround(x, z), r = fg.row([[x, y + 0.05, z], [x, y + 2.45, z]], [[1, 1, 1], [1, 1, 1]], [[acc / 2.5, 0], [acc / 2.5, 0.96]]);
        if (prev >= 0) { fg.link(prev, r, 0, 1); st.fence += 3.5; } prev = r;
        box(scen.get(x, z), x, y - 0.2, z, 0.07, 2.7, 0.07, 0, [0.62, 0.63, 0.64]);
      }
    }
    if (!fg.empty) { const m = new THREE.Mesh(fg.geometry(), new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'arifjan fence'; root.add(m); }
    st.fence = Math.round(st.fence);

    if (T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, T.def.far, 'summer', 6, ajFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    arifjan: { ban: AJ_BAN, at: AJ_AT, nums: 0, shirts: AJ_SHIRTS, smoke: false, camps: 0, farms: 0, seC: SILT, gravel: false, noVid: true,
      pitBox: [-5, 255, 1], mow: 0.001, vg: [2.16, 1.42, 2.44], edge: [0.92, 0.94, 0.9],   // (the garages on the right of the pit straight; the verges inside the barriers gravel, no mowing stripes, darker by the asphalt)
      woods: AJ_WOODS, extra: ajExtra, pad: ajPad, ground: ajShader, lane: true, roTaper: [14, 10], roName: true, lotOk: () => false, fl: { kw: KW }, ck: 2,   // (no fans' lots: the land cover's class 3 is the basin here)
      flags: { stand: [{ kw: 0.85, tm: 0.15 }, { kw: 0.8, tm: 0.2 }], ga: { kw: 0.85, tm: 0.15 }, camp: { kw: 0.9, tm: 0.1 }, pole: 'kw', podium: 'kw' },
      vid: [], poles: [-140, 140, -1], runoff: ['ARIFJAN', 'KUWAIT', 'AHMADI'], straight: [-120, 110, -1],
      farm: { wall: [0.88, 0.82, 0.7], roof: [0.74, 0.73, 0.7], end: [0.86, 0.8, 0.68], barn: [0.8, 0.74, 0.62], barnRoof: [0.7, 0.7, 0.68], barnEnd: [0.78, 0.72, 0.6] },
      tvSkip: [2, 3, 6, 8, 10, 12, 14, 16, 17], recov: [0, 1, 4, 9, 13, 18], photo: [0, 1, 4, 9, 13, 19], jets: [[0.97, 0.97, 0.97], [0.97, 0.97, 0.97], [0.97, 0.97, 0.97]],
      colMod: ajColMod },
  });
  World.keep('NR', 'arifjan');   // (its grids kept between its builds; World.build frees the others')
  World.ext.arifjan = (scene, tex, opts) => { GROUND = null; return World.ext.rbring(scene, tex, opts); };   // (the shared builder: js/world-rbring.js)
})();
