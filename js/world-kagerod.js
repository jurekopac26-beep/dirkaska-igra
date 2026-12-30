/* =========================================================================
   WORLD — Kågeröd, Švedska (theme 'kagerod'): the circuit in the woods by the Vege å river west of Kågeröd (Skåne), its own parts on the
   shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.kagerod) goes on API.rbLook;
   World.ext.kagerod builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A2), the track: docs/proge/kagerod.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.pad, LK.lane, LK.fl): the woods of Skåne (beech, blocks of Norway spruce,
   birch: js/world.js's nrTreeGeo, js/world-harju.js's hjTreeGeo), the farmland round them in summer; the Vege å (def.sk.river:
   OpenStreetMap) in its bed, brown with the peat of the bogs upstream, alders on its banks, under the circuit twice in culverts (concrete
   headwalls at their mouths); the ground under the whole pit lane level with it, the lane's asphalt all along; the buildings round the
   paddock (def.sk.bld: OpenStreetMap); the Swedish flag and Skåne's among the fans' flags. Only place names on its boards (no names of
   the circuit, of the castle by it, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { Chunks, IChunks, RB, TAU, box, brookMat, clamp, gable, lerp, nrDist, nrFar, nrGround, nrLC, nrLCf, nrNear, rng, sstep } = API;
  // the text boards: place names (the village, the municipality, the villages and the ridge round the circuit, the river, the region, the
  // country), the grandstands' names (def.stands) and the start line's
  const KG_BAN = [['KÅGERÖD', '#005293', '#fff', '#fecb00'], ['SKÅNE', '#c8102e', '#fff', '#fecb00'], ['START · MÅL', '#16181c', '#fff', '#fecb00'], ['SVERIGE', '#005293', '#fecb00', '#fecb00'],
    ['SVALÖV', '#1d3f6e', '#fff', '#fecb00'], ['RÖSTÅNGA', '#1d3f6e', '#fff', '#c8102e'], ['VEGE Å', '#245a3a', '#fff', '#fff'], ['SÖDERÅSEN', '#245a3a', '#fff', '#fecb00']];
  const KG_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const KG_SHIRTS = [[0.1, 0.34, 0.66], [0.98, 0.8, 0.12], [0.95, 0.95, 0.93], [0.12, 0.18, 0.36], [0.4, 0.42, 0.46], [0.14, 0.14, 0.16], [0.78, 0.1, 0.16], [0.2, 0.48, 0.3],
    [0.3, 0.55, 0.85], [0.92, 0.92, 0.9], [0.56, 0.44, 0.32], [0.86, 0.32, 0.12]];   // the fans' shirts in summer: blue and yellow, white, navy, grey and black, a few red and bright ones
  const nordic = (f, c, u0, u1, v0, v1) => ({ grid: [[0, u0, u1, 1], [0, v0, v1, 1], [[f, c, f], [c, c, c], [f, c, f]]] });   // (a Nordic cross: World.flagMesh's grid, the cross c from u0 to u1 along the flag (0 at the pole) and from v0 to v1 down it, the field f)
  const SE = nordic([0.0, 0.33, 0.6], [1.0, 0.8, 0.05], 5 / 16, 7 / 16, 4 / 10, 6 / 10);   // the Swedish flag: a yellow Nordic cross on blue
  const SC = nordic([0.8, 0.07, 0.15], [1.0, 0.8, 0.05], 5 / 16, 7 / 16, 4 / 10, 6 / 10);   // Skåne's: the yellow cross on red

  // the trees (LK.woods, on the builder's land cover: 0 open, 1 the woods, 2 the fields, 3 built-up): 0 beech (js/world.js's), 1 Norway
  // spruce, 2 silver birch (js/world-harju.js's); 3-5 the plainer ones far from the road. The woods mostly beech, the spruce planted in
  // blocks of their own (the noise), birch at their edges and here and there; lone beeches and birches on the open land and by the buildings
  const KG_WOODS = {
    n: 3, geo: (k) => { const sp = k % 3, far = k >= 3; return sp === 0 ? API.nrTreeGeo(far ? 3 : 1) : API.hjTreeGeo(sp === 1 ? 0 : 2, far); },
    cr: [0.33, 0.26, 0.3], p: [0, 0, 0, 0],   // (p: the builder places none at random: kgTrees places them where they stand)
    pick(cl, R, far, x, z) {
      const P = API.NR, r = R(), r2 = R(); let sp, h;
      if (cl === 1) { const blk = P.n1(x * 0.6 - 310, z * 0.6 + 140); sp = r < 0.1 ? 2 : blk < 0.34 ? 1 : 0; h = sp === 0 ? 18 + r2 * 8 : sp === 1 ? 17 + r2 * 7 : 12 + r2 * 5; }
      else if (cl === 3) { sp = r < 0.45 ? 2 : 0; h = 8 + r2 * 7; }
      else { sp = r < 0.55 ? 0 : 2; h = 10 + r2 * 8; }
      if (far) h *= 1.08;
      return [sp, h, h * (sp === 0 ? 0.95 + r2 * 0.25 : sp === 1 ? 0.46 + r2 * 0.12 : 0.58 + r2 * 0.2)];
    },
  };

  // the Vege å's bed (LK.pad: the builder's ground round the circuit, before it is built): the terrain lowered along the river's course
  // (def.sk.river), 1.1 m under the scan's own (its water's surface, on 12 m cells), easing out 11 m from it; not inside the barriers (the run-offs, the culverts under the road), fully only
  // 5 m past them. kgRiv: the course's segments in a 16 m hash, the distance to the nearest
  let kgRiv = null;
  function kgRivDist(x, z) {
    const H = kgRiv; let best = 1e9;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = H.get((Math.floor(x / 16) + a) + ',' + (Math.floor(z / 16) + b)); if (!L) continue;
      for (let q = 0; q < L.length; q += 4) { const ax = L[q], az = L[q + 1], dx = L[q + 2] - ax, dz = L[q + 3] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
        best = Math.min(best, Math.hypot(x - ax - dx * t, z - az - dz * t)); } }
    return best;
  }
  function kgPad(pad0) {
    const rv = (API.T.def.sk || {}).river || []; kgRiv = new Map();
    for (let k = 0; k + 3 < rv.length; k += 2) {   // (each segment in every 16 m cell its box touches)
      const ax = rv[k], az = rv[k + 1], bx = rv[k + 2], bz = rv[k + 3];
      for (let i = Math.floor(Math.min(ax, bx) / 16); i <= Math.floor(Math.max(ax, bx) / 16); i++) for (let j = Math.floor(Math.min(az, bz) / 16); j <= Math.floor(Math.max(az, bz) / 16); j++) {
        const key = i + ',' + j; let L = kgRiv.get(key); if (!L) kgRiv.set(key, L = []); L.push(ax, az, bx, bz); } }
    const T = API.T, NRN = API.NRN, pd = T.def.pit, sd = pd && pd[0] < 0 ? -1 : 1;
    return (x, z, h) => {   // (NRN: the nearest road sample of the point being built, its offset and its distance past the barriers: js/world.js nrH)
      // the land by the road as the laser scan has it (def.dem: tools/kagerod/visine.py): the builder eases it in over 60 m past the barriers,
      // which flattens the river's bank by the straight and the slope down to the lower paddock; here over 22 m, its gentle rise right behind them kept
      if (h !== 0 && NRN.i >= 0 && NRN.dd > 2 && NRN.dd < 60) {   // (h 0: the trees ask whether the ground is levelled here)
        const dd = NRN.dd, hn = NRN.hn; h = lerp(lerp(hn, NRN.h, sstep(0, 6, dd)) - 0.3, nrFar(x, z), sstep(2, 22, dd)); if (dd < 6) h = Math.min(h, hn - 0.3 + 0.12 * dd * dd); }
      h = pad0(x, z, h);
      if (pd && NRN.i >= 0) {   // the ground under the pit lane level with it all along (the builder levels it by the pit building), easing out 10 m past it, by the garages past their apron
        const s = NRN.i * T.ds, p = T.pitAt(s), q = NRN.lat * sd;
        if (p && q > 0) { const a = API.wrapS(s - API.T.startS + 140), e = 12 * sstep(0, 25, a) * sstep(280, 255, a), f = sstep(p.o + 14 + e, p.o + 4 + e, q); if (f > 0) h = lerp(h, T.elevAt(API.wrapS(s)).y - 0.14, f); }
      }
      if (!kgRiv.size) return h;
      const d = kgRivDist(x, z); if (d >= 11) return h;
      return h - 1.1 * sstep(1, 5, NRN.dd) * sstep(11, 4, d);   // (the river bed: not inside the barriers)
    };
  }

  // the river's water: js/world.js's brookMat, but a slow, dark lowland stream seen from above: its own brown-green shows, the sky only in small moving
  // glints and low over the water (part of what it mirrors is the trees' green), white water only where it is steep or by a culvert
  function kgWaterMat(U) {
    const m = brookMat(U), ob = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => { ob(sh, r); const f = (a, b) => { sh.fragmentShader = sh.fragmentShader.replace(a, b); };
      f('sky * fr * 0.6', 'mix(sky, vec3(0.14, 0.18, 0.1), 0.55) * fr * 0.25'); f('edge * smoothstep(0.7, 0.92, n1) * 0.5', 'edge * smoothstep(0.7, 0.92, n1) * 0.08');
      f('vec3(0.9, 0.85, 0.75) * rip * 0.12', 'mix(sky, vec3(1.0), 0.25) * (smoothstep(0.35, 1.0, bn(vec2(u * 6.0, fl * 0.9 - uT * 0.3)) * 0.6 + 0.4 * n1) * 0.05 + 0.008 * n1)'); };
    m.customProgramCacheKey = () => 'brook7kg';
    return m;
  }

  // the Vege å (def.sk.river: from upstream east of the circuit to downstream north-west, through its two culverts under the circuit): the
  // water brown with peat, level across its bed (over all of the ground's 8 m grid under it, eased along the course), its banks laid over
  // that grid in rows of their own, running out into the ground, flowing downstream (js/world.js's brookMat: out.dyn.brook), its banks mud and rank grass; concrete headwalls at the culverts'
  // mouths (where the course goes under the road: within 3 m past its barriers); within 240 m of the road
  function kgRiver({ root, tex, scen, exclPush, excluded, CR, out }, st) {
    const rv = (API.T.def.sk || {}).river || []; if (rv.length < 4) return;
    const pts = [];   // the course resampled every 3 m
    for (let k = 0; k + 3 < rv.length; k += 2) { const ax = rv[k], az = rv[k + 1], bx = rv[k + 2], bz = rv[k + 3], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 3));
      for (let m = 0; m < n; m++) pts.push([ax + (bx - ax) * m / n, az + (bz - az) * m / n]); }
    pts.push([rv[rv.length - 2], rv[rv.length - 1]]);
    const n = pts.length, nrm = pts.map((p, k) => { const a = pts[Math.max(0, k - 1)], b = pts[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; });
    const bed = pts.map(([x, z], k) => { let m = 1e9; for (const o of [-2, -1, 0, 1, 2]) m = Math.min(m, nrGround(x + nrm[k][0] * o, z + nrm[k][1] * o)); return m; }), run = (a, w, f) => a.map((v, k) => f(a.slice(Math.max(0, k - w), k + w + 1)));
    const lvS = bed.map((v, k) => { let s = 0, c = 0; for (let q = Math.max(0, k - 6); q <= Math.min(n - 1, k + 6); q++) { s += bed[q]; c++; } return s / c; });   // (the bed eased along the course)
    const top = pts.map(([x, z], k) => { let m = -1e9; for (const o of [-1.8, -0.9, 0, 0.9, 1.8]) m = Math.max(m, nrGround(x + nrm[k][0] * o, z + nrm[k][1] * o)); return Math.min(m, bed[k] + 1.2); });
    const lv = run(run(top, 2, a => Math.max(...a)), 2, a => a.reduce((s, v) => s + v, 0) / a.length).map(v => v + 0.08);   // (the water's level: over the ground everywhere in its middle)
    const wg = new Chunks(512, true), HW = 3.2, BW = 5.2, [tea, deep] = KGS === 'winter' ? [[0.085, 0.075, 0.045], [0.035, 0.036, 0.028]] : [[0.2, 0.175, 0.06], [0.085, 0.09, 0.034]], conc = [0.6, 0.6, 0.58];
    const under = (x, z) => { const q = nrNear(x, z); return q.i >= 0 && q.dd < 3; }, far = (x, z) => nrDist(x, z) > 240;
    // the banks: from under the water's edge up its mud to the rank grass and out into the ground (offset past the middle, over the water, over the ground)
    // (past the middle, over the water, over the ground, how much of it shows; the picture runs across the bank with it: kgBankPic)
    const BR = [[1.9, 0.02, 0.04, 1], [2.6, 0.05, 0.05, 1], [3.2, 0.12, 0.07, 1], [4.2, 0.14, 0.07, 1], [6.2, -9, 0.06, 0]], tiles = new Map();
    // (where the ground's own triangles come up through the water's edge the mud covers them whole, or they stand in the dark water as pale wedges)
    const poke = (k, sd) => { for (let q = Math.max(0, k - 1); q <= Math.min(n - 1, k + 1); q++) for (const o of [1, 1.5, 1.9, 2.3, 2.7]) if (nrGround(pts[q][0] + nrm[q][0] * sd * o, pts[q][1] + nrm[q][1] * sd * o) > lv[q] - 0.04) return true; return false; };
    const cov = [1, -1].map(sd => { const a = pts.map((p, k) => far(p[0], p[1]) ? 0 : poke(k, sd) ? 1.3 : 0); return run(run(a, 2, q => Math.max(...q)), 2, q => q.reduce((t, v) => t + v, 0) / q.length); });   // (how far in the bank reaches there, m: eased along the stream)
    const bank = (rb, k, sd) => { const P = [], C = [], U = [], ci = cov[sd > 0 ? 0 : 1][k];
      for (const [o, w, g, al] of BR) { const e = o - ci * (6.2 - o) / 4.3 + (o > 2 ? 0.3 * Math.sin(k * 0.9 + sd * 2) + 0.2 * Math.sin(k * 2.3 + sd) : 0) + (o > 4 ? 0.5 * Math.sin(k * 0.47 + sd * 3) : 0), x = pts[k][0] + nrm[k][0] * sd * e, z = pts[k][1] + nrm[k][1] * sd * e, f = 1 + 0.06 * Math.sin(k * 1.7 + o * 3);
        P.push([x, Math.max(lv[k] + w, nrGround(x, z) + g), z]); C.push([f, f, f, al]); U.push([(o - 1.9) / 4.3, k / 5 + (sd > 0 ? 0.37 : 0)]); }
      return sd > 0 ? rb.row(P, C, U) : rb.row(P.reverse(), C.reverse(), U.reverse()); };
    const mouth = []; for (let k = 0; k < n - 1; k++) if (under(pts[k][0], pts[k][1]) !== under(pts[k + 1][0], pts[k + 1][1])) mouth.push(pts[k]);   // (white water by them)
    let dist = 0;
    for (let k = 0; k < n - 1; k++) {
      const [ax, az] = pts[k], [bx, bz] = pts[k + 1], ua = under(ax, az), ub = under(bx, bz), d0 = dist; dist += Math.hypot(bx - ax, bz - az);
      if (far(ax, az) || far(bx, bz)) continue;
      if (ua !== ub) {   // a culvert's mouth: a concrete headwall across the water where the river goes under the road, its wing walls along the banks
        const [cx, cz] = ua ? [bx, bz] : [ax, az], hd = Math.atan2(bz - az, bx - ax), y = Math.min(nrGround(cx, cz), lv[ua ? k + 1 : k]), c = Math.cos(hd), s = Math.sin(hd), g = scen.get(cx, cz);
        box(g, cx, y - 0.8, cz, 0.5, 2.6, HW * 2 + 1.6, hd, conc, [0.68, 0.68, 0.66]);
        for (const sd of [-1, 1]) box(g, cx - s * sd * (HW + 0.6) + c * (ua ? 1.4 : -1.4), y - 0.8, cz + c * sd * (HW + 0.6) + s * (ua ? 1.4 : -1.4), 2.6, 2.0, 0.4, hd, conc, [0.68, 0.68, 0.66]);
        kgMouth(g, cx, y, cz, c, s, ua ? 1 : -1, HW, conc);
        exclPush(cx, cz, 5); CR.avoid(cx, cz, 4); st.culverts++; }
      if (ua || ub) continue;
      const l = Math.hypot(bx - ax, bz - az) || 1, [nax, naz] = nrm[k], [nbx, nbz] = nrm[k + 1];
      const W = (x, z, nx, nz, o, y) => [x + nx * o, y, z + nz * o];
      const g = wg.get(ax, az), w0 = W(ax, az, nax, naz, -HW, lv[k]), m0 = W(ax, az, nax, naz, 0, lv[k]), w1 = W(ax, az, nax, naz, HW, lv[k]), w2 = W(bx, bz, nbx, nbz, HW, lv[k + 1]), m1 = W(bx, bz, nbx, nbz, 0, lv[k + 1]), w3 = W(bx, bz, nbx, nbz, -HW, lv[k + 1]);
      const sp = Math.max(clamp(((lvS[k] - lvS[k + 1]) / l - 0.05) / 0.1, 0, 0.2), mouth.some(c => (c[0] - ax) ** 2 + (c[1] - az) ** 2 < 36) ? 0.35 : 0), S2 = 2 * Math.round(sp * 10), d1 = d0 + l;   // (white water only a little by a culvert: the lowland stream runs smooth, faster where the ground's 8 m grid makes it steep)
      g.quadUp(w0, m0, m1, w3, [tea, deep, deep, tea], [[S2, d0], [S2 + 0.5, d0], [S2 + 0.5, d1], [S2, d1]]); g.quadUp(m0, w1, w2, m1, [deep, tea, tea, deep], [[S2 + 0.5, d0], [S2 + 1, d0], [S2 + 1, d1], [S2 + 0.5, d1]]);   // (paler at the sides, dark in the middle)
      const key = Math.floor(ax / 256) + ',' + Math.floor(az / 256); let rb = tiles.get(key); if (!rb) tiles.set(key, rb = new RB(true, true));
      for (const sd of [-1, 1]) rb.link(bank(rb, k, sd), bank(rb, k + 1, sd), 0, BR.length - 1);
      if (k % 2 === 0) exclPush(ax, az, BW + 0.8);   // (no tree in the water)
      CR.block((ax + bx) / 2, (az + bz) / 2, l + 0.4, BW * 2 + 0.6, Math.atan2(bz - az, bx - ax));   // (nobody standing in it)
      st.river += l;
    }
    const w0 = root.children.length; out.dyn.brook = { uT: { value: 0 } }; wg.addTo(root, kgWaterMat(out.dyn.brook), false, true);   // (World.update makes it flow)
    for (const m of root.children.slice(w0)) { m.name = 'vege'; m.geometry.attributes.color.noSeason = true; }   // (open, dark water in every season: render.js's snow painted it pale and it read as a road; in Skåne's mild December the river runs, docs/proge/kagerod-raziskava.md)
    const bm = new THREE.MeshLambertMaterial({ map: kgBankPic(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    if (out.ownTex) out.ownTex.push(bm.map);
    for (const rb of tiles.values()) { const m = new THREE.Mesh(rb.geometry(), bm); m.geometry.attributes.color.noSeason = true; m.receiveShadow = true; m.renderOrder = 1; m.name = 'river-bank'; root.add(m); }
    kgSedge(root, pts, nrm, lv, (k, o) => far(pts[k][0], pts[k][1]) || under(pts[k][0] + nrm[k][0] * o, pts[k][1] + nrm[k][1] * o), mouth, st, scen);
    st.river = Math.round(st.river);
    // (the alders on its banks: kgTrees, where the canopy map has them)
  }

  // a culvert's mouth, on its plain headwall: a coping over it, the dark opening to the water under a lintel, a railing of galvanised tube
  // on top (a drop into the water by a road) and stones tipped in the water's edge at the wing walls against the current. (cx, y, cz): the wall's middle
  // at the water, (c, s): along the stream, out: +1 or -1 to the water's side. The map (OSM) has only that the river goes under the road:
  // its size and shape are an estimate (docs/proge/kagerod-raziskava.md)
  function kgMouth(g, cx, y, cz, c, s, out, HW, conc) {
    const hd = Math.atan2(s, c), W = HW * 2 + 1.6, at = (d, e) => [cx + c * out * d - s * e, cz + s * out * d + c * e], put = (d, e, y0, sx, sy, sz, col, top) => { const [x, z] = at(d, e); box(g, x, y + y0, z, sx, sy, sz, hd, col, top || col); };
    const GALV = [0.6, 0.63, 0.65], DARK = [0.04, 0.045, 0.045], T = 1.8;
    put(0, 0, T, 0.74, 0.16, W + 0.3, [0.66, 0.66, 0.63], [0.74, 0.74, 0.71]);
    put(0.26, 0, -0.2, 0.06, 1.45, HW * 1.5, DARK); put(0.3, 0, 1.25, 0.14, 0.2, HW * 1.5 + 0.5, conc.map(v => v * 0.86));
    const n = 5; for (let k = 0; k < n; k++) put(0, (k / (n - 1) - 0.5) * (W - 0.4), T + 0.16, 0.07, 1.05, 0.07, GALV);
    for (const h of [0.6, 1.13]) put(0, 0, T + 0.1 + h, 0.06, 0.06, W - 0.33, GALV);
    const R = rng(4421 + Math.round(cx * 7 + cz * 13));
    for (const sd of [-1, 1]) for (let k = 0; k < 13; k++) { const [x, z] = at(1.6 + 4.6 * R(), sd * (HW - 1.9 + 0.7 * R())); kgStone(g, x, y - 0.05, z, 0.24 + 0.34 * R(), R); }
  }

  // a stone of the moraine, half in the ground: a six-sided, uneven dome
  function kgStone(g, x, y, z, r, R) {
    const n = 6, a0 = R() * TAU, h = r * (0.55 + 0.4 * R()), v = 0.34 + 0.2 * R(), col = [v, v * 0.98, v * 0.92], top = col.map(q => q * 1.18), P = [], Q = [], inn = [x, y - r, z];
    for (let k = 0; k < n; k++) { const a = a0 + k * TAU / n, q = r * (0.8 + 0.4 * R()); P.push([x + Math.cos(a) * q, y - 0.15, z + Math.sin(a) * q]); Q.push([x + Math.cos(a) * q * 0.62, y + h * (0.75 + 0.3 * R()), z + Math.sin(a) * q * 0.62]); }
    for (let k = 0; k < n; k++) { const m = (k + 1) % n; g.quadO(P[k], P[m], Q[m], Q[k], col, inn); }
    g.quadO(Q[0], Q[1], Q[2], Q[3], top, inn); g.quadO(Q[0], Q[3], Q[4], Q[5], top, inn);
  }

  // the sedge and reed standing at the water's edge in uneven clumps, with gaps between (summer: green, winter: the dead straw), and single
  // stones in the edge: the banks were a flat picture, so from behind the car the stream read as a dark strip. Nowhere under the road
  // (skip) or in a culvert's mouth. Streams of random numbers of their own; the sedge a mesh without the winter's tint (its straw shows)
  function kgSedge(root, pts, nrm, lv, skip, mouth, st, scen) {
    const R = rng(6607), win = KGS === 'winter', sg = new Chunks(512, false), COL = win ? [[0.6, 0.5, 0.32], [0.5, 0.41, 0.27], [0.68, 0.59, 0.41]] : [[0.2, 0.32, 0.09], [0.27, 0.4, 0.13], [0.36, 0.43, 0.18]];
    st.sedge = 0; st.stones = 0;
    for (let k = 1; k < pts.length - 1; k++) for (const sd of [-1, 1]) {
      const thick = 0.5 + 0.5 * Math.sin(k * 0.37 + sd * 1.9) * Math.sin(k * 0.113 + sd), m = thick > 0.62 ? 3 : thick > 0.4 ? 1 : 0;
      for (let q = 0; q < m + 1; q++) {
        const r1 = R(), r2 = R(), r3 = R(), stone = q === m, o = sd * (stone ? 1.9 + 0.8 * r1 : 2.15 + 0.75 * r1), al = (r2 - 0.5) * 3, x = pts[k][0] + nrm[k][0] * o + nrm[k][1] * al, z = pts[k][1] + nrm[k][1] * o - nrm[k][0] * al;
        if (skip(k, o) || (stone && r3 > 0.2) || mouth.some(c => (c[0] - x) ** 2 + (c[1] - z) ** 2 < 20)) continue;
        const y = Math.max(lv[k], nrGround(x, z));
        if (stone) { kgStone(scen.get(x, z), x, y, z, 0.2 + 0.3 * R(), R); st.stones++; continue; }
        const g = sg.get(x, z), nb = 9, H = (win ? 0.75 : 1.0) * (0.75 + 0.6 * r3); st.sedge++;
        for (let b = 0; b < nb; b++) {   // (a blade: a thin leaning spike, seen from both sides)
          const a = R() * TAU, e = 0.32 * R(), lean = (win ? 0.6 : 0.42) * R() * H + 0.08, h = H * (0.65 + 0.35 * R()), w = 0.05, cs = Math.cos(a), sn = Math.sin(a), bx = x + cs * e, bz = z + sn * e, c = COL[Math.floor(R() * 3)], lo = c.map(v => v * 0.55);
          const A = [bx - sn * w, y - 0.1, bz + cs * w], B = [bx + sn * w, y - 0.1, bz - cs * w], C = [bx + cs * lean, y + h, bz + sn * lean];
          g.tri(A, B, C, lo, lo, c); g.tri(B, A, C, lo, lo, c);
        }
      }
    }
    const n0 = root.children.length; sg.addTo(root, new THREE.MeshLambertMaterial({ vertexColors: true }), false, true);
    for (const m of root.children.slice(n0)) { m.name = 'river-sedge'; m.geometry.attributes.color.noSeason = true; }
  }

  // the river's banks seen from above, across (the picture's width: 1.9 to 6.2 m past the middle of the stream) and 15 m along, closing on
  // itself: the ragged line where the water ends, a hand of wet mud, then the sedge and the rank grass hanging over it and thinning out into
  // the meadow; in winter the snow lies to the bank's edge, broken by the dead sedge, over a narrow strip of wet earth
  function kgBankPic() {
    const winter = KGS === 'winter', W = 256, H = 896, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), R = rng(8317), m = W / 4.3;   // (m: pixels to a metre)
    const wave = (y, a) => a.reduce((s, [n, h, p]) => s + h * Math.sin(y / H * TAU * n + p), 0), line = (y) => 0.5 + wave(y, [[3, 0.12, 1], [7, 0.1, 2.1], [17, 0.07, 0.4], [41, 0.04, 3]]);   // (the water's line, m from the picture's edge)
    const strip = (e0, e1, col) => { for (let y = 0; y < H; y++) { const a = e0(y) * m, b = e1(y) * m, G = g.createLinearGradient(a, 0, b, 0); for (const [t, c] of col) G.addColorStop(t, c); g.fillStyle = G; g.fillRect(a, y, b - a, 1); } };
    const edge = (y) => line(y) + 0.38 + wave(y, [[5, 0.1, 0.7], [13, 0.09, 2.6], [29, 0.06, 1.2]]);   // (where the grass or the snow begins)
    strip(y => line(y) - 0.14, y => edge(y) + 0.3, winter ? [[0, 'rgba(38,32,24,0)'], [0.2, 'rgba(46,39,30,0.9)'], [1, 'rgba(84,74,60,1)']] : [[0, 'rgba(44,40,26,0)'], [0.2, 'rgba(54,49,32,0.9)'], [1, 'rgba(70,72,38,1)']]);
    if (winter) strip(edge, () => 4.3, [[0, 'rgba(190,198,210,1)'], [0.05, 'rgba(222,229,240,1)'], [0.35, 'rgba(226,233,244,1)'], [0.75, 'rgba(226,233,244,0)']]);
    else strip(edge, () => 4.3, [[0, 'rgba(54,76,27,1)'], [0.2, 'rgba(63,90,31,1)'], [0.4, 'rgba(66,95,33,0.7)'], [0.8, 'rgba(66,95,33,0)']]);
    // the blades: bunches of them, leaning out over the water at the edge, any way further up; drawn over the picture's top and bottom too
    const COL = winter ? [[150, 128, 88], [128, 108, 76], [172, 152, 112], [108, 94, 72]] : [[54, 80, 25], [72, 102, 34], [90, 118, 45], [44, 65, 22], [116, 120, 62]];
    for (let k = 0; k < (winter ? 150 : 620); k++) {
      const y = R() * H, t = R(), x = (edge(y) + (winter ? 0.05 + 0.5 * t : -0.05 + 2.3 * t * t)) * m, c = COL[Math.floor(R() * COL.length)], nb = 5 + Math.floor(R() * 5), al = winter ? 0.85 : 0.9 * (1 - 0.65 * t);
      for (let b = 0; b < nb; b++) { const a = (t < 0.45 ? Math.PI : R() * TAU) + (R() - 0.5) * 2.4, l = (0.16 + 0.3 * R()) * m * (winter ? 0.8 : 1), q = 0.82 + 0.36 * R(), dx = Math.cos(a) * l, dy = Math.sin(a) * l;
        g.strokeStyle = `rgba(${c[0] * q | 0},${c[1] * q | 0},${c[2] * q | 0},${al})`; g.lineWidth = 1 + 1.3 * R();
        for (const oy of [0, H, -H]) { if (y + oy < -40 || y + oy > H + 40) continue; g.beginPath(); g.moveTo(x, y + oy); g.quadraticCurveTo(x + dx * 0.5, y + oy + dy * 0.4, x + dx, y + oy + dy); g.stroke(); } }
    }
    const t = new THREE.CanvasTexture(cv); t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }

  // a building by the paddock on its OSM outline (the outline is all the map has: its roof, doors and windows are Skåne's plain workshop of
  // one storey, docs/proge/kagerod-raziskava.md, »Gradnja ob cesti«): a grey plinth, a saddle roof (low over the hall, steeper over the
  // small ones) a little over the walls, on the long side towards the track roll-up doors and between them windows, windows alone on the other
  // side, a door in the gable end; the hall's cladding in bays with a strip of daylight sheets under the eaves. No signs
  function kgShed(g, x, y, z, L, W, rot, h, wc, rc, low) {
    const hall = L * W > 700, rise = W * (hall ? 0.13 : 0.3), ev = Math.max(hall ? 5 : 2.9, h - rise * (hall ? 0.5 : 0.7)), c = Math.cos(rot), s = Math.sin(rot);
    const at = (a, b) => [x + a * c - b * s, z + a * s + b * c], dim = (v, k) => v.map(q => q * k), GL = [0.2, 0.25, 0.31], FR = [0.9, 0.9, 0.88], DR = [0.5, 0.53, 0.56];
    const on = (a, sd, y0, w, hh, col, t) => { const [px, pz] = at(a, sd * W / 2); box(g, px, y + y0, pz, w, hh, 2 * t, rot, col, col); };   // (a plate t proud of the long wall)
    box(g, x, low - 0.6, z, L + 0.16, y + 0.95 - low, W + 0.16, rot, [0.52, 0.52, 0.5], [0.52, 0.52, 0.5], true);   // (the plinth, down to the lowest corner of the ground)
    box(g, x, y, z, L, ev, W, rot, wc, null, true); gable(g, x, y + ev, z, L + 0.7, W + 0.9, rise, rot, rc, wc);
    const f = [1, -1].map(sd => { const [px, pz] = at(0, sd * (W / 2 + 3)); return nrDist(px, pz); }), face = f[0] <= f[1] ? 1 : -1, bay = hall ? 5.5 : 4.1, n = Math.max(2, Math.round((L - 1) / bay)), b0 = (L - 1) / n;
    for (const sd of [-1, 1]) {
      on(0, sd, ev - 0.16, L + 0.5, 0.16, dim(wc, 0.55), 0.3);   // (the eave's gutter)
      if (hall) { on(0, sd, ev - 1.35, L - 1.2, 0.8, [0.7, 0.78, 0.8], 0.05); for (let k = 0; k <= n; k++) on(-L / 2 + 0.5 + k * b0, sd, 0.35, 0.22, ev - 0.5, dim(wc, 0.8), 0.08); }
      for (let k = 0; k < n; k++) {
        const a = -L / 2 + 0.5 + (k + 0.5) * b0, [qx, qz] = at(a, sd * (W / 2 + 0.4)), gy = nrGround(qx, qz) - y; if (gy > 0.9) continue;   // (the ground outside this bay, from the floor: none where the bank stands against the wall)
        if (sd === face && k % 3 === 1) { const dw = Math.min(b0 - 0.7, 3.8), dt = Math.min(ev - (hall ? 1.7 : 0.45), 3.9), d0 = Math.min(0.05, gy), dh = dt - d0; on(a, sd, d0, dw + 0.3, dh + 0.15, dim(wc, 0.62), 0.07); for (let q = 0; q < 4; q++) on(a, sd, d0 + q * dh / 4, dw, dh / 4 - 0.06, dim(DR, q % 2 ? 1 : 1.12), 0.12); }
        else { const ww = hall ? 2.2 : 1.3, wh = 1.15; on(a, sd, 1.25, ww + 0.24, wh + 0.24, FR, 0.05); on(a, sd, 1.37, ww, wh, GL, 0.09); on(a, sd, 1.37, 0.09, wh, FR, 0.12); }
      }
    }
    for (const e of [-1, 1]) { const [px, pz] = at(e * L / 2, -W * 0.18); box(g, px, y + 0.05, pz, 0.16, 2.15, 1.05, rot, dim(DR, 0.7), dim(DR, 0.7)); }
  }

  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  // LK.extra: the river, the buildings round the paddock (OSM outlines: the small ones as Skåne builds, a white limewashed render,
  // yellow or red brick, not the Falu-red boards of the north (docs/proge/kagerod-raziskava.md, »Gradnja ob cesti«); grey cladding on the
  // big halls; black, grey or red-tiled roofs); before the crowds and the trees, which keep clear of them
  function kgExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, exclPush, CR } = o, sk = API.T.def.sk || {}, R = rng(5623), st = { river: 0, culverts: 0, alders: 0, buildings: 0 };
    kgRiver(o, st);
    const b6 = sk.bld || [], WALL = [[0.92, 0.91, 0.87], [0.84, 0.72, 0.44], [0.62, 0.3, 0.22], [0.7, 0.71, 0.72]], ROOF = [[0.17, 0.17, 0.19], [0.32, 0.33, 0.35], [0.55, 0.22, 0.15]];
    let wc1 = null, rc1 = null;
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let low = 1e9, top = -1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const q = nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2); low = Math.min(low, q); top = Math.max(top, q); }
      const y = low + (top - low) * 0.6;   // (the floor on sloping ground: cut into it above, on its plinth below)
      const wing = k > 0 && Math.hypot(x - b6[k - 6], z - b6[k - 5]) < b6[k - 4] / 2;   // (the short wing of the L before it: its walls and roof)
      const wc = wing ? wc1 : h > 6 ? WALL[3] : WALL[Math.floor(R() * 3)], rc0 = wing ? rc1 : ROOF[h > 6 ? 1 : Math.floor(R() * 3)]; wc1 = wc; rc1 = rc0; const rc = KGS === 'winter' ? [0.93, 0.94, 0.97] : rc0;   // (in winter: snow on the roofs)
      kgShed(scen.get(x, z), x, y, z, L, W, rot, h, wc, rc, low);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    // the farms and houses 60-470 m out, where they stand (sk.farm: OSM outlines, an L- or U-shaped farm in its wings round the yard), in
    // place of the shared builder's farms at random (LK.farms: 0): Skåne's way of building (docs/proge/kagerod-raziskava.md, »Gradnja ob
    // cesti«): the houses a storey and a half, limewashed white or of yellow or red brick under steep red tiles (now and then dark ones); the
    // barns and halls red brick, white or grey-clad under lower roofs of red tiles or grey sheets; the sheds and garages low. In winter the
    // roofs under snow. Each building's colours hashed from its index (the same every build; the world's random streams untouched)
    const fm = sk.farm || [], HW = [[0.93, 0.92, 0.88], [0.93, 0.92, 0.88], [0.84, 0.72, 0.44], [0.62, 0.3, 0.22]], HR = [[0.58, 0.23, 0.15], [0.58, 0.23, 0.15], [0.52, 0.2, 0.14], [0.22, 0.22, 0.24]];
    const BW = [[0.6, 0.3, 0.22], [0.9, 0.89, 0.85], [0.64, 0.65, 0.66]], BR = [[0.55, 0.22, 0.15], [0.5, 0.51, 0.52], [0.38, 0.39, 0.41]], SNOW = [0.93, 0.94, 0.97];
    for (let k = 0; k < fm.length; k += 7) {
      const [x, z, L, W, deg, kind, b] = fm.slice(k, k + 7), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), hb = rng(9161 + b * 7919);
      let y = 1e9; for (const [a, e] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - e * W * s) / 2, z + (a * L * s + e * W * c) / 2));
      const wc = kind === 2 ? BW[Math.floor(hb() * 3)] : HW[Math.floor(hb() * 4)], rc0 = kind === 2 ? BR[Math.floor(hb() * 3)] : HR[Math.floor(hb() * 4)], rc = KGS === 'winter' ? SNOW : rc0;
      const eave = kind === 2 ? 4.6 : kind === 1 ? 3.4 : 2.5, rise = Math.min(W * (kind === 2 ? 0.32 : kind === 1 ? 0.5 : 0.36), kind === 2 ? 7 : 5.5), g = scen.get(x, z);
      box(g, x, y - 0.4, z, L, eave + 0.4, W, rot, wc, null, true);
      gable(g, x, y + eave, z, L + 0.5, W + 0.6, rise, rot, rc, wc);   // (the roof a little over the walls: the eaves and the verges)
      exclPush(x, z, Math.hypot(L, W) / 2 + 3); CR.avoid(x, z, Math.hypot(L, W) / 2 + 2); st.farms = (st.farms || 0) + 1;
    }
    kgTrees(o, st);
    return st;
  }

  // the trees round the circuit one by one, where they stand and as tall as they are (sk.tree: tools/kagerod/drevesa.py, from the 1 m
  // canopy height map of Meta and WRI: each crown's top, the closed canopy between them filled 6-9 m apart), in place of the shared
  // builder's trees at random by the 16 m land cover (KG_WOODS.p: none): the woods' edges, the rows along the lanes, the lone trees and the
  // clearings as they are. The map has no species: the woods' rule picks them (LK.woods.pick: beech, spruce in blocks, birch), the ones by
  // the river alders; the crown as wide as it is measured (a spruce's narrower). The builder's rules kept (js/world-rbring.js): within
  // LOD.radius(260) of the road, every other one farther than LOD.radius(70) on the lower tiers, none within 3.5 m past the barriers (a few
  // within 8 m), on the pads or a side road; near the road casting shadows, the cheaper ones past 70 m. The crowds keep clear of them
  function kgTrees({ root, exclPush, excluded, CR, naCesti }, st) {
    const hx = (API.T.def.sk || {}).tree; if (!hx) return;
    const u = new Uint8Array(hx.length >> 1); for (let k = 0; k < u.length; k++) u[k] = parseInt(hx.substr(k * 2, 2), 16);
    const dv = new DataView(u.buffer), WD = API.rbLook.kagerod.woods, N = WD.n, LOD = API.LOD, P = API.NR, R = rng(5741), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const tk = [...Array(N)].map((q, k) => new IChunks(WD.geo(k), mat, 128)), tf = [...Array(N)].map((q, k) => new IChunks(WD.geo(k + N), mat, 192));
    const W = KGS === 'winter', al = [new IChunks(W ? kgBareGeo('alder') : API.nrTreeGeo(1), mat, 128), new IChunks(W ? kgBareGeo('alder', true) : API.nrTreeGeo(3), mat, 192)];
    const rN = LOD.radius(70), rF = LOD.radius(260); let n = 0, na = 0;
    for (let k = 0; k + 5 < u.length; k += 6) {
      const x = dv.getInt16(k, true) / 10, z = dv.getInt16(k + 2, true) / 10, h = u[k + 4] / 5, r = u[k + 5] / 10, r1 = R(), r2 = R(), rot = R() * TAU, cv = 0.86 + R() * 0.28, ca = cv * (0.95 + R() * 0.1), cb = cv * (0.95 + R() * 0.1);
      const rd = nrDist(x, z); if (rd > rF || (rd > rN && (k / 6) & 1)) continue;
      if (rd < 48) { const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 3.5) continue; if (nn.i >= 0 && nn.dd < 8 && r1 < 0.4) continue; }
      if (excluded(x, z) || P.pad(x, z, 0) !== 0 || naCesti(x, z, 0)) continue;
      const y = nrGround(x, z) - 0.1, far = rd > 70, wmax = 2.2 * r + 1;
      if (kgRiv && kgRiv.size && kgRivDist(x, z) < 8) {   // by the river: an alder (its crown as measured)
        const hgt = h, wid = Math.min(hgt * (0.72 + r2 * 0.2), wmax); al[far ? 1 : 0].add(x, y, z, rot, wid, hgt, W ? [ca, cv, cb] : [cv * 0.92, cv, cv * 0.9]);
        API.nrShade(x, z, wid * 0.3, 1); na++;
      } else {
        const t = WD.pick(nrLC(x, z), R, far, x, z), sp = t[0];
        const hgt = sp === 4 ? h * 0.55 : h, wid = Math.min(sp === 4 ? hgt * 0.9 : hgt * t[2] / t[1], sp === 4 ? 99 : wmax);   // (the young beech under the old ones' crowns)
        (far ? tf : tk)[sp].add(x, y, z, rot, wid, hgt, [ca, cv, cb]); API.nrShade(x, z, wid * WD.cr[sp], 1);
      }
      if (rd < 40) { exclPush(x, z, 1.2); CR.avoid(x, z, Math.max(1, Math.min(r * 0.5, 3))); }   // (the crowds by the road keep out from under them)
      n++;
    }
    for (const t of tk.concat(al[0])) t.addTo(root, true);
    for (const t of tf.concat(al[1])) t.addTo(root, false);
    st.trees = n; st.alders = na;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    kagerod: { ban: KG_BAN, at: KG_AT, nums: 0, shirts: KG_SHIRTS, smoke: false, camps: 0, seC: [1.1, 1.04, 0.86], gravel: true, noVid: true,
      pitBox: [-55, 75, 1], mow: 0.7, tabelMimo: true, tableEnkrat: true,   // (the pit building on the right of the straight; fainter mowing stripes, on the verges only: kgNoMow)
      woods: KG_WOODS, extra: kgExtra, pad: kgPad, lane: true, fl: { se: SE, sc: SC }, ck: 2,   // (ck: chunks twice as big: from most places much of the short circuit is in view)
      flags: { stand: [{ se: 0.65, sc: 0.2, tm: 0.15 }, { se: 0.5, sc: 0.2, tm: 0.15, rb: 0.15 }], ga: { se: 0.55, sc: 0.2, tm: 0.15, rb: 0.1 }, camp: { se: 0.7, sc: 0.3 }, pole: 'se', podium: 'se' },
      vid: [], poles: [-100, 100, -1], runoff: ['KÅGERÖD', 'SKÅNE', 'SVERIGE'], straight: [-150, 120, -1],
      farms: 0, farm: { wall: [0.94, 0.93, 0.88], roof: [0.55, 0.22, 0.15], end: [0.93, 0.92, 0.87], barn: [0.62, 0.3, 0.22], barnRoof: [0.52, 0.22, 0.15], barnEnd: [0.6, 0.29, 0.21] },   // a Skåne farm: the white limewashed house and a red-brick barn, both under red tiles (docs/proge/kagerod-raziskava.md)
      tvSkip: [1, 3, 4, 6, 8, 9, 10], tvAt: { 7: [42, 70], 11: [-60, -80] }, recov: [0, 5], photo: [0, 5, 7, 11], jets: [[0.1, 0.4, 0.85], [1, 0.82, 0.1], [0.1, 0.4, 0.85]],   // (TV towers at the double right, the long right, the hairpin, the right over the river and the last corner)
      colMod: (P) => (x, z, c) => {   // Skåne in summer: the meadows lush, in lighter and darker patches, buttercups and cow parsley; the farmland's crops
        const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.92 + (n - 0.5) * 0.32 + (m - 0.5) * 0.18;
        c[0] *= k * 0.98; c[1] *= k * 1.01; c[2] *= k * 0.95;
        { const fm = nrLCf(x, z, 0), yf = sstep(0.58, 0.78, P.n3(x * 0.9 + 90, z * 0.9 - 40)) * 0.6 * fm, wf = sstep(0.62, 0.82, P.n1(x * 1.3 - 210, z * 1.3 + 75)) * 0.4 * fm;
          c[0] = lerp(c[0], c[0] * 1.3 + 0.08, yf); c[1] = lerp(c[1], c[1] * 1.12 + 0.04, yf); c[2] = lerp(c[2], c[2] * 0.6, yf);
          c[0] = lerp(c[0], c[0] * 1.15 + 0.12, wf); c[1] = lerp(c[1], c[1] * 1.05 + 0.1, wf); c[2] = lerp(c[2], c[2] * 1.2 + 0.14, wf); }
        const f = nrLCf(x, z, 2);   // the fields: sugar beet dark green, wheat golden, barley paler, a field ploughed
        if (f > 0) { const crop = P.n1(x * 0.3 + 1200, z * 0.3), col = crop < 0.38 ? [0.58, 0.88, 0.46] : crop < 0.62 ? [1.52, 1.12, 0.52] : crop < 0.8 ? [1.3, 1.04, 0.68] : [1.06, 0.84, 0.66];
          c[0] = lerp(c[0], col[0], f * 0.85); c[1] = lerp(c[1], col[1], f * 0.85); c[2] = lerp(c[2], col[2], f * 0.85); }
      } },
  });
  /* ---- the winter of Skåne (opts.season 'winter', docs/odlocitve.md »Sever v snegu«; the world built again when the season changes:
     out.paintFor): a thin cover of snow (SMHI: in the south-west of Skåne it lies for short spells only), the fields ploughed in the autumn
     their dark soil showing through it in the wind-swept patches, the winter wheat white over its rows; the beech woods bare, their crowns a
     purple-grey haze of twigs, the young beeches of the understorey keeping their dry russet leaves into the spring (marcescence), the
     birches' twigs red-brown, the spruce blocks dark green under snow (render.js's seasonWorld puts the snow on their tops); the sand of the
     run-offs and the farms' roofs under snow, no mowing stripes. Render.js's seasonWorld snows the rest over (the grass, the meadows' colours,
     facing up: ground); the colours chosen here are ones it leaves as they are (dark and grey under its lightness, or red under its hue of
     soil): docs/proge/kagerod.md, »Zima« ---- */
  let KGS = 'summer';   // the season the world is painted in: 'winter' or 'summer' (the autumn: render.js's own colours over the summer)
  // a leafless tree (unit height, as js/world.js's nrTreeGeo): a trunk, its main limbs fanning up and out, two twigs off each, the light
  // between them (no solid crown: a bare beech in winter is a grey lace with
  // the snow showing through it, its bark smooth and silver-grey). Its colours are its own (noSeason: render.js's winter leaves them, the
  // grey would go white). far: the cheaper one, more than 70 m out (5 limbs and one light haze of twigs)
  const KG_BAREG = new Map();
  function kgBareGeo(kind, far) {
    const key = kind + (far ? 'f' : ''); if (KG_BAREG.has(key)) return KG_BAREG.get(key);
    const S = KG_BARE_KIND[kind], b = new API.AB(), R = rng(7310 + kind * 17 + (far ? 5 : 0)), h0 = S.fork;
    const limb = (p, q, r, col) => {   // a thin three-sided cone from p (radius r) to q: 3 faces, 4 vertices, shaded round
      const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...d), u = d.map(v => v / L), a = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      const e1 = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]], l1 = Math.hypot(...e1); for (let i = 0; i < 3; i++) e1[i] /= l1;
      const e2 = [u[1] * e1[2] - u[2] * e1[1], u[2] * e1[0] - u[0] * e1[2], u[0] * e1[1] - u[1] * e1[0]], lo = col.map(v => v * 0.82), id = [];
      for (let k = 0; k < 3; k++) { const t = k / 3 * TAU, c = Math.cos(t), s = Math.sin(t), n = [e1[0] * c + e2[0] * s, e1[1] * c + e2[1] * s + 0.3, e1[2] * c + e2[2] * s], ln = Math.hypot(...n);
        id.push(b.v(p[0] + (e1[0] * c + e2[0] * s) * r, p[1] + (e1[1] * c + e2[1] * s) * r, p[2] + (e1[2] * c + e2[2] * s) * r, n[0] / ln, n[1] / ln, n[2] / ln, lo)); }
      const tip = b.v(q[0], q[1], q[2], u[0], u[1], u[2], col), inn = [p[0] + d[0] * 0.3, p[1] + d[1] * 0.3, p[2] + d[2] * 0.3];
      for (let k = 0; k < 3; k++) b.t(id[k], id[(k + 1) % 3], tip, inn);
    };
    API.aTrunk(b, 0, -0.02, 0, S.r, S.top, 4, S.bark);
    const nl = far ? 5 : S.limbs, a0 = R() * TAU;
    for (let k = 0; k < nl; k++) {
      const a = a0 + (k + (R() - 0.5) * 0.5) / nl * TAU, y0 = h0 + (S.top - h0) * (k / nl) * 0.8, rr = S.reach * (0.75 + R() * 0.35), y1 = 0.74 + R() * 0.2;
      const p = [Math.cos(a) * S.r * 0.4, y0, Math.sin(a) * S.r * 0.4], q = [Math.cos(a) * rr, y1, Math.sin(a) * rr];
      limb(p, q, S.r * 0.42, S.limb);
      for (const sd of far ? [k % 2 ? 1 : -1] : [-1, 1]) { const t = 0.4 + R() * 0.25, m = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t], a2 = a + sd * (0.5 + R() * 0.4), r2 = rr * (0.7 + R() * 0.25);
        limb(m, [Math.cos(a2) * r2, y1 + (R() - 0.3) * 0.12, Math.sin(a2) * r2], S.r * (far ? 0.26 : 0.2), S.twig); }
    }
    // far out (from 70 m) the crown's middle is filled by a few steep limbs, so it reads as an open, rounded bare crown (no closed puff: it looked like a flat umbrella)
    if (far) for (let k = 0; k < 4; k++) { const a = a0 + (k + 0.5) / 4 * TAU, rr = S.reach * (0.3 + R() * 0.25); limb([0, S.top * 0.8, 0], [Math.cos(a) * rr, 0.93 + R() * 0.07, Math.sin(a) * rr], S.r * 0.3, S.twig); }
    // the young beech keeps its dry leaves over the winter (marcescence): tan and copper flakes in loose layers round its twigs, the light and the snow
    // showing between them (it was the summer's closed crown painted russet: a dark red ball)
    if (S.leaf) for (let k = 0, n = far ? 26 : 84; k < n; k++) {
      const v = 0.16 + 0.8 * Math.pow(R(), 0.8), w = S.reach * 1.25 * Math.sqrt(Math.max(0.04, Math.sin(Math.min(1, (1.02 - v) / 0.86) * Math.PI * 0.72))), a = R() * TAU, r = w * (0.35 + 0.65 * Math.sqrt(R())), t = a + (R() - 0.5) * 2, z = (far ? 0.085 : 0.05) * (0.7 + R() * 0.7);
      const c = [Math.cos(a) * r, v, Math.sin(a) * r], tx = -Math.sin(t) * z, tz = Math.cos(t) * z, q = 0.78 + R() * 0.4, L = S.leaf[Math.floor(R() * S.leaf.length)].map(u => u * q), nx = Math.cos(a) * 0.55, nz = Math.sin(a) * 0.55, dy = (R() - 0.5) * z * 0.7;
      const id = [[-1, dy, 0], [1, -dy, 0], [(R() - 0.5) * 0.8, 0, 1]].map(([u, y, o]) => b.v(c[0] + tx * u + Math.cos(a) * o * z * 0.5, c[1] + y + (o ? z * 0.75 : 0), c[2] + tz * u + Math.sin(a) * o * z * 0.5, nx, 0.83, nz, L));
      b.t(id[0], id[1], id[2], [0, c[1] - 0.12, 0]);
    }
    const g = b.geometry(); g.attributes.color.noSeason = true; KG_BAREG.set(key, g); return g;
  }
  const KG_BARE_KIND = {   // r: the trunk's radius at its foot; top: its height (the limbs to 0.74-0.94); fork: the lowest limb; reach: the limbs'
    // reach (of the crown's width); bark, limb, twig: their colours (seen in the low winter light)
    beech: { r: 0.034, top: 0.7, fork: 0.32, limbs: 7, reach: 0.3, bark: [0.6, 0.59, 0.56], limb: [0.52, 0.49, 0.48], twig: [0.58, 0.52, 0.52] },   // (smooth silver-grey bark, purple-grey twigs)
    birch: { r: 0.026, top: 0.82, fork: 0.42, limbs: 6, reach: 0.22, bark: [0.84, 0.83, 0.8], limb: [0.48, 0.4, 0.38], twig: [0.5, 0.38, 0.36] },   // (the white trunk, red-brown twigs)
    alder: { r: 0.034, top: 0.74, fork: 0.3, limbs: 6, reach: 0.27, bark: [0.44, 0.43, 0.41], limb: [0.42, 0.39, 0.38], twig: [0.45, 0.4, 0.39] },   // (darker bark, the catkins and cones dark)
    young: { r: 0.022, top: 0.8, fork: 0.12, limbs: 7, reach: 0.34, bark: [0.55, 0.53, 0.5], limb: [0.5, 0.45, 0.42], twig: [0.5, 0.42, 0.36], leaf: [[0.6, 0.39, 0.22], [0.52, 0.31, 0.17], [0.66, 0.47, 0.29]] },   // (the understorey's young beech in its dry leaves)
  };
  const KG_WOODS_W = {   // the woods in winter: 0 the bare beech, 1 the spruce, 2 the bare birch, 4 the young beech in its dry leaves (3 is never
    // drawn: world-rbring.js keeps species 3 for Rio's trees in bloom); 5-9 the far ones
    n: 5, geo: (k) => { const sp = k % 5, far = k >= 5;
      return sp === 1 ? API.hjTreeGeo(0, far) : sp === 2 || sp === 3 ? kgBareGeo('birch', far) : sp === 4 ? kgBareGeo('young', far) : kgBareGeo('beech', far); },
    cr: [0.2, 0.26, 0.2, 0.2, 0.3], p: KG_WOODS.p,   // (the forest floor under the bare crowns less shaded)
    pick(cl, R, far, x, z) {   // the summer's draws (the woods stay where they were): the beeches under 21 m of the woods, a third of them, the young ones in their leaves
      const t = KG_WOODS.pick(cl, R, far, x, z);
      if (t[0] === 0 && cl === 1 && t[1] < 21 * (far ? 1.08 : 1) && API.NR.n3(x * 0.8 + 61, z * 0.8 - 23) < 0.4) { t[0] = 4; t[1] *= 0.55; t[2] = t[1] * 0.9; }
      return t;
    },
  };
  const KG_SUMMER = {};   // the summer's look, kept while the winter's is on (API.rbLook.kagerod's own fields changed)
  function kgSeason(LK, winter) {
    if (!KG_SUMMER.woods) for (const k of ['woods', 'colMod', 'farm', 'mow', 'shirts']) KG_SUMMER[k] = LK[k];
    LK.winter = !!winter;   // (js/world-realizem-bt.js: the meadows' flowers and tussocks)
    if (!winter) { Object.assign(LK, KG_SUMMER); return; }
    LK.woods = KG_WOODS_W; LK.mow = 1e-3;   // (no mowing stripes on the snow)
    LK.farm = Object.assign({}, KG_SUMMER.farm, { roof: [0.93, 0.94, 0.97], barnRoof: [0.92, 0.93, 0.96] });   // (the snow on the tiles: the gable ends as built)
    LK.shirts = [[0.12, 0.2, 0.42], [0.78, 0.12, 0.16], [0.36, 0.38, 0.42], [0.1, 0.34, 0.66], [0.98, 0.8, 0.12], [0.5, 0.36, 0.24], [0.2, 0.3, 0.24], [0.86, 0.86, 0.84]];   // winter coats: navy, red, grey, blue, yellow, brown, dark green, white
    LK.colMod = (P) => { const sum = KG_SUMMER.colMod(P); return (x, z, c) => {
      sum(x, z, c);   // (the summer's under it: seasonWorld snows it over)
      const L = (c[0] + c[1] + c[2]) / 3; c[0] = L * 0.97; c[1] = L * 0.99; c[2] = L * 1.03;   // (the hay meadows' and the paddock's warm tints off: under the snow they are as white as the rest; seasonWorld leaves light warm tints as they are)
      const f = nrLCf(x, z, 2); if (!(f > 0)) return;
      // the fields: two in three ploughed in the autumn, the soil dark through the snow on the wind-swept ridges (in patches of 4-10 m, the
      // furrows' runs along the field), the rest winter wheat under the snow, its rows a faint grey-green
      const crop = P.n1(x * 0.3 + 1200, z * 0.3), pl = crop < 0.66, a = P.n3(x * 0.32 + 15, z * 0.12 - 40), b = P.n5(x * 1.1 - 7, z * 1.1 + 3);
      if (pl) { const bare = sstep(0.52, 0.7, a * 0.7 + b * 0.3) * f;   // (dark grey-brown soil: under seasonWorld's lightness for grey, it stays)
        c[0] = lerp(c[0], 0.2, bare); c[1] = lerp(c[1], 0.185, bare); c[2] = lerp(c[2], 0.17, bare); }
      else { const g = 0.25 * f * sstep(0.4, 0.7, b); c[0] = lerp(c[0], 0.2, g); c[1] = lerp(c[1], 0.22, g); c[2] = lerp(c[2], 0.2, g); }
    }; };
  }
  // after the build, in winter: the run-offs' sand under snow (its picture as seasonWorld's snow, paler), the paddock's buildings' roofs;
  // the asphalt a touch paler and colder (dry, cold, the dust of the winter on it)
  // the snow's own picture: soft lumps of every size and a fine grain, no direction and no repeat to be seen in it (sums of value noise that
  // close over the picture's edges). Render.js's snow is made of two sine waves: along the straights they stood in rows, like ripples on sand
  let kgSnowTex = null;
  function kgSnowPic() {
    if (kgSnowTex) return kgSnowTex;
    const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const g = cv.getContext('2d'), img = g.createImageData(S, S), d = img.data, R = rng(5711), sm = t => t * t * (3 - 2 * t);
    const V = [[4, 0.012], [9, 0.018], [21, 0.022], [47, 0.026], [101, 0.03]].map(([n, a]) => { const G = new Float32Array(n * n); for (let k = 0; k < G.length; k++) G[k] = R() - 0.5; return (i, j) => {
      const x = i / S * n, y = j / S * n, x0 = Math.floor(x), y0 = Math.floor(y), u = sm(x - x0), v = sm(y - y0), x1 = (x0 + 1) % n, y1 = (y0 + 1) % n;
      return 2 * a * lerp(lerp(G[y0 * n + x0], G[y0 * n + x1], u), lerp(G[y1 * n + x0], G[y1 * n + x1], u), v); }; });
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { let n = 0.92 + (R() - 0.5) * 0.045; for (const f of V) n += f(i, j); const o = (j * S + i) * 4;
      d[o] = Math.min(255, 231 * n); d[o + 1] = Math.min(255, 237 * n); d[o + 2] = Math.min(255, 246 * n); d[o + 3] = 255; }
    g.putImageData(img, 0, 0); kgSnowTex = new THREE.CanvasTexture(cv); kgSnowTex.wrapS = kgSnowTex.wrapT = THREE.RepeatWrapping; return kgSnowTex;
  }
  function kgWinterAfter(out, tex) {
    const snowAs = (src) => { const t = kgSnowPic().clone(); t.needsUpdate = true; t.repeat.copy(src.repeat); t.offset.copy(src.offset); t.anisotropy = src.anisotropy; out.ownTex.push(t); return t; };
    // (the ground's own materials take it for render.js's seasonWorld, which lays its own picture only where none is set)
    { const gm = out.ground && out.ground.children[0] && out.ground.children[0].material, S = new Map(); if (gm && gm.map) out.root.traverse(o => { for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [])
      // (the gravel ways' too: render.js's two sine waves stood on them as a herringbone)
      if (m.map && (m.map === gm.map || m.map === tex.makadam) && !m.userData.snowMap) {  if (!S.has(m.map)) S.set(m.map, snowAs(m.map)); m.userData.snowMap = S.get(m.map); } }); }
    // the verges' green tint under the snow off (render.js leaves an eighth of it: the strip by the asphalt lay pale green beside the white
    // meadow and run-offs); their mown stripes only just to be seen. The meadows' ground in the same tone by the same rule: the verge ends 6 m past
    // the barrier in the ground's own colour, and snowed by two rules it showed there as a pale strip with a straight edge. The ploughed soil stays dark
    { const gm = out.ground && out.ground.children[0] && out.ground.children[0].material; if (gm) out.root.traverse(o => { const ca = o.isMesh && o.material === gm && o.geometry && o.geometry.attributes.color; if (!ca || ca.noSeason) return;
      for (let v = 0; v < ca.count; v++) { const r = ca.getX(v), g = ca.getY(v), b = ca.getZ(v), L = (r + g + b) / 3, f = 0.86 + 0.1 * clamp(L, 0, 1.2), w = Math.max(r, g, b) - Math.min(r, g, b) > 0.24 * L ? 0.9 : sstep(0.2, 0.6, L);
        ca.setXYZ(v, lerp(r, 0.93 * f, w), lerp(g, 0.95 * f, w), lerp(b, 0.98 * f, w)); }
      ca.noSeason = true; ca.needsUpdate = true; }); }
    const done = new Set();
    out.root.traverse(o => { for (const m of o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : []) {
      if (done.has(m) || !m.map || m.map !== tex.sand) continue; done.add(m);
      const bed = o.name === 'runoff-gravel', t = bed ? API.rbLook.kagerod.snowedBed(kgSnowPic().image).clone() : snowAs(m.map); if (bed) { t.needsUpdate = true; t.anisotropy = m.map.anisotropy; out.ownTex.push(t); }   // (the run-offs' own: furrows, ruts, stones through the snow)
      const ca = o.geometry && o.geometry.attributes.color, r = ca ? ca.getX(0) : 1, g = ca ? ca.getY(0) : 1, b = ca ? ca.getZ(0) : 1;   // (the run-offs' beige vertex colours made white again: the snow over the gravel)
      m.map = t; if (bed) m.color.setRGB(0.88 / 0.84 / 0.8, 0.9 / 0.84 / 0.8, 0.928 / 0.84 / 0.8); else m.color.setRGB(0.96 / Math.max(0.5, r), 0.97 / Math.max(0.5, g), 1.0 / Math.max(0.5, b));   // (the run-offs in the verges' own tone: a lighter one showed their ends as a straight line across the snow)
      m.needsUpdate = true; } });
    // the flags keep their dyes: the season's snow turned the Swedish yellow cross pale, and the low sun burnt it white
    out.root.traverse(o => { if (o.name === 'flags' && o.geometry && o.geometry.attributes.color) o.geometry.attributes.color.noSeason = true; });
    if (out.asphaltMat && out.asphaltMat.color) out.asphaltMat.color.multiply(new THREE.Color(1.05, 1.06, 1.09));
    // the roadside's tufts and patches (userData.rob: js/world-chase-bt40.js, js/world-chase-bt65.js), built in the summer's green, the
    // buttercup's yellow and the fields' colours: render.js only half-whitens a plant's upright blades, so they stood pale yellow-green on
    // the snow. In a Skåne December the meadow's grass is dead: the tussocks stand straw and grey-brown out of a thin snow (SMHI: a few cm,
    // for short spells), the flat patches (the litter, the fields' soil and crops) are under it. Their colours set here, as built, the season left off them.
    const flat = (g) => { const N = g.attributes.normal, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, at = q => I ? I.getX(q) : q, S = new Set();   // (the flat patches: sunk under the snow, or they lay on it as hard white polygons)
      for (let q = 0; q + 2 < n; q += 3) { const a = at(q), b = at(q + 1), c = at(q + 2); if (Math.min(N.getY(a), N.getY(b), N.getY(c)) > 0.8) S.add(a).add(b).add(c); }
      for (const v of S) P.setY(v, P.getY(v) - 1); if (S.size) P.needsUpdate = true; };
    const KG_DRY = [[0.74, 0.66, 0.5], [0.64, 0.56, 0.43], [0.56, 0.5, 0.42], [0.68, 0.65, 0.58]];   // (straw, tawny, grey-brown, bleached grey)
    out.root.traverse(o => {
      if (!o.isMesh || !o.userData.rob || !o.geometry) return; const ca = o.geometry.attributes.color, N = o.geometry.attributes.normal; if (!ca || ca.noSeason) return;
      for (let v = 0; v < ca.count; v++) {
        const r = ca.getX(v), g = ca.getY(v), b = ca.getZ(v), up = N ? N.getY(v) : 0, u = Math.abs(Math.sin(v * 12.9898 + r * 78.233) * 43758.5453) % 1;
        if (up > 0.8) { const w = 0.95 + u * 0.04; ca.setXYZ(v, 0.92 * w, 0.945 * w, 0.985 * w); continue; }   // (facing up: under the snow)
        const L = (r + g + b) / 3, d = KG_DRY[Math.floor(u * 4) % 4], k = Math.min(1.12, Math.max(0.8, 0.7 + L * 0.8)), s = sstep(0.55, 1, up) * 0.6;   // (lighter as built: lighter straw; their tops a little snowed)
        ca.setXYZ(v, lerp(d[0] * k, 0.92, s), lerp(d[1] * k, 0.95, s), lerp(d[2] * k, 0.99, s));
      }
      if (N) flat(o.geometry);
      ca.noSeason = true; ca.needsUpdate = true;
    });
  }

  // the shared builder's mown bands on the lawns past the barriers (js/world-rbring.js, MOW_B): 5 cm over the ground with normals of their own. Here
  // they lay on meadows (cow parsley, buttercup), crossed one another inside the bends and in the low winter sun stood out as paler and darker
  // slabs in the snow. They share the verges' meshes: a triangle is theirs when all three
  // corners lie 5 cm over the ground; the verges themselves keep their stripes
  function kgNoMow(out) {
    const gm = out.ground && out.ground.children[0] && out.ground.children[0].material; let cut = 0; if (!gm) return;
    out.root.traverse(o => { const g = o.isMesh && o.parent !== out.ground && o.material === gm && o.geometry; if (!g || !g.index) return;
      const p = g.attributes.position, up = new Uint8Array(p.count); for (let i = 0; i < p.count; i++) up[i] = Math.abs(p.getY(i) - API.nrGround(p.getX(i), p.getZ(i)) - 0.05) < 2e-3 ? 1 : 0;
      const I = g.index.array, J = []; for (let k = 0; k < I.length; k += 3) if (!(up[I[k]] && up[I[k + 1]] && up[I[k + 2]])) J.push(I[k], I[k + 1], I[k + 2]);
      if (J.length < I.length) { cut += (I.length - J.length) / 3; g.setIndex(J); } });
    if (out.stats) out.stats.kgMow = cut;
  }
  // the tufts of grass at the roadside and on the meadows (js/world-chase-bt40.js, -bt65.js, js/world-realizem-bt.js): each was a closed five-sided
  // cone, 0.3-0.8 m wide, and from behind the car they read as stones, straw-yellow in the snow and dark green in the summer; the buttercups were
  // yellow lumps half a metre across. Here each cone (known by its five sides round one tip) becomes a bunch of narrow blades leaning outwards from
  // the same place, in the cone's own colours: ten blades; a white-tipped one (cow parsley) thin stems with small white umbels; a yellow one or a
  // yellow lump (buttercup) green blades with small flowers over them. Same meshes, no new draw call; the flat patches and the shrubs as built
  function kgGrass(out) {
    const R = rng(7741), nw = []; let tufts = 0, flowers = 0;
    const tri = (A, a, b, c, n, ca, cc) => { A.p.push(...a, ...b, ...c); for (let k = 0; k < 3; k++) A.n.push(...n); A.c.push(...ca, ...cc, ...ca); };   // (b: the tip)
    const blade = (A, x, y, z, rr, h, base, tip, wd) => {
      const a = R() * TAU, r = rr * Math.sqrt(R()) * 0.75, bx = x + Math.cos(a) * r, bz = z + Math.sin(a) * r, t = R() * TAU, w = wd * (0.7 + R() * 0.6), H = h * (0.65 + R() * 0.7), l = H * (0.15 + R() * 0.4), f = a + (R() - 0.5) * 1.6, s = 0.9 + R() * 0.2;
      const u = Math.cos(t) * w, v = Math.sin(t) * w; tri(A, [bx - u, y, bz - v], [bx + Math.cos(f) * l, y + H, bz + Math.sin(f) * l], [bx + u, y, bz + v], [-v / w * 0.6, 0.79, u / w * 0.6], base, tip.map(q => q * s));
    };
    const flower = (A, x, y, z, rr, h, col, sz) => { const a = R() * TAU, r = rr * Math.sqrt(R()), cx = x + Math.cos(a) * r, cz = z + Math.sin(a) * r, cy = y + h * (0.8 + R() * 0.4), t = R() * TAU, q = sz * (0.7 + R() * 0.6), P = k => [cx + Math.cos(t - k * TAU / 3) * q, cy + (R() - 0.3) * q * 0.7, cz + Math.sin(t - k * TAU / 3) * q];
      tri(A, P(0), P(1), P(2), [0, 0.79, 0], col, col); };
    out.root.traverse(o => {
      const g = o.isMesh && !o.isInstancedMesh && o.geometry; if (!g || g.index || !g.attributes.color || !g.attributes.normal || g.attributes.color.itemSize !== 3 || Object.keys(g.attributes).length !== 3) return;
      const p = g.attributes.position.array, c = g.attributes.color.array, n = g.attributes.normal.array, nt = p.length / 9, A = { p: [], n: [], c: [] }, keep = new Uint8Array(nt).fill(1);
      const same = (a, b) => Math.abs(p[a] - p[b]) < 1e-3 && Math.abs(p[a + 1] - p[b + 1]) < 1e-3 && Math.abs(p[a + 2] - p[b + 2]) < 1e-3, C = v => [c[v], c[v + 1], c[v + 2]], yel = q => q[0] > 0.6 && q[1] > 0.5 && q[2] < 0.45 && q[2] < q[1] * 0.5;
      for (let t = 0; t < nt; t++) {
        const v = t * 9, h = p[v + 4] - p[v + 1];
        // a cone: its five sides one after another round the same tip, the last closing on the first
        let k = 0; if (h > 0.12 && h < 1.2) while (k < 7 && t + k < nt && same(v + 3, v + 9 * k + 3) && Math.abs(p[v + 9 * k + 1] - p[v + 1]) < 1e-3 && (k === 0 || same(v + 9 * k, v + 9 * k - 3))) k++;
        if (k === 5 && same(v, v + 42)) {
          const x = p[v + 3], z = p[v + 5], rr = Math.hypot(p[v] - x, p[v + 2] - z), y = p[v + 1]; if (rr > 0.95) { t += 4; continue; }
          const base = C(v), tip = C(v + 3), white = Math.min(...tip) > 0.7 && Math.min(...base) < 0.35;
          for (let q = 0; q < 5; q++) keep[t + q] = 0; t += 4; tufts++;
          if (white || yel(tip)) { const gr = white ? base.map(q => q * 1.25) : [0.3, 0.42, 0.16], g0 = white ? base : [0.19, 0.27, 0.11]; flowers++;
            for (let q = 0; q < 6; q++) blade(A, x, y, z, rr, h * (white ? 0.8 : 0.75), g0, gr, 0.045);
            for (let q = 0; q < 6; q++) flower(A, x, y, z, rr, h * (white ? 0.95 : 0.85), tip, white ? 0.075 : 0.045); }
          else for (let q = 0; q < 10; q++) blade(A, x, y, z, rr, h, base, tip, 0.055);
          continue;
        }
        // a yellow lump of twenty faces (js/world-realizem-bt.js: blob)
        if (yel(C(v)) && t + 19 < nt) {
          let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, z0 = 1e9, z1 = -1e9, ok = true;
          for (let q = 0; q < 180 && ok; q += 3) { x0 = Math.min(x0, p[v + q]); x1 = Math.max(x1, p[v + q]); y0 = Math.min(y0, p[v + q + 1]); y1 = Math.max(y1, p[v + q + 1]); z0 = Math.min(z0, p[v + q + 2]); z1 = Math.max(z1, p[v + q + 2]); ok = x1 - x0 < 1.8 && z1 - z0 < 1.8 && y1 - y0 < 0.9 && c[v + q] > c[v + q + 2] * 1.6; }
          if (!ok) continue;
          const x = (x0 + x1) / 2, z = (z0 + z1) / 2, rr = (x1 - x0) / 2 * 1.3, col = C(v); for (let q = 0; q < 20; q++) keep[t + q] = 0; t += 19; flowers++;
          for (let q = 0; q < 10; q++) blade(A, x, (y0 + y1) / 2 - 0.1, z, rr, 0.3, [0.19, 0.27, 0.11], [0.34, 0.46, 0.18], 0.05);
          for (let q = 0; q < 10; q++) flower(A, x, (y0 + y1) / 2 - 0.05, z, rr, 0.3, col, 0.045);
        }
      }
      if (A.p.length) nw.push([o, g, A, keep]);
    });
    for (const [o, g, A, keep] of nw) {
      const m = keep.reduce((a, b) => a + b, 0) * 9, G = new THREE.BufferGeometry();
      for (const [nm, k] of [['position', 'p'], ['normal', 'n'], ['color', 'c']]) { const s = g.attributes[nm].array, d = new Float32Array(m + A[k].length); let w = 0;
        for (let t = 0; t < keep.length; t++) if (keep[t]) { d.set(s.subarray(t * 9, t * 9 + 9), w); w += 9; }
        d.set(A[k], w); const b = new THREE.BufferAttribute(d, 3); if (g.attributes[nm].noSeason) b.noSeason = true; G.setAttribute(nm, b); }
      G.computeBoundingSphere(); G.computeBoundingBox(); g.dispose(); o.geometry = G;
      if (o.userData.rob) { o.material = robMat(o.material); }   // (the blades are seen from both sides)
    }
    if (out.stats) { out.stats.kgSopi = tufts; out.stats.kgCvet = flowers; }
  }
  const robMat = (m) => { if (m.side === THREE.DoubleSide) return m; let d = robMat.of.get(m); if (!d) { d = m.clone(); d.side = THREE.DoubleSide; robMat.of.set(m, d); } return d; }; robMat.of = new WeakMap();

  // The gravel beds of the run-offs (js/world-kagerod-obcestje.js: runoffs) lie level at the road's height, where the car drives. The builder lays
  // its verge over them, from the road's edge to a row 0.4 m inside the barrier, and lifts that row onto the ground where the ground stands
  // higher (js/world-rbring.js: lift). At 1812–1820 m of the lap on the right the ground climbs to the upper leg of the lap right at the barrier, so the
  // verge sloped up across the whole bed there, up to 0.86 m above it: a tongue of grass over the gravel. The verge's points that stand above
  // a bed inside its outline go down under it (8 cm, as the rows beside them lie), but not under the ground (6 cm over it, as the builder has
  // it): in the last metre or two before the barrier the ground itself rises, and stays a grass bank at the foot of the tyre wall. The beds
  // are not touched: the car drives at their height.
  const KG_BED = [1811, 1821];   // (metres of the lap from the start line, the right side)
  function kgBeds(out) {
    const gm = out.ground && out.ground.children[0] && out.ground.children[0].material, gH = out.groundH, C = 4, G = new Map(), cell = v => Math.floor(v / C);
    if (!gm || !gH) return;
    out.root.traverse(m => {
      if (!m.isMesh || m.name !== 'runoff-gravel') return;
      const P = m.geometry.attributes.position.array, I = m.geometry.index && m.geometry.index.array, nt = (I ? I.length : P.length / 3) / 3;
      for (let t = 0; t < nt; t++) {
        const a = (I ? I[t * 3] : t * 3) * 3, b = (I ? I[t * 3 + 1] : t * 3 + 1) * 3, c = (I ? I[t * 3 + 2] : t * 3 + 2) * 3, q = [P[a], P[a + 1], P[a + 2], P[b], P[b + 1], P[b + 2], P[c], P[c + 1], P[c + 2]];
        for (let cx = cell(Math.min(q[0], q[3], q[6])); cx <= cell(Math.max(q[0], q[3], q[6])); cx++) for (let cz = cell(Math.min(q[2], q[5], q[8])); cz <= cell(Math.max(q[2], q[5], q[8])); cz++) {
          const k = cx * 8192 + cz; let l = G.get(k); if (!l) G.set(k, l = []); l.push(q);
        }
      }
    });
    // (only there, KG_BED: the grass shoulder of the service road that leaves the track through the bed at 1800 m stays as it is)
    const T = API.T, N = T.px.length, i0 = T.idx(API.wrapS(T.startS + KG_BED[0])), i1 = T.idx(API.wrapS(T.startS + KG_BED[1]));
    const near = (x, z) => { for (let i = i0; i !== (i1 + 1) % N; i = (i + 1) % N) { const dx = x - T.px[i], dz = z - T.pz[i], q = dx * T.nx[i] + dz * T.nz[i];
      if (q > 0 && q < T.br[i] && dx * dx + dz * dz - q * q < T.ds * T.ds) return true; } return false; };
    let n = 0; if (!G.size) return;
    out.root.traverse(m => {
      if (!m.isMesh || m.material !== gm || m.parent === out.ground) return;
      const pa = m.geometry.attributes.position, P = pa.array; let ch = false;
      for (let v = 0; v < P.length; v += 3) {
        const x = P[v], z = P[v + 2], l = G.get(cell(x) * 8192 + cell(z)); if (!l) continue;
        let bed = -1e9;   // (the bed's height at the point; -1e9: the point is not inside a bed's outline)
        for (const q of l) {
          const d = (q[5] - q[8]) * (q[0] - q[6]) + (q[6] - q[3]) * (q[2] - q[8]); if (Math.abs(d) < 1e-9) continue;
          const u = ((q[5] - q[8]) * (x - q[6]) + (q[6] - q[3]) * (z - q[8])) / d, w = ((q[8] - q[2]) * (x - q[6]) + (q[0] - q[6]) * (z - q[8])) / d, r = 1 - u - w;
          if (u >= 0 && w >= 0 && r >= 0) bed = Math.max(bed, u * q[1] + w * q[4] + r * q[7]);
        }
        if (bed < -1e8 || P[v + 1] <= bed - 0.04 || !near(x, z)) continue;
        const y = Math.max(bed - 0.08, gH(x, z) + 0.06); if (y < P[v + 1] - 0.005) { P[v + 1] = y; ch = true; n++; }
      }
      if (ch) { pa.needsUpdate = true; m.geometry.computeBoundingSphere(); m.geometry.computeBoundingBox(); }
    });
    if (out.stats) out.stats.kgBeds = n;   // (for the tests: how many points of the verges went down)
  }

  World.keep('NR', 'kagerod');   // (its grids kept between its builds; World.build frees the others')
  // the soft shade at the foot of the walls (js/world.js aoWorld, added after this build): its picture is uploaded upside down (flipY), so the
  // dark edge lies out on the grass and the foot is clear. Turned round here on this track's own strips, once, before the first frame (not
  // on the shared picture; nothing to do once that is put right)
  function kgFoot(out) {
    const d = out.dyn, e0 = d.ext; let done = false;
    d.ext = (t, car, cam, race) => {
      if (!done) { done = true; out.root.traverse(m => { if (m.name !== 'ao' || !m.material.map || !m.material.map.flipY) return; const u = m.geometry.attributes.uv; for (let k = 1; k < u.array.length; k += 2) u.array[k] = 1 - u.array[k]; u.needsUpdate = true; }); }
      if (e0) e0(t, car, cam, race);
    };
  }

  // the pit apron's two ends (js/world-rbring.js ends it square across the lane): its asphalt narrowing over 24 m to the lane alone
  function kgApron(out) {
    const T = API.T, sd = T.def.pit[0] < 0 ? -1 : 1, [q0, q1] = API.rbLook.kagerod.pitBox, w = API.wrapS, P = [], C = [], U = [], I = [], L = 24, n = 12;
    for (const [q, d] of [[q0 - 20, -1], [q1 + 20, 1]]) {
      let pr = -1;
      for (let k = 0; k <= n; k++) {
        const s = w(T.startS + q + d * (k ? L * k / n : -3)), i = T.idx(s), p = T.pitAt(s); if (!p) break;
        const b = (sd > 0 ? T.br : T.bl)[i], f = 1 - sstep(0, 1, k / n), y = T.elevAt(s).y, r = P.length / 3;
        for (const o of [lerp(p.o - 3.4, b + 0.45, f), p.o - 3.4, p.o + 3.4, lerp(p.o + 3.4, b + 18, f)]) { const x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o; let h = y + (k ? 0.028 : 0.015); if (o > p.o + 3.5) for (const a of [-3, -1.5, 0, 1.5, 3]) for (const b of [-3, -1.5, 0, 1.5]) h = Math.max(h, nrGround(x + a, z + b) + 0.03);   // (over the odd terrain point standing out by its edge)
          P.push(x, h, z); C.push(1, 1, 1); U.push(x / 8, -z / 8); }
        if (pr >= 0) for (const e of [0, 2]) { const a = pr + e, c = r + e; if (sd * d > 0) I.push(a, a + 1, c + 1, a, c + 1, c); else I.push(a, c + 1, a + 1, a, c, c + 1); }
        pr = r;
      }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, out.asphaltMat); m.receiveShadow = true; m.name = 'apron-ends'; out.root.add(m); if (g.attributes.normal.getY(0) < 0) console.warn('kagerod: apron ends face down');
  }

  // the snowdrifts of the winter: the wind's low banks at the foot of the barriers on both sides, 0.1-0.5 m high, rising, falling and dying out
  // along them (thin snow on the ground, SMHI; drifts where a fence stops it). Drawn only: the barriers and the ground the cars drive on are
  // as they were. They run out into the flat snow, at the foot and at both ends, and take its picture (they were hard white
  // tongues, cut off blunt). None along the pits, in the side roads' mouths (def.stranske) nor where the barrier stands close to the road. One mesh
  function kgDrifts(out, tex) {
    const T = API.T, def = T.def, N = T.N, ds = T.ds, st = Math.max(1, Math.round(3 / ds)), pitS = def.pit[0] < 0 ? -1 : 1, P = [], C = [], U = [], I = [], n = Math.ceil(N / st);
    const FOOT = [0.9, 0.915, 0.945], TOP = [0.98, 0.985, 1], roads = (def.stranske || []).map(q => q[6]);
    const byRoad = (x, z) => roads.some(L => { for (let k = 0; k + 3 < L.length; k += 2) { const ax = L[k], az = L[k + 1], bx = L[k + 2] - ax, bz = L[k + 3] - az, f = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1), 0, 1); if (Math.hypot(x - ax - bx * f, z - az - bz * f) < 5) return true; } return false; });
    const wave = (s, a) => 0.5 + 0.5 * Math.sin(s * TAU * Math.round(T.len / a) / T.len + a), pitBy = (s) => T.pitAt(s) || T.pitAt(s + 25) || T.pitAt(s - 25);   // (whole waves in a lap: no step at the start line)
    for (const side of [-1, 1]) {
      const barAt = (i) => (side > 0 ? T.br[i] : T.bl[i]), free = [], end = new Array(n).fill(1e9);
      for (let k = 0; k < n; k++) { const i = k * st, b = barAt(i) * side; free[k] = !(barAt(i) - T.w < 3.2 || (side === pitS && pitBy(i * ds)) || byRoad(T.px[i] + T.nx[i] * b, T.pz[i] + T.nz[i] * b)); if (!free[k]) end[k] = 0; }
      for (let q = 0; q < 2 * n; q++) { const k = q % n, j = n - 1 - k; end[k] = Math.min(end[k], end[(k + n - 1) % n] + st * ds); end[j] = Math.min(end[j], end[(j + 1) % n] + st * ds); }   // (m to where there can be none: it dies out before)
      const sec = (k) => {
        if (!free[k]) return null;
        const i = k * st, s = i * ds, bar = barAt(i), at = (o) => [T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o];
        const u = 0.5 * wave(s, side > 0 ? 97 : 83) + 0.4 * wave(s, side > 0 ? 41 : 53) + 0.1 * wave(s, 23), H = 0.5 * sstep(0.22, 0.85, u) * sstep(2, 20, end[k]); if (H < 0.004) return null;
        const vr = API.rbVerge(i, side), vh = (o) => { let k = 1; while (k < vr.length - 1 && o > vr[k][0]) k++; const a = vr[k - 1], b = vr[k]; return T.hy[i] + lerp(a[1], b[1], clamp((o - a[0]) / Math.max(1e-3, b[0] - a[0]), 0, 1)); };
        const wd = Math.min(0.5 + H * 3, bar - T.w - 1.6), o1 = bar - 0.12;   // (its long slope towards the road, its crest close to the barrier)
        return [[o1 - wd, -0.03], [o1 - wd * 0.62, H * 0.42], [o1 - wd * 0.25, H * 0.95], [o1, H]].map(([o, h], j) => { const [x, z] = at(o); return [x, vh(o) + h, z, j ? [0.6, 0.9, 1][j - 1] * sstep(0.004, 0.14, H) : 0]; });
      };
      let a = null;
      for (let k = 0; k <= n; k++) {
        const b = sec(k % n), r = P.length / 3;
        if (b) b.forEach((v, j) => { P.push(v[0], v[1], v[2]); C.push(...(j ? TOP : FOOT), v[3]); U.push(v[0] / 8, -v[2] / 8); });
        if (a != null && b) for (let j = 0; j < 3; j++) { const p = a + j, q = r + j; if (side > 0) I.push(p, p + 1, q + 1, p, q + 1, q); else I.push(p, q + 1, p + 1, p, q, q + 1); }
        a = b ? r : null;
      }
    }
    if (!I.length) return;
    const g = new THREE.BufferGeometry(), col = new THREE.Float32BufferAttribute(C, 4); col.noSeason = true;   // (snow already: render.js seasonWorld leaves it)
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', col); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const nv = g.attributes.normal, n0 = new THREE.Vector3(), down = nv.getY(0) < 0;   // (soft snow: its foot lit as the flat snow it runs out into, its slope half-way, or the low sun drew it as a hard white strip)
    for (let v = 0; v < nv.count; v++) { const k = [1, 0.7, 0.55, 0.6][v % 4]; n0.set(nv.getX(v) * (1 - k), lerp(nv.getY(v), 1, k), nv.getZ(v) * (1 - k)).normalize(); nv.setXYZ(v, n0.x, n0.y, n0.z); }
    const pic = kgSnowPic().clone(); pic.needsUpdate = true; pic.repeat.copy(tex.sand.repeat); pic.anisotropy = tex.sand.anisotropy; out.ownTex.push(pic);
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: pic, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); m.receiveShadow = true; m.name = 'zameti'; m.userData.rob = 1; out.root.add(m);   // (rob: a layer with soft edges, js/vzmetenje.js: the wheels stand on it, they sank into it)
    if (down) console.warn('kagerod: drifts face down');
  }

  World.ext.kagerod = (scene, tex, opts) => {
    KGS = opts && opts.season === 'winter' ? 'winter' : 'summer';
    kgSeason(API.rbLook.kagerod, KGS === 'winter');
    return API.extThen(World.ext.rbring(scene, tex, opts), (out) => {   // (the shared builder: js/world-rbring.js, a generator)
    if (out) {
      // the side roads' strips (def.stranske) are gravel here: the gravel's own picture, not the asphalt's (in winter packed snow: render.js seasonWorld)
      let sm = null;
      out.root.traverse(o => { if (!o.userData.stranska) return; if (!sm) { sm = o.material.clone(); sm.map = tex.makadam; sm.transparent = true; sm.depthWrite = false; const rag = API.rbLook.kagerod.ragged; if (rag) rag(sm, KGS === 'winter', false); }   // (as dig below: from js/world-kagerod-obcestje.js, not there in a world built without it)
        // (five points across a strip, js/world-cesta.js asfalt: its two outer ones see-through and broken up by noise, as the other ways by the track; it was cut off as with a knife. Drawn before the run-offs' gravel, -1, which lies over it)
        o.material = sm; o.renderOrder = -2; const g = o.geometry, c = g.attributes.color, s = c.itemSize, five = c.count % 5 === 0, a = new Float32Array(c.count * 4);
        for (let v = 0; v < c.count; v++) { for (let k = 0; k < 3; k++) a[4 * v + k] = c.array[s * v + k] * [0.5, 0.56, 0.62][k]; a[4 * v + 3] = five && (v % 5 === 0 || v % 5 === 4) ? 0 : 1; }
        g.setAttribute('color', new THREE.BufferAttribute(a, 4)); });
      out.season = KGS; out.paintFor = (s) => (s === 'winter' ? 'winter' : 'summer');   // (built again when the winter comes or goes: render.js worldStale)
      kgApron(out);
      kgBeds(out);
      if (KGS === 'winter') { kgWinterAfter(out, tex); kgDrifts(out, tex); out.noBloom = true; }   // (noBloom: no flowers among world.js's roadside clumps, verge)
      out.root.traverse(o => { if (o.userData.stranska) o.userData.rob = 1; });   // (rob: the wheels stand on the strips, js/vzmetenje.js; only after kgWinterAfter, which whitens and sinks every layer so marked)
      kgNoMow(out); kgGrass(out);
      kgFoot(out);
      if (API.rbLook.kagerod.dig) API.rbLook.kagerod.dig(out);   // (the underpass's cuttings: js/world-kagerod-obcestje.js)
    }
    return out;
    });
  };
})();
