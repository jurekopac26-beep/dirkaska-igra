/* Mã Pí Lèng, Vietnam: the English of its words on the HUD and of its escape (Lang.tr, Lang.place). Loads before js/lang.js (index.html). */
(function (g) {
  const t = {
    'Planota Đồng Văn': 'Đồng Văn Plateau', 'Kamnite terase': 'Stone Terraces', 'Kanjon Nho Quế': 'Nho Quế Canyon', 'Steza nad prepadom': 'Cliff Path', 'Razgledišče nad Nho Quếjem': 'Nho Quế Viewpoint',   // (Mã Pí Lèng: the HUD)
    'Do prelaza Mã Pí Lèng': 'To the Mã Pí Lèng pass',   // (Mã Pí Lèng: the results of an escape; Spomenik, Serpentina N and the heights by the rules of Lang.place)
  };
  (g.LangProge = g.LangProge || {})['mapileng'] = t;
  if (typeof module !== 'undefined' && module.exports) module.exports = t;
})(typeof window !== 'undefined' ? window : globalThis);
