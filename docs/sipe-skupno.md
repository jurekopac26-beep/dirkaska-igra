# Šipe: skupna koda

Kratke opombe k skupni kodi šip (`js/core.js`, `PANE`, `panesOf`, `paneStep`, `paneG`). Tabele vozil so drugje (`docs/sipe-tabela.md` na vejah nalog).

## Vozila brez stekla (K219, 24. 12. 2026)

- MRAVLJA, SRŠEN 3 in HUDOURNIK 26 na telesu nimajo nobenega steklenega trikotnika. V opisu imajo zato prazen seznam `sipe: []`. FORMULA ORKAN ni med njimi: stekli ogledal dobi v K209 (`sipe/orkan-2412`), njen vnos tukaj ni spremenjen.
- Prazen seznam pomeni: nobene šipe, večji trki se ne štejejo (`c.pane.n` ostane 0), `paneG` ne vrne nobene skupine. Garažna škoda (`js/game.js`, `skodaOf`) zato nima vrstice »steklo-…«, tudi če jo ima starejši shranjen zapis.
- Staro stanje `c.winOut` ostane pri teh vozilih nespremenjeno (nič ga ne riše), zato so škoda, cone, deli in število udarcev do uničenja enaki kot prej. Fizika vožnje ni spremenjena.
- Vozilo brez seznama (`sipe` ni naveden) ima kot prej štiri stare skupine.
- Dokaz: `tests/sipe-vsa-vozila.test.js`, 8. del (drugih 261 vozil bitno enakih izhodišču `193896888`, tudi šipe; ta tri enaka v vsem razen šip) in `tests/browser/garaza-detajl.test.mjs` (seznam škode).
- Ni spremenjeno: steklo na cesti (`GLASS`, vpliva na oprijem) nastane ob trku kot prej tudi pri teh vozilih, ker bi sprememba posegla v fiziko.

Garaža (`js/garaza-detajl/osnova.js`): za vozilo s praznim seznamom šip se razpoke stekla ne rišejo, ne po škodi cone ne po starem zapisu »steklo-…« v shranjeni škodi.

Zvok (`js/sfx.js`, datoteko spreminja samo jure.kopac26; tukaj ni spremenjena): predlog ene vrstice, da zvoka razbitega stekla pri vozilih s praznim seznamom ni: `const wo = Core.panesOf && !Core.panesOf(c.m).length ? null : c.winOut;` namesto `const wo = c.winOut;`.
