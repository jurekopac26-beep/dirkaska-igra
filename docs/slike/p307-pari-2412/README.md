# B813: pari slik za pet odločitev (24. 12. 2026)

Vse slike so izza avta, suho, podnevi, 1280×720; pri vsakem mestu isti kader. Kjer možnost pomeni »pusti«, je slika enaka »zdaj«. Številke: klici risanja / tisoč oglišč. Spremembe so bile samo lokalne, koda ni potisnjena; testi in golden niso pognani. Vrstice veljajo za veji `popravek/1356-pregled-2412` (1, 2) in `popravek/1369-pregled-2412` (3, 4, 5).

## 1. Encarnación, hiše v voznem pasu (4095 L; enako 255 D)
- **A:** hiše premaknemo za nasip, cesta ostane, kot je.
- **B:** nasip približamo cesti, hiše ostanejo (samo prikaz: pas za vožnjo je ob hiši precej ožji).
- **Priporočilo: A.** Nasip ne gre več skozi hišo, prostor za vožnjo in trki ostanejo enaki. Slabost: hiše so nekaj metrov stran od lege v OSM.
- **Sprememba:** `js/world-encarnacion.js:101`: hišo iz `LD.bld`, ki je manj kot 4,4 m za oviro, premakni pravokotno na cesto, da je 4,5 m za njo; `:269–270`: seme videza naj ostane iz izvirnih koordinat, sicer hiša spremeni barvo.
- **Klici:** 4060: 112/367 → A 118/371, B 112/368. 255: 91/377 → A 91/377, B 91/380.

| zdaj | A | B |
|---|---|---|
| ![encarnacion-4060-zdaj](encarnacion-4060-zdaj.webp) | ![encarnacion-4060-a](encarnacion-4060-a.webp) | ![encarnacion-4060-b](encarnacion-4060-b.webp) |

| zdaj | A | B |
|---|---|---|
| ![encarnacion-255-zdaj](encarnacion-255-zdaj.webp) | ![encarnacion-255-a](encarnacion-255-a.webp) | ![encarnacion-255-b](encarnacion-255-b.webp) |

## 2. Hatubuilico, brod (3200)
- **A:** pustimo raven moder pravokotnik čez cesto.
- **B:** potok teče v enem kosu do broda, voda na cesti ima mehke robove.
- **Priporočilo: B.** Zdaj je voda videti kot nalepka, potok pa se konča pred cesto. Desno se potok ob robu ceste izgubi in se pokaže šele za ovinkom, ker tam po OSM teče tik ob cesti.
- **Sprememba:** `js/world-hatubuilico.js:172–175`: voda broda z valovitim robom, prosojnost na robu 0; `:181–187`: potok kot zvezen trak, širok okoli 2,5 m (zdaj 1,6), ne več prekinjen 7,5 m od ceste; `:242`: nasip se ob brodu prekine. Samo videz, brez vpliva na vožnjo.
- **Klici:** 106/465 → B 106/492; dež 106/456 → B 106/483.

| zdaj | A | B |
|---|---|---|
| ![hatubuilico-3182-zdaj](hatubuilico-3182-zdaj.webp) | ![hatubuilico-3182-a](hatubuilico-3182-a.webp) | ![hatubuilico-3182-b](hatubuilico-3182-b.webp) |

Dež:

| zdaj | A | B |
|---|---|---|
| ![hatubuilico-3182-dez-zdaj](hatubuilico-3182-dez-zdaj.webp) | ![hatubuilico-3182-dez-a](hatubuilico-3182-dez-a.webp) | ![hatubuilico-3182-dez-b](hatubuilico-3182-dez-b.webp) |

