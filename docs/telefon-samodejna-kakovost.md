# Telefon brez stekanja: samodejna kakovost in cenejše sence (O-3-15, točka 10a)

Lastnik: partyslo (O-2-12) · Predaja: —

Cilj: igra na telefonu sama zniža kakovost, ko FPS pade (in jo vrne, ko je spet dovolj),
ter cenejše sence na telefonu.

- Del točke 10; risanje v manj klicih (instancing, združevanje, LOD) je v ločenem PR (10b).
- Pod ~300 klici risanja (`tests/golden/perf.json`); brez novih kamer ali gledalcev.
- Fizika vožnje in zamrznjene proge se ne spreminjajo.
- Povezano (brez podvajanja): #1383/#1384 (CI in profil telefona), #1346, #1345, #1088, #1390
  (perf meje, jure.kopac26), obstoječa nastavitev `detail: 'auto'` v js/game.js.
