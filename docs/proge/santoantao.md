# Santo Antão, Zelenortski otoki (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `santoantao` (`js/tracks/santoantao.js`)

Tlakovana cesta EN1-SA-01 med Porto Novom in Ribeiro Grande na severovzhodu otoka Santo Antão, v pravem merilu: ozek greben Delgadim, kjer pobočji na obeh straneh ceste strmo padata v doline, nato severni odrastek grebena s šestimi serpentinami navzdol proti Ribeiri Grande in Atlantiku. Proga se začne na južnem koncu grebena (667 m, 17,1489° S, 25,0851° Z), gre čez sedlo Delgadim (648 m) na vrh grebena (714 m) in se po šestih serpentinah spusti nad Ribeiro Grande (333 m, 17,1731° S, 25,0737° Z): 4,96 km, 143 m vzpona in 477 m spusta. Za ciljem je ~256 m ceste za mesta avtov po dirki. Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (kot na Dadèsu):

- **Dirka**: 21 tekmecev (v meniju *Opponents* od 0 do največ 60: za ciljem je le ~256 m ozke ceste; `maxRivals`), leteči start kot na vseh odprtih cestah, ena vožnja do cilja. Pod mestom so prevoženi kilometri in nadmorska višina, ki gre na tej progi gor in potem dol (`altTop`: višina v HUD gre do vrha grebena, ne le med višinama starta in cilja); po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 3:00, srebrna 3:08, bronasta 3:22, v dežju 3:49 / 3:59 / 4:16, izmerjeno znova 23. 12. po novih višinah; zlato je čas relijskega avta na avtopilotu, kot na Vršiču).
- **Promet**: dvoboj z enim tekmecem po odprti cesti: avtomobili in poltovornjaki, minibusi, ki vozijo ljudi med vasmi in pristaniščem, nekaj motoristov in tovornjakov; po kockah redki kolesarji.
- **Policija**: beg pred policijo (pregon se začne že na štartu, pobegneš čez cilj). Patrulje imajo ob bokih modro progo z generičnim napisom POLÍCIA (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Do Ribeire Grande v …«.
- **Serpentine**: na pravi cesti niso oštevilčene; igra jih šteje od vrha navzdol (Serpentina 1–6). Pod uro se izpišejo z višino (Serpentina 1 · 681 m … Serpentina 6 · 378 m), še sedlo (Delgadim · 651 m), vrh grebena (Vrh grebena · 714 m) in dolina na cilju (Ribeira Grande · 342 m); komentator ima na tej progi svoje stavke ob startu, ob cilju in ob pobegu.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (vsakih 5 m, zglajena), taka, kot je: kraki serpentin so najmanj 26 m narazen, konice imajo polmer 8,8 m in več. Prava cesta je široka ~6 m, v igri 9 m. Višine so iz višinskega modela Copernicus DEM GLO-30, ki ceste na ostrem grebenu ne vidi (30 m celice povprečijo padce na obeh straneh) in ne v usekih niže: profil se mu približa od spodaj, z naklonom največ 16 % (do 23. 12. 2026 12 %) in z bolj položnimi konicami serpentin (kot so zgrajene). Četrta serpentina je zadnji ovinek cik-caka treh ovinkov.

Okolica (gradi jo svoj graditelj `buildSantoAntao` v `js/world-santoantao.js`; teren s pomožnimi funkcijami Vršiča in Los Caracoles kot Dadès, zidovi med kraki kot na prelazih, `js/world-prelaz.js` ostane nespremenjen):

- **Otok v pasatu**: svetlo popoldne, sonce z jugozahoda, nad morjem sivkasta meglica pasata. Travnata in grmovnata vulkanska pobočja v olivno zeleni in slamnati barvi, vmes toplo rdečerjava prst; na strmih pobočjih pasovi toplo sivega bazalta in rdečkastega tufa s travnatimi policami; v dolinah pasovi teras s polji, pešpoti po grebenu (raba tal iz ESA WorldCover 2021 in OpenStreetMap, barve po rabi tal in naklonu).
- **Cesta**: vsa tlakovana s temnimi bazaltnimi kockami, ob robu pas večjih svetlih kamnov, brez črt (`setts`: oprijem in zvok kock po vsej dolžini). V dežju se kocke zmočijo in potemnijo kot asfalt.
- **Stranske ceste** (Realizem E, `docs/realizem/paket-e.md`, »E, stranske ceste na progah skupine 569e«): v OpenStreetMap (prenos 17. 11. 2026) ni ceste za vozila, ki bi se do ~60 m od proge priključila nanjo (dve sta predaleč, tri so poti), zato jih proga nima; tlakovana cesta ostane brez črt.
- **Zidovi in robovi**: nizki zidovi iz bazalta na robu, kjer teren pada, v serpentinah v blokih pobeljeni; kamniti podporni zidovi pod robom zgornjega kraka serpentin (kot na prelazih); beli smerni stebrički z rdečim vrhom, table s puščicami v serpentinah. Konci zidov se spustijo v tla (23. 12.). Na koncih treh podpornih zidov med kraki serpentin (~1148–1202 m desno, ~1460–1516 m in ~4458–4515 m levo) ni več stožca zemlje pred zidom, bledega trikotnika, luknje in odprto odrezanega zidu: lice zidu gre naprej, dokler se tla ne dvignejo do bankine (»Primerjava z resnico«).
- **Bankina in zaplate (dodelava 23. 12., izbira uporabnika: bankina 1, zaplate na tlaku kot zdaj)**: med kockami in zidom so slamnata trava, zaplate rdečerjave prsti, šopi in drobni kamni do roba, ob vznožju zidu mehka senca in prah, brez ostrih svetlih trikotnikov ob robu; na asfaltu ni ničesar. Zaplate trave in prsti na pobočjih imajo mehak rob. Drevo iz OSM (n7157139317) stoji zunaj zidu. Zaplate na tlaku so nespremenjene. Pot OSM w649221182 je v igri že od prej (`def.paths`).
- **Sedlo Delgadim**: dve razgledišči, terasi ob cesti na obeh straneh grebena (lega iz OpenStreetMap) z zaobljenim zidom, pobeljenim po vrhu, in ljudmi; na prvi tabla s sliko pokrajine (brez besedila).
- **Rastline in skale**: drevesa ob cesti (do 260 m) na resničnih legah in v resničnih višinah po modelu višine krošenj (celice 8 m, gostota po deležu krošenj v celici): najvišji evkalipti in ciprese, nižje večinoma akacije s ploščatimi, rahlo pretrganimi krošnjami iz listov; kjer raba tal kaže drevesa, model pa samo rast pod 3 m, grmičevje. Grmičevje (nizki, listnati grmi, ne krogle), agave in šopi trave razporejeni po rabi tal; skale iz toplo sivega bazalta in redke iz tufa, skalni pomoli na strmih pobočjih, skalni obrisi in stene iz OpenStreetMap. Tla znotraj obrisov gole skale iz OpenStreetMap (šest obrisov, najbližji ~25 m od ceste) so temen bazalt s pasovi tufa in zaplatami trave, grmičevja je tam manj (21. 12.; prej so bila travnata).
- **Hiše**: majhne hiše z ravnimi strehami, pastelne in sive, raztresene po pobočjih in v dolinah pod cesto (obrisi iz OpenStreetMap; generične, brez imen).
- **Obzorje**: onstran pasu ob cesti pravi teren ~12 km naokoli (Copernicus DEM, mreža 300 m) in Atlantski ocean (skoraj pol daljnega pogleda je morje).
- **Dirka**: start z lučmi pod portalom PARTIDA in bela hišica merilcev časa, modri portali kontrolnih točk z višino v rumenem, cilj CHEGADA s tablo RIBEIRA GRANDE, transparent SANTO ANTÃO · DELGADIM · EN1-SA-01 (samo zemljepisna imena in splošne besede), table krajev (Porto Novo, Corda, Ribeira Grande, Delgadim), MIRADOURO, CURVAS PERIGOSAS, DEVAGAR; malo gledalcev (redarji in redke mirne skupine ob startu, cilju, kontrolnih točkah, dveh serpentinah in na sedlu).
- **Živali**: koze in osli ob cesti (`zivali`).
- **Fotografije**: videz je narejen po podatkih (OpenStreetMap, ESA WorldCover, višinski model, model višine krošenj) in splošnem poznavanju kraja, brez Google Maps, Google Earth ali Street View.
- **Približki**: grmičevje, skale in kamni so razporejeni po rabi tal in naklonu, ne po resničnih legah; drevesa stojijo v resničnih celicah 8 m modela krošenj (lega v celici je naključna), vrsta je izbrana po višini (model vrst ne loči). Hiše so generične; terasi razgledišč stojita ob cesti (v OpenStreetMap sta točki na cesti sami).
- **Pravno**: samo zemljepisna imena (Santo Antão, Delgadim, Porto Novo, Corda, Ribeira Grande, EN1-SA-01); tabla na razgledišču je brez imena in besedila.

## Raziskava kraja (dodelava, viri)

- **Lega**: severovzhod otoka Santo Antão (Zelenortski otoki, 17,15° S, 25,08° Z), greben Delgadim med pogorjem okrog Cove in dolino Ribeira Grande; cesta EN1-SA-01 (OSM) od 667 m čez vrh grebena (~714 m) do 333 m nad Ribeiro Grande, morje ~3 km severno.
- **Podnebje**: suho tropsko (Köppen BWh/BSh na nižinah, na grebenih vlažnejše); vse leto stalni severovzhodni pasat, ki na grebenih in prelazih piha najmočneje, vlago nosi na severovzhodno stran otoka (zato je ta stran zelena, jugozahodna gola); deževje kratko, avgust–oktober; nad morjem meglica pasata in pogosti oblaki na grebenih (vir: Wikipedia, »Santo Antão, Cape Verde«, »Climate of Cape Verde«, CC BY-SA 4.0).
- **Kamnine in prst**: mlad vulkanski otok (bazalti, fonoliti, piroklastični tufi), globoko vrezane doline (»ribeiras«), rdečerjava prst; struge so večino leta suhe (vir: Wikipedia, »Santo Antão«, CC BY-SA 4.0; OSM `waterway=stream` brez stalnih voda ob progi).
- **Rastje**: travišča in grmovje, pogozdeni pasovi (evkalipt, cipresa, akacija, bor) na grebenih nad 600 m, terase s polji v dolinah (ESA WorldCover 2021, CC BY 4.0; model višine krošenj kot doslej; Wikipedia).
- **Gradnja**: ozka cesta, vsa tlakovana z bazaltnimi kockami, nizki kamniti zidovi na robu; majhne hiše z ravnimi strehami, raztresene po pobočjih in v zaselkih pod grebenom (OSM `building`).
- **Življenje ob cesti**: koze in osli, pešpoti po grebenu, minibusi med vasmi (Wikipedia; OSM `highway=path`).
- **Zvok kraja**: pasat (stalen, s sunki; najmočnejši na golem grebenu Delgadim, slabši v serpentinah pod zavetjem pobočja), suho šumenje trave in grmovja, zaselki pod cesto; brez potokov in slapov ob progi; morje je predaleč, da bi se slišalo. V igri: lega in višina kraja v `js/sfx-okolje.js` (`PLACE`: 17,15°, višina starta 667 m, kjer je y = 0), morje med velikimi vodami (`SEA`), da veter dobi morski del. Pasat ne poneha: `windMin: 0.32` v `js/tracks/santoantao.js` je spodnja meja vetra po vsej progi (pod drevesi manj); veter se zdaj sliši po vsej dolžini (`node tools/zvoki-pasovi.mjs santoantao`), prej le na grebenu.
- **Svetloba po kraju**: kot na Pikes Peaku se svetloba spreminja z višino kamere (`saLight` v `js/render.js`). Nižje v serpentinah je zrak jasnejši, sonce toplejše, prst toplejša. Na grebenu (zgornjih ~20 % višine proge) je oblak pasata, na vsaki dirki enak (`SA_CLOUD`): bledo siva megla bliže, sonce šibkejše, barve manj nasičene. Ponoči, ob mraku in v dežju je učinek manjši ali ga ni. Brez novih klicev risanja. Jakost izbere Matej na strani Odločitve (A rahel oblak 0,55, B gost 1, C brez 0; slika C/A/B na veji `claude/kanal-croatiadata`, `docs/kanali/slike/croatiadata/santoantao-svetloba.webp`); v igri je A. Vir: »Podnebje« zgoraj.
- **Zanimivosti do 60 m** (OSM): sedlo Delgadim z razglediščema (`tourism=viewpoint`) in tablo, skalna stena (`natural=cliff`, ~12 m od ceste pri ~475 m), vrh grebena, šest serpentin, gola skala (`natural=bare_rock`, ~33 m, pri ~2530 m), cesta po vrhu grebena (`natural=ridge`, pri ~3070 m), osamljeno drevo na grebenu; zaselkov do 60 m ni (Lugar de Guene ~420 m, Longueira ~700 m), zato so zaselki samo v daljavi; na preletu proge (`fly`) so napisi: Sedlo Delgadim, Vrh grebena, Šest serpentin, Gola skala, Po grebenu, Spust proti Ribeiri Grande (skalna stena pri ~475 m je preblizu sedla, da bi imela svoj napis).

## Primerjava z resnico (druga faza, 23. 12. 2026)

Vsa proga za avtom (`chase`), posnetek na ~100 m pred popravkom in po njem. Levo in desno je v smeri vožnje. Vir za cesto, poti, skale in razgledišči je OpenStreetMap (prenos 23. 12. 2026), za teren Copernicus DEM GLO-30, za rastje in višino krošenj isti viri kot v »Raziskava kraja«. Ocene 1–5 so ocene te seje po posnetkih, neodvisnega pregleda še ni.

- **Cesta in priključki**: os je povsod do 2,8 m od OSM; do 60 m ni priključka za vozila. Pešpoti w649221182 in w649221183, razgledišči, tabla, drevo, stene in gola skala so v igri.
- **Stavbe**: v OSM do 60 m od ceste ni nobene, zato ocene ni (»–«); hišica in šotori ob startu so oprema dirke. Drevesnica (w637237181) je ~63 m levo pri ~2450 m, zunaj pasu.
- **Ograje, robniki, table**: OSM jih ob tej cesti nima vpisanih; kje v resnici stojijo zidovi, koliko so pobeljeni in katere table so ob cesti, je **neznano**.
- **Brez nevidne ograje** (31. 12. 2026, K1747, odločitev uporabnika pri Isuni): ob robu ceste ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta ali več kot 1,5 m za narisanim zidom dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, števila kot na Isuni, in `behindWall: 1.5`). Avto še vedno ustavijo narisani nizki bazaltni zidovi (`rock`, zapiše ga `tools/santoantao-ovire.mjs` iz `js/data/ograje.js`). Med startom in ciljem je brez zidu levo ~1,7 km, desno ~2,0 km; teren je tam 10 m od roba največ ~2 m nižji od ceste. **Približek**: levo pri 1460–1520 m, na vrhu podpornega zidu 14 m nad spodnjim krakom, je dodan viden nizek zid (prej je tam avto držala samo nevidna pregrada); vira, da tam zid v resnici stoji, ni. Fizika vožnje je enaka.
- **Višina ceste** proti GLO-30 (po izbiri 2 B): razlika povprečno 0,0 m, srednja kvadratna 9,2 m, največ +35 in −24 m, naklon do 16 % (prej +1,3 m, 12,2 m, +42 in −29 m, do 12 %). Še bližje bi šlo samo z večjim naklonom; celica 30 m na ostrem grebenu ceste ne vidi, zato preostanek ni dokazana napaka.
- **Popravljeno**: samo konci treh podpornih zidov. Vzrok: brežina se pri razprtih prerezih zunaj zavoja vzdolž ceste ni dovolj raztegnila, lice zidu pa se je končalo, preden so se tla dvignila. Os, širina, ograje in trki so enaki.
- **Krošnje ob ograji** (~1600 m levo): drevesa po modelu krošenj, ki bi s krošnjo segla čez črto ograje, se ne narišejo (dve ob progi). Osamljena akacija z zemljevida pri ~1130 m levo ostane; krošnja sega ~1,3 m čez ograjo, ne nad asfalt.

