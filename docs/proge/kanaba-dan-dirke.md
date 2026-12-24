# Kanaba, Uganda: dan dirke

Oprema ob zaprti cesti na dan dirke, samo za Kanabo, v lastnem graditelju `js/world-kanaba-dan.js` (ni skupni gradnik s parametri). Odločitev 9. 12. 2026 (kartica `dd-kanaba`, `docs/vprasanja.md`): **C polno**; zastavica `KD_ON` je vklopljena, privzeta je C (slika `docs/slike/kanaba-dan-dirke/C-1.webp`). Za ogled v brskalniku: `?dan=A`, `?dan=B`, `?dan=C`; `?dan=0` izklopi. Fizika vožnje ostane enaka; vse je statično v kosih pokrajine.

## Raziskava (9. 12. 2026)

- **Cesta.** Cesta Kabale–Kisoro je glavna asfaltna cesta čez prelaz. V virih ni nobene dirke na njej. Viri opisujejo samo zapore zaradi plazov in zemeljskih usadov (2023, december 2025, pri kontrolni točki Kanaba). Zato je dan dirke izmišljen, oprema pa sledi praksi relijev v Ugandi in pravilom za varnost na zaprtih cestah.
- **Pravila za varnost relijev** (javni smernici, izdaji 2021 in 2026):
  - trak ali mreža na mestih za gledalce;
  - točke redarjev z radiem;
  - točke prve pomoči in reševalno vozilo na startu in cilju;
  - prepovedana območja na zunanji strani ovinkov;
  - zaprta cesta s točkami zapore pred startom in za ciljem.
- **Praksa v Ugandi** (časopisna poročila o relijih, 2019–2026):
  - redarji v odsevnih jopičih, z osvežilnim usposabljanjem za nadzor množice;
  - pred tekmovalci pelje varnostni avto z zvočniki in opozarja gledalce;
  - policija pomaga pri nadzoru množice, z vozili ob zaporah;
  - gledalci stojijo ob vaseh, na razglednih točkah in na serpentinah.
- **Vozila in predmeti po krajevnem videzu.**
  - Policijski pikap je bel z modrim pasom in lučmi na strehi.
  - Reševalno vozilo je bel kombi z rdečim pasom, brez znakov.
  - Pri vasi stojijo motorna taksija (boda-boda) in minibusi.
  - Zapore so iz kovinskih kozlov in rdeče-belih sodov.
  - Trak je napet na evkaliptovih kolih.
  - Šotori so enobarvni, brez napisov.
- **Kje.**
  - Start in cilj imata zaporo, policijo, rešilca in redarje.
  - Pred ostrimi ovinki stoji redar na ravni strani.
  - Razgledna točka, Vas Kanaba, Prelaz in Serpentina dobijo rešilca pri vasi, točke redarjev in trak.
- **Brez** imen prireditev, sponzorjev, logotipov, znamk, podjetij in oseb. Gledalcev je čim manj: v A jih ni, v B so samo osebje in redarji, v C nekaj majhnih skupin za trakom.

## Možnosti

| Možnost | Kaj je ob cesti | Ljudje | Predmeti | Klici risanja (najv.) | Tisoč oglišč (najv.) |
|---|---|---|---|---|---|
| brez | – | – | – | 215 (256) | 609 (675) |
| A skromno | zapori, policija in rešilec na startu in cilju; redar pred vsako drugo serpentino; točke redarjev pri vasi | 11 | 13 | 215 (255) | 609 (675) |
| B srednje (bila priporočena) | kot A, še trak na startu, cilju in pri vaseh, 2 šotora na startu in cilju, varnostni avto z zvočniki, redar in gasilni aparat pred vsakim ostrim ovinkom | 37 | 41 | 216 (256) | 611 (679) |
| **C polno (izbrano 9. 12.)** | kot B, še minibusi ekip, boda-bode pri vasi, več šotorov, nekaj majhnih skupin za trakom na Serpentini | 44 | 46 | 216 (255) | 608 (674) |

Merjeno v brskalniku po vzorcu proračuna za telefon. Mejo določa `tests/golden/perf.json` za Kanabo: klici 210 (največ 271), oglišča 620 tisoč (največ 789 tisoč). Vse možnosti so pod mejo in ne dodajo novih klicev risanja.

Slike (kamera za avtom, start in Vas Kanaba): `docs/slike/kanaba-dan-dirke/A-10.webp`, `A-2465.webp`, `B-10.webp`, `B-2465.webp`, `C-10.webp`, `C-2465.webp`.

