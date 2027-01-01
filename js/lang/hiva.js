/* Hiva, Uzbekistan: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Zahodna vrata': 'West Gate', 'Ob obzidju': 'Along the Walls', 'Severna vrata': 'North Gate', 'Zunanje mesto': 'Outer Town', 'Vzhodna vrata': 'East Gate', 'Pod minaretom': 'Under the Minaret', 'Južna vrata': 'South Gate', 'Ob južnem obzidju': 'Along the South Wall', 'Obzidje': 'City Walls',   // (Hiva: the HUD)
    'Park s spomenikom': 'Park with a Memorial', 'Stara medresa': 'Old Madrasa', 'Karavanseraj': 'Caravanserai', 'Severovzhodni stolpi': 'North-East Towers', 'Ob šoli': 'By the School', 'Ob vzhodnem obzidju': 'Along the East Wall', 'Otroško igrišče': 'Playground',   // (Hiva: the HUD)
  };
  (g.LangProge = g.LangProge || {})['hiva'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
