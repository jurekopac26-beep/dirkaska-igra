/* Batangas, Filipini: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Desni za ostrim levim': 'Right after the Tight Left', 'Trije levi': 'Three Lefts', 'Ravnina proti zahodu': 'West Straight', 'Zahodni ostri desni': 'West Hairpin', 'Desni za šikano': 'Right after the Chicane',   // (Batangas)
  };
  (g.LangProge = g.LangProge || {})['batangas'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
