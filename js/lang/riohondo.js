/* Termas de Río Hondo, Argentina: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Desni na dolgo ravnino': 'Right onto the Long Straight', 'Levi v notranjosti': 'Infield Left', 'Desni pred ciljem': 'Right before the Finish',   // (Termas de Río Hondo: its corners by plain descriptions; its others as above)
  };
  (g.LangProge = g.LangProge || {})['riohondo'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
