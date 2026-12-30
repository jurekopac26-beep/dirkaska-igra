/* Biķernieki, Latvija: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Desni pregib': 'Right Kink', 'Levi za lasnico': 'Left after the Hairpin', 'Vzpon skozi gozd': 'Climb through the Woods', 'Desni v gozdu': 'Right in the Woods',
    'Spust k jezeru': 'Down to the Lake', 'Jezero Linezers': 'Lake Linezers', 'Peščene sipine': 'Sand Dunes', 'Spust s sipin': 'Down off the Dunes', 'Levi ob jezeru': 'Lakeside Left', 'Klanec od jezera': 'Climb from the Lake', 'Zahodni ovinek': 'West Corner', 'Gozdna ravnina': 'Forest Straight',
    'Severni ovinek': 'North Corner', 'Desni na klancu': 'Right on the Climb', 'Levi na vrhu': 'Left over the Top', 'Spust': 'The Drop', 'Desni pred ravnino': 'Right before the Straight',
    'Levi na ravnino': 'Left onto the Straight',   // (Biķernieki: its corners by plain descriptions, the lake Linezers and the woods by them)
  };
  (g.LangProge = g.LangProge || {})['bikernieki'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
