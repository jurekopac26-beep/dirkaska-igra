/* El Castaño, Venezuela: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Most': 'Bridge', 'Do prelaza': 'To the pass',   // (El Castaño: the HUD, the results of an escape; Río Madre Vieja and La Regresiva del Diablo stay as they are, the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['elcastano'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
