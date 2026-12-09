/* Career Atlas, the map's world (docs/kariera-atlas.md, PR #1554; O-27-4): a made-up land (no real place) as the plan's picture
   docs/kariera-atlas/zemljevid.webp draws it. Everything is laid out in the plan's pixels (1920 × 1080) and put into the world through the
   map's own camera (CAM: 38° down), so the map's first view is the picture: the mountains at the back (the gravel hill road to the rally's hut,
   the serpentine to the open roads' top, the snowy hairpins on the right), the lake, the river through its gorge to the sea, the two
   highways with their roundabouts and the bridge, the railway, the circuit, the places' buildings, the forests in groups.
   No words in the world: the names are the capsules (js/kariera-atlas-zemljevid.js). window.AtlasSvet = { build(T3, scene), PLACES, at(id),
   CAM, toWorld, KAT, vrstaProge, kategorija, KRIZISCE }; 8 draw calls, ~67 thousand vertices; the places stand on the land (no slabs). x across, z towards the camera, y up */
(function () {
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function hash(i, j) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function crown(u, v) {   // (the forests' crowns in the ground's picture: 1 at a crown's top, 0 between the trees)
    const x = u / 7.5, y = v / 6, ix = Math.floor(x), iy = Math.floor(y); let best = 9;
    for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const dx = ix + a + hash(ix + a, iy + c) - x, dy = iy + c + hash(iy + c + 57, ix + a - 31) - y; best = Math.min(best, dx * dx + dy * dy); }
    return 1 - Math.min(1, Math.sqrt(best) * 1.3);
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
  const RIVER = [[1060, -200], [1050, 120], [1030, 240], [985, 330], [962, 430], [950, 500], [935, 560], [905, 620], [915, 680], [985, 740], [1080, 790], [1190, 835], [1260, 890], [1310, 960], [1340, 1060]];
  const SEA = [[2600, 515], [1680, 548], [1610, 600], [1640, 660], [1790, 712], [1890, 780], [1830, 850], [1650, 905], [1450, 962], [1350, 1030], [1320, 1500], [2600, 1500]];
  const LAKE = { u: 425, v: 455, ru: 122, rv: 26 };
  const PEAKS = [[1290, 305, 320, 128, 20], [1250, 215, 150, 60, 8], [1640, 285, 185, 118, 18], [1690, 150, 160, 70, 12], [1990, 330, 200, 90, 15], [300, 290, 300, 90, 20], [40, 190, 220, 80, 14], [690, 300, 150, 80, 17], [900, 300, 110, 70, 18]];
  // the left massif as the plan: rock faces among the firs (patches of a noise), the bare ridge above them
  const lrock = (u, v) => step(660, 520, u) * step(370, 300, v) * Math.max(step(.47, .54, fbm(u * .013 + 7, v * .022 + 3)), step(200, 130, v));
  const lsnow = (u, v) => step(660, 520, u) * step(250, 185, v) * step(.44, .5, fbm(u * .016 + v * .012 + 1, v * .02 - u * .005 + 5));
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
  function terraces() { if (!TERR) { TERR = []; TERR = PLACES.filter(p => !/koca|vrh/.test(p.k)).map(p => p.id === 'trophies' ? { u: p.u, v: 377, h: 7, ru: 75, rv: 34 } : { u: p.u, v: p.v + 35, h: landH(p.u, p.v + 35, true).h, ru: 112, rv: 78 }); } return TERR; }
  function landH(u, v, raw) {   // (the height at a footprint pixel and what it is: m mountain, r river, s sea, lk lake; dr, e: the distances)
    const m = MTN(v), back = step(175, -70, v), n = fbm(u * .006, v * .011), r = fbm(u * .0045 + 3, v * .008 - 1), rg = 1 - Math.abs(2 * fbm(u * .011 + 5, v * .016 + 2) - 1);
    let h = .6 + (n - .5) * 1.2 + 6 * Math.exp(-(((u - 610) / 120) ** 2 + ((v - 690) / 60) ** 2)), hm = 0;   // (the low hill with the tunnel)
    for (const [pu, pv, ru, rv, a] of PEAKS) hm += a * Math.exp(-(((u - pu) / ru) ** 2 + ((v - pv) / rv) ** 2));
    h += m * (4 + 10 * r) + hm * (.6 + .46 * rg) + m * 8 * (rg - .5) + m * 5 * (.5 - Math.abs(2 * fbm(u * .024 - 2, v * .034 + 6) - 1)) + back * (16 + 30 * fbm(u * .004 - 7, v * .004)) + step(0, -380, v) * 60;   // (high massifs with ridges)
    if (!raw) for (const t of terraces()) { const d = Math.hypot((u - t.u) / t.ru, (v - t.v) / t.rv); if (d < 1.7) h = lerp(t.h, h, step(1, 1.7, d)); }   // (a level terrace under a place)
    const dr = segD(u, v, RIVER); h = lerp(.3, h, step(22, 60 + 40 * step(.05, .5, m), dr));   // (the river's bed: flat; a valley through the mountains)
    const e = Math.hypot((u - LAKE.u) / LAKE.ru, (v - LAKE.v) / LAKE.rv) + (fbm(u * .017 + 11, v * .03 + 2) - .5) * .42; h = lerp(.2, h, step(.95, 1.5, e));
    const s = seaD(u, v) + (fbm(u * .013 + 1, v * .013 + 4) - .5) * 44; h = lerp(h, -.1, step(-40, 4, s));   // (the coast: bays and headlands)
    return { h, m, r: 1 - step(12, 18, dr), s, lk: 1 - step(.92, 1.08, e), e, dr, n };
  }
  /* the land's fields on a grid of the plan's pixels (built once): the height, the sun's light with the mountains' shadows, the masks.
     H, the ground's mesh and its picture (groundTex) all read this grid */
  const U0 = -560, U1 = 2480, V0 = -420, V1 = 1400, GU = 304, GV = 228, SUN = [-.62, .62, .48];
  let F = null, TEX = null, MG = null;
  // the ground mesh's own rows (the plan's pixels: the mountains' closer) and its height at a footprint pixel
  const MNU = 122, VS = []; for (let v = V0; v < 60; v += 32) VS.push(v); for (let v = 60; v < 500; v += 8) VS.push(v); for (let v = 500; v <= V1; v += 50) VS.push(v);
  function meshH(u, v) {
    const c = MNU + 1, nv = VS.length - 1;
    if (!MG) { const f = fields(); MG = new Float32Array(c * (nv + 1)); for (let j = 0; j <= nv; j++) for (let i = 0; i < c; i++) MG[j * c + i] = bil(f.h, lerp(U0, U1, i / MNU), VS[j]); }
    const xx = clamp((u - U0) / (U1 - U0) * MNU, 0, MNU - .001), i = xx | 0, fx = xx - i, j = clamp(v < 60 ? Math.floor((v - V0) / 32) : v < 500 ? 15 + Math.floor((v - 60) / 8) : 70 + Math.floor((v - 500) / 50), 0, nv - 1);
    const fy = clamp((v - VS[j]) / (VS[j + 1] - VS[j]), 0, 1), k = j * c + i;
    return lerp(lerp(MG[k], MG[k + 1], fx), lerp(MG[k + c], MG[k + c + 1], fx), fy);
  }
  function bil(A, u, v) {
    const x = clamp((u - U0) / (U1 - U0) * GU, 0, GU - .001), y = clamp((v - V0) / (V1 - V0) * GV, 0, GV - .001), i = x | 0, j = y | 0, fx = x - i, fy = y - j, k = j * (GU + 1) + i;
    return (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + GU + 1] * (1 - fx) + A[k + GU + 2] * fx) * fy;
  }
  const H = (x, z) => { const p = proj(x, z); return bil(fields().h, p[0], p[1]); };
  function fields() {
    if (F) return F;
    const W = GU + 1, n = W * (GV + 1), A = () => new Float32Array(n), h = A(), sh = A(), sl = A(), sd = A(), lk = A(), rd = A(), mm = A(), fo = A(), sb = A(), ob = A(), wd = A(), fx = A(), fz = A();
    for (let j = 0, k = 0; j <= GV; j++) for (let i = 0; i <= GU; i++, k++) {
      const u = lerp(U0, U1, i / GU), v = lerp(V0, V1, j / GV), L = landH(u, v), f = flat(u, v);
      h[k] = L.h; sd[k] = L.s; lk[k] = L.e; rd[k] = L.dr; mm[k] = L.m; fx[k] = f[0]; fz[k] = f[1];
      fo[k] = fbm(u * .008 - 4, v * .012 + 9); sb[k] = Math.max(Math.exp(-(((u - 1670) / 230) ** 2 + ((v - 215) / 150) ** 2)), .9 * Math.exp(-(((u - 1290) / 260) ** 2 + ((v - 180) / 62) ** 2)), lsnow(u, v));   // (the snow: the right massif; patches on the left one's ridges, as the plan)
      ob[k] = Math.max(Math.exp(-(((u - 1290) / 310) ** 2 + ((v - 385) / 135) ** 2)), .62 * Math.exp(-(((u - 1730) / 190) ** 2 + ((v - 345) / 95) ** 2)), .95 * lrock(u, v));   // (the open roads' massif: rock and snow)
      for (const [cu, cv, cr] of WOODS.concat(FLOOR)) wd[k] = Math.max(wd[k], 1 - Math.hypot(u - cu, (v - cv) / .55) / (cr * 1.15));   // (the forests' floor)
    }
    F = { h, sh, sl, sd, lk, rd, mm, fo, sb, ob, wd };
    for (let j = 0, k = 0; j <= GV; j++) for (let i = 0; i <= GU; i++, k++) {   // (the light: the slope to the sun, a ray to the sun for the shadow)
      const a = k - (i > 0 ? 1 : 0), b = k + (i < GU ? 1 : 0), c = k - (j > 0 ? W : 0), d = k + (j < GV ? W : 0);
      const ax = fx[b] - fx[a], ay = h[b] - h[a], az = fz[b] - fz[a], bx = fx[d] - fx[c], by = h[d] - h[c], bz = fz[d] - fz[c];
      let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      let lit = Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
      if (lit > 0 && j > 20) for (let t = 3, st = 3; t < 140; t += st, st *= 1.12) { const yy = h[k] + SUN[1] * t; if (yy > 115) break; if (H(fx[k] + SUN[0] * t, fz[k] + SUN[2] * t) > yy + .5) { lit *= .5; break; } }
      sh[k] = lit; sl[k] = 1 - ny;
    }
    return F;
  }
  // the massifs as the plan paints them, in the plan's (the screen's) pixels: [u, v, ru, rv, kind]; 1 bare rock, 2 snow, 3 the serpentine's stony slope
  const MASIVI = [[1260, 195, 200, 75, 1], [1140, 310, 85, 130, 1], [1505, 330, 70, 150, 1], [1290, 340, 190, 135, 3], [1165, 160, 85, 30, 2], [1250, 168, 150, 26, 2], [1280, 158, 200, 36, 2], [1385, 172, 65, 30, 2], [1285, 212, 95, 20, 2], [1255, 180, 180, 50, 2],
    [1730, 160, 135, 78, 2], [1640, 215, 60, 40, 1], [1810, 235, 75, 40, 1], [1650, 370, 70, 55, 1], [900, 215, 150, 120, 1], [480, 140, 90, 50, 1], [200, 300, 90, 40, 1], [915, 133, 50, 12, 2],
    [280, 160, 60, 58, 1], [300, 272, 62, 34, 1], [700, 195, 66, 72, 1], [120, 55, 150, 62, 1], [430, 48, 160, 50, 1], [330, 38, 64, 16, 2], [70, 28, 56, 15, 2], [700, 40, 120, 45, 1], [1000, 45, 130, 50, 1], [1500, 50, 150, 45, 1], [1850, 60, 90, 50, 1], [1430, 30, 60, 14, 2]];
  const scr = (u, v, h) => { const fl = flat(u, v), ry = h - CY, rz = fl[1] - CZ, cy = ry * CS - rz * SN, cz = -ry * SN - rz * CS; return [(fl[0] / (cz * TY * AS) + 1) * 960, (1 - cy / (cz * TY)) * 540]; };
  // the ground's picture (2048 × 1024 over the grid's pixels): meadows, the mountains' forests, rock, snow, the sea with its beach, the lake; lit
  function groundTex(T3) {
    if (TEX) return TEX;
    const f = fields(), TW = 2048, TH = 1024, d = new Uint8Array(TW * TH * 4), W = GU + 1;
    let k = 0, w0 = 0, w1 = 0, w2 = 0, w3 = 0, r = 0, g = 0, b = 0;
    const LOTS = (window.AtlasElementi && AtlasElementi.lots ? AtlasElementi.lots() : []).map(l => { const p = at(l.id), w = p.x == null ? toWorld(p.u, p.v) : [p.x, 0, p.z]; return { x: w[0] + l.dx, z: w[2] + l.dz, hw: l.hw, hd: l.hd }; });   // (the places' lawns: no rectangles)
    const B = (A) => A[k] * w0 + A[k + 1] * w1 + A[k + W] * w2 + A[k + W + 1] * w3;
    const mix = (cr, cg, cb, a) => { r += (cr - r) * a; g += (cg - g) * a; b += (cb - b) * a; };
    // the picture is laid over the land from the plan's camera (a texel = a plan pixel as the first view shows it, not its footprint): a face
    // is painted as it is seen, nothing stretches down a steep wall. The mountains' fine relief (ridges and gullies of a warped ridged noise,
    // in the plan's pixels) is for the picture's light only
    const CONES = MASIVI.filter(q => q[4] === 1 || (q[4] === 2 && q[3] >= 40)).map(q => [q[0], q[1] - q[3] * .45, q[2] * 1.35, q[3] * 1.7, Math.sqrt(q[2] * q[3]) / 70]);   // (a massif as the plan paints it: a peak with a lit and a shaded side)
    const MR = Math.ceil((620 - V0) / (V1 - V0) * TH) + 2, RL = new Float32Array(TW * MR);
    for (let ty = 0, o = 0; ty < MR; ty++) {
      const v = lerp(V0, V1, (ty + .5) / TH);
      for (let tx = 0; tx < TW; tx++, o++) {
        const u = lerp(U0, U1, (tx + .5) / TW), wu = u + (fbm(u * .004 + 11, v * .006 + 2) - .5) * 120, wv = v + (fbm(u * .005 - 3, v * .007 + 8) - .5) * 90;
        let sm = 0, am = 1, fq = 1, pw = 1;
        for (let q = 0; q < 6; q++) { let n = 1 - Math.abs(2 * vnoise(wu * .0042 * fq + q * 7.3, wv * .006 * fq - q * 3.1) - 1); n *= n; sm += n * am * pw; pw = clamp(n * 1.6, 0, 1); am *= .4; fq *= 2.15; }
        let cm = 0; const cu = (u + wu) / 2, cv = (v + wv) / 2;
        for (const c of CONES) { const q = (1 - Math.hypot((cu - c[0]) / c[2], (cv - c[1]) / c[3])) * c[4]; if (q > cm) cm = q; }
        RL[o] = cm + sm * .2;
      }
    }
    const below = (dd, t) => { const x = dd[0] * t, z = CZ + dd[2] * t, q = proj(x, z); return CY + dd[1] * t <= meshH(q[0], q[1]); };
    for (let tx = 0; tx < TW; tx++) {
      const u = lerp(U0, U1, (tx + .5) / TW); let tp = 0;
      for (let ty = TH - 1; ty >= 0; ty--) {
        const o = (ty * TW + tx) * 4, v = lerp(V0, V1, (ty + .5) / TH), dd = dirOf(u, v);
        let ta = Math.max(0, tp - 4); while (ta > 0 && below(dd, ta)) ta = Math.max(0, ta - 6);
        let tb = ta + 1.5; while (tb < 1300 && !below(dd, tb)) { ta = tb; tb += 1.5; }
        for (let q = 0; q < 6; q++) { const c = (ta + tb) / 2; if (below(dd, c)) tb = c; else ta = c; }
        tp = tb;
        const wx = dd[0] * tb, wz = CZ + dd[2] * tb, fp = proj(wx, wz), fu = fp[0], fv = fp[1];   // (the land's point this texel shows; its footprint pixel)
        const x = clamp((fu - U0) / (U1 - U0) * GU, 0, GU - .001), i = x | 0, fx = x - i, y = clamp((fv - V0) / (V1 - V0) * GV, 0, GV - .001), j = y | 0, fy = y - j;
        k = j * W + i; w0 = (1 - fx) * (1 - fy); w1 = fx * (1 - fy); w2 = (1 - fx) * fy; w3 = fx * fy;
        const h = B(f.h), s = B(f.sd), m = B(f.mm), sl = B(f.sl);
        const n1 = vnoise(u * .045, v * .06), n2 = vnoise(u * .33, v * .41), n3 = vnoise(u * .012 + 9, v * .016), gr = n3 * .65 + n1 * .35;
        r = lerp(.34, .44, gr); g = lerp(.46, .55, gr); b = lerp(.25, .3, gr); { const t = .82 + .36 * vnoise(u * .0045 + 3, v * .007 - 5); r *= t; g *= t; b *= t; }   // (the meadows)
        if (m < .3 && fv > 430 && s < -30) {   // (the fields among the meadows, as the plan: a strip here and there, mown pale, ploughed brown or a darker crop)
          const cx = (wx * .8 + wz * .6) / 13, cz = (wz * .8 - wx * .6) / 8, ix = Math.floor(cx), iz = Math.floor(cz), hh = hash(ix + 40, iz - 17);
          if (hh < .2) { const ex = Math.min(cx - ix, 1 - cx + ix) * 13, ez = Math.min(cz - iz, 1 - cz + iz) * 8, a = step(.5, 1.3, Math.min(ex, ez) + (n1 - .5) * .8) * (1 - step(.02, .3, m)) * .62, fu = Math.abs(((cz - iz) * 9) % 1 - .5) * .1;
            if (hh < .07) mix(.56 + fu, .5 + fu, .33, a); else if (hh < .13) mix(.43 + fu, .52 + fu, .27, a); else mix(.24 + fu, .36 + fu, .18, a); }
        }
        const wd = B(f.wd) - .1 + (n1 - .5) * .3, cn = wd > 0 || m > .02 ? vnoise(u * .13, v * .17) * .35 + crown(u, v) * .85 : 0; if (wd > 0) { const c0 = crown(u, v), lt = clamp(.5 + (c0 - crown(u + 2.2, v + 1.8)) * 1.6, 0, 1), q = c0 * (.35 + .65 * lt) + vnoise(u * .13, v * .17) * .12, pl = 1 - step(.05, .4, m); mix(.1 + (.1 + .2 * pl) * q, .2 + (.17 + .28 * pl) * q, .1 + (.1 + .06 * pl) * q, step(0, .22, wd) * .95); }   // (the forests' floor: the crowns)
        if (LOTS.length && fv > 300 && fv < 1100) {   // (a place's lot: a mown lawn with a soft, uneven edge, into the meadow or the wood)
          const w = [wx, wz]; let dl = 9;
          for (const l of LOTS) { const ax = Math.abs(w[0] - l.x) - l.hw, az = Math.abs(w[1] - l.z) - l.hd; if (ax < 3 && az < 3) dl = Math.min(dl, Math.max(ax, az)); }
          if (dl < 3) mix(.29 + .04 * n2, .4 + .04 * n2, .2, 1 - step(.2, 1.9, dl + (n1 - .5) * 1.4));
        }
        let L = .68 + .45 * B(f.sh);
        if (m > .02) {
          const sg = 1 - .85 * step(1090, 1150, fu) * step(1490, 1430, fu) * step(262, 300, fv) * step(540, 505, fv);   // (the serpentine's slope: an alpine meadow, not a rock slab, as the plan)
          const o2 = Math.min(ty, MR - 4) * TW + tx, gx = RL[o2 + (tx < TW - 5 ? 5 : 0)] - RL[o2 - (tx > 4 ? 5 : 0)], gy = RL[o2 + 4 * TW] - RL[o2 - (ty > 3 ? 4 * TW : 0)],
            fx2 = RL[o2 + (tx < TW - 2 ? 2 : 0)] - RL[o2 - (tx > 1 ? 2 : 0)], fy2 = RL[o2 + 2 * TW] - RL[o2 - (ty > 1 ? 2 * TW : 0)], fe = clamp((fx2 - .5 * fy2 - (gx - .5 * gy) * .4) * 18, -.3, .3),   // (the rock's fine relief: small ledges and cracks, crisp)
            lit = clamp(.42 + .25 * B(f.sh) + (gx - .5 * gy) * 4.2, 0, 1.2), sd2 = clamp(sl * .95 + Math.hypot(gx, gy) * .2, 0, 1), hd = h;   // (the fine relief: its light, as an emboss towards the sun, and slope)
          const ob = B(f.ob), sbm = B(f.sb), tl = 46 + (n1 - .5) * 12 - ob * 34, fc = .5 + .8 * cn, st = vnoise(u * .05, v * .07) * .6 + n2 * .4, gw = vnoise(u * .008 + 2, v * .012) * 5, gl = 1 - Math.abs(2 * vnoise(u * .03 + gw, v * .022 + 4) - 1), ft = Math.floor(vnoise(u * .021 - 3 + gw * .3, v * .03 + 8) * 5) / 5,
            rc = (lerp(.42, .52, st) + ob * .06 + (ft - .4) * .1) * (1 - .2 * step(.8, .95, gl)) * (1 - .12 * step(.5, .9, vnoise(u * .09, v * .022 + 3)));   // (the rock: cut faces, the gullies' shadows)
          const sp = [u, v], pm = [-9, -9, -9, -9], lf = step(1000, 900, u), jn = (n1 - .5) * .5 + (n3 - .5) * .5 + lf * ((vnoise(u * .085 + 4, v * .011 - 2) - .5) * .5 + (n2 - .5) * .08);   // (the left massifs: their rock's edge broken by gullies down the slope, not soft blobs)
          for (const [pu, pv, ru, rv, kd] of MASIVI) { const dq = 1 - Math.hypot((sp[0] - pu) / ru, (sp[1] - pv) / rv) + jn; if (dq > pm[kd]) pm[kd] = dq; }
          const pr = step(0, .22 - .12 * lf, pm[1]), ps = step(.05, .2, pm[2] + (n2 - .5) * .25), pt = step(0, .3, pm[3]), steep = step(.36, .5, sd2);
          mix(.17 * fc, .26 * fc, .17 * fc, step(.1, .35, m) * (.55 + .45 * step(.12, .26, B(f.fo) + m * .3)) * (1 - steep * step(-.45, -.05, pm[1])) * (1 - pr) * (1 - .8 * pt));   // (the fir forests: the massifs' cloak, off the faces)
          const ra = Math.max(steep * step(.05, .3, m) * (.3 + .7 * step(-.45, -.05, pm[1])), pr * (.75 + .25 * step(.12, .3, sd2))); mix(rc * .95, rc * .94, rc * .92, ra);   // (the rock: warm and pale, on the steep faces and where the plan bares it)
          mix(.29 + .06 * st, .36 + .06 * st, .26 + .04 * st, pt * (1 - pr) * (.8 + .2 * step(.14, .3, sd2)));   // (the serpentine's slope: stones and dry grass)
          const sa = clamp(ps + step(52, 56, hd + (n1 - .5) * 8 + sbm * 30) * (1 - steep), 0, 1); mix(.88, .9, .94, sa);   // (the snow: on the gentler ground of the tops; none on the faces)
          L = lerp(L, lerp((.38 + .68 * Math.min(lit, 1)) * (.7 + .3 * step(.03, .22, B(f.sh))), .5 + .5 * lit, sa), step(.02, .25, m)) * (1 + fe * ra * (1 - sa));   // (the massifs: a strong sun on the faces, their own shade, the cast shadows of the grid)
        }
        r *= L * 1.05; g *= L; b *= L * (L < .8 ? (m > .1 ? 1.03 : 1.06) : .98);   // (the warm afternoon: the sunny side warmer, the shade bluer)
        const dr = B(f.rd); if (dr < 34) { mix(.2, .33, .19, step(15, 20, dr) * (1 - step(24, 34, dr)) * (.25 + .5 * n2)); mix(.4 + .06 * n2, .43 + .06 * n2, .34, (1 - step(8, 13, dr + (n1 - .5) * 4)) * .55); }   // (the river's banks)
        const e = B(f.lk); if (e < 1.12) { mix(.42, .46, .38, 1 - step(1.04, 1.12, e)); mix(lerp(.3, .16, 1 - e), lerp(.56, .4, 1 - e), lerp(.6, .5, 1 - e), 1 - step(.98, 1.03, e)); }   // (the lake)
        if (s > -16) {   // (the beach, the surf, the sea darker with its depth)
          mix(.78 + .04 * n2, .72 + .04 * n2, .56, step(-17, -7, s + (n1 - .5) * 5));
          if (s > -3) { const t = step(0, 150, s), q = Math.pow(t, .4), wv = (n3 - .5) * .03; mix(lerp(.5, .2, q) + wv, lerp(.76, .5, q) + wv, lerp(.74, .62, q) + wv, step(-3, 2, s)); mix(.14, .38, .54, step(40, 260, s) * .8); mix(.85, .9, .9, (1 - step(1, 5, s)) * step(-2, 1, s) * (.35 + n2 * .4)); }
        }
        const hz = step(230, -260, fv) * .55; mix(.6, .68, .74, hz);   // (the far ranges: dark and blue in the distance, as the plan)
        d[o] = clamp(r, 0, 1) * 255; d[o + 1] = clamp(g, 0, 1) * 255; d[o + 2] = clamp(b, 0, 1) * 255; d[o + 3] = 255;
      }
    }
    TEX = new T3.DataTexture(d, TW, TH, T3.RGBAFormat); TEX.magFilter = T3.LinearFilter; TEX.minFilter = T3.LinearMipmapLinearFilter; TEX.generateMipmaps = true; TEX.anisotropy = 4; TEX.needsUpdate = true;
    return TEX;
  }
  // the roads' picture: eight bands across (the profile in a band's 6..26 of 32 px), repeated along the road
  function roadTex(T3) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
    const fill = (i, col, a, b, y0, y1) => { x.fillStyle = col; x.fillRect(i * 32 + a, y0 || 0, b - a, (y1 || 64) - (y0 || 0)); };
    const WL = '#e9e9e3';
    fill(0, '#80868d', 0, 32); fill(0, WL, 7, 8.4); fill(0, WL, 23.6, 25); fill(0, WL, 15.3, 16.7, 0, 34);                      // 0 the highway
    fill(1, '#8a8f95', 0, 32); fill(1, WL, 7, 8); fill(1, WL, 24, 25); fill(1, WL, 15.5, 16.5, 0, 26);                      // 1 a road
    fill(2, '#bcae90', 0, 32); for (let i = 0; i < 90; i++) fill(2, i % 2 ? '#a79a7c' : '#cfc2a3', hash(i, 3) * 30, hash(i, 3) * 30 + 2, hash(i, 7) * 62, hash(i, 7) * 62 + 2);   // 2 gravel
    fill(3, '#cfd5dc', 0, 32); fill(3, '#a9b2bd', 11, 13); fill(3, '#a9b2bd', 19, 21);                                  // 3 a road in the snow
    fill(4, '#60656c', 0, 32); fill(4, '#c9cac6', 6, 8); fill(4, '#c9cac6', 24, 26);   // 4 the circuit (grey, pale edges: as the plan)
    fill(5, '#8a7f70', 0, 32); for (let y = 0; y < 64; y += 16) fill(5, '#4f443a', 8, 24, y + 4, y + 11); fill(5, '#d6d6d6', 11, 12.6); fill(5, '#d6d6d6', 19.4, 21);   // 5 the railway
    { const gq = x.createLinearGradient(6 * 32, 0, 7 * 32, 0); gq.addColorStop(.19, '#3d5a3c'); gq.addColorStop(.26, '#4a8f96'); gq.addColorStop(.38, '#3a8199'); gq.addColorStop(.5, '#2f7391'); gq.addColorStop(.62, '#3a8199'); gq.addColorStop(.74, '#4a8f96'); gq.addColorStop(.81, '#3d5a3c'); x.fillStyle = gq; x.fillRect(6 * 32, 0, 32, 64); }   // 6 the river
    fill(7, '#83888e', 0, 32);                                                                                                   // 7 bare asphalt
    fill(8, '#cfc5ad', 0, 32); fill(8, '#ecc75a', 6, 8.8); fill(8, '#ecc75a', 23.2, 26);                                       // 8 the mountain road: warm and pale, golden edges, no centre line (the plan)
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
  const PLACES = [
    { id: 'rally', u: 655, v: 185, k: 'koca' }, { id: 'openroads', u: 1225, v: 188, k: 'vrh' }, { id: 'snow', u: 1600, v: 160, k: 'koca' },
    { id: 'trophies', u: 484, v: 355, k: 'hisa' }, { id: 'atlascup', u: 817, v: 409, k: 'stadion' }, { id: 'elite', u: 345, v: 528, k: 'stolp' },
    { id: 'guestcars', u: 700, v: 522, k: 'hala' }, { id: 'train', u: 766, v: 584, k: 'postaja' }, { id: 'circuit', u: 1268, v: 535, k: 'tribuna' },
    { id: 'raceweek', u: 1402, v: 655, k: 'kupola' }, { id: 'national', u: 1212, v: 660, k: 'arena' }, { id: 'street', u: 1350, v: 767, k: 'mesto' },
    { id: 'airfield', u: 1612, v: 755, k: 'letalisce' }, { id: 'school', u: 300, v: 672, k: 'sola' }, { id: 'garage', u: 441, v: 763, k: 'garaza' },
    { id: 'police', u: 882, v: 775, k: 'policija' }, { id: 'club', u: 953, v: 877, k: 'klub' }, { id: 'dealer', u: 709, v: 918, k: 'salon' }, { id: 'truck', u: 226, v: 868, k: 'skladisce' },
  ];
  const at = (id) => PLACES.find(p => p.id === id) || null;
  // the roads in the plan's pixels (what the picture shows; w: the half width in world units; c: hw highway, gramoz, sneg, krog the circuit)
  const ROADS = [
    { w: .86, c: 'hw', p: [[-500, 790], [0, 810], [170, 832], [330, 852], [520, 861], [720, 868], [900, 870], [1060, 862], [1200, 842], [1300, 815], [1385, 768], [1440, 738], [1530, 700], [1590, 640], [1612, 570], [1618, 527]] },
    { w: .86, c: 'hw', p: [[-500, 500], [0, 498], [200, 495], [580, 496], [800, 498], [950, 500], [1150, 506], [1400, 517], [1920, 526], [2500, 530]] },
    { w: .52, p: [[575, 497], [592, 600], [630, 700], [650, 742]] }, { w: .52, p: [[662, 770], [700, 830], [722, 866]] },
    { w: .52, p: [[330, 851], [295, 790], [262, 730], [302, 705]] }, { w: .52, p: [[226, 845], [228, 832]] }, { w: .52, p: [[441, 770], [448, 820], [452, 860]] },
    { w: .52, p: [[882, 795], [870, 830], [858, 869]] }, { w: .52, p: [[343, 497], [345, 520]] }, { w: .52, p: [[817, 425], [812, 470], [810, 497]] },
    { w: .52, p: [[730, 498], [728, 524]] }, { w: .52, p: [[1300, 815], [1262, 760], [1228, 708]] }, { w: .52, p: [[1385, 768], [1400, 710], [1402, 672]] },
    { w: .52, p: [[1060, 862], [1030, 800], [1010, 760]] },
    { w: .38, c: 'gramoz', p: [[700, 497], [690, 440], [705, 400], [610, 360], [700, 330], [540, 300], [640, 272], [560, 240], [690, 228], [655, 197]] },
    { w: .38, c: 'gramoz', p: [[484, 361], [530, 385], [600, 372]] },
    { w: .36, c: 'gora', p: [[1300, 512], [1360, 498], [1430, 470], [1440, 440], [1300, 420], [1145, 402], [1150, 380], [1430, 368], [1420, 338], [1200, 330], [1160, 302], [1260, 282], [1420, 292], [1400, 252], [1250, 226], [1170, 202], [1225, 188]] },
    { w: .32, c: 'sneg', p: [[1620, 520], [1632, 420], [1610, 330], [1510, 262], [1670, 232], [1540, 212], [1670, 192], [1560, 172], [1600, 153]] },
  ];
  // the circuit round the national arena (a loop in the plan's pixels), the railway and its bridge
  const LOOP = [[1065, 600], [1090, 578], [1200, 566], [1380, 570], [1495, 578], [1525, 600], [1500, 624], [1400, 620], [1310, 612], [1262, 632], [1150, 642], [1085, 628]];
  const RAIL = [[-500, 606], [200, 606], [480, 602], [700, 592], [880, 566], [1000, 548], [1075, 528], [1130, 500], [1200, 482], [1400, 478], [1700, 490], [2500, 500]];
  const GUARDRAILS = false;   // the mountain roads' rails: none in the plan (#1554); true puts the valley side's low rail back
  const KRIZISCE = 'krog';   // Matej 5. 12.: krožišče (the roads' joins with the highways: a small roundabout)
  // the forests in groups (the plan's pixels: centre, radius, trees)
  const WOODS = [[110, 470, 120, 60], [40, 560, 70, 18], [630, 345, 70, 12], [650, 650, 70, 30], [520, 610, 60, 12], [1130, 460, 70, 18], [1550, 430, 80, 20],
    [1760, 470, 140, 34], [1050, 800, 60, 14], [1530, 860, 50, 14], [1880, 620, 50, 8], [790, 620, 50, 10], [360, 960, 80, 10], [600, 1010, 80, 8], [1000, 990, 90, 10],
    [140, 640, 60, 10], [920, 420, 60, 10], [470, 520, 50, 8], [1090, 700, 50, 8], [1640, 820, 50, 8], [270, 545, 50, 8], [1460, 470, 60, 10]];

  const FLOOR = [[150, 470, 250], [1770, 520, 190], [640, 380, 120], [880, 610, 60], [300, 630, 55], [1490, 705, 55], [80, 720, 80], [1040, 420, 80], [760, 960, 70],
    [620, 655, 105], [800, 612, 70], [1150, 455, 105], [1560, 885, 85], [1085, 905, 80], [230, 560, 100], [960, 985, 110], [30, 620, 90], [1820, 640, 70], [1330, 440, 60], [520, 960, 90], [1700, 860, 70]];   // (the forests' dark floor alone, wider than the trees)

  function build(T3, scene, opt) {
    let verts = 0;
    const add = (mesh, n) => { scene.add(mesh); verts += mesh.geometry.attributes.position.count * (n == null ? 1 : n); return mesh; };
    const W3 = (u, v, lift) => { const p = toWorld(u, v); return new T3.Vector3(p[0], p[1] + (lift || 0), p[2]); };
    const smooth = (pts, st) => { const c = new T3.CatmullRomCurve3(pts, false, 'centripetal'); return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / (st || 1.6)))); };
    const lam = (o) => new T3.MeshLambertMaterial(o);

    /* the ground: a grid in the plan's pixels (beyond the picture's edges, for the drag; the mountains' rows closer), lifted to the land;
       its picture (groundTex) is looked up by the footprint pixel in the shader, so the coast and the snow stand where the plan has them */
    const f = fields(), NU = 122, cols = NU + 1, vs = [];
    for (let v = V0; v < 60; v += 32) vs.push(v); for (let v = 60; v < 500; v += 8) vs.push(v); for (let v = 500; v <= V1; v += 50) vs.push(v);
    const NV = vs.length - 1, nv = cols * (NV + 1), pos = new Float32Array(nv * 3), gh = new Float32Array(nv);
    for (let j = 0; j <= NV; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, u = lerp(U0, U1, i / NU), fl = flat(u, vs[j]); gh[k] = bil(f.h, u, vs[j]);
      pos[k * 3] = fl[0]; pos[k * 3 + 1] = gh[k]; pos[k * 3 + 2] = fl[1];
    }
    const idx = [];
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setIndex(idx);
    const fog = scene.fog || { color: new T3.Color(0x3d4a5a), near: 250, far: 600 }, G = (x) => Number(x).toFixed(6);
    add(new T3.Mesh(g, new T3.ShaderMaterial({
      uniforms: { map: { value: groundTex(T3) }, fogC: { value: fog.color }, fogN: { value: fog.near }, fogF: { value: fog.far } },
      vertexShader: 'varying vec2 vP; varying float vD, vY; void main() { vP = position.xz; vY = position.y; vec4 mv = modelViewMatrix * vec4(position, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 fogC; uniform float fogN, fogF; varying vec2 vP; varying float vD, vY; float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float ns(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(hs(i), hs(i + vec2(1., 0.)), f.x), mix(hs(i + vec2(0., 1.)), hs(i + vec2(1., 1.)), f.x), f.y); } void main() { float rz = vP.y - ' + G(CZ) + ', ry = vY - ' + G(CY) + ', cy = ry * ' + G(CS) + ' - rz * ' + G(SN) + ', cz = -ry * ' + G(SN) + ' - rz * ' + G(CS) +
        '; vec2 p = vec2((vP.x / (cz * ' + G(TY * AS) + ') + 1.) * 960., (1. - cy / (cz * ' + G(TY) + ')) * 540.); vec3 c = texture2D(map, vec2((p.x - ' + G(U0) + ') / ' + G(U1 - U0) + ', (p.y - ' + G(V0) + ') / ' + G(V1 - V0) + ')).rgb; float dt = ns(vec2(vP.x * .9 + vP.y * .4, vY * 1.6 - vP.y * .5)) * .6 + ns(vec2(vP.x * 2.6, vY * 3.4 + vP.y * 2.1)) * .4; c *= 1. + (dt - .5) * .05 * smoothstep(3., 9., vY); gl_FragColor = vec4(mix(c, fogC, smoothstep(fogN, fogF, vD)), 1.); }',
    })));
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
        const d = br ? riverPx(p) : 1e9, mt = bi === 8 || bi === 3 || bi === 2, y = Math.max(br ? .3 : -9, Hm(p.x, p.z), Hm(p.x + sx, p.z + sz), Hm(p.x - sx, p.z - sz)) + lift + (1 - step(14, 36, d)) * .55;
        // (a mountain road lies on the slope, each edge at its own height: level across it would stand out of the steep side in steps)
        rp.push(p.x + sx, mt ? Hm(p.x + sx, p.z + sz) + lift + .16 : y, p.z + sz, p.x - sx, mt ? Hm(p.x - sx, p.z - sz) + lift + .16 : y, p.z - sz); ru.push((bi * 32 + 6) / 512, len / per, (bi * 32 + 26) / 512, len / per);
        if (d < 17 && i0 < 0) i0 = i;
        if (i0 >= 0 && (d >= 17 || i === pts.length - 1)) { bridges.push({ a: pts[Math.max(0, i0 - 1)], b: p, w, y, rail: bi === 5 }); i0 = -1; }
      }
      for (let i = 0; i < pts.length - 1; i++) { const a = o + i * 2; ri.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    };
    const lineW = (pp, st) => smooth(pp.map(([u, v]) => W3(u, v)), st || 1.4);
    strip(lineW(RIVER, 2.2), 1.05, 6, .1, 12);
    const BAND = { hw: 0, gramoz: 2, sneg: 3, gora: 8 }, all = [];
    for (const r of ROADS) { const pts = lineW(r.p); all.push({ r, pts }); strip(pts, r.w, BAND[r.c] == null ? 1 : BAND[r.c], r.c === 'hw' ? .34 : .3, r.c === 'hw' ? 3.2 : 2.4, true); }
    strip(smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2), 1.45, 4, .32, 1.6);
    if (KRIZISCE === 'krog') {   // (a ring where a road leaves a highway)
      const hws = all.filter(a => a.r.c === 'hw').map(a => a.pts);
      for (const { r, pts } of all) {
        if (r.c === 'hw') continue;
        for (const p of [pts[0], pts[pts.length - 1]]) {
          if (!hws.some(L => L.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 2.5))) continue;
          const ring = []; for (let a = 0; a <= 20; a++) ring.push(new T3.Vector3(p.x + Math.cos(a / 10 * PI) * 1.3, p.y, p.z + Math.sin(a / 10 * PI) * 1.3));
          strip(ring, .48, 7, .38, 3);
        }
      }
    }
    strip(lineW(RAIL), .5, 5, .42, 1.6, true);
    const rg = new T3.BufferGeometry(); rg.setAttribute('position', new T3.Float32BufferAttribute(rp, 3)); rg.setAttribute('uv', new T3.Float32BufferAttribute(ru, 2)); rg.setIndex(ri);
    add(new T3.Mesh(rg, new T3.MeshBasicMaterial({ map: roadTex(T3), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })));

    /* the buildings of the places (boxes: walls; prisms: roofs; half spheres: the domes), the farmhouses, the bridge, the tunnel */
    const m4 = new T3.Matrix4(), q = new T3.Quaternion(), p3 = new T3.Vector3(), sc = new T3.Vector3(), cl = new T3.Color(), up = new T3.Vector3(0, 1, 0), rnd = rng(11);
    const boxes = [], tops = [], domes = [];
    const WH = [.92, .92, .9], GR = [.62, .64, .66], BL = [.3, .48, .78], NV2 = [.2, .26, .4], RD = [.62, .26, .2], PK = [.86, .32, .66], GL = [.6, .78, .92];
    // [dx, dz, w, h, d, colour, roof]: in world units from the place's pin; roof: a colour (a prism on top) or 0
    const B = {
      koca: [[0, 1.5, 3, 1.8, 2.4, WH, RD]], vrh: [],
      hisa: [[0, 1, 4, 2, 3, WH, RD]],
      stadion: [[0, 4, 14, 2.2, 10, WH, 0]], stolp: [[1.5, 4, 3.6, 13, 3.6, GL, 0], [1.5, 7, 9, 1.2, 4, WH, 0]],
      hala: [[-1, 3, 9, 2.4, 5, WH, 0], [5, 3, 4, 1.6, 4, BL, 0], [-2, 7, 10, .15, 4, GR, 0]],
      postaja: [[-4, 1.5, 10, 2.2, 3, WH, NV2], [4, 2, 12, 1.3, 1.6, BL, 0]],
      tribuna: [[-12, 3, 9, 2.4, 3, BL, 0], [0, 3.2, 12, 3, 3, WH, 0], [12, 3, 9, 2.4, 3, BL, 0]],
      kupola: [[6, 2, 7, 3, 4, PK, 0], [11, 1, 2, 6, 2, WH, 0], [9, 6, 10, .15, 4, GR, 0]],
      arena: [[-1, 4, 11, 3.2, 6, [.86, .84, .95], 0]],
      mesto: [[-5, -1, 4, 5, 4, WH, NV2], [0, -2, 4, 3.5, 4, [.9, .82, .7], RD], [5, -1, 4, 6, 4, WH, NV2], [9, 2, 4, 3, 4, [.86, .86, .8], RD], [-9, 2, 4, 3, 4, WH, RD]],
      letalisce: [],
      sola: [[2, 3, 10, 2.6, 5, WH, BL], [-8, 6, 9, .1, 7, [.4, .42, .44], 0]],
      garaza: [[0, 3, 8, 2.4, 5, [.9, .86, .78], NV2], [-6, 4, 4, 2, 4, WH, RD]],
      policija: [[-1, 4, 10, 3.2, 6, [.86, .9, .96], 0], [-1, 4, 10.4, .6, 6.4, BL, 0], [6, 8, 5, .1, 5, GR, 0]],
      klub: [[0, 3, 9, 2.6, 6, WH, 0], [-7, 3, 5, 2, 5, GR, 0]],
      salon: [[0, 4, 16, 2.4, 8, WH, 0], [0, 4, 16.4, .4, 8.4, [.2, .55, .5], 0], [0, 11, 16, .1, 6, GR, 0]],
      skladisce: [[0, 9.5, 24, .1, 7.5, [.47, .48, .52], 0], [-3, 3.5, 13, 3.2, 6, [.86, .87, .89], [.6, .63, .67]], [-3, 3.5, 13.3, .3, 6.3, [.7, .72, .75], 0, 2.9],
        [-8, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3], [-5.5, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3], [-3, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3], [-.5, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3], [2, 6.55, 1.7, 1.9, .12, [.42, .5, .64], 0, .3],
        [7, 4, 4.4, 2.4, 4, WH, 0], [7, 4, 4.6, .3, 4.2, [.6, .62, .66], 0, 2.4], [-8, 8.6, 1.15, 1.5, 3.4, WH, 0, .45], [-8, 10.9, 1.15, 1.3, 1, [.92, .56, .2], 0, .2], [-5.5, 8.6, 1.15, 1.5, 3.4, WH, 0, .45], [-5.5, 10.9, 1.15, 1.3, 1, BL, 0, .2],
        [-.5, 8.6, 1.15, 1.5, 3.4, [.86, .88, .9], 0, .45], [-.5, 10.9, 1.15, 1.3, 1, RD, 0, .2], [5.5, 11.6, 3.6, 1.5, 1.15, WH, 0, .45], [8, 11.6, 1, 1.3, 1.15, [.2, .62, .56], 0, .2],
        [10, 8, 2.6, 1.1, 1.1, [.86, .42, .26], 0], [10, 9.3, 2.6, 1.1, 1.1, BL, 0], [10, 8.6, 2.6, 1.1, 1.1, [.3, .62, .5], 0, 1.1], [-11.9, 9.5, .12, .8, 7.5, GR, 0], [0, 5.8, 24, .8, .12, GR, 0]],
    };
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
    if (window.AtlasElementi) { dio = AtlasElementi.build(T3, PLACES, H, opt || { v: 2 }); add(dio.mesh); for (const id in dio.top) at(id).top = dio.top[id]; }
    const tk = at('truck'), onDio = (u, v) => { if (!dio) return false; const w = toWorld(u, v); if (Math.abs(w[0] - tk.x) < 15 && Math.abs(w[2] - tk.z - 7) < 9) return true; for (const id in dio.info) { const i = dio.info[id]; if (Math.abs(w[0] - i.x) < i.w / 2 + 2.5 && Math.abs(w[2] - i.z) < i.d / 2 + 2.5) return true; } return false; };
    { const p = W3(1230, 765); domes.push([p.x, p.y, p.z, 4.4, .1, [.86, .87, .85]], [p.x, p.y + .05, p.z, 2.5, .22, [.3, .6, .9]]); boxes.push([p.x, p.y, p.z, .3, 1.3, .3, WH]); }   // (the street race's round square and its fountain, as the plan)
    { const a = W3(1314, 807), b = W3(1373, 775), L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, ang = Math.atan2(-uz, ux);   // (the street race: the road's own kerbs, the cars, the start's gantry)
      const S = (t, n, w, h, d, c, lift) => { const x = a.x + ux * t * L - uz * n, z = a.z + uz * t * L + ux * n; boxes.push([x, H(x, z) + (lift || 0), z, w, h, d, c, ang]); };
      for (let i = 0; i < 12; i++) for (const n of [-1.22, 1.22]) S((i + .5) / 12, n, L / 12, .16, .22, i % 2 ? WH : RD);
      for (const [t, n, c] of [[.16, -.45, BL], [.4, .45, [.92, .56, .2]], [.66, -.45, WH], [.88, .4, [.2, .62, .56]]]) { S(t, n, 1.35, .28, .62, c, .1); S(t - .012, n, .7, .22, .54, GL, .38); }
      for (const n of [-1.3, 1.3]) S(.52, n, .14, 1.7, .14, GR); S(.52, 0, .16, .26, 2.7, RD, 1.7);
    }
    { const a = W3(1495, 812), b = W3(1770, 722), cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, L = Math.hypot(b.x - a.x, b.z - a.z), ang = Math.atan2(-(b.z - a.z), b.x - a.x);   // (the airfield as the plan: the runway, a short link, the helipad with a helicopter)
      const ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, y0 = Math.max(a.y, b.y), N = proj(cx - uz * 5, cz + ux * 5)[1] < proj(cx, cz)[1] ? 1 : -1, nx = -uz * N, nz = ux * N, RW = [.36, .37, .4], LN = [.93, .93, .9];
      const R = (t, n, w, h, d, c, lift, land) => { const x = cx + ux * t + nx * n, z = cz + uz * t + nz * n; boxes.push([x, (land ? H(x, z) : y0) + (lift || 0), z, w, h, d, c, ang]); return [x, (land ? H(x, z) : y0) + (lift || 0) + h, z]; };
      R(0, 0, L, .3, 4.4, RW, -.1);
      for (let i = -4; i <= 4; i++) R(i * L * .085, 0, L * .045, .34, .22, LN, -.1);
      for (const e of [-1, 1]) { for (let i = 0; i < 6; i++) R(e * L * .455, (i - 2.5) * .62, 2.2, .34, .3, LN, -.1); R(0, e * 2, L * .97, .34, .1, LN, -.1); }
      R(-L * .23, 4.6, 2, .3, 5, RW, -.1); for (let i = 0; i < 4; i++) R(-L * .23 + (i - 1.5) * .42, 3, .16, .34, 1.3, LN, -.1);
      R(-L * .08, 7.5, 7, 2.6, 4.5, [.86, .87, .89], -.1, 1); tops.push([...R(-L * .08, 7.5, .01, 0, .01, WH, 2.4, 1)].slice(0, 3).concat([7, 4.5, [.6, .63, .67], ang]));   // (the hangar)
      R(L * .08, 6.5, 1.3, 5.2, 1.3, WH, -.1, 1); R(L * .08, 6.5, 2.2, 1.1, 2.2, GL, 5.1, 1); R(L * .08, 6.5, 2.5, .2, 2.5, WH, 6.2, 1);   // (the control tower)
      const hp = W3(1767, 755), HB = [.84, .86, .9]; domes.push([hp.x, hp.y, hp.z, 2.1, .1, [.9, .9, .88]]);
      for (const [dx, lf, w, h, d, c] of [[0, .3, 1.3, .55, .6, HB], [.35, .42, .5, .36, .5, GL], [-1.05, .5, 1.1, .16, .16, HB], [-1.6, .5, .16, .5, .1, [.86, .3, .26]], [0, .92, 2.6, .05, .16, GR], [0, .93, .16, .05, 2.6, GR], [0, .12, 1.2, .06, .9, GR]]) boxes.push([hp.x + ux * dx, hp.y + lf, hp.z + uz * dx, w, h, d, c, ang]);
    }
    for (const { r, pts } of all) {   // (the guardrails: the mountain roads' valley side, a pale low rail)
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
    { const a = flat(578, 428), b = flat(578, 478); boxes.push([a[0], .2, (a[1] + b[1]) / 2, 1, 1.5, b[1] - a[1], [.8, .8, .77]]); boxes.push([a[0] + .9, .2, (a[1] + b[1]) / 2, .8, .7, (b[1] - a[1]) * .5, [.72, .72, .7]]); }   // (the lake's dam)
    { const p = W3(652, 744); boxes.push([p.x, p.y - .5, p.z, 3.8, 3, 1.2, [.74, .74, .72]]); boxes.push([p.x, p.y - .5, p.z + .08, 2.4, 2.1, 1.2, [.3, .32, .37]]); domes.push([p.x, p.y - .6, p.z - 3.3, 3.5, 2.7, [.36, .5, .27]]); }   // (the tunnel's portal in its mound)
    for (let t = 0, n = 0; n < 32 && t < 1500; t++) {   // (the farmhouses)
      const u = lerp(0, 1900, rnd()), v = lerp(380, 1060, rnd()), L = landH(u, v);
      if (L.s > -20 || L.m > .3 || L.e < 1.35 || segD(u, v, RIVER) < 30 || onDio(u, v) || PLACES.some(p => Math.hypot(p.u - u, (p.v - v) * 1.6) < 110)) continue;
      const w = toWorld(u, v); boxes.push([w[0], w[1], w[2], 2.3, 1.4, 1.8, [.88, .85, .78], rnd() * 3, 1]); tops.push([w[0], w[1] + 1.4, w[2], 2.3, 1.8, rnd() < .7 ? [.68, .33, .25] : [.5, .36, .28], boxes[boxes.length - 1][7]]); n++;
    }
    const bx = new T3.BoxGeometry(1, 1, 1); bx.translate(0, .5, 0);
    bx.setAttribute('aWin', new T3.InstancedBufferAttribute(new Float32Array(boxes.map(b => b[8] ? 1 : 0)), 1));   // (the farmhouses' windows: painted on their walls in the shader, no more vertices)
    const wm = lam({ color: 0xffffff });
    wm.onBeforeCompile = (sh) => {
      sh.vertexShader = 'attribute float aWin;\nvarying vec3 vWin;\nvarying vec2 vWinUv;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWin = vec3(aWin, abs(normal.y), abs(normal.z)); vWinUv = uv;');
      sh.fragmentShader = 'varying vec3 vWin;\nvarying vec2 vWinUv;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
        if (vWin.x > .5 && vWin.y < .5) { float nw = vWin.z > .5 ? 2. : 1., c = fract(vWinUv.x * nw); float wn = step(.3, c) * step(c, .7) * step(.5, vWinUv.y) * step(vWinUv.y, .74); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.2, .24, .3), wn); }`);
    };
    const walls = new T3.InstancedMesh(bx, wm, boxes.length); walls.frustumCulled = false;
    boxes.forEach(([x, y, z, w, h, d, c, a], i) => { walls.setMatrixAt(i, m4.compose(p3.set(x, y - .3, z), q.setFromAxisAngle(up, a || 0), sc.set(w, h + .3, d))); walls.setColorAt(i, cl.setRGB(c[0], c[1], c[2])); });
    add(walls, boxes.length);
    const pr = new T3.CylinderGeometry(.5, .5, 1, 3, 1); pr.rotateZ(PI / 2); pr.rotateX(PI / 2); pr.rotateY(PI / 2); pr.scale(1, .6, 1.15); pr.translate(0, .25, 0);
    const roofs = new T3.InstancedMesh(pr, lam({ color: 0xffffff }), tops.length); roofs.frustumCulled = false;
    tops.forEach(([x, y, z, w, d, c, a], i) => { roofs.setMatrixAt(i, m4.compose(p3.set(x, y, z), q.setFromAxisAngle(up, (typeof a === 'number' ? a : 0)), sc.set(w * 1.06, Math.min(w, d) * .55, d * 1.06))); roofs.setColorAt(i, cl.setRGB(c[0], c[1], c[2])); });
    add(roofs, tops.length);
    const hs = new T3.SphereGeometry(1, 10, 4, 0, PI * 2, 0, PI / 2);
    const dm = new T3.InstancedMesh(hs, lam({ color: 0xffffff }), domes.length); dm.frustumCulled = false;
    domes.forEach(([x, y, z, r, h, c], i) => { dm.setMatrixAt(i, m4.compose(p3.set(x, y, z), q.identity(), sc.set(r, h, r))); dm.setColorAt(i, cl.setRGB(c[0], c[1], c[2])); });
    add(dm, domes.length);

    /* the trees: round ones in groups on the plain, pines on the mountains' edges */
    const rg2 = new T3.SphereGeometry(1, 6, 4); rg2.translate(0, 1, 0);
    const NR = 820, round = new T3.InstancedMesh(rg2, lam({ color: 0xffffff }), NR); round.frustumCulled = false;
    const free = (u, v) => { const L = landH(u, v); if (onDio(u, v)) return null; return L.s < -8 && L.lk < .01 && L.r < .01 && segD(u, v, RIVER) > 16 && !PLACES.some(p => Math.abs(p.u - u) < 70 && Math.abs(p.v - v + -30) < 50) && !ROADS.some(r => segD(u, v, r.p) < 14) && segD(u, v, LOOP.concat([LOOP[0]])) > 18 ? L : null; };
    let n = 0;
    const tree = (u, v, big) => {
      if (n >= NR || !free(u, v)) return;
      const w = toWorld(u, v), s = lerp(1.1, 1.8, rnd()) * (big || 1);
      round.setMatrixAt(n, m4.compose(p3.set(w[0], w[1] - .3, w[2]), q.identity(), sc.set(s, s * 1.05, s)));
      { const k = rnd(), y = rnd() < .18 ? .08 : 0; round.setColorAt(n, cl.setRGB(lerp(.17, .3, k) + y, lerp(.34, .48, k) + y * .6, lerp(.12, .19, k))); } n++;
    };
    for (const [cu, cv, r, k] of WOODS) for (let i = 0, t = 0; i < k * 2.3 && t < k * 9; t++) { const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r; const before = n; tree(cu + Math.cos(a) * d, cv + Math.sin(a) * d * .55); if (n > before) i++; }
    for (let t = 0; n < NR && t < 4000; t++) tree(lerp(-300, 2200, rnd()), lerp(360, 1300, rnd()));
    round.count = n; add(round, n);
    const cg = new T3.ConeGeometry(1, 1, 6, 1, true); cg.translate(0, .5, 0);
    const NP = 940, pines = new T3.InstancedMesh(cg, lam({ color: 0xffffff }), NP); pines.frustumCulled = false;
    let m = 0;
    for (let t = 0; m < NP && t < 12000; t++) {
      const u = lerp(-300, 2200, rnd()), v = lerp(120, 520, rnd()), L = landH(u, v);
      if (L.m < .15 || L.h > 21 || L.r > 0 || L.s > -6 || L.lk > 0 || ROADS.some(r => segD(u, v, r.p) < 10) || PLACES.some(p => Math.hypot(p.u - u, p.v - v) < 30) || onDio(u, v)) continue;
      if (fbm(u * .008 - 4, v * .012 + 9) + L.m * .15 < .37) continue;
      if (bil(f.ob, u, v) > .36) continue;   // (the open rock: bare, the firs in a belt below it, as the plan)
      const w = toWorld(u, v), h = lerp(2.4, 4.2, rnd());
      pines.setMatrixAt(m, m4.compose(p3.set(w[0], w[1] - .3, w[2]), q.setFromAxisAngle(up, rnd() * 6.28), sc.set(h * .36, h, h * .36)));
      pines.setColorAt(m, cl.setRGB(lerp(.09, .14, rnd()), lerp(.18, .25, rnd()), lerp(.16, .21, rnd()))); m++;
    }
    pines.count = m; add(pines, m);
    const fb = flat(-200, 1300), fe = flat(2100, -100);
    return { verts, dio, hAt: H, bounds: { x0: -30, x1: 30, z0: -22, z1: 14 }, far: [fb, fe] };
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

  window.AtlasSvet = { build, PLACES, at, CAM, toWorld, KAT, vrstaProge, kategorija, KRIZISCE };
})();
