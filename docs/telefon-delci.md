# Telefon: delci po kakovosti

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): čas sličice, najdaljše sličice.
2. `js/render.js`: največje število delcev (prah, dim, pršec, iskre) po nastavitvi kakovosti; na telefonu manj, videz na računalniku enak.
3. Če je pridobitev majhna (manj kot ~5 % časa sličice ali brez manj zatikanja), ustavi in to zapiši v predajo.
4. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.

## Izid (3. 12. 2026): ustavljeno brez kode

- #1397 delcev ne omejuje (sence in obstoječi `fxLvl`); nova raven kakovosti ni bila potrebna.
- Meritev (telefon 844×390, CPU 4×, 22 avtov, 5 s po zelenem; Jezero, Toskana, Jezero v dežju, Red Bull Ring): manjša kapaciteta
  delcev (1200/350, 600/200 namesto 2400/700) ne skrajša sličice opazno (razlike v šumu, brez manj sličic nad 33 ms); tudi brez delcev
  sploh le 2–9 %. Klici risanja enaki (delci so 2 klica). Številke v predaji PR #1417.
- Večji vzvod za delce ostaja `fxLvl` (adaptive() v js/game.js): manj avtov z dimom, krajši oblački.
