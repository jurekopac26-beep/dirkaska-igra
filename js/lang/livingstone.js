/* Livingstone, Zambija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Južno od mesta': 'South of Town',
    'Gozdna savana': 'Dry Woodland',
    'Mejni prehod': 'Border Post',
    'Nad sotesko': 'Above the Gorge',
    'Stari most': 'Old Bridge',
    'Drugi breg': 'Far Bank',
    'Zadnji kilometer': 'Last Kilometre',
    'Na drugi breg': 'To the far bank',
  };
  (g.LangProge = g.LangProge || {})['livingstone'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
