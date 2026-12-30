/* =========================================================================
   WORLD — the roadside ground from the camera behind the car (chase), the twentieth group of the real tracks: Medeu (the world of the
   passes, js/world-prelaz.js: the look's own L.extra chained after its landmarks in js/world-medeu.js, as js/world-chase-bt6.js).
   (Ngorongoro has its own roadside grass: ngTrava, js/world-ngorongoro.js.) What is added goes into meshes of its own (softScen: 256 m
   chunks, no shadow), so only this track changes; nothing is driven on, all of it is behind the barrier line. What stands where follows
   docs/proge/<id>.md.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, BT = API.chaseBt, { vary, sstep } = API;
  if (!BT || !BT.tuft) return;
  const { tuft, cushion, mix3, karst, chain } = BT;

  /* Medeu: docs/proge/medeu.md: late summer in the Ile Alatau: the Tian Shan spruce on the shady slopes, the sunny ones yellowing
     meadow with wild apple, hawthorn and juniper scrub, grey granite with a pink cast in crags and boulder fields. Behind the barriers
     the meadow was a colour on smooth terrain from the camera behind the car. So within ~22 m of them the meadow's grass stands in
     tussocks in loose groups (green going to straw), dark low cushions of the juniper and the young apple and hawthorn among them,
     the granite comes out of the ground in low ribs along the hillside, more of it on the boulder fields; under the spruces only a few
     ribs and the tufts thinner. Nothing in the town, on the dam's works or in the water (karst leaves classes 3, 5 and 6 free). */
  const LK = API.PL_LOOK;
  if (LK && LK.medeu && karst && chain) chain(LK.medeu, (ctx) => {
    const L = LK.medeu, P = API.VR, f = (x, z) => 0.5 + 0.5 * sstep(0.3, 0.7, P.c2(x * 1.3 - 75, z * 1.3 + 140));   // (in loose groups, not an even carpet)
    ctx.out.rob = karst(ctx, 20101, { step: 3, reach: 22, rocky: 0.22, scree: 0.75, wood: 0.12, slab: 0.18, tufts: 4, scrub: 0.2, maxSl: 1.3, woodTufts: true, pale: 1.02, sides: 4, soft: true,
      rock: L.rockCols, bare: [0.52, 0.47, 0.42], dry: L.grass, gold: L.grassDry, shrub: [0.17, 0.27, 0.14],
      share: (c, x, z) => (c === 1 ? 0.3 : c === 4 ? 0.6 : 0.75) * f(x, z) });
    // (knee-high grass throws no shadow worth a second draw of it in the shadow pass: as Bâlea)
    if (ctx.root) for (const g of ctx.root.children) if (g.isGroup) for (const m of g.children) if (m.userData.rob && m.name === 'rob') m.castShadow = false;
  });
})();
