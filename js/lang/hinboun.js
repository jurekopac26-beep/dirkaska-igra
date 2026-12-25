/* Phou Hin Boun, Laos: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Vznožje': 'The Foot',
    'Kraški vzpon': 'The Karst Climb',
    'Kamniti gozd': 'The Stone Forest',
    'Prelaz': 'The Pass',
    'Do doline': 'To the valley',
  };
  (g.LangProge = g.LangProge || {})['hinboun'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
