/* Ghoufi, Alžirija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Palmov gaj oaze': 'Oasis Palm Grove', 'Rob kanjona': 'Canyon Rim', 'Počivališče': 'Lay-by', 'Pečina': 'Cliff',   // (Ghoufi: the HUD and the flight; »Zadnje počivališče« is in the Chapman file; its other places are Arabic or French names, the same in English)
  };
  (g.LangProge = g.LangProge || {})['ghoufi'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
