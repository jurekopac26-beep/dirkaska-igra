/* =========================================================================
   WORLD — Hakone (theme 'hakone'), realism fixes of 21. 12. 2026: what lies beside the real road and was not drawn. Data:
   js/data/hakone.js (HK_REAL, at its end; © OpenStreetMap contributors, ODbL 1.0), heights: the track's own open terrain model.
   - The bypass road (national road 1's two-lane motor road): under the track's bridge at 19.25 km, over the track on three viaducts (19.50,
     19.64 and 20.20 km), then beside it to 24.9 km with its bridges. Assumptions: 9 m between its walls, at least 4.8 m clear over the track.
   - The rivers Hayakawa (beside national road 1) and Sukumo (beside road 732), the streams with their culverts' parapets, three waterfalls.
     The levels are the terrain model's lowest across the channel, falling all the way downstream; widths are assumptions (16, 12, 8 and 7 m).
   - The car parks (49) with their bays and parked cars (two in five bays taken: an assumption), the pond at Miyanoshita.
   - The traffic signals at six junctions and five crossings (Japan's: the three lights side by side on an arm over the lane).
   All of it only for the look and past the barrier line (the arms and the viaducts well above the cars); the track, its barriers and the
   collisions stay as they are. API.hkPriprava computes the levels (before the ground's mesh), API.hkTla shapes the ground (from hkFix),
   API.hkPopravki draws into the world's own scenery chunks; only the water has a mesh of its own.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { box, cyl, rng, vrGround, vrNear, vrDem, vrDist, rock, parkedCar, Chunks } = API;
  const CS = 16, key = (i, j) => i * 65536 + j;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, st01 = (a, b, x) => { const t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  let S = null;   // the shapes in the ground: { cells: Map of 16 m cells -> [segment], roads: the bypass's stretches, rivers, streams, parks }

  const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
  const polyD = (P, x, z) => { let m = 1e9; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[j], b = P[i], ex = b[0] - a[0], ez = b[1] - a[1], t = cl(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1); m = Math.min(m, Math.hypot(a[0] + ex * t - x, a[1] + ez * t - z)); } return m; };
  const pairs = (a, k0) => { const o = []; for (let k = k0; k + 1 < a.length; k += 2) o.push([a[k], a[k + 1]]); return o; };
  const segPut = (cells, a, b, r, e) => { for (let i = Math.floor((Math.min(a[0], b[0]) - r) / CS); i <= Math.floor((Math.max(a[0], b[0]) + r) / CS); i++) for (let j = Math.floor((Math.min(a[1], b[1]) - r) / CS); j <= Math.floor((Math.max(a[1], b[1]) + r) / CS); j++) { const k = key(i, j); let L = cells.get(k); if (!L) cells.set(k, L = []); L.push(e); } };
  const tan = (p, k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };

  API.hkPriprava = function (T, def, brAt) {
    S = null; if (typeof HK_REAL === 'undefined') return;
    const D = HK_REAL, cells = new Map(), nearC = (x, z) => { const n = vrNear(x, z); return n.i < 0 ? null : { i: n.i, d: n.d, dd: n.dd, hn: n.hn }; };
    const onB = new Uint8Array(T.N); for (const [a, b] of def.bridges || []) for (let s = brAt(a - 3), n = 0; n <= (b - a + 6) / T.ds; n++) onB[T.idx((s + n * T.ds) % T.len)] = 1;
    // the bypass: the land's height along it, evened out; straight from end to end over a bridge; clear over (or under) the track where they cross
    const roads = D.ov.map(o => {
      const p = pairs(o.p, 0), n = p.length, b = [...o.b].map(Number);
      // a bridge goes on to past the barriers (two points at most: the game's verges are wider than the road's)
      for (let k = 1; k + 1 < n; k++) for (const s of [-1, 1]) if (o.b[k] === '1' && o.b[k + s] !== '1') { const i0 = vrNear(p[k][0], p[k][1]).i; for (let q = 1; q <= 2 && p[k + s * q]; q++) { const c = nearC(...p[k + s * q]); if (c && c.dd < 5.3 && Math.abs(c.i - i0) * T.ds < 45) b[k + s * q] = 1; else break; } }
      // beside the hairpins it runs 14-16 m from the track's axis, inside the game's wide barriers: there moved out to just past them (up to ~7 m)
      const far0 = (k) => { return !!b[k]; }, push = (q) => { const m = vrNear(q[0], q[1]); if (m.i < 0 || onB[m.i]) return null; const s = Math.sign(m.lat) || 1, w = (s > 0 ? T.br[m.i] : T.bl[m.i]) + 5.4 - Math.abs(m.lat); return w > 0 && w < 11 ? [T.nx[m.i] * s * w, T.nz[m.i] * s * w] : null; };
      for (let it = 0; it < 3; it++) { const d = p.map((q, k) => (far0(k) ? null : push(q)) || [0, 0]);
        for (let k = 0; k < n; k++) { let a = d[k], w = Math.hypot(a[0], a[1]); if (it < 2) for (let q = 1; q <= 12; q++) for (const s of [-q, q]) { const e = d[k + s]; if (!e) continue; const f = 0.5 + 0.5 * Math.cos(Math.PI * q / 13), l = Math.hypot(e[0], e[1]) * f; if (l > w) { w = l; a = [e[0] * f, e[1] * f]; } } p[k] = [p[k][0] + a[0], p[k][1] + a[1]]; } }
      const y0 = p.map(q => vrDem(q[0], q[1])), y = [];
      for (let k = 0; k < n; k++) { let s = 0, w = 0; for (let j = -8; j <= 8; j++) { const q = k + j; if (q < 0 || q >= n || b[q]) continue; const g = 9 - Math.abs(j); s += y0[q] * g; w += g; } y.push(w ? s / w : NaN); }
      for (let k = 0; k < n; k++) if (b[k] || y[k] !== y[k]) { let a = k - 1, e = k; while (e < n && (b[e] || y[e] !== y[e])) e++; const ya = a >= 0 ? y[a] : y[e], ye = e < n ? y[e] : ya; for (let q = k; q < e; q++) { y[q] = mix(ya, ye, (q - a) / (e - a)); } k = e; }
      const D6 = 6, lim = [];
      for (let k = 0; k < n; k++) { const c = nearC(p[k][0], p[k][1]); if (!c || c.dd > 5) continue;
        if (b[k]) lim.push([k, 1, c.hn + 6.1]); else if (onB[c.i]) lim.push([k, -1, c.hn - 6.4]); }
      for (let k = 0; k < n; k++) for (const [q, sg, h] of lim) { const d = Math.max(0, Math.abs(k - q) * D6 - 6) * 0.075; if (sg > 0) y[k] = Math.max(y[k], h - d); }
      for (let k = 0; k < n; k++) for (const [q, sg, h] of lim) { const d = Math.max(0, Math.abs(k - q) * D6 - 6) * 0.075; if (sg < 0) y[k] = Math.min(y[k], h + d); }
      for (let r = 0; r < 4; r++) for (let k = 1; k + 1 < n; k++) if (!lim.some(l => Math.abs(l[0] - k) < 3)) y[k] = (y[k - 1] + 2 * y[k] + y[k + 1]) / 4;
      return { p, b, y };
    });
    for (const r of roads) for (let k = 0; k + 1 < r.p.length; k++) segPut(cells, r.p[k], r.p[k + 1], 17, { t: 0, a: r.p[k], b: r.p[k + 1], ya: r.y[k], yb: r.y[k + 1], br: r.b[k] || r.b[k + 1] });
    // the side roads drawn by the world and the bypass: a river's channel stops at them (they cross it on the ground left between)
    for (const r of def.stranske || []) { const p = pairs(r[6], 0); for (let k = 0; k + 1 < p.length; k++) segPut(cells, p[k], p[k + 1], r[3] / 2 + 3, { t: 3, a: p[k], b: p[k + 1], r: r[3] / 2 + 2.5 }); }
    const flow = (a, st) => {   // a river's or a stream's levels: the lowest land across it, under the road beside it, never rising downstream
      const w = a[0], p = pairs(a, 1), h = [];
      for (let k = 0; k < p.length; k++) { const [tx, tz] = tan(p, k); let lo = 1e9; for (const o of st ? [0] : [-w, -w / 2, 0, w / 2, w]) lo = Math.min(lo, vrDem(p[k][0] - tz * o, p[k][1] + tx * o));
        const c = nearC(p[k][0], p[k][1]); let v = lo - (st ? 0.5 : 0.9); if (c && c.dd < 34) v = Math.min(v, c.hn - (st ? 1.4 : 3) + Math.max(0, c.dd - 8) * 0.25);
        h.push(k ? Math.min(h[k - 1], v) : v); }
      for (let k = 0; k + 1 < p.length; k++) segPut(cells, p[k], p[k + 1], w / 2 + 12, { t: st ? 2 : 1, a: p[k], b: p[k + 1], ya: h[k], yb: h[k + 1], w });
      return { w, p, h };
    };
    const rivers = D.rivers.map(a => flow(a, false)), streams = D.streams.map(a => flow(a, true));
    // the car parks: level with the road beside them (its height across from each point), farther off the land's own mean step up or down
    const parks = [];
    const park = (P, asf, water) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, cx = 0, cz = 0; for (const [x, z] of P) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); cx += x / P.length; cz += z / P.length; }
      let dm = 1e9; for (const [x, z] of P) { const c = nearC(x, z); if (c) dm = Math.min(dm, c.dd); }
      const c = nearC(cx, cz); if (!c) return null; const off = (vrDem(cx, cz) - c.hn) * st01(2, 12, dm) * (water ? 0.8 : 1), o = { P, x0, x1, z0, z1, asf, off: water ? Math.min(off, -0.8) : cl(off, -5, 5), water, dm }; o.ym = c.hn + o.off;
      segPut(cells, [x0, z0], [x1, z1], 9, { t: 4, k: o }); parks.push(o); return o; };
    for (const a of D.parks) park(pairs(a, 2), a[1], false);
    const pond = park(pairs(D.pond, 0), 0, true);
    S = { cells, roads, rivers, streams, parks, pond, onB };
  };

  // the ground at (x, z): h what it was, dd past the road's barrier line
  API.hkTla = function (x, z, h, dd) {
    const L = S && S.cells.get(key(Math.floor(x / CS), Math.floor(z / CS))); if (!L) return h;
    const nq = vrNear(x, z), i = nq.i, hn = nq.hn, onB = i >= 0 && S.onB[i];
    if (dd < 1.2 && !onB) return h;
    let bed = 1e9, side = false, rd = 1e9, ry = 0, rb = 0;
    for (const e of L) {
      if (e.t === 4) { const o = e.k; if (i < 0 || dd < 1.2 || x < o.x0 - 9 || x > o.x1 + 9 || z < o.z0 - 9 || z > o.z1 + 9) continue; const d = inPoly(o.P, x, z) ? 0 : polyD(o.P, x, z); if (d < 9) h = mix((o.water ? o.ym - 0.9 : hn + o.off - 0.2), h, st01(o.water ? 0 : 3.5, o.water ? 4 : 9, d) ); continue; }
      const ex = e.b[0] - e.a[0], ez = e.b[1] - e.a[1], t = cl(((x - e.a[0]) * ex + (z - e.a[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1), d = Math.hypot(e.a[0] + ex * t - x, e.a[1] + ez * t - z);
      if (e.t === 3) { if (d < e.r) side = true; continue; }
      const y = e.ya + (e.yb - e.ya) * t;
      if (e.t === 0) { if (d < rd) { rd = d; ry = y; rb = e.br; } continue; }
      if (e.t === 1) bed = Math.min(bed, y - 0.8 + Math.max(0, d - e.w / 2 + 1) * 1.05); else bed = Math.min(bed, y - 0.45 + Math.max(0, d - 2.6) * 0.8);
    }
    if (!side && bed < h) { const keep = onB ? -1e9 : i >= 0 ? hn - 0.5 - Math.max(0, dd - 1.6) * 1.5 : -1e9; h = Math.min(h, Math.max(bed, keep)); }
    if (rd < 14) { if (rb) h = Math.min(h, ry - 2.2 + Math.max(0, rd - 6) * 1.2); else { const f = st01(14, 5.4, rd) * (onB ? 1 : st01(1.2, 4, dd)); let to = ry - 0.4; if (to > h && i >= 0) to = Math.max(h, Math.min(to, hn - 0.3 + Math.max(0, dd - 1) * 0.9)); h = mix(h, to, f); } }
    return h;
  };
  // the ground's colour in the channels (gravel and wet stone) and on the car parks: null elsewhere
  API.hkBarva = function (x, z, h) {
    const L = S && S.cells.get(key(Math.floor(x / CS), Math.floor(z / CS))); if (!L) return null; let f = 0;
    for (const e of L) { if (e.t !== 1 && e.t !== 2) continue; const ex = e.b[0] - e.a[0], ez = e.b[1] - e.a[1], t = cl(((x - e.a[0]) * ex + (z - e.a[1]) * ez) / (ex * ex + ez * ez || 1), 0, 1), d = Math.hypot(e.a[0] + ex * t - x, e.a[1] + ez * t - z), y = e.ya + (e.yb - e.ya) * t; if (h < y + 2.2) f = Math.max(f, st01(e.w / 2 + 5, e.w / 2 + 1, d)); }
    return f > 0 ? f : null;
  };

  API.hkStanje = () => S;
  API.hkPopravki = function (C) {
    if (!S) return;
    const { T, scen, exclPush, inRect, out, def, at, root, tex } = C, N = T.N, W = (i) => (i % N + N) % N, R = rng(5521), onB = S.onB;
    const st = { bypass: 0, viaducts: 0, river: 0, stream: 0, parapets: 0, falls: 0, parks: 0, bays: 0, cars: 0, signals: 0, overMin: 1e9 }; out.marks.popravki = st;
    const near = (x, z) => { const n = vrNear(x, z); return { i: n.i, dd: n.i < 0 ? 99 : n.dd, hn: n.hn, lat: n.lat, d: n.d }; };
    const quad = (g, a, b, c, d, col) => g.quadUp(a, b, c, d, [col, col, col, col]);

    /* ---- the bypass ---- */
    const ASF = [0.33, 0.33, 0.34], WHT = [0.88, 0.88, 0.85], YEL = [0.86, 0.66, 0.16], CON = [0.66, 0.65, 0.61], COD = [0.5, 0.49, 0.46], RAIL = [0.8, 0.81, 0.82];
    for (const r of S.roads) {
      const { p, y, b } = r, n = p.length;
      const Q = (k, o, dy) => { const [tx, tz] = r.t[k]; return [p[k][0] - tz * o, y[k] + dy, p[k][1] + tx * o]; };
      r.t = p.map((_, k) => tan(p, k)); const nn = p.map(q => near(q[0], q[1])), show = p.map((q, k) => b[k] || nn[k].dd > 3.4 || onB[nn[k].i]);
      for (let k = 0; k + 1 < n; k++) {
        const br = b[k] && b[k + 1], q = p[k]; if (!show[k] || !show[k + 1] || vrDist(q[0], q[1]) > 175) continue;
        const g = scen.get(q[0], q[1]), dn = Math.max(nn[k].dd, 0); st.bypass++;
        for (const s of [-1, 1]) quad(g, Q(k, 0, 0), Q(k, s * 4.1, -0.04), Q(k + 1, s * 4.1, -0.04), Q(k + 1, 0, 0), ASF);
        if (dn < 130) { quad(g, Q(k, -0.09, 0.02), Q(k, 0.09, 0.02), Q(k + 1, 0.09, 0.02), Q(k + 1, -0.09, 0.02), YEL);
          for (const s of [-1, 1]) quad(g, Q(k, s * 3.25, 0), Q(k, s * 3.42, 0), Q(k + 1, s * 3.42, 0), Q(k + 1, s * 3.25, 0), WHT); }
        const mid = Q(k, 0, -0.5);
        for (const s of [-1, 1]) {
          if (br || b[k] || b[k + 1]) {   // on a bridge: the concrete parapet, the deck's edge
            g.quadO(Q(k, s * 4.1, -0.04), Q(k + 1, s * 4.1, -0.04), Q(k + 1, s * 4.1, 0.95), Q(k, s * 4.1, 0.95), CON, Q(k, s * 5, 0.4));
            quad(g, Q(k, s * 4.1, 0.95), Q(k, s * 4.5, 0.95), Q(k + 1, s * 4.5, 0.95), Q(k + 1, s * 4.1, 0.95), CON);
            g.quadO(Q(k, s * 4.5, -0.35), Q(k + 1, s * 4.5, -0.35), Q(k + 1, s * 4.5, 0.95), Q(k, s * 4.5, 0.95), CON, mid);
            g.quadO(Q(k, s * 3.3, -1.25), Q(k + 1, s * 3.3, -1.25), Q(k + 1, s * 3.3, -0.35), Q(k, s * 3.3, -0.35), COD, mid);
            g.quadO(Q(k, s * 3.3, -0.35), Q(k + 1, s * 3.3, -0.35), Q(k + 1, s * 4.5, -0.35), Q(k, s * 4.5, -0.35), COD, Q(k, s * 4, 1));
          } else {   // on the ground: its verge as a low wall down to the land, the guardrail where the road's own cameras come near
            const A = Q(k, s * 4.1, -0.04), B = Q(k + 1, s * 4.1, -0.04), ga = Math.min(A[1] - 0.3, vrGround(A[0], A[2]) - 0.4), gb = Math.min(B[1] - 0.3, vrGround(B[0], B[2]) - 0.4);
            g.quadO([A[0], ga, A[2]], [B[0], gb, B[2]], B, A, COD, mid);
            if (dn < 90) { const lo = 0.42, hi = 0.74; for (const [o, inn] of [[4.0, -1], [3.94, 1]]) g.quadO(Q(k, s * o, lo), Q(k + 1, s * o, lo), Q(k + 1, s * o, hi), Q(k, s * o, hi), RAIL, Q(k, s * (o + inn), 0.5)); const a = Q(k, s * 4.0, -0.1); if (k % 2 === 0) box(g, a[0], a[1], a[2], 0.12, 0.8, 0.12, 0, COD); }
          }
        }
        if (br) g.quadO(Q(k, -3.3, -1.25), Q(k, 3.3, -1.25), Q(k + 1, 3.3, -1.25), Q(k + 1, -3.3, -1.25), COD, Q(k, 0, 0));
        exclPush(q[0], q[1], 7.5);
      }
      // the bridges' piers and abutments: a wall at each end, a pier about every 30 m, none on the track or inside its barriers
      for (let k = 0; k < n; k++) if (b[k] && (!k || !b[k - 1])) { let e = k; while (e + 1 < n && b[e + 1]) e++;
        if (show[k] && vrDist(p[k][0], p[k][1]) < 175) st.viaducts++;
        const m = Math.max(1, Math.round((e - k) * 6 / 30)), ps = []; for (let j = 0; j <= m; j++) ps.push(Math.round(mix(k, e, j / m)));
        for (const q of new Set(ps)) { const end = q === k || q === e, [tx, tz] = r.t[q], [x, z] = p[q]; if (vrDist(x, z) > 175) continue;
          let ok = true; for (const o of [-3.4, 0, 3.4]) if (near(x - tz * o, z + tx * o).dd < 1.6) ok = false; if (!ok) continue;
          const y0 = Math.min(vrGround(x, z), vrGround(x - tz * 3, z + tx * 3), vrGround(x + tz * 3, z - tx * 3)) - 0.6, hh = y[q] - 1.25 - y0; if (hh < 0.4) continue;
          box(scen.get(x, z), x, y0, z, end ? 1.2 : 1.6, hh, end ? 8.2 : 4.6, Math.atan2(tz, tx), CON, null, true); }
        for (let q = k; q <= e; q++) if (nn[q].dd < 0.5) st.overMin = Math.min(st.overMin, y[q] - 1.25 - nn[q].hn);
        k = e; }
    }
    if (typeof HK_REAL === 'undefined') return;
    for (const a of HK_REAL.links) { const p = pairs(a, 0);   // the slip roads at 22.87 km: draped on the land
      for (let k = 0; k + 1 < p.length; k++) { const [ta, tb] = [tan(p, k), tan(p, k + 1)], c = near(p[k][0], p[k][1]), d = near(p[k + 1][0], p[k + 1][1]); if (c.dd < 3.4 || d.dd < 3.4 || c.dd > 95) continue;
        const q = (P, t, o) => { const x = P[0] - t[1] * o, z = P[1] + t[0] * o; return [x, Math.max(vrGround(x, z), vrGround(P[0], P[1])) + 0.09, z]; }, g = scen.get(p[k][0], p[k][1]);
        quad(g, q(p[k], ta, -2.4), q(p[k], ta, 0), q(p[k + 1], tb, 0), q(p[k + 1], tb, -2.4), ASF); quad(g, q(p[k], ta, 0), q(p[k], ta, 2.4), q(p[k + 1], tb, 2.4), q(p[k + 1], tb, 0), ASF); exclPush(p[k][0], p[k][1], 4.4); } }

    /* ---- the water: the rivers (their level, quick and pale over the stones), the streams (on their beds), the pond ---- */
    const wat = new Chunks(330, true), wMat = new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 50, specular: 0x24343c });
    const deep = [0.52, 0.3, 0.17], foam = [1, 0.74, 0.55], n4 = API.VR.n4, bouT = [0.52, 0.51, 0.48];
    const wc = (x, z, sl) => { const f = cl(st01(0.5, 0.8, n4(x * 5, z * 5)) * 0.7 + sl * 5, 0, 1); return [0, 1, 2].map(k => mix(deep[k], foam[k], f)); }, uv = (q) => [q[0] / 7, -q[2] / 7];
    const strip = (g, A, B, C2, D2, sl) => g.quadUp(A, B, C2, D2, [A, B, C2, D2].map(q => wc(q[0], q[2], sl)), [A, B, C2, D2].map(uv));
    for (const r of S.rivers) for (let k = 0; k < r.p.length; k++) {
      const [x, z] = r.p[k], c = near(x, z), hw = r.w / 2 + 1.2; if (vrDist(x, z) < 180) exclPush(x, z, hw + 1.6);
      if (k + 1 >= r.p.length) continue; const ta = tan(r.p, k), tb = tan(r.p, k + 1), q2 = r.p[k + 1], q = (P, t, o, y) => [P[0] - t[1] * o, y, P[1] + t[0] * o], sl = (r.h[k] - r.h[k + 1]) / 8;
      if (c.dd < 0.8 && !onB[c.i]) continue;
      const g = wat.get(x, z); for (const [o0, o1] of [[-hw, 0], [0, hw]]) strip(g, q(r.p[k], ta, o0, r.h[k]), q(r.p[k], ta, o1, r.h[k]), q(q2, tb, o1, r.h[k + 1]), q(q2, tb, o0, r.h[k + 1]), sl); st.river++;
      if (c.dd < 60 && c.dd > 2 && R() < 0.55) { const o = (R() - 0.5) * r.w, b = q(r.p[k], ta, o, 0), s = 0.5 + R() * 0.8; rock(scen.get(x, z), b[0], r.h[k] + 0.05, b[2], s * 1.2, s * 0.8, s, R() * 6, bouT, R, 0.3); }
    }
    for (const r of S.streams) for (let k = 0; k + 1 < r.p.length; k++) {
      const [x, z] = r.p[k], c = near(x, z), q2 = r.p[k + 1], c2 = near(q2[0], q2[1]); exclPush(x, z, r.w / 2 + 1.6); if (c.dd < 1.6 || c2.dd < 1.6 || c.dd > 70) continue;
      const ta = tan(r.p, k), tb = tan(r.p, k + 1), hw = r.w / 2, q = (P, t, o) => { const X = P[0] - t[1] * o, Z = P[1] + t[0] * o; return [X, Math.max(vrGround(X, Z), vrGround(P[0], P[1])) + 0.08, Z]; }, A = q(r.p[k], ta, -hw), B = q(r.p[k], ta, hw), E = q(q2, tb, hw), F = q(q2, tb, -hw);
      strip(wat.get(x, z), A, B, E, F, Math.abs(A[1] - F[1]) / 12); st.stream++;
      if (R() < 0.5) { const s = 0.35 + R() * 0.5, sd = R() < 0.5 ? -1 : 1, X = x - ta[1] * sd * (hw + 0.4), Z = z + ta[0] * sd * (hw + 0.4); rock(scen.get(x, z), X, vrGround(X, Z) + s * 0.2, Z, s * 1.2, s * 0.8, s, R() * 6, bouT, R, 0.3); }
    }
    if (S.pond) { const o = S.pond, V = THREE.ShapeUtils.triangulateShape(o.P.map(q => new THREE.Vector2(q[0], q[1])), []), y = o.ym - 0.25; for (const t of V) { const q = t.map(k => [o.P[k][0], y, o.P[k][1]]); wat.get(o.x0, o.z0).triUp(q[0], q[1], q[2], q.map(v => wc(v[0], v[2], 0)), q.map(uv)); } }
    wat.addTo(root, wMat, false, true); out.dyn.water = tex.water;

    /* ---- the culverts: a concrete parapet on either side of the road where a stream passes under it (the crossings of the streams' lines and
       the culverts of the map) ---- */
    {
      const ss = HK_REAL.culverts.map(d => T.idx(at(d))); for (const r of S.streams) for (let k = 0, m = -1; k < r.p.length; k++) { const c = near(r.p[k][0], r.p[k][1]); if (c.dd < 1.5 && c.i >= 0) { if (m < 0 || Math.abs(c.i - m) * T.ds > 30) ss.push(m = c.i); } }
      const done = []; for (const i of ss) { if (onB[i] || done.some(j => Math.abs(i - j) * T.ds < 14)) continue; done.push(i);
        for (const s of [-1, 1]) { const o = s * ((s > 0 ? T.br[i] : T.bl[i]) + 0.95), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; if (near(x, z).dd < 0.6 || inRect(x, z)) continue; const g = scen.get(x, z), a = Math.atan2(T.tz[i], T.tx[i]), y = T.hy[i], y0 = Math.min(y - 1, vrGround(x, z), vrGround(x + T.tx[i] * 2.7, z + T.tz[i] * 2.7), vrGround(x - T.tx[i] * 2.7, z - T.tz[i] * 2.7)) - 0.4;
          box(g, x, y0, z, 5.6, y + 0.7 - y0, 0.36, a, CON, null, true); box(g, x, y + 0.7, z, 5.8, 0.14, 0.5, a, [0.74, 0.73, 0.69], null, true); st.parapets++; } }
    }

    /* ---- the waterfalls: a dark rock face facing the road, the white water down it ---- */
    for (const [x, z] of HK_REAL.falls) { const c = near(x, z); if (c.i < 0 || c.dd < 1.5) continue; const i = c.i, sg = Math.sign(c.lat) || 1, ux = -T.nx[i] * sg, uz = -T.nz[i] * sg, vx = -uz, vz = ux, y0 = vrGround(x, z), hh = cl(vrGround(x - ux * 9, z - uz * 9) - y0 + 2, 5, 9), g = scen.get(x, z);
      for (let k = 0; k < 14; k++) { const v = (k % 5 - 2) * 2.1 + (R() - 0.5), h = Math.floor(k / 5) * hh / 3 + hh / 6, s = 1.5 + R() * 0.7; rock(g, x + vx * v - ux * (1.6 + h * 0.18), y0 + h, z + vz * v - uz * (1.6 + h * 0.18), s * 1.2, s * (hh / 6), s, R() * 6, [0.34 + R() * 0.06, 0.34 + R() * 0.05, 0.31], R, 0.35); }
      const P = (v, h, o) => [x + vx * v + ux * (o - h * 0.18), y0 + h, z + vz * v + uz * (o - h * 0.18)], ins = P(0, hh / 2, -6), m = 6;
      for (let q = 0; q < 3; q++) for (let k = 0; k < m; k++) { const v0 = (q - 1.5) * 0.75, v1 = v0 + 0.62, h0 = hh * k / m, h1 = hh * (k + 1) / m, cc = 0.8 + 0.14 * ((q + k) % 2); g.quadO(P(v0, h0, 0.7 + 0.1 * q), P(v1, h0, 0.7 + 0.1 * q), P(v1, h1, 0.7 + 0.1 * q), P(v0, h1, 0.7 + 0.1 * q), [cc * 0.95, cc, cc * 1.02], ins); }
      exclPush(x, z, 5.5); st.falls++; }

    /* ---- the car parks: the surface laid on the ground's own mesh, the bays along the longest side, the cars ---- */
    const PAINT = [[0.93, 0.93, 0.92], [0.9, 0.9, 0.9], [0.72, 0.74, 0.76], [0.55, 0.57, 0.6], [0.62, 0.12, 0.12], [0.2, 0.34, 0.62], [0.42, 0.55, 0.5], [0.8, 0.74, 0.6]], VC = 5, G = API.VR.G;
    const clip = (P, a, b) => { const o = [], sd = (q) => (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], s = sd(p), t = sd(q); if (s >= 0) o.push(p); if ((s >= 0) !== (t >= 0)) { const f = s / (s - t); o.push([mix(p[0], q[0], f), mix(p[1], q[1], f)]); } } return o; };
    for (const o of S.parks) { if (o.water) continue; const P = o.P, cc = o.asf ? [0.4, 0.4, 0.41] : [0.56, 0.52, 0.45]; st.parks++;
      for (let i = Math.floor((o.x0 - G.x0) / VC); G.x0 + i * VC < o.x1; i++) for (let j = Math.floor((o.z0 - G.z0) / VC); G.z0 + j * VC < o.z1; j++) { const x = G.x0 + i * VC, z = G.z0 + j * VC;
        for (const tr of [[[x, z], [x + VC, z], [x, z + VC]], [[x + VC, z], [x + VC, z + VC], [x, z + VC]]]) { let q = P; for (let e = 0; e < 3 && q.length > 2; e++) q = clip(q, tr[e], tr[(e + 1) % 3]); if (q.length < 3) continue;
          const F = q.length === 3 ? [[0, 1, 2]] : THREE.ShapeUtils.triangulateShape(q.map(v => new THREE.Vector2(v[0], v[1])), []);
          for (const f of F) { const v = f.map(k => [q[k][0], vrGround(q[k][0], q[k][1]) + 0.07, q[k][1]]); if (v.some(u => near(u[0], u[2]).dd < 0.7)) continue; const k = 0.94 + 0.12 * n4(x, z); scen.get(x, z).triUp(v[0], v[1], v[2], [0, 1, 2].map(() => [cc[0] * k, cc[1] * k, cc[2] * k])); } } }
      for (let x = o.x0; x <= o.x1 + 3; x += 4) for (let z = o.z0; z <= o.z1 + 3; z += 4) if (inPoly(P, x, z) || polyD(P, x, z) < 2) exclPush(x, z, 3.4);
      let bl = 0, a = P[0], b = P[1]; for (let k = 0; k < P.length; k++) { const p = P[k], q = P[(k + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > bl) { bl = l; a = p; b = q; } }
      let ux = (b[0] - a[0]) / bl, uz = (b[1] - a[1]) / bl, vx = -uz, vz = ux; { const mx = (a[0] + b[0]) / 2 + vx, mz = (a[1] + b[1]) / 2 + vz; if (!inPoly(P, mx, mz)) { vx = -vx; vz = -vz; } }
      const at2 = (u, v) => [a[0] + ux * u + vx * v, a[1] + uz * u + vz * v];
      let rows = [], u0 = 1e9, u1 = -1e9, vm = 0; for (const q of P) { const dx = q[0] - a[0], dz = q[1] - a[1], u = dx * ux + dz * uz; u0 = Math.min(u0, u); u1 = Math.max(u1, u); vm = Math.max(vm, dx * vx + dz * vz); }
      for (let v = 0.4; v + 5 <= vm + 0.2; v += 16) { rows.push([v, 1]); if (v + 16 <= vm + 0.2) rows.push([v + 11, -1]); }
      for (const [v, dir] of rows) for (let u = u0 + 0.4; u + 2.5 <= u1; u += 2.55) {
        const cs = [at2(u, v), at2(u + 2.5, v), at2(u + 2.5, v + 5), at2(u, v + 5)]; if (!cs.every(q => inPoly(P, q[0], q[1]) || polyD(P, q[0], q[1]) < 0.5) || cs.some(q => { const c = near(q[0], q[1]); return c.i < 0 || c.dd < 1 || inRect(q[0], q[1]); })) continue; st.bays++;
        const m = at2(u + 1.25, v + 2.5), g = scen.get(m[0], m[1]), y = (q) => vrGround(q[0], q[1]) + 0.1;
        if (o.asf) for (const w of [u, u + 2.5]) { const q = [at2(w - 0.05, v), at2(w + 0.05, v), at2(w + 0.05, v + 4.8), at2(w - 0.05, v + 4.8)]; quad(g, ...q.map(k => [k[0], y(k), k[1]]), WHT); }
        if (st.cars >= 150 || R() > 0.4) continue;
        const rot = Math.atan2(vz, vx) + ((R() < 0.7) === (dir > 0) ? 0 : Math.PI), cA = Math.cos(rot), sA = Math.sin(rot), y0 = vrGround(m[0], m[1]) + 0.08, gx = (vrGround(m[0] + cA * 2, m[1] + sA * 2) - vrGround(m[0] - cA * 2, m[1] - sA * 2)) / 4, gz = (vrGround(m[0] - sA, m[1] + cA) - vrGround(m[0] + sA, m[1] - cA)) / 2;
        const up = (q) => { const dx = q[0] - m[0], dz = q[2] - m[1]; return [q[0], q[1] + (dx * cA + dz * sA) * gx + (dz * cA - dx * sA) * gz, q[2]]; }, ab = (q) => q && [Math.abs(q[0]), Math.abs(q[1]), Math.abs(q[2])];   // (on the slope; the lite car's negative colours are its glass and tyres)
        const px = { quadO: (A, B, E, F, col, ins, w, cols) => g.quadO(up(A), up(B), up(E), up(F), ab(col), up(ins), w, cols && cols.map(ab)), triO: (A, B, E, col, ins) => g.triO(up(A), up(B), up(E), ab(col), up(ins)) };
        parkedCar(px, m[0], y0, m[1], rot, PAINT[Math.floor(R() * PAINT.length)], [0, 1, 1, 2, 3, 4][Math.floor(R() * 6)], true); st.cars++;
      }
    }

    /* ---- the two-storey car park at 6.1 km (the map's outline): its deck on columns ---- */
    { const P = pairs(HK_REAL.deck, 0); let cx = 0, cz = 0, gy = -1e9; for (const q of P) { cx += q[0] / P.length; cz += q[1] / P.length; gy = Math.max(gy, vrGround(q[0], q[1])); } st.deck = inRect(cx, cz) || P.some(q => near(q[0], q[1]).dd < 1.5) ? 0 : 1;
      if (st.deck) { const y = gy + 3.1, g = scen.get(cx, cz), F = THREE.ShapeUtils.triangulateShape(P.map(q => new THREE.Vector2(q[0], q[1])), []), V = (k, h) => [P[k][0], y + h, P[k][1]];
        for (const t of F) g.triUp(V(t[0], 0), V(t[1], 0), V(t[2], 0), [ASF, ASF, ASF]);
        for (let k = 0; k < P.length; k++) { const e = (k + 1) % P.length, L = Math.hypot(P[e][0] - P[k][0], P[e][1] - P[k][1]), m = Math.max(1, Math.round(L / 7)); for (const [ins, c] of [[[cx, y, cz], CON], [[2 * P[k][0] - cx, y, 2 * P[k][1] - cz], COD]]) g.quadO(V(k, -0.5), V(e, -0.5), V(e, 1), V(k, 1), c, ins);
          for (let j = 0; j < m; j++) { const x = mix(mix(P[k][0], P[e][0], j / m), cx, 0.03), z = mix(mix(P[k][1], P[e][1], j / m), cz, 0.03), y0 = vrGround(x, z) - 0.4; box(g, x, y0, z, 0.45, y - 0.1 - y0, 0.45, 0, CON); } }
        for (let x = -16; x <= 16; x += 5) for (let z = -16; z <= 16; z += 5) if (inPoly(P, cx + x, cz + z)) exclPush(cx + x, cz + z, 4); } }

    /* ---- the traffic signals: at a junction one for either direction past the junction on the driver's own (left) side, a pole with an arm over
       the lane, the lights side by side; at a signalled crossing the walkers' small lights on either side ---- */
    const POLE = [0.66, 0.67, 0.68], HB = [0.3, 0.32, 0.33], LIT = [[0.12, 0.85, 0.62], [0.34, 0.27, 0.1], [0.34, 0.11, 0.09]];
    const spot = (i, s, e) => { for (const j of [0, 2, -2, 4, -4, 6]) { const k = W(i + j), o = s * ((s > 0 ? T.br[k] : T.bl[k]) + e), x = T.px[k] + T.nx[k] * o, z = T.pz[k] + T.nz[k] * o; if (near(x, z).dd > 0.35 && !inRect(x, z)) return { k, x, z, o }; } return null; };
    for (const [X, Z] of HK_REAL.signals) { const c = near(X, Z); if (c.i < 0) continue;
      for (const dr of [1, -1]) { const s = -dr, q = spot(W(c.i + Math.round(dr * 9 / T.ds)), s, 0.8); if (!q) continue; const { k, x, z } = q, g = scen.get(x, z), y = T.hy[k], y0 = Math.min(vrGround(x, z), y) - 0.4, ix = -T.nx[k] * s, iz = -T.nz[k] * s, L = Math.abs(q.o) - 2.2, rot = Math.atan2(iz, ix), fx = -T.tx[k] * dr, fz = -T.tz[k] * dr;
        cyl(g, x, y0, z, 0.13, y + 6.1 - y0, 6, POLE); box(g, x + ix * L / 2, y + 5.75, z + iz * L / 2, L, 0.12, 0.12, rot, POLE, null, true);
        const hx = x + ix * (L - 0.7), hz = z + iz * (L - 0.7); box(g, hx, y + 5.2, hz, 1.3, 0.46, 0.2, rot, HB, null, true);
        for (let l = 0; l < 3; l++) { const u = (l - 1) * 0.4, cx = hx + ix * u + fx * 0.115, cz = hz + iz * u + fz * 0.115, D3 = (a, r) => [cx + ix * Math.cos(a) * r, y + 5.43 + Math.sin(a) * r, cz + iz * Math.cos(a) * r]; for (let a = 0; a < 6; a++) g.triO([cx, y + 5.43, cz], D3(a * Math.PI / 3, 0.15), D3((a + 1) * Math.PI / 3, 0.15), LIT[l], [cx - fx, y + 5.43, cz - fz]); }
        exclPush(x, z, 2.2); exclPush(hx, hz, 3); st.signals++; } }
    for (const [X, Z] of HK_REAL.cross) { const c = near(X, Z); if (c.i < 0) continue;
      for (const s of [-1, 1]) { const q = spot(c.i, s, 0.7); if (!q) continue; const { k, x, z } = q, g = scen.get(x, z), y = T.hy[k], y0 = Math.min(vrGround(x, z), y) - 0.4, ix = -T.nx[k] * s, iz = -T.nz[k] * s, rot = Math.atan2(iz, ix); cyl(g, x, y0, z, 0.07, y + 3.1 - y0, 5, POLE); box(g, x + ix * 0.2, y + 2.3, z + iz * 0.2, 0.2, 0.7, 0.36, rot, HB, null, true);
        for (const [h, col] of [[2.76, LIT[2]], [2.42, LIT[0]]]) { const e = 0.31, F = (o, v) => [x + ix * e - iz * o, y + h + v, z + iz * e + ix * o]; g.quadO(F(-0.12, -0.1), F(0.12, -0.1), F(0.12, 0.14), F(-0.12, 0.14), col, [x, y + h, z]); } st.signals++; } }
    st.overMin = +st.overMin.toFixed(2);
  };
})();
