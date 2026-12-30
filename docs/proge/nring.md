# Nürburg, Nemčija

[← Vse proge](../../README.md#proge) · proga `nring` (`js/tracks/nring.js`)

Prava severna zanka pri Nürburgu v Nemčiji v pravem merilu: en krog (20,7 km) proti **99 tekmecem** (na drugih progah jih je 21, v prvenstvu 19) z **letečim startom** (glej **Leteči start**), ki so tu hitrejši kot drugod, start in cilj pri tribuni T13, vožnja v smeri urinega kazalca. Oblika proge je iz OpenStreetMap, višine pa iz satelitskih višinskih modelov (SRTM in Copernicus), zato so klanci in spusti pravi: od T13 (~620 m) po Fuchsröhre navzdol do Breidscheida (~335 m, najnižja točka), nato dolg vzpon do Hohe Acht (~617 m). Ovinka Karussell in Kleines Karussell sta nagnjena (betonska skleda na notranji strani, avto ju lahko odpelje hitreje), na Flugplatzu, v Pflanzgartnu in na Sprunghüglu avto poskoči. Med vožnjo se pod uro izpišejo imena ovinkov (Hatzenbach, Flugplatz, Fuchsröhre, Adenauer Forst, Wehrseifen, Breidscheid, Bergwerk, Kesselchen, Karussell, Hohe Acht, Brünnchen, Pflanzgarten, Schwalbenschwanz, Döttinger Höhe …), pri KROG pa, koliko kilometrov kroga je že za tabo. Gozd, travniki, vasi in mostovi so postavljeni po pravi rabi tal in stavbah iz OpenStreetMap; gozd ima smreke, bukve, macesne in suhe smreke, ob robu grmovje in mlado drevje, tla pod krošnjami so temna. Na asfaltu so grafiti in zastave navijačev (največ pri znanih ovinkih in na Döttinger Höhe), katranske razpoke, zaplate in sledi gum pred počasnimi ovinki. Ob progi so kampi navijačev (šotori, prikolice, paviljoni, zastave, odri), reklame na ograjah, maršalske hišice s številkami na vsakih 250 m, table 300/200/100 pred zaviranjem in puščice v najostrejših ovinkih; pod mostovi proge tečejo ceste, na Döttinger Höhe so drevored in ograje ob poljih.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js nring`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 4,5 m od roba): izletna cona je.

**Dovozne ceste** (paket Realizem E1, `docs/realizem/paket-e.md`): na 10 mestih, kjer ima OpenStreetMap dovoz do proge, je jeklena ograja odprta, čez odprtino stoji vrsta oranžnih stebričkov, za njo pa gre do ~60 m v gozd ali čez travnik makadamska pot (samo videz, nihče ne vozi po njej; nevidna ograja proge je cela). Bela robna črta in robniki tečejo čez ustje naprej.

## Raziskava kraja (dodelava; začel biketraveler, nadaljeval jure.kopac26, vodi partyslo)

Viri: OpenStreetMap (© OpenStreetMap contributors, ODbL: sredinska črta, raba tal, stavbe, mostovi, ledinska imena ovinkov, že v `js/tracks/nring.js`), SRTM (javna domena) in Copernicus DEM GLO-30 (višine, že v `NRING_H` in `dem`), javni opisi pokrajine (Hocheifel). Podatki z oznako »opis« so preverjeni 9. 12. 2026 v javnih spletnih opisih (deželna izobraževalna knjižica o Eiflu, geološki pregledi visoke Eifel, podatki postaje DWD Nürburg-Barweiler); kjer so si viri različni, sta navedeni obe številki.

- **Lega**: Hocheifel (visoka Eifel), Porenje-Pfalška, okoli vasi Nürburg, ~50,34° S, 6,95° V. Zanka teče okoli hriba z gradom Nürburg (bazaltni stožec, 678 m, v enem viru 676 m; najvišje ležeči grad v Porenju-Pfalški; preverjeno) v smeri urinega kazalca; od starta T13 na planoti proti zahodu, po Fuchsröhre v dolino potoka pri Breidscheidu, nato vzhodno navzgor pod Hohe Acht in po Döttinger Höhe nazaj.
- **Višina** (DEM vzdolž črte): start T13 ~620 m, najnižje Breidscheid ~335 m, Hohe Acht (ovinek) ~617 m; razlika ~285 m na krogu 20,8 km. Vrh Hohe Acht (747 m, najvišji v Eiflu: podnožje iz spodnjedevonskih kamnin, vrh iz bazalta; preverjeno) je ~2 km vzhodno od ovinka, zunaj pasu 60 m.
- **Podnebje**: Köppen Cfb (zmerno, vlažno, hladna poletja; podatki #763); pogosta megla in nizki oblaki na planoti, dež vse leto, sneg pozimi (opis, ni številk). Postaja Nürburg-Barweiler (485 m, DWD): letne padavine po posameznih letih 470–680 mm (2016: 655, 2018: 470, 2020: 679, 2025: 614), sonca ~1650 ur (2024), pozimi do okoli −12 °C; januar podnevi okoli 2 °C, ponoči okoli −1 °C (preverjeno; tridesetletnega povprečja v virih ni bilo). V igri: `rainP` 0.45, `cloudTh` 0.22 (ostane).
- **Rastje**: v pasu ob progi ~82 % gozda po OSM (`docs/realizem.md`; po WorldCover 76 %, glej **Realizem**); smrekovi nasadi, bukev, macesen, na Döttinger Höhe drevored in polja, ob jarkih grmovje (opis, OSM `landuse`/`natural`).
- **Kamnina in tla**: podlaga so spodnjedevonske kamnine Renskega skrilavega gorovja (preverjeno; vrste kamnin: skrilavci, droba in peščenjaki, opis); na njih bazaltni stožci (grajski hrib, Hohe Acht) vulkanskega polja visoke Eifel, okoli 300 žrel na ~1000 km², dejavnih pred 46–18 milijoni let (alkalni olivinovi bazalti; preverjeno); plitva rjava tla na preperelem skrilavcu (opis). V vkopih ob cesti siv razpokan skrilavec.
- **Gradnja ob cesti** (OSM): 61 stavb v pasu ob progi (stari števec; v igri je zdaj 127 od 128 vnosov `bld`, merjeno 6. 12. z `Render.world.stats`), zaselek Breidscheid v dolini, tribune in boksi pri T13, 6 mostov proge čez ceste (`brO`), 2 mosta čez progo (`brU`); maršalske hišice, ograje, kampi navijačev (Brünnchen, Pflanzgarten).
- **Znamenitosti do 60 m** (OSM ledinska imena, vse že v `names[]`): Hatzenbach, Flugplatz (staro letališče na planoti), Schwedenkreuz (kamnit križ ob cesti), Fuchsröhre, Adenauer Forst, Breidscheid (most nad cesto v dolini), Ex-Mühle (nekdanji mlin), Bergwerk (nekdanji rudnik), Kesselchen, Karussell (betonska skleda), Hohe Acht, Brünnchen, Pflanzgarten, Schwalbenschwanz, Galgenkopf, Döttinger Höhe, Antoniusbuche (stara bukev), Tiergarten, Hohenrain.

**Deli drugih računov (ne spreminjam)**: ptice in živali #1060 (jurekopac26), stavbe `bld`/`parceleNR` #1052 (partyslo), barva krošenj in tal `World.rastje` #763 (croatiadata), stranske ceste `stranske` #678 (croatiadata). Tla ob cesti: moji osnutki chase (`world-chase-bt17/53/55/77.js`), brez podvajanja.

## Značaj in dodelava (jure.kopac26, 6. 12. 2026)

- **Značaj**: dolga gozdna cesta po valoviti planoti visoke Eifel, ozka, z robniki in jeklenimi ograjami tik ob asfaltu; za ograjo takoj gozd (smreke in bukve), na odprtih delih (Flugplatz, Döttinger Höhe, okoli T13) travniki in polja. Proga se ves čas spušča in vzpenja (~285 m razlike), z več skoki in slepimi vrhovi; svetla in odprta samo na planoti, v dolini pri Breidscheidu temna in zaprta.
- **Gozd ob ograji** (`js/world-nring.js`): debla zdaj od 2 m za ograjo (prej 3,2 m), tretjina razredčena do 4,5 m (pas, ki ga vzdrževalci čistijo za ograjami; prej 7 m). Kjer je po OSM gozd, se pokošen rob konča ~2 m za ograjo, naprej so svetlejša gozdna tla iz listja in mahu (`NR.colMod`, ne spremeni barv krošenj #763). Delež gozda po OSM tik ob progi je manjši kot dlje (1 m za ograjo 31 %, 6 m 44 %, 15 m 58 %, 40 m 62 %), zato ostanejo travnate jase tam, kjer so v resnici.
- **Proračun**: drevesa 93 624 → 94 656, robna 4 295 → 4 614, brez novih klicev risanja (golden nring 176 klicev / 387 tisoč oglišč, meji 203 / 428).
- **Stavbe in imena**: vseh 32 imen v `names[]` ima že vrstice, stavb je v igri 127 (vrstica v `docs/dodelava-prog.md` je bila zastarela). Komentator (`comm`) je v #1267 (biketraveler), tu ga ne podvajam.
- **Sliki pred/po** (gozd ob ograji, 13,5 km, za avtom): `docs/slike/dodelava/nring-ograja-pred.webp`, `nring-ograja-po.webp` (drugo ime kot v #1267, brez spora ob združevanju).

## Predmeti in parkirišča ob progi (jure.kopac26, 21. 12. 2026)

Iz OpenStreetMap (ODbL), pas do 60 m, `tools/proga/nring-predmeti.py` (zamik proge glede na OSM je upoštevan po kraju); podatki `predmeti` in `parkirisca` v `js/tracks/nring.js`, risanje v `js/world-nring.js`.
- **Predmeti**: 10 zapornic in 3 vrata na dovozih, kamnit križ Schwedenkreuz (~3,54 km, desno, 2,9 m), 2 radijska stolpa (~0,28 in ~2,02 km), 21 samostojnih dreves.
- **Parkirišča**: 15 (od 60 m² naprej), asfalt ali makadam po OSM, na njih stojijo avti. Od ceste se najbolj vidijo pri ~1,91–2,04, ~7,96–8,03, ~14,22–14,36 in ~19,11–19,19 km. Na njih ni gozda ne šopov trave, ograja ob Döttinger Höhe se pred njimi konča.
- **Privzeto, ne po viru**: višina stolpov (20 m) in velikost samostojnih dreves; OSM ju nima.
- **Proračun**: drevesa 90 318 → 90 090, risanje v mejah (`tests/browser/perf.test.mjs`); brez novih ljudi, brez trkov, vožnja enaka.
- **Odločitve uporabnika 21. 12.** (rob asfalta in podlaga se spremenita, jedro fizike ne); širine in mivko izračuna `tools/proga/nring-sirina.py`:
  - **Širina ceste** (`widths`, izbira C »vmes«): na pol poti med OSM in dosedanjimi 11 m, najmanj 9 m, prehodi 30 m, kjer OSM širine nima, ostane 11 m. Po krogu 9,1–11,5 m (povprečje 9,9 m; OSM večinoma 7,6–8,5 m). Zadnjih ~750 m pred ciljem najmanj 9,8 m namesto 9 m: tam stoji štartna vrsta 100 avtov in najširša vozila sicer ne bi bila cela na asfaltu.
  - **Mivka** (`gravelStrips`, izbira B): ob levem robu 3,86–4,01, 14,44–14,54 in 15,29–15,40 km, od robnika do ograje; zavira kot vsaka mivka v igri.
  - **Brv** (`brU`, izbira B): 3 m po OSM namesto 6,5 m. To je gozdna pot pod progo pri ~4,02 km blizu Aremberga; prejšnji zapis »pri Breidscheidu« je bil napačen. Most pri ~19,7 km ostane 6,5 m, ker mu OSM širine ne da.
- **Pregled grafike (21. 12.)**: mivka ima svoje zrno (slika peska, prej obarvan asfalt), odsevni stebrički ne stojijo več v mivki (5 jih je odpadlo), modri in zeleni parkirani avti so svetlejši.
- Slike pred/po: `docs/slike/nring-resnica/`.

## Realizem G → S → E (partyslo, 9. 12. 2026)

Po `docs/realizem.md` (»Kaj najprej« G → S → E), samo iz virov; poravnava na OSM raceway (`tools/cesta/osm.py`), proga v igri je ponekod 10–17 m vstran od OSM, zato se vzorči z lokalnim zamikom proge.
- **G, gozd ob progi** (`tools/proga/nring-rastje.py`, ESA WorldCover 2021, 10 m): v pasu 8–60 m je bilo po rabi tal 58 % gozda, WorldCover jih ima 76 %. Odprta celica (16 m) 14–60 m od sredine postane gozd, kjer je drevje na vsaj 7 od 9 točk, ni pozidano, ni stavbe do 20 m in celica ni osamljena: zdaj 66 % (697 celic). Pas do 14 m (bankina, varnostni pas, ograje) ostane.
- **S, stavbe** (`tools/proga/nring-stavbe.py`, OSM): v pasu 60 m je bilo v igri 17 od 36 stavb iz OSM; dodanih 8 manjkajočih (tloris iz obrisa, nadstropja iz `building:levels`, hale za industrijo in trgovine), z zamikom sosednjih stavb v igri, da se ne prekrivajo. Brez gradbišč, ruševin in nadstreškov. Barve streh iz Sentinel-2 so preizkušene in opuščene: 10 m piksel pri hišah do ~300 m² zajame vrt (NDVI 0,3–0,7), barva ni zanesljiva.
  - **Odločitev B (9. 12.)**: vseh 136 stavb je prestavljenih na mesta iz OSM (`--prestavi`), z lokalnim zamikom proge, da ostanejo prav glede na cesto v igri. 105 jih ima par v OSM (podobna ploščina in razmerje stranic, do 40 m; tloris in smer iz obrisa, višina in vrsta ostaneta), 31 brez para se premakne kot 5 najbližjih. Premik: mediana 8,5 m, p90 19,5 m. 4 nova prekrivanja so razmaknjena, 1 stavba je odmaknjena od ceste (vogali vsaj pol širine + 6 m od osi). Slike: `docs/slike/realizem/nring-b-pred.webp`, `nring-b-po.webp` (19 480 m).
- **E**: dovozne ceste E1 (zgoraj) so že narejene; v tem prehodu brez sprememb.
- **Sliki pred/po** (za avtom): `docs/slike/realizem/nring-pred.webp`, `nring-po.webp`.

## Merilo Pikes Peaka: kaj ostane in zakaj (partyslo, 9. 12. 2026)

- **Višina na HUD** (`alt`): ni dodana. `Track.altAt` višino računa linearno med startom in ciljem; na zanki sta start in cilj na isti višini (T13 ~620 m), zato bi HUD ves krog kazal ~620 m. Pravo višino bi dala samo sprememba skupne kode (`js/core.js`), kar ni del te dodelave.
- **Številke ovinkov** (`turnNos`): niso dodane. Severna zanka ovinkov uradno ne številči, ima samo ledinska imena; ta so že vsa v `names[]` (32, z vrsticami).
- **Prelet** (`fly`): ni dodan. Prelet se v igri začne samo na progah na čas (`timeTrial`, `js/game.js`), tu pa je dirka s 100 avti in letečim startom.
- **Komentator** (`comm`) ostane v #1267 (biketraveler).

## Po odgovorih uporabnika (partyslo, 23. 12. 2026)

Popis po 200 m (#2098) in tri odločitve; os, širina, trki in vožnja so enaki. Vir: OpenStreetMap (ODbL), poravnava z `tools/cesta/osm.py` (mediana 5,3 m).
- **Mreže 2 (strogo po zemljevidu, odstranjene vse)**: lovilnih mrež, stebrov in praznih pasov na njih ni več nikjer, tudi pred gledalci in na ravnini T13 ne (`js/world-nring.js`). Kjer jih ima OSM, spet stojijo od osmega kroga (28. 12.).
- **Ruševina 1 (zidovi brez strehe)**: stavba pri ~1,99 km L je bila cela hiša 32 × 14 m, 14 m vstran. Zdaj je na mestu iz OSM (glavno krilo 32,7 × 8,2 m) kot nova vrsta `bld` 3: štirje zunanji zidovi in en prečni, kosi 2,3–5,6 m, nekaj podrtih na 0,9 m, brez strehe. Prizidek 4,1 × 5,1 m je narisan v drugi fazi (vrsta `bld` 4, spodaj); ograje okoli ruševine v OSM ni.
- **Ravnina 1 (obe javni cesti, betonska ograja, podvoz, brez vozil)**: `javne` v `js/tracks/nring.js` izvozi `tools/proga/nring-ceste.py` iz OSM za 17,78–20,70 km, do 90 m od osi: 35 odsekov cest (širina iz `width`, sicer po pasovih ali razredu: 7,5 / 6,5 / 6 m, poti 4 m), betonska ograja ob levi cesti 17,84–18,56 km (26 točk, 0,81 m), 4 drogovi 19,75–20,37 km. Ceste ležijo na terenu; drevje, lesena ograja in parkirišča se jim umaknejo. **Podvoz** pri 18,72 km (cesta pod progo, v OSM predor) je nov most proge v `brO`: na 32 m je ob progi zid mostu namesto jeklene ograje (črta trka enaka), javni cesti gresta čez izkop po svojih mostovih z betonskim robom.
- **Neznano, zato ni narisano**: talne oznake javnih cest, videz betonske ograje in drogov (OSM da samo lego), žice med drogovi. Izkop podvoza je širok ±95 m (skupni graditelj mostov); v resnici ga ob javnih cestah ne poznamo.
- **Meritev** (`PERF_ONLY=nring node tests/browser/perf.test.mjs`): prej 176 klicev, 384 tisoč oglišč; potem 176 klicev, 381 tisoč oglišč (meja 300 / 900 tisoč). Nič novega na asfaltu ali bankini proge.
- **Ocene odsekov po slikah za avtom** (1–5): start 0,1 km 3 (boksi in tribune po OSM še manjkajo); ruševina 1,96 km 4; betonski ovinek 11,98 km 4 (gledalci brez mreže pred seboj); ravnina 17,9–18,7 km 4; podvoz 18,72 km 3 (izkop preširok, rob neznan); 19,1–20,1 km 4.
- **Slike prej/potem** (za avtom, ista mesta, dva kroga popravkov; v repozitoriju jih ni): `node tools/shot.mjs nring --m 100,1960,11980,17940,18200,18716,19080,19500,20100 --lezece --velika`, stanje prej z `--pred <ref>`. Drugi krog: plošča mostov javnih cest je pod asfaltom (prej je svetel beton gledal skozi), lesena ograja ne teče več skozi izkop podvoza.
- **Ostane iz popisa** (ni v teh treh izbirah ali zahteva novo izbiro videza): lovilne mreže, kjer jih OSM ima (L 2,30–2,74, 11,30–11,97, 12,12–12,44, 13,07–13,94, 14,03–14,49, 15,16–15,33, 15,50–15,94, 16,03–16,59, 16,69–16,87 km; D 0,20–1,48, 6,11–6,38, 7,12–7,90, 16,97–17,29 km); zid L 7,87–8,17 km; boksi ob startu (druga naloga); pet asfaltnih izhodov D (6,07–6,11, 6,77–6,80, 7,81–7,86, 8,06–8,11, 8,47–8,49 km); javne ceste drugod (npr. 1,8–2,0 km); gozd L ob ravnini in pri Karussellu; vodni zbiralniki, poti in drobni predmeti; ograja na D strani ravnine ostane lesena.

### Ostanek popisa (partyslo, 23. 12. 2026, veja `dodelava/nring-odgovori`)

Samo `js/tracks/nring.js`, `js/world-nring.js`, `tools/proga/nring-ceste.py`; os, širina, črta trka in vožnja enaki, nič na asfaltu. Vir: OpenStreetMap (ODbL). Mrež ta krog ni vrnil (odločitev »mreže 2«; vrnil jih je osmi krog).
- **Zid L 7,87–8,17 km** (`barrier=wall`, 2 kosa, 21 točk): `javne` vrsta 3, riše ga `js/world-nring.js` za jekleno ograjo. Kjer je v OSM bližje od črte trka igre (8,03–8,17 km), stoji 0,8 m za njo. Neznano, zato privzeto: višina 1,5 m, siv omet, kapa.
- **Javne ceste drugod** (do 60 m od osi, brez mostov nad progo): L 0,39–0,76 km, D 1,82–1,88 km, L 1,92–1,95 km (pod mostom proge 1,91 km), L 15,20–15,34 km; 7 odsekov, drevje nad njimi umaknjeno.
- **Trije asfaltni izhodi D** (kratki kraki `highway=raceway` iz osi): 6,07, 7,81, 8,06 km; asfaltni pas 5 m (širina privzeta) od 0,6 m za ograjo navzven. Ograja je bila tu še zaprta (odprtine: »Tretja faza«). 6,77 km: krak se v OSM konča ~2 m za ograjo igre, ni kaj narisati; 8,47 km: v OSM na D ni poti (neznano).
- **Podvoz 18,72 km** (pregled slik 18,70 in 18,74 km): rob in ograja proge tečeta čez most brez prekinitve, javna cesta gre pod njim; izkop še vedno preširok (skupni graditelj mostov, ni v datotekah te proge).
- **Meritev**: prej 176 klicev, 381 tisoč oglišč; potem 176 klicev, 383 tisoč oglišč (telefon, meja 205 / 409 tisoč).
- **Ocene** (za avtom, 1–5): zid 7,88–8,14 km 4 (višina in barva privzeti); ceste 0,45–0,64 km 4, 1,86–1,93 km 4, 15,26 km 4; izhodi 6,06 in 8,05 km 3, 7,80 km 3 (pas za zaprto ograjo je komaj viden); podvoz 18,72 km 3 (izkop).
- **Slike prej/potem** (v repozitoriju jih ni): `node tools/shot.mjs nring --m 7880,8000,8080,450,640,1860,1930,15260,6060,7800,8050,18700 --lezece --velika --pred 0c3f4f5`.
- **Odprto**: boksi (v OSM vzporedna steza 7–9 m, 8–18 m od osi, prekriva črto trka igre 9–11 m; startni zid **D** −38…154 m, prej tu napačno »L«: brez premika črte trka se ne da; rešeno v »Tretji fazi«); odprtine v ograji pri izhodih (črta trka); gozd ob progi po virih (`tools/proga/nring-rastje.py`: L ob ravnini, 11,8–12,4 km L, 16,8–17,0 km L, 0–0,2 km D); ograja ruševine 1,99 km (prizidek je narisan, druga faza); javne ceste na drugih odsekih; drugi krog ogleda slik.

### Najdbe pregleda (partyslo, 23. 12. 2026, isti PR)

`js/world-nring.js`, `js/tracks/nring.js`, `js/world.js` (samo neobvezni obseg izkopa pri mostu; brez njega enako kot prej, druge proge nespremenjene). Os, širina, črta trka in vožnja enaki. Vir: OpenStreetMap (ODbL).
- **Table in zid L 8,09–8,15 km**: zid je šel skozi tablo »EX-MÜHLE« (8,085 km) in štiri puščične table (8,11–8,15 km). Tabla, ki bi jo narisani zid sekal, zdaj stoji 0,45 m za zidom in s spodnjim robom nad njim (1,8 m); zid ostane cel.
- **Pasovi izhodov D**: kos pasu, ki bi segel pred ograjo, je odrezan 0,6 m za njo (štirje kosi: 6,09, 7,83, 8,07 in 8,08 km; pri zadnjem je bil vogal 2,1 m pred ograjo). Druge javne ceste so nedotaknjene.
- **Podvoz 18,72 km**: v OSM teče cesta pod progo v treh predorih (pod severno javno cesto 39–26 m od osi, pod progo 17…−11 m, pod južno −19…−40 m), severno od 39 m se v zanki vzpne na javno cesto, južno od −40 m zavije proti zahodu. Izkop je zato raven samo do portalov (39 m severno, 40 m južno od osi) in je pri 78 m severno oziroma 87 m južno spet na terenu (prej ±95 m); zapis `brO: [x, z, f1, r1, f0, r0]`. **Neznano**: prečni prerez (dno 12 m, nagib brežin) je privzeti iz skupnega graditelja; ali so ob cesti brežine ali oporni zidovi, viri ne povedo, zato ni spremenjen (potrebna odločitev videza).
- **Slike prej/potem** (v repozitoriju jih ni): `node tools/shot.mjs nring --m 8000,8080,8130,18680,18720 --lezece --velika --pred cb96130`. Razlika: 8,08 km 0,5 %, 8,13 km 0,4 %, 18,68 km 0,2 %, 18,72 km pod 0,1 % (za avtom se obseg izkopa komaj vidi).
- **Ocene** (za avtom, 1–5): zid in table 8,08–8,14 km 4; izhod 8,06 km 3 (pas za zaprto ograjo); podvoz 18,72 km 3 (prerez neznan).
- **Ni narejeno, ostane odprto**: gozd ob progi po virih, ograja ruševine 1,99 km (v OSM je ni), izhoda 6,77 in 8,47 km (v OSM ni kaj narisati), odprtine v ograji in boksi (črta trka). Vse to je rešeno ali odločeno v »Tretji fazi«.
- **Table razdalj pred ovinki** (300, 200, 100 m; `js/world-nring.js`): en niz na ovinek in nobene table čez drug ovinek; ostane 29 od 39 tabel graditelja (6 podvojenih, 4 čez sosednji ovinek). Ostala scena, rob trka in vožnja so enaki.

## Druga faza (partyslo, 23. 12. 2026)

Cela proga prevožena v pogledu za avtom na 100 m (207 slik) in primerjana z OSM. Lukenj, lebdenja, pretrgane ograje ali dreves na asfaltu ni. Slike: veja `slike/nring-faza-2`.

**Popravljeno (po OSM, rob trka enak: izvleček `px/pz/hy/w/bl/br` pred in po se ujema):**
- **Prizidek ruševine 1,99 km L**: 4,1 × 5,1 m po obrisu OSM, nova vrsta `bld` 4 (trije zidovi, odprt proti glavnemu krilu). `1990-primerjava.jpg`.
- **Koliba 2,03 km D** (4,7 × 3,2 m), **stavba s krilom 7,95 km D** (20,2 × 16,3 m in 12,4 × 10 m) in **stavba 8,06 km D** (5,1 × 4,6 m): manjkale so, zdaj so na mestu iz OSM. `2040-`, `7940-`, `8040-primerjava.jpg`.
- Nove stavbe (od `NR_BLD0` naprej) žrebajo iz svojega toka in drevesa odrivajo po žrebih gozda, da gozd in starejše stavbe ostanejo, kot so.
- `docs`: 6 mostov proge čez ceste (prej napačno 5).

**Znano, ni rešeno**: ko je v prizoru nova geometrija stavb, se na oddaljenih odsekih zamenja ~1000 od ~34 500 bližnjih dreves (v kosu enako število, druga mesta; daljna drevesa, stebrički, gledalci in rob trka enaki). Izključeno: skupni tok žrebov, izključitve gozda, tloris gledalcev, `T.onBuilding`, nov kos scenerije, imena mrež. Vzrok je bil takrat pripisan skupni kodi; slike `8100-` in `16000-primerjava.jpg`. **Stanje v #2263** (prebrano v `js/world-nring.js`): stavbe od `NR_BLD0` = 136 naprej žrebajo iz svojega toka (`rng(9450)`), drevesa odrivajo šele po žrebih gozda (`nrLate` v `plant()`); zamenjava dreves po tem **ni bila znova izmerjena**.

**Vprašanja (vsako s sliko; priporočeno je prvo; odgovori in izvedba: »Tretja faza«):**
1. **Boksi in startni zid** (`0.jpg`, `300.jpg`): (a) pusti, kot je; (b) črto trka premakni po OSM (spremeni vožnjo ob boksih).
2. **Odprtine v ograji pri izhodih 6,07, 7,81, 8,06 km** (`6100.jpg`): (a) ograja ostane zaprta; (b) odprtina (spremeni rob trka).
3. **Izhoda 6,77 in 8,47 km** (`6800.jpg`, `8500.jpg`): v OSM ni kaj narisati. (a) pusti; (b) kratek asfaltni jezik po oceni.
4. **Podvoz 18,72 km** (`18700.jpg`): brez portala in preseka vkopa. (a) nariši betonski portal in brežini po višinah; (b) pusti.
5. **Ograja okoli ruševine 1,99 km** (`1990-primerjava.jpg`): v OSM samo grmovje. (a) brez ograje; (b) nizka žična ograja po oceni.
6. **Gozd ob progi** (`gozd.jpg`): OSM in WorldCover si nasprotujeta. (a) celice naselja ali grmovja z gozdom v vsaj 7 od 9 točk WorldCover in brez stavbe do 20 m postanejo gozd (30 celic); (b) meja 6 od 9 (73 celic); (c) pusti.
7. **Stebra mostu 19,7 km na črti ograje** (`19700.jpg`): (a) stebra 1 m za ograjo; (b) pusti.
8. **Slepi prečni cesti 1,9 in 17,8 km** (`1900.jpg`, `17800.jpg`): (a) podaljšaj do roba vidnega pasu; (b) pusti.
9. **Siva hala 17,9–18,0 km L in ploščad 20,6 km L** (`17900.jpg`, `20600.jpg`): (a) hala dobi okna in vrata, ploščad rob; (b) pusti.
10. **Napisi na asfaltu** (`14000.jpg`, `15100.jpg`): med njimi so osebna imena in oznaki »24H«, »#44«. (a) zamenjaj z nevtralnimi (srčki, črte, zemljepisna imena); (b) pusti.
11. **Prenosne kabine na robniku ali ograji** (`900.jpg`; 0,9, 5,3, 8,0, 12,1, 13,6, 14,3 km): popravlja PR #2087, tu samo zabeleženo.

## Tretja faza (partyslo, 23. 12. 2026)

Odgovori uporabnika na vprašanja 1–10 druge faze (#1627), veja `dodelava/nring-faza-3`. Vir: OpenStreetMap (ODbL), gozd ESA WorldCover. Slike pred/po za avtom: veja `slike/nring-faza-3` (`<m>-primerjava.jpg`: levo pred, sredina po, desno razlika).

**Videz (rob trka enak v vseh 10 345 točkah):**
- **Podvoz 18,72 km** (1): betonski portal in brežini; oblika in barva betona sta **oceni**.
- **Ograja ruševine 1,99 km** (2): nizka žična ograja; lega in višina sta **oceni** (v OSM je ni).
- **Stebra mostu 19,7 km** (1): lice 1,45 m za črto ograje (prej 0,75 m), torej 1 m za hrbtom ograje. **Slepi cesti 1,9 in 17,8 km** (1): podaljšani do roba vidnega pasu.
- **Hala 17,9–18,0 km L in ploščad 20,6 km L** (1): okna, vrata in rob; razpored je **ocena**.
- **Napisi na asfaltu** (1): osebna imena, »24H« in »#44« zamenjana s srčki, črtami in zemljepisnimi imeni.
- **Gozd** (1, vsaj 7 od 9 točk, brez stavbe do 20 m): pravilo da **74 polj**, ne 30, kot je pisalo v vprašanju 6; števila 30 se ni dalo ponoviti.
- **Izhoda 6,77 in 8,47 km** (1): ostane, kot je.

**Boksi (2): desni rob trka ob štartu se premakne navznoter**, od −164 do 176 m (171 vzorcev); levo, os, višina in širina enako. Stikalo `def.rob` v `js/core.js` (privzeto izklopljeno), mere izpiše `tools/proga/nring-boksi.py`.

| m od štarta | −160 | −140 | −120 | −100 | −80 | −60 | −40…150 | 160 | 170 |
|---|---|---|---|---|---|---|---|---|---|
| prej (m od osi) | 12,8 | 14,2 | 14,3 | 14,3 | 13,2 | 10,5 | 8,9 | 8,9 | 9,3 |
| zdaj | 11,4 | 9,8 | 8,2 | 7,1 | 7,1 | 7,1 | 7,1 | 7,6 | 8,8 |

- Zid stoji 0,6–1,6 m bolj zunaj kot v OSM (4,4–5,5 m od osi): cesta v igri je širša, desni robnik sega do 7,02 m.
- Steza za zidom (`def.boksi`) je **samo videz**: zid je sklenjen, vanjo se ne da zapeljati, postankov ni (odločitev 26. 11., #1081: »brez boksov«). Širina stez je **ocena**.

**Odprtine (2): desna ograja je odprta** pri 6080–6104 m (24 m), 7822–7848 m (26 m) in 8066–8106 m (40 m); levo nič, `bl`/`br` enaka. Stikalo `def.odcepi` (privzeto izklopljeno), podatke izpiše `tools/proga/nring-ceste.py`.
- Kraki so v OSM slepi (37,1, 47,4 in 51,7 m), zato jih na koncu zapira ograja; širina 5 m je **ocena**. Odcepijo se nazaj (~145° na smer vožnje): vanje se pride z obračanjem.
- Preverjeno: vožnja do konca in ven brez trka, skok višine do 0,024 m; 84 poševnih zaletov ob ustjih brez izleta za ograjo. Tekmeci: 6 semen po 100 avtov, vsi na cilju, noben v krak.

**Meritev** (`PERF_ONLY=nring`): ob tretji fazi 178 klicev, 385 tisoč oglišč; v #2263 (`daa59955`) mediana 171 klicev in 382 tisoč oglišč, največ 189 in 402 tisoč (referenca največ 205 in 409 tisoč, meja testa 230 in 470 tisoč). Test nring 16/16.

**Znano, ostane**: zamenjava ~1000 bližnjih dreves ob novi geometriji (skupna koda, gl. drugo fazo); robnik, ki bi se začel v ustju odprtine, se začne dva vzorca osi pozneje (`js/world-nring.js`, zanka po `KR`), pri izhodu 8,1 km po pregledu #2263 že na asfaltu izhoda; makadamska pot 8,07 km ostane zaprta s stebrički; hiša je 6,1 m od konca kraka 7,81 km.

**Golden**: potreben slikovni za `nring` (`golden.yml`, samo Združevanje); tu ni osvežen. Dirke `races --only=nring` se ujemajo z referenco.

**Pregled 24. 12. (samo izris, vožnja enaka)**: slika na 50 m v obe smeri (832), dan povsod, dež in noč na 16 mestih; v ustjih izhodov izmerjena višina izrisa nad vozno površino na 2 m.
- Robnik se začne tam kot v fiziki (tudi v ustju 8,1 km, 8092 m): zanka po `KR` iz »Znano, ostane« je odstranjena, ostanek je rešen. Konec robnika ob travi se spusti do trave (prej odprt rob 8 cm nad njo).
- Izhod 8,1 km: asfalt izhoda je bil pri 8076–8092 m izrisan 14–38 cm nad vozno površino (iskanje višine se je začelo pri napačnem vzorcu osi), avto se je vanj pogreznil in jezik je prekril začetek robnika. Zdaj je povsod 5–6 cm (`js/world-nring.js`, po `SB.emit`; skupna koda enaka).
- Travnata klina med robom ceste in vogaloma izhodov 6,1 in 7,8 km (široka do 0,75 m, dolga ~2 m) sta bila napaka izrisa: lok vogala se dotika roba vozne površine, cesta pa je izrisana ožje. Asfalt zdaj teče po pol metra do konice obeh lokov in se zvezno izteče v rob ceste; zaprta je tudi zelena lisa v ustju. Vir (OSM) da samo os izhodov, oblika vogalov je ocena.
- Meritve: 171 klicev, 383 tisoč oglišč na sliko (največ 189 / 402), ves svet +1493 oglišč. Os, širina, višine, robniki v fiziki in odprtine ograje so enaki. Povezani testi zeleni, razen `world.test.mjs` (golden): pade enako že na izhodišču `0d77bc90`; golden za `nring` osveži Združevanje. Slike: veja `slike/nring-faza-3-2412`.

**Pregled 24. 12. (samo izris, vožnja enaka)**: popravki iz pregleda P307 b (#2308). Ceste v podvozih (mostovi pri 2,2, 8,1, 17,8 in 18,7 km) so zdaj prečno ravne, vzdolž zglajene po terenu in nikoli pod njim, z ozko travnato bankino na vsaki strani; prej je trak s štirimi točkami po širini sekal trikotnike terena in rob trave je bil nazobčan. Drevesa in šopi se spodnjim cestam izognejo na obeh straneh proge (prej je pogoj veljal samo za desno), šopi (`goreRob`, `hide`) tudi cestam in parkiriščem ob stavbah (19,2 km D). Podatki proge (os, širine, višine, oprijem, rob trka) in mesta prizorov so enaki kot prej; 171 klicev, 381 tisoč oglišč.

## Dan dirke

Svoj graditelj `js/world-nring-dan.js` (`World.ext.nringDan`, kliče ga `js/world-nring.js` pred gozdom), po zgledu Pikes Peaka (#1702). Javnih slik z licenco z dneva dirke ali zapore nismo našli, zato po opisih: pri vsaki redarski postaji redar v oranžnem kombinezonu z zastavo (drugi v kočici, neviden: meja 600 ljudi ob progi v `tests/browser/ljudje.test.mjs`), gasilni aparat; vozila za vleko in reševanje čakajo za ograjami (javni opisi: ~960 redarjev v 17 odsekih, ekipa za vleko z vlečnimi vozili); dovozi zaprti; ob velikih taborih premične gradbene ograje, prenosna stranišča.
- Zastavica `NRING_DAN` (0 izklop, 1 A služba, 2 B + zapore dovozov, 3 C + tabori; privzeto 3). Za slike `?nringdan=<0-3>` (`tools/shot.mjs --q nringdan=N`).
- Brez dodatnih gledalcev (samo osebje), brez napisov in znakov; vse v obstoječih kosih `scen` in množici (brez novih klicev risanja), za ograjami, brez trkov.
- Slike možnosti: `docs/slike/nring-dan-dirke/` (`brez-`, `A-`, `B-`, `C-15245`; `A-`, `C-14215` Brünnchen).

## Videz, približan resnici (25. 12.)

Samo videz: potek, širine, črta trka in fizika so nespremenjeni. Vse v `js/world-nring.js`.

- **Tla ob progi**: lise zemlje, iglic in trave (`js/world-chase-bt6.js` `soil`, `js/world-chase-bt77.js` `patch`) so bile enobarvni mnogokotniki z ostrim robom. `mehkeKrpe` jih med gradnjo te proge prestreže: ista mesta in ista naključna števila, slika trave in barva terena na tistem mestu, odtenek lise, rob se izteče v nič. Na asfaltu, parkiriščih, javnih cestah in v boksih lis ni.
- **Jeklena ograja** (OSM: `barrier=guard_rail`, večinoma `material=steel`): namesto gladkega belega traku dva valovita nosilca drug nad drugim s temno režo in sivo pocinkano barvo. Višina (0,32–0,95 m) in lega lica ostaneta; oblika vala, globina 7 cm in odtenek so **ocena** (v OSM jih ni).
- **Krpe na asfaltu**: prosojnost 0,6 (prej neprosojne svetle plošče); mesta ista.
- **Popis brez popravka v tej veji**: makadamske poti s topimi konci tik za ograjo (0,6, 1,1, 7,0, 15,9, 17,5 km; `js/world-stavbe.js`, skupna datoteka); krošnje in debla dreves ter izkop podvoza 18,72 km (`js/world.js`, partyslo); zelo živi rdeče-beli robniki (barva v OSM ni zapisana, brez vira se ne spreminja).
- **Meritve** (telefon): 163 klicev na sliko (največ 181), 420 tisoč oglišč (največ 460; prej 389 / 410, meja proge v testu 462). Ograja je najdražji del; več vrst v prerezu bi mejo preseglo. `world.test.mjs` (golden) pade zaradi novega videza (`rob`); osveži ga `golden.yml`.

### Drugi krog (25. 12.)

Samo videz; potek, širine, trki in fizika so nespremenjeni, robniki tudi (o njih odloča uporabnik). Spremenjena sta `js/world-nring.js` in `js/tracks/nring.js`.

- **Oznake na javnih cestah** (`javneCrte`, črka za vsak trak iz `javne`; OSM `lanes`, `lane_markings`, `overtaking`, © OpenStreetMap contributors, ODbL, dostop 25. 12. 2026): robni črti in sredinska, prekinjena, kjer je prehitevanje dovoljeno, in neprekinjena pri `overtaking=no`; tripasovne imajo dve ločilni. Brez črt so trakovi z `lane_markings=no`, enopasovni in ozki; v križiščih, na parkiriščih in na progi se črte prekinejo. Dolžina črtic (4 m, presledek 8 m), širina in obledelost so **ocena**. Isti klic risanja kot asfalt.
- **Gozdna tla** (OSM `landuse=forest`, ESA WorldCover): rjavkasto listje in iglice segajo po vsem gozdu, tudi v vrzeli med krošnjami; prej je bila nad 14 m od ograje med drevesi zelena trata. Odtenek je **ocena**.
- **Asfalt**: krp in zalitih razpok je približno pol manj (`roadWear` 0,5; OSM: glavnina `surface=asphalt`), lastne krpe proge so daljše, temnejše in z mehkimi konci, katran je bledejši (**ocena**).
- **Popis brez popravka**: svetle krpe s trdim robom so skupna obraba ceste (`roadWear` v `js/world.js`); topi konci makadamskih poti (`js/world-stavbe.js`); krošnje in izkop podvoza 18,72 km (`js/world.js`); masivni goli oporniki mostu 19,7 km (oblika v OSM ni zapisana); prečna bankina javnih cest (širina v OSM ni zapisana).
- **Meritve** (telefon): 163 klicev na sliko (največ 181), 420 tisoč oglišč (največ 460), enako kot prej.

### Tretji krog (25. 12.)

Samo videz; potek, širine, trki, fizika, krpe in robniki so nespremenjeni. Spremenjeni so `js/world-nring.js`, `js/tracks/nring.js` in `tools/proga/nring-predmeti.py`. Vir vsega je OpenStreetMap (© OpenStreetMap contributors, ODbL, dostop 25. 12. 2026).

- **Črke `javneCrte`** so preverjene na vseh 63 trakovih; popravljene so štiri: 15,22 km `-` v `C` (way 41455737, `lane_markings=yes`, `lanes=2`), 17,55 km `C` v `P` (1017207299, `overtaking=no`), 18,53 km `-` v `C` (1017217270, `lane_markings=yes`, `lanes=2`), 18,65 km `-` v `P` (612634086, `lane_markings=yes`, `overtaking=no`).
- **Trije zadrževalni bazeni** pri 19,06–19,10 km desno (way 1365580973, 1365574113, 1365574110: `natural=water`, `water=basin`, `basin=retention`) in odprti jarki med njimi (`waterway=ditch`): prej je tam stal gozd, lesena ograja se zdaj prekine. Obrisi so iz OSM; gladina, nizek nasip, barva vode in širina jarkov so **ocena**.
- **Video stena na drogu** pri 19,18 km desno (`man_made=video_wall`, `support=pole`): temna in prazna; velikost, višina in smer so **ocena**.
- **Popis brez popravka**: zemeljski jez in akumulacija pri 8,4 km levo (way 1574340645, 233661684): višina krone in gladina v OSM nista zapisani, višinski model pa jezu ne pokaže; oporniki mostu 19,7 km (OSM ima samo `bridge:structure=beam`); drevored na Döttinger Höhe (opis; OSM ima posamezna drevesa samo pri 19,1–19,3 km); lovska opazovalnica 10,86 km, 30 m za ograjo v gozdu; tribuna pri 20,68 km (v igri bi segla v ograjo).

### Četrti krog (26. 12.)

Samo videz; potek, širine, trki, fizika in mesta robnikov so nespremenjeni. Spremenjen je samo `js/world-nring.js`.

- **Robniki** (izbira uporabnika `nring-robniki-2512` = B): rdeče-beli kot prej, a malo zbledeli in umazani: sledi gum ob asfaltu, zemlja ob travi, okrušena barva in stiki kosov. Lastna slika proge (`robnikTex`) se ponovi na 16 m, ne na 2 m. Barva v OSM ni zapisana, zato so obledelost, lega in količina umazanije **ocena**. Skupna slika robnika (`js/tex.js`) ostane za druge proge enaka.
- **Krpe na asfaltu** (izbira `nring-krpe` = A): ostanejo.
- **Robnik v dežju in po letnih časih** (K518): lastna slika potemni v dežju za 22 % kot skupna slika robnika (videz4 je to izgubil), tudi če se letni čas zamenja med dežjem; jesen in zima barve robnika ne spremenita.

### Peti krog (26. 12.)

Samo videz; potek, širine, trki, fizika in mesta robnikov so nespremenjeni. Spremenjen je samo `js/world-nring.js`.

- **Zemlja ob asfaltu**: rjav pas je ob koncu vsakega robnika skočil za širino robnika v travo in tekel tam kot ločena črta, tudi kjer robnika ni (npr. 1,25 in 17,25 km levo). Zdaj teče tik ob asfaltu oziroma ob narisanem robniku, se za koncem robnika v 8 m zoži in se mehko izgubi v travo. Pas je razdeljen natanko tam, kjer se robnik začne ali konča, zato so vsi robniki (151) vidni po vsej dolžini; prvi zapis tega kroga je pri 75 robnikih prekril začetek, 11 dvometrskih pa v celoti. Lega sledi osi proge (OSM) in narisanim robnikom; širina in barva pasu sta **ocena** kot prej.
- **Suhe smreke** (lubadar): krošnje so bile vijolične, zdaj so sivorjave. Odtenek je **ocena**; mesta in število so enaki.
- **Predlog žičnih mrež za jekleno ograjo** (takrat ni bil v igri; potrjen 28. 12., glej osmi krog, kjer je lega izračunana znova). OSM (`barrier=fence`, © OpenStreetMap contributors, ODbL, dostop 26. 12. 2026) jih ima ob progi v 27 kosih, skupaj 8,0 km (do 12,5 m za ograjo, brez ravnine od 18,08 km); višina 3 m je zapisana samo pri 7,12–7,97 km desno (way 683006913, 1547319749), drugje bi bili 2 m **ocena**. Slike in popravek kode (`mreze.patch`) so na veji `slike/nring-videz5-2612`.
- **Popis brez popravka**: posamezni 2 m dolgi robniki (npr. 1,25, 6,25, 17,25 km levo; vezani na trke in vožnjo); topi konci makadamskih poti (`js/world-stavbe.js`); krošnje in izkop podvoza 18,72 km (`js/world.js`); jez pri 8,4 km in oporniki mostu 19,7 km (brez podatkov v OSM).
- **Skupna datoteka** (partyslo): `curbAt` v `js/world-chase-bt77.js` ne upošteva, kje proga robnik res nariše, zato pas skače tudi na drugih progah s to skupino.
- **Meritve** (telefon): 158 klicev na sliko (največ 175; prej 163 / 181), 418 tisoč oglišč (največ 459; prej 420 / 460), v okviru proge v testu (213 / 462). `test:related`: 24 od 24. `world.test.mjs` pade pri referenci v istih štirih skupinah kot že četrti krog; osveži jo `golden.yml`.

### Šesti krog (27. 12.)

Samo videz; potek, širine, višine, trki, fizika in mesta robnikov so nespremenjeni. Spremenjena sta `js/world-nring.js` in `js/tracks/nring.js` (nov seznam `potoki`).

- **Robniki, pregled**: vseh 147 narisanih robnikov (3925 točk osi) je preverjenih računsko, ali pas zemlje leži nad robnikom. Prekriva ga samo na enem 2 m dolgem koncu (202 m od začetka osi, levo, 40 % tega kosa). Popravek petega kroga drži.
- **Gozd ob taborih gledalcev**: okoli taborov je bil v gozdu gol rjav krog. Zdaj med šotori in avti rastejo smreke in bukve, kjer je po pokrovnosti tal gozd (OSM, ESA WorldCover); 1071 dreves, najmanj 11,5 m za ograjo, odmaknjena od šotorov, avtov in ljudi. Odseki po 50 m brez drevesa v gozdu ob progi: prej 18, zdaj 1. Posamezna mesta, vrsta in višina dreves so **ocena**.
- **Podrast na jasah**: gozdna tla, kjer ni krošenj, prehajajo iz rjave v zeleno (praprot, robidovje, mah). Odtenek je **ocena**.
- **Potoki**: štirje iz OSM (`waterway=stream`, way 827659102, 245166624, 245166632, 437726561; © OpenStreetMap contributors, ODbL, dostop 27. 12. 2026), do 75 m od proge. Potoki z opombo o grobi oceni lege niso vzeti. Najlepše se vidijo pri 8,8 in 8,9 km levo. Širina vode (okoli 1,4 m) in barvi sta **ocena**; višina sledi tlom.
- **Primerjava s fotografijami ni bila mogoča**: strežnik fotografij z odprto licenco iz te seje ni bil dosegljiv. Ta krog se opira samo na OSM.
- **Žične mreže** v tem krogu niso bile v igri; vrnil jih je osmi krog.
- **Popis brez popravka**: rdeč šotor pri 15,1 km desno sega skozi ograjo (že prej); rjava tla ostanejo pod krošnjami in v manjših vrzelih; odsek 8,9 km levo je še brez dreves.
- **Meritve** (telefon): 159 klicev na sliko (največ 178), 418 tisoč oglišč (največ 460), v okviru proge v testu (213 / 462). Čas sličice na NIZKI ni merljivo daljši. `test:related`: 25 od 25; `ljudje` in `ograje` zelena. `world.test.mjs` pade pri referenci v skupinah `-` in `rob` (kot že prej) ter novi `life` (žival se umakne novemu drevesu); osveži jo `golden.yml`.

### Sedmi krog (27. 12.)

Zadnji pregled desetih najšibkejših mest: cela proga na sliki vsakih 350 m, 16 mest od blizu in računski popis vseh stvari ob ograji. Samo videz; potek, širine, višine, trki in fizika so nespremenjeni. Spremenjeni so `js/world-nring.js`, `js/world-nring-dan.js`, `js/tracks/nring.js` in `tests/nring.test.js`.

- **Prenosna stranišča**: vseh 30 (deset mest) je stalo pred ograjo, večinoma na robu asfalta, ponekod dve na istem mestu. Zdaj stojijo v vrsti 3,7 do 8 m za ograjo.
- **Tabori gledalcev**: šotori in avti so najmanj 2,9 m od gradbene mreže (prej 7 bližje; rdeči šotor pri 15,1 km je segal skoznjo) in ne stojijo več drug v drugem (prej 10 parov). Zato jih je 98 namesto 108.
- **Zapornica pri 14,35 km levo** je stala v ograji; zdaj je v celoti za njo (0,8 m od črte ograje). Lega je zato za toliko drugačna kot v OSM.
- **Javne ceste ob dolgi ravnini**: stiki odsekov nimajo več stopnice ali zareze, ampak skupen rob; širši odsek se razširi postopno. Najlepše se vidi pri 18,5 in 18,6 km.
- **Tlak pod tribuno pri 20,65 km desno**: odstranjen je 17 m dolg odrezek ceste (zadnji vnos v `javne`), ki se ni začel in ne končal na nobeni cesti in je ležal čez tlak. Če se `javne` znova izvozijo (`tools/proga/nring-ceste.py`), ga je treba spet izpustiti; test zdaj preveri, da ima vsak odsek svojo črko v `javneCrte`.
- **Primerjava s fotografijami** je še odprta: strežnik fotografij z odprto licenco iz te seje ni dosegljiv. Novih virov v tem krogu ni (OSM kot prej).
- **Popis brez popravka**: izvoz pri 8,05 km (zelen jezik med izvozom in makadamsko potjo; stik riše skupna koda), kratka slepa steza pri 7,0 km, odsek 8,9 km levo brez dreves, gole jase pri 8,4 km desno ter 9,8 in 10,15 km levo.
- **Meritve** (telefon): 159 klicev na sliko (največ 178), 418 tisoč oglišč (največ 460), enako kot prej. Čas sličice na NIZKI prej/potem, povprečje dveh vrstnih redov: 4,65 km 84/85 ms, 13,62 km 216/202 ms, 15,14 km 162/165 ms, 18,52 km 134/134 ms (programski izris brez grafične kartice; pomembna je razlika). `world.test.mjs` pade samo pri referenci (`-`, `rob`, `life` kot že prej, novi `flags` in `ao`: zastave in sence šotorov); osveži jo `golden.yml`.

### Osmi krog (28. 12.)

Uporabnik je 28. 12. potrdil vrnitev žičnih mrež po zemljevidu. Samo videz; potek, širine, višine, trki in fizika so nespremenjeni. Spremenjeni so `js/tracks/nring.js` (seznam `mreze`), `js/world-nring.js`, `tests/nring.test.js`, novo orodje `tools/proga/nring-mreze.py` in Zasluge.

- **Vir**: OpenStreetMap, `barrier=fence` (© OpenStreetMap contributors, ODbL, dostop 28. 12. 2026). Ob progi je 23 kosov, skupaj 8,2 km; ravnina od 18,08 km ostane pri leseni ograji. Višina 3 m je zapisana samo pri 7,12–7,97 km desno; drugje sta 2 m **ocena**. Videz mreže in stebričkov je **ocena**.
- **Popravljena lega**: prvi izračun (peti krog) je meril od domnevnega roba ograje, zato so mreže ob izletnih conah stale do 5 m predaleč. Zdaj meri od pravega roba iz igre (`Track.bl`, `Track.br`). Izrisane mreže so od mesta v OSM oddaljene 0,4 m (mediana), 87 % jih je do 2 m.
- **Kjer je izletna cona v igri širša od prave**, bi mreža stala pred ograjo. Tam stoji 1,1 m za ograjo, torej na istem mestu ob progi, a do 7 m dlje od osi (21 % dolžine je premaknjene za več kot 1 m).
- **Vrzeli**: izrisanih je 6,9 od 8,2 km. Kjer na mestu mreže že kaj stoji (stavba, cesta, parkirišče, gledalci), je vrzel; mreža se ne prestavi drugam. Daljše vrzeli so pri 1,50, 6,04–6,11, 7,57–7,78, 12,15–12,19 in 14,22–14,31 km.
- **Drevesa** se mreži umaknejo za 0,9 m.
- **Hitrost** proti `main` (kamera 1,4, štiri nastavitve, suho in dež, pregled vsakih 200 m): mediana po progi +0,8 do +1,5 %. Najbolj izstopa 15,1 km, natančneje izmerjeno pri SREDNJI (+8,5 % dež, +11,1 % suho); brez mrež je tam enako (+8,9 in +11,4 %), torej razlika izvira iz prejšnjih krogov.
