/* Štajerska, Avstrija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ribnik ob potoku': 'Pond by the Stream', 'Rob smrekovega gozda': 'Spruce Forest Edge', 'Podvoz': 'Underpass', 'Gozd na pobočju': 'Hillside Forest',   // (Štajerska: the places beside the road, OSM)
  };
  (g.LangProge = g.LangProge || {})['rbring'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
