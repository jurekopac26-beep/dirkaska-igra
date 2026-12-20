/* Spa, Belgija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Boksi ob spustu': 'Pits on the Descent', 'Tribune nad Raidillonom': 'Grandstands above Raidillon', 'Gozd ob Kemmlu': 'Kemmel Forest', 'Gozd pred Pouhonom': 'Forest before Pouhon', 'Boksi': 'Pits',
  };
  (g.LangProge = g.LangProge || {})['spa'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
