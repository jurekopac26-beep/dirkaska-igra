# Nova mapa kariere: 10 elementov (maketa, 17. 12.)

Ostanejo OPEN ROADS, CIRCUIT, STREET RACE, RALLY, POLICE, SCHOOL, RACE OF THE WEEK, TRUCK DEPOT, GARAGE in DEALER. Z mape je odstranjena tudi koča `snow`, ki ni imela kapsule. Vsi elementi so v pasu u ≈ 770–1180, zato so vidni tudi pokončno (stara mapa je pokončno odrezala SCHOOL, GARAGE, TRUCK in RACE OF THE WEEK). Za vsako različico sta posnetka `X-pok.png` (390×845) in `X-lez.png` (845×390).

- **A, »reka deli«**: levo od reke so storitve (SCHOOL, POLICE, GARAGE), desno dirke (CIRCUIT, RACE OF THE WEEK, STREET RACE), spodaj TRUCK DEPOT in DEALER.
- **B, »pot kariere«**: od zgoraj navzdol cikcak CIRCUIT → STREET RACE → RACE OF THE WEEK → SCHOOL / POLICE / TRUCK → GARAGE / DEALER.
- **C, »dva stolpca«**: levo so dirke (CIRCUIT, STREET RACE, RACE OF THE WEEK, TRUCK DEPOT), desno storitve (POLICE, SCHOOL, GARAGE, DEALER).

RALLY in OPEN ROADS ostaneta v gorah, ob straneh reke.

Zgoraj ni več »★ 7/9 to CLUB« (CLUB je izbrisan); ostaneta CAREER s stopnjo in kovanci.

Postopek: na veji `kariera/meni-po-maketi` zaženi `python3 var.py A|B|C`. Skript zamenja `PLACES` v `js/kariera-atlas-svet.js`. Nato posnemi z `node mk/snap.mjs out.png 390 845 -` (snap.mjs je v `makete-p858/`). V igri ni kode.

## C v2 (17. 12., izbrana C)
- `C-lez-v2.png` (845×390): različica `Cl`, kraji po vsej širini (u 310–1390), vseh 10 kapsul vidnih, brez prekrivanja.
- `C-pok-v2.png` (390×845), `C-pok-v2-360.png` (360×800), `C-pok-v2-430.png` (430×932): različica `Cp`, pokončno kamera bolj od zgoraj (naklon 55°), zoom ×1,5, zatiči ×0,55; vseh 10 kapsul in vse proge v sliki brez drsenja, gore zgoraj ~20 % višine; gramozna serpentina (RALLY) in gorska (OPEN ROADS) gresta s kočo in vrhom, zato nista odrezani; krožna proga pri SCHOOL je cela.
- Napis »to CLUB« je odstranjen iz glave.
- Za igro: en svet ne more imeti hkrati širokega ležečega in ozkega pokončnega razporeda, zato potrebuje **ločena položaja krajev (in serpentin) za vsako usmeritev** (svet se ob obratu zgradi znova).
- Ukaz: `python3 var.py Cl` oziroma `PITCH=55 FOVK=1.5 python3 var.py Cp` (v delovni kopiji igre, nato `git checkout js/`).

## C v3 (17. 12.): več podrobnosti, brez ROOKIE
- Postavitev in 10 kapsul enako kot v2; napis ROOKIE pod CAREER odstranjen.
- Dodano (`DET=1`): kmetije s skednji, ograjami, balami in sadovnjaki; avti na cestah; sledi gum, krpe in razpoke na asfaltu; kolesnice na makadamu; robniki in štartna črta na krožni progi; drogovi na železnici; travniki s šopi, rožami in potkami; prodišča, trsje in grmovje ob reki; skale, razpoke in melišča v gorah; čolni na morju; gostejši gozd.
- Ležeče 845×390: 14 klicev, 301 tisoč oglišč; pokončno: 11 klicev, 300 tisoč oglišč (meja 300 / 900 tisoč).
- Ukaza: `DET=1 python3 var.py Cl`; `DET=1 PITCH=55 FOVK=1.5 python3 var.py Cp`.
- Posnetki: `C-lez-v3.png`, `C-pok-v3.png` (390), `C-pok-v3-360.png`, `C-pok-v3-430.png`.

