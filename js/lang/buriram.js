/* Buriram, Tajska: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Hitri levi pregib': 'Fast Left Kink', 'Ravnina proti jugu': 'South Straight', 'Levi pred ribnikom': 'Left before the Pond',
    'Ostri levi': 'Tight Left', 'Levi ob ribniku': 'Pond Left', 'Desni proti severu': 'Right Heading North', 'Desni ob mokrišču': 'Wetland Right', 'Levi na vzhodu': 'East Left',   // (Buriram: its corners by plain descriptions, the pond and the wetland by them)
  };
  (g.LangProge = g.LangProge || {})['buriram'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
