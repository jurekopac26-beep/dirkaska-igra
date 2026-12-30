/* Mombasa, Kenija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Mestno središče': 'Town Centre', 'Stari del mesta': 'Old Town', 'Obalna cesta': 'Shore Road', 'Kanal Likoni': 'Likoni Channel', 'Do obalne ceste': 'To the shore road',   // (Mombasa: the HUD, the results of an escape; 'Trdnjava' and 'Krožišče' are already in)
    'Stolpnice': 'Tower Blocks', 'Kizingo': 'Kizingo', 'Svetilnik': 'Lighthouse', 'Golf igrišče': 'Golf Course', 'Park ob obali': 'Shore Park',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['mombasa'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
