/* Koror, Palau: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Most čez kanal': 'Channel Bridge', 'Nasipi ob laguni': 'Lagoon Causeways', 'Gozdnati grič': 'Wooded Hill', 'Do Kororja': 'To Koror', 'Otoček z gozdom': 'Wooded Islet', 'Mangrove v plitvini': 'Mangrove Shallows', 'Levi ob laguni': 'Lagoon Left', 'Zgornji desni': 'Upper Right',   // (Koror: the HUD, the results of an escape)
  };
  (g.LangProge = g.LangProge || {})['koror'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
