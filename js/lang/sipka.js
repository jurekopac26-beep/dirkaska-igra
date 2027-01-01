/* Šipka, Bolgarija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Šipčenski prelaz': 'Shipka Pass', 'Stara cesta': 'The Old Road', 'Pod vrhom Šipka': 'Below Shipka Peak',   // (Šipka: the HUD; Izvir: js/lang/llogara.js, Bukov gozd: js/lang/trebevic.js, Hiše ob cesti: isuna.js, Greben: canaries.js)
  };
  (g.LangProge = g.LangProge || {})['sipka'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
