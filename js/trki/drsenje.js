/* Trki C4 (#1627, načrt 23. 12. 2026): trenje pri trajnem dotiku ograje (klicno mesto touch v wallCollide, veja naslona). Naložena je
   pred js/core.js (index.html), zato jo jedro vidi v brskalniku in v Node testih (tests/lib/core.js prebere vse skripte strani do
   vključno js/core.js); stran brez te datoteke dobi naslon kot prej (jedro: OGDRS, varovalka typeof). Velja samo v načinu trkov
   »Realistična« (Core krOn) in samo za naslon na ograjo (počasen dotik, pod KC.wall.v0 pravokotno nanjo); udarec (Core wallR,
   js/trki/snovi.js), drugi načini trkov in vožnja brez dotika ostanejo do zadnje števke enaki (tests/brez-dotika.test.js,
   tools/trki/brez-dotika.mjs --proti <ref>, tests/drsenje.test.js; meritve: tools/trki/drsenje.js).

   Kako: naslon je sunek J pravokotno na ograjo (kolikor avto v tem koraku pritiska nanjo) in sunek vzdolž nje, največ mu·J (Coulomb):
   zaviranje je torej mu × pritisk, brez pritiska ga ni. Jedro je imelo za vse ograje mu 0,25 (CSK.wallMu). Tu je mu po snovi in raste
   s trajanjem dotika: ob prvem dotiku je tak kot prej (mu0, brez skoka hitrosti), po T_POLNO sekundah neprekinjenega drsenja doseže
   vrednost snovi. Stanje (c.ogrT: sekunde dotika) nastane šele ob prvem naslonu v Realistični, zato ga avto brez dotika nima. Dotik, ki
   za korak ali dva popusti (avto ob ograji poskakuje, odstopanje 27), šteje kot isti: stanje se prazni s hitrostjo T_POLNO / T_PUSTI.
   Sunek vzdolž ograje hitrosti dotikališča nikoli ne obrne (jedro: Jt = −vtan / …, nato meja ±mu·J), zato avto ob ograji ne obtiči in
   se od nje odlepi takoj, ko pritiska ni več. Čas teče v sekundah (dt koraka), zato je pri 60 in 120 korakih na sekundo enako.

   Poskakovanje (odstopanje 27): avto, ki že drsi ob ograji, se nanjo nasloni tudi pri do K_PRAG-krat hitrejšem pritisku (prag
   KC.wall.v0 × prag(c)); prej je vsak tak sunek veljal za nov udarec z odbojem, ki je avto od ograje odbil in trenje preskočil.
   Ob prvem dotiku je prag tak kot prej.

   Številke (docs/trki-realizem.md, odstopanja 13, 27 in 43: trenje avta ob betonu 0,15–0,4, karoserije ob jeklu 0,2–0,4; številke v
   dokumentu so navedene iz spomina, zato je vse spodaj OCENA, dokler ni odgovora na kartico trki-c-drsenje-2312, priporočena možnost 1:
   ograja občutno zavira, beton bolj kot jeklo):
   - jeklo 0,45: gladek trak, tik nad razponom dokumenta (OCENA)
   - beton ali kamen 0,60: hrapav, nad razponom dokumenta (OCENA: uglašeno na merilo odstopanja 13, po ograji skozi ovinek R 60 m
     ne hitreje kot po cesti; meritve: tools/trki/drsenje.js)
   - gume 0,80 (OCENA: guma ob lak in gumo; podatka o drsenju ob stenah iz gum v virih ni)
   - bale kot gume, les kot jeklo (OGRAJE_DATA.kot, kot js/trki/snovi.js): OCENA, dokler ni odgovora na kartico trki-c-bale-2312.
   Odprto (izmerjeno, tools/trki/drsenje.js): skozi R 30 m je vožnja po ograji še vedno hitrejša kot po cesti, ker tam večino pritiska
   prevzamejo udarci (Core wallR, C2), ne naslon. */
var TRKI_DRSENJE = (function () {
  var KOT = [0, 1, 2, 2, 0];   // (kot katera snov drsi: bale kot gume, les kot jeklo; velja OGRAJE_DATA.kot, če je naložen)
  // VSE vrednosti trenja po snoveh so tu (vse OCENA, glej zgoraj)
  var TABELA = {
    0: { ime: 'jeklo', mu: 0.45 },
    1: { ime: 'beton', mu: 0.60 },
    2: { ime: 'gume', mu: 0.80 }
  };
  var T_POLNO = 0.25;   // s neprekinjenega dotika do polnega trenja snovi (OCENA)
  var T_PUSTI = 0.10;   // s brez dotika, po katerih je stanje spet prazno (OCENA: poskakovanje ob ograji traja nekaj korakov)
  var K_PRAG = 2;       // (OCENA) avto, ki že drsi ob ograji, se nanjo nasloni tudi pri do K_PRAG-krat hitrejšem pritisku (namesto novega udarca z odbojem)
  var DT0 = 1 / 120;    // (korak, kadar ga klicatelj ne poda: korak igre)
  function vrsta(sn) {
    var K = typeof OGRAJE_DATA !== 'undefined' && OGRAJE_DATA && OGRAJE_DATA.kot ? OGRAJE_DATA.kot : KOT, k = K[sn];
    return k === 0 || k === 2 ? k : 1;   // (beton, kamen in vse neznano: beton)
  }
  // -> delež trajanja dotika, 0 (prvi dotik) do 1 (polno trenje snovi)
  function delez(c) { var t = c.ogrT; return t > 0 ? (t >= T_POLNO ? 1 : t / T_POLNO) : 0; }
  // -> največji delež sunka vzdolž ograje za ta dotik: mu0 (jedro, kot prej) ob prvem dotiku, do vrednosti snovi sn po T_POLNO s drsenja
  function mu(c, sn, mu0) { var u = delez(c); return u > 0 ? mu0 + (TABELA[vrsta(sn)].mu - mu0) * u : mu0; }
  // -> množitelj praga udarca (KC.wall.v0) za avto, ki že drsi ob ograji: 1 ob prvem dotiku, do K_PRAG pri polnem drsenju
  function prag(c) { return 1 + (K_PRAG - 1) * delez(c); }
  // en korak stanja: stik = avto se je v tem koraku naslonil na ograjo (jedro kliče samo, če se je, ali če stanje že obstaja)
  function korak(c, stik, dt) {
    var h = dt > 0 ? dt : DT0, t = c.ogrT > 0 ? c.ogrT : 0;
    t = stik ? Math.min(T_POLNO, t + h) : Math.max(0, t - h * T_POLNO / T_PUSTI);
    c.ogrT = t;
  }
  return { tabela: TABELA, kot: KOT, T_POLNO: T_POLNO, T_PUSTI: T_PUSTI, K_PRAG: K_PRAG, vrsta: vrsta, delez: delez, mu: mu, prag: prag, korak: korak };
})();
