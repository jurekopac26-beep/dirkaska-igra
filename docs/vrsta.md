# Vrsta za `main` (vsi štirje računi)

Skupna vrsta PR za `main` vseh računov (`CLAUDE.md`, Postopek). Naenkrat gre na `main` en PR. Citati, datumi in dolgi opisi: `docs/vrsta-arhiv.md` (12. 11. 2026) in `docs/arhiv/vrsta-zgodovina.md`.

## Lastništvo tem (edini vir, O-2-17, 5. 12.)
Ena tema = ena vrstica: račun, veja, PR, stanje. Seja vrstico zasede, **preden začne** (osnutek PR in vpis v isti commit); po združitvi na `main` jo izbriše. **Največ 4 vrstice na račun**; nova tema šele, ko je prejšnja na `main`. `docs/lastniki.md` in `docs/zaloga.md` ne veljata več kot vir; stare vrstice iz razdelka »Načrtovano« se selijo sem, ko se jih dotakne seja.

| Tema | Račun | Veja | PR | Stanje |
|---|---|---|---|---|
| Zamrznitev proge Harju, Finska (`test: true`; uporabnik 22. 12., namesto dodelave #1606) | biketraveler | `zamrznitev/harju-2` | #2050 | Osnutek (24. 12.). Misija 10 je z #2295 na progi Tatev, na `main`. |
| Biķernieki, Latvija: tribune, stavbe, daljnovod in višina gozda po OSM (B273), nad #1832 | biketraveler | `dodelava/bikernieki-odgovori` | brez PR | končano 23. 12.; golden čaka osvežitev po združitvi |
| Biķernieki, Latvija: druga faza realizma, odprta streha po OSM (B390) in popravki po pregledu (B431), nad `zbirna/bikernieki-2312` | biketraveler | `dodelava/bikernieki-faza-2` | brez PR | končano 23. 12.; golden čaka osvežitev po združitvi |
| Garaža: lebdeči deli (K167): zadnje luči 2 in 3, krilo 3 in 4, pokrov 14 | biketraveler | `garaza/deli-lebdeci-2412` | brez PR | Končano (24. 12.); nosilec krila za OSTRI čaka na `garaza/deli-promet-2-b-2412`. |
| Optimizacija po progah, nato izletna cona (8.–9. 12.) | partyslo | ob vpisu | ob vpisu | od 6. 12. |
| Trki: realizem (#608); M1 jedro (#1391) je na `main` | biketraveler | `trki/realizem` | #608 | Ready, predogled; #1391 združen. |
| Testi, nato lestvica na Cloudflare (rok 9. 12., #1391 M1) | croatiadata | ob vpisu | ob vpisu | od 6. 12. |
| Igra: avti, promet, načini in meni | biketraveler | razne | #605, #685, #1559, #1775, #1776 | Ready 2, osnutkov 3 (22. 12.). |
| Igra: avti, promet, načini in meni | jure.kopac26 | razne | #1061, #1323 | Ready 0, osnutkov 2 (22. 12.). |
| Igra: avti, promet, načini in meni | partyslo | razne | #1077, #1081, #1191, #1314, #1917 | Ready 1, osnutkov 4 (22. 12.). |
| Igra: avti, promet, načini in meni | croatiadata | razne | #1067 | Ready (22. 12.). Do 28. 12. jih vodi jure.kopac26. |
| Zbirni PR | biketraveler | `zbirna/*` | #758, #1584, #1622, #1815 | Ready 0, osnutkov 4 (22. 12.). |
| Zbirni PR | jure.kopac26 | `zbirna/*` | #1130, #1311, #2071, #2235, #2267, #2271, #2274, #2280, #2309 | Ready 3, osnutkov 6 (22. 12.). |
| Zbirni PR | partyslo | `zbirna/*` | #788, #1585, #1701 | Ready 0, osnutkov 3 (22. 12.). |
| Sedem prog iz #1356 in šest iz #1369 gre v igro (uporabnik 24. 12.) | jure.kopac26 | `zbirna/proge-15-a`, `zbirna/proge-15-b`, `popravek/1356-pregled-2412`, `popravek/1369-pregled-2412` | #1356, #1369 | Pregled DA; čaka #2309 (24. 12.). Popravki po pregledu prog so na vejah `popravek/*-pregled-2412` (biketraveler, brez PR); partyslo nanju ne potiska. |
| Zbirni PR | ni oznake | `zbirna/*` | #1666, #1672, #1673, #1674, #1675, #1676 | Ready 0, osnutkov 6 (22. 12.). |
| Realizem | biketraveler | `realizem/*` | #1490, #1581, #1816 | Ready 1, osnutkov 2 (22. 12.). |
| Realizem | partyslo | `realizem/*` | #1582, #2101, #2102 | Ready 1, osnutkov 2 (22. 12.). |
| Realizem | croatiadata | `realizem/*` | #783 | Osnutek (22. 12.). Do 28. 12. jih vodi jure.kopac26. |
| Grafika | biketraveler | `grafika/*` | #1125, #1529, #1537, #1768, #1784, #1903, #2027 | Ready 1, osnutkov 6 (22. 12.). |
| Grafika | jure.kopac26 | `grafika/*` | #1930, #2254 | Ready 0, osnutkov 2 (22. 12.). |
| Grafika | partyslo | `grafika/*` | #1511 | Ready (22. 12.). |
| Pravila, dokumenti, testi in CI | biketraveler | razne | #1386, #1782 | Ready 0, osnutkov 2 (22. 12.). |
| Pravila, dokumenti, testi in CI | jure.kopac26 | razne | #1754, #2108 | Ready 0, osnutkov 2 (22. 12.). |
| Pravila, dokumenti, testi in CI | partyslo | razne | #1275, #1779 | Ready 0, osnutkov 2 (22. 12.). |
| Pravila, dokumenti, testi in CI | ni oznake | razne | #1628 | Ready (22. 12.). |
| Optimizacija, telefon in gneča | partyslo | razne | #1319, #1422, #1433, #1435, #1877 | Ready 0, osnutkov 5 (22. 12.). |
| Dodelave prog (dan dirke, »resnica«) | biketraveler | `dodelava/*` | #1611, #1817 | Ready 1, osnutkov 1 (22. 12.). |
| Dodelave prog (dan dirke, »resnica«) | jure.kopac26 | `dodelava/*` | #1708, #1803, #1818, #1863 | Ready 2, osnutkov 2 (22. 12.). |
| Dodelave prog (dan dirke, »resnica«) | partyslo | `dodelava/*` | #1250, #1254, #1610, #1663 | Ready 1, osnutkov 3 (22. 12.). |
| Posodobitev vseh 67 nezamrznjenih prog po resničnosti (uporabnik 22. 12.; ena proga = en PR) | partyslo | `dodelava/*-resnica`, `resnicnost/*` | #2089, #2093 | Osnutki 22. 12.; čakajo golden. Popisi na #1627. |
| Popravki `main` in vožnje | biketraveler | `popravek*/…` | #1394 | Ready (23. 12.). |
| Popravki `main` in vožnje | jure.kopac26 | `popravek*/…` | #1342, #2087, #2113, #2159 | Ready 0, osnutkov 4 (22. 12.). |
| Popravki `main` in vožnje | partyslo | `popravek*/…` | #2100, #2107, #2114, #2164 | Ready 0, osnutkov 4 (22. 12.). |
| Popravki prog po popisu (#1627) in skupna koda prog | jure.kopac26 | `proge/*-popis-2312`, `dodelava/*-odgovori`, `grafika/skupna-ograje-hise` | #2117, #2118, #2119, #2120, #2122, #2129, #2132, #2136, #2146, #2150, #2152, #2160, #2163, #2194, #2234, #2251 | Ready 0, osnutkov 21 (22. 12.). #2163 vsebuje #2117 in #2190, #2120 vsebuje #2077. |
| Popravki prog po popisu (#1627) | partyslo | `dodelava/*-odgovori` | #2127, #2130, #2131, #2137, #2144, #2149, #2236 | Ready 1, osnutkov 6 (22. 12.). |
| Druga faza prog po popisu (#1627): bliže resničnosti | jure.kopac26 | `proge/*-realizem-2312` | #2190, #2192, #2193, #2195, #2196, #2197, #2200, #2201, #2202, #2204, #2205, #2207, #2220, #2221, #2224, #2228, #2230, #2233 | Osnutki (23. 12.), vsak po svoji bazni veji. |
| Podvojene table razdalj 300/200/100 (`tableEnkrat`, popis #1627) | jure.kopac26 | `popravek/skupne-table-2312`, `popravek/table-enkrat-jure-2312` | #2154, #2170 | Osnutka (23. 12.): čakata golden; #2170 po #2154. |
| Podvojene table razdalj po progah (`tableEnkrat`, po #2154) | partyslo | `popravek/*-table` | #2172, #2173, #2174, #2175, #2176, #2177, #2178, #2179 | Osnutki (23. 12.), vsak nad vejo svoje proge. |
| Zemljevidi in prelet v meniju za spremenjene dolžine prog (Mombasa, Portobelo, Koli) | partyslo | `popravek/*-zemljevid*` | #2181, #2183 | Osnutki (23. 12.). |
| Druga faza prog po popisu (#1627) | partyslo | `dodelava/*-faza-2` | #2184, #2185, #2187, #2203, #2206, #2209, #2210, #2211, #2212, #2213, #2214, #2215, #2216, #2217, #2218, #2219, #2222, #2227, #2229, #2237, #2238, #2239, #2240, #2242 | Osnutki (23. 12.), po bazni veji, kjer jo imajo. |
| Kildare, Irska: odgovori 23. 12. in drugi krog po popisu (vsebuje #1433) | partyslo | `dodelava/kildare-odgovori` | #2125 | Osnutek (23. 12.): v popravku po pregledu. |
| Orodje `spoji-main`: blok zamrznjenih prog v `README.md`, tabele v `.md` | jure.kopac26 | `popravek/orodji-spoj-pravni`, `popravek/spoji-main-union-2312` | #2249 | Osnutek (23. 12.); #2225 je na `main` s svežnjem #2256. |
| Svoj tok za živali (meni in čakanje na stanje sta na `main`: #2243, #2244) | jure.kopac26 | `popravek/zivali-svoj-tok-2312` | — | Veja brez PR (23. 12.). |
| `docs/vrsta.md` (ureja jo samo ena seja) | jure.kopac26 | `docs/vrsta-2312f` | #2270 | Osnutek (23. 12.). |
| Vsi deli vozil v garaži: sveženj B (A je na `main`; prednost, uporabnik 24. 12.) | jure.kopac26 | `zbirna/vsi-deli-b-2412`, `garaza/kaze-vsi-deli-2412` | #2283 | Osnutek (24. 12.); pregled DA, na vrsti za #2288. KAZE RS z vsemi deli v ponovnem pregledu. |
| Ograja pred hribom (popis `docs/ograja-hrib.md`) | jure.kopac26 | `popravek/ograja-hrib-jure-2412` | brez PR | V delu (24. 12.); Caracoles in Šipko dela biketraveler. |
| Ograja pred hribom: Caracoles in Šipka (K189, K197) | biketraveler | `trki/ograja-hrib-caracoles*-2412`, `popravek/ograja-hrib-sipka-2412` | brez PR | Pregled DA (24. 12.). |
| Preosvetljen avto igralca in temni tekmeci | jure.kopac26 | `grafika/avto-osvetlitev-2412` | brez PR | Pregled DA; čaka #2309 (24. 12.). |
| Bâlea, Romunija: podaljšek na 4,96 km | jure.kopac26 | `proge/balea-podaljsek-2412` | brez PR | Pregled DA; čaka #2309 (24. 12.). |
| Rastro: nočne cestne luči | partyslo | `zmogljivost/rastro-noc-2412`, `zbirna/majhni-8-2412` | brez PR | Pregled DA; v zbirni (24. 12.). |
| Rastro: bela lisa na cesti ponoči v dežju (K242, K252) | biketraveler | `popravek/rastro-lisa*-2412` | brez PR | K242 ima DA (gre v `zbirna/majhni-8-2412`), K252 v pregledu (24. 12.). |
| Nočni snop žarometov sledi višini ceste (K254) | biketraveler | `grafika/snop-cesta-2412` | brez PR | V delu (24. 12.); samo veja in slike. |
| Zasluge: manjkajoči viri prog (`docs/zasluge/`) | partyslo | `docs/zasluge-partyslo-2412` | brez PR | Čaka prevzem v zbirno (24. 12.). |
| Sepang in Pembrey pod mejo risanja | partyslo | `popravek/perf-sepang-pembrey-2412` | brez PR | Pregled DA (24. 12.). |
| Oprijem na produ in pesku (Sakhir, Biķernieki; B678, B679) | biketraveler | `proge/*-oprijem-2412` | brez PR | V pregledu (24. 12.). |
| Škoda po dirki v garaži in meni enak garaži | jure.kopac26 | `garaza/skoda-vsi-2412`, `garaza/meni-kot-garaza-2412` | #2288 | Ready (24. 12.); #2282 in #2299 sta na `main`. |
| Demo proge: Monaco, Pikes Peak, Zürich, Chapman (prednost, uporabnik 24. 12.) | jure.kopac26 | `proge/*-demo*-2412`, `proge/monaco-posodobitev-2412` | brez PR | V delu (24. 12.); Chapman (3. krog) in Zürich (4. krog) imata DA, Monaco (3. krog) v pregledu. |
| Makadam s 3D reliefom na vseh makadamskih cestah (uporabnik 24. 12.) | jure.kopac26 | `proge/makadam-relief*-2412` | brez PR | V delu (24. 12.). |
| Skupine gledalcev na gorskih progah (osvežitev #785) | partyslo | `ljudje/skupine-dejavnosti-2412` | brez PR | V delu (24. 12.). |
| Notranjosti pri odprtih vratih (K176–K178) | biketraveler | `grafika/notranjost-*-2412` | brez PR | V delu (24. 12.); sveženj 3 (K178, 13 vozil) je na `main`. |
| Garaža: dodelave po odgovorih (strešno okno, TITAN, MRAVLJA, PREDSEDNIK, vetrovnik; K154, B664, B666, B667) | biketraveler | `garaza/*-2412` | brez PR | V delu (24. 12.). |
| Cene avtov in nadgradenj (B665) | biketraveler | `popravek/cene-nadgradenj-b-2412` | brez PR | V delu (24. 12.). |
| Trebević na nastavitvi VISOKA: manj oglišč (K174) | biketraveler | `grafika/trebevic-visoka-2412` | brez PR | Pripravljeno, v pregledu (24. 12.). |
| AI: stopnja super težka (K175, #605) | biketraveler | `ai/super-tezka-2-2412`, `osvezi/super-tezka-2-2412` | brez PR | Pregled DA; svežo vejo z `main` pregleduje partyslo (24. 12.). |
| Zamenljivi deli na vozilih (K105–K116) in popravki po pregledih | biketraveler | `garaza/deli-*-2412`, `test/deli-telefon*-2412` | brez PR | V delu (24. 12.); `test/deli-telefon-c-2412` ima DA, nenarisani deli (`garaza/deli-ostanek-2412`) v pregledu. |
| Pokanje šip po skupinah vozil (K103, K131–K138) | biketraveler | `sipe/*-2412`, `zbirna/sipe-b-2412`, `osvezi/sipe-b-2412` | brez PR | V delu (24. 12.); biketraveler sestavlja `zbirna/sipe-b-2412` iz pregledanih vej, PR odpre jure.kopac26. |
| Garaža: pogled od spodaj, izbran predlog A (K147, K161) | biketraveler | `garaza/pogled-spodaj-2412` | brez PR | V delu (24. 12.). |
| Garaža: hitrejša menjava avta (K181; K148 je na `main`) | biketraveler | `garaza/menjava-*-2412` | brez PR | Preliv (`menjava-preliv-b`) ima DA; gre za `garaza/tekoca-3-2412` (24. 12.). |
| Tretja faza prog: skupni sveženj vej z oceno DA | jure.kopac26 | `zbirna/faza-3-ostali-2412`, `zbirna/faza-3-jure-2412` | brez PR | V delu (24. 12.). |
| Popravki #788: sveženj vej z oceno DA | jure.kopac26 | `zbirna/788-popravki-2412`, `popravek/788-pregled-b-2412`, `slike/788-pari-2412` | brez PR | V delu (24. 12.); pregled prog iz #788 (K247–K251) teče. Popravke K255 in pare slik (Atitlán, Musandam) dela biketraveler. |
| Posodobitev prog za meni: monaco, rio, hafit, ouninpohja (uporabnik 24. 12.) | jure.kopac26 | `proge/<id>-posodobitev-2412`, `zbirna/menijske-proge-b-2412` | brez PR | V delu (24. 12.); čaka #2309. suzuka, dades, kudowa, sogeri ostanejo zamrznjene (uporabnik 24. 12.). |
| Nova fizika: zavijanje kot Klasična (po #2140) | jure.kopac26 | `fizika/nova-zavijanje-2412` | #2277 | Osnutek (24. 12.); pregled DA, odtisi čakajo na uporabnika. |
| Strehe ob prelazih (7 prog) | jure.kopac26 | `popravek/strehe-prelazi-2412` | brez PR | Čaka neodvisen pregled; golden v svežnju po #2309. |
| Garaža brez zatikanja, 2. korak | jure.kopac26 | `garaza/tekoca-3-2412` | #2312 | Ready (24. 12.); vsebuje tudi #2288, ki se po združitvi zapre. |
| Vsi deli za BURJA R7, VIHAR V8 in STRELA EV | jure.kopac26 | `zbirna/garaza-d-2412` | brez PR | Popravljeno po NE, v ponovnem pregledu pri partyslo (24. 12.). |
| Garaža: vrata pri LASTOVKI in GASILCU (B760) | jure.kopac26 | `garaza/vrata-lastovka-gasilec-2412` | brez PR | Pregled DA; na `main` šele za #685 (24. 12.). |
| Garaža: tretja zavorna luč na KARAVANU in ENOPROSTORCU (K221, K233) | biketraveler | `garaza/karavan-luc-krilo-d-2412`, `zbirna/garaza-e-2412` | brez PR | Pregled DA; gre v `zbirna/garaza-e-2412` (K240, 24. 12.). |
| Garaža: zatemnitev stekel in barva kabine (K224) | biketraveler | `garaza/barva-zatemnitev-b-2412` | brez PR | Pregled DA; gre v `zbirna/garaza-e-2412` (24. 12.). |
| Kildare, Irska: faza 3 | partyslo | `proge/kildare-faza-3-2412` | brez PR | Pregled DA; gre v `zbirna/faza-3-jure-2412` (24. 12.). |
| Ghoufi: terasa na stran kanjona (B762) | biketraveler | `proge/ghoufi-terasa-2412`, `osvezi/ghoufi-terasa-2412` | brez PR | Pregled DA; gre na `main` po #2309 in nadomesti #1677 (24. 12.). |
| Skale ob cesti na strmem bregu v zraku (K243) | biketraveler | brez veje | brez PR | Čaka »ok« uporabnika (kartica `d15-skale`, 24. 12.). |
| Nova proga: Maracas, Trinidad in Tobago | brez lastnika | `nove-proge/maracas` | #1503 | Osnutek brez oznake (23. 12.); novih prog ne začenjamo (O-13-1), usodo določi uporabnik. |
| Kanali in pošta računov (ne združuj) | vsak račun svoj | `claude/kanal-*`, `posta/*` | #1161, #1162, #1163, #1621, #1625, #1626, #1627 | Stalni osnutki; niso za `main`. |
<<<<<<< HEAD
| Proge: nove (začete) in pregledi | partyslo | razne | #1330, #1365, #1504, #1544 | Ready 1, osnutkov 3 (22. 12.). |
| Trki: M2 sledi in steklo, M3 okvare | partyslo | `trki/m*` | #1595, #1596 | #1595: Ready, v testih. #1596: popravek dveh testov v kratkem pregledu (24. 12.). |
| Podaljšave prog | biketraveler | `podaljsava/*` | #1677, #1681, #1682, #1683, #1684, #1914 | Ready 3, osnutkov 3 (22. 12.). |
=======
| Proge: nove (začete) in pregledi | partyslo | razne | #1095, #1330, #1365, #1504, #1544 | Ready 1, osnutkov 4 (22. 12.). |
| Trki: M2 sledi in steklo, M3 okvare | partyslo | `trki/m*` | #1595, #1596 | #1595: `main` z jedrom trkov (#1932) vključen, steklo po odločitvi 14. 12., osnutek, na `main` za #1934 (23. 12.); #1596 osnutek. |
| Podaljšave prog | biketraveler | `podaljsava/*` | #1677, #1678, #1681, #1682, #1683, #1684, #1914 | Ready 4, osnutkov 3 (22. 12.). |
| Trki: vzdržljivost in videz uničenja | partyslo | `trki/100-udarcev*`, `claude/trki-videz-unicenja` | #1790 | Ready (22. 12.). |
>>>>>>> origin/main
| Izbris 36 prog (34 zamrznjenih, Harju in Giza) | jure.kopac26 | `izbris/proge-avti` | #1756 | Osnutek (22. 12.). |
| Realizem: popravki po progah | biketraveler | `realizem-popravek/*` | #1833, #1842 | Ready 2, osnutkov 0 (22. 12.). |
| Realizem: popravki po progah | partyslo | `realizem-popravek/*` | #2111 | Osnutek (22. 12.). |
| Vreme med dirko: ploha (jedro in posnetek) | jure.kopac26 | `vreme-med-dirko/jedro-cista` | #1962 | Ready (22. 12.). |
| Podvozje in pogled od spodaj (en PR na avto) | jure.kopac26 | `podvozje/*` | #2076, #2082 | Ready 0, osnutkov 2 (22. 12.). |
| Golden svežnji 22. 12. in zbirni realizem (izvirni PR so do goldna osnutki) | jure.kopac26 | `zbirna/golden-2212-*`, `zbirna/realizem-2212` | #2058, #2077 | Osnutki 2; golden gre po vrsti na Združevanju. |
| Sveženj P1 (proge): #1661, #1791, #1837, #1840, #1841, #1843, #1849 | biketraveler | `zbirna/svezenj-p1-proge` | #2062 | Osnutek 22. 12.; prevzeto od partyslo; čaka golden in Združevanje; izvirni PR odprti do združitve. |
| Sveženj P2 (skupna koda): #1647, #1660, #1878 | partyslo | `zbirna/svezenj-p2-skupna-koda` | #2063 | Osnutek 22. 12.; čaka golden; #1660 na `main` pred #1877. |
| Kanaba, Uganda: dodelava realizma (B276) | biketraveler | `dodelava/kanaba-odgovori` (nad #2056) | – | narejeno 23. 12., brez PR; ostaneta ograja pri 2384 L (#2119) in konec zidu pri 4540 L (po #2058). |
| Kanaba, Uganda: druga faza realizma (B381) | biketraveler | `dodelava/kanaba-faza-2` (nad `dodelava/kanaba-odgovori`) | – | narejeno 23. 12., brez PR: ustji 2384 L in 4700 D, vrzel 4681 D; vprašanja v `docs/proge/kanaba.md`. |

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

## Zaloga (UKAZ 1.45, stanje 23. 12.; odprti PR po oznaki `v-delu:<račun>`)
Pred zagonom seje na PR dodaj oznako `v-delu:<račun>`; PR z oznako drugega računa ne jemlji. Natančen seznam: `gh api 'repos/jurekopac26-beep/dirkaska-igra/issues?labels=v-delu:<račun>&state=open'`.

| Račun (`v-delu`) | Odprti PR | Od tega Ready | Osnutki |
|---|---|---|---|
| biketraveler | 36 | 12 | 24 |
| jure.kopac26 | 22 | 8 | 14 |
| partyslo | 84 | 7 | 77 |
| croatiadata | 4 | 1 | 3 |
| — (brez oznake) | 58 | 1 | 57 |

Skupaj 204 odprtih (29 Ready, 175 osnutkov); PR z dvema oznakama je štet pri obeh računih.

## Načrtovano (teme pred začetkom dela)
Pred novo temo jo vpiši sem in preveri, da je ni že tu ali v odprtih PR; ob osnutku PR vrstico izbriši.

| Tema | Račun | Kdaj / pogoj |
|---|---|---|
| Ljudje ob progi in grafika (`docs/ljudje-predlogi.md`) | partyslo | ko uporabnik reče; po #400; pred novimi progami |
| Realizem E · Cesta in predmeti (`docs/realizem.md`), 15 prog v skupinah, ~23 sej | po tedenskem načrtu | **na `main` prvi** med realizmi, E → S → G (`js/world.js`) |
| Realizem E · prave širine stranskih cest, bele črte in oznake na križiščih (odločitev uporabnika 23. 11. 2026; veja `realizem/e-stranske-sirina`, PR #1025 zaprt) | jure.kopac26 | v delu od 23. 11.; odločitev 1, 3, 4, 5 in B2 izvedena 24. 11. (slike zdaj in potem na strani, odprto vprašanje `e-obcestje`), na `main` za #779 |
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
| Svetovna lestvica (`docs/svetovna-lestvica.md`), seje 1–6 (#672) | jure.kopac26, croatiadata | po tedenskem načrtu; za izid 1. 2. 2027 |
| Zima na severu: Silkeborg, Kågeröd (po N1 #485) | po načrtu 9. 11. | ko je N1 na `main` |
| Najboljše vožnje: 10 najboljših `.rrp` na progo, gumb »Deli 10 najboljših« | jure.kopac26 | po #650; ~14. 11. |
| **Police chase, stran Police** (`docs/meni-izbira-proge.md`) | jure.kopac26 | ~12–16 h, za menijem; ~20. 11. |
| 10 novih prog z znamenitostjo ob cesti (model iz Blenderja, skupni nalagalnik `.glb`; odločitev uporabnika 15. 11. 2026 ob ~4.40 prek Mateja: »namesto 5 novih prog naredi 10 novih prog, vse naj imajo uporabo blenderja«): proga 1 Luanda in skupna pot (#711), proge 2–7 jure.kopac26 na veji `proge/luanda`, 8–10 biketraveler | jure.kopac26, biketraveler | PR #711 zaprt brez združitve |
| Kariera za 1.0 (odločitev uporabnika 19. 11. 2026 ob 10.35 prek Mateja, tabla #382, komentar 7005268592; načrt `docs/kariera-1-0.md`, zbirna veja `kariera-1-0`, deli A–D) | partyslo | del A (logika, #792) na `main` 23. 11. v zbirki meni #1022. Naslednja sta B in C. |
| **Boksi na vseh krožnih progah** (odločitve uporabnika 13. 11. 2026 ob ~23.40 »vsa dirkališča naj imajo bokse« ter 14. 11. ob ~0.05 »samo dirkališča, ki so v krogu, imajo bokse« in »gorske in odprte ceste: tam jih ne delamo«): bokse (boksarska steza, stavba z boksi, mehaniki) po vzoru Spa (`pit`, `pitRow`) dobijo prave krožne proge brez njih: Livorno, Nürburg (na `main`), Hakone, Kildare, Sosnova (#569); odprte ceste in kronometri ne; start odprtih cest: 3 predlogi v slikah za uporabnika; testne in proge na odločanju ne; obremenitev v mejah; proge z eno sejo | jure.kopac26 | ko #569 pride na `main` in je prostor za sejo s kodo; pred `main` slike zdaj/potem (kamera za avtom) |
| Nova proga: Poljska (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | v delu 25. 11. |
| Nova proga: Chamarel, Mavricij (rezerva uporabnika 13. 11.; veja `proga/chamarel`) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Bosna in Hercegovina (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Ciper (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Šipka, Bolgarija (A Šipka, B Trigrad, C Melnik na strani Odločitve) | partyslo (rezerva croatiadata) | PR #1095 (osnutek, podatki A); čaka »ok« (kartica proge-bolgarija-pot) |
| Nova proga: Armenija (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11. |
| Nova proga: El Castaño, Venezuela (rezerva uporabnika 13. 11.; pot in zanimivosti na kartici Odločitve, veja `proga/el-castano`) | partyslo (rezerva croatiadata) | v delu od 25. 11. |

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


| # | Pull request | Kaj | Račun | Stanje |
|---|---|---|---|---|
| 10.19 | — Grčija, nova proga (rezervacija) | ena nova proga iz Grčije, 2–3 predlogi na strani Odločitve; veja `proga/<id>`; proga, zato zadnje | partyslo (rezerva croatiadata) | raziskava od 25. 11. |
| 10.20 | — Meni: uvod 8 prog (rezervacija) | `window.INTRO` (država, glasba, vrh, oznake) za Kildare, Furka, Tuzla, Mombasa, Sa Calobra, Silkeborg, Aguascalientes, Ngorongoro; veja `nove-proge/meni-uvod` (odločitev uporabnika 26. 11. ob 12.33, #382 7190873788) | partyslo | v delu od 26. 11. |
| 10.25 | #1314 | Promet brez kolesarjev in motoristov (`promet/brez-kolesarjev`; odločitev 29. 11.) | partyslo | osnutek, testi zeleni; »Ready for review« ob mestu med prvima dvema, pred združitvijo svež `main`. |
| 21. 12. | #1779 #1683 #1503 | Osvežitev PR s spori, lihi, skupina A (tabla #382, točka 3) | partyslo | seja teče. |
| 21. 12. | #1319 #1191 #1095 #1061 #685 | Osvežitev PR s spori, lihi, skupina B (točka 3) | partyslo | seja teče. |
| 21. 12. | — | Zapiranje zastarelih PR po h-03/h-04/h-09 (točka 4) | partyslo | seja teče; veje ostanejo. |
| 21. 12. | #1596 | Lokalni pregled pred golden (točka 6); #1254, #1330, #1422, #1622 pregledani prej isti dan | partyslo | seja teče. |
| 21. 12. | #1833 | Lokalni pregled Ready PR iz `realizem-popravek/koror` (točka 7) | partyslo | seja teče; poročilo v #1625. |

Zgodovina (vrstni red 4. in 7. 11., premiki 10. 11., stari prevzemi, odprti PR drugih računov): `docs/arhiv/vrsta-zgodovina.md`.
