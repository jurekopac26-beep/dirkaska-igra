# Popis vrste prog (nekdanji cilj 70 prog; pregled 4. 12. 2026, osvežen 6. in 9. 12.)

**CILJ JE ZAMENJAN (O-1-14, 1. 12.; `CLAUDE.md`): cilj 1.0 so »obstoječe proge, posodobljene«, novih prog ne začenjamo, 45 avtov (meja; začete dokončamo). Roki: 23. 12. 2026 proge in popravki (od 15. 12. samo proge in popravki), 15. 1. 2027 kandidat, 1. 2. 2027 izid. Števila 70 ni več treba doseči.** Dokument ostaja samo kot popis vrste že začetih PR prog; spodnje številke »do 70« in »napoved datuma« so zgodovinske (stanje 4. 12.). Kode ta pregled ne spreminja.

## Na kratko
- **Na `main` je 115 datotek prog, od tega 69 brez `test`/`pending`.** Dve sta dvojnika države: Harju (Finska, ob Koliju) in Pikes Peak makadam (ZDA, ob asfaltu); oba gresta v test (#1496, #1098, #1497). **Šteje torej 67.**
- ~~Do 70 manjkajo 3 proge.~~ (Zastarelo: cilj 70 prog je zamenjan.)
- V odprtih PR je **37 novih pravih prog** (Perućac iz #1544 je zraven, Maracas in Meteora imata `pending` in ne štejeta) ter 2 progi, ki postaneta pravi (#1149): skupaj 106, več kot cilj. Ovira ni število, ampak vrsta za `main` (proge so v vrsti zadnje), spori z `main` in osnutki brez celotnega CI.
- **Novo od jutra:** #1149 in #1212 sta v »Ready for review« (CI teče), #1539 ni več osnutek; #1544 Perućac je nov osnutek; spor z `main` imajo zdaj #1212, #1241, #1320, #1369, #1503, #1504, #1505, #1544 (po jutranjem pregledu jih je bilo manj).
- Verigi `docs/nove-proge.md` in `docs/gorske-proge.md`: **nobena proga brez PR**. Vse so na `main`, prenesene v `docs/nove-proge-1-0.md` ali »ne začni« (Yungas, Pau, Punta del Este, Puerto Madero; brez izletne cone), ostale odpadejo po pravilu ena proga na državo.
- Na `main` z `pending: true` (ne štejejo): Crystal Palace in Dadès (pravi po #1149), Džebel Hafit (odločanje), Irishtown (zanimivosti potrdi uporabnik), Kudowa-Zdrój, Medvode (ne šteje med 70), London in Marrakesh (v test po #1149).

## Osvežitev 6. 12.
- **Pozor:** `CLAUDE.md` zdaj kot cilj 1.0 navaja »obstoječe proge, posodobljene (prej 70 prog)«; nove proge se ne začenjajo (O-1-14). Ta pregled je zato samo za vrsto že začetih PR prog.
- Na `main` je še vedno **115 datotek, 69 brez `test`/`pending`** (67 brez dvojnikov države); od 4. 12. ni bila združena nobena proga. Manjkajo še **3**.
- **#1149**: Ready for review, CI rdeč (5 neuspehov, 9 uspehov) → najprej popravek CI.
- Spor z `main` zdaj: #1212, #1356, #1369, #1503, #1504, #1505, #1539, #1544, #1468, #1294; **brez spora**: #1241 (novo), #1496, #1497. #788 in #1295–#1299, #1098: GitHub stanja še ni izračunal.
- Spremeni napoved: #1356 ima spor, #1241 ga nima več; pot do 70 ostaja #1149 → #788.

## Osvežitev 9. 12.
- **Cilj ni več 70 prog** (`CLAUDE.md`, `docs/odlocitve.md`, O-1-14): cilj 1.0 so obstoječe proge, posodobljene, do 23. 12. 2026. PR z novimi progami se dokončajo in združijo po eno (Združevanje), novih se ne začenja.
- Na `main` je še vedno **115 datotek prog, 69 brez `test`/`pending`** (67 brez dvojnikov države); od 4. 12. v `js/tracks/` ni bila združena nobena sprememba. `test: true` je v 38 datotekah, `pending: true` v 8 (Crystal Palace, Dadès, Džebel Hafit, Irishtown, Kudowa-Zdrój, London, Marrakesh, Medvode).
- **Zaprti brez združitve:** #1098 (Harju v test; nadomešča ga #1496), #1295 Gako in #1299 Matebeng (samostojna dvojnika proge iz #1369), #1505 Galičica.
- **#1149** je »Ready for review«, brez spora, CI še ni zelen. **#1496** (Harju v test) je »Ready for review«, brez spora; **#1497** (Pikes Peak makadam v test) je osnutek, brez spora. **#1539** (Llogara) je »Ready for review«; **#1320** (Minas) je še odprt in čaka odločitev.
- **Brez spora z `main`** (GitHub, 9. 12.): #1356, #1369, #1241, #1212, #1504, #1468, #1294, #1298 in #788 (stanje »unstable«, brez spora). **Spor imajo** #1503, #1544, #1296, #1297. #1212 Giza je spet osnutek.
- Vrsta in vrstni red ostajata kot v »Predlog vrstnega reda«; ker števila 70 ni več treba doseči, o njem ne odloča štetje, ampak vrsta Združevanja in celoten CI. Vprašanje »točno 70 ali najmanj 70« (spodaj) je s tem brezpredmetno.

## Odprti PR z novimi progami

Stanje CI: osnutki dobijo samo hiter krog (1 uspeh, 10 preskočenih); celoten krog teče šele ob »Ready for review«. Spor z `main` (GitHub, 4. 12. ob 16.00): **brez spora** #1149, #788, #1356, #1539, #1468; **spor** #1212, #1241, #1320, #1369, #1503, #1504, #1505, #1544, #1295, #1296, #1299.

| PR | Proge (država) | Št. | Stanje | Kaj manjka |
|---|---|---|---|---|
| #1149 | Crystal Palace (Anglija), Dadès (Maroko) iz `pending` v pravi; London, Marrakesh v test | +2 | **Ready for review**, brez spora, CI teče (4 uspehi, 10 teče) | zelen celoten CI, združitev |
| #788 | Cromwell (Nova Zelandija), Livingstone (Zambija), Atimpoku (Gana), Phou Hin Boun (Laos), Mogyoród (Madžarska), Sindia (Senegal), Yahuarcocha (Ekvador), Houli (Tajvan), Pärnu (Estonija), Tocancipá (Kolumbija), Kali Gandaki (Nepal), Musandam (Oman), Limalimo (Etiopija), Darvaz (Tadžikistan), Viñales (Kuba), Atitlán (Gvatemala), Wadi Mujib (Jordanija) | 17 | osnutek, brez spora, hiter krog teče; 403 datoteke; 2. 12. 93/95 lokalno | Ready for review, celoten CI, `golden:update` ob svežem `main` (~1 h) |
| #1369 | Parand (Iran), Matebeng (Lesoto), Moldo-Ašuu (Kirgizistan), Arifjan (Kuvajt), Gaub (Namibija), Gako (Ruanda), Khubayb ar Rim (Savdova Arabija) | 7 | osnutek, **spor z `main`**, lokalno 45/45 | spoj `main`; celoten CI; po #1356 `golden:update` |
| #1356 | Encarnación (Paragvaj), Lahıc (Azerbajdžan), Piggs Peak (Esvatini), Elektrėnai (Litva), Dalbeattie (Škotska), Hatubuilico (Vzhodni Timor), Maputo (Mozambik) | 7 | osnutek, brez spora, lokalno 46/46; **zgrajen na #1320** | odločitev: #1320 (Minas) je predlagan za zaprtje → Minas ven ali #1320 najprej; vprašanje o kamnolomih Dalbeattie |
| #1294–#1299 | Khubayb ar Rim (#1294), Gako (#1295), Gaub (#1296), Arifjan (#1297), Moldo-Ašuu (#1298), Matebeng (#1299): samostojni osnutki | 0 | **dvojniki** istih prog iz #1369 (ne šteti dvakrat); #1295, #1296, #1299 imajo spor z `main` | zaprtje ali ena pot: odloči Združevanje, ko gre #1369 |
| #1539 | Llogara (Albanija) skrajšana na 5 km | 0 | **Ready for review**, proga je že na `main` (šteje med 69); CI teče | zelen celoten CI; menijske slike in referenčne vrednosti že v PR |
| #1468 | Tianmen (Kitajska), optimizacija (−16,7 % oglišč) | 0 | osnutek, čist, **čaka** (biketraveler) | ne doda proge; Ella (#1434) je prav tako optimizacija, ne nova proga |
| #1320 | Minas (Urugvaj) | 1 | ni osnutek, **spor z `main`**, CI 15 uspehov, 1 preklican | **čaka odločitev** (predlog zaprtja 3. 12.) |
| #1241 | El Castaño (Venezuela), Meteora (Grčija, `pending`) | 1–2 | osnutek, **spor z `main`** | spoj `main`; celoten CI; Meteora ostane `pending` (ne šteje) |
| #1212 | Giza (Egipt) | 1 | **Ready for review**, **spor z `main`**, CI teče | spoj `main`, zelen CI |
| #1505 | Galičica (Severna Makedonija), 6,6 km | 1 | osnutek, **spor z `main`** | **čaka potrditev** seznama zanimivosti; spoj `main` |
| #1504 | Bvumba (Zimbabve), 6,3 km | 1 | osnutek, **spor z `main`**, CI preklican | spoj `main`; ponoviti `test:related` (22/37 končanih), CI |
| #1503 | Maracas (Trinidad in Tobago), 7,1 km | 1 | ni osnutek, **spor z `main`**; proga ima `pending: true` (**ne šteje**, dokler se ne odstrani) | **čaka potrditev** zanimivosti (Matej), spoj `main`, CI |
| #1544 | Perućac (Srbija), 4,5 km | +1 | nov osnutek, **spor z `main`**; opis PR pravi »samo raziskava«, datoteka proge je v PR | uporabnik izbere med Perućac, Panajachel, Jarabacoa; spoj `main` |

Ujarrás (#1393) in Tatev (#1371) sta dodelavi prog, ki sta že na `main`. Ella, Tianmen in Llogara so že na `main` in se štejejo že v 69; PR #1434, #1468, #1485, #1539 število prog ne spreminjajo.

Testne spremembe, ki vplivajo na štetje: #1496 in #1098 (Harju v test), #1497 (Pikes Peak makadam v test).

## Ena proga na državo: na kaj paziti
- **Kuba**: Viñales (#788) in Santiago de Cuba (v delu, jure.kopac26, `docs/proge-po-drzavah.md`) — samo ena.
- **Združeno kraljestvo**: Pembrey (Wales) je na `main`, Crystal Palace (Anglija) v #1149, Dalbeattie (Škotska) v #1356; igra jih šteje kot ločene države — če ne, ostane ena.
- **Urugvaj**: Minas (#1320) ob predlogu zaprtja; Punta del Este »ne začni«.
- Druge države v PR nimajo proge na `main` (preverjeno po imenih v `js/tracks/`).

## Predlog vrstnega reda
1. **#1149** (+2, majhen, brez spora, v »Ready for review«, CI teče) → 69.
2. **#788** (+17; v njem so vse proge, potrjene 13. 11.: Kali Gandaki, Musandam, Limalimo, Darvaz, Wadi Mujib) → **86, cilj dosežen**. Pred tem odločitev Kuba (Viñales ali Santiago de Cuba).
3. **#1212** Giza, **#1241** El Castaño (majhna, oba imata zdaj spor z `main`: najprej spoj).
4. Odločitev o #1320 Minas, nato **#1356**, nato **#1369** (svež `main` in `golden:update` med njima).
5. **#1504**, **#1505**, **#1503** po potrditvah zanimivosti.

## Napoved datuma (zgodovinsko, cilj 70 je zamenjan)
- **#1149 → 69** takoj, ko je celoten CI zelen (teče od jutra). **70** potem dobi prvi PR s progo, ki je brez spora: **#788** (+17 → 86) ali **#1356** (+7, a zgrajen na #1320). #1212 Giza in #1241 El Castaño sta po novem v sporu z `main`, zato je pot do 70 manj kratka kot zjutraj.
- Pogoj za 70: #1149 združen, nato en PR iz vrste (po spoju `main`, »Ready for review«, celoten CI, `golden:update`). Če je #1149 na `main` do ~7. 12. in gre #788 ali #1356 v pregled do ~9. 12., je 70 na `main` okoli **11.–15. 12.**, pred rokom 23. 12.
- Tveganje: pravilo ena proga na državo (Kuba pri #788), spori z `main` pri osmih PR, rdeč `main`, Maracas (`pending`) ne šteje.

*(Brezpredmetno od 1. 12.: cilj 70 prog je zamenjal cilj »obstoječe proge, posodobljene«; vprašanje o »točno 70« se ne postavlja.)*