| m | Levo do 60 m | Desno do 60 m | Višina ceste − GLO-30 (m, na začetku odseka) | Cesta | Objekti ob cesti | Stavbe | Rastje |
|---|---|---|---|---|---|---|---|
| 0–200 | skalnato pobočje navzgor, bela hišica in šotori ob startu | zid, strm padec, akacije, gledalci | −7 | 4 | 4 | 4 | 4 |
| 200–400 | greben: terasa razgledišča, tabla kraja, tla položna, dlje padec | zid, razgledišče, strm padec | −9 | 4 | 4 | – | 4 |
| 400–600 | nizek zid, padec | v ovinku pobeljen zid, za njim rob grebena | +22 | 4 | 4 | – | 4 |
| 600–800 | zid se konča v tleh, položna trava | trava in grmičevje, dlje padec; koze | −12 | 4 | 4 | – | 4 |
| 800–1000 | zid, rdečerjavo pobočje navzgor | pobeljen zid, tabla, strm padec | −9 | 4 | 4 | – | 4 |
| 1000–1200 | pobočje navzgor, skale (1. serpentina) | pobeljen zid v ovinku, padec | +1 | 4 | 4 | – | 4 |
| 1200–1400 | pobeljen zid v ovinku (2. serpentina), položno | sklenjen svetel zid v notranjosti ovinka, za njim podporni zid zgornjega kraka | +8 | 4 | 4 | – | 4 |
| 1400–1600 | podporni zid, pod njim drugi krak ceste | pobočje navzgor, skale in grmičevje | −2 | 4 | 4 | – | 4 |
| 1600–1800 | notranja stran 3. serpentine, grmičevje v senci | pobeljen zid, padec, akacije | −1 | 4 | 4 | – | 4 |
| 1800–2000 | pobeljen zid, sklenjen tudi v notranjosti ovinka; pobočje navzgor | usek brez zidu | −2 | 4 | 4 | – | 4 |
| 2000–2200 | pobeljen zid, sklenjen do ~2120 m | sklenjen pobeljen zid od ~2010 m, usek; modri portal | −9 | 4 | 4 | – | 4 |
| 2200–2400 | trava, akacije, padec | zid, skale, položno | +3 | 4 | 4 | – | 4 |
| 2400–2600 | zid, padec, posamezna drevesa | trava, grmičevje; gola skala iz OSM ~33 m pri ~2530 m | +9 | 4 | 4 | – | 4 |
| 2600–2800 | pobeljen zid, padec | zid, rdečerjavo pobočje navzgor | +1 | 4 | 4 | – | 4 |
| 2800–3000 | pobeljen zid, gosto grmičevje v padcu | rdečerjava prst, koze | +4 | 4 | 4 | – | 4 |
| 3000–3200 | sklenjen zid do ~3140 m, padec, akacije | zid, pobočje navzgor | 0 | 4 | 4 | – | 4 |
| 3200–3400 | padec, ciprese in akacije, skale | zid, travnato pobočje navzgor, akacija | −1 | 4 | 4 | – | 4 |
| 3400–3600 | položna trava, koze | rdečerjava prst, ciprese, skale | 0 | 4 | 4 | – | 4 |
| 3600–3800 | pobeljen zid, padec (4. serpentina pri 3694 m) | sklenjen zid v notranjosti ovinka | −2 | 4 | 4 | – | 4 |
| 3800–4000 | pobeljen zid, strm padec | zid, pobočje navzgor | −10 | 4 | 4 | – | 4 |
| 4000–4200 | zid, padec, skale | trava, grmičevje, kontrolni portal | −1 | 4 | 4 | – | 4 |
| 4200–4400 | rdečerjavo pobočje, skale, padec (5. serpentina pri 4279 m) | trava, skala, grmičevje | 0 | 4 | 4 | – | 4 |
| 4400–4600 | sklenjen pobeljen zid, spodaj krak ceste; podporni zid | sklenjen zid od ~4370 m, temno pobočje navzgor | −2 | 4 | 4 | – | 4 |
| 4600–4800 | notranja stran 6. serpentine: lok zidu in ograje, ljudje | pobeljen zid, padec | −8 | 4 | 4 | – | 4 |
| 4800–4960 | zid, strmo skalnato pobočje navzgor | pobeljen zid, zelo strm padec, gledalci do cilja | +6 | 4 | 4 | – | 4 |

