# Promet: Srednja Amerika in Karibi (`traffic: 'kar'`)

O-3-14 (Matej): več in bolj raznolikih vozil v prometu, brez znamk, brez črnih in zelo temnih barv. Postopek in raven podrobnosti kot
`docs/promet-juzna-amerika.md` (vozila samo za promet, podrobna in poškodbe kot KOLIBRI). Skupna pravila: `docs/promet-regije.md`.

Države (`PROMET_SETS.kar`): Mexico, Panama, Costa Rica, El Salvador, Jamaica, Saint Lucia.

## Načrt

1. Iz virov (statistike registracij in prodaje teh držav) seznam do 12 najpogostejših vrst vozil v prometu; opis po obliki, brez znamk
   in modelov. Seznam z viri v tabelo spodaj.
2. Vozila po vrsti pogostosti, podrobna kot KOLIBRI; najprej 4. Vsako: `js/promet/<id>.js` in vrstica pod oznako `promet kar` v `index.html`.
3. Ime: žival te regije (slovensko, velike črke), ki je ni med avti ali v drugih vejah `promet/*`.

## Vozila

| # | id | IME | vrsta | dolžina | barve (prva najpogostejša) | vir |
|---|---|---|---|---|---|---|
| 1 | iguana | IGUANA | majhna limuzina, 4 vrata (podkompaktni razred) | 4,45 m | bela, srebrna, siva, svetlo modra | MX AMDA/INEGI 2024: najbolje prodajano vozilo; SV VMT 2024: avtomobili 42 % parka; PA INEC 2023: 11.452 novih osebnih |
| 2 | koati | KOATI | kompaktni SUV (crossover) | 4,4 m | bela, srebrna, rdeča, modra | MX 2024: SUV 40 % prodaje (AMDA, GTAI); PA INEC 2023: SUV 24.232 od 48.919 novih; CR 2024: najbolje prodajan |
| 3 | pekari | PEKARI | delovni poltovornjak, enojna kabina, dolg keson | 5,2 m | bela, svetlo siva, modra, bež | MX AMDA 2024: 2. najbolje prodajano; SV VMT 2024: pick-up 13,7 % parka; PA INEC 2023: 119.157 v parku |
| 4 | kvezal | KVEZAL | dvokabinski poltovornjak 4x4 | 5,3 m | bela, sivomodra, srebrna, siva | CR 2024: vodilni poltovornjaki dvokabinski; PA, SV: pick-up drugi za osebnimi in SUV |
| 5 | aguti | AGUTI | majhen hatchback, 5 vrat | 4,0 m | rdeča, bela, siva | MX AMDA 2024: 3. najbolje prodajano (podkompaktni); CR: limuzine in hatchbacki ~15 % (El Financiero 2021) |
| 6 | lamantin | LAMANTIN | visok kombi za 15 potnikov (mikrobus) | 5,4 m | bela | LC PAHO 2013: 2.523 avtobusov (kombiji, javni prevoz); SV VMT 2024: mikrobusi 1,1 % |
| 7 | ara | ARA | kompaktna limuzina | 4,65 m | bela, bež, siva, srebrna | JM: rabljeni japonski uvoz (ponudba izvoznikov rabljenih vozil); MX AMDA: kompaktne limuzine med prvimi 10 |
| 8 | aksolotl | AKSOLOTL | majhen karavan ali dostavni karavan | 4,3 m | bela, srebrna, svetlo modra | JM: rabljeni japonski uvoz, karavani za dostavo (ponudba izvoznikov rabljenih vozil) |
| 9 | mravljincar | MRAVLJINČAR | škatlast enoprostorec, 7 sedežev | 4,7 m | srebrna, bela, bež, svetlo modra | JM: rabljeni japonski uvoz (ponudba izvoznikov rabljenih vozil); LC: zasebni taksiji |
| 10 | tinamu | TINAMU | srednji SUV s 3 vrstami sedežev | 4,8 m | bela, kovinsko modra, siva, rdeča | MX AMDA: »usos múltiples« 40,6 %; PA INEC 2023: SUV polovica novih |
| 11 | manakin | MANAKIN | mikro mestni avto | 3,6 m | bela, rumena, siva, rdeča | MX: mestni razred med prvimi 10 (AMDA 2024) |
| 12 | kajman | KAJMAN | lahek tovornjak s stranicami (kesonom) | 5,5 m | modra, bela, svetlo modra, bež | SV VMT 2024: lahki tovornjaki 3 %; MX AMDA: »camiones ligeros« 16,7 % skupaj s poltovornjaki |

Viri (države):
- **Mehika 2025** (posodobitev 3. 12. 2026): AMDA/INEGI, prodaja 2025 1.524.638 (+1,4 %); podkompaktna limuzina še vedno med prvima dvema,
  vodilni poltovornjak 52.524, SUV in crossoverji okoli 40 %: vrstni red 1–5 ostane.
