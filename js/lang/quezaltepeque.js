/* Quezaltepeque, Salvador: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Dva desna': 'Two Rights', 'Desni pred levimi': 'Right before the Lefts', 'Dolgi levi pri tribuni': 'Long Left by the Grandstand', 'Levi in desni': 'Left and Right', 'Ravnina ob lavi': 'Lava Straight', 'Dolgi lasnični': 'Long Hairpin', 'Levi lasnični': 'Left Hairpin', 'Zadnji lasnični': 'Last Hairpin', // (Quezaltepeque)
    'Pogled na ognjenik': 'Volcano View', 'Razgledna točka': 'Viewpoint', 'Uvoz v bokse': 'Pit Entry', 'Glavna tribuna': 'Main Grandstand',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['quezaltepeque'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
