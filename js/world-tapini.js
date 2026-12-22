/* =========================================================================
   WORLD — Tapini, Papua Nova Gvineja (theme 'tapini'): the data-driven builder of the short roads (World.gore, js/world-gore.js) with this road's style;
   the tanker's road 5: the brown earth road along the steep forested valley side, grass on the spurs; the hill rainforest above and below it, the Loloipa in the gorge (def.riverBeds); parrots. No drop at the road's edge (no def.drops): the ground falls into the gorge
   from ~10-20 m off the road; no guardrails, poles, posts or signs. Made by tools/nova-proga.mjs, the style by hand.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.gore) return;
  World.ext.tapini = (scene, tex, opts) => World.gore.build(scene, tex, opts, {
    seed: 505, snow: 'none',
    ground: { grass: [0.42, 0.52, 0.24], forest: [0.16, 0.3, 0.12], shrub: [0.3, 0.42, 0.18], built: [0.52, 0.46, 0.38], rock: [0.36, 0.38, 0.25], dry: [0.56, 0.41, 0.28] },   // (rock: the steep slopes over the road, too steep for the trees of the builder, are overgrown too: ferns and scrub, not bare grey rock)
    road: { line: 'none', gravel: [0.58, 0.44, 0.32] }, dust: [0.66, 0.5, 0.36],
    relief: { rut: [0.43, 0.3, 0.2], mud: [0.33, 0.23, 0.15], log: [0.46, 0.35, 0.24], gap: [0.2, 0.14, 0.09], hole: [0.36, 0.25, 0.16], water: [0.32, 0.24, 0.16] },   // (the road's relief, js/world-gore.js: the orange clay, the deep ruts in it, the grey-brown logs of the corduroy, the mud between them)
    // the hill rainforest of the Owen Stanley Range's southern side (docs/proge/tapini.md): a closed evergreen canopy 10-26 m high (kept 3 m off the road's edge for the camera) where ESA
    // WorldCover has tree cover, young trees and shrubs of the regrowth at the road's edges and on the old gardens of the spurs, few trees on the grass
    trees: { kinds: ['rain', 'rain', 'broad'], forest: 0.55, open: 0.05, h: [10, 26], young: 0.16, near: 3.2, nearK: 0.46, youngKinds: [['fern', 2.2, 2.6], ['young', 1.1, 2.0]] },   // (the canopy's trees: tall pale boles
    // on buttresses, the crowns only at the top and none over the road for the camera; tree ferns and the regrowth's shrubs along the road's cut and at the forest's edge)
    rails: false, poles: null, posts: false, signs: null, skiers: 0, nets: false, snowbanks: false, lifts: false,
    boards: { banner: 'TIME TRIAL' },
    fans: 0.3,   // (a remote road with no village on it: only a few onlookers at the finish)
    animals: [{ kind: 'parrot', n: 8, clear: 28 }],   // (clear: at least 28 m over the ground all round their circles, over the canopy: the hill on the left rises faster than they flew)
    extra: (c) => { if (World.ext.tapiniDan) World.ext.tapiniDan(c); },   // the race day beside the road: js/world-tapini-dan.js
  });
})();
