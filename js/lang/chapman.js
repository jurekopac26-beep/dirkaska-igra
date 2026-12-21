/* chapman: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Tabla o trdnjavi': 'Fort History Board', 'Parkirišče nad zalivom': 'Car Park above the Bay', 'Mize pod pečino': 'Tables under the Cliff', 'Izogibališče s klopmi': 'Lay-by with Benches', 'Izogibališče pod goro': 'Lay-by under the Mountain', 'Počivališče nad morjem': 'Picnic Spot above the Sea', 'Zadnje počivališče': 'Last Picnic Spot',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['chapman'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
