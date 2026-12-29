# Nova fizika: meritve treh referenčnih videov

**Viri**:
- **V1**: 44 min, 13 dirk, vsi trije razredi. Release `novaproga`, `dirkaa.mp4`.
- **V2**: berljivih 5,3 min, ena dirka s formulo. Datoteka je po 317 s prekinjena. Release `dirkalnaigra`, `dirkaaaa.mp4`.
- **V3**: 35 min, 8 dirk, mestni in turni. Release `Dirkaaaa`, `dirkaaaaa.mp4`.

**Način igre**: vsi trije videi so v celoti **single player** (kariera, izmišljeni AI tekmeci, ikona platforme samo ob igralcu). Multiplayer odsekov ni, zato so **vse meritve tekmecev veljavne**, tudi tiste iz V1.

Oznake: p10 / p50 / p90, n je število ovinkov ali dogodkov. Enote so SI, ay in pojemki v g.

## Negotovost (velja za vse spodaj)
- **Hitrost**: ±10 % (V2, V3 odometrija tal, preverjena na talnih oznakah na 1–3 %), ±10–15 % (V1 minimapa). Absolutni metri dodatno ±10 % zaradi širine avta (mestni 1,75 m, turni 1,85 m, formula 1,75 m).
- **ω kamere**: ±5 % (zaprtje kroga), na progi C ±10 %.
- **ay = v·ω**: skupno ±15 %.
- **Pojemek** (največji, povprečen čez 0,5 s): ±20 %.
- **Zasuk avta proti kameri**: ±30 % (predloga) oziroma ±8° (vizualno).

## 1. Igralčev avto po razredih

| Količina | Mestni (V1 + V3) | Turni (V1 + V3) | Formula (V2, zanesljivo) | Formula (V1, zgornja meja) |
|---|---|---|---|---|
| Hitrost v vrhu ovinka | 13 / 18,6 / 25 m/s (n = 133) | 15 / 21,5 / 27 (213) | 16 / 21,7 / 31 (59) | 28 / 35 / 39 (19)* |
| Hitrost vstop → najnižja (p50) | 24,3 → 16,5 | 27,1 → 19,3 | 22,6 → 17,9 | 37 → 27* |
| ω v vrhu ovinka | 36 / 58 / 84 °/s (169) | 34 / 61 / 80 (241) | 36 / 51 / 62 (79) | 37 / 70 / 120 (58) |
| **ay v vrhu ovinka** | **1,28 / 1,86 / 2,54 g** (133) | **1,45 / 2,20 / 2,93 g** (213) | **1,63 / 1,94 / 2,45 g** (59) | 2,25 / 3,65 / 5,1 g (19)* |
| **τ63 gradnje ω** (vstop v ovinek) | 0,22 / **0,83** / 3,6 s (169) | 0,20 / **0,70** / 2,6 s (241) | 0,39 / **0,97** / 6 s (79) | 0,20 / 0,53 / 1,8 s (58) |
| Dvig ω 10→90 % | 0,37 / 1,5 / 4,0 s | 0,33 / 1,4 / 2,9 s | 0,72 / 1,6 / 6,6 s | 0,3 / 0,8 / 2,4 s |
| **Pojemek** (0,5 s) | 0,56 / **1,04** / 1,95 g (129) | 0,74 / **1,19** / 1,85 g (213) | 0,52 / **0,83** / 1,86 g (43) | 1,0 / 2,3 / 3,5 g (17)* |
| Zaviranje: trajanje / razdalja (p50) | 1,6 s / 33 m | 1,6 s / 36 m | 1,5 s / 34 m | — |
| **Zasuk avta proti kameri** | ≈ 0,3°/(°/s), predloga 0,18–0,35, v fazi z ω | **0,25–0,37°/(°/s)**, pri > 50 °/s **21–23°** (n = 1367), zamik < 0,1 s | **≈ 0,85°/(°/s)**, pri > 50 °/s **≈ 45°**, **prehiteva ω za 0,2–0,3 s** | ≈ 0,33°/(°/s) vizualno, v fazi |

\*V1 formula: minimapa je pokrivala le 34 % časa (večinoma hitri deli), faktor ω je bil 1,40. Vrednosti so pristranske navzgor in jih ne uporabljaj.

**Največji ay (p90)**: mestni ≈ 2,5 g, turni ≈ 2,9 g, formula ≈ 2,5 g (V2). Na isti progi je turni ≈ 1,15–1,2× hitrejši od mestnega.

**Gradnja ω**: τ63 je 0,7–1,0 s (p50), najhitrejši vstopi pa 0,2 s. To je večinoma hitrost zavijanja voznika. Zgornja meja odziva vozila je τ ≤ 0,2 s.

### Zasuk avta proti kameri: zakaj 0,37 (V1) proti 0,85 (V2) in kaj kaže V3
1. **V3 potrjuje V1**: turni 0,28 (n = 736 vzorcev nad 50 °/s, p50 21°), mestni ≈ 0,3, vse v fazi z ω. V1 in V3 skupaj dajo 6 meritev v dveh razredih z dvema avtoma in istim rezultatom (0,25–0,37).
2. **V2 je drug avto in drug razred**: formula iz kasnejše sezone (nov, hitrejši model). V1 formula je bila juniorska formula (≈ 0,33, v fazi). Razlika je torej vezana na **ta en avto ali to sejo**, ne na metodo. Obe formuli sem ocenil vizualno na enak način.
3. **Kaj zasuk pravzaprav meri**: pri veriženem trku v V3 (1898 s) se avto zasuče ≈ 90°, kamera pa le 16°. **Kamera sledi smeri gibanja ali proge, ne smeri avta.** Zasuk avta proti kameri je zato pretežno **kot zdrsa** (smer avta proti smeri gibanja), z manjšim deležem zakasnitve kamere.
4. **Posledica**: pri V1 in V3 avto v ustaljenem ovinku drsi za ≈ 0,3° na °/s (20–25° pri 70 °/s), zdrs pa raste skupaj z ω (podkrmarjenje ali nevtralno, arkadno). Pri V2 se zasuk zgradi **pred** ω (pri ω = 6 °/s je že 15°) in zraste do 45–50°. Zadek gre ven prvi, kar je **preveliko krmarjenje ali drsenje**. Temu ustreza tudi nižji ω (51 °/s) pri podobnem ay.
5. **Priporočilo**: za privzeto vožnjo uporabi **≈ 0,3°/(°/s), v fazi**. Vedenje iz V2 je posebnost enega avta, ki jo lahko uporabiš kot »bolj drseč« razred.

## 2. Trava, robniki, boksi

| Količina | Vrednost | Vir, n |
|---|---|---|
| Trajanje izleta | p50 0,45–0,47 s, največ 1,2 s (V1) oziroma 3 s (V3) | V1 17, V2 2, V3 13 |
| **Pojemek na travi** (turni) | p50 **0,40 g** proti 0,27 g v ovinkih brez trave, torej **dodatnih ≈ 0,1–0,15 g** | V3, n = 13 / 373 |
| Nemir (rms ω) | **1,4–1,85×** (5,5 → 9–10 °/s) | V1, V3 |
| Vrnitev na cesto | < 1 s | vsi |
| Robniki | nagib 2–5°, kratek poskok, brez opazne spremembe smeri | V1, V2 |
| Boksi (formula) | krog z boksom +12 s (53,3 proti 41 s), popravilo, gume, gorivo | V2 |

## 3. Trki med avti (70 dogodkov, potrjeno na sličicah, večinoma bok ob bok)

| Količina | Mestni (15) | Turni (40) | Formula (15) | Vsi |
|---|---|---|---|---|
| Skok ω p50 / p90 | 33 / 49 °/s | 30 / 43 °/s | 32 / 62 °/s | **30 / 50 °/s** |
| Sprememba smeri p50 / p90 | 2,5° / 5,8° | 2,2° / 7,8° | 3,7° / 9,5° | **2,4° / 7,8°** |
| Poravnava p10 / p50 / p90 | 0,4 / 1,5 / 2,6 s | 0,2 / 0,8 / 2,0 s | 0,3 / 1,2 / 2,5 s | **0,2 / 1,0 / 2,4 s** |
| Izguba hitrosti p50 / p90 | 1,0 / 5,1 m/s (12) | 2,0 / 5,3 (25) | 1,1 / 5,1 (6) | **1,4 / 5,3 m/s** (43) |
| **Bočna hitrost odboja** | — | — | — | **neto ≈ 1–1,5 m/s, največ ≈ 3,5 m/s** (V3, n = 22, nad šumom 1,5 m/s) |
| Močan trk v skupino | zasuk 30–40°, poravnava 0,5–0,7 s (V1); verižni trk ob ogradi: 90° bočno, ≈ 1,6 s stoji, 3 s do 23 m/s (V3) | | | |

## 4. AI tekmeci (samo single player, to so vsi odseki)

| Količina | Vrednost | Vir, n |
|---|---|---|
| **Razmik v koloni** (zadek do zadka) | p25 / p50 / p75 = **1,1 / 1,33 / 1,75 dolžine avta**, ≈ **0,2 s** (0,15–0,3) | V2 oznake, n = 381 |
| | 1–3 dolžine, 0,2–0,5 s (vizualno); središče–središče ≈ 1,5 dolžine (minimapa, groba) | V1, V3 |
| Najbližji tekmec spredaj | 0,7 / 1,3 / 1,8 dolžine | V2 |
| **Tekmec ob igralcu** | **23–33 % časa** (mestni 33 %, turni 23 %, formula 23 %, V1 25–35 %) | V1 + V2 + V3, ≈ 100 slik + oznake |
| Dva AI vstric | 12 % časa z oznakami | V2 |
| **Prehitevanja AI–AI** (12 avtov) | **7,6–10,8 na minuto, p50 ≈ 9–10/min** (≈ 1 na AI na minuto) | V2 1 dirka, V3 6 dirk |
| Ponovno prehitevanje v 10 s | 0–6 na dirko (≈ 10 % prehitevanj) | V2, V3 |
| **Razvlečenje polja** (vseh 12) | **2–3 s na začetku, +0,5–1 s na krog**; po 4–5 krogih 3–7 s. Dolga dirka s formulo po boksih: 18–21 s (stabilno) | V1 4 dirke, V2, V3 5 dirk |
| Hitrost AI proti igralcu | p50 24,3 proti 24,5 m/s; razlika p10 / p50 / p90 = −2,3 / −0,2 / +1,7 m/s | V2 (61 sledi) |
| Pojemek AI | p50 ≈ 1,0 g (šumno) | V2, n = 38 |
| Gumijasti trak | **ni dokazan**: polje se počasi razvleka in se ne krči, je pa zelo skupaj (izenačene hitrosti). Ali AI čakajo zadnje, iz videov ni mogoče ločiti | |

- **Linija in vedenje** (opazovanje na slikah, ni merjeno): AI vozijo v koloni po idealni liniji, čez robnike, v ovinke 2–3 vstric. Ob igralcu se ne umaknejo in se drgnejo bok ob bok, vrat ne zapirajo namerno. Zavirajo z ognjem iz izpuha.
- **Napake AI**: izleti čez robnik ali na travo oziroma pesek in verižni trki več avtov ob ogradi (V3 1897 s).
- **Česa ni bilo mogoče izmeriti**: kje točno AI prehitevajo (kasnejše zaviranje, notranja linija, zavetrje), ker seznam mest ne pove kraja, pike na minimapi pa se zlijejo.

## 5. Kje se videi ne ujemajo

1. **Zasuk avta proti kameri, formula**: V2 0,85°/(°/s), prehiteva ω. V1 formula ≈ 0,33, V1 in V3 mestni in turni 0,25–0,37, vsi v fazi. Pojasnilo je drug avto (in morda drugačna nastavitev), glej §1.
2. **ay formule**: V1 3,65 g proti V2 1,94 g. V1 je pristranska meritev (34 % pokritost, hitri deli, faktor ω 1,40), V2 je zanesljiva.
3. **Zaviranje formule**: V1 2,3 g (n = 17, pristransko) proti V2 0,83 g (n = 43). Velja V2.
4. **ω v vrhu ovinka, formula**: V1 70 °/s proti V2 51 °/s. Gre za druge proge, ki so v V1 bolj zgoščene (C).
5. **Faktor zaprtja kroga**: proga C ima 1,31–1,45 (V1, V3), ostale 0,90–1,10. Iste proge se ponavljajo, zato gre za lastnost proge in metode (bližnja drevesa v pasu neba), ne za razliko med videi.
6. **Poravnava po trku**: mestni 1,5 s, turni 0,8 s. V1 je bil zanje skupno 1,2 s. Razlika je v okviru razpona (p10–p90 0,2–2,6 s).
7. **Razvlečenje polja**: V1 4–7 s po 4 krogih, V3 3–5 s. V3 ima več kratkih dirk (3 krogi). Vzroka za razliko ni bilo mogoče določiti.
8. **V2 je prekinjen**: od deklariranih 44 min je berljivih le 5,3 min. Formula je zato izmerjena na eni dirki in eni progi.

