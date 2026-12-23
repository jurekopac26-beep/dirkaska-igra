/* Pärnu, Estonija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Esi': 'Esses',
    'Južna zanka': 'South Loop',
    'Vzhodna ravnina': 'East Straight',
    'Vijuge': 'The Twists',
    'Desni okljuk': 'Right-hand Loop',
  };
  (g.LangProge = g.LangProge || {})['parnu'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
