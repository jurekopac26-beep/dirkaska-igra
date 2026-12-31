/* =========================================================================
   WORLD — the roadside ground from the camera behind the car (chase), the ninth group of the real tracks: Spa (its own builder calls
   World.ext.spaRob just before its build-only caches are dropped, as Hiva's World.ext.hivaRob: js/world-chase-bt6.js). What is added
   goes into meshes of its own (the sixth group's softScen: 256 m chunks that cast no shadow and that the animals' and the people's
   tests of a free place leave out), so only Spa changes. What stands where follows docs/proge/spa.md. Nothing here is driven on: all
   of it is behind the barriers, off what the build keeps clear, never by the brook nor on the pit's side; the terrain, the road, the
   verges and the fences stay as they are.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, BT = API.chaseBt, { vary } = API;
  if (!BT || !BT.walk) return;
  const { walk, cushion, soil, softScen, rbEnv, mix3 } = BT;
  World.ext = World.ext || {};

  /* Spa: docs/proge/spa.md: »sveži zeleni pašniki in senožeti … smreka v ravnih vrstah na strmih ardenskih pobočjih, posekane jase z
     orlovo praprotjo, brezami in mladim drevjem … tla pod smrekami rjava od iglic«. So at the edge of the woods and in the scrub of the
     felled glades the fresh green bracken stands in clumps on the brown of the needles. No tufts of grass at the barriers' foot nor on
     the meadows: no source shows them (a decision of 23. 12. 2026). */
  World.ext.spaRob = (ctx) => {
    const { nrLC, nrGround: gH, nrSlope, nrGCol } = API, st = { praprot: 0, iglice: 0 };
    if (!nrLC || !gH || !API.T) return st;
    const { excluded, inBrook, root, matV } = ctx, soft = softScen(root, matV);
    const env = rbEnv((x, z) => excluded(x, z) || inBrook(x, z, 2.5));
    const wood = (x, z) => { let a = 0; for (const [u, v] of [[14, 0], [-14, 0], [0, 14], [0, -14], [10, 10], [-10, -10], [10, -10], [-10, 10]]) if (nrLC(x + u, z + v) === 1) a++; return a / 8; };
    const gc = (x, z) => { const c = nrGCol ? nrGCol(x, z) : [0.4, 0.55, 0.3]; return [c[0] * 0.95, c[1] * 1.02, c[2] * 0.9]; };
    const FERN = [0.36, 0.5, 0.16], NEED = [0.36, 0.29, 0.2];
    const blizu = (x, z, v) => ctx.tla ? mix3(ctx.tla(x, z), v, 0.35) : v;   // (the needles' patch near the ground's own colour there, no brown plate)
    const R8 = (R, x, z) => { let q = 0; return () => { if (q++ < 8) return R(); const h = Math.sin(x * 12.9898 + z * 78.233 + q * 37.719) * 43758.5453; return h - Math.floor(h); }; };   // (a patch of 11 corners takes the 8 draws of one of 7, the rest from its place: the plants after it stay where they were)
    // the edge of the woods and the felled glades: the bracken on the needles' brown
    walk(env, 9711, 3, 26, 2, (x, z) => { const c = nrLC(x, z); if (c === 3 || nrSlope(x, z) > 1.0) return 0; const e = c === 2 ? 1 : c === 1 ? 0.8 : wood(x, z); return e > 0.2 ? Math.min(1, e) * 0.8 : 0; }, (gx, gz, k, R, free) => {
      const c = nrLC(gx, gz);
      if ((c === 1 || R() < 0.35) && free(gx, gz, 3.5)) { soil(soft, gH, gx, gz, 1.4 + R() * 1.8, blizu(gx, gz, vary(NEED, R, 0.02)), R8(R, gx, gz), 0.05, 11); st.iglice++; }
      for (let q = 0, n = 3 + Math.floor(R() * 4); q < n; q++) {
        const x = gx + (R() - 0.5) * 5, z = gz + (R() - 0.5) * 5, h = R();
        if (!free(x, z, 1.8)) continue;
        cushion(soft.get(x, z), x, gH(x, z), z, 0.7 + h * 0.6, 0.6 + h * 0.45, vary(mix3(FERN, gc(x, z), 0.15), R, 0.03), R, 4); st.praprot++;
      }
    });
    soft.done();
    if (root) for (const g of root.children) if (g.isGroup) for (const m of g.children) if (m.userData.rob && m.name === 'rob') m.castShadow = false;   // (knee-high bracken: no second draw in the shadow pass)
    return st;
  };
})();
