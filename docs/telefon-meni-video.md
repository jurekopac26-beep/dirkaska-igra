# Telefon: videi v meniju šele, ko so vidni

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): čas sličice, najdaljše sličice.
2. `js/menu.js`: `preload` za videe prog (`fly-`, `corner-`, `heli-`) na `none` ali `metadata`, predvajanje samo, ko je video viden; najmanjša sprememba (35 odprtih PR se dotika `menu.js`).
3. Če je pridobitev majhna (manj kot ~5 % časa sličice ali brez manj zatikanja), ustavi in to zapiši v predajo.
4. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.
