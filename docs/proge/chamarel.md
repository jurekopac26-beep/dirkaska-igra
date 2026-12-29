# Chamarel, Mavricij (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `chamarel` (`js/tracks/chamarel.js`)

Cesta z jugozahodne obale Mavricija na planoto Chamarela v pravem merilu (5,0 km). Proga se začne nad obalo pri Case Noyale (34 m, ~20,42° J, 57,37° V) in se po gozdnatem pobočju povzpne skozi tri lasnice (~1,8, 2,2 in 2,5 km). Najvišja točka vzpona je razgledišče (~300 m, ~2,9 km). Cesta se nato spusti v vas Chamarel in se znova dvigne proti Plaine Champagne. Cilj je na ~373 m.

- **Dirka**: tekmeci po izbiri v meniju (*Opponents*), štart nad obalo, en vzpon do cilja. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje. Medalje: zlata 2:44, srebrna 2:52, bronasta 3:05; v dežju 3:18 / 3:28 / 3:44. Zlato je čas relijskega avta na avtopilotu.
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, avtobusi, kak tovornjak, motoristi, ob cesti kolesarji), **levi promet** kot na Mavriciju.
- **Policija**: beg pred policijo do Plaine Champagne; patrulje imajo samo generičen napis POLICE.
- **Imena pod uro** (13, vsa do 60 m od ceste, [raziskava](chamarel-raziskava.md)): Case Noyale, Gozd, Grmovje, Serpentine · 196 m, Druga serpentina, Tretja serpentina, Razgledišče · 300 m, Pešpot, Chamarel, Cerkev, Postajališče, Proti Plaine Champagne · 341 m, Gozd nad Rivière Noire. Samo zemljepisna in opisna imena, brez imen posestev, lokalov in znamenitosti s plačljivim vstopom.
- **Oblika in višine**: sredinska črta iz OpenStreetMap, zglajena. Cesta je v igri široka 9 m (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m), dva pasova, omejitev 40 km/h na večjem delu. Višine iz Copernicus DEM GLO-30, očiščene: do 13 % navzgor in do 9 % navzdol pri spustu v vas.
- **Brez padca**: ob cesti jeklene ograje (kjer jih ni videti, nevidna stena). Padec čez rob je samo na Killarju.
- **Izletna cona** (`docs/proge-po-drzavah.md`): v OpenStreetMap ni stavbe do 3 m od asfalta; v igri je ograja do 3 m od roba asfalta na 45 % dolžine (levo 30 %, desno 21 %; povprečno 4,9 m), manj kot polovica, zato se proga lahko začne.

Okolica: skupna okolica prelazov `buildPrelaz` (`js/world-prelaz.js`) z videzom `PL_LOOK.chamarel` in lastnimi deli v `js/world-chamarel.js`.

- **Vlažno tropsko višavje** konec suhe dobe (Sentinel-2, 4. 9. 2025):
  - gost temnozelen gozd na pobočjih in svetlejša trava ob vasi;
  - rdeče-rjava vulkanska prst v brežinah in usekih, temen bazalt;
  - raba tal iz ESA WorldCover: gozd 69 %, trava 17 %, grmičevje 12 %, pozidano 1 %.
- **Ob cesti**:
  - razgledišče na vrhu vzpona: tlakovano postajališče z nizkim zidcem iz bazalta na strani, kjer teren pada proti obali;
  - sladkorni trs v gostih vrstah samo na njivah iz vira (celice ESA WorldCover 2021 ob vasi, ~3850 do 4000 m); vrsta posevka v viru ni zapisana, trs je izbran kot značilen za okoliš;
  - pokošen pas ob asfaltu, proti ograji in za njo višja trava, ob robu gozda nizko grmovje (širina pokošenega pasu v viru ni določena);
  - vaška cerkev pri križišču proti Plaine Champagne (obris iz OpenStreetMap): bela, z rdečo pločevinasto streho in nizkim zvonikom, brez imena in napisov;
  - hiše iz obrisov 53 stavb iz OpenStreetMap, pod valovito pločevino (siva, rdeča, modra, zelena) ali ravnimi betonskimi strehami, generične in brez napisov; velika stavba pri ~4286 m (2195 m²) je sestavljena iz devetih kril po svojem obrisu.
