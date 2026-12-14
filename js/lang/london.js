/* London, Anglija: the English of its words on the HUD (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Trafalgarski trg': 'Trafalgar Square', 'Severna terasa': 'North Terrace', 'Proti reki': 'Down to the River', 'Nabrežje Temze': 'Thames Embankment',
    'Za nabrežjem': 'Behind the Embankment', 'Westminstrski most': 'Westminster Bridge', 'Ostri obrat': 'Bridge Hairpin', 'Ob reki': 'Along the River',
    'Lambethski most': 'Lambeth Bridge', 'Urni stolp': 'Clock Tower', 'Parlamentarni trg': 'Parliament Square',   // (London: Whitehall, Strand, Aldwych, Millbank stay as they are)
  };
  (g.LangProge = g.LangProge || {})['london'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
