/* Envalira, Andora: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Levi lok': 'Left Sweep', 'Druga lasnica': 'Second Hairpin',   // (Envalira: the HUD; Prva lasnica, S-zavoji, Ciljna ravnina in js/lang.js)
  };
  (g.LangProge = g.LangProge || {})['envalira'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
