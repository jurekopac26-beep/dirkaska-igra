# Hiva, Uzbekistan: dan dirke (UKAZ 15.55, #1627)

Ob progi Hiva (2999 m, ulice Ičan Kale in zunanjega mesta) prvine dneva dirke: zaprte stranske ulice, redarji, ograje, nadstreški, zastave. Lastna gradnja `World.ext.hivaDan` na koncu `js/world-hiva.js` (kliče jo `buildHiva`; `index.html` brez nove datoteke), brez skupne gradnje s parametri; vzor je Pikes (#1702). Matej je 9. 12. 2026 izbral **C (polno)**: privzeto vklopljeno (`DAN_OK = true`, `PRIPOROCENO = 'C'`); `?dan=A|B` pokaže drugi možnosti, `?dan=0` nič. Kartica: `docs/vprasanja.md`, `dd-hiva`.

## Raziskava (samo javni opisi, OSM in javni višinski modeli; brez zemljevidov Google)

Posnetkov dirke po teh ulicah ni; po virih je:
- **Zastava Uzbekistana** (modra, bela, zelena, rdeči črti, polmesec in 12 zvezd): Wikipedia, Flag of Uzbekistan.
- **Začasni znaki na rumeni podlagi** (začasna ureditev prometa; države po sovjetskem vzoru): Wikipedia, Road signs in Uzbekistan; Traffic signs in post-Soviet states.
- **Prometna policija v temno modri uniformi**, modra barva policije: Tashkent Times in Kun.uz (nova uniforma 2020), Repost.uz.
- **Ulice se za športni dogodek zaprejo** (zapore ulic med tekom, policija na križiščih): Kun.uz (19. 4. 2024), gov.uz, UzA (tek v Horezmu; imena prireditev niso zapisana).
- **Reševalna vozila** obnovljena flota, bela: Kun.uz (2021, 2024); številka 103: Wikipedia, List of emergency telephone numbers.
- Hiva kot mesto obiskovalcev (ozke ulice, trgi ob vratih): Wikivoyage, Khiva.

**Dodelava 9. 12. (odločitev 18.20: več raziskave, slike resničnih dni dirke).** Avtomobilske dirke po teh ulicah ni bilo; edina dirka v mestu je množični tek. Po virih:
- **Zbirno mesto je trg pred Zahodnimi vrati**: tam so tekači prevzemali štartne pakete in se zbirali, skupina na 5 km je tekla do Zahodnih vrat (nuz.uz, 31. 10. 2025; anhor.uz). Zahodna vrata so glavni vhod v Ičan Kalo, z blagajno; staro mesto je skoraj v celoti za pešce (Wikivoyage, Khiva).
- **Barva prometne policije je modra** (repost.uz, uznews.uz): policijski avto ostane bel z modrim pasom, brez napisov.
- **Česar nismo mogli preveriti:** slik na Wikimedia Commons v tej seji ni bilo mogoče odpreti (omrežje okolja zavrne `commons.wikimedia.org` in `upload.wikimedia.org`; dosegljiv je bil samo spletni iskalnik, torej opisi in povzetki člankov). Postavitev zato sledi **zapisanim dejstvom**, ne ogledanim fotografijam; ko bo gostitelj dovoljen, je treba slike trga pred Zahodnimi vrati še pregledati. Opisa ograj, slavoloka in šotorov na uzbekistanskih tekih nismo našli (ostane splošna, preprosta oprema); barve reševalnega vozila viri ne potrdijo (ostane predpostavka).
- Kip pred Zahodnimi vrati (oseba) ni dodan in ni imenovan.

**Brez vira (splošna praksa zaprte ulice, preprosto):** jeklene ograje za gledalce, plastične ločilne ovire, rdeče-bel trak, beli nadstreški, prenosna stranišča, odsevni brezrokavniki. **Predpostavki:** policijski avto bel z modrim pasom, reševalno vozilo belo z rdečim pasom (brez napisov in znakov). Brez imen prireditev, sponzorjev, logotipov, znamk, podjetij in oseb; gledalcev čim manj.

## Možnosti

- **A skromno**: vseh 17 stranskih ulic zaprtih na ustju (vrsta plastičnih ovir, rumen začasni znak, policist; ponekod policijski avto čez ulico), nekaj redarjev ob startu. 19 ljudi, 6 vozil.
- **B srednje**: A in jeklene ograje za ovirami pri Zahodnih, Vzhodnih in Južnih vratih, ena vrsta gledalcev pri Zahodnih vratih, **zbirno mesto na trgu pred Zahodnimi vrati** (2 bela nadstreška v ravni vrsti, pod vsakim miza, 2 prenosni stranišči na koncu vrste), reševalno vozilo ob startu, zastave na drogovih ob ciljni črti. 27 ljudi, 7 vozil.
- **C polno (izbrano 9. 12. 2026)**: B in ograje še pri Severnih vratih in Zunanjem mestu, rdeče-bel trak ob trgih, ena vrsta gledalcev pri vseh vratih; zbirno mesto polno: 4 nadstreški z mizami, 3 stranišča, oder za kamero na drugem koncu vrste, 3 lahka vozila organizatorja vzporedno parkirana za nadstreški, 4 zastave v enakih razmikih (20 m) ob ograji trga; še en oder za kamero za ciljno črto. 40 ljudi, 10 vozil.

**Kaj je dodelava 9. 12. spremenila (B in C; A enak):** prej so bili nadstreški raztreseni ob startu na različnih odmikih in prazni, stranišča in servisna vozila ob startni ravnini, oder za kamero tik ob stolpu Zahodnih vrat, vrsta zastav na naključnem odseku pred startom. Zdaj je vse zbirno mesto na zunanji strani trga pred Zahodnimi vrati (150–170 m, stran od obzidja), v eni ravni vrsti; ob startu ostanejo redarji, reševalno vozilo, 4 zastave ob črti in oder za črto.

Vse je mirujoče obcestje v kosih gradnje (brez novih snovi in klicev risanja), za črto ovir ali čez stransko ulico: avti tja ne sežejo, nič ne trči; **fizika vožnje se ne spremeni**. Ljudje gredo v obstoječo množico (instanced). Lasten naključni tok.

## Zmogljivost (`tests/golden/perf.json`: Hiva maxCalls 207, maxKverts 618; test dopusti +10 % +5 klicev in +10 % +20 tisoč oglišč)

Merjeno 9. 12. po dodelavi natanko kot `tests/browser/perf.test.mjs` (844×390, ovite funkcije risanja, 6 mest kroga), z `?dan=`:

| Možnost | klicev (povprečje / največ) | tisoč oglišč (povprečje / največ) |
|---|---|---|
| brez (0) | 175 / 207 | 557 / 608 |
| A | 176 / 208 | 561 / 608 |
| B | 177 / 210 | 574 / 621 |
| C | 177 / 211 | 586 / 638 |

Vse v meji (233 klicev, 707 tisoč oglišč); test sam (`PERF_ONLY=hiva`) za privzeto C: 173 / 211 klicev, 579 / 634 tisoč oglišč, v meji. Referenca v `perf.json` ni spremenjena (golden teče samo prek `golden.yml`).

## Brez preleta

Po UKAZ 18.12 (9. 12. 2026) prelet proge pred startom pride v 2.0: dan dirke ne dodaja `def.fly` ne `pkFly`, Hiva ostane brez preleta pred startom (preleti v meniju so ločena tema). Gradnja je od 10. 12. na koncu `js/world-hiva.js` (`World.ext.hivaDan`), ker se `index.html` do 11. 12. ne spreminja; samostojne datoteke `js/world-hiva-dan.js` ni več.

## Slike (kamera za avtom, ležeče)

`docs/slike/hiva-dan-dirke/<A|B|C>-150.webp` (pred Zahodnimi vrati: levo zbirno mesto na trgu, ograje, zapora s policijskim avtom levo zgoraj), `<A|B|C>-2920.webp` (80 m pred startom) in `C-1.webp` (ciljna črta: zastave, oder za kamero; privzeta izbira C brez parametra). **Prej / potem (dodelava 9. 12.):** `C-150-prej.webp` → `C-150.webp`, `C-2920-prej.webp` → `C-2920.webp`.

## Viri

- Wikipedia (en): Flag of Uzbekistan; Road signs in Uzbekistan; Traffic signs in post-Soviet states; List of emergency telephone numbers. Wikivoyage (en): Khiva. Licenca [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Novice, samo dejstva (avtorsko zaščiteno, nič prepisano): [Tashkent Times](https://tashkenttimes.uz/national/6150-tashkent-traffic-police-gets-new-uniform); [Kun.uz 2020](https://kun.uz/en/news/2020/02/12/tashkent-traffic-police-inspectors-given-new-uniform); Kun.uz, 25. 9. 2021 in 7. 3. 2024 (obnova reševalnih vozil; povezavi nosita imena znamk, zato ju ne navajamo); [Kun.uz 2024 (zapore)](https://kun.uz/en/news/2024/04/19/traffic-to-be-limited-on-a-number-of-tashkent-streets-on-april-21-due-to-marathons); [gov.uz](https://gov.uz/en/edu/news/view/215347); [UzA](https://uza.uz/ar/posts/horazmda-yugurish-musobaqalari-otkazildi_908538); [Repost.uz](https://repost.uz/new-life).
- Dodelava 9. 12., samo dejstva (avtorsko zaščiteno, nič prepisano; povezave nosijo ime prireditve, zato jih ne navajamo): nuz.uz, 31. 10. 2025 (zbirno mesto in prevzem pri Zahodnih vratih); anhor.uz (trasa do Zahodnih vrat); uznews.uz (barva službenih vozil prometne policije).
- Lega stranskih ulic, vrat in trgov: že v `js/tracks/hiva.js` in `js/data/hiva.js` (© OpenStreetMap contributors, ODbL 1.0).
