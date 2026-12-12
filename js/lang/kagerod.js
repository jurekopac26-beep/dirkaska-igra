/* Kågeröd, Švedska: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Hitri levi': 'Fast Left', 'Levi pod klancem': 'Left Below the Hill', 'Klanec': 'The Climb', 'Lasnica na vrhu': 'Hilltop Hairpin', 'Levi na spustu': 'Downhill Left', 'Desni nad reko': 'Right over the River',
    'Levi ob reki': 'River Left',   // (Kågeröd: its corners by plain descriptions, the river by them)
  };
  (g.LangProge = g.LangProge || {})['kagerod'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
