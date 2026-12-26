/* =========================================================================
   WORLD — Tapini, Papua Nova Gvineja (theme 'tapini'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style;
   the tanker's road 5: the grey-brown earth road along the steep forested valley side, grass on the spurs; the hill rainforest above and below it, the Loloipa in the gorge (def.riverBeds); parrots. No drop at the road's edge (no def.drops): the ground falls into the gorge
   from ~10-20 m off the road; no guardrails, poles, posts or signs. Made by tools/nova-proga.mjs, the style by hand.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore) return;
  const API = World.api, { clamp, crAt, cyl, lerp, rng, rpHash, sstep, vary, vrDist, vrGround, vrLC, vrLCf, vrNear, vrSlope, vrWater } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const TAU = Math.PI * 2;
  const EDGE = 0.7;           // no leaf of the roadside plants nearer to the road's edge (Track.wAt) than this (the road's earth edge ends 0.6 m past it)
  const SLOPE = [472, 560];   // the half-overgrown slope left of the road, metres after the start (docs/proge/tapini.md, "Rob ceste in pobočje")

  /* The road's edge and the slope (the Odločitve cards of 22. 12. 2026: "rob gozda" 1, "pobočje" 3). Static scenery, no
     new material, no collision; the plants in chunks of their own (65 m), which cast no shadow on the lowest quality (the phone's budget:
     in the builder's chunks they were drawn whole a second time for the shadow); the earth patches in the builder's chunks; nothing on the road or on its earth edge, which ends 0.6 m past the road's edge (no leaf nearer than EDGE).
     - the forest's edge: thick undergrowth and ferns right up to the road on both sides where the land cover has forest or scrub (thinner on the
       grass), low by the road and taller further in; nothing over the road (the crowns stay where the builder's nearK keeps them);
     - the slope at 472-560 m on the left: bare brown earth in patches between the grass (draped on the terrain's own triangles, 7 cm above
       them) and young growth (shrubs, ferns, saplings).
     Own random stream: the builder's is not drawn from. */
  function rob(ctx) {
    if (!T || !T.def || T.def.id !== 'tapini') return;
    const st = World.ext.tapini.stats = { ferns: 0, shrubs: 0, saplings: 0, patchTris: 0, slopePlants: 0 }, R = rng(50577), { scen, excluded, CR, out, root } = ctx, und = new API.Chunks(65);   // (und: the plants' own chunks, see the end)
    const s0 = T.startS, sMax = (T.N - 3) * T.ds, G = API.VR.G, VRC = API.VRC;
    const hsh = (i, j) => rpHash(i + 7919, j - 10473), vn = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
      return lerp(lerp(hsh(i, j), hsh(i + 1, j), a), lerp(hsh(i, j + 1), hsh(i + 1, j + 1), a), b); };
    const people = (x, z, r) => { for (let a = Math.floor((x - r) / 0.8); a <= Math.floor((x + r) / 0.8); a++) for (let b = Math.floor((z - r) / 0.8); b <= Math.floor((z + r) / 0.8); b++) if (CR.sp.has(a + ',' + b)) return true; return false; };
    const busy = (x, z, r) => excluded(x, z) || people(x, z, r) || vrLCf(x, z, 5) > 0.2 || vrLCf(x, z, 3) > 0.4;
    const FERN = [0.22, 0.44, 0.15], SHRUB = [0.2, 0.37, 0.14], YOUNG = [0.3, 0.46, 0.17], STEM = [0.27, 0.21, 0.15], up = [0, 1, 0];
    // The plants lie on the ground they grow from (24. 12. 2026): every leaf goes up or down with the ground under it. 'lay' says how large a plant (r: its
    // reach) may be at (x, z): so large that the ground under its lower edge is at most DROP below its foot, to half its size; 0: too steep, no plant.
    const DROP = 0.85, lay = (x, z, r) => { const h = vrGround(x, z);
      for (const k of [1, 0.8, 0.65, 0.5]) { let lo = h; for (let a = 0; a < 16; a++) { const c = Math.cos(a * TAU / 16) * r * k, e = Math.sin(a * TAU / 16) * r * k; lo = Math.min(lo, vrGround(x + c, z + e), vrGround(x + c / 2, z + e / 2)); } if (h - lo <= DROP) return k; }
      return 0; };
    // the ground at (x + dx, z + dz) over that at (x, z), the rise held to 35 degrees (the leaves do not climb a wall)
    const dy = (x, z, dx, dz) => Math.min(vrGround(x + dx, z + dz) - vrGround(x, z), 0.7 * Math.hypot(dx, dz));
    // a fern: a rosette of fronds arching out from the top of a stem h tall (0: a ground fern), each frond two triangles, length ~L
    const fern = (g, x, y, z, h, L, col, k0) => {   // (k0: how much smaller, from 'lay')
      const n = L < 0.95 ? 5 : 6, a0 = R() * TAU, c0 = [col[0] * 0.6, col[1] * 0.66, col[2] * 0.6], yt = y + h;
      if (g && h > 0.3) cyl(g, x, y - 0.1, z, 0.045, h + 0.1, 4, STEM, null, 0.035);
      for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + (R() - 0.5) * 0.5, ca = Math.cos(a), sa = Math.sin(a), l = L * k0 * (0.8 + R() * 0.4), w = l * 0.21, c1 = vary(col, R, 0.14), c2 = [c1[0] * 1.15, c1[1] * 1.12, c1[2]];
        const r0 = [x, yt + 0.02, z], m1 = [x + ca * l * 0.55 - sa * w, yt + l * (0.3 + R() * 0.12), z + sa * l * 0.55 + ca * w], m2 = [x + ca * l * 0.55 + sa * w, m1[1], z + sa * l * 0.55 - ca * w];
        for (const m of [m1, m2]) m[1] += dy(x, z, m[0] - x, m[2] - z);
        const tp = [x + ca * l, yt + l * 0.04 + dy(x, z, ca * l, sa * l), z + sa * l], inn = [x + ca * l * 0.4, yt - 0.6, z + sa * l * 0.4];
        if (g) { inn[1] = Math.min(inn[1], tp[1] - 0.6); g.triON(r0, m1, m2, up, up, up, inn, c0, c1, c1); g.triON(m1, m2, tp, up, up, [ca * 0.5, 0.86, sa * 0.5], inn, c1, c1, c2); } }
      if (g) st.ferns++;
    };
    // a shrub: one soft clump of leaves on the ground, r across and squat; a sapling: two clumps on a thin stem
    const clump = (g, x, y, z, r, sy, col, low) => {   // (low: on the ground, the ring lies on it)
        // (a five-sided clump, 10 triangles: half of an ico's, there are thousands of them; lighter on top, darker below)
      const n = 5, a0 = R() * TAU, top = [x + (R() - 0.5) * r * 0.4, y + r * sy, z + (R() - 0.5) * r * 0.4], bot = [x, y - r * 0.5, z], cT = [col[0] * 1.14, col[1] * 1.12, col[2] * 1.05], cB = [col[0] * 0.62, col[1] * 0.66, col[2] * 0.62], ring = [], rn = [];
      for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, rr = r * (0.8 + R() * 0.4); ring.push([x + Math.cos(a) * rr, y + r * sy * (0.25 + R() * 0.3), z + Math.sin(a) * rr]); if (low) ring[k][1] += dy(x, z, ring[k][0] - x, ring[k][2] - z); rn.push([Math.cos(a) * 0.85, 0.5, Math.sin(a) * 0.85]); }
      if (g) for (let k = 0; k < n; k++) { const j = (k + 1) % n, c = [x, y + r * sy * 0.3, z]; g.triON(top, ring[k], ring[j], up, rn[k], rn[j], c, cT, col, col); g.triON(bot, ring[j], ring[k], [0, -1, 0], rn[j], rn[k], c, cB, col, col); } };
    const shrub = (g, x, y, z, r, col) => { clump(g, x, y, z, r, 0.95 + R() * 0.35, vary(col, R, 0.16), true); if (g) st.shrubs++; };
    const sapling = (g, x, y, z, h, col) => { if (g) cyl(g, x, y - 0.1, z, 0.04, h * 0.75, 4, STEM, null, 0.025); clump(g, x, y + h * 0.66, z, h * 0.27, 1.25, vary(col, R, 0.16));
      clump(g, x + (R() - 0.5) * h * 0.3, y + h * 0.46, z + (R() - 0.5) * h * 0.3, h * 0.2, 1.1, vary(col, R, 0.16)); if (g) st.saplings++; };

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
        if (excluded(cx + VRC / 2, cz + VRC / 2)) continue;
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

    /* ---- the plants along the road: a jittered grid in (s, offset) on both sides ---- */
    const sA = s0 + SLOPE[0] - 9, sB = s0 + SLOPE[1] + 9;
    for (let s = 3; s <= sMax; s += 1.5) for (const side of [-1, 1]) {
      const rows = (Math.round(s / 1.5) % 2) ? [1.1, 2.1, 3.2, 4.4, 6, 8.6] : [1.1, 2.1, 3.2, 4.4], w = T.wS(s);   // (metres past the road's edge, w: its half width here; the two outer rows half as dense along the road)
      for (const o0 of rows) {
        const q = crAt(clamp(s + (R() - 0.5) * 1.3, 2, sMax)), far = o0 > 5, o = w + o0 + R() * (far ? 2.6 : 1.1), x = q.px + q.nx * side * o, z = q.pz + q.nz * side * o, r1 = R(), r2 = R(), r3 = R();
        if (side < 0 && s > sA && s < sB && onSlope(x, z) > 0.2) continue;   // (the slope has its own, below)
        const cover = clamp(vrLCf(x, z, 1) + 0.8 * vrLCf(x, z, 2) + 0.12, 0, 1);
        if (r1 > (far ? 0.62 : 0.72) * cover || vrNear(x, z).d < o - 0.5 || busy(x, z, 0.6)) continue;   // (not where another stretch of the road is nearer: the inside of a bend)
        // (the plant's size as before, then its place: out along the road's normal until its longest frond or widest leaf, 1.2 times the size, stays
        //  behind the earth edge; where that cannot be had, on the inside of a tight bend or in front of something that stands there, no plant)
        const isFern = r2 < 0.62, size = isFern ? (far ? 0.95 + r3 * 0.5 : Math.min(0.6 + r3 * 0.5, o - w - 0.25)) : (far ? 0.6 + r3 * 0.6 : Math.min(0.4 + r3 * 0.35, o - w - 0.3)), need = w + EDGE + 1.2 * size;
        let px = x, pz = z, d = vrNear(x, z).d;
        for (let k = 0; k < 4 && d < need; k++) { px += q.nx * side * (need - d + 0.02); pz += q.nz * side * (need - d + 0.02); d = vrNear(px, pz).d; }
        const kl = lay(px, pz, 1.2 * size), g = kl && d >= need && (px === x || !busy(px, pz, 0.6)) ? und.get(px, pz) : null, y = vrGround(px, pz) - 0.06;
        if (isFern) fern(g, px, y, pz, far && r3 > 0.45 ? 0.5 + r3 * 1.1 : r3 > 0.8 ? 0.3 : 0, size, FERN, kl);
        else shrub(g, px, y, pz, size * kl, SHRUB);
      }
    }

    /* ---- the slope's young growth: on the grass between the bare patches, a few on the earth ---- */
    { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const c of cl) { x0 = Math.min(x0, c[0]); x1 = Math.max(x1, c[0]); z0 = Math.min(z0, c[1]); z1 = Math.max(z1, c[1]); }
      for (let z = z0 - 80; z <= z1 + 80; z += 3.2) for (let x = x0 - 80; x <= x1 + 80; x += 3.2) {
        const px = x + R() * 3.2, pz = z + R() * 3.2, r1 = R(), r2 = R(), r3 = R(), f = onSlope(px, pz);
        if (f <= 0.2 || busy(px, pz, 0.6)) continue;
        if (r1 > (isBare(px, pz) ? 0.1 : 0.62)) continue;
        const size = r2 < 0.4 ? 0.45 + r3 * 0.6 : r2 < 0.75 ? 0.7 + r3 * 0.4 : 1.6 + r3 * 1.8, kl = lay(px, pz, size * (r2 < 0.75 ? 1.2 : 0.35)), g = kl ? und.get(px, pz) : null, y = vrGround(px, pz) - 0.06; if (g) st.slopePlants++;
        if (r2 < 0.4) shrub(g, px, y, pz, size * kl, YOUNG); else if (r2 < 0.75) fern(g, px, y, pz, r3 > 0.6 ? 0.3 + r3 * 0.5 : 0, size, FERN, kl); else sapling(g, px, y, pz, size * kl, YOUNG);
      } }
    const n0 = root.children.length;   // (from here on the undergrowth's own chunks: NIZKA hides the far ones, below)
    /* ---- the steep banks under the forest (left -12-460 m, right 80-460 m): the undergrowth 'lay' leaves out there and the young growth the builder does not plant over
       a slope of 1.2, so the banks stood bare between the plants at its foot and the trees (docs/proge/tapini.md, "Goli levi breg"). The same plants,
       colours and sizes as on the bank beside it, the density counted per square metre of the ground itself, not of the map: undergrowth to 20 m past the
       road's edge, young growth to 48 m. A plant here lies in the plane of the ground under it (its axis is the ground's normal), so no side of it hangs; the
       tree ferns stand upright with the foot of the stem in the ground. Lit as the wall is (its normal turned half up), so they do not shine out of it; no
       shadow: the wall itself casts none, and theirs fell on the road through it. Past 60 m nothing new within KEEP of the road's edge. The half-overgrown
       slope (SLOPE) keeps its own plants. Chunks of their own; on NIZKA, where the undergrowth casts no shadow either, in its chunks (no more draw calls).
       A random stream of its own ---- */
    {
      const zid = API.LOD.tier > 0 ? new API.Chunks(65) : und, W = rng(50689), WALL = [[-1, -12, 460], [1, 80, 460]], END = 14, KEEP = 4.4, SL = 1.2, D0 = 0.44, D1 = 0.32, D2 = 0.32 / 25, STEP = 1;   // (D0: rob's four inner rows; D1: between those and its two outer ones, by eye, an open face of the forest's edge; D2: the builder's young growth, 2 x 0.16 to every 5 x 5 m)
      st.wall = 0;
      const frame = (x, z) => { const a = (vrGround(x + 0.6, z) - vrGround(x - 0.6, z)) / 1.2, b = (vrGround(x, z + 0.6) - vrGround(x, z - 0.6)) / 1.2, sl = Math.hypot(a, b) || 1e-6, l = Math.hypot(1, sl);
        const n = [-a / l, 1 / l, -b / l], k = Math.hypot(n[0] * 0.6, n[1] * 0.6 + 0.45, n[2] * 0.6);
        return { sl, lit: [n[0] * 0.6 / k, (n[1] * 0.6 + 0.45) / k, n[2] * 0.6 / k], n, t: [-b / sl, 0, a / sl], u: [a / sl / l, sl / l, b / sl / l] }; };   // (n: the normal, t: level along the wall, u: up the wall)
      // the point p + t a + u b + n h, brought to the ground first (a crease of the terrain's grid may run under the plant)
      const on = (F, p, a, b, h) => { const q = [0, 1, 2].map((k) => p[k] + F.t[k] * a + F.u[k] * b); for (let k = 0; k < 3; k++) { const e = (vrGround(q[0], q[2]) - q[1]) * F.n[1]; for (let i = 0; i < 3; i++) q[i] += F.n[i] * e; } return q.map((v, i) => v + F.n[i] * h); };
      const wFern = (g, F, p, L) => { const n = L < 0.95 ? 5 : 6, a0 = W() * TAU, c0 = [FERN[0] * 0.6, FERN[1] * 0.66, FERN[2] * 0.6], inn = on(F, p, 0, 0, -0.8), r0 = on(F, p, 0, 0, 0.02);
        for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + (W() - 0.5) * 0.5, ca = Math.cos(a), sa = Math.sin(a), l = L * (0.8 + W() * 0.4), w = l * 0.21, h = l * (0.3 + W() * 0.12), c1 = vary(FERN, W, 0.14), c2 = [c1[0] * 1.15, c1[1] * 1.12, c1[2]];
          const m1 = on(F, p, ca * l * 0.55 - sa * w, sa * l * 0.55 + ca * w, h), m2 = on(F, p, ca * l * 0.55 + sa * w, sa * l * 0.55 - ca * w, h), tp = on(F, p, ca * l, sa * l, l * 0.04);
          g.triON(r0, m1, m2, F.lit, F.lit, F.lit, inn, c0, c1, c1); g.triON(m1, m2, tp, F.lit, F.lit, F.lit, inn, c1, c1, c2); }
        st.ferns++; };
      const wShrub = (g, F, p, r, col0) => { const n = 5, a0 = W() * TAU, sy = 0.95 + W() * 0.35, col = vary(col0, W, 0.16), cT = [col[0] * 1.14, col[1] * 1.12, col[2] * 1.05], cB = [col[0] * 0.62, col[1] * 0.66, col[2] * 0.62], ring = [], rn = [];
        const top = on(F, p, (W() - 0.5) * r * 0.4, (W() - 0.5) * r * 0.4, r * sy), bot = on(F, p, 0, 0, -r * 0.5), c = on(F, p, 0, 0, r * sy * 0.3);
        for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, rr = r * (0.8 + W() * 0.4), ca = Math.cos(a), sa = Math.sin(a), q = on(F, p, ca * rr, sa * rr, r * sy * (0.25 + W() * 0.3)); ring.push(q); const d = [F.lit[0] + (q[0] - c[0]) / r, F.lit[1], F.lit[2] + (q[2] - c[2]) / r], l = Math.hypot(d[0], d[1], d[2]); rn.push(d.map((v) => v / l)); }
        for (let k = 0; k < n; k++) { const j = (k + 1) % n; g.triON(top, ring[k], ring[j], F.lit, rn[k], rn[j], c, cT, col, col); g.triON(bot, ring[j], ring[k], [0, -1, 0], rn[j], rn[k], c, cB, col, col); }
        st.shrubs++; };
      // a tree fern h tall: the stem upright, the fronds arching out of its top in the open air
      const wTree = (g, F, p, h) => { const L = h * 0.42, n = 7, a0 = W() * TAU, yt = p[1] + h, c0 = [FERN[0] * 0.6, FERN[1] * 0.66, FERN[2] * 0.6], inn = [p[0], yt - L, p[2]], r0 = [p[0], yt, p[2]]; cyl(g, p[0], p[1] - 0.25 - 0.09 * F.sl, p[2], 0.09, h + 0.25 + 0.09 * F.sl, 5, STEM, null, 0.06);
        for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + (W() - 0.5) * 0.4, ca = Math.cos(a), sa = Math.sin(a), l = L * (0.85 + W() * 0.3), w = l * 0.2, m = l * (0.22 + W() * 0.1), c1 = vary(FERN, W, 0.14), c2 = [c1[0] * 1.15, c1[1] * 1.12, c1[2]];
          const m1 = [p[0] + ca * l * 0.55 - sa * w, yt + m, p[2] + sa * l * 0.55 + ca * w], m2 = [p[0] + ca * l * 0.55 + sa * w, yt + m, p[2] + sa * l * 0.55 - ca * w], tp = [p[0] + ca * l, yt - l * 0.12, p[2] + sa * l];
          g.triON(r0, m1, m2, F.lit, F.lit, F.lit, inn, c0, c1, c1); g.triON(m1, m2, tp, F.lit, F.lit, F.lit, inn, c1, c1, c2); }
        st.ferns++; };
      for (const [side, from, to] of WALL) for (let s = Math.max(3, s0 + from); s <= s0 + to + END; s += STEP) for (let o = 1.6; o < 48; o += STEP) {
        const w = T.wS(s), q = crAt(clamp(s + (W() - 0.5) * STEP, 2, sMax)), oe = o + (W() - 0.5) * STEP, oo = w + oe, x = q.px + q.nx * side * oo, z = q.pz + q.nz * side * oo, r1 = W(), r2 = W(), r3 = W(), F = frame(x, z);
        if (F.sl <= SL || F.sl > 5 || onSlope(x, z) > 0.2) continue;
        const v = s - s0 - to, fade = v > 0 ? 1 - v / END : 1, foot0 = side < 0 ? clamp(1 - (s - s0 - 60) / END, 0, 1) : 0, area = STEP * STEP * Math.hypot(1, F.sl), young = D2 * area * fade, low = (oe < KEEP ? D0 * foot0 : oe < 20 ? D1 * Math.min(1, (22 - oe) / 9) : 0) * area * fade;
        const cover = clamp(vrLCf(x, z, 1) + 0.8 * vrLCf(x, z, 2) + 0.12, 0, 1); if (r1 > (young + low) * cover) continue;
        const nn = vrNear(x, z); if (nn.d < oo - 0.5 || busy(x, z, 0.6) || vrWater(x, z).e > -4) continue;
        const isLow = r1 > young * cover, far = oe > 5, isFern = r2 < (isLow ? 0.74 : 0.5), h = 2.2 + r3 * 2.6;
        const size = !isLow ? (isFern ? h * 0.42 : 0.45 + r3 * 0.45) : isFern ? (far ? 0.95 + r3 * 0.5 : 0.6 + r3 * 0.5) : far ? 0.4 + r3 * 0.4 : 0.35 + r3 * 0.3;
        if (nn.d < w + lerp(KEEP, EDGE, foot0) + 1.2 * size || (isLow && lay(x, z, 1.2 * size))) continue;   // (where 'lay' lets a plant stand, the rows above have planted already)
        const g = zid.get(x, z), p = [x, vrGround(x, z), z]; st.wall++;
        if (!isLow && isFern) wTree(g, F, p, h); else if (isFern) wFern(g, F, p, size); else wShrub(g, F, p, size, isLow ? SHRUB : YOUNG);
      }
      if (zid !== und) API.ownRnd(() => zid.addTo(root, out.matV, false, true));
    }
    API.ownRnd(() => und.addTo(root, out.matV, API.LOD.tier > 0, true));   // (NIZKA: the undergrowth casts no shadow)
    if (API.LOD.tier === 0) {   // NIZKA: and no chunk of it is drawn past FAR from the camera (a fern there is under two pixels on the phone)
      const FAR = 100, far = root.children.slice(n0).map(m => { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere; return [m, b.center.x, b.center.z, b.radius + FAR]; }), prev = out.dyn.afterCam;
      out.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car); const cx = cam.position.x, cz = cam.position.z; for (const f of far) { const dx = f[1] - cx, dz = f[2] - cz; f[0].visible = dx * dx + dz * dz < f[3] * f[3]; } };
    }
  }

  /* How deep a tree's foot goes (24. 12. 2026): the canopy tree ('rain') stands on buttresses 0.1 of its crown's width out from the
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
        if (!on) { on = true; queueMicrotask(() => { if (own) root.add = add0; else delete root.add; }); }   // (aoWorld adds all its cells at once)
        const P = o.geometry.attributes.position.array, I = o.geometry.index.array, keep = [];
        for (let i = 0; i + 5 < I.length; i += 6) { const n = I[i] * 3; if (vrSlope((P[n] + P[n + 3]) / 2, (P[n + 2] + P[n + 5]) / 2) > 0.9) st.aoSteep++; else for (let k = 0; k < 6; k++) keep.push(I[i + k]); }   // (a strip: 6 indices, the first its foot's corner n, then n + 1)
        if (keep.length < I.length) { o.geometry.setIndex(new THREE.BufferAttribute(new I.constructor(keep), 1)); if (!keep.length) o.visible = false; }
      }
      return add0.apply(this, objs);
    };
  }

  /* The forest on the steep slopes (the second phase, 23. 12. 2026). The builder plants no tree where the ground is steeper than 1.2 (50 degrees),
     so the steep stretches where ESA WorldCover has tree cover stood as bare green banks: left of the road at 400-470 m above all, where the canopy
     height map has a closed forest ~21 m high (docs/proge/tapini.md). The same trees here (the style's kinds, heights, density, the tints, the
     distance off the road with nearK, so no crown over the road), only on the ground the builder skips, to 60 m from the road and a little thinner (the phone's budget); the foot sunk a
     little deeper, the bole stands upright. No collision; a random stream of its own. Instanced like the builder's trees (World's IChunks, 96 m):
     on the lowest quality the far ones take the light shape and the shadow comes from the coarse copy; merged into the builder's chunks they
     cost 163 thousand vertices at the start (61 of them in the shadow pass). */
  function strmina(ctx, TR, dens) {
    if (!T || !T.def || T.def.id !== 'tapini') return;
    const { out, root, excluded } = ctx, R = rng(50611), G = API.VR.G, SP = 5 / Math.sqrt(dens), st = World.ext.tapini.stats, STEEP = 1.2, MAX = 5;   // (MAX: the cut the builder makes where the smoothed road lies under the height model, at ~480 m, is steeper than the hill itself; the forest stands there all the same)
    // (one set of chunks per shape: 'rain' twice in the style's kinds is one shape; no thinning by the road (th = 0): every tree stands as it did when the scenery's chunks held them)
    const mat = API.ownRnd(() => API.ouCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), out.dyn.ouCut)), by = new Map();
    const tk = TR.kinds.map(k => { let t = by.get(k); if (!t) { t = API.ownRnd(() => new API.IChunks(World.gore.treeGeo(k, false), mat, 96)); t.th = 0; by.set(k, t); } return t; });
    st.steepTrees = 0;
    const x1 = G.x0 + (G.nx - 2) * API.VRC, z1 = G.z0 + (G.nz - 2) * API.VRC;
    for (let zz = G.z0 + API.VRC; zz < z1; zz += SP) for (let xx = G.x0 + API.VRC; xx < x1; xx += SP) {
      const x = xx + (R() - 0.5) * SP * 0.9, z = zz + (R() - 0.5) * SP * 0.9, r1 = R(), r2 = R(), r3 = R(), r4 = R();
      if (vrDist(x, z) > 60) continue;
      const c = vrLC(x, z), p = 0.7 * (c === 1 ? TR.forest : c === 2 ? TR.forest * 0.25 : 0); if (r1 > p) continue;   // (0.7: the phone's budget of vertices)
      const sl = vrSlope(x, z); if (!(sl > STEEP) || sl > MAX) continue;
      const k = Math.floor(r3 * tk.length), hgt = TR.h[0] + r4 * (TR.h[1] - TR.h[0]), wid = hgt * (TR.kinds[k] === 'rain' ? 0.5 + r2 * 0.2 : 0.75 + r2 * 0.25), nn = vrNear(x, z);
      if (nn.i >= 0 && nn.dd < TR.near + TR.nearK * wid) continue;
      if (excluded(x, z) || vrWater(x, z).e > -4 || onSlopeT(x, z)) continue;
      tk[k].add(x, vrGround(x, z) - Math.max(foot(x, z, TR.kinds[k], wid), 0.15 + 0.02 * hgt + Math.min(2.2, 0.5 * (sl - STEEP))), z, -r1 * 70, wid, hgt, [0.92 + r2 * 0.16, 0.94 + r4 * 0.12, 0.92 + r3 * 0.14]); st.steepTrees++;   // (-: the turn the merged copy had)
    }
    const lod0 = out.treeLod || 0;
    API.ownRnd(() => { for (const t of by.values()) t.addTo(root, true); if (API.treeLod) { API.treeLod(root, out, mat); out.treeLod = (out.treeLod || 0) + lod0; } });
  }
  /* The bank over the road (the user's choice B of 24. 12. 2026, docs/proge/tapini.md): the shared terrain (js/world-vrsic.js vrH) keeps a flat shelf
     to 9 m past the barrier's line and then a nearly upright wall; here the ground on the uphill side rises evenly from FOOT m past the road's edge
     to the real terrain TOP m past it. Only the heights of the terrain's 5 m grid are raised, before anything reads them; the road, its heights and its barrier's line
     (js/core.js, which reads no terrain) stay. No triangle of the grid may come up through the road: at every metre of it, from barrier to barrier,
     the raised vertices of the triangle there are held down until it is CLEAR m under the road (or as it was, where it was already higher). */
  let bregUp = null;   // per side (0 left, 1 right) and sample: 0 no bank there .. 1 the whole bank
  function breg() {
    const P = API.VR, G = P.G, VRC = API.VRC, FOOT = 3, TOP = 18, CLEAR = 0.1, N = T.N, st = World.ext.tapini.breg = { raised: 0, most: 0 };
    // how much each side of the road is an uphill one: the real terrain 23 m past its edge, its mean along ~20 m (no knoll on the valley's side)
    const up = [-1, 1].map((sd) => { const a = new Float32Array(N), b = new Float32Array(N);
      for (let i = 0; i < N; i++) { const o = sd * (T.wAt(i) + 23); a[i] = sstep(5, 12, API.vrDem(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]); }
      for (let i = 0; i < N; i++) { let m = 0, c = 0; for (let k = Math.max(0, i - 5); k <= Math.min(N - 1, i + 5); k++) { m += a[k]; c++; } b[i] = m / c; }
      return b; });
    bregUp = up;
    const add = new Map();
    for (let j = 0; j < G.nz; j++) for (let i = 0; i < G.nx; i++) {
      const x = G.x0 + i * VRC, z = G.z0 + j * VRC; if (vrDist(x, z) > 40) continue;
      const n = vrNear(x, z), d = n.i < 0 ? 0 : n.d - T.wAt(n.i); if (d <= FOOT || d > 28) continue;   // (d: past the road's edge)
      const w = up[n.lat > 0 ? 1 : 0][n.i], y = n.hn - 0.3; if (w <= 0) continue;
      const h = API.vrGH(i, j), a = (lerp(y, API.vrFar(x, z), clamp((d - FOOT) / (TOP - FOOT), 0, 1)) - h) * w;
      if (a > 0.02) add.set(j * G.nx + i, a);
    }
    const at = (i, j) => add.get(j * G.nx + i) || 0;
    for (let s = 0; s < (N - 1) * T.ds; s += 0.5) { const q = crAt(s), k = T.idx(s), y = T.hy[k] + T.grade[k] * (s - k * T.ds);
      for (let o = -T.bl[k]; o <= T.br[k] + 0.01; o += 0.5) {
        const gx = (q.px + q.nx * o - G.x0) / VRC, gz = (q.pz + q.nz * o - G.z0) / VRC, i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
        const V = u + v <= 1 ? [[i, j, 1 - u - v], [i + 1, j, u], [i, j + 1, v]] : [[i + 1, j + 1, u + v - 1], [i, j + 1, 1 - u], [i + 1, j, 1 - v]];   // (the same two triangles of a cell as vrGround)
        let sum = 0, old = 0; for (const [a, b, c] of V) { sum += c * at(a, b); old += c * API.vrGH(a, b); }
        const room = Math.max(0, y - CLEAR - old); if (sum <= room) continue;
        for (const [a, b] of V) { const e = at(a, b); if (e) add.set(b * G.nx + a, e * room / sum); }
      } }
    for (const [k, a] of add) if (a > 0.02) { G.h[k] += a; st.raised++; st.most = Math.max(st.most, a); }
  }

  /* ---- The road's surface (25. 12. 2026). The road was cut by a bulldozer and never paved (docs/proge/tapini.md): the trucks' wheels have worn two
     deep ruts into the clay, the mud squeezed out of them dries as a paler rim, a dry ridge with stones and a little grass stays between them; beside
     them loose earth, and grass and leaf litter creep in over the road's edge. The worst mud is bridged with logs laid across. Colour and low scenery
     only: the road's height, width and grip stay the game's (the dips in which the water stands are the track's own def.bumps). No source says how
     deep the ruts are nor what colour the mud is: an estimate, in the grey-brown of the Odločitve card "barva ceste" 2. ---- */
  const RUT = 0.95, TILE = 17.6, WR = 2.2, WE = 3;   // (m: a wheel's rut from the line the trucks drive, the texture's length along the road, the half width of its rutted half, the width of its edge half)
  const CLAY = [0.335, 0.29, 0.235], DRY = [0.45, 0.39, 0.31], WET = [0.19, 0.155, 0.115], LITTER = [0.24, 0.16, 0.09], BLADE = [0.27, 0.36, 0.13], STRAW = [0.42, 0.4, 0.2];
  let glinaT = null;
  function glina(low) {   // one texture with alpha: its left half the ruts (4.4 m wide), its right half the road's ragged edge (3 m, from inside to outside); it repeats along the road
    if (glinaT) return glinaT;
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
    for (let j = 0; j < H; j++) for (let i = 0; i < HW; i++) {
      const big = n1(i, j), n = n2(i, j), f = n3(i, j), m = n4(i, j), fine = n5(i, j);
      {   // the ruts
        const x = (i + 0.5) / HW * 2 * WR - WR, sg = x < 0 ? 0 : 1, e = Math.abs(x - (sg ? RUT : -RUT) - wa[sg][j]), hw = 0.23 + 0.19 * (sg ? l3[j] : l5[j]), en = e + (n - 0.5) * 0.2 + (f - 0.5) * 0.09, ax = Math.abs(x), path = 1 - sstep(0.3, 1, e + (big - 0.5) * 0.5 + (n - 0.5) * 0.3);
        const deep = 1 - sstep(hw * 0.55, hw * 1.2, en), rim = sstep(hw * 0.95, hw * 1.35, en) * (1 - sstep(hw * 1.5, hw * 2.9, en)) * sstep(0.2, 0.7, m), k = 0.8 + big * 0.18 + n * 0.12 + f * 0.14 + (fine - 0.5) * 0.14;
        R = CLAY[0] * k; G = CLAY[1] * k; B = CLAY[2] * k;
        const mid = 1 - sstep(0.22, 0.5, ax + (n - 0.5) * 0.3); mix(WET, path * 0.42);
        mix(DRY, Math.max(rim * 0.62, mid * 0.3 * (0.5 + f))); mix(WET, deep * (0.62 + 0.36 * sstep(0.3, 0.65, m)));
        if (deep > 0.2 && l6[j] > 0.35) { const t = Math.sin(TAU * (j / PX / 0.15 + e * 3)) * 0.13 * deep; R *= 1 + t; G *= 1 + t; B *= 1 + t; }   // (the tyres' tread pressed into the clay)
        const g = mid * sstep(0.53, 0.64, m * 0.6 + n * 0.25 + f * 0.15); if (g > 0) { mix(fine > 0.62 ? STRAW : BLADE, g * 0.85); const t = 0.55 + fine * 0.7; R += (R * t - R) * g; G += (G * t - G) * g; B += (B * t - B) * g; }
        set(i, j, 0.94 * (1 - sstep(1.32, 2.12, ax + (big - 0.5) * 0.6 + (n - 0.5) * 0.35)));
      }
      {   // the edge: x from 3.4 m off the road's middle outwards (the road's edge at 1.1, the drawn verge from 1.7, its ditch at 2.5)
        const x = (i + 0.5) / HW * WE, ob = 2.02 + (l1[j] - 0.5) * 0.9 + (l2[j] - 0.5) * 0.4, k = 0.82 + big * 0.2 + n * 0.14 + f * 0.16 + (fine - 0.5) * 0.18;
        const inn = sstep(0.12, 0.95, x + (big - 0.5) * 0.8 + (n - 0.5) * 0.4), out = 1 - sstep(ob - 0.1, ob + 0.1, x + (n - 0.5) * 0.5 + (f - 0.5) * 0.4);
        R = CLAY[0] * k; G = CLAY[1] * k; B = CLAY[2] * k;
        mix(DRY, 0.4 * sstep(0.5, 1.1, x) * (1 - sstep(1.5, 1.9, x)) * sstep(0.35, 0.7, n)); mix(WET, 0.5 * sstep(1.75, 2.35, x));
        mix(LITTER, sstep(0.64, 0.74, f * 0.7 + fine * 0.3) * 0.7 * sstep(0.7, 1.3, x));
        const g = sstep(0.55, 0.64, m * 0.62 + n * 0.24 + f * 0.14 + (x - 1.32) * 0.17) * sstep(0.35, 0.75, x); if (g > 0) { mix(f > 0.7 ? STRAW : BLADE, g * 0.9); const t = 0.5 + fine * 0.8; R += (R * t - R) * g; G += (G * t - G) * g; B += (B * t - B) * g; }
        set(i + HW, j, inn * out * 0.96);
      }
    }
    // stones: grey, each with its light upper and its shaded lower side, few in the ruts (pressed in), most between them and along the road's edge
    const q = rng(50820), dot = (cx, cy, r, c, a) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) { const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy); if (d > r || x < 0 || x >= W) continue;
      const o = (((y % H) + H) % H * W + x) * 4, t = a * Math.min(1, (r - d) * 1.6 + 0.35); for (let k = 0; k < 3; k++) D[o + k] = clamp(lerp(D[o + k], c[k] * 255, t), 0, 255); } };
    for (let k = 0; k < 1150; k++) { const edge = k > 420, x = edge ? HW + (0.12 + 0.55 * q()) * HW : q() * HW, y = q() * H, r = (0.012 + 0.05 * Math.pow(q(), 3)) * PX * (low ? 1.2 : 1), t = 0.32 + q() * 0.2, c = [t * 1.03, t, t * 0.94];
      if (!edge && r > 0.9) { const xm = Math.abs(x / HW * 2 * WR - WR); if (Math.abs(xm - RUT) < 0.4) continue; }
      dot(x + r * 0.35, y - r * 0.35, r * 1.15, [0.13, 0.11, 0.085], 0.6); dot(x, y, r, c, 0.95); dot(x - r * 0.25, y + r * 0.25, r * 0.5, [t + 0.14, t + 0.13, t + 0.11], 0.7); }
    const t = new THREE.DataTexture(D, W, H, THREE.RGBAFormat);
    t.wrapS = THREE.ClampToEdgeWrapping; t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = low ? 1 : 4; t.needsUpdate = true;
    return (glinaT = { t, wa, H });
  }
  const zn = (x, k) => { const a = Math.floor(x), f = x - a; return lerp(rpHash(a, k), rpHash(a + 1, k), f * f * (3 - 2 * f)); };   // (value noise along the road, 0..1)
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
    const OR = [-WR, WR], OE = [3.4, 4.5, 5.1, 5.7, 5.95, 6.4];
    const yE = (i, side, o) => (o <= 4.5 ? T.hy[i] + 0.034 : o < 5.1 ? T.hy[i] + 0.03 : vergeY(i, side, o) + 0.035);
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
    const flat = (water, s, d, hl, hw, F, up, sk) => { const M = KOS[clamp(Math.floor((T.idx(s + hl * 1.1) - 1) / PC), 0, KOS.length - 1)], I = water ? M.v : M.i, w3 = RP() * TAU, w2 = RP() * TAU, b = M.p.length / 3;
      const put = (x, z, c, a) => { M.p.push(...at(s + x, clamp(d + z, -4.4, 4.4), up)); M.n.push(0, 1, 0); M.t.push(water ? 3 : 2, 0); M.c.push(c[0], c[1], c[2], a); };
      put(0, 0, F[0][1], F[0][2]);
      for (const [f, c, a] of F) for (let k = 0; k < n; k++) { const t = k / n * TAU, r = f * (0.8 + 0.13 * Math.sin(3 * t + w3) + 0.1 * Math.sin(2 * t + w2) + 0.05 * Math.sin(7 * t + w2)); put(Math.cos(t) * hl * r + Math.sin(t) * hw * r * sk, Math.sin(t) * hw * r, c, a); }
      for (let k = 0; k < n; k++) I.push(b, b + 1 + (k + 1) % n, b + 1 + k); for (let r = 1; r < F.length; r++) for (let k = 0; k < n; k++) { const p = b + 1 + (r - 1) * n + k, q = b + 1 + (r - 1) * n + (k + 1) % n; I.push(p, q, p + n, q, q + n, p + n); } };
    const BLATO = [0.2, 0.163, 0.12], ROB = [0.15, 0.12, 0.088], VODA = [0.25, 0.178, 0.104];   // (wet clay, the puddle's soaked rim, the water milky with clay: its colour is an assumption)
    const rutAt = (s, sg) => lineR(s) + (sg ? RUT : -RUT) + wa[sg][Math.floor(((s / TILE) % 1 + 1) % 1 * H) % H];
    const luza = (s, d, hl, hw, sk) => { flat(false, s, d, hl * 1.45, hw * 1.55, [[0.68, ROB, 0.92], [1, BLATO, 0]], 0.037, sk); flat(true, s, d, hl, hw, [[0.84, VODA, 0.96], [0.97, VODA, 0]], 0.039, sk); };
    const free = (s) => s > T.startS + 6 && s < T.finishS - 5 && !HLODI.some(([h, l]) => Math.abs(s - T.startS - h) < l / 2 + 1.5);
    for (const d of DIPS) { if (!free(d.s)) continue; const k = clamp(d.h / 0.18, 0.55, 1.2), c = lineR(d.s) + (RP() - 0.5) * 1.2, sk = (RP() - 0.5) * 0.8;
      flat(false, d.s, c, (1.9 + RP()) * k * 1.6, (1.5 + RP() * 0.6) * k * 1.35, [[0.5, BLATO, 0.85], [1, BLATO, 0]], 0.036, sk);
      if (d.h > 0.14) luza(d.s, c, (1 + RP() * 0.6) * k, (1.05 + RP() * 0.55) * k, sk); else for (const sg of [0, 1]) if (RP() < 0.75) luza(d.s + RP() - 0.5, rutAt(d.s, sg), (0.9 + RP() * 0.8) * k, 0.26 + RP() * 0.12, 0); }
    for (let s = T.startS + 9; s < T.finishS - 6; s += 7 + RP() * 17) { const sg = RP() < 0.5 ? 0 : 1, hl = 0.6 + RP() * RP() * 2, hw = 0.17 + RP() * 0.08; if (free(s) && damp(s) < 0.5) luza(s, rutAt(s, sg), hl, hw, 0); }
    // the logs of the corduroy: trunks of the forest beside it, laid across close together and sunk into the mud, worn and muddy where the wheels run
    const RL = rng(50833), LES = [0.5, 0.42, 0.31], lesM = new THREE.MeshLambertMaterial({ vertexColors: true }); lesM.userData.wet = true; let lg = null, logs = 0;
    const debla = (s, o0, o1, r, up, sk) => { const m = low ? 3 : 6, tone = 0.72 + RL() * 0.45, J = [], E = [-1.25, -0.42, 0.42, 1.25], c = lineR(s);
      for (let k = 0; k <= m; k++) { const o = lerp(o0, o1, k / m), t = (k / m - 0.5) * sk, a = at(s + t, clamp(o, -4.9, 4.9), 0), f = 1 - 0.12 * k / m, d = crAt(clamp(s + t, 0, L)), y = Math.abs(o) > 4.5 ? Math.max(a[1], vrGround(a[0], a[2])) : a[1], wh = Math.max(1 - sstep(0.15, 0.6, Math.abs(o - c - RUT)), 1 - sstep(0.15, 0.6, Math.abs(o - c + RUT)));
        J.push(E.map((e) => { const l = lerp(tone * (0.72 + 0.28 * Math.cos(e)), 0.62, wh * 0.5); return { p: [a[0] + d.tx * Math.sin(e) * r * f, y + up + (Math.cos(e) - 1) * r * f, a[2] + d.tz * Math.sin(e) * r * f], n: [d.tx * Math.sin(e), Math.cos(e), d.tz * Math.sin(e)], c: [lerp(LES[0], BLATO[0] * 1.25, wh * 0.75) * l, lerp(LES[1], BLATO[1] * 1.25, wh * 0.75) * l, lerp(LES[2], BLATO[2] * 1.25, wh * 0.75) * l] }; })); }
      const low1 = [J[0][0].p[0], J[0][0].p[1] - 9, J[0][0].p[2]];
      for (let k = 0; k < m; k++) for (let e = 0; e < 3; e++) { const a = J[k][e], b = J[k + 1][e], c1 = J[k + 1][e + 1], d = J[k][e + 1]; lg.triON(a.p, b.p, c1.p, a.n, b.n, c1.n, low1, a.c, b.c, c1.c); lg.triON(a.p, c1.p, d.p, a.n, c1.n, d.n, low1, a.c, c1.c, d.c); }
      for (const [q, sg] of [[J[0], -1], [J[m], 1]]) { const h = q.map(v => v.p), inn = J[sg < 0 ? 1 : m - 1][1].p, col = [0.5, 0.41, 0.28]; lg.triO(h[0], h[1], h[2], col, inn); lg.triO(h[0], h[2], h[3], col, inn); }   // (the sawn ends)
      logs++; };
    for (const [h, l] of HLODI) { const s0 = T.startS + h, c0 = lineR(s0); lg = new API.GB();
      flat(false, s0, c0, l * 0.66, 3.5, [[0.7, ROB, 0.92], [0.88, BLATO, 0.75], [1.1, BLATO, 0]], 0.036, 0);
      for (let s = s0 - l / 2, r = 0.15; s < s0 + l / 2;) { const c = lineR(s), hl = 2.5 + RL() * 0.8; debla(s, c - hl + (RL() - 0.5) * 0.6, c + hl, r, 0.085 + RL() * 0.03, (RL() - 0.5) * 0.3); const q = 0.125 + RL() * 0.055; s += r + q + 0.015 + RL() * 0.05; r = q; }
      const lm = new THREE.Mesh(lg.geometry(), lesM); lm.name = 'tapini-hlodi'; lm.receiveShadow = true; lm.matrixAutoUpdate = false; root.add(lm); }
    // drawn on the road like js/world.js' ragged gravel edge; the first number of the uv says what it is: under 1 the texture, 2 mud and 3 water (flat colours). The water
    // is muddy brown when looked down into and has the sky's light at a low angle (the fog's colour is the horizon's: by day, at dusk and in the rain)
    const mat = new THREE.MeshLambertMaterial({ map, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -6 }); mat.userData.wet = true;   // (darker in the rain with the road: Render)
    mat.onBeforeCompile = (sh) => {
      sh.vertexShader = 'varying vec3 vPl;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvPl = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = 'varying vec3 vPl;\n' + sh.fragmentShader.replace('#include <map_fragment>', 'vec4 glT = mapTexelToLinear(texture2D(map, vUv)); diffuseColor *= mix(glT, vec4(1.0), step(1.5, vUv.x));')
        .replace('#include <fog_fragment>', '#ifdef USE_FOG\n{ float luF = 1.0 - clamp(normalize(cameraPosition - vPl).y, 0.0, 1.0); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, step(2.5, vUv.x) * (0.03 + 0.6 * luF * luF * luF * luF)); }\n#endif\n#include <fog_fragment>'); };
    for (const M of KOS) { const g = new THREE.BufferGeometry(), f = (a, k) => new THREE.Float32BufferAttribute(a, k); for (const x of M.v) M.i.push(x);
      g.setAttribute('position', f(M.p, 3)); g.setAttribute('normal', f(M.n, 3)); g.setAttribute('uv', f(M.t, 2)); g.setAttribute('color', f(M.c, 4)); g.setIndex(M.i); g.attributes.color.noSeason = true;
      const m = new THREE.Mesh(g, mat); m.name = 'tapini-glina'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = -1; root.add(m); }
    st.kosov = KOS.length; st.ogl = KOS.reduce((q, M) => q + M.i.length, 0); st.hlodi = logs; World.ext.tapini.cesta = st;
  }

  let onSlopeT = () => false;   // (the half-overgrown slope at 472-560 m keeps its young growth only: set by rob())

  World.ext.tapini = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 505, snow: 'none',
    ground: { grass: [0.42, 0.52, 0.24], forest: [0.16, 0.3, 0.12], shrub: [0.3, 0.42, 0.18], built: [0.52, 0.46, 0.38], rock: [0.36, 0.38, 0.25], dry: [0.56, 0.41, 0.28] },   // (rock: the steep slopes over the road, too steep for the trees of the builder, are overgrown too: ferns and scrub, not bare grey rock)
    road: { line: 'none', gravel: [0.55, 0.6, 0.66], shoulder: [0.49, 0.525, 0.56] }, dust: [0.62, 0.56, 0.48],   // (the Odločitve card "barva ceste" 2: grey-brown. The earth texture is a warm brown itself (js/tex.js, makadam), so the tint over it is cool: on the screen ~(0.31, 0.28, 0.24). The road's edge the same earth, a little darker, not the builder's grey of a sealed road's shoulder)
    relief: { rut: [0.39, 0.34, 0.28], mud: [0.31, 0.27, 0.22], log: [0.46, 0.35, 0.24], gap: [0.2, 0.14, 0.09], hole: [0.34, 0.3, 0.25], water: [0.32, 0.24, 0.16] },   // (the road's relief: the grey-brown earth, the deep ruts in it, the logs of the corduroy, the mud between them)
    // the hill rainforest of the Owen Stanley Range's southern side (docs/proge/tapini.md): a closed evergreen canopy 10-26 m high (kept 3 m off the road's edge for the camera) where ESA
    // WorldCover has tree cover, young trees and shrubs of the regrowth at the road's edges and on the old gardens of the spurs, few trees on the grass
    trees: { kinds: ['rain', 'rain', 'broad'], forest: 0.55, open: 0.05, h: [10, 26], young: 0.16, near: 3.2, nearK: 0.46, foot, youngKinds: [['fern', 2.2, 2.6], ['young', 1.1, 2.0]] },   // (the canopy's trees: tall pale boles
    // on buttresses, the crowns only at the top and none over the road for the camera; tree ferns and the regrowth's shrubs along the road's cut and at the forest's edge)
    rocks: { cols: [[0.29, 0.3, 0.27], [0.27, 0.27, 0.24], [0.32, 0.32, 0.29], [0.25, 0.26, 0.24]], moss: [0.11, 0.19, 0.07] },   // (the Odločitve card "skale" 1: dark, wet, mossy boulders that do not stand out of the forest; the colours are an estimate)
    rails: false, poles: null, posts: false, signs: null, skiers: 0, nets: false, snowbanks: false, lifts: false,
    boards: { banner: 'TIME TRIAL' },
    pads: () => { breg(); return []; },   // (called right after the terrain is laid out and before any of it is read; no level plots of its own)
    vergeCut: (i, side) => bregUp[side > 0 ? 1 : 0][i] > 0.1,
    fans: 0.3,   // (a remote road with no village on it: only a few onlookers at the finish)
    animals: [{ kind: 'parrot', n: 8, clear: 28 }],   // (clear: at least 28 m over the ground all round their circles, over the canopy: the hill on the left rises faster than they flew)
    extra: (c) => { if (World.ext.tapiniDan) World.ext.tapiniDan(c); rob(c); strmina(c, c.S.trees, opts.density || 1); brezPolic(c.root); cesta(c); },   // the race day beside the road: js/world-tapini-dan.js; the undergrowth at the road's edge and the half-overgrown slope: rob() above
  });
})();
