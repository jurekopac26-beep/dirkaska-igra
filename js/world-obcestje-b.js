/* =========================================================================
   WORLD — OBCESTJE, skupina B (Matejeva odločitev 3. 12. 2026, točka 2; P122): the tracks of group B that take the shared roadside
   details (js/world-obcestje.js, #1125) and their own settings, kept out of the shared module so the four groups' PRs do not meet in it.
   Only what the sources show (OSM, ODbL, README »Zasluge«); a frozen track (test, pending) never; only the look, the physics as it was.
   - hiva (Khiva, Uzbekistan): the walled town's loop. The kerbs where the land cover is the town (the builder's lc, ESA WorldCover / OSM);
     the signs from OSM's nodes on the lap's ways (js/data/hiva.js onRoad: three marked crossings, one of them on
     the main road, one stop, two give way). No delineator posts and no chevron panels: the lap is in the town all round and no source shows any.
   Looked at and left as it was: isalo (Ranohira, Madagascar): no settlement along the lap in the land cover, no signs on its ways in OSM
     (js/data/isalo.js onRoad empty), its builder's own white marker posts on the bank every 25 m, no source for chevrons.
   - hakone (Hakone, Japan): the kerbs where the land cover is a village (the builder's vrLC class 3); the signs: OSM's 17 marked crossings on
     the lap's ways (trunk road 1 and secondary 732, so x 1), aligned onto the track by the builder's own offset (the same places as their stripes, js/world-realizem15-hakone.js). OSM has no stop or give way on them.
     levo: Japan keeps left, so the sign a driver reads stands on the left.
   - koli (Koli, Finland): one marked crossing (crossing:markings=yes, a tertiary road) near s 1790; the kerbs only where the land cover is built up.
   Looked at in OSM (the API's map calls, 3. 12. 2026) and left as it was, so nothing is drawn twice or without a source:
     ghoufi, izoard, kagerod, kildare, isuna, katu, killar: no crossing, stop or give way on or near the lap; koror: no crossing in its data at all
     (its own roadside module has the posts); kanaba: only a town sign (city_limit), which the module does not draw; gudauri: its two OSM crossings
     are already drawn by js/world-gudauri-obcestje.js, and OSM has no sign at them.
   - harju (Jyväskylä, Finland; part 3): js/world-harju.js keeps its own kerbs, zebras and give-way teeth; from the module only the one pair of
     crossing signs OSM has on both sides of the lap (FI:511, nodes 2342366048 and 2342366138, at the signalled zebra near s 568). The
     one-sided FI:511 near s 2550 and 2658 are ~6 m off a line fitted only to ~5 m, so not drawn. No stop or give way on the lap's ways.
     None of the 13 has a source for delineator posts or chevrons.
   smerRed / smerGost Infinity: no posts; puscR 0: no chevrons (the shared module's thresholds, nothing changed in it)
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.obcestje) return;
  const OFF = { smerRed: Infinity, smerGost: Infinity, puscR: 0, robnik: 'b' };   // robnik 'b': the kerb profile the user chose 11. 12. 2026 (#1537)
  Object.assign(World.obcestje.PROGE, {
    hiva: Object.assign({ slog: 'it' }, OFF),
    hakone: Object.assign({ slog: 'it', levo: true, osm: [[-229.2, 188.0, 0, 1], [-358.7, 218.1, 0, 1], [-641.6, 105.9, 0, 1], [-659.8, 104.2, 0, 1], [-724.5, 67.7, 0, 1],
      [-833.4, 100.9, 0, 1], [-2876.8, -498.5, 0, 1], [-4011.9, -1143.2, 0, 1], [-4111.9, -1242.5, 0, 1], [-4139.7, -1251.6, 0, 1], [-4261.0, -1208.0, 0, 1],
      [-4658.8, -722.9, 0, 1], [-6248.2, 3075.6, 0, 1], [-4648.7, 3299.1, 0, 1], [65.2, 433.1, 0, 1], [367.8, 115.4, 0, 1], [370.8, -21.6, 0, 1]] }, OFF),
    koli: Object.assign({ slog: 'it', sneg: true, osm: [[912.7, 586.0, 0, 0]] }, OFF),
    harju: Object.assign({ slog: 'it', osm: [[-350.1, 300.8, 0, 0]] }, OFF),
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