## 3. Matebeng, teren med krakoma (4010 L, 4185–4200 L, 7085–7130 D)
- **A:** med zgornjo in spodnjo cesto je skalna stena, teren pod njo je poravnan.
- **B:** pustimo nazobčan teren.
- **Priporočilo: A.** Zdaj zobje terena prekrivajo nasip in segajo do ceste (najbolj pri 7085). Pri 4185 A stena uspe samo delno: pod njo ostaneta dve grbi, ki ju je treba v pravi izvedbi še zgladiti.
- **Sprememba:** `js/world-matebeng.js:62–70` (`P.pad`): teren pod višjim krakom spusti na višino nižjega (−0,4 m, do 34 m, nato prehod do 44 m); `:303` (`vergeRow`): bankina se konča 1,8 m za oviro; za `:309`: nova skalna ploskev od tega roba do tal, 9 pasov, barva okoli [0,8, 0,7, 0,6]. Oblika in barva skale sta poskusni.
- **Klici:** 4000: 90/654 → A 91/690. 4175: 113/769 → A 113/805. 7075: 104/739 → A 105/775.

| zdaj | A | B |
|---|---|---|
| ![matebeng-4000-zdaj](matebeng-4000-zdaj.webp) | ![matebeng-4000-a](matebeng-4000-a.webp) | ![matebeng-4000-b](matebeng-4000-b.webp) |

| zdaj | A | B |
|---|---|---|
| ![matebeng-4175-zdaj](matebeng-4175-zdaj.webp) | ![matebeng-4175-a](matebeng-4175-a.webp) | ![matebeng-4175-b](matebeng-4175-b.webp) |

| zdaj | A | B |
|---|---|---|
| ![matebeng-7075-zdaj](matebeng-7075-zdaj.webp) | ![matebeng-7075-a](matebeng-7075-a.webp) | ![matebeng-7075-b](matebeng-7075-b.webp) |

## 4. Moldo-Ašuu, konci zidov (1494; enako 6900)
- **A:** konec zidu se izteče v pobočje, temna luknja izgine.
- **B:** pustimo.
- **Priporočilo: A, vendar samo za Moldo-Ašuu, ne za vse prelaze.** Preverjeno pri Llogari, Bâlei in Trebeviću (8 kadrov): zidovi so tam skoraj enaki, premakne pa se okolica (skale, drevesa), zato bi po nepotrebnem spremenili njihove posnetke.
- **Sprememba:** `js/world-moldoashuu.js:21` (`LOOK`): dodaj `bkEnd: 14, bkJoin: 12`; skupna koda to že zna (`js/world-prelaz.js`, enako kot Kanaba v vrstici 142).
- **Klici:** 1500: 186/944 → A 186/942 (nad ciljem 900 tisoč oglišč je že zdaj). 6860: 94/480 → A 94/481.

| zdaj | A | B |
|---|---|---|
| ![moldoashuu-1500-zdaj](moldoashuu-1500-zdaj.webp) | ![moldoashuu-1500-a](moldoashuu-1500-a.webp) | ![moldoashuu-1500-b](moldoashuu-1500-b.webp) |

Isti kader, izrezan in povečan:

| zdaj | A | B |
|---|---|---|
| ![moldoashuu-1500-priblizano-zdaj](moldoashuu-1500-priblizano-zdaj.webp) | ![moldoashuu-1500-priblizano-a](moldoashuu-1500-priblizano-a.webp) | ![moldoashuu-1500-priblizano-b](moldoashuu-1500-priblizano-b.webp) |

| zdaj | A | B |
|---|---|---|
| ![moldoashuu-6860-zdaj](moldoashuu-6860-zdaj.webp) | ![moldoashuu-6860-a](moldoashuu-6860-a.webp) | ![moldoashuu-6860-b](moldoashuu-6860-b.webp) |

## 5. Gako, zemeljske poti (6470)
- **A:** poti imajo enako zrnato površino kot teren in mehke robove.
- **B:** ostanejo blede in enobarvne.
- **Priporočilo: A.** Zdaj so videti kot trak papirja na travi; z A so del tal, pa se jih še vedno vidi.
- **Sprememba:** `js/world-gako.js:339`: `pMat.map = gMat.map`; `:340`: barva [0,8, 0,55, 0,41]; `:350`: pot v treh trakovih, sredina 80 % barve poti, rob 10 %, ostalo barva tal.
- **Klici:** 76/499 → A 76/515.

| zdaj | A | B |
|---|---|---|
| ![gako-6470-zdaj](gako-6470-zdaj.webp) | ![gako-6470-a](gako-6470-a.webp) | ![gako-6470-b](gako-6470-b.webp) |
