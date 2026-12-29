# Promet po pravilih (O-3-15, točka 9)

Lastnik: partyslo (O-2-12) · Predaja: 3. 12. 2026 (stanje spodaj)

Cilj: vozila v prometu upoštevajo semaforje, prednost, vozijo po svojem pasu in uporabljajo smernike.

- Spremeni se samo vedenje (AI prometa); fizika vožnje ostane enaka.
- Brez novih gledalcev ali kamer; zamrznjenih prog ne spreminjaj.
- Proračun risanja: `tests/golden/perf.json`.
- Povezano (brez podvajanja): #1290/#1322 (osnova promet), #1274 (luči prometa, biketraveler –
  smerniki samo, če jih tam ni), #666 (neskončna vožnja s prometom).

## Stanje (3. 12. 2026)

- Že na `main`: vožnja po svojem pasu, zebre, umik policiji, smerniki ob umiku in menjavi pasu.
- Dodano (`js/core.js`, razred `Traffic`): semaforji iz podatkov `def.tfSignals` (rdeča, rumena,
  ko se še da mirno ustaviti); na ozki cesti se veliki vozili držita roba, navzdol čaka pred
  ozkim delom (prednost ima vozilo navzgor); smernik med čakanjem pred obvozom in ob odhodu avtobusa.
- `#1274` smernikov nima, zato tu ni podvajanja.
- Testi: `tests/traffic.test.js` (3 nove, skupaj 29).
- Odprto:
  - Podatki semaforjev: OSM `highway=traffic_signals`, samo na nezamrznjenih progah, potrdi uporabnik.
  - Prikaz luči semaforja: grafika (Fable 5.2), morda skupaj z #1274.
  - Prednost v križiščih nima pomena, ker promet ne zavija na stranske ceste.

## Kolone in navade voznikov (29. 12. 2026)

Naročilo uporabnika 29. 12. 2026: »Naredi da vozila v prometu vozijo bolj podobno kot v resnici. Ponekod naj vec avtov vozi za enem
pocasnejsem avtom. Tako kot v resnici«. Koda: `js/promet-voznja.js` (`PROMET_VOZNJA`, v jedru `PV`) in majhni klici v razredu
`Traffic`; test `tests/promet-kolone.test.js`. Velja povsod, kjer je na cesti promet. Vozil je toliko kot prej; trki, policija,
kolesarji in fizika dirkalnikov so enaki, dirka brez prometa ostane do bita enaka.

**Kolone.** Prej so bila vozila razporejena skoraj enakomerno (gor na ~290 m, dol na ~250 m), kolon skoraj ni bilo. Zdaj:
- Ob začetku je do 60 % vozil vsake smeri v kolonah: spredaj počasnejše vozilo (v dobri polovici kolon tovornjak ali avtobus, sicer
  počasen avto ali kombi), za njim 2–6 hitrejših, vsako s svojim razmikom (večina 1,3–2,2 s). Druga vozijo sama, vmes je prosta cesta.
- Kolone med vožnjo tudi nastajajo, ko hitrejši dohiti počasnejšega.
- Za dirkača: v njegovi smeri je ena kolona vedno med prvima dvema skupinama vozil. Sedmo vozilo za prvim drži ~5 s razmika, zato ostane
  vmes luknja; daljša kolona nastane samo za hip.
- Neskončna vožnja na odprtih cestah: novo vozilo pride včasih na konec kolone (`okno`), vedno daleč od igralca kot prej.

**Vozniki.** Vsak ima svoje navade iz semena dirke (`voznik`): razmik 0,8–2,2 s, razmik na mestu 2–3,5 m (težka vozila 3–4 m),
pospeševanje, zaviranje, hitrost v ovinku, zamudo 0,5–1 s in odziv pri speljevanju 0,2–0,7 s. Hitrost (±3 %), razmik (±12 %) in lega
na pasu (do 0,12 m) rahlo nihajo. Pospešek (`pospesek`) je po modelu IDM (vir 1); da v koloni razmik ostane, kot ga voznik želi, obvelja
manjša od proste in sledilne vrednosti (naša sprememba), spreminja pa se postopno. Zato gre zaviranje z zavornimi lučmi od vozila do
vozila (~1,2 s na vozilo), po ustavitvi pa speljejo eden za drugim (~1,5 s na vozilo). Pred ovinkom upočasnijo vnaprej. Tovornjak in
avtobus v klanec ne dasta več od svoje moči (na Los Caracoles vlačilec v klancu 8–11 % ~28 km/h).

**Prej in zdaj.** Samo promet, dolžina ene vožnje, tri semena; »v koloni« je manj kot 3 s za sprednjim (vir 4):

