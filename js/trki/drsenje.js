/* Trki C4 (#1627, načrt 23. 12. 2026): trenje pri trajnem dotiku ograje (klicno mesto touch v wallCollide, veja naslona). Naložena je
   pred js/core.js (index.html), zato jo jedro vidi v brskalniku in v Node testih (tests/lib/core.js prebere vse skripte strani do
   vključno js/core.js); stran brez te datoteke dobi naslon kot prej (jedro: OGDRS, varovalka typeof). Velja samo v načinu trkov
   »Realistična« (Core krOn) in samo za naslon na ograjo (počasen dotik, pod KC.wall.v0 pravokotno nanjo); udarec (Core wallR,
   js/trki/snovi.js), drugi načini trkov in vožnja brez dotika ostanejo do zadnje števke enaki (tests/brez-dotika.test.js,
   tools/trki/brez-dotika.mjs --proti <ref>, tests/drsenje.test.js; meritve: tools/trki/drsenje.js).

   Kako: naslon je sunek J pravokotno na ograjo (kolikor avto v tem koraku pritiska nanjo) in sunek vzdolž nje, največ mu·J (Coulomb):
   zaviranje je torej mu × pritisk, brez pritiska ga ni. Jedro je imelo za vse ograje mu 0,25 (CSK.wallMu). Tu je mu po snovi in raste
   s trajanjem dotika: ob prvem dotiku je tak kot prej (mu0, brez skoka hitrosti), po T_POLNO sekundah neprekinjenega drsenja doseže
   vrednost snovi. Stanje (c.ogrT: sekunde dotika) je v konstruktorju avta 0 in teče samo ob naslonu v Realistični. Dotik, ki
   za korak ali dva popusti (avto ob ograji poskakuje, odstopanje 27), šteje kot isti: stanje se prazni s hitrostjo T_POLNO / T_PUSTI.
   Sunek vzdolž ograje hitrosti dotikališča nikoli ne obrne (jedro: Jt = −vtan / …, nato meja ±mu·J), zato se avto od ograje odlepi
   takoj, ko pritiska ni več. Čas teče v sekundah (dt koraka avta; oddaljenemu tekmecu v velikem polju čas, ki ga njegov korak pokrije),
   zato je pri 60 in 120 korakih na sekundo enako.

   Speljevanje (pregled #2171): avto, ki stoji z nosom pod kotom v ograji, pritiska nanjo s stransko silo gum; trenje snovi krat ta
   pritisk je bilo večje od pogona, zato je avto s polnim plinom skoraj obstal (20°, iz mirovanja, 10 s: brez modula 218 m, jeklo 90 m,
   beton 11 m, gume 3 m). Zato trenje raste še s hitrostjo drsenja dotikališča vzdolž ograje: pod V_NIC m/s je tako kot v jedru (mu0),
   od V_POLNO m/s naprej polno po snovi, vmes gladka stopnica (zvezno, brez skoka). Avto iz mirovanja zato odpelje skoraj tako kot brez
   modula (isti primer: 217, 216 in 215 m), pri hitrosti pa ograja zavira kot prej (ravnina pri 60 in 150 km/h ter ovinki R 30–100 m
   so do prikazane decimalke enaki). Meji sta OCENA (izbrani z meritvijo: tools/trki/drsenje.js --del speljevanje; nižji par 2/6 m/s
   speljevanje še opazno zavre, višji 8/16 m/s že spremeni drsenje pri 60 km/h). Ostane: avto, ki s 15–60 km/h
   zapelje pod 30° v gume, se kljub polnemu plinu močno upočasni, v obeh fizikah, in nato spelje (pot po 4 s, C3 brez tega modula -> z
   njim: klasična 15 km/h 40,0 -> 1,9 m, nova 30 km/h 67,3 -> 2,7 m, nova 60 km/h 112,4 -> 21,9 m; po 10 s 121–210 km/h; pregled #2171).

   Poskakovanje (odstopanje 27): avto, ki že drsi ob ograji, se nanjo nasloni tudi pri do K_PRAG-krat hitrejšem pritisku (prag
   KC.wall.v0 × prag(c)); prej je vsak tak sunek veljal za nov udarec z odbojem, ki je avto od ograje odbil in trenje preskočil.
   Ob prvem dotiku je prag tak kot prej.

   Zasuk ob jeklu (Trki M4, odstopanje 4): vogal, ki se nasloni na ograjo, je avtu dal samo CSK.wallYaw (0,3) zasuka, ki mu ga da
   ročica. Avto, ki je v klasični fiziki s 15–30° pri 100 km/h udaril v jekleno ograjo, je zato ob njej ostal: gume so ustavile še to
   malo vrtenja. Trak in stebrički avto v resnici poravnajo in spustijo (izhodni kot 5–20°, dotik 0,3–0,6 s: OCENA), zato ob jeklu
   (in lesu) velja ves zasuk: v prvem dotiku in pri speljevanju (nos v ograji), v ustaljenem drsenju pri hitrosti pa spet delež jedra,
   da ograja drseči avto zavira tako kot prej. Beton, gume in bale: kot prej (ob betonu bi avto s 7° nato obstal ob njem, gume bi
   manj zavirale). Samo klasična fizika: v novi drži avto ob vsaki ograji guma, ne delež zasuka.

   Številke (docs/trki-realizem.md, odstopanja 13, 27 in 43: trenje avta ob betonu 0,15–0,4, karoserije ob jeklu 0,2–0,4; številke v
   dokumentu so navedene iz spomina, zato je vse spodaj OCENA; tako je potrdil uporabnik, kartica trki-c-drsenje, možnost 1:
   ograja občutno zavira, beton bolj kot jeklo):
   - jeklo 0,45: gladek trak, tik nad razponom dokumenta (OCENA)
   - beton ali kamen 0,60: hrapav, nad razponom dokumenta (OCENA: uglašeno na merilo odstopanja 13, po ograji skozi ovinek R 60 m
     ne hitreje kot po cesti; meritve: tools/trki/drsenje.js)
   - gume 0,80 (OCENA: guma ob lak in gumo; podatka o drsenju ob stenah iz gum v virih ni)
   - bale kot gume, les kot jeklo (OGRAJE_DATA.kot, kot js/trki/snovi.js): OCENA (virov ni); tako je potrdil uporabnik
     23. 12. 2026 (kartica trki-c-bale, #1627).
   Odprto (izmerjeno, tools/trki/drsenje.js): skozi R 30 m je vožnja po ograji še vedno hitrejša kot po cesti (jeklo 7 %, beton 10 %,
   gume 2 %), ker tam večino pritiska prevzamejo udarci (Core wallR, C2), ne naslon; skozi R 60 m je hitrejša samo še ob jeklu (4 %). */
