# Telefon brez stekanja: samodejna kakovost in cenejše sence (O-3-15, točka 10a)

Lastnik: partyslo (O-2-12) · Predaja: 3. 12. 2026, koordinacija partyslo

Cilj: igra na telefonu sama zniža kakovost, ko FPS pade (in jo vrne, ko je spet dovolj),
ter cenejše sence na telefonu.

- Del točke 10; risanje v manj klicih (instancing, združevanje, LOD) je v ločenem PR (10b).
- Pod ~300 klici risanja (`tests/golden/perf.json`); brez novih kamer ali gledalcev.
- Fizika vožnje in zamrznjene proge se ne spreminjajo.
- Povezano (brez podvajanja): #1383/#1384 (CI in profil telefona), #1346, #1345, #1088, #1390
  (perf meje, jure.kopac26), obstoječa nastavitev `detail: 'auto'` v js/game.js.

## Narejeno (3. 12. 2026)

- **Cenejše sence** (`js/render.js`, `shadowLite`): osnovni zemljevid senc s 5 vzorci (namesto 17 pri PCF),
  1024 namesto 2048; robovi ostanejo mehki. Na telefonu (`pointer: coarse`) privzeto.
- **Samodejno navzdol** (`adaptive()` v `js/game.js`): FX → ločljivost (do 0,6) → ob premoru cenejše
  sence (brez obvestila) → šele nato sence izklopljene (z obvestilom, kot prej).
- **Samodejno nazaj**: prag »dobro« je zdaj `max(15,5 ms, najboljše okno × 1,08)`, zato se ločljivost
  vrne tudi na 60-Hz zaslonih; sence se ob premoru vrnejo na preizkus (2 okni), ob padcu nazaj in zaklep.
  Hitro nihanje gor-dol podvoji čakanje (do 24 oken).
- Izbira igralca (Nastavitve · Sence) ustavi samodejnost senc; testi z `tdgp-noadapt` in zlate slike
  ostanejo s polnimi sencami. Brez nove možnosti v meniju, brez LOD (#1398).