| | Vaoala | Los Caracoles | Kotor | Sa Calobra | Luanda |
|---|---|---|---|---|---|
| Vozil (enako) | 14 | 82 | 37 | 37 | 21 |
| V koloni ob začetku (%) | 0 → 38 | 0 → 42 | 0 → 43 | 0 → 41 | 0 → 46 |
| V koloni med vožnjo (%) | 2 → 38 | 35 → 52 | 3 → 43 | 6 → 45 | 23 → 51 |
| Povprečna kolona (vozil) | 2,0 → 3,6 | 2,6 → 3,6 | 2,3 → 3,8 | 2,3 → 4,2 | 2,6 → 4,8 |
| Najdaljša kolona (vozil) | 2 → 5 | 7 → 8 | 3 → 8 | 5 → 7 | 6 → 10 |
| Srednji razmik (s) | 21,7 → 19,1 | 16,4 → 2,6 | 24,6 → 4,3 | 25,1 → 5,3 | 12,8 → 2,2 |
| Povprečna hitrost (km/h) | 44 → 39 | 33 → 30 | 37 → 32 | 35 → 30 | 47 → 42 |
| Najmočnejše zaviranje (m/s²) | 2,5 → 2,1 | 2,5 → 2,2 | 3,0 → 2,5 | 3,0 → 2,3 | 2,3 → 2,0 |
| Najmanjši razmik (m) | 15,6 → 7,6 | 6,9 → 5,8 | 6,5 → 4,1 | 5,9 → 4,3 | 7,2 → 7,9 |
| Trki vozil med seboj | 0 | 0 | 0 | 0 | 0 |

Vseh 44 prog s kolonami, 75 s: vozil 1872 prej in zdaj, trkov 0, korakov z zaviranjem nad 4 m/s² 288 → 0, med vožnjo v koloni na
srednji progi 2 → 43 %. Korak dirke traja ~0,8 prejšnjega časa. V dvoboju avtopilot prehiti 4–10 vozil (3–4 iz kolon) in jih skupaj ne
zadene večkrat kot prej. Beg pred policijo ni težji: na petih progah avtopilot uide 77 → 85-krat od 146 (Vaoala 15 → 23 od 24).
Posnetek prometa ne shrani in po spletu se ne pošilja (vsak telefon ga sestavi iz istega semena), kot prej.

**Popravljeno zraven.** Avtobus je na dveh postajah tik skupaj (Ella) obstal; zdaj sta to ena postaja. S postaje spelje, ko za njim ni
nikogar blizu. Nihče ne začne dirke med kolesarji. Vozilo, ki pride znova na začetek ceste, tam ne zavira več sunkovito.

**Izpuščeno.**
- Vozila se na navadni cesti med seboj ne prehitevajo: luknje v koloni in na nasprotnem pasu rabi dirkač, vozilo, ki bi mu prišlo nasproti
  na njegovem pasu, je za dirko tveganje, pregleda pa je na teh cestah večinoma premalo (vir 7: 168 m že pri 56 km/h).
- Bathurst v neskončni vožnji: samo navade voznikov. Menjave pasov in nenadna zaviranja (`_whim`) so kot prej, dodanih kolon ni.
- Zamrznjene testne proge (`test: true`, 17 prog) in dirke s `promet: false` (testi policije in vleke): promet kot prej, do bita enak.

**Viri.** Seja dokumentov samih ni mogla odpreti (omrežje), vrednosti so iz izvlečkov iskalnika. Kar tu ni navedeno, je OCENA: deleži in
dolžine kolon, navade posameznih voznikov, nihanje hitrosti in lege, meje sunka, moč avtobusa in manjšega tovornjaka.
1. Model IDM: [Congested traffic states in empirical observations and microscopic simulations](https://arxiv.org/abs/cond-mat/0002177),
   Physical Review E 62, 2000 (razmik 1,6 s, pospešek 0,73, zaviranje 1,67 m/s²); [stran modela](https://mtreiber.de/MicroApplet/IDM.html) (1,5 s).
2. Zamuda in predvidevanje voznikov: [Delays, inaccuracies and anticipation in microscopic traffic models](https://arxiv.org/abs/cond-mat/0404736),
   Physica A 360, 2006 (samo kakovostno).
3. Odzivni čas: [How long does it take to stop?](https://www.informahealthcare.com/doi/abs/10.1207/STHF0203_1), Transportation Human
   Factors 2, 2000 (pričakovan znak 0,70–0,75 s, zavorne luči ~1,25 s).
4. Kolona je razmik pod 3 s: [NCHRP 17-65, Improved analysis of two-lane highway capacity and operational performance](https://nap.nationalacademies.org/read/25179/chapter/5)
   (nova meja 2,5 s).
5. Kratki razmiki na dvopasovnih cestah: [Car-following interaction and the definition of free-moving vehicles on two-lane rural highways](https://trid.trb.org/View/848418)
   (precejšen delež voznikov; nad ~6 s vpliva sprednjega ni).
6. Težka vozila v klanec: [NCHRP Report 505](https://nap.nationalacademies.org/read/23379/chapter/14) (120 kg/kW; hitrost v klancu je izračunana
   iz moči in teže).
7. Pregled za prehitevanje: [Passing and no-passing zone guidelines](https://portal.ct.gov/dot/osta/passing-and-no-passing-zone-guidelines) (po MUTCD:
   137 m pri 40, 168 m pri 56, 183 m pri 64 km/h).
