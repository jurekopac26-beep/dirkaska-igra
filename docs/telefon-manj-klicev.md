# Telefon brez stekanja: manj klicev risanja in oglišč (O-3-15, točka 10b; O-3-14)

Lastnik: partyslo (O-2-12) · Predaja: —

Cilj: manj klicev risanja in oglišč z LOD, instancingom in združevanjem geometrije,
brez vidne spremembe slike.

- Del točke 10; samodejna kakovost po FPS in sence sta v ločenem PR (10a).
- Meje in zlato: `tests/golden/perf.json` (do ~300 klicev, ~900 tisoč oglišč).
- Fizika vožnje in zamrznjene proge se ne spreminjajo; slike »zdaj/potem« v predajo.
- Povezano (brez podvajanja): #1319 in #1192 (gneča), #1030, #1013, #803, #1128, #1271,
  #1390 (jure.kopac26).

## Narejeno (3. 12.)

- Prazni instancirani meshi (rekviziti zunaj polmera pogleda, redarji z zastavami brez rumene)
  se ne rišejo več: risba z 0 primerki je klic risanja, tudi v prehodu senc. Prva dva okvirja
  po nastanku se še rišeta (senčilniki in medpomnilniki ob začetku, brez zatikanja).
- Reli: obe stranski nalepki v eni geometriji, en mesh (en klic manj na reli avto).
- Meritev (`perf.test.mjs`, telefon): vzorci testa padejo na mesta z rekviziti, zato številke
  ostanejo (jezero 174, rbring 215); prihranek je na odsekih brez rekvizitov 2–4 klice.
  Zlato `rbring` (228) je zastarelo že na `main` (215).

## Narejeno (3. 12., drugi del): združevanje mirujočih meshov na NIZKI

- `js/telefon-spoj.js`: po `World.build` (samo NIZKA) se mirujoči meshi z istim staršem in
  materialom (in enakimi sencami, vrstnim redom, imenom) združijo v en mesh na kvadrat 600 m;
  deli so urejeni po progi, `perf-mesta.js` (`markOne`) riše samo vidni odsek. Kar se pozneje
  spremeni (vidnost, material, geometrija, matrika), se najprej razdruži nazaj.
- Avti, gledalci, promet, fizika in `world.cull` niso dotaknjeni.
- Slika: v istem okvirju združeno in razdruženo, **0 % različnih pikslov** (4 proge × 3 okvirji).
- Meritev (6 vzorcev kot `perf.test.mjs`, telefon; klici / oglišča k):

| proga | prej | potem | klici |
|---|---|---|---|
| jezero | 173 / 448 | 162 / 436 | −6 % |
| rbring | 214 / 378 | 193 / 499 | −10 % |
| spa | 187 / 499 | 165 / 480 | −12 % |
| nring | 175 / 387 | 168 / 373 | −4 % |

- Kvadrat 400 m: rbring 199 / 420 (−7 %), spa 165 / 447; 1000 m: rbring 191 / 618, spa 161 / 509.
  Izbran 600 m (oglišča pod mejo ~900 k).

## Narejeno (3. 12., tretji del): kosi do 8000 indeksov

- En mesh čez cel kvadrat je risal tudi dele zunaj pogleda: katu 1070 k, harju 1042 k, rastro
  1054 k oglišč (`perf.test.mjs` rdeč). Zdaj se kvadrat po vrstnem redu proge razreže na kose
  do 8000 indeksov; `markOne(M, scene, 0)` riše samo vidni odsek tudi pri manjših kosih.
- Preizkušeno: (b) brez dolgih trakov (polmer 40 m) skoraj ne združi ničesar (brez dobička);
  kvadrat 300 m ≈ 600 m; 12000 in 16000 indeksov: rastro 894 k / 923 k (čez mejo 849 k);
  8000 brez odseka za majhne kose: rastro 896 k. Izbrano 600 m, 8000, odsek za vse.
- `perf.test.mjs` (7 prog) zelen; klici / oglišča k, povprečje (največ):

