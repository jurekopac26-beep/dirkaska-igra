/* =========================================================================
   WORLD — Tapini, Papua Nova Gvineja (theme 'tapini'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style;
   the tanker's road 5: the grey-brown earth road along the steep forested valley side, grass on the spurs; the hill rainforest above and below it, the Loloipa in the gorge (def.riverBeds); parrots. No drop at the road's edge (no def.drops): the ground falls into the gorge
   from ~10-20 m off the road; no guardrails, poles, posts or signs. Made by tools/nova-proga.mjs, the style by hand.
   Its own, since 25. 12. 2026 (docs/proge/tapini.md, "Videz"): the drawn mud, ruts, puddles and logs of the road (cesta), the bank with its cut in the clay (breg, usek), the undergrowth
   (podrast), trees with leaves (gozd), the forest to the far side of the gorge (dalec) and the river (reka), with a longer view (out.fogAt); on higher quality also the trees of the forest's edge (obronek) and the clouds (oblaki). All drawn: no collision, no physics.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore) return;
  const API = World.api, { clamp, crAt, lerp, rng, rpHash, sstep, vrDist, vrGround, vrLC, vrLCf, vrNear, vrSlope, vrWater } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const TAU = Math.PI * 2;
  const EDGE = 0.7;           // no leaf of the roadside plants nearer to the road's edge (Track.wAt) than this (the road's earth edge ends 0.6 m past it)
  const SLOPE = [472, 560];   // the half-overgrown slope left of the road, metres after the start (docs/proge/tapini.md, "Rob ceste in pobočje")

  /* The road's edge and the slope (the Odločitve cards of 22. 12. 2026: "rob gozda" 1, "pobočje" 3). Static scenery, no collision; the plants in chunks of their own (65 m), which cast no
     shadow on the lowest quality (the phone's budget); nothing on the road or on its earth edge, which ends 0.6 m past the road's edge (no leaf nearer than EDGE).
     - the forest's edge: thick undergrowth and ferns right up to the road on both sides (podrast(), on the bank's strip of usek());
     - the slope at 472-560 m on the left: bare brown earth in patches between the grass, here (draped on the terrain's own triangles, 7 cm above them; beside the road the strip shows
       the same earth itself), and young growth on it (podrast()).
     Own random stream: the builder's is not drawn from. */
  function rob(ctx, LC) {
    if (!T || !T.def || T.def.id !== 'tapini') return;
    const st = World.ext.tapini.stats = { ferns: 0, shrubs: 0, saplings: 0, patchTris: 0, slopePlants: 0, trees: 0, steepTrees: 0, young: 0 }, R = rng(50577), { scen, excluded, CR } = ctx;
    const s0 = T.startS, sMax = (T.N - 3) * T.ds, G = API.VR.G, VRC = API.VRC;
    const hsh = (i, j) => rpHash(i + 7919, j - 10473), vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
      return lerp(lerp(hsh(i, j), hsh(i + 1, j), a), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), a), b); };
    const people = (x, z, r) => { for (let a = Math.floor((x - r) / 0.8); a <= Math.floor((x + r) / 0.8); a++) for (let b = Math.floor((z - r) / 0.8); b <= Math.floor((z + r) / 0.8); b++) if (CR.sp.has(a + ',' + b)) return true; return false; };
    const busy = (x, z, r) => excluded(x, z) || people(x, z, r) || vrLCf(x, z, 5) > 0.2 || vrLCf(x, z, 3) > 0.4;

    /* ---- the slope's bare earth: which sub-triangles of the terrain's cells are brown ---- */
    const cl = []; for (let s = s0 + SLOPE[0] - 16; s <= s0 + SLOPE[1] + 16; s += 2) { const q = crAt(clamp(s, 2, sMax)); cl.push([q.px, q.pz, q.nx, q.nz, s - s0, q.bl]); }
    // (x, z) on the slope: 0 off it, to 1 well inside (left of the road, beyond the verge's strip, to ~65 m out, the ends and the far edge ragged)
    const onSlope = (x, z) => { let b = null, bd = 1e9; for (const c of cl) { const d = (x - c[0]) ** 2 + (z - c[1]) ** 2; if (d < bd) { bd = d; b = c; } }
      const lat = -((x - b[0]) * b[2] + (z - b[1]) * b[3]), e = 14 * (vn(x / 9 + 3.7, z / 9 - 8.1) - 0.5);
      if (lat < b[5] + 2.0 || lat > 74) return 0;
      return sstep(SLOPE[0] - 9, SLOPE[0] + 6, b[4] + e) * sstep(SLOPE[1] + 9, SLOPE[1] - 6, b[4] + e) * sstep(70, 52, lat + e) * sstep(b[5] + 2.0, b[5] + 3.2, lat); };
    onSlopeT = (x, z) => onSlope(x, z) > 0.2;
    const bare = (x, z) => 0.58 * vn(x / 6.2, z / 6.2) + 0.3 * vn(x / 2.7 + 31, z / 2.7 - 17) + 0.12 * vn(x / 1.1, z / 1.1);   // (~0.5 on average)
    const bareF = (x, z) => { const f = onSlope(x, z); return f > 0 ? bare(x, z) - (1 - f) * 0.5 - 0.53 : -1; }, isBare = (x, z) => bareF(x, z) > 0;   // (bare where positive: a little under half of the slope)
    {
      const EARTH = [0.47, 0.36, 0.26], n = 5, d = VRC / n, LIFT = 0.07;
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const c of cl) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); z0 = Math.min(z0, c[1]); z1 = Math.max(z1, c[1]); }
      const i0 = Math.max(1, Math.floor((x0 - 80 - G.x0) / VRC)), i1 = Math.min(G.nx - 3, Math.ceil((x1 + 80 - G.x0) / VRC)), j0 = Math.max(1, Math.floor((z0 - 80 - G.z0) / VRC)), j1 = Math.min(G.nz - 3, Math.ceil((z1 + 80 - G.z0) / VRC));
      const vtx = (x, z) => { const h = vrGround(x, z), nx = -(vrGround(x + 2.5, z) - vrGround(x - 2.5, z)) / 5, nz = -(vrGround(x, z + 2.5) - vrGround(x, z - 2.5)) / 5, l = Math.hypot(nx, 1, nz);
        const k = 0.8 + 0.3 * vn(x / 3.1 - 5, z / 3.1 + 2) + 0.12 * vn(x / 0.9, z / 0.9), t = 0.5 * vn(x / 5 + 11, z / 5);   // (lighter and darker earth; here and there greyer, drier)
        return { p: [x, h + LIFT, z], n: [nx / l, 1 / l, nz / l], c: [EARTH[0] * k * (1 - 0.06 * t), EARTH[1] * k, EARTH[2] * k * (1 + 0.18 * t)], f: bareF(x, z) }; };
      // the point on the edge A-B where the patch ends (still in the plane of the terrain's triangle)
      const cut = (A, B) => { const t = A.f / (A.f - B.f), m = (k, q) => lerp(A[q][k], B[q][k], t); return { p: [m(0, 'p'), m(1, 'p'), m(2, 'p')], n: [m(0, 'n'), m(1, 'n'), m(2, 'n')], c: [m(0, 'c'), m(1, 'c'), m(2, 'c')], f: 0 }; };
      const put = (A, B, C) => { const mx = (A.p[0] + B.p[0] + C.p[0]) / 3, mz = (A.p[2] + B.p[2] + C.p[2]) / 3; scen.get(mx, mz).triON(A.p, B.p, C.p, A.n, B.n, C.n, [mx, A.p[1] - 5, mz], A.c, B.c, C.c); st.patchTris++; };
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const cx = G.x0 + i * VRC, cz = G.z0 + j * VRC; if (onSlope(cx + VRC / 2, cz + VRC / 2) <= 0 && onSlope(cx, cz) <= 0 && onSlope(cx + VRC, cz + VRC) <= 0 && onSlope(cx + VRC, cz) <= 0 && onSlope(cx, cz + VRC) <= 0) continue;
        if (excluded(cx + VRC / 2, cz + VRC / 2)) continue; const nr = vrNear(cx + VRC / 2, cz + VRC / 2); if (nr.i >= 0 && nr.lat < 0 && nr.d < pasO[0][nr.i * PK + PK - 1] - 5) continue;   // (beside the road the strip shows the earth itself)
        let V = null; const at = (a, b) => { V = V || []; const k = b * (n + 1) + a; return V[k] || (V[k] = vtx(cx + a * d, cz + b * d)); };
        // each cell is two triangles of the terrain's mesh (the diagonal from (1,0) to (0,1), as tileGeo); the small triangles lie within them,
        // and the patch's outline cuts them where the noise crosses zero (a smooth edge, not the grid's teeth)
        for (let b = 0; b < n; b++) for (let a = 0; a < n; a++) for (const [u0, v0, u1, v1, u2, v2] of [[a, b, a, b + 1, a + 1, b], [a + 1, b, a, b + 1, a + 1, b + 1]]) {
          const P = [at(u0, v0), at(u1, v1), at(u2, v2)], k = (P[0].f > 0) + (P[1].f > 0) + (P[2].f > 0); if (!k) continue;
          if (k === 3) { put(P[0], P[1], P[2]); continue; }
          const o = k === 1 ? P.findIndex((v) => v.f > 0) : P.findIndex((v) => !(v.f > 0)), A = P[o], B = P[(o + 1) % 3], C = P[(o + 2) % 3], ab = cut(A, B), ac = cut(A, C);   // (A: the odd one out)
          if (k === 1) put(A, ab, ac); else { put(ab, B, C); put(ab, C, ac); } }
      }
    }
    usek(ctx, onSlope, bareF); kepe(LC); podrast(LC, R, busy, onSlope, bareF, vn, st); potoki(LC, ctx); skrilavec(LC); pandani(LC, busy, onSlope);
  }

  /* How deep a tree's foot goes (24. 12. 2026; for the trees of gozd()): the canopy tree ('rain') stands on buttresses 0.1 of its crown's width out from the
     bole (up to 1.8 m), and on a slope those on its lower side hung in the air, by over 0.3 m at 1600 of 4000 trees. The foot goes down to the lowest
     ground under its rim, so no root ends over the ground; on the flat 0.15 m, as the builder's. */
  const foot = (x, z, kind, wid) => {
    const r = wid * (kind === 'rain' ? 0.1 : 0.035), h = vrGround(x, z); let lo = h;
    for (let k = 0; k < 8; k++) lo = Math.min(lo, vrGround(x + Math.cos(k * TAU / 8) * r, z + Math.sin(k * TAU / 8) * r));
    return h - lo + 0.15;
  };

  /* The contact shading (World's aoWorld) takes every upright face for a wall and lays a dark strip at its foot. Here the cut's own steep ground and
     its bare earth are such faces, and from the car the strips stood out of the bank as dark ledges with a sharp edge (at 0-50 and ~500 m, left).
     The strips on ground steeper than 0.9 are left out: nothing built stands there. (On Katu and Bâlea the same: js/world-realizem4.js) */
  function brezPolic(root) {
    if (!T || !T.def || T.def.id !== 'tapini') return;
    const st = World.ext.tapini.stats, own = Object.prototype.hasOwnProperty.call(root, 'add'), add0 = root.add; let on = false; st.aoSteep = 0;
    root.add = function (...objs) {
      for (const o of objs) if (o && o.isMesh && o.name === 'ao' && o.geometry && o.geometry.index) {
        if (!on) { on = true; Promise.resolve().then(() => { if (own) root.add = add0; else delete root.add; }); }   // (aoWorld adds all its cells at once)
        const P = o.geometry.attributes.position.array, I = o.geometry.index.array, keep = [];
        for (let i = 0; i + 5 < I.length; i += 6) { const n = I[i] * 3; if (vrSlope((P[n] + P[n + 3]) / 2, (P[n + 2] + P[n + 5]) / 2) > 0.9) st.aoSteep++; else for (let k = 0; k < 6; k++) keep.push(I[i + k]); }   // (a strip: 6 indices, the first its foot's corner n, then n + 1)
        if (keep.length < I.length) { o.geometry.setIndex(new THREE.BufferAttribute(new I.constructor(keep), 1)); if (!keep.length) o.visible = false; }
      }
      return add0.apply(this, objs);
    };
  }

  /* ---- the leaves (25. 12. 2026): one drawn picture for all the plants of this track ----
     The crowns and the undergrowth were plain coloured faces and read from the car as cut paper. Now every plant is a few faces that carry a drawn picture
     with a cut-out edge: leaves in rosettes, fern fronds with their pinnae, blades of grass, bark. The picture is drawn here, leaf by leaf, from fixed random numbers
     (no photograph, no foreign file), once: 1024 by 1024, on the lowest quality 512. LP: its parts, in 1024ths: x, y, wide, high (v grows upwards):
     krA a crown's tuft of broad leaves from outside, krB one of small dark leaves, prap a fern from the side, list a shrub's big leaves on their stems,
     skr broken slate (its thin layers, cracks, moss), gol a calm tone for the small faces that take one point of it (lumps, stones, stems), trava a tuft of grass, vis tall grass, zel low broad-leaved herbs, roza a tree fern's crown from above, lub bark, ban a wild banana's leaf. */
  const LP = { krA: [0, 0, 512, 512], krB: [512, 0, 512, 512], prap: [0, 512, 512, 256], list: [512, 512, 256, 256], trava: [768, 512, 256, 256], roza: [0, 768, 256, 256], vis: [256, 768, 256, 256], zel: [512, 768, 256, 256], lub: [768, 768, 128, 132], skr: [768, 900, 128, 92], gol: [768, 992, 128, 32], ban: [896, 768, 128, 256] };
  const luv = (k, u, v) => { const q = LP[k]; return [(q[0] + q[2] * u) / 1024, (q[1] + q[3] * v) / 1024]; };
  const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], mul3 = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  /* The drawn textures are kept for the next race on this track, one set for each detail tier's size; the graphics card's copies are freed when the track is left (out.ownTex: js/render.js), a disposed one is sent up again when it is next used. Another track's build lets them go (API.sync below: 10 MB that stayed through every other race). */
  const listT = {};
  /* The leaves' picture is read once per point, from the nearest of its smaller copies (28. 12. 2026: before that from two copies, twice each: a tenth of the whole frame at 280 m).
     Read so it would come out a little softer, so the copies are made here and their colours sharpened by OSTRI: the picture is then as crisp as before (NIZKA read it once per point already: no sharpening there). The cut-out (alpha) is a plain mean, as the card makes it. */
  const OSTRI = 0.35;
  function manjse(t, ostri) {
    let n = t.image.width, P = t.image.data; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = false; t.mipmaps = [{ data: P, width: n, height: n }];
    while (n > 1) {
      const m = n >> 1, w = m - 1, Q = new Float32Array(m * m * 4), B = new Uint8Array(m * m * 4), r = n * 4;
      for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) for (let c = 0, o = (y * m + x) * 4, p = (y * n + x) * 8; c < 4; c++) Q[o + c] = (P[p + c] + P[p + 4 + c] + P[p + r + c] + P[p + r + 4 + c]) / 4;
      for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) { const o = (y * m + x) * 4, a = x ? -4 : 0, b = x < w ? 4 : 0, d = y ? -m * 4 : 0, e = y < w ? m * 4 : 0;
        for (let c = 0; c < 4; c++) { const q = Q[o + c]; B[o + c] = clamp(Math.round(c < 3 ? q + ostri * (q - (Q[o + a + c] + Q[o + b + c] + Q[o + d + c] + Q[o + e + c]) / 4) : q), 0, 255); } }
      t.mipmaps.push({ data: B, width: m, height: m }); P = Q; n = m;
    }
  }
  function listje(low) {
    if (listT[+low]) return listT[+low];
    const N = low ? 512 : 1024, K = N / 1024, F = new Float32Array(N * N * 4), R = rng(50631);   // (F: the colour times its cover, and the cover)
    let w0 = 0, w1 = 0, h0 = 0, h1 = 0;   // the part being drawn: nothing goes over its edge
    const part = (k) => { const q = LP[k]; w0 = q[0] * K + 1; h0 = q[1] * K + 1; w1 = (q[0] + q[2]) * K - 2; h1 = (q[1] + q[3]) * K - 2; return q; };
    const dot = (i, j, c, q, k) => { const n = (j * N + i) * 4, o = 1 - k; q *= k; F[n] = F[n] * o + c[0] * q; F[n + 1] = F[n + 1] * o + c[1] * q; F[n + 2] = F[n + 2] * o + c[2] * q; F[n + 3] = F[n + 3] * o + k; };
    // a leaf: its foot at (x, y), along the angle a, L long, W wide; one half lighter than the other, darker at the foot, a light midrib
    const leaf = (x, y, a, L, W, c) => { x *= K; y *= K; L *= K; W *= K;
      const ca = Math.cos(a), sa = Math.sin(a), m = W * 0.55 + 1, x2 = x + ca * L, y2 = y + sa * L, i1 = Math.min(w1, Math.ceil(Math.max(x, x2) + m)), j1 = Math.min(h1, Math.ceil(Math.max(y, y2) + m)), rib = W * 0.05 + 0.2, i0 = Math.max(w0, Math.floor(Math.min(x, x2) - m));
      for (let j = Math.max(h0, Math.floor(Math.min(y, y2) - m)); j <= j1; j++) { const dy = j + 0.5 - y, X = x - 0.5; let e0 = i0, e1 = i1;   // (e0 to e1: this row's points between the leaf's ends and on its strip)
        if (ca) { const p = -dy * sa / ca, q = p + L / ca; e0 = Math.max(e0, Math.floor(X + Math.min(p, q))); e1 = Math.min(e1, Math.ceil(X + Math.max(p, q))); }
        if (sa) { const p = (dy * ca - m) / sa, q = (dy * ca + m) / sa; e0 = Math.max(e0, Math.floor(X + Math.min(p, q))); e1 = Math.min(e1, Math.ceil(X + Math.max(p, q))); }
        for (let i = e0; i <= e1; i++) {
        const dx = i + 0.5 - x, u = dx * ca + dy * sa; if (u <= 0 || u >= L) continue;
        const t = u / L, s = dy * ca - dx * sa, as = Math.abs(s), k = W * 1.3 * Math.sqrt(t) * (1 - t) - as + 0.5; if (k <= 0) continue;
        dot(i, j, c, (s > 0 ? 1.12 : 0.86) * (0.7 + 0.42 * t) + (as < rib ? 0.16 : 0), k < 1 ? k : 1); } } };
    // a blade, a stem: a curve that thins out from w to wt; c at its foot, c2 at its tip; it bends by 'bend' over its length
    const blade = (x, y, a, L, w, wt, c, c2, bend) => { const n = Math.max(2, Math.ceil(L * K / 1.6)), d = L * K / n; let px = x * K, py = y * K;
      for (let k = 0; k <= n; k++) { const t = k / n, r = Math.max(0.35, lerp(w, wt, t) * K * 0.5), col = mix3(c, c2, t);
        for (let j = Math.max(h0, Math.floor(py - r - 0.5)); j <= Math.min(h1, Math.ceil(py + r)); j++) for (let i = Math.max(w0, Math.floor(px - r - 0.5)); i <= Math.min(w1, Math.ceil(px + r)); i++) { const q = r + 0.5 - Math.hypot(i + 0.5 - px, j + 0.5 - py); if (q > 0) dot(i, j, col, 1, q < 1 ? q : 1); }
        px += Math.cos(a) * d; py += Math.sin(a) * d; a += bend / n; } };
    // a fern's frond: a bent rib with n pairs of pinnae, the longest (W) a third of the way along
    const frond = (x, y, a, L, W, bend, c, n) => { const d = L / n, c2 = [c[0] * 1.35, c[1] * 1.2, c[2] * 1.1], x0 = x, y0 = y, a0 = a;
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, l = W * (0.25 + 1.95 * Math.sqrt(t) * (1 - t)), cc = mul3(mix3(c, c2, t), 0.8 + R() * 0.4);
        for (const s of [-1, 1]) leaf(x, y, a + s * (1.2 - 0.45 * t), l * (0.9 + R() * 0.2), Math.max(l * 0.3, d * 1.05), s > 0 ? cc : mul3(cc, 0.8));
        x += Math.cos(a) * d; y += Math.sin(a) * d; a += bend / n; }
      leaf(x, y, a, W * 0.45, W * 0.16, c2); blade(x0, y0, a0, L, 3.2, 1, [0.2, 0.19, 0.08], c2, bend); };
    const G0 = [0.075, 0.1, 0.066], G1 = [0.19, 0.245, 0.155], G2 = [0.36, 0.445, 0.265], G3 = [0.55, 0.63, 0.39], tone = (t) => t < 0.4 ? mix3(G0, G1, t / 0.4) : t < 0.8 ? mix3(G1, G2, (t - 0.4) / 0.4) : mix3(G2, G3, (t - 0.8) / 0.2);
    // a crown's clump from the side, up is +y (the drawing keeps it so, sop): a few round bunches of shoots, the lower ones before the higher ones, each light on top and dark below, as the sky lights them, so that a crown falls apart into many small clumps with the dark between them; holes among them, bays in the rim, here and there a yellow or a bronze leaf.
    // n: how many bunches, s0 and s1: the smallest and the largest (of the half width), L: a leaf's length, wr: its width to its length, dk: how light the whole is
    const krosnja = (k, seed, n, s0, s1, L, wr, dk) => { const q = part(k), H = q[2] / 2, cx = q[0] + H, cy = q[1] + H, r = rng(seed), C = [];
      for (let t = 0; t < 9000 && C.length < n; t++) { const a = r() * TAU, s = lerp(s0, s1, r() ** 1.6), d = Math.sqrt(r()) * (0.97 - s), x = Math.cos(a) * d, y = Math.sin(a) * d; if (C.every(o => Math.hypot(o.x - x, (o.y - y) * 1.3) > (o.s + s) * 0.5)) C.push({ x, y, s, t: (r() - 0.5) * 0.2, w: 0.94 + r() * 0.12, p: r() * TAU, e: r() * TAU, f: (r() - 0.5) * 0.8 }); }
      C.sort((a, b) => b.y - a.y);
      const list = (o, x, y, b, l, t) => { const c = tone(clamp(t, 0, 0.95)), z = r(); leaf(cx + x * H - Math.cos(b) * l * 0.5, cy + y * H - Math.sin(b) * l * 0.5, b, l, l * wr, z < 0.004 ? [0.44 * dk, 0.41 * dk, 0.19 * dk] : z < 0.007 ? [0.34 * dk, 0.27 * dk, 0.16 * dk] : [c[0] * dk * o.w, c[1] * dk, c[2] * dk * (2 - o.w)]); };
      const na = (o, a, d) => { const m = d * (0.82 + 0.2 * Math.sin(a * 2 + o.p) + 0.16 * Math.sin(a * 3 + o.e) + 0.2 * Math.sin(a * 7 + o.p) + 0.14 * Math.sin(a * 11 + o.e)), x = Math.cos(a) * m * 1.04, y = Math.sin(a) * m * (Math.sin(a) > 0 ? 0.9 : 0.78); return [x, y + x * o.f]; };   // (a bunch's outline: wider than high, flatter below, never a ball)
      for (let i = 0, m = 5 * (H / L) ** 2; i < m; i++) { const a = r() * TAU, d = Math.sqrt(r()) * 0.74; list({ w: 1 }, Math.cos(a) * d, Math.sin(a) * d, r() * TAU, L * (0.8 + r() * 0.5), 0.02 + r() * 0.1); }   // (the dark inside behind them)
      for (const o of C) { const u = (o.s * H / L) ** 2, P = [];
        for (let i = 0, m = 10 * u; i < m; i++) { const [x, y] = na(o, r() * TAU, Math.sqrt(r()) * 0.98); list(o, o.x + x * o.s, o.y + y * o.s - 0.02, r() * TAU, L * (0.9 + r() * 0.4), 0.06 + r() * 0.15 + 0.1 * y); }
        for (let i = 0, m = 3 * u; i < m; i++) { const [x, y] = na(o, r() * TAU, Math.sqrt(r()) * (0.88 + r() * 0.24)); P.push([x, y, r()]); }
        P.sort((a, b) => a[1] - b[1] + (a[2] - b[2]) * 0.6);
        for (const [x, y, z] of P) { const h = sstep(-1.15, 0.5, y - x * o.f + (z - 0.5) * 0.9), e = L / H * (0.5 + z * 0.35), g = r() * TAU; for (let i = 0; i < 6; i++) { const b = g + (i + r() * 0.7) / 6 * TAU, up = Math.sin(b); list(o, o.x + x * o.s + Math.cos(b) * e, o.y + y * o.s + up * e, b + (r() - 0.5) * 0.7, L * (0.7 + r() * 0.45), lerp(0.12, 0.7, h) + o.t + up * 0.1 + (r() - 0.5) * 0.18); } } } };
    krosnja('krA', 75, 15, 0.15, 0.66, 20, 0.44, 0.97); krosnja('krB', 76, 22, 0.13, 0.52, 15, 0.42, 0.9);
    { const q = part('prap'), cx = q[0] + 256, y = q[1] + 6;   // a fern: the fronds rise from one foot, the outer ones bend to the ground
      const fr = []; for (let k = 0; k < 13; k++) { const u = (k + 0.5) / 13 * 2 - 1; fr.push([u + (R() - 0.5) * 0.1, Math.abs(u)]); } fr.sort((a, b) => b[1] - a[1]);
      for (const [u] of fr) { const L = 238 - 40 * (1 - Math.abs(u)) * R() - 26 * (1 - Math.abs(u)), t = 0.32 + 0.42 * R(); frond(cx + u * 14, y, Math.PI / 2 - u * 1.12, L, 34, -u * 1.05, mix3([0.13, 0.205, 0.1], [0.325, 0.42, 0.21], t), 22); } }
    { const q = part('list'), cx = q[0] + 128, y = q[1] + 3;   // a leafy shrub: bent stems of uneven length, those behind in the shade; the leaves hang and turn every way, those at the tips are young, small and light
      for (let k = 0; k < 30; k++) { const z = k / 29, u = R() * 2 - 1, L = (246 - 112 * z) * (1 - 0.3 * u * u) * (0.74 + R() * 0.26), b = (R() - 0.5) * 0.8 - u * 0.5, n = 5 + Math.floor(L / 15), l0 = 0.2 + 0.36 * z + (R() - 0.5) * 0.2; let a = Math.PI / 2 - u * 0.66, x = cx + u * 32, yy = y; blade(x, yy, a, L, 3, 1.2, [0.12, 0.12, 0.065], [0.2, 0.26, 0.11], b);
        for (let j = 1; j <= n; j++) { const t = j / n; x += Math.cos(a) * L / n; yy += Math.sin(a) * L / n; a += b / n; if (t < 0.2) continue;
          const l = (29 + R() * 23) * (1 - 0.45 * t * t), d = a + (j % 2 ? 1 : -1) * (0.7 + R() * 0.7); leaf(x, yy, d + (Math.cos(d) > 0 ? -1 : 1) * R() * 0.9, l * (0.62 + 0.38 * R()), l * (0.36 + 0.16 * R()), tone(l0 + 0.34 * t + (R() - 0.5) * 0.26)); } } }
    { const q = part('trava'), cx = q[0] + 128, y = q[1] + 3;   // a tuft of grass, a few dry blades in it
      for (let k = 0; k < 95; k++) { const u = R() * 2 - 1, dry = R() < 0.16, c = dry ? [0.34, 0.31, 0.16] : mix3([0.125, 0.165, 0.085], [0.225, 0.285, 0.145], R()), c2 = dry ? [0.6, 0.55, 0.36] : mix3([0.3, 0.385, 0.2], [0.5, 0.555, 0.325], R()); blade(cx + u * 44, y, Math.PI / 2 - u * 0.36 - (R() - 0.5) * 0.3, 80 + R() * 125, 6.5, 1.2, c, c2, -(u * 0.62 + (R() - 0.5) * 0.6)); } }
    { const q = part('vis'), cx = q[0] + 128, y = q[1] + 3;   // tall grass: long blades that bend over at the tip
      for (let k = 0; k < 120; k++) { const u = R() * 2 - 1, v = k / 120, dry = R() < 0.09, l = 0.72 + 0.4 * v, c = mul3(dry ? [0.3, 0.27, 0.15] : mix3([0.12, 0.165, 0.08], [0.2, 0.26, 0.125], R()), l), c2 = mul3(dry ? [0.5, 0.47, 0.31] : mix3([0.27, 0.36, 0.17], [0.42, 0.5, 0.265], R()), l); blade(cx + u * 82, y, Math.PI / 2 - u * 0.1 - (R() - 0.5) * 0.34, (1 - 0.3 * u * u) * (235 - 110 * v) * (0.72 + R() * 0.28), 6, 1.2, c, c2, (R() - 0.5) * 1.5 - u * 0.3); } }   // (a sward's piece, not a fan: the blades stand side by side over the whole foot, the longer ones behind)
    { const q = part('zel'), cx = q[0] + 128, y = q[1], V = [];   // low growth, overgrown by climbers: uneven cushions of small leaves that lie like tiles, the tips down; dark between the cushions; a frond or a few blades stand out of it here and there
      for (let k = 0; k < 20; k++) { const u = k < 7 ? (k + 0.5) / 3.5 - 1 : R() * 2 - 1, r = 23 + R() * 20; V.push([cx + u * (120 - r), y + (k < 7 ? R() * 10 : (1 - u * u) * (20 + 112 * R())), r, R()]); } V.sort((a, b) => b[1] - a[1]);
      for (const [gx, gy, r, c] of V) { if (c > 0.72) for (let k = 0; k < 7; k++) blade(gx + (R() - 0.5) * r, gy, Math.PI / 2 + (R() - 0.5) * 0.7, r * (1.1 + R()), 3.4, 1, [0.13, 0.17, 0.085], [0.33, 0.4, 0.21], (R() - 0.5) * 1.6); else if (c < 0.2) frond(gx, gy, Math.PI / 2 + (R() - 0.5) * 1.5, r * 2, 12, (R() - 0.5) * 1.4, [0.2, 0.28, 0.14], 14);
        const n = Math.round(r * r / 13); for (let k = 0; k < n; k++) { const v = k / n * 2 - 1, w = (R() * 2 - 1) * Math.sqrt(1 - v * v), l = 11 + R() * 10; leaf(gx + w * r, gy + v * r * 0.84 + l * 0.4, -Math.PI / 2 + w * 0.9 + (R() - 0.5) * 1.5, l, l * (0.6 + 0.24 * R()), tone(0.14 + 0.2 * (v + 1) + 0.22 * c + (R() - 0.5) * 0.28)); } } }
    { const q = part('roza'), cx = q[0] + 128, cy = q[1] + 128;   // a tree fern's crown from above: two rounds of fronds, the lower ones darker
      for (let k = 0; k < 19; k++) { const lo = k < 10, a = (lo ? k / 10 : (k - 10) / 9 + 0.03) * TAU + (R() - 0.5) * 0.22; frond(cx + Math.cos(a) * 3, cy + Math.sin(a) * 3, a, lo ? 121 : 98 + R() * 14, 21, (R() - 0.5) * 0.5, lo ? [0.11, 0.165, 0.085] : [0.245, 0.34, 0.17], 18); } }
    { const vn = (sd, cu) => { const hs = (i, j) => rpHash(((i % cu) + cu) % cu + sd, j + 977); return (u, v) => { u *= cu; const i = Math.floor(u), j = Math.floor(v), p = u - i, r = v - j, a = p * p * (3 - 2 * p), b = r * r * (3 - 2 * r); return lerp(lerp(hs(i, j), hs(i + 1, j), a), lerp(hs(i, j + 1), hs(i + 1, j + 1), a), b); }; };
      const na = vn(311, 16), nb = vn(351, 8), nc = vn(391, 8), nd = vn(431, 32), ne = vn(471, 5), slika = (k, f) => { const q = LP[k]; for (let j = Math.floor(q[1] * K); j < (q[1] + q[3]) * K; j++) for (let i = Math.floor(q[0] * K); i < (q[0] + q[2]) * K; i++) dot(i, j, f((i / K - q[0]) / q[2], (j / K - q[1]) / q[3]), 1, 1); };
      // bark, a piece about 7 m high (listMat repeats all but its foot up the bole): short cracks, rings of old leaf scars, pale crusts of lichen with an edge, cushions of moss; round the foot moss and small climbers
      slika('lub', (u, v) => { const w = u + 0.05 * (ne(u, v * 7) - 0.5), raz = sstep(0.8, 0.97, 1 - Math.abs(2 * na(w, v * 11) - 1)) * (0.3 + 0.7 * nd(u, v * 16)), pik = sstep(0.72, 0.95, 1 - Math.abs(2 * nd(w, v * 30) - 1)) * 0.3, kol = sstep(0.86, 0.97, 1 - Math.abs(2 * ne(u, v * 31) - 1)) * 0.22, li = sstep(0.57, 0.63, nb(u, v * 21) * 0.72 + nd(u, v * 66) * 0.28), z = clamp(1 - v / 0.34, 0, 1), mo = sstep(0.5, 0.66, nc(u, v * 19 + 3) * 0.66 + nd(u, v * 74) * 0.34 + 0.62 * z - 0.06), l = nd(u, v * 88 + 7);
        return mix3(mix3(mul3([0.6, 0.56, 0.48], (0.76 + 0.34 * nd(u, v * 52) + 0.16 * nb(u, v * 6)) * (1 - 0.6 * raz) * (1 - pik) * (1 - kol)), [0.75, 0.77, 0.69], li * 0.62), mix3([0.1, 0.14, 0.07], [0.27, 0.36, 0.16], sstep(0.3, 0.75, l)), mo * (0.72 + 0.2 * z)); });
      slika('gol', (u, v) => mix3(mul3([0.5, 0.46, 0.38], 0.62 + 0.62 * na(u, 2 + v * 2)), [0.66, 0.65, 0.57], sstep(0.55, 0.8, nb(u, 5 + v * 4)) * 0.6));
      // broken slate: thin layers of uneven tone, dark gaps between them, cracks across, a rusty film and moss that starts in the gaps
      slika('skr', (u, v) => { const y = v * 11 + 0.5 * (ne(u, v * 3) - 0.5), l = Math.floor(y), f = y - l, t = rpHash(l + 71, 503), g = sstep(0.3, 0, Math.min(f, 1 - f) + 0.12 * nd(u, v * 20)), pk = sstep(0.93, 0.985, 1 - Math.abs(2 * nb(u, l * 1.7 + 0.3) - 1)), m = sstep(0.55, 0.72, nb(u, v * 5) * 0.7 + nd(u, v * 34) * 0.3 + 0.08 * g), rj = sstep(0.55, 0.8, nc(u, v * 4));
        return mix3(mul3(mix3([0.5, 0.52, 0.53], [0.52, 0.42, 0.3], rj * 0.5), (0.7 + 0.32 * t + 0.35 * (nd(u, v * 36) - 0.5)) * (1 - 0.5 * g) * (1 - 0.5 * pk)), mul3([0.24, 0.31, 0.14], 0.6 + 0.8 * nd(u, v * 50)), m * 0.6); }); }
    { const q = part('ban'), Q = rng(50671);   // a banana's leaf from its stalk (below) to its tip: a pale midrib, torn by the wind along its veins into strips of uneven width, each hanging a little its own way (1. 1. 2027; before that it had thirty even stripes)
      const Z = [0, 1].map(() => { const o = [[0.07, 2, 1]]; for (let a = 0.07; a < 1.1;) o.push([a += 0.035 + 0.09 * Q() * Q() + 0.02 * Q(), 0.12 + 1.1 * Q(), 0.8 + Q() * 0.4]); return o; });   // (where each tear starts on the midrib, how near to it it comes, the shade of the strip before it)
      for (let j = h0; j <= h1; j++) for (let i = w0; i <= w1; i++) { const v = (j / K - q[1]) / q[3], u = ((i + 0.5) / K - q[0]) / q[2] * 2 - 1, au = Math.abs(u), w = 0.95 * sstep(0.02, 0.15, v) * Math.sqrt(Math.max(0, 1 - Math.abs((v - 0.47) / 0.53) ** 2.5));
        const z = Z[u > 0 ? 1 : 0], t = v - 0.16 * au; let k = 1; while (k < z.length - 1 && t > z[k][0]) k++; const p = z[k - 1], n = z[k], e = (b, d) => au > b * w && d < 0.002 + 0.02 * (au / Math.max(w, 0.01) - b), rib = au < 0.055 * (1.2 - v);
        if (!rib && (au > w * (0.93 + 0.07 * n[2]) || e(p[1], t - p[0]) || e(n[1], n[0] - t))) continue;
        const s = (t - p[0]) / (n[0] - p[0]), l = (u > 0 ? 1.06 : 0.9) * n[2] * (0.88 + 0.24 * s) * (0.94 + 0.12 * Math.abs(Math.sin(Math.floor(t * 110) * 12.9898) * 43758.5453 % 1)) * (0.84 + 0.24 * v), c = rib ? [0.54, 0.58, 0.34] : mix3(mul3([0.325, 0.43, 0.185], l), [0.45, 0.37, 0.19], sstep(0.84, 1, au / w) * (0.3 + 0.4 * (n[2] < 0.95))); dot(i, j, c, 1, 1); } }
    // the colour back from its cover; where nothing is drawn the part's mean colour, so that the smaller copies get no dark edge
    const D = new Uint8Array(N * N * 4), S = [0, 0, 0, 1e-6];
    for (const k in LP) { const q = LP[k].map(v => v * K), m = [0, 0, 0, 1e-6]; for (let j = q[1]; j < q[1] + q[3]; j++) for (let i = q[0]; i < q[0] + q[2]; i++) for (let e = 0, n = (j * N + i) * 4; e < 4; e++) m[e] += F[n + e]; if (k !== 'lub' && k !== 'skr' && k !== 'gol') for (let e = 0; e < 4; e++) S[e] += m[e];
      for (let j = q[1]; j < q[1] + q[3]; j++) for (let i = q[0]; i < q[0] + q[2]; i++) { const n = (j * N + i) * 4, a = F[n + 3]; for (let e = 0; e < 3; e++) D[n + e] = clamp(Math.round((a > 0.02 ? F[n + e] / a : m[e] / m[3]) * 255), 0, 255); D[n + 3] = Math.round(clamp(a, 0, 1) * 255); } }
    const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; manjse(t, low ? 0 : OSTRI); t.needsUpdate = true;
    t.avgCol = [S[0] / S[3], S[1] / S[3], S[2] / S[3]]; return (listT[+low] = t);   // (the leaves' mean colour, 0..1: a shared code that asks for the land's colour beside the road gets the right green)
  }
  /* The plants' material: the picture above on the faces, cut out where nothing is drawn (in the shader, so that the shared coarse shadow of a tree still works; the edge is kept
     in the smaller copies of the picture too, otherwise far crowns would thin out), both faces lit as the outer one: a leaf lets the light through. */
  // NIZKA: a leaf's or the bank's shadow from the shared shader's five samples (its cheaper shadows: render.js) in place of seventeen; on leaves the difference does not show
  const mip = () => API.LOD.tier === 0 ? THREE.LinearMipmapNearestFilter : THREE.LinearMipmapLinearFilter;   // (NIZKA: a picture is read from the nearer of its smaller copies, not from two: up to 6 % of a frame, and no joint shows among leaves)
  const senca5 = (f) => f.replace('#include <shadowmap_pars_fragment>', '#undef SHADOWMAP_TYPE_PCF\n#include <shadowmap_pars_fragment>');
  // the plants, then the bank, ahead of the ground they cover (the sky is at -100): the ground's costly shader then runs only where it is seen; the picture is the same
  const RED = { list: -3, breg: -2 }, vrstniRed = (out, root, LM) => { const K = [];
    root.traverse((m) => { const r = m.isMesh && m.material === LM ? RED.list : m.name === 'tapini-breg' || m.name === 'tapini-dalec' ? RED.breg : 0; if (!r) return; m.renderOrder = r; const g = m.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const b = g.boundingSphere, c = b.center; K.push([m, r, m.position.x + c.x, m.position.y + c.y, m.position.z + c.z, b.radius]); });
    // the chunks of each kind from the nearest to the farthest by their near edge (three.js sorts by their middles, and long chunks have it far off): fewer points are drawn twice, the picture is the same
    const prev = out.dyn.afterCam; out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); const p = cam.position; for (const k of K) { const x = k[2] - p.x, y = k[3] - p.y, z = k[4] - p.z; k[0].renderOrder = k[1] + clamp(Math.sqrt(x * x + y * y + z * z) - k[5], 0, 1500) / 3000; } }; };
  /* The light under the trees (round 3): the sun comes through a crown in many small gaps, so a tree's shadow on the ground has a leafy edge and round flecks of sun in it, not the straight
     edges of the shadow's coarse model. sonce() adds that to a material: one look into a small picture (pege(): red and green push the place the shadow is read from, blue the flecks), by the
     point's place in the world, so the road, the mud on it and the bank have the same flecks. Not under the car (its own shadow stays whole). dno: how much of the sun a shadow lets
     through; the leaves (list) are also lit a little round to their shaded side: light goes through a leaf. */
  const PEGE = 7.4, PNP = 128; let pegeT = null, avto = null;   // (avto: this world's uniforms with the car's place; the bank is built before them)
  function pege() {
    if (pegeT) return pegeT;
    const R = rng(50901), D = new Uint8Array(PNP * PNP * 4), W = (v) => ((v % PNP) + PNP) % PNP, grid = (c) => { const g = new Float32Array(c * c); for (let k = 0; k < g.length; k++) g[k] = R();
      return (i, j) => { const a = i / PNP * c, b = j / PNP * c, m = a | 0, n = b | 0, u = a - m, v = b - n, p = u * u * (3 - 2 * u), q = v * v * (3 - 2 * v), m1 = (m + 1) % c, n1 = (n + 1) % c; return lerp(lerp(g[n * c + m], g[n * c + m1], p), lerp(g[n1 * c + m], g[n1 * c + m1], p), q); }; };
    const E = [[grid(6), grid(17), grid(43)], [grid(6), grid(17), grid(43)]], F = new Float32Array(PNP * PNP), gost = grid(4), px = PNP / PEGE;
    for (let k = 0; k < 330; k++) { const x = R() * PNP, y = R() * PNP; if (gost(x, y) < 0.3 + R() * 0.45) continue;   // (the flecks in groups: images of the sun, rounder the higher the gap)
      const r = (0.07 + 0.17 * R() * R()) * px, e = 1 + R() * 0.7, a = R() * TAU, ca = Math.cos(a), sa = Math.sin(a), l = 0.45 + R() * 0.55, q = Math.ceil(r * e + 2);
      for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const u = (i * ca + j * sa) / e, v = j * ca - i * sa, t = 1 - sstep(r - 0.9, r + 0.9, Math.hypot(u, v)), o = W(Math.floor(y) + j) * PNP + W(Math.floor(x) + i); if (t > 0) F[o] = Math.max(F[o], l * t); } }
    for (let j = 0; j < PNP; j++) for (let i = 0; i < PNP; i++) { const o = j * PNP + i; for (let e = 0; e < 2; e++) D[o * 4 + e] = 255 * (E[e][0](i, j) * 0.5 + E[e][1](i, j) * 0.3 + E[e][2](i, j) * 0.2); D[o * 4 + 2] = 255 * F[o]; D[o * 4 + 3] = 255; }
    const t = new THREE.DataTexture(D, PNP, PNP, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mip(); t.generateMipmaps = true; t.needsUpdate = true; return (pegeT = t);
  }
  const GETS = /getShadow\( directionalShadowMap\[ i \],([^?:;]*)vDirectionalShadowCoord\[ i \] \)/;
  /* In the rain (28. 12. 2026): the sky is closed, the sun behind it weak (js/render.js' theme: 0.38 of its light), so there are no flecks of sun and no fine edge to a shadow: the shadows on the ground let half of it through; one look into the shadow map
     in place of five or seventeen. tpJ is the shared cloud shadows' own strength (out.dyn.clouds.K: js/render.js applyWeather sets it to 0 under the rain's overcast). */
  const TPG = '#ifdef USE_SHADOWMAP\nfloat tpG( sampler2D m, vec2 s, float b, float r, vec4 c ) {\n#ifndef TP_ENA\nif ( tpJ > TPJ ) return getShadow( m, s, b, r, c );\n#endif\nvec3 q = c.xyz; q.z += b; ' +   // (the sun's map: c.w is 1)
    'if ( min( min( q.x, q.y ), min( 1.0 - q.x, 1.0 - q.y ) ) < 0.0 || q.z > 1.0 ) return 1.0; return texture2DCompare( m, q.xy, q.z ); }\n#endif';
  let oblD = null, obl = null; const oblSence = () => { if (!obl && oblD && oblD.clouds) { obl = oblD.clouds; oblD = null; } return obl; };   // (js/world.js' one uniform for every world; the world itself is not held on to)
  /* The light of js/render-svetloba.js lifts every surface darker than its FLOOR to it, point by point: the dark gaps between the leaves of a drawn picture lay under it whole and the crowns came out in one flat green. Here the surface as a whole is lifted
     (its own colour times m, the picture's mean brightness) and the picture stays on it with all its lights and darks. On NIZKA there is no floor (SV_LOW), so nothing to do. */
  const SRED = { list: 0.3, breg: 0.21, dalec: 0.6 };   // (the leaves' picture 0.23, a little more for its bright parts, stones and bare trunks; the ground's 0.21; the far crowns set by eye: they are the forest's dark roof)
  // (that file's own lift, which this one replaces whole, is taken out: MRTVO)
  const MRTVO = /(#include <emissivemap_fragment>)\n#ifndef SV_LOW\n\tif \( uSvF > 0\.0 \) \{[^}]*\}\n#endif/;
  const vzorec = (f, m, c = 'vColor.rgb') => f.replace(MRTVO, '$1').replace('#include <emissivemap_fragment>', 'vec3 tpV = diffuseColor.rgb;\n#include <emissivemap_fragment>')
    .replace('#include <lightmap_fragment>', '#if defined( SV_LAM ) && ! defined( SV_LOW )\nif ( uSvF > 0.0 ) { float tpL = dot( ' + c + ', vec3( 0.299, 0.587, 0.114 ) ) * ' + m.toFixed(3) + ' + 0.002, tpQ = tpL * tpL; diffuseColor.rgb = tpV * ( sqrt( sqrt( tpQ * tpQ + uSvF ) ) / tpL ); }\n#endif\n#include <lightmap_fragment>');
  const sonce = (m, U, { dno = 0, list = 0, nebo = 0, kljuc }) => {
    const ena = kljuc !== 'glina' && API.LOD.tier === 1, prej = m.onBeforeCompile, C = THREE.ShaderChunk, mask = (t) => t.replace(GETS, 'tpS( tpG( directionalShadowMap[ i ],$1vDirectionalShadowCoord[ i ]' + (list ? '' : ' + tpO') + ' ) )');
    m.onBeforeCompile = (sh, r) => { prej.call(m, sh, r); let f = sh.fragmentShader, v = sh.vertexShader; const ob = oblSence(); sh.uniforms.tpJ = ob ? ob.K : { value: 1 };
      if (list) { const L = C.lights_lambert_vertex, k = L.lastIndexOf('vLightFront += saturate( dotNL )'); v = v.replace('#include <lights_lambert_vertex>', () => L.slice(0, k) + L.slice(k).replace('saturate( dotNL )', 'saturate( dotNL * ' + (1 - list).toFixed(3) + ' + ' + list.toFixed(3) + ' )')); }
      else { sh.uniforms.tpN = { value: pege() }; sh.uniforms.tpCar = U.uCar; v = 'varying vec2 vTpW;\n' + v.replace('#include <uv_vertex>', '#include <uv_vertex>\nvTpW = ( modelMatrix * vec4( position, 1.0 ) ).xz;');
        f = 'uniform sampler2D tpN;\nuniform vec3 tpCar;\nvarying vec2 vTpW;\n#if NUM_DIR_LIGHT_SHADOWS > 0\nuniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];\n#endif\n' + f.replace('void main() {', 'void main() {\n#if NUM_DIR_LIGHT_SHADOWS > 0\nif ( tpJ > TPJ ) { vec3 tpT = texture2D( tpN, vTpW / ' + PEGE.toFixed(1) +
          ' ).rgb; float tpD = smoothstep( 2.2, 4.2, distance( vTpW, tpCar.xz ) ); vec2 tpX = ( tpT.rg - 0.5 ) * 1.7 * tpD; tpO = directionalShadowMatrix[ 0 ] * vec4( tpX.x, 0.0, tpX.y, 0.0 ); tpP = tpT.b * 0.62 * tpD; }\n#endif'); }
      if (nebo) f = f.replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= ' + (nebo.map ? 'vec3( ' + nebo.map((v) => v.toFixed(2)).join(', ') + ' )' : nebo.toFixed(2)) + ';\n#include <aomap_fragment>');   // (what the sky and the lit leaves all round give to a place in the shade)
      f = f.replace('#include <shadowmask_pars_fragment>', () => mask(C.shadowmask_pars_fragment)).replace('#include <lights_fragment_begin>', () => mask(C.lights_fragment_begin));
      f = f.replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n' + (ena || list ? '#define TP_ENA\n' : kljuc !== 'glina' && kljuc !== 'cesta' && API.LOD.tier === 2 ? '#ifdef SHADOWMAP_TYPE_BASIC\n#define TP_ENA\n#endif\n' : '') + TPG);   // (leaves take one look on every quality, K1590; ena: SREDNJA's leaves and bank, whose own pattern hides a shadow's hard edge, take one look at the shadow map in place of five or seventeen; on VISOKA so with the cheaper shadows)
      sh.fragmentShader = f; f = World.cesta.sence6(sh).fragmentShader;   // (the mud's and the road's soft edge: the rest of its look-ups only where there is an edge)
      sh.fragmentShader = '#define TPJ ' + (ob ? ob.k0 * 0.5 : 0.5).toFixed(5) + '\nuniform float tpJ;\nvec4 tpO = vec4( 0.0 );\nfloat tpP = 0.0;\nfloat tpS( float s ) { return mix( tpJ > TPJ ? ' + dno.toFixed(3) + ' : ' + Math.max(dno, list ? 0 : 0.5).toFixed(3) + ', 1.0, max( s, tpP ) ); }\n' + f; sh.vertexShader = v; };
    m.customProgramCacheKey = () => 'tapiniSonce|' + (ena ? 'ena|' : '') + kljuc; return m;
  };
  const LBY = (LP.lub[1] / 1024).toFixed(6), LBH = (LP.lub[3] / 1024).toFixed(6), LUB = ((q) => 'uv.x > ' + (q[0] / 1024).toFixed(4) + ' && uv.x < ' + ((q[0] + q[2]) / 1024).toFixed(4) + ' && uv.y > ' + (q[1] / 1024).toFixed(4) + ' && uv.y < ' + ((q[1] + q[3]) / 1024).toFixed(4))(LP.lub);   // (the bark's part of the leaves' picture)
  const listMat = (out, low) => {
    const m = API.ownRnd(() => API.ouCutMat(new THREE.MeshLambertMaterial({ map: listje(low), vertexColors: true, side: THREE.DoubleSide }), out.dyn.ouCut)), cut = m.onBeforeCompile, N = low ? '512.0' : '1024.0';
    m.onBeforeCompile = (sh, r) => { if (cut) cut.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', 'vec2 lsU = vUv; float lsB = 1.0;\nif ( vLb.w > 0.5 ) { float z = vLb.z, h = ( vUv.y - ' + LBY + ' ) / ' + LBH + '; lsU.y = ' + LBY + ' + ' + LBH + ' * ( 0.02 + 0.96 * ( z < 1.0 ? z : 0.35 + 0.65 * abs( fract( ( z - 1.0 ) / 1.3 ) * 2.0 - 1.0 ) ) ); lsB = ( 0.46 + 0.7 * clamp( vLb.x * inversesqrt( dot( vLb.xy, vLb.xy ) + 1e-6 ), 0.0, 1.0 ) ) * ( 1.0 - 0.28 * smoothstep( 0.72, 1.0, h ) ); }\n' +
        'vec4 lsT = mapTexelToLinear(texture2D(map, lsU)); vec2 lsX = dFdx(lsU) * ' + N + ', lsY = dFdy(lsU) * ' + N + '; float lsL = 0.5 * log2(max(max(dot(lsX, lsX), dot(lsY, lsY)), 1.0));\n' +
        'if (lsT.a * (1.0 + lsL * 0.25) < 0.5) discard;\ndiffuseColor.rgb *= lsT.rgb * lsB;').replace('#include <common>', '#include <common>\nvarying vec4 vLb;').replace(/\( gl_FrontFacing \) \? (v\w+Front) : v\w+Back/g, '$1'); sh.fragmentShader = vzorec(senca5(sh.fragmentShader), SRED.list)
        .replace(/float ouU = clamp[^\n]*\n/, 'float ouK = dot( ouD, ouD ), ouU = dot( vOuW - ouCam, ouD );\nif ( ouU < 0.97 * ouK ) { ouU = clamp( ouU / max( ouK, 1.0 ), 0.0, 1.0 );\n').replace('vec2 ouQ = mod(', 'if ( ouF > 0.0 ) { vec2 ouQ = mod(').replace('/ 16.0 ) discard;', '/ 16.0 ) discard; } }')   // (js/world.js' see-through dots: worked out only in front of the car, where there are any)
        .replace('* getShadowMask();', '* ( vLightFront.g > 0.0 ? getShadowMask() : 1.0 );')   // (a leaf turned away from the sun gets no light to take)
        .replace('void main() {', '#define vVz vec3( 0.0 )\nvoid main() {');
      const ena = '#if NUM_SPOT_LIGHTS == 0\n#undef DOUBLE_SIDED\n#endif\n'; sh.fragmentShader = ena + sh.fragmentShader; sh.vertexShader = ena + sh.vertexShader;
      const po = (a, b) => { sh.vertexShader = sh.vertexShader.replace('#include <' + a + '>', '#include <' + a + '>\n' + b); };
      // a bole is a prism of three or four sides: vLb tells each of its points which way the round bole would face there (towards the camera, across), how high it is in pieces of bark, and that it is bark at all
      po('common', 'varying vec4 vLb;'); po('fog_vertex', 'vLb = vec4( 0.0 );\nif ( ' + LUB + ' ) { vec3 lbN = normal; vec4 lbP = vec4( position, 1.0 ); float lbH = 1.0;\n#ifdef USE_INSTANCING\nlbN = mat3( instanceMatrix ) * lbN; lbP = instanceMatrix * lbP; lbH = length( instanceMatrix[1].xyz ) * ( 0.12 + 0.05 * fract( instanceMatrix[3].x * 0.37 ) );\n#endif\n' +
        'vec2 lbD = normalize( cameraPosition.xz - ( modelMatrix * lbP ).xz );\nvLb = vec4( normal.y > 0.05 ? vec2( 1.0, 0.3 ) : vec2( dot( lbN.xz, lbD ), dot( lbN.xz, vec2( lbD.y, - lbD.x ) ) ), ( uv.y - ' + LBY + ' ) / ' + LBH + ' * lbH, 1.0 ); }');
      if (!sh.instancing) return;   // (the undergrowth's merged meshes keep three.js's own places, so the view leaves them out by their boxes: render.js, movWatch)
      // (the trees' clumps of leaves, sop: a card's corner goes its way aKr from the card's middle aSr, right and up as the camera sees; a shape without them has zeros there)
      po('common', 'attribute vec3 aSr;\nattribute vec2 aKr;');
      po('color_vertex', '#ifdef USE_INSTANCING_COLOR\nif ( ' + LUB + ' ) vColor.rgb = color.rgb * mix( instanceColor.rgb, vec3( min( dot( instanceColor.rgb, vec3( 0.3, 0.5, 0.2 ) ), 0.78 ) ), 0.9 );\n#endif');   // (a tree's own shade is its leaves': the bark keeps only how light it is, up to a point; a yellowish crown stood on a yellow bole)
      po('defaultnormal_vertex', 'float krD = dot( aKr, aKr );\nif ( krD > 0.0 ) transformedNormal = normalize( transformedNormal ) + vec3( aKr * inversesqrt( krD ), 0.3 ) * 0.8;');
      po('begin_vertex', 'if ( krD > 0.0 ) { vec3 kI = vec3( dot( instanceMatrix[0].xyz, instanceMatrix[0].xyz ), dot( instanceMatrix[1].xyz, instanceMatrix[1].xyz ), dot( instanceMatrix[2].xyz, instanceMatrix[2].xyz ) ), kW = vec3( viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0] ) * ( aKr.x * sqrt( kI.x ) ) + vec3( viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1] ) * ( aKr.y * sqrt( kI.y ) );\ntransformed = aSr + vec3( dot( instanceMatrix[0].xyz, kW ), dot( instanceMatrix[1].xyz, kW ), dot( instanceMatrix[2].xyz, kW ) ) / kI; }');
      po('worldpos_vertex', '#ifdef USE_SHADOWMAP\nif ( krD > 0.0 ) worldPosition = modelMatrix * instanceMatrix * vec4( mix( aSr, transformed, 0.3 ) + vec3( 0.0, 0.055, 0.0 ), 1.0 );\n#endif'); };   // (the sun on a clump: asked once for its middle, over its own shadow, or the edge of that would cut it in two)   // (vVz: the drawn relief of the ground, js/vzmetenje.js, is not for leaves; ena: by day the light on a leaf's back, which nothing reads, is not worked out)
    m.extensions = { derivatives: true }; m.userData.prehod = true; m.userData.noVz = true; return sonce(m, out.dyn.ouCut, { dno: 0.33, list: 0.38, nebo: [1.36, 1.31, 1.12], kljuc: 'list' + (low ? 1 : 0) });   // (userData.prehod: the soft edge of the road, js/world-prehod.js, paints the ground, not the leaves that stand on it; noVz: nor do the wheels climb on them, js/vzmetenje.js)
  };
  const nrm = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
  // a tuft of leaves: a cap of six faces, its middle at C and turned along A, the rim 'sag' of its radius r lower; the part k of the picture on it, turned at random; c its colour (light in the middle)
  // (e: how irregular its outline is: 0 a shrub's, 1 a tree's)
  const cop = (g, R, C, A, r, sag, k, c, e = 0) => {
    A = nrm(A); const U = Math.abs(A[1]) > 0.97 ? [1, 0, 0] : nrm([A[2], 0, -A[0]]), V = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]];
    const a0 = R() * TAU, t0 = R() * TAU, cr = [c[0] * (0.62 + 0.1 * e), c[1] * (0.68 + 0.08 * e), c[2] * (0.7 + 0.08 * e)], P = [], M = [], Q = [], m = luv(k, 0.5, 0.5);
    for (let j = 0; j < 6; j++) { const a = a0 + j / 6 * TAU, p = Math.cos(a), s = Math.sin(a), q = r * (0.92 - 0.1 * e + R() * (0.16 + 0.24 * e)), d = r * sag * (0.75 - 0.35 * e + R() * (0.5 + 0.7 * e)), x = U[0] * p + V[0] * s, y = U[1] * p + V[1] * s, z = U[2] * p + V[2] * s;
      P.push([C[0] + x * q - A[0] * d, C[1] + y * q - A[1] * d, C[2] + z * q - A[2] * d]); M.push(nrm([A[0] + x * 0.9, A[1] + y * 0.9 + 0.3, A[2] + z * 0.9])); Q.push(luv(k, 0.5 + 0.5 * Math.cos(a + t0), 0.5 + 0.5 * Math.sin(a + t0))); }
    for (let j = 0; j < 6; j++) { const e = (j + 1) % 6; g.triN(C, P[j], P[e], A, M[j], M[e], c, cr, cr, m, Q[j], Q[e]); }
  };
  // a bole with bark on its sides, from the point A (radius ra) up to B (rb)
  /* A tree's tufts (1. 1. 2027): three small clumps of leaves round the axis A. Each is one card that the drawing turns to the camera (listMat), so its picture is never squeezed to streaks or cut off along a straight
     edge, as it was on a dome of six faces seen from the side, and for the same number of faces a crown has three times as many clumps, with the dark of the crown between them. What the computer measures (the
     trunks' sizes for the collisions, what is in view) and the sun's shadow take the card as it lies here: flat on top of its clump, as large as the leaves on it.
     C: the middle, r: the radius, sag: how steeply the group falls away from the axis, k: the picture, c: its colour */
  const sop = (g, R, C, A, r, sag, k, c) => {
    A = nrm(A); const U = Math.abs(A[1]) > 0.97 ? [1, 0, 0] : nrm([A[2], 0, -A[0]]), V = [A[1] * U[2] - A[2] * U[1], A[2] * U[0] - A[0] * U[2], A[0] * U[1] - A[1] * U[0]], a0 = R() * TAU, up = clamp(A[1], 0, 1);
    for (let j = 0; j < 3; j++) { const a = a0 + (j + (R() - 0.5) * 0.5) / 3 * TAU, p = Math.cos(a), s = Math.sin(a), d = r * (0.38 + R() * 0.2), q = r * (0.42 + R() * 0.24), f = (R() - 0.5) - Math.PI * 0.75, e = R() * TAU, l = 0.68 + R() * 0.62, m = R() < 0.5, O = U.map((u, i) => u * p + V[i] * s), N = nrm(A.map((w, i) => w + O[i] * 0.6)),
      M = C.map((w, i) => w + O[i] * d - A[i] * d * sag * 0.55);
      const K = [0, 1, 2, 3].map(i => { const b = f + i * Math.PI / 2, h = e + i * Math.PI / 2, x = Math.cos(h) * q * 1.25, z = Math.sin(h) * q * 1.25;
        return [[M[0] + x, M[1] + q * 0.45 - (x * N[0] + z * N[2]) * 0.5, M[2] + z], N, mul3(c, l * (0.85 + 0.3 * Math.sin(b))), luv(k, (i === 1 || i === 2) === m ? 1 : 0, i > 1 ? 1 : 0), [Math.cos(b) * q * 1.414 * (1 + 0.16 * up), Math.sin(b) * q * 1.414 * (1 - 0.2 * up)]]; });
      for (const [x, y, z] of [[0, 1, 2], [0, 2, 3]]) { const P = K[x], Q = K[y], S = K[z], v = g.P.length / 3; [P, Q, S].forEach((w, i) => g.sr.push([v + i, M, w[4]])); g.triN(P[0], Q[0], S[0], P[1], Q[1], S[1], P[2], Q[2], S[2], P[3], Q[3], S[3]); } }
  };
  const deblo = (g, R, A, ra, B, rb, n, c) => { const a0 = R() * TAU;
    for (let j = 0; j < n; j++) { const a = a0 + j / n * TAU, b = a0 + (j + 1) / n * TAU, na = [Math.cos(a), 0, Math.sin(a)], nb = [Math.cos(b), 0, Math.sin(b)], pt = (P, k, r) => [P[0] + k[0] * r, P[1], P[2] + k[2] * r], a1 = pt(A, na, ra), a2 = pt(A, nb, ra), b1 = pt(B, na, rb), b2 = pt(B, nb, rb);
      const u = (i) => 0.01 + i / n * 0.98, p = luv('lub', u(j), 0.02), q = luv('lub', u(j + 1), 0.02), s = luv('lub', u(j), 0.98), t = luv('lub', u(j + 1), 0.98); g.triN(a1, b1, a2, na, na, nb, c, c, c, p, s, q); g.triN(a2, b1, b2, nb, na, nb, c, c, c, q, s, t); } };   // (u: a little inside the bark's part of the picture, by which listMat tells it from the leaves)
  // a tree's shape, one high and one wide, as the instances stretch it; W: how wide it is for its height, so that its tufts and their normals come out right
  const drevo = (W, seed, build) => { const g = new API.GB(true); g.sr = []; build(g, rng(seed)); const q = g.geometry(), p = q.attributes.position.array, n = q.attributes.normal.array, aS = new Float32Array(p.length), aK = new Float32Array(p.length / 3 * 2); let vrh = 0; for (let i = 1; i < p.length; i += 3) vrh = Math.max(vrh, p[i]);   // (vrh: the crown's top stays at 0.965 and the bole as it is: the trunks' sizes for the collisions are measured by them)
    for (const [v, M, o] of g.sr) { const k = 0.965 / vrh; aS[v * 3] = M[0] / W; aS[v * 3 + 1] = M[1] * k; aS[v * 3 + 2] = M[2] / W; aK[v * 2] = o[0] / W; aK[v * 2 + 1] = o[1] * k; p[v * 3 + 1] *= k; } q.setAttribute('aSr', new THREE.BufferAttribute(aS, 3)); q.setAttribute('aKr', new THREE.BufferAttribute(aK, 2));   // (each card's middle and its corner's way from it: listMat)
    for (let i = 0; i < p.length; i += 3) { const o = Math.max(W, Math.hypot(p[i], p[i + 2]) / 0.53); p[i] /= o; p[i + 2] /= o; const v = nrm([n[i] * W, n[i + 1], n[i + 2] * W]); n[i] = v[0]; n[i + 1] = v[1]; n[i + 2] = v[2]; } q.attributes.color.noSeason = true; return q; };
  const siva = (k) => [k, k, k];
  // a bough: three sides to a point inside its clump, dark in the shade of the leaves (1. 1. 2027: one flat face read as a torn sheet where it came near the camera)
  const veja = (g, A, B, r) => { const D = nrm(vs(B, 1, A, -1)), X = nrm(kri(D, GOR)), Z = kri(X, D), n = (q) => vs(X, Math.cos(q), Z, Math.sin(q)), c = siva(0.62), w = luv('lub', 0.5, 0.95);
    for (let j = 0; j < 3; j++) { const a = (j + 0.25) / 3 * TAU, b = a + TAU / 3; g.triN(vs(A, 1, n(a), r), vs(A, 1, n(b), r), B, n(a), n(b), n(a + TAU / 6), c, c, siva(0.3), luv('lub', j / 3 + 0.02, 0.1), luv('lub', j / 3 + 0.3, 0.1), w); } };
  const DREVESA = [
    // the canopy tree: an umbrella of six tufts on a pale bole that stands on buttresses
    { kind: 'rain', w: [0.44, 0.16], geo: () => drevo(0.5, 71, (g, R) => {
      deblo(g, R, [0, 0, 0], 0.024, [0.01, 0.84, 0], 0.012, 4, siva(0.95));
      for (let j = 0; j < 3; j++) { const a = j / 3 * TAU + R(), c = Math.cos(a), s = Math.sin(a), n = [-s, 0.2, c], q = luv('lub', 0.3 * j + 0.1, 0.05); g.triN([c * 0.01, 0.16, s * 0.01], [c * 0.052, 0, s * 0.052], [0, 0, 0], n, n, n, siva(0.8), null, null, luv('lub', 0.3 * j + 0.1, 0.5), q, q); }
      // an umbrella in storeys: flat tufts of different sizes at different heights, each on its bough from the fork, with gaps between them: [angle, distance from the bole, height, radius]
      for (const [a, q, y, r] of [[0.3, 0.15, 0.78, 0.15], [1.7, 0.11, 0.9, 0.14], [3.1, 0.16, 0.73, 0.145], [4.7, 0.125, 0.84, 0.175]]) { const c = Math.cos(a), s = Math.sin(a);
        veja(g, [0.008 + c * 0.004, 0.63, s * 0.004], [c * q, y - 0.01, s * q], 0.0075); sop(g, R, [c * q, y, s * q], [c * 0.45, 1, s * 0.45], r, 0.42, 'krA', siva(0.9 + 0.5 * (y - 0.73))); }
      sop(g, R, [-0.02, 0.965, 0.02], [0.1, 1, -0.1], 0.155, 0.45, 'krA', siva(1.1)); }) },
    // a tree of the closed wood below it: a high dome of small dark leaves in two rounds
    { kind: 'broad', w: [0.45, 0.2], geo: () => drevo(0.45, 72, (g, R) => {
      deblo(g, R, [0, 0, 0], 0.018, [0, 0.8, 0.01], 0.01, 3, siva(0.72));
      // a dense crown, lopsided: three tufts hang low round it, three above them, one on top
      for (const [a, q, y, r, t, k] of [[0.2, 0.1, 0.55, 0.15, 1.25, 0.82], [2.1, 0.115, 0.66, 0.165, 1.1, 0.86], [4.5, 0.095, 0.6, 0.135, 1.3, 0.8], [1.3, 0.07, 0.83, 0.14, 0.6, 1], [3.2, 0.085, 0.76, 0.135, 0.7, 0.96], [5.3, 0.075, 0.8, 0.16, 0.6, 1]]) { const c = Math.cos(a), s = Math.sin(a); sop(g, R, [c * q, y, s * q], [c * t, 1, s * t], r, 0.58, 'krB', siva(k)); }
      sop(g, R, [0.025, 0.965, -0.01], [0.1, 1, 0.1], 0.125, 0.55, 'krB', siva(1.1)); }) }];
  // the same two for the slopes over DALEC m from the road, seen only from above and from afar: a crown of three larger tufts, no bole (a third of the triangles)
  const DALEC = 60, DALJNA = [['krA', 0.8, 0.19, 0.12], ['krB', 0.72, 0.19, 0.1]].map(([k, y, r, o], m) => () => drevo(m ? 0.45 : 0.5, 73 + m, (g, R) => {
    for (let j = 0; j < 2; j++) { const a = (j + R() * 0.3) * Math.PI, c = Math.cos(a), s = Math.sin(a); sop(g, R, [c * o, y + R() * 0.06, s * o], [c * 0.7, 1, s * 0.7], r, 0.7, k, siva(0.9)); }
    sop(g, R, [0, 0.965, 0], [0.1, 1, 0], r * 0.92, 0.6, k, siva(1.1)); }));
  // The lower tiers draw no tree past their reach (js/render.js, cullByDistance: 165 m and the group's own size on the lowest, 320 m on the middle one): the slopes across the gorge, 200 to 560 m off, lay bare there
  // but for the roof's picture, drawn out over them (1. 1. 2027). So a group of trees leaves its crowns when it goes: three cards a tree, of those trees (L: what IChunks.add takes) that some stand of the chase
  // camera sees from beyond that reach; S: the groups' size, M: their meshes, none where only the crowns stand
  const KOS = 0.36, KRONA = () => drevo(0.5, 79, (g, R) => { for (const [x, y, z, q, l] of [[0, 0.72, 0, 0.35, 1]]) { const f = (R() - 0.5) * 0.5 - Math.PI * 0.75, m = R() < 0.5, M = [x, y, z], c = [0.92, 1, 1.13], K = [0, 1, 2, 3].map(i => { const b = f + i * Math.PI / 2, s = Math.sin(b), p = Math.cos(b); return [[x + p * q, y + s * q * 0.5, z + s * q * 0.3], nrm([p * 0.5, 0.9 + s * 0.5, 0.2]), mul3(c, l * (0.86 + 0.3 * s)), luv('krB', (i === 1 || i === 2) === m ? 1 : 0, i > 1 ? 1 : 0), [p * q * 1.6, s * q * 1.2]]; }); for (const [i, j, k] of [[0, 1, 2], [0, 2, 3]]) { const P = K[i], Q = K[j], U = K[k], v = g.P.length / 3; [P, Q, U].forEach((w, e) => g.sr.push([v + e, M, w[4]])); g.triN(P[0], Q[0], U[0], P[1], Q[1], U[1], P[2], Q[2], U[2], P[3], Q[3], U[3]); } } });
  // the stands of the chase camera along the road (every 16 m): its place and its axes, across, up and ahead
  const stojisca = () => { const V = []; for (let i = 0; i < T.N; i += 8) { const x = T.nz[i], z = -T.nx[i]; V.push([T.px[i] - x * 25.4, T.hy[i] + 24.7, T.pz[i] - z * 25.4, -z, 0, x, x * 0.589, 0.808, z * 0.589, x * 0.808, -0.589, z * 0.808]); } return V; };
  // does a stand (v) have this square of 24 m in its frame, seen so flat (k: the sine of the angle) that the roof's picture no longer does for its crowns, from at least d, and with no ground before it?
  const plosko = ([a, y, b, nx, ny, nz], v, k, d) => { const x = a - v[0], h = y - v[1], z = b - v[2], l = Math.hypot(x, h, z), f = x * v[9] + h * v[10] + z * v[11];
    if (l < d || f < 20 || Math.abs(x * v[3] + h * v[4] + z * v[5]) > f + 17 || Math.abs(x * v[6] + h * v[7] + z * v[8]) > 0.46 * f + 12 || -(x * nx + h * ny + z * nz) > k * l) return false;
    for (let s = 12; s < l - 30; s += 12) { const e = s / l; if (y - h * e < vrGround(a - x * e, b - z * e) + 1) return false; } return true; };
  function daljne(out, root, LM, S, L, M) {
    const V = stojisca(), D = !M ? 60 : API.LOD.tier === 0 ? 150 : 270, t = API.ownRnd(() => new API.IChunks(KRONA(), LM, S)), C = new Map(), G = new Map(), cel = (x, z) => Math.floor(x / S) + ',' + Math.floor(z / S); t.th = 0;
    for (const k of L) { const i = Math.floor(k[0] / 24), j = Math.floor(k[2] / 24), c = i + ',' + j; let v = C.get(c);
      if (v === undefined) { const a = (i + 0.5) * 24, b = (j + 0.5) * 24, x = vrGround(a - 12, b) - vrGround(a + 12, b), z = vrGround(a, b - 12) - vrGround(a, b + 12), n = Math.hypot(x, 24, z), q = [a, vrGround(a, b) + 12, b, x / n, 24 / n, z / n], g = cel(a, b);
        C.set(c, v = V.some((s) => plosko(q, s, KOS, D))); if (v) G.set(g, [...(G.get(g) || []), q]); }
      if (v) t.add(...k); }
    const n0 = root.children.length; API.ownRnd(() => t.addTo(root, false)); const N = new Set(root.children.slice(n0)), R = new Set(M || []), prev = out.dyn.afterCam; for (const m of N) m.name = 'tapini-krone';
    let K = null, J = 0, was = null;
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car);
      if (!K) { if (!out.cull) return; const P = out.cull.filter((c) => R.has(c.m)); K = out.cull.filter((c) => N.has(c.m)).map((c) => { const k = cel(c.x, c.z); c.r = 1e4; return { m: c.m, E: P.filter((e) => cel(e.x, e.z) === k), Q: G.get(k) || [], on: false }; }); }   // (r: never out of reach itself)
      // on while the group's own trees are out of reach and some square of it lies flat to the camera: one group a frame is looked at, all of them after a jump
      const D = typeof Render !== 'undefined' ? Render.getDetailDist() : 165, p = cam.position, far = !was || Math.hypot(p.x - was[0], p.z - was[1]) > 30; was = [p.x, p.z]; cam.updateMatrixWorld(); const e = cam.matrixWorld.elements, v = [p.x, p.y, p.z, e[0], e[1], e[2], e[4], e[5], e[6], -e[8], -e[9], -e[10]];
      J = (J + 1) % K.length; K.forEach((g, i) => { if (far || i === J) g.on = g.Q.some((q) => plosko(q, v, g.on ? KOS * 1.15 : KOS, 0)); g.m.layers.mask = g.on && (!M || g.E.some((c) => (c.x - p.x) ** 2 + (c.z - p.z) ** 2 > (D + c.r) ** 2)) ? 1 : 0; }); };
  }
  // young growth, merged into the undergrowth's pieces: a tree fern on its stem, a bush of big leaves in two tufts; c: its colour
  const drevPraprot = (g, R, x, y, z, h, c) => { const lx = (R() - 0.5) * 0.2 * h, lz = (R() - 0.5) * 0.2 * h; deblo(g, R, [x, y - 0.2, z], 0.13, [x + lx, y + h, z + lz], 0.085, 3, [0.5, 0.42, 0.34]); cop(g, R, [x + lx, y + h + 0.12, z + lz], [lx / h, 1, lz / h], 1.25 + h * 0.14 + R() * 0.3, 0.34, 'roza', c); };
  /* A shrub (1. 1. 2027): clumps of leaves, each a card that leans back from the car that comes down the road (the camera behind it looks down on them), dark at the foot and light on top; as a dome of six faces a shrub
     was a smooth dark ball. P: its foot, h: its height, r: half its width, f: towards the oncoming car, n: how many clumps, k: the picture, c: its colour; N: how many of R's numbers it uses up, as the domes did, so
     that no other plant moves */
  const kup = (g, R, P, h, r, f, n, k, c, N, tN) => { const Z = () => { N--; return R(); }, t = tN ? clamp((0.88 - tN[1]) / 0.4, 0, 1) : 0, L = nrm(vs(GOR, 1 - t, tN || GOR, t)), a0 = Z() * TAU;
    // every clump is turned its own way, and on a steep slope it lies over the ground: parallel clumps made one flat sheet that the slope cut off in a straight line
    for (let j = 0; j < n; j++) { const v = j === 0, a = a0 + (j + (Z() - 0.5) * 0.7) / Math.max(1, n - 1) * TAU, u = Z(), d = v ? 0 : r * (0.62 - 0.24 * u), q = r * (v ? 0.6 + 0.16 * u : 0.46 + 0.22 * u), y = h * (v ? 0.68 : 0.26 + 0.3 * Z()), l = (v ? 1.04 : 0.8) + 0.3 * Z(), m = (u * 16) % 1 < 0.5, b = ((u * 7) % 1 - 0.5) * 1.1, w = ((u * 11) % 1 - 0.5) * 0.9, o = -L[0] * Math.cos(a) - L[2] * Math.sin(a), O = [Math.cos(a) + L[0] * o, L[1] * o, Math.sin(a) + L[2] * o],
        D = nrm(vs([f[0] * Math.cos(b) + f[2] * Math.sin(b), 0, f[2] * Math.cos(b) - f[0] * Math.sin(b)], 0.8, [L[0] * t, 0.62 + L[1] * t, L[2] * t], 1)), W0 = nrm(kri(GOR, D)), V0 = kri(D, W0), W = vs(W0, Math.cos(w), V0, Math.sin(w)), V = vs(V0, Math.cos(w), W0, -Math.sin(w)),
        M = vs(vs(P, 1, O, d), 1, L, y), e = nrm(vs(vs(O, v ? 0 : 0.6, L, 0.3), 1, GOR, 1)), B = vs(M, 1, V, -q);
      stirk(g, B, mul3(W, q * (1 + 0.3 * u)), mul3(V, 2 * q), k, m, e, mul3(c, l * 0.66), mul3(c, l * 1.1)); }
    while (N-- > 0) R(); };
  const grm = (g, R, x, y, z, h, c) => { const i = vrNear(x, z).i, p = i < 0 ? null : crAt(Math.max(0, i * T.ds - 24)), f = p ? nrm([p.px - x, 0, p.pz - z]) : [0, 0, 1]; kup(g, R, [x, y, z], h * 1.3, h * 0.78, f, 6, 'krA', c, 30, nrm([vrGround(x - 1, z) - vrGround(x + 1, z), 2, vrGround(x, z - 1) - vrGround(x, z + 1)])); };
  /* What grows on the trunks (28. 12. 2026): the boles stood bare like poles. In New Guinea's hill forest climbers and climbing ferns wrap them and ferns sit on them higher up (docs/proge/tapini.md; on which trees and how high here: an assumption).
     oblec(): a shaggy sleeve of leaves round the bole from the ground up to h metres, each side ending at its own height, and n nest ferns above it. r: the bole's radius at its foot, H: the tree's height. */
  function oblec(g, R, x, y, z, r, H, h, n, c) {
    const st = World.ext.tapini.stats, S = 5, a0 = R() * TAU, up = 0.55, lo = API.LOD.tier === 0; st.climbers = (st.climbers || 0) + 1;
    for (let j = 0; j < S; j++) { const a = a0 + (j + (R() - 0.5) * 0.4) / S * TAU, d = [Math.cos(a), 0, Math.sin(a)], w = [-d[2], 0, d[0]], t = h * (0.5 + 0.5 * R()), b = r * 1.05 + 0.24 + 0.2 * R(), l = 0.8 + R() * 0.45, k0 = mul3(c, l * 0.8), k1 = mul3(c, l * 1.2), m = R() * 3, K = m < 1 ? ['krA', 0.39, 0.03] : m < 2 ? ['krA', 0.62, 0.98] : ['krB', 0.63, 0.99], N = [-0.7, 0.7].map(s => nrm([d[0] + w[0] * s, up, d[2] + w[2] * s])), e = (s, yy, q) => [x + d[0] * q + w[0] * b * s, y + yy, z + d[2] * q + w[2] * b * s];
      // (one side of a strip ends at the next strip, the other one laps over its neighbour with the ragged edge of a crown's picture, so that no straight edge is seen; the normals go round the bole. On the lowest quality the strips lie as before)
      const L = Math.max(2, Math.round(t / 2.2)); let p = null;   // (pieces of ~2 m, or the leaves would be drawn out along the bole; the last one runs over the picture's ragged edge)
      for (let i = 0; i <= L; i++) { const f = i / L, q = b * (1 - 0.35 * f) + (i % 2 ? 0.16 : 0), v = i === L ? 0.97 : i % 2 ? 0.73 : 0.27, h0 = i * 2.4 + j * 1.7 + a0, sh = lo ? 0 : 0.2 * Math.sin(h0), A = e(sh - (lo ? 0.98 : 0.75), t * f - 0.4, q), B = e(sh + (lo ? 0.98 : 1.4), t * f - 0.4, q), k = mul3(mix3(k0, k1, f), 0.84 + 0.32 * Math.abs(Math.cos(h0))), o = { A, B, k, a: luv(K[0], K[1], v), b: luv(K[0], K[2], v) };
        if (p) { g.triN(p.A, p.B, o.B, N[0], N[1], N[1], p.k, p.k, k, p.a, p.b, o.b); g.triN(p.A, o.B, o.A, N[0], N[1], N[0], p.k, k, k, p.a, o.b, o.a); } p = o; } }
    for (let j = 0; j < n; j++) { const a = R() * TAU, f = 0.36 + 0.34 * R(), q = r * (1 - 0.5 * f) + 0.2; cop(g, R, [x + Math.cos(a) * q, y + H * f, z + Math.sin(a) * q], [Math.cos(a) * 0.55, 1, Math.sin(a) * 0.55], 0.8 + R() * 0.55, 0.5, 'roza', mul3(c, 1.5 + R() * 0.35)); st.epiphytes = (st.epiphytes || 0) + 1; }
  }
  // a woody liana: it hangs from the crown (A) to the ground (B) in a slack bow, two narrow crossed strips of bark
  function lijana(g, R, A, B, c) {
    const st = World.ext.tapini.stats, n = 7, w = 0.04 + R() * 0.03, sl = 1.6 + R() * 2, a = R() * TAU, P = []; st.lianas = (st.lianas || 0) + 1;
    for (let i = 0; i <= n; i++) { const f = i / n, q = Math.sin(f * Math.PI) * sl * (1 + 0.5 * Math.sin(f * 9 + a)); P.push([lerp(A[0], B[0], 1 - (1 - f) * (1 - f)) + Math.cos(a) * q * 0.4, lerp(A[1], B[1], f), lerp(A[2], B[2], 1 - (1 - f) * (1 - f)) + Math.sin(a) * q * 0.4]); }
    for (const [dx, dz] of [[w, 0], [0, w]]) for (let i = 0; i < n; i++) { const p = P[i], q = P[i + 1], N = nrm([dz, 0.5, dx]), v = 0.35 + 0.08 * i, k = (o, s) => [o[0] + dx * s, o[1], o[2] + dz * s], u0 = luv('lub', 0.3, v), u1 = luv('lub', 0.42, v), u2 = luv('lub', 0.42, v + 0.08), u3 = luv('lub', 0.3, v + 0.08);
      g.triN(k(p, -1), k(p, 1), k(q, 1), N, N, N, c, c, c, u0, u1, u2); g.triN(k(p, -1), k(q, 1), k(q, -1), N, N, N, c, c, c, u0, u2, u3); }
  }
  /* The forest (25. 12. 2026). The builder's trees were big faceted crowns, a third of everything drawn here; these cost less than half and carry leaves, so its own are left out (style: trees.omit) and planted
     here by the same rules: tree cover from ESA WorldCover, the style's density, the distance from the road by the crown's width (no crown over the road), nothing in the water or in the exclusions. On ground over
     1.2 (50 degrees), where the builder plants nothing, they stand to 60 m from the road, a little thinner, the foot sunk deeper (since 23. 12. 2026: the steep left slope at 400-470 m).
     How tall: the canopy height map (docs/proge/tapini.md): median ~20 m by the start, ~21 m left of the road at 400-470 m, 10-16 m elsewhere; the crowns are narrow, as in the small-crowned hill forest of the region. */
  // a chunk of whole trees that lies more than BLIZU m from the camera is drawn in the far trees' shape, at the same places and heights: two thirds of its triangles less (at the start two thirds of the trees in view are that far)
  const BLIZU = 130;
  function lazje(out, M, tk) {
    const F = [], L = [0, 1].map((k) => { const b = tk[k + 2].base, p = b.attributes.position.clone(); p.applyMatrix4(new THREE.Matrix4().makeScale(1.12, 1, 1.12)); return { at: tk[k].base.attributes.position, b, p }; });
    for (const m of M) { const l = m.isInstancedMesh && L.find((q) => q.at === m.geometry.attributes.position); if (!l) continue;
      const g = new THREE.BufferGeometry(), b = m.geometry.boundingSphere; for (const a in l.b.attributes) g.setAttribute(a, a === 'position' ? l.p : l.b.attributes[a]); if (l.b.index) g.setIndex(l.b.index); g.boundingSphere = b;
      F.push([m, m.position.x, m.position.z, (b.radius + BLIZU) ** 2, m.geometry, g]);
      let z = 0; for (const [q, r] of [[g, m.geometry], [m.geometry, g]]) q.addEventListener('dispose', () => { if (!z) { z = 1; r.dispose(); z = 0; } }); }   // (the world's teardown frees only the shape a mesh holds then: the other one goes with it)
    const prev = out.dyn.afterCam; out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); for (const f of F) { const dx = f[1] - cam.position.x, dz = f[2] - cam.position.z; f[0].geometry = f[4 + (dx * dx + dz * dz > f[3])]; } };
  }

  // (pale, blue-green, yellow-green and bronze crowns among the green ones; h: chance)
  const TONI = (h) => h < 0.13 ? [1.12, 1.15, 1.16] : h < 0.25 ? [1.09, 1.09, 0.94] : h < 0.27 ? [1.06, 0.96, 0.86] : h < 0.5 ? [0.85, 0.87, 0.9] : [1, 1, 1];
  const krosTon = (lit, warm, t) => [lit * (1.01 + warm * 0.2) * t[0], lit * (1.0 + warm * 0.07) * t[1], lit * (1.02 - warm * 0.08) * t[2]];
  let gozdni = null;   // the lower tiers' trees and their groups, for daljne()
  function gozd(ctx, TR, dens, LM, LC) {
    const krone = [[], []];
    const { out, root, excluded } = ctx, R = rng(50611), Q = rng(50612), O = rng(50613), OV = API.LOD.tier === 0 ? [30, 0.7] : [42, 0.84], G = API.VR.G, Lt = API.VRC * API.VRT, SP = 4.5 / Math.sqrt(dens), st = World.ext.tapini.stats, STEEP = 1.2, MAX = 5, low = API.LOD.tier === 0, REACH = low ? 190 : 120;   // (on higher quality dalec() draws the crowns further out)
    const tk = [...DREVESA.map(d => d.geo), ...DALJNA].map((geo, k) => { const t = API.ownRnd(() => new API.IChunks(geo(), LM, low || k < 2 ? 96 : 192)); t.th = 0; return t; });
    const iz = [], z0 = G.z0, zi = (z) => clamp(Math.round((z - z0) / 10), 0, iz.length - 1);   // the road sample across from a place far from the road
    for (let z = z0; z < z0 + G.ntz * Lt; z += 10) { let b = 0, bd = 1e9; for (let i = 0; i < T.N; i += 4) { const d = Math.abs(T.pz[i] - z); if (d < bd) { bd = d; b = i; } } iz.push(b); }
    const visina = (i, left) => { const s = i * T.ds - T.startS; return Math.max(lerp(20, 13, sstep(130, 210, s)), left ? lerp(13, 21, sstep(370, 400, s) * (1 - sstep(470, 500, s))) : 0); };
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
      if (!G.on[tj * G.ntx + ti]) continue;
      const xa = G.x0 + ti * Lt, za = z0 + tj * Lt;
      for (let zz = za; zz < za + Lt - 0.01; zz += SP) for (let xx = xa; xx < xa + Lt - 0.01; xx += SP) {
        const x = xx + (R() - 0.5) * SP * 0.9, z = zz + (R() - 0.5) * SP * 0.9, r1 = R(), r2 = R(), r3 = R(), r4 = R(), hd = vrDist(x, z);
        if (hd > REACH || (hd > DALEC && (low ? (Math.floor(xx / SP) + Math.floor(zz / SP)) & 1 : (Math.floor(xx / SP) | Math.floor(zz / SP)) & 1))) continue;
        const c = vrLC(x, z), wood = c === 1 || c === 2, p = c === 1 ? TR.forest : c === 2 ? TR.forest * 0.25 : c === 0 ? TR.open : c === 3 ? TR.open * 1.2 : 0;
        let young = r1 > p && hd < 50 && c !== 6 && c !== 5 && r1 < p + TR.young * (wood ? 2 : 1);
        if (r1 > p && !young) continue;
        const nn = vrNear(x, z), near = nn.i >= 0; if (near && ((nn.lat < 0 && plaz(0, nn.i, nn.d) > 0.05) || (nn.d < 45 && struga(nn.lat < 0 ? 0 : 1, nn.i, nn.d, 1.6) > 0) || nn.dd < TR.near || (nn.dd < 6 && r2 < 0.3))) continue;
        const d = DREVESA[r3 < 0.58 ? 0 : 1], i = near ? nn.i : iz[zi(z)], hgt = visina(i, near ? nn.lat < 0 : x < T.px[i]) * (0.7 + r4 * 0.6), wid = Math.max(4.6, hgt * (d.w[0] + d.w[1] * r2));
        if (!young && near && nn.dd < TR.near + TR.nearK * wid) young = true;
        if (excluded(x, z) || vrWater(x, z).e > -4) continue;
        const sl = vrSlope(x, z), steep = sl > STEEP; if (steep && (young || !wood || hd > 60 || r1 > p * 0.7 || sl > MAX || onSlopeT(x, z))) continue;
        const y = (young ? tla : vrGround)(x, z), warm = R(), lit = 0.84 + r2 * 0.36;
        if (young) { const cl = [lit * (0.95 + warm * 0.3), lit * 1.05, lit * 0.9]; st.young++; if (r4 < 0.45) drevPraprot(LC.get(x, z), Q, x, y, z, 1.8 + Q() * 2.6, cl); else grm(LC.get(x, z), Q, x, y - 0.1, z, 1.3 + Q() * 1.5, [cl[0] * 0.9, cl[1], cl[2]]); continue; }
        // Sizes and tones as in the real canopy (docs/proge/tapini.md: crowns from 3 to 18 m across, trees from 6 to 31 m high): single giants over the roof, small ones between; pale, yellow-green and bronze crowns among the green. By a hash, so that no other tree moves; the sizes only out of the car's reach
        const ha = rpHash(Math.round(x * 16), Math.round(z * 16)), hb = rpHash(Math.round(z * 16) + 7, Math.round(x * 16)), ton = TONI(hb);
        let w2 = wid, h2 = hgt; if (Math.min(hd, near ? nn.d : 99) > 14.2) { if (ha < 0.13) { w2 = near ? Math.max(wid, Math.min(wid * 1.42, (nn.dd - TR.near) / TR.nearK)) : wid * 1.42; h2 = hgt * 1.28; } else if (ha < 0.42) { w2 = wid * 0.7; h2 = hgt * 0.8; } }
        if (hd < OV[0] && O() < OV[1]) { const f = hd < OV[0] * 0.7 ? 1 : 0.8; oblec(LC.get(x, z), O, x, y, z, 0.024 * w2, h2, h2 * (0.22 + 0.4 * O()) * f, O() < 0.5 ? 1 : low ? 0 : 2, [lit * (0.85 + O() * 0.35), lit, lit * 0.9]);
          for (let k = O() < 0.45 ? 2 : 0; k > 0; k--) { const a = O() * TAU, q = wid * (0.08 + 0.13 * O()), e = q * (0.5 + 0.9 * O()), bx = x + Math.cos(a) * e, bz = z + Math.sin(a) * e; if (vrDist(bx, bz) > 8.5 && vrDist(x + Math.cos(a) * q, z + Math.sin(a) * q) > 8.5) lijana(LC.get(x, z), O, [x + Math.cos(a) * q, y + h2 * 0.7, z + Math.sin(a) * q], [bx, vrGround(bx, bz) - 0.2, bz], mul3([0.35, 0.35, 0.31], lit)); } }
        const far = hd > DALEC ? 1.25 : 1; if (low && hd > DALEC && (hd > 120 || (Math.floor(xx / SP) | Math.floor(zz / SP)) & 1)) continue; if (steep) st.steepTrees++; st.trees++;   // (the lowest quality: thinned as on the others, dalec()'s roof stands there now; here, after the random numbers, so that no tree by the road moves)
        const kr = [x, y - (steep ? Math.max(foot(x, z, d.kind, w2), 0.15 + 0.02 * h2 + Math.min(2.2, 0.5 * (sl - STEEP))) : foot(x, z, d.kind, w2)), z, r1 * 70, w2 * far, h2 * far, krosTon(lit, warm, ton)]; tk[(d === DREVESA[0] ? 0 : 1) + (hd > DALEC ? 2 : 0)].add(...kr); krone[!low && hd > DALEC ? 1 : 0].push(kr);
      }
    }
    const n0 = root.children.length; let n2 = n0; API.ownRnd(() => { tk.forEach((t, k) => { if (k === 2) n2 = root.children.length; t.addTo(root, true); }); lazje(out, root.children.slice(n0), tk); });
    gozdni = low ? [[96, krone[0], root.children.slice(n0)]] : API.LOD.tier === 1 ? [[96, krone[0], root.children.slice(n0, n2)], [192, krone[1], root.children.slice(n2)]] : [];
  }

  /* ---- The bank and the verges (26. 12. 2026) ----
     Beside the road lies a strip of ground of its own, from the road's edge out to 16 m (a falling side) or 27 m (a rising one) from its middle: ten columns at every sample of the road.
     The terrain's 5 m grid cannot follow the road there: it made folds and a flat green shelf. The strip carries a drawn surface: leaves and ferns where it is overgrown, clay with stones and
     roots where the road was cut into the hill. The user's choice B of 24. 12. 2026 (docs/proge/tapini.md): an even bank from the road's edge up to the real terrain, here from 7.5 m to 22.5 m from the
     road's middle; at its foot now a cut in the clay, 0.8-2.2 m, overgrown on a third of the way (a bulldozer built the road; how high its cut is, no source says: an estimate).
     The grid under the strip is moved just below it, before anything reads it; the road, its heights and its barrier's line (js/core.js, which reads no terrain) stay. No triangle of the grid may come
     up through the road: at every metre of it, from barrier to barrier, the raised vertices of the triangle there are held down until it is CLEAR m under the road (or as it was, where it was already higher). */
  const PK = 10, PV = [5, 5.7, 6.5, 7.3, 8.05, 10, 13, 17, 22, 27.5], PN = [5, 5.7, 6.5, 7.4, 8.5, 9.8, 11.2, 12.8, 14.4, 16.4];   // (the columns: m from the road's middle on a rising and on a falling side)
  let bregUp = null, pasO = null, pasH = null, pasC = null;   // (per side, 0 left and 1 right: how much of a bank there is, 0..1; the columns' offsets and heights; the cut's height)
  const zn = (x, k) => { const a = Math.floor(x), f = x - a; return lerp(rpHash(a, k), rpHash(a + 1, k), f * f * (3 - 2 * f)); };   // (value noise along the road, 0..1)
  // the strip's height o m from the road's middle on the side e, at the sample a (a fraction lies between two)
  const pasAt = (e, a, o) => { const i = clamp(Math.floor(a), 0, T.N - 2), O = pasO[e], H = pasH[e];
    const one = (m) => { m *= PK; let k = 1; while (k < PK - 1 && O[m + k] < o) k++; return lerp(H[m + k - 1], H[m + k], clamp((o - O[m + k - 1]) / (O[m + k] - O[m + k - 1]), 0, 1)); };
    return lerp(one(i), one(i + 1), clamp(a - i, 0, 1)); };
  const vzdolz = (i, x, z) => i + ((x - T.px[i]) * T.nz[i] - (z - T.pz[i]) * T.nx[i]) / T.ds;   // (the sample across from the point, i the nearest whole one)
  // the ground as it is drawn: the terrain, and beside the road the strip over it
  const tla = (x, z) => { const g = vrGround(x, z), n = pasH ? vrNear(x, z) : { i: -1 }; if (n.i < 0) return g; const e = n.lat > 0 ? 1 : 0; return n.d < pasO[e][n.i * PK] || n.d > pasO[e][n.i * PK + PK - 1] ? g : Math.max(g, pasAt(e, vzdolz(n.i, x, z), n.d)); };
  function breg() {
    const G = API.VR.G, VRC = API.VRC, CLEAR = 0.1, N = T.N, st = World.ext.tapini.breg = { raised: 0, most: 0, lowered: 0 };
    // how much each side of the road is an uphill one: the real terrain 23 m past its edge, its mean along ~20 m (no knoll on the valley's side)
    const up = [-1, 1].map((sd) => { const a = new Float32Array(N), b = new Float32Array(N);
      for (let i = 0; i < N; i++) { const o = sd * (T.wAt(i) + 23); a[i] = sstep(5, 12, API.vrDem(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]); }
      for (let i = 0; i < N; i++) { let m = 0, c = 0; for (let k = Math.max(0, i - 5); k <= Math.min(N - 1, i + 5); k++) { m += a[k]; c++; } b[i] = m / c; }
      return b; });
    World.ext.tapini.tla = tla;   // (the race day stands on the drawn bank, not on the terrain under it)
    bregUp = up; pasO = []; pasH = []; pasC = [];
    for (const e of [0, 1]) { const sd = e ? 1 : -1, O = new Float32Array(N * PK), Y = new Float32Array(N * PK), H = new Float32Array(N * PK), C = new Float32Array(N), lim = [];
      const X = (i, o) => T.px[i] + T.nx[i] * o * sd, Z = (i, o) => T.pz[i] + T.nz[i] * o * sd;
      for (let i = 0; i < N; i++) { let o = 8; for (; o < 28; o += 0.5) { const n = vrNear(X(i, o), Z(i, o)); if (n.i >= 0 && n.d < o - 0.4) break; } lim.push(o); }   // (inside a bend: only as far as this part of the road is the nearest)
      for (let i = 0; i < N; i++) { const u = up[e][i], b = i * PK, last = Math.min(lerp(PN[PK - 1], PV[PK - 1], u), ...lim.slice(Math.max(0, i - 3), i + 4));
        for (let k = 0; k < PK; k++) { let o = lerp(PN[k], PV[k], u); if (k > 3) o = Math.min(o, lerp(O[b + 3], last, (k - 3) / (PK - 4))); O[b + k] = o;
          const x = X(i, o), z = Z(i, o); Y[b + k] = lerp(vrGround(x, z) - T.hy[i], Math.max(-0.3, lerp(-0.3, API.vrFar(x, z) - T.hy[i], clamp((o - 7.5) / 15, 0, 1))), u); } }
      // the start of a rock's limit (def.rock: its first ten metres come in at 1:2) where no bank stands yet: the bank's end is drawn along it, its foot just inside the limit (K: that foot, m from the
      // road's middle, 0 elsewhere; the columns 4 on move out to it), else the car was held on a line in the open (at 722 to 732 m on the left)
      const K = new Float32Array(N);
      for (const [rs, m0, a] of T.def.rock || []) if (rs === sd) for (let i = 0; i < N; i++) { const f = (i * T.ds - T.startS - m0) / 2.5; if (f < -0.9 || f > 4.4 || a[0] - a[4] < 40) continue;
        const j = Math.floor(clamp(f, 0, 3.999)), L = lerp(a[j], a[j + 1], clamp(f, 0, 4) - j) / 10, b = i * PK, z = O[b + PK - 1]; if (z < L + 4) continue;
        K[i] = L - 0.7; for (let k = 4; k < PK; k++) O[b + k] = k < 7 ? L + [-0.7, 0.1, 1.2][k - 4] : lerp(L + 1.2, z, (k - 6) / (PK - 7)); }
      for (let i = 0; i < N; i++) { const s = i * T.ds, b = i * PK, c = C[i] = up[e][i] * (0.8 + 1.4 * zn(s / 9, 91 + e)) * (1 - sstep(0.52, 0.7, zn(s / 17, 95 + e)));
        for (let k = 0; k < PK; k++) { let m = 0, q = 0; for (let j = Math.max(0, i - 4); j <= Math.min(N - 1, i + 4); j++) { const w = 5 - Math.abs(i - j); m += Y[j * PK + k] * w; q += w; } m /= q;
          if (k > 3) m = Math.max(m, c > 0.05 ? c - 0.3 + 0.2 * (O[b + k] - PV[4]) : -99) + (zn(s / 5.3 + k * 37, 97 + e) - 0.5) * (k < 5 ? 0.2 : 0.55) - (k > 3 ? 0.85 * struga(e, i, O[b + k], 1.7) : 0);
          if (K[i] && k > 4) m = Math.max(m, 0.75 + 0.3 * (O[b + k] - K[i]) + 0.3 * zn(s / 2.3 + k * 11, 99 + e));
          H[b + k] = T.hy[i] + m; } }
      pasO.push(O); pasH.push(H); pasC.push(C); }
    // the grid's vertices beside the road go just under the strip, up or down
    const add = new Map(), at = (i, j) => add.get(j * G.nx + i) || 0;
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) {
      const x = G.x0 + i * VRC, z = G.z0 + j * VRC; if (vrDist(x, z) > 40) continue;
      const n = vrNear(x, z); if (n.i < 0 || n.d < 7.3 || n.d > 28) continue;
      const e = n.lat > 0 ? 1 : 0, u = up[e][n.i], a = (pasAt(e, vzdolz(n.i, x, z), n.d) - 0.12 - API.vrGH(i, j)) * (1 - sstep(lerp(11.5, 20.5, u), lerp(16, 28, u), n.d));
      if (Math.abs(a) > 0.02) add.set(j * G.nx + i, a);
    }
    const tri = (x, z) => { const gx = (x - G.x0) / VRC, gz = (z - G.z0) / VRC, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;   // (the same two triangles of a cell as vrGround: vertices and their shares)
      return u + v <= 1 ? [[i, j, 1 - u - v], [i + 1, j, u], [i, j + 1, v]] : [[i + 1, j + 1, u + v - 1], [i, j + 1, 1 - u], [i + 1, j, 1 - v]]; };
    for (let s = 0; s < (N - 1) * T.ds; s += 0.5) { const q = crAt(s), k = T.idx(s), y = T.hy[k] + T.grade[k] * (s - k * T.ds);
      for (let o = -T.bl[k]; o <= T.br[k] + 0.01; o += 0.5) { const V = tri(q.px + q.nx * o, q.pz + q.nz * o);
        let pos = 0, neg = 0, old = 0; for (const [a, b, c] of V) { const e = c * at(a, b); if (e > 0) pos += e; else neg += e; old += c * API.vrGH(a, b); }
        const room = Math.max(0, y - CLEAR - old); if (pos <= 0 || pos + neg <= room) continue;
        for (const [a, b] of V) { const e = at(a, b); if (e > 0) add.set(b * G.nx + a, e * clamp((room - neg) / pos, 0, 1)); }
      } }
    for (const [k, a] of add) { G.h[k] += a; if (a > 0) { st.raised++; st.most = Math.max(st.most, a); } }
    for (let pass = 0; pass < 4; pass++) for (const e of [0, 1]) for (let i = 0; i < N; i++) for (let o = 6, sd = e ? 1 : -1, z = pasO[e][i * PK + PK - 2]; o <= z; o += 0.5) {   // (what still comes up through the strip goes down)
      const px = T.px[i] + T.nx[i] * o * sd, pz = T.pz[i] + T.nz[i] * o * sd, d = vrGround(px, pz) - pasAt(e, i, o) + lerp(0.35, 0.05, sstep(z - 3, z - 0.5, o)); if (d <= 0) continue;
      const V = tri(px, pz), q = V.reduce((m, v) => m + v[2] * v[2], 0); for (const [a, b, c] of V) G.h[b * G.nx + a] -= d * c / q; st.lowered++; }
    // (between those samples a steep cell's edge still came through as a long thin pole, at 477 m on the left: once more, eight times as dense)
    for (let pass = 0; pass < 3; pass++) for (const e of [0, 1]) for (let i = 0; i < N - 1; i += 0.25) { const q = crAt(i * T.ds), sd = e ? 1 : -1, z = lerp(pasO[e][(i | 0) * PK + PK - 2], pasO[e][((i | 0) + 1) * PK + PK - 2], i % 1); for (let o = 6; o <= z; o += 0.25) {
      const px = q.px + q.nx * o * sd, pz = q.pz + q.nz * o * sd, d = vrGround(px, pz) - pasAt(e, i, o) + 0.02; if (d <= 0) continue;
      const V = tri(px, pz), w = V.reduce((m, v) => m + v[2] * v[2], 0); for (const [a, b, c] of V) G.h[b * G.nx + a] -= d * c / w; st.dense = (st.dense || 0) + 1; } }
  }

  /* The bare ground of the slips and cuttings, 7 m wide and periodic, v up the slope: red-brown clay over weathered slate. A height of its own in metres (rills washed down the slope by the rain, the side ones joining from above; crumbled clods with flat tops and steep sides; here and there the broken edges of the tilted beds, half under the clay), its light from above and the shade in the hollows; on it angular stones of the same slate, gathered in the rills, and thin torn roots. The mean colour stays [0.38, 0.309, 0.228]. */
  const golaE = (N, PX, E, vn) => { const R = rng(50741), W = (v) => ((v % N) + N) % N, M = N * N, H = new Float32Array(M), J = new Float32Array(M), S = new Float32Array(M), T1 = new Float32Array(M);
    const n1 = vn(4, 4, 50642), n2 = vn(13, 13, 50643), n3 = vn(44, 44, 50644), m1 = vn(4, 3, 50744), c1 = vn(5, 3, 50745);
    /* a rill: x gives its middle on the way up, half width w, depth g (0 to 1), t = it thins out to the top */
    const jarek = (x, j0, l, w, g, t) => { for (let k = 0; k < l; k++) { const j = j0 + k, z = t ? Math.sqrt(1 - k / l) : 1, q = w * (0.3 + 0.7 * z) * (0.7 + 0.6 * n2(W(j * 2), W(j0 + 9))), X = x(k, j); for (let i = Math.floor(X - q); i <= X + q; i++) { const d = Math.abs(i + 0.5 - X) / q, o = W(j) * N + W(i); if (d < 1) J[o] = Math.max(J[o], Math.pow(1 - d, 1.25) * g * z); } } };
    for (let m = 0; m < 6; m++) { const x0 = (m + 0.15 + 0.7 * R()) / 6 * N, p = [R() * TAU, R() * TAU, R() * TAU], a = 0.16 + R() * 0.22, g = 0.4 + R() * 0.6, w = (0.13 + 0.2 * g) * PX, f = (j) => x0 + PX * (a * Math.sin(TAU * j / N + p[0]) + 0.1 * Math.sin(2 * TAU * j / N + p[1]) + 0.045 * Math.sin(5 * TAU * j / N + p[2]));
      jarek((k, j) => f(j), 0, N, w, g, 0);
      for (let s = 0; s < 4; s++) { const j0 = (s + R()) / 4 * N | 0, e = R() < 0.5 ? -1 : 1, b = 0.2 + R() * 0.25, l = (0.7 + R() * 1.5) * PX, r = R() * 6; jarek((k) => f(j0) + e * (b * PX * (1 - Math.exp(-k / (0.55 * PX))) + 0.1 * k) + 0.03 * PX * Math.sin(k * 7 / PX + r), j0, l, w * 0.7, g * (0.55 + 0.4 * R()), 1); } }
    const celice = (G) => { const K = []; for (let k = 0; k < G * G; k++) { const a = R() * TAU, p = 0.62 + R() * 0.5; K.push([0.15 + R() * 0.7, 0.15 + R() * 0.7, Math.cos(a) * p, Math.sin(a) * p, 0.5 + R() * 0.5, (R() - 0.5) * 0.5, (R() - 0.5) * 0.5, R(), 0.8 + R() * 0.5]); } return K; };
    /* the clod that covers a point most: its height (0 to 1) and its own tone */
    const q = [0, 0], gruda = (K, G, x, y) => { const m = Math.floor(x), n = Math.floor(y); q[0] = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const k = K[((n + b + G) % G) * G + (m + a + G) % G], u = x - m - a - k[0], v = y - n - b - k[1], s = (u * k[2] + v * k[3]) * 1.5, t = (v * k[2] - u * k[3]) * 1.5 * k[8], d = Math.max(Math.abs(s), Math.abs(t), Math.abs(s + t) * 0.74); if (d < 1) { const h = Math.min(1, (1 - d) * 3.2) * k[4] * (1 + s * k[5] + t * k[6]); if (h > q[0]) { q[0] = h; q[1] = k[7]; } } } };
    /* the beds: uneven thickness, LE = which bed and how deep in it at a height of the tile */
    const G1 = 20, G2 = 47, K1 = celice(G1), K2 = celice(G2), PL = [], LE = new Float32Array(512); let sk = 0; for (let k = 0; k < 14; k++) { PL.push([3 + Math.floor(R() * 7), R(), R(), 0.35 + R() * R() * 2.4]); sk += PL[k][3]; } for (let k = 0, o = 0, z = 0; k < 14; k++) { const e = z + PL[k][3] / sk * 512; for (; o < e && o < 512; o++) LE[o] = k + clamp((o - z) / (e - z), 0, 0.999); z = e; }
    for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o++) { const a = n1(i, j), b = n2(i, j), c = n3(i, j), jar = J[o];
      const pl = sstep(0.6, 0.72, m1(i, j) + (b - 0.5) * 0.34) * sstep(0.16, 0.42, c + (b - 0.5) * 0.6) * (1 - 0.6 * jar), gr = sstep(0.25, 0.6, c1(i, j) + (b - 0.5) * 0.5);
      let h = 0.2 * a + 0.1 * b - 0.14 * jar + 0.03 * c, t = 0.5;
      gruda(K1, G1, i / N * G1 + (c - 0.5) * 0.35, j / N * G1 + (b - 0.5) * 0.35); h += q[0] * 0.06 * (0.12 + 0.88 * gr) * (1 - 0.8 * pl); if (q[0] > 0.1) t = q[1];
      gruda(K2, G2, i / N * G2, j / N * G2); h += q[0] * 0.024 * (0.4 + 0.6 * gr) * (1 - 0.5 * pl); if (q[0] > 0.3) t = t * 0.5 + q[1] * 0.5;
      if (pl > 0) { const y = 4 * j / N + i / N + (a - 0.5) * 0.24 + (b - 0.5) * 0.06 + (c - 0.5) * 0.025, l = LE[((y - Math.floor(y)) * 512) | 0], n = Math.floor(l), f = l - n, P = PL[n], x = i / N * P[0] + P[1] * 7 + (c - 0.5) * 0.12, e = x - Math.floor(x), z = rpHash(((Math.floor(x) % P[0]) + P[0]) % P[0] + 17, n + 5), zi = Math.min(1, f * 4, (1 - f) * 6, e * P[0] * 3, (1 - e) * P[0] * 3); h += pl * (0.055 * z * zi + 0.02 * f); t = lerp(t, 0.3 + 0.4 * P[2] + 0.15 * z, pl); }
      H[o] = h + (R() - 0.5) * 0.006; S[o] = pl; T1[o] = t; }
    const r = Math.max(1, PX / 12 | 0), r2 = r * 3, GL = [0.45, 0.335, 0.22], RD = [0.45, 0.305, 0.185], SV = [0.395, 0.325, 0.25];
    for (let j = 0, o = 0; j < N; j++) { const J0 = j * N, u1 = W(j + 1) * N, d1 = W(j - 1) * N, u = W(j + r) * N, d = W(j - r) * N, u3 = W(j + r2) * N, d3 = W(j - r2) * N;
      for (let i = 0; i < N; i++, o++) { const hv = (H[u1 + i] - H[d1 + i]) * PX / 2, hu = (H[J0 + W(i + 1)] - H[J0 + W(i - 1)]) * PX / 2, lu = (0.8 + 0.5 * hu - 0.62 * hv) / Math.sqrt(1 + hu * hu + hv * hv) / 0.8;
        const hol = (H[u + i] + H[d + i] + H[J0 + W(i + r)] + H[J0 + W(i - r)]) / 4 - H[o], ho3 = (H[u3 + i] + H[d3 + i] + H[J0 + W(i + r2)] + H[J0 + W(i - r2)]) / 4 - H[o], nad = Math.max(0, H[u + i] - H[o] - 0.02) * 2.5;
        const k = clamp(0.32 + 0.7 * lu - 2 * hol - 1.1 * ho3 - nad, 0.5, 1.4) * (0.86 + 0.28 * T1[o]) * (1 - 0.16 * J[o]), a = n1(W(3 * j + i), i), rd = sstep(0.4, 0.8, a + (n2(j, i) - 0.5) * 0.3) * (1 - S[o]), sv = clamp(S[o] * 0.9 + 0.2 * J[o], 0, 1);
        for (let p = 0; p < 3; p++) E[o * 4 + p] = lerp(lerp(GL[p], RD[p], rd), SV[p], sv) * k; E[o * 4 + 3] = 1; } }
    const dot = (cx, cy, r, c, a) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > r) continue; const o = (W(y) * N + W(x)) * 4, t = a * Math.min(1, (r - d) * 1.6 + 0.35); for (let k = 0; k < 3; k++) E[o + k] = lerp(E[o + k], c[k], t); } };
    const korenina = (x, y, a, l, w, n) => { for (let k = 0; k < l; k++) { const e = w * (1 - 0.7 * k / l) + 0.25; dot(x + 0.8, y - 1.2, e * 1.2, [0.14, 0.095, 0.06], 0.35); dot(x, y, e, [0.27, 0.19, 0.125], 0.7); x += Math.cos(a); y += Math.sin(a); a += (R() - 0.5) * 0.42 + Math.cos(a) * -0.01; if (n && R() < 0.035) korenina(x, y, a + (R() - 0.5) * 2, l * 0.4 * (0.5 + R()), w * 0.6, n - 1); } };
    for (let j = 0; j < 7; j++) korenina(R() * N, R() * N, -Math.PI / 2 + (R() - 0.5) * 1.5, (0.4 + R() * 1.1) * PX, (0.008 + R() * 0.012) * PX, 2);
    /* a stone: three pairs of straight sides, a flat top turned to the light more or less, its lower sides dark, clay on its upper edge, a shadow down the slope */
    const kamen = (cx, cy, r) => { const a = R() * Math.PI, p = [0, 1, 2].map((k) => { const t = a + k * (0.9 + R() * 0.3), e = (k ? 0.62 + R() * 0.38 : 0.45 + R() * 0.4) * r; return [Math.cos(t), Math.sin(t), e, e * (0.7 + R() * 0.3)]; }), z = R(), l = 0.72 + R() * 0.45, c = z < 0.35 ? [0.41 * l, 0.315 * l, 0.215 * l] : [0.37 * l, 0.325 * l, 0.265 * l], gu = (R() - 0.5) * 0.5, po = R() * 0.6, q = Math.ceil(r * 1.5);
      const d = (x, y) => { let m = -9; for (const s of p) { const t = x * s[0] + y * s[1]; m = Math.max(m, t > 0 ? t - s[2] : -t - s[3]); } return m; };
      for (let y = -q; y <= q; y++) for (let x = -q; x <= q; x++) { const X = Math.round(cx) + x, Y = Math.round(cy) + y, u = X + 0.5 - cx, v = Y + 0.5 - cy, o = (W(Y) * N + W(X)) * 4, e = d(u, v); if (e < 0.5) { const rob = Math.max(0, 1 + e / (0.22 * r + 0.6)), k = 1 + (u * gu + v * 0.25) / r + rob * clamp((v - 0.5 * u) / r * 1.1, -0.5, 0.25), t = Math.min(1, 0.5 - e) * (0.92 - po * sstep(0.1, 0.7, v / r + (n3(X & N - 1, Y & N - 1) - 0.5))); for (let b = 0; b < 3; b++) E[o + b] = lerp(E[o + b], c[b] * k, t); }
        else { const s = d(u - r * 0.12, v + r * 0.28); if (s < r * 0.2) { const t = 1 - 0.42 * Math.min(1, 0.6 - s / (r * 0.5)); for (let b = 0; b < 3; b++) E[o + b] *= t; } } } };
    for (let j = 0, n = 0; j < 3000 && n < 230; j++) { const x = R() * N, y = R() * N, o = (y | 0) * N + (x | 0); if (R() > 0.05 + 0.5 * J[o] + 0.35 * S[o]) continue; n++; kamen(x, y, (0.018 + 0.13 * Math.pow(R(), 4)) * PX + 0.4); }
    const s = [0, 0, 0], C = [0.38, 0.309, 0.228]; for (let k = 0; k < M * 4; k++) if (k % 4 < 3) s[k % 4] += E[k] / M; for (let k = 0; k < M * 4; k++) if (k % 4 < 3) E[k] = Math.min(1, E[k] * C[k % 4] / s[k % 4]); };
  /* The strip's two pictures, 6 m wide and periodic: the overgrown ground (the plants' own picture from above, tuft over tuft on dark litter; its alpha says how high the leaves stand, so that the
     clay shows between them first) and the bare clay (golaE). */
  /* Where the undergrowth's picture lies on the banks and between the trees (1. 1. 2027; before that it lay along the slope and was seen drawn out some three to one). Its plants stand upright on the screen only where it is laid out
     as the camera behind the car sees it, and that camera looks at the road's edge almost straight ahead, at the bank's outer end 45 degrees to the side. So every 16 m (8 samples) of road each bank (e: 1 right, 0 left) has a patch of its own: a place in
     its picture is the angle, across and up, at which the camera sees it when the car is 3 m before the patch's middle, times the distance 13 m off the road. Even and odd patches overlap: a place shows the one whose middle is nearer, at
     the joint the taller of the two plants (basMat). krpi: a point's place in the even and in the odd patch of the stretch f (kr8 rounded down) and the even one's share. */
  const KRP = new Map(), kr8 = s => s / (8 * T.ds);
  function krpa(n, e) { let k = KRP.get(n * 2 + e); if (k) return k; const s = n * 8 * T.ds - 3, i = clamp(Math.round(s / T.ds), 1, T.N - 2), d = nrm([T.px[i + 1] - T.px[i - 1], 0, T.pz[i + 1] - T.pz[i - 1]]), b = s - i * T.ds - 25.4, h = Math.hypot(28.4, 13);
    KRP.set(n * 2 + e, k = [T.px[i] + d[0] * b, T.hy[i] + 24.7, T.pz[i] + d[2] * b, d[0], d[2], h / TLA, Math.hypot(h, 21) / (2.5 * TLA), rpHash(n * 5 + 17, e * 3 + 401), rpHash(n * 7 + 29, e * 5 + 733)]); return k; }
  const krpi = (x, y, z, s, e, f) => { const a = f + Math.abs(f % 2), o = []; for (const n of [a, 2 * f + 1 - a]) { const k = krpa(n, e), dx = x - k[0], dz = z - k[2]; o.push(k[5] * Math.atan2(dz * k[3] - dx * k[4], dx * k[3] + dz * k[4]) + k[7], k[6] * Math.atan2(y - k[1], Math.hypot(dx, dz)) + k[8]); }
    o.push(clamp(1 - Math.abs(kr8(s) - a), 0, 1)); return o; };
  const tlaT = {}, TLA = 7;   // (TLA: metres across the undergrowth's picture; twice that up it)
  function tlaSliki(low) {
    if (tlaT[+low]) return tlaT[+low];
    const N = low ? 256 : 512, M = 2 * N, PX = N / TLA, src = listje(low).mipmaps, R = rng(50641);
    const vn = (cu, cv, seed, H = N) => { const q = rng(seed), g = new Float32Array(cu * cv); for (let k = 0; k < g.length; k++) g[k] = q();
      return (i, j) => { const a = i / N * cu, b = j / H * cv, m = a | 0, n = b | 0, fu = a - m, fv = b - n, u = fu * fu * (3 - 2 * fu), v = fv * fv * (3 - 2 * fv), m1 = (m + 1) % cu, n1 = (n + 1) % cv; return lerp(lerp(g[n * cu + m], g[n * cu + m1], u), lerp(g[n1 * cu + m], g[n1 * cu + m1], u), v); }; };
    const F = new Float32Array(N * M * 4), E = new Float32Array(N * N * 4), n3 = vn(44, 44, 50644), W = (v) => ((v % N) + N) % N;
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const o = (j * N + i) * 4, c = n3(i, j % N), l = 0.5 + c * 0.5; F[o] = 0.075 * l; F[o + 1] = 0.068 * l; F[o + 2] = 0.04 * l; F[o + 3] = 0.12 + 0.2 * c; }
    golaE(N, PX, E, vn);
    /* One plant, as the camera behind the car sees it: its foot at (x, y), w points wide, h high, leaning by a; q: turned over; ton: its colour; z: how high its leaves stand in the strip's mask. Its foot is in the shade, its top in the light, and it darkens a little what stands close behind it. */
    const rast = (part, x, y, w, h, a, q, ton, z) => { const p = LP[part]; let c = 0; while (c < src.length - 1 && p[2] / 1024 * src[c].width > w * 1.5) c++;
      const D = src[c].data, L = src[c].width, K = L / 1024, x1 = p[0] * K, y1 = p[1] * K, wu = p[2] * K, wv = p[3] * K, ca = Math.cos(a), sa = Math.sin(a), r = w * 0.56 + h * Math.abs(sa);
      for (let j = Math.max(0, Math.floor(y - w * 0.1)); j < Math.min(M, y + h * 1.12); j++) for (let i = Math.floor(x - r); i <= x + r; i++) { const dx = i + 0.5 - x, dy = j + 0.5 - y; let u = (dx * ca + dy * sa) / w + 0.5; const v = (dy * ca - dx * sa) / h, o = (j * N + W(i)) * 4; if (q) u = 1 - u;
        let t = 0, m = 0; if (u > 0.01 && u < 0.99 && v > 0.01 && v < 0.99) { m = (((y1 + v * wv) | 0) * L + ((x1 + u * wu) | 0)) * 4; t = clamp((D[m + 3] / 255 - 0.3) * 2.5, 0, 1); }
        if (t < 1) { const e = ((u - 0.5) / 0.56) ** 2 + ((v - 0.5) / 0.62) ** 2; if (e < 1) { const g = 1 - 0.36 * (1 - e) * (1 - t); F[o] *= g; F[o + 1] *= g; F[o + 2] *= g; } if (!t) continue; }
        const l = (0.47 + 0.43 * sstep(0, 0.8, v)) / 255; for (let k = 0; k < 3; k++) F[o + k] += (D[m + k] * ton[k] * l - F[o + k]) * t; F[o + 3] += (z - F[o + 3]) * t; } };
    // (1. 1. 2027: whole plants upright one before the other, in drifts of a kind: shrubs' mounds, herbs, big leaves, ferns, grass; before that their tufts lay turned every way on a picture that the slope then drew out, and the bank looked smeared)
    const KAJ = [['krA', 0.09, 1.1, 1.1, 1.05], ['krB', 0.08, 1.0, 1.0, 1.05], ['zel', 0.22, 0.7, 0.8, 0.9], ['list', 0.2, 0.7, 0.6, 1.1], ['prap', 0.18, 1.1, 0.8, 0.62], ['trava', 0.12, 0.7, 0.5, 1.05], ['vis', 0.11, 0.8, 0.6, 1.05]];   // (part, share, least width and how much more in metres, height to width)
    const zan = KAJ.map((_, k) => vn(5, 10, 50651 + k, M)), b1 = vn(3, 6, 50661, M), b2 = vn(9, 18, 50662, M), V = [], GX = 12, GY = 28;
    for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) { const x = (i + (j % 2) * 0.5 + R() * 0.9) / GX * N % N, y = (j + R() * 0.9) / GY * M; let s = 0; const g = KAJ.map((q, k) => { const w = q[1] * Math.exp(5 * zan[k](x, y)); s += w; return w; }); let p = R() * s, k = 0; while (k < KAJ.length - 1 && (p -= g[k]) > 0) k++;
      const q = KAJ[k], w = (q[2] + q[3] * Math.pow(R(), 1.6)) * PX, c = b1(x, y), d = b2(x, y), l = (1.22 + 0.32 * c + 0.3 * d) * (0.88 + R() * 0.24), t = (c - 0.5) * 0.3 + (R() - 0.5) * 0.2; V.push([y, q[0], x, w, w * q[4] * (0.9 + R() * 0.25), (R() - 0.5) * 0.5, R() < 0.5, [l * (1 + t * 0.6), l, l * (1 - Math.max(t * 0.7, -t * 0.3))], k > 1 ? 0.6 + 0.4 * R() : 0.5 + 0.4 * R()]); }
    for (let j = 29; j >= 0; j--) for (let i = 0; i < 9; i++) { const x = (i + R()) / 9 * N, y = (j + R() * 0.8) / 30 * M, w = (0.9 + R() * 0.5) * PX, l = 0.68 + R() * 0.36; for (const d of y + w > M ? [0, M] : [0]) rast(R() < 0.7 ? 'zel' : 'prap', x, y - d, w, w * 0.75, (R() - 0.5) * 0.7, R() < 0.5, [l, l, l * 0.9], 0.34); }   // (the low growth in the shade between them)
    V.sort((a, b) => b[0] - a[0]); for (const d of [0, M]) for (const v of V) if (!d || v[0] + v[4] * 1.12 > M) rast(v[1], v[2], v[0] - d, ...v.slice(3));   // (from the farthest to the nearest; those that reach over the picture's upper edge once more at its lower one)
    const mean = [0, 0, 0], tex = (Q) => { const H = Q.length / N / 4, D = new Uint8Array(Q.length); for (let k = 0; k < D.length; k++) D[k] = clamp(Math.round(Q[k] * 255), 0, 255);
      const t = new THREE.DataTexture(D, N, H, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mip(); t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; };
    for (let k = 0; k < F.length; k += 4) for (let q = 0; q < 3; q++) mean[q] += F[k + q] / (N * M);
    return (tlaT[+low] = API.ownRnd(() => { const t = { F: tex(F), E: tex(E), mean }; t.F.avgCol = mean; return t; }));
  }

  /* The strip's material: the overgrown picture over the bare one; the vertices' aGoz says how much is overgrown (a number of its own: the colour stays a plain rgb, as the shared shaders over the ground read it), the leaves' height in the picture where the clay shows first. */
  function basMat(low) {
    const q = tlaSliki(low), m = new THREE.MeshLambertMaterial({ map: q.F, vertexColors: true }); m.userData.wet = true;
    m.onBeforeCompile = (sh) => { sh.uniforms.tG = { value: q.E };
      sh.vertexShader = 'attribute float aGoz;\nattribute vec2 aGol;\nattribute vec3 aKr;\nvarying float vGoz;\nvarying vec2 vGol;\nvarying vec3 vKr;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvGoz = aGoz; vGol = aGol; vKr = aKr;');   // (ahead of the lines that place the points: those stay three.js's own, so js/perf-mesta.js draws only the part in view)
      sh.fragmentShader = 'uniform sampler2D tG;\nvarying float vGoz;\nvarying vec2 vGol;\nvarying vec3 vKr;\n' + sh.fragmentShader
        .replace('#include <map_fragment>', 'vec4 zF = mapTexelToLinear(texture2D(map, vUv)), zD = mapTexelToLinear(texture2D(map, vKr.xy)), zG = texture2D(tG, vGol); zF = mix(zD, zF, smoothstep(-0.1, 0.1, (vKr.z - 0.5) * 2.2 + zF.a - zD.a)); float zx = vGoz + (zF.a - 0.5) * 0.9, zk = smoothstep(0.38, 0.62, zx); zG.rgb *= 1.0 - 0.45 * smoothstep(0.1, 0.4, zx); diffuseColor.rgb *= mix(zG.rgb, zF.rgb, zk);')
        .replace('#include <color_fragment>', 'diffuseColor.rgb *= mix(vec3(dot(vColor.rgb, vec3(0.3333))), vColor.rgb, zk);'); sh.fragmentShader = vzorec(senca5(sh.fragmentShader), SRED.breg); };
    return sonce(m, { get uCar() { return avto.uCar; } }, { dno: 0.26, nebo: [1.4, 1.31, 1.07], kljuc: 'breg' + (low ? 1 : 0) });
  }
  // the tone of the drawn undergrowth away from the road: in patches, on open land the paler, yellower green of tall grass
  const odten = (x, z) => { const l = 0.74 + 0.26 * (zn(x / 11, 63) + zn(z / 9, 64)), f = sstep(0.15, 0.6, vrLCf(x, z, 1) + vrLCf(x, z, 2)), c = zapTon(x, z); return [lerp(1.3, 1, f) * l * c[0], lerp(1.2, 1, f) * l * c[1], lerp(0.8, 1, f) * l * c[2]]; };
  /* The undergrowth's patches by kind (1. 1. 2027): 0 tall grass, 1 ferns, 2 a shrub thicket, 3 low herbs, each a few metres across; the plants (podrast) and the ground's tone under them read the same map. */
  const sum2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => rpHash(p + 7919, q - 10473); return lerp(lerp(h(i, j), h(i + 1, j), a), lerp(h(i, j + 1), h(i + 1, j + 1), a), b); };
  const ZAP = [-0.04, 0.03, 0.05, -0.02], ZTON = [[1.2, 1.16, 1.14], [0.96, 1, 0.96], [0.86, 0.86, 0.76], [1.07, 1.08, 1.02]];
  const zapM = (x, z, i) => sum2(x / 9.5 + 61 * i + 7, z / 9.5 + 37 * i) + 0.35 * sum2(x / 3.1 + 17 * i, z / 3.1 + 90) + ZAP[i];
  const zaplata = (x, z) => { let k = 0, m = -9; for (let i = 0; i < 4; i++) { const v = zapM(x, z, i); if (v > m) { m = v; k = i; } } return k; };
  const zapTon = (x, z) => { const c = [0, 0, 0]; let s = 0; for (let i = 0; i < 4; i++) { const w = Math.exp(9 * zapM(x, z, i)); s += w; for (let k = 0; k < 3; k++) c[k] += w * ZTON[i][k]; } const q = (0.8 + 0.4 * sum2(x / 5 + 211, z / 5)) / s; return mul3(c, q); };
  // the strip itself: both sides in one mesh per ~120 m, over the shared builder's verge (its thin dark ditch line is under it)
  function usek(ctx, onSlope, bareF) {
    const { vergeY, root } = ctx, low = API.LOD.tier === 0, mat = basMat(low), N = T.N, ROW = 60, STEP = low ? 2 : 1, st = World.ext.tapini.pas = { tris: 0, meshes: 0 };
    const X = (e, i, k) => { const o = pasO[e][i * PK + k] * (e ? 1 : -1); return [T.px[i] + T.nx[i] * o, pasH[e][i * PK + k], T.pz[i] + T.nz[i] * o]; };
    for (const e of [0, 1]) for (let i = 0; i < N; i++) { const sd = e ? 1 : -1, b = i * PK, O = pasO[e], H = pasH[e];
      H[b] = vergeY(i, sd, O[b]) + 0.03; H[b + 1] = vergeY(i, sd, O[b + 1]) + 0.05; H[b + 2] = Math.max(vergeY(i, sd, 6.65) + 0.1, T.hy[i] - 0.26); H[b + 3] = Math.max(H[b + 3], vergeY(i, sd, 7.3) + 0.06);
      const p = X(e, i, PK - 1); H[b + PK - 1] = vrGround(p[0], p[2]) - 0.4; }
    for (let r0 = 0; r0 < N - 1; r0 += ROW) { const P = [], Q = [], U = [], V = [], D = [], C = [], A = [], I = [], rows = []; for (let i = r0, z = Math.min(N - 1, r0 + ROW); i <= z; i += STEP) { if (i > r0 && i % 8 === 0) rows.push([i, i / 8 - 1]); if (i < z || i % 8) rows.push([i, Math.floor(i / 8)]); }   // (a row at a patch's middle stands there twice: see krpi)
      for (const e of [0, 1]) { const sd = e ? 1 : -1, b0 = P.length / 3;
        for (const [i, kf] of rows) { const s = i * T.ds, cs = clamp(pasC[e][i] / 0.6, 0, 1); let arc = 0, pre = null;
          for (let k = 0; k < PK; k++) { const p = X(e, i, k), a = X(e, Math.max(0, i - 1), k), b = X(e, Math.min(N - 1, i + 1), k), c = X(e, i, Math.max(0, k - 1)), d = X(e, i, Math.min(PK - 1, k + 1));
            const t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [(d[0] - c[0]) * sd, (d[1] - c[1]) * sd, (d[2] - c[2]) * sd]; let n = nrm([w[1] * t[2] - w[2] * t[1], w[2] * t[0] - w[0] * t[2], w[0] * t[1] - w[1] * t[0]]); if (n[1] < 0) n = mul3(n, -1);
            if (k < PK - 2) n = nrm([n[0] * 0.6, n[1] * 0.6 + 0.45, n[2] * 0.6]);
            if (pre) arc += Math.hypot(p[0] - pre[0], p[1] - pre[1], p[2] - pre[2]); pre = p;
            const z1 = zn(s / 4.7 + k * 13, 61 + e), z2 = zn(s / 11 + k * 7, 63 + e), f = bareF && e === 0 && k > 3 ? onSlope(p[0], p[2]) : 0;
            let al = k === 0 ? 0.3 + 0.35 * z1 : k === 1 ? 0.42 + 0.4 * z1 : k === 2 ? 0.5 + 0.35 * z1 - 0.34 * cs : k === 3 ? lerp(0.92, 0.02 + 0.16 * z1, cs) : k === 4 ? lerp(0.95, 0.12 + 0.34 * z1, cs) : 1 - 0.3 * z1; if (f > 0) al = lerp(al, clamp(0.5 - 2.5 * bareF(p[0], p[2]), 0, 1), f);
            const pl = k > 2 ? plaz(e, i, pasO[e][i * PK + k]) : 0; if (pl > 0) al = lerp(al, 0.04, pl); const vo = struga(e, i, pasO[e][i * PK + k]); al = lerp(al, 0, vo);
            const l = (0.84 + 0.32 * z2) * lerp(1, 0.72 + 0.75 * zn(s / 2.1 + k * 5, 88), pl) * lerp(1, 0.5, vo), g = k > PK - 3 ? odten(p[0], p[2]) : null, zt = k > 3 && !g ? zapTon(p[0], p[2]) : null;   // (zt: the clay's own shade is their mean, see basMat)
            P.push(p[0], p[1], p[2]); Q.push(n[0], n[1], n[2]); const kr = krpi(p[0], p[1], p[2], s, e, kf); U.push(kr[0], kr[1]); D.push(kr[2], kr[3], kr[4]); V.push(s / 7, arc / 7); for (let j = 0; j < 3; j++) C.push(g ? g[j] : zt ? l * lerp(1, zt[j], k > 4 ? 1 : 0.5) : l); A.push(al); } }
        for (let r = 0; r + 1 < rows.length; r++) if (rows[r][0] < rows[r + 1][0]) for (let k = 0; k + 1 < PK; k++) { const a = b0 + r * PK + k, c = a + PK; if (e) I.push(a, a + 1, c, a + 1, c + 1, c); else I.push(a, c, a + 1, a + 1, c, c + 1); } }
      const g = new THREE.BufferGeometry(), at = (n, v, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(v), k));
      at('position', P, 3); at('normal', Q, 3); at('uv', U, 2); at('aGol', V, 2); at('aKr', D, 3); at('color', C, 3); at('aGoz', A, 1); g.attributes.color.noSeason = true; g.setIndex(I); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, mat); m.name = 'tapini-breg'; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); st.tris += I.length / 3; st.meshes++; }
  }

  /* ---- The undergrowth (26. 12. 2026) ----
     The user's choice 1 (dense undergrowth and ferns down to the road) and 3 (the half-overgrown slope), now of cards with drawn leaves (`listje`) in place of single-coloured facets: every card
     turns to the car that comes and leans back, a fern is its crown seen from above and one frond card. Low tufts and herbs at the road's edge, ferns and shrubs from 6 m, larger ones and
     tree ferns past 9 m; on open ground tall grass. Species: ferns are in the sources; tall grass (Imperata, Saccharum) and big-leaved shrubs (Piper) are only known from the region (an assumption). */
  const kri = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], vs = (a, i, b, j) => [a[0] * i + b[0] * j, a[1] * i + b[1] * j, a[2] * i + b[2] * j], GOR = [0, 1, 0];
  // a picture on a four-cornered card: the middle of its foot, half its width and its height as vectors
  const stirk = (g, P, W, U, k, m, N, lo, hi) => { const l = m ? 1 : 0, r = 1 - l, a = vs(P, 1, W, -1), b = vs(P, 1, W, 1), c = vs(b, 1, U, 1), d = vs(a, 1, U, 1), A = luv(k, l, 0), C = luv(k, r, 1);
    g.triN(a, b, c, N, N, N, lo, lo, hi, A, luv(k, r, 0), C); g.triN(a, c, d, N, N, N, lo, hi, hi, A, C, luv(k, l, 1)); };
  // P the foot on a ground with the normal n, hw half the width, h the height, f the level direction it faces, lean how far it leans back
  const karta = (g, R, P, k, hw, h, f, lean, n, c) => { const G = nrm(vs(n, 0.7, GOR, 0.7)), W = nrm(kri(G, f)), q = kri(W, G);
    stirk(g, P, mul3(W, hw), vs(G, Math.cos(lean) * h, q, -Math.sin(lean) * h), k, R() < 0.5, nrm([n[0] * 0.3 + f[0] * 0.15, n[1] * 0.3 + 0.8, n[2] * 0.3 + f[2] * 0.15]), mul3(c, 0.62), mul3(c, 1.1)); };
  const obrni = (f, a) => [f[0] * Math.cos(a) - f[2] * Math.sin(a), 0, f[0] * Math.sin(a) + f[2] * Math.cos(a)];
  // a fern's crown from above, C its middle, L half the width, N the normal there: two faces hang to the sides of a ridge through two corners of the picture, so the fronds take light and shade like an umbrella
  const KOTI = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  const deznik = (g, C, X, Y, G, L, N, c) => { const o = KOTI.map((q, i) => { const s = i % 2; return { p: vs(vs(vs(C, 1, X, q[0] * L), 1, Y, q[1] * L), 1, G, (s ? -0.46 : 0.1) * L), n: s ? nrm(vs(vs(N, 1, X, q[0] * 0.5), 1, Y, q[1] * 0.5)) : N, u: luv('roza', (q[0] + 1) / 2, (q[1] + 1) / 2), c: mul3(c, s ? 0.92 : 1.08) }; });
    for (const [a, b, d] of [[o[0], o[1], o[2]], [o[0], o[2], o[3]]]) g.triN(a.p, b.p, d.p, a.n, b.n, d.n, a.c, b.c, d.c, a.u, b.u, d.u); };
  const praprot = (g, R, P, L, f, n, c) => { const h = rpHash(Math.round(P[0] * 8) + 91, Math.round(P[2] * 8)), t = rpHash(Math.round(P[2] * 8) + 17, Math.round(P[0] * 8)), s = 0.68 + 0.38 * t, ton = [c[0] * s * (0.9 + 0.24 * h), c[1] * s, c[2] * s * (1.08 - 0.2 * h)], G = nrm(vs(n, 0.7, GOR, 0.7)), m = nrm(vs(G, 1, f, 0.2 + R() * 0.15)), a = R() * TAU, W = nrm(kri(m, f)), V = kri(m, W), X = vs(W, Math.cos(a), V, Math.sin(a)), Y = vs(V, Math.cos(a), W, -Math.sin(a));
    karta(g, R, P, 'prap', L, L * 0.95, f, 0.3, n, mul3(c, 0.92)); deznik(g, vs(P, 1, G, 0.3 * L), X, Y, G, L * (0.72 + 0.46 * h), nrm(vs(n, 0.35, GOR, 0.85)), ton); };
  const grmic = (g, R, P, h, f, n, c) => { const a = 0.55 + R() * 0.35; karta(g, R, P, 'list', h * 0.56, h, obrni(f, a), 0.22, n, c); karta(g, R, P, 'list', h * 0.5, h * 0.9, obrni(f, -a), 0.3, n, mul3(c, 0.9)); };
  // a wild banana: a green false stem, long torn leaves that rise and bend over; h its height without them
  const banana = (g, R, P, h, c) => { const T0 = [P[0] + (R() - 0.5) * 0.3 * h, P[1] + h, P[2] + (R() - 0.5) * 0.3 * h], n = 7, a0 = R() * TAU; deblo(g, R, [P[0], P[1] - 0.2, P[2]], 0.15, T0, 0.08, 3, [0.62 * c[0], 0.72 * c[1], 0.4 * c[2]]);
    for (let k = 0; k < n; k++) { const a = a0 + k * 2.4, f = [Math.cos(a), 0, Math.sin(a)], W = [-f[2], 0, f[0]], L = h * (0.78 + R() * 0.3) * (k < 6 ? 1 : 0.8), hw = L * (0.118 + R() * 0.026) * (k ? 1 : 0.6), r = k < 2 ? 0 : R(), s = 0.84 + r * 0.28, y = k > 5 ? [1.16, 0.64, 0.8] : k > 4 ? [1.1, 0.92, 0.7] : k < 2 ? [1.16, 1.14, 0.95] : [s, s, s], l = [c[0] * y[0], c[1] * y[1], c[2] * y[2]]; let el = k < 2 ? 1.42 - k * 0.2 : (k > 5 ? -0.75 : k > 4 ? 0.55 : 1.0) - R() * 0.35, A = T0;
      // (by age: the newest leaf still half rolled and upright, then those arching over, an old one hanging and yellowed, a dead brown one along the stem; lit by the way each third of it lies, its two halves a little apart)
      for (let j = 0; j < 3; j++) { const d = vs(f, Math.cos(el), GOR, Math.sin(el)), B = vs(A, 1, d, L / 3), m = [-f[0] * Math.sin(el), Math.cos(el) + 0.45, -f[2] * Math.sin(el)], N = nrm(vs(m, 1, W, -0.4)), O = nrm(vs(m, 1, W, 0.4)), v0 = j / 3, v1 = (j + 1) / 3, q = [vs(A, 1, W, -hw), vs(A, 1, W, hw), vs(B, 1, W, hw), vs(B, 1, W, -hw)];
        g.triN(q[0], q[1], q[2], N, O, O, l, l, l, luv('ban', 0, v0), luv('ban', 1, v0), luv('ban', 1, v1)); g.triN(q[0], q[2], q[3], N, O, N, l, l, l, luv('ban', 0, v0), luv('ban', 1, v1), luv('ban', 0, v1)); A = B; el -= k ? 0.34 + 0.07 * k : 0.1; } } };
  /* Fresh slips on the bank over the road (27. 12. 2026): after rain the soil and the trees on it slide down onto this road (The National, docs/proge/tapini.md; where, how many and how big here: an assumption).
     A tongue of bare clay from the bank's foot to 24 m from the road's middle, half as wide at its head; on it and at its foot, past the barrier, lumps of clay, stones and a trunk. [metres after the start, half its width] */
  const PLAZ = [[108, 6.5], [337, 8], [690, 6]];
  const plaz = (e, i, o) => { if (e || !bregUp) return 0; const s = i * T.ds - T.startS; let m = 0; for (const [c, w] of PLAZ) { const d = Math.abs(s - c + (o - 6) * 0.12); if (d > w + 4) continue; const h = w * lerp(1, 0.45, clamp((o - 6) / 18, 0, 1)) + 5 * (zn(o / 2.3 + c, s > c ? 84 : 85) - 0.5); m = Math.max(m, sstep(h + 0.7, h - 0.7, d) * (1 - sstep(22, 25, o + 2 * zn(s / 2, 86)))); } return m * sstep(0.2, 0.5, bregUp[0][clamp(Math.round(i), 0, T.N - 1)]); };
  /* Two streams over the road (28. 12. 2026, the character of the place). Where: the flow of water over the elevation model (GLO-30, each 16 m cell to its lowest neighbour) crosses the road's slope at 97 m
     (1.9 ha above it) and at 605 m (5.6 ha). That such a road has no culvert and the water runs over it: rivers and slips cut this road (docs/proge/tapini.md); the streams' width and look: an assumption.
     Drawn only: the road's height and grip stay. [metres after the start, half the wet bed's width] */
  const POTOKI = [[96, 1.15], [604, 1.6]];
  const osP = (c) => 2 * Math.round((c + T.startS) / T.ds / 2);   // (its sample: an even one, so that NIZKA's half as dense strip has it too)
  const vij = (c, o) => (zn(o / 5 + c, 121) - 0.5) * 1.3 * sstep(6, 11, Math.abs(o));   // (how far along the road the bed wanders, o m from the middle, left negative)
  const struga = (e, i, o, k = 1) => { let m = 0; for (const [c, w] of POTOKI) { const d = Math.abs((i - osP(c)) * T.ds - vij(c, e ? o : -o)); if (d < w * 3 * k) m = Math.max(m, 1 - sstep(w * 0.8 * k, w * 1.9 * k, d)); } return m; };
  function kepe(LC) {   // the lumps, the stones and the trunks of the slips
    const R = rng(50671), Q = rng(50673), st = World.ext.tapini.stats, VEL = API.LOD.tier === 0 ? 0.24 : 0.19; st.slipStones = 0;
    /* (1. 1. 2027: five faces to a low point looked like flat plates from above, blocks with standing sides and a worn top like tins, round clods like eggs) a stone is a slab of slate: uneven corners, flat on top along its beds, thin and broken at
       the sides; it lies on the slope as it slid, half in the clay, which has stained it, and a large one has lost a part of its upper beds. A clod is a few crumbs of clay grown together, each face turned its own way. Both are dark at the foot. */
    const raz = (M, a0) => { const X = nrm(kri(M, [Math.cos(a0), 0.3, Math.sin(a0)])), Z = kri(M, X); return (C, a, q, h, e = 1) => vs(vs(C, 1, M, h), 1, vs(X, Math.cos(a) * q, Z, Math.sin(a) * q * e), 1); };   // (a point over the plane that stands on M)
    const ploskev = (a, b, c, C) => { const m = nrm(kri(vs(b, 1, a, -1), vs(c, 1, a, -1))); return m[0] * (a[0] + b[0] + c[0] - 3 * C[0]) + m[1] * (a[1] + b[1] + c[1] - 3 * C[1]) + m[2] * (a[2] + b[2] + c[2] - 3 * C[2]) < 0 ? mul3(m, -1) : m; };
    const plosca = (g, C, M, r, h, c, n, a0) => { const t = raz(M, a0), e = 0.58 + 0.34 * Q(), u0 = Q() * 0.5, v0 = Q() * 0.45, J = [], gl = vs(C, 1, M, -0.3 * r), nog = mul3(c, 0.34);
      for (let j = 0; j < n; j++) { const a = (j + 0.8 * (Q() - 0.5)) / n * TAU, q = r * (0.78 + 0.5 * Q()); J.push([t(C, a, q * 1.06, -0.45 * r, e), t(C, a, q, h * (0.82 + 0.36 * Q()), e), [clamp(0.5 + Math.cos(a) * q * 0.45, 0.03, 0.97), clamp(0.5 + Math.sin(a) * q * 0.8, 0.05, 0.95)]]); }
      for (let j = 0; j < n; j++) { const [a, d] = J[j], [b, f] = J[(j + 1) % n], m = ploskev(a, b, f, gl), k = mul3(c, 0.6 + 0.3 * Q()), l = Math.min(0.48, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 0.5), w = (x, y) => luv('skr', u0 + x * l, v0 + y); g.triN(a, b, f, m, m, m, nog, nog, k, w(0, 0), w(1, 0), w(1, 0.5)); g.triN(a, f, d, m, m, m, nog, k, k, w(0, 0), w(1, 0.5), w(0, 0.5)); }
      for (let j = 1; j < n - 1; j++) { const [a, b, d] = [J[0], J[j], J[j + 1]], m = nrm(vs(M, 1, ploskev(a[1], b[1], d[1], gl), 1)), k = mul3(c, 0.98 + 0.16 * Q()); g.triN(a[1], b[1], d[1], m, m, m, k, k, k, luv('gol', ...a[2]), luv('gol', ...b[2]), luv('gol', ...d[2])); } };
    const gruda = (g, C, M, r, c, n, a0) => { const t = raz(M, a0), J = [], V = t(C, a0, r * 0.3 * Q(), r * (0.5 + 0.25 * Q())), gl = vs(C, 1, M, -0.2 * r), nog = mul3(c, 0.36), u0 = 0.2 + 0.6 * Q();
      for (let j = 0; j < n; j++) { const a = (j + 0.85 * (Q() - 0.5)) / n * TAU, q = r * (0.78 + 0.5 * Q()); J.push([t(C, a, q * 1.04, -0.35 * r), t(C, a + 0.3 * (Q() - 0.5), q * (0.5 + 0.36 * Q()), r * (0.26 + 0.42 * Q()))]); }
      const tri = (a, b, d, ca, cb, cd) => { const m = ploskev(a, b, d, gl), o = (p) => nrm(vs(m, 1, nrm(vs(p, 1, gl, -1)), 0.55)), k = 0.74 + 0.42 * Q(), w = (p) => luv('gol', clamp(u0 + (p[0] - C[0]) * 0.4, 0.03, 0.97), clamp(0.5 + (p[2] - C[2] + (p[1] - C[1]) * 0.6) * 0.9, 0.05, 0.95)); g.triN(a, b, d, o(a), o(b), o(d), mul3(ca, k), mul3(cb, k), mul3(cd, k), w(a), w(b), w(d)); };
      for (let j = 0; j < n; j++) { const [a, d] = J[j], [b, f] = J[(j + 1) % n]; tri(a, b, f, nog, nog, c); tri(a, f, d, nog, c, c); tri(d, f, V, c, c, mul3(c, 1.1)); } };
    const blok = (g, P, r, c, sto, a0, N) => { const M = nrm(vs(N, 1, [Q() - 0.5, Q() - 0.5, Q() - 0.5], sto ? 0.8 : 0.3)), t = raz(M, a0);
      if (sto) { const h = r * (0.2 + 0.32 * Q()); plosca(g, P, M, r * 1.1, h, c, r < 0.26 ? 4 : 5 + (Q() < 0.5 ? 1 : 0), a0); if (r > 0.3) plosca(g, t(P, Q() * TAU, r * 0.26, h * 0.9), M, r * 0.72, h * (0.3 + 0.4 * Q()), mul3(c, 1.06), 5, a0 + 1); }
      else for (let m = 0, k = r > 0.32 ? 4 : 3; m < k; m++) gruda(g, t(P, m * TAU / (k - 1), m ? r * (0.6 + 0.25 * Q()) : 0, 0), M, m ? r * (0.34 + 0.24 * Q()) : r * 0.8, mul3(c, 0.9 + 0.2 * Q()), m ? 5 : 6, a0 + m); };
    const kepa = (g, P, r, c, sto, N) => { const a0 = R() * TAU, V = [], up = [P[0] + (R() - 0.5) * r * 0.5, P[1] + r * (0.55 + R() * 0.35), P[2] + (R() - 0.5) * r * 0.5], uv = luv('gol', 0.1 + R() * 0.8, 0.15 + R() * 0.7), k2 = mul3(c, 0.5); for (let j = 0; j < 5; j++) { const a = a0 + j / 5 * TAU, q = r * (0.75 + R() * 0.5); V.push([P[0] + Math.cos(a) * q, P[1] - r * 0.3, P[2] + Math.sin(a) * q]); }
      st.slipStones++; if (sto || r > VEL) blok(g, P, r, c, sto, a0, N); else for (let j = 0; j < 5; j++) { const A = V[j], B = V[(j + 1) % 5], n = (a, b) => nrm([(a[0] + b[0]) / 2 - P[0], r * 0.7, (a[2] + b[2]) / 2 - P[2]]), f = n(A, B), q = 0.8 + 0.35 * Q(); g.triN(up, A, B, nrm(vs(f, 1, GOR, 1)), f, f, mul3(c, q), mul3(k2, q), mul3(k2, q), uv, uv, uv); } };
    for (const [s0, w] of PLAZ) { const at = (s, o) => { const q = crAt(s + T.startS); return [q.px - q.nx * o, pasAt(0, (s + T.startS) / T.ds, o), q.pz - q.nz * o]; }, bl = T.bl[T.idx(s0 + T.startS)];
      for (let k = 0; k < 85; k++) { const foot = k < 48, s = s0 + (R() + R() - 1) * w * 1.05, o = foot ? bl + 0.55 + R() * R() * 2.6 : lerp(bl + 2, 21, R()), P = at(s, o); if (plaz(0, (s + T.startS) / T.ds, o) < 0.3) continue;
        const N = nrm(kri(vs(at(s + 0.5, o), 1, P, -1), vs(at(s, o + 0.5), 1, P, -1))), sto = R() < 0.4, r = (foot ? 0.16 : 0.12) + 0.42 * Math.pow(R(), 3); kepa(LC.get(P[0], P[2]), P, r, sto ? mul3(mix3([0.7, 0.67, 0.64], [0.86, 0.67, 0.49], 0.1 + 0.6 * Q()), 0.68 + R() * 0.38) : mul3([0.84, 0.66, 0.5], 0.64 + R() * 0.36), sto, N[1] < 0 ? mul3(N, -1) : N); }
      // the trunk that came down with it, its root end lower: bent a little, in its own bark, moss above and mud below
      const A = at(s0 - w * 0.55, bl + 1.5), B = at(s0 + w * 0.25, bl + 5.6), g = LC.get(A[0], A[2]), d = nrm(vs(B, 1, A, -1)), U = nrm(kri(d, GOR)), Y = kri(U, d), n = 8, S = rng(50751 + Math.round(s0)); A[1] += 0.34; B[1] += 0.24;
      const smer = (q) => vs(U, Math.cos(q), Y, Math.sin(q)), ven = (C, q, r) => vs(C, 1, smer(q), r), os = (t, x, y) => vs(vs(A, 1 - t, B, t), 1, vs(U, x, Y, y), 1);
      const obroc = [[0, 0.44, 0, 0], [0.28, 0.35, 0.13, -0.02], [0.66, 0.31, 0.1, 0.03], [1, 0.24, -0.04, 0]].map(([t, r, x, y]) => Array.from({ length: n }, (_, j) => { const q = j / n * TAU, m = sstep(0.1, 1, Math.sin(q) + (S() - 0.5) * 0.9); return [ven(os(t, x, y), q, r * (0.9 + 0.2 * S())), smer(q), mul3(mix3([0.6, 0.5, 0.39], [0.6, 0.62, 0.39], m), 0.8 + 0.3 * S())]; }));
      for (let k = 0; k < 3; k++) for (let j = 0; j < n; j++) { const i = (j + 1) % n, [a, b, c, e] = [obroc[k][j], obroc[k][i], obroc[k + 1][i], obroc[k + 1][j]], v = k % 2 ? 0.98 : 0.02, L = [luv('lub', j / n, v), luv('lub', (j + 1) / n, v), luv('lub', (j + 1) / n, 1 - v), luv('lub', j / n, 1 - v)];
        g.triN(a[0], b[0], c[0], a[1], b[1], c[1], a[2], b[2], c[2], L[0], L[1], L[2]); g.triN(a[0], c[0], e[0], a[1], c[1], e[1], a[2], c[2], e[2], L[0], L[2], L[3]); }
      const gl = luv('gol', 0.5, 0.5), rob = Array.from({ length: 7 }, () => 0.5 + 0.28 * S()), nz = mul3(d, -1);
      for (let j = 0; j < n; j++) { const a = obroc[3][j], b = obroc[3][(j + 1) % n]; g.triN(vs(B, 1, d, 0.1), a[0], b[0], d, d, d, [1, 0.84, 0.6], [0.8, 0.64, 0.44], [0.7, 0.55, 0.38], gl, gl, gl); }   // (the broken end)
      for (let j = 0; j < 7; j++) { const a = j / 7 * TAU, l = 0.8 + R() * 0.6, b = a + (S() - 0.5) * 0.6, e = (j + 1) / 7 * TAU, c = [0.72, 0.57, 0.41], t = 0.75 + 0.3 * S(), M = ven(vs(A, 1, d, -0.26), b, l * 0.5), K = ven(vs(A, 1, d, -0.04), b + (S() - 0.5) * 0.9, l), v = nrm(vs(nz, 1, smer(b), 0.6)), r0 = [0.5, 0.39, 0.28], r1 = [0.74, 0.6, 0.44], [x, y, z] = [luv('lub', 0.2, 0.1), luv('lub', 0.35, 0.5), luv('lub', 0.25, 0.9)];
        g.triN(vs(A, 1, d, -0.16), ven(A, a, rob[j]), ven(A, e, rob[(j + 1) % 7]), nz, nrm(vs(nz, 1, smer(a), 0.8)), nrm(vs(nz, 1, smer(e), 0.8)), mul3(c, 0.8 * t), mul3(c, t), mul3(c, t), gl, gl, gl);   // (the roots and the clay they hold)
        for (const u of [-0.26, 0.26]) g.triN(ven(A, b + u, 0.42), M, K, nrm(vs(nz, 1, smer(b + u * 4), 0.9)), v, v, r0, r1, r1, x, y, z); }
      for (const [t, q, l] of [[0.7, 0.5, 1], [0.86, 2.3, 0.7]]) { const C = os(t, 0.06, 0), D = nrm(vs(smer(q), 1, d, 0.9)), X = nrm(kri(D, d)), Z = kri(X, D), P = (k) => vs(vs(C, 1, D, 0.2), 1, vs(X, Math.cos(k), Z, Math.sin(k)), 0.085), K = vs(C, 1, D, l + 0.2), c = [0.66, 0.55, 0.43];
        for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, b = a + TAU / 3, h = nrm(vs(vs(X, Math.cos(a + 1.05), Z, Math.sin(a + 1.05)), 1, D, 0.1)); g.triN(P(a), P(b), K, h, h, h, c, c, mul3(c, 1.3), luv('lub', 0.1, 0.1), luv('lub', 0.4, 0.1), luv('lub', 0.25, 0.8)); } }   // (two broken boughs)
      // what has come back on the clay since: a few ferns and tufts of grass, most of them by its edges
      for (let k = 0; k < 30; k++) { const s = s0 + (S() * 2 - 1) * (w + 1), o = lerp(bl + 0.6, 19, S()), m = plaz(0, (s + T.startS) / T.ds, o), h = 0.3 + 0.42 * S(), c = mul3([1, 1.02, 0.84], 0.85 + S() * 0.4); if (m < 0.2 || (m > 0.9 && S() < 0.7)) continue;
        const P = at(s, o), q = crAt(s + T.startS), f = [q.nx, 0, q.nz], N = nrm(vs(f, 0.75, GOR, 1)), G = LC.get(P[0], P[2]); if (S() < 0.5) praprot(G, S, P, h, f, N, c); else karta(G, S, P, 'trava', h * 0.9, h * 1.2, obrni(f, (S() - 0.5) * 1.6), 0.3, N, c); } }
  }
  /* The beds of the two streams, beside the road (1. 1. 2027): boulders, cobbles and moss with a dark thread of water between them, white where it falls. All in one picture seen from above, 5 m across and 10 m along, closed along the stream;
     its last fifth is bare mottled rock for the boulders that stand on it. The light in the picture comes from upstream and from +u (so the streams lay it with +u to the sun's side). Drawn here; the streams' width and look: an assumption. */
  const slapP = (v) => { const t = v * 13, j = Math.floor(t), b = t - j, h = (q) => { q = (q % 13 + 13) % 13; return (rpHash(176, q + 306) + rpHash(213, q + 306)) / 2; }; return sstep(0.52, 0.7, lerp(h(j), h(j + 1), b * b * (3 - 2 * b))); };   // (where the water falls, 0..1, along the picture)
  function potokSlika(low) {
    const W = low ? 128 : 256, H = W * 2, PX = W / 5, LV = 10, R = rng(50721), N = W * H, V = new Float32Array(N), K = new Float32Array(N), B = new Float32Array(N), D = new Uint8Array(N * 4), BED = Math.round(W * 0.8);
    const s2 = (x, v, f, k) => { const i = Math.floor(x), a = x - i, t = v * f, j = Math.floor(t), b = t - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), h = (p, q) => rpHash(p * 37 + k, q % f + k * 3); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), w); };   // (value noise, closed along the stream)
    const nit = (v) => 0.55 * Math.sin(TAU * (v * 2 + 0.1)) + 0.9 * (s2(0.5, v, 5, 91) - 0.5), sir = (v) => 0.4 + 0.34 * s2(7.5, v, 9, 92), rob = (o, v) => 1.72 + 0.5 * (s2(o > 0 ? 3.5 : 8.5, v, 17, 103) - 0.5) + 0.3 * (s2(o > 0 ? 3.5 : 8.5, v, 47, 104) - 0.5);   // (the thread of water: m from the bed's middle, half its width, the bed's edge)
    // the bed's shape: higher away from the thread, stones from big to small, none on another
    const M = []; for (let j = 0; j < 3400 && M.length < 420; j++) { const f = j / 3400, r = lerp(0.5, 0.05, Math.pow(f, 0.35)) * (0.75 + 0.5 * R()), x = (R() - 0.5) * 3.9, y = R() * LV; let ok = Math.abs(x) + r < 2.02 && (r < 0.17 || Math.abs(x - nit(y / LV)) > r * 0.5 + 0.24 * R()); for (const q of M) { let dy = Math.abs(q.y - y); dy = Math.min(dy, LV - dy); if (Math.hypot(q.x - x, dy) < (q.r + r) * 0.9) { ok = false; break; } } if (ok) M.push({ x, y, r, p: R() * TAU, t: R(), h: 0.55 + 0.5 * R(), e: 0.75 + 0.3 * R(), a: R() * TAU }); }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = y / H, o = (x + 0.5) / PX - 2, k = y * W + x, d = Math.abs(o - nit(v)); V[k] = 0.34 * sstep(0.3, 1.5, d) + 0.05 * (s2(o * 9, v, 90, 93) - 0.5) + 0.07 * (s2(o * 3, v, 30, 94) - 0.5); K[k] = -1; }
    M.forEach((q, n) => { const cx = (q.x + 2) * PX, cy = q.y * PX, l = q.r * 1.35 * PX, ca = Math.cos(q.a), sa = Math.sin(q.a), v0 = 0.34 * sstep(0.3, 1.5, Math.abs(q.x - nit(q.y / LV)));
      for (let y = Math.floor(cy - l); y <= cy + l; y++) for (let x = Math.max(0, Math.floor(cx - l)); x <= Math.min(BED - 1, cx + l); x++) { const a = (x + 0.5 - cx) / PX / q.r, b = (y + 0.5 - cy) / PX / q.r, u = a * ca + b * sa, w = (b * ca - a * sa) / q.e, g = Math.atan2(w, u), s = Math.hypot(u, w) * (1 + 0.1 * Math.sin(g * 3 + q.p) + 0.06 * Math.sin(g * 5 + q.p * 2)), k = ((y % H) + H) % H * W + x;
        if (s < 1) { const h = v0 - 0.06 + q.r * q.h * Math.pow(1 - s * s, 0.42) * (1 + 0.14 * (s2(x / PX * 6 + n, ((y % H) + H) % H / H, 60, 95) - 0.5)); if (h > V[k]) { V[k] = h; K[k] = n; } } } });
    // (how deep a place lies between its neighbours: the gaps between the stones are dark)
    const box = (A, r) => { const T1 = new Float32Array(N), T2 = new Float32Array(N); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, n = 0; for (let q = -r; q <= r; q++) { const e = x + q; if (e < 0 || e >= BED) continue; s += A[y * W + e]; n++; } T1[y * W + x] = n ? s / n : 0; } for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let q = -r; q <= r; q++) s += T1[((y + q) % H + H) % H * W + x]; T2[y * W + x] = s / (2 * r + 1); } return T2; };
    const G = box(V, Math.max(2, Math.round(0.14 * PX))), VODA = 0.1;
    const SK = [[0.33, 0.315, 0.28], [0.28, 0.265, 0.235], [0.37, 0.33, 0.27], [0.255, 0.255, 0.235]], MAH = [0.17, 0.215, 0.075];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const v = y / H, k = y * W + x, i = k * 4; let c, a = 1;
      if (x < BED) { const o = (x + 0.5) / PX - 2, s = nit(v), d = Math.abs(o - s), n = K[k], h = V[k], gx = (V[y * W + Math.min(BED - 1, x + 1)] - V[y * W + Math.max(0, x - 1)]) * PX / 2, gy = (V[(y + 1) % H * W + x] - V[(y + H - 1) % H * W + x]) * PX / 2, l = 1 / Math.hypot(gx, gy, 1);
        const luc = clamp((0.72 - 0.42 * gx - 0.42 * gy) * l, 0.12, 1.25), jama = clamp(1 - 4.2 * (G[k] - h), 0.3, 1.15), z = s2(o * 17, v, 170, 96), z2 = s2(o * 6, v, 60, 97);
        const mok = 1 - sstep(0.45, 1.15, d + 0.5 * (z2 - 0.5)), q = n >= 0 ? M[n] : null;
        c = q ? mix3(mul3(SK[Math.floor(q.t * 4)], 0.8 + 0.45 * (q.t * 7 % 1)), MAH, sstep(0.45, 0.75, z2 * 0.6 + 0.45 * s2(q.x + 9, q.y / LV, 23, 98) + 0.12 * (luc - 0.7)) * sstep(0.35, 1, d) * 0.85) : mix3([0.15, 0.13, 0.1], [0.25, 0.225, 0.185], z * z);
        c = mul3(c, (0.35 + 0.85 * luc) * jama * (0.84 + 0.32 * z) * lerp(1, 0.66, mok));
        const g = VODA + 0.05 * (s2(o * 2, v, 19, 99) - 0.5) - h, pas = d / sir(v);
        if (g > 0 && pas < 1.9) { const f = s2(o * 5 + 3, v, 24, 100) * 0.55 + s2(o * 14, v, 46, 101) * 0.45, slap = slapP(v + 0.012 * Math.sin(o * 4)), t = sstep(0, 0.09, g);
          c = mix3(mul3(c, 0.62), [0.08, 0.088, 0.07], t * 0.8); c = mix3(c, [0.34, 0.37, 0.365], 0.7 * sstep(0.5, 0.74, f) * t); c = mix3(c, [0.66, 0.69, 0.66], clamp(slap * sstep(0.3, 0.58, f) + 0.5 * (1 - sstep(0.012, 0.05, g)) * sstep(0.5, 0.72, z2), 0, 0.94) * (1 - sstep(0.8, 1.5, pas))); }
        a = q ? (Math.abs(q.x) < rob(q.x, q.y / LV) + 0.1 && Math.abs(o) < 1.97 ? 1 : 0) : Math.abs(o) < rob(o, v) ? 1 : 0; }
      else { const o = x / PX, z = s2(o * 9, v, 90, 105), z2 = s2(o * 2.6, v, 26, 106), z3 = s2(o * 22, v, 220, 107); c = mul3(mix3(mix3([0.31, 0.3, 0.27], [0.4, 0.38, 0.33], z2), [0.21, 0.255, 0.1], sstep(0.55, 0.72, z * 0.55 + z2 * 0.45) * 0.75), (0.72 + 0.4 * z3) * (0.85 + 0.3 * z)); }
      for (let e = 0; e < 3; e++) D[i + e] = clamp(Math.round(c[e] * 255), 0, 255); D[i + 3] = a * 255; }
    return API.ownRnd(() => { const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mip(); t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
  }
  function potoki(LC, ctx) {
    const { root, out } = ctx, R = rng(50911), Z = rng(50731), st = World.ext.tapini.stats, low = API.LOD.tier === 0, M = []; st.streams = 0; st.streamStones = 0;
    const map = potokSlika(low), mat = API.ownRnd(() => { const m = new THREE.MeshLambertMaterial({ map, vertexColors: true, alphaTest: 0.5 }); m.userData.wet = true; m.onBeforeCompile = (sh) => { sh.fragmentShader = vzorec(senca5(sh.fragmentShader), 0.19); };
      return sonce(m, { get uCar() { return avto.uCar; } }, { dno: 0.26, nebo: [1.4, 1.31, 1.07], kljuc: 'potok' + (low ? 1 : 0) }); });
    for (const [c, w] of POTOKI) { const i0 = osP(c), s0 = i0 * T.ds, q0 = crAt(s0), k = w / 1.05, zr = 58 * q0.nx > 64 * q0.nz ? 1 : -1, P = [], Q = [], C = [], UV = [], I = []; st.streams++;
      const tocka = (p, n, b, u, v) => { P.push(p[0], p[1], p[2]); Q.push(n[0], n[1], n[2]); C.push(b[0], b[1], b[2]); UV.push(u, v); return P.length / 3 - 1; };
      const tri = (a, b, d) => { const A = a * 3, B = b * 3, D = d * 3, y = (P[B + 2] - P[A + 2]) * (P[D] - P[A]) - (P[B] - P[A]) * (P[D + 2] - P[A + 2]); I.push(a, y < 0 ? d : b, y < 0 ? b : d); };
      // a water-worn boulder: p its middle on the bed, r its half width, h its height; rings from the foot to the flat top, the rock unfolded round the top
      const balvan = (p, r, h, b) => { const n = low ? 5 : 7, a0 = R() * TAU, p2 = R() * TAU, el = 0.72 + R() * 0.28, ca = Math.cos(p2), sa = Math.sin(p2), m = 0.455 / Math.max(0.455, 1.5 * r), v0 = R(), G = [];
        for (const [f, y, l, ny, t] of low ? [[0.95, -0.3, 1.4, 0.15, 0.4], [0.86, 0.66, 0.75, 0.85, 1]] : [[0.9, -0.35, 1.5, 0.1, 0.34], [1, 0.42, 1, 0.5, 0.82], [0.64, 0.87, 0.55, 1.4, 1.05]]) for (let j = 0; j < n; j++) { const a = a0 + j / n * TAU, q = r * f * (1 + 0.15 * Math.sin(2 * a + p2) + 0.1 * Math.sin(3 * a + a0) + 0.1 * (R() - 0.5)), x = Math.cos(a) * q, z = Math.sin(a) * q * el;
          G.push(tocka([p[0] + x * ca - z * sa, p[1] + h * (y + (y > 0 ? 0.12 * (R() - 0.5) : 0)), p[2] + x * sa + z * ca], nrm([Math.cos(a + p2), ny, Math.sin(a + p2)]), mul3(b, t), 0.9 + Math.cos(a) * l * r * m * 0.2, v0 + Math.sin(a) * l * r * m * 0.1)); }
        const o = tocka([p[0], p[1] + h, p[2]], GOR, mul3(b, 1.1), 0.9, v0), V = G.length / n; for (let j = 0; j < n; j++) { const e = (j + 1) % n; for (let g = 0; g + 1 < V; g++) { const A = G[g * n + j], B = G[g * n + e], D = G[g * n + n + j], E = G[g * n + n + e]; tri2(A, B, E); tri2(A, E, D); } tri2(G[(V - 1) * n + j], G[(V - 1) * n + e], o); } st.streamStones++; };
      const tri2 = (a, b, d) => { I.push(a, d, b); };   // (the rings run with the clock seen from below)
      for (const e of [0, 1]) { const sd = e ? 1 : -1, last = pasO[e][i0 * PK + PK - 1] - 0.5, END = e ? 24 : 46, bl = (e ? T.br : T.bl)[i0], v0 = c * 0.37 + e * 0.55, ST = low ? 1 : 0.6, F = low ? [-2, -1.3, 0, 1.3, 2] : [-2, -1.45, -0.75, 0, 0.75, 1.45, 2], NB = F.length;
        const at = (o, d) => { const q = crAt(s0 + vij(c, o * sd) + d), x = q.px + q.nx * o * sd, z = q.pz + q.nz * o * sd; return [x, o < 4.9 ? T.hy[i0] - 0.02 : o < last ? pasAt(e, i0 + (vij(c, o * sd) + d) / T.ds, o) + 0.06 : tla(x, z) + 0.1, z]; };
        // the picture runs along the slope, not along the map: on steep ground its stones would be drawn out
        const DL = [0]; for (let o = 4.5; o < END + 2 * ST; o += ST) DL.push(DL[DL.length - 1] + Math.hypot(ST, at(o + ST, 0)[1] - at(o, 0)[1]));
        const vv = (o) => { const a = clamp((o - 4.5) / ST, 0, DL.length - 1.001), i = Math.floor(a); return v0 - sd * (4.5 + lerp(DL[i], DL[i + 1], a - i)) / (10 * k); };
        // the bed in steps: level where the picture shows still water, steep where it shows a fall; never more than 0.4 m above the ground
        const B = [], RAV = []; let h = T.hy[i0], g0 = h;
        for (let o = 4.5; o < END; o += ST) { const g = Math.max(at(o, -0.4 * w)[1], at(o, 0.4 * w)[1]); h = clamp(h + (g - g0) * lerp(0.25, 2.6, slapP(vv(o))), g + 0.03, g + 0.05 + 0.35 * sstep(6.5, 9, o)); g0 = g; RAV.push([o, h]); const L = [];
          for (let j = 0; j < NB; j++) { const f = F[j], r = Math.abs(f), p = at(o, f * k), y = p[1]; p[1] = r > 1.9 ? y - 0.22 : Math.max(y + 0.03, h + 0.1 * sstep(0.5, 1.4, r) + 0.07 * (R() - 0.5)); if (r > 1.2 && r < 1.9) p[1] = Math.min(p[1], y + 0.16); L.push(p); } B.push(L); }
        const nivo = (o) => { const a = clamp((o - 4.5) / ST, 0, RAV.length - 1.001), i = Math.floor(a); return lerp(RAV[i][1], RAV[i + 1][1], a - i); }, G = [];
        B.forEach((L, r) => L.forEach((p, j) => { const n = nrm(kri(vs(L[Math.min(NB - 1, j + 1)], 1, L[Math.max(0, j - 1)], -1), vs(B[Math.min(B.length - 1, r + 1)][j], 1, B[Math.max(0, r - 1)][j], -1))), o = RAV[r][0], t = (0.84 + 0.34 * zn(o / 2.1 + j * 7, 143)) * (Math.abs(F[j]) > 1.9 ? 0.6 : 1); G.push(tocka(p, nrm(vs(n[1] < 0 ? mul3(n, -1) : n, 1, GOR, 0.6)), [t, t, t], (2 + zr * F[j]) / 5, vv(o))); }));
        for (let r = 1; r < B.length; r++) for (let j = 0; j + 1 < NB; j++) { const a = G[(r - 1) * NB + j], b = G[(r - 1) * NB + j + 1], d = G[r * NB + j], f = G[r * NB + j + 1]; tri(a, b, f); tri(a, f, d); }
        // boulders: most along the sides, where high water leaves them, some in the bed; small by the road
        for (let j = 0, m = (e ? 30 : 58) * (low ? 0.55 : 1); j < m; j++) { const o = lerp(bl + 0.6, e ? 18 : 38, Math.pow(R(), 1.2)), rob = R() < 0.68, d = rob ? (R() < 0.5 ? -1 : 1) * w * (1.05 + R() * 0.85) : (R() - 0.5) * w * 1.7, r = (0.16 + 0.44 * Math.pow(R(), 1.7)) * (o > 7.5 ? 1.25 : 0.7) * (rob ? 1 : 0.8), p = at(o, d), t = (0.72 + R() * 0.42) * (rob ? 1 : 0.8), mah = R() < 0.45 ? [0.8, 0.94, 0.66] : [1, 0.98, 0.94];
          p[1] = Math.max(p[1], Math.abs(d) < 1.5 * k ? nivo(o) : -1e9); balvan(p, r, r * (0.7 + R() * 0.45), mul3(mah, t)); }
        // ferns and shrubs that lean over the water from both sides
        for (let o = bl + 1; o < (e ? 20 : 34); o += (low ? 1.3 : 0.7) * (0.6 + 0.8 * Z())) for (const z of [-1, 1]) { const d = z * w * (1.6 + 0.6 * Z()), p = at(o, d), q = crAt(s0 + d), f = nrm([-z * q.nz, 0, z * q.nx]), a = at(o, d - 0.5), b = at(o, d + 0.5), g = at(o + 0.5, d), n0 = nrm(kri(vs(b, 1, a, -1), vs(g, 1, at(o - 0.5, d), -1))), n = n0[1] < 0 ? mul3(n0, -1) : n0, t = 0.9 + 0.4 * Z(), s = Z(), l = 0.5 + 0.5 * Z(); if (s < 0.16) continue; p[1] -= 0.1;
          if (s < 0.7) { praprot(LC.get(p[0], p[2]), Z, p, l, obrni(f, Z() - 0.5), n, [t * 0.98, t, t * 0.88]); st.ferns++; } else { grmic(LC.get(p[0], p[2]), Z, p, l * 1.25, obrni(f, Z() - 0.5), n, [t * 0.9, t * 0.96, t * 0.86]); st.shrubs++; } } }
      API.ownRnd(() => { const g = new THREE.BufferGeometry(), da = (n, v) => g.setAttribute(n, new THREE.Float32BufferAttribute(v, 3)); da('position', P); da('normal', Q); da('color', C); g.attributes.color.noSeason = true; g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeBoundingSphere();
        const m = new THREE.Mesh(g, mat); m.name = 'tapini-potok'; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); M.push(m); }); }
    skrij(out, M, low ? 90 : 140);
  }

  /* The rock of the cut (28. 12. 2026): the Kagi metamorphics, thin-bedded slate, phyllite and schist (docs/proge/tapini.md). Thin beds one on another, all tilted the same way, stand out of the clay where the cut is
     highest; dark grey, moss on some (as the Odločitve card "skale" 1). Where and how big they are, and which way they dip: an assumption. 1. 1. 2027: one closed, broken face that follows the cut: each bed runs on from
     joint to joint without a gap, thin beds with a thick hard one among them that stands out, dark wet partings, water and clay run down over them all, rust on single blocks, moss at the back of the treads, and flat
     chips of it lie at its foot (single boxes with gaps between them looked like a heap of bricks). */
  function skrilavec(LC) {
    const st = World.ext.tapini.stats, low = API.LOD.tier === 0, gr = low ? 1.7 : 1; st.slate = 0; let prej = -99;
    for (let i = 12; i < T.N - 12; i++) { const s = i * T.ds - T.startS, c = pasC[0][i]; if (c < 0.8 || s - prej < 14 + 14 * zn(i / 7, 141) || c < pasC[0][i + 1] || [-4, 0, 4].some((d) => plaz(0, i + d, 7) > 0) || struga(0, i, 7, 3) > 0) continue; prej = s;
      const R = rng(50921 + i), q0 = crAt(i * T.ds), pad = 0.16 + 0.2 * R(), L = 2.3 + R() * 2.5, y0 = pasAt(0, i, 6.7) - 0.3, H = c + 0.8, g = LC.get(q0.px - 7 * q0.nx, q0.pz - 7 * q0.nz);   // (pad: how steeply the beds dip along the road)
      const cez = (u, o) => { const t = clamp(i + u / T.ds, 1, T.N - 3), a = Math.floor(t); return lerp(pasAt(0, a, o), pasAt(0, a + 1, o), t - a); }, lice = (u, y, o) => { while (o < 11 && cez(u, o) < y) o += 0.08; return o; };   // (the cut's surface: its height, and how far from the road it reaches the height y)
      const at = (u, y, o) => { const q = crAt(clamp(i * T.ds + u, 0, (T.N - 1) * T.ds)); return [q.px - q.nx * o, y - pad * u, q.pz - q.nz * o]; }, ven = [q0.nx, 0, q0.nz], naz = nrm([-q0.tx, pad, -q0.tz]), n = nrm([q0.tx * pad, 1, q0.tz * pad]), nf = nrm(vs(ven, 1, GOR, 0.3));
      const SKR = [1.1, 1.08, 1.03], RJA = [1.16, 0.84, 0.56], GLI = [1.02, 0.74, 0.5], MAH = [0.74, 0.98, 0.5], mok = (u) => 1 - 0.42 * sstep(0.5, 0.8, zn((i * T.ds + u) / 0.8, 143)), rob = (y) => L * (1 - 0.74 * Math.pow(clamp(y / H, 0, 1), 1.7));
      const ploskev = (A, B, C, D, m, ca, cc, v0, dv, u0, u1) => { const q = [luv('skr', u0, v0), luv('skr', u1, v0), luv('skr', u1, v0 + dv), luv('skr', u0, v0 + dv)]; g.triN(A, B, C, m, m, m, ca, ca, cc, q[0], q[1], q[2]); g.triN(A, C, D, m, m, m, ca, cc, cc, q[0], q[2], q[3]); };
      for (let y = -pad * L; y < H + pad * L;) { const deb = R() < 0.2, h = (deb ? 0.17 + 0.17 * R() : 0.05 + 0.09 * R()) * gr, ven0 = (deb ? 0.11 : 0) + 0.1 * (R() - 0.5), ton = (0.56 + 0.2 * R()) * (deb ? 1.08 : 1);
        for (let u = -L * (1 + 0.2 * R()), l; u < L * 1.1; u += l) { l = (deb ? 0.45 + 1.1 * R() : 0.32 + 0.95 * R() * R()) * gr; const us = u + l / 2, Y = y - pad * us, t = Y / H, kraj = (rob(Y) * (0.8 + 0.35 * zn(y / 0.35 + us * 0.4, 147)) - Math.abs(us)) / 0.6; if (Y < -0.1 || t > 1 || kraj < 0) continue;   // (the outcrop's ragged outline)
          const gl = 0.75 * sstep(0.7, 1, t) + 0.3 * (1 - sstep(0, 0.16, t)), o = lice(us, y0 + Y + h * 0.5, 6.5), od = ven0 + 0.02 + 0.2 * R() * R() - 0.16 * (1 - sstep(0, 1, kraj)) - 0.14 * sstep(0.8, 1, t), su = 0.07 * (R() - 0.5), r = Math.min(0.1 * l, 0.04) * R(), oa = o - od - su, ob = o - od + su, zg = 0.05 * R() * h / 0.1;
          const b = mix3(mix3(SKR, RJA, R() < 0.22 ? 0.35 + 0.5 * R() : 0.1 * R()), GLI, clamp(gl * (0.5 + R()) + (R() < 0.1 ? 0.5 : 0), 0, 0.9)), m = ton * mok(us) * (0.9 + 0.2 * R()), C = mul3(b, m), Cd = mul3(b, m * 0.6), yb = y0 + y, dv = 0.1 + Math.min(0.5, h * 1.5), v0 = 0.03 + R() * (0.93 - dv), du = Math.min(0.9, l / 1.3), u0 = 0.03 + R() * (0.94 - du);
          const A = at(u + 0.006, yb, oa), B = at(u + l - 0.006, yb, ob), D = at(u + r, yb + h, oa + zg), E = at(u + l - r, yb + h, ob + zg);
          ploskev(A, B, E, D, nf, Cd, C, v0, dv, u0, u0 + du);   // (the broken front of the bed, darker at its foot)
          const M = R() < 0.35 + 0.5 * t ? mul3(MAH, m * 1.05) : mul3(b, m * 0.9); ploskev(D, E, at(u + l, yb + h, ob + 0.55), at(u, yb + h, oa + 0.55), n, mul3(b, m * 1.08), M, v0, 0.25, u0, u0 + du);   // (its tread, back to the next bed)
          ploskev(A, at(u + 0.006, yb, oa + 0.5), at(u + r, yb + h, oa + 0.5), D, naz, Cd, C, v0, dv, u0, Math.min(0.97, u0 + 0.3)); st.slate++; }
        y += h; }
      // flat chips of slate at its foot, half sunk in the clay
      for (let k = 0, m = low ? 7 : 18; k < m; k++) { const u = (R() * 2 - 1) * L * 1.1, o = 6.72 - 0.75 * R() * R(), d = (0.07 + 0.2 * R() * R()) * (low ? 1.4 : 1), a = R() * TAU, q = crAt(clamp(i * T.ds + u, 0, (T.N - 1) * T.ds)), y = cez(u, o) + 0.02, P = [q.px - q.nx * o, y, q.pz - q.nz * o], nx = [0.5 * (R() - 0.5) + 0.2 * q.nx, 1, 0.5 * (R() - 0.5) + 0.2 * q.nz], m3 = nrm(nx), K = [0, 1, 2, 3].map((j) => { const b = a + j * TAU / 4 + 0.5 * (R() - 0.5), r = d * (0.7 + 0.5 * R()) * (j % 2 ? 0.62 : 1), x = Math.cos(b) * r, z = Math.sin(b) * r; return [P[0] + x, P[1] - (m3[0] * x + m3[2] * z) / m3[1], P[2] + z]; }), C = mul3(mix3(SKR, GLI, 0.5 * R() * R()), 0.62 + 0.3 * R()), v0 = 0.05 + 0.6 * R();
        ploskev(K[0], K[1], K[2], K[3], m3, C, C, v0, 0.25, 0.1, 0.1 + d); } }
  }

  /* Screw pines (Pandanus): slender pale stems on a cone of stilt roots, forked, every branch with a tuft of long narrow leaves that bend over. In clearings of Papua's rainforest they stand with wild bananas and Macaranga
     (docs/proge/tapini.md); that they stand here, and where: an assumption. h: the height of the fork over the ground. */
  const PND = [0.37, 0.52, 0.29];
  function pandan(g, R, P, h, c) {
    const st = World.ext.tapini.stats, uv = luv('gol', 0.4, 0.5), low = API.LOD.tier === 0, sk = [0.86, 0.8, 0.68], zr = Math.min(1.3, h * 0.28), V = [P[0] + (R() - 0.5) * 0.14 * h, P[1] + h, P[2] + (R() - 0.5) * 0.14 * h], v = R() * TAU, m = 3 + Math.floor(R() * 2.2);
    deblo(g, R, [P[0], P[1] + zr * 0.75, P[2]], 0.11, V, 0.075, 4, sk);
    for (let k = 0, n = low ? 4 : 6; k < n; k++) { const a = v + k / n * TAU, r = zr * (0.5 + R() * 0.25); deblo(g, R, [P[0] + Math.cos(a) * r, P[1] - 0.25, P[2] + Math.sin(a) * r], 0.035, [P[0] + Math.cos(a) * 0.05, P[1] + zr * (0.8 + R() * 0.4), P[2] + Math.sin(a) * 0.05], 0.045, 3, mul3(sk, 0.8)); }
    for (let k = 0; k < m; k++) { const a = v + k / m * TAU + R() * 0.5, l = h * (0.16 + R() * 0.14) + 0.35, H = [V[0] + Math.cos(a) * l * 0.8, V[1] + l * (0.55 + R() * 0.55), V[2] + Math.sin(a) * l * 0.8]; deblo(g, R, V, 0.06, H, 0.05, 3, sk);
      const n = low ? 11 : 17, L = 1.15 + R() * 0.45, a0 = R() * TAU; for (let j = 0; j < n; j++) { const b = a0 + j * 2.4, f = [Math.cos(b), 0, Math.sin(b)], W = [-f[2], 0, f[0]], t = j / n, suh = t > (low ? 0.7 : 0.58), el = suh ? lerp(-0.25, -0.85, (t - 0.58) / 0.42) : lerp(1.4, 0.3, t / 0.58), pov = suh ? 0.6 : 1.15, q = L * (0.8 + R() * 0.35) * (suh ? 0.9 : 1), hw = (suh ? 0.075 : 0.052) * (low ? 1.5 : 1), A = vs(H, 1, f, 0.05), M = vs(A, 1, vs(f, Math.cos(el), GOR, Math.sin(el)), q * 0.55), E = vs(M, 1, vs(f, Math.cos(el - pov), GOR, Math.sin(el - pov)), q * 0.6);   // (1. 1. 2027: the old leaves hang under the head, dry; the few leaves of the lowest level are wider and lighter)
        const N = nrm([f[0] * 0.4, 1, f[2] * 0.4]), l1 = (1.15 - 0.45 * t + R() * 0.2) * (low ? 1.35 : 1), sv = Math.max(0.8, (c[0] + c[1] + c[2]) / 3), c1 = suh ? mul3([0.36, 0.36, 0.3], (low ? 1.3 : 1) * sv * (0.6 + 0.4 * l1) * (0.76 + 0.44 * (j * 0.618 % 1))) : [PND[0] * c[0] * l1, PND[1] * c[1] * l1, PND[2] * c[2] * l1], c0 = mul3(c1, suh ? 0.8 : 0.5), c2 = mul3(c1, suh ? 0.85 : 1.08), a1 = vs(A, 1, W, -hw * 0.7), a2 = vs(A, 1, W, hw * 0.7), m1 = vs(M, 1, W, -hw), m2 = vs(M, 1, W, hw), t0 = mul3(c0, 0.75), s0 = mul3(c0, 1.15), t1 = mul3(c1, suh ? 0.76 : 0.68), s1 = mul3(c1, 1.14);   // (folded along the middle: one half in shade)
        g.triN(a1, a2, m2, N, N, N, t0, s0, s1, uv, uv, uv); g.triN(a1, m2, m1, N, N, N, t0, s1, t1, uv, uv, uv); g.triN(m1, m2, E, N, N, N, t1, s1, c2, uv, uv, uv); } }
    st.pandans = (st.pandans || 0) + 1;
  }
  function pandani(LC, busy, onSlope) {   // in groups of two to four: by the streams, and along the road in between
    const R = rng(50931), M = []; for (const [c] of POTOKI) M.push([c - 7, 0, 11], [c + 8, 0, 14], [c - 5, 1, 10.5], [c + 9, 1, 12]); for (let s = 30; s < T.finishS - T.startS - 15; s += 26 + R() * 34) M.push([s, R() < 0.4 ? 0 : 1, 9.6 + R() * 4]);
    for (const [s0, e, o0] of M) for (let k = 0, n = 2 + Math.floor(R() * 2.4); k < n; k++) { const s = s0 + (R() - 0.5) * 7, o = Math.max(9.2, o0 + (R() - 0.5) * 4), h = 2.6 + 3.8 * R(), a = (s + T.startS) / T.ds, q = crAt(s + T.startS), sd = e ? 1 : -1, x = q.px + q.nx * o * sd, z = q.pz + q.nz * o * sd, w = 0.85 + R() * 0.3;
      if (busy(x, z, 1.4) || (e === 0 && (onSlope(x, z) > 0.2 || plaz(0, a, o) > 0.05)) || struga(e, a, o, 1.3) > 0 || vrWater(x, z).e > -4 || vrNear(x, z).d < 8.8) continue; pandan(LC.get(x, z), R, [x, tla(x, z), z], h, [w * (0.9 + R() * 0.25), w, w]); }
  }
  // the leaves' chunks more than FAR m from the camera (NIZKA 100, else 250: there a bush is 4 px high) are not drawn
  // the leaves' equal corners made one, by an index (as World's weldGeo does with the trees' shapes, but quick enough for ~700k corners): the triangles and the picture stay the same, about half
  // the corners are worked out. Before that the triangles are laid along the road, in steps of 3 m in the direction of the drive (poVrsti): the nearer leaves are drawn before the farther ones,
  // and js/perf-mesta.js can leave out the part of a chunk that is out of view (World.perfMesta.markOne; of ~64k triangles sent at 280 m only 19k were in the picture)
  function poVrsti(g) {
    if (!g.boundingSphere) g.computeBoundingSphere(); const c = g.boundingSphere.center, n = vrNear(c.x, c.z), i = Math.max(0, n.i), a = Math.max(0, i - 3), b = Math.min(T.px.length - 1, i + 3), dx = T.px[b] - T.px[a], dz = T.pz[b] - T.pz[a], l = Math.hypot(dx, dz) || 1, P = g.attributes.position.array, t = P.length / 9;
    const K = new Int32Array(t), O = new Uint32Array(t); for (let k = 0; k < t; k++) { K[k] = Math.floor(((P[k * 9] + P[k * 9 + 3] + P[k * 9 + 6]) * dx + (P[k * 9 + 2] + P[k * 9 + 5] + P[k * 9 + 8]) * dz) / (9 * l)); O[k] = k; }
    O.sort((x, y) => K[x] - K[y] || x - y);
    for (const k in g.attributes) { const at = g.attributes[k], z = at.itemSize * 3, src = at.array, arr = new src.constructor(src.length); for (let j = 0; j < t; j++) arr.set(src.subarray(O[j] * z, O[j] * z + z), j * z); at.array = arr; }
  }
  function zvari(g) {
    if (g.index) return; poVrsti(g); const K = Object.keys(g.attributes), A = K.map((k) => g.attributes[k]), n = A[0].count, W = A.map((a) => { const f = new Float32Array(a.array.length); f.set(a.array); return new Uint32Array(f.buffer); }), S = A.map((a) => a.itemSize), nA = A.length;
    let cap = 16; while (cap < n * 2) cap *= 2; const H = new Int32Array(cap).fill(-1), idx = new Uint32Array(n), keep = new Uint32Array(n); let c = 0;
    for (let i = 0; i < n; i++) {
      let h = 0; for (let a = 0; a < nA; a++) for (let q = i * S[a], e = q + S[a]; q < e; q++) { h = Math.imul(h ^ W[a][q], 0x9E3779B1); h ^= h >>> 15; }
      for (h &= cap - 1; ; h = (h + 1) & (cap - 1)) { const t = H[h]; if (t < 0) { H[h] = c; idx[i] = c; keep[c++] = i; break; }
        let ok = true; for (let a = 0, j = keep[t]; ok && a < nA; a++) for (let q = 0; q < S[a]; q++) if (W[a][i * S[a] + q] !== W[a][j * S[a] + q]) { ok = false; break; }
        if (ok) { idx[i] = t; break; } }
    }
    if (c > n * 0.8) return;
    K.forEach((k, a) => { const z = S[a], src = A[a].array, arr = new src.constructor(c * z); for (let i = 0; i < c; i++) for (let q = 0; q < z; q++) arr[i * z + q] = src[keep[i] * z + q]; g.setAttribute(k, new THREE.BufferAttribute(arr, z, A[a].normalized)); });
    g.setIndex(new THREE.BufferAttribute(c > 65535 ? idx : new Uint16Array(idx), 1));
  }
  function skrij(out, M, FAR) { const F = M.map((m) => { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere; return [m, b.center.x, b.center.z, b.radius + FAR]; }), prev = out.dyn.afterCam;
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); for (const f of F) { const dx = f[1] - cam.position.x, dz = f[2] - cam.position.z; f[0].visible = dx * dx + dz * dz < f[3] * f[3]; } }; }
  function podrast(LC, R, busy, onSlope, bareF, vn, st) {
    const D = API.LOD.tier === 0 ? 0.5 : 1, ds = T.ds, OUT = 72;
    const ton = (a) => { const k = a * (0.8 + R() * 0.4), w = R() * 0.26; return [k * (0.93 + w * 0.6), k, k * (1.05 - w * 0.6)]; }, num = (n) => { const k = n * ds * D; return Math.floor(k) + (R() < k % 1 ? 1 : 0); };
    const cov = (x, z) => clamp(vrLCf(x, z, 1) + 0.8 * vrLCf(x, z, 2) + 0.12, 0, 1);
    // Undergrowth in patches by kind, as on a real overgrown roadside (1. 1. 2027): a swathe of tall grass, a bank of ferns, a shrub thicket, low herbs, each a few
    // metres across and waving in height and tone, instead of an even carpet of equal rosettes. The helpers first use up the random numbers they always did (V), so every
    // other plant (saplings, bananas, tree ferns: measured for collisions) stays where it was; the plant itself takes its own (S).
    const S = rng(50661), V = (n) => { while (n-- > 0) R(); }, ODT = [[1.0, 1.02, 0.9], [0.95, 1, 0.92], [0.92, 0.98, 0.94], [1.02, 1.05, 0.9]], vrsta = (P) => zaplata(P[0], P[2]);
    const val = (P) => 0.72 + 0.56 * vn(P[0] / 6 + 300, P[2] / 6), ob = (a, k, P) => { const q = a * (0.8 + 0.34 * vn(P[0] / 4.2 + 500, P[2] / 4.2 + 60)) * (0.86 + S() * 0.26), w = S() * 0.16 - 0.06, o = ODT[k]; return [q * o[0] * (1 + w), q * o[1], q * o[2] * (1 - w * 0.5)]; };
    const sPr = (g, P, f, n, h) => { praprot(g, S, P, h, f, n, ob(1.32, 1, P)); st.ferns++; }, sGr = (g, P, f, n, h) => { grmic(g, S, P, h, f, n, ob(1.22, 2, P)); st.shrubs++; };
    // (a mound of leaves down to the ground: one tuft of a crown over the plant's foot)
    const sKo = (g, P, f, n, h) => { const r = h * (0.62 + S() * 0.28), k = S() < 0.5 ? 'krA' : 'krB'; kup(g, S, P, h, r, f, 3, k, ob(1.02, 2, P), 14, n); st.shrubs++; };
    const sTr = (g, P, f, n, h) => karta(g, S, P, 'trava', h * (0.75 + S() * 0.4), h, f, 0.25, n, ob(1.14, 0, P)), sVi = (g, P, f, n, h) => karta(g, S, P, 'vis', h * (0.52 + S() * 0.2), h, f, 0.2, n, ob(1.06, 0, P)), sZe = (g, P, f, n, h) => karta(g, S, P, 'zel', h * (0.9 + S() * 0.5), h, f, 0.45, n, ob(1.3, 3, P));
    // one place of the old carpet: a, b = the zone's sizes in metres; by the road (b under 0.75) everything stays low
    const posadi = (g, P, f, n, a, b) => { const k = vrsta(P), p = S(), h = lerp(a, b, Math.pow(S(), 1.3)) * val(P), niz = b < 0.75;
      if (k === 0) { if (niz) { sTr(g, P, f, n, h * 1.05); if (p < 0.5) sTr(g, P, obrni(f, 1.3), n, h * 0.85); } else if (p < 0.9) { const q = clamp(h * 1.35, 0.7, 2.3); sVi(g, P, f, n, q); if (p < 0.6) sVi(g, P, obrni(f, p < 0.3 ? 0.9 : -0.9), n, q * (0.7 + S() * 0.25)); } else sGr(g, P, f, n, h); }
      else if (k === 1) { if (p < 0.8) sPr(g, P, f, n, clamp(h * 0.75, 0.3, 1)); else if (p < 0.9 && !niz) sGr(g, P, f, n, h); else sZe(g, P, f, n, clamp(h * 0.8, 0.25, 0.8)); }
      else if (k === 2) { if (niz) { if (p < 0.5) sZe(g, P, f, n, h); else sTr(g, P, f, n, h); } else if (p < 0.5) sKo(g, P, f, n, clamp(h * 1.15, 0.6, 2.2)); else if (p < 0.92) sGr(g, P, f, n, clamp(h * 1.2, 0.5, 2.1)); else sPr(g, P, f, n, clamp(h * 0.75, 0.4, 0.95)); }
      else if (p < 0.62) { sZe(g, P, f, n, clamp(h * 0.7, 0.25, 0.8)); if (!niz) sZe(g, P, obrni(f, 1.9), n, clamp(h * 0.55, 0.25, 0.7)); } else if (p < 0.85) sPr(g, P, f, n, clamp(h * 0.55, 0.28, 0.7)); else sTr(g, P, f, n, clamp(h * 0.7, 0.25, 0.9)); };
    const fern = (g, P, f, n, a, b) => { V(6); posadi(g, P, f, n, a, b); }, shr = fern, zel = (g, P, f, n, a, b) => { V(5); posadi(g, P, f, n, a, b); };
    const tra = (g, P, f, n, a, b) => { V(5); const k = vrsta(P), h = lerp(a, b, S()) * val(P), p = S(); if (k === 3 && p < 0.6) sZe(g, P, f, n, h * 0.9); else if (k === 1 && p < 0.3) sPr(g, P, f, n, h * 0.85); else sTr(g, P, f, n, h * (k === 0 ? 1.15 : 1)); };
    const vis = (g, P, f, n, a, b) => { V(5); const h = lerp(a, b, S()); karta(g, S, P, 'vis', h * (0.5 + S() * 0.22), h, f, 0.2, n, ob(1.06, 0, P)); };
    for (const e of [0, 1]) for (let i = 2; i < T.N - 3; i++) { const sd = e ? 1 : -1, last = pasO[e][i * PK + PK - 1] - 0.6, u = bregUp[e][i], cs = clamp(pasC[e][i] / 0.6, 0, 1);
      const zone = (o0, o1, n, put) => { for (let j = num(n); j > 0; j--) { const a = i + R(), o = lerp(o0, o1, R()), th = 0.3 + (R() - 0.5) * 1.2; if (o > last || (e === 0 && o > 6 && plaz(0, a, o) > 0.35) || struga(e, a, o, 0.8) > 0.5) continue;
        const q = crAt(a * ds), x = q.px + q.nx * o * sd, z = q.pz + q.nz * o * sd; if (busy(x, z, 0.6) || (e === 0 && onSlope(x, z) > 0.2) || (e && vrWater(x, z).e > -4)) continue;
        const gs = (pasAt(e, a + 0.5, o) - pasAt(e, a - 0.5, o)) / ds, go = (pasAt(e, a, o + 0.4) - pasAt(e, a, o - 0.4)) / 0.8 * sd, c = Math.cos(th), s = -Math.sin(th) * sd;
        put(LC.get(x, z), [x, pasAt(e, a, o) - 0.06, z], [q.nx * s - q.tx * c, 0, q.nz * s - q.tz * c], nrm([-(q.tx * gs + q.nx * go), 1, -(q.tz * gs + q.nz * go)]), o, cov(x, z), vn(x / 11.5 + 40, z / 11.5)); } };
      zone(4.9, 5.95, 1.9, (g, P, f, n) => (R() < 0.62 ? tra(g, P, f, n, 0.2, 0.46) : zel(g, P, f, n, 0.2, 0.42)));
      zone(5.95, 8.9, 3, (g, P, f, n, o, c, v) => { if (cs > 0.5 && o < 8.2 && R() < (o > 6.9 ? 0.93 : 0.55)) return; const p = R();
        if (o < 6.6) return p < 0.4 ? zel(g, P, f, n, 0.28, 0.55) : p < 0.7 ? tra(g, P, f, n, 0.3, 0.6) : fern(g, P, f, n, 0.32, 0.5);
        if (R() > c + 0.35) return p < 0.7 ? vis(g, P, f, n, 0.8, 1.4) : shr(g, P, f, n, 0.6, 1.1);
        return p < 0.34 + 0.4 * v ? fern(g, P, f, n, 0.45, 0.9) : p < 0.84 ? shr(g, P, f, n, 0.6, 1.3) : zel(g, P, f, n, 0.35, 0.7); });
      if (cs > 0.4) zone(8.2, 8.9, 1.1 * cs, (g, P, f, n) => fern(g, P, f, n, 0.4, 0.7));   // (over the cut's upper edge)
      const big = (g, P, f, n, o, c, v) => { const p = R(); if (R() > c + 0.3) return p < 0.78 ? vis(g, P, f, n, 1.1, 1.9) : shr(g, P, f, n, 0.8, 1.7);
        if (p < 0.012) { drevPraprot(g, R, P[0], P[1], P[2], 1.6 + R() * 2.2, ton(1.1)); st.saplings++; return; } if (p < 0.05) { grm(g, R, P[0], P[1], P[2], 1.3 + R() * 1.3, ton(0.98)); st.shrubs++; return; }
        return p < 0.3 + 0.4 * v ? fern(g, P, f, n, 0.6, 1.15) : p < 0.88 ? shr(g, P, f, n, 0.8, 2) : zel(g, P, f, n, 0.5, 0.9); };
      zone(8.9, 17.5, 4, big);
      zone(7.6, 12.5, 0.1 + 0.32 * sstep(0.5, 0.72, zn(i * ds / 15, 87 + e)), (g, P, f, n) => { banana(g, R, P, 1.5 + R() * 1.3, ton(0.88)); st.bananas = (st.bananas || 0) + 1; });   // (in groves)
      if (u > 0.5) zone(17.5, 27, 3, big);
      // past the strip: the half-overgrown slope on the left and the open, grassy spurs
      const inS = e === 0 && i * ds - T.startS > SLOPE[0] - 10 && i * ds - T.startS < SLOPE[1] + 10, o0 = inS ? 7.6 : last;
      for (let j = num((OUT - o0) / 3); j > 0; j--) { const a = i + R(), o = lerp(o0, OUT, R()), th = 0.3 + (R() - 0.5) * 1.2, q = crAt(a * ds), x = q.px + q.nx * o * sd, z = q.pz + q.nz * o * sd, on = inS && onSlope(x, z) > 0.2;
        if (on ? R() > (bareF(x, z) > 0 ? 0.1 : 0.92) : o < last || (vrLC(x, z) !== 0 && vrLC(x, z) !== 3)) continue; if (busy(x, z, 0.6) || (e && vrWater(x, z).e > -4)) continue;
        const gx = (vrGround(x + 2.5, z) - vrGround(x - 2.5, z)) / 5, gz = (vrGround(x, z + 2.5) - vrGround(x, z - 2.5)) / 5; if (gx * gx + gz * gz > 25) continue;
        const c = Math.cos(th), s = -Math.sin(th) * sd, f = [q.nx * s - q.tx * c, 0, q.nz * s - q.tz * c], n = nrm([-gx, 1, -gz]), g = LC.get(x, z), P = [x, tla(x, z) - 0.06, z], p = R(); st.slopePlants++;
        if (on) p < 0.42 ? vis(g, P, f, n, 0.8, 1.6) : p < 0.56 ? tra(g, P, f, n, 0.3, 0.7) : p < 0.78 ? fern(g, P, f, n, 0.45, 0.95) : p < 0.95 ? shr(g, P, f, n, 0.6, 1.5) : grm(g, R, x, P[1], z, 1.2 + R() * 1.2, ton(0.98));
        else p < 0.8 ? vis(g, P, f, n, 1.1, 2) : p < 0.92 ? shr(g, P, f, n, 0.8, 1.8) : fern(g, P, f, n, 0.6, 1); } }
  }

  /* The forest seen from above (26. 12. 2026): the roof of the forest as one surface over the real elevation model, from 62 m off the road to the far side of the gorge, the trees of gozd() standing out of it to
     120 m, with a clearing where the river lies open (reka()); and nearer, from where the bank's plants end, a low roof of undergrowth between the trees. Its crowns are a picture of their own, light on top, dark between them. Open where the land cover has no
     trees, low along the river. No collision, no shadow; the longer view (out.fogAt) shows it. The lowest quality has them too since 1. 1. 2027 (beyond the road there was a blank pale surface), from a smaller picture, and for that fewer trees beyond 120 m. How the crowns look from afar is drawn, not measured. */
  let kroT = null;
  function krosnje(low) {   // rgb the crowns from above, alpha their height: where two projections meet on a steep slope, the higher crown covers the lower one
    if (kroT && kroT.low === low) return kroT;
    const N = low ? 256 : 512, M = 72, PX = N / M, R = rng(50651), Z = new Float32Array(N * N), C = new Float32Array(N * N * 3), L = new Float32Array(N * N).fill(0.8), D = new Uint8Array(N * N * 4), W = (v) => v & (N - 1), KU = [];
    for (let k = 0; k < N * N; k++) { C[k * 3] = 0.05; C[k * 3 + 1] = 0.066; C[k * 3 + 2] = 0.037; }
    const dome = ([cx, cy, r, top, c, p1]) => { for (let y = Math.floor(cy - r * 1.15); y <= cy + r * 1.15; y++) for (let x = Math.floor(cx - r * 1.15); x <= cx + r * 1.15; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy, k = W(y) * N + W(x), w = 1 - (dx * dx + dy * dy) / (1.2769 * r * r); if (w <= 0 || top - r * (1 - Math.sqrt(w)) <= Z[k]) continue;   // (off the dome at its widest, 1.13 r, or under a higher one: most of them)
      const q = Math.hypot(dx, dy) / (r * (1 + 0.13 * Math.sin(Math.atan2(dy, dx) * 5 + p1))); if (q >= 1) continue;
      const h = top - r * (1 - Math.sqrt(1 - q * q)); if (h <= Z[k]) continue; Z[k] = h; const g = 0.68 + 0.44 * Math.max(0, 0.77 * Math.sqrt(1 - q * q) + 0.45 * (dy - dx) / r); for (let i = 0; i < 3; i++) C[k * 3 + i] = c[i] * g; } };   // (1. 1. 2027: the sun stands at the picture's -u, +v, as over the track; an even dark rim drew every lump as a cell)
    // (1. 1. 2027: the sizes of the canopy height map's crowns on the far side, 3 to 17 m across, one in sixteen a tree that stands over the rest; five greens, one in a hundred in young bronze leaf)
    const LI = [[0.141, 0.188, 0.082], [0.107, 0.146, 0.067], [0.184, 0.226, 0.092], [0.165, 0.193, 0.12], [0.186, 0.184, 0.112]];
    for (let j = 0; j < 560; j++) { const v = R(), rm = v < 0.7 ? 1.3 + 1.6 * R() : v < 0.94 ? 2.6 + 2.2 * R() : 4.6 + 4 * R(), r = rm * PX, w = R(), l = 0.78 + R() * 0.46, cx = R() * N, cy = R() * N, top = r + (R() * 4 + (v < 0.94 ? 0 : 3 + 5 * R())) * PX, c = mix3(LI[w < 0.45 ? 0 : w < 0.7 ? 1 : w < 0.88 ? 2 : w < 0.99 ? 3 : 4], LI[0], v < 0.7 ? 0.65 : 0), rk = lerp(0.42, 0.23, sstep(1.6, 7, rm));   // (a crown: a dome of lumps, the upper ones lighter)
      for (let k = 0, n = 8 + Math.round(rm * 5); k < n; k++) { const a = R() * TAU, u = Math.sqrt(R()) * 0.8, up = Math.sqrt(1 - u * u), t = (0.62 + 0.5 * up * up) * l * (0.88 + 0.24 * R()); KU.push([cx + Math.cos(a) * u * r, cy + Math.sin(a) * u * r, r * rk * (0.8 + R() * 0.5), top - r * (1 - up) + r * 0.1, [c[0] * t, c[1] * t, c[2] * t], R() * TAU]); } }
    KU.sort((a, b) => b[3] - a[3]).forEach(dome);
    for (let j = 0; j < (low ? 7500 : 30000); j++) { const r = 1.6 + 2.6 * R() * R(), cx = R() * N, cy = R() * N, t = 0.62 + R() * 0.3; for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const dx = x + 0.5 - cx, dy = y + 0.5 - cy, w = 1 - (dx * dx + dy * dy) / (r * r); if (w > 0) L[W(y) * N + W(x)] = t + 0.62 * Math.sqrt(w); } }   // (tufts of leaves, each light in its middle)
    let zm = 0; for (let k = 0; k < N * N; k++) zm = Math.max(zm, Z[k]);
    for (let k = 0; k < N * N; k++) { for (let i = 0; i < 3; i++) D[k * 4 + i] = clamp(Math.round(C[k * 3 + i] * L[k] * 255), 0, 255); D[k * 4 + 3] = clamp(Math.round((Z[k] / zm) * 255), 0, 255); }
    return (kroT = API.ownRnd(() => { const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mip(); t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return { t, M, low }; }));
  }
  /* The Loloipa. The shared code digs its bed (def.riverBeds, OSM) but draws water in lakes only. WorldCover has open water, or ground without trees, beside its line on about an eighth of its length;
     the longest such piece, 160 m, lies ~150 m right of the road across from 640-860 m and is seen from 340 m on. There: water with rapids (the bed falls ~40 m in the first kilometre of the height
     model) between stony banks; everywhere else the crowns close over it. Its width (12 m), its colour and the banks' are assumptions. Gives how open the forest is at a place, 0..1. */
  function reka(root, gm, M) {
    const a = (T.def.riverBeds || [])[0], O = []; if (!a) return () => 0;
    const n = (a.length - 1) / 2, p = (k) => { k = clamp(k, 0, n - 1); const i = Math.min(n - 2, Math.floor(k)), f = k - i; return [lerp(a[1 + 2 * i], a[3 + 2 * i], f), lerp(a[2 + 2 * i], a[4 + 2 * i], f)]; };
    const nr = (k) => { const q = p(k - 1.5), r = p(k + 1.5), l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; }, od = [];
    for (let k = 0; k < n; k++) { const [x, z] = p(k), [u, v] = nr(k); let o = 0; for (let q = -24; q <= 24; q += 4) { const c = vrLC(x + u * q, z + v * q); if (c === 5 || c === 4 || c === 0) o = 1; } od.push(o); if (o) O.push([x, z]); }
    const OFF = [-26, -17, -11.5, -8, -5.5, -2, 2, 5.5, 8, 11.5, 17, 26], NC = OFF.length, P = [], Q = [], C = [], UV = [], I = [], J = [], h = (k, o) => rpHash(Math.round(k * 2) * 7 + 401, Math.round(o * 3) * 11 - 77);
    const rob = [], S = rng(50761), RB = rng(50791), gl = (k) => { let x = 0, z = 0; [1, 2, 3, 2, 1].forEach((w, i) => { const q = p(k + (i - 2) * 0.75); x += q[0] * w / 9; z += q[1] * w / 9; }); return [x, z]; }, sl = rekaSlika();   // (the map's line has a corner every 8 m)
    const lev = (k) => { const q = p(k), w = vrWater(q[0], q[1]); return w.h; };
    for (let k0 = 0; k0 < n; k0++) { if (!od[k0] || (k0 && od[k0 - 1])) continue; let k1 = k0; while (k1 + 1 < n && od[k1 + 1]) k1++;
      const b0 = P.length / 3, A = Math.max(0, k0 - 3), B = Math.min(n - 1, k1 + 3); let r = 0, pot = 0, zad = gl(A);
      for (let k = A; k <= B + 0.01; k += 0.5, r++) { const kon = sstep(0, 4.5, Math.min(k - A, B - k)), q = gl(k), [u, v] = nr(k), y = lev(k), hitro = clamp((lev(Math.max(0, k - 2)) - lev(Math.min(n - 1, k + 2))) / 32 * 14, 0.15, 1), w = 1.6 * (zn(k / 3.3, 71) - 0.5), sir = 0.84 + 0.34 * zn(k / 4.1, 72); pot += Math.hypot(q[0] - zad[0], q[1] - zad[1]); zad = q;
        for (const o0 of OFF) { const voda = Math.abs(o0) < 6.5, gozd = Math.abs(o0) > 12, o = (gozd ? o0 + 5 * (h(k, o0) - 0.5) : o0 * sir + w) * lerp(0.35, 1, kon), x = q[0] + u * o, z = q[1] + v * o, e = h(k + 90, o0), e2 = h(k - 60, o0 + 5);
          P.push(x, voda ? Math.max(y + 0.12 + 0.2 * hitro * zn(k * 1.3, 74), vrGround(x, z) + 0.3) : Math.max(y + 0.1, vrGround(x, z) + (gozd ? (u * o0 < 0 ? 0.3 + 1.2 * e : Math.abs(o0) < 20 ? 2.4 + 2 * e : 10.6 + 5 * e) : 0.25 + 0.4 * e)), z); Q.push(...nrm(voda ? [(zn(k * 1.7, 75) - 0.5) * 0.14, 1, (zn(k * 1.7, 76) - 0.5) * 0.14] : [(e - 0.5) * 0.4, 1, (e2 - 0.5) * 0.4])); UV.push(o0 / 32 + 0.5, pot / 128);
          const c = Array(3).fill(gozd ? (0.95 + 0.45 * e) * (u * o0 < 0 ? 1 : Math.abs(o0) < 20 ? 0.42 : 0.7) : 0.86 + 0.28 * zn(k / 2.9 + (o0 > 0 ? 40 : 0), 77)); C.push(...c); }
        if (r) for (let c = 0; c + 1 < NC; c++) { const s = b0 + r * NC + c, t = s - NC; (c < 2 || c > NC - 4 ? J : I).push(t, t + 1, s, t + 1, s + 1, s); }
        // (bushes hang over the gravel on both sides; away from the road the forest's edge stands as single crowns in front of the wall: on the smooth wall the sheets of mist ended in a straight pale band)
        for (let c = 0; c < 6; c++) { const s = [S(), S(), S(), S(), S(), S(), S()], e = (c > 3 ? (c === 4) === (u > 0) : c % 2) ? 1 : -1, grm = c < 2, dalj = u * e > 0; if (kon < 0.05 || s[0] > (grm ? (dalj ? 0.55 : 0.8) : dalj ? 0.94 : c > 3 ? 0.75 : 0.16)) continue;
          const o = e * (11.3 * sir + (grm ? 0.4 + 2.6 * s[1] : c > 3 ? 7 + 4 * s[1] : dalj ? 1 + 3 * s[1] : 3.4 + 3.4 * s[1])) * lerp(0.5, 1, kon) + w, t = (s[2] - 0.5) * 4.6, x = q[0] + u * o + v * t, z = q[1] + v * o - u * t, m = grm ? 7.5 + 5.5 * s[3] : dalj ? 11 + 7 * s[3] + (c > 3 ? 3 : 0) : 8 + 4 * s[3];
          rob.push([s[4] < 0.5 ? 0 : 1, x, Math.max(vrGround(x, z), y) - (grm ? m * (0.5 + 0.08 * s[6]) : 1), z, s[4] * 70, m * (grm ? 0.5 + 0.26 * s[6] : 0.52 + 0.3 * s[6]), m, (grm ? 0.92 : 0.84) + s[6] * 0.34, s[5], s[1]]); }
        // (and at the water itself low bushes, more on the side seen from the road: the bank's picture alone lay there as a flat olive strip)
        for (let c = 0; c < 4; c++) { const s = [RB(), RB(), RB(), RB(), RB(), RB()], e = c % 2 ? 1 : -1; if (kon < 0.06 || s[0] > (u * e > 0 ? 0.8 : 0.5)) continue;
          const o = e * (7.9 + 2.9 * s[1]) * sir * lerp(0.5, 1, kon) + w, t = (s[2] - 0.5) * 4.4, x = q[0] + u * o + v * t, z = q[1] + v * o - u * t, m = 4.4 + 4 * s[3] * s[3];
          rob.push([s[4] < 0.5 ? 0 : 1, x, Math.max(vrGround(x, z), y) - m * (0.5 + 0.06 * s[5]), z, s[4] * 70, m * (0.64 + 0.28 * s[5]), m, 0.78 + s[5] * 0.4, s[2], s[1]]); } } }
    if (I.length) API.ownRnd(() => { const g = new THREE.BufferGeometry(), at = (m, v) => g.setAttribute(m, new THREE.Float32BufferAttribute(v, 3)); at('position', P); at('normal', Q); at('color', C); g.attributes.color.noSeason = true; g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(I); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: sl, vertexColors: true, side: THREE.DoubleSide })); m.name = 'tapini-reka'; m.matrixAutoUpdate = false; root.add(m);
      // (the forest's edge on both banks, on the side away from the road as tall as the crowns: it hides where the shared mist is cut off; over the same points: the far crowns' own picture)
      const f = new THREE.BufferGeometry(), n = P.length / 3; for (const q of ['position', 'normal']) f.setAttribute(q, g.attributes[q]); const D = C.slice(); for (let i = 0; i < n; i++) if (i % NC === 2 || i % NC === NC - 3) for (let q = 0; q < 3; q++) D[i * 3 + q] *= 0.4; f.setAttribute('color', new THREE.Float32BufferAttribute(D, 3)); f.attributes.color.noSeason = true; f.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: n * 2 }, (v, i) => API.LOD.tier < 2 ? (i % 2 ? -P[(i >> 1) * 3 + 2] : P[(i >> 1) * 3]) / M : i % 2 ? 0 : 1 / M), 2)); f.setAttribute('aGoz', new THREE.Float32BufferAttribute(new Float32Array(n).fill(1), 1)); f.setIndex(J); f.computeBoundingSphere();
      const e = new THREE.Mesh(f, gm); e.name = 'tapini-reka-rob'; e.matrixAutoUpdate = false; root.add(e); World.ext.tapini.reka = { tris: I.length / 3, open: O.length }; });
    return Object.assign((x, z) => { let b = 1e9; for (const q of O) b = Math.min(b, (q[0] - x) ** 2 + (q[1] - z) ** 2); return 1 - sstep(20, 24, Math.sqrt(b)); }, { rob });
  }
  // The river's picture (1. 1. 2027), 32 m across the bed and 128 m along it, downstream: a mountain stream falling some forty metres in a kilometre. Every 8 to 16 m a sill of boulders, white water below it that runs out into threads, then a darker brown-green pool; grey boulders in the bed and on the banks, gravel only in bars, between them the plants come down to the water. Seen from 200 m and more: an even grey band with single white marks looked like a road
  function rekaSlika() {
    const W = 128, H = 512, PX = W / 32, R = rng(50711), C = new Float32Array(W * H * 3), D = new Uint8Array(W * H * 4), put = (k, c, a) => { for (let i = 0; i < 3; i++) C[k + i] = lerp(C[k + i], c[i], a); };
    const s2 = (x, v, f, k) => { const i = Math.floor(x), a = x - i, t = v * f, j = Math.floor(t), b = t - j, u = a * a * (3 - 2 * a), w = b * b * (3 - 2 * b), h = (p, q) => rpHash(p * 37 + k, q % f + k * 3); return lerp(lerp(h(i, j), h(i + 1, j), u), lerp(h(i, j + 1), h(i + 1, j + 1), u), w); };   // (value noise, closed along the river)
    const rob = (v, s) => 4.4 + 2.5 * s2(s * 9 + 0.5, v, 9, 84) + 1.5 * s2(s * 9 + 20.5, v, 31, 85), PR = [];   // (the water's edge on either side; the sills: place, strength, line across the bed)
    for (let y = 2; y < 122; y += 5 + 12 * R()) { const a = (R() - 0.5) * 6, p = R() * TAU, q = R() * TAU; PR.push({ y, m: 0.25 + 0.65 * R(), l: (o) => y + a * o / 6 + 1.2 * Math.sin(o * 0.9 + p) + 0.6 * Math.sin(o * 2.3 + q) }); }
    for (let x = 0; x < W; x++) { const o = (x + 0.5) / PX - 16, L = PR.map((s) => s.l(o));
      for (let y = 0; y < H; y++) { const v = y / H, k = (y * W + x) * 3, d = Math.abs(o) - rob(v, o > 0 ? 1 : 0), m = s2(o * 2.7, v, 251, 89); let c;
        if (d < 0) { let b = 0; for (let i = 0; i < PR.length; i++) { const e = ((y / PX - L[i]) % 128 + 128) % 128; b = Math.max(b, PR[i].m * Math.min(1, e * 1.6) * (1 - sstep(1, 3.5 + 6 * PR[i].m, e))); }
          const f = s2(o * 1.5, v, 23, 86) * 0.34 + s2(o * 3.1, v, 47, 87) * 0.36 + m * 0.3;
          c = mix3(mix3([0.15, 0.145, 0.095], [0.05, 0.068, 0.047], sstep(0, 2.2, -d)), [0.5, 0.54, 0.51], sstep(0.68 - 0.5 * b, 0.94 - 0.4 * b, f) * (0.5 + 0.4 * b)); }
        else { const n = s2(o * 1.1, v, 97, 88), g = sstep(0.42, 0.6, s2(o > 0 ? 60.5 : 70.5, v, 13, 83) + (n - 0.5) * 0.5) * (1 - sstep(1.6, 3.4, d + 2 * (n - 0.5)));   // (g: bare gravel)
          c = mul3(mix3(mix3([0.03, 0.042, 0.018], [0.07, 0.095, 0.035], m), mix3([0.2, 0.19, 0.155], [0.36, 0.345, 0.3], m * m), g), (0.7 + 0.5 * m) * lerp(0.5, 1, sstep(0, 0.9, d))); }
        C[k] = c[0]; C[k + 1] = c[1]; C[k + 2] = c[2]; } }
    const kam = (o, y, r) => { const s = 0.1 + 0.5 * R(), w = Math.abs(o) < rob(y / 128, o > 0 ? 1 : 0), cx = (o + 16) * PX, cy = y * PX, q0 = r * PX, l = (1 + 3.5 * R()) * PX, g = 0.24 + 0.22 * R(), p = R() * TAU;
      for (let y = Math.floor(cy - q0 * 1.5); y <= cy + (w ? q0 + l : q0); y++) for (let x = Math.max(0, Math.floor(cx - q0 * 1.5)); x <= Math.min(W - 1, cx + q0 * 1.5); x++) { const dx = (x + 0.5 - cx) / q0, dy = (y + 0.5 - cy) / q0, q = Math.hypot(dx, dy) * (1 + 0.18 * Math.sin(Math.atan2(dy, dx) * 3 + p)), k = (((y % H) + H) % H * W + x) * 3;
        if (q < 1) put(k, mul3([1, 0.98, 0.9], g * (0.4 + 0.95 * clamp(0.5 * Math.sqrt(1 - q * q) + 0.5 * (dx - dy), 0, 1.1))), 1);   // (the sun from upstream and from the road's side)
        else if (w) put(k, [0.5, 0.54, 0.51], dy < 0 ? 0.5 * (1 - sstep(1, 1.45, q)) : s * (1 - sstep(0.3, 1.1, Math.abs(dx) * (0.8 + 0.9 * dy * q0 / l) + 0.35 * s2(x * 0.9, ((y % H) + H) % H / H, 128, 90))) * Math.max(0, 1 - dy * q0 / (q0 + l))); } };
    for (const s of PR) for (let o = -6.5 + R(); o < 6.5; o += 0.9 + 1.9 * R()) kam(o, s.l(o) - 0.5 + 0.9 * (R() - 0.5), 0.4 + 1.1 * R() * R());   // (a sill is made of boulders)
    for (let j = 0; j < 230; j++) { const b = R(), s = R() < 0.5 ? -1 : 1, y = R() * 128, e = rob(y / 128, s > 0 ? 1 : 0); kam(b < 0.42 ? s * (e + (R() - 0.5) * 1.8) : b < 0.7 ? s * e * R() : s * (e + 2.6 * R()), y, 0.28 + 1.25 * R() ** 3); }
    // (plants on the banks: single bushes and tufts, lit from above and upstream, dark between them; some lean out over the water. Every five to ten metres sun and the shade of the trees take turns: an even green read as a mown strip)
    for (let j = 0; j < 520; j++) { const s = R() < 0.5 ? -1 : 1, y = R() * 128, e = rob(y / 128, s > 0 ? 1 : 0), r = 0.5 + 2 * R() * R(), o = s * (e + 0.1 * r + (11.6 - e) * R() ** 0.8), g = s2(o > 0 ? 60.5 : 70.5, y / 128, 13, 83), sv = sstep(0.36, 0.62, s2(o > 0 ? 80.5 : 90.5, y / 128, 19, 108) + 0.2 * (R() - 0.5)), t = mix3([0.085, 0.14, 0.045], [0.19, 0.205, 0.08], R() * (0.3 + 0.7 * sv)), a = (0.42 + 0.3 * R()) * (1 + 0.95 * sv); if (g > 0.5 && R() < 0.8 && Math.abs(o) < e + 2.6) continue;
      const cx = (o + 16) * PX, cy = y * PX, q0 = r * PX; for (let y = Math.floor(cy - q0 * 1.3); y <= cy + q0 * 1.3; y++) for (let x = Math.max(0, Math.floor(cx - q0 * 1.3)); x <= Math.min(W - 1, cx + q0 * 1.3); x++) { const dx = (x + 0.5 - cx) / q0, dy = (y + 0.5 - cy) / q0, yy = ((y % H) + H) % H, m = rpHash(x * 3 + 7, yy * 5 + 1), q = Math.hypot(dx, dy) * (0.8 + 0.45 * m); if (q < 1) put((yy * W + x) * 3, mul3(t, a * (0.35 + 0.95 * clamp(0.55 * Math.sqrt(1 - q * q) + 0.35 * (dx - dy), 0, 1.1)) * (0.75 + 0.5 * m)), 1); } }
    for (let k = 0; k < W * H; k++) { for (let i = 0; i < 3; i++) D[k * 4 + i] = clamp(Math.round(C[k * 3 + i] * 255), 0, 255); D[k * 4 + 3] = 255; }
    return API.ownRnd(() => { const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mip(); t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t; });
  }
  // The slope under the road's last 400 m, seen from up to 560 m before it along the ground: there the roof of dalec() alone was drawn out into dark streaks. The far trees stand on over it, from where gozd() thins out to 206 m from the road (1. 1. 2027)
  function obronek(out, root, LM, odp) {
    const kosi = () => API.ownRnd(() => DALJNA.map((g) => { const t = new API.IChunks(g(), LM, 192); t.th = 0; return t; })), low = API.LOD.tier === 0, L = [], R = rng(50701), tk = kosi(), n0 = root.children.length, K = 8.4, TD = [0.95, 0.93, 0.8];
    for (let z = -712; z < -290; z += K) for (let x = 110; x < 420; x += K) {
      const a = x + (R() - 0.5) * 7, b = z + (R() - 0.5) * 7, r = [R(), R(), R(), R(), R(), R()], d = vrDist(a, b);
      if (d < 62 || d > 206 || vrLC(a, b) < 1 || vrLC(a, b) > 2 || odp(a, b) > 0.01) continue;
      const h = (r[0] < 0.14 ? 24 : 16) * (0.85 + 0.4 * r[1]), lit = 0.84 + r[2] * 0.36, kr = [a, vrGround(a, b) - 1, b, r[4] * 70, h * (0.5 + 0.32 * r[2]), h, krosTon(lit, r[1], TONI(r[5]).map((v, i) => v * TD[i]))];
      if (low) { kr[4] *= 1.15; L.push(kr); } else tk[r[3] < 0.58 ? 0 : 1].add(...kr); World.ext.tapini.dalec.trees = (World.ext.tapini.dalec.trees || 0) + 1; }
    if (low) { daljne(out, root, LM, 192, L, null); return; }   // (the lowest quality: the crowns alone)
    const tr = kosi(); for (const [m, x, y, z, a, w, h, l, p, q] of odp.rob || []) tr[m].add(x, y, z, a, w, h, krosTon(l, p, TONI(q).map((v, i) => v * TD[i])));   // (the river's banks)
    API.ownRnd(() => { for (const t of tk) t.addTo(root, false); }); const n2 = root.children.length; API.ownRnd(() => { for (const t of tr) t.addTo(root, false); });
    const M = root.children.slice(n0, n2), B = root.children.slice(n2), prev = out.dyn.afterCam;
    out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); const z = cam.position.z; for (const m of M) m.visible = z < -40; for (const m of B) m.visible = z < -85; };
    /* The flat floor of the gorge, 300-360 m off, seen from 140-270 m at some 20 degrees (1. 1. 2027): the crowns' picture lay there in flat smears. So trees stand on it, 15 to 30 m tall as in the satellite's map of crown heights */
    const D = rng(50781), td = kosi(), n1 = root.children.length;
    const od = (x, z) => { let b = 1e9; for (let i = 0; i < T.N; i += 8) b = Math.min(b, (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2); return Math.sqrt(b); };
    for (let z = -250; z < 100; z += 9) for (let x = 400; x < 562; x += 9) {
      const a = x + (D() - 0.5) * 7.5, b = z + (D() - 0.5) * 7.5, r = [D(), D(), D(), D(), D(), D()], h = 15 + 15 * r[0] * r[0];
      if (x < (z > -30 ? 400 : 462) || od(a, b) < 190 || Math.hypot(API.vrDem(a + 14, b) - API.vrDem(a - 14, b), API.vrDem(a, b + 14) - API.vrDem(a, b - 14)) > 12) continue;
      td[r[3] < 0.58 ? 0 : 1].add(a, API.vrDem(a, b) - 1, b, r[4] * 70, (9.5 + 5 * r[2]) * (0.6 + 0.02 * h), h, krosTon(0.84 + r[2] * 0.36, r[1], TONI(r[5]).map((v, i) => v * TD[i]))); }
    API.ownRnd(() => { for (const t of td) t.addTo(root, false); }); const N = root.children.slice(n1), pred = out.dyn.afterCam;
    out.dyn.afterCam = (cam, car) => { pred(cam, car); const v = cam.position.x > 95 && cam.position.z > -58; for (const m of N) m.visible = v; };
  }
  /* ---- the shared mesh of the ground lies under the nets: 46 thousand triangles, a tenth of a frame on NIZKA, and all that was ever seen of them (counted along the whole road) are cracks between the nets. So it is drawn only past the finish, where the nets end; elsewhere a coarse dark net a little lower closes the cracks ---- */
  function podlaga(out, root) {
    const M = 25, H = new Map(), P = [], I = [], N = new Map();
    for (const m of out.ground.children) { const g = m.geometry.attributes.position; if (m.geometry.boundingSphere.center.z < -640) continue; m.visible = false;
      for (let n = 0; n < g.count; n++) { const x = g.getX(n) / M, z = g.getZ(n) / M, y = g.getY(n) - 2; for (const i of [Math.floor(x), Math.ceil(x)]) for (const j of [Math.floor(z), Math.ceil(z)]) { const k = i * 4096 + j; if (!(H.get(k) <= y)) H.set(k, y); } } }
    for (const [k, y] of H) { const i = Math.round(k / 4096); N.set(k, P.length / 3); P.push(i * M, y, (k - i * 4096) * M); }
    for (const k of H.keys()) { const a = N.get(k), b = N.get(k + 1), c = N.get(k + 4096), d = N.get(k + 4097); if (b !== undefined && c !== undefined && d !== undefined) I.push(a, b, c, c, b, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x232b18 })); m.name = 'tapini-podlaga'; m.matrixAutoUpdate = false; root.add(m);
  }
  function dalec(ctx, LM) {
    const { root, out } = ctx, low = API.LOD.tier === 0, G = API.VR.G, st = World.ext.tapini.dalec = { tris: 0, meshes: 0 };
    const hs = (a, b) => rpHash(a * 3 + 911, b * 5 - 377);
    // the roof's picture lies square to the way the chase camera sees a face (1. 1. 2027: laid from above it ran out into streaks on every slope that falls away beside the road, seen at 4 to 19 degrees from 200 to 600 m):
    // the camera's stands along the road, which is driven one way only; a face's mean direction over the stands that have it in the frame, by its area on the screen, turned to at least 20 degrees from the face; in
    // sixteen bearings and three pitches, and the first one from above. The picture's painted sun stays on the world sun's side: mirrored where that is on the right
    const ena = API.LOD.tier < 2, SMERI = [[1, 0, 0, 0, 0, -1]], STO = [];
    for (let j = 0; j < 48; j++) { const a = (j % 16) * TAU / 16, p = [0.33, 0.62, 0.95][j >> 4], rx = -Math.cos(a), rz = Math.sin(a), z = rx + rz > 0 ? 1 : -1; SMERI.push([rx * z, 0, rz * z, rz * Math.sin(p) * 1.2, Math.cos(p) * 1.2, -rx * Math.sin(p) * 1.2]); }
    if (ena) STO.push(...stojisca());
    const pogled = (W, K, x0, z0, H) => { const zn = new Map(), pog = (k) => { let s = zn.get(k); if (s) return s; const i = k % W, x = x0 + i * K, z = z0 + (k - i) / W * K, y = H[k], n = nrm([H[k - 1] - H[k + 1] || 0, 2 * K, H[k - W] - H[k + W] || 0]); s = [0, 0, 0];
        for (const [cx, cy, cz, rx, , hx] of STO) { const hz = -rx, dx = x - cx, dy = y - cy, dz = z - cz, u = dx * hx + dz * hz, f = 0.808 * u - 0.589 * dy; if (f < 20 || Math.abs(dz * hx - dx * hz) > 0.95 * f || Math.abs(0.589 * u + 0.808 * dy) > 0.43 * f) continue; const l = Math.hypot(dx, dy, dz), c = -(n[0] * dx + n[1] * dy + n[2] * dz) / l, w = Math.max(0, c) / (l * l * l); s[0] += dx * w; s[1] += dy * w; s[2] += dz * w; }
        const l = Math.hypot(...s); if (l > 0) { const c = Math.max(0, 0.34 + (s[0] * n[0] + s[1] * n[1] + s[2] * n[2]) / l); for (let j = 0; j < 3; j++) s[j] = s[j] / l - n[j] * c; } zn.set(k, s); return s; };
      return (t) => { const a = pog(t[0]), b = pog(t[1]), c = pog(t[2]), x = a[0] + b[0] + c[0], y = a[1] + b[1] + c[1], z = a[2] + b[2] + c[2], p = Math.atan2(-y, Math.hypot(x, z)); return !(p < 1.15) || !(x || z) ? 0 : 1 + (Math.round(Math.atan2(x, z) / TAU * 16) + 16) % 16 + (p < 0.47 ? 0 : p < 0.78 ? 16 : 32); }; };
    // a net of K m, od(x, z, d) metres past its beginning and at most D1 m off the road, up(o, r, f, d, x, z) metres over the ground (o: od, r: chance, f: the forest's share); its material, whether it takes
    // shadows (then it bears the undergrowth's picture, in the strip's patches: krpi), and bar(x, z, f, d, i, j): a vertex's uv, colour and aGoz
    // (1. 1. 2027: the shared code digs the river's bed along its line in OSM, which runs over the foot of the far slope across from 100-250 m: up to 82 m deep there. The forest keeps to the elevation model)
    const streha = (K, od, D1, up, mt, sen, bar) => { const x0 = G.x0 + 10, z0 = G.z0 + 10, nx = Math.floor(((G.nx - 1) * API.VRC - 20) / K), nz = Math.floor(((G.nz - 1) * API.VRC - 20) / K), PAS = Math.round(264 / K), W = nx + 1, H = new Float32Array(W * (nz + 1)), A = new Float32Array(W * (nz + 1)), DD = new Float32Array(W * (nz + 1)).fill(1e4), OD = new Float32Array(W * (nz + 1)).fill(-1), ok = new Uint8Array(W * (nz + 1));
      for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * K, z = z0 + j * K, k = j * W + i, d = DD[k] = vrDist(x, z), o = OD[k] = d > D1 + 3 * K ? -1 : od(x, z, d); if (o < -3 * K || d > D1 + 3 * K) continue;
        const f = A[k] = clamp(vrLCf(x, z, 1) + vrLCf(x, z, 2) * 0.55, 0, 1); H[k] = (d < 110 ? vrGround(x, z) : d < 240 ? Math.max(vrGround(x, z), API.vrDem(x, z) - (z < -200 ? 14 : 14 - 12 * sstep(110, 180, d))) : API.vrDem(x, z)) + up(o, hs(i, j), f, d, x, z); ok[k] = 1; }
      const kje = new Map(), cesta = (k) => { let q = kje.get(k); if (q) return q; const x = x0 + k % W * K, z = z0 + Math.floor(k / W) * K; let i = 0, l = 1e9; for (let j = 0; j < T.N; j += 4) { const d = (x - T.px[j]) ** 2 + (z - T.pz[j]) ** 2; if (d < l) { l = d; i = j; } }   // (a node's metres along the road, and its side)
        const dx = x - T.px[i], dz = z - T.pz[i]; kje.set(k, q = [i * T.ds + clamp(dx * T.nz[i] - dz * T.nx[i], -2 * T.ds, 2 * T.ds), dx * T.nx[i] + dz * T.nz[i] > 0 ? 1 : 0]); return q; };
      const smer = pogled(W, K, x0, z0, H);
      for (let r0 = 0; r0 < nz; r0 += PAS) { const P = [], Q = [], U = [], Z = [], S = [], C = [], D = [], I = [], id = new Map();
        const v = (k, n) => { const q = k * 1024 + n, i = k % W, j = (k - i) / W; if (id.has(q)) return id.get(q); const f = A[k], h = H[k], hl = i > 0 && H[k - 1] ? H[k - 1] : h, hr = i < nx && H[k + 1] ? H[k + 1] : h, hu = j > 0 && H[k - W] ? H[k - W] : h, hd = j < nz && H[k + W] ? H[k + W] : h;
          const x = x0 + i * K, z = z0 + j * K, b = bar(x, z, f, DD[k], i, j); P.push(x, h, z); Q.push(...nrm([hl - hr, 2 * K, hu - hd])); if (sen) { const r = krpi(x, h, z, cesta(k)[0], n % 2, n >> 1); U.push(r[0], r[1]); S.push(r[2], r[3], r[4]); Z.push(x / 7, z / 7); } else if (ena) { const r = SMERI[n]; U.push((x * r[0] + z * r[2]) * b[0], (x * r[3] + h * r[4] + z * r[5]) * b[0]); } else U.push(b[0], b[1]); C.push(b[2], b[3], b[4]); D.push(b[5]); id.set(q, P.length / 3 - 1); return P.length / 3 - 1; };
        for (let j = r0; j < Math.min(nz, r0 + PAS); j++) for (let i = 0; i < nx; i++) { const k = j * W + i, o = Math.min(OD[k], OD[k + 1], OD[k + W], OD[k + W + 1]), dm = Math.max(DD[k], DD[k + 1], DD[k + W], DD[k + W + 1]); if (o < 0 || dm > D1) continue;
          for (const t of [[k, k + W, k + 1], [k + 1, k + W, k + W + 1]]) { const c = sen ? t.map(cesta) : 0, n = sen ? 2 * Math.max(0, Math.floor(kr8((c[0][0] + c[1][0] + c[2][0]) / 3))) + c[0][1] : ena ? smer(t) : 0; for (const q of t) I.push(v(q, n)); } }
        if (!I.length) continue;
        API.ownRnd(() => { const g = new THREE.BufferGeometry(), at = (n, a, c) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, c)); at('position', P, 3); at('normal', Q, 3); at('uv', U, 2); if (sen) { at('aGol', Z, 2); at('aKr', S, 3); } at('color', C, 3); at('aGoz', D, 1); g.attributes.color.noSeason = true; g.setIndex(I); g.computeBoundingSphere();
          const q = new THREE.Mesh(g, mt); q.name = 'tapini-dalec'; q.receiveShadow = sen; q.matrixAutoUpdate = false; root.add(q); st.tris += I.length / 3; st.meshes++; }); } };
    // the undergrowth between the trees, from under the strip's outer edge on, with the strip's own picture (tall grass where no forest stands); at its end the terrain's colour
    const T0 = tlaSliki(low).mean;
    // (a cell is left out as soon as one of its corners lies before the net's beginning, so it begins anywhere within the first 5 to 7 m: it stays 1.6 m under the ground that far, 9 m before the bank's end on the right and 11 m on the left)
    streha(5, (x, z, d) => { const n = vrNear(x, z); return n.i < 0 ? d - 21 : n.d - pasO[n.lat > 0 ? 1 : 0][n.i * PK + PK - 1] + (n.lat > 0 ? 9 : 11); }, DALEC + 18, (o, r, f) => lerp(-1.6, lerp(0.35, 0.8 + 1.5 * r, sstep(0.1, 0.6, f)), sstep(1.2, 8.8, o)), basMat(low), true,
      (x, z, f, d) => { const c = odten(x, z), g = ctx.gColAt(x, z), w = sstep(DALEC + (low ? 2 : 10), DALEC + (low ? 16 : 24), d); return [0, 0, ...[0, 1, 2].map((j) => lerp(c[j], clamp(g[j] / T0[j], 0.3, 3), w)), 1]; });
    // the crowns (a forest ends with a step, not a ramp; over the shared mist sheets, which lie 2, 6 and 10 m over the ground: a sloping roof cut them into pale shards)
    // (open land within the mist's reach lies as high as the crowns for the same reason; over the river's open pieces the roof goes under the ground)
    const { t, M } = krosnje(low), m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true });   // (no userData.wet: leaves do not darken in the rain as the ground does, and the real trees in front of this roof do not either)
    const odp = reka(root, m, M);
    m.onBeforeCompile = (sh) => {   // (uv.x: turns of the picture per metre; on VISOKA three projections, for a slope of any steepness; ena: below it one reading, the picture laid along the camera's view, pogled)
      sh.vertexShader = 'attribute float aGoz;\nvarying float vGoz; varying vec3 vKP; varying vec3 vKN;\n' + sh.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvKP = position * uv.x; vKN = normal; vGoz = aGoz;');
      sh.fragmentShader = 'varying float vGoz; varying vec3 vKP; varying vec3 vKN;\n' + sh.fragmentShader.replace('#include <map_fragment>', ena ? 'diffuseColor.rgb *= mix(vec3(1.0), texture2D(map, vUv).rgb, vGoz);' : 'vec3 kn = normalize(vKN); kn *= kn; vec4 ka = texture2D(map, vKP.xz * vec2(1.0, -1.0)), kb = texture2D(map, vKP.zy + 0.37), kc = texture2D(map, vKP.xy + 0.71); vec3 kh = (vec3(ka.a, kb.a, kc.a) + 0.2) * vec3(kn.y * 1.5, kn.x, kn.z);\ndiffuseColor.rgb *= mix(vec3(1.0), kh.x > max(kh.y, kh.z) ? ka.rgb : kh.y > kh.z ? kb.rgb : kc.rgb, vGoz);'); sh.fragmentShader = vzorec(sh.fragmentShader, SRED.dalec); };
    m.customProgramCacheKey = () => 'tapiniDalec' + (ena ? 1 : '');
    streha(low ? 24 : 12, (x, z, d) => d - DALEC + 15, 660, (o, r, f, d, x, z) => lerp(lerp(-3, lerp(10.8 - 10 * sstep(280, 330, d), (d > 130 ? 11.5 : 10.8) + 6 * r, sstep(0.3, 0.6, f)), sstep(17, 41, o)), -6, odp(x, z)), m, false,   // (the first 17 m lie under the ground: no corner of a cell hangs over it)
      (x, z, f) => { const c = (API.vrDem(x - 30, z) + API.vrDem(x + 30, z) + API.vrDem(x, z - 30) + API.vrDem(x, z + 30)) / 4 - API.vrDem(x, z), w = clamp(-c / 5, 0, 1), q = (0.84 + 0.32 * sum2(x / 70, z / 70)) * (0.9 + 0.2 * sum2(x / 27 + 57, z / 27)) * (1 - 0.26 * clamp(c / 4, -0.8, 1)); return [1 / M, 0, lerp(0.66, 1.06, f) * q * lerp(0.97, 1.05, w), lerp(0.76, 1, f) * q, lerp(0.4, 1, f) * q * lerp(1.02, 0.94, w), lerp(0.75, 1, f)]; });   // (c: metres the slope lies under its surroundings: gullies darker, spurs lighter and yellower; it had squares of 32 m)
    out.fogAt = () => 3.4; for (const [S, L, M] of gozdni) daljne(out, root, LM, S, L, M); gozdni = null;
    obronek(out, root, LM, odp); if (!low) oblaki(root);
  }

  /* Shreds of cloud on the gorge's far side (28. 12. 2026): sheets that lie on the slope across the Loloipa, over its crowns, one mesh. After rain such cloud hangs on the forested slopes of wet mountains;
     no source tells of it at Tapini itself: an assumption. Lit like the land, so it is grey at dusk. */
  let oblT = null;
  function oblak() { if (oblT) return oblT; const W = 256, H = 64, D = new Uint8Array(W * H * 4), f = (x, y, k) => { const a = Math.floor(x), b = Math.floor(y), p = x - a, q = y - b, u = p * p * (3 - 2 * p), v = q * q * (3 - 2 * q), h = (i, j) => rpHash(i * 7 + k, j * 13 - k); return lerp(lerp(h(a, b), h(a + 1, b), u), lerp(h(a, b + 1), h(a + 1, b + 1), u), v); };
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const u = i / W * 2 % 1, k = i * 2 < W ? 151 : 171, v = j / H, n = f(u * 7, v * 3, k) * 0.5 + f(u * 15, v * 6, k + 1) * 0.3 + f(u * 31, v * 13, k + 2) * 0.2, e = 1 - Math.hypot((u - 0.5) * 2, (v - 0.42) * (v > 0.42 ? 1.75 : 2.4)), o = (j * W + i) * 4; D[o] = D[o + 1] = D[o + 2] = 255; D[o + 3] = 255 * sstep(0.3, 1.15, n + e * 0.75 - 0.12) * sstep(0, 0.3, e); }
    const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat); t.magFilter = THREE.LinearFilter; t.minFilter = mip(); t.generateMipmaps = true; t.needsUpdate = true; return (oblT = t); }
  function oblaki(root) {
    const R = rng(50941), G = API.VR.G, X1 = G.x0 + (G.nx - 1) * API.VRC - 20, Z1 = G.z0 + (G.nz - 1) * API.VRC - 20, P = [], U = [], I = [], NU = 10, NV = 4, inn = (x, z) => x > G.x0 + 20 && z > G.z0 + 20 && x < X1 && z < Z1, st = World.ext.tapini.oblaki = { n: 0 };
    // where the camera behind the car sees that slope: a ray from it, to the right and down, meets the land beyond the river (seen from the road the slope above it is out of the picture)
    for (const [sm, vb, dol] of [[330, 30, 0.26], [410, 27, 0.27], [450, 24, 0.22], [560, 32, 0.27], [640, 27, 0.25], [690, 24, 0.24], [735, 30, 0.3], [795, 25, 0.23], [850, 30, 0.28]]) { const s = T.startS + sm; if (s > T.len - 10) break; const q = crAt(s), y0 = T.hy[T.idx(s)] + 9, a0 = vb * Math.PI / 180, dx = q.tx * Math.cos(a0) + q.nx * Math.sin(a0), dz = q.tz * Math.cos(a0) + q.nz * Math.sin(a0);
      let L = 0, l0 = 70, hd = 1e9; for (let l = 40; l < 480; l += 5) { const x = q.px + dx * l, z = q.pz + dz * l; if (!inn(x, z)) break; const y = API.vrDem(x, z); if (y < hd) { hd = y; l0 = l; } }   // (l0: the river)
      for (let l = l0 + 5; l < 480; l += 5) { const x = q.px + dx * l, z = q.pz + dz * l; if (!inn(x, z)) break; if (API.vrDem(x, z) + 14 > y0 - dol * l) { L = l; break; } } if (!L) continue;
      const cx = q.px + dx * L, cz = q.pz + dz * L; const nn = vrNear(cx, cz); if (nn.i >= 0 && nn.d < 110) continue; const e = 12, gx = API.vrDem(cx + e, cz) - API.vrDem(cx - e, cz), gz = API.vrDem(cx, cz + e) - API.vrDem(cx, cz - e), gl = Math.hypot(gx, gz) || 1, ux = gx / gl, uz = gz / gl;
      const hw = L * (0.2 + R() * 0.1), up = L * (0.13 + R() * 0.05), b = P.length / 3, k = R() < 0.5 ? 0 : 0.5, m = R() < 0.5; let ok = true; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const a = (i / NU * 2 - 1) * hw, o = (j / NV - 0.5) * up, x = cx + ux * o - uz * a, z = cz + uz * o + ux * a; if (!inn(x, z)) ok = false; P.push(x, API.vrDem(x, z) + 27 + 3 * Math.sin(i * 1.3 + s), z); U.push(k + 0.5 * (0.02 + 0.96 * (m ? 1 - i / NU : i / NU)), 0.02 + 0.96 * j / NV); }
      if (!ok) { P.length = b * 3; U.length = b * 2; continue; } for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = b + j * (NU + 1) + i, c = a + NU + 1; I.push(a, a + 1, c, a + 1, c + 1, c); } st.n++; }
    if (!I.length) return; API.ownRnd(() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(P.map((v, i) => +(i % 3 === 1)), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeBoundingSphere();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: oblak(), color: 0xffffff, transparent: true, opacity: 0.72, depthWrite: false, side: THREE.DoubleSide })); m.name = 'tapini-oblaki'; m.matrixAutoUpdate = false; root.add(m); });
  }

  /* ---- The road's surface (25. 12. 2026). The road was cut by a bulldozer and never paved (docs/proge/tapini.md): the trucks' wheels have worn two
     deep ruts into the clay, the mud squeezed out of them dries as a paler rim, a dry ridge with stones and a little grass stays between them; beside
     them loose earth, and grass and leaf litter creep in over the road's edge. The worst mud is bridged with logs laid across. Colour and low scenery
     only: the road's height, width and grip stay the game's (the dips in which the water stands are the track's own def.bumps). No source says how
     deep the ruts are nor what colour the mud is: an estimate, in the grey-brown of the Odločitve card "barva ceste" 2. ---- */
  const RUT = 0.95, TILE = 17.6, WR = 2.2, WE = 3;   // (m: a wheel's rut from the line the trucks drive, the texture's length along the road, the half width of its rutted half, the width of its edge half)
  const CLAY = [0.335, 0.29, 0.235], DRY = [0.45, 0.39, 0.31], WET = [0.19, 0.155, 0.115], LITTER = [0.205, 0.16, 0.108], BLADE = [0.17, 0.215, 0.095], STRAW = [0.3, 0.28, 0.16];
  const glinaT = {};
  function glina(low) {   // one texture with alpha: its left half the ruts (4.4 m wide), its right half the road's ragged edge (3 m, from inside to outside); it repeats along the road
    if (glinaT[+low]) return glinaT[+low];
    const H = low ? 512 : 1024, W = H / 2, HW = W / 2, D = new Uint8Array(W * H * 4), PX = H / TILE;
    const vn = (cu, cv, seed) => { const q = rng(seed), g = new Float32Array((cu + 1) * cv); for (let k = 0; k < g.length; k++) g[k] = q();   // (value noise, cu x cv cells over a half, periodic along the road)
      return (i, j) => { const a = i / HW * cu, b = j / H * cv, m = a | 0, n = b | 0, fu = a - m, fv = b - n, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv), p = n * (cu + 1) + m, r = ((n + 1) % cv) * (cu + 1) + m;
        const t = g[p] + (g[p + 1] - g[p]) * su; return t + (g[r] + (g[r + 1] - g[r]) * su - t) * sv; }; };
    const line = (cv, seed) => { const f = vn(1, cv, seed), a = new Float32Array(H); for (let j = 0; j < H; j++) a[j] = f(0, j); return a; };
    let R = 0, G = 0, B = 0; const mix = (c, t) => { R += (c[0] - R) * t; G += (c[1] - G) * t; B += (c[2] - B) * t; };
    const set = (i, j, a) => { const o = (j * W + i) * 4; D[o] = clamp(R * 255, 0, 255); D[o + 1] = clamp(G * 255, 0, 255); D[o + 2] = clamp(B * 255, 0, 255); D[o + 3] = clamp(a * 255, 0, 255); };
    const n1 = vn(3, 9, 50801), n2 = vn(14, 56, 50802), n3 = vn(60, 240, 50803), n4 = vn(8, 22, 50804), n5 = vn(128, 120, 50805);
    const l1 = line(7, 50811), l2 = line(23, 50812), l3 = line(6, 50813), l4 = line(19, 50814), l5 = line(11, 50815), l6 = line(41, 50816);
    const wa = [new Float32Array(H), new Float32Array(H)];   // (the ruts' wander left and right: the puddles lie in them)
    for (let j = 0; j < H; j++) { wa[0][j] = (l1[j] - 0.5) * 0.3 + (l2[j] - 0.5) * 0.12; wa[1][j] = (l1[j] - 0.5) * 0.22 + (l4[j] - 0.5) * 0.14; }
    const vis = new Float32Array(HW * H), trav = new Float32Array(HW * H), travR = new Float32Array(HW * H), suho = new Float32Array(HW * H);   // (round 5: how high the clay stands, where the grass grows and where the clay has dried, for the passes below)
    for (let j = 0; j < H; j++) for (let i = 0; i < HW; i++) {
      const big = n1(i, j), n = n2(i, j), f = n3(i, j), m = n4(i, j), fine = n5(i, j);
      {   // the ruts
        const x = (i + 0.5) / HW * 2 * WR - WR, sg = x < 0 ? 0 : 1, e = Math.abs(x - (sg ? RUT : -RUT) - wa[sg][j]), hw = 0.23 + 0.19 * (sg ? l3[j] : l5[j]), en = e + (n - 0.5) * 0.2 + (f - 0.5) * 0.09, ax = Math.abs(x), path = 1 - sstep(0.3, 1, e + (big - 0.5) * 0.5 + (n - 0.5) * 0.3);
        const deep = 1 - sstep(hw * 0.55, hw * 1.2, en), rim = sstep(hw * 0.95, hw * 1.35, en) * (1 - sstep(hw * 1.5, hw * 2.9, en)) * sstep(0.2, 0.7, m), k = 0.8 + big * 0.18 + n * 0.12 + f * 0.14 + (fine - 0.5) * 0.14;
        R = CLAY[0] * k; G = CLAY[1] * k; B = CLAY[2] * k;
        const mid = 1 - sstep(0.22, 0.5, ax + (n - 0.5) * 0.3); mix(WET, path * 0.42);
        mix(DRY, Math.max(rim * 0.62, mid * 0.3 * (0.5 + f))); mix(WET, deep * (0.62 + 0.36 * sstep(0.3, 0.65, m)));
        const luz = deep * sstep(0.56, 0.74, m * 0.7 + n * 0.3); mix([0.36, 0.34, 0.31], luz * (0.2 + 0.3 * sstep(0.45, 0.7, f)));   // (the wet clay's shine in the deepest places)
        { const o = j * HW + i; vis[o] = 1.5 * rim - 1.7 * deep + (0.25 + 0.75 * rim + 0.5 * deep * (1 - luz)) * (0.9 * Math.abs(2 * f - 1) + 0.5 * fine) + 0.5 * n; trav[o] = mid * sstep(0.5, 0.62, m * 0.6 + n * 0.25 + f * 0.15); suho[o] = clamp(Math.max(rim, 0.9 * sstep(0.5, 0.66, big * 0.5 + m * 0.5)) * (1 - sstep(0.05, 0.3, deep)) - trav[o], 0, 1); }
        if (deep > 0.2 && l6[j] > 0.35) { const t = Math.sin(TAU * (j / PX / 0.15 + e * 3)) * 0.13 * deep; R *= 1 + t; G *= 1 + t; B *= 1 + t; }   // (the tyres' tread pressed into the clay)
        const g = 0.6 * mid * sstep(0.53, 0.64, m * 0.6 + n * 0.25 + f * 0.15); if (g > 0) { mix([0.15, 0.17, 0.08], g * 0.85); const t = 0.7 + fine * 0.5; R += (R * t - R) * g; G += (G * t - G) * g; B += (B * t - B) * g; }
        set(i, j, 0.94 * (1 - sstep(1.32, 2.12, ax + (big - 0.5) * 0.6 + (n - 0.5) * 0.35)));
      }
      {   // the edge: x from 3.4 m off the road's middle outwards (the road's edge at 1.1, the drawn verge from 1.7, its ditch at 2.5)
        const x = (i + 0.5) / HW * WE, ob = 2.02 + (l1[j] - 0.5) * 0.9 + (l2[j] - 0.5) * 0.4, k = 0.82 + big * 0.2 + n * 0.14 + f * 0.16 + (fine - 0.5) * 0.18;
        const inn = sstep(0.12, 0.95, x + (big - 0.5) * 0.8 + (n - 0.5) * 0.4), out = 1 - sstep(ob - 0.1, ob + 0.1, x + (n - 0.5) * 0.5 + (f - 0.5) * 0.4);
        R = CLAY[0] * k; G = CLAY[1] * k; B = CLAY[2] * k;
        mix(DRY, 0.4 * sstep(0.5, 1.1, x) * (1 - sstep(1.5, 1.9, x)) * sstep(0.35, 0.7, n)); mix(WET, 0.5 * sstep(1.75, 2.35, x));
        // (1. 1. 2027: the litter lies in drifts, and the grass stands in tufts of its own blades on dark feet, in some places well into the road, in others not at all)
        mix(LITTER, sstep(0.5, 0.72, f * 0.5 + fine * 0.2 + big * 0.3 + (l2[j] - 0.5) * 0.25) * 0.72 * sstep(0.6, 1.25, x));
        const g = sstep(0.52, 0.66, m * 0.5 + n * 0.3 + f * 0.1 + l4[j] * 0.1 + (l5[j] - 0.5) * 0.34 + (x - 1.32) * 0.2) * sstep(0.35, 0.75, x); travR[j * HW + i] = g * inn * out; if (g > 0) { mix(f > 0.72 ? STRAW : BLADE, g * 0.8); const t = 0.5 + fine * 0.8; R += (R * t - R) * g; G += (G * t - G) * g; B += (B * t - B) * g; }
        set(i + HW, j, inn * out * 0.96);
      }
    }
    // (round 5) the relief of the pressed clay: the banks, the clods and the tread, lit from the same side as the stones; the dried clay cracked into plates (not on the lowest quality: thinner than its points)
    { const CE = 0.21 * PX, cx = Math.round(HW / CE), cy = Math.round(H / CE), sx = HW / cx, sy = H / cy, qc = rng(50817), P = new Float32Array(cx * cy * 2); for (let k = 0; k < P.length; k++) P[k] = qc();
      for (let j = 0; j < H; j++) for (let i = 1; i < HW - 1; i++) { const o = j * HW + i, up = ((j + 1) % H) * HW + i; let l = clamp(1 + (low ? 0.2 : 0.32) * (vis[o] - vis[o + 1] + vis[up] - vis[o]) * 1.4, 0.62, 1.42);
        if (!low && suho[o] > 0.15) { let d1 = 99, d2 = 99; const a = Math.floor(i / sx), b = Math.floor(j / sy); for (let y = b - 1; y <= b + 1; y++) for (let x = Math.max(0, a - 1); x <= Math.min(cx - 1, a + 1); x++) { const k = ((((y % cy) + cy) % cy) * cx + x) * 2, d = Math.hypot((x + P[k]) * sx - i, (y + P[k + 1]) * sy - j); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; }
          l *= 1 - 0.42 * suho[o] * sstep(0.35, 0.6, n4(i, j)) * (1 - sstep(0.4, 1.5, d2 - d1)); }
        const e = (j * W + i) * 4; for (let k = 0; k < 3; k++) D[e + k] = clamp(D[e + k] * l, 0, 255); } }
    // stones: grey, each with its light upper and its shaded lower side, few in the ruts (pressed in), most between them and along the road's edge
    const q = rng(50820), dot = (cx, cy, r, c, a) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > r || x < 0 || x >= W) continue;
      const o = (((y % H) + H) % H * W + x) * 4, t = a * Math.min(1, (r - d) * 1.6 + 0.35); for (let k = 0; k < 3; k++) D[o + k] = clamp(lerp(D[o + k], c[k] * 255, t), 0, 255); } };
    for (let k = 0; k < 1150; k++) { const edge = k > 420, x = edge ? HW + (0.12 + 0.55 * q()) * HW : q() * HW, y = q() * H, r = (0.012 + 0.05 * Math.pow(q(), 3)) * PX * (low ? 1.2 : 1), t = 0.32 + q() * 0.2, c = [t * 1.03, t, t * 0.94];
      if (!edge && r > 0.9) { const xm = Math.abs(x / HW * 2 * WR - WR); if (Math.abs(xm - RUT) < 0.4) continue; }
      dot(x + r * 0.35, y - r * 0.35, r * 1.15, [0.13, 0.11, 0.085], 0.6); dot(x, y, r, c, 0.95); dot(x - r * 0.25, y + r * 0.25, r * 0.5, [t + 0.14, t + 0.13, t + 0.11], 0.7); }
    // fallen leaves and twigs (round 3): big leaves of the forest, brown and yellow, most along the road's edges, a few pressed in between the ruts; each with its shadow
    const LI = [[0.35, 0.265, 0.165], [0.43, 0.345, 0.205], [0.27, 0.205, 0.14], [0.48, 0.42, 0.265], [0.27, 0.275, 0.15]], pack = (x, y, a, l, w, c, al) => { const ca = Math.cos(a), sa = Math.sin(a), m = Math.ceil(l);
      for (let j = -m; j <= m; j++) for (let i = -m; i <= m; i++) { const u = (i * ca + j * sa) / l, v = (j * ca - i * sa) / w, d = u * u + Math.abs(v), X = Math.floor(x) + i; if (d > 1 || X < 0 || X >= W || (X < HW) !== (x < HW)) continue;
        const o = (((Math.floor(y) + j) % H + H) % H * W + X) * 4, t = al * Math.min(1, (1 - d) * 2.4 + 0.2), k = Math.abs(v) < 0.16 ? 1.18 : v > 0 ? 1.05 : 0.86; for (let e = 0; e < 3; e++) D[o + e] = clamp(lerp(D[o + e], c[e] * k * 255, t), 0, 255); } };
    for (let k = 0; k < 760; k++) { const edge = k > 150, x = edge ? HW + (0.3 + 0.42 * Math.sqrt(q())) * HW : q() * HW, y = (edge ? (Math.floor(q() * 31) + 0.5 + 0.45 * Math.pow(q() * 2 - 1, 3) + 0.3 * q()) / 31 : q()) * H, l = (0.055 + 0.075 * q()) * PX, a = q() * TAU, c = mul3(LI[Math.floor(q() * 5)], 0.75 + q() * 0.4);
      if (!edge && Math.abs(Math.abs(x / HW * 2 * WR - WR) - RUT) < 0.35 && q() < 0.7) continue; const w = Math.max(l * (0.36 + q() * 0.16), 0.9); pack(x + l * 0.22, y - l * 0.22, a, l * 1.1, w * 1.15, [0.12, 0.095, 0.07], 0.55); pack(x, y, a, Math.max(l, 1.3), w, c, 0.92); }
    for (let k = 0; k < 70; k++) { const x = HW + (0.3 + 0.4 * q()) * HW, y = q() * H, l = (0.12 + 0.3 * q()) * PX, a = q() * TAU, w = Math.max(0.55, 0.012 * PX); pack(x + 1, y - 1, a, l, w * 1.4, [0.11, 0.085, 0.06], 0.5); pack(x, y, a, l, w, [0.36, 0.29, 0.21], 0.85); }
    // (1. 1. 2027) the forest's fresh litter on the road itself: leaves a hand long and more, pale, yellow and brown, in patches between and beside the ruts, few and pressed dark into them, and bent sticks: as on the forest tracks of these mountains (docs/proge/tapini.md)
    { const p = rng(50827), SV = [[0.55, 0.44, 0.28], [0.47, 0.315, 0.18], [0.58, 0.54, 0.26], [0.33, 0.245, 0.165], [0.65, 0.58, 0.44], [0.33, 0.37, 0.18]];
      for (let k = 0; k < 1700; k++) { const edge = k > 900, x = edge ? HW + (0.03 + 0.62 * p()) * HW : p() * HW, y = p() * H, l = (0.085 + 0.12 * p() * p()) * PX, a = p() * TAU, c = mul3(SV[Math.floor(p() * 6)], 0.85 + p() * 0.45), w = Math.max(l * (0.36 + 0.24 * p()), 0.9), d = p(), kol = !edge && Math.abs(Math.abs(x / HW * 2 * WR - WR) - RUT) < 0.34;
        if (n4(Math.floor(x) % HW, Math.floor(y)) < 0.18 + 0.5 * d || (kol && d < 0.55)) continue; if (!kol) pack(x + l * 0.2, y - l * 0.2, a, l * 1.08, w * 1.2, [0.11, 0.088, 0.065], 0.55); pack(x, y, a, Math.max(l, 1.3), w, kol ? mul3(c, 0.62) : c, kol ? 0.7 : 0.94); }
      for (let k = 0; k < 84; k++) { const edge = k > 30, x = edge ? HW + (0.1 + 0.55 * p()) * HW : p() * HW, y = p() * H, l = (0.14 + 0.22 * p()) * PX, a = p() * TAU, b = a + (p() - 0.5) * 0.9, w = Math.max(0.6, (0.011 + 0.01 * p()) * PX), t = 0.8 + 0.4 * p(), c = [0.43 * t, 0.35 * t, 0.26 * t], X = x + Math.cos(a) * l * 0.8 + Math.cos(b) * l * 0.7, Y = y + Math.sin(a) * l * 0.8 + Math.sin(b) * l * 0.7;
        for (const [u, v, e] of [[x, y, a], [X, Y, b]]) { if (u < 1 || u > W - 2 || (u < HW) !== (x < HW)) continue; pack(u + w * 1.2, v - w * 1.2, e, l, w * 1.5, [0.1, 0.08, 0.06], 0.55); pack(u, v, e, l, w, c, 0.92); } } }
    // the grass between the ruts and at the road's edge blade by blade (round 5), dark at the foot, some of it dry
    for (let k = 0, n = low ? 9000 : 26000; k < n; k++) { const x = q() * HW, y = q() * H, d = q(), a0 = q() * TAU, l = (0.06 + 0.1 * q()) * PX, su = q() < 0.24, b = q(); if (trav[Math.floor(y) * HW + Math.floor(x)] < 0.1 + 0.6 * d) continue;
      const c0 = su ? [0.3, 0.28, 0.14] : [0.12, 0.18, 0.06], c1 = su ? [0.62, 0.58, 0.33] : mix3([0.3, 0.44, 0.14], [0.46, 0.57, 0.22], b); for (let e = 0; e <= l; e++) { const X = Math.floor(x + Math.cos(a0) * e), Y = ((Math.floor(y + Math.sin(a0) * e) % H) + H) % H; if (X < 0 || X >= HW) break; const o = (Y * W + X) * 4; for (let i = 0; i < 3; i++) D[o + i] = lerp(D[o + i], lerp(c0[i], c1[i], e / l) * 255, 0.85); } }
    { const p = rng(50771); for (let k = 0, n = low ? 420 : 1500; k < n; k++) { const x = p() * HW, y = p() * H, d = p(), s = (0.1 + 0.2 * p() * p()) * PX, su = p() < 0.2, z = 0.8 + 0.4 * p(), g = travR[Math.floor(y) * HW + Math.floor(x)]; if (g < 0.12 + 0.75 * d) continue;
      for (let b = low ? 9 : 20; b--;) { const r = p() * TAU, l = s * (0.45 + 0.55 * p()), w = (p() - 0.5) * 0.9, h = p(), c0 = su ? [0.25, 0.23, 0.12] : [0.085, 0.125, 0.045], c1 = (su ? mix3([0.5, 0.46, 0.27], [0.6, 0.57, 0.36], h) : mix3([0.24, 0.345, 0.115], [0.41, 0.5, 0.2], h)).map((v) => v * z);
        for (let e = 0; e <= l; e++) { const u = e / l, t = r + w * u, X = Math.floor(x + Math.cos(t) * e), Y = ((Math.floor(y + Math.sin(t) * e) % H) + H) % H; if (X < 1 || X >= HW) break; const o = (Y * W + X + HW) * 4; for (let i = 0; i < 3; i++) D[o + i] = lerp(D[o + i], lerp(c0[i], c1[i], u) * 255, 0.9); D[o + 3] = Math.max(D[o + 3], 235 * sstep(0.1, 0.9, x / HW * WE)); } } } }
    const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat);
    t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = mip(); t.generateMipmaps = true; t.anisotropy = low ? 1 : 2; t.needsUpdate = true;
    return (glinaT[+low] = { t, wa, H });
  }
  const HLODI = [[493.5, 9], [638, 8], [746.5, 10]];   // the corduroy: metres after the start and its length, over the track's own dips there (def.bumps); its places are an assumption
  function cesta(ctx) {
    const { root, vergeY } = ctx; if (!T || !T.def || T.def.id !== 'tapini' || !vergeY) return;
    const low = API.LOD.tier === 0, { t: map, wa, H } = glina(low), N = T.N, L = T.len, st = {};
    const DIPS = (T.def.bumps || []).filter(b => b.h < -0.085).map(b => ({ s: clamp(b.at, 0, 1) * L, h: -b.h, w: b.w }));   // (where the road itself dips: there the water stands)
    const damp = (s) => { let m = 0; for (const d of DIPS) m = Math.max(m, clamp(d.h / 0.16, 0.4, 1) * Math.exp(-Math.pow((s - d.s) / (d.w * 2.4), 2))); return m; };
    const lineR = (s) => { const i = T.idx(s), w = T.wAt(i); return clamp(T.rl[i] + (zn(s / 23, 71) - 0.5) * 0.7, 2.3 - w, w - 2.3); };
    // a point of the drawn road (the builder's flat strips between the samples), o metres right of the middle
    const at = (s, o, up) => { const i = Math.min(N - 2, T.idx(s)), f = clamp(s / T.ds - i, 0, 1), j = i + 1; return [lerp(T.px[i] + T.nx[i] * o, T.px[j] + T.nx[j] * o, f), lerp(T.hy[i], T.hy[j], f) + up, lerp(T.pz[i] + T.nz[i] * o, T.pz[j] + T.nz[j] * o, f)]; };
    // the road in pieces of ~120 m, one mesh each: the older ruts, the ruts, both edges, the mud, the water, painted in this order (no depth written)
    const PC = 60, KOS = []; for (let a = 1; a < N - 2; a += PC) KOS.push({ a, z: Math.min(N - 2, a + PC), p: [], n: [], t: [], c: [], i: [], v: [] });
    const vtx = (M, i, o, y, u, v, k, a) => { const g = T.grade[i] || 0, q = 1 / Math.hypot(1, g), d = crAt(i * T.ds); M.p.push(T.px[i] + T.nx[i] * o, y, T.pz[i] + T.nz[i] * o); M.n.push(-d.tx * g * q, q, -d.tz * g * q); M.t.push(u, v); M.c.push(k, k, k, a); };
    const net = (M, b, rows, K) => { for (let r = 0; r < rows - 1; r++) for (let k = 0; k < K - 1; k++) { const a = b + r * K + k, c = a + K; M.i.push(a, a + 1, c, a + 1, c + 1, c); } };
    const OR = [-WR, WR], OE = [3.4, 4.5, 5.1, 5.7, 6.4];
    const yE = (i, side, o) => (o <= 4.5 ? T.hy[i] + 0.034 : o < 5.1 ? T.hy[i] + 0.03 : pasAt(side > 0 ? 1 : 0, i, o) + 0.03);
    // a second, older pair of ruts on the road's free side, wandering and crossing the first: the trucks go round the worst mud (an assumption)
    const lineB = (s) => { const w = T.wS(s), c = lineR(s); return clamp(c + clamp(-c * 0.9 + (zn(s / 37, 81) - 0.5) * 2.6, -1, 1) * 2.9, 1.9 - w, w - 1.9); };
    for (const M of KOS) { const { a, z } = M, rows = z - a + 1;
      const pas = (cR, al, k0 = 1) => { const b = M.p.length / 3; for (let i = a; i <= z; i++) { const s = i * T.ds, c = cR(s), k = k0 * (1.06 - 0.3 * damp(s)) + (zn(s / 13, 72) - 0.5) * 0.22, f = al(s); for (const o of OR) vtx(M, i, clamp(c + o, -4.45, 4.45), T.hy[i] + 0.034, (o + WR) / (2 * WR) / 2, s / TILE, k, f); } net(M, b, rows, OR.length); };
      pas(lineB, (s) => 0.3 + 0.6 * zn(s / 21, 82), 1.08);
      pas(lineR, (s) => 0.8 + 0.2 * zn(s / 9, 73));
      for (const side of [-1, 1]) { const b = M.p.length / 3, C = side > 0 ? OE : OE.slice().reverse();
        for (let i = a; i <= z; i++) { const s = i * T.ds, sh = (zn(s / 19, 78 + side) - 0.5) * 0.7, k = 1.02 - 0.16 * damp(s) + (zn(s / 11, 74 + side) - 0.5) * 0.24; for (const o of C) vtx(M, i, side * o, yE(i, side, o), 0.5 + clamp(o - 3.4 + sh, 0.01, WE - 0.01) / WE / 2, (side > 0 ? s : 311 - s) / TILE, k, 1); }
        net(M, b, rows, C.length); } }
    // mud and water: an uneven patch, its rim fading out; in the ruts long narrow puddles, in the road's dips mud holes across both ruts
    // (each in the piece its far end lies in: that one is painted after the piece before it)
    const RP = rng(50831), n = low ? 9 : 14;
    const flat = (water, s, d, hl, hw, F, up, sk, luz) => { const M = KOS[clamp(Math.floor((T.idx(s + hl * 1.1) - 1) / PC), 0, KOS.length - 1)], I = water ? M.v : M.i, w3 = RP() * TAU, w2 = RP() * TAU, b = M.p.length / 3;
      const put = (x, z, c, a) => { M.p.push(...at(s + x, clamp(d + z, -4.4, 4.4), up)); M.n.push(0, 1, 0); M.t.push(water ? 3 : 2, 0); M.c.push(c[0], c[1], c[2], a); };
      put(0, 0, F[0][1], F[0][2]);
      for (const [f, c, a] of F) for (let k = 0; k < n; k++) { const t = k / n * TAU, r = f * (0.8 + 0.13 * Math.sin(3 * t + w3) + 0.1 * Math.sin(2 * t + w2) + 0.05 * Math.sin(7 * t + w2)); const ct = Math.cos(t), st = Math.sin(t), e = luz ? Math.sign(ct) * Math.pow(Math.abs(ct), 0.72) : ct, nb = luz && water ? sstep(-0.6, 0.9, Math.sin(t + w3)) * (f < 0.7 ? 0.3 : 0.12) : 0; put(e * hl * r + st * hw * r * sk, st * hw * r, nb ? mix3(c, NEBO, nb) : c, a); }
      for (let k = 0; k < n; k++) I.push(b, b + 1 + (k + 1) % n, b + 1 + k); for (let r = 1; r < F.length; r++) for (let k = 0; k < n; k++) { const p = b + 1 + (r - 1) * n + k, q = b + 1 + (r - 1) * n + (k + 1) % n; I.push(p, q, p + n, q, q + n, p + n); } };
    const BLATO = [0.2, 0.163, 0.12], ROB = [0.15, 0.12, 0.088], VODA = [0.205, 0.163, 0.112], PLIT = [0.163, 0.131, 0.094], NEBO = [0.4, 0.405, 0.385];   // (wet clay, the puddle's soaked rim, the water milky with clay: its colour is an assumption; its shallow edge, where the clay shows through; the bright sky between the crowns that lies on one side of it)
    const rutAt = (s, sg) => lineR(s) + (sg ? RUT : -RUT) + wa[sg][Math.floor(((s / TILE) % 1 + 1) % 1 * H) % H];
    const luza = (s, d, hl, hw, sk) => { if (POTOKI.some(([c, w]) => Math.abs(s - T.startS - c) < 4 * w)) { RP(); RP(); RP(); RP(); return; } flat(false, s, d, hl * 1.45, hw * 1.55, [[0.68, ROB, 0.92], [1, BLATO, 0]], 0.037, sk, true); flat(true, s, d, hl, hw, [[0.6, VODA, 0.94], [0.98, PLIT, 0.88], [1.07, PLIT, 0]], 0.039, sk, true); };
    const free = (s) => s > T.startS + 6 && s < T.finishS - 5 && !HLODI.some(([h, l]) => Math.abs(s - T.startS - h) < l / 2 + 1.5);
    for (const d of DIPS) { if (!free(d.s)) continue; const k = clamp(d.h / 0.18, 0.55, 1.2), c = lineR(d.s) + (RP() - 0.5) * 1.2, sk = (RP() - 0.5) * 0.8;
      flat(false, d.s, c, (1.9 + RP()) * k * 1.6, (1.5 + RP() * 0.6) * k * 1.35, [[0.5, BLATO, 0.85], [1, BLATO, 0]], 0.036, sk);
      if (d.h > 0.14) luza(d.s, c, (1 + RP() * 0.6) * k, (1.05 + RP() * 0.55) * k, sk); else for (const sg of [0, 1]) if (RP() < 0.75) luza(d.s + RP() - 0.5, rutAt(d.s, sg), (0.7 + RP() * 0.6) * k, 0.29 + RP() * 0.12, 0); }
    for (let s = T.startS + 9; s < T.finishS - 6; s += 7 + RP() * 17) { const sg = RP() < 0.5 ? 0 : 1, hl = 0.45 + RP() * RP() * 1.1, hw = 0.25 + RP() * 0.11; if (free(s) && damp(s) < 0.5) luza(s, rutAt(s, sg), hl, hw, 0); }
    // the logs of the corduroy: trunks of the forest beside it, laid across close together and sunk into the mud, worn and muddy where the wheels run
    const RL = rng(50833), LES = [0.44, 0.4, 0.33], lesM = new THREE.MeshLambertMaterial({ map: listje(low), vertexColors: true }); lesM.userData.wet = true; let lg = null, logs = 0;
    const debla = (s, o0, o1, r, up, sk) => { const m = low ? 3 : 6, tone = 0.6 + RL() * 0.6, ub = 0.03 + RL() * 0.5, uL = (k, e) => luv('lub', ub + e * 0.15, 0.36 + 0.6 * k / m), J = [], E = [-1.25, -0.42, 0.42, 1.25], c = lineR(s);
      for (let k = 0; k <= m; k++) { const o = lerp(o0, o1, k / m), t = (k / m - 0.5) * sk, a = at(s + t, clamp(o, -4.9, 4.9), 0), f = 1 - 0.12 * k / m, d = crAt(clamp(s + t, 0, L)), y = Math.abs(o) > 4.5 ? Math.max(a[1], vrGround(a[0], a[2])) : a[1], wh = Math.max(1 - sstep(0.15, 0.6, Math.abs(o - c - RUT)), 1 - sstep(0.15, 0.6, Math.abs(o - c + RUT)));
        J.push(E.map((e) => { const l = 1.75 * lerp(tone * (0.72 + 0.28 * Math.cos(e)), 0.62, wh * 0.5); return { p: [a[0] + d.tx * Math.sin(e) * r * f, y + up + (Math.cos(e) - 1) * r * f, a[2] + d.tz * Math.sin(e) * r * f], n: [d.tx * Math.sin(e), Math.cos(e), d.tz * Math.sin(e)], c: [lerp(LES[0], BLATO[0] * 1.25, wh * 0.75) * l, lerp(LES[1], BLATO[1] * 1.25, wh * 0.75) * l, lerp(LES[2], BLATO[2] * 1.25, wh * 0.75) * l] }; })); }
      const low1 = [J[0][0].p[0], J[0][0].p[1] - 9, J[0][0].p[2]];
      for (let k = 0; k < m; k++) for (let e = 0; e < 3; e++) { const a = J[k][e], b = J[k + 1][e], c1 = J[k + 1][e + 1], d = J[k][e + 1]; lg.triON(a.p, b.p, c1.p, a.n, b.n, c1.n, low1, a.c, b.c, c1.c, uL(k, e), uL(k + 1, e), uL(k + 1, e + 1)); lg.triON(a.p, c1.p, d.p, a.n, c1.n, d.n, low1, a.c, c1.c, d.c, uL(k, e), uL(k + 1, e + 1), uL(k, e + 1)); }
      for (const [q, sg] of [[J[0], -1], [J[m], 1]]) { const h = q.map(v => v.p), inn = J[sg < 0 ? 1 : m - 1][1].p, col = [1, 0.82, 0.56], uc = uL(m, 1.5); lg.triON(h[0], h[1], h[2], q[0].n, q[1].n, q[2].n, inn, col, col, col, uc, uc, uc); lg.triON(h[0], h[2], h[3], q[0].n, q[2].n, q[3].n, inn, col, col, col, uc, uc, uc); }   // (the sawn ends)
      logs++; };
    for (const [h, l] of HLODI) { const s0 = T.startS + h, c0 = lineR(s0); lg = new API.GB(true);
      flat(false, s0, c0, l * 0.66, 3.5, [[0.7, ROB, 0.92], [0.88, BLATO, 0.75], [1.1, BLATO, 0]], 0.036, 0);
      for (let s = s0 - l / 2, r = 0.15; s < s0 + l / 2;) { const c = lineR(s), rob = sstep(0, 0.9, Math.min(s - s0 + l / 2, s0 + l / 2 - s)), hl = 1.9 + 0.5 * rob + RL() * 0.9, od = (RL() - 0.5) * 1.1; debla(s, c - hl + od, c + hl + od * 0.5, r, lerp(0.03, 0.08, rob) + RL() * 0.04, (RL() - 0.5) * 0.55); const q = 0.09 + RL() * 0.1; s += r + q + 0.01 + RL() * RL() * 0.16; r = q; }   // (the first and the last lie deeper in the mud; thin and thick ones, none quite square to the road)
      const lm = new THREE.Mesh(lg.geometry(), lesM); lm.name = 'tapini-hlodi'; lm.receiveShadow = true; lm.matrixAutoUpdate = false; root.add(lm); }
    // the streams over the road: soaked clay, the pale gravel they leave on it, and the water in threads that run aslant to the valley's side (hw past the road's edge: `flat` cuts them there, at their full width)
    const PROD = [0.36, 0.34, 0.3], TOK = [0.15, 0.135, 0.11], PENA = [0.4, 0.39, 0.36]; for (const [c, w] of POTOKI) { const s0 = osP(c) * T.ds; flat(false, s0, 0, 3.4 * w, 4.9, [[0.42, ROB, 0.9], [0.72, BLATO, 0.7], [1.08, BLATO, 0]], 0.036, 0.1);
      for (const [d, o, hl, hw, sk] of [[2.1, 2, 0.9, 2.6, 0.3], [-1.9, -1.8, 0.7, 2.2, -0.2], [1.6, -2.6, 0.5, 1.3, 0.1], [-1.3, 2.9, 0.6, 1.5, 0.25]]) flat(false, s0 + d * w, o, hl * w, hw, [[0.4, PROD, 0.85], [1, PROD, 0]], 0.0365, sk);
      for (const [d, o, hl, hw, sk] of [[0, 0, 0.8, 5.6, 0.1], [1.15, 1.6, 0.42, 3.4, 0.22], [-0.95, -1.2, 0.36, 4.5, -0.12], [0.5, 3.4, 0.7, 2.6, 0.3]]) flat(true, s0 + d * w, o, hl * w, hw, [[0.4, TOK, 0.85], [0.7, TOK, 0.6], [1.1, TOK, 0]], 0.039, sk);
      for (let k = 0; k < 9; k++) flat(true, s0 + (RP() - 0.5) * 1.5 * w, -4.2 + k + RP() * 0.6, 0.1 + RP() * 0.1, 0.3 + RP() * 0.5, [[0.25, PENA, 0.32], [1, PENA, 0]], 0.0395, (RP() - 0.5) * 0.5); }   // (and the sky in its ripples)
    // drawn on the road like js/world.js' ragged gravel edge; the first number of the uv says what it is: under 1 the texture, 2 mud and 3 water (flat colours). The water
    // is muddy brown when looked down into and has the sky's light at a low angle (the fog's colour is the horizon's: by day, at dusk and in the rain)
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -6 }); mat.userData.wet = true;   // (darker in the rain with the road: Render)
    // (washboard in the ruts' clay too, as on the gravel beside it (js/world-cesta.js, 30. 12. 2026): the look alone, from the texture's own metres; gone before its waves get thinner than the picture's rows)
    const VALOVI = '\nif ( vUv.x < 0.5 ) { float glS = vUv.y * ' + TILE.toFixed(2) + ', glX = vUv.x * ' + (4 * WR).toFixed(2) + '; float glK = smoothstep( 0.0, 0.08, vUv.x ) * smoothstep( 0.5, 0.42, vUv.x ) * smoothstep( -0.7, 0.9, sin( glS * 0.31 + 2.1 * sin( glS * 0.117 ) + 1.7 * sin( glX * 1.3 + glS * 0.19 ) ) ) * ( 1.0 - smoothstep( 0.16, 0.42, fwidth( glS ) ) );\n' +
      '  diffuseColor.rgb *= 1.0 - glK * ( 0.22 * cos( glS * 5.24 + 0.5 * glX + 1.5 * sin( glS * 0.41 + glX * 0.8 ) + 0.7 * sin( glX * 2.3 - glS * 0.67 ) ) - 0.03 ); }';
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying float vPl;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPl = dot(normalize(-mvPosition.xyz), viewMatrix[1].xyz);');   // (how steeply it is looked down at: 1 from above; three r128 gives a Lambert material no cameraPosition)
      sh.fragmentShader = 'varying float vPl;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 glT = mapTexelToLinear(texture2D(map, vUv)); diffuseColor *= mix(glT, vec4(1.0), step(1.5, vUv.x));' + VALOVI + '\nif ( diffuseColor.a * vColor.a < 0.002 ) discard;')
        .replace('#include <fog_fragment>', '#ifdef USE_FOG\n{ float luF = 1.0 - clamp(vPl, 0.0, 1.0); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, step(2.5, vUv.x) * (0.05 + 0.6 * luF * luF * luF * luF)); }\n#endif\n#include <fog_fragment>'); };
    // the leafy shadows and the flecks of sun on the mud and on the road under it (the builder's gravel, this world's own material)
    const SJAJ = { dno: 0.16, nebo: [1.4, 1.3, 1.12] };   // (1. 1. 2027: the clay under the trees was all but black with a cast of blue; it gets the light that comes through and off the leaves, as the bank beside it)
    sonce(mat, ctx.out.dyn.ouCut, { kljuc: 'glina', ...SJAJ }); { const seen = new Set(); root.traverse((o) => { const c = o.isMesh && o.material; if (c && c.isMeshPhongMaterial && c.map && c.bumpMap && !seen.has(c)) { seen.add(c); sonce(c, ctx.out.dyn.ouCut, { kljuc: 'cesta', ...SJAJ }); } }); }
    for (const M of KOS) { const g = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k); for (const x of M.v) M.i.push(x);
      g.setAttribute('position', f(M.p, 3)); g.setAttribute('normal', f(M.n, 3)); g.setAttribute('uv', f(M.t, 2)); g.setAttribute('color', f(M.c, 4)); g.setIndex(M.i); g.attributes.color.noSeason = true;
      const m = new THREE.Mesh(g, mat); m.name = 'tapini-glina'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = -1; root.add(m); }
    st.kosov = KOS.length; st.ogl = KOS.reduce((q, M) => q + M.i.length, 0); st.hlodi = logs; World.ext.tapini.cesta = st;
  }

  let onSlopeT = () => false;   // (the half-overgrown slope at 472-560 m keeps its young growth only: set by rob())
  API.sync.push((other) => { onSlopeT = () => false; delete tlaT[0]; delete tlaT[1]; KRP.clear(); kroT = null;   // (the last build's holds that whole world; the soil and the crowns, 3 MB, are quickly painted again)
    if (other) { for (const k of [0, 1]) { delete listT[k]; delete glinaT[k]; } pegeT = oblT = null; } });   // (the leaves, the clay, the flecks and the cloud: half a second to paint, so only when the track is left)

  World.ext.tapini = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 505, snow: 'none',
    ground: { grass: [0.42, 0.52, 0.24], forest: [0.16, 0.3, 0.12], shrub: [0.3, 0.42, 0.18], built: [0.52, 0.46, 0.38], rock: [0.36, 0.38, 0.25], dry: [0.56, 0.41, 0.28] },   // (rock: the steep slopes over the road, too steep for the trees of the builder, are overgrown too: ferns and scrub, not bare grey rock)
    road: { line: 'none', gravel: [0.55, 0.6, 0.66], shoulder: [0.49, 0.525, 0.56] }, dust: [0.62, 0.56, 0.48],   // (the Odločitve card "barva ceste" 2: grey-brown. The earth texture is a warm brown itself (js/tex.js, makadam), so the tint over it is cool: on the screen ~(0.31, 0.28, 0.24). The road's edge the same earth, a little darker, not the builder's grey of a sealed road's shoulder)
    relief: { rut: [0.39, 0.34, 0.28], mud: [0.31, 0.27, 0.22], log: [0.46, 0.35, 0.24], gap: [0.2, 0.14, 0.09], hole: [0.34, 0.3, 0.25], water: [0.32, 0.24, 0.16] },   // (nothing reads it: the ruts, the mud and the logs are drawn by cesta(), above)
    // the hill rainforest of the Owen Stanley Range's southern side (docs/proge/tapini.md): a closed evergreen canopy 10-26 m high (kept 3 m off the road's edge for the camera) where ESA
    // WorldCover has tree cover, young trees and shrubs of the regrowth at the road's edges and on the old gardens of the spurs, few trees on the grass
    trees: { kinds: ['rain', 'rain', 'broad'], forest: 0.55, open: 0.05, h: [10, 26], young: 0.16, near: 3.2, nearK: 0.46, omit: () => true, youngKinds: [['fern', 2.2, 2.6], ['young', 1.1, 2.0]] },   // (omit: the builder plants
    // none; gozd() plants trees with leaves by the shares and distances here: tall pale boles on buttresses, no crown over the road for the camera, tree ferns and the regrowth's shrubs at the forest's edge)
    rocks: { cols: [[0.29, 0.3, 0.27], [0.27, 0.27, 0.24], [0.32, 0.32, 0.29], [0.25, 0.26, 0.24]], moss: [0.11, 0.19, 0.07] },   // (the Odločitve card "skale" 1: dark, wet, mossy boulders that do not stand out of the forest; the colours are an estimate)
    rails: false, poles: null, posts: false, signs: null, skiers: 0, nets: false, snowbanks: false, lifts: false,
    boards: { banner: 'TIME TRIAL' },
    pads: () => { breg(); return []; },   // (called right after the terrain is laid out and before any of it is read; no level plots of its own)
    fans: 0.3,   // (a remote road with no village on it: only a few onlookers at the finish)
    animals: [{ kind: 'parrot', n: 8, clear: 28 }],   // (clear: at least 28 m over the ground all round their circles, over the canopy: the hill on the left rises faster than they flew)
    extra: (c) => { avto = c.out.dyn.ouCut; oblD = obl ? null : c.out.dyn; const low = API.LOD.tier === 0, LM = listMat(c.out, low), LC = new API.Chunks(65, true); if (World.ext.tapiniDan) World.ext.tapiniDan(c); rob(c, LC); gozd(c, c.S.trees, opts.density || 1, LM, LC); const n0 = c.root.children.length; API.ownRnd(() => LC.addTo(c.root, LM, false, true)); for (let i = n0; i < c.root.children.length; i++) { const m = c.root.children[i]; zvari(m.geometry); if (World.perfMesta) World.perfMesta.markOne(m, c.scene || scene, 300); } skrij(c.out, c.root.children.slice(n0), low ? 100 : 250); brezPolic(c.root); cesta(c); dalec(c, LM); podlaga(c.out, c.root); if (World.perfMesta) for (const m of c.root.children) if (/^tapini-(breg|dalec|glina|hlodi|reka)/.test(m.name)) World.perfMesta.markOne(m, c.scene || scene, 300); vrstniRed(c.out, c.root, LM);
      const q = tlaSliki(low); c.out.ownTex.push(pege(), listje(low), q.F, q.E, glina(low).t); if (!low) c.out.ownTex.push(krosnje().t, oblak()); },   // the race day beside the road: js/world-tapini-dan.js; the undergrowth at the road's edge and the half-overgrown slope: rob() above
  });
})();
