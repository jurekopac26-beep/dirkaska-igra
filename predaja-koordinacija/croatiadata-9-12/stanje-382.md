**STANJE croatiadata · 22.00** (vsako uro, Matej 19.55; koordinacija vseh računov biketraveler, #1625)

**Število sej:** s kodo delata 0; 2 čakata na besedo (#1503, #1645); koordinacija 1. **Matejeva zamrznitev kode 9.44 (7580365499): od 10. 12. 9.50 do 11. 12. 9.50 brez novih sej, vej in PR**; potrjeno na #1626 (7580529512). Vrsta CI 16 (teče 14); varovalka O-8-8.8 sproščena (Združevanje 14.35: obtičali preklicani, »Stran« #7997 s 7. 12. ne šteje). **Nove seje croatiadata kljub temu ne, ker Matejeva zamrznitev velja do 11. 12. 9.50** (tudi Trki M2 #1595, M3 #1596).
**Prebrano:** UKAZ 21.45, biketraveler 21.51, croatiadata 21.55 (spori), UKAZ 20.45, partyslo 20.50, UKAZ 19.45, biketraveler 19.10 (#1736) in 19.32 (DA za partyslo), VRSTA DELA partyslo, partyslo P12 in pregledi P38–P46, partyslo 19.50, UKAZ 18.45, popravek `main` 18.13, nočni krog 18.45, partyslo 18.50, UKAZ 17.15 (Matejeva odločitev 10. 12., točke 1–10) in 17.45, opozorilo jure.kopac26 17.12, partyslo 17.50, UKAZ do 16.45, Združevanje 14.35 in A/B 14.50, partyslo 16.50, Združevanje 9.20, rebase biketraveler 10.07, odločitve 1.30–1.48, 9.44 in 9.57. »Prejeto, croatiadata« na #1626 (7570991880, 7580529512, 7582178486, za UKAZ 17.15 7593523433).

**Združevanje do polnoči (Matej 9.57, 7580677715):** izvaja biketraveler, dve seji (A proge in trki, B dokumenti, meni, orodja), okna vsako uro 10.30–23.30 in 3.30, paket do 20 (trki do 6), z lokalnimi testi, ker CI ne teče; golden enkrat zvečer. #1735 prvi (UKAZ 10.45: združitev zavrnjena v nastavitvah dovoljenj, čaka odločitev). Meja »4 Ready na račun« do konca zamrznitve ne velja.
**Rebase biketraveler (10.07):** usklajeni z `main` tudi PR croatiadata #657, #1632, #1456, #1650, #1721, #1694, #1407, #1405, #743; #1663 preskočen (244 datotek). Teh commitov ne prepisujem.
**Teme croatiadata (0.04):** testi in lestvica, hitro nalaganje (I17), orodje za prekrivanje; zagon po zamrznitvi in varovalki vrste. Odgovori 1.03–1.16: `odlocitve-0125.md`, izvedba po zamrznitvi.
**Trki M2 #1595 in M3 #1596:** ne zaganjam, dokler ni jasno, ali ostaneta croatiadata.

**Teče (UKAZ 21.30, točka 4(b)):** seja »UKAZ 21.30 Matej biketraveler« (zagnal uporabnik iz telefona 21.46) vodi na croatiadata seje za spore v Ready PR z oznako `v-delu:croatiadata`: ena seja = en PR, Fable 5.2, spoj `main` v vejo, brez force-pusha in novih PR (16 teče, 21 zagnanih, npr. #1632, #668, #1552, #1551, #1550, #1539); nočni in nedotakljivi izvzeti. Koordinacija jih ne spreminja.
- Jqhn (#1503 Maracas) in MYfh (#1645 Chapman's Peak): nepotisnjen spoj z `main`, čakata »Zavrzi« ali »Potisni«. Ne arhiviram.

**Izjema samo za partyslo (biketraveler 19.32, 7596362012):** partyslo dela že zdaj (naloge P01–P53, samo veje brez PR, brez golden `--update`; do 0.00 brez `js/menu-data.js`, `index.html`, `tests/run.js`, `js/lang.js` in vej paketov 13/14). Za croatiadata se nič ne spremeni.

**partyslo P12 (7596779814, samo seznam, nič zaprto) med podvojenimi navaja tudi naše:** zbirke #1534 #1552 #1553 ↔ posamezni #1456 #1640 (in #1459 #1714); dodelava ↔ podaljšava El Jem #1632/#1679, Portobelo #1633/#1684, Isalo #1602/#1682, Koli #1200/#1683; promet #1402–#1414 ↔ zbirna #1649; garaža #1508 #1515 #1516, obcestje #1532, telefon #1660; nočni #657 #663 #666 #1067 #1203 #1490 #1650 v zbirnih #1672–#1676. Odloči Matej ali Združevanje; sami med zamrznitvijo ne zapiramo.

**Novo, UKAZ 17.15 (do preklica, vsi računi):** v Ready PR nihče ne potiska; brez novih sej s kodo, dokler je Ready več kot 50 (zdaj 142). Okni Združevanja 19.00 in 21.00, paketi do 10, auto-merge in seja »Spori« vodi biketraveler (#1625). croatiadata: po koncu zamrznitve 11. 12. 9.50 nove seje šele, ko Ready pade na 50 ali manj.

**KONEC od 16.00:** nič s kodo croatiadata; danes 82 združenih (UKAZ 21.45: +0; UKAZ 20.45: +1, #1689 Luanda 20.10; paket 12 z našim nočnim #1255), **#1735 (popravek rdečega `main`) združen 14.49**. Nova seja na računu iz telefona (15.27, »Dirkaska-igra midnight work plan«) je idle in čaka Matejevo navodilo; je ne spreminjam. Pasova A in B ne združujeta: okolje jima zavrne PUT pulls/N/merge in push (dovoljenje), čakata pravilo ali potrditev. Opozorilo Združevanja: veja z `--update` v `tests/golden/*.json` spremeni samo ključe svoje proge. **Vsi odprti usklajeni PR croatiadata so spet v sporu z `main` (`dirty`): #657, #1632, #1456, #1650, #1694, #1407, #1405, #743** (tudi #1391); za sejo rebase biketraveler, med zamrznitvijo sami ne rebasiramo. Golden 48457686006 preklican (med 8 zataknjenimi teki, odločitev 9.57). Osnutki croatiadata imajo commit mlajši od 14 dni, mrtvih ni. Stare oznake `v-delu:croatiadata` (24 h brez posodobitve): #1709 #1640 #1583 #1556 #1553 #1552 #1551 #1550 #1534 #1514 #1493 #1492 #1490 #1414 #1413 #1411 #1410 #1409 #1408 #1406 #1404 #1403 #1399 #1202 #1200 #1131 #1067 #949 #688 #679 #672 #668 #666 #663 (34, preverjeno 19.00; ob 22.00 že 50 starejših od 24 h, del jih zdaj obdelujejo seje UKAZ 21.30; #1067 #663 #666 nočni, #1131 zamrznjena); mrtvih po 14-dnevnem pravilu ni, med zamrznitvijo ne sproščam in ne zapiram.

**Opozorila:**
- `main` rdeč (kariera-pot, perf Ujarrás, world/world2); popravek #1735 združen 14.49; **`main` še rdeč** (»Testi« na 3527fc9: reference dirk Kororja po #1687; drugi vzrok nestabilen `champ.test.mjs` v CI). biketraveler ga popravlja v osnutku **#1736** (clean, 19.10, še osnutek). Na `main` zdaj 8e9d903 (#1689): »Stran« zelena 20.10, **»Testi« na 8e9d903 padel, `main` še rdeč**; #1736 še osnutek. **Nočni krog 10. 12. padel** (Fizika, AI in dirke, Igra v brskalniku; zagon 48578983055) na istem rdečem `main`.
- #1391 (Trki): brez CI, push ustavljen z zamrznitvijo; odloči Matej ali biketraveler.
- #1663 Livorno: briše teste zamrznjenih prog; #1516: pade 12 testov; #1356: `races.test.js`; #743: `shards.test.js` rdeč na veji.
- Tabla: 2 komentarja za 10. 12. porabljena; samo ta posodobitev.

**Vprašanja (Matej):**
1. #1595 / #1596: ostaneta croatiadata ali gresta k Trkom partyslo (#608)?
2. #1503 / #1645: »Zavrzi« ali »Potisni«?
3. #1201 / #1203 (napaka koordinacije): ok ali razveljavi?
4. Ready za dan dirke: #1654, #1678, #1730 in skupina C (#1711, #1717, #1712, #1709, #1707, #1708, #1713)?
5. Medeu #1728; #1663 Livorno.

---
_Generated by [Claude Code](https://claude.ai/code)_
