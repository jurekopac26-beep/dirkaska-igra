// WORLD — realizem 15: Termas de Río Hondo, Argentina (docs/realizem.md, »Postopek za vse proge«)
// What OpenStreetMap maps beside the lap and the circuit's own world (js/world-riohondo.js) does not draw. Hooked by wrapping the look's
// extra (API.rbLook.riohondo.extra): loaded right after the circuit's own world and before the shared builder (js/world-rbring.js).
// Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«), the extracts of 21. 11. and 21. 12. 2026.
//   · the circuit's old straight: the straight piece of the closed raceway way 170936090 between its nodes 1820455473 and 5353943402, 530 m
//     from the first corner (455 m after the finish line, where the lap turns right into its 840 m loop, way 261477878) to where the loop
//     comes back (1295 m). Plain asphalt on the ground outside the lap's barriers, whole: the driver looks along it into the first corner
//     and has it on the left, behind the guard rail, on the way out of the loop. It ends at the lap's own ground (its barriers and the
//     verge beyond them) at both ends, so the lap's barrier stands across it: the car cannot turn onto it. No trees and no spectators on it.
//   · the pit lane where it runs outside the game's (way 677314876, one-way): the game's lane (def.pit) opens straight off the main straight,
//     the real one leaves in the tight right before the finish, swings up to 36 m wide of the last left behind its barrier, and after the
//     garages goes on along the main straight, behind the barrier, to the first corner's run-off. The same asphalt on the ground, only
//     outside the lap's barriers: def.pit, the run-offs and the driving are not touched.
// Not drawn again: the service roads (OSM 385349330 to 385349333) are the circuit's own (def.sk.svc, js/world-riohondo.js); the side roads'
// package (`stranske`) has no rows for this circuit. Not drawn at all, said in the pull request: a node without an outline 41 m
// from the lap; the pit lane's ends across the run-offs (the lap's ground). The two grandstands (ways 768690357, 768690358) stand at their
// real distance in the track's file (def.stands). OSM has no other building, fence, wall, gate, tree or car park within 60 m of the lap.
// Assumed and said so in the pull request (OSM has neither on the way): the widths (the old straight's as the lap's, the pit
// lane's 5 m) and the colour.
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, lk = API.rbLook && API.rbLook.riohondo;
  if (!lk || !lk.extra) return;
  const { RB, nrDist, nrGround, nrNear } = API;

  const LINK = [-273.37, -230.22, 158.87, -536.34];   // the two nodes [x, z, x, z]: m from the finish line, x east, z south
  // the pit lane's nodes beyond the game's lane, in its driving direction: before it (from the tight right on) and after it (to Turn 1)
  const LANE = [[278.8, 207.5, 268.2, 208.9, 259.2, 207.8, 251.5, 203.9, 244.9, 197.3, 241.1, 190.2, 212, 104.7, 207.3, 95.6, 200.4, 89.2, 187.7, 82.6],
    [-160, -39.4, -285.4, -83.4, -294.5, -87.2, -300.9, -92.2, -307, -99.6]], LANE_HW = 2.5;
  const ASPHALT = [0.93, 0.91, 0.87], STEP = 3.5, COLS = 4, LIFT = 0.08, MIN = 0.4;   // (COLS: quads across; MIN: the narrowest part drawn, m)
  const VERGE = 2.9;   // a ribbon ends 0.3 m inside the outer edge of the lap's verge (rbVerge: 3.2 m beyond the barrier)

  const prev = lk.extra;
  lk.extra = (o) => {
    const st = prev(o) || {}, rb = new RB(true, true);
    let runs = 0, metres = 0;
    // a ribbon HW m to either side of the line P [x, z, ...], where it is off the lap's own ground
    const ribbon = (P, HW) => {
      const V = [], L = [0];   // (the nodes, the way's right at each (the mean of the two pieces'), and how far along it is)
      for (let k = 0; k < P.length; k += 2) V.push([P[k], P[k + 1], 0, 0]);
      for (let k = 0; k + 1 < V.length; k++) {
        const a = V[k], b = V[k + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
        L.push(L[k] + l); a[2] += nx; a[3] += nz; b[2] += nx; b[3] += nz;
      }
      for (const v of V) { const l = Math.hypot(v[2], v[3]); v[2] /= l; v[3] /= l; }
      const D = L[L.length - 1];
      const at = (t, w) => {   // t m along, w m across (+ right)
        let k = 0; while (k + 2 < L.length && t > L[k + 1]) k++;
        const a = V[k], b = V[k + 1], f = (t - L[k]) / (L[k + 1] - L[k]), nx = a[2] + (b[2] - a[2]) * f, nz = a[3] + (b[3] - a[3]) * f, l = Math.hypot(nx, nz);
        return [a[0] + (b[0] - a[0]) * f + nx / l * w, a[1] + (b[1] - a[1]) * f + nz / l * w];
      };
      const clear = (t, w) => { const p = at(t, w), q = nrNear(p[0], p[1]); return q.i < 0 || q.dd >= VERGE; };   // off the lap's own ground
      // what of the cross-section at t is off the lap's ground: [from, to] across; null when less than MIN m of it is
      const span = (t) => {
        const l = clear(t, -HW), r = clear(t, HW);
        if (l === r) return l && clear(t, 0) ? [-HW, HW] : null;
        let lo = l ? -HW : HW, hi = -lo;   // (lo: off the lap's ground, hi: on it)
        for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; if (clear(t, m)) lo = m; else hi = m; }
        return Math.abs(lo - (l ? -HW : HW)) < MIN ? null : l ? [-HW, lo] : [lo, HW];
      };
      const grade = (t) => { const s = span(t); return !s ? 0 : s[1] - s[0] > 2 * HW - 1e-6 ? 2 : 1; };   // nothing, a part, the whole width
      const last = (t0, t1, g) => { let lo = t0, hi = t1; for (let k = 0; k < 10; k++) { const m = (lo + hi) / 2; if (grade(m) >= g) lo = m; else hi = m; } return lo; };   // from t0 (of the grade) toward t1 (below it)
      // the cross-sections: every STEP m, and where the lap's ground begins to narrow the ribbon and where it ends it (it slants across both ends)
      const n = Math.ceil(D / STEP), ts = [0];
      for (let k = 1, g0 = grade(0); k <= n; k++) {
        const t0 = D * (k - 1) / n, t1 = D * k / n, g1 = grade(t1);
        for (const g of g1 > g0 ? [1, 2] : [2, 1]) if ((g0 >= g) !== (g1 >= g)) ts.push(g1 > g0 ? last(t1, t0, g) : last(t0, t1, g));
        ts.push(t1); g0 = g1;
      }
      // the old asphalt breaks up into the grass: its sides and its ends thin out (alpha), more here and less there; where the lap's ground cuts it to a sliver it is gone before the point
      const on = ts.map((t) => { const s = span(t); return s ? s[1] - s[0] : 0; }), ends = []; ts.forEach((t, k) => { if (on[k] && !on[k - 1]) ends.push(t); if (on[k] && !on[k + 1]) ends.push(t); });
      const n1 = (p, f) => World.api.NR.n1(p[0] * f + 31, p[1] * f - 17), fE = HW > 4 ? 9 : 3, soft = (t, wd) => { const e = Math.min(...ends.map((q) => Math.abs(t - q))); return Math.min(1, e / fE) * Math.min(1, Math.max(0, wd / (2 * HW) - 0.12) / 0.4); };
      let row0 = -1, t0 = 0;
      for (const t of ts) {
        const s = span(t);
        if (!s) { row0 = -1; continue; }
        const P = [], C = [], U = [];
        const wd = s[1] - s[0], al = soft(t, wd), rim = Math.min(wd * 0.3, HW > 4 ? 0.9 : 0.6);
        for (let j = 0; j <= COLS; j++) { const g = j < 2 ? 1 : -1, pe = at(t, j < 2 ? s[0] : s[1]), w = j === 2 ? (s[0] + s[1]) / 2 : (j < 2 ? s[0] : s[1]) + g * (j % 4 ? rim * (0.5 + n1(pe, 1.7)) : 0), p = at(t, w), k = 0.92 + 0.16 * n1(p, 0.5); P.push([p[0], nrGround(p[0], p[1]) + LIFT, p[1]]); C.push([ASPHALT[0] * k, ASPHALT[1] * k, ASPHALT[2] * k, j % 4 ? al : 0]); U.push([(w + HW) / 4, t / 4]); }
        const row = rb.row(P, C, U);
        if (row0 >= 0) { rb.link(row0, row, 0, COLS); metres += t - t0; } else runs++;
        row0 = row; t0 = t;
        const c = at(t, (s[0] + s[1]) / 2), r = (s[1] - s[0]) / 2 + 1.5;
        o.exclPush(c[0], c[1], r); if (nrDist(c[0], c[1]) < 60) o.CR.avoid(c[0], c[1], r);   // no trees, no spectators
      }
    };
    ribbon(LINK, API.T.w);
    for (const P of LANE) ribbon(P, LANE_HW);
    st.osmRuns = runs; st.osmMetres = Math.round(metres); st.osmTris = rb.I.length / 3;
    if (rb.empty) return st;
    const m = new THREE.Mesh(rb.geometry(), new THREE.MeshLambertMaterial({ map: o.tex.asphalt, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'osmWays'; o.root.add(m);
    return st;
  };
})();