Metode (seja 27. 10. 2026, analiza v ločenem pomočniku, skripte niso v repozitoriju): ω kamere iz premika točk neba z odštevanjem paralakse, umerjeno na zaprtje kroga (360° na krog), goriščna razdalja 390 px pri širini 960 (vidno polje ≈ 102°); hitrost iz belih talnih oznak (štartna mreža, ciljna črta) v širinah avta W, iz pike na zemljevidu (V1) in iz odometrije ceste ob avtu (V2, V3; preverjeno na ciljni črti 1–3 %); zasuk avta proti kameri iz predlog na lastnem avtu (streha, odbijač) in vizualno; trki iz padca številke poškodb in skoka ω, potrjeni na sličicah; tekmeci iz oznak z imeni nad avti (razdalja), seznama mest (OCR, prehitevanja) in zemljevida. Svet v videih je glede na avte zgoščen (ovinki 10–40 m pri 17–35 m/s), zato primerjaj v g, °/s in dolžinah avta, ne v metrih proge.

## 6. Primerjava z igro (nova fizika, stanje 27. 10. 2026, po uglaševanju)

Merjeno z orodji v `tools/nova/` (opis v `docs/kazalo.md`). Proge za `cam.js`: Bathurst, Spa, Suzuka, Monaco, Red Bull Ring, Detroit (igralec na avtopilotu, pomoč visoka); za `train.js` in `pack.js` še Montreal in Townsville.

| Količina | Video | Igra, nova fizika | Klasična | Orodje |
|---|---|---|---|---|
| Zasuk avta proti kameri za avtom | 0,25–0,37°/(°/s), > 50 °/s p50 21°, v fazi z ω | naklon 0,27–0,33, > 50 °/s p50 20,6–23,1°, p95 28–29,5° (mestni, turni, formula, prototip, tovornjak, muscle, mali) | 0,64, p50 42° | `cam.js` |
| Od tega pravi zdrs | pretežno zdrs, zamik kamere < 0,1 s | zdrs > 50 °/s p50 16–18,6° (72–80 % zasuka), v fazi (0,3 s v zavoj že 70 % ustaljenega); kamera 0,08 s za smerjo vožnje | zdrs p50 24,5° | `cam.js`, `nova.test.js` |
| Ustaljen zdrs na °/s | ≈ 0,3 s | 0,31–0,38 s (plošča, 70–140 km/h) | 0,35–0,6 s | `nova.test.js` |
| Drseči slog (izbira) | V2 formula: 0,85°/(°/s), ≈ 45°, prehiteva ω | formula: naklon 0,77, > 50 °/s p50 51°, zdrs p50 46°; 0,25 s v zavoj 24° (običajni 6°) | — | `cam.js SL=1`, `nova.test.js` |
| Polni zasuk na gumbih (visoka pomoč) | — | 21–26° (60–160 km/h, vsi razredi), brez vrtenja; nizka pomoč 110 km/h do 23° | | `tune.js` |
| ay na meji (cesta) | mestni p90 2,5 g, turni p90 2,9 g | 2,0–2,4 g (cestni), formula / prototip 2,4–3,0 g (nespremenjeno) | | `tune.js` |
| Zaviranje | p50 1,0–1,2 g (kratka, 1,6 s) | kot pri klasični (100–0 km/h 23,9 m) | | `nova.test.js` |
| Trava: pojemek | +0,1–0,15 g (turni) | dve kolesi +0,10–0,14 g (tovornjak +0,05), štiri +0,20–0,28 g | +0,20–0,25 / +0,37–0,47 g | `nova.test.js` |
| Trava: nemir (rms ω) | 1,4–1,85× | dve kolesi +2,2–4,3 °/s ob osnovi 2,9 °/s v dirki: 1,25–1,8×; štiri 1,7–3,2× | brez | `nova.test.js` |
| Slick gume na makadamu | — | formula in prototip na makadamskih etapah −1,4 … +1,8 % od klasične (prej 3–7 % počasneje) | | `races-nova.js` |
| Trk: skok ω / sprememba smeri / bočno / izguba hitrosti | 30 °/s / 2,4° / 1–1,5 m/s / 1,4 m/s | 35 °/s / smer vožnje 3,7° (telo 7,6°) / 1,2 m/s / 1,5 m/s | 70 °/s / 3,8° / 1,4 / 1,2 | `pack.js` |
| Razmik v koloni | p50 1,33 dolžine, ≈ 0,2 s | p25 / p50 / p75 2,3 / 3,3 / 5,3 dolžine, 0,25 / 0,36 / 0,55 s | 3,0 / 4,7 / 6,9 dolžine, 0,49 s | `train.js` |
| Tekmec ob igralcu | 23–33 % | 18 % (igralec v skupini) | 10 % | `train.js` |
| Prehitevanja AI–AI (12 avtov) | 7,6–10,8 na minuto, ≈ 0,8 na AI | 8,9 na minuto, 0,74 na AI (ponovno v 10 s 36 %) | 6,4–7,5 | `train.js` |
| Razvlečenje polja | 2–3 s na začetku, +0,5–1 s na krog (1,1–2,2 % kroga) | 3,5 s po 1. krogu, +1,16 % kroga na krog | +2,1 % | `train.js` |
| Robniki (tekmeci) | čez robnike na vrhu in izhodu | kolo na robniku 12 % časa (klasična < 1 %) | | `nova.test.js`, `sweep.js` |
| Dirke na vseh pravih progah | — | 210 dirk (suho, dež, formula, prototip, novejši avti): vse do cilja, brez NaN in vrtenj; zmagovalec > 3 % od klasične 7 (prej 15), mediana odstopanja 0,74 % | | `races-nova.js` |

Opombe k merjenju:
- `train.js` postavi igralca na avtopilotu na hitrost sredine polja (kot igralec na posnetku, ki vozi v skupini); prehitevanje šteje, ko par zamenja vrstni red za vsaj 1 s (`HOLD=2`: za 2 s; tako je prehitevanj okoli 15 % manj in manj vrnjenih). Na posnetku so razmiki merjeni ob igralcu na zaslonu (v počasnejših delih), zato so v dolžinah krajši; v sekundah je igra blizu (0,36 proti ≈ 0,2–0,3 s).
- Proge v igri so v resnični velikosti (krog 75–150 s), na posnetku zgoščene (41–53 s), zato je razvlečenje primerjano v % kroga.
- Zasuk pri nizki pomoči z avtopilotom (`cam.js AS=0`) ni primerljiv: avtopilot ni narejen za nizko pomoč (niha tudi brez zdrsa telesa).

## 7. Stanje in odprte točke

Prej narejeno (seja z meritvami): zadnja os močnejša (`NVK.balR` 1,08), zavore po obremenitvi osi (`NVK.brkF` + `NVASSIST.bb`), kontrola zdrsa zadnjih koles (`ts`, ne pri speljevanju), pomoč proti zdrsu od presežka nad ustaljenim (`att`, `k`), pri nizki pomoči pogonska kolesa v prazno izgubijo bočni oprijem (`sp`), privzeta višina težišča malih vozil, tekmeci na progah z `aiPace` enako hitri pri obeh fizikah, ponovitev dirke brez dviga na robniku.

Narejeno 27. 10. 2026 (odločitve uporabnika v tej seji: točka 1 »pravi zdrs + hitrejša kamera«, točka 2 »vlak po meritvah videa«, točka 3 »drseči slog kot izbira«):
1. **Pravi zdrs v ovinku** (od 24. 12. po zakonu Klasične, `Car.nvAt`; `attT` in `attMax` ostaneta samo pri drsečem slogu) (`NVK.attT` 0,3 s, `attLag` 0,05 s, `attMax` 0,45 rad; `Car.nvA`): telo avta se zasuka z nosom v zavoj za 0,3 s × hitrost zavijanja poti, v fazi z njo; sile gum se računajo v okviru, zasukanem nazaj za ta kot, zato so oprijem, volan, pomoč, hitrosti v ovinkih in tekmeci enaki kot prej. Pri parkiranju, vzvratni vožnji in vrtenju ga ni, v zraku ostane, ob postavitvi na cesto (`place`) se izbriše. Najprej preizkušen pristop z mehkejšimi zadnjimi gumami (vrh zdrsa po hitrosti) je dal pravi zdrs, a pot ovinka se je gradila 2× počasneje, avto je stal na protizavijanju in pri nizki pomoči zanesel do 55°: opuščen.
2. **Kamera za avtom pri novi fiziki** (`render.js`): sledi smeri vožnje (`h + beta`) s 12/s (zamik 0,08 s), vrti se največ 2,5 rad/s; klasična kot prej (`0,85 · beta`, 2,8/s).
3. **Trava** (`NVK.grassD` 0,55, `grB` 0,6, `grH` 0,03 m, `grK` 0,35): upor trave 55 % klasičnega, neravnine (stalno polje, ≈ 9 m narazen) sunejo kolo vstran in ga dvignejo (telo poskakuje).
4. **Slick gume na makadamu** (`NVK.slick` 0,7): bočni oprijem slick gum na rahli podlagi izgubi le 70 % tega, kar pri klasični (vleka ostane enaka).
5. **Tekmeci** (samo nova; `NVK.aiSpr` 0,6, `aiPush` 0,02, `aiFolM` 1,5 m): razpon hitrosti po težavnosti 60 % klasičnega (najhitrejši enak), za avtom pred seboj 2 % hitreje, sledenje 1,5 m za odbijačem.
6. **Drseči slog** (Nastavitve → Slog nove fizike: Običajen / Drseč; samo igralčev avto, `Car.nvSl`, `NVK.slide`): zasuk 0,8 s × zavijanje, ki ga zahteva volan (prehiteva pot, do 43°), zadnja os enako močna kot sprednja.
7. Orodja: `train.js` (nov), `cam.js` (koliko zasuka je zdrs, `SL`, kamera kot v igri), `pack.js` (smer vožnje ob trku), `tune.js` (`SL`).

Preverjeno: golden (336, klasična bit za bitom enaka), `nova.test.js` (28: zdrs v fazi in po °/s, drseči slog, trava, slick gume, razpon tekmecev, polni zasuk 15–32°), `browser/nova.test.mjs` (11: vrstica Slog nove fizike v slovenščini in angleščini, drseči slog samo na igralčevem avtu), `races-nova.js` na vseh 42 pravih progah (210 dirk: vse do cilja, brez NaN, 0 vrtenj; zunaj ±3 % od klasične 7, prej 15), `sweep.js` po razredih (formula, prototip, tovornjak, muscle, PICO, MIŠKA; 300 s na vsaki progi: zdrsov nad 40° nič, krogi 0,98–1,0 klasične, dotiki med avti pri formuli in prototipu ≈ klasična (prej 30 % manj), pri ostalih 47–62 % klasične), `tune.js` (visoka, srednja, nizka pomoč, brez vrtenja razen MRAVLJE pri nizki pomoči in zaviranju v ovinku, kot prej), čas fizike 100 avtov enak (`bench.js`).

Odprto:
1. **Vlak v dolžinah**: razmik p50 3,3 dolžine (video 1,33), tekmec ob igralcu 18 % (video 23–33 %). V sekundah je igra blizu (0,36 s). Ožje bi pomenilo več dotikov (pri `aiFolM` 0 je dotikov formul 2,2× klasičnih).
2. **Hitrejši na gorskih cestah**: Sani, Vršič (−4 %), Crystal Palace z novejšimi avti (−4 %), Harju z novejšimi avti in Tianmen v dežju (−3 %) so z novo fiziko hitrejši od klasične (bilo že prej).
3. **Formula na strmem makadamu** (Moki, Harju): po trku z bližnjim avtom včasih obstane na robu ≈ 8 s (vrtenje koles v prazno v klancu), nato reševanje; 0–2 na dirko, tudi pred to sejo.
4. **Nizka pomoč z avtopilotom** (`cam.js AS=0`) niha; igralec z nizko pomočjo na plošči je v redu (polni zasuk 21–26°), preveri na telefonu.
5. Prednja kolesa so na sliki zasukana glede na telo (ne protizavijajo v zdrsu); po želji bi lahko kazala smer gum.

