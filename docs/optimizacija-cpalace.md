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
