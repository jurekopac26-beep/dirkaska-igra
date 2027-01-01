# Chamarel, Mavricij (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `chamarel` (`js/tracks/chamarel.js`)

Cesta z jugozahodne obale Mavricija na planoto Chamarela v pravem merilu (5,0 km). Proga se začne nad obalo pri Case Noyale (34 m, ~20,42° J, 57,37° V) in se po gozdnatem pobočju povzpne skozi tri lasnice (~1,8, 2,2 in 2,5 km). Najvišja točka vzpona je razgledišče (~300 m, ~2,9 km). Cesta se nato spusti v vas Chamarel in se znova dvigne proti Plaine Champagne. Cilj je na ~373 m.

- **Dirka**: tekmeci po izbiri v meniju (*Opponents*), štart nad obalo, en vzpon do cilja. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje. Medalje: zlata 2:44, srebrna 2:52, bronasta 3:05; v dežju 3:18 / 3:28 / 3:44. Zlato je čas relijskega avta na avtopilotu.
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, avtobusi, kak tovornjak, motoristi, ob cesti kolesarji), **levi promet** kot na Mavriciju.
- **Policija**: beg pred policijo do Plaine Champagne; patrulje imajo samo generičen napis POLICE.
- **Imena pod uro** (13, vsa do 60 m od ceste, [raziskava](chamarel-raziskava.md)): Case Noyale, Gozd, Grmovje, Serpentine · 196 m, Druga serpentina, Tretja serpentina, Razgledišče · 300 m, Pešpot, Chamarel, Cerkev, Postajališče, Proti Plaine Champagne · 341 m, Gozd nad Rivière Noire. Samo zemljepisna in opisna imena, brez imen posestev, lokalov in znamenitosti s plačljivim vstopom.
- **Oblika in višine**: sredinska črta iz OpenStreetMap, zglajena. Cesta je v igri široka 9 m (odločitev uporabnika 25. 12. 2026: vse ceste vsaj 9 m), dva pasova, omejitev 40 km/h na večjem delu. Višine iz Copernicus DEM GLO-30, očiščene: do 13 % navzgor in do 9 % navzdol pri spustu v vas.
- **Brez padca**: tla ob cesti so do 14,5 m od osi največ 2,2 m nižje od nje. Padec čez rob je samo na Killarju.
- **Brez nevidne ograje** (31. 12. 2026, K1716, odločitev uporabnika): ob robu ceste ni več nevidne pregrade. Avto, ki je več kot 10 m od roba asfalta dlje kot 0,3 s, se vrne na cesto v smeri vožnje (`unfenced: [10, 0.3, 1]`, enako kot na progi Isuna). Avto še vedno ustavi, kar je narisano: jeklene ograje, skalni useki, zidovi v lasnicah, hiše v vasi in od 1. 1. 2027 ograja za gledalce pri CP4 (`rock`, zapiše ga `tools/chamarel-ovire.mjs`, izmerjeno v igri do 18 m od roba asfalta (K1741), ker pride avto v 0,3 s do 17 m daleč). Prej je bila pregrada brez narisane ograje levo na 3.590 m in desno na 3.390 m. V OpenStreetMap ob progi ni nobene ograje ali zidu (najbližja je 122 m stran), zato so narisane jeklene ograje domneva in so ostale na istih mestih. Črta se na koncu hiš in usekov odpira poševno 1:2 (ograje 1:1), da avto ob njej zdrsne; zato ga lahko ustavi nekaj metrov pred narisanim, večinoma več kot 10 m od asfalta. Pri vožnji v nasprotno smer je tak konec prej spustil avto v hišo ali usek; popravljeno (K1805, `js/core.js`: lega sredine avta glede na črto). Hiter avto je na poševnem začetku črte še vedno včasih prišel skoznjo; popravljeno (K1816, `js/core.js`: vogal do 3 m za črto, avto ga vrne po največ 0,5 m na korak). Fizika vožnje je enaka.
- **Trdni manjši predmeti** (31. 12. 2026, K1772, po pregledu K1741): avto ustavijo tudi parkirani avti, plastične zapore stranskih cest, drogovi portalov (CP1, CP4) in kamnita ograja razgledišča (`pillars`, 290 okroglih stebričkov na mestih in v merah, ki jih nariše igra; zapiše jih `tools/chamarel-ovire.mjs --pillars`). Izmerjeno z 2982 zapeljevanji s ceste (vsakih 10 m, obe strani, koti 0,2, 0,35 in 0,6 rad, 18 m/s): skozi te predmete prej 69, zdaj 0; udarcev brez narisanega predmeta 0. Gledalci pri CP4 stojijo za ograjo (glej naslednjo točko); skozi druge gledalce in sodnike avto še vedno pelje, njihovo mesto čaka odločitev uporabnika. Neodvisen pregled (K1788) je dodal še uto merilcev časa ob štartu in kamniti podstavek table za ciljem
- **Gledalci pri CP4 za ograjo** (1. 1. 2027, odločitev uporabnika): pred gledalci pri CP4 stoji na obeh straneh ceste trdna jeklena prenosna ograja, 1,8 m za robom ceste z bankino (29 kosov po 2,5 m; levo od 3984 do 4026 m, desno od 3985 do 4013 m, konca obrnjena navzven). Ljudje so ostali, kjer so bili, in stojijo vsaj 0,6 m za ograjo. Ograjo nariše `cpFence` v `js/world-chamarel.js`, avto jo čuti prek `rock` (`tools/chamarel-ovire.mjs`; `--pillars --check` preveri, da so vsi gledalci za njo). Izmerjeno z 1984 zapeljevanji s ceste pri CP4 (3955 do 4045 m, obe strani in smeri, koti 0,12 do 1 rad, 8 do 55 m/s): do gledalca avto ne pride, najbližje je 0,46 m (od roba avta do sredine osebe); enkrat pride 0,12 m od sodnika na koncu desne vrste (počasi, v nasprotno smer). Sodnik ob zaprti stranski cesti na 3983 m (stoji na 3979,5 m) ni za ograjo, enako kot sodniki ob drugih stranskih cestah. Oblika in lega ograje sta domneva.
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
  - vaška cerkev pri križišču proti Plaine Champagne (obris iz OpenStreetMap, tloris križa): bela, z rdečo pločevinasto streho in nizkim zvonikom, brez imena in napisov;
  - hiše po odprtih obrisih (45 v vasi iz Overture Maps, druge iz OpenStreetMap), pod ravnimi betonskimi strehami ali valovito pločevino (siva, rjasto rdeča, zelenkasta, modrikasta), generične in brez napisov; velika stavba pri ~4286 m (2195 m²) je sestavljena iz devetih kril po svojem obrisu.
