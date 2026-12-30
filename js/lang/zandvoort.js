/* Zandvoort, Nizozemska: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Lasnica na koncu ravnine': 'Hairpin at the End of the Straight', 'Desni za boksi': 'Right behind the Pits', 'Nagnjeni levi': 'Banked Left', 'Greben sipine': 'Dune Crest',
    'Hitra esa': 'Fast Esses', 'Desni v dolino': 'Right into the Valley', 'Desni ob ribniku': 'Pond Right', 'Levi okoli sipine': 'Left round the Dune',
    'Desni pred zadnjim': 'Right before the Last', 'Nagnjeni zadnji ovinek': 'Banked Final Corner',   // (Zandvoort: its corners by plain descriptions, the dunes and the ponds by them)
    'Igrišče za golf': 'Golf Course', 'Stolp v sipinah': 'Mast in the Dunes',   // (Zandvoort: the golf course and the mast in the dunes)
  };
  (g.LangProge = g.LangProge || {})['zandvoort'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
