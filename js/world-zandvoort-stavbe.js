/* =====================================================================================================================================
   WORLD — Zandvoort, Nizozemska: the circuit's big buildings on their real outlines, from OpenStreetMap (def.stavbe of
   js/tracks/zandvoort.js: [height, x0, z0, x1, z1, ...]), on js/world-zandvoort.js (the builder's hook LK.extra wrapped: these are laid
   first, so the paths, the dunes, the trees and the crowds keep clear of them). js/world-zandvoort.js leaves out its boxes (def.sk.bld)
   that stand inside these outlines.
   Drawn: the outline as walls with a dark plinth and a parapet, a flat roof below its edge, a row of dark windows on the walls over 8 m long.
   Not in OSM, so assumed (docs/proge/zandvoort.md, Približki): the heights (7.5 m over 500 m², 5.5 m the smaller one: the rule of
   tools/zandvoort/build.py), the light grey cladding, the flat roofs and the windows (OSM has only building=yes). No lettering.
   Drawn too, by the user's choice (24 December 2026): the 19 m² building at 4,098 m right (OSM: 13 m from the axis, where the game's pit
   entry runs: it stands 23 m from the axis, past the pit fence; plain walls, flat roof and height 3.2 m assumed) and a plain concrete
   portal past the left fence at each of the three underpasses (223, 3,655 and 4,021 m) and one on the right at 4,021 m, past the pit lane (their look is made up, no source has it).
   Static scenery in the builder's own chunks (no new material, no new draw calls); nothing collides (all behind the barriers).
   Data: OpenStreetMap (© OpenStreetMap contributors, ODbL), the main API, 2026-12-22; metres, origin = the finish line, x east, z south.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.zandvoort;
  if (!LK || typeof LK.extra !== 'function') return;
  // the small building [m from the finish line, metres right of the axis, side, height] and the underpasses' portals [m from the finish line]
  const HUT = [4098, 23, 4.4, 3.2], PORTALS = [[223, -1], [3655, -1], [4021, -1], [4021, 1]];   // (4,021 m: OSM's service road goes under the circuit and the pit lane's entry and comes out on both sides)
  const HUT_C = [0.79, 0.77, 0.73], HUT_R = [0.43, 0.44, 0.44], CONC = [0.66, 0.65, 0.63], BEAM = [0.71, 0.7, 0.67], DARK = [0.09, 0.09, 0.1];
  const WALL = [[0.74, 0.75, 0.76], [0.82, 0.81, 0.78]], PLINTH = [0.4, 0.4, 0.41], CAP = [0.52, 0.53, 0.55], ROOF = [0.4, 0.41, 0.43], GLASS = [0.16, 0.19, 0.23];

  function lay({ scen, exclPush, CR }) {
    const { nrGround } = A, st = { buildings: 0, tris: 0 };
    ((A.T.def && A.T.def.stavbe) || []).forEach((B, bi) => {
      const h = B[0], P = []; for (let k = 1; k < B.length; k += 2) P.push([B[k], B[k + 1]]);
      const n = P.length; let area = 0, cx = 0, cz = 0, lo = 1e9, hi = -1e9;
      P.forEach(([x, z], i) => { const q = P[(i + 1) % n], y = nrGround(x, z); area += x * q[1] - q[0] * z; cx += x / n; cz += z / n; lo = Math.min(lo, y); hi = Math.max(hi, y); });
      // (the walls' foot: under the lowest ground along the walls, every 0.5 m or less: between two corners it can dip under both)
      let foot = lo; P.forEach(([x, z], i) => { const q = P[(i + 1) % n], m = Math.ceil(Math.hypot(q[0] - x, q[1] - z) / 0.5); for (let k = 1; k < m; k++) foot = Math.min(foot, nrGround(x + (q[0] - x) * k / m, z + (q[1] - z) * k / m)); });
      const sg = area > 0 ? 1 : -1, y0 = foot - 0.4, top = (lo + hi) / 2 + h, roof = top - 0.45, wall = WALL[bi % 2], g = scen.get(cx, cz), n0 = g.P.length;
      for (let i = 0; i < n; i++) {
        const a = P[i], b = P[(i + 1) % n], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
        const tx = (b[0] - a[0]) / L, tz = (b[1] - a[1]) / L, ox = tz * sg, oz = -tx * sg;   // (o: out of the building)
        const at = (u, y, out) => [a[0] + tx * u + ox * out, y, a[1] + tz * u + oz * out];
        const face = (u0, u1, ya, yb, out, col, back) => g.quadO(at(u0, ya, out), at(u1, ya, out), at(u1, yb, out), at(u0, yb, out), col, at((u0 + u1) / 2, (ya + yb) / 2, out + (back ? 1 : -1)));
        const ga = nrGround(a[0], a[1]) + 0.5, gb = nrGround(b[0], b[1]) + 0.5, inn = at(L / 2, top - 1, -1);   // (the plinth's edge follows the ground)
        g.quadO(at(0, y0, 0), at(L, y0, 0), at(L, gb, 0), at(0, ga, 0), PLINTH, at(L / 2, y0, -1)); g.quadO(at(0, ga, 0), at(L, gb, 0), at(L, top - 0.3, 0), at(0, top - 0.3, 0), wall, inn); face(0, L, top - 0.3, top, 0, CAP);
        face(0, L, roof, top, -0.02, CAP, true);   // (the parapet from inside: the camera behind the car can look over the roof)
        if (L > 8) { const w = 3, m = Math.floor((L - 2) / 5), s = (L - m * 5) / 2 + 1; for (let k = 0; k < m; k++) face(s + k * 5, s + k * 5 + w, top - 2.6, top - 1.2, 0.04, GLASS); }
      }
      for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(P.map(([x, z]) => new THREE.Vector2(x, z)), []))
        g.triO([P[a][0], roof, P[a][1]], [P[b][0], roof, P[b][1]], [P[c][0], roof, P[c][1]], ROOF, [cx, roof - 50, cz]);
      // keep the plants, the trees and the crowds out: circles along the walls and over the floor
      const X = P.map(p => p[0]), Z = P.map(p => p[1]), keep = (x, z) => { exclPush(x, z, 4.5); CR.avoid(x, z, 4); };
      for (let i = 0; i < n; i++) { const a = P[i], b = P[(i + 1) % n], m = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let k = 0; k < m; k++) keep(a[0] + (b[0] - a[0]) * k / m, a[1] + (b[1] - a[1]) * k / m); }
      for (let x = Math.min(...X) + 2.5; x < Math.max(...X); x += 5) for (let z = Math.min(...Z) + 2.5; z < Math.max(...Z); z += 5) if (World.ext.zandvoortStavbe.inside(B, x, z)) keep(x, z);
      st.buildings++; st.tris += (g.P.length - n0) / 9;
    });
    small(scen, exclPush, CR, st);
    return st;
  }

  // the small building and the portals: boxes turned with the road, their foot under the lowest ground they stand on
  // the portals' places: [m from the finish line, side, the road's point, metres right of the axis] (3.2 m past the barrier or the pit lane)
  const portals = () => PORTALS.map(([s, sd]) => { const T = A.T, i = T.idx(T.startS + s), p = sd > 0 && T.pitAt ? T.pitAt(T.s ? T.s[i] : T.startS + s) : null; return [s, sd, i, sd * (Math.max((sd < 0 ? T.bl : T.br)[i], p ? p.lout : 0) + 3.2)]; });
  lay.portals = () => A.T.px && A.T.idx ? portals().map(([, sd, i, d]) => { const T = A.T; return [T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, T.nx[i] * sd, T.nz[i] * sd]; }) : [];   // (x, z, away from the road: js/world-zandvoort-obcestje.js ends its ways there)
  function small(scen, exclPush, CR, st) {
    const { nrGround, box, T } = A; if (!T.px || !T.idx) return;
    const at = (s, d, turn) => {   // (turn: its front turned from the road towards the cars coming, rad; put: a box of size w across, h up, l along, its centre u across and v along from the place, its foot y over the ground)
      const i = T.idx(T.startS + s), x = T.px[i] + T.nx[i] * d, z = T.pz[i] + T.nz[i] * d, c = Math.cos(turn), k = Math.sin(turn), nx = T.nx[i] * c - T.tx[i] * k, nz = T.nz[i] * c - T.tz[i] * k, y0 = nrGround(x, z), g = scen.get(x, z);
      const pos = (u, v) => [x + nx * u - nz * v, z + nz * u + nx * v];
      return { x, z, low: (w, l) => Math.min(...[-1, 0, 1].flatMap(a => [-1, 0, 1].map(b => nrGround(...pos(a * w / 2, b * l / 2))))) - y0 - 0.3,
        put: (w, h, l, u, y, v, c) => { const [X, Z] = pos(u, v), n0 = g.P.length; box(g, X, y0 + y, Z, w, h, l, Math.atan2(nz, nx), c, c, true); st.tris += (g.P.length - n0) / 9; } };
    };
    { const [s, d, a, h] = HUT, H = at(s, d, 0), y = H.low(a, a); H.put(a, h - y, a, 0, y, 0, HUT_C); H.put(a + 0.5, 0.25, a + 0.5, 0, h, 0, HUT_R); exclPush(H.x, H.z, 4.5); CR.avoid(H.x, H.z, 4); }
    for (const [s, sd, i, d] of portals()) {
      const H = at(s, d, -0.6 * sd), y = H.low(1, 5.6);
      for (const v of [-2.3, 2.3]) H.put(1, 2.6 - y, 1, 0, y, v, CONC);
      H.put(1, 0.6, 5.6, 0, 2.6, 0, BEAM); H.put(0.5, 2.6 - y, 3.6, 0, y, 0, DARK);
      exclPush(H.x, H.z, 4); CR.avoid(H.x, H.z, 3.5);
    }
    st.small = 1 + PORTALS.length;
  }

  // is (x, z) inside the outline B ([height, x0, z0, ...])
  lay.inside = (B, x, z) => { let c = false; for (let i = 1, j = B.length - 2; i < B.length; j = i, i += 2) if ((B[i + 1] > z) !== (B[j + 1] > z) && x < (B[j] - B[i]) * (z - B[i + 1]) / (B[j + 1] - B[i + 1]) + B[i]) c = !c; return c; };
  World.ext = World.ext || {}; World.ext.zandvoortStavbe = lay;

  const base = LK.extra;
  LK.extra = function (o) { const mine = lay(o), st = base(o) || {}; st.stavbe = mine; return st; };
})();
