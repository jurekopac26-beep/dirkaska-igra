/* =========================================================================
   WORLD — Sosnová, Češka (theme 'sosnova'): the circuit on the meadows by the village of Sosnová south of Česká Lípa (Liberec region), its
   own parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.sosnova) goes
   on API.rbLook; World.ext.sosnova builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A3), the track: docs/proge/sosnova.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.pad, LK.fl): the pine woods of the sandy country round Česká Lípa (Scots pine,
   birch at their edges: js/world-harju.js's hjTreeGeo), the meadows in late summer; the two streams (def.sk.brooks:
   OpenStreetMap) in their beds, the one across the infield under the circuit in a culvert, piped under the meadows elsewhere (concrete
   headwalls at the pipes' mouths); the power lines over and round the circuit (def.sk.power: OpenStreetMap; steel lattice towers, the
   400 kV ones with a wide head, the 220 and 110 kV ones with two crossarms, the 35 kV ones small, the conductors sagging between them); the
   paddock's garages, office and hall by the finish straight (def.sk.bld: OpenStreetMap); the Czech flag among the fans' flags; no air show
   (LK.air false: a club circuit). Only place names on its boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { Chunks, IChunks, RB, TAU, box, brookMat, clamp, lerp, nrDist, nrGround, nrLC, nrLCf, nrNear, ownRnd, rng, sstep } = API;
  // the text boards: place names (the village, the town, its river, its part by the circuit, the region, the country), the grandstand's
  // name (def.stands) and the start line's
  const SO_BAN = [['SOSNOVÁ', '#11457e', '#fff', '#d7141a'], ['ČESKÁ LÍPA', '#d7141a', '#fff', '#fff'], ['START · CÍL', '#16181c', '#fff', '#d7141a'], ['ČESKO', '#11457e', '#fff', '#d7141a'],
    ['PLOUČNICE', '#245a3a', '#fff', '#fff'], ['DUBICE', '#1d3f6e', '#fff', '#d7141a'], ['SEVERNÍ ČECHY', '#1d3f6e', '#fff', '#fecb00'], ['LIBERECKÝ KRAJ', '#245a3a', '#fff', '#fecb00']];
  const SO_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const SO_SHIRTS = [[0.84, 0.1, 0.12], [0.95, 0.95, 0.93], [0.08, 0.27, 0.5], [0.12, 0.14, 0.2], [0.4, 0.42, 0.46], [0.14, 0.14, 0.16], [0.86, 0.14, 0.14], [0.22, 0.42, 0.24],
    [0.3, 0.52, 0.82], [0.9, 0.9, 0.88], [0.52, 0.42, 0.3], [0.96, 0.62, 0.12]];   // the fans' shirts: the national red, white and blue, navy, grey and black, a few green and bright ones
  const CZ = { wedge: [[0.95, 0.95, 0.94], [0.84, 0.08, 0.1], [0.07, 0.27, 0.49], 0.5] };   // the Czech flag: white over red, the blue wedge at the pole to the middle (World.flagMesh's wedge)

  // the trees (LK.woods, on the builder's land cover: 0 open, 1 the woods, 2 the fields, 3 built-up): 0 Scots pine, 1 silver birch, 2 oak
  // (js/world-harju.js's); 3-5 the plainer ones far from the road. Within 130 m of it they stand where the canopy height model has them, and
  // as high (soTreesAt: none on the infield, tall ones by the stream east of the road); farther off the builder's own, on the woods' cells only
  const SO_WOODS = {
    n: 3, geo: (k) => API.hjTreeGeo([1, 2, 4][k % 3], k >= 3),
    cr: [0.28, 0.3, 0.42], p: [0.012, 0.9, 0.004, 0.02],
    near: 130, skip: (x, z) => (soGozd ? soGozd.take(x, z) : soCanopy(x, z) === 0), at: (R) => soGozdAt(R),   // (at's own trees: soDrevesa's, the builder plants none of them)
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R(); let sp, h;
      if (cl === 1) { sp = r < 0.16 ? 1 : 0; h = sp === 0 ? 17 + r2 * 8 : 12 + r2 * 6; }
      else if (cl === 3) { sp = r < 0.7 ? 1 : 0; h = 8 + r2 * 7; }
      else { sp = r < 0.6 ? 1 : 0; h = 9 + r2 * 8; }
      if (far) h *= 1.08;
      return [sp, h, h * (sp === 0 ? 0.62 + r2 * 0.2 : 0.56 + r2 * 0.2)];
    },
  };

  // the streams' beds (LK.pad: the builder's ground round the circuit, before it is built): the terrain lowered along their open courses
  // (def.sk.brooks: not the piped ones), 0.9 m under it, easing out 4 m from it; not inside the barriers (the run-offs, the culvert under the
  // road), fully only 4 m past them. soRiv: the open courses' segments in a 16 m hash, the distance to the nearest
  let soRiv = null;
  function soRivDist(x, z) {
    const H = soRiv; let best = 1e9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = H.get((Math.floor(x / 16) + a) + ',' + (Math.floor(z / 16) + b)); if (!L) continue;
      for (let q = 0; q < L.length; q += 4) { const ax = L[q], az = L[q + 1], dx = L[q + 2] - ax, dz = L[q + 3] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
        best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); } }
    return best;
  }
  function soPad(pad0) {
    soRiv = new Map();
    for (const [piped, rv] of (API.T.def.sk || {}).brooks || []) if (!piped) for (let k = 0; k + 3 < rv.length; k += 2) {   // (each segment in every 16 m cell its box touches)
      const ax = rv[k], az = rv[k + 1], bx = rv[k + 2], bz = rv[k + 3];
      for (let i = Math.floor(Math.min(ax, bx) / 16); i <= Math.floor(Math.max(ax, bx) / 16); i++) for (let j = Math.floor(Math.min(az, bz) / 16); j <= Math.floor(Math.max(az, bz) / 16); j++) {
        const key = i + ',' + j; let L = soRiv.get(key); if (!L) soRiv.set(key, L = []); L.push(ax, az, bx, bz); } }
    const NRN = API.NRN;   // (the nearest road sample of the point being built, its distance past the barriers: js/world.js nrH)
    return (x, z, h) => {
      h = pad0(x, z, h);
      if (!soRiv.size) return h;
      const d = soRivDist(x, z); if (d >= 4) return h;
      return h - 0.9 * sstep(1, 4, NRN.dd) * sstep(4, 0.8, d);   // (the bed: not inside the barriers)
    };
  }

  // the streams' water: js/world.js's brookMat, but a slow, dark meadow brook seen from above: its own brown-green shows, the sky only in small
  // moving glints (part of what it mirrors is the rank grass's green), hardly any foam (as js/world-kagerod.js's: a flat mirror of the sky read
  // as a grey strip lying on the grass)
  function soWaterMat(U) {   // dark green-brown and slow (the user, 23. 12.: it does not mirror the whole sky). By the edges its bed shows through (mud, pebbles), weed floats beside the banks, the sky is a soft broken sheen
    const m = brookMat(U), ob = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { ob(sh, r);   // (the view's direction from the vertex shader: r128 keeps cameraPosition at 0 in a Lambert material)
      sh.vertexShader = 'varying vec3 vSoV;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vSoV = -mvPosition.xyz;');
      sh.fragmentShader = 'varying vec3 vSoV;\n' + sh.fragmentShader.replace(/\{ float st = floor\(vBr\.x[\s\S]*?rip \* 0\.12; \}/, `{
        float u = fract(vBr.x * 0.5) * 2.0, e = min(u, 1.0 - u) * 2.0, sg = floor(vBr.x * 0.5) / 10.0; vec2 q = vBw.xz; vec3 V = normalize((vec4(vSoV, 0.0) * viewMatrix).xyz);
        float n0 = bn(q * 0.7), n1 = bn(q * 2.1 + 5.0), n2 = bn(q * 5.3 + 11.0), pe = bn(q * 11.0 + 3.0), gl = smoothstep(0.1, 0.8, e + (n0 - 0.5) * 0.6 + (n1 - 0.5) * 0.3);
        vec3 dno = mix(vec3(0.24, 0.19, 0.11), vec3(0.38, 0.32, 0.21), n1) * (0.7 + 0.55 * n2); dno = mix(dno, vec3(0.5, 0.46, 0.37), smoothstep(0.66, 0.8, pe) * 0.75); dno = mix(dno, vec3(0.085, 0.09, 0.045), gl);
        float ze = smoothstep(0.52, 0.6, bn(q * 1.25 + 20.0) * 0.62 + n2 * 0.38 - e * 0.13); dno = mix(dno, vec3(0.19, 0.3, 0.08) * (0.55 + 0.9 * pe), ze * 0.9);
        vec2 p = q * 2.4 + vec2(bn(q * 0.6 + uT * 0.11), bn(q * 0.6 - uT * 0.09 + 9.0)) * 2.2; float h = bn(p + uT * 0.3), hx = bn(p + vec2(0.4, 0.0) + uT * 0.3), hz = bn(p + vec2(0.0, 0.4) + uT * 0.3), k = 0.3 + 0.8 * sg;
        vec3 N = normalize(vec3((h - hx) * k, 1.0, (h - hz) * k)), Rz = reflect(-V, N); float fr = 0.035 + 0.965 * pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 5.0);
        vec3 ne = mix(uWHor, uWTop, clamp(Rz.y * 1.15, 0.0, 1.0)), tb = vec3(0.17, 0.24, 0.09) * dot(uWHor, vec3(0.34)); float od = smoothstep(0.15, 0.7, e + (h - 0.5) * 0.9);
        diffuseColor.rgb = dno * (1.0 - fr); totalEmissiveRadiance += mix(tb, ne, od) * (fr * 1.6 + 0.05 * smoothstep(0.55, 0.8, h)) * (1.0 - 0.8 * ze); }`); };
    m.customProgramCacheKey = () => 'brook3so';
    return m;
  }
  // The banks across (offset past the middle, over the ground, cover, 0 the water .. 1 the meadow): under the water's edge, a low bare slope,
  // a lip, rank grass, out into the meadow. soBreg(e, hw): how high the bank stands over the ground e metres from the middle.
  const SO_BREG = [[0.3, 0.02, 1, 0], [0.84, 0.05, 1, 0.14], [1, 0.2, 1, 0.32], [1.22, 0.29, 1, 0.5], [1.75, 0.22, 1, 0.66], [2.7, 0.11, 0.9, 0.84], [4.3, 0.04, 0, 1]];
  const soBreg = (e, hw) => { const o = e < 1.22 * hw ? e / hw : e - 1.22 * hw + 1.22; for (let k = 1; k < SO_BREG.length; k++) if (o < SO_BREG[k][0]) { const a = SO_BREG[k - 1], b = SO_BREG[k]; return lerp(a[1], b[1], clamp((o - a[0]) / (b[0] - a[0]), 0, 1)); } return 0; };
  function soBregMat() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    const niz = soNiz();
    m.onBeforeCompile = (sh) => soWorld(sh, `{   // (of one noise and one sward)
      if (vColor.a < 0.02) discard; vec4 nC = texture2D(uSoN, vSoW * 0.12), b1 = texture2D(uSoB, vSoW * ${niz ? '0.3' : '0.1925'});
      float e = vColor.r, tr = smoothstep(0.31, 0.43, e + (nC.r - 0.5) * 0.55 + (b1.g - 0.5) * 0.14), mo = smoothstep(0.42, 0.08, e + (nC.g - 0.5) * 0.24);
      vec3 zem = mix(vec3(0.34, 0.29, 0.22), vec3(0.2, 0.175, 0.13), mo) * (0.7 + 0.6 * b1.a);
      vec3 tra = mix(vec3(0.27, 0.36, 0.12), vec3(0.41, 0.4, 0.18), clamp(b1.b * 0.55 + nC.r * 0.5 - 0.1, 0.0, 1.0)) * (0.16 + b1.r * 1.68 - 0.55 * max(b1.r * 1.68 - 1.0, 0.0));
      diffuseColor.rgb = mix(zem, tra, tr) * (1.0 - 0.42 * smoothstep(0.12, 0.27, e) * smoothstep(0.5, 0.33, e)) * vColor.g;
      diffuseColor.a = smoothstep(0.18, 0.62, vColor.a + (b1.g - 0.5) * 0.5 + (nC.b - 0.5) * 0.5); }`);
    m.customProgramCacheKey = () => niz ? 'soBreg0' : 'soBreg1';
    return m;
  }

  // a concrete headwall where a stream goes into a pipe or comes out of one (x, z: the mouth; hd: the stream's way, from the pipe out; y the
  // water's level): the wall across, its wing walls, the pipe's dark round mouth in it
  function soHead(g, x, y, z, hd, conc) {   // its place, for js/world-sosnova-stavbe.js; its foundation, under the bed, stays in the scenery (the same chunks as before: a seeded race runs as before)
    box(g, x, y - 0.6, z, 0.3, 0.4, 3.4, hd, conc, conc); (API.soCela = API.soCela || []).push({ x, y, z, hd });
  }

  // the streams (def.sk.brooks, each piece from upstream to downstream): the open ones in their beds, the water brown-green and clear, level
  // across (a little over the bed's lowest point, eased along the course; the bed's sides cut it into its banks), flowing downstream
  // (js/world.js's brookMat: out.dyn.brook), their banks mud and rank grass in rows of their own, running out into the meadow with an uneven edge; under the circuit in a culvert (where the course is under the
  // road: within 3 m past its barriers) and where a piece meets a piped one, a concrete headwall; within 260 m of the road
  function soBrooks({ root, scen, exclPush, excluded, CR, out }, st) {
    const B = (API.T.def.sk || {}).brooks || []; if (!B.length) return;
    const wg = new Chunks(512, true), HW = 0.95, BW = 2.4, tea = [0.2, 0.2, 0.105], deep = [0.085, 0.115, 0.065], conc = [0.6, 0.6, 0.57];
    const under = (x, z) => { const q = nrNear(x, z); return q.i >= 0 && q.dd < 3; }, far = (x, z) => nrDist(x, z) > 260;
    const pipeEnds = []; for (const [piped, rv] of B) if (piped) pipeEnds.push([rv[0], rv[1]], [rv[rv.length - 2], rv[rv.length - 1]]);
    const atPipe = (x, z) => pipeEnds.some(([px, pz]) => (px - x) ** 2 + (pz - z) ** 2 < 1);
    const tiles = new Map();   // a bank's row across (sd: its side), SO_BREG
    const bank = (rb, pts, nrm, k, sd) => { const P = [], C = [], U = [], hw = pts.hw[k];
      for (const [o, up, al, t] of SO_BREG) { const e = (o < 1.3 ? o * hw : o - 1.22 + 1.22 * hw) + (o > 0.7 ? 0.06 * Math.sin(k * 1.9 + sd * 2) + 0.05 * Math.sin(k * 3.1 + sd) : 0) + (o > 1.5 ? 0.25 * Math.sin(k * 0.47 + sd * 3) : 0), x = pts[k][0] + nrm[k][0] * sd * e, z = pts[k][1] + nrm[k][1] * sd * e;
        P.push([x, nrGround(x, z) + up * (o > 0.9 && o < 2.5 ? 0.72 + 0.56 * soHash(k * 3.7, sd * 5.3, 3) : 1), z]); C.push([t, 0.9 + 0.2 * soHash(k * 1.7, sd * 9.1, 4), 0, al]); U.push([x / 3, z / 3]); }
      return sd > 0 ? rb.row(P, C, U) : rb.row(P.reverse(), C.reverse(), U.reverse()); };
    let any = false;
    for (const [piped, rv] of B) {
      if (piped || rv.length < 4) continue;
      const pts = [];   // the course resampled every 2.5 m
      for (let k = 0; k + 3 < rv.length; k += 2) { const ax = rv[k], az = rv[k + 1], bx = rv[k + 2], bz = rv[k + 3], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 2.5));
        for (let m = 0; m < n; m++) pts.push([ax + (bx - ax) * m / n, az + (bz - az) * m / n]); }
      pts.push([rv[rv.length - 2], rv[rv.length - 1]]);
      const n = pts.length, nrm = pts.map((p, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; });
      // (a brook in a meadow, not a ditch: its width comes and goes, the course wanders by half a metre)
      pts.hw = pts.map((p, k) => 0.9 + 0.22 * Math.sin(k * 0.63 + 1.3) * Math.sin(k * 0.21 + 0.4) + 0.1 * Math.sin(k * 1.9));
      for (let k = 1; k < n - 1; k++) { const o = 0.42 * Math.sin(k * 0.55 + 0.7) * Math.sin(k * 0.17 + 2) + 0.16 * Math.sin(k * 1.35); pts[k][0] += nrm[k][0] * o; pts[k][1] += nrm[k][1] * o; }
      const bed = pts.map(([x, z], k) => { let m = 1e9; for (const o of [-1, -0.5, 0, 0.5, 1]) m = Math.min(m, nrGround(x + nrm[k][0] * o, z + nrm[k][1] * o)); return m; });
      const lvS = bed.map((v, k) => { let s = 0, c = 0; for (let q = Math.max(0, k - 5); q <= Math.min(n - 1, k + 5); q++) { s += bed[q]; c++; } return s / c; });   // (the bed eased along the course)
      const lv = bed.map((v, k) => Math.max(lvS[k], v + 0.06) + 0.14);   // (the water's level: over the bed everywhere)
      API.soTok.push({ pts, nrm, lv, ok: pts.map(([x, z]) => !far(x, z) && !under(x, z)) });   // (its course as drawn: plants, soRob; stones, js/world-sosnova-stavbe.js)
      // its ends at a pipe: the headwall, the stream's way out of it
      for (const [k, k2] of [[0, 1], [n - 1, n - 2]]) { const [x, z] = pts[k]; if (!atPipe(x, z) || far(x, z) || under(x, z)) continue;
        soHead(scen.get(x, z), x, Math.min(nrGround(x, z), lv[k]), z, Math.atan2(pts[k2][1] - z, pts[k2][0] - x), conc); exclPush(x, z, 3.5); CR.avoid(x, z, 3); st.pipes++; }
      let dist = 0;
      for (let k = 0; k < n - 1; k++) {
        const [ax, az] = pts[k], [bx, bz] = pts[k + 1], ua = under(ax, az), ub = under(bx, bz), d0 = dist; dist += Math.hypot(bx - ax, bz - az);
        if (far(ax, az) || far(bx, bz)) continue;
        if (ua !== ub) {   // the culvert's mouth: a headwall across the water where the stream goes under the road
          const [cx, cz] = ua ? [bx, bz] : [ax, az], y = Math.min(nrGround(cx, cz), lv[ua ? k + 1 : k]);
          soHead(scen.get(cx, cz), cx, y, cz, ua ? Math.atan2(bz - az, bx - ax) : Math.atan2(az - bz, ax - bx), conc); exclPush(cx, cz, 3.5); CR.avoid(cx, cz, 3); st.culverts++; }
        if (ua || ub) continue;
        const l = Math.hypot(bx - ax, bz - az) || 1, [nax, naz] = nrm[k], [nbx, nbz] = nrm[k + 1];
        const W = (x, z, nx, nz, o, y) => [x + nx * o, y, z + nz * o];
        const g = wg.get(ax, az), w0 = W(ax, az, nax, naz, -HW * pts.hw[k], lv[k]), m0 = W(ax, az, nax, naz, 0, lv[k]), w1 = W(ax, az, nax, naz, HW * pts.hw[k], lv[k]), w2 = W(bx, bz, nbx, nbz, HW * pts.hw[k + 1], lv[k + 1]), m1 = W(bx, bz, nbx, nbz, 0, lv[k + 1]), w3 = W(bx, bz, nbx, nbz, -HW * pts.hw[k + 1], lv[k + 1]);
        const sp = clamp((lvS[k] - lvS[k + 1]) / l / 0.05, 0, 1) * 0.6, S2 = 2 * Math.round(sp * 10), d1 = d0 + l;   // (steeper: livelier water)
        g.quadUp(w0, m0, m1, w3, [tea, deep, deep, tea], [[S2, d0], [S2 + 0.5, d0], [S2 + 0.5, d1], [S2, d1]]); g.quadUp(m0, w1, w2, m1, [deep, tea, tea, deep], [[S2 + 0.5, d0], [S2 + 1, d0], [S2 + 1, d1], [S2 + 0.5, d1]]);
        const key = Math.floor(ax / 512) + ',' + Math.floor(az / 512); let rb = tiles.get(key); if (!rb) tiles.set(key, rb = new RB(true, true));
        for (const sd of [-1, 1]) rb.link(bank(rb, pts, nrm, k, sd), bank(rb, pts, nrm, k + 1, sd), 0, SO_BREG.length - 1);
        if (k % 2 === 0) exclPush(ax, az, BW + 0.6);   // (no tree in the water)
        CR.block((ax + bx) / 2, (az + bz) / 2, l + 0.4, BW * 2 + 0.4, Math.atan2(bz - az, bx - ax));   // (nobody standing in it)
        st.brook += l; any = true;
      }
    }
    if (any) { out.dyn.brook = { uT: { value: 0 } }; wg.addTo(root, soWaterMat(out.dyn.brook), false, true);   // (World.update makes it flow)
      ownRnd(() => { const bm = soBregMat();
      for (const rb of tiles.values()) { const m = new THREE.Mesh(rb.geometry(), bm); m.geometry.attributes.color.noSeason = true; m.receiveShadow = true; m.renderOrder = 1; m.name = 'brook-bank'; root.add(m); } }); }   // (World's own numbers for their names: a seeded race runs as before)
    st.brook = Math.round(st.brook);
    // (no trees on its banks across the infield: the canopy height model has none; reed and sedge, soRob)
  }

  // the power lines' pylons (def.sk.power: [kV, [x, z, kind (1 a tower, 2 a pole), ...]]) by voltage: the shaft's height and its half
  // width at the ground and at its top, the panels of its bracing, its head ('y': a Y-shaped head, two legs up to a beam with the three
  // phases under it, two earth-wire peaks; 'donau': two crossarms, the lower one wider, an earth-wire peak; 'small': one crossarm and a
  // phase on top), the arms ([height, half span]), the conductors' points ([across, height]: the phases, then the earth wires), the
  // members' radius
  const SO_PY = {
    400: { h: 21, b0: 4.2, b1: 1.5, pn: 5, head: 'y', top: 31, A: 12.5, ph: [[-11.5, 26.5], [0, 26.5], [11.5, 26.5]], ew: [[-7, 35], [7, 35]], r: 0.12, wr: 0.045 },
    220: { h: 33, b0: 3.3, b1: 0.85, pn: 6, head: 'donau', arms: [[23, 8.5], [28.5, 5.5]], ph: [[-8, 20], [8, 20], [5.5, 25.5]], ew: [[0, 35.5]], r: 0.1, wr: 0.04 },
    110: { h: 28, b0: 2.8, b1: 0.75, pn: 5, head: 'donau', arms: [[19.5, 6.8], [24, 4.2]], ph: [[-6.5, 17.2], [-3.4, 17.2], [3.4, 17.2], [6.5, 17.2], [-4.2, 21.7], [4.2, 21.7]], ew: [[0, 30.5]], r: 0.09, wr: 0.035 },
    35: { h: 12.5, b0: 1.15, b1: 0.4, pn: 4, head: 'small', arms: [[11.4, 2.3]], ph: [[-2.2, 11.8], [2.2, 11.8], [0, 13.7]], ew: [], r: 0.06, wr: 0.03 },
  };
  const STEEL = [0.55, 0.57, 0.57], STEEL2 = [0.48, 0.5, 0.5], GLASSI = [0.6, 0.66, 0.62], WIRE = [0.34, 0.35, 0.36];
  // a pylon at (x, y, z), its arms across rot (the line's way + 90°): legs, bracing (none far from the road: lite), arms, insulators; ->
  // its conductors' points in the world (the phases, then the earth wires)
  function soPylon(g, x, y, z, rot, Q, pole, lite, pc) {
    const rod = API.ouRod, c = Math.cos(rot), s = Math.sin(rot), W = (u, h, v) => [x + c * u - s * v, y + h, z + s * u + c * v];   // (u across, along the arms; v along the line)
    if (pole) {   // a concrete pole: a slim tapering shaft, a steel crossarm, the insulators on top of it (pc: another pole's colour, Kildare's wooden ones)
      const PC = pc || [0.68, 0.67, 0.63];
      box(g, x, y - 0.3, z, 0.42, Q.h + 1.5, 0.3, rot, PC); box(g, x, y + Q.h + 1.2, z, 0.26, 0.3, 0.2, rot, PC);
      for (const [hh, A] of Q.arms) rod(g, W(-A - 0.1, hh, 0), W(A + 0.1, hh, 0), 0.07, STEEL2, 3);
    } else {
      const H = Q.h, legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (f, h) => { const b = lerp(Q.b0, Q.b1, h / H); return W(f[0] * b, h, f[1] * b); };
      for (const f of legs) rod(g, at(f, -0.3), at(f, H), Q.r, STEEL, 3);   // the four legs
      const ys = []; for (let k = 0; k <= Q.pn; k++) ys.push(H * Math.pow(k / Q.pn, 0.82));   // (the panels: taller at the foot)
      for (let k = 0; k <= Q.pn; k++) for (let f = 0; f < 4; f++) { const a = legs[f], b = legs[(f + 1) % 4];
        if (k > 0) rod(g, at(a, ys[k]), at(b, ys[k]), Q.r * 0.55, STEEL2, 3);   // the struts at each panel's top
        if (lite || k === Q.pn) continue;
        rod(g, at(a, ys[k]), at(b, ys[k + 1]), Q.r * 0.4, STEEL2, 3); rod(g, at(b, ys[k]), at(a, ys[k + 1]), Q.r * 0.4, STEEL2, 3); }   // the X bracing on the four faces
      const b1 = Q.b1;
      if (Q.head === 'y') {   // two legs from the waist out and up to the beam, the beam across, the earth-wire peaks
        const T = Q.top, A = Q.A;
        for (const sd of [-1, 1]) for (const v of [-1, 1]) { rod(g, W(sd * b1, H, v * b1), W(sd * 6.2, T, v * 0.9), Q.r, STEEL, 3); if (!lite) rod(g, W(-sd * b1, H, v * b1), W(sd * 6.2, T - 2.2, v * 0.9), Q.r * 0.45, STEEL2, 3); }
        for (const v of [-1, 1]) { rod(g, W(-A, T, v * 0.9), W(A, T, v * 0.9), Q.r * 0.8, STEEL, 3); rod(g, W(-A + 1.5, T - 1.6, v * 0.5), W(A - 1.5, T - 1.6, v * 0.5), Q.r * 0.6, STEEL2, 3);
          for (const sd of [-1, 1]) rod(g, W(sd * A, T, v * 0.9), W(sd * (A - 1.5), T - 1.6, v * 0.5), Q.r * 0.6, STEEL2, 3); }
        if (!lite) for (let u = -A + 2.5; u < A - 1; u += 2.5) rod(g, W(u, T, 0.9), W(u + 1.25, T - 1.6, 0.5), Q.r * 0.35, STEEL2, 3);
        for (const [u, hh] of Q.ew) rod(g, W(u, T, 0), W(u, hh, 0), Q.r * 0.7, STEEL, 3);
        for (const [u, hh] of Q.ph) rod(g, W(u, T - 0.1, 0), W(u, hh, 0), 0.13, GLASSI, 3);   // the insulator strings
      } else {   // the crossarms: two lower chords and an upper one from the shaft to the tip; the insulators
        for (const [hh, A] of Q.arms) {
          const bb = lerp(Q.b0, Q.b1, hh / H), up = Math.min(2.2, A * 0.3);
          for (const sd of [-1, 1]) { const tip = W(sd * A, hh, 0);
            for (const v of [-1, 1]) rod(g, W(sd * bb, hh, v * bb), tip, Q.r * 0.7, STEEL, 3);
            rod(g, W(sd * bb, hh + up, 0), tip, Q.r * 0.55, STEEL2, 3); }
        }
        if (Q.ew.length) rod(g, W(0, H, 0), W(0, Q.ew[0][1], 0), Q.r * 0.8, STEEL, 3);   // the earth-wire peak
        for (const [u, hh] of Q.ph) { const arm = Q.arms.find(a => Math.abs(hh - a[0]) < 3.5) || Q.arms[0];
          if (hh > arm[0]) rod(g, W(u, arm[0], 0), W(u, hh, 0), 0.08, GLASSI, 3);   // (pins on the arm, or one on the top)
          else rod(g, W(u, arm[0], 0), W(u, hh, 0), Q.r > 0.08 ? 0.12 : 0.08, GLASSI, 3); }   // (strings hanging under it)
        if (Q.head === 'small' && !pole) rod(g, W(0, H, 0), W(0, Q.ph[2][1] - 0.4, 0), Q.r * 0.8, STEEL, 3);   // (the top phase's post)
      }
    }
    if (pole) box(g, x, y + Q.h + 1.05, z, 0.12, 0.6, 0.12, rot, GLASSI);   // (the top phase's insulator)
    return Q.ph.concat(Q.ew).map(([u, hh]) => W(u, pole && Q.head === 'small' && u === 0 ? Q.h + 1.6 : hh, 0));
  }

  // the power lines: their pylons within 700 m of the road (the bracing up to 200 m out), the conductors and the earth wires sagging
  // between them (a segment per ~40 m of span, 4 to 8, a thin ribbon each way); no pylon on the road or in its run-offs (OSM's poles in the wide one before
  // the east hairpin, a 35 kV line's: left out, the wires carried across from the pole before to the one after them). The near
  // pylons in the scenery's chunks (their shadows), the far ones and the wires in chunks of their own, 1 km, without shadows (in the
  // scenery's they made a draw call of each far one)
  function soPower({ root, scen, matV, exclPush, CR }, st, pc, farSeg) {   // (pc: the poles' colour, if not concrete; farSeg: opt-in, Kildare: fewer segments a span where both its pylons are far)
    const farW = new Chunks(1024), SEG = 8, zica = farSeg ? WIRE : [0.62, 0.64, 0.66], tan = farSeg ? 1 : 0.6;   // (Sosnova: aluminium against the light, thinner)
    for (const [kv, p] of (API.T.def.sk || {}).power || []) {
      const Q = SO_PY[kv] || SO_PY[35], pts = []; for (let k = 0; k + 2 < p.length; k += 3) pts.push([p[k], p[k + 1], p[k + 2]]);
      const far = [], tops = pts.map(([x, z, kind], k) => {
        const rd = nrDist(x, z), q = nrNear(x, z); far[k] = rd > 280; if (rd > 700) return null; if (q.i >= 0 && q.dd < 1) return 0;   // (0: a pole in a run-off, left out: the wires go across to the next one)
        const a = pts[Math.max(0, k - 1)], b = pts[Math.min(pts.length - 1, k + 1)], rot = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 2;
        let y = 1e9; for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + dx * Q.b0, z + dz * Q.b0));
        const T = soPylon(rd > 280 ? farW.get(x, z) : scen.get(x, z), x, y, z, rot, Q, kind === 2 && kv <= 35, rd > 200, pc);
        if (API.soNoge && rd < 160 && !(kind === 2 && kv <= 35)) API.soNoge.push({ x, z, rot, b: Q.b0 });   // (Sosnova: its legs' footings, js/world-sosnova-stavbe.js)
        exclPush(x, z, Q.b0 * 1.5 + 2); CR.avoid(x, z, Q.b0 + 1); st.pylons++;
        return T;
      });
      for (let k = 0, j = -1; k < pts.length; k++) { if (tops[k] === 0) continue;   // (the span from the last pole drawn, across those left out)
        const A = j >= 0 && tops[j], B = tops[k], n = farSeg && far[j] && far[k] ? farSeg : SEG; j = k; if (!A || !B) continue;
        for (let m = 0; m < Math.min(A.length, B.length); m++) { const a = A[m], b = B[m], L = Math.hypot(b[0] - a[0], b[2] - a[2]), sag = L * L / 8 / (m < Q.ph.length ? 1500 : 1900), wr = (m < Q.ph.length ? Q.wr : 0.025) * tan;
          for (let q = 0, nq = Math.min(n, Math.max(4, Math.min(8, Math.round(L / 40)))); q < nq; q++) { const t0 = q / nq, t1 = (q + 1) / nq, p0 = [lerp(a[0], b[0], t0), lerp(a[1], b[1], t0) - 4 * sag * t0 * (1 - t0), lerp(a[2], b[2], t0)], p1 = [lerp(a[0], b[0], t1), lerp(a[1], b[1], t1) - 4 * sag * t1 * (1 - t1), lerp(a[2], b[2], t1)];
            const g = farW.get(p0[0], p0[2]), dx = p1[0] - p0[0], dz = p1[2] - p0[2], dl = Math.hypot(dx, dz) || 1, ox = -dz / dl * wr, oz = dx / dl * wr;
            g.quadO(p0, p1, [p1[0], p1[1] + wr * 2, p1[2]], [p0[0], p0[1] + wr * 2, p0[2]], zica, [(p0[0] + p1[0]) / 2 + ox * 10, p0[1], (p0[2] + p1[2]) / 2 + oz * 10]);
            g.quadO(p0, p1, [p1[0], p1[1] + wr * 2, p1[2]], [p0[0], p0[1] + wr * 2, p0[2]], zica, [(p0[0] + p1[0]) / 2 - ox * 10, p0[1], (p0[2] + p1[2]) / 2 - oz * 10]);
            g.quadO([p0[0] - ox, p0[1] + wr, p0[2] - oz], [p1[0] - ox, p1[1] + wr, p1[2] - oz], [p1[0] + ox, p1[1] + wr, p1[2] + oz], [p0[0] + ox, p0[1] + wr, p0[2] + oz], zica, [(p0[0] + p1[0]) / 2, p0[1] + 10, (p0[2] + p1[2]) / 2]); }
          st.spans++; } }
    }
    farW.addTo(root, matV, false, true);
  }
  API.soPower = soPower;   // (Kildare's power lines too: js/world-kildare.js)

  /* ---- the ground (LK.ground, LK.verge; js/world-rbring.js) ----
     The country round Česká Lípa is sandy and dry: no even lawn but short grass in patches of green, olive and straw, darker lush clumps, bare sandy soil
     showing through, and no stripes of a mower (no open source shows any). All of it in the ground material's own shader (no meshes, no draw calls);
     only where the ground is green or marked worn, so not on the fields' stubble nor on snow. How much and where it is worn is an assumption
     (docs/proge/sosnova.md), the kinds of soil and grass are not. */
  const soPn = (P, seed) => { const q = rng(seed), g = new Float32Array(P * P); for (let k = 0; k < g.length; k++) g[k] = q();   // value noise on [0, 1)^2, its tile P cells
    return (u, v) => { u *= P; v *= P; const i = Math.floor(u), j = Math.floor(v), f = u - i, e = v - j, I = (a, b) => g[(b % P) * P + (a % P)], s = f * f * (3 - 2 * f), t = e * e * (3 - 2 * e);
      return lerp(lerp(I(i, j), I(i + 1, j), s), lerp(I(i, j + 1), I(i + 1, j + 1), s), t); }; };
  const soTile = (S, px) => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data;
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const q = px(i / S, j / S), o = (j * S + i) * 4; for (let k = 0; k < 3; k++) d[o + k] = clamp(Math.round(q[k] * 255), 0, 255); d[o + 3] = 255; }
    x.putImageData(img, 0, 0); return [c, x]; };
  const soNiz = () => !!API.LOD && API.LOD.tier === 0, soLah = (t) => { t.anisotropy = 1; t.minFilter = THREE.LinearMipmapNearestFilter; return t; }; API.soLah = soLah;   // (every level: the surfaces out of as few looks into the pictures as will do; soNiz: NIZKA, still a little plainer)
  const soTexOf = (c) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; soLah(t); return t; };
  function soNoiseTex() {   // three independent noises in r, g and b, each of four octaves, stretched round the middle
    const N = [0, 1, 2].map(k => [soPn(5, 5801 + k), soPn(11, 5811 + k), soPn(27, 5821 + k), soPn(64, 5831 + k)]);
    return soTexOf(soTile(256, (u, v) => N.map(n => 0.5 + (n[0](u, v) * 0.42 + n[1](u, v) * 0.28 + n[2](u, v) * 0.18 + n[3](u, v) * 0.12 - 0.5) * 1.9))[0]);
  }
  const soPod = (d, S) => { const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; soLah(t); t.needsUpdate = true; return t; };
  /* the sward from above, drawn blade by blade at twice its size, the higher blade over the lower one (512 px = 2.6 m, tileable; the blades' sizes assumed: ordinary
     sown grass in tufts 15 to 20 cm apart): r a blade's light, its mean 0.5, g its height, b how dry it is, a leaves of clover, 0 between them */
  function soBilkeTex() {
    const S = 1024, M = S - 1, r = rng(5861), L = new Uint8Array(S * S), H = new Uint8Array(S * S), V = new Uint8Array(S * S), C = new Uint8Array(S * S), n1 = soPn(24, 5862), n2 = soPn(90, 5863);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = j * S + i, n = n1(i / S, j / S) * 0.6 + n2(i / S, j / S) * 0.4; L[o] = 58 + n * 54; H[o] = 6 + n * 30; V[o] = 90 + n * 130; }   // (the thatch between the tufts)
    const put = (x, y, an, l, w, h, lt, v, bend) => { let a = an; const nx = Math.ceil(l); lt *= 0.86 + 0.2 * Math.cos(an - 0.9);
      for (let k = 0; k < nx; k++) { const t = k / nx, hh = h * Math.min(1, t * (2.3 - 1.25 * t)), c = lt * (0.54 + 0.46 * Math.min(1, t * 1.7)), e = w * (1 - t * t * 0.8) / 2, sn = Math.sin(a), cs = Math.cos(a);
        for (let q = -e; q <= e; q += 0.8) { const o = ((Math.round(y + cs * q) & M) * S) + (Math.round(x - sn * q) & M); if (hh > H[o]) { H[o] = hh; L[o] = clamp(c * (q < 0 ? 1.1 : 0.86), 0, 255); V[o] = v; } }
        x += cs; y += sn; a += bend; } };
    const sop = (x, y, n, l0, h0, dry) => { for (let k = 0; k < n; k++) { const an = r() * TAU, d = Math.sqrt(r()) * 15, l = l0 * (0.55 + r() * 0.75);
      put(x + Math.cos(an) * d, y + Math.sin(an) * d, an + (r() - 0.5) * 1.3, l, 1.5 + r() * 2.1, h0 * (0.55 + r() * 0.45), 118 + r() * 128, clamp((dry + (r() - 0.5) * 0.8) * 255, 0, 255), (r() - 0.5) * 0.035); } };
    for (let k = 0; k < 5200; k++) put(r() * S, r() * S, r() * TAU, 10 + r() * 22, 1.3 + r() * 1.5, 40 + r() * 80, 84 + r() * 100, r() * 255, (r() - 0.5) * 0.05);   // short blades everywhere
    const G = 15, q = S / G; for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const big = r(); sop((i + r()) * q, (j + r()) * q, 26 + big * 44, 20 + big * 22, 120 + big * 135, r()); }
    for (let k = 0; k < 260; k++) put(r() * S, r() * S, r() * TAU, 26 + r() * 40, 1.3, 250, 200 + r() * 50, 225 + r() * 30, (r() - 0.5) * 0.02);   // dry stalks lying across
    for (let k = 0; k < 2600; k++) { const x = r() * S, y = r() * S, R0 = 5 + r() * 4.5, a0 = r() * TAU, lt = 120 + r() * 120;   // clover: three round leaves each, a pale mark across them
      for (let e = 0; e < 3; e++) { const cx = x + Math.cos(a0 + e * TAU / 3) * R0 * 0.95, cy = y + Math.sin(a0 + e * TAU / 3) * R0 * 0.95; for (let v = -R0; v <= R0; v++) for (let u = -R0; u <= R0; u++) { const d = Math.hypot(u, v) / R0; if (d < 1) C[((Math.round(cy + v) & M) * S) + (Math.round(cx + u) & M)] = clamp(lt * (d > 0.42 && d < 0.6 ? 1.12 : 1 - d * 0.32), 1, 255); } } }
    const N = S / 2, d = new Uint8Array(N * N * 4); let m = 0;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * 2 * S + i * 2, b = a + 1, c = a + S, e = c + 1, o = (j * N + i) * 4, h = (H[a] + H[b] + H[c] + H[e]) / 4;
      d[o + 1] = h; d[o + 2] = (V[a] + V[b] + V[c] + V[e]) / 4; d[o + 3] = (C[a] + C[b] + C[c] + C[e]) / 4; const l = (L[a] + L[b] + L[c] + L[e]) / 4 * (0.68 + 0.32 * Math.min(1, h / 130)); d[o] = l; m += l; }
    m /= N * N; for (let o = 0; o < d.length; o += 4) d[o] = clamp(128 * d[o] / m, 0, 255);
    if (soNiz()) return soPod(d, N);
    // (SREDNJA, VISOKA: 5.2 m on 1024 px, the sward at its size and at twice that, turned, laid into one picture beforehand: one look in the shader does for two)
    const K = N * 2, D = new Uint8Array(K * K * 4), Q = [0.56, 0.6, 0.86, 1];
    for (let j = 0; j < K; j++) for (let i = 0; i < K; i++) { const o = (j * K + i) * 4, a = ((j % N) * N + i % N) * 4, b = ((((i + 317) >> 1) % N) * N + ((K - 1 - j) >> 1)) * 4; for (let k = 0; k < 4; k++) D[o + k] = d[a + k] * Q[k] + d[b + k] * (1 - Q[k]); }
    return soPod(D, K);
  }
  /* sandy soil from above (512 px = 2.1 m, tileable): the sand of the Cretaceous sandstones, trodden, with small stones, crumbs of asphalt and bits of straw; r, g, b its colour, a its height (the
     stones stand out, so they lie on past the soil's own edge). What lies on it is assumed, its colour after the bare patches in the orthophoto */
  function soZemljaTex() {
    const S = 512, M = S - 1, r = rng(5871), a = soPn(7, 5872), b = soPn(26, 5873), e = soPn(85, 5874), f = soPn(170, 5875), d = new Uint8Array(S * S * 4);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / S, v = j / S, o = (j * S + i) * 4, q = a(u, v), w = b(u, v), h = e(u, v), g = f(u, v), n = 0.74 + (q - 0.5) * 0.3 + (w - 0.5) * 0.34 + (h - 0.5) * 0.3 + (g - 0.5) * 0.3 + (r() - 0.5) * 0.14;
      d[o] = clamp(138 * n, 0, 255); d[o + 1] = clamp((118 + (q - 0.5) * 8) * n, 0, 255); d[o + 2] = clamp((90 + (q - 0.5) * 10) * n, 0, 255); d[o + 3] = clamp(255 * (0.24 + (w - 0.5) * 0.3 + (h - 0.5) * 0.22 + (g - 0.5) * 0.16), 0, 255); }
    const kamen = (x, y, R, c, hh) => { const an = r() * 3.1, sx = 0.72 + r() * 0.28, cs = Math.cos(an), sn = Math.sin(an), B = Math.ceil(R + 2);
      for (let v = -B; v <= B; v++) for (let u = -B; u <= B; u++) { const p = (u * cs + v * sn) / sx, w = -u * sn + v * cs, D = Math.hypot(p, w) / R, o = (((Math.round(y) + v) & M) * S + ((Math.round(x) + u) & M)) * 4;
        if (D < 1) { const l = 0.92 - (u + v) / R * 0.3 - D * D * 0.16 + (r() - 0.5) * 0.12; for (let k = 0; k < 3; k++) d[o + k] = clamp(c[k] * l, 0, 255); d[o + 3] = Math.max(d[o + 3], 255 * hh * (1 - D * D * 0.4)); }
        else if (D < 1 + 1.6 / R && u + v > 0) for (let k = 0; k < 3; k++) d[o + k] *= 0.62; } };   // (its shade)
    for (let k = 0; k < 5200; k++) { const g = 120 + r() * 84, t = r(); kamen(r() * S, r() * S, 0.9 + r() * r() * 1.7, t < 0.24 ? [62 + r() * 30, 62 + r() * 28, 64 + r() * 28] : [g, g * 0.93, g * 0.81], 0.45 + r() * 0.3); }
    for (let k = 0; k < 520; k++) { const g = 128 + r() * 76, t = r(); kamen(r() * S, r() * S, 2.4 + r() * r() * 5, t < 0.2 ? [78, 77, 78] : [g, g * 0.95, g * 0.86], 0.7 + r() * 0.3); }
    for (let k = 0; k < 70; k++) { const g = 146 + r() * 72, t = r(); kamen(r() * S, r() * S, 6 + r() * r() * 8, t < 0.22 ? [84, 82, 82] : [g, g * 0.94, g * 0.84], 0.9); }   // (a few as big as a fist)
    for (let k = 0; k < 420; k++) { let x = r() * S, y = r() * S; const an = r() * TAU, l = 5 + r() * 15, c = 0.75 + r() * 0.4; for (let t = 0; t < l; t++) { const o = ((Math.round(y) & M) * S + (Math.round(x) & M)) * 4; d[o] = clamp(196 * c, 0, 255); d[o + 1] = clamp(174 * c, 0, 255); d[o + 2] = clamp(122 * c, 0, 255); d[o + 3] = 170; x += Math.cos(an); y += Math.sin(an); } }   // bits of straw
    return soPod(d, S);
  }
  let soNoise = null, soBilke = null, soZemlja = null;   // (this build's: made with the ground, used by the soil and the edges too)
  /* the rain: 0 dry .. 1 wet, from Render's applyRoad through world.dyn.wet (its ground's colour: 1 - 0.2 w); soLuza: the sky's light off a wet face (soNe the sky, soFr how much of it, by the look's angle) */
  const SO_ZEM = 'vec3(1.27, 1.24, 1.14)', soMir = (t, k) => `mix(vec3(0.43, 0.385, 0.315), ${t}, ${k} / (1.0 + vSoD * 0.028))`;   // (the soil's colour; its picture k strong, from afar near its own mean: else the same stones show as a grid every 2 m)
  const SO_MOK = { value: 0 }, soLuza = `vec3 soNe = vec3(0.6, 0.65, 0.7);
      #ifdef USE_FOG
      soNe = fogColor;
      #endif
      float soFq = 1.0 - clamp(dot(vSoV, viewMatrix[1].xyz) * inversesqrt(dot(vSoV, vSoV)), 0.0, 1.0), soFr = soFq * soFq; soFr = 0.05 + 0.95 * soFr * soFr; soFr = min(soFr, 0.07 + 0.5 * soFr);`;
  const soMokro = (sh, k) => { sh.uniforms.uSoM = SO_MOK; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSoM;').replace('#include <alphatest_fragment>', 'diffuseColor.rgb *= 1.0 - ' + k + ' * uSoM;\n#include <alphatest_fragment>'); };
  const soDez = (out) => { SO_MOK.value = 0; if (!out.dyn || out.dyn.wet) return; const nop = { setScalar() {}, setHex() {} };
    out.dyn.wet = { puddles: {}, road: { color: nop, specular: nop }, ground: { color: { setScalar: (v) => { SO_MOK.value = clamp((1 - v) / 0.2, 0, 1); } } }, base: { sh: 0, sp: 0 } }; };
  const soWorld = (sh, frag) => {   // a material's shader with the place in the world, the noise, the sward and the soil at hand, frag run after its own colour
    sh.uniforms.uSoN = { value: soNoise }; sh.uniforms.uSoB = { value: soBilke }; sh.uniforms.uSoZ = { value: soZemlja }; sh.uniforms.uSoG = { value: soGozdM }; sh.uniforms.uSoM = SO_MOK;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSoW; varying float vSoD; varying vec3 vSoV;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvSoW = (modelMatrix * vec4(transformed, 1.0)).xz; vSoD = -mvPosition.z; vSoV = -mvPosition.xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSoN, uSoB, uSoZ, uSoG; uniform float uSoM;\nvarying vec2 vSoW; varying float vSoD; varying vec3 vSoV;').replace('#include <color_fragment>', '#include <color_fragment>\n' + frag);
  };
  /* the ground: the patches, the straw, the worn soil and the woods' floor, of one noise, one sward and the woods' map (NIZKA: niz, the soil without its own picture) */
  /* the mown meadow, the farmed one east of the circuit's fence only: the swaths 3 m wide laid to and fro (the grass bent away from you light, towards you dark), faint and green, as from above in August (Sentinel-2). SO_ROB: sand showing at the woods' edge */
  const SO_KOS = `if (gm.g > 0.01) {
        float pa = abs(fract(dot(vSoW, vec2(0.12675, -0.10820)) + nB.b * 0.16) - 0.5) * 4.0 - 1.0;
        cg = mix(cg, vec3(lum) * vec3(1.12, 1.27, 0.72) * (1.06 + 0.07 * clamp(pa * 4.0, -1.0, 1.0) + clamp(pa * 8.0 - 7.0, 0.0, 1.0) * (0.04 + 0.12 * b1.g)), gm.g * gg * 0.6);
      }`, SO_ROB = '0.62 * clamp(gm.r * (0.52 - gm.r) * 24.0 - 0.35, 0.0, 1.0) * clamp(nB.g * 5.5 - 2.2, 0.0, 1.0) * gg';
  // what of the ground's colour the mesh carries anyway, worked out at its corners and not at every point of the picture: the grass a little drier than the shared green, how green it is (a), how worn (vSoU)
  const SO_TLAV = (av) => `
      vec3 soC = uSoD * vColor.rgb * mix(vec3(${av.map(v => (+v).toFixed(3)).join(', ')}), vec3(0.82, 0.84, 0.87), uSoS); float soGg = clamp((soC.g - max(soC.r, soC.b)) * 8.0, 0.0, 1.0);
      vSoK = vec4(mix(soC, mix(vec3(dot(soC, vec3(0.3, 0.59, 0.11))), soC, 0.72) * vec3(0.98, 0.95, 0.88), soGg * 0.85), soGg); vSoU = smoothstep(1.24, 1.72, vColor.r / max(vColor.g, 0.05));`;
  const SO_TLA = (niz) => `{
      vec4 nB = texture2D(uSoN, vSoW * 0.021), b1 = texture2D(uSoB, vSoW * ${niz ? '0.3' : '0.1925'});
      float za = b1.a * 0.6;   // (the soil's stones: of the sward's own grain)
      vec4 gm = texture2D(uSoG, vSoW * vec2(0.00128205, 0.00161290) + vec2(0.576923, 0.661290));   // (r the woods, g mown, b how light the bare ground is, a how green: SO_S2)
      float n1 = nB.r * 0.6 + nB.b * 0.4, gg = vSoK.a, worn = vSoU;   // (vSoK, vSoU: soTlaV)
      vec3 cg = vSoK.rgb * (1.0 + gg * (0.44 * n1 - 0.22));
      float lum = dot(cg, vec3(0.299, 0.587, 0.114)), su = clamp((0.66 - gm.a) * 3.0, 0.0, 1.0), dry = (nB.g - 0.5) * 1.5 + (b1.b - 0.5) * 0.95 + su * 0.75 - 0.22,
            ut = smoothstep(0.235, 0.135, gm.a + (nB.r - 0.5) * 0.14 - b1.g * 0.03);   // (su: how dry the grass is here; ut: no plants, trodden gravel)
      cg = mix(cg, vec3(lum) * vec3(1.44, 1.24, 0.76), smoothstep(-0.1, 0.55, dry) * (0.38 + 0.46 * su) * gg);
      ${SO_KOS}
      cg *= mix(1.0, 0.16 + b1.r * 1.68 - 0.55 * max(b1.r * 1.68 - 1.0, 0.0), 0.35 + 0.65 * gg);
      float bare = smoothstep(0.62, 0.84, n1) * (0.45 + 0.3 * su - 0.3 * gm.g) * gg, s = max(worn * 1.3, bare) + (nB.g - 0.5) * 0.7 * smoothstep(0.0, 0.3, worn + bare) - b1.g * 0.92 - 0.05 + (za - 0.3) * 0.3 + ${SO_ROB};
      float so = max(smoothstep(-0.08, 0.12, s), ut); so *= 1.0 - 0.85 * uSoS; s = max(s, ut * 0.35); vec3 cu = mix(vec3(1.0), vec3(1.5, 1.62, 1.88) * (0.16 + 0.66 * gm.b) * (0.8 + 0.4 * nB.g), ut);
      ${niz ? `cg = mix(cg, mix(vec3(0.43, 0.37, 0.28), vec3(0.67, 0.585, 0.445), clamp(b1.a * 0.7 + (nB.b - 0.5) * 0.6 + 0.1, 0.0, 1.0)) * cu * diffuse * (0.72 + 0.28 * smoothstep(0.0, 0.35, s)), so);` : `   // (the soil's own picture, looked up only where it shows; without WebGL 2 everywhere, before the if: no textureGrad there, nor dFdx without an extension)
      #if __VERSION__ >= 300
      vec2 dX = dFdx(vSoW) * 0.476, dY = dFdy(vSoW) * 0.476;
      #define SO_ZT textureGrad(uSoZ, vSoW * 0.476, dX, dY).rgb
      #else
      vec3 zT = texture2D(uSoZ, vSoW * 0.476).rgb;
      #define SO_ZT zT
      #endif
      if (so > 0.03) cg = mix(cg, ${soMir('SO_ZT', '1.0')} * ${SO_ZEM} * cu * diffuse * (0.84 + 0.32 * nB.b) * (0.72 + 0.28 * smoothstep(0.0, 0.35, s)), so);`}
      float gz = gm.r > 0.004 ? smoothstep(0.3, 0.52, gm.r + (nB.r - 0.5) * 0.6 - b1.g * 0.16) * gg : 0.0;
      diffuseColor.rgb = cg;
      if (gz > 0.004) {
        vec3 st = mix(vec3(0.2, 0.135, 0.08), vec3(0.47, 0.335, 0.195), clamp(b1.g * 0.55 + b1.b * 0.35 + (nB.b - 0.5) * 0.7 + (za - 0.3) * 0.25, 0.0, 1.0));
        st = mix(st, mix(vec3(0.1, 0.14, 0.045), vec3(0.33, 0.4, 0.13), b1.r), smoothstep(0.5, 0.66, nB.r * 0.62 + nB.g * 0.38) * 0.85);
        diffuseColor.rgb = mix(cg, st * diffuse, gz * 0.94);
      }
      if (uSoM > 0.002) {   // (in the rain: wet, puddles in the hollows)
        ${soLuza}
        float sg = so * (1.0 - gz), lu = 0.0;
        diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(0.8, 0.86, 0.84), vec3(0.54, 0.51, 0.48), max(sg, gz * 0.8)), uSoM);
        if (sg > 0.55) { lu = smoothstep(0.61, 0.66, nB.b * 0.92 + 0.1 * sg + (0.3 - za) * 0.22) * smoothstep(0.55, 0.95, sg) * uSoM; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.1, 0.09, 0.07), lu * 0.75); }
        totalEmissiveRadiance += soNe * (soFr * (lu * 2.6 + uSoM * (0.16 * sg + 0.3 * b1.g * b1.g * (1.0 - sg))));
      }
    }`;
  // is there snow on the ground now: in winter Render gives the ground the picture of snow (userData.snowMap), which this shader, with its own grass and soil, does not read (without this the ground stayed green in winter)
  const soZima = (m) => ({ get value() { const U = m.userData; return U.snowMap && m.map === U.snowMap ? 1 : 0; } });
  function soGround(m, ownTex) {
    ownRnd(() => { soNoise = ownTex(soNoiseTex()); soBilke = ownTex(soBilkeTex()); soZemlja = ownTex(soZemljaTex()); soGozdM = ownTex(soGozdTla()); });
    m.userData.grassLook = true;   // (in place of World's grassLook, with what it does)
    const av = (m.map && m.map.avgCol) || [0.35, 0.49, 0.22], niz = soNiz();
    m.onBeforeCompile = (sh) => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '').replace('#include <common>', 'uniform float uSoS; varying vec4 vSoK; varying float vSoU;\n#include <common>'); sh.uniforms.uSoD = { value: m.color }; sh.uniforms.uSoS = soZima(m);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', 'uniform vec3 uSoD; uniform float uSoS; varying vec4 vSoK; varying float vSoU;\n#include <common>').replace('#include <project_vertex>', '#include <project_vertex>' + SO_TLAV(av)); soWorld(sh, SO_TLA(niz));
    };
    m.customProgramCacheKey = () => niz ? 'soGround8an' : 'soGround8a';
  }
  /* how worn the grass beside the road is at each sample, 0 to 1, [on the left, on the right]: inside the corners and where the cars run wide out of them */
  function soWear(T) {
    if (T._soWear) return T._soWear; const N = T.N, q = Math.max(1, Math.round(16 / T.ds)), R = Math.max(1, Math.round(7 / T.ds)), at = (i) => T.k[((i % N) + N) % N];
    return (T._soWear = [-1, 1].map(side => { const a = new Float32Array(N), b = new Float32Array(N);
      for (let i = 0; i < N; i++) a[i] = Math.max(sstep(0.008, 0.035, side * at(i)), sstep(0.008, 0.035, -side * at(i - q)));
      for (let i = 0; i < N; i++) { let m = 0; for (let k = -R; k <= R; k++) m += a[(i + k + N) % N]; b[i] = m / (2 * R + 1); }
      return b; }));
  }
  const SO_WORN = [1.3, 0.66, 0.5];   // (the mark soGround knows the worn ground by: red to green nearly 2, which no grass or field here has)
  function soVerge(cols, pr, nb, i, side) {   // the verge's rows: worn to the soil by the asphalt, more in the corners; the rest one colour, the shader makes the patches
    const P = API.NR, T = API.T, x = T.px[i] + T.nx[i] * side * T.w, z = T.pz[i] + T.nz[i] * side * T.w, w = soWear(T)[side > 0 ? 1 : 0][i], n = P.n3(x * 0.9 + 33, z * 0.9 - 71);
    const mark = (k, a) => { a = clamp(a, 0, 1); const c = cols[k]; cols[k] = [lerp(c[0], SO_WORN[0], a), lerp(c[1], SO_WORN[1], a), lerp(c[2], SO_WORN[2], a)]; };
    mark(0, 0.8 + w * 0.2 + (n - 0.5) * 0.4); mark(1, 0.22 + w * 0.75 + (n - 0.5) * 0.7);
    for (let k = 2; k < 4 && k < nb; k++) mark(k, (w - 0.55) * 1.5 + (n - 0.5) * 0.5);
  }

  /* soft soil: the patches the roadside layers lay (js/world-chase-bt6.js soil, by way of its B.mehka) and a strip along the asphalt and behind the kerbs,
     all of them grains of sand thinning out raggedly into the grass, not polygons with a straight edge. One material, a mesh per 256 m */
  const SO_TILE = 256;
  const soTla = (v, a, q, k) => [v, k || 0, q || 0, a];   // (a corner of the soft layer: its light, 0 soil or 1 gravel, how grassy or how far out, how much of it)
  const SO_MEH = (niz) => `{   // (k, the vertex colour's green: soil, 0; gravel, 1; the shade at the foot of a barrier, 2; of one noise and one picture of soil)
          float a = vColor.a, k = vColor.g, q = vColor.b; if (a < 0.02) discard;
          vec4 nB = texture2D(uSoN, vSoW * 0.09), zz = texture2D(uSoZ, vSoW * (k > 0.5 ? 0.6 : 0.476)); float no = (nB.r - 0.5) * 1.1 * smoothstep(0.04, 0.3, a);
          if (k > 1.5) diffuseColor = vec4(vec3(0.055, 0.062, 0.05) * diffuse, a * (0.86 + 0.3 * nB.b));
          else if (k < 0.5) {
            float s = a * 1.16 + zz.a - 0.62 + no * 1.3 - q * 0.22;
            diffuseColor = vec4(${soMir('zz.rgb', '1.0')} * ${SO_ZEM} * diffuse * vColor.r * (0.9 + 0.32 * nB.b) * (0.74 + 0.26 * smoothstep(0.0, 0.3, s)), smoothstep(-0.05, 0.12, s) * smoothstep(0.0, 0.05, a));
          } else {
            float h = 0.3 + (zz.a - 0.3) * 0.8, st = smoothstep(0.24, 0.62, h), s = a * 1.5 + h - 0.72 + no * 0.9;
            vec3 g = mix(mix(vec3(0.5, 0.41, 0.28), vec3(0.95, 0.87, 0.72), 0.22 + 0.78 * st), zz.rgb * vec3(1.62, 1.48, 1.22), smoothstep(0.54, 0.78, nB.g) * 0.65);
            diffuseColor = vec4(g * diffuse * vColor.r * (0.82 + 0.36 * nB.b), smoothstep(-0.06, 0.1, s) * smoothstep(0.0, 0.05, a));
          }
          if (uSoM > 0.002) {
            ${soLuza}
            float lu = k < 0.5 ? smoothstep(0.62, 0.67, nB.b * 0.8 + a * 0.2 + (0.3 - zz.a) * 0.25) * smoothstep(0.45, 0.8, a) * uSoM : 0.0;
            diffuseColor.rgb = mix(diffuseColor.rgb * mix(vec3(1.0), k < 0.5 ? vec3(0.56, 0.53, 0.5) : vec3(0.68, 0.66, 0.63), uSoM), vec3(0.1, 0.09, 0.07), lu * 0.75);
            totalEmissiveRadiance += soNe * soFr * (lu * 2.6 + uSoM * (k < 0.5 ? 0.18 : 0.5 * zz.a));
          }
        }`;
  function soSoft() {
    const map = new Map(), get = (x, z, K) => { const key = K + Math.floor(x / SO_TILE) + ',' + Math.floor(z / SO_TILE); let g = map.get(key); if (!g) map.set(key, g = K ? new RB(true, true) : new API.GB(true, true)); return g; };
    const uv = (p) => [p[0] / 2.6, -p[2] / 2.6];
    return {
      get, uv, n: 0, left: 0,
      patch(ctr, P, col) {   // (a green one is left out: the grass has its own lush clumps, soGround)
        if (col[1] > col[0] * 1.02) { this.left++; return; }
        const h = Math.sin(ctr[0] * 12.9898 + ctr[2] * 78.233) * 43758.5453, f = h - Math.floor(h); const e = f * 7.31 - Math.floor(f * 7.31);
        if (f < 0.45 || soZel(ctr[0], ctr[2]) < 0.3) { this.left++; return; }   // (none on the trodden gravel; those left differ in size and length)
        const sx = 0.45 + 0.6 * e, sz = 0.45 + 0.6 * (f * 23.7 - Math.floor(f * 23.7));
        const v = 0.9 + f * 0.16, C = soTla(v, 0.95, 1), M = soTla(v, 0.66, 1), E = soTla(v, 0, 1), g = get(ctr[0], ctr[2], ''), n = P.length;
        const at = (p, k) => { const x = ctr[0] + (p[0] - ctr[0]) * k * sx, z = ctr[2] + (p[2] - ctr[2]) * k * sz; return [x, nrGround(x, z) + 0.05, z]; };
        const A = P.map(p => at(p, 0.62)), B = P.map(p => at(p, 1.3)); this.n++;
        for (let q = 0; q < n; q++) { const r = (q + 1) % n; g.triUp(ctr, A[q], A[r], [C, M, M], [uv(ctr), uv(A[q]), uv(A[r])]); g.quadUp(A[q], B[q], B[r], A[r], [M, E, E, M], [uv(A[q]), uv(B[q]), uv(B[r]), uv(A[r])]); }
      },
      obris(P) {   // at the foot of a building's walls (P: its outline [[x, z], ...]): bare soil thinning out into the grass, none on the asphalt
        const n = P.length, g = get(P[0][0], P[0][1], 'r'); let ar = 0, pr = -1, first = -1; for (let k = 0; k < n; k++) { const q = P[(k + 1) % n]; ar += P[k][0] * q[1] - q[0] * P[k][1]; }
        const out = ar > 0 ? -1 : 1;   // (which side of the way round lies outside: 1 its right)
        const row = (x, z, nx, nz) => { const f = API.NR.n3(x * 0.8 + 11, z * 0.8 - 7), w = 0.6 + f * 0.8, pts = [0, w * 0.45, w].map(o => { const X = x + nx * o, Z = z + nz * o; return [X, nrGround(X, Z) + 0.045, Z]; });
          const v = 0.78 + f * 0.2, bare = API.soAsfalt && API.soAsfalt(x + nx * 0.5, z + nz * 0.5, 0.2) ? 0 : 1, col = [0.95, 0.7, 0].map(a => soTla(v, a * bare, 0.8)), U = pts.map(uv);
          return out > 0 ? g.row(pts, col, U) : g.row(pts.reverse(), col.reverse(), U.reverse()); };
        for (let k = 0; k < n; k++) {
          const a = P[k], b = P[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l, m = Math.max(1, Math.round(l / 1.6));
          for (let j = 0; j <= m; j++) { const r = row(a[0] + ux * l * j / m, a[1] + uz * l * j / m, -uz * out, ux * out); if (pr >= 0) g.link(pr, r, 0, 2); else first = r; pr = r; }
        }
        g.link(pr, first, 0, 2);
        this.senca(P, out, clamp(P.reduce((t, p, k) => t + Math.hypot(p[0] - P[(k + 1) % n][0], p[1] - P[(k + 1) % n][1]), 0) / 12, 0.4, 1.6));
      },
      senca(P, out, r = 1.5, a0 = 0.62) {   // the shade round a foot (P: its outline, out: which way is outside, as obris has it): darkest at the wall, gone r metres out
        const n = P.length, g = get(P[0][0], P[0][1], 'r'), O = [-0.12, 0.22, r * 0.5, r], A = [a0, a0 * 0.8, a0 * 0.3, 0];
        const row = (x, z, nx, nz) => { const pts = O.map(o => { const X = x + nx * o, Z = z + nz * o; return [X, nrGround(X, Z) + 0.075, Z]; }), col = O.map((o, q) => soTla(1, A[q], 1, 2)), U = pts.map(uv); return out > 0 ? g.row(pts, col, U) : g.row(pts.reverse(), col.reverse(), U.reverse()); };
        const N = P.map((p, k) => { const b = P[(k + 1) % n], l = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1; return [-(b[1] - p[1]) / l * out, (b[0] - p[0]) / l * out, l]; }); let pr = -1, first = -1;
        for (let k = 0; k <= n; k++) {   // (a corner: mitred, so that the strip closes round it)
          const i = k % n, a = N[(i + n - 1) % n], b = N[i], d = 1 + a[0] * b[0] + a[1] * b[1], mx = d > 0.3 ? (a[0] + b[0]) / d : b[0], mz = d > 0.3 ? (a[1] + b[1]) / d : b[1];
          const q = k === n ? first : row(P[i][0], P[i][1], mx, mz); if (pr >= 0) g.link(pr, q, 0, 3); else first = q; pr = q;
          if (k < n) for (let j = 1, m = Math.round(b[2] / 6); j < m; j++) { const e = P[(i + 1) % n], t = j / m, w = row(lerp(P[i][0], e[0], t), lerp(P[i][1], e[1], t), b[0], b[1]); g.link(pr, w, 0, 3); pr = w; }
        }
      },
      done(root, gMat) {
        const mat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); mat.color.copy(gMat.color);
        const niz = soNiz();
        mat.onBeforeCompile = (sh) => soWorld(sh, SO_MEH(niz));
        mat.customProgramCacheKey = () => niz ? 'soSoft7a' : 'soSoft7';
        for (const g of map.values()) { if (g instanceof RB && g.empty) continue; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.renderOrder = 1; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'rob'; m.userData.rob = m.userData.lj = true; root.add(m); }
      },
    };
  }
  /* what grows here, drawn as cards: the tall trees where they really stand, the grass at the foot of the barriers, the stream's banks */
  const SO_CHM = '///00000000000000000000000000000000000iiiihikhe9/00000000000000000000000000000000hghhhjjjlllk9dc9/000000000000000000000000000009efeefgfikkmlmkh96/00000000000000000000000000008bdbbadddghjljllk843/00000000000000000000000000027ac980542dgjkjkkjc332/0000000000000000000000000000478850000cgjjikjhe43/0000000000000000000250000000005600003cehigghgf5/000000000000000a7008a20000000002000028acdcbdfc3002/0000000000000023002ca200000000000000024689abcb95374/0000000000000000005c700000000000000000002477abc76b72/0000000000000000009a22000000000000000000004589a5343/000000000000000004740000000000000000000000002/0000000000000000003//0000000022/0000000242////////0000000000000000000000000000000000000000000000000000000h93/0000000000000000000000000000000000000000000000000000000cnb03/00000000000000000000000000000000000000000000000000000003a0002//0000000000000000000000000000000000000000000000000000000000000000000033/0000000000000000000000000000000000000000000000000000000000000000058/0000000000000000000000000000000000000000000000000000000000000000003/00000000000000000000000000000000000000000000000000000000000000000384/000000000000000000000000000000000000000000000000000000000000000003a7002045/000430034000000000000000000000000000000000000000000000000000000000540000786/0009867a6000000000000000000000000000000000000000000000000000000002647003858/000defed9200000000000000000000000000000000000000000000000000000005bce606995/000eefge90000000000000000000000000000000000000000000000000000000009fhlgi842/0000gefea0000000000000000000000000000000000000000000000000000000002bcejg979/0000iheea20000000000000000000000000000000000000000000000000000000666899558g/0000hgec900000000000000000000000000000000000000000000000000000003bddca8ba6a/00000fcc700000000030000000000000000000000000000000000000000000002befggggdb8/00000ecc5000000000900000000000000000000000000000000000000000000009eghjklkji/00000ebb3000000003950000000000000000000000000000000000000000000547dfijjlmml/000000bb5000000007b75300000000000000000000000000000000000000000564degjklnnn/000000a93000000007db5000000000000000000000000000000000000000003ab3dgfffgij/00000007000000000dhd3000000000000000000000000000000000000000000880dggbcehi/00000007000000000fk80000000000000000000000000000000000000000000000cfgfhgg/00000000000000000fnd80000000500000000000000000000000000000000000009ddddef/00000000000000002jmbf600000070000000000000000000000000000000000020bffdbd/00000000000000007jkcff200002700000000000000000000000022000000000005fhgf/00000000000000007fhgfe600000300000000000000000000000037400000000002cgh/00000000000000048aa9b97663000000000000000000000000000588633000000003e/0000000000000009cb87eb9ddd9200000000000000000000000006abcac72/0000000000000000da5bffiihhd8000000000000000000002600039cddfj82/00000000000000000000hikj0000000000000000000000000000007bdgikggb3/0000000000000000000000000000000000000000000000000000000befhijk'.split('/');   // the trees' mean height (m, base 36; under 2 m: 0) on a 10 m grid from (-450, -410): Meta/WRI canopy height, tools/sosnova/chm.png
  /* SO_KROSNJE: the one switch of the canopy model (Meta/WRI, SO_CHM). false: the trees stand where ESA WorldCover 2021 (10 m) has tree cover, 14 m high (assumed), and nothing here reads
     the model any more (SO_WC: 78 x 62 cells as in SO_CHM, five to a character). Which of the two is the user's decision (docs/proge/sosnova.md) */
  const SO_KROSNJE = true, SO_WC = 'vnvvvvvvvv1000o7/vnvvvvvvvv100001/vjvvvvuvvv1/vjvvvvvvvv1/u7vvvnvvvv1/sfv1vjvvvv/ofu1utvvvv/jfu1stvvvv/vfu70svvvv/vfun1ovvvv1/v8ov307uvv1/v1sv300vvv1/v3sv300uvv1/v3ov1000uv/v3ov100csf/vjpg0000o7/vj900000o7/vh00000004/v10000000e/f000000008/7///00000000003/00000000007//001/023000000001/0j3000000002/003/003/0g30000000004/0s3000000000g1/0s1000000000g3/0u10000000000704/ov0000000000gfg7/uv0000000000gfo7/uv00000000000vs7/uv00000000000vv7/uv00000000000vv7/uv00000000000uv7/vv0000000000ovv7/vv0600000000svv7/vv2u10000000ovv7/sv0u30000000svv7/sv0v30000000svv7/ov0u30000000svv7/ov0u30000000ovv7/gfgv1c000000svv7/gf0v1000000gsvv7/0f0v180000gvvvv7/0f0v380000gvvvv7/0e0v300000gvvvv7/0cgv300000ovvvv7/0egvv00000ovvvv7/06gvv70000ovvvv7/02gvv70000ovvvv7/02gvv70000ovvrv7/00gvv70000ovv3v7/00ovvf0000ovv7u7/00ovvf0000svv7u7/00ovvvj000ovv7u7'.split('/');
  const soCanopy = (x, z) => { const i = Math.floor((x + 450) / 10), j = Math.floor((z + 410) / 10); if (i < 0 || j < 0 || i > 77 || j > 61) return -1; if (!SO_KROSNJE) return parseInt((SO_WC[j] || '')[Math.floor(i / 5)] || '0', 36) >> (i % 5) & 1 ? 14 : 0; const c = (SO_CHM[j] || '')[i]; return c ? parseInt(c, 36) : 0; };
  /* how green the ground is, 10 m cells as in SO_CHM: Sentinel-2 L2A, the median of 13 clear days in August 2023 to 2025 (Contains modified Copernicus Sentinel data 2023-2025), the road and the asphalt
     by it taken out of the mixed cells. 0..b: no plants on it (NDVI under 0.25: gravel, sand, paving), as light as it is in red; c..z: NDVI 0.25 (dry grass) to 0.85 (lush). What the bare ground is made of
     no open source says: drawn as trodden gravel; the strip between the straight and the pits is narrower than a cell: dry grass, assumed. soZel: the NDVI at a place */
  const SO_S2 = 'vwxyyxvoouxyyyyyyywvvwxxxxyyyvrrvxyyyzzzyxwxxyxxxxxxxvuttttuuvvvwxxyyyyzzzzzzz/uwyyyxvpntwyyzzzyxvtvxxxxxyywsrvxxxyyzzzyxxxxxxxxxyxwvutttuuuvvvwwxxxyyzzzzzzz/twyzzywrmrwxzzzzxurswxwwwxyxtptxyxxyyzzzyyxxxxxxyyyxvuttttuvvvvvvwwwxxyyzzzzzz/svyzzyxtmovxzzzyvposwwuvwxxuoovyyyyyyzzzyyxxyyyyzzzxvutsstuvvvvvvvwwwwxyyyyyyy/ptwyzzxunnuxzzyvpmpuvttvwxvpmsxyyyyyyyyyyxxyyyyzzzzxvttssstuuuuvvvvvwwxxxxxxxx/mpuxzzxvpmtxyywpjjossrtwwvplovyyyzzzyyyyxxxxyyzzzzzxuttsssstttuvwwwwwwxxxwwwww/mmpvyyywrlpwxwslghlmmptvurkksxyyyxyyyyyxxxxxxyzzzzywutsssstttuvvwwwxxxxxxwwwww/sonrvxyxtlnuwuomllkijlopojgmuxyywvvwxxxxxxxxxyzzzzxvtssttuuvvvwwwwwxxxxxxwwwww/wtporvxxtlksurpsspmlkkkjg2dltwxxvtstvwxxxxxxxxyzzywuutttuvwwwwwwwwwxxxxxwwwwww/ywvsoptuskimpruvtporroni22djosvwurrstvxxxxxxxxxxxwwvuttuvwwwxxwwxxxwwxxxwwwwwv/yyxvsnmmlhdhmtvvspsvvtrkdejlmnrspnnosvwxxxxxxywvuvwwvuuvvwwxxxxxxxxwwwwxwwwwww/yyyxvrkec22dnvvtssvxwuojimoppoppnkkmpstuvxxyyyxvuwwwvvvvvwxxxxxxxxxwwwwxxwxxxx/yyyxwund333epvtrruwxwsljnrrssssrommooonoruxxyyyvvxxwwvvvwwxxxxxyyxxxwwxxxwxyyz/yyxxxwrg222eousrsvxwuojkprpppprronprrpmllpuwxxwuvxxxwvvwwxxxyyyyyyyxxxxxxxyyzz/yxxxywrh2eegmsstuvwvrljnpomkklmnmlnoprpnnorsuusswyyxwvvwxxxxyyyyyyyyyxxxxxyzzz/xyyyyvohinlgkptvvutrljmpomighjkkkkkklmmmmnoppnnrwyyxwvvxxyxxyyyyzzzzyyyxxxyyyz/xxyzxtljpurijpuvusrnikppmjhehiijkjjjjijjjkmnnllrwyyyxwwxyyyyyyzzzzzzyyyyxxxxyy/xyyywpkovxsjjpuutrpkhnrokhgghhijjiijiiijjkllkknruwyyyxxyyyyyyzzzzzzzyyyyxxxxxx/zzzxsnovyxtjiptsrrnijppmjhhihhhihggijlmooonkhhlrsuwyzyyzzyyyzzzzzzzzyyyyxxxwwx/zzyuopvyzxtljrsrrpkhmrpmjiijihgeghknonnnooonhehmrsuxzzzzzyyyzzzzzzzzyyyyxxwwww/zzwrouyzzyvnkprrsnijopomkjhhiijloooooonnnnonleeimpsuxzzzzzyyzzzzzzzzzzyyxxwwwx/zytotxzzzywoinrsrlimrponmkiilopprrpppooononmlkeeinrtvyzzzzyyyzzzyyzzyyyyxxxwxx/zwrrwyzzzyvmhlprnjjorrpommmmnprsssrrrrrrrrpnnpjghlrttxzzzzyyyyyyyyyyyyyyxxxxxx/ytpuyyyzzyukekookikorrpmmnooopsttssstuuuttssrspjknstsuxyzzzyyyxxxyyyyyyyxxxxxx/wrswyyyyyxtkeilliiknonmmoprpopsuuuttuvvuuuutsssnnprtsswyzzzyyyyyxyyyyyzyyyyyxx/truyyyyyywslggjihikkklmoprppoortuuttuvutuutssrronprrootxzzzzyyyyyxyyyzzzyyzyyy/rrvyyyxxxwsmgehhiijikmopppnnnoopprrsttsrssrppponnorpmlpvyyyyyzyyyyyyzzzzzzzyyy/oswxxxxxxvrmgceiiijkmopponmmnnnoppoorrpoprpoppnnnorrnmnsuuuvxyyyyyzzzzzzzyyyyy/ntwxwwwxxtpme2giijkmorrpnmmmnooprrooooooopononnopprttpnnnlkmtxyyyzzzzzzzzzyyyy/ouwwvvwxwtpngchjikmnpsrronmnnopprroopnhkkijnponoprrtutnjhd4djsxyzzzzzzzzzzzzyy/pvxxvvwxwtpohdhiilnorspppooonmmmopoprlekjhjnrrpprrsstuoje3565jtxzzzzzzzzzzzzzz/rwyxwwwxwspngdiiilnprrppprrrmkiilnnoolkllikossuvutttttrkg46655kuxyzzzzzyyzzzzz/sxyyxxxxvroldcijilnprsrrrssrliegiiijkkklmlmpttvwxwvvttslid56555muxyzzzyxxyyzzz/uxyyyyyxvsoj2cijjlnprsrrsttpkgcegcdeikllmnpsuuwwxxwvvtrlkhc6555epwyzzzyxxxyyyy/uxyyyyyxwtoh2dijlnopsssssttnjd33343cijkmnortuvwwwwvutsromkh45555mvxyzzyxxxxxxy/uxxxxyyxwtng2dijnrprsttttuslic32333cijmmnortuvwwwvusrsrromje455cnvxyzzzyxxxxxy/vxxxyyyxvsme2dhkptsrsttuuurli222333cjmoomortuvwwwvtrrssspkihd33gnvxyzzzzyxxxyy/wxyyzzyxvrkd22gltvtsssttuuomh222333chmoomnrtuuwwwvusrttsoh5eggdeluyzzzzzyxxxyy/xyyzzzyxvrjd22emuvtssssturllh222333ceilnnnrstuwxwutssstspi78ehgdjtyzzzzzyyyyyy/yyyyzyyxvpid22enuvspsttttjije2233333eklmmnoplouvrrrssssspi885ggdhrxzzzzzzzyyyy/zzyyyyxwunigdcenuvrmpttskdhh2223333cnrrpopnje222dkprrppole885ghgjrwyzzzzzzyyyy/yyyyxxxwtniigdgnuvslijkg4dhg2223343jrttsssrmiec234334hlje888chijnuwxyyyyyyyyxx/wvwxxxxwtnjjgdhovvtnjgddehhc2223444ktuuprtsokjhfffffffffffffdgilouwxxxxxxxxxxx/ontxyxxwtnjjgcgovwvsoljjkje23333443drtmkmopnlliffffffffffffffdjmntwxxxxxxxxxww/gjrwxxxwtnjjgcenvwwvurpnmi2333333333eeehjjjiiig55555555555555dlnnswwxwwxxxwxxx/hlswxxxwtnjjecenvwwxwtrnjd334333333223cghhhggec44455544455555hoppsvwwwxxxxwxxx/npsvxyyxtnjiecgovwwxuplic333333333222333ccehec43334433333343chnrpruwwxxxxxxxxx/rposxzzxunjiedhpvwxwskec3333c23333223334444d455433eec33333322elooouwxxxxxxxxxx/lkjnuyyxtnjiedipvwxxtlc3332cgc3333333335555445554cgec333333cdgjmlouxxxxxxxxxxx/hedintwwrkhgcdjpuwxxvoe3222gke33333344455555444443c3333333cehikmnruwxxxxxxxxxx/gddgjottnhdc2dkpuwxxwsh222cjmg3444444445555544443dd443ehijkmnortutuwxxxxxxxxxx/eghjlosrmgc22cjouxxyxtk222dkme455554445555554433djh55enrttuuvvwxxusuwxxxxxxxxx/hjjlorssnhd23ciovxyyyvojgeejkd455554434555544333gli55jsvwwxxxxxxxurrvwxxxxxxxx/ijklosssnid33elswyyyyxuspmihe3345554334555543c33inkccmtuvwxxxxxxxuposvwxwxxxxx/ijjkmpssnhc3cipuxyyyyxwwvtojc2234544333455433c3ckpmggotuuvwwxxxxwvrnouwwwwwwww/jjkklossng23ckswxyyyyyxwwvtne222334444444432222dlpnghpuuuuvvwwxxxwtnmruwwwwwvv/llllmrtsme33dltwxxyyyyxwwvuph233344445555432222dmpmegpuvvuuvwwwwxwvplnsvwwvvuu/mlkknsusld33dmuwxxyyyyxwwvupi334444445555544443dmpkehpuvvvvvvvwwwwurmlotvvvuuu/mkijnrtrld33enuwxxxyyyxwwvuph233334445555545554eloiejpuuvvvvvvvvvvuspnnruvvvvv/kiijlorrld33gpvwxxxyyyxxwvupjd12223445555445554ekmjhlruuvvvvvvvvvvtssrnnsuvvvw/kkkklnoold44hrvwwxxxyyyxwwvsokiggd23234443555555glllortuvvvvvvvvvvtsttpnotvvww/klmmnoonkc44irvwwxxxxyyxwwvutsponkigghhec2555555clnmortuvuuvvvvvuutsuvtonruvww'.split('/');
  const soS2 = (i, j, k) => { const c = parseInt(SO_S2[clamp(j, 0, 61)][clamp(i, 0, 77)], 36), g = c > 11; return k ? (g ? -1 : 0.3 + c * 0.7 / 11) : g ? 0.25 + (c - 12) * 0.6 / 23 : 0.06; };
  const soZel = (x, z) => { const u = (x + 445) / 10, v = (z + 405) / 10, i = Math.floor(u), j = Math.floor(v), f = u - i, e = v - j; if (i < 0 || j < 0 || i > 76 || j > 60) return 0.65; return lerp(lerp(soS2(i, j), soS2(i + 1, j), f), lerp(soS2(i, j + 1), soS2(i + 1, j + 1), f), e); };
  // none in the run-off: a tree of a cell which the barrier crosses stands behind the barrier, 1.2 m past it at least
  const soZaOgrajo = (x, z) => {
    const T = API.T, q = nrNear(x, z), i = q.i, lat = q.lat; if (i < 0) return [x, z];
    const m = (lat < 0 ? T.bl[i] : T.br[i]) + 1.2 - Math.abs(lat), k = lat < 0 ? -m : m; return m <= 0 ? [x, z] : [x + T.nx[i] * k, z + T.nz[i] * k];
  };
  function soTreesAt(R) {   // LK.woods.at: 1-3 trees in every cell with a canopy, as high as it says; beyond 130 m of the road the builder's own
    const out = [];
    for (let j = 0; j < 62; j++) for (let i = 0; i < 78; i++) {
      const cx = i * 10 - 445, cz = j * 10 - 405, v = soCanopy(cx, cz); if (v < 2 || nrDist(cx, cz) > 130) continue;
      const a0 = R() * TAU, n = v < 4 ? 1 : v < 12 ? 3 : 2;
      for (let k = 0; k < n; k++) {
        const a = a0 + k * TAU / n, q = n === 1 ? R() * 2.5 : 1.8 + R() * 2.2, r = R(), r2 = R(), h = clamp(v * (1.05 + R() * 0.35), 2.2, 26);
        const sp = v < 8 ? (r < 0.5 ? 1 : r < 0.8 ? 2 : 0) : r < 0.5 ? 0 : r < 0.76 ? 1 : 2;   // 0 Scots pine, 1 birch, 2 oak
        out.push([...soZaOgrajo(cx + Math.cos(a) * q, cz + Math.sin(a) * q), sp, h, h * (sp === 0 ? 0.62 + r2 * 0.2 : sp === 1 ? 0.56 + r2 * 0.2 : 0.8 + r2 * 0.25) * (h < 7 ? 1.25 : 1)]);
      }
    }
    return out;
  }
  // the woods within 130 m of the road are this track's own (soDrevesa): the builder goes over their list, tests the places, draws its numbers and leaves every one of them to it
  let soGozd = null, soGozdM = null;
  API.sync.push(() => { soNoise = soBilke = soZemlja = soGozdM = null; });   // (soGround paints them for every build: not kept through the other tracks, 6 MB)
  const soGozdAt = (R) => {
    const L = soTreesAt(R), m = new Map(L.map(t => [t[0] + ',' + t[1], t]));
    soGozd = { T: API.T, D: [], take(x, z) { const t = m.get(x + ',' + z); if (t) { this.D.push(t); if (API.nrShade) API.nrShade(x, z, t[4] * SO_WOODS.cr[t[2]], 1); } return true; } }; return L;
  };
  // how much a place is woodland, 0 to 1 (a picture over the canopy model's cells, 2.5 m a pixel, nothing within 2 m of a barrier): the ground's shader and the plants read it
  const SO_GW = 312, SO_GH = 248;
  function soGozdTla() {
    const t = new THREE.DataTexture(new Uint8Array(SO_GW * SO_GH * 4), SO_GW, SO_GH, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; return t;
  }
  // the mown meadow outside the barriers, 0 to 1. Not mown: what the mower does not reach (a ragged strip along the barriers, the streams, the pylons' feet) and what is no meadow
  const soVzhod = (x, z) => (x - 45) * 193 - (z + 201) * 133 > 0;   // (east of the circuit's fence, OSM: the farmed meadow; west of it the circuit's own ground)
  function soKosnja(x, z, naCesti) {
    const T = API.T, q = nrNear(x, z), e = q.i < 0 ? 99 : Math.abs(q.lat) - (q.lat < 0 ? T.bl[q.i] : T.br[q.i]); if (e < 1.2) return 0;
    const n = soGruce(x, z, 6, 97); let k = sstep(1.6, 2.9, e - n * 1.6) * sstep(0.35, 0.7, nrLCf(x, z, 0)); if (k <= 0) return 0;
    if ((API.soAsfalt && API.soAsfalt(x, z, 1.1)) || (naCesti && naCesti(x, z, 1.2))) return 0;
    k *= sstep(2.4, 4.4, soRivDist(x, z) - n * 1.4); for (const j of API.soJambori || []) k *= sstep(j.b + 0.8, j.b + 2.2, Math.max(Math.abs(x - j.x), Math.abs(z - j.z)));
    return k;
  }
  function soGozdFill(naCesti) {
    const F = new Float32Array(SO_GW * SO_GH), T = API.T, w = (i, j) => { const v = soCanopy(i * 10 - 445, j * 10 - 405); return v < 2 ? 0 : sstep(0, 8, v + 1); };
    for (let b = 0; b < SO_GH; b++) for (let a = 0; a < SO_GW; a++) {
      const x = a * 2.5 - 448.75, z = b * 2.5 - 408.75, u = (x + 445) / 10, v = (z + 405) / 10, i = Math.floor(u), j = Math.floor(v), f = u - i, e = v - j;
      let k = lerp(lerp(w(i, j), w(i + 1, j), f), lerp(w(i, j + 1), w(i + 1, j + 1), f), e); if (k < 0.01) continue;
      const q = nrNear(x, z); if (q.i >= 0) k *= sstep(0.4, 3, Math.abs(q.lat) - (q.lat < 0 ? T.bl[q.i] : T.br[q.i])); F[b * SO_GW + a] = k;
    }
    const M = new Float32Array(SO_GW * SO_GH), I = soGozdM.image.data, B = (v) => clamp(Math.round(v * 255), 0, 255);
    for (let b = 0; b < SO_GH; b++) for (let a = 0; a < SO_GW; a++) {
      const k = b * SO_GW + a, x = a * 2.5 - 448.75, z = b * 2.5 - 408.75; if (F[k] <= 0.2) M[k] = soKosnja(x, z, naCesti) * (1 - sstep(0.02, 0.2, F[k]));
      const rob = a < 2 || b < 2 || a > SO_GW - 3 || b > SO_GH - 3, u = (x + 445) / 10, v = (z + 405) / 10, i = Math.floor(u), j = Math.floor(v); let l = 0, n = 0;   // (the picture's edge goes on for ever: plain grass there)
      for (const [p, q] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const s = soS2(i + p, j + q, 1), g = (p ? u - i : 1 - u + i) * (q ? v - j : 1 - v + j) + 0.01; if (s >= 0) { l += s * g; n += g; } }
      I[k * 4] = B(F[k]); I[k * 4 + 1] = B(soVzhod(x, z) ? M[k] : 0); I[k * 4 + 2] = B(n ? l / n : 0.5); I[k * 4 + 3] = B(rob ? 0.65 : soZel(x, z));
    }
    soGozdM.needsUpdate = true; soGozdM.px = F; soGozdM.ko = M;
  }
  const soGozdV = (x, z, ko) => { const F = soGozdM && (ko ? soGozdM.ko : soGozdM.px), a = Math.floor((x + 450) / 2.5), b = Math.floor((z + 410) / 2.5); return !F || a < 0 || b < 0 || a >= SO_GW || b >= SO_GH ? 0 : F[b * SO_GW + a]; };
  // a plant's own random numbers, from its place (the layers' R stays as it is), and clumps about c metres across
  const soHash = (x, z, k) => { let h = Math.imul(Math.round(x * 16) + k * 7919, 374761393) + Math.imul(Math.round(z * 16), 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const soGruce = (x, z, c, k) => { x /= c; z /= c; const i = Math.floor(x), j = Math.floor(z), f = x - i, e = z - j, h = (a, b) => soHash(a, b, k), s = f * f * (3 - 2 * f), t = e * e * (3 - 2 * e); return lerp(lerp(h(i, j), h(i + 1, j), s), lerp(h(i, j + 1), h(i + 1, j + 1), s), t); };
  // the sheet's cells: 0 dry grass, 1 green grass, 2 grass in seed, 3 yarrow, 4 reed, 5 sedge, 6 dock, 7 knapweed (0, 1, 2, 5 near neutral, tinted)
  function soTravaTex() {
    const C = 128, Q = 2, c = document.createElement('canvas'), r = rng(5861); c.width = C * 4 * Q; c.height = C * 2 * Q; const x = c.getContext('2d');
    const mix = (a, b) => (t) => `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`, sivo = (l) => mix([l, l * 0.98, l * 0.9], [255, 250, 232]);
    const el = (a, b, w, h, rot, st) => { x.fillStyle = st; x.beginPath(); x.ellipse(a, b, w, h, rot, 0, TAU); x.fill(); };
    const blade = (bx, lean, h, w, st) => {
      const tx = clamp(bx + lean, 5, C - 5), ty = C - Math.min(h, C - 5), mx = bx + (tx - bx) * 0.3, my = C - h * 0.62;
      x.fillStyle = st; x.beginPath(); x.moveTo(bx - w / 2, C); x.quadraticCurveTo(mx - w / 2, my, tx, ty); x.quadraticCurveTo(mx + w / 2, my, bx + w / 2, C); x.fill(); return [tx, ty];
    };
    const sop = (n, h0, h1, w0, w1, sp, st) => { for (let k = 0; k < n; k++) { const bx = 64 + (r() - 0.5) * 50; blade(bx, (bx - 64) * 0.8 + (r() - 0.5) * sp, h0 + r() * (h1 - h0), w0 + r() * (w1 - w0), st((k + r()) / n)); } };
    const cell = (k, f) => { x.save(); x.scale(Q, Q); x.beginPath(); x.rect((k % 4) * C, (k >> 2) * C, C, C); x.clip(); x.translate((k % 4) * C, (k >> 2) * C); f(); x.restore(); };
    cell(0, () => sop(74, 34, 122, 1.8, 3.6, 78, sivo(146)));
    cell(1, () => sop(88, 30, 116, 2, 4.2, 88, sivo(116)));
    cell(2, () => { sop(50, 28, 84, 1.8, 3.6, 76, sivo(126)); for (let k = 0; k < 13; k++) { const bx = 64 + (r() - 0.5) * 46, [a, b] = blade(bx, (bx - 64) * 0.7 + (r() - 0.5) * 40, 84 + r() * 34, 4, sivo(180)(0.4)); for (let q = 0; q < 4; q++) el(a + (r() - 0.5) * 5, b + 2 + q * 4.5, 3.4, 5, (r() - 0.5) * 0.8, sivo(190)(r())); } });
    cell(3, () => { sop(20, 25, 64, 5, 9, 80, mix([58, 78, 40], [116, 134, 74])); for (let k = 0; k < 9; k++) { const bx = 64 + (r() - 0.5) * 50, [a, b] = blade(bx, (bx - 64) * 0.9 + (r() - 0.5) * 30, 80 + r() * 34, 4, 'rgb(104,112,70)'); el(a, b + 4, 8, 3, 0, 'rgb(142,146,112)'); for (let q = 0; q < 6; q++) el(a + (r() - 0.5) * 14, b + (r() - 0.5) * 4, 2.6, 1.7, 0, 'rgb(196,194,172)'); } });
    cell(4, () => {
      const st = mix([112, 120, 62], [180, 172, 108]);
      for (let k = 0; k < 17; k++) {
        const bx = 64 + (r() - 0.5) * 66, [a, b] = blade(bx, (r() - 0.5) * 26, 88 + r() * 35, 5, st(r()));
        for (let q = 0; q < 3; q++) { const y = C - 25 - r() * 55, sd = r() < 0.5 ? -1 : 1, l = 18 + r() * 16; x.fillStyle = st(r()); x.beginPath(); x.moveTo(bx, y); x.quadraticCurveTo(bx + sd * l * 0.5, y - 14, bx + sd * l, y - 3); x.quadraticCurveTo(bx + sd * l * 0.5, y - 6, bx, y + 6); x.fill(); }
        if (k % 2) el(a, b + 8, 4.5, 11, (a - bx) * 0.02, 'rgb(142,116,92)');
      }
    });
    cell(5, () => sop(72, 36, 104, 2.2, 4.6, 134, sivo(108)));
    cell(6, () => {
      for (let k = 0; k < 3; k++) { const bx = 50 + k * 14, [a, b] = blade(bx, (r() - 0.5) * 30, 92 + r() * 28, 5, 'rgb(96,66,44)'); for (let q = 0; q < 9; q++) { const t = q / 18; el(a + (bx - a) * t + (r() - 0.5) * 6, b + (C - b) * t, 4.5, 5, 0, q % 2 ? 'rgb(96,62,42)' : 'rgb(118,80,54)'); } }
      sop(15, 28, 70, 13, 21, 96, mix([50, 80, 36], [112, 142, 66]));
    });
    cell(7, () => { sop(18, 28, 64, 4, 8, 72, mix([60, 82, 42], [120, 134, 80])); for (let k = 0; k < 11; k++) { const bx = 64 + (r() - 0.5) * 50, [a, b] = blade(bx, (bx - 64) * 0.8 + (r() - 0.5) * 34, 70 + r() * 44, 4, 'rgb(98,110,68)'); el(a, b + 2, 6.5, 5.5, 0, 'rgb(148,74,146)'); el(a, b - 1, 4.5, 2.8, 0, 'rgb(190,116,186)'); } });
    const t = new THREE.CanvasTexture(c); soLah(t); return t;
  }
  function soKarte() {   // one merged mesh per 128 m; a plant: two crossed cards leaning outwards (8 vertices), lit as the ground is
    const ch = new Map();
    return {
      n: 0,
      add(x, z, a, w, h, cell, col, y0) {
        const key = Math.floor(x / 128) + ',' + Math.floor(z / 128); let B = ch.get(key); if (!B) ch.set(key, B = { p: [], c: [], u: [], i: [] });
        const y = (y0 === undefined ? nrGround(x, z) : y0) - 0.05, u0 = (cell % 4) / 4 + 0.004, u1 = u0 + 0.242, v0 = (cell < 4 ? 0.5 : 0) + 0.004, v1 = v0 + 0.492;   // (the canvas's upper row is v 0.5–1)
        for (const b of [a, a + 1.75]) {
          const c = Math.cos(b) * w / 2, s = Math.sin(b) * w / 2, ox = -Math.sin(b) * h * 0.24, oz = Math.cos(b) * h * 0.24, n0 = B.p.length / 3;
          B.p.push(x - c, y, z - s, x + c, y, z + s, x + c + ox, y + h, z + s + oz, x - c + ox, y + h, z - s + oz); B.u.push(u0, v0, u1, v0, u1, v1, u0, v1);
          for (const f of [0.62, 0.62, 1.06, 1.06]) B.c.push(col[0] * f, col[1] * f, col[2] * f); B.i.push(n0, n0 + 1, n0 + 2, n0, n0 + 2, n0 + 3);
        }
        this.n++;
      },
      done(root, tex) {
        const m = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.38, side: THREE.DoubleSide });
        m.onBeforeCompile = (sh) => { soMokro(sh, '0.2');   // (the colour freed of the transparent texels round a blade, the blades kept at a distance, both faces lit from above)
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vSoD;').replace('#include <project_vertex>', '#include <project_vertex>\nvSoD = -mvPosition.z;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSoD;').replace('#include <map_fragment>', 'vec4 soT = texture2D(map, vUv); diffuseColor *= vec4(soT.rgb / max(soT.a, 0.05), min(1.0, soT.a * (1.0 + vSoD * 0.03)));')
            .replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront');
        };
        m.customProgramCacheKey = () => 'soTrava';
        for (const B of ch.values()) {
          const g = new THREE.BufferGeometry(), N = new Float32Array(B.p.length); for (let k = 1; k < N.length; k += 3) N[k] = 1;
          g.setAttribute('position', new THREE.Float32BufferAttribute(B.p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(B.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(B.u, 2)); g.setIndex(B.i);
          const o = new THREE.Mesh(g, m); o.name = 'rob'; o.userData.rob = o.userData.lj = true; o.receiveShadow = true; o.matrixAutoUpdate = false; o.updateMatrix(); root.add(o);
        }
      },
    };
  }
  function soHooks(o, T) {   // the plants the shared layers set along this track as cards (js/world-chase-bt6.js's snop and bush, js/world-realizem-bt.js's meadow)
    const B = API.chaseBt, tr = soKarte(), H = soHash, s0 = o.scen;
    const rast = (x, z, w, h, col, herb, a) => {
      const c = H(x, z, 3), X = x + (H(x, z, 1) - 0.5) * 0.8, Z = z + (H(x, z, 2) - 0.5) * 0.8, q = 0.8 + 0.18 * H(x, z, 4), m = 0.9 * q;
      if (soKosnja(X, Z, o.naCesti) > 0.5) return;   // (mown away)
      if (col[0] > 0.78 && col[2] > 0.66) return tr.add(X, Z, a, 0.6 + c * 0.4, 0.42 + c * 0.25, 3, [q, q, q]);
      if (col[2] > col[1] * 1.08) return tr.add(X, Z, a, 0.6 + c * 0.4, 0.5 + c * 0.3, 7, [q, q, q]);
      if (herb && c < 0.55) return tr.add(X, Z, a, clamp(w * 2, 0.8, 1.6), clamp(h * 1.4, 0.45, 0.95), 6, [q, q, q]);
      tr.add(X, Z, a, clamp(w * 2.3, 0.6, 1.6), clamp(h * 1.25, 0.3, 0.95), col[0] > col[1] * 0.97 ? (c < 0.55 ? 0 : 2) : c < 0.72 ? 1 : 2, [col[0] * m, col[1] * m, col[2] * m]);
    };
    const hk = (k, dflt, herb) => { const f = (g, x, y, z, w, h, col, R) => { if (API.T !== T) { B[k] = null; return B[dflt](g, x, y, z, w, h, col, R); } rast(x, z, w, h, col, herb, R() * TAU); }; f.so = true; B[k] = f; };
    hk('snop', 'tuft', false); hk('bush', 'cushion', true);
    const rec = {
      x: 0, z: 0, on: false,
      put(col, h) { if (!rec.on) return; rec.on = false; rast(rec.x, rec.z, 0.42, clamp(h, 0.3, 0.6), col, false, H(rec.x, rec.z, 5) * TAU); },
      triON(a, b, c, na, nb, nc, inn, ca, cb) { rec.put(cb, b[1] - a[1]); }, triO(a, b, c, col, inn, cb) { rec.put(cb || col, b[1] - a[1]); }, quadO() {}, quadUp() {}, triUp() {},
    };
    o.scen = Object.create(s0, { get: { value: (x, z) => API.ROCK_SMOOTH && API.T === T ? (rec.x = x, rec.z = z, rec.on = true, rec) : s0.get(x, z) } });   // (the meadow's cones and balls)
    return tr;
  }
  function soRob(tr, o) {   // this world's own growth: at the foot of the barriers, thinning out into the meadow; on the stream's banks
    const T = API.T, P = API.NR, H = soHash, grn = [0.42, 0.53, 0.25], str = [0.55, 0.52, 0.31], free = (x, z, m) => soZel(x, z) > 0.21 && !(API.soAsfalt && API.soAsfalt(x, z, m)) && !o.naCesti(x, z, m);
    const sop = (x, z, big, y) => {
      const a = H(x, z, 21), c = H(x, z, 22), d = H(x, z, 23), dry = sstep(0.42, 0.74, P.n3(x * 0.7 - 60, z * 0.7 + 210)), t = clamp(dry * 0.75 + (d - 0.35) * 0.6, 0, 1), q = 0.82 + 0.18 * a, n = 0.78 + 0.16 * a;
      const cell = c < 0.06 ? 3 : c < 0.1 ? 7 : c < (dry > 0.5 ? 0.14 : 0.22) ? 6 : t > 0.5 ? (c < 0.68 ? 0 : 2) : c < 0.76 ? 1 : 2, real = cell === 3 || cell === 7 || cell === 6;
      tr.add(x, z, a * 19, (0.6 + d * 0.55) * big, (cell === 6 ? 0.55 + d * 0.3 : 0.3 + d * 0.34) * big, cell, real ? [n, n, n] : [0, 1, 2].map(k => lerp(grn[k], str[k], t) * q), y);
    };
    for (let s = 0; s < T.len; s += 0.6) for (const side of [-1, 1]) {
      const i = T.idx(s), h1 = H(s, side, 31), h2 = H(s, side, 32), h3 = H(s, side, 33); if (soPaved(i, side)) continue;
      const at = (off, big, m) => {
        const d = side * ((side > 0 ? T.br[i] : T.bl[i]) + off), al = (h2 - 0.5) * 1.4, x = T.px[i] + T.nx[i] * d + T.tx[i] * al, z = T.pz[i] + T.nz[i] * d + T.tz[i] * al, nn = nrNear(x, z);
        if ((nn.i >= 0 && nn.dd < 0.2) || o.excluded(x, z) || !free(x, z, 0.7)) return; const g = soGruce(x, z, 4, 35); if (h3 > m + (g - 0.5) * 1.6 || soGozdV(x, z, true) > 0.5) return; sop(x, z, big * (0.8 + 0.5 * g));
      };
      at(0.25 + h1 * 0.95, 1.05, 0.68); at(1.1 + h1 * h1 * 11, 0.92, 0.3);
    }
    for (const side of [-1, 1]) {   // low tufts over the sand's outer edge
      const E = soPesekRob(T, side), bar = side > 0 ? T.br : T.bl;
      for (let s = 0; s < T.len; s += 0.4) {
        const i = T.idx(s), e = E[i]; if (!e) continue; const h1 = H(s, side, 71), h2 = H(s, side, 72), x0 = T.px[i], z0 = T.pz[i], g = soGruce(x0, z0, 3, 73); if (h2 > 0.16 + g * 0.8) continue;
        const d = Math.min(bar[i] - 0.2, e - 0.25 + h1 * h1 * 1.6), al = (h2 - 0.4) * 0.8, x = x0 + T.nx[i] * side * d + T.tx[i] * al, z = z0 + T.nz[i] * side * d + T.tz[i] * al; sop(x, z, 0.5 + 0.34 * g, T.hy[i] + o.vergeAt(i, side, d));
      }
    }
    const go = 0.6;   // the stream's banks: tussocks of sedge over the water's edge, reed in clumps on the lip, seeding and rank grass out into the meadow, mud showing between
    for (const { x, z, rot, b } of API.soJambori || []) {   // under a lattice pylon, where the mower does not reach: tall seeding grass, docks, knapweed
      const c = Math.cos(rot), s = Math.sin(rot), r = b + 0.5, m = Math.round(r * r * 4 * 2.4 * go);
      for (let q = 0; q < m; q++) {
        const h1 = H(x + q * 1.7, z, 81), h2 = H(x + q * 1.7, z, 82), h3 = H(x + q * 1.7, z, 83), h4 = H(x + q * 1.7, z, 84), u = (h1 * 2 - 1) * r, v = (h2 * 2 - 1) * r, X = x + c * u - s * v, Z = z + s * u + c * v, n = 0.74 + 0.36 * h3, w = h4 < 0.1;
        if (nrDist(X, Z) < 90 && Math.max(Math.abs(u), Math.abs(v)) < r * (0.62 + 0.38 * h4)) tr.add(X, Z, h3 * 19, 0.65 + h1 * 0.4, (w ? 0.55 : 0.4) + h3 * 0.4, h4 < 0.05 ? 6 : w ? 7 : h4 < 0.42 ? 2 : 1, w ? [0.7 * n, 0.7 * n, 0.66 * n] : h4 < 0.42 ? [0.52 * n, 0.52 * n, 0.3 * n] : [0.36 * n, 0.46 * n, 0.18 * n]);
      }
    }
    for (const { pts, nrm, ok } of API.soTok || []) for (let k = 0; k < pts.length - 1; k++) {
      if (!ok[k] || !ok[k + 1]) continue; const [ax, az] = pts[k], [bx, bz] = pts[k + 1], m = Math.max(2, Math.round(Math.hypot(bx - ax, bz - az) / 0.34 * go));
      for (let q = 0; q < m; q++) for (const sd of [-1, 1]) for (let v = 0; v < 3; v++) {
        const t = (q + H(ax + q, az + sd * 3 + v, 41)) / m, hw = lerp(pts.hw[k], pts.hw[k + 1], t), cx = lerp(ax, bx, t), cz = lerp(az, bz, t), w = 43 + v * 3 + sd, h1 = H(cx, cz, w), h2 = H(cx, cz, w + 17), h3 = H(cx, cz, w + 34);
        const e = v === 0 ? 0.92 * hw + 0.28 * h1 : v === 1 ? 1.12 * hw + 1.2 * h1 : 1.7 * hw + 3 * h1, x = cx + lerp(nrm[k][0], nrm[k + 1][0], t) * sd * e, z = cz + lerp(nrm[k][1], nrm[k + 1][1], t) * sd * e, nn = nrNear(x, z);
        if (nrDist(x, z) > 90 || (nn.i >= 0 && nn.dd < 1) || !free(x, z, 0.4)) continue;   // (not `excluded` here: the stream excludes itself)
        const g = soGruce(x, z, 3, 71), c = soGruce(x, z, 5, 51), n = 0.78 + 0.4 * h3, a = h2 * 19, y = nrGround(x, z) + soBreg(e, hw) - 0.05;
        if (v === 0) { if (g > 0.36) tr.add(x, z, a, 0.75 + h2 * 0.5, 0.45 + h3 * 0.4, 5, [0.36 * n, 0.45 * n, 0.19 * n], y); }
        else if (v === 1) { if (c > 0.5 && h3 < 0.35 + (c - 0.5) * 6) tr.add(x, z, a, 0.75 + h2 * 0.45, 1.05 + h1 * 0.8, 4, [0.62 * n, 0.67 * n, 0.46 * n], y); else if (h3 < 0.7) { const d = h2 < 0.08; tr.add(x, z, a, 0.6 + h2 * 0.4, 0.5 + h1 * 0.5, d ? 6 : h2 < 0.5 ? 2 : 1, d ? [0.62 * n, 0.62 * n, 0.58 * n] : h2 < 0.5 ? [0.52 * n, 0.5 * n, 0.3 * n] : [0.31 * n, 0.39 * n, 0.16 * n], y); } }
        else if (h3 < 0.62 - 0.3 * h1) tr.add(x, z, a, 0.7 + h2 * 0.5, 0.32 + h2 * 0.3, h2 < 0.4 ? 2 : 1, h2 < 0.4 ? [0.54 * n, 0.52 * n, 0.31 * n] : [0.34 * n, 0.42 * n, 0.18 * n], y);
      }
    }
    const as = API.soAsfalt;   // the grass creeps in over the edge of the asphalt beside the circuit
    for (const Q of (as && as.robovi) || []) for (let k = 0; k < Q.length; k += 2) {
      const e = (k + 2) % Q.length, ax = Q[k], az = Q[k + 1], l = Math.hypot(Q[e] - ax, Q[e + 1] - az); if (l < 0.5) continue; const ux = (Q[e] - ax) / l, uz = (Q[e + 1] - az) / l;
      for (let t = 0.2; t < l; t += 0.55) {
        const mx = ax + ux * t, mz = az + uz * t; if (nrDist(mx, mz) > 90) continue; const h1 = H(mx, mz, 61), h2 = H(mx, mz, 62), g = soGruce(mx, mz, 4, 66); if (h2 > 0.3 + g * 0.65) continue;
        const sd = as(mx - uz * 0.5, mz + ux * 0.5, 0.05) ? -1 : 1, of = sd * (0.06 + h1 * h1 * 0.8), x = mx - uz * of, z = mz + ux * of, nn = nrNear(x, z);
        if ((nn.i >= 0 && nn.dd < 0.4) || !free(x, z, 0.03)) continue; sop(x, z, 0.62 + 0.4 * g);
      }
    }
  }
  const soNs = (u, v) => { const D = soNoise.px || (soNoise.px = soNoise.image.getContext('2d').getImageData(0, 0, 256, 256).data), i = ((Math.floor(u * 256) % 256) + 256) % 256, j = 255 - ((Math.floor(v * 256) % 256) + 256) % 256, q = (j * 256 + i) * 4; return [D[q] / 255, D[q + 1] / 255, D[q + 2] / 255]; };
  function soTon(x, z, vc, av) {   // the ground's own colour at a place as soGround works it out there: [r, g, b, light, dryness, bareness]
    const A = soNs(x * 0.0079, z * 0.0079), B = soNs(x * 0.034 + A[1] * 0.3, z * 0.034 + A[2] * 0.3), C = soNs(x * 0.15 + B[0] * 0.12, z * 0.15 + B[1] * 0.12);
    let r = vc[0] * av[0], g = vc[1] * av[1], b = vc[2] * av[2]; const k = clamp((g - Math.max(r, b)) * 8, 0, 1), L = r * 0.3 + g * 0.59 + b * 0.11, f = lerp(1, 0.84 + 0.32 * (A[2] * 0.5 + B[0] * 0.5), k);
    r = lerp(r, lerp(L, r, 0.72) * 0.98, k * 0.85) * f; g = lerp(g, lerp(L, g, 0.72) * 0.95, k * 0.85) * f; b = lerp(b, lerp(L, b, 0.72) * 0.88, k * 0.85) * f;
    return [r, g, b, r * 0.299 + g * 0.587 + b * 0.114, (A[0] * 0.5 + B[1] * 0.5 - 0.5) * 0.9 + (C[1] - 0.5) * 0.4 + clamp((0.66 - soZel(x, z)) * 3, 0, 1) * 0.6 - 0.18, sstep(0.62, 0.84, B[0] * 0.5 + C[1] * 0.5)];
  }
  /* The mown grass beside the road and the meadow's near edge, tuft by tuft: two crossed cards each, in the ground's own colour at its place. One instanced mesh per 32 m (64 m at low detail); each tuft shows up
     to its own distance and sinks into the ground beyond it, so a mesh draws only as many as its distance from the camera asks for */
  function soSopi(root, S, gMat, tex) {
    const T = API.T, N = T.N, o = S.o, r = rng(5881), KB = soKerb(T), W = soWear(T), E = [-1, 1].map(sd => soPesekRob(T, sd)), av = (gMat.map && gMat.map.avgCol) || [0.35, 0.49, 0.22], vg = API.rbLook.sosnova.vg;
    const dens = 0.55, r0 = 12, r1 = 24, CE = 64, ch = new Map(), B = (v) => clamp(Math.round(v * 255), 0, 255);
    const free = (x, z, m) => soZel(x, z) > 0.21 && !(API.soAsfalt && API.soAsfalt(x, z, m)) && !o.naCesti(x, z, m);
    const put = (x, y, z, w, h, vc, tall) => {
      const koR = 0.75, t = soTon(x, z, vc, av), gz = soGozdV(x, z), ko = tall ? soGozdV(x, z, true) : 0; if (r() < t[5] * 0.8 || r() < gz * 0.8 || r() < ko * koR) return; if (ko > 0.3) { h *= 1 - 0.62 * ko; w *= 1 - 0.3 * ko; tall = false; }
      const c = r(), dry = Math.max(sstep(-0.1, 0.55, t[4] + (r() - 0.5) * 1.1) * 0.8, ko * 0.62), f = 1.3 * (0.8 + 0.4 * r()) * (1 - 0.3 * gz) * (1 - 0.3 * dry), L = t[3], cell = dry > 0.42 ? (tall && c < 0.4 ? 2 : 0) : tall && c < 0.22 ? 2 : c < 0.8 ? 1 : 5;
      const key = Math.floor(x / CE) + ',' + Math.floor(z / CE); let q = ch.get(key); if (!q) ch.set(key, q = { p: [], b: [], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] });
      q.p.push(x, y, z); q.b.push(B(lerp(t[0], L * 1.4, dry) * f), B(lerp(t[1], L * 1.24, dry) * f), B(lerp(t[2], L * 0.78, dry) * f), cell, B(r()), B(w / 1.2), B(h / 1.2), 0);
      [x, y, z].forEach((v, k) => { q.lo[k] = Math.min(q.lo[k], v); q.hi[k] = Math.max(q.hi[k], v); });
    };
    for (let i = 0; i < N; i++) for (const side of [-1, 1]) {
      if (soPaved(i, side)) continue; const j = (i + 1) % N, sd = side > 0 ? 1 : 0, e = E[sd][i], bar = (side > 0 ? T.br : T.bl)[i], wr = W[sd][i], d0 = e ? e + 0.3 : T.w + (KB[sd][i] ? T.curbW + 0.06 : 0.07);
      const zone = (a, b, m, fn) => {
        if (b - a < 0.05) return; let c = (b - a) * T.ds * m * dens; c = Math.floor(c) + (r() < c % 1 ? 1 : 0);
        while (c-- > 0) { const f = r(), d = a + r() * (b - a); fn(lerp(T.px[i], T.px[j], f) + lerp(T.nx[i], T.nx[j], f) * side * d, lerp(T.pz[i], T.pz[j], f) + lerp(T.nz[i], T.nz[j], f) * side * d, d, f); }
      };
      const inn = (x, z, d, f) => {   // (beside the road: short, thin where the cars run wide)
        const g = soGruce(x, z, 2.2, 91); if (r() < wr * 0.8 * (1 - sstep(0.2, 1.6, d - d0)) || r() > 0.55 + g * 0.9 || !free(x, z, 0.04)) return;
        put(x, lerp(T.hy[i] + o.vergeAt(i, side, d), T.hy[j] + o.vergeAt(j, side, d), f), z, 0.13 + r() * 0.13, 0.05 + r() * 0.07 + g * 0.04, vg, false);
      };
      zone(d0, Math.min(d0 + 0.55, bar - 0.1), 15, inn); zone(d0 + 0.55, Math.min(d0 + 2.2, bar - 0.1), 10, inn); zone(d0 + 2.2, bar - 0.1, 5, inn);
      zone(bar + 0.6, bar + 17, 1.3, (x, z) => {   // (behind the barrier: the meadow, taller)
        const nn = nrNear(x, z); if ((nn.i >= 0 && nn.dd < 0.3) || !free(x, z, 0.25) || o.excluded(x, z)) return;
        const g = soGruce(x, z, 5, 92); put(x, nrGround(x, z), z, 0.3 + r() * 0.4, 0.16 + r() * 0.22 + g * 0.14, API.nrGCol ? API.nrGCol(x, z) : vg, true);
      });
    }
    const g0 = new THREE.BufferGeometry(), P = [], U = [], NN = [];
    for (const c of [0, 1]) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { P.push(u - 0.5, v, c); U.push(u, v); NN.push(0, 1, 0); }
    g0.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g0.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g0.setAttribute('normal', new THREE.Float32BufferAttribute(NN, 3)); g0.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
    const m = new THREE.MeshLambertMaterial({ map: tex, alphaTest: 0.38, side: THREE.DoubleSide }), dyn = o.out.dyn, wind = dyn.wind || (dyn.wind = { value: 0 }); m.color.copy(gMat.color);
    m.onBeforeCompile = (sh) => { soMokro(sh, '0.2');   // (iP the foot; iC colour and cell; iQ turn, width, height, rank: the last ranks go first with the distance)
      sh.uniforms.uWind = wind;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 iP; attribute vec4 iC, iQ; uniform float uWind; varying vec3 vSoC; varying float vSoD;')
        .replace('#include <uv_vertex>', 'float soK = floor(iC.w * 255.0 + 0.5); vUv = vec2((mod(soK, 4.0) + 0.016 + uv.x * 0.968) / 4.0, ((soK < 3.5 ? 1.0 : 0.0) + 0.008 + uv.y * 0.984) / 2.0);')
        .replace('#include <begin_vertex>', `float soR = ${r0.toFixed(1)} + iQ.w * ${(r1 - r0).toFixed(1)}, soF = 1.0 - smoothstep(soR * 0.78, soR, length((modelViewMatrix * vec4(iP, 1.0)).xyz)), soA = iQ.x * 6.2832 + position.z * 1.75, soB = iQ.y * 1.2, soH = iQ.z * 1.2 * soF, soP = iP.x * 0.31 + iP.z * 0.23, soU = position.y * soH * 0.16;
          vec3 transformed = iP + vec3(cos(soA) * position.x * soB - sin(soA) * position.y * soH * 0.24 + soU * sin(uWind * 2.1 + soP), position.y * soH - 0.02, sin(soA) * position.x * soB + cos(soA) * position.y * soH * 0.24 + soU * 0.7 * sin(uWind * 1.63 + soP * 1.3));
          vSoC = iC.rgb * (0.5 + 0.72 * position.y);`)
        .replace('#include <project_vertex>', '#include <project_vertex>\nvSoD = -mvPosition.z;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSoC; varying float vSoD;')
        .replace('#include <map_fragment>', 'vec4 soT = texture2D(map, vUv); diffuseColor *= vec4(vSoC * soT.rgb / max(soT.a, 0.05), min(1.0, soT.a * (1.0 + vSoD * 0.03)));')
        .replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront');
    };
    m.customProgramCacheKey = () => 'soSopi0';
    for (const q of ch.values()) {
      const n = q.p.length / 3, R = Array.from({ length: n }, (v, k) => k); for (let k = n - 1; k > 0; k--) { const j = Math.floor(r() * (k + 1)), t = R[k]; R[k] = R[j]; R[j] = t; }
      const p = new Float32Array(n * 3), c = new Uint8Array(n * 4), d = new Uint8Array(n * 4);
      R.forEach((k, t) => { for (let e = 0; e < 3; e++) p[t * 3 + e] = q.p[k * 3 + e]; for (let e = 0; e < 4; e++) { c[t * 4 + e] = q.b[k * 8 + e]; d[t * 4 + e] = q.b[k * 8 + 4 + e]; } d[t * 4 + 3] = B(1 - t / n); });
      const G = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'uv', 'normal']) G.setAttribute(k, g0.attributes[k]); G.setIndex(g0.index); G.instanceCount = n;
      G.setAttribute('iP', new THREE.InstancedBufferAttribute(p, 3)); G.setAttribute('iC', new THREE.InstancedBufferAttribute(c, 4, true)); G.setAttribute('iQ', new THREE.InstancedBufferAttribute(d, 4, true));
      const C = q.lo.map((v, k) => (v + q.hi[k]) / 2), H = q.lo.map((v, k) => (q.hi[k] - v) / 2); G.boundingSphere = new THREE.Sphere(new THREE.Vector3(...C), Math.hypot(...H) + 1.2);
      const M = new THREE.Mesh(G, m); M.name = 'rob'; M.userData.rob = M.userData.lj = true; M.receiveShadow = true; M.matrixAutoUpdate = false; M.updateMatrix(); root.add(M);
      M.onBeforeRender = (R, sc, cam) => { const e = cam.matrixWorld.elements, a = Math.hypot(...C.map((v, k) => Math.max(Math.abs(e[12 + k] - v) - H[k], 0))); G.instanceCount = Math.ceil(n * clamp((r1 - a) / (r1 - r0), 0, 1)); };
    }
  }
  /* The woods, tree by tree. One picture sheet, 4 x 4 cells: 0, 1 Scots pine, 2, 3 birch, 4, 5 oak, 6, 7 shrubs, 8 a dead branch, 9 fern, 10 bilberry, 11 a cut end; the last row bark: old pine,
     young pine (orange), birch, oak. A crown: bunches of leaves on its boughs' ends, cards which turn to the camera (and to the sun in the shadow pass) and are lit by the crown's round shape */
  API.soTeks = () => ({ noise: soNoise, zemlja: soZemlja, mok: SO_MOK, luza: soLuza }); API.soPn = soPn;   // (js/world-sosnova-obcestje.js: the asphalt beside the circuit)
  function soListTex() {
    const C = 256, q = 0.5, c = document.createElement('canvas'), r = rng(5893); c.width = c.height = 1024 * q; const x = c.getContext('2d');
    const col = (a, b, t) => { t = clamp(t, 0, 1); return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * t)).join(',')})`; };
    const cell = (k, f) => { x.save(); x.scale(q, q); x.beginPath(); x.rect((k % 4) * C, (k >> 2) * C, C, C); x.clip(); x.translate((k % 4) * C, (k >> 2) * C); f(); x.restore(); };
    const list = (a, b, l, w, rot, st) => { const c = Math.cos(rot) * l / 2, s = Math.sin(rot) * l / 2, u = -Math.sin(rot) * w, v = Math.cos(rot) * w; x.fillStyle = st; x.beginPath(); x.moveTo(a - c, b - s); x.quadraticCurveTo(a + u, b + v, a + c, b + s); x.quadraticCurveTo(a - u, b - v, a - c, b - s); x.fill(); };
    const vej = (a, b, u, v, w, st, k) => { x.strokeStyle = st; x.lineWidth = w; x.lineCap = 'round'; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo((a + u) / 2 + (k || 0), (b + v) / 2 + Math.abs(k || 0) * 0.6, u, v); x.stroke(); };
    const gr = (m, R0, rr, n, l, w, lo, hi, tw) => {   // broad leaves: m clumps about the middle, the lower ones first, each dark below and light on top
      const K = []; for (let k = 0; k < m; k++) { const a = k * 2.4 + r(), d = Math.sqrt((k + 0.4) / m) * R0; K.push([128 + Math.cos(a) * d, 128 + Math.sin(a) * d * 0.94, rr * (0.78 + r() * 0.46)]); }
      K.sort((a, b) => b[1] - a[1]); for (const [a, b] of K) vej(128, 146, a, b, 4, tw, (r() - 0.5) * 26);
      for (const [a, b, s] of K) for (let t = 0; t < 3; t++) for (let k = 0; k < n; k++) {
        const g = r() * TAU, d = Math.sqrt(r()) * s * (1 - t * 0.17), u = a + Math.cos(g) * d - t * 1.5, v = b + Math.sin(g) * d * 0.86 - t * 5;
        list(u, v, l * (0.75 + r() * 0.5), w * (0.75 + r() * 0.5), r() * TAU, col(lo, hi, 0.06 + t * 0.27 + (b - v) / s * 0.24 + (128 - b) / 256 * 0.34 + (r() - 0.5) * 0.3)); }
    };
    const vis = (m, lo, hi) => {   // birch: thin twigs which hang
      const K = []; for (let k = 0; k < m; k++) K.push([30 + (k + r()) / m * 196, 18 + r() * 86, 84 + r() * 74]); K.sort((a, b) => b[1] - a[1]);
      for (const [a, b, l] of K) {
        const dx = (a - 128) * 0.12 + (r() - 0.5) * 34, e = Math.min(l, 246 - b); vej(a, b, a + dx, b + e, 2.4, 'rgb(96,72,60)', (r() - 0.5) * 12);
        for (let t = 0; t < 2; t++) for (let k = 0; k < 24; k++) { const f = (k + r()) / 24, w = 13 * (1 - f * 0.55); list(clamp(a + dx * f + (r() - 0.5) * 2 * w, 9, 247), clamp(b + e * f + (r() - 0.5) * 9, 9, 247), 11 + r() * 5, 5 + r() * 2, 1.57 + (r() - 0.5) * 1.7, col(lo, hi, 0.08 + t * 0.34 + (1 - f) * 0.34 + (r() - 0.5) * 0.34)); }
      }
    };
    const igl = (m, lo, hi) => {   // Scots pine: brushes of needles on the twigs' ends, spreading upwards
      const K = []; for (let k = 0; k < m; k++) { const a = k * 2.4 + r() * 0.8, d = Math.sqrt((k + 0.5) / m); K.push([128 + Math.cos(a) * d * 84, 146 + Math.sin(a) * d * 66]); }
      K.sort((a, b) => b[1] - a[1]); for (const [a, b] of K) vej(128, 190, a, b + 4, 4.5, 'rgb(112,78,54)', (r() - 0.5) * 34);
      for (const [a, b] of K) for (let t = 0; t < 3; t++) for (let k = 0; k < 30; k++) {
        const g = -1.57 + (r() - 0.5) * (4.1 - t * 0.7), l = (24 + r() * 13) * (1 - t * 0.12), u = a + (r() - 0.5) * 22, v = b + (r() - 0.5) * 12 - t * 4;
        x.strokeStyle = col(lo, hi, 0.05 + t * 0.29 - Math.sin(g) * 0.16 + (146 - b) / 200 * 0.3 + (r() - 0.5) * 0.26); x.lineWidth = 2.6; x.beginPath(); x.moveTo(u, v); x.lineTo(clamp(u + Math.cos(g) * l, 7, 249), clamp(v + Math.sin(g) * l, 7, 249)); x.stroke(); }
    };
    cell(0, () => igl(11, [30, 44, 28], [126, 146, 92])); cell(1, () => igl(9, [32, 46, 32], [132, 150, 100]));
    cell(2, () => vis(17, [48, 66, 28], [158, 174, 86])); cell(3, () => vis(14, [50, 68, 28], [166, 178, 84]));
    cell(4, () => gr(10, 68, 35, 30, 19, 8, [32, 46, 22], [134, 154, 74], 'rgb(76,64,50)')); cell(5, () => gr(8, 66, 38, 34, 19, 8, [32, 46, 22], [142, 158, 76], 'rgb(76,64,50)'));
    cell(6, () => gr(12, 76, 29, 28, 14, 6, [36, 54, 24], [146, 168, 84], 'rgb(88,74,58)')); cell(7, () => gr(10, 72, 32, 30, 16, 6, [38, 54, 26], [150, 164, 90], 'rgb(88,74,58)'));
    cell(8, () => { const v = (a, b, g, l, w, n) => { const u = a + Math.cos(g) * l, z = b + Math.sin(g) * l; vej(a, b, u, z, w, col([88, 74, 60], [150, 134, 116], r()), (r() - 0.5) * l * 0.2); if (n) for (let k = 0; k < 5; k++) { const f = 0.25 + k * 0.16; v(a + (u - a) * f, b + (z - b) * f, g + (k % 2 ? 1 : -1) * (0.5 + r() * 0.5), l * (0.56 - f * 0.26), w * 0.5, n - 1); } }; v(14, 140, -0.05, 226, 9, 2); });
    cell(9, () => { for (let k = 0; k < 11; k++) { const g = -1.57 + (k - 5) * 0.25 + (r() - 0.5) * 0.16, l = 128 + r() * 86, bx = 128 + (k - 5) * 5, cx = bx + Math.cos(g) * l * 0.5, cy = 250 + Math.sin(g) * l * 0.72, ex = bx + Math.cos(g) * l, ey = 250 + Math.sin(g) * l * 0.9;   // (fronds)
      for (let q = 2; q < 22; q++) { const t = q / 22, e = 1 - t, px = e * e * bx + 2 * e * t * cx + t * t * ex, py = e * e * 250 + 2 * e * t * cy + t * t * ey, w = 30 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.86)); for (const sd of [-1, 1]) list(clamp(px + sd * w * 0.5, 8, 248), clamp(py - 3, 8, 248), w, 4.4, sd * -0.45, col([52, 74, 30], [142, 162, 78], 0.15 + t * 0.4 + r() * 0.4)); } } });
    cell(10, () => { for (let t = 0; t < 4; t++) for (let k = 0; k < 120; k++) { const a = r() * Math.PI, d = Math.sqrt(r()) * (112 - t * 10), u = 128 + Math.cos(a) * d, v = 246 - Math.sin(a) * d * 0.82; list(u, v, 11 + r() * 5, 5.4, r() * TAU, col([38, 52, 26], [128, 142, 70], 0.04 + t * 0.2 + (246 - v) / 260 + (r() - 0.5) * 0.3)); } });
    cell(11, () => { x.fillStyle = 'rgb(168,136,98)'; x.fillRect(0, 0, C, C); for (let k = 12; k > 0; k--) { x.strokeStyle = k % 2 ? 'rgb(140,108,74)' : 'rgb(186,154,114)'; x.lineWidth = 5; x.beginPath(); x.ellipse(126 + r() * 4, 130, k * 10, k * 9.6, r(), 0, TAU); x.stroke(); } });
    const plo = (st, n, w, h, lo, hi) => { x.fillStyle = st; x.fillRect(0, 0, C, C); for (let k = 0; k < n; k++) { const a = r() * C, b = r() * C, u = w * (0.6 + r() * 0.8), v = h * (0.5 + r()), t = col(lo, hi, r()); x.fillStyle = t; for (const d of [-C, 0, C]) { x.beginPath(); x.ellipse(a + d, b, u, v, (r() - 0.5) * 0.24, 0, TAU); x.fill(); } } };
    cell(12, () => plo('rgb(48,39,33)', 170, 11, 25, [94, 78, 66], [150, 130, 112])); cell(13, () => plo('rgb(126,76,48)', 150, 12, 18, [140, 86, 54], [204, 144, 96]));
    cell(14, () => { plo('rgb(206,202,192)', 60, 20, 16, [196, 191, 180], [232, 229, 220]); for (let k = 0; k < 46; k++) { const a = r() * C, b = r() * C, w = 8 + r() * r() * 58; x.fillStyle = col([44, 40, 38], [120, 112, 104], r()); x.beginPath(); x.ellipse(a, b, w, 1.6 + r() * 4, (r() - 0.5) * 0.1, 0, TAU); x.fill(); } });
    cell(15, () => { x.fillStyle = 'rgb(52,45,38)'; x.fillRect(0, 0, C, C); for (let k = 0; k < 74; k++) { const a = r() * C; let b = -20; x.strokeStyle = col([86, 76, 64], [140, 128, 110], r()); x.lineWidth = 5 + r() * 6; x.beginPath(); x.moveTo(a, b); for (let e = 0; e < 7; e++) { b += 24 + r() * 26; x.lineTo(a + (r() - 0.5) * 16, b); } x.stroke(); } });
    const t = new THREE.CanvasTexture(c); soLah(t); return t;
  }
  class SoKr {   // (indexed; aK: a leaf card's corner from its middle, in the view's plane; L: [near | both | far | far, and without a shadow])
    constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.K = []; this.L = [[], [], [], []]; }
    v(x, y, z, a, b, c, col, f, u, v, k, l) { this.P.push(x, y, z); this.N.push(a * 127, b * 127, c * 127); this.C.push(col[0] * f * 180, col[1] * f * 180, col[2] * f * 180); this.U.push(u, v); this.K.push(k, l); }
    list(l, x, y, z, n, col, f, cell, s, rot, m) {
      const c = Math.cos(rot) * s, e = Math.sin(rot) * s, u0 = (cell & 3) / 4 + 0.003, v0 = 0.753 - (cell >> 2) / 4, i = this.P.length / 3;
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = a * c - b * e, q = a * e + b * c; this.v(x, y, z, n[0], n[1], n[2], col, f * (1 + 0.13 * q / s), u0 + (a * m + 1) * 0.122, v0 + (b + 1) * 0.122, p, q); }
      this.L[l].push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    les(l, A, B, ra, rb, m, cell, col, fa, fb, va, vb) {   // a piece of wood between two points, m sides
      let dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2]; const d = Math.hypot(dx, dy, dz) || 1; dx /= d; dy /= d; dz /= d;
      let ux = Math.abs(dy) > 0.8 ? 1 : 0, uy = Math.abs(dy) > 0.8 ? 0 : 1, uz = 0; const q = ux * dx + uy * dy; ux -= q * dx; uy -= q * dy; uz -= q * dz; const h = Math.hypot(ux, uy, uz); ux /= h; uy /= h; uz /= h;
      const wx = dy * uz - dz * uy, wy = dz * ux - dx * uz, wz = dx * uy - dy * ux, i = this.P.length / 3, u0 = (cell & 3) / 4 + 0.012, v0 = 0.762 - (cell >> 2) / 4;
      for (let k = 0; k <= m; k++) { const a = k * TAU / m, c = Math.cos(a), s = Math.sin(a), nx = ux * c + wx * s, ny = uy * c + wy * s, nz = uz * c + wz * s, u = u0 + 0.226 * k / m;
        this.v(A[0] + nx * ra, A[1] + ny * ra, A[2] + nz * ra, nx, ny, nz, col, fa, u, v0 + va * 0.226, 0, 0); this.v(B[0] + nx * rb, B[1] + ny * rb, B[2] + nz * rb, nx, ny, nz, col, fb, u, v0 + vb * 0.226, 0, 0);
        if (k < m) { const e = i + k * 2; this.L[l].push(e, e + 1, e + 3, e, e + 3, e + 2); } }
    }
    lezi(l, Q, col, f, cell) { const i = this.P.length / 3, u0 = (cell & 3) / 4 + 0.003, v0 = 0.753 - (cell >> 2) / 4; Q.forEach((p, k) => this.v(p[0], p[1], p[2], 0, 1, 0, col, f, u0 + (k === 1 || k === 2 ? 0.244 : 0), v0 + (k > 1 ? 0.244 : 0), 0, 0)); this.L[l].push(i, i + 1, i + 2, i, i + 2, i + 3); }
    mesh(mat, dep, R) {
      const g = new THREE.BufferGeometry(), [J, B, F, F2] = this.L, n = this.P.length / 3, I = J.concat(B, F, F2), se = B.length + F.length, U = Uint8Array.from(this.C, (v) => clamp(v, 0, 255));
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.N), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(U, 3, true));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.U), 2)); g.setAttribute('aK', new THREE.BufferAttribute(new Float32Array(this.K), 2)); g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1));
      g.computeBoundingSphere(); g.boundingSphere.radius += 2; const m = new THREE.Mesh(g, mat), C = g.boundingSphere, set = (near) => g.setDrawRange(near ? 0 : J.length, near ? J.length + B.length : B.length + F.length + F2.length), sen = () => g.setDrawRange(J.length, se);
      sen(); m.onBeforeRender = (_r, _s, cam) => { const e = cam.matrixWorld.elements; set(Math.hypot(e[12] - C.center.x, e[14] - C.center.z) < C.radius + R); };
      m.onAfterRender = sen;   // (the shadow pass before the next frame draws the simple trees)
      m.name = 'so-gozd'; m.castShadow = m.receiveShadow = true; m.customDepthMaterial = dep; m.matrixAutoUpdate = false; return m;
    }
  }
  function soDrevesa(root, S, D) {
    const T = API.T, o = S.o, q = 0.5, ss = 1.3, R1 = 16, r = rng(5897), ch = new Map(), UP = [0, 1, 0], W1 = [1, 1, 1];
    const at = (x, z) => { const k = Math.floor(x / 64) + ',' + Math.floor(z / 64); let g = ch.get(k); if (!g) ch.set(k, g = new SoKr()); return g; }, rr = (a, b) => a + r() * (b - a);
    const nrm = (x, y, z) => { const d = Math.hypot(x, y, z) || 1; return [x / d, y / d, z / d]; };
    const free = (x, z, m, b) => { const nn = nrNear(x, z); return !(nn.i >= 0 && nn.dd < b) && !o.excluded(x, z) && !(API.soAsfalt && API.soAsfalt(x, z, m)) && !o.naCesti(x, z, m) && soRivDist(x, z) > 1.3; };
    // a lobe of a crown: cards about its shell, more of them above; O: the crown's middle
    let nk = 0, dal = false;   // (every third lobe casts the shadow, and only within 32 m of the road)
    const kep = (g, c, a, b, n, s, cell, col, O, f0, rot) => {
      const put = (l, k, m, sz) => { const t = k * 2.4 + r() * 0.9, y = 1 - 1.62 * (k + 0.5) / m, h = Math.sqrt(Math.max(0, 1 - y * y)), e = rr(0.62, 0.98), dx = Math.cos(t) * h, dz = Math.sin(t) * h, X = c[0] + dx * a * e, Y = c[1] + y * b * e, Z = c[2] + dz * a * e;
        const v = nrm(X - O[0], (Y - O[1]) * 0.9, Z - O[2]); g.list(l, X, Y, Z, nrm(dx * 0.55 + v[0] * 0.6, y * 0.55 + v[1] * 0.6 + 0.4, dz * 0.55 + v[2] * 0.6), col, f0 * (0.6 + 0.24 * (y + 0.62) + 0.14 * h) * rr(0.9, 1.1), cell + (r() < 0.5 ? 1 : 0), sz * rr(0.85, 1.15), (r() - 0.5) * rot, r() < 0.5 ? 1 : -1); };
      const m = Math.max(3, Math.round(n * q)); for (let k = 0; k < m; k++) put(0, k, m, s * ss); put(dal || nk++ % 3 ? 3 : 2, 0, 1, s * 1.95);
    };
    // a stem: h high from its foot, bent a little; returns the point at a share of its height
    const deb = (g, x, y, z, h, ra, top, bark, col, near) => {
      const bx = rr(-0.05, 0.05) * h, bz = rr(-0.05, 0.05) * h, p = (t) => [x + bx * t * t, y - 0.12 + (h + 0.12) * t, z + bz * t * t], rad = (t) => ra * (1 - 0.74 * t) * (t < 0.03 ? 1.4 : 1), n = Math.max(2, Math.min(9, Math.round(h * top / 2.4))), c = (t) => (typeof bark === 'function' ? bark(t) : bark);
      for (let k = 0; k < n; k++) { const a = k * top / n, b = (k + 1) * top / n; g.les(0, p(a), p(b), rad(k ? a : 0), rad(b), near, c((a + b) / 2), col, k ? 0.95 : 0.6, 0.95, k % 2, 1 - k % 2); }
      const m = top * 0.5, l2 = dal ? 3 : 2; g.les(l2, p(0), p(m), rad(0.02), rad(m), 3, c(m / 2), col, 0.75, 0.95, 0, 1); g.les(l2, p(m), p(top), rad(m), rad(top), 3, c(m + top / 4), col, 0.95, 0.95, 1, 0); return [p, rad];
    };
    const veja = (g, A, B, ra, bark, col) => g.les(0, A, B, ra, ra * 0.4, 3, bark, col, 0.85, 0.75, 0, 0.8);
    const bor = (g, x, y, z, h, R) => {
      const k0 = h < 6 ? 0.14 : h < 10 ? 0.34 : rr(0.5, 0.62), c = rr(0.9, 1.08), col = [c * rr(0.94, 1.1), c, c * rr(0.9, 1.06)], [p, rad] = deb(g, x, y, z, h * 0.96, 0.05 + h * 0.0118, 1, (t) => (t < 0.42 || h < 6 ? 12 : 13), W1, 6), n = h < 6 ? 5 : h < 12 ? 6 : 8, O = p(0.75); O[1] -= h * 0.06;
      for (let k = 0; k < n; k++) {
        const f = (k + 0.4) / n, t = lerp(k0, 0.97, f), a = k * 2.4 + r() * 0.8, e = R * (1.02 - 0.86 * Math.pow(f, 1.5)) * rr(0.62, 1), B = p(t), Q = [B[0] + Math.cos(a) * e, B[1] + e * 0.2, B[2] + Math.sin(a) * e], w = R * rr(0.46, 0.62) * (1 - 0.3 * f);
        kep(g, Q, w, w * 0.5, 8, w * 0.68, 0, col, O, 0.94 + 0.16 * f, 0.7); if (e > 0.7) veja(g, p(Math.max(0.05, t - 0.04)), Q, rad(t) * 0.42 + 0.015, 13, W1);
      }
      if (h > 9) for (let k = 0; k < 5; k++) { const t = rr(0.26, k0), a = r() * TAU, l = rr(0.5, 1.7), B = p(t); veja(g, B, [B[0] + Math.cos(a) * l, B[1] + rr(-0.25, 0.2) * l, B[2] + Math.sin(a) * l], 0.035, 12, [0.8, 0.78, 0.76]); }   // (dead boughs below the crown)
    };
    const breza = (g, x, y, z, h, R) => {
      const st = h < 6 ? 3 : r() < 0.25 ? 2 : 1, ye = r() < 0.22 ? 1 : 0, c = rr(0.92, 1.1), col = [c * (ye ? 1.12 : rr(0.92, 1.04)), c, c * (ye ? 0.72 : rr(0.85, 1))];
      for (let e = 0; e < st; e++) {
        const a0 = e * 2.1 + r(), d = st > 1 ? 0.3 + h * 0.03 : 0, H = h * (e ? rr(0.72, 0.92) : 1), X = x + Math.cos(a0) * d, Z = z + Math.sin(a0) * d, [p, rad] = deb(g, X, y, Z, H, 0.03 + H * 0.0082, 0.95, 14, W1, 5), k0 = h < 6 ? 0.2 : rr(0.3, 0.4), n = Math.max(3, Math.round((h < 6 ? 5 : 8) / Math.sqrt(st))), O = p(0.6);
        for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, t = lerp(k0, 0.98, f), w = R * (0.5 + 0.34 * Math.sin(Math.PI * Math.min(1, f * 0.8 + 0.22))) * (st > 1 ? 0.78 : 1) * (1 - 0.42 * f), a = k * 2.4 + r(), l = w * 0.66, B = p(t), Q = [B[0] + Math.cos(a) * l, B[1] - w * 0.12, B[2] + Math.sin(a) * l];
          kep(g, Q, w, w * 0.95, 8, w * 0.66, 2, col, O, 0.94 + 0.14 * f, 0.5); if (k % 2 === 0) veja(g, p(Math.max(0.05, t - 0.05)), Q, rad(t) * 0.4 + 0.012, 14, [0.8, 0.76, 0.72]); }
      }
    };
    const hrast = (g, x, y, z, h, R) => {
      const c = rr(0.88, 1.08), col = [c * rr(0.92, 1.12), c, c * rr(0.84, 1.02)], k0 = h < 7 ? 0.2 : 0.34, [p, rad] = deb(g, x, y, z, h * 0.8, 0.06 + h * 0.0185, 1, 15, W1, 7), n = h < 7 ? 6 : 10, O = p(0.72);
      for (let k = 0; k < n; k++) {
        const f = (k + 0.3) / n, t = lerp(k0 + 0.1, 1.08, f), a = k * 2.4 + r() * 0.7, e = R * (0.7 - 0.62 * Math.pow(f, 1.8)) * rr(0.82, 1.1), B = p(Math.min(1, t)), Q = [B[0] + Math.cos(a) * e, y + h * (0.32 + 0.52 * f) + (h < 7 ? -0.1 * h : 0), B[2] + Math.sin(a) * e], w = R * rr(0.4, 0.52);
        kep(g, Q, w, w * 0.8, 8, w * 0.62, 4, col, O, 0.92 + 0.16 * f, 1.7); if (e > 0.6) veja(g, p(clamp(t * 0.8 - 0.08, 0.12, 0.9)), Q, rad(t * 0.8) * 0.45 + 0.02, 15, W1);
      }
    };
    const grm = (g, x, y, z, h) => {   // a bush, leaves down to the ground
      const c = rr(0.85, 1.08), col = [c * rr(0.92, 1.12), c, c * rr(0.82, 1)], n = h > 1.6 ? 11 : 7, w = h * rr(0.5, 0.7), O = [x, y + h * 0.3, z];
      kep(g, [x, y + h * 0.5, z], w, h * 0.44, n, h * 0.33, 6, col, O, 1, 1.4); g.list(1, x, y + h * 0.3, z, UP, col, 0.42, 6, h * 0.36, 0, 1);
    };
    const tree = (x, z, sp, h, wid) => { dal = nrDist(x, z) > 32; const y = nrGround(x, z), g = at(x, z); if (h < 3.2) grm(g, x, y, z, Math.max(1.5, h)); else (sp === 0 ? bor : sp === 1 ? breza : hrast)(g, x, y, z, h, wid * SO_WOODS.cr[sp]); };
    for (const [x, z, sp, h, wid] of D) tree(x, z, sp, h, wid);
    const tla = (g, x, z, s, cell, col, f) => { const y = nrGround(x, z); g.list(0, x, y + s * 0.82, z, UP, col, f, cell, s, (r() - 0.5) * 0.24, r() < 0.5 ? 1 : -1); };
    for (let j = 0; j < 62; j++) for (let i = 0; i < 78; i++) {   // what stands and lies between (only where the edge does not hide it): thinner trees, bushes at the edge, ferns, bilberries, dead wood
      const cx = i * 10 - 445, cz = j * 10 - 405, v = soCanopy(cx, cz); if (v < 2) continue; const dr = nrDist(cx, cz); if (dr > 130) continue;
      const rob = [[-10, 0], [10, 0], [0, -10], [0, 10]].some(([a, b]) => soCanopy(cx + a, cz + b) < 2), P = () => [cx + rr(-5.5, 5.5), cz + rr(-5.5, 5.5)];
      if (v >= 8 && dr < 60 && rob) { const [x, z] = P(); if (free(x, z, 1, 1.6)) { const h = v * rr(0.5, 0.84), b = r() < 0.45 ? 1 : 0; tree(x, z, b, h, h * (b ? 0.5 : 0.52)); } }
      for (let k = 0, n = rob ? (v < 8 ? 3 : 4) : dr < 25 ? (v < 8 ? 2 : 1) : 0; k < n; k++) { const [x, z] = P(); if (free(x, z, 1, 1.4)) grm(at(x, z), x, nrGround(x, z), z, rr(0.8, v < 4 ? 1.7 : 2.6)); }
      if (dr < 75) for (let k = 0, n = Math.round((v < 6 ? 5 : 11) * q); k < n; k++) { const [x, z] = P(), b = soGruce(x, z, 7, 95); if (free(x, z, 0.5, 0.8)) tla(at(x, z), x, z, b > 0.55 ? rr(0.3, 0.5) : rr(0.2, 0.34), b > 0.55 ? 9 : 10, [rr(0.8, 1.02), rr(0.86, 1), rr(0.72, 0.95)], 0.86); }
      if (v >= 8 && dr < 90) {
        if (r() < 0.55) { const [x, z] = P(), a = r() * TAU, l = rr(1.6, 5), X = x + Math.cos(a) * l, Z = z + Math.sin(a) * l, b = r() < 0.4 ? 14 : 12, w = rr(0.06, 0.16); if (free(x, z, 0.6, 1) && free(X, Z, 0.6, 1)) at(x, z).les(0, [x, nrGround(x, z) + w * 0.7, z], [X, nrGround(X, Z) + w * 0.6, Z], w, w * 0.6, 5, b, [0.86, 0.84, 0.8], 0.9, 0.9, 0, 1); }   // (a fallen stem)
        if (r() < 0.5) { const [x, z] = P(), w = rr(0.14, 0.26), h = rr(0.2, 0.42), y = nrGround(x, z); if (free(x, z, 0.6, 1)) { const g = at(x, z); g.les(0, [x, y - 0.1, z], [x, y + h, z], w * 1.35, w, 7, 12, [0.9, 0.88, 0.86], 0.6, 1, 0, 0.3); const e = w * 0.98; g.lezi(0, [[x - e * 0.8, y + h, z - e * 0.8], [x + e * 0.8, y + h, z - e * 0.8], [x + e * 0.8, y + h, z + e * 0.8], [x - e * 0.8, y + h, z + e * 0.8]], W1, 0.95, 11); } }   // (a stump)
        for (let k = 0; k < 2; k++) { const [x, z] = P(); if (!free(x, z, 0.6, 1)) continue; const a = r() * TAU, l = rr(0.6, 1.3), c = Math.cos(a) * l, s = Math.sin(a) * l; at(x, z).lezi(0, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([e, f]) => { const X = x + e * c - f * s, Z = z + e * s + f * c; return [X, nrGround(X, Z) + 0.05, Z]; }), [0.9, 0.86, 0.8], 0.9, 8); }   // (boughs on the ground)
      }
    }
    const r3 = rng(5903), V = (a, b) => a + r3() * (b - a);   // heather in flower on the sand at the woods' sunny edge, in clumps (its own numbers: all the rest stays where it was)
    for (let j = 0; j < 62; j++) for (let i = 0; i < 78; i++) {
      const cx = i * 10 - 445, cz = j * 10 - 405; if (soCanopy(cx, cz) < 2 || nrDist(cx, cz) > 75) continue;
      if (![[-10, 0], [10, 0], [0, -10], [0, 10]].some(([a, b]) => soCanopy(cx + a, cz + b) < 2)) continue;
      for (let k = 0; k < 5; k++) {
        const X = cx + V(-11, 11), Z = cz + V(-11, 11), m = Math.round(V(10, 22) * q), R = V(0.8, 2.3), t = V(0.9, 1.08), w = soGozdV(X, Z); if (w > 0.45 || w < 0.01) continue;
        for (let e = 0; e < m; e++) { const a = e * 2.4 + r3(), d = Math.sqrt((e + 0.5) / m) * R, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d, s = V(0.22, 0.36) * 1.25, g = r3() < 0.22;   // (some of it out of flower)
          if (!free(x, z, 0.5, 0.9)) continue; at(x, z).list(0, x, nrGround(x, z) + s * 0.8, z, UP, g ? [0.86, 0.8, 0.8] : [1.38 * t, V(0.62, 0.74), 1.41 * t], 1, 10, s, V(-0.12, 0.12), r3() < 0.5 ? 1 : -1); }
      }
    }
    const tex = soListTex(); S.out.ownTex.push(tex); const dyn = o.out.dyn, wind = dyn.wind || (dyn.wind = { value: 0 });
    const turn = (sh) => {   // (the meshes stand at 0, unturned: modelViewMatrix is the view, the sun's in the shadow pass)
      sh.uniforms.uWind = wind; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aK; uniform float uWind; varying float vSoD;')
        .replace('#include <begin_vertex>', `vec3 transformed = position + vec3(modelViewMatrix[0][0], modelViewMatrix[1][0], modelViewMatrix[2][0]) * aK.x + vec3(modelViewMatrix[0][1], modelViewMatrix[1][1], modelViewMatrix[2][1]) * aK.y;
          transformed.xz += step(0.0001, abs(aK.x)) * 0.05 * vec2(sin(uWind * 1.7 + position.x * 0.5 + position.y), sin(uWind * 1.3 + position.z * 0.5 + position.y * 0.7));`)
        .replace('#include <project_vertex>', '#include <project_vertex>\nvSoD = -mvPosition.z;');
    };
    const mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: 0.42, side: THREE.DoubleSide }), dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.4 }); mat.color.setScalar(255 / 180);
    mat.onBeforeCompile = (sh) => { soMokro(sh, '0.14');
      turn(sh); sh.vertexShader = sh.vertexShader.replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\ntransformedNormal = normalize(transformedNormal + vec3(aK * 0.3, 0.0));');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vSoD;').replace('#include <map_fragment>', 'vec4 soT = texture2D(map, vUv); diffuseColor *= vec4(soT.rgb / max(soT.a, 0.05), min(1.0, soT.a * (1.0 + vSoD * 0.03)));')
        .replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront').replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront');
    };
    mat.customProgramCacheKey = () => 'soGozd'; dep.onBeforeCompile = turn; dep.customProgramCacheKey = () => 'soGozdS';
    for (const g of ch.values()) root.add(g.mesh(mat, dep, R1));
  }
  let soSoil = null;   // (this build's patches: begun in soExtra, before the roadside layers, drawn in soAfter)
  const soKerb = (T) => T._soKerb || (T._soKerb = [-1, 1].map(side => { const a = new Uint8Array(T.N); for (let i = 0; i < T.N; i++) if (T.curb[i] && (side * T.k[i] > 0 || Math.abs(T.k[i]) > 1 / 70)) a[i] = 1; return a; }));   // (where the builder draws a kerb: js/world-rbring.js)
  /* the strip: grains and dry blades over the asphalt's outer edge where no kerb closes it, trodden soil behind a kerb. Only a look: the asphalt keeps its width */
  function soEdge(soft, vergeAt, gapped) {
    const T = API.T, N = T.N, P = API.NR, W = soWear(T), KB = soKerb(T), KE = soKonec(T);
    for (const side of [-1, 1]) {
      const cu = (i) => KB[side > 0 ? 1 : 0][i], wr = W[side > 0 ? 1 : 0], E = soPesekRob(T, side); let pr = -1, pg = null;
      const row = (g, i) => { const w = T.w, k = cu(i), cw = k ? T.curbW : 0, x0 = T.px[i], z0 = T.pz[i], n = P.n3(x0 * 0.9 + 33, z0 * 0.9 + side * 40), a = clamp(0.62 + wr[i] * 0.35 + (n - 0.5) * 0.5, 0.25, 1);
        const e = w + cw, O = k ? [e - 0.3, e - 0.04, e + 0.1, e + 0.5 + wr[i] * 0.5, e + 1.15 + wr[i] * 1.0] : [w - 0.8 - wr[i] * 0.5, w - 0.24, w + 0.03, w + 0.36 + wr[i] * 0.45, w + 0.95 + wr[i] * 1.1], A = [0, 0.13 + wr[i] * 0.16 + (n - 0.5) * 0.12, 0.5 + a * 0.12, 0.55 + a * 0.4, 0], Q = [0, 0, k ? 0.3 : 0.55, 1, 1];
        const pts = O.map((o, q) => [x0 + T.nx[i] * side * o, T.hy[i] + (q < 2 ? (k ? (KE[side > 0 ? 1 : 0][i] ? 0.048 : 0.1) : 0.036) : q === 2 ? (k ? 0.05 : 0.04) : vergeAt(i, side, o) + 0.03), z0 + T.nz[i] * side * o]), v = 0.92 + n * 0.16, col = O.map((o, q) => soTla(v, A[q], Q[q])), U = pts.map(soft.uv);
        return side > 0 ? g.row(pts, col, U) : g.row(pts.reverse(), col.reverse(), U.reverse()); };
      for (let i = 0; i <= N; i++) { const a = i % N, b = (i + 1) % N; if (E[a] || E[b] || gapped(a, side) || gapped(b, side) || cu(a) !== cu(b)) { pr = -1; continue; }
        const g = soft.get(T.px[a], T.pz[a], 'r'); if (pr < 0 || pg !== g) pr = row(g, a); if (i === N) break; const q = row(g, b); g.link(pr, q, 0, 4); pr = q; pg = g; }
    }
  }
  // the outer edge of the sand (m from the road's middle, 0 where there is none), as the builder draws it (js/world-rbring.js: `o1`)
  function soPesekRob(T, side) {   // (its ends rounded off over 30 m, none past the barrier)
    const out = new Float32Array(T.N), o0 = T.w + T.curbW, bar = side > 0 ? T.br : T.bl;
    for (const [a, b, sd, wd] of T.def.gravelStrips || []) if (sd === side) for (let d = a; d < b; d += T.ds) {
      const f = clamp(Math.min((d - a) / 30, (b - d) / 30), 0, 1), i = T.idx(T.startS + d);
      out[i] = Math.max(o0 + 0.04, Math.min(o0 + wd * Math.max(0.04, Math.sqrt(1 - (1 - f) * (1 - f))), bar[i] - 0.3)); }
    return out;
  }
  function soPesek(soft, vergeAt) {   // the sand lies there after the orthophoto; how it ends: washed and thrown out into the grass (assumed), not a line
    const T = API.T, N = T.N, P = API.NR, KB = soKerb(T), KE = soKonec(T);
    for (const side of [-1, 1]) {
      const E = soPesekRob(T, side); let pr = -1, pg = null;
      const row = (g, i) => { const e = E[i], x0 = T.px[i], z0 = T.pz[i], n = P.n3(x0 * 0.7 + 90, z0 * 0.7 + side * 20), f = P.n3(x0 * 0.23 + 40, z0 * 0.23), b = T.w + T.curbW, v = 0.94 + n * 0.14, m = Math.max(b + 0.12, e + 0.03), k = KB[side > 0 ? 1 : 0][i];
        const O = [b - 0.42 - f * 0.5, b - 0.05, b + 0.05, lerp(b, m, 0.35), lerp(b, m, 0.7), m, e + 0.35 + n * 0.6, e + 0.9 + f * 1.8], A = [0, 0.16 + n * 0.16, 0.96, 1, 1, 0.94, 0.5, 0], col = O.map((o, q) => soTla(v, A[q], o - T.w, 1));
        const pts = O.map((o, q) => [x0 + T.nx[i] * side * o, T.hy[i] + (q < 2 ? (k ? (KE[side > 0 ? 1 : 0][i] ? 0.05 : 0.1) : 0.04) : Math.max(vergeAt(i, side, o) + 0.065, q < 6 ? 0.062 : -9)), z0 + T.nz[i] * side * o]), U = pts.map(soft.uv);   // (the shared sand lies level with the road: this lies on it, some of it thrown over the kerb)
        return side > 0 ? g.row(pts, col, U) : g.row(pts.reverse(), col.reverse(), U.reverse()); };
      for (let i = 0; i <= N; i++) { const a = i % N, b = (i + 1) % N; if (!E[a] || !E[b]) { pr = -1; continue; }
        const g = soft.get(T.px[a], T.pz[a], 'r'); if (pr < 0 || pg !== g) pr = row(g, a); if (i === N) break; const q = row(g, b); g.link(pr, q, 0, 7); pr = q; pg = g; }
    }
  }
  /* the shade at the foot of the barriers, both sides of their line: a rail stands on posts and lets the sky through, a wall and tyres do not. The shadow
     map draws the sun's shadow only, and NIZKA has the least of it: without this the barriers float over the grass */
  function soSenceOgraj(soft, vergeAt, kind) {
    const T = API.T, N = T.N, KJ = [[[-0.5, 0.05, 0.4, 1.0], 0.4], [[-0.8, 0.08, 0.5, 1.4], 0.66], [[-0.95, 0.1, 1.15, 2.1], 0.72]]; let n = 0;
    for (const side of [-1, 1]) {
      const b = side > 0 ? T.br : T.bl; let pr = -1, pg = null, pk = -1;
      const row = (g, i, k) => { const [D, a] = KJ[k], pts = D.map(d => { const o = b[i] + d, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, v = vergeAt(i, side, o); return [x, (v < -5 ? nrGround(x, z) : T.hy[i] + v) + 0.075, z]; }), col = D.map((d, q) => soTla(1, q % 3 ? a : 0, 1, 2)), U = pts.map(soft.uv);
        return side > 0 ? g.row(pts, col, U) : g.row(pts.reverse(), col.reverse(), U.reverse()); };
      for (let i = 0; i < N; i++) { const j = (i + 1) % N, k = kind(i, side); if (!(k >= 0 && k <= 2) || Math.abs(b[i] - b[j]) > 2) { pr = -1; continue; }
        const g = soft.get(T.px[i], T.pz[i], 'r'); if (pr < 0 || pg !== g || pk !== k) pr = row(g, i, k); const q = row(g, j, k); g.link(pr, q, 0, 3); pr = q; pg = g; pk = k; n++; }
    }
    return n;
  }
  // no strip where the asphalt goes on past the road's edge: the wide asphalt right of the finish straight, the links joining it (js/world-sosnova-obcestje.js)
  function soPaved(i, side) {
    const T = API.T, s = i * T.ds; for (const v of T.def.verge || []) if (v[side > 0 ? 3 : 2] === 'asphalt' && s >= v[0] - 2 && s <= v[1] + 2) return true;
    if (!API.soAsfalt) return false; const o = T.w + (soKerb(T)[side > 0 ? 1 : 0][i] ? T.curbW : 0) + 0.7; return API.soAsfalt(T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o, 0.6);
  }
  /* ---- kerbs and the painted lines: painted concrete in 1 m blocks (their place, width and height are Core's and the shared builder's). One sheet
     1.5 m across and 8 m along: chipped paint, joints, cracks, grain; the rest by the place: each block's own tone, rubber on the road's side, soil and moss
     on the outer lip. The wear is an assumption (docs/proge/sosnova.md) ---- */
  function soRobnikTex() {
    const S = API.LOD && !API.LOD.tier ? 1 : 2, W = 128 * S, H = 512 * S, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), im = c.createImageData(W, H), D = im.data, r = rng(5150), n1 = soPn(16, 71), n2 = soPn(64, 72), n3 = soPn(200, 73), n4 = soPn(6, 74), q = 1.5 / 8;
    const BET = [150, 146, 136], RD = [194, 46, 34], BE = [226, 222, 211];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const u = (x + 0.5) / W, v = 1 - (y + 0.5) / H, m = v * 8, k = Math.floor(m), f = m - k, a = u * q, A = n1(a, v), B = n2(a, v), G = n3(a, v), V = n4(a, v), e = Math.min(f, 1 - f), P = k % 2 ? RD : BE;   // (k odd: red, as on the shared sheet)
      const rob = Math.max(0, 1 - u / 0.13) * 0.17 + Math.max(0, 1 - e / 0.07) * 0.16 + Math.max(0, (u - 0.86) / 0.14) * 0.1, w = sstep(0.6, 0.68, A * 0.34 + B * 0.42 + G * 0.24 + rob + (V - 0.5) * 0.24);
      const pt = (0.84 + 0.2 * A + 0.1 * (G - 0.5)) * (1 - 0.16 * sstep(0.5, 0.8, B)), bt = 0.62 + 0.5 * G + 0.2 * (B - 0.5), fuga = 1 - 0.74 * (1 - sstep(0.008, 0.02, e + (B - 0.5) * 0.008)), z = (r() - 0.5) * 12, o = (y * W + x) * 4;
      for (let t = 0; t < 3; t++) D[o + t] = clamp(lerp(P[t] * pt, BET[t] * bt, w) * fuga + z, 0, 255); D[o + 3] = 255;
    }
    c.putImageData(im, 0, 0);
    c.lineCap = 'round';   // (cracks across a block, chipped along)
    for (let k = 0; k < 15; k++) { let x = r() < 0.5 ? 0 : W * r() * 0.6, y = H * r(); c.strokeStyle = `rgba(38,34,30,${0.5 + r() * 0.4})`; c.lineWidth = (0.7 + r() * 0.9) * S / 2 + 0.3; c.beginPath(); c.moveTo(x, y); for (let j = 0, n = 5 + r() * 9; j < n; j++) { x += W * (0.05 + r() * 0.08); y += (r() - 0.5) * 9 * S; c.lineTo(x, y); } c.stroke(); }
    const t = soTexOf(cv); t.repeat.set(1, 0.25); return t;   // (the builder's v: metres / 2)
  }
  /* the circuit's own asphalt from above, 11 m across (the whole road) and about 64 m along, the way it was laid and has aged: two passes of the paver with the joint between them,
     a day's work ending at a seam across, stones of the aggregate, more of them where the binder has worn off, cracks open and poured, a few repairs with their tarred edges, parts crazed at
     the edges, dust and sand along both sides. How worn it is, and where, is assumed (docs/proge/sosnova.md): one picture, so all of it costs one look, as the shared one did */
  function soCestaTex() {
    const S = soNiz() ? 1 : 2, W = 256 * S, H = 1024 * S, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'), im = c.createImageData(W, H), D = im.data, r = rng(5390), q = 11 / 64, n0 = soPn(5, 91), n1 = soPn(17, 92), n2 = soPn(61, 93), n3 = soPn(230, 94), px = W / 11, py = H / 64, G = 0.17, C = 377;
    const SEK = [[[0, 1], [0.37, 0.93], [0.79, 1.05]], [[0, 0.96], [0.16, 1.06], [0.61, 0.985]]], gx = new Float32Array(80 * C * 2); for (let k = 0; k < gx.length; k++) gx[k] = r() * 0.9;   // (each pass: from where along, how light)
    const NET = [[0.9, 9, 0.8, 2.6], [10, 27.5, 0.9, 3.4], [6.2, 44, 0.7, 2], [1.1, 55, 0.7, 1.8]], KRP = [[1.1, 17.6, 2.3, 3.4], [7.3, 36.4, 1.7, 5.2], [4.6, 58.2, 2.6, 1.9]];   // (crazed: middle and half sizes; repairs: corner and sizes; m)
    const seam = (y) => 5.5 + (n1(0.31, y / 64) - 0.5) * 0.16;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = (i + 0.5) / px, v = (j + 0.5) / H, y = v * 64, u = x / 11 * q, A = n0(u, v), B = n1(u, v), E = n2(u, v), F = n3(u, v), L = SEK[x < seam(y) ? 0 : 1], o = (j * W + i) * 4;
      let t = 1; for (const [a, k] of L) if (v >= a) t = k;
      const go = sstep(0.5, 0.72, A * 0.45 + B * 0.4 + E * 0.15), rb = Math.min(x, 11 - x), pr = sstep(0.42, 0.7, B * 0.55 + E * 0.45), z = r();   // (go: the binder worn off, the stones bare)
      let k = t * (0.86 + 0.2 * A + 0.1 * B + 0.09 * (E - 0.5) + (0.1 + 0.12 * go) * (F - 0.5) + 0.07 * go) + (r() - 0.5) * (0.1 + 0.12 * go), w = 0.35 + 0.5 * go;
      if (z < 0.02 + 0.045 * go) k += 0.16 + r() * 0.2; else if (z > 0.965) k -= 0.13;
      for (const [cx, cy, rx, ry] of NET) { const e = Math.hypot((x - cx) / rx, (y - cy) / ry) + (E - 0.5) * 0.5; if (e > 1) continue; let a = 9, b = 9; const ix = Math.floor(x / G), iy = Math.floor(y / G);
        for (let g = -1; g < 2; g++) for (let h = -1; h < 2; h++) { const m = (((iy + g + C) % C) * 80 + ix + h + 1) * 2, d = Math.hypot((ix + h + gx[m]) * G - x, (iy + g + gx[m + 1]) * G - y); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
        k *= 1 - 0.5 * Math.min(1, (1 - e) * 2.4) * Math.max(0, 1 - (b - a) / 0.045); }
      for (const [x0, y0, a, b] of KRP) if (x > x0 && x < x0 + a && y > y0 && y < y0 + b) { k = 0.8 + 0.08 * B + 0.12 * (F - 0.5) + (r() - 0.5) * 0.1; w = 0.1; }
      const ds = Math.max(0, 1 - rb / (0.25 + 1.5 * pr)) * (0.45 + 0.55 * F) + 0.22 * pr * go;   // dust and sand
      const R = 104 + 7 * w, Gr = 105 + 4 * w, Bl = 107 - 2 * w; D[o] = clamp(lerp(R * k, 152 * (0.8 + 0.3 * F), ds * 0.62), 0, 255); D[o + 1] = clamp(lerp(Gr * k, 135 * (0.8 + 0.3 * F), ds * 0.62), 0, 255); D[o + 2] = clamp(lerp(Bl * k, 105 * (0.8 + 0.3 * F), ds * 0.62), 0, 255); D[o + 3] = 255;
    }
    c.putImageData(im, 0, 0); c.setTransform(px, 0, 0, py, 0, 0); c.lineCap = c.lineJoin = 'round';
    const crta = (P, w, col) => { c.strokeStyle = col; c.lineWidth = w; for (const d of [-64, 0, 64]) { c.beginPath(); P.forEach(([x, y], i) => (i ? c.lineTo(x, y + d) : c.moveTo(x, y + d))); c.stroke(); } };
    const hod = (x, y, an, n, st, j) => { const P = [[x, y]]; let e = 0; for (let i = 0; i < n; i++) { e = e * 0.6 + (r() - 0.5) * j; x += Math.cos(an + e) * st; y += Math.sin(an + e) * st; P.push([x, y]); } return P; };
    const poka = (P, w) => { crta(P, w * 4, 'rgba(40,40,42,0.13)'); crta(P, w, 'rgba(28,28,30,0.68)'); }, smola = (P, w) => { crta(P, w + 0.03, 'rgba(34,34,37,0.35)'); crta(P, w, 'rgba(35,35,38,0.74)'); };
    const JO = []; for (let y = 0; y <= 64; y += 0.4) JO.push([seam(y), y]); crta(JO, 0.12, 'rgba(48,48,50,0.24)'); poka(JO.slice(0, 48), 0.03); smola(JO.slice(47, 80), 0.07); poka(JO.slice(79, 161), 0.022); crta([[0, 0], [11, 0.03]], 0.12, 'rgba(46,46,48,0.45)'); smola([[0, 0], [11, 0.03]], 0.06);
    SEK.forEach((L, k) => { for (const [a, t] of L) if (a) { const y = a * 64, P = k ? [[seam(y), y], [11, y + 0.05]] : [[0, y], [seam(y), y + 0.04]]; crta(P, 0.1, 'rgba(48,48,50,0.4)'); if (t > 1) smola(P, 0.07); else poka(P, 0.03); } });
    for (const [x, y, a, b] of KRP) smola([[x, y], [x + a, y], [x + a, y + b], [x, y + b], [x, y]], 0.075);
    for (const [x, y, an, n, s] of [[0, 5.5, 0.12, 22, 0], [11, 13.2, 3.05, 19, 1], [0, 24.6, -0.1, 12, 1], [11, 32.4, 3.3, 15, 0], [5.4, 40.6, 0.2, 14, 0], [0, 49.7, 0.05, 17, 0], [11, 52.6, 3.1, 30, 1], [0, 62.1, 0.1, 12, 0], [3.1, 26.5, 1.5, 30, 0], [8.2, 3.4, 1.62, 38, 0], [2.4, 35.2, 1.6, 26, 1], [9.2, 45.4, 1.5, 16, 0]]) {
      const P = hod(x, y, an, n, 0.24, 1.1); if (s) smola(P, 0.07); else { poka(P, 0.026); for (const [a, b] of P) if (r() < 0.12) poka(hod(a, b, an + (r() < 0.5 ? 1 : -1) * (0.7 + r() * 0.7), 3 + r() * 5 | 0, 0.17, 1.3), 0.02); } }
    const t = soTexOf(cv); t.flipY = false; return t;
  }
  // a kerb does not end square: its last row laid down to the road and the soil
  const soKonec = (T) => T._soKonec || (T._soKonec = soKerb(T).map(K => K.map((v, i) => v && (!K[(i + 1) % T.N] || !K[(i + T.N - 1) % T.N]) ? 1 : 0)));
  function soRobniki(root, S) {
    const T = API.T, E = soKonec(T), lok = (m, key, frag) => { if (m.userData.so) return; m.userData.so = 1; m.onBeforeCompile = (sh) => soWorld(sh, frag); m.customProgramCacheKey = () => key + '0'; m.needsUpdate = true; };
    const kd = [], K = root.children, OFF = [-0.02, 0.14, T.curbW - 0.12, T.curbW + 0.02], Y = [0.032, 0.036, 0.034, -0.03];
    for (const h of [0, 1]) for (let i = 0; i < T.N; i++) if (E[h][i]) kd.push([i, h ? 1 : -1]);
    let crte = null;
    for (let q = 0; q < K.length; q++) { const o = K[q], m = o.material; if (!o.isMesh || !m) continue;
      if (m === S.out.asphaltMat && !crte) { const n = K[q + 1]; if (n && n.isMesh && n.material && !n.material.map && n.material.vertexColors) crte = n.material; }
      if (!m.map || !m.map.userData || !m.map.userData.soRobnik) continue;
      lok(m, 'soRobnik', `{
        float soU = vUv.x, h1 = fract(sin(floor(vUv.y * 8.0) * 12.9898) * 4375.85); vec4 nB = texture2D(uSoN, vSoW * 0.16);
        vec3 c = diffuseColor.rgb * (0.92 + 0.2 * h1); c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))) * vec3(1.1, 1.0, 0.92), 0.04 + 0.13 * h1);
        c *= mix(vec3(1.0), vec3(0.72, 0.68, 0.6), smoothstep(0.48, 0.82, nB.b) * 0.5);
        c = mix(c, vec3(0.105, 0.1, 0.098), 0.62 * smoothstep(0.85, 0.1, soU) * smoothstep(0.47, 0.74, nB.r * 0.82 + 0.17));
        c = mix(c, vec3(0.16, 0.145, 0.125), 0.7 * smoothstep(0.075, 0.0, soU));
        diffuseColor.rgb = mix(c, vec3(0.42, 0.33, 0.2), smoothstep(0.74, 1.04, soU + (nB.g - 0.5) * 0.8) * 0.86);
      }`);
      const p = o.geometry.attributes.position, A = p.array; let ch = false;
      for (const [i, sd] of kd) { const x0 = T.px[i], z0 = T.pz[i]; for (let v = 0; v < p.count; v++) { const dx = A[v * 3] - x0, dz = A[v * 3 + 2] - z0; if (Math.abs(dx) > 10 || Math.abs(dz) > 10) continue;
        const d = (dx * T.nx[i] + dz * T.nz[i]) * sd - T.w; if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > 0.06 || d < -0.1 || d > T.curbW + 0.1) continue;
        let b = 0; for (let j = 1; j < 4; j++) if (Math.abs(d - OFF[j]) < Math.abs(d - OFF[b])) b = j; A[v * 3 + 1] = T.hy[i] + Y[b]; ch = true; } }
      if (ch) p.needsUpdate = true;
    }
    // the white lines: worn through to the asphalt, soiled
    if (crte) lok(crte, 'soCrte', `{
      vec4 nB = texture2D(uSoN, vSoW * 0.31);
      diffuseColor.rgb = mix(diffuseColor.rgb * vec3(0.92, 0.9, 0.85) * (0.78 + 0.3 * nB.b), vec3(0.4, 0.39, 0.375) * (0.74 + 0.5 * nB.r), smoothstep(0.55, 0.74, nB.g + 0.02) * 0.72);
    }`);
    // the asphalt: its own picture in place of the shared one (the material keeps that one, so the rain and the sun's glint still know the road), across the whole
    // road and a whole number of times round the lap, turned over left to right and end to end by turns (the change on the seam across), so the same stretch comes back only every 256 m; from SREDNJA up it is bleached and dusty in broad patches too, so it does not show twice alike
    const cm = S.out.asphaltMat; if (!cm || cm.userData.so) return;
    const tC = soCestaTex(), len = T.N * T.ds, vk = Math.round(len / 64) / (len / 8), niz = soNiz(); S.out.ownTex.push(tC); cm.userData.so = 1;
    cm.onBeforeCompile = (sh) => {
      sh.uniforms.uSoC = { value: tC }; sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `vec2 soq = vec2(vUv.x * ${(8 / (2 * T.w)).toFixed(5)}, vUv.y * ${vk.toFixed(7)}); float sok = mod(floor(soq.y), 4.0);
        if (mod(sok, 2.0) > 0.5) soq.x = 1.0 - soq.x; if (sok > 1.5) soq.y = 1.0 - fract(soq.y); diffuseColor.rgb *= texture2D(uSoC, soq).rgb;`).replace('#include <common>', 'uniform sampler2D uSoC;\n#include <common>');
      if (!niz) soWorld(sh, `{
        vec4 nB = texture2D(uSoN, vSoW * 0.023);
        diffuseColor.rgb *= mix(vec3(0.95, 0.95, 0.96), vec3(1.12, 1.1, 1.06), smoothstep(0.28, 0.72, nB.r)) * mix(vec3(1.0), vec3(1.16, 1.1, 0.99), smoothstep(0.52, 0.74, nB.b) * 0.4 * (1.0 - 0.8 * uSoM));
      }`);
    };
    cm.customProgramCacheKey = () => 'soCesta1' + (niz ? 'n' : '') + vk.toFixed(7); cm.needsUpdate = true;
  }
  API.soObris = (P) => { if (soSoil && API.T === soSoil.T) soSoil.soft.obris(P); };   // (asked by js/world-sosnova-stavbe.js while the scenery is built)
  function soAfter({ root, gMat }) {   // (after the terrain, the verges and every roadside layer)
    root.traverse(m => { if (m.isMesh && m.material === gMat) m.renderOrder = 1; });   // (the ground after all that hides it)
    const B = API.chaseBt; if (B) for (const k of ['mehka', 'snop', 'bush']) if (B[k] && B[k].so) B[k] = null; const S = soSoil, Gz = soGozd; soSoil = soGozd = null; if (!S) return;
    ownRnd(() => { soGozdFill(S.o.naCesti); if (Gz && Gz.T === API.T) soDrevesa(root, S, Gz.D); for (const n of API.soJambori || []) soNoga(n, (P) => S.soft.obris(P)); soSenceOgraj(S.soft, S.o.vergeAt, S.out.barKind); S.soft.done(root, gMat); const g = soTravaTex(); S.out.ownTex.push(g); soRob(S.tr, S.o); S.tr.done(root, g); soSopi(root, S, gMat, g); soRobniki(root, S); if (API.soOgraje) API.soOgraje({ root, out: S.out, vergeAt: S.o.vergeAt }); });
  }

  // LK.extra: the streams, the power lines, the buildings round the paddock and by the circuit (OSM outlines as boxes: plaster
  // in cream, ochre or light grey, red-tiled or dark grey roofs; the paddock's garages in rows, their doors to the straight, flat roofs; its
  // office and its hall); before the crowds and the trees, which keep clear of them
  // a lattice pylon's four legs: f(the outline round its footing [[x, z], ...], x, z)
  const soNoga = (API.soNoga = ({ x, z, rot, b }, f) => { const c = Math.cos(rot), s = Math.sin(rot), at = (u, v) => [x + c * u - s * v, z + s * u + c * v]; for (const [p, q] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at(p * b + i * 0.4, q * b + j * 0.4)), ...at(p * b, q * b)); });
  /* the country round the circuit: round bales of hay on the farmed meadow
     to the east (OSM: meadow=agricultural; the bales are assumed). Static, in the builder's chunks: no draw call of their own */
  const SO_BALE = true, SO_TRAVNIK = [89, -174, 105, -143, 131, -142, 138, -135, 151, -133, 160, -116, 174, -105, 184, -89, 201, -66, 211, -53, 215, -34, 253, -20, 272, -14, 298, 4, 315, -74, 304, -94, 256, -80, 219, -87, 214, -96, 187, -98, 183, -152, 220, -179, 166, -192, 130, -192];
  const soV = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[i]) * (z - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) c = !c; return c; };
  function soKraj(o, st) {
    const r = rng(6173); st.bales = 0; if (!SO_BALE) return;
    const a = Math.atan2(82, 70), c = Math.cos(a), s = Math.sin(a);   // (in rows along the swaths, where the baler dropped them)
    for (let v = -90; v <= 90; v += 18) for (let u = -140; u <= 140; u += 26) {
      const p = u + (r() - 0.5) * 16, q = v + (r() - 0.5) * 1.6, x = 190 + p * c - q * s, z = -90 + p * s + q * c, w = a + (r() - 0.5) * 0.5, R = 0.64 + r() * 0.05, k = 0.9 + r() * 0.16;
      if (!soV(SO_TRAVNIK, x, z) || nrDist(x, z) < 12 || nrDist(x, z) > 170 || o.excluded(x, z) || soRivDist(x, z) < 4 || o.naCesti(x, z, 2) || soCanopy(x, z) >= 2) continue;
      const g = o.scen.get(x, z), y = nrGround(x, z) + R - 0.06, ax = Math.cos(w), az = Math.sin(w), H = 0.6, inn = [x, y, z], P = (t, e) => [x + ax * e - az * Math.cos(t) * R, y + Math.sin(t) * R, z + az * e + ax * Math.cos(t) * R];   // (lying: its axis level)
      for (let i = 0; i < 12; i++) { const t0 = i / 12 * TAU, t1 = (i + 1) / 12 * TAU, f = k * (0.8 + 0.22 * Math.sin((t0 + t1) / 2)), N = [0.8 * f, 0.7 * f, 0.44 * f], K = [0.7 * k, 0.58 * k, 0.33 * k], M = [0.52 * k, 0.42 * k, 0.24 * k];
        g.quadO(P(t0, -H), P(t1, -H), P(t1, H), P(t0, H), N, inn); for (const e of [-H, H]) g.triO([x + ax * e, y, z + az * e], P(t0, e), P(t1, e), M, inn, K, K); }
      o.CR.avoid(x, z, 1.2); o.exclPush(x, z, 1.4); st.bales++;
    }
  }
  function soExtra(o) {
    soGozd = null; const { scen, exclPush, CR } = o, T = API.T, sk = T.def.sk || {}, R = rng(5723), st = { brook: 0, culverts: 0, pipes: 0, pylons: 0, spans: 0, buildings: 0 };
    if (soNoise && API.chaseBt) { const soft = soSoft(), h = (c, P, col) => { if (API.T === T) soft.patch(c, P, col); else API.chaseBt.mehka = null; }; h.so = true; soEdge(soft, o.vergeAt, soPaved); soPesek(soft, o.vergeAt); API.chaseBt.mehka = h; soSoil = { T, soft, out: o.out, tr: soHooks(o, T), o }; }   // (the soft soil: the layers after this one lay their patches into it)
    soDez(o.out); API.soTok = []; API.soCela = []; API.soNoge = []; soBrooks(o, st); soPower(o, st); const noge = API.soNoge; API.soNoge = null; API.soJambori = noge;
    const b7 = sk.bld || [], WALL = [[0.9, 0.86, 0.76], [0.85, 0.74, 0.5], [0.8, 0.8, 0.78], [0.92, 0.91, 0.88]], ROOF = [[0.56, 0.25, 0.17], [0.3, 0.3, 0.32], [0.62, 0.32, 0.2]];
    for (let k = 0; k < b7.length; k += 7) {
      const [x, z, L, W, deg, h, kind] = b7.slice(k, k + 7), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      if (API.rbLook.sosnova.bld && API.rbLook.sosnova.bld(g, x, z)) { /* its real outline and measured height: js/world-sosnova-stavbe.js */ }
      else if (kind === 4) {   // a row of garages: grey render, a flat roof with a lip, a door every 3.6 m on the side to the circuit
        box(g, x, y - 0.4, z, L, h + 0.4, W, rot, [0.78, 0.78, 0.75], [0.42, 0.42, 0.43], true);
        box(g, x, y + h, z, L + 0.3, 0.22, W + 0.5, rot, [0.6, 0.6, 0.6], [0.36, 0.36, 0.37]);
        const q = nrNear(x, z), sd = q.i >= 0 && ((T.px[q.i] - x) * -s + (T.pz[q.i] - z) * c) > 0 ? 1 : -1, nd = Math.max(1, Math.floor(L / 3.6));   // (the side towards the road)
        for (let d = 0; d < nd; d++) { const u = (d + 0.5 - nd / 2) * (L / nd), fx = x + c * u - s * sd * (W / 2 + 0.03), fz = z + s * u + c * sd * (W / 2 + 0.03);
          box(g, fx, y, fz, 2.8, Math.min(2.7, h - 0.5), 0.04, rot, d % 4 === 1 ? [0.2, 0.36, 0.6] : [0.48, 0.5, 0.52]); }   // (the roller doors: grey, one in four blue)
      } else if (kind === 6) {   // the paddock's office: white render, a band of windows, a flat roof
        box(g, x, y - 0.4, z, L, h + 0.4, W, rot, [0.93, 0.93, 0.9], [0.4, 0.4, 0.42], true);
        box(g, x, y + h * 0.45, z, L + 0.04, 1.1, W + 0.04, rot, [0.26, 0.34, 0.42]);
      } else {
        const wc = kind === 5 || h > 6 ? WALL[2] : WALL[Math.floor(R() * 4)], rc = ROOF[kind === 5 || h > 6 ? 1 : Math.floor(R() * 3)];
        box(g, x, y - 0.4, z, L, h + 0.4, W, rot, wc, rc, true);
      }
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    soKraj(o, st);
    if (World.ext.sosnovaDan) Object.assign(st, World.ext.sosnovaDan(o));   // the race day beside the circuit (js/world-sosnova-dan.js)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    sosnova: { ban: SO_BAN, at: SO_AT, nums: 0, shirts: SO_SHIRTS, smoke: false, camps: 0, seC: [1.08, 1.04, 0.88], gravel: true, gravelClip: true, noVid: true, mow: 0.001, vg: [0.93, 0.98, 0.82], ground: soGround, verge: soVerge, after: soAfter, curbTex: () => { let t = null; ownRnd(() => { t = soRobnikTex(); t.userData = { soRobnik: 1 }; }); return t; },   // (mow: no stripes; 0 would mean the builder's own)
      woods: SO_WOODS, extra: soExtra, pad: soPad, fl: { cz: CZ }, ck: 2, air: false, tableEnkrat: true,   // (ck: chunks twice as big: from most places much of the short circuit is in view; tableEnkrat: one set of braking boards a corner, none across another: its eleven slow corners stand closer than 300 m)
      flags: { stand: [{ cz: 0.7, tm: 0.2, rb: 0.1 }, { cz: 0.6, tm: 0.25, rb: 0.15 }], ga: { cz: 0.65, tm: 0.25, rb: 0.1 }, camp: { cz: 0.8, tm: 0.2 }, pole: 'cz', podium: 'cz' },
      vid: [], poles: [-100, 60, -1], runoff: ['SOSNOVÁ', 'ČESKÁ LÍPA', 'ČESKO'], straight: [-90, 50, 1],
      farm: { wall: [0.91, 0.87, 0.77], roof: [0.57, 0.26, 0.17], end: [0.91, 0.87, 0.77], barn: [0.6, 0.58, 0.54], barnRoof: [0.36, 0.35, 0.34], barnEnd: [0.6, 0.58, 0.54] },   // a cream farmhouse under red tiles, a grey barn under a dark roof
      tvSkip: [0, 2, 3, 4, 7, 8, 9, 11, 12], recov: [], photo: [0, 2, 10, 13], jets: [[0.84, 0.08, 0.1], [0.95, 0.95, 0.95], [0.07, 0.27, 0.49]],   // (TV towers at the lower hairpin, the long left, the west and the east hairpins and the last one)
      colMod: (P) => (x, z, c) => {   // the meadows in late summer: green, in lighter and darker patches, dry and straw-coloured here and there, yarrow and knapweed; the farmland's stubble and maize
        const n = P.n5(x * 0.55 + 520, z * 0.55 - 90), m = P.n3(x * 1.6 - 140, z * 1.6), k = 0.93 + (n - 0.5) * 0.2 + (m - 0.5) * 0.1;
        c[0] *= k * 1.0; c[1] *= k * 1.0; c[2] *= k * 0.94;
        { const fm = nrLCf(x, z, 0), dry = sstep(0.55, 0.8, P.n3(x * 0.7 - 60, z * 0.7 + 210)) * 0.55 * fm, wf = sstep(0.64, 0.84, P.n1(x * 1.3 + 170, z * 1.3 - 95)) * 0.35 * fm;
          c[0] = lerp(c[0], c[0] * 1.32 + 0.1, dry); c[1] = lerp(c[1], c[1] * 1.12 + 0.06, dry); c[2] = lerp(c[2], c[2] * 0.85 + 0.02, dry);
          c[0] = lerp(c[0], c[0] * 1.12 + 0.12, wf); c[1] = lerp(c[1], c[1] * 1.0 + 0.08, wf); c[2] = lerp(c[2], c[2] * 1.18 + 0.12, wf); }
        const f = nrLCf(x, z, 2);   // the fields: wheat stubble pale gold, maize dark green, a field ploughed, one of rape gone green again
        if (f > 0) { const crop = P.n1(x * 0.3 - 900, z * 0.3), col = crop < 0.35 ? [1.48, 1.18, 0.62] : crop < 0.6 ? [0.62, 0.9, 0.42] : crop < 0.8 ? [1.0, 0.8, 0.6] : [0.8, 1.0, 0.56];
          c[0] = lerp(c[0], col[0], f * 0.85); c[1] = lerp(c[1], col[1], f * 0.85); c[2] = lerp(c[2], col[2], f * 0.85); }
      } },
  });
  World.keep('NR', 'sosnova');   // (its grids kept between its builds; World.build frees the others')
  World.ext.sosnova = (scene, tex, opts) => World.ext.rbring(scene, tex, opts);   // (the shared builder: js/world-rbring.js)
  /* the concrete paths by the stands (World.peopleSteps's standSteps, the paved band of the stands' kit), plain strips from the chase camera:
     slabs of cast concrete with their joints, each its own shade, stained, moss and soil in the joints and along the edges, the edge broken where the grass comes in */
  const soPoti = (root) => {
    const seen = new Set(), K = Tex.STAND_KIT, v0 = 1 - K.pave[1] / K.H, sv = K.H / (K.pave[1] - K.pave[0]);
    root.traverse((o) => {
      const m = o.name === 'standSteps' && o.material; if (!m || seen.has(m)) return; seen.add(m); const ob = m.onBeforeCompile, ok = m.customProgramCacheKey;
      m.onBeforeCompile = function (sh, r) {
        ob.call(this, sh, r); sh.uniforms.uSoN = { value: soNoise }; sh.uniforms.uSoZ = { value: soZemlja }; sh.uniforms.uSoM = SO_MOK;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSoW;').replace('#include <project_vertex>', '#include <project_vertex>\nvSoW = (modelMatrix * vec4(transformed, 1.0)).xz;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSoN, uSoZ; uniform float uSoM; varying vec2 vSoW;').replace('vec4 stK = texture2D( map, vUv );', `vec4 stK = texture2D( map, vUv ); vec3 soT = vec3(1.0);
          float soQ = (vUv.y - ${v0.toFixed(5)}) * ${sv.toFixed(4)};
          if (soQ > 0.0 && soQ < 1.0) {
            vec4 nA = texture2D(uSoN, vSoW * 0.034), nB = texture2D(uSoN, vSoW * 0.15 + nA.rg * 0.2), nC = texture2D(uSoN, vSoW * 0.61 + nB.gb * 0.1), zz = texture2D(uSoZ, vSoW * 0.476);
            float u = vUv.x * 2.0, id = floor(u), fu = min(fract(u), 1.0 - fract(u)) * 2.0, ed = min(soQ, 1.0 - soQ), h = fract(sin(id * 12.9898 + 4.1) * 43758.5453);   // (a slab: two metres; fu: metres from its joint)
            if (ed < 0.015 + 0.16 * (nB.r * 0.55 + nC.g * 0.45 - 0.36)) discard;
            soT = vec3(0.79, 0.77, 0.72) * (0.86 + 0.22 * h) * (0.8 + 0.4 * nB.g) * (0.9 + 0.2 * nC.b);   // its own shade, its stains
            soT *= mix(vec3(1.0), vec3(0.72, 0.68, 0.6), smoothstep(0.52, 0.72, nA.g * 0.45 + nB.b * 0.55));
            float mo = smoothstep(0.1, 0.0, fu - 0.05 * nC.r) * (0.5 + 0.5 * smoothstep(0.35, 0.6, nB.r)), so = smoothstep(0.2, 0.05, ed + (nB.b - 0.5) * 0.34 + (nC.r - 0.5) * 0.16);
            soT = mix(soT, vec3(0.34, 0.37, 0.2) * (0.7 + 0.6 * nC.g), mo * 0.85); soT = mix(soT, zz.rgb * ${SO_ZEM}, so * 0.85);
            soT *= 1.0 - 0.34 * uSoM;
          }`).replace('stK.b ) * stK.r;', 'stK.b ) * stK.r * soT;');
      };
      m.customProgramCacheKey = function () { return ok.call(this) + '-so'; }; m.needsUpdate = true;
    });
  };
  if (World.peopleSteps) {
    const base = World.peopleSteps;
    World.peopleSteps = function* (o) {
      const r = yield* base.call(this, o), T = World.api && World.api.T;
      if (o && o.root && T && T.def && T.def.id === 'sosnova' && soNoise) soPoti(o.root);
      return r;
    };
  }
})();
