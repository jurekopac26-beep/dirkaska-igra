/* Atimpoku, Gana: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Cesta iz Akosomba': 'Road from Akosombo',
    'Atimpoku': 'Atimpoku',
    'Most Adomi': 'Adomi Bridge',
    'Čez Volto': 'Over the Volta',
  };
  (g.LangProge = g.LangProge || {})['atimpoku'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
