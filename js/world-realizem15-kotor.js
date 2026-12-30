// WORLD — realizem 15: Kotor, Črna gora (docs/realizem.md, »Postopek za vse proge«)
// What OpenStreetMap maps within 60 m of the road and the pass's own world (js/world-prelaz.js, PL_LOOK.kotor) does not draw yet.
// Hooked by wrapping the look's own hooks (PL_LOOK.kotor.pre, .extra): loaded right after the shared world of the passes.
//
// Drawn: the dry bed of the torrent that the serpentines cross four times (waterway=stream, intermittent=yes, way 1337669495; the line
//   is the track's own data, def.streams): where it lies beyond the road's barrier line and within 60 m of the road. Three stretches:
//   below the first crossing, on the slope between the second and the third, above the fourth (past the finish).
//   At the fourth crossing (about 4780–4810 m after the start, right of the road; the user's decision of 23. 12. 2026, »poglobi strugo in
//   pod cesto nariši odprtino, široko približno 3 m«): the bed lies in a gully cut into the ground from the road down to the lip of the
//   slope, and a stone headwall with a low arched opening stands under the road's verge, where the bed comes out from under the road.
//   The same at the first two (about 3716 and 3984 m, right of the road; the user's answer to the third phase's cards): at the first the
//   bed comes out, at the second it goes in, its gully running out up the slope.
//   The ruined shed right of the road at about 222 m (way 358634742; the same answer), moved out of the game's wider road.
// Not drawn again (the pass's world has them): the parapets of the four small bridges (ways 1359338889, 1359338893, 1359338891,
//   1359338887: the look's own low stone walls stand there), the two viewpoints with their lay-bys (nodes 12138682148, 12137350047,
//   10925318705, 12137350048: the terraces at the hairpins' tips), the trodden path to the first of them (way 1311368323: on the
//   terrace's gravel, inside the barrier line).
// Not drawn at all, said in the pull request: the gully and the opening at the crossing past the finish, the bed between the first and the
//   second and between the third and the fourth crossing (the supporting walls of the legs stand there).
// Assumed and said so in the pull request: the bed's width (1.6–3.4 m), its pale limestone gravel, earthen edges and blocks; dry (intermittent).
//   The crossings' openings: OpenStreetMap maps bridges there and nothing of their size or form. The width of about 3 m, the gully's
//   depth (2.3 m), the low segmental arch and the masonry are estimates without a source (docs/proge/kotor.md).
// The road, its barrier line and the ground the cars and the camera stand on (caGround, the world's groundH) are untouched: the gully and
//   the opening lie beyond the barrier line (the stone parapet), where no car comes; only the picture of the ground changes there.
// Drawn into the scenery chunks (scen.get) and into the terrain's own tile (a finer patch in place of a few of its 5 m cells): no new
//   draw calls, only vertices.
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kotor) return;
  const API = World.api, L = API.PL_LOOK.kotor;
  const { box, caGround, clamp, lerp, rng, rock, vary, vrNear, TAU } = API;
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
  function draw(scen, runs, R, Gs) {
    const rc = L.rockCols, pick = () => rc[Math.floor(R() * rc.length)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const tone = () => sh(R() < 0.2 ? pick() : L.scree, 0.86 + R() * 0.14), F = [-1, -0.5, 0, 0.5, 1];
    for (const Q of runs) {
      const n = Q.length, S = [], W = [], mine = Gs.filter(G => G.Q === Q), gy = mine.length ? (x, z) => mine.reduce((a, b) => (Math.hypot(b.hx - x, b.hz - z) < Math.hypot(a.hx - x, a.hz - z) ? b : a)) : null, gnd = gy ? (x, z) => gy(x, z).gnd(x, z) : caGround;   // (gy: the run's gully nearer to the point: one at each end at most)
      const into = (x, z, lim) => { if (!gy) return [x, z]; const G = gy(x, z), c = sat(G.D(x) / 0.5), v = G.lat(x, z), m = lerp(Math.abs(v), Math.min(Math.abs(v), lim), c), o = (m - Math.abs(v)) * Math.sign(v);
        return [x + G.ex * o, z + G.ez * o]; };   // (in the gully the stones lie on its floor, not in its walls)
      for (let k = 0; k <= n / 4 + 1; k++) W.push([0.8 + R() * 0.9, 0.8 + R() * 0.9]);   // (the half-widths: a new pair every 4 m)
      for (let k = 0; k < n; k++) {
        const q = Q[k], a = Q[Math.max(0, k - 1)], b = Q[Math.min(n - 1, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = -(b.z - a.z) / l, nz = (b.x - a.x) / l;
        const e = Math.min(Q[0].dd > 8 ? k : 99, Q[n - 1].dd > 8 ? n - 1 - k : 99), f = Math.min(1, 0.2 + e / 8), i = Math.floor(k / 4), t = k / 4 - i;
        const c = gy ? sat(gy(q.x, q.z).D(q.x) / 0.5) : 0, wl = lerp(lerp(W[i][0], W[i + 1][0], t) * f, GY.fw - 0.08, c), wr = lerp(lerp(W[i][1], W[i + 1][1], t) * f, GY.fw - 0.08, c), eo = lerp(0.9, 0.06, c);   // (in the gully: its floor from wall to wall)
        const at = (u, dy) => { let x = q.x + nx * u, z = q.z + nz * u;   // (by the road's wall the strip is pulled in: nothing of it inside the barrier line)
          for (let j = 0; j < 4 && q.dd < 6 && near(x, z) < 0.3; j++) { u *= 0.6; x = q.x + nx * u; z = q.z + nz * u; }
          return [x, gnd(x, z) + dy, z]; };
        const p = F.map((v, j) => at((v + (j % 4 ? (R() - 0.5) * 0.44 : 0)) * (v < 0 ? wl : wr), 0.2 - 0.06 * Math.abs(v) + (j % 4 ? (R() - 0.5) * 0.06 : 0)));
        S.push({ wl, wr, nx, nz, x: q.x, z: q.z, p, lo: at(-wl - eo, -0.1), ro: at(wr + eo, -0.1), cb: vary(L.bank, R, 0.05) });
      }
      for (let k = 0; k < n - 1; k++) {
        const a = S[k], b = S[k + 1], g = scen.get((a.x + b.x) / 2, (a.z + b.z) / 2), cl = tone(), cr = tone();
        const on = (v, t) => { const u = v * (v < 0 ? lerp(a.wl, b.wl, t) : lerp(a.wr, b.wr, t)); return [lerp(a.x, b.x, t) + a.nx * u, lerp(a.z, b.z, t) + a.nz * u]; };
        for (let j = 0; j < 4; j++) { const c = tone(); g.quadUp(a.p[j], a.p[j + 1], b.p[j + 1], b.p[j], [c, c, c, c]); }
        g.quadUp(a.lo, a.p[0], b.p[0], b.lo, [a.cb, cl, cl, b.cb]); g.quadUp(a.p[4], a.ro, b.ro, b.p[4], [cr, a.cb, b.cb, cr]);
        for (let m = 0; m < 4; m++) {   // (cobbles: three to a metre)
          const o = on((R() * 2 - 1) * 1.1, R()), [x, z] = into(o[0], o[1], GY.fw - 0.3), r = 0.14 + R() * R() * 0.3;
          if (R() < 0.75 && near(x, z) >= 0.5) cobble(scen.get(x, z), x, gnd(x, z) + 0.17, z, r, r * (0.5 + R() * 0.5), R() * TAU, sh(pick(), 0.92 + R() * 0.2), R);
        }
        const o = on((R() < 0.5 ? -1 : 1) * (R() < 0.7 ? 0.8 + R() * 0.4 : R() * 0.6), R()), [x, z] = into(o[0], o[1], GY.fw - 0.7), sz = 0.4 + R() * R() * 0.8, ry = sz * (0.5 + R() * 0.35);   // (a block: one to three metres)
        if (R() < 0.35 && near(x, z) >= 0.9) rock(scen.get(x, z), x, gnd(x, z) + 0.14 + ry * 0.22, z, sz * 1.2, ry, sz, R() * TAU, vary(pick(), R, 0.08), R, 0.28);
      }
    }
  }

  /* ---- three crossings: the gully and the opening under the road (the user's decisions, above; sizes and form: estimates without a
     source). Only the picture: caGround, the barrier line and the verge stay as they are. ---- */
  // depth: the floor under the ground at the headwall; fall: the floor's own
  // fall (m/m) down to where it comes out on the slope; fw / lw: the half-widths of the floor (the opening: 3 m) and of the gully's lip;
  // bar: how far the opening reaches in under the road's verge (which hides the ground there); wall: the headwall, this far beyond the
  // barrier's offset (T.br): just inside the outer edge of the verge behind the parapet (the world of the passes ends it at 1.9 m);
  // hw: the headwall's half-length; spring / rise: the arch's springing over the floor and its rise; lj: how far the gully's lip wanders
  const GY = { depth: 2.3, fall: 0.08, fw: 1.5, lw: 2.2, lj: 0.3, pale: 1.05, face: 0.55, bar: 1.5, wall: 1.84, hw: 2.5, spring: 0.9, rise: 0.6 };
  // the three crossings (metres after the start) whose bed leaves the road's right side; up: the bed comes down to the road there (the opening
  // takes it in): the gully gets shallower up the slope, to nothing `run` metres from the headwall
  const AT = [{ m0: 4770, m1: 4840 }, { m0: 3690, m1: 3750 }, { m0: 3955, m1: 4015, up: true, run: 12 }];
  const sat = v => Math.max(0, Math.min(1, v));

  // the run with an end at the road's right side there (`up`: the bed's lower end), and its frame: (hx, hz) the headwall's middle, t along the bed
  // away from the road, e across it (towards +z)
  function gullyOf(runs, A) {
    for (const Q of runs) {
      const q = k => Q[A.up ? Q.length - 1 - k : k], q0 = q(0);
      if (Q.length < 16 || q0.dd >= 2) continue;
      const v = vrNear(q0.x, q0.z); if (v.i < 0) continue;
      const m = v.i * T.ds - T.startS, o = (q0.x - T.px[v.i]) * T.nx[v.i] + (q0.z - T.pz[v.i]) * T.nz[v.i];
      if (m < A.m0 || m > A.m1 || o <= 0) continue;
      let tx = q(12).x - q(1).x, tz = q(12).z - q(1).z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      if (Math.abs(tx) < 0.8) continue;   // (the patch of the terrain below is laid out in columns across a bed that runs west or east)
      // the headwall's line: the verge's outer edge, sample by sample, as metres down the bed (u) against metres across it (w)
      const sd = tx < 0 ? 1 : -1, ex = tz * sd, ez = -tx * sd, k = Math.abs(tx), E = [];
      for (let j = v.i - 6; j <= v.i + 6; j++) { const i = (j + T.N) % T.N, x = T.px[i] + T.nx[i] * (T.br[i] + GY.wall) - q0.x, z = T.pz[i] + T.nz[i] * (T.br[i] + GY.wall) - q0.z; E.push([x * ex + z * ez, x * tx + z * tz]); }
      E.sort((a, b) => a[0] - b[0]);
      const edge = w => { let a = 0; while (a < E.length - 2 && E[a + 1][0] < w) a++; return lerp(E[a][1], E[a + 1][1], (w - E[a][0]) / (E[a + 1][0] - E[a][0] || 1)); };
      if (E[0][0] > -GY.hw || E[E.length - 1][0] < GY.hw) continue;
      const u0 = edge(0), hx = q0.x + tx * u0, hz = q0.z + tz * u0, y0 = caGround(hx, hz);
      const G = { Q, tx, tz, ex, ez, hx, hz, y0 };
      G.zc = x => hz + (x - hx) * tz / tx;                    // (the bed's middle at x)
      G.s = x => (x - hx) / tx;                               // (metres down the bed from the headwall; under the verge: negative)
      G.lat = (x, z) => (z - G.zc(x)) * k;                    // (metres across the bed)
      G.D = x => { const s = G.s(x); if (s < -GY.bar - 0.02 || s > 14) return 0;
        if (A.up && s > 0) return GY.depth * sat(1 - s / A.run);
        return Math.max(0, caGround(x, G.zc(x)) - (y0 - GY.depth + (A.up ? GY.fall : -GY.fall) * s)); };   // (the gully's depth at x)
      G.carve = (x, z) => { const v = Math.abs(G.lat(x, z)); return v >= GY.lw ? 0 : G.D(x) * sat((GY.lw - v) / (GY.lw - GY.fw)); };
      // the ground as drawn; behind the opening's end the bed sinks under the verge (it used to run to the parapet's foot)
      G.gnd = (x, z) => G.s(x) < -GY.bar - 0.02 ? caGround(x, z) - 0.8 : caGround(x, z) - G.carve(x, z);
      G.pt = (s, v, y) => [hx + tx * s + ex * v, y, hz + tz * s + ez * v];
      G.sw = w => edge(w) - u0;                               // (the headwall at w metres across the bed: the bed does not cross the road quite square)
      let se = 2; while (se < 14 && G.D(hx + tx * se) > 0) se += 0.25;
      G.se = se;                                              // (where the floor comes out on the slope)
      return G;
    }
    return null;
  }

  /* ---- the brow of a very steep fill (4120 m, left): where the 5 m grid drops many metres from one vertex to the next, the face is one cell seen
     edge-on and the ground's colour and light jumped along its line. Only the picture: around such a drop each vertex's colour, light and rock
     share run over into its neighbours'; no height moves (caGround, the barrier line and the walls stay as they are). Only at that place, on the
     road's left (m0..m1, over `fade` metres to nothing at the ends): at the retaining walls' feet elsewhere (2170 m, 4120 m right, 4810 m left)
     the walls' own drop made a narrow light strip on the level ground (the review B822). ---- */
  const BROW = { m0: 4085, m1: 4155, fade: 15, out: 45, d0: 9, d1: 15, reach: 2, runs: 4, road: 25 };   // (the drop per cell in metres from which it counts, and in full; how many cells around it; passes; only this near the road, metres)
  function brows(ground) {
    const VG = API.VR.G, C = API.VRC, VT = API.VRT, n = VT + 1, V = new Map(); if (!ground || !ground.children || !VG) return 0;
    const id = (i, j) => j * 100000 + i;
    for (const m of ground.children) if (m.isMesh) m.userData.noAO = true;   // (all the ground, needed with the brow too: aoWorld of js/world.js takes the terrain's
      // own steep cells for walls and lays a dark strip with cut ends at their feet, e.g. at 4111-4114 m. The tag also keeps the tiles out of the phone's joining, js/telefon-spoj.js: they are
      // drawn and culled one by one, fewer vertices for about the same draw calls. Not to be taken off without measuring both)
    for (const m of ground.children) { const A = m.geometry && m.geometry.attributes, p = A && A.position; if (!p || p.count !== n * n || !A.steep || !A.color || !A.normal) continue;
      const i0 = Math.round((p.array[0] - VG.x0) / C), j0 = Math.round((p.array[2] - VG.z0) / C); if (Math.abs(p.array[3] - p.array[0] - C) > 0.01) continue;   // (the full tiles only)
      for (let q = 0; q < n * n; q++) { const i = i0 + q % n, j = j0 + Math.floor(q / n), k = id(i, j); let v = V.get(k);
        if (!v) V.set(k, v = { i, j, y: p.array[q * 3 + 1], w: 0, at: [], a: [A.color.array[q * 3], A.color.array[q * 3 + 1], A.color.array[q * 3 + 2], A.normal.array[q * 3], A.normal.array[q * 3 + 1], A.normal.array[q * 3 + 2], A.steep.array[q]] });
        v.at.push([A, q]); } }
    // (how much of it at that vertex: 1 on the place's length left of the road, 0 on the right, past the ends and further out; against that stretch of
    // the road alone, as the face's foot lies nearer to the leg below)
    const S = []; for (let m = BROW.m0; m <= BROW.m1; m += 2) { const i = T.idx(T.startS + m); S.push([m, T.px[i], T.pz[i], T.nx[i], T.nz[i]]); }
    const at = o => { const x = VG.x0 + o.i * C, z = VG.z0 + o.j * C; let bd = 1e9, q = null; for (const p of S) { const d = Math.hypot(x - p[1], z - p[2]); if (d < bd) { bd = d; q = p; } }
      const l = -((x - q[1]) * q[3] + (z - q[2]) * q[4]); return l <= 0 ? 0 : sat(Math.min(q[0] - BROW.m0, BROW.m1 - q[0]) / BROW.fade) * sat((BROW.out - l) / 5); };
    const E = BROW.reach, hit = new Set();
    for (const v of V.values()) { let d = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const o = V.get(id(v.i + a, v.j + b)); if (o) d = Math.max(d, Math.abs(o.y - v.y)); }
      const w = sat((d - BROW.d0) / (BROW.d1 - BROW.d0)); if (!w || !(VG.dd[v.j * VG.nx + v.i] < BROW.road)) continue;
      for (let a = -E; a <= E; a++) for (let b = -E; b <= E; b++) { const o = V.get(id(v.i + a, v.j + b)); if (o) { if (o.on == null) o.on = at(o); o.w = Math.max(o.w, w * o.on * sat(1.25 - Math.hypot(a, b) / (E + 1))); if (o.w > 0) hit.add(o); } } }
    for (let r = 0; r < BROW.runs; r++) { const next = [];
      for (const v of hit) { const s = [0, 0, 0, 0, 0, 0, 0]; let t = 0;
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const o = V.get(id(v.i + a, v.j + b)); if (!o) continue; const k = (a ? 1 : 2) * (b ? 1 : 2); t += k; for (let q = 0; q < 7; q++) s[q] += o.a[q] * k; }
        next.push([v, v.a.map((x, q) => lerp(x, s[q] / t, v.w))]); }
      for (const [v, a] of next) v.a = a; }
    for (const v of hit) { const l = Math.hypot(v.a[3], v.a[4], v.a[5]) || 1;
      for (const [A, q] of v.at) { for (let c = 0; c < 3; c++) { A.color.array[q * 3 + c] = v.a[c]; A.normal.array[q * 3 + c] = v.a[3 + c] / l; } A.steep.array[q] = v.a[6]; } }
    return hit.size;
  }

  // the terrain's picture: the 5 m cells around the gully are taken out of their tiles and a finer patch is laid in their place (0.5 m
  // columns across the bed; along it: the ground on either side, the two walls, the floor), its outer edge on the cells' own edges
  function cut(G, ground) {
    const VG = API.VR.G, C = API.VRC, VT = API.VRT, NV = (VT + 1) * (VT + 1), Lt = C * VT;
    if (!ground || !ground.children || !VG) return false;
    const tiles = new Map();
    for (const m of ground.children) { const g = m.geometry, p = g && g.attributes.position;
      if (!p || p.count !== NV && !g.userData.kotorGully || !g.index || !g.attributes.steep || !g.attributes.color) continue;
      tiles.set(Math.round((p.array[0] - VG.x0) / Lt) + ',' + Math.round((p.array[2] - VG.z0) / Lt), m); }
    let bar = GY.bar; const gl = x => Math.abs((x - VG.x0) / C - Math.round((x - VG.x0) / C)) * C;
    if (gl(G.hx - G.tx * bar) < 0.2) bar -= 0.3;   // (the opening's end wall: clear of the grid's own lines)
    const xb = G.hx - G.tx * bar, xb2 = xb - G.tx * 0.04, xb3 = xb - G.tx * 0.08, xa = G.hx + G.tx * (G.se + 0.5), xo = G.hx - G.tx * (bar + 0.5), xW = Math.min(xa, xo), xE = Math.max(xa, xo), wz = (GY.lw + GY.lj + 0.4) / Math.abs(G.tx);
    const i0 = Math.floor((xW - VG.x0) / C), i1 = Math.floor((xE - VG.x0) / C);
    const j0 = Math.floor((Math.min(G.zc(xW), G.zc(xE)) - wz - VG.z0) / C), j1 = Math.floor((Math.max(G.zc(xW), G.zc(xE)) + wz - VG.z0) / C);
    if (i1 - i0 > 8 || j1 - j0 > 4) return false;
    // the grid's own vertices at the cells' corners: normal, colour, steep (from the tiles themselves)
    const cor = new Map();
    const corner = (i, j) => { const key = i + ',' + j; if (cor.has(key)) return cor.get(key);
      let o = null;
      for (const ti of i % VT ? [Math.floor(i / VT)] : [i / VT, i / VT - 1]) for (const tj of j % VT ? [Math.floor(j / VT)] : [j / VT, j / VT - 1]) {
        const m = tiles.get(ti + ',' + tj); if (!m || o) continue;
        const q = (j - tj * VT) * (VT + 1) + (i - ti * VT), A = m.geometry.attributes, n = A.normal.array, c = A.color.array;
        o = { n: [n[q * 3], n[q * 3 + 1], n[q * 3 + 2]], c: [c[q * 3], c[q * 3 + 1], c[q * 3 + 2]], s: A.steep.array[q] }; }
      cor.set(key, o); return o; };
    for (let j = j0; j <= j1 + 1; j++) for (let i = i0; i <= i1 + 1; i++) if (!corner(i, j)) return false;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (!tiles.has(Math.floor(i / VT) + ',' + Math.floor(j / VT))) return false;
    const gAt = (x, z) => {   // (the ground's own normal, colour and steep at (x, z): as the tile's two triangles give them)
      const gx = (x - VG.x0) / C, gz = (z - VG.z0) / C, i = Math.max(i0, Math.min(i1, Math.floor(gx))), j = Math.max(j0, Math.min(j1, Math.floor(gz))), u = sat(gx - i), v = sat(gz - j);
      const w = u + v <= 1 ? [1 - u - v, u, v, 0] : [0, 1 - v, 1 - u, u + v - 1], Q = [corner(i, j), corner(i + 1, j), corner(i, j + 1), corner(i + 1, j + 1)], o = { n: [0, 0, 0], c: [0, 0, 0], s: 0 };
      for (let q = 0; q < 4; q++) { for (let a = 0; a < 3; a++) { o.n[a] += Q[q].n[a] * w[q]; o.c[a] += Q[q].c[a] * w[q]; } o.s += Q[q].s * w[q]; }
      return o; };
    // the columns (x) and the rows of each (z: five bands, each with its own vertices, so the lips and the floor's edges stay sharp)
    const X0 = VG.x0 + i0 * C, X1 = VG.x0 + (i1 + 1) * C, Z0 = VG.z0 + j0 * C, Z1 = VG.z0 + (j1 + 1) * C, xs = [xb, xb2, xb3];
    for (let a = 0; a <= (i1 - i0 + 1) * 10; a++) { const x = X0 + a * 0.5; if (Math.abs(x - xb) > 0.08 && Math.abs(x - xb3) > 0.08 || a % 10 === 0) xs.push(x); }
    xs.sort((a, b) => a - b);
    const kx = Math.abs(G.tx), lwz = (GY.lw + GY.lj) / kx, nA = Math.ceil((Math.max(G.zc(X0), G.zc(X1)) - lwz - Z0) / 0.5), nE = Math.ceil((Z1 - Math.min(G.zc(X0), G.zc(X1)) - lwz) / 0.5);
    if (Math.min(G.zc(X0), G.zc(X1)) - lwz - Z0 < 0.2 || Z1 - Math.max(G.zc(X0), G.zc(X1)) - lwz < 0.2) return false;
    // (across the bed: metres from its middle and the share of the depth; a wall: its lip, a bulge, its foot; the lip wanders along the bed)
    const lip = (x, sg) => GY.lw + GY.lj * Math.sin(G.s(x) * 1.9 + sg * 1.3) * sat(G.D(x) / 0.5), fw = GY.fw, hash = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
    const band = (b, x) => b === 1 ? [[-lip(x, -1), 0], [-lerp(fw, lip(x, -1), 0.4), 0.56 + 0.12 * Math.sin(x * 2.3)], [-fw, 1]] : b === 2 ? [[-fw, 1], [-fw / 2, 1], [0, 1], [fw / 2, 1], [fw, 1]] :
      [[fw, 1], [lerp(fw, lip(x, 1), 0.4), 0.56 + 0.12 * Math.sin(x * 2.9 + 2)], [lip(x, 1), 0]], kind = 'gwfwg';
    const wallC = L.scree.map(v => v * GY.pale), floorC = [L.bank[0], L.bank[1], L.bank[2]];   // (the walls: the bed's own pale limestone, so that the shaded one is no black hole)
    const P = [], N = [], Cc = [], U = [], S = [], I = [];
    let nv = 0;
    for (let b = 0; b < 5; b++) {
      const rows = b === 0 ? nA + 1 : b === 4 ? nE + 1 : b === 2 ? 5 : 3, first = nv;
      for (let xi = 0; xi < xs.length; xi++) {
        const x = xs[xi], zc = G.zc(x), D = G.D(x), f = sat(D / 0.5), s = G.s(x), hid = s < -0.1 && kind[b] !== 'g', back = x === xb2 && kind[b] !== 'g', bd = kind[b] === 'g' ? null : band(b, x);
        for (let r = 0; r < rows; r++) {
          const z = b === 0 ? lerp(Z0, zc - lip(x, -1) / kx, r / nA) : b === 4 ? lerp(zc + lip(x, 1) / kx, Z1, r / nE) : zc + bd[r][0] / kx, pr = bd ? bd[r][1] : 0, g = gAt(x, z);
          let n = g.n, c = g.c, st = g.s;
          if (kind[b] === 'w') { const sg = b === 1 ? 1 : -1, wn = [G.ex * sg * D, GY.lw - GY.fw, G.ez * sg * D];   // (a wall: its own face's normal, the rock's colour)
            const wl = Math.hypot(wn[0], wn[1], wn[2]) || 1, ff = f * GY.face; n = [lerp(g.n[0], wn[0] / wl, ff), lerp(g.n[1], wn[1] / wl, ff), lerp(g.n[2], wn[2] / wl, ff)];
            const wf = r === (b === 1 ? 0 : 2) ? (hid ? 0 : f * 0.35) : f, tn = 0.86 + 0.2 * hash(xi, b * 7 + r);   // (the lip itself: still mostly the ground's colour)
            c = [lerp(g.c[0], wallC[0] * tn, wf), lerp(g.c[1], wallC[1] * tn, wf), lerp(g.c[2], wallC[2] * tn, wf)]; st = lerp(g.s, 0.35, f); }
          else if (kind[b] === 'f') { c = [lerp(g.c[0], floorC[0], f), lerp(g.c[1], floorC[1], f), lerp(g.c[2], floorC[2], f)]; st = g.s * (1 - f); }
          const nl = Math.hypot(n[0], n[1], n[2]) || 1, dark = hid ? lerp(1, 0.3, sat((back ? 1 : D) * pr / 0.08)) : 1;   // (under the verge: dark, but for the lip, which lies in the ground's own face)
          P.push(x, caGround(x, z) - (back ? 0.5 * Math.min(1, pr * 4) : D * pr), z); N.push(n[0] / nl, n[1] / nl, n[2] / nl); Cc.push(c[0] * dark, c[1] * dark, c[2] * dark); U.push(x / 10, -z / 10); S.push(st); nv++;   // (back: the riser behind the opening's end, kept under the verge)
        }
      }
      for (let a = 0; a + 1 < xs.length; a++) for (let r = 0; r + 1 < rows; r++) { const p = first + a * rows + r, q = p + rows, c = p + 1, d = q + 1; I.push(p, c, q, q, c, d); }
    }
    // the tiles: without the cells; the patch goes to the tile of the headwall's cell
    const hi = Math.max(i0, Math.min(i1, Math.floor((G.hx - VG.x0) / C))), hj = Math.max(j0, Math.min(j1, Math.floor((G.hz - VG.z0) / C))), home = tiles.get(Math.floor(hi / VT) + ',' + Math.floor(hj / VT));
    const touched = new Set(); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) touched.add(tiles.get(Math.floor(i / VT) + ',' + Math.floor(j / VT)));
    for (const m of touched) {
      const g = m.geometry, p = g.attributes.position.array, ti = Math.round((p[0] - VG.x0) / Lt), tj = Math.round((p[2] - VG.z0) / Lt), old = g.index.array, base = g.attributes.position.count, keep = [];
      for (let e = 0; e < old.length; e += 3) {   // (a grid triangle's cell: its lowest column and row; another gully's patch, laid before: kept)
        const v = [old[e], old[e + 1], old[e + 2]], i = ti * VT + Math.min(...v.map(q => q % (VT + 1))), j = tj * VT + Math.min(...v.map(q => Math.floor(q / (VT + 1))));
        if (v[0] < NV && i >= i0 && i <= i1 && j >= j0 && j <= j1) continue; keep.push(v[0], v[1], v[2]); }
      if (m === home) {
        const add = (name, arr, size) => { const o = g.attributes[name].array, n = new Float32Array(o.length + arr.length); n.set(o); n.set(arr, o.length); g.setAttribute(name, new THREE.BufferAttribute(n, size)); };
        add('position', P, 3); add('normal', N, 3); add('color', Cc, 3); add('uv', U, 2); add('steep', S, 1);
        for (const q of I) keep.push(base + q); g.userData.kotorGully = true;
      }
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(keep), 1)); g.computeBoundingSphere();
    }
    return true;
  }

  // the headwall under the verge's edge and the opening: coursed limestone, a low segmental arch with its ring of voussoirs, the dark barrel behind it
  function headwall(scen, G, R) {
    // (W: the face in strips narrower than the quarter metre from which the world lays a contact shadow at a face's foot: over the gully it would hang in the air)
    const g = scen.get(G.hx, G.hz), rc = L.rockCols, sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k], W = 0.2, CH = 0.3, hw = GY.hw, fw = GY.fw;
    const ar = (fw * fw + GY.rise * GY.rise) / (2 * GY.rise), tones = new Map();
    const tone = (a, b) => { const key = a + ',' + b; if (!tones.has(key)) tones.set(key, sh(R() < 0.25 ? rc[Math.floor(R() * rc.length)] : L.rockWarm, 0.84 + R() * 0.2)); return tones.get(key); };
    const pw = (v, y, ds) => G.pt(G.sw(v) + (ds || 0), v, y);                       // (a point of the wall's face)
    const gy = (s, v) => { const p = G.pt(s, v, 0); return G.gnd(p[0], p[2]); };    // (the drawn ground)
    const fl = v => gy(G.sw(v), Math.max(-fw, Math.min(fw, v)));                    // (the floor at the wall)
    const top = v => { const p = pw(v, 0); return caGround(p[0], p[2]) + 0.02; };   // (the wall's top: the ground under the verge's edge)
    const bot = v => Math.abs(v) < fw - 1e-6 ? fl(v) + GY.spring + Math.sqrt(ar * ar - v * v) - (ar - GY.rise) : fl(v) - 0.3;   // (its foot, or the arch over the opening)
    const front = [G.hx - G.tx * 6, G.y0, G.hz - G.tz * 6], y00 = Math.floor((fl(0) - 0.3) / CH) * CH;
    for (let a = 0; a < Math.round(2 * hw / W); a++) {
      const v0 = -hw + a * W, v1 = v0 + W, b0 = bot(v0 + 1e-4), b1 = bot(v1 - 1e-4), t0 = top(v0), t1 = top(v1);
      for (let c = 0; y00 + c * CH < Math.max(t0, t1); c++) {
        const ya = y00 + c * CH, yb = ya + CH, l0 = Math.max(ya, b0), l1 = Math.max(ya, b1), h0 = Math.min(yb, t0), h1 = Math.min(yb, t1);
        if (h0 - l0 <= 0.005 && h1 - l1 <= 0.005) continue;
        g.quadO(pw(v0, Math.min(l0, h0)), pw(v1, Math.min(l1, h1)), pw(v1, h1), pw(v0, h0), tone(c, Math.floor((a + (c % 2) * 1.5) / 2.5)), front);
      }
    }
    // the coping under the verge's edge
    for (let a = 0; a < Math.round(2 * hw / 0.5); a++) { const v0 = -hw + a * 0.5, v1 = v0 + 0.5, t0 = top(v0) + 0.06, t1 = top(v1) + 0.06, c = sh(rc[a % rc.length], 1.02 + R() * 0.08);
      g.quadO(pw(v0, t0 - 0.24, 0.07), pw(v1, t1 - 0.24, 0.07), pw(v1, t1, 0.07), pw(v0, t0, 0.07), sh(c, 0.9), front);
      g.quadUp(pw(v0, t0, 0.07), pw(v1, t1, 0.07), pw(v1, t1, -0.12), pw(v0, t0, -0.12), [c, c, c, c]);
      g.quadO(pw(v0, t0 - 0.24, 0.07), pw(v1, t1 - 0.24, 0.07), pw(v1, t1 - 0.24, 0), pw(v0, t0 - 0.24, 0), sh(c, 0.6), [G.hx, G.y0 + 9, G.hz]); }
    // the arch's ring, the barrel's soffit and its sides
    const nS = 12, mid = [G.hx - G.tx * GY.bar / 2, fl(0) + 0.6, G.hz - G.tz * GY.bar / 2], back = v => -GY.bar - 0.02;
    const ring = v => { const y = bot(v) - fl(v) - GY.spring + (ar - GY.rise), l = Math.hypot(v, y) || 1; return [v + v / l * 0.3, bot(v) + y / l * 0.3]; };
    for (let a = 0; a < nS; a++) {
      const v0 = -fw + a * 2 * fw / nS + 1e-4, v1 = -fw + (a + 1) * 2 * fw / nS - 1e-4, r0 = ring(v0), r1 = ring(v1), c = sh(rc[(a * 5 + 1) % rc.length], a === nS / 2 - 1 || a === nS / 2 ? 1.1 : 0.98 + (a % 2) * 0.08);
      g.quadO(pw(v0, bot(v0), 0.04), pw(v1, bot(v1), 0.04), pw(r1[0], r1[1], 0.04), pw(r0[0], r0[1], 0.04), c, front);
      const st = sh(L.rockWarm, 0.62), dk = sh(L.rockWarm, 0.16);
      g.quadO(pw(v0, bot(v0), 0.04), pw(v1, bot(v1), 0.04), G.pt(back(v1), v1, bot(v1)), G.pt(back(v0), v0, bot(v0)), st, [mid[0], mid[1] + 9, mid[2]], null, [st, st, dk, dk]);
    }
    for (const sg of [-1, 1]) { const v = sg * (fw - 1e-4), st = sh(L.rockWarm, 0.66), dk = sh(L.rockWarm, 0.18), f = fl(v) - 0.3, t = fl(v) + GY.spring;
      g.quadO(pw(v, f, 0.04), pw(v, t, 0.04), G.pt(back(v), v, t), G.pt(back(v), v, f), st, G.pt(-GY.bar / 2, sg * 9, f), null, [st, st, dk, dk]);
      const q = sg * (fw + 0.3), c = sh(rc[sg > 0 ? 2 : 4], 1.02);   // (the jambs' stones under the ring's ends)
      for (let k = 0; k < 3; k++) g.quadO(pw(v, f + 0.3 + k * 0.3, 0.04), pw(q, f + 0.3 + k * 0.3, 0.04), pw(q, f + 0.6 + k * 0.3, 0.04), pw(v, f + 0.6 + k * 0.3, 0.04), sh(c, 0.94 + (k % 2) * 0.1), front); }
  }

  /* ---- the ruined shed (the user's answer to the third phase's cards; docs/proge/kotor.md, »Tretja faza«) ----
     OpenStreetMap, way 358634742 (building=shed, ruins=yes), right of the road ~222 m after the start: its outline (below, metres on the
     track's map). The game's road is wider than the real one and its barrier line cuts the outline: the ruin stands moved straight out from
     the road until it clears the line by 0.6 m. Walls broken off at 0.35–2.2 m, no roof, a doorway, the fallen stones inside: estimates
     without a source. Into the scenery's chunk there (no new draw call); no circle of its own in the scenery (the pass's world is drawn
     the same with and without it); beyond the barrier line: nothing collides. */
  const RUIN = [[-54.5, 166.1], [-62.7, 165.0], [-68.7, 179.9], [-60.2, 180.3]];
  function ruinAt() {
    const cx = RUIN.reduce((a, p) => a + p[0], 0) / 4, cz = RUIN.reduce((a, p) => a + p[1], 0) / 4, v = vrNear(cx, cz); if (v.i < 0) return null;
    let ux = cx - T.px[v.i], uz = cz - T.pz[v.i]; const l = Math.hypot(ux, uz) || 1; ux /= l; uz /= l;
    const clear = (d) => { for (let k = 0; k < 4; k++) { const p = RUIN[k], q = RUIN[(k + 1) % 4]; for (let j = 0; j < 8; j++) if (near(lerp(p[0], q[0], j / 8) + ux * d, lerp(p[1], q[1], j / 8) + uz * d) < 0.6) return false; } return true; };
    for (let d = 0; d <= 9; d += 0.5) if (clear(d)) return { x: cx + ux * d, z: cz + uz * d, d, p: RUIN.map(p => [p[0] + ux * d, p[1] + uz * d]) };
    return null;
  }
  function ruinDraw(scen, U, R, CR) {
    const g = scen.get(U.x, U.z), pick = () => vary([0.53, 0.52, 0.48], R, 0.2), door = Math.floor(R() * 3) + 3;
    for (let k = 0; k < 4; k++) {
      const p = U.p[k], q = U.p[(k + 1) % 4], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(l / 1.35), rot = Math.atan2(q[1] - p[1], q[0] - p[0]); let h = 1.7 + R() * 0.5;
      if (CR) CR.block((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, l, 0.6, rot);   // (no spectator stands in a wall)
      for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = lerp(p[0], q[0], t), z = lerp(p[1], q[1], t), corner = j === 0 || j === n - 1;
        h = corner ? 1.6 + R() * 0.6 : clamp(h + (R() - 0.55) * 0.9, 0.35, 2.1); if (k === 1 && j === door) continue;   // (the doorway, a gap)
        const e = (l / n) / 2, y = Math.min(caGround(x, z), caGround(x + Math.cos(rot) * e, z + Math.sin(rot) * e), caGround(x - Math.cos(rot) * e, z - Math.sin(rot) * e)), w = l / n + 0.02;
        const y1 = caGround(x, z) + h, ym = Math.min(y1 - 0.25, caGround(x, z) + 0.45 + R() * 0.35), a = pick(), c = pick();   // (two courses of blocks, the upper one a little out of line)
        box(g, x, y - 0.3, z, w, ym - y + 0.3, 0.6, rot, a, null, true);
        box(g, x + (R() - 0.5) * 0.1, ym, z + (R() - 0.5) * 0.1, w * (0.86 + R() * 0.12), y1 - ym, 0.46 + R() * 0.12, rot + (R() - 0.5) * 0.08, c, [c[0] * 1.1, c[1] * 1.1, c[2] * 1.08], true); }
    }
    for (let k = 0; k < 8; k++) { const a = R(), b = R(), w = [(1 - a) * (1 - b), a * (1 - b), a * b, (1 - a) * b]; let x = 0, z = 0; U.p.forEach((p, i) => { x += p[0] * w[i]; z += p[1] * w[i]; });   // (the walls' and the roof's stones, fallen in)
      const r = 0.35 + R() * 0.45; rock(g, x, caGround(x, z) + r * 0.15, z, r * 1.2, r * 0.6, r, R() * TAU, pick(), R, 0.25); }
  }

  const pre0 = L.pre, extra0 = L.extra; let cur = null;
  L.pre = function (k) { if (pre0) pre0.call(this, k); cur = place(k); };
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    const nb = brows(k.out && k.out.ground); if (k.out && k.out.marks) k.out.marks.kotorBrows = nb;
    const U = ruinAt(); if (U) { ruinDraw(k.scen, U, rng(L.seed + 1503), k.CR); if (k.out && k.out.marks) k.out.marks.kotorRuin = [U.x, U.z, U.d]; }
    if (!cur) return;
    const Gs = [];
    for (const A of AT) { const G = gullyOf(cur, A); if (G && cut(G, k.out && k.out.ground)) Gs.push(G); }   // (no gully without its terrain: the bed stays on the ground as elsewhere)
    draw(k.scen, cur, rng(L.seed + 1501), Gs);
    Gs.forEach((G, i) => headwall(k.scen, G, rng(L.seed + 1502 + i * 10)));
    if (k.out && k.out.marks) k.out.marks.kotorGullies = Gs.map(G => [G.hx, G.hz, G.se]);
    cur = null;
  };
})();
