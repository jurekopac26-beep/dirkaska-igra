/* =========================================================================
   WORLD — OBCESTJE, skupina B (Matejeva odločitev 3. 12. 2026, točka 2; P122): the tracks of group B that take the shared roadside
   details (js/world-obcestje.js, #1125) and their own settings, kept out of the shared module so the four groups' PRs do not meet in it.
   Only what the sources show (OSM, ODbL, README »Zasluge«); a frozen track (test, pending) never; only the look, the physics as it was.
   - hiva (Khiva, Uzbekistan): the walled town's loop. The kerbs where the land cover is the town (the builder's lc, ESA WorldCover / OSM);
     the signs from OSM's nodes on the lap's ways (js/data/hiva.js onRoad: three marked crossings, one of them on
     the main road, one stop, two give way). No delineator posts and no chevron panels: the lap is in the town all round and no source shows any.
   Looked at and left as it was: isalo (Ranohira, Madagascar): no settlement along the lap in the land cover, no signs on its ways in OSM
     (js/data/isalo.js onRoad empty), its builder's own white marker posts on the bank every 25 m, no source for chevrons.
   smerRed / smerGost Infinity: no posts; puscR 0: no chevrons (the shared module's thresholds, nothing changed in it)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.obcestje) return;
  const OFF = { smerRed: Infinity, smerGost: Infinity, puscR: 0 };
  Object.assign(World.obcestje.PROGE, {
    hiva: Object.assign({ slog: 'it' }, OFF),
  });
})();
