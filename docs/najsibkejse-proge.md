# Najšibkejše proge na `main`

Odločitev O-1-14, točka 2. Seznam desetih prog, ki so na `main` 2. 12. 2026 najdlje od ravni Pikes Peaka. Dokument samo našteva, kode igre ne spreminja. Dodelave ne začne: koordinacija biketraveler po njem zažene eno sejo na progo, a samo za proge brez odprtega PR `dodelava/*`.

## Kako je seznam narejen

- **Osnova**: ocena vrzeli v `docs/dodelava-prog.md` (#1195, stanje 28. 11.), ocena 1–5 iz `docs/realizem.md` in meritve v `docs/proge-pregled.md`.
- **Svež pregled `main`**: vsaka proga je izmerjena znova. Šteje se:
  - vrstice lastnega sveta `js/world-<theme>*.js`;
  - zanimivosti v `names[]` in koliko jih ima vrstice komentatorja;
  - lasten `comm`, `alt` in `turnNos`;
  - višinski model (`dem`), `look`;
  - dolžina opisa `docs/proge/<id>.md`.
- **Stanje 2. 12. 2026**: na `main` je 115 prog (46 zamrznjenih, 69 aktivnih); vrstni red in meritve so po svežem `main` nespremenjeni, posodobljeni so odprti PR (šest PR `dodelava/*` je bilo zaprtih brez združitve).
- **Odprti PR 3. 12. 2026 (zvečer)**: zaprti brez združitve še #1213 (Bathurst), #1432, #1440, #1482, #1488 (optimizacija). Stolpca »Odprti PR« osvežena po seznamu odprtih PR; dodelave Tapini, Silkeborg, Bathurst, Sepang, Koli in Ghoufi zdaj vodi partyslo. Dodani so novi PR `realizem/*` (croatiadata) in `optimizacija/*` (partyslo), ki niso dodelava.
- **Spremembe od 28. 11.**: Kanaba (#1205) in Los Caracoles (#1242) sta dodelani na `main`, zato ju ni več med šibkimi.
- **Izpuščene**: zamrznjene proge (`test: true`, `pending: true`, 46 datotek) in proge, ki še niso na `main`. Harju gre v test (#1098), zato ga ni v seznamu.
- **Vrstni red**:
  - najprej ocena 5;
  - nato ocena 4 z najmanj točkami merila: brez komentatorja, brez vrstic ob zanimivostih, brez `alt`, majhen svet, malo zanimivosti, kratek opis.
- **Pregled vožnje** (#1330–#1336, partyslo) je naveden, kjer ima najdbo za progo. Ta dokument ga ne podvaja.

Okrajšave stolpca »Manjka«: **kom.** = lasten komentator (`comm`), **vrst.** = vrstice ob zanimivostih, **DEM** = višinski model.

## Seznam

| # | Proga (`id`) | Svet / zanimivosti | Kaj manjka | Viri | Odprti PR `dodelava/*` | Pregled vožnje |
|---|---|---|---|---|---|---|
| 1 | Tapini, Papua Nova Gvineja (`tapini`) | 20 vrstic / 0 | Nobene zanimivosti, komentator le za kronometer, brez številk ovinkov. Deževni gozd in strmina nad sotesko nista po kraju. Opis 15 vrstic. | OSM (cesta, vasi), Copernicus DEM GLO-30 (prepad), ESA WorldCover (gozd) | #1208, partyslo; test #1365 | #1335: prvi klic sovoznika šele ob štartu (nizka) |
| 2 | Silkeborg, Danska (`silkeborg`) | 134 / 11, brez vrstic | Brez komentatorja in obcestja, brez `alt`. Jezera in bukov gozd okoli steze nista po kraju. Opis 14 vrstic. | OSM (steza, jezera), Copernicus DEM, ESA WorldCover, Sentinel-2 (zima) | #1202, partyslo; zima #1087 (biketraveler) | #1336: brez napak |
| 3 | Bathurst, Avstralija (`bathurst`) | 125 / 10, brez vrstic | Gorska steza brez terena gore in razgleda nad mestom. Brez komentatorja in `alt`, opis 11 vrstic. | OSM (steza, stavbe ob progi), Copernicus DEM (gora), ESA WorldCover | **nobenega** (#1213 zaprt 3. 12.) | #1330: posamezne dolge sličice |
| 4 | Quezaltepeque, Salvador (`quezaltepeque`) | 162 / 11, brez vrstic | Brez komentatorja in `alt`. Ni ognjeniškega ozadja ne rastja in stavb po kraju. | OSM (steza, naselje), Copernicus DEM (ognjenik), ESA WorldCover | **nobenega** (#1206 zaprt 2. 12.); drugo: stolp #1080 (croatiadata) | #1333: brez najdbe za to progo |
| 5 | Sepang, Malezija (`sepang`) | 161 / 18, brez vrstic | Brez komentatorja, obcestja in `alt`. Ni tropskega rastja ne nasadov okoli, tribune niso po obrisih. | OSM (tribune, nasadi), ESA WorldCover, Copernicus DEM | #1201, partyslo | #1336: brez napak |
| 6 | Koli, Finska (`koli`) | 17 / 2, 1 z vrstico | Najmanjši lasten svet med pravimi progami. Zima in jezero sta iz skupnega graditelja, manjkata tajga in razgled z vrha. Opis 16 vrstic. | OSM (cesta, jezero Pielinen), Copernicus DEM, ESA WorldCover, Sentinel-2 (zima) | #1200, partyslo (dva kroga, +428 vrstic) | #1332: avtopilot na mokrem zapelje s ceste, samo s tekmeci (nizka, brez popravka) |
| 7 | Ghoufi, Alžirija (`ghoufi`) | 215 / 0 | Nobene zanimivosti. Kanjon, palmovi gaji in stare vasi na robu niso narejeni. Opis 13 vrstic. | OSM (cesta, vasi, gaji), Copernicus DEM (kanjon), ESA WorldCover | #1197, partyslo; višinski profil #1495 (croatiadata) | #1331: brez napak |
| 8 | Aguascalientes, Mehika (`aguascalientes`) | 233 / 6, brez vrstic | Brez komentatorja in `alt`. Ni sušnega rastja ne mesta za stezo. Opis 14 vrstic. | OSM (oval, mesto), Copernicus DEM, ESA WorldCover | **nobenega** (#1211 zaprt 2. 12.); #1432 zaprt | #1330: brez napak |
| 9 | Livorno, Italija (`livorno`) | 467 / 19, brez vrstic | Edina prava proga brez `look`, DEM in `alt`, brez komentatorja. Stavbe so škatle, manjkajo svetilke in borovci (`realizem.md`, ocena 3,5). | OSM (stavbe, svetilke 178, postajališča 48), Copernicus DEM, ESA WorldCover | **nobenega** (#1220 zaprt 2. 12. brez združitve; `look` čaka Fable); #1360 samo opis izletne cone; optimizacija #1480, ograje #1125, odcepi #1016 | #1334: AI po stiku obtiči ob steni → Trki #608 (nizka) |
| 10 | Hiva, Uzbekistan (`hiva`) | 405 / 8, brez vrstic | Brez DEM, `alt` in vrstic ob zanimivostih. Obzidje in minareti ob cesti niso v pravem razmerju. Opis 14 vrstic. | OSM (obzidje, minareti, vrata), Copernicus DEM, ESA WorldCover | **nobenega** (#1209 zaprt 2. 12.; bil je samo komentator); drugo: stavbe #1441 (croatiadata), optimizacija #1486, odcepi #1016 | #1331: avtopilot zmaga za 0,5–1,7 %, ni napaka |

**Pet od desetih prog ima odprt PR `dodelava/*`** (Tapini, Silkeborg, Sepang, Koli, Ghoufi). **Pet nima nobenega:** Bathurst, Quezaltepeque, Aguascalientes, Livorno in Hiva (PR #1213, #1206, #1211, #1220, #1209 zaprti brez združitve). Seje, ki vodijo odprte PR, naj vrzeli iz stolpca »Kaj manjka« preverijo na svoji veji; za pet prog brez PR koordinacija odloči, ali zažene novo sejo (največ ena proga na sejo).

## Naslednje šibke proge brez odprtega PR

Koordinacija morda želi nove seje. Zato so tu še prave proge za deseterico in njihovi odprti PR:

| Proga (`id`) | Svet / zanimivosti | Kaj manjka | Viri | Odprti PR | Pregled vožnje |
|---|---|---|---|---|---|
| Envalira, Andora (`envalira`) | 233 / 5, brez vrstic | Ni v analizi #1195. Krog 0,7 km nima komentatorja ne `alt`, zanimivosti je le 5. | OSM (krog, prelaz), Copernicus DEM, ESA WorldCover, Sentinel-2 (zima) | **nobenega** `dodelava/*`; stavbe #1491 (croatiadata), izletna cona #1355 | #1331: brez napak |
| Tuzla, Turčija (`tuzla`) | 299 / 16, brez vrstic | Brez komentatorja in `alt`. Morje in mesto v ozadju nista narejena. | OSM (steza, obala), Copernicus DEM, ESA WorldCover | #1099 (`grafika/tuzla-pikes`), croatiadata; #1489 | #1335: v redu |
| Lombok, Indonezija (`lombok`) | 292 / 17, brez vrstic | Brez komentatorja in `alt`. Obala in ognjenik v ozadju nista narejena. | OSM (steza, obala), Copernicus DEM (ognjenik), ESA WorldCover | #1100 (`grafika/lombok-pikes`), croatiadata; stavbe #1493; telefon #1399 | #1334: brez napak |
| Nürburg, Nemčija (`nring`) | 515 / 32, brez vrstic | Brez komentatorja, opis 6 vrstic. Gozd ob progi je v igri trava, od 61 stavb jih je 19 (`realizem.md`, ocena 3,0). | OSM (stavbe), Copernicus DEM, ESA WorldCover | **nobenega** (#1224 zaprt 2. 12. brez združitve); #1338 zaprt, nadomešča ga paket AI v dežju #1394; #1367 samo test; optimizacija #1473 | #1333: AI v dežju zapelje s ceste pri s≈7200–7310 (srednja) |
| Ujarrás, Kostarika (`ujarras`) | 357 / 0 | Nobene zanimivosti. Manjkajo ruševine, dolina z jezerom in kavni nasadi. | OSM (ruševine, nasadi), Copernicus DEM, ESA WorldCover | **nobenega** (#1204 zaprt 2. 12.); drugo: pot iz OSM in DEM #1393 (biketraveler) | #1335: kratek izlet tekmeca (nizka) |

Tuzla in Lombok nimata veje `dodelava/*`, imata pa odprt PR croatiadata »grafika do ravni Pikes Peaka« z enakim namenom. **Brez kakršnega koli odprtega PR so Envalira, Nürburg in Ujarrás** (Nürburg ima samo paket AI v dežju #1394, test #1367 in optimizacijo #1473; #1355 za Envalira je samo opis izletne cone).

## Prekrivanja

- **Pregled vožnje** (partyslo, #1330–#1336) in njegovi popravki (#1337–#1339): ta dokument samo navaja njihove najdbe. Najdbe AI ob stiku sodijo v Trke #608.
- **Dodelave** v stolpcu »Odprti PR«: dokument jih ne spreminja.