Objekti so bili pri 1200, 1800, 2000, 3000, 3600 in 4400 m ocenjeni s 3 (kratki ločeni ali križajoči se kosi ograje); po izbiri 1 B so zidovi sklenjeni.

**Odločeno 23. 12. 2026: 1 B, 2 B, 3 B** (vprašanja `santoantao-realizem-2312`, stanje A na [sliki](../slike/santoantao/vprasanja-2312.webp))

![Prej in potem pri 1190, 3580, 4500 in 4700 m](../slike/santoantao/odgovori-2312.webp)

1. **Zid v notranjosti ostrih zavojev** (1 B): na sedmih mestih (`walls` v `js/tracks/santoantao.js`) je en sklenjen zid z enakomernim lokom; je tudi rob za trke, v konicah 7,7–10,5 m od osi (prej neenakomerno do ~15 m). Drugje je rob enak.
2. **Višina ceste** (2 B, spremeni vožnjo): bliže modelu, naklon do 16 % (`GMAX` v `tools/santoantao/build.py`), na spustu nekaj kratkih vzponov, ki jih ima tudi model. Start 667 m, vrh 714 m, cilj 333 m; os, širina in dolžina so enake. Medalje so izmerjene znova, rekordi in duhovi so ločeni od stare ceste (`recId: 'santoantao2'`).
3. **Kamen zidov** (3 B): svetlejši bazalt; senčna stena pri 4700 m je na posnetku za ~55 % svetlejša (povprečna svetlost 41 → 64 od 255), še vedno pa temna, ker je v senci. Novi zidci na strmih brežinah ne mečejo sence skozi zemljo na spodnji krak.

