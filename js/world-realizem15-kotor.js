// WORLD — realizem 15: Kotor, Črna gora (docs/realizem.md, »Postopek za vse proge«)
// What OpenStreetMap maps within 60 m of the road and the pass's own world (js/world-prelaz.js, PL_LOOK.kotor) does not draw yet.
// Hooked by wrapping the look's own hooks (PL_LOOK.kotor.pre, .extra): loaded right after the shared world of the passes.
//
// Drawn: the dry bed of the torrent that the serpentines cross four times (waterway=stream, intermittent=yes, way 1337669495; the line
//   is the track's own data, def.streams): where it lies beyond the road's barrier line and within 60 m of the road. Three stretches:
//   below the first crossing, on the slope between the second and the third, above the fourth (past the finish).
//   The four small bridges over it (ways 1359338889, 1359338893, 1359338891, 1359338887: bridge=yes, 3 m wide, 6-7 m long; the last one past the
//   finish): a low parapet of squared stone with a coping and end posts along the barrier line, both sides (the first three over the pass's
//   own low wall there); an arch in the retaining wall under it where one stands (the two with a drop below).
//   The ruined shed ~215 m after the start (way 358634742, building=shed, ruins=yes; def.bld's kind 3): its walls broken off at 0.6-2.2 m, no roof,
//   the fallen stones inside. The game's road is wider than the real one: the ruin stands moved out as far as its near corner clears the barrier line.
//   The car park at hairpin 6's viewpoint (node 12137350048, capacity=4): parked cars up to four, beside those the pass's world stands there.
//   The trodden path to the viewpoint at hairpin 2 (way 1311368323: highway=path, informal, surface=ground): a narrow strip of bare earth.
// Not drawn again (the pass's world has them): the two viewpoints with their lay-bys (nodes 12138682148, 12137350047, 10925318705: the terraces at
//   the hairpins' tips).
// Not drawn at all, said in the pull request: the gully itself (the game's ground is smooth there), the bed between the first and the
//   second and between the third and the fourth crossing (the supporting walls of the legs stand there).
// Assumed and said so in the pull request: the bed's width (1.6–3.4 m), its pale limestone gravel, earthen edges and blocks; dry (intermittent);
//   the parapets' and the ruin's heights and stone, the arches' size, the path's width (0.9 m).
// Drawn into the scenery chunks (scen.get): no new draw calls, only vertices.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kotor) return;
  const API = World.api, L = API.PL_LOOK.kotor;
  const { box, caGround, clamp, crAt, lerp, rng, rock, vary, vrNear, TAU } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const BAND = 60, STEP = 1, CLEAR = 0.7, MIN = 16;   // (the band by the road; a sample every metre; this far beyond the barrier line at least; no run under 16 m)
  const near = (x, z) => { const v = vrNear(x, z); return v.i >= 0 ? v.dd : 99; };   // (metres beyond the road's barrier line)

  // the bed's runs: the streams' samples in the band, clear of the road, of the level plots and of the houses; a run's end is brought up to the limit itself
  // (to the foot of the road's wall, where the real stream goes under the road)
  function place({ P, exclPush, blds }) {
    const runs = [], N = T.N, pads = (P && P.pads) || [], hs = blds || [];
    const inBand = (x, z) => { for (let i = 0; i < N; i++) { const dx = T.px[i] - x, dz = T.pz[i] - z; if (dx * dx + dz * dz <= BAND * BAND) return true; } return false; };
    const ok = (x, z) => { const dd = near(x, z);
      return dd >= CLEAR && inBand(x, z) && !pads.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 2) && !hs.some(b => Math.hypot(b.x - x, b.z - z) < Math.hypot(b.L, b.W) / 2 + 2) ? dd : -1; };
    const edge = (bad, good) => { let a = bad, b = good; for (let i = 0; i < 5; i++) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (ok(m[0], m[1]) >= 0) b = m; else a = m; }
      return Math.hypot(b[0] - good[0], b[1] - good[1]) > 0.4 ? { x: b[0], z: b[1], dd: ok(b[0], b[1]) } : null; };
    for (const st of T.def.streams || []) {
      const p = st.p || [], pts = [];
      for (let k = 0; k + 3 < p.length; k += 2) {
        const n = Math.max(1, Math.round(Math.hypot(p[k + 2] - p[k], p[k + 3] - p[k + 1]) / STEP));
        for (let j = 0; j < n; j++) pts.push([lerp(p[k], p[k + 2], j / n), lerp(p[k + 1], p[k + 3], j / n)]);
      }
      if (p.length >= 2) pts.push([p[p.length - 2], p[p.length - 1]]);
      let cur = [], prev = null;
      const end = () => { if (cur.length >= MIN) runs.push(cur); cur = []; };
      for (const q of pts) {
        const dd = ok(q[0], q[1]);
        if (dd >= 0) { if (!cur.length && prev) { const e = edge(prev, q); if (e) cur.push(e); } cur.push({ x: q[0], z: q[1], dd }); }
        else { if (cur.length) { const e = edge(q, prev); if (e) cur.push(e); } end(); }
        prev = q;
      }
      end();
    }
    for (const Q of runs) for (let k = 0; k < Q.length; k += 2) exclPush(Q[k].x, Q[k].z, 2.4);   // (no trees, shrubs or loose blocks of the slope in the bed)
    return runs;
  }

  // a small block: five sides and a flat top (29 vertices; the big ones are the world's own boulders, rock())
  function cobble(g, x, y, z, r, h, rot, col, R) {
    const B = [], U = [], sh = k => [col[0] * k, col[1] * k, col[2] * k];
    for (let k = 0; k < 5; k++) { const a = rot + (k + (R() - 0.5) * 0.5) / 5 * TAU, c = Math.cos(a) * r * (0.85 + R() * 0.3), s = Math.sin(a) * r * (0.85 + R() * 0.3);
      B.push([x + c, y - 0.12, z + s]); U.push([x + c * 0.55, y + h * (0.8 + R() * 0.4), z + s * 0.55]); }
    for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; g.quadO(B[k], B[j], U[j], U[k], sh(0.8 + R() * 0.14), [x, y, z]); }
    for (let k = 1; k < 4; k++) g.triO(U[0], U[k], U[k + 1], sh(1.08), [x, y - 5, z]);
  }

  // a run: a strip of pale rubble on the ground (small flat facets, each its own shade), its uneven edges fading into earth, cobbles on it and blocks mostly
  // along its edges; full width at the road's wall, narrowing to nothing where the band ends
  function draw(scen, runs, R) {
    const rc = L.rockCols, pick = () => rc[Math.floor(R() * rc.length)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const tone = () => sh(R() < 0.2 ? pick() : L.scree, 0.86 + R() * 0.14), F = [-1, -0.5, 0, 0.5, 1];
    for (const Q of runs) {
      const n = Q.length, S = [], W = [];
      for (let k = 0; k <= n / 4 + 1; k++) W.push([0.8 + R() * 0.9, 0.8 + R() * 0.9]);   // (the half-widths: a new pair every 4 m)
      for (let k = 0; k < n; k++) {
        const q = Q[k], a = Q[Math.max(0, k - 1)], b = Q[Math.min(n - 1, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
        const e = Math.min(Q[0].dd > 8 ? k : 99, Q[n - 1].dd > 8 ? n - 1 - k : 99), f = Math.min(1, 0.2 + e / 8), i = Math.floor(k / 4), t = k / 4 - i;
        const wl = lerp(W[i][0], W[i + 1][0], t) * f, wr = lerp(W[i][1], W[i + 1][1], t) * f;
        const at = (u, dy) => { let x = q.x + nx * u, z = q.z + nz * u;   // (by the road's wall the strip is pulled in: nothing of it inside the barrier line)
          for (let j = 0; j < 4 && q.dd < 6 && near(x, z) < 0.3; j++) { u *= 0.6; x = q.x + nx * u; z = q.z + nz * u; }
          return [x, caGround(x, z) + dy, z]; };
        const p = F.map((v, j) => at((v + (j % 4 ? (R() - 0.5) * 0.44 : 0)) * (v < 0 ? wl : wr), 0.2 - 0.06 * Math.abs(v) + (j % 4 ? (R() - 0.5) * 0.06 : 0)));
        S.push({ wl, wr, nx, nz, x: q.x, z: q.z, p, lo: at(-wl - 0.9, -0.1), ro: at(wr + 0.9, -0.1), cb: vary(L.bank, R, 0.05) });
      }
      for (let k = 0; k < n - 1; k++) {
        const a = S[k], b = S[k + 1], g = scen.get((a.x + b.x) / 2, (a.z + b.z) / 2), cl = tone(), cr = tone();
        const on = (v, t) => { const u = v * (v < 0 ? lerp(a.wl, b.wl, t) : lerp(a.wr, b.wr, t)); return [lerp(a.x, b.x, t) + a.nx * u, lerp(a.z, b.z, t) + a.nz * u]; };
        for (let j = 0; j < 4; j++) { const c = tone(); g.quadUp(a.p[j], a.p[j + 1], b.p[j + 1], b.p[j], [c, c, c, c]); }
        g.quadUp(a.lo, a.p[0], b.p[0], b.lo, [a.cb, cl, cl, b.cb]); g.quadUp(a.p[4], a.ro, b.ro, b.p[4], [cr, a.cb, b.cb, cr]);
        for (let m = 0; m < 4; m++) {   // (cobbles: three to a metre)
          const [x, z] = on((R() * 2 - 1) * 1.1, R()), r = 0.14 + R() * R() * 0.3;
          if (R() < 0.75 && near(x, z) >= 0.5) cobble(scen.get(x, z), x, caGround(x, z) + 0.17, z, r, r * (0.5 + R() * 0.5), R() * TAU, sh(pick(), 0.92 + R() * 0.2), R);
        }
        const [x, z] = on((R() < 0.5 ? -1 : 1) * (R() < 0.7 ? 0.8 + R() * 0.4 : R() * 0.6), R()), sz = 0.4 + R() * R() * 0.8, ry = sz * (0.5 + R() * 0.35);   // (a block: one to three metres)
        if (R() < 0.35 && near(x, z) >= 0.9) rock(scen.get(x, z), x, caGround(x, z) + 0.14 + ry * 0.22, z, sz * 1.2, ry, sz, R() * TAU, vary(pick(), R, 0.08), R, 0.28);
      }
    }
  }

  /* ---- the bridges: [from, to] metres after the start (their ends on the road's line) ---- */
  const BRIDGES = [[3706, 3713], [3976, 3983], [4797, 4804], [5115, 5121]];
  function bridges({ scen, out }, R) {
    const H = 0.96, E0 = -0.24, E1 = 0.38, own = new Set(), sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k], ST = [0.68, 0.66, 0.6], CP = [0.76, 0.74, 0.68];
    for (const [a, b] of BRIDGES) for (const side of [-1, 1]) {
      const s0 = T.startS + a - 2, s1 = T.startS + b + 2, n = Math.round((s1 - s0) / 0.9), rows = [];
      for (let k = 0; k <= n; k++) { const s = lerp(s0, s1, k / n), q = { ...crAt(s) }, bar = side > 0 ? q.br : q.bl;
        const f = s / T.ds, i = clamp(Math.floor(f), 0, T.N - 2), hy = lerp(T.hy[i], T.hy[i + 1], f - i), at = (e, h) => { const o = side * (bar + 0.12 + e); return [q.px + q.nx * o, hy + h, q.pz + q.nz * o]; };
        const o = at(0.5, 0), dy = caGround(o[0], o[2]) - hy; rows.push({ at, dy, rot: Math.atan2(q.tz, q.tx) }); }
      const g = scen.get(rows[0].at(0, 0)[0], rows[0].at(0, 0)[2]);
      const JT = [0.3, 0.29, 0.26], mix = (p, q, f) => [lerp(p[0], q[0], f), lerp(p[1], q[1], f), lerp(p[2], q[2], f)], tone = () => { const v = 0.72 + R() * 0.34, w = (R() - 0.5) * 0.06; return [ST[0] * v + w, ST[1] * v, ST[2] * v - w]; };
      for (let k = 0; k < n; k++) { const p = rows[k], q = rows[k + 1], inn = p.at(0.07, 0.3), lo = (r) => Math.max(-0.6, Math.min(-0.1, r.dy - 0.2));
        g.quadO(p.at(E0, -0.3), q.at(E0, -0.3), q.at(E0, H), p.at(E0, H), JT, inn);   // (the joints' dark mortar, the blocks 2 cm before it)
        const far = rows[n >> 1].dy < -4;   // (the outer face in blocks too where it stands over a drop, seen from the leg below)
        for (const e of far ? [E0 - 0.02, E1 + 0.02] : [E0 - 0.02]) for (const [y0, y1, o] of [[-0.02, 0.4, 0], [0.44, H - 0.03, 0.4]]) { const f0 = 0.02 + o * R() * 0.5, f1 = 0.98 - o * R() * 0.4;
          g.quadO(mix(p.at(e, y0), q.at(e, y0), f0), mix(p.at(e, y0), q.at(e, y0), f1), mix(p.at(e, y1), q.at(e, y1), f1), mix(p.at(e, y1), q.at(e, y1), f0), tone(), inn); }
        g.quadO(p.at(E1, lo(p)), q.at(E1, lo(q)), q.at(E1, H), p.at(E1, H), far ? JT : sh(ST, 0.9), inn);
        g.quadO(p.at(E0 - 0.05, H), q.at(E0 - 0.05, H), q.at(E1 + 0.05, H), p.at(E1 + 0.05, H), sh(CP, 0.86 + R() * 0.18), inn); }   // (the coping, a little over the faces)
      for (const r of [rows[0], rows[n]]) { const p = r.at(0.09, -0.3); box(g, p[0], p[1], p[2], 0.62, 1.52, 0.68, r.rot, sh(ST, 0.98), sh(CP, 1.05), true); }   // (the end posts)
      const m = rows[n >> 1];
      if (m.dy < -4) {   // a retaining wall under the parapet: the bridge's opening in it, dark, in a ring of lighter voussoirs, on the wall's face
        const sm = (s0 + s1) / 2, W = 1.5, spr = -2.8, M = 8, DK = [0.07, 0.07, 0.075];
        const pt = (u, y, e) => { const q = crAt(sm + u), o = side * ((side > 0 ? q.br : q.bl) + 0.42 - y / 20 + e); return [q.px + q.nx * o, q.hy + y, q.pz + q.nz * o]; };   // (on the wall's face, battered 1 in 20)
        const f = pt(0, -6, 0.5), foot = clamp(caGround(f[0], f[2]) - crAt(sm).hy + 0.05, spr - 5, spr - 0.4), inn = pt(0, spr, -3), arc = (r, k, e) => { const v = Math.PI * k / M; return pt(-Math.cos(v) * r, spr + Math.sin(v) * r, e); }, low = (k) => pt(-Math.cos(Math.PI * k / M) * W, foot, 0.08);
        for (let k = 0; k < M; k++) { g.quadO(low(k), low(k + 1), arc(W, k + 1, 0.08), arc(W, k, 0.08), DK, inn); g.quadO(arc(W, k, 0.12), arc(W + 0.42, k, 0.12), arc(W + 0.42, k + 1, 0.12), arc(W, k + 1, 0.12), tone(), inn); }
      }
      for (let j = T.idx(s0); j <= T.idx(s1); j++) own.add(j * 2 + (side > 0 ? 1 : 0));
    }
    const bk = out.barKind; if (bk) out.barKind = (i, side) => own.has(i * 2 + (side > 0 ? 1 : 0)) ? 1 : bk(i, side);   // (stone on the barrier line)
  }

  /* ---- the ruined shed: its outline's corners ---- */
  const RUIN = [[-54.5, 165.4], [-62.6, 164.2], [-68.6, 179.1], [-60.1, 179.5]];
  function ruinAt() {   // the outline moved straight out from the road until it clears the barrier line by 0.6 m
    const cx = RUIN.reduce((a, p) => a + p[0], 0) / 4, cz = RUIN.reduce((a, p) => a + p[1], 0) / 4, v = vrNear(cx, cz); if (v.i < 0) return null;
    let ux = cx - T.px[v.i], uz = cz - T.pz[v.i]; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
    const clear = (d) => { for (let k = 0; k < 4; k++) { const p = RUIN[k], q = RUIN[(k + 1) % 4]; for (let j = 0; j < 8; j++) if (near(lerp(p[0], q[0], j / 8) + ux * d, lerp(p[1], q[1], j / 8) + uz * d) < 0.6) return false; } return true; };
    for (let d = 0; d <= 9; d += 0.5) if (clear(d)) return { x: cx + ux * d, z: cz + uz * d, p: RUIN.map(p => [p[0] + ux * d, p[1] + uz * d]) };
    return null;
  }
  function ruinDraw({ scen, CR }, U, R) {
    const g = scen.get(U.x, U.z), pick = () => vary([0.53, 0.52, 0.48], R, 0.2), door = Math.floor(R() * 3) + 3;
    for (let k = 0; k < 4; k++) {
      const p = U.p[k], q = U.p[(k + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 1.35), rot = Math.atan2(q[1] - p[1], q[0] - p[0]); let h = 1.7 + R() * 0.5;
      for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = lerp(p[0], q[0], t), z = lerp(p[1], q[1], t), corner = j === 0 || j === n - 1;
        h = corner ? 1.6 + R() * 0.6 : clamp(h + (R() - 0.55) * 0.9, 0.35, 2.1); if (k === 1 && j === door) continue;   // (the doorway, a gap)
        const e = (l / n) / 2, y = Math.min(caGround(x, z), caGround(x + Math.cos(rot) * e, z + Math.sin(rot) * e), caGround(x - Math.cos(rot) * e, z - Math.sin(rot) * e)), w = l / n + 0.02;
        const y1 = caGround(x, z) + h, ym = Math.min(y1 - 0.25, caGround(x, z) + 0.45 + R() * 0.35), a = pick(), c = pick();   // (two courses of blocks, the upper one a little out of line)
        box(g, x, y - 0.3, z, w, ym - y + 0.3, 0.6, rot, a, null, true);
        box(g, x + (R() - 0.5) * 0.1, ym, z + (R() - 0.5) * 0.1, w * (0.86 + R() * 0.12), y1 - ym, 0.46 + R() * 0.12, rot + (R() - 0.5) * 0.08, c, [c[0] * 1.1, c[1] * 1.1, c[2] * 1.08], true); }
    }
    for (let k = 0; k < 8; k++) { const a = R(), b = R(), w = [(1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b]; let x = 0, z = 0; U.p.forEach((p, i) => { x += p[0] * w[i]; z += p[1] * w[i]; });   // (the walls' and the roof's stones, fallen in)
      const r = 0.35 + R() * 0.45; rock(g, x, caGround(x, z) + r * 0.15, z, r * 1.2, r * 0.6, r, R() * TAU, pick(), R, 0.25); }
    if (CR) CR.block(U.x, U.z, 16.5, 9.5, Math.atan2(U.p[2][1] - U.p[1][1], U.p[2][0] - U.p[1][0]));
  }

  /* ---- the car park: nose to the wall, side by side, where the pass's own cars (its slots and random stream, js/world-prelaz.js, L.view) leave room ---- */
  function cars({ scen, pulls, padF }, R) {
    const s6 = T.startS + 1819, p = pulls.find(q => q !== padF && Math.abs(q.i * T.ds - s6) < 40); if (!p) return;
    const dx = p.x - T.px[p.i], dz = p.z - T.pz[p.i], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, tx = -uz, tz = ux, RV = rng(L.seed + 71 + p.i), own = [], n = Math.max(10, Math.round(p.r * 3));
    for (let k = 0; k <= n; k++) { const a = (k / n - 0.5) * 4.1, c = Math.cos(a), s = Math.sin(a); if (vrNear(p.x + (ux * c + tx * s) * (p.r - 0.3), p.z + (uz * c + tz * s) * (p.r - 0.3)).dd >= 0.8) { RV(); RV(); } }
    for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.42, u = Math.cos(a) * (p.r - 3), t = Math.sin(a) * (p.r - 3); if (RV() < 0.25 || vrNear(p.x + ux * u + tx * t, p.z + uz * u + tz * t).dd < 1.6) continue; RV(); own.push([t, a]); }
    const COL = [[0.9, 0.9, 0.88], [0.7, 0.72, 0.74], [0.62, 0.14, 0.11], [0.26, 0.4, 0.6]]; let m = own.length;
    for (const t of [0, 2.35, -2.35, 4.4, -4.4]) { if (m >= 4) break;
      const u = Math.sqrt(Math.max(0, (p.r - 0.8) ** 2 - (Math.abs(t) + 0.9) ** 2)) - 2.3, x = p.x + ux * u + tx * t, z = p.z + uz * u + tz * t;
      if (own.some(o => Math.abs(o[0] - t) < 2.15 + Math.abs(o[1]) * 1.2) || [-2, 0, 2].some(e => vrNear(x + ux * e, z + uz * e).dd < 1.2)) continue;
      API.caCar(scen.get(x, z), x, caGround(x, z), z, Math.atan2(uz, ux) + (R() - 0.5) * 0.06, vary(COL[m % 4], R, 0.06)); own.push([t, 0]); m++; }
    return m;
  }

  /* ---- the path to the viewpoint: from the asphalt's edge on, over the verge to the terrace (its last point, 79.7 / -143.5 on the map, lies
     behind the game's barrier line: moved to the terrace's open side) ---- */
  const PATH = [[66.6, -127.1], [70.7, -137.0], [80.5, -138.2]];
  function path({ scen }, R) {
    const Q = []; for (let k = 0; k < 2; k++) { const a = PATH[k], b = PATH[k + 1], n = Math.round(Math.hypot(b[0] - a[0], b[1] - a[1])); for (let j = k ? 1 : 0; j <= n; j++) Q.push([lerp(a[0], b[0], j / n), lerp(a[1], b[1], j / n)]); }
    const S = []; const EARTH = [0.45, 0.41, 0.32], EDGE = [0.4, 0.41, 0.32];
    Q.forEach((q, k) => { const v = vrNear(q[0], q[1]); if (v.i < 0 || v.d < T.def.halfWidth + 0.2) return;
      const a = Q[Math.max(0, k - 1)], b = Q[Math.min(Q.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l, m = (R() - 0.5) * 0.3, w = 0.42 + R() * 0.1;
      const at = (u) => { const x = q[0] + nx * (m + u), z = q[1] + nz * (m + u), r = vrNear(x, z); return [x, Math.max(caGround(x, z), r.dd < 0.3 ? T.hy[r.i] - 0.1 : -1e9) + 0.05, z]; };
      S.push({ p: [-w - 0.3, -w, w, w + 0.3].map(at), c: vary(EARTH, R, 0.06) }); });
    for (let k = 0; k + 1 < S.length; k++) { const a = S[k], b = S[k + 1], g = scen.get(a.p[1][0], a.p[1][2]), C = [[EDGE, EDGE], [a.c, b.c], [a.c, b.c], [EDGE, EDGE]];
      for (let j = 0; j < 3; j++) g.quadUp(a.p[j], a.p[j + 1], b.p[j + 1], b.p[j], [C[j][0], C[j + 1][0], C[j + 1][1], C[j][1]]); }
  }

  const pre0 = L.pre, extra0 = L.extra; let cur = null, ruin = null;
  L.pre = function (k) {
    if (pre0) pre0.call(this, k);
    const j = k.blds.findIndex(b => b.kind === 3); if (j >= 0) k.blds.splice(j, 1);   // (the ruin: drawn here, never as a house)
    ruin = (T.def.bld || []).some(b => b[6] === 3) ? ruinAt() : null;
    if (ruin) k.exclPush(ruin.x, ruin.z, 11);
    cur = place(k);
  };
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    if (!cur) return;
    draw(k.scen, cur, rng(L.seed + 1501));
    bridges(k, rng(L.seed + 1502)); if (ruin) ruinDraw(k, ruin, rng(L.seed + 1503));
    const parked = cars(k, rng(L.seed + 1504)); path(k, rng(L.seed + 1505));
    Object.assign(k.out.marks || {}, { kotorOb: { ruin: ruin && [ruin.x, ruin.z], cars: parked, bridges: BRIDGES.length } });
    cur = ruin = null;
  };
})();
