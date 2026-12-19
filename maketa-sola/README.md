# Maketa: šola vožnje (koncept v slikah)

Samo koncept v slikah: ni funkcija igre in ni PR. Scena stoji zase v `maketa-sola/`, uporablja pogon igre
(three.js, `Core`, `Tex`, `World`, `Render`) in obstoječe modele avtov; **koda igre ni spremenjena**.
Vse slike so posnete s kamero za avtom (`chase`), 1600 × 900, gostota ×2, WebP.

## Slike (`slike/`)

- `01.webp` – Misija 1/8: začetek kariere v jugozahodnem kotu parkirišča; puščice na tleh vodijo do prvega svetlečega kroga.
- `02.webp` – Lokacija 1 dosežena, zasveti lokacija 2; velike puščice nad zaporo iz stožcev kažejo prvi ovinek v levo.
- `03.webp` – Misija 2/8: ovinek v desno med parkirane avtomobile, krog 2 je tik pred avtom.
- `04.webp` – Misija 3/8: počasi po ozki vozni poti med parkiranimi avtomobili (stare, mestoma zbrisane črte in številke).
- `05.webp` – Misija 3/8: okoli avtomobilov, parkiranih v krogu, po širokem koridorju iz oranžnih stožcev; ob poti stoji cestni vlak z dvema cisternama.
- `06.webp` – Misija 4/8: še drugi krog, v ozadju parkirišče tovornjakov.
- `07.webp` – Misija 5/8: med kupoma slame do vrat dirkališča.
- `08.webp` – Misija 5/8: skozi vrata »DIRKALIŠČE« na štartno črto (prehod s parkirišča na stezo).
- `09.webp` – Misija 6/8: zavita steza brez ravnine; dolg, postrani nagnjen ovinek (karusel) z vzponom.
- `10.webp` – Misija 7/8: na koncu zavite steze čaka sotekmovalec; rdeče luči in odštevanje pred dirko **naprej** (500 m po nadaljevanju steze).
- `11.webp` – Dirka naprej: avta drug ob drugem v dolgem levem ovinku nadaljevanja steze (vrstica dirke 0–500 m).
- `12.webp` – Konec parkirišča: za ciljem steze črta in znak STOP, puščice kažejo levo na glavno mestno cesto (»Misija 7 opravljena«).
- `13.webp` – Misija 8/8: zavijanje na glavno cesto; pri štartni črti čakajo 4 tekmovalci.
- `14.webp` – Štart ulične dirke: 5 avtov na štartnih mestih (igralec zadnji), rdeče luči in odštevanje; nasproti že vozijo avtomobili.
- `15.webp` – Ulična dirka, prvo križišče (semafor, prehodi za pešce): mesto 3/5, promet nasproti in počasnejši promet v isto smer.
- `16.webp` – Ulična dirka, prehitevanje po nasprotnem pasu: avto nasproti je tik pred igralcem, mesto 2/5.
- `17.webp` – Cilj po 500 m: zmaga in zaslon »Šola opravljena« (misije 8/8).

## Kako odpreti

Iz korena repozitorija zaženi lokalni strežnik (npr. `python3 -m http.server 8000`) in odpri
`http://localhost:8000/maketa-sola/index.html?slika=N` (N = 1–17). Dodatno: `&nohud=1` (brez HUD),
`?top=175&x=40&z=0` (pogled od zgoraj za preverjanje tlorisa; mesto npr. `?slika=1&top=330&x=190&z=180&nohud=1`).

Datoteke: `scena.js` (parkirišče), `steza.js` (pot misij, vrata, dirkališče z nadaljevanjem do izvoza, stožci, slama, zabojniki),
`mesto.js` (glavna cesta, stavbe, ulična oprema, pot zavijanja, parkirna mesta ob cesti),
`maketa.js` (posnetki, vozila, oznake, kamera), `hud.js` + `maketa.css` (HUD kot maketa v DOM).

## Mesto (misija 8)

