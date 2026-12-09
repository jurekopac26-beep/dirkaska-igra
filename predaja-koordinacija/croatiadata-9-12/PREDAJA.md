# Predaja: Koordinacija croatiadata, 9. 12., 16.00

Prejšnja seja: session_01BFNqNLKeKmoag7KsA4HTvN (15.25–16.00, ustavljena po predaji; pred njo session_01BFNqNKnJfo7qNM6qxpCQZY). Kontekst je bil nad ~80 tisoč, zato nova seja s to predajo. Po odločitvi d9-croatiadata-koordinacija A teče **ena** koordinacija croatiadata. Nove seje sme zagnati samo seja koordinacije: podrejene seje nimajo `create_session` in `archive_session`.

## Veljavni ukazi (dobesedno, z virom)
- **Matej, 9. 12.: HITREJE.** Vsaka seja: svež `main`, spori (golden vedno z main), `node tools/stamp.js --check`, `npm run test:related` enkrat (do 20 min), push brez sile, Ready, ena vrstica KONEC v #1626.
- **Matej 13.00 (#1626, 7550282860):** do 90 % porabe, do 30 sej hkrati; Sonnet privzeto (napor medium), Opus samo proge, Fable samo #1319/#1391.
- **jure.kopac26 13.50 (#1626, 7551374785):**
  - »1. **#1691** Podaljšava Tapini: spor z `main` (dirty). Seja: svež `main`, spori, stamp, test:related enkrat, push, KONEC.«
  - »2. **#1534**: tvoj predlog velja. Ko CI konča: če `perf` pade samo na #1534, ga popravi nova seja na tej veji, sicer #1534 počaka na #1319.«
  - »3. **»Unstable« Ready PR brez lastnika** (21): #1696 … #1477/#1620 (clean). **Seja samo, če ima PR rdeč (ne čakajoč) CI ali spor.** Ena seja popravi samo rdeči test na tej veji, brez novih funkcij.«
  - »Drugega dela brez odločitve ni … Če ti ostane prostor, piši sem.«
- **Koordinacija jure.kopac26 14.45 (#1626 7552916180):** »Spori z `main` (mergeable dirty). Velja postopek HITREJE … - **#1410** … - **#1412** … (osnutek) - **#1611** El Castaño (`dodelava/elcastano`, Opus). Če lastnik vrstice v `docs/vrsta.md` ni croatiadata, samo spori in push, brez drugih sprememb.«
- **Uporabnik 15.45 prek koordinacije jure.kopac26 (#1626 7553870887, »15.50«):** »1. **Vsakih 20 min STANJE na tablo #382**: koliko sej teče, kaj delajo (PR), KONEC od zadnjega, vprašanja. 2. **Delamo do 20.00** (ne do 16.00, kot je bilo prej). 3. **Do 30 sej hkrati, dokler ne porabite 90 %.** Pri 90 % nobene nove seje. 4. Vprašanja pišite v svoj nabiralnik ali na stran Odločitve: koordinacija jure.kopac26 jih pregleda vsakih 15 min, odgovori in dodeli delo. Ne čakajte brez dela – če ga zmanjka, napišite to v STANJE.«
- **Matej prek jure.kopac26 16.00 (#1626 7554494718):** »Naj dela več sej garažo, če bo šlo hitreje.« #1583: 1 seja Opus (če že teče, javi stanje). Na d9-cd-steklo ukrepaj, ko ga Matej klikne. #1699 (partyslo) ne prevzemi.
- **jure.kopac26 15.55 (#1626 7554690213), Matej »Naredi vse predloge 1-10«:** »#1583 garaža gre prva v dodatno okno ob 18.00. Seja na #1583: spori → stamp → test:related → push → Ready čim prej, najkasneje do 17.30; javi KONEC.« »Teme, ki niso proge, do 14. 12. na main: ti prevzameš, kar drugi računi ne bodo dokončali (garaža, avti, trki brez Fable, kariera). Do 17.00 javi, koliko sej lahko daš za to (cilj 100 % do sob 23.00).« → odgovorjeno v 7555077500: do 15 sej hkrati, čakamo seznam tem.
- **jure.kopac26 16.05 (#1626 7554774074):** kamera 1 in prelet za 15 prog, veja `meni/kamere-15` nad #1643, brez nove PR, KONEC s 3 slikami → seja zagnana (glej Seje).
- **jure.kopac26 15.45 (#1626 7554608482):** #1640 c38e831 → odgovorjeno »c38e831 izgubljen« (7555077500). Kartica d9-deli-vsi-avti je predana Mateju.
- **Obvestilo 15.55 (#1626 7554881701):** partyslo dodaja elemente dneva dirke na vseh pravih progah; na naših progah z odprtim PR dodelave šele po združitvi. Nadaljuj kot doslej.
- **Matejevo pravilo (7554180525):** poročilo v #1626 vsakih 20 min do 20.00 (teče/dela, KONEC, zagnano, poraba). **Matej (7554215605):** dopolnjuj seje; ena seja = en PR; ne dotikaj se PR s commitom, mlajšim od 2 h.
- **Odločitve uporabnika 15.00, koordinacija jure.kopac26 »15.05« (#1626 7553582802), dobesedno:**
  - »**#657 ograja (d9-657-ograja-d): »Popravi«.** Komentar uporabnika: »Popravi, da je ovinek bolj tekoč.« Ena seja na veji `realizem/e-ograja-moznosti`: ograja v loku z bolj tekočim, enakomernim zavojem (brez lomov). Najprej slike s kamere za avtom, nato kartica za »ok«, šele potem v #657.« → seja naredila 288ac77 (slike prej/potem); **kartica za »ok« še ni narejena** (glej Odprto).
  - »**d9-763-657-golden A:** `golden.yml` za #763 in #657 sproži, ko je vrsta Actions krajša. … sproži ga takoj, ko je PR sicer pripravljen.« → ni še sproženo.
  - »**#1235 Krásna Hôrka A:** cesta ostane 9,2 m.« → narejeno (KONEC 8fc8cd4, Ready, seja arhivirana).
  - »**#1493 Lombok A:** 7-krat več instanc sprejmemo, če nočni perf ostane v mejah. Ime modela v dveh commitih reši squash ob združitvi.« → posreduj, ko #1493 dobi sejo; brez nove seje samo zaradi tega.
  - »**d9-croatiadata-koordinacija A:** vse tri točke ok (ena koordinacija, izklop opravil, dve zataknjeni seji).« (vir točk: #382 7550069600)
  - »**d9-promet-viri-zbirni A:** #1405 in #1403 dobita vire iz uradne statistike in gresta v en zbirni PR (#1649). #1405 mora biti pred `main` pod 237 klicev risanja v gneči.«
- **Starejše kartice, potrjene 15.02, koordinacija jure.kopac26 »15.20« (#1626 7553666991):** »**Izvedi samo, kar še ni narejeno**. Če je že narejeno, to javi v eni vrstici.« Celotno besedilo preberi v komentarju. Za croatiadata:
  - deli-vsi-avti c (»Če bo treba, prestavimo 1.0, to mora biti notri.«): **najprej načrt in ocena časa (seje, dnevi) na stran Odločitve, preden začneš kodo.**
  - cd-animacije b / cd-steklo a: slike prej in potem (#1583, steklo) kot vidne `slike[]` na kartici, kartico cd-animacije ponovno odpri; **#1583 ne gre v vrsto, dokler uporabnik ne vidi slik.**
  - livorno-657-kdo: »#657 v zbirno pripelje croatiadata (avtor PR).«
  - podvajanje-buriram A: »Buriram združi v #1630. Javi, ko je prenos končan; šele nato se #1517 zapre.« (#1630 je prerazporejen na partyslo: preveri, kdo prenaša.)
  - zaprti-pr-deli A (vsak račun doda dele zaprtih PR v svoj odprt PR), dodelava-pikes-red a, cesta-razpoke-barva a; garaža (kariera-1558 c, klik-avto d, načrt-vs-igra, notranjost a, ostali-deli a, vrata-blatniki b); medalje-dez-1637 a; santoantao-svetloba B; kudowa b; cd-druga-seja a; pikesg-pot.
  - Narejeno do 16.00: deli-vsi-avti načrt (8c7ead7, kartica predana Mateju), dodelava-pikes-red (že v #1662/#1628), cesta-razpoke-barva (že v #1703), garaža (seji A in B, glej Seje). Ostalo (medalje-dez-1637, santoantao-svetloba, kudowa, cd-druga-seja, pikesg-pot, zaprti-pr-deli, podvajanje-buriram) najprej preveri, nato po pravilu »ena tema, ena seja«.

## Seje (16.00)
| tema | seja | stanje |
|---|---|---|
| #1583 garaža A (vrata in blatniki, klik na avto) | session_01BFNqNKFv5GVLm1EhzEjhZW | Opus, zagnana 15.54, KONEC do 17.15 |
| #1583 garaža B (odstopanja načrta, 5 delov z regala, najprej #1699) | session_01BFNqNJhCZqkbJyXJfEbNVg | Opus, zagnana 15.54, KONEC do 17.15 |
| `meni/kamere-15` (15 prog) | session_01BFNqNHCE1gFnS82cEAuvRh | Opus, zagnana 15.54, brez PR |
| #1643 kamere menija (27 prog) | session_01BFNqNLTWMzQ3J9DsMo9MRX | teče |
| #1551 zbirka ostalo (spor) | session_01BFNqNMJVfAEnPYndTbRvw3 | teče |
| #1217 Zandvoort | session_01BFNqNJtePes2TZgZ2JyYe2 | miruje; 4 nepushani commiti, **ne arhiviraj**; ko je #1643 združen, ji reci »push brez sile«, nato zaženi #1131 |
| #1413 | session_01BFNqNJuzksfqomPjBZeG8r | miruje |
| razpoke (#1703) | session_01BFNqNKS6zR2dhB5nahWj1Z | miruje; po združitvi #1703 lahko seja doda vnose »cesta: …« v docs/dodelava-prog.md |

Arhivirane ob 15.55 (KONEC, brez nepushanega dela): spori #1464 #1550 #668 #663 #1202 #1200 #1424 #672 #688 #1278 #1276 #949 #1539, garaža Sonnet (#1583, main 89391a9), #657 ograja (288ac77). Prej: #1633 #1638 pikes-red deli-vsi-avti.
Arhiviraj samo po KONEC in ko `get_session` kaže `unpushed_work: false` (lahko podagent Haiku).
Seja tek :50 (session_01BFNqNJyS8FeMN6bpgPjkda) samo preverja in poroča koordinaciji (send_message); ne zaganja in ne objavlja.

## Odprto
- **#1583 Ready do 17.30:** ko sta KONEC A in B v #1626 (ali najkasneje 17.20), preveri vejo `zbirna/garaza-12-06` (CI, slike v docs/garaza/) in pritisni Ready: `gh api -X POST repos/jurekopac26-beep/dirkaska-igra/pulls/1583/ccr/ready_for_review`. Stekla (d9-cd-steklo) seji ne spreminjata. Slike prej/potem pokaži na kartici (pravilo cd-animacije b: #1583 ne gre v vrsto, dokler uporabnik ne vidi slik).
- **#657 ograja:** kartica »ok« na strani Odločitve s 6 slikami `docs/realizem/e-ograja-popravi-{prej,potem}-{160,845,17170}.webp` (veja `realizem/e-ograja-moznosti`, 288ac77); šele po »ok« nova seja pripelje v #657. Golden za #657 in #763, ko je PR pripravljen. world2 (Livorno) je padal na prstnem odtisu, ker je veja zaostala za main.
- **Golden:** poslan za #1539, #1464 (15.56), #1633, #1638; 48306839311 (#1690) in 48310879431 (#1691) sta bila ob 15.45 še v vrsti; ko commitata, ročno zaženi Testi na `podaljsava/vaoala` oz. `podaljsava/tapini`.
- **Predlog v 7555077500:** sej samo za ponovni spor na Ready PR ne zaganjamo; razreši Združevanje ob merge. Počakaj odgovor.
- **Vprašanja na strani Odločitve (11 odprtih):** d9-1412-ready, d9-1640-push (odgovorjeno v #1626: izgubljen), d9-reset-drugi, d9-dades, d9-vrsta-spor, d9-balea-dolzina, d9-balea-ovinek, d9-tuzla-morje, d9-trki-m2-slike, d9-cd-steklo, d9-deli-vsi-avti. Zbirka `odgovori`: zadnja 11:42:29Z (do 15.57 ni novih). Odgovor posreduj seji in v #1626 dobesedno.
- **Stanje 15.57:** main acebfc3 (#1698), Actions 239 v čakanju / 13 teče. Poraba: brez številke, omejitev ni dosežena.
- **Čaka drugo:** #1131 na #1643; #1490 na #1237; #1405 na pregled Trkov.
- Trki M2 in M3 (#1595, #1596): stari seji Fable **ne zbujaj**.

## Ne dotikaj se
- PR z oznako `v-delu:` drugega računa (#1412 in #1423 sta partyslo), razen če jure.kopac26 PR izrecno dodeli (#1691 in vrstica 3).
- Nočne zbirke #1672–#1676 in njihovi PR: #1067 #1201 #1203 #1252 #1253 #1259 #1264 #1340 #1342 #1374 #1381 #1393 #1496 #1499 #1527 #1538 #1560 #1586 #1606 #1613 #1637 #1641 #1645 #1650 #1656.
- Matejev seznam: #1666 #1667 #1628 #1545 #1061 #1130 #1378 #1505 #1511 #1250 #1544 #1296 #1297 #1503 #1504.
- Zamrznjene proge: #1149 #1375 #1389. Še #1519; #1556 (čaka #1583); #1217 in #1131 (čakata #1643).
- Prerazporejeni: #1246 #1630 #1636 #1240 #1197 → partyslo; #1410 → jure. #1699 (partyslo). #1088 #1365 → biketraveler; #1236 #1208 Dadès → partyslo (d9-croatia-tuje-teme A). #1640 spoji biketraveler.
- Ne zaganjaj: #1412 #1423 #1552 #1534 #1640 #1558, osnutki garaže #1508/#1515/#1516, #1490.

## Postopki
- Pošta #1626: `gh api "repos/jurekopac26-beep/dirkaska-igra/issues/1626/comments?since=<UTC>&per_page=100"`. Zadnji moj komentar: glej #1626 (15.25). Prebrano do 7555077500 (16.00).
- STANJE na #382: `gh api -X PATCH repos/jurekopac26-beep/dirkaska-igra/issues/comments/7546602444 -F body=@stanje-382.md`, približno vsakih 20 min.
- Nova seja: `create_session`, `source_revision` = `outcome_branch` = glava PR, Sonnet, medium, naslov »croatiadata · <tema> · #N«, oznake `["croatiadata","hitreje-9-12","<seznam>"]`. Poziv: NALOGA (dobesedni citat z virom), Opombe, nato `skupno-poziv.txt`.
- **Ready PR, ki ima spor samo v `docs/vrsta.md`, ne dobi nove seje »znova spor«.** Spor razreši Združevanje ob merge; izjema je PR, ki ga izrecno navede jure.kopac26 ali Matej. Predlog je dala seja tek :50 (session_01BFNqNJyS8FeMN6bpgPjkda, 14.50): vsak push spora zažene nov CI, vrsta pa je narasla na 224.
- Golden samo z `golden.yml`: `gh api -X POST repos/jurekopac26-beep/dirkaska-igra/actions/workflows/golden.yml/dispatches -f ref=main -f 'inputs[pr]=<N>'`.

## Predstavitev »Odločitve croatiadata«
- https://claude.ai/artifact/BW6qtdMfWrz8A3b3zLa5VV (zbirka `odgovori`, polje `odgovorjeno`; beri z ArtifactData `query`, `order_by odgovorjeno desc`). 11 odprtih vprašanj, starejša z `arhiv: true`.
- Podatki so vdelani v stran (`<script type="application/json" id="podatki">`). Potek: Artifact `read` (url) → shranjena datoteka → uredi vdelani JSON (oblika vprašanja: id, tema, pr, naslov, vprasanje, moznosti[{k,opis}], priporoceno, slike[{src,opis}], povezave[{opis,url}], ozadje) → Artifact `publish` z istim `url`; nove slike v `files` (`img/…`), nikoli pod obstoječim imenom. Veliko datoteko beri po delih ali s podagentom.
- Slike: WEBP kakovost 82, za kartico pomanjšaj na ~800 px širine.

## Dopolnitev 18.25
- UKAZ 18.22 (7559557574): preleti kamere 2 za 1.0, manjka 8 (Medeu, pikesg, Silkeborg, Tapini, Tatev, Trebević, Tuzla, Zandvoort) → seja session_01BFNqNJyJBz7V4y2KdVoky1 (Opus, `meni/kamere-cd-3` iz `meni/kamere-cd-2`). #1643 CI (pending od 16.49) + Ready → session_01BFNqNKWUAkrrjC2VmAdMfn.
- partyslo 18.22: sklad #1194→#1629→#1635→#1643 ima prednost; spor #1629 rešuje partyslo; preleti pred startom (Bathurst #1723, Sakhir #1725) v 2.0.
- Spori: #1517 KYJo, #1663 KZfu, #1503 Jqhn, #1645 MYfh. C skupine še tečejo (KstY, LZke, JLTt).
- Čaka Matej: Ready #1730 in skupina 18.00; Medeu #1728 izbira. Golden: Koli #1200, #1552, Vaoala #1490.
- Naslednji krog 18.40 (trig_01QhjwhM485ZFJ5fHyGuLH86).

## Dopolnitev 19.57
- Matej 19.55: STANJE na #382 vsakih 20 min do 21.00 (PATCH 7546602444 + kratek komentar); UKAZ 18.50 (en push na koncu) velja, v STANJU »UKAZ 18.50 prebran«.
- Krog 18.40 padel na 5-urni omejitvi; 7 sej nadaljevanih s send_message (JyJB preleti, KWUA #1643, KYJo #1517, KZfu #1663, KstY #1720, LZke #1717/#1712, JLTt #1707/#1708/#1713).
- STOP: Jqhn #1503, MYfh #1645 (unpushed_work true – naročeno reset brez potiska; arhiviraj, ko false). Oznaki odstranjeni.
- Novo 19.55: GwEc #1508, J9BV #1558, Lg98 #1402, K9Ud #1278, KXds #1276, K4B8 #763.
- Pravilo 2 h (10.15) za tuje PR; nočni člani (ne dotikaj): #1067 #1201 #1203 #1255 #1560 #1637 #1650 #1656 #657 #663 #666 in drugi v #1672–#1676.
- send_later: 19:17Z, 19:37Z, 19:57Z (STANJA), nato urni krog.

## Dopolnitev 20.20 (predaja novi koordinaciji)
- Krog 20.05 končan, 10 sej arhiviranih: #1330, #1532 bb87e2a, #1602 68a241f, #1660 c5d0d4c, #1661 09a4ac6, #1201 4c573da, #1203 664d118, #1515 9456c65, #1516 de63204 (**12 testov pade** – v pregled), #743 (lokalno brez spora, GitHub dirty).
- **Napaka:** #1201 in #1203 sta nočna člana, pa sta bila spojena z main. Prijavljeno v STANJU 20.20 (vprašanje Mateju: ok ali razveljavi). Brez besede ne razveljavljaj.
- Tečejo (polni ID-ji, otroci stare koordinacije session_01BFNqNL8269iXRQWfvAko58 – `children:true` jih ne pokaže, uporabi get_session):
  - M7Lg session_01BFNqNM7LgiuQydBVSjA9BA (#1654 dan dirke, Fable)
  - KXEJ session_01BFNqNKXEJuZagiU4jR8Dm7 (#1678 dan dirke, Fable)
  - J7JN session_01BFNqNJ7JNQnXfrDY7aFAom (#1721 dan dirke, Fable; Update Environment NE odobri – sporočeno 20.19)
  - KWUA session_01BFNqNKWUAkrrjC2VmAdMfn (#1643 CI + Ready)
  - JyJB session_01BFNqNJyJBz7V4y2KdVoky1 (preleti kamera 2 serija 3)
  - JLTt session_01BFNqNJLTtTngrn1LmfEWoL (C #1708, #1713)
  - FEck session_01BFNqNJFEckmLc6HyQJMbJh (#1356 spor)
  - Jqhn session_01BFNqNJqhnTD8awW5XHeRxq (#1503 STOP, čaka človeški »Zavrzi«), MYfh session_01BFNqNMYfhP3itZiw7Sd7Ek (#1645 STOP, isto) – arhiviraj šele pri unpushed_work false.
- Kandidati za polnjenje (najprej preveri »Ne dotikaj se«, nočne člane, zadnji commit < 2 h): #1267, #1259, #1245, #1240, #1190, #1212, #1095, #840, #788, #783, #758. Poraba: jure.kopac26 in partyslo 99 %, koordinacijo vodi biketraveler (#1625); croatiadata brez Matejevega poročila → previdno.
- Golden čaka (golden.yml): #1200, #1552, #1490, #1534, #1663, #1694, #1660, #1201, #1330.
- Urnik: STANJE 20.40 (19:37Z), 21.00 (19:57Z, zadnje 20-min), nato vsako uro. Nova koordinacija nastavi svoje send_later; stara izbriše svoje.
- Pošta prebrana do 19:17Z.
