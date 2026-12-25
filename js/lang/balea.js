/* Bâlea, Romunija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Valea Bâlii': 'Bâlea Valley', 'Lacul Bâlea': 'Bâlea Lake', 'Do jezera': 'To the lake', 'Căldarea Văiugii': 'Văiuga Cirque', 'Piscul Bâlii': 'Bâlea Peak', 'Pârâul Bâlea': 'Bâlea Stream', 'Râul Bâlea': 'Bâlea River',
    'Șaua Caprei': 'Capra Saddle', 'Șaua Netedu': 'Netedu Saddle', 'Panoramă Transfăgărășan': 'Transfăgărășan Panorama', 'Fereastra Bâlei': 'Bâlea Window',   // (Bâlea: the HUD, the results of an escape; Serpentina N and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['balea'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
