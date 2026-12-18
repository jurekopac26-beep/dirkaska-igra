/* Gaub, Namibija: the English of its words on the HUD (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Planota': 'The Plateau', 'Severna planota': 'Northern Plateau', 'Rob soteske': 'Edge of the Gorge', 'Most čez Gaub': 'Gaub Bridge', 'Prelaz Gaub': 'Gaub Pass', 'Južna planota': 'Southern Plateau', 'Južni povratnik': 'Tropic of Capricorn',   // (Gaub: the HUD; Razgledišče by the shared line)
  };
  (g.LangProge = g.LangProge || {})['gaub'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
