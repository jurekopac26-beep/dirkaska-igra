# Monte Carlo, Monako (dirka; testna proga)

[← Vse proge](../../README.md#proge) · proga `monaco` (`js/tracks/monaco.js`, `test: true`)

Ulični krog po Monaku: od ovinka Sainte Dévote po Avenue d'Ostende navzgor na trg Place du Casino, po Avenue des Spélugues navzdol do velike lasnice, mimo Portierja v predor pod pobočjem, na obalo, čez Nouvelle Chicane, po Quai des États-Unis ob pristanišču Port Hercule, mimo bazena (Piscine) in čez ovinek ob pristanišču nazaj na ciljno ravnino. Krog meri 3336 m, cesta je široka 11,6 m, dirka ima 2 kroga. Proga je **zamrznjena** (`test: true`); 24. 12. 2026 je bila po izrecnem naročilu posodobljena samo okolica.

- **Kaj se ni spremenilo**: os proge (`points`), širina, višine ceste (`elev`), predor (`tunnel`), table pred zaviranjem, znaki in fizika. Os in višine so še vedno ročno vpisane (glej »Meritve« in vprašanje 1).
- **Mesto ob progi** (`js/world-monaco.js`, podatki `js/data/monaco.js`, orodje `tools/monaco/`): po podatkih OpenStreetMap so postavljeni obala in pristanišče z vodo, 32 pomolov in 709 čolnov na privezih, 1119 stavb po pravih obrisih (višina iz števila nadstropij ali oznake višine pri 403 stavbah, pri 716 ocenjena iz vrste in velikosti), 462 ulic, 107 stopnic, 56 zidov, 20 bazenov, parki in 1266 dreves (269 kartiranih posamezno, druga posejana v kartirane parke in vrtove), 20 kartiranih svetilk. Relief pobočij nad mestom in obzorje sta iz Copernicus DEM GLO-30.
- **Upogib na os igre**: ker os proge v igri ni prava (glej »Meritve«), je mesto z gladko preslikavo (`tools/monaco/warp.py`) prestavljeno tako, da prava os dirkališča iz OpenStreetMap pade na os igre; stavbe in ulice ob progi so zato na pravi strani ceste in v pravem vrstnem redu, razdalje stran od proge pa so popačene. Stavbe, ki bi po preslikavi segle v pas ceste, in stavbe zunaj višinskega modela so izpuščene.
- **Predor**: pokrov predora (pobočje nad cesto) je narisan kot prej in zbledi, ko je avto v njem (kamera za avtom).
- **Noč in dež**: okna stavb in svetilke ponoči svetijo; v dežju veljajo skupne nastavitve igre.
- **Imena krajev** (samo zemljepisna ali opisna): Sainte Dévote, Avenue d'Ostende, Dolgi levi, Place du Casino, Avenue des Spélugues, Velika lasnica, Portier, Predor, Nouvelle Chicane, Quai des États-Unis, Piscine, Ovinek ob pristanišču, Zadnji ovinek. Imena hotelov, lokalov in oseb so iz proge odstranjena.
- **Sponzorske table** starega sveta se v novem ne rišejo.
- **Prehodi za pešce in nadstreški**: 22 prehodov je na mestih iz OpenStreetMap; stavbe z oznako `building=roof` so narisane kot nadstreški na stebrih (višina 4,5 m je ocena).
- **Dan dirke** (`js/world-monaco-dan.js`, `?monacodan=A|B|C|0`, privzeto A): ulice, ki se po OpenStreetMap stikajo s progo, so zaprte. **A**: 32 zapor, 133 pregrad, 64 stožcev, 4 nadstreški, 2 kombija, 32 redarjev, brez gledalcev. **B**: A in še 6 nadstreškov, 7 tribun in 75 gledalcev. **C**: samo 32 zapor in 15 redarjev. **0**: nič. Da se za dirko postavijo tribune, boksi in ograje, je po članku »Circuit de Monaco« (Wikipedia); leg tribun in števila redarjev vir ne navaja, zato so lege ocena (vprašanje 5).
- **Meni**: slika proge (suho, dež), prelet in zemljevid od zgoraj so posneti iz novega sveta (`maketa-menija/orodja`: `dio2.mjs`, `flyover.mjs`, `routes.py`, `wide_map.py`). Okolica na zemljevidu je naslikana po rabi tal in višinah kot pri drugih progah; mesto iz igre je nanjo položeno v pasu 420 m ob progi. Ker os proge ni prava, se pristanišče iz igre ne ujema povsem z naslikano obalo. Posnetek iz helikopterja (`heli-monaco.*`) in prelet pred startom sta ostala stara (vprašanji 7 in 8).

## Meritve (24. 12. 2026)

- **Os igre proti OpenStreetMap** (relacija dirkališča, georeferenca proge): mediana odmika 26 m, 90. percentil 149 m, največ 239 m. Os je skica; ni popravljena, ker bi to spremenilo vožnjo.
- **Višine ceste proti Copernicus DEM GLO-30**: mediana razlike 4,3 m, 90. percentil 14,7 m, največ 19,9 m; v predoru je model površja 16–25 m nad cesto (pričakovano), v pristanišču 2–5 m previsok (model površja v gosti pozidavi). Višine niso popravljene.
- **Zmogljivost** (nizka kakovost, kamera za avtom, 22 avtov, meritev vsakih 100 m): z dnevom dirke A klici risanja povprečno 90, največ 149; oglišča povprečno 534 tisoč, največ 585 tisoč; z B 89 in 149 klicev, 536 in 589 tisoč oglišč (meji 300 in 900 tisoč). Star svet ni bil izmerjen.
- **Pregled risanja**: cel krog naprej na vsakih 50 m (67 posnetkov, suho, kamera za avtom) in v nasprotni smeri na vsakih 100 m (34 posnetkov): brez lukenj in lebdečih delov, nobene mreže z neveljavnimi oglišči. Dež in noč: 11 mest na krogu.

![Os proge v igri in os po OpenStreetMap](../slike/monaco/os-igra-osm.webp)

## Vprašanja

1. **Os proge.** Slika zgoraj. **A** (zdaj): os ostane, mesto je upognjeno nanjo. **B**: os in višine se prepišejo po OpenStreetMap in višinskem modelu; spremeni vožnjo, čase in teste, zato samo z izrecno odločitvijo.
2. **Ime »Place du Casino«.** Je uradno ime trga v OpenStreetMap, vsebuje pa ime ustanove. **A** (zdaj): ostane. **B**: opisno ime »Trg na vrhu«.
3. **Praznina ob nabrežju.** Desno od proge med šikano in zadnjim ovinkom je v resnici širok bulvar brez stavb tik ob progi, zato je tam zdaj manj kot v starem (izmišljenem) svetu (slike spodaj, 1900–3100 m). **A** (zdaj): samo to, kar je kartirano. **B**: drevoredi in oprema nabrežja po oceni.

4. **Palme in svetilke tik ob ograji** niso iz OpenStreetMap (skupni del sveta). **A** (zdaj): ostanejo. **B**: samo kartirane (20 svetilk, 269 dreves).
5. **Dan dirke.** **A** (zdaj): zapore, pregrade, redarji, brez gledalcev. **B**: še tribune s 75 gledalci na ocenjenih legah. **C**: samo zapore in 15 redarjev. **Brez**.

![Dan dirke: A, B, C](../slike/monaco/dan-dirke-abc.webp)

6. **Slika, prelet in zemljevid v meniju.** **A** (zdaj): iz novega sveta. **B**: stare (trije ločeni commiti, vsak se lahko razveljavi posebej).

![Slika v meniju: stara, nova, dež](../slike/monaco/meni-slika.webp)

![Prelet v meniju: 11 sličic novega, zadnja je stari](../slike/monaco/meni-prelet.webp)

![Zemljevid v meniju: star, nov](../slike/monaco/meni-zemljevid.webp)

7. **Posnetek iz helikopterja** (`assets/maps/heli-monaco.*`) še kaže stari svet. **A**: posname se znova iz novega sveta. **B**: ostane.
8. **Prelet pred startom** (tema 2.0) za Monako ni narejen. **A**: počaka na 2.0. **B**: naredi se zdaj.
9. **Stara vrstica o Monaku v zamrznjenem delu `README.md`** opisuje stari svet. **A**: ostane do odmrznitve. **B**: prepiše se zdaj.

## Kaj od resničnega kraja še manjka

- Prava os in višine ceste (vprašanje 1); zato so razdalje stran od proge popačene in pristanišče na zemljevidu ni povsem na pravi obali.
- Višine 716 od 1119 stavb (ocena), oblike streh (poenostavljene), pročelja, balkoni, pasaže in arkade.
- Stavbe nad predorom: pokrov je raven plato; od zgoraj (prelet) se vidi kot svetla plošča do morja.
- Posamezno kartirani čolni (razporejeni so po pomolih in privezih), jahte po velikosti, plavajoči pomoli.
- Oprema nabrežja in startne ravnine: drevoredi, klopi, verige, parkirišča; tam so zdaj večje prazne tlakovane ploskve (0–400 m desno, 1900–2000 m, 2750–2900 m).
- Črte, robniki in prehodi na stranskih ulicah; križišča in krožišča niso izrisana posebej.
- Točne lege tribun, boksov in ograj na dan dirke (vir jih ne navaja).
- Svetilke: kartiranih je samo 20; druge ob progi so iz skupnega dela sveta.

## Približki in nepreverjeno

- Lege posameznih čolnov so razporejene po kartiranih pomolih in privezih, niso posamezno kartirane; višine 716 stavb so ocena.
- Svetilke in palme tik ob ograji so iz skupnega dela sveta (kot prej), niso iz OpenStreetMap.
- Morje se začne 12 m za ograjo proge tudi tam, kjer je pravi rob bližje.
- Ulice so dvignjeni trakovi na terenu; križišča in konci niso izrisani posebej.
- Stari svet ostane v `js/world.js` kot rezerva, kadar podatki `js/data/monaco.js` niso naloženi (testi brez brskalnika).
- V nasprotni smeri je pregled samo na 100 m in samo suho; dež in noč na 11 mestih. Meni s progo ni bil odprt v brskalniku (proga je `test: true`); prelet je bil posnet v kopiji igre z začasno odmrznjeno progo, v repozitoriju polje `test` ni spremenjeno.
- Varovalka `tests/testne-proge.test.js` je rdeča (spremenjene datoteke zamrznjene proge); ni obidena.

## Posnetki (prej / potem)

![Suho](../slike/monaco/pred-po-suho.webp)

![Dež](../slike/monaco/pred-po-dez.webp)

![Noč](../slike/monaco/pred-po-noc.webp)

## Viri

- Mesto, obala, pristanišče, stavbe, ulice, drevesa, svetilke: © OpenStreetMap contributors, ODbL 1.0.
- Relief: Copernicus DEM GLO-30.
- Dan dirke (samo dejstva): Wikipedia, »Circuit de Monaco«, CC BY-SA 4.0.
- Okolica na menijskem zemljevidu: ESA WorldCover 2021 (CC BY 4.0), Terrain Tiles (javna domena).
- Zapis z licencami: `README.md`, »Zasluge« (`docs/zasluge/monaco.md`).