var TRKI_DRSENJE = (function () {
  var KOT = [0, 1, 2, 2, 0];   // (kot katera snov drsi: bale kot gume, les kot jeklo; velja OGRAJE_DATA.kot, če je naložen)
  // VSE vrednosti trenja po snoveh so tu (vse OCENA, glej zgoraj)
  var TABELA = {
    0: { ime: 'jeklo', mu: 0.45, zas: 1 },   // (zas: delež zasuka ob prvem dotiku in pri speljevanju, glej »Zasuk ob jeklu«; brez njega delež jedra)
    1: { ime: 'beton', mu: 0.60 },
    2: { ime: 'gume', mu: 0.80 }
  };
  var T_POLNO = 0.25;   // s neprekinjenega dotika do polnega trenja snovi (OCENA)
  var T_PUSTI = 0.10;   // s brez dotika, po katerih je stanje spet prazno (OCENA: poskakovanje ob ograji traja nekaj korakov)
  var K_PRAG = 2;       // (OCENA) avto, ki že drsi ob ograji, se nanjo nasloni tudi pri do K_PRAG-krat hitrejšem pritisku (namesto novega udarca z odbojem)
  var DT0 = 1 / 120;    // (korak, kadar ga klicatelj ne poda: korak igre)
  // Speljevanje (pregled #2171): pod V_NIC m/s drsenja dotikališča vzdolž ograje je trenje tako kot v jedru (mu0), od V_POLNO naprej
  // polno po snovi, vmes zvezno (gladka stopnica, brez skoka). Vrednosti snovi v TABELI ostanejo edine; tu sta samo meji prehoda (OCENA).
  var V_NIC = 4, V_POLNO = 12;
  function vrsta(sn) {
    var K = typeof OGRAJE_DATA !== 'undefined' && OGRAJE_DATA && OGRAJE_DATA.kot ? OGRAJE_DATA.kot : KOT, k = K[sn];
    return k === 0 || k === 2 ? k : 1;   // (beton, kamen in vse neznano: beton)
  }
  // -> delež trajanja dotika, 0 (prvi dotik) do 1 (polno trenje snovi)
  function delez(c) { var t = c.ogrT; return t > 0 ? (t >= T_POLNO ? 1 : t / T_POLNO) : 0; }
  // -> največji delež sunka vzdolž ograje za ta dotik: mu0 (jedro, kot prej) ob prvem dotiku, do vrednosti snovi sn po T_POLNO s drsenja
  // v: hitrost dotikališča vzdolž ograje (m/s, predznak ni pomemben); brez nje (klic brez hitrosti): polno, kot pri veliki hitrosti
  function hitrost(v) { var a = v < 0 ? -v : v, u; if (!(a > V_NIC)) return 0; if (a >= V_POLNO) return 1; u = (a - V_NIC) / (V_POLNO - V_NIC); return u * u * (3 - 2 * u); }
  function mu(c, sn, mu0, v) { var u = delez(c); if (u > 0 && v != null) u *= hitrost(v); return u > 0 ? mu0 + (TABELA[vrsta(sn)].mu - mu0) * u : mu0; }
  // -> množitelj praga udarca (KC.wall.v0) za avto, ki že drsi ob ograji: 1 ob prvem dotiku, do K_PRAG pri polnem drsenju
  function prag(c) { return 1 + (K_PRAG - 1) * delez(c); }
  // -> delež zasuka iz ročice, ki ga naslonjeni vogal da avtu: w (jedro, CSK.wallYaw), ob jeklu zas; v ustaljenem drsenju pri hitrosti spet w
  function zasuk(c, sn, v, w) { var z = TABELA[vrsta(sn)].zas; return z > w ? z - (z - w) * delez(c) * hitrost(v) : w; }
  // en korak stanja: stik = avto se je v tem koraku naslonil na ograjo (jedro kliče samo, če se je, ali če stanje že obstaja)
  function korak(c, stik, dt) {
    var h = dt > 0 ? dt : DT0, t = c.ogrT > 0 ? c.ogrT : 0;
    t = stik ? Math.min(T_POLNO, t + h) : Math.max(0, t - h * T_POLNO / T_PUSTI);
    c.ogrT = t;
  }
  return { tabela: TABELA, kot: KOT, T_POLNO: T_POLNO, T_PUSTI: T_PUSTI, K_PRAG: K_PRAG, V_NIC: V_NIC, V_POLNO: V_POLNO, vrsta: vrsta, delez: delez, hitrost: hitrost, mu: mu, prag: prag, zasuk: zasuk, korak: korak };
})();
