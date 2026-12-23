/* Houli, Tajvan: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Prvi desni': 'First Right',
    'Levi pred lasnico': 'Left before the Hairpin',
    'Jugozahodna lasnica': 'South-west Hairpin',
    'Levi ob kartingu': 'Karting Left',
    'Severni esi': 'North Esses',
    'Šikana pri hotelih': 'Hotel Chicane',
    'Vzhodni levi': 'East Left',
    'Notranji esi': 'Infield Esses',
  };
  (g.LangProge = g.LangProge || {})['houli'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