## 8. Tekmeci in trki ločeno od fizike (28. 10. 2026)

Po preizkusu uporabnik ostaja pri klasični fiziki. Nastavitve tekmecev in trkov so zato neodvisne od fizike (Nastavitve: kategorija »Preizkus: tekmeci in trki«, opis v `docs/igra.md`, razdelek »Preizkus: tekmeci in trki«; `Core.setTest`, `TX`). Privzeto je vse kot prej. Meritve so z `tools/nova/train.js` (8 prog × 4 krogi, 12 tekmecev, igralec na avtopilotu v skupini), `pack.js` (8 prog × 150 s) in `sweep.js` (12 prog × 400 s, mešano polje).

**Tekmeci.** Kolono oblikujejo nastavitve tekmecev, ne fizika: klasična fizika z nastavitvami nove da skoraj enako kolono kot nova.

| | Klasična | Klasična + nastavitve nove | Nova | Video |
|---|---|---|---|---|
| Razmik v koloni (mediana) | 4,6 dolžine, 0,49 s | 3,3 dolžine, 0,35 s | 3,3 dolžine, 0,36 s | 1,33 dolžine, ≈ 0,2 s |
| Tekmec ob igralcu | 11 % | 19 % | 17 % | 23–33 % |
| Prehitevanja med tekmeci na minuto | 7,3 | 8,9 | 7,8 | 7,6–10,8 |
| Razvlečenje polja na krog | 2,4 % kroga | 0,7 % | 0,9 % | 1,1–2,2 % |
| Močni stiki (> 3 m/s), 12 prog × 400 s | 74 | 261 | 103 | — |
| Zasuki čez 40° | 2 | 2 | 0 | — |
| Čas s kolesom na robniku | 1 % | 14 % | 15 % | — |

Tesnejša kolona poveča število stikov (klasična + nastavitve nove: 3,5-krat več močnih stikov kot klasična), zato je razmik za avtom nastavljiv.

**Trki** (kontroliran trk na ravnini, reli avto BURJA R7, hitrosti po stiku; Težak = odboj 0, drgnjenje 0,8, vrtenje 1,3; številke »Težak« so brez teže drugega avta, ki jo je Težak pozneje dobil: 12-krat težji drugi avto ob trku z igralcem, brez isker; 100 km/h v stoječ avto, sredina: igralec in drugi ~8 km/h):

| Trk | Klasična | Klasična, Težak | Nova |
|---|---|---|---|
| Naletni, 72 → 36 km/h | A 52, B 56 km/h | A 54, B 54 | A 47, B 61 |
| 100 km/h v stoječ avto, sredina | A 45, B 55 | A 50, B 50 | A 30, B 70 |
| 100 km/h v stoječ avto, zamik 0,9 m | A 72, B 38; smer A −13°, B +3° | A 56, B 44; smer A −16°, B −17° | A 63, B 44; smer A −18°, B −4° |
| Bok ob boku 100 km/h, B zavije vanj za 15° | A 96, B 103; smer A −17°, B +8° | A 101, B 98; smer A −19°, B +8° | A 98, B 101; smer A −10°, B +5° |

V dirki (8 prog × 150 s, z igralcem): klasična skok vrtenja 73 °/s in sprememba smeri 12,9° v 0,5 s (video 30 °/s in 2,4°), nova 35 °/s in 6,3°. Odboj ob lahkih stikih je pri obeh enak (bočno 1,1–1,2 m/s, video 1–1,5 m/s); razlika je v vrtenju, ker klasična trk pretvori v sunek smeri (`csKc`, največ 0,4 rad) in ga ni mogoče omejiti drugače kot z `tapT` (1,5 → 0,45: skok vrtenja 63 → 44 °/s, smer 13° → 9,6°; meritve so hrupne). Zato ima vrstica »Vrtenje ob trku« pri klasični stopnje 0, 0,15, 0,4 in 1,6 (pri 1,6 se poveča tudi omejitev sunka).

### Realističen trk (29. 10. 2026)

Uporabnik je pri slogu »Težak, brez odboja« še vedno videl odboj od avta, drugi avto se je dal preveč premakniti, ob trku pa se je zasvetilo. Vzroki (meritve na ravnini, `carCollide` s krogi):

- **Okrogla konca.** Avto so trije krogi; trk od zadaj z zamikom ima zato poševno normalo in igralca potisne vstran (pri 0,6 m zamika do 15 km/h bočno).
- **Drsni zakon klasične fizike.** Bočni potisk vidi kot zdrs in ga spremeni v smer vožnje: avto odpelje vstran (z 12-krat težjim drugim avtom pri naletnem trku 120 → 100 km/h igralca obrne za 23°).
- **Sunek smeri `tapT` (1,5 s)** se pri trajnem potiskanju kopiči do 23°.
- **Razmikanje v enem koraku**: avto poskoči nazaj za 16–30 cm.
- **Iskre** imajo na točki stika kratek svetel blisk (`sparks` v `js/render.js`).

Slog se zdaj imenuje **Realističen, težak** (`TX`: cE 0, cMu 0,5, cYaw 1, cMass 8, cFx 0, cBox 1, cScrub 1). Kaj je naredil (slog in njegov opis v `docs/igra.md` sta odstranjena 2. 11. 2026, glej razdelek 10): ravni odbijači z zaobljenimi vogali (`rbCollide`, `rboxHit`), mehko razmikanje, vrtenje s pravim časom umiritve (`RB_TAPT`), gume, ki zadržijo potisk vstran (`cSlide`, `stepCS`), in brez isker (`fxQ`).

Kontrolirani trki na ravnini (klasična, reli avto BURJA R7; skript s scenariji v seji, ne v repozitoriju; »narazen«: največja hitrost, s katero se avta razmikata v 1,5 s po stiku; »skok«: največji premik igralca v enem koraku zaradi razmikanja):

| Trk | Privzeto | Stari Težak (12×) | Realističen, enaka teža | Realističen, težak (8×) |
|---|---|---|---|---|
| 50 km/h v stoječ avto (zavore) | narazen 5 km/h, skok 16 cm, drugi 7,6 m | narazen 0, skok 30 cm, drugi 0,2 m | narazen 0, skok 1 cm, drugi 7,5 m | narazen 0, skok 2 cm, drugi 0,2 m |
| 100 km/h v stoječ avto, zamik 0,9 m | igralec odbit (62 km/h, 10°), narazen 60 km/h | igralec 23°, skok 16 cm | igralec 4,5°, narazen 0,2 km/h | igralec ustavljen, 10°, drugi 0,4 m |
| Naletni 120 → 100 km/h, zamik 0,6 m | igralec 6,3°, 15 km/h bočno | igralec 23°, 38 km/h bočno | igralec 1,3°, 4 km/h bočno | igralec 2,0°, 5 km/h bočno |
| Igralec se 1 s nasloni na avto ob sebi (100 km/h) | drugi odrinjen 1,5 m | — (brez stika s krogi) | drugi 0,5 m | drugi 0,15 m |
| Drugi avto ga od zadaj, 120 → 100 km/h | igralec 9,3°, 20 km/h bočno | igralec 10,5° | igralec 0,8° | igralec 1,6° |
| Bočni trk v avto, ki vozi 100 km/h (pod 20°) | drugi se obrne za 13° | — | drugi 3,8° | — |

Nova fizika z realističnim slogom: 50 km/h v težak stoječ avto: skok 2 cm, drugi 0,2 m; bočni trk v vozeči avto se v 1,2 s izravna (pnevmatike).

**Tekmeci z ravnimi odbijači.** Ker okrogli konci ne zakrivajo več vogalov, je bilo stikov med tekmeci 3- do 7-krat več. Tekmec je po starem pravilu sledil 3 m od sredine do sredine in z zamikom »zlezel« v okrogli konec avta pred sabo. Pri ravnih odbijačih zato tekmec pusti med odbijačema vsaj 0,4 m (`RB_FOL`, če vrstica »Razmik za avtom« ni nastavljena) in se umakne, če je bliže. Prostor ob boku meri z vogali avta, zasukanega proti cesti (`aiReach`). Dogodki stika (avto z udarcem nad 5 km/h, nov dogodek po 0,5 s brez stika), 12 tekmecev, igralec na avtopilotu, 120 s:

| Proga | Privzeto | Ravni odbijači brez prilagoditve tekmecev | Realističen trk, enaka teža / težak (8×) |
|---|---|---|---|
| Spa | 15 | 51 | 22 / 26 |
| Monaco | 20 | 45 | 31 / 48 |
| Suzuka | 8 | 52 | 23 / 21 |
| Bathurst | 6 | 41 | 14 / 14 |

Močnih stikov (nad 14 km/h) je približno toliko kot privzeto (0–3 na dirko), zasukov čez 40° ni, vrednosti NaN ni. Pri 8× je v Monaku več dotikov, ker avtopilot igralca v lasnicah potiska težke avte. `tests/nova.test.js` preverja trke na ravnini in dirki na Spa in Bathurstu z realističnim slogom.

### Trki med avti brez odboja (31. 10. 2026)

Uporabnik je pri slogu »Realističen, težak« še vedno videl odbijanje in je želel en gumb, ki povozi vse druge nastavitve trkov med avti (ograja in iskre ostanejo, kot so). Vzroki, ki so ostali pri realističnem slogu (meritve na ravnini in v dirkah, merjeno v sami funkciji trka):

- **sunek smeri** klasične fizike (`csKc`, tudi z `RB_TAPT`): trk zavrti nos, avto nato sam odpelje v smer nosu (kot odboj);
- **težji drugi avto tudi, ko ta udari igralca**: tekmec, ki zavije vame, me odrine s skoraj vso svojo bočno hitrostjo (27 km/h), v dirkah med daljšim stikom skupaj do 71 km/h vstran (6 prog × 200 s);
- **gume ob potisku** (`cSlide`) pri poševnem stiku niso prijele: približevanje se je merilo iz absolutnih hitrosti, zato je hitrost vzdolž ceste pri poševni normali štela kot približevanje;
- **Razbijanje: odboji in vrtenje** (če je vklopljeno): avto odbije do 48 km/h in zavrti do 166°.

Gumb (`TX.nb`, `NB`, `nbHeavy`; gumb, koda in opis so odstranjeni 2. 11. 2026, glej razdelek 10) je dal odboj 0, brez sunka smeri in vrtenja, mehko razmikanje (največ `NB.cap` 4 cm na korak), težji je zadeti avto (`NB.mass` 8, kdo udari, se presodi glede na cesto), gume zadržijo potisk vstran tudi pri poševnem stiku, iskre ostanejo; Razbijanje: odboji in vrtenje ter prevračanje pri trkih med avti ne delujeta. Ograja se ne spremeni.

Kontrolirani trki na ravnini (BURJA R7, igralec drži volan naravnost; »vstran«: največja bočna hitrost igralca po stiku):

| Trk | Realističen, težak | Brez odboja (klasična) | Brez odboja (nova) |
|---|---|---|---|
| Tekmec pri 100 km/h zavije vame pod 15° | vstran 27 km/h, zasuk 16,5° | 4 km/h, 0,9° | 4 km/h, 4,9° |
| Tekmec pod 17° v moj zadnji vogal | 24 km/h, 7,4° | 3 km/h, 0,1° | 3 km/h, 3,9° |
| 100 km/h v stoječ avto, zamik 0,9 m | ustavljen, zasuk 10,5° | ustavljen, 0° | ustavljen, 0° |
| Zadaj 120 → 100 km/h, zamik 0,6 m | zasuk 2,0° | 0°, narazen 0 | 0°, narazen 0 |

V dirkah (6 prog × 200 s, 12 tekmecev, igralec na avtopilotu, merjeno v funkciji trka): sunek smeri igralca 0° (privzeto do 126°, realistični do 23°), skok položaja največ 0,4 cm (privzeto 12 cm), največji skupni potisk vstran med daljšim stikom 22 km/h (realistični 71 km/h). Nič NaN, vsi avti vozijo, nihče se ne prevrne; dotikov med avti približno toliko kot pri realističnem slogu.

