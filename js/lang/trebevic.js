/* Trebević, Bosna in Hercegovina: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Bukov gozd': 'Beech Forest', 'Lasnice': 'Hairpins', 'Stara bob steza': 'Old Bobsleigh Track', 'Mimo Draguljca': 'Past Draguljac',   // (Trebević: the HUD, the results of an escape; Dolovi, Vidikovac and Draguljac the same in English)
  };
  (g.LangProge = g.LangProge || {})['trebevic'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
