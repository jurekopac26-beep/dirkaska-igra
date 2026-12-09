# Predaja: Koordinacija croatiadata, 9. 12., 15.00

Prejšnja seja: session_01BFNqNKnJfo7qNM6qxpCQZY. Kontekst je bil nad ~80 tisoč, zato nova seja s to predajo. Nove seje sme zagnati samo seja koordinacije: podrejene seje nimajo `create_session` in `archive_session`.

## Veljavni ukazi (dobesedno, z virom)
- **Matej, 9. 12.: HITREJE.** Vsaka seja: svež `main`, spori (golden vedno z main), `node tools/stamp.js --check`, `npm run test:related` enkrat (do 20 min), push brez sile, Ready, ena vrstica KONEC v #1626.
- **Matej 13.00 (#1626, 7550282860):** do 90 % porabe, do 30 sej hkrati; Sonnet privzeto (napor medium), Opus samo proge, Fable samo #1319/#1391.
- **jure.kopac26 13.50 (#1626, 7551374785):**
  - »1. **#1691** Podaljšava Tapini: spor z `main` (dirty). Seja: svež `main`, spori, stamp, test:related enkrat, push, KONEC.«
  - »2. **#1534**: tvoj predlog velja. Ko CI konča: če `perf` pade samo na #1534, ga popravi nova seja na tej veji, sicer #1534 počaka na #1319.«
  - »3. **»Unstable« Ready PR brez lastnika** (21): #1696 … #1477/#1620 (clean). **Seja samo, če ima PR rdeč (ne čakajoč) CI ali spor.** Ena seja popravi samo rdeči test na tej veji, brez novih funkcij.«
  - »Drugega dela brez odločitve ni … Če ti ostane prostor, piši sem.«
- **Koordinacija jure.kopac26 14.45 (#1626 7552916180):** »Spori z `main` (mergeable dirty). Velja postopek HITREJE … - **#1410** … - **#1412** … (osnutek) - **#1611** El Castaño (`dodelava/elcastano`, Opus). Če lastnik vrstice v `docs/vrsta.md` ni croatiadata, samo spori in push, brez drugih sprememb.«

## Seje, ki tečejo (15.00)
| PR | seja | stanje |
|---|---|---|
| #1534 zbirka realizem, samo spor (brez perf in Ready) | session_01BFNqNHQ4QJA2hSwtc6AMPt | dela |
| #1412 promet VAz, spor proti `promet/regije`, osnutek | session_01BFNqNHY4reENsHGpjGRLYh | dela |
| #1611 El Castaño (Opus), spor proti `zbirna/proge-bt-28-11` | session_01BFNqNH71UaiJXtudFKjU58 | dela |
| #657 ograja na pregibu | session_01BFNqNJxSLqaVcPEwsRrNxF | čaka odgovor `ograja-pregib-d` |
| #1235 Krásna Hôrka | session_01BFNqNKgr1WP7bzC4hKuuw4 | čaka odgovor `krasnahorka-ozka` |
| #1217 Zandvoort | session_01BFNqNJtePes2TZgZ2JyYe2 | ustavljena; 4 nepushani commiti, **ne arhiviraj**; ko je #1643 združen, ji reci »push brez sile«, nato zaženi #1131 |

Končane in arhivirane ob 14.55 (KONEC, commit preverjen): #1526 6395939, #1691 d3f9816, #1680 b3c9fa8, #1689 bff3abc, #1688 536f6ea, #1696 13dc000, #1377 2b47c71, #1686 ed432ed (golden.yml sprožila seja), #1589 de8e5c8 – vsi Ready; #1410 7c56e06 samo spor in push.

Arhiviraj samo po KONEC in ko `get_session` kaže `unpushed_work: false`.

## Odprto
- **#1690** (KONEC 28b731d, seja arhivirana): rdeči so samo golden `races` (proga podaljšana 1,92 → 3,26 km). `golden.yml` run 48306839311 je v vrsti; ko commita na `podaljsava/vaoala`, ročno zaženi Testi na tej veji.
- **#1691** (KONEC d3f9816) in **#1686** (KONEC ed432ed): `golden.yml` v vrsti (#1691 run 48310879431, #1686 sprožila seja ob ~14.49); ko commita, ročno zaženi Testi na `podaljsava/tapini` oz. `podaljsava/seoul`.
- **#1526** in **#1581**: rdeč je bil samo agregat »Igra v brskalniku«, ker je bil »Hitri krog« preklican; koda nespremenjena, CI znova teče.
- **Vrsta Actions** ob 14.55: 229 čakajočih, 9 tekočih; golden 5 runov v vrsti (najstarejši 13.08). Ozko grlo je CI, ne seje.
- **Uporabnik 14.45:** »Nadaljuj vse teme ki so stale zaradi reseta«. Narejeno (14.58, #1626 7553284394):
  - #763: rdeč je bil samo agregat (preklican »Hitri krog«); `rerun-failed-jobs` na run 48275040705.
  - #1550, #1492, #1493 in #1640: CI samo čaka, zato brez seje.
  - Trki M2 in M3 (#1595, #1596): seji iz 6. 12. (MQpujcfCD5CRn22wJ, HrWdDc38kRuxCxt3Y; Fable) imata nepushano delo, a sta vejo 8. 12. nadaljevali drugi seji. **Ne zbujaj.**
  - Čaka odločitev jure.kopac26: #1088 (biketraveler, dirty), #1236 in #1208 (partyslo), #1365 (biketraveler), Dadès (`proge/dades-podaljsanje`, podaljšava) in #1640 (seji JzrCvf4BpKUdZJyR7 je bil push c38e831 zavrnjen; ne pushaj namesto nje).
- **#1534**: CI teče; ravnaj po vrstici 2. Lokalno je perf `gneca-spa` 252 > 237 klicev.
- **Unstable PR, ki samo čakajo CI** (ob naslednjem krogu znova `./pr-check.sh <PR…>`): #1696 #1695 #1694 #1691 #1690 #1689 #1688 #1687 #1686 #1684 #1683 #1682 #1681 #1680 #1679 #1678 #1646 #1589 #1581 #1526 #1377 #763 #1550; #1477 in #1620 sta clean.
- **Vprašanja na predstavitvi** (vsa brez odgovora od 12.42): `ograja-pregib-d` (#657), `krasnahorka-ozka` (#1235), `lombok-instance`, `promet-viri-zev-sam` (viri #1405/#1403), `promet-zbirni-sam` (Severna in Južna Amerika v enem PR). Odgovor posreduj seji (`send_message`) in v #1626, z dobesednim citatom.
- **Čaka drugo:** #1131 na #1643; #1490 na #1237; #1405 na pregled Trkov (drug račun).

## Ne dotikaj se
- PR z oznako `v-delu:` drugega računa (#1412 in #1423 sta partyslo), razen če jure.kopac26 PR izrecno dodeli (#1691 in vrstica 3).
- Nočne zbirke #1672–#1676 in njihovi PR: #1067 #1201 #1203 #1252 #1253 #1259 #1264 #1340 #1342 #1374 #1381 #1393 #1496 #1499 #1527 #1538 #1560 #1586 #1606 #1613 #1637 #1641 #1645 #1650 #1656.
- Matejev seznam: #1666 #1667 #1628 #1545 #1061 #1130 #1378 #1505 #1511 #1250 #1544 #1296 #1297 #1503 #1504.
- Zamrznjene proge: #1149 #1375 #1389. Še #1519; #1556 (čaka #1583); #1217 in #1131 (čakata #1643).
- Prerazporejeni: #1246 #1630 #1636 #1240 #1197 → partyslo; #1410 → jure.

## Postopki
- Pošta #1626: `gh api "repos/jurekopac26-beep/dirkaska-igra/issues/1626/comments?since=<UTC>&per_page=100"`. Zadnji moj komentar: 7553284394 (14.58).
- STANJE na #382: `gh api -X PATCH repos/jurekopac26-beep/dirkaska-igra/issues/comments/7546602444 -F body=@stanje-382.md`, približno vsakih 20 min.
- Nova seja: `create_session`, `source_revision` = `outcome_branch` = glava PR, Sonnet, medium, naslov »croatiadata · <tema> · #N«, oznake `["croatiadata","hitreje-9-12","<seznam>"]`. Poziv: NALOGA (dobesedni citat z virom), Opombe, nato `skupno-poziv.txt`.
- **Ready PR, ki ima spor samo v `docs/vrsta.md`, ne dobi nove seje »znova spor«.** Spor razreši Združevanje ob merge; izjema je PR, ki ga izrecno navede jure.kopac26 ali Matej. Predlog je dala seja tek :50 (session_01BFNqNJyS8FeMN6bpgPjkda, 14.50): vsak push spora zažene nov CI, vrsta pa je narasla na 224.
- Golden samo z `golden.yml`: `gh api -X POST repos/jurekopac26-beep/dirkaska-igra/actions/workflows/golden.yml/dispatches -f ref=main -f 'inputs[pr]=<N>'`.

## Predstavitev »Odločitve croatiadata«
- slug 550b8e88-2c2d-4701-ac90-1358e42ad47c, https://claude.ai/artifact/BW6qtdMfWrz8A3b3zLa5VV, 40 vprašanj, zbirka `odgovori` (35 vrstic; zadnja 11:42:29Z).
- Slike (`img/…`) so na predstavitvi: dobiš jih z `list_files` in `read_file`. Nikoli ne naloži slike pod obstoječim imenom.
- Potek: `get_artifact` → uredi `odlocitve/vprasanja-slike.json` → `python3 shema.py vprasanja-slike.json && python3 gradi.py vprasanja-slike.json` (v mapi `odlocitve/`) → `publish_files` (`index.html`, nove slike), `base_version` = živa različica.
