# Šipe po vozilih

Pravilo: ob prvem večjem trku poči vsaj ena šipa, ob vsakem naslednjem še ena; vse so razbite, preden je vozilo uničeno (`Core.PANE`, `js/core.js`). Vsaka skupina vozil doda samo svoje vrstice. Test: `tests/sipe-vsa-vozila.test.js`.

## Promet: avtobus in tovornjaki (#2098 K225b)

Skupne lupine prometa (`rdBusGeo`, `rdTruckGeo`, `rdBoxTruckGeo`; seznami `PM_GEN[2/5/6].panes` v `js/core.js`): W vetrobran, R zadnja šipa, L1–L6 in D1–D6 stranske šipe od zadaj naprej, VL/VD šipi pri vozniku in vratih. Vsaka je svoj kos lupine (`aPart`), maska razbitih je `v.pn` (`aPane`), brez novega klica risanja. Udrtina spredaj (`v.ud`, #2297) in šipe imajo en seznam: šipa, ki jo v Realistični vzame udrtina, šteje za razbito. Slike: veja `slike/sipe/udrtina-vozila-b-2412`, orodje `tools/trki/sipe-promet-b.mjs`.

| Vozilo | Dolžina (m) | Šip | Šipe in mesta | Vir |
|---|---|---|---|---|
| tf2 (avtobus) | 11.8 | 16 | W 0.98, R -0.98, L1 -0.78, L2 -0.51, L3 -0.24, L4 0.03, L5 0.31, L6 0.58, VL 0.83, D1 -0.78, D2 -0.51, D3 -0.24, D4 0.03, D5 0.31, D6 0.58, VD 0.81 | lupina prometa (PM_GEN) |
| tf5 (vlačilec) | 16.5 | 3 | W 0.96, VL 0.9, VD 0.9 | lupina prometa (PM_GEN) |
| tf6 (dostavni tovornjak) | 8 | 3 | W 1, VL 0.86, VD 0.86 | lupina prometa (PM_GEN) |
