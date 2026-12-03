# Optimizacija: Crystal Palace, Združeno kraljestvo (partyslo, O-3-14 / O-3-16)

Lastnik: partyslo · Predaja: v PR (razdelek »Predaja«)

## Cilj
Manj klicev risanja in oglišč na progi `cpalace` (`tests/golden/perf.json`: calls 206 / maxCalls 236, kverts 548 / maxKverts 635) — ena najtežjih prog. Cilj: **−15 %** klicev in oglišč na cpalace, brez vidne izgube (zdaj/potem slike samo v predaji, ne v commitu).

## Načrt
1. **Najprej izmeri lastni delež**: koliko klicev in oglišč prispevata `js/world-cpalace.js` (cpPrep, cpTrees, park, jezera, terase, kipi, hiše) in `js/tracks/cpalace.js` proti skupnim blokom (world-rbring.js, world-chase-*.js, render.js). Če je lastni delež **pod ~25 %**, ustavi in napiši predajo z merjenjem (brez sprememb).
2. Združi geometrijo istega materiala (InstancedMesh / merge), zmanjšaj podrobnost oddaljenih predmetov (kipi, hiše, drevesa), odstrani nevidne ploskve (zadnje strani, pod terenom).
3. Merjenje: `PERF_ONLY=cpalace node tests/browser/perf.test.mjs` pred in po; tabela v predaji.

## Izključeno
- Skupni bloki (`js/world-rbring.js`, `js/world-chase-bt*.js`, `js/render.js`) — prekrivanje z mnogimi PR.
- Fizika vožnje, trki, zamrznjene proge (`test: true`, `pending: true`), nove kamere, novi gledalci.
- Oblika proge in zanimivosti (realizem je croatiadata); samo isti videz z manj risanja.

## Predaja (3. 12. 2026): ustavljeno po koraku 1, brez sprememb kode
Meritev lastnega deleža: šest vzorcev `perf.test.mjs` (844×390, NIZKA, sence, seme 12345) z začasno izključenimi deli `js/world-cpalace.js` (instrumentacija samo lokalno, ni v commitu). Izhodišče se ujema s `perf.json`.

| Različica | klici povp. / max | k oglišč povp. / max |
|---|---|---|
| zdaj (vse) | 206 / 236 | 548 / 635 |
| brez jezer in obrežja | 204 / 234 | 534 / 621 |
| brez stolpa | 206 / 236 | 548 / 635 |
| brez hiš | 203 / 234 | 524 / 606 |
| brez kipov, teras, stopnic, sfing (scen) | 204 / 235 | 532 / 607 |
| brez gornjih trat (gTop) | 205 / 235 | 547 / 633 |
| brez dreves parka (cpTrees) | 200 / 232 | 511 / 600 |
| **brez vsega lastnega** | **192 / 226** | **456 / 533** |

- **Lastni delež: klici ~7 % (−14 povp., −10 max), oglišča ~17 % (−92 k povp., −102 k max): pod ~25 %**. Tudi odstranitev vsega lastnega ne bi dala −15 % klicev; ostalo so skupni bloki (world-rbring, chase, render, avti, sence).
- Ovira tudi pravila: `cpalace` ima `pending: true` (na odločanju z Londonom, zamrznjena, `docs/odlocitve.md`), kar CLAUDE.md in ta naloga izključujeta.
- Ostane (če se odloči drugače): največ prinesejo drevesa (−37 k oglišč povp.), hiše (−24 k) in scen (−16 k), klicev skupaj le −14; večji prihranek samo v skupnem `world-rbring.js` (zunaj obsega) in šele po odmrznitvi proge.
