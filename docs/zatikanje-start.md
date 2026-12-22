# Zatikanje na startu (raziskava, 26. 11. 2026)

Lastnik: partyslo. Samo raziskava: meritve in predlogi, brez spremembe kode v igri. Orodje: `node tools/zatikanje-start.mjs`.

## Na kratko

- **Glavni vzrok ni število avtov, ampak risanje in lovljenje zamude.** Risanje (priprava scene in ukazi WebGL) stane 22–32 ms na sličico ne glede na število avtov. Zato manj tekmecev skoraj ne pomaga: že s 6 avti je povprečna sličica 31–38 ms (cilj 16,7 ms).
- **Ko je sličica počasna, igra v naslednji naredi več korakov fizike** (`game.js` `frame`, do 10 korakov). S 101 avtom to fiziko poveča z 12–14 na 39–40 ms, povprečna sličica naraste za 30–55 % (Spa 51 → 80 ms, p95 78 → 137 ms). To je začarani krog na startu.
- **Konice do 100–140 ms niso od avtov:** velik čistilni premor (GC) 35–106 ms po nalaganju proge, prva sličica po zelenem (zvok 28 ms in HUD 20 ms naenkrat) in konice risanja 50–110 ms.
- Trki (0,7 ms) in AI (1,3–1,8 ms) pri 101 avtu sta majhna. LOD na startu deluje (polno se računa ~27 od 101 avta), domneva »LOD na startu ne deluje« ne drži.
- Killarney: HUD 7,5 ms na sličico (drugje 1,7 ms), skoraj vse v `placeNote` (vsako sličico bere `offsetWidth`, kar sproži prisilni izračun postavitve strani).
- **29. 11.:** v dirki z več avti je bil poleg risanja drag tudi korak avta v brskalniku (avti različnih oblik za pogon JavaScripta); popravek, proračun lovljenja in meritve `main` → zdaj v razdelku »29. 11.« spodaj (dirka z 22 avti na dušenem telefonu 75–78 % → 94–98 % hitrosti; proračun lovljenja in skupni takt oddaljenih avtov pred `main` čakata na uporabnikov »ok«, vprašanje `odziv-dirka-2911`).

## Metoda

- Chromium v vsebniku, programski WebGL (SwiftShader), CPU upočasnjen 4× (kot srednji telefon), zaslon 844×390, `quality: normal`, `detail: low`, sence vklopljene, kamera `chase`, zvok vklopljen, seme 12345.
- Dirka od začetka skozi luči, nato 5 s (300 sličic) po zelenem. Sličice si sledijo kot v `game.js` `frame`: koraki fizike (`sim`), `Sfx.update`, `Render.frame`, HUD. Lastna zanka igre (rAF) je ustavljena, da so v profilu samo merjene sličice.
- **osnova**: 2 koraka na sličico (60 sl./s). **dohit**: koraki po času prejšnje sličice, do 10 (kot v igri). **dohit4**: enako, do 4 (predlog 1). **sence**: sonce brez senc. **delci**: `Render.frame` z `noFx`.
- Razčlenitev po skupinah iz profila CDP (vzorec 200 µs, lastni čas funkcij), GC iz sledi (MinorGC, MajorGC), klici risanja in oglišča prešteti na `gl.draw*`.
- Absolutni časi so večji kot na pravem telefonu (programski WebGL riše na CPU), razmerja med deli in prehodi pa veljajo.

## Meritve (ms na sličico, prvih 5 s po zelenem, CPU 4×)

JS = celotna sličica (povprečje / p95 / najdaljša). Fizika = vsi koraki (fizika, AI, trki skupaj). Polno = avtov, ki se računajo vsak korak (LOD).

| Proga, avti | JS povp. / p95 / max | fizika (p95) | zvok | risanje (p95) | HUD | klici | oglišč | polno | GC (manjši; veliki) |
|---|---|---|---|---|---|---|---|---|---|
| Spa, 6 | 38,0 / 57,5 / 138,8 | 6,3 (11,8) | 2,7 | 27,3 (43,3) | 1,7 | 208 | 488 k | 6 | 50 × 3,4; **1 × 105,9** |
| Spa, 22 | 35,3 / 57,9 / 112,9 | 7,5 (14,5) | 2,4 | 23,6 (39,0) | 1,7 | 222 | 523 k | 22 | 8 × 4,9; **1 × 69,7** |
| Spa, 101 | 51,3 / 78,2 / 123,6 | 14,0 (23,9) | 2,9 | 31,5 (49,8) | 2,9 | 183 | 496 k | 26,7 | 14 × 6,1; 2 × 5,9 |
| Spa, 101, dohit | **79,9 / 136,5 / 178,1** | **40,2 (72,0)** | 3,1 | 33,0 (53,1) | 3,6 | 198 | 455 k | 28,8 | 24 × 5,7; 2 × 9,4 |
| Spa, 101, sence | 48,8 / 78,4 / 153,3 | 13,6 | 2,8 | 29,3 | 3,2 | 147 | 388 k | 26,7 | 13 × 6,2; 2 × 12,0 |
| Spa, 101, delci | 49,4 / 85,4 / 142,9 | 13,8 | 3,0 | 29,8 | 2,8 | 182 | 487 k | 26,7 | 12 × 5,5; 2 × 11,5 |
| Killarney, 6 | 36,4 / 57,3 / 111,6 | 4,1 (8,6) | 2,6 | 22,1 (35,1) | **7,6** | 167 | 389 k | 6 | 6 × 5,1; 2 × 7,8 |
| Killarney, 22 | 39,4 / 62,8 / 90,6 | 6,3 (13,6) | 2,6 | 23,1 (36,4) | **7,4** | 167 | 394 k | 22 | 9 × 5,6; 2 × 6,5 |
| Killarney, 61 (največ) | 41,2 / 73,9 / 113,9 | 5,9 (12,4) | 2,5 | 25,1 (43,2) | **7,8** | 178 | 416 k | 13,2 | 9 × 5,2; 2 × 6,5 |
| Killarney, 61, dohit | 47,4 / 81,8 / 123,6 | 11,2 (26,7) | 2,4 | 25,6 (41,8) | 8,2 | 171 | 419 k | 12,9 | 13 × 5,7; 2 × 9,4 |
| Killarney, 61, sence | 38,3 / 59,5 / 81,0 | 6,4 | 2,4 | 22,1 | 7,4 | 139 | 373 k | 13,2 | 9 × 5,3; 2 × 5,8 |
| Killarney, 61, delci | 39,5 / 59,8 / 91,9 | 5,8 | 2,5 | 23,7 | 7,5 | 177 | 395 k | 13,2 | 8 × 6,8; 2 × 5,4 |
| Pembrey, 6 | 31,3 / 53,8 / 94,3 | 5,1 (9,8) | 1,9 | 22,7 (39,6) | 1,6 | 224 | 734 k | 6 | 4 × 5,7 |
| Pembrey, 22 | 34,7 / 58,2 / 107,7 | 7,7 (14,8) | 1,6 | 23,6 (38,9) | 1,7 | 241 | 760 k | 22 | 7 × 4,8; **1 × 35,2** |
| Pembrey, 101 | 43,2 / 67,5 / 140,5 | 11,7 (21,0) | 2,1 | 26,9 (44,4) | 2,5 | 206 | 733 k | 27,2 | 11 × 5,7; 2 × 5,1 |
| Pembrey, 101, dohit | **72,5 / 120,7 / 172,8** | **39,4 (75,8)** | 2,4 | 25,7 (40,7) | 4,9 | 201 | 629 k | 33,1 | 25 × 4,9; 2 × 7,7 |
| Pembrey, 101, sence | 39,3 / 60,7 / 92,4 | 11,6 | 1,8 | 23,5 | 2,4 | 153 | 533 k | 27,2 | 11 × 4,6; 2 × 10,9 |
| Pembrey, 101, delci | 39,7 / 61,0 / 93,2 | 11,1 | 1,8 | 24,6 | 2,3 | 205 | 708 k | 27,1 | 11 × 5,1; 2 × 10,2 |

**Predlog 1 izmerjen** (drugi zagon, prehod `dohit4`: koraki po času prejšnje sličice, največ 4):

| Proga, avti | prehod | JS povp. / p95 / max | fizika (p95) | risanje | HUD | korakov na sl. |
|---|---|---|---|---|---|---|
| Spa, 101 | osnova (ponovitev) | 46,2 / 74,3 / 118,5 | 12,1 (21,8) | 28,7 | 2,8 | 2 |
| Spa, 101 | dohit (meja 10, kot zdaj) | 79,9 / 136,5 / 178,1 | 40,2 (72,0) | 33,0 | 3,6 | 8,4 |
| Spa, 101 | **dohit4** (meja 4) | **56,6 / 86,8 / 151,7** | 20,1 (34,2) | 28,7 | 4,8 | 4,0 |
| Pembrey, 101 | osnova (ponovitev) | 39,2 / 61,0 / 113,8 | 11,0 (17,8) | 24,4 | 2,1 | 2 |
| Pembrey, 101 | dohit (meja 10, kot zdaj) | 72,5 / 120,7 / 172,8 | 39,4 (75,8) | 25,7 | 4,9 | 7,9 |
| Pembrey, 101 | **dohit4** (meja 4) | **54,8 / 82,4 / 135,6** | 22,3 (39,8) | 25,9 | 4,4 | 4,0 |

Ponovitev iste meritve se razlikuje do ~10 % (Spa 101 osnova: 51,3 in 46,2 ms).

Vsi klici risanja (do 262) in oglišča (do 760 k) so pod mejo `tests/golden/perf.json` (~300, ~900 k).

### Profil pri največ avtih (lastni čas, ms na sličico, osnova)

| Proga | fizika | AI | trki | three.js | risanje (render.js) | delci | zvok | igra (HUD) | GC |
|---|---|---|---|---|---|---|---|---|---|
| Spa, 101 | 9,5 | 1,8 | 0,7 | 17,0 | 7,8 | 1,1 | 2,8 | 3,1 | 0,4 |
| Spa, 101, dohit | 27,8 | 4,8 | 2,3 | 18,4 | 7,2 | 0,8 | 2,8 | 5,4 | 0,6 |
| Killarney, 61 | 3,6 | 0,9 | 0,2 | 13,6 | 4,5 | 0,6 | 2,4 | 7,8 | 0,2 |
| Pembrey, 101 | 8,1 | 1,3 | 0,7 | 14,3 | 6,0 | 0,8 | 2,0 | 2,6 | 0,3 |

Največ časa pri Spa 101: `updateCars` (render.js, 2,2 ms), množenje matrik in `updateMatrixWorld` v three.js (3,2 ms), koraki avtov `step`/`stepCS`/`_step` (4,3 ms), `query` (prostorsko iskanje sosedov, 1,1 ms). Killarney: `placeNote` (game.js, 4,8 ms), `update` (world.js, 2,0 ms).

### Najdaljše sličice (od kod konice)

- Spa 6: sličica 91 = 138,8 ms, od tega fizika 112,7 ms; v isti sličici je velik GC 105,9 ms (smeti nalaganja proge). Sličica 0 po zelenem = 106,5 ms: zvok 27,9, HUD 20,4, risanje 46,1.
- Spa 22: sličica 259 = 112,9 ms, od tega risanje 101,7 ms. Spa 101: konice risanja do 96,6 ms, fizike do 47 ms.
- Killarney: konice HUD do 24 ms (`placeNote`). Pembrey 22: velik GC 35,2 ms.
- **Novi senčilniki med dirko** (beleženje `renderer.info.programs`, drugi zagon): na Spa se v prvih 5 s po zelenem prevede **6 novih programov** v 5 sličicah; 3 od 6 najdaljših sličic (103–152 ms, risanje 85–114 ms) imajo nov program. Pembrey: 1 nov program. Ob nalaganju proge `Render.precompile()` (game.js `ensureTrack`) prevede samo svet, avti in učinki (dim, iskre, sledi) pridejo pozneje.
- **Nove geometrije**: 74–165 v 5 s (sledi gum, delci), kar daje smeti za GC. Pembrey (drugi zagon): 4 veliki GC, povprečno 31 ms, največ 67 ms (sličica 42: fizika 82 ms).

