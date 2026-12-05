/* Montréal, Kanada: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'veslaški kanal': 'rowing basin', 'paviljoni': 'pavilions',   // (Montréal)
  };
  (g.LangProge = g.LangProge || {})['montreal'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
