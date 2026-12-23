/* Portobelo, Panama: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Nad zalivom': 'Above the Bay', 'Staro mesto': 'The Old Town', 'Most čez potok': 'The Stream Bridge', 'Vzhodni breg': 'The East Shore', 'Proti La Guairi': 'Toward La Guaira',   // (Portobelo: the HUD, the results of an escape; 'Ob zalivu' and 'Trdnjava' above)
    'Ravnina ob vodi': 'The Waterside Straight', 'Gozdni ovinki': 'The Forest Bends', 'Ovinek pod trdnjavo': 'The Bend under the Fort', 'Carinarnica': 'The Customs House', 'Šola': 'The School', 'Ruševine': 'The Ruins', 'Dolina Cascajala': 'The Cascajal Valley', 'Desni ovinek': 'The Right-Hander',   // (Portobelo: the HUD, more places)
  };
  (g.LangProge = g.LangProge || {})['portobelo'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
