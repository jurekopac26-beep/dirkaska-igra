/* El Jem, Tunizija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Proti amfiteatru': 'To the Amphitheatre', 'Amfiteater': 'The Amphitheatre', 'Za areno': 'Behind the Arena', 'Skozi mesto': 'Through the Town', 'Severni izhod': 'North Way Out', 'Do severnega roba mesta': 'To the north edge of the town',   // (El Jem)
    'Ravnina proti obokom': 'Plain to the Arches', 'Zid arheološkega območja': 'Old Site Wall', 'Ostri levi za areno': 'Tight Left Behind the Arena', 'Levi v mesto': 'Left into Town', 'Glavno križišče': 'Main Crossroads', 'Trg ob areni': 'Square by the Arena', 'Park ob trgu': 'Park by the Square', 'Bele hiše na desni': 'White Houses on the Right', 'Redkejše hiše': 'Thinner Houses', 'Rahel vzpon': 'Gentle Rise',   // (El Jem: the HUD)
  };
  (g.LangProge = g.LangProge || {})['eljem'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
