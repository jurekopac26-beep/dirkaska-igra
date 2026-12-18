/* Elektrėnai, Litva: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Dvojni zavoj': 'Double Bend', 'Lasnica v borih': 'Hairpin in the Pines', 'Potok Vuolasta': 'Vuolasta Stream', 'Severni zavoj': 'North Hairpin', 'Potok V-2': 'V-2 Stream', 'Mazūranka': 'Mazūranka', 'Bebrynė': 'Bebrynė', 'V gozd': 'Into the forest',   // (Elektrėnai: the HUD, the results of an escape)
  };
  (g.LangProge = g.LangProge || {})['elektrenai'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
