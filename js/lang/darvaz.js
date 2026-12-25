/* Darvaz, Tadžikistan: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Most čez Pšiharv': 'Pshikharv Bridge',
    'Stena nad Panjem': 'Wall above the Panj',
    'Soteska Darvaz': 'Darvaz Gorge',
  };
  (g.LangProge = g.LangProge || {})['darvaz'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
