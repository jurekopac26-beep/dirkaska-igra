# Maketa: šola vožnje (koncept v slikah)

Samo koncept v slikah: ni funkcija igre in ni PR. Scena stoji zase v `maketa-sola/`, uporablja pogon igre
(three.js, `Core`, `Tex`, `World`, `Render`) in obstoječe modele avtov; **koda igre ni spremenjena**.
Vse slike so posnete s kamero za avtom (`chase`), 1600 × 900, gostota ×2, WebP.

## Slike (`slike/`)

- `01.webp` – Misija 1/7: začetek kariere v jugozahodnem kotu parkirišča; puščice na tleh vodijo do prvega svetlečega kroga.
- `02.webp` – Lokacija 1 dosežena, zasveti lokacija 2; velike puščice nad zaporo iz stožcev kažejo prvi ovinek v levo.
- `03.webp` – Misija 2/7: ovinek v desno med parkirane avtomobile, krog 2 je tik pred avtom.
- `04.webp` – Misija 3/7: počasi po ozki vozni poti med parkiranimi avtomobili (stare, mestoma zbrisane črte in številke).
- `05.webp` – Misija 3/7: okoli avtomobilov, parkiranih v krogu, po širokem koridorju iz oranžnih stožcev; ob poti stoji cestni vlak z dvema cisternama.
- `06.webp` – Misija 4/7: še drugi krog, v ozadju parkirišče tovornjakov.
- `07.webp` – Misija 5/7: med kupoma slame do vrat dirkališča.
- `08.webp` – Misija 5/7: skozi vrata »DIRKALIŠČE« na štartno črto (prehod s parkirišča na stezo).
- `09.webp` – Misija 6/7: zavita steza brez ravnine; dolg, postrani nagnjen ovinek (karusel) z vzponom.
- `10.webp` – Misija 7/7: na koncu steze čaka sotekmovalec; rdeče luči in odštevanje pred dirko nazaj.
- `11.webp` – Dirka nazaj (okoli 300 m): avta drug ob drugem v zadnjem, nagnjenem ovinku.
- `12.webp` – Cilj: zmaga in zaslon »Šola opravljena«.

## Kako odpreti

Iz korena repozitorija zaženi lokalni strežnik (npr. `python3 -m http.server 8000`) in odpri
`http://localhost:8000/maketa-sola/index.html?slika=N` (N = 1–12). Dodatno: `&nohud=1` (brez HUD),
`?top=175&x=40&z=0` (pogled od zgoraj za preverjanje tlorisa).

Datoteke: `scena.js` (parkirišče), `steza.js` (pot misij, vrata, dirkališče, stožci, slama, zabojniki),
`maketa.js` (posnetki, vozila, oznake, kamera), `hud.js` + `maketa.css` (HUD kot maketa v DOM).

## Omejitve

- 12 slik namesto 10: med delom sta bili dodani misiji »med parkiranimi avtomobili« in »okoli avtomobilov v krogu«.
- Dirkalni pas je po želji uporabnika zavita steza (okoli 300 m) z nagnjenim ovinkom, ne ravnina; razdalje so približne.
- Parkiranih je 299 vozil: vsak model iz igre vsaj enkrat, 80 % osebnih in 20 % ostalih (tovornjaki s prikolicami, cestni vlak …).
  Zato imajo slike 1–4 več klicev risanja (450–890) kot velja za igro (~300); oglišč je pod mejo. Za pravo funkcijo bi bilo treba vozila združiti ali zmanjšati njihovo število.
- Vlačilec cestnega vlaka je v igri črn; v maketi je prebarvan v svetlo barvo (samo v `maketa.js`).
- HUD (misija X/7, navodilo, zemljevid s piko, hitrost, vrstica dirke) je maketa v DOM, ne HUD igre; vožnje, trkov in logike misij ni.
- Brez logotipov, znamk, podjetij in imen resničnih oseb; tloris je izmišljen (brez zemljevidov in satelitskih posnetkov).
