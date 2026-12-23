/* Gudauri, Gruzija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Razgled na dolino Aragvija': 'Aragvi Valley View', 'Pred plazovno galerijo': 'Before the Avalanche Gallery', 'Do galerije': 'To the gallery', 'Avtobusno postajališče': 'Bus Stop', 'Pod daljnovodom': 'Under the Power Line', 'Parkirišče': 'Car Park', 'Odcep k penzionom': 'Guesthouse Turning', 'Odcep skozi vas': 'Village Lane',   // (Gudauri: the HUD, the results of an escape)
  };
  (g.LangProge = g.LangProge || {})['gudauri'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
