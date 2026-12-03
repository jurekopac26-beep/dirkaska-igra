# Telefon: manj smeti v pomnilniku med vožnjo

O-3-14 (Matej): partyslo vodi optimizacijo igre, da se proge na telefonu ne zatikajo (`tests/golden/perf.json`).

## Načrt

1. Najprej izmeri na telefonskem profilu (`tools/zatikanje-start.mjs`, CPU upočasnitev v Playwright): najdaljše sličice in premori čistilca pomnilnika (GC) v profilu Chrome.
2. Glavna zanka, tekmeci (AI), promet in kamera: novi objekti, polja in vektorji vsako sličico zamenjani z vnaprej ustvarjenimi (ponovna uporaba). Obnašanje igre mora ostati enako (zlati testi brez razlike).
3. Ne posega v: pripravo risanja in matrike (#1400), zvok (`telefon/zvok`), HUD (`telefon/hud`), delce (`telefon/delci`), gradnjo sveta ob startu (#1422).
4. Če je pridobitev majhna (manj kot ~5 % časa sličice ali brez manj zatikanja), ustavi in to zapiši v predajo.
5. Meritev zdaj in potem v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev.

## Izid meritve (3. 12. 2026): ustavljeno, pridobitev premajhna

Telefonski profil (`tools/zatikanje-start.mjs`, 844×390, CPU ×4, 22 avtov, 8 s = 480 sličic; Chrome profil, sled GC in vzorčenje dodeljevanja HeapProfiler):

- Spa: JS sličice 33,2 / p95 51,9 / max 73,4 ms; GC 103 malih (povp. 3,7, max 8 ms) + 1 velik. Pembrey: 31,9 / 54,6 / 76,3 ms; 98 malih (3,1 ms) + 3 veliki.
- Vsi premori GC znotraj sličic: **2,8–2,9 % časa sličice** (0,8–0,9 ms od ~30 ms), že vse skupaj pod mejo 5 %.
- Smeti ~640 KB/sličico: fizika avtov `stepCS` 13 %, `_qMain` 7 %, risanje (three, render.js) ~33 %, zvok ~9 %. V obsegu teme (glavna zanka, AI, promet, kamera) le ~17–25 % → najboljši primer ~0,2 ms/sličico (**~0,7 %**).
- Zatikanje: najdaljše sličice so risanje (43–59 ms) in vrhovi simulacije (do 48 ms), ne GC. Največji premor je velik GC v **1. sličici po zelenem** (97–134 ms): ostanek gradnje sveta ob startu (#1422), ne smeti med vožnjo; drugi veliki GC sredi vožnje 22–24 ms.

Zato brez sprememb kode. Če kdaj: največ smeti ustvarja fizika (`stepCS`, ni v obsegu, fizika se ne spreminja) in priprava risanja (#1400); velik GC na startu sodi k #1422.