- **Obzorje**: pravi teren ~9 km naokoli (Copernicus DEM) z oceanom in meglico pod pobočjem.
- **Cesta**: bela prekinjena sredinska črta (privzeta, ker za oznake ni vira), črno-rumene smerne table in jeklene ograje. Nobenih imen podjetij ali znakov služb.
- **Odcepi in parkirišči** (OpenStreetMap, 21. 12. 2026): 13 stranskih cest na pravih mestih (712 do 4368 m), vsaka z zaporo; od 23. 12. 2026 tudi tlakovana pot desno pri 3066 m in razcep druge regionalne ceste desno pri 3091 m (plitev kot, zato je krak v podatkih začet 12 m prej na skupnem vozišču, `def.ustje`; zapora stoji počez na kraku). Manjše parkirišče (~3030 m) in večje (~4414 m, uvoz z odcepa pri 4368 m) z nekaj avti. Večje ima natančen obris iz OpenStreetMap. Material površine in črte v viru niso določeni (OpenStreetMap, 23. 12. 2026: parkirišči in dovozi nimajo oznake `surface`): narisan je asfalt s teksturo ceste, od 23. 12. 2026 z belimi črtami parkirnih mest (tretja faza), z obrabljenim robom in mehkim prehodom na dovoz.
- **Živali**: makaki v gozdu, čaplje ob cesti.
- **Približki**: skale, drevje in gledalci so razporejeni po rabi tal in legi ob cesti, ne po resničnih legah. Hiše so preproste oblike po obrisih.
- **Prelet proge** pred vožnjo na čas ob startu iz menija (kot na Pikes Peaku): start, Serpentine, Razgledišče, Chamarel, cilj; imena so iz seznama krajev zgoraj. (Od 29. 12. 2026 se ne predvaja: dirka se začne takoj, podatki `fly` ostanejo v datoteki proge.)

## Druga faza realizma (23. 12. 2026)

Vsa proga pregledana s kamero za avtom na 100 m in primerjana z OpenStreetMap in višinskim modelom Copernicus GLO-30. Os in širina ceste ustrezata (mediana odmika 0,3 m, 7,2 m), višina ceste odstopa od modela v mediani 0,2 m, na 80 % dolžine med −1,4 in +2,3 m, največ 6,9 m v gozdu pri ~1480 in 1560 m, kjer model meri krošnje. Dodana odcepa pri 3066 in 3091 m: ![Odcepa, prej levo, potem desno](../slike/chamarel-faza-2/odcepa-3066-3091-pred-po.webp)

Odprta vprašanja (v virih ni podatka, zato ni spremenjeno):

1. **Pokošen pas in posek** (pas odgovorjen 23. 12., glej »Odgovora 23. 12.«; kje se začne gozd, ostaja odprto): kako širok je pokošen pas ob asfaltu in kako daleč od ceste se začne gozd? Zdaj sega nizka trava do polovice razdalje do ograje.
2. **Barva prsti** (odgovorjeno 23. 12., glej tretjo fazo): ali je rob ob asfaltu res rdeče-rjav po vsej dolžini? ![Pas in prst pri 1300 m](../slike/chamarel-faza-2/pas-prst-1300m.webp)
3. **Parkirišči in hiše**: iz česa sta površini parkirišč (3030 in 4414 m) in stene hiš? Parkirišči sta odgovorjeni 23. 12. (glej tretjo fazo); stene hiš ostajajo odprte.
4. **Tlakovan pas pri 4388 m, desno** (odgovorjeno 23. 12., glej tretjo fazo): OpenStreetMap ima 47 m dolgo pot iz tlakovcev, vzporedno s cesto, 5 do 6 m od sredine, brez širine. Ali je to postajališče, pločnik ali uvoz in kako širok je? ![Parkirišče in rob ceste pri 4400 m](../slike/chamarel-faza-2/parkirisce-4400m.webp)
5. **Križišče pri 3660 m**: ali imata zaprta kraka talne črte? Zdaj sta brez njih.
6. **Zid v lasnicah (~1665, 2200 in 2500 m, notranja stran)** (odgovorjeno 23. 12., glej »Odgovora 23. 12.«): dva kosa zidu se prekrivata z ostrim vogalom. Zidovi in ograje so skupni graditelj (delo drugih sej), tu niso popravljeni. ![Zid pri 2200 m](../slike/chamarel-faza-2/zid-2200m.webp)

