# KAZE RS: zamenljivi deli iz garaže

Skupni dogovor: [`docs/deli.md`](../deli.md); mesta: `js/core.js`, tabela `OLD_MOUNTS` (staro vozilo nima datoteke v `js/cars`); risanje: `Render.oldMountDeli`, `Render.oldMountFit`, `Render.oldWheelFit` (`js/render.js`), `oldMountFit` (`js/garage3d.js`). Slike pred/po: [`kaze-rs-pred-po.webp`](../slike/garaza-deli-stari/kaze-rs-pred-po.webp).

**KAZE RS na ravni KOLIBRIJA** (24. 12. 2026): 38 elementov (prej 0: kupljen del se je shranil, narisal pa se ni). Mere so iz oblike samega avta (`BODIES.coupe`). Brez mesta sta `stevilke` (ukinjene, številka je del avta) in `servis` (ni del, ki bi se videl).

- **Kolesa**: `platisca`, `gume`, `zavore`, `celjusti`, `matice` in `dim_gum` delujejo z razliko od drugih starih vozil: ko je izbran kateri od njih (ali znižanje), dobi avto štiri kolesa novega kompleta (`oldWheelFit`), zadnji kolesi pa nista več del karoserije. Brez dodatkov je v dirki enak kot prej (isti odtis, 1288 trikotnikov).
- **Hauba**: v garaži jo riše `kzSkin` (`js/garage3d.js`, z odpiranjem pokrova), v dirki mesto `hauba` (`oldMountFit`).
- Serijsko krilo, ogledali in drugi deli, ki jih nov del zamenja, se skrijejo (`OLD_HIDE`), svetli del zadnjih luči zamenja nova luč (`OLD_TAIL`).
- Deli so sloj nad staro karoserijo, v garaži in v dirki: z izgubljenim delom karoserije gredo z avta, po popravilu se vrnejo.
- **Plošče v dirki** (`OLD_PLATE`, `oldPlates` v `js/render.js`): dirka čez staro karoserijo položi svoje plošče (hauba, prtljažnik, odbijača, krili), garaža ne. Plošča se zloži, ko je na njenem mestu del iz garaže, zato so tudi zmigavci, vlečne kljuke, maska, relijske luči in karbonska hauba v dirki vidni kot v garaži. Izgubljena hauba, odbijač ali krilo vzame s seboj dele na sebi, popravilo jih vrne. Brez dodatkov ostanejo vse plošče kot prej. Znana meja: na cesti obleži serijska plošča v barvi avta, tudi če je bila hauba karbonska.
- `barva` (sijaj laka), `zatemnitev` in `vzmeti` (znižanje, samo v dirki) delujejo na stari karoseriji in na delih.
- Mehanik ima v roki pravi del, ne sivega kvadrata (`oldMountMesh`, skupno z BURJO R7, VIHARJEM V8 in STRELO EV): tudi kolesa (`oldWheelSet`), hauba in serijske luči (`OLD_LAMP`, `js/garage3d.js`).
- Imena, cene in vrednosti fizike so nespremenjene.

**Slika avta v meniju:** `js/menu-car.js` pokliče `Render.oldMountFit(v, M, spec.deli, spec.color)` takoj za `Render.garageCar(…, spec.deli)` (KAZE RS, BURJA R7, VIHAR V8, STRELA EV) in avto zgradi na novo, ko se deli spremenijo (`tests/browser/garaza-kaze-meni.test.mjs`). V tej osnovi meni delov avta še ne pošilja (`car3d` v `js/menu.js`, `car` v `js/game.js`); to prinese meni kot garaža (#2288, #2354). Pri združitvi mora vrstica ostati pred `garageQuiet`.

**Pregled slik (25. 12. 2026):** vseh 16 žarometov v pravi garaži in vseh 29 elementov z vidno obliko po 16 možnosti na avtu: vse narisano in na svojem mestu, po SERIJSKO avto kot prej.

Testi: `tests/deli-kaze.test.js`, `tests/browser/garaza-kaze-deli.test.mjs` (`garaza` ali `dirka`).