## Predlogi

| # | Predlog | Prihranek (izmerjeno ali ocena) | Kaj pridobimo | Kaj izgubimo | Fizika vožnje |
|---|---|---|---|---|---|
| 1 | **Manj korakov lovljenja na sličico** (sam igralec: meja 10 → 4; na spletu ostane 64) | **Izmerjeno**: Spa 101 povp. 79,9 → 56,6 ms (−23), p95 136,5 → 86,8 (−50); Pembrey 101 povp. 72,5 → 54,8 (−18), p95 120,7 → 82,4 (−38) | Ni več začaranega kroga: počasna sličica ne pomeni še počasnejše naslednje | Do 30 sl./s se nič ne spremeni (4 koraki = 1/30 s). Pod 30 sl./s gre dirka počasneje od ure: pri tej meritvi ~0,6× namesto ~0,9×. Igra že zdaj tako dela pri meji 10, le pozneje | **Ne**: isti korak 1/120 s, isti model; časi krogov se merijo v času dirke |
| 2 | **Ogrevanje pred zelenim**: `Render.precompile()` še enkrat po postavitvi avtov (zdaj samo ob nalaganju proge, pred avti), med lučmi en skrit izris dimov, isker in dežja; čiščenje smeti (GC) med nalaganjem, ne po zelenem | Ocena: konice 100–150 ms (6 programov na Spa, 1 na Pembreyju, veliki GC 35–106 ms) na pod ~60 ms; povprečje ~1–2 ms | Brez konic 70–140 ms v prvih sekundah (prva sličica, GC, prvo prevajanje) | Luči trajajo enako; nalaganje proge lahko traja ~0,1 s dlje | Ne |
| 3 | **Prva sličica po zelenem razbremenjena**: zvoki starta in elementi HUD pripravljeni med lučmi | ~40 ms v prvi sličici (zvok 28 + HUD 20 → ~3 + ~2) | Brez sunka točno ob zelenem, ko so vsi avti skupaj | Nič opaznega | Ne |
| 4 | **HUD brez prisilne postavitve**: `placeNote` naj ključ preveri brez branja `offsetWidth` vsako sličico (samo ob spremembi razreda HUD ali zaslona) | ~5 ms na sličico na Killarneyju (HUD 7,5 → ~2,5), konice HUD do 24 ms | Killarney in proge z znaki ovinkov tečejo enako gladko kot Spa | Nič | Ne |
| 5 | **Sence na startu ugasnjene na počasni napravi** (samodejno, ko je sličica več kot 25 ms) | 2,3–3,4 ms, 36–53 klicev risanja manj | Manj dela pri risanju, kar je največji stalni strošek | Prve sekunde brez senc avtov na počasnih napravah | Ne |

Drugo: delci brez dima prihranijo 1,7–2,3 ms (manj od senc, izgubimo pa dim na startu). Ostrejši LOD za tekmece daleč za igralcem bi prihranil ~3–4 ms pri 101 avtu, vendar spremeni fiziko tekmecev (manj korakov), zato ni med predlogi.

## Priporočilo

**Predloge 1 + 2 + 3 + 4 izvesti skupaj** (nobeden ne spremeni fizike vožnje; v kodi so to `game.js` `frame`, `ensureTrack` ali začetek luči, `Render.precompile`, `placeNote`).

- 1 odpravi začarani krog (izmerjeno −18 do −23 ms povprečno, −38 do −50 ms p95 pri 101 avtu) in je največji prihranek.
- 2 in 3 odpravita konice v prvih sekundah, ki jih manj tekmecev ne odpravi (prevajanje senčilnikov, GC po nalaganju, prva sličica po zelenem).
- 4 je samo Killarney in proge z znaki ovinkov, ~5 ms na sličico.
- 5 (sence) samo, če po 1–4 še zatika: prihrani 2–3 ms, a vidno vzame sence.

