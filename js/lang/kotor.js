/* Kotor, Črna gora: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Nad Kotorskim zalivom': 'Above the Bay of Kotor', 'Na vrh serpentin': 'To the top of the hairpins',   // (Kotor: the HUD, the results of an escape; Serpentina N and the heights by the rules of Lang.place)
    'Razgled na Kotorski zaliv': 'View of the Bay of Kotor', 'Razgled na Kotor': 'View of Kotor', 'Pogled na Vrmac': 'View of Vrmac',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['kotor'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
