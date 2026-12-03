# Telefon: brez zatikanja ob prvem pojavu med dirko

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): ali se sličica zatakne, ko se prvič pojavi dež, mokra cesta, iskre, odpadli deli, luči ali prvi tekmec.
2. Senčilnike in teksture, ki se pojavijo šele med dirko, pripravi vnaprej (npr. `renderer.compile` ali `compileAsync` med nalaganjem), prvo dekodiranje zvoka pred startom. Videz in zvok ostaneta enaka.
3. Ne posega v: razdelitev gradnje sveta ob startu (#1422), število delcev (`telefon/delci`), zvočne zanke (`telefon/zvok`), pripravo risanja (#1400). Start dirke se ne sme opazno podaljšati.
4. Če je pridobitev majhna (brez opaznega zatikanja ob prvem pojavu), ustavi in to zapiši v predajo.
5. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.

## Rezultat (3. 12.): ustavljeno, zatikanja ob prvem pojavu ni

Meritev `node tools/prvi-pojav.mjs` (telefon 844×390, CPU 4×, 22 avtov; Spa, Pembrey, Koli pozimi): zavorne luči, iskre, odpadli deli, dež ali sneg z mokro cesto in tekmeci ob prvem pojavu **0 novih programov, 0 tekstur**, sličica enaka kot ob drugem pojavu (Spa 24–40 ms, Pembrey 22–52 ms, Koli 10–26 ms; mediana 26 / 25 / 18 ms). Obstoječi `Render.precompile` jih že pripravi. Edini nov program: prehod dan → noč v vzdržljivostni dirki (`setTodK`): 2–3 programi, a prevajanje le 1–3 ms od 64–133 ms; preostanek je gradnja reflektorjev (gradnja sveta, #1422), ne senčilniki. Zvok se sintetizira, dekodiranja med dirko ni. Kode igre ne spreminjam.
