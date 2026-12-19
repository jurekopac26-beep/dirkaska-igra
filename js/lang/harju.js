/* Harju, Finska: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Prva lasnica': 'First Hairpin', 'Stopnice na pobočju': 'Hillside Steps', 'Zavoj na makadam': 'Gravel Turn', 'Stari bor': 'Old Pine', 'Vrh Harju': 'Harju Summit', 'Obračališče': 'Turning Loop', 'Leteči cilj': 'Flying Finish',   // (Harju: the places named after people get plain names)
  };
  (g.LangProge = g.LangProge || {})['harju'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
