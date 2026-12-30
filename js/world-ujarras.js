/* =========================================================================
   WORLD — Ujarrás, Kostarika (theme 'ujarras'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style; its own
   things in S.extra: the lookout over the Orosi valley on the inside of the big left-hander, about halfway up (OpenStreetMap's viewpoint, a
   park round it): a terrace of terracotta tiles on a stone retaining wall, a white board fence along its valley side and its ends, an open
   shelter of timber posts under a hipped roof of clay tiles with picnic tables in its shade, benches facing the valley, a small kiosk (no sign),
   a coin telescope, bougainvillea in planters by the entrance, two flowering trees and a palm; ~110 m on (entrance) the real
   lookout's entrance building, white with a blue roof band and the place's name, a second white building and the white fence along the park's edge, after
   openly licensed photographs. No logos, plaques or art.
   And the far view (farView, World.irFar): the Orosi valley beyond the corridor out to 7.5 km (Copernicus GLO-30 on a 150 m grid, coloured by
   ESA WorldCover; OSM's orchards, the coffee by the reservoir, darker), the reservoir at its level and the ruins of the old church of Ujarrás by
   it (OSM's footprint; the heights and openings a likeness from a Commons photo, OSM has no height). And the ruins near (ruins): the same
   footprint as a real model ~525 m off the road (in the lookout's and the flyover's view, not in the driving camera's): walls, buttresses, the west front with its bell gable, a lawn,
   a gravel path and shade trees.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore || !World.api) return;
  const API = World.api;
  const { TAU, box, cyl, puff, rng, rock, vrGround, vrNear } = API;

  const MIRADOR = [-1113.1, -192.8];   // (track frame: OpenStreetMap's viewpoint, 17 m off the road's left edge on the inside of the bend at s 2045, 1855 m into the race)
  World.ujarrasOgled = MIRADOR;   // (for the plants, js/world-ujarras-obcestje.js: nothing tall in front of the view)
  // ---- the real lookout's white buildings and its fence, after the openly licensed photographs (docs/proge/ujarras.md, Viri): rough white plaster, flat
  // roofs with a deep blue band round the edge, a white fence of square posts with caps and three flat boards ----
  // The measured footprints: VHOD the entrance building (10.1 x 6.6 m, its short side to the road), DRUGA the second white building (10.3 x 3.3 m). The
  // game's barrier line runs through the measured place of the first, so here it stands ~10 m farther from the road and covers ZADAJ (7.3 x 2.5 m).
  const VHOD = [-1205.8, -131.5], DRUGA = [-1184.9, -123.6], ZADAJ = [-1204.2, -120.7];
  const BELA = [0.9, 0.9, 0.87], BELAT = [0.96, 0.96, 0.93], MODRA = [0.1, 0.2, 0.47], MODRAT = [0.17, 0.28, 0.55], mul3 = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
  // the fence along the points [x, z], on the ground or at the fixed height y0; skip(x, z): no bay there
  function wFence(scen, pts, y0, skip) {
    const low = API.LOD.tier === 0, fix = y0 !== undefined, Y = (x, z) => fix ? y0 : vrGround(x, z); let open = true, n = 0;
    const post = (x, z, rot) => { const g = scen.get(x, z), y = Y(x, z), f = fix ? 0 : 0.3; box(g, x, y - f, z, 0.14, 1.1 + f, 0.14, rot, BELA, BELAT, true); if (!low) box(g, x, y + 1.1, z, 0.21, 0.06, 0.21, rot, BELAT, BELAT, true); };
    for (let k = 1; k < pts.length; k++) {
      const [ax, az] = pts[k - 1], [bx, bz] = pts[k], L = Math.hypot(bx - ax, bz - az) || 1, m = Math.max(1, Math.round(L / 2.4)), rot = Math.atan2(bz - az, bx - ax), nx = -(bz - az) / L * 0.03, nz = (bx - ax) / L * 0.03;
      for (let q = 0; q < m; q++) {
        const x0 = ax + (bx - ax) * q / m, z0 = az + (bz - az) * q / m, x1 = ax + (bx - ax) * (q + 1) / m, z1 = az + (bz - az) * (q + 1) / m, xm = (x0 + x1) / 2, zm = (z0 + z1) / 2;
        if (skip && skip(xm, zm)) { open = true; continue; }
        if (open) { post(x0, z0, rot); open = false; }
        post(x1, z1, rot); n++;
        const g = scen.get(xm, zm), ya = Y(x0, z0), yb = Y(x1, z1), mid = [xm, (ya + yb) / 2 + 0.6, zm], dno = [xm, Math.min(ya, yb) - 9, zm];
        for (const h of [0.27, 0.59, 0.91]) {
          for (const s of [-1, 1]) g.quadO([x0 + nx * s, ya + h, z0 + nz * s], [x1 + nx * s, yb + h, z1 + nz * s], [x1 + nx * s, yb + h + 0.14, z1 + nz * s], [x0 + nx * s, ya + h + 0.14, z0 + nz * s], BELA, mid);
          g.quadO([x0 - nx, ya + h + 0.14, z0 - nz], [x1 - nx, yb + h + 0.14, z1 - nz], [x1 + nx, yb + h + 0.14, z1 + nz], [x0 + nx, ya + h + 0.14, z0 + nz], BELAT, dno);
        }
      }
    }
    return n;
  }
  // a flat roof over u0..u1, v0..v1 of a frame (X, Z, its u axis at yaw), its underside at y, the blue band h high; inside the band a pale corrugated sheet (an
  // assumption: 97 % of the country's houses have a metal roof)
  function wRoof(g, X, Z, yaw, u0, v0, u1, v1, y, h, R) {
    const P = (u, yy, v) => [X(u, v), yy, Z(u, v)], um = (u0 + u1) / 2, vm = (v0 + v1) / 2, t = 0.18, B = (u, v, w, d) => box(g, X(u, v), y, Z(u, v), w, h, d, yaw, MODRA, MODRAT);
    B(um, v0 + t / 2, u1 - u0, t); B(um, v1 - t / 2, u1 - u0, t); B(u0 + t / 2, vm, t, v1 - v0 - 2 * t); B(u1 - t / 2, vm, t, v1 - v0 - 2 * t);
    const a0 = u0 + t, a1 = u1 - t, b0 = v0 + t, b1 = v1 - t, n = Math.max(2, Math.round((b1 - b0) / 0.85)), yr = y + h - 0.22;
    g.quadO(P(a0, y + 0.02, b0), P(a1, y + 0.02, b0), P(a1, y + 0.02, b1), P(a0, y + 0.02, b1), [0.66, 0.65, 0.62], P(um, y + 9, vm));
    // (one sheet just below them all: the sheets' joints do not meet corner to corner, and hairline gaps between them showed the dark inside)
    g.quadO(P(a0, yr - 0.03, b0), P(a1, yr - 0.03, b0), P(a1, yr - 0.03, b1), P(a0, yr - 0.03, b1), [0.58, 0.59, 0.58], P(um, yr - 9, vm));
    for (let k = 0; k < n; k++) { const p = b0 + (b1 - b0) * k / n, q = b0 + (b1 - b0) * (k + 1) / n; const f = 0.9 + R() * 0.16, c = R() < 0.25 ? [0.64, 0.58, 0.51] : [0.64, 0.66, 0.66], e = mul3(c, f), w = mul3([c[0], c[1] * 0.97, c[2] * 0.93], f * (0.8 + R() * 0.12)), m = a0 + (a1 - a0) * (0.45 + R() * 0.3);
      g.quadO(P(a0, yr, p), P(m, yr, p), P(m, yr, q), P(a0, yr, q), c, P(um, yr - 9, vm), null, [w, e, e, w]); g.quadO(P(m, yr, p), P(a1, yr, p), P(a1, yr, q), P(m, yr, q), c, P(um, yr - 9, vm), null, [e, e, mul3(e, 0.96), mul3(e, 0.96)]); }
  }
  // a wall of rough plaster from a to b ([u, v] of the frame P): the foundation from ya, the plaster from y0 to y1, in panels of slightly different tone, splashed at the foot,
  // in the shade at the top
  function wPlaster(g, P, a, b, ya, y0, y1, inn, R) {   // (y0, y1: a height, or a function of the share of the way from a to b)
    const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.7)), fn = (y) => typeof y === 'function', up = (y, d) => fn(y) ? (t) => y(t) + d : y + d, W0 = (t, y) => P(a[0] + (b[0] - a[0]) * t, fn(y) ? y(t) : y, a[1] + (b[1] - a[1]) * t), F = (f) => mul3(BELA, f / 0.8), len = Math.hypot(b[0] - a[0], b[1] - a[1]), us = R.u = ((R.u || 0) + 2.9) % 8, M = W0(0.5, ya), tg = SNOV.get(M[0], M[2]), val = (y, t) => fn(y) ? y(t) : y; let k0 = 0.97 + R() * 0.05;
    for (let k = 0; k < n; k++) {
      const t0 = k / n, t1 = (k + 1) / n, k1 = 0.94 + R() * 0.09, V = (t, y) => SNOV.uv('plaster', us + len * t, val(y, t) - val(y0, t)), q = (yl, yh, f0, f1) => tg.quadO(W0(t0, yl), W0(t1, yl), W0(t1, yh), W0(t0, yh), BELA, inn, [V(t0, yl), V(t1, yl), V(t1, yh), V(t0, yh)], [F(k0 * f0), F(k1 * f0), F(k1 * f1), F(k0 * f1)]);
      g.quadO(W0(t0, ya), W0(t1, ya), W0(t1, y0), W0(t0, y0), [0.46, 0.45, 0.42], inn); q(y0, up(y0, 0.4), 0.74, 0.97); q(up(y0, 0.4), up(y1, -0.35), 0.97, 1); q(up(y1, -0.35), y1, 1, 0.76); k0 = k1;
    }
  }
  // ---- the materials seen from close by: one picture for the walls, the lookout and the cemetery, its bands one above the other, each 8 m long (it repeats along
  // the wall) and as high as a storey (or as its own pattern): plaster, bare concrete blocks, slabs between posts, boards, rough stone, floor tiles, clay roof tiles.
  // Written as numbers, 64 to a metre; the mean of every band is 0.8, so a wall's colour from afar stays the vertices'. A band's edge rows go on 8 rows past it (the
  // small pictures of the distance do not mix the neighbours in). get(x, z): the builder of the piece; uv(band, u, h): a place in it, m; done(ctx): the meshes ----
  const PX = 64, SW = 512, SH = 1024, PAD = 8, BANDS = { plaster: 2.75, prefab: 2.75, boards: 2.75, block: 2, stone: 2, tile: 1.5, clay: 0.40625 };
  const SNOV = World.ujarrasSnov = (() => {
    const at = {}; let y = PAD; for (const k in BANDS) { at[k] = y; y += Math.round(BANDS[k] * PX) + 2 * PAD; }
    let pieces = new Map();
    return {
      BANDS, begin() { pieces = new Map(); },
      get(x, z) { const k = Math.floor(x / 200) + ',' + Math.floor(z / 200); let g = pieces.get(k); if (!g) pieces.set(k, g = new API.GB(true)); return g; },
      uv: (band, u, h) => [u / 8, (at[band] + Math.max(0.01, Math.min(BANDS[band] - 0.01, h)) * PX) / SH],
      // the picture for a mesh that is not among the pieces (the cemetery's far graves), made once for a build of the track
      tex: null, map(out) { if (!SNOV.tex && typeof ImageData !== 'undefined') out.ownTex.push(SNOV.tex = paintBands(at)); return SNOV.tex; },
      done(ctx) {
        const cut = ctx.out.dyn.ouCut, map = SNOV.map(ctx.out), m0 = new THREE.MeshLambertMaterial({ vertexColors: true, map }), mat = cut && API.ouCutMat ? API.ouCutMat(m0, cut) : m0; let n = 0;
        for (const g of pieces.values()) { if (g.empty) continue; const m = new THREE.Mesh(g.geometry(), mat); m.name = 'ujSnov'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); ctx.root.add(m); n++; }
        pieces = new Map(); SNOV.tex = null; return n;
      },
    };
  })();
  function paintBands(at) {
    const D = new Uint8Array(SW * SH * 4), R = rng(505), wrap = (a, n) => ((a % n) + n) % n;
    // value noise that repeats after 8 m: gx, gy cells over 512 pixels
    const noise = (gx, gy) => { const L = Float32Array.from({ length: gx * gy }, () => R()), e = (t) => t * t * (3 - 2 * t); return (x, y) => { const u = x / SW * gx, v = y / SW * gy, i = Math.floor(u), j = Math.floor(v), a = e(u - i), b = e(v - j), q = (p, r) => L[wrap(r, gy) * gx + wrap(p, gx)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
    const big = noise(6, 6), mid = noise(24, 24), fine = noise(128, 128), drip = noise(90, 5), grain = noise(256, 14), list = (n, f) => Array.from({ length: n }, f);
    const tone = list(4096, () => R()), T = (i, j) => tone[wrap(i * 37 + j * 101, 4096)];
    // the hairline cracks of the plaster, each a broken line; the places where a flake of paint is gone
    const crack = new Float32Array(SW * 176); for (let k = 0; k < 9; k++) { let x = R() * SW, y = R() * 176, a = R() * 6.28; for (let q = 0; q < 70 + R() * 90; q++) { a += (R() - 0.5) * 0.9; x += Math.cos(a); y += Math.sin(a); if (y < 0 || y >= 176) break; crack[Math.floor(y) * SW + wrap(Math.floor(x), SW)] = 0.3; } }
    const runs = (x, y, H) => Math.max(0, drip(x, y) * 1.7 - 0.75) * Math.max(0, 1 - (H - y) / (H * (0.35 + 0.6 * mid(x, 0))));   // (the rain's dark runs from the top)
    // the stones: points of a jittered grid, 22 by 7 to a picture, the nearest two to each pixel
    const NX = 22, NY = 7, pt = list(NX * NY, () => [R(), R()]), HS = 128;
    const F = {
      plaster(x, y, H) { const w = runs(x, y, H), fl = Math.max(0, mid(x + 70, y * 1.3) * 0.65 + fine(x, y) * 0.35 - 0.7) * (y < H * 0.4 ? 3.2 : 1.2), j = (y % 13 < 1 || (x + (Math.floor(y / 13) & 1) * 13) % 26 < 1) ? Math.max(0, big(x + 200, y) - 0.52) * 0.35 : 0;
        const v = (0.9 + 0.17 * big(x, y) + 0.1 * (mid(x, y) - 0.5) + 0.1 * (fine(x, y) - 0.5) + 0.05 * (R() - 0.5)) * (1 - 0.42 * w) * (1 - crack[y * SW + x]) * (1 - Math.min(0.34, fl)) * (1 - j); return [v, v * (1 + 0.02 * w), v * (1 - 0.05 * w - Math.min(0.1, fl * 0.3))]; },
      prefab(x, y, H) { const p = wrap(x + 4, 128), post = p < 9, s = y % 32, k = Math.floor((x + 4) / 128) % 4, r = Math.floor(y / 32); let v = post ? 1.1 : 0.94 + 0.13 * T(k, r); const w = runs(x, y, H);
        if (post) v *= p === 0 ? 1.1 : p > 7 ? 0.8 : 1; else { if (p < 11) v *= 0.72; if (s < 1) v *= 0.62; else if (s < 2) v *= 0.85; else if (s > 30) v *= 1.1; }
        v *= (0.94 + 0.12 * mid(x, y) + 0.08 * (fine(x, y) - 0.5)) * (1 - 0.4 * w); return [v, v, v * (1 - 0.04 * w)]; },
      boards(x, y, H) { const b = Math.floor(x / 8), q = x % 8; let v = (0.78 + 0.42 * T(b, 3)) * (0.84 + 0.32 * grain(x, y)); if (q === 0) v *= 0.42; else if (q === 1) v *= 1.12; const w = Math.max(0, 1 - y / (H * 0.3)) * mid(x, y); v *= 1 - 0.45 * w; if (T(b, 9) > 0.7 && Math.abs(y - H * T(b, 5)) < 1) v *= 0.55; return [v, v * 0.99, v * (0.97 - 0.05 * T(b, 7))]; },
      block(x, y) { const r = Math.floor(y / 12.8), yy = y - r * 12.8, xx = wrap(x + (r & 1) * 12.8, SW), c = Math.floor(xx / 25.6), q = xx - c * 25.6; const jt = yy < 1.1 || q < 1.1; let v = jt ? 0.72 : (0.9 + 0.2 * T(c, r)) * (yy > 11.6 ? 1.07 : 1); v *= 0.86 + 0.2 * mid(x, y) + 0.2 * (fine(x, y) - 0.5) + 0.08 * (R() - 0.5); const m = Math.max(0, big(x, y + 60) - 0.55) * 0.5; return [v * (1 - m), v * (1 - m * 0.75), v * (1 - m * 1.25)]; },
      stone(x, y) { const u = x / SW * NX, w = y / HS * NY, i = Math.floor(u), j = Math.floor(w); let a = 9, b = 9, id = 0, dy = 0; for (let q = -1; q < 2; q++) for (let p = -1; p < 2; p++) { const k = wrap(j + q, NY) * NX + wrap(i + p, NX), e = i + p + 0.12 + 0.76 * pt[k][0] - u, f = j + q + 0.12 + 0.76 * pt[k][1] - w, d = Math.hypot(e, f); if (d < a) { b = a; a = d; id = k; dy = f; } else if (d < b) b = d; }
        const m = Math.min(1, Math.max(0, (b - a - 0.05) / 0.12)), t = tone[id]; let v = (0.72 + 0.5 * t) * (1 - 0.28 * dy) * (0.86 + 0.3 * mid(x * 2, y * 2) + 0.16 * (fine(x, y) - 0.5)); v = 0.5 + (v - 0.5) * m; const g = Math.max(0, big(x, y) - 0.5) * 0.5, h = (tone[id + 500] - 0.5) * 0.12; return [v * (1 + h - g), v * (1 - g * 0.5), v * (1 - h - g * 1.4)]; },
      tile(x, y) { const i = x >> 4, j = y >> 4, jt = x % 16 < 1 || y % 16 < 1, v = jt ? 0.6 : (0.88 + 0.26 * T(i, j)) * (x % 16 === 1 || y % 16 === 15 ? 1.06 : 1) * (0.88 + 0.24 * mid(x, y) + 0.1 * (fine(x, y) - 0.5)); const h = jt ? 0 : (T(i, j + 50) - 0.5) * 0.16; return [v * (jt ? 0.95 : 1), v * (jt ? 1.12 : 1 + h), v * (jt ? 1.2 : 1 + h * 1.3)]; },
      clay(x, y, H) { const i = x >> 4, q = ((x % 16) + 0.5) / 16, c = Math.sin(q * Math.PI), t = T(i, 11), l = Math.max(0, mid(x + 30, y + i * 7) - 0.6) * 1.1; let v = (0.42 + 0.72 * Math.pow(c, 0.7)) * (0.8 + 0.4 * t) * (0.92 + 0.16 * fine(x, y)); v *= y < 2 ? 0.55 : y < 4 ? 1.16 : y > H - 5 ? 0.68 : 1; return [v * (1 - l * 0.7), v * (1 - l * 0.35), v * (1 - l * 0.4)]; },
    };
    for (const k in BANDS) {
      const H = Math.round(BANDS[k] * PX), y0 = at[k], B = new Float32Array(SW * H * 3); let sum = 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < SW; x++) { const c = F[k](x, y, H), q = (y * SW + x) * 3; B[q] = c[0]; B[q + 1] = c[1]; B[q + 2] = c[2]; sum += c[0] + c[1] + c[2]; }
      const f = 0.8 * 255 * SW * H * 3 / sum;
      for (let y = -PAD; y < H + PAD; y++) { const r = Math.max(0, Math.min(H - 1, y)); if (y0 + y >= SH) break; for (let x = 0; x < SW; x++) { const q = (r * SW + x) * 3, o = ((y0 + y) * SW + x) * 4; for (let e = 0; e < 3; e++) D[o + e] = Math.min(255, B[q + e] * f); D[o + 3] = 255; } }
    }
    const t = new THREE.DataTexture(D, SW, SH, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = API.LOD.tier === 0 ? 1 : 4; t.needsUpdate = true;
    return t;
  }
  // a piece of a wall between the heights ya and yb, cut where its band ends (W(t, y): its point, t 0-1 along it; u0, len: m along the band; yb0: the height the band starts
  // at; ca, cb: the colours at its foot, cc, cd at its top, from the left): the vertices' colours over the picture
  function wBand(g, band, W, t0, t1, u0, len, ya, yb, yb0, inn, ca, cb, cc, cd) {
    const H = BANDS[band], mx = (p, q, f) => [0, 1, 2].map((e) => (p[e] + (q[e] - p[e]) * f) / 0.8), ua = u0 + len * t0, ub = u0 + len * t1;
    for (let y = ya; y < yb - 0.005;) {
      const k = Math.floor((y - yb0) / H + 0.002), top = Math.min(yb, yb0 + (k + 1) * H), h0 = y - yb0 - k * H, h1 = top - yb0 - k * H, f0 = (y - ya) / (yb - ya), f1 = (top - ya) / (yb - ya);
      g.quadO(W(t0, y), W(t1, y), W(t1, top), W(t0, top), null, inn, [SNOV.uv(band, ua, h0), SNOV.uv(band, ub, h0), SNOV.uv(band, ub, h1), SNOV.uv(band, ua, h1)], [mx(ca, cc, f0), mx(cb, cd, f0), mx(cb, cd, f1), mx(ca, cc, f1)]);
      y = top;
    }
  }

  // the place's name on the band (a geographic name, OpenStreetMap's too; no sign of any institution): flat strokes, each letter in a unit box
  const CRKE = { M: [[0, 0, 0, 1, 0.5, 0.4, 1, 1, 1, 0]], I: [[0.5, 0, 0.5, 1]], R: [[0, 0, 0, 1, 0.75, 1, 1, 0.75, 0.75, 0.48, 0, 0.48], [0.5, 0.48, 1, 0]], A: [[0, 0, 0.5, 1, 1, 0], [0.2, 0.36, 0.8, 0.36]], D: [[0, 0, 0, 1, 0.6, 1, 1, 0.65, 1, 0.35, 0.6, 0, 0, 0]],
    O: [[0.3, 0, 0, 0.3, 0, 0.7, 0.3, 1, 0.7, 1, 1, 0.7, 1, 0.3, 0.7, 0, 0.3, 0]], U: [[0, 1, 0, 0.28, 0.3, 0, 0.7, 0, 1, 0.28, 1, 1]], J: [[1, 1, 1, 0.28, 0.7, 0, 0.3, 0, 0, 0.28]], S: [[1, 0.82, 0.7, 1, 0.3, 1, 0, 0.78, 0.25, 0.54, 0.75, 0.46, 1, 0.22, 0.7, 0, 0.3, 0, 0, 0.18]] };
  function wName(g, P, text, u, y, v, h, inn) {
    const w = h * 0.62, t = h * 0.11;
    for (const ch of text) {
      for (const s of CRKE[ch] || []) for (let k = 2; k < s.length; k += 2) {
        const a = u + s[k - 2] * w, b = y + s[k - 1] * h, c = u + s[k] * w, d = y + s[k + 1] * h, l = Math.hypot(c - a, d - b) || 1, ex = (c - a) / l * t, ey = (d - b) / l * t;
        g.quadO(P(a - ex - ey, b - ey + ex, v), P(c + ex - ey, d + ey + ex, v), P(c + ex + ey, d + ey - ex, v), P(a - ex + ey, b - ey - ex, v), [0.93, 0.93, 0.91], inn);
      }
      u += w * 1.42;
    }
  }
  // the entrance building, the garden wall and the planter beside it, the way from the road, the second white building, the fence along the park's edge
  function entrance(ctx) {
    const { scen } = ctx, T = API.T, R = rng(4410), low = API.LOD.tier === 0, n = vrNear(VHOD[0], VHOD[1]), RR = World.ujarrasRastje || {}, own = RR.own || [], bare = RR.bare || [];
    if (n.i < 4 || n.i > T.N - 5) return null;
    let dx = T.px[n.i + 4] - T.px[n.i - 4], dz = T.pz[n.i + 4] - T.pz[n.i - 4]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
    // u along the driving direction, v to its left, towards the valley; line(u): the barrier line
    const ox = T.px[n.i], oz = T.pz[n.i], yaw = Math.atan2(dz, dx), X = (u, v) => ox + dx * u + dz * v, Z = (u, v) => oz + dz * u - dx * v, P = (u, y, v) => [X(u, v), y, Z(u, v)], Y = (u, v) => vrGround(X(u, v), Z(u, v));
    const line = (u) => { for (let v = 7; v < 26; v += 0.1) { const q = vrNear(X(u, v), Z(u, v)); if (q.i < 0 || q.dd > 0) return v; } return 26; };
    const g = scen.get(X(0, 20), Z(0, 20)), BOX = (u, y, v, w, h, d, col, top) => box(g, X(u, v), y, Z(u, v), w, h, d, yaw, col, top, true);
    const keep = (u0, v0, u1, v1, m) => bare.push([X((u0 + u1) / 2, (v0 + v1) / 2), Z((u0 + u1) / 2, (v0 + v1) / 2), dx, dz, (u1 - u0) / 2 + m, (v1 - v0) / 2 + m]);
    // the roof's front and back edges, the walls' front and back, the foot of the steps (heights estimated from the photograph)
    const vf = Math.max(line(-3.3), line(0), line(3.3)) + 0.5, vb = vf + 10.1, vw = vf + 0.7, ve = vb - 0.3, vm = (vw + ve) / 2, vs = vw - 1.2;
    let lo = 1e9, hi = -1e9; for (const u of [-2.7, 0.2, 3.1]) for (const v of [vs, vw, vm, ve]) { const y = Y(u, v); lo = Math.min(lo, y); hi = Math.max(hi, y); }
    const yV = Y(0.9, vs), yF = Math.max(yV + 0.56, hi + 0.05), yS = yF + 2.26, nst = Math.max(4, Math.round((yF - yV) / 0.15)), y0 = hi + 0.02;
    BOX(0.9, lo - 0.4, vm, 2.8, yF - lo + 0.4, ve - vw, [0.5, 0.49, 0.46], [0.72, 0.7, 0.65]);
    for (let k = 0; k < nst; k++) { const a = vs + 1.2 * k / nst, t = yF - (yF - yV) / nst * (nst - 1 - k); BOX(0.9, lo - 0.4, (a + vw) / 2, 2.8, t - lo + 0.4, vw - a, [0.36, 0.29, 0.24], [0.5, 0.41, 0.34]); }
    const block = (u0, v0, u1, v1) => { const C = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], inn = P((u0 + u1) / 2, yF + 1, (v0 + v1) / 2); for (let k = 0; k < 4; k++) wPlaster(g, P, C[k], C[(k + 1) & 3], lo - 0.4, y0, yS, inn, R); };
    block(-2.7, vw, -0.5, ve); block(2.3, vw, 3.1, vw + 0.9); block(2.9, vw + 0.9, 3.1, ve);
    for (const [a, b] of [[-0.5, 0.5], [2.3, 1.3]]) g.triO(P(a, yS - 0.4, vw), P(a, yS, vw), P(b, yS, vw), mul3(BELA, 0.86), P(0.9, yS - 0.2, vw + 4));   // (the shallow arch over the passage)
    BOX(-0.42, yF, vw + 0.6, 0.07, 2.05, 0.95, [0.17, 0.17, 0.18], [0.2, 0.2, 0.21]);   // (the folded gate)
    wRoof(g, X, Z, yaw, -3.3, vf, 3.3, vb, yS, 0.72, R);
    if (!low) for (const [w, u] of [['MIRADOR', -3.04], ['UJARRAS', 0.72]]) wName(g, P, w, u, yS + 0.17, vf - 0.04, 0.38, P(0, yS + 0.3, vf + 3));
    cyl(g, X(-2.2, vb - 1.6), yS + 0.3, Z(-2.2, vb - 1.6), 0.035, 3.4, 5, [0.62, 0.63, 0.64], [0.62, 0.63, 0.64]);
    keep(-4.1, vs, 3.3, vb, 0.15);
    // the garden wall beside it, straight and with a straight top, just outside the edge of the drivable ground, with a grey coping
    { const U0 = 3.1, U1 = 10.3, K = 6, W = [U0, U1].map((u) => line(u) + 1.95), at = (e, t) => e[0] + (e[1] - e[0]) * t; let d = 0, e = 0, yl = Infinity;
      for (let k = 0; k <= K; k++) d = Math.max(d, line(at([U0, U1], k / K)) + 1.95 - at(W, k / K)); W[0] += d; W[1] += d;
      const G = (t) => Y(at([U0, U1], t), at(W, t)), H = [G(0) + 2.3, G(1) + 2.3]; for (let k = 0; k <= K; k++) { const y = G(k / K); e = Math.max(e, y + 2.15 - at(H, k / K)); yl = Math.min(yl, y - 0.6); } H[0] += e; H[1] += e;
      const um = (U0 + U1) / 2, wm = (W[0] + W[1]) / 2, ym = (H[0] + H[1]) / 2, inn = P(um, ym + 0.045, wm + 0.1), C = [0.48, 0.48, 0.46], foot = (t) => G(t) + 0.04, top = (t) => at(H, t);
      wPlaster(g, P, [U0, W[0]], [U1, W[1]], yl, foot, top, P(um, ym - 1, wm + 2), R); wPlaster(g, P, [U0, W[0] + 0.2], [U1, W[1] + 0.2], yl, foot, top, P(um, ym - 1, wm - 2), R);
      const cap = (v0, y0, v1, y1, col) => g.quadO(P(U0 - 0.03, H[0] + y0, W[0] + v0), P(U1 + 0.03, H[1] + y0, W[1] + v0), P(U1 + 0.03, H[1] + y1, W[1] + v1), P(U0 - 0.03, H[0] + y1, W[0] + v1), col, inn);
      cap(-0.08, 0.09, 0.28, 0.09, [0.6, 0.6, 0.57]); cap(-0.08, 0, -0.08, 0.09, C); cap(0.28, 0, 0.28, 0.09, C);
      g.quadO(P(U1 + 0.03, H[1], W[1] - 0.08), P(U1 + 0.03, H[1], W[1] + 0.28), P(U1 + 0.03, H[1] + 0.09, W[1] + 0.28), P(U1 + 0.03, H[1] + 0.09, W[1] - 0.08), C, inn);
      BOX(U1 - 0.06, yl, W[1] + 0.1, 0.14, H[1] - yl, 0.2, BELA, BELAT); keep(U0, Math.min(W[0], W[1]) - 1.7, U1, Math.max(W[0], W[1]) + 0.4, 0.1); }
    // the planter before it: red ginger, blue and white hydrangeas
    { const a = 3.4, b = 6.2, v = Math.max(line(a), line(b)) + 0.95, ya = Math.min(Y(a, v), Y(b, v)), yt = Math.max(Y(a, v), Y(b, v)) + 0.92;
      BOX((a + b) / 2, ya - 0.3, v, b - a, yt - ya + 0.3, 1.1, mul3(BELA, 0.96), BELAT); BOX((a + b) / 2, yt - 0.02, v, b - a - 0.26, 0.05, 0.84, [0.2, 0.15, 0.11], [0.2, 0.15, 0.11]);
      for (let k = 0; k < 4; k++) { const u = a + 0.35 + k * 0.34, w = v + (R() - 0.5) * 0.4; own.push({ kind: 'ginger', x: X(u, w), z: Z(u, w), y: yt, h: 0.72 + R() * 0.25 });
        for (let q = 0; q < 3; q++) { const e = u + (R() - 0.5) * 0.35, f = w + (R() - 0.5) * 0.5; box(g, X(e, f), yt + 0.72 + R() * 0.3, Z(e, f), 0.09, 0.32, 0.09, R() * 3, [0.72, 0.05, 0.09], [0.86, 0.12, 0.12]); } }
      for (let k = 0; k < 4; k++) { const u = a + 1.75 + k * 0.28, w = v + (k & 1 ? 0.2 : -0.2); rock(g, X(u, w), yt + 0.15, Z(u, w), 0.3, 0.28, 0.3, R() * TAU, [0.14, 0.27, 0.1], R, 0.25); }
      for (let k = 0; k < (low ? 5 : 11); k++) { const u = a + 1.6 + R() * 1.05, w = v + (R() - 0.5) * 0.75; rock(g, X(u, w), yt + 0.4 + R() * 0.18, Z(u, w), 0.13, 0.11, 0.13, R() * TAU, k % 3 ? [0.4, 0.47, 0.76] : [0.86, 0.87, 0.9], R, 0.12); } }
    // the paved way to the steps (photo: paving before them; its course to the road is an assumption) and the one beside the long wall
    const vY = World.ujarrasObcestje && World.ujarrasObcestje.vergeY, H = (u, v) => { const x = X(u, v), z = Z(u, v), q = vrNear(x, z); return vY && q.i >= 0 && q.dd <= 0 ? vY(T, q.i, -1, Math.abs(q.lat)) : vrGround(x, z); };
    const slab = (u0, u1, a, b) => { const h = []; for (const p of [0, 0.5, 1]) for (const q of [0, 0.5, 1]) h.push(H(u0 + (u1 - u0) * p, a + (b - a) * q)); const yh = Math.max(...h) + 0.05, yl = Math.min(...h), k = 0.92 + R() * 0.13; BOX((u0 + u1) / 2, yl - 0.12, (a + b) / 2, u1 - u0 - 0.03, yh - yl + 0.16, b - a - 0.03, mul3([0.4, 0.39, 0.37], k), mul3([0.58, 0.57, 0.54], k)); };
    const vr = (T.wAt ? T.wAt(n.i) : T.w) + 0.25, nS = Math.max(1, Math.round((vs - vr) / 1.15)), dS = (vs - vr) / nS, nB = Math.max(1, Math.round((ve - vs) / 1.15)), dB = (ve - vs) / nB;
    for (let k = 0; k < nS; k++) for (const u of [-0.5, 0.9]) slab(u, u + 1.4, vr + k * dS, vr + (k + 1) * dS);
    for (let k = 0; k < nB; k++) slab(-4, -2.8, vs + k * dB, vs + (k + 1) * dB);
    keep(-0.5, vr, 2.3, vs, 0.1);
    // the second white building with the same roof (photo: behind at the left; its footprint, doors and use are inferred)
    const b = ctx.blds.find((q) => (q.x - DRUGA[0]) ** 2 + (q.z - DRUGA[1]) ** 2 < 1);
    if (b) {
      const c = Math.cos(b.ang), s = Math.sin(b.ang), X2 = (u, v) => b.x + c * u - s * v, Z2 = (u, v) => b.z + s * u + c * v, P2 = (u, y, v) => [X2(u, v), y, Z2(u, v)], a = b.L / 2, d = b.W / 2, g2 = scen.get(b.x, b.z);
      let l2 = 1e9, h2 = -1e9; for (const u of [-a, 0, a]) for (const v of [-d, d]) { const y = vrGround(X2(u, v), Z2(u, v)); l2 = Math.min(l2, y); h2 = Math.max(h2, y); }
      const f0 = h2 + 0.08, f1 = f0 + 2.5, K = [[-a + 0.35, -d + 0.3], [a - 0.35, -d + 0.3], [a - 0.35, d - 0.3], [-a + 0.35, d - 0.3]], in2 = P2(0, f0 + 1, 0), q = vrNear(b.x, b.z), w = (q.i >= 0 && (T.pz[q.i] - b.z) * c - (T.px[q.i] - b.x) * s < 0 ? -1 : 1) * (d - 0.27);
      for (let k = 0; k < 4; k++) wPlaster(g2, P2, K[k], K[(k + 1) & 3], l2 - 0.4, f0, f1, in2, R);
      const pane = (u, wd, yl, yh, col) => g2.quadO(P2(u - wd / 2, yl, w), P2(u + wd / 2, yl, w), P2(u + wd / 2, yh, w), P2(u - wd / 2, yh, w), col, in2);
      for (const u of [-a * 0.62, a * 0.3]) { pane(u, 0.95, f0, f0 + 2.05, [0.12, 0.2, 0.36]); pane(u + a * 0.3, 1.1, f0 + 1.7, f0 + 2.1, [0.15, 0.18, 0.2]); }
      wRoof(g2, X2, Z2, b.ang, -a, -d, a, d, f1, 0.55, R); bare.push([b.x, b.z, c, s, a + 0.2, d + 0.2]);
    }
    // the fence along the park's edge above the valley (its line: the park's outline in OpenStreetMap), in a mild zigzag, stopping at the buildings; behind it low red flowers and papayas
    const E = [[-1313.9, -95.3], [-1175.1, -122.9], [-1148.8, -129.3], [-1105.7, -113.5], [-1076.5, -121.4]], pts = [E[0]];
    for (let k = 1; k < E.length; k++) { const [ax, az] = E[k - 1], [bx, bz] = E[k], l = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.round(l / 9.6)); for (let q = 1; q <= m; q++) { const f = q / m, o = q < m ? (q & 1 ? 0.75 : -0.75) : 0; pts.push([ax + (bx - ax) * f - (bz - az) / l * o, az + (bz - az) * f + (bx - ax) / l * o]); } }
    const skip = (x, z) => (RR.inBare && RR.inBare(x, z, 0.3)) || ctx.blds.some((q) => q.own && (x - q.x) ** 2 + (z - q.z) ** 2 < (q.L * q.L + q.W * q.W) / 4), bays = wFence(scen, pts, undefined, skip);
    for (let k = 1; k < pts.length - 1; k++) {
      const [x, z] = pts[k], ex = pts[k + 1][0] - pts[k - 1][0], ez = pts[k + 1][1] - pts[k - 1][1], l = Math.hypot(ex, ez) || 1, nx = -ez / l, nz = ex / l; if (skip(x, z)) continue;   // (nx, nz: outwards, to the valley)
      own.push({ kind: 'boug', x: x + nx * 0.8, z: z + nz * 0.8, h: 0.55 + R() * 0.25, r: 0.4 + R() * 0.15, col: [1, 0.28, 0.3] });
      if (k % 3 === 1) own.push({ kind: 2, x: x + nx * 2.1, z: z + nz * 2.1, h: 2.8 + R() * 1.2, r: 1.5 });
    }
    return { yF, yS, vf, bays };
  }
  // the brink of the drop 370-432 m after the start, on the left: long arching grass, old dark stumps with bromeliads and palms whose heads stand about
  // level with the road, as on an openly licensed photograph taken there from this road (docs/proge/ujarras.md); which one stands where is an assumption
  function brink() {
    const RR = World.ujarrasRastje || {}, own = RR.own || [], bare = RR.bare || [], T = API.T, R = rng(4412), low = API.LOD.tier === 0, st = { cane: 0, stumps: 0, palms: 0 };
    const at = (m, d) => { const s = (T.startS + m) / T.ds, i = Math.round(s), al = (s - i) * T.ds, o = -(T.bl[i] + d); return [T.px[i] + T.nx[i] * o + T.tx[i] * al, T.pz[i] + T.nz[i] * o + T.tz[i] * al]; };
    for (let m = 370; m < 432; m += 6) { const q = at(m + 3, 2.15), i = Math.round((T.startS + m + 3) / T.ds); bare.push([q[0], q[1], -T.nz[i], T.nx[i], 3.6, 1.95, 1]); }   // (no broad-leaved undergrowth in the strip: only the grass)
    for (let k = low ? 130 : 260; k > 0; k--) { const d = 0.45 + R() * 3.5, q = at(368 + R() * 66, d), h = (0.8 + d * 0.16 + R() * 0.5) * (R() < 0.16 ? 1.35 : 1); own.push({ kind: 'cane', x: q[0], z: q[1], h, wild: true }); st.cane++; }
    for (const [m, d, h, r] of [[378, 1.2, 0.85, 0.3], [390, 0.9, 1.15, 0.36], [402, 0.95, 1.0, 0.4], [406, 1.7, 0.7, 0.3], [420, 1.1, 1.1, 0.33]]) { const q = at(m, d); own.push({ kind: 'stump', x: q[0], z: q[1], h, r, wild: true }); st.stumps++; }
    for (const [m, d, up] of [[383, 5.2, 0.6], [398, 6.5, 0.2], [413, 4.6, 1.0]]) { const q = at(m, d), e = at(m, 0), h = Math.max(2.4, vrGround(e[0], e[1]) + up - vrGround(q[0], q[1])); own.push({ kind: 'palm', x: q[0], z: q[1], h, wild: true }); st.palms++; }
    return st;
  }
  const W = 15, D = 9;   // (the terrace: along the road, out towards the valley, m)

  // the lookout, in its own frame: u along the road, v out towards the valley (from the nearest point of the road to the viewpoint)
  function lookout(scen) {
    const R = rng(2020), T = API.T, n = vrNear(MIRADOR[0], MIRADOR[1]); if (n.i < 0) return null;
    let ox = MIRADOR[0] - T.px[n.i], oz = MIRADOR[1] - T.pz[n.i]; const ol = Math.hypot(ox, oz) || 1; ox /= ol; oz /= ol;
    const tx = -oz, tz = ox;   // (along the road)
    // the terrace's middle: clear of the barrier on the inside of the bend (the near edge 1.5 m past it)
    const bar = Math.abs(n.lat) - n.dd, dC = Math.max(ol, bar + 1.5 + D / 2), cx = T.px[n.i] + ox * dC, cz = T.pz[n.i] + oz * dC;
    const X = (u, v) => cx + tx * u + ox * v, Z = (u, v) => cz + tz * u + oz * v, P = (u, y, v) => [X(u, v), y, Z(u, v)];
    const yaw = Math.atan2(tz, tx);   // (box's rot: its x along u)
    const g = scen.get(cx, cz);
    // the floor's height: above the highest ground under it, so the slope never shows through
    let top = -1e9, lo = 1e9;
    for (let a = -W / 2; a <= W / 2 + 0.01; a += W / 6) for (let b = -D / 2; b <= D / 2 + 0.01; b += D / 4) { const h = vrGround(X(a, b), Z(a, b)); top = Math.max(top, h); lo = Math.min(lo, h); }
    top += 0.25;
    const at = (u, v) => vrGround(X(u, v), Z(u, v));
    const BOX = (u, y, v, w, h, d, col, ct, rot) => box(g, X(u, v), y, Z(u, v), w, h, d, yaw + (rot || 0), col, ct, true);
    // the floor: terracotta tiles of 25 cm (their picture: SNOV), in 1.5 m squares each its own shade
    const tg = SNOV.get(cx, cz), NU = 10, NV = 6, du = W / NU, dv = D / NV;
    for (let a = 0; a < NU; a++) for (let b = 0; b < NV; b++) {
      const u0 = -W / 2 + a * du, v0 = -D / 2 + b * dv, k = (0.95 + R() * 0.07) / 0.8, c = [0.55 * k, 0.36 * k, 0.28 * k], uo = ((a * 5 + b * 7) % 16) * 0.5, V = (p, q) => SNOV.uv('tile', uo + p, q);
      tg.quadUp(P(u0, top, v0), P(u0 + du, top, v0), P(u0 + du, top, v0 + dv), P(u0, top, v0 + dv), [c, c, c, c], [V(0, 0), V(du, 0), V(du, dv), V(0, dv)]);
    }
    // the retaining wall round it, in 1.5 m panels down into the ground (rough grey stone, the valley side the tallest)
    const wall = (u0, v0, u1, v1) => {
      const L = Math.hypot(u1 - u0, v1 - v0), N = Math.max(1, Math.round(L / 1.5)), inn = [cx, top - 1, cz];
      for (let k = 0; k < N; k++) {
        const ua = u0 + (u1 - u0) * k / N, va = v0 + (v1 - v0) * k / N, ub = u0 + (u1 - u0) * (k + 1) / N, vb = v0 + (v1 - v0) * (k + 1) / N, t = 0.5 + R() * 0.1;
        const st = [t, t - 0.02, t - 0.05], ft = mul3(st, 0.72), y0 = Math.min(at(ua, va), at(ub, vb)) - 0.8, W1 = (f, y) => P(ua + (ub - ua) * f, y, va + (vb - va) * f);
        wBand(tg, 'stone', W1, 0, 1, u0 * 3 + v0 + L * k / N, L / N, y0, top - 0.12, top - 0.12 - 8, inn, ft, ft, st, st);   // (rough stones, darker towards the ground)
        g.quadO(P(ua, top - 0.12, va), P(ub, top - 0.12, vb), P(ub, top + 0.02, vb), P(ua, top + 0.02, va), [0.8, 0.78, 0.72], inn);   // (the coping)
      }
    };
    wall(-W / 2, -D / 2, W / 2, -D / 2); wall(W / 2, -D / 2, W / 2, D / 2); wall(W / 2, D / 2, -W / 2, D / 2); wall(-W / 2, D / 2, -W / 2, -D / 2);
    // the fence along the valley side and both ends (open towards the road), as on the photograph of the real lookout
    const e = 0.2;
    wFence(scen, [[-W / 2 + e, -D / 2 + 1.2], [-W / 2 + e, D / 2 - e], [W / 2 - e, D / 2 - e], [W / 2 - e, -D / 2 + 1.2]].map(([u, v]) => [X(u, v), Z(u, v)]), top);
    // the shelter (a »rancho«) at the west end: six timber posts, beams, a hipped roof of clay tiles in rows, a timber ceiling under it
    { const u0 = -W / 2 + 1.0, u1 = -1.2, v0 = -2.4, v1 = 3.0, um = (u0 + u1) / 2, vm = (v0 + v1) / 2, hP = 2.5, y1 = top + hP, wood = [0.42, 0.29, 0.18];
      for (const u of [u0, um, u1]) for (const v of [v0, v1]) { const q = P(u, 0, v); cyl(g, q[0], top, q[2], 0.12, hP, 6, wood, wood); }
      BOX(um, y1 - 0.02, v0, u1 - u0 + 0.3, 0.2, 0.18, wood); BOX(um, y1 - 0.02, v1, u1 - u0 + 0.3, 0.2, 0.18, wood);
      BOX(u0, y1 - 0.02, vm, 0.18, 0.2, v1 - v0 + 0.3, wood); BOX(u1, y1 - 0.02, vm, 0.18, 0.2, v1 - v0 + 0.3, wood);
      const o = 0.7, a0 = u0 - o, a1 = u1 + o, b0 = v0 - o, b1 = v1 + o, yE = y1 + 0.15, rise = 1.7, half = Math.min(a1 - a0, b1 - b0) / 2;
      const r0 = [a0 + half, yE + rise, (b0 + b1) / 2], r1 = [a1 - half, yE + rise, (b0 + b1) / 2];   // (the ridge: along u)
      const E = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], ins = P(um, yE, vm);
      const tile = () => { const w = 0.78 + R() * 0.34, d = (R() - 0.5) * 0.05; return [(0.45 * w + d) / 0.8, (0.235 * w + d * 0.6) / 0.8, (0.165 * w + d * 0.5) / 0.8]; };
      const lerp3 = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f];
      const PL = ([u, y, v]) => P(u, y, v);
      // each face from the eave up to the ridge in rows of tiles (the long sides quads, the hip ends triangles), a timber ceiling under it all
      const faces = [[E[0], E[1], r0, r1], [E[1], E[2], r1, r1], [E[2], E[3], r1, r0], [E[3], E[0], r0, r0]], NR = 11;
      for (const [ea, eb, ra, rb] of faces) {
        const A = [ea[0], yE, ea[1]], B = [eb[0], yE, eb[1]], under = [A, B, rb, ra].map(([x, y, z]) => PL([x, y - 0.04, z]));
        // (a closed dark layer under the rows: without it the floor showed through the steps between them)
        g.quadO(under[0], under[1], under[2], under[3], [0.17, 0.085, 0.06], ins);
        // (each row a little proud of the one above it, in half-metre pieces of their own shade: burnt clay, darker with lichen here and there)
        for (let k = 0; k < NR; k++) { const f0 = k / NR, f1 = (k + 1) / NR, a0 = lerp3(A, ra, f0), b0 = lerp3(B, rb, f0), a1 = lerp3(A, ra, f1), b1 = lerp3(B, rb, f1), n = Math.max(1, Math.round(Math.hypot(b0[0] - a0[0], b0[2] - a0[2]) / 0.5));
          a0[1] += 0.055; b0[1] += 0.055;
          const l0 = Math.hypot(b0[0] - a0[0], b0[2] - a0[2]), l1 = Math.hypot(b1[0] - a1[0], b1[2] - a1[2]), uo = (k * 1.25) % 8 + 8, V = (e, h) => SNOV.uv('clay', uo + e, h);   // (the tiles' channels run straight up the slope on the hips too)
          for (let q = 0; q < n; q++) { const p = q / n - 0.5, r = (q + 1) / n - 0.5; tg.quadO(PL(lerp3(a0, b0, q / n)), PL(lerp3(a0, b0, (q + 1) / n)), PL(lerp3(a1, b1, (q + 1) / n)), PL(lerp3(a1, b1, q / n)), tile(), ins, [V(l0 * p, 0), V(l0 * r, 0), V(l1 * r, 1), V(l1 * p, 1)]); } }
      }
      g.quadO(P(a0, yE - 0.02, b0), P(a1, yE - 0.02, b0), P(a1, yE - 0.02, b1), P(a0, yE - 0.02, b1), [0.52, 0.38, 0.25], P(um, yE + 5, vm));
      // a ridge tile along the top
      { const q0 = PL(r0), q1 = PL(r1), L = Math.hypot(q1[0] - q0[0], q1[2] - q0[2]) + 0.3; BOX((r0[0] + r1[0]) / 2, yE + rise - 0.05, r0[2], L, 0.14, 0.24, [0.4, 0.2, 0.14]); }
      // the picnic tables in its shade (a top on two legs, a bench each side)
      for (const u of [u0 + 1.3, u1 - 1.3]) for (const v of [vm]) {
        const tw = [0.5, 0.35, 0.22]; BOX(u, top + 0.72, v, 0.85, 0.06, 2.0, tw); BOX(u, top, v - 0.7, 0.7, 0.72, 0.08, tw); BOX(u, top, v + 0.7, 0.7, 0.72, 0.08, tw);
        for (const s of [-1, 1]) { BOX(u + s * 0.75, top + 0.42, v, 0.3, 0.05, 2.0, tw); BOX(u + s * 0.75, top, v - 0.7, 0.26, 0.42, 0.06, tw); BOX(u + s * 0.75, top, v + 0.7, 0.26, 0.42, 0.06, tw); }
      }
    }
    // benches along the balustrade, facing the valley (concrete legs, timber slats)
    for (const u of [1.0, 4.4]) { const v = D / 2 - 1.3; BOX(u - 0.65, top, v, 0.14, 0.42, 0.42, [0.7, 0.69, 0.66]); BOX(u + 0.65, top, v, 0.14, 0.42, 0.42, [0.7, 0.69, 0.66]); BOX(u, top + 0.42, v, 1.7, 0.06, 0.44, [0.48, 0.33, 0.2]); BOX(u, top + 0.5, v - 0.22, 1.7, 0.4, 0.05, [0.46, 0.31, 0.19]); }
    // the coin telescope by the rail
    { const u = 2.7, v = D / 2 - 0.8; BOX(u, top, v, 0.22, 1.05, 0.22, [0.3, 0.42, 0.36]); BOX(u, top + 1.05, v, 0.3, 0.26, 0.56, [0.28, 0.4, 0.34], null, 0.15); }
    // the kiosk at the east end (white plaster and the blue roof band of the real buildings, a dark serving hatch towards the terrace): no sign
    { const u = W / 2 - 1.9, v = -D / 2 + 2.4, w = 2.6, d = 2.2, h = 2.4;
      BOX(u, top, v, w, h, d, BELA, BELA); { const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]) => [u + p * (w / 2 + 0.005), v + q * (d / 2 + 0.005)]), RK = rng(4413); for (let k = 0; k < 4; k++) wPlaster(g, P, K[k], K[(k + 1) & 3], top, top, top + h, P(u, top + 1, v), RK); }
      BOX(u - w / 2 - 0.01, top + 1.0, v, 0.02, 0.8, 1.4, [0.16, 0.14, 0.12]); BOX(u - w / 2 - 0.25, top + 0.95, v, 0.5, 0.06, 1.6, [0.62, 0.6, 0.56]);
      wRoof(g, X, Z, yaw, u - w / 2 - 0.4, v - d / 2 - 0.35, u + w / 2 + 0.35, v + d / 2 + 0.35, top + h, 0.4, rng(4411)); }
    // the bougainvillea in planters either side of the entrance (towards the road); two flowering trees and two palms on the lawn round the
    // terrace (the plants themselves are drawn with the track's trees, js/world-ujarras-obcestje.js)
    const own = (World.ujarrasRastje && World.ujarrasRastje.own) || [], set = (kind, u, v, h, r) => own.push({ kind, x: X(u, v), z: Z(u, v), h, r });
    for (const u of [-W / 2 + 0.8, -3.0, 3.0, W / 2 - 4.0]) {
      const v = -D / 2 + 0.55; BOX(u, top, v, 1.5, 0.45, 0.7, [0.62, 0.58, 0.52]); BOX(u, top + 0.42, v, 1.36, 0.05, 0.56, [0.24, 0.18, 0.13]);
      for (const k of [-0.4, 0.35]) own.push({ kind: 'boug', x: X(u + k, v), z: Z(u + k, v), y: top + 0.42, h: 0.8 + R() * 0.3, r: 0.5 + R() * 0.12 });
    }
    set(4, -W / 2 - 4.2, 2.0, 7.6, 3.4); set(4, W / 2 + 4.0, 2.4, 6.8, 3.2);
    set('palm', W / 2 + 1.8, -D / 2 - 1.0, 6.4); set('palm', -W / 2 - 2.4, -D / 2 + 0.4, 5.4);
    // a few rocks where the wall meets the slope below
    for (let k = 0; k < 6; k++) { const u = -W / 2 + R() * W, v = D / 2 + 0.6 + R() * 1.2, q = P(u, 0, v); rock(g, q[0], vrGround(q[0], q[2]) - 0.2, q[2], 0.5 + R() * 0.6, 0.3 + R() * 0.3, 0.5 + R() * 0.5, R() * TAU, [0.5, 0.48, 0.44], R, 0.25); }
    return { x: cx, z: cz, top, lo, d: dC };
  }

  // the ruins of the old church of Ujarrás (17th century; OpenStreetMap's footprint, def.far.ruins: 29.0 x 14.7 m, its west end the front): roofless
  // walls of stone and brick ~1 m thick. OSM has no height: the heights a likeness after the photograph on Wikimedia Commons (README, Zasluge),
  // scaled by its door: the west front with a round-arched door (~4.8 m), a small round-headed window over it, two round windows in its sloping
  // shoulders (~8-10.4 m), a bell gable with two arched openings over the middle (~13.4 m); the side walls ~5-6 m, their tops broken, two windows
  // each and low sloping buttresses; a lawn round it and inside (the park), a gravel path to the door from the west (OSM's footways), shade trees
  const RUIN = {
    t: 1.0, side: 5.6, door: [1.2, 4.8],
    frontKnots: (L) => [-L / 2, -3.0, -2.6, 2.6, 3.0, L / 2],
    frontTop: (u, L) => { const a = Math.abs(u); return a < 2.6 ? 12.7 : a < 3.0 ? 10.4 : 10.4 - 2.4 * (a - 3.0) / (L / 2 - 3.0); },
    front: 3,   // (def.far.ruins' edge from its fourth corner to its first: the west end)
  };
  // a slab: the convex outline poly ([s, y], along d) pushed in t along n from the line through O
  function prism(g, O, d, n, poly, t, col) {
    const Pt = (s, y, w) => [O[0] + d[0] * s + n[0] * w, y, O[1] + d[1] * s + n[1] * w], m = poly.length;
    let cs = 0, cy = 0; for (const p of poly) { cs += p[0]; cy += p[1]; } const ins = Pt(cs / m, cy / m, t / 2);
    for (const w of [0, t]) for (let k = 1; k + 1 < m; k++) g.triO(Pt(poly[0][0], poly[0][1], w), Pt(poly[k][0], poly[k][1], w), Pt(poly[k + 1][0], poly[k + 1][1], w), col, ins);
    for (let k = 0; k < m; k++) { const p = poly[k], q = poly[(k + 1) % m]; g.quadO(Pt(p[0], p[1], 0), Pt(q[0], q[1], 0), Pt(q[0], q[1], t), Pt(p[0], p[1], t), col, ins); }
  }
  // a wall from s0 to s1 along d: from yb up to the broken line tp ([s, y], by s), with round-arched openings ({a, b: its sides; y0: its sill;
  // y1: its crown}) cut through it, in upright strips (each opening's: the wall under its sill and over its arch)
  function wallRun(g, O, d, n, t, s0, s1, yb, tp, opens, colF) {
    const top = (s) => { for (let k = 0; k + 1 < tp.length; k++) if (s <= tp[k + 1][0] + 1e-6) { const f = (s - tp[k][0]) / ((tp[k + 1][0] - tp[k][0]) || 1); return tp[k][1] + (tp[k + 1][1] - tp[k][1]) * f; } return tp[tp.length - 1][1]; };
    const cuts = [...new Set([s0, s1, ...tp.map((p) => p[0]), ...opens.flatMap((o) => [o.a, o.b])])].filter((s) => s >= s0 && s <= s1).sort((p, q) => p - q);
    for (let k = 0; k + 1 < cuts.length; k++) {
      const sa = cuts[k], sb = cuts[k + 1]; if (sb - sa < 0.005) continue;
      const op = opens.find((o) => o.a <= sa + 1e-6 && sb <= o.b + 1e-6);
      if (!op) { prism(g, O, d, n, [[sa, yb], [sb, yb], [sb, top(sb)], [sa, top(sa)]], t, colF()); continue; }
      const r = (op.b - op.a) / 2, c = (op.a + op.b) / 2, ys = op.y1 - r, col = colF();
      if (op.y0 > yb) prism(g, O, d, n, [[sa, yb], [sb, yb], [sb, op.y0], [sa, op.y0]], t, col);
      const ta = Math.acos(Math.max(-1, Math.min(1, (sa - c) / r))), tb = Math.acos(Math.max(-1, Math.min(1, (sb - c) / r))), K = Math.max(2, Math.ceil((ta - tb) / 0.3));
      for (let q = 0; q < K; q++) { const t0 = ta + (tb - ta) * q / K, t1 = ta + (tb - ta) * (q + 1) / K, u0 = c + r * Math.cos(t0), u1 = c + r * Math.cos(t1);
        prism(g, O, d, n, [[u0, ys + r * Math.sin(t0)], [u1, ys + r * Math.sin(t1)], [u1, top(u1)], [u0, top(u0)]], t, col); }
    }
  }
  // the near model (in the scenery's chunks: drawn whenever the camera's far plane reaches it, ~520 m from the road; irFar's copy past that)
  function ruins(scen, gf) {
    const Rp = API.T.def.far && API.T.def.far.ruins; if (!Rp || Rp.length !== 8) return null;
    const c = [0, 1, 2, 3].map((k) => [Rp[2 * k], Rp[2 * k + 1]]), R = rng(1693), t = RUIN.t;
    let eU = [(c[1][0] - c[0][0] + c[2][0] - c[3][0]) / 2, (c[1][1] - c[0][1] + c[2][1] - c[3][1]) / 2]; const L = Math.hypot(eU[0], eU[1]); eU = [eU[0] / L, eU[1] / L];
    const eV = [-eU[1], eU[0]], W = (Math.hypot(c[2][0] - c[1][0], c[2][1] - c[1][1]) + Math.hypot(c[0][0] - c[3][0], c[0][1] - c[3][1])) / 2;
    const C0 = [(c[0][0] + c[1][0] + c[2][0] + c[3][0]) / 4, (c[0][1] + c[1][1] + c[2][1] + c[3][1]) / 4];
    const at = (u, v) => [C0[0] + eU[0] * u + eV[0] * v, C0[1] + eU[1] * u + eV[1] * v], neg = (a) => [-a[0], -a[1]];
    const G = gf || vrGround, g = scen.get(C0[0], C0[1]);
    let yF = 0, yLo = Infinity; for (const [u, v] of [[0, 0], [-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]]) { const [x, z] = at(u, v), h = G(x, z); yF += h / 5; yLo = Math.min(yLo, h); }
    const yb = yLo - 1.2;   // (the walls' foot under the lawn: the far ground behind everything near never hides it)
    const colF = () => { const k = 0.88 + R() * 0.2; return R() < 0.3 ? [0.6 * k, 0.4 * k, 0.31 * k] : [0.58 * k, 0.55 * k, 0.49 * k]; };   // (grey stone, patches of red-brown brick)
    const rag = (s0, s1, h0, h1, j) => { const p = [[s0, yF + h0]]; for (let s = s0 + 2.5 + R() * 1.5; s < s1 - 2; s += 2.5 + R() * 1.8) p.push([s, yF + h0 + (h1 - h0) * R() - (R() < 0.25 ? j : 0)]); p.push([s1, yF + h0]); return p; };
    // the long walls (their outer faces on OSM's outline), two windows each, three buttresses each
    for (const sv of [-1, 1]) {
      const O = at(-L / 2, sv * W / 2), n = sv < 0 ? eV : neg(eV), win = [9.5, 19.5].map((s) => ({ a: s - 0.55, b: s + 0.55, y0: yF + 2.6, y1: yF + 4.5 }));
      wallRun(g, O, eU, n, t, 0, L, yb, rag(0, L, RUIN.side - 0.4, RUIN.side + 0.4, 0.7), win, colF);
      for (const s of [4.5, 14.5, 24.5]) prism(g, [O[0] + eU[0] * (s - 0.5), O[1] + eU[1] * (s - 0.5)], neg(n), eU, [[-0.2, yb], [1.5, yb], [1.5, yF + 1.0], [-0.2, yF + 3.6]], 1.0, colF());
    }
    // the west front: the door, the window over it and the round windows; above it the shoulders and the bell gable with its two openings
    { const O = at(-L / 2, -W / 2), m = W / 2, tpF = RUIN.frontKnots(W).map((u) => [u + m, yF + RUIN.frontTop(u, W)]);
      wallRun(g, O, eV, eU, t, t, W - t, yb, [[t, yF + 5.4], [W - t, yF + 5.4]], [{ a: m - RUIN.door[0], b: m + RUIN.door[0], y0: yF - 0.05, y1: yF + RUIN.door[1] }], colF);
      wallRun(g, O, eV, eU, t, t, W - t, yF + 5.4, tpF, [{ a: m - 0.5, b: m + 0.5, y0: yF + 6.2, y1: yF + 7.6 }, { a: m - 1.45, b: m - 0.55, y0: yF + 10.9, y1: yF + 12.0 }, { a: m + 0.55, b: m + 1.45, y0: yF + 10.9, y1: yF + 12.0 }], colF);
      prism(g, O, eV, eU, [[m - 2.6, yF + 12.7], [m + 2.6, yF + 12.7], [m, yF + 13.4]], t, colF());
      const Pt = (s, y, w) => [O[0] + eV[0] * s + eU[0] * w, y, O[1] + eV[1] * s + eU[1] * w], dk = [0.13, 0.12, 0.11];
      for (const so of [-5.0, 5.0]) for (const w of [-0.02, t + 0.02]) { const ins = Pt(m + so, yF + 8.3, t / 2);   // (the round windows: dark discs on both faces)
        for (let k = 0; k < 8; k++) { const a0 = k / 8 * TAU, a1 = (k + 1) / 8 * TAU; g.triO(Pt(m + so, yF + 8.3, w), Pt(m + so + 0.42 * Math.cos(a0), yF + 8.3 + 0.42 * Math.sin(a0), w), Pt(m + so + 0.42 * Math.cos(a1), yF + 8.3 + 0.42 * Math.sin(a1), w), dk, ins); } }
    }
    // the east end (the chancel's wall, lower and broken), a small window high in it
    wallRun(g, at(L / 2, -W / 2), eV, neg(eU), t, t, W - t, yb, rag(t, W - t, 5.0, 6.2, 0.6), [{ a: W / 2 - 0.6, b: W / 2 + 0.6, y0: yF + 3.0, y1: yF + 4.6 }], colF);
    // the lawn round it and inside (on the far view's own ground: the near terrain ends ~290-340 m off the road), the gravel path to the door
    const M = 8, st = 2.5, P = (u, v, dy) => { const [x, z] = at(u, v); return [x, G(x, z) + dy, z]; };
    for (let u = -L / 2 - M; u < L / 2 + M - 0.01; u += st) for (let v = -W / 2 - M; v < W / 2 + M - 0.01; v += st) {
      const k = 0.92 + R() * 0.12, cg = [0.38 * k, 0.52 * k, 0.24 * k]; g.quadUp(P(u, v, 0.04), P(u + st, v, 0.04), P(u + st, v + st, 0.04), P(u, v + st, 0.04), [cg, cg, cg, cg]); }
    { const cp = [0.66, 0.62, 0.55]; for (let u = -L / 2 - M; u < -L / 2 - 0.01; u += st) g.quadUp(P(u, -1.1, 0.09), P(u + st, -1.1, 0.09), P(u + st, 1.1, 0.09), P(u, 1.1, 0.09), [cp, cp, cp, cp]); }
    // the shade trees of the park round it
    for (const [u, v, h] of [[-21, 12, 15], [-20, -13, 13], [2, -13.5, 16], [19, 13, 14], [21, -12, 12]]) {
      const [x, z] = at(u, v), y = G(x, z); cyl(g, x, y - 0.3, z, 0.38, h * 0.5 + 0.3, 6, [0.38, 0.32, 0.25], null, 0.24);
      for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + R(), r = k ? h * 0.24 : 0; puff(g, x + Math.cos(a) * r, y + h * (k ? 0.66 : 0.8), z + Math.sin(a) * r, h * (k ? 0.22 : 0.28), 0.7, [0.2 + R() * 0.05, 0.33 + R() * 0.05, 0.14], R, 0.3, 0.7, 1.15); }
    }
    return { x: C0[0], z: C0[1], y: yF, L, W, verts: g.P.length / 3 };
  }

  /* ---- the houses along the road (def.bld, S.ownHouse): the measured footprints and the storeys the user chose, drawn as the plain houses of
     the country: plastered walls, a low roof of ribbed metal sheet with wide eaves, a covered porch on the side of the road. The sheet is the
     one thing a source gives (97 % of Costa Rica's roofs, MICS 2011, see docs/proge/ujarras.md, »Razlike«); the pitch, the colours, the
     windows and the porch are an assumption, the sheds among the smallest footprints too. The cemetery's vaults stay the cemetery's
     (js/world-ujarras-zeleznica.js) ---- */
  const FLOOR = 2.75, SHEET = 8;   // (a storey's height; the metres one turn of the sheet's picture covers)
  let sheetTex = null;
  // the metal sheet: ribs every 25 cm down the slope, sheets 1 m wide of slightly different age, their laps, rust and dirt running down; written
  // as numbers (a painted canvas is slow without a graphics card); the colour is the vertices', the mean of the picture is 0.8
  function sheet() {
    if (sheetTex || typeof ImageData === 'undefined') return sheetTex;
    const Z = 512, M = Z / SHEET, D = new Uint8Array(Z * Z * 4), RS = rng(71), n = SHEET, tone = [], rust = [], lap = [], fl = new Float32Array(Z);
    for (let k = 0; k < n; k++) { tone.push(0.9 + RS() * 0.2); rust.push(RS() < 0.45 ? 0.25 + RS() * 0.6 : RS() * 0.15); lap.push(Math.floor(RS() * Z)); }
    for (let x = 0; x < Z; x++) fl[x] = RS();   // (one streak's strength per column, smoothed below)
    const st = (x) => (fl[(x + Z - 1) % Z] + 2 * fl[x] + fl[(x + 1) % Z]) / 4, G = 16, lat = Array.from({ length: G * G }, () => RS());
    const nz = (x, y) => { const u = x / Z * G, v = y / Z * G, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, L = (p, q) => lat[(q & (G - 1)) * G + (p & (G - 1))]; const s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b); return (L(i, j) * (1 - s) + L(i + 1, j) * s) * (1 - t) + (L(i, j + 1) * (1 - s) + L(i + 1, j + 1) * s) * t; };
    for (let y = 0; y < Z; y++) for (let x = 0; x < Z; x++) {
      const k = Math.floor(x / M) % n, rb = (x % 16) / 16, l = ((y - lap[k]) % (Z / 2) + Z / 2) % (Z / 2), q = (y * Z + x) * 4;
      let v = tone[k] * (rb < 0.16 ? 1.16 : rb < 0.3 ? 0.72 : 0.96 + 0.05 * RS());                 // (a rib: its bright crest and its shadow)
      if (x % M < 1.2) v *= 0.72; if (l < 2) v *= 0.7; else if (l < 5) v *= 1.06;                  // (the laps, along and across)
      const r = Math.max(0, Math.min(1, (st(x) * 1.5 - 0.45) * (0.35 + 0.9 * nz(x, y)) * 1.6 * rust[k] + Math.max(0, nz(x + 90, y + 40) - 0.72) * 1.8 * rust[k] + (l < 26 ? (26 - l) / 26 * rust[k] * 0.55 : 0)));
      v *= 0.8 * (0.9 + 0.2 * nz(x * 3, y));
      D[q] = 255 * Math.min(1, v * (1 - r * 0.22)); D[q + 1] = 255 * Math.min(1, v * (1 - r * 0.5)); D[q + 2] = 255 * Math.min(1, v * (1 - r * 0.66)); D[q + 3] = 255;
    }
    const t = sheetTex = new THREE.DataTexture(D, Z, Z, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }

  const WALLS = [[0.9, 0.87, 0.78], [0.9, 0.9, 0.86], [0.88, 0.74, 0.58], [0.86, 0.76, 0.5], [0.64, 0.79, 0.72], [0.68, 0.77, 0.83], [0.82, 0.6, 0.48], [0.72, 0.79, 0.6], [0.88, 0.85, 0.8]];
  const ROOFS = [[0.43, 0.2, 0.15], [0.59, 0.61, 0.62], [0.46, 0.25, 0.18], [0.55, 0.57, 0.57], [0.52, 0.45, 0.38], [0.3, 0.41, 0.34], [0.39, 0.19, 0.16], [0.61, 0.62, 0.61]];   // (the bare sheets no paler: a slope facing the sun burnt out to white)
  function houses(ctx) {
    const { scen, out, root } = ctx, T = API.T, low = API.LOD.tier === 0, vault = World.ujarrasPrehod && World.ujarrasPrehod.vault, inPark = World.ujarrasObcestje && World.ujarrasObcestje.inPark, st = { n: 0, porch: 0, sheds: 0, ranchos: 0 };
    const mulc = (c, f) => [c[0] * f, c[1] * f, c[2] * f], pieces = new Map();
    const roofBuf = (x, z) => { const k = Math.floor(x / 160) + ',' + Math.floor(z / 160); let b = pieces.get(k); if (!b) pieces.set(k, b = { p: [], n: [], u: [], c: [], i: [] }); return b; };
    for (const b of ctx.blds) {
      if (!b.own || (vault && vault(b.x, b.z)) || [DRUGA, ZADAJ].some((q) => (b.x - q[0]) ** 2 + (b.z - q[1]) ** 2 < 1)) continue;   // (the last two: entrance())
      const RH = rng(Math.abs(Math.round(b.x * 13 + b.z * 7)) + 5), c = Math.cos(b.ang), s = Math.sin(b.ang), g = scen.get(b.x, b.z), rb = roofBuf(b.x, b.z);
      const L = b.L, D = b.W, area = L * D, at = (u, v) => [b.x + c * u - s * v, b.z + s * u + c * v], P = (u, v, y) => { const q = at(u, v); return [q[0], y, q[1]]; };
      let lo = 1e9, hi = -1e9; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 0]]) { const q = at(u * L / 2, v * D / 2), y = vrGround(q[0], q[1]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      const nr = vrNear(b.x, b.z), fl = b.hgt ? Math.max(1, Math.min(3, Math.round(b.hgt / 2.9))) : 1, shed = area < 24 || (area < 42 && RH() < 0.35), hall = area > 420;
      // the park at the lookout (its outline: OpenStreetMap): its small footprints are open shelters, a roof on posts (the footprint is the roof's, as measured
      // from above; that they are shelters is inferred from their size and place, their shape is an assumption)
      const rancho = !!inPark && fl === 1 && area < 80 && inPark(b.x, b.z);
      // the side of the road: +1 or -1 along v (the long walls), the porch and the door stand there
      const rx = nr.i >= 0 ? T.px[nr.i] - b.x : c, rz = nr.i >= 0 ? T.pz[nr.i] - b.z : s, F = -s * rx + c * rz >= 0 ? 1 : -1, dist = Math.hypot(rx, rz);
      const wall = shed ? (RH() < 0.5 ? [0.5, 0.42, 0.33] : [0.6, 0.61, 0.6]) : WALLS[Math.floor(RH() * WALLS.length)].map(v => v * (0.94 + RH() * 0.1)), roof = ROOFS[Math.floor(RH() * ROOFS.length)].map(v => v * (0.92 + RH() * 0.16) * (shed ? 0.78 : 1));   // (a shed's one slope faces the sun: a weathered, darker sheet)
      const y0 = hi + 0.12, H = shed ? 2.3 : hall ? Math.max(4.2, fl * FLOOR) : fl * FLOOR, yT = y0 + H, mid = P(0, 0, y0 + H / 2), trim = RH() < 0.6 ? [0.92, 0.92, 0.89] : mulc(roof, 0.85), base = [0.52, 0.5, 0.46];
      // what the walls are of (a draw of its own, the house's others stay as they were): plaster, slabs between posts, boards on some of the small ones; a shed of boards or sheet. The base
      // down the slope is bare block. No source says which house is of which (docs/proge/ujarras.md, »Razlike«)
      const RM = rng(Math.abs(Math.round(b.x * 5 + b.z * 11)) + 505), rm = RM(), band = shed ? (wall[2] > 0.5 ? null : 'boards') : rm < 0.3 ? 'prefab' : rm < 0.42 && fl === 1 && area < 130 ? 'boards' : 'plaster', tg = SNOV.get(b.x, b.z); let um = RM() * 8; const RD = rng(Math.abs(Math.round(b.x * 3 + b.z * 17)) + 77);   // (RD: the walls' own small things)
      if (band) st[band] = (st[band] || 0) + 1;
      // the walls: the concrete base down the slope, the splashed foot, the plaster in bays of slightly different age, the shade under the eaves
      const face = (a, d, len) => {
        const nB = Math.max(1, Math.min(6, Math.round(len / 3.4))), W0 = (t, y) => { const u = a[0] + (d[0] - a[0]) * t, v = a[1] + (d[1] - a[1]) * t; return P(u, v, y); };
        const u0 = um; um += len; wBand(tg, 'block', W0, 0, 1, u0, len, lo - 0.4, y0 + 0.02, y0 + 0.02 - 20, mid, mulc(base, 0.62), mulc(base, 0.62), base, base);
        let k0 = 0.96 + RH() * 0.06;
        for (let k = 0; k < nB; k++) {
          const t0 = k / nB, t1 = (k + 1) / nB, k1 = 0.93 + RH() * 0.1, A = (f, q) => [wall[0] * f * q, wall[1] * f * q * 0.995, wall[2] * f * q * 0.97], yb = y0 + 0.55, yt = yT - 0.45;
          const row = (ya, yc, a0, a1, c0, c1) => { if (band) wBand(tg, band, W0, t0, t1, u0, len, ya, yc, y0, mid, a0, a1, c0, c1); else g.quadO(W0(t0, ya), W0(t1, ya), W0(t1, yc), W0(t0, yc), wall, mid, null, [a0, a1, c1, c0]); };
          row(y0, yb, A(k0, 0.7), A(k1, 0.66), A(k0, 0.97), A(k1, 0.97)); row(yb, yt, A(k0, 0.97), A(k1, 0.97), A(k0, 1), A(k1, 1)); row(yt, yT, A(k0, 1), A(k1, 1), A(k0, 0.7), A(k1, 0.7)); k0 = k1;
        }
      };
      const C4 = [[-L / 2, -D / 2], [L / 2, -D / 2], [L / 2, D / 2], [-L / 2, D / 2]]; if (!rancho) for (let k = 0; k < 4; k++) face(C4[k], C4[(k + 1) & 3], k & 1 ? D : L);
      // a flat piece on a wall: side 0/2 the long walls (v = -D/2, +D/2), 1/3 the ends; from t (m along it), its width, height range, offset off the wall
      const flat = (side, t, w, ya, yb, o, col, col2) => {
        const long = !(side & 1), sg = side === 0 ? -1 : side === 2 ? 1 : side === 1 ? 1 : -1, q = (e, y) => long ? P(e, sg * (D / 2 + o), y) : P(sg * (L / 2 + o), e, y);
        g.quadO(q(t - w / 2, ya), q(t + w / 2, ya), q(t + w / 2, yb), q(t - w / 2, yb), col, mid, null, col2 ? [col, col, col2, col2] : undefined);
      };
      const glass = [0.13, 0.17, 0.19], glass2 = [0.3, 0.37, 0.4], frame = RH() < 0.55 ? [0.9, 0.9, 0.87] : [0.45, 0.4, 0.34];
      const window = (side, t, y, w, h) => { flat(side, t, w + 0.16, y - 0.08, y + h + 0.08, 0.03, frame); const n = low || w < 0.9 ? 1 : 2, pw = w / n; for (let k = 0; k < n; k++) flat(side, t - w / 2 + pw * (k + 0.5), pw - 0.05, y, y + h, 0.05, glass, glass2); if (!low) flat(side, t, w + 0.3, y - 0.17, y - 0.08, 0.09, mulc(wall, 0.8)); };
      const fs = F > 0 ? 2 : 0;
      // an open shelter of the park: a concrete slab, posts under the eaves with a beam on them, a table and two benches
      const shelter = () => {
        const wood = [0.4, 0.29, 0.2], mulw = mulc(wood, 0.8), a = L / 2 - 0.35, d = D / 2 - 0.35, nL = Math.max(1, Math.round(2 * a / 3.2)), nD = Math.max(1, Math.round(2 * d / 3.6)), y1 = yT + 0.02, put = (u, v, y, sx, sy, sz, col, top, nb) => { const q = at(u, v); box(g, q[0], y, q[1], sx, sy, sz, b.ang, col, top, nb); };
        put(0, 0, lo - 0.3, L - 0.3, y0 - lo + 0.3, D - 0.3, [0.5, 0.48, 0.44], [0.6, 0.57, 0.52], true);
        for (let k = 0; k <= nL; k++) for (const v of [-d, d]) put(-a + 2 * a * k / nL, v, y0 - 0.02, 0.16, y1 - y0, 0.16, wood, null, true);
        for (let k = 1; k < nD; k++) for (const u of [-a, a]) put(u, -d + 2 * d * k / nD, y0 - 0.02, 0.16, y1 - y0, 0.16, wood, null, true);
        for (const v of [-d, d]) put(0, v, yT - 0.18, 2 * a + 0.16, 0.2, 0.12, mulw); for (const u of [-a, a]) put(u, 0, yT - 0.18, 0.12, 0.2, 2 * d + 0.16, mulw);
        if (low || a < 1.2 || d < 0.9) return;
        const n = Math.min(2, Math.max(1, Math.floor(2 * a / 3.4))); for (let k = 0; k < n; k++) {
          const u = -a + 2 * a * (k + 0.5) / n, top = [0.62, 0.6, 0.55], leg = [0.5, 0.48, 0.45]; put(u, 0, y0 + 0.7, 1.7, 0.08, 0.72, top); put(u, 0, y0, 1.1, 0.7, 0.16, leg, null, true);
          for (const sg of [-1, 1]) { put(u, sg * 0.72, y0 + 0.4, 1.7, 0.07, 0.28, top); put(u, sg * 0.72, y0, 1.1, 0.4, 0.12, leg, null, true); }
        }
      };
      // a shed's walls: upright boards of uneven tone, or ribbed sheet with a lap joint and rust at the foot; posts at the corners, a framed plank door, a small opening
      const boards = (td, dw) => {
        const RB = rng(Math.abs(Math.round(b.x * 7 + b.z * 3)) + 91), tin = wall[2] > 0.5, post = mulc(wall, tin ? 0.78 : 1.32), door = [0.42, 0.34, 0.25], q1 = (fs + 1) & 3;
        for (let q = 0; q < 4; q++) {
          const len = q & 1 ? D : L, n = Math.max(3, Math.round(len / (tin ? 0.42 : 0.27))), w = len / n;
          for (let k = 0; k < n; k++) {
            const t = -len / 2 + w * (k + 0.5), c = mulc(wall, tin ? (k & 1 ? 0.84 : 1.08) * (0.96 + RB() * 0.08) : 0.76 + RB() * 0.5), r = RB() * 0.5;
            if (tin) { flat(q, t, w, y0 + 0.02, y0 + 0.6, 0.02, [c[0] * 0.8, c[1] * (0.72 - r * 0.2), c[2] * (0.62 - r * 0.4)], c); flat(q, t, w, y0 + 0.6, yT, 0.02, c); } else flat(q, t, w - 0.03, y0 + 0.03, yT, 0.02, mulc(c, 0.7), c);
          }
          if (tin) flat(q, 0, len, y0 + 1.3, y0 + 1.35, 0.03, mulc(wall, 0.62));
          for (const e of [-1, 1]) flat(q, e * (len / 2 - 0.06), 0.14, y0, yT, 0.035, post);
        }
        for (let k = 0; k < 4; k++) flat(fs, td - dw / 2 + dw * (k + 0.5) / 4, dw / 4 - 0.025, y0 + 0.03, y0 + 1.93, 0.055, mulc(door, 0.8 + RB() * 0.4));
        for (const y of [0.4, 1.45]) flat(fs, td, dw * 0.92, y0 + y, y0 + y + 0.12, 0.07, mulc(door, 1.2)); for (const e of [-1, 1]) flat(fs, td + e * (dw / 2 + 0.05), 0.1, y0, y0 + 2.04, 0.06, post); flat(fs, td, dw + 0.2, y0 + 1.95, y0 + 2.05, 0.065, post);
        if ((q1 & 1 ? D : L) > 1.8) { flat(q1, 0, 0.76, y0 + 1.12, y0 + 1.74, 0.05, post); flat(q1, 0, 0.58, y0 + 1.21, y0 + 1.65, 0.065, [0.09, 0.09, 0.08]); }
      };
      if (rancho) { shelter(); st.ranchos++; } else if (shed) { const td = (RH() - 0.5) * L * 0.4, dw = Math.min(1.1, L * 0.4); flat(fs, td, dw, y0, y0 + 1.95, 0.04, [0.26, 0.21, 0.16]); if (!low && dist < 120) boards(td, dw); st.sheds++; }
      else for (let q = 0; q < 4; q++) {
        const len = q & 1 ? D : L, back = q !== fs && !(q & 1), nW = Math.max(1, Math.round((len - 1.2) / (hall ? 4.6 : 3.1))), step = len / nW;
        const door = q === fs ? Math.floor(RH() * nW) : -1;
        for (let f = 0; f < (hall ? 1 : fl); f++) for (let k = 0; k < nW; k++) {
          const t = -len / 2 + step * (k + 0.5), y = y0 + f * FLOOR, r = RH();
          if (f === 0 && k === door) { flat(q, t, 1.12, y, y + 2.16, 0.03, frame); flat(q, t, 0.92, y, y + 2.08, 0.05, r < 0.5 ? [0.36, 0.22, 0.13] : [0.72, 0.72, 0.7]); continue; }
          if (r < (back ? 0.35 : q & 1 ? 0.45 : 0.12)) continue;
          if (r > 0.86 && !hall) window(q, t, y + 1.55, 0.6, 0.55); else window(q, t, y + 0.95, Math.min(step - 0.7, hall ? 2.2 : 1.1 + RH() * 0.6), 1.15);
        }
        // a string course between the storeys on some of the taller houses
        if (fl > 1 && !hall) for (let f = 1; f < fl; f++) { const yf = y0 + f * FLOOR; flat(q, 0, len + 0.06, yf - 0.16, yf + 0.04, 0.05, mulc(wall, area % 1 < 0.5 ? 0.86 : 0.74));
          if (!low) for (let k = 0, m = Math.max(2, Math.round(len / 2.6)); k < m; k++) { const w = 0.3 + RD() * 0.6; flat(q, -len / 2 + len * (k + 0.2 + 0.6 * RD()) / m, w, yf - 0.17 - 0.5 - RD() * 0.9, yf - 0.16, 0.012, wall, mulc(wall, 0.8)); } }   // (rain run down from the ledge)
        // the gutter's downpipe at one corner of each long wall; a plinth in a darker coat on the taller ones
        if (!hall && !(q & 1)) flat(q, (q ? 1 : -1) * (len / 2 - 0.16), 0.1, y0 + 0.1, yT - 0.05, 0.07, mulc(trim, 0.86));
        if (fl > 1 && !hall && q !== fs) flat(q, 0, len + 0.04, y0, y0 + 0.62, 0.022, mulc(wall, 0.62), mulc(wall, 0.72));
      }
      // ---- the roof: a body 14 cm thick (its shadow comes from its underside); the ribs run down the slope
      const ov = rancho ? 0 : shed ? 0.3 : 0.75, og = rancho ? 0 : shed ? 0.25 : 0.55, mono = !rancho && (shed || (area < 60 && RH() < 0.35)), hip = rancho ? L / D < 1.7 : !mono && !hall && L / D < 2.2 && RH() < 0.38, tan = Math.tan((mono ? 8 + RH() * 5 : rancho ? 19 + RH() * 5 : hall ? 11 : 13 + RH() * 7) * Math.PI / 180), th = 0.14;
      const slope = (pts, dir) => {   // (pts [u, v, y] convex, dir [du, dv] down the slope)
        const up = pts.map(q => P(q[0], q[1], q[2])), n0 = rb.p.length / 3, e1 = [up[1][0] - up[0][0], up[1][1] - up[0][1], up[1][2] - up[0][2]], e2 = [up[2][0] - up[0][0], up[2][1] - up[0][1], up[2][2] - up[0][2]];
        let nx = e1[1] * e2[2] - e1[2] * e2[1], ny = e1[2] * e2[0] - e1[0] * e2[2], nz = e1[0] * e2[1] - e1[1] * e2[0]; const l = Math.hypot(nx, ny, nz) * (ny < 0 ? -1 : 1); nx /= l; ny /= l; nz /= l;
        const shift = RH() * 8; pts.forEach((q, k) => { const dn = q[0] * dir[0] + q[1] * dir[1], ac = -q[0] * dir[1] + q[1] * dir[0], f = 1; rb.p.push(...up[k]); rb.n.push(nx, ny, nz); rb.u.push((ac + shift) / SHEET, dn * Math.hypot(1, tan) / SHEET); rb.c.push(roof[0] * f / 0.8, roof[1] * f / 0.8, roof[2] * f / 0.8); });
        for (let k = 1; k + 1 < pts.length; k++) ny < 0 ? 0 : rb.i.push(n0, l < 0 ? n0 + k + 1 : n0 + k, l < 0 ? n0 + k : n0 + k + 1);
        for (let k = 1; k + 1 < pts.length; k++) g.triO(...[0, k, k + 1].map(j => [up[j][0], up[j][1] - th, up[j][2]]), [0.3, 0.27, 0.24], [up[0][0], up[0][1] + 5, up[0][2]]);
      };
      const fascia = (a, d) => { const p = P(...a), q = P(...d), m = P(0, 0, (a[2] + d[2]) / 2); g.quadO([p[0], p[1] - th - 0.03, p[2]], [q[0], q[1] - th - 0.03, q[2]], [q[0], q[1] + 0.015, q[2]], [p[0], p[1] + 0.015, p[2]], trim, m); };
      const U = L / 2 + og, V = D / 2 + ov, gab = (sg, A, yA) => { const V = (v, h) => SNOV.uv(band || 'plaster', um + v, h), a = [P(sg * L / 2, -D / 2, yT), P(sg * L / 2, D / 2, yT), P(sg * L / 2, A, yA)]; if (band) tg.triO(...a, mulc(wall, 1.12), mid, null, null, V(-D / 2, 0), V(D / 2, 0), V(A, yA - yT)); else g.triO(...a, mulc(wall, 0.9), mid); };
      if (mono) {   // (one slope, high on the side of the road)
        const yy = (v) => yT + th + 0.02 + (v * F + D / 2) * tan, Q = [[-U, -V], [U, -V], [U, V], [-U, V]].map(q => [q[0], q[1], yy(q[1])]); slope(Q, [0, -F]); for (let k = 0; k < 4; k++) fascia(Q[k], Q[(k + 1) & 3]);
        for (const sg of [-1, 1]) gab(sg, F * D / 2, yT + D * tan); g.quadO(P(-L / 2, F * D / 2, yT), P(L / 2, F * D / 2, yT), P(L / 2, F * D / 2, yT + D * tan), P(-L / 2, F * D / 2, yT + D * tan), mulc(wall, 0.8), mid);
      } else if (hip) {
        const yE = yT + th + 0.02 - ov * tan, half = Math.min(U, V), yR = yE + half * tan, a = Math.max(0, U - V), d = Math.max(0, V - U), E = [[-U, -V, yE], [U, -V, yE], [U, V, yE], [-U, V, yE]], R1 = d > 0 ? [0, -d, yR] : [-a, 0, yR], R2 = d > 0 ? [0, d, yR] : [a, 0, yR];
        if (d > 0) { slope([E[0], E[1], R1], [0, -1]); slope([E[1], E[2], R2, R1], [1, 0]); slope([E[2], E[3], R2], [0, 1]); slope([E[3], E[0], R1, R2], [-1, 0]); }
        else { slope(a > 0 ? [E[0], E[1], R2, R1] : [E[0], E[1], R1], [0, -1]); slope([E[1], E[2], R2], [1, 0]); slope(a > 0 ? [E[2], E[3], R1, R2] : [E[2], E[3], R1], [0, 1]); slope([E[3], E[0], R1], [-1, 0]); }
        for (let k = 0; k < 4; k++) fascia(E[k], E[(k + 1) & 3]);
      } else {
        const yE = yT + th + 0.02 - ov * tan, yR = yT + th + 0.02 + D / 2 * tan;
        for (const sg of [-1, 1]) { const Q = [[-U, sg * V, yE], [U, sg * V, yE], [U, 0, yR], [-U, 0, yR]]; slope(Q, [0, sg]); fascia(Q[0], Q[1]); fascia(Q[1], Q[2]); fascia(Q[3], Q[0]); gab(sg, 0, yT + D / 2 * tan); }
        box(g, b.x, yR - 0.02, b.z, U * 2, 0.07, 0.36, b.ang, mulc(roof, 0.9));
      }
      // the porch on the side of the road (dwellings with room for it): a slab, posts, a lean-to of the same sheet under the eaves or the upper windows
      if (!shed && !hall && !rancho && L > 5.5 && dist > 12 && RH() < 0.72) {
        const w = Math.min(L - 0.6, 3.4 + RH() * (L * 0.8)), d = 1.9 + RH() * 0.6, u0 = (RH() - 0.5) * (L - w), v0 = F * D / 2, v1 = F * (D / 2 + d), far = [at(u0 - w / 2, v1), at(u0 + w / 2, v1)];
        if (far.every(q => { const n = vrNear(q[0], q[1]); return n.i < 0 || n.dd > 1.6; })) {
          const yW = y0 + (fl > 1 ? 2.62 : 2.42), yO = yW - d * 0.12, gy = Math.min(lo, ...far.map(q => vrGround(q[0], q[1]))), Q = [[u0 - w / 2 - 0.25, v0, yW], [u0 + w / 2 + 0.25, v0, yW], [u0 + w / 2 + 0.25, v1 + F * 0.3, yO], [u0 - w / 2 - 0.25, v1 + F * 0.3, yO]];
          slope(Q, [0, F]); fascia(Q[2], Q[3]); fascia(Q[1], Q[2]); fascia(Q[3], Q[0]);
          const m = P(u0, (v0 + v1) / 2, 0), nP = Math.max(2, Math.round(w / 3) + 1); box(g, m[0], gy - 0.4, m[2], w, y0 - 0.02 - gy + 0.4, d, b.ang, [0.56, 0.54, 0.5], [0.66, 0.55, 0.48], true);
          for (let k = 0; k < nP; k++) { const q = at(u0 - w / 2 + 0.1 + (w - 0.2) * k / (nP - 1), v1 - F * 0.1); box(g, q[0], y0 - 0.04, q[1], 0.13, yO - y0 + 0.02, 0.13, b.ang, trim, null, true); }
          st.porch++;
        }
      }
      // the garden of a dwelling: a clump or two of bananas beside it or behind it, now and then a bougainvillea by the wall (assumption: both are
      // common in the gardens of these heights, there is no source for a single house); clear of the other houses, of the road and of the ways
      if (!shed && !hall && !rancho && dist < 110) {
        const own = (World.ujarrasRastje && World.ujarrasRastje.own) || [], free = (q, m) => { const n = vrNear(q[0], q[1]); return (n.i < 0 || n.dd > 2.4) && !(API.vrStubAt && API.vrStubAt(q[0], q[1], 1)) && ctx.blds.every(o => { const dx = q[0] - o.x, dz = q[1] - o.z, co = Math.cos(o.ang), si = Math.sin(o.ang); return Math.abs(dx * co + dz * si) > o.L / 2 + m || Math.abs(dz * co - dx * si) > o.W / 2 + m; }); };
        const sd = RH() < 0.5 ? 1 : -1, m = RH() < 0.72 ? 1 + (RH() < 0.45 ? 1 : 0) : 0;
        for (let k = 0; k < m; k++) {
          const q = k ? at(-sd * (L / 2 + 2 + RH() * 1.5), -F * D * 0.3) : at(sd * (L / 2 + 1.9 + RH() * 1.6), F * (RH() - 0.2) * D * 0.7), h = 2 + RH() * 1.7, n = 3 + Math.floor(RH() * 3);
          if (free(q, 1.1)) { own.push({ kind: 'banana', x: q[0], z: q[1], h, n }); st.bananas = (st.bananas || 0) + 1; }
        }
        if (RH() < 0.34) { const q = at((RH() < 0.5 ? 1 : -1) * L * (0.2 + RH() * 0.28), F * (D / 2 + 0.95)), r0 = 0.6 + RH() * 0.5; if (free(q, 0.5)) { own.push({ kind: 'boug', x: q[0], z: q[1], r: r0, h: r0 * (1.6 + RH() * 0.8) }); st.boug = (st.boug || 0) + 1; } }
      }
      st.n++;
    }
    // the roofs: one mesh to a piece of 160 m
    const map = sheet(), mat = new THREE.MeshPhongMaterial({ vertexColors: true, map, shininess: 26, specular: 0x121212 });
    st.roofs = 0; for (const q of pieces.values()) {
      const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(q.p, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(q.n, 3)); ge.setAttribute('uv', new THREE.Float32BufferAttribute(q.u, 2)); ge.setAttribute('color', new THREE.Float32BufferAttribute(q.c, 3)); ge.setIndex(q.i);
      const m = new THREE.Mesh(ge, mat); m.name = 'ujStrehe'; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); st.roofs++;
    }
    if (map) out.ownTex.push(map); sheetTex = null;
    return st;
  }

  // the lookout's view: the land beyond the corridor (def.farDem, irFar as Irohazaka's: the valley, the Cachí reservoir at its level, the ridges
  // round), each node coloured by its land cover (def.far.lc: ESA WorldCover, OpenStreetMap's orchards; the coffee by the reservoir), and the
  // ruins of the old church of Ujarrás on the valley's floor (def.far.ruins: OpenStreetMap's footprint; roofless stone walls 5-6 m high, the
  // front ~13 m, the heights a likeness: the map has none; a little lower than the near model, inside its outline), part of the same mesh (moved with the camera as its ground, so never in front of the near world)
  const FARC = { t: [0.17, 0.29, 0.13], s: [0.3, 0.37, 0.17], g: [0.4, 0.53, 0.24], c: [0.47, 0.52, 0.27], b: [0.64, 0.57, 0.5], r: [0.56, 0.5, 0.43], k: [0.14, 0.27, 0.12] };
  const farCol = Object.assign(() => FARC.t, { wet: [0.25, 0.33, 0.31] });   // (the reservoir's water: a turbid green)
  function farView(ctx) {
    const T = API.T, def = T.def, F = def.farDem, FD = def.far; if (!API.irFar || !F || !FD) return null;
    const FAR = API.irFar(farCol); if (!FAR) return null;
    const nx = F.nx, nz = F.nz, n = nx * nz, g = FAR.mesh.geometry, col = g.attributes.color.array, wet = new Uint8Array(n);
    for (let k = 0, p = 0, v = 0; k < F.lake.length; k++) { if (v) wet.fill(1, p, p + F.lake[k]); p += F.lake[k]; v ^= 1; }
    // the land cover (runs of a letter and a count), each node a little lighter or darker (a hash of its place: the patchwork of the valley)
    let k = 0; for (const m of FD.lc.matchAll(/([a-z])(\d*)/g)) { const c = FARC[m[1]] || FARC.t;
      for (let e = k + (m[2] ? +m[2] : 1); k < e && k < n; k++) { if (wet[k]) continue; const h = Math.sin(k * 12.9898) * 43758.5453, f = 0.9 + 0.2 * (h - Math.floor(h));
        col[3 * k] = c[0] * f; col[3 * k + 1] = c[1] * f; col[3 * k + 2] = c[2] * f; } }
    // the haze round the corridor's hole: a narrower band than irFar's (the valley floor a kilometre off is the lookout's view, not haze)
    const dN = new Float32Array(n), dr = (x, z) => { let m = 1e18; for (let q = 0; q < T.N; q += 5) { const dx = x - T.px[q], dz = z - T.pz[q], d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); };
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) FAR.rim[j * nx + i] = API.sstep(640, 470, dN[j * nx + i] = dr(F.x0 + i * F.cell, F.z0 + j * F.cell));
    // the ruins stand ~520 m off the road, past the near world's last tiles (they end ~290-340 m off it) but in irFar's hole (a node of their cell within 470 m):
    // the cells within ~260 m of them back in (behind the near world, which covers what of them it reaches) and clear of the rim's haze there
    const RC = FD.ruins ? [0, 1].map((o) => FD.ruins.filter((v, q) => q % 2 === o).reduce((a, b) => a + b, 0) / (FD.ruins.length / 2)) : null, addI = [];
    if (RC) {
      const dR = (k) => Math.hypot(F.x0 + (k % nx) * F.cell - RC[0], F.z0 + Math.floor(k / nx) * F.cell - RC[1]);
      for (let k = 0; k < n; k++) FAR.rim[k] *= API.sstep(140, 340, dR(k));
      const have = new Set(); const ix = g.index.array; for (let q = 0; q < ix.length; q += 6) have.add(ix[q]);   // (each kept cell's first corner)
      for (let j = 0; j + 1 < nz; j++) for (let i = 0; i + 1 < nx; i++) { const a = j * nx + i, b2 = a + 1, c = a + nx, d = c + 1;
        if (have.has(a) || Math.max(dR(a), dR(b2), dR(c), dR(d)) > 260) continue; addI.push(a, c, b2, b2, c, d); }
    }
    // the ground's height under a point of the grid (bilinear between its nodes: the mesh's own, so the walls stand on it)
    const gh = (x, z) => { const u = Math.max(0, Math.min(nx - 1.001, (x - F.x0) / F.cell)), v = Math.max(0, Math.min(nz - 1.001, (z - F.z0) / F.cell)), i = u | 0, j = v | 0, a = u - i, b = v - j;
      const H = (ii, jj) => FAR.P0[3 * (jj * nx + ii) + 1]; return (H(i, j) * (1 - a) + H(i + 1, j) * a) * (1 - b) + (H(i, j + 1) * (1 - a) + H(i + 1, j + 1) * a) * b; };
    let walls = 0;
    if (FD.ruins) {
      // the far copy of the near model (ruins() below: seen from past the camera's far plane, the lookout's 1.1 km): the same walls' outer faces,
      // a little lower than the near model's (behind it whenever both are drawn), the west front's shoulders and bell gable, its door dark
      const Rp = FD.ruins, nc = Rp.length / 2, V = [], C = [], I = [], st = [0.6, 0.55, 0.47], dk = [0.2, 0.18, 0.16];
      let y0 = Infinity; for (let c = 0; c < nc; c++) y0 = Math.min(y0, gh(Rp[2 * c], Rp[2 * c + 1]));
      const quad = (a, b, ya, yta, ytb, cc) => { for (const w of [0, 1]) { const v0 = V.length / 3;   // (both faces, each its own vertices: a wall seen from either side)
        V.push(a[0], ya, a[1], b[0], ya, b[1], b[0], ytb, b[1], a[0], yta, a[1]); for (let q = 0; q < 4; q++) C.push(cc[0], cc[1], cc[2]);
        if (w === 0) I.push(v0, v0 + 1, v0 + 2, v0, v0 + 2, v0 + 3); else I.push(v0, v0 + 2, v0 + 1, v0, v0 + 3, v0 + 2); } };
      for (let c = 0; c < nc; c++) { const a = [Rp[2 * c], Rp[2 * c + 1]], b = [Rp[2 * ((c + 1) % nc)], Rp[2 * ((c + 1) % nc) + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const P = (s) => [a[0] + (b[0] - a[0]) * s / L, a[1] + (b[1] - a[1]) * s / L];
        if (c !== RUIN.front) { quad(a, b, y0 - 1.5, y0 + RUIN.side - 0.5, y0 + RUIN.side - 0.5, st); walls++; continue; }
        const top = (s) => RUIN.frontTop(s - L / 2, L) - 0.4, d0 = L / 2 - RUIN.door[0], d1 = L / 2 + RUIN.door[0];
        const cuts = [...new Set([0, L, d0, d1, ...RUIN.frontKnots(L).map((u) => u + L / 2)])].filter((s) => s >= 0 && s <= L).sort((p, q) => p - q);
        for (let k = 0; k + 1 < cuts.length; k++) { const s0 = cuts[k], s1 = cuts[k + 1]; if (s1 - s0 < 0.01) continue;
          if (s0 >= d0 - 0.01 && s1 <= d1 + 0.01) { quad(P(s0), P(s1), y0 - 1.5, y0, y0, st); quad(P(s0), P(s1), y0, y0 + RUIN.door[1], y0 + RUIN.door[1], dk); quad(P(s0), P(s1), y0 + RUIN.door[1], y0 + top(s0), y0 + top(s1), st); }
          else quad(P(s0), P(s1), y0 - 1.5, y0 + top(s0), y0 + top(s1), st);
          walls++; } }
      const nv0 = FAR.P0.length / 3, nv = nv0 + V.length / 3, P0 = new Float32Array(3 * nv), cl = new Float32Array(3 * nv), rim = new Float32Array(nv);
      P0.set(FAR.P0); P0.set(V, 3 * nv0); cl.set(col); cl.set(C, 3 * nv0); rim.set(FAR.rim);
      const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.BufferAttribute(P0.slice(), 3)); ng.setAttribute('color', new THREE.BufferAttribute(cl, 3));
      ng.setAttribute('aHz', new THREE.BufferAttribute(new Float32Array(nv).fill(0.5), 1)); ng.setIndex(Array.from(g.index.array).concat(addI, I.map((v) => v + nv0))); ng.computeVertexNormals();
      g.dispose(); FAR.mesh.geometry = ng; FAR.P0 = P0; FAR.rim = rim;
    } else g.attributes.color.needsUpdate = true;
    // the chase camera looks down on the road and sees no ground past ~800 m: the cells within a kilometre of the road come first in the index, and
    // only they are drawn while the horizon is above the picture (one fortieth of the mesh); the opening flight sees them all
    { const m = FAR.mesh.geometry, ix = m.index.array, a = [], b = []; for (let q = 0; q < ix.length; q += 3) (ix[q] >= n || dN[ix[q]] < 1000 ? a : b).push(ix[q], ix[q + 1], ix[q + 2]);
      m.setIndex(a.concat(b)); const dyn = ctx.out.dyn, prev = dyn.afterCam;
      dyn.afterCam = function (cam) { if (prev) prev.apply(this, arguments); const q = cam && cam.quaternion; if (!q) return;
        const up = Math.asin(Math.max(-1, Math.min(1, 2 * (q.w * q.x - q.y * q.z)))) + (cam.fov || 50) * Math.PI / 360; m.setDrawRange(0, up < -0.1 ? a.length : Infinity); }; }
    FAR.th = 4; FAR.mesh.visible = false; ctx.root.add(FAR.mesh); ctx.out.dyn.irFar = FAR;   // (hidden until the first World.update; moved on once the camera is 4 m on)
    return { nodes: n, wet: wet.reduce((a, b) => a + b, 0), walls, filled: addI.length / 6, gh };
  }

  // the edge lines white, the centre line yellow (the user's choice; js/world-gore.js paints both in road.line's colour)
  function whiteEdges(ctx) {
    const Y = [0.93, 0.74, 0.12], WH = [0.95, 0.95, 0.92], e = API.T.w; let n = 0;
    ctx.root.traverse((m) => {
      if (!m.isMesh || !m.geometry) return; const pa = m.geometry.attributes.position, ca = m.geometry.attributes.color; if (!pa || !ca) return;
      const p = pa.array, c = ca.array, w = ca.itemSize; let hit = 0;
      for (let v = 0; v < pa.count; v++) {
        if (Math.abs(c[w * v] - Y[0]) > 0.004 || Math.abs(c[w * v + 1] - Y[1]) > 0.004 || Math.abs(c[w * v + 2] - Y[2]) > 0.004) continue;
        const nr = vrNear(p[3 * v], p[3 * v + 2]), o = Math.abs(nr.lat); if (nr.i < 0 || o < e - 0.8 || o > e) continue;
        c[w * v] = WH[0]; c[w * v + 1] = WH[1]; c[w * v + 2] = WH[2]; hit++;
      }
      if (hit) { ca.needsUpdate = true; n += hit; }
    });
    return n;
  }

  const near = (p, x, z, r) => Math.hypot(x - p[0], z - p[1]) < r;
  World.ext.ujarras = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 2020, snow: 'none',
    ground: { grass: [0.31, 0.45, 0.15], forest: [0.2, 0.28, 0.11], shrub: [0.27, 0.38, 0.14], built: [0.36, 0.42, 0.24], rock: [0.42, 0.36, 0.25], dry: [0.4, 0.44, 0.2], woodSteep: 0.9 },   // (woodSteep, trees.steep: ESA WorldCover has forest on 94-100 % of the steep slope right of the road at 200-500 m, no bare ground)
    road: { line: 'yellow' },
    trees: { kinds: ['broad'], forest: 0.42, open: 0.05, h: [10, 18], steep: 2.6, omit: World.ujarrasRastje ? World.ujarrasRastje.begin() : undefined },   // the places only: the trees are drawn in js/world-ujarras-obcestje.js   // (the coffee country's shade trees and the forest on the valley's slopes)
    skiers: 0, nets: false, snowbanks: false, lifts: false, poles: null,
    // the few boulders of the steep slopes: weathered grey-brown stone grown over with moss, set into the ground, not pale and lying on it (the colour: assumption)
    rocks: { cols: [[0.34, 0.34, 0.29], [0.3, 0.29, 0.24], [0.38, 0.36, 0.3], [0.27, 0.27, 0.23]], moss: [0.24, 0.32, 0.12] }, rocksIn: true,
    boards: { start: 'START', finish: 'FINISH', banner: 'HILL CLIMB', cp: '#1d5c3a', closed: 'ROAD CLOSED', gate: 'CLOSED' },
    animals: [{ kind: 'parrot', n: 6 }],
    // (the colours of the shared builder's houses; here every house is drawn by houses() above, so these stay unused)
    bld: { walls: [[0.9, 0.88, 0.82], [0.86, 0.8, 0.66], [0.8, 0.84, 0.82], [0.88, 0.76, 0.66], [0.78, 0.8, 0.74]], roofs: [[0.62, 0.64, 0.66], [0.52, 0.28, 0.22], [0.56, 0.58, 0.58], [0.46, 0.34, 0.28]] },
    clear: [[MIRADOR[0], MIRADOR[1], 16]],   // (no trees or rocks of the land cover on the lookout)
    ownBld: (x, z) => near(MIRADOR, x, z, 22),
    ownHouse: () => true,   // (drawn in houses() below; the cemetery's vaults among them in js/world-ujarras-zeleznica.js)
    extra: (ctx) => {
      const { scen, out } = ctx;
      const far = farView(ctx);
      // the view into the valley: the haze starts at ~170 m and closes at ~690 m here instead of 57 and 231 m, so the slopes below the road are seen (the ground there: js/world-ujarras-obcestje.js, valley)
      // On the bend towards the valley (840-1130 m from the start) it stays near the usual distance: the camera looks down at the road, the far road, wood and
      // roofs hardly show there, but drawing them cost a tenth of the frame; the change runs over 130 m
      out.fogAt = (x, z) => { const t = Math.min(1, Math.max(0, (Math.hypot(x + 365, z - 150) - 140) / 130)); return 1.1 + 1.9 * t * t * (3 - 2 * t); };
      SNOV.begin(); out.ujarras = { lookout: lookout(scen), far, ruins: ruins(scen, far && far.gh) };
      // never snow (render.js snowy(), js/world-sneg.js, js/world-dez.js; as js/world-chapman.js): at 9.8 deg N and 1026-1314 m frost and snow
      // come only to Costa Rica's highest peaks (Chirripo, over ~3000 m); the game's winter (December to February) is here the dry season,
      // so the render paints it as summer and the rain stays rain. The physics' cold tarmac of winter (def.medals.winter) is untouched.
      out.noSnow = true;
      out.ujarras.edge = whiteEdges(ctx);
      out.ujarras.houses = houses(ctx);
      out.ujarras.entrance = entrance(ctx);   // (after the houses: its plants come last in the list, the others keep their shapes)
      out.ujarras.brink = brink();
      if (!World.ujarrasPrehod) SNOV.done(ctx);   // (else after the cemetery: js/world-ujarras-zeleznica.js)
      if (World.ext.ujarrasDan) World.ext.ujarrasDan(ctx);   // the race day beside the road (js/world-ujarras-dan.js)
      // the ground, the plants and the asphalt's edge (js/world-ujarras-obcestje.js), after the race day: the plants keep clear of it
      if (World.ujarrasRastje) out.ujarras.plants = World.ujarrasRastje.extra(ctx);
    },
  });
})();
