/* Sepang, Malezija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Zapirajoči se desni': 'Tightening Right', 'Leva lasnica': 'Left Hairpin', 'Hitri desni v dolini': 'Fast Right in the Dip', 'Vzpon iz doline': 'Climb out of the Dip',
    'Ostri desni na vrhu': 'Sharp Right at the Top', 'Spust proti lasnici': 'Drop to the Hairpin', 'Lasnica na dnu': 'Hairpin at the Bottom', 'Desni v klanec': 'Right up the Hill',
    'Desni na vrhu hriba': 'Right on the Crest', 'Levi navzdol': 'Left Downhill',   // (Sepang: its corners by plain descriptions, the dips and the crests by them)
  };
  (g.LangProge = g.LangProge || {})['sepang'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
