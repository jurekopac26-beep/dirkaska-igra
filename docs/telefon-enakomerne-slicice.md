# Telefon: enakomerne sličice (brez nihanja in pregrevanja)

O-3-3 (Matej): »Proge brez zatikanja na telefonu«. O-3-14: partyslo vodi optimizacijo igre.

## Načrt

1. Izmeri na telefonskem profilu (Playwright, CPU upočasnitev; `tools/zatikanje-start.mjs`, števec `?fps`): povprečje, najpočasnejša sličica in nihanje časa sličice na Jezeru in Toskani, pri 60 Hz in pri simuliranih 120 Hz.
2. Na zaslonih nad 60 Hz (90, 120 Hz) riši največ 60 sličic na sekundo (preskoči `requestAnimationFrame`, ki pride prezgodaj). Manj dela na sličico pomeni manj gretja, telefon pa manj zniža takt. Fizika ima stalen korak (`STEP = 1 / 120` v `js/game.js`), zato ostane enaka.
3. Enakomernih 30 sličic na šibkem telefonu (namesto 40–55 z nihanjem) samo izmeri in predlagaj v predaji kot vprašanje z 2–3 možnostmi. Brez nove možnosti v meniju, dokler Matej ne odloči.
4. Uskladi se s samodejno kakovostjo (#1397, `adaptive()` v `js/game.js`): ta meri čas sličice in ne sme omejitve brati kot počasnost.
5. Če je pridobitev majhna, ustavi in to zapiši v predajo. Meritev zdaj in potem gre v predajo (številke, brez slik v repoju).

Brez sprememb fizike vožnje, zamrznjenih prog, kamer in gledalcev. Ne posega v: zvok (#1415), delce (#1417), HUD (#1416), LOD (#1420), start dirke (#1422).
