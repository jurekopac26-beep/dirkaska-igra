# Graf cilja 1.0

Dnevni napredek na `main` proti cilju 1.0: **70 prog in 50 avtov do 23. 12. 2026** (odločitev 9. 11., `docs/odlocitve.md`).

![Proge in avti na main po dnevih z idealno črto](graf-cilja.svg)

## Kako šteje
- **Proga**: vnos `TRACK_DEFS.push` v `js/tracks/*.js` brez `test: true` in `pending: true` (zamrznjene in različice z `variantOf`, npr. Pikes Peak makadam, se ne štejejo, kot v meniju).
- **Avto**: vnos `VEHICLE_DEFS.push` v `js/cars/*.js` s kategorijo (`cat:`); vozila prometa brez kategorije se ne štejejo. Pred mapo `js/cars` je stolpec `–`.
- **Dan**: zadnji commit dneva na prvi starševski verigi `main` po ljubljanskem času; dnevi brez commita prevzamejo prejšnje stanje.
- **Idealna črta**: od stanja 9. 11. 2026 enakomerno do 70 prog in 50 avtov 23. 12. 2026.

## Posodobitev
```
node tools/graf-cilja.mjs            # posodobi docs/graf-cilja.svg in tabelo spodaj (iz origin/main)
node tools/graf-cilja.mjs --izpis    # samo izpis dni, nič ne zapiše
node tools/graf-cilja.mjs --ref main # druga veja ali commit
```
Brez zunanjih knjižnic, samo `git`. Plitva kopija nima vse zgodovine: `git fetch --unshallow origin main`. Test: `node tests/graf-cilja.test.js`.

## Zadnji dnevi
<!-- graf-cilja:začetek -->
**4. 12. 2026: 68/70 prog (idealno 48), 46/50 avtov (idealno 48); do roka še 19 dni** (`origin/main`)

| Dan | Proge | Idealno | Avti | Idealno |
|---|---|---|---|---|
| 2. 10. 2026 | 18 | – | – | – |
| 9. 10. 2026 | 39 | – | 33 | – |
| 16. 10. 2026 | 43 | – | 33 | – |
| 23. 10. 2026 | 41 | – | 33 | – |
| 30. 10. 2026 | 40 | – | 33 | – |
| 6. 11. 2026 | 23 | – | 33 | – |
| 13. 11. 2026 | 16 | 23,6 | 45 | 45,5 |
| 20. 11. 2026 | 59 | 31,8 | 45 | 46,3 |
| 21. 11. 2026 | 59 | 32,9 | 45 | 46,4 |
| 22. 11. 2026 | 59 | 34,1 | 45 | 46,5 |
| 23. 11. 2026 | 65 | 35,2 | 45 | 46,6 |
| 24. 11. 2026 | 65 | 36,4 | 45 | 46,7 |
| 25. 11. 2026 | 64 | 37,5 | 45 | 46,8 |
| 26. 11. 2026 | 64 | 38,7 | 45 | 46,9 |
| 27. 11. 2026 | 64 | 39,9 | 45 | 47 |
| 28. 11. 2026 | 68 | 41 | 45 | 47,2 |
| 29. 11. 2026 | 68 | 42,2 | 45 | 47,3 |
| 30. 11. 2026 | 68 | 43,3 | 46 | 47,4 |
| 1. 12. 2026 | 68 | 44,5 | 46 | 47,5 |
| 2. 12. 2026 | 68 | 45,7 | 46 | 47,6 |
| 3. 12. 2026 | 68 | 46,8 | 46 | 47,7 |
| 4. 12. 2026 | 68 | 48 | 46 | 47,8 |
<!-- graf-cilja:konec -->
