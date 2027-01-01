# Optimizacija: skupni gradnik `js/world-gore.js` (partyslo, O-3-14 / O-3-16)

Lastnik: partyslo · Predaja: v PR (razdelek »Predaja«)

## Cilj
Manj klicev risanja in oglišč na vseh progah, ki jih gradi `js/world-gore.js`, brez vidne razlike iz kamere za avtom. Cilj **−15 %** klicev ali oglišč; pod ~5 % pridobitve: predaja brez kode.

## Načrt
1. Izmeri delež gradnika na 4–6 predstavniških progah (`PERF_ONLY=<id> node tests/browser/perf.test.mjs`, telefon).
2. Spajanje statičnih mrež istega materiala, instanciranje ponovljenih predmetov, LOD ali redčenje oddaljenih.
3. Meritve pred/po v predaji; `npm run golden:update` na koncu.

## Izključeno
- Datoteke posameznih prog (`js/world-<id>.js`), `js/world-chase-bt*.js`, `js/render.js`, `js/world.js`, `js/core.js`.
- Fizika vožnje, trki, zamrznjene proge, kamere, gledalci, promet; kosi, ki jih spreminjajo drugi odprti PR.

## Meritve (3. 12. 2026, telefon, `tools/perf-delez.mjs` z veje `optimizacija/delez-gradnikov`)
Delež `world-gore.js` (klici / tisoč oglišč) v celoti proge:

| proga | world-gore | celota | največ |
|---|---|---|---|
| koli | 87 / 470k | 290 / 713k | drevesa 29/303k, cesta (addM) 31/48k, scen 11/38k, teren 9/66k |
| ghoufi | 23 / 60k | 201 / 229k | — |
| isuna | 35 / 88k | 178 / 222k | — |
| krasnahorka | 51 / 178k | 124 / 239k | cesta 19/39k, drevesa 16/65k |
| tapini | 55 / 259k | 91 / 271k | drevesa 18/159k, cesta 11/26k |
| longyearbyen (zamrznjena) | 24 / 73k | 127 / 136k | — |
| cusco | 59 / 299k | 180 / 468k | (obcestje polaga mreže na kose) |
| ujarras | 35 / 154k | 154 / 310k | — |

## Preizkušeno (koda vrnjena, ni v commitu)
- **Večji kosi** (teren 3×3 ploščice, scen/fac 260 m, drevesa 144 m) za nezamrznjene proge razen cusco/ujarras: koli 290→267 klicev, a **713k→1036k oglišč**; tapini 91→74, a 271k→395k. Večji kos redkeje pade iz frustuma in razdalje → nariše se več. Zavrnjeno.
- **Samo cesta v kosih po 180 vzorcev** (namesto 60): koli −13 klicev (−4,5 %), tapini −6 (−6,6 %), isuna −4, ghoufi −3, krasnahorka ~−3; oglišča +2–3 %. **Pod pragom ~5 %** → po navodilu predaja brez kode.
- Meritev ima šum (položaj kamere): drevesa krasnahorka 16/65k proti 13/41k v dveh zagonih.

## Predaja: kaj ostane
- Edini večji vir oglišč so **drevesa** (koli 42 %, tapini 57 % vseh oglišč). −15 % oglišč je dosegljivo samo z drevesnim LOD (preprostejša krošnja nad ~90 m). Ovire: (1) dodatni IChunks na vrsto dviguje klice, koli je že pri 290 od ~300; LOD mora zamenjati geometrijo, ne dodati mreže; (2) `treeGeo` in zanka dreves sta v kosih odprtega **#1208** → šele po njegovi združitvi; (3) sprememba videza → po pravilu Grafika 2–3 možnosti s slikami in »ok« uporabnika.
- Cesta po 180 vzorcev je varna (`SB.emit` dela s poljubnim razponom), a prinese samo ~4 % klicev; smiselna le v paketu z LOD.
