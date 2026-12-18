/* Limalimo, Etiopija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Pod robom Simiena': 'Under the Simien Escarpment',
  };
  (g.LangProge = g.LangProge || {})['limalimo'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
