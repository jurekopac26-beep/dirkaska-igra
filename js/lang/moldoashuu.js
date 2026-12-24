/* Moldo-Ašuu, Kirgizistan: the English of its words on the HUD (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Prelaz Moldo-Ašuu': 'Moldo-Ashuu Pass', 'Oster zavoj': 'Sharp Bend'
  };
  (g.LangProge = g.LangProge || {})['moldoashuu'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
