# Telefon: cenejši Render.frame na nizki podrobnosti (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

## Zakaj
Meritev #1424 (`docs/telefon-zatikanje.md` na veji `telefon/meritev-zatikanja`, Pixel 7, CPU ×4, 20 prog): `Render.frame` (priprava prizora v three.js: matrike, izločanje, senčni prehod) stane 10–23 ms povprečno in 30–47 ms v najdaljših sličicah; je vzrok skoraj vseh najdaljših 5 % sličic. Najslabše: montreal 23,1 ms, lombok 21,9, canaries 21,8, portomoniz 21,7, bathurst 21,1, lusail 20,2.

## Načrt
1. Najprej profil CPU (CDP `Profiler`) ene sličice na montreal, lombok in canaries (orodje `tools/telefon-zatikanje.mjs` z veje #1424 lahko kopiraš v `tools/`). Razdeli čas `Render.frame` na: posodobitev matrik, izločanje, senčni prehod, nastavitev materialov, drugo.
2. Popravi samo skupno pot izrisa (ne `js/world-*.js` posameznih prog). Kandidati: statični predmeti brez `matrixAutoUpdate`, manj predmetov v senčnem prehodu, ki jih kamera ne vidi, manj prehodov po drevesu prizora.
3. Če je dobiček p95 pod 5 % na vseh treh progah: ustavi in zapiši meritev.

## Izključeno (drugi PR)
- `worldMats` v `js/render.js` (#1400, partyslo), `updateCars`, `carFx`, `emitFx` (#1446, #1318, biketraveler), izris prometa (#1419).
- Senčna razdalja, kakovost senc in samodejna kakovost (#1397); grafika in videz (biketraveler). Slika mora ostati enaka; slike prej/potem v predajo, ne v commit.
- Fizika vožnje, zamrznjene proge, nove kamere in gledalci.

## Predaja
(seja dopolni)
