# Telefon: manj smeti v pomnilniku med vožnjo

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): najdaljše sličice in premori čistilca pomnilnika (GC) v profilu Chrome.
2. Glavna zanka, tekmeci (AI), promet in kamera: novi objekti, polja in vektorji vsako sličico zamenjani z vnaprej ustvarjenimi (ponovna uporaba). Obnašanje igre mora ostati enako (zlati testi brez razlike).
3. Ne posega v: pripravo risanja in matrike (#1400), zvok (`telefon/zvok`), HUD (`telefon/hud`), delce (`telefon/delci`), gradnjo sveta ob startu (#1422).
4. Če je pridobitev majhna (manj kot ~5 % časa sličice ali brez manj zatikanja), ustavi in to zapiši v predajo.
5. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.
