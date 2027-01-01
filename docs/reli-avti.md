# Reli avti za makadam: ZLATICA 90, SKOBEC 98, MRMOT 02

Odločitev uporabnika 29. 11. 2026 (račun croatiadata, seja »Tri dirkalniki za makadamske proge«, session_01BFNqNLgh7fCwuEF2geWR8v): »Naredi nove 3 avte za dirkanje. Te avti naj bodo primerni za makedam. Naj bodo podobni kot na sliki ampak ne enaki da nas nebo kdo tozil. Vsak avto delaj v svoji seji. Avti naj bodo dodelani zelo podrobno tako kot kolibri« in »Prilagam se nekaj slik za pomoc pri izdelavi«. Vzori so trije resnični relijski avti. Slike in načrti so samo v pogovoru uporabnika, ker so na njih znamke, nalepke in avtorske pravice, zato jih v repozitoriju ni. Seje avtov dobijo opis vzora v besedilu.

## Na kratko

- **Preimenovanje 3. 12. 2026** (odločitev uporabnika, spor z #1302 in #1278): KRAGULJ 98 je zdaj **SKOBEC 98** (`skobec`), JAZBEC 02 je SVIZEC 02 (`svizec`); imeni vej in vprašanj spodaj sta ostali stari.
- **Preimenovanje 14. 12. 2026** (koordinacija, potrdila odločitev): id `dihur` in `svizec` imata na `main` prometni vozili (`js/promet/`), zato je DIHUR 90 zdaj **ZLATICA 90** (`zlatica`), SVIZEC 02 pa **MRMOT 02** (`mrmot`). Uporabnik lahko imeni še spremeni.
- Trije novi avti kategorije `reli` s pogonom AWD, za makadam. Vsak se dela v svoji seji (model in napor po pravilih za grafiko) na svoji veji `reli-avti/<id>`. Zbirna veja je `ccr-36d38157-0mpgy0` z enim osnutkom PR na `main` (ena tema). Koordinira seja zgoraj.
- **Raven KOLIBRI** (`docs/avti-kolibri.md`): vsi elementi garaže s pritrdišči, serijski deli v ovojih `K.deli`, lomljivi deli, notranjost, `look.hi` in nastavitve trkov. Prenese se raven KOLIBRIJA, ne njegov serijski videz.
- **Podoben, ne enak:** razmerja razreda in obdobja ostanejo kot pri vzoru. Prepoznavne podrobnosti vzora (žarometi, maska, krilo, platišča, poslikava) so izmišljene. Brez znamk, logotipov, sponzorjev, imen modelov, prireditev in oseb; nalepke so samo številke in splošni vzorci (`docs/novi-avti.md`).
- **Barve:** nobenih črnih ali zelo temnih (osnovna barva in barve v garaži).
- **Fizika** je po virih za razred in obdobje, v mejah kategorije `reli` v `tests/fleet.test.js`; meja ne spreminjaj. `loose` je nad 1 (makadam). Splošna fizika vožnje se ne spreminja.
- Brez rezervnih koles in kanistrov na strehi (odločitev 9. 11.: »Na nobenem«).

## Avti

| id | Ime | `ord` | Vzor (razred, obdobje) | Mere d × š × v, medosje | Zvok | Barva, platišča |
|---|---|---|---|---|---|---|
| `zlatica` | ZLATICA 90 | 4 | oglat relijski hečbek s petimi vrati, skupina A, konec 80-ih in začetek 90-ih | 3,90 × 1,77 × 1,36 m, 2,48 m | `i4`, turbo | bela; srebrno bela platišča |
| `skobec` | SKOBEC 98 | 5 | relijska limuzina s štirimi vrati, konec 90-ih | 4,35 × 1,77 × 1,40 m, 2,51 m | `i4`, turbo | živo rdeča z belim prednjim delom; bela platišča |
| `mrmot` | MRMOT 02 | 6 | kompaktna relijska limuzina s štirimi vrati, začetek 2000-ih | 4,34 × 1,77 × 1,39 m, 2,52 m | `flat4`, turbo | srednje modra (ne temna); zlata platišča |

Okvir za fiziko je razred z 2,0-litrskim turbo motorjem in omejevalnikom zraka (okoli 210–225 kW) ter najmanjšo maso razreda (okoli 1200–1250 kg). Natančne vrednosti so po virih; če z resničnimi vrednostmi meje kategorije niso dosegljive, se uskladijo z lestvico igre kot pri drugih avtih, odstopanje pa se zapiše v Stanje. Značaj: ZLATICA je najkrajši in najbolj okreten, vendar najpočasnejši na ravnini. SKOBEC je najmirnejši pri veliki hitrosti. MRMOT ima nizko težišče (bokser) in je najbolj uravnotežen. Moč, masa, cena in meritve gredo v Stanje, ko je avto narejen. Imena lahko uporabnik spremeni (vprašanje na strani Odločitve).

## Podoben, ne enak (kaj je izmišljeno)

**ZLATICA 90.**
- *Kot vzor:* oglata karoserija s petimi vrati, štirje okrogli žarometi, pravokotno razširjeni blatniki, odprtine na pokrovu, spojler nad zadnjim steklom, en izpuh, bela barva s črtami.
- *Drugače:*
  - Zunanja žarometa sta večja od notranjih in stojijo v okvirju barve karoserije; maska je nizka reža pod žarometi, ne med njimi.
  - Na pokrovu sta dve poševni odprtini ob zadnjem robu (ne vrsti rež spredaj).
  - Spojler je v barvi karoserije, s stranskima ploščicama.
  - Platišča imajo 8 ravnih krakov.
  - Poslikava: oranžna in svetlo siva črta vodoravno ob pragu ter ozka oranžna črta ob strani pokrova. Ne tri črte čez bok in streho; ne svetlo modra, temno modra ali rdeča.

**SKOBEC 98.**
- *Kot vzor:* limuzina s štirimi vrati, velik prednji odbijač z odprtino in meglenkami, odprtine na pokrovu, veliko krilo s stranskimi ploščami, antena na strehi, zavesice za kolesi, rdeča z belim prednjim delom, bela platišča, črta ob boku.
- *Drugače:*
  - Žarometi so ozki in poševni, z eno okroglo lečo in smernikom pod njo.
  - Odprtina v odbijaču je razdeljena na tri; meglenke so pravokotne.
  - Na pokrovu je ena široka rešetka.
  - Krilo stoji na dveh nogah, s trikotnima ploščama.
  - Platišča imajo pet dvojnih krakov.
  - Meja med belo in rdečo je ravna in poševna, s tanko svetlo sivo črto (brez puščice ali šivronov); bela črta je ob pragu.

**MRMOT 02.**
- *Kot vzor:* kompaktna limuzina s štirimi vrati, okrogli žarometi, zajemalka na pokrovu in na strehi, visoko krilo na dveh nogah, zavesice za kolesi, modra z rumeno-belimi poudarki, zlata platišča.
- *Drugače:*
  - Ohišji žarometov sta zaobljeno pravokotni, vsako z dvema enako velikima okroglima lečama in ozkim oranžnim smernikom pod njima.
  - Zajemalko na pokrovu deli pokončno rebro, ob njej sta dve reži.
  - Krilo ima eno ravnino in poševni plošči (ni dvonadstropno).
  - Platišča imajo šest dvojnih krakov.
  - Zadnji luči sta vodoravni, vsaka z dvema okroglima elementoma.
  - Poslikava: bel poševen pas čez zadnja vrata do zadnjega blatnika in tanka rumena črta ob pragu. Brez zvezd, zavihkov in številk v slogu vzora.

## Postopek seje avta

1. Preberi ta dokument, `docs/avti-kolibri.md` in `docs/novi-avti.md` (pravila, seznami, meritve). Po potrebi preberi samo potrebne dele `docs/deli.md`, `js/cars/kolibri.js` pa po delih (velika datoteka).
2. **Slike zdaj:** prototip in 2–3 različice videza (npr. poslikava, krilo, žarometi). Na stran Odločitve zapiši vprašanje `reli-avti-<id>-videz` po `docs/vprasanja.md`: s slikami, priporočena možnost prva, vključno z imenom. Delo teče naprej s priporočeno možnostjo.
3. Naredi `js/cars/<id>.js` na ravni KOLIBRI:
   - pritrdišča za 38 elementov garaže;
   - ovoji `K.deli` (prazni, kjer serijskega dela ni);
   - lomljivi deli: `parts.extra`, `partNames`, `parts.over` z resničnim `h`;
   - notranjost, `look.hi`, `knockK`, `roof0`, `spinK` (≤ 0,3 nad 300 W/kg);
   - proračuni: del +300 trikotnikov, kolo 600 (Visoka 850), trije deli kolesa skupaj 800 (1150), KIT 1400 zunaj in 800 znotraj;
   - `field: ['<id>']`, zvok samo iz `SND_KINDS`, `parts` po podobnem avtu;
   - cena po lestvici #297 (okvirno med BURJA R7, 400.000, in LEV R, 800.000; starejši avto je cenejši).
4. Skupni seznami, kamor se samo dodaja na konec:
   - `index.html`, `garaza.html`;
   - `ROSTER` v `tests/fleet.test.js`;
   - `js/lang.js` (opis do 90 znakov, brez kW in kg);
   - števci kategorij v `tests/browser/cars-ui.test.mjs` in `tests/browser/lang.test.mjs`;
   - `docs/igra.md` (Vozni park in število), `README.md` (število), nova datoteka `docs/deli/<id>.md`.
5. Meritve morajo biti v mejah kategorije `reli`. Preveri vožnjo na makadamu (`loose`), vožnjo na Spa s kamero za avtom in obremenitev z `node tools/obremenitev.mjs spa`.
6. Preizkusi:
   - `node tests/kit.test.js`, `node tests/deli.test.js`, `node tests/fleet.test.js`;
   - `node tests/deli-pregled.test.js <id>`, `node tests/deli-barve.test.js`;
   - `npm run test:related` (enkrat), `node tools/stamp.js --check`;
   - brskalniški preizkusi po `npm ci`.
   
   Slike: `index.html?proga=bathurst&avto=<id>&tekmeci=0` in `Render.snapshot` kot v `tools/shot.mjs`, ter `node tools/carshots.mjs <id>`. Brez ameriških prog, razen Pikes Peaka.
7. **Slike potem**, podatki v svoj podrazdelek v Stanju (na svoji veji), nato spoj (spodaj).

Ne spreminjaj `js/cars/kolibri.js`, `js/deli/*`, drugih avtov in fizike vožnje.

## Spoji in spori

- Seja avta potiska samo na svojo vejo `reli-avti/<id>`, commit vsaj na 2 h.
- Ko je avto narejen in so preizkusi zeleni:
  1. `git fetch origin ccr-36d38157-0mpgy0 && git merge --no-edit FETCH_HEAD`;
  2. spori v skupnih seznamih: obdrži vrstice vseh avtov, števce kategorij preštej znova, `ord` ostane po tabeli;
  3. preizkusi znova in potisni;
  4. sporočilo koordinaciji (`send_message` na session_01BFNqNLgh7fCwuEF2geWR8v): veja, commit, meritve.
- Koordinacija spoji vejo avta v zbirno vejo in posodobi PR. Pred `main` zbirno vejo pripravi koordinacija (svež `main`, `node tools/spoji-main.mjs`, povezani testi); združi jo seja Združevanje.

## Predaja

Pri ~80 tisoč konteksta (ali po 2 h brez commita):
1. commit in potisk na svojo vejo;
2. alineja »Predaja« v svojem podrazdelku v Stanju: kaj je narejeno, kaj ostane, odprte meritve;
3. sporočilo koordinaciji.

Koordinacija nato zažene svežo sejo z istim modelom in naporom na isti veji.

## Seje (piše samo koordinacija)

| Avto | Seja | Veja |
|---|---|---|
| ZLATICA 90 | narejen, v zbirni veji (commit 58bd6dc); 2. seja session_01BFNqNKd8XTGu67Te8Dd8yB, 1.: session_01BFNqNHNAoRCfHD6LnBZeJb | `reli-avti/dihur` |
| SKOBEC 98 | narejen, v zbirni veji (commit ef8eee7); 1. seja session_01BFNqNJxbn45QuL82ZAaQqN | `reli-avti/kragulj` |
| MRMOT 02 | narejen, v zbirni veji (commit 0e7c457); 1. seja session_01BFNqNLHAWUwbbUiaZNQDN1 | `reli-avti/jazbec` |

Prve tri seje (29. 11. od 18.07) je ob 19.47 ustavila tedenska omejitev, preden so kaj potisnile. ZLATICE je naredila 2. seja s predajo (od 23.16), končan je bil 1. 12. ob 14.48 in je spojen v zbirno vejo. Prvi seji SKOBCA in MRMOTA je uporabnik 1. 12. spet zagnal, zato novih sej zanju ni. MRMOT je bil končan 1. 12. ob 16.29, SKOBEC ob 19.54 (1. seja je po predaji ob 17.21 nadaljevala sama, zato 2. seje ni); oba sta spojena v zbirno vejo. Vsi trije avti so narejeni.

## Stanje

### ZLATICA 90

- Stanje: narejen na veji `reli-avti/dihur` (deli na ravni KOLIBRIJA), 1. 12. spojen v zbirno vejo.
- Podatki: 275 kW, 1200 kg, AWD, `loose` 1,07, `roof0` 0,5, cena 500.000. V resnici okoli 220 kW; z 220 kW bi bil vmax 209 km/h, pod spodnjo mejo razreda `reli` (215 km/h).
- Asfalt: 0–100 2,64 s, vmax 226 km/h, 2,35 g, 100–0 23,8 m. Makadam: 0–100 3,42 s, 2,01 g (GAMS 2,92 s in 2,15 g).
- Avtopilot: Sani Pass 187,7 s (drugi, za GAMS 180,4 s; pred ZMAJ, LEV, starim relijskim), Ouninpohja 232,4 s (najpočasnejši), Spa 153,0 s: najbolj okreten, najpočasnejši na ravnini.
- Obremenitev (Spa, vsi najtežji deli): do 256 klicev risanja (meja 260), 642 tisoč oglišč (meja 700 tisoč); serijski 252 in 625 tisoč.
- Slike zdaj: narejene (kamera za avtom na Bathurstu, razstavni prostor spredaj in zadaj), serijski videz in tri različice (relijske luči v barvi karoserije, višje krilo na lok, beli lovilci blata s številko); priporočena serijska. Serijski: bel, oranžna in svetlo siva črta ob pragu, oranžni črti ob pokrovu motorja, oranžen pas na vetrobranu, svetlo sivi lovilci blata. Vprašanje `reli-avti-dihur-videz` je v pogovoru seje, ker croatiadata nima strani Odločitve; slike so samo v scratchpadu seje.
- Preizkusi (po spoju zbirne veje): povezani zeleni; `browser/fleet` 41/42, edina napaka je opozorilo gonilnika »GPU stall due to ReadPixels«, ki ga preizkus na `main` že izpušča (tam 42/42). Spoj z `main`: spor v seznamih avtov (`index.html`, `tests/fleet.test.js`, `tests/browser/lang.test.mjs`, obdrži vse vrstice), števec vozil na `main` 53, tu 54.

### SKOBEC 98

- Stanje: narejen na veji `reli-avti/kragulj` (deli na ravni KOLIBRIJA, vseh 38 elementov), končan 1. 12.; zbirna veja z ZLATICO in MRMOTOM je spojena vanjo.
- Podatki: 255 kW (347 KM), 1230 kg, AWD, `loose` 1,07, cena 600.000, zvok `i4` s turbom (globlji od ZLATICE), najdaljše prestave in najmanjši zračni upor od treh. V resnici okoli 220 kW; 255 kW je lestvica igre, da je pri vmax nad ZLATICO in MRMOTOM (značaj: najmirnejši pri veliki hitrosti).
- Asfalt: 0–100 2,87 s (najpočasnejši pospešek od treh, enak BURJI R7), vmax 247 km/h (najvišja od treh, za ZMAJ 251), 2,35 g, 100–0 23,3 m. Makadam (100 km/h): 0–100 3,77 s, 2,01 g, 100–0 22,4 m; pospešek je najpočasnejši od treh (ZLATICA 3,42 s, MRMOT 3,25 s, ZMAJ in LEV 3,67 s), ker dolge prestave na makadamu bolj zdrsnejo. Značaj ostane; sporočeno koordinaciji.
- Avtopilot (sam na progi, enake nastavitve za vse avte): Sani Pass 190,5 s (najpočasnejši, tik za ZMAJ 190,0 s in LEV 190,2 s), Ouninpohja 231,0 s (četrti, za GAMS 221,7 s, ZMAJ 222,2 s in MRMOT 228,2 s; pred LEV 231,6 s in ZLATICA 232,4 s), Spa 151,3 s (peti, pred ZLATICA 153,0 s; ZMAJ 145,8 s, GAMS 148,1 s, MRMOT 150,2 s, LEV 150,7 s). Na Spa je to drugi od dveh krogov, kot pri ZLATICI; MRMOT je Spa meril drugače, zato se njegove številke (153,4 s) s temi ne ujemajo. Na hitri progi blizu sredine, na ozkem gorskem prelazu zadnji.
- Obremenitev (Spa): serijski do 221 klicev risanja (meja 260) in 642 tisoč oglišč (meja 700 tisoč); z vsemi najtežjimi deli (4690 zunanjih trikotnikov) 239 in 668 tisoč.
- Preverjanje delov: `deli.test.js` 27/27, `deli-pregled` 15/15 (tudi »dva dela hkrati« in »vse hkrati«), `kit`, `deli-barve` (tudi v brskalniku) in `fleet` (reli avti) zeleni, `stamp --check` zelen. Antena z bičem stoji na sredini strehe (`whip` −0,4), da ne gre skozi zgornjo lamelo žaluzij; ščitnika pragov sta krajša, da ne gresta v pragova kita.
- Slike zdaj: narejene (kamera za avtom na Bathurstu, bližnji pogled spredaj in zadaj, razstavni prostor spredaj in zadaj), serijski videz in tri različice (oranžen z belim nosom, bel z rdečim nosom, enobarven rdeč brez belega nosu); priporočen serijski; uporabnik je izbral serijski videz (koda brez sprememb). Serijski: živo rdeč, bel nos za poševnim robom s svetlo sivo obrobo, bela črta ob pragu, bela platišča s petimi dvojnimi kraki. Rumeni obroč na gumah na slikah z dirke je oznaka srednje zmesi (enaka na vseh avtih), ne del videza. Vprašanje `reli-avti-kragulj-videz` je v pogovoru seje, ker croatiadata nima strani Odločitve; slike so samo v scratchpadu seje.
- Slike potem: serijski videz s kamere za avtom na Bathurstu (asfalt) in na Ouninpohji (makadam), bližnji pogled spredaj in zadaj, razstavni prostor spredaj in zadaj; enak kot na slikah zdaj; samo v scratchpadu seje.
- Preizkusi (po spoju zbirne veje z ZLATICO in MRMOTOM): povezani 22/23 zeleni (med njimi brskalniški `garage`, `cars-ui`, `lang`, `quick`, `nova`, `denar`); `browser/fleet` 41/42, edina napaka je opozorilo gonilnika »GPU stall due to ReadPixels«, ki ga preizkus na `main` že izpušča (SKOBEC je med izmerjenimi vozili).

### MRMOT 02

- Stanje: narejen na veji `reli-avti/jazbec` (deli na ravni KOLIBRIJA, vseh 38 elementov), končan 1. 12.; zbirna veja z ZLATICO je spojena vanjo, veja je pripravljena za spoj v zbirno vejo.
- Podatki: 305 kW (415 KM), 1240 kg, AWD, `loose` 1,08, nizko težišče, cena 650.000, zvok `flat4` s turbom. V resnici okoli 220 kW; z 221 kW bi bil 0–100 2,70 s in vmax 210 km/h (pod spodnjo mejo razreda `reli`, 215 km/h, in počasnejši od LEV in ZMAJ), zato 305 kW.
- Asfalt: 0–100 2,55 s (za GAMS 2,41 s drugi, najhitrejši od treh novih), vmax 235 km/h, 2,38 g, 100–0 22,9 m. Makadam (100 km/h): 0–100 3,25 s, 2,05 g, 100–0 22,0 m; GAMS ostaja najboljši (2,92 s, 2,15 g), ZLATICA 3,42 s in 2,01 g.
- Avtopilot (sam na progi, ena vožnja, enake nastavitve za vse avte): Sani Pass 184,9 s (drugi, za GAMS 180,4 s; pred ZLATICA 187,7 s, ZMAJ in LEV), Ouninpohja 228,2 s (tretji, za GAMS 221,7 s in ZMAJ 222,2 s; pred LEV in ZLATICA), Spa 153,4 s (tretji, za ZMAJ 149,1 s in GAMS 151,2 s; pred LEV in ZLATICA). Povsod drugi ali tretji, nikjer ne najhitrejši ne najpočasnejši (uravnotežen).
- Obremenitev (Spa): serijski do 244 klicev risanja (meja 260) in 651 tisoč oglišč (meja 700 tisoč); z vsemi najtežjimi deli in kovanimi platišči z mrežo 228 in 656 tisoč.
- Preverjanje delov: `deli.test.js` 27/27, `kit` 13/13, `deli-pregled` 15/15, `deli-barve` 14/14, videz 16/16, `fleet` (reli avti) zelen, `stamp --check` zelen. Za mejo +300 trikotnikov ima obris žarometov iz garaže 8 točk (prirezani vogali), nalepke na sprednjem blatniku segajo do 1,52 m.
- Slike zdaj: narejene (kamera za avtom na Bathurstu, razstavni prostor spredaj in zadaj), serijski videz in tri različice (bel s samodejno modrim pasom, jeklena reli platišča, rdeč z belim pasom); priporočen serijski. Serijski: srednje moder, bel poševen pas čez zadnja vrata do zadnjega blatnika, tanka rumena črta ob pragu, zlata platišča s šestimi dvojnimi kraki. Vprašanje `reli-avti-jazbec-videz` je v pogovoru seje, ker croatiadata nima strani Odločitve; slike so samo v scratchpadu seje.
- Slike potem: serijski videz s kamere za avtom na Bathurstu (asfalt) in na Ouninpohji (makadam), razstavni prostor spredaj in zadaj; enak kot na slikah zdaj (popravka žarometov in nalepk iz garaže serijskega avta ne spremenita); samo v scratchpadu seje.
- Preizkusi (po spoju zbirne veje): povezani 22/23 zeleni (med njimi brskalniški `garage`, `cars-ui`, `lang`, `quick`); `browser/fleet` 41/42, edina napaka je opozorilo gonilnika »GPU stall due to ReadPixels«, ki ga preizkus na `main` že izpušča. Poskusni spoj z `main` (e198b01, 1. 12.): spori v `index.html` (obdrži obe skupini, ZLATICA in MRMOT pred vrsticami prometa), `tests/fleet.test.js` (seznam z ZLATICO in MRMOTOM ter blok prometa z `main`) in `tests/browser/lang.test.mjs` (»Rally · 1/6« in kategorija Traffic z `main`); števec vozil na `main` 53, tu 55.
