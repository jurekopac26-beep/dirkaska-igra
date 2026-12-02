/* Espinazo del Diablo, Mehika: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Do El Palmita': 'To El Palmito',   // (Espinazo del Diablo: the results of an escape; Espinazo del Diablo, La Tolva and El Palmito stay as they are, Razgledišče, Lasnica and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['espinazo'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
