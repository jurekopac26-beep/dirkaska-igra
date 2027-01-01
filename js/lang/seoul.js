/* Seul, Južna Koreja: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Borov gozd': 'Pine Wood', 'Mestno obzidje': 'City Wall', 'Pod stolpom': 'Below the Tower', 'V mesto': 'Into the City',   // (Seoul: the HUD, the results of an escape; Razgledišče and Dvojni desni are in the dictionary already, Namsan and Huam-dong stay as they are)
    'Južno pobočje': 'South Slope', 'Parkirišče avtobusov': 'Bus Park', 'Zahodno pobočje': 'West Slope', 'Semafor': 'Traffic Lights', 'Nad predorom': 'Above the Tunnel', 'Zavetje': 'Shelter',   // (Seoul: the HUD)
  };
  (g.LangProge = g.LangProge || {})['seoul'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
