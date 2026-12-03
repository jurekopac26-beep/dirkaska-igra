# Telefon: brez zatikanja ob prvem pojavu med dirko

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): ali se sličica zatakne, ko se prvič pojavi dež, mokra cesta, iskre, odpadli deli, luči ali prvi tekmec.
2. Senčilnike in teksture, ki se pojavijo šele med dirko, pripravi vnaprej (npr. `renderer.compile` ali `compileAsync` med nalaganjem), prvo dekodiranje zvoka pred startom. Videz in zvok ostaneta enaka.
3. Ne posega v: razdelitev gradnje sveta ob startu (#1422), število delcev (`telefon/delci`), zvočne zanke (`telefon/zvok`), pripravo risanja (#1400). Start dirke se ne sme opazno podaljšati.
4. Če je pridobitev majhna (brez opaznega zatikanja ob prvem pojavu), ustavi in to zapiši v predajo.
5. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.
