# Slika garaže (maketa): predaja na jure.kopac26

Samo slika: posnetek garaže s telefona, urejen z izrisom kopije igre. **Brez kode igre; te veje ne združuj v `main`; PR samo na izrecno prošnjo.** Datotek garaže v repozitoriju in mape `nacrti/` ne spreminjaj.

## Na kratko
- Naloga (sporočilo 1): uredi `in/phone_1080x2340.jpg`, ne riši na novo; vse, česar uporabnik ne omeni, ostane enako do piksla; izhod 1080×2340 in 2160×4680 (PNG z ICC `ph/out/srgb.icc`); besedilo v slovenščini.
- Narejeno: sporočila 1–34 in novi sporočili 14. 12. zvečer (postavitev, zaprti predali v dveh vrstah, tri naprave za čiščenje na tleh, sesalnik z brisalcem, prehod pod omarico; nagib predalov; ravni regali (možnost; izbrani so zasukani, odločitev 7), enobarvna podlaga nad regali, brez gumbov »Primerjaj« in zvok, stanja po dotiku; osvetlitev dela; gumb »Avti | Kamioni«).
- Potrjeno 13. 12.: prehod 1, temna podlaga (`out_ph/final_m32/garaza_1080x2340_prehod_1_temna_podlaga.png`).
- Potrjeno 14. 12. (sporočilo 33, izbira na tabli): različica 1, nagib vrst zaprtih predalov 20,63° (`out_ph/final_m33/garaza_1080x2340_predali_nagib_20_63.png`, `garaza_2160x4680_predali_nagib_20_63.png`); to je osnova za sporočilo 34.
- Sporočilo 33 (dobesedno): »Zaprti predali gledajo prevec navzdol niso v isti poziciji kot gumbi«.
- Sporočilo 34, 13. 12. zvečer (dobesedno, s priloženim izrezom zgornjega dela slike): »Omare vzadej pri desno in levem robu postavi da so naravnost. Zbrisi gumb primerjaj in glasnost. Nad omaro naj bo enobarvno kot pod omaro da bodo gumbi bolje vidni. Naredi kako je ko kliknes luci, spredno desno sipo in spojler«.
- Novi sporočili 14. 12. zvečer (osvetlitev dela; gumb avti/kamioni), dobesedno: »Naredi da ce kliknes vrata so osvetlena edino vrata vse ostalo je zatemneno. Enako za vse elemente ki jih lahko kliknes na avtu. Naredi 5 slik ko kliknes 5 elementov kako bi izgledalo« in »Zgoraj deano kjer je bil prej gimb dodaj gumb kjer imas 2 opciji avti/kamioni pod defaultom naj bodo izbrani avti in najnprikazuje samo avte. Ce zberes kamione potem lrikazuje vse velike avte ki niso osebni avti«. Izhodi: `out_ph/final_m34/garaza_*_osvetli_{vrata,luci,krilo,platisca,ogledala}.png` (osvetljen samo izbrani del, vse drugo zatemnjeno) in `garaza_*_vozila_{avti,kamioni}.png` (gumb desno zgoraj, kjer je bil zvok; privzeto »Avti«; pri »Kamioni« so v spodnji vrstici samo veliki avti, v garaži je kamion).
- Slike, na katerih se odprta vrata obarvajo (prošnja uporabnika, dobesedno: »Najdi slike ki obarvajo vrata ko so odprta. To smo ze imeli 3 predloge samo najdi te 3 slike ne delaj novih predlogo«): to so trije predlogi kartice »vrata-blatniki« a/b/c; uporabnik je 9. 12. izbral b (PR #1626); najbližje slike so `docs/garaza/a-vrata{,L}-{pred,po}.webp` na veji `garaza/a-vrata-klik` (PR #1583). Novih predlogov ni.
- Vprašanja uporabniku samo prek Mateja: seja table commita in pusha, nato pošlje seznam s `send_message` na `@parent` (za vsako vprašanje naslov do 12 znakov, samostojno vprašanje, 2–3 možnosti z eno vrstico opisa in privzeto, pot do slike na veji); AskUserQuestion in SendUserFile ne uporablja.
- Nova sporočila 14. 12. pozno zvečer (dobesedno; sliki z rdečimi oznakami `in/oznake_14_12_zasloni.png` in `in/oznake_14_12_obroc.webp`): »koliko avtova imamo v kategoriji osebna vozila in koliko v kategoriji kamioni? katere avte bi dal se v kamioni«; »namesto da pise avto/kamioni naj bo slika avta in kamiona«; s prvo sliko »z rdeco sem oznacil sredino med okvircki ki vsebujejo stevilke, ta sredina med okvircki naj bo na sredini ekrana. ce kliknes kjerkoli na desni ali levi ekran se na ubedveh ekranih spremeni slika iz 3d v klasicno in obratno«; »spodnje 4 predale naredi v 5 razlivnih verzijah, da bodo preprosti in da bodo sli skupaj z garazo in gumbi ter v 3d prostor, ker sedaj desno in lev rob predala je cuden«; »na desnem ekranu zbrisi crtico in potovalne«; »zbrisi cae wash napis na mizi«; z drugo sliko »zbrisi ta krog zgoraj obroc za roke. naj se pokaze sele ko se zacne animacija ko nekaj delas, kasneje ko je delo koncano se spet zbrisejo da ne zatirajo pogleda na police zgoraj«; »zgorna 2 gumba naj bosta visje kot je najvecje zadnje krilo na desni polici da uporabnik lahko klikne zadnje krilo na desni polici«. Naloge in odgovor na štetje: »Nove zahteve 14. 12. pozno zvečer«.

## Odločitve 14. 12. (uporabnik s klikom pri koordinaciji, prek Mateja)
1. Izjema od O-28-3: tema teče tudi po 15. 12., do konca slike (sporočilo 34 in vse odprte odločitve).
2. Stanja po kliku samo »kot kupljen avto«, tri slike: luči → meni žarometov (ali zadnjih luči), šipa → odprta vrata z menijem vrat, spojler → meni krila; obvestila »Najprej kupi avto.« ne pripravljamo in o stanjih ne sprašujemo.
3. Ob ~19.05 »Zdaj, potrjeni del«: potrjeno sliko (prehod 1, temna podlaga, nagib 20,63°), odgovore na table sporočila 34 in novi sporočili 14. 12. zvečer prenese v kodo igre **nova seja** (ne ta veja; glej »Za kodo igre«). O-28-3 velja tudi za kodo garaže; dovoljen je en osnutek PR za predogled kljub meji 100 odprtih PR; v `main` ne gre. Šest starih odločitev doda pozneje.
4. Gumba (tabla `out_ph/prev/m34_gumba.png`): »ok«, gumba »Primerjaj« in zvok ostaneta izbrisana.
5. Glava na slikah po dotiku (luči, šipa, spojler) ostane kot na fotografiji, z napisom »Najprej kupi ali najemi avto«; ne spreminjaj je in o njej ne sprašuj.
6. Podlaga nad regali: A (enobarvna temno modra, 17, 25, 50; krila z oznakami na zgornji polici ostanejo).
7. Regali: ob sliki »Zdaj (potrjeno 14. 12.): krajna regala zasukana« uporabnik dobesedno: »Uporabi tole zasukano«. Krajni regali ostanejo zasukani (25,8°) kot na potrjeni sliki; sporočilo 34 o ravnih regalih ne velja (brez `ra=0`, `rs=0.94` in niše v steni). Velja: zasukani regali + podlaga A + brez gumbov »Primerjaj« in zvok.
8. Vprašanje o temnih tleh po dotiku je umaknjeno (`klik_sipa_tla` ostane samo kot slika).
9. Predogled in mašina (uporabnik, dobesedno): »Ko uporabnik klikne jeklena naj se vrata spremenijo v jeklena tako da vidis kako bo izgledalo ce jih kupis. Ko kliknes kupi pa jih masina zamenja«. Izbrana možnost se pokaže na avtu, za vseh 5 delov; mašino ob »Kupi« (2–3 možnosti) nariše nova seja. Novih vozil ne dodajamo (kamioni samo iz igre).
10. Uporabnik neposredno tej seji (14. 12. pozno; najprej slike na Kolibriju, nato koda):
    - Luči: »ko klikneš na luč se ta prižge, ko še enkrat klikneš se ugasne«. Meni žarometov se odpre kot zdaj. Sliki: `osvetli_luci_kolibri_prizgane`, `_ugasnjene` (korak 7e). Dopolnitev 15. 12.: »s klikom na desno luč se prižge/ugasne samo desna luč« (vsaka luč zase); sliki `osvetli_luci_kolibri_desna_prizgana`, `_desna_ugasnjena` (korak 7g).
    - Šipa: dotik šipe na sprednjih ali zadnjih vratih jo spusti, če je zaprta, in dvigne, če je odprta. Hkrati se odpre meni šip; ob izbiri v meniju se šipe na vratih zamenjajo, da uporabnik vidi, kako bo videti po nakupu (kot pri vratih, odločitev 9). Možnosti šip (2–3) še odloči uporabnik. Slike še ni (naslednja seja; glej »Šipe in gume: kje v kodi«).
    - Gume: dotik gume odpre meni, gume se z animacijo zapeljejo ~~30~~ **15 cm** stran od sredine avta (popravek uporabnika 15. 12.: »gume naj gredo samo 15cm iz avta in naj bodo vse 4 osvetlene ko so kliknene tako kot vsi elementi na avti ko jih kliknes«). Ponoven dotik gum ali dotik drugam zapre meni, gume se vrnejo na svoje mesto. Slika: `osvetli_gume_kolibri` (korak 7f). Vse 4 gume so ob dotiku osvetljene: črnih gum sama zatemnitev ostalega ne pokaže kot osvetljenih, zato jih maketa posvetli (`litK` 0,75: srednja svetlost gum 52 → okoli 95 od 255; predlog, potrdi uporabnik), pogled je od spredaj, da se vidijo vse 4.
11. »Kamioni« = 4 vozila (kategorija `tovornjaki`: titan, kamen, cisterna, zrcalni; tako je že v kodi). Zaprl uporabnik (prek Mateja, 15. 12. ponoči). Nadomeščena z odločitvijo 12.
12. »Kamioni« = 7 vozil: 4 iz `tovornjaki` (titan, kamen, cisterna, zrcalni) ter GOLJAT (`goljat`), TUR 6x6 (`tur`) in SAMUM 4x4 (`truck`); GOZDAR in SUPERKOMBI ostaneta v »Avti« (svež `main` c03aaf0: 49 + 7). Uporabnik neposredno seji B (15. 12. ponoči, gumb, dobesedno): »Dodaj tri kamione« na vprašanje »Naj »Kamioni« ostanejo 4 vozila ali dodamo še GOLJAT, TUR 6x6 in SAMUM 4x4?«; nadomesti odločitev 11. Kodo (kategorija `cat` v `js/core.js` ali seznam id-jev v filtru garaže) naredi kodna seja v #1766; sliko gumba nova seja (naloga 6).

## Odprte odločitve
Regali, podlaga in tla po dotiku so odločeni oziroma umaknjeni (odločitve 6–8). Vprašanja s slikami samo prek Mateja (glej »Na kratko«). Slike dosedanjih možnosti: »Končne slike po možnostih«.
- Osvetlitev dela (5 slik `osvetli_*`): potrditev z »ok« (slike so na ravni vrsti, osnova 1A; nova seja jih prenese na zasukano osnovo). Gumb »Avti | Kamioni« (`vozila_avti`, `vozila_kamioni`): uporabnik želi sličici avta in kamiona namesto besedila, zato namesto potrditve 3 možnosti A/B/C (nova zahteva 5).
- Spojler po dotiku: 3 možnosti na Kolibriju (`klik_spojler_1`, `_2`, `_3`; tabla `out_ph/prev/m34_spojler_3.png`; korak 7c); predlog 3, odgovor prek Mateja.
- Mašina, ki ob »Kupi« zamenja del: 2–3 možnosti (nova seja, naloga 5).
- Šipe po dotiku: 2–3 možnosti šip (garaža šip zdaj ne prodaja; glej »Šipe in gume: kje v kodi«).
- Šest starih: sesalnik A/B/C (osnova je A); zaprti predali v dveh vrstah; oblika predalov A; 3D s prozornim avtom; obrobljen »CLASSIC VIEW«; vrata z barvno obrobo (slike: glej »Na kratko«).
- Zaslona: kako je videti »klasično« (stanje po kliku na zaslon), 2–3 možnosti (nova zahteva 4).
- Spodnji 4 predali: 5 različic (nova zahteva 7); jezik napisov predalov (HEADLAMPS, TAIL LAMPS, UNDERGLOW, INDICATORS so angleški kot v kopiji; brez odločitve ostanejo).
- Razlaga »zgorna 2 gumba« kot gumb »Avti | Kamioni« (nova zahteva 6): uporabnik jo lahko popravi.

## Predaja (5 vrstic; stanje 15. 12. 2.30; seji jure.kopac26: A session_01Ck3D3UJxVMUtXzKY92dVxx (koda, Kolibri), B session_01Ck3D3SPyoqFdChGS1uxdt9 (garaža, nove zahteve))
1. Veja: `skice/garaza-slika` (slike; ne gre v `main`, PR samo na izrecno prošnjo); koda na `garaza/koda-potrjeni-del` (svež `main` c03aaf0, commiti 4e8305c, f9f1870, 008c46f, a6c8036, d6c3d3e).
2. PR: osnutek #1766 za kodo (oznaki `v-delu:biketraveler`, `predogled`; od 15. 12. garažo vodi biketraveler, predaja v #1625; »Stran« sprožena; https://jurekopac26-beep.github.io/dirkaska-igra/beta/1766/); nikoli »Ready«, ne v `main`, brez spremljanja. Za vejo slik PR ni.
3. Narejeno: A: koda »Avti | Kamioni« namesto zvoka, brez »Primerjaj«, meni dela pri nekupljenem avtu (test:related 7/7, stamp OK, garaža v brskalniku 113/113); slike po dotiku na Kolibriju: vrata, krilo (3 možnosti), luči (od strani; od spredaj prižgane in ugasnjene, 7e), ogledala, platišča (7d), gume 15 cm navzven, vse 4 osvetljene, z menijem gum (7f), samo desna luč prižgana in ugasnjena (7g; žaromet sveti ves, ne pol; na uporabnikovo »Popravi tudi igro« tudi v kodi, f9f1870); raziskava šip (»Šipe in gume: kje v kodi«); želje uporabnika: odločitvi 10 in 11; po posnetkih s telefona (7g, 15. 12.) v kodi še gumb »Avti | Kamioni« v Samsungovem temnem načinu (008c46f), tla okoli avta po dotiku (a6c8036) in meni Platišča pri dotiku avta (d6c3d3e). B: sporočili 33 in 34 (`out_ph/final_m33/`, `out_ph/final_m34/`, table `out_ph/prev/m33_*.png`, `m34_*.png`), osvetlitev dela (c98ef27), gumb (a8dcb86), šipa s temnimi tlemi (6b1cc75, 6921c54), najdene slike vrat, Matejeva sporočila (774bc8c), štetje kategorij na `main`, odločitev 12 (»Kamioni« 7 vozil); nove zahteve 14. 12. pozno zvečer z oznakami uporabnika (`in/oznake_14_12_*`) so zapisane, slik zanje še ni.
4. Naslednje (nova seja; A se je ustavila po Matejevem navodilu ob opozorilu o tedenski porabi, B ob predaji): glavna slika na zasukani osnovi (naloga 2), takoj z novimi zahtevami 1–3 (brez obroča in »CAR WASH«, popravljena zaslona), nato zahteve 4–7 (»klasično«, gumb s sličicami in višje, predali), »Kamioni« s 7 vozili (naloga 6) in tabla (8); slika šipe po dotiku, ko uporabnik izbere 2–3 možnosti (garaža šip ne prodaja; del `zatemnitev` je v `js/data/deli.js`); nato koda v #1766 po »ok«: samo dotaknjeni del sveti in tla zatemnjena, luči, šipe, gume, mašina ob »Kupi«, zasloni s podatki izbranega avta, izbris mrtve kode primerjave in zvoka. Že zdaj smejo v kodo predogled izbrane možnosti na avtu (brez mašine), popravek dotika žarometov na Kolibriju (Matej: če je poceni) in »Kamioni« s 7 vozili (odločitev 12). Po posnetkih s telefona (A, 7g): popravek `js/sence.js` (temno besedilo v lastnem canvasu, b6127cf in db7a6e4, napaka D) preizkusi na telefonu po osvežitvi predogleda #1766 (»Stran«, šele po uporabnikovem »ok«).
5. Odprte odločitve: »ok« za 5 slik po dotiku; posvetlitev gum ob dotiku (`litK` 0,75, 7f); sličice A/B/C za »Avti | Kamioni« (nova zahteva 5); 3 možnosti spojlerja; ali drugi dotik luči zapre tudi meni; možnosti šip; mašina ob »Kupi«; »klasično« na zaslonih; predali 1–5 in jezik napisov; razlaga »zgorna 2 gumba«; sporočilo 35 (sredinska okvirja, pogon na sprednjih gumah); šest starih (glej »Odprte odločitve«).

## Nove zahteve 14. 12. pozno zvečer (uporabnik; za novo sejo)
Citati so v »Na kratko«; oznake: `in/oznake_14_12_zasloni.png` (rdeči črti: sredina med okvirčkoma s številkami, ki naj bo na sredini zaslona) in `in/oznake_14_12_obroc.webp` (obkrožen obroč nad policami; tretja plošča je maska obroča in vrtljive plošče). Spremembe prizora 1–3 veljajo za vse nove slike na zasukani osnovi (naloga 2); kar ni omenjeno, ostane do piksla. Vsi izrisi iste slike (osnova, `k`, `g`, zatemnitve) dobijo enake spremembe, nato `comp34.py` in `final34.py`.
1. **Obroč za roke**: v mirovanju skrit, viden samo med animacijo dela (mašina ob »Kupi«, naloga 5), po koncu dela spet skrit, da ne zakriva zgornjih polic. Koda: `game_k33/js/garage3d.js` 2935 (»RING 9«: obroč pod stropom na palicah, steklo komore v utoru, zložena stena komore 2958–2961, most z vozičkoma 3116, roki 1 in 2, obris 3131). Za sliko v kavlju `post` skrij te skupine (`.visible=false`; imena poišči v bloku); v igri prikaz ob začetku in skritje ob koncu animacije (dopolni »Za kodo igre«).
2. **Napis »CAR WASH« na mizi**: izbriši; `ph/m31/wash31.js` 314 (`opt.label == null ? 'CAR WASH' : opt.label`, 315 `if (txt)`), torej `"wash":{"label":""}` (preveri, da `washJs` v `ph/m33/opt_ref.json` kaže na `wash31.js`).
3. **Zaslona v 3D**: sliki `ph/scr3/a/out7/wind_ris.png` (levo) in `below_ris.png` (desno), 1600×864; privzeti `screens` v `ph/m33/rend33.mjs` 19; po `ph/m18/mon_m.js` 54–58 slika pokrije ves zaslon brez obreza, zato je mesto v sliki mesto na zaslonu. Levo: razmik med »Hitrost« in »Oprijem« je pri 0,499 širine (na končni sliki preveri, da je na sredini). Desno: »Moč 400 kW« (x 27–690) in »Masa 1.360 kg« (x 711–1573), razmik pri 0,44; okvirčka naj bosta enako široka (~762 px) z razmikom pri 800 px, besedilo, ikoni in vrstici stanja prestavi; izbriši črtico s pikama od zadnje osi in zeleni napis »POTOVALNE«. Kdo je sliki naredil, ni znano (v `out7/` samo PNG; orodja v `ph/scr3/board/`); popravljeni sliki shrani v novo mapo in ju podaj s `screens` (ključa v `opt_ref.json` ni).
4. **Klik na zaslon**: klik kamor koli na levi ali desni zaslon preklopi **oba** iz 3D v klasično in nazaj; nariši obe stanji (3D = popravljeni sliki iz točke 3). »Klasično« je verjetno stanje z izklopljenim gumbom »3D« s stare table »Trije slogi zaslonov« (`ph/scr3/board/args/novo2b.json`, `cap3d`: a pobarvan avto, b žičnat hologram, c pobarvan avto z belimi robovi kot na tehnični risbi; po kliku stekleno prozoren avto); v »Šest starih« je še »obrobljen »CLASSIC VIEW««. Za oba zaslona 2–3 možnosti; napisi slovensko.
5. **Gumb s sličicami** namesto besedila »Avti«/»Kamioni«, 3 možnosti: A polni stranski silhueti v pilulah; B obrisni ikoni v pilulah; C polni silhueti brez pilule (izbrana svetla s črto spodaj, neizbrana zatemnjena). Vozili gledata desno, viewBox 48×24, `currentColor`, `aria-label` »Avti«/»Kamioni«, brez znamk in emojijev. `ph/m34/vozila34.mjs` (41 `innerHTML`, `BTN_CSS`): `argv[4]` = različica, izhod `_<var>`, brez snemanja vrstice; `vozila34.py` z neobveznim 2. argumentom; osnova zasukana (naloga 2) namesto `regali_ravno_1A`.
6. **Gumb višje**: »zgorna 2 gumba« razumemo kot oba dela gumba »Avti | Kamioni« (zdaj `top:78px`, [228.31, 78, 141.69, 36] v platnu 384×832); uporabnik lahko razlago popravi. Spodnji rob gumba naj bo nad vrhom največjega zadnjega krila na desni polici, da se krilo da klikniti; krilo izmeri na zasukani osnovi. Glave »Najprej kupi ali najemi avto« in kovancev nad njim ne prekrivaj; če prostora ni, Mateju 2 možnosti.
7. **Spodnji 4 predali, 5 različic** (uporabnik izrecno 5): preprosti, skladni z garažo, gumbi in 3D prostorom; zdaj sta levi in desni rob čudna (z nagibom se vrsti končata prej, vidi se temna stranica omare). Parametri `zp=1 zh=6 zk=0.8 zg=1.3 zn=0.132 zm=0.055 zi=0.14` (blok ZQ/ZP ~4169, `zpBuild` 4170, `ph/m28/patch28.py`) in nagib `zt`/`ztc` (4171–4172, `ph/m33/patch33.py`) v `game_k33/js/garage3d.js`. Smeri: 1 ravne plošče, poravnane s stranicami omare; 2 slog gumbov HUD; 3 vgrajeni v okvir omare; 4 en širok predal na vrsto z delilnikom; 5 robovi po perspektivi. Angleški napisi (HEADLAMPS …) ostanejo, dokler jezika ne odloči uporabnik.
8. **Tabla odločitev** (Mateju, postopek v »Na kratko«): sličice A/B/C, »klasično«, predali 1–5, jezik napisov predalov; ob njej glavna slika z 1–3.
9. **Štetje** (svež `main` c03aaf0; kategorija iz `cat`, `js/core.js` 1987–1995, vrstni red `js/garage.js` 23): 56 vozil, »Avti« 52, »Kamioni« 4 (titan, kamen, cisterna, zrcalni); v kopiji 09c18d5 55 = 51 + 4 (nov je KONDOR GT). Predlog za »Kamioni«: GOLJAT (`goljat`, posebni, 4500 kg, 5,0 × 3,2 × 3,2 m), TUR 6x6 (`tur`, teren, 3300 kg, 6,0 m, šest koles) in SAMUM 4x4 (`truck`, teren, 1850 kg, terenski dirkalni tovornjak) → 49 + 7. Mejna sta GOZDAR (1360 kg) in SUPERKOMBI (1250 kg); predlog: ostaneta v »Avti« (z njima 47 + 9). Kategorija je koda igre (»Za kodo igre«), ne ta veja; novih vozil ne dodajamo. Uporabnik je predlog potrdil (odločitev 12, »Dodaj tri kamione«): »Kamioni« 7 vozil, »Avti« 49.

## Naloge za novo sejo (Matej, 14. 12. zvečer; pred kodo igre)
Stanje 15. 12.: naloge 1, 3 in 4 so narejene na Kolibriju (Predaja, točka 3); odprte so 2, 5 in 6 (odločitev 12: »Kamioni« s 7 vozili, slika še ni narejena).
Vsako sliko commitaj in pushaj sproti, pot javi Mateju (`send_message` na `@parent`). Ozadje novih slik: zasukani regali + podlaga A + brez gumbov »Primerjaj« in zvok (odločitve 4, 6, 7), torej osnova `m33_zt20` (brez `ra` in `wall`) s `k=` / `g=` iz `m34_zk` / `m34_zg` (naloga 2).
1. **Najprej vrata po dotiku na Kolibriju.** Uporabnik (dobesedno): »Pokaži sliko vrat po kliku na jeklena« in »Naredi slike za kalibri on ima ze vse dele avtov narejene« (to je Kolibri). Avto `js/cars/kolibri.js` in deli `js/deli/{spredaj,bok,zadaj,streha,barve,skriti}.js` so že v kopiji 09c18d5 (`game_k33`; enak seznam datotek je na `main` ee40a6d, novejše različice primerjaj s svežim `main`). Barva ne črna ali zelo temna. Slika: zavihek Jeklena, izbrana »Jeklena, nadomestna«, vrata na avtu že jeklena (predogled), osvetljena samo vrata, vse drugo zatemnjeno (kavelj `hl` kot `m34_h_vrata`, `{"ranges":["doorR"]}`); meni in glava kot `klik_sipa_tla`; 1080×2340 (2160×4680 pozneje). Točke dotika za Kolibri izmeri znova (pri avtu ris: vrata `[185,266]`, krilo `[50,232]`); zavihek in ploščico nastavita `tab` / `sel` v meniju in `click.tile` v izrisu (`post34.js` 81). Glavna potrjena slika (avto ris) ostane.
2. **Glavna slika: zasukani regali + A + brez gumbov**, 1080×2340 (`final34.py` naredi še 2160×4680). Ukazi niso preizkušeni; `m33_zt20` je osnova iz koraka 1 v »Ukazi po vrsti«:
```sh
node ph/m33/run33.mjs m34_zk hi '{"post":"@ph/m34/post34.js","postArg":{"bg":"k","keep":[53,21,20]},"q":{"zt":"20.63","ztc":"0,3.7943245660988767,8.109723736048965"}}'
node ph/m33/run33.mjs m34_zg hi '{"post":"@ph/m34/post34.js","postArg":{"bg":"g","keep":[53,21,20]},"q":{"zt":"20.63","ztc":"0,3.7943245660988767,8.109723736048965"}}'
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m33_zt20/ _zA ph/m34/o/zA/ bg=keep k=ph/m33/f/m34_zk/ g=ph/m33/f/m34_zg/ btn=0
venv/bin/python -I ph/m34/final34.py ph/m34/o/zA _zA m33_zt20 _regali_zasukani_A out_ph/final_m34/
```
3. Ostali deli po dotiku na Kolibriju (luči, spojler, platišča, ogledala), vsak s predogledom izbrane možnosti iz pravih delov igre; če dela ni ali ni jasno, Mateju 2–3 možnosti s slikami.
4. **Spojler po dotiku, 3 možnosti.** Uporabnik (dobesedno): »Naredi kako izgleda ko kliknes spojler. 3 razlicne moznosti.« Osnova: osvetljen samo spojler s predogledom na avtu (recept spodaj).
5. **Mašina ob »Kupi«, 2–3 možnosti s slikami** (odločitev 9, citat tam).
6. **Kamioni** (odločitev 12: 7 vozil, 4 iz `tovornjaki` ter `goljat`, `tur`, `truck`): samo vozila, ki so že v igri. V kopiji 09c18d5 so v kategoriji `tovornjaki` štiri: titan, kamen, cisterna, zrcalni (`ph/m34/vozila/bar_kamioni_lo/info.json`, `lorries`; filter `ph/m34/vozila34.mjs` 32); goljat, gozdar in tur so v igri, a ne v `tovornjaki`. Filter v `ph/m34/vozila34.mjs` 32 razširi: »Kamioni« = `tovornjaki` ter `goljat`, `tur` in `truck` (SAMUM 4x4), »Avti« = vsa druga (najprej preveri, da so trije id-ji v `window.__garage.ORDER` kopije `game_k33`); nato znova izriši `vozila_avti` in `vozila_kamioni` (»Ukazi po vrsti«, točka 7): pri »Kamioni« je v spodnji vrstici 7 vozil. Štetje na svežem `main`: nova zahteva 9.

**Recept `klik_spojler`** (nova seja ga spremeni za 3 možnosti):
- Izris in kamera: `rp m34_c_krilo hi; rp m34_c_krilok hi`; kavelj `{"wall":{"back":{}},"click":{"tap":[50,232]}}` (dotik v CSS pikslih platna 384×832 zadene `car:el` `krilo`; kamero premakne igra sama, izris počaka, da se umiri), `krilok` ima še `"bg":"k","keep":[53,21,20]`; za zasukano osnovo v `ph/m34/f/<ime>/opt.json` odstrani `"ra":"0"` in `"wall"`.
- Meni: `node ph/m34/menu34.mjs krilo <lo|hi> '{"el":"krilo","sel":[0,0],"tab":0,"part":null,"car":true,"key":null,"panel":false}'` → `ph/m34/menu/krilo_{lo,hi}/` (`tab` zavihek, `sel` ploščica; izbira na avtu v izrisu `click.tile`, `post34.js` 81; ali igra izbiro pokaže na avtu, ni preverjeno). Sestava, en ukaz za 1080×2340 in 2160×4680: `venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_c_krilo/ _klik_spojler out_ph/final_m34/ bg=keep k=ph/m33/f/m34_a1k g=ph/m33/f/m34_a1g kk=ph/m33/f/m34_c_krilok btn=0 u=7.14,10.5,21.0 low=0 menu=ph/m34/menu/krilo` (`u` = podlaga ob meniju na 42 % svetlosti, kot zatemnitev `DIM` v igri, k 0,58; `low=0` skrije spodnjo vrstico kot igra ob meniju; na zasukani osnovi `k=ph/m33/f/m34_zk g=ph/m33/f/m34_zg`).
- Obroba krila: `comp34.py` je ne riše (v skriptah je ni). Osvetljen samo spojler, vse drugo zatemnjeno: izris `m34_h_krilo` (`"hl":{"el":"krilo"}`), meni `krilo_bot`, korak 6 v »Ukazi po vrsti«.

## Za kodo igre (nova seja; odločitev 14. 12., točka 3)
Vrstice so iz kopije `game_k33/js/garage3d.js` (v izvirniku 09c18d5 so drugje: `rglBays` 3444, `DIM` 4277, `dimMask` 4284, `tapMark` 4292, `camFit` 4492). Vse spremembe kopije pokaže diff iz »Postavitev delovne mape«.

**Že v kopiji igre** (parameter URL = vrednost iz `ph/m33/opt_ref.json`):
- `pcm=-0.5` (premik omare): `PCMd` (3915), `ph/m25/patch25.py`.
- `ttd=1.4`, `cl=arc`: `TTD` (24), `wellP` / `TTD.lay` (4362); že v `game_k28`.
- `c4=1`, `dm=a`: `PC4` (3916), `patch25.py`.
- `rr=4.1`, `rs=1.1` (regali): `rglBays` (3446–3447), `patch25.py`.
- `pcz=1` (omarica s predali): `PCK` (3912; `pco` odprti predali, `pcf` podnožje), `patch25.py` in `ph/m28/patch28.py`.
- `zp=1`, `zh=6`, `zk=0.8`, `zg=1.3`, `zn=0.132`, `zm=0.055`, `zi=0.14` (zaprti predali v dveh vrstah): `ZQ` / `ZP` (4169), `zpBuild` (4170), `patch28.py` (pomen parametrov v glavi skripte).
- `zt=20.63`, `ztc=0,3.7943245660988767,8.109723736048965` (nagib vrst predalov): `ZT` / `ZC` (4171–4172), `ph/m33/patch33.py`.
- Regali (odločitev 7): krajni regali ostanejo zasukani (25,8°) kot v igri; `ra` (3451, `patch33.py`) in `rs=0.94` (`rglBays`) se ne uporabita.
- `proga=Jezero`, `car=ris`, `color=1c5fd6`: samo izbira za izris.

**Samo v izrisu** (kavlji ob izrisu; v kopiji igre jih ni):
- Niša v zadnji steni: `ph/m34/post34.js` `wall` (12); ni potrebna (odločitev 7, regali ostanejo zasukani). Samo za ravno vrsto bi morala biti v igri stena desno ~0,45 m bolj zadaj (stena pri z = −4,988, hrbet regala do z ≈ −5,43) ali vrsta premaknjena.
- Stanja po dotiku (kupljen avto): `post34.js` `click` (65; dotik prek `__garage.onTap`); meni zajame `ph/m34/menu34.mjs`.
- Osvetlitev dela: `post34.js` `hl` (83–143; kopije mrež dela na plasti 6, zatemnitev `Garage3D.dim`); v igri razširi `dimMask`.
- Temna tla pod avtom: `post34.js` `floorDim` (72, 140).
- B (brez kril z oznakami): `post34.js` `nowing` (162); črno ali sivo ozadje za masko: `bg` (198).
- Monitorja, SERVICE, sesalnik: `ph/m33/rend33.mjs` `info.build` (95–104; `ph/m18/mon_m.js`, `ph/m25/svc25.js`, `ph/m31/wash31.js`).
- Gumb »Avti | Kamioni«: `ph/m34/vozila34.mjs` (gumb `.g-vrsta`: desno 14 px, zgoraj 78 px, visok 36 px; filter `window.__garage.ORDER`: »Avti« = vse razen kategorije `tovornjaki`, »Kamioni« = samo `tovornjaki`; po odločitvi 12 gredo `goljat`, `tur` in `truck` iz »Avti« v »Kamioni«, naloga 6).

**Samo v 2D sestavljanju**:
- Temna podlaga in prehod pod omarico: `ph/m32/final32.py` `design` (različica 1, 62–67).
- Glava, spodnja vrstica in gumbi iz posnetka: `final32.py` (maske, 145–156 in 168–179).
- Odstranjena gumba »Primerjaj« in zvok: `ph/m34/comp34.py` `btn=0` (`sub`, 127–129).
- Enobarvna podlaga nad regali (17, 25, 50): `comp34.py` `BG` (46); ob odprtem meniju ×0,42 (`u=7.14,10.5,21.0`, kot `DIM` k 0,58).
- Meni po dotiku: `comp34.py` `MENU` (90); vrstica vozil: `BARCAP` (103); gumb »Avti | Kamioni«: `ph/m34/vozila34.py` `button` (46).
- Presaditev na potrjeno sliko: `ph/m34/final34.py` (vrstice 0–1199 pri 1×).

**Mesta v igri (09c18d5)**: `js/garage.js` 23 (`ORDER`), 439–444 (spodnji meni), 555 (`onTap`), 598 (»Primerjaj«), 609–610 (`cmpOpen`, `cmpClose`), 646 (`case 'sound'`), 883 in 905 (`g-snd`); `garaza.html` 44 (`g-snd`), 48 (`g-tools`, `g-cmpb`); `js/lang.js` 665 (»Primerjaj«); `css/garage.css` 120–122 (`.g-snd`); `js/garage3d.js` `dimMask` 4284.
- Kamioni: kategorija `tovornjaki` je v podatkih modelov (v `garage.js` tega niza ni); v sliki je kabina kamiona odrezana (`camFit`), krila so v barvi vozila, zaslona monitorjev ostaneta enaka. V kopiji 09c18d5 so v `tovornjaki` titan, kamen, cisterna, zrcalni (`ph/m34/vozila/bar_kamioni_lo/info.json`, `lorries`); goljat, gozdar, tur niso. Odločitev 12: goljat, tur in truck (SAMUM 4x4) gredo v »Kamioni«, GOZDAR in SUPERKOMBI ostaneta v »Avti«; v igri to naredi kodna seja v #1766 (kategorija `cat` v `js/core.js` 1987–1995 ali seznam id-jev v filtru garaže, `js/garage.js`).

**Novo za kodo (pozna sporočila 14. 12.; najprej slike in odločitev, nato koda)**:
- Predogled: ob izbiri možnosti v meniju dela (vrata, luči, spojler, platišča, ogledala) se izbrana možnost takoj pokaže na avtu, še pred nakupom (odločitev 9).
- »Kupi«: del na avtu zamenja mašina (animacija); obliko izbere uporabnik med 2–3 možnostmi (naloga 5).
- Kot na slikah po dotiku: meni dela se odpre tudi pri nekupljenem avtu, brez obvestila »Najprej kupi avto.«, glava ostane »Najprej kupi ali najemi avto« (odločitvi 2 in 5; če to za igro ni jasno, vprašaj prek Mateja).

## Šipe in gume: kje v kodi (odločitev 10; vrstice `js/garage3d.js` na `main` c03aaf0)
- Luči: `lamps(cv, head, tail)` (~4861; sij žarometov `cv.head`, zadnjih luči `cv.tailG`), `idleOn` (~5428) kliče `lamps(cv, 1, 0.35)`. Dotik luči = preklop med `lamps(cv, 1, 0.35)` in `lamps(cv, 0, 0)`; v izrisu `post34.js` `lamps`. Vsaka luč zase (15. 12.): `cv.head[0]` levi, `cv.head[1]` desni žaromet (`sd > 0`); `lamps` v igri da obema isto vrednost, zato rabi vrednost za vsako stran (v maketi `lamps: [[levi, desni], zadnje]`), dotik pa stran žarometa (`headL`/`headR` v `ranges`). Pol prižganega žarometa (15. 12.): sij `gl()` (~4997, 4 cm pred luč) od strani zakrije sama luč in karoserija; popravek v igri (če uporabnik potrdi): sij v `onBeforeRender` premakniti ~0,25 m proti kameri (velikost na zaslonu ista) in ga ne risati v maski zatemnitve (`dimMask`, plast 6), kot `glowNear` v `post34.js` (7g).
- Gume: `wheelsOf` (4682) zbere `v.wf`, `v.wr`, `v.wm`; vsako kolo ima `obj`, `x`, `y`, `z`, `sd` (stran ±1), `front`. Premik 15 cm (popravek uporabnika 15. 12.; prej 30 cm): `obj.position.z = z + sd * 0.15 * t` (t od 0 do 1 z animacijo; vrtenje koles 4872 spreminja samo `rotation`). S kolesom morajo iti senca stika (4821), napisi gum `cv.parts.gume` (4877) in dotik kolesa (4324 išče po shranjenih `x`, `y`, `z`). Kjer so zadnja kolesa v telesu (`!w.obj`, 5958), se zadnje gume ne premaknejo posebej. Osvetlitev črnih gum ob dotiku (če uporabnik potrdi): v igri isto kot v maketi (prekrivna mreža maske gum z mešanjem `dst * (1 + k)`) ali `k` kot enotni v senčilniku sestave pri `uDim` (maketa `game_k33` 8241), samo kjer je maska.
- Šipe (raziskava 14. 12.; `garage.js` na veji kode 4e8305c): Kolibri ima na vsaki strani ena vrata in zadnja dvižna vrata, zadnjih stranskih vrat nima (`js/cars/kolibri.js` 40, 107, 129). Šipa ni svoja mreža: to so trikotniki telesa (ena geometrija z barvami oglišč) v barvi stekla `K.GLASS` (`render.js` 67; reli `KIT_GL2` 1120); šipa vrat = oglišča v `geometry.userData.ranges.doorL/doorR.o` z barvo stekla (tako kot `crackPanes`, `render.js` 2700–2712). Dotik šipe vrne `car:door` kot dotik vrat (`pick` 4326, `partAt` 6589), šipo loči šele barva oglišča `faceIndex * 3`; `garage.js` 576 zdaj odpre meni `vrata`. Spuščanja šip v kodi ni: oglišča šipe v `doorX.o` je treba premakniti navzdol in obseg risanja nastaviti na `U.N`, da se vidi kabina (kot pri odpiranju vrat, 6656). Meni za šipe: del `zatemnitev` (`js/data/deli.js` 4: serijsko steklo + 4 zavihki po 4) je v podatkih in v `mounts` Kolibrija (`kolibri.js` 87), garaža ga ne prodaja (`SHOWN`, `garage-shop.js` 13–21). Zatemnitev je ena za vsa stekla avta (senčilnik `js/deli/barve.js` 364, enotni `uDlG`, `uDlG2` v `mat.userData.dlU` izvirnega materiala, 4795); samo šipe vrat bi potrebovale oznako na oglišče. Predogled = sprememba teh enotnih v živo; avto brez njih je treba zgraditi znova (`show` 8163, `reshow` 8251).

## Postavitev delovne mape (z veje, brez začasne mape)
V klonu repozitorija; `$W` je absolutna pot zunaj klona (`git checkout skice/garaza-slika` je potreben samo za commit končnih slik).
1. `W=<nova mapa zunaj klona>; mkdir -p "$W/game_k28" "$W/game_k33"`.
2. Igra 09c18d5 (z mapo `fonts/`): `git cat-file -e 09c18d5^{commit} 2>/dev/null || git fetch --depth=1 origin 09c18d58d0a78ce0dae2d876a9b2f7f9903a899c`, nato `for k in game_k28 game_k33; do git archive 09c18d58d0a78ce0dae2d876a9b2f7f9903a899c | tar -x -C "$W/$k"; done`.
3. Šele nato ta mapa z veje (prepiše `game_k28/js/garage3d.js` in `game_k33/js/garage3d.js`): `git fetch origin skice/garaza-slika && git archive FETCH_HEAD:skice/garaza-slika | tar -x -C "$W"`.
4. Stara pot v 11 skriptah: `grep -rl /tmp/claude-0/s/637089665412/scratchpad/garaza-slika "$W"/ph | xargs -r sed -i "s#/tmp/claude-0/s/637089665412/scratchpad/garaza-slika#${W%/}#g"`.
5. `gunzip "$W/ph/drw/A_low.npy.gz"`.
6. Python: `python3 -m venv "$W/venv" && "$W/venv/bin/pip" install numpy==2.5.3 scipy==1.18.1 pillow==13.0.0`; Playwright s Chromiumom je v okolju oblaka že nameščen.

Vsi nadaljnji ukazi tečejo v `$W` (`cd "$W"`). Spremembe kopije igre: `git show 09c18d5:js/garage3d.js > "$W"/garage3d_izvirnik.js && diff -u "$W"/garage3d_izvirnik.js "$W"/game_k33/js/garage3d.js` (48 sprememb, 364 vrstic).

## Skripte, vhodi in potrjene slike (vse na veji)
- Vhodi: posnetek `in/phone_1080x2340.jpg`; maske `ph/m25/hud/r1` (glava), `ph/btn/r1`, `ph/btn/r2` (gumba), `ph/drw/A_low.npy.gz` in `ph/drw/r_matte/m_black.png` (spodnja vrstica); profil `ph/out/srgb.icc`; kopiji igre `game_k28/js/garage3d.js`, `game_k33/js/garage3d.js`; dodatki izrisa `ph/m18/mon_m.js`, `ph/m25/solve25.json`, `ph/scr3/a/out7/{wind,below}_ris.png` (monitorja), `ph/m25/svc25.js` (SERVICE), `ph/m31/wash31.js` (sesalnik).
- Potrjene slike: `out_ph/final_m32/garaza_1080x2340_prehod_1_temna_podlaga.png` (13. 12.) in `out_ph/final_m33/garaza_{1080x2340,2160x4680}_predali_nagib_20_63.png` (14. 12.; osnova sporočila 34 in kode).
- Skripte: izris `ph/m33/run33.mjs` (→ `ph/m33/rend33.mjs` → `ph/open_km.mjs`; osnova `ph/m33/opt_ref.json`); kavelj `ph/m34/post34.js`; serije izrisov `ph/m34/q1.py`, `ph/m34/q2.py`; sestava `ph/m32/final32.py`, `ph/m34/comp34.py`; presaditev `ph/m34/final34.py`; zajem menijev `ph/m34/menu34.mjs`, `ph/m34/vozila34.mjs`; slike vozil `ph/m34/vozila34.py`; table `ph/m34/board34.py`; primerjava `ph/m33/diff.py`. Nastavitve vseh izrisov: `ph/m34/f/<ime>/opt.json`, `info.json`; zajemi menijev `ph/m34/menu/`, `ph/m34/vozila/` so brez slik (PNG ponovita `menu34.mjs` in `vozila34.mjs`).

## Izris in sestavljanje (v mapi `$W`)
- Izris, 4 posnetki 2160×4680 (`mon_j0..3.png`): `node ph/m28/rend28.mjs <mapa izrisa> "$(cat ph/m31/opt_f1.json)"`. Parametri `q` gredo v URL kopije igre (`zp=1` zaprti predali v dveh vrstah, `zh` višina vrste v korakih `PC.P`, `pcm` premik omare). Sesalnik po datotekah (`wash.ext`): opt_f1.json: a; opt_f2.json: b; opt_f3.json: c.
- **Od 13. 12. za potrjeno sliko uporabi `ph/m33/opt_ref.json` in pripeto uro**: `PH_CLOCK=2026-12-13T16:28:00Z node ph/m28/rend28.mjs <mapa izrisa> "$(cat ph/m33/opt_ref.json)"` (polni izris ~90 s; `ph/m33/opt_lo.json` = hitri poskus 1080×2340, en posnetek, ~30 s).
- Sestavljanje: `venv/bin/python -I ph/m32/final32.py <mapa izrisa> 1 _prehod_1_temna_podlaga <izhodna mapa>/` (poti glede na `$W`; različica 1 = temna podlaga; `REF` v vrstici 24 je od 13. 12. nastavljen na potrjeno sliko iz `out_ph/final_m32/`; obstaja samo 1080×2340). Primerjava dveh slik do piksla: `venv/bin/python -I ph/m33/diff.py <A> <B> [slika razlik]`.
- Table: `ph/m32/board32.py`, `ph/m33/board33.py`, `ph/m34/board34.py` (knjižnica `ph/scr3/board/boardlib.py`).

## Ukazi po vrsti (v `$W`; sporočilo 34 in novi sporočili 14. 12. zvečer)
Izris `hi` (2160×4680) traja ~90–100 s, `lo` ~30 s; izris gre v `ph/m33/f/<ime>/` (~48 MB), nastavitve so v `ph/m34/f/<ime>/opt.json`. Pomočnika (prilepi v lupino):
```sh
rp() { # rp <ime> <lo|hi>: ponovi izris iz ph/m34/f/<ime>/opt.json (titan: brez barve)
  node ph/m33/run33.mjs "$1" "$2" "$(python3 -I -c 'import json,sys;o=json.load(open(sys.argv[1]));o["q"].setdefault("color",None);print(json.dumps(o))' ph/m34/f/$1/opt.json)"
}
r() { # r <ime> <lo|hi> '<postArg>' ['<dodatni q>']; doda "ra":"0" (ravna vrsta), za zasukano osnovo ga ne uporabljaj
  node ph/m33/run33.mjs "$1" "$2" "{\"post\":\"@ph/m34/post34.js\",\"postArg\":$3,\"q\":{\"zt\":\"20.63\",\"ztc\":\"0,3.7943245660988767,8.109723736048965\",\"ra\":\"0\"$4}}"
}
```
1. Osnova (izris »prej« za presaditev): `node ph/m33/run33.mjs m33_zt20 hi '{"q":{"zt":"20.63","ztc":"0,3.7943245660988767,8.109723736048965"}}'` in `venv/bin/python -I ph/m32/final32.py ph/m33/f/m33_zt20 1 _prehod_1_temna_podlaga ph/m33/o/m33_zt20/`.
2. Regali in podlaga: `venv/bin/python -I ph/m34/q1.py a1,a1k,a1g,a2,a2k,a2g` in `venv/bin/python -I ph/m34/q2.py n,k,g m34_a1m '{"any":true}'`, nato:
```sh
for p in "a1 a1A 1A" "a2 a2A 2A" "a1m a1Bm 1B"; do set -- $p
  venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_$1/ _$2 ph/m34/o/$2/ bg=keep k=ph/m33/f/m34_${1}k/ g=ph/m33/f/m34_${1}g/ btn=0
  venv/bin/python -I ph/m34/final34.py ph/m34/o/$2 _$2 m34_$1 _regali_ravno_$3 out_ph/final_m34/
done
```
3. Izrisi za dotik, osvetlitev: `for n in m34_c_luci m34_c_lucik m34_c_sipa m34_c_sipak m34_c_sipa_tla m34_c_krilo m34_c_krilok m34_c_oglk m34_c_platk m34_h_vrata m34_h_luci m34_h_krilo m34_h_ogl m34_h_plat; do rp $n hi; done`.
4. Meniji (zajem strani garaže v `ph/m34/menu/<ime>_<lo|hi>/`):
```sh
for n in luci sipa krilo; do for s in lo hi; do node ph/m34/menu34.mjs $n $s "$(python3 -I -c 'import json,sys;print(json.dumps(json.load(open(sys.argv[1]))["post"]["click"]["menu"]))' ph/m34/f/m34_c_$n/info.json)"; done; done
for s in lo hi; do
  node ph/m34/menu34.mjs krilo_bot $s '{"el":"krilo","sel":[0,0],"tab":0,"key":null,"panel":true,"car":true}'
  node ph/m34/menu34.mjs luci_bot $s '{"el":"zarometi","sel":[0,0],"tab":0,"key":null,"panel":true,"car":true}'
  node ph/m34/menu34.mjs ogl_bot $s '{"el":"ogledala","sel":[0,0],"tab":0,"part":null,"car":true,"key":null,"panel":true}'
  node ph/m34/menu34.mjs plat_bot $s '{"el":"platisca","sel":[0,0],"tab":0,"part":null,"car":true,"key":null,"panel":true}'
done
```
5. Stanja po dotiku (→ `out_ph/final_m34/`):
```sh
for p in "luci luci lucik luci" "sipa sipa sipak sipa" "spojler krilo krilok krilo" "sipa_tla sipa_tla sipak sipa"; do set -- $p
  venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_c_$2/ _klik_$1 out_ph/final_m34/ bg=keep k=ph/m33/f/m34_a1k g=ph/m33/f/m34_a1g kk=ph/m33/f/m34_c_$3 btn=0 u=7.14,10.5,21.0 low=0 menu=ph/m34/menu/$4
done
```
6. Osvetlitev dela (→ `out_ph/final_m34/`):
```sh
for p in "vrata m34_h_vrata m34_c_sipak sipa" "luci m34_h_luci m34_c_lucik luci_bot" "krilo m34_h_krilo m34_c_krilok krilo_bot" "platisca m34_h_plat m34_c_platk plat_bot" "ogledala m34_h_ogl m34_c_oglk ogl_bot"; do set -- $p
  venv/bin/python -I ph/m34/comp34.py ph/m33/f/$2/ _osvetli_$1 out_ph/final_m34/ bg=keep k=ph/m33/f/m34_a1k/ g=ph/m33/f/m34_a1g/ kk=ph/m33/f/$3/ btn=0 u=7.14,10.5,21.0 low=0 menu=ph/m34/menu/$4
done
```
7. Gumb »Avti | Kamioni«:
```sh
for g in avti kamioni; do for s in lo hi; do node ph/m34/vozila34.mjs $g $s; done; done
rp m34_v_titan hi; rp m34_v_titank hi; rp m34_v_titang hi
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_v_titan/ _v_titan ph/m34/o/v_titan/ bg=keep k=ph/m33/f/m34_v_titank/ g=ph/m33/f/m34_v_titang/ btn=0 bar=ph/m34/vozila/bar_kamioni barref=ph/m34/vozila/bar_avti
venv/bin/python -I ph/m34/vozila34.py
```
7b. Kolibri, jeklena vrata (14. 12.; regali zasukani, brez `ra`; `post34.js`: `find`, `deli`, `only`, `cam`; `game_k33/js/garage3d.js`: `__dimDbg`, `__cam`):
```sh
for n in m34_kv m34_kvk m34_kk m34_kg; do rp $n hi; done
M='{"el":"vrata","sel":[0,0],"tab":0,"part":"doorR","car":true,"key":null,"panel":true}'
for s in lo hi; do CAR=kolibri node ph/m34/menu34.mjs sipa_k $s "$M"; done
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_kv/ _osvetli_vrata_kolibri out_ph/final_m34/ bg=keep k=ph/m33/f/m34_kk/ g=ph/m33/f/m34_kg/ kk=ph/m33/f/m34_kvk/ btn=0 u=7.14,10.5,21.0 low=0 menu=ph/m34/menu/sipa_k
```
`rp` = 2. vrstica `rp.sh`: `node ph/m33/run33.mjs <ime> <lo|hi> <opt.json iz ph/m34/f/<ime>/>`. Zasloni (148, 54, 400, 1.360) so iz potrjene slike, ne Kolibrijevi.

7c. Kolibri, spojler po dotiku, 3 možnosti (14. 12.; sveti samo spojler, tla zatemnjena, meni »Zadnje krilo« spodaj, izbran »Rob na pokrovu«; `post34.js`: `cam.toHl`, škatla `hl.box`):
```sh
for n in m34_sp1 m34_sp1k m34_sp2 m34_sp3; do rp $n hi; done
M='{"el":"krilo","sel":[0,0],"tab":0,"part":null,"car":true,"key":null,"panel":true}'
for s in lo hi; do CAR=kolibri node ph/m34/menu34.mjs krilo_k_bot $s "$M"; done
C='btn=0 low=0 menu=ph/m34/menu/krilo_k_bot'
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_sp1/ _klik_spojler_1 out_ph/final_m34/ bg=keep k=ph/m33/f/m34_kk/ g=ph/m33/f/m34_kg/ kk=ph/m33/f/m34_sp1k/ u=7.14,10.5,21.0 $C
for N in 2 3; do venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_sp$N/ _klik_spojler_$N out_ph/final_m34/ bg=none $C; done
venv/bin/python -I ph/m34/board_sp.py
```
- 1 = kamera ostane; 2 = `"cam":{"toHl":true,"yaw":-0.35,"pitch":0.3,"dist":3.3,"dy":-0.2,"dx":0.3}` (blizu, od zadaj in s strani); 3 = `"cam":{"toHl":true,"yaw":-1.15,"pitch":0.34,"dist":4.6,"dx":1.0,"dy":-0.3}` (za avtom). `toHl`: kamera gleda v središče osvetljenega dela (`hlC` v `info.json`). Izrisa `m34_sp2k`, `m34_sp3k` obstajata, a se ne uporabljata.
- Pri 2 in 3 je `bg=none`: `comp34.py` vzame črto regalov in masko iz para K/G nepremaknjenega pogleda (`m34_kk`, `m34_kg`), ki pri premaknjeni kameri ne velja; enobarvne podlage tam ni (v igri bi jo bilo treba narisati v 3D).
- **Ravna črta** (uporabnik ob sliki 2: »Naj bo tukaj ravna crta«): strešni spojler je ploskev (70 trikotnikov) tik nad ukrivljeno streho, ki jo ponekod prebode, zato je meja maske sledila nepravilnemu preseku; ni bil z-fighting (sam `bias` ni pomagal). Popravek: maski so dodane zunanje ploskve telesa (`body`, `hood`, `trunk`) v škatli spojlerja, odrezane z ravninami škatle (60 trikotnikov; `"hl":{"box":false}` izklopi). **Za kodo igre**: maska osvetlitve v `garage3d.js` (`DIM_L`) bo pri spojlerju enako zobčasta, če ne doda istega.

7d. Kolibri, luči, ogledala in platišča po dotiku (14. 12.; sveti samo del, tla zatemnjena, meni spodaj; `post34.js`: `find` ali `menu`, `deli`, `hl`, `only`, `floorDim`):
```sh
for n in m34_kz2 m34_kz2k m34_ko m34_kok m34_kp m34_kpk; do rp $n hi; done
for s in lo hi; do
 CAR=kolibri node ph/m34/menu34.mjs luci_k_bot $s '{"el":"zarometi","sel":[1,0],"tab":1,"part":null,"car":true,"key":null,"panel":true}'
 CAR=kolibri node ph/m34/menu34.mjs ogl_k_bot $s '{"el":"ogledala","sel":[0,1],"tab":0,"part":null,"car":true,"key":null,"panel":true}'
 CAR=kolibri node ph/m34/menu34.mjs plat_k_bot $s '{"el":"platisca","sel":[0,0],"tab":0,"part":null,"car":true,"key":null,"panel":true}'
done
for p in "kz2 luci_k_bot luci" "ko ogl_k_bot ogledala" "kp plat_k_bot platisca"; do set -- $p
 venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_$1/ _osvetli_$3_kolibri out_ph/final_m34/ bg=keep k=ph/m33/f/m34_kk/ g=ph/m33/f/m34_kg/ kk=ph/m33/f/m34_$1k/ btn=0 u=7.14,10.5,21.0 low=0 menu=ph/m34/menu/$2
done
```
- Ogledala (`find: ogledala`, 8 zadetkov) in platišča (`find: platisca`, `hl: {wheels: rim}`, 41 zadetkov) sta pravi dotik. **Žarometi**: iz tega pogleda `Garage3D.pick` na Kolibriju žarometov ne zadene (mreža dotikov vidi krilo, telo, vrata, ogledala, pokrov, aero, kolo in platišča), zato `m34_kz2` meni odpre neposredno (`menu` namesto `find`; zatemnitev vklopi `drawMenu` prek `G.mark`). Razlika za kodo igre: dotik žarometov na Kolibriju.
- Predogled luči (`deli: {zarometi: 5}`): v garaži luči ne svetijo, zato je razlika med možnostmi vidna samo po obliki (prižgane: korak 7e).

7e. Kolibri, luči prižgane in ugasnjene (odločitev 10; kamera spredaj; `post34.js`: `lamps` = [žarometi, zadnje luči], kot `lamps(cv, head, tail)` v igri):
```sh
for n in m34_kz3 m34_kz4; do rp $n hi; done
for p in "kz3 prizgane" "kz4 ugasnjene"; do set -- $p
 venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_$1/ _osvetli_luci_kolibri_$2 out_ph/final_m34/ bg=none btn=0 low=0 menu=ph/m34/menu/luci_k_bot
done
```
- `m34_kz3` = `m34_kz2` + `cam` (yaw 0,75, pitch 0,22, dist 3,9, dx −0,9, dy −0,15) + `lamps: [1, 0.35]` (kot `idleOn`); `m34_kz4` enako z `lamps: [0, 0]`. S premaknjeno kamero ni podlage A (kot `klik_spojler_2`, `_3`).
- Meni žarometov je odprt na obeh slikah; ali drugi dotik zapre tudi meni, ni odločeno.

7g. Kolibri, samo desna luč (uporabnik 15. 12.: »s klikom na desno luč se prižge/ugasne samo desna luč«; `post34.js`: `lamps: [[levi, desni], zadnje]`, `cv.head[1]` = `headR` kot v igri, `sd > 0`; `hl: {ranges: ['headR']}` osvetli samo desni žaromet):
```sh
for n in m34_kz5 m34_kz6; do rp $n hi; done
for p in "kz5 desna_prizgana" "kz6 desna_ugasnjena"; do set -- $p
 venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_$1/ _osvetli_luci_kolibri_$2 out_ph/final_m34/ bg=none btn=0 low=0 menu=ph/m34/menu/luci_k_bot
done
```
- `m34_kz5` = `m34_kz3` s `hl: {ranges: ['headR']}`, stalno kamero kz3 (yaw 0,75, pitch 0,22, dist 3,9, tx 1,189, ty 0,576, tz 1,337; brez `toHl`) in `lamps: [[0, 1], 0]` (levi ugasnjen, desni prižgan); `m34_kz6` enako z `lamps: [[0, 0], 0]` (desni spet ugasnjen).
- Žaromet sveti ves (uporabnik 15. 12.: »da ne gori samo polovico luči«): sij (`cv.head`, ploščica 4 cm pred sredino luči) je pod tem kotom zunanjo polovico skril konec luči in karoserija, zato je svetila samo notranja polovica. `post34.js`: `glowNear` (privzeto 0,25 m) premakne sij proti kameri, `glowS` (privzeto 1) ohrani velikost na zaslonu; v maski zatemnitve sij ne riše nič (prej je kot ravna ploskev odkril svetel pravokotnik tal). `m34_kz5` in `m34_kz3` (7e) sta izrisani znova: svetijo vseh 5 LED, povprečje luči (hi) 106 → 144. Pred in po: `out_ph/prev/m34_luc_prej_potem.png`. V igri (uporabnik 15. 12.: »Popravi tudi igro«; f9f1870, #1766): `glowNear()` v `js/garage3d.js` naredi isto pred vsakim izrisom in po njem vrne mesto in velikost (`lit()` animira velikost); izris `m34_kz5` iz igre s popravkom (`post34` z `glowNear: 0`) je pikselsko enak maketi, brez popravka se razlikuje samo na luči (`out_ph/prev/m34_luc_igra_prej_potem.png`: zgoraj brez, spodaj s popravkom).
- Popravki po posnetkih s telefona (uporabnik 15. 12.; Samsung Internet, predogled #1766, gradnja 211c9be0): (1) gumb »Avti | Kamioni« je bil v vsiljenem temnem načinu ves svetel in nečitljiv, ker je `all: unset` gumbu vzel `position: relative` in `isolation` zaščite iz `js/sence.js`: 008c46f; (2) po dotiku avta je okoli njega ostal svetel pravokotnik tal (senca `v.blob`, krpe pod gumami in sij na tleh so bili v maski tančice; napaka že na `main`): a6c8036, ploskve tal imajo `userData.floor` in ostanejo zatemnjene (`out_ph/prev/tel_tla_prej_potem.png`); (3) meni Platišča je pri dotiku avta ostal na vrhu in na telefonu prekril avto (izbrano platišče »Jeklena, široka« ni na regalu, zato ni bilo škatle; napaka že na `main`): d6c3d3e, pri dotiku avta se meri avto (`Garage3D.box('car')`) in meni gre na dno, predal slike ne spušča, meni Barva ostane po starem zaradi napisa nad barvnim krogom (`out_ph/prev/tel_platisca_prej_potem.png`, 411×753: levo prej, desno potem); (4) imena, cene, naslov in izbrani zavihek so nevidni, ker Samsung prebarva tudi črke iz `text-shadow` (`js/sence.js` na `main`): posnetek `temni-nacin.html` s telefona (15. 12.) pokaže, da Samsung prebarva tudi črke v inline SVG, canvas pa ostane točen; b6127cf in db7a6e4: `js/sence.js` temno besedilo (svetlost < 160) nariše v lasten `canvas[data-sdtx]` na mestu besedila, črke v strani so prozorne (`[data-sdt]`); lokalno (Chromium) garaža 4 besedila ob nalaganju in 25 v meniju turba, `temni-nacin.html` 2, `index.html` 1, brez premikov in napak; `darktip` preveri risanje. Stamp OK, test:related 8/8, darktip 20/20, hud 21/21, garaža v brskalniku 113/113; pushano v #1766 (d6c3d3e, b6127cf in db7a6e4), predogled še brez teh popravkov (»Stran« po uporabnikovem »ok«).

7f. Kolibri, gume 15 cm navzven, vse 4 osvetljene, z menijem gum (odločitev 10 s popravkom 15. 12.; kamera spredaj; `post34.js`: `wheelsOut` premakne `obj` vsakega kolesa za `sd * 0,15` m, senca stika `cv.contact` gre s kolesi; `litK` nad masko gum nariše isto geometrijo z mešanjem `dst * (1 + litK)`, brez pisanja globine):
```sh
for s in lo hi; do CAR=kolibri node ph/m34/menu34.mjs gume_k_bot $s '{"el":"gume","sel":[0,2],"tab":0,"part":null,"car":true,"key":null,"panel":true}'; done
rp m34_kgw hi; rp m34_kgw0 lo
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_kgw/ _osvetli_gume_kolibri out_ph/final_m34/ bg=none btn=0 low=0 menu=ph/m34/menu/gume_k_bot
```
- `m34_kgw`: meni gum kot ob dotiku kolesa v igri (izbrane nameščene »Potovalne«, [0, 2]), `hl: {wheels: tyre}`, `floorDim`, `only`, `wheelsOut: 0.15`, `litK: 0.75`, `cam` (toHl, yaw 1,5708 = naravnost spredaj, pitch 0,55, dist 5,8). Vsa 4 kolesa premaknjena za 0,150 m (`info.json`, `post.click.wheelsOut`). V igri animacija, slika kaže končno lego. Brez podlage A (premaknjena kamera, kot 7e).
- Svetlost gum (lo, ista kamera): brez `litK` 52, `litK` 0,5 → 80, 1 → 109, 2 → 154 (bele, zavrnjeno); zatemnjena karoserija R 90. Pogled yaw 1,35 skrije desni gumi, pitch 1,0 zakrijejo nosilci stropa.
- `m34_kgw0` = isti pogled brez premika (`wheelsOut: 0`); par prej/potem: `out_ph/prev/m34_gume_prej_potem.png` (izreza `mon.png` lo). Stari 30 cm: `m34_kgv`, `m34_kgv0` (ne velja).

8. Table: `venv/bin/python -I ph/m34/board34.py` → `out_ph/prev/m34_{regali,podlaga,gumba,klik}.png`.

Mape `ph/m34/f/m34_a1n*`, `m34_a3*` in `*_lo` so opuščeni poskusi; ne ponavljaj jih.

## Končne slike po možnostih
Vse v `out_ph/final_m34/` kot `garaza_1080x2340_<oznaka>.png` in `garaza_2160x4680_<oznaka>.png`, s `check_<oznaka>.json` (pri regalih še `spremembe_<oznaka>.png`):
- Regali 1 / 2 (s podlago A): `regali_ravno_1A` / `regali_ravno_2A`; ne veljata (odločitev 7). Zasukani + A: `regali_zasukani_A` (naloga 2, še ni narejena).
- Podlaga A / B (z regali 1): `regali_ravno_1A` / `regali_ravno_1B`; 2B ni narejena (ukaz spodaj).
- Po dotiku: `klik_luci`, `klik_sipa`, `klik_spojler`; Kolibri, spojler (3 možnosti, korak 7c): `klik_spojler_1`, `klik_spojler_2`, `klik_spojler_3`; s temnimi tlemi (vprašanje umaknjeno, odločitev 8): `klik_sipa_tla`.
- Osvetlitev dela: `osvetli_vrata`, `osvetli_luci`, `osvetli_krilo`, `osvetli_platisca`, `osvetli_ogledala`. Kolibri (zasukani regali, podlaga A; korak 7b, 7d): `osvetli_vrata_kolibri`, `osvetli_luci_kolibri`, `osvetli_ogledala_kolibri`, `osvetli_platisca_kolibri`; krilo = `klik_spojler_1` do `_3` (korak 7c); luči od spredaj `osvetli_luci_kolibri_prizgane`, `_ugasnjene` (korak 7e); gume 15 cm navzven, vse 4 osvetljene, `osvetli_gume_kolibri` (korak 7f); samo desna luč `osvetli_luci_kolibri_desna_prizgana`, `_desna_ugasnjena` (korak 7g).
- Avti | Kamioni: `vozila_avti`, `vozila_kamioni` (še s 4 vozili pri »Kamioni«; po odločitvi 12 ju nova seja izriše znova, naloga 6).
- Table: `out_ph/prev/m34_regali.png`, `m34_podlaga.png`, `m34_gumba.png`, `m34_klik.png`.

Ravne osnove (ne veljajo več, odločitev 7): 1A, 2A in 1B so narejene; za 2B (sestavljeno iz nastavitev 2A in 1B, ni preizkušeno):
```sh
r m34_a2m hi '{"wall":{"back":{}},"nowing":{"any":true}}' ',"rs":"0.94"'
r m34_a2mk hi '{"wall":{"back":{}},"nowing":{"any":true},"bg":"k","keep":[53,21,20]}' ',"rs":"0.94"'
r m34_a2mg hi '{"wall":{"back":{}},"nowing":{"any":true},"bg":"g","keep":[53,21,20]}' ',"rs":"0.94"'
venv/bin/python -I ph/m34/comp34.py ph/m33/f/m34_a2m/ _a2Bm ph/m34/o/a2Bm/ bg=keep k=ph/m33/f/m34_a2mk/ g=ph/m33/f/m34_a2mg/ btn=0
venv/bin/python -I ph/m34/final34.py ph/m34/o/a2Bm _a2Bm m34_a2m _regali_ravno_2B out_ph/final_m34/
```
Dotik, osvetlitev in vozila so narejeni na osnovi 1A (ravna vrsta, niša). **Izbrana osnova je zdaj zasukani regali + A (odločitev 7)**: v `ph/m34/f/<ime>/opt.json` izrisov iz korakov 3 in 7 odstrani `"ra":"0"` iz `q` in `"wall"` iz `postArg` ter jih ponovi z `rp`; v korakih 5 in 6 uporabi `k=ph/m33/f/m34_zk g=ph/m33/f/m34_zg` (naloga 2); v `ph/m34/vozila34.py` (vrstici 23–24) zamenjaj `regali_ravno_1A` z `regali_zasukani_A` in `a1A` z `zA`. Za drugo ravno osnovo v `ph/m34/f/<ime>/opt.json` izrisov iz korakov 3 in 7 dodaj `"rs":"0.94"` v `q` (2) oziroma `"nowing":{"any":true}` v `postArg` (B) in jih ponovi z `rp`; v korakih 5 in 6 uporabi `k=` / `g=` izbrane osnove (npr. `m34_a2mk`, `m34_a2mg`); v `ph/m34/vozila34.py` (vrstici 23–24) zamenjaj `regali_ravno_1A` in `a1A` z izbrano osnovo.

Velikih vmesnih renderjev, ki jih ukaz iz README ponovi, ne commitaj. Končne slike, table in skripte commitaj.

## Prevzem 13. 12. (jure.kopac26): kaj je manjkalo in kaj je popravljeno
- **Pomočnika `ph/open_km.mjs` in `ph/scout.js` v predaji ni bilo**; napisana sta na novo (`openPh`, `twoFrames`, `window.__scout.freeze/hideShelf/...`). `Garage3D` je `const` na vrhu skripte in **ni** lastnost `window`: v `page.evaluate` uporabi golo ime `Garage3D` (`Garage3D._dbg`, `.scene`, `.camera`, `.frame(dt)`, `.resize`, `.fitShift`).
- **Avto**: v `opt.q` morata biti `"car": "ris", "color": "1c5fd6"` (brez tega je v izrisu privzeti avto); to je že v `ph/m33/opt_ref.json`.
- **Pisava**: napisi na zaprtih predalih in »CAR WASH« so v pisavi iz mape `fonts/` igre (poševna 800). V oblaku te pisave ni v sistemu in stran garaže je ne naloži, zato jo `open_km.mjs` po zagonu strani registrira sam (`PH_ROBOTO=0` to izklopi; `PH_DEBUG=1` izpiše preverjanje, pravilna širina napisa HEADLAMPS je 647,83).
- **Stenska ura**: `garage3d.js` (~1448) ob zagonu nariše uro z `new Date()`; vidi se samo kot rahel odsev na vrtljivi plošči (1× vrstice ~1122–1142, stolpci ~642–670) in v odsevni kocki. Zato `open_km.mjs` pozna `PH_CLOCK=<ISO ali ms>` (ura v brskalniku je UTC). Ura izvirnega izrisa ni znana, zato ostane razlika 20 pikslov, največ 2 stopnji (`ph/m33/precheck/`: `check_*.json`, `diff_x8.png`, `odsev_ure_x16.png`); vse drugo (napisi, omara, glava, spodnja vrstica) je enako do piksla. Dva izrisa s pripeto uro sta enaka do piksla.
- **Končna slika 1080×2340 se zato sestavi s presaditvijo**: izris »prej« (nespremenjena kopija) in »potem« (spremenjena kopija) z isto pripeto uro; kjer sta enaka, se vzame piksel potrjene slike, drugje piksel »potem«. Tako ostane vse, česar sprememba ne zadene, enako potrjeni sliki do piksla. Slika 2160×4680 je izhod `final32.py` za izris »potem« (shranjene primerjalne slike 2160×4680 ni).
- Okolje: Chromium z `--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`; 384×832 CSS, `dsf` 5,625 (2160×4680) ali 2,8125; polni izris ~90 s, `final32.py` ~30 s.

## Sporočilo 33: ugotovitev in načrt
- V `game_k28/js/garage3d.js` je omara v okvirju F: `PC` (vrstica ~3906; kamera `PC.cam`, smer `PC.fw`), `MFC` (~3913), `pcDepth`, `pcX`, `pcSx` (~3919). Predale v dveh vrstah gradi blok ZP28 (~4170–4275; vstavil ga je `ph/m28/patch28.py`): `front()` gradi **navpične** sprednje strani pri z = zr(x) + p (po loku omare), na njih ročaj, okvir, steklo s piktogramom in napis. Kamera gleda nanje od zgoraj, zato so videti obrnjeni navzdol; spodnji gumbi so ravni in obrnjeni naravnost proti gledalcu.
- Načrt: nova kopija `game_k33`; nov parameter (npr. `zt`) nagne vsako vrsto (sprednjo stran z vsem, kar je na njej) nazaj okoli vodoravne osi vrste, da normala kaže proti `PC.cam`. Lok in stolpce obdrži; prilagodi še izbirne škatle (~4289: `G.xF`, `G.tF`, `G.bF`, `G.zf`) in smer odpiranja (~7119).
- Preverjanje: izvirni piksli točni; velikosti; ICC; spremembe samo v pasu omare; nič novih pikslov ≥ 250; tabla prej/potem z 2–3 možnostmi in enim »ok«.

## Sporočili 33 in 34: orodja in ugotovitve (13. 12. zvečer)
- **Kopija `game_k33`** = `game_k28` + `ph/m33/patch33.py` (spremeni samo `js/garage3d.js`; v tej mapi je shranjena samo ta datoteka). Brez novih parametrov je izris enak `game_k28` do piksla (preverjeno). Novi parametri URL: `zt=<stopinje>[,<stopinje>]` nagib vsake vrste zaprtih predalov nazaj okoli njenega spodnjega sprednjega roba; `ztc=0,3.7943245660988767,8.109723736048965` kamera v okvirju omare (vedno dodaj); `ra=<stopinje>[,<stopinje>]` zasuk krajnih regalov glede na soseda (`0` = ena ravna vrsta; zdaj je 25,8°).
- **Izris**: `node ph/m33/run33.mjs <ime> <lo|hi> '<json>'` (v `$W`; osnova `ph/m33/opt_ref.json`; `lo` = 1080×2340, en posnetek, ~30 s; `hi` = 2160×4680, štirje posnetki, ~90 s; ura pripeta; izhod `ph/m33/f/<ime>/`). `ph/m33/rend33.mjs` pozna še `post` (kavelj po postavitvi prizora, npr. `"post":"@ph/m33/post33.js","postArg":{...}`) in `probe`.
- **Nagib (sporočilo 33)**: pri 20,63° (toliko kamera gleda navzdol) je sprednja stran vrste natanko pravokotna na pogled, kot spodnji gumbi; zgornji rob ostane na isti vidni črti, vsebina sprednje strani se raztegne po ploskvi, ročaj in zgornji trak sta toga. Možnosti za tablo: 12°, **20,63° (privzeta)**, 30°. Sprememba zadene samo pas omare, vrstice 1599–1909 (1×; izmerjeno na polnih izrisih).
- **Regali zadaj (sporočilo 34)**: pet regalov, srednja dva gledata naravnost, krajni so zasukani za 25,8° (regal 0 levo, 3 in 4 desno). Možnosti: **1 = ena ravna vrsta v sedanji velikosti** (`"q":{"ra":"0"}`, privzeta; krajna regala sta odrezana z robom slike), 2 = ravna vrsta, pomanjšana, da se vidi vseh pet (`"q":{"ra":"0","rs":"0.94"}`; spremeni tudi srednja regala), 3 = pol manjši zasuk (`"q":{"ra":"12.9"}`). Sprememba zadene samo vrstice ≤ 1548.
- **Zadnja stena seka ravno vrsto**: stena je pri z = −4,988, hrbet skrajno desnega regala v ravni vrsti seže do z ≈ −5,43, zato bi stena prekrila njegov hrbet. V maketi to reši kavelj `post33.js` (`"postArg":{"wall":{"back":{}}}`): materiali stene dobijo rezalne ravnine (niša) in temno dno niše. **V igri bi ravna vrsta pod tem kotom potrebovala zadnjo steno na desni ~0,45 m bolj zadaj ali premaknjeno vrsto.**
- **Gumba »Primerjaj« in zvok** sta v sliki dodana z maskama `ph/btn/r1` in `ph/btn/r2` (korak `over(o[BTN1:BTN1+180], Kb, Ab)` v `final32.py`); izbris = ta korak izpustiti, pod njima je izris.
- **»Nad omaro naj bo enobarvno kot pod omaro«**: branje I (privzeto; podpira ga priloženi izrez): prostor nad zadnjimi regali, za gumbi v glavi (strop, nosilci, stena), dobi enobarvno temno podlago kot potrjena podlaga pod omarico. Branje II: vrh sprednje omarice s predali. Izvedba branja I: dva dodatna izrisa, v katerih imajo ploskve ozadja (stene, strop, nosilci, nebo, zunanjost) enobarven neosvetljen material, črn in siv; iz razlike nastane maska ozadja, ospredje (regali, krila na njih, steber dvigala) ostane.
- **Stanja po kliku**: dotik gre v `__garage.onTap(x, y)` (CSS piksli platna 384×832 = piksli slike / 2,8125) → `Garage3D.pick`. Luči → meni `zarometi` ali `zadnje_luci`; stranska šipa nima svojega elementa, zadetek so vrata (`car:door`, del `doorR`, meni `vrata`, vrata se odprejo); spojler → meni `krilo`, oznake na krilih na regalu. **Avto v sliki ni kupljen** (glava »NAJPREJ KUPI ALI NAJEMI AVTO«, gumb »Kupi«), zato igra ob dotiku pokaže samo obvestilo »Najprej kupi avto.«; meniji delov obstajajo samo za kupljen avto. Odločitev 14. 12.: prikaz kot za kupljen avto (glej »Na kratko«).
- Prizor (otroci `Garage3D.scene`): 5 tla, 6 zadnja stena (k3 obloga, k5 podrobnosti), 7–9 druge stene, 10 in 11 zgornji in spodnji del vseh sten, 12 strop, 13 nosilci in luči, 20 avto, 21 steber dvigala, 40 omarica, 41 predali, 44 napisi predalov, 53 regali s krili, 68 nebo, 69–73 zunanjost.

## Sporočilo 33: tabla in izhodi (14. 12. po polnoči)
- **Izrisi** (v `$W`, pripeta ura, vsak ~100 s): `node ph/m33/run33.mjs m33_prej hi` (nespremenjena kopija) in `node ph/m33/run33.mjs m33_zt20 hi '{"q":{"zt":"20.63","ztc":"0,3.7943245660988767,8.109723736048965"}}'`; enako `m33_zt12` (`"zt":"12"`) in `m33_zt30` (`"zt":"30"`), `ztc` isti. Brez `ra` in brez `post33.js`: regali in stena niso spremenjeni. Surovi izrisi (`ph/m33/f/`) niso shranjeni v repozitoriju.
- **Sestavljanje**: `venv/bin/python -I ph/m33/final33.py <izris »potem«> <oznaka>` (npr. `m33_zt20 _predali_nagib_20_63`; izris »prej« je privzeto `m33_prej`; vmesne slike `final32.py` gredo v `ph/m33/o/<ime>/`). Presaditev po pravilu iz »Prevzem 13. 12.«, omejena na pas omare (vrstice 1599–1909 pri 1×): zunaj pasu se sestavljeni sliki »prej« in »potem« razlikujeta samo za valovanje koraka JPEG (do 2 ravni), tam ostane piksel potrjene slike. `final33.py` in `board33.py` pot `$W` izpeljeta iz svoje lege (brez vpisane poti).
- **Izhodi** `out_ph/final_m33/`, oznake `_predali_nagib_20_63`, `_predali_nagib_12`, `_predali_nagib_30`: `garaza_1080x2340<oznaka>.png`, `garaza_2160x4680<oznaka>.png`, `spremembe<oznaka>.png` (kje se slika 1080×2340 razlikuje od potrjene) in `check<oznaka>.json`.
- **Tabla**: `venv/bin/python -I ph/m33/board33.py` → `out_ph/prev/m33_predali_nagib.png` (1516×7819; prej in tri različice, povečava levega konca omarice, cele slike, karte sprememb, tabela preverjanj). Potrebuje še `ph/m33/o/m33_prej/garaza_2160x4680_prehod_1_temna_podlaga.png` (ni v repozitoriju; nastane s `final32.py` iz izrisa `m33_prej`, naredi ga tudi `final33.py`).
- **Preverjanja** (1 = 20,63° / 2 = 12° / 3 = 30°). Izpolnjeno pri vseh treh: izvirni piksli posnetka točni (487.402 pri 1×); velikosti; ICC; spremembe samo v pasu omare pri 1× (proti potrjeni sliki; zunaj pasu 0 pikslov) in pri 2× (proti izrisu »prej«, vrstice 3198–3819; potrjene slike 2160×4680 ni); nič novih pikslov ≥ 250 pri 2×. **Ni izpolnjeno do konca**: nič novih pikslov ≥ 250 pri 1× (v pasu omare jih je na potrjeni sliki 81, zdaj 88 / 337 / 72: sličica zadnje luči 57 / 58 / 72, svetli rob nad spodnjo vrsto 31 / 278 / 0, ročaj 0 / 1 / 0); ponovljena potrjena slika enaka shranjeni do piksla (20 pikslov, do 2 ravni, v odsevu stenske ure; končna slika jih vzame iz potrjene).
- **Kaj se v pasu omare spremeni poleg nagiba** (na tabli označeno v kartici »Povečano«): sprednje strani so svetlejše modre; obe vrsti se na levem in desnem koncu omarice končata prej (spodnja bolj), zato se vidi več temne stranice omare in med vrstama stopnička; svetli rob med vrstama je tanjši, pri 12° zelo svetel in meče rahel sij na srednji steber (pri 2×: 3148 pikslov, do 9 ravni; pri 20,63° 86 pikslov, do 1 ravni; pri 30° nič). Zlati rob omarice pri 2×: enak pri 20,63° in 30°, pri 12° 9 pikslov do 10 ravni. Zunaj pasu omare se ne spremeni nič (regali, stena, avto, glava, spodnji gumbi).
- **Izbira 14. 12.**: uporabnik je na tabli izbral 1 (20,63°).

## Sporočilo 34: izrisi, sestave in izhodi (14. 12.)
- **Izrisi** (v `$W`, `hi`, pripeta ura, po dva hkrati): `venv/bin/python -I ph/m34/q1.py a1,a1k,a1g,a2,a2k,a2g`. Vsi imajo `zt=20.63`, `ztc` kot `m33_zt20` in kavelj `ph/m34/post34.js` z nišo v zadnji steni (`"wall":{"back":{}}`); `a1` = `ra=0`, `a2` = `ra=0`, `rs=0.94`; pripona `k` / `g` = ozadje (stene, strop, nosilci, nebo, zunanjost) enobarvno črno / sivo, ospredje (regali s krili, steber dvigala; `keep` 53, 21, 20) ostane. Različica B: `venv/bin/python -I ph/m34/q2.py n,k,g m34_a1m '{"any":true}'` (kot `a1`, na zgornji polici izpade vsaka ploskev, ki sega nad polico: krila z oznakami in njihova stojala; `m34_a1n` s starim merilom je opuščen, ker so stojala ostala). Nastavitve vseh izrisov: `ph/m34/f/<ime>/opt.json`, `info.json`; surovi izrisi niso shranjeni (~48 MB na izris).
- **Sestavljanje**: `venv/bin/python -I ph/m34/comp34.py ph/m33/f/<izris> <oznaka> <mapa>/ bg=keep k=ph/m33/f/<izris>k g=ph/m33/f/<izris>g btn=0` = `final32.py` z enobarvno podlago (barva potrjene podlage pod omarico, 17, 25, 50) nad zgornjo črto regalov in brez koraka gumbov → `<mapa>/` (uporabljeno `ph/m34/o/a1A/`, `ph/m34/o/a2A/`, `ph/m34/o/a1Bm/`). Presaditev na potrjeno sliko: `venv/bin/python -I ph/m34/final34.py <mapa sestave> <oznaka sestave> <izris> <oznaka> out_ph/final_m34/`; vzame samo vrstice 0–1199 (1×) oziroma 0–2399 (2×), spodaj ostane potrjena slika (tam izris spremeni samo odsev regalov v avtu in na tleh).
- **Izhodi** `out_ph/final_m34/`: `_regali_ravno_1A` (privzeto: ena ravna vrsta v sedanji velikosti, krila ostanejo), `_regali_ravno_2A` (vrsta pomanjšana, vidita se njena konca), `_regali_ravno_1B` (kot 1A, brez kril z oznakami); vsak `garaza_1080x2340…`, `garaza_2160x4680…`, `spremembe…` in `check….json`.
- **Preverjanja** (1A / 2A / 1B): izvirni piksli posnetka točni; velikosti; ICC; potrjena 2160×4680 = sestava »prej« do piksla; spremembe samo v pasu in vse pojasnjene (izris, podlaga, gumba z bloki JPEG 16×16). Izpuščeno pod pasom (odsevi): 5146 / 26350 / 5146 pikslov, do 23 / 52 / 23 ravni (nad 8 ravni 217 / 5242 / 217). Ni izpolnjeno: nič novih pikslov ≥ 250 pri 1× (13 posamičnih pik, skupina do 5 pikslov; pri 2× nobena, torej prenihaj JPEG); pri 2× nič novih.
- **Ni omenjeno, a se spremeni** (označeno na tablah): niša v zadnji steni (v igri bi morala biti stena ~0,45 m bolj zadaj); pri 2 se vidita konca vrste (levo temna stena z orodjem in okvirjem z opozorilnimi črtami, desno siva stena); pri B izginejo krila z oznakami na zgornji polici. Možnost 3 (`ra=12.9`, pol manjši zasuk) ni ravna, zato je ni na tabli.

## Pravila
Brez logotipov, znamk, podjetij in imen oseb; generične barve. Kodo igre (prenos potrjenega dela) dela nova seja (odločitev 14. 12., točka 3); ta veja ostane samo slika.
