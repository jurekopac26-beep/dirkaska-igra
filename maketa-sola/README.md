# Maketa: šola vožnje (koncept v slikah)

Samo koncept v slikah: ni funkcija igre in ni PR. Scena stoji zase v `maketa-sola/`, uporablja pogon igre
(three.js, `Core`, `Tex`, `World`, `Render`) in obstoječe modele avtov; **koda igre ni spremenjena**.
Vse slike so posnete s kamero za avtom (`chase`), 1600 × 900, gostota ×2, WebP.

## Slike (`slike/`)

- `01.webp` – Misija 1/8: začetek kariere v jugozahodnem kotu parkirišča; puščice na tleh vodijo do prvega svetlečega kroga.
- `02.webp` – Lokacija 1 dosežena: njen krog ugasne (ostane bled siv obris), zasveti lokacija 2; velika puščica v zraku kaže prvi ovinek v levo, v prečno vozno pot.
- `03.webp` – Misija 2/8: ovinek v desno v širok koridor med stožci, krog 2 je tik pred avtom, zbit oranžen stebriček leti levo pred avtom.
- `04.webp` – Misija 3/8: po sredini širokega koridorja med stožci; parkirna mesta ob poti so prazna (stare, mestoma zbrisane črte in številke).
- `05.webp` – Misija 3/8: okoli avtomobilov, parkiranih v krogu, po 10 m širokem koridorju iz oranžnih stožcev; za avtom leži zbit stebriček, levo vrsta nizkih ločilnih blokov.
- `06.webp` – Misija 4/8: še drugi krog; cestni vlak z dvema cisternama stoji ob tovornih mestih, zunaj koridorja.
- `07.webp` – Misija 5/8: med kupoma slame (vsak 11,8 m od sredine poti) do vrat dirkališča.
- `08.webp` – Misija 5/8: skozi vrata »DIRKALIŠČE« na štartno črto (prehod s parkirišča na stezo).
- `09.webp` – Misija 6/8: zavita steza brez ravnine; dolg, postrani nagnjen ovinek (karusel) z vzponom; ob sredini vrsta stebričkov, eden leti levo ob avtu, eden leži za njim.
- `10.webp` – Misija 7/8: na koncu zavite steze čaka sotekmovalec; rdeče luči in odštevanje pred dirko **naprej** (500 m po nadaljevanju steze, samo ovinki).
- `11.webp` – Dirka naprej: avta drug ob drugem v dolgem levem ovinku nadaljevanja steze (vrstica dirke 0–500 m); stebriček iz vrste na sredini leti med avtoma.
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
mesto `?slika=14&top=360&x=47&z=275&nohud=1`). Videz: `&videz=a|b|c` (privzeto `b`; glej »Bolj kot v resnici«).

Datoteke: `scena.js` (parkirišče), `steza.js` (pot misij, vrata, dirkališče z nadaljevanjem do izvoza, stožci, slama, zabojniki),
`detajli.js` (podrobnosti dirkališča in poti šole), `stebricki.js` (elementi na cesti, ki jih avto zbije),
`mesto.js` (mreža zavitih ulic in križišč, stavbe, ulična oprema, os ulične dirke, parkirna mesta ob cesti),
`realizem.js` (svetloba, meglica, površine, vzorci materialov, drevesne vrste), `predmeti.js` (gradniki po vzoru prog igre),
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

## Podrobnosti dirkališča (`detajli.js`)

Po želji uporabnika ima grafika proge več podrobnosti; os in širina steze (12 m) sta nespremenjeni, na vozišču ne stoji nič od tega:

- **Asfalt**: temnejša guma na idealni liniji, sledi zaviranja pred ovinki, prečni stiki in zaplate asfalta, štartna mesta s številkami, rešetke ob robu.
- **Ob stezi**: izletni pasovi v dveh barvah in peščena polja na zunanji strani ostrih ovinkov, košeni pasovi trave, jeklene ograje, stene iz pnevmatik,
  rdeče-beli plastični bloki, žičnata ograja, plošče ob ograji, bale slame in nekaj stožcev zunaj vozišča.
