/* Aguascalientes, Mehika: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Prvi levi': 'Turn One', 'Drugi levi': 'Turn Two', 'Tretji levi': 'Turn Three', 'Četrti levi': 'Turn Four', 'Lomljena ravnina': 'Dogleg Straight',   // (Aguascalientes; Zadnja ravnina is in the dictionary already)
    'Izhod iz boksov': 'Pit Exit', 'Notranja proga': 'Infield Road', 'Vhod v bokse': 'Pit Entry', 'Most nad progo': 'Gantry Bridge',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['aguascalientes'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
