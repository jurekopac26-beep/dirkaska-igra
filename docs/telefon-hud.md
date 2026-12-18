# Telefon: HUD in minizemljevid brez odvečnega pisanja

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): čas sličice, najdaljše sličice.
2. `js/game.js`: zapisi v DOM (HUD, časi, minizemljevid) samo ob spremembi vrednosti in ne vsako sličico; minizemljevid na telefonu redkeje.
3. Če je pridobitev majhna (manj kot ~5 % časa sličice ali brez manj zatikanja), ustavi in to zapiši v predajo.
4. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.

## Izid (3. 12. 2026): ustavljeno brez kode

- `main` že piše besedila HUD samo ob spremembi (`setText`, `setLap`); #1319 doda minizemljevid vsako drugo sličico in odpravi branje mer v `placeNote`/`placeCap`.
- Meritev (844×390, dotik, CPU 4×, 12 s vožnje, ms JS na sličico / od tega HUD): `main` Jezero 27,2 / 1,27, Toskana 33,7 / 1,36, Hakone 47,6 / 3,20;
  veja #1319 Jezero 25,0 / 1,03, Hakone 44,7 / 1,79.
- Po #1319 ostane HUD ~4 % JS sličice; nadaljnje redčenje bi dalo največ 1–2 %, zato tema ustavljena.
- Priporočilo: združiti #1319 (vsebuje bistvo te teme).
