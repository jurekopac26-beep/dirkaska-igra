/* Yahuarcocha, Ekvador: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Rahli desni': 'Gentle Right',
    'Desni ob poljih': 'Right by the Fields',
    'Levi v klanec': 'Uphill Left',
    'Desni navzdol': 'Downhill Right',
    'Ravnina ob jezeru': 'Lakeside Straight',
    'Esa ob jezeru': 'Lakeside Esses',
    'Lasnica ob jezeru': 'Lakeside Hairpin',
  };
  (g.LangProge = g.LangProge || {})['yahuarcocha'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
