# Giza, Egipt

[← Vse proge](../../README.md#proge) · proga `giza` (`js/tracks/giza.js`, okolica `js/world-giza.js`, podatki `js/data/giza.js`)

Odprta cesta (dirka, kronometer, dvoboj v prometu, beg pred policijo) po današnjih cestah planote v Gizi: od Sfinge proti zahodu navkreber mimo Velike in Druge piramide, okoli Tretje piramide do razgledišča, nato po puščavski cesti in skozi mestne ulice do glavne ceste. Dirka meri 9,93 km (start 247 m za prvo točko, cilj 150 m pred koncem črte), višine 19–102 m (vzpon 80 m na planoto in spust nazaj). Načrt v6 (PR #1212), desni promet, 4 kontrolne točke, ni v velikem prvenstvu.

- **Oblika proge:** sredinska črta iz OpenStreetMap (`tools/proga-podatki.py`, `tools/giza/config.json`), proga in podatki okolice iz `python3 -I tools/giza/build.py track` in `world` (ne urejaj `js/tracks/giza.js` in `js/data/giza.js` ročno). Širine po pravih cestah, razširjene na dirkalno širino (polširine 4,5–5,5 m). Višine: Copernicus DEM GLO-30 brez krošenj (Meta / WRI) in stavb (OSM), zglajene.
- **Odločitev O-28-33 (Matej, izjema pri izletni coni):** ob cesti pesek do asfalta kot v resnici; ograj, ki jih viri ne kažejo, ni. Nevidne ograje jedra so na planoti in v puščavi ~8 m za robom ceste (na 99 % dolžine več kot 6,5 m; v lasnicah in križiščih do ~20 m, pri s ≈ 3900 m, kjer se cesta vrne k sebi, 3,7 m), v mestu 3,4 m (hiše). Preverja `tests/giza.test.js`.
- **Znamenitosti** (razdalja od sredine ceste do obrisa iz OSM): Sfinga 55 m (s ≈ 150 m), Velika piramida 86 m (s ≈ 670 m), Druga piramida 81 m (s ≈ 790 m), mastabe 50 m (s ≈ 830 m), Tretja piramida 290 m (s ≈ 1830 m, vidna ob obvozu in z razgledišča). Piramide so v pasovih apnenčastih plasti na obrisih iz OSM (Velika brez vrha) z današnjimi višinami in nakloni po meritvah (Velika 138,5 m in 51,84°, Druga 136,4 m in 53,13° z ostankom obloge pri vrhu, Tretja 61 m in 51,2°); Sfinga iz kvadrov (dolžina ~73 m, višina ~20 m, obrnjena proti vzhodu); mastabe kot nizki kamniti bloki.
- **Okolica (do ~60 m od ceste):** pesek in kamnita tla planote, hiše mesta samo po obrisih iz OSM (211 tlorisov; ravne strehe), palme samo, kjer je raba tal polje ali naselje, nizko grmičevje. Živali: kamele in osli (`zivali`, brez stvari ob cesti). Gledalcev malo. Dlje samo teren (površinski model, ±12 km).
- **Imena na zaslonu:** samo opisna (Sfinga, Piramide, Pod tretjo piramido, Razgledišče, Puščavska cesta, Mesto, Do glavne ceste).
- **Meni:** slika `assets/tracks/giza.webp` in `giza-rain.webp` (`maketa-menija/orodja/proge_igra.json`), video zavoja pod Veliko piramido `assets/maps/corner-giza.webm` (`tools/menu-corners.json`, kamera 2 iskanja), kraj na globusu in obris Egipta (`tools/menu-globe.mjs`), zastava `assets/flags/egypt.svg`.
- **Višine na zaslonu** (`alt`, `altTop`): start ~22 m, vrh planote pri razgledišču 102 m (Copernicus DEM), cilj ~21 m. Konca ceste sta skoraj enako visoko, zato jedro (`altAt` v `js/core.js`) pri razliki koncev pod 1 m višino prikaže meter za metrom; prej je zaslon ves čas kazal 21–22 m, seznam prog pa »spust 0 m«.
- **Medalje** (kronometer, serijski reli avto na avtopilotu × 1,01): suho 267 / 280 / 301 s, dež 309 / 324 / 349 s, zima 302 / 317 / 341 s, sneg 361 / 379 / 408 s.
- **Prelet** pred dirko (kot Katu-Jaryk in Caracoles): start, sedem imenovanih krajev, cilj.
- **Številke ovinkov** na zaslonu kronometra: uradnega številčenja ni, zato so oštevilčeni vsi modelirani ovinki med startom in ciljem po vrsti črte OSM (1–33).
- **Vreme in prah** (`rainP`, `cloudTh`, `dust` v `tools/giza/build.py`): puščavski rob Kaira ima okoli 25 mm dežja na leto v 3–4 dneh (normale WMO za Kairo), zato dež redko (0,02, manj kot Lusail 0,04); nebo skoraj vedno jasno, sence redkih oblakov šibke (0,08); s ceste se dvigne gost, svetel oblak finega peska planote.
- **Zvok okolja** (`js/sfx-okolje.js`): puščavski veter na odprtem pesku in prah, ki ga nosi veter (nov glas »pesek«); v mestu in pri vasi ob startu hiše, brez zvonov.
- **Resnica (dodelava 15. 12., `dodelava/giza-resnica`):** po opisih kraja in javnih podatkih (brez slik zemljevidnih storitev).
  - **Tla:** bled, sivo-rumen apnenčast pesek in grušč planote namesto oranžnega. Ob cesti nizki apnenčasti kamni (14–55 m od sredine, samo na golih tleh po ESA WorldCover).
  - **Svetloba in nebo:** svetlo, rahlo zamegljeno nebo s prahom, toplo sonce in bledo meglena daljava (`look` v `tools/giza/build.py`).
  - **Mesto:** tipične nedokončane hiše roba Kaira.
    - Večinoma rdeča opeka med sivim betonskim okvirjem: vidne plošče nadstropij in štrleči stebri ali goli okvir za naslednje nadstropje na strehi.
    - Del hiš je ometanih v bež in okru, z ograjo na strehi; velike stavbe 4–5 nadstropij.
    - Tla med hišami so sivo-rjav prah.
  - **Cesta:** od sonca zbledel, zaprašen asfalt. Na robovih pesek, ki ga nanese veter: do 1,5 m na asfalt, po odsekih in straneh različno, mehko prelit v asfalt.
  - **Proračun** (`tests/browser/perf.test.mjs`): pred 76 klicev in 195 tisoč oglišč (največ 91 / 206 tisoč), po 84 in 215 tisoč (največ 99 / 229 tisoč).
- **Približki:** enotna dirkalna širina, piramide brez stopnic, hodnikov in razpok, Sfinga poenostavljena, višine hiš (OSM jih nima; po številu nadstropij in velikosti tlorisa), barve opeke, ometa, peska in asfalta po opisih kraja, kamni in naneseni pesek razporejeni naključno, razporeditev dreves po pokrovnosti tal (ESA WorldCover).
- **Viri:** © OpenStreetMap contributors (ODbL 1.0), Copernicus DEM GLO-30, ESA WorldCover 2021 (CC BY 4.0), Meta / WRI High Resolution Canopy Height Maps (CC BY 4.0), Natural Earth (javna last, obris države); glej `README.md`, »Zasluge«.
