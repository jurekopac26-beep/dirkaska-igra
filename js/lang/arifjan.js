/* Arifjan, Kuvajt: the English of its words on the HUD (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Levi za boksi': 'Left after the Pits', 'Ob vlečni stezi': 'By the Drag Strip', 'Severni levi': 'North Left', 'S-zavoj': 'S-Bend', 'Esi v notranjosti': 'Infield Esses', 'Zahodni levi': 'West Left'
  };
  (g.LangProge = g.LangProge || {})['arifjan'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