- **Barve** (nova vozila, Mehika in Latinska Amerika, 1. polovica 2025; študija proizvajalca, povzetek Autocosmos 13. 8. 2025, Informa BTL):
  bela ~43 %, siva 16–20 % (narašča), rdeča ~13 %, nato srebrna in modra; črne in temne izpuščene (pravilo). Palete: bela prva
  pri večini, siva dodana IGUANI, AGUTIJU, ARI, MANAKINU, TINAMUJU, KVEZALU.
- **Mehika**: AMDA/INEGI (RAIAVL), prodaja 2024 po modelih (javni zbirni pregledi prodaje po modelih); GTAI 2024 (SUV 40,2 %); park ~58 mio. (Statista 2023).
- **Panama**: INEC, vozila registrirana prvič 2023 (Cuadro 18) in park 2023 (Cuadro 4): 913.362, od tega 119.157 poltovornjakov.
- **Salvador**: VMT prek Observatorio (diario.elmundo.sv), park konec 2024: 1,87 mio.; avtomobili 42,4 %, pick-up 13,7 %, lahki tovornjaki 3,0 %, mikrobusi 1,1 %.
- **Kostarika**: 72.857 novih 2024 (javni zbirni pregled prodaje, 2025/02); El Financiero 2021 (limuzine in hatchbacki 14,8 %).
- **Jamajka**: pretežno rabljeni japonski uvoz: kompaktne limuzine, karavani, škatlasti enoprostorci (ponudba japonskih izvoznikov rabljenih vozil).
- **Sveta Lucija**: 95.518 vozil (St Lucia Times, junij 2024); PAHO 2013: 52.832 avtov in lahkih vozil, 2.523 avtobusov (kombiji).

Vrstni red: po deležu v parku in prodaji vseh šestih držav skupaj (Mehika prevladuje po številu). Oblike so izmišljene,
mere po razredu. `ord` 110 + # za 1–5, 7, 8; za ostale (116 MARAL, 121 MUNGO, 122 BIVOL in VEVERICA so zasedeni na drugih vejah
`promet/regija-*`) prosti: 6 LAMANTIN 128, 9 MRAVLJINČAR 119, 10 TINAMU 120, 11 MANAKIN 129, 12 KAJMAN 130.

## Stanje

- Narejena: 1–4 (IGUANA, KOATI, PEKARI, KVEZAL); 7 ARA (iz IGUANE, raztegnjena na 4,65 m; zunaj 1398, znotraj 1378 trikotnikov),
  8 AKSOLOTL (iz IGUANE: zadek karavana, peta vrata, strešni nosilci, sivi odbijači, jeklena platišča s pokrovi; 1358 / 1378),
  5 AGUTI (iz ALPAKE: vodoravna žarometa in široka maska, meglenki, mehka linija boka, raven pas, vodoravne zadnje luči s temnim
  pasom, brez strešnega spojlerja; 1396 / 1376), 6 LAMANTIN (iz ŽIRAFE z veje `promet/regija-afr`, prezrcaljen za desni promet:
  drsna vrata desno, voznik levo; brez reber na strehi in izbokline na pokrovu, preprostejše podvozje; 1382 / 1306),
  9 MRAVLJINČAR (iz AKSOLOTLA: visoka ravna streha, kratek pokrov, drsna zadnja vrata z vodilom, okno za njimi, pokončne zadnje
  luči, tri vrste sedežev, prestavna ročica na armaturi; 1294 / 1234), 10 TINAMU (iz KOATIJA, raztegnjen na 4,8 m: oglata žarometa
  s svetlim trakom čez visoko masko z dvema letvama, steber D v barvi karoserije, velika zadnja stranska okna, pokončne zadnje luči,
  nizka strešna plavut, tri vrste sedežev; 1365 / 1390), 11 MANAKIN (iz AGUTIJA, skrajšan na 3,6 m: višja streha, velika pokončna
  žarometa ob robu pokrova, ozka reža maske, brez meglenk, pokončne zadnje luči ob robu strmih petih vrat, siv spodnji rob odbijačev; 1312 / 1390), 12 KAJMAN (iz PEKARIJA, raztegnjen na 5,5 m: višja kabina, ploščad nad
  kolesi s tremi stranicami, ki se spustijo (način iz NOSANA z veje `promet/regija-jaz`), mreža za kabino, okrogla žarometa na sivi plošči,
  pod ploščadjo šasija; 1384 / 1114).
- Vseh 12 narejenih. Seja P27 (3. 12.): KOATI 1398, PEKARI 1398, KVEZAL 1400 trikotnikov zunaj (prej 1550, 1544, 1658; manj segmentov
  lokov in diskov, krajši pregib na boku, preprostejše podvozje in nosilec); vsi `budget.outer` 1400.
- Odločitev Mateja 5. 12.: vsako vozilo pod 1400 trikotnikov zunaj. Preštetih 12 (`Render.kitInfo`): 1294–1398, KVEZAL 1400 → 1396
  (cev zadnje preme pod vozilom 5 namesto 6 stranic; obris in barve nespremenjeni).
- Brskalnik (`tests/promet-kar.test.mjs`, Portobelo, `PROMET_KAR_ID=<id>` samo to vozilo, `PROMET_SLIKE`): vozila regije naložena pred dirko (10), zadeto vozilo razbito, brez napak.
