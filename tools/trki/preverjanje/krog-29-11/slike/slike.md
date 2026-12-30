# Slika zdaj in potem (29. 11.): fizika-5, razlet kupa ob počasnem dotiku

Slika ni v repozitoriju (javen je); je na strani Odločitve na kartici `trki-608-ok-29-11`. Zajame in sestavi jo `../../krog-28-11/slike/zajem.mjs` (prizor `kup`, ukaz v glavi datoteke); številke obeh zajemov sta `kup-pred.json` in `kup-po.json` (zapis `prizor.json`, s kosi v vsakem trenutku: vrsta, m naprej, m vstran, m/s). Kamera je kamera za avtom; trak je izrez istega pogleda v večji ločljivosti.

| trak | drevo | zajem | sestavi |
|---|---|---|---|
| kup · zdaj | `31f12e4` (pred popravkom `f283eed`) | `kup --proga medvode --kmh 5 --pogled 1920x888 --casi -0.5,0.2,0.6,1.2,2.5,4` | `--casi -0.5,0.2,0.6,4 --izrez 0.38,0.40,0.64,0.74` |
| kup · potem | glava veje (`e3cb0e8`) | isto | isto |

## fizika-5: razlet kupa plača trk (`kup-pred.json`, `kup-po.json`)

Medvode (zamrznjena proga: samo slikana), način Realistična: avto `rally` stoji 5 m pred prvim od petih otočnih znakov (tabla na drogu na treh gumijastih podstavkih, skupaj 126 kg), pelje naravnost s hitrostjo hoje, se znaka dotakne s 5,2 km/h in nato zavira. Čas teče od koraka dotika.

| | hitrost kosov vstran ob dotiku | najdlje vstran | 0,2 s | 0,6 s | 4 s |
|---|---|---|---|---|---|
| zdaj (`31f12e4`) | 2,74–4,98 m/s | 2,47 m | 1,09 m, najhitrejši 4,89 m/s | 2,32 m | 2,41 m, vse leži (že pri 2,5 s) |
| potem (veja) | 0,74–1,56 m/s | 0,89 m | 0,46 m, najhitrejši 1,73 m/s | 0,82 m | 0,85 m, vse leži |

- **Avto je v obeh drevesih isti:** dotik v koraku 210 s 5,23 km/h, takoj po dotiku 4,92 km/h, škoda 0; njegova hitrost je v vseh šestih trenutkih zajema enaka do zadnje decimalke. Popravek spremeni samo razlet kosov.
- **Kje kosi obležijo** (m naprej, m vstran od mesta znaka): zdaj podstavki (0,15, −0,45), (0,17, 1,03), (0,44, −2,41), tabla (0,09, 1,96); potem podstavki (0,16, −0,26), (0,04, 0,35), (0,79, −0,85), tabla (1,06, 0,07).
- **Tabla z drogom** stoji na podstavkih (težišče 1,5 m nad tlemi), zato po dotiku pade in se prevrne. V stanju potem je pri 0,6 s najhitrejši kos prav ona (2,37 m/s po tleh; ob dotiku 1,27 m/s) in pri 2,5 s se še prevrača (0,94 m/s), pri 4 s leži. Avto je po dotiku ne potiska (njegova hitrost je v obeh drevesih enaka).
- **Kaj v računu energije ni:** `f283eed` omeji gibanje kosov po tleh. Vrtenje kosov ob razpadu kupa (naključno; po `Race.breakProp` največ 36,9 J na podstavek in 39,6 J na tablo) in poskok (tabla 1,2 m/s navzgor, 4,5 J) sta enaka kot prej in ju račun ne šteje; tudi preverjanje v `tests/trki.test.js` (»a stack that a slow car touches«) sešteva samo hitrosti po tleh.
