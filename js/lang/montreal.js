/* Montréal, Kanada: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'veslaški kanal': 'rowing basin', 'paviljoni': 'pavilions', 'plaža': 'beach', 'močvirje': 'marsh', 'kanadski paviljon': 'Canadian pavilion', 'reka sv. Lovrenca': 'St. Lawrence River', 'most med otokoma': 'bridge between the islands', 'laguna': 'lagoon',   // (Montréal)
  };
  (g.LangProge = g.LangProge || {})['montreal'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