## C v4 (17. 12., »še bolj podrobno«)
- `DET=2`: vasi s cerkvijo, kozolci, dim iz dimnikov, polja v 6 barvah, ograje na mostovih, več kmetij in dreves v pokončnem pasu.
- Pri kapsulah: parkirišča z avti, zastave brez napisov, stavbe z okni; CIRCUIT tribune z gledalci in šotori, TRUCK DEPOT tovornjaki, DEALER ploščad z avti, SCHOOL stožci.
- Slike: `C-lez-v4.png` (845×390), `C-pok-v4.png` (390×845), `C-pok-v4-360.png`, `C-pok-v4-430.png`. Klici risanja: 15 v ležeči in 11 v pokončni; oglišča: ~383 tisoč v ležeči in ~380 tisoč v pokončni; napak ni.
- Ukaza: `DET=2 python3 mk/var.py Cl` (ležeča) in `DET=2 PITCH=55 FOVK=1.5 python3 mk/var.py Cp` (pokončna).
- Popravek v4: v pokončni postavitvi je krog SCHOOL stisnjen proti zahodu (`LOOPF=.6`, samo `Cp`), da je pri 360, 390 in 430 ves v sliki. Pokončne slike so zamenjane.

## C v5 (17. 12.): manj hišk, več narave
- `C-lez-v5.png` (845×390), `C-pok-v5.png` (390×845), `C-pok-v5-360.png`, `C-pok-v5-430.png`.
- Vasi 2 s po 4 hišami, kmetij 40 (pod v3); ostanejo stavbe pri kapsulah, parkirišča, tribune, tovornjaki, stožci.
- Narava: listavci v več odtenkih (malo jesenskih), skupine in samotna drevesa, iglavci v nižini, mejice med polji; jase in gozdne poti; rože v zaplatah, šopi trave; snežišča; 3 potoki s slapovi na strmem; prodišča in trsje ob reki, kamni ob vodi; širša plaža, skale ob obali.
- Krog SCHOOL v pokončni še bolj stisnjen (LOOPF .45): pri 360 ves v sliki.
- Ukaz: `DET=3 python3 mk/var.py Cl` oz. `DET=3 PITCH=55 FOVK=1.5 python3 mk/var.py Cp`. Klici risanja 15 (ležeče) in 12 (pokončno), ~0,41 mio oglišč, brez napak.

## C v6 (17. 12.): manj dreves in hišk
- Ravnina: gozdički na pol, naključna drevesa ~1/5, skupine 28, samotna 30, iglavci na ravnini na pol; gozd na pobočjih ostane.
- Hiše: vasi 2×3, kmetije 24.
- Narava iz v5 ostane (potoki s slapovi, snežišča, mejice, jase, prodišča, trsje, plaža s skalami).
- Klici risanja 15 / 12 (kot v5), oglišča ~0,34 M (v5 ~0,41 M); vseh 10 kapsul, krog SCHOOL v celoti pri 360/390/430.
- Posnetki: `C-lez-v6.png`, `C-pok-v6.png`, `C-pok-v6-360.png`, `C-pok-v6-430.png`; ukaz `DET=4 python3 var.py Cl|Cp`.

## C v7 (17. 12.): izrazito manj dreves in dodatnih hišk
- Hiše: kmetij 8 (najmanj 45 od cest), vasi 2×2 (središče najmanj 40 od cest); ostanejo samo stavbe pri kapsulah.
- Ravnina: gozdički in skupine še na pol od v6, posamezna drevesa ~1/3 od v6; gozd na pobočjih ostane.
- Ostala narava ostane. Klici risanja 15 / 12, oglišča ~0,30 M; vseh 10 kapsul, krog SCHOOL v celoti pri 360/390/430.
- Posnetki: `C-lez-v7.png`, `C-pok-v7.png`, `C-pok-v7-360.png`, `C-pok-v7-430.png`; ukaz `DET=5 python3 var.py Cl|Cp`.

