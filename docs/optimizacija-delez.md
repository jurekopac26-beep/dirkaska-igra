# Optimizacija: delež klicev in oglišč po gradnikih (O-3-16)

Lastnik: partyslo (O-3-14 optimizacija igre).

## Zakaj
Seji #1432 (Aguascalientes) in #1440 (Quezaltepeque) sta pokazali, da datoteka proge v najtežjih okvirjih da le nekaj odstotkov klicev risanja in oglišč; večino dajo skupni gradniki (kosi scenerije in stebrički ograj v `js/world-rbring.js`, travni šopi in drevesa v `js/world-chase-bt*.js`, avti v `js/render.js`, teren, obzorje). Optimizacija po progah je zato pogosto zaman. Ta tema izmeri, kje je kaj, na vseh progah.

## Naloga
1. Orodje `tools/perf-delez.mjs` (novo): za vsako progo iz `tests/golden/perf.json` naloži progo v brskalniku (kot `tests/browser/perf.test.mjs`, mesta iz `js/perf-mesta.js`), v najtežjem okvirju razvrsti vidne mreže po izvoru (datoteka proge, world-rbring, chase-bt*, teren, obzorje, avti, ostalo) in sešteje klice in oglišča po skupinah. Igre ne spreminjaj: izvor ugotovi od zunaj (ime, material, uporabniški podatki, sklad ob ustvarjanju v orodju).
2. `docs/optimizacija-delez.md`: tabela po progah (klici in oglišča skupaj, delež proge, delež vsakega skupnega gradnika), povzetek:
   - proge, kjer ima datoteka proge vsaj 25 % klicev ali oglišč (smiselne za optimizacijo po progah);
   - skupni gradniki z največjim skupnim deležem in ocena prihranka, če bi jih poenostavili (slika enaka);
   - kje so vrednosti v `perf.json` zastarele (npr. Quezaltepeque 280 klicev in 863 tisoč oglišč v datoteki, izmerjeno 234 in 419 tisoč).
3. Brez sprememb `js/*`, `tests/golden/*`, prog in fizike. Brez `golden:update`.

## Meje
Samo `tools/perf-delez.mjs` (novo) in `docs/optimizacija-delez.md`. Če meritev vseh prog traja predolgo, najprej proge z največ klici v `perf.json`, ostale v predajo.
