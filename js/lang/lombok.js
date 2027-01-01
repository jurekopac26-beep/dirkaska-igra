/* Lombok, Indonezija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Desni na koncu ravnine': 'Right at the End of the Straight', 'Desni pred esom': 'Right before the Esses', 'Desni pod hribom': 'Right under the Hill', 'Desni proti zahodu': 'Right to the West',
    'Levi ob tribunah': 'Left by the Grandstands', 'Ravnina proti morju': 'Straight to the Sea', 'Desni ob morju': 'Right by the Sea', 'Desni pod gričem': 'Right under the Knoll',
    'Levi na sever': 'Left to the North', 'Levi proti zahodu': 'Left to the West', 'Desni na zahodni strani': 'Right on the West Side', 'Zadnji levi': 'Last Left',   // (Lombok: its corners by plain descriptions, the sea, the hills and the compass)
  };
  (g.LangProge = g.LangProge || {})['lombok'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