Glavna cesta teče od zahoda proti vzhodu južno od parkirišča: 4 pasovi (2 + 2, dvojna sredinska črta), parkirna pasova,
pločnika z robniki, dve stranski ulici s semaforji in prehodi za pešce, trg z vodnjakom. Dirka: 500 m od portala
»ULIČNA DIRKA 500 m« do portala »CILJ · 500 m«. Stavbe imajo 2–7 etaž, okna s policami, balkone s koriti, vhode,
izložbe z nadstreški, strešne vence, dimnike in strešne naprave; ob cesti so drevored, svetilke, klopi, koši, kolesarska
stojala, avtobusni postajališči z nadstreškom, prometni znaki, pokrovi jaškov, hidranti in parkirani avtomobili.
Vsa geometrija mesta je združena v obstoječe skupine risanja (`Batch`), zato mesto samo doda le nekaj klicev;
večino klicev v slikah 12–17 prispevajo avtomobili (vsak model iz igre je svoja skupina mrež).

Izmerjeno (`renderer.info`, 1600 × 900): klici risanja / trikotniki

| Slika | Klici | Trikotniki | Slika | Klici | Trikotniki |
|---|---|---|---|---|---|
| 01 | 605 | 860 152 | 10 | 63 | 684 428 |
| 02 | 685 | 889 866 | 11 | 44 | 683 132 |
| 03 | 894 | 959 192 | 12 | 122 | 707 758 |
| 04 | 452 | 812 379 | 13 | 118 | 710 124 |
| 05 | 306 | 771 005 | 14 | 180 | 728 773 |
| 06 | 261 | 753 045 | 15 | 126 | 710 492 |
| 07 | 92 | 692 634 | 16 | 111 | 705 016 |
| 08 | 54 | 682 660 | 17 | 112 | 714 739 |
| 09 | 49 | 682 096 | | | |

Slike mesta (12–17) so pri 111–180 klicih, torej pod ~300; slike parkirišča 1–4 mejo presegajo (glej omejitve).

## Omejitve

- 17 slik in 8 misij: med delom so bile dodane misije »med parkiranimi avtomobili«, »okoli avtomobilov v krogu« in ulična dirka v mestu (misija 8).
- Dirkalni pas je po želji uporabnika zavita steza (okoli 300 m) z nagnjenim ovinkom, ne ravnina; dirka misije 7 teče naprej po 500 m dolgem nadaljevanju steze do konca parkirišča. Razdalje so približne.
- Med ciljem steze in črto STOP pred glavno cesto je le okoli 24 m; za pravo funkcijo bi moral biti zavorni del daljši.
- Modri sotekmovalec iz misije 7 v ulični dirki ne tekmuje (na sliki 14 stoji ob cesti); 4 tekmovalci misije 8 so drugi avti.
- Promet v mestu je postavljen ročno za vsako sliko; avtobusa v igri ni, zato sta postajališči prazni. Pešcev in gledalcev ni.
- Na sliki 14 odštevanje delno prekrije oznake tekmovalcev; zemljevid v mestu kaže vso cesto (680 m), zato so pike drobne.
- Parkiranih je 299 vozil: vsak model iz igre vsaj enkrat, 80 % osebnih in 20 % ostalih (tovornjaki s prikolicami, cestni vlak …).
  Zato imajo slike 1–4 več klicev risanja (450–890) kot velja za igro (~300); slika 3 ima z mestom vred tudi okoli 960 tisoč trikotnikov. Za pravo funkcijo bi bilo treba vozila združiti ali zmanjšati njihovo število.
- Vlačilec cestnega vlaka je v igri črn; v maketi je prebarvan v svetlo barvo (samo v `maketa.js`).
- HUD (misija X/8, navodilo, zemljevid s piko, hitrost, vrstica dirke) je maketa v DOM, ne HUD igre; vožnje, trkov in logike misij ni.
- Brez logotipov, znamk, podjetij, lokalov, reklam in imen resničnih oseb; napisi so le splošni (»STOP«, »P«, hišne številke, napisi na portalih, znaki brez besedila). Parkirišče in mesto sta izmišljena (brez zemljevidov in satelitskih posnetkov).