## Dopolnitev raziskave (9. 12. 2026, zvečer)

- **Redarji**: dopolnilni pravilnik reli prvenstva v Ugandi 2025 navaja oranžen odsevni jopič za varnostne redarje (v igri oranžni in rumeni: ostane).
- **Trak**: pravila ugandske zveze 2025 pravijo, da so križišča »zalepljena z varnostnim trakom« in jih varujeta redar in policija; **barva traku ni navedena**. Od 23. 12. 2026 je trak tudi čez ustje stranske ceste pri 4700 m desno.
- **Rešilec**: državni normativ za reševalna vozila v Ugandi dovoljuje belo ali rumeno karoserijo; bel dobi fluorescentne oznake (znakov in napisov v igri ni).
- **Varnostni avto**: pred hitrostno preizkušnjo vozita varnostna avta s sireno, zvočniki in lučmi, eden je policijski; **vrsta in barva vozila nista navedeni**.
- **Policija**: uniforme so kaki (prometna policija kaki z belimi rokavi); v igri so policisti le v vozilih.
- Šotori, gasilska in vlečna vozila: v virih ni nič.

## Odprta vprašanja (viri ne odločijo)

1. Barva traku: **A rdeče-bel (priporočeno, kot zdaj)**, B rumen, C oranžen.
2. Varnostni avto: **A svetel pikap z zvočniki (priporočeno, kot zdaj)**, B policijski pikap, C oba.
3. Rešilec: **A bel z rdečim pasom (priporočeno, kot zdaj)**, B bel s fluorescentnimi rumeno-zelenimi polji, C ves rumen.

## Viri

Vsi viri so uporabljeni samo kot opis dejstev, brez besedila ali slik. Modeli so narejeni v igri.

- Smernice za varnost relijev, izdaji 2021 in 2026 (© FIA, vse pravice pridržane):
  - https://www.fia.com/sites/default/files/rally_safety_guidelines_2021_en_v6_web.pdf
  - https://www.fia.com/sites/default/files/rally_safety_guidelines_2026_en_web_0.pdf
- Praksa varnosti na relijih v Ugandi (redarji, varnostni avto, policija; © Monitor in © New Vision, vse pravice pridržane):
  - https://www.monitor.co.ug/uganda/sports/motor-sport/shell-renew-pearl-rally-vows-fmu-target-safety-1836864
  - https://monitor.co.ug/uganda/sports/motor-sport/safety-emphasized-as-stage-set-for-kaliro-sugar-rally-4014128
  - https://www.newvision.co.ug/news/1483087/fmu-recognises-marshals
  - https://www.newvision.co.ug/category/sports/fmu-strengthens-safety-protocols-ahead-of-new-NV_228200_022026
- Zapore ceste Kabale–Kisoro zaradi plazov (© NTV Uganda, © Monitor, © AllAfrica, vse pravice pridržane):
  - https://ntv.co.ug/ug/news/national/mudslides-block-kabale-kisoro-road-stranding-travelers-4621044
  - https://ntv.co.ug/ug/news/national/motorists-continue-using-landslide-hit-kabale-kisoro-road-4224180
  - https://www.monitor.co.ug/uganda/news/national/kabale-road-collapse-cripples-businesses-1757396
  - https://allafrica.com/stories/202512150336.html
- Lega vasi, ovinkov in starta ter cilja izhaja iz podatkov proge: © OpenStreetMap contributors, ODbL 1.0 (glej `README.md`, »Zasluge«, Kanaba).
- Wikimedia Commons (slike vozil in opreme) iz tega okolja ni dosegljiv, ker ga omrežna pravila zavrnejo. Slik nismo gledali.
- Dopolnitev 9. 12. zvečer (samo opis dejstev, vse pravice pridržane): pravila reli prvenstva ugandske zveze 2025 (https://motorsportuganda.com/wp-content/uploads/2025/01/APPROVED-2025-FMU-MOTOR-RALLY-NCRs-130125.pdf), državni normativ za reševalna vozila (https://library.health.go.ug/leadership-and-governance/guidelines/national-norms-and-standards-ambulance-vehicles-uganda), uniforme policije (Monitor, Nile Post 2021), dodatek H k mednarodnemu pravilniku (2021). Besedila so brana samo iz povzetkov iskalnika; slik nismo gledali.
