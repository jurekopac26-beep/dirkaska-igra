# Koli, Finska (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `koli` (`js/tracks/koli.js`, svet `js/world-koli.js` na podatkovnem graditelju `js/world-gore.js`)

Koli (Finska): od vasi Koli po cesti 504 (Merilänrannantie), nato cesta Ylä-Kolintie (5040) v narodnem parku Koli nad jezerom Pielinen, od križišča s cesto 504 pod Kolijem mimo polj Suopelta in skozi gozd do vasi Ylä-Koli pod vrhom. Nova finska proga za 1.0 (`docs/proge-po-drzavah.md`, »Finska: Koli«), ki nadomesti Harju: ta dobi `test: true`, ko je Koli na `main`. Proga 17 sklopa kratkih prog (`docs/gorske-proge.md`).

- **Pot**: 3,93 km med štartom in ciljem (prej 3,23 km, pred tem 1,97 km; 9. 12. 2026 najprej po vsej cesti 5040 navzdol do križišča s cesto 504, nato po odločitvi `koli-podaljsava` (možnost 2) še ~0,7 km po cesti 504 skozi vas Koli: dva prehoda za pešce, prehod čez smučino, tabla z zemljevidom vasi, vse po OSM), od 131 do 308 m (vzpon ~177 m, najbolj strmo 11 %), pet ovinkov (prvi levo na križišču s cesto 5040, 480 m za štartom), od tega dve lasnici (Serpentina 1 in 2) in še ena ostra pred njima; spodnji del ob poljih in postajah avtobusa v Suopeltu (OSM), čez potok Myllypuro; štart 188 m za črto (22 avtov), izteki 102 m za ciljem. Vozi se po desni.
- **Sever v snegu**: svet je zasnežen v vsakem letnem času (`snow: 'all'` v `World.gore`), zgrnjen sneg ob cesti, cesta brez črt (zbit sneg na splužen asfalt), gozd smrek in borov, smučarji in žičnice nad vasjo. Fizika vožnje sledi izbranemu letnemu času igre (zima po izbiri); privzeta zima za severne proge je tema »Zima na severu« (`docs/vrsta.md`).
- **Tykky**: na smrekah na vrhu Kolija pozimi obleži debela plast snega in ivja (fin. *tykky*), po kateri je hrib znan; snežna odeja tu leži približno od novembra do aprila (Finski meteorološki inštitut, statistika snežne odeje). `js/world-sneg.js` pobeli krošnje smrek in borov skoraj do tal, debla ostanejo temna (svet Kolija je v igri zasnežen v vsakem letnem času, zato tudi tykky). Prej/potem s kamere za avtom: `docs/proge/sneg-koli.webp`.
- **Načrt in proga**: navodilo seje je reklo »krog/ovalna«, opis v `docs/proge-po-drzavah.md` pa 2 km vzpona po Ylä-Kolintie; proga sledi opisu (cesta je odprta, kroga tam ni).

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici). Dirka: 21 tekmecev, v meniju *Opponents* od 0 do največ 21 (za ciljem je le ~105 m ceste do lasnice v Ylä-Koliju, večje polje bi parkiralo avto na avto; `maxRivals`).
- **Podatki**: sredinska črta, stranske ceste, stavbe, žičnice, smučarske proge, voda in parkirišča iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`).
- **Približki**: drevesa, skale, gledalci, smučarji in živali so razporejeni po rabi tal in naklonu, ne po resničnih legah; stavbe in žičnice so poenostavljene, table generične, brez imen podjetij in hotelov (samo zemljepisna imena: Koli, Ylä-Koli, Pielinen).
- **Dan dirke**: zaprta cesta, policija, reševalci, redarji in malo gledalcev (`js/world-koli-dan.js`, možnosti A/B/C, privzeto C): `docs/proge/koli-dan-dirke.md`.
- **Meni**: maketa `assets/tracks/koli.webp` in `-rain.webp` (`maketa-menija/orodja/proge_igra.json`), posnetek lasnic `assets/maps/corner-koli.webm` (`tools/menu-corners.json`).
- **Test**: `node tests/koli.test.js` (`tests/lib/gore.js`, dolžina 3,8–4,1 km, svet v snegu).

- **Medalje** (9. 12. 2026, `node tools/nova-proga.mjs koli --medalje`): zlata 90 s (prej 75 s in 53 s), dež 106 s, zima 103 s, sneg 126 s; avtopilot 89,1 s. Cilj ~1:30 po odločitvi `koli-podaljsava` (`docs/vprasanja.md`), PR #1683.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js koli`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,5 m od roba): izletna cona je.

## Podaljšava: slike prej in potem (22. 12. 2026)

Prej je `main` (2 km), potem veja `podaljsava/koli` (3,93 km); isti kraj na cesti, kamera za avtom, `tools/shot.mjs`. Razdalje so od novega štarta.

| Kraj | Prej | Potem |
|---|---|---|
| 1975 m (stari štart) | ![prej](../slike/koli/podaljsava-pred-1975m.webp) | ![potem](../slike/koli/podaljsava-po-1975m.webp) |
| 2570 m | ![prej](../slike/koli/podaljsava-pred-2570m.webp) | ![potem](../slike/koli/podaljsava-po-2570m.webp) |
| 3370 m | ![prej](../slike/koli/podaljsava-pred-3370m.webp) | ![potem](../slike/koli/podaljsava-po-3370m.webp) |
| 100 m, Merilänrannantie | nov del | ![potem](../slike/koli/podaljsava-po-100m.webp) |
| 490 m, zavoj na Ylä-Kolintie | nov del | ![potem](../slike/koli/podaljsava-po-490m.webp) |
| 1000 m | nov del | ![potem](../slike/koli/podaljsava-po-1000m.webp) |
| 1590 m, Suopelto | nov del | ![potem](../slike/koli/podaljsava-po-1590m.webp) |

## Po odgovorih uporabnika: gozd, rob, pas (23. 12. 2026)

Izbire (stran Odločitve, 23. 12.): **gozd 2** (gostejši, po odsekih različno visok, pas dreves ob cesti), **krpe 3** (brez krp, čist bel rob), **pas 2** (mlade smreke, grmi in skale pod snegom). Zima ostane. Vse v `js/world-koli.js`; os, širina, pregrade, trki in vožnja so enaki.

