/* Tatev, Armenija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ruševine nad sotesko': 'Ruins above the Gorge', 'Ruševine Cakuta': 'Tsakut Ruins', 'Grapa': 'The Gully', 'Drevored': 'Tree Row', 'Hudičev most': 'Devil\'s Bridge', 'Reka Vorotan': 'Vorotan River', 'Topli izvir': 'Warm Spring', 'Studenec': 'Fountain', 'Zadnja serpentina': 'Last Hairpin', 'Grapi': 'The Gullies', 'Melišče': 'Scree Slope', 'Melišča': 'Screes', 'Jama pod mostom': 'Cave under the Bridge', 'Do Tateva': 'To Tatev',   // (Tatev: the HUD, the results of an escape; Serpentina N and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['tatev'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