- **Oprema**: table z razdaljo do ovinka (samo številke), sodniška mesta, prazna tribuna, reflektorski drogovi, stolpa s kamero (brez ljudi), zastave,
  grmi in nizka drevesa predvsem na notranji strani ovinkov. Tabel s puščicami je malo (samo na zunanji strani najostrejših ovinkov).
- **Pot šole na parkirišču**: črtkan rumen rob pasu, sledi gum v ostrih zavojih in številka na tleh pred vsakim krogom lokacije.

Vse je zlito v obstoječe zbirke (`Batch`) in dve novi mreži (temna prosojna prevleka, atlas številk): **+3 klici risanja in okoli +67 tisoč trikotnikov**
(slika 9: 29 / 264 606 → 32 / 332 132).
Generator naključnih števil je lasten, zato se vsebina parkirišča in mesta ni premaknila; brez napisov, logotipov in gledalcev.

## Elementi, ki jih lahko zbiješ (`stebricki.js`)

Na vozišču, kjer igralec res vozi, stoji **170 elementov**: 131 oranžnih prožnih stebričkov (1 m, temen podstavek, dva bela odsevna pasova),
24 oranžno-belih sodov in 15 nizkih plastičnih ločilnih blokov (oranžno-rdeči in beli). Brez napisov in oznak.

| Kje | Število | Postavitev |
|---|---|---|
| Parkirišče (pot šole) | 48 | slalomi po 4 stebričke, vrste ob robu pasu v zavojih, dvoje vrat iz sodov, vrsta treh blokov pri krogu avtomobilov |
| Dirkališče | 65 | vrsta ob sredini v karuselu in dolgem levem ovinku, slalom, vrste ob vrhovih ovinkov, štiri vrata iz sodov, bloki ob robu |
| Ulice mesta | 57 | stebrički na sredinski črti, vrata v pasu, slalom na ulici 3, sodi (rob – sredina – rob) pred križišči, vrste ob parkirnem pasu, bloki |

- **Prost prehod**: nikjer ni zaprt cel pas, vedno ostane vsaj 4 m (vrata iz sodov 4,8 m, slalomi in vrste pustijo na eni strani 6 m ali več).
  Krogi lokacij (najbližji stebriček 7,5 m), štartna mesta, štartne in ciljne črte ter križišča so prosti.
- **Zbijanje ne ustavi avta**: avto pelje naprej, stebriček odleti naprej in vstran ter obleži na asfaltu; števec v HUD (ikona stebrička, število,
  »Stebrički«) se poveča. Na zaslonu z izidom je skupno število (v izračunani vožnji **33**: 7 na parkirišču, 17 na dirkališču, 9 v mestu).
- **Pravilo je določeno z lego avta na poti**, zato se slike in časovnica ujemajo: element, ki je od vožene črte oddaljen manj kot 1,0 m, je zbit vedno,
  med 1,0 in 1,3 m pa približno vsak četrti (izbira s semenom, odvisnim samo od mesta elementa). Zbit je, ko ga avto doseže (2,3 m pred sredino avta),
  naslednjih 4,8 m poti je v zraku (nagnjen, rahlo dvignjen), nato leži. Elementi pred avtom stojijo.
- **Kje se vidi**: slike 3, 9 in 11 (stebriček v zraku ob avtu) ter 5 in 9 (ležeč stebriček za avtom); v igranju `t030`, `t045`, `t060`, `t135`, `t150`, `t156`
  (ležeči ob avtu ali za njim) ter `t083` in `t090` (v zraku).
- **Cena**: ena zlita mreža za vse elemente, **+1 klic risanja in okoli +16 tisoč trikotnikov** na sliko (slika 9: 32 / 332 132 → 33 / 348 480).
- To je samo koncept v slikah: trkov v maketi ni, koda igre ni spremenjena.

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

