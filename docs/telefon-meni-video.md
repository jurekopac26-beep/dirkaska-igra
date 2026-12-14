# Telefon: videi v meniju šele, ko so vidni

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): čas sličice, najdaljše sličice.
2. `js/menu.js`: `preload` za videe prog (`fly-`, `corner-`, `heli-`) na `none` ali `metadata`, predvajanje samo, ko je video viden; najmanjša sprememba (35 odprtih PR se dotika `menu.js`).
3. Če je pridobitev majhna (manj kot ~5 % časa sličice ali brez manj zatikanja), ustavi in to zapiši v predajo.
4. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.

## Izid (3. 12. 2026): ustavljeno brez kode (pridobitev 0)

- Meritev (412×915, dotik, CPU 4×, 1,6 Mbit/s, 150 ms, brez predpomnilnika, Bathurst): `preload="auto"` proti `"none"`.
- Naslovni zaslon in zaslon proge: video prenos 0 kB pri obeh; čas do menija enak (~153 s v tem profilu).
- Kamera 2 (prelet): z `none` se video ne zažene (`flyLabels` čaka `loadedmetadata`), torej bi se videz spremenil.
- Vzrok: videi nastanejo šele ob izbiri kamere oz. začetku dirke in se takoj predvajajo; skritih videov, ki bi se nalagali, ni.
- Pravi strošek je ~26 MB JS pred menijem (nestisnjeno); predlog nove teme: odloženo nalaganje prog in svetov (odločitev Mateja).
