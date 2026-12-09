# Hiva, Uzbekistan: dan dirke (UKAZ 15.55, #1627)

Ob progi Hiva (2999 m, ulice Ičan Kale in zunanjega mesta) prvine dneva dirke: zaprte stranske ulice, redarji, ograje, nadstreški, zastave. Lastna gradnja `js/world-hiva-dan.js` (`World.ext.hivaDan`, kliče jo `js/world-hiva.js`), brez skupne gradnje s parametri; vzor je Pikes (#1702). Matej je 9. 12. 2026 izbral **C (polno)**: privzeto vklopljeno (`DAN_OK = true`, `PRIPOROCENO = 'C'`); `?dan=A|B` pokaže drugi možnosti, `?dan=0` nič. Kartica: `docs/vprasanja.md`, `dd-hiva`.

## Raziskava (samo javni opisi, OSM in javni višinski modeli; brez zemljevidov Google)

Posnetkov dirke po teh ulicah ni; po virih je:
- **Zastava Uzbekistana** (modra, bela, zelena, rdeči črti, polmesec in 12 zvezd): Wikipedia, Flag of Uzbekistan.
- **Začasni znaki na rumeni podlagi** (začasna ureditev prometa; države po sovjetskem vzoru): Wikipedia, Road signs in Uzbekistan; Traffic signs in post-Soviet states.
- **Prometna policija v temno modri uniformi**, modra barva policije: Tashkent Times in Kun.uz (nova uniforma 2020), Repost.uz.
- **Ulice se za športni dogodek zaprejo** (zapore ulic med tekom, policija na križiščih): Kun.uz (19. 4. 2024), gov.uz, UzA (tek v Horezmu; imena prireditev niso zapisana).
- **Reševalna vozila** obnovljena flota, bela: Kun.uz (2021, 2024); številka 103: Wikipedia, List of emergency telephone numbers.
- Hiva kot mesto obiskovalcev (ozke ulice, trgi ob vratih): Wikivoyage, Khiva.

**Brez vira (splošna praksa zaprte ulice, preprosto):** jeklene ograje za gledalce, plastične ločilne ovire, rdeče-bel trak, beli nadstreški, prenosna stranišča, odsevni brezrokavniki. **Predpostavki:** policijski avto bel z modrim pasom, reševalno vozilo belo z rdečim pasom (brez napisov in znakov). Brez imen prireditev, sponzorjev, logotipov, znamk, podjetij in oseb; gledalcev čim manj.

## Možnosti

- **A skromno**: vseh 17 stranskih ulic zaprtih na ustju (vrsta plastičnih ovir, rumen začasni znak, policist; ponekod policijski avto čez ulico), nekaj redarjev ob startu. 19 ljudi, 6 vozil.
- **B srednje**: A in jeklene ograje za ovirami pri Zahodnih, Vzhodnih in Južnih vratih, ena vrsta gledalcev pri Zahodnih vratih, beli nadstreški, reševalno vozilo in prenosna stranišča ob startu, zastave na drogovih ob ciljni črti. 27 ljudi, 7 vozil.
- **C polno (izbrano 9. 12. 2026)**: B in ograje še pri Severnih vratih in Zunanjem mestu, odri za kamere, rdeče-bel trak ob trgih, lahka servisna vozila, več zastav; ena vrsta gledalcev pri vseh vratih. 41 ljudi, 10 vozil.

Vse je mirujoče obcestje v kosih gradnje (brez novih snovi in klicev risanja), za črto ovir ali čez stransko ulico: avti tja ne sežejo, nič ne trči; **fizika vožnje se ne spremeni**. Ljudje gredo v obstoječo množico (instanced). Lasten naključni tok.

## Zmogljivost (`tests/golden/perf.json`: Hiva maxCalls 207, maxKverts 618; test dopusti +10 % +5 klicev in +10 % +20 tisoč oglišč)

Merjeno kot `tests/browser/perf.test.mjs` (ovite funkcije risanja), avto na 16 točkah kroga:

| Možnost | največ klicev | največ tisoč oglišč |
|---|---|---|
| brez (0) | 183–184 | 617 |
| A | 183–184 | 619 |
| B | 183–184 | 630–635 |
| C | 183–184 | 632 |

Vse v meji (707 tisoč oglišč, 233 klicev). Golden teče samo prek `golden.yml`.

## Slike (kamera za avtom, ležeče)

`docs/slike/hiva-dan-dirke/<A|B|C>-2920.webp` (80 m pred startom: nadstreški, zastave, start) in `<A|B|C>-150.webp` (pred Zahodnimi vrati: ograje, zapora s policijskim avtom levo zgoraj); `C-1.webp` privzeta izbira C brez parametra.

## Viri

- Wikipedia (en): Flag of Uzbekistan; Road signs in Uzbekistan; Traffic signs in post-Soviet states; List of emergency telephone numbers. Wikivoyage (en): Khiva. Licenca [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/).
- Novice, samo dejstva (avtorsko zaščiteno, nič prepisano): [Tashkent Times](https://tashkenttimes.uz/national/6150-tashkent-traffic-police-gets-new-uniform); [Kun.uz 2020](https://kun.uz/en/news/2020/02/12/tashkent-traffic-police-inspectors-given-new-uniform); Kun.uz, 25. 9. 2021 in 7. 3. 2024 (obnova reševalnih vozil; povezavi nosita imena znamk, zato ju ne navajamo); [Kun.uz 2024 (zapore)](https://kun.uz/en/news/2024/04/19/traffic-to-be-limited-on-a-number-of-tashkent-streets-on-april-21-due-to-marathons); [gov.uz](https://gov.uz/en/edu/news/view/215347); [UzA](https://uza.uz/ar/posts/horazmda-yugurish-musobaqalari-otkazildi_908538); [Repost.uz](https://repost.uz/new-life).
- Lega stranskih ulic, vrat in trgov: že v `js/tracks/hiva.js` in `js/data/hiva.js` (© OpenStreetMap contributors, ODbL 1.0).
