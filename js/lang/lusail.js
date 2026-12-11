/* Lusail, Katar: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Levi proti severu': 'Left Heading North', 'Desni proti jugu': 'Right Heading South', 'Levi pregib': 'Left Kink',
    'Tretji hitri desni': 'Third Fast Right', 'Levi pred zadnjim': 'Left before the Last',   // (Lusail: its corners by plain descriptions, the compass and their order; Hitri desni pregib and Zadnji desni with Sakhir)
  };
  (g.LangProge = g.LangProge || {})['lusail'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
