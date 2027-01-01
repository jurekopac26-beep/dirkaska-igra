# Ghoufi, Alžirija: raziskava kraja (dodelava, 28. 11. 2026)

[← Ghoufi](ghoufi.md) · proga `ghoufi` · dodelava po `docs/dodelava-prog.md` (ocena vrzeli 4). Obcestje (skalni rob, police, grmi, zidovi, steza do razgledišča) je v odprtem PR #1078 (partyslo, `js/world-ghoufi-obcestje.js`), zato ga ta dodelava ne spreminja. *(26. 12. 2026: #1078 je zaprt brez združitve; obcestje je zdaj v `js/world-ghoufi.js`, glej zadnje poglavje.)*

## Lega in višina
- Gorovje Aurès, pokrajina Batna, Alžirija; kanjon reke Oued Labiod (OSM pot 335697911: `name:fr` Ighzer Amellal, `alt_name` Oued Labiod), dolg 3–4 km [1][2].
- Proga po cesti `Route Touristique` (OSM pot 308263161, `highway=unclassified`), ki se navezuje na državno cesto RN 31 (OSM pot 1130842164) [3].
- Višina proge 724–741 m (Copernicus DEM GLO-30); kanjon v igri 70–80 m globok (DEM ga zgladi; javni opisi navajajo do ~200 m od roba do dna [5]).

## Podnebje, rastje, tla
- Polsuho; najbolj vodnato spomladi (marec–maj), ko reko polnita dež in taljenje snega [4][6].
- Dno kanjona: ozek pas dateljnovih palm in vrtov (OSM poti 520836757 in 520836760, `landuse=orchard`, `trees=date_palms`) [3][5]; nad njim gola okrasta skala z redkim grmičevjem (ESA WorldCover).
- Kamnina: plastovite, skoraj navpične stene apnenca in mehkega peščenjaka, ki se ga da klesati [2][4].