Pregled kode (2. 11. 2026) je našel tri napake prve različice `nbHeavy`, popravljene: (1) bočno hitrost obeh avtov je merila glede na smer ceste pri prvem avtu, zato je v ovinku navadna vožnja drugega avta štela kot premik vstran (v najostrejših ovinkih Spa, Bathursta in Red Bull Ringa je igralec dobil več kot 25 % trka v 46 od 92 postavitev, največ 89 %, odvisno od vrstnega reda avtov; v dirki na Trois-Rivièresu 74 takih trkov); zdaj ima vsak avto svojo cesto (največ 12 %, v obeh vrstnih redih); (2) pri poševnem stiku je delež vzdolž ceste štel kot »enako« tudi, ko ni povedal nič (tekmec pri 130 km/h pod 46° v igralčev zadnji del: 19 km/h vstran, zdaj 7 km/h); (3) vzdolž ceste je štela le razlika hitrosti, zato je avto, ki vzvratno zapelje v stoječega tekmeca, veljal za zadetega (tekmec odrinjen 5,2 m, zdaj 3 cm). Pri prometnem vozilu se prekrivanje zdaj odpravi mehko (poskok 20 cm → 2 cm). V begu pred policijo stikalo odvzame le odboj: manever patrulje (PIT), ki igralca zavrti in mu za trenutek vzame oprijem, ostane del pregona.

Končni pregled pred združitvijo (2. 11. 2026) je našel še dve napaki, popravljeni: (1) ko je odločal le del stika z gibanjem počez, je že razlika 0,01 m/s obrnila razmerje 8 : 1 (bok ob boku, oba se premikata drug proti drugemu s 3,00 in 3,01 m/s: igralec 11 % ali 89 %), pri daljšem stiku je odločitev skakala od koraka do koraka; zdaj šteje vsak del po tem, koliko gibanja ima (pol m/s je vse), in odločitev gre postopoma (49 % / 51 %; tekmec sam: 11 %; poševni stik, ko se avta vzdolž ceste razmikata: 11 %, ±0,01 m/s spremeni manj kot 2 točki); (2) stoječe prometno vozilo (prej odrinjeno ali ležeče kolo) ni prevzelo svojega dela sunka, zato se je avto z mehkim razmikanjem zaril do 1,2 m globoko in skozi kolo zapeljal; zdaj ob trku zdrsne naprej s svojim delom (pri 45 m/s največ 0,26 m prekrivanja, en korak). S prometom ostanejo prave mase (8-krat težji je le zadeti tekmec).

