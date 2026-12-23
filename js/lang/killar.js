/* Killar, Indija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Reka Chenab': 'Chenab River',   // (Killar; Killar and Hangrung Nala are the same in English)
  };
  (g.LangProge = g.LangProge || {})['killar'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
