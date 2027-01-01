# Sa Calobra, Španija (dirka, spust proti uri, promet, policija)

[← Vse proge](../../README.md#proge) · proga `sacalobra` (`js/tracks/sacalobra.js`)

Cesta Ma-2141 proti morju v Sa Calobri na Mallorci (gorovje Serra de Tramuntana), njenih ~5 km v pravem merilu, **navzdol** (`def.descent`). Proga se začne tik pod prelazom Coll dels Reis (679 m, 39,8317° S, 2,8164° V), 55 m za startom zapelje čez kamniti most v **»kravatnem vozlu«** (Nus de sa Corbata), naredi zanko in gre ~200 m za startom pod mostom, čez katerega je pravkar pripeljala. Nato se spusti po dvanajstih serpentinah med sivimi apnenčastimi stenami, mimo izvira Font de sa Mata, čez suho strugo Torrent d'Es Racó, ob starih suhozidnih terasah in skozi skalna vrata med dvema pečinama do cilja 337 m nad dolino Sa Calobre (39,8345° S, 2,8068° V): 4,92 km in 342 m spusta (povprečno 7,0 %). Za ciljem cesta pelje še ~190 m navzdol, kjer avti po cilju zapeljejo na svoja mesta. Kartica proge je ena, na njej pa je stikalo **Dirka / Kronometer / Promet / Policija** (kot na Bâlei in Izoardu):

- **Dirka**: 21 tekmecev (v meniju *Opponents* od 0 do največ 90: za ciljem je premalo ceste, `maxRivals`), start tik pod prelazom, en spust do cilja. Pod mestom so prevoženi kilometri in nadmorska višina, po cilju vsak avto zapelje na svoje mesto ob cesti. Kvalifikacij ni (odprta cesta).
- **Kronometer** (spust proti uri): sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica najboljših 10, duh in medalje (zlata 2:57, srebrna 3:05, bronasta 3:19, v dežju 3:30 / 3:40 / 3:57; zlato je čas relijskega avta na avtopilotu, kot na Bâlei).
- **Promet**: dvoboj z enim tekmecem po odprti cesti, po kateri poleti vozijo turisti proti zalivu: veliko avtomobilov (mnogo izposojenih), turistični avtobusi in kombiji, motoristi, tovornjakov skoraj ni; v obe smeri zelo veliko kolesarjev v skupinah. Kolesarji navzdol so na tej progi hitri kot avti, navzgor počasni (`def.descent`, `Traffic._dn`).
- **Policija**: beg pred policijo navzdol (pregon se začne že na štartu, pobegneš čez cilj). Patrulje imajo ob bokih generičen napis POLICÍA (brez imena ali znaka katere koli službe), v rezultatih pobega piše »Mimo serpentin v …«.
- **Kravatni vozel**: cesta se v zanki vrne pod samo sabo; most je kamnit lok z vencem, svodom in oporniki (proga ima dve ravni, ki ju igra najde iz višin: `Track._findCrossings`; ob mostu ima cesta na obeh ravneh zidce na obeh straneh). Ko pelje avto pod mostom, se vozišče mostu in njegov zidec pobledita (kot pri predorih, `dyn.tunnel`), da kamera za avtom vidi avto.
- **Serpentine**: igra jih šteje od zgoraj (Serpentina 1–12; zanka vozla ni šteta). Pred vsako serpentino stoji opozorilni trikotnik z zavito puščico (brez številke serpentine), na zunanji strani so španske table z belimi puščicami na modrem. Pod uro se izpišejo z višino (Serpentina 1 · 622 m … Serpentina 12 · 426 m), še Nus de sa Corbata, Font de sa Mata, Torrent d'Es Racó, Skalna vrata in cilj (Nad Sa Calobro · 337 m); komentator ima na tej progi svoje stavke ob startu, ob cilju, ob pobegu in v vsaki serpentini.
- **Oblika in višine**: sredinska črta je iz OpenStreetMap (prek Overture Maps; zglajena, kraka serpentin vsaj 13 m narazen, najožja serpentina ima polmer ~6,5 m). OpenStreetMap nima podatka o širini ceste; v igri je cesta široka 9 m (prava je široka ~5–6 m), da je prostora za 22 avtov. Višine so iz višinskega modela Copernicus DEM GLO-30, očiščene (drseča mediana, monotono navzdol, glajenje): naklon je na krakih med serpentinami največ 12 % (v povprečju 6,8 %), serpentine so položnejše (5,6 %); od 23. 12. 2026 cesta na 1950–4100 m sledi modelu (»Višine po modelu«); v vozlu je med voziščem mostu in cesto pod njim vsaj 7,5 m višine.

Okolica (gradi jo skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.sacalobra`; teren s pomožnimi funkcijami Vršiča in Los Caracoles):

- **Poletje v Tramuntani**: jasno, vroče popoldne, sonce nizko z zahoda nad morjem. Sive apnenčaste stene in skale (ponekod okraste), med njimi suha sredozemska makija (temni grmi), šopi trave càrritx na suhi travi, alepski bori in črnike niže v dolinah, rdeča zemlja (terra rossa) na brežinah ob cesti, malo cvetja; snega ni (raba tal iz ESA WorldCover, satelitskih posnetkov Sentinel-2 in karte višin krošenj: drevesa pod 3,5 m so grmi). Barve tal so iz satelitskega posnetka Sentinel-2 (30. 6. 2025), s senčenjem terena ob času posnetka odstranjenim.
- **Grmovje**: makija in càrritx stojita samo do ~110 m od ceste (obremenitev telefona), dlje ostane le barva tal.
- **Cesta**: bela prekinjena sredinska črta (3,5 m črta, 9 m presledek, kot v Španiji; v serpentinah neprekinjena; v petlji vozla na 61–215 m je ni, OpenStreetMap `lane_markings=no`, »Tretja faza«), bele robne črte, ob robu **nizki kamniti zidci** namesto jeklenih ograj (kot na pravi cesti), kamniti podporni zidovi pod robom zgornjega kraka med serpentinami (od 23. 12. 2026 visoki največ 4 m, »Popis 23. 12. 2026«), beli smerni stebrički; nobenih imen podjetij ali znakov služb. Zidci stojijo na obeh straneh skoraj povsod (uporabnik 13. 11. 2026: »ta proga naj ima skoraj vedno ograjo na desni in levi edino kadar je pod strmim hribom tam naj nebo ograje«); ni jih samo pod strmim pobočjem (teren 8 m za črto ograje > 1,5 m, 12 m za njo > 3,5 m nad cesto, vsaj 16 m), na koncih in pod lokom mostu. Tam je rob brez jarka in za črto mehak hrib (`def.hills`, kot na Chapman's Peaku; zapiše ga `node tools/sacalobra-hribi.mjs` po spremembi terena, ceste ali zidcev, `tests/browser/world.test.mjs` preveri), zato nevidne stene ni; padca čez rob ni (samo Killar).
- **Stranske ceste** (paket Realizem E, samo videz; OpenStreetMap, ODbL; `def.stranske`, `World.cesta.stranske` v `js/world-prelaz.js`): pri ~178 m se z leve priključi servisna cesta (dovoz, 3,6 m), brez talnih črt. Kamniti zidec in bela robna črta sta na ustju prekinjena, čez odprtino stoji vrsta oranžnih stebričkov. Nevidna ograja ostane, nihče po njej ne vozi; druge ceste iz OSM so poti ali predaleč od proge.
- **Pečine, terase in suhi zidovi** (`js/world-sacalobra.js`): pečine iz OpenStreetMap (`natural=cliff`, 18 črt do ~220 m od ceste, tudi ob skalnih vratih) so sive apnenčaste stene s temnejšimi progami in okrastimi madeži, rahlo nagnjene nazaj, z vrhom iz golega kamna, kjer se vrh nadaljuje v pobočje, pa z malo makije; visoke so nekaj več kot pol padca, ki ga pokaže višinski model Copernicus DEM GLO-30 (4–18 m). Ob njih so (izbira uporabnika b, 23. 11. 2026) še suhozidne terase (`barrier=retaining_wall`, 72 zidov, 1,2–2,2 m, za zidom ravna polica) in kamniti zidovi med polji (`barrier=wall`, ~1,2 m). Vse je samo za videz, vožnja in `def.hills` sta ista: kar bi stalo preblizu ceste (1,2 m za zidcem, 7 m pod strmim hribom, na koncih in ob parkiriščih), se odmakne ali izpusti. Približki: višine teras in zidov niso izmerjene (OpenStreetMap jih nima), oblika pečin je poenostavljena.
- **Ob vozlu**: parkirišča z avtomobili in nekaj stavb (obrisi iz OpenStreetMap, generične, brez imen in napisov). Manjši daljnovod (potek iz OpenStreetMap) teče ~250 m zahodno od spodnjega dela ceste.
- **Obzorje**: onstran pasu ob cesti pravi teren ~9 km naokoli (Copernicus DEM, mreža 250 m): vrhovi Tramuntane, morje na severu (globoko modro); daljni griči so v gostejši meglici kot na alpskih prelazih (`far.hz`), da se ujemajo z meglico bližnjega sveta.
- **Dirka**: start z lučmi, modri portali kontrolnih točk z višino, cilj FINISH s tablo SA CALOBRA in višino, transparent CARRETERA DE SA CALOBRA · MA-2141 · SERRA DE TRAMUNTANA (samo zemljepisna imena in številka ceste), pisane zastavice ob štartni vrsti, redke skupine gledalcev ob startu, cilju, kontrolnih točkah in serpentinah.
- **Fotografije**: fotografij z istih mest seja ni primerjala, zato je videz (apnenec, makija, kamniti zidci, most v vozlu) narejen po podatkih (OpenStreetMap, Sentinel-2, ESA WorldCover) in splošnem poznavanju kraja.
- **Obcestje po OSM** (`js/world-sacalobra-obcestje.js`, 21. 12. 2026; `Render.world.sacalobraRoadside`): kar ima OpenStreetMap do ~60 m od ceste in igra še ni imela. Znaki omejitev: 30 pred mostom (16 m, desno) in pri izhodu iz vozla za vožnjo navzgor (222 m, levo), modra priporočena 50 pri izhodu (222 m, desno) in za mostom navzgor (34 m, levo); `maxspeed`, `maxspeed:advisory`. Omejitev 18 t velja na vsej cesti, zato ob vozlu nima znaka. Uhojeni poti: k razgledišču ob parkirišču (w426997835) in camí de sa Barra pri serpentini (~3480 m, w641474168). Gorska pot iz vozla (w683649054, `trail_visibility=horrible`, `trailblazed=cairns`) ima samo štiri kamnite možice. Vse je za zidcem, brez trkov, v kosih scene (brez novih klicev risanja); fizika, robniki in izletne cone so nespremenjeni. Približki: mesta znakov (OSM ima samo odseke; pred mostom prestavljeni, ker tla za zidom padejo 7 m), širina poti 0,9 m, razmik možicev 11 m. OSM nima širine ceste, ograj ne opreme razgledišč, zato ni nič dodano. Odprto: sredinska črta v vozlu (OSM `lane_markings=no`, 62–214 m), ko bo na `main` `noCentre` iz #1808.
- **Približki**: drevesa, grmovje, rastline, skale in gledalci so razporejeni po rabi tal, višini in naklonu, ne po resničnih legah. Most je generičen kamniti lok (pravi most v vozlu je kamnit lok iste vrste, mere so iz višin ceste). Stavbe so generične.
- **Pravno**: cesta je znana s kolesarskih dirk in priprav kolesarjev; v igri in opisih ni nobene omembe dirk, kolesarjev, ekip ali oseb, ne imen lokala in kioskov ob vozlu. Samo zemljepisna imena (Sa Calobra, Coll dels Reis, Nus de sa Corbata, Font de sa Mata, Torrent d'Es Racó, Els Castellots, Replà de sa Neu, Serra de Tramuntana, Mallorca) in številka ceste (Ma-2141).

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py sacalobra --zapisi`; prepiše tudi `SACALOBRA_H`, zato je treba po njem višine na 1950–4100 m znova prilagoditi, glej »Višine po modelu«; nastavitve v `tools/proga/proge.json`, opis v `tools/proga/README.md`). Vire glej v `README.md` pod »Zasluge«.

- **Izletna cona** (izmerjeno v igri 2. 12. 2026: `node tools/izletna-cona.js sacalobra`): pregrada do 3 m od roba asfalta na 59 % dolžine (levo 31 %, desno 34 %, obe 6 %; povprečno 6,1 m od roba), več kot polovica: **obstoječa izjema izletne cone** (proga je že na `main`, ostane nespremenjena, odločitev O-2-1; ni napaka).

## Raziskava za dodelavo (28. 11. 2026, `dodelava/sacalobra`)

- **Lega:** Ma-2141 od Coll dels Reis (~680 m) do zaliva Sa Calobra, Escorca, Serra de Tramuntana (Mallorca, Balearski otoki). Cesta je bila odprta leta 1933. Na 4,9 km pade za ~340 m, ima 12 serpentin in »vozel«.
- **Vozel (Nus de sa Corbata):** zanka za 270°, v kateri gre cesta po kamnitem obokanem mostu čez samo sebe in pod njim spet ven. Pri vožnji navzdol je to na začetku: po podatkih proge so most d ≈ 30 m, zanka d ≈ 30–170 m in križanje pri (-34,-40).
  - Javni opisi omenjajo, da most kot vrata uokvirja goro na drugi strani, da je prostora za postanek malo in da se pred morjem odpre pogled na golo skalo.
  - Po DEM (Copernicus GLO-30, 32 m) je sredina zanke ~1–3 m nad cesto. Model sredine ne loči. Raba tal (Overture/OSM, 16 m) kaže makijo (2) in suho travo (0).
  - V igri je zato sredina zanke **nizka, zaprta apnenčasta gruda** (~3 m, zaobljeno teme z lišaji in malo garige), okoli katere teče cesta. Obris je črta ceste iz OSM, pomaknjena ~8,5 m navznoter, za zid; vznožje sledi javnemu višinskemu modelu. Skala in njena višina sta približek po javnih opisih in rabi tal: OSM tam skale ne riše.
- **Podnebje:** sredozemsko; poletja suha in vroča, deževje jeseni in pozimi. Zgoraj občasno megla, sneg redko.
- **Kamnina in tla:** sivi jurski apnenec Tramuntane s kraškimi žlebiči in temnimi progami vode; rdečkasta prst le v žepih.
- **Rastje:** zgoraj črničevje in alepski bor, niže makija in gariga (dišeča zelišča, pritlikava palma), med serpentinami gola skala.
- **Gradnja ob cesti:** suhozidni zidovi in robniki iz apnenca, kamniti most vozla, redki parkirni žepi, terase ob dnu (OSM `barrier=retaining_wall`).
- **Viri:** OpenStreetMap (ODbL 1.0, cesta, skale, zidovi); Copernicus DEM GLO-30 (© DLR/ESA, prosta licenca Copernicus); Overture Maps (ODbL, raba tal); javni opisi: en.wikipedia.org/wiki/Sa_Calobra (CC BY-SA 4.0) in turistični opisi ceste (samo dejstva, brez besedila). Gostitelji es.wikipedia.org, mallorca.com in dangerousroads.org iz okolja niso dosegljivi (omrežje).
- **Narejeno (dodelava):** v `js/world-sacalobra.js` je v zanki apnenčasta gruda (`KNOT`, `knot`): štirje sklenjeni obroči od vznožja do temena, brez hrbtov in vrzeli, v istih kosih scene kot pečine iz OSM, zato brez novih klicev risanja. Prej (do 22. 12. 2026) je bila zgrajena kot pečina; narisal se je samo del obroča (17 od 28 postaj), hrbti pa so se v ozkem obrisu stekali v isto točko. V `def.fly` je preletni seznam: start, vozel, serpentine 1, 5 in 8, Skalna vrata, cilj. Slike pred/po so v `docs/slike/dodelava/sacalobra-pred.webp` in `-po.webp` (kamera za avtom, 20 m za startom; še s staro obliko), zaprta gruda je v `docs/slike/svezenj-h/sacalobra-70m-pred-po.webp` in `sacalobra-170m-pred-po.webp`.
- **Narejeno (dodelava, 8. 12. 2026, croatiadata):**
  - **Odmev** (`def.echo`, `js/sfx.js`): ob apnenčastih stenah se zvok motorja odbija. Pasovi so izmerjeni iz pečin OSM (`natural=cliff`) v `js/world-sacalobra.js`: stena vsaj 5 m visoka, do 45 m od ceste. Jakost raste z višino stene in pada z oddaljenostjo. Najmočnejši so pasovi pod prelazom, pri Serpentinah 3–4, pod Els Castellots in pred ciljem pri Skalnih vratih.
  - **Živali** (`def.zivali`): podivjane koze na policah in v makiji, kot so značilne za Tramuntano, ter ovce na starih terasah. Ob cesti sta kamnito korito in smerokaz pešpoti.
  - **Vreme**: dež je redek (`rainP` 0,15), ker so poletja suha in dežuje jeseni in pozimi. Nebo je jasno, z redkimi tankimi oblaki (`cloudTh` 0,15).
  - Številk ovinkov (`turnNos`) ni, ker za pravo število ovinkov ni vira. Serpentine 1–12 igra že šteje.

## Dan dirke (9. 12. 2026, jure.kopac26, `js/world-sacalobra-dan.js`)

- Viri: mednarodna pravila za kontrolne znake (premer 70 cm: rumen začetek cone, rdeč kontrola, bež konec, ~25 m narazen; rumen ~100 m pred letečim ciljem, stop ~200 m za njim); navodila za redarje (oranžni jopiči, rdeč trak, kjer gledalci ne smejo stati); OSM za cesto Ma-2141. Fotografij nismo uporabili.
- V resnici se vozi navzgor (od pristanišča do Ma-10), v igri navzdol: razporeditev je postavljena na začetek in cilj igre.
- Zapore na obeh koncih (znak prepovedi, jeklene ograje), znaki na drogovih, rdeč trak, redarji, vozilo organizatorja z rumeno lučjo; vse za zidci, brez trkov, brez novih gledalcev, brez napisov.
- Možnosti `?dan=a|b|c|0`; kartica `sacalobra-dan-dirke`: uporabnik je 14. 12. izbral 2 (`b`, redar pri vsakem ozkem ovinku, trak tudi na notranji strani), zdaj privzeto. Obremenitev (14. 12.): klici 291 → 291, oglišča 855,3k → 859,0k.

## Popis 23. 12. 2026

Popis po odsekih 200 m, levo in desno do 60 m (issue #1627, komentar 7974529423). Vožnja je ista: potek, višine, širina in meja vožnje so v igri pred in po številčno enaki. Slike: `docs/slike/popis-2312/`.

- **Zidovi med kraki** (odločitev uporabnika 23. 12.): največ 4 m; prej so bili po pravilu v kodi visoki do ~31 m, OpenStreetMap pa tam zidov nima. Pod zidom je strma brežina iz skale in grmičja do spodnjega kraka (`bkCap`, `bkTol`, `bkRock` v `js/world-prelaz.js`). Najbolj vidno pri 514–538, 598–626, 1718 in 3278–3446 m desno ter 1422–1574 m levo.
- **Luknja v brežini 2650–2718 m desno** (pregled #2098; vidna s spodnjega kraka 2760–2820 m): vmesna polica brežine je na skoraj navpičnem odseku segla čez dno, spodnja ploskev je bila zato previsna in se ni narisala. Polica zdaj ostane pred dnom (`bkEven`, samo Sa Calobra).
- **Table v brežini** (pregled #2098): kjer je med krakoma zid, so table stale na tleh spodnjega kraka, 7–15 m pod svojo cesto, nova brežina pa jih je zasula. Vseh 7 takih (opozorilne pri 676, 2648 in 3386 m desno, puščice v ovinku pri 780, 2048, 2752 in 3018 m levo) je zdaj pritrjenih na zunanjo stran zidu ob svoji cesti, tik za ograjo (`bkSign`, samo Sa Calobra). Trki so enaki.

Najdeno, a nespremenjeno:
- Bela sredinska črta: OpenStreetMap ima na odseku 62–214 m `lane_markings=no`, drugod podatka ni. Stikalo `noCentre` je v drugi zbirni veji; ko pride na `main`, ga tu uporabi.
- Konec zidu pri 636 m desno ima vidno režo. Skale pri 1360 in 2590 m desno so videti kot ravne prizme.
- Višine 1950–4100 m so nad modelom Copernicus GLO-30 (tu je pisalo 14–26 m; napačno odčitano). Popravljeno isti dan, glej »Višine po modelu«.

Ocena 1–5 (lastna, brez neodvisnega pregleda): cesta 3 (sredinska črta, zgoraj), obcestje 4 (prej 3), stavbe 5, rastje 4, teren 3 (prej 2; višine, zgoraj; stanje pred »Višine po modelu«).

## Druga faza 23. 12. 2026 (bolj podobno resnici)

Prevožena vsa proga (kamera za avtom, 0–4950 m; pred popravki posnetek na ~100 m, po njih na 200 m in na popravljenih mestih) in primerjana z OpenStreetMap (ODbL 1.0) in Copernicus DEM GLO-30. Slike pred/po: `docs/slike/sacalobra-realizem-2312/`. Os, višina ceste in meje vožnje so v igri pred in po številčno enake; stikali `cragSit` in `bkEnd` v `js/world-prelaz.js` veljata samo za Sa Calobro.

Popravljene napake v risanju:
- **Skale so visele v zraku** (`cragSit`): kamen je stal na višini tal pod svojo sredino, zato je na strmini na spodnji strani visel (od 870 kamnov 549 za več kot 2 m, največ 22 m). Zdaj stoji na najnižjih tleh pod svojim obrisom. Najbolj vidno pri 500 in 2150 m desno, 1250 m levo, 3700 m desno.
- **Konci zidov in brežin** (`bkEnd`): zid in brežina gresta na koncu v tla; na stiku brežine in globokega zidu ni več svetlega »rezila« in reže (772 in 836 m, 1572–1580 m levo, 2934 in 3440–3450 m desno).
- **Prosti konec zidu** (`wlEnd`, ~800 m): zid se je pri padcu 2,6 m odrezal in ob njem je stala temna plošča. Zdaj teče naprej, dokler so tla več kot 0,5 m pod cesto, in se izteče v bankino. Samo risanje; `def.hills`, ograje in trki so enaki.
- **Temni trikotni pasovi** na brežinah in žarki na bankini v vrhu serpentin: ena osvetlitev na ploskev (najbolj vidno 500–626 m desno).

Primerjava z OSM: nič dokazano manjkajočega. Od 12 znakov za nevaren ovinek (`hazard=curve`) jih igra pokrije s trikotnikom pred vsako serpentino; položaj posameznega znaka ni bil primerjan.

Najdeno, a nespremenjeno:
- **Višine (odločeno 23. 12. 2026: B, glej »Višine po modelu«; številke v tej točki in graf so prevelike):** cesta v igri je na 1950–4100 m v povprečju 17 m nad GLO-30 (največ 28 m pri ~3310 m), na 0–1950 m 6 m, na 4100–5000 m 8 m; graf `visine-glo30.webp`. Model strma pobočja zgladi, zato to ni dokaz napake. **A:** pusti, dokler ni natančnejšega javnega španskega modela (priporočeno). **B:** spusti cesto proti GLO-30; spremeni vožnjo (klanci) in golden.
- Domneve brez vira: zobat rob terena ob koncih zidov (mreža 5 m; 836 in 1590 m levo), reža ~1,5 m v terenu pred zidom pri 636 m desno, skale kot ravne prizme (600 m levo, 1360 in 2590 m desno), grmi skozi zidec pri 3600 m desno.
- Natančnejši španski model višin (IGN, ICGC, IDEIB) iz okolja ni dosegljiv (omrežje).

Obremenitev (šest vzorcev, telefon, pred → po): klici največ 301 → 301, oglišča največ 867,8k → 867,9k; v posameznem vzorcu največ +1 klic in +2,2k oglišč.

## Višine po modelu (odločitev uporabnika 23. 12. 2026: B)

Cesta na 1950–4100 m je spuščena na višinski model Copernicus GLO-30. **Vožnja je drugačna** (klanci); tloris, dolžina (4,92 km), širina in fizika so isti.

- **Koliko niže:** v povprečju 8,7 m, največ 10,5 m. Vprašanje je navajalo 17 m (največ 28 m), a je bil model pri tisti meritvi in v grafu `visine-glo30.webp` odčitan zamaknjeno za pol celice. Pravilno odčitan je bil 8,7 m pod cesto (največ ~13,6 m). Zdaj je cesta v povprečju na modelu, posamezno največ 7,0 m od njega: model je na strmini hrapav, cesta pa mora biti gladka.
- **Profil** (`SACALOBRA_H`): prilagoditev po najmanjših kvadratih, ves čas navzdol; prehod v stari profil na 1650–1950 in 4100–4450 m. Največji naklon 12,0 %, serpentine povprečno 5,6 %, kraki 6,8 %. Višine serpentin v `curves` so popravljene (npr. Serpentina 12: 426 m).
- **Hribi brez zidcev** (`def.hills`, `tools/sacalobra-hribi.mjs`): znova izračunani, 23 odsekov, levo 884 m, desno 692 m.
- **Hrib pri 2856–2936 m levo je zdaj razdeljen** na 2860–2902 in 2914–2940 m, vmes stoji ~12 m zidca, ker so tam tla tik pod pragom. Preizkus zato zapelje v hrib pri 2878 m namesto pri 2890 m, na sredino novega hriba; meje preizkusa so iste. Znana lastnost, ki je bila že prej: kdor zapelje v hrib manj kot ~12 m pred njegovim koncem, trči v zidec (do 28 g pri 30 m/s in 60°).
- **Rekordi** se štejejo na novo (`recId: 'sacalobra2'`). Avtopilot 175,0 s na suhem in 207,7 s v dežju, zato medalje držijo.
- **Obremenitev** (telefon, šest vzorcev, pred → po): klici največ 301 → 301, oglišča največ 867,9k → 861,6k.
- **Slike pred/po:** [3310 m](../slike/sacalobra-realizem-2312/visine-3310m-pred-po.webp), [4000 m](../slike/sacalobra-realizem-2312/visine-4000m-pred-po.webp). Naključna razporeditev skal in grmov se je zaradi novega terena spremenila.
- **Golden**: posnetki vožnje se ujemajo (vozijo samo prvih ~1,6 km, pred spremembo višin); prstni odtis sveta (`world.test.mjs`) se ne (z referenco se ni ujemal že pred to spremembo), posodobi ga `golden.yml`.

## Tretja faza 23. 12. 2026 (čim bolj podobno resnici)

**Preneseno 27. 12. 2026 na vejo videza** (`proge/sacalobra-faza-3-2412` @ `329661c4b`): pečine s policami in razpokami (`js/world-sacalobra.js`), slike in ta zapis; petlja vozla brez sredinske črte se vklopi v `js/world-sacalobra-videz.js`. Kljuke `L.crag` (razgibani balvani), `archSit` (stebri portalov do tal), `L.farLod` in `API.cullAdd` (manj oglišč na NIZKI) so v skupnih `js/world-prelaz.js` in `js/world.js` priključene od 31. 12. 2026 (K1875): na NIZKI največ 754 tisoč oglišč (prej 849) in 235 klicev (prej 245). Drevesa pri 3290 m na NIZKI: izmerjeno, vsa vidna stojijo na tleh; videz lebdenja dela megla, ki tla zakrije prej kot temne krošnje. Številke obremenitve spodaj so z njimi.

Prevožena vsa proga (kamera za avtom, posnetek na 50 m, obe smeri; dež in noč na 100, 850, 2050, 3500 in 4500 m), primerjava z OpenStreetMap (ODbL 1.0). Slike pred/po: `docs/slike/sacalobra-faza-3-2412/`. Os, višina, širina, meje vožnje in `def.hills` so v igri pred in po številčno enaki; obe stikali v `js/world-prelaz.js` veljata samo za Sa Calobro.

Popravljeno:
- **Sredinska črta v petlji vozla** (`noCentre`, 61–215 m): OpenStreetMap ima na poti 453466724 `lane_markings=no`, igra je črto risala. Robni črti ostaneta. [100 m](../slike/sacalobra-faza-3-2412/petlja-100m-pred-po.webp), [150 m](../slike/sacalobra-faza-3-2412/petlja-150m-pred-po.webp)
- **Stebri portalov kontrolnih točk** (`archSit`): zunanji steber pri 1026 m levo, 2006 in 2954 m desno je stal čez zid serpentine in se končal 2,7 / 2,9 / 2,5 m nad tlemi spodnjega kraka. Zdaj seže do tal; trk je enak. [2006 m](../slike/sacalobra-faza-3-2412/steber-2006m-pred-po.webp)

Preverjeno, brez popravka: nobena skala ne visi (6105 kosov, 37 286 primerkov); v cesti ni predmetov in tla nikjer ne gledajo skozi asfalt (4,4 m od osi); os se z OSM ujema (mediana 0,64 m).

Obremenitev (šest vzorcev, telefon, pred → po): klici največ 256 → 256, oglišča največ 828,8k → 828,6k.

Najdeno, a nespremenjeno:
- `def.hills` se ne ujema z izračunom `tools/sacalobra-hribi.mjs` (preizkus v `world.test.mjs` pade enako na osnovi `zbirna/noc-3-2312`). Vpliva na vožnjo, zato čaka odločitev.
- Še velja iz druge faze: skale kot ravne prizme (600 m levo, 1360 in 2590 m desno), reža ob koncu zidu pri 636 m desno, grmi skozi zidec pri 3600 m desno.
- Ni bilo primerjano: položaj posameznih znakov za nevaren ovinek, podporni zidovi iz OSM (3590–4066 in 4625–4772 m levo), narisani teren z višinskim modelom.

## Razgibane skale 24. 12. 2026 (odločitev uporabnika, možnost B)

Velike skale ob cesti niso več gladke in ravno odrezane. [560 m](../slike/sacalobra-faza-3-2412/skale-560m-pred-po.webp), [580 m](../slike/sacalobra-faza-3-2412/skale-580m-pred-po.webp)

- **Pečine iz OSM** (`cliffs` v `js/world-sacalobra.js`): stene, visoke vsaj 6 m (17 od 18), imajo eno ali dve polici (dve od 10 m), navpične razpoke (143, umaknjene 1–2,2 m v steno) in neraven vrh z bloki. Korak vzdolž stene je 2,1 m namesto 3,2 m. Vznožje stoji, kjer je stalo; nobena točka ni bliže cesti kot prej.
- **Balvani** (`crag`, stikalo `L.crag` v `js/world-prelaz.js`, samo Sa Calobra): balvani s polmerom vsaj 1,9 m do 22 m od ceste (105 od 577 pri nizkih podrobnostih) imajo polico, dve razpoki in neraven vrh. Obris je znotraj prejšnjega (izmerjeno: razlika najmanjše razdalje do ceste 0 m); lege, velikosti in naključno zaporedje so enaki.
- **Poenostavljeno zaradi meje risanja**: prva izvedba (vsi balvani do 60 m, 14 točk na obroč) je imela na najtežjem mestu 966 tisoč oglišč (meja 900 tisoč). Zdaj balvan 243 oglišč (prej 99), samo ob cesti. Manjši in bolj oddaljeni balvani ostajajo gladki.
- Obremenitev (šest vzorcev, telefon, pred → po): klici povprečno 211 → 215, največ 234 → 237; oglišča povprečno 750k → 770k, največ 872k → 889k.
- Oblika polic in razpok je približek brez vira za posamezno skalo; lege in višine pečin so iz OSM in višinskega modela kot prej. Fizika, trki, os, višina in širina ceste so nespremenjeni.

## Meja risanja pri vozlu 24. 12. 2026 (nizke podrobnosti)

Pregled celega kroga je pri vozlu z mostom nameril več kot 900 tisoč oglišč. Lažje je samo to, česar se na tej razdalji ne vidi; stikalo `L.farLod` v `js/world-prelaz.js`, samo Sa Calobra, samo nizke podrobnosti. [200 m](../slike/sacalobra-faza-3-2412/vozel-200m-pred-po.webp), [220 m](../slike/sacalobra-faza-3-2412/vozel-220m-pred-po.webp)

- **Drobno kamenje in blazinice pašnika**: kos, ki je v celoti dlje kot 60 m od kamere, ima vsak kamen kot oktaeder v svojem okviru (isti prehod kot pri drevesih, `API.treeLod`). 213 kosov. Balvani pašnika (do nekaj metrov) ostanejo, kot so.
- **Šopi trave pašnika**: dlje kot 60 m tri bilke namesto devetih, vsaka trikrat širša ob tleh. 60 kosov.
- **Šopi in blazinice ob cesti** (`rob`, kosi po 256 m): prej niso bili nikoli skriti, zdaj jih risanje skrije, ko je ves kos dlje od razdalje podrobnosti (165 m), kot šope pašnika ob njih. 62 kosov.
- **Izmerjeno** (844 × 390, kamera za avtom, suho, pred → po): cel krog na 100 m največ 891k → 794k oglišč pri 200 m, klici 241 → 227; okoli vozla na 20 m največ 915k → 813k pri 220 m (ponoči 810k). Šest vzorcev preizkusa: klici največ 237 → 231, oglišča povprečno 770k → 708k, največ 889k → 806k. Posnetki pred/po pri 200, 220, 1950 in 3700 m: razlika največ 0,01 % pikslov.
- Pregledova meritev (955k pri 200 m) je bila višja od moje na isti glavi (891k); razlika v načinu merjenja ni pojasnjena. Zmanjšanje pri vozlu je okoli 100k.
- **Drugi rez, meritev med vožnjo** (ponovni pregled: med 190 in 240 m med vožnjo še nad mejo). Tri stvari, vse samo nizke podrobnosti in samo ta proga, [220 m pred/po](../slike/sacalobra-faza-3-2412/vozel-220m-drugi-rez-pred-po.webp):
  - od vsakega kosa `rob` se riše samo del v dosegu podrobnosti (prej se je zaradi enega bližnjega vogala risal ves kos 256 m): trikotniki kosa so v enem seznamu našteti dvakrat, v pasovih po 16 m po x in po z; vsako sličico se riše razpon pasov v dosegu iz krajšega od obeh seznamov. Kos ostane ena mreža in en klic (62 kosov, 1230 pasov). Prvi poskus z ločenimi celicami (253 mrež) je dodal 15–20 klicev in je bil ponoči v gneči pri serpentinah nad mejo, zato je zamenjan;
  - temni robovi ceste in narisane sledi gum (`ao`, `tyremarks`) se skrijejo po razdalji kot drugo drobno ob cesti (33 kosov);
  - drobno kamenje pašnika se skrije 45 m bliže (160 kosov; tam je kamen velik piksel ali dva).
- **Izmerjeno med vožnjo** (844 × 390, kamera za avtom, samodejni pilot, 22 avtov, vsak korak štet; pred = glava po prvem rezu → po; največ oglišč / klicev). Vozel 150–300 m: suho 885k / 272 → 817k / 263 pri 227 m, ponoči 874k / 268 → 799k / 266 pri 224 m, dež 776k / 250 → 710k / 243 pri 229 m. Serpentine 700–1100 m ponoči: 887k / 305 → 785k / 296 (klici pri 773 m 305 → 296, pri ~1005 m 305 → 294; noben korak nad 300, prej 21). Preizkus meje risanja: klici 203 (največ 224), oglišča 658k (največ 751k). Posnetki pred/po pri 180, 200, 220, 240, 600, 773 in 1008 m suho ter 200, 220, 773 in 1008 m ponoči in v dežju: razlika 0 do 0,01 %.
- Pregledovo štetje se od tega razlikuje: oglišč našteje okoli 51–53k več (938k proti 885k na isti glavi), klicev okoli 21 manj (284 proti 305 pri serpentinah ponoči); razlika ni pojasnjena. Pri prvih dveh rezih so bile razlike pred → po v obeh enake; za ta rez pregledove meritve še ni. Črta gume in zavorne sledi avtov (skupna koda risanja, skupaj ~74k pri vozlu) niso spremenjene.
- Velike skale ob cesti, pečine, zidovi, drevesa, cesta, fizika in trki so nespremenjeni. Pri srednjih in visokih podrobnostih ni spremembe.

## Videz, krog 1 (27. 12. 2026): obcestje

Samo videz, v `js/world-sacalobra-videz.js` (nad skupnim `js/world-prelaz.js`, brez spremembe skupnih datotek). Potek, višine, ograje in trki so enaki. Preizkus: `tests/sacalobra-videz.test.js`.

- **Rob asfalta:** enakomernega oranžnega pasu ob beli črti ni več; ob asfaltu je bled apnenčast pesek, ki se neenakomerno izgubi v bankino.
- **Bankina:** prej en oliven odtenek z ostrimi oranžnimi in belimi zaplatami; zdaj zemlja in suha trava ob vznožju zidca, zaplate imajo mehak rob. Izpuščene so zaplate več kot 40 m od ceste in polovica tistih pod 1,2 m.
- **Zidec:** vrh ni več raven, kamni so različnih odtenkov, vznožje je umazano, prosti konci se stopničasto spustijo (46 koncev, ob njih nekaj odpadlih kamnov). Ob vznožju so suhi šopi trave.
- **Obremenitev** (`PERF_ONLY=sacalobra`, NIZKA, isti računalnik, pred → po): klici povprečno 212 → 217, največ 234 → 239; oglišča povprečno 759k → 750k, največ 880k → 888k (meja 900k); JS 4,56 in 4,88 → 4,77 ms na sličico.
- **Slike:** veja `slike/sacalobra-2712`.

### Videz, krog 3 (27. 12. 2026): svetloba, sence

Krog 2 (primerjava s fotografijami) čaka na vir odprtih fotografij, ki je iz te seje dosegljiv.

- **Senca:** visoki podporni zidovi in gole brežine, obrnjeni stran od sonca, so bili skoraj črni (900 m levo). Svetel apnenec in cesta odbijata svetlobo vanje, zato so tam svetlejši in toplejši; zidovi na soncu ostanejo, kot so bili. Barve oglišč, brez novih oglišč.
- **Zidovi:** neenakomerni po dolžini: temnejše proge, kjer čez vrh teče voda, okra, kjer se izpira zemlja.
- **Vznožje zidca:** temnejši stik s tlemi.
- **Svetloba proge** (`look` v `js/tracks/sacalobra.js`): odboj od tal svetlejši (`gnd`, `hemiI` 0,6 → 0,78), zrak bolj moder (`fog`), sonce malo toplejše. Vrednosti so izbrane na oko, niso izmerjene.
- **Obremenitev** (NIZKA, pred → po): klici 217 → 217 (največ 239), oglišča 750k → 750k (največ 888k), JS 3,65 → 3,52 ms na sličico (meritvi ena za drugo; razlika je v mejah šuma).

### Videz, krog 4 (27. 12. 2026): značaj kraja

- **Skale:** apnenec je siv, ne več breskov (viri zgoraj: siv jurski apnenec, razbrazdan od vode, rdečkasta zemlja samo v žepih). Zgoraj temnejši, po ploskvah navzdol svetlejši in progast; okrast odtenek ima približno petina mest.
- **Tla med grmi:** namesto zelene trate suha gariga; goli breskovi bregovi so bližje kamnu, po strmih pobočjih sive lise gole skale.
- Samo barve oglišč, brez novih oglišč in klicev. Odtenki so izbrani na oko po opisih v virih, niso izmerjeni s fotografij (krog 2 čaka).
- **Obremenitev** (NIZKA, pred → po): klici 217 → 217 (največ 239), oglišča 750k → 750k (največ 888k), JS 3,52 → 3,72 ms na sličico (med krogi niha 3,5–3,7 ms, tudi brez sprememb v risanju). S fazo 3 (pečine s policami in razpokami, petlja vozla brez sredinske črte): 219 klicev (največ 243), 763k oglišč (največ 895k), 3,79 ms.

### Videz, krog 5 (27. 12. 2026): materiali od blizu

- **Zrno apnenca:** sive skale in pečine niso več enobarvne ploskve; po bokih imajo žlebiče od dežja in kratke razpoke, zgoraj jamice in lišaj. Ena majhna slika (256 × 256), ki jo igra naredi sama; položena je po metrih sveta, zato ni novih oglišč in klicev, z razdaljo pa zbledi. Zeleno grmičevje, strehe in barva ostanejo brez nje.
- **Oranžni bregovi** (1850 m levo) so bližje kamnu.
- **Obremenitev** (NIZKA, pred → po): klici 219 → 219 (največ 243), oglišča 763k → 763k (največ 895k), JS 3,2 → 3,5 ms (povprečje sedmih parov; posamezne meritve nihajo 2,6–4,1 ms). Cel izris slike brez grafičnega čipa, mediana na štirih mestih: 240 m 208 → 216 ms, 900 m 153 → 157, 1850 m 112 → 109, 2600 m 51 → 51 (0–4 %). Na telefonu ni izmerjeno.

### Videz, krog 7 (27. 12. 2026): najslabša mesta

- **Strma pobočja** med cestami niso več gladka siva ali rjava ploskev: vidne so plasti apnenca z razpokami, na policah je ostala zemlja s suho travo. Vzorec je ena majhna slika (512 × 256), ki jo igra naredi sama; brez novih oglišč in klicev, z razdaljo zbledi.
- **Rumene in zelene piramide** ob cesti so zdaj šopi bilk, šopi càrritxa in nizki grmički z listi (enako ali manj trikotnikov).
- **Skala v zanki vozla** (120 m) je razgibana in nima več bleščečega roba.
- **Obremenitev** (NIZKA, pred → po): klici 219 → 218 (največ 243), oglišča 763k → 756k (največ 895k → 889k), JS brez razlike zunaj nihanja (2,9–3,7 ms). Cel izris slike brez grafičnega čipa, mediana štirih parov: 240 m 224 → 226 ms, 900 m 153 → 165, 1850 m 110 → 115, 2600 m 49 → 51 (1–8 %). Na telefonu ni izmerjeno.

### Videz, krog 8 (28. 12. 2026): primerjava s fotografijami

Kroga 2 in 6 sta čakala na odprte fotografije; na Wikimedia Commons so zdaj dosegljive. Cela proga je posneta na vsakih 200 m (suho, dež, noč) in primerjana s sedmimi fotografijami ceste (seznam z licencami: `docs/zasluge/sacalobra.md`). Prevzeti so samo barve in značaj, fotografije niso v igri. Deset najšibkejših mest:

1. **Strma pobočja:** ravne plasti kot stopnice so zdaj razbit siv apnenec: zaobljeni bloki, temne špranje, žlebiči od dežja, v vdolbinah grmičje in zemlja.
2. **Bankina:** rumenorjav pas je svetel siv droben pesek.
3. **Zidec:** prej kremast in črtkast, zdaj enakomerno bled siv lomljen kamen.
4. **Grmi in krošnje:** žive zelene gladke krogle so temno olivne, z listjem in razčlenjenim robom (do 80 m od kamere).
5. **Breskove skale** ob cesti so sive.
6. **Podporni zidovi:** opečni videz je zamenjal nepravilen suhozid z ozkimi stiki.
7. **Gladka brežina pod zidovi** (700, 1700, 2200, 2800, 2900, 3600 m) ni več kot beton: enak kras kot zgoraj.
8. **Položna tla:** posamezni kamni, grmičje in rdečkasta zemlja namesto ene ploskve.
9. **Velike pečine** (4500 m desno) in nasip ob startu imajo zrno in špranje.
10. **Daljni hribi in drevesa v zraku:** skupne datoteke, ni popravljeno (spodaj).

- Potek, višine, ograje, trki in fizika so enaki; brez novih oglišč in klicev, tri majhne slike naredi igra sama.
- **Slabše kot prej:** kras v senci je temnejši (1000, 2000, 3600 m); tla na nagibih so ponekod progasta (3800 m levo, 4300 m desno).
- **Obremenitev** (NIZKA, pred → po): klici 222 → 222 (največ 245), oglišča 763k → 763k (največ 898k), JS 3,4 → 3,1 ms (v mejah nihanja). Cel izris slike brez grafičnega čipa, mediana štirih parov: 240 m 150 → 153 ms, 900 m 113 → 113, 1850 m 75 → 75, 2600 m 33 → 33 (0–2 %). Na telefonu ni izmerjeno.
- **Slike:** veja `slike/sacalobra-2812`.

### Videz, krog 9 (29. 12. 2026): drevesa v zraku, daljni pogled, odri (naročilo #2406, točka C)

- **Drevesa v zraku in raven rob** (200, 400, 1400, 2000, 2300, 3800, 4300 m): daljni pogled in mreža doline se rišeta na lupini 196–265 m od kamere in sta zakrila bližnja tla, krošnje na njih pa so štrlele ven. Zdaj sta vedno za bližnjim svetom, zato drevesa stojijo na vidnih tleh. Daljna pobočja so bolj v megli, da rob bližnjih tal ne izstopa. V dežju, kjer je megla polna že pri 164 m, ostane stari vrstni red.
- **Barvne pike** na daljnih grmih v megli (trikotniki, manjši od pike) so odpravljene.
- **Odri portalov** nad prepadom (1026 m levo, 2006 in 2954 m desno) imajo jeklene noge do tal, prečke in betonske temelje. Kjer spodaj teče cesta, so pomaknjene k zidu, da ne segajo vanjo. Vidne so predvsem s spodnje ceste (1100, 2065, 3040 m).
- **Table START** ob strani stojijo vodoravno; prej so sledile nagibu tal. Stebra ob startu sta navpična, nagnjena sta videti zaradi pogleda kamere od zgoraj.
- Potek, višine, ograje, trki in fizika so enaki. Vir: samo dosedanji višinski model in OSM; noge in table so splošna oprema, ne posnetek resničnih.
- **Obremenitev** (NIZKA, osnova → veja, 15 parov): suho +1,9 % (200, 1400, 2000, 4300 m; največ +3,9 % na 4300 m), dež +1,8 % (največ +7,5 % na 4300 m); SREDNJA suho +4,5 % (1400, 4300 m). Cel krog NIZKA: klici največ 265 → 268, oglišča povprečno 637 458 → 637 573; 0 napak WebGL, tudi s cenejšimi sencami.
- Vzmetenje `PROGE=sacalobra:makadam`: 37 od 37, enako kot prej (trave ob progi ni).
- **Slike:** veja `slike/sacalobra-k1171-2912`, mapa `k1171/`.

Še odprto: beli količki in opozorilne table so slabo vidni; skale kot ravne prizme (240 in 600 m levo, 1360 in 2590 m desno); gola bankina ob brežini (1800 m levo) in ravne rumenkaste plošče (4700 m levo); grmi skozi zidec (3600 m desno); raven odrez (560 m desno); reža pri 636 m desno. V skupni datoteki: svetlo rumeni grmi v snopu žarometov ponoči.
