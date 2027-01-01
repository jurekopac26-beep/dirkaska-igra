// WORLD — Hakone, Japonska: what lies beside the road (OpenStreetMap, within 60 m of it): the two rivers and the streams, car parks,
// steps and footpaths, graveyards and the small things (boards, signposts, telephone boxes, signals …).
// Called once per build by js/world-realizem15-hakone.js, before the forest, so that no tree stands in any of it.
// Everything goes into the existing scenery chunks: no new draw calls, no collision bodies, nothing inside the barriers.
//
// From OSM (js/data/hakone.js, HK_OKOLICA; tools/cesta/hakone-okolica.py): where each thing is, the outline and surface of the car parks, the
//  width of a river where its water area is mapped, the surface of a path, whether steps have a handrail.
// Assumed (OSM has no figure): rivers without a mapped area 10 m (Hayakawa) and 6 m (Sukumogawa) wide, streams 1.4 m, footpaths 1 m (dirt) and
//  1.6 m (paved), steps 1.6 m; the water level (from the ground's lowest part across the bed;
//  where the coarse terrain model stands above it, the water lies on that ground, so that the river keeps its width; at ~440-530 m the bed is dug instead, js/world-hakone.js hkDig); bay lines 2.5 × 5 m along a paved car park's
//  long edges; the look of the small things. Boards, signs and machines are blank; gravestones carry nothing; no parked cars, no people.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext || !World.ext.hakone) return;
  const API = World.api;
  const ASPH = [0.33, 0.34, 0.35], GRAVEL = [0.55, 0.52, 0.45], LINE = [0.8, 0.8, 0.77], DIRT = [0.36, 0.322, 0.262], PAVED = [0.4, 0.395, 0.375];
  const DEEP = [0.14, 0.24, 0.226], SHAL = [0.265, 0.36, 0.346], BED = [0.4, 0.385, 0.33], WET = [0.2, 0.19, 0.155], FOAM = [0.76, 0.88, 0.9], STONES = [[0.5, 0.5, 0.47], [0.42, 0.42, 0.4], [0.58, 0.57, 0.53], [0.44, 0.46, 0.4]];
  // (DEEP and SHAL a little on the blue side of green: the render's winter snows over what is green, brown or grey, and the rivers do not freeze here)
  const STEP = [0.6, 0.59, 0.55], RISER = [0.44, 0.44, 0.41], RAIL = [0.6, 0.62, 0.63], CONC = [0.62, 0.62, 0.59], WOOD = [0.5, 0.38, 0.26], CREAM = [0.88, 0.86, 0.78];
  const PANE = [0.62, 0.74, 0.77], RED = [0.8, 0.18, 0.12], GREY = [0.55, 0.57, 0.6], ROOF = [0.4, 0.34, 0.28], GRAVE = [[0.56, 0.56, 0.55], [0.46, 0.47, 0.48], [0.64, 0.63, 0.6]];
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const shade = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  // the roadside plants (World.ext.hakoneRob: js/world-chase-bt10.js, -bt32.js, -bt117.js) keep out of the same places as the forest
  // (out.r15x). All three ask railD how far the railway is, so a kept place answers 0 m; their files stay as they are.
  const plants = () => {
    const base = World.ext.hakoneRob; if (!base || base.okolica) return;
    World.ext.hakoneRob = function (ctx) {
      const o = ctx.out, rd = ctx.railD;
      return base.call(this, Object.assign({}, ctx, { railD: (x, z) => o && o.r15x && o.r15x(x, z) ? 0 : rd ? rd(x, z) : 1e9 }));
    };
    World.ext.hakoneRob.okolica = true;
  };

  API.hkOkolica = function (W) {
    const D = window.HK_OKOLICA; if (!D) return;
    plants();
    const { T, chunkFor, keep, blocked, bar, onBr, out } = W, { box, cyl, cone, ico, rng, clamp, vrNear, vrGround, vrDist, vrWater, VRC, TAU } = API;
    const R = rng(5117), st = out.okolica = { parks: 0, bays: 0, river: 0, streams: 0, steps: 0, paths: 0, graves: 0, things: 0, skipped: 0, at: [] };
    // the terrain mesh's own grid (js/world-vrsic.js vrPrep: the road's box and 460 m round it, VRC cells, each split along u + v = 1)
    let X0 = 1e9, Z0 = 1e9; for (let i = 0; i < T.N; i++) { X0 = Math.min(X0, T.px[i]); Z0 = Math.min(Z0, T.pz[i]); } X0 -= 460; Z0 -= 460;
    const GAP = 0.3;                                   // nothing comes nearer to the barrier than this (m)
    const inLake = (x, z) => vrWater(x, z).e > 0;
    // a point inside the barrier moves straight out to `m` metres behind it (null: more than `far` metres to move). vrNear's dd is 0 everywhere
    // between the barriers, so the way out is the barrier's distance from the axis less the point's own; looked at again where it got to (a bend's
    // inside, a hairpin's other leg)
    const outside = (x, z, m, far) => {
      let px = x, pz = z;
      for (let k = 0; k < 6; k++) {
        const q = vrNear(px, pz), i = q.i; if (i < 0 || q.dd >= m - 0.02) return [px, pz];
        const s = q.lat < 0 ? -1 : 1, d = Math.max(0.05, (s > 0 ? T.br[i] : T.bl[i]) + m - Math.abs(q.lat));
        px += T.nx[i] * s * d; pz += T.nz[i] * s * d; if (Math.hypot(px - x, pz - z) > far) return null;
      }
      return null;
    };
    // a small thing stands where the map has it, but off the asphalt: a point nearer than `m` metres to the road's edge moves straight out to there
    // (not behind the barrier, which is up to 16 m from the axis here: the things are drawn only, as before, no car hits them)
    const beside = (x, z, m) => {
      let px = x, pz = z;
      for (let k = 0; k < 6; k++) {
        const q = vrNear(px, pz), i = q.i; if (i < 0) return [px, pz];
        const s = q.lat < 0 ? -1 : 1, e = T.wAt(i) + (T.walk ? T.walk[s > 0 ? 1 : 0][i] : 0) + m; if (q.d >= e - 0.02) return [px, pz];
        const d = Math.max(0.05, e - Math.abs(q.lat)); px += T.nx[i] * s * d; pz += T.nz[i] * s * d;
      }
      return null;
    };
    // the part of a convex polygon where a·x + b·z <= c
    const clip = (P, a, b, c) => {
      const o = [];
      for (let i = 0; i < P.length; i++) {
        const p = P[i], q = P[(i + 1) % P.length], dp = a * p[0] + b * p[1] - c, dq = a * q[0] + b * q[1] - c;
        if (dp <= 0) o.push(p);
        if ((dp < 0 && dq > 0) || (dp > 0 && dq < 0)) { const t = dp / (dp - dq); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
      }
      return o;
    };
    // a convex polygon laid on the ground: cut along the terrain's own triangles, so that it follows them exactly
    const drape = (P, lift, col, gap) => {   // (lift: metres over the ground, or the height itself from (x, z, ground); gap: how near the road it may come, else GAP)
      const G0 = gap == null ? GAP : gap, up = typeof lift === 'function' ? lift : (x, z, g) => g + lift;
      let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9; for (const p of P) { ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); az = Math.min(az, p[1]); bz = Math.max(bz, p[1]); }
      let n = 0;
      for (let i = Math.floor((ax - X0) / VRC); i <= Math.floor((bx - X0) / VRC); i++) {
        const xa = X0 + i * VRC, C = clip(clip(P, -1, 0, -xa), 1, 0, xa + VRC); if (C.length < 3) continue;
        for (let j = Math.floor((az - Z0) / VRC); j <= Math.floor((bz - Z0) / VRC); j++) {
          const za = Z0 + j * VRC, E = clip(clip(C, 0, -1, -za), 0, 1, za + VRC); if (E.length < 3) continue;
          for (const sd of [1, -1]) {
            let F = clip(E, sd, sd, sd * (xa + za + VRC)); if (F.length < 3) continue;
            const near = F.map(p => { const q = vrNear(p[0], p[1]); return q.i < 0 ? 9 : q.dd; });
            if (G0 > 0 && Math.max(...near) < G0 + 0.05) continue;
            if (Math.min(...near) < G0) { F = F.map(p => outside(p[0], p[1], G0, 6)); if (F.includes(null)) continue; }
            const V = F.map(p => [p[0], up(p[0], p[1], vrGround(p[0], p[1])), p[1]]), g = chunkFor(V[0][0], V[0][2]);
            for (let k = 1; k + 1 < V.length; k++) {
              const a = V[0], b = V[k], c = V[k + 1], ar = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]); if (Math.abs(ar) < 0.004) continue;
              const k1 = typeof col === 'function' ? col(a) : col, k2 = typeof col === 'function' ? col(b) : col, k3 = typeof col === 'function' ? col(c) : col;
              g.triO(a, b, c, k1, [a[0], a[1] - 50, a[2]], k2, k3); n++;
            }
          }
        }
      }
      return n;
    };
    const pts = (a, k0) => { const o = []; for (let k = k0; k + 1 < a.length; k += 2) o.push([a[k] / 10, a[k + 1] / 10]); return o; };
    // a polyline at even steps: [x, z, dx, dz, distance along it]
    const along = (P, step) => {
      const o = []; let u = 0;
      for (let k = 0; k + 1 < P.length; k++) {
        const a = P[k], b = P[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.05) continue;
        const m = Math.max(1, Math.round(l / step)), dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l;
        for (let j = 0; j < m; j++) o.push([a[0] + dx * l * j / m, a[1] + dz * l * j / m, dx, dz, u + l * j / m]);
        u += l; if (k + 2 === P.length) o.push([b[0], b[1], dx, dz, u]);
      }
      for (let k = 1; k + 1 < o.length; k++) { const p = o[k - 1], q = o[k + 1], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 0.01) { o[k][2] = (q[0] - p[0]) / l; o[k][3] = (q[1] - p[1]) / l; } }
      return o;
    };
    const side = (p, w) => [p[0] - p[3] * w, p[1] + p[2] * w];
    const inside = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; };

    /* ---- the small things ---- */
    const post = (g, x, y, z, h, r, c) => cyl(g, x, y - 0.3, z, r, h + 0.3, 6, c);
    const MAKE = {
      board: (g, x, y, z, a, c, s) => { for (const k of [-0.75, 0.75]) box(g, x + c * k, y - 0.3, z + s * k, 0.1, 2.0, 0.1, a, WOOD); box(g, x, y + 0.8, z, 1.7, 0.95, 0.07, a, CREAM); box(g, x, y + 1.75, z, 1.95, 0.09, 0.34, a, ROOF); },
      map: (g, x, y, z, a, c, s) => { for (const k of [-1, 1]) box(g, x + c * k, y - 0.3, z + s * k, 0.12, 2.3, 0.12, a, WOOD); box(g, x, y + 0.75, z, 2.2, 1.2, 0.08, a, [0.72, 0.79, 0.68]); box(g, x, y + 2, z, 2.6, 0.1, 0.6, a, ROOF); },
      guide: (g, x, y, z, a, c, s) => { post(g, x, y, z, 2.3, 0.06, WOOD); box(g, x + c * 0.42, y + 1.95, z + s * 0.42, 0.85, 0.2, 0.05, a, CREAM); box(g, x - c * 0.36, y + 1.68, z - s * 0.36, 0.75, 0.2, 0.05, a, CREAM); },
      phone: (g, x, y, z, a) => { box(g, x, y - 0.2, z, 1, 0.3, 1, a, CONC); box(g, x, y + 0.1, z, 0.86, 1.95, 0.86, a, PANE); box(g, x, y + 2.05, z, 0.98, 0.16, 0.98, a, GREY); },
      vend: (g, x, y, z, a, c, s) => { const col = [[0.86, 0.87, 0.87], [0.74, 0.22, 0.17], [0.28, 0.45, 0.66]][Math.floor(R() * 3)]; box(g, x, y - 0.2, z, 1.05, 0.28, 0.8, a, CONC); box(g, x, y + 0.08, z, 1, 1.83, 0.72, a, col);
        for (const k of [-0.37, 0.37]) box(g, x - s * k, y + 0.95, z + c * k, 0.84, 0.8, 0.02, a, [0.9, 0.93, 0.93]); },
      post: (g, x, y, z, a) => { box(g, x, y - 0.2, z, 0.3, 0.85, 0.3, a, GREY); box(g, x, y + 0.65, z, 0.46, 0.7, 0.42, a, RED); },
      bench: (g, x, y, z, a, c, s) => { for (const k of [-0.6, 0.6]) box(g, x + c * k, y - 0.2, z + s * k, 0.1, 0.6, 0.4, a, CONC); box(g, x, y + 0.4, z, 1.6, 0.07, 0.45, a, WOOD); },
      stone: (g, x, y, z, a) => { const h = 0.9 + R() * 0.7, c0 = GRAVE[Math.floor(R() * 3)]; box(g, x, y - 0.3, z, 0.8, 0.5, 0.6, a, shade(c0, 0.85)); box(g, x, y + 0.2, z, 0.45, h, 0.24, a, c0); },
      hydrant: (g, x, y, z) => { cyl(g, x, y - 0.2, z, 0.12, 0.85, 8, RED); cyl(g, x, y + 0.65, z, 0.16, 0.12, 8, RED); },
      lamp: (g, x, y, z, a) => { post(g, x, y, z, 5, 0.07, GREY); box(g, x, y + 5, z, 0.5, 0.14, 0.3, a, CREAM); },
      gazebo: (g, x, y, z, a, c, s) => { for (const u of [-1.4, 1.4]) for (const v of [-1.4, 1.4]) box(g, x + c * u - s * v, y - 0.5, z + s * u + c * v, 0.16, 2.9, 0.16, a, WOOD); cone(g, x, y + 2.35, z, 2.7, 1.2, 4, ROOF, null, a + TAU / 8); box(g, x, y, z, 1.4, 0.45, 0.5, a, WOOD); }
    };
    for (const kind of Object.keys(MAKE)) {
      const P = D.pts[kind] || [];
      for (let k = 0; k + 1 < P.length; k += 2) {
        const p = beside(P[k] / 10, P[k + 1] / 10, kind === 'gazebo' ? 3 : 1.1);
        if (!p || blocked(p[0], p[1], 0.7) || inLake(p[0], p[1])) { st.skipped++; continue; }
        const q = vrNear(p[0], p[1]), i = q.i; if (i < 0 || onBr[i]) { st.skipped++; continue; }
        const a = Math.atan2(T.tz[i], T.tx[i]);
        MAKE[kind](chunkFor(p[0], p[1]), p[0], vrGround(p[0], p[1]), p[1], a, Math.cos(a), Math.sin(a)); keep(p[0], p[1], kind === 'gazebo' ? 3.4 : 1.6); st.things++; st.at.push([kind, p[0], p[1]]);
      }
    }
    // traffic signals: the horizontal three-light head of Japan on an arm, for both directions, each on its own left side of the road
    for (let k = 0, P = D.pts.signal || []; k + 1 < P.length; k += 2) {
      const q = vrNear(P[k] / 10, P[k + 1] / 10), i = q.i; if (i < 0 || q.d > 12 || onBr[i]) { st.skipped++; continue; }
      for (const dir of [1, -1]) {   // (7 m on along the axis, not along the tangent: in a tight bend that crosses the road)
        const j = clamp(i + dir * Math.round(7 / T.ds), 0, T.N - 1), tx = T.tx[j] * dir, tz = T.tz[j] * dir, sn = tz * T.nx[j] - tx * T.nz[j] < 0 ? -1 : 1, p = beside(T.px[j] + T.nx[j] * sn * 2, T.pz[j] + T.nz[j] * sn * 2, 0.7);
        if (!p || blocked(p[0], p[1], 0.4)) { st.skipped++; continue; }
        const g = chunkFor(p[0], p[1]), y = Math.max(vrGround(p[0], p[1]), T.hy[j] - 0.5), ix = -T.nx[j] * sn, iz = -T.nz[j] * sn, a = Math.atan2(iz, ix), yh = T.hy[j] + 5.4;
        const arm = Math.max(1, T.wAt(j) / 2 + 0.7), hx = p[0] + ix * arm, hz = p[1] + iz * arm;   // (the head over the middle of its own half of the road)
        cyl(g, p[0], y - 0.6, p[1], 0.11, yh + 0.6 - y + 0.3, 8, GREY); bar(g, [p[0], yh + 0.1, p[1]], [hx, yh + 0.1, hz], 0.05, GREY); box(g, hx, yh - 0.25, hz, 1.25, 0.42, 0.24, a, CREAM);
        [[0.4, [0.75, 0.16, 0.12]], [0, [0.78, 0.6, 0.16]], [-0.4, [0.2, 0.75, 0.62]]].forEach(([o, c]) => box(g, hx + ix * o - tx * 0.13, yh - 0.19, hz + iz * o - tz * 0.13, 0.28, 0.28, 0.05, a, c));
        keep(p[0], p[1], 1.5); st.things++; st.at.push(['signal', p[0], p[1], hx, hz]);
      }
    }

    // ripples: a noise tied to the place (0-1), so that neighbouring triangles have the same colour where they meet
    const rip = (x, z) => 0.5 + 0.25 * Math.sin(x * 0.9 + 1.7 * Math.sin(z * 0.37)) + 0.25 * Math.sin(z * 1.1 + 2.1 * Math.sin(x * 0.29));

    // the water's colour at v ([x, y, z, depth 0-1]): gravel showing through at the edge, green where it is deep, white threads where it runs over stones
    const hum = (x, z) => 0.5 + 0.5 * Math.sin(x * 0.31 + 2.3 * Math.sin(z * 0.13 + 0.6)) * Math.sin(z * 0.27 + 1.9 * Math.sin(x * 0.17));
    const vodaC = (v, fo) => { const d = v[3] || 0, h = hum(v[0], v[2]), c = d < 0.35 ? mix(BED, SHAL, d / 0.35) : mix(SHAL, DEEP, clamp((d - 0.35) / 0.65 * (0.55 + 0.6 * h), 0, 1)); return mix(c, FOAM, clamp(fo * (0.5 + h), 0, 0.4)); };   // (no fine pattern in it: the corners lie 5-15 m apart and it smeared into pale blots; the white threads are strips of their own, below)

    /* ---- the rivers: level across, falling downstream; the banks of the terrain cut the water off ---- */
    const CLIMB = 3.2;                                 // how far the water may climb the model's ground (m)
    const NB = API.LOD.tier === 0 ? 2 : 3;
    const lies = [], niti = [];                        // the cells where the water lies on the ground, and the threads that wait for all of them
    const inCell = (V, x, z) => { let s = 0; for (let j = 0; j < 4; j++) { const p = V[j], q = V[(j + 1) % 4], c = (q[0] - p[0]) * (z - p[2]) - (q[2] - p[2]) * (x - p[0]); if (c * s < 0) return false; s = s || c; } return true; };
    for (const rv of D.river) {
      const dw = rv[0] / 10, S = []; for (let k = 1; k + 3 < rv.length; k += 4) S.push({ x: rv[k] / 10, z: rv[k + 1] / 10, l: rv[k + 2] / 10 || dw, r: rv[k + 3] / 10 || dw });
      const n = S.length; if (n < 2) continue;
      for (let k = 0; k < n; k++) {
        const s = S[k], a = S[Math.max(0, k - 1)], b = S[Math.min(n - 1, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; s.nx = -(b.z - a.z) / l; s.nz = (b.x - a.x) / l;
        const h = []; for (let c = 0; c <= 8; c++) { const o = -s.l + (s.l + s.r) * c / 8; h.push(vrGround(s.x + s.nx * o, s.z + s.nz * o)); }
        const gl = vrGround(s.x - s.nx * (s.l + 2), s.z - s.nz * (s.l + 2)), gr = vrGround(s.x + s.nx * (s.r + 2), s.z + s.nz * (s.r + 2)); h.sort((p, q) => p - q);
        s.lo = h[0] + 0.15; s.hi = Math.max(s.lo, Math.min(h[5] + 0.1, h[0] + 1.6, gl + 0.1, gr + 0.1)); s.y = s.hi;
        const v = out.riverBed && dw > 4 && out.riverBed(s.x, s.z); if (v && v.e < 0) { s.y = s.lo = s.hi = v.y; s.bed = true; s.l = v.l; s.r = v.r; }   // (its bed is dug, js/world-hakone.js hkDig)
      }
      const B = []; for (const s of S) { B.push([s.y, 1]); while (B.length > 1 && B[B.length - 2][0] < B[B.length - 1][0]) { const q = B.pop(), p = B[B.length - 1]; p[0] = (p[0] * p[1] + q[0] * q[1]) / (p[1] + q[1]); p[1] += q[1]; } }
      let k = 0; for (const [y, m] of B) for (let j = 0; j < m; j++, k++) S[k].y = clamp(y, S[k].lo, S[k].hi);
      // outside the dug bed the mapped width jumps from station to station and the coarse ground stands over the level: the water narrows to where the
      // bank rises more than 1.6 m over it, and its edges run smoothly along the river (the boulders and the free places keep the mapped width: l, r)
      for (const s of S) { s.L = s.l; s.R = s.r; if (s.bed) continue;
        for (const [q, sg] of [['L', -1], ['R', 1]]) { const w = s[q]; let o = Math.min(w, 1.5); while (o < w && vrGround(s.x + sg * s.nx * o, s.z + sg * s.nz * o) < s.y + 1.6) o += 0.5; s[q] = Math.min(w, o); } }
      for (let t = 0; t < 4; t++) for (const q of ['L', 'R']) { const w = S.map(s => s[q]); S.forEach((s, i) => { if (!s.bed) s[q] = (w[Math.max(0, i - 1)] + 2 * w[i] + w[Math.min(n - 1, i + 1)]) / 4; }); }
      for (const s of S) {   // four strips across, their colour from the depth
        s.p = [0, 0.25, 0.5, 0.75, 1].map(f => { const m = s.bed ? 4 : 0, o = -s.L - m + (s.L + s.R + 2 * m) * f,   // (in the dug bed: on under the banks, the ground cuts its edge)
            x = s.x + s.nx * o, z = s.z + s.nz * o; return [x, s.y, z, clamp((s.y - vrGround(x, z)) / 0.9, 0, 1)]; });
        s.dry = vrDist(s.x, s.z) > 75 || inLake(s.x, s.z);
      }
      for (k = 0; k + 1 < n; k++) {
        const a = S[k], b = S[k + 1]; if (a.dry && b.dry) continue;
        const len = Math.hypot(b.x - a.x, b.z - a.z) || 1, fo = clamp(((a.y - b.y) / len - 0.03) * 3, 0, 0.3), g = chunkFor(a.x, a.z);
        for (let c = 0; c < 4; c++) {
          const V = [a.p[c], a.p[c + 1], b.p[c + 1], b.p[c]], wet = V.map(v => v[1] - vrGround(v[0], v[2]));
          if (!a.bed && !b.bed) {   // one surface without steps or holes: the level, or the ground where it stands over it; shallow at both edges
            const da = (x, z) => Math.abs((x - a.x) * a.nz - (z - a.z) * a.nx), db = (x, z) => Math.abs((x - b.x) * b.nz - (z - b.z) * b.nx), tt = (x, z) => { const p = da(x, z), q = db(x, z); return p / (p + q || 1); };
            const lev = (x, z) => a.y + (b.y - a.y) * tt(x, z), under = V.some(v => { const q = vrNear(v[0], v[2]); return q.i >= 0 && q.dd < GAP && Math.max(v[1], vrGround(v[0], v[2])) < q.hn - 1.5; });
            drape(V.map(v => [v[0], v[2]]), (x, z, g) => Math.max(g + 0.08, lev(x, z)), v => {
              const t = tt(v[0], v[2]), oa = (v[0] - a.x) * a.nx + (v[2] - a.z) * a.nz, ob = (v[0] - b.x) * b.nx + (v[2] - b.z) * b.nz, u = clamp(((oa + a.L) / (a.L + a.R)) * (1 - t) + ((ob + b.L) / (b.L + b.R)) * t, 0, 1);
              return vodaC([v[0], 0, v[2], 0.12 + 0.6 * Math.sqrt(4 * u * (1 - u))], fo); }, under ? 0 : GAP);
            lies.push(V); st.river++; continue;
          }
          // the terrain model is too coarse for the river bed: where its ground stands a little above the level, the water lies on it, so that the river keeps its width
          if (!(a.bed && b.bed) && Math.min(...wet) < 0.05 && Math.min(...wet) > -CLIMB) { drape(V.map(v => [v[0], v[2]]), 0.08, v => vodaC([v[0], 0, v[2], 0.6], fo)); lies.push(V); st.river++; }
          if (V.every(v => v[3] <= 0)) continue;   // (wholly under the ground)
          if (V.some(v => { const q = vrNear(v[0], v[2]); return q.i >= 0 && q.dd < GAP && v[1] > q.hn - 1.5; })) continue;   // (never beside the driver, only under a bridge)
          g.quadUp(...V.map(v => [v[0], v[1], v[2]]), V.map(v => vodaC(v, fo))); st.river++;
        }
        keep(a.x, a.z, Math.max(2, Math.min(a.l, a.r))); if (a.l + a.r > 9) for (const f of [-0.55, 0.55]) { const o = f * (f < 0 ? a.l : a.r); keep(a.x + a.nx * o, a.z + a.nz * o, 3); }
        if (vrDist(a.x, a.z) < 50) for (let m = 0; m < NB; m++) {   // boulders in the bed and on its edge
          const o = -a.l + (a.l + a.r) * R(), x = a.x + a.nx * o, z = a.z + a.nz * o, q = vrNear(x, z), r = 0.3 + R() * R() * 1.1; if (q.i >= 0 && q.dd < r + 0.5) continue;
          ico(chunkFor(x, z), x, Math.max(vrGround(x, z), a.bed ? a.y - 0.45 : -1e9) + r * 0.2, z, r, 0.62, STONES[Math.floor(R() * 4)], R, 0.35);
          if (r < 0.42 || Math.abs(o) > Math.min(a.l, a.r) * 0.9) continue;   // the white thread the water draws behind it, downstream, tapering
          const L = 2 + r * 4, w = r * 0.32, ux = (b.x - a.x) / len, uz = (b.z - a.z) / len, P = (u, v) => [x + ux * u - uz * v, z + uz * u + ux * v], F = [P(-r * 0.7, -w * 1.3), P(-r * 0.7, w * 1.3), P(L, w * 0.25), P(L, -w * 0.25)], c0 = mix(SHAL, FOAM, 0.34), c1 = mix(DEEP, FOAM, 0.05);
          if (F.some(p => { const d = vrNear(p[0], p[1]); return d.i >= 0 && d.dd < GAP; })) continue;
          if (a.bed && b.bed) { const y1 = a.y + (b.y - a.y) * clamp(L / len, 0, 1); if (F.every(p => vrGround(p[0], p[1]) < y1)) chunkFor(x, z).quadUp(...F.map((p, i) => [p[0], (i < 2 ? a.y : y1) + 0.035, p[1]]), [c0, c0, c1, c1]); }
          else if (vrGround(x, z) > a.y - 0.1) niti.push([F, p => mix(c0, c1, clamp(((p[0] - x) * ux + (p[2] - z) * uz) / L, 0, 1))]);
        }
      }
    }
    // (only where water really lies: beside the drawn cells the thread would lie on grass or snow)
    for (const [F, c] of niti) if (F.every(p => lies.some(V => inCell(V, p[0], p[1])))) drape(F, 0.11, c);

    /* ---- streams, and the waterfalls on them ---- */
    const falls = pts(D.pts.fall || [], 0), white = (x, z) => falls.some(f => Math.hypot(f[0] - x, f[1] - z) < 9);
    const brook = (P, w, foam) => {   // a bed of dark wet stone, the water in it now narrow, now wide
      const Q = along(P, 2.5); let n = 0;
      const wd = Q.map(a => w * (0.42 + 0.75 * hum(a[0] * 1.9, a[1] * 1.9)));
      for (let k = 0; k + 1 < Q.length; k++) {
        const a = Q[k], b = Q[k + 1], q = vrNear(a[0], a[1]); if (inLake(a[0], a[1]) || (q.i >= 0 && q.dd < GAP) || blocked(a[0], a[1], 0)) continue;
        const wa = wd[k], wb = wd[k + 1], bd = p => w * 0.7 + 0.25 + 0.6 * hum(p[1] * 2.3, p[0] * 2.3); if (!foam) n += drape([side(a, -bd(a)), side(a, bd(a)), side(b, bd(b)), side(b, -bd(b))], 0.05, v => shade(WET, 0.8 + 0.5 * rip(v[0] * 2, v[2] * 2)));
        const sl = Math.abs(vrGround(a[0], a[1]) - vrGround(b[0], b[1])) / 2.5, f = foam || white(a[0], a[1]) ? clamp(0.25 + sl * 0.9, 0, 0.85) : clamp((sl - 0.12) * 1.6, 0, 0.6);
        n += drape([side(a, -wa / 2), side(a, wa / 2), side(b, wb / 2), side(b, -wb / 2)], 0.085, v => mix(shade(SHAL, 0.8), FOAM, clamp(f * 0.75 + (rip(v[0] * 2.2, v[2] * 2.2) - 0.55) * 0.7, 0, 0.9)));
        for (const sd of [-1, 1]) if (R() < 0.6) { const p = side(a, sd * (w / 2 + 0.1 + R() * 0.4)), r = 0.16 + R() * 0.3, d = vrNear(p[0], p[1]); if (d.i < 0 || d.dd > 0.8) ico(chunkFor(p[0], p[1]), p[0], vrGround(p[0], p[1]) + r * 0.2, p[1], r, 0.65, STONES[Math.floor(R() * 4)], R, 0.35); }
      }
      for (const a of Q) keep(a[0], a[1], w / 2 + 0.7);
      return n;
    };
    for (const w of D.water) st.streams += brook(pts(w, 0), 1.4);
    for (const f of falls) {   // the fall itself: the steepest line through its node, 7 m up and 7 m down
      const L = [f]; for (const sg of [1, -1]) { let p = f; for (let k = 0; k < 7; k++) { const gx = vrGround(p[0] + 1, p[1]) - vrGround(p[0] - 1, p[1]), gz = vrGround(p[0], p[1] + 1) - vrGround(p[0], p[1] - 1), l = Math.hypot(gx, gz); if (l < 0.05) break; p = [p[0] + sg * gx / l, p[1] + sg * gz / l]; if (sg > 0) L.push(p); else L.unshift(p); } }
      if (L.length > 2) st.streams += brook(L, 2.4, true);
    }

    /* ---- car parks ---- */
    for (const pk of D.park) {
      const P = pts(pk, 1), col = pk[0] ? GRAVEL : ASPH; if (P.length < 3) continue;
      const V2 = P.map(p => new THREE.Vector2(p[0], p[1])); let n = 0, ar = 0; for (let i = 0, j = P.length - 1; i < P.length; j = i++) ar += P[j][0] * P[i][1] - P[i][0] * P[j][1]; ar = Math.abs(ar / 2);
      for (const t of THREE.ShapeUtils.triangulateShape(V2, [])) n += drape(t.map(i => P[i]), 0.08, (v) => shade(col, 0.94 + 0.12 * (Math.sin(v[0] * 0.37) * Math.sin(v[2] * 0.43) * 0.5 + 0.5)));
      if (!n) { st.skipped++; continue; } st.parks++;
      let ax = 1e9, bx = -1e9, az = 1e9, bz = -1e9; for (const p of P) { ax = Math.min(ax, p[0]); bx = Math.max(bx, p[0]); az = Math.min(az, p[1]); bz = Math.max(bz, p[1]); }
      for (let x = ax; x <= bx; x += 2.5) for (let z = az; z <= bz; z += 2.5) if (inside(P, x, z)) keep(x, z, 2.2);
      for (const p of along(P.concat([P[0]]), 2.5)) keep(p[0], p[1], 1.2);
      if (pk[0] || ar < 150) continue;
      const E = P.map((p, i) => { const q = P[(i + 1) % P.length]; return [p, q, Math.hypot(q[0] - p[0], q[1] - p[1])]; }).filter(e => e[2] >= 10).sort((a, b) => b[2] - a[2]).slice(0, 2);
      for (const [p, q, l] of E) {
        const dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l, mx = (p[0] + q[0]) / 2, mz = (p[1] + q[1]) / 2, sg = inside(P, mx - dz * 0.5, mz + dx * 0.5) ? 1 : -1, ix = -dz * sg, iz = dx * sg, m = Math.floor((l - 1) / 2.5), o0 = (l - m * 2.5) / 2;
        for (let k = 0; k <= m; k++) {
          const o = o0 + k * 2.5, a = [p[0] + dx * o + ix * 0.3, p[1] + dz * o + iz * 0.3], b = [a[0] + ix * 4.7, a[1] + iz * 4.7], c = [b[0] + ix, b[1] + iz];
          if (!inside(P, a[0], a[1]) || !inside(P, c[0], c[1])) continue;
          const da = vrNear(a[0], a[1]); if (da.i >= 0 && da.dd < 0.8) continue; const db = vrNear(b[0], b[1]); if (db.i >= 0 && db.dd < 0.8) continue;
          drape([[a[0] - dx * 0.06, a[1] - dz * 0.06], [a[0] + dx * 0.06, a[1] + dz * 0.06], [b[0] + dx * 0.06, b[1] + dz * 0.06], [b[0] - dx * 0.06, b[1] - dz * 0.06]], 0.11, LINE); st.bays++;
        }
      }
    }

    /* ---- graveyards: rows of plain stones ---- */
    for (const gv of D.graves) {
      const P = pts(gv, 0); let e = [0, 0, 0]; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > e[2]) e = [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l, p]; });
      const [dx, dz, , o] = e, a = Math.atan2(dz, dx); let n = 0;
      for (let u = -70; u < 70; u += 1.7) for (let v = -70; v < 70; v += 2.2) {
        const x = o[0] + dx * u - dz * v, z = o[1] + dz * u + dx * v; if (n >= 120 || !inside(P, x, z) || vrDist(x, z) > 55 || R() < 0.18) continue;
        const q = vrNear(x, z); if ((q.i >= 0 && q.dd < 1.5) || blocked(x, z, 0.6)) continue;
        const y = vrGround(x, z), g = chunkFor(x, z), c = GRAVE[Math.floor(R() * 3)], h = 0.55 + R() * 0.4;
        box(g, x, y - 0.4, z, 0.8, 0.65, 0.8, a, shade(c, 0.85), null, true); box(g, x, y + 0.25, z, 0.3, h, 0.3, a, c, null, true); n++;
      }
      for (let x = -70; x < 70; x += 4) for (let z = -70; z < 70; z += 4) if (inside(P, o[0] + x, o[1] + z)) keep(o[0] + x, o[1] + z, 3);
      st.graves += n;
    }

    /* ---- steps: level treads, one for each 16 cm of height ---- */
    const RISE = 0.16, HW = 0.8;
    for (const sp of D.steps) {
      const Q = along(pts(sp, 1), 0.3); let k = 0, last = null;
      const lev = Q.map(p => { const l = side(p, -HW), r = side(p, HW); return Math.ceil((Math.max(vrGround(p[0], p[1]), vrGround(l[0], l[1]), vrGround(r[0], r[1])) + 0.03) / RISE) * RISE; });
      const bad = Q.map(p => { const q = vrNear(p[0], p[1]); return (q.i >= 0 && q.dd < HW + GAP) || vrDist(p[0], p[1]) > 55 || blocked(p[0], p[1], 0.2) || inLake(p[0], p[1]); });
      while (k + 1 < Q.length) {
        if (bad[k]) { k++; last = null; continue; }
        let j = k + 1; while (j + 1 < Q.length && lev[j] === lev[k] && !bad[j] && Q[j][4] - Q[k][4] < 2.4) j++;
        const a = Q[k], b = Q[j], y = lev[k], al = side(a, -HW), ar = side(a, HW), bl = side(b, -HW), br = side(b, HW), g = chunkFor(a[0], a[1]), v = (p, h) => [p[0], h, p[1]], mid = [(a[0] + b[0]) / 2, y - 0.4, (a[1] + b[1]) / 2];
        g.quadUp(v(al, y), v(ar, y), v(br, y), v(bl, y), [STEP, STEP, STEP, STEP]);
        const y1 = lev[j]; if (Math.abs(y1 - y) > 0.01 && !bad[j]) { const lo = Math.min(y, y1), hi = Math.max(y, y1), up = y1 > y ? 1 : -1; g.quadO(v(bl, lo), v(br, lo), v(br, hi), v(bl, hi), RISER, [b[0] + b[2] * up, (lo + hi) / 2, b[1] + b[3] * up]); }
        g.quadO(v(al, y - 0.7), v(bl, y - 0.7), v(bl, y), v(al, y), RISER, mid); g.quadO(v(ar, y - 0.7), v(br, y - 0.7), v(br, y), v(ar, y), RISER, mid);
        if (sp[0] && (!last || a[4] - last[3] > 1.8)) { const p = [ar[0], y, ar[1], a[4]]; cyl(g, p[0], y - 0.1, p[2], 0.03, 1, 5, RAIL); if (last) bar(g, [last[0], last[1] + 0.88, last[2]], [p[0], p[1] + 0.88, p[2]], 0.025, RAIL); last = p; }
        st.steps++; k = j;
      }
      for (const p of Q) keep(p[0], p[1], 1.6);
    }

    /* ---- footpaths; the old road's stones (HK_DATA.paving) are already there ---- */
    const old = new Set(); { const H = (typeof HK_DATA !== 'undefined' && HK_DATA.paving) || []; for (const pv of H) for (const p of along(pts(pv, 0), 0.8)) for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) old.add((Math.round(p[0] / 1.5) + u) + ',' + (Math.round(p[1] / 1.5) + v)); }
    for (const pa of D.paths) {
      const hw = pa[0] ? 0.8 : 0.5, col = pa[0] ? PAVED : DIRT, Q = along(pts(pa, 1), 2.5), W = Q.map(() => pa[0] ? hw : hw * (0.75 + R() * 0.55));   // (a trodden path now narrower, now wider, without steps in its edge)
      for (let k = 0; k + 1 < Q.length; k++) {
        const a = Q[k], b = Q[k + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (vrDist(m[0], m[1]) > 60 || inLake(m[0], m[1]) || old.has(Math.round(m[0] / 1.5) + ',' + Math.round(m[1] / 1.5))) continue;
        st.paths += drape([side(a, -W[k]), side(a, W[k]), side(b, W[k + 1]), side(b, -W[k + 1])], 0.07, v => shade(col, 0.86 + 0.28 * hum(v[0] * 2.1, v[2] * 2.1)));
      }
      for (const p of Q) keep(p[0], p[1], hw + 0.7);
    }
  };
})();
