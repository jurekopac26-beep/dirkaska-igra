/* =========================================================================
   WORLD — Parand, Iran (theme 'parand'): the circuit on the dry plateau south-west of Tehran, west of the new town of Parand, about
   1,100 m above the sea; its own parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its
   look (RB_LOOK.parand) goes on API.rbLook; World.ext.parand builds it with World.ext.rbring. The track: docs/proge/parand.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.ground, LK.fl, LK.colMod): the bare plateau round the circuit (the ground's
   shader: no grass, pale loess in broad patches with the shallow rills of the winter rains, grey gravel fans, pebbles near the camera;
   paGround), its land cover (def.lc: the loess and gravel, the thin steppe, the fields, the paved and built ground), the steppe's low
   bushes and a few planted pines and tamarisks (paTreeGeo), the row of pines along the field to the north (def.sk.row), the service roads
   and the car parks of the circuit (def.sk.svc, def.sk.park), the main road to the west and the dirt tracks (def.sk.pr, def.sk.con), the
   building east of the start (def.sk.bld), and in the background, as on the ground there, the motorway past the south of the circuit with
   its lorries and cars on both carriageways (def.sk.mw; paTraffic) and the railway to the north with a diesel train now and then
   (def.sk.rail; paTrain), the power lines' pylons (def.sk.pow) where the terrain reaches them, the Alborz on the northern horizon with
   its snow by the season (def.far: Riverside's rsFar). The Iranian tricolour among the fans' flags (horizontal bands, no emblem). Only
   place names on its boards (no names of the circuit, its people, races or sponsors). All of it from OpenStreetMap and the public
   elevation model (tools/parand/).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, IChunks, RB, TAU, box, clamp, crH, cyl, ico, lerp, nrDist, nrGround, nrLCf, nrLump, nrNear, nrShade, rng, sstep, vary } = API;
  let PAS = 'summer';   // the build's season (World.ext.parand, from opts.season): the snow on the Alborz

  // the text boards: place names only (the town, the country, the capital, the county round it, the towns of the plain)
  const PA_BAN = [['PARAND', '#239f40', '#fff', '#fff'], ['IRAN', '#da0000', '#fff', '#fff'], ['START · FINISH', '#16181c', '#fff', '#239f40'], ['TEHRAN', '#2b2d33', '#fff', '#da0000'],
    ['ROBAT KARIM', '#239f40', '#fff', '#f2efe6'], ['SHAHRIAR', '#2b2d33', '#fff', '#fff'], ['ESLAMSHAHR', '#8a6a3e', '#fff', '#fff'], ['DRS', '#101114', '#fff', '#39c84a']];
  const PA_AT = { num: 0, brake: 17, ban: 20, rbr: 20, spielberg: 21 };   // atlas cells: the 17 turn numbers, the braking boards, the banners
  const PA_SHIRTS = [[0.14, 0.62, 0.25], [0.95, 0.95, 0.94], [0.85, 0.08, 0.08], [0.22, 0.24, 0.28], [0.5, 0.52, 0.55], [0.18, 0.32, 0.62], [0.92, 0.9, 0.86],
    [0.62, 0.5, 0.36], [0.3, 0.42, 0.3], [0.96, 0.6, 0.16], [0.4, 0.22, 0.2], [0.82, 0.84, 0.88]];   // the fans' shirts: the flag's green, white and red, plain dark and grey jackets, blue, beige, a few orange
  const IR = [[0.14, 0.62, 0.25], [0.95, 0.95, 0.94], [0.85, 0.0, 0.0]];   // the tricolour's horizontal bands, top to bottom (World.flagMesh's stripes; no emblem)

  // ---- the plants (unit height 1, instanced): 0 an Afghan (Eldar) pine, the tree planted on the plateau (a dense dark cone on a short trunk,
  //      in three tiers), 1 a tamarisk (a few thin stems, a loose grey-green feathery crown), 2 a camelthorn bush (a low spiny dome, olive
  //      grey), 3 a saltbush (a few flat grey lumps on the ground); far from the road (k >= 5) plainer ----
  function paTreeGeo(kind, far) {
    const g = new GB(), R = rng(7411 + kind * 13 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    if (kind === 0) {
      cyl(g, 0, -0.02, 0, 0.035, 0.2, far ? 3 : 5, [0.4, 0.31, 0.23], null, 0.028);
      const tiers = far ? 2 : 3;
      for (let k = 0; k < tiers; k++) {   // (the tiers narrower up the cone, their foot a little out under the one above)
        const y0 = 0.14 + k * 0.82 / tiers, h = 0.95 / tiers + 0.08, r0 = 0.34 * (1 - k / (tiers + 0.6));
        cyl(g, 0, y0, 0, r0, h, far ? 5 : 7, vary([0.2, 0.3, 0.19], R, 0.05), vary([0.25, 0.35, 0.22], R, 0.05), r0 * 0.28);
      }
      if (!far) for (let k = 0; k < 4; k++) { const a = k * 1.57 + R(), y = 0.25 + R() * 0.45, r = 0.22 * (1 - y); nrLump(g, Math.cos(a) * r, y, Math.sin(a) * r, 0.1 + R() * 0.04, 0.8, [0.22, 0.32, 0.2], R, 0.25); }
    } else if (kind === 1) {
      for (let k = 0; k < (far ? 1 : 3); k++) { const a = k * 2.2 + R(), r = k ? 0.08 : 0; cyl(g, Math.cos(a) * r, -0.02, Math.sin(a) * r, 0.022, 0.42, 3, [0.45, 0.36, 0.3], null, 0.016); }
      const C = [[0.5, 0.55, 0.46], [0.56, 0.6, 0.5], [0.46, 0.5, 0.42]];
      for (let k = 0; k < (far ? 2 : 5); k++) { const a = k * 1.3 + R(), r = k ? 0.2 + R() * 0.08 : 0; ico(g, Math.cos(a) * r, 0.6 + R() * 0.12, Math.sin(a) * r, 0.3 - (k ? 0.05 : 0), 0.85, C[k % 3], R, 0.42); }
    } else if (kind === 2) {
      ico(g, 0, 0.36, 0, 0.5, 0.72, [0.46, 0.47, 0.34], R, 0.42);
      if (!far) { nrLump(g, 0.24, 0.42, 0.1, 0.24, 0.7, [0.52, 0.5, 0.36], R, 0.38); nrLump(g, -0.2, 0.34, -0.18, 0.22, 0.7, [0.42, 0.44, 0.32], R, 0.38); }
    } else {
      const C = [[0.6, 0.6, 0.53], [0.54, 0.55, 0.48], [0.64, 0.63, 0.55]];
      for (let k = 0; k < (far ? 1 : 3); k++) { const a = k * 2.4 + R(), r = k ? 0.26 : 0; ico(g, Math.cos(a) * r, 0.24, Math.sin(a) * r, 0.4 - k * 0.06, 0.5, C[k], R, 0.45); }
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // on the land cover (0 the bare loess and gravel, 1 the thin steppe, 2 the fields, 3 the paved and built ground): a bush here and there on
  // the bare ground, more on the steppe, mostly camelthorn and saltbush; a planted pine or tamarisk now and then by the fields and the
  // buildings; the plateau stays open and bare, as it is
  const PA_WOODS = {
    // (species 0 a pine, 1 a tamarisk, 2 a camelthorn, 4 a saltbush; 3 left out: the shared builder keeps it for Rio's trees in bloom, its own
    // chunks; its chunk here stays empty, so it costs no draw)
    n: 5, geo: (k) => paTreeGeo([0, 1, 2, 2, 3][k % 5], k >= 5), cr: [0.34, 0.4, 0.45, 0.45, 0.4], p: [0.012, 0.05, 0.006, 0.01], low: [2, 4],   // (low: the bushes under a metre cast no shadow of their own)
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R(), r3 = R(); let sp;
      if (cl === 2) sp = r < 0.35 ? 0 : r < 0.6 ? 1 : 2;
      else if (cl === 3) sp = r < 0.6 ? 0 : 1;
      else sp = r < 0.55 ? 2 : r < 0.97 ? 4 : 1;
      if (sp === 0) { const h = (6 + r2 * 5) * (far ? 1.05 : 1); return [0, h, h * (0.48 + r3 * 0.1)]; }
      if (sp === 1) { const h = 3 + r2 * 2.5; return [1, h, h * (1.0 + r3 * 0.3)]; }
      if (sp === 2) { const h = 0.4 + r2 * 0.5; return [2, h, h * (1.8 + r3 * 0.6)]; }
      const h = 0.3 + r2 * 0.35; return [4, h, h * (2.0 + r3 * 0.8)];
    },
  };

  // the ground's shader (LK.ground; in place of World's grassLook): no grass anywhere (the plateau is bare most of the year): the grass
  // picture's blades taken out, a little of its light and dark kept as grain; broad patches of paler and darker loess, the shallow rills the
  // winter rains cut in it (ridged noise, stretched down the slope to the south-east), and near the camera grit and pebbles (world-space
  // noise: no texture, no extra draw); the fields' furrows in rows where the land cover says field (the green of the vertex colours, weak)
  const PA_GLSL = [
    'varying vec2 vPaW; varying float vPaD; uniform vec3 uPaAvg;',
    'float paHash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 31.32); return fract((q.x + q.y) * q.z); }',   // (no sine: steady on phones' GPUs)
    'float paNoise(vec2 p) { vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f); return mix(mix(paHash(i), paHash(i + vec2(1.0, 0.0)), u.x), mix(paHash(i + vec2(0.0, 1.0)), paHash(i + vec2(1.0, 1.0)), u.x), u.y); }',
    'float paRidge(vec2 p) { return 1.0 - abs(paNoise(p) * 2.0 - 1.0); }'].join('\n');
  function paGround(m) {
    const avg = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22];
    m.userData.grassLook = true;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uPaAvg = { value: new THREE.Vector3(avg[0], avg[1], avg[2]) };
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPaW; varying float vPaD;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvPaW = (modelMatrix * vec4(transformed, 1.0)).xz; vPaD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + PA_GLSL).replace('#include <color_fragment>', `#include <color_fragment>
        {
          vec3 base = vColor * uPaAvg;   // (the colour the vertex colours mean: over the grass picture's average)
          float near = 1.0 - smoothstep(30.0, 120.0, vPaD), mid = 1.0 - smoothstep(150.0, 420.0, vPaD);
          vec2 w = vPaW, ws = vec2(w.x * 0.7 + w.y * 0.7, -w.x * 0.7 + w.y * 0.7) * vec2(0.45, 1.6);   // (the rills run down to the south-east: stretched across)
          float n1 = paNoise(w * 0.013) * 0.55 + paNoise(w * 0.041 + 3.7) * 0.45;   // broad patches
          float ri = smoothstep(0.86, 0.98, paRidge(ws * 0.09 + n1 * 1.5)) * mid;   // the rills: darker, a little damp-looking
          float n2 = paNoise(w * 0.7 + 2.3) * 0.5 + paNoise(w * 2.3 + 5.9) * 0.5, n3 = paNoise(w * 3.7 + 1.3);
          float peb = smoothstep(0.76, 0.93, n3) * -0.14 + smoothstep(0.24, 0.07, n3) * 0.08;   // (pebbles: darker basalt and chert, paler limestone)
          float fld = clamp((base.g - base.b) * 2.0 - 0.15, 0.0, 1.0) * clamp((base.r - base.g) * 6.0, 0.0, 1.0);   // (the fields: a browner ground)
          float fur = (paNoise(vec2(w.x * 0.9, w.y * 0.02)) - 0.5) * 0.1 * fld * mid;   // (their furrows, east to west)
          float tl = dot(texelColor.rgb, vec3(0.3, 0.59, 0.11)) / dot(uPaAvg, vec3(0.3, 0.59, 0.11));
          diffuseColor.rgb = diffuse * base * (0.9 + 0.2 * n1) * (1.0 - 0.1 * ri) * (1.0 + ((n2 - 0.5) * 0.12 + peb) * near + fur) * mix(1.0, tl, 0.1);
        }`);
    };
    m.customProgramCacheKey = () => 'paGround';
    m.needsUpdate = true;
  }

  // ---- where the terrain is: the builder's ground reaches only some hundreds of metres from the track (its tiles: G.on); what lies farther
  //      (the motorway's far bends, the railway's, the pylons) is not drawn: the haze and the horizon (rsFar) take over ----
  function onG(x, z) {
    const N = API.NR, G = N && N.G; if (!G || x < N.x0 || x > N.x1 || z < N.z0 || z > N.z1) return false;
    const L = API.NRC * API.NRT, ti = Math.floor((x - G.x0) / L), tj = Math.floor((z - G.z0) / L);
    if (ti < 0 || tj < 0 || ti >= G.ntx || tj >= G.ntz) return false;
    return G.on && G.on.some(Boolean) ? G.on[tj * G.ntx + ti] > 0 && nrDist(x, z) < 560 : nrDist(x, z) < 420;
  }
  // a line ([x, z, ...] from index i0) cut into the runs on the terrain, every 8 m, each with its length along: [{ p: [[x, z], ...], s: [...] }]
  function paRuns(a, i0, step) {
    const out = []; let cur = null;
    const push = (x, z) => {
      if (!onG(x, z)) { if (cur && cur.p.length > 1) out.push(cur); cur = null; return; }
      if (!cur) cur = { p: [], s: [] };
      const q = cur.p[cur.p.length - 1]; cur.s.push(q ? cur.s[cur.s.length - 1] + Math.hypot(x - q[0], z - q[1]) : 0); cur.p.push([x, z]);
    };
    for (let k = i0; k + 3 < a.length; k += 2) {
      const ax = a[k], az = a[k + 1], bx = a[k + 2], bz = a[k + 3], m = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / (step || 8)));
      for (let t = 0; t < m; t++) push(lerp(ax, bx, t / m), lerp(az, bz, t / m));
    }
    if (a.length >= i0 + 2) push(a[a.length - 2], a[a.length - 1]);
    if (cur && cur.p.length > 1) out.push(cur);
    return out;
  }
  const svcLines = (S) => { const o = []; for (let k = 0; k < S.length;) { const n = S[k]; o.push(S.slice(k + 1, k + 1 + n * 2)); k += 1 + n * 2; } return o; };
  // a pose along a run at s: [x, z, yaw, the run's unit right (nx, nz)]
  function atRun(r, s) {
    const S = r.s, P = r.p; let lo = 0, hi = S.length - 1;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
    const a = P[lo], b = P[hi], f = clamp((s - S[lo]) / ((S[hi] - S[lo]) || 1), 0, 1), dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), Math.atan2(-dz, dx), -dz / dl, dx / dl];
  }

  // a ribbon along a run: its profile [[offset right, height over the ground], ...] left to right, one colour a column; rows every point of
  // the run (8 m); not where the track's barriers are (dd under keep); the trees and the people off it (excl: its half-width)
  function paRibbon(rb, r, prof, cols, keep, o, excl, uvW) {
    let prev = -1;
    for (let q = 0; q < r.p.length; q++) {
      const [x, z] = r.p[q], a = r.p[Math.max(0, q - 1)], b = r.p[Math.min(r.p.length - 1, q + 1)], dx = b[0] - a[0], dz = b[1] - a[1], dl = Math.hypot(dx, dz) || 1;
      const nn = nrNear(x, z); if (keep && nn.i >= 0 && nn.dd < keep) { prev = -1; continue; }
      const nx = -dz / dl, nz = dx / dl, row = prof.map(([off, y]) => { const px = x + nx * off, pz = z + nz * off; return [px, nrGround(px, pz) + y, pz]; });
      const ri = rb.row(row, cols, prof.map(([off]) => [(off - prof[0][0]) / (uvW || 4), r.s[q] / 4]));
      if (prev >= 0) rb.link(prev, ri, 0, prof.length - 1); prev = ri;
      if (excl && o) { o.exclPush(x, z, excl); if (nn.i >= 0 && nn.dd < 70) o.CR.avoid(x, z, excl - 1); }
    }
  }
  function paMesh(root, geo, mat, name, rcv) { const m = new THREE.Mesh(geo, mat); m.receiveShadow = !!rcv; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = name; root.add(m); return m; }
  const asphaltMat = (tex) => new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });

  // the circuit's service roads (def.sk.svc) 5 m wide, the main road to the west (def.sk.pr) 8 m with its white edge lines, on the asphalt
  // picture; the dirt tracks (def.sk.con) 4 m, the loess pressed paler and greyer, no picture: the roads go into the motorway's draw (ra), the tracks are one of their own
  function paRoads(o, st, ra) {
    const { root, tex } = o, sk = API.T.def.sk || {}, rd = new RB(true);
    const A = [0.86, 0.85, 0.84], LN = [1.9, 1.9, 1.85];
    for (const l of svcLines(sk.svc || [])) for (const r of paRuns(l, 0)) { paRibbon(ra, r, [[-2.5, 0.08], [2.5, 0.08]], [A, A], 6.5, o, 4); st.road += r.s[r.s.length - 1]; }
    for (const l of sk.pr || []) for (const r of paRuns(l, 1)) {
      paRibbon(ra, r, [[-4, 0.08], [-3.75, 0.08], [-3.6, 0.08], [3.6, 0.08], [3.75, 0.08], [4, 0.08]], [A, LN, LN, A, LN, A].map((c, k) => k === 1 || k === 2 ? LN : k === 4 ? LN : A), 8, o, 5.5);
      st.road += r.s[r.s.length - 1];
    }
    const D = [0.94, 0.9, 0.84], DE = [0.9, 0.86, 0.8];
    for (const l of sk.con || []) for (const r of paRuns(l, 0)) { paRibbon(rd, r, [[-2.2, 0.04], [-1.2, 0.06], [1.2, 0.06], [2.2, 0.04]], [DE, D, D, DE], 5, o, 3); st.road += r.s[r.s.length - 1]; }
    if (!rd.empty) {
      const avg = (tex.grass && tex.grass.avgCol) || [0.35, 0.49, 0.22], m = new THREE.MeshLambertMaterial({ vertexColors: true, color: new THREE.Color(0.74, 0.68, 0.57), polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      paMesh(root, rd.geometry(), m, 'parand dirt tracks', true); void avg;
    }
  }

  // the car parks (def.sk.park: OSM outlines): asphalt in 8 m cells over the ground inside the outline (each corner on the terrain: no
  // floating slab), the rows of bays marked in white every 2.5 m across them
  function paParks(o, st) {
    const { root, tex, exclPush, CR } = o, P = (API.T.def.sk || {}).park || [], C = 8, g = new GB(true), A = [0.8, 0.8, 0.79], LN = [1.7, 1.7, 1.66];
    const inside = (poly, x, z) => { let c = false; for (let i = 0, j = poly.length - 2; i < poly.length; j = i, i += 2) { const xi = poly[i], zi = poly[i + 1], xj = poly[j], zj = poly[j + 1]; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c; } return c; };
    for (const poly of P) {
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < poly.length; k += 2) { x0 = Math.min(x0, poly[k]); x1 = Math.max(x1, poly[k]); z0 = Math.min(z0, poly[k + 1]); z1 = Math.max(z1, poly[k + 1]); }
      for (let z = Math.floor(z0 / C) * C; z < z1; z += C) for (let x = Math.floor(x0 / C) * C; x < x1; x += C) {
        const cx = x + C / 2, cz = z + C / 2; if (!inside(poly, cx, cz)) continue;
        const nn = nrNear(cx, cz); if (nn.i >= 0 && nn.dd < 9) continue;
        const v = (a, b) => [a, nrGround(a, b) + 0.06, b], up = [cx, 1e4, cz];
        g.quadO(v(x, z), v(x + C, z), v(x + C, z + C), v(x, z + C), A, [cx, -1e4, cz], [[x / 4, z / 4], [(x + C) / 4, z / 4], [(x + C) / 4, (z + C) / 4], [x / 4, (z + C) / 4]]);
        if (((z / C) & 1) === 0) for (let b = 0; b < C; b += 2.5) { const bx = x + b; g.quadO(v(bx, z + 0.6), v(bx + 0.12, z + 0.6), v(bx + 0.12, z + 5.4), v(bx, z + 5.4), LN, [cx, -1e4, cz], [[0, 0], [0, 0], [0, 0], [0, 0]]); }
        exclPush(cx, cz, 6); if (nn.i >= 0 && nn.dd < 70) CR.avoid(cx, cz, 5); void up;
        st.park++;
      }
    }
    if (!g.empty) paMesh(root, g.geometry(), asphaltMat(tex), 'parand car parks', true);
  }

  // ---- the motorway past the south of the circuit (def.sk.mw: each carriageway its own one-way line, drawn the way it is driven; Iran drives
  //      on the right, so the median on the left of each): the carriageway of concrete-grey asphalt, a 1 m shoulder on the left, the lanes of
  //      3.65 m, 2.5 m on the right, white edge lines and dashed lane lines; the concrete barrier along the median; the ramps (one lane) as
  //      plain asphalt. Its traffic: light-coloured cars in all the lanes, lorries in the right one, moving (paTraffic) ----
  const MW_L = 3.65, MW_SL = 1.0, MW_SR = 2.5;
  function paMotorway(o, st, rb, rj) {   // (rb: the asphalt, with the roads; rj: the barrier, with the railway)
    const { root, tex } = o, sk = API.T.def.sk || {}, runs = [];
    const A = [0.94, 0.93, 0.9], SH = [0.84, 0.83, 0.81], LN = [1.9, 1.9, 1.85], BC = [0.8, 0.79, 0.76], BT = [0.88, 0.87, 0.84];
    for (const l of sk.mw || []) {
      const lanes = l[0];
      for (const r of paRuns(l, 1)) {
        if (lanes < 2) { paRibbon(rb, r, [[-3, 0.1], [3, 0.1]], [A, A], 6, o, 4.5); st.road += r.s[r.s.length - 1]; continue; }
        const W = MW_SL + lanes * MW_L + MW_SR, L0 = -W / 2, prof = [[L0, 0.1], [L0 + MW_SL - 0.15, 0.1], [L0 + MW_SL, 0.1]], cols = [SH, LN, A];
        prof.push([L0 + MW_SL + lanes * MW_L, 0.1], [L0 + MW_SL + lanes * MW_L + 0.15, 0.1], [W / 2, 0.1]); cols.push(LN, SH, SH);
        paRibbon(rb, r, prof, cols, 6, o, W / 2 + 1, 4);
        // the dashed lane lines: 6 m painted, 12 m not (quads over the ribbon, on the same rows' heights)
        for (let k = 1; k < lanes; k++) {
          const off = L0 + MW_SL + k * MW_L, gx = [];
          for (let s = 0; s + 6 < r.s[r.s.length - 1]; s += 18) {
            const [ax, az, , anx, anz] = atRun(r, s), [bx, bz, , bnx, bnz] = atRun(r, s + 6), ya = nrGround(ax + anx * off, az + anz * off) + 0.13, yb = nrGround(bx + bnx * off, bz + bnz * off) + 0.13;
            gx.push([[ax + anx * (off - 0.07), ya, az + anz * (off - 0.07)], [ax + anx * (off + 0.07), ya, az + anz * (off + 0.07)], [bx + bnx * (off + 0.07), yb, bz + bnz * (off + 0.07)], [bx + bnx * (off - 0.07), yb, bz + bnz * (off - 0.07)]]);
          }
          for (const q of gx) { const i = rb.row([q[0], q[1]], [LN, LN], [[0, 0], [0, 0]]), j = rb.row([q[3], q[2]], [LN, LN], [[0, 0], [0, 0]]); rb.link(i, j, 0, 1); }
        }
        // the median barrier: a concrete safety-shape wall 0.85 m high just left of the carriageway (left to right: its face to the road last)
        paRibbon(rj, r, [[L0 - 0.55, 0.02], [L0 - 0.28, 0.86], [L0 - 0.12, 0.86], [L0 + 0.15, 0.02]], [BC, BT, BT, BC], 6, null, 0, 1);   // (four columns: seen from the circuit, 130 m off)
        runs.push({ r, lanes, L0, len: r.s[r.s.length - 1] });
        st.road += r.s[r.s.length - 1];
      }
    }
    if (!rb.empty) paMesh(root, rb.geometry(), asphaltMat(tex), 'parand roads and motorway', true);
    return runs;
  }

  // the cars and the lorries (unit-free shapes, their length along x, on the ground at y 0): one instanced draw for the cars, one for the
  // lorries; the instance colours light (white, silver, pale grey, beige, pale blue; the lorries' cabs white, pale blue, cream; no black)
  function paCarGeo() {
    const g = new GB(); const W = [1, 1, 1], GL = [0.3, 0.34, 0.38], TY = [0.12, 0.12, 0.13];
    box(g, 0, 0.32, 0, 4.4, 0.62, 1.78, 0, W, W, true);
    box(g, -0.25, 0.94, 0, 2.3, 0.58, 1.6, 0, GL, W, true);
    for (const a of [1.35, -1.35]) box(g, a, 0, 0, 0.62, 0.34, 1.7, 0, TY, TY, false);   // (an axle's wheels as one dark block: never nearer than 126 m)
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function paTruckGeo() {
    const g = new GB(); const W = [1, 1, 1], GL = [0.3, 0.34, 0.38], TY = [0.12, 0.12, 0.13], CH = [0.42, 0.42, 0.44], BX = [0.9, 0.9, 0.88];
    box(g, 5.9, 0.6, 0, 2.3, 2.6, 2.45, 0, W, W, true);   // the cab at the front
    box(g, 6.95, 2.2, 0, 0.12, 0.8, 2.1, 0, GL, GL, true);   // its windscreen
    box(g, 0.4, 0.75, 0, 0.6, 0.3, 1.2, 0, CH, CH, true);   // the coupling
    box(g, -1.6, 1.25, 0, 12.4, 2.9, 2.5, 0, BX, BX, false);   // the box trailer
    for (const a of [5.6, 4.4, -5.0, -6.2, -7.0]) box(g, a, 0, 0, 1.0, 0.62, 2.4, 0, TY, TY, false);
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  const CAR_C = [[0.95, 0.95, 0.94], [0.95, 0.95, 0.94], [0.93, 0.93, 0.92], [0.78, 0.79, 0.8], [0.7, 0.71, 0.73], [0.86, 0.82, 0.72], [0.66, 0.74, 0.84], [0.86, 0.3, 0.26], [0.92, 0.92, 0.9], [0.62, 0.63, 0.66]];
  const TRUCK_C = [[0.95, 0.95, 0.93], [0.68, 0.76, 0.86], [0.92, 0.88, 0.76], [0.9, 0.62, 0.3]];
  function paTraffic(runs, root, st) {
    const cw = runs.filter((q) => q.lanes >= 2 && q.len > 200); if (!cw.length) return null;
    const R = rng(7433), cars = [], trucks = [];
    for (const q of cw) {   // per carriageway: a car every 60 m and a lorry every 180 m over its length on the terrain, evenly spread with a jitter
      const nC = Math.max(4, Math.round(q.len / 60)), nT = Math.max(1, Math.round(q.len / 180));
      for (let k = 0; k < nC; k++) cars.push({ q, s0: (k + R() * 0.6) / nC * q.len, v: 27 + R() * 7, lane: Math.floor(R() * q.lanes), c: CAR_C[Math.floor(R() * CAR_C.length)] });
      for (let k = 0; k < nT; k++) trucks.push({ q, s0: (k + R() * 0.5) / nT * q.len, v: 21 + R() * 3, lane: q.lanes - 1, c: TRUCK_C[Math.floor(R() * TRUCK_C.length)] });
    }
    const mk = (geo, list, name) => {
      const m = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true }), list.length), c = new THREE.Color();
      list.forEach((e, k) => { c.setRGB(e.c[0], e.c[1], e.c[2]); m.setColorAt(k, c); });
      m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.name = name; root.add(m); return m;
    };
    const mc = mk(paCarGeo(), cars, 'parand motorway cars'), mt = mk(paTruckGeo(), trucks, 'parand motorway lorries');
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), V = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), S0 = new THREE.Vector3(0, 0, 0);
    const place = (m, list, t) => {
      list.forEach((e, k) => {
        const q = e.q, s = ((e.s0 + e.v * t) % q.len + q.len) % q.len, off = q.L0 + MW_SL + (e.lane + 0.5) * MW_L, [x, z, yaw, nx, nz] = atRun(q.r, s);
        const px = x + nx * off, pz = z + nz * off, edge = s < 12 || s > q.len - 12;   // (at the ends of the run, where the terrain ends: gone)
        V.set(px, nrGround(px, pz) + 0.1, pz); E.set(0, yaw, 0); Q.setFromEuler(E); M.compose(V, Q, edge ? S0 : S1); m.setMatrixAt(k, M);
      });
      m.instanceMatrix.needsUpdate = true;
    };
    st.cars = cars.length; st.lorries = trucks.length;
    const upd = (t) => { place(mc, cars, t); place(mt, trucks, t); };
    upd(0); return upd;
  }

  // ---- the railway to the north (def.sk.rail): a ballast bank 4.4 m wide at its foot, two rails on it; on the longest run on the terrain a
  //      diesel train (a pale locomotive, a string of grey tank and hopper wagons) crosses now and then, at 22 m/s, one way, then the
  //      line is empty for a while ----
  function paRail(o, st, rb) {
    const { root } = o, sk = API.T.def.sk || {}, runs = [];
    const B = [0.56, 0.53, 0.5], BT = [0.5, 0.48, 0.46], RL = [0.62, 0.6, 0.58];
    for (const l of sk.rail || []) for (const r of paRuns(l, 0)) {
      paRibbon(rb, r, [[-2.2, 0.0], [-1.5, 0.42], [-0.8, 0.45], [-0.8, 0.6], [-0.7, 0.6], [-0.7, 0.45], [0.7, 0.45], [0.7, 0.6], [0.8, 0.6], [0.8, 0.45], [1.5, 0.42], [2.2, 0.0]],
        [B, BT, BT, RL, RL, BT, BT, RL, RL, BT, BT, B], 4, o, 3.5);
      runs.push({ r, len: r.s[r.s.length - 1] }); st.rail += r.s[r.s.length - 1];
    }
    if (!rb.empty) paMesh(root, rb.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), 'parand railway and median barrier', true);   // (one draw, no shadow: both are past the shadow map's reach from the circuit)
    const run = runs.sort((a, b) => b.len - a.len)[0]; if (!run || run.len < 200) return null;
    // the locomotive (20 m) and the wagons (14 m), their length along x, their middle at x 0
    const gl = new GB(), gw = new GB(), PL = [0.9, 0.9, 0.86], BL = [0.36, 0.5, 0.66], GLs = [0.3, 0.34, 0.38], TY = [0.2, 0.2, 0.21];
    box(gl, 0, 1.15, 0, 19.6, 3.0, 3.0, 0, PL, [0.7, 0.71, 0.72], true);
    box(gl, 0, 1.15, 0, 19.7, 0.5, 3.05, 0, BL, BL, true);
    box(gl, 9.0, 3.0, 0, 1.0, 0.9, 2.6, 0, GLs, GLs, true);
    for (const a of [-7, -5.5, 5.5, 7]) for (const b of [1, -1]) cyl(gl, a, 0.5, b * 0.75, 0.5, 0.1, 6, TY, TY);
    box(gw, 0, 1.05, 0, 13.4, 0.35, 2.9, 0, [0.42, 0.42, 0.43], null, true);
    cyl(gw, 0, 1.4, 0, 1.4, 2.6, 8, [0.78, 0.78, 0.76], [0.84, 0.84, 0.82]);   // (a tank lying along: turned below)
    for (const a of [-5, -4, 4, 5]) for (const b of [1, -1]) cyl(gw, a, 0.5, b * 0.75, 0.45, 0.1, 6, TY, TY);
    const geoL = gl.geometry(), geoW = gw.geometry(); geoL.computeBoundingSphere(); geoW.computeBoundingSphere();
    const NW = 14, ml = new THREE.InstancedMesh(geoL, new THREE.MeshLambertMaterial({ vertexColors: true }), 1), mw = new THREE.InstancedMesh(geoW, new THREE.MeshLambertMaterial({ vertexColors: true }), NW);
    for (const m of [ml, mw]) { m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.name = m === ml ? 'parand locomotive' : 'parand wagons'; root.add(m); }   // (no shadow: the line is 174 m off, past the shadow map's reach)
    const LEN = 20 + NW * 14.4, V0 = 22, PER = 150, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1), S0 = new THREE.Vector3(0, 0, 0);
    const put = (m, k, s, half) => {
      const on = s - half > 4 && s + half < run.len - 4, [x, z, yaw] = atRun(run.r, clamp(s, 0, run.len));
      P.set(x, nrGround(x, z) + 0.45, z); E.set(0, yaw, 0); Q.setFromEuler(E); M.compose(P, Q, on ? S1 : S0); m.setMatrixAt(k, M);
    };
    st.train = 1;
    const span = run.len + LEN;   // (the head from the run's start to its end, plus the train's length)
    const upd = (t) => {
      const u = ((t + PER * 0.35) % PER + PER) % PER, head = u * V0;   // (t 0, the world test's pose: the train in the middle of its run)
      const vis = head < span + 10; ml.visible = mw.visible = vis; if (!vis) return;
      put(ml, 0, head - 10, 10);
      for (let k = 0; k < NW; k++) put(mw, k, head - 20 - 0.2 - k * 14.4 - 7.2, 7);
      ml.instanceMatrix.needsUpdate = true; mw.instanceMatrix.needsUpdate = true;
    };
    upd(0); return upd;
  }

  // the power lines' pylons (def.sk.pow: OSM's power=line, a pylon at each node) where the terrain reaches: lattice towers of 30 m with
  // two cross-arms, the wires sagging between them (one draw for the towers, one for the wires)
  function paPower(o, st) {
    const { root } = o, sk = API.T.def.sk || {}, g = new GB(), W = [], ST = [0.66, 0.67, 0.68];
    for (const l of sk.pow || []) {
      let prev = null;
      for (let k = 0; k + 1 < l.length; k += 2) {
        const x = l[k], z = l[k + 1];
        if (!onG(x, z)) { prev = null; continue; }
        const nx = k + 3 < l.length ? l[k + 2] - x : x - l[k - 2], nz = k + 3 < l.length ? l[k + 3] - z : z - l[k - 1], rot = Math.atan2(nz, nx) + Math.PI / 2, y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot);
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {   // the four legs leaning in, in steps
          for (let q = 0; q < 4; q++) { const f0 = q / 4, f1 = (q + 1) / 4, w0 = lerp(3.2, 0.7, f0), w1 = lerp(3.2, 0.7, f1); box(g, x + (a * c - b * s) * (w0 + w1) / 4, y + 26 * f0, z + (a * s + b * c) * (w0 + w1) / 4, 0.22, 26 / 4 + 0.05, 0.22, -rot, ST, ST, true); }
        }
        for (const [hy, hw] of [[19, 7], [25, 5]]) box(g, x, y + hy, z, 0.4, 0.5, hw * 2, -rot, ST, ST, false);   // the cross-arms
        box(g, x, y + 26, z, 0.3, 4, 0.3, 0, ST, ST, false);   // the peak, for the earth wire
        const tips = [[-7, 18.2], [7, 18.2], [-5, 24.2], [5, 24.2], [0, 29.8]].map(([u, hy]) => [x - s * u, y + hy, z + c * u]);
        if (prev) for (let w = 0; w < tips.length; w++) {   // (sagging: 10 pieces along a parabola)
          const A = prev[w], Bp = tips[w], d = Math.hypot(Bp[0] - A[0], Bp[2] - A[2]), sag = d * d / 8 / 1200;
          for (let q = 0; q < 10; q++) { const f0 = q / 10, f1 = (q + 1) / 10, yy = (f) => lerp(A[1], Bp[1], f) - sag * 4 * f * (1 - f); W.push(lerp(A[0], Bp[0], f0), yy(f0), lerp(A[2], Bp[2], f0), lerp(A[0], Bp[0], f1), yy(f1), lerp(A[2], Bp[2], f1)); }
        }
        prev = tips; st.pylons++;
        o.exclPush(x, z, 4);
      }
    }
    if (g.empty) return;
    const m = paMesh(root, g.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), 'parand pylons', false); m.castShadow = true;
    if (W.length) { const gw = new THREE.BufferGeometry(); gw.setAttribute('position', new THREE.Float32BufferAttribute(W, 3)); const lw = new THREE.LineSegments(gw, new THREE.LineBasicMaterial({ color: 0x5a5c60 })); lw.matrixAutoUpdate = false; lw.name = 'parand wires'; root.add(lw); }
  }

  // the row of pines along the field to the north (def.sk.row: OSM natural=tree_row): a pine every 7 m, the near ones casting shadows
  function paRow(o, st) {
    const { root, exclPush, excluded } = o, rows = (API.T.def.sk || {}).row || [], R = rng(7451), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const ch = [new IChunks(paTreeGeo(0, false), mat, 384), new IChunks(paTreeGeo(0, true), mat, 512)];
    for (const l of rows) for (const r of paRuns(l, 0, 7)) for (const [x, z] of r.p) {
      const nn = nrNear(x, z); if ((nn.i >= 0 && nn.dd < 4) || excluded(x, z)) continue;
      if (R() < 0.12) continue;   // (gaps where a tree has died)
      const far = nn.i < 0 || nn.dd > 70, h = 7 + R() * 4, w = h * (0.46 + R() * 0.1), cv = 0.9 + R() * 0.18;
      ch[far ? 1 : 0].add(x, nrGround(x, z) - 0.1, z, R() * TAU, w, h, [cv, cv, cv]); nrShade(x, z, w * 0.34, 1); exclPush(x, z, w * 0.4); st.trees++;
    }
    ch.forEach((c, j) => c.addTo(root, j === 0));
  }

  // the building east of the start (def.sk.bld: [x, z, length, width, angle (deg), height]): a low block in pale render with a flat grey roof
  function paBuildings({ scen, exclPush, CR }, st) {
    const b6 = (API.T.def.sk || {}).bld || [];
    for (let k = 0; k + 5 < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      box(scen.get(x, z), x, y - 0.4, z, L, h + 0.4, W, rot, [0.9, 0.87, 0.8], [0.66, 0.66, 0.65], true);
      box(scen.get(x, z), x, y + h, z, L + 0.3, 0.4, W + 0.3, rot, [0.8, 0.78, 0.74], [0.7, 0.7, 0.69], true);   // (the parapet's cap)
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
  }

  // the horizon (def.far, Riverside's rsFar): the plateau's pale brown plain, the bare grey-brown foothills, the Alborz to the north high
  // over them, its snow line by the season (def.far.snow), all in the plateau's warm dust haze
  const paFarCol = (h, d, a) => {
    const F = API.T.def.far || {}, snowH = (F.snow || {})[PAS] || 1e9;
    let c = h < 1300 ? [0.7, 0.62, 0.5] : h < 2000 ? [0.58, 0.52, 0.45] : h < 3000 ? [0.5, 0.46, 0.42] : [0.55, 0.52, 0.5];
    if (h >= 1200 && h < 1400) { const t = (h - 1200) / 200; c = c.map((v, k) => lerp([0.7, 0.62, 0.5][k], v, t)); }
    const sn = sstep(snowH - 200, snowH + 300, h + (crH(a, h | 0, 7) - 0.5) * 320);   // (a ragged snow line: the gullies hold it lower)
    c = c.map((v, k) => lerp(v, [0.95, 0.95, 0.97][k], sn));
    const f = (1 - Math.exp(-d / 38000)) * 0.88;
    return c.map((v, k) => lerp(v, [0.84, 0.81, 0.76][k], f * (1 - 0.35 * sn)));
  };

  // LK.extra: the roads, the car parks, the building, the motorway and its traffic, the railway and its train, the pylons, the row of
  // pines, the horizon; before the crowds and the builder's plants, which keep clear of them. The moving things on out.dyn.ext
  function paExtra(o) {
    const { root, out } = o, st = { road: 0, park: 0, buildings: 0, trees: 0, rail: 0, pylons: 0, cars: 0, lorries: 0, train: 0, far: 0 };
    const ra = new RB(true), rj = new RB(false);
    paRoads(o, st, ra);
    paParks(o, st);
    paBuildings(o, st);
    const runs = paMotorway(o, st, ra, rj), traffic = paTraffic(runs, root, st), train = paRail(o, st, rj);
    paPower(o, st);
    paRow(o, st);
    if (traffic || train) {
      const prev = out.dyn.ext;
      out.dyn.ext = (t, car, cam, race) => { if (prev) prev(t, car, cam, race); const tt = car ? t : 0; if (traffic) traffic(tt); if (train) train(tt); };   // (no car: the world test's pose, as built)
    }
    if (API.T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, API.T.def.far, PAS, 6, paFarCol); st.far = 1; }   // (World.update: no car, back where it was built)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    parand: { ban: PA_BAN, at: PA_AT, nums: 17, numC: ['#239f40', '#fff', '#fff'], shirts: PA_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.5, 1.25, 2.0], gravel: false, noVid: true,
      pitBox: [0, 250, -1], mow: 0.001, vg: [1.95, 1.28, 2.1], edge: [0.94, 0.95, 0.97],   // (the pit building on the left of the main straight; no lawns to mow on the bare plateau (mow: not 0, which reads as the default): the verge bare loess, packed darker by the asphalt; no farms by it)
      woods: PA_WOODS, extra: paExtra, ground: paGround, lane: true, roTaper: [14, 10], roName: true, fl: { ir: IR }, ck: 1.5, postSh: false, lineCh: 2,   // (ck: chunks half as big again: fewer draws where much of the circuit is in view, still within the vertex budget; the rail's posts cast no shadow of their own, the edge lines of two chunks in one draw)
      flags: { stand: [{ ir: 0.85, tm: 0.15 }, { ir: 0.75, tm: 0.25 }], ga: { ir: 0.8, tm: 0.2 }, camp: { ir: 0.9, tm: 0.1 }, pole: 'ir', podium: 'ir' },
      vid: [], poles: [20, 240, -1], runoff: ['PARAND', 'IRAN', 'TEHRAN'], straight: [60, 200, -1],
      farm: { wall: [0.88, 0.84, 0.76], roof: [0.66, 0.66, 0.65], end: [0.84, 0.8, 0.72], barn: [0.7, 0.64, 0.54], barnRoof: [0.6, 0.6, 0.6], barnEnd: [0.66, 0.6, 0.5] },
      tvSkip: [2, 8, 15], recov: [0, 7, 13], photo: [0, 7, 13], jets: [[0.14, 0.62, 0.25], [0.95, 0.95, 0.94], [0.85, 0.0, 0.0]],   // (TV towers at the big corners, not at the hairpins' second parts nor the last kinks)
      colMod: (P) => (x, z, c, dd) => {   // the plateau: pale loess in broad patches, grey-brown gravel where the fans come down, the thin steppe a little greyer and greener, the fields a ploughed brown, the paved ground grey
        const n = P.n5(x * 0.4 + 120, z * 0.4), m = P.n3(x * 1.2 + 40, z * 1.2), gr = P.n6(x * 0.7 - 60, z * 0.7), v = 0.93 + 0.1 * m, k = 0.96 + (n - 0.5) * 0.12;
        const stp = nrLCf(x, z, 1), fld = nrLCf(x, z, 2), pv = nrLCf(x, z, 3), gv = sstep(0.55, 0.75, gr) * (1 - fld) * (1 - pv);
        let r = 2.13, g = 1.35, b = 2.32;   // (the loess, over the grass picture's average: World.nrCol's colours multiply it)
        r = lerp(r, 1.8, gv); g = lerp(g, 1.2, gv); b = lerp(b, 2.3, gv);   // the gravel
        r = lerp(r, 1.92, stp); g = lerp(g, 1.3, stp); b = lerp(b, 2.12, stp);   // the steppe
        r = lerp(r, 1.68, fld); g = lerp(g, 1.0, fld); b = lerp(b, 1.62, fld);   // the fields
        r = lerp(r, 1.6, pv); g = lerp(g, 1.13, pv); b = lerp(b, 2.45, pv);   // the paved ground
        c[0] = r * k * v; c[1] = g * k * v; c[2] = b * k * v; void dd;
      } },
  });
  World.keep('NR', 'parand');   // (its grids kept between its builds; World.build frees the others')
  World.ext.parand = (scene, tex, opts) => { PAS = opts && (opts.season === 'autumn' || opts.season === 'winter') ? opts.season : 'summer'; return World.ext.rbring(scene, tex, opts); };   // (the shared builder: js/world-rbring.js)
})();