- **Obzorje**: pravi teren ~9 km naokoli (Copernicus DEM) z oceanom in meglico pod pobočjem.
- **Cesta**: bela prekinjena sredinska črta (privzeta, ker za oznake ni vira), črno-rumene smerne table in jeklene ograje. Nobenih imen podjetij ali znakov služb.
- **Odcepi in parkirišči** (OpenStreetMap, 21. 12. 2026): 13 stranskih cest na pravih mestih (712 do 4368 m), vsaka z zaporo; od 23. 12. 2026 tudi tlakovana pot desno pri 3066 m in razcep druge regionalne ceste desno pri 3091 m (plitev kot, zato je krak v podatkih začet 12 m prej na skupnem vozišču, `def.ustje`; zapora stoji počez na kraku). Manjše parkirišče (~3030 m) in večje (~4414 m, uvoz z odcepa pri 4368 m) z nekaj avti. Večje ima natančen obris iz OpenStreetMap. Material površine in črte v viru niso določeni (OpenStreetMap, 23. 12. 2026: parkirišči in dovozi nimajo oznake `surface`): narisan je asfalt s teksturo ceste, od 23. 12. 2026 z belimi črtami parkirnih mest (tretja faza), z obrabljenim robom in mehkim prehodom na dovoz.
- **Živali**: makaki v gozdu, čaplje ob cesti.
- **Ob cesti brez dreves** (N1, 1. 1. 2027, odločitev uporabnika, kartica 48): do 15 m od asfalta, kamor avto lahko zapelje, ne stoji nobeno drevo; za zidom, ograjo ali brežino, ki avto ustavi, drevesa ostanejo, grmi, trava in skale tudi. Rob gozda od 15 do 20 m je gost; dlje kot 35 m za pregrado ostane 45 % dreves, vsako 1,4-krat širše (`ZALET` in `THIN_FAR` v `js/world.js`, test `tests/izletna-gozd.test.js`).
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

## Videz: prvi in drugi krog (25. in 26. 12. 2026, veji `proge/chamarel-videz-2512` in `proge/chamarel-videz2-2512`)

