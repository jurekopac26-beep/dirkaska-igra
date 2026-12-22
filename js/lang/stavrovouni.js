/* Stavrovouni, Ciper: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Golo pobočje': 'Bare Slope', 'Pod samostanom': 'Below the Monastery', 'Štiri serpentine': 'Four Hairpins',   // (Stavrovouni: the HUD, the flyover; Serpentina N and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['stavrovouni'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