## Tretja faza realizma (23. 12. 2026)

Izvedene so tri odločitve uporabnika s strani Odločitve (kartice 313 do 315), nič drugega. Slike s kamero za avtom, prej in potem.

- **Rob ob asfaltu (313, izbira 3)**: rdeče rjava prst je samo ponekod, vmes je trava roba. Pas je širok 0,45 m kot prej; prst je v zaplatah po ~5 do 40 m na približno četrtini dolžine. Kje točno je prst gola, v virih ni: razpored je ocena. ![Prej](../slike/chamarel-faza-3/rob-1300m-pred.webp) ![Potem](../slike/chamarel-faza-3/rob-1300m-po.webp)
- **Parkirišči (314, izbira 3)**: asfalt z belimi črtami parkirnih mest. Mere in razpored mest v OpenStreetMap niso zapisani, zato so ocena: mesta 2,5 × 4,8 m pravokotno na daljšo stranico, črte široke 0,1 m; na večjem (~4414 m) vrsta ob vsaki daljši stranici in ~5 m vozni pas vmes, na manjšem (~3030 m) ena vrsta ob daljnem robu; kjer čez vrsto pride uvoz, črt ni. Skupaj 48 črt in 45 mest. Avtov je toliko kot prej (4 in 2), stojijo v mestih. ![Prej](../slike/chamarel-faza-3/parkirisce-3030m-pred.webp) ![Potem](../slike/chamarel-faza-3/parkirisce-3030m-po.webp)
- **Tlakovan pas (315, izbira 2)**: ozek tlakovan pločnik desno ob cesti od 4389 do 4435 m (46 m), raven s tlemi, brez trka. Poteka po črti poti iz OpenStreetMap, zadržan med robom asfalta in ograjo (sredina 4,75 do 5,42 m od osi, notranji rob 0,10 m od roba ob asfaltu; pregled B552). Pot v OpenStreetMap (way 1365694308, 19,4 + 18,9 + 9,0 m) je označena `highway=residential`, `surface=paving_stones`, torej v viru cesta in ne pločnik; pločnik je izbira uporabnika. Širina 1,2 m, velikost tlakovcev (0,2 × 0,1 m) in siva barva so ocena, v viru jih ni. ![Prej](../slike/chamarel-faza-3/parkirisce-plocnik-4400m-pred.webp) ![Potem](../slike/chamarel-faza-3/parkirisce-plocnik-4400m-po.webp)

Meritve: rob trka (ograja) in naklon ceste se nista spremenila. Ograja desno ob pločniku je 6,40 m od osi pred in po spremembi (4364 do 4416 m; 6,67 do 7,07 m pri 4435 do 4441 m), naklon ceste tam 8 do 11 % pred in po; datoteka `js/tracks/chamarel.js` ni spremenjena. Risanje: tri dodatne mreže (črte dveh parkirišč, pločnik), torej največ 3 klici več (v `tests/golden/perf.json` 172, največ 211; pregled B552 je na izhodišču izmeril 177, z dovoljenim odstopanjem največ 216, in en grm več, 1036 namesto 1035) in manj kot 2 tisoč dodatnih oglišč (ocena iz števila črt).

## Odgovora 23. 12. 2026 (veja `dodelava/chamarel-odgovori-2312`)

Izvedeni sta dve odločitvi uporabnika, nič drugega. Besedila kartic v repozitoriju ni, zato so številke ocena. Slike s kamero za avtom, prej in potem.