## Gradnja
- Stara berberska vas na steni kanjona, stara okoli 400 let, naseljena do 70. let 20. stoletja; hiše iz lokalnega kamna in zemlje, deloma izkoriščajo naravne votline; višje na steni pod robom preidejo v vklesana (trogloditska) bivališča [1][2][5][7].
- Razgledišče `Balcon de ghoufi` (OSM vozlišče 3135560243, `tourism=viewpoint`) [3]. Območje je na UNESCO-vem poskusnem seznamu (»Les systèmes oasiens des gorges du Rhoufi et d'Oued Labiod«) [8].

## Zanimivosti do 60 m (metri od starta, `names[]`)
Samo predmeti, ki jih OSM označi do 60 m od proge (5).
| m | Ime | Vir | Odmik |
|---|---|---|---|
| 15 | Route Touristique | OSM 308263161 | cesta |
| 105 | Palmov gaj oaze | OSM 520836757 | 58 m |
| 150 | Oued Labiod | OSM 335697911 | 22 m (najbližje) |
| 260 | Balcon de Ghoufi | OSM 3135560243 | 20 m |
| 470 | Rob kanjona | OSM 1130863921 (`natural=cliff`) | 41 m |

Za startom je suha struga `Chaabat Adras N'Teslitn` (OSM 1130916934), 58 m od ceste, a pred startno črto; ni med zanimivostmi.

## Kaj je dodano
- `js/tracks/ghoufi.js`: 5 zanimivosti z vrsticami komentatorja, `fly` (prelet).
- `js/world-ghoufi.js`: vklesana bivališča pod robom (temna odprtina, kamnit preklad, ponekod zidano čelo) na 260–385 m. Po virih [1][2][5][7] je samo to, da vas in vklesana bivališča na steni so; **privzeto** (brez vira): velikost, število in lega vsakega, zato niso med zanimivostmi.
- Ne dodano (ni virov): živali (`zivali`) — javni viri o paši ob tej cesti niso najdeni; komentator za uvod ostaja splošen.

## Pregled videza (30. 11. 2026)
- Po virih [1][4][5] je rob gola oker skala z redkim grmičevjem: listnata drevesa ob cesti odstranjena (`trees` 0), palme ostanejo na dnu.
- Plasti apnenca in peščenjaka [1]: skalne police (`strata`) so bile domneva; 23. 12. 2026 odstranjene, ostaneta pečini iz OSM.
- Polsuha reka [4][6]: voda barve mulja; čistejši zrak (`fogK` 2,6), da se z roba vidi dno kanjona; gledalcev manj (`fans` 0,1).

## Dodelava 8. 12. 2026 (croatiadata)
- **Zanimivosti**: ponoven pregled OSM (API, 8. 12., isti bbox): do 60 m od proge je le 5 označenih predmetov (cesta, sadovnjak dateljnovih palm, reka, razgledišče, skalni rob); drugi sadovnjak (OSM 520836760) je 179 m, zaselek (OSM 10538957272) 215 m stran. To je 5 zanimivosti v `names[]`; 15 kot na Pikes Peaku (20 km) na 0,57 km ni mogoče brez izmišljanja.
- **Vasi na steni**: javni opisi [1][9] naštevajo šest ohranjenih vasi na steni (med njimi Hitesla, Idharene, Ath Mimoune), a ne njihove lege ob cesti, zato vas ni med zanimivostmi (o njej govorijo samo vrstice komentatorja).
- **Podnebje** [10]: hladno polsuho (Köppen BSk); Arris (15 km više po dolini, ~1050 m) ima 440–570 mm padavin in ~100 dni z vsaj 1 mm, največ aprila, maja in septembra; Ghoufi je niže in bližje robu Sahare, zato bolj suh: `rainP` 0,18 (dež na ~1 dirki od 5), `cloudTh` 0,16 (redki, svetli oblaki).
- **Komentator**: vrstice za uvod in štart po kraju (rob kanjona, Aurès, stara vas, oaza, turistična cesta v prometu).
- **Še odprto**: živali (`zivali`): javni viri o paši ob tej cesti niso najdeni (študija [11] navaja koze in ovce v vaseh doline, a strani ni bilo mogoče odpreti); `turnNos` ima samo Pikes Peak (uradne številke ovinkov), Ghoufi jih nima.

## Viri
1. Wikipedia, »Ghoufi« (CC BY-SA 4.0): https://en.wikipedia.org/wiki/Ghoufi
2. Wikipedia, »Abiod Valley« (CC BY-SA 4.0): https://en.wikipedia.org/wiki/Abiod_Valley
3. © OpenStreetMap contributors, ODbL 1.0 (API, 28. 11. 2026, bbox 6.158,35.049,6.170,35.058).
4. traveldojo.com, »Ghoufi«: https://www.traveldojo.com/ghoufi
5. takeyourbackpack.com, »Visit Ghoufi balconies«: https://www.takeyourbackpack.com/backpacking-in-algeria/visit-ghoufi-balconies/
6. algeria.com, »The Aurès Mountains of Algeria«: https://www.algeria.com/blog/the-aures-mountains-of-algeria
7. TSA Algérie, »Les balcons de Ghoufi«: https://www.tsa-algerie.com/les-balcons-de-ghoufi-un-ancien-village-berbere-taille-dans-une-falaise-en-peril/
8. UNESCO, poskusni seznam 6833: https://whc.unesco.org/en/tentativelists/6833/

9. aroundus.com, »Ghoufi«: https://aroundus.com/p/11231210-ghoufi
10. nomadseason.com, »Monthly climate in Arris« (Copernicus ERA5, 2017–2022): https://nomadseason.com/climate/algeria/batna/arris.html; climate-data.org, »Arris«.
11. Cahiers Agricultures 2025, cagri250038, preglednica 2 (samo povzetek iskalnika).

Višine: Copernicus DEM GLO-30 (© DLR/ESA); raba tal ESA WorldCover 2021 (CC BY 4.0). Spletne strani so bile prebrane prek iskalnika (neposreden dostop do Wikipedije in UNESCO iz seje ni bil mogoč); podrobnosti je dobro še enkrat preveriti.

## Popravek po pregledu (9. 12. 2026, croatiadata)
- Pregled #1197 (partyslo, 8. 12.): 3 od 8 zanimivosti (Stara vas, Hiše v skali, Zadnje ruševine) so imele lego iz `js/world-ghoufi.js`, ne iz virov, odmiki »22–62 m« pa niso bili izmerjeni na OSM. Odstranjene iz `names[]` in `fly`; ostane 5 zanimivosti OSM.
- Vklesana bivališča in skalne plasti v `js/world-ghoufi.js` ostanejo kot privzeti videz: viri [1][2][4][5] opisujejo, da so, mere, število in lega so domneva. Spletni viri 4–11 so bili prebrani samo kot izvlečki iskalnika (Wikipedija iz seje 9. 12. spet ni bila dosegljiva).

## Popravek realizma (21. 12. 2026)
OSM (glavni API, prenos 21. 12. 2026), do 60 m od ceste; razdalja je do osi ceste, metri od začetka poti 308263161 (start igre je na 235 m).

| Pot OSM | Kaj | Razdalja | Metri |
|---|---|---|---|
| 335697911 | reka, `width=60` | 22 m | 735 |
| 1130863921 | pečina (`natural=cliff`) | 36 m | 790–1433 |
| 1130863922 | pečina | 12 m | 1525–1613 |
| 1130863923 | oporni zid (`barrier=retaining_wall`) | 6 m | 1433–1469 |
| 1130863924 | parkirišče | 3 m | 1432–1469 |
| 1130863920 | parkirišče | 4 m | 2179–2224 |

Nobena od teh poti nima višine ali podlage. Nižja stran pečine in opornega zidu je po pravilu OSM desno od smeri črte. Pečina 520857122 je 65 m od ceste, zato ni narisana.

## Dodelava po popisu na 200 m (23. 12. 2026)
| Najdba | Stanje |
|---|---|
| P1: 193 oranžnih snežnih drogov | odstranjeni (`poles: null`) |
| P2: teren se za ograjo splošči | rešuje #2102 (skupni prehod terena za vse proge); tu ni podvojeno, ker bi se popravek seštel. Poskus z obema spremembama skupaj: pečini, zid in parkirišči stojijo pravilno, pobočje za ograjo je strmo |
| P3: 651 skalnih kvadrov | odstranjeni; stena sta pečini OSM 1130863921 in 1130863922. Kos pečine, krajši od 16 m, se ne nariše; pečini 1130863922 manjka ~75 m najbližje cesti (1306–1375 m): padec terena premajhen ([ghoufi.md](ghoufi.md)) |
| P4: oporni zid, parkirišči | narisana (OSM); podlaga prod je domneva |
| P5: hiše | nespremenjene (125), čaka odločitev `d12-ghoufi-hise` |
| P6: struga | največ širina OSM (`width=60`), kjer je dno terena ožje, je ožja: v igri 29–59 m, povprečno 43 m; palm 92 (prej 110) |
| P7: suhi potok 1130916934 | narisan od ~110 m poti do struge, najbliže 29 m od ceste; širina 3 m je domneva |
| P7: priključki na RN 31 (457453460, 457453461, 457453462, 457453464) | niso narisani: so 200–260 m za ciljem, v vožnji jih kamera ne pokaže. Opis »slepa zanka« je popravljen |
| P8: barva tal | odprto vprašanje: vira za odtenek ni |
| P9: zamik GLO-30 za pol piksla | ni popravljeno: spremenilo bi vožnjo |

**Drugi krog** (kamera za avtom, 15 mest od 180 do 2800 m; ocene 1–5):

| Odsek | Cesta | Obcestje | Stavbe | Teren |
|---|---|---|---|---|
| 0–400 m | 3 | 4 | 4 (jih ni) | 3 |
| 400–800 m | 3 | 4 | 2 | 3 |
| 800–1400 m | 3 | 4 | 4 (jih ni) | 3 |
| 1400–2400 m | 3 | 4 | 4 (jih ni) | 3 |
| 2400–2800 m | 3 | 4 | 4 (jih ni) | 4 |

Razlogi za ocene pod 4: **cesta**, za širino in podlago ni vira (OSM ju nima); **stavbe** 400–800 m, čaka uporabnika; **teren** do 2400 m, položni pas za ograjo odpravi #2102.

## Videz kot v resnici (25. in 26. 12. 2026)
Sprememba je samo v `js/world-ghoufi.js`; potek, širina ceste, relief vozišča, podlage, ograje in predmeti za trk so isti. Številke v oglatih oklepajih so viri zgoraj in spodaj; spletne strani so bile prebrane samo kot izvlečki iskalnika, fotografij kraja iz seje ni bilo mogoče odpreti.

| | V resnici, po virih | V igri prej | Zdaj |
|---|---|---|---|
| Stena kanjona | plasti peščenjaka in laporja v vodoravnih pasovih [12], plasti so vidne tudi na pobočjih kanjona [1], skoraj navpične stene iz apnenca in mehkega peščenjaka [2][4]; v zgornji dolini konglomerati, peski in peščenjaki z glinami [13] | gladko pobočje kot sipina, pečini iz OSM dva temna trakova | trše plasti s spodrezanim robom, vmes mehkejši lapor z žlebiči; iste plasti so na isti višini na obeh straneh kanjona; nizke zlomljene police so tudi ob cesti |
| Rob kanjona | OSM: pečini 1130863921 in 1130863922 [3] | mehak pas v barvi tal | skalni rob po istih črtah OSM: vrh sledi naklonu tal in ima njihovo barvo, gola skala je samo zadnji meter, pod njim se stena lomi v treh plasteh (odločitev 308, brez svetlega traku) |
| Hiše | lokalni kamen, vezan z zemljo, tramovi in veje palm, ravne strehe [7][8][14][16]; veliko jih je v ruševinah [16]; v sredini vasi skupna stavba v več nadstropjih (taqliath) [7][15] | enobarvni kvadri | zidovi v vrstah kamnov, ravne zemljene strehe na deblih in vejah, okna in vrata z leseno preklado; 44 od 108 je ruševin, 19 ima sobo na strehi, ena je večja skupna stavba |
| Dno kanjona | ozek pas dateljnovih palm in vrtov ob reki [3][5]; v vrtovih granatno jabolko, figa in oljka [7]; reka je napol suha [5][7]; zelen je samo pas v prvem ovinku, največja oaza je na njegovem koncu (ujema se z nasadom v OSM), v drugem ovinku je dno golo in svetlo [19] | gola ploskev, voda kot rumen kolovoz, 93 palm posamič | prodnata struga z vijugavim potokom in sipinami; 214 palm, 130 sadnih dreves, 220 grmov in gredice stojijo tam, kjer jih kaže satelit; v drugem ovinku široko golo prodišče |
| Barva tal in skale [19] | tla ob cesti L 59–62, C 18–20, h 78–80; strma stena L 57, C 20, h 81; dno L 55, C 20, h 82 | tla L 66–68, C 31–33, h 77–79; stena L 41, C 17, h 82; dno L 32, C 13, h 81 | tla L 61–67, C 23–27, h 80; stena L 61, C 22, h 82; dno L 55, C 22, h 77; svetlost se razlikuje največ za 6, odtenek največ za 5 stopinj, nasičenost je še za 2–9 previsoka (delno zaradi toplega sonca v igri, ki je skupna nastavitev); 27. 12. je nasičenost tal in skale v kodi množena z 0,86, 28. 12. z 0,76; na šestih slikah s kamere za avtom (dan, suho, zoom 1,4) so tla zdaj L 69, C 24, h 81, prej C 26, `main` C 35; satelit je še vedno nižji (C 18–20). Izrezi slik niso iste točke tal kot prej, zato je primerjava s satelitom okvirna |
| Tla ob cesti | gola okrasta skala z redkim grmičevjem (ESA WorldCover 2021; [1][4][5]) | zamegljena tekstura, oglate zaplate kot izrezane iz papirja, gladki rožnati balvani | razpokane skalne plošče, grušč in drobir pod policami, oglati kamni v štirih okrih (odločitev 309), nagnjeni s pobočjem in s senco ob vznožju |
| Rastje | step južnega Auresa: trava alfa na suhih kamnitih tleh, beli pelin, feničanski brin [17] | majhni temni stožci | šopi trave, pelin, suhi grmi in brinu podobni grmi, v skupinah |
| Razgledišče in počivališči | OSM: točka 3135560243, parkirišči 1130863924 in 1130863920, oporni zid 1130863923 [3] | bledi plošči brez podrobnosti, zid kot tanka oranžna letev | tlak iz kamnitih plošč z zidom iz lomljenca, utrjen prod s sledmi koles, kamnit oporni zid z robom iz posameznih kamnov |
| Cesta, obzorje | za podlago in širino ni vira | skupna cestna površina; teren se konča ~200 m od ceste | nespremenjeno (skupne datoteke) |

**Domneve (vira ni)**: debelina plasti (0,5–5,8 m), njihovo ponavljanje po višini in mesta nizkih polic; oblika in višina skale na robu kanjona; velikost kamnov; zgornje sobe, oblika ruševin, katera hiša je skupna stavba in njena velikost; potek potoka v strugi, širina 8 m, sipine in rokavi; oblika gredic, število in točna mesta posameznih palm, sadnih dreves in grmov (gostota sledi satelitu; 0,11 za gola tla in 0,55 za poln pokrov sta domnevi); oleander in tamariša ob vodi (opisana sta za oaze te pokrajine, ne za Ghoufi); vzorec razpok; prod na počivališčih in sledi koles. Barva vode ostaja rjavkasta od mulja.

**Domneve kroga 3 (27. 12., vira ni)**: širina nanosa peska in prahu ob asfaltu (sega 0,5–1,5 m na asfalt in do okoli 2,3 m čez rob), njegova oblika in gostota; temna zaplata pod grmom; pesek v razpokah plošč. Vse je samo slika na tleh: širina ceste, višine in rob trka so nespremenjeni.

**Meritev s satelita [19]**: mediana sedmih jasnih poletnih posnetkov, celica 10 m. Barva je preračunana v vidno barvo zaslona in primerjana s sliko igre s kamere za avtom (dan, suho) na istih točkah tal; L je svetlost, C nasičenost, h odtenek v stopinjah. Zelenje je NDVI (delež zelenih rastlin): na celicah z NDVI nad 0,2 stoji zdaj 90 % palm, 85 % sadnih dreves in 94 % grmov, v prvi različici te veje (enakomerno ob potoku) 52, 56 in 75 %. Od 153 zelenih celic do 200 m od ceste jih 64 nima rastline do 25 m: ležijo na zahodnem bregu, na robu terena ali stran od dna, ker višinski model ozki kanjon zgladi in dno v igri ne leži povsem na istem mestu.

**Druga primerjava z resničnostjo, krog 6 (28. 12. 2026)**: fotografij iz seje ni bilo mogoče odpreti, zato je barva plasti in zidov preverjena po satelitu [19] in po izvlečkih virov [20]–[23]. Satelit je preračunan neposredno iz odbojnosti, zato so vrednosti primerljive samo med seboj, ne s tabelo zgoraj (tam je bila stena 26. 12. malo temnejša od tal; drug izbor točk in drug preračun).

| Gola tla (NDVI < 0,15) | celic 8 m | L | C | h (10.–90. centil) |
|---|---|---|---|---|
| ravno, naklon < 0,25, do 400 m od ceste | 21.995 | 58 | 16 | 71 (68–76) |
| pobočje, 0,25–0,7 | 11.208 | 59 | 16 | 71 |
| stena, > 0,7 | 1.900 | 62 | 14 | 73 (69–79) |

Stena kanjona je torej za 1–6 L svetlejša, za 2 C manj nasičena in nič bolj rdeča od tal; to velja pri 120, 200, 400 in 900 m od ceste ter za osončene in senčne lege. V igri je bila pred krogom 6 stena temnejša od tal (L 68 proti 72), hiše so bile oranžne (h 77–78), 4 % tal je bilo rdečih (h pod 74). Zdaj je stena L 73 proti 72, C 25 proti 27, rdečih tal je manj kot 1 %. **Še vedno drugače kot v resnici**: vsa tla v igri so svetlejša in bolj nasičena od satelitskih; to je odprta odločitev uporabnika (308/309).

- **Potrjeno z viri** (izvlečki): skala pri Ghoufiju je svetlo rumena, zidovi hiš so iz lokalnega kamna, debeli 50–55 cm [20]; v Auresu so zidovi debeli do 60 cm [21]; vodoravni pasovi v steni [22].
- **Ni potrjeno**: rjasto rdeče stene omenja en sam vodnik, satelit jih ne pokaže; barva posamezne plasti (celica 10 m jih povpreči); vrstni red in debelina plasti; velikost kamnov. Zidove z vodoravnimi lesenimi vezmi vir opisuje za pokrajino [23], za Ghoufi ne, zato jih v igri ni.

**Neskladje virov**: strani se ne ujemajo o vrsti kamnine (apnenec in peščenjak ali usedline z metamorfnimi kamninami) in o globini kanjona (okoli 60 m [18], do okoli 200 m [5]). V igri je globina iz GLO-30 (70–80 m).

**Ni potrjeno, zato ni uporabljeno**: žgana opeka ali ilovnati zidaki za Ghoufi; »dolina v eocenskem apnencu«.

**Štetje**: v igri je 108 hiš in 11 vklesanih bivališč, toliko jih je bilo že pred to spremembo (cesta je od 25. 12. širša); 125 in 15 v starejših vnosih sta zastareli. Na novo so dodani 5387 kamnov, 44 ruševin, 19 zgornjih sob in ena skupna stavba.

**Skupni prehod obcestja** (`World.ext.goreRob`) se za to progo ne kliče več, ker je risal oglate zaplate in stožce; nadomešča ga lastno rastje in kamenje. Izboljšav tega prehoda proga zato ne dobi več sama.

**Dodatni viri** (12–18 samo izvlečki iskalnika, 19 lastna meritev; 25. in 26. 12. 2026):

12. tourismealgerie.com, »Algérie, Batna : gorges et balcons de Ghoufi dans l'Aurès«: https://tourismealgerie.com/algerie-batna-ghoufi-gorges-balcons-panoramas.html
13. Članek o izvirih v zgornjem delu doline Oued Labiod (konglomerati, peski in peščenjaki z glinami): https://www.tandfonline.com/doi/full/10.1080/27678490.2021.1974285
14. Univerza Constantine, »Les facettes de l'architecture traditionnelle …«: https://revue.umc.edu.dz/d/article/download/2956/3103/5970
15. photosetbalades.fr, »L'Aurès, Rhoufi«: https://www.photosetbalades.fr/galerie-de-toujours/afrique-du-nord/dz-l-aures-rhoufi-1/
16. Dzeriet Magazine, »Timgad, Balcons du Rhoufi, Medracen«: https://dzerietmag.com/timgad-balcons-du-rhoufi-medracen-et-si-on-faisait-une-balade-dans-les-aures/
17. Encyclopédie berbère, »Aurès«: https://journals.openedition.org/encyclopedieberbere/1226
18. Taylor & Francis, poglavje b17393-33 (naslova izvleček ne navaja; dolina dolga okoli 4 km, široka 0,35 km, globoka 60 m): https://www.taylorfrancis.com/books/9780429226793/chapters/10.1201/b17393-33
19. Copernicus Sentinel-2 L2A, ploščica 32SKD, posnetki 4. 7., 24. 7. in 23. 8. 2024, 30. 5. in 19. 7. 2025, 9. 7. in 29. 7. 2026 (prosto dostopni podatki programa Copernicus, javna zbirka Sentinel-2 COG na AWS). Contains modified Copernicus Sentinel data (2024, 2025, 2026).
20. Študija v zbirki alžirskih tez o hišah v Ghoufiju (naslova izvleček ne navaja; 28. 12. 2026, samo izvleček iskalnika, kot tudi 21–23): https://bucket.theses-algerie.com/files/repositories-dz/1209953943062912.pdf
21. »Terre, pierre et bois dans l'architecture vernaculaire des Aurès et des Ziban«: https://www.researchgate.net/publication/309286151
22. Tourism Algeria, »Ghoufi Canyons«: https://tourismalgeria.com/ghoufi-canyons/
23. Journal of Materials and Environmental Science 7 (10), članek o tradicionalnih zidovih Auresa: http://www.jmaterenvironsci.com/Document/vol7/vol7_N10/384-JMES-Haoui.pdf

## Črte na cesti (30. 12. 2026)

- **Barva**: bela. Gradivo Univerze v Tlemcenu (Alžirija) o označbah na cestišču: https://elearn.univ-tlemcen.dz/mod/resource/view.php?id=20803 navaja belo barvo ter polne, prekinjene in opozorilne prekinjene črte. Prebran je samo povzetek iskalnika, stran sama iz oblaka ni bila dosegljiva; to je učno gradivo, ne predpis.
- **Vzorec je predpostavka**: besedila alžirskega predpisa z merami nismo našli. Uporabljen je francoski vzorec (3 m črte in 10 m presledka, opozorilna 3 m in 1,33 m): https://equipementsdelaroute.cerema.fr/IMG/pdf/iisr_7epartie_vc_20250404.pdf. Da velja tudi v Alžiriji, je domneva.
- **Za to cesto** ni vira, ali so črte na njej in kje so polne: robni črti, polna sredinska črta v ovinkih in obraba so predpostavka po odločitvi uporabnika »vse ceste naj imajo črte«.

## Grafika kot v resnici, P18, 1. krog (1. 1. 2027)
Sprememba je samo v `js/world-ghoufi.js`. Osem mest (100, 460, 660, 960, 1300, 1560, 1960 in 2600 m) je primerjanih z viri; številke v oglatih oklepajih so viri zgoraj in spodaj. Fotografij kraja tudi tokrat iz seje ni bilo mogoče odpreti (strežnik slik Wikimedia iz oblaka ni dovoljen), zato so viri besedila, OSM in satelit.

| | V resnici, po virih | Zdaj v igri |
|---|---|---|
| Tla ob cesti | gola okrasta kamnita tla z redkim grmičevjem (ESA WorldCover 2021; [1][4][5]), suha kamnita step [17] | zemlja z ostrim drobirjem vseh velikosti namesto mehkih brazd s temnimi progami; stiki bankine, terena in nizke skale brez šiva |
| Rastje | trava alfa, beli pelin in feničanski brin [17]; šop alfe je visok okoli 70 cm in širok 67 do 76 cm [24] | alfa iz tankih bilk s staro slamnato travo, pelin kot siva blazina, suhi grmički iz vejic, brin iz pokončnih gruč, drobni šopi ob cesti |
| Skalne police | vodoravne plasti peščenjaka in laporja [12], vidne tudi na pobočjih [1] | bloki z navpičnimi razpokami, odlomljeni kosi pod njimi, mehak prehod v tla |
| Stena kanjona | skoraj navpične stene iz apnenca in mehkega peščenjaka [2][4], vodoravni pasovi [12][22] | pasovi se lomijo, tanjšajo in izginjajo, čez njih tečejo žlebovi |
| Počivališči | parkirišči 1130863924 in 1130863920 [3] | prod se neenakomerno izgubi v pobočje |

**Domneve (vira ni)**: velikost in gostota drobirja; oblika in velikost blokov, navpične razpoke, koliko blokov je odlomljenih; gostota šopov alfe ob cesti (gostota iz [24] velja za drugo pokrajino, zato ni uporabljena); oblika pelina, suhih grmičkov in brina; oblika in razmik žlebov v steni; rob proda na počivališčih.

**Ni narisano**: indijska smokva (opuncija). Naslov ene od fotografij v [25] kaže, da v Ghoufiju raste, a slike in njene licence ni bilo mogoče preveriti.

**Dodatna vira** (samo izvleček iskalnika oziroma seznam naslovov; 1. 1. 2027):

24. Alžirska naloga o rastju alfe v stepi pri mestu Laghouat (šopi visoki okoli 70 cm, premer 67 do 76 cm, okoli 2140 šopov na hektar); verjetni naslov, ki ni bil odprt: https://dspace.lagh-univ.dz/bitstreams/e8923f3f-6e5d-432c-8822-a590b1a656d8/download
25. Wikimedia Commons, kategorija »Ghoufi« (278 fotografij; prebrani so bili samo naslovi, nobena slika ni uporabljena): https://commons.wikimedia.org/wiki/Category:Ghoufi
