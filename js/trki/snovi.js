/* Trki C2 (#1627, načrt 23. 12. 2026): odziv ograje po snovi. Naložena je pred js/core.js (index.html), zato jo jedro vidi v brskalniku
   in v Node testih (tests/lib/core.js prebere vse skripte strani do vključno js/core.js); stran brez te datoteke (maketa-delov) dobi
   povsod beton (jedro: SNOV, varovalka typeof). Velja samo v načinu trkov »Realistična« (Core krOn) in samo za udarec v stransko ograjo
   same ceste (Core wallR); naslon na ograjo, drugi načini trkov in vožnja brez dotika ostanejo do zadnje števke enaki
   (tests/brez-dotika.test.js, tools/trki/brez-dotika.mjs --proti <ref>, tests/snovi.test.js; meritve: tools/trki/snovi.js).

   Kaj je na črti ograje, pove Track.snov(q, stran) iz js/data/ograje.js: 0 jeklo, 1 beton ali kamen, 2 gume, 3 bale, 4 les.
   Beton je mera: zanj jedro vzame svoj KC.wall nespremenjen (isti objekt), zato je trk v beton bit za bitom tak kot prej. Druge snovi
   dobijo kopijo KC.wall s spodnjimi številkami:
     e0, e1  odboj pravokotno na ograjo pri počasnem in pri hitrem udarcu (KC.wall: 0,36 in 0,05)
     mu      največji delež sunka vzdolž ograje (trenje in zatikanje skupaj; KC.wall: 0,35)
     face    globina, do katere ograja nosi čelo avta, v metrih na m/s hitrosti vanjo (KC.wall: 0,06), največ cr1 (KC.wall: 0,5 m): mehka
             ograja nosi avto po večji širini, zato ga manj zavrti
     eC      delež odboja, ki ga strm udarec z nosom izgubi v pločevini, polno od 28 m/s, pod 4,5 m/s nič (K1589, K1628; KC.wall: 0,2;
             jeklo 0,6; gume 0, njihov odboj je v e1 že iz virov): odbojna hitrost ostane 3–7 km/h pri 50 in 3–10 km/h pri 100 km/h
     sk      množitelj škode udarca (beton 1)

   Številke (docs/trki-realizem.md, »Resnični trki (odprti viri)«); kar ni neposredno iz vira, je označeno OCENA:
   - gume: odboj 0,1–0,2 pri pravokotnem udarcu 60–80 km/h (FIA 8861-2000, FIA 3501-2017, SAE 983061) -> e1 0,15. Avto se ustavi na
     1–2,5 m in pogosto obtiči -> face 0,15, cr1 2,0 (ustavitev v globino po istih virih), mu 0,9 (OCENA: gume avto primejo, podatka o
     trenju ob stenah iz gum v virih ni). Pojemek 9–25 g proti ~29 g ob togem zidu pri 56 km/h (NHTSA, 18th ESV) -> sk 0,55 (OCENA:
     razmerje sredine razpona 17 g in 29 g, zaokroženo; škode po snovi viri ne dajejo).
   - jeklo (varnostna ograja): trenje karoserije ob jeklu 0,2–0,4, upogib 0,6–1,2 m, pri 20–25° in 100 km/h ostane 45–70 % hitrosti,
     izhodni kot 5–20° (številke v dokumentu so navedene iz spomina: OCENA) -> mu 0,6 (OCENA: trenje in zatikanje ob stebričke, uglašeno
     na delež hitrosti, ki ostane: izmerjeno 71 % pri 20° in 63 % pri 25°), e1 0,12 (OCENA: trak se vrne), face 0,10, cr1 1,0 (upogib),
     sk 0,8 (OCENA: ograja se vda, pojemek manjši kot ob betonu). Izhodni kot ostane okoli 1° (pod razponom): večji odboj ga ne poveča,
     poslabša pa udarec pri 45° in 90°; odprto.
   - bale kot gume, les kot jeklo (OGRAJE_DATA.kot): OCENA (virov ni); tako je potrdil uporabnik 23. 12. 2026
     (kartica trki-c-bale, #1627). */
var TRKI_SNOVI = (function () {
  var KOT = [0, 1, 2, 2, 0];   // (kot katera snov se odzove: bale kot gume, les kot jeklo; velja OGRAJE_DATA.kot, če je naložen)
  var TABELA = {
    0: { ime: 'jeklo', e0: 0.36, e1: 0.12, eC: 0.6, mu: 0.6, face: 0.10, cr1: 1.0, sk: 0.8 },
    2: { ime: 'gume', e0: 0.36, e1: 0.15, eC: 0, mu: 0.9, face: 0.15, cr1: 2.0, sk: 0.55 }
  };
  var _W = null, _o = {};   // (kopije KC.wall po snovi; nove, če jedro zamenja svoj KC.wall)
  function vrsta(sn) {
    var K = typeof OGRAJE_DATA !== 'undefined' && OGRAJE_DATA && OGRAJE_DATA.kot ? OGRAJE_DATA.kot : KOT, k = K[sn];
    return k === 0 || k === 2 ? k : 1;   // (beton, kamen in vse neznano: beton)
  }
  function odziv(sn, W) {   // -> številke udarca v ograjo iz snovi sn: W sam (beton) ali njegova kopija s številkami snovi
    var k = vrsta(sn), T = TABELA[k]; if (!T) return W;
    if (_W !== W) { _W = W; _o = {}; }
    return _o[k] || (_o[k] = Object.assign({}, W, { e0: T.e0, e1: T.e1, eC: T.eC == null ? W.eC : T.eC, mu: T.mu, face: T.face, cr1: T.cr1 }));
  }
  function skoda(sn) { var T = TABELA[vrsta(sn)]; return T ? T.sk : 1; }   // -> množitelj škode udarca
  return { tabela: TABELA, kot: KOT, vrsta: vrsta, odziv: odziv, skoda: skoda };
})();
