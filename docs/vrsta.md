# Vrsta za `main` (vsi štirje računi)

Skupna vrsta PR za `main` vseh računov (`CLAUDE.md`, Postopek). Naenkrat gre na `main` en PR. Citati, datumi in dolgi opisi: `docs/vrsta-arhiv.md` (12. 11. 2026) in `docs/arhiv/vrsta-zgodovina.md`.

## Lastništvo tem (edini vir, O-2-17, 5. 12.)
Ena tema = ena vrstica: račun, veja, PR, stanje. Seja vrstico zasede, **preden začne** (osnutek PR in vpis v isti commit); po združitvi na `main` jo izbriše. **Največ 4 vrstice na račun**; nova tema šele, ko je prejšnja na `main`. `docs/lastniki.md` in `docs/zaloga.md` ne veljata več kot vir; stare vrstice iz razdelka »Načrtovano« se selijo sem, ko se jih dotakne seja.

| Tema | Račun | Veja | PR | Stanje |
|---|---|---|---|---|
| Notranjost MIŠKE na ravni KOLIBRIJA (sedeži, volan, armaturna plošča, pedala, ročica, obloge, tla) | partyslo | `notranjost/miska` | #1927 | Ready 22. 12.: popravek po pregledu (zadnja klop znotraj sten zadnjih kolotekov), spojen svež `main`; brskalniška `cars-ui` in `garage` v CI, golden prek `golden.yml` |
| »Zaščite« v CI: preveri končno spremembo in sporočilo združitve, ne starih commitov (uporabnik 22. 12.) | jure.kopac26 | `testi/zascite-koncna` | #2075 | osnutek 22. 12.: narejeno, čaka pregled koordinacije |
| CI hitreje: poteki samo za Ready PR, »Meja telefona« po oznaki, Hitri krog s toliko deli, kot jih rabi (uporabnik 22. 12.) | jure.kopac26 | `popravek/ci-hitreje` | #1918 | Ready 22. 12.: samo `.github/workflows/`, povezani testi in actionlint zeleni |
| Rdeč `main`: nestabilna testa `perf` (`gneca-spa`, 243 klicev ob meji 238) in `denar` (obvestilo izgine po 6 s); samo testa, `docs/nestabilni-testi.md`, 16 in 17 | partyslo | `popravek/gneca-spa-nestabilen` | #1835 | popravljeno 21. 12.: Spa v 8 od 8 zagonih 204 (največ 212); meja in golden ista |
| Popravek rdečega `main`: kit.test.js (medved), odsevnika iz `avti-realizem.js` (#1618) v četrtinah | biketraveler | `popravek-main-kit-medved` | #1795 | Ready 21. 12.: odsevnika na `bumperR`, kit in povezani zeleni |
| Popravek `main`: zvok v dirki (telefon Android: brez zvoka na vseh progah, v garaži zvok dela; Koordinacija 20. 12.) | biketraveler | `popravek/zvok-main` | #1793 | osnutek 20. 12.: samozagon konteksta med dirko + utrditev odklepa; povezani 12/12, sound, zvok-dirka, menu-zvok zeleni |
| V dirki na telefonu ni zvoka: **vzrok na uporabnikovem telefonu še ni znan**. Stanje zvoka v vsakem poročilu Napake in v posnetku `.rrp`; `sw.js` ne obdrži stare datoteke pod novim žigom; dirka pove, če je zvok izklopljen | jure.kopac26 | `popravek/zvok-main-3` | #2047 | Ready 22. 12.: diagnostika in varovalka, ne dokazan popravek; čaka poročilo ali posnetek s telefona |
| Ngorongoro: optimizacija ngFar, prelet proge | biketraveler | `dodelava/ngorongoro` | #1245 | v delu 15. 12. (biketraveler): spoj svežega `main`, rdeči testi, nato Ready |
| Garaža: deli GADA 7L (izpuh iz garaže, 35. mesto od 38; dodelil #382) | biketraveler | `garaza/gad-deli` | #1885 | 22. 12.: mesto `auspuh` (35 od 38), pregled delov 15/15, povezani testi 8 od 8; čaka CI in Združevanje |
| Hitrejše združevanje: »Zasluge« v `docs/zasluge/`, opozorilo za golden v PR, `spoji-main` znova ustvari ustvarjene datoteke ob sporu (uporabnik 19. 12.) | partyslo | `claude/hitrejse-zdruzevanje` | #1788 | osnutek, povezani testi zeleni 19. 12. |
| Popravek rdečega `main` 12b5860: `menu-3` puščica › (nočni »Testi«, run 50240477942, 7/10) | biketraveler | `popravek/menu3-puscica-18-12` | #1781 | Ready 18. 12., prvi v oknu Združevanja: čas obrata od prve sličice obrata (CI: prva sličica 2,2 s); povezani 4/4, menu-3 5× 125/125. |
| Popravek rdečega `main` ed56ee7: `saver.test.mjs` (demo na meniju med nalaganjem proge; krožni JSON v izpisu) | biketraveler | `claude/saver-test-17-12` | #1778 | PR 17. 12.: demo med nalaganjem vozil prometa; saver 6/6, povezani 12/12. |
| Popravek rdečega `main`: nestabilni `pitsound`, `online` (pursuit beg), `drag` (luči, Testi 50589839128); `saver` že v #1778 | jure.kopac26 | `popravek/rdec-main-12-17` | #1777 | v delu 20. 12.: spojen svež `main` (O-12-1, O-12-9) |
| Zatik ob zagonu: ozadje glavnega menija (prelet proge) zmrzne ~1,7 s po prikazu menija (prijava uporabnika 16. 12., telefon) | biketraveler | `ccr/zatik-ob-zagonu-1612` | #1773 | veja potisnjena 16. 12. (P847): vzrok predgradnja garaže, najdaljša sličica 5654 → 233 ms; PR #1773 (osnutek) odprt na prošnjo uporabnika. |
| Popravek rdečega `main` bae430a: `perf.test.mjs` v hitrem krogu čez vse proge (~44 min) preseže 45 min dela 1/8 | biketraveler | `popravek/perf-hitri-krog` | #1767 | v delu 15. 12.; hitri krog: perf samo 2 najtežji (perf.json) + Jezero + spremenjene proge; lokalno 4 testi OK, perf 1 min |
| Popravek rdečega `main`: zemljevid Atlas na telefonu (`atlas-telefon`, P806) | biketraveler | `popravek/atlas-telefon` | #1770 | v delu 15. 12.: tla brez šuma na piko, brez MSAA ob grobem kazalcu; lokalno razmerje 0,38 (prej 0,56), meja testa nespremenjena. |
| Reli avti ZLATICA 90 (prej DIHUR 90), SKOBEC 98, MRMOT 02 (prej SVIZEC 02) na `main` (odločitev uporabnika 14. 12.; SKOBEC in SVIZEC tudi v #1551) | biketraveler | `reli-avti/kragulj` | #1763 | v delu 14. 12., testi zeleni Prevzem biketraveler 15. 12. |
| Meni kamere (PR #1643): spoj z `main` | biketraveler | `meni/kamere-cd-2` | #1643 | v delu 11. 12. (prej croatiadata) |
| Kamera pred štartom: brez uvoda tri oranžne lučke, kamera za avtom od daleč do običajne ob zeleni (uporabnik, 13. 12.) | jure.kopac26 | `claude/kamera-start-13-12` | #1747 | prevzem 14. 12., spori razrešeni |
| Popravek rdečega `main` e2fa8a5: `testne-proge.test.js` (#1746 je spremenil zamrznjeni `greatalpine.test.js`); promet vozila ne na proge `test: true` | partyslo | `claude/popravek-main-greatalpine-12-13` | #1748 | v delu 13. 12. |
| Popravek rdečega `main` 78a75f7: `greatalpine.test.js` policija (promet vozila #1649 zadržijo patrulje) | partyslo | `popravek/greatalpine-promet-12-12` | #1746 | v delu 12. 12. |
| Popravek rdečega `main` 31063c3: `police.test.js` (promet vozila #1649 zadržijo patrulje) | partyslo | `popravek/rdec-main-12-12` | #1745 | v delu 12. 12. |
| Popravek rdečega `main` 16a7687: brskalniški testi v CI po eden (`TEST_BROWSER_JOBS` 1), ponovna namestitev brskalnika ob napaki apt | partyslo | `claude/popravek-main-12-12` | ob vpisu | v delu 12. 12. |
| Pravila 12. 12.: pospešitev združevanja (O-12-1 do O-12-10) | partyslo | `pravila/2026-12-12` | #1743 | v delu 12. 12. |
| Nürburg: dan dirke (P1000, po zgledu #1702) | partyslo | dodelava/nring-2 | #1587 (partyslo) | v delu 18. 12. (partyslo): spojen main, proračun telefona (klici, oglišča). |
| Popravek rdečega `main` 65ad11e: hitri krog v 8 delih (pod 30 min), referenca world za medeu (#1624) | biketraveler | `claude/rdec-main-hitri-krog` | #1738 | v delu 11. 12. |
| Ella: dan dirke (UKAZ 15.55), v PR croatiadata | jure.kopac26 | `dodelava/ella` | #1631 | v delu 9. 12. |
| Dodelava Spa, Belgija: rdeč CI (referenca world za spa) | biketraveler | `dodelava/spa-jk` | #1586 | 15. 12.: spojen `main`, referenca world za spa osvežena; čaka Združevanje (`menu-3` v CI nestabilen, lokalno 2× zelen). |
| Spa, Belgija: dan dirke (UKAZ 15.55) | croatiadata | `dodelava/spa-dan-dirke` | #1721 | croatiadata od 9. 12. 19.48 (Matej, Fable; partyslo sprostil): dopolnjeno po virih. Čaka kartici `spa-dan-dirke` in `spa-dan-dirke-vozila` ter Združevanje. |
| Dodelava: Gudauri, Gruzija (`gudauri`) | biketraveler | `dodelava/gudauri` | #1259 | Ready; biketraveler od 11. 12. (prej partyslo); 14. 12. spojen `main` 3fd12e8, povezani testi zeleni; čaka golden (world) in Združevanje. |
| Popravek rdečega `main`: `kariera-pot` (s1-cesta), `keepOut` v world-gore, reference world/perf (Matej 7570662366) | biketraveler | `popravek/rdec-main-10-12` | ob vpisu | v delu 10. 12. |
| Zbirna meni: #1012, #1112, #954, #1086, #1122, #1048, #1169 | biketraveler | `zbirna/meni-bt-28-11` | #1194 | osnutek; veja usklajena z `main` 11. 12., čaka teste in Združevanje. |
| Menijski test razdeljen na tri dele (`menu`, `menu-2`, `menu-3`) | biketraveler | `test/menu-razdelitev` | #1613 | v delu 11. 12. (spoj z main) |
| Sakhir, Bahrajn: dodelava po merilu (P1006; prelet pred startom odstranjen, 2.0) | biketraveler | `dodelava/sakhir-merilo` | #1725 | od 9. 12. |
| Atlas s pokali na stopnjah (O-28-2), do 15. 12. | biketraveler | `kariera/atlas-izvedba` | #1572 | P905 9. 12.: korak 1 (svet po #1554, pragovi 9/20/33/46, prvenstva 5/6/7) v pregledu. Odprto: križišče krog ali T (vprašanje na #1625). |
| Los Caracoles, Čile: dodelava (zvok odmeva po kraju `caEcho`, svet, razlaga) | biketraveler | `dodelava/caracoles` | #1648 | v delu 18. 12.: spoj svežega `main`, popravki rdečih testov; prevzel od partyslo 11. 12. |
| Chamarel, Mavricij: dan dirke (P992) | biketraveler | `dodelava/chamarel-dan-dirke` | #1714 | v delu 9. 12. |
| Koror: dan dirke (UKAZ 15.55, `js/world-koror-dan.js`) | jure.kopac26 | `podaljsava/koror` | #1687 | v delu 9. 12. |
| Dodelava Bathurst (P935): 6 zanimivosti OSM z vrsticami (16 skupaj); daljni razgled opuščen, ni viden iz kamere | biketraveler | `dodelava/bathurst-p935` | #1700 | v pregledu 9. 12. |
| Bathurst: dan dirke (UKAZ 15.55), graditelj `js/world-bathurst-dan.js` v #1700 | jure.kopac26 | `dodelava/bathurst-p935` | #1700 | narejeno 9. 12. (59dfbaf), čaka kartico `bathurst-dan-dirke` in združitev #1700 |
| Dodelava proge Seul po merilu (obzorje iz DEM, 13 krajev; P1011, O-28-6) | biketraveler | `dodelava/seoul-merilo` | #1731 | v delu 9. 12. |
| Seul: popravek vožnje (spoj z main) | biketraveler | `popravek-voznje/seoul` | #1337 | v delu 14. 12. (tema 2): spoj z main po #1731, popravek preverjen; golden prek golden.yml |
| Lusail: nočna razsvetljava; drogovi čakajo natančnejši vir (d8-lusail-drogovi) | biketraveler | dodelava/lusail-noc | #1653 | Ready for review 9. 12. |
| Optimizacija po progah, nato izletna cona (8.–9. 12.) | partyslo | ob vpisu | ob vpisu | od 6. 12. |
| Tapini: dodelava po merilu (zvoki okolja: podnebje, ptici kraja; P1001) | biketraveler | dodelava/tapini-merilo | #1727 | v delu 9. 12. |
| Trki: M1 jedro (#1391), nato realizem (#608), do 15. 12. | biketraveler | `trki/m1-jedro`, nato `trki/realizem` | #1391, #608 | prevzem 14. 12. (prej partyslo, croatiadata): #1391 spojen svež `main` `ee40a6d`; reference osveži `golden.yml`. |
| Cusco: dan dirke (UKAZ 15.55) | jure.kopac26 | `podaljsava/cusco` | #1680 | v delu 9. 12.; kartica `cusco-dan-dirke` |
| Stabilnost CI: nestabilni testi (telefon FPS Jezero/Toskana, sovoznik Rio do Rastro, `page.goto`); `concurrency` za PR po #1740 | partyslo | `ci/stabilnost-testov` | #1742 | osnutek 12. 12. (odobritev uporabnika, predloga 9 in 10): telefon in sovoznik v `ALONE`, navigacija 180 s; naslednje: `concurrency` po #1740 (PR poteki ga že imajo) |
| Promet Podsaharska Afrika (12 vozil, zasluge v README) | partyslo | `promet/regija-afr` | #1411 | vse v zbirni #1649; od 9. 12. |
| Buriram: dan dirke (UKAZ 15.55, `js/world-buriram-dan.js`) v PR partyslo | jure.kopac26 | `dodelava/buriram` | #1630 | privzeto B (srednje) po Matejevi odločitvi 9. 12. ob 17.35; čaka CI in Združevanje |
| Tapini: dan dirke, svoj graditelj `js/world-tapini-dan.js` (UKAZ 15.55) | jure.kopac26 | `podaljsava/tapini` | #1691 | narejeno 9. 12.; kartica `tapini-dan-dirke` (A/B/C) čaka »ok« |
| Santo Antão, Zelenortski otoki: dan dirke (#1627) | croatiadata | `dodelava/santoantao-dan-dirke` | #1718 | Ready 9. 12. (C); združi po #1637 |
| Dokumenti: pregled cilja 70 prog | jure.kopac26 | docs/cilj-70-prog | #1543 | od 9. 12. |
| Buriram: zvok po kraju (14,96° s. š., 165 m), P1005; ostalo merilo v #1630 | biketraveler | `dodelava/buriram-merilo` | #1724 | v delu 9. 12. |
| Testi, nato lestvica na Cloudflare (rok 9. 12., #1391 M1) | croatiadata | ob vpisu | ob vpisu | od 6. 12. |
| CI: hitri krog (O-8-8): dokumenti usklajeni z 8 deli (#1738) | biketraveler | ci/hitri-krog-4 | ta PR | osnutek, 9. 12. |
| Dodelava Katu-Jaryk (cedre, pečini, komentator; OSM) | biketraveler | dodelava/katu-2 | #1670 | Ready for review 9. 12.; spojen svež main. |
| Dan dirke Aguascalientes (UKAZ 15.55) | jure.kopac26 | `dodelava/aguascalientes` | #1608 (partyslo) | v delu 9. 12. |
| Kanaba, Uganda: dan dirke (UKAZ 15.55) | jure.kopac26 | `dodelava/kanaba` | #1599 | v delu 9. 12.: veja `dodelava/kanaba-dan-dirke` spojena v #1599, odločitev C (9. 12.). |
| Rio do Rastro: dan dirke ob cesti (UKAZ 15.55, `js/world-rastro-dan.js`) | jure.kopac26 | `dodelava/rastro` | #1639 | v delu 9. 12.; kartica `rastro-dan-dirke` (A privzeto) |
| Quezaltepeque: dan dirke (UKAZ 15.55) | jure.kopac26 | `dodelava/quezaltepeque-2` | #1634 | narejeno 9. 12., čaka Združevanje (kartica `quezaltepeque-dan-dirke`) |
| Sepang, Malezija: dan dirke (P990) | biketraveler | `dodelava/sepang-dan-dirke` | #1706 | Ready 9. 12.; golden prek golden.yml |
| Krásna Hôrka: dan dirke (UKAZ 15.55), v PR croatiadata | jure.kopac26 | `dodelava/krasnahorka` | #1235 | v delu 9. 12. |
| Luanda, Angola: dan dirke (Pregled 16.25, #1627) | croatiadata | `dodelava/luanda-dan-dirke` | #1715 | v delu 9. 12.; združi po #1689 |
| Dan dirke Zandvoort (UKAZ 15.55, `js/world-zandvoort-dan.js`; v PR croatiadata) | jure.kopac26 | `dodelava/zandvoort` | #1217 | v delu 9. 12. |
| Dan dirke Envalira (UKAZ 15.55) | jure.kopac26 | dodelava/envalira-0912 | #1692 | narejeno 9. 12. (možnost C v kodi po odločitvi 17.35, kartica `envalira-dan-dirke`); pregled #1621 opravljen, čaka združitev. |
| Isuna, Butan: dan dirke (Pregled 16.25, #1627) | croatiadata | `dodelava/isuna-dan-dirke` | #1716 | Ready 9. 12.: Matej izbral C (polno, #1626); združi po #1688 |
| Kildare, Irska: dan dirke (Pregled 16.25, #1627) | croatiadata | `dodelava/kildare-dan-dirke` | #1719 | v delu 9. 12.; združi po #1650 |
| Skupna antena pri sedmih avtih: palica iz `js/avti-realizem.js` štrli iz odprtega kokpita (LISICA, GAD, LEV KABRIO, BIZON, BLISK) ali križa serijsko anteno (LEV, KOZOROG); odstranjena (uporabnik 22. 12., kartica `antena-kabrio-1924-2212`: A). BLISK tudi brez obeh skupnih brisalcev (kartica `blisk-brisalec-2212`: 1) | partyslo | `popravek/antena-odprti-avti` | #2048 | narejeno 22. 12. v `js/avti-realizem.js`; čaka »Ready« in združitev (uredi Združevanje po 0.00) |
| Hakone, Japonska: dan dirke (Matej 16.25–17.05, #1627) | croatiadata | `dodelava/hakone-dan-dirke` | #1720 | v delu 9. 12.; združi po #1171 |
| Ngorongoro, Tanzanija: dan dirke (odločitev `dd-ngorongoro`; Pregled 16.25, #1627) | croatiadata (prevzel od partyslo) | `dodelava/ngorongoro-dan-dirke` | #1729 | C (Matej 9. 12.), Ready; združi neodvisno |
| Bathurst, Avstralija: dodelava po merilu (prelet proge, P1003) | biketraveler | `dodelava/bathurst-merilo` | #1723 | v delu 9. 12. |
| Kotor, Črna gora: dan dirke (Pregled 16.25, #1627) | biketraveler | `dodelava/kotor-dan-dirke` | #1713 | v delu 9. 12. |
| Izoard, Francija: dodelava z dnem dirke (`js/world-izoard-dan.js`) | partyslo | `dodelava/izoard` | #1248 | v delu 18. 12.: spojen `main`, proračun telefona. Živa pot je #1248 (#1323 ima starejši Izoard). |
| LEVK v enem PR: notranjost, motorni prostor in podvozje (samo `js/cars/levk.js`) | partyslo | `podvozje/levk` | #2023 | 22. 12.: vsebuje #1926 in #1978 ter svež `main`; kabina v notranjem bloku: zunaj 1400 / Visoki 1422 (kot `main`), notri 1161 / 1708 (meja 1400 / 1750). Čaka CI in Združevanje |
| VRAN 01: podrobna notranjost (raven Kolibrija; samo blok notranjosti v `js/cars/vran.js`) | partyslo | `notranjost/vran` | #1912 | koda narejena, 22. 12. spojen svež `main`; čaka CI in združitev; meja trikotnikov za notranjost čaka odločitev uporabnika; golden samo v Actions. |
| Motorni prostor VRANA (`vran`) na ravni KOLIBRIJA: V8 in vse okrog njega; samo notranji blok v `js/cars/vran.js` | partyslo | `masina/vran` | #1967 | nadomešča ga #2002 (vsebuje ta motor); po združitvi #2002 se zapre. |
| VRAN 01 (`vran`): motorni prostor, notranjost in dno za pogled od spodaj (notranji blok; `js/cars/vran.js`); nadomesti #1967 | partyslo | `podvozje/vran` | #2002 | 22. 12.: v meji 1400 / 1750 (znotraj 1399 / 1750, zunaj 971 nespremenjeno), spojen svež `main`; na `main` po #1912; pogled od spodaj pride z #1966 |
| GAD 7L: podrobna notranjost (raven Kolibrija, odprt kokpit; samo `js/cars/gad.js`); na `main` za #1885 | jure.kopac26 | `notranjost/gad` | #1897 | Ready 22. 12.: notranjost narejena, svež `main` z #1885 vlit, povezani testi; čaka CI in Združevanje |

## Različica 1.0 (odločitev uporabnika 7. 11. 2026)
- Nova mapa, misije in vse zraven: **različica 2.0**, pred izidom gumb NEUPORABNO (9. 11.).
- ~~70 pravih prog~~ (zamenjano 1. 12., O-1-14: cilj 1.0 = obstoječe proge, posodobljene) do 23. 12. 2026, **45 avtov** (4. 12.); vsi avti na raven KOLIBRIJA pred Trki; vrstni red: Dež in sneg + garaža → #480 + #626 → 30 avtov → #569 + #494 → Trki + Poškodbe → #246 → grafika → nove proge → 5 tovornjakov (~20. 12.).
- Boljša grafika. **Prednost: fizika (samo trki) in grafika**; nove proge tečejo naprej (partyslo); več agentov samo za trke. Fizika vožnje se ne spreminja.
- **Japonska**: ostane Hakone; Suzuka in Irohazaka sta testni (na `main` od #569).
- **Mejniki**: 23. 12. obstoječe proge posodobljene (od 15. 12. samo proge in popravki), nato brez novih funkcij; 15. 1. 2027 kandidat; 1. 2. 2027 izid; testne proge se pred izidom izbrišejo.
- **Nove proge ustavljene** (12. 11. ob ~19.00 in 11. 11. ob ~12.35): nobena seja ne začne nove proge brez datoteke, dokler je uporabnik ne potrdi znova (tudi 10 od Hải Vâna do Batangasa); proge z datoteko (#569, #494, osnutki) ostanejo. Opomnik za pregled: 30. 11. ob 10.25. **13. 11. potrjene** (`docs/nove-proge-1-0.md`, »Potrditve 13. 11. 2026«): 9 novih prog, 4 s prepadom, Aguascalientes, Koli, Longyearbyen, Mujib in Irishtown (70 od 70; rezervi Chamarel in El Castaño); Envalira 1. 12.
- **Proge gredo na `main` čim prej** (od 16. 11., odločitev uporabnika ob ~2.52; »Nov vrstni red 16. 11. 2026« spodaj), za njimi nova mapa z misijami (zaustavljene do 2.0). Vrstni red sme premikati tudi Matej (objavi na tabli #382, uporabnik prekliče).

## Urnik do 23. 12. (Matejeve odločitve 5. 12.)
- **biketraveler**: 6.–15. 12. Atlas s pokali na stopnjah (O-28-2 »v Atlasu«), brez gumba START; v karieri vsak avto vsaj enkrat. 16.–22. 12. realizem grafika.
- **partyslo**: 6.–7. 12. optimizacija po progah; 8.–9. izletna cona; 10.–11. redčenje gozda; 12.–13. table; 14.–22. 12. realizem. Vzporedno ločena seja Fable za trke (#608, #1391, #1061) do 15. 12., nato popravki trkov.
- **croatiadata**: 6. 12. testi; 7.–9. lestvica na Cloudflare (rok 9. 12.); 10. slike za realizem; 11.–13. vozila; 14.–15. promet; 16.–21. realizem; 22.–23. 12. vpis za Play (testerje ima Matej).
- **jure.kopac26**: koordinacija; seje s kodo po pravilu porabe, ne trki (trke vodi partyslo, 4. 12.).
- Realizem Matej potrdi po skupinah s slikami 12. 12. Priprava izida 23. 12.–15. 1. Vozila, trki, optimizacija, promet in Atlas na `main` do 15. 12. (O-28-3).

## Združeno 30. 11.
- **#1248** Izoard (9. 12., P903): svet 991k → 888,5k oglišč (meja ~900k; redkejše obcestje bt7/bt46, melišča, gamsi), slike 3000 m. Pripravljeno za pregled, golden samo prek `golden.yml`.
- **#1324** (f25123f): popravek rdečega `main` (fleet in nring proračun). **#1205** Kanaba (c0235be), **#1277** Avti (4cb3a5e): združena ob zeleni GitHub rundi.
- **#608** Trki preskočen: `tests/longyearbyen.test.js` »every car stands in a slot of its own« rdeč samo na #608 (avta 57 in 56 na -2.2).

## Zaključeno 9. 12. (PR združeni ali zaprti, vrstice iz vrste)
- **Združeni:** #862 Zbirna Realizem bt (ae956a9, 4. 12.), #1068 Profil igralca (23a8537, 4. 12.), #1085 Zbirka realizem ostanki (b1b5927, 2. 12.; vpisana dvakrat, 10.19 in 10.23), #1615 Komentator (cc4cd2d, 9. 12.), #1562 Bâlea (2e418ed, 9. 12.).
- **Zaprti brez združitve (osnutek ali zbirna):** #779 Realizem E (25. 11.), #1011 (25. 11.), #1243 Tianmen (2. 12.), #1030 telefon (4. 12.), #1169 meni kamera 1 (8. 12.).

## Pravila
- **Pred združitvijo**: `git fetch origin main && git show origin/main:docs/vrsta.md`; združi samo, če je tvoj PR prvi ali pred njim ni nikogar zelenega.
- **Nov PR** se vpiše na konec vrste in ostane osnutek; hitri popravki rdečega `main` gredo na začetek.
- **Po združitvi** seja svojo vrstico izbriše in obvesti naslednjega.
- Koordinacija računa vrsto ureja; pri sporu obdrži vrstice obeh strani.
- **Pospešitev vrste (Matej 18. 11., komentar 6987073576, točke 1–4):** PR z rdečim krogom ali konfliktom Združevanje **preskoči**, ga da na konec vrste in nadaljuje; popravi ga nova seja s kodo. Najprej majhni PR brez konfliktov, PR s konflikti (npr. #671, #605) pozneje; vrsta teče, medtem ko se konflikti rešujejo. Konflikte rešuje takoj čakajoči PR sam (spoji svež `main`), ne šele v vrsti. Brez ponavljanja krogov: zelen PR ne dobi novega kroga zaradi `main`; konflikti samo v žigih, seznamih testov in kazalu se spojijo brez novega kroga.
- **Zbirne veje** (`zbirna/<ime>`): en PR, en krog; vodja spoji `main` (`node tools/stamp.js --merge`), požene `npm run test:related` in `node tools/stamp.js --check`; člene zapre po združitvi; padel del gre ven. Proge so vedno zadnje.
- **Osnutek do vrste**: »Ready for review« samo prva dva; ostali osnutki; označen PR zunaj prvih dveh vrne v osnutek koordinacija.
- **Prevzem dela ob koncu porabe**: predaja v opisu PR, vpis na konec vrste s pripisom »prevzame račun N«, ustavitev; PR pripelje seja Združevanje računa N; večje kode samo ob dovolj porabe.

## Zaloga (UKAZ 1.45, stanje 9. 12. ob ~1.00; odprti PR po oznaki `v-delu:<račun>`)
Pred zagonom seje na PR dodaj oznako `v-delu:<račun>`; PR z oznako drugega računa ne jemlji. Natančen seznam: `gh api 'repos/jurekopac26-beep/dirkaska-igra/issues?labels=v-delu:<račun>&state=open'`.

| PR / tema | Račun (`v-delu`) | Stanje |
|---|---|---|
| 76 PR: dodelave prog, zbirne, promet, fizika, pošta (npr. #1665, #1664, #1663, #1649, #1612) | partyslo | 68 osnutkov, 8 Ready |
| 42 PR: dodelave prog, zbirka komentator, pošta (npr. #1657, #1656, #1655, #1615, #1611) | biketraveler | 26 osnutkov, 16 Ready |
| 28 PR: dodelave prog, meni kamere, pregled vej (npr. #1643, #1642, #1640, #1626) | croatiadata | 9 osnutkov, 19 Ready |
| 15 PR: dodelave prog, pošta, Trki #608 (npr. #1646, #1645, #1641, #1621, #608) | jure.kopac26 | 12 osnutkov, 3 Ready |
| 126 PR brez oznake (npr. #1667, #1666, #1635, #1628, #1624) | — (nihče; pred zagonom dodaj oznako) | 106 osnutkov, 20 Ready |

## Načrtovano (teme pred začetkom dela)
Pred novo temo jo vpiši sem in preveri, da je ni že tu ali v odprtih PR; ob osnutku PR vrstico izbriši.

| Tema | Račun | Kdaj / pogoj |
|---|---|---|
| Kamera za avtom, tla ob cesti, skupina 103: Batangas (prvi prehod), Río Hondo (stoječe ob slamnati travi) (`js/world-chase-bt103.js`) | biketraveler | PR #1143, osvežen z `main` 3. 12.; vprašanje `chase-skupina-103` |
| Kamera za avtom, tla ob cesti, skupina 98 (nadaljnji prehod): Pembrey, Quezaltepeque (`js/world-chase-bt98.js`) | biketraveler | PR #1146, vprašanje `chase-skupina-98` 26. 11. |
| Kamera za avtom, tla ob cesti, skupina 99 (nadaljnji prehod): Štajerska, Sa Calobra (`js/world-chase-bt99.js`, veja `grafika/chase-bt99`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-99` |
| Zbirka: optimizacija (9 prog), PR #1624, osvežena na svež `main` 9. 12. | biketraveler | čaka na zeleni CI; golden samo v Actions. |
| Kamera za avtom, tla ob cesti, skupina 117: Hakone (PR #1171, `grafika/chase-bt117`) | biketraveler | Ready 9. 12.; main spojen, test:related 17/17; golden `perf.json` (gneča Spa) osveži golden.yml. |
| Kamera za avtom, tla ob cesti, skupina 52 (drugi prehod): Koli, Pikes Peak (makadam) (`js/world-chase-bt52.js`) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 43 (drugi prehod): Luanda, Portobelo (`js/world-chase-bt43.js`, v #821) | biketraveler | PR #884, vprašanje `chase-skupina-43` 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 49 (drugi prehod): Montréal, Spa (barve tal v `js/world-montreal.js`, `js/world-spa.js`, v #821) | biketraveler | PR #890, vprašanje `chase-skupina-49` 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 50 (drugi prehod): Killar, Ngorongoro (`js/world-chase-bt50.js`, v #821) | biketraveler | PR #892 (na #821), vprašanje `chase-skupina-50` 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 56 (drugi prehod): Kildare, El Jem (`js/world-chase-bt56.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 58 (drugi prehod): Gudauri, Montréal (`js/world-chase-bt58.js`, #902 na zbirno) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-58` |
| Kamera za avtom, tla ob cesti, skupina 61 (tretji prehod): Harju, Katu-Jaryk (`js/world-chase-bt61.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 73 (drugi prehod): Porto Moniz, Savusavu (`js/world-chase-bt73.js`, na zbirno #821) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-73` |
| Kamera za avtom, tla ob cesti, skupina 75 (tretji prehod): Ujarrás, Rio do Rastro (`js/world-chase-bt75.js`, na zbirno) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-75` |
| Kamera za avtom, tla ob cesti, skupina 74: Hiva, Luanda (`js/world-chase-bt74.js`, na zbirno) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-74` |
| Kamera za avtom, tla ob cesti, skupina 78 (drugi prehod): Pembrey, Kanaba (`js/world-chase-bt78.js`, na zbirno) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-78` |
| Kamera za avtom, tla ob cesti, skupina 76 (tretji prehod): Isuna, Portobelo (`js/world-chase-bt76.js`, na zbirno) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-76` |
| Kamera za avtom, tla ob cesti, skupina 79 (tretji prehod): Livorno, Lombok (`js/world-chase-bt79.js`, na zbirno) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-79` |
| Kamera za avtom, tla ob cesti, skupina 96: Lusail, Mapileng (`js/world-chase-bt96.js`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-96` |
| Kamera za avtom, tla ob cesti, skupina 82 (drugi prehod): Seul, Pikes Peak makadam (`js/world-chase-bt82.js`, na zbirno) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-82` |
| Kamera za avtom, tla ob cesti, skupina 100: Savusavu, Seul (`js/world-chase-bt100.js`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-100` |
| Kamera za avtom, tla ob cesti, skupina 83 (drugi prehod): Montréal, Pikes Peak (makadam) (`js/world-chase-bt83.js`, na zbirno grafika-chase-bt) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-83` |
| Kamera za avtom, tla ob cesti, skupina 88: Aguascalientes, Bâlea (`js/world-chase-bt88.js`, veja `grafika/chase-bt88`, osnutek PR na `main`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-88` |
| Kamera za avtom, tla ob cesti, skupina 92 (nadaljnji prehod): Izoard, Kanaba (`js/world-chase-bt92.js`, veja `grafika/chase-bt92`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-92` |
| Kamera za avtom, tla ob cesti, skupina 102: Vaoala (prvi prehod), Zandvoort (četrti prehod) (`js/world-chase-bt102.js`, veja `grafika/chase-bt102`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-102` |
| Kamera za avtom, tla ob cesti, skupina 105: Kågeröd, Koli (`js/world-chase-bt105.js`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-105` |
| Kamera za avtom, tla ob cesti, skupina 117: Hakone (`js/world-chase-bt117.js`, veja `grafika/chase-bt117`, za #1079) | biketraveler | pripravljeno 27. 11.; vprašanje `chase-skupina-117` |
| Kamera za avtom, tla ob cesti, skupina 81 (drugi prehod): El Jem, Killar (`js/world-chase-bt81.js`, na zbirno #821) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-81` |
| Kamera za avtom, tla ob cesti, skupina 93 (nadaljnji prehod): Kildare, Koror (`js/world-chase-bt93.js`, osnutek PR na `main`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-93` |
| Kamera za avtom, tla ob cesti, skupina 94: Kotor (četrti prehod), Krásna Hôrka (prvi prehod) (`js/world-chase-bt94.js`, veja `grafika/chase-bt94`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-94` |
| Kamera za avtom, tla ob cesti, skupina 106: Sakhir, Silkeborg (`js/world-chase-bt106.js`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-106` |
| Kamera za avtom, tla ob cesti, skupina 109 (nadaljnji prehod): El Jem (`js/world-chase-bt109.js`, osnutek PR na `main`); Ghoufi izpuščen zaradi #1078 | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-109` |
| Kamera za avtom, tla ob cesti, skupina 37 (drugi prehod): Sakhir, Seul (`js/world-chase-bt37.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 39 (drugi prehod): Pembrey, Pikes Peak (`js/world-chase-bt39.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 33: Aguascalientes, Bathurst (`js/world-chase-bt33.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 36 (drugi prehod): Ghoufi, Harju (`js/world-chase-bt36.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 34: Zandvoort, Ujarrás (`js/world-chase-bt34.js`, drugi prehod, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 41 (drugi prehod): Biķernieki, Buriram (`js/world-chase-bt41.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 38 (drugi prehod): Canaries, El Jem (`js/world-chase-bt38.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 68 (drugi prehod): Quezaltepeque, Kildare (`js/world-chase-bt68.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 71 (drugi prehod): Chapman's Peak, Mombasa (`js/world-chase-bt71.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 35 (drugi prehod): Medeu, Mombasa (`js/world-chase-bt35.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 42 (drugi prehod): Hiva, Isuna (`js/world-chase-bt42.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 26: Bâlea, Furka (`js/world-chase-bt26.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 60 (drugi prehod): Seul, Biķernieki (`js/world-chase-bt60.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 64 (drugi prehod): Cusco, Ghoufi (`js/world-chase-bt64.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 67 (drugi prehod): Koror, Aguascalientes (`js/world-chase-bt67.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 27: Kotor, Koror (`js/world-chase-bt27.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 23: Portobelo, Aguascalientes (`js/world-chase-bt23.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 40 (drugi prehod): Kågeröd, Kanaba (`js/world-chase-bt40.js`, #880, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 107 (četrti prehod): Cusco, Kågeröd (`js/world-chase-bt107.js`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-107` |
| Kamera za avtom, tla ob cesti, skupina 65 (tretji prehod): Bathurst, Kågeröd (`js/world-chase-bt65.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 20: Medeu, Ngorongoro (`js/world-chase-bt20.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 19: Harju, Koli (`js/world-chase-bt19.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 18: Livorno, Montréal (`js/world-chase-bt18.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 89: Bathurst, Biķernieki (`js/world-chase-bt89.js`, veja `grafika/chase-bt89`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-89` |
| Kamera za avtom, tla ob cesti, skupina 90 (tretji prehod): Buriram, Canaries (`js/world-chase-bt90.js`, veja `grafika/chase-bt90`) | biketraveler | pripravljeno 26. 11., PR #1141; vprašanje `chase-skupina-90` |
| Kamera za avtom, tla ob cesti, skupina 91 (nadaljnji prehod): Furka, Gudauri (`js/world-chase-bt91.js`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-91` |
| Kamera za avtom, tla ob cesti, skupina 95: Llogara, Lombok (`js/world-chase-bt95.js`, veja `grafika/chase-bt95`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-95` |
| Kamera za avtom, tla ob cesti, skupina 97 (nadaljnji prehod): Medeu, Mombasa (`js/world-chase-bt97.js`, veja `grafika/chase-bt97`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-97` |
| Kamera za avtom, tla ob cesti, skupina 101 (Sosnová tretji prehod, Tapini prvi): Sosnová, Tapini (`js/world-chase-bt101.js`, veja `grafika/chase-bt101`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-101` |
| Kamera za avtom, tla ob cesti, skupina 108 (tretji prehod): Pikes Peak makadam, Rio do Rastro (`js/world-chase-bt108.js`) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-108` |
| Kamera za avtom, tla ob cesti, skupina 111 (četrti prehod): Isuna (`js/world-chase-bt111.js`, `grafika/chase-bt111`); Hiva izpuščena, obcestje ji spreminja #1079 (partyslo) | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-111` |
| Kamera za avtom, tla ob cesti, skupina 112 (nadaljnji prehod): Killar (`js/world-chase-bt112.js`); Luanda izpuščena, njeno obcestje spreminja #862 | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-112` |
| Kamera za avtom, tla ob cesti, skupina 114 (nadaljnji prehod): Ngorongoro (`js/world-chase-bt114.js`); Nürburg izpuščen, obcestje ima #1078 | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-114` |
| Kamera za avtom, tla ob cesti, skupina 115 (četrti prehod): Ujarrás (`js/world-chase-bt115.js`, veja `grafika/chase-bt115`); Portobelo izpuščen zaradi #1080 | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-115` |
| Kamera za avtom, tla ob cesti, skupina 116 (tretji prehod): Ella (`js/world-chase-bt116.js`); Tuzla izpuščena, ker njena tla spreminja #1099 | biketraveler | pripravljeno 26. 11.; vprašanje `chase-skupina-116` |
| Pregled kode z več agenti za #289 in #319 | 3 | v delu (5. 11.) |
| Redčenje gozda na pravih progah | 1 | biketraveler (prevzem 8. 12.), #1590: Matej je izbral gostoto B (45 %, krošnje ×1,4, od 35 m za ograjo) na šestih progah (Kanarski otoki, Ella, Koror, Savusavu, Medeu, Llogara). Spoj z `main` 9. 12. razrešen (golden iz `main`), pripravljen za pregled; golden po spoju osveži `golden.yml`. |
| Ljudje ob progi in grafika (`docs/ljudje-predlogi.md`) | partyslo | ko uporabnik reče; po #400; pred novimi progami |
| Realizem E · Cesta in predmeti (`docs/realizem.md`), 15 prog v skupinah, ~23 sej | po tedenskem načrtu | **na `main` prvi** med realizmi, E → S → G (`js/world.js`) |
| Realizem E · prave širine stranskih cest, bele črte in oznake na križiščih (odločitev uporabnika 23. 11. 2026; veja `realizem/e-stranske-sirina`, osnutek #1025) | jure.kopac26 | v delu od 23. 11.; odločitev 1, 3, 4, 5 in B2 izvedena 24. 11. (slike zdaj in potem na strani, odprto vprašanje `e-obcestje`), na `main` za #779 |
| Realizem S · Stavbe, ~21 sej | po tedenskem načrtu | za E; brez zamrznjenih prog (O-6-2) |
| Realizem G · Rastje in teren, ~16 sej | po tedenskem načrtu | za S |
| Realizem P · Poškodbe skupaj s Trki (#608), ~16 sej | biketraveler | takoj po #480, 30 avtih in #569 + #494; na `main` ~7. 12. |
| Nove proge za 1.0 (`docs/nove-proge-1-0.md`), vse v enem PR | partyslo, croatiadata | potrjene 13. 11. (glej zgoraj); brez izletne cone se ne začnejo, razen 4 prog s prepadom (ograja na strani prepada) |
| Vreme med dirko (`docs/vreme-med-dirko.md`) | partyslo | po kodi za Dež in sneg, #284 + #296, #390 |
| Hitro nalaganje, korak 2 (I17; #758 s #767 in #725; od 17. 11. ob ~2.57 prevzame croatiadata) | croatiadata | po zbirnih A (#583) in B (#579) |
| Garaža z Dež in sneg v eni zbirni veji: animacije (8 plošč, #546) | biketraveler | prednost; pred `main` ok na posnetku |
| **Prevzem dela 17. 11. 2026** (odločitev uporabnika 17. 11. 2026 ob ~2.57, tabla #382): KOLIBRI #480 (s #661 in #662) vodi **partyslo**; Hitro nalaganje #758 (s #767 in #725) vodi **croatiadata**; **biketraveler dela samo Trke #608** | partyslo, croatiadata, biketraveler | takoj; predaja v opisih PR |
| Avti na raven KOLIBRIJA: preostalih 13 v #480 (+ #626; s #661 in #662 od 17. 11. ob ~2.57 prevzame partyslo) | partyslo | pred Trki; na `main` ~17. 11. |
| **30 avtov na raven KOLIBRIJA** (`docs/avti-kolibri.md`, »Prednost: 30 avtov«; od 17. 11. partyslo) | partyslo | po #480, pred Trki; ~47 h, ~25. 11. |
| 4 novi tovornjaki (TITAN PLIN odpade 13. 11.; + 1 posebno vozilo po izbiri seje, najprej slika = 50 avtov) z mesti za dele ob izdelavi | biketraveler | za grafiko; na `main` ~20. 12. |
| Analiza kroga (I12) | biketraveler | v delu od 8. 11.; pred progami |
| Samodejno zaviranje pred ovinki za začetnike (I10), PR #679 | biketraveler | Ready 9. 12.; svež `main` spojen, CI čaka; vprašanje o oznaki rekordov |
| Vrstica podatkov na izbiri proge (`docs/meni-izbira-proge.md`) | jure.kopac26 | na `main` (`js/menu.js`, `DIFFS`, `ROW_MODES`) |
| Svetovna lestvica (`docs/svetovna-lestvica.md`), seje 1–6 (#672) | jure.kopac26, croatiadata | po tedenskem načrtu; za izid 1. 2. 2027 |
| Zima na severu: Silkeborg, Kågeröd (po N1 #485) | po načrtu 9. 11. | ko je N1 na `main` |
| Prvi zagon z angleškim menijem (I2), samo preizkus (#673) | jure.kopac26, croatiadata | po tedenskem načrtu |
| Najboljše vožnje: 10 najboljših `.rrp` na progo, gumb »Deli 10 najboljših« | jure.kopac26 | po #650; ~14. 11. |
| Napaka posnetka po cilju (za #663): `replayEnd` ne povrne tekmecev | jure.kopac26 | na `main` (#1184): `replayStart` shrani vse avte, `replayEnd` jih povrne; #663 ga uporablja |
| **Police chase, stran Police** (`docs/meni-izbira-proge.md`) | jure.kopac26 | ~12–16 h, za menijem; ~20. 11. |
| Test s prijatelji: štetje igranja | jure.kopac26 | na `main` (`js/tester.js`, `docs/test-s-prijatelji.md`) |
| 10 novih prog z znamenitostjo ob cesti (model iz Blenderja, skupni nalagalnik `.glb`; odločitev uporabnika 15. 11. 2026 ob ~4.40 prek Mateja: »namesto 5 novih prog naredi 10 novih prog, vse naj imajo uporabo blenderja«): proga 1 Luanda in skupna pot (#711), proge 2–7 jure.kopac26 na veji `proge/luanda`, 8–10 biketraveler | jure.kopac26, biketraveler | v delu (#711) |
| Odprte ceste: predaja na začetku ravnine, tik za tekmecem (popravek uporabnika 14. 11. ob ~16.45; Chapman's Peak, Bâlea, Tianmen in Rio do Rastro dobijo start na začetku ravnine, proge krajše) | jure.kopac26 | na `main` (#698; `def.start` na vseh štirih) |
| Kariera za 1.0 (odločitev uporabnika 19. 11. 2026 ob 10.35 prek Mateja, tabla #382, komentar 7005268592; načrt `docs/kariera-1-0.md`, zbirna veja `kariera-1-0`, deli A–D) | partyslo | del A (logika, #792) na `main` 23. 11. v zbirki meni #1022. Naslednja sta B in C. |
| **Boksi na vseh krožnih progah** (odločitve uporabnika 13. 11. 2026 ob ~23.40 »vsa dirkališča naj imajo bokse« ter 14. 11. ob ~0.05 »samo dirkališča, ki so v krogu, imajo bokse« in »gorske in odprte ceste: tam jih ne delamo«): bokse (boksarska steza, stavba z boksi, mehaniki) po vzoru Spa (`pit`, `pitRow`) dobijo prave krožne proge brez njih: Livorno, Nürburg (na `main`), Hakone, Kildare, Sosnova (#569); odprte ceste in kronometri ne; start odprtih cest: 3 predlogi v slikah za uporabnika; testne in proge na odločanju ne; obremenitev v mejah; proge, Opus z eno sejo | jure.kopac26 | ko #569 pride na `main` in je prostor za sejo s kodo; pred `main` slike zdaj/potem (kamera za avtom) |
| Nova proga: Poljska (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | v delu 25. 11. |
| Nova proga: Chamarel, Mavricij (rezerva uporabnika 13. 11.; veja `proga/chamarel`) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Bosna in Hercegovina (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Ciper (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Šipka, Bolgarija (A Šipka, B Trigrad, C Melnik na strani Odločitve) | partyslo (rezerva croatiadata) | PR #1095 (osnutek, podatki A); čaka »ok« (kartica proge-bolgarija-pot) |
| Nova proga: Armenija (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11. |
| Orodje za prekrivanje `tools/prekrivanje.mjs` (odprti PR z isto progo ali datoteko, račun lastnika; `docs/odlocitve.md`, »Brez dvojnega dela«, točka 3) | croatiadata | #1089 osnutek, test OK 25. 11. |
| Nova proga: El Castaño, Venezuela (rezerva uporabnika 13. 11.; pot in zanimivosti na kartici Odločitve, veja `proga/el-castano`) | partyslo (rezerva croatiadata) | v delu od 25. 11. |
| `test:related`: nadaljevanje po prekinitvi, razporeditev (`tests/run.js`, veja `ci/related-pospesi`) | biketraveler | PR #1541, CI zelen; ukaz Mateja 9. 12. »HITREJE« |

## Vrsta (vrstni red od 7. 11. 2026 ob 17.00)

**Nov vrstni red 16. 11. 2026** (odločitvi uporabnika 16. 11. 2026 ob ~2.47 »uporabi vse 4 predloge« in ob ~2.52 »Sprememba. Proge naj gredo na main cimprej«, prek Mateja; `docs/odlocitve.md`, »Seje«; velja pred načrtom 11. 11. in tabelo spodaj, kjer si nasprotujeta). En PR naenkrat na `main`, »Ready for review« imata samo prva dva v vrsti; vsak račun ima eno sejo Združevanje.
1. Majhni PR, ki zmanjšajo spore (jure.kopac26 po vrsti): #698 Popravki 15. 11. (združen) → zbirni PR pravil 12.–17. 11. (#664 + #674 + #701 v enem, odločitev uporabnika 17. 11. ob ~3.00: pravila enkrat na dan) → #709; majhni PR drugih računov enako, po vrsti na tabli.
   Vrstni red (seja Združevanje, 16. 11.): #698 → #569 → zbirni PR pravil (#664 + #674 + #701) → #709 → #669 → #657/#678 (nikoli hkrati; #669 pred #678) → #663 → #670 → #702; #668 za #657. #671 in #675 gredo skupaj s #569.
2. **Proge: #569 (vse proge, z #494)**, jure.kopac26: ne čaka več na Trke (#608); mesto med prvima dvema dobi takoj, ko je pripravljen (svež `main`, oznake `pending` in `test`, povezani testi), vzporedno z majhnimi PR iz točke 1. Drugi računi svoje pripravljene proge zberejo v en PR na račun in ga vpišejo sem.
3. Zbirne veje, ena na temo (`zbirna/<ime>`, vodi račun teme): Hitro nalaganje (#514 in koraki, biketraveler), Realizem G (#669 in proge), Realizem S (#668 in proge), Realizem E (#657, #678), Svetovna lestvica (#672, #688, #743), Prvi zagon (#673). Pregled z več agenti enkrat na zbirno vejo.
4. Ostale teme po načrtu 11. 11. spodaj; Trki + Poškodbe (#608), ko so pripravljeni; Preleti (#246) ostanejo za Trki, dokler uporabnik ne reče drugače.
5. Nova mapa in misije zadnje.

**Načrt 12. 11. ob ~19.30** (Matej; velja pred 11. 11.): #569 + #494 (29 prog) na `main` ~15.–16. 11. takoj po meniju (pravih 44); 9 dirkališč iz #547, #591, #619 ~25. 11. (53); vse razen novih prog ~16. 12.; do 70 manjka 17; ob potrditvi seznama do ~15. 11. ~18. 12., ob potrditvi 30. 11. 70 do 23. 12. ni verjetnih.

**Načrt 11. 11.** (Matej, komentar 6793233105), vse na `main` ~16. 12.:
1. Dež in sneg (#647), biketraveler, ~12. 11.
2. Samsung temni način (#656) + ikona, jure.kopac26, ~13. 11. po »ok«
3. Kamera in meni (#650), jure.kopac26, ~13. 11. po »ok«
4. (združeno v 2.)
6. Najboljše vožnje, jure.kopac26, ~14. 11.
7. Mesta za dele (#480 + #626) in 30 avtov KOLIBRI, partyslo (od 17. 11.), ~25. 11.
8. (združeno v 7.)
9. Trki + Poškodbe (#608), biketraveler, ~5. 12.
10. Proge v dveh delih: #569 + #494 popravljene ~17.–20. 11.; nove proge potrjene 13. 11. (19 prog do 70), partyslo in croatiadata
11. Preleti (#246 s preleti iz #753), partyslo: **čim prej** (vrstica 10.12; #569 je že na `main`; odločitev uporabnika 16. 11. 2026 ob ~3.45 prek Mateja, tabla #382, komentar 6905955445; en PR: Matej, tabla #382, komentarja 6956629243, točka 1, in 6957630615)
12. Grafika (E, S, G), jure.kopac26 in partyslo, ~8. 12.; 21 PR grafike prog na `main` 23. 11. v zbirki #1021.
13. 5 tovornjakov, biketraveler, ~16. 12.

**Manj sklopov** (11. 11., `docs/varcevanje.md`): #480 in 30 avtov v eni zbirni veji; Chapman, Samsung in ikona v enem PR; osnutki prog se zaprejo, ko so v #569; PR vodi do `main` seja Združevanje.

**Poraba do resetov**: jure.kopac26 95 % do ned 15. 11., nato stoji do 10.00, do 3 seje s kodo; biketraveler do 3 seje (do ned 15. 11. 12.00 do 4), cilj 100 %; partyslo do čet ~15.00 1 seja s kodo, reset pet 03.00.

| # | Pull request | Kaj | Račun | Stanje |
|---|---|---|---|---|
| 10.19 | — Grčija, nova proga (rezervacija) | ena nova proga iz Grčije, 2–3 predlogi na strani Odločitve; veja `proga/<id>`; proga, zato zadnje | partyslo (rezerva croatiadata) | raziskava od 25. 11. |
| 10.20 | #672 Svetovna lestvica 1: ponovljivost | igra zapiše vnos vožnje (`js/vnos.js`), `tools/lestvica-preveri.mjs` ga ponovi v Node; fizika vožnje nespremenjena. | croatiadata | svež `main` spojen 9. 12., `Vnos.MAXH` 16 MB; Ready for review |
| 10.20 | #688 Svetovna lestvica 2: strežnik | strežnik za lestvico (`streznik/svetovna-lestvica`), drugi v verigi #672 → #688 → #743; fizika vožnje se ne spremeni | partyslo | svež `main` spojen 19. 12. (#672 je na `main`); naslednji #743 |
| 10.20 | — Meni: uvod 8 prog (rezervacija) | `window.INTRO` (država, glasba, vrh, oznake) za Kildare, Furka, Tuzla, Mombasa, Sa Calobra, Silkeborg, Aguascalientes, Ngorongoro; veja `nove-proge/meni-uvod` (odločitev uporabnika 26. 11. ob 12.33, #382 7190873788) | partyslo | v delu od 26. 11. |
| 10.19 | #1086 Meni: zvoki uvoda se odklopijo | `make()` v `js/menu.js` je za vsak uvod pustil priklopljen Audio in vozlišča (pregled 22. 11.); `free()` ob koncu, test `menu-zvok` | biketraveler | osnutek, svež `main` (25. 11.) |
| 10.22 | #1236 | Dodelava: Mã Pí Lèng, Vietnam (`dodelava/mapileng`) | biketraveler | popravek rdečih testov; svež `main` spojen 9. 12. |
| 10.27 | #1629 | Meni: preleti kamere 2 (`meni/kamere-1`, sklad #1194 → #1629 → #1635) | biketraveler | 12. 12.: spojen svež `zbirna/meni-bt-28-11` (= `main`), `js/routes.js` po progah; Ready in združitev prepusti Združevanju. |
| 10.25 | #1314 | Promet brez kolesarjev in motoristov (`promet/brez-kolesarjev`; odločitev 29. 11.) | partyslo | osnutek, testi zeleni; »Ready for review« ob mestu med prvima dvema, pred združitvijo svež `main`. |
| 10.26 | #1169 | Meni, kamera 1: proga cela od začetka, zemljevidi 12 prog (`meni/kamera1`) | partyslo | osnutek, testi zeleni; »Ready for review« ob mestu med prvima dvema, pred združitvijo svež `main`. |
| 10.27 | #1585 | Zbirna grafika chase ostanki: #1133, #1143, #1174, #1023 (`zbirna/grafika-chase-ostanki`) | partyslo | »ok« za slike 21. 12. (kartica `grafika-1585-2112`); 22. 12. spojen svež `main`. Čaka `golden.yml` (world, perf) in odločitev o »Zaščitah«. |
| 10.27 | #1385 | CI: opis PR (Lastnik, Predaja) in oznaka v-delu (`tools/opis-pr.js`) | biketraveler | Ready 9. 12.; spojen z `main`, testi zeleni. |
| 10.27 | #1196 | Dodelava proge Luanda, Angola (`dodelava/luanda`) | biketraveler | Matej odobril za Združevanje, ko je CI zelen; pregled 9. 12. (jure.kopac26): komentator brez imena trga po lokalu. |
| 10.28 | #1573 | Kariera Atlas: tovorni depo in letališče na zemljevidu #1572 (`kariera/atlas-mesta`, na `kariera/atlas-izvedba`) | biketraveler | Ready for review; dirka depoja (11. 12.) in TV snemanje letališča (helikopter, letalo) priklopljena. Ostane: podnaslov P905, angleški zemljevid z #1572. |
| 10.27 | #673 Prvi zagon: stikalo jezika | Na zaslonu »Prvič na cesti« stikalo Slovenščina · English ob naslovu in slike na vseh izbirah (izbira B, »ok« 28. 11.). | biketraveler (O-2-17) | 9. 12.: svež `main` spojen, ožji krog; ostalo CI, Ready. |
| 9. 12. | #1557 | Žive meje in zid ob cesti (`realizem/izvedba-zivice`) | biketraveler | Ready for review; `main` spojen, golden world/perf vzet iz `main`, osvežitev samo `golden.yml`. |
| 10.27 | #1593 | Prelazi: stari sneg poleti, »Sneg 2« privzeto (`realizem/izvedba-sneg`; odločitev 6. 12.) | biketraveler | golden osvežen, s kamere za avtom brez razlike; grafika, pred `main` »ok« na slikah v PR. |
| 10.27 | #1669 | Dodelava Sakhir, Bahrajn (`dodelava/sakhir-2`): komentator, zlat pesek, nočna luč s stebrov, dan dirke (P988, možnost C) | biketraveler | 9. 12. P988: dan dirke (redarji, gasilci, reševalci, helikopter T12), Matej 17.45: C privzeto. |
| 9. 12. | #1605 | Dodelava Cusco, Peru (`dodelava/cusco-2`) | biketraveler | slike s 3D modelom odobrene (»Ok, na main«); CI zelen po spojitvi z `main`, Ready for review. |
| 10.27 | #1578 | Komentator: Termas de Río Hondo, Argentina (`komentator/riohondo`) | biketraveler | Samo `comm` v `riohondo.js`; PREGLED ok. Če #1267 pride prej, na #1578 en sam blok `comm` s `main`. |
| 10.27 | #1562 | Dodelava proge Bâlea: koče, postaja žičnice, jezero po OSM (`dodelava/balea`, O-28-6) | partyslo | osnutek čaka »ok«; paket S in E narejena (9. 12., `3f94e6c`), spojen svež `main`, ožji krog zelen. |
| 10.28 | #1088 | Grafika: rezerva telefonskega proračuna Batangas, Río Hondo (`grafika/rezerva-batangas-riohondo-bt`) | croatiadata | osnutek; pogled nespremenjen, zlate vrednosti 2 prog. |
| 9. 12. | #1680 | Podaljšava: Cusco, Peru na ~1:30 (`podaljsava/cusco`) | jure.kopac26 | spojen svež `main` (merge, 9. 12.); čaka CI in Ready. |
| 10.27 | #1615 | Zbirka: komentator po progah, 15 prog (`zbirna/komentator`) | biketraveler | spojen svež `main`, rdeči Katu test je že popravljen na `main`; čaka zeleni CI. |
| 10.28 | #1589 | Zavetrje: tretja možnost »Samo s polnim plinom« v Nastavitvah, privzeto ostane Vklop (`fizika/zavetrje-poln-plin-2`; nadomešča #1062, odločitev 6. 12.) | jure.kopac26 | osnutek; `slip.test.js` 12/12, privzeto do bita kot `main`; pred združitvijo svež `main`. |
| 10.28 | #663 | Najboljše vožnje: 10 najboljših kronometrov na progo in vreme, deljenje `.rrp` (`najboljse-voznje`) | croatiadata | osnutek, testi zeleni 4. 12. na svežem `main`; »Ready for review« ob mestu med prvima dvema, »Squash and merge«. |
| 10.29 | #1276 | Nov avto KONDOR GT (super, FR; `avto-kondor`), vzporedno z JAZBEC R in VOLK RS | biketraveler | osnutek; ob konfliktu skupnih seznamov ohrani vrstice vseh treh avtov. |
| 10.27 | #1199 | Dodelava: Isuna, Butan (`dodelava/isuna`) | biketraveler | osnutek; svež `main` spojen 9. 12. (popoldne); Ready for review. |
| 10.28 | #1671 | Dodelava: Termas de Río Hondo, Argentina (zvoki okolja Gran Chaca; `dodelava/riohondo-2`) | biketraveler | Svež `main` spojen 9. 12. (P979), ožji krog in `stamp --check` zelena; Ready. |
| 9. 12. | #1274 | Grafika: luči prometa (`grafika/luci-prometa`) | biketraveler | Spoj `main`, perf.json iz `main`; Sa Calobra 295 klicev / 897 tisoč oglišč. Ready for review; lokalnih 9 od 18 brskalniških testov zelenih (20 min), ostalo CI. |
| 10.27 | #1526 | Pikes Peak: ovinek »Ovinek pod vrhom« (ime samo iz OSM; `pravno/pikes-ovinek`); odobril uporabnik 4. 12. | biketraveler | osnutek; spojen svež `main`, `test:related` 19/19 in `stamp --check` OK 4. 12.; »Ready for review« ob mestu med prvima dvema. |
| 10.27 | #1562 | Dodelava proge Bâlea: koče, postaja žičnice, jezero po OSM (`dodelava/balea`, O-28-6) | partyslo | osnutek čaka »ok«; paket S in E narejena (9. 12., `3f94e6c`), spojen svež `main`, ožji krog zelen. |
| 10.27 | #1615 | Zbirka: komentator po progah, 15 prog (`zbirna/komentator`) | biketraveler | spojen svež `main`, rdeči Katu test je že popravljen na `main`; čaka zeleni CI. |
| 10.27 | #1619 | Zbirna obcestje: #1535 in #1536 (obcestje B, brez podatkov v OSM, samo docs; `zbirna/obcestje`) | jure.kopac26 | pregledan 9. 12. (samo docs, brez kršitev); spojen svež `main`; »Ready for review« ob mestu med prvima dvema. |
| 10.27 | #1668 | Dodelava: Sosnová, Češka (`dodelava/sosnova-2`) | biketraveler | Ready for review 9. 12.; svež `main`, povezani testi zeleni (3/3), Matejev »ok« 9. 12. ob 4.06. |
| 10.27 | #1562 | Dodelava proge Bâlea: koče, postaja žičnice, jezero po OSM (`dodelava/balea`, O-28-6) | partyslo | osnutek čaka »ok«; paket S in E narejena (9. 12., `3f94e6c`), spojen svež `main`, ožji krog zelen. |
| 10.27 | #1691 | Podaljšava Tapini, Papua Nova Gvineja, ~0,98 km (`podaljsava/tapini`, vsebuje #1208) | jure.kopac26 | spojen svež `main` (9. 12.), golden vrnjen na `main`, nov naredi `golden.yml`. |
| 10.27 | #1615 | Zbirka: komentator po progah, 15 prog (`zbirna/komentator`) | biketraveler | spojen svež `main`, rdeči Katu test je že popravljen na `main`; čaka zeleni CI. |
| 10.28 | #1689 | Podaljšava proge: Luanda, Angola (`podaljsava/luanda`) | jure.kopac26 | svež `main` spojen 9. 12. (merge), golden iz `main` (novega naredi `golden.yml`); čaka CI. |
| 10.28 | #1688 | Podaljšava: Isuna, Butan na ~1:30 (`podaljsava/isuna`) | jure.kopac26 | svež `main` spojen 9. 12., »Ready for review«; golden naredi `golden.yml`. |
| 10.28 | #1657 | Dodelava: Biķernieki, Latvija (poti gozdnega parka iz OSM, komentator; `dodelava/bikernieki-poti`) | biketraveler | 9. 12. (P977): spojen svež `main`, rišejo se samo poti, ki jih Realizem 15 ne (slabo vidne, stopnice, oprema); golden prek `golden.yml`; Ready, združi Združevanje. |
| 10.27 | #1655 | Dodelava: Štajerska, Avstrija (`dodelava/rbring-2`) | biketraveler | 9. 12. spojen svež `main` (spor `comm`: ostane `introOne` z `main`, zaprta proga), »Ready for review«; brskalniške potrdi CI. |
| 10.28 | #1655 | Dan dirke: Štajerska, Avstrija (`dodelava/rbring-2`, `js/world-rbring-dan.js`; UKAZ 15.55) | jure.kopac26 | Narejeno 9. 12. (8601351): redarji, gasilci in reševalci (B privzeto), kartica `rbring-dan-dirke`; testi 21/38 zelenih, ostalo ustavljeno pri 20 min. |
| 10.29 | #1517 | Dodelava: Buriram, Tajska: tribune po OSM in »Sezonska trava« (Zima = suha doba brez snega, trate rumene po Sentinel-2; `dodelava/buriram-tribune-osm`) | jure.kopac26 | osnutek; slike zdaj in potem v opisu, golden za zimski Buriram z `golden.yml`; pred združitvijo svež `main`, `test:related`. |
| 10.27 | #1654 | Dodelava: Kågeröd, Švedska (stavbe po skånsko, raziskava; `dodelava/kagerod-skanija`) | biketraveler | Ready for review 9. 12.; vir za opeko (Lomma) v raziskavi, `world.json` popravi `golden.yml`. Združi seja Združevanje. |
| 10.28 | #1654 | Dan dirke Kågeröd (`dodelava/kagerod-skanija`, `js/world-kagerod-dan.js`; UKAZ 15.55) | croatiadata | Nadgrajeno po virih na A/B/C (B privzeto, C polno s sliko) 9. 12.; čaka odločitev `kagerod-dan-dirke`, združi seja Združevanje. |
| 10.28 | #1424 | Telefon: meritev zatikanja na vseh progah, orodje in zapis, brez kode igre (`telefon/meritev-zatikanja`; vsebuje ugotovitve zaprtih #1421, #1425, #1426, #1447) | biketraveler | odobril uporabnik 4. 12.; osnutek, svež `main`; »Ready for review« ob mestu med prvima dvema. |
| 10.27 | #1509 | Mokra cesta B (`grafika/mokra-cesta`) | biketraveler | Ready 9. 12.; ni med prvima dvema, ostane po vrsti v paketu Združevanja do Matejevega »ok«. `cesta.test.mjs` potrdi CI. |
| 10.27 | #1619 | Zbirna obcestje: #1535 in #1536 (obcestje B, brez podatkov v OSM), samo docs (`zbirna/obcestje`) | biketraveler | odprt, ni osnutek; `stamp --check` OK, `test:related` 10/10; prvotna PR (zaprta) vrstic nimata več. |
| 10.28 | #1692 | Dodelava: Envalira, Andora (`dodelava/envalira-0912`) | jure.kopac26 | odprt, ni osnutek; `envalira.test.js` 12/12, `menu.test` 322/322, `stamp --check` OK. |
| 10.27 | #1618 | Zbirka: zelene dodelave biketraveler 8. 12. (#1260 Koror, #1254 Porto Moniz, #1541 test:related, `js/avti-realizem.js` iz #1591 »Avti za dirko A«; `zbirna/dodelave-bt-8-12`) | biketraveler | svež `main` spojen 9. 12., golden iz `main` (osveži `golden.yml`); »Ready for review« ob mestu med prvima dvema. |
| 10.28 | #1569 | Dodelava: Sosnová, Češka (komentator `comm.introOne`, dež `rainP: 0.35`; `komentator/sosnova`) | biketraveler | Ready for review; merge `main` brez sporov, `stamp --check` OK. |
| 10.27 | #1617 | Dodelava: Mombasa, Kenija (`mombasa-dodelava`): ulična fronta starega dela, svetilnik Ras Serani, imena po OSM. | biketraveler | Ready for review 9. 12.; prenesen popravek križišč iz #1339 (zaprt), golden po združitvi v Actions. |
| 10.28 | #1879 | Meni: prelet (kamera 2) za Tuzlo, Medeu, Silkeborg, Trebević, Tatev, Zandvoort, Tapini, s kamero 1 in `assets/geo` (`meni/prelet-kamera2-2026-12-22`) | jure.kopac26 | 22. 12.: kamera 1 in `assets/geo` preneseni iz #1733 na svež `main`, vseh 7 preletov izrisanih na novo (CRF 38, 700 kbps) s cesto z `main`; nadomesti #1733 in Tapini iz #1131. |
| 13. 12. | #1750 | Popravek rdečega `main` 38626f2: `memory3` poslušalci rastejo, `app` »no reload« (`claude/rdec-main-13-12`, O-12-1) | jure.kopac26 | osnutek; prvi v oknu 23.30, za njim #1643. |
| 21. 12. | #1783 #1779 #1683 #1503 #1501 | Osvežitev PR s spori, lihi, skupina A (tabla #382, točka 3) | partyslo | seja teče. |
| 21. 12. | #1319 #1191 #1095 #1061 #685 | Osvežitev PR s spori, lihi, skupina B (točka 3) | partyslo | seja teče. |
| 21. 12. | — | Zapiranje zastarelih PR po h-03/h-04/h-09 (točka 4) | partyslo | seja teče; veje ostanejo. |
| 21. 12. | #1596 | Lokalni pregled pred golden (točka 6); #1254, #1330, #1422, #1622 pregledani prej isti dan | partyslo | seja teče. |
| 21. 12. | #1833 | Lokalni pregled Ready PR iz `realizem-popravek/koror` (točka 7) | partyslo | seja teče; poročilo v #1625. |
| 21. 12. | #1804 | Dodelava: Batangas, Filipini (`dodelava/batangas-resnica`): teren ob boksih s ceste, povezava med krakoma po OSM, hiše, hišici za ograjo. | jure.kopac26 | Ready 21. 12.; pregled brez napak, »ok« prejet 22. 12.; `main` združen v vejo, čaka zelen CI in golden prek `golden.yml`. |

Zgodovina (vrstni red 4. in 7. 11., premiki 10. 11., stari prevzemi, odprti PR drugih računov): `docs/arhiv/vrsta-zgodovina.md`.