- **`chamarel-pas`, izbira C (širši pas)**: nizka, pokošena trava sega do treh četrtin razdalje med asfaltom in ograjo (prej do polovice), visoka trava pred ograjo je samo še v zunanji četrtini (šopi od treh četrtin razdalje plus 0,3 m do 0,45 m pred ograjo) in samo tam, kjer je ograja vsaj 5 m od roba asfalta: kjer je bližje, je pred ograjo ni (pas bi bil ožji od 0,5 m, `verges` v `js/world-chamarel.js`). Za ograjo je visoka trava kot prej. Širine pokošenega pasu v virih ni: tri četrtine so ocena. ![Prej](../slike/chamarel-odgovori-2312/pas-1300m-pred.webp) ![Potem](../slike/chamarel-odgovori-2312/pas-1300m-po.webp)
- **`chamarel-zid`, izbira A (en zid)**: zid med krakoma lasnice teče naprej po notranji strani ovinka kot en kamnit zid, dokler svet za ograjo leži več kot 0,6 m pod cesto (največ 40 m in ne v sam vrh lasnice, kjer se točke ograje stisnejo). Prej je tam stal drug, temen kos (zunanji rob jarka kot zemljena stena) z ostrim vogalom ob zidu. Stikalo `wallRound` v `js/world-prelaz.js` je vključeno samo za Chamarel, druge proge se rišejo enako. Črta ograje (rob trka) in `js/tracks/chamarel.js` nista spremenjena. ![Prej, 2200 m](../slike/chamarel-odgovori-2312/zid-2200m-pred.webp) ![Potem, 2200 m](../slike/chamarel-odgovori-2312/zid-2200m-po.webp) ![Prej, 2500 m](../slike/chamarel-odgovori-2312/zid-2500m-pred.webp) ![Potem, 2500 m](../slike/chamarel-odgovori-2312/zid-2500m-po.webp)

Ostane: v samem vrhu lasnic (zadnji ~2 m) so ozki trikotniki bankine vidni kot tanke temne črte, enako kot prej (tudi pri 560 m).

## Bližje resničnosti (25. 12. 2026, veja `proge/chamarel-posodobitev-2512`)

Spremenjena je samo datoteka videza `js/world-chamarel.js`; trasa, širina, ograja, fizika in `js/tracks/chamarel.js` so enake. Primerjanih je bilo 16 točk s kamero za avtom, v treh krogih.

- **Gozd**: višina krošenj je na vsakem mestu po javnem zemljevidu višin krošenj (mreža 40 m; pobočje večinoma nizek gozd do ~10 m, višji nad Rivière Noire). Prej so bila drevesa prevelika, z golimi debli in krošnjami nad cesto. Zdaj ima drevo več tankih debel in razrahljano krošnjo, nad cesto ne sega nobena. Oblike so splošne, vrsta drevesa na posameznem mestu ni v viru.
- **Podrast**: goščava grmovja namesto okroglih blazin, na robu gozda gostejša; tu in tam palma ali pandan, več ob hišah in v nižini (delež je ocena).
- **Tla**: pod drevesi rjavo zelena gozdna tla namesto pašniške trave, na odprtem posamezne suhe zaplate (konec sušne dobe).
- **Rob ob asfaltu**: zaplate gole prsti ostajajo na istih mestih (odločitev 313), a so nazobčane, mehko izginejo v travo in so široke do ~1 m; prej so bile ravne deske širine 0,45 m.
- **Skale in brežine**: temnejši bazalt in rjava prst namesto oranžnih kamnov.
- **Cerkev**: svetle stene tudi v senci, okna, vrata in manj živa streha. Tloris je iz OpenStreetMap, okna in vrata so ocena.
- **Gledalci**: ob lasnicah in cesti manj kot polovica prejšnjih. Vrsti ob štartu riše skupna koda in sta ostali.

Pogled na morje: kamera za avtom gleda navzdol in obzorja ne pokaže, zato morja s ceste ni mogoče videti drugače kot čez rob; tu ni spremembe.

Meritev na telefonu (`perf.test.mjs`): povprečno 155 in največ 174 klicev risanja, povprečno 619 in največ 825 tisoč oglišč (meja 300 in 900 tisoč). Na najnižji stopnji grafike so krošnje preprostejše.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py chamarel --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