Predogled in zemljevid proge v meniju sta slikana pred novimi višinami.

Ponoči ter v dežju (pokončno) sta pogledani samo mesti 1260 in 4720 m, brez napak. Ni preverjeno: ostala proga ponoči in v dežju; migotanje med vožnjo (posnetki so mirni).

Obremenitev telefona (`tests/golden/perf.json`, nizka podrobnost): 23. 12. 2026 izmerjeno v povprečju 165 klicev risanja in 482 tisoč oglišč, največ 196 klicev in 650 tisoč oglišč (pred dodelavo bankine 158 in 442 tisoč, največ 187 in 594 tisoč); po popravku koncev podpornih zidov 166 in 482 tisoč, največ 196 in 652 tisoč. Po izbirah 1 B, 2 B, 3 B 158 in 473 tisoč v povprečju (`tests/browser/perf.test.mjs`, v meji).

## Videz, krog 3: svetloba, sence, drobni detajli (27. 12. 2026)

Osnova je krog 2 (veja `proge/santoantao-videz2-2512`), prenesen na svež `main`. Spremenjena je samo datoteka `js/world-santoantao.js`; os, širine, višine, zidovi, trki in lege predmetov so enaki.

- **Prst in skala**: prst, melišče in žlindra so bolj rdečerjavi, bazalt topleje siv, razpoke in vznožja temnejši. Pobočja niso več enobarvno olivna.
- **Svetloba**: sončna stran je toplejša, senčna hladnejša. V barvah tal je zapečeno, koliko neba vidi vsaka točka, zato so grape mehko temnejše. Daljna pobočja (samo višje kakovosti) imajo mehko senco grebenov; ta je izračunana za dnevno sonce in se z uro ne premika.
- **Rastje**: grmi so nizki, iz listov, prej krogle; krošnje akacij so pretrgane, prej gladke plošče. Število in lega dreves sta enaka (483 akacij ob cesti). Senco meče samo jedro grma.
- **Ob zidovih**: ob vznožju mehka senca in prah, vrh zidu svetlejši.
- **Viri**: isti kot v »Raziskava kraja«; novih ni. Primerjave s fotografijami z odprto licenco v tem krogu ni bilo (Wikimedia Commons je iz okolja nedosegljiv), zato so odtenki **ocena** po opisih kamnin in prsti, ne meritev.
- **Hitrost na NIZKI**, isti računalnik, stoječ avto, mediana dveh izmenjav, prej → zdaj: 475 m 96 → 98 ms, 1205 m 108 → 110 ms, 3000 m 103 → 102 ms, 3640 m 108 → 106 ms (v šumu meritve); klici enaki (107–111), trikotnikov 2 % manj, geometrij 427 in tekstur 51 kot prej.
- **Pogledano**: podnevi 475, 1205, 2530, 3000 in 3640 m; v dežju 475, 1205, 3000 in 3640 m; ob mraku 1205 in 3000 m; NIZKA 475 in 3000 m. V dežju je razlika majhna. Ni pogledano: ponoči in celotna proga.

