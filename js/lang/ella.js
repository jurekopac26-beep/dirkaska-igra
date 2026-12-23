/* Ella, Šrilanka: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Do Elle': 'To Ella',   // (Ella: the results of an escape; Ella Rock and Pattiyakumbura stay as they are, Serpentina N and the heights by the rules of Lang.place)
    'Gozd Meegollegama': 'Meegollegama Forest', 'Stojnica ob cesti': 'Roadside Stall', 'Polja v soteski': 'Fields in the Gap', 'Svetišče ob cesti': 'Roadside Shrine', 'Serpentine pod Ello': 'Hairpins below Ella',   // (Ella: the HUD and the flyover; Razgledišče and Most čez potok are shared)
  };
  (g.LangProge = g.LangProge || {})['ella'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
