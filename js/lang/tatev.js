/* Tatev, Armenija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ruševine nad sotesko': 'Ruins above the Gorge', 'Hudičev most': 'Devil\'s Bridge', 'Reka Vorotan': 'Vorotan River', 'Topli izvir': 'Warm Spring', 'Studenec': 'Fountain', 'Zadnja serpentina': 'Last Hairpin', 'Do Tateva': 'To Tatev',   // (Tatev: the HUD, the results of an escape; Serpentina N and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['tatev'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
