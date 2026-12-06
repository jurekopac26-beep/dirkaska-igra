# Vrsta za `main` (vsi štirje računi)

Skupna vrsta PR za `main` vseh računov (`CLAUDE.md`, Postopek). Naenkrat gre na `main` en PR. Citati, datumi in dolgi opisi: `docs/vrsta-arhiv.md` (12. 11. 2026) in `docs/arhiv/vrsta-zgodovina.md`.

## Različica 1.0 (odločitev uporabnika 7. 11. 2026)
- Nova mapa, misije in vse zraven: **različica 2.0**, pred izidom gumb NEUPORABNO (9. 11.).
- **70 pravih prog** do 23. 12. 2026, **50 avtov**; vsi avti na raven KOLIBRIJA pred Trki; vrstni red: Dež in sneg + garaža → #480 + #626 → 30 avtov → #569 + #494 → Trki + Poškodbe → #246 → grafika → nove proge → 5 tovornjakov (~20. 12.).
- Boljša grafika. **Prednost: fizika (samo trki) in grafika**; nove proge tečejo naprej (partyslo); več agentov samo za trke. Fizika vožnje se ne spreminja.
- **Japonska**: ostane Hakone; Suzuka in Irohazaka gresta med testne (vrstica spodaj).
- **Mejniki**: 23. 12. vseh 70 prog, nato brez novih funkcij; 15. 1. 2027 kandidat; 1. 2. 2027 izid; testne proge se pred izidom izbrišejo.
- **Nove proge ustavljene** (12. 11. ob ~19.00 in 11. 11. ob ~12.35): nobena seja ne začne nove proge brez datoteke, dokler je uporabnik ne potrdi znova (tudi 10 od Hải Vâna do Batangasa); proge z datoteko (#569, #494, osnutki) ostanejo. Opomnik za pregled: 30. 11. ob 10.25. **13. 11. potrjene** (`docs/nove-proge-1-0.md`, »Potrditve 13. 11. 2026«): 9 novih prog, 4 s prepadom, Aguascalientes, Koli, Longyearbyen, Mujib in Irishtown (70 od 70; rezervi Chamarel in El Castaño); Envalira 1. 12.
- **Proge gredo na `main` čim prej** (od 16. 11., odločitev uporabnika ob ~2.52; »Nov vrstni red 16. 11. 2026« spodaj), za njimi nova mapa z misijami (zaustavljene do 2.0). Vrstni red sme premikati tudi Matej (objavi na tabli #382, uporabnik prekliče).

## Združeno 30. 11.
- **#1324** (f25123f): popravek rdečega `main` (fleet in nring proračun). **#1205** Kanaba (c0235be), **#1277** Avti (4cb3a5e): združena ob zeleni GitHub rundi.
- **#608** Trki preskočen: `tests/longyearbyen.test.js` »every car stands in a slot of its own« rdeč samo na #608 (avta 57 in 56 na -2.2).

## Pravila
- **Pred združitvijo**: `git fetch origin main && git show origin/main:docs/vrsta.md`; združi samo, če je tvoj PR prvi ali pred njim ni nikogar zelenega.
- **Nov PR** se vpiše na konec vrste in ostane osnutek; hitri popravki rdečega `main` gredo na začetek.
- **Po združitvi** seja svojo vrstico izbriše in obvesti naslednjega.
- Koordinacija računa vrsto ureja; pri sporu obdrži vrstice obeh strani.
- **Pospešitev vrste (Matej 18. 11., komentar 6987073576, točke 1–4):** PR z rdečim krogom ali konfliktom Združevanje **preskoči**, ga da na konec vrste in nadaljuje; popravi ga nova seja s kodo. Najprej majhni PR brez konfliktov, PR s konflikti (npr. #671, #605) pozneje; vrsta teče, medtem ko se konflikti rešujejo. Konflikte rešuje takoj čakajoči PR sam (spoji svež `main`), ne šele v vrsti. Brez ponavljanja krogov: zelen PR ne dobi novega kroga zaradi `main`; konflikti samo v žigih, seznamih testov in kazalu se spojijo brez novega kroga.
- **Zbirne veje** (`zbirna/<ime>`): en PR, en krog; vodja spoji `main` (`node tools/stamp.js --merge`), požene `npm run test:related` in `node tools/stamp.js --check`; člene zapre po združitvi; padel del gre ven. Proge so vedno zadnje.
- **Osnutek do vrste**: »Ready for review« samo prva dva; ostali osnutki; označen PR zunaj prvih dveh vrne v osnutek koordinacija.
- **Prevzem dela ob koncu porabe**: predaja v opisu PR, vpis na konec vrste s pripisom »prevzame račun N«, ustavitev; PR pripelje seja Združevanje računa N; večje kode samo ob dovolj porabe.

## Načrtovano (teme pred začetkom dela)
Pred novo temo jo vpiši sem in preveri, da je ni že tu ali v odprtih PR; ob osnutku PR vrstico izbriši.

| Tema | Račun | Kdaj / pogoj |
|---|---|---|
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
| Kamera za avtom, tla ob cesti, skupina 82 (drugi prehod): Seul, Pikes Peak makadam (`js/world-chase-bt82.js`, na zbirno) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-82` |
| Kamera za avtom, tla ob cesti, skupina 83 (drugi prehod): Montréal, Pikes Peak (makadam) (`js/world-chase-bt83.js`, na zbirno grafika-chase-bt) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-83` |
| Kamera za avtom, tla ob cesti, skupina 81 (drugi prehod): El Jem, Killar (`js/world-chase-bt81.js`, na zbirno #821) | biketraveler | pripravljeno 21. 11.; vprašanje `chase-skupina-81` |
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
| Kamera za avtom, tla ob cesti, skupina 65 (tretji prehod): Bathurst, Kågeröd (`js/world-chase-bt65.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 20: Medeu, Ngorongoro (`js/world-chase-bt20.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 19: Harju, Koli (`js/world-chase-bt19.js`, v #821) | biketraveler | v delu 21. 11. |
| Kamera za avtom, tla ob cesti, skupina 18: Livorno, Montréal (`js/world-chase-bt18.js`, v #821) | biketraveler | v delu 21. 11. |
| Pregled kode z več agenti za #289 in #319 | 3 | v delu (5. 11.) |
| Redčenje gozda na pravih progah | 1 | prestavljeno; najprej drevesa A (#419) |
| Ljudje ob progi in grafika (`docs/ljudje-predlogi.md`) | partyslo | ko uporabnik reče; po #400; pred novimi progami |
| Realizem E · Cesta in predmeti (`docs/realizem.md`), 15 prog v skupinah, ~23 sej | po tedenskem načrtu | **na `main` prvi** med realizmi, E → S → G (`js/world.js`) |
| Realizem E · prave širine stranskih cest, bele črte in oznake na križiščih (odločitev uporabnika 23. 11. 2026; veja `realizem/e-stranske-sirina`, osnutek #1025) | jure.kopac26 | v delu od 23. 11.; odločitev 1, 3, 4, 5 in B2 izvedena 24. 11. (slike zdaj in potem na strani, odprto vprašanje `e-obcestje`), na `main` za #779 |
| Realizem S · Stavbe, ~21 sej | po tedenskem načrtu | za E; Medvode po #494 |
| Realizem G · Rastje in teren, ~16 sej | po tedenskem načrtu | za S |
| Realizem P · Poškodbe skupaj s Trki (#608), ~16 sej | biketraveler | takoj po #480, 30 avtih in #569 + #494; na `main` ~7. 12. |
| Nove proge za 1.0 (`docs/nove-proge-1-0.md`), vse v enem PR | partyslo, croatiadata | potrjene 13. 11. (glej zgoraj); brez izletne cone se ne začnejo, razen 4 prog s prepadom (ograja na strani prepada) |
| Vreme med dirko (`docs/vreme-med-dirko.md`) | partyslo | po kodi za Dež in sneg, #284 + #296, #390 |
| Suzuka in Irohazaka v test (`test: true`, zbirna veja C #611) | partyslo | ko je prostor |
| Hitro nalaganje, korak 2 (I17; #758 s #767 in #725; od 17. 11. ob ~2.57 prevzame croatiadata) | croatiadata | po zbirnih A (#583) in B (#579) |
| Garaža z Dež in sneg v eni zbirni veji: animacije (8 plošč, #546) | biketraveler | prednost; pred `main` ok na posnetku |
| **Prevzem dela 17. 11. 2026** (odločitev uporabnika 17. 11. 2026 ob ~2.57, tabla #382): KOLIBRI #480 (s #661 in #662) vodi **partyslo**; Hitro nalaganje #758 (s #767 in #725) vodi **croatiadata**; **biketraveler dela samo Trke #608** | partyslo, croatiadata, biketraveler | takoj; predaja v opisih PR |
| Avti na raven KOLIBRIJA: preostalih 13 v #480 (+ #626; s #661 in #662 od 17. 11. ob ~2.57 prevzame partyslo) | partyslo | pred Trki; na `main` ~17. 11. |
| **30 avtov na raven KOLIBRIJA** (`docs/avti-kolibri.md`, »Prednost: 30 avtov«; od 17. 11. partyslo) | partyslo | po #480, pred Trki; ~47 h, ~25. 11. |
| 4 novi tovornjaki (TITAN PLIN odpade 13. 11.; + 1 posebno vozilo po izbiri seje, najprej slika = 50 avtov) z mesti za dele ob izdelavi | biketraveler | za grafiko; na `main` ~20. 12. |
| Analiza kroga (I12) | biketraveler | v delu od 8. 11.; pred progami |
| Samodejno zaviranje pred ovinki za začetnike (I10) | jure.kopac26 | po tedenskem načrtu |
| Vrstica podatkov na izbiri proge (`docs/meni-izbira-proge.md`) | jure.kopac26 | na `main` (`js/menu.js`, `DIFFS`, `ROW_MODES`) |
| Svetovna lestvica (`docs/svetovna-lestvica.md`), seje 1–6 (#672) | jure.kopac26, croatiadata | po tedenskem načrtu; za izid 1. 2. 2027 |
| Zima na severu: Silkeborg, Kågeröd (po N1 #485) | po načrtu 9. 11. | ko je N1 na `main` |
| Prvi zagon z angleškim menijem (I2), samo preizkus (#673) | jure.kopac26, croatiadata | po tedenskem načrtu |
| Najboljše vožnje: 10 najboljših `.rrp` na progo, gumb »Deli 10 najboljših« | jure.kopac26 | po #650; ~14. 11. |
| Napaka posnetka po cilju (za #663): `replayEnd` ne povrne tekmecev | jure.kopac26 | PR #1184 (osnutek): `replayStart` shrani vse avte, `replayEnd` jih povrne |
| **Police chase, stran Police** (`docs/meni-izbira-proge.md`) | jure.kopac26 | ~12–16 h, za menijem; ~20. 11. |
| Test s prijatelji: štetje igranja | jure.kopac26 | na `main` (`js/tester.js`, `docs/test-s-prijatelji.md`) |
| 10 novih prog z znamenitostjo ob cesti (model iz Blenderja, skupni nalagalnik `.glb`; odločitev uporabnika 15. 11. 2026 ob ~4.40 prek Mateja: »namesto 5 novih prog naredi 10 novih prog, vse naj imajo uporabo blenderja«): proga 1 Luanda in skupna pot (#711), proge 2–7 jure.kopac26 na veji `proge/luanda`, 8–10 biketraveler | jure.kopac26, biketraveler | v delu (#711) |
| Odprte ceste: predaja na začetku ravnine, tik za tekmecem (popravek uporabnika 14. 11. ob ~16.45; Chapman's Peak, Bâlea, Tianmen in Rio do Rastro dobijo start na začetku ravnine, proge krajše) | jure.kopac26 | na `main` (#698; `def.start` na vseh štirih) |
| Kariera za 1.0 (odločitev uporabnika 19. 11. 2026 ob 10.35 prek Mateja, tabla #382, komentar 7005268592; načrt `docs/kariera-1-0.md`, zbirna veja `kariera-1-0`, deli A–D) | partyslo | del A (logika, #792) na `main` 23. 11. v zbirki meni #1022. Naslednja sta B in C. |
| **Boksi na vseh krožnih progah** (odločitve uporabnika 13. 11. 2026 ob ~23.40 »vsa dirkališča naj imajo bokse« ter 14. 11. ob ~0.05 »samo dirkališča, ki so v krogu, imajo bokse« in »gorske in odprte ceste: tam jih ne delamo«): bokse (boksarska steza, stavba z boksi, mehaniki) po vzoru Spa (`pit`, `pitRow`) dobijo prave krožne proge brez njih: Livorno, Nürburg (na `main`), Hakone, Kildare, Sosnova (#569); odprte ceste in kronometri ne; start odprtih cest: 3 predlogi v slikah za uporabnika; testne in proge na odločanju ne; obremenitev v mejah; proge, Opus z eno sejo | jure.kopac26 | ko #569 pride na `main` in je prostor za sejo s kodo; pred `main` slike zdaj/potem (kamera za avtom) |
| **Nova proga: Džebel Hafit, Združeni arabski emirati** (odločitev uporabnika 14. 11. 2026 ob ~1.55 »ok začni 1. Džebel Hafit«, po opozorilu o izletni coni, torej izjema): gorska cesta na Džebel Hafit (~12 km, ~60 ovinkov; navzgor 2 pasova, navzdol 1, smeri večinoma ločeni), odsek 1–5 km najbolj ovinkastega dela po OSM (`tools/proga-podatki.py`); ograja prepreči padec; nova država; preveri pasove in ograje v OSM; slike za meni; proge, Opus z eno sejo | jure.kopac26 | ko je prostor za sejo s kodo |
| Nova proga: Poljska (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | v delu 25. 11. |
| Nova proga: Chamarel, Mavricij (rezerva uporabnika 13. 11.; veja `proga/chamarel`) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Bosna in Hercegovina (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Ciper (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11.; kartica na strani Odločitve |
| Nova proga: Šipka, Bolgarija (A Šipka, B Trigrad, C Melnik na strani Odločitve) | partyslo (rezerva croatiadata) | PR #1095 (osnutek, podatki A); čaka »ok« (kartica proge-bolgarija-pot) |
| Nova proga: Armenija (ena proga iz države; 2–3 predlogi ceste na strani Odločitve) | partyslo (rezerva croatiadata) | raziskava 25. 11. |
| Orodje za prekrivanje `tools/prekrivanje.mjs` (odprti PR z isto progo ali datoteko, račun lastnika; `docs/odlocitve.md`, »Brez dvojnega dela«, točka 3) | croatiadata | #1089 osnutek, test OK 25. 11. |
| Nova proga: El Castaño, Venezuela (rezerva uporabnika 13. 11.; pot in zanimivosti na kartici Odločitve, veja `proga/el-castano`) | partyslo (rezerva croatiadata) | v delu od 25. 11. |

## Vrsta (vrstni red po #1542, stanje 4. 12. 2026)

Vir: `docs/vrstni-red-zdruzevanja.md` v #1542 (odločitev uporabnika 4. 12. »ok 4«); zaprti in združeni PR so izpuščeni. Prednost: CI → proge → grafika in obcestje → garaža → igra/meni → dokumenti. »Ready for review« samo prva dva; pred združitvijo svež `main`, `test:related`, `stamp --check`.

| # | PR | Kaj | Skupina | Odvisnosti | Stanje |
|---|---|---|---|---|---|
| 1 | #1533 | CI: Stran na main v svoji skupini concurrency | CI/orodja | — | pripravljen |
| 2 | #1379 | CI: nočni zapis izida na tablo #382 | CI/orodja | — | pripravljen |
| 3 | #1383 | CI: meja telefona na vsakem PR z grafiko (O-2-14) | CI/orodja | — | pripravljen |
| 4 | #1385 | CI: opis PR (Lastnik, Predaja) in oznaka v-delu (O-2-20) | CI/orodja | — | pripravljen |
| 5 | #1392 | CI: po dva testa hkrati v brskalniških delih, Fiziki in Vozilih | CI/orodja | — | pripravljen |
| 6 | #1541 | test:related: nadaljevanje po prekinitvi, razporejanje po jedrih | CI/orodja | — | pripravljen |
| 7 | #1320 | Zbirka: nove proge 30. 11. (Minas) | proge | — | pripravljen |
| 8 | #1356 | Zbirka proge-15 A: 7 prog (Encarnación, Lahıc, Piggs Peak, Elektrėnai, | proge | #1320 | pripravljen |
| 9 | #1369 | Zbirka proge-15 B: 7 prog (Parand, Matebeng, Moldo-Ašuu, Arifjan, Gaub | proge | — | pripravljen |
| 10 | #1241 | Zbirna: proge 28. 11. (El Castaño, Meteora) | proge | — | pripravljen |
| 11 | #788 | Proge 3 (partyslo) | proge | — | pripravljen |
| 12 | #1267 | Zbirna: dodelava prog biketraveler 28. 11. (O-28-41 A) | proge | — | pripravljen |
| 13 | #1311 | Zbirna dodelave 28. 11. (O-28-57) | proge | — | pripravljen |
| 14 | #1323 | Zbirka: dodelave prog 30. 11. | proge | — | pripravljen |
| 15 | #1149 | Anglija in Maroko: Crystal Palace in Dadès ostaneta, London in Marrake | proge | — | pripravljen |
| 16 | #1122 | Meni: uvod (INTRO) za 11 novih prog na main | proge | — | pripravljen |
| 17 | #1526 | Pravno: Pikes Peak, ovinek pod vrhom po OSM (P118) | proge | — | pripravljen (ok uporabnika) |
| 18 | #1505 | Nova proga: Galičica, Severna Makedonija (6,6 km, #1162) | proge | — | pripravljen |
| 19 | #1503 | Nova proga: Maracas, Trinidad in Tobago (7,1 km) | proge | — | pripravljen |
| 20 | #1504 | Nova proga: Bvumba, Zimbabve | proge | — | pripravljen (ok uporabnika) |
| 21 | #1212 | Nova proga: Giza, Egipt (v6) | proge | — | pripravljen |
| 22 | #1539 | Llogara, Albanija: podaljšanje na 7,5 km (severna stran) | proge | — | pripravljen |
| 23 | #1081 | Boksi na krožnih progah (Kildare, Sosnová, Nürburg) | proge | — | pripravljen |
| 24 | #1098 | Harju, Finska: zamrznitev (test: true) | proge | — | pripravljen |
| 25 | #754 | Preleti 45 prog iz #569 z orodjem #246 | igra/meni | — | pripravljen |
| 26 | #1131 | Preleti: 6 prog brez preleta | proge | #754 | pripravljen |
| 27 | #1196 | Dodelava proge: Luanda, Angola | proge | — | pripravljen |
| 28 | #1197 | Ghoufi: dodelava – zanimivosti, prelet, vklesana bivališča, raziskava | proge | — | pripravljen |
| 29 | #1199 | Dodelava proge: Isuna, Butan | proge | — | pripravljen |
| 30 | #1200 | Dodelava proge: Koli, Finska | proge | — | pripravljen |
| 31 | #1201 | Dodelava: Sepang, Malezija (raziskava, komentator) | proge | — | pripravljen |
| 32 | #1203 | Dodelava proge: Medeu, Kazahstan | proge | — | pripravljen |
| 33 | #1208 | Dodelava proge: Tapini, Papua Nova Gvineja | proge | — | pripravljen |
| 34 | #1236 | Dodelava proge: Mã Pí Lèng, Vietnam | proge | — | pripravljen |
| 35 | #1237 | Dodelava proge: Vaoala, Samoa | proge | — | pripravljen |
| 36 | #1240 | Dodelava proge: Kotor, Črna gora | proge | — | pripravljen |
| 37 | #1245 | Dodelava proge: Ngorongoro, Tanzanija | proge | — | pripravljen |
| 38 | #1248 | Dodelava proge: Izoard, Francija | proge | — | pripravljen |
| 39 | #1250 | Dodelava: Killar, Indija (raziskava, številke ovinkov, lasten zvok) | proge | — | pripravljen |
| 40 | #1252 | Dodelava proge: Furka, Švica | proge | — | pripravljen |

**41–297** (pripravljeni, po vrsti; podrobnosti v #1542): #1253, #1256, #1259, #1260, #1264, #1352, #1353, #1354, #1355, #1371, #1372, #1373, #1381, #1393, #1517, #1125, #1531, #1536, #1529, #1532, #1537, #1540, #1424, #763, #1023, #1133, #1143, #1079, #1171, #1088, #1174, #1190, #1194, #1130, #657, #668, #678, #714, #713, #758, #783, #803, #862, #949, #982, #1008, #1013, #1016, #1030, #1033, #1060, #1061, #1062, #1078, #1080, #1087, #1099, #1100, #1116, #1132, #1181, #1183, #1192, #1214, #1271, #1274, #1314, #1315, #1317, #1318, #1319, #1343, #1344, #1370, #1376, #1390, #1391, #1395, #1396, #1397, #1398, #1399, #1400, #1401, #1322, #1402, #1403, #1404, #1405, #1406, #1407, #1408, #1409, #1410, #1411, #1412, #1413, #1414, #1415, #1416, #1417, #1418, #1419, #1422, #1423, #1427, #1428, #1429, #1431, #1433, #1434, #1435, #1437, #1439, #1443, #1444, #1446, #1448, #1449, #1450, #1451, #1452, #1453, #1454, #1455, #1456, #1457, #1458, #1459, #1461, #1462, #1463, #1464, #1465, #1466, #1467, #1468, #1469, #1470, #1471, #1472, #1473, #1474, #1475, #1476, #1477, #1478, #1479, #1480, #1481, #1483, #1484, #1485, #1486, #1490, #1492, #1493, #1276, #1500, #1506, #1509, #1510, #1511, #1535, #1538, #1508, #1512, #480, #1077, #1514, #1530, #1518, #1519, #1520, #1523, #1524, #1501, #1525, #955, #1084, #1101, #1173, #1278, #1290, #1293, #1302, #1502, #1515, #1516, #1083, #1089, #1170, #1275, #1347, #1350, #1363, #1365, #1366, #1367, #1384, #1386, #1387, #1496, #1497, #1499, #1507, #1527, #605, #663, #666, #672, #673, #679, #685, #688, #954, #1067, #1068, #1082, #1169, #1193, #1273, #1316, #1325, #1330, #1337, #1339, #1342, #1348, #1349, #1368, #1374, #1375, #1377, #1327, #1388, #1394, #1113, #1185, #1331, #1332, #1333, #1334, #1335, #1336, #1340, #1357, #1358, #1359, #1360, #1361, #1362, #1364, #1380, #1498, #1542, #1543.

**Čakajo (na koncu):** čaka odločitev: #840, #1420, #1534, #1513, #1048, #1191; rdeč CI: #1238, #1246, #1254, #1255, #608, #1345, #1346, #1389; spor z main: #1121, #1010, #1052, #1124, #743, #1378; v zbirki (zapri po združitvi zbirke): #1294, #1202, #1235, #1295, #1296, #1297, #1298, #1299; izključen (KANAL): #1161, #1162, #1163, #1160.

**Novi, še brez mesta v #1542:** #1544 (raziskava predlogov prog 4. 12.), #1545 (pravila 4. 12.); vpišeta se na konec.
**Zaprti ali združeni od #1542:** #1430, #1436, #1438, #1441, #1442, #1489, #1491, #1494, #1495.
**Rezervacije brez PR:** Grčija, nova proga (partyslo, raziskava od 25. 11.).

## Starejši načrti (16., 12. in 11. 11.)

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
| 10.13 | #779 Realizem E | **Zbirna veja Realizem E · stranske ceste in črte** (veja `zbirna/realizem-e`; opis in predaja v #779 in `docs/realizem/paket-e.md`): Livorno (#657), Spa (#759), skupine 569a–e (#765, #766, #764, #768, #773) in proge iz pull requestov (569f #774, 756a #775, 756b #776, 762a #777, 762b #780): stranske ceste iz OSM s križišči samo za videz, stebrički na ustjih, črte po pravilih države; model proge in fizika vožnje nedotaknjena; #781–#784 počakajo na svoje proge | partyslo | pripravljen 18. 11. 2026, osnutek; povezani testi lokalno zeleni; odprta vprašanja `e-proge-569a`, `569b`, `569d`, `569e` na strani Odločitve partyslo; grafika, zato pred progami (#762); do `main` ga vodi seja Združevanje partyslo |
| 10.13 | #862 Zbirna Realizem bt | **Zbirna veja Realizem 2–15 biketravelerja** (veja `zbirna/realizem-bt`): #800–#802, #804–#806, #810, #812–#814, #817, #844, #854, #857 in #793 (z #779); #803 izpuščen; samo 15 pravih prog, fizika in zamrznjene proge nedotaknjene | biketraveler | Matej »ok vse« 21. 11. (vprašanje `realizem-zbirna-bt`); povezani testi zeleni, perf v mejah; grafika, zato takoj za #762; združi seja Združevanje |
| 10.3 | #1093 | Nova proga Kudowa-Zdrój, Poljska (`proga/kudowa`; odločitev uporabnika 26. 11. ob 11.03: po #1069 in #1119) | partyslo | osnutek; »Ready for review« ob mestu med prvima dvema; pred združitvijo spoji svež `main`, `test:related`, `stamp --check`. |
| 10.4 | #1068 | Profil igralca: dosežki, statistika, izvoz, kopije, primerjava avtov, »ZA TO PROGO« | jure.kopac26 | osnutek; testi zeleni 27. 11. (`test:related` 26/26, `menu.test` 322/322, `stamp --check`); »Ready for review« ob mestu med prvima dvema, pred združitvijo svež `main`. |
| 10.19 | — Grčija, nova proga (rezervacija) | ena nova proga iz Grčije, 2–3 predlogi na strani Odločitve; veja `proga/<id>`; proga, zato zadnje | partyslo (rezerva croatiadata) | raziskava od 25. 11. |
| 10.19 | #1011 Realizem (#862 pregled) | Eljem in Isalo brez stop črt, realizem9 mrtva koda; spoji se v zbirno #862 | biketraveler | svež `main` spojen 25. 11., povezani testi lokalno; osnutek do vrste, združi seja Združevanje |
| 10.19 | #1085 Zbirka realizem ostanki 25. 11. | #798 kamera skupina 1 (Tianmen, Pikes Peak), #811 dež na pravih progah, #818 sneg pozimi, #809 zmogljivost mest; grafika, pred `main` »ok« na slikah (kartica `realizem-ostanki-2511-ok`) | partyslo (rezerva croatiadata) | 25. 11.: celoten krog v CI teče, rdeče popravlja seja partyslo; osnutek do vrste. |
| 10.20 | — Meni: uvod 8 prog (rezervacija) | `window.INTRO` (država, glasba, vrh, oznake) za Kildare, Furka, Tuzla, Mombasa, Sa Calobra, Silkeborg, Aguascalientes, Ngorongoro; veja `nove-proge/meni-uvod` (odločitev uporabnika 26. 11. ob 12.33, #382 7190873788) | partyslo | v delu od 26. 11. |
| 10.21 | #1243 | Dodelava: Tianmen, Kitajska (gozd po WorldCover; `dodelava/tianmen`) | jure.kopac26 | osnutek, testi zeleni; po #1242; pred združitvijo svež `main`, `test:related`. |
| 10.23 | #1085 | Zbirka: realizem ostanki 25. 11. (#798, #811, #818, #809; `zbirna/realizem-ostanki`) | partyslo | osnutek; partyslo javlja zeleno na svežem `main`; Matej potrdil 28. 11. (O-28-48). |
| 10.24 | #1030 | Grafika: telefon, gumirana linija kroga v enem obsegu risanja (`grafika/telefon-oglisca`) | partyslo | osnutek; konflikt z `main`, počaka (grafika, ne rešuje Združevanje). |
| 10.25 | #1314 | Promet brez kolesarjev in motoristov (`promet/brez-kolesarjev`; odločitev 29. 11.) | partyslo | osnutek, testi zeleni; »Ready for review« ob mestu med prvima dvema, pred združitvijo svež `main`. |
| 10.26 | #1169 | Meni, kamera 1: proga cela od začetka, zemljevidi 12 prog (`meni/kamera1`) | partyslo | osnutek, testi zeleni; »Ready for review« ob mestu med prvima dvema, pred združitvijo svež `main`. |

Zgodovina (vrstni red 4. in 7. 11., premiki 10. 11., stari prevzemi, odprti PR drugih računov): `docs/arhiv/vrsta-zgodovina.md`.