Stalni strošek risanja (22–32 ms pri CPU 4×) ostane; to je tema grafike (#1069 in nadaljnje), ne starta.

## Izvedba (26. 11., veja `zatikanje/start`)

Odločitev uporabnika 26. 11. ob 11.10: DA, s pogojem (korak, sile in vožnja ostanejo enaki).

- **1 izvedeno**: `game.js` `frame`: sam igralec največ 4 koraki na sličico (prej 10), na spletu ostane 64. Korak ostaja 1/120 s; pod 30 sličicami na sekundo gre dirka počasneje od ure (kot prej pod 12).
- **2 izvedeno**: `Render.precompile(true)` v `newRace` po postavitvi avtov: senčilniki avtov in vse slike materialov gredo na grafično kartico pred uvodom, ne v prvih sličicah po zelenem.
- **3**: zvok in HUD se na `main` že zaženeta v `newRace` (pred lučmi, `Sfx.setRunning`). Prva sličica po zelenem: dohitevanje fizike (27–31 ms, s 4 koraki pol manj), `Render.frame` 20–22, prisilna postavitev HUD (`h-map`, ~20 ms), zvok starta 4–5 ms. Preostanek ni vreden tveganja v HUD.
- **4 ni izveden** (`placeNote`, Killarney): ni del te odločitve.


### Meritve ZDAJ/POTEM

`node tools/zatikanje-start.mjs --zanka --proge=spa,pembrey --naprava=telefon,racunalnik --ponovi=2` (ZDAJ: `main`, `GAME_ROOT`; POTEM: ta veja). 22 avtov, prvih 5 s po zelenem po uri, ms na sličico (JS z umetno uro, kot zgoraj). Povprečje in prva sličica: povprečje dveh zagonov; najdaljša: največja od dveh.

| Naprava, proga | povp. ZDAJ → POTEM | prva po zelenem | najdaljša | najdaljša med uvodom in lučmi | čas dirke v 5 s |
|---|---|---|---|---|---|
| telefon (CPU 4×), Spa | 43,3 → 42,0 | 94,9 → 82,8 | 135,4 → 102,5 | 786 → 732 | 4,9 → 3,8 s |
| telefon (CPU 4×), Pembrey | 47,4 → 31,5 | 116,6 → 64,4 | 146,8 → 179,8 | 1370 → 654 | 4,9 → 4,4 s |
| računalnik, Spa | 7,4 → 7,5 | 22,7 → 19,4 | 60,9 → 44,7 | 602 → 586 | 5,0 → 5,0 s |
| računalnik, Pembrey | 7,1 → 6,5 | 17,4 → 19,0 | 32,3 → 25,7 | 707 → 496 | 5,0 → 5,0 s |

- Telefon: prva sličica po zelenem krajša (−12 do −52 ms), največ korakov na sličico 10 → 4. Pembrey povprečje −16 ms (ni več začaranega kroga). Spa povprečje skoraj enako: risanje ostane (22–32 ms).
- Pembrey POTEM 179,8 ms: ena sličica v enem zagonu (drugi zagon 61,2 ms), verjetno GC; GC ostaja (predlog 2 ga samo premakne v nalaganje).
- Čas dirke 3,8–4,4 s v 5 s na telefonu: pod 30 sličicami na sekundo gre dirka počasneje od ure (posledica meje 4, odločitev). Računalnik: brez spremembe, 60 sličic na sekundo.
- Uvod in luči: najdaljša sličica (prva sličica uvoda, prevajanje in nalaganje slik) na Pembreyju 1370 → 654 ms, drugje −16 do −211 ms.

## 27. 11.: meja korakov v gneči z LOD (#1180)

Z LOD (#1176) gre v korak fizike okoli 66 avtov namesto 101, zato je meja 4 izmerjena znova: Spa, 101 avto, start z mesta 50, telefon 844×390, procesor 4× počasnejši, 20 s, dva kroga izmenično (`tools/gneca-slicica.mjs`, `--lod='{"fs":N}'`).

| največ korakov na sličico | sličica (ms) | p95 (ms) | najdaljša (ms) | hitrost dirke |
|---|---|---|---|---|
| 4 (kot od 26. 11.) | 48,8 | 77,6 | 132–192 | 68 % |
| 6 | 57,9 | 99,3 | 136–166 | 79 % |
| 10 | 69,7 | 122,7 | 192–223 | 90 % |

- Več korakov dirko približa pravemu času, a podaljša vsako sličico (10 korakov: povprečje +21 ms, p95 +45 ms). Tudi z 10 koraki dirka ne drži ure: na startu je skoraj vse polje ob drugem avtu, zato gre v korak skoraj vseh 101 avtov.
- **Ostane 4** (odločitev 26. 11.). Izbira 4, 6 ali 10 je vprašanje `gneca-1180-koraki` na strani Odločitve; za poskus na telefonu `?proga=spa&nacin=dirka&tekmeci=99&koraki=6` (4–10, `Core.LOD.fs` za obisk, velja samo v zelo velikem polju). Uporabnik je 29. 11. odgovoril: ostane 4. Istega dne je na veji ob meji 4 dodan proračun lovljenja (do 8 korakov, dodatni samo, če fizika sličice z njim ostane v 16 ms; razdelek »29. 11.« spodaj; pred `main` čaka na uporabnikov »ok«, vprašanje `odziv-dirka-2911`).
- Najdaljša sličica je ena sama sličica v 20 s (isto stanje med zagoni 115–192 ms); za primerjavo je zanesljivejši p95.
- Isti PR brez spremembe meje: ura in hitrost na zaslonu ne sprožata več preračuna postavitve strani (4,5 → 1,5 ms na sličico), iskanje vzorcev proge je hitrejše (korak 4,7 → 4,3 ms, sled bit-za-bit enaka); sličica v gneči 50,9 → 48,8 ms, sam 19,7 → 20,1 ms (šum meritve ±5 %).

## 28. 11.: kam gre čas sličice v gneči in kaj ne pomaga (#1180)

Ista meritev (Spa, 101 avto z mreže, igralec 50., telefon 844×390, procesor 4× počasnejši); profil sličice v gneči proti enemu avtu na isti progi (`tools/gneca-slicica.mjs --surovo=pot.cpuprofile`):

| del sličice (ms) | gneča | sam | razlika |
|---|---|---|---|
| fizika (gneča: 4 koraki × 4,4 ms) | 17,4 | 0,7 | +16,7 |
| risanje | 24,8 | 11,9 | +12,9 |
| prikaz podatkov, zvok, drugo | 8,1 | 3,1 | +5,0 |
| delo skupaj | 50,3 | 15,7 | +34,6 |
| razmik sličic (najmanj 16,7 ms, zaslon 60 Hz) | 50,3 | 18,2 | +32,1 |

- V razliki risanja: izris three.js (klici risanja, sprehod prizora, sence) ≈ +7 ms, priprava avtov (`updateCars`) ≈ +4,5 ms, drugo ≈ +1,4 ms; v vrstici pod njo prikaz podatkov ≈ +2 ms, zvok ≈ +1,4 ms (od tega ≈ 0,7 ms priprava zvočnih valov na začetku dirke, `prepRun`: enako skupno delo kot pri enem avtu, razdeljeno na manj sličic). V prizoru je 5–43 avtov, 58–96 od 101 jih `carCull` izloči; oddaljen avto v pogledu stane 3 klice risanja (≈ 0,09 ms). Klici v prosti meritvi (prvih ≈ 15 s dirke) največ 298–301, oglišča do 685 tisoč; zastoj v prvem ovinku pride pozneje (≈ 20.–27. s dirke) in ima v vzorčenju stalnega testa `spa101` (`tests/browser/perf.test.mjs`) do 306 klicev, enako na osnovi #1176.
- Korak fizike 101 avta po funkcijah (profil v node, `tools/gneca-korak.js`; v koraku je povprečno 66 od 101 avtov): korak avta (`Car.step`) 41 %, vodenje tekmecev (`aiControl`) 19 %, trki med avti (`_pairs`, `pair`) 9 %, trki z zidom (`wallCollide`) 7 %, `_tow` 4 %, lastno delo koraka dirke 10 %. Prihranek, ki se pozna, je zato samo v manj avtih na korak ali v cenejšem koraku oddaljenega tekmeca.
- Narejeno (na sliki se ne pozna): avtom zunaj pogleda se nagib karoserije in zasuk koles nastavita šele ob vrnitvi v prizor (`carPose` v `js/render.js`): ≈ 0,25 ms na sličico (`updateCars` 9,5 → 8,7 % sličice).
- Izmerjeno in zavrnjeno, ne ponavljaj: nižji skupni takt za avte ob drugem avtu brez polnega takta za avte, ki se dotikajo (polje se upočasni in zastane; s polnim taktom za dotikajoče se avte deluje: 29. 11. spodaj); redkejše posodabljanje oddaljenih vidnih avtov pri risanju (≈ 0,5 ms, vidno); slog pik na zemljevidu (≈ 0,05 ms, v šumu meritve); krajše držanje pravila »ob drugem avtu« (`LOD.nrT`: ≈ 9 % manj avtov na korak, opuščeno).
- Ocenjeno iz profila in opuščeno: vodenje oddaljenih tekmecev v nižjem taktu (≈ 1 ms, tveganje zastoja), vreme enkrat na sličico (≤ 0,3 ms), izpuščanje matrik skritih delov oddaljenih avtov (≈ 0,3–0,5 ms, poseg v veliko kode). Učinki in poškodbe izločenih avtov namenoma tečejo naprej, da dirka s semenom in slika ostaneta enaki.
- Meritev niha z vsem strojem: ista koda 36,5–50,3 ms na sličico, korak fizike 3,5–4,4 ms. Razlika nekaj ms med zagonoma zato ne pove nič; majhne prijeme primerjaj po deležih funkcij v profilu, sličico pa deli z nedotaknjenim korakom fizike.
- Sklep: majhni prijemi so izčrpani. Dirka teče s polno hitrostjo šele pri sličici pod 33,3 ms (4 koraki po 8,33 ms). Ocene iz profila za večje spremembe (vprašanje `gneca-1180-zgradba` na strani Odločitve): oddaljeni tekmeci na preprostejšem modelu, fizika ≈ 17 → ≈ 6 ms na sličico; prave sence samo bližnjim avtom in pege v enem klicu ≈ −1,6 ms (vse polje brez pravih senc ≈ −3,4 ms).

## 29. 11.: odziv avta v dirki z več avti proti vožnji na čas

Pritožba: v dirki z več avti se avto ne odziva tako kot v vožnji na čas. Model igralčevega avta je v vseh načinih isti; razlika je v zanki igre: korak fizike je stalen (1/120 s) in sličica jih nadoknadi največ 4 (odločitev 26. 11.), zato dirka pri sličici nad 33,3 ms teče počasneje od ure in se vse, tudi volan in zavora, zgodi kasneje. Meritev kot 27. 11. (Spa, telefon 844×390, procesor 4× počasnejši, `tools/gneca-slicica.mjs`), ena serija zaporedoma na mirnem stroju: `main` (c913f90b, prek `GAME_ROOT`) proti tej veji (`main`, #1180 in to delo), po dva ali trije zagoni (sam in razčlenitev: po en zagon). Hitrost dirke = čas dirke proti uri. Pravilo proračuna lovljenja je bilo isti dan spremenjeno (spodaj), zato so vrednosti »zdaj« ter proračuna 16 in 24 ms iz druge serije poldrugo uro kasneje na istem stroju (po dva zagona; 24 ms: po en); `main`, veja #1180, »brez proračuna« in prvo pravilo so iz prve.

| Spa, dušen telefon: `main` → zdaj | sličica (ms) | korak fizike (ms) | risanje (ms) | hitrost dirke |
|---|---|---|---|---|
| dirka z 22 avti s semaforja, prvih 30 s | 39,4–42,0 → 30,6–37,4 | 2,78–3,00 → 1,60–1,78 | 22,9–24,0 → 19,9–24,2 | 75–78 % → 94–98 % |
| 101 avto, start kot v igri (leteči, igralec zadnji), prvih 30 s | 50,0–55,5 → 41,5–45,0 | 4,27–4,87 → 2,60–2,62 | 24,8–27,0 → 22,9–25,8 | 60–66 % → 83–87 % |
| 101 avto s semaforja, igralec 50., prvih 20 s | 71,0–72,7 → 45,6–47,1 | 7,55–7,79 → 3,50–3,64 | 29,0–29,1 → 23,5–24,4 | 46–47 % → 75–78 % |
| sam na progi, prvih 20 s | 25,4 → 19,9–20,9 | 0,44 → 0,27–0,28 | 18,7 → 15,1–16,0 | 94 % → 99–100 % |

Razčlenitev po stanjih kode (sličica ms / korak fizike ms / hitrost dirke):

| stanje kode | 22 avtov, 30 s | 101 avto, leteči start, 30 s | 101 avto s semaforja, 20 s |
|---|---|---|---|
| `main` | 39,4–42,0 / 2,78–3,00 / 75–78 % | 50,0–55,5 / 4,27–4,87 / 60–66 % | 71,0–72,7 / 7,55–7,79 / 46–47 % |
| veja #1180 pred tem delom | 39,3 / 2,68 / 78 % | 52,9 / 4,88 / 63 % | 59,4 / 6,25 / 56 % |
| zdaj brez proračuna lovljenja (`&proracun=0`) | 36,6 / 1,95 / 81 % | 42,9 / 2,78 / 74 % | 49,3–49,7 / 3,83–3,95 / 65–66 % |
| prvo pravilo proračuna, 16 ms (opuščeno; spodaj) | 33,8–37,1 / 1,58–1,75 / 98 % | 42,3–42,7 / 2,55–2,63 / 89–91 % | 53,1–55,1 / 3,90–4,24 / 68–71 % |
| zdaj, proračun 16 ms (privzeto) | 30,6–37,4 / 1,60–1,78 / 94–98 % | 41,5–45,0 / 2,60–2,62 / 83–87 % | 45,6–47,1 / 3,50–3,64 / 75–78 % |
| zdaj, proračun 24 ms (`&proracun=24`) | 36,2 / 1,76 / 99 % | 45,3 / 2,63 / 94 % | 54,5 / 3,85 / 77 % |

Prvih 5 s po zeleni luči z 22 avti (`tools/zatikanje-start.mjs --zanka`, telefon, po dva zagona, `main` → zdaj): Spa sličica 50,1–51,7 → 38,0–42,1 ms, čas dirke v 5 s 3,2–3,3 → 4,3–4,6 s; Pembrey 49,0–49,2 → 39,5–45,2 ms, 3,3–3,4 → 4,2–4,6 s; prva sličica po zelenem 99–109 → 61–111 ms (ena sama sličica, zagoni se razlikujejo).

- **Drag korak avta v brskalniku (na `main`).** Na `main` nov avto nastane s 133 ključi v 12 različnih vrstnih redih (po modelu in možnostih), druge mu igra doda kasneje, vsakemu po svoje. Pogon JavaScripta ima take avte za različne razrede, zato hitra koda fizike in vodenja tekmecev do njihovih podatkov dostopa po počasnejši splošni poti. Gola zanka na strani igre (brez dušenja, µs na korak enega avta po prvih 5 s dirke): `main` 13–31 glede na sestavo polja, zdaj 7–12 (prva dirka po nalaganju 13–17): približno 2-krat ceneje (po dirkah 1,3–2,6-krat), pri 22 avtih enako kot pri 101. Zanke razveljavitev na `main` ni (`tools/razveljavitve.mjs`: največ 10 ponovitev na istem mestu); mehanizem je sklep iz odvisnosti cene od sestave polja, ni izsleden do posameznega dostopa.
- **Popravek: ena oblika avta.** Konstruktor `Car` (`js/core.js`) na začetku našteje vseh 142 pogojnih in kasnejših ključev (s 129 iz telesa skupaj 271); kasneje se avtu noben ključ ne doda in ne izbriše (`delete` → `undefined` v `js/game.js`). Vseh 101 avtov ima en skriti razred v node in v brskalniku. Obnašanje je do bita enako: 8 dirk v node (0, 21 in 100 tekmecev, semafor in leteči start, po 20 s) da enak razpršek stanja kot pred spremembo oblike; v brskalniku sta dirka z 22 avti in vožnja sam do bita enaki kot na `main`.
- **Past na poti (na `main` je ni bilo).** Ko so vsi avti dobili isto obliko, je srednja stopnja Chromiumovega prevajalnika funkcijo `stepCS` zavrgla pri `this.csKs += …`: polje, ki je držalo samo `undefined` in ulomke, je dobilo celo število 0 (skoraj vsak avto skoraj vsak korak), preverjanje pred vpisom pade (»Smi«), koda se zgradi enaka in spet pade: 89-krat v 30 s na istem mestu, korak avta 24–32 µs (kot na `main`). Node te stopnje nima, zato testi v node tega ne vidijo. Popravek: vsak našteti ključ je najprej vpisan kot celo število in nato `undefined`.
- **Prva dirka po nalaganju.** 84 podatkov z ulomki je bilo najprej vpisanih kot cela števila; ob prvem ulomku je pogon razred avtov preuredil (77-krat v prvi dirki: vsi avti se preselijo, hitra koda se zavrže). Zdaj so najprej vpisani kot `NaN`, nato s pravo vrednostjo: preureditev 0. Učinek: v node prva dirka 25–30 % hitrejša, v goli zanki brskalnika brez jasne razlike, v zanki igre v prvih 10 s malenkost bolje (dva zagona).
- **Manj avtov na korak v zelo velikem polju** (samo nad 30 avti; `LOD.kn`, `LOD.tc`). Avti ob drugem avtu so se daleč od igralca računali vsak korak; zdaj vsi taki na istih korakih, vsak 4. (30 Hz), s polnim taktom (pol sekunde po zadnjem dotiku) samo tisti, ki se dotikajo, z istim trkom in škodo. Spa, 101 avto s semaforja: 60 → 44 avtov na korak. V 288 štartih na vsak način (prvih 40–60 s) je varnostni avto prišel na progo 48-krat in 48-krat, pot polja z zadnjega mesta 93,1 in 95,0 km, s 50. mesta 185,7 in 185,1 km, škoda enaka. Zavrnjeno: brez polnega takta za dotikajoče se avte polje zastane v prvem ostrem ovinku (varnostni avto v 6 štartih od 8); mehak dotik namesto trka pusti avte stati na zunanji strani prvega ostrega ovinka (varnostni avto v prvih 27 s v 17 štartih od 96 proti 6, brez LOD 5). Za poskus `&redko=0` (kot do 29. 11.).
- **Proračun lovljenja** (`LOD.fb` 16 ms, `LOD.fm` 8; `js/game.js`, `frame`): sličica, ki bi potrebovala več kot 4 korake, jih nadoknadi do 8, vsakega dodatnega samo, če fizika sličice z njim (po povprečni ceni njenih dosedanjih korakov) ostane v 16 ms prave ure: 5. korak pri koraku do 3,2 ms, 6. do 2,67, 7. do 2,29, 8. do 2,0 ms. Fizika sličice zato ne traja dlje kot 16 ms, razen kadar toliko trajajo že 4 koraki; kjer je draga (na `main` 101 avto: 4 koraki 17–31 ms), ostane pri 4 korakih in sličica ni daljša. Velja za dirko vsake velikosti in vožnjo na čas z enim igralcem, ne za splet. Po tabeli: pri 22 avtih da cenejši korak sam 75–78 → 81 % (en zagon, na robu razpona zagonov), s proračunom 94–98 % (prvih 15 s 88–96 %, nato 100 %); 101 avto, leteči start: 74 → 83–87 % ob enako dolgi sličici (prvih 15 s 78–82 %, nato 89–92 %); s semaforja 65–66 % pri 49,3–49,7 ms → 75–78 % pri 45,6–47,1 ms (sličica ni daljša verjetno zato, ker se dirka, ki teče hitreje, prej raztegne; to je sklep, ne meritev. Prvih 15 s 77–82 %; v oknu 15–20 s, kjer korak stane ≈ 4,6 ms, je proračun zaprt: 65–67 % pri 51–52 ms, kot pri 4 korakih). S 24 ms: 99 %, 94 % (sličica enako dolga) in 77 % pri 54,5 ms (s semaforja torej 8 ms daljša sličica brez hitrejše dirke). Prvo pravilo istega dne (dodatni korak, dokler so koraki sličice trajali manj kot 16 ms, torej do enega koraka čez) je dalo 98 %, 89–91 % in s semaforja 68–71 % pri 53,1–55,1 ms: tam 4–6 ms daljšo sličico za 1–5 točk, proti uporabnikovi odločitvi istega dne o vprašanju `gneca-1180-koraki` (ostane 4 koraki: najkrajše sličice), zato je zamenjano. **Na veji 16 ms.** Proračun je delna sprostitev meje 4 (odločitvi 26. in 29. 11.), skupni takt pa pravilo »ob drugem avtu poln korak« iz vprašanja `gneca-1176-razdalja-lod`, zato oba pred `main` čakata na uporabnikov »ok«: vprašanje `odziv-dirka-2911` na strani Odločitve (proračun 16, 24 ali 0); za poskus na telefonu `&proracun=<0–40>` in `&redko=0`.
- **Kaj ostane.** Sličica je z več avti še vedno daljša kot sam (22 avtov 31–37 ms, v prvih 5 s po zelenem 38–45 ms; 101 avto 42–47 ms; sam 20–21 ms): to je nižje število sličic na sekundo, ne več počasna dirka (počasnejša od ure ostane v prvih sekundah po startu, v prvih 15 s gneče in v gneči s semaforja). V sličici z 22 avti: risanje 20–24 ms (sam 15–19), fizika 6–8 ms (sam ≈ 1), drugo 5–6 ms. Možnosti (odločitev uporabnika): LOD tudi za dirke z 22 avti (spremeni vožnjo oddaljenih tekmecev in referenčne vrednosti), ogrevanje kode fizike med nalaganjem, za gnečo preprostejši model oddaljenih tekmecev (vprašanje `gneca-1180-zgradba`: uporabnik ga je 29. 11. določil za novo temo, najprej zasnova; ta lahko kasneje nadomesti skupni takt). V knjižnici three.js se pri risanju ena razveljavitev ponavlja enako kot na `main` (≈ 85-krat v 30 s, `js/vendor/three.r128.min.js:7:243960`); knjižnice ne spreminjamo, učinek ni izmerjen.
- **Varovali.** `tests/oblika-avta.test.js` (node, 12 preverjanj: en vrstni red ključev za vse modele in možnosti, nobenega `delete`, prva vrednost vsakega ključa) in `tools/razveljavitve.mjs` (brskalnik: dirka v zanki igre z zapisom pogona, `--log-deopt`; izhod 1, če se razveljavitev na istem mestu naše kode ponovi več kot 40-krat; vmesno stanje z zanko ujame, na `main` in na končni kodi je ni; z `--dnevnik=mapa` pusti zapis z vrsticami `code-deopt`). Meje: test vidi samo lastne ključe avta v svojih dirkah; orodje (≈ 1 min) ni v nočnem krogu.
- **Testi.** Šest testov, ki so odsotnost ključa preverjali z `in`, zdaj preverja vrednost `undefined` (ključ obstaja od nastanka avta). Test LOD, razdelek 7 (Spa, 100 tekmecev s semaforja, brez zastoja v prvih ovinkih): drugo seme je 1 namesto 7, ker je štart s semenom 7 z novim taktom eden tistih, v katerih se prvi ovinek zamaši (tekmec stoji 3,5 s, varnostni avto po 21 s). To preverjanje pade v 15 štartih od 96 z novim taktom, v 15 od 96 s prejšnjim (druga semena) in v 5 od 48 brez LOD; semeni 9 in 1 uspeta na vse tri načine.
- **Meritev.** Dušenje »4×« v Chromiumu korak fizike upočasni ≈ 5,4-krat; ura meritve ne šteje časa izrisa slike (programski rasterizator). Zagoni iste kode se razlikujejo za nekaj ms (22 avtov zdaj 30,6 in 37,4 ms) in od dneva do dneva (veja #1180 s semaforja 27. 11. 48,8 ms in 68 %, danes 59,4 ms in 56 %; `main` v prvih 5 s po zelenem na progi Spa 26. 11. 42,0 ms, danes 50–52), zato razponi in primerjava samo znotraj iste serije; en zagon serije je zmotil drug proces na stroju, zavržen je in ponovljen. Med serijama istega dne se stroj ni opazno premaknil (»brez proračuna« s semaforja 49,3 ms in 66 % v prvi, 49,7 ms in 65 % v drugi). Na računalniku brez dušenja je dirka z 22 avti tekla s polno hitrostjo že prej (26. 11.: Spa 7,4–7,5 ms na sličico, v 5 s 5,0 s dirke); tam je korak avta cenejši, hitrost dirke pa enaka. Tudi sam na progi je `main` na dušenem telefonu tekel s 94 % hitrosti (zdaj 99–100 %; od 4,5 ms krajše sličice v prvi seriji je ≈ 4 ms popravek postavitve strani iz #1180: 5,1 → 1,2 ms).
- **Primerjava na telefonu:** `?proga=spa&nacin=dirka&tekmeci=99&redko=0&proracun=0` (takt in meja kot prej; oblika avta ostane nova) proti `?proga=spa&nacin=dirka&tekmeci=99`; z 22 avti `?proga=spa&nacin=dirka&tekmeci=21&proracun=0` proti `?proga=spa&nacin=dirka&tekmeci=21`.

## 30. 11.: zatikanje v dirki z več avti (#1318)

Meritev `tools/gneca-slicica.mjs` (telefon z dušenjem 4×, 844×390, 20 s dirke po startu, igralec prvi; `main` 48bbcde proti veji). Čas dela na sličico v ms: mediana / p95 / p99 / najdaljša; delež sličic v eni osvežitvi zaslona (16,7 ms); smeti = vsota 14 največjih porabnikov pomnilnika v KB na sličico (`--kup`).

| proga, avtov | `main` | veja |
|---|---|---|
| Jezero, 1 | 12,0 / 19,5 / 26,5 / 114; 90 %; 57 KB | 11,5 / 18,6 / 26,8 / 116; 90 %; 55 KB |
| Jezero, 8 | 15,4 / 26,0 / 31,6 / 71; 64 %; 143 KB | 15,5 / 25,9 / 35,6 / 110; 64 %; 113 KB |
| Jezero, 16 | 19,0 / 30,9 / 45,4 / 141; 32 %; 267 KB | 18,8 / 31,6 / 42,2 / 148; 36 %; 230 KB |
| Jezero, 24 | 19,4 / 32,4 / 44,6 / 134; 31 %; 229 KB | 17,9 / 29,4 / 37,5 / 128; 41 %; 148 KB |
| Monaco, 1 | 11,7 / 19,3 / 25,1 / 126; 88 %; 56 KB | 11,1 / 18,4 / 22,3 / 124; 93 %; 56 KB |
| Monaco, 8 | 15,8 / 29,5 / 42,7 / 208; 60 %; 131 KB | 17,1 / 28,6 / 36,8 / 176; 50 %; 126 KB |
| Monaco, 16 | 17,9 / 30,8 / 36,8 / 103; 42 %; 243 KB | 20,2 / 37,0 / 49,2 / 137; 28 %; 215 KB |
| Monaco, 24 | 16,5 / 27,5 / 37,4 / 167; 55 %; 218 KB | 16,7 / 29,4 / 40,5 / 204; 53 %; 143 KB |

- **Vzrok: delo na sličico ob meji osvežitve.** Sam na progi je mediana 11–12 ms, z 8 avti 15–16 ms, s 16–24 avti 17–19 ms; meja ene osvežitve je 16,7 ms. Ko mediana leži ob meji, ena sličica ujame osvežitev, naslednja jo zamudi: ritem prikaza se zamenja pri 33–42 % sličic (sam 16–19 %). To je zatikanje in neenakomeren odziv avta, čeprav fizika teče v pravem času. Dodatni čas (Jezero, 16 avtov proti vožnji samemu, mediana): risanje 7,9 → 11,7 ms, fizika 0,2 → 2,6 ms, ostalo 3,4 → 4,1 ms.
- **Stranski vzrok: smeti.** S 16 avti igra na sličico dodeli 3,3-krat toliko pomnilnika kot sam (320 proti 97 KB), zato je pospravljanje pogostejše. Najdaljši zastoji (100–200 ms, približno eden na 20 s) nastopijo tudi samemu na progi; niso posledica gneče.
- **Popravek.** `Track._qMain` (`js/core.js`): rezultat poizvedbe dobi pred prvim vpisom polno obliko z ulomki (`_qShape`), zato vpisi pišejo na mestu in ne ustvarijo novega zapakiranega števila; prej 38–59 KB na sličico pri 16–24 avtih, zdaj pod 7 KB. `updateCars` in `emitFx` (`js/render.js`) ne ustvarita več predmeta na avto in seznama koles na sličico. Izračuni so isti; dirka s fiksnim semenom je enaka do bita. Skupaj smeti: 24 avtov −34 do −35 %, 16 avtov −12 do −14 %, 8 avtov −4 do −21 %.
- **Čas sličice: brez zanesljive spremembe.** Razlike med stolpcema so v razponu zagonov (1–2 ms, v ločenih serijah več). Monaco s 16 avti je v tabeli slabši na veji (20,2 proti 17,9 ms); ta stolpec je bil izmerjen uro kasneje, ker je bila prva serija ustavljena ob časovni omejitvi opravila. Ponovitev izmenično, brez vzorčenja kupa: `main` 16,6 in 16,4 ms, veja 15,2 in 16,6 ms. Popravek časa torej ne poslabša in ga ne izboljša zanesljivo; uporabnik razlike v vodljivosti skoraj ne bo občutil.
- **Kaj ostane** (KB smeti na sličico pri 16–24 avtih): `stepCS` 26–62 (največji porabnik; dela ga #1180, verjetno isti vzorec zapakiranih števil kot v `_qMain`), `aiDrive` 15–22, `kCollide` 17–21 (#608), `Race._tow` ≈ 14 (#1214), three.js pri izrisu 17–31 (sam 13; neraziskano), `Math.hypot` 6–19 (zamenjava s korenom ni enaka do bita). Pod mejo 16,7 ms bi gnečo spravile samo spremembe, ki posežejo v tekmece ali videz in čakajo odločitev uporabnika: LOD tudi pri 16–24 avtih (zdaj nad 30), preprostejši model oddaljenih tekmecev, ogrevanje kode med nalaganjem.
- **Orodje.** `tools/gneca-slicica.mjs --kup=N` izpiše funkcije po dodeljenem pomnilniku na sličico, `--sklad=1` s skladom klicev, `--od=S` začne meriti po S sekundah. Vzorčenje kupa doda šum času sličice; čas meri brez `--kup`.

## 30. 11.: oddaljeni tekmeci (#1319)

Meritev `tools/gneca-slicica.mjs --sek=12` (telefon z dušenjem 4×, start z zadnjega mesta, torej vsi avti pred igralcem; izhodišče fffd06d z LOD fizike od 31 avtov proti veji; dve izmenični seriji). Čas dela na sličico v ms: mediana / p95; fizika = mediana koraka fizike na sličico.

| proga, avtov | izhodišče | veja |
|---|---|---|
| Jezero, 16 | 21,4 / 38,6 in 20,6 / 34,2; fizika 2,1 in 2,0 | 21,2 / 36,1 in 19,9 / 34,7; fizika 1,9 in 1,8 |
| Monaco, 24 | 21,4 / 32,8 in 21,3 / 36,5; fizika 2,6 in 2,5 | 20,6 / 35,7 in 20,0 / 36,0; fizika 2,3 in 2,1 |
| Jezero, 1 | – | 15,1 / 27,8 |
| Monaco, 1 | – | 12,4 / 22,6 |

- **Cilj (mediana in p95 pod 16,7 ms pri 16–24 avtih) ni dosežen.** Mediana je nižja za 0,5–1 ms (3–5 %), p95 je v razponu zagonov. V eni osvežitvi zaslona konča 18–27 % sličic (izhodišče 13–21 %, sam 58–79 %). Stroj je bil ta dan počasnejši kot pri #1318 (sam 12–15 ms namesto 11–12 ms), zato so številke primerljive samo znotraj tabele.
- **Kam gre čas** (16–24 avtov proti samemu): risanje +4 ms (okoli 60 % sličice; tekmeci dodajo približno 80 klicev risanja, 92–99 → 171–180), fizika +2 ms, vmesnik in logika +1 ms. Oddaljeni tekmeci v fiziki so torej manjši del; redkejši izračun zanje je v tabeli prihranil 0,2–0,4 ms fizike (v tabeli je še vklopljen, glej »Redkejši izračun od 16 avtov: umaknjen«).
- **Popravki** (nobeden ne spremeni slike; igralec in avti blizu njega se računajo kot prej): vmesnik brez branja mer postavitve na sličico (`placeNote`); zemljevid kroga vsako drugo sličico; `Race._tow` preveri hitrost in razdaljo po progi pred korenom, zato koren ne teče za vsak par (do bita enako; smeti na korak fizike pri 16 avtih 140,7 → 128,2 KB, `_tow` z `Math.hypot` 17,6 → 2,4 KB). #1214 spreminja isto funkcijo v drugi vrstici.
- **Pravilo gneče pri risanju od 16 avtov** (`crowdCut`, zdaj od 22; preizkus s stikaloma `crowdN`, `crowdK`): s 6 polnimi avti je klicev risanja 158, s 3 polnimi 139 (zdaj 171), čas sličice pa je v razponu zagonov (ista serija, Jezero, 16 avtov, 20 s: 20,1 ms zdaj, 22,7 ms s 6, 20,7 ms s 3). Razlika na sliki je pri oddaljenih avtih komaj vidna, zatikanja pa pravilo ne odpravi, zato ni vklopljeno; slike so na strani za pregled.
- **Enakomeren ritem 30 sličic** (preskok vsakega drugega klica zanke, samodejni vklop, ko delo več sekund presega osvežitev): preizkušeno in odstranjeno. Delo niha okoli 16,7 ms (19, 14, 21, 15 …), zato s preskakovanjem sličica pride na zaslon izmenično po 1 in 3 osvežitvah namesto po 1 in 2: slabše. Pravilna izvedba mora korak (fizika, logika) in risanje razdeliti na dve zaporedni osvežitvi; to je večja sprememba zanke in jo je treba preveriti na pravem telefonu, ker merilnik teče z navidezno uro in resničnega takta zaslona ne meri.
- **Redkejši izračun od 16 avtov: umaknjen.** Preizkušeno (`Core.LOD.nf` 15: oddaljeni avti 30-krat na sekundo že od 16 avtov, prej in zdaj spet od 31) in vrnjeno, ker škodi več, kot prihrani. Oddaljen tekmec je s 30 Hz malo počasnejši (vodilni v 60 s do 2,2 % manj poti, mediana okoli 0,5 %; cele dirke: čas zmagovalca od −2,4 % do +1,8 %), zato se avti pred igralcem zgostijo in jih je v kadru več. `tests/browser/perf.test.mjs` (telefon, 22 avtov) je z njim padel na 10 od 83 preverjanj, na izhodišču nobeno: Llogara največ 180 → 235 klicev risanja in 590 → 753 tisoč oglišč, Kanarski otoki 223 → 272 in 803 → 931 tisoč; Sa Calobra, Kotor, Porto Moniz, Sepang, Buriram in Kanarski otoki čez mejo 300 klicev ali 900 tisoč oglišč. Risanje je glavni strošek gneče (zgoraj), prihranek fizike 0,2–0,4 ms ga ne odtehta. Spremenil je tudi zlate reference (18 od 532 scenarijev, 15 od 380 celih dirk) in čas cilja odprte ceste (do 0,018 s; `tests/cilj-odprte-ceste.test.js`). Enaka upočasnitev velja še naprej za dirke z več kot 30 avti; vzrok ni raziskan. Po umiku ostanejo popravki vmesnika in `_tow`; njihov delež od izmerjenih 0,5–1 ms ni izmerjen posebej (ocena: 0,3–0,6 ms).
- **Kaj ostane.** Pod 16,7 ms spravijo gnečo samo spremembe zunaj te teme: `stepCS` (35,6 KB smeti na korak, okoli 37 % koraka; #1180), `_pairs` in `kCollide` z `Math.hypot` (okoli 22 KB, okoli 20 % koraka; Trki #608), `aiDrive` 15,7 KB in osnovna cena sveta v three.js (sam avto ima p95 23–28 ms).

### Risanje tekmecev v manj klicih (odločitev O-30-1)

Mali deli polja gredo na zaslon skupaj (`cbSync` v `js/render.js`, pred vsakim risanjem scene dirke): sence pod avti (vseh avtov) v enem klicu, kolesa tekmecev v enem klicu na obliko, zadnje luči tekmecev v dveh (prižgane, ugasnjene). Izvirniki ostanejo v sceni na plasti, ki je kamera ne riše, zato se z njimi vse drugo (poškodbe, odtrgano kolo, zadetek) dela kot prej; deli s posebnim materialom (goreča pnevmatika, razbita luč, realizem-paketi) se rišejo posamič. Fizika se ne spremeni. Izklop za primerjavo: `Render.setDebug({ noBatch: true })`, v merilniku `--risanje='{"noBatch":true}'`.

- **Slika je enaka do pike.** Ista zaustavljena sličica, narisana po delih in združeno (844 × 390, 329 160 pik): 0 različnih pik na Jezeru na startu in med dirko ter v Monaku. Klici risanja te sličice: Jezero, 16 avtov, start 160 → 133, 6 s dirke 173 → 142; Monaco, 24 avtov, 113 → 109 (v pogledu je bilo 5 avtov). Preverja `tests/browser/carcull.test.mjs` (Spa, 22 avtov, 13 v pogledu: 213 → 189, 0 različnih pik).
- **Čas se ne spremeni merljivo.** `tools/gneca-slicica.mjs --sek=12 --od=6`, dve izmenični seriji, ms na sličico mediana / p95; risanje; klici (povprečje):

| proga, avtov | po delih (`noBatch`) | združeno |
|---|---|---|
| Jezero, 16 | 25,8 / 41,5; 16,3; 163 in 24,3 / 38,1; 15,2; 153 | 26,0 / 42,1; 16,8; 138 in 22,7 / 36,6; 14,9; 137 |
| Monaco, 24 | 24,2 / 37,8; 16,0; 181 in 22,7 / 34,7; 15,3; 173 | 23,9 / 39,6; 15,1; 141 in 23,0 / 35,8; 15,1; 145 |

  Klicev je 20 (Jezero) do 34 (Monaco) manj, risanje pa je v povprečju serij na Jezeru enako (15,8 proti 15,9 ms) in v Monaku 0,5 ms krajše (15,7 → 15,1 ms); razpon med zagonoma iste nastavitve je 1–2 ms, torej je razlika v šumu. Cilj 16,7 ms ni dosežen.
- **Zakaj tako malo.** Zgornja meja za male dele je bila izmerjena prej: če se sence, kolesa, luči in številke tekmecev sploh ne rišejo, je risanje 15,5 → 12,9 ms pri 160 → 122 klicih. Združevanje od tega vzame samo ceno klicev; oglišča in pike ostanejo, prav tako delo na izvirnik pred risanjem (matrike vsako sličico). Merilnik riše s programskim WebGL (SwiftShader), kjer tudi oglišča in pike računa procesor, zato klic v njem tehta razmeroma malo. Na telefonu z grafičnim procesorjem je razmerje lahko drugačno; tega tukaj ni mogoče izmeriti, pove pa preizkus na pravem telefonu s predogledom (stikalo `noBatch` v orodju za napake ni izpostavljeno, primerjava je `main` proti beta/1319).
- **Kaj bi še šlo** (ni narejeno, ocene niso izmerjene): številke na avtih v eni sliki in enem klicu (še 7–15 klicev; prosojne, vrstni red risanja je občutljiv); karoserije tekmecev v enem klicu (barva avta v ogliščih, sestavljanje ob vsaki poškodbi; posega v poškodbe, ki so del Trki #608). V merilniku od nobene ni pričakovati več kot nekaj desetink ms, ker tudi preprostejši oddaljeni avti (»Pravilo gneče« zgoraj, 171 → 139 klicev) časa niso merljivo skrajšali.

### Zatikanje v gneči pred prvim ovinkom: prvo nalaganje na GPU (odločitev O-30-2)

Poročilo s telefona (30. 11., predogled #1319): »bolje, ampak se še vedno malo zatakne, ko je veliko avtov skupaj, recimo pred prvim ovinkom, ko se kadi za njimi in imajo prižgane zavorne luči«. Meritev (Jezero, 16 avtov, 844 × 390, procesor 4× počasneje, prvih 13 s dirke, vse tri ravni podrobnosti) pred spreminjanjem:

- **Zavorne luči niso vzrok, dim samo deloma.** Med vožnjo se ne ustvari noben material, nobena tekstura in noben program senčenja (37 tekstur, 44 programov ves čas); zavorne luči so po O-30-1 dva klica. Dima je na startu do okoli 1000 delcev od 2400 in prekrije zaslon do 3,6-krat (tehtano s prosojnostjo do 0,6): to je polnjenje pik, ki ga merilnik s programskim risanjem ne oceni zanesljivo (glej »Kaj ostane«). Izmerljivo pa se zatakne, ko three geometrijo **prvič nariše** in jo šele takrat naloži na GPU: podrobni modeli tekmecev, ko se iz daljnega modela preklopijo v bližnjega (prav v gneči pred ovinkom), in kosi sveta, gledalci in rob proge, ko se kamera obrne v ovinek (140–210 KB naenkrat). Takih sličic je bilo v prvih 13 s okoli 30; risanje v njih povprečno 16 ms namesto 12–14 ms, v najdaljši 2–4 običajne.
- **Drugo breme:** zalogi delcev (dim 2400 mest, 95 KB; iskre 700, 22 KB) sta šli na GPU celi vsako sličico, čeprav se spremeni nekaj deset mest.

Popravek (`js/render.js`; slika in fizika nespremenjeni):

- `geoWarm`: v prvi sličici dirke (pred lučmi) se vse, kar je v sceni, tudi skrito in avti zunaj pogleda, enkrat nariše v eno piko (`scissor` 1 × 1), ki jo redno risanje iste sličice prekrije. Od takrat med dirko ni prvega nalaganja.
- `Particles.flush`: na GPU gre samo razpon mest, ki so se spremenila (mrtvo mesto se enkrat izprazni).

| raven | sličic s prvim nalaganjem, prej → potem | risanje v njih prej: povprečje / največ (običajna sličica) |
|---|---|---|
| Nizka | 31 → 3 | 15,8 / 44,6 ms (11,9) |
| Srednja | 29 → 2 | 16,0 / 27,5 ms (12,7) |
| Visoka | 29 → 1 | 16,6 / 35,6 ms (14,0) |

Nalaganje na GPU na sličico: okoli 181–185 KB → 51–116 KB (največ, ko je dima največ). Število geometrij na GPU se med dirko ne spreminja več (Srednja: prej 147 → 176 v 13 s, zdaj 505 ves čas).

- **Slika je enaka do pike** (`tests/browser/carcull.test.mjs`): sličica, v kateri teče ogrevanje (1634 novih pomnilnikov), in ista brez njega: 0 različnih pik; ista sličica z živim dimom, delci poslani delno in celi (stikalo `fxAll`): 0. Po ogrevanju obhod kamere po krogu ne ustvari nobenega pomnilnika GL (brez ogrevanja, stikalo `noWarm`: 389 na Jezeru). Ločeni zagoni se med seboj razlikujejo že z isto kodo (dim), zato primerjava slik dveh zagonov ne dokazuje ničesar.
- **Cena.** Enkrat ob startu, pred lučmi (procesor 4×): Jezero Nizka prva sličica 162 proti 105 ms, Kotor Nizka +67 ms, Kotor Visoka +32 ms, Jezero Visoka enako. Na GPU je več geometrije, kot bi je krog sam kdaj narisal: Spa Nizka 51,8 MB proti 43,1 MB (okoli 20 % več: kosi sveta, ki jih krog ne pokaže, in modeli tekmecev). Običajne sličice so enako dolge kot prej (Srednja risanje 13,9 ms, Visoka 13,5 ms); klici risanja 134–170 (meja ~300).
- **Česa popravek ne odpravi.** Posamezne zelo dolge sličice v merilniku (JS 70–120 ms, 1–3 v 13 s) so prej in potem; ne sovpadajo s prvim nalaganjem in njihov vzrok ni določen (korak fizike v gneči, sproščanje pomnilnika ali šum merilnega stroja). Mediana in p95 sličice sta v razponu zagonov enaka kot prej. Ali je bilo na telefonu vidno prav prvo nalaganje, pokaže samo preizkus na telefonu.
- **Zakaj igralec ob dolgi sličici izgubi nadzor** (drugo poročilo s telefona, 30. 11.: »preveč zatika, dosti več kot na računalniku, igralec izgubi kontrolo nad vozilom«; samo opis, nič spremenjeno). `frame()` v `js/game.js` vnos prebere enkrat na sličico (`Input.update(dt)`, `dt` največ 0,1 s) in z njim naredi vse korake te sličice: 4 po 1/120 s, do 8, če stanejo skupaj manj kot 16 ms (`Core.LOD.fb`, `fm`); preostali čas se zavrže, dirka teče počasneje od ure. Ob sličici 100–200 ms torej slika stoji, avto pa se v naslednji premakne za 33–66 ms dirke z volanom, kot je bil prebran ob njenem začetku; igralec popravlja po stari sliki, popravek pride sličico pozneje in je zato premočan. Blažitev v korakanju ali vnosu (na primer vnos prebran pred vsakim korakom ali manj korakov po dolgi sličici) je sprememba vožnje in potrebuje potrditev; ni narejena.
- **Kaj ostane** (ni spremenjeno; vsako bi spremenilo sliko ali sodi v drugo temo): 1–3 sličice, ko trk sestavi model avta znova (nova geometrija; Trki #608); prekrivanje dima v gneči (polnjenje pik, cenejše samo z drugačnim dimom: možnosti s slikami); prilagodljiva ločljivost, ki sredi dirke zamenja velikost slike (`adaptive` → `resize`); zvok ob zaviranju (novi vozli v `sfx.js`). Če se na telefonu še zatika, je naslednji korak profil na pravem telefonu, ker merilnik riše programsko.

### Vnos ob dolgi sličici: po zatiku samo koraki običajne sličice (odločitev O-30-11, 30. 11.)

- **Kaj je bilo narobe.** Sličica po zatiku (slika je stala 0,1–0,2 s) je nadoknadila 4–8 korakov fizike naenkrat (33–66 ms dirke), vse z enim vnosom, prebranim na začetku sličice. Avto je šel toliko časa naprej »na slepo«, z volanom, kot ga je igralec držal, preden se je slika ustavila; izid je videl šele potem in popravil preveč.
- **Izbira med možnostma.** »Vnos pred vsakim korakom« v brskalniku ne pomaga: znotraj ene sličice brskalnik ne dostavi nobenega dogodka dotika, tipke ali nagiba, zato bi vsak korak prebral isto vrednost. Zanesljiva je druga: **po dolgi sličici manj korakov**.
- **Kaj je narejeno** (`Core.hitchDt`, `js/core.js`; `frame`, `js/game.js`): igra si zapomni čas zadnjih 9 sličic. Sličica, daljša od 2,5-kratnika običajne (mediana) in od 50 ms (`Core.LOD.hk`, `hm`), je zatik: korakana in narisana je kot običajna sličica (pri 60 sličicah na sekundo 2 koraka namesto 8). Zatik je tako kratek postanek dirke, ne skok; naslednji vnos igralec da na sliko, ki jo vidi. Ura dirke teče po korakih, zato se čas kroga ne pokvari.
- **Česa ne spremeni.** Korak je isti (1/120 s); sile, gume in model avta so nedotaknjeni. Ena ali dve izgubljeni sličici (do 50 ms) se nadoknadita kot prej. Spletna dirka (skupna ura telefonov), čas pred lučmi in premor: kot prej.
- **Telefon, ki se upočasni za stalno**, ni zatik: največ 3 od zadnjih 9 sličic štejejo za zatik (`hn`), po 5 počasnih sličicah so te običajne. Izmenično dolge in kratke sličice: največ 3 od 9.
- **Testa:** `tests/zatik.test.js` (pravilo in število korakov na en vnos: 2 proti 8) in `tests/browser/zatik.test.mjs` (igra na Spa z umetno uro, držani tipki levo in plin: v sličici, ki zamudi 150 ms, avto prevozi 0,60 m in zavije 10,3 mrad kot v sličici pred njo (0,63 m, 10,4 mrad); z izklopljenim popravkom 1,40 m in 25,7 mrad proti 0,36 m in 9,9 mrad, 8 korakov).
- **Primerjava na telefonu:** `?proga=spa&nacin=dirka&tekmeci=21&zatik=0` (kot prej) proti `?proga=spa&nacin=dirka&tekmeci=21`.
- **Kaj ostane:** dim na startu (odločitev O-30-10: najprej možnosti s slikami, koda dima se do izbire ne spreminja).

## 1. 12.: »še vedno se malce zatika« (odločitev O-1-10, #1319)

Merjeno z `tools/gneca-slicica.mjs` (Jezero, zaslon telefona 844×390, procesor 4× počasnejši, 20 s dirke) in s sledjo Chromiuma z vzorci procesorja (`--sled=pot-%.json`; sled meritev upočasni, zato so časi iz nje samo za razmerja).

- **Izhodišče (2be1347), prva meritev.** 16 avtov: mediana dela 17,1 ms na sličico (p95 30,1, p99 37,7, najdaljša 122,4), od tega fizika 2,0, risanje 12,4, ostalo 3,7; 131 klicev risanja (največ 146). Sam: mediana 12,6 (p95 24,5, najdaljša 115,9), 93 klicev. Delo je v gneči tik nad 16,7 ms, zato se izmenjujejo sličice, dolge eno in dve osvežitvi zaslona: to je »malce zatika«.
- **Najdeni vzrok: znak ovinka je stran preračunal skoraj vsako sličico.** Širina tekoče ure se s števkami spreminja za desetinko piksla (101,38 in 101,48 px, kljub enako širokim števkam), zato je opazovalec velikosti bloka s časi (popravek 30. 11.) sprožil v 82 od 109 sličic; dokler je bil znak prikazan, ga je igra v vsaki taki sličici postavila znova in sredi sličice prisilila brskalnik v preračun strani (`timesBox` ← `placeNote`): 3–7,6 ms v teh sličicah, v povprečju cele dirke 0,8–0,9 ms na sličico, enako v gneči in samemu.
- **Popravek** (`placeNote`, `timesWatch`, `js/game.js`): sprememba bloka šteje šele od celega piksla naprej, glede na velikost ob zadnji postavitvi. Enako zdaj napis sovoznika (`placeCap`), ki je velikost bloka bral vsako sličico. Znak in napis ostaneta na istem mestu (izmerjeno: 259,38 / 8 px prej in potem). Meritev s prisiljenim znakom: prej postavljen znova v 87 od 112 sličic (696 branj postavitve), zdaj v 1 od 118. Test: `tests/browser/notes.test.mjs`.
- **Izmerjeno prej → potem** (izhodišče ponovljeno tik za meritvijo popravka, da v razliki ni šuma stroja; delo na sličico). 16 avtov: povprečje 17,5 → 16,5 ms, mediana 16,5 → 15,6, p95 27,6 → 25,6, p99 43,3 → 34,2, sličic nad 16,7 ms 47 % → 39 %; del »ostalo« (vmesnik, zvok) 3,7 → 3,1. Sam: povprečje 11,8 → 10,7, mediana 11,1 → 10,0, p95 19,1 → 17,5, nad 16,7 ms 10 % → 6 %. Najdaljša sličica ostane (120 → 98 ms v gneči, 117 → 137 samemu; razlika je šum): to je veliko čiščenje pomnilnika, spodaj. Klici risanja 133 (največ 152), meja ~300.
- **Zastoj ≈ 100 ms enkrat na dirko je veliko čiščenje pomnilnika** (potrjeno iz sledi: `MajorGC`, »finalize incremental marking via stack guard«, `V8.GCFinalizeMCReduceMemory`, kup 122 → 71 MB). Sproži ga brskalnik sam, ko po nalaganju proge zmanjšuje pomnilnik (v gneči ≈ 10 s po startu, samemu ≈ 2,5 s); iz igre ga ni mogoče ne sprožiti ne prestaviti. Skrajšal bi ga samo manjši kup po nalaganju.
- **Razlika gneča : sam (iz sledi, ms na sličico):** risanje 10,1 : 6,8 (glavni prehod 5,8, senčna karta 1,9), `updateCars` 1,4 : 0,35, fizika 2,7 : 0,8, zvok 1,3 : 0,8, HUD 1,4 : 1,1. Posameznega velikega vzvoda v delu, ki ga doda gneča, ni več.
- **Ovrženo:** `Core.hitchDt` ne reže 33 ms sličic; mala čiščenja pomnilnika so 0,26 ms na sličico (sam 0,19).
- **Kaj ostane** (po velikosti): (1) **prilagodljiva ločljivost** se v gneči, kjer omejuje procesor, vsaki 2 s spusti za stopnjo do dna (0,55) brez koristi; vsaka menjava je 11–13 ms dela in nova platna na grafični kartici, nazaj pri 60 Hz ne more. Sprememba pravila je vidna (ostrina slike), zato pred kodo odločitev: predlog koordinaciji za vprašanje na strani Odločitve; na pravem telefonu, kjer lahko omejuje grafična kartica, je treba korist najprej izmeriti. (2) Avti se v sceni preračunajo dvakrat (`updateCars` in nato izrisovalnik, ≈ 0,4 ms). (3) Sličica trka ≈ 110 ms (`kCollide`, `applyDent`, `refacet`): Trki #608. (4) Smeti fizike tekmecev (`stepCS` ≈ 76 KB na sličico; #1180).

### Prilagodljiva ločljivost v gneči ne pod ×0,8 (O-1-13, #1319)

Odločitev (prek koordinacije, 1. 12.): »omeji spust prilagodljive ločljivosti v gneči (ne pod ~0,8)«. `adaptive()` v `js/game.js`: v gneči (`ADAPT_CROWD`, 12 avtov ali več) se ločljivost ustavi pri ×0,8; če je iz dirke brez tekmecev prišla nižje, se ob prvem oknu dvigne nanjo. Naslednja vzvoda (sence ob premoru, razdalja risanja) štejeta od te meje, da lestev ostane cela. Zunaj gneče je vse kot prej (do ×0,55).

- **Izmerjeno prej → potem** (Jezero, 15 tekmecev, procesor 4× počasnejši, 20 s, `--prilagodi=1`, ena vožnja vsake, tik druga za drugo; delo na sličico): povprečje 16,3 → 14,0 ms, mediana 14,9 → 13,0, p95 29,8 → 23,4, p99 46,5 → 37,4, sličic nad 16,7 ms 36 % → 22 %; razmik sličic 19,0 → 17,9 ms; klici risanja 136 → 134 (največ 153 → 152). Menjav ločljivosti med dirko 2 (na ×0,6 in ×0,55; sličici s 35 in 52 ms dela) → 0. Najdaljša sličica 91,9 → 110,4 ms je veliko čiščenje pomnilnika (glej zgoraj), ne ločljivost.
- **Kaj meritev pove in česa ne.** Zanesljivo: menjav platna sredi dirke ni več in igra z ×0,8 tu ni počasnejša kot z ×0,55. Del razlike v povprečju je šum med vožnjama (± 1 ms; igralec je končal 12. in 9.). Stroj meri s programskim risanjem; koliko pik zmore grafična kartica pravega telefona, pokaže šele preizkus na telefonu.
- **Slika** pri ×0,8 v gneči (gostota pik 2): `docs/slike/gneca-locljivost-08.webp`.
- **Test:** `tests/browser/smoke.test.mjs` (počasna naprava v gneči: ločljivost do ×0,8, ne nižje, nato odločitev o sencah).

### Smeti na sličico in stalni test gneče (predloga 1 in 2, #1319)

Odločitev (prek koordinacije, 1. 12.): manj smeti (alokacij) na sličico v gneči in stalni test gneče. Fizika vožnje in videz nespremenjena.

- **Kje so bile smeti** (vzorčenje kupa, `tools/gneca-slicica.mjs --kup=60 --sklad=1`, 16 avtov): največ jih je delalo risanje. Knjižnični nastavljalci uniform (matrike, vektorji) dobijo vsak klic drugačno vrsto vrednosti, zato jim pogon vsako številko zapakira v nov objekt. `js/render.js` jih za programe igre zamenja z lastnimi (`uM4`, `uM3`, `uV3`: enaka primerjava s predpomnilnikom, enak klic `gl.uniform…`, slika ista); knjižnica ostane nedotaknjena. Poleg tega zaprtja na klic pri krmilnih učinkih avtov (`pkAt`) in polja pri senčnem prehodu.
- **Izmerjeno prej → potem** (Jezero, 15 tekmecev, procesor 4× počasnejši, 20 s, `--prilagodi=1`; tri izmenične vožnje vsake, brez sledi): rast kupa 294 → 237 KB na sličico (−19 %; vzorčenje kupa 304 → 249 KB), čiščenj pomnilnika v 3 × 20 s 21 → 16. Povprečje 20,6 → 21,0 ms, p95 33,5 → 35,0, sličic nad 16,7 ms 69 % → 70 %, sličic nad 50 ms 11 → 13: **v šumu, brez razlike**. Najdaljša sličica 134–196 → 136–199 ms: ena na vožnjo, ob velikem čiščenju, prej in potem.
- **Kaj meritev pove in česa ne.** Smeti je petino manj in čiščenj je manj, tekočnost pa se ni izmerljivo spremenila: mala čiščenja so bila že prej okoli 0,25 ms na sličico, dolga sličica pa je veliko čiščenje, ki pride enkrat na dirko ne glede na teh 57 KB. Stroj je bil ta dan pol počasnejši kot ob meritvi zgoraj (povprečje 20,6 namesto 14,0 ms), zato se deleži s tistimi ne primerjajo; primerja se samo znotraj serije.
- **Kaj ostane:** večina preostalih smeti so zapakirane številke v računski kodi (koraki avtov ≈ 70 KB na sličico, trki med avti ≈ 28, vožnja tekmecev ≈ 23). To je fizika in koda trkov (#608), zato se je ta poseg ne dotika; zmanjšala bi jih samo drugačna predstavitev podatkov z bitno enakim izidom.
- **Stalni test:** `tests/browser/gneca.test.mjs` (Jezero, 16 avtov, telefon 844×390, procesor 4× počasnejši, 10 s). Hitrost stroja izloči z isto vožnjo brez tekmecev (mediana sličice proti 10 ms), nato šteje sličice v času tega imenskega stroja. Referenca `gneca16` v `tests/golden/perf.json`: mediana 12,9 ms, p95 23,2, nad 16,7 ms 20,6 % (kontrolni zagon 26,2 %), nad 50 ms 1. Meji: delež nad 16,7 ms do 40,9 % (referenca × 1,5 + 10 točk), sličic nad 50 ms do 4; nad mejo meri še do dvakrat. Najdaljšo sličico samo izpiše (86 in 95 ms v dveh zagonih, v serijah zgoraj 54–199 ms: za mejo ni stabilna). Teče ob spremembi `js/core.js`, `js/game.js`, `js/render.js`.

### Proračun risanja po spoju z `main` (odločitev O-1-22, #1319)

Odločitev (Matej prek koordinacije, 1. 12.): spoji svež `main` in proračun izmeri znova; proračuna in referenc ne dvigaj.

- **Popravek prejšnje ugotovitve:** pravilo za redkejši izračun oddaljenih tekmecev pri 16–30 avtih (`fffd06d`) je bilo na veji umaknjeno že z `4a17ade`; vzrok rdečega testa ni bilo.
- **Pravi vzrok:** `tests/browser/perf.test.mjs` vozi zasejano dirko, učinki in dirka pa si delijo `Math.random`. Dve spremembi sta jemali drugačno število naključnih števil, zato je dirka tekla drugače in so najbolj zasedeni vzorci padli tja, kjer je v kadru več tekmecev (vzorec je bil drugje, sličica ni bila dražja):
  1. redkejši dim ob startu (O-30-12, O-1-2): redčenje je spremenilo število izpuščenih oblačkov. Zdaj se vsak oblaček izžreba kot prej in se izpusti enak delež; videz in odločitvi nespremenjeni.
  2. združevanje malih delov tekmecev (O-30-1): nove mreže je knjižnica poimenovala iz `Math.random`. Zdaj se poimenujejo iz lastnega generatorja (`ownRnd`), združevanje ostane vklopljeno.
- **Izmerjeno** (klici povprečno (največ), oglišča povprečno (največ)); meja 300 klicev, 900 tisoč oglišč:

| Proga | `main` | po spoju, prej | po popravkih |
| --- | --- | --- | --- |
| Kotor | 219 (264), 693k (887k) | 218 (310), 728k (1031k) | 205 (259), 693k (887k) |
| Río Hondo | 214 (286), 676k (833k) | 188 (255), 680k (907k) | 190 (239), 677k (835k) |

- V isti sličici združevanje zniža klice (Kotor, šest vzorcev: 147–288 namesto 156–303) in pusti oglišča enaka. Proračun in reference so nespremenjeni.

## 3. 12.: risanje tekmecev, manj JS (#1319)

Naloga: manj klicev risanja in manj JS pri 16–24 avtih na telefonu, brez vidne spremembe; fizika vožnje, vožnja tekmecev in trki nespremenjeni. #1180 (lastnik biketraveler) se tega ne dotika: njegov preostanek so smeti v `stepCS` (fizika).

- **Matrike enkrat na sličico** (`js/render.js`, `sceneMW`, `sceneDraw`): matrike scene so se izračunale dvakrat. `cbSync` je za vsako kolo, luč in senco tekmeca znova izračunal njegovo skupino in karoserijo, knjižnica pa je ob risanju še enkrat šla čez vso sceno. Zdaj se scena izračuna enkrat pred `cbSync`, ta matrike le prebere, risanje pa poteka brez drugega prehoda. Vmes se nič ne premakne (`flush` delcev polni le medpomnilnike; `geoWarm` riše kot prej). Slika je enaka do pike. Stikalo `noOnce` vrne stari način.
- **Izmerjeno** (Jezero, 15 tekmecev, procesor 4× počasnejši, 12 s, `--mesto=0`, profil s skupnim časom): `cbSync` 0,23 → pod 0,1 ms na sličico, risanje knjižnice 9,6 → 8,5 ms. Od tega se 0,7 ms prehoda scene le preseli v `sceneMW`, ostane pa okoli 0,3–0,5 ms manj JS. V navadnih izmeničnih vožnjah je risanje trajalo 10,4/10,6 ms po starem in 10,0/10,4 ms po novem, sličica okoli 17,4 ms; razlika je v šumu. Klici risanja so nespremenjeni (135–136).
- **Test:** `tests/browser/carcull.test.mjs` primerja tekmece, premaknjene za 0,35 m, v prvi sličici po premiku: na nov način in s `noOnce`, razlike ni nobene. Če prehod scene manjka, pade test prve sličice z `geoWarm` (886 tisoč pik razlike).
- **Narejeno 8. 12. (spodaj).** Prvotni zapis: številke na strehah v enem klicu (pri 16–24 avtih do 7–15 klicev manj). Številka je prosojna, zato knjižnica vsako posebej uvrsti med prosojne stvari po oddaljenosti. Ena skupna mreža bi spremenila vrstni red proti dimu, pršcu in sijem luči, ki so pred številko. Tam bi se slika lahko spremenila (pravilneje, a vidno), zato je to vprašanje za Mateja.
- **Ne pomaga:** nadaljnje krajšanje prehoda scene. V gneči ima scena okoli 650 predmetov, prehod traja 0,02 ms brez upočasnitve. Senčni prehod (`sm.render`, 1,5 ms) bi se skrajšal samo z drugačnimi sencami tekmecev, kar se vidi.

## 8. 12.: številke na strehah v enem klicu risanja (kartica gneca-1319-stevilke-0712, #1319)

Matejeva odločitev 8. 12.: da. Prej je bila številka vsakega avta svoj klic risanja (reli avto tri: streha in obe strani), ker ima vsaka svojo teksturo.

- **Kako** (`js/render.js`, `cbSync`, `cbNumLay`, `cbNumDraw`): vse številke so plasti ene teksture (`DataTexture2DArray`, iste pike, isto glajenje in mipmape kot posamezne), ploščice vseh avtov v prizoru pa ena mreža, sestavljena vsako sličico v koordinatah sveta (kot zadnje luči). Velja tudi za igralčev avto. Izvirna ploščica ostane na avtu, na plasti, ki je kamera ne riše. Posebej se rišejo kot prej: oddaljeni avti (rišejo se kot oddaljena mreža), številka s spremenjenim materialom in vse brez WebGL 2. Stikalo `noNumBatch` vrne stari način (`noBatch` prav tako).
- **Vrstni red prosojnih stvari, preverjeno v igri** (16 avtov; Jezero, Monako, Spa, Toskana, Sepang; suho in dež, dan in noč; podrobnosti nizke in visoke): na avtih so z `renderOrder` 0 prosojne samo številke same. Vse drugo prosojno ima višji red in se je že prej vedno risalo za številkami: suha črta 0,25, obraba ceste 0,5, sence pod avti in sledi gum 1–2, dim, pršec, iskre in siji luči 3–8, napisi nad avti 4. Skrb iz zapisa 3. 12. (dim, pršec, siji) torej ne drži. Z redom 0 so prosojne še talne plasti nekaterih prog (Toskana: robna črta, robnik); te ležijo na tleh pod avti. Skupna mreža ima red 0,1: vedno za talnimi plastmi in pred vsem drugim. Številke so v mreži zapisane od daleč proti blizu, po istem ključu, kot jih razvršča knjižnica, zato je vrstni red med njimi enak.
- **Izmerjeno** (16 avtov, 844×390, klici risanja prej → potem; pogled izza avta / od zgoraj na polje): Spa 200 → 192 / 276 → 259, Toskana v dežju 172 → 164 / 243 → 226, Monako ponoči s formulami 159 → 153 / 307 → 292, Jezero 133 → 125 / 212 → 195. Torej 6–8 klicev manj izza avta in 15–17, ko je v pogledu vse polje.
- **Slika:** v 11 od 12 primerjanih pogledov ni razlike niti v eni piki. Na Spaju od zgoraj se razlikujeta 2 piki (največ 8/255) na strehi oddaljenega avta; ni od glajenja teksture (enako pri najbližji piki), verjetno zaokroževanje globine 12 mm nad streho. Stara združitev malih delov da v istem pogledu 8 razlik.
- **Test:** `tests/browser/carcull.test.mjs` (Spa, pogled izza avta): vsaj 4 klici manj kot z `noNumBatch`, slika enaka do pike.

## 8. 12. (drugi korak): oddaljena mreža v posnetku in snopi žarometov v enem klicu (#1319)

- **Napaka, dvojno risanje** (`js/render.js`, `farStep`): v posnetku brez `crowd` (kamera na startu, fotografski način, pogled od zgoraj) je pogoj za oddaljeno mrežo dal `undefined` namesto `false`. Knjižnica skrije samo `visible === false`, zato se je na NIZKI ob vsakem celem tekmecu risala še njegova oddaljena mreža, v glavnem in v senčnem prehodu (2 klica in ~3900 oglišč na tekmeca). Zdaj je pogoj vedno `true` ali `false`. Na sliki se oddaljena mreža skriva v celem avtu; v pogledu izza avta se ni risala.
- **Snopi žarometov** (`cbBeam`, `cbSync`): ponoči in v mraku je bil snop vsakega avta svoj klic. Zdaj so ploščice vseh avtov v prizoru ena mreža, sestavljena vsako sličico v koordinatah sveta (kot zadnje luči): ista tekstura in isti seštevalni material, moč posameznega avta (ena luč: 0,55) je v barvi oglišč, kar je pri seštevanju ista vsota kot prej prosojnost. Riše se tik za sencami pod avti in lužami (`renderOrder` 1,0001); prej je bil vrstni red proti skupni mreži senc odvisen od razdalje. Stikalo za teste: `noBeamBatch`.
- **Izmerjeno** (16 avtov, formule, 844×390, NIZKA; klici / oglišča): Monako ponoči izza avta 153 / 798 tisoč → 147 / 798 tisoč; od zgoraj na polje 275 / 1,00 mio → 230 / 943 tisoč (30 klicev dvojno risanje, 15 snopi).
- **Slika** (snopi posamič proti združenim, ista sličica): Monako ponoči izza avta 3 pike od 329 tisoč, največ 1/255; od zgoraj 3 pike, največ 9/255; Spa ponoči v dežju 1 in 2 piki (1/255 in 9/255).
- **Test:** `tests/browser/carcull.test.mjs`: v posnetku se ob nobenem tekmecu ne riše oddaljena mreža.
- **Ostaja:** od zgoraj na Monako ponoči 943 tisoč oglišč (nad ~900 tisoč; svet 486 tisoč, gledalci 126 tisoč, tekmec ~3300). Na bližnjega tekmeca 4 klici (karoserija, deli, formuli krilo in loputa) in senčni prehod; karoserije in delov ne združujemo, ker to sega v Trke #608.

## 9. 12.: oglišča v pogledu od zgoraj, samo meritev in možnosti (#1319)

Koda se ni spremenila; čaka Matejevo odločitev (videz).

- **Izza avta (edina kamera vožnje, to meri `tests/browser/perf.test.mjs`) je vse pod mejo:** Monako ponoči 147 klicev / 798 tisoč oglišč, Batangas 231 / 880 tisoč, Sa Calobra 244 / 861 tisoč, Kotor 202 / 702 tisoč, Spa 218 / 607 tisoč (16 avtov, formule, noč, NIZKA, 844×390).
- **Od zgoraj na polje** (posnetek: kamera na startu, fotografski način; 90 m za avtom, 30 m nad njim) mejo presegata Monako 228 / 929 tisoč in Batangas 270 / 926 tisoč; Kotor 838, Sa Calobra 829, Spa 680 tisoč.
- **Kam gredo oglišča (Monako):** svet ~790 tisoč (od tega gledalci ~112 tisoč, senčni prehod sveta ~87 tisoč), avti ~139 tisoč: karoserija tekmeca 2334 × 15 v glavnem in še enkrat v senčnem prehodu, deli 948 × 15, kolesa 612 × 60, igralec ~10 tisoč. Monako je zamrznjen, sveta ne spreminjamo.
- **Sence se ponoči vidijo** (brez luči, ki meče sence, se izza avta spremeni 64 tisoč pik, od zgoraj 27 tisoč, največ 47/255), zato senčnega prehoda ni mogoče izpustiti brez spremembe videza. Prihranka, ki se ne bi videl, nisem našel.
- **Možnosti za odločitev** (levo zdaj, desno B; spodaj 4-kratna povečava):
  - **A, brez spremembe:** meja velja za pogled izza avta in tam drži; posnetek od zgoraj ostane pri ~930 tisoč.
  - **B, oddaljena mreža tudi v posnetku na startu** (ne v fotografskem načinu): tekmeci za 8 najbližjimi kameri in dlje od 33 m. Monako 201 / 890 tisoč, Batangas 243 / 887 tisoč. Oddaljeni avti so v povečavi malo svetlejši in brez drobnih delov (642 oziroma 688 pik razlike od 329 tisoč). Slike: `docs/slike/gneca-posnetek-monako.webp`, `docs/slike/gneca-posnetek-batangas.webp`.
  - **C, kot B, a že za 4 najbližjimi:** Monako 195 / 881 tisoč, Batangas 232 / 874 tisoč; razlika sega bliže kameri.
- **3. 12., po spoju s svežim `main` (7642d2a).** Jezero, 16 avtov, 10 s, `--kup=14 --sklad=1`: `_qMain` ni več med 14 največjimi porabniki; ostanejo `stepCS` 38,6 + 14,2 KB na sličico, three.js pri izrisu ≈ 30,6 + 11,9, `kCollide` 23,9, `aiDrive` 22,3, `updateCars` 11,8, `Race._tow` 11,8. Povezani testi 47 od 47.
## 22. 12.: `main` proti PR v gneči, ista dirka (#1319)

16 avtov, telefon 844×390, NIZKA, za avtom; klici risanja in oglišča, `main` → PR. Dirka (položaji avtov) enaka.

| Prizor | Klici | Oglišča |
|---|---|---|
| Spa, dan (12 s) | 240 → 207 | 474.786 → 474.798 |
| Spa, noč (12 s) | 256 → 218 | 537.086 → 537.170 |
| Nürburgring, dan (2, 10, 14 s) | 172, 141, 174 → 162, 130, 163 | +6 |
| Killarney, noč (2, 10, 14 s) | 170, 173, 158 → 165, 168, 151 | +24 do +36 |

Nova pot risanja proti stari v istem prizoru: večinoma 0–6 pik razlike od 329.160, največ 733 pik za 2/255. Sledi gum enake do bita. Vidna je samo odobrena sprememba dima (O-1-2, O-30-12).

![Spa v gneči, zdaj in potem](slike/gneca-klici-spa.webp)

## 9. 12.: Spa z 1, 8, 16, 24 avti; indeks poizvedbe proge (#1318)
Meritev `tools/gneca-slicica.mjs --proga=spa --tekmeci=0,7,15,23 --mesto=0 --sek=10 --kup=1` (telefon 844×390, dušenje 4×, leteči start, 10 s od 0,5 s); `main` e038c49 in veja fe99c4d v isti seriji, ena za drugo. Sličica ms (p95), fizika na korak ms, hitrost dirke, klici, oglišča v tisočih, največji porabnik KB na sličico.
| avtov | `main` | veja |
| 1 | 34,0 (57,4); 0,47; 100 %; 138; 291; `show` 26,5 | 38,5 (60,0); 0,47; 97 %; 137; 290; `show` 33,3 |
| 8 | 51,6 (80,7); 1,69; 84 %; 208; 445; `stepCS` 124,9 | 51,2 (79,3); 1,52; 86 %; 206; 440; `stepCS` 160,4 |
| 16 | 60,0 (97,2); 2,70; 69 %; 231; 540; `stepCS` 215,1 | 54,7 (88,9); 2,09; 78 %; 228; 530; `stepCS` 175,0 |
| 24 | 53,5 (87,6); 2,25; 80 %; 173; 404; `_qMain` 121,4 | 46,4 (70,6); 1,54; 91 %; 170; 387; `sfx` 42,8 |
- **Vzrok, najden 9. 12.** Celoštevilski namig poizvedbe proge je včasih prišel kot ulomek (isto število, druga oblika v pogonu). Polji `i` in `a` rezultata sta zato postali ulomka (`--trace-generalization`: `_qMain`, +13 oblik), koda `query`/`_qMain` se je ponavljala v razveljavitvah in tekla v počasnejšem načinu, ki vsako število zapakira. Pri 24 avtih na Spa je to dalo ≈ 120–127 KB smeti na sličico (sklad: `stepCS` 64, `wallCollide` 51, `_step` 16 KB).
- **Popravek** (`js/core.js`). `query` celoštevilski namig spremeni v malo celo število (`hint | 0`, isto število), `_qMain` indeks prav tako, `out.i` piše ta indeks. Izračun je isti, golden in testi fizike so zeleni. `_qMain` po popravku ni več med največjimi porabniki (`--od=8`, 24 avtov).
- **Učinek.** Pri 16–24 avtih je fizika na korak krajša za 23–32 %, sličica za 5–7 ms, hitrost dirke višja za 9–11 točk. Pri 1 in 8 avtih je razlika v razponu zagonov (stroj je 9. 12. počasnejši kot 28. 11. in 3. 12.; primerjava samo znotraj serije). Klici risanja (≤ 231) in oglišča (≤ 606 tisoč) so pod mejo 300 / 900 tisoč.
- **Iz #1192 (meritve 1/8/16/24, PR ostane odprt).** Spa je bila že 28. 11. edina proga, kjer gneča zraste: 17,8 / 20,9 / 25,2 / 23,0 ms (klici 149 / 192 / 227 / 176); Jezero in Monaco ostaneta ob 16,7 ms. Korak v Node 3. 12. (ms, 1 / 8 / 16 / 24 avtov): Spa 0,024 / 0,105 / 0,119 / 0,188, Jezero 0,012 / 0,076 / 0,078 / 0,114, Monaco 0,012 / 0,073 / 0,081 / 0,117. Najdražja mesta: `stepCS`, `aiControl`/`aiDrive`, `Track.query`, `wallCollide`, pari trkov, `_tow`. Predlogi #1192 in stanje: (1) cenejše risanje oddaljenih tekmecev — #1319; (2) razbitje spirale časa sličice samo za tekmece — brez PR; (3) preprostejši model oddaljenih tekmecev — brez PR, odločitev uporabnika; (4) predpomnilnik `Track.query` — #1214 zaprt, ta popravek poceni isto poizvedbo brez predpomnilnika; (5) `BIG_FIELD` 16 → 8 in (6) `LOD.min` pod 30 (≈ 4 %) spremenita vožnjo tekmecev, odločitev uporabnika. Linearnost varuje `tests/gneca.test.js`.
- **Ostane.** `stepCS` 125–215 KB na sličico pri 8–16 avtih (#1180), `aiDrive` ≈ 50 KB, three.js pri izrisu ≈ 26 KB.