## C v8 (17. 12.): travniki brez dreves in brez dodatnih hiš
- Ravnina: brez listavcev, gozdičkov, posameznih dreves in iglavcev v nižini; temna gozdna tla pod nekdanjimi gozdički odstranjena (ostanejo samo ob vznožju, v < 500).
- Smreke na pobočjih in ob vznožju ostanejo; nizke mejice in grmovje ob reki ostanejo.
- Brez kmetij in vasi; ostanejo samo stavbe pri kapsulah.
- Klici risanja 14 / 11, oglišča ~0,27 M; vseh 10 kapsul, krog SCHOOL v celoti pri 360/390/430.
- Posnetki: `C-lez-v8.png`, `C-pok-v8.png`, `C-pok-v8-360.png`, `C-pok-v8-430.png`; ukaz `DET=6 python3 var.py Cl|Cp`.

## C v9 (17. 12.): en sam travnik, brez »kock«
- `DET=7`: brez njiv in obrob parcel (pravokotne zaplate), brez mejic med polji in ob cestah; grmovje ob reki ostane.
- Ravnina: enotna trava z mehkimi sencami terena, nežnimi svetlejšimi pasovi in redkimi rožami (rumene, rahlo lila).
- Vse drugo iz v8. Klici 14 / 11, ~0,22 M oglišč (v8 ~0,27 M).
- Slike: `C-lez-v9.png`, `C-pok-v9.png`, `C-pok-v9-360.png`, `C-pok-v9-430.png`.

## C v10 (17. 12.): bogatejši travnik
- `DET=8` = v9 + tekstura trave: zrno trave (dve drobni plasti šuma), odtenki od rumenkasto do modrikasto zelene, mehke sence oblakov, rahla valovitost.
- Brez kock, mejic, dodatnih dreves in hišk; vse drugo kot v9. Klici 14 / 11, ~0,22 M oglišč (samo tekstura tal).
- Slike: `C-lez-v10.png`, `C-pok-v10.png`, `C-pok-v10-360.png`, `C-pok-v10-430.png`.

## C v11 (17. 12.): ves travnik kot jasa levo od CIRCUIT
- `DET=9` = v10, osnova travnika v barvi gozdne jase (svetla sočna zelena .37/.47/.25 z drobnimi svetlimi pikami), enakomerna: manj nihanja svetlosti in odtenkov.
- Sence oblakov mehke in redke (−10 %), temnejši pasovi zamenjani z drobnimi svetlimi pikami kot na jasi. Vse drugo kot v10. Klici 14 / 11, ~0,22 M oglišč.
- Slike: `C-lez-v11.png`, `C-pok-v11.png`, `C-pok-v11-360.png`, `C-pok-v11-430.png`.

## C v12 (17. 12.): travnik kot jasa, zelo malo dreves
- Ravnina ima natanko barvno formulo jase levo od CIRCUIT (osnova `.37/.47/.25 + .05·šum`), brez rož, šopov, pasov in pik; le mehak preliv.
- Meritev (C-lez-v12): jasa 85/112/76, ravnina 86/114/74 (v soncu 94/123/81), šum ravnine std ~3–4. Primerjava: `C-v12-jasa-ravnina.png`.
- Drevesa: do 7 posameznih in 3 majhne skupinice (3–5), razpršeno, ne ob kapsulah in ne na progah.
- Klici 14 (ležeče) / 11 (pokončno), ~0,22 M oglišč; brez napak pri 360/390/430.

## C v12b (17. 12.): ves travnik kot obkroženi temni del levo od CIRCUIT
- Popravek opisa: obkroženo je gozdno dno (globoka nasičena zelena, gosta drobna tekstura, rahle temnejše lise), ne svetla jasa. Ta videz zdaj prekriva vso ravnino (`DET=11`).
- Meritev: obkroženo v v11 47/71/49 (std ~3–4); ravnina v v12b 47–51/71–77/49–52 (std ~3–5). Primerjava: `C-v12b-obkrozeno-ravnina.png`.
- Svetle izprane lise odpravljene: zelenice ob krajih in jase v nižinskem gozdu so v tonu ravnine. Gore so ostale kot v v11.
- Drevesa kot v v12 (zelo malo). Klici 14/11, ~0,22 M oglišč, brez napak pri 360/390/430.

