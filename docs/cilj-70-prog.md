# Cilj 1.0: 70 prog na `main` (pregled 4. 12. 2026, osvežen)

Naloga: odločitev uporabnika 4. 12. (»25«). Rok: 70 pravih prog na `main` do 23. 12. 2026. Stanje `main` na dan pregleda; PR so odprti PR v repozitoriju. Kode ta pregled ne spreminja.

## Na kratko
- **Na `main` je 115 datotek prog, od tega 69 brez `test`/`pending`.** Dve sta dvojnika države: Harju (Finska, ob Koliju) in Pikes Peak makadam (ZDA, ob asfaltu); oba gresta v test (#1496, #1098, #1497). **Šteje torej 67.**
- **Do 70 manjkajo 3 proge.**
- V odprtih PR je **37 novih pravih prog** (in Meteora s `pending`) ter 2 progi, ki postaneta pravi (#1149): skupaj 106, več kot cilj. Ovira ni število, ampak vrsta za `main` (proge so v vrsti zadnje) in osnutki brez celotnega CI.
- Verigi `docs/nove-proge.md` in `docs/gorske-proge.md`: **nobena proga brez PR**. Vse so na `main`, prenesene v `docs/nove-proge-1-0.md` ali »ne začni« (Yungas, Pau, Punta del Este, Puerto Madero; brez izletne cone), ostale odpadejo po pravilu ena proga na državo.
- Na `main` z `pending: true` (ne štejejo): Crystal Palace in Dadès (pravi po #1149), Džebel Hafit (odločanje), Irishtown (zanimivosti potrdi uporabnik), Kudowa-Zdrój, Medvode (ne šteje med 70).

## Odprti PR z novimi progami

Stanje CI: osnutki dobijo samo hiter krog (1 uspeh, 10 preskočenih); celoten krog teče šele ob »Ready for review«. Vsi spodnji PR so po GitHubu brez spora z `main` (4. 12.).

| PR | Proge (država) | Št. | Stanje | Kaj manjka |
|---|---|---|---|---|
| #1149 | Crystal Palace (Anglija), Dadès (Maroko) iz `pending` v pravi; London, Marrakesh v test | +2 | osnutek, lokalno zeleno | celoten CI, vrsta |
| #788 | Cromwell (Nova Zelandija), Livingstone (Zambija), Atimpoku (Gana), Phou Hin Boun (Laos), Mogyoród (Madžarska), Sindia (Senegal), Yahuarcocha (Ekvador), Houli (Tajvan), Pärnu (Estonija), Tocancipá (Kolumbija), Kali Gandaki (Nepal), Musandam (Oman), Limalimo (Etiopija), Darvaz (Tadžikistan), Viñales (Kuba), Atitlán (Gvatemala), Wadi Mujib (Jordanija) | 17 | osnutek, 403 datoteke; 2. 12. 93/95 lokalno, Kanaba popravljena | celoten CI, `golden:update` ob svežem `main` (~1 h) |
| #1369 | Parand (Iran), Matebeng (Lesoto), Moldo-Ašuu (Kirgizistan), Arifjan (Kuvajt), Gaub (Namibija), Gako (Ruanda), Khubayb ar Rim (Savdova Arabija) | 7 | osnutek, lokalno 45/45 | celoten CI; po #1356 svež `main` in `golden:update` |
| #1356 | Encarnación (Paragvaj), Lahıc (Azerbajdžan), Piggs Peak (Esvatini), Elektrėnai (Litva), Dalbeattie (Škotska), Hatubuilico (Vzhodni Timor), Maputo (Mozambik) | 7 | osnutek, lokalno 46/46; **zgrajen na #1320** | odločitev: #1320 (Minas) je predlagan za zaprtje → Minas ven ali #1320 najprej; vprašanje o kamnolomih Dalbeattie |
| #1295, #1299, #1296 | Gako (Ruanda), Matebeng (Lesoto), Gaub (Namibija) samostojni osnutki | 0 | **dvojniki** istih prog iz #1369 (ne šteti dvakrat); #1299 in #1296 imata spor z `main`, #1295 CI preklican | zaprtje ali ena pot: odloči Združevanje, ko gre #1369 |
| #1539 | Llogara (Albanija) skrajšana na 5 km | 0 | osnutek, proga je že na `main` (šteje med 69); hiter krog zelen | celoten CI; menijske slike in referenčne vrednosti že v PR |
| #1468 | Tianmen (Kitajska), optimizacija (−16,7 % oglišč) | 0 | osnutek, čist, **čaka** (biketraveler) | ne doda proge; Ella (#1434) je prav tako optimizacija, ne nova proga |
| #1320 | Minas (Urugvaj) | 1 | ni osnutek, CI teče/preklican | **čaka odločitev** (predlog zaprtja 3. 12.) |
| #1241 | El Castaño (Venezuela), Meteora (Grčija, `pending`) | 1–2 | osnutek, preverjeno | celoten CI; Meteora ostane `pending` (ne šteje) |
| #1212 | Giza (Egipt) | 1 | osnutek, lokalno 35/35 | celoten CI, vrsta |
| #1505 | Galičica (Severna Makedonija), 6,6 km | 1 | osnutek | **čaka potrditev** seznama zanimivosti |
| #1504 | Bvumba (Zimbabve), 6,3 km | 1 | osnutek, CI preklican | ponoviti `test:related` (22/37 končanih), CI |
| #1503 | Maracas (Trinidad in Tobago), 7,1 km | 1 | ni osnutek, CI v vrsti | **čaka potrditev** zanimivosti (Matej), CI |

Ella, Tianmen in Llogara so že na `main` in se štejejo že v 69; PR #1434, #1468, #1485, #1539 število prog ne spreminjajo.

Testne spremembe, ki vplivajo na štetje: #1496 in #1098 (Harju v test), #1497 (Pikes Peak makadam v test).

## Ena proga na državo: na kaj paziti
- **Kuba**: Viñales (#788) in Santiago de Cuba (v delu, jure.kopac26, `docs/proge-po-drzavah.md`) — samo ena.
- **Združeno kraljestvo**: Pembrey (Wales) je na `main`, Crystal Palace (Anglija) v #1149, Dalbeattie (Škotska) v #1356; igra jih šteje kot ločene države — če ne, ostane ena.
- **Urugvaj**: Minas (#1320) ob predlogu zaprtja; Punta del Este »ne začni«.
- Druge države v PR nimajo proge na `main` (preverjeno po imenih v `js/tracks/`).

## Predlog vrstnega reda
1. **#1149** (+2, majhen, brez spora) → 69.
2. **#788** (+17; v njem so vse proge, potrjene 13. 11.: Kali Gandaki, Musandam, Limalimo, Darvaz, Wadi Mujib) → **86, cilj dosežen**. Pred tem odločitev Kuba (Viñales ali Santiago de Cuba).
3. **#1212** Giza, **#1241** El Castaño (majhna, pripravljena).
4. Odločitev o #1320 Minas, nato **#1356**, nato **#1369** (svež `main` in `golden:update` med njima).
5. **#1504**, **#1505**, **#1503** po potrditvah zanimivosti.

## Napoved datuma
- Takoj ob zelenem celotnem CI: #1149 → 69; z #1212 Giza ali #1241 El Castaño → **70**; #788 sam → 86.
- Pogoj za 70 je torej en majhen PR iz vrste; vsi so po GitHubu čisti z `main` in imajo lokalne teste zelene, manjka celoten CI (»Ready for review«). Če gre v pregled prvi izmed njih do ~9. 12., je 70 na `main` okoli **11.–14. 12.**, pred rokom 23. 12.
- Tveganje: pravilo ena proga na državo (Kuba pri #788), spor z `main` pri #1299 in #1296, rdeč `main`.

Če 70 pomeni **točno** 70 (ne najmanj 70), je to odločitev uporabnika: po koraku 1 manjka še ena proga in zbirke je treba razdeliti. Vprašanje gre na stran Odločitve.
