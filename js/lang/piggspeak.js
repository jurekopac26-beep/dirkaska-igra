/* Piggs Peak, Esvatini: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Bulembu': 'Bulembu', 'Spust skozi borovce': 'Down through the Pines', 'Opekarna': 'Brickyard', 'Nasad evkaliptov': 'Eucalyptus Stand', 'Zaselek': 'Hamlet', 'Most čez Nkhomazano': 'Nkhomazana Bridge', 'Vzpon': 'The Climb', 'Skoraj lasnica': 'Near-hairpin', 'Proti Piggs Peaku': 'Toward Piggs Peak', 'Do Piggs Peaka': 'To Piggs Peak',   // (Piggs Peak: the HUD, the results of an escape)
  };
  (g.LangProge = g.LangProge || {})['piggspeak'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
