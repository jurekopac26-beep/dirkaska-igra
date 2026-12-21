/* Medeu, Kazahstan: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Pod gondolo': 'Under the Gondola', 'Gobe': 'Mushroom Shelters', 'Narodni park Ile-Alatau': 'Ile-Alatau National Park', 'Prelivi jezu': 'Dam Spillways', 'Potok Tasbulak': 'Tasbulak Stream', 'Brv Žumbakžol': 'Zhumbakzhol Boardwalk', 'Jez Medeu': 'Medeu Dam', 'Čelo jezu': 'Dam Face', 'Za jezom': 'Behind the Dam', 'Soteska Gorelnik': 'Gorelnik Gorge', 'Most čez Kiši Almati': 'Kishi Almaty Bridge', 'Soteska Kiši Almati': 'Kishi Almaty Gorge', 'Po soteski': 'Up the gorge',   // (Medeu: the HUD, the results of an escape; Serpentina N, Razgledišče and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['medeu'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