## C v13 (17. 12.): gorske ceste po starem načrtu
Stari načrt: `docs/kariera-atlas/zemljevid.webp`. Ceste do RALLY, do OPEN ROADS in zasnežena serpentina so prerisane po njem (travnik, drevesa in drugo kot v12b; `DET=12`, `var.py`).
- RALLY: pot kot v načrtu (serpentina na spodnjem pobočju, dolg prečni odsek levo, obrat, nato desno do koče), svetel makadam s temnejšim robom.
- OPEN ROADS: velike zanke kot v načrtu, zaobljeni obrati, kremast asfalt s temnejšim robom.
- Ceste širše (.46/.5/.4), dvignjene nad pobočje (brez lukenj), pod njimi temen rob (useka v pobočje); v pokončnem RALLY ostane levo od reke.
- Klici 14 ležeče / 11 pokončno; oglišča 224 tisoč / 221 tisoč; brez napak.
Slike: `C-lez-v13.png`, `C-pok-v13.png` (390), `C-pok-v13-360.png`, `C-pok-v13-430.png`, primerjava `C-v13-primerjava-ceste.png` (načrt | v12b | v13).

## C v14 (17. 12.): gladke gorske ceste
- Gorske ceste (RALLY, OPEN ROADS, zasnežena) so gost gladek trak: točke na ~0,55, 5 oglišč čez cesto, vsako na pobočju; brez temnega podložnega traku (vir stopnic v v13); mehak prosojen rob; ovinki zaobljeni (polmer 22).
- Asfalt OPEN ROADS: siv s svetlim robom kot v načrtu; RALLY: makadam s svetlim robom; sneg: bel rob.
- Krak od POLICE proti OPEN ROADS: z mehkimi vijugami in širši (prej raven in pikčast).
- Ob gorskih cestah nekaj dreves (~20), ravnina ostane kot v13.
- Klici: ležeče 14, pokončno 11; oglišča ~230 tisoč; brez napak; kapsule vidne pri 360/390/430.
- Slike: `C-lez-v14.png`, `C-pok-v14*.png`, primerjava `C-v14-primerjava-ceste.png` (stari načrt | v13 | v14). Ukaz: `DET=13 python3 mk/var.py Cl|Cp`.

## C v15 (17. 12.): brez cest do izbrisanih točk
Odstranjeno: krak levo od RALLY (gramozni krak in lasnica proti levemu robu), snežna serpentina desno od OPEN ROADS,
avtocesta desno od križišča proti desnemu robu, kratki kraki do izbrisanih točk (ležeče 9, pokončno 10; seznam po postavitvi v `var.py`, `DET=14`).
Ostanejo ceste do RALLY, OPEN ROADS/POLICE, STREET RACE, RACE OF THE WEEK, GARAGE, CIRCUIT (pokončno) ter obe glavni cesti
(SCHOOL, TRUCK DEPOT, DEALER ležijo ob njih). Na mestu cest travnik in gozd kot okoli; drugo kot v14. Klici 14/11, oglišča ~227k/222k.
Slike: `C-lez-v15.png`, `C-pok-v15.png` (390), `C-pok-v15-360.png`, `C-pok-v15-430.png`, `C-v15-primerjava.png` (v14 | v15).

## C v16 (17. 12.): gorske ceste, plaže, podrobnosti
- Ceste do RALLY in OPEN ROADS: dolge mehke serpentine (Chaikin), svetel asfalt s tankim robom, senca na strani pobočja, drevesa ob cesti; brez cest do zbrisanih elementov.
- Plaže: brez belih kock in čolnov; gladek pesek z mehkim prehodom v travo, moker pas, svetla plitvina, naraven rob.
- Podrobnosti: tekstura skal (plošče, razpoke, melišča), šopi trave, sneg z mehkimi robovi; manj balvanov. 14 klicev risanja (ležeče), 11 (pokončno), brez napak.
- Slike: `C-lez-v16.png`, `C-pok-v16*.png`, primerjavi `C-v16-primerjava-hribi.png`, `C-v16-primerjava-plaza.png` (stari načrt | v15 | v16).

