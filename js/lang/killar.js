/* Killar, Indija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Reka Chenab': 'Chenab River', 'Ostri ovinek': 'Tight Bend', 'Dolgi vsek': 'Long Rock Cut', 'Dolina Hangrung Nale': 'Hangrung Nala Valley',   // (the HUD, the flyover; Killar and Hangrung Nala are the same in English; Kmetije: js/lang/isuna.js)
  };
  (g.LangProge = g.LangProge || {})['killar'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
