# Vrsta za `main` (vsi štirje računi)

Skupna vrsta PR za `main` vseh računov (`CLAUDE.md`, Postopek). Naenkrat gre na `main` en PR. Citati, datumi in dolgi opisi: `docs/vrsta-arhiv.md` (12. 11. 2026) in `docs/arhiv/vrsta-zgodovina.md`.

**Od 25. 12.** združevanje, »Ready«, odpiranje PR, `golden.yml` in razporeditev dela vodi **jure.kopac26** (od 27. 12.; prej partyslo; #2308, komentarji 8053632847, 8053677655, 8055376575).

## Lastništvo tem (edini vir, O-2-17, 5. 12.)
Ena tema = ena vrstica: račun, veja, PR, stanje. Seja vrstico zasede, **preden začne** (osnutek PR in vpis v isti commit); po združitvi na `main` jo izbriše. **Največ 4 vrstice na račun**; nova tema šele, ko je prejšnja na `main`. `docs/lastniki.md` in `docs/zaloga.md` ne veljata več kot vir; stare vrstice iz razdelka »Načrtovano« se selijo sem, ko se jih dotakne seja.

| Tema | Račun | Veja | PR | Stanje |
|---|---|---|---|---|
| Krog 19: predmeti ob progi se razbijejo, brez nevidne ograje v hribu, pet novih vozil | jure.kopac26 | `zbirna/krog19b` | #2491 | Potrjeno, golden narejen, čaka CI (2. 1.). |
| Krog 20: garaža, vreme »Changing«, oblaki, grafika prog | jure.kopac26 | `zbirna/krog20` | še brez PR | Po krogu 19 popravki, golden in CI. |
| Novi trki, 1. in 2. stopnja (kartica 812); 3. stopnja na `trki/avto-avto-2912` | jure.kopac26 | `zbirna/trki-m5-2912` | #2434 | Pregled DA, golden narejen, čaka CI (29. 12.). |
| Pokali in kariera na izbranih progah (811) | jure.kopac26 | `kariera/pokali-brez-zamrznjenih-2912` | #2435 | V pregledu (29. 12.). |
| Dirka brez uvoda | jure.kopac26 | `meni/brez-uvoda-2912` | brez PR | V pregledu (29. 12.). |
| Promet kot v resnici (kolone) in tramvaj v Zürichu | jure.kopac26 | `promet/kolone-2912`, `proge/zurich-tramvaj-2912` | brez PR | V delu (29. 12.). |
| Career takoj odpre zemljevid, prvič okno za novo kariero; brez podmenija, prvenstev, stare šole in dosežkov (uporabnik 30. 12.) | jure.kopac26 | `kariera/takoj-zemljevid-3012` | brez PR | Končano (30. 12.), nad #2454; PR odpre koordinacija. |
| Kariera: vsi kraji na zemljevidu isti meni kot CIRCUIT, s slikami; OPEN ROADS še posamične dirke in vožnje na čas (uporabnik 30. 12., K1619) | jure.kopac26 | `kariera/meni-cesta-k1619-3012` | brez PR | Končano (31. 12.), nad #2461; PR odpre koordinacija. |
| Zamrznitev proge Harju, Finska (`test: true`; uporabnik 22. 12., namesto dodelave #1606) | biketraveler | `zamrznitev/harju-2` | #2050 | Osnutek (24. 12.). Misija 10 je z #2295 na progi Tatev, na `main`. |
| Biķernieki, Latvija: tribune, stavbe, daljnovod in višina gozda po OSM (B273), nad #1832 | biketraveler | `dodelava/bikernieki-odgovori` | brez PR | končano 23. 12.; golden čaka osvežitev po združitvi |
| Biķernieki, Latvija: druga faza realizma, odprta streha po OSM (B390) in popravki po pregledu (B431), nad `zbirna/bikernieki-2312` | biketraveler | `dodelava/bikernieki-faza-2` | brez PR | končano 23. 12.; golden čaka osvežitev po združitvi |
| Garaža: lebdeči deli (K167): zadnje luči 2 in 3, krilo 3 in 4, pokrov 14 | biketraveler | `garaza/deli-lebdeci-2412` | brez PR | Končano (24. 12.); nosilec krila za OSTRI čaka na `garaza/deli-promet-2-b-2412`. |
| Hitrost na šibkih napravah: skupni vzroki na NIZKI (sence, vrstni red risanja, branje tekstur, trava), `docs/hitrost-nizka.md` | jure.kopac26 | `zmogljivost/nizka-2812` | brez PR | Koda in meritve narejene (29. 12.), nad `grafika/proge-3-2812`; NIZKA na najpočasnejših 18 progah 20–40 % hitrejša. |
| Zatikanje med dirko na telefonu (dolge slike): geometrija in senčilniki vnaprej, `docs/zatikanje-dirka.md` | jure.kopac26 | `zmogljivost/zatikanje-2912` | brez PR | Končano (29. 12.), nad `zmogljivost/nizka-2812`; čiščenje pomnilnika (100–300 ms enkrat na dirko) ostane. Čaka združitev s svežim `main` in preizkus na telefonu. |
| Zatikanje na dirkališčih na hitri napravi: enakomeren takt sličic, mreže zunaj pogleda, `docs/zatikanje-dirkalisca.md` | jure.kopac26 | `zmogljivost/zatikanje-dirkalisca-3012` | brez PR | Končano na veji (30. 12.), čaka na združitev. |
| Dirka se začne takoj: brez uvoda, koledarja vikenda, ciljev ekipe, preletov in kamere od zgoraj (uporabnik 29. 12.) | jure.kopac26 | `meni/brez-uvoda-2912` | brez PR | Koda, testi in dokumentacija narejeni (29. 12.), slike na `slike/brez-uvoda-2912`; čaka združevanje koordinacije. |
| Optimizacija po progah, nato izletna cona (8.–9. 12.) | partyslo | ob vpisu | ob vpisu | od 6. 12. |
| Trki: realizem (#608); M1 jedro (#1391) je na `main` | biketraveler | `trki/realizem` | #608 | Ready, predogled; #1391 združen. |
| Testi, nato lestvica na Cloudflare (rok 9. 12., #1391 M1) | croatiadata | ob vpisu | ob vpisu | od 6. 12. |
| Igra: avti, promet, načini in meni | biketraveler | razne | #605, #685, #1559, #1775, #1776 | Ready 2, osnutkov 3 (22. 12.). #685 (`avti/velika-vozila-2512`) ima DA in čaka vrsto (25. 12.). |
| Igra: avti, promet, načini in meni | jure.kopac26 | razne | #1061 | Osnutek (22. 12.). |
| Igra: avti, promet, načini in meni | partyslo | razne | #1077, #1081, #1191, #1314, #1917 | Ready 1, osnutkov 4 (22. 12.). |
| Igra: avti, promet, načini in meni | croatiadata | razne | #1067 | Ready (22. 12.). Do 28. 12. jih vodi jure.kopac26. |
| Zbirni PR | biketraveler | `zbirna/*` | #758, #1584, #1815 | Ready 0, osnutkov 3 (22. 12.). |
| Zbirni PR | jure.kopac26 | `zbirna/*` | #1130, #1311, #2267, #2271, #2274, #2280 | Ready 2, osnutkov 4 (22. 12.). |
| Zbirni PR | partyslo | `zbirna/*` | #788, #1585, #1701 | Ready 0, osnutkov 3 (22. 12.). |
| Sedem prog iz #1356 in šest iz #1369 gre v igro (uporabnik 24. 12.) | partyslo | `zbirna/proge-15-a-b-2412`, `zbirna/proge-15-b-b-2412` | #1356, #1369 | Pregled DA za obe (25. 12.); #1356 čaka golden, #1369 gre za #788. |
| Zbirni PR | ni oznake | `zbirna/*` | #1666, #1672, #1673, #1674, #1675, #1676 | Ready 0, osnutkov 6 (22. 12.). |
| Realizem | biketraveler | `realizem/*` | #1581 | Ready (22. 12.). |
| Realizem | partyslo | `realizem/*` | #1582, #2101 | Ready 1, osnutkov 1 (22. 12.). |
| Realizem | croatiadata | `realizem/*` | #783 | Osnutek (22. 12.). Do 28. 12. jih vodi jure.kopac26. |
| Grafika | biketraveler | `grafika/*` | #1125, #1529, #1537, #1768, #1903, #2027 | Ready 1, osnutkov 5 (22. 12.). |
| Grafika | jure.kopac26 | `grafika/*` | #1930 | Osnutek (22. 12.). |
| Grafika | partyslo | `grafika/*` | #1511 | Ready (22. 12.). |
| Pravila, dokumenti, testi in CI | biketraveler | razne | #1386, #1782 | Ready 0, osnutkov 2 (22. 12.). |
| Pravila, dokumenti, testi in CI | jure.kopac26 | razne | #1754, #2108 | Ready 0, osnutkov 2 (22. 12.). |
| Pravila, dokumenti, testi in CI | partyslo | razne | #1275, #1779 | Ready 0, osnutkov 2 (22. 12.). |
| Pravila, dokumenti, testi in CI | ni oznake | razne | #1628 | Ready (22. 12.). |
| Optimizacija, telefon in gneča | partyslo | razne | #1319, #1435, #1877 | Ready 0, osnutkov 3 (22. 12.). |
| Dodelave prog (dan dirke, »resnica«) | biketraveler | `dodelava/*` | #1611, #1817 | Ready 1, osnutkov 1 (22. 12.). |
| Dodelave prog (dan dirke, »resnica«) | jure.kopac26 | `dodelava/*` | #1818 | Osnutek (22. 12.). |
| Dodelave prog (dan dirke, »resnica«) | partyslo | `dodelava/*` | #1250, #1254, #1663 | Ready 1, osnutkov 2 (22. 12.). |
| Posodobitev vseh 67 nezamrznjenih prog po resničnosti (uporabnik 22. 12.; ena proga = en PR) | partyslo | `dodelava/*-resnica`, `resnicnost/*` | brez PR | #2089 in #2093 sta na `main` s #2309 (25. 12.). Popisi na #1627; oddane `proge/*-posodobitev-2512` čakajo pregled ali vrsto (25. 12.). |
| Popravki `main` in vožnje | biketraveler | `popravek*/…` | #1394 | Ready (23. 12.). |
| Popravki `main` in vožnje | jure.kopac26 | `popravek*/…` | #1342, #2087, #2159 | Ready 0, osnutkov 3 (22. 12.). |
| Popravki `main` in vožnje | partyslo | `popravek*/…` | #2100, #2107, #2114 | Ready 0, osnutkov 3 (22. 12.). |
| Popravki prog po popisu (#1627) | partyslo | `dodelava/*-odgovori` | #2236 | Osnutek (22. 12.). |
| Druga faza prog po popisu (#1627) | partyslo | `dodelava/*-faza-2` | #2227 | Osnutek (25. 12.); ostali PR tega sklopa zaprti, vsebina je že na `main`. |
| Orodje `spoji-main`: blok zamrznjenih prog v `README.md`, tabele v `.md` | jure.kopac26 | `popravek/orodji-spoj-pravni`, `popravek/spoji-main-union-2312` | #2249 | Osnutek (23. 12.); #2225 je na `main` s svežnjem #2256. |
| Svoj tok za živali (meni in čakanje na stanje sta na `main`: #2243, #2244) | jure.kopac26 | `popravek/zivali-svoj-tok-2312` | — | Veja brez PR (23. 12.). |
| `docs/vrsta.md` (ureja jo samo ena seja) | partyslo | `docs/vrsta-2512-c` | brez PR | Uskladitev z GitHubom (25. 12.); #2270 in #2330 sta na `main`. |
| Vsi deli vozil v garaži: sveženj B (A je na `main`; prednost, uporabnik 24. 12.) | jure.kopac26 | `zbirna/vsi-deli-c-2512`, `garaza/kaze-vsi-deli-2412` | #2283 | `vsi-deli-c` (brez PR) nadomešča #2283 (osnutek, `zbirna/vsi-deli-b-2412`). Pregled DA; pred združitvijo spor z `main` v `tests/shards.test.js` (25. 12.). |
| Ograja pred hribom (popis `docs/ograja-hrib.md`) | jure.kopac26 | `popravek/ograja-hrib-jure-2412` | brez PR | V delu (24. 12.); Caracoles in Šipko dela biketraveler. |
| Ograja pred hribom: Caracoles in Šipka (K189, K197) | biketraveler | `trki/ograja-hrib-caracoles*-2412`, `popravek/ograja-hrib-sipka-2412` | brez PR | Pregled DA; koda je v `zbirna/faza-3-ostali-c-2512`, čaka golden (25. 12.). |
| Preosvetljen avto igralca in temni tekmeci | jure.kopac26 | `grafika/avto-osvetlitev-2412` | brez PR | Pregled DA; #2309 je na `main` (25. 12.). |
| Bâlea, Romunija: podaljšek na 4,96 km | jure.kopac26 | `proge/balea-podaljsek-2412` | brez PR | Pregled DA; #2309 je na `main` (25. 12.). |
| Rastro: nočne cestne luči | partyslo | `zmogljivost/rastro-noc-2412`, `zbirna/majhni-8-2412` | brez PR | Pregled DA; v zbirni (24. 12.). |
| Rastro: bela lisa na cesti ponoči v dežju (K242, K252) | biketraveler | `popravek/rastro-lisa*-2412` | brez PR | K242 ima DA (gre v `zbirna/majhni-8-2412`), K252 v pregledu (24. 12.). |
| Nočni snop žarometov sledi višini ceste (K254) | biketraveler | `grafika/snop-cesta-2412` | brez PR | V delu (24. 12.); samo veja in slike. |
| Zasluge: manjkajoči viri prog (`docs/zasluge/`) | partyslo | `docs/zasluge-partyslo-2412` | brez PR | Čaka prevzem v zbirno (24. 12.). |
| Sepang in Pembrey pod mejo risanja | partyslo | `popravek/perf-sepang-pembrey-2412` | brez PR | Pregled DA (24. 12.). |
| Oprijem na produ in pesku (Sakhir, Biķernieki; B678, B679) | biketraveler | `proge/*-oprijem-2412` | brez PR | V pregledu (24. 12.). |
| Monaco kot običajna proga (uporabnik 28. 12.: »Monaco gre v igro«) | jure.kopac26 | `proge/monaco-prava-2812` | brez PR | Oddano; čaka na `golden.yml` z `odmrzni=monaco`. Demo: Pikes (#2396) in novi Monaco (#2395) sta na `main`. |
| Makadam s 3D reliefom na vseh makadamskih cestah (uporabnik 24. 12.) | jure.kopac26 | `proge/makadam-relief*-2412` | brez PR | V delu (24. 12.). |
| Skupine gledalcev na gorskih progah (osvežitev #785) | partyslo | `ljudje/skupine-dejavnosti-2412` | brez PR | V delu (24. 12.). |
| Notranjosti pri odprtih vratih (K176–K178) | biketraveler | `grafika/notranjost-*-2412` | brez PR | V delu (24. 12.); sveženj 3 (K178, 13 vozil) je na `main`. |
| Garaža: dodelave po odgovorih (strešno okno, TITAN, MRAVLJA, PREDSEDNIK, vetrovnik; K154, B664, B666, B667) | biketraveler | `garaza/*-2412` | brez PR | V delu (24. 12.). |
| Cene avtov in nadgradenj (B665) | biketraveler | `popravek/cene-nadgradenj-b-2412` | brez PR | V delu (24. 12.). |
| Trebević na nastavitvi VISOKA: manj oglišč (K174) | biketraveler | `grafika/trebevic-visoka-2412` | brez PR | Pripravljeno, v pregledu (24. 12.). |
| AI: stopnja super težka, svoja linija tekmecev (nadomesti #605, K175) | jure.kopac26 | `ai/super-tezka-3-3012` | #2469 (osnutek) | Popravljeno po pregledu (30. 12.), ponovni pregled DA (K1315); stara veja `osvezi/super-tezka-2-2412` je vključena, #605 se lahko zapre. |
| Zamenljivi deli na vozilih (K105–K116) in popravki po pregledih | biketraveler | `garaza/deli-*-2412`, `test/deli-telefon*-2412` | brez PR | V delu (24. 12.); `test/deli-telefon-c-2412` ima DA, nenarisani deli (`garaza/deli-ostanek-2412`) v pregledu. |
| Pokanje šip po skupinah vozil (K103, K131–K138) | biketraveler | `sipe/*-2412`, `zbirna/sipe-c-2512` | brez PR | Pregled DA (B876); čaka `vsi-deli-c` na `main`, nato spoj z `main` in nov sha; do takrat se ne združuje (25. 12.). |
| Garaža: pogled od spodaj, izbran predlog A (K147, K161) | biketraveler | `garaza/pogled-spodaj-2412` | brez PR | V delu (24. 12.). |
| Tretja faza prog: skupni sveženj vej z oceno DA | jure.kopac26 | `zbirna/faza-3-ostali-c-2512`, `zbirna/faza-3-jure-d-2512` | brez PR | Obe veji imata DA in čakata vrsto in golden (25. 12.). |
| Popravki #788 in majhni popravki: sveženj vej z oceno DA | partyslo | `zbirna/788-majhni-10-2512` (iz `zbirna/788-popravki-b-2512`, `zbirna/majhni-10-2512`) | brez PR | Spoj narejen, zadnji preverjanji (25. 12.); sveženj je začel jure.kopac26. |
| Nova fizika: zavore zunaj asfalta, speljevanje v klanec, izhod iz boksov (po #2277) | partyslo | `fizika/nova-izboljsave-b-2512` | brez PR | Pregled DA, testi zeleni, slike narejene (25. 12.); čaka »ok« uporabnika in PR. |
| Nova fizika: grebeni in doline (668 C), vožnja po pesku s kolesnicami (po `fizika/nova-izboljsave-b-2512`) | jure.kopac26 | `fizika/nova-pesek-2712` | brez PR | Oddano 27. 12., uporabnik je izbral srednjo moč peska (713 B); čaka neodvisen pregled. 668 C je ločen commit. |
| Nova fizika: zaviranje na makadamu (667 B), nato svoji časi za medalje (669 C) | jure.kopac26 | `fizika/nova-makadam-2712` (iz `fizika/nova-pesek-2712`) | brez PR | Oboje oddano 27. 12. v ločenih commitih, čaka neodvisen pregled. |
| Strehe ob prelazih (7 prog) | jure.kopac26 | `popravek/strehe-prelazi-2412` | brez PR | Čaka neodvisen pregled; #2309 je na `main` (25. 12.), golden v svežnju po njem. |
| Vsi deli za BURJA R7, VIHAR V8 in STRELA EV | jure.kopac26 | `zbirna/garaza-d-2412` | brez PR | Popravljeno po NE, v ponovnem pregledu pri partyslo (24. 12.). |
| Garaža: vrata pri LASTOVKI in GASILCU (B760) | jure.kopac26 | `garaza/vrata-lastovka-gasilec-2412` | brez PR | Pregled DA; na `main` šele za #685 (24. 12.). |
| Garaža: tretja zavorna luč na KARAVANU in ENOPROSTORCU (K221, K233) | biketraveler | `garaza/karavan-luc-krilo-d-2412`, `zbirna/garaza-e-2412` | brez PR | Pregled DA; gre v `zbirna/garaza-e-2412` (K240, 24. 12.). |
| Garaža: zatemnitev stekel in barva kabine (K224) | biketraveler | `garaza/barva-zatemnitev-b-2412` | brez PR | Pregled DA; gre v `zbirna/garaza-e-2412` (24. 12.). |
| Kildare, Irska: faza 3 | partyslo | `proge/kildare-faza-3-2412` | brez PR | Pregled DA; gre v `zbirna/faza-3-jure-2412` (24. 12.). |
| Skale ob cesti na strmem bregu v zraku (K243) | biketraveler | brez veje | brez PR | Čaka »ok« uporabnika (kartica `d15-skale`, 24. 12.). |
| Canaries: videz, krogi 1–3 | jure.kopac26 | `osvezi/canaries-videz-2712` | #2391 | Uporabnikov »ok« 27. 12.; reference osvežene v Actions, čaka zelen CI. Kroga 4 in 5 sta ločena. |
| Nova proga: Maracas, Trinidad in Tobago | brez lastnika | `nove-proge/maracas` | #1503 | Osnutek brez oznake (23. 12.); novih prog ne začenjamo (O-13-1), usodo določi uporabnik. |
| Kanali in pošta računov (ne združuj) | vsak račun svoj | `claude/kanal-*`, `posta/*` | #1161, #1162, #1163, #1621, #1625, #1626, #1627 | Stalni osnutki; niso za `main`. |
| Proge: nove (začete) in pregledi | partyslo | razne | #1330, #1365, #1504, #1544 | Ready 1, osnutkov 3 (22. 12.). |
| Trki: M3 okvare | jure.kopac26 | `osvezi/m3-okvare-c-2512` | #2374 | Reference osvežene v Actions (27. 12.: Livorno, Pikes Peak z makadamom), čaka zelen CI. Za njim M4 (`osvezi/m4-realizem-c-2612`), nato se zapre #1596. |
| Podaljšave prog | biketraveler | `podaljsava/*` | #1682, #1914 | Ready 1, osnutkov 1 (22. 12.). |
| Izbris 36 prog (34 zamrznjenih, Harju in Giza) | jure.kopac26 | `izbris/proge-avti`, `zbirna/izbris-prog-c-2512` | #1756 | Osnutek (22. 12.); `zbirna/izbris-prog-c-2512` ima DA in čaka vrsto (25. 12.). |
| Vreme med dirko: ploha (jedro in posnetek) | jure.kopac26 | `vreme-med-dirko/jedro-cista` | #1962 | Ready (22. 12.). |
| Podvozje in pogled od spodaj (en PR na avto) | jure.kopac26 | `podvozje/*` | brez PR | #2076 in #2082 zaprta (25. 12.), vsebina je že na `main`. |
| Sveženj P1 (proge): #1661, #1791, #1837, #1840, #1841, #1843, #1849 | partyslo | `zbirna/svezenj-p1-proge` | #2062 | Osnutek (25. 12.); veja je v svežnju `spoji/1818-758-2062-b-2412`, izvirni PR zaprti (vsebina je v #2062). |
| Sveženj P2 (skupna koda): #1647, #1660, #1878 | partyslo | `zbirna/svezenj-p2-skupna-koda` | #2063 | Osnutek 22. 12.; čaka golden; #1660 (zaprt, vsebina je v #2063) na `main` pred #1877. |
| Kanaba, Uganda: dodelava realizma (B276) | biketraveler | `dodelava/kanaba-odgovori` (nad #2056) | – | narejeno 23. 12., brez PR; ostaneta ograja pri 2384 L (#2119) in konec zidu pri 4540 L (po #2058). |
| Kanaba, Uganda: druga faza realizma (B381) | biketraveler | `dodelava/kanaba-faza-2` (nad `dodelava/kanaba-odgovori`) | – | narejeno 23. 12., brez PR: ustji 2384 L in 4700 D, vrzel 4681 D; vprašanja v `docs/proge/kanaba.md`. |
| Ceste: vse žive proge široke najmanj 9 m (uporabnik 25. 12.) | jure.kopac26 | `ceste/najmanj-9m-2512` | #2318 | Osnutek (25. 12.); po pregledu NE popravljen (55aa92151), dve mesti (Harju, Hiva) čakata odločitev uporabnika (8055238867). |
| Skale ob cesti na tleh: Izoard, Porto Moniz, Bâlea, Medeu | jure.kopac26 | `popravek/skale-tla-2512` | #2319 | Ready (25. 12.); pregled DA, golden narejen, CI zelen, čaka združitev. Sorodna vrstica: K243. |
| Rdeči sij zadnjih luči z mehkim robom | jure.kopac26 | `grafika/rdeci-sij-2512` | #2320 | Ready (25. 12.); pregled DA, zelen, čaka vrstni red. |
| Garaža: cene delov rastejo s ceno avta (B874) | biketraveler | `garaza/cene-mali-2512` | #2322 | Ready (25. 12.); pregled DA, spor z `main`; čaka #2331 na `main`, nato osvežitev. |
| Makadam: 3D relief na petih progah, lak na soncu (B873) | biketraveler | `zbirna/lesk-makadam-2512` | #2323 | Osnutek (25. 12.); po #2318 spoj `main`, golden in CI. Sorodna vrstica: makadamski relief (jure.kopac26). |
| Garaža: slike na gumbih « » in gumb za osebna ali velika vozila | partyslo | `garaza/gumb-vrsta-slike-2512` | #2324 | Ready (25. 12.); spor z `main`, čaka #2331 na `main`, nato osvežitev. |
| Zürich, demo: frčade, ravne strehe z gramozom, okolica | partyslo | `proge/zurich-demo-6-2412` | #2325 | Ready (25. 12.); pregled DA, padli del testov teče znova. |
| Chapman's Peak: natančnejša demo proga, manj klicev risanja | partyslo | `proge/chapman-demo-6-2412` | #2326 | Ready (25. 12.); pregled DA (s popravkom `popravek/chapman-stalen-svet-2512`, že v veji), golden narejen, zelen, čaka vrstni red. |
| Pikes Peak, demo: videz po virih, brežina brez ograje (asfalt in makadam) | partyslo | `proge/pikes-demo-6-2512` | #2371 | Ready (26. 12.); videz in premik meje potrjena (685, 693), pregled DA, golden narejen, v testih. |
| Proge v meniju: Hafit, Ouninpohja, Vršič, Rio | partyslo | `zbirna/menijske-proge-d-2512` | #2327 | Ready (25. 12.); golden zavrnjen (10 slik Ouninpohje ima v imenu »jezero«), čaka odgovor uporabnika o preimenovanju. Vsebuje `zbirna/menijske-proge-b-2412`; suzuka, dades, kudowa, sogeri ostanejo zamrznjene. |
| Kariera: šola vožnje na parkirišču kot edina naloga (predogled) | jure.kopac26 | `kariera/sola-parkirisce-2512` | #2314 | Osnutek (25. 12.): samo za predogled, ne za združitev; čaka mnenje uporabnika. |
| Garaža: krajše risanje zaslona ob hitri menjavi avta | partyslo | `popravek/garaza-tekoca-perun-2512` | #2331 | Osnutek (25. 12.); `garaza-tekoca-3` v CI rdeč, teče drugi krog. Pred #2322 in #2324. |
| Dolge luči: svetle stene in ograje ponoči ne pregorijo | partyslo | `popravek/snop-stene-2512` | #2333 | Ready (25. 12.); pregled DA, v testih. |
| Sveženj P327 (#1818, #758, #2062) s cesto 9 m na progi Stavrovouni, Ciper | partyslo | `spoji/1818-758-2062-b-2412`, `ceste/stavrovouni-9m-2512` | brez PR | Pregled DA za sveženj in 9 m (25. 12.); na vrsto pride med svežnji, golden vse proge. |
| Manjši popravki iz pregledov | partyslo | `popravki/manjsi-skupni-2512` | brez PR | Oddano (25. 12.), neodvisen pregled teče. |
| Nestabilna garažna testa (`garaza-tekoca-2`, `garaza-skoda-vozila`) | partyslo | `popravek/garaza-testi-stabilni-2512` | brez PR | V delu (25. 12.); oddaja in pregled še sledita. |
| Garaža: obris delov (K275, prednost uporabnika) | biketraveler | `garaza/obris-dela-2512` | brez PR | Pregled DA (`fa1d9a47f`); čaka spoj z `main` (spor v `js/garage3d.js`) in nov sha, nato PR (25. 12.). |
| Garaža brez polic: klik na del avta (uporabnikova izbira A, različica 4) | jure.kopac26 | `garaza/brez-polic-igra-2912` | brez PR | Popravljeno po ponovnem pregledu (30. 12.), v skupni veji `garaza/skupaj-3012`; slike na `slike/garaza-brez-polic-igra-2912`. |
| Garaža: *Izberi* izbere avto in odpre izbiro proge (847 A) | jure.kopac26 | `garaza/izberi-proga-2912` | brez PR | V skupni veji `garaza/skupaj-3012` (30. 12.). V prvenstvu in z zemljevida kariere, kjer je proga določena, avto samo izbere. |
| Garaža: skupna veja (brez polic, avto brez kolesa, *Izberi*) | biketraveler | `pregled/garaza-skupaj-k1321-3012` | #2467, osnutek | `garaza/skupaj-3012`, svež `main` in popravek sličic po dotiku (pregled K1321, 30. 12.). Slike nalepk čakajo odločitev uporabnika. |
| Garaža: kamera, ena razdalja za avte, druga za tovornjake (K1523) | biketraveler | `garaza/kamera-k1523-3012` | brez PR, za #2467 | Po odločitvi uporabnika (kartica 871, odgovor A); vsebuje svež `main`. Čaka neodvisen pregled. |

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

## Zaloga (UKAZ 1.45, stanje 25. 12.; odprti PR po oznaki `v-delu:<račun>`)
Pred zagonom seje na PR dodaj oznako `v-delu:<račun>`; PR z oznako drugega računa ne jemlji. Natančen seznam: `gh api 'repos/jurekopac26-beep/dirkaska-igra/issues?labels=v-delu:<račun>&state=open'`.

| Račun (`v-delu`) | Odprti PR | Od tega Ready | Osnutki |
|---|---|---|---|
| biketraveler | 27 | 9 | 18 |
| jure.kopac26 | 12 | 5 | 7 |
| partyslo | 41 | 10 | 31 |
| croatiadata | 4 | 1 | 3 |
| — (brez oznake) | 20 | 1 | 19 |

Skupaj 104 odprtih (26 Ready, 78 osnutkov); PR z dvema oznakama je štet pri obeh računih.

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
| Nova proga: Šipka, Bolgarija (A Šipka, B Trigrad, C Melnik na strani Odločitve) | partyslo (rezerva croatiadata) | PR #1095 (podatki A; zaprt 23. 12.); čaka »ok« (kartica proge-bolgarija-pot) |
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
| 21. 12. | #1779 #1683 #1503 | Osvežitev PR s spori, lihi, skupina A (tabla #382, točka 3) | partyslo | seja teče; #1683 zaprt. |
| 21. 12. | #1319 #1191 #1095 #1061 #685 | Osvežitev PR s spori, lihi, skupina B (točka 3) | partyslo | seja teče; #1095 zaprt. |
| 21. 12. | — | Zapiranje zastarelih PR po h-03/h-04/h-09 (točka 4) | partyslo | seja teče; veje ostanejo. |
| 21. 12. | #1596 | Lokalni pregled pred golden (točka 6); #1254, #1330, #1422, #1622 pregledani prej isti dan | partyslo | seja teče; #1422 in #1622 zaprta. |
| 21. 12. | #1833 | Lokalni pregled Ready PR iz `realizem-popravek/koror` (točka 7) | partyslo | zaprt (25. 12.), brez združitve; poročilo v #1625. |
| 29. 12. | veja `zmogljivost/meni-prog-2912` (brez PR) | Odprtje menija prog in pokalov brez gradnje vseh prog (`docs/meni-prog.md`) | jure.kopac26 | narejeno, čaka na pregled; vožnja in videz enaka. |
| 29. 12. | `grafika/proge-10-2912`, #2431 | Sveženj 10: nov videz 16 prog in hitrejše risanje štirih | jure.kopac26 | v združevanju. |
| 29. 12. | `zbirna/trki-m5-2912`, #2434 | Novi trki, 1. in 2. stopnja | jure.kopac26 | pregledano; čaka na sveženj 10. |
| 29. 12. | `zbirna/sledi-oprijem-2912`, #2433 | Sledi zemlje v barvi tal in oprijem Nove po 30 m | jure.kopac26 | pregledano; čaka na sveženj 10. |
| 29. 12. | `kariera/pokali-brez-zamrznjenih-2912`, #2435 | Pokali in kariera na izbranih progah | jure.kopac26 | popravek dokončanih pokalov v pregledu. |
| 29. 12. | `zmogljivost/zatikanje-2912`, #2436 | Manj zatikanja med vožnjo | jure.kopac26 | čaka na sveženj 10, nato golden. |
| 29. 12. | `popravek/nestabilni-testi-2912` (brez PR) | Nestabilni testi in napake spletne dirke | jure.kopac26 | v pregledu. |
| 29. 12. | `meni/brez-uvoda-2912` (brez PR) | Dirka brez uvoda | jure.kopac26 | v ponovnem pregledu. |
| 29. 12. | `meni/tester-kliki-2912`, #2437 | Beleženje klikov testerjev (`docs/test-s-prijatelji.md`) | jure.kopac26 | na `main`. |
| 29. 12. | `proge/brez-zime-2912` (brez PR) | Zima samo tam, kjer sneži | jure.kopac26 | pregledano; čaka na odgovor uporabnika. |
| 29. 12. | `popravek/ravni-slik-2912` (brez PR) | Slike tal brez napačnih ravni | jure.kopac26 | pregledano; dopolnitev. |
| 29. 12. | `popravek/zima-nizka-spoj-2912` (brez PR) | Zima na nizki kakovosti | jure.kopac26 | v pregledu, čaka na odgovor uporabnika. |
| 29. 12. | `garaza/zadnje-luci-vse-2912`, #2438 | Zadnje luči vseh vozil | jure.kopac26 | potrjeno; v združevanju. |
| 29. 12. | `garaza/brez-polic-igra-2912` (brez PR) | Garaža brez polic | jure.kopac26 | v pregledu, čaka na odgovor uporabnika. |
| 29. 12. | `proge/zurich-tramvaj-2912` (brez PR) | Zürich: tiri in tramvaj | jure.kopac26 | popravek zagozditve. |
| 29. 12. | `promet/kolone-2912` (brez PR) | Kolone v prometu | jure.kopac26 | v delu. |

Zgodovina (vrstni red 4. in 7. 11., premiki 10. 11., stari prevzemi, odprti PR drugih računov): `docs/arhiv/vrsta-zgodovina.md`.
