# Sestavljalnik poročila Fizika Test V1

`docs/nova-v1/porocilo.md` je sestavljeno iz `predloga.md`: vsako izmerjeno število pride iz `docs/nova-v1/primerjava.json`, `docs/nova-v1/brez-profila/primerjava.json`, CSV in `surovo/` v `docs/nova-v1/` ali iz same igre (`js/core.js`, `tests/nova1.test.js`), nobeno ni vtipkano.

- `node tools/nova/porocilo/sestavi.js [predloga] [izhod]` (privzeto `predloga.md` → `docs/nova-v1/porocilo.md`).
- V predlogi: `{{izraz}}` (pomočniki v `sestavi.js`), `<!--T:način arg-->` (tabela iz `tabele.js`), `<!--P:naslov-->` (razdelek iz `docs/nova-v1/primerjava.md`). Ostanek predloge ali prazna, `undefined` ali `NaN` vrednost ustavi sestavljanje.
- Besedilo urejam v `predloga.md`, nato sestavim in pregledam razliko (`git diff docs/nova-v1/porocilo.md`). Na 15. 12. (commit z `predloga.md`) da sestavljanje bajt za bajtom enako `porocilo.md`.
- Po novih meritvah najprej osvežim izvoze (`tools/nova/v1-meritve.js`, `v1-tekmeci.js`, `v1-primerjava.js`; ukazi v §13 poročila), nato sestavim.
