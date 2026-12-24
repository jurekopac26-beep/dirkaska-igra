# Džebel Hafit, Združeni arabski emirati (dirka, kronometer, promet, policija)

[← Vse proge](../../README.md#proge) · proga `hafit` (`js/tracks/hafit.js`)

Gorska cesta na severni konec Džebel Hafita, osamljenega apnenčastega grebena na meji z Omanom južno od Al Aina, v pravem merilu (4,85 km): najbolj ovinkast del ceste. Proga se začne ob vznožju grebena (376 m, ~24,10° S, 55,76° V), gre skozi prvo vrsto lasnic na golem pobočju nad prodnato ravnino, po useku v apnenčasti steni in skozi zadnje ovinke do ~769 m; cilj je tik za tem. Ves čas navzgor, devet lasnic.

- **Dirka**: 21 tekmecev (v meniju *Opponents* do 90, `maxRivals`), štart ob vznožju, en vzpon do vrha. Kvalifikacij ni (odprta cesta).
- **Kronometer**: sam proti uri, štiri kontrolne točke z vmesnimi časi in višino, lestvica, duh in medalje (zlata 2:20, srebrna 2:27, bronasta 2:38, v dežju 2:50 / 2:59 / 3:12; zlato je čas relijskega avta na avtopilotu).
- **Promet**: dvoboj z enim tekmecem po odprti cesti (avtomobili, kombiji, avtobusi, kak tovornjak, motoristi, ob cesti kolesarji).
- **Policija**: beg pred policijo do vrha; patrulje imajo samo generičen napis POLICE.
- **Imena pod uro**: Prva lasnica · 480 m, Serpentine · 509 m, Apnenčasta stena · 555 m, Nad puščavo · 605 m, Razgledišče · 671 m, Vrh vzpona · 758 m (samo zemljepisna in opisna imena; brez imen hotela na vrhu, parka ob vznožju in trgovin).
- **Oblika in višine**: sredinska črta iz OpenStreetMap (zglajena, najtesnejši ovinki odprti na polmer ~9 m), cesta v igri široka 10 m: vozni pas navzgor z dvema pasovoma (dirka teče po njem); pas navzdol za sredinskim ločilnim pasom v igri ni narisan. Višine iz Copernicus DEM GLO-30, očiščene: ves čas navzgor, največ 12 %.
- **Brez padca**: ob vsej cesti jeklena varnostna ograja (kjer je ni videti, nevidna stena); padec čez rob je samo na Killarju (odločitev uporabnika 13. 11. 2026). Ograja je do ~3 m od roba na več kot polovici dolžine; progo je uporabnik izbral kot izjemo pravila izletne cone (14. 11. 2026).

Okolica (skupna okolica prelazov `buildPrelaz` v `js/world-prelaz.js` z videzom `PL_LOOK.hafit` in lastnimi deli v `js/world-hafit.js`):

- **Pozna jesen v puščavskem gorovju**: bled krem, bež in siv apnenec, rjava melišča in prod pod grebenom, nekaj suhega grmičevja, brez gozda (raba tal iz ESA WorldCover in Sentinel-2: melišča in golo tla 94 %, skala 3 %, grmičevje 1 %, pozidano 1 %).
- **Ob cesti**: nekaj akacij nizko na produ, hiše z ravnimi strehami (obrisi stavb iz OpenStreetMap, generične, brez napisov), dve asfaltni parkirišči z razglediščem po OpenStreetMap (spodnje ~780–920 m desno, zgornje za ciljem ~4.920–5.035 m desno), razgledišče z nizkim kamnitim zidcem in senčnico (~3.750 m). Cestnih svetilk igra **ne riše** (koda jih ima, a jih nikoli ni postavila; v OpenStreetMap ob tej cesti niso vrisane, glej vprašanje 1 spodaj).
- **Obzorje**: pravi teren ~9 km naokoli (Copernicus DEM): greben in puščavska ravnina z meglico.
- **Cesta**: oznake ZAE (rumena robna črta ob ločilnem pasu na levi, bela na desni, bela prekinjena črta med pasovoma, v ovinkih neprekinjena), črno-rumene smerne table, jeklene ograje; nobenih imen podjetij ali znakov služb.
- **Dirka**: štart z lučmi, portali kontrolnih točk z višino, cilj s tablo JEBEL HAFEET · UAE; malo gledalcev (`fewFans`), redarji in snemalci; divje koze na policah, kakšna kamela ob vznožju.
- **Približki**: akacije, skale in gledalci so razporejeni po rabi tal in legi ob cesti, ne po resničnih legah; hiše so preproste oblike po obrisih.

## Posodobitev 24. 12. 2026: meritve po OpenStreetMap

Vir: OpenStreetMap (© sodelavci OpenStreetMap, ODbL 1.0), izvleček okolice ceste 24. 12. 2026; koordinate preračunane v metre od štartne črte. Spremenjen je samo `js/world-hafit.js`; os, širina, višine ceste in fizika so nespremenjene (medalje in čas avtopilota enaki kot prej). Slike: [pred](../slike/hafit/hafit-parkirisca-pred.webp), [po](../slike/hafit/hafit-parkirisca-po.webp), [vprašanja](../slike/hafit/hafit-vprasanja.webp).

Izmerjeno:

- **Os**: vozišče navzgor v OpenStreetMap se z osjo igre ujema na ≤ 0,3 m. Vozišče navzdol (en pas) teče ~6 m levo od osi; v igri je tam gramoz (vprašanje 3).
- **Stavbe**: 9 obrisov v `bld` se z OpenStreetMap ujema na ≤ 1,2 m. Hišo ob spodnjem parkirišču (53,7; 489,0) je graditelj izpustil, ker njen vogal sega v ograjo širše ceste igre: zdaj stoji 5 m dlje od ceste (približek). Dva obrisa pri (527; 2130) in (511; 2142) sta v OpenStreetMap `building=roof`: narisana sta kot odprta nadstreška, ~110 m levo od ceste (na posnetkih s ceste ju ni videti). Zadnji obris (-674; -176) je predaleč in ni narisan.
- **Spodnje parkirišče** (desno, ~780–920 m): obris ploskve `amenity=parking`, razgledišče, informacijska tabla (brez napisa). **Zgornje parkirišče** (desno za ciljem, ~4.920–5.035 m): poenostavljen obris, ograja ob robu (`barrier=fence`), klop, tabla. Parkirani avti v svetlih barvah (11).
- **Svetilke**: v OpenStreetMap je 5 točk `highway=street_lamp`, vse 250–630 m od proge ob drugi cesti; oznake `lit` na cesti ni. Svetilk ob vzponu zato nisem vklopil.
- **Barve avtov**: temno siva barva parkiranih avtov graditelja zamenjana s srednje sivo (pravilo: nobenih črnih ali zelo temnih avtov).

Ocene (ne meritve): višina obeh ploskev sledi višini ceste ob njiju (OpenStreetMap višin nima; višinski model igre je tam 4–16 m pod cesto igre); asfalt se začne 1,9 m za ograjo ceste; ograja parkirišča 1,3 m, stebrički na ~3 m; velikost table in klopi; število in lega parkiranih avtov.

Poraba (nizka kakovost): test `perf` 108 klicev na sličico (največ 130) in 470 tisoč oglišč (največ 655 tisoč); ob parkiriščih 69–88 klicev in 261–387 tisoč oglišč.

Vprašanja za uporabnika (nič od tega ni spremenjeno):

1. **Svetilke**: A brez (kot zdaj; ni dokaza) ali B svetilke vsakih ~42 m ob levi ograji (ocena; 88 drogov, ponoči ne svetijo).
2. **Razgledišče pri 3.750 m** (ime pod uro »Razgledišče · 671 m«) nima podlage v OpenStreetMap; resnični razgledišči sta pri ~896 m in ~5.005 m. A pustiti, B odstraniti zidec in senčnico ter ime prestaviti.
3. **Vozišče navzdol** ~6 m levo: A pustiti gramoz, B narisati pas navzdol z ločilnim pasom (širina in os dirkalne ceste ostaneta).
4. **Vhoda na parkirišči**: ograja ceste je zdaj neprekinjena; odprtina bi spremenila vožnjo. A pustiti, B odprtina.
5. **Stolpi** (`man_made=tower`) pri ~265 m, ~600 m in ~4.855 m, 12–26 m desno od osi: višina in oblika neznani. A ne risati, B preprost jambor.
6. **Skalni useki** (`natural=cliff`) so v igri gladka pobočja; stranska servisna cesta levo pri ~3.605 m ni narisana; rezervoar (`storage_tank`) pri (538; 2169) ni narisan (velikost neznana).
7. **Črne strehe** parkiranih avtov graditelja na zgornjem parkirišču: skupna koda jih na zamrznjenih progah (`test`/`pending`) pusti; iz datoteke proge se tega ne da spremeniti.

Nepreverjeno: višine ceste proti višinskemu modelu (orodje `tools/proga/proga.py` potrebuje knjižnico, ki je v tej seji ni bilo), potok in vodne površine, resnične lege svetilk, nadstreška od blizu.

Podatke proge pripravi orodje `tools/proga/proga.py` (`python3 tools/proga/proga.py hafit --zapisi`, nastavitve v `tools/proga/proge.json`). Vire glej v `README.md` pod »Zasluge«.
