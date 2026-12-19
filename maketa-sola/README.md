# Maketa: šola vožnje (koncept v slikah)

Samo koncept v slikah: ni funkcija igre in ni PR. Scena stoji zase v `maketa-sola/`, uporablja pogon igre
(three.js, `Core`, `Tex`, `World`, `Render`) in obstoječe modele avtov; **koda igre ni spremenjena**.
Vse slike so posnete s kamero za avtom (`chase`), 1600 × 900, gostota ×2, WebP.

## Slike (`slike/`)

- `01.webp` – Misija 1/8: začetek kariere v jugozahodnem kotu parkirišča; puščice na tleh vodijo do prvega svetlečega kroga.
- `02.webp` – Lokacija 1 dosežena, zasveti lokacija 2; velike puščice v zraku kažejo prvi ovinek v levo, v prečno vozno pot.
- `03.webp` – Misija 2/8: ovinek v desno v širok koridor med stožci, krog 2 je tik pred avtom.
- `04.webp` – Misija 3/8: po sredini širokega koridorja med stožci; parkirna mesta ob poti so prazna (stare, mestoma zbrisane črte in številke).
- `05.webp` – Misija 3/8: okoli avtomobilov, parkiranih v krogu, po 10 m širokem koridorju iz oranžnih stožcev.
- `06.webp` – Misija 4/8: še drugi krog; cestni vlak z dvema cisternama stoji ob tovornih mestih, zunaj koridorja.
- `07.webp` – Misija 5/8: med kupoma slame (vsak 11,8 m od sredine poti) do vrat dirkališča.
- `08.webp` – Misija 5/8: skozi vrata »DIRKALIŠČE« na štartno črto (prehod s parkirišča na stezo).
- `09.webp` – Misija 6/8: zavita steza brez ravnine; dolg, postrani nagnjen ovinek (karusel) z vzponom.
- `10.webp` – Misija 7/8: na koncu zavite steze čaka sotekmovalec; rdeče luči in odštevanje pred dirko **naprej** (500 m po nadaljevanju steze, samo ovinki).
- `11.webp` – Dirka naprej: avta drug ob drugem v dolgem levem ovinku nadaljevanja steze (vrstica dirke 0–500 m).
- `12.webp` – Konec dirkališča: zadnji ovinek steze, črta in znak STOP, prehod za pešce; puščice kažejo levo v mesto (»Misija 7 opravljena«).
- `13.webp` – Misija 8/8: sredi zavoja levo v križišču J0 (prehodi, trikotniki za odstop prednosti); sotekmovalec je že na ulici.
- `14.webp` – Štart ulične dirke na zaviti ulici: 5 avtov na štartnih mestih (igralec zadnji), rdeče luči in odštevanje; nasproti že vozijo avtomobili.
- `15.webp` – Ulična dirka, **sredi zavoja desno v križišču J1** (semaforji, prehodi za pešce): mesto 3/5, avti na rdeči luči čakajo pred črto.
- `16.webp` – Ulična dirka na zaviti ulici 3: prehitevanje po nasprotnem pasu, avti nasproti so tik pred igralcem, mesto 2/5.
- `17.webp` – Cilj po 500 m pred križiščem J4: zmaga in zaslon »Šola opravljena« (misije 8/8).

## Kako odpreti

Iz korena repozitorija zaženi lokalni strežnik (npr. `python3 -m http.server 8000`) in odpri
`http://localhost:8000/maketa-sola/index.html?slika=N` (N = 1–17). Dodatno: `&nohud=1` (brez HUD),
`?top=175&x=40&z=0` (pogled od zgoraj za preverjanje tlorisa, brez megle; steza npr. `?slika=9&top=470&x=-45&z=15&nohud=1`,
mesto `?slika=14&top=360&x=47&z=275&nohud=1`).

Datoteke: `scena.js` (parkirišče), `steza.js` (pot misij, vrata, dirkališče z nadaljevanjem do izvoza, stožci, slama, zabojniki),
`mesto.js` (mreža zavitih ulic in križišč, stavbe, ulična oprema, os ulične dirke, parkirna mesta ob cesti),
`maketa.js` (posnetki, vozila, oznake, kamera), `hud.js` + `maketa.css` (HUD kot maketa v DOM).

## Koridor šole (stožci)

Po želji uporabnika je pot med lokacijami 1–5 na parkirišču povsod prosta:

- **Širina**: 10 m med vrstama stožcev (stožci 5 m levo in desno od sredine poti). Okoli sredine poti je še **prost pas 5,6 m na vsako stran**
  (11,2 m skupaj), v katerega ne sega nič razen stožcev.
