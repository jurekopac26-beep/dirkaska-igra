/* Mogyoród, Madžarska: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ovinek pri izviru': 'Spring Corner',
    'Slepi levi': 'Blind Left',
    'Ovinek Buda': 'Buda Corner',
    'Ovinek Pešta': 'Pest Corner',
    'Ovinek Donava': 'Danube Corner',
  };
  (g.LangProge = g.LangProge || {})['mogyorod'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