Spremenjena je samo datoteka videza `js/world-chamarel.js`; trasa, širina, ograja, fizika, kamere in `js/tracks/chamarel.js` so enake. Predmetov, v katere se avto lahko zaleti, je 122, na istih mestih kot v prvem krogu.

**Prvi krog**: devet usekov, zid iz kamnitih košev v lasnicah, 45 hiš po odprtih obrisih, cerkev s tlorisom križa, zidan zid na razgledišču, koš (2898 m), zabojnik za plastenke (3600 m) in stojnici (3654 in 3662 m).

**Drugi krog** (odgovor na vprašanje 691: »Še bolj podrobno: trava ob cesti, skale in strehe hiš naj bodo bolj podobne resničnim.«):

- **Trava ob cesti**: listi namesto enakomernih pik. Pokošeni pas ima svojo teksturo in šope tankih bilk, visoka trava pahljače listov in snope z latjem. Rob ni več raven: bilke ležejo čez rob asfalta in čez rob gole prsti. Prejšnje odločitve veljajo: gola prst na istih mestih (313), visoka trava samo v zunanji četrtini in kjer je ograja vsaj 5 m od asfalta (`chamarel-pas` C), barva trave (659 A).
- **Skale**: useki so narisani po fotografiji s te ceste (spodaj): nazobčana stena ozkih navpičnih stebrov bazalta s temnimi režami, na njej polica z zemljo in travo, nad njo preperela rjava skala z grmičjem in neravnim vrhom. Med 938 in 985 m je namesto stene enakomerno pobočje pod zlatorjavo protierozijsko mrežo s svetlimi sidrnimi ploščami. Drevesa ne rastejo iz stene ali mreže. Stena v senci dobi svetlobo, ki se odbije od osončenih tal, zato ni več skoraj črna. Strma tla imajo teksturo skale namesto barvne ploskve, balvani razpoke, zidovi iz bazalta in kamniti koši posamezne kamne. Strmi kosi skupne bankine v usekih (zeleni pokončni trakovi, npr. pri 1680 m) se rišejo kot skala. Usekov je osem, ker sta prva dva iz prvega kroga združena.
- **Strehe**: betonske plošče z robnim zidcem, stiki, trakovi strešne lepenke, odkapnim robom in sledmi luž; pločevina s preklopi plošč, slemensko kapo, kapmi in žlebovi. Na delu ravnih streh vodni zbiralnik, sončni grelnik vode ali nastavki stebrov. Streha cerkve ima preklope, sleme, žlote in žlebove.
- **Stene**: okna z globino in steklenimi lamelami, podzidki iz bazalta, na manjših prizidkih neometani zidaki, na nekaj najmanjših hišah pločevina, na stojnicah deske.
- **Drevesa**: krošnje ob cesti niso več ozke stožčaste, odtenkov zelene je več. Nad cesto ne sega nobena (683).

**Po virih**: obrisi hiš in cerkve (Overture Maps, OpenStreetMap), kamnina (star vulkanski bazalt, rdeča zemlja iz njegovega preperevanja), stebri, preperela plast in mreža v useku med ~850 in 962 m (fotografija), kamniti koši in mreže ob obnovi klanca. Popisni obrazec stanovanj 2011 pozna betonsko ploščo in pločevino kot strehi, zidake, pločevino in les kot stene ter sprašuje po zbiralniku vode na strehi in sončnem grelniku; deležev ne pove.

**Domneve, brez vira za ta kraj**: etaže, vrsta in barva strehe posamezne hiše, robni zidci, lepenka, zbiralniki, grelniki, nastavki stebrov, lamele oken in obloge sten; da so tudi drugi useki takšni kot na fotografiji (ista cesta, ista kamnina); konec mreže pri 985 m; višina usekov (78 % dviga javnega višinskega modela, do 8,5 m; med 838 in 1002 m, kjer je stena na fotografiji precej višja, 6,5 do 11 m); vrsta visoke trave (gvinejska trava, »fataque«); mesta kamnitih košev; videz stojnic, koša in zabojnika.

**Primerjava s fotografijami** (Wikimedia Commons; služile so samo za primerjavo, v igri jih ni):

