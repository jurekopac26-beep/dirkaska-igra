# Šola vožnje: skupna navodila sejam s kodo

Si seja s kodo za ENO temo načina »šola vožnje« v igri (repo jurekopac26-beep/dirkaska-igra). Koordinira seja, ki te je ustvarila (@parent). Uporabnik (račun partyslo) je 20. 12. 2026 izrecno odločil, da se šola iz makete izvede v igri zdaj (izjema od »od 15. 12. samo proge in popravki« in »novih prog ne začenjamo«; velja samo za šolo).

IZHODIŠČE: veja `sola/ogrodje` (7f39704, ogrodje T1). TVOJA VEJA, TEMA in DATOTEKE so v sporočilu, s katerim si bila zagnana (prazne datoteke že obstajajo in so že vključene v `index.html`).

NAJPREJ PREBERI (po izsekih, ne celih velikih datotek):
1. Glavo `js/sola.js` (vmesniki: `Sola.add(del)` z opts, made, begin, step, over, stop, wall, surf, bodies, tasks, en; kljuke sveta `del.world(root, tex, api, ctx)`, `del.replaces`, `del.props`, `del.ground`, `del.bank`; meritev `Sola.info()`), glavo `js/tracks/sola.js` (pot 1854 m, cone, zavoji) in `js/world-sola.js`.
2. Zasnovo: `git fetch origin koncept/sola-voznje && git show FETCH_HEAD:maketa-sola/ZASNOVA.md` (kratka; beri celo, tudi »Stanje ogrodja« na koncu).
3. Maketo: `git show FETCH_HEAD:maketa-sola/<datoteka>` (najprej grep po funkcijah, nato izseki) in potrjene slike `maketa-sola/slike/` in `maketa-sola/slike/igranje/` (shrani v začasno mapo in poglej). To je videz in potek, ki ju je uporabnik potrdil (videz A). Maketa je three.js r128 kot igra, zato se graditelji geometrije prenašajo skoraj neposredno.

PRAVILA (CLAUDE.md velja v celoti; poudarki):
- Spreminjaš samo svoje datoteke in lasten test v `tests/`. Skupnih datotek (`js/sola.js`, `js/game.js`, `index.html`, `js/tracks/sola.js`, `js/world-sola.js`, datoteke drugih tem v `js/sola/`) ne spreminjaj; če je sprememba res nujna, naj bo najmanjša in jo navedi v poročilu. `js/core.js`, `js/render.js` in fizike vožnje NE spreminjaj: če brez tega ne gre, ustavi in sporoči @parent.
- Poti (1854 m, krog steze na s 326–1170, zavoji J0 L, J1 D, J2 L, J3 L, J4 L) ne spreminjaj.
- Zamrznjenih prog ne spreminjaj; Jezero in Toskana morata delovati; samo kamera za avtom (chase), brez novih kamer.
- Vse izmišljeno: nobenih imen trgovin, lokalov, podjetij, logotipov, reklam, znamk avtov, imen resničnih oseb; napisi le splošni (številke, »STOP«, znaki brez besedila). Nikoli Google Maps/Earth/Street View, zemljevidov ali satelitskih posnetkov. Barve avtov nikoli črne ali zelo temne. Gledalcev čim manj. Besedila v slovenščini, angleščina prek `del.en`.
- BREZ PR (odprtih je 158, uporabnik še odloča o poti), brez oznak in komentarjev na GitHubu. Pushaj samo na svojo vejo, brez force-push in rebase.
- V prvem commitu dodaj vrstico v `docs/vrsta.md` tik pod vrstico ogrodja šole: `| Šola vožnje <Tn – tema> | partyslo | <tvoja veja> | brez (čaka odločitev) | v delu |`. `CLAUDE.md` in `docs/odlocitve.md` ne urejaj.
- Commit sporočila končaj z »Co-Authored-By: Claude <noreply@anthropic.com>« in »Claude-Session: <povezava tvoje seje>«; nikjer (commit, koda, dokumenti) imen modelov.
- Brez `sleep` in preverjanja v zanki. Iskanje in velike izpise naj bere podagent (eden naenkrat). `js/core.js`, `js/game.js`, `js/render.js`, `js/world.js` ne beri v celoti.
- Pred koncem: `npm run test:related` in `node tools/stamp.js --check` zelena; lasten test (`tests/sola-<ime>.test.js` ali razširitev, in brskalniški, če je smiselno). Sam poglej vsaj en posnetek igre (Playwright je nameščen, deviceScaleFactor 1) in ga primerjaj s sliko makete; slik ne shranjuj v repo.
- Predaja pri ~80 tisoč konteksta: 5 vrstic (veja, PR, narejeno, naslednje, odprte odločitve) pošlji @parent in končaj.
- Ko končaš ali obtičiš: ENO kratko sporočilo @parent (orodje send_message, session_id "@parent"): commit, kaj dela, številke meritev, omejitve, morebitne spremembe skupnih datotek, kaj pričakuješ od drugih tem.
