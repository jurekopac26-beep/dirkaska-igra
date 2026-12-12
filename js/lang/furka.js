/* Furka, Švica: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ronski ledenik': 'Rhône Glacier', 'Pod prelazom Furka': 'Below the Furka Pass', 'Na vrh': 'To the top',   // (Furka: the HUD, the results of an escape; Serpentina N and the heights by the rules of Lang.place)
    'Pogled na Gletsch': 'View of Gletsch', 'Ledeniško jezero': 'Glacier lake', 'Galenstock': 'Galenstock', 'Furkastock': 'Furkastock',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['furka'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
