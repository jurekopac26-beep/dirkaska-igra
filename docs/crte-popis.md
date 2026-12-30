# Popis črt na cestah (K1491)

Stanje `main` b0b1956, 30. 12. 2026. Popis, brez sprememb kode. Navodilo: »Dodaj tudi crte, vse ceste naj imajo crte« (#2406).

**Na kratko:** 71 nezamrznjenih prog v meniju.

| Skupina | Prog |
|---|---|
| Brez vseh črt, ni makadam | 4 |
| Makadam, brez črt | 4 |
| Manjka sredinska | 3 |
| Manjkata robni | 2 |
| Črte so, a iz kamere za avtom slabo vidne | 13 |
| Ceste in mestne proge s črtami | 23 |
| Dirkališča z robnima črtama | 22 |

**Kako:** pogled od zgoraj na 30 mestih proge ter posnetki s kamero `chase` podnevi in ponoči, suho; barvo riše koda v zadnjem stolpcu. Vidnost je ocena na pogled. V dežju ni preverjeno. Odseki v odstotkih so ocenjeni med 30 mesti. »3–6« pomeni 3 m črte, 6 m presledka. Barve držav so iz `js/data/drzave.js`; kjer države ali njenih črt tam ni, je predlog bela 3–6 ali sedanji vzorec, brez posebnega vira.

## 1. Brez vseh črt

| Proga | Zdaj | Rišejo (`js/`) | Predlog |
|---|---|---|---|
| `ghoufi` Ghoufi, Alžirija | brez vseh črt | `world-ghoufi.js` (`line:'none'`) | sredinska bela 3–6, robni beli; skupaj s širitvijo na 11 m; prva na vrsti; **krog videza** |
| `koli` Koli, Finska | brez vseh črt; asfalt pod snegom, tlak 4012–4080 m | `world-koli.js` (`line:'none'`) | brez do odločitve (vprašanje 2) |
| `santoantao` Santo Antão, Zelenortski otoki | brez vseh črt; kamnit tlak | `world-santoantao.js` | brez do odločitve (vprašanje 1) |
| `ngorongoro` Ngorongoro, Tanzanija | brez vseh črt; kamnit tlak, makadam 3330–3532 m | `world-ngorongoro.js` | brez do odločitve (vprašanje 1) |

## 2. Makadam (brez črt do nove odločitve)

| Proga | Zdaj | Rišejo (`js/`) | Predlog |
|---|---|---|---|
| `pikesg` Pikes Peak (makadam), ZDA | makadam, brez črt | `world-pikes.js` | brez; **krog videza** (Pikes) |
| `katu` Katu-Jaryk, Rusija | makadam, brez črt | `world-katu.js` | brez |
| `killar` Killar, Indija | makadam, brez črt | `world-killar.js` | brez |
| `tapini` Tapini, Papua Nova Gvineja | makadam, brez črt | `world-tapini.js` (`line:'none'`) | brez |

## 3. Manjka sredinska črta

| Proga | Zdaj | Rišejo (`js/`) | Predlog |
|---|---|---|---|
| `izoard` Izoard, Francija | robni beli in črta kolesarskega pasu; sredinska šele od ~4879 m | `world-prelaz.js` (`noCentre`) | sredinska bela 3–10 po vsej poti (vprašanje 3) |
| `kotor` Kotor, Črna gora | samo robni beli | `world-prelaz.js` (`lines: 1`) | sredinska bela 3–6, pri serpentinah polna (vprašanje 3) |
| `seoul` Seul, Južna Koreja | samo robni rumeni; enosmerna cesta | `world-seoul.js` | robni ostanejo; bela črtkana med pasovoma samo po odločitvi (vprašanje 3); **krog videza** |

## 4. Manjkata robni črti

| Proga | Zdaj | Rišejo (`js/`) | Predlog |
|---|---|---|---|
| `mapileng` Mã Pí Lèng, Vietnam | sredinska bela 3–5, bleda; robnih ni | `world-mapileng.js` | sredinska rumena 3–9 (Vietnam), robni beli; **krog videza** |
| `tatev` Tatev, Armenija | sredinska bela 3–6, tanka; robnih ni | `world-tatev.js`, `world-kratke.js` | robni beli, sredinska močnejša |

## 5. Črte so, a slabo vidne

| Proga | Zdaj | Rišejo (`js/`) | Predlog |
|---|---|---|---|
| `rastro` Rio do Rastro, Brazilija | dvojna rumena in robni beli na svetlem betonu skoraj nevidni | `world-rastro.js` | temnejša in širša rumena, močnejši robni |
| `tianmen` Tianmen, Kitajska | sredinska rumena enojna, zelo tanka; robni dobri | `world-tianmen.js` | dvojna rumena |
| `koror` Koror, Palau | sredinska rumena redka in kratka; robni dobri | `world-prelaz.js` | širša rumena |
| `savusavu` Savusavu, Fidži | sredinska bela redka; robni dobri | `world-prelaz.js` | širša bela |
| `vaoala` Vaoala, Samoa | sredinska bela redka; robni dobri | `world-prelaz.js` | širša bela |
| `canaries` Canaries, Sveta Lucija | sredinska bela redka; robni dobri | `world-prelaz.js` | širša bela |
| `gudauri` Gudauri, Gruzija | sredinska bela redka; robni dobri | `world-prelaz.js` | širša bela |
| `medeu` Medeu, Kazahstan | sredinska bela redka; robni dobri | `world-prelaz.js` | širša bela |
| `ella` Ella, Šrilanka | sredinska bela bleda, robni obrabljeni | `world-ella.js` | obe beli močnejši |
| `kanaba` Kanaba, Uganda | sredinska rumena tanka; robni dobri | `world-prelaz.js` | širša rumena |
| `trebevic` Trebević, Bosna in Hercegovina | sredinska bela tanka; robni dobri | `world-prelaz.js` | širša bela |
| `sipka` Šipka, Bolgarija | sredinska bela tanka, od ~3508 m naprej skoraj povsod manjka; tlak 3508–3596 m | `world-prelaz.js`, `world-sipka.js` (`noCentre`) | širša bela; asfalt po 3638 m po odločitvi (vprašanje 3) |
| `envalira` Envalira, Andora | steza na snegu; robni beli na belem komaj vidni | `world-rbring.js` | samo robni, modrikasti (vprašanje 2) |

## 6. Črte v redu

| Proga | Zdaj | Rišejo (`js/`) | Predlog |
|---|---|---|---|
| `pikes` Pikes Peak, ZDA | dvojna rumena, robni beli | `world-pikes.js` | ostane; **krog videza** |
| `caracoles` Los Caracoles, Čile | dvojna rumena, robni beli (ob svetli bankini šibki) | `world-caracoles.js` | ostane, robni malo močnejši |
| `chapman` Chapman's Peak, Južna Afrika | dvojna bela, robni rumeni | `world-chapman.js` | ostane; **krog videza** |
| `isalo` Isalo, Madagaskar | bela, robni beli | `world-isalo.js` | ostane |
| `portobelo` Portobelo, Panama | dvojna rumena, robni beli | `world-portobelo.js` | ostane |
| `eljem` El Jem, Tunizija | bela, robni beli | `world-eljem.js` | ostane |
| `llogara` Llogara, Albanija | bela 4–8, robni beli | `world-prelaz.js` | ostane |
| `portomoniz` Porto Moniz, Portugalska | bela 4–10, robni beli | `world-prelaz.js` | ostane |
| `sacalobra` Sa Calobra, Španija | bela, robni beli; brez sredinske 61–215 m | `world-prelaz.js`, `world-sacalobra-videz.js` | ostane; 61–215 m po odločitvi (vprašanje 3) |
| `isuna` Isuna, Butan | bela črtkana in dvojna, robni beli | `world-gore.js` | ostane |
| `krasnahorka` Krásna Hôrka, Slovaška | bela črtkana in dvojna, robni beli; makadam zadnjih ~300 m | `world-gore.js` | ostane, makadam brez |
| `cusco` Cusco, Peru | rumena črtkana in dvojna, robni beli | `world-gore.js` | ostane |
| `ujarras` Ujarrás, Kostarika | rumena črtkana in dvojna, robni beli | `world-gore.js` | ostane |
| `balea` Bâlea, Romunija | bela 3–6, robni beli | `world-prelaz.js` | ostane |
| `chamarel` Chamarel, Mavricij | bela 3–9, robni beli | `world-prelaz.js` | ostane |
| `monaco` Monte Carlo, Monako | bela črtkana, robni beli | `world-monaco.js` | ostane |
| `london` London, Anglija | bela med pasovi, robni dvojni | `world-london.js` | ostane |
| `zurich` Zürich, Švica | bela med pasovi, robni s prekinitvami, tirnice | `world-zurich.js` | ostane; **krog videza** |
| `hakone` Hakone, Japonska | bela 5–5, robni beli | `world-hakone.js` | ostane |
| `livorno` Livorno, Italija | bela, robni beli | `world-livorno.js`, `world-cesta.js` | ostane |
| `hiva` Hiva, Uzbekistan | bela, robni beli; dva kratka tlakovana oziroma peščena odseka brez | `world-hiva.js` | ostane |
| `luanda` Luanda, Angola | bela med pasovi, robni beli; na ~27–53 % kroga samo robni | `world-luanda.js` | dodati črtkano med pasovoma na tem odseku |
| `mombasa` Mombasa, Kenija | v mestu bela, zunaj rumena; robni beli | `world-mombasa.js`, `world-mombasa-mesto.js` | ostane |

## 7. Dirkališča: samo robni beli črti, ostane

| Proga | Robni črti | Rišejo (`js/`) |
|---|---|---|
| `nring` Nürburg, Nemčija | na betonu v Karussellu brez | `world-nring.js` |
| `spa` Spa, Belgija | dobri; **krog videza** | `world-spa.js` |
| `rbring` Štajerska, Avstrija | dobri | `world-rbring.js` |
| `bathurst` Bathurst, Avstralija | dobri | `world-rbring.js` |
| `montreal` Montréal, Kanada | dobri | `world-montreal.js` |
| `silkeborg` Silkeborg, Danska | dobri | `world-rbring.js` |
| `kagerod` Kågeröd, Švedska | dobri | `world-rbring.js` |
| `sosnova` Sosnová, Češka | rumenkasto obrabljeni | `world-rbring.js` |
| `pembrey` Pembrey, Wales | dobri; **krog videza** | `world-rbring.js` |
| `kildare` Kildare, Irska | makadam 57–130 in 580–814 m brez | `world-rbring.js` |
| `bikernieki` Biķernieki, Latvija | dobri | `world-rbring.js` |
| `zandvoort` Zandvoort, Nizozemska | dobri | `world-rbring.js` |
| `tuzla` Tuzla, Turčija | dobri | `world-rbring.js` |
| `sepang` Sepang, Malezija | dobri; **krog videza** | `world-rbring.js` |
| `lombok` Lombok, Indonezija | dobri | `world-rbring.js` |
| `buriram` Buriram, Tajska | dobri | `world-rbring.js` |
| `sakhir` Sakhir, Bahrajn | ob pesku nekoliko šibkejši; **krog videza** | `world-rbring.js` |
| `lusail` Lusail, Katar | sivkasti, vidni; **krog videza** | `world-rbring.js` |
| `riohondo` Termas de Río Hondo, Argentina | dobri | `world-rbring.js` |
| `batangas` Batangas, Filipini | dobri; **krog videza** | `world-rbring.js` |
| `quezaltepeque` Quezaltepeque, Salvador | dobri | `world-rbring.js` |
| `aguascalientes` Aguascalientes, Mehika | dobri (beton) | `world-rbring.js` |

## 8. Samo našteto

- **Zamrznjene (10):** jezero, toskana, ouninpohja, vrsic, suzuka, rio, sogeri, hafit, kudowa, dades.
- **Na `Core.IZBRIS` (36):** baldy, bangsaen, beartooth, bigsur, cpalace, detroit, espinazo, furka, giza, gora, gozd, greatalpine, grom, haivan, harju, hotham, irishtown, iroha, longford, longyearbyen, marrakesh, maunakea, medvode, moki, monterey, mountbuller, mulholland, newcastle, palomar, riverside, riviera, sani, toronto, townsville, troisrivieres, uncompahgre.

## Vrstni red

1. Ghoufi (s širitvijo na 11 m), nato Mã Pí Lèng v svojem krogu videza.
2. Tatev in Luanda; po odgovoru na vprašanje 3 še Izoard, Kotor, Šipka, Sa Calobra in Seul.
3. Slabo vidne. Devet jih riše `world-prelaz.js` (z Izoardom in Kotorjem enajst), zato gredo skupaj v eno vejo; širina črte naj bo nastavitev proge v `PL_LOOK`, da se druge ne spremenijo.

## Vprašanja za uporabnika

1. **Kamnit tlak** (Santo Antão, Ngorongoro): brez črt? Predlog: brez.
2. **Sneg** (Koli, Envalira): Koli brez, Envalira modrikasti robni črti? Predlog: da.
3. **Izoard, Kotor in Seul so brez sredinske po viru in prejšnji odločitvi.** Na Izoardu in v Kotorju je v OpenStreetMap `lane_markings=no`, za Kotor je odločitev 21. 12.; v Seulu so bile črtkane črte odstranjene po izbiri 1, rumeni robni sta izbira 675 B. Po OpenStreetMap sta brez sredinske tudi kratka odseka na Sa Calobri (61–215 m) in Šipki (po 3638 m). Ali velja novo navodilo tudi zanje? Predlog: povsod da, samo enosmerni Seul ne.
