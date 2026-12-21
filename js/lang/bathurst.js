/* Bathurst, Avstralija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Kamp ob vzponu': 'Campground by the Climb', 'Kamp ob potoku': 'Creek Campground',
    'Vinograd ob klancu': 'Hillside Vineyard', 'Lesena brv': 'Wooden Footbridge', 'Vodni rezervoar': 'Water Reservoir', 'Kamp na pobočju': 'Hillside Campground', 'Sadovnjak': 'Orchard',   // (Bathurst: the HUD)
  };
  (g.LangProge = g.LangProge || {})['bathurst'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
