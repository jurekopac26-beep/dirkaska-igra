# Graf cilja 1.0

Dnevni napredek na `main` proti cilju 1.0: **obstoječe proge, posodobljene, in 50 avtov do 23. 12. 2026** (O-1-14, 1. 12. 2026; prej 70 prog; `docs/odlocitve.md`).

![Posodobljene proge in avti na main po dnevih z idealno črto](graf-cilja.svg)

## Kako šteje
- **Posodobljena proga**: vrstica z oceno **1** (»skoraj na ravni Pikes Peaka«) v tabeli `docs/dodelava-prog.md`; seja dodelave oceno popravi v svojem PR, zato šteje ob združitvi. Pred to datoteko na `main` (30. 11.) je stolpec `–`. Cilj so vse prave proge zadnjega dne.
- **Prava proga**: vnos `TRACK_DEFS.push` v `js/tracks/*.js` brez `test: true` in `pending: true` (zamrznjene in različice z `variantOf`, npr. Pikes Peak makadam, se ne štejejo, kot v meniju).
- **Avto**: vnos `VEHICLE_DEFS.push` v `js/cars/*.js` s kategorijo (`cat:`); vozila prometa brez kategorije se ne štejejo. Pred mapo `js/cars` je stolpec `–`.
- **Dan**: zadnji commit dneva na prvi starševski verigi `main` po ljubljanskem času; dnevi brez commita prevzamejo prejšnje stanje.
- **Idealna črta**: proge od stanja 1. 12. 2026 (O-1-14) enakomerno do vseh pravih prog, avti od stanja 9. 11. 2026 do 50; obe 23. 12. 2026.

## Posodobitev
```
node tools/graf-cilja.mjs            # posodobi docs/graf-cilja.svg in tabelo spodaj (iz origin/main)
node tools/graf-cilja.mjs --izpis    # samo izpis dni, nič ne zapiše
node tools/graf-cilja.mjs --ref main # druga veja ali commit
```
Brez zunanjih knjižnic, samo `git`. Plitva kopija nima vse zgodovine: `git fetch --unshallow origin main`. Test: `node tests/graf-cilja.test.js`.

## Zadnji dnevi
<!-- graf-cilja:začetek -->
**8. 12. 2026: 4/68 posodobljenih prog (idealno 24), 46/50 avtov (idealno 48); do roka še 15 dni** (`origin/main`)

| Dan | Posodobljene proge | Idealno | Prave proge | Avti | Idealno |
|---|---|---|---|---|---|
| 29. 9. 2026 | – | – | 14 | – | – |
| 6. 10. 2026 | – | – | 31 | 33 | – |
| 13. 10. 2026 | – | – | 43 | 33 | – |
| 20. 10. 2026 | – | – | 41 | 33 | – |
| 27. 10. 2026 | – | – | 41 | 33 | – |
| 3. 11. 2026 | – | – | 41 | 33 | – |
| 10. 11. 2026 | – | – | 16 | 45 | 45,1 |
| 17. 11. 2026 | – | – | 16 | 45 | 45,9 |
| 24. 11. 2026 | – | – | 65 | 45 | 46,7 |
| 25. 11. 2026 | – | – | 64 | 45 | 46,8 |
| 26. 11. 2026 | – | – | 64 | 45 | 46,9 |
| 27. 11. 2026 | – | – | 64 | 45 | 47 |
| 28. 11. 2026 | – | – | 68 | 45 | 47,2 |
| 29. 11. 2026 | – | – | 68 | 45 | 47,3 |
| 30. 11. 2026 | 4 | – | 68 | 46 | 47,4 |
| 1. 12. 2026 | 4 | 4 | 68 | 46 | 47,5 |
| 2. 12. 2026 | 4 | 6,9 | 68 | 46 | 47,6 |
| 3. 12. 2026 | 4 | 9,8 | 68 | 46 | 47,7 |
| 4. 12. 2026 | 4 | 12,7 | 68 | 46 | 47,8 |
| 5. 12. 2026 | 4 | 15,6 | 68 | 46 | 48 |
| 6. 12. 2026 | 4 | 18,5 | 68 | 46 | 48,1 |
| 7. 12. 2026 | 4 | 21,5 | 68 | 46 | 48,2 |
| 8. 12. 2026 | 4 | 24,4 | 68 | 46 | 48,3 |
<!-- graf-cilja:konec -->