Izmerjeno (`renderer.info`, 1600 × 900): klici risanja / trikotniki; v oklepaju stanje pred poglavjem »Bolj kot v resnici«

| Slika | Klici | Trikotniki | Slika | Klici | Trikotniki |
|---|---|---|---|---|---|
| 01 | 158 (337) | 698 748 (465 237) | 10 | 50 (47) | 451 214 (350 812) |
| 02 | 186 (468) | 660 090 (479 570) | 11 | 39 (36) | 449 940 (349 538) |
| 03 | 196 (810) | 765 156 (596 575) | 12 | 70 (77) | 517 250 (407 854) |
| 04 | 143 (333) | 611 746 (448 134) | 13 | 122 (146) | 649 818 (513 976) |
| 05 | 141 (287) | 573 863 (433 973) | 14 | 140 (162) | 662 141 (521 196) |
| 06 | 124 (253) | 536 173 (425 473) | 15 | 136 (146) | 683 555 (544 226) |
| 07 | 76 (87) | 471 689 (358 104) | 16 | 110 (132) | 591 128 (469 484) |
| 08 | 56 (55) | 449 492 (349 094) | 17 | 75 (84) | 525 425 (415 687) |
| 09 | 36 (33) | 448 882 (348 480) |  | |  |

Vseh 17 slik je zdaj pod ~300 klici (36–196) in pod ~900 tisoč trikotniki (449–765 tisoč). Klici so padli, ker so parkirana vozila zlita po materialih
(glej »Bolj kot v resnici«); trikotnikov je za 100–235 tisoč več (drevesa z debli, vejami in šopi listja, gradniki iz prog, šopi trave).
Slike 8–11 imajo 1–3 klice več kot prej (mreži rastlinja in prevlek tal).
Slike igranja (`?t=`): 40–221 klicev in 450–733 tisoč trikotnikov (prej 37–626 in 350–529 tisoč); največ `t011` (221 / 733 012).

## Bolj kot v resnici (`realizem.js`, `predmeti.js`)

Po želji uporabnika je grafika bolj podobna resničnemu svetu in podrobnejša; iz **vsake nezamrznjene proge igre (69)** je vzet vsaj en gradnik.
Kamera, poti, časovnica, besedila misij in elementi, ki jih avto zbije, so nespremenjeni, zato so slike primerljive s prejšnjimi.
Primerjave (levo prej, desno potem): `slike/prej-potem/parkirisce.jpg` (slika 5), `dirkalisce.jpg` (slika 9), `mesto.jpg` (slika 14).

- **Svetloba in ozračje**: toplo, nižje sonce z mehkimi sencami, močnejša svetloba neba (svetlejše sence), rahla meglica v daljavi.
  Privzeti videz je **B, brez filmske preslikave tonov** (kot igra): barve avtov, robnikov, stebričkov in oznak so enako žive kot prej.
  Stikalo `&videz=a|b|c`: **a** = filmska preslikava z osvetlitvijo 0,92 (prva izvedba; bleda in v mestu temna), **b** = privzeto,
  **c** = filmska preslikava z višjo osvetlitvijo (1,10), belo točko na 1 ter popravkom kontrasta, senc in nasičenosti.
  Primerjava vseh treh s sliko »prej« (slike 5, 9, 14): `slike/prej-potem/videz.jpg`. Izmerjeno na istih pikah kot »prej«
  (nasičenost / svetlost HSV, 800×450): avto igralca na sliki 5 prej 0,68 / 0,94, A 0,56 / 0,79, B 0,68 / 0,95, C 0,66 / 0,97;
  rdeči robniki (slika 9) prej 0,75 / 0,96, A 0,67 / 0,82, B 0,75 / 0,94, C 0,77 / 0,95; oranžni stebrički (slika 5) prej 0,83 / 0,93,
  A 0,72 / 0,79, B 0,82 / 0,96, C 0,87 / 0,98; asfalt parkirišča prej 0,43, A 0,43, B 0,44, C 0,47; povprečna svetlost slike 14 brez HUD
  prej 0,487, A 0,392, B 0,488, C 0,476. B je pri avtu, robnikih in stebričkih najbližje »prej« in mesto ni temnejše, zato je privzet.
  Zaradi svetlosti mesta so opečne in kamnite fasade ter krošnje dreves nekoliko svetlejše kot v prvi izvedbi (v vseh treh videzih).