- **Gozd 2**: tik za pregrado (1,4–11 m) je pas lastnih smrek (po pregledu 23. 12. tri ali štiri neenaka nadstropja povešenih vej, sneg prelit v iglice z barvami oglišč; ~150–235 oglišč na drevo namesto ~700), ki ga po odsekih 200 m vodi tabela `SEC`: delež krošenj v pasu 60 m (ESA WorldCover 2021) in razlika med virom in igro na robu, levo in desno posebej. Višina po odsekih 7–17 m (sidri: 7 m vas in polja, 17 m odsek 2600–2800 m; vmes približek po deležu krošenj). V poskusu z gostejšim gozdom graditelja (`forest 0,62`) je bilo 962 tisoč oglišč, zato gozd graditelja ostane (`forest 0,4`) in je gostejši samo pas ob cesti (`BELT 0,7`). Dreves v pasu: števec `out.koli.pasDreves`. Brez trka (stojijo za pregrado).
- **Krpe 3**: rob riše osnovni `goreRob` pod lastnim imenom videza (`koliCist`, enak videz kot `koli`), zato odpadejo rjave in sive krpe med asfaltom in pregrado ter kamni in smrečice daljnega pasu iz `js/world-chase-bt52.js` (skupna koda ni spremenjena). Rob je čist bel.
- **Pas 2**: na zunanjem delu snežnega pasu med asfaltom in pregrado (od 2,6 m od roba asfalta do 0,5 m pred pregrado, gosteje ob pregradi) so mlade smreke, grmi pod snegom in skale s snežno kapo, brez trka; izpuščeno na asfaltu, pri stranskih cestah, parkiriščih, stavbah in vodi. Števec `out.koli.pas`.
- **Popravki po OSM**: breze (prej samo do ~1800 m) zdaj do ~3090 m; skale na golem kvarcitu in klif (`natural=bare_rock`, `natural=cliff`) so lahko od 2–3 m za pregrado (prej 8–10 m; po OSM se klif začne ~6 m od asfalta). Prehod čez progo (`OSM.zebra`) je v tej datoteki že na [913.2, 2272.3].

**Meritev** (`PERF_ONLY=koli node tests/browser/perf.test.mjs`, kamera za avtom, cel krog):

