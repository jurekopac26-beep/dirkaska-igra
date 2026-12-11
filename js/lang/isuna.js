/* Isuna, Butan: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ob reki': 'By the River', 'Dolina': 'The Valley', 'Verižni most': 'Chain Bridge', 'Proti Paru': 'Towards Paro',   // (Isuna: the HUD, the results of an escape)
    'Svetišče nad mostom': 'Temple above the Bridge', 'Terase': 'Terraces', 'Vas': 'The Village', 'Pod gozdom': 'Under the Forest', 'Zastave ob cesti': 'Flags by the Road', 'Cesta na pobočje': 'Road up the Slope', 'Parkirišče ob mostu': 'Bridge Car Park', 'Kmetije': 'The Farms', 'Njive ob cesti': 'Fields by the Road', 'Hiše ob cesti': 'Houses by the Road', 'Ovinek ob reki': 'River Bend', 'Čorten': 'Chorten', 'Isuna': 'Isuna', 'Zadnje hiše': 'Last Houses', 'Pred mostom': 'Before the Bridge',   // (Isuna: the HUD)
  };
  (g.LangProge = g.LangProge || {})['isuna'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
