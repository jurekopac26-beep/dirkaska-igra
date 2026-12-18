/* Cromwell, Nova Zelandija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Jugovzhodna zanka': 'South-east Loop',
    'Levi proti mostu': 'Left to the Bridge',
    'Zanka ob kartingu': 'Karting Loop',
    'Desni pred lasnico': 'Right before the Hairpin',
    'Ovinki proti mostu': 'Bends to the Bridge',
    'Levi-desni pred mostom': 'Left-right before the Bridge',
    'Most': 'The Bridge',
    'Severni levi': 'North Left',
    'Ob ribniku': 'By the Pond',
  };
  (g.LangProge = g.LangProge || {})['cromwell'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