| | Klici risanja (povp. / največ) | Oglišča (povp. / največ) | JS na sličico |
|---|---|---|---|
| Prej (#1683) | 168 / 287 | 613 tisoč / 798 tisoč | 1,38 ms |
| Potem | 157 / 278 | 610 tisoč / 797 tisoč | 1,39 ms |

Meja je 300 klicev in 900 tisoč oglišč; v #2263 (`daa59955`) je največ 837 tisoč oglišč in 248 klicev (`perf`; `tools/obremenitev.mjs`: 840 tisoč in 269), rezerva ~60 tisoč oglišč. **Golden `perf` potrebuje novo vrednost**: referenca za Koli je največ 708 tisoč oglišč in 272 klicev, meja testa zato 799 tisoč (× 1,1 + 20 tisoč) in 304, in test `perf` javi prekoračitev pri ogliščih; prej je bila referenca 698, meja 788 tisoč (#1683: 798 tisoč). Golden datoteke osveži Združevanje.

| Kraj | Prej | Potem |
|---|---|---|
| 100 m, Merilänrannantie | ![prej](../slike/koli/odgovori-pred-100m.webp) | ![potem](../slike/koli/odgovori-po-100m.webp) |
| 1400 m | ![prej](../slike/koli/odgovori-pred-1400m.webp) | ![potem](../slike/koli/odgovori-po-1400m.webp) |
| 2730 m | ![prej](../slike/koli/odgovori-pred-2730m.webp) | ![potem](../slike/koli/odgovori-po-2730m.webp) |
| 3700 m, lasnica | ![prej](../slike/koli/odgovori-pred-3700m.webp) | ![potem](../slike/koli/odgovori-po-3700m.webp) |

Pri 3700 m je na sliki »potem« vidna oranžna mreža za gledalce iz dneva dirke (`js/world-koli-dan.js`): prej jo je na tem mestu izrinila naključna skala, zdaj je mesto prosto.

## Po pregledu 7978189186 (23. 12. 2026)

- **Smreke pasu niso več progaste**: prej bel stožec nad zelenim na vsakem nadstropju (ostri zeleno-beli obroči). Zdaj je nadstropje eno krilo od konic vej čez ramo do vrha v nadstropju nad njim, sneg je prelit v iglice z barvami oglišč (temne konice, belo od rame navzgor, tu in tam konica pod snegom), nadstropja so neenaka po koraku, širini, zasuku in nagibu. Normale sledijo profilu (brez vzorca sence). Primerjano s starimi drevesi graditelja pri 100, 2730 in 3700 m.
- **Velika smreka v lasnici (3700 m)**: preverjeno po virih. Višina krošenj Meta/WRI ima med krakoma (x 897–912, z 2168–2232) pas dreves, visok 7–12 m; OSM ima tam `natural=wood`. Drevo torej ostane na mestu, ni pa v viru nobeno višje od 12 m: smreke pasu med krakoma so omejene na 12 m (prej do 17,2 m), zato drugi krak ni več zakrit.
- Sveže zlit `main`; vir višine krošenj vpisan v zasluge.

| Mesto | Prej (3654e6c) | Potem |
|---|---|---|
| 100 m | ![prej](../slike/koli/pregled-pred-100m.webp) | ![potem](../slike/koli/pregled-po-100m.webp) |
| 2730 m | ![prej](../slike/koli/pregled-pred-2730m.webp) | ![potem](../slike/koli/pregled-po-2730m.webp) |
| 3700 m, lasnica | ![prej](../slike/koli/pregled-pred-3700m.webp) | ![potem](../slike/koli/pregled-po-3700m.webp) |

**Ocena po drugem krogu ogleda: 4 od 5.** Pas se zdaj bere kot zasnežen smrekov gozd in se ujema s starimi drevesi; do 5 manjkajo po odsekih različen gozd za pasom, izpuščene stavbe in drobni predmeti s popisa (spodaj).

## Najdbi pregleda 7979019158 (23. 12. 2026)

- **Smreke pasu niso več bele in oglate** (`js/world-koli.js`, `beltSpruce`): nadstropje ima 7 ali 8 stranic namesto 5 ali 6, rob je enakomernejši, rama je zelena pod tankim ivjem (prej skoraj bela), konic pod snegom je manj. Primerjano s starejšimi drevesi pri 100 in 2730 m.
- **Sive zvezdaste lise ni več** (1400 in 2730 m): lisa ni bila del smrek, ampak trakovi sence ob vznožju, ki jih skupni `aoWorld` (`js/world.js`) nariše pod vsako pokončno ploskev. Mlade smreke pasu 2 in šopi obcestja imajo v Koli zdaj vznožje 0,9 m pod tlemi (lasten videz `koliCist`, izpeljan iz skupnega `koli`), zato trakov tam ni: 11.942 → 1.438 trakov. Skupna koda ni spremenjena.
- **Štiri smreke pri 3602–3618 m odstranjene**: stale so na robu spodnjega parkirišča (OSM `amenity=parking`, višina krošenj 0 m). Pas ne sadi več na parkirišča iz `def.pulls`; dreves pasu 663 → 659, drugje nobene spremembe.
- **Preverjeno, brez spremembe**: breze so v veji že razporejene po dolžini (po 500 m: 43, 29, 29, 33, 25, 36, nad 3000 m 5; skupaj 200); skale in stene 3448–3839 m že sledijo OSM (71 skal od 5 m za pregrado, 22 plošč klifa: D 3452–3484, 3572–3604, 3927–3951, L 3704–3740). Dodatnih virov ni.
- Trkalni rob, os, dolžina in fizika nespremenjeni. Risanje: največ 276 klicev in 805 tisoč oglišč (proračun 300 in 900 tisoč).

| Mesto | Prej (f8b1cd2) | Potem |
|---|---|---|
| 100 m | ![prej](../slike/koli/najdbi-pred-100m.webp) | ![potem](../slike/koli/najdbi-po-100m.webp) |
| 1400 m | ![prej](../slike/koli/najdbi-pred-1400m.webp) | ![potem](../slike/koli/najdbi-po-1400m.webp) |
| 2730 m | ![prej](../slike/koli/najdbi-pred-2730m.webp) | ![potem](../slike/koli/najdbi-po-2730m.webp) |
| 3610 m, parkirišče | ![prej](../slike/koli/najdbi-pred-3610m.webp) | ![potem](../slike/koli/najdbi-po-3610m.webp) |

**Ocena po tem krogu: 4 od 5** (nespremenjena); do 5 manjkajo izpuščene stavbe, po odsekih različen gozd za pasom in drobni predmeti s popisa.

**Ostanek popisa 7975439100 in 7975439404**: izpuščene stavbe OSM (336 L, 346 D, 358 L, 380 D, 486 D, 528 L, 536 D, 3208 D, spodnja postaja vzpenjače 3554 D, 3977 L): pogoj je v skupnem `js/world-gore.js` (vogal manj kot 1,5 m od pregrade ali na stranski cesti); rešitev bi bili resnični tlorisi namesto pravokotnikov, kar je sprememba skupne kode in odločitev o videzu, zato samo opisano. 46 krošenj sega čez pregrado (samo videz). Preliv sence ob vznožju v `js/world.js` (`aoTex`) je obrnjen (temen na zunanjem koncu traku namesto ob vznožju); to je skupna koda za vse proge in tu ni popravljeno.

**Neznano / približek**: sestava vrst (smreka, bor, breza) po odsekih ni v virih; višine med sidri so približek; mesta posameznih dreves so naključna po deležu krošenj, ne resnična; mesta svetilk (`lit=yes`) niso znana.

**Viri**: OpenStreetMap (ODbL), Copernicus GLO-30, ESA WorldCover 2021 (CC BY 4.0), višina krošenj Meta/WRI (CC BY 4.0; vpisana v `docs/zasluge/koli.md` in `README.md`, »Zasluge«).

**Odprto** (zunaj datotek proge ali brez podatkov):
- gostota in višina gozda graditelja **za** pasom ostaneta enotni za vso progo (`js/world-gore.js`, skupna koda): npr. 1000–1200 m desno je dreves preveč, 1200–1400 m so previsoka;
- krajevne table (408, 465, 527, 1276 m) in znaki pri prehodih: znake in robnike dela #1537 (`grafika/obcestje-b2`), da se ne podvaja; prehod na starem izhodišču [912.7, 586.0] je v `js/world-obcestje-b.js` (pravilno [913.2, 2272.3], 3566 m);
- drogovi in vod: glej »Druga faza« spodaj (drogovi narisani; transformatorji, vmesni drogovi in izpuščene stavbe so vprašanja);
- nova vrednost goldna `perf` za Koli (v #2263 največ 837 tisoč oglišč in 248 klicev; meja testa 799 tisoč in 304, proračun 900 tisoč in 300): vpiše Združevanje. Vzrok rasti od 805 na 837 tisoč ni raziskan.

## Druga faza: bližje resničnosti (23. 12. 2026)

Proga prevožena v pogledu za avtom na 40 mestih (0–3900 m, vsakih 100 m) in primerjana z OSM (prenos 23. 12. 2026) in višinami. Stavbe, steze, prehodi, postajališča, vlečnice in skale se ujemajo z zemljevidom; lukenj, lebdenja in dreves na cesti ni.

**Popravljeno** (samo `js/world-koli.js`):
- **Leseni drogovi nadzemnega voda** (`power=pole`, 8 kosov do 60 m od osi): 322 m L, 210 m L, pred štartom L, 1678 m D, 1676 m L, 1842 m D, 2312 m D, 2315 m D. Višina (9 m) in en kabel sta predpostavka, zemljevid ju ne da.
- **Žica** (`power=minor_line`) samo tam, kjer sta oba konca kartirana drogova blizu ceste: 210–322 m (ob levem robu), 1676–1678 m (**čez cesto, 8,0 m nad voziščem**, brez trka) in 2312–2315 m.
- Sedem smrek pasu, ki so stale v vodu med 210 in 322 m (vrhovi do 8 m nad žico), se ne nariše; drugim smrekam pasu oblika ostane (naključno zaporedje se ne premakne).

**Meritve** (ob drugi fazi): `js/tracks/koli.js` nespremenjen (krivulja, rob trka in fizika enaki; poznejša sprememba je pri tretji fazi); test Koli 14/14; `perf` Koli največ 276 klicev in 805 tisoč oglišč (prej 276 in 805 tisoč). Pari zdaj/potem (`tools/shot.mjs --pred e5ddf97`): 170 m 2,43 % (drog, grmički ob njem), 285 m 1,57 % (žica, smreke pod njo), 1655 m 0,25 %, 1805 m 0,04 %, 2275 m 0,04 %, 3000 m 0 %.

**Poskušeno in opuščeno**: poseka pod žico z izključitvijo gozda (premakne podrast graditelja in grmičke pasu po vsej progi, 1,2–12 % razlike daleč od voda). Morebitna drevesa graditelja pod žico pri 1677 m zato ostanejo (na sliki `vod-1655m.jpg` žice ne zakrivajo).

**Vprašanja** (slike na veji `slike/koli-faza-2`, mapa `slike/koli-faza-2/`):
1. **Izpuščene stavbe OSM** (336 L, 346 D, 358 L, 380 D, 486 D, 528 L, 536 D, 3208 D, 3977 L) in **spodnja postaja vzpenjače** (3554 D; tir je, stavbe ni): riše jih skupni `js/world-gore.js`. Slike `stavbe-345m.png`, `postaja-3545m.png`. Možnosti: a) pustiti; b) ločena naloga v skupnem graditelju. **Priporočilo: b**, najprej postaja vzpenjače (vidna s ceste).
2. **Vmesni drogovi in žica na dolgih razponih** (364 m pred štartom do 210 m, 173 m in 469 m med 1678 in 2312 m, 478 m do 2895 m): zemljevid ima vod, vmesnih drogov pa ne. Slike `vod-285m.jpg`, `vod-1655m.jpg`, `razpon-1805m.jpg`. Možnosti: a) samo kartirani drogovi (zdaj); b) vmesni drogovi na ~50 m po črti voda (domneva). **Priporočilo: a** (b ni po viru).
3. **Transformatorji** (`power=transformer`: 2895 m D 15,5 m od osi, 1247 m D 51 m): zemljevid ne da oblike. Slika `transformator-2885m.png`. Možnosti: a) brez; b) transformator na dveh drogovih pri 2895 m (običajna oblika, a domneva). **Priporočilo: a**, dokler ni vira za obliko.
4. **Konca zametov ob priključku pri 1900 m D**: bela klinasta bloka ob odcepu (skupna koda zametov). Slika `zamet-1900m.png`. Možnosti: a) pustiti; b) zaobljen konec v skupni kodi. **Priporočilo: b** kot ločena naloga. **Odgovor uporabnika 24. 12.: b**, na svoji veji.
5. **Znak »stop«** (`highway=stop`, 499 m D, 2,9 m od osi): znake dela #1537; samo vpisano, da se ne podvaja.

