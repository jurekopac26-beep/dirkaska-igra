/* Lahıc, Azerbajdžan: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Most čez Girdimançay': 'Girdimançay Bridge', 'Oster levi': 'Sharp Left', 'Oster desni': 'Sharp Right', 'Razgledna ploščad': 'Observation Deck',   // (Lahıc: the HUD; Namazgah and Lahıc stay as they are, Razgledišče and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['lahic'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
