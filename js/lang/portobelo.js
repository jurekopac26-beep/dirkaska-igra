/* Portobelo, Panama: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Nad zalivom': 'Above the Bay', 'Staro mesto': 'The Old Town', 'Most čez potok': 'The Stream Bridge', 'Vzhodni breg': 'The East Shore', 'Do vzhodnega brega': 'To the east shore',   // (Portobelo: the HUD, the results of an escape; 'Ob zalivu' and 'Trdnjava' above)
  };
  (g.LangProge = g.LangProge || {})['portobelo'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