## Tretja faza: odgovori uporabnika (23. 12. 2026)

Odgovori na vprašanja druge faze: postaja vzpenjače **da**, vmesni drogovi **da** (domneva), transformator **da** (domneva), zaobljen konec zameta **da**.

- **Spodnja postaja vzpenjače** (3554 m D, `js/world-koli.js`, `hut`): majhna lesena stavba na tlorisu OSM (pet vogalov, ~19 m²), ravna streha s snegom, temen vhod pri tiru, okno proti cesti; tir zdaj teče do njene stene. Stoji **6 m više po tiru** kot na zemljevidu: na svojem mestu bi segala do 4 m čez pregrado igre. Vogali so zdaj 1,6–7,4 m za pregrado. Popravek k drugi fazi: »10 m od roba« ni držalo. Višina (3 m), streha, vhod in okno so **ocena**.
- **Vmesni drogovi in žica** (`midPoles`, `poles`): na dolgih razponih istega voda (364, 173, 469 in 478 m) 25 vmesnih drogov, enakomerno na ~50 m (47,8–57,6 m); skupaj 33 (prej 8). **Mesta vmesnih drogov so ocena**, zemljevid ima samo črto voda. Najnižja žica 7,0 m nad tlemi. En drog (blizu 1890 m) stoji ~0,65 m od roba stranske ceste. Razpon 210–322 m (114 m) ima oba konca kartirana in ostane brez vmesnega.
- **Transformator** (2895 m D, 8,4 m za pregrado, `trafo`): siv kotel na ploščadi med dvema lesenima drogovoma, trije izolatorji, brez tabel; lega je iz OSM, **oblika je ocena**. Okoli njega jasa s polmerom 13 m (ocena): brez nje ga je zakrivala krošnja bora.
- **Zaobljen konec zameta**: ob ustju stranske ceste se zamet na 9 m dvigne in razširi od tal. Skupni `js/world-gore.js` ima za to stikalo `bankRound`, privzeto izklopljeno; vklopljeno samo v Koli.
- Drevesa pod žico in na jasi se ne narišejo (78 dreves graditelja prek novega stikala `trees.omit`, 37 smrek in brez pasu); druga ostanejo na svojih mestih.

**Meritve** (ob tretji fazi): `js/tracks/koli.js` nespremenjen; zgoščenke roba levo in desno, osi in višin so pred in po enake (rob trka in vožnja enaka). `perf` Koli največ 276 klicev in 805 tisoč oglišč (enako kot prej). Test Koli 14/14, `npm run test:related` 31/31. Svet drugih šestih nezamrznjenih prog z istim graditeljem (Ujarrás, Cusco, Krásna Hôrka, Ghoufi, Isuna, Tapini) je enak referenci.

**Po tretji fazi, v #2263** (`ad725ae9`): v `js/tracks/koli.js` je ob stranski poti na 120 m prostor do ovire 2,5 m namesto 1,6 m (avto je pri zavijanju zadel vogal), zato je odprtina ustja desno drugačna v enem vzorcu; os, višina in rob levo in desno so na vseh 2114 vzorcih enaki. Na `daa59955`: test Koli 14/14, `tests/junctions.test.js` 104/104, `perf` največ 248 klicev in 837 tisoč oglišč (nad mejo testa 799 tisoč, pod proračunom 900 tisoč).

**Sprememba tal za zbite predmete**: ob koncih zametov sledijo novi obliki (`propFloor`), do 0,09 m nižje pred pregrado in do 0,9 m nižje za njo. To velja za predmete, ki jih avto zbije, ne za kolesa avtov.

**Potreben golden**: `world` za `koli` (geometrija in tla predmetov; od reference je odstopal že v drugi fazi). Osveži ga Združevanje.

**Slike** pred in po (100, 1805, 1890, 2892, 3535 m): veja `slike/koli-faza-3`, mapa `slike/koli-faza-3/`.

**Ni narejeno**: devet preostalih izpuščenih stavb OSM (336 L, 346 D, 358 L, 380 D, 486 D, 528 L, 536 D, 3208 D, 3977 L), ločena naloga; nadaljevanje voda od transformatorja čez cesto (255 m).

**Širina ceste (25. 12. 2026, odločitev uporabnika: vse ceste vsaj 9 m)**: cesta je široka 9 m, prej 7,2 m; sredinska črta je enaka, ograje ob razširjenih odsekih so ostale na svojem mestu, kjer je bilo prostora.

## Faza 3 (24. 12. 2026): manj oglišč, pregled vse proge

**Oglišča.** Test `perf` za Koli je padel (837 tisoč, meja testa 799 tisoč). Okolica je razdeljena v kose po 130 m, vsak se riše dvakrat (slika in senca), tudi če je v pogledu samo vogal. `splitDense` (`js/world-koli.js`) kose nad 15 tisoč oglišč razreže na štiri četrti po 65 m, `mergeSparse` združuje samo še kose pod 4 tisoč (prej 9). Trikotniki so isti, zunaj pogleda jih odpade več.

