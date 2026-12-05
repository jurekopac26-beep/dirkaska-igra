/* Newcastle, Avstralija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Plaža Newcastle': 'Newcastle Beach',   // (Newcastle: the turns are numbers)
  };
  (g.LangProge = g.LangProge || {})['newcastle'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
