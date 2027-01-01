# Džebel Hafit, Združeni arabski emirati (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `hafit` (`js/tracks/hafit.js`)

Gorska cesta na severni konec Džebel Hafita, osamljenega apnenčastega grebena na meji z Omanom južno od Al Aina, v pravem merilu (4,85 km): najbolj ovinkast del ceste. Proga se začne ob vznožju grebena (376 m, ~24,10° S, 55,76° V), gre skozi prvo vrsto lasnic na golem pobočju nad prodnato ravnino, po useku v apnenčasti steni in skozi zadnje ovinke do ~769 m; cilj je tik za tem. Ves čas navzgor, devet lasnic.

- **Dirka**: 21 tekmecev (v meniju *Opponents* do 90, `maxRivals`), štart ob vznožju, en vzpon do vrha. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje (zlata 2:20, srebrna 2:27, bronasta 2:38, v dežju 2:50 / 2:59 / 3:12; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, avtobusi, kak tovornjak, motoristi, ob cesti kolesarji).
- **Policija**: beg pred policijo do vrha; patrulje imajo samo generičen napis POLICE.
- **Imena pod uro**: Razgledišče · 450 m, Prva lasnica · 480 m, Serpentine · 509 m, Apnenčasta stena · 555 m, Nad puščavo · 605 m, Vrh vzpona · 758 m (samo zemljepisna in opisna imena; brez imen hotela na vrhu, parka ob vznožju in trgovin).
- **Oblika in višine**: sredinska črta iz OpenStreetMap (zglajena, najtesnejši ovinki odprti na polmer ~9 m), cesta v igri široka 10 m: vozišče navzgor z dvema pasovoma (dirka teče po njem); levo za ločilnim pasom je narisano vozišče navzdol z enim pasom (kot v OpenStreetMap, glej tretjo posodobitev spodaj). Višine iz Copernicus DEM GLO-30, očiščene: ves čas navzgor, največ 12 %.
- **Brez padca**: ob vsej cesti nizka betonska varnostna ograja (od pete posodobitve spodaj; prej jeklena); padec čez rob je samo na Killarju (odločitev uporabnika 13. 11. 2026). Desna ograja je do ~3 m od roba na več kot polovici dolžine, leva stoji za pasom navzdol (5,8 m ali več od roba dirkalne ceste); progo je uporabnik izbral kot izjemo pravila izletne cone (14. 11. 2026).

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.hafit` in lastnimi deli v `js/world-hafit.js`):

- **Pozna jesen v puščavskem gorovju**: bled krem, bež in siv apnenec, rjava melišča in prod pod grebenom, nekaj suhega grmičevja, brez gozda (raba tal iz ESA WorldCover in Sentinel-2: melišča in golo tla 94 %, skala 3 %, grmičevje 1 %, pozidano 1 %).
- **Ob cesti**: nekaj akacij nizko na produ, hiše z ravnimi strehami (obrisi stavb iz OpenStreetMap, generične, brez napisov), dve asfaltni parkirišči z razglediščem po OpenStreetMap (spodnje ~780–920 m desno, zgornje za ciljem ~4.920–5.035 m desno). Za ograjo trije jambori, skalni pragi ob črtah pečin, odcep servisne ceste (~3.605 m levo) in vodni rezervoar po OpenStreetMap. Cestnih svetilk igra **ne riše** (v OpenStreetMap ob tej cesti niso vrisane; odločitev 24. 12. 2026).
- **Obzorje**: pravi teren ~9 km naokoli (Copernicus DEM): greben in puščavska ravnina z meglico.
- **Cesta**: oznake ZAE (rumena robna črta ob ločilnem pasu na levi, bela na desni, bela prekinjena črta med pasovoma, v ovinkih neprekinjena), črno-rumene smerne table, betonska ograja ob obeh robovih; nobenih imen podjetij ali znakov služb.
- **Dirka**: štart z lučmi, portali kontrolnih točk z višino, cilj s tablo JEBEL HAFEET · UAE; malo gledalcev (`fewFans`), redarji in snemalci; divje koze na policah, kakšna kamela ob vznožju.
- **Približki**: akacije, skale in gledalci so razporejeni po rabi tal in legi ob cesti, ne po resničnih legah; hiše so preproste oblike po obrisih.

## Posodobitev 24. 12. 2026: meritve po OpenStreetMap

Vir: OpenStreetMap (© sodelavci OpenStreetMap, ODbL 1.0), izvleček okolice ceste 24. 12. 2026; koordinate preračunane v metre od štartne črte. Spremenjen je samo `js/world-hafit.js`; os, širina, višine ceste in fizika so nespremenjene (medalje in čas avtopilota enaki kot prej). Slike: [pred](../slike/hafit/hafit-parkirisca-pred.webp), [po](../slike/hafit/hafit-parkirisca-po.webp), [vprašanja](../slike/hafit/hafit-vprasanja.webp).

Izmerjeno:

- **Os**: vozišče navzgor v OpenStreetMap se z osjo igre ujema na ≤ 0,3 m. Vozišče navzdol (en pas) teče ~6 m levo od osi; v igri je bil tam gramoz (vprašanje 3; od tretje posodobitve spodaj je narisano).
- **Stavbe**: 9 obrisov v `bld` se z OpenStreetMap ujema na ≤ 1,2 m. Hišo ob spodnjem parkirišču (53,7; 489,0) je graditelj izpustil, ker njen vogal sega v ograjo širše ceste igre: zdaj stoji 5 m dlje od ceste (približek). Dva obrisa pri (527; 2130) in (511; 2142) sta v OpenStreetMap `building=roof`: narisana sta kot odprta nadstreška, ~110 m levo od ceste (na posnetkih s ceste ju ni videti). Zadnji obris (-674; -176) je predaleč in ni narisan.
- **Spodnje parkirišče** (desno, ~780–920 m): obris ploskve `amenity=parking`, razgledišče, informacijska tabla (brez napisa). **Zgornje parkirišče** (desno za ciljem, ~4.920–5.035 m): poenostavljen obris, ograja ob robu (`barrier=fence`), klop, tabla. Parkirani avti v svetlih barvah (11).
- **Svetilke**: v OpenStreetMap je 5 točk `highway=street_lamp`, vse 250–630 m od proge ob drugi cesti; oznake `lit` na cesti ni. Svetilk ob vzponu zato nisem vklopil.
- **Barve avtov**: temno siva barva parkiranih avtov graditelja zamenjana s srednje sivo (pravilo: nobenih črnih ali zelo temnih avtov).

Ocene (ne meritve): višina obeh ploskev sledi višini ceste ob njiju (OpenStreetMap višin nima; višinski model igre je tam 4–16 m pod cesto igre); asfalt se začne 1,9 m za ograjo ceste; ograja parkirišča 1,3 m, stebrički na ~3 m; velikost table in klopi; število in lega parkiranih avtov.

Poraba (nizka kakovost): test `perf` 108 klicev na sličico (največ 130) in 470 tisoč oglišč (največ 655 tisoč); ob parkiriščih 69–88 klicev in 261–387 tisoč oglišč.

Odločitve o vprašanjih (24. 12. 2026, nadrejena seja po veljavnih pravilih: samo po virih, vožnja enaka):

1. **Svetilke**: A, brez svetilk (ni vira).
2. **Razgledišče pri 3.750 m** (ime pod uro »Razgledišče · 671 m«) nima podlage v OpenStreetMap; resnični razgledišči sta pri ~896 m in ~5.005 m. A pustiti, B odstraniti zidec in senčnico ter ime prestaviti. **Odgovor uporabnika 24. 12.: B** (izvedeno, tretja posodobitev spodaj).
3. **Vozišče navzdol** ~6 m levo: A pustiti gramoz, B narisati pas navzdol z ločilnim pasom (širina in os dirkalne ceste ostaneta). **Odgovor uporabnika 24. 12.: B**, »Pas navzdol naj bo tudi 2 pasovni ce je tak v resnici« (izvedeno, tretja posodobitev spodaj).
4. **Vhoda na parkirišči**: A, ograja ceste ostane neprekinjena.
5. **Stolpi**: B, narisani (spodaj).
6. **Skalni useki, servisna cesta, rezervoar**: B, narisani (spodaj).
7. **Črne strehe** parkiranih avtov: zastavica samo za to progo (spodaj).

## Druga posodobitev 24. 12. 2026: stolpi, skalni pragi, servisna cesta, rezervoar

Vir: OpenStreetMap (isti izvleček). Vse je samo videz za ograjo ceste: nič se ne da zadeti, tla in ograja se ne spremenijo; os, širina, višine ceste in fizika so nespremenjene (medalje in čas avtopilota enaki). Slike: [pred](../slike/hafit/hafit-okolica-pred.webp), [po](../slike/hafit/hafit-okolica-po.webp), [dež in noč](../slike/hafit/hafit-okolica-dez-noc.webp).

- **Stolpi** (`man_made=tower`, točke 2095840857, 2095840856, 2095895669) pri ~265 m, ~600 m in ~4.855 m desno. Oznak o vrsti in višini ni: preprost siv jambor ~24 m na betonskem podstavku (ocena). Stolp pri ~600 m je v OpenStreetMap 13,3 m od osi, kar je znotraj ograje širše ceste igre: stoji 4,7 m dlje od ceste.
- **Skalni pragi** (`natural=cliff`, 17 črt): ob vsaki črti do 220 m od ceste vrsta apnenčastih blokov, 43 odsekov, 1.179 blokov. Višin v OpenStreetMap ni: višina bloka sledi padcu tal igre čez črto, ~0,4–5,5 m (ocena). Blizu ograje, parkirišč, hiš, stolpov in servisne ceste jih ni.
- **Servisna cesta** (`highway=service`, `surface=asphalt`, pot 199588778): odcep levo pri ~3.605 m, siv asfaltni trak, položen na obstoječa tla, začne se za ograjo (ograja ni prekinjena). Širine v OpenStreetMap ni: 4 m (ocena).
- **Rezervoar** (`man_made=storage_tank`, `content=water`, točka 12463870599) pri (538; 2169), ~144 m levo od osi pri ~4.990 m: bled betonski valj, polmer 5 m, ~5 m nad tlemi (ocena); s ceste ga na posnetkih ni videti.
- **Parkirani avti**: `parkedLight: true` v `js/tracks/hafit.js`; skupna koda (`js/world.js`, `PC_STARO`) na tej zamrznjeni progi uporabi svetlejše barve in ne riše črnih streh. Druge proge nespremenjene.

Poraba: test `perf` (nizka kakovost) 110 klicev na sličico (največ 132) in 475 tisoč oglišč (največ 652 tisoč); prej 108 in 470. Na 15 mestih ob novih predmetih na nizki kakovosti 75–116 klicev in 307–544 tisoč oglišč.

Nepreverjeno: višine ceste proti višinskemu modelu (orodje `tools/proga/proga.py` potrebuje knjižnico, ki je v tej seji ni bilo), potok in vodne površine, resnične lege svetilk, nadstreška in rezervoar od blizu, resnična oblika in višina stolpov ter pečin.

## Tretja posodobitev 24. 12. 2026: razgledišče in pas navzdol

Odločitvi uporabnika 24. 12. (stran Odločitve, kartici 467 in 468, obakrat B). Spremenjeni `js/tracks/hafit.js`, `js/world-hafit.js` in `tests/hafit.test.js`. Slike: razgledišče [pred](../slike/hafit/hafit-razgledisce-pred.webp), [po](../slike/hafit/hafit-razgledisce-po.webp); pas navzdol [pred](../slike/hafit/hafit-pas-navzdol-pred.webp), [po](../slike/hafit/hafit-pas-navzdol-po.webp).

- **Razgledišče**: zidec in senčnica pri ~3.750 m sta odstranjena (brez podlage v OpenStreetMap). Ime pod uro je zdaj »Razgledišče · 450 m« pri 895 m, ob točki `tourism=viewpoint` na spodnjem parkirišču (28,9 m desno od osi); drugo resnično razgledišče (~5.003 m) je za ciljem.
- **Pas navzdol, število pasov**: vozišče navzdol je v OpenStreetMap pot 260571371: `highway=tertiary`, **`lanes=1`, `oneway=yes`**, `maxspeed=40`, `surface=asphalt`, v nasprotni smeri dirke, ~6,0 m levo od osi igre (90 % dolžine med 5,1 in 7,7 m), od ~160 m pred štartom do za ciljem. Vozišče navzgor ima `lanes=2`, `oneway=yes`. Pas navzdol je v resnici **enopasoven**, zato je tako tudi narisan.
- **Narisano**: ob levem robu dirkalne ceste ločilni pas (~1,25 m, krem, rumeni črti) in asfaltni pas navzdol (~3,6 m, bela zunanja črta), ob vsej dolžini. Širine, vrsta ločilnega pasu in barve črt so **ocena** (OpenStreetMap nima `width` ne oznak ločilnega pasu). Prometa po pasu navzdol ni.
- **Material ploskev na tleh** (popravek po pregledu 24. 12.): pas navzdol, ločilni pas, parkirišči in servisna cesta imajo svoj material brez izreza za kamero (prej luknja levo ob avtu), ki v dežju potemni kot cesta. Nizka podrobnost: največ 143 klicev in 740 tisoč oglišč.
- **Ograja in rob vožnje**: leva ograja je 2,4 m dlje (10,8–19,0 m od osi, prej 8,4–16,6 m), da pas stoji pred njo; desna stran, os, širina in višine dirkalne ceste so enake. Poenostavitev: ves levi rob do ograje vozi kot asfalt, tudi ločilni pas in ozek gramozni pas ob ograji.
- **Lestvica**: nov `recId: 'hafit2'` (stari časi ostanejo pod `hafit`). **Medalje enake** (avtopilot suho 138,7 s, dež 168,6 s, kot prej). `CRASH_AT` nespremenjen: vse štiri postavitve trka še vedno trčijo (škoda 0,58–0,96).
- **Preverjeno**: vseh 80 avtov, suho in dež, kronometer na avtopilotu: vsi pridejo na cilj; ena pomoč pri istih petih vožnjah kot prej, dotika ograje ni več (prej štiri vožnje). `tests/hafit.test.js` 16 od 16. Lasnici pri ~4.020 m in ~4.675 m pregledani na sliki. Zlati posnetki proge (`tests/golden/proge/hafit.json`) se spremenijo v vseh sedmih prizorih; osveži jih Združevanje.
- **Poraba** (nizka kakovost, test `perf`): 118 klicev na sličico (največ 144) in 512 tisoč oglišč (največ 724 tisoč); prej, po drugi posodobitvi, 110 (132) in 475 (652) tisoč.
- **Skale na strmini** (24. 12. 2026, slika `docs/slike/hafit/skale-2412-pred-po.webp`): kamen je stal na višini tal pod svojo sredino, zato je na strmini na spodnji strani visel. Med 1470 in 1600 m je imelo 29 od 32 skal rob nad narisanimi tlemi, največ 6,6 m. Z obstoječim stikalom `cragSit` (kot Sa Calobra) stojijo na najnižjih tleh pod svojim obrisom; na celi progi je najvišji preostali rob 0,13 m nad tlemi. Lega skal v tlorisu, cesta in vožnja so enake; po legi skal se premaknejo le senčenje ob tleh in okrasno življenje ob progi. Test `perf`: 118 klicev (največ 143) in 520 tisoč oglišč (največ 741 tisoč).

## Četrta posodobitev 31. 12. 2026: ločilni pas, pas navzdol, rob ceste

Samo videz (`js/world-hafit.js`); os, širine, fizika in lega vseh črt so enake. Črte na asfaltu so že bile narisane po pravilih drugih cest (robni črti, prekinjena ločilna, v ovinkih neprekinjena) in ostanejo.

- **Ločilni pas** je bil na soncu presvetel (skoraj bel): zdaj umirjen peščen ton. Barva je ocena (OpenStreetMap je nima).
- **Pas navzdol** (OpenStreetMap: `surface=asphalt`) je bil gladek in rjavkast: zdaj ima isti asfalt kot cesta navzgor.
- **Gramozni rob** ob črti je bil temno rjav trak: zdaj v tonu peska ob cesti.

## Peta posodobitev 1. 1. 2027: tla, skale, betonska ograja, parkirišči

Samo videz (`js/world-hafit.js`, odtenek svetlobe v `js/tracks/hafit.js`); os, širine, višine, črta ograje in fizika so enake (medalje in čas avtopilota enaki). Primerjano z 28 fotografijami te ceste in gore na Wikimedia Commons (CC BY 2.0 in 3.0, CC BY-SA 3.0 in 4.0; 2011–2023; samo vodilo za videz, nobena ni v igri) in z OpenStreetMap (izvleček 1. 1. 2027). Slike prej in potem: veja `slike/hafit-P18-0101`.

- **Tla**: bež do rožnato siv prod, gosto posut z ostrorobimi kamni, namesto gladke rjave ploskve; gostejše kamenje ob vznožju skal. Pas med asfaltom in ograjo ima isto podobo kot pobočje, brez šiva. Barve so izmerjene na fotografijah (odtenek 20–35°).
- **Skale**: ob črtah pečin iz OpenStreetMap plastoviti apnenčasti pragi namesto vrst blokov; oglate skale in razsuto kamenje namesto zaobljenih balvanov. Odstranjen je temen jarek, ki je tekel ob ograji in skalah.
- **Rastje**: redki zlato rjavi suhi šopi in nizki sivozeleni grmi; gostota je ocena po fotografijah.
- **Ograja**: na fotografijah stoji ob obeh robovih neprekinjena bleda betonska ograja s poševno notranjo stranjo in stiki na ~3–4 m; jeklene na njih ni, v OpenStreetMap ograja ni vrisana. Narisana je na isti črti kot prejšnja jeklena. Trki ostanejo enaki: `js/data/ograje.js` za to progo nima vnosa, zato jo fizika že prej šteje za beton.
- **Ločilni pas**: svetlo siv betonski trak, širok ~0,6 m (ocena po fotografiji), ob njem do rumenih črt asfalt. Širina pasu in lega vseh črt sta enaki.
- **Parkirišči in servisna cesta**: star siv asfalt s krpanimi razpokami in peskom, napihanim čez robove, položen na tla; v dežju potemni samo asfalt. Parkirnih mest ni narisanih (v OpenStreetMap jih ni).
- **Razlike, ki ostanejo**: v resnici stoji ograja tik ob robni črti, v igri je med asfaltom in ograjo še pas proda (levo, ob pasu navzdol, ~1–9 m, desno 3,4–11,6 m), ker se črta ograje v fiziki ne spreminja. Na fotografijah so ob cesti tudi svetilke; izpuščene so po odločitvi 24. 12. 2026, ki je bila sprejeta, ko vira zanje še ni bilo.

Poraba (`tests/browser/perf.test.mjs`, prej → zdaj): klicev risanja 111 → 117 (največ 139 → 146), oglišč 462 → 475 tisoč (največ 661 → 645 tisoč). Fizika, potek in širina ceste ter mesta vseh 38 čred (62 živali) so enaki kot prej.

Stanje in kaj manjka (1. 1. 2027):

- **Referenca** `world` (`tests/golden/proge/`) za hafit še ni osvežena, zato `world.test.mjs` tam pade, kot je pričakovano. Spremenili so se narisani deli in tla za podrte predmete (`propFloor`): sledijo narisanim tlom ob ograji, kjer jarka ni več. Vožnja jih ne uporablja. Število in mesta predmetov so enaki.
- **Odprti izbiri za uporabnika** (ostaja trenutno stanje): betonska ograja namesto jeklene; ožji, svetlo siv ločilni pas.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py hafit --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
