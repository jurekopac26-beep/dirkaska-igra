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
Ustavljeno, `js/render.js` ni spremenjen: dobiček p95 je pod 5 % na vseh treh progah, slika pa se ni ohranila.
- **Prej** (`tools/telefon-zatikanje.mjs`, Pixel 7, CPU ×4, nizka, 30 s): montreal p95 45.1, max 93.5, 17.7 % >33 ms; lombok 41.7/74.9/14.8 %; canaries 44.5/72.6/13.4 %. Risanje je 18–21 ms, JS 3–5 ms.
- **Profil Render.frame**: samo `renderer.render` je ~80 %. Po draw klicih se razdeli na renderBufferDirect, setProgram, VAO in uniforme (skupaj ~60 %). updateMatrixWorld in multiplyMatrices sta 1.5–2.6 ms, culling (intersectsObject) 0.5–1.6 ms, senca 2.3 ms (#1397).
- **Poskus**: v `Object3D.updateMatrix` preskočimo compose, kadar se pozicija, rotacija, merilo in starš niso spremenili. Prihranek je 0.5–1.6 ms (3–5 % Render.frame). p95 v A/B (400 sličic, 2 kroga) skače: montreal −10 %/+7 %, lombok −1 %/−8 %, canaries +8 %/+21 %.
- **Slika**: kontrolne vsote pikslov na montrealu (deterministični tek) se razlikujejo v 7 od 9 sličic, zato je poskus zavržen. Kakšen objekt očitno računa matrixWorld mimo zastavic.
- **Testi**: koda se ni spremenila, zato `test:related` in `golden:update` nista bila potrebna; `stamp --check` je bil pognan.
- **Odprto**: večji dobiček je mogoč samo z manj klici risanja (združevanje statične geometrije v `world-*`, ni v tem obsegu) ali s posegom v three.js (setProgram/uniforme). To je stvar odločitve.
