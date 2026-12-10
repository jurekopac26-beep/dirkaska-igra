# Gudauri, Gruzija: dan dirke

Raziskava za drugi del `js/world-gudauri-obcestje.js` (vprašanje `dd-gudauri` v `docs/vprasanja.md`, 9. 12. 2026). Viri so samo OSM, javni višinski modeli in javni opisi. Google Maps, Earth in Street View niso bili uporabljeni.

## Ali obstajajo posnetki dneva dirke na tej cesti?

Ne. Za odsek Gruzijske vojaške ceste (S3) pri Gudauriju ni najdenega javnega opisa, slik ali videa z dirko ali gorsko dirko na zaprti cesti. To ne pomeni, da takih ni: iskanje ni vrnilo nobenih slik ali videov. Najdene so samo zimske zapore odseka Gudauri–Kobi zaradi snega in plazov. Cesta je državna cesta S3 (Mcheta–Stepancminda–Larsi).

Gruzijska zveza za avtomobilski šport ima pri FIA objavljeno samo prvenstvo turnih avtomobilov. Dirkališče pri Rustaviju je krožno. O ograjah, trakovih, šotorih in barvah jopičev na gruzijskih gorskih dirkah ni najdenega vira.

## Kako je videti cesta na dan dirke (po virih)

- **Redarske točke**: vsaka vidi prejšnjo in naslednjo ter ima zvezo z vodstvom dirke (radio ali telefon). Na točkah so zastave, na določenih tudi rdeča (pravila FIA za gorske dirke, Dodatek H, čl. 7). V igri: par redarjev v odsevnih jopičih za vsako serpentino, redarske točke z belim količkom na ~600 m (C ~350 m), redar z zastavo ob ciljni črti.
- **Gledalci in prepovedana območja**: varnostni načrt gorske dirke določi prostore za gledalce, prepovedana območja, poti za umik in pristajališče helikopterja (smernice FIA za varnost gorskih dirk). V igri: trak pred obstoječimi gledalci na startu, cilju in serpentinah; novih gledalcev ni, razen nekaj na ograjenem razgledišču v C.
- **Zapora ceste**: na obeh koncih zaprtega odseka (spodaj pred startom in zgoraj pri galeriji proti plazovom) stojijo betonski bloki, vodni zaboji in stožci ter policijsko vozilo.
- **Policija**: vozila gruzijskega notranjega ministrstva so od leta 2017 bela z modrim (za eno enoto; EUMM). Splošne barve patruljnih avtov niso potrjene, zato v igri belo vozilo z modrim pasom in modro-rdečo lučjo, brez napisov.
- **Brez vira (običajna praksa)**: rdeče-beli trak, odsevni jopiči (rumeni in oranžni), okrogle bale slame in kupi gum na zunanji strani ovinkov, šotori v eni barvi, prenosni WC-ji, belo reševalno vozilo z rdečim pasom. Barva gruzijskih reševalnih vozil ni najdena.

Brez imen prireditev, sponzorjev, logotipov, znamk, podjetij in oseb; brez napisov.

## Možnosti

- **A (skromno)**: zapori na obeh koncih, trak in stožci na startu in cilju, redarji, redar z zastavo na cilju.
- **B (srednje, priporočeno)**: A, k temu na serpentinah bale slame na zunanji strani, gume na notranjem vrhu in trak; ob startu in cilju šotori, reševalno vozilo, policija, pikapi in WC-ji; redarske točke na ~600 m.
- **C (polno)**: B, k temu več bal, odri za kamero (start, druga serpentina, pred ciljem), ograjeno razgledišče na ~3230 m in redarske točke na ~350 m.

Vse je samo grafika v obstoječih kosih okolice (`scen`), na ograji ali za njo, brez novih klicev risanja in trkov; redarji so v obstoječi množici. Fizika vožnje ostane enaka. Svet nastane, preden je znan način, zato se dan dirke vidi v vseh načinih (kot na Pikes Peaku). Odločitev (#1627, 9. 12.): **C**, zastavica `VKLOP` je `true`, privzeto `C`; `?dandirke=A|B|C|0` jo preglasi za slike.

Slike (kamera za avtom, ležeče): `docs/slike/gudauri-dan-dirke/A-971.webp`, `A-4800.webp`, `B-971.webp`, `B-4800.webp`, `C-1597.webp`, `C-3230.webp`; izbrani C: `docs/slike/dd-gudauri/C-1.webp`.

## Viri

- Postavitev ceste, start, cilj in galerija: `js/tracks/gudauri.js` (© OpenStreetMap contributors, ODbL 1.0; Copernicus DEM GLO-30; glej `README.md`, »Zasluge«).
- [Georgian Military Road](https://en.wikipedia.org/wiki/Georgian_Military_Road) in [S3 highway (Georgia)](https://en.wikipedia.org/wiki/S3_highway_(Georgia)), Wikipedija, licenca [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) (samo dejstva, besedilo ni prevzeto).
- Pravila FIA za gorske dirke: [General Prescriptions 2026](https://www.fia.com/system/files/documents/2026_fia_hill_climb_general_prescriptions.pdf), [Appendix H 2021](https://www.fia.com/sites/default/files/appendix_h_2021_published_09_03_2021_0.pdf), [Hill Climb Safety Guidelines](https://www.fia.com/sites/default/files/hill_climb_safety_guidelines_v6.pdf); © FIA, vse pravice pridržane (samo navedena dejstva, besedilo ni prevzeto; prebrani samo izvlečki iskanja, dokumenti iz seje niso bili dosegljivi).
- [EUMM, 2017](https://eumm.eu/en/press_and_public_information/features/5929/) (barve vozil ene enote notranjega ministrstva); brez navedene licence, samo dejstvo.
- Zimske zapore odseka Gudauri–Kobi: [1tv.ge](https://1tv.ge/lang/en/news/gudauri-kobi-road-section-closed-to-all-vehicles/), [dfwatch.net](https://dfwatch.net/caucasus-mountain-road-closed-in-north-georgia-due-to-snow-and-ice-46273/); brez navedene licence, samo dejstvo.
