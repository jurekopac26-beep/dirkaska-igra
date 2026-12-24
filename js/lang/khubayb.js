/* Khubayb ar Rim, Savdova Arabija: the English of its words on the HUD (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ostri levi na jugu': 'Tight Left in the South', 'Levi na koncu zadnje ravnine': 'Left at the End of the Back Straight'
  };
  (g.LangProge = g.LangProge || {})['khubayb'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
