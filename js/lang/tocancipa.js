/* Tocancipá, Kolumbija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Zahodna zanka': 'West Loop',
    'Levi za zanko': 'Left after the Loop',
    'Srednji esi': 'Middle Esses',
    'Vzhodna zanka': 'East Loop',
    'Povratna ravnina': 'Return Straight',
    'Južna lasnica': 'South Hairpin',
  };
  (g.LangProge = g.LangProge || {})['tocancipa'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