| `perf` (NIZKA, 6 mest) | prej | potem | meja testa |
|---|---|---|---|
| največ oglišč | 836–840 tisoč | 722 tisoč | 799 tisoč |
| povprečje oglišč | 611 tisoč | 516 tisoč | |
| največ klicev | 269 | 282 | 304 |

**Dokaz, da je drugo enako**: zgoščenke osi, širine, višin, robov trka in tal ob cesti (6, 12 in 20 m) so pred in po enake. Devet parov posnetkov (100, 450, 1250, 1900, 2350, 3150, 3500, 3600, 3850 m; štirje z grafiko NIZKA): razlika 0–0,04 % pikslov.

**Pregled**: vsa proga na ~50 m v obe smeri podnevi (79 in 78 posnetkov), devet mest v dežju in devet ponoči. Lebdenja, lukenj in predmetov na cesti ni. Zamet pri 940–950 m L je zaobljen konec ob priključku (namenoma).

**Slike**: obnovljenih 14 slik `dodelava*.webp` v `docs/slike/koli/` (manjkale so po združitvi).

**Vprašanja** (sliki sta v `docs/slike/koli/`):
1. **Zasnežene smreke (tykky)**: iz belega stebra štrli trda temno zelena kepa (npr. 3500, 3600 in 3850 m L). Slika [`faza3-smreke-a-b.webp`](../slike/koli/faza3-smreke-a-b.webp) (levo a, desno b). Možnosti: a) pustiti; b) ožje jedro, zelene ostane malo. **Priporočilo: b** (samo videz, oglišč enako). **Odgovor uporabnika 24. 12.: b, narejeno** (`tykky`: jedro 0,11 višine namesto 0,15; slika [`faza3-smreke-pred-po.webp`](../slike/koli/faza3-smreke-pred-po.webp), levo prej, desno potem).
2. **Nagubana strma brežina med krakoma ovinka** (3600–3640 m D, do ~8 m višine): rebrasto steno riše zunanji rob zameta zgornje ceste, ki pade naravnost do tal (`js/world-gore.js`, `vProf`). Slika [`faza3-brezina-3600m.webp`](../slike/koli/faza3-brezina-3600m.webp). Možnosti: a) pustiti; b) čez brežino položiti gladko zasneženo ploskev, samo narisano. **Priporočilo: b** kot ločena naloga. **Odgovor uporabnika 24. 12.: b, narejeno** (glej »Brežina«).

**Potreben golden**: `world` za `koli` (razrez kosov); osveži ga Združevanje. Devet izpuščenih stavb OSM ostaja ločena naloga.

**Testi**: test Koli 14/14, povezani lokalni 5/5, `perf` za Koli uspe. Kratki brskalniški krog za Koli: 8 od 11; `world` (golden za Koli), `smoke` (»next race dry« po dežju v meniju) in `perf` (`gneca-killar`, dim in prah) padejo enako na izhodišču `93a3ca5e` brez te spremembe.

**Testi po smrekah**: test Koli 14/14, razdelitev 24/24, `stamp --check` čist; kratki brskalniški krog za Koli 8 od 11, padejo `world`, `smoke` in `perf`, torej isti trije testi kot na izhodišču; ali padejo z istimi preverjanji, v tem krogu ni izpisano.

### Brežina med krakoma zadnjega ovinka (24. 12.)

Nad rebrasto steno (zgornji krak 3696–3800 m, videti s spodnjega 3600–3690 m) leži gladka zasnežena ploskev (`snowFace` v `js/world-koli.js`): od vrha zameta zgornje ceste do tal ali do zameta spodnje ceste, konca se potopita v tla. Samo narisana, 936 trikotnikov; trk, tla in avti je ne poznajo. Smreke na njej stojijo na snegu, skale ostanejo v tleh pod njo. Slika [`faza3-brezina-pred-po.webp`](../slike/koli/faza3-brezina-pred-po.webp) (3600, 3625 in 3650 m; levo prej, desno potem).

**Dokaz, da je drugo enako**: zgoščenke osi, širin, višin, robov trka in tal so pred in po enake. Ploskev se začne 0,8 m za robom trka zgornje ceste in ostane najmanj 1,6 m za robom spodnje.

**Testi**: test Koli 14/14, razdelitev 24/24, `stamp --check` čist; `perf` za Koli uspe (največ 720 tisoč oglišč in 260 klicev; meja 799 in 304). Kratki brskalniški krog 8 od 11; padejo ista preverjanja kot na izhodišču `93a3ca5e`: `world` (golden za Koli), `smoke` (»next race dry«), `perf` (`gneca-killar`, dim in prah 9,8 > 5,5).

## Čim bliže resničnosti: hiše in skale (25. 12. 2026, naloga K284)

**Popis razlik** (vir: OSM © OpenStreetMap contributors, ODbL, in opis kamnin: nationalparks.fi/koli, Wikipedia; fotografij ni bilo mogoče odpreti, zato so barve, višine nadstropij in oblika skladov ocena):

| kaj | v resnici | prej v igri | zdaj |
|---|---|---|---|
| hiše ob cesti | tlorisi OSM | devet izpuščenih, praznine | 8 stavb s tlorisom, streho s snegom in okni |
| skale | bled kvarcit v nagnjenih plasteh | gladke plošče | skladi z zamaknjenimi plastmi, sneg na policah |
| brežina 3578–3608 m D | gladek sneg | beli zobci iz tal | gladka plast snega |
| gozd | gostejši od igre (`SEC`) | redkejši | enako (proračun oglišč) |
| rdeči bor | oranžen zgornji del debla, ozka krošnja | dežnikasta krošnja | enako (oblika je v skupnem `js/world-gore.js`) |

**Stavbe** (way OSM: metri, stran, zamik od ceste, ker je cesta v igri širša): 399346593 (336 D, 4 m), 253566744 (336 L, 4 m), 185010013 (484 D, 3 m), 185010015 (524 L, 0,5 m), 185010014 (528 D, 4,5 m), 253763298 (3204 D, 6,5 m), 167079816 (hotel, tri etaže, sprednji rob severovzhodnega krila odrezan ob cesti), 167079817 (center narave, 3979 L, odrezan ob cesti). Stene so najmanj 1,5 m za pregrado (preverja `tests/browser/koli.test.mjs`). Niso narisane: 399346589 (ruševina), 253566741 in 1555423929 (potreben bi bil zamik nad 9 m).