- **Površine**: asfalt z zrnom, zaplatami, razpokami in madeži, obrabljene črte, pesek in prah ob robnikih; trava s suhimi zaplatami, košenimi pasovi
  in odtenki; tlak, beton in makadam z vidnim vzorcem namesto ene barve.
- **Rastlinje**: šest drevesnih vrst z debli, vejami in šopi listja (listavec, breza, smreka, nizko senčno drevo, dežnikasti bor, oljka), žive meje,
  grmi, šopi trave ob robovih (978), cvetje, trs in resa.
- **Stavbe**: omet z zrnom, opeka in kamen na fasadah, kamnit podstavek, strešniki, stekla z odsevom neba, zavesami ali senčili, lesena polkna,
  antene ob dimnikih; brez napisov.
- **Oprema**: klopi z naslonom, čakalnica brez reklam, stojala za kolesa, korita, verige med stebrički, ograje s cvetličnimi koriti; ob stezi sodniška
  mesta, lovilne ograje, prepusti, servisna pot, gasilna mesta.
- **Parkirana vozila** (`maketa.js`): vozila, ki stojijo (parkirišče in ob ulicah mesta), so po materialih zlita v skupne mreže po poljih 16 m; videz je enak
  (primerjava z `&nezdruzi` na sliki 3: vidne razlike ni), klici risanja na sliki 3 so padli z 810 na 196. Igralec, tekmeci, promet in cestni vlak ostanejo ločeni.

Gradniki niso prepisani iz kode igre: graditelji prog (`js/world-<id>.js`) potrebujejo podatke proge in terena, zato so v maketi narejeni na novo,
po videzu izvirnika in v slogu makete (zlite mreže, skupni materiali, risane teksture). Koda igre ni spremenjena.

### Kaj je vzeto iz katere proge

