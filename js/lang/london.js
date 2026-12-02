/* London, Anglija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Trafalgarski trg': 'Trafalgar Square', 'Proti reki': 'Down to the River', 'Nabrežje Temze': 'Thames Embankment', 'Westminstrski most': 'Westminster Bridge',
    'Urni stolp': 'Clock Tower', 'Parlamentarni trg': 'Parliament Square',   // (London: Whitehall stays as it is)
  };
  (g.LangProge = g.LangProge || {})['london'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