## C v17 (17. 12.): elementi kot na starem načrtu
- Vsak element je čim bližje staremu načrtu (`C-v17-elementi.png`: stari načrt | v17). RALLY in OPEN ROADS imata rdeči strehi in sta večja. STREET RACE ima okroglo belo ploščad z modrim vodnjakom, svetilkami in drevesi. RACE OF THE WEEK ima roza lok. TRUCK DEPOT ima halo z višjo streho, pisarno, vrata, 5 tovornjakov, viličar in vratarnico.
- Izbrisani elementi in ceste do njih ostanejo izbrisani. Dodatne parcele, hiše in zastave ob elementih so odstranjene.
- Senca ob cesti je širša in temnejša. Skale so brez zrnatosti (manj šuma, mehkejše razpoke).
- Izris: ležeče 13 klicev / 205 tisoč oglišč, pokončno 10 / 201 tisoč, brez napak.
- Slike: `C-lez-v17.png`, `C-pok-v17.png` (in `-360`, `-430`). Ukaz: `DET=16 python3 var.py Cl` (pokončno `DET=16 PITCH=55 FOVK=1.5 … Cp`).

## C v17b (17. 12.): brez ribnika in kupole
- Po odločitvi »Odstrani oba« sta odstranjena ribnik ob GARAGE in zelena kupola levo od RACE OF THE WEEK. Na njunem mestu je travnik, drugo je kot v v17.
- Slike: `C-lez-v17b.png`, `C-pok-v17b.png` (in `-360`, `-430`); ležeče 13 klicev / 205 tisoč oglišč, brez napak. Ukaz kot v17 (`DET=16`).

## C v18 (17. 12.): SCHOOL pod STREET RACE, elementi kot na starem načrtu
- SCHOOL (stavba, ploščad, poligon z zanko) pod STREET RACE, med RACE OF THE WEEK in TRUCK DEPOT; na starem mestu travnik. Pokončno: RACE OF THE WEEK, TRUCK DEPOT in DEALER zamaknjeni navzdol, kapsule se ne prekrivajo (360/390/430).
- Podrobnosti: TRUCK DEPOT 6 tovornjakov s prikolicami na temnem asfaltu, slemenska streha, strešna okna, parkirane prikolice, ograja; DEALER steklen salon z 4 avti in razstavni krogi spredaj; OPEN ROADS polkna, cvetlična korita, lesen balkon, drva; POLICE heliport na strehi, drevesa; GARAGE dvigalo z avtom, parkirne črte; SCHOOL drevesa.
- Ležeče 13 klicev / 206 tisoč oglišč, pokončno 10 / 201 tisoč, brez napak.
- Slike: `C-lez-v18.png`, `C-pok-v18.png`, `C-pok-v18-360.png`, `C-pok-v18-430.png`, mreža `C-v18-elementi.png`.

## C v19 (17. 12.): še podrobneje po starem načrtu
- CIRCUIT: nižje modre tribune (5 vrst) z belimi prehodi, streha in luči na drogovih; okna boksov osvetljena, okno na stolpu.
- RACE OF THE WEEK: rebra na obokani hali, avti v vratih, okrogel roza start/cilj s šahovnico, roza pas na stolpu, bele stavbe z roza robom.
- TRUCK DEPOT na novo: dolga hala s štirikapno streho, 6 vrat s stebri in lučmi, dvonadstropna pisarna, parkirišče s 3 avti, vratarnica z zapornico; dve vrsti vozil od strani (kabina + prikolica, cisterni, prekucnik).
- STREET RACE: več dreves, klopi in cvetlične grede ob vodnjaku.
- Ležeče 13 klicev / 209.915 oglišč, pokončno 10 / 205.000; brez napak; kapsule se ne prekrivajo pri 360/390/430.
- Slike: `C-lez-v19.png`, `C-pok-v19*.png`, mreža `C-v19-elementi.png` (stari načrt | v19).

