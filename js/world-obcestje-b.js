/* =========================================================================
   WORLD — OBCESTJE, skupina B (Matejeva odločitev 3. 12. 2026, točka 2; P122): the tracks of group B that take the shared roadside
   details (js/world-obcestje.js, #1125) and their own settings, kept out of the shared module so the four groups' PRs do not meet in it.
   Only what the sources show (OSM, ODbL, README »Zasluge«); a frozen track (test, pending) never; only the look, the physics as it was.
   - hiva (Khiva, Uzbekistan): the walled town's loop. The kerbs where the land cover is the town (the builder's lc, ESA WorldCover / OSM);
     the signs from OSM's nodes on the lap's ways (js/data/hiva.js onRoad: three marked crossings, one of them on
     the main road, one stop, two give way). No delineator posts and no chevron panels: the lap is in the town all round and no source shows any.
   Looked at and left as it was: isalo (Ranohira, Madagascar): no settlement along the lap in the land cover, no signs on its ways in OSM
     (js/data/isalo.js onRoad empty), its builder's own white marker posts on the bank every 25 m, no source for chevrons.
   - hakone (Hakone, Japan): only the kerbs, where the land cover is a village (the builder's vrLC class 3). No signs: OSM has 17 marked crossings
     on the lap's ways (their stripes: js/world-realizem15-hakone.js), but the shared module's crossing sign is Europe's, and Japan's own has no
     source with a licence here yet. OSM has no stop or give way on them.
   - koli (Koli, Finland): one marked crossing (crossing:markings=yes, a tertiary road) near s 1790; the kerbs only where the land cover is built up.
   Looked at in OSM (the API's map calls, 3. 12. 2026) and left as it was, so nothing is drawn twice or without a source:
     ghoufi, izoard, kagerod, kildare, isuna, katu, killar: no crossing, stop or give way on or near the lap; koror: no crossing in its data at all
     (its own roadside module has the posts); kanaba: only a town sign (city_limit), which the module does not draw; gudauri: its two OSM crossings
     are already drawn by js/world-gudauri-obcestje.js; harju: js/world-harju.js already draws its kerbs, zebras and give-way teeth.
     None of the 13 has a source for delineator posts or chevrons.
   smerRed / smerGost Infinity: no posts; puscR 0: no chevrons (the shared module's thresholds, nothing changed in it)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.obcestje) return;
  const OFF = { smerRed: Infinity, smerGost: Infinity, puscR: 0, robnik: 'b' };   // robnik 'b': the kerb profile the user chose 11. 12. 2026 (#1537)
  Object.assign(World.obcestje.PROGE, {
    hiva: Object.assign({ slog: 'it' }, OFF),
    hakone: Object.assign({ slog: 'it' }, OFF),
    koli: Object.assign({ slog: 'it', sneg: true, osm: [[912.7, 586.0, 0, 0]] }, OFF),
  });
  /* osm [x, z, kind, x] (the nodes in the track's own x, z) to onRoad [s, kind, x]: s of the nearest sample, so a lap's arc length cannot drift them */
  World.obcestje.osmS = function (T, id) {
    const P = World.obcestje.PROGE[id], out = [];
    for (const [x, z, k, l] of (P && P.osm) || []) {
      let b = 0, bd = Infinity;
      for (let i = 0; i < T.N; i++) { const d = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (d < bd) { bd = d; b = i; } }
      if (bd < 400) out.push([b * T.ds, k, l]);
    }
    return out;
  };
})();
