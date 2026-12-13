/* =========================================================================
   RENDER — the sky and the haze by the track's biome (Realizem, rastje A: docs/realizem-predlogi/rastje.md, section 5).
   Loaded after the track files and before js/render.js: it fills in a real track's def.look (the theme render.js makes of it) by its biome,
   no new mesh, no draw call:
   - skyTop, skyK: the zenith's colour and its share of the dome (render.js skyTop()); only where the look has none of its own;
   - haze, hazeCol: the glow round a low sun in the post pass (render.js applyTheme); only where the look has none of its own;
   - sun, sky: the sun's colour and the shade's sky light, only on a look still on the new track's copied default (sky 0xb4cff0 and
     sun 0xfff2dc: tools/nova-proga.mjs), the seven tracks the research found with it.
   The biomes (docs/realizem-predlogi/rastje.md, section 2, with its sources):
   - alpine: thin, clean air, less scattering above, the zenith a deeper blue, the sun whiter (Rayleigh scattering, Tree line);
   - desert: dust in the air, the sky pale, almost white at the horizon, a dusty glow round the sun (Haze, Shamal);
   - tropic: humid air, a whitish sky, a white glow round the sun (Tropical moist broadleaf forests, Cloud forest, Haze);
   - temperate: an Atlantic, often hazy sky, a little paler than the default (Temperate broadleaf forests);
   - taigaWinter: Koli in the snow: a low sun, its light rosy through the long air path (Taiga, Koli National Park, Sun path).
   The amounts are by eye (as #1121's): what the sources give is the direction of each change.
   Frozen tracks (test: true, pending: true) are left as they are. RENDER_BIOM: { B, OF, POS, of(def) } (the tests).
   ========================================================================= */
var RENDER_BIOM = (function () {
  'use strict';
  const B = {
    alpine:      { skyTop: 0x2c62c4, skyK: 0.68, sun: 0xfff6ea, sky: 0xa8c4f0 },
    desert:      { skyTop: 0x7aa2cc, skyK: 0.40, haze: 0.14, hazeCol: [1, 0.86, 0.66], sun: 0xfff0d4, sky: 0xc4cdd8 },
    tropic:      { skyTop: 0x6090cc, skyK: 0.42, haze: 0.10, hazeCol: [1, 0.96, 0.9], sun: 0xfff4e4, sky: 0xc0d2e4 },
    temperate:   { skyTop: 0x4a80c8, skyK: 0.50 },
    taigaWinter: { skyTop: 0x5f80c0, skyK: 0.50, haze: 0.20, hazeCol: [1, 0.74, 0.68], sun: 0xffcdb4, sky: 0xb4c2e6 },
  };
  // the tracks on main by biome (docs/realizem-predlogi/rastje.md, section 1): the seven on the default sky, the deserts, the tropics, Koli
  const OF = {
    cusco: 'alpine', isuna: 'alpine',
    krasnahorka: 'temperate',
    ghoufi: 'desert', sakhir: 'desert', lusail: 'desert', aguascalientes: 'desert',
    tapini: 'tropic', ujarras: 'tropic', chamarel: 'tropic', canaries: 'tropic', koror: 'tropic', savusavu: 'tropic', vaoala: 'tropic',
    rastro: 'tropic', portobelo: 'tropic', batangas: 'tropic', sepang: 'tropic', lombok: 'tropic',
    koli: 'taigaWinter',
  };
  // Koli's winter sun (Sun path): at noon in mid-February (declination -12.6°) at 63.1° N the sun stands 90 - 63.1 - 12.6 = 14.3° up, due
  // south (+z: the track files' south, as Harju's west is -x); placed further up its ray for the long shadows, as Harju's (sunDist)
  const POS = { koli: { sunOff: [0, 33, 129], sunDist: 190 } };
  const DEF_SKY = 0xb4cff0, DEF_SUN = 0xfff2dc;
  const of = (d) => (d && !d.test && !d.pending && d.look && OF[d.id]) || null;
  for (const d of (typeof TRACK_DEFS !== 'undefined' ? TRACK_DEFS : [])) {
    const id = of(d); if (!id) continue;
    const L = d.look, b = B[id], dflt = L.sky === DEF_SKY && L.sun === DEF_SUN;
    if (L.skyTop == null && b.skyTop != null) { L.skyTop = b.skyTop; L.skyK = b.skyK; }
    if (L.haze == null && b.haze != null) { L.haze = b.haze; L.hazeCol = b.hazeCol.slice(); }
    if (dflt && b.sun != null) { L.sun = b.sun; L.sky = b.sky; }
    if (dflt && POS[d.id]) Object.assign(L, { sunOff: POS[d.id].sunOff.slice(), sunDist: POS[d.id].sunDist });
  }
  return { B, OF, POS, of: (d) => (d && OF[d.id] && of(d)) || null };
})();