## C v20 (17. 12.): dirkališče pri CIRCUIT, SCHOOL po načrtu, STREET RACE samo na cesti
- CIRCUIT: proga z ovinki (zanka) pred tribunami in boksi kot na starem načrtu; robniki na višini proge. Ležeče: jezero pod CIRCUIT (od v18 skrito pod ploščadjo) in jez odstranjena, na njunem mestu proga.
- SCHOOL brez zanke, kot na starem načrtu: bela stavba z vijolično streho, stolp s steklom in vijolično kapo, parkirišče z avti, vadbeni ploščadi s črtami in stožci, krog za vadbo na travi, živa meja, drevesa zadaj.
- STREET RACE brez elementa (travnik); kapsula nad glavno cesto ob mostu čez reko (cesta je element).
- Ležeče 13 klicev / 208.463 oglišč, pokončno 10 / 204.385; brez napak; kapsule se ne prekrivajo (ležeče, 360/390/430 pregledane).
- Slike: `C-lez-v20.png`, `C-pok-v20.png`, `C-pok-v20-360.png`, `C-pok-v20-430.png`, mreža `C-v20-elementi.png` (stari načrt | v20).

## C v21 (17. 12.) — ceste vkopane v teren
- Osnova v20, postavitev ista. Vse ceste (RALLY, OPEN ROADS, POLICE, cesta h CIRCUIT, glavne ceste, krožišča, železnica) so zdaj vkopane v teren: pod cesto je teren spuščen na raven cestišča, prečni nagib zmanjšan na 45 %, ob robu pa sledita usek in nasip, ki se zlijeta s pobočjem. Ceste ne lebdijo več in nimajo temne sence pod sabo.
- Robovi: bankina iz gramoza, nato zemlja, ki se zlije v travo ali skalo. V tesnih ovinkih (serpentine) je notranji rob omejen, zato ni zvijanja ali špranj.
- Mreža terena je gostejša (1008 stolpcev, korak 2 v pasu z gorami): 13 klicev in 460 tisoč oglišč v ležečem pogledu, 10 klicev v pokončnem (meja je okrog 300 klicev in 900 tisoč oglišč).
- Slike: `C-lez-v21.png`, `C-pok-v21.png` (-360, -430), `C-v21-elementi.png`, `C-v21-ceste.png` (približani izrezi ovinkov, stikov, mostov in krožišč; levo v20, desno v21).
- Odprto: v najostrejših gorskih ovinkih OPEN ROADS je cesta z nizkega pogleda nekoliko tanjša (vodoravna polica na strmem pobočju). Če jo želite bolj vidno, lahko cesto rahlo razširim.

### v21b — napisi nad elementi
- Vsaka kapsula je sredinsko nad svojim drogom, drog stoji na strehi elementa (OPEN ROADS na koči, ne več ob reki; POLICE, RALLY in ostali poravnani).
- STREET RACE je prestavljen na spodnjo svetlejšo cesto (diagonalno med STREET RACE in SCHOOL, čez drugi most); drog stoji na cesti.
- Ležeča in pokončna 360/390/430 brez prekrivanja; izrezi vsake kapsule z elementom: `C-v21-napisi.png`.

## C v22 (17. 12.) — napisi nad elementi, širša serpentina
- Na osnovi v21 + v21b: vsaka kapsula sredinsko nad svojim elementom, drog na strehi; STREET RACE nad spodnjo svetlejšo cesto (čez drugi most), drog na cesti.
- Serpentina k OPEN ROADS rahlo širša (polširina .78 → .98), bolje vidna.
- Slike: `C-lez-v22.png`, `C-pok-v22.png` (-360, -430), `C-v22-napisi.png`. Brez prekrivanja; klici 13/10, oglišča ~460k.
