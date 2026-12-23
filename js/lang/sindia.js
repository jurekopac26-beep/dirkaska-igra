/* Sindia, Senegal: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ovinek pri baobabu': 'Baobab Corner',
    'Trojni ovinek': 'Triple Bend',
  };
  (g.LangProge = g.LangProge || {})['sindia'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
