/* Matebeng, Lesoto: the English of its words on the HUD (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Khoiting Likotase': 'Khoiting Likotase', 'Spodnje serpentine': 'Lower Hairpins', 'Brod Matebenga': 'Matebeng Crossing', 'Zahodni serpentini': 'Western Hairpins', 'Lekhalo la Matebeng': 'Matebeng Saddle', 'Vzhodni serpentini': 'Eastern Hairpins'
  };
  (g.LangProge = g.LangProge || {})['matebeng'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