Gumb (s popravki iz #254) je bil 2. 11. 2026 odstranjen skupaj s slogom »Realističen, težak«: nadomestile so ga različice trkov (razdelek 10; odločitev uporabnika, da nova veja nadomesti #254).

## 9. Polje 100 avtov: »magnet« (30. 10. 2026)

Uporabnik: pri 100 tekmovalcih (Nordschleife) trki in tekmeci delujejo slabo, avti se vlečejo kot magnet. Meritve v Node (klasična fizika, leteči štart kot v igri, igralec zadaj na avtopilotu; skripte v seji, ne v repozitoriju):

- **Zatikanje in grafika nista vzrok**: fizika teče v stalnih korakih 1/120 s, ista dirka pri 60, 20 in 8 sličicah na sekundo da enake stike. Pod ~12 sličicami na sekundo igra teče počasneje (največ 10 korakov na sličico). *Od 26. 11. (`docs/zatikanje-start.md`): sam največ 4 koraki na sličico, torej počasneje pod 30 sličicami na sekundo; korak in sile ostanejo enaki.* *Od 29. 11.: ko so koraki poceni (dodatni korak samo, če fizika sličice z njim ostane v 16 ms prave ure), sličica nadoknadi do 8 korakov, torej počasneje šele pod 15 sličicami na sekundo; korak in sile ostanejo enaki (`docs/zatikanje-start.md`, 29. 11.).*
- **Čas fizike** (računalnik): 1 avto 0,02 ms na korak, 22 avtov 0,19–0,30, 100 avtov 0,29–0,35 (z LOD), brez LOD 0,65–1,1.
- **Tekmeci v gneči** (`train.js`, Bathurst, 2 kroga, za primerjavo gostote): 22 / 100 avtov: tekmec ob igralcu 23 / 49 %, prehitevanja na tekmeca na minuto 1,4 / 3,5, razvlečenje polja na krog 1,27 / 0,13 % kroga (video 23–33 %, ≈ 0,8, 1,1–2,2 %). Na Nordschleife (100 avtov na 20,8 km) je polje redkejše: zaklenjenih kolon ni (0,01 % časa), zavetrje ni krivo (brez njega enako poravnav).
- **LOD** (avti daleč od igralca s 30 / 15 Hz): 92 % trdih trkov (nad 3,5 m/s) je bilo med avtom s 15 Hz, premaknjenim na mesto, kjer bi bil (`_lodPair`), in drugim; dva oddaljena avta med koraki sta šla drug skozi drugega. Popravek `LOD.nr`: avto blizu drugega se 0,5 s računa vsak korak. Trdi trki daleč pred igralcem 0,42–1,18 → 0,04–0,10 na avto na minuto (brez LOD 0,03–0,06), vsi trdi trki v 120 s 46–177 → 6–16 (6 semen), čas fizike +20–40 % (0,29–0,35 → 0,40–0,42 ms na korak). *Od 29. 11. (`docs/zatikanje-start.md`): avti blizu drugega se daleč od igralca računajo na skupnih korakih s 30 Hz, vsak korak samo tisti, ki se dotikajo (še 0,5 s po zadnjem dotiku); daleč od igralca vsi s 30 Hz (15 Hz opuščen 27. 11.).*
- **Sledenje** (tekmec je ciljal 3 m med sredinama, stik se začne pri 4,1–4,6 m, zato je avto pred sabo potiskal): v poljih nad 30 avtov 1 m od odbijača (`LOD.fol`; z različicami trkov sicer `RB_FOL` 0,4 m).
- **Realističen, težak** (Preizkus: Trki; slog je 2. 11. nadomestil razdelek 10, različice trkov s `kCollide`, ki ob naslonu sam zmanjša drgnjenje, zato je `RB_RUB` odpadel): avta vštric, 3 m/s narazen, sta se zlepila (stik 100 % časa, hitrosti v 0,4 s enaki), igralca je 8-krat težji tekmec potegnil s 30 na 33,5 m/s. Drgnjenje zdaj samo ob udarcu (nad 0,5 m/s) in s pravima masama (`RB_RUB`): stik 28–36 % časa, igralec obdrži svojo hitrost. V dirki s 100 avti s tem slogom (6 semen, 120 s) trdi trki 14–70 → 6–28.
- **Z različicami trkov** (#262, privzeto Simulacija; 3 semena × 90 s, 100 avtov): trdi trki vseh tekmecev main 0,128 na avto na minuto, samo `LOD.nr` 0,081, `LOD.nr` + `LOD.fol` 0,048; menjave mest 0,67 / 0,58 / 0,70 na avto na minuto. Daleč pred igralcem (nad 300 m) main 0,07–0,24, z `LOD.nr` 0–0,12.
- **Štart z mesta s 100 tekmeci** (3. 11. 2026; luči kot po kvalifikacijah, igralec zadnji na avtopilotu, 40 s): zastoj v prvih ovinkih, ki je bil pripisan novim trkom (Simulacija), je večinoma LOD. Prvi ovinki so več sto metrov pred igralcem (zadnji na štartni vrsti je ~760 m za črto), tam so avti s 15 Hz: trk na mestu, kjer bi bil avto, zavrten avto, ovinek zaprt. Spa: main v 4 od 4 semen 23–30 tekmecev stoji 3 s ali dlje, redarji jih prestavijo 12–19, igralec je po 40 s še 235–280 m pred črto; z `LOD.nr` v 4 od 4 nihče (najdlje 0–1,5 s), igralec 380–440 m za črto. Trois-Rivières (najkrajša proga, oster prvi ovinek; 100 tekmecev, 9 dirk): main se polje zagozdi v 8 od 9 (igralec po 40 s še pred črto); z `LOD.nr` v 2 od 9, v 2 od 9 obstane 2–5 tekmecev za 4–5 s, v 5 od 9 nihče (zastoj pri ~25–35 s v prvem ovinku, ko so avti tam že vsak korak); brez LOD-a (vsi vsak korak) že main brez zastoja (najdlje 1–2 tekmeca do 4,4 s). S 50 tekmeci main 3 od 3, z `LOD.nr` 1 od 3. Test: `tests/lod.test.js` del 7 (Spa).
- Odprto: s 15 Hz tekmec v hitrem ovinku včasih vijuga (volan do konca, zdrs ±20°), 3–4 % časa pri vseh hitrostih izračuna; ni povezano s trki.

## 10. Trki med avti: različice (2. 11. 2026)

**Poročilo uporabnika** (orodje za napake, Monaco, različica `c55b18c0`, slog »Realističen, težak«): avto se ob trkih čez celo dirko čudno obnaša; avti, v katere se zaletiš, so pretežki (ne moreš jih premakniti), tvoj avto čudno zavira in se premika; »niti prej niti zdaj ni v redu«, naj bo kot v drugih dirkalnih igrah, z več različicami za hitro primerjavo, iskre nazaj, ograja ostane. Opis novih trkov je v `docs/igra.md` (razdelek »Trki med avti«), test `tests/trki.test.js`.

**Vzroki** (izmerjeno na ravnini, BURJA R7, klasična fizika, skript s scenariji v seji):
- *Realističen, težak* in *brez odboja*: drugi avto 8-krat težji. Moj trk od zadaj 120 → 100 km/h: jaz v trenutku na 100 km/h (−20 km/h, »zavira«), drugi se ne premakne; 100 km/h v stoječ avto: ustavljen kot v zid (0 km/h); tekmec, ki me oplazi pod 15°, me vrže vstran s 28 km/h in zasuka za 16,5°; drgnjenje 0,5 z 8-krat težjim avtom potegne mojo hitrost k njegovi (»magnet«).
- *Stari privzeti* (okrogla konca): vsak dotik, tudi pri 1,7 m/s, je zasukal nos za ves sunek smeri (`tapT` 1,5 s, kar je okoli 10-krat več kot pri pravem avtu; omejen na 23°). Na štartu z 22 avti je imel avto sunek nad 10° v 500–3300 korakih (5 prog × 40 s), en ali dva sta se zavrtela; okrogla konca ob trku od zadaj z zamikom odrineta vstran (do 21 km/h), poskok položaja do 16 cm.

**Model** (`kCollide`, `kTake`, različice `KV`): pravokotnika z zaobljenimi vogali, sunek s pravima masama in vztrajnostjo na mestu stika, odboj po hitrosti približevanja (0 pod 0,5 m/s), Coulombovo drgnjenje (pri naslonu del), zasuk iz ročice; pri klasični fiziki bočni del potiska ujamejo gume (mimo drsnega zakona), zasuk je sunek smeri, kot ga ujamejo gume pravega avta, ob udarcu v zadnji vogal pa zadek izgubi oprijem (zdrs in vrtenje, oprijem nazaj v `glT` s). Različica Stara je stari privzeti trk: fizika bit za bitom enaka (`golden.test.js` z njo kot privzeto 336/336 enakih starim referencam; od kar so polja trka v konstruktorju avta, se zgoščene vrednosti razlikujejo le po teh poljih).

Kontrolirani trki na ravnini (klasična, BURJA R7; »zasuk« največji zasuk smeri telesa, »vstran« največja bočna hitrost, »miren« čas, ko zdrs izgine):

| Trk | Stara | Simulacija | Arkadna (ti / tekmec) | Mehka | Kaskaderska |
|---|---|---|---|---|---|
| 100 km/h v stoječ avto, sredina, brez zavor (jaz / drugi po 0,25 s) | 44 / 54 km/h | 43 / 55 km/h | 55 / 75 km/h | 46 / 52 km/h | 39 / 59 km/h |
| Moj trk od zadaj 120 → 100 km/h, zamik 0,6 m (zasuk jaz / drugi) | 6,3° / 6,6°, vstran 2,3 m/s | 2,0° / 2,1°, 0,5 m/s | 0,9° / 2,9° | 1,2° / 1,2° | 3,2° / 3,3° |
| Tekmec zdrsne vame pod 3° (1,5 m/s vstran) in se vrne na svoj pas | krogi: odriv brez sunka | 0,9 m/s, 1,7°, smer 1,2° | 0,64 m/s, 0,7° | 0,88 m/s, 1,0° | 0,85 m/s, 2,4° |
| Tekmec zdrsne vame pod 6° (2,9 m/s vstran) in se vrne | krogi: odriv brez sunka | 1,8 m/s, 3,1° | 1,3 m/s, 1,4° | 1,8 m/s, 1,9° | 1,8 m/s, 4,1° |
| Tekmec v moj zadnji vogal pod 17° (PIT, 8 m/s vstran) | 7,0°, brez izgube oprijema | 34° (zdrs, oprijem nazaj v 0,6 s) | 3,8° / (moj PIT nanj: 54°) | 5,7° | 81° |
| Tekmec mi zavije v sprednji vogal pod 15° | — | 7,4°, brez izgube oprijema | 4,6° | 6,2° | 7,4° |
| Vštric 110 in 90 km/h, naslon 1 s | 110 / 90 km/h | 111 / 90 km/h (ne zlepita se) | 110 / 90 | 110 / 90 | 111 / 102 |
| 60 km/h v bok avta, ki prečka s 30 km/h (zasuk prečkajočega) | 6° | 152° | 180° | 64° | 179° |

Odboj pri Simulaciji: pri 2 m/s približevanja 0,24, pri 8 m/s 0,15, pri naslonu 0. Poskok položaja pod 3 cm (pri 100 km/h naravnost v stoječ avto 3,2 cm). Vogal, ki ga zaobljena vogala izpustita (telesi, kot sta narisani, se prekrivata bolj), se samo razmakne, mehko; v 0,05 s ostane največ 3,5 cm (`tests/corner.test.js`). Nova fizika s Simulacijo: zdrs vame pod 3° 0,82 m/s in 4,3°, PIT 16°, gume avto poravnajo (po 2,5 s se ne vrti več).

Pregled kode (neodvisen) je našel, da je klasična fizika bočni potisk proti notranji strani ovinka izgubila že v naslednjem koraku (ostanek potiska se je omejil z lastnim zdrsom avta v ovinku) in ga dala drsnemu zakonu: avto je zavil v smer potiska (pri 2 m/s 1,4 m s poti, navzven 0,16 m). Zdaj se ostanek zmanjša le za toliko, kolikor ga vmes vzame kaj drugega (ograja; `Car.cSr`). Izguba oprijema je od 15 km/h naprej (polno od 36 km/h, `KG_V0`, `KG_V1`), avta, ki že drsi, dotiki vogalov ne vrtijo še bolj: v lasnici na štartu (La Source, 22 avtov) je bilo prej 5 avtov zavrtenih in ustavljenih, zdaj nobeden.

**Drugi pregled kode in dirke na ozkih progah** (2. 11. 2026):
- Smer potiska (`rboxHit`) se je povprečila čez vse pare točk do 5 cm od najbližjega, zato je vogal štel večkrat: raven udarec od zadaj z zamikom 1,0–1,15 m je avta potisnil vstran (do 0,29 m/s pri 10 m/s približevanja), boka, ki se dotikata z zamikom, pa sta se vlekla naprej ali nazaj (0,04–0,1 m/s). Zdaj smer da le najbližji par (ploskev ali vogal do vogala), točka stika ostane povprečje.
- Na ozkih progah (Trois-Rivières, Medvode, Tianmen, Sani, Vršič, Rastro, Longford; referenčne dirke `races.test.js`, 12 semen, 120 dirk) je imel novi trk 231 udarcev v ograjo in 50 vrtenj, stari 96 in 0. Razliko so naredili večinoma dotiki dveh tekmecev, po katerih je tekmec izgubil oprijem (pri 16 od 33 udarcev v ograjo v 1,5 s pred njim) in v ovinku zdrsnil naravnost. Zdaj tekmeca, ki se dotakneta, izgubita pol toliko oprijema (`glR` 0,5; ti in tekmec, ki ga zadeneš ti, ves), oprijem se vrne v 0,6 s (`glT`, posnetek: 0,5–0,7 s): 146 udarcev v ograjo in 16 vrtenj (hrup med semeni je velik: samo `glR` 146 in 4, brez izgube oprijema med tekmecema 151 in 7). PIT na tebe ostane 34° (posnetek 30–40°).
- Tekmeci se z novim trkom dotikajo pogosteje (6900 proti 2900 dotikom nad 2 m/s na istih 120 dirkah): ravni odbijači avta pri trku od zadaj ne odrinejo vstran (stara okrogla konca sta ju), zato tekmec za drugim pri močnem zaviranju zadene še enkrat. Trdih trkov (nad 8 m/s) na pravih progah ni več kot pri starem (Bathurst, Spa, 6 dirk po 90 s: 0–2, stari 0–6); več jih je le na testni progi Jezero, kjer vsi speljejo hkrati.
- Varnostni avto ob trku ne izgubi oprijema: udarec v zadnji vogal ga je lahko zavrtel z ceste in dirka je ostala pod varnostnim avtom do konca. Če vseeno obstane na progi (3 s), se umakne.
- **Hitrost:** polja, ki jih trk zapiše na avto (`cSx`, `cSz`, `cSr`, `xgl`, `xglT` in učinki ob stiku `fxCar`, `contactX` …), so zdaj na avtu od začetka in se ne brišejo več. Prej jih je dobil šele avto, ki ga je trk zadel, `xgl` se je po zdrsu brisal: avti v dirki so imeli različne oblike objektov in vsa koda, ki jih poganja (`stepCS`, AI, ograja), je tekla do dvakrat počasneje. Dirke iz `slip.test.js` (8 dirk na Red Bull Ringu): prej 25 s, zdaj 13 s (`main` 17 s); fizika enaka (24 golden scenarijev z zgoščeno vrednostjo brez novih polj enakih pred in po), zgoščene vrednosti v `golden/sim.json` in `races.json` ustvarjene znova, ker nova polja štejejo vanje.
- **Testa obremenitve telefona** (`perf.test.mjs`, `fleet.test.mjs`, `tools/obremenitev.mjs`) vozita s trkom Stara, kot ob zapisu referenc `golden/perf.json` (enako kot tresenje kamere): nov trk drugače premakne avte, zato v šestih vzorcih pade drugam, koliko tekmecev je v kadru (Nordschleife: najzahtevnejši vzorec 361k točk namesto 354k, ocena najtežjih polj enega vozila 430k namesto 402k, meja 409k), cena avta pa je v vseh različicah enaka.
- Stara: polji potiska vstran (`cSx`, `cSz`) ima le avto, ki ga je potisnil nov trk (prej ju je dobil vsak avto ob postavitvi, zato se `golden.test.js` s Staro kot privzeto ni ujemal s starimi referencami, čeprav je bila fizika ista). Fizika Stare je bit za bitom enaka `main` (336/336 pred tem, ko so polja trka prišla v konstruktor; zdaj se zgoščene vrednosti razlikujejo le po teh poljih); tudi blisk isker je pri Stari kot prej (ob vsakem trku nad 3 m/s).

V dirkah (8 prog × 150 s: Bathurst, Spa, Suzuka, Red Bull Ring, Detroit, Montreal, Townsville, Sani; 12 tekmecev, igralec na avtopilotu v skupini, kot v igri: zavetrje, liki, zastave, okvare; dogodek = dotik nad 1,5 m/s, merjeno 0,3 s oziroma 0,5 s po njem):

| | Stara | Simulacija | Arkadna | Posnetek (razdelek 3) |
|---|---|---|---|---|
| Dotiki (tekmeci + igralec) | 116 + 24 | 195 + 23 | 167 + 14 | — |
| Vrtenja (zdrs nad 40°) | 1 | 1 | 0 | — |
| Igralec: skok vrtenja p50 / p90 | 63 / 74 °/s | 34 / 97 °/s | 24 / 87 °/s | 30 / 50 °/s |
| Igralec: sprememba smeri v 0,5 s p50 / p90 | 3,4 / 7,5° | 3,0 / 9,4° | 3,8 / 7,5° | 2,4 / 7,8° |
| Igralec: vstran p50 / p90 | 0,75 / 1,85 m/s | 1,79 / 3,14 m/s | 1,29 / 3,53 m/s | 1–1,5, največ 3,5 m/s |
| Igralec: poravnava p50 | 1,10 s | 0,89 s | 0,87 s | 1,0 s |
| Zlepljena avta (vštric v stiku 2 s) | 0 | 0 | 0 | — |

Igralčevih dotikov je v teh dirkah malo (14–24), zato p90 in celo p50 skačeta od meritve do meritve, ko se potek dirke le malo spremeni: pri isti fiziki pred zadnjo spremembo vodenja tekmecev je bila igralčeva poravnava p50 1,76 s, skok vrtenja p90 79 °/s, prej (pred drugim pregledom) 0,97 s in 67 °/s. Za primerjavo z različicami so zanesljivejši kontrolirani trki zgoraj.

Štart z 22 avti (40 s, 5 prog: Spa, Suzuka, Bathurst, Red Bull Ring, Montreal; koraki, v katerih ima avto sunek smeri nad 10°): Stara 1698 / 747 / 495 / 3323 / 653, Simulacija 73 / 100 / 92 / 72 / 2; vrtenj Stara 3, Simulacija 0; največji zdrs v polju Stara 25–46°, Simulacija 22–34°. Novi trki pokažejo več pravih dotikov v prvih lasnicah (La Source, 1. in 3. ovinek na Red Bull Ringu: tam se pri starem vogali prekrivajo brez sunka); trdih dotikov (nad 3,5 m/s, koraki obeh avtov) Stara 10 / 12 / 4 / 28 / 2, Simulacija 48 / 18 / 14 / 80 / 6, brez vrtenj in ustavljenih avtov ter brez avtov ob cesti (Stara 4). Preizkušen je bil razmik tekmecev po hitrosti (0,1 s za avtom pred sabo): trdih dotikov na štartih ni bilo zanesljivo manj (meritve hrupne), v zavetrju pa so tekmeci prehitevali manj (Red Bull Ring, 8 tekmecev, 3 krogi: 16 namesto 28), zato je opuščen; ostane 0,4 m med odbijačema (`RB_FOL`), tudi v zavetrju. Prehitevanja (isti preizkus, semena 1–8, brez zavetrja / z njim): Stara 60 / 115, Simulacija 67 / 96; z 0,1 m v zavetrju (`RB_FOLW`, do drugega pregleda) 67 / 91, torej manj prehitevanj in več trkov od zadaj pri zaviranju, zato je odstranjen (številki 86 / 121 v prejšnjem besedilu nista bili izmerjeni na shranjeni kodi). Čas fizike: 100 avtov na Nürburgu 0,56 ms na korak (Stara 0,73), 22 avtov 0,25 ms (0,26).

Odprto: tekmeci se v lasnicah na štartu še dotikajo (vštric v dveh vrstah, oba hočeta na notranjo stran); to je vožnja tekmecev (`aiControl`: prostor ob boku, umik), ne trk.

## 11. Nova in Klasična na istih vožnjah: popravki in predlogi (25. 12. 2026)

Vozila iz vseh razredov (680–7000 kg in cisterna s priklopnikom), vse podlage, suho, dež, sneg in led, vzponi do 19 %. Poleg tega krogi avtopilota na 72 progah in dirke z 12 tekmeci na 22 progah. Klasična (`stepCS`) ni spremenjena: njena koda in stalnice so po besedilu enake, 78 voženj v Klasični (od tega 18 dirk z 12 tekmeci, 30,6 milijona zapisanih števil) je do bita enakih, tudi v testu `golden` je enakih vseh 560 voženj.

### Popravljeno v Novi

**1. Zavore na travi, pesku in v luži** (`NVK.brkLs`). Gume so tam zavirale skoraj kot na asfaltu, upor podlage pa se je še prištel: na travi se je avto ustavil prej kot na cesti. Zdaj delež gum sledi bočnemu oprijemu podlage. Trda podlaga in makadam sta enaka kot prej (makadam od 27. 12. zavira malo dlje, razdelek 14).

| 100–0 km/h, m (prej → zdaj) | asfalt | trava | visoka trava | pesek | luža |
|---|---|---|---|---|---|
| kaze (1240 kg) | 23,9 | 23,8 → 28,8 | 23,2 → 27,9 | 25,2 → 32,6 | 20,4 → 23,5 |
| perun (1490 kg) | 22,9 | 23,1 → 27,9 | 22,5 → 27,1 | 24,3 → 31,6 | 19,7 → 22,9 |
| formula (798 kg) | 18,3 | 22,7 → 25,5 | 22,0 → 24,8 | 23,5 → 28,3 | 16,9 → 19,2 |
| medved (2300 kg) | 27,2 | 26,4 → 33,4 | 26,6 → 33,9 | 27,5 → 37,6 | 22,3 → 25,6 |
| titan (5300 kg) | 31,6 | 28,5 → 35,6 | 26,8 → 33,4 | 29,5 → 40,2 | 24,9 → 28,2 |
| kamen (7000 kg) | 35,5 | 31,7 → 41,0 | 31,3 → 41,6 | 32,1 → 45,8 | 26,9 → 30,2 |
| cisterna | 47,1 | 55,6 → 59,1 | 57,7 → 62,0 | 62,7 → 67,3 | 51,0 → 53,1 |

Klasična ostane, kot je: kaze trava 20,0, pesek 22,7, luža 20,4 m. Krogi (kaze, 72 prog): drugačnih 31, največ za 0,18 s, medalje iste.

Zaradi tega popravka je v `tests/brez-dotika.odtisi.json` namerno shranjen en nov odtis od 22: Nova na Toskani v bokse zapelje čez travo in tam zavira (razlika do 44,8 mm vzdolž, 4,3 mm vstran). Vsi odtisi Klasične so enaki. Ustavljanje v boksu je tudi na 12 zamrznjenih progah, kjer steza v boksih šteje kot trava, enako do 1 cm, ker tam ustavlja omejevalnik.

**2. Popoln izhod iz boksov** (`PIT_LAUNCH`). Napis se je v Novi izpisal, učinka pa ni bilo. Zdaj je enak kot v Klasični: kaze po 1,5 s +5,3 km/h in po 6 s +6,1 m, formula +8,8 km/h in +11,1 m, titan +3,1 km/h in +4,1 m (prej povsod 0).

**3. Težka vozila navkreber** (`NVK.hillA`). Pod 9 m/s sme avto porabiti samo 42 % oprijema gnanih koles. Na klancu je moral ta delež nositi še klanec, zato je tovornjak na mokrih 11–18 % obstal ali zdrsnil nazaj. Zdaj klanec nosi poleg pogona, ki ga ima na ravnem, v mejah celega oprijema gum.

| Speljevanje na najbolj strmem mestu 71 prog: na koliko progah obtiči (prej → zdaj) | dež | zima | suho |
|---|---|---|---|
| titan | 16 → 0 | 11 → 1 | 3 → 0 |
| kamen | 8 → 0 | 7 → 0 | 1 → 0 |
| predsednik (2900 kg) | 6 → 0 | 7 → 0 | 1 → 0 |
| cisterna | 17 → 7 | 14 → 5 | 2 → 1 |
| goljat (4500 kg) | 0 | 2 → 0 | 0 |
| kaze | 1 → 0 | 4 → 0 | 0 |

- V tem preizkusu nihče ne krmili (poln plin, volan naravnost), zato cisterna še ostane na nekaj progah in vozila na ledu zdrsnejo k robu. S krmiljenjem na Envaliri (led, 4 %) 25 m: goljat 14,8 → 9,1 s, kaze 11,6 → 8,2 s, titan obtiči → 12,1 s.
- Spa, 15 % v dežju: titan prej −1,6 m po 20 s, zdaj 25 m v 7,6 s. Harju, 18 % v dežju: prej −20,9 m, zdaj 25 m v 11,1 s.
- Krogi v dežju: titan harju prej ni prišel na cilj, zdaj 165,0 s; canaries 287,7 → 268,4 s; rastro 263,4 → 250,1 s. Cisterna pride na cilj povsod, prej na 9 progah v 25 minutah ni prišla.
- Krogi na suhem: kaze, goljat, formula in kolibri na vseh 72 progah enaki. Hitrejši so kamen na envaliri (76,20 → 75,97 s), titan na rastru (0,03 s) in cisterna na okrog 15 progah (do 3,2 s, llogara 0,7 s počasneje); envaliro cisterna zdaj sploh prevozi. To velja namesto stavka o suhem v commitu `eb26801`.
- V Klasični tovornjak na mokrem strmem klancu še vedno zdrsne nazaj (ne spreminjamo).

**Dirke z 12 tekmeci** (22 prog, prej → zdaj): na suhem povprečni čas −0,83 do +0,88 % (srednje −0,07 %), vrtenj, dotikov ograje in reševanj 0 prej in zdaj. V dežju z igralcem v tovornjaku: povprečni čas srednje +0,07 %, reševanj tovornjaka 4 → 0.

### Preverjeno, ostane

Resnične vrednosti so okvirne. Igra ima približno 1,5- do 2,3-krat več oprijema kot resnična vozila, zato primerjamo razmerja, ne metrov.

| | Nova | resnično |
|---|---|---|
| Ustavljanje: moker asfalt proti suhemu (kaze) | ×1,37 | ×1,3–1,5 |
| sneg | ×2,0 | ×2,5–3 |
| trava | ×1,21 (prej ×1,00) | ×1,8–2,5 |
| makadam | ×1,10 (do 27. 12. ×0,98, razdelek 14) | ×1,3–1,6 |
| tovornjak proti avtu, suho | ×1,32–1,49 | ×1,3–1,6 |
| Bočni oprijem pri 80 km/h, delež suhega asfalta (kaze): moker asfalt | ×0,66 | ×0,65–0,8 |
| sneg, led | ×0,46, ×0,21 | ×0,25–0,4, ×0,1–0,2 |
| makadam, trava | ×0,81, ×0,55 | ×0,6–0,75, ×0,4–0,55 |
| Teža na sprednji osi, miruje → polno zavira: kaze | 52 → 63 % | 52 → 70 % |
| titan | 55 → 62 % | 55 → 64 % |

- 0–100 km/h je enako kot v Klasični: kaze 3,6 s, formula 2,5 s, titan 7,3 s, cisterna 17,4 s.
- Bočni oprijem pri 100 km/h, Klasična in Nova: kaze 2,25 in 2,18 g, formula 2,86 in 2,74 g, titan 1,87 in 1,80 g. Ostane, ker Nova zavija kot Klasična (odločitev uporabnika). Na makadamu, travi, pesku, v dežju in snegu je razlika med njima pri avtih največ 7 %, pri tovornjaku na travi 13 %.
- Prenos teže računa Nova naprej in nazaj (0,35 resničnega na 1 g, ker ima igra več oprijema), med notranjimi in zunanjimi kolesi pa ne. Klasična ga ne računa. Razmerja so smiselna.
- Klanci: brez pedal avto na 15–19 % zleze 0,3–0,4 m in stoji; 60–0 km/h navkreber in navzdol 8,4 in 9,2 m (kaze, suho), 14,4 in 19,6 m (titan, dež).
- Igralec ročne zavore nima. Vzvratna hitrost, iztek in obračalni krog so enaki kot v Klasični.

### Predlogi (ni izvedeno, odloči uporabnik)

**1. Zaviranje na makadamu: uporabnik je 27. 12. izbral B, izvedeno (razdelek 14).** Prej je bila pot enaka kot na asfaltu.

| 100–0 km/h, m | A: kot prej | B: zmerno | C: močno |
|---|---|---|---|
| kaze (asfalt 23,9) | 23,5 | 26,2 | 29,4 |
| titan (asfalt 31,6) | 30,1 | 33,4 | 37,0 |
| kamen (asfalt 35,5) | 32,9 | 36,7 | 41,0 |

Krogi na makadamskih progah (pikesg, katu, killar, tapini) ob vožnji na meji zavor: B do +0,5 %, C do +1,2 %. Priporočilo: **B**.

**2. Oprijem čez grebene in v dolinah: uporabnik je 27. 12. izbral C, izvedeno (razdelek 12).** Prej se oprijem ne zmeni za to, da avto čez greben postane lažji, v dolini pa težji. A: kot zdaj. B: polovica učinka. C: cel učinek.

| | A | B | C |
|---|---|---|---|
| Bočni oprijem kaze čez greben z −0,5 g pri 100 km/h | ≈ 2,2 g | ≈ 1,6 g | ≈ 1,1 g |
| Krog kaze na 72 progah proti zdaj | 0 | −0,35 do +0,40 % | −0,66 do +1,70 % |
| Dirke na 12 progah z grebeni, povprečni čas | 0 | −0,47 do +0,73 % | −0,75 do +1,45 %, 2 dotika ograje |

Opazno na okrog 12 progah (najbolj tapini, killar, bikernieki, harju, koror). Priporočilo: **B**.

**3. Svoji časi medalj za Novo: uporabnik je 27. 12. izbral C, izvedeno (razdelek 15).** Odločitev O-23-4 jih predvideva, prej pa je Nova uporabljala čase Klasične. Isti avtopilot je takrat potreboval v Novi od 0,43 % manj do 1,92 % več časa (mediana 0,75 % več). Na 42 progah z medaljami je dobil v Klasični 1 zlato in 41 srebrnih, v Novi 1 zlato, 34 srebrnih in 7 bronastih (katu, tianmen, rastro, izoard, ngorongoro, killar, tatev). A: kot prej. B: enoten dodatek 0,75 %. C: svoji časi po progah. Priporočilo: **C**.

**4. Nihanje avta na makadamu in kockah** (samo videz). Zdaj avto zaniha samo na robnikih in travi. A: kot zdaj. B: rahlo tudi na makadamu in kockah. C: močneje, težka vozila počasneje.

| Največji premik | A | B | C |
|---|---|---|---|
| Nad kolesom, osebni avto (1680 kg), makadam (killar), cel krog, cm | 0 | 2,1 | 4,6 |
| Nad kolesom, isti avto na mestu slike (975 m), cm | 0 | 1,8 | 4,0 |
| Nad kolesom, tovornjak (5300 kg), makadam (killar, 2544 m), cm | 0 | 0,5 | 2,9 |
| Nad kolesom, osebni avto, kocke (santoantao, 2357 m), cm | 0 | 1,0 | 2,0 |
| Na zaslonu, širokem 1600 točk: zadek osebnega avta, točke | 0 | 0,6 | 1,2 |
| Na zaslonu, širokem 1600 točk: kabina tovornjaka, točke | 0 | 0,5 | 0,8 |

Iz kamere za avtom se tudi C komaj vidi. Hitrost današnjih vzmeti za robnike in travo zniža oprijem (`NVK.kerbG`), zato B in C ne smeta uporabiti istih: potrebujeta svoje vzmeti v `js/render.js`, da vožnja in časi ostanejo enaki. Poskusna koda za slike ni v nobeni veji. Priporočilo: **A**; C samo, če je uporabniku na animaciji všeč.

## 12. Grebeni in doline: cel učinek (668 C, 27. 12. 2026)

Uporabnik je izbral različico C. Velja samo za Novo (`NVK.gz`, `NVK.aiGz`). Klasična je do bita enaka: `golden` 560 voženj, `brez-dotika` 80 od 80, v širši primerjavi (`tools/trki/brez-dotika.mjs --proti`) vseh 29 prizorov Klasične.

- **Oprijem.** Cesta, ki se pod avtom odmika, ga razbremeni, cesta v dolini ga pritisne ob tla (hitrost² × krivina vozišča). S tem se spremenijo zavijanje, pogon in zavore. Meje so 0,15 in 1,6 teže, sprememba je zglajena na 0,1 s. Pritisk kril ostane cel. Na ravnem in v zraku se ne spremeni nič. Enako velja za kolesa priklopnika.
- **Računalniški vozniki** (`NVK.aiGz`). Hitrosti v ovinkih in zavorne poti računajo s težo na tistem mestu: čez greben zavrejo prej, v dolini smejo hitreje.

| Vozilo | Bočni oprijem pri 100 km/h, g: ravno / greben −0,5 g / dolina +0,4 g | 100–0 km/h, m: ravno / greben / dolina |
|---|---|---|
| kaze (1240 kg) | 2,18 / 1,10 / 2,99 | 23,9 / 31,3 / 20,5 |
| rally | 2,36 / 1,18 / 3,30 | 23,9 / 31,2 / 20,5 |
| formula (798 kg) | 2,74 / 1,53 / 3,79 | 18,3 / 23,2 / 15,9 |
| titan (5300 kg) | 1,80 / 0,95 / 2,39 | 31,6 / 40,3 / 27,4 |

- **V dežju in s priklopnikom** velja enako (100–0 km/h, m: ravno / greben / dolina): kaze v dežju 32,8 / 42,6 / 28,2, titan v dežju 42,7 / 53,5 / 37,3, cisterna 47,1 / 57,8 / 45,3, cisterna v dežju 65,8 / 84,8 / 63,4. Ob polnem zaviranju z zavojem tja in nazaj priklopnik cisterne zaniha za 27° na ravnem, 21° čez greben in 33° v dolini (v dežju 22°, 17° in 27°) ter se vrne v smer. V Klasični je pot povsod enaka kot na ravnem.

**Dirke na 12 progah z grebeni** (12 tekmecev, tapini in harju sam avtopilot; dotiki so koraki po 1/120 s):

| | dirk | vrtenja | trdi dotiki ograje | rahli dotiki | reševanja |
|---|---|---|---|---|---|
| Suho, dva zagona na progo, prej → zdaj | 24 | 0 → 0 | 0 → 0 | 15 → 15 | 0 → 0 |
| Suho, dež, formula, lm in drug avto na 14 progah (še llogara in zandvoort), prej → zdaj | 70 | 0 → 0 | 6 → 3 | 63 → 41 | 0 → 0 |
| Cisterna, titan in dež na 5 progah (santoantao, tatev, mapileng, harju, nring), prej → zdaj | 15 | 11 → 0 | 41 → 16 | 1919 → 535 | 4 → 1 |
| Cel učinek, vozniki kot prej → prilagojeni (suho in drug avto) | 23 | 0 | 4 → 1 | 47 → 12 | 0 |

- Na grebenu se ograje ne dotakne nihče več. Preostali dotiki so v počasnih ovinkih in so bili tam že prej: nring 283–287 m po štartu, cisterna na harjuju, mapilengu, santoantau in tatevu, na harjuju še formula, lm in tovornjak po en trd dotik.
- Cena je čas, ker vozniki čez grebene zavirajo:

| Proga | najlažje / najtežje v krogu, g | delež kroga, lažji od −0,15 g | čas zmagovalca, dva zagona |
|---|---|---|---|
| tapini | −0,94 / +1,21 | 32 % | +3,4 % |
| killar | −1,35 / +1,24 | 28 % | +4,5 in +4,7 % |
| bikernieki | −0,70 / +0,53 | 18 % | +1,3 in +1,8 % |
| harju | −0,51 / +0,59 | 14 % | +2,4 % |
| koror | −0,77 / +0,51 | 13 % | +1,4 in +1,7 % |
| portobelo | −0,73 / +0,45 | 12 % | +1,3 in +2,3 % |
| ella | −0,61 / +0,54 | 12 % | +2,3 in +1,1 % |
| santoantao | −1,01 / +1,59 | 11 % | +1,4 in +1,5 % |
| mapileng | −0,65 / +0,66 | 11 % | +1,4 in +0,6 % |
| seoul | −0,43 / +0,51 | 8 % | +2,7 in +0,7 % |
| nring | −1,58 / +0,95 | 8 % | +1,1 in +1,1 % |
| tatev | −0,48 / +0,67 | 7 % | +1,2 in +1,0 % |

## 13. Vožnja po pesku (27. 12. 2026)

Želja uporabnika: »Avto naj vozi tudi pocasneje in koplje kot v resnici ko vozis po pesku. Za njim so tudi sledi«. Fizika velja samo za Novo (`Track.sandAt`, `NVK.sand`, `NVK.sandK`, `sandStep` v `js/core.js`). Klasična je do bita enaka. Kolesnice in curki peska (`Ruts`, `sandRut`, `sandJet` v `js/render.js`) so samo videz in se vidijo v obeh.

Moč: uporabnik je 27. 12. med blago, srednjo in močno izbral **srednjo** (713 B, `NVK.sand: 2`).

**Kje je pesek.** Koda podlage 3 pomeni v igri pesek in utrjen gramoz, zato ju loči `Track.sandAt`:

- Pesek je ob 13 nezamrznjenih krožnih progah (delež površine 1–16 m od roba): sakhir 70 %, lusail 67 %, silkeborg 37 %, kagerod 29 %, bikernieki 21 %, spa 8 %, zandvoort 7 %, pembrey 6 %, sepang 4 %, sosnova 3 %, bathurst 3 %, rbring in nring po 1 %. Od zamrznjenih ga imajo jezero, riverside, rio, suzuka, monterey in toronto (njihovih datotek se nismo dotaknili, pesek dobijo iz skupne fizike).
- Lusail ima po podatkih o tleh večinoma gramozno ravnino. Igra jo riše in šteje kot pesek.
- Utrjen gramoz ob odprtih cestah (60 prog, tudi giza, hafit in dades) in makadam vozita do bita enako kot prej. Zaviranje na makadamu (667) je ločena sprememba, razdelek 14.

**Kako deluje.** Pesek zavira kolesa, ki so v njem (osnovni upor 0,15 / 0,22 / 0,31 teže pri blagi, srednji in močni, s hitrostjo raste), in slabše prenaša pogon. Pogonska kolesa kopljejo pri več kot pol plina in hitrosti pod približno 18 km/h (kratko pritiskanje šteje kot povprečje): avto se pogrezne, upor raste. Z nežnim plinom ali vzvratno se med vožnjo izkoplje, po 1,2 / 3 / 4 s kopanja pa tudi s polnim plinom, samo počasneje. Upor vkopanih koles je delež tega, kar kolesa v pesku zmorejo potegniti, zato avto vedno vsaj polzi naprej. Težka vozila se vkopljejo bolj, terenske gume do pol manj.

| Vozilo | Moč | najvišja hitrost, km/h | 0–50 km/h, s | prvih 10 m, s | zaviranje 100–0, m | iztek s 100 km/h, m | globina po 3 s polnega plina, cm | iz luknje 4 m, s: poln plin / nežno / vzvratno |
|---|---|---|---|---|---|---|---|---|
| lahek avto (kaze, 1240 kg) | prej | 176 | 3,0 | 2,4 | 33 | 142 | 0 | 1,6 / 1,6 / 1,9 |
| | blaga | 156 | 5,9 | 3,7 | 33 | 118 | 4 | 2,0 / 2,0 / 2,4 |
| | **srednja** | 109 | 15,0 | 8,4 | 33 | 93 | 9 | 4,2 / 3,2 / 3,4 |
| | močna | 50 | – | 11,6 | 34 | 78 | 13 | 6,6 / 4,3 / 4,5 |
| terenec (truck, 1850 kg) | prej | 189 | 1,6 | 1,7 | 33 | 236 | 0 | 1,1 / 1,1 / 1,5 |
| | blaga | 177 | 2,0 | 1,9 | 33 | 158 | 1 | 1,3 / 1,3 / 1,6 |
| | **srednja** | 170 | 2,3 | 2,1 | 34 | 129 | 2 | 1,4 / 1,4 / 1,7 |
| | močna | 163 | 2,8 | 2,3 | 36 | 107 | 3 | 1,6 / 1,5 / 1,9 |
| tovornjak (titan, 5300 kg) | prej | 102 | 7,2 | 3,8 | 40 | 127 | 0 | 2,4 / 2,4 / 2,7 |
| | blaga | 67 | 21,6 | 6,7 | 40 | 108 | 7 | 3,2 / 3,1 / 3,5 |
| | **srednja** | 32 | – | 11,8 | 40 | 92 | 13 | 6,3 / 4,9 / 5,1 |
| | močna | 26 | – | 15,7 | 39 | 82 | 19 | 9,4 / 6,5 / 6,5 |

Ravna ploskev, suho, pomoč 2. »Iz luknje«: 3 s kopanja, ustavitev, nato 4 m vožnje. Zavorna pot je namenoma skoraj enaka kot prej. Na asfaltu ima kaze 225 km/h, 0–50 km/h 2,0 s in 24 m zaviranja.

**Izhod iz peska.** Iz svoje luknje pride na ravnem vseh 80 vozil s polnim plinom, nežno in vzvratno, pri blagi in srednji najpozneje v 7 s, pri močni v 10 s. Na najbolj strmem pesku na Spaju in v Biķerniekih (do 15 %) prav tako vsa pri vseh treh močeh, razen cisterne s priklopnikom vzvratno v klanec, ki tega ni zmogla niti prej. Kratko pritiskanje plina (0,25 s da, 0,25 s ne) v klanec ne pomaga: 85 od 480 primerov ostane na mestu, dokler igralec plina ne drži. Popolnoma razbit avto (škoda 100 %, vrel motor, okoli 0,38 moči) pride iz luknje na ravnem prav tako vedno (najpočasneje titan pri močni, 9,6 s); z dvema praznima gumama v dežju pride tudi iz najbolj strmega peska, a vzvratno po klancu navzdol (do 3,8 s), težka vozila v klanec ne.

**Računalniški vozniki.** V navadnih dirkah (13 prog, suho in dež) s sredino avta na pesek ne zapeljejo. Časi so enaki, razen na štirih progah, kjer kolo kdaj oplazi pesek (Sakhir, Lusail, Pembrey, Kagerod: do 1,1 s razlike). V poskusu, ko jih med dirko postavimo v pesek (12 prog, 282 avtov na moč), pridejo vsi nazaj: srednji čas 2–3 s, najdaljši 8,5 s (srednja) in 10,4 s (močna). Pri srednji in močni jih je igra pet prestavila na cesto; istih pet prestavi tudi brez novega peska. Pri nizki hitrosti v pesku držijo največ 45 % plina, da ne kopljejo, in dobijo več časa, preden jih igra prestavi.

**Dve kolesi v pesku pri 120 km/h.** Avto vleče v pesek za približno tretjino močneje kot prej (srednja), voznik ga z volanom zadrži, brez zdrsa (pri močni se nos zasuka največ 4°, avto odide s črte največ 4 m).

**Sledi.** Ena mreža (največ en klic risanja več, šele ko prva kolesnica nastane), do 1200 odsekov na NIZKI in 4000 sicer, na prosti karti 6000 z iztekom po 10 min; najstarejši odseki izginejo. To je največ en klic in 16 tisoč oglišč več (na NIZKI 5 tisoč). Po zapisu v `tests/golden/perf.json` ima Zandvoort do 198 klicev in 507 tisoč oglišč, Sakhir 186 in 420 tisoč, zato ostane oboje pod mejo 300 klicev in 900 tisoč oglišč. Izmerjeno na Sakhirju med vožnjo po pesku na NIZKI: 134–140 klicev in do 329 tisoč oglišč, s kolesnicami vred. Curke rišejo obstoječi delci, na NIZKI jih je 40 % manj. Kolesa priklopnikov kolesnic ne puščajo.

**Viri** (povzeto iz rezultatov iskanja, strani samih iz te seje ni bilo mogoče odpreti):

- Upor kotaljenja: suh pesek 0,2–0,4, razrahljan gramoz 0,04–0,08, asfalt 0,01–0,015 teže (https://engineeringtoolbox.com/rolling-friction-resistance-d_1303.html); pesek 0,15–0,30 (https://www.engineersedge.com/calculators/rolling_resistance_force_14728.htm).
- Pojemek v zadrževalnih pasovih iz proda okoli 0,3 g brez zavor (https://mdpi.com/2071-1050/12/5/1761), sipinski pesek 0,39 g (https://swov.nl/en/publicatie/report-arrestor-bed-tests-carried-out-new-south-wales-nsw-department-main-roads-march), rečni prod 0,52 g (https://apps.azdot.gov/adotlibrary/publications/project_reports/pdf/az280.pdf). V igri iztek s 100 km/h: 0,33 / 0,42 / 0,50 g (prej 0,28 g).
- Globina raste z zdrsom kolesa in s težo vozila: https://tst.kglmeridian.com/view/journals/tist/42/2/article-p85.xml, https://mdpi.com/2076-3417/10/9/3175 (gosenično vozilo), https://kiss.caltech.edu/workshops/xTerra/presentations1/iagnemma_sc.pdf.
- Izhod: nežen plin, vzvratno po lastnih sledeh, sunkovit plin koplje globlje (https://jobs.army.mod.uk/blog/how-to-get-your-car-out-of-the-sand/, https://expeditionportal.com/the-art-of-getting-unstuck-self-extraction-techniques-for-sand/).
- Globine kolesnic osebnega avta v centimetrih nismo našli v nobenem viru. Vrednosti srednje moči so naš izračun po učbeniški enačbi za pogrezanje togega kolesa (lahek avto 8 cm, terenec 8 cm, tovornjak 13 cm brez upoštevanja terenskih gum); tudi številke za suh pesek v njem so po spominu in jih iskanje ni potrdilo.

Poustvari: `node tests/pesek.test.js` (40 preverjanj, okoli 10 s).

## 14. Zaviranje na makadamu: malo dlje (667 B, 27. 12. 2026)

Odločitev uporabnika: 667 B »Malo dlje«. Velja samo za Novo (`NVK.brkLs` v `js/core.js`), Klasična je do bita enaka. Zavore se na makadamu (koda podlage 5) opirajo na enak oprijem gum kot zavijanje, zato se avto ustavlja okoli desetino dlje kot prej in malo dlje kot na asfaltu. Luža na makadamu (koda 6) je prilagojena, da razmerje med lužo in makadamom ob njej ostane kot prej.

Pot ustavljanja s 100 km/h na ravnem, v metrih:

| Vozilo | Asfalt | Makadam prej | **Makadam zdaj** | Luža zdaj |
|---|---|---|---|---|
| kaze (lahek avto) | 23,9 | 23,5 | **26,2** | 26,7 |
| rally | 23,9 | 23,4 | **26,2** | 26,6 |
| truck (terenec) | 23,6 | 22,6 | **25,5** | 26,3 |
| titan (tovornjak) | 31,6 | 30,1 | **33,4** | 31,4 |
| kamen | 35,5 | 32,9 | **36,7** | 33,4 |
| formula | 18,3 | 21,0 | **22,7** | 21,9 |

- Vseh 80 vozil z 80 km/h: srednje × 1,12 (od × 1,03 pri cisterni do × 1,13 pri terencu). Priklopnik ima enake zavore kot prej, saj so že prej upoštevale cel oprijem osi.
- Razmerje je enako v vsakem vremenu. S 60 km/h na progi Katu: kaze suho 9,3 → 10,4 m, dež 12,5 → 14,0 m, sneg 17,9 → 20,0 m; titan 12,4 → 13,8 m, 16,4 → 18,3 m, 23,0 → 25,4 m.
- Koda 5 je tudi zunaj ceste, zato se tam zavira enako: utrjena zemlja ob Batangasu, stranski makadamski odcepi, pas med makadamsko cesto in ograjo ter odprta tla sveta »NEW VERSION · TEST 1«.

**Računalniški vozniki.** Načrt zaviranja je ostal, ker ima še dovolj rezerve: na makadamu računa z 10,8 m/s², kaze zmore 14,7 (prej 16,4); titan ima v načrtu 9,4 in zmore 11,6. Časi z istim načrtom, srednja sprememba (minus je krajši čas):

| Proga | Suho | Dež | Sneg |
|---|---|---|---|
| Pikes, makadam (`pikesg`) | −0,21 % | +0,01 % | – |
| Katu | −0,34 % | −0,15 % | −0,06 % |
| Tapini | −0,07 % | −0,13 % | −0,22 % |
| Harju | −0,04 % | −0,03 % | −0,02 % |
| Killar, 12 tekmecev | −0,08 % | −0,16 % | +0,11 % |
| Ngorongoro, 12 tekmecev | −0,01 % | 0,00 % | +0,02 % |
| Krásna Hôrka, 12 tekmecev | 0,00 % | 0,00 % | 0,00 % |
| Kildare, 12 tekmecev | +0,06 % | 0,00 % | −0,02 % |

Na `pikesg` 2 od 12 voženj v dežju in 4 od 12 v snegu ne pridejo do cilja, prej in zdaj enako. Na Ngorongoru, Krásni Hôrki in Kildaru pridejo v dirkah s tekmeci do cilja vsi, najmočnejši trki so enako močni.

- Ngorongoro v snegu: rahlih dotikov med avti je nekaj več, okoli 24 namesto 20 na dirko s 13 avti. Del tega je raztros, saj jih že zanemarljivo majhna sprememba premakne do 18 %. Na samem makadamu jih je enako (9 in 9), dodatni nastanejo daleč za njim.
- Killar: cisterna na mokrem in zasneženem klancu zdrsi nazaj v ograjo pri 18–19 km/h, prej in zdaj; dotikov ograje je 6 → 9 v dežju in 34 → 46 v snegu.
- Ustavitev za ciljem na progi Killar: avto zapelje čez svoje mesto največ 0,2 m na suhem in 0,5 m v dežju, titan 0,9 m (prej 0,7 m). Mesta so 9 m narazen.

Poustvari: `node tests/nova.test.js` (»the brakes on the makadam« in »the brakes on loose ground«).

## 15. Svoji časi medalj (669 C, 27. 12. 2026)

Odločitev uporabnika: 669 C »Vsaka proga svoj čas«. Velja samo za Novo; Klasična ima iste čase kot prej, datoteke prog se ne spremenijo.

**Kako nastanejo.** Serijski reli avto na avtopilotu odpelje vsako progo enkrat v Klasični in enkrat v Novi, za suho, dež, zimo in sneg posebej. Za kolikor odstotkov je krog v Novi daljši, za toliko so daljši tudi zlati, srebrni in bronasti čas. Odstotki so v tabeli `MED_NOVA` v `js/core.js`, čase iz nje sestavi `Core.medalTimes`. Meritev že upošteva grebene (razdelek 12), pesek srednje moči (13) in zaviranje na makadamu (14).

| | Proge | Najmanj | Mediana | Največ |
|---|---|---|---|---|
| Suho | 40 | 0,5 % (Isalo) | 1,9 % | 4,8 % (Killar) |
| Dež | 40 | 0,2 % (Katu-Jaryk) | 1,5 % | 3,9 % (Tapini) |
| Zima | 36 | 0,3 % (Katu-Jaryk) | 1,6 % | 3,1 % (Santo Antão) |
| Sneg | 36 | 0 % (Tianmen) | 1,1 % | 2,3 % (Santo Antão) |

Zlato/srebro/bron v sekundah, na suhem in v dežju:

| Proga | Klasična, suho | **Nova, suho** | Klasična, dež | **Nova, dež** |
|---|---|---|---|---|
| Harju | 92/96/103 | **95/99/106** | 109/114/123 | **111/117/126** |
| Los Caracoles | 293/308/331 | **299/314/338** | 350/368/396 | **356/374/403** |
| Izoard | 184/193/208 | **188/197/212** | 220/231/248 | **223/234/251** |
| Katu-Jaryk | 133/140/150 | **135/142/152** | 160/168/181 | **160/168/181** |
| Killar | 125/132/142 | **131/138/149** | 155/163/175 | **159/167/179** |

Največ prinesejo grebeni iz razdelka 12: brez njih bi bil krog v Novi na progi Killar daljši za 0,2 % namesto za 4,8 %, na progi Harju za 0,6 % namesto za 3,0 %.

**Ali so medalje enako zahtevne.** Število medalj istega avtopilota z istim avtom na 42 progah (zlato/srebro/bron):

| | Suho | Dež | Zima | Sneg |
|---|---|---|---|---|
| Klasična | 42/0/0 | 42/0/0 | 38/0/0 | 38/0/0 |
| Nova s časi Klasične (prej) | 5/37/0 | 11/31/0 | 9/29/0 | 23/15/0 |
| **Nova s svojimi časi** | **40/2/0** | **40/2/0** | **37/1/0** | **37/1/0** |

Srebrne ostanejo samo na progah Koli in Giza (spodaj).

**Pravila**

- **Osvojena medalja ostane.** Na progah čas v Novi ni nikoli krajši od časa v Klasični, zato kartica proge ne izgubi nobene medalje.
- **Pikes Peak** ima medalje po razredih, zato ima vsak razred svojo vrstico: razmerje med najhitrejšima avtoma razreda v Novi in Klasični, izmed vseh 80 vozil. Na stari makadamski cesti (`pikesg`) je Nova v razredu Unlimited hitrejša, zato so časi tam do 5,3 % krajši. Že osvojene medalje ostanejo, ker jih igra shrani ob cilju.
- **Zamrznjene proge** imajo v Novi čase Klasične. Enako velja za Koli in Gizo: v tabeli imata prazno vrstico, ker ju pravila štejejo med zamrznjene. Dodata se tako, da se prazni vrstici izbrišeta iz tabele in požene `node tools/medalje-nova.mjs koli giza`.
- **Tapini** meri orodje s cisterno (`def.vehicle`), ker so z njo izmerjeni tudi časi proge.
- Časi `medals.nova` v datoteki proge imajo prednost pred tabelo. Proga brez vrstice ima čase Klasične.
- Med dirko in v rezultatih štejejo časi fizike, v kateri dirka teče; v meniju časi izbrane fizike.

**Nova proga ali sprememba Nove.** `node tools/medalje-nova.mjs <id>` izmeri in zapiše vrstico proge, brez imena vse vrstice (nekaj minut), `--check` samo preveri, ali tabela še drži (odstopanje do 0,5 odstotne točke). Če se spremenijo samo časi Klasične v datoteki proge, se Nova prilagodi sama.

Poustvari: `node tools/medalje-nova.mjs --check`, `node tests/medalje-nova.test.js`.

## 16. Umazane gume: oprijem se vrne v 30 m (810 A, 29. 12. 2026)

Odločitev uporabnika: 810 A. Velja samo za Novo, Klasična je do bita enaka. Gume imajo po vožnji po travi ali pesku na cesti malo slabši oprijem. Zdaj se ta enakomerno vrne v 30 m, prej v 150 m. Na istih metrih se konča vidna sled za avtom, zato so gume čiste, ko sledi ni več. Dolžina je določena enkrat, v `DIRT` v `js/core.js`; sled (`MUD` v `js/render.js`) jo bere od tam. Največja izguba (6,3 %) in nabiranje zemlje (10 m z vsemi štirimi kolesi) sta ostala.

Kaze na ravnem in suhem, polno zaviranje s 100 km/h po toliko metrih ceste od roba trave (čiste gume: 23,9 m):

| Metrov po cesti | Izguba oprijema prej | **Zdaj** | Pot ustavljanja prej | **Zdaj** |
|---|---|---|---|---|
| 0 | 6,3 % | **6,3 %** | 25,2 m | **24,7 m** |
| 10 | 5,9 % | **4,2 %** | 25,1 m | **24,2 m** |
| 20 | 5,5 % | **2,1 %** | 25,0 m | **24,0 m** |
| 30 | 5,0 % | **0** | 24,9 m | **23,9 m** |
| 75 | 3,2 % | **0** | 24,5 m | **23,9 m** |
| 150 | 0 | **0** | 23,9 m | **23,9 m** |

- Pot je tudi pri 0 m krajša kot prej, ker se gume čistijo že med zaviranjem.
- Ovinek s 100 km/h takoj po travi: 0,7 m širši kot s čistimi gumami, prej 2,0 m.
- Brez skoka: na korak fizike (1/120 s) se oprijem pri 80 km/h spremeni za manj kot 0,04 %.
- Oprijem je ena številka na avto, sled teče na vsaki strani posebej. Po vožnji z vsemi kolesi po travi se končata na istem metru; če je bila na travi samo ena stran, je oprijem poln prej (po 10 m trave v 15 m, sled v 30 m). Izjema: 20 m po travi z levimi kolesi, v 20 m čez cesto in takoj na travo z desnimi; takrat se oprijem vrne do 6 m za koncem sledi (izguba do 1,3 %).

Reli avto na avtopilotu, en krog na suhem. »Na izlet« je čas, ki ga stane povsem umazan komplet gum, izmerjen z zemljo na gumah vsakih 500 m:

| Proga | Klasična | Nova prej | **Nova zdaj** | Na izlet prej | **Zdaj** |
|---|---|---|---|---|---|
| Spa | 154,21 s | 155,60 s | **155,60 s** | 0,027 s | **0,007 s** |
| Nürburg | 437,92 s | 444,28 s | **444,28 s** | 0,031 s | **0,006 s** |
| Sa Calobra | 175,01 s | 179,56 s | **179,51 s** | 0,083 s | **0,017 s** |

**Računalniški vozniki** računajo hitrost z istim oprijemom, zato se jim po izletu prej vrne tudi hitrost. V 150 s dirke so po trdi podlagi z umazanimi gumami prevozili skupaj 631 → 126 m (Toskana, 12 tekmecev), 185 → 26 m (Spa, 12) in 1163 → 215 m (Nürburg, 20); najdaljši tak kos je bil 104 → 21 m.

**Medalje.** Od 168 časov na 45 progah jih je 148 enakih, 20 je krajših za 0,1 s. Tabela `MED_NOVA` ostane.

**Shranjeni odtisi.** Golden vozi samo Klasično in ostane enak, scene Nove v `tests/golden/trki.json` tudi. Spremenita se dva odtisa Nove, oba po vožnji po travi: `toskana nova boksi cv6` v `tests/brez-dotika.odtisi.json` in `kagerod/truck/nova` v `tests/odtisi/neposkodovan-m1.json`.

Poustvari: `node tests/umazane-gume.test.js`, `node tools/medalje-nova.mjs --check`.
