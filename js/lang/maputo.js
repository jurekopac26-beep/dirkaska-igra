/* Maputo, Mozambik: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Levi pregib na ravnini': 'Left Kink on the Straight', 'Levi proti jugu': 'Left to the South', 'Ravnina proti jugozahodu': 'Straight to the South-West', 'Desni ob hišah': 'Right by the Houses', 'Levi na zahodni strani': 'Left on the West Side', 'Desno-levi es': 'Right-Left Esses', 'Ravnina proti lasnici': 'Straight to the Hairpin', 'Desni na ciljno ravnino': 'Right onto the Main Straight',   // (Maputo: the HUD)
  };
  (g.LangProge = g.LangProge || {})['maputo'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
