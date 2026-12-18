/* Atitlán, Gvatemala: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Bolnišnica': 'Hospital',
    'Pogled na jezero': 'Lake View',
  };
  (g.LangProge = g.LangProge || {})['atitlan'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
