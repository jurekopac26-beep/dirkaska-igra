# Šipe po vozilih

Pravilo: ob prvem večjem trku poči vsaj ena šipa, ob vsakem naslednjem še ena; vse so razbite, preden je vozilo uničeno (`Core.PANE`, `js/core.js`). Vsaka skupina vozil doda samo svoje vrstice. Test: `tests/sipe-vsa-vozila.test.js`.

## Promet: kombi (#2098 K214)

Kombi prometa (skupna lupina, `rdVanGeo`, `PM_GEN[1].panes` v `js/core.js`): W vetrobran, VL/VD šipi vrat, TL/TD mali šipi pred njima, RL/RD šipi zadnjih vrat (furgon: za vrati ni stekla). Mesto: delež polovice dolžine (spredaj +, zadaj −). Razbita šipa se nariše na isti lupini (svoj del na šipo, maska v `aDim`), brez novega klica risanja. Prometna vozila iz `js/promet/*.js`: K212 in K213 (`docs/sipe-skupine.md`). Avtobus, tovornjaki in cisterne: niso del te naloge. Slike: veja `slike/sipe/kombi-promet-2412`, orodje `tools/trki/sipe-promet.mjs`.

| Vozilo | Dolžina (m) | Šip | Šipe in mesta | Vir |
|---|---|---|---|---|
| tf1 | 5.3 | 7 | W 0.65, VL 0.4, TL 0.6, VD 0.4, TD 0.6, RL -1, RD -1 | lupina prometa (PM_GEN) |
