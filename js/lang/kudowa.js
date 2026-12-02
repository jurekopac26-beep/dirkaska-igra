/* Kudowa-Zdrój, Poljska: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Pod Lustrzano goro': 'Below Lustrzana Góra', 'Ob potoku': 'By the Stream',   // (Kudowa-Zdrój: the HUD; Lisia Przełęcz, Kudowa Górna stay as they are, Serpentina and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['kudowa'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
