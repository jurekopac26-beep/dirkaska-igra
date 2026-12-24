# Šipe po vozilih

Pravilo uporabnika: ob prvem večjem trku poči vsaj ena šipa, ob vsakem naslednjem še ena; vse šipe so razbite, preden je vozilo uničeno (`PANE.end` 0,70). Skupna koda: `js/core.js` (`PANE`, `paneStep`, `panesOf`, `paneG`); test `tests/sipe-vsa-vozila.test.js`. Vsaka seja doda samo vrstice svojih vozil.

| Vozilo | Stekla v resnici | Šipe v igri (seznam `sipe`) | Trikotniki stekla na telesu | Opomba |
|---|---|---|---|---|
| SRŠEN 3 (`srsen`) | nič: odprt kokpit pod varovalnim lokom, brez vetrobrana in brez stranskih ali zadnjih stekel | brez seznama; stekla ne dodajamo | 0 od 2316 | K211. Štiri skupine jedra so stanje, ki se ne riše (brez razpok in črepinj); pravilo na njem drži: ena na večji trk, vse štiri pri okoli 17 % škode. Test: razdelek 5b. |
| HUDOURNIK 26 (`hudournik`) | nič: odprt kokpit pod varovalnim lokom, brez vetrobrana in brez stranskih ali zadnjih stekel | brez seznama; stekla ne dodajamo | 0 od 2483 | K211. Enako kot SRŠEN 3. Test: razdelek 5b. |
