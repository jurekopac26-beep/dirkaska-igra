# Optimizacija: skupni gradnik `js/world-rbring.js` (partyslo, O-3-14 / O-3-16)

Lastnik: partyslo · Predaja: v PR (razdelek »Predaja«)

## Cilj
Manj klicev risanja in oglišč na vseh progah, ki jih gradi `js/world-rbring.js`, brez vidne razlike iz kamere za avtom. Cilj **−15 %** klicev ali oglišč; pod ~5 % pridobitve: predaja brez kode.

## Načrt
1. Izmeri delež gradnika na 4–6 predstavniških progah (`PERF_ONLY=<id> node tests/browser/perf.test.mjs`, telefon).
2. Spajanje statičnih mrež istega materiala, instanciranje ponovljenih predmetov, LOD ali redčenje oddaljenih.
3. Meritve pred/po v predaji; `npm run golden:update` na koncu.

## Izključeno
- Datoteke posameznih prog (`js/world-<id>.js`), `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`.
- Fizika vožnje, trki, zamrznjene proge, kamere, gledalci, promet; kosi, ki jih spreminjajo drugi odprti PR.
