/* Isalo, Madagaskar: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Planota Isalo': 'Isalo Plateau', 'Pod skalami': 'Under the Rocks', 'Kolovoz': 'The Dirt Track', 'Zadnji zavoji': 'The Last Bends', 'Griči na zahodu': 'Hills to the West', 'Skalni stolpi': 'Sandstone Towers', 'Pašniki': 'The Grazing Land', 'Dolinica': 'The Dip', 'Vrh klanca': 'Top of the Rise', 'Pogorišča': 'The Burnt Grass', 'Palme na ravnini': 'Palms on the Plain', 'Kraljica Isala': 'Queen of Isalo', 'Pogled na masiv': 'View of the Massif', 'Meja narodnega parka': 'Edge of the National Park', 'Masiv Isalo': 'Isalo Massif', 'Do ravnine': 'To the plain',   // (Isalo: the HUD, the results of an escape)
  };
  t['Dolgi levi zavoj'] = 'The Long Left-Hander';   // (860 m: the road is on the flat grass there, not under the rocks)
  (g.LangProge = g.LangProge || {})['isalo'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
