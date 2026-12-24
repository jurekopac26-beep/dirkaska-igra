/* Chamarel, Mavricij: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Gozd': 'Forest', 'Proti Plaine Champagne': 'Towards Plaine Champagne', 'Do Plaine Champagne': 'To Plaine Champagne',   // (Chamarel: the HUD, the results of an escape; Case Noyale and Chamarel the same in English)
    'Grmovje': 'Scrub', 'Druga serpentina': 'Second hairpin', 'Tretja serpentina': 'Third hairpin', 'Pešpot': 'Footpath', 'Cerkev': 'Church', 'Gozd nad Rivière Noire': 'Forest above Rivière Noire',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['chamarel'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