- **Razmik stožcev**: okoli 10 m na ravnih delih in okoli 6,5 m v ovinkih; skupaj **80 stožcev** (prej okoli 171: razmik 3 m, zapore z razmikom 1,15 m, koridor 6,6 m).
- **Umaknjeno iz pasu**: 54 parkirnih mest ob poti je praznih (parkirana vozila 299 → 245), odstranjenih je 7 otokov na koncih vrst,
  cestni vlak je prestavljen k tovornim mestom (x ≈ 120, v smeri sever–jug), kupa slame pred vrati sta razmaknjena,
  oznake sektorjev B, C, D in trije prosti vozički so prestavljeni ven. Pot zdaj teče po voznih poteh (z = 33 → prečna pot x = 0 → z = 16,5),
  nato okoli obeh krogov do vrat; tudi tu ni ravnega dela, pot po voznih poteh rahlo vijuga (zato 80 stožcev namesto 76).
- **Preverjanje**: pogled od zgoraj (`?slika=5&top=150&x=45&z=0`, bližje npr. `&top=62`) in številčno z `&clr=1`
  (`window.__clr`: oglišča vseh trdnih teles, slame in stekel bližje kot 5,6 m od sredine poti; rezultat: 0).

## Brez ravnin (dirkališče in mesto)

Po želji uporabnika ni nikjer ravnine: vse osi so sestavljene samo iz krožnih lokov.

- **Dirkališče** (`steza.js`): šolski del `L` = 300 m in nadaljevanje do izvoza, skupaj `L2` = 844 m. Vse prejšnje ravnine nadaljevanja so
  zamenjane z loki (polmeri 22–70 m); zadnjih 212 m do izvoza je pet izmeničnih ovinkov s polmeri 45–61 m. Dirka misije 7 teče
  od 294 m do 794 m (500 m), od cilja do črte STOP je 50 m.
- **Mesto** (`mesto.js`): izmišljena mreža 14 kosov ulic in 5 pravih štirikrakih križišč (J0–J4, kvadrat s polstranico 13,3 m).
  Vsaka ulica je vijuga iz izmeničnih lokov (brez zasuka in zamika na koncu), v križiščih dirka zavije za 90° po četrtini kroga.
- **Os ulične dirke**: izvoz s steze → **J0 levo** → ulica 1 (156 m, štart 48 m po križišču) → **J1 desno** → ulica 2 (110 m) →
  **J2 levo** → ulica 3 (124 m) → **J3 levo** → ulica 4 (110 m, cilj 14,7 m pred križiščem) → J4 levo. Od portala
  »ULIČNA DIRKA 500 m« do portala »CILJ · 500 m« je natanko **500 m s tremi zavoji v križiščih** (J1, J2, J3); zavoj v J0 je na poti do štarta.
  Os je vzorčena na 0,5 m (`Mesto.ROUTE`, razdalja `d` od štartne črte; lega z `Mesto.at(d, t)`), na njej ni niti enega ravnega odseka.

## Puščice

Puščic je manj: na tleh so **največ 4**, 9–11 m narazen in samo pred avtom (v mestu vodijo skozi naslednji zavoj v križišču);
v zraku je ena sama puščica, kjer je bila že prej (sliki 2 in 3).

## Mesto (misija 8)

Ulice imajo 4 pasove (2 + 2, dvojna sredinska črta), parkirna pasova iz kock, pločnika z robniki in muldami. Podrobnejše kot prej:

- **Stavbe** (2–6 etaž, vsaka svoja širina, višina in barva): okna z okvirji, prečkami, policami in prekladami, balkoni s konzolami in koriti,
  venec nad pritličjem in glavni venec, žlebovi in žlebne cevi, pritličja treh vrst (izložbe z nadstreški in barvnim pasom brez napisa,
  arkade s stebri, stanovanjski vhodi z garažami), hišne številke, štiri oblike streh z dimniki in strešnimi napravami, vogalni stolpiči,
  požarni zidovi na stikih hiš v loku; hiše sledijo krivini ulice.
- **Cesta**: zaplate in prečni prekopi v asfaltu, pokrovi jaškov, rešetke ob robnikih, ločnice parkirnih mest, prehodi za pešce
  s taktilnimi ploščami, črte ustavljanja, trikotniki za odstop prednosti, rumena oznaka postajališča, kolesarski pas, štartna mesta in ciljna šahovnica.
