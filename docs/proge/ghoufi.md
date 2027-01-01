# Ghoufi, Alžirija (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · [raziskava kraja](ghoufi-raziskava.md) · proga `ghoufi` (`js/tracks/ghoufi.js`, svet `js/world-ghoufi.js` na podatkovnem graditelju `js/world-gore.js`)

Ghoufi (Alžirija). Proga 17 sklopa kratkih prog (`docs/gorske-proge.md`): kratka proga z znamenitostjo (naloga koordinacije jure.kopac26, 15. 11. 2026; namesto opuščene Krásne Hôrke, PR #704), dirka 2,80 km (podaljšava 9. 12. 2026, prej 0,57 km), skoraj ravno (722 → 729 m, najstrmeje 6,7 %), tekoči ovinki za drsenje po robu kanjona v gorovju Aurès.

- **Znamenitost** (465–735 m, okoli 17–26 % dolžine, najgostejša pri razgledišču na ~615 m): stara kamnita vas na steni kanjona pod cesto, 20–60 m od nje in 5–50 m niže; kockaste hiše iz okraste opeke in kamna, zložene po pobočju, ravne strehe z nizkim robom, temna vrata in okna, okoli 40 % razvalin brez streh. Na dnu kanjona (70–80 m pod cesto) reka Oued Labiod (OSM) v prodnati strugi in palme oaze ob njej (OSM: sadovnjak in reka). Razgledišče (OSM, točka 3135560243) je preprosta terasa z nizkim kamnitim zidom, brez klopi in druge opreme, brez tabel in napisov. **Hiše, votline in terasa so označena predpostavka** (glej »Predpostavka brez obrisa v OSM« spodaj).
- **Kanjon**: pod cesto; z dna se vidi s kamero za avtom pri razgledišču (čistejši zrak, `fogK` 2,6: dodelava 30. 11. 2026). Čez rob kanjona avto ne pade: kjer ni narisane ograje, ga igra vrne na cesto, ko je več kot 10 m od roba asfalta (»Brez nevidne ograje« spodaj).

- **Dirka**, **kronometer**, **promet**, **policija**: kot na Vršiču (štiri vožnje na eni kartici).
- **Podatki**: sredinska črta, reka in sadovnjak oaze iz OpenStreetMap; višine Copernicus GLO-30; raba tal ESA WorldCover (uvoznik `tools/proga-uvoz.mjs`).
- **Realizem, preverjeno 4. 12. 2026** (vidika 6 in 7, brez spremembe igre; OSM glavni API, okvir okoli proge): (6) cesta proge je v OSM pot `w308263161` (`highway=unclassified`) brez oznak `width` in `lanes`, zato ostane širina 6,8 m (`halfWidth` 3,4). (7) Do 60 m od proge v OSM ni nobene stavbe (najbližja, `w1130842166`, je 535 m stran); ob cesti so le razgledišče (20 m), rečna struga (22 m), stena `natural=cliff` (41 m) in palmov nasad (58 m), ki so v igri že. Hiše stare vasi zato ostanejo izmišljene, kot so.
- **Približki**: drevesa, palme, skale in gledalci so razporejeni po rabi tal in naklonu, ne po resničnih legah; hiše vasi so izmišljene in poenostavljene (lega na pobočju pod cesto, ne resnični tlorisi), table generične, brez imen podjetij. Reka teče po najnižji črti terena blizu črte OSM (GLO-30 zgladi kanjon, zato je črta OSM v igri na pobočju), struga in voda ležita na terenu (teren ni izkopan); ESA WorldCover na dnu nima vode (njive, trava, malo golih tal), zato je voda ozek potok (8 m, približek), prodnata struga pa ima širino OSM (`width=60`), kjer je dno terena tako široko, drugje je ožja (21. 12. 2026).
- **Pečini, oporni zid in parkirišči (21. 12. 2026)** po črtah OSM: rob kanjona (way 1130863921) in pečina ob ovinku (1130863922), oporni zid počivališča (1130863923), parkirišči (1130863924, 1130863920). Vir nima višin: višina skale je padec terena na 4–8 m (1,2–7 m), zid sega od tal do ravni parkirišča; podlaga parkirišč (steptan prod) je privzeta. Skalnih polic (651 kvadrov) in snežnih drogov (193) ni več (23. 12.): zanje ni vira. Palm na dnu kanjona je 92 (prej 110): del mesta zdaj zasede širša struga. Suhi potok (way 1130916934, `intermittent=yes`) je prodnata črta ob štartu; širina 3 m je privzeta. Teren ni izkopan, nič ne stoji znotraj črte ograje. **Pečina 1130863922 ni narisana v celoti:** manjka njenih ~75 m najbližje cesti (približno 1306–1375 m od štarta, 12–15 m od osi), tudi ob napisu »Pečina« na 1380 m. Teren GLO-30 tam do 9 m od črte OSM pade večinoma manj kot 1,2 m (mestoma do 1,4 m), črta pa je ponekod tik ob črti ograje; za skalo bi si morali višino ali širino police izmisliti, zato je ni. Slike: ![pred](../slike/realizem/ghoufi-pred.webp) ![po](../slike/realizem/ghoufi-po.webp) (500, 900, 1100 in 2100 m).
- **Obcestje, skupina B (P122, 4. 12. 2026):** ni podatkov v OSM. API `/api/0.6/map` (4 kosi ob krogu) na poti 308263161 (Route Touristique) nima prehodov, stopov, »daj prednost« ali prometnih znakov, ob cesti ni naselja (samo sadovnjak oaze, pečine, oporni zid, parkirišče). Robnikov, znakov, smernikov in puščic zato ni.

- **Izletna cona** (izmerjeno v igri 9. 12. 2026 po podaljšavi: `node tools/izletna-cona.js ghoufi`): pregrada do 3 m od roba asfalta na 0 % dolžine (v igri povprečno 5,8 m od roba): izletna cona je.

- **Dodelava** (`docs/dodelava-prog.md`, raziskava v [`ghoufi-raziskava.md`](ghoufi-raziskava.md)): 5 zanimivosti do 60 m (samo, kar označi OSM; 9. 12. odstranjene tri brez vira o legi) z vrsticami komentatorja in prelet (`fly`); vklesana bivališča pod robom (610–735 m); rob gola okrasta skala brez listnatih dreves (palme ostanejo na dnu kanjona), skalne plasti na steni, voda barve mulja, manj gledalcev. Sliki menija (`assets/tracks/ghoufi.webp`, `ghoufi-rain.webp`) narejeni znova z `maketa-menija/orodja/dio2.mjs` in `mkwebp.py` (7. 12. 2026, po podaljšavi posodobljeni 9. 12. 2026). Privzeto (viri brez mer): velikost, število in lega bivališč, višine plasti. Dodelava 8. 12. 2026 (croatiadata): podnebje po virih (`rainP` 0,18, `cloudTh` 0,16), komentator z vrsticami po kraju; več zanimivosti OSM do 60 m ne ponuja (raziskava, »Dodelava 8. 12.«).

- **Podaljšava na 2,80 km (zlata 72 s; cilj je bil ~1:30)** (odločitev Mateja 9. 12. 2026; PR #1677, vsebuje #1197): proga sledi isti cesti OSM (way 308263161, Route Touristique, unclassified, 3,25 km) od 235 m za križiščem z RN 31 (prostor za štartno mrežo 175 m) do 3033 m, nato 200 m izteka po isti cesti pred koncem ceste (dolg iztek, da se hitri avti za ciljem ustavijo vsak na svojem mestu). Prej 0,57 km (589–1163 m te ceste), zlata medalja 18 s; zdaj 2,80 km, zlata 72 s. Cesta je na obeh koncih končana (RN 31; po OSM se tudi na drugem koncu z enosmernimi priključki vrne na RN 31, ne konča se s slepo zanko). Vprašanje `ghoufi-podaljsava` (ali še ~600 m po RN 31 pred križiščem): odločitev uporabnika 14. 12. 2026, **izbira 2**: ostane 2,80 km in zlata 72 s (poskusna podaljšava po RN 31 na 3,38 km in 88 s je umaknjena). Nove zanimivosti do 60 m (OSM): rob kanjona (way 1130863921, 36 m, ~1135 m), počivališče (way 1130863924, 4 m, ~1225 m), pečina ob cesti (way 1130863922, 12 m, ~1380 m), zadnje počivališče (way 1130863920, 4 m, ~1960 m). Vas, bivališča, sadovnjak in reka v `js/world-ghoufi.js` premaknjeni za premik izhodišča (+236 m vzhod, +250 m jug).

- **Realizem, druga faza (23. 12. 2026)**: cela proga pregledana s kamero `chase` na vsakih 100 m in primerjana z OSM (višine niso znova merjene: velja primerjava s Copernicus GLO-30 iz popisa). Sredinska črta, reka, sadovnjak, pečini, oporni zid, parkirišči in razgledišče so na svojih mestih. Popravljeno (samo grafika, `js/world-ghoufi.js`; os, širina ceste in fizika so iste):
  - **Križišče z RN 31**: za koncem izteka je bila prazna puščava, po OSM pa se ta cesta konča na RN 31 (way 1130842164, dva pasova) s štirimi enosmernimi kraki (457453460, 457453461, 457453462, 457453464). Zdaj so narisani, z zadnjim delom way 308263161 do križišča in njegovim začetkom pred štartno mrežo. Vidi se od ~2930 m, za ciljem. Širini 7 m (RN 31) in 4,5 m (kraki) sta privzeti, vir ju nima.
  - **Reka**: voda je bila turkizna, čeprav raziskava kraja navaja barvo mulja; zdaj je rjavkasta.
  - Obremenitev (`tools/obremenitev.mjs`): do 177 klicev risanja in 579 tisoč oglišč (prej do 177 in 560 tisoč).

  | Prej (500, 2930, 2950, 2970 m) | Potem |
  |---|---|
  | ![prej](../slike/realizem/ghoufi-faza2-pred.webp) | ![potem](../slike/realizem/ghoufi-faza2-po.webp) |

- **Odprta vprašanja druge faze** (brez vira, zato nespremenjeno; slika: levo 1000 m, desno 1500 m):
  1. Rob pečine 1130863921 (800–1100 m) je videti kot svetel nazobčan trak. Ga ublažimo? OSM nima višine ne oblike skale.
  2. Balvani so modrikasto sivi na okrasti podlagi. Jih obarvamo v okro? Vira za barvo posameznih skal ni.
  3. RN 31: širina, talne označbe in obraba asfalta nimajo vira; zdaj je brez označb.
  4. Daljnovod (way 1130916932, 72 m desno pri 1458 m) in servisna cesta (1014038882, 128 m levo pri 112 m) sta v OSM, v igri ju ni. Ju dodamo? Lege stebrov niso preverjene.
  5. Pri 1400–1600 m stoji ograja tudi tam, kjer je teren višji od ceste: sodi k #2119. Raven teren za ograjo sodi k #2102, hiše pri 465–735 m pa k vprašanju `d12-ghoufi-hise`.

  ![vprašanja](../slike/realizem/ghoufi-faza2-vprasanja.webp)

- **Realizem, tretja faza (23. 12. 2026)**: izvedeni odgovori uporabnika na kartice 308–310 (vprašanja 1, 2 in 4 zgoraj). Samo grafika (`js/world-ghoufi.js`, v `js/world-gore.js` samo izbirna barva balvanov `rockCols`, druge proge so iste); `js/tracks/ghoufi.js` ni spremenjen, zato so os, rob trka (`bl`, `br`) in naklon ceste isti kot prej.
  - **308, rob pečine (izbira 2)**: rob je na istih črtah OSM (way 1130863921, 1130863922), a mehkejši: zamik roba in vrha je zglajen čez pet sosednjih točk, vrh ne štrli več do 1 m nad teren. Barve so vzete iz barve tal na tistem mestu (vrh in stena), brez prejšnjega svetlega traku. Oblika in višina skale ostajata ocena, OSM ju nima.
  - **309, balvani (izbira 2)**: balvani so okrasti, v štirih odtenkih barve tal (prej modrikasto sivi). Lege in velikosti iste. Barva je ocena po barvi okoliških tal, vira za posamezne skale ni.
  - **310, daljnovod in dovozna pot (izbira 3, oboje)**: daljnovod po OSM way 1130916932 (`power=line`, 635 m, 5 točk; razponi 62, 139, 140 in 293 m) in dovozna pot po way 1014038882 (`highway=service`, 601 m). Izmerjeno v igri: najbližji steber je 72 m desno od osi pri 1458 m (drugi 132, 155, 252 in 274 m), pot je najbližje 128 m levo pri 112 m; oboje je daleč za robom trka (6,8–15 m), brez trka. **Ocene** (OSM nima podatka): **lega stebrov je ocena** (OSM ima samo črto s petimi točkami, brez označenih stebrov; privzeto je, da stoji steber na vsaki točki črte, zato so tudi razdalje stebrov do osi ocena), **višina 18 m je ocena**, prav tako oblika (jekleni predalčni s prečko in tremi vodniki); pot je široka 3 m in makadamska (ocena). S kamero `chase` se pot vidi pri ~100 m, daljnovod pa je zunaj vidnega polja (vidi se le iz višjega pogleda).
  - Obremenitev (`tools/obremenitev.mjs`): do 179 klicev risanja in 587 tisoč oglišč (prej do 177 in 579 tisoč); meja ~300 in ~900 tisoč.
  - Golden: potreben je nov posnetek sveta (in `perf`) za `ghoufi` prek `golden.yml`; tu ni osvežen.

  Posnetki pred/po (kamera `chase`; 100, 1000, 1300 in 1450 m): na veji jih ni, po pravilu h-07 so samo na zbirnih PR. Pri 100 m se levo zgoraj vidi dovozna pot (prej je ni bilo); pri 1000 m sta rob pečine in balvani okrasti (prej svetel rob in sivi balvani); pri 1300 in 1450 m enako za pečino ob ovinku.
  - **Popravek po pregledu B551 (23. 12. 2026)**: svetel trak roba pečine pri 900–1100 m je odpravljen. Vrh skale je bil vodoravna polica brez teksture tal, zato ga je sonce osvetlilo kot ravna tla sredi zasenčenega pobočja. Zdaj je v isti mreži kot struga (tekstura tal) in se senči po naklonu terena pod njim; lega, oblika in višina skale so iste, klic risanja ni dodan. Samo videz: os, širina, rob trka in vožnja so isti.

- **Predpostavka brez obrisa v OSM: hiše, votline in terasa (odločitev uporabnika 24. 12. 2026, »Ostanejo, terasa preprostejša«)**: 125 hiš stare vasi, 15 vklesanih bivališč (votlin) in terasa razgledišča v OSM nimajo obrisa (za razgledišče je samo točka 3135560243). Ostanejo v igri kot **predpostavka**: lega, število, velikost in oblika niso iz vira. Terasa je poenostavljena v razgledno ploščad: ravna tla (11 × 6,5 m) in nizek kamnit zid (0,85 m) na strani kanjona, na isti legi kot prej; dve kamniti klopi sta odstranjeni, okrasja in opreme ni. Samo grafika (`js/world-ghoufi.js`); os, širina ceste, rob trka in fizika so isti, terasa je za črto ograje in v Core nima ovire (kot prej), naključno zaporedje je isto (hiše, votline, palme in skale na istih mestih). Golden: potreben je nov posnetek sveta za `ghoufi` prek `golden.yml`; tu ni osvežen.

  | Prej (610 m, kamera `chase`) | Potem |
  |---|---|
  | ![prej](../slike/realizem/ghoufi-terasa-pred.webp) | ![potem](../slike/realizem/ghoufi-terasa-po.webp) |

  - **Popravek po pregledu B685 (24. 12. 2026)**: dolgi zid terase je stal ob cesti, zdaj stoji na strani kanjona, kot je opisano zgoraj; proti cesti je terasa odprta. Tla so 0,17 m višje (5 cm nad najvišjo točko terena pod njimi), ker je teren ob cestnem vogalu segal do 0,12 m skoznje. Lega in mere terase so iste in ostajajo predpostavka. Samo grafika; terasa je za črto ograje in v Core nima ovire.

  | Prej (610 m, kamera `chase`) | Potem |
  |---|---|
  | ![prej](../slike/realizem/ghoufi-terasa-zid-pred.webp) | ![potem](../slike/realizem/ghoufi-terasa-zid-po.webp) |

**Širina ceste (25. 12. 2026, odločitev uporabnika: vse ceste vsaj 9 m)**: cesta je široka 9 m, prej 6,8 m; sredinska črta je enaka, ograje ob razširjenih odsekih so ostale na svojem mestu, kjer je bilo prostora.

**Širina 11 m in črte (30. 12. 2026, odločitev uporabnika)**: cesta je po celi dolžini široka 11 m, prej 9 m; os in višine so iste, črti ograje, bankina, ograje, količki, kamni in rastje so se umaknili za 1 m na vsako stran. Širina 11 m je odločitev za igro, ne podatek vira. Narisane so bele, rahlo obrabljene črte: sredinska je prekinjena (3 m črte, 10 m presledka), pred ostrejšim ovinkom gostejša (3 m in 1,33 m), skozenj polna; robni sta polni in se prekineta ob stranski cesti. So v obstoječih mrežah roba ceste (`edges` v `js/world-ghoufi.js`), zato nimajo svojega klica risanja. Vir in predpostavke: `docs/proge/ghoufi-raziskava.md`, »Črte na cesti«. Medalje so izračunane znova.

**Brez nevidne ograje (31. 12. 2026, K1701)**: ob robu ceste ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, ista funkcija, razdalja in čas kot na progah Killar in Isuna). Avto še vedno ustavijo narisane jeklene ograje (`rock`, zapiše ga `tools/ghoufi-ovire.mjs`), v metrih od štarta: levo 300–360, 474–554, 592–652, 732–814, 932–1188, 1224–1340, 1690–1760 in 1967–2129; desno 766–828, 1434–1572, 1750–1822 in 2183–2259.
- Vir: OSM ima ob tej cesti eno samo pregrado, oporni zid (way 1130863923), ki stoji za levo ograjo pri 1224–1340 m. Podatka, ali ob robu kanjona v resnici stoji ograja, v virih ni; narisane ograje so zato ostale, kot so bile.
- Teren 10 m od roba asfalta je največ 1 m nižji in 0,4 m višji od ceste, zato avto tam ne pade in se ne zagozdi. Hiše, votline in terasa razgledišča so dlje, kot pride avto.
- Trdne stvari v dosegu avta so trdne (K1707): parkirana vozila, betonski bloki, skale, visoke vsaj 0,5 m, ter stebri nadstreškov, loka in luči. Zapisane so kot krogi v `js/data/ovire.js` (`tools/trki/ovire.js`, mere so mere narisanega) in ustavijo avto v načinu trkov »Realistična«, enako kot drevesa na progah Katu in Killar. Skale, nižje od 0,5 m, in plastični trak na količkih avta ne ustavijo. Fizika vožnje je enaka.

  | Prej: avto gre skozi (vozilo 150 m, blok 134 m, skala 1258 m) | Potem: avto se ustavi |
  |---|---|
  | ![prej](../slike/realizem/ghoufi-trk-vozilo-pred.webp) | ![potem](../slike/realizem/ghoufi-trk-vozilo-po.webp) |
  | ![prej](../slike/realizem/ghoufi-trk-blok-pred.webp) | ![potem](../slike/realizem/ghoufi-trk-blok-po.webp) |
  | ![prej](../slike/realizem/ghoufi-trk-skala-pred.webp) | ![potem](../slike/realizem/ghoufi-trk-skala-po.webp) |

**Videz kot v resnici (26. 12. 2026, čaka uporabnikov »ok«)**: stena kanjona ima plasti skale, hiše so zidane iz lokalnega kamna z ravnimi zemljenimi strehami (opeka za Ghoufi ni potrjena), na dnu je vijugav potok v prodnati strugi, palme in vrtovi stojijo tam, kjer jih kaže satelit Sentinel-2 (z istih posnetkov je umerjena tudi barva tal in skale), ob cesti razpokana skala, nizke police, kamenje, trava alfa in grmi; razgledišče, počivališči in oporni zid so iz kamna oziroma utrjenega proda. Hiš je 108, vklesanih bivališč 11, enako kot tik pred to spremembo (125 in 15 zgoraj sta zastareli). Potek, širina, relief vozišča, ograje in predmeti za trk so isti. Obremenitev (NIZKA, 844 × 390): povprečno 135 klicev in 472 tisoč oglišč (prej 137 in 469 tisoč). Rob pečine drži odločitev 308: vrh ima naklon in barvo tal, svetlega traku ni. Razlike, viri in domneve: [raziskava](ghoufi-raziskava.md), zadnje poglavje.

**Videz, krog 3: svetloba, sence, drobni detajli (27. 12. 2026, čaka uporabnikov »ok«)**: enakomeren rjav trak ob asfaltu je prekrit z nanosom peska in prahu z razgibanim robom, ki sega tudi na asfalt (`edges` v `js/world-ghoufi.js`, ena prosojna mreža na 130 m); pod vsakim grmom do 38 m od osi je mehka temna zaplata; jarek ob ograji ima omehčano osvetlitev (samo normale, višine so iste); v razpokah plošč je pesek, njihov relief je blažji; barva tal ima 14 odstotkov manj nasičenosti (po satelitu je bila za 2–9 previsoka). Trasa, širine, višine in rob trka so nespremenjeni. NIZKA 844×390, 4 mesta: +2 do +6 klicev, +6 do +18 tisoč oglišč proti prejšnjemu krogu. Prvotna navedba časa slike (0 do +4 odstotke) je bila napačna, merilnik je hkrati risal obe strani; pravi čas je v naslednjem odstavku. Širina nanosa peska je domneva, vira ni.

**Videz, krog 7: mirnejši rob ceste in barva tal (28. 12. 2026, čaka neodvisni pregled in uporabnikov »ok«)**: nanos ob asfaltu ima enakomernejši rob (drobir sega okoli 0,1–0,25 m na asfalt, tanek prah največ do okoli 1 m), bankina nima več velikih temnih lis, drobir ostane. Nasičenost tal in skale je 0,76 (prej 0,86); C tal je 24, prej 26, satelit 18–20 (`ghoufi-raziskava.md`). Spremenjene so samo številke v senčilnikih in širina nanosa v `js/world-ghoufi.js`; ni novih mrež, tekstur ali klicev. Širina nanosa je domneva.

Popravek kroga 7 (28. 12., po neodvisnem pregledu): **rob ob asfaltu velja za vso cesto**, od začetka proge pred startno vrsto do konca za ciljem; prej se je začel 80 m pred startno črto, zato so zadnji avti v vrsti videli stopnico v staro rjavo bankino. **Cenejša slika brez vidne spremembe** (`rockMat`, `vergeMat`, `vasMat`): senca se ne išče na ploskvah, ki so od sonca obrnjene, tekstura zemlje ne tam, kjer je gola skala, tekstura plošč ne na ravni zemlji, relief samo na soncu in ne v dežju (sonca je tam 0,08 proti 1,28); rastje je v kosih po 65 m in hiše po 60 m, da se zunaj slike riše manj trikotnikov. Vzrok pri 660 m: skala in tla čez večino slike, z branji senc in tekstur, ki se na sliki niso videla (približno pol prihranka da vsako). Čas slike proti `main` 7e7b119 (razmerje, 15 parov, 23 avtov, kamera 1,4, izmenično, riše ena stran naenkrat, programski izris; najvišje od vrednosti VISOKA, »Normalno« in obeh s cenejšimi sencami):

| | 400 m | 460 m | 660 m | 1560 m |
|---|---|---|---|---|
| NIZKA suho | 1,08 | 1,09 | 1,07 | 1,06 |
| NIZKA dež | 1,07 | 1,09 | 1,06 | 1,09 |
| SREDNJA suho | 0,99 | 1,04 | 0,99 | 0,99 |
| SREDNJA dež | 0,97 | 1,06 | 0,99 | 1,00 |
| VISOKA suho | 0,98 | 1,04 | 0,99 | 1,00 |
| VISOKA dež | 0,98 | 1,03 | 1,00 | 0,99 |

Zadnji avto v vrsti: 0,78–0,90 pri vseh. SREDNJA in VISOKA sta na vseh mestih merjeni pred zadnjima dvema pocenitvama, po njiju znova samo na 460 in 660 m s cenejšimi sencami; v tabeli je višja vrednost. Na telefonu ni merjeno.

Hitrost kroga 7 proti `main` 88f007878 (čas slike, 27 mest na 100 m, 23 avtov, kamera 1,4, 3 krogi, riše ena stran naenkrat; razmerje, najvišje mesto): VISOKA suho 1,04, dež 1,07; »Normalno« suho 1,07, dež 1,07; VISOKA + cenejše sence suho 1,09, dež 1,08; »Normalno« + cenejše sence suho 1,09, dež 1,09. V prvem merjenju so v suhem izstopala mesta 1560 m (VISOKA 1,10) ter 660 m (1,33) in 1060 m (1,14, »Normalno«); ponovitev z 9 krogi samo na teh in treh sosednjih mestih je dala 1,04, 1,03 in 1,00, zato veljajo za šum. NIZKA in SREDNJA v krogu 7 nista merjeni.

**Videz, krog 6: druga primerjava z resničnostjo (28. 12. 2026, čaka neodvisni pregled in uporabnikov »ok«)**: barva plasti in zidov je preverjena s satelitom Sentinel-2 in izvlečki virov (`ghoufi-raziskava.md`, »Druga primerjava z resničnostjo«). Stene kanjona so zdaj malo svetlejše in manj nasičene od tal, rjasto rdeči pasovi na pobočju pod cesto so umirjeni, hiše in kamni imajo barvo okoliške skale namesto oranžne, zidovi hiš so debeli 0,5 m (prej 0,36). Spremenjene so samo barve in ena mera v `js/world-ghoufi.js`, brez novih mrež, tekstur ali klicev. Splošna barva tal (308/309) je nespremenjena in ostaja odprta.

Cenejša slika na VISOKI (28. 12., po pregledu, ki je krog 6 zavrnil zaradi časa slike): brez anizotropije; skala in bankina računata sonce na ogliščih in bereta manj tekstur (ena stran plasti namesto dveh, rob asfalta eno branje namesto dveh), relief ugasne med 18 in 36 m; kamni, grmi, šopi in palmovi listi, ki so v daljavi manjši od približno dveh pik slike, se ne rišejo (`bySize`, `byDist` v `js/world-ghoufi.js`). Rob asfalta ima malo drugačen vzorec grušča, drugo je na slikah enako.

Hitrost stanja ac69c13 proti `main` 88f007878 (28. 12., razmerje časa slike pri izmeničnem risanju, 844×390, kamera za avtom, povečava 1,4, programski izris; suho / dež), VISOKA:

| Mesto | polne sence | »Grafika: Normalno« | cenejše sence | »Normalno« in cenejše sence |
|---|---|---|---|---|
| 100 m | 1,05 / 1,04 | 1,05 / 1,04 | 1,03 / 1,05 | 1,05 / 1,07 |
| 200 m | 1,04 / 1,05 | 1,04 / 1,03 | 1,04 / 1,05 | 1,06 / 1,08 |
| 460 m | 1,03 / 1,03 | 1,05 / 1,03 | 1,06 / 1,06 | 1,08 / 1,09 |
| 500 m | 1,03 / 1,04 | 1,02 / 1,03 | 1,06 / 1,05 | 1,06 / 1,08 |
| 660 m | 1,01 / 1,02 | 1,01 / 1,01 | 1,03 / 1,02 | 1,03 / 1,04 |
| 760 m | 1,00 / 0,99 | 1,01 / 1,00 | 1,00 / 1,00 | 1,01 / 1,04 |
| 960 m | 0,99 / 0,99 | 1,00 / 0,99 | 1,00 / 1,01 | 1,00 / 1,01 |
| 1560 m | 1,03 / 1,03 | 1,03 / 1,04 | 1,04 / 1,05 | 1,04 / 1,07 |
| cela proga na 100 m, najvišje | 1,04 (100 m, dež) | 1,05 (100 m, suho) | 1,06 (200 m, suho) | 1,09 (200 m, dež) |

NIZKA (»Normalno«, polne sence) najvišje 1,03, SREDNJA 0,98 (cela proga na 300 m). Druge nastavitve na 100, 200, 460, 960 in 1560 m: SREDNJA najvišje 1,10 (»Normalno« in cenejše sence, 460 m, dež). **NIZKA s cenejšimi sencami je nad mejo**: 1,12 (460 m), z »Normalno« 1,10–1,14 suho in do 1,17 v dežju (100, 200 in 460 m); popravljeno v popravku kroga 7 (400, 460, 660 in 1560 m: najvišje 1,09). Na telefonu ni merjeno.

**Videz, krog 5: materiali od blizu (28. 12. 2026, čaka neodvisni pregled in uporabnikov »ok«)**: bankina in nanos ob asfaltu imata zrno drobirja z oglatimi kamni (3–17 cm), osvetljenimi s smeri dnevnega sonca; rob asfalta je kamnit in oster namesto zamegljen. Kamni so narisani v eni novi teksturi 512×512 (`rubble`, `GT.g` v `js/world-ghoufi.js`), ki v senčilniku nadomesti dosedanje branje, zato je branj na piksel enako in ni novih mrež ali klicev. Bankina ob počivališču prehaja v njegov bledi gramoz (barve oglišč), listi grmov na senčni strani niso več črni, sence najmanjših grmičev so svetlejše. Velikost in gostota kamenja sta domneva; novih virov ni. Splošna barva tal (308/309) je nespremenjena in ostaja odprta.

Hitrost kroga 5 proti `main` 35b6786d4 (28. 12., povprečje dveh median izmeničnih zagonov, 844×390, sence, kamera za avtom, programski izris; suho / dež):

| Mesto | NIZKA | SREDNJA | VISOKA |
|---|---|---|---|
| 460 m | 1,02 / 1,02 | 0,98 / 0,96 | 1,07 / 1,06 |
| 1100 m | 0,97 / 0,97 | 0,94 / 0,96 | 1,03 / 1,02 |
| 1330 m | 1,00 / 1,00 | 0,95 / 0,94 | 1,04 / 1,04 |
| 1950 m | 0,93 / 0,93 | 0,88 / 0,89 | 1,00 / 1,00 |

**Videz, krog 4: značaj kraja (28. 12. 2026, čaka uporabnikov »ok«)**: na pobočjih ob cesti se poznajo plasti kamnine, bledejši apnenec in bolj rdečkast lapor. Izpeljane so iz višinskega modela: višina določi plast (isti stolpec plasti kot v skali kanjona, zglajen na 2 m višine), naklon pa, kje se vidi (od 5 do 16 % postopno, na ravnem nič, na strmi skali šibko, ker so tam plasti že narisane). Svetli pas ob asfaltu je proti pobočju do 7,5 % temnejši, zato je rob mehkejši. Vse je samo v barvah oglišč (`kraj`, `krajAll` v `js/world-ghoufi.js`), brez novih mrež. Odsev sonca na potoku je omejen na četrtino, zato se zjutraj pri 460–500 m ne prežge več. Barva in debelina plasti sta domneva; satelitskih barv ta krog ne uporablja. Splošna barva tal (308/309) ostaja odprta.

Hitrost po skrajšanem reliefu na VISOKI (22–44 m) proti `main` 35b6786d4 (28. 12., povprečje dveh median izmeničnih zagonov, 844×390, sence, kamera za avtom, programski izris):

| mesto | NIZKA suho / dež | SREDNJA suho / dež | VISOKA suho / dež |
|---|---|---|---|
| 460 m | 1,02 / 1,02 | 0,97 / 0,96 | 1,06 / 1,07 |
| 1100 m | 0,97 / 0,97 | 0,94 / 0,94 | 1,02 / 1,02 |
| 1330 m | 1,00 / 1,00 | 0,95 / 0,95 | 1,02 / 1,03 |
| 1950 m | 0,94 / 0,94 | 0,89 / 0,88 | 0,99 / 0,99 |

Pred tem, proti `main` 593f2a6db (28. 12., mediana izmeničnih zagonov, 844×390, sence, kamera za avtom, programski izris):

| mesto | NIZKA suho / dež | SREDNJA suho / dež | VISOKA suho / dež |
|---|---|---|---|
| 460 m | 1,04 / 1,02 | 0,98 / 0,98 | 1,08 / 1,08 |
| 1100 m | 0,97 / 0,97 | 0,95 / 0,95 | 1,05 / 1,05 |
| 1330 m | 1,00 / 1,01 | 0,96 / 0,95 | 1,04 / 1,07 |
| 1950 m | 0,95 / 0,94 | 0,89 / 0,89 | 1,00 / 1,02 |

**Cenejša tla in skala na vseh ravneh (28. 12. 2026)**: krogi 1–3 so bili brez pocenitve na NIZKI 1,8- do 2,2-krat in na VISOKI 1,9- do 2,1-krat počasnejši od `main`. Zdaj vse ravni rišejo po isti poceni poti v `js/world-ghoufi.js`: manj branj teksture na piksel; široke lise in dnevna svetloba se računajo na ogliščih (atribut `ghVz`, zglajen na 5 in 3 m, da se koža skale in redkejša tla na stiku ujemajo); enaka oglišča skale, rastja, struge in roba se računajo enkrat (`weld`); voda in blato bereta teksturo samo tam, kjer sta; draga tla se rišejo za vsem, kar jih zakriva; rastje ne meče in ne sprejema senc (na VISOKI bi samo metanje senc stalo še 5–9 %), temna lisa pod grmom ostane. VISOKA (`fine()`) ima poleg tega anizotropijo 2 (prej 4) in relief, ki ugasne med 22 in 44 m (do 28. 12. med 30 in 60 m); na NIZKI in SREDNJI je brez anizotropije in ugasne med 18 in 36 m. Razmerje proti `main` 091b87a, mediana izmeničnih zagonov, 844×390, sence, privzeta kamera za avtom, programski izris:

| mesto | NIZKA suho / dež | SREDNJA suho / dež | VISOKA suho / dež | VISOKA suho, ms `main` → zdaj |
|---|---|---|---|---|
| 460 m | 0,99 / 1,00 | 0,95 / 0,95 | 1,06 / 1,06 | 118,0 → 124,6 |
| 1100 m | 1,01 / 1,02 | 0,98 / 0,98 | 1,07 / 1,07 | 107,1 → 115,0 |
| 1330 m | 0,95 / 0,94 | 0,91 / 0,92 | 1,03 / 1,01 | 118,0 → 121,1 |
| 1950 m | 0,93 / 0,93 | 0,88 / 0,88 | 1,01 / 1,01 | 117,3 → 118,8 |

Na telefonu ni merjeno.

**Hitrost pri 460 m na NIZKI (28. 12. 2026)**: glavni vzrok niso bili klici risanja, ampak oglišča tal, skale in vasi, ki jih teren zakriva. `hideBehind` v `js/world-ghoufi.js` ne riše tega, kar je v celoti za tlemi (celice 2,5 m, previdna ocena), in ne meče senc, ki v celoti padejo za tla; kosi ob cesti so krajši (skala 32 m, vas 30 m, kamni in rob 65 m). Klicev je zato več (460 m: `main` 66, prej 98, zdaj 120), oglišč manj (395, 389 in 302 tisoč). Videz ostane isti. Razmerje proti `main` a6d1e46, mediana izmeničnih parov (460 m 44, drugje 16), Normalno + cenejše sence:

| mesto | NIZKA suho / dež | SREDNJA suho / dež | VISOKA suho / dež |
|---|---|---|---|
| 460 m, sam | 1,07 / 1,05 | 1,00 / 1,00 | 0,99 / 0,98 |
| 460 m, gneča | 1,05 / 1,06 | 1,00 / 0,96 | 0,97 / 0,98 |
| 660 m | 1,00 / 0,98 | 0,91 / 0,94 | 0,98 / 0,95 |
| 1560 m | 1,04 / 1,02 | 0,92 / 0,90 | 0,87 / 0,94 |
| 2600 m | 1,11 / 1,06 | 0,98 / 1,00 | 0,96 / 0,99 |

Šum je 3–5 %. Ponovitev pri 460 m na NIZKI, sam, 2 × 200 parov: suho 1,06 in 1,09, dež 1,05 in 1,06; suho je torej tik ob cilju 1,08. Pri 2600 m na NIZKI je bilo razmerje pred popravkom enako (44 parov: suho prej 1,14, zdaj 1,13; dež prej 1,08, zdaj 1,03). Na telefonu ni merjeno.

**Senčilo hiš v vasi (29. 12. 2026; `js/world-ghoufi.js`, `vasMat`; samo grafika).** Slika kamna se zdaj prebere enkrat, pred pogojem stena/streha, zato je njena raven podrobnosti določena na vsaki grafični kartici in tudi v WebGL 1. Napaka je bila tu samo možna, ne vidna: vseh 15.352 trikotnikov vasi ima eno samo normalo in eno vrsto, pogoj se torej znotraj trikotnika ni menjal. Izris je enak: 0 razlik v pikah pri 460, 700 in 900 m (NIZKA, NIZKA + cenejše sence, VISOKA; poleti in pozimi, suho in dež). Čas (mediana 20 izmeničnih parov, 700 in 900 m) je med −1 in +1 %, enkrat +7 % (NIZKA, zima, 900 m, ko je hkrati tekla še druga meritev). Na telefonu ni merjeno.

**Grafika kot v resnici, P18, 1. krog (1. 1. 2027; `js/world-ghoufi.js`; samo grafika; čaka uporabnikov »ok«).** Osem mest (100, 460, 660, 960, 1300, 1560, 1960 in 2600 m) je bilo na sliki s kamere za avtom primerjanih z viri ([raziskava](ghoufi-raziskava.md), »Grafika kot v resnici, P18, 1. krog«). Popravljenih je pet največjih razlik:

- **Tla ob cesti**: prej kot sipine s temnimi progami, zdaj zemlja z ostrim apnenčastim drobirjem vseh velikosti (1,6 do 20 cm). Skupne vetrne brazde so tu samo na tretjini. Bankina, teren in nizka skala imajo ob stiku isto barvo, normalo in lise, zato med njimi ni ravnega šiva.
- **Rastje**: alfa iz tankih bilk s slamnato staro travo, pelin kot siva blazina, suhi grmički iz vejic, feničanski brin iz 4 do 6 pokončnih gruč, drobni šopi (16 do 46 cm) tudi tik ob cesti; vse s senco na strani proč od sonca.
- **Skalne police**: bloki z navpičnimi razpokami, izmaknjeni in odlomljeni bloki, kamenje pod njimi ter mehka senca ob vznožju; vrh in vznožje se izgubita v tleh.
- **Stena kanjona**: meje plasti so bolj neenakomerne, plasti se lomijo in izginjajo, čez njih tečejo žlebovi z osončeno in senčno stranjo. To velja samo za strmino, ki je od ceste dlje od okoli 44 m.
- **Počivališči** (vidno pri 1960 m): prod se mehko in neenakomerno izgubi v pobočje, kamni v njem so isti kot v tleh.

Potek, širina, višine, podlage in ograje so isti. Trdne ovire so iste na vseh šestih stopnjah kakovosti (419 = 419, primerjava z osnovo `zbirna/krog16`). Veliki balvani so na istih mestih in enako veliki, samo odtenek temnejši.

Obremenitev na NIZKI (`tests/browser/perf.test.mjs`, šest mest; meja je 193 klicev in 267 tisoč oglišč):

| Mesto | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Klici, prej → zdaj | 137 → 140 | 156 → 159 | 155 → 164 | 169 → 176 | 138 → 143 | 176 → 181 |
| Oglišča (tisoč), prej → zdaj | 217 → 226 | 196 → 204 | 204 → 207 | 196 → 214 | 142 → 151 | 150 → 163 |

Tabela je iz časa pred zadnjim zmanjšanjem risanja na daleč (spodaj). Zadnji zagon testa (`PERF_ONLY=ghoufi`) je zelen: največ 174 klicev in 218 tisoč oglišč.

Čas slike na NIZKI glede na osnovo (844×390, programsko risanje, mediana 20 do 24 izmeničnih parov; cilj 1,08; pri 660 m v dežju in pri 960 m merjeno po zadnjem zmanjšanju, drugod pred njim):

| | 100 m | 460 m | 660 m | 960 m | 1300 m | 1560 m | 1960 m | 2600 m |
|---|---|---|---|---|---|---|---|---|
| suho | 1,06 | 1,06 | 1,08 | **1,09** | 1,02 | 1,06 | 0,99 | 1,04 |
| dež | | 1,08 | 1,06 | **1,10** | | | | |

Šum je 3–5 %. Pri 960 m je največ polic in cilj je še malo presežen (pred zmanjšanjem v istih meritvah 1,13 in 1,14); programsko risanje računa oglišča dražje od grafične kartice. Na telefonu ni merjeno. Da se čas ne poveča bolj, se najmanjši kamni, rastline in deli polic na NIZKI nehajo risati na tretjini razdalje kot na SREDNJI in VISOKI (prej na polovici). Na mirujoči sliki NIZKE se zaradi tega spremeni 0,3 do 1,1 % točk (660, 960, 1560 m); med vožnjo prehod ni posebej preverjen. SREDNJA in VISOKA sta nespremenjeni.

Golden posnetki niso osveženi. Spremenijo se: `tests/golden/perf.json` (`maxCalls` 171 → okoli 174, `maxKverts` 225 → okoli 218) in `tests/golden/proge/ghoufi.json`, del `world` (mreže 1041 → 1150, oglišča 925.860 → 1.255.964, prstni odtis). Primerki (67), predmeti (106), gledalci (67), `sim` in `races` so isti.

Odprto: skupni relief ob cesti (`js/vzmetenje.js`) v ovinkih proge z `offSurface: 'gravel'` riše vetrne brazde kot na pesku; tu so zato oslabljene v materialu proge. Splošna svetlost in nasičenost tal proti satelitu ostajata odločitev uporabnika (308/309). 

Slike prej/potem z istih osmih mest (VISOKA, suho, dan) so na veji `slike/ghoufi-P18-0101`.

Testi (`PROGE=ghoufi node tests/run.js --related --brskalnik`): 16 od 17 zelenih, tudi `gfx2`–`gfx6` in `world2`–`world4` (tam ghoufi nima svojega dela, celoto preverita `gfx` in `world`). Rdeč je `browser/world.test.mjs`, eno preverjanje od štirih: referenca `world` za ghoufi, ker golden ni osvežen. Celoten krog z vsemi progami ni bil zagnan do konca.

**Še manjka**: osvežitev golden (`perf.json`, `proge/ghoufi.json`), uporabnikov »ok« za videz, čas na telefonu in cilj 1,08 pri 960 m.
