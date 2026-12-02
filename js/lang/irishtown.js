/* Irishtown, Jamajka: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Do Red Lighta': 'To Red Light',   // (Irishtown: the results of an escape)
  };
  (g.LangProge = g.LangProge || {})['irishtown'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
