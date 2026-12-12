/* Santo Antão, Zelenortski otoki: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Vrh grebena': 'Top of the Ridge', 'Do Ribeire Grande': 'To Ribeira Grande',   // (Santo Antão: the HUD, the results of an escape; Delgadim and Ribeira Grande stay as they are, Serpentina N and the heights by the rules of Lang.place)
    'Sedlo Delgadim': 'Delgadim Saddle', 'Skalna stena': 'Rock Wall', 'Gola skala': 'Bare Rock', 'Po grebenu': 'Along the Crest', 'Šest serpentin': 'Six Hairpins', 'Spust proti Ribeiri Grande': 'Down to Ribeira Grande',   // (Santo Antão: the HUD and the flyover)
  };
  (g.LangProge = g.LangProge || {})['santoantao'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