| Proga | Vzeto | Kje v maketi |
|---|---|---|
| Aguascalientes, Mehika | palični stolp z reflektorji | ob stezi (2) |
| Bâlea, Romunija | koča s podstavkom iz suhega zidu, lesom in skodlami | polje jugozahodno od parkirišča |
| Batangas, Filipini | nizko senčno drevo s ploščato krošnjo | drevesa okoli parkirišča in steze |
| Bathurst, Avstralija | suhe zaplate v travi | vsa trava |
| Biķernieki, Latvija | zaplate in razpoke v asfaltu | parkirišče, steza, ulice |
| Buriram, Tajska | senčnik brez napisa in stol | sodniška mesta ob stezi (3) |
| Canaries, Sveta Lucija | nadstrešek iz valovite pločevine | ploščad pred stavbo |
| Los Caracoles, Čile | rdeče-bele črtaste table | zunanja stran ostrih ovinkov steze (3) |
| Chamarel, Mavricij | pas visokega trsa | dva pasova ob stezi |
| Chapman's Peak, Južna Afrika | nizki kamniti mejniki | ob stezi (7) |
| Cusco, Peru | podstavek iz velikih kamnitih blokov | podstavki stavb |
| El Jem, Tunizija | oljka | drevesa v mestu |
| Ella, Šrilanka | vratarnica s štirikapno opečno streho | ob vratih parkirišča |
| Envalira, Andora | visoke palice z barvnim vrhom | ob stezi (6) |
| Ghoufi, Alžirija | skalna polica v plasteh | polje zahodno od parkirišča |
| Giza, Egipt | nanosi peska ob robnikih | parkirišče (21) in ulice (57) |
| Gudauri, Gruzija | beli smerniki z odsevniki | ob izvozu s steze (10) |
| Hakone, Japonska | zapora na kozah in drog s stožci | ob stezi (2) |
| Harju, Finska | opečne fasade | stavbe v mestu |
| Hiva, Uzbekistan | dvobarvni vzorčasti pas tlaka | ploščad pred stavbo |
| Isalo, Madagaskar | balvani | ob stezi (9) |
| Isuna, Butan | pokončne zastave brez napisa | ob stezi (2) |
| Izoard, Francija | macesnov kažipot brez napisa, klop, leseno stojalo za kolesa | polje jugozahodno od parkirišča |
| Kågeröd, Švedska | breza | drevesa okoli parkirišča, steze in v mestu |
| Kanaba, Uganda | shojena steza | polje jugozahodno od parkirišča |
| Katu-Jaryk, Rusija | odtenki trave | vsa trava |
| Kildare, Irska | divja živa meja | zunaj zahodne ograje parkirišča |
| Killar, Indija | travniško cvetje | polje jugozahodno od parkirišča |
| Koli, Finska | leseni drogovi z žicami in transformatorjem | polje zahodno od parkirišča (7) |
| Koror, Palau | meglica na obzorju | vse slike |
| Kotor, Črna gora | rdeče opečne strehe na kamnitih hišah | stavbe v mestu |
| Krásna Hôrka, Slovaška | pokrita miza s klopema | polje jugozahodno od parkirišča |
| Livorno, Italija | kamnit zid s pokrovno ploščo | ob stezi (7 odsekov) |
| Llogara, Albanija | dežnikasti bor | drevesa okoli parkirišča, steze in v mestu |
| Lombok, Indonezija | šopi trave ob robovih | robovi steze, brežin in parkirišča |
| Luanda, Angola | platneno senčilo | nad klopjo na ploščadi |
| Lusail, Katar | betonski zid z lovilno ograjo | ob stezi (9 odsekov) |
| Mã Pí Lèng, Vietnam | betonska korita (odtis opaža) | ploščad pred stavbo (3) |
| Medeu, Kazahstan | klopi z naslonom in ročaji | mesto in ploščad pred stavbo |
| Mombasa, Kenija | košeni pasovi trate | trata ob stavbi južno od parkirišča |
| Montréal, Kanada | betonski zid z vrsto pnevmatik | ob stezi (21 odsekov) |
| Ngorongoro, Tanzanija | belo pobarvani robni kamni | ob stezi (19) |
| Nürburg, Nemčija | trojna jeklena ograja z gostimi stebri | ob stezi (14 odsekov) |
| Pembrey, Wales | rumeno cvetoči grmi | ob stezi (10) |
| Pikes Peak, ZDA | smreka | drevesa okoli parkirišča in steze |
| Pikes Peak (makadam), ZDA | prašni grmi in prah na tleh | ob stezi (8) |
| Portobelo, Panama | lesena polkna | okna stavb v mestu |
| Porto Moniz, Portugalska | betonske stopnice | ob terasi na jugozahodnem polju |
| Quezaltepeque, Salvador | veriga med nizkimi stebrički | konca ploščadi pred stavbo |
| Rio do Rastro, Brazilija | bližnja meglica | vse slike |
| Štajerska, Avstrija | zrno prodnikov na makadamu | izletni pasovi in makadam |
| Termas de Río Hondo, Argentina | pas gole zemlje ob robu | ob stezi |
| Sa Calobra, Španija | suhi zid | polje zahodno od parkirišča |
| Sakhir, Bahrajn | asfaltni dovoz z belima robnima črtama | do sodniških mest ob stezi |
| Santo Antão, Zelenortski otoki | mulda iz kock | rob parkirišča ob ploščadi |
| Savusavu, Fidži | rdeče cvetoči grmi | korita na ploščadi |
| Seul, Južna Koreja | steklena čakalnica brez reklam; ograje s cvetličnimi koriti | ploščad pred stavbo; pločniki v mestu (11) |
| Sepang, Malezija | prostostoječ nadstrešek | ob stezi (2) |
| Silkeborg, Danska | pesek in resa | polje jugozahodno od parkirišča |
| Sosnová, Češka | prepust s cevjo, čelnim zidom in jarkom | ob stezi (3) |
| Spa, Belgija | gasilno mesto (prazna tabla, gasilnika, zaboj s peskom) | ob stezi (3) |
| Tapini, Papua Nova Gvineja | kolovoz z dvema kolesnicama | polje jugozahodno od parkirišča |
| Tatev, Armenija | nizki betonski parapeti z rdeče-belimi bloki | ob stezi (8) |
| Tianmen, Kitajska | vrsta prenosnih ograj | ob stezi (2) |
| Trebević, Bosna in Hercegovina | razgledišče z ograjo in skalo | polje jugozahodno od parkirišča |
| Tuzla, Turčija | dvignjeno sodniško mesto z ograjo in oranžno ploščo | ob stezi (3) |
| Ujarrás, Kostarika | terasa iz žgane gline z nizkim zidom | polje jugozahodno od parkirišča |
| Vaoala, Samoa | strižene žive meje | mesto in ploščad pred stavbo |
| Zandvoort, Nizozemska | loki za kolesa | ploščad pred stavbo (7) |

