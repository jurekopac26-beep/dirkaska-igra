# Graf cilja 1.0

Dnevni napredek na `main` proti cilju 1.0: **70 prog in 50 avtov do 23. 12. 2026** (odločitev 9. 11., `docs/odlocitve.md`).

![Proge in avti na main po dnevih z idealno črto](graf-cilja.svg)

## Kako šteje
- **Proga**: vnos `TRACK_DEFS.push` v `js/tracks/*.js` brez `test: true` in `pending: true` (zamrznjene se ne štejejo, kot v meniju).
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
**3. 12. 2026: 69/70 prog (idealno 47), 46/50 avtov (idealno 48); do roka še 20 dni** (`origin/main`)

| Dan | Proge | Idealno | Avti | Idealno |
|---|---|---|---|---|
| 1. 10. 2026 | 17 | – | – | – |
| 8. 10. 2026 | 40 | – | 33 | – |
| 15. 10. 2026 | 44 | – | 33 | – |
| 22. 10. 2026 | 42 | – | 33 | – |
| 29. 10. 2026 | 41 | – | 33 | – |
| 5. 11. 2026 | 43 | – | 33 | – |
| 12. 11. 2026 | 17 | 23,4 | 45 | 45,3 |
| 19. 11. 2026 | 60 | 31,4 | 45 | 46,1 |
| 20. 11. 2026 | 60 | 32,5 | 45 | 46,3 |
| 21. 11. 2026 | 60 | 33,6 | 45 | 46,4 |
| 22. 11. 2026 | 60 | 34,8 | 45 | 46,5 |
| 23. 11. 2026 | 66 | 35,9 | 45 | 46,6 |
| 24. 11. 2026 | 66 | 37 | 45 | 46,7 |
| 25. 11. 2026 | 65 | 38,2 | 45 | 46,8 |
| 26. 11. 2026 | 65 | 39,3 | 45 | 46,9 |
| 27. 11. 2026 | 65 | 40,5 | 45 | 47 |
| 28. 11. 2026 | 69 | 41,6 | 45 | 47,2 |
| 29. 11. 2026 | 69 | 42,7 | 45 | 47,3 |
| 30. 11. 2026 | 69 | 43,9 | 46 | 47,4 |
| 1. 12. 2026 | 69 | 45 | 46 | 47,5 |
| 2. 12. 2026 | 69 | 46,1 | 46 | 47,6 |
| 3. 12. 2026 | 69 | 47,3 | 46 | 47,7 |
<!-- graf-cilja:konec -->
