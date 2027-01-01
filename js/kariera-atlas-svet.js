/* Career Atlas, the map's world (docs/kariera-atlas.md, PR #1554; O-27-4): a made-up land (no real place) as the plan's picture
   docs/kariera-atlas/zemljevid.webp draws it. Everything is laid out in the plan's pixels (1920 × 1080) and put into the world through the
   map's own camera (CAM: 38° down), so the map's first view is the picture: the mountains at the back (the gravel hill road to the rally's hut,
   the serpentine to the open roads' top, the snowy hairpins on the right), the lake, the river through its gorge to the sea, the two
   highways with their roundabouts and the bridge, the railway, the circuit, the places' buildings, the forests in groups.
   No words in the world: the names are the capsules (js/kariera-atlas-zemljevid.js). window.AtlasSvet = { build(T3, scene), PLACES, at(id),
   CAM, toWorld, KAT, vrstaProge, kategorija, KRIZISCE }; 14 draw calls, ~176 thousand vertices drawn (10 thousand firs in 4 strips near/far, far ones 3-sided; shadows baked into the ground), ~45 thousand
   in the geometries (each once); the places stand on the land (no slabs). x across, z towards the camera, y up */
(function () {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function hash(i, j) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  // the forests' crowns in the ground's picture over a rectangle of the plan: 1 at a crown's top, 0 between the trees. A point in every cell,
  // the nearest of nine; the points (two noises each) are worked out once
  function crowns(u0, v0, u1, v1) {
    const i0 = Math.floor(u0 / 7.5) - 1, j0 = Math.floor(v0 / 6) - 1, w = Math.floor(u1 / 7.5) + 2 - i0, n = Math.floor(v1 / 6) + 2 - j0, X = new Float64Array(w * n), Y = new Float64Array(w * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < w; i++) { X[j * w + i] = i0 + i + hash(i0 + i, j0 + j); Y[j * w + i] = j0 + j + hash(j0 + j + 57, i0 + i - 31); }
    return (u, v) => {
      const x = u / 7.5, y = v / 6, k0 = (Math.floor(y) - j0) * w + Math.floor(x) - i0; let best = 9;
      for (let k = k0 - w; k <= k0 + w; k += w) for (let a = k - 1; a < k + 2; a++) { const dx = X[a] - x, dy = Y[a] - y, q = dx * dx + dy * dy; if (q < best) best = q; }
      return 1 - Math.min(1, Math.sqrt(best) * 1.3);
    };
  }
  function vnoise(x, y) {
    const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y) { let s = 0, a = .5, f = 1; for (let k = 0; k < 4; k++) { s += a * vnoise(x * f, y * f); f *= 2.03; a *= .5; } return s / .9375; }
  function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = t + Math.imul(t ^ (t >>> 7), 61 | t) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* ---- the camera of the plan: the plan's pixel (u, v) ↔ the world ---- */
  const CAM = { pitch: 38, dist: 200, fov: 38, w: 1920, h: 1080 };
  const PI = Math.PI, th = CAM.pitch * PI / 180, SN = Math.sin(th), CS = Math.cos(th), CY = CAM.dist * SN, CZ = CAM.dist * CS, TY = Math.tan(CAM.fov / 2 * PI / 180), AS = CAM.w / CAM.h;
  function dirOf(u, v) { const X = (u / 960 - 1) * TY * AS, Y = (1 - v / 540) * TY; return [X, Y * CS - SN, -Y * SN - CS]; }
  function flat(u, v) { const d = dirOf(u, v), t = -CY / d[1]; return [t * d[0], CZ + t * d[2]]; }   // (the ground plane y = 0)
  function proj(x, z) { const ry = -CY, rz = z - CZ, cy = ry * CS - rz * SN, cz = -ry * SN - rz * CS; return [(x / (cz * TY * AS) + 1) * 960, (1 - cy / (cz * TY)) * 540]; }

  /* ---- the land, in the plan's pixels of its footprint (the ground plane) ---- */
  const PTHd = (u, v) => Math.abs(vnoise(u * .0065 + 21, v * .0095 - 8) - .5), CLRn = (u, v) => vnoise(u * .021 + 7, v * .03 - 3);   // (DET3: gozdne poti, jase)
  const STREAMS = [[[780, 230], [810, 300], [860, 370], [910, 410], [958, 440]], [[1290, 190], [1230, 260], [1140, 300], [1060, 300], [1000, 315]], [[560, 260], [590, 330], [660, 390], [770, 440], [880, 480], [950, 505]]].map(p => ({ p, b: [Math.min(...p.map(q => q[0])) - 12, Math.max(...p.map(q => q[0])) + 12, Math.min(...p.map(q => q[1])) - 12, Math.max(...p.map(q => q[1])) + 12] }));   // (DET3: potoki)
  const RIVER = [[1060, -200], [1050, 120], [1030, 240], [985, 330], [962, 430], [950, 500], [935, 560], [905, 620], [915, 680], [985, 740], [1080, 790], [1190, 835], [1260, 890], [1310, 960], [1340, 1060]];
  const SEA = [[2600, 515], [1680, 548], [1610, 600], [1640, 660], [1790, 712], [1890, 780], [1830, 850], [1650, 905], [1450, 962], [1350, 1030], [1320, 1500], [2600, 1500]];
  const LAKE = { u: 425, v: 455, ru: .5, rv: .5 };   // (v21b: the lake only on the portrait screen; on the wide one the circuit's track is in its place; lay() sets it)
  const PEAKS = [[1290, 305, 320, 128, 20], [1250, 215, 150, 60, 8], [1640, 285, 185, 118, 18], [1690, 150, 160, 70, 12], [1990, 330, 200, 90, 15], [300, 290, 300, 90, 20], [40, 190, 220, 80, 14], [690, 300, 150, 80, 17], [900, 300, 110, 70, 18]];
  function segD(px, py, L) {
    let best = 1e9;
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], b = L[i + 1], ex = b[0] - a[0], ey = b[1] - a[1], ll = ex * ex + ey * ey || 1, t = clamp(((px - a[0]) * ex + (py - a[1]) * ey) / ll, 0, 1);
      best = Math.min(best, Math.hypot(px - a[0] - ex * t, py - a[1] - ey * t));
    }
    return best;
  }
  function inPoly(x, y, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > y) !== (P[j][1] > y) && x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
  const seaD = (u, v) => { const d = segD(u, v, SEA.concat([SEA[0]])); return inPoly(u, v, SEA) ? d : -d; };   // (> 0: in the sea)
  const MTN = (v) => step(470, 235, v);
  let TERR = null;
  function terraces() { if (!TERR) { TERR = []; TERR = PLACES.filter(p => !/koca|vrh/.test(p.k)).map(p => ({ u: p.u, v: p.v + 35, h: landH(p.u, p.v + 35, true).h, ru: 112, rv: 78 })); } return TERR; }
  function landH(u, v, raw) {   // (the height at a footprint pixel and what it is: m mountain, r river, s sea, lk lake; dr, e: the distances)
    const m = MTN(v), back = step(175, -70, v), n = fbm(u * .006, v * .011), r = fbm(u * .0045 + 3, v * .008 - 1), rg = 1 - Math.abs(2 * fbm(u * .011 + 5, v * .016 + 2) - 1), fr = 1 - Math.abs(2 * fbm(u * .0085 + 3, v * .013 - 4) - 1);   // (fr: the far ranges' sharp ridges)
    let h = .6 + (n - .5) * 1.2 + 6 * Math.exp(-(((u - 610) / 120) ** 2 + ((v - 690) / 60) ** 2)), hm = 0;   // (the low hill with the tunnel)
    for (const [pu, pv, ru, rv, a] of PEAKS) hm += a * Math.exp(-(((u - pu) / ru) ** 2 + ((v - pv) / rv) ** 2));
    h += m * (4 + 10 * r) + hm * (.6 + .46 * rg) + m * 8 * (rg - .5) + m * 2.5 * (.5 - Math.abs(2 * fbm(u * .024 - 2, v * .034 + 6) - 1)) + back * (16 + 30 * fbm(u * .004 - 7, v * .004)) + step(0, -380, v) * 60 + step(205, 90, v) * (26 * fr * fr - 5);   // (high massifs with ridges)
    if (!raw) for (const t of terraces()) { const d = Math.hypot((u - t.u) / t.ru, (v - t.v) / t.rv); if (d < 1.7) h = lerp(t.h, h, step(1, 1.7, d)); }   // (a level terrace under a place)
    const dr = segD(u, v, RIVER); h = lerp(.3, h, step(22, 60 + 40 * step(.05, .5, m), dr));   // (the river's bed: flat; a valley through the mountains)
    const e = Math.hypot((u - LAKE.u) / LAKE.ru, (v - LAKE.v) / LAKE.rv) + (fbm(u * .017 + 11, v * .03 + 2) - .5) * .42; h = lerp(.2, h, step(.95, 1.5, e));
    const s = seaD(u, v) + (fbm(u * .013 + 1, v * .013 + 4) - .5) * 44; h = lerp(h, -.1, step(-40, 4, s));   // (the coast: bays and headlands)
    return { h, m, r: 1 - step(12, 18, dr), s, lk: 1 - step(.92, 1.08, e), e, dr, n };
  }
  /* the land's fields on a grid of the plan's pixels (built once): the height, the sun's light with the mountains' shadows, the masks.
     H, the ground's mesh and its picture (groundTex) all read this grid */
  const U0 = -560, U1 = 2480, V0 = -420, V1 = 1400, GU = 304, GV = 228, SUN = [-.78, .5, .37];
  let F = null, TEX = null, TEX0 = null, MG = null;   // (TEX0: the ground's picture before the shadows, bake)
  // the ground mesh's own rows (the plan's pixels: the mountains' closer) and its height at a footprint pixel
  // (17. 12.: on the lowest detail tier (NIZKA, a weak phone) the ground's grid coarser, MLOW: the map's frame no slower than the race's, atlas-telefon)
  let MNU = 0, VS = [], VST = 0, MLOW = null;
  // the world is made in short steps (P3: the menu prepares the map while it rests): a generator's pause between two pieces of work, teci
  // runs one to its end at once. The order of the work (and of the random numbers) is the same either way
  const teci = (g) => { let r; do r = g.next(); while (!r.done); return r.value; };
  const mesh = (low) => { if (low === MLOW) return; MLOW = low; MNU = low ? 336 : 1008; VST = low ? 4 : 2; VS = []; for (let v = V0; v < 60; v += 32) VS.push(v); for (let v = 60; v < 500; v += VST) VS.push(v); for (let v = 500; v <= V1; v += 50) VS.push(v); MG = null; };
  mesh(false);
  function meshH(u, v) {
    const c = MNU + 1, nv = VS.length - 1;
    if (!MG) { const f = fields(); MG = new Float32Array(c * (nv + 1)); for (let j = 0; j <= nv; j++) for (let i = 0; i < c; i++) MG[j * c + i] = bil(f.h, lerp(U0, U1, i / MNU), VS[j]); }
    const xx = clamp((u - U0) / (U1 - U0) * MNU, 0, MNU - .001), i = xx | 0, fx = xx - i, j = clamp(v < 60 ? Math.floor((v - V0) / 32) : v < 500 ? 15 + Math.floor((v - 60) / VST) : 15 + Math.ceil(440 / VST) + Math.floor((v - 500) / 50), 0, nv - 1);
    const fy = clamp((v - VS[j]) / (VS[j + 1] - VS[j]), 0, 1), k = j * c + i;
    return lerp(lerp(MG[k], MG[k + 1], fx), lerp(MG[k + c], MG[k + c + 1], fx), fy);
  }
  function bil(A, u, v) {
    const x = clamp((u - U0) / (U1 - U0) * GU, 0, GU - .001), y = clamp((v - V0) / (V1 - V0) * GV, 0, GV - .001), i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * (GU + 1) + i;
    return (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + GU + 1] * (1 - fx) + A[k + GU + 2] * fx) * fy;
  }
  const H = (x, z) => { const p = proj(x, z); return bil(fields().h, p[0], p[1]); };
  const fields = () => F || teci(fieldsG());
  function* fieldsG() {
    if (F) return F;
    const W = GU + 1, n = W * (GV + 1), A = () => new Float32Array(n), h = A(), sh = A(), sl = A(), sd = A(), lk = A(), rd = A(), mm = A(), fo = A(), sb = A(), ob = A(), wd = A(), fx = A(), fz = A(), ex = A(), ez = A();
    for (let j = 0, k = 0; j <= GV; j++, yield) for (let i = 0; i <= GU; i++, k++) {
      const u = lerp(U0, U1, i / GU), v = lerp(V0, V1, j / GV), L = landH(u, v), f = flat(u, v);
      h[k] = L.h; sd[k] = L.s; lk[k] = L.e; rd[k] = L.dr; mm[k] = L.m; fx[k] = f[0]; fz[k] = f[1];
      fo[k] = fbm(u * .008 - 4, v * .012 + 9); sb[k] = Math.exp(-(((u - 1670) / 230) ** 2 + ((v - 215) / 150) ** 2));   // (the snow lower on the right massif, as the plan)
      ob[k] = Math.max(Math.exp(-(((u - 1290) / 310) ** 2 + ((v - 385) / 135) ** 2)), .62 * Math.exp(-(((u - 1730) / 190) ** 2 + ((v - 345) / 95) ** 2)));   // (the open roads' massif: grass and rock, the firs below)
      for (const [cu, cv, cr] of FLOOR.filter(f => f[1] < 500)) wd[k] = Math.max(wd[k], 1 - Math.hypot(u - cu, (v - cv) / .55) / (cr * 1.15));   // (the forests' floor)
    }
    const HH = (x, z) => { const p = proj(x, z); return bil(h, p[0], p[1]); };
    for (let j = 0, k = 0; j <= GV; j++, yield) for (let i = 0; i <= GU; i++, k++) {   // (the light: the slope to the sun, a ray to the sun for the shadow)
      const a = k - (i > 0 ? 1 : 0), b = k + (i < GU ? 1 : 0), c = k - (j > 0 ? W : 0), d = k + (j < GV ? W : 0);
      const ax = fx[b] - fx[a], ay = h[b] - h[a], az = fz[b] - fz[a], bx = fx[d] - fx[c], by = h[d] - h[c], bz = fz[d] - fz[c];
      let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      let lit = Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
      if (lit > 0 && j > 20) for (let t = 3, st = 3; t < 140; t += st, st *= 1.12) { const yy = h[k] + SUN[1] * t; if (yy > 115) break; if (HH(fx[k] + SUN[0] * t, fz[k] + SUN[2] * t) > yy + .5) { lit *= .6; break; } }
      sh[k] = lit; sl[k] = 1 - ny; ex[k] = nx; ez[k] = nz;
    }
    return F = { h, sh, sl, sd, lk, rd, mm, fo, sb, ob, wd, ex, ez };   // (ex, ez: the slope's way down, the normal's level part)
  }
  /* what covers a mountain's ground at a footprint pixel (the ground's picture and the firs read the same): fa the fir forest (up to the
     tree line, lower on the open roads' massif), al alpine grass above it, ra rock (the steep faces, the high ground), sa snow (the tops only) */
  function cover(u, v, h, sl, m, ob, sb) {
    const a = vnoise(u * .03 + 5, v * .04 - 2), c = vnoise(u * .009 - 1, v * .012 + 6), far = step(215, 120, v), mt = step(.06, .3, m);
    const tl = 27 + (c - .5) * 9 - ob * 21 + far * 40, hh = h + (a - .5) * 3, steep = step(.5, .68, sl + (a - .5) * .1), top = step(tl - 2, tl + 2, hh);
    const sn = 33.5 + (c - .5) * 9 - sb * 6.5 - far * 5 - ob * 9, sa = mt * step(sn - 1.5, sn + 3, h) * (1 - .8 * step(.46, .7, sl));
    return { fa: mt * (1 - top) * (1 - steep), al: mt * top * (1 - steep), ra: mt * clamp(Math.max(steep, top * step(tl + 3, tl + 11, hh) * .75), 0, 1), sa };
  }
  const scr = (u, v, h) => { const fl = flat(u, v), ry = h - CY, rz = fl[1] - CZ, cy = ry * CS - rz * SN, cz = -ry * SN - rz * CS; return [(fl[0] / (cz * TY * AS) + 1) * 960, (1 - cy / (cz * TY)) * 540]; };
  // the ground's picture (2048 × 1024 over the grid's pixels): meadows, the mountains' forests, rock, snow, the sea with its beach, the lake; lit
  function* groundTex(T3) {
    if (TEX) return TEX;
    const f = fields(), TW = 2048, TH = 1024, d = new Uint8Array(TW * TH * 4), W = GU + 1, E = window.AtlasElementi, gnd = E && E.gnd;   // (gnd: the plan's palette, js/kariera-atlas-elementi.js)
    let k = 0;
    const Q = new Float64Array(4), C = new Float64Array(3);   // (the four weights and the colour in arrays: as captured variables every write made a new number object)
    const LOTS = (window.AtlasElementi && AtlasElementi.lots ? AtlasElementi.lots() : []).map(l => { const p = at(l.id), w = p.x == null ? toWorld(p.u, p.v) : [p.x, 0, p.z]; return { x: w[0] + l.dx, z: w[2] + l.dz, hw: l.hw, hd: l.hd }; });   // (the places' lawns: no rectangles)
    const B = (A) => A[k] * Q[0] + A[k + 1] * Q[1] + A[k + W] * Q[2] + A[k + W + 1] * Q[3];
    const mix = (cr, cg, cb, a) => { C[0] += (cr - C[0]) * a; C[1] += (cg - C[1]) * a; C[2] += (cb - C[2]) * a; };
    // the picture is laid over the land from the plan's camera (a texel = a plan pixel as the first view shows it, not its footprint): a face
    // is painted as it is seen, nothing stretches down a steep wall
    // (31. 12.: the ray's way and the crowns make most of this picture's time: the ray's test is proj and meshH written out, nothing allocated;
    // the crowns' points are looked up, crownAt; the same numbers in the same order, the same picture to the byte)
    meshH(0, 0); const G = MG, gc = MNU + 1, gn = VS.length - 2, gm = MNU - .001, VR = Float64Array.from(VS), j5 = 15 + Math.ceil(440 / VST), RY = -CY, RC = RY * CS, RS = -RY * SN, D = new Float64Array(3);
    const below = (t) => {
      const rz = CZ + D[2] * t - CZ, cz = RS - rz * CS, u = (D[0] * t / (cz * TY * AS) + 1) * 960, v = (1 - (RC - rz * SN) / (cz * TY)) * 540, x = (u - U0) / (U1 - U0) * MNU, xx = x < 0 ? 0 : x > gm ? gm : x, i = xx | 0, fx = xx - i;
      let j = v < 60 ? Math.floor((v - V0) / 32) : v < 500 ? 15 + Math.floor((v - 60) / VST) : j5 + Math.floor((v - 500) / 50); j = j < 0 ? 0 : j > gn ? gn : j;
      const y = (v - VR[j]) / (VR[j + 1] - VR[j]), fy = y < 0 ? 0 : y > 1 ? 1 : y, k = j * gc + i, a = G[k] + (G[k + 1] - G[k]) * fx, b = G[k + gc] + (G[k + gc + 1] - G[k + gc]) * fx;
      return CY + D[1] * t <= a + (b - a) * fy;
    };
    const crownAt = crowns(U0 - 8, V0 - 8, U1 + 8, V1 + 8);
    for (let tx = 0; tx < TW; tx++, yield) {
      const u = lerp(U0, U1, (tx + .5) / TW); let tp = 0;
      for (let ty = TH - 1; ty >= 0; ty--) {
        const o = (ty * TW + tx) * 4, v = lerp(V0, V1, (ty + .5) / TH), dd = dirOf(u, v); D[0] = dd[0]; D[1] = dd[1]; D[2] = dd[2];
        let ta = Math.max(0, tp - 4); while (ta > 0 && below(ta)) ta = Math.max(0, ta - 6);
        let tb = ta + 1.5; while (tb < 1300 && !below(tb)) { ta = tb; tb += 1.5; }
        for (let q = 0; q < 6; q++) { const c = (ta + tb) / 2; if (below(c)) tb = c; else ta = c; }
        tp = tb;
        const wx = dd[0] * tb, wz = CZ + dd[2] * tb, fp = proj(wx, wz), fu = fp[0], fv = fp[1];   // (the land's point this texel shows; its footprint pixel)
        const x = clamp((fu - U0) / (U1 - U0) * GU, 0, GU - .001), i = x | 0, fx = x - i, y = clamp((fv - V0) / (V1 - V0) * GV, 0, GV - .001), j = y | 0, fy = y - j;
        k = j * W + i; Q[0] = (1 - fx) * (1 - fy); Q[1] = fx * (1 - fy); Q[2] = (1 - fx) * fy; Q[3] = fx * fy;
        const h = B(f.h), s = B(f.sd), m = B(f.mm), sl = B(f.sl), sh = B(f.sh);
        const n1 = vnoise(u * .045, v * .06), n2 = vnoise(u * .33, v * .41), n3 = vnoise(u * .012 + 9, v * .016), gr = n3 * .65 + n1 * .35;
        { const cl = vnoise(u * .007 + 11, v * .01 - 4), wv = vnoise(u * .03 - 6, v * .045 + 8); C[0] = .37 + .05 * n2; C[1] = .47 + .05 * n2; C[2] = .25; const t0 = (1 - .07 * step(.6, .9, cl)) * (.98 + .04 * wv); C[0] *= t0; C[1] *= t0; C[2] *= t0; } { const t = .97 + .06 * vnoise(u * .0045 + 3, v * .007 - 5); C[0] *= t; C[1] *= t; C[2] *= t; }   // (the meadows: muted)
        if (false) { { const bd = vnoise(u * .021 + 5, v * .028 - 2), fl = vnoise(u * .9 + 1, v * 1.1 - 3); mix(.47, .56, .31, step(.58, .82, bd) * .16); mix(.84, .8, .5, step(.8, .9, n2) * .35); mix(.86, .84, .66, step(.78, .9, fl) * step(.55, .75, n2) * .22); mix(.78, .7, .86, step(.8, .92, 1 - fl) * step(.6, .8, n1) * .14); } }
        if (false) {   // (the fields among the meadows, as the plan: large soft patches, mown pale, a lighter or a darker crop)
          const cx = (wx * .8 + wz * .6) / 13, cz = (wz * .8 - wx * .6) / 8, ix = Math.floor(cx), iz = Math.floor(cz), hh = hash(ix + 40, iz - 17);
          if (hh < .5) { const ex = Math.min(cx - ix, 1 - cx + ix) * 13, ez = Math.min(cz - iz, 1 - cz + iz) * 8, a = step(.5, 1.5, Math.min(ex, ez) + (n1 - .5) * .8) * (1 - step(.02, .3, m)) * .42, fu = (Math.abs(((cz - iz) * 15) % 1 - .5) - .25) * .17; { const me = Math.min(ex, ez); mix(.15, .24, .14, step(.05, .3, me) * (1 - step(.5, .9, me)) * step(.4, .55, n2 + hh * .3) * .6 * (1 - step(.02, .3, m))); }
            { const a2 = Math.min(.62, a * 1.35); if (hh < .09) mix(.6 + fu, .57 + fu, .43, a2); else if (hh < .17) mix(.72 + fu, .64 + fu, .3, a2); else if (hh < .25) mix(.46 + fu, .55 + fu, .3, a2); else if (hh < .33) mix(.5 + fu, .4 + fu, .3, a2); else if (hh < .41) mix(.27 + fu, .37 + fu, .23, a2); else mix(.74 + fu, .68 + fu, .64, a2); } }
        }
        const wd = B(f.wd) - .1 + (n1 - .5) * .3, pa = (1 - step(.02, .3, m)) * (1 - step(0, .22, wd)) * .95, gz = wd > 0 || pa > 0, cv = gz || m > .02 ? vnoise(u * .13, v * .17) : 0, c0 = gz || m > .02 ? crownAt(u, v) : 0, cn = wd > 0 || m > .02 ? cv * .35 + c0 * .85 : 0;
        const lt = gz ? clamp(.5 + (c0 - crownAt(u + 2.2, v + 1.8)) * 1.6, 0, 1) : 0, q = c0 * (.35 + .65 * lt) + cv * .12; if (wd > 0) { mix(.11 + .1 * q, .18 + .15 * q, .12 + .07 * q, step(0, .22, wd) * .95); }   // (the forests' floor: dark, the crowns)
        const les = wd > 0 || m > .02, clr = les ? step(.72, .8, CLRn(fu, fv)) : 0, pth = les ? 1 - step(.004, .009, PTHd(fu, fv)) : 0;
        if (wd > 0) { const a = step(0, .22, wd); mix(.2 + .03 * n2, .3 + .03 * n2, .19, a * clr * .6); mix(.47, .41, .3, a * pth * .85); }   // (DET3: jase, gozdne poti)
        if (pa > 0) mix(.11 + .1 * q, .18 + .15 * q, .12 + .07 * q, pa);   // (v12b: ravnina kot gozdno dno levo od CIRCUIT)
        if (LOTS.length && fv > 300 && fv < 1100) {   // (a place's lot: a mown lawn with a soft, uneven edge, into the meadow or the wood)
          const w = [wx, wz]; let dl = 9;
          for (const l of LOTS) { const ax = Math.abs(w[0] - l.x) - l.hw, az = Math.abs(w[1] - l.z) - l.hd; if (ax < 3 && az < 3) dl = Math.min(dl, Math.max(ax, az)); }
          if (dl < 3) mix(.19 + .03 * n2, .28 + .03 * n2, .18, 1 - step(.2, 1.9, dl + (n1 - .5) * 1.4));
        }
        if (false) {   // (DET: šopi trave, rože, poti čez travnike)
          const n4 = vnoise(u * .9, v * 1.2), n5 = vnoise(u * 2.3 + 3, v * 2.8 - 1), tt = 1 + (n4 - .5) * .14 + (n5 - .5) * .1; C[0] *= tt; C[1] *= tt; C[2] *= tt;
          const hf = hash(Math.floor(u * 1.4), Math.floor(v * 1.8)), mw = (wd > 0 ? 0 : 1) * (1 - step(.0, .15, m));
          { const fp2 = step(.45, .62, vnoise(u * .03 + 5, v * .04)); if (hf > .985 - fp2 * .055) { const h2 = hash(Math.floor(u * 1.4) + 7, Math.floor(v * 1.8) - 3), FC = h2 < .3 ? [.92, .9, .82] : h2 < .55 ? [.9, .8, .3] : h2 < .75 ? [.62, .48, .8] : h2 < .9 ? [.85, .3, .26] : [.93, .62, .76]; mix(FC[0], FC[1], FC[2], .62 * mw); } }   // (DET3: rože v zaplatah, bele, rumene, vijolične, rdeče)
          mix(.21, .31, .15, step(.74, .88, n5) * .35 * mw); mix(.55, .56, .36, step(.8, .92, n4) * .2 * mw);   // (DET3: šopi trave, suhe bilke)
          const pp = Math.abs(vnoise(u * .0055 + 11, v * .008 - 4) - .5), pa = (1 - step(.003, .008, pp)) * step(.35, .55, vnoise(u * .011 + 2, v * .013)) * mw * step(-30, -50, s);
          mix(.52 + .04 * n2, .47 + .04 * n2, .36, pa * .75);
        }
        let sa = 0, rl = 0;
        if (m > .02) {   // (the mountains: the firs' dark cloak up to the tree line, alpine grass and pale rock above it with its gullies, snow on the tops and down the gullies)
          const c = cover(fu, fv, h, sl, m, B(f.ob), B(f.sb)), st = vnoise(u * .05, v * .07) * .6 + n2 * .4, fc = .74 + .5 * cn;
          // the relief, as the plan's rock: gullies down the fall line, a ridged noise across the slope and slow along it, in the world's metres
          // (on the faces to the camera across x, on the faces to the side across z; their blend by the slope's way), a gully's one side to the
          // sun, the other in shade
          const ex = B(f.ex), ez = B(f.ez), e2 = ex * ex + ez * ez + 1e-6, wa = ez * ez / e2, sp = step(.04, .3, Math.sqrt(e2)), fr = step(150, 40, fv);
          const rel = (a, y) => { const q = 1 - Math.abs(2 * vnoise(a * .8, y * .32) - 1), q2 = 1 - Math.abs(2 * vnoise(a * 1.8 + y * .25 + 5, y * .6 - 3) - 1), q3 = vnoise(a * .3 + 2, y * .9); return q * q * .55 + q2 * .3 * (1 - fr) + q3 * .15; };   // (q3: the ledges)
          const xa = wx + (vnoise(h * .08, wx * .05) - .5) * 3, za = wz + (vnoise(h * .08 + 7, wz * .05) - .5) * 3;
          const gA = rel(xa, h), gB = rel(za + 31, h), g0 = gA * wa + gB * (1 - wa);
          const dl = clamp(((rel(xa + .3, h) - gA) * -SUN[0] * wa - (rel(za + 31.3, h) - gB) * SUN[2] * (1 - wa)) / .3 * .16, -.3, .3) * sp;
          mix(.41 + .05 * st, .45 + .05 * st, .45 + .03 * st, c.al);   // (alpine grass: dry and pale, grey blue, as the plan's ranges)
          mix(.17 * fc, .235 * fc, .2 * fc, c.fa); mix(.36 + .04 * st, .44 + .04 * st, .26, c.fa * clr * .8); mix(.46, .41, .31, c.fa * pth * .8);   // (DET3: jase, poti v gorskem gozdu)
          const rc = (.8 + .3 * g0) * (.94 + .1 * st); mix(.47 * rc, .49 * rc, .52 * rc, c.ra);
          { const b1 = vnoise(wx * .55, wz * .7), b2 = vnoise(wx * .32 + 5, wz * .42 - 3), b3 = vnoise(wx * 1.1 + 1, wz * 1.3), b4 = vnoise(wx * .14 + 3, h * .35 - 1);
            const rt = 1 + (b1 - .5) * .12 + (b4 - .5) * .08; C[0] *= lerp(1, rt, c.ra); C[1] *= lerp(1, rt, c.ra); C[2] *= lerp(1, rt, c.ra);
            mix(.6, .59, .56, c.ra * step(.6, .86, b1) * .32); mix(.34, .35, .37, c.ra * step(.7, .92, b2) * .25); mix(.56, .54, .49, c.ra * step(.55, .82, b4) * step(.12, .4, sl) * .3);   // (plošče, razpoke, melišča)
            const gt2 = .94 + (vnoise(wx * .5 + 7, wz * .6) * .7 + b1 * .3) * .12; C[0] *= lerp(1, gt2, c.al); C[1] *= lerp(1, gt2, c.al); C[2] *= lerp(1, gt2, c.al);
            mix(.33, .41, .26, c.al * step(.58, .82, b2) * .32); mix(.55, .54, .44, c.al * step(.62, .85, b1) * .22); }   // (v16: šopi trave, suhe zaplate)   // (DET: balvani, razpoke, melišča)   // (the rock: pale grey, the gullies darker)
          const pn = vnoise(wx * .22 + 4, wz * .3 - 2) * .7 + n1 * .3;   // (the snow: whole high up, in patches near its line, down the gullies on the faces)
          sa = step(.02, .15, c.sa) * step(.5, .76, c.sa * .45 + pn * .55 + (.6 - g0) * .3 * step(.12, .4, sl)); mix(.9, .92, .95, sa);
          { const sf = step(.66, .86, vnoise(wx * .09 + 13, wz * .12 - 6) * .7 + vnoise(wx * .3 + 2, wz * .38) * .3) * step(.02, .12, c.sa + c.ra * .25) * clamp(c.ra + c.al, 0, 1) * .7; mix(.9, .92, .95, sf); sa = Math.max(sa, sf); }   // (DET3: snežišča)
          rl = dl * clamp(c.ra + c.al * .6 + sa * .7 + c.fa * .25, 0, 1);
        }
        { let ds = 99; for (const S of STREAMS) if (fu > S.b[0] && fu < S.b[1] && fv > S.b[2] && fv < S.b[3]) ds = Math.min(ds, segD(fu, fv, S.p));   // (DET3: potoki, slapovi na strmem)
          if (ds < 9) { const wv = ds + (n1 - .5) * 2.2; mix(.52, .51, .47, (1 - step(3.5, 7, wv)) * .6); mix(.2, .36, .43, 1 - step(1.9, 3.4, wv)); mix(.88, .92, .94, (1 - step(1, 3.4, wv)) * step(.25, .55, sl) * (.45 + .5 * n2)); } }
        { const a = sa * .45; C[0] *= lerp(.55 + .78 * sh, 1, a) * (1 + rl); C[1] *= lerp(.57 + .72 * sh, 1, a) * (1 + rl); C[2] *= lerp(.64 + .6 * sh, 1.04, a) * (1 + rl * .8); }   // (the soft light: the sun's side warm, the shade blue; the rock's relief)
        const dr = B(f.rd); if (dr < 34) { mix(.18, .28, .19, step(9, 13, dr) * (1 - step(16, 24, dr)) * (.3 + .45 * n2)); mix(.36 + .05 * n2, .4 + .05 * n2, .33, (1 - step(7, 12, dr + (n1 - .5) * 4)) * .5); mix(.6, .58, .5, (1 - step(5.5, 8, dr)) * step(.55, .72, vnoise(u * .05 + 4, v * .07)) * .8); mix(.14, .23, .12, step(.55, .75, vnoise(u * .8, v * 1.1)) * step(7, 9, dr) * (1 - step(12, 17, dr)) * .75); }   // (the river's banks)
        if (dr < 34) { mix(.68, .65, .57, (1 - step(4, 7.5, dr)) * step(.5, .6, vnoise(u * .03 + 9, v * .04 - 2)) * .75); { const rd2 = vnoise(u * 1.6 + 2, v * 2.1); mix(.36, .44, .2, step(.58, .7, rd2) * step(5, 7, dr) * (1 - step(9, 13, dr)) * .8); mix(.6, .55, .35, step(.8, .88, rd2) * step(6, 8, dr) * (1 - step(10, 13, dr)) * .6); } }   // (DET3: prodišča, trsje)
        const e = B(f.lk); if (e < 1.12) { mix(.76, .71, .57, (1 - step(1.03, 1.12, e)) * .85); mix(lerp(.24, .16, 1 - e), lerp(.41, .32, 1 - e), lerp(.45, .37, 1 - e), 1 - step(.98, 1.03, e)); mix(.48, .66, .64, step(.88, 1, e) * (1 - step(.99, 1.03, e)) * .75); }   // (the lake)
        if (s > -34) {   // (v16: gladka peščena plaža, mehak prehod v travo in vodo, svetla plitvina)
          const sn = vnoise(u * .011 + 3, v * .015 - 2), sd2 = s + (sn - .5) * 7, dn = vnoise(u * .09 + 1, v * .12) - .5;
          mix(.5 + .03 * n2, .52 + .03 * n2, .36, step(-34, -20, sd2) * .5);   // (suha trava ob pesku)
          mix(.8 + .05 * dn, .75 + .05 * dn, .6 + .04 * dn, step(-27, -12, sd2));   // (pesek)
          mix(.68, .63, .51, step(-7, -.5, s) * .55);   // (moker pesek ob vodi)
          if (s > -3) { const t = step(0, 150, s), q = Math.pow(t, .6), wv = (n3 - .5) * .02, pl = 1 - step(1, 24, s + (sn - .5) * 8); mix(lerp(.24, .08, q) + wv, lerp(.46, .19, q) + wv, lerp(.5, .28, q) + wv, step(-1, 1, s)); mix(.5, .7, .66, pl * step(-1.5, 1.5, s) * .8); mix(.06, .12, .19, step(60, 300, s) * .85); mix(.8, .84, .8, (1 - step(.3, 3.5, s)) * step(-1.5, .3, s) * .18); }
        }
        const hz = step(270, 60, fv); mix(.27, .31, .38, Math.pow(hz, 1.5) * .72 * (1 - .4 * sa));   // (the far ranges: dark and blue in the haze, as the plan)
        if (gnd) { const q = gnd(C[0], C[1], C[2]); C[0] = q[0]; C[1] = q[1]; C[2] = q[2]; }   // (the meadows and the woods olive and muted, as the plan)
        d[o] = clamp(C[0], 0, 1) * 255; d[o + 1] = clamp(C[1], 0, 1) * 255; d[o + 2] = clamp(C[2], 0, 1) * 255; d[o + 3] = 255;
      }
    }
    TEX = new T3.DataTexture(d, TW, TH, T3.RGBAFormat); TEX.magFilter = T3.LinearFilter; TEX.minFilter = T3.LinearMipmapLinearFilter; TEX.generateMipmaps = true; TEX.anisotropy = 2; TEX.needsUpdate = true;
    return TEX;
  }
  // the roads' picture: eight bands across (the profile in a band's 6..26 of 32 px), repeated along the road
  function roadTex(T3) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
    const fill = (i, col, a, b, y0, y1) => { x.fillStyle = col; x.fillRect(i * 32 + a, y0 || 0, b - a, (y1 || 64) - (y0 || 0)); };
    const WL = '#d8d8d1';
    fill(0, '#666e77', 0, 32); fill(0, WL, 7, 8.4); fill(0, WL, 23.6, 25); fill(0, WL, 15.3, 16.7, 0, 34);                      // 0 the highway
    fill(1, '#6b737b', 0, 32); fill(1, WL, 7, 8); fill(1, WL, 24, 25); fill(1, WL, 15.5, 16.5, 0, 26);                      // 1 a road
    fill(2, '#9a9484', 0, 32); for (let i = 0; i < 90; i++) fill(2, i % 2 ? '#8a8474' : '#aba595', hash(i, 3) * 30, hash(i, 3) * 30 + 2, hash(i, 7) * 62, hash(i, 7) * 62 + 2);   // 2 gravel
    fill(3, '#b4bcc5', 0, 32); fill(3, '#98a2ae', 11, 13); fill(3, '#98a2ae', 19, 21);                                  // 3 a road in the snow
    fill(4, '#60656c', 0, 32); fill(4, '#c9cac6', 6, 8); fill(4, '#c9cac6', 24, 26);   // 4 the circuit (grey, pale edges: as the plan)
    fill(5, '#8a7f70', 0, 32); for (let y = 0; y < 64; y += 16) fill(5, '#4f443a', 8, 24, y + 4, y + 11); fill(5, '#d6d6d6', 11, 12.6); fill(5, '#d6d6d6', 19.4, 21);   // 5 the railway
    { const gq = x.createLinearGradient(6 * 32, 0, 7 * 32, 0); gq.addColorStop(.19, '#33503a'); gq.addColorStop(.26, '#3d7a80'); gq.addColorStop(.38, '#2f6a7c'); gq.addColorStop(.5, '#275e75'); gq.addColorStop(.62, '#2f6a7c'); gq.addColorStop(.74, '#3d7a80'); gq.addColorStop(.81, '#33503a'); x.fillStyle = gq; x.fillRect(6 * 32, 0, 32, 64); }   // 6 the river
    fill(7, '#6b737b', 0, 32);                                                                                                   // 7 bare asphalt
    fill(8, '#70767a', 0, 32); fill(8, '#b4b2a6', 6, 7.8); fill(8, '#b4b2a6', 24.2, 26);                                       // 8 the mountain road: grey asphalt, thin pale edges, no centre line (the plan)
    x.globalAlpha = .35; for (const i of [0, 1, 7, 8]) { fill(i, '#565d66', 10, 13); fill(i, '#565d66', 19, 22); } fill(4, '#4b5057', 13, 19); x.globalAlpha = 1;   // (DET: sledi koles)
    for (let k = 0; k < 26; k++) for (const i of [0, 1, 7, 8]) { const a = 8 + hash(k, i + 20) * 14, yy = hash(k, i + 40) * 60; x.fillStyle = hash(k, i) < .5 ? 'rgba(70,76,84,.45)' : 'rgba(140,146,150,.3)'; x.fillRect(i * 32 + a, yy, 1.5 + hash(k, i + 9) * 3, 1 + hash(k, i + 3) * 3); }   // (DET: krpe, razpoke)
    fill(2, '#7d7768', 10, 13); fill(2, '#7d7768', 19, 22); fill(2, '#a7a18f', 15, 17);   // (DET: kolesnice, greben)
    { fill(8, '#c4b99f', 0, 32); x.globalAlpha = .3; fill(8, '#a3987e', 10, 13); fill(8, '#a3987e', 19, 22); x.globalAlpha = 1; fill(8, '#857a66', 6, 7.3); fill(8, '#857a66', 24.7, 26);   // (v13: gorska cesta kot v načrtu: kremast asfalt, temnejši rob)
      fill(2, '#b9bab3', 0, 32); for (let i = 0; i < 140; i++) fill(2, i % 2 ? '#a4a59d' : '#cdcec7', 7 + hash(i, 5) * 17, 9 + hash(i, 5) * 17, hash(i, 11) * 62, hash(i, 11) * 62 + 1.6); x.globalAlpha = .35; fill(2, '#9c9d94', 10.5, 13); fill(2, '#9c9d94', 19, 21.5); x.globalAlpha = 1; fill(2, '#85867e', 6, 7.3); fill(2, '#85867e', 24.7, 26);   // (v13: svetel makadam RALLY)
      fill(9, '#655e4e', 0, 32); }   // (v13: 9 temen rob / useka v pobočje pod gorsko cesto)
    { fill(8, '#6f6b64', 0, 32); x.globalAlpha = .18; fill(8, '#5f5b55', 11, 13); fill(8, '#5f5b55', 19, 21); x.globalAlpha = 1; fill(8, '#fff6de', 6, 9.4); fill(8, '#fff6de', 22.6, 26);   // (v14: asfalt s svetlim robom kot v načrtu)
      fill(2, '#cbbd9b', 0, 32); for (let i = 0; i < 160; i++) fill(2, i % 2 ? '#b3a684' : '#dcd0b2', 7 + hash(i, 5) * 17, 9 + hash(i, 5) * 17, hash(i, 11) * 62, hash(i, 11) * 62 + 1.6); x.globalAlpha = .3; fill(2, '#a89b7a', 10.5, 13); fill(2, '#a89b7a', 19, 21.5); x.globalAlpha = 1; fill(2, '#eee5cd', 6, 8); fill(2, '#eee5cd', 24, 26);   // (v14: makadam RALLY, svetel rob)
      fill(3, '#f4f6f8', 6, 8); fill(3, '#f4f6f8', 24, 26);
      for (const i of [8, 2, 3]) { x.clearRect(i * 32, 0, 6.6, 64); x.clearRect(i * 32 + 25.4, 0, 6.6, 64); x.globalAlpha = .4; fill(i, i === 3 ? '#f4f6f8' : '#f3ead4', 5.4, 6.6); fill(i, i === 3 ? '#f4f6f8' : '#f3ead4', 25.4, 26.6); x.globalAlpha = 1; } }   // (v14: mehak rob proti stopničkam)
    { for (const i of [8, 2]) x.clearRect(i * 32, 0, 32, 64);
      fill(8, '#cfc7b4', 6.6, 25.4); x.globalAlpha = .22; fill(8, '#a9a293', 11, 13.5); fill(8, '#a9a293', 18.5, 21); x.globalAlpha = 1; fill(8, '#f6f1e4', 8, 9.1); fill(8, '#f6f1e4', 22.9, 24); fill(8, '#776e5f', 6.6, 7.5); fill(8, '#776e5f', 24.5, 25.4);
      fill(2, '#d8cbaa', 6.6, 25.4); for (let i = 0; i < 160; i++) fill(2, i % 2 ? '#c4b692' : '#e6dcc2', 8 + hash(i, 5) * 15, 10 + hash(i, 5) * 15, hash(i, 11) * 62, hash(i, 11) * 62 + 1.6); x.globalAlpha = .3; fill(2, '#b5a785', 10.5, 13); fill(2, '#b5a785', 19, 21.5); x.globalAlpha = 1; fill(2, '#7d7260', 6.6, 7.5); fill(2, '#7d7260', 24.5, 25.4);
      for (const i of [8, 2]) { x.globalAlpha = .45; fill(i, '#8a8070', 5.6, 6.6); fill(i, '#8a8070', 25.4, 26.4); x.globalAlpha = 1; }
      for (let k = 0; k < 20; k++) { x.globalAlpha = Math.pow(k / 19, .9) * .9; fill(10, '#1d241b', 6 + k, 7 + k); } x.globalAlpha = 1; }   // (v16)
    { const X0 = 352, g1 = x.createLinearGradient(X0 + 6, 0, X0 + 26, 0);   // (v21: 11 the road's side: shoulder gravel, the bank's earth with a soft shade, into the grass)
      g1.addColorStop(0, 'rgba(176,166,142,1)'); g1.addColorStop(.22, 'rgba(160,148,122,.96)'); g1.addColorStop(.3, 'rgba(118,104,82,.8)'); g1.addColorStop(.62, 'rgba(96,92,70,.42)'); g1.addColorStop(1, 'rgba(84,96,64,0)');
      x.fillStyle = g1; x.fillRect(X0, 0, 26, 64); for (let i = 0; i < 120; i++) { x.fillStyle = i % 2 ? 'rgba(130,120,98,.6)' : 'rgba(196,188,166,.6)'; x.fillRect(X0 + 6 + hash(i, 13) * 6, hash(i, 17) * 62, 1.2, 1.2); } }
    const t = new T3.CanvasTexture(c); t.wrapT = T3.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // the world point a plan pixel shows: the ray from the camera to the land (the mountains' sides too)
  function toWorld(u, v) {
    const d = dirOf(u, v); let t0 = 0, f = flat(u, v), tf = -CY / d[1];
    for (let t = 2; t < tf + 2; t += 2) { const x = d[0] * t, y = CY + d[1] * t, z = CZ + d[2] * t; if (y <= H(x, z)) { let a = t0, b = t; for (let k = 0; k < 8; k++) { const c = (a + b) / 2, yc = CY + d[1] * c; if (yc <= H(d[0] * c, CZ + d[2] * c)) b = c; else a = c; } t0 = b; break; } t0 = t; }
    if (t0 >= tf) return [f[0], Math.max(-.6, H(f[0], f[1])), f[1]];
    return [d[0] * t0, CY + d[1] * t0, CZ + d[2] * t0];
  }

  /* ---- the places: where the plan's pins stand (u, v) and what is built there ---- */
  // (17. 12., map v17b: a wide world needs a wide layout and a narrow screen a narrow one: the places, the side roads, the mountain roads and
  // the circuit stand apart for the landscape (l) and the portrait (p) screen; build() takes the screen's and the world is built again on a turn)
  const LAY = {
    l: { places: [
    { id: 'rally', u: 655, v: 185, k: 'koca' }, { id: 'openroads', u: 1225, v: 188, k: 'vrh' },
    { id: 'circuit', u: 420, v: 398, k: 'tribuna' }, { id: 'street', u: 800, v: 577, k: 'mesto' }, { id: 'raceweek', u: 310, v: 720, k: 'kupola' }, { id: 'truck', u: 640, v: 890, k: 'skladisce' },
    { id: 'school', u: 720, v: 705, k: 'sola' }, { id: 'garage', u: 1180, v: 680, k: 'garaza' }, { id: 'dealer', u: 1380, v: 790, k: 'salon' },
  ], roads: [
    { w: .52, p: [[330, 851], [295, 790], [262, 730], [302, 705]] },  
    { w: .52, p: [[730, 498], [728, 524]] }, { w: .52, p: [[1300, 815], [1262, 760], [1228, 708]] }, 
    { w: .68, c: 'gramoz', p: [[645, 497], [645, 496], [645, 494], [645, 492], [645, 488], [646, 483], [646, 477], [646, 470], [647, 462], [647, 455], [648, 447], [649, 441], [650, 434], [651, 429], [652, 423], [654, 418], [655, 414], [660, 410], [668, 405], [679, 401], [695, 396], [713, 392], [736, 387], [762, 383], [791, 378], [816, 373], [833, 369], [843, 364], [846, 360], [841, 356], [828, 352], [808, 349], [781, 345], [758, 341], [742, 338], [733, 333], [732, 329], [738, 324], [752, 319], [773, 314], [801, 309], [827, 304], [847, 299], [862, 295], [871, 292], [874, 289], [871, 287], [863, 285], [849, 284], [832, 283], [815, 281], [796, 278], [777, 274], [757, 270], [735, 265], [713, 259], [689, 253], [668, 246], [651, 240], [638, 235], [629, 229], [623, 224], [621, 220], [623, 215], [629, 212], [635, 208], [641, 205], [645, 202], [649, 200], [652, 199], [654, 198], [655, 197], [655, 197]] },
    { w: .98, c: 'gora', p: [[1300, 512], [1301, 512], [1302, 511], [1304, 509], [1306, 508], [1310, 505], [1314, 502], [1318, 499], [1324, 495], [1330, 491], [1338, 487], [1346, 483], [1356, 479], [1366, 475], [1377, 471], [1390, 467], [1403, 463], [1415, 459], [1424, 455], [1431, 452], [1435, 448], [1436, 445], [1434, 441], [1430, 438], [1423, 435], [1415, 432], [1405, 429], [1394, 426], [1381, 424], [1367, 421], [1352, 418], [1336, 415], [1318, 412], [1300, 410], [1282, 407], [1265, 404], [1247, 401], [1230, 398], [1213, 395], [1196, 392], [1180, 389], [1166, 386], [1157, 383], [1152, 380], [1151, 377], [1154, 374], [1161, 371], [1173, 367], [1188, 364], [1204, 361], [1220, 358], [1235, 356], [1250, 353], [1264, 351], [1277, 349], [1290, 347], [1303, 346], [1316, 344], [1328, 342], [1340, 340], [1352, 338], [1363, 336], [1375, 334], [1387, 331], [1398, 328], [1406, 326], [1410, 323], [1411, 320], [1407, 317], [1399, 314], [1388, 311], [1372, 307], [1352, 304], [1332, 301], [1312, 298], [1293, 294], [1274, 291], [1256, 287], [1238, 283], [1220, 280], [1203, 276], [1189, 272], [1179, 269], [1173, 265], [1170, 262], [1172, 259], [1177, 256], [1186, 253], [1198, 250], [1212, 248], [1226, 245], [1239, 243], [1252, 241], [1265, 238], [1278, 237], [1291, 235], [1303, 233], [1315, 231], [1327, 230], [1338, 228], [1349, 226], [1359, 224], [1368, 222], [1378, 220], [1386, 218], [1392, 216], [1396, 214], [1396, 212], [1394, 210], [1389, 208], [1380, 207], [1369, 205], [1355, 204], [1341, 202], [1327, 201], [1315, 199], [1302, 198], [1291, 197], [1280, 195], [1270, 194], [1260, 193], [1252, 192], [1244, 191], [1238, 190], [1233, 189], [1229, 189], [1227, 188], [1225, 188], [1225, 188]] },
    ], lake: [.5, .5], loop: [[277, 462], [293, 454], [361, 449], [473, 451], [544, 454], [563, 462], [547, 471], [485, 470], [429, 466], [400, 474], [330, 478], [290, 473]] },
    p: { places: [
    { id: 'rally', u: 880, v: 210, k: 'koca' }, { id: 'openroads', u: 1170, v: 190, k: 'vrh' },
    { id: 'circuit', u: 820, v: 345, k: 'tribuna' }, { id: 'street', u: 800, v: 577, k: 'mesto' }, { id: 'raceweek', u: 810, v: 872, k: 'kupola' }, { id: 'truck', u: 840, v: 1022, k: 'skladisce' },
    { id: 'school', u: 840, v: 668, k: 'sola' }, { id: 'garage', u: 1120, v: 700, k: 'garaza' }, { id: 'dealer', u: 1100, v: 962, k: 'salon' },
  ], roads: [
    { w: .52, p: [[882, 795], [870, 830], [858, 869]] },  { w: .52, p: [[817, 425], [812, 470], [810, 497]] },
    { w: .68, c: 'gramoz', p: [[878, 497], [878, 496], [878, 494], [878, 492], [878, 488], [878, 483], [878, 477], [878, 470], [878, 462], [878, 455], [878, 447], [878, 441], [879, 434], [879, 429], [879, 423], [880, 418], [880, 414], [881, 410], [883, 405], [886, 401], [890, 396], [894, 392], [900, 387], [907, 383], [914, 378], [920, 373], [924, 369], [927, 364], [928, 360], [926, 356], [923, 352], [918, 349], [912, 345], [906, 341], [902, 338], [900, 333], [899, 329], [901, 324], [904, 319], [910, 314], [916, 309], [923, 304], [928, 299], [932, 295], [934, 292], [935, 289], [934, 287], [932, 285], [928, 284], [924, 283], [920, 281], [915, 278], [910, 274], [906, 270], [900, 265], [894, 259], [888, 253], [883, 246], [879, 240], [876, 235], [874, 229], [872, 224], [872, 220], [872, 215], [874, 212], [875, 208], [876, 205], [878, 202], [878, 200], [879, 199], [880, 198], [880, 197], [880, 197]] },
    { w: .98, c: 'gora', p: [[1191, 512], [1191, 512], [1192, 511], [1192, 509], [1193, 508], [1194, 505], [1195, 502], [1196, 499], [1198, 495], [1199, 491], [1202, 487], [1204, 483], [1207, 479], [1209, 475], [1213, 471], [1216, 467], [1220, 463], [1223, 459], [1226, 455], [1228, 452], [1229, 448], [1229, 445], [1229, 441], [1227, 438], [1225, 435], [1223, 432], [1220, 429], [1217, 426], [1214, 424], [1210, 421], [1206, 418], [1201, 415], [1196, 412], [1191, 410], [1186, 407], [1181, 404], [1176, 401], [1171, 398], [1167, 395], [1162, 392], [1157, 389], [1153, 386], [1151, 383], [1150, 380], [1149, 377], [1150, 374], [1152, 371], [1155, 367], [1160, 364], [1164, 361], [1169, 358], [1173, 356], [1177, 353], [1181, 351], [1185, 349], [1188, 347], [1192, 346], [1195, 344], [1199, 342], [1202, 340], [1206, 338], [1209, 336], [1212, 334], [1215, 331], [1218, 328], [1221, 326], [1222, 323], [1222, 320], [1221, 317], [1219, 314], [1216, 311], [1211, 307], [1206, 304], [1200, 301], [1194, 298], [1189, 294], [1184, 291], [1179, 287], [1174, 283], [1169, 280], [1164, 276], [1160, 272], [1157, 269], [1155, 265], [1155, 262], [1155, 259], [1157, 256], [1159, 253], [1162, 250], [1166, 248], [1170, 245], [1174, 243], [1178, 241], [1181, 238], [1185, 237], [1188, 235], [1192, 233], [1195, 231], [1199, 230], [1202, 228], [1205, 226], [1208, 224], [1210, 222], [1213, 220], [1215, 218], [1217, 216], [1218, 214], [1218, 212], [1217, 210], [1216, 208], [1213, 207], [1210, 205], [1206, 204], [1202, 202], [1199, 201], [1195, 199], [1192, 198], [1188, 197], [1185, 195], [1183, 194], [1180, 193], [1178, 192], [1175, 191], [1174, 190], [1172, 189], [1171, 189], [1171, 188], [1170, 188], [1170, 188]] },
    ], lake: [122, 26], loop: [[704, 419], [712, 408], [749, 402], [808, 404], [846, 408], [856, 419], [848, 431], [815, 429], [785, 425], [769, 435], [732, 440], [711, 433]] },
  };
  const PLACES = [];
  const ROADS = [];
  const LOOP = [];   // (filled by lay(): the same arrays, for AtlasSvet.PLACES and at())
  let LAYK = null;
  function lay(k) {
    if (k === LAYK) return; LAYK = k; const D = LAY[k];
    PLACES.length = 0; for (const p of D.places) PLACES.push(Object.assign({}, p));
    ROADS.length = 0; ROADS.push(...HW, ...D.roads);
    LOOP.length = 0; LOOP.push(...D.loop);
    LAKE.ru = D.lake[0]; LAKE.rv = D.lake[1];
    if (TEX) TEX.dispose(); TERR = F = TEX = TEX0 = MG = null;   // (the ground, its heights and its picture follow the places and the roads)
  }
  // the highways: the same in both
  const HW = [
    { w: .86, c: 'hw', p: [[-500, 790], [0, 810], [170, 832], [330, 852], [520, 861], [720, 868], [900, 870], [1060, 862], [1200, 842], [1300, 815], [1385, 768], [1440, 738], [1530, 700], [1590, 640], [1612, 570], [1618, 527]] },
    { w: .86, c: 'hw', p: [[-500, 500], [0, 498], [200, 495], [580, 496], [800, 498], [950, 500], [1150, 506], [1400, 517], [1618, 527]] },
  ];
  lay('l');   // (the places: the plan's pins (u, v) and what is built there; 17. 12.: AIRFIELD, TROPHIES, TRAIN, GUEST CARS, CLUB, NATIONAL, ELITE and ATLAS CUP off the map)
  const at = (id) => PLACES.find(p => p.id === id) || null;
  // the circuit by CIRCUIT (a loop in the plan's pixels), the railway and its bridge
  const RAIL = [[-500, 606], [200, 606], [480, 602], [700, 592], [880, 566], [1000, 548], [1075, 528], [1130, 500], [1200, 482], [1400, 478], [1700, 490], [2500, 500]];
  const GUARDRAILS = false;   // the mountain roads' rails: none in the plan (#1554); true puts the valley side's low rail back
  const KRIZISCE = 'krog';   // Matej 5. 12.: krožišče (the roads' joins with the highways: a small roundabout)
  // the forests in groups (the plan's pixels: centre, radius, trees)
  const WOODS = [[110, 470, 120, 60], [40, 560, 70, 18], [630, 345, 70, 12], [600, 640, 40, 14], [520, 610, 60, 12], [1130, 460, 70, 18], [1550, 430, 80, 20],
    [1760, 470, 140, 34], [1050, 800, 60, 14], [1530, 860, 50, 14], [1880, 620, 50, 8], [790, 620, 50, 10], [360, 960, 80, 10], [600, 1010, 80, 8], [1000, 990, 90, 10],
    [140, 640, 60, 10], [920, 420, 60, 10], [470, 520, 50, 8], [1090, 700, 50, 8], [1640, 820, 50, 8], [270, 545, 50, 8], [1460, 470, 60, 10]];

  const FLOOR = [[150, 470, 250], [1770, 520, 190], [640, 380, 120], [880, 610, 60], [300, 630, 55], [1490, 705, 55], [80, 720, 80], [1040, 420, 80], [760, 960, 70],
    [620, 655, 105], [800, 612, 70], [1150, 455, 105], [1560, 885, 85], [1085, 905, 80], [230, 560, 100], [960, 985, 110], [30, 620, 90], [1820, 640, 70], [1330, 440, 60], [520, 960, 90], [1700, 860, 70]];   // (the forests' dark floor alone, wider than the trees)

  // a cone's or a ball's unused vertices and its seam's doubles out (the same place, normal and colour; the texture's uv is not used): the same picture
  function weld(T3, g) {
    const A = Object.keys(g.attributes).filter(a => a !== 'uv').map(a => [a, g.attributes[a], []]), P = A[0][1], I = g.index.array, M = new Map(), out = [];
    for (let t = 0; t < I.length; t += 3) {
      const q = [I[t], I[t + 1], I[t + 2]], pk = q.map(k => [P.getX(k), P.getY(k), P.getZ(k)].map(c => Math.round(c * 1e4)).join()); if (pk[0] === pk[1] || pk[1] === pk[2] || pk[2] === pk[0]) continue;   // (flat at the tip)
      for (const k of q) {
        const key = A.map(([, at]) => [at.getX(k), at.getY(k), at.getZ(k)].map(c => Math.round(c * 1e4) + 0).join()).join('|'); let i = M.get(key);
        if (i == null) { M.set(key, i = M.size); for (const [, at, o] of A) o.push(at.getX(k), at.getY(k), at.getZ(k)); }
        out.push(i);
      }
    }
    g.deleteAttribute('uv'); for (const [a, , o] of A) g.setAttribute(a, new T3.Float32BufferAttribute(o, 3)); g.setIndex(out); return g;
  }
  /* the ground as drawn (B198): the fine grid (the roads' cut, Hm and the picture read it whole) halved into rectangles only where the land needs it:
     a rectangle's two triangles leave the fine grid by at most THIN[0] px of the plan's picture, by THIN[1] m near a road. A corner on a
     neighbour's side joins that side too (no cracks). Returns the used vertices and their triangles */
  const THIN = [.6, .04];
  function* thin(pos, NU, NV, near) {
    const cols = NU + 1, n = cols * (NV + 1), tol = new Float32Array(n), leaf = [], used = new Uint8Array(n);
    for (let k = 0; k < n; k++) { const ry = pos[k * 3 + 1] - CY, rz = pos[k * 3 + 2] - CZ, px = Math.max(1, -ry * SN - rz * CS) * TY / 540 / CS; tol[k] = 1 / (near[k] ? Math.min(THIN[1], THIN[0] * px) : THIN[0] * px); }
    const err = (i0, j0, i1, j1) => {   // (the worst of the rectangle's own vertices, 1: at the limit)
      const a = (j0 * cols + i0) * 3, b = (j0 * cols + i1) * 3, c = (j1 * cols + i0) * 3, d = (j1 * cols + i1) * 3; let e = 0;
      const pl = (p, q, r) => { const x1 = pos[q] - pos[p], z1 = pos[q + 2] - pos[p + 2], y1 = pos[q + 1] - pos[p + 1], x2 = pos[r] - pos[p], z2 = pos[r + 2] - pos[p + 2], y2 = pos[r + 1] - pos[p + 1], D = x1 * z2 - z1 * x2, gx = (y1 * z2 - z1 * y2) / D, gz = (x1 * y2 - y1 * x2) / D; return [gx, gz, pos[p + 1] - gx * pos[p] - gz * pos[p + 2]]; };
      const P = pl(a, b, c), Q = pl(d, c, b), ex = pos[b] - pos[c], ez = pos[b + 2] - pos[c + 2], sa = (pos[a] - pos[c]) * ez - (pos[a + 2] - pos[c + 2]) * ex;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const k = j * cols + i, x = pos[k * 3], z = pos[k * 3 + 2], T = ((x - pos[c]) * ez - (z - pos[c + 2]) * ex) * sa >= 0 ? P : Q;
        const q = Math.abs(T[0] * x + T[1] * z + T[2] - pos[k * 3 + 1]) * tol[k]; if (q > e) e = q;
      }
      return e;
    };
    const cut = (i0, j0, i1, j1, e) => {
      const w = i1 - i0, h = j1 - j0; if (e <= 1 || (w < 2 && h < 2)) { leaf.push(i0, j0, i1, j1); return; }
      const im = (i0 + i1) >> 1, jm = (j0 + j1) >> 1, a = w > 1 ? err(i0, j0, im, j1) : 1e9, b = w > 1 ? err(im, j0, i1, j1) : 1e9, c = h > 1 ? err(i0, j0, i1, jm) : 1e9, d = h > 1 ? err(i0, jm, i1, j1) : 1e9;
      if (a + b < c + d || (a + b === c + d && w > h)) { cut(i0, j0, im, j1, a); cut(im, j0, i1, j1, b); } else { cut(i0, j0, i1, jm, c); cut(i0, jm, i1, j1, d); }
    };
    for (let j = 0; j < NV; j += 32) for (let i = 0; i < NU; i += 48, yield) { const i1 = Math.min(NU, i + 48), j1 = Math.min(NV, j + 32); cut(i, j, i1, j1, err(i, j, i1, j1)); }
    for (let q = 0; q < leaf.length; q += 4) for (const j of [leaf[q + 1], leaf[q + 3]]) used[j * cols + leaf[q]] = used[j * cols + leaf[q + 2]] = 1;
    const idx = [], id = new Int32Array(n).fill(-1), out = [], vx = (k) => { if (id[k] < 0) { id[k] = out.length / 3; out.push(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]); } return id[k]; };
    for (let q = 0; q < leaf.length; q += 4) {
      if (!(q & 1023)) yield;
      const i0 = leaf[q], j0 = leaf[q + 1], i1 = leaf[q + 2], j1 = leaf[q + 3], R = [], put = (i, j) => { const k = j * cols + i; if (used[k]) R.push([i, j, k]); };
      for (let j = j0; j < j1; j++) put(i0, j); for (let i = i0; i < i1; i++) put(i, j1); for (let j = j1; j > j0; j--) put(i1, j); for (let i = i1; i > i0; i--) put(i, j0);
      if (R.length === 4) { const [a, c, d, b] = R; idx.push(vx(a[2]), vx(c[2]), vx(b[2]), vx(b[2]), vx(c[2]), vx(d[2])); continue; }
      while (R.length > 2) {   // (a rectangle with a neighbour's corners on its sides: the ear with the shortest cut first; never one that leaves a flat rest)
        let best = -1, bl = 1e9;
        for (let t = 0, m = R.length; t < m; t++) {
          const a = R[(t + m - 1) % m], b = R[t], c = R[(t + 1) % m]; if ((b[0] - a[0]) * (c[1] - a[1]) === (b[1] - a[1]) * (c[0] - a[0])) continue;
          if (m > 3) { let fi = true, fj = true; for (let s = 0; s < m; s++) if (s !== t) { if (R[s][0] !== a[0]) fi = false; if (R[s][1] !== a[1]) fj = false; } if (fi || fj) continue; }
          const l = Math.hypot((c[0] - a[0]) * 1.5, c[1] - a[1]); if (l < bl) { bl = l; best = t; }
        }
        if (best < 0) break;
        const m = R.length; idx.push(vx(R[(best + m - 1) % m][2]), vx(R[best][2]), vx(R[(best + 1) % m][2])); R.splice(best, 1);
      }
    }
    return { pos: new Float32Array(out), idx };
  }
  /* the world into a scene, in short steps: a generator (its return value: what the map reads), build runs it to the end at once.
     opt: narrow (the upright layout), low (the coarser ground), tla (the ground's finished picture, shadows included, a T3.Texture:
     js/kariera-atlas-slike.js; without it the picture is painted here, seconds of work) */
  const build = (T3, scene, opt) => teci(steps(T3, scene, opt));
  function* steps(T3, scene, opt) {
    lay(opt && opt.narrow ? 'p' : 'l'); mesh(!!(opt && opt.low));
    let verts = 0, geo = 0;   // (verts: as drawn, every instance; geo: the geometries' own, each once)
    const casts = [], add = (mesh, n, flat) => { scene.add(mesh); if (!flat) casts.push(mesh); const c = mesh.geometry.attributes.position.count; verts += c * (n == null ? 1 : n); geo += c; return mesh; };
    const W3 = (u, v, lift) => { const p = toWorld(u, v); return new T3.Vector3(p[0], p[1] + (lift || 0), p[2]); };
    const smooth = (pts, st) => { const c = new T3.CatmullRomCurve3(pts, false, 'centripetal'); return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / (st || 1.6)))); };
    const lam = (o) => new T3.MeshLambertMaterial(o);

    /* the ground: a grid in the plan's pixels (beyond the picture's edges, for the drag; the mountains' rows closer), lifted to the land;
       its picture (groundTex) is looked up by the footprint pixel in the shader, so the coast and the snow stand where the plan has them */
    const f = yield* fieldsG(), NU = MNU, cols = NU + 1, vs = VS;
    const NV = vs.length - 1, nv = cols * (NV + 1), pos = new Float32Array(nv * 3), gh = new Float32Array(nv), near = new Uint8Array(nv);
    for (let j = 0; j <= NV; j++, yield) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, u = lerp(U0, U1, i / NU), fl = flat(u, vs[j]); gh[k] = bil(f.h, u, vs[j]);
      pos[k * 3] = fl[0]; pos[k * 3 + 1] = gh[k]; pos[k * 3 + 2] = fl[1];
    }
    {   // (v21: the roads cut into the land: the bed level across, the ground under it a touch lower, the cut and the fill to it)
      const KT = +(window.__KT ?? .45), SG = [], CS = 3, GR = new Map(), key = (a, b) => a * 4096 + b, lw0 = (pp, st) => smooth(pp.map(([u, v]) => W3(u, v)), st || 1.4);
      const bed = (pts, w, sh, sm) => { const n = pts.length, y0 = pts.map(p => H(p.x, p.z)), yb = y0.map((_, i) => { let a = 0, c = 0; for (let k = -sm; k <= sm; k++) { a += y0[clamp(i + k, 0, n - 1)]; c++; } return a / c; });
        for (let i = 0; i < n - 1; i++) { const sgm = [pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z, yb[i], yb[i + 1], w + sh], R8 = w + sh + 7;
          for (let gx = Math.floor((Math.min(sgm[0], sgm[2]) - R8) / CS); gx <= Math.floor((Math.max(sgm[0], sgm[2]) + R8) / CS); gx++) for (let gz = Math.floor((Math.min(sgm[1], sgm[3]) - R8) / CS); gz <= Math.floor((Math.max(sgm[1], sgm[3]) + R8) / CS); gz++) { const kk = key(gx, gz); let c = GR.get(kk); if (!c) GR.set(kk, c = []); c.push(SG.length); }
          SG.push(sgm); } };
      for (const r of ROADS) { yield; const mt = r.c === 'gramoz' || r.c === 'gora' || r.c === 'sneg'; bed(lw0(r.p, mt ? .55 : 0), r.w, mt ? .42 : .34, mt ? 5 : 2); }
      bed(smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2), 1.45, .4, 3); bed(lw0(RAIL), .5, .3, 2);
      for (let k = 0; k < nv; k++) {
        if (!(k & 1023)) yield;
        const x = pos[k * 3], z = pos[k * 3 + 2], c = GR.get(key(Math.floor(x / CS), Math.floor(z / CS))); if (!c) continue;
        let bd = 1e9, by = 0, bw = 0;
        for (const si of c) { const q = SG[si], dx = q[2] - q[0], dz = q[3] - q[1], L2 = dx * dx + dz * dz || 1e-9, t = clamp(((x - q[0]) * dx + (z - q[1]) * dz) / L2, 0, 1), ex = q[0] + dx * t - x, ez = q[1] + dz * t - z, d = Math.hypot(ex, ez) - q[6];
          if (d < bd) { bd = d; by = q[4] + (q[5] - q[4]) * t; bw = q[6]; } }
        if (bd < 1.5) near[k] = 1;   // (thin: the ground under a road keeps to the fine grid)
        if (bd > 7) continue;
        const pq = proj(x, z), fr = step(16, 26, segD(pq[0], pq[1], RIVER)); if (fr <= 0) continue;
        const yb = by - .05, t = Math.max(0, bd), h = gh[k], dh = h - yb, y = h - (1 - KT) * dh * (1 - step(0, .5 + .9 * Math.abs(dh), t));
        gh[k] = lerp(h, y, fr); pos[k * 3 + 1] = gh[k];
      }
      MG = Float32Array.from(gh);
    }
    const tm = yield* thin(pos, NU, NV, near), g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(tm.pos, 3)); g.setIndex(tm.idx);
    const fog = scene.fog || { color: new T3.Color(0x3d4a5a), near: 250, far: 600 }, G = (x) => Number(x).toFixed(6);
    const gtx = opt && opt.tla ? opt.tla : yield* groundTex(T3);   // (the soft shadows of the trees and the buildings: baked into it at the end of the build (shadowTex), one picture looked up, not two: the phone's limit, 14. 12.; no noise per pixel either: the phone's limit, 15. 12.)
    add(new T3.Mesh(g, new T3.ShaderMaterial({
      uniforms: { map: { value: gtx }, fogC: { value: fog.color }, fogN: { value: fog.near }, fogF: { value: fog.far } },
      vertexShader: 'varying vec2 vP; varying float vD, vY; varying vec3 vH; void main() { vP = position.xz; vY = position.y; float rz = position.z - ' + G(CZ) + ', ry = position.y - ' + G(CY) + '; vH = vec3(position.x, ry * ' + G(CS) + ' - rz * ' + G(SN) + ', -ry * ' + G(SN) + ' - rz * ' + G(CS) + '); vec4 mv = modelViewMatrix * vec4(position, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 fogC; uniform float fogN, fogF; varying vec2 vP; varying float vD, vY; varying vec3 vH; void main() { float cy = vH.y, cz = vH.z' +
        '; vec2 p = vec2((vH.x / (cz * ' + G(TY * AS) + ') + 1.) * 960., (1. - cy / (cz * ' + G(TY) + ')) * 540.); vec2 tq = vec2((p.x - ' + G(U0) + ') / ' + G(U1 - U0) + ', (p.y - ' + G(V0) + ') / ' + G(V1 - V0) + '); vec3 c = texture2D(map, tq).rgb; \n#ifdef TONE_MAPPING\nc = toneMapping(c);\n#endif\ngl_FragColor = vec4(mix(c, fogC, smoothstep(fogN, fogF, vD)), 1.); }',
    })), null, 1);
    // the mesh's own height at a world point (the roads lie on the mesh, not on the finer grid)
    const Hm = (x, z) => {
      const p = proj(x, z), xx = clamp((p[0] - U0) / (U1 - U0) * NU, 0, NU - .001), i = xx | 0, fx = xx - i; let j = 0; while (j < NV - 1 && vs[j + 1] <= p[1]) j++;
      const k = j * cols + i;
      // (the quad's two triangles, as the index has them: a c b, b c d; the weights in the world, where the triangles are flat)
      const tri = (a, b, c) => {
        const ax = pos[a * 3], az = pos[a * 3 + 2], e1x = pos[b * 3] - ax, e1z = pos[b * 3 + 2] - az, e2x = pos[c * 3] - ax, e2z = pos[c * 3 + 2] - az, dd = e1x * e2z - e1z * e2x || 1e-9;
        const wb = ((x - ax) * e2z - (z - az) * e2x) / dd, wc = (e1x * (z - az) - e1z * (x - ax)) / dd;
        return [wb, wc, gh[a] + (gh[b] - gh[a]) * wb + (gh[c] - gh[a]) * wc];
      };
      const t1 = tri(k, k + 1, k + cols); if (t1[0] + t1[1] <= 1 || fx + 1e-6 < 0) return t1[2];
      return tri(k + cols + 1, k + cols, k + 1)[2];
    };

    /* the river, the roads with their lines, the circuit with its kerbs, the roundabouts, the railway: one mesh, one picture (roadTex).
       A strip is level across and lies on the land (a mountain road: on the slope); over the river it lifts to a bridge (the parapets and the railway's truss: boxes) */
    const rp = [], ru = [], ri = [], bridges = [];
    const riverPx = (p) => { const q = proj(p.x, p.z); return segD(q[0], q[1], RIVER); };
    const strip = (pts, w, bi, lift, per, br) => {
      const o = rp.length / 3; let len = 0, i0 = -1;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, sx = -tz / l * w, sz = tx / l * w;
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        const d = br ? riverPx(p) : 1e9, mt = bi === 8 || bi === 3 || bi === 2 || bi === 9, ml = bi === 9 ? .1 : .22, y = Math.max(br ? .3 : -9, Hm(p.x, p.z), Hm(p.x + sx, p.z + sz), Hm(p.x - sx, p.z - sz)) + lift + (1 - step(14, 36, d)) * .55;
        // (a mountain road lies on the slope, each edge at its own height: level across it would stand out of the steep side in steps)
        rp.push(p.x + sx, mt ? Hm(p.x + sx, p.z + sz) + ml : y, p.z + sz, p.x - sx, mt ? Hm(p.x - sx, p.z - sz) + ml : y, p.z - sz); ru.push((bi * 32 + 6) / 512, len / per, (bi * 32 + 26) / 512, len / per);
        if (d < 17 && i0 < 0) i0 = i;
        if (i0 >= 0 && (d >= 17 || i === pts.length - 1)) { bridges.push({ a: pts[Math.max(0, i0 - 1)], b: p, w, y, rail: bi === 5 }); i0 = -1; }
      }
      for (let i = 0; i < pts.length - 1; i++) { const a = o + i * 2; ri.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    };
    let strip5 = (pts, w, bi, lift, per) => {
      const o = rp.length / 3, N = 5; let len = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        for (let k = 0; k < N; k++) { const t = 1 - 2 * k / (N - 1), x = p.x + nx * w * t, z = p.z + nz * w * t; rp.push(x, Hm(x, z) + lift, z); ru.push((bi * 32 + 6 + 20 * k / (N - 1)) / 512, len / per); }
      }
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < N - 1; k++) { const a = o + i * N + k; ri.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
    };
    const shade5 = (pts, w, lift) => {   // (v16: senca na spodnji strani ceste, kot v načrtu; na ravnem je ni)
      const o = rp.length / 3; let len = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        const sg = clamp((Hm(p.x - nx * 2, p.z - nz * 2) - Hm(p.x + nx * 2, p.z + nz * 2)) * 8, -1, 1), e0 = w * .85, e1 = w + 2.6;
        for (const [d, uu] of (sg >= 0 ? [[e1, 6], [e0, 26]] : [[e0, 26], [e1, 6]])) { const x = p.x + nx * d * sg, z = p.z + nz * d * sg; rp.push(x, Hm(x, z) + lift, z); ru.push((320 + uu) / 512, len / 2.4); }
      }
      for (let i = 0; i < pts.length - 1; i++) { const a = o + i * 2; ri.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    };
    const lineW = (pp, st) => smooth(pp.map(([u, v]) => W3(u, v)), st || 1.4);
    const inner = (pts, i) => { const a = pts[Math.max(0, i - 3)], b = pts[i], c = pts[Math.min(pts.length - 1, i + 3)], ux = b.x - a.x, uz = b.z - a.z, vx = c.x - b.x, vz = c.z - b.z, cr = ux * vz - uz * vx;
      const ab = Math.hypot(ux, uz), bc = Math.hypot(vx, vz), ca = Math.hypot(c.x - a.x, c.z - a.z), R = Math.abs(cr) > 1e-6 ? ab * bc * ca / (2 * Math.abs(cr)) : 1e9; return [cr > 0 ? -1 : 1, R]; };
    const off = (o, sd, IR) => sd === IR[0] ? Math.min(o, IR[1] * .85) : o;
    strip5 = (pts, w, bi, lift, per) => {
      const o = rp.length / 3, N = 5; let len = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, IR = inner(pts, i);
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        for (let k = 0; k < N; k++) { const t = 1 - 2 * k / (N - 1), sd = t < 0 ? -1 : 1, d = off(w * Math.abs(t), sd, IR) * sd, x = p.x + nx * d, z = p.z + nz * d; rp.push(x, Hm(x, z) + lift, z); ru.push((bi * 32 + 6 + 20 * k / (N - 1)) / 512, len / per); }
      }
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < N - 1; k++) { const a = o + i * N + k; ri.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
    };
    // (v21: the road's sides: the shoulder (gravel), the bank cut or filled to the land (earth), fading to the grass; draped on the cut mesh)
    const skirt = (pts, w, lift, sh, sw) => {
      for (const sd of [-1, 1]) {
        const o = rp.length / 3, O = [w - .1, w + sh, w + sh + sw * .5, w + sh + sw], UU = [6, 11, 18, 26]; let len = 0;
        for (let i = 0; i < pts.length; i++) {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, IR = inner(pts, i);
          if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
          for (let k = 0; k < 4; k++) { const d = off(O[k], sd, IR) * sd, x = p.x + nx * d, z = p.z + nz * d; rp.push(x, Hm(x, z) + lift - k * .012, z); ru.push((352 + UU[k]) / 512, len / 2.4); }
        }
        for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) { const a = o + i * 4 + k; if (sd > 0) ri.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); else ri.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
      }
    };
    strip(lineW(RIVER, 2.2), .85, 6, .1, 12);
    const BAND = { hw: 0, gramoz: 2, sneg: 3, gora: 8 }, all = [];
    for (const r of ROADS) { yield; const mt5 = r.c === 'gramoz' || r.c === 'gora' || r.c === 'sneg', pts = lineW(r.p, mt5 ? .55 : 0); all.push({ r, pts }); if (mt5) { skirt(pts, r.w, .07, .32, 1.5); strip5(pts, r.w, BAND[r.c], .1, 2.4); continue; } skirt(pts, r.w, .06, .26, 1.1); strip(pts, r.w, BAND[r.c] == null ? 1 : BAND[r.c], r.c === 'hw' ? .14 : .12, r.c === 'hw' ? 3.2 : 2.4, true); }
    yield;
    { const lp0 = smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2); skirt(lp0, 1.45, .06, .3, 1.2); strip(lp0, 1.45, 4, .12, 1.6); }
    if (KRIZISCE === 'krog') {   // (a ring where a road leaves a highway)
      const hws = all.filter(a => a.r.c === 'hw').map(a => a.pts);
      for (const { r, pts } of all) {
        if (r.c === 'hw') continue;
        for (const p of [pts[0], pts[pts.length - 1]]) {
          if (!hws.some(L => L.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 2.5))) continue;
          const ring = []; for (let a = 0; a <= 20; a++) ring.push(new T3.Vector3(p.x + Math.cos(a / 10 * PI) * 1.3, p.y, p.z + Math.sin(a / 10 * PI) * 1.3));
          strip(ring, .48, 7, .16, 3);
        }
      }
    }
    yield;
    { const rl0 = lineW(RAIL); skirt(rl0, .5, .06, .22, .8); strip(rl0, .5, 5, .18, 1.6, true); }
    const rg = new T3.BufferGeometry(); rg.setAttribute('position', new T3.Float32BufferAttribute(rp, 3)); rg.setAttribute('uv', new T3.Float32BufferAttribute(ru, 2)); rg.setIndex(ri);
    yield;
    const rm = add(new T3.Mesh(rg, new T3.MeshBasicMaterial({ map: roadTex(T3), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -60, transparent: true })), null, 1);
    rm.material.color.setRGB(.74, .79, .8);   // (the roads darker, as the plan's asphalt)

    /* the buildings of the places (boxes: walls; prisms: roofs; half spheres: the domes), the farmhouses, the bridge, the tunnel */
    const m4 = new T3.Matrix4(), q = new T3.Quaternion(), p3 = new T3.Vector3(), sc = new T3.Vector3(), cl = new T3.Color(), up = new T3.Vector3(0, 1, 0), rnd = rng(11);
    const boxes = [], tops = [], domes = [];
    const WH = [.92, .92, .9], GR = [.62, .64, .66], BL = [.3, .48, .78], NV2 = [.2, .26, .4], RD = [.62, .26, .2], PK = [.86, .32, .66], GL = [.6, .78, .92];
    // [dx, dz, w, h, d, colour, roof]: in world units from the place's pin; roof: a colour (a prism on top) or 0
    const B = {
      koca: [[0, 1.5, 3, 1.8, 2.4, WH, RD]], vrh: [],
      tribuna: [[-12, 3, 9, 2.4, 3, BL, 0], [0, 3.2, 12, 3, 3, WH, 0], [12, 3, 9, 2.4, 3, BL, 0]],
      kupola: [[6, 2, 7, 3, 4, PK, 0], [11, 1, 2, 6, 2, WH, 0], [9, 6, 10, .15, 4, GR, 0]],
      mesto: [[-5, -1, 4, 5, 4, WH, NV2], [0, -2, 4, 3.5, 4, [.9, .82, .7], RD], [5, -1, 4, 6, 4, WH, NV2], [9, 2, 4, 3, 4, [.86, .86, .8], RD], [-9, 2, 4, 3, 4, WH, RD]],
      sola: [[2, 3, 10, 2.6, 5, WH, BL], [-8, 6, 9, .1, 7, [.4, .42, .44], 0]],
      garaza: [[0, 3, 8, 2.4, 5, [.9, .86, .78], NV2], [-6, 4, 4, 2, 4, WH, RD]],
      salon: [[0, 4, 16, 2.4, 8, WH, 0], [0, 4, 16.4, .4, 8.4, [.2, .55, .5], 0], [0, 11, 16, .1, 6, GR, 0]],
      skladisce: [[0, 9.5, 24, .1, 7.5, [.47, .48, .52], 0], [-3, 3.5, 13, 3.2, 6, [.86, .87, .89], [.6, .63, .67]], [-3, 3.5, 13.3, .3, 6.3, [.7, .72, .75], 0, 2.9],
        [-8, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3], [-5.5, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3], [-3, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3], [-.5, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3], [2, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3],
        [7, 4, 4.4, 2.4, 4, WH, 0], [7, 4, 4.6, .3, 4.2, [.6, .62, .66], 0, 2.4], [-8, 8.6, 1.15, 1.5, 3.4, WH, 0, .45], [-8, 10.9, 1.15, 1.3, 1, [.92, .56, .2], 0, .2], [-5.5, 8.6, 1.15, 1.5, 3.4, WH, 0, .45], [-5.5, 10.9, 1.15, 1.3, 1, BL, 0, .2],
        [-.5, 8.6, 1.15, 1.5, 3.4, [.86, .88, .9], 0, .45], [-.5, 10.9, 1.15, 1.3, 1, RD, 0, .2], [5.5, 11.6, 3.6, 1.5, 1.15, WH, 0, .45], [8, 11.6, 1, 1.3, 1.15, [.2, .62, .56], 0, .2],
        [2, 8.6, 1.15, 1.5, 3.4, WH, 0, .45], [2, 10.9, 1.15, 1.3, 1, [.3, .62, .5], 0, .2],
        ...[-8, -5.5, -.5, 2].flatMap(x => [[x, 8.6, .95, .45, 3, [.27, .28, .31], 0], [x, 10.9, .95, .2, .9, [.27, .28, .31], 0], [x, 11.42, .95, .5, .04, GL, 0, .82]]),
        [-10.3, 11.6, 1.1, 1.1, 2.6, [.8, .32, .26], 0], [-10.3, 11.6, 1.1, 1.1, 2.6, [.92, .76, .3], 0, 1.1], [-10.3, 8.6, 1.1, 1.1, 2.6, [.3, .55, .72], 0],
        [3.7, 10.4, .13, .3, .1, [.27, .3, .4], 0], [3.7, 10.4, .17, .24, .12, [.92, .55, .25], 0, .3], [3.7, 10.4, .1, .1, .1, [.86, .7, .56], 0, .54],
        [-2.2, 12.2, .13, .3, .1, [.27, .3, .4], 0], [-2.2, 12.2, .17, .24, .12, [.3, .5, .85], 0, .3], [-2.2, 12.2, .1, .1, .1, [.86, .7, .56], 0, .54],
        [10, 8, 2.6, 1.1, 1.1, [.86, .42, .26], 0], [10, 9.3, 2.6, 1.1, 1.1, BL, 0], [10, 8.6, 2.6, 1.1, 1.1, [.3, .62, .5], 0, 1.1], [-11.9, 9.5, .12, .8, 7.5, GR, 0], [0, 5.8, 24, .8, .12, GR, 0]],
    };
    yield;
    for (const pl of PLACES) {
      const w = toWorld(pl.u, pl.v); pl.x = w[0]; pl.z = w[2]; pl.y = w[1];
      for (const [dx, dz, bw, bh, bd, c, rf, lf] of (window.AtlasElementi && AtlasElementi.IDS.includes(pl.id) ? [] : B[pl.k]) || []) {   // (the 12 places: their dioramas, below)
        const x = pl.x + dx, z = pl.z + dz, y = H(pl.x, pl.z + 5) + (lf || 0);
        boxes.push([x, y, z, bw, bh, bd, c]); if (rf) tops.push([x, y + bh, z, bw, bd, rf]);
      }
      pl.top = { x: pl.x, y: pl.y, z: pl.z };
    }
    /* the 12 places as their pictures (js/kariera-atlas-elementi.js: one mesh) */
    let dio = null;
    yield;
    if (window.AtlasElementi) { dio = yield* AtlasElementi.steps(T3, PLACES, H, Object.assign({ v: 2, far: (p) => p.v < 450 }, opt)); add(dio.mesh); for (const id in dio.top) at(id).top = dio.top[id]; }
    yield;
    const tk = at('truck'), onDio = (u, v) => { if (!dio) return false; const w = toWorld(u, v); if (Math.abs(w[0] - tk.x) < 15 && Math.abs(w[2] - tk.z - 7) < 9) return true; for (const id in dio.info) { const i = dio.info[id]; if (Math.abs(w[0] - i.x) < i.w / 2 + 2.5 && Math.abs(w[2] - i.z) < i.d / 2 + 2.5) return true; } return false; };
    if (0) { const p = W3(1230, 765); domes.push([p.x, p.y, p.z, 4.4, .1, [.86, .87, .85]], [p.x, p.y + .05, p.z, 2.5, .22, [.3, .6, .9]]); boxes.push([p.x, p.y, p.z, .3, 1.3, .3, WH]); }   // (the street race's round square and its fountain, as the plan)
    { const a = W3(1314, 807), b = W3(1373, 775), L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, ang = Math.atan2(-uz, ux);   // (the street race: the road's own kerbs, the cars, the start's gantry)
      const S = (t, n, w, h, d, c, lift) => { const x = a.x + ux * t * L - uz * n, z = a.z + uz * t * L + ux * n; boxes.push([x, H(x, z) + (lift || 0), z, w, h, d, c, ang]); };
      for (let i = 0; i < 12; i++) for (const n of [-1.22, 1.22]) S((i + .5) / 12, n, L / 12, .16, .22, i % 2 ? WH : RD);
      for (const [t, n, c] of [[.16, -.45, BL], [.4, .45, [.92, .56, .2]], [.66, -.45, WH], [.88, .4, [.2, .62, .56]]]) { S(t, n, 1.35, .28, .62, c, .1); S(t - .012, n, .7, .22, .54, GL, .38); }
      for (const n of [-1.3, 1.3]) S(.52, n, .14, 1.7, .14, GR); S(.52, 0, .16, .26, 2.7, RD, 1.7);
    }
    for (const { r, pts } of all) { yield;   // (the guardrails: the mountain roads' valley side, a pale low rail)
      if (!GUARDRAILS || (r.c !== 'gora' && r.c !== 'sneg')) continue;   // (the plan: the bends open, no rail; GUARDRAILS false)
      for (let i = 2; i < pts.length - 3; i += 2) {
        const a = pts[i], c = pts[i + 2], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, ang = Math.atan2(-dz, dx), nx = -dz / l, nz = dx / l;
        // (the valley side alone, low, at the slope's own height: both sides stood out of the steep side as white steps)
        const mx = (a.x + c.x) / 2, mz = (a.z + c.z) / 2, o = r.w + .14, sd = Hm(mx + nx * o, mz + nz * o) <= Hm(mx - nx * o, mz - nz * o) ? 1 : -1, x = mx + nx * o * sd, z = mz + nz * o * sd;
        boxes.push([x, Hm(x, z) + .46, z, l + .05, .1, .06, [.82, .82, .8], ang]);
      }
    }
    for (const b of bridges) {   // (the bridges' parapets; the railway's: a truss)
      const dx = b.b.x - b.a.x, dz = b.b.z - b.a.z, len = Math.hypot(dx, dz) + 1.5, ang = Math.atan2(-dz, dx), nx = -dz / (len - 1.5), nz = dx / (len - 1.5), cx = (b.a.x + b.b.x) / 2, cz = (b.a.z + b.b.z) / 2;
      for (const s of [-1, 1]) boxes.push([cx + nx * b.w * s, b.y, cz + nz * b.w * s, len, b.rail ? 1.5 : .4, .14, b.rail ? [.3, .37, .47] : [.84, .84, .8], ang]);
      if (b.rail) for (let k = 0; k <= 4; k++) boxes.push([b.a.x + dx * k / 4, b.y + 1.4, b.a.z + dz * k / 4, .16, .14, b.w * 2, [.3, .37, .47], ang]);
      else boxes.push([cx, b.y - 1.3, cz, .7, 1.1, b.w * 2, [.7, .7, .68], ang]);
    }
    if (LAYK === 'p') { const a = flat(578, 428), b = flat(578, 478); boxes.push([a[0], .2, (a[1] + b[1]) / 2, 1, 1.5, b[1] - a[1], [.8, .8, .77]]); boxes.push([a[0] + .9, .2, (a[1] + b[1]) / 2, .8, .7, (b[1] - a[1]) * .5, [.72, .72, .7]]); }   // (the lake's dam)
    if (0) { const p = W3(652, 744); boxes.push([p.x, p.y - .5, p.z, 3.8, 3, 1.2, [.74, .74, .72]]); boxes.push([p.x, p.y - .5, p.z + .08, 2.4, 2.1, 1.2, [.3, .32, .37]]); domes.push([p.x, p.y - .6, p.z - 3.3, 3.5, 2.7, [.36, .5, .27]]); }   // (the tunnel's portal in its mound)
    const FARMS = [], VH = []; for (let t = 0, n = 0; n < 0 && t < 6000; t++) {   // (the farmhouses)
      const u = lerp(0, 1900, rnd()), v = lerp(380, 1060, rnd()), L = landH(u, v);
      if (L.s > -20 || L.m > .3 || L.e < 1.35 || segD(u, v, RIVER) < 30 || ROADS.some(r => segD(u, v, r.p) < 45) || onDio(u, v) || PLACES.some(p => Math.hypot(p.u - u, (p.v - v) * 1.6) < 80)) continue;
      const w = toWorld(u, v); boxes.push([w[0], w[1], w[2], 2.3, 1.4, 1.8, [.88, .85, .78], rnd() * 3, 1]); tops.push([w[0], w[1] + 1.4, w[2], 2.3, 1.8, rnd() < .7 ? [.66, .25, .17] : [.55, .25, .2], boxes[boxes.length - 1][7]]); n++;
      { const a = boxes[boxes.length - 1][7], ca = Math.cos(a), sa = Math.sin(a), P = (dx, dz) => [w[0] + dx * ca + dz * sa, w[2] - dx * sa + dz * ca], hy = (q) => H(q[0], q[1]);   // (DET: skedenj, dimnik, ograja, seno)
        FARMS.push({ w, a, P });
        let q = P(3, .5); boxes.push([q[0], hy(q), q[1], 2.4, 1.6, 2, [.58, .45, .33], a]); tops.push([q[0], hy(q) + 1.6, q[1], 2.4, 2, [.52, .53, .55], a]);
        q = P(.6, .35); boxes.push([q[0], w[1] + 1.55, q[1], .22, .55, .22, [.66, .56, .5], a]);
        for (const [dx, dz, l, ax] of [[.8, -2.6, 7.4, 0], [.8, 2.9, 7.4, 0], [-2.9, .15, 5.5, 1], [4.5, .15, 5.5, 1]]) { q = P(dx, dz); boxes.push([q[0], hy(q), q[1], ax ? .07 : l, .32, ax ? l : .07, [.62, .52, .4], a]); }
        if (rnd() < .7) for (let i = 0; i < 3; i++) { q = P(-1.6 + i * .7, 1.8); boxes.push([q[0], hy(q), q[1], .42, .36, .42, [.86, .76, .46], a]); }
      }
    }
    yield;
    {   // (DET)
      const CC = [[.85, .3, .26], [.3, .5, .85], [.93, .93, .9], [.95, .78, .3], [.72, .74, .78], [.2, .62, .56], [.92, .55, .25], [.6, .7, .9]];
      for (const { r, pts } of all) { if (r.c === 'gramoz') continue; const st = r.c === 'hw' ? 9 : 13;
        for (let i = 3; i < pts.length - 3; i += st + ((rnd() * 5) | 0)) { const a = pts[i - 1], c = pts[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, sd = rnd() < .5 ? 1 : -1, o = r.w * .48 * sd;
          if (riverPx(pts[i]) < 20) continue; const x = pts[i].x + nx * o, z = pts[i].z + nz * o, y = Hm(x, z) + .12, an = Math.atan2(-dz, dx), col = CC[(rnd() * CC.length) | 0];
          boxes.push([x, y, z, 1.05, .3, .46, col, an]); boxes.push([x - dx / l * .06, y + .3, z - dz / l * .06, .55, .2, .4, [.55, .68, .8], an]); } }
      const rl = lineW(RAIL);
      for (let i = 2; i < rl.length - 2; i += 5) { if (riverPx(rl[i]) < 20) continue; const a = rl[i - 1], c = rl[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, x = rl[i].x + nx * .95, z = rl[i].z + nz * .95, y = Hm(x, z), an = Math.atan2(-dz, dx);
        boxes.push([x, y, z, .08, 1.55, .08, [.55, .57, .6], an]); boxes.push([rl[i].x + nx * .55, y + 1.45, rl[i].z + nz * .55, .06, .06, .85, [.55, .57, .6], an]); }
      const lp = smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2);
      for (let i = 1; i < lp.length - 1; i++) { const a = lp[i - 1], b = lp[i], c = lp[i + 1], t1 = Math.atan2(b.z - a.z, b.x - a.x), t2 = Math.atan2(c.z - b.z, c.x - b.x); let d = Math.abs(t2 - t1); if (d > PI) d = 2 * PI - d; if (d < .07) continue;
        const dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, an = Math.atan2(-dz, dx);
        for (const sd of [-1, 1]) { const x = b.x + nx * 1.6 * sd, z = b.z + nz * 1.6 * sd; boxes.push([x, Math.max(Hm(x, z), Hm(b.x, b.z), Hm(b.x + nx * 1.45, b.z + nz * 1.45), Hm(b.x - nx * 1.45, b.z - nz * 1.45)) + .14, z, 1.25, .07, .3, i % 2 ? [.93, .93, .9] : [.82, .22, .2], an]); } }
      { const a = lp[2], c = lp[3], dx = c.x - a.x, dz = c.z - a.z; boxes.push([a.x, Hm(a.x, a.z) + .13, a.z, .22, .04, 2.9, [.95, .95, .93], Math.atan2(-dz, dx)]); }
      for (let t = 0, k = 0; k < 0 && t < 3000; t++) { const u = lerp(1250, 1950, rnd()), v = lerp(700, 1050, rnd()), L = landH(u, v); if (L.s < 40) continue; const w = toWorld(u, v), an = rnd() * 6.28, y = w[1] + .05;
        boxes.push([w[0], y, w[2], 1.1, .22, .42, [.92, .92, .9], an]); boxes.push([w[0] - Math.cos(an) * .12, y + .22, w[2] + Math.sin(an) * .12, .4, .2, .3, [.6, .72, .85], an]); k++; }
      for (let t = 0, k = 0; k < 110 && t < 40000; t++) { if (!(t & 255)) yield; const u = lerp(-200, 2100, rnd()), v = lerp(130, 470, rnd()), hh = bil(f.h, u, v), c = cover(u, v, hh, bil(f.sl, u, v), bil(f.mm, u, v), bil(f.ob, u, v), bil(f.sb, u, v));
        if (c.ra + c.al * .5 < .45 || c.sa > .35 || onDio(u, v)) continue; const sp = scr(u, v, hh); if (ROADS.some(r => segD(sp[0], sp[1], r.p) < 8)) continue;
        const w = flat(u, v), rr = lerp(.35, 1.1, rnd()), gq = lerp(.3, .37, rnd()); domes.push([w[0], hh - .1, w[1], rr, rr * lerp(.5, .8, rnd()), [gq, gq + .01, gq + .03]]); k++; }
    }
    yield;
    {   // (DET2)
      const RF = [[.66, .25, .17], [.55, .25, .2], [.52, .33, .26], [.62, .3, .2]], WL = [[.92, .9, .84], [.9, .86, .74], [.88, .84, .8], [.93, .88, .76]], CC = [[.85, .3, .26], [.3, .5, .85], [.93, .93, .9], [.95, .78, .3], [.72, .74, .78], [.2, .62, .56], [.92, .55, .25], [.6, .7, .9]];
      const LP = LOOP.concat([LOOP[0]]), okUV = (u, v, rp) => { const L = landH(u, v); return L.s < -14 && L.m < .3 && L.lk < .01 && L.r < .01 && segD(u, v, RIVER) > 28 && !onDio(u, v) && !PLACES.some(p => Math.hypot(p.u - u, (p.v - v) * 1.6) < (rp || 70)) && !ROADS.some(r => segD(u, v, r.p) < 10) && segD(u, v, RAIL) > 11 && segD(u, v, LP) > 16; };
      const smoke = (x, y, z) => { for (let k = 0; k < 4; k++) domes.push([x + k * .16, y + k * .3, z - k * .1, .17 + k * .07, .15 + k * .06, [.88, .89, .9]]); };
      const Pq = (x, z, a) => { const ca = Math.cos(a), sa = Math.sin(a); return (dx, dz) => [x + dx * ca + dz * sa, z - dx * sa + dz * ca]; };
      const house = (x, z, a, s) => { const y = H(x, z), P = Pq(x, z, a), bw = lerp(1.9, 2.7, rnd()) * s, bh = lerp(1.2, 1.8, rnd()) * s, bd = lerp(1.5, 1.9, rnd()) * s; boxes.push([x, y, z, bw, bh, bd, WL[(rnd() * 4) | 0], a, 1]); tops.push([x, y + bh, z, bw, bd, RF[(rnd() * 4) | 0], a]); VH.push([x, z]);
        if (rnd() < .7) { const q = P(bw * .25, bd * .15); boxes.push([q[0], y + bh + .15, q[1], .2, .6, .2, [.66, .56, .5], a]); if (rnd() < .55) smoke(q[0], y + bh + .85, q[1]); } };
      const church = (x, z, a) => { const y = H(x, z), P = Pq(x, z, a); boxes.push([x, y, z, 3.6, 2.2, 2, [.95, .93, .87], a, 1]); tops.push([x, y + 2.2, z, 3.6, 2, [.6, .3, .22], a]); VH.push([x, z]);
        const q = P(-2.3, 0); boxes.push([q[0], y, q[1], 1.15, 4.8, 1.15, [.95, .93, .87], a, 1]); boxes.push([q[0], y + 4.8, q[1], 1.25, .14, 1.25, [.72, .7, .66], a]); domes.push([q[0], y + 4.9, q[1], .66, 1.6, [.55, .3, .22]]);
        const c2 = P(-2.3, .6); boxes.push([c2[0], y + 3.7, c2[1], .5, .5, .05, [.96, .94, .9], a]); };
      const kozolec = (x, z, a) => { const y = H(x, z), P = Pq(x, z, a); for (const dx of [-1.9, -.65, .65, 1.9]) { const q = P(dx, 0); boxes.push([q[0], H(q[0], q[1]), q[1], .15, 2, .15, [.52, .41, .3], a]); }
        for (const h of [.45, .8, 1.15, 1.5]) boxes.push([x, y + h, z, 3.9, .14, .1, [.82, .72, .44], a]); tops.push([x, y + 2, z, 4.3, .8, [.55, .42, .3], a]); VH.push([x, z]); };
      FARMS.forEach(({ w, a, P }, j) => { VH.push([w[0], w[2]]); if (j % 2 === 0) { const q = P(.6, .35); smoke(q[0], w[1] + 2.2, q[1]); } if (j % 3 === 1) { const q = P(-1, -5.2); kozolec(q[0], q[1], a); } });
      const VC = []; for (let t = 0; VC.length < 0 && t < 6000; t++) { const u = lerp(420, 1700, rnd()), v = lerp(470, 1100, rnd()); if (!okUV(u, v, 95) || ROADS.some(r => segD(u, v, r.p) < 40) || VC.some(c => Math.hypot(c[0] - u, (c[1] - v) * 1.6) < 160)) continue; VC.push([u, v]); }
      VC.forEach(([cu, cv]) => { const w0 = toWorld(cu, cv), a0 = rnd() * 3; church(w0[0], w0[2], a0); let k = 0;
        for (let t = 0; k < 2 && t < 300; t++) { const u = cu + (rnd() - .5) * 110, v = cv + (rnd() - .5) * 65; if (!okUV(u, v, 60)) continue; const w = toWorld(u, v); if (VH.some(h => Math.hypot(h[0] - w[0], h[1] - w[2]) < 3.6)) continue; house(w[0], w[2], a0 + (rnd() < .5 ? 0 : PI / 2) + (rnd() - .5) * .3, lerp(.9, 1.15, rnd())); k++; }
        for (let t = 0, k2 = 0; k2 < 2 && t < 60; t++) { const u = cu + (rnd() - .5) * 150, v = cv + (rnd() - .5) * 90; if (!okUV(u, v, 60)) continue; const w = toWorld(u, v); if (VH.some(h => Math.hypot(h[0] - w[0], h[1] - w[2]) < 5)) continue; kozolec(w[0], w[2], rnd() * 3); k2++; } });
      for (const b of bridges) { if (b.rail) continue; const dx = b.b.x - b.a.x, dz = b.b.z - b.a.z, len = Math.hypot(dx, dz) + 1.5, ang = Math.atan2(-dz, dx), ux = dx / (len - 1.5), uz = dz / (len - 1.5), nx = -uz, nz = ux, cx = (b.a.x + b.b.x) / 2, cz = (b.a.z + b.b.z) / 2;
        for (const s2 of [-1, 1]) { const ox = cx + nx * b.w * s2, oz = cz + nz * b.w * s2; boxes.push([ox, b.y + .72, oz, len, .07, .09, [.82, .82, .8], ang]); for (let t = -len / 2; t <= len / 2; t += .8) boxes.push([ox + ux * t, b.y + .4, oz + uz * t, .08, .34, .08, [.82, .82, .8], ang]); } }
      if (dio && 0) { const used = [];
        const spot = (i, ww, dd) => { for (const [ox, oz] of [[i.w / 2 + ww / 2 + 2, 0], [-(i.w / 2 + ww / 2 + 2), 0], [0, i.d / 2 + dd / 2 + 1.8], [i.w / 2 + ww / 2 + 2, i.d / 4], [-(i.w / 2 + ww / 2 + 2), i.d / 4]]) { const x = i.x + ox, z = i.z + oz, pp = proj(x, z), L = landH(pp[0], pp[1]);
            const cs = [[-ww / 2, -dd / 2], [ww / 2, -dd / 2], [-ww / 2, dd / 2], [ww / 2, dd / 2], [0, 0]].map(([a, b]) => proj(x + a, z + b));
            if (L.s > -8 || L.lk > .01 || cs.some(c => segD(c[0], c[1], RIVER) < 18 || ROADS.some(r => segD(c[0], c[1], r.p) < 6) || segD(c[0], c[1], LP) < 9 || segD(c[0], c[1], RAIL) < 7) || used.some(q => Math.abs(q[0] - x) < (q[2] + ww) / 2 + 1 && Math.abs(q[1] - z) < (q[3] + dd) / 2 + 1)) continue;
            let hit = false; for (const id2 in dio.info) { const j = dio.info[id2]; if (Math.abs(x - j.x) < (j.w + ww) / 2 + 1 && Math.abs(z - j.z) < (j.d + dd) / 2 + 1) hit = true; } if (hit) continue; used.push([x, z, ww, dd]); return [x, z]; } return null; };
        const car = (x, z, a, c) => { const y = H(x, z) + .06; boxes.push([x, y, z, 1.05, .3, .48, c, a]); boxes.push([x - Math.cos(a) * .06, y + .3, z + Math.sin(a) * .06, .55, .2, .42, [.55, .68, .8], a]); };
        const flags = (x, z) => { const y = H(x, z); [[.85, .3, .26], [.3, .5, .85], [.95, .78, .3]].forEach((c, k) => { boxes.push([x + k * .9, y, z, .07, 2.6, .07, [.85, .85, .83]]); boxes.push([x + k * .9 + .38, y + 2.05, z, .7, .46, .04, c]); }); };
        const slab = (x, z, ww, dd) => boxes.push([x, H(x, z), z, ww, .06, dd, [.56, .57, .59]]);
        for (const id in dio.info) { const i = dio.info[id];
          if (id === 'circuit') { for (let side = 0; side < 2; side++) { const s = spot(i, 7, 4.5); if (!s) break; const [x, z] = s;
                for (let r = 0; r < 3; r++) { boxes.push([x, H(x, z), z - 1.2 + r * .8, 6.4, .25 + r * .3, .8, [.7, .71, .73]]); for (let c = 0; c < 15; c++) if (rnd() < .8) boxes.push([x - 3 + c * .43 + (rnd() - .5) * .1, H(x, z) + .25 + r * .3, z - 1.2 + r * .8, .2, .3, .2, CC[(rnd() * CC.length) | 0]]); }
                for (let k = 0; k < 3; k++) { const tx = x - 2.4 + k * 2.4, tz = z + 1.6; boxes.push([tx, H(tx, tz), tz, 1.7, .6, 1.5, k % 2 ? [.92, .92, .9] : [.85, .3, .26]]); tops.push([tx, H(tx, tz) + .6, tz, 1.7, 1.5, [.95, .95, .93], PI / 2]); }
                flags(x + 3.6, z - 1.8); } continue; }
          if (id === 'truck') { const s = spot(i, 9, 5); if (s) { const [x, z] = s; slab(x, z, 9, 5); for (let k = 0; k < 3; k++) { const tz = z - 1.6 + k * 1.6, cc = [[.85, .3, .26], [.3, .5, .85], [.95, .78, .3]][k]; boxes.push([x - 2.6, H(x, z) + .1, tz, 1, 1, .9, cc, 0]); boxes.push([x - 2.4, H(x, z) + .65, tz, .5, .35, .86, [.55, .68, .8], 0]); boxes.push([x + .4, H(x, z) + .1, tz, 4.6, 1.15, .95, k === 1 ? [.86, .87, .89] : [.92, .92, .9], 0]); } flags(x + 2, z + 3.2); } continue; }
          const big = id === 'dealer', s = spot(i, big ? 8 : 5.6, big ? 5.6 : 3.8); if (!s) continue; const [x, z] = s, ww = big ? 8 : 5.6, dd = big ? 5.6 : 3.8; slab(x, z, ww, dd);
          if (id === 'school') { for (let k = 0; k < 9; k++) boxes.push([x - ww / 2 + .6 + k * .58, H(x, z) + .06, z + (k % 2 ? .5 : -.5), .14, .22, .14, [.95, .5, .15]]); car(x - 1.4, z + 1.4, 0, CC[(rnd() * CC.length) | 0]); car(x + 1.2, z + 1.4, 0, CC[(rnd() * CC.length) | 0]); flags(x - ww / 2 + .3, z - dd / 2 - .4); continue; }
          const nr = big ? 4 : 3, nc = big ? 6 : 4; for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) if (big || rnd() < .75) car(x - ww / 2 + .7 + c * (ww - 1.4) / (nc - 1), z - dd / 2 + .6 + r * (dd - 1.2) / (nr - 1), PI / 2, CC[(rnd() * CC.length) | 0]);
          for (let c = 0; c < nc - 1; c++) boxes.push([x - ww / 2 + .7 + (c + .5) * (ww - 1.4) / (nc - 1), H(x, z) + .065, z, .04, .01, dd - .4, [.92, .92, .9]]);
          flags(x - ww / 2 + .3, z - dd / 2 - .4);
          if (!big) { const s2 = spot(i, 3.2, 2.6); if (s2) { const [hx, hz] = s2; boxes.push([hx, H(hx, hz), hz, 3.2, 2.2, 2.4, WL[(rnd() * 4) | 0], 0, 1]); tops.push([hx, H(hx, hz) + 2.2, hz, 3.2, 2.4, RF[(rnd() * 4) | 0], 0]); boxes.push([hx + 1, H(hx, hz) + 2.4, hz, .22, .7, .22, [.66, .56, .5]]); smoke(hx + 1, H(hx, hz) + 3.1, hz); } } } }
    }
    yield;
    {   // (DET3: skale ob obali, kamni ob reki in potokih)
      for (let t = 0, k = 0; k < 0 && t < 9000; t++) { const u = lerp(-300, 2200, rnd()), v = lerp(380, 1350, rnd()), L = landH(u, v); if (L.s < -12 || L.s > -2 || onDio(u, v) || ROADS.some(r => segD(u, v, r.p) < 8)) continue; const w = toWorld(u, v), rr = lerp(.35, 1.1, rnd()), gg = lerp(.48, .6, rnd()); domes.push([w[0], w[1] - .1, w[2], rr, rr * lerp(.55, .9, rnd()), [gg, gg, gg * .97]]); if (rnd() < .5) domes.push([w[0] + rr * 1.1, w[1] - .1, w[2] + rr * .4, rr * .55, rr * .45, [gg - .05, gg - .05, gg - .06]]); k++; }
      for (const S of STREAMS.map(S => S.p).concat([RIVER])) for (let i = 1; i < S.length; i++) for (let j = 0; j < (S === RIVER ? 5 : 3); j++) { const f2 = rnd(), u0 = lerp(S[i - 1][0], S[i][0], f2), v0 = lerp(S[i - 1][1], S[i][1], f2), sd = rnd() < .5 ? -1 : 1, u = u0 + sd * (S === RIVER ? lerp(7, 10, rnd()) : lerp(2.5, 4, rnd())), v = v0 + (rnd() - .5) * 4, L = landH(u, v);
        if (v < 150 || v > 1350 || L.s > -10 || L.lk > .01 || onDio(u, v) || ROADS.some(r => segD(u, v, r.p) < 8)) continue; const w = toWorld(u, v), rr = lerp(.2, .5, rnd()), gg = lerp(.55, .68, rnd()); domes.push([w[0], w[1] - .05, w[2], rr, rr * .6, [gg, gg * .98, gg * .94]]); }
    }
    const MC = window.AtlasElementi && AtlasElementi.mapCol, tc = (c) => { if (MC) { const t = MC([c.r, c.g, c.b]); c.setRGB(t[0], t[1], t[2]); } return c; };   // (the plan's palette: the whites light grey, the red roofs brownish, the greens olive)
    const bx = new T3.BoxGeometry(1, 1, 1); bx.translate(0, .5, 0);
    bx.setAttribute('aWin', new T3.InstancedBufferAttribute(new Float32Array(boxes.map(b => b[8] ? 1 : 0)), 1));   // (the farmhouses' windows: painted on their walls in the shader, no more vertices)
    const wm = lam({ color: 0xffffff });
    wm.onBeforeCompile = (sh) => {
      sh.vertexShader = 'attribute float aWin;\nvarying vec3 vWin;\nvarying vec2 vWinUv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWin = vec3(aWin, abs(normal.y), abs(normal.z)); vWinUv = uv;');
      sh.fragmentShader = 'varying vec3 vWin;\nvarying vec2 vWinUv;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (vWin.x > .5 && vWin.y < .5) { float nw = vWin.z > .5 ? 2. : 1., c = fract(vWinUv.x * nw); float wn = step(.3, c) * step(c, .7) * step(.5, vWinUv.y) * step(vWinUv.y, .74); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .24, .3), wn); }`);
    };
    const walls = new T3.InstancedMesh(bx, wm, boxes.length); walls.frustumCulled = false;
    boxes.forEach(([x, y, z, w, h, d, c, a], i) => { walls.setMatrixAt(i, m4.compose(p3.set(x, y - .3, z), q.setFromAxisAngle(up, a || 0), sc.set(w, h + .3, d))); walls.setColorAt(i, tc(cl.setRGB(c[0], c[1], c[2]))); });
    add(walls, boxes.length);
    const pr = new T3.CylinderGeometry(.5, .5, 1, 3, 1); pr.rotateZ(PI / 2); pr.rotateX(PI / 2); pr.rotateY(PI / 2); pr.scale(1, .6, 1.15); pr.translate(0, .25, 0);
    const roofs = new T3.InstancedMesh(pr, lam({ color: 0xffffff }), tops.length); roofs.frustumCulled = false;
    tops.forEach(([x, y, z, w, d, c, a], i) => { roofs.setMatrixAt(i, m4.compose(p3.set(x, y, z), q.setFromAxisAngle(up, (typeof a === 'number' ? a : 0)), sc.set(w * 1.06, Math.min(w, d) * .55, d * 1.06))); roofs.setColorAt(i, tc(cl.setRGB(c[0], c[1], c[2]))); });
    add(roofs, tops.length);
    const hs = weld(T3, new T3.SphereGeometry(1, 10, 4, 0, PI * 2, 0, PI / 2));
    const dm = new T3.InstancedMesh(hs, lam({ color: 0xffffff }), domes.length); dm.frustumCulled = false;
    domes.forEach(([x, y, z, r, h, c], i) => { dm.setMatrixAt(i, m4.compose(p3.set(x, y, z), q.identity(), sc.set(r, h, r))); dm.setColorAt(i, tc(cl.setRGB(c[0], c[1], c[2]))); });
    add(dm, domes.length);

    yield;
    /* the trees: round ones in groups on the plain, pines on the mountains' edges */
    const rg2 = weld(T3, crownGeo(T3)); rg2.translate(0, 1, 0);
    const NR = 5200, round = new T3.InstancedMesh(rg2, lam({ color: 0xffffff, vertexColors: true }), NR); round.frustumCulled = false;
    const free = (u, v) => { const L = landH(u, v); if (onDio(u, v)) return null; { const w = toWorld(u, v); if (VH.some(h => Math.hypot(h[0] - w[0], h[1] - w[2]) < 3.6)) return null; } return L.s < -8 && L.lk < .01 && L.r < .01 && segD(u, v, RIVER) > 16 && !PLACES.some(p => Math.abs(p.u - u) < 70 && Math.abs(p.v - v + -30) < 50) && !ROADS.some(r => segD(u, v, r.p) < 14) && segD(u, v, LOOP.concat([LOOP[0]])) > 18 ? L : null; };
    let n = 0;
    const tree = (u, v, big) => {
      if (n >= NR) return; { const L0 = free(u, v); if (!L0 || L0.s > -18 || CLRn(u, v) > .76 || PTHd(u, v) < .009 || STREAMS.some(S => segD(u, v, S.p) < 6)) return; }
      const w = toWorld(u, v), s = lerp(.95, 1.5, rnd()) * (big || 1);
      round.setMatrixAt(n, m4.compose(p3.set(w[0], w[1] - .3, w[2]), q.identity(), sc.set(s, s * 1.05, s)));
      { const k = rnd(), y = rnd() < .18 ? .04 : 0, z = rnd(); if (z < .05) cl.setRGB(lerp(.5, .6, k), lerp(.28, .36, k), .1); else if (z < .08) cl.setRGB(lerp(.55, .64, k), lerp(.48, .56, k), .15); else if (z < .1) cl.setRGB(lerp(.45, .52, k), lerp(.18, .24, k), .11); else if (z < .22) cl.setRGB(lerp(.26, .32, k), lerp(.38, .45, k), .17); else cl.setRGB(lerp(.11, .19, k) + y, lerp(.21, .31, k) + y * .6, lerp(.1, .15, k)); round.setColorAt(n, tc(cl)); } n++;
    };
    for (const [cu, cv, r, k] of WOODS) for (let i = 0, t = 0; i < 0 && t < k * 14; t++) { const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r; const before = n; tree(cu + Math.cos(a) * d, cv + Math.sin(a) * d * .55); if (n > before) i++; }
    for (let t = 0; n < 1150 && t < 4000; t++) if (rnd() < 0) tree(lerp(-300, 2200, rnd()), lerp(360, 1300, rnd()));
    yield;
    {   // (DET: grmovje ob reki, žive meje ob cestah, sadovnjaki)
      const put = (x, z, s, dark) => { if (n >= NR) return; const qq = proj(x, z); if (onDio(qq[0], qq[1]) || PLACES.some(p => Math.abs(p.u - qq[0]) < 60 && Math.abs(p.v - qq[1] + 30) < 45)) return;
        round.setMatrixAt(n, m4.compose(p3.set(x, H(x, z) - .25, z), q.identity(), sc.set(s, s * .8, s))); const k = rnd(); round.setColorAt(n, tc(cl.setRGB(lerp(.12, .2, k) + (dark ? 0 : .05), lerp(.22, .32, k) + (dark ? 0 : .04), lerp(.1, .14, k)))); n++; };
      const rv = lineW(RIVER, 2.2);
      for (let i = 1; i < rv.length - 1; i++) { const a = rv[i - 1], c = rv[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
        for (const sd of [-1, 1]) if (rnd() < .55) { const o = (1.6 + rnd() * 1.6) * sd, x = rv[i].x + nx * o, z = rv[i].z + nz * o, qq = proj(x, z); if (ROADS.some(r => segD(qq[0], qq[1], r.p) < 10) || segD(qq[0], qq[1], RAIL) < 10) continue; put(x, z, lerp(.4, .75, rnd()), 1); } }
      for (const { r, pts } of all) { if (r.c === 'gora' || r.c === 'sneg') continue;
        for (let i = 2; i < pts.length - 2; i++) { if (rnd() < .45 || ((i / 9) | 0) % 2) continue; const a = pts[i - 1], c = pts[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, sd = rnd() < .5 ? 1 : -1, o = (r.w + .8) * sd, x = pts[i].x - dz / l * o, z = pts[i].z + dx / l * o;
          continue; } }
      FARMS.forEach(({ P }, j) => { if (j % 2) return; for (let ix = 0; ix < 4; ix++) for (let iz = 0; iz < 3; iz++) { const qd = P(-3.4 - iz * 1.1, -1.8 + ix * 1.1); put(qd[0], qd[1], .42, 0); } });
    }
    for (let t = 0, k = 0; k < 0 && t < 5000; t++) { const before = n; tree(lerp(620, 1380, rnd()), lerp(620, 1160, rnd()), lerp(.75, 1.1, rnd())); if (n > before) k++; }   // (DET2: več dreves v pokončnem pasu)
    yield;
    {   // (DET3: skupine dreves, samotna drevesa, mejice med polji, grmovje)
      for (let g = 0, t = 0; g < 3 && t < 3000; t++) { const cu = lerp(-300, 2200, rnd()), cv = lerp(360, 1300, rnd()); if (!free(cu, cv)) continue; g++; const m = 3 + (rnd() * 3 | 0), bg = lerp(.85, 1.2, rnd()); for (let i = 0; i < m; i++) tree(cu + (rnd() - .5) * 16, cv + (rnd() - .5) * 10, bg * lerp(.8, 1.1, rnd())); }
      for (let t = 0, k = 0; k < 7 && t < 4000; t++) { const b = n; tree(lerp(-300, 2200, rnd()), lerp(420, 1300, rnd()), lerp(1.25, 1.6, rnd())); if (n > b) k++; }
      const bush = (x, z, s) => { if (n >= NR) return; const qq = proj(x, z), L = landH(qq[0], qq[1]); if (onDio(qq[0], qq[1]) || L.s > -30 || L.m > .25 || L.lk > .01 || L.r > .01 || segD(qq[0], qq[1], RIVER) < 14 || ROADS.some(r => segD(qq[0], qq[1], r.p) < 9) || segD(qq[0], qq[1], RAIL) < 9 || segD(qq[0], qq[1], LOOP.concat([LOOP[0]])) < 14 || PLACES.some(p => Math.abs(p.u - qq[0]) < 60 && Math.abs(p.v - qq[1] + 30) < 45)) return;
        round.setMatrixAt(n, m4.compose(p3.set(x, H(x, z) - .2, z), q.identity(), sc.set(s, s * .7, s))); const k = rnd(); round.setColorAt(n, tc(cl.setRGB(lerp(.14, .22, k), lerp(.25, .34, k), lerp(.1, .14, k)))); n++; };
      for (let t = 0, e = 0; e < 0 && t < 3000; t++) { const ix = Math.floor(lerp(-60, 60, rnd())), iz = Math.floor(lerp(-60, 120, rnd())); if (hash(ix + 40, iz - 17) >= .5) continue;
        const W = (cx, cz) => [.8 * 13 * cx - .6 * 8 * cz, .6 * 13 * cx + .8 * 8 * cz], al = rnd() < .5, a = W(ix, iz), b = al ? W(ix + 1, iz) : W(ix, iz + 1), pa = proj(a[0], a[1]);
        if (pa[1] < 440 || pa[1] > 1300) continue; e++; const m = al ? 9 : 6; for (let i = 0; i < m; i++) if (rnd() < .8) { const f2 = (i + .5) / m; bush(lerp(a[0], b[0], f2), lerp(a[1], b[1], f2), lerp(.35, .6, rnd())); } }
    }
    { const rr = rng(77); for (const r of ROADS) { if (!(r.c === 'gramoz' || r.c === 'gora')) continue; const P = r.p;
      for (let j = 1; j < P.length; j += 1) { if (n >= NR || rr() > .55) continue; const A = P[j - 1], B = P[j], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, sd = rr() < .5 ? 1 : -1, off = lerp(12, 19, rr());
        for (let c = 0; c < 1 + (rr() < .45 ? 1 : 0); c++) { const u = (A[0] + B[0]) / 2 - dy / l * off * sd + (rr() - .5) * 8 + c * 6, v = (A[1] + B[1]) / 2 + dx / l * off * sd + (rr() - .5) * 5;
          if (ROADS.some(q => segD(u, v, q.p) < 10) || PLACES.some(q => Math.abs(q.u - u) < 40 && Math.abs(q.v - v + -20) < 36)) continue;
          const w = toWorld(u, v), sc2 = lerp(1.1, 1.55, rr()); round.setMatrixAt(n, m4.compose(p3.set(w[0], Hm(w[0], w[2]) - .25, w[2]), q.identity(), sc.set(sc2, sc2 * 1.1, sc2)));
          { const k = rr(); round.setColorAt(n, tc(cl.setRGB(lerp(.09, .15, k), lerp(.18, .26, k), lerp(.1, .14, k)))); } n++; } } } }   // (v14: drevesa ob cestah)
    round.count = n; add(round, n);
    // the firs: the mountains' forests, by the same cover as the ground's picture (up the slopes to the tree line, off the faces and the open massif)
    /* drawn cheaply (the phone's limit, 14. 12.): the firs in KS strips across the map, each culled when the camera does not see it (its own
       bounding sphere), and the far ones (beyond FAR from the camera's middle, the fog's own) as a 3-sided cone: on a phone a few pixels tall */
    const cg = new T3.ConeGeometry(1, 1, 5, 1, true); cg.translate(0, .5, 0); shadeY(T3, cg, 0, 1, .55, 1.25); weld(T3, cg);   // (a fir: dark at its foot, its tip in the light)
    const cf = new T3.ConeGeometry(1, 1, 3, 1, true); cf.translate(0, .5, 0); shadeY(T3, cf, 0, 1, .55, 1.25); weld(T3, cf);   // (a far fir)
    yield;
    {   // (DET3: iglavci v nižini, ob robovih gozdov in v skupinah)
      const PL = []; const pine = (u, v) => { const L = free(u, v); if (!L || L.s > -18 || CLRn(u, v) > .76 || PTHd(u, v) < .009) return; const w = toWorld(u, v); PL.push([w[0], w[1] - .25, w[2], lerp(2.3, 3.8, rnd()), rnd()]); };
      for (const [cu, cv, r, k] of WOODS) for (let i = 0; i < 0; i++) { const a = rnd() * PI * 2, d = lerp(.6, 1.05, rnd()) * r; pine(cu + Math.cos(a) * d, cv + Math.sin(a) * d * .55); }
      for (let g = 0; g < 0; g++) { const cu = lerp(-300, 2200, rnd()), cv = lerp(380, 900, rnd()); for (let i = 0; i < 5; i++) pine(cu + (rnd() - .5) * 14, cv + (rnd() - .5) * 9); }
      if (PL.length) { const pm = new T3.InstancedMesh(cg, lam({ color: 0xffffff, vertexColors: true }), PL.length); pm.frustumCulled = false;
        PL.forEach((p, i) => { pm.setMatrixAt(i, m4.compose(p3.set(p[0], p[1], p[2]), q.identity(), sc.set(p[3] * .32, p[3], p[3] * .32))); pm.setColorAt(i, tc(cl.setRGB(lerp(.08, .13, p[4]), lerp(.17, .23, p[4]), lerp(.13, .17, p[4])))); }); add(pm, PL.length); }
    }
    const NP = 15000, KS = 4, FAR = 260, PIN = [];
    for (let t = 0; PIN.length < NP && t < 150000; t++) {
      if (!(t & 511)) yield;
      const u = lerp(-420, 2340, rnd()), v = lerp(120, 480, rnd()), hh = bil(f.h, u, v), c = cover(u, v, hh, bil(f.sl, u, v), bil(f.mm, u, v), bil(f.ob, u, v), bil(f.sb, u, v));
      if (c.fa < .35 || rnd() > c.fa * 1.2 || PTHd(u, v) < .009 || CLRn(u, v) > .78 || STREAMS.some(S => segD(u, v, S.p) < 8) || bil(f.rd, u, v) < 20 || bil(f.sd, u, v) > -8 || bil(f.lk, u, v) < 1.2 || onDio(u, v)) continue;
      const sp = scr(u, v, hh); if (ROADS.some(r => segD(sp[0], sp[1], r.p) < 9) || PLACES.some(p => Math.hypot(p.u - sp[0], (p.v - sp[1]) * 1.3) < 34)) continue;
      const w = flat(u, v), h = lerp(2.1, 3.5, rnd()), k = rnd();
      PIN.push([w[0], hh - .25, w[1], rnd() * 6.28, h, k]);
    }
    if (PIN.length) {
      let x0 = Infinity, x1 = -Infinity; for (const p of PIN) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
      const far = (p) => Math.hypot(p[0], p[1] - CY, p[2] - CZ) > FAR, cut = (p) => Math.min(KS - 1, Math.floor((p[0] - x0) / (x1 - x0 + 1e-6) * KS));
      for (let s = 0; s < KS; s++) for (const lo of [false, true]) {
        yield; const L = PIN.filter(p => cut(p) === s && far(p) === lo); if (!L.length) continue;
        const g = new T3.BufferGeometry(), src = lo ? cf : cg; for (const a in src.attributes) g.setAttribute(a, src.attributes[a]); g.setIndex(src.index);
        const pines = new T3.InstancedMesh(g, lam({ color: 0xffffff, vertexColors: true }), L.length), bb = new T3.Box3();
        L.forEach((p, i) => {
          pines.setMatrixAt(i, m4.compose(p3.set(p[0], p[1], p[2]), q.setFromAxisAngle(up, p[3]), sc.set(p[4] * .3, p[4], p[4] * .3)));
          pines.setColorAt(i, tc(cl.setRGB(lerp(.075, .12, p[5]), lerp(.15, .215, p[5]), lerp(.13, .17, p[5]))));
          bb.expandByPoint(p3.set(p[0], p[1], p[2])); bb.expandByPoint(p3.set(p[0], p[1] + p[4], p[2]));
        });
        bb.expandByScalar(1.2); g.boundingSphere = bb.getBoundingSphere(new T3.Sphere()); g.boundingBox = bb;
        pines.frustumCulled = true; add(pines, L.length);
      }
    }
    if (!(opt && opt.tla)) { yield; const sc2 = shadowTex(T3, casts, H); yield; bake(gtx, sc2); }
    yield;
    const fb = flat(-200, 1300), fe = flat(2100, -100);
    return { verts, geo, dio, hAt: H, bounds: { x0: -30, x1: 30, z0: -22, z1: 14 }, far: [fb, fe] };
  }
  // a vertex colour by the height (y0..y1 → c0..c1): the crowns' and the firs' own light and shade, multiplied by the instance's colour
  function shadeY(T3, g, y0, y1, c0, c1) {
    const P = g.attributes.position, C = new Float32Array(P.count * 3);
    for (let i = 0; i < P.count; i++) { const t = clamp((P.getY(i) - y0) / (y1 - y0), 0, 1), k = lerp(c0, c1, t * t * (3 - 2 * t)); C[i * 3] = k; C[i * 3 + 1] = k * 1.02; C[i * 3 + 2] = k * .96; }
    g.setAttribute('color', new T3.BufferAttribute(C, 3)); return g;
  }
  // a deciduous crown as the plan draws them: a lumpy ball (7 × 5), lit on top and on the sun's side, dark beneath
  function crownGeo(T3) {
    const g = new T3.SphereGeometry(1, 7, 5), P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), b = 1 + (vnoise(x * 2.1 + 3, z * 2.1 + y * 1.7) - .5) * .32; P.setXYZ(i, x * b, y * b * (y < 0 ? .8 : 1), z * b); }
    g.computeVertexNormals(); shadeY(T3, g, -1, 1, .5, 1.22);
    const C = g.attributes.color; for (let i = 0; i < P.count; i++) { const s = 1 + .14 * clamp(-(P.getX(i) * SUN[0] + P.getZ(i) * SUN[2]), -1, 1) * -1; C.setXYZ(i, C.getX(i) * s, C.getY(i) * s, C.getZ(i) * s); }
    return g;
  }
  /* the soft shadows on the ground (one picture over the ground's plan pixels, as groundTex; no shadow map, no draw call): every caster's
     triangles laid on the land along the sun (SUN) and their foot (the contact shade), blurred; the trees as soft ellipses. r: 1 lit, 0 shade */
  function shadowTex(T3, meshes, Hf) {
    const CW = 2048, CH = 1024, mk = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; };
    const S = mk(), A = mk(), s = S.getContext('2d'), a = A.getContext('2d'); s.fillStyle = a.fillStyle = '#000';
    const SD = [-.8, .34, -.26];   // (the shadows' sun: lower than the shading's, from behind on the left: long shadows towards the viewer, to the right, as the plan)
    const sl = Math.hypot(SD[0], SD[2]), hx = -SD[0] / sl, hz = -SD[2] / sl, k = sl / SD[1];   // (the shadow's way on the ground; its length per metre of height)
    const cv = (x, y, z) => { const ry = y - CY, rz = z - CZ, cy = ry * CS - rz * SN, cz = -ry * SN - rz * CS; return [((x / (cz * TY * AS) + 1) * 960 - U0) / (U1 - U0) * CW, ((1 - cy / (cz * TY)) * 540 - V0) / (V1 - V0) * CH]; };
    const lay = (x, y, z) => { const g = Hf(x, z), t = Math.max(0, y - g) * k, X = x + hx * t, Z = z + hz * t; return cv(X, Hf(X, Z), Z); };
    const poly = (c, pts) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); };
    const m4 = new T3.Matrix4(), v = new T3.Vector3(), M = new T3.Matrix4();
    for (const mesh of meshes) {
      const g = mesh.geometry, P = g.attributes.position, I = g.index ? g.index.array : null, nt = (I ? I.length : P.count) / 3, inst = mesh.isInstancedMesh ? mesh.count : 1;
      const tree = mesh.isInstancedMesh && mesh.material.vertexColors;   // (the crowns and the firs: an ellipse each, as their shade)
      for (let n = 0; n < inst; n++) {
        if (mesh.isInstancedMesh) mesh.getMatrixAt(n, m4); else m4.identity();
        M.multiplyMatrices(mesh.matrixWorld, m4);
        if (tree) {
          const e = M.elements, x = e[12], y = e[13], z = e[14], r = Math.hypot(e[0], e[1], e[2]), h = Math.hypot(e[4], e[5], e[6]), cone = !g.parameters || g.parameters.radialSegments === 5;
          const cy = cone ? y + h * .45 : y + h, rr = cone ? r * .9 : r * .95, c0 = lay(x, cy, z), pts = [];
          for (let i = 0; i < 12; i++) { const t = i / 12 * PI * 2, ax = Math.cos(t), az = Math.sin(t), L = 1 + (1 / SD[1] - 1) * ax * ax; void L; const ox = (hx * ax / SD[1] - hz * az) * rr, oz = (hz * ax / SD[1] + hx * az) * rr; pts.push(lay(x + ox + hx * (cy - y) * k, y, z + oz + hz * (cy - y) * k)); }
          void c0; poly(s, pts);
          const b = cv(x, y, z), rb = Math.max(1.2, Math.abs(cv(x + rr, y, z)[0] - b[0])); a.beginPath(); a.ellipse(b[0], b[1], rb, rb * .62, 0, 0, PI * 2); a.fill();
          continue;
        }
        for (let t = 0; t < nt; t++) {
          const q = [], o = [], up = [];
          for (let j = 0; j < 3; j++) { const id = I ? I[t * 3 + j] : t * 3 + j; v.fromBufferAttribute(P, id).applyMatrix4(M); const gh = Hf(v.x, v.z); up.push(v.y - gh); q.push(lay(v.x, v.y, v.z)); o.push(cv(v.x, gh, v.z)); }
          if (Math.max(up[0], up[1], up[2]) < .2) continue;   // (a lot, a road's paint: nothing to cast)
          poly(s, q); poly(a, o);
        }
      }
    }
    const c = mk(), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, CW, CH);
    x.filter = 'blur(3px)'; x.globalAlpha = .58; x.drawImage(S, 0, 0); x.filter = 'blur(7px)'; x.globalAlpha = .5; x.drawImage(A, 0, 0); x.filter = 'blur(2px)'; x.globalAlpha = .24; x.drawImage(A, 0, 0);
    return c;
  }
  // the shadows (shadowTex's picture: 1 lit, 0 shade, over the same plan pixels) multiplied into the ground's picture, as the shader did:
  // the shade bluish (.4, .46, .6 of the light). The ground's own picture kept (TEX is built once; the places' buildings, their shadows, can change)
  function bake(tex, sc) {
    const d = tex.image.data, W = tex.image.width, Hh = tex.image.height, b = TEX0 && TEX0.length === d.length ? TEX0 : (TEX0 = d.slice());
    let c = sc; if (sc.width !== W || sc.height !== Hh) { c = document.createElement('canvas'); c.width = W; c.height = Hh; c.getContext('2d').drawImage(sc, 0, 0, W, Hh); }
    const s = c.getContext('2d').getImageData(0, 0, W, Hh).data;
    for (let i = 0; i < d.length; i += 4) { const k = s[i] / 255; d[i] = b[i] * (.4 + .6 * k); d[i + 1] = b[i + 1] * (.46 + .54 * k); d[i + 2] = b[i + 2] * (.6 + .4 * k); }
    tex.needsUpdate = true;
  }
  function lerp3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  // a ribbon along points (half width w): pt(i, side) gives a vertex; side is the normal scaled by ±w; colour(i) per vertex (two per point)
  function ribbon(pts, w, pt, P, I, colour) {
    const o = P.length / 3;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1;
      P.push(...pt(i, { x: -tz / l * w, z: tx / l * w }), ...pt(i, { x: tz / l * w, z: -tx / l * w }));
      if (colour) { colour(i * 2); colour(i * 2 + 1); }
    }
    for (let i = 0; i < pts.length - 1; i++) { const a = o + i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }   // (facing up)
  }

  // the four race categories of the map (#1554): RALLY (rally car or a gravel road), OPEN ROADS (def.open),
  // STREET RACE (a city track), CIRCUIT (the rest). An event goes where most of its tracks go; one rally track makes it RALLY.
  const KAT = ['circuit', 'street', 'openroads', 'rally'];
  const makadam = (d) => d.roadSurface === 'makadam' || (Array.isArray(d.surf) && d.surf.some(s => s && s[2] === 'makadam'));
  function vrstaProge(d) {
    if (!d) return 'circuit';
    if (d.rally || makadam(d)) return 'rally';
    if (d.open) return 'openroads';
    if (d.zivali && d.zivali.city) return 'street';
    return 'circuit';
  }
  function kategorija(ev, defs) {
    const by = new Map((defs || []).map(d => [d.id, d])), n = { circuit: 0, street: 0, openroads: 0, rally: 0 };
    for (const id of (ev && ev.tracks) || []) n[vrstaProge(by.get(id))]++;
    if (n.rally) return 'rally';
    return KAT.reduce((a, k) => n[k] > n[a] ? k : a, 'circuit');
  }

  window.AtlasSvet = { build, steps, teci, PLACES, at, CAM, toWorld, KAT, vrstaProge, kategorija, KRIZISCE };
})();
