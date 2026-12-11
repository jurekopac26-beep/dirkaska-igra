/* Savusavu, Fidži: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Planota pri letališču': 'Airfield Plateau', 'Sleme': 'Ridge', 'Nad zalivom Savusavu': 'Above Savusavu Bay', 'Do Savusavuja': 'To Savusavu',   // (Savusavu: the HUD, the results of an escape; the heights by the rules of Lang.place)
    'Mlaka ob cesti': 'Roadside Pond', 'Spust k zalivu': 'Down to the Bay', 'Mangrove pri otoku Nawi': 'Mangroves by Nawi Island', 'Glavna cesta': 'Main Road', 'Obala zaliva': 'Bay Shore', 'Ovinki v gozdu': 'Forest Bends', 'Ovinek v mestu': 'Town Corner', 'Potok pod cesto': 'Stream Under the Road', 'Naselje na planoti': 'Plateau Settlement', 'Ribniki ob cesti': 'Roadside Ponds',   // (added on main while this branch moved the names)
  };
  (g.LangProge = g.LangProge || {})['savusavu'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
