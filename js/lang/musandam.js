/* Musandam, Oman: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Čez vrh': 'Over the top',
    'Zaliv': 'The Bay',
    'Pečine': 'The Cliffs',
    'Zaselek': 'Hamlet',
  };
  (g.LangProge = g.LangProge || {})['musandam'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
