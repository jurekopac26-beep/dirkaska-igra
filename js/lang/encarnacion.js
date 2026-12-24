/* Encarnación, Paragvaj: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Greben med potokoma': 'Ridge between the Streams', 'Desno na vrhu': 'Right at the Top', 'Pašniška vrata': 'Pasture Gate', 'Kmetija': 'The Farm',   // (Encarnación: the HUD, the marks; Ypecurú and Cuatro Potrero stay as they are)
  };
  (g.LangProge = g.LangProge || {})['encarnacion'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
