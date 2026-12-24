/* Dalbeattie, Škotska: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Gozd Dalbeattie': 'Dalbeattie Forest', 'Ribnika': 'Ponds', 'Lasnica v smrekah': 'Hairpin in the Spruce', 'Lesen totem': 'Wooden Totem', 'Granitni kamnolom': 'Granite Quarry', 'Spodnji kamnolom': 'Lower Quarry',   // (Dalbeattie: the HUD; Plantain Loch as it is)
  };
  (g.LangProge = g.LangProge || {})['dalbeattie'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
