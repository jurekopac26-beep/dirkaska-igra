/* El Jem, Tunizija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Proti amfiteatru': 'To the Amphitheatre', 'Amfiteater': 'The Amphitheatre', 'Za areno': 'Behind the Arena', 'Skozi mesto': 'Through the Town', 'Severni izhod': 'North Way Out', 'Do severnega roba mesta': 'To the north edge of the town',   // (El Jem)
  };
  (g.LangProge = g.LangProge || {})['eljem'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
