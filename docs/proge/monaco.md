# Monte Carlo, Monako (dirka; testna proga)

[← Vse proge](../../README.md#proge) · proga `monaco` (`js/tracks/monaco.js`, `test: true`)

Ulični krog po Monaku: od ovinka Sainte Dévote po Avenue d'Ostende navzgor na trg Place du Casino, po Avenue des Spélugues navzdol do velike lasnice, mimo Portierja v predor pod pobočjem, na obalo, čez Nouvelle Chicane, po Quai des États-Unis ob pristanišču Port Hercule, mimo bazena (Piscine) in čez ovinek ob pristanišču nazaj na ciljno ravnino. Krog meri 3312 m, cesta je široka 11,6 m, dirka ima 2 kroga. Proga je **zamrznjena** (`test: true`); 24. 12. 2026 je bila po izrecnem naročilu posodobljena okolica, nato še os in višine ceste (vprašanje 1, odločeno B).

- **Os in višine**: os je relacija dirkališča iz OpenStreetMap (148194), višine so iz javnega modela IGN RGE ALTI (mediana treh točk čez cesto na vsakih 5 m, v predoru ravna črta med ustjema, nato glajenje). Vrednosti izračuna `tools/monaco/os_igra.py`. Cesta teče od 1,1 do 43,0 m nad morjem, najstrmejši klanec je +10,2 %, spust −8,8 %. Zaradi nove osi so nove še medalje, `recId`, `monaco2`, lega predora, znakov, tabel pred zaviranjem in imen krajev.
- **Kaj se ni spremenilo**: širina ceste, število krogov in fizika vožnje.
- **Mesto ob progi** (`js/world-monaco.js`, podatki `js/data/monaco.js`, orodje `tools/monaco/`): po podatkih OpenStreetMap so postavljeni obala in pristanišče z vodo, 32 pomolov in 699 čolnov na privezih, 1045 stavb po pravih obrisih (višina iz števila nadstropij ali oznake višine pri 402 stavbah, pri 643 ocenjena iz vrste in velikosti), 456 ulic, 105 stopnic, 48 zidov, 20 bazenov, parki in 1189 dreves (278 kartiranih posamezno, druga posejana v kartirane parke in vrtove), 20 kartiranih svetilk. Relief pobočij nad mestom in obzorje sta iz Copernicus DEM GLO-30.
- **Upogib na os igre**: preslikava `tools/monaco/warp.py` ostaja v orodju, a je po novi osi skoraj ničelna, ker sta os igre in os iz OpenStreetMap isti; razdalje stran od proge so prave. Stavbe, ki bi segle v pas ceste (11), v drugo stavbo (14) ali v vodo (1), so izpuščene, 23 jih je malo odmaknjenih.
- **Predor**: pokrov predora (pobočje nad cesto) je narisan kot prej in zbledi, ko je avto v njem (kamera za avtom).
- **Noč in dež**: okna stavb in svetilke ponoči svetijo; v dežju veljajo skupne nastavitve igre.
- **Imena krajev** (samo zemljepisna ali opisna): Sainte Dévote, Avenue d'Ostende, Dolgi levi, Place du Casino, Avenue des Spélugues, Velika lasnica, Portier, Predor, Nouvelle Chicane, Quai des États-Unis, Piscine, Ovinek ob pristanišču, Zadnji ovinek. Imena hotelov, lokalov in oseb so iz proge odstranjena.
- **Sponzorske table** starega sveta se v novem ne rišejo.
- **Prehodi za pešce in nadstreški**: 22 prehodov je na mestih iz OpenStreetMap; stavbe z oznako `building=roof` so narisane kot nadstreški na stebrih (višina 4,5 m je ocena).
- **Dan dirke** (`js/world-monaco-dan.js`, `?monacodan=A|B|C|0`, privzeto A): ulice, ki se po OpenStreetMap stikajo s progo, so zaprte. **A**: 32 zapor, 133 pregrad, 64 stožcev, 4 nadstreški, 2 kombija, 32 redarjev, brez gledalcev. **B**: A in še 6 nadstreškov, 7 tribun in 75 gledalcev. **C**: samo 32 zapor in 15 redarjev. **0**: nič. Da se za dirko postavijo tribune, boksi in ograje, je po članku »Circuit de Monaco« (Wikipedia); leg tribun in števila redarjev vir ne navaja, zato so lege ocena (vprašanje 5).
- **Meni**: slika proge (suho, dež), prelet in zemljevid od zgoraj so posneti iz novega sveta (`maketa-menija/orodja`: `dio2.mjs`, `flyover.mjs`, `routes.py`, `wide_map.py`). Okolica na zemljevidu je naslikana po rabi tal in višinah kot pri drugih progah; mesto iz igre je nanjo položeno v pasu 420 m ob progi. Slika, prelet, zemljevid, posnetek iz helikopterja (`heli-monaco.*`) in potek proge v meniju še kažejo **staro os**; prenova sledi (vprašanji 7 in 8).

## Meritve (24. 12. 2026)

- **Os igre proti OpenStreetMap** (`tools/monaco/os_osm.py`): mediana odmika 0,2 m, 90. percentil 0,3 m, največ 3,5 m (prej 26, 149 in 239 m).
- **Vožnja** (simulacija, 2 kroga, 13 avtov): 36 dirk na novi osi (suho in mokro, tri semena, šest avtov igralca) in po zadnjem glajenju višin še 4; v vseh je vseh 13 avtov v cilju, brez reševanj. Serijski relijski avto na samodejni vožnji potrebuje 191,5 s suho in 225,8 s mokro; zlata medalja je ta čas z enim odstotkom rezerve (193 in 228 s).
- **Zmogljivost** (visoka kakovost, kamera za avtom, brez tekmecev, 34 mest na krogu, suho): največ 132 klicev risanja in 758 tisoč oglišč (meji 300 in 900 tisoč). S polno dirko na novi osi še ni izmerjeno.
- **Pregled risanja**: 34 mest na krogu (suho, kamera za avtom): cesta sklenjena, nobene stavbe na njej. Na 1270 m se na cesti vidi tanka črta terena.

![Stara os proge (do 24. 12. 2026) in os po OpenStreetMap](../slike/monaco/os-igra-osm.webp)

## Vprašanja

1. **Os proge.** Odločeno 24. 12. 2026: **B**, os in višine po OpenStreetMap in višinskem modelu (narejeno).
2. **Ime »Place du Casino«.** Je uradno ime trga v OpenStreetMap, vsebuje pa ime ustanove. **A** (zdaj): ostane. **B**: opisno ime »Trg na vrhu«.
3. **Praznina ob nabrežju.** Desno od proge med šikano in zadnjim ovinkom je v resnici širok bulvar brez stavb tik ob progi, zato je tam zdaj manj kot v starem (izmišljenem) svetu (slike spodaj, 1900–3100 m). **A** (zdaj): samo to, kar je kartirano. **B**: drevoredi in oprema nabrežja po oceni.

4. **Palme in svetilke tik ob ograji** niso iz OpenStreetMap (skupni del sveta). **A** (zdaj): ostanejo. **B**: samo kartirane (20 svetilk, 278 dreves).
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

- Višine 643 od 1045 stavb (ocena), oblike streh (poenostavljene), pročelja, balkoni, pasaže in arkade.
- Stavbe nad predorom: pokrov je raven plato; od zgoraj (prelet) se vidi kot svetla plošča do morja.
- Posamezno kartirani čolni (razporejeni so po pomolih in privezih), jahte po velikosti, plavajoči pomoli.
- Oprema nabrežja in startne ravnine: drevoredi, klopi, verige, parkirišča; tam so zdaj večje prazne tlakovane ploskve (0–400 m desno, 1900–2000 m, 2750–2900 m).
- Črte, robniki in prehodi na stranskih ulicah; križišča in krožišča niso izrisana posebej.
- Točne lege tribun, boksov in ograj na dan dirke (vir jih ne navaja).
- Svetilke: kartiranih je samo 20; druge ob progi so iz skupnega dela sveta.

## Približki in nepreverjeno

- Lege posameznih čolnov so razporejene po kartiranih pomolih in privezih, niso posamezno kartirane; višine 643 stavb so ocena.
- Svetilke in palme tik ob ograji so iz skupnega dela sveta (kot prej), niso iz OpenStreetMap.
- Morje se začne 12 m za ograjo proge tudi tam, kjer je pravi rob bližje.
- Ulice so dvignjeni trakovi na terenu; križišča in konci niso izrisani posebej.
- Stari svet ostane v `js/world.js` kot rezerva, kadar podatki `js/data/monaco.js` niso naloženi (testi brez brskalnika).
- Nasprotna smer, dež in noč na novi osi še niso pregledani. Meni s progo ni bil odprt v brskalniku (proga je `test: true`).
- Varovalka `tests/testne-proge.test.js` je rdeča (spremenjene datoteke zamrznjene proge); ni obidena.

## Posnetki (prej / potem, še na stari osi)

![Suho](../slike/monaco/pred-po-suho.webp)

![Dež](../slike/monaco/pred-po-dez.webp)

![Noč](../slike/monaco/pred-po-noc.webp)

## Viri

- Mesto, obala, pristanišče, stavbe, ulice, drevesa, svetilke: © OpenStreetMap contributors, ODbL 1.0.
- Višine ceste: IGN, RGE ALTI, Licence Ouverte / Etalab 2.0.
- Relief: Copernicus DEM GLO-30.
- Dan dirke (samo dejstva): Wikipedia, »Circuit de Monaco«, CC BY-SA 4.0.
- Okolica na menijskem zemljevidu: ESA WorldCover 2021 (CC BY 4.0), Terrain Tiles (javna domena).
- Zapis z licencami: `README.md`, »Zasluge« (`docs/zasluge/monaco.md`).
