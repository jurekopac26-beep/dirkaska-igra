# Tapini, Papua Nova Gvineja (kronometer s cisterno)

[← Vse proge](../../README.md#proge) · proga `tapini` (`js/tracks/tapini.js`, svet `js/world-tapini.js` na podatkovnem graditelju `js/world-gore.js`)

Zemljena cesta v gorah osrednje Papue Nove Gvineje blizu Tapinija (Tapini Highway). Proga 5 prog za cisterno (`docs/proge-cisterna.md`, odločitve uporabnika 8. 11. 2026).

- **Samo cisterna, na čas**: TITAN CISTERNA (tudi če je igralec nima; `vehicle: 'cisterna'`), brez tekmecev in prometa; cilj je pripeljati cisterno do konca. Medalje (odločitev tapini-medalje = 1): čas avtopilota s cisterno × 1,02 (zlato), srebro in bron z razmiki `tools/nova-proga.mjs`; suho 87/91/98 s, dež 88/92/99 s (avtopilot 85,0 s in 86,3 s).
- **Odsek**: 965 m spusta s 637 na 537 m (−10,3 %), dolgi ovinki (najmanjši polmer ~28 m). **Podaljšana 9. 12. 2026** (odločitev Mateja: proge pod 1:30 na ~1:30): prej 0,49 km (zlato 44 s), zdaj 0,98 km po isti cesti naprej proti severu (mostu Kone), začetek in pogled na štartu nespremenjena.
- **Cesta**: pol širine 2 m; prepad brez ograje na desni ob 93 % dirke (teren ~20–47 m niže 30 m od osi), na levi lomljena skalna stopnica; rjava zemlja, 151 grbin (prvih 77 nespremenjenih, na podaljšku enako goste in visoke).
- **Površje** (razgibana cesta, odločitev uporabnika 9. 11. 2026; `relief`, `docs/proge-cisterna.md`): glinasta cesta, ki jo je zgradil buldožer: zelo globoke kolesnice, blatne jame, dolgi valovi levo in desno; čez najhujše blato hlodi, položeni počez (tresejo, moker les drsi).
- **Svet** (dodelava, raziskava spodaj): sklenjen zimzeleni gričevni deževni gozd 10–26 m visok, kjer ima WorldCover drevesa (3 m od roba ceste zaradi kamere), visoka drevesa z dežnikasto krošnjo, ploščatimi koreninami in lianami (krošnja ne visi čez cesto), ob robu drevesne praproti in mlada rast, strmine zaraščene; v cilju le nekaj gledalcev; trava na grebenih; reka Loloipa v soteski ~150 m pod cesto na desni (`riverBeds`); papige nad cesto, domači prašiči, podrta drevesa in štori ob cesti.
- **Komentator**: Tapini Highway, dolina reke Loloipa, proti mostu Kone, reka Loloipa (na spodnji polovici bližje, ~130–160 m desno; imena iz OSM); oštevilčenih ovinkov ni, zato brez `turnNos`.
- **Avtopilot**: največ 40 km/h (`aiVmax`), nad prepadom pol oprijema v ovinku (`dropCare`), skozi serpentine po širši črti (`wideLine`).
- **Podatki**: sredinska črta iz OpenStreetMap; višine in prepadi iz Copernicus GLO-30, grbine izmišljene, vsakič enake (uvoznik `tools/proga-uvoz.mjs`: `prepad`, `grbine`, `siri`); raba tal ESA WorldCover.
- **Približki**: širina reke Loloipa (12 m) ni v OSM, ocena; skale, grmovje, drevesa in živali so razporejeni po rabi tal in naklonu, ne po resničnih legah; strmina pod robom prepada je strmejša od višinskega modela (polica, `ledge` v slogu sveta); table generične, brez imen podjetij.

## Raziskava kraja (dodelava, 28. 11. 2026)

- **Lega**: Tapini Highway (OSM: secondary, surface dirt), območje Goilala, provinca Central, južna stran gorovja Owen Stanley; začetek proge -8,4247, 146,9576, vožnja proti severu (Tapini). Cesta je dolga ~118 km od Hiritano Highway pri Arapokini do Tapinija in propada (javni opisi).
- **Višina in relief** (Copernicus GLO-30): cesta na ~560–640 m; desno teren pade na ~410–420 m v 200 m (soteska reke Loloipa, OSM way 1386953679, ~208 m desno pri d≈260 m), levo se dvigne 100–250 m v 300 m.
- **Podnebje**: vlažno tropsko, deževna doba ~november–april (regionalni potopisni vir).
- **Rastje**: pod ~1000 m ni gorski, ampak gričevni/nižinski zimzeleni deževni gozd (ekoregija Southeastern Papuan rain forests; gorski gozd osrednjih gora šele od ~1000 m); WorldCover: drevesa ob večini ceste.
- **Kamnina in tla**: gorovje Owen Stanley je večinoma metamorfna kamnina celinskega izvora z bazaltnimi vulkaniti na vrhu (podatek za celo gorovje, ne za cesto); cesta je glinasta, buldožerska.
- **Gradnja ob cesti in zanimivosti do 60 m**: v OSM ni nič razen ceste (tudi ob podaljšku 9. 12. ne; reka Loloipa najbližje ~126 m) (ni stavb, mostov ali vasi), zato stavb ne dodajam. Bližje: posamezna hiša Awaluta (685 m), reka Alabule (1,4 km), Kone Bridge (~0,9 km za ciljem podaljšane proge), vas Bolubolu (1,8 km), zaselka Lotuava in Fanuma; šola v bližini nosi ime osebe in je izpuščena.
- **Viri**: OpenStreetMap (ODbL), Copernicus DEM GLO-30, ESA WorldCover 2021; Wikipedia: Southeastern Papuan rain forests, Owen Stanley Range, Central Range montane rain forests; oneearth.org (ekoregija); pnghausbung.com (članek o Tapini Highway). Nikoli Google.

- **Izletna cona** (izmerjeno v igri 9. 12. 2026, po podaljšavi: `node tools/izletna-cona.js tapini`): pregrada do 3 m od roba asfalta na 100 % dolžine (levo 100 %, desno 100 %, obe 100 %; povprečno 1,1 m od roba), več kot polovica: **obstoječa izjema izletne cone** (proga je že na `main`, ostane nespremenjena, odločitev O-2-1; ni napaka).

## Dan dirke (9. 12. 2026, `js/world-tapini-dan.js`)

Posnetka dirke ali zapore na cesti Tapini–Woitape nismo našli (Wikimedia Commons ima le stari letalski posnetek letališča). Po virih: tekmovanja v PNG (motocikli, Port Moresby, Lae) progo označijo z barvnim trakom in začnejo ob 8.00 ([The National](https://www.thenational.com.pg/?p=15879), [The National](https://www.thenational.com.pg/?p=3400)); zapore podeželskih cest so posekana debla in velike skale ([RNZ](https://www.radionz.co.nz/international/pacific-news/187413/)); redarji in policija v modrem ([NBC](https://www.nbc.com.pg/post/33367/)); cesta je 118 km makadama, ljudje pomagajo vozilom čez slabe odseke ([PNG Haus Bung](https://pnghausbung.com/tapini-highway-crumbling-away-with-no-government-assistance), [NBC](https://www.nbc.com.pg/post/31353/)). Viri so samo opisi (brez prevzetih slik ali podatkov, zato ne v »Zasluge«).

V igri (možnost A, privzeta): rdeče-bel trak na kolih na startu, cilju in v vsakem drugem ovinku; debla in skale na začetku ceste; dve zavetji iz kolov s slamnato streho; svetel pikap za ciljem; 17 ljudi (večinoma redarji). Vse za črto ograje, brez trkov, v obstoječih kosih (obremenitev 136 → 138 klicev, 605,7 → 613,6 tisoč oglišč). Možnosti B in C: kartica `tapini-dan-dirke` v `docs/vprasanja.md`.
