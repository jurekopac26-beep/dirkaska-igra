/* =========================================================================
   WORLD — Biķernieki, Latvija (theme 'bikernieki'): the circuit in the Biķernieki forest park on the east side of Riga, its own parts on
   the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.bikernieki) goes on
   API.rbLook; World.ext.bikernieki builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A6), the track: docs/proge/bikernieki.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.pad, LK.fl): the pine woods on the old dunes (Scots pine, a block of Norway
   spruce here and there, birch: js/world-harju.js's hjTreeGeo), sandy patches on the open land; the lake Linezers and the ponds round
   the circuit (def.sk.lakes: OpenStreetMap) as still water in their dug beds, their shallows and the foam at the waterline (World's
   waterMat, shoreBand), the reedbeds on the lake's shore (def.sk.reeds: OpenStreetMap) and reeds along it by the road; the buildings
   by the circuit (def.sk.bld: OpenStreetMap); the Latvian flag among the fans' flags. Only place names on its boards (no names of the
   circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, NRC, TAU, box, clamp, cone, inPoly, lerp, mergeBands, nrDem, nrGH, nrGround, nrLC, nrLCf, nrNear, polyDist, rng, shoreBand, sstep, vary, waterMat, waterline } = API;
  // the text boards: place names (the forest park, the city, the country, the districts round the park, the lake, the region), the
  // grandstands' names (def.stands) and the start line's
  const BK_BAN = [['BIĶERNIEKI', '#9e3039', '#fff', '#fff'], ['RĪGA', '#1d3f6e', '#fff', '#9e3039'], ['STARTS · FINIŠS', '#16181c', '#fff', '#9e3039'], ['LATVIJA', '#9e3039', '#fff', '#fff'],
    ['MEŽCIEMS', '#245a3a', '#fff', '#fff'], ['PURVCIEMS', '#1d3f6e', '#fff', '#fff'], ['LINEZERS', '#245a3a', '#fff', '#9e3039'], ['VIDZEME', '#3a3f46', '#fff', '#9e3039']];
  const BK_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const BK_MOW = 0.4;   // the mower's stripes, of the shared builder's own strength: mild, just visible from behind the car (docs/proge/bikernieki.md, »Košnja«)
  const BK_SHIRTS = [[0.62, 0.19, 0.22], [0.95, 0.95, 0.93], [0.12, 0.18, 0.36], [0.4, 0.42, 0.46], [0.14, 0.14, 0.16], [0.2, 0.48, 0.3], [0.3, 0.55, 0.85], [0.92, 0.92, 0.9],
    [0.56, 0.44, 0.32], [0.86, 0.32, 0.12], [0.98, 0.8, 0.12], [0.7, 0.12, 0.16]];   // the fans' shirts in summer: carmine and white, navy, grey and black, a few green, blue and bright ones
  const LV = [[0.62, 0.19, 0.22], [0.62, 0.19, 0.22], [0.95, 0.95, 0.94], [0.62, 0.19, 0.22], [0.62, 0.19, 0.22]];   // the Latvian flag: carmine, a white band, carmine (2 : 1 : 2)

  // the trees (LK.woods, on the builder's land cover: 0 open, 1 the woods, 2 the lakes and the reeds, 3 built-up): 0 Norway spruce, 1 Scots
  // pine, 2 silver birch (js/world-harju.js's); 3-5 the plainer ones far from the road. The woods tall old pines on the dunes, spruce in
  // blocks of their own (the noise), birch among them; birches and young pines on the open land and by the buildings; none in the water
  const BK_WOODS = {
    n: 3, geo: (k) => bkEver(k >= 3 || (API.LOD && API.LOD.tier === 0) ? API.hjTreeGeo(k % 3, k >= 3) : bkTree(k), k % 3), cr: [0.26, 0.33, 0.3], p: [0.014, 0.9, 0, 0.03],
    pick(cl, R, far, x, z) {
      const P = API.NR, r = R(), r2 = R(); let sp, h;
      if (cl === 1) { const blk = P.n1(x * 0.6 + 520, z * 0.6 - 180); sp = r < 0.18 ? 2 : blk < 0.3 ? 0 : 1; h = sp === 0 ? 16 + r2 * 7 : sp === 1 ? 19 + r2 * 8 : 13 + r2 * 5; }
      else if (cl === 3) { sp = r < 0.55 ? 2 : 1; h = 8 + r2 * 6; }
      else { sp = r < 0.5 ? 2 : 1; h = 9 + r2 * 7; }
      const th = API.rbLook.bikernieki.treeH ? API.rbLook.bikernieki.treeH(x, z) : 0; if (th) h *= clamp((th + 2) / 24, 0.42, 1.08);   // (the woods as high as they are there: js/world-bikernieki-stavbe.js)
      if (far) h *= 1.08;
      return [sp, h, h * (sp === 0 ? 0.46 + r2 * 0.12 : sp === 1 ? 0.5 + r2 * 0.18 : 0.58 + r2 * 0.2)];
    },
  };

  // the lakes (def.sk.lakes: [name, x, z, ...]) per build: the outline, its box, the water's level: a little under the ground round its
  // shore (the lowest quarter of the terrain model there), under the road by it (0.9 m below the road within 40 m)
  let BKL = [];
  function bkLakes() {
    const T = API.T, out = [];
    for (const L of (T.def.sk || {}).lakes || []) {
      const poly = []; for (let k = 1; k + 1 < L.length; k += 2) poly.push([L[k], L[k + 1]]);
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const hs = poly.map(([x, z]) => nrDem(x, z)).sort((a, b) => a - b); let lvl = hs[Math.floor(hs.length / 4)] - 0.3;
      for (let i = 0; i < T.N; i++) { const x = T.px[i], z = T.pz[i]; if (x > x0 - 50 && x < x1 + 50 && z > z0 - 50 && z < z1 + 50 && polyDist(poly, x, z) < 40) lvl = Math.min(lvl, T.hy[i] - 0.9); }
      out.push({ name: L[0], poly, b: [x0, x1, z0, z1], lvl });
    }
    return out;
  }
  // LK.pad (the builder's ground round the circuit, before it is built): the lakes' beds dug and the land kept above the water, both on one
  // even slope through the shore (0.1 m per metre from the outline: the terrain's 10 m cells then cut the water along the outline, not in
  // steps along the cells), the bed shelving on to 2 m, the land back to its own height within 10 m; not inside the barriers, fully only
  // 6 m past them
  function bkPad(pad0) {
    BKL = bkLakes();
    const NRN = API.NRN;
    return (x, z, h) => {   // (NRN: the nearest road sample of the point being built, its offset and its distance past the barriers: js/world.js nrH)
      h = pad0(x, z, h);
      for (const L of BKL) {
        const b = L.b; if (x < b[0] - 8 || x > b[1] + 8 || z < b[2] - 8 || z > b[3] + 8) continue;
        const d = polyDist(L.poly, x, z), f = sstep(1, 6, NRN.dd);
        if (inPoly(L.poly, x, z)) return lerp(h, Math.min(h, L.lvl - Math.min(2, 0.1 * d + 0.02 * d * d)), f);
        if (d < 10) { const t = L.lvl + 0.1 * d; return lerp(h, lerp(t, Math.max(h, t), sstep(0, 10, d)), f); }
      }
      return h;
    };
  }

  // the water: flat at each lake's level (World's waterMat without its picture, whose bright swirls are a shallow sea's: a lake among trees, dark, wavelets, the sky mirrored, darker near the land round
  // it), a shore band round each (the shallows, the foam at the waterline: where the terrain meets the water); nothing stands in it
  const BK_LAKE = 0x2f3d38;   // (its colour: assumed, docs/proge/bikernieki.md)
  function bkWater({ root, tex, exclPush, CR, out }, st) {
    if (!BKL.length) return;
    const G = API.NR.G, gw = new GB(true), wc = [1, 1, 1], bands = [], gi = (v, o, n) => clamp(Math.floor((v - o) / NRC), 0, n - 1);
    for (const L of BKL) {
      const y = L.lvl, Q = (p) => [p[0], y, p[1]], uv = (p) => [p[0] / 16, -p[1] / 16];
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(L.poly.map(p => new THREE.Vector2(p[0], p[1])), [])) {
        const A = L.poly[a], B = L.poly[b], C = L.poly[c]; gw.triO(Q(A), Q(B), Q(C), wc, [A[0], y - 5, A[1]], wc, wc, uv(A), uv(B), uv(C)); }
      const [x0, x1, z0, z1] = L.b;
      for (let z = z0 + 6; z < z1; z += 12) for (let x = x0 + 6; x < x1; x += 12) if (inPoly(L.poly, x, z) && polyDist(L.poly, x, z) > 4) { exclPush(x, z, 9); CR.avoid(x, z, 8); }   // (no tree, nobody in it)
      for (const [x, z] of L.poly) exclPush(x, z, 2);
      const wl = waterline(nrGH, G.x0, G.z0, NRC, gi(x0 - 14, G.x0, G.nx), gi(x1 + 22, G.x0, G.nx), gi(z0 - 14, G.z0, G.nz), gi(z1 + 22, G.z0, G.nz), y);   // (where the terrain meets the water)
      const sd = (x, z) => { const d = polyDist(L.poly, x, z); return Math.min(inPoly(L.poly, x, z) ? d : -d, wl(x, z)); };
      bands.push(shoreBand(x0 - 6, z0 - 6, x1 + 6, z1 + 6, y + 0.015, sd, 16));
      st.lakes++;
    }
    const WO = { len: 0.9, amp: 0.6, refl: 0.5, land: 0.8, shal: 0.5, lap: 0.5, surf: 0 }, wm = new THREE.Mesh(gw.geometry(), waterMat(tex, Object.assign({ color: BK_LAKE, plain: true }, WO)));
    const white = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat); white.needsUpdate = true; out.ownTex.push(white);   // (made for this build: freed with the track)
    const asWater = (m) => { m.map = white; m.userData.noCloud = true; };   // (the animals (js/world-zivali.js) know a water by its having a picture: a white dot; the cloud shadows by the game's own one: kept out here)
    asWater(wm.material);
    wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); root.add(wm); out.dyn.water = tex.water;
    const sg = mergeBands(bands); if (!sg) return;   // (as API.addShore, which takes the water's picture for its clock: there is none here)
    const sm = new THREE.Mesh(sg, waterMat(tex, Object.assign({ color: BK_LAKE, plain: true, band: true, vc: !!sg.attributes.color }, WO)));
    asWater(sm.material); sm.receiveShadow = true; sm.matrixAutoUpdate = false; sm.updateMatrix(); root.add(sm);
  }

  // the reeds: tufts of stems (green, the tips paler) on a 3 m grid in the reedbeds (def.sk.reeds: OSM), and along the named lake's shore
  // within 90 m of the road, at the waterline every 5-10 m in stretches with gaps; not inside the barriers
  // The tufts go into meshes of their own (320 m squares, left out of the frame when out of view) that cast no shadows: a stem's shadow
  // is not seen from the chase camera, and in the builder's scenery chunks every tuft was drawn twice (the shadow pass). More than RD_FAR m
  // from the road the reedbed's grid is every other spot, the tufts there wider: half the triangles where no stem can be told apart
  const RD_FAR = 50, RD_SQ = 320;
  function bkReeds({ root, exclPush, matV }, st) {
    const T = API.T, R = rng(5741), C = [[0.34, 0.45, 0.17], [0.4, 0.48, 0.2], [0.48, 0.5, 0.25]], tip = [0.66, 0.6, 0.4];
    const rdist = (x, z) => { const i = T.nearestIdx(x, z); return Math.hypot(x - T.px[i], z - T.pz[i]); };
    const near = (x, z) => { const q = nrNear(x, z); return q.i >= 0 && q.dd < 2; }, far = (x, z) => rdist(x, z) > 90;
    const RG = new Map(), rg = (x, z) => { const k = Math.floor(x / RD_SQ) + ',' + Math.floor(z / RD_SQ); let g = RG.get(k); if (!g) RG.set(k, g = new GB()); return g; };
    const clump = (x, z, y, wide) => {
      const g = rg(x, z), col = C[Math.floor(R() * 3)], k = wide ? 1.6 : 1;
      for (let q = 0, n = 3 + Math.floor(R() * 3); q < n; q++) { const a = R() * TAU, d = R() * 1.2 * k, rx = x + Math.cos(a) * d, rz = z + Math.sin(a) * d, rr = (0.2 + R() * 0.14) * k, rh = 1.4 + R() * 1.0, rc = vary(col, R, 0.12), ra = R() * TAU;
        if (!(World.podrast && World.podrast.sop(0, rx, y - 0.2, rz, rr * 1.4, rh, rc, ra))) cone(g, rx, y - 0.25, rz, rr, rh, 3, rc, tip, ra); }   // (tufts, not single stems: seen from the chase camera)
      exclPush(x, z, 1.6); st.reeds++;
    };
    const lvlAt = (x, z) => { let L = null, bd = 1e9; for (const Lk of BKL) { const d = polyDist(Lk.poly, x, z); if (d < bd) { bd = d; L = Lk; } } return L ? L.lvl : -1e9; };
    for (const r of (T.def.sk || {}).reeds || []) {
      const poly = []; for (let k = 0; k + 1 < r.length; k += 2) poly.push([r[k], r[k + 1]]);
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let z = z0; z <= z1; z += 3) for (let x = x0; x <= x1; x += 3) {
        const px = x + (R() - 0.5) * 2.4, pz = z + (R() - 0.5) * 2.4; if (!inPoly(poly, px, pz) || near(px, pz)) continue;
        const rd = rdist(px, pz), wide = rd > RD_FAR; if (rd > 90 || (wide && ((Math.round((x - x0) / 3) + Math.round((z - z0) / 3)) & 1))) continue;
        clump(px, pz, Math.max(nrGround(px, pz), lvlAt(px, pz) - 0.3), wide); }
    }
    for (const L of BKL) {
      if (!L.name) continue;
      const n = L.poly.length;
      for (let k = 0; k < n; k++) {
        const [ax, az] = L.poly[k], [bx, bz] = L.poly[(k + 1) % n], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        let px = -(bz - az) / len, pz = (bx - ax) / len; if (!inPoly(L.poly, (ax + bx) / 2 + px * 1.5, (az + bz) / 2 + pz * 1.5)) { px = -px; pz = -pz; }   // (towards the water)
        for (let t = R() * 5; t < len; t += 5 + R() * 5) {
          if (R() < 0.3) continue;
          const u = t / len, o = 0.4 + R() * 1.2, x = lerp(ax, bx, u) + px * o, z = lerp(az, bz, u) + pz * o;
          if (near(x, z) || far(x, z)) continue;
          clump(x, z, L.lvl);
        }
      }
    }
    for (const g of RG.values()) { if (g.empty) continue; const m = new THREE.Mesh(g.geometry(), matV); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'reeds'; root.add(m); st.reedMeshes++; }
  }

  // a building that reaches over the game's barrier (it stands farther out than the real one; OSM: the hut at 2391-2404 m, the
  // end of the long building at ~280 m): only its part
  // behind the barrier, in its true place, cut 0.5 m from it. beyond: metres past that line
  const beyond = (p) => { const n = API.nrNear(p[0], p[1]), T = API.T; return n.i < 0 ? 99 : Math.abs(n.lat) - (n.lat < 0 ? T.bl : T.br)[n.i] - 0.5; };
  const CUT = [6, 11];   // (their places in def.sk.bld)
  function hutCut(g, P, y, h, wc, rc) {
    // (its walls in 1 m steps: the barrier curves, so a long wall with both corners behind it can still reach over it in between)
    const S = []; P.forEach((a, k) => { const b = P[(k + 1) % P.length], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let q = 0; q < n; q++) S.push([a[0] + (b[0] - a[0]) * q / n, a[1] + (b[1] - a[1]) * q / n]); });
    let Q = []; const cuts = []; S.forEach((a, k) => {
      const b = S[(k + 1) % S.length], va = beyond(a), vb = beyond(b); if (va >= 0) Q.push(a);
      if (va >= 0 !== vb >= 0) { let lo = 0, hi = 1; for (let q = 0; q < 20; q++) { const t = (lo + hi) / 2; if (beyond([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]) >= 0 === va >= 0) lo = t; else hi = t; } const t = va >= 0 ? lo : hi, p = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; Q.push(p); cuts.push([p, va >= 0]); }
    });
    // (the new wall between two cuts is straight, the barrier may bulge past it: the wall moved back, whole, by as much as it reaches over)
    for (let k = 0; k < cuts.length; k++) {
      const [a, out] = cuts[k], [b] = cuts[(k + 1) % cuts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (!out || l < 0.5) continue;   // (from where the outline goes over the barrier to where it comes back)
      let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, back = 0; const side = (p) => (p[0] - a[0]) * nx + (p[1] - a[1]) * nz;
      if (Q.reduce((s, p) => s + side(p), 0) < 0) { nx = -nx; nz = -nz; }
      for (let q = 0; q <= l; q += 0.5) back = Math.max(back, -beyond([a[0] + (b[0] - a[0]) * q / l, a[1] + (b[1] - a[1]) * q / l]));
      if (back < 0.02) continue;
      const R = []; Q.forEach((p, j) => { const e = Q[(j + 1) % Q.length], u = side(p) - back, v = side(e) - back; if (u >= 0) R.push(p); if (u >= 0 !== v >= 0) R.push([p[0] + (e[0] - p[0]) * u / (u - v), p[1] + (e[1] - p[1]) * u / (u - v)]); }); Q = R;
    }
    // (and the points on one straight wall left out again: whole walls for the windows, no more triangles than its shape needs)
    const off = (a, b, c) => { const l = Math.hypot(c[0] - a[0], c[1] - a[1]); return l < 1e-6 ? 0 : Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / l; };
    for (let k = 0; k < Q.length && Q.length > 3;) { if (off(Q[(k + Q.length - 1) % Q.length], Q[k], Q[(k + 1) % Q.length]) < 0.01) Q.splice(k, 1); else k++; }
    if (Q.length < 3) return null;
    let mx = 0, mz = 0; for (const [a, b] of Q) { mx += a / Q.length; mz += b / Q.length; }
    const inn = [mx, y + h / 2, mz];
    Q.forEach((a, k) => { const b = Q[(k + 1) % Q.length]; g.quadO([a[0], y - 0.4, a[1]], [b[0], y - 0.4, b[1]], [b[0], y + h, b[1]], [a[0], y + h, a[1]], wc, inn); g.triO([mx, y + h, mz], [a[0], y + h, a[1]], [b[0], y + h, b[1]], rc, inn); });
    return Q;
  }

  // this track's own near trees, of height 1 (the far ones and all of NIZKA keep the plain shapes of js/world-harju.js, and the colours are theirs): 0 a Norway spruce in whorls of separate hanging boughs
  // round a dark middle, 1 an old Scots pine, grey-brown below and orange up high, with flat cushions of needles at the ends of bare limbs, 2 a silver birch with a light crown of hanging clumps.
  // aPo tells the crowns' shader (js/world-bikernieki-videz7.js) what a face is: [1 a spruce's bough, 2 pine needles, 3 birch leaves, 4 bark, 5 a birch's bark, 0 the plain look; along the bough 0..1; off its middle 0..1];
  // with the plain look: [0; 1 an evergreen's needles; 1 a pine's, 0 a spruce's], else [0; 0; 3 birch leaves, 4 bark, 5 a birch's white bark, 0 none of these] (bkEver: the same on the plain shapes)
  function bkTree(kind) {
    const b = new API.AB(), Q = [], R = rng(6007 + kind * 11), f = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const mark = (k, u, v) => { while (Q.length < b.P.length) Q.push(k, u || 0, v || 0); };
    const stem = (y0, h, r, r2, n, col, k) => { API.aTrunk(b, 0, y0, 0, r, h, n, col, r2); mark(k); };
    const fade = (y, c) => { for (let i = 0; i < b.P.length; i += 3) if (b.P[i + 1] > y) for (let j = 0; j < 3; j++) b.C[i + j] = c[j]; };   // (the bark's colour runs over into the next piece's: what is laid so far, above y)
    const limb = (y0, px, py, pz, r, col) => {   // (bare wood from the trunk to a cushion: three faces)
      const l = Math.hypot(px, pz) || 1, sx = -pz / l * r, sz = px / l * r, inn = [px * 0.3, (y0 * 2 + py) / 3 + r * 0.3, pz * 0.3];
      const a = b.v(sx, y0, sz, sx / r, 0.2, sz / r, col), c = b.v(-sx, y0, -sz, -sx / r, 0.2, -sz / r, col), d = b.v(0, y0 + r * 1.5, 0, 0, 1, 0, col), t = b.v(px, py, pz, 0, 1, 0, col);
      b.t(a, c, t, inn); b.t(c, d, t, inn); b.t(d, a, t, inn); mark(4);
    };
    const puff = (px, y, pz, r, up, dn, c, lo, hi, k) => {   // (a clump of leaves: an uneven rim of six, domed up by up, hanging down by dn; twelve faces)
      const rot = R() * TAU, inn = [px, y + (up - dn) * 0.3, pz], rim = [], n = 6;
      const top = b.v(px + (R() - 0.5) * r * 0.5, y + up, pz + (R() - 0.5) * r * 0.5, 0, 1, 0, f(c, hi)), bot = b.v(px, y - dn, pz, 0, -1, 0, f(c, lo));
      for (let i = 0; i < n; i++) { const a = rot + (i + (R() - 0.5) * 0.45) * TAU / n, l = r * (0.82 + 0.36 * R()); rim.push(b.v(px + Math.cos(a) * l, y + (R() - 0.5) * 0.5 * Math.min(up, dn), pz + Math.sin(a) * l, Math.cos(a) * 0.8, 0.55, Math.sin(a) * 0.8, f(c, lerp(lo, hi, 0.45 + 0.25 * R())))); }
      for (let i = 0; i < n; i++) { const e = rim[i], g = rim[(i + 1) % n]; b.t(top, e, g, inn); b.t(bot, g, e, inn); }
      mark(k);
    };
    if (kind === 0) {
      const dk = [0.085, 0.175, 0.11], tp = [0.17, 0.3, 0.19];
      stem(-0.02, 0.3, 0.02, 0, 4, [0.34, 0.27, 0.22], 4);
      API.aTier(b, 0, 0.09, 0, 0.058, 0.83, 5, f(dk, 0.8), f(dk, 1.1), 0.3); API.aTier(b, 0, 0.84, 0, 0.018, 0.16, 3, dk, tp, 0.1); mark(1, 0, 0);
      [[0.07, 0.3, 7], [0.18, 0.28, 6], [0.285, 0.252, 6], [0.385, 0.221, 6], [0.48, 0.189, 5], [0.57, 0.157, 5], [0.65, 0.127, 5], [0.725, 0.1, 4], [0.795, 0.074, 4]].forEach(([y0, r, n], w) => {
        const rot = w * 2.4 + R() * 0.5, yc = y0 + 0.055 + 0.3 * r, mid = b.v(0, yc, 0, 0, 1, 0, f(dk, 0.75)), tips = [], dips = [], inn = [0, y0 - 0.25, 0]; mark(1, 0, 0);
        const at = (a, l, y, c) => b.v(Math.cos(a) * l, y, Math.sin(a) * l, Math.cos(a) * 0.62, 0.75, Math.sin(a) * 0.62, c);
        for (let k = 0; k < n; k++) tips.push(at(rot + (k + (R() - 0.5) * 0.35) * TAU / n, r * (0.84 + 0.3 * R()), y0 - 0.008 - 0.02 * R(), tp));
        mark(1, 1, 0);
        for (let k = 0; k < n; k++) dips.push(at(rot + (k + 0.5) * TAU / n, r * 0.44, y0 + (yc - y0) * 0.38, dk));
        mark(1, 0.45, 1);
        for (let k = 0; k < n; k++) { b.t(mid, tips[k], dips[k], inn); b.t(mid, dips[(k + n - 1) % n], tips[k], inn); }
      });
    } else if (kind === 1) {
      const or = [0.7, 0.42, 0.22], nd = [0.13, 0.24, 0.13];
      stem(-0.02, 0.44, 0.0175, 0.0135, 5, [0.37, 0.31, 0.26], 4); fade(0.3, f(or, 0.86)); stem(0.42, 0.52, 0.0135, 0, 5, or, 4);
      for (const [a, d, y, r] of [[0.3, 0.15, 0.645, 0.115], [2.5, 0.13, 0.69, 0.135], [4.6, 0.135, 0.725, 0.14], [1.25, 0.115, 0.77, 0.145], [3.5, 0.1, 0.81, 0.145], [5.6, 0.09, 0.85, 0.135], [0.8, 0.05, 0.905, 0.13], [3.9, 0.03, 0.955, 0.09]]) {
        const px = Math.cos(a) * d, pz = Math.sin(a) * d;
        puff(px, y, pz, r * 1.06, r * 0.42, r * 0.3, nd, 0.5, 1.2, 2);
        if (d > 0.09) limb(y - 0.055, px * 0.9, y - 0.012, pz * 0.9, 0.0065, f(or, 0.85));
      }
    } else {
      const lf = [0.27, 0.42, 0.13], lt = [0.31, 0.46, 0.15];
      stem(-0.02, 0.15, 0.018, 0.0145, 5, [0.3, 0.28, 0.26], 4); fade(0.1, [0.8, 0.8, 0.76]); stem(0.13, 0.3, 0.0145, 0.0115, 5, [0.9, 0.9, 0.86], 5); stem(0.43, 0.5, 0.0115, 0, 4, [0.88, 0.88, 0.84], 5);
      for (const [x, y, z, r, sy] of [[0, 0.9, 0, 0.065, 1.55], [0.055, 0.785, 0.03, 0.095, 1.3], [-0.06, 0.745, -0.045, 0.1, 1.25], [0.03, 0.635, -0.09, 0.105, 1.2], [-0.075, 0.6, 0.06, 0.11, 1.2], [0.095, 0.545, 0.05, 0.095, 1.25], [-0.04, 0.48, -0.085, 0.085, 1.2]]) {
        puff(x, y + r * sy * 0.2, z, r * 1.06, r * sy * 0.78, r * sy * 1.12, x > 0 ? lt : lf, 0.62, 1.12, 3);
      }
    }
    const g = b.geometry(); g.setAttribute('aPo', new THREE.Float32BufferAttribute(Q, 3)); g.userData.treeH = [1.04, 0.936, 0.921][kind]; return g;   // (treeH: the plain shapes' heights, so that IChunks thins out the very same trees as with them)
  }
  function bkEver(g, kind) {   // (the plain shapes marked for the crowns' shader: in autumn pines and spruces stay green, birches turn yellow, bark keeps its colour)
    const C = g.attributes.color; if (g.attributes.aPo || !C || typeof THREE === 'undefined') return g; const Q = new Float32Array(C.count * 3);
    for (let i = 0; i < C.count; i++) {
      const r = C.getX(i), leaf = C.getY(i) > r && C.getY(i) > C.getZ(i);
      if (leaf && kind < 2) { Q[i * 3 + 1] = 1; Q[i * 3 + 2] = kind; } else Q[i * 3 + 2] = leaf ? 3 : kind === 2 && r > 0.6 ? 5 : 4;
    }
    g.setAttribute('aPo', new THREE.BufferAttribute(Q, 3)); return g;
  }

  // the woods' floor (the ground's colours over the grass picture, colMod below) and what grows on it: low mats of bilberry (fresh green)
  // and lingonberry (dark green), knee-high at the most, in groups with bare moss and needles between them, 2.5 to 45 m behind the
  // barriers, denser near them, none on the side roads and paths. In meshes of their own (squares of RD_SQ m, culled) that cast no shadow, as the reeds'
  const BK_MOSS = [0.86, 0.7, 0.6], BK_NEEDLE = [1.2, 0.72, 0.76], BK_DUNE = [1.3, 1.06, 0.92];
  function bkFloor({ root, matV, excluded }, st) {
    const T = API.T, P = API.NR, R = rng(5749), SQ = new Map(), BIL = [0.3, 0.43, 0.17], LIN = [0.2, 0.31, 0.15], ex = excluded || (() => false);
    const way = API.rbLook.bikernieki.onWay || (() => false);   // (the side roads and paths, laid only after this: js/world-realizem15-bikernieki.js)
    const sq = (x, z) => { const k = Math.floor(x / RD_SQ) + ',' + Math.floor(z / RD_SQ); let g = SQ.get(k); if (!g) SQ.set(k, g = new GB()); return g; };
    const step = Math.max(1, Math.round(4 / T.ds));
    for (let i = 0; i < T.N; i += step) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
      const o = (sd > 0 ? T.br[i] : T.bl[i]) + 2.5 + Math.pow(R(), 1.5) * 42, a = (R() - 0.5) * 4, r = R();
      const x = T.px[i] + T.nx[i] * sd * o + T.tx[i] * a, z = T.pz[i] + T.nz[i] * sd * o + T.tz[i] * a;
      if (nrLCf(x, z, 1) < 0.6 || r > 0.2 + 0.8 * sstep(0.38, 0.6, P.n3(x * 1.1 - 40, z * 1.1 + 70))) continue;
      const berry = P.n3(x * 0.7 + 90, z * 0.7 + 15) > 0.5 ? BIL : LIN;
      for (let q = 0, n = 3 + Math.floor(R() * 3); q < n; q++) {
        const b = R() * TAU, d = R() * 1.9, px = x + Math.cos(b) * d, pz = z + Math.sin(b) * d, h = R(), near = nrNear(px, pz);
        if (near.i < 0 || near.dd < 1.8 || nrLC(px, pz) !== 1 || ex(px, pz)) continue;
        const c = vary(berry, R, 0.05), rot = R() * TAU, rad = 0.45 + h * 0.4;
        if (way(px, pz, rad + 0.1)) continue;   // (after the draws: the other plants stay where they are)
        cone(sq(px, pz), px, nrGround(px, pz) - 0.06, pz, rad, 0.2 + h * 0.16, 5, [c[0] * 0.62, c[1] * 0.64, c[2] * 0.6], c, rot); st.floor++;
      }
    }
    for (const g of SQ.values()) { if (g.empty) continue; const m = new THREE.Mesh(g.geometry(), matV); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'woodFloor'; root.add(m); }
  }

  // LK.extra: the lakes, the reeds, the buildings by the circuit (OSM outlines as boxes: white or grey render, yellow brick, grey cladding
  // on the big halls; flat roofs, dark or grey); before the crowds and the trees, which keep clear of them
  // The fans' camp (js/world-rbring.js: a lot on each built-up cell of the land cover, the first 220 of them 45–420 m from the road, ~480
  // vertices each and drawn twice, as they cast shadows): only the lots within LOT_NEAR m of the road are laid, the ones the camera behind
  // the car can come to see. The cells of the others stay clear as before (bkExtra shuts them to the trees and the crowds: the forest is
  // where it was), as do the cells past the 220th.
  const LOT_NEAR = 200, LOT_SKIP = []; let lotN = 0;
  function bkLotFar(x, z) {
    for (const p of LOT_SKIP) if ((x - p[0]) ** 2 + (z - p[1]) ** 2 < 121) return false;
    if (lotN >= 220) return false;
    lotN++; const T = API.T, i = T.nearestIdx(x, z); if (Math.hypot(x - T.px[i], z - T.pz[i]) <= LOT_NEAR) return true;
    LOT_SKIP.push([x, z]); return false;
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
  function bkExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, exclPush, CR } = o, sk = API.T.def.sk || {}, R = rng(5737), st = { lakes: 0, reeds: 0, reedMeshes: 0, buildings: 0, floor: 0, windows: 0, doors: 0 };
    for (const p of LOT_SKIP) exclPush(p[0], p[1], 11); LOT_SKIP.length = 0; lotN = 0;   // (the camp's lots left out: their cells stay clear)
    bkWater(o, st); bkReeds(o, st);
    o.out.dust = [0.7, 0.69, 0.66];   // (the traps are gravel, LK.sandProd: the cloud off them grey as the stones, not the game's sandy one; Render: world.dust)
    const b6 = sk.bld || [], WALL = [[0.9, 0.89, 0.85], [0.78, 0.78, 0.76], [0.84, 0.74, 0.52], [0.7, 0.71, 0.72]], ROOF = [[0.24, 0.25, 0.27], [0.4, 0.41, 0.43], [0.32, 0.3, 0.28]];
    for (let k = 0; k < b6.length; k += 6) {
      const [x, z, L, W, deg, h] = b6.slice(k, k + 6), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      const wc = h > 6 ? WALL[3] : WALL[Math.floor(R() * 3)], rc = ROOF[h > 6 ? 0 : Math.floor(R() * 3)];
      if ((API.rbLook.bikernieki.outlined || []).includes(k / 6)) continue;   // (drawn in its true outline: js/world-bikernieki-stavbe.js)
      if (!(API.rbLook.bikernieki.openRoofs || []).includes(k / 6)) {
        const P = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2]), g = scen.get(x, z);
        let Q = P;
        if (CUT.includes(k / 6)) Q = hutCut(g, P, y, h, wc, rc); else box(g, x, y - 0.4, z, L, h + 0.4, W, rot, wc, rc, true);
        const f = Q && API.rbLook.bikernieki.facade;   // (its windows and door: js/world-bikernieki-stavbe.js; none on the face where it is cut)
        if (f) { const n = f(g, Q, y, h, 1, '', (a, b) => Q !== P && beyond(a) < 0.2 && beyond(b) < 0.2); st.windows += n.windows; st.doors += n.doors; }
      }   // (an open roof stands on posts: js/world-bikernieki-ograje.js; the trees keep clear of it as before)
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    bkFloor(o, st);   // (after what is built: nothing grows in it)
    return st;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    bikernieki: { tablaZad: true, ban: BK_BAN, at: BK_AT, nums: 0, shirts: BK_SHIRTS, smoke: false, camps: 0, farms: 0, seC: [1.08, 1.04, 0.9], gravel: true, sandVerge: true, sandProd: true, noVid: true,
      pitBox: [-55, 75, -1], mow: BK_MOW,   // (the pit building on the left of the straight; fainter mowing stripes; no farms in the city's forest park)
      woods: BK_WOODS, extra: bkExtra, lotFar: bkLotFar, pad: bkPad, lane: true, fl: { lv: LV }, ck: 1.5,   // (ck: chunks half as big again: fewer draws where much of the circuit is in view; twice as big drew ~15 % more vertices on the phone for the same draws)
      flags: { stand: [{ lv: 0.75, tm: 0.25 }, { lv: 0.6, tm: 0.25, rb: 0.15 }], ga: { lv: 0.65, tm: 0.25, rb: 0.1 }, camp: { lv: 0.8, tm: 0.2 }, pole: 'lv', podium: 'lv' },
      roof: [[0.43, 0.41, 0.36], [0.43, 0.41, 0.36], [0.4, 0.38, 0.33]], roofH: [0, 11.3, -2.2],   // (the covered stands' roofs: grey-brown, OSM roof:colour #6E685C, over all the seats, falling towards the track: OSM)
      standFront: false,   // (no paving in front of the stands: grass and a gravel strip there, OSM; js/world-ljudje.js standAround)
      vid: [], poles: [-100, 100, 1], runoff: ['BIĶERNIEKI', 'RĪGA', 'LATVIJA'], straight: [-150, 120, 1],
      farm: { wall: [0.9, 0.88, 0.82], roof: [0.3, 0.31, 0.33], end: [0.88, 0.86, 0.8], barn: [0.5, 0.4, 0.3], barnRoof: [0.3, 0.31, 0.33], barnEnd: [0.48, 0.38, 0.28] },
      tvSkip: [0, 2, 3, 4, 8, 9, 11], recov: [1, 6], photo: [1, 5, 7, 10], jets: [[0.62, 0.19, 0.22], [0.97, 0.97, 0.97], [0.62, 0.19, 0.22]],   // (TV towers at the hairpin, the left by the lake, the west and the north corners, the right before the straight)
      colMod: (P) => (x, z, c, dd) => {   // Riga in early summer: the lawns lush, in lighter and darker patches, the sand of the old dunes showing through the thin grass here and there
        const n = P.n5(x * 0.55 + 300, z * 0.55), m = P.n3(x * 1.6 + 800, z * 1.6), k = 0.93 + (n - 0.5) * 0.18 + (m - 0.5) * 0.1;
        c[0] *= k * 0.99; c[1] *= k * 1.01; c[2] *= k * 0.94;
        { const fm = nrLCf(x, z, 0), sa = sstep(0.64, 0.84, P.n3(x * 0.8 - 130, z * 0.8 + 60)) * 0.5 * fm;   // (the sand)
          c[0] = lerp(c[0], 1.32 + 0.08 * m, sa); c[1] = lerp(c[1], 1.16 + 0.06 * m, sa); c[2] = lerp(c[2], 0.86 + 0.05 * m, sa); }
        // the floor of the dry pine woods on the dunes: moss and needles, browner and darker than the lawns, in soft patches, a little sand
        // on the tops (docs/proge/bikernieki.md, »Gozdna tla«); the mown strip right behind the barriers stays grass (dd: m past them)
        { const fo = nrLCf(x, z, 1) * sstep(1, 5, dd); if (fo > 0) {
          const t = sstep(0.36, 0.62, P.n3(x * 1.3 + 210, z * 1.3 - 90)), s1 = sstep(0.7, 0.86, P.n3(x * 0.8 - 130, z * 0.8 + 60)) * 0.45, v = 0.94 + 0.12 * m;
          for (let q = 0; q < 3; q++) c[q] = lerp(c[q], lerp(lerp(BK_MOSS[q], BK_NEEDLE[q], t) * v, BK_DUNE[q], s1), 0.85 * fo); } }
        const w = nrLCf(x, z, 2);   // (the lakes' margins and the reedbeds: dark, wet, rank grass)
        if (w > 0) { c[0] = lerp(c[0], 0.74, w * 0.7); c[1] = lerp(c[1], 0.86, w * 0.7); c[2] = lerp(c[2], 0.56, w * 0.7); }
      } },
  });
  World.keep('NR', 'bikernieki');   // (its grids kept between its builds; World.build frees the others')
  // the covered stands' roofs: their sheets' ribs (js/world-ljudje.js standRoofs, the kit's picture: a rib every half metre, 5-10 cm wide)
  // are finer than a pixel from ~20 m on and shimmered as the car moved, over the whole of these big roofs; the ribs fade into the sheet's
  // mean tone as a pixel grows to their width (u: 4 m to 1). Only this build's own material, only its roof band
  function calmRoofs(root) {
    const K = Tex.STAND_KIT, v1 = (1 - K.roof[0] / K.H).toFixed(5), v0 = (1 - K.roof[1] / K.H).toFixed(5), done = new Set();
    root.traverse(m => {
      const M = m.name === 'standSteps' && m.material; if (!M || done.has(M)) return; done.add(M);
      const base = M.onBeforeCompile, key = M.customProgramCacheKey; M.extensions = { derivatives: true };
      M.onBeforeCompile = function (sh, r) {
        base.call(this, sh, r);
        sh.fragmentShader = sh.fragmentShader.replace('vec4 stK = texture2D( map, vUv );', `vec4 stK = texture2D( map, vUv );
          { float px = length( vec2( dFdx( vUv.x ), dFdy( vUv.x ) ) ); if ( vUv.y > ${v0} && vUv.y < ${v1} ) stK.r = mix( stK.r, 0.914, smoothstep( 0.002, 0.012, px ) ); }`);
      };
      M.customProgramCacheKey = function () { return key.call(this) + '-bk'; }; M.needsUpdate = true;
    });
  }
  // the covered stands' own colours (OSM: their three parts roof:colour #FAA0A9 on a slope 5.5 m high under the roof: read as the rows of
  // seats; the roofs' relations roof:colour white, a rim round the grey-brown sheets): all their seats that one colour, not the game's by
  // lot, the front of the first row the same, darker (assumed), and the roof's front edge white. Only colours in the stands' own meshes
  const SEAT = [0xfa / 255, 0xa0 / 255, 0xa9 / 255], RIM = [0.93, 0.93, 0.91];
  function standCols(root, T) {
    const K = Tex.STAND_KIT, st = { seats: 0, front: 0, rim: 0, edge: 0 }, R = (T.def.stands || []).filter(q => q[4]);
    const band = (v, b) => v > 1 - b[1] / K.H - 1e-6 && v < 1 - b[0] / K.H + 1e-6;
    const covered = (x, z) => {
      const i = T.nearestIdx(x, z), lat = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; let d = (((i * T.ds - T.startS) % T.len) + T.len) % T.len; d -= d > T.len / 2 ? T.len : 0;
      return Math.abs(lat) < 60 && R.some(q => q[2] * lat > 0 && d > q[0] - 3 && d < q[1] + 3);
    };
    // the rim from above: along the outer edges of the roofs' sheets (an edge of one triangle only) a white strip RIM_W wide, 3 cm over them
    const E = new Map(), key = (p) => p.map(v => Math.round(v * 20)).join(), RIM_W = 0.5;
    root.traverse(m => {
      if (m.name !== 'standSteps' || !m.geometry.attributes.aSeat) return;
      { const { position: P, normal: N, uv: U } = m.geometry.attributes;
        for (let k = 0; k + 2 < P.count; k += 3) {
          if (N.getY(k) < 0.7 || ![0, 1, 2].every(q => band(U.getY(k + q), K.roof)) || !covered(P.getX(k), P.getZ(k))) continue;
          const t = [0, 1, 2].map(q => [P.getX(k + q), P.getY(k + q), P.getZ(k + q)]);
          for (let q = 0; q < 3; q++) { const a = t[q], b = t[(q + 1) % 3], ka = key(a), kb = key(b); if (ka === kb) continue; const id = ka < kb ? ka + '|' + kb : kb + '|' + ka; E.set(id, E.has(id) ? null : { m, a, b, c: t[(q + 2) % 3] }); }
        } }
      const { position: P, uv: U, aSeat: S, color: C } = m.geometry.attributes;
      for (let k = 0; k + 2 < P.count; k += 3) {   // (a triangle at a time: not indexed)
        const v = (U.getY(k) + U.getY(k + 1) + U.getY(k + 2)) / 3, seat = (band(v, K.pan) || band(v, K.back)) && S.getX(k) + S.getY(k) + S.getZ(k) > 0;
        const front = !seat && band(v, K.riser) && Math.max(C.getX(k), C.getY(k), C.getZ(k)) - Math.min(C.getX(k), C.getY(k), C.getZ(k)) > 0.05, rim = band(v, K.fascia);
        if (!(seat || front || rim) || !covered(P.getX(k), P.getZ(k))) continue;
        for (let q = k; q < k + 3; q++) if (seat) S.setXYZ(q, ...SEAT); else if (rim) C.setXYZ(q, ...RIM); else C.setXYZ(q, SEAT[0] * 0.62, SEAT[1] * 0.62, SEAT[2] * 0.62);
        st[seat ? 'seats' : rim ? 'rim' : 'front']++;
      }
      S.needsUpdate = C.needsUpdate = true;
    });
    const add = new Map();
    for (const e of E.values()) {
      if (!e) continue;
      const { m, a, b, c } = e, l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), u = b.map((v, k) => (v - a[k]) / l), w = c.map((v, k) => v - a[k]), h = w[0] * u[0] + w[1] * u[1] + w[2] * u[2];
      const n = w.map((v, k) => v - u[k] * h), nl = Math.hypot(...n); if (l < 0.05 || nl < RIM_W) continue;
      const L = (p, o) => [p[0] + n[0] / nl * o, p[1] + n[1] / nl * o + 0.03, p[2] + n[2] / nl * o], A = L(a, 0), B = L(b, 0), D = L(b, RIM_W), F = L(a, RIM_W);
      const up = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]) > 0, g = add.get(m) || add.set(m, []).get(m); g.push(...(up ? [A, B, D, A, D, F] : [A, D, B, A, F, D])); st.edge += l;
    }
    for (const [m, V] of add) {   // (into the stands' own mesh: no new draw)
      const g = m.geometry, plain = 1 - (K.plain[0] + K.plain[1]) / 2 / K.H, val = { position: (v) => v, normal: () => [0, 1, 0], color: () => RIM, aSeat: () => [0, 0, 0], uv: () => [0.5, plain] };
      for (const name of Object.keys(g.attributes)) { const A = g.attributes[name], n = new Float32Array(A.array.length + V.length * A.itemSize); n.set(A.array); V.forEach((v, k) => n.set(val[name](v), A.array.length + k * A.itemSize)); g.setAttribute(name, new THREE.Float32BufferAttribute(n, A.itemSize)); }
      g.computeBoundingSphere();
    }
    API.rbLook.bikernieki.standStats = st;
  }
  World.ext.bikernieki = (scene, tex, opts) => {   // (the shared builder: js/world-rbring.js)
    API.rbLook.bikernieki.mow = BK_MOW;   // (set again as it is built: js/world-chase-bt60.js, loaded later, has them at 1)
    return World.ext.rbring(scene, tex, opts);
  };
  // (the stands' meshes come only at the end of the build, World.peopleSteps: the build calls it itself, in slices, and World.people runs it too)
  if (World.peopleSteps) {
    const base = World.peopleSteps;
    World.peopleSteps = function* (o) {
      const r = yield* base.call(this, o), T = World.api && World.api.T;
      if (o && o.root && T && T.def && T.def.id === 'bikernieki') { calmRoofs(o.root); standCols(o.root, T); }
      return r;
    };
  }
})();
