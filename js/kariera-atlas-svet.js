/* Career Atlas, the map's world (docs/kariera-atlas.md, PR #1554; O-27-4): a made-up land (no real place) as the plan's picture
   docs/kariera-atlas/zemljevid.webp draws it. Everything is laid out in the plan's pixels (1920 × 1080) and put into the world through the
   map's own camera (CAM: 38° down), so the map's first view is the picture: the mountains at the back (the gravel hill road to the rally's hut,
   the serpentine to the open roads' top, the snowy hairpins on the right), the lake, the river through its gorge to the sea, the two
   highways with their roundabouts and the bridge, the railway, the circuit, the places' buildings, the forests in groups.
   No words in the world: the names are the capsules (js/kariera-atlas-zemljevid.js). window.AtlasSvet = { build(T3, scene), PLACES, at(id),
   CAM, toWorld, KAT, vrstaProge, kategorija, KRIZISCE }; 14 draw calls, ~176 thousand vertices drawn (10 thousand firs in 4 strips near/far, far ones 3-sided; shadows baked into the ground), ~45 thousand
   in the geometries (each once); the places stand on the land (no slabs). x across, z towards the camera, y up */
(function mk() {   // (mk: AtlasSvet.renew builds this file's world anew for the screen as it is now, the phone turned: js/kariera-atlas-zemljevid.js flip)
  'use strict';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), lerp = (a, b, t) => a + (b - a) * t;
  const step = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function hash(i, j) { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function crown(u, v) {   // (the forests' crowns in the ground's picture: 1 at a crown's top, 0 between the trees)
    const x = u / (NV2 ? 30 : 7.5), y = v / (NV2 ? 4.5 : 6), ix = Math.floor(x), iy = Math.floor(y); let best = 9;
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
  /* proposal n2 for the upright phone (?atlas-pokoncno=n2, 16. 12.): the same plan laid deeper: the plan camera KD times farther and
     KD times narrower, so the world's places stand KD times farther apart in depth, as far apart across as before; the buildings, the trees
     and the heights keep their size. Without the parameter (and lying) nothing changes */
  const KN = typeof location === 'object' && typeof innerWidth === 'number' && innerWidth < innerHeight && ((v) => /^n[23]$/.test(v) && v)((/[?&]atlas-pokoncno=(\w+)/.exec(location.search || '') || [0, 'n3'])[1]), KD = KN === 'n2' ? 3 : 1;
  /* proposal n3 (16. 12.): the camera exactly the upright one (the landscape view's position, pitch and direction, the fov of an upright screen);
     the plan laid into the world as that camera sees it, a little wider than the screen: the places, the roads and the hill stand upright */
  /* (16. 12. odl. kariera-narava-C: n3 by default ?atlas-narava=3: the grain four times finer down the screen, the rows' knots even, the forests wider; =0 the earlier, =1, =2 the steps between)
     proposal ?atlas-narava=1 (n3 only, 16. 12.): the nature behind reshaped for the upright screen: the water away from every building (the river
     out of the mountains bends east above the places' rows into the sea at the right edge; the sea only beyond the right column), one even
     ridge of peaks along the top, the open roads' massif smaller and smooth; the steep faces' grain as ?atlas-hrib=1. Not the default */
  const NV = KN === 'n3' ? +((/[?&]atlas-narava=(\d)/.exec(location.search || '') || [0, 3])[1]) : 0, NAR = NV >= 1, VQ = NV >= 2 ? 4 : 1, NV2 = NV >= 2, NV3 = NV >= 3;
  const N3D = 1.3;   /* (n3, 16. 12. pop.: the plan only a tenth wider than the screen, so the places at its edges stand whole in the picture) */
  const N3FOV = 2 * Math.atan(Math.tan(19 * Math.PI / 180) * 1.5) * 180 / Math.PI, N3AS = KN === 'n3' ? innerWidth / innerHeight / N3D : 0;
  const N3HK = .3, NQ = KN === 'n3' ? (NV2 ? 1 : 1.6) : 1;   /* (n3: the land narrower across; N3HK its heights lower as much, NQ its picture's grain as round as the landscape's) */
  /* (n3, 16. 12. pop.: the plan's rows laid onto the screen unevenly, by these knots [the plan's v, the screen's v]: the band of the mountains
     (above the rally's row) and the slopes under it pressed together, the rows of the places drawn out down to the bottom, so the places fill
     the screen evenly from the head to the bottom edge) */
  /* (NAR, 16. 12.: the mountains a narrower band at the top, every row of the places at an even step down to the bottom edge) */
  const N3KN = [[-600, -300], [185, 135], [355, 244], [409, 367], [530, 473], [584, 570], [665, 679], [770, 788], [872, 896], [918, 1005], [1800, 2150]];
  const N3K = KN === 'n3' ? (NV >= 3 ? [[-600, -300], [185, 190], [355, 292], [409, 394], [530, 496], [584, 598], [665, 699], [770, 801], [872, 903], [918, 1005], [1800, 2150]] : NAR ? N3KN : [[-600, -340], [185, 150], [355, 255], [918, 1000], [1800, 2170]]) : null;
  const pwl = (a, b) => (x) => { if (!N3K) return x; let i = 0; while (i < N3K.length - 2 && x > N3K[i + 1][a]) i++; const p = N3K[i], q = N3K[i + 1]; return p[b] + (x - p[a]) * (q[b] - p[b]) / (q[a] - p[a]); };
  const n3v = pwl(0, 1), n3i = pwl(1, 0), UO = N3K ? .875 : 1;   // (UO: n3's plan a little to the right, its places in the screen's middle)
  const CAM = { pitch: 38, dist: 200 * KD, fov: KN === 'n3' ? N3FOV : 38, w: 1920, h: 1080, kd: KD, n3: KN === 'n3' };
  const PI = Math.PI, th = CAM.pitch * PI / 180, SN = Math.sin(th), CS = Math.cos(th), CY = CAM.dist * SN, CZ = CAM.dist * CS, TY = Math.tan(CAM.fov / 2 * PI / 180), AS = N3AS || CAM.w / CAM.h / KD;
  function dirOf(u, v) { const X = (u / 960 - UO) * TY * AS, Y = (1 - n3v(v) / 540) * TY; return [X, Y * CS - SN, -Y * SN - CS]; }
  function flat(u, v) { const d = dirOf(u, v), t = -CY / d[1]; return [t * d[0], CZ + t * d[2]]; }   // (the ground plane y = 0)
  const TL = Math.tan(19 * PI / 180), flatL = !N3AS ? flat : (u, v) => { const X = (u / 960 - 1) * TL * CAM.w / CAM.h, Y = (1 - v / 540) * TL, dy = Y * CS - SN, t = -CY / dy; return [t * X, CZ + t * (-Y * SN - CS)]; };   // (n3: the ground's light and slopes as in the landscape world, so the hills stay dark with snow on their tops only)
  function proj(x, z) { const ry = -CY, rz = z - CZ, cy = ry * CS - rz * SN, cz = -ry * SN - rz * CS; return [(x / (cz * TY * AS) + UO) * 960, n3i((1 - cy / (cz * TY)) * 540)]; }

  /* ---- the land, in the plan's pixels of its footprint (the ground plane) ---- */
  const RIVER = NAR ? [[1060, -200], [1050, 120], [1030, 240], [1005, 330], [1015, 405], [1070, 462], [1250, 486], [1500, 492], [1720, 500], [1880, 545], [1990, 590], [2150, 610]] : [[1060, -200], [1050, 120], [1030, 240], [985, 330], [962, 430], [950, 500], [935, 560], [905, 620], [915, 680], [985, 740], [1080, 790], [1190, 835], [1260, 890], [1310, 960], [1340, 1060]];
  const SEA = NAR ? [[2600, 430], [2140, 450], [2040, 540], [2050, 630], [2085, 710], [1910, 790], [1630, 822], [1430, 880], [1335, 960], [1300, 1100], [1300, 1500], [2600, 1500]] : [[2600, 515], [1680, 548], [1610, 600], [1640, 660], [1790, 712], [1890, 780], [1830, 850], [1650, 905], [1450, 962], [1350, 1030], [1320, 1500], [2600, 1500]];
  const LAKE = { u: 425, v: 455, ru: 122, rv: 26 };
  const PEAKS = NAR ? [[-300, 110, 230, 70, 17], [40, 70, 230, 70, 21], [380, 100, 210, 60, 15], [760, 60, 220, 70, 19], [1290, 290, 250, 100, 14], [1250, 215, 150, 60, 8], [1660, 70, 230, 70, 18], [2000, 110, 230, 70, 20], [2330, 80, 220, 70, 16]] : [[1290, 305, 320, 128, 20], [1250, 215, 150, 60, 8], [1640, 285, 185, 118, 18], [1690, 150, 160, 70, 12], [1990, 330, 200, 90, 15], [300, 290, 300, 90, 20], [40, 190, 220, 80, 14], [690, 300, 150, 80, 17], [900, 300, 110, 70, 18]];
  const MASS = NAR ? [1250, 330, 250, 105, 6] : [1240, 360, 330, 140, 13];   // (the open roads' massif, 16. 12.: a broad hill of rock with a level, snowy top, as the plan: its footprint's centre, its half widths, its height)
  function mass(u, v) { return Math.hypot((u - MASS[0]) / MASS[2], (v - MASS[1]) / MASS[3]) + (fbm(u * .018 + 4, v * VQ * .027 - 6) - .5) * .3; }   // (0 at the top, 1 at the foot; a little uneven)
  const HORN = [1692, 352, 46, 110, 30, NAR ? 6 : 12];   // (the pointed peak beside the snow hut: the footprint's centre, its half widths to the left and to the right and its half depth, its height over the massif)
  function horn(u, v) { const du = (u - HORN[0]) / (u < HORN[0] ? HORN[2] : HORN[3]), dv = (v - HORN[1]) / HORN[4], a = Math.abs(du * .82 + dv * .57), b = Math.abs(dv * .82 - du * .57); return [a + b + (fbm(u * .03 + 8, v * VQ * .04 - 3) - .5) * .22, Math.min(a, b)]; }   // (the distance from the top, 1 at the foot; the distance from the nearest of the four ridges)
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
  const MTN = NAR ? (v) => step(380, 90, v) : (v) => step(470, 235, v);   // (NAR: the slopes under the ridge low and green down to the places)
  let TERR = null;
  function terraces() { if (!TERR) { TERR = []; TERR = PLACES.filter(p => !/koca|vrh/.test(p.k)).map(p => p.id === 'trophies' ? { u: p.u, v: 377, h: 7, ru: 75, rv: 34 } : { u: p.u, v: p.v + 35, h: landH(p.u, p.v + 35, true).h, ru: 112, rv: 78 }); } return TERR; }
  function landH(u, v, raw) {   // (the height at a footprint pixel and what it is: m mountain, r river, s sea, lk lake; dr, e: the distances)
    const m = MTN(v), back = step(175, -70, v), n = fbm(u * .006, v * VQ * .011), r = fbm(u * .0045 + 3, v * VQ * .008 - 1), rg = 1 - Math.abs(2 * fbm(u * .011 + 5, v * VQ * .016 + 2) - 1), fr = 1 - Math.abs(2 * fbm(u * .0085 + 3, v * VQ * .013 - 4) - 1);   // (fr: the far ranges' sharp ridges)
    let h = .6 + (n - .5) * 1.2 + 6 * Math.exp(-(((u - 610) / 120) ** 2 + ((v - 690) / 60) ** 2)), hm = 0;   // (the low hill with the tunnel)
    for (const [pu, pv, ru, rv, a] of PEAKS) hm += a * Math.exp(-(((u - pu) / ru) ** 2 + ((v - pv) / rv) ** 2));
    h += m * (4 + 10 * r) + hm * (.6 + .46 * rg) + m * 8 * (rg - .5) + m * 2.5 * (.5 - Math.abs(2 * fbm(u * .024 - 2, v * VQ * .034 + 6) - 1)) + back * (16 + 30 * fbm(u * .004 - 7, v * VQ * .004)) + step(0, -380, v) * 60 + step(205, 90, v) * (26 * fr * fr - 5);   // (high massifs with ridges)
    if (!raw) for (const t of terraces()) { const d = Math.hypot((u - t.u) / t.ru, (v - t.v) / t.rv); if (d < 1.7) h = lerp(t.h, h, step(1, 1.7, d)); }   // (a level terrace under a place)
    const dr = segD(u, v, RIVER); h = lerp(.3, h, step(22, (60 + 40 * step(.05, .5, m)) * (N3AS ? 1.8 : 1), dr));   // (the river's bed: flat; a valley through the mountains)
    const e = Math.hypot((u - LAKE.u) / LAKE.ru, (v - LAKE.v) / LAKE.rv) + (fbm(u * .017 + 11, v * VQ * .03 + 2) - .5) * .42; h = lerp(.2, h, step(.95, 1.5, e));
    h += 8 * Math.exp(-(((u - 1300) / 150) ** 2 + ((v - 125) / 40) ** 2)) * (1 - step(150, 168, v));   // (the open roads' top: a peak behind the hut, as the plan; the hut and its car park stay on their flat)
    { const d = mass(u, v); if (d < 1) { const t = 1 - d * d; h += MASS[4] * Math.pow(Math.min(1, t * 1.7), 1.25) * (1 + .3 * (rg - .5)); } }   // (the massif: steep faces, a level top)
    { // (the plan's pointed peak beside the snow hut, 16. 12.: a pyramid with four ridges, a little uneven; right of the hut and its road)
      const [d, rd] = horn(u, v); if (d < 1) h += HORN[5] * Math.pow(1 - d, 1.15) * (1 + .5 * Math.max(0, 1 - 9 * rd) * d);   // (the ridges stand out of the faces lower down)
    }
    const s = seaD(u, v) + (fbm(u * .013 + 1, v * VQ * .013 + 4) - .5) * 44; h = lerp(h, -.1, step(-40, 4, s));   // (the coast: bays and headlands)
    return { h, m, r: 1 - step(12, 18, dr), s, lk: 1 - step(.92, 1.08, e), e, dr, n };
  }
  /* the land's fields on a grid of the plan's pixels (built once): the height, the sun's light with the mountains' shadows, the masks.
     H, the ground's mesh and its picture (groundTex) all read this grid */
  const U0 = -560, U1 = 2480, V0 = KN === 'n3' ? -200 : -420, V1 = 1400, GU = 304, GV = 228, SUN = [-.78, .5, .37];
  let F = null, TEX = null, TEX0 = null, MG = null;   // (TEX0: the ground's picture before the shadows, bake)
  // the ground mesh's own rows (the plan's pixels: the mountains' closer) and its height at a footprint pixel
  const MNU = 168, VS = []; for (let v = V0; v < 60; v += 32) VS.push(v); const VN0 = VS.length; for (let v = 60; v < 500; v += 8) VS.push(v); for (let v = 500; v <= V1; v += 50) VS.push(v);
  function meshH(u, v) {
    const c = MNU + 1, nv = VS.length - 1;
    if (!MG) { const f = fields(); MG = new Float32Array(c * (nv + 1)); for (let j = 0; j <= nv; j++) for (let i = 0; i < c; i++) MG[j * c + i] = bil(f.h, lerp(U0, U1, i / MNU), VS[j]); }
    const xx = clamp((u - U0) / (U1 - U0) * MNU, 0, MNU - .001), i = xx | 0, fx = xx - i, j = clamp(v < 60 ? Math.floor((v - V0) / 32) : v < 500 ? VN0 + Math.floor((v - 60) / 8) : VN0 + 55 + Math.floor((v - 500) / 50), 0, nv - 1);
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
    const W = GU + 1, n = W * (GV + 1), A = () => new Float32Array(n), h = A(), sh = A(), sl = A(), sd = A(), lk = A(), rd = A(), mm = A(), fo = A(), sb = A(), ob = A(), wd = A(), fx = A(), fz = A(), ex = A(), ez = A(), cs = A();
    for (let j = 0, k = 0; j <= GV; j++) for (let i = 0; i <= GU; i++, k++) {
      const u = lerp(U0, U1, i / GU), v = lerp(V0, V1, j / GV), L = landH(u, v), f = flatL(u, v);
      h[k] = L.h; sd[k] = L.s; lk[k] = L.e; rd[k] = L.dr; mm[k] = L.m; fx[k] = f[0]; fz[k] = f[1];
      fo[k] = fbm(u * .008 - 4, v * .012 + 9); sb[k] = Math.exp(-(((u - 1670) / 230) ** 2 + ((v - 215) / 150) ** 2));   // (the snow lower on the right massif, as the plan)
      ob[k] = Math.max(Math.exp(-(((u - 1290) / 310) ** 2 + ((v - 385) / 135) ** 2)), .62 * Math.exp(-(((u - 1730) / 190) ** 2 + ((v - 345) / 95) ** 2)));   // (the open roads' massif: grass and rock, the firs below)
      for (const [cu, cv, cr] of WOODS.concat(FLOOR)) wd[k] = Math.max(wd[k], 1 - Math.hypot((u - cu) / (NV2 ? 2.2 : 1), (v - cv) / .55) / (cr * 1.15));   // (the forests' floor)
    }
    F = { h, sh, sl, sd, lk, rd, mm, fo, sb, ob, wd, ex, ez, cs };
    for (let j = 0, k = 0; j <= GV; j++) for (let i = 0; i <= GU; i++, k++) {   // (the light: the slope to the sun, a ray to the sun for the shadow)
      const a = k - (i > 0 ? 1 : 0), b = k + (i < GU ? 1 : 0), c = k - (j > 0 ? W : 0), d = k + (j < GV ? W : 0);
      const ax = fx[b] - fx[a], ay = h[b] - h[a], az = fz[b] - fz[a], bx = fx[d] - fx[c], by = h[d] - h[c], bz = fz[d] - fz[c];
      let nx = by * az - bz * ay, ny = bz * ax - bx * az, nz = bx * ay - by * ax; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      let lit = Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]);
      let c1 = 1; if (j > 20) for (let t = 3, st = 3; t < 140; t += st, st *= 1.12) { const yy = h[k] + SUN[1] * t; if (yy > 115) break; if (H(fx[k] + SUN[0] * t, fz[k] + SUN[2] * t) > yy + .5) { c1 = .76; break; } }
      lit *= c1; cs[k] = c1;   // (cs: the mountains' cast shadow alone, for the picture's finer light)
      sh[k] = lit; sl[k] = 1 - ny; ex[k] = nx; ez[k] = nz;
    }
    if (N3AS) { F.h0 = h; F.h = h.map(x => x * N3HK); }   // (n3: the land narrower across than the landscape's, the heights lower as much: the slopes as steep as there, no smeared faces; h0, the landscape's heights, for the cover)
    return F;
  }
  /* what covers a mountain's ground at a footprint pixel (the ground's picture and the firs read the same): fa the fir forest (up to the
     tree line, lower on the open roads' massif), al alpine grass above it, ra rock (the steep faces, the high ground), sa snow (the tops only) */
  function cover(u, v, h, sl, m, ob, sb, vq = v) {
    const a = vnoise(u * NQ * .03 + 5, vq * VQ * .04 - 2), c = vnoise(u * NQ * .009 - 1, vq * VQ * .012 + 6), far = step(215, 120, v), mt = step(.06, .3, m);
    const lf = (1 - step(.05, .4, ob)) * (1 - step(.25, .7, sb)), tg = lf ? (vnoise(u * NQ * .017 + 2, vq * VQ * .026 - 5) - .5) * 15 + (1 - Math.abs(2 * vnoise(u * NQ * .05 - 3, vq * VQ * .07 + 8) - 1)) * 5 : 0;   // (lf: the dark ranges on the left and at the back, as the plan: rock from low down, the firs in tongues up the hollows)
    const tl = 27 + (c - .5) * 9 - ob * 13 + far * (40 - 22 * lf) - lf * (7 - tg), hh = h + (a - .5) * 3, steep = step(.5 - .1 * lf, .68 - .12 * lf, sl + (a - .5) * .1), top = step(tl - 2, tl + 2, hh);
    const sn = 29.5 + (N3AS ? 3.5 * ob : 0) + (c - .5) * 8 - sb * 6.5 - far * 5 - ob * 1 + lf * 1.5, hd = horn(u, v)[0], sa = Math.max(mt * step(sn - 1.5, sn + 3, h) * (1 - .8 * step(.46, .7, sl)), step(1, .7, hd) * (1 - .7 * step(.5, .62, a) * step(.72, .9, sl)));   // (the pointed peak: snow on its faces too, bare rock only in patches on the steepest)
    const lo = step(.3, .5, ob) * step(472, 440, v + (a - .5) * 26);   // (the open roads' lower slope: a dark fir forest down to the valley's floor, as the plan, 16. 12.)
    const md = mass(u, v) + (a - .5) * .28, rk = step(.9, .7, md), ms = N3AS ? 0 : rk * step(.4, .24, md + (c - .5) * .3), gp = rk * (1 - ms) * step(.5, .66, vnoise(u * NQ * .04 + 7, vq * VQ * .055 - 3) * .8 + a * .2);   // (gp: grass in patches on its rock; the open roads' massif, 16. 12.: grey rock from its forest up, snow on its level top, as the plan)
    return { fa: Math.max(mt, lo) * (1 - top) * (1 - steep) * (1 - rk), al: Math.max(mt * top * (1 - steep) * (1 - .8 * lf) * (1 - rk), gp), ra: Math.max(rk * (1 - ms) * (1 - gp), mt * clamp(Math.max(steep, top * Math.max(.8 * lf, step(tl + 3, tl + 11, hh) * .75)), 0, 1) * (1 - rk)), sa: Math.max(sa * (1 - rk), ms), rk, lf , hk: step(1, .7, hd) };
  }
  // the mountains' folds (the ground's picture): ridges, spurs and grain in the world's metres, 0 .. about 3.4
  const HB = KN === 'n3' && (NAR || !/[?&]atlas-hrib=0/.test(location.search || ''));   // (16. 12. odl. kariera-hrib-privzet: by default in n3; =0 the earlier) (the steep faces' grain up the wall, not down it in streaks)
  function fold(x, z) { const a = 1 - Math.abs(2 * vnoise(x * .085 + 3, z * .11 - 7) - 1), b = 1 - Math.abs(2 * vnoise(x * .21 - 5, z * .26 + 2) - 1); const c = 1 - Math.abs(2 * vnoise(x * .47 + 11, z * .58 - 3) - 1); return a * a * a * 3 + b * b * .55 + c * .12 + vnoise(x * 1.3, z * 1.5) * .04; }
  const scr = (u, v, h) => { const fl = flat(u, v), ry = h - CY, rz = fl[1] - CZ, cy = ry * CS - rz * SN, cz = -ry * SN - rz * CS; return [(fl[0] / (cz * TY * AS) + UO) * 960, n3i((1 - cy / (cz * TY)) * 540)]; };
  // the ground's picture (2048 × 2048 over the grid's pixels): meadows, the mountains' forests, rock, snow, the sea with its beach, the lake; lit
  function groundTex(T3) {
    if (TEX) return TEX;
    const f = fields(), TW = NV2 ? 1024 : 2048, TH = NV2 ? 4096 : 2048, d = new Uint8Array(TW * TH * 4), W = GU + 1, E = window.AtlasElementi, gnd = E && E.gnd;   // (gnd: the plan's palette, js/kariera-atlas-elementi.js)
    let k = 0, w0 = 0, w1 = 0, w2 = 0, w3 = 0, r = 0, g = 0, b = 0;
    const LOTS = (window.AtlasElementi && AtlasElementi.lots ? AtlasElementi.lots() : []).map(l => { const p = at(l.id), w = p.x == null ? toWorld(p.u, p.v) : [p.x, 0, p.z]; return { x: w[0] + l.dx, z: w[2] + l.dz, hw: l.hw, hd: l.hd }; });   // (the places' lawns: no rectangles)
    const B = (A) => A[k] * w0 + A[k + 1] * w1 + A[k + W] * w2 + A[k + W + 1] * w3;
    // the mountain roads as their strips lie, in the plan's pixels: their embankments are painted into the picture (no geometry)
    const MR = ROADS.filter(q => q.c === 'sneg' || (q.c === 'gora' && !goraCesta(T3))).map(q => {
      const c3 = new T3.CatmullRomCurve3(q.p.map(([a, c]) => { const w = toWorld(a, c); return new T3.Vector3(w[0], w[1], w[2]); }), false, 'centripetal');
      const pp = c3.getSpacedPoints(Math.max(2, Math.round(c3.getLength() / 1.4))).map(w => { const fp = proj(w.x, w.z), y = meshH(fp[0], fp[1]) + .14, sp = scr(fp[0], fp[1], y), e = scr(proj(w.x + q.w, w.z)[0], proj(w.x + q.w, w.z)[1], y); return [sp[0], sp[1], Math.abs(e[0] - sp[0])]; });
      let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const a of pp) { u0 = Math.min(u0, a[0]); u1 = Math.max(u1, a[0]); v0 = Math.min(v0, a[1]); v1 = Math.max(v1, a[1]); }
      return { pp, u0: u0 - 16, u1: u1 + 16, v0: v0 - 16, v1: v1 + 16, sn: q.c === 'sneg' };
    });
    const bank = (u, v) => {   // [the distance to a mountain road's edge in the plan's pixels (negative: on it), below it (1) or above (-1), on snow]
      let bd = 99, sd = 0, sn = false;
      for (const R of MR) {
        if (u < R.u0 || u > R.u1 || v < R.v0 || v > R.v1) continue;
        for (let i = 0; i < R.pp.length - 1; i++) {
          const a = R.pp[i], c = R.pp[i + 1], ex = c[0] - a[0], ey = c[1] - a[1], t = clamp(((u - a[0]) * ex + (v - a[1]) * ey) / (ex * ex + ey * ey || 1), 0, 1), px = a[0] + ex * t, py = a[1] + ey * t;
          const dd = Math.hypot(u - px, v - py) - lerp(a[2], c[2], t);
          if (dd < bd) { bd = dd; sd = v > py ? 1 : -1; sn = R.sn; }
        }
      }
      return [bd, sd, sn];
    };
    const mix = (cr, cg, cb, a) => { r += (cr - r) * a; g += (cg - g) * a; b += (cb - b) * a; };
    // the picture is laid over the land from the plan's camera (a texel = a plan pixel as the first view shows it, not its footprint): a face
    // is painted as it is seen, nothing stretches down a steep wall
    const below = (dd, t) => { const x = dd[0] * t, z = CZ + dd[2] * t, q = proj(x, z); return CY + dd[1] * t <= meshH(q[0], q[1]); };
    if (HB && !f.slb) { f.slb = f.sl.map((_, q) => { const i = q % W; let t = 0, n = 0; for (let e = -3; e <= 3; e++) if (i + e >= 0 && i + e < W) { t += f.sl[q + e]; n++; } return t / n; }); }   // (HB: the slope smoothed across, no rock and fir in columns)
    const PZ = HB ? Math.abs(proj(0, CZ + 10)[1] - proj(0, CZ)[1]) / 10 : 0;   // (HB: the plan's pixels in a metre down the land)
    for (let tx = 0; tx < TW; tx++) {
      const u = lerp(U0, U1, (tx + .5) / TW); let tp = 0;
      for (let ty = TH - 1; ty >= 0; ty--) {
        const o = (ty * TW + tx) * 4, v = lerp(V0, V1, (ty + .5) / TH), dd = dirOf(u, v);
        let ta = Math.max(0, tp - 4); while (ta > 0 && below(dd, ta)) ta = Math.max(0, ta - 6);
        let tb = ta + 1.5; while (tb < (N3AS ? 4000 : 1300) && !below(dd, tb)) { ta = tb; tb += 1.5; }
        for (let q = 0; q < 6; q++) { const c = (ta + tb) / 2; if (below(dd, c)) tb = c; else ta = c; }
        tp = tb;
        const wx = dd[0] * tb, wz = CZ + dd[2] * tb, fp = proj(wx, wz), fu = fp[0], fv = fp[1];   // (the land's point this texel shows; its footprint pixel)
        const x = clamp((fu - U0) / (U1 - U0) * GU, 0, GU - .001), i = x | 0, fx = x - i, y = clamp((fv - V0) / (V1 - V0) * GV, 0, GV - .001), j = y | 0, fy = y - j;
        k = j * W + i; w0 = (1 - fx) * (1 - fy); w1 = fx * (1 - fy); w2 = (1 - fx) * fy; w3 = fx * fy;
        const h = B(f.h0 || f.h), s = B(f.sd), m = B(f.mm), sl = B(f.slb || f.sl), sh = B(f.sh);
        const n1 = vnoise(u * NQ * .045, v * VQ * .06), n2 = vnoise(u * NQ * .33, v * VQ * .41), n3 = vnoise(u * NQ * .012 + 9, v * VQ * .016), gr = n3 * .65 + n1 * .35;
        r = lerp(.35, .41, gr); g = lerp(.44, .5, gr); b = lerp(.27, .3, gr); { const t = .94 + .28 * vnoise(u * NQ * .0045 + 3, v * VQ * .007 - 5); r *= t; g *= t; b *= t; }   // (the meadows: muted)
        if (m < .3 && fv > 430 && s < -30) {   // (the fields among the meadows, as the plan: large soft patches, mown pale, a lighter or a darker crop)
          const qx = wx + (vnoise(wx * .06 + 3, wz * .07) - .5) * 11, qz = wz + (vnoise(wx * .07 - 7, wz * .06 + 5) - .5) * 11;   // (the fields' edges bent: no straight grid)
          const crop = (i, j) => hash(i + 40, j - 17) < .52 && vnoise(i * .37 + 2, j * .45 - 3) > .5;   // (the crops in a few groups, most of the valley one meadow: the plan)
          const cx = (qx * .8 + qz * .6) / 13, cz = (qz * .8 - qx * .6) / 8, ix = Math.floor(cx), iz = Math.floor(cz), hh = crop(ix, iz) ? hash(ix + 40, iz - 17) : 1;
          const ex = Math.min(cx - ix, 1 - cx + ix) * 13, ez = Math.min(cz - iz, 1 - cz + iz) * 8, ed = Math.min(ex, ez) + (n1 - .5) * .5, fl = 1 - step(.02, .3, m);
          if (hh < .52) { const a = step(.5, 1.2, ed) * fl * .6, fu = (Math.abs(((cz - iz) * 11) % 1 - .5) - .25) * .09;   // (a crop with its furrows)
            if (hh < .14) mix(.62 + fu, .58 + fu, .41, a); else if (hh < .27) mix(.47 + fu, .55 + fu, .31, a); else if (hh < .4) mix(.27 + fu, .38 + fu, .22, a); else mix(.5 + fu, .46 + fu, .33, a * .8); }
          // (the hedges: a dark, lumpy line between a field and its neighbour, where either is a crop; some with gaps)
          if (ed < .75 && (hh < .52 || crop(ix + (cx - ix > .5 ? 1 : -1), iz) || crop(ix, iz + (cz - iz > .5 ? 1 : -1))) && hash(ix * 3 + 1, iz * 5 + (ex < ez ? 2 : 7)) < .34) {
            const hk = vnoise(wx * 1.7, wz * 1.9); mix(.12 + .06 * hk, .2 + .08 * hk, .11 + .03 * hk, (1 - step(.3, .75, ed + (hk - .5) * .5)) * fl * .7); }
        }
        const wd = B(f.wd) - .1 + (n1 - .5) * .3, cn = wd > 0 || m > .02 ? vnoise(u * NQ * .13, v * VQ * .17) * .35 + crown(u, v) * .85 : 0; if (wd > 0) { const c0 = crown(u, v), lt = clamp(.5 + (c0 - crown(u + 2.2, v + 1.8)) * 1.6, 0, 1), q = c0 * (.35 + .65 * lt) + vnoise(u * NQ * .13, v * VQ * .17) * .12; mix(.11 + .1 * q, .18 + .15 * q, .12 + .07 * q, step(0, .22, wd) * .95); }   // (the forests' floor: dark, the crowns)
        if (LOTS.length && fv > 300 && fv < 1100) {   // (a place's lot: a mown lawn with a soft, uneven edge, into the meadow or the wood)
          const w = [wx, wz]; let dl = 9;
          for (const l of LOTS) { const ax = Math.abs(w[0] - l.x) - l.hw, az = Math.abs(w[1] - l.z) - l.hd; if (ax < 3 && az < 3) dl = Math.min(dl, Math.max(ax, az)); }
          if (dl < 3) mix(.31 + .04 * n2, .41 + .04 * n2, .23, 1 - step(.2, 1.9, dl + (n1 - .5) * 1.4));
        }
        let sa = 0, lt = sh;
        { const wo = B(f.ob); if (wo > .02) { const a = .5 * Math.min(1, wo * 2), l = (r + g + b) / 3; r = lerp(r, l * .84, a); g = lerp(g, l * .93, a); b = lerp(b, l * .9, a); } }   // (the open roads' foot: a meadow darker and cooler than the valley's, green as the plan's)
        if (m > .02) {   // (the mountains, as the plan: folded pale rock with a lit and a shaded side, firs on the lower slopes, alpine grass, clean snow on the tops' flats)
          const zq = HB ? wz - h : wz, c = cover(fu, fv, h, sl, m, B(f.ob), B(f.sb), HB ? fv - h * PZ : fv), st = vnoise(u * NQ * .05, v * VQ * .07) * .6 + n2 * .4, fc = .74 + .5 * cn, mt = step(.04, .3, m);
          // the folds: a relief finer than the land's grid, in the world's metres (ridges some 10 across, spurs, grain); its slope turns the
          // land's normal, so a fold has a side to the sun and a side in the shade, as the plan's rock
          const d0 = fold(wx, zq), gx = (fold(wx + .45, zq) - d0) / .45, gz = (fold(wx, zq + .45) - d0) / .45, kd = mt * (2.1 + 1.5 * c.ra + .7 * c.al - 1.4 * c.fa + 1.3 * c.lf * c.ra);
          let nx = B(f.ex) - gx * kd, ny = 1 - sl, nz = B(f.ez) - gz * kd; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
          lt = lerp(sh, Math.max(0, nx * SUN[0] + ny * SUN[1] + nz * SUN[2]) * B(f.cs), mt);
          const stp = step(.4, .66, 1 - ny), cr = Math.min(1, c.ra + stp * (c.al * .8 + c.fa * .25));   // (a fold's steep side: bare rock)
          { const wo = B(f.ob); mix(.44 + .06 * st - .18 * wo, .46 + .05 * st - .13 * wo, .4 + .03 * st - .07 * wo, c.al); }   // (alpine grass: dry and pale; the open roads': a darker grey green, as the plan)
          { const wo = 1 - .34 * B(f.ob); mix(.35 * fc * wo, .405 * fc * wo, .385 * fc * wo, c.fa); }   // (the firs' ground: a lighter, cooler green, as the plan's forest in the haze)
          const rc = (.66 + .58 * d0 / 3.2) * (.94 + .1 * st) * (.93 + .14 * vnoise(wx * .35 + h * 1.9, h * 2.6 + wz * .2));   // (strata: thin bands along the height)
           { const wo = B(f.ob) * (1 - c.rk), dk = c.lf * (1 - c.rk); mix(lerp(lerp(.5 - .16 * wo, .385, dk), N3AS ? .19 : .34, c.rk) * rc, lerp(lerp(.485 - .13 * wo, .395, dk), N3AS ? .205 : .35, c.rk) * rc, lerp(lerp(.455 - .1 * wo, .385, dk), N3AS ? .21 : .365, c.rk) * rc, cr); }   // (the open roads' massif: a darker, cooler grey)   // (the rock: pale, warm grey; the hollows a little darker)
          // the snow: whole on the tops, its edge sharp and uneven, off the steep sides, down the hollows near its line
          const sn = c.sa > .02 ? step(.27, .35, c.sa + (.5 - d0 / 3.2) * .3 + (vnoise(wx * .22 + 4, wz * .27 - 2) - .5) * .12) * (1 - step(.5, .66, 1 - ny) * (1 - .88 * c.hk)) : 0;   // (hk: the pointed peak keeps its snow on the steep faces)
          // (the dark ranges: a little snow, in thin patches on the high ledges and down the gullies)
          const s2 = c.lf > .3 && h > 19 ? c.lf * step(20, 27, h + (st - .5) * 5) * step(.6, .68, vnoise(wx * .1 + 9, wz * .34 - 4) * .7 + (1 - d0 / 3.2) * .3 + .1 * n2) * (1 - step(.42, .6, 1 - ny)) : 0;
          sa = Math.max(sn, s2); mix(1.02, 1.03, 1.05, sa);
        }
        if (MR.length) {   // (a mountain road's embankment, as the plan: a dark bank below the road, a pale cut above it, a thin shadow at its foot)
          const bk = bank(u, v), bd = bk[0] + (n2 - .5) * 2.2;
          if (bd < 17) {
            if (bk[1] > 0) { const a = 1 - step(2, 8, bd), e = bk[2] ? .14 : 0, st = n1; mix(.29 + e + .05 * st, .285 + e + .05 * st, .235 + e + .04 * st, a * (bk[2] ? .92 : .6)); mix(.09, .09, .1, (1 - step(-1, 3.2, bd)) * .8); sa *= 1 - a * .9; }
            else { const a = 1 - step(.5, bk[2] ? 6 : 4, bd); mix(.57 + .05 * n1, .56 + .04 * n1, .49, a * (bk[2] ? .25 : .42)); }   // (the open roads' bank narrower and greyer: the plan's slope is rock and grass, no ochre band)
          }
        }
        { const a = sa * .4, mk = step(.04, .3, m), L = Math.min(1, lt * 1.25);   // (the soft light: the sun's side warm, the shade blue and never black; the meadows as they were)
          const q = (lo, hi, l2, h2) => lerp(lerp(lo + (hi - lo) * lt, l2 + (h2 - l2) * L, mk), 1, a);
          r *= q(.5, 1.22, .64, 1.3); g *= q(.53, 1.2, .69, 1.26); b *= q(.6, 1.14, .8, 1.2); if (sa > 0) { const s2 = sa * (1 - L) * .2; r *= 1 - s2; g *= 1 - s2 * .6; } }
        if (m < .3 && s < -6) {   // (the valley's hills, as the plan: painted relief; a side to the sun warm and yellow-green, a side away dark and cool, wide soft shade)
          const hl = (x, z) => vnoise(x * .021 + 1.3, z * .03 - 4.1) * 1.5 + vnoise(x * .052 - 6, z * .071 + 2.7) * .55 + vnoise(x * .0085 + 7, z * .011 - 3) * 2.2;
          const h0 = hl(wx, wz), li = clamp(.5 + ((hl(wx + 1.5, wz) - h0) * .8 + (hl(wx, wz + 1.5) - h0) * .5) * 8, 0, 1), a = (1 - step(.03, .3, m)) * (1 - step(-22, -6, s));
          const t = li * li * (3 - 2 * li); r *= lerp(1, lerp(.82, 1.56, t), a); g *= lerp(1, lerp(.83, 1.45, t), a); b *= lerp(1, lerp(.8, 1.05, t), a);   // (the shade's side lighter and warmer, the sun's a little less yellow: the plan's valley)
        }
        const dr = B(f.rd); if (dr < 34) { mix(.18, .28, .19, step(9, 13, dr) * (1 - step(16, 24, dr)) * (.3 + .45 * n2)); mix(.36 + .05 * n2, .4 + .05 * n2, .33, (1 - step(7, 12, dr + (n1 - .5) * 4)) * .5); }   // (the river's banks)
        const e = B(f.lk); if (e < 1.12) { mix(.36, .4, .34, 1 - step(1.04, 1.12, e)); mix(lerp(.24, .16, 1 - e), lerp(.41, .32, 1 - e), lerp(.45, .37, 1 - e), 1 - step(.98, 1.03, e)); }   // (the lake)
        if (s > -19) {   // (a thin pale beach, teal shallows, the sea dark blue with its depth)
          mix(.63 + .04 * n2, .61 + .04 * n2, .5, step(-19, -8, s + (n1 - .5) * 7)); mix(.5, .49, .4, step(-19, -12, s + (n2 - .5) * 6) * (1 - step(-12, -9, s)) * .35);   // (the dune's edge, darker)
          if (s > -3) { const t = step(0, 120, s), q = Math.pow(t, .5), wv = (n3 - .5) * .02; mix(lerp(.24, .08, q) + wv, lerp(.46, .19, q) + wv, lerp(.5, .28, q) + wv, step(-3, 2, s)); mix(.06, .12, .19, step(60, 300, s) * .85); mix(.82, .88, .88, (1 - step(1, 5, s + (n1 - .5) * 3)) * step(-2, 1, s) * (.35 + n2 * .4)); }
        }
        const hz = step(270, 60, fv); mix(.27, .31, .38, Math.pow(hz, 1.5) * .72 * (1 - .4 * sa) * (KN ? .45 : 1));   // (the far ranges: dark and blue in the haze, as the plan)
        if (gnd) { const q = gnd(r, g, b); r = q[0]; g = q[1]; b = q[2]; }   // (the meadows and the woods olive and muted, as the plan)
        d[o] = clamp(r, 0, 1) * 255; d[o + 1] = clamp(g, 0, 1) * 255; d[o + 2] = clamp(b, 0, 1) * 255; d[o + 3] = 255;
      }
    }
    TEX = new T3.DataTexture(d, TW, TH, T3.RGBAFormat); TEX.magFilter = T3.LinearFilter; TEX.minFilter = T3.LinearMipmapLinearFilter; TEX.generateMipmaps = true; TEX.anisotropy = NV2 ? 8 : 2; TEX.needsUpdate = true;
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
    { const gq = x.createLinearGradient(6 * 32, 0, 7 * 32, 0); gq.addColorStop(.19, '#33503a'); gq.addColorStop(.26, '#3f7391'); gq.addColorStop(.38, '#2f6288'); gq.addColorStop(.5, '#28587f'); gq.addColorStop(.62, '#2f6288'); gq.addColorStop(.74, '#3f7391'); gq.addColorStop(.81, '#33503a'); x.fillStyle = gq; x.fillRect(6 * 32, 0, 32, 64); }   // 6 the river
    fill(7, '#6b737b', 0, 32);                                                                                                   // 7 bare asphalt
    x.globalCompositeOperation = 'multiply'; x.fillStyle = 'rgb(189,201,204)'; x.fillRect(0, 0, 256, 64); x.globalCompositeOperation = 'source-over';   // (the asphalt as it was under the material's colour; the mountain road keeps its own)
    fill(8, '#c6c1b0', 0, 32); fill(8, '#d3cebd', 9, 23); fill(8, '#5d5546', 4.5, 7.6); fill(8, '#5d5546', 24.4, 27.5);                                       // 8 the mountain road: grey asphalt, thin pale edges, no centre line (the plan)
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
    { id: 'school', u: 300, v: 672, k: 'sola' }, { id: 'garage', u: 441, v: 763, k: 'garaza' },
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
    { w: .48, c: 'gora', p: [[1300, 512], [1360, 498], [1430, 470], [1440, 440], [1300, 420], [1145, 402], [1150, 380], [1430, 368], [1420, 338], [1200, 330], [1160, 302], [1260, 282], [1420, 292], [1400, 252], [1250, 226], [1170, 202], [1225, 188]] },
    { w: .46, c: 'sneg', p: [[1620, 520], [1632, 420], [1610, 330], [1510, 262], [1670, 232], [1540, 212], [1670, 192], [1560, 172], [1600, 153]] },
  ];
  /* the open roads' hill road (16. 12.): the Pikes Peak track's own shape (js/tracks/pikes.js), small and turned up the hill as the plan's
     serpentine, laid in the world as a strip with a width and an edge (build); its ladders of hairpins drawn apart up the slope (the bends weigh
     more than the straights). r.p becomes its line in the plan's pixels (the trees keep off it, the NEXT glow finds it); none without the track */
  let GORA;
  function goraCesta(T3) {
    if (GORA !== undefined) return GORA;
    GORA = null;
    const T = typeof TRACK_DEFS !== 'undefined' && TRACK_DEFS.find && TRACK_DEFS.find(t => t.id === 'pikes'), P = T && T.points, r = ROADS.find(q => q.c === 'gora');
    if (!P || P.length < 50 || !r) return null;
    // (its twisty part, 16. 12. (13c): from the first S-bends to Boulder Park; the hairpins' ladders drawn apart up the hill, the straights between them short)
    const A = 140, Bn = Math.min(P.length - 1, 560), Q = P.slice(A, Bn + 1), e = toWorld(1225, 188), b = toWorld(1300, 512), Z0 = -9, Z1 = e[2] + 3, SX = .085;
    const BANDS = [[-1290, -1395, 7], [-1745, -1965, 10], [-3280, -3440, 10]], dn = (z) => { let d = 1; for (const [z0, z1, k] of BANDS) d += (k - 1) * step(z0 + 25, z0 - 5, z) * step(z1 - 25, z1 + 5, z); return d; };
    const zt = Q[0][1], zb = Q[Q.length - 1][1], NZ = 400, G = [0]; for (let i = 1; i <= NZ; i++) G.push(G[i - 1] + dn(zt + (zb - zt) * (i - .5) / NZ));
    const gz = (z) => { const t = clamp((z - zt) / (zb - zt), 0, 1) * NZ, i = Math.min(NZ - 1, t | 0); return lerp(G[i], G[i + 1], t - i) / G[NZ]; };
    let xa = 1e9, xb = -1e9; for (const q of Q) { xa = Math.min(xa, q[0]); xb = Math.max(xb, q[0]); }
    const W = Q.map(([x, z]) => new T3.Vector3(37 + (x - (xa + xb) / 2) * SX, 0, Z0 + gz(z) * (Z1 - Z0)));
    W.push(new T3.Vector3(lerp(W[W.length - 1].x, e[0], .5), 0, lerp(W[W.length - 1].z, e[2], .5)), new T3.Vector3(e[0], 0, e[2]));   // (up to the hut)
    W.unshift(new T3.Vector3(b[0], 0, b[2]), new T3.Vector3(lerp(b[0], W[0].x, .5), 0, lerp(b[2], W[0].z, .5) - .3));   // (from the valley's road along the foot)
    const c = new T3.CatmullRomCurve3(W, false, 'centripetal'), pts = c.getSpacedPoints(Math.round(c.getLength() / .42));
    const L = []; for (let i = 0; i < pts.length; i += 3) { const q = pts[i], fp = proj(q.x, q.z); L.push(scr(fp[0], fp[1], H(q.x, q.z))); }
    { const q = pts[pts.length - 1], fp = proj(q.x, q.z); L.push(scr(fp[0], fp[1], H(q.x, q.z))); }
    r.p = L; r.fp = pts.filter((q, i) => i % 3 === 0).map(q => proj(q.x, q.z)); r.w = .46;
    return (GORA = { r, pts });
  }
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
    let verts = 0, geo = 0;   // (verts: as drawn, every instance; geo: the geometries' own, each once)
    const casts = [], add = (mesh, n, flat) => { scene.add(mesh); if (!flat) casts.push(mesh); const c = mesh.geometry.attributes.position.count; verts += c * (n == null ? 1 : n); geo += c; return mesh; };
    const W3 = (u, v, lift) => { const p = toWorld(u, v); return new T3.Vector3(p[0], p[1] + (lift || 0), p[2]); };
    const smooth = (pts, st) => { const c = new T3.CatmullRomCurve3(pts, false, 'centripetal'); return c.getSpacedPoints(Math.max(2, Math.round(c.getLength() / (st || 1.6)))); };
    const lam = (o) => new T3.MeshLambertMaterial(o);

    /* the ground: a grid in the plan's pixels (beyond the picture's edges, for the drag; the mountains' rows closer), lifted to the land;
       its picture (groundTex) is looked up by the footprint pixel in the shader, so the coast and the snow stand where the plan has them */
    const f = fields(), NU = MNU, cols = NU + 1, vs = VS;
    const NV = vs.length - 1, nv = cols * (NV + 1), pos = new Float32Array(nv * 3), gh = new Float32Array(nv);
    for (let j = 0; j <= NV; j++) for (let i = 0; i < cols; i++) {
      const k = j * cols + i, u = lerp(U0, U1, i / NU), fl = flat(u, vs[j]); gh[k] = bil(f.h, u, vs[j]);
      pos[k * 3] = fl[0]; pos[k * 3 + 1] = gh[k]; pos[k * 3 + 2] = fl[1];
    }
    const idx = [];
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const a = j * cols + i, b = a + 1, c = a + cols, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.BufferAttribute(pos, 3)); g.setIndex(idx);
    const fog = scene.fog || { color: new T3.Color(0x3d4a5a), near: 250, far: 600 }, G = (x) => Number(x).toFixed(6);
    const gtx = groundTex(T3);   // (the soft shadows of the trees and the buildings: baked into it at the end of the build (shadowTex), one picture looked up, not two: the phone's limit, 14. 12.; no noise per pixel either: the phone's limit, 15. 12.)
    add(new T3.Mesh(g, new T3.ShaderMaterial({
      uniforms: { map: { value: gtx }, fogC: { value: fog.color }, fogN: { value: KN ? fog.near * (KN === 'n2' ? 4 : 2.5) : fog.near }, fogF: { value: KN ? fog.far * (KN === 'n2' ? 4 : 2.5) : fog.far } },   // (n2: the camera far, the fog behind the whole valley)
      vertexShader: 'varying vec2 vP; varying float vD, vY; varying vec3 vH; void main() { vP = position.xz; vY = position.y; float rz = position.z - ' + G(CZ) + ', ry = position.y - ' + G(CY) + '; vH = vec3(position.x, ry * ' + G(CS) + ' - rz * ' + G(SN) + ', -ry * ' + G(SN) + ' - rz * ' + G(CS) + '); vec4 mv = modelViewMatrix * vec4(position, 1.); vD = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D map; uniform vec3 fogC; uniform float fogN, fogF; varying vec2 vP; varying float vD, vY; varying vec3 vH; ' + (N3K ? 'float n3i(float s) { ' + N3K.slice(1, -1).map((q, i) => 'if (s < ' + G(q[1]) + ') return ' + G(N3K[i][0]) + ' + (s - ' + G(N3K[i][1]) + ') * ' + G((q[0] - N3K[i][0]) / (q[1] - N3K[i][1])) + '; ').join('') + 'return ' + G(N3K[N3K.length - 2][0]) + ' + (s - ' + G(N3K[N3K.length - 2][1]) + ') * ' + G((N3K[N3K.length - 1][0] - N3K[N3K.length - 2][0]) / (N3K[N3K.length - 1][1] - N3K[N3K.length - 2][1])) + '; } ' : '') + 'void main() { float cy = vH.y, cz = vH.z' +
        '; vec2 p = vec2((vH.x / (cz * ' + G(TY * AS) + ') + ' + (N3K ? G(UO) : '1.') + ') * 960., ' + (N3K ? 'n3i(' : '(') + '(1. - cy / (cz * ' + G(TY) + ')) * 540.)); vec2 tq = vec2((p.x - ' + G(U0) + ') / ' + G(U1 - U0) + ', (p.y - ' + G(V0) + ') / ' + G(V1 - V0) + '); vec3 c = texture2D(map, tq).rgb; \n#ifdef TONE_MAPPING\nc = toneMapping(c);\n#endif\ngl_FragColor = vec4(mix(c, fogC, smoothstep(fogN, fogF, vD)), 1.); }',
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
        const d = br ? riverPx(p) : 1e9, mt = bi === 8 || bi === 3 || bi === 2, y = Math.max(br ? .3 : -9, Hm(p.x, p.z), Hm(p.x + sx, p.z + sz), Hm(p.x - sx, p.z - sz)) + lift + (1 - step(14, 36, d)) * .55;
        // (a mountain road lies on the slope, each edge at its own height: level across it would stand out of the steep side in steps)
        rp.push(p.x + sx, mt ? Hm(p.x + sx, p.z + sz) + .14 : y, p.z + sz, p.x - sx, mt ? Hm(p.x - sx, p.z - sz) + .14 : y, p.z - sz); ru.push((bi * 32 + 6) / 512, len / per, (bi * 32 + 26) / 512, len / per);
        if (d < 17 && i0 < 0) i0 = i;
        if (i0 >= 0 && (d >= 17 || i === pts.length - 1)) { bridges.push({ a: pts[Math.max(0, i0 - 1)], b: p, w, y, rail: bi === 5 }); i0 = -1; }
      }
      for (let i = 0; i < pts.length - 1; i++) { const a = o + i * 2; ri.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    };
    const lineW = (pp, st) => smooth(pp.map(([u, v]) => W3(u, v)), st || 1.4);
    strip(lineW(RIVER, 2.2), .85, 6, .1, 12);
    const BAND = { hw: 0, gramoz: 2, sneg: 3, gora: 8 }, all = [];
    /* the hill road (goraCesta): level across, a hand above the slope's higher edge, its walls down to the land on both sides (the plan's
       dark bank under the road: the band's dark edge); its height smoothed along it, never under the land */
    const gora = goraCesta(T3), RY = [];
    const strip3 = (pts, w) => {
      const n = pts.length, o = rp.length / 3, S = [], raw = []; let len = 0;
      for (let i = 0; i < n; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, sx = -tz / l * w, sz = tx / l * w;
        S.push([sx, sz]); { const hl = Hm(p.x + sx, p.z + sz), hr = Hm(p.x - sx, p.z - sz); raw.push(Math.max(Hm(p.x, p.z), (hl + hr) / 2, Math.max(hl, hr) - .22) + .1); }   // (cut a little into the slope's upper side, the lower on a low bank)
      }
      for (let i = 0; i < n; i++) {
        let m = 0, k = 0; for (let j = Math.max(0, i - 2); j <= Math.min(n - 1, i + 2); j++) { m += raw[j]; k++; }
        const p = pts[i], [sx, sz] = S[i], y = Math.max(raw[i], m / k); RY.push(y);
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        const v = len / 2.4, ue = (8 * 32 + 6) / 512, u1 = (8 * 32 + 26) / 512;
        rp.push(p.x + sx, Hm(p.x + sx, p.z + sz) - .3, p.z + sz, p.x + sx, y, p.z + sz, p.x + sx, y, p.z + sz, p.x - sx, y, p.z - sz, p.x - sx, y, p.z - sz, p.x - sx, Hm(p.x - sx, p.z - sz) - .3, p.z - sz);
        ru.push(ue, v, ue, v, ue, v, u1, v, u1 - .002, v, u1 - .002, v);
      }
      for (let i = 0; i < n - 1; i++) {
        const a = o + i * 6, c = a + 6;
        ri.push(a + 2, c + 2, a + 3, a + 3, c + 2, c + 3);   // (the road, as strip's)
        for (const [p0, p1] of [[0, 1], [4, 5]]) ri.push(a + p0, c + p0, a + p1, a + p1, c + p0, c + p1, a + p0, a + p1, c + p0, a + p1, c + p1, c + p0);   // (the walls: both faces)
      }
    };
    for (const r of ROADS) { if (gora && r === gora.r) { all.push({ r, pts: gora.pts, ry: RY }); strip3(gora.pts, r.w); continue; } const pts = lineW(r.p); all.push({ r, pts }); strip(pts, r.w, BAND[r.c] == null ? 1 : BAND[r.c], r.c === 'hw' ? .34 : .3, r.c === 'hw' ? 3.2 : 2.4, true); }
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
    const rm = add(new T3.Mesh(rg, new T3.MeshBasicMaterial({ map: roadTex(T3), polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })), null, 1);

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
      sola: [[2, 3, 10, 2.6, 5, WH, BL], [-8, 6, 9, .1, 7, [.4, .42, .44], 0]],
      garaza: [[0, 3, 8, 2.4, 5, [.9, .86, .78], NV2], [-6, 4, 4, 2, 4, WH, RD]],
      policija: [[-1, 4, 10, 3.2, 6, [.86, .9, .96], 0], [-1, 4, 10.4, .6, 6.4, BL, 0], [6, 8, 5, .1, 5, GR, 0]],
      klub: [[0, 3, 9, 2.6, 6, WH, 0], [-7, 3, 5, 2, 5, GR, 0]],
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
    for (const pl of PLACES) {
      const w = toWorld(pl.u, pl.v); pl.x = w[0]; pl.z = w[2]; pl.y = w[1];
      for (const [dx, dz, bw, bh, bd, c, rf, lf] of (window.AtlasElementi && (pl.id === 'truck' || AtlasElementi.IDS.includes(pl.id)) ? [] : B[pl.k]) || []) {   // (the 12 places: their dioramas, below)
        const x = pl.x + dx, z = pl.z + dz, y = H(pl.x, pl.z + 5) + (lf || 0);
        boxes.push([x, y, z, bw, bh, bd, c]); if (rf) tops.push([x, y + bh, z, bw, bd, rf]);
      }
      pl.top = { x: pl.x, y: pl.y, z: pl.z };
    }
    /* the 12 places as their pictures (js/kariera-atlas-elementi.js: one mesh) */
    let dio = null;
    if (window.AtlasElementi) { dio = AtlasElementi.build(T3, PLACES, H, Object.assign({ v: 2, podrobno: true, far: () => true }, opt)); add(dio.mesh); for (const id in dio.top) at(id).top = dio.top[id]; }
    const tk = at('truck'), onDio = (u, v) => { if (!dio) return false; const w = toWorld(u, v); if (Math.abs(w[0] - tk.x) < 15 && Math.abs(w[2] - tk.z - 7) < 9) return true; for (const id in dio.info) { const i = dio.info[id]; if (Math.abs(w[0] - i.x) < i.w / 2 + 2.5 && Math.abs(w[2] - i.z) < i.d / 2 + 2.5) return true; } return false; };
    { const p = W3(1230, 765); domes.push([p.x, p.y, p.z, 4.4, .1, [.86, .87, .85]], [p.x, p.y + .05, p.z, 2.5, .22, [.3, .6, .9]]); boxes.push([p.x, p.y, p.z, .3, 1.3, .3, WH]); }   // (the street race's round square and its fountain, as the plan)
    { const a = W3(1314, 807), b = W3(1373, 775), L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L, ang = Math.atan2(-uz, ux);   // (the street race: the road's own kerbs, the cars, the start's gantry)
      const S = (t, n, w, h, d, c, lift) => { const x = a.x + ux * t * L - uz * n, z = a.z + uz * t * L + ux * n; boxes.push([x, H(x, z) + (lift || 0), z, w, h, d, c, ang]); };
      for (let i = 0; i < 12; i++) for (const n of [-1.22, 1.22]) S((i + .5) / 12, n, L / 12, .16, .22, i % 2 ? WH : RD);
      for (const [t, n, c] of [[.16, -.45, BL], [.4, .45, [.92, .56, .2]], [.66, -.45, WH], [.88, .4, [.2, .62, .56]]]) { S(t, n, 1.35, .28, .62, c, .1); S(t - .012, n, .7, .22, .54, GL, .38); }
      for (const n of [-1.3, 1.3]) S(.52, n, .14, 1.7, .14, GR); S(.52, 0, .16, .26, 2.7, RD, 1.7);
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
      const w = toWorld(u, v); boxes.push([w[0], w[1], w[2], 2.3, 1.4, 1.8, [.88, .85, .78], rnd() * 3, 1]); tops.push([w[0], w[1] + 1.4, w[2], 2.3, 1.8, rnd() < .7 ? [.66, .25, .17] : [.55, .25, .2], boxes[boxes.length - 1][7]]); n++;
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
    const hs = new T3.SphereGeometry(1, 10, 4, 0, PI * 2, 0, PI / 2);
    const dm = new T3.InstancedMesh(hs, lam({ color: 0xffffff }), domes.length); dm.frustumCulled = false;
    domes.forEach(([x, y, z, r, h, c], i) => { dm.setMatrixAt(i, m4.compose(p3.set(x, y, z), q.identity(), sc.set(r, h, r))); dm.setColorAt(i, tc(cl.setRGB(c[0], c[1], c[2]))); });
    add(dm, domes.length);

    /* the trees: round ones in groups on the plain, pines on the mountains' edges */
    const rg2 = crownGeo(T3); rg2.translate(0, 1, 0);
    const NR = 820, round = new T3.InstancedMesh(rg2, lam({ color: 0xffffff, vertexColors: true }), NR); round.frustumCulled = false;
    const free = (u, v) => { const L = landH(u, v); if (onDio(u, v)) return null; return L.s < -8 && L.lk < .01 && L.r < .01 && segD(u, v, RIVER) > 16 && !PLACES.some(p => Math.abs(p.u - u) < 70 && Math.abs(p.v - v + -30) < 50) && !ROADS.some(r => segD(u, v, r.fp || r.p) < 14) && segD(u, v, LOOP.concat([LOOP[0]])) > 18 ? L : null; };
    let n = 0;
    const tree = (u, v, big) => {
      if (n >= NR || !free(u, v)) return;
      const w = toWorld(u, v), kind = rnd(), s = lerp(.7, 1.65, Math.pow(rnd(), 1.3)) * (big || 1), tall = kind < .14 ? lerp(1.5, 2.1, rnd()) : lerp(.9, 1.25, rnd()), wd = kind < .14 ? .62 : 1;
      round.setMatrixAt(n, m4.compose(p3.set(w[0], w[1] - .3, w[2]), q.setFromAxisAngle(up, rnd() * 6.28), sc.set(s * wd, s * tall, s * wd)));
      { const k = rnd(), t = rnd(), y = t < .16 ? .07 : t < .3 ? .03 : 0, dk = t > .86 ? .78 : 1, bl = t > .7 && t <= .86 ? .03 : 0; round.setColorAt(n, tc(cl.setRGB((lerp(.07, .17, k) + y) * dk, (lerp(.15, .29, k) + y * .7) * dk, (lerp(.07, .12, k) + bl) * dk))); } n++;
    };
    for (const [cu, cv, r, k] of WOODS) for (let i = 0, t = 0; i < k * 2.3 && t < k * 9; t++) { const a = rnd() * PI * 2, d = Math.sqrt(rnd()) * r; const before = n; tree(cu + Math.cos(a) * d, cv + Math.sin(a) * d * .55); if (n > before) i++; }
    for (let t = 0; n < NR && t < 4000; t++) tree(lerp(-300, 2200, rnd()), lerp(360, 1300, rnd()));
    round.count = n; add(round, n);
    // the firs: the mountains' forests, by the same cover as the ground's picture (up the slopes to the tree line, off the faces and the open massif)
    /* drawn cheaply (the phone's limit, 14. 12.): the firs in KS strips across the map, each culled when the camera does not see it (its own
       bounding sphere), and the far ones (beyond FAR from the camera's middle, the fog's own) as a 3-sided cone: on a phone a few pixels tall */
    const cg = new T3.ConeGeometry(1, 1, 5, 1, true); cg.translate(0, .5, 0); shadeY(T3, cg, 0, 1, .55, 1.25);   // (a fir: dark at its foot, its tip in the light)
    const cf = new T3.ConeGeometry(1, 1, 3, 1, true); cf.translate(0, .5, 0); shadeY(T3, cf, 0, 1, .55, 1.25);   // (a far fir)
    const NP = NV3 ? 7000 : NAR ? 4200 : 10000, KS = 4, FAR = 260, PIN = [];
    for (let t = 0; PIN.length < NP && t < 90000; t++) {
      const u = lerp(-420, 2340, rnd()), v = lerp(120, 480, rnd()), hh = bil(f.h, u, v), c = cover(u, v, f.h0 ? bil(f.h0, u, v) : hh, bil(f.sl, u, v), bil(f.mm, u, v), bil(f.ob, u, v), bil(f.sb, u, v));
      if (c.fa < .35 || rnd() > c.fa * 1.2 || bil(f.rd, u, v) < 20 || bil(f.sd, u, v) > -8 || bil(f.lk, u, v) < 1.2 || onDio(u, v)) continue;
      const sp = scr(u, v, hh); if (ROADS.some(r => segD(sp[0], sp[1], r.p) < 9) || PLACES.some(p => Math.hypot(p.u - sp[0], (p.v - sp[1]) * 1.3) < 34)) continue;
      const w = flat(u, v), h = lerp(2.1, 3.5, rnd()), k = rnd();
      PIN.push([w[0], hh - .25, w[1], rnd() * 6.28, h, k]);
    }
    if (PIN.length) {
      let x0 = Infinity, x1 = -Infinity; for (const p of PIN) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); }
      const far = (p) => Math.hypot(p[0], p[1] - CY, p[2] - CZ) > FAR, cut = (p) => Math.min(KS - 1, Math.floor((p[0] - x0) / (x1 - x0 + 1e-6) * KS));
      for (let s = 0; s < KS; s++) for (const lo of [false, true]) {
        const L = PIN.filter(p => cut(p) === s && far(p) === lo); if (!L.length) continue;
        const g = new T3.BufferGeometry(), src = lo ? cf : cg; for (const a in src.attributes) g.setAttribute(a, src.attributes[a]); g.setIndex(src.index);
        const pines = new T3.InstancedMesh(g, lam({ color: 0xffffff, vertexColors: true }), L.length), bb = new T3.Box3();
        L.forEach((p, i) => {
          pines.setMatrixAt(i, m4.compose(p3.set(p[0], p[1], p[2]), q.setFromAxisAngle(up, p[3]), sc.set(p[4] * .3, p[4], p[4] * .3)));
          pines.setColorAt(i, cl.setRGB(lerp(.245, .315, p[5]), lerp(.315, .39, p[5]), lerp(.335, .4, p[5])));   // (lighter and cooler, as the plan's forest in the haze; its own colour, not the valley trees' olive (mapCol))
          bb.expandByPoint(p3.set(p[0], p[1], p[2])); bb.expandByPoint(p3.set(p[0], p[1] + p[4], p[2]));
        });
        bb.expandByScalar(1.2); g.boundingSphere = bb.getBoundingSphere(new T3.Sphere()); g.boundingBox = bb;
        pines.frustumCulled = true; add(pines, L.length);
      }
    }
    bake(gtx, shadowTex(T3, casts, H));
    const fb = flat(-200, 1300), fe = flat(2100, -100);
    /* the NEXT place's golden glow (16. 12.): a warm light along the road that ends at the place the yellow NEXT capsule marks (the open
       roads' serpentine in the plan; the rally's gravel road, the snow road); none when no road ends there; one additive mesh (a draw call more), no light, no shadow.
       sij(id) puts it there, takes the one before away and returns its vertices (0: no such place) */
    let glow = null;
    const sij = (id) => {
      if (glow) { scene.remove(glow); glow.geometry.dispose(); glow.material.dispose(); glow = null; }
      const pl = id && at(id); if (!pl) return 0;
      const P = [], C = [], I = [], K = [-1, -.55, 0, .55, 1], col = (a) => C.push(.17 * a, .1 * a, .025 * a);
      const rd = all.find(a => { const e = a.r.p[a.r.p.length - 1]; return Math.hypot(e[0] - pl.u, e[1] - pl.v) < 16; });
      if (!rd) return 0; const GW = rd.ry ? 1.25 : 1.9;   // (a place in the valley, no road of its own: no glow, the yellow capsule alone)
      {
        const pts = rd.pts, n = pts.length;
        for (let i = 0; i < n; i++) {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, sx = -tz / l * GW, sz = tx / l * GW;
          const fd = step(0, .16, i / (n - 1)) * (1 - step(.97, 1, i / (n - 1)));   // (out of the valley softly)
          for (const k of K) { const x = p.x + sx * k, z = p.z + sz * k; P.push(x, Math.max(Hm(x, z) + .32, rd.ry ? rd.ry[i] + .12 : -99), z); col((1 - Math.abs(k)) ** 2 * fd); }
        }
        for (let i = 0; i < n - 1; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k; I.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
      }
      const g = new T3.BufferGeometry(); g.setAttribute('position', new T3.Float32BufferAttribute(P, 3)); g.setAttribute('color', new T3.Float32BufferAttribute(C, 3)); g.setIndex(I);
      glow = new T3.Mesh(g, new T3.MeshBasicMaterial({ vertexColors: true, blending: T3.AdditiveBlending, transparent: true, depthWrite: false, fog: false, side: T3.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
      glow.renderOrder = 2; glow.name = 'sij'; scene.add(glow);
      return P.length / 3;
    };
    return { verts, geo, dio, hAt: H, bounds: { x0: -30, x1: 30, z0: -22, z1: 14 }, far: [fb, fe], sij };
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
    const cv = (x, y, z) => { const ry = y - CY, rz = z - CZ, cy = ry * CS - rz * SN, cz = -ry * SN - rz * CS; return [((x / (cz * TY * AS) + UO) * 960 - U0) / (U1 - U0) * CW, (n3i((1 - cy / (cz * TY)) * 540) - V0) / (V1 - V0) * CH]; };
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
    x.filter = 'blur(2.2px)'; x.globalAlpha = .8; x.drawImage(S, 0, 0); x.filter = 'blur(7px)'; x.globalAlpha = .55; x.drawImage(A, 0, 0); x.filter = 'blur(2px)'; x.globalAlpha = .24; x.drawImage(A, 0, 0);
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

  window.AtlasSvet = { build, PLACES, at, CAM, toWorld, KAT, vrstaProge, kategorija, KRIZISCE, renew: mk, _land: (x, z) => { const p = proj(x, z); return Object.assign(landH(p[0], p[1]), { u: p[0], v: p[1] }); } };
})();
