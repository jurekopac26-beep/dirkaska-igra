/* Pembrey, Wales: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Severna lasnica': 'North Hairpin', 'Levi pri depoju': 'Paddock Left', 'Desni na vzhodu': 'East Right', 'Dolga ravnina': 'Long Straight', 'Desni ob gozdu': 'Woods Right',   // (Pembrey: its corners by plain descriptions)
  };
  (g.LangProge = g.LangProge || {})['pembrey'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
