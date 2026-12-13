# Zaloga za croatiadata (13. 12. 2026, ~17.30)

Pripravila koordinacija partyslo po pregledu odprtih PR, `docs/dodelava-prog.md` in table #382. Seja croatiadata vzame postavko od zgoraj, vpiše »v delu« v PR ali stolpec »Račun« in jo tu prečrta ob združitvi.

Samo nedodeljeno ali že pri croatiadata (oznaka `v-delu:croatiadata` ali `račun:croatiadata`, stolpec »Račun« v `docs/dodelava-prog.md` iz #1739).
Omejitve: Fable 5.2 samo za trke in gnečo (prednost uporabnika 13. 12.); drugo Opus ali Sonnet. Brez novih prog, novih avtov, sprememb fizike vožnje (razen trkov) in novih kamer.
Izključeni PR (ne dotikaj se): #1511, #1559, #1503, #1517, #1250, #1365, #1342, #1008, #1061, #1067, #1526, #1377, #1130, #1666, #1378, #1505, #1667, #1394, #1077, #1672–#1676, #1504, #1544, #1296, #1297, #1369, #1628, #1747.
Vrstni red: **najprej trki in gneča (T1–T6)**, nato rdeč `main` in CI, dodelava prog, ostalo. Ure so ocene (dokumenti trajanj ne navajajo): dodelava z ocene 2 2–3 h, z ocene 4 5–8 h, reševanje PR 0,5–1 h, zbirna 2–3 h.

## Prednost: trki in gneča (odločitev uporabnika 13. 12.)

Trki morajo biti na `main` do 15. 12. (O-28-3). Vsi PR spodaj imajo konflikt z `main`. Trki samo Fable 5.2 (max), več agentov samo za trke (do 5). partyslo je brez porabe do petka, biketraveler do 14. 12. ob 0.00: croatiadata prevzame, v PR doda oznako `v-delu:croatiadata` in vrstico v `docs/vrsta.md` (vrstica 30, Trki #608) prepiše nase.

| # | Id / naslov | Stanje | Kaj narediti | Model | Ure | Odvisnost |
|---|---|---|---|---|---|---|
| T1 | #1391 Trki M1: jedro trkov | konflikt, 24 commitov | Posodobi z `main` (združitev, brez rebase), povezani testi, CI zelen, golden prek `golden.yml` (Združevanje). | Fable 5.2 max | 4 | Najprej; prevzem od partyslo |
| T2 | #1595 Trki M2: sledi in steklo | osnutek, konflikt | Na M1, dokončaj, slike zdaj in potem, CI. | Fable 5.2 max | 4 | Po T1 |
| T3 | #1596 Trki M3: okvare | osnutek, konflikt | Na M2; odtrgano kolo = konec dirke; CI. | Fable 5.2 max | 4 | Po T2 |
| T4 | #608 Trki (krovni) | konflikt, 255 commitov | Preveri, kaj ni v M1–M3; ostanek v manjši PR ali zapri s komentarjem. Rdeč `tests/longyearbyen.test.js` (avta 56, 57). | Fable 5.2 | 2 | Uskladi z biketraveler; po T3 |
| T5 | #1319 Gneča: tekmeci v manj klicih | osnutek, konflikt | Kot postavka 4 spodaj (ta postavka jo nadomesti). | Fable 5.2 | 6 | Uskladi z biketraveler |
| T6 | #1192 Gneča: meritve 1, 8, 16, 24 vozil | osnutek, konflikt | Posodobi, meritve pred in po #1319, »Ready« po hitri poti. | Sonnet | 1,5 | Ob T5 |

**Prednost skupaj: 6 postavk, ≈ 21,5 h.** Postavka 4 spodaj je zdaj T5.

## Ostalo

| # | Id / naslov | Vir | Kaj narediti | Model | Ure | Odvisnost |
|---|---|---|---|---|---|---|
| 1 | Rdeč `main`: saver, app, memory3 | nočni krog 49121017069 (38626f2) | Ugotovi vzrok treh brskalniških padcev (krožni JSON v `saver`, »no reload« v `app`, poslušalci 147 → 331 v `memory3`), najverjetneje #1572 ali #1088; popravi, ne preskakuj. | Opus | 2,5 | Najprej preveri 2. poskus kroga; če je zelen, gre za nestabilen test (vseeno popraviti, O-12) |
| 2 | Opis PR (Lastnik, Predaja) na 10 PR croatiadata | CI, check iz #1385 | Dopolni opise PR #949, #1520, #1532, #1553, #1556, #1640, #1678, #1708, #1709, #1713 z vrsticama »Lastnik« in »Predaja«. | Haiku/Sonnet | 1 | — |
| 3 | #1695 CI: hitri krog na 4 dele | PR cd (zelen, konflikt) | Posodobi z `main`, razreši konflikt v delovnih tokovih, preveri, da ne pokvari hitrega kroga n/8; v vrsto za okno. | Sonnet | 0,75 | Po #1 |
| 4 | #1319 gneča (≥12 avtov) | PR (osnutek, oznaka bt) | Dokončaj gnečo: ločljivost ne pod ×0,8, meja klicev risanja/oglišč (`tests/golden/perf.json`); posodobi z `main` (#1318 že združen). Edino delo na Fable. | Fable 5.2 | 6 | Uskladi z biketraveler (oznaka bt); po #1 |
| 5 | #1399 Lombok za telefon | PR cd (nestabilen, rdeč) | Posodobi, popravi rdeč test, preveri meji telefona; opis pravi »spoji šele za #1100«, zato preveri stanje #1100. | Opus | 1 | #1100 |
| 6 | #840 hiše brez visokih temeljev | PR cd (konflikt, brez CI) | Posodobi z `main`, zaženi povezane teste, golden prek `golden.yml` (Združevanje). | Opus | 1 | — |
| 7 | #1200 Koli dodelava | PR cd (nestabilen, 3 rdeči) | Popravi tri padce, osveži meni sliki `koli.webp` in `koli-rain.webp`, v vrsto. | Opus | 1 | Za njim #1683 (podaljšava, ni cd) |
| 8 | #1203 Medeu dodelava | PR cd (konflikt, rdeč) | Razreši konflikt in CI; proga je v #1739 vpisana pri bt, PR pa pri cd: uskladi lastnika. | Opus | 1 | Za njim #1728 |
| 9 | #1632 El Jem dodelava | PR cd (nestabilen, 1 rdeč) | Popravi padec in pošlji v okno. | Opus | 0,75 | Za njim #1679 |
| 10 | #1633 Portobelo dodelava | PR cd (nestabilen, 3 rdeči) | Popravi padce in meni sliki. | Opus | 1 | Za njim #1684 |
| 11 | #1638 Sa Calobra dodelava | PR cd (konflikt, rdeč) | Razreši konflikt, preveri izjemo izletne cone (Sa Calobra je izjema), CI zelen. | Opus | 1 | — |
| 12 | #1640 Lombok dodelava | PR cd (nestabilen, 4 rdeči) | Popravi 4 padce (tudi opis PR, #2). | Opus | 1,25 | #2; za njim #1711 |
| 13 | #1663 Livorno dodelava | PR cd (konflikt, 2 rdeča) | Razreši konflikt in CI. | Opus | 1 | — |
| 14 | #1678 Ujarrás podaljšava | PR cd (nestabilen, 4 rdeči) | Popravi padce (podaljšava na ~1:30); proga je pri partyslo, obvesti. | Opus | 1,25 | #2 |
| 15 | Dan dirke: #1708 Trebević, #1709 Río Hondo, #1713 Kotor | PR cd (nestabilni, po 3 rdeči) | Popravi padce in opis PR; izvedi izbrano možnost s kartice na strani Odločitve. | Opus | 2,25 | #2; kartice v `docs/vprasanja.md` |
| 16 | Dan dirke osnutki: #1707 Sosnová, #1711 Lombok, #1712 Tuzla, #1717 Mã Pí Lèng, #1728 Medeu, #1730 Furka | PR cd (osnutki; 3 čisti, 3 konflikt) | Dokončaj, »Ready for review« (do 10 na dan na račun, O-12), konflikte reši. | Opus | 4 | #1711 po #1640, #1728 po #1203 |
| 17 | Dodelava Krásna Hôrka (ocena 4 → 1) | `docs/dodelava-prog.md` (cd) | Lastna raziskava kraja po OSM/DEM; teren, rastje, objekti po virih, svetloba, meni sliki. Ena proga = ena seja. | Opus | 6 | — |
| 18 | Dodelava Zandvoort (ocena 4 → 1) | `docs/dodelava-prog.md` (cd) | Kot zgoraj: raziskava, sipine, obcestje po virih; meni sliki. | Opus | 6 | — |
| 19 | Dodelava Tianmen (ocena 2 → 1) | `docs/dodelava-prog.md` (nedodeljena; v zbirni #763 cd) | Prevzemi progo (vpiši »Račun«), raziskava, dokončaj značaj ovinkov in pečine (izjema izletne cone). | Opus | 2,5 | #763 ali ločen PR |
| 20 | Dodelava Buriram (ocena 2 → 1) | `docs/dodelava-prog.md` (cd) | Raziskava, obcestje, objekti po virih, meni sliki. | Opus | 2,5 | — |
| 21 | Dodelava Ella (ocena 2 → 1) | `docs/dodelava-prog.md` (cd) | Raziskava, rastje čajnih nasadov po virih, meni sliki; odločitev `ella-dan-dirke` ločeno. | Opus | 2,5 | — |
| 22 | Dodelava Hakone (ocena 2 → 1) | `docs/dodelava-prog.md` (cd) | Raziskava in dokončanje; `dd-hakone` ločeno. | Opus | 2,5 | — |
| 23 | Dodelava Kotor (ocena 2 → 1) | `docs/dodelava-prog.md` (cd) | Raziskava, serpentine in obcestje po virih. | Opus | 2,5 | Po #1713 |
| 24 | Dodelava Tuzla (ocena 2 → 1) | `docs/dodelava-prog.md` (cd) | Dokončaj po vrzelih iz #1534; meni sliki. | Opus | 2,5 | Po #1534, #1712 |
| 25 | Dodelava Ghoufi (ocena 2 → 1) | `docs/dodelava-prog.md` (cd) | Dokončaj po vrzelih; podaljšava #1677 ni cd. | Opus | 2,5 | Po #1534 |
| 26 | Dodelava Sa Calobra (ocena 2 → 1) | `docs/dodelava-prog.md` (cd) | Po #1638 dokončaj preostale vrzeli. | Opus | 2 | Po #11 |
| 27 | Dodelava Koli, Lombok, Livorno (ocena 4 → 1, preostanek) | `docs/dodelava-prog.md` (cd) | Po združitvi #1200, #1640, #1663 dokončaj vrzeli do ocene 1 (Koli: sever, zima). | Opus | 9 | #7, #12, #13 |
| 28 | Dodelava El Jem, Portobelo (ocena 3 → 1, preostanek) | `docs/dodelava-prog.md` (cd) | Po združitvi #1632, #1633 dokončaj vrzeli. | Opus | 4 | #9, #10 |
| 29 | Zbirna #1534 realizem cd | PR cd (konflikt, rdeč) | Razdeli ali posodobi (veja nad 3 dni se razdeli, O-1-32), reši CI, golden. | Opus | 2,5 | — |
| 30 | Zbirna #1553 realizem izvedba | PR cd (konflikt, 6 rdečih) | Razdeli po temah, popravi 6 padcev in opis PR. | Opus | 3 | #2 |
| 31 | Zbirna #763 Realizem G | PR cd (konflikt, rdeč) | Razdeli na proge (balea, rastro, tianmen, caracoles, chapman, nring, livorno, montreal, katu, rbring); samo 15 pravih prog z realizmom. | Opus | 3 | Uskladi z lastniki prog |
| 32 | #657 Realizem E, #668 Realizem S0 | PR cd (konflikt, rdeča) | Posodobi z `main`, reši CI ali zapri, če je vsebina že v zbirnih. | Opus | 2,5 | Po #29 |
| 33 | Realizem stavbe #1490 Vaoala, #1492 Savusavu, #1493 Lombok | PR cd | Posodobi, reši CI, osnutek #1490 dokončaj. | Opus | 3 | — |
| 34 | #949 Vreme med dirko (ploha) | PR cd (konflikt, 3 rdeči) | Reši konflikt in CI; samo vreme in posnetek, fizika vožnje ostane (izjema »Dež in sneg«). | Opus | 1,5 | #2 |
| 35 | Zbirni #1550 vreme cd, #1552 grafika cd | PR cd (konflikt, rdeča) | Posodobi ali razdeli, reši CI. | Opus | 4 | — |
| 36 | Zbirna #1551 ostalo cd (brez začetih avtov) | PR cd (konflikt, rdeč) | Odločitev uporabnika 13. 12.: **avtov ne dodajamo več, samo izboljšave obstoječih**. Iz PR odstrani začete avte dihur, skobec, svizec (veja ostane), preostalo reši (CI) ali zapri. | Opus | 1,5 | — |
| 37 | Zbirna #1583 garaža (samo izboljšave) | PR (oznaka jk, račun cd) | Obdrži samo izboljšave obstoječih avtov (sprememba kolibri), mroz in sova odstrani; #1508, #1514, #1515, #1516 zapri s komentarjem, če dodajajo avte. Reši 3 padce. | Opus | 1,5 | — |
| 38 | #1278 JAZBEC R | PR cd (konflikt, rdeč) | Nov avto: zapri s komentarjem (odločitev 13. 12.), veja ostane. | Sonnet | 0,25 | — |
| 39 | Garaža #1520, #1556, #1699 | PR cd | #1520 in #1556 reši CI (2–3 padci), osnutek #1699 dokončaj ali zapri. | Opus | 2,5 | Po #37 |
| 40 | Promet regije #1403–#1413, #1317 | PR cd (urnik 14.–15. 12. promet) | Primerjaj z združenim #1649; podvojene zapri, preostalo zbere v en PR. | Sonnet | 2 | — |
| 41 | #666 Neskončna vožnja | PR cd/ps (zelen, konflikt) | Posodobi z `main` in pošlji v okno (»več trkov«: ne spreminjaj fizike vožnje). | Opus | 1 | Po #40 |
| 42 | #1532 obcestje C | PR cd/bt (konflikt, 5 rdečih) | Reši CI in opis; uskladi z biketraveler. | Opus | 2 | #2 |
| 43 | Meni kamere #1635, #1643, #1131 preleti | PR cd | Preleti v meniju (ni nova kamera v igri): posodobi, reši CI, #1131 iz osnutka. | Opus | 2 | Uskladi #1643 z bt |
| 44 | #1330 Pregled vožnje, #1375 Pravno ime fizike | PR cd/ps | Posodobi in reši CI; #1375 je pravna varnost (prednost). | Sonnet | 1,5 | — |
| 45 | #1739 tabela dodelave | PR brez oznake (osnutek, samo dokument) | Osveži z današnjim stanjem, dodaj vrstico Chamarel, »Ready for review« po hitri poti za dokumente. | Sonnet | 0,5 | — |
| 46 | Zapiranje zastarelih PR croatiadata | 52 PR z oznako cd | Pregled vseh, zapri podvojene ali vsebovane v zbirnih (z razlogom v komentarju). | Sonnet | 1,5 | Po #40 |
| 47 | Play Store opis in slike | urnik Matej 22.–23. 12. | Opis (sl, en), posnetki zaslona brez logotipov in znamk, podatki o licencah; preveri `android.yml` in podpis. | Sonnet | 3 | Zamrznitev 23. 12. |
| 48 | Kontrolni seznam za kandidata | priprava izida | Seznam preizkusov (vse proge, dež/sneg, telefon, zmogljivost), izbris testnih prog, angleška besedila v `js/lang.js`, `README.md` »Zasluge«. | Sonnet | 2 | — |
| 49 | #1661 Stavrovouni, Ciper (začeta proga) | PR cd/ps (osnutek, konflikt) | Odločitev uporabnika 13. 12.: **dokončaj**. Posodobi z `main` (brez rebase), lastna raziskava po OSM/DEM, 1–5 km, zanimivosti do 60 m, izletna cona, meni sliki, `README.md` »Zasluge«; vrstico v `docs/vrsta.md` prevzemi. | Opus | 4 | — |
| 50 | #1701 El Castaño, Venezuela (začeta proga) | PR cd (konflikt) | Odločitev uporabnika 13. 12.: **dokončaj**. Posodobi z `main`, CI zelen, meni sliki, vrstico 183 v `docs/vrsta.md` prepiši nase. | Opus | 3 | — |

**Skupaj: 50 postavk, ≈ 123 h** (1–16 ≈ 27 h, 17–28 ≈ 44,5 h, 29–48 ≈ 45 h) **+ prednost T1–T6 ≈ 15,5 h nova (T5 je postavka 4), − 4,25 h pri avtih (odločitev 13. 12.) = ≈ 134 h.**

Opombe:
- Ni vključeno: #743 svetovna lestvica 4–5 (773 datotek; odvisna od izključenih #1674–#1676), #1660 telefon zbirna in #1626 pošta (»ne združevati«), #1356 proge-15 A.
- #1376 Dež in sneg V3 (cd) je zaprt brez združitve; ne obnavljaj brez odločitve (po 15. 12. samo proge in popravki).
- Postavke 36–38: odločitev uporabnika 13. 12. — avtov ne dodajamo več (ostane jih 46 na `main`), samo izboljšave obstoječih; začetih avtov ne dokončujemo.
- Po 15. 12. (O-28-3) ostanejo samo proge in popravki: postavke 33–35, 41–43 do takrat ali zapri.
