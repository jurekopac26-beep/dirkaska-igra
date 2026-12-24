/* Hatubuilico, Vzhodni Timor: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Greben nad vasjo': 'Ridge above the Village', 'Serpentine nad dolino': 'Switchbacks above the Valley', 'Brod': 'Stream Crossing', 'Hatubuilico': 'Hatubuilico', 'Vzpon proti Ramelau': 'Climb toward Ramelau', 'Pod Ramelau': 'Below Ramelau', 'Proti Ramelau': 'Toward Ramelau', 'Vzhodni Timor': 'Timor-Leste',   // (Hatubuilico: the HUD, the results of an escape)
  };
  (g.LangProge = g.LangProge || {})['hatubuilico'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