Zamrznjene proge (`test: true`, `pending: true`; 47) niso bile pregledane in iz njih ni vzeto nič.
Številke v oklepajih vrne `window.__pred`. Imena prog so samo zemljepisna; na slikah jih ni.

## Igranje: slika vsakih 15 sekund in ključni trenutki

`index.html?t=SEKUNDE` (ali `?t=konec`) postavi sceno v trenutek ene izračunane vožnje skozi vseh 8 misij; `?slika=N` deluje kot prej.
V `slike/igranje/` je **18 ločenih slik** `tNNN.webp` (NNN = čas v sekundah): 12 slik mreže na 15 s (`t000` … `t150` in zadnja `t163`, zaslon z izidom)
in 6 dodatnih ključnih trenutkov med njimi (nobeni dve sliki nista bližje kot 4 s). `pregled.jpg` kaže vse po vrsti s časi (dodatne so označene oranžno).
**Cela šola traja 2:43 (163 s)**: okoli 49 s parkirišče (misije 1–5), 20 s zavita steza, 36 s dirka naprej in 58 s misija 8 z ulično dirko.
`window.__info.trajanje` vrne dolžino v sekundah, `window.__info.casi` začetke misij, poti in čase obeh dirk.

| Slika | Čas | Misija | Vrsta | Kaj kaže |
|---|---|---|---|---|
| `t000.webp` | 0:00 | 1 | mreža 15 s | začetek v kotu parkirišča, puščice na tleh, števec stebričkov 0 |
| `t011.webp` | 0:11 | 2 | ključni trenutek | tik po krogu 1: ta je ugasnil (bled siv obris za avtom), sveti krog 2 |
| `t015.webp` | 0:15 | 2 | mreža 15 s | 3 m pred krogom 2, stebrički v zavoju stojijo |
| `t030.webp` | 0:30 | 3 | mreža 15 s | krog 3 sveti 7 m pred avtom, zbit stebriček leži desno za avtom |
| `t045.webp` | 0:45 | 4 | mreža 15 s | avto pelje skozi krog 4, spredaj vrata dirkališča, desno zbita stebrička |
| `t060.webp` | 1:00 | 6 | mreža 15 s | zavita steza, 60 km/h, zbit stebriček desno ob avtu |
| `t071.webp` | 1:11 | 7 | ključni trenutek | rdeče luči in odštevanje pred dirko naprej, sotekmovalec na sosednjem mestu |
| `t075.webp` | 1:15 | 7 | mreža 15 s | sekundo po štartu dirke naprej, avta drug ob drugem |
| `t083.webp` | 1:23 | 7 | ključni trenutek | **stebriček leti ob desnem prednjem vogalu avta**, eden že leži; sotekmovalec tik ob igralcu |
| `t090.webp` | 1:30 | 7 | mreža 15 s | izhod iz dolgega levega ovinka, stebriček v zraku med avtoma |
| `t105.webp` | 1:45 | 7 | mreža 15 s | ciljna črta dirke naprej pod portalom »CILJ · 500 m« (cilj ob 1:45,15) |
| `t120.webp` | 2:00 | 8 | mreža 15 s | po ulici do zadnjega štartnega mesta, tekmovalci že stojijo |
| `t125.webp` | 2:05 | 8 | ključni trenutek | štartna mesta ulične dirke: rdeče luči in odštevanje, igralec zadnji |
| `t135.webp` | 2:15 | 8 | mreža 15 s | ulična dirka pred križiščem J1, zbit stebriček leži za avtom |
| `t143.webp` | 2:23 | 8 | ključni trenutek | sredi zavoja levo v križišču J2 |
| `t150.webp` | 2:30 | 8 | mreža 15 s | ob tekmovalcu pred križiščem J3, zbit stebriček za avtom |
| `t156.webp` | 2:36 | 8 | ključni trenutek | 18 m pred ciljnim portalom ulične dirke, zbit stebriček ob avtu |
| `t163.webp` | 2:43 | konec | mreža (izid) | zaslon »Šola opravljena«: čas, prednost, misije 8/8, stebrički 33 |

