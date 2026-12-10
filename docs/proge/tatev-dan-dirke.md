# Tatev, Armenija: dan dirke

Okrasje ob cesti H-46 na dan dirke: `World.ext.tatevDan` na koncu `js/world-kratke.js` (brez lastne datoteke, da se `index.html` ne spreminja), klic iz `buildKratke` (`KR.tatev.dan`). Matejeva odločitev 9. 12. 2026: **C (polno)**, vklopljeno (`TD_ON = true`, privzeta C, slika `docs/slike/tatev-dan-dirke/C-1.webp` pri mostu). Za slike se izbere z `?dan=A|B|C`, `?dan=0` izklopi. Vprašanje je na kartici `dd-tatev` v `docs/vprasanja.md`.

## Raziskava (9. 12. 2026)

- **Dirke ali uradne zapore na tem odseku (Halidzor–Tatev) javno nismo našli.** Iskali smo v angleščini, ruščini in armenščini. Na seznamu nacionalnih gorskih dirk kraj ni naveden. Edina zapora ceste Goris–Tatev, ki smo jo našli, je bila protestna blokada decembra 2020 in ni bila športna.
- Zato je dan dirke opisan, kot bi na takšni cesti v Armeniji verjetno izgledal: po splošnih varnostnih smernicah za ceste, zaprte za tekmovanje, in po javnih poročilih o tamkajšnji opremi.
  - **Zapora:** na obeh koncih patruljno vozilo policije (belo, z modrimi in rdečimi lučmi) in sivi betonski bloki. Betonske pregrade so na cesti Goris–Kapan pri Vorotanu uporabili leta 2021.
  - **Ob progi:** rdeče-bel trak na tankih količkih tam, kjer bi lahko vstopili ljudje. Ob trakovih redarji v oranžnih jopičih z gasilnikom.
  - **Reševalno vozilo:** belo z rdečim pasom (tako kot v sosednji regiji, za Armenijo ni potrjeno). Stoji na startu, pri naravnem mostu in na cilju.
  - **Drugo:** nekaj enobarvnih nadstreškov za merilce in ekipe.
  - **Brez:** napisov, znakov in sponzorjev. Gledalcev čim manj, samo v različici C in samo v majhnih skupinah ob štirih serpentinah.
- Uporabili smo samo javne opise. Google Maps, Earth in Street View nismo uporabili. Fotografij s prosto licenco o dirkah v Armeniji nismo našli: Wikimedia Commons iz seje ni bil dosegljiv.

## Možnosti

| | Kaj | Slike |
|---|---|---|
| A skromno | zapore, redarske točke na lihih serpentinah, reševalna vozila | `docs/slike/tatev-dan-dirke/A-0.webp`, `A-7175.webp` |
| B srednje | A, trak, redar na vsaki serpentini, nadstreški na startu in cilju | `B-0.webp`, `B-7175.webp` |
| C polno (izbrano 9. 12.) | B, več nadstreškov, stranišča, vozila ekip in gledalcev, majhne skupine gledalcev ob 4 serpentinah | `C-0.webp`, `C-7175.webp` |

- **Obremenitev:** največ 210 klicev risanja in 399,5 tisoč oglišč (C), torej pod mejami v `tests/golden/perf.json`.
- **Postavitev:** vse stoji za črto ograje in nič ne trči. Fizika vožnje ni spremenjena.

## Viri

- Varnostne smernice za ceste, zaprte za tekmovanje (stranske ceste zaprte s trakom, redarji na vstopnih točkah, 30 min pred startom prazna proga): https://www.fia.com/sites/default/files/rally_safety_guidelines_2021_en_v6_web.pdf. Avtorske pravice, uporabljeno samo kot opis.
- Policija v Armeniji: https://en.wikipedia.org/wiki/Police_of_Armenia (Wikipedia, CC BY-SA 4.0).
  - Modre in rdeče luči patruljnih vozil: https://uic.am/en/?p=14132 (avtorske pravice, samo dejstvo).
- Reševalna vozila v sosednji regiji (belo z rdečim pasom): https://en.wikipedia.org/wiki/Emergency_medical_services_in_Russia (Wikipedia, CC BY-SA 4.0).
- Betonske pregrade na cesti Goris–Kapan (2021): https://www.rferl.org/a/armenia-azerbaijan-blocks-road/31429111.html (avtorske pravice, samo dejstvo).
- Protestna zapora Goris–Tatev (2020, ni športna): https://armenpress.am/eng/amp/1038401 (avtorske pravice, samo dejstvo).
- Lega serpentin, mostu, starta in cilja: iz obstoječih podatkov proge (OpenStreetMap, ODbL 1.0; Copernicus DEM, glej `docs/proge/tatev.md`).
