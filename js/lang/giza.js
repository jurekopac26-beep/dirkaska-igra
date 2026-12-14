/* Giza, Egipt: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Sfinga': 'The Sphinx', 'Piramide': 'The Pyramids', 'Pod tretjo piramido': 'Below the Third Pyramid', 'Puščavska cesta': 'The Desert Road', 'Mesto': 'The Town', 'Do glavne ceste': 'To the Main Road',   // (Giza: the HUD, the results of an escape; Razgledišče above)
  };
  (g.LangProge = g.LangProge || {})['giza'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
