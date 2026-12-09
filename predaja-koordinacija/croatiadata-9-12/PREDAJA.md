# Predaja: Koordinacija croatiadata, 9. 12., 13.58

Prejšnja seja: session_01BFNqNKnJfo7qNM6qxpCQZY. Kontekst je bil nad ~80 tisoč, zato nova seja s to predajo. Nove seje sme zagnati samo seja koordinacije: podrejene seje nimajo `create_session` in `archive_session`.

## Veljavni ukazi (dobesedno, z virom)
- **Matej, 9. 12.: HITREJE.** Vsaka seja: svež `main`, spori (golden vedno z main), `node tools/stamp.js --check`, `npm run test:related` enkrat (do 20 min), push brez sile, Ready, ena vrstica KONEC v #1626.
- **Matej 13.00 (#1626, 7550282860):** do 90 % porabe, do 30 sej hkrati; Sonnet privzeto (napor medium), Opus samo proge, Fable samo #1319/#1391.
- **jure.kopac26 13.50 (#1626, 7551374785):**
  - »1. **#1691** Podaljšava Tapini: spor z `main` (dirty). Seja: svež `main`, spori, stamp, test:related enkrat, push, KONEC.«
  - »2. **#1534**: tvoj predlog velja. Ko CI konča: če `perf` pade samo na #1534, ga popravi nova seja na tej veji, sicer #1534 počaka na #1319.«
  - »3. **»Unstable« Ready PR brez lastnika** (21): #1696 … #1477/#1620 (clean). **Seja samo, če ima PR rdeč (ne čakajoč) CI ali spor.** Ena seja popravi samo rdeči test na tej veji, brez novih funkcij.«
  - »Drugega dela brez odločitve ni … Če ti ostane prostor, piši sem.«

## Seje, ki tečejo (14.20)
| PR | seja | stanje |
|---|---|---|
| #657 ograja na pregibu | session_01BFNqNJxSLqaVcPEwsRrNxF | čaka odgovor `ograja-pregib-d` |
| #1235 Krásna Hôrka | session_01BFNqNKgr1WP7bzC4hKuuw4 | čaka odgovor `krasnahorka-ozka` |
| #1217 Zandvoort | session_01BFNqNJtePes2TZgZ2JyYe2 | ustavljena; 4 nepushani commiti, **ne arhiviraj**; ko je #1643 združen, ji reci »push brez sile«, nato zaženi #1131 |

Arhiviraj samo po KONEC in ko `get_session` kaže `unpushed_work: false`.

## Odprto
- **#1690** (KONEC 28b731d, seja arhivirana): rdeči so samo golden `races` (proga podaljšana 1,92 → 3,26 km). `golden.yml` run 48306839311 je v vrsti; ko commita na `podaljsava/vaoala`, ročno zaženi Testi na tej veji.
- **#1691** (KONEC d7b5944, seja arhivirana): spor rešen; star CI (0adb667) je padel samo na golden `tapini/*` (proga podaljšana). `golden.yml` run 48310879431 (14.18) je v vrsti; ko commita na `podaljsava/tapini`, ročno zaženi Testi na tej veji.
- **#1526** (KONEC b17b870) in **#1581** (KONEC 6688717), seji arhivirani: rdeč je bil samo agregat »Igra v brskalniku«, ker je bil »Hitri krog« preklican; koda nespremenjena, CI znova teče.
- **Vrsta Actions** ob 14.18: 199 čakajočih, 8 tekočih. Ozko grlo je CI, ne seje.
- **#1534**: CI teče; ravnaj po vrstici 2. Lokalno je perf `gneca-spa` 252 > 237 klicev.
- **Unstable PR, ki samo čakajo CI** (ob naslednjem krogu znova `./pr-check.sh <PR…>`): #1696 #1695 #1694 #1689 #1688 #1687 #1686 #1684 #1683 #1682 #1681 #1680 #1679 #1678 #1646 #1589 #1377; #1477 in #1620 sta clean.
- **Vprašanja na predstavitvi** (vsa brez odgovora od 12.42): `ograja-pregib-d` (#657), `krasnahorka-ozka` (#1235), `lombok-instance`, `promet-viri-zev-sam` (viri #1405/#1403), `promet-zbirni-sam` (Severna in Južna Amerika v enem PR). Odgovor posreduj seji (`send_message`) in v #1626, z dobesednim citatom.
- **Čaka drugo:** #1131 na #1643; #1490 na #1237; #1405 na pregled Trkov (drug račun).

## Ne dotikaj se
- PR z oznako `v-delu:` drugega računa (#1412 in #1423 sta partyslo), razen če jure.kopac26 PR izrecno dodeli (#1691 in vrstica 3).
- Nočne zbirke #1672–#1676 in njihovi PR: #1067 #1201 #1203 #1252 #1253 #1259 #1264 #1340 #1342 #1374 #1381 #1393 #1496 #1499 #1527 #1538 #1560 #1586 #1606 #1613 #1637 #1641 #1645 #1650 #1656.
- Matejev seznam: #1666 #1667 #1628 #1545 #1061 #1130 #1378 #1505 #1511 #1250 #1544 #1296 #1297 #1503 #1504.
- Zamrznjene proge: #1149 #1375 #1389. Še #1519; #1556 (čaka #1583); #1217 in #1131 (čakata #1643).
- Prerazporejeni: #1246 #1630 #1636 #1240 #1197 → partyslo; #1410 → jure.

## Postopki
- Pošta #1626: `gh api "repos/jurekopac26-beep/dirkaska-igra/issues/1626/comments?since=<UTC>&per_page=100"`. Zadnji moj komentar: 7551696224 (13.56).
- STANJE na #382: `gh api -X PATCH repos/jurekopac26-beep/dirkaska-igra/issues/comments/7546602444 -F body=@stanje-382.md`, približno vsakih 20 min.
- Nova seja: `create_session`, `source_revision` = `outcome_branch` = glava PR, Sonnet, medium, naslov »croatiadata · <tema> · #N«, oznake `["croatiadata","hitreje-9-12","<seznam>"]`. Poziv: NALOGA (dobesedni citat z virom), Opombe, nato `skupno-poziv.txt`.
- Golden samo z `golden.yml`: `gh api -X POST repos/jurekopac26-beep/dirkaska-igra/actions/workflows/golden.yml/dispatches -f ref=main -f 'inputs[pr]=<N>'`.

## Predstavitev »Odločitve croatiadata«
- slug 550b8e88-2c2d-4701-ac90-1358e42ad47c, https://claude.ai/artifact/BW6qtdMfWrz8A3b3zLa5VV, 40 vprašanj, zbirka `odgovori` (35 vrstic; zadnja 11:42:29Z).
- Slike (`img/…`) so na predstavitvi: dobiš jih z `list_files` in `read_file`. Nikoli ne naloži slike pod obstoječim imenom.
- Potek: `get_artifact` → uredi `odlocitve/vprasanja-slike.json` → `python3 shema.py vprasanja-slike.json && python3 gradi.py vprasanja-slike.json` (v mapi `odlocitve/`) → `publish_files` (`index.html`, nove slike), `base_version` = živa različica.