Samo narisano: cesta, širine, pregrade, tla in vožnja so enake. Drevesa in žbunje se stavbam umaknejo.

Parkirani avti ob trgovini in vozila, šotori in table dneva dirke se umaknejo stavbam (`pullCar`, `inHouse`).

| meritev (`perf`, telefon) | prej (`a05f2c364`) | potem |
|---|---|---|
| največ klicev risanja | 258 | 262 |
| največ oglišč | 716 tisoč | 736 tisoč |
| JS na sliko | 1,35 ms | 1,51 ms |

**Testi**: `test:related` 117 od 118, brskalniški krog za Koli 12 od 13. Padeta samo primerjavi z golden: `golden` (7 scenarijev Kolija; vrednosti so enake že s samo širino 9 m iz #2318, hiše vožnje ne spremenijo) in `world` (novi predmeti; pade tudi na izhodišču). Osveži ju `golden.yml`.

**Ostane**: redkejši gozd, oblika rdečega bora, viden temelj centra narave na pobočju, majhen svetel zobec pri ~3600 m (bil je že prej) in tri stavbe OSM (399346589 ruševina, 253566741 in 1555423929 bi bilo treba zamakniti za 9 m ali več).

## Drugi krog: svetilke, bori, pešpot, cerkev (25. 12. 2026, naloga K389)

Vir za lege in lastnosti: OSM © OpenStreetMap contributors, ODbL (stanje 25. 12. 2026). Fotografij in strani koli.fi ter Wikimedia iz seje ni bilo mogoče odpreti; bor je po izvlečkih iskalnika (Gymnosperm Database, Wikipedia, NC State).

| kaj | v resnici (vir) | prej v igri | zdaj |
|---|---|---|---|
| razsvetljava | `lit=yes` 494–2303 in 3355–3980 m, `lit=no` 2384–3355 m (way 65744150, 1166099226, 125668507, 185268712, 1535788100, 28060023, 441911361) | brez svetilk ~690–1520 in ~1590–2220 m, redke zgoraj | 46 novih svetilk; ocena: razmik 40 m, stran, višina |
| rdeči bor | zgornje deblo oranžno-rdeče, spodaj sivo-rjavo, krošnja mladega jajčasta | dežnikasta krošnja, rjavo deblo | ožja in globlja krošnja, tanjše deblo s prelivom (samo na Koliju, `pines`) |
| pešpot in kolesarska pot | `highway=cycleway` (way 335423500, 628041079, 185010018, 185009325); way 185010016 ni kolesarska pot, ampak makadamski dovoz parkirišča (`service=parking_aisle`), odprt za pešce in kolesa; `width=2` ima samo 628041079, drugje je širina ocena | ni je bilo | 1,6 km steptanega snega; kjer jo pokrije širša cesta igre ali strmina, je ni; stanje pozimi je ocena |
| tekaška proga | prečka cesto pri ~1325 m (way 335423501, `piste:type=nordic`) | ni je bilo | smučina na obeh straneh ceste |
| cerkev, 592 m L | dve krili (way 185010160); obloga starejšega dela odstranjena do brun, okna zakrita (Yle, 74-20225570) | splošna hiša s polkni | tloris OSM, brunaste stene, zaprta okna; ocena: višina, barve, katero krilo je starejše |
| manjši predmeti | spominski kamen (node 13139804198), kažipot (node 5928944669), ograja igrišča (way 1193782412), betonske stopnice brez držaja (way 965431980) | ni jih bilo | dodani, brez besedila; velikost je ocena |

Samo narisano. Drevesa in breze se poti in svetilkam umaknejo, nizko grmovje graditelja se ne (posamezni grmi stojijo na robu poti).

| meritev (`perf`, telefon) | prej | zdaj |
|---|---|---|
| največ klicev risanja | 262 | 262 |
| največ oglišč | 736 tisoč | 737 tisoč |

**Testi**: povezani s spremembo: 5 od 5 lokalnih, 9 od 10 brskalniških. Pade `world` (primerjava z golden), ki na izhodišču `174378964` pade enako; `golden` je na Koliju rdeč že na izhodišču, prstni odtisi vseh 7 voženj so prej in zdaj enaki.

**Ostane**: videz cerkve po prenovi, center narave pri 3910 m (čaka odločitev), redkejši gozd.

### Popravek po pregledu: pešpot in stranska cesta (K476)

Pri (−157, 1311) je čez stransko cesto pri 1511 m ležal poteptan trak pešpoti z robovoma odmetanega snega. To je kolesarska pot (OSM way 185009325), ne smučina: smučine tam ni. V OSM se pot konča pri uvozu parkirišča (vozlišče 1859345655), naprej gre po uvozu (way 185010016); stranska cesta v igri je isti uvoz, zamaknjen za okoli 9 m proti progi, zato jo je pot sekala.

Zdaj se vsaka pešpot in vsaka smučina konča ob robu stranske ceste (0,3 m pred njim), robova snega pešpoti se tam spustita na tla. Za cesto se nadaljuje samo, če je tam še vsaj 20 m poti; pri 1511 m je ni, tako kot v OSM. Na sami cesti ni ničesar. Potek, širine, podlaga in fizika so nespremenjeni. Preverjanje `cesta` na Koliju: oglišč nad stransko cesto 0 (prej 18); 10 cest namesto pričakovanih 9 ostane, enako je na `main`.

## Tretji krog: prehodi, Kolintie, poti, stopnice, smučini (25. 12. 2026, naloga K454)

Vir za lege in lastnosti: OSM © OpenStreetMap contributors, ODbL (stanje 25. 12. 2026). Fotografij iz seje ni bilo mogoče odpreti, zato so velikosti in barve, kjer jih zemljevid nima, ocena.

| kaj | v resnici (vir) | prej v igri | zdaj |
|---|---|---|---|
| prehod na Martikkalantie, ~410 m D | `crossing:markings=yes` (node 3805529367, way 399346576) | narisan čez glavno cesto | čez stransko cesto |
| Kolintie, ~490 m L | `highway=secondary`, 2 pasova, asfalt (way 110398009, 628041099); prehod na dvignjeni ploščadi (node 1955854118) | ni je bilo | 48 m pluženega asfalta za ograjo do mostu, s prehodom; ocena: širina 6,5 m; ploščad je ravna |
| poti v vasi | way 185011625, 628041111 (`cycleway`, `width=1`), 185011624, 185011623 (`footway`) | ni jih bilo | steptan sneg |
| pločnik in poti pri spodnjem parkirišču, ~3420–3535 m D | way 1062924635 (`footway=sidewalk`), 38329744, 965431978, 965431979 (`footway`) | ni jih bilo | steptan sneg, umaknjen od širše ceste igre |
| gozdne steze | way 1594876428, 835590512, 835590526, 1436252779, 880348525 (`path`; `width=1` samo na zadnji) | ni jih bilo | 1 m steptanega snega |
| gozdne stopnice nad ostrim ovinkom | `highway=steps` (way 1594876427, 1594876429) | ni jih bilo | 171 stopnic brez držaja; število je ocena |
| osvetljeni smučini ob spodnji cesti | `piste:type=nordic`, `lit=yes` (way 761831888, 50436999) | ni ju bilo | smučini v snegu; svetilk ob njiju ni, ker leg v zemljevidu ni |
| manjši predmeti | stojala za kolesa (node 13139819359), knjižna omarica (node 13139809706), zabojnik za odpadke (node 5928944644) | ni jih bilo | dodani, brez besedila; velikost in število sta ocena |

Samo narisano: potek, širine, podlaga in fizika so nespremenjeni. Točke poti, ki bi padle na cesto, stransko cesto, ograjo, strmino ali hišo, so izpuščene.

| meritev (`perf`, telefon) | prej | zdaj | meja testa |
|---|---|---|---|
| največ klicev risanja | 262 | 262 | 304 |
| največ oglišč | 738 tisoč | 752 tisoč | 799 tisoč |

**Testi**: `tests/koli.test.js` 14 od 14 preverjanj, `tests/browser/koli.test.mjs` 13 od 13, `perf` za Koli v mejah; `test:related` 117 od 118. Pade `golden` (7 voženj na Koliju); prstni odtisi vseh 7 so enaki kot na izhodišču `dc7568e0d`. V brskalniku na Koliju padeta še `world` (primerjava z golden, rdeča že v drugem krogu) in `cesta`: 10 stranskih cest namesto pričakovanih 9 in 18 oglišč pešpoti (ne smučine) pri (−157, 1311) nad stransko cesto, na izhodišču enako; oglišča so odpravljena v popravku spodaj.

**Ostane**: videz cerkve po prenovi, center narave pri 3910 m (čakata odločitev; zid je rešen v krogu Videz7); ustje Kolintie med cesto in ograjo (podlaga igre je tam sneg), pot 628041080 in pločnik nad ~3536 m (med cesto in ograjo ni prostora), stopnice 835590514, zabojnik na stranski cesti pri ~118 m (node 13108452304), redkejši gozd.

## Različica za `main` brez skupnih datotek (26. 12. 2026, naloga K535)

Veja `proge/koli-zamain-2612` nosi videz iz tretjega kroga (veja `proge/koli-videz3-2512`), vendar samo datoteke te proge. Kjer zgornji opis omenja spodnji dve stvari, velja šele, ko bo sprememba v `js/world-gore.js` potrjena (vprašanje skupne-2612):

- **ožja in nižja brežina med krakoma zadnjega ovinka** (3664–3700 m, desno; ključ `S.bankInner`): brežina ostane 1,4 m, kot je na `main`;
- **stanjšan konec snežnega pasu ob ustjih** stranskih cest: pas se na 11 mestih konča ravno (do 0,63 m), prav tako kot na `main`.

Iz `tests/browser/koli.test.mjs` so zato izpuščena preverjanja teh dveh stvari; ostalih 10 velja. Vrneta se skupaj s spremembo v skupni datoteki.

| meritev (`perf`, telefon) | `main` | ta veja | meja testa |
|---|---|---|---|
| največ klicev risanja | 246 | 262 | 276 |
| največ oglišč | 823 tisoč | 752 tisoč | 926 tisoč |

Potek, širine in podlaga imajo enak prstni odtis kot `main`; vseh 7 voženj v `golden` je enakih. Rdeča je primerjava sveta z golden (`browser/world.test.mjs`): 874 mrež namesto 821, pričakovano zaradi novega videza; osveži jo Združevanje. `browser/cesta.test.mjs` pade pri stranskih cestah z enakimi vrednostmi kot na `main`.

## Videz5: steptan sneg, marčevsko sonce, barja, grmičevje (26. 12. 2026, naloga K638)

Samo videz: potek, širina in vožnja so nespremenjeni.

| kaj | vir in licenca | zdaj v igri |
|---|---|---|
| cesta | Väylävirasto, »Maanteiden talvihoito« 35/2023 (tanek steptan sneg v nižjih zimskih razredih; samo sklic, licenca ni preverjena); `docs/odlocitve.md` (steptan sneg na nordijskih cestah) | steptan sneg s kolesnicami v materialu ceste, ob prehodih za pešce očiščeno; brez krp in razpok v asfaltu (`roadWear: 0`); lega in globina kolesnic sta **ocena** |
| sonce | izračun lege sonca za 63° S marca okoli poldneva | 25° visoko, azimut 205° (prej 48° na severozahodu, kar tam ni mogoče); barve svetlobe in meglice so **ocena** |
| barja ob cesti | OSM © OpenStreetMap contributors, ODbL: way 665921375, 665922790, 665922788, 665921365 (`natural=wetland`) | 225 zakrnelih borov; gostota, višina in mesta dreves so **ocena** |
| grmičevje | OSM, ODbL: way 1193782378, 965431977 (`natural=scrub`) | 174 mladih brez; gostota, višina in mesta so **ocena** |

| meritev (telefon, grafika NIZKA) | prejšnji krog | ta veja |
|---|---|---|
| največ klicev risanja | 262 | 261 |
| največ oglišč | 752 tisoč | 749 tisoč |
| povprečje klicev | | 144 |
| povprečje oglišč | | 531 tisoč |

**Slike** prej in potem: veja `slike/koli-videz5-2612`, mapa `koli-videz5/`; uporabnikov »ok« še ni potrjen.

**Testi** (oddaja K638): `test:related` 25 od 25; `koli`, `cesta`, `sever`, `ograje`, `perf`, `world2`, `ljudje` zeleni; `golden --only=koli` 7 od 7 enakih. `world` je rdeč samo proti goldnu (861 mrež), pričakovano. `gfx` zahteva `koli` v `NO_WEAR` (`tests/browser/gfx.test.mjs`), ker na snegu ni obrabljenega asfalta.

## Videz6: hiše po obrisih, ruševina, brez smučarskih mrež (26. 12. 2026, naloga K694)

Samo videz: potek, širina in vožnja so nespremenjeni. Vir vseh vrstic: OSM © OpenStreetMap contributors, ODbL.

| kaj | vir | zdaj v igri |
|---|---|---|
| rdeča stena pri 2400 m levo | way 253763486 (`building=yes`, brez višine, nadstropij in barve) | pritlična hiša z dvema zamaknjenima kriloma in snežno streho; prej 3 naključna nadstropja v živo rdeči |
| 68 navadnih hiš v naselju in ob cesti | obrisi `building`; hiše z oznako ob cesti imajo `building:levels=1` (way 185010165; poleg nje še lopa 628041076 in trgovina 185010013, ki nista hiši), hotel 2 (185010010) | eno nadstropje, dvokapnica s snegom, 5 hiš po krilih; prej naključno 2–4 nadstropja. Višina 3 m in ena etaža pri neoznačenih sta **ocena**, oprta na en sam označen primer hiše; med 68 so tudi šola (185010171), vrstne hiše in restavracija (185010014), kjer je eno nadstropje prav tako **ocena** |
| barve hiš | v viru jih ni | zamolkla rdeča, oker, les, siva: **ocena** |
| ruševina pri 356 m levo | way 399346589 (`building=ruins`) | nizki podrti zidovi brez strehe, sneg med njimi; prej je ni bilo. V igri 3 m dlje od ceste, ker bankina seže v obris; višina zidov (0,5–1,3 m) je **ocena** |
| oranžne varovalne mreže | ob cesti so samo tekaške proge (`piste:type=nordic`: way 335423501, 880346239, 50436999, 330713292, 330713291); smučišča (`downhill`) so od pregrade najmanj ~35 m | mrež ni več (prej na 10 mestih, npr. 1900 in 3050 m). Mreža za gledalce pri 3450 m je del dneva dirke in ostane |
| pešpoti in kolesarske poti | iste poti kot prej | sredina steze svetla kot shojen sneg, ne siva kot asfalt; odtenek je **ocena** |

| meritev (telefon, grafika NIZKA) | prejšnji krog | ta veja |
|---|---|---|
| največ klicev risanja | 261 | 260 |
| največ oglišč | 749 tisoč | 749 tisoč |
| povprečje klicev | 144 | 142 |
| povprečje oglišč | 531 tisoč | 530 tisoč |

**Ostaja**: videz cerkve, naravoslovni center pri 3910 m, redkejši gozd, ustje Kolintie; v skupnih datotekah oglate krošnje dreves in tanki konci snežnih nasipov.

**Slike** prej in potem (350, 1900, 2400 m, za avtom): veja `slike/koli-videz6-2612`, mapa `koli-videz6/`; uporabnikov »ok« še ni potrjen.

**Testi** (oddaja K694): `test:related` 25 od 25; `koli` (16 preverjanj, dve novi za hiše in ruševino, eno za mreže), `cesta` (56), `sever`, `ograje`, `ljudje`, `world2`, `perf`, `gfx`–`gfx6`, `atlas-telefon`, `kariera-atlas` zeleni; `golden --only=koli` 7 od 7 enakih. `world` je rdeč samo proti goldnu (835 mrež), pričakovano. `menu`, `menu-2`, `menu-3` tu niso tekli (meni ni spremenjen).

## Videz7: zid po pobočju, skale, svetloba (27. 12. 2026, naloga K772)

Samo videz: potek, višine, širina in vožnja so nespremenjeni. Lege: OSM © OpenStreetMap contributors, ODbL, in višine igre. Fotografij s prosto licenco tokrat ni bilo mogoče odpreti (strežnik Wikimedia Commons iz okolja seje ni dosegljiv), zato so **vse barve in višine skal ocena**.

| kaj | vir | zdaj v igri |
|---|---|---|
| zid desno pri 3572–3604 m (odločitev uporabnika: en povezan zid) | `natural=cliff` | en neprekinjen zid 1,4 m, ki gre po pobočju, na vrhu sneg; prej vrsta ločenih kosov. V zemljevidu je to **skalni rob, ne betonski zid**, zato je siv kot skala; snov in odtenek sta **ocena** |
| skalni robovi pri 3452–3488 m desno, 3704–3740 m levo, 3927–3931 m | `natural=cliff` | isti povezani zid; kamni in drevesa iz naključne zasaditve na njem se ne rišejo |
| oporni zid ob hotelu pri ~4037 m | way 290139303 | sklenjeni vogali in en raven vrh; višina 1,6 m nad najvišjo točko tal je **ocena** |
| skale v pobočju | lege kot prej | nižje in daljše, na strmini ne štrlijo več kot kupi plošč; temnejše sive |
| center narave pri 3890 m, koča pri 3560 m in druge hiše | obrisi `building` | betonski podstavek se vidi samo 0,5 m, stena gre s tlemi navzdol; prej do več metrov betona (**ocena**) |
| oker hiše | barve v viru ni | malo manj živ odtenek (**ocena**) |
| svetloba | sonce kot v Videz5 | moč sonca 1,3 namesto 1,6 (`sunI`): sneg na soncu ni več povsem bel in brez površine (**ocena**, ena številka v `js/tracks/koli.js`) |

| čas slike na NIZKI (mediana, avto stoji, ista naprava, programsko risanje) | prej | zdaj |
|---|---|---|
| 600 m | 201,1 ms | 206,5 ms |
| 2370 m | 189,5 ms | 186,0 ms |
| 3575 m | 234,4 ms | 231,3 ms |
| 3700 m | 202,4 ms | 206,8 ms |

**Ostaja v skupnih datotekah** (`js/world-gore.js` in drugje, ne spremenjeno): beli žarki v snegu znotraj ovinka pri 3700 m, vidni rob traku stranske ceste pri 3545–3570 m levo, ustja stranskih cest kot siv pesek (1800, 1900, 2300, 2500 m), konec nasipa pri 1900 m, oglate krošnje. Strmo pobočje desno pri 3575–3590 m je na soncu še vedno precej enolično.

**Slike** prej in potem (2370, 3575, 3700, 3890 m, za avtom, suho in dež): veja `slike/koli-2712`, mapa `koli-videz7/`; uporabnikov »ok« še ni potrjen.

Klici risanja na telefonu: povprečje 142 → 143, največ 260 → 261; oglišča: povprečje 530 → 532 tisoč, največ 749 → 756 tisoč.

**Testi** (oddaja K772): `test:related` 26 od 26; `koli` (18 preverjanj, dve novi za zidove), `cesta` (56), `sever`, `ograje`, `ljudje`, `world2`, `perf`, `gfx` zeleni; `golden --only=koli` 7 od 7 enakih. `world` je rdeč samo proti goldnu (832 mrež, prej 835; iste skupine kot pred tem krogom), pričakovano. `gfx2`–`gfx6`, `atlas-*` in `menu*` tu niso tekli.
