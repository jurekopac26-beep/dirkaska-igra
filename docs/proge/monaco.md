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

## Meritve (24. 12. 2026)

- **Os igre proti OpenStreetMap** (relacija dirkališča, georeferenca proge): mediana odmika 26 m, 90. percentil 149 m, največ 239 m. Os je skica; ni popravljena, ker bi to spremenilo vožnjo.
- **Višine ceste proti Copernicus DEM GLO-30**: mediana razlike 4,3 m, 90. percentil 14,7 m, največ 19,9 m; v predoru je model površja 16–25 m nad cesto (pričakovano), v pristanišču 2–5 m previsok (model površja v gosti pozidavi). Višine niso popravljene.
- **Zmogljivost** (nizka kakovost, kamera za avtom, 22 avtov, meritev vsakih 100 m): klici risanja povprečno 88, največ 147; oglišča povprečno 519 tisoč, največ 574 tisoč (meji 300 in 900 tisoč). Star svet ni bil izmerjen.

![Os proge v igri in os po OpenStreetMap](../slike/monaco/os-igra-osm.webp)

## Vprašanja

1. **Os proge.** Slika zgoraj. **A** (zdaj): os ostane, mesto je upognjeno nanjo. **B**: os in višine se prepišejo po OpenStreetMap in višinskem modelu; spremeni vožnjo, čase in teste, zato samo z izrecno odločitvijo.
2. **Ime »Place du Casino«.** Je uradno ime trga v OpenStreetMap, vsebuje pa ime ustanove. **A** (zdaj): ostane. **B**: opisno ime »Trg na vrhu«.
3. **Praznina ob nabrežju.** Desno od proge med šikano in zadnjim ovinkom je v resnici širok bulvar brez stavb tik ob progi, zato je tam zdaj manj kot v starem (izmišljenem) svetu (slike spodaj, 1900–3100 m). **A** (zdaj): samo to, kar je kartirano. **B**: drevoredi in oprema nabrežja po oceni.

## Približki in nepreverjeno

- Lege posameznih čolnov so razporejene po kartiranih pomolih in privezih, niso posamezno kartirane; višine 716 stavb so ocena.
- Svetilke in palme tik ob ograji so iz skupnega dela sveta (kot prej), niso iz OpenStreetMap.
- Morje se začne 12 m za ograjo proge tudi tam, kjer je pravi rob bližje.
- Ulice so dvignjeni trakovi na terenu; križišča in konci niso izrisani posebej.
- Stari svet ostane v `js/world.js` kot rezerva, kadar podatki `js/data/monaco.js` niso naloženi (testi brez brskalnika).
- Vožnja v nasprotni smeri in posnetki na vsakih 50 m niso bili narejeni v celoti; pregledanih je 11 mest na krogu (suho) in po 4 mesta v dežju in ponoči.

## Posnetki (prej / potem)

![Suho](../slike/monaco/pred-po-suho.webp)

![Dež](../slike/monaco/pred-po-dez.webp)

![Noč](../slike/monaco/pred-po-noc.webp)

## Viri

- Mesto, obala, pristanišče, stavbe, ulice, drevesa, svetilke: © OpenStreetMap contributors, ODbL 1.0.
- Relief: Copernicus DEM GLO-30.
- Zapis z licencami: `README.md`, »Zasluge« (`docs/zasluge/monaco.md`).
