/* Kali Gandaki, Nepal: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Slap Rupse': 'Rupse Falls',
    'Do Kopčepanija': 'To Kopchepani',
  };
  (g.LangProge = g.LangProge || {})['kaligandaki'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