- **Oprema**: semaforji z roko nad pasovoma, svetilke, drevesa v jamah, klopi, koši, stebrički, hidranti, postajališče z nadstreškom,
  znaki brez besedil (razen »STOP« in »50«), trg s fontano ob J2, 113 parkiranih avtov ob ulicah.

Geometrija mesta je razdeljena na kose, ki se izven pogleda ne rišejo; črte in ploskve so v skupnih zbirkah (`Batch`). Mesto ima okoli
293 tisoč trikotnikov, v posamezni sliki jih je vidnih le del; večino klicev prispevajo avtomobili (vsak model iz igre je svoja skupina mrež).

Izmerjeno (`renderer.info`, 1600 × 900): klici risanja / trikotniki

| Slika | Klici | Trikotniki | Slika | Klici | Trikotniki |
|---|---|---|---|---|---|
| 01 | 333 | 381 363 | 10 | 43 | 266 938 |
| 02 | 463 | 395 552 | 11 | 32 | 265 664 |
| 03 | 806 | 512 701 | 12 | 73 | 323 980 |
| 04 | 329 | 364 260 | 13 | 142 | 430 102 |
| 05 | 283 | 350 099 | 14 | 158 | 437 322 |
| 06 | 249 | 341 599 | 15 | 142 | 460 352 |
| 07 | 82 | 274 086 | 16 | 128 | 385 610 |
| 08 | 51 | 265 220 | 17 | 80 | 331 813 |
| 09 | 29 | 264 606 |  | |  |

Slike mesta (12–17) so pri 73–158 klicih in 324–460 tisoč trikotnikih, torej pod ~300 klici in ~900 tisoč; slike parkirišča 1–4 mejo klicev
presegajo (glej omejitve). Ker se mesto izven pogleda ne riše več, imajo vse slike manj trikotnikov kot prej (prej 665–915 tisoč).

## Omejitve

- 17 slik in 8 misij: med delom so bile dodane misije »med parkiranimi avtomobili«, »okoli avtomobilov v krogu« in ulična dirka v mestu (misija 8).
- Dirkalni pas je zavita steza brez ravnin; edini ravni kos je 22 m dolg dovoz od vrat parkirišča do štartne črte (med stebroma vrat).
  Ovinki v zadnjih 212 m steze in vijuge ulic so blagi (polmeri 45–61 m oziroma odmik osi ulice nekaj metrov), da ostane dirka na 500 m vozna; razdalje so približne.
- Križišča so kvadratna (26,6 m), vanje se ulice iztečejo pravokotno; zavoj dirke v križišču ima polmer okoli 13 m. Od cilja steze do črte STOP je 50 m.
- Modri sotekmovalec iz misije 7 v ulični dirki ne tekmuje (na sliki 13 zapelje na ulico, na sliki 14 stoji ob cesti); 4 tekmovalci misije 8 so drugi avti.
- Promet v mestu je postavljen ročno za vsako sliko; avtobusa v igri ni, zato je postajališče prazno. Semaforji so negibni. Pešcev in gledalcev ni.
- Na sliki 14 odštevanje delno prekrije oznake tekmovalcev; zemljevid v mestu kaže vso mrežo ulic (okoli 470 × 260 m), zato so pike drobne.
- Na sliki 17 je portal cilja za avtom in ga okvir slike odreže; zaslon »Šola opravljena« prekrije križišče J4.
- Parkiranih je 245 vozil (54 mest ob koridorju je praznih): vsak model iz igre vsaj enkrat, 80 % osebnih in 20 % ostalih (tovornjaki s prikolicami, cestni vlak …).
  Zato imajo slike 1–4 več klicev risanja (329–806) kot velja za igro (~300); trikotnikov je povsod pod ~900 tisoč (največ 513 tisoč na sliki 3). Za pravo funkcijo bi bilo treba vozila združiti ali zmanjšati njihovo število.
- Koridor je širok povsod enako (10 m); pri vratih dirkališča (odprtina 13 m) in na stezi stožcev ni. Stožci so samo na parkirišču.
- Vlačilec cestnega vlaka je v igri črn; v maketi je prebarvan v svetlo barvo (samo v `maketa.js`).
- HUD (misija X/8, navodilo, zemljevid s piko, hitrost, vrstica dirke) je maketa v DOM, ne HUD igre; vožnje, trkov in logike misij ni.
- Brez logotipov, znamk, podjetij, lokalov, reklam in imen resničnih oseb; napisi so le splošni (»STOP«, »P«, hišne številke, napisi na portalih, znaki brez besedila). Parkirišče in mesto sta izmišljena (brez zemljevidov in satelitskih posnetkov).
