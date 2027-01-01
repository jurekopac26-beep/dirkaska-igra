/* Luanda, Angola: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Zaliv Praia do Bispo': 'Praia do Bispo Bay', 'Pod gričem': 'Under the Hill', 'Obroč pod gričem': 'Round the Hill', 'Trdnjava': 'Fortress', 'Ob zalivu': 'Along the Bay', 'Marginal': 'Marginal', 'Do konca zaliva': 'To the end of the bay',   // (Luanda: the HUD, the results of an escape)
    'Zaliv Samba': 'Samba Bay', 'Praça da República': 'Praça da República', 'Chicala': 'Chicala',   // (Luanda: the HUD)
  };
  (g.LangProge = g.LangProge || {})['luanda'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
