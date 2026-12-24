/* Gako, Ruanda: the English of its words on the HUD (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Ob jezeru Rumira': 'Along Lake Rumira', 'Breg jezera': 'The Lake Shore', 'Vzpon': 'The Climb', 'Esa na slemenu': 'Esses on the Ridge', 'Razgled na Rumiro': 'Rumira View', 'Na sleme': 'To the ridge',
    'Desni na slemenu': 'Right on the Ridge', 'Spust z grebena': 'Down off the Ridge', 'Spet pod daljnovodom': 'Under the Line Again', 'Levi na križišču': 'Left at the Junction', 'Severni zaliv': 'The Northern Bay', 'Do zaliva': 'To the bay'
  };
  (g.LangProge = g.LangProge || {})['gako'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
