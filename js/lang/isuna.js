/* Isuna, Butan: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ob reki': 'By the River', 'Dolina': 'The Valley', 'Verižni most': 'Chain Bridge', 'Proti Paru': 'Towards Paro',   // (Isuna: the HUD, the results of an escape)
  };
  (g.LangProge = g.LangProge || {})['isuna'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
