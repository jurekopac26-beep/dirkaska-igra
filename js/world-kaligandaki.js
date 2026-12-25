/* =========================================================================
   WORLD — Kali Gandaki, Nepal (docs/proge/kaligandaki.md): the roadside of its own over the shared world of the mountain passes
   (js/world-prelaz.js, buildPrelaz): the Rupse waterfall over the road on the left at 2,05 km, its stream down the slope, under the road's
   bridge and on to the river, and the bridge itself. The positions from OpenStreetMap (ODbL 1.0, 24. 12. 2026: the stream's line, the
   waterfall's node, the bridge 2045-2095 m from the start); the widths and the deck's look are assumptions
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kaligandaki) return;
  const API = World.api, L = API.PL_LOOK.kaligandaki, { box, caGround, rng, rock, vary, vrDist } = API;
  let T, TEX = null;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  L.mostovi = 1;    // (def.bridges: the deck drawn here, no retaining wall under it)
  L.wearPinch = 0.65;   // (no patch or crack of the asphalt crumpled into a hairpin's pin: js/world.js, roadWear)
  L.kraki = 24;     // (a retaining wall runs on to the hairpin's tip and slopes down over 24 m at its other end: no bare upright end)
  L.fansVse = 0.4;    // (fewer spectators: the user's word on the roads of #788)
  L.etaze = 1;      // (the houses on a slope stand lower in it, with a storey under the floor, not on a blank plinth)
  L.skaleDol = 1;   // (the big blocks on the slopes stand on the lowest ground under them, none hangs over a steep slope)

  /* ---- the stream (game metres, downstream): the last ~200 m over the waterfall, the fall (at the node), the bridge, the river's bank ---- */
  const POTOK = [[-1384.4, -1331.4], [-1371.2, -1317.5], [-1349.7, -1312.7], [-1327.7, -1301.3], [-1314, -1292.5], [-1303.4, -1300.6], [-1289, -1310.6], [-1279.9, -1321.4],
    [-1271.3, -1341.3], [-1250.1, -1358.3], [-1236.5, -1357.4], [-1227.8, -1370.4], [-1223.6, -1377.9], [-1210.2, -1387], [-1201.9, -1387.8], [-1198.2, -1397.5], [-1187.2, -1412.7],
    [-1179.8, -1424.4], [-1126.3, -1448.7], [-1100.6, -1457.1], [-1037.4, -1486], [-1028, -1509], [-1023.4, -1521]];
  const CLEAR = [1.0, 0.52, 0.4], FOAM = [2.8, 1.35, 1.0], ROCK = [[0.3, 0.29, 0.28], [0.36, 0.34, 0.32], [0.26, 0.26, 0.26]];

  function stream(root, out, scen, exclPush, bridge) {
    if (!TEX || !TEX.water) return;
    const pts = []; for (let k = 0; k + 1 < POTOK.length; k++) { const [ax, az] = POTOK[k], [bx, bz] = POTOK[k + 1], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 2.5)); for (let i = k ? 1 : 0; i <= n; i++) pts.push([ax + (bx - ax) * i / n, az + (bz - az) * i / n]); }
    const y = pts.map(([x, z]) => caGround(x, z)), pos = [], col = [], uv = [], idx = [], R = rng(7741); let prev = -1, len = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x, z] = pts[i], under = bridge(x, z);
      if (vrDist(x, z) < 7.5 && !under) { prev = -1; continue; }
      const a = Math.max(0, i - 3), b = Math.min(pts.length - 1, i + 3), dl = Math.hypot(pts[b][0] - pts[a][0], pts[b][1] - pts[a][1]) || 1, nx = -(pts[b][1] - pts[a][1]) / dl, nz = (pts[b][0] - pts[a][0]) / dl;
      const f = Math.min(1, Math.max(0, (Math.abs(y[b] - y[a]) / dl - 0.2) / 0.3)), hw = 1.6 + 1.3 * f, v0 = pos.length / 3;   // (whiter and wider where it falls)
      for (const u of [1, 0, -1]) { const ex = x + nx * hw * u, ez = z + nz * hw * u, w = u ? 0.82 : 1; pos.push(ex, Math.max(caGround(ex, ez), y[i] - 0.3) + (u ? 0.12 : 0.3), ez);
        for (let k = 0; k < 3; k++) col.push((CLEAR[k] + (FOAM[k] - CLEAR[k]) * f) * w); uv.push(u * hw / 5, len / 9); }
      if (i) len += Math.hypot(x - pts[i - 1][0], z - pts[i - 1][1]);
      if (prev >= 0) for (const q of [0, 1]) idx.push(prev + q, prev + q + 1, v0 + q + 1, prev + q, v0 + q + 1, v0 + q);
      prev = v0; exclPush(x, z, hw + 1.5);
      if (vrDist(x, z) > 11 && R() < 0.3 + 0.5 * f) { const sd = R() < 0.5 ? -1 : 1, o = sd * (hw + 0.5 + R() * 1.4), rx = x + nx * o, rz = z + nz * o, s = 0.6 + R() * (0.7 + 1.3 * f); rock(scen.get(rx, rz), rx, caGround(rx, rz) + s * 0.1, rz, s, s * 0.8, s * 0.85, R() * 6.28, vary(ROCK[Math.floor(R() * 3)], R, 0.08), R, 0.3); }   // (wet rocks along it)
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TEX.water, vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 }));
    m.name = 'brook'; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); root.add(m); out.dyn.water = TEX.water;
  }

  /* ---- the bridge: a concrete slab with its edge beams and underside, an abutment at each end (as js/world-balea.js decks) ---- */
  function deck(scen, a, b) {
    const DK = [0.66, 0.65, 0.61], SOF = [0.48, 0.48, 0.46], AB = [0.58, 0.56, 0.52], E = 0.42, Y0 = -0.08, Y1 = -1.2, Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const lo = T.idx(T.startS + a), hi = T.idx(T.startS + b);
    for (let i = lo; i < hi; i++) { const j = i + 1, g = scen.get(T.px[i], T.pz[i]), oL = -(T.bl[i] + E), oR = T.br[i] + E, pL = -(T.bl[j] + E), pR = T.br[j] + E;
      for (const [oi, oj] of [[oL, pL], [oR, pR]]) g.quadO(Pt(i, oi, Y0), Pt(j, oj, Y0), Pt(j, oj, Y1), Pt(i, oi, Y1), DK, Pt(i, 0, -0.6));
      g.quadO(Pt(i, oL, Y1), Pt(j, pL, Y1), Pt(j, pR, Y1), Pt(i, oR, Y1), SOF, Pt(i, 0, 0)); }
    for (const i of [lo, hi]) { const c = Pt(i, (T.br[i] - T.bl[i]) / 2, 0), top = T.hy[i] + Y1 - 0.02; let yg = 1e9; for (const o of [-T.bl[i], 0, T.br[i]]) { const q = Pt(i, o, 0); yg = Math.min(yg, caGround(q[0], q[2])); }
      if (top - yg > 0.4) box(scen.get(c[0], c[2]), c[0], yg - 0.6, c[2], 1.2, top - yg + 0.6, T.bl[i] + T.br[i] + 2 * E - 0.2, Math.atan2(T.tz[i], T.tx[i]), AB, null, true); }
  }

  L.pre = ({ exclPush }) => { for (let k = 0; k + 1 < POTOK.length; k++) { const [ax, az] = POTOK[k], [bx, bz] = POTOK[k + 1], n = Math.ceil(Math.hypot(bx - ax, bz - az) / 6); for (let i = 0; i < n; i++) exclPush(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 5); } };   // (no boulder, no shrub in it)
  L.extra = ({ scen, root, out, exclPush }) => {
    const B = T.def.bridges || [], mids = B.map(([a, b]) => { const i = T.idx(T.startS + (a + b) / 2); return [T.px[i], T.pz[i], (b - a) / 2 + 2]; });
    for (const [a, b] of B) deck(scen, a, b);
    stream(root, out, scen, exclPush, (x, z) => mids.some(([mx, mz, r]) => Math.hypot(x - mx, z - mz) < r));
  };
  const ext = World.ext.kaligandaki; World.ext.kaligandaki = (scene, tex, opts) => { TEX = tex; return ext(scene, tex, opts); };
})();