**Krogi lokacij brez ustavljanja**: avto se v krogih 1–5 ne ustavi in ne čaka. Sveti vedno samo **en** krog (naslednji cilj); ko avto zapelje skozenj,
krog ugasne (ostane bled siv obris) in zasveti naslednji, krogi naprej še niso prižgani. Vrstica misij v HUD se premakne hkrati.

| Misija | Začetek | Trajanje | Pot | Povprečno |
|---|---|---|---|---|
| 1 do prvega kroga | 0:00,00 | 10,16 s (z 2 s uvoda) | 50 m | 18 km/h |
| 2 v koridor med stožci | 0:10,16 | 5,23 s | 31 m | 21 km/h |
| 3 okoli avtomobilov v krogu | 0:15,39 | 15,66 s | 108 m | 25 km/h |
| 4 še en krog | 0:31,05 | 14,01 s | 94 m | 24 km/h |
| 5 med slamo do vrat | 0:45,06 | 4,13 s | 40 m | 35 km/h |
| 6 zavita steza | 0:49,19 | 19,74 s | 294 m | 54 km/h |
| 7 dirka naprej | 1:08,93 | 36,22 s (5 s uvoda in luči, dirka 31,23 s) | 506 m | dirka 58 km/h |
| 8 izvoz v mesto in ulična dirka | 1:45,15 | 57,85 s (dirka 29,44 s, 6 s izida) | 632 m do cilja | dirka 61 km/h |

Potek misije 8: iztek do črte STOP (3,7 s), 3 s stoji, 10,3 s do zadnjega štartnega mesta, 2 s uvoda, 3 s luči (štart ob 2:07), cilj ob 2:36,6.
Dirka naprej: zmaga za 0,39 s pred sotekmovalcem (50–89 km/h). Ulična dirka: s 5. štartnega mesta do zmage za 0,14 s
(tekmovalci 29,59 s, 30,91 s, 32,11 s in 33,35 s), v križiščih 42–44 km/h, na ulicah do 114 km/h.

Predpostavke (profil hitrosti, izračunan po vzorčeni poti; ukrivljenost iz spremembe smeri):

