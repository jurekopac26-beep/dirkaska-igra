# Spoj `main` (`c913f90`) v `trki/realizem`, 28. 11.: prizor trka formule na Envaliri

Drevo: `27eb74b` (spoj; koda igre je na `7abb070` in `3d59850` enaka). Skripta `casi-trka.js` (ta mapa) vozi kot `crashDrive` v `tests/lib/sim.js`, čas in smer zasuka pa vzame iz ukazne vrstice, zato izid ni odvisen od tabel `CRASH_AT` in `CRASH_STEER`.

```
node casi-trka.js envalira formula 1 4 40  > formula-desno.log    (73 časov, od 4 do 40 s po 0,5 s)
node casi-trka.js envalira formula -1 4 40 > formula-levo.log
```

## Kaj je padlo

`node tests/golden.test.js --update --only=envalira` na spojenem drevesu: prizor `envalira/formula/cs` »does not really crash«. Z nastavitvijo z `main` (desno ob 12 s) formulo snežni nasip s kodo veje samo udrti: škoda 0,19, noben del ne odpade. Ista nastavitev s kodo `main`: škoda 0,28, en del (referenca na `c913f90`).

Merilo testa (`tests/golden.test.js`): škoda vsaj 0,2, vsaj en odpadli del in, kjer je postajališče, vsaj eno popravilo. Envalira postajališča nima.

## Pregled časov (koda veje)

Časi, ki merilu ustrezajo; vsi drugi od 73 v vsaki smeri ne (dnevnika).

| smer | čas | škoda | odpadli deli | reševanja |
| --- | --- | --- | --- | --- |
| desno | 10,5 s | 0,24 | 1 | 0 |
| desno | 25,5 s | 0,29 | 1 | 0 |
| levo | 5,0 s | 0,36 | 1 | 1 |
| levo | 11,5 s | 0,24 | 1 | 0 |
| levo | **12,5 s** | **0,40** | **2** | **0** |
| levo | 13,0 s | 0,25 | 1 | 1 |
| levo | 13,5 s | 0,26 | 1 | 0 |
| levo | 14,5 s | 0,39 | 2 | 1 |

Desno ob 12,0 s: 0,19 in 0 delov; levo ob 12,0 s: 0,24 in 0 delov.

## Izbira

`'envalira/formula'`: levo ob 12,5 s (`CRASH_STEER` -1, `CRASH_AT` 12.5 v `tests/lib/sim.js`; samo testna koda). Največja škoda brez reševanja, dva dela, soseda 13,0 in 13,5 s merilu tudi ustrezata. Desno ustrezata samo dva osamljena časa. Prizor s tem časom: škoda 0,40, dva dela, brez reševanja (`tests/golden/sim.json`, `envalira/formula/cs`).

Druge postavitve Envalire ostanejo pri nastavitvah z `main` in s kodo veje merilu ustrezajo: `crash` 0,26 in 1 del, `lm` 0,23 in 1, `car` 0,28 in 1.

## Ni izmerjeno

- Časi med polovicami sekunde in drugi koraki od 0,5 s.
- Druge postavitve Envalire s to skripto (zanje velja izid `tests/golden.test.js`).
- Zakaj formula ob 12 s desno s kodo veje izgubi manj kot s kodo `main` (samo izid, ne vzrok).
