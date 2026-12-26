/* Kildare, Irska: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Desni na makadamu': 'Gravel Right', 'Južna ravnina': 'South Straight', 'Ostri desni': 'Sharp Right', 'Levi na makadam': 'Left onto the Gravel', 'Makadamska ravnina': 'Gravel Straight', 'Brv čez progo': 'Footbridge', 'Tribuna': 'Grandstand', 'Garaže boksov': 'Pit Garages', 'Stolp ob ciljni črti': 'Finish Line Tower',   // (Kildare: its corners by plain descriptions, the gravel among them, and what stands by the road)
  };
  (g.LangProge = g.LangProge || {})['kildare'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
