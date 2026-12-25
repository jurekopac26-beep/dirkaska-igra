/* ===================================================================================================================================
   WORLD — Isuna, Bhutan: the water of the Paro Chhu (23. 12. 2026), laid over the gore world js/world-isuna.js builds
   -----------------------------------------------------------------------------------------------------------------------------------
   The river (OSM w28800199, def.riverBeds: its line and its 18 m) had its bed dug (js/world-vrsic.js vrFar) and its level computed
   (VR.rivers), but js/world-gore.js draws the water of lakes only: the two footbridges crossed dry gravel. This file draws the
   water at that level, between the banks, in the game's own water (the picture, colours and shine of js/world-gore.js's lakes).
   How: World.ext.isuna is wrapped as in js/world-isuna-obcestje.js: while it runs, World.gore.build gets this file's extra after its own.
   Scenery only: the ground, the driving, the physics and the barriers are unchanged.
   Data: © OpenStreetMap contributors, ODbL 1.0; Copernicus GLO-30 (the level) (README.md, »Zasluge«)
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.isuna !== 'function') return;
  const API = World.api, { GB, vrGround } = API;
  const CO = World.isunaReka = { stats: null };
  const DEEP = [0.1, 0.2, 0.26], SHAL = [0.3, 0.38, 0.36];   // as the lakes'
  // the shine: a third of the lakes' (0x24303a). Seen from the road bridge (js/world-isuna-faza3.js) with the sun behind the camera, the
  // lakes' shine turned the whole river left of the bridge into one light blue slab (review B555)
  const SHINE = 0x0c1014;
  const OVER = 1.5, SHOAL = 0.6;   // the water runs this far into the banks (the ground hides its edge); a hump of the bed up to this high is covered, a higher one is not
  // the soft edge (23. 12. 2026, review B555): the water thins out over the last ~2 m before the bank instead of ending in a line where its
  // level meets the ground. Two more columns each side, in from the bank line (the bed's shore crosses the level ~2.6 m in, vrFar): the
  // water is clear where it is less than 5 cm deep and full from DEPTH on
  const EDGE = [2.2, 4.5], DEPTH = 0.5;
  const sst = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

  function extra(ctx, tex) {
    const st = CO.stats = { rows: 0, tris: 0 };
    const V = ctx && ctx.P; if (!V || !ctx.root || !tex || !tex.water) return;
    const g = new GB(true, true);
    for (const R of V.rivers || []) {
      const P = R.pts, n = P.length, hw = R.w / 2, OF = [-hw - OVER, -hw + EDGE[0], -hw + EDGE[1], 0, hw - EDGE[1], hw - EDGE[0], hw + OVER], last = OF.length - 1, rows = [];
      for (let k = 0; k < n; k++) {
        const a = P[Math.max(0, k - 1)], b = P[Math.min(n - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l;
        rows.push(OF.map((o, c) => { const x = P[k][0] + nx * o, z = P[k][1] + nz * o, gr = vrGround(x, z), up = c === 3 ? gr + 0.08 - R.h[k] : 0, y = R.h[k] + (up > 0 && up < SHOAL ? up : 0);
          const al = c === 3 ? 1 : sst(0.05, DEPTH, R.h[k] - gr), t = c === 0 || c === last ? 0 : c === 3 ? 1 : al;
          return { p: [x, y, z], c: [SHAL[0] + (DEEP[0] - SHAL[0]) * t, SHAL[1] + (DEEP[1] - SHAL[1]) * t, SHAL[2] + (DEEP[2] - SHAL[2]) * t, al] }; }));
      }
      const uv = (q) => [q[0] / 14, -q[2] / 14];
      for (let k = 1; k < n; k++) for (let c = 0; c < last; c++) {
        const A = rows[k - 1][c], B = rows[k][c], C = rows[k][c + 1], D = rows[k - 1][c + 1];
        g.quadUp(A.p, B.p, C.p, D.p, [A.c, B.c, C.c, D.c], [uv(A.p), uv(B.p), uv(C.p), uv(D.p)]); st.tris += 2;
      }
      st.rows += n;
    }
    if (g.empty) return;
    const m = new THREE.Mesh(g.geometry(), new THREE.MeshPhongMaterial({ map: tex.water, vertexColors: true, shininess: 50, specular: SHINE, transparent: true, depthWrite: false }));
    m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'river'; m.renderOrder = 1; ctx.root.add(m);
    if (ctx.out && ctx.out.dyn) ctx.out.dyn.water = tex.water;   // (the water's picture moves, as the lakes')
  }

  // ---- the hook (as js/world-isuna-obcestje.js) ----
  const ext = World.ext, baseExt = ext.isuna;
  ext.isuna = function () {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      const S2 = Object.assign({}, S, { extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx, tx); return r; } });
      return build.call(this, sc, tx, op, S2);
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