- Parkirišče: 20–35 km/h po ukrivljenosti (bočni pospešek 2,5 m/s²), pospešek 2 m/s², zaviranje 3 m/s²; skozi kroge lokacij 1–5 se pelje brez ustavljanja
  (obvestilo »Lokacija N dosežena« je vidno 3,5 s). Zbiti stebrički avta ne upočasnijo.
- Zavita steza (misija 6): 60–85 km/h po ukrivljenosti (7 m/s²), pospešek 3, zaviranje 5 m/s²; na koncu ustavi na štartnem mestu.
- Dirki: 2 s uvoda in 3 s rdečih luči; pospešek 4,5 m/s², zaviranje 8 m/s², v ovinku v ≤ √(9,5 m/s² · R), največ 150 km/h (ni dosežena, ker ravnin ni);
  po cilju brez plina, z zaviranjem do ustavitve. Tekmeci imajo nekoliko šibkejše profile (pospešek 3,3–4,3 m/s², bočno 7,6–9,2 m/s²) in reakcijo 0,1–0,25 s.
- Mesto zunaj dirke: 18–40 km/h (3 m/s² bočno). V ulični dirki tekmeci držijo svoj pas, igralec menja pas (nasprotni pas, levi in desni dirkalni pas) samo, ko je sosednji pas prost;
  promet nasproti vozi 43 km/h in je razporejen tako, da v nobenem trenutku ni v avtu ali tik pred njim.

Maketa nima logike vožnje: časi niso izmerjeni v igri, temveč izračunani iz resničnih dolžin poti makete in zgornjega profila.
V pravi igri bo trajanje odvisno od igralca (napake, ponovitve misij, branje navodil), zato je 2:43 spodnja meja za tekočo vožnjo brez napak.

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
  Parkirana vozila so zlita po materialih in poljih 16 m (samo v maketi; `&nezdruzi` jih pusti ločena), zato so vse slike pod ~300 klici; trikotnikov je največ 765 tisoč (slika 3).
  V igri bi tako združevanje veljalo samo za vozila, ki se ne premikajo in jih trk ne zadene.
- Koridor je širok povsod enako (10 m); pri vratih dirkališča (odprtina 13 m) koridorja ni. Koridor iz stožcev je samo na parkirišču; na stezi in ulicah so le elementi, ki jih avto zbije.
- Vlačilec cestnega vlaka je v igri črn; v maketi je prebarvan v svetlo barvo (samo v `maketa.js`).
- HUD (misija X/8, navodilo, zemljevid s piko, hitrost, števec stebričkov, vrstica dirke) je maketa v DOM, ne HUD igre; vožnje, trkov in logike misij ni.
- Zbiti stebrički so postavljeni po pravilu iz lege avta (brez fizike): let in lega na tleh sta izračunana, ne simulirana; v dirkah spodnja vrstica HUD prekrije del asfalta tik za avtom.
- Gradniki »iz prog« so narejeni na novo po videzu izvirnika (graditelji igre potrebujejo podatke proge); podobnost je v obliki in barvah, ne v kodi.
  Od gradnika Termas de Río Hondo je postavljen samo eden od dveh načrtovanih pasov gole zemlje.
- Meglica, vzorci materialov in videza `&videz=a` in `&videz=c` (filmska preslikava tonov) so samo v maketi (igra jih nima). Trava in krošnje so namenoma manj nasičene kot prej (trava na sliki 9: nasičenost 0,41 namesto 0,53).
  Nebo se s kamere za avtom (naklon 0,63 rad) ne vidi, zato ga slike ne kažejo.
- Trikotnikov je za 100–235 tisoč na sliko več kot prej; slike 8–11 imajo 1–3 klice risanja več.
- Brez logotipov, znamk, podjetij, lokalov, reklam in imen resničnih oseb; napisi so le splošni (»STOP«, »P«, hišne številke, napisi na portalih, znaki brez besedila). Parkirišče in mesto sta izmišljena (brez zemljevidov in satelitskih posnetkov).
