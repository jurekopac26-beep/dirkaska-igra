/* Canaries, Sveta Lucija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Greben': 'Ridge', // (Canaries: the HUD; the heights by the rules of Lang.place)
    'Deževni gozd': 'Rainforest', 'Čez potok': 'Across the Stream',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['canaries'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