| proga | prej | potem | klici |
|---|---|---|---|
| jezero | 173 / 448 (581) | 164 / 434 (553) | −5 % |
| rbring | 214 / 378 (466) | 200 / 361 (453) | −7 % |
| spa | 187 / 499 (618) | 169 / 469 (567) | −10 % |
| nring | 175 / 387 (428) | 173 / 378 (417) | −1 % |
| katu | 167 / 560 (747) | 156 / 603 (768) | −7 % |
| harju | 192 / 564 (825) | 158 / 521 (758) | −18 % |
| rastro | 215 / 629 (754) | 197 / 685 (831) | −8 % |

- Slika: rbring 1 od 3 okvirjev 1 piksel za 1–2 ravni barve (≈0,0003 %, prekrivajoči se zeleni
  ploskvi v enem kosu); nring okvirji nestabilni že brez spoja (animacija), primerjava neveljavna.

## Naprej (možnosti)

- Avti so na gostih progah ~55 % klicev (rbring 124 od ~228): tekmeci bližnje ravni
  (karoserija, rep, leče, nalepka) v manj meshov, po #1319 (`cbSync`), da ne podvajamo.

## Popravek (23. 12.): caracoles in rastro s kvadratom 200 m

- Serpentine se vračajo ob sebi, zato je kos čez 600 m držal dele zunaj pogleda: caracoles 644 k (meja 633 k), rastro 886 k (meja 879 k).
- Samo ti dve progi imata zdaj kvadrat 200 m (`BY` v `js/telefon-spoj.js`), druge ostanejo pri 600 m. Klici / oglišča k, povprečje (največ):

| proga | brez združevanja | 600 m | 200 m |
|---|---|---|---|
| caracoles | 180 (230) / 381 (557) | 162 (195) / 461 (644) | 160 (198) / 398 (570) |
| rastro | 215 (269) / 647 (781) | 200 (247) / 724 (886) | 197 (244) / 674 (827) |

## Popravek (29. 12.): zima na razdeljenih celicah

- Letni čas (`seasonWorld` v `js/render.js`) je pobarval samo združene kopije. Ko se je celica razdelila, so se vrnile mreže v poletnih
  barvah in ostale takšne do nove dirke.
- Zdaj se pobarvajo mreže, iz katerih je celica, celica pa barve prevzame od njih (`spoj.paint`). Kar je bilo v celico zapisano po
  združitvi (`aPc`, rob ceste), se ob delitvi vrne v njene mreže (`back`). Slika je združena in razdeljena enaka, 0 točk razlike.
- Prizadete izbrane proge (79 preštetih, zima, en obhod in noč): killar 110 od 212 celic, tapini 9 od 23, montreal 1 od 196.
- Test: `tests/browser/zima-nizka-spoj.test.mjs`.

## Popravek (31. 12.): barve, ki jih svet zapiše sam

- Isuna: svet pozimi sam posivi sneg na makadamu (`dust` v `js/world-isuna-faza3.js`), v združene celice pa to ni prišlo: 8 od 36 celic je
  imelo ob cesti turkizen pas. Zdaj po posivitvi kliče `spoj.paint` teh celic.
- Montréal: letni čas je pobarval samo tisto obliko betonskega zidu, ki je bila tedaj prikazana; druga (daleč/blizu) je ostala v prejšnjih
  barvah. Svet zdaj obe obliki našteje v `world.seasonGeos`, `seasonWorld` pobarva obe. Klicev risanja in oglišč ni nič več.
- Test: `tests/browser/zima-nizka-izven-spoja.test.mjs`.

## Popravek (1. 1.): zelena drevesa za 60 m na začetku zimske dirke

- Kotor, Trebević in Sosnova: drevesa za 60 m rišejo svojo lažjo obliko (`treeLod` v `js/world-prelaz.js`), letni čas pa je pobarval samo
  tisto obliko, ki je bila tedaj prikazana. Ob začetku dirke je to povsod polna oblika, zato so bila oddaljena drevesa pozimi poletno zelena.
- `treeLod` zdaj obe obliki našteje v `world.seasonGeos`, kot Montréalovi zidovi. Klicev risanja, oglišč in senčilnikov ni nič več.
- Test: `tests/browser/zima-nizka-izven-spoja.test.mjs` (Trebević) in `tests/lod-dreves.test.js`.