- [B104.jpg](https://commons.wikimedia.org/wiki/File:B104.jpg), 30. 9. 2022, CC BY-SA 4.0, posneta ob progi pri približno 962 m (na 20 m natančno) s pogledom navzdol. Ujemajo se stebri, reže, topla siva do peščena barva, preperela plast z grmičjem in mreža s ploščami. **Še drugače v resnici**: stena je na najvišjem mestu po oceni s fotografije visoka 12 do 20 m; robna in sredinska črta imata drugačen vzorec. Nizek zid, betonski jarek ter gostejše grmičje in višja drevesa nad steno so dodani v četrtem krogu (spodaj).
- [Végétation luxuriante à Chamarel (1)](https://commons.wikimedia.org/wiki/File:V%C3%A9g%C3%A9tation_luxuriante_%C3%A0_Chamarel_(1).jpg) in [(3)](https://commons.wikimedia.org/wiki/File:V%C3%A9g%C3%A9tation_luxuriante_%C3%A0_Chamarel_(3).jpg), 4. 3. 2020, CC0 1.0, posneti 2,4 km od proge. Ujema se vrsta visoke trave: gosta, do kolen, širokih listov, rumenozelena; gozd je v več odtenkih zelene.
- Fotografije streh v vasi z odprto licenco ni bilo najti, zato strehe s fotografijo niso primerjane.

**Četrti krog** (29. 12. 2026, veja `proge/chamarel-videz4-2912`, slike `docs/slike/chamarel-videz4/`): najbolj vidne razlike, ki so po primerjavi s fotografijo B104.jpg še ostale. Fotografije v tem krogu ni bilo mogoče znova odpreti; delano je po njenem opisu zgoraj.

- **Betonski jarek** ob vznožju usekov, med ograjo in steno: preperel beton z mahom, na dnu naplavljena zemlja; pri uvozih je prekinjen. V njem ne raste trava.
- **Nizek kamnit zid** namesto jeklene ograje na dolinski strani med 846 in 966 m, nasproti najvišje stene. Spremenjen je samo videz: črta trka, njena višina in odziv ob trku so isti kot pri ograji.
- **Rob nad useki**: namesto vrste posameznih okroglih grmov gosto grmovje v skupinah z vrzelmi, različno visoko, za njim posamezna 9 do 13,5 m visoka drevesa z golim deblom in redko krošnjo. Nad cesto ne sega nobena krošnja (683).

Meje risanja: na telefonu (`perf.test.mjs`) 169 klicev (največ 233) in 425 tisoč oglišč (največ 600 tisoč); na VISOKI na štirih izmerjenih mestih največ 262 klicev in 867 tisoč oglišč (`cas-slike.mjs`). Čas slike je v mejah šuma enak kot prej. Na pravem telefonu ni merjeno.

**Domneve četrtega kroga**: mere jarka (0,9 m z robovi) in zida (0,88 m, da pokrije ograjo), bazalt kot kamen zida, začetek zida pri 846 m in konec pri 966 m, da imajo jarek tudi drugi useki, ter mesto vsakega grma in drevesa. Višina stene (12 do 20 m po oceni) in vzorec črt ostajata drugačna.

**Čas slike na NIZKI (28. 12. 2026, veja `proge/chamarel-videz3-2712`).** Pregleda drugega in tretjega kroga je zavrnil samo čas slike na najnižji kakovosti. Srednjo in visoko stopnjo popravlja poznejši razdelek spodaj. Na NIZKI (vse v `js/world-chamarel.js`):

- trata: eno branje slike namesto štirih; široke lise in bledenje vzorca v daljavi se izračunajo v ogliščih; brez drobnega peska;
- skala v usekih: eno branje slike s strani, v katero ploskev najbolj gleda, namesto več;
- krošnje: listi samo z zunanje strani (palmovi listi in ravenala ostanejo z obeh); bledenje listja pred avtom se računa v ogliščih;
- listje in trava ob cesti berejo senco enkrat namesto večkrat (mehkega roba sence na listu ni videti); tla in cesta imajo senco kot prej;
- tla se rišejo za drevesi in hišami, zato se skrita tla ne barvajo; slike brez poševnega ostrenja in z eno stopnjo pomanjšave naenkrat, tudi po preklopu kakovosti med igro.

Meritev: 844 × 390, isti računalnik (risanje brez grafične kartice), stoječ avto, kamera za avtom, riše vedno samo ena stran naenkrat, mediana šestih izmeničnih krogov; čas slike v ms, `main` → zdaj. Šum je približno 5 %.

| mesto (m) | tretji krog, dan | dan (ms) | dan | dež (ms) | dež |
|---|---|---|---|---|---|
| 211 | 1,21× | 171 → 146 | 0,85× | 163 → 138 | 0,85× |
| 1053 | 1,23× | 151 → 150 | 1,00× | 148 → 142 | 0,96× |
| 1896 | 1,32× | 163 → 145 | 0,88× | 159 → 155 | 0,98× |
| 2738 | 1,23× | 187 → 170 | 0,91× | 204 → 190 | 0,93× |
| 3581 | 1,14× | 152 → 128 | 0,84× | 160 → 135 | 0,85× |
| 4423 | ni merjeno | 144 → 121 | 0,84× | 165 → 132 | 0,80× |

Na pravem telefonu ni merjeno.

**Čas slike na VISOKI in SREDNJI (28. 12. 2026, ista veja).** Ponovna meritev je pokazala, da je bila VISOKA na treh najslabših mestih od 71 do 164 % počasnejša od `main`. Vzrok: gosti venci listja z obojestranskim risanjem in mehko senco na vsakem listu, trata in skala z več branji slike, šopi trave v dveh prehodih ter polne krošnje v zemljevidu senc. Popravek (samo `js/world-chamarel.js`):

- krošnje: listi z zunanje strani, senca se na listu bere enkrat; polna oblika do 8 m od kamere, naprej redkejša z večjimi listi, nad 80 m daljna; na SREDNJI redkejša že od blizu;
- sence mečejo poenostavljene kopije krošenj; tla berejo senco šestkrat namesto večkrat;
- trata: eno branje slike na vseh stopnjah; skala bere sliko z ene strani namesto treh, relief in stebri na VISOKI ostanejo; SREDNJA ima skalo z NIZKE;
- šopi trave: manj listov, na SREDNJI brez mehkega roba; tla se rišejo za drevesi.

Meritev: 480 × 270, kamera za avtom (1,4), isti računalnik brez grafične kartice, riše vedno samo ena stran, mediana 6 slik iz izmeničnih zagonov, glede na `main` d7b2d5e in de762a6; metri od štartne črte. Mesta nad mejo 10 % so bila ponovno izmerjena s 24 slikami, vpisana je ponovitev (višja od dveh, kjer sta bili dve). Na NIZKI je prva ponovitev s cenejšimi sencami na petih mestih še pokazala od +11 do +15 %, naslednji dve, na mirnejšem računalniku, pa od +1 do +9 %. »Normalno« je nastavitev »Grafika: Normalno«, »cenejše« so cenejše sence, »oboje« oboje hkrati. Na pravem telefonu ni merjeno.

VISOKA:

| mesto (m) | polne | Normalno | cenejše | oboje | polne, dež | Normalno, dež | cenejše, dež | oboje, dež |
|---|---|---|---|---|---|---|---|---|
| 211 | −27 % | −27 % | −2 % | −22 % | −27 % | −26 % | −23 % | −23 % |
| 730 | −19 % | −35 % | −6 % | +2 % | −22 % | −23 % | −9 % | −12 % |
| 1053 | −33 % | −20 % | −11 % | −14 % | −18 % | −19 % | −8 % | +2 % |
| 1430 | −20 % | −12 % | +1 % | −1 % | −10 % | −9 % | −1 % | −17 % |
| 1530 | −3 % | +1 % | −1 % | +4 % | −8 % | −26 % | +1 % | +1 % |
| 1896 | −20 % | −18 % | −16 % | −27 % | −26 % | −22 % | −9 % | −29 % |
| 2030 | −36 % | −29 % | −17 % | −13 % | −13 % | −20 % | −10 % | −9 % |
| 2230 | −14 % | −26 % | −10 % | −18 % | −9 % | −14 % | −4 % | −4 % |
| 2330 | −16 % | +1 % | −8 % | −15 % | −10 % | −8 % | −4 % | −36 % |
| 2738 | −25 % | −23 % | −16 % | −8 % | −21 % | −20 % | −11 % | −23 % |
| 3581 | −25 % | −28 % | −26 % | −27 % | −28 % | −32 % | −20 % | −15 % |
| 4423 | −25 % | −28 % | −18 % | −26 % | −25 % | −26 % | −21 % | −23 % |

SREDNJA:

| mesto (m) | polne | Normalno | cenejše | oboje | polne, dež | Normalno, dež | cenejše, dež | oboje, dež |
|---|---|---|---|---|---|---|---|---|
| 211 | −34 % | −21 % | −19 % | −15 % | −27 % | −32 % | −17 % | −13 % |
| 730 | −20 % | −9 % | −2 % | −10 % | −23 % | −14 % | +5 % | −2 % |
| 1053 | −14 % | −15 % | −6 % | −12 % | −20 % | −13 % | −4 % | −1 % |
| 1430 | −22 % | −27 % | −1 % | −3 % | −23 % | −20 % | −1 % | −1 % |
| 1530 | −37 % | −27 % | −7 % | −7 % | −32 % | −22 % | −6 % | −14 % |
| 1896 | −25 % | −26 % | −12 % | −4 % | −28 % | −4 % | −11 % | −13 % |
| 2030 | −6 % | −42 % | −13 % | −10 % | −29 % | −23 % | 0 % | −11 % |
| 2230 | −29 % | −11 % | −9 % | −2 % | −37 % | −12 % | −10 % | −3 % |
| 2330 | −13 % | −22 % | +2 % | −1 % | −13 % | −11 % | +4 % | −10 % |
| 2738 | −27 % | −25 % | −17 % | −20 % | −25 % | −49 % | −18 % | −28 % |
| 3581 | −13 % | −10 % | −7 % | +5 % | −18 % | −10 % | −4 % | +2 % |
| 4423 | −17 % | −23 % | −20 % | −15 % | −23 % | −23 % | −18 % | −15 % |

NIZKA:

| mesto (m) | polne | Normalno | cenejše | oboje | polne, dež | Normalno, dež | cenejše, dež | oboje, dež |
|---|---|---|---|---|---|---|---|---|
| 211 | −3 % | −6 % | +5 % | +4 % | −15 % | −6 % | +7 % | +4 % |
| 730 | −1 % | −5 % | +2 % | +3 % | −6 % | −10 % | +3 % | +5 % |
| 1053 | +2 % | −5 % | 0 % | +3 % | +3 % | +2 % | +3 % | +1 % |
| 1430 | +2 % | +2 % | +4 % | +4 % | +5 % | 0 % | −1 % | +7 % |
| 1530 | −4 % | −5 % | 0 % | −4 % | +8 % | +1 % | +4 % | +4 % |
| 1896 | +1 % | −1 % | +6 % | +8 % | +4 % | −4 % | +7 % | +8 % |
| 2030 | +4 % | 0 % | +7 % | +8 % | +4 % | −8 % | +9 % | +9 % |
| 2230 | −12 % | +2 % | +1 % | −1 % | +3 % | −6 % | +1 % | +2 % |
| 2330 | 0 % | 0 % | +4 % | +7 % | −1 % | −2 % | +7 % | +7 % |
| 2738 | −3 % | −4 % | +3 % | +4 % | +7 % | −9 % | +4 % | +2 % |
| 3581 | −4 % | −10 % | −3 % | −4 % | −12 % | −11 % | +6 % | −20 % |
| 4423 | −6 % | −8 % | −9 % | −22 % | +6 % | −9 % | +1 % | −1 % |

Meritev za telefon (`perf.test.mjs`, telefon posnema brskalnik; 26. 12. 2026): povprečno 164 in največ 225 klicev risanja, povprečno 602 in največ 800 tisoč oglišč (meja te proge 235 in 871 tisoč, splošna 300 in 900 tisoč). Na najnižji stopnji grafike so krošnje preprostejše. Daljna rastlina ima tam lažjo obliko; ob menjavi proge se obe obliki sprostita skupaj, zato število oblik na grafični kartici ob ponovnih obiskih ne raste (prej približno 160 na obisk).

**Samo kar je v kadru (29. 12. 2026, veja `proge/chamarel-hitrost-2912`).** Uporabnik je povedal, da igra zatika. Kos rastlin ali tal se je doslej narisal cel, čim je bil en njegov vogal v kadru; pri tleh je bilo v kadru le 4 do 13 od 147 do 225 tisoč oglišč. Zdaj (`inView` v `js/world-chamarel.js`):

- rastline: v vsakem kosu se narišejo samo tiste, ki se dotikajo kadra, bližnje prej;
- sence rastlin: samo iz rastlin, katerih senca lahko pade v kadar;
- tla, bankine, cesta in daljna pokrajina: samo trikotniki v kadru (po 16 skupaj, v starem vrstnem redu), pri mrežah s senco tudi tisti, katerih senca pade v kadar;
- izbor se ponovi ob premiku kamere ali sonca za 1,6 m ali zasuku za 0,03 radiana, z enako velikim varnostnim robom; povprečno 1 do 3 ms na sliko, že všteto v tabelo;
- ob menjavi letnega časa se pobarvajo cele tabele, izbor jih povzame ob naslednji sliki. `?caWhole` v naslovu izklopi vse skupaj (za primerjavo).

Slika je enaka prejšnji do pike: 211 in 2600 m, suho, dež in zima, na NIZKI, NIZKI s cenejšimi sencami in VISOKI (18 parov, ob isti uri animacij, avti na cesti), in v 24 korakih vožnje na 211 in 2600 m na vseh treh stopnjah, razen ene pike v eni od sličic na VISOKI pri 2600 m, ki se ne pojavi vsakič (verjetno rastlini na isti globini). Poletje in jesen na SREDNJI brez razlike.

Meritev: 844 × 390, isti računalnik brez grafične kartice, kamera za avtom, riše vedno samo ena stran, 15 izmeničnih parov; prej je `grafika/proge-8-2912` (94e161b7). Razlika je mediana parov. Na pravem telefonu ni merjeno.

| stopnja | vreme | mesto (m) | ms na sliko | razlika | klici | oglišča (tisoč) |
|---|---|---|---|---|---|---|
| NIZKA | suho | 211 | 140,9 → 131,1 | −6,4 % | 169 → 172 | 644 → 449 |
| NIZKA | suho | 1053 | 136,3 → 126,9 | −6,9 % | 170 → 171 | 545 → 368 |
| NIZKA | suho | 1896 | 151,1 → 138,7 | −7,3 % | 194 → 191 | 705 → 456 |
| NIZKA | suho | 2600 | 156,2 → 144,5 | −6,5 % | 206 → 204 | 618 → 466 |
| NIZKA | suho | 4423 | 113,9 → 109,5 | −3,9 % | 164 → 163 | 502 → 376 |
| NIZKA | dež | 211 | 138,2 → 126,8 | −8,4 % | 169 → 171 | 644 → 448 |
| NIZKA | dež | 1053 | 139,8 → 130,6 | −6,6 % | 178 → 176 | 562 → 377 |
| NIZKA | dež | 1896 | 138,4 → 124,7 | −9,2 % | 191 → 185 | 690 → 430 |
| NIZKA | dež | 2600 | 150,4 → 141,6 | −7,3 % | 205 → 203 | 591 → 435 |
| NIZKA | dež | 4423 | 121,1 → 114,4 | −4,9 % | 169 → 167 | 510 → 384 |
| NIZKA, cenejše sence | suho | 211 | 133,8 → 122,8 | −6,3 % | 169 → 172 | 644 → 449 |
| NIZKA, cenejše sence | suho | 2600 | 142,3 → 134,3 | −5,7 % | 204 → 202 | 616 → 474 |
| NIZKA, cenejše sence | dež | 211 | 131,4 → 123,8 | −5,6 % | 169 → 171 | 644 → 448 |
| NIZKA, cenejše sence | dež | 2600 | 143,4 → 134,3 | −7,7 % | 205 → 203 | 591 → 447 |
| SREDNJA | suho | 211 | 226,8 → 189,9 | −14,4 % | 195 → 188 | 1102 → 526 |
| SREDNJA | suho | 1053 | 274,2 → 238,0 | −12,8 % | 236 → 228 | 1149 → 573 |
| SREDNJA | suho | 2600 | 305,1 → 269,2 | −12,0 % | 285 → 277 | 1287 → 780 |
| SREDNJA | suho | 4423 | 182,6 → 166,7 | −9,5 % | 188 → 182 | 860 → 442 |
| SREDNJA | dež | 211 | 210,9 → 182,4 | −13,4 % | 196 → 188 | 1106 → 530 |
| SREDNJA | dež | 1053 | 252,6 → 217,8 | −13,7 % | 227 → 219 | 1130 → 554 |
| SREDNJA | dež | 2600 | 287,4 → 257,4 | −10,8 % | 267 → 259 | 1192 → 689 |
| SREDNJA | dež | 4423 | 187,2 → 166,9 | −10,0 % | 189 → 183 | 867 → 449 |
| VISOKA | suho | 211 | 281,6 → 209,6 | −24,3 % | 249 → 221 | 2165 → 746 |
| VISOKA | suho | 1053 | 331,3 → 261,4 | −21,7 % | 288 → 260 | 2255 → 848 |
| VISOKA | suho | 2600 | 392,0 → 307,6 | −21,9 % | 358 → 326 | 2673 → 1030 |

## Grafika P18, prvi krog (1. 1. 2027, veja `proge/chamarel-P18-0101`)

Spremenjena je samo datoteka videza `js/world-chamarel.js`. Potek, širina, fizika, črte trka, predmeti ob progi in gledalci so enaki (ograja za gledalce pri CP4 je ločena odločitev, glej zgoraj). Proga je primerjana z viri na 28 mestih med 20 in 4960 m; popravljenih je pet največjih razlik:

- **Pobočja**: drugi krog je vsa strma tla narisal kot golo skalo, zato so bila cela pobočja oranžno rjava (npr. pri 2400 in 4800 m). Zdaj so naravna pobočja porasla, gola skala ostane samo tam, kjer je najbolj strmo.
- **Useki**: nad stebri bazalta je preperela plast s prstjo in grmičjem, police so bolj porasle. Bazalt je bolj siv, prst nima več živo rdečih lis, protierozijska mreža (938 do 985 m) je po odtenku bližja fotografiji. Skala v senci dobi več odbite svetlobe.
- **Trava ob cesti**: pokošeni pas ima spet svojo sliko trave. Od 26. 12. 2026, ko so bankine dobile skupno snov `sled1`, se ni več risala. Slika je izenačena, zato so temne proge čez pas precej manj vidne.
- **Gozdna tla**: namesto gole rjave ploskve listje, nizko zelenje in šopi, na vseh treh stopnjah grafike. V prvih ~10 m za bankino ob gozdnem robu so še pravi šopi in grmi (na polni gostoti 9615 rastlin, od tega 1255 grmov; nobena ne stoji na cesti, parkirišču ali strehi, od asfalta so vse vsaj 1,2 m).
- **Posamezne skale**: sivi celi bloki z nagnjenim vrhom in ozkimi razpokami namesto ravnih oranžno rjavih miz (npr. pri 4800 m).

**Po virih**: gozd na pobočjih, svetlejša trava ob vasi ter prst samo v brežinah in usekih (ESA WorldCover, Sentinel-2 4. 9. 2025); stebri, preperela plast z grmičjem, siva barva in mreža (B104.jpg); gosto nizko rastje v več odtenkih zelene (Végétation luxuriante à Chamarel). Fotografij tudi v tem krogu ni bilo mogoče znova odpreti, ker je strežnik omejil prenose; delano je po njihovih opisih zgoraj.

**Domneve**: gostota, vrsta in mesto rastlin na gozdnih tleh, oblika šopov, natančni odtenki, oblika skal in naklon, pri katerem se začne gola skala.

**Meje risanja**: telefon (`perf.test.mjs`) 157 klicev (največ 221) in 375 tisoč oglišč (največ 534 tisoč), enako kot prej. Čas slike (`cas-slike.mjs`, računalnik brez grafične kartice, suho, prej → zdaj): nizka 119 → 124 ms (+4 %), srednja 203 → 212 ms (+5 %), visoka 246 → 253 ms (+3 %); v dežju 121 → 126, 202 → 215 in 242 → 258 ms (+6 %). Klicev je na vseh stopnjah enako (152, 177, 179), oglišč na visoki 730 → 748 tisoč (meja 900 tisoč). Na pravem telefonu ni merjeno.

**Golden**: spremeni se samo odtis sveta (`world.chamarel`: 2871 → 2876 mrež, 1 237 701 → 1 251 147 oglišč, 149 339 → 158 954 ponovljenih predmetov, skupini `-:MeshLambertMaterial` in `ao:MeshBasicMaterial`); predmeti (122), gledalci (188), tla predmetov, simulacija in poraba na telefonu so enaki.

**Ostaja drugače**: višina stene v usekih (v resnici 12 do 20 m) in vzorec črt na cesti. V skupni kodi, zato tu ni spremenjeno: svetle plasti megle imajo na strmih pobočjih raven rob (960, 2190, 2870, 4800 m; `cloudMist` v `js/render.js`), na najbolj strmih tleh ni dreves, v gozdu je malo podrasti.

**Slike prej in potem**: veja `slike/chamarel-P18-0101` (`slike.md`).

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py chamarel --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
