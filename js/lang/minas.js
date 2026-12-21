/* Minas, Urugvaj: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Griči Lavalleje': 'Lavalleja Hills', 'Prehod čez potok': 'Stream Crossing', 'Med pašniki': 'Among the Pastures', 'Evkaliptov gozdiček': 'Eucalyptus Grove', 'Pod Cerro Bolas': 'Below Cerro Bolas', 'Sierra de Carapé': 'Sierra de Carapé',   // (Minas: the HUD)
  };
  (g.LangProge = g.LangProge || {})['minas'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