## Videz, krog 4: značaj kraja (28. 12. 2026)

Osnova je krog 3 (`2c443bf77`). Spremenjeni sta `js/world-santoantao.js` in `js/tracks/santoantao.js` (samo novi podatki za risanje: `poti`, `potoki`, `njive`); os, širine, višine, zidovi, trki in lege predmetov so enaki.

- **Terasasta polja v dolinah** (samo višje kakovosti): na daljnih pobočjih so njive zdaj narisane kot terase s kamnitimi zidki po plastnicah (zidek na 4 m višine, ocena), parcele v različnih zelenih in strniščnih odtenkih. Prej jih na daljnih pobočjih ni bilo. Lege: raba tal WorldCover in obrisi njiv OSM.
- **Poti in struge** (samo višje kakovosti): 57 mulatjer, stez in cest ter 23 strug na resničnih legah iz OpenStreetMap. Najbolj se vidijo v prvih 300 m in pri 4800 m.
- **Cvetna stebla furkrej** (vse kakovosti): približno petina agav, ki so več kot 11 m od osi, ima 4,5–7 m visoko razvejano cvetno steblo. Višina po virih o vrsti (do 7,5–8 m); delež cvetočih je ocena.
- **Viri**: OpenStreetMap; terase s kamnitimi zidki na otoku: [UN News](https://news.un.org/en/story/2023/01/1132702); furkreja: na otoku raste v večjih sestojih ([članek »Cap Verde and its succulents«, 2015](https://cactus-aventures.com/Articles%20of%20interest/Other%20Succulents%20PDF's/Cap%20Verde%20and%20its%20succulents_Cact-Av%20ENG108-2015..pdf)), steblo do 7,5 m ([Wikipedia](https://www.wikipedia.org/wiki/Mauritius_Hemp)) oziroma do 8 m ([Kanarski register vrst](https://www3.gobiernodecanarias.org/aplicaciones/redexos/especies/130/pdf)). Viri so bili brani prek povzetkov iskanja, ker so strani iz okolja nedosegljive. Fotografij ni bilo.
- **Ni dodano**: od vetra nagnjena drevesa (za ta otok ni najdenega vira); gostejši oblak na grebenu (izbira uporabnika, skupna datoteka).
- **Hitrost na NIZKI**, isti računalnik, stoječ avto, mediana treh izmenjav, `main` → zdaj: 475 m 103 → 98 ms, 1205 m 109 → 112 ms, 3000 m 119 → 106 ms, 3640 m 118 → 111 ms; klici 120/115/109/111 → 111/108/107/108.
- **Pogledano**: podnevi in v dežju 60, 150, 250, 4100 in 4800 m, podnevi še 1500, 2250, 3300 in 5000 m. V dežju je razlika majhna, daljna pobočja zakrije megla. Ni pogledano: mrak, noč in celotna proga.
- **Še šibko**: velika daljna pobočja (1500–2250 in 4700–4800 m) so še vedno precej enolična.
- **Orodje**: `poti`, `potoki` in `njive` so izpeljani iz OSM z enkratno skripto; `tools/santoantao/build.py` jih še ne zapisuje, zato jih je treba ob novem zagonu orodja ohraniti.

## Videz, krog 5: materiali od blizu (28. 12. 2026)

Osnova je krog 4 (`c629c2248`). Spremenjen je samo `js/world-santoantao.js`; podatki proge, trki in lege predmetov so enaki, oglišč in klicev risanja ni nič več.

- **Tlakovci**: tri vrste bazalta (gost modrikasto siv, preperel rjavkast, malo rdečkaste žlindre z luknjicami), vrh vsakega kamna je iz dveh ploskev. Prej so bili skoraj enobarvni.
- **Podporni zidovi in zidci**: kamni imajo nagnjene ploskve, svetlo sive in oker zaplate lišajev; pobeljeni zidci imajo sledi umazanije. Zidovi v senci so podnevi sivo rjavi, prej turkizni (dodana je topla svetloba, odbita od tal; v dežju je ni).
- **Skale**: temne sledi vode in svetli lišaji na navpičnih ploskvah; na višjih kakovostih še drobno zrno do 45 m od kamere.
- **Naravni rob ob cesti**: kjer ograje ni, jarka ob cesti ni več (`API.sled` z `main`); bankina se tam z neravno mejo prelije v pobočje. Prelivni del ima isto barvo, svetlost in delež skale kot pobočje. Prva različica (`dca81d39c`) je imela tam temen raven pas z ostrim robom (54 m pred startom, 1076 in 2196 m; pregled K979): faktor svetlosti 0,8 namesto 0,911, temna barva dna jarka in delež skale samo po naklonu, brez skale z zemljevida.
- **Hitrost, SREDNJA in VISOKA**: podnevi sega polni izris tal do 18 m od kamere, do 26 m preide v preprostejšega. V dežju preide že pri 12 m, od 70 do 85 m ostanejo samo še toni; tudi bankina (od 18 m) in listje sta tam preprostejša, ker jih zakrivajo dežne črte in meglica. Tla se narišejo za cesto, rastje in robovi za tlemi, daljna pobočja zadnja. Na SREDNJI se lise na bankini in tlaku berejo iz manj slik kot na VISOKI (nekoliko drugačne lise, ista barva). Cena: pobočja nad ~30 m od kamere imajo manj oranžnih zaplat gole zemlje (najbolj pri 3640 m).
- **Ocene, ne meritve**: deleži vrst bazalta, količina in barva lišajev, sledi vode, toplina odbite svetlobe. Fotografij ni bilo. Ni dodano: mah ali trava med tlakovci (ni najdenega vira).
- **Čas sličice proti `main`** (`88f007878`; programski izris, »Grafika: Normalno«, stoječ avto, izmenični teki). Najprej cela proga na 100 m (51 mest, en tek), nato ponovitev mest, ki so bila tam nad +10 % (6 krogov; pred startom v dežju SREDNJA 16, s cenejšimi sencami 10). Raztros enega teka je tudi 20 %. Na pravi grafični kartici ali telefonu ni merjeno.

| Nastavitev | Mediana proge, suho | Mediana proge, dež | 54 m pred startom, suho | 54 m pred startom, dež | 200 m, suho | 200 m, dež |
|---|---|---|---|---|---|---|
| NIZKA | −24 % | −26 % | pod +5 % (en tek) | pod +5 % (en tek) | pod +5 % (en tek) | pod +5 % (en tek) |
| SREDNJA | −11 % | −9 % | 0 % | **+10 %** | +2 % | +2 % |
| VISOKA | −12 % | −15 % | +5 % | +5 % | +2 % | +1 % |
| SREDNJA, cenejše sence | −11 % | −14 % | 0 % | +4 % | +5 % | −10 % |

  Vrednosti pri 54 in 200 m so mediane; pri šestih krogih se med ponovitvami razlikujejo za do 8 odstotnih točk. Najdražje mesto je 54 m pred startom v dežju. Največ klicev risanja in tisoč oglišč: NIZKA 161 in 605, SREDNJA 244 in 897, VISOKA 282 in 1081 (`main` 172 in 695, 250 in 1030, 320 in 1259).

- **Pogledano**: podnevi 100, 1300, 3000 in 3640 m, v dežju 54 m pred startom ter 100, 1300, 3640 in 4100 m, na NIZKI podnevi 100 in 4100 m. Po popravku pasu: 54 m pred startom, 1076 in 2196 m na vseh treh ravneh, suho in dež, ter cela proga na SREDNJI podnevi na 100 m in v dežju na 200 m (0–4900 m): pasu ni. Ni pogledano: mrak in noč.
- **Še šibko**: kamni velikega podpornega zidu pri 1300 m so precej enakomerni; na NIZKI so na vrhu zidcev drobne črne pike (že v krogu 4).

## Videz, krog 7: deset najšibkejših mest (29. 12. 2026)

Osnova je krog 6 (`94e161b7f`). Spremenjen je `js/world-santoantao.js`; trasa, višine, trki in lege predmetov so enaki, klicev risanja in oglišč ni nič več.

1. **Mrak (3640 m, 54 m pred startom)**: tlak in senca sta bila močno modra. Ob nizkem soncu osvetljuje senco sij polovice neba, ne samo modrina nad glavo: sivi tlakovci ostanejo sivi.
2. **NIZKA, daljna pobočja (3000 m, 2530 m)**: bila so gladka, bledo zelena, s stopničastim robom. Zdaj imajo lise trave in zemlje ter temnejšo skalo na strminah (eno branje slike na točko).
3. **NIZKA, megla (1205 m, 2530 m suho; 1205–4100 m dež)**: bližnji teren je bil pri ~200 m povsem bel, pobočja za njim pa temna z ostrim robom. Zdaj imata oba isto meglico, kot na SREDNJI in VISOKI. Višine terena niso spremenjene.
4. **Zima**: tla, bankina in daljna pobočja so bila delno bela, delno poletna. Zdaj je sneg ena odeja, na strminah gleda skala, cesta je splužena z neravnim robom. **Na otoku v resnici ne sneži**; sneg je samo posledica izbire letnega časa v meniju. Ali naj proga zime ne ponudi, je odločitev uporabnika (`docs/tropi-brez-zime.md`).
5. **Slamnate lise na bankini (2530, 3640, 3900 m)**: rumeni otoki trave so bližje barvi okolice.
6. **Krpe asfalta na tlaku (1076, 1300, 2530, 3640, 3900 m)**: ravni sivi pravokotniki in zalite razpoke na ročno položenem tlaku ne sodijo. **Ostanejo**: odstranitev (`out.wearBare = () => true`) je preizkušena in dobra na pogled, zahteva pa še vnos proge v seznam `NO_WEAR` (`tests/browser/gfx.test.mjs`) in novo referenco sveta, torej skupne datoteke.
7. **Vijuge na pobočjih (3640 m)**: ozke temne črte jarkov so širše, mehkejše in pretrgane.
8. **Podporni zid (1300, 4700 m)**: kamni so različno veliki, prej skoraj enaki.
9. **Grmi v jarkih**: manj zgoščeni v črte.
10. **Dokument**: vrnjene so tri manjkajoče slike (`faza3-2312`, `vprasanje-3640-2312`, `zid-3640-pred-po`) iz stare veje.

Viri: brez novih; barve in velikosti kamnov ter meglica so ocene, ne meritve. **Še šibko**: oranžne črte na policah pri 3640 m; svetle sence snega na NIZKI so precej modre; rob splužene ceste je nekoliko pravilen.

**Čas sličice** proti osnovi `94e161b7f` (programski izris, stoječ avto; vsak zagon v svežem brskalniku, 6 parov, vrstni red strani se menja; povprečje zagonov ± standardna napaka). Osnova proti osnovi pri 200 m: −0,2 ± 1,6 %.

| Raven | Vreme | Mesto | Zagonov | Razlika |
|---|---|---|---|---|
| NIZKA | suho | 200 m | 10 | +7,8 ± 1,1 % |
| NIZKA | suho | 4100 m | 6 | +5,7 ± 2,6 % |
| NIZKA | dež | −54 m | 6 | +5,2 ± 4,2 % |
| NIZKA | zima | −54 m | 10 | +4,5 ± 1,8 % |
| SREDNJA | suho | 4100 m | 6 | +2,6 ± 1,8 % |
| SREDNJA | dež | −54 m | 6 | +0,1 ± 0,7 % |
| VISOKA | suho | 3640 m | 6 | −1,1 ± 1,4 % |

Pri 200 m na NIZKI stanejo skoraj vse daljna pobočja (brez njih +3 %). Na pravi grafični kartici ali telefonu ni merjeno.

## Popravek: branje slik v pogojih (29. 12. 2026)

Osnova je sveženj 11 (`5ae43fed5`). Spremenjen je samo `js/world-santoantao.js`, videz naj bi ostal enak. Slika, prebrana v pogoju, ki ne velja za vse štiri točke bloka, ima lahko ob robu pogoja napačno raven podrobnosti.

- **Drobno zrno skal** (SREDNJA in VISOKA): koraki do sosednjih točk se izračunajo pred pogojem (`textureGrad`; WebGL 1 bere kot prej).
- **Pobočja** (SREDNJA in VISOKA) in **bankina v dežju** (VISOKA, meja 18 m): sliki se na prehodu prekrivata, zato rob pogoja nikoli ne pade tja, kjer se slika vidi v celoti.
- **Ostaja**: trde menjave smeri slike (bankina na NIZKI, strma daljna pobočja), kjer je rob že v sami sliki; popravek bi NIZKO upočasnil, ta pa nima rezerve.

## Tretja faza (23. 12. 2026)

Vsa proga za avtom, posnetek na 50 m v obe smeri podnevi, pred popravki in po njih (200 parov); ponoči in v dežju devet mest (200, 640, 1300, 1660, 2450, 3640, 3800, 4650, 4900 m) v obe smeri. Os, širina in višina ceste ter črta za trke so enake (primerjava vseh polj proge pred popravkom in po njem).

![Prej in potem pri 1300, 3200 in 4700 m](../slike/santoantao/faza3-2312.webp)

1. **Teren je bil zamaknjen za 10 m proti zahodu in severu** (pol celice mreže): `tools/santoantao/build.py` je računal višine v sredini celic, igra pa jih bere v ogliščih. Vir: Copernicus DEM GLO-30, primerjava v 662 točkah ob cesti: standardni odklon razlike prej 12,0 m, zdaj 1,6 m, zamik 0. Popravljena sta izhodišče `dem` v `js/tracks/santoantao.js` in orodje.
   - Posledica: narisani zid stoji tam, kjer teren ob cesti res pada. Nov je levo pri 455–461, 1295–1325, 2443–2469, 2955, 3139–3259, 3321–3361, 3763–3811, 3943–3971 in 4027–4057 m; ni ga več levo pri 4387–4413 ter desno pri 943–945 in 4645–4683 m. Črta za trke je enaka, spremenili pa so se prevrnljivi smerni stebrički (4 kg), ki stojijo samo tam, kjer ni zidu: devet jih levo ni več (1295, 2445, 3145, 3195, 3245, 3345, 3795, 3945, 4045 m), trije so novi (levo 4395 m, desno 945 in 4645 m); skupaj 71, prej 77. Skale in grmičevje so drugje razporejeni.
2. **Podporni zidovi**: kamen je bil po višini raztegnjen v navpične črte (kot deske); zdaj je enako velik v obe smeri (1290–1350, 1650–1660, 4650–4750 m).
3. **Temni pasovi na pobočjih**: samodejna senca ob vznožju predmetov se je risala tudi po strmih delih terena (61 pasov, zdaj 0).

Pogledano in ni napaka: tabla in terasi razgledišč stojijo na tleh; v OSM (prenos 23. 12. 2026) do 150 m ni stavb, do 300 m ne vpisanih zidov.

**Konec zidu pri ~3640 m levo** (tik pred 4. serpentino): zid na podpornem zidu se je obrnil sam vase in se s kavljem pogreznil v bankino. **Odločeno 24. 12. 2026: B**, sklenjen zid v gladkem loku okoli notranjosti. V `def.walls` sta dva nova vnosa (3632–3678 m levo 2,0 m od roba ceste, vrh loka 3656–3660 m 2,5 m; prehod 36 in 8 m). Številke so **ocena** po izbrani sliki, ne meritev v naravi.
   - Premakne se tudi mesto trka: prej je bila črta 5,2–10,5 m od roba, zdaj 2,0–3,1 m (3624–3686 m). Izmerjeno: narisani zid stoji na vseh 19 preverjenih mestih (3620–3692 m) 0,15 m za črto trka, kot drugod na progi; avto, potisnjen v zid na 8 mestih, se ustavi ob novi črti. Vseh sedem simuliranih scenarijev (`tests/lib/sim.js`) je enakih kot prej. Celoten premik s prehodoma: 3598–3712 m, trčna črta s 15 na 6,5 m od osi. Razlog je odločitev O-23-46 (`santoantao-zid-3640` = B), commit 8b8f91fa; vira za lego zidu v naravi ni (v OpenStreetMap ga ni).
   - Slika prej in zdaj: `docs/slike/santoantao/zid-3640-pred-po.webp`. Spodaj je stanje pred popravkom.

![Konec zidu pri 3640 m](../slike/santoantao/vprasanje-3640-2312.webp)

Ni preverjeno: ostala proga ponoči in v dežju; migotanje med vožnjo; stopničasti obrisi daljnega terena (~2300–3250 m). Obremenitev telefona: 146 klicev in 463 tisoč oglišč v povprečju, največ 161 in 603 tisoč (`tests/browser/perf.test.mjs`, v meji).

Podatke proge pripravijo orodja `tools/proga-podatki.py` (nastavitve v `tools/santoantao/config.json`), `tools/santoantao/build.py` (`python3 -I tools/santoantao/build.py`: podatkovni blok in višine `SANTOANTAO_H` v `js/tracks/santoantao.js`; `--png` načrt in profil) in za drevesa ob cesti `tools/santoantao/krosnje.py` (`python3 -I tools/santoantao/krosnje.py`: `krosnje.png` in blok krošenj `ch` v `js/tracks/santoantao.js`; `--zapisi` samo blok). Vire glej v `README.md` pod »Zasluge«.

- **Izletna cona** (izmerjeno v igri 23. 12. 2026: `node tools/izletna-cona.js santoantao`): pregrada do 3 m od roba asfalta na 24 % dolžine (levo 9 %, desno 15 %, obe 0 %; povprečno 7,5 m od roba), manj kot polovica: izletna cona je.
