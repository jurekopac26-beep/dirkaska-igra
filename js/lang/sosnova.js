/* Sosnová, Češka: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Levi za ciljem': 'Left after the Line', 'Spodnja lasnica': 'Lower Hairpin', 'Zahodna ravnina': 'West Straight', 'Zahodna lasnica': 'West Hairpin', 'Desni čez potok': 'Right over the Brook',
    'Severna ravnina': 'North Straight', 'Esovka': 'The Esses', 'Zadnja lasnica': 'Last Hairpin',   // (Sosnová: its corners by plain descriptions, the brook by them)
  };
  (g.LangProge = g.LangProge || {})['sosnova'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
