/* Vaoala, Samoa: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Gozd nad Vaoalo': 'Forest above Vaoala', 'Stojnice s sadjem': 'Fruit stalls', 'Igrišče v Vaoali': 'Vaoala court', 'Do odcepa za Malololelei': 'To the Malololelei turn-off', 'Gozd nad Tiapapato': 'Forest above Tiapapata', 'Odcep za Malololelei': 'Malololelei turn-off',   // (Vaoala: the HUD, the results of an escape; Letava, Vaoala and Tiapapata stay as they are, the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['vaoala'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
