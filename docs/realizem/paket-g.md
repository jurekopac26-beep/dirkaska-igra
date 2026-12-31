# Realizem, paket G · Rastje in teren (~16 sej, na `main` za S)

Del `docs/realizem.md` (razdeljen po paketih 11. 11. 2026, ukrep 5 »Manj sklopov«, `docs/varcevanje.md`). Odločitve uporabnika, proge, postopek, pravna ocena, čas in vrsta so v `docs/realizem.md`.

- **Kaj se spremeni:**
  - Gozd, grmovje in golo skalovje so v pasu ob cesti v enakem deležu kot v resnici (WorldCover).
  - Trava je brez pasov košnje, razen kjer jih ima resnična proga.
  - Ob asfaltu je ozek pas zemlje in gramoza.
  - Barve tal so iz Sentinel-2, svetloba in ton po državi.
  - Kjer višinski model zgladi pečine (Chapman's Peak, Tianmen), je teren po meri.
  - **Mehak prehod med travo ob cesti in pobočjem** (odločitev uporabnika 12. 11. 2026 ob ~14.25 prek Mateja, opomba z orodja za napake na Chapman's Peaku, 128 m od starta: »Popravi prehode iz trave v hrib da izgledajo bolj realisticno«): brez ostrega roba med barvama; prelivanje tal, grmičevje in kamni na robu, na vseh pravih progah v G0, Chapman's Peak preveri v svoji skupini (slike zdaj in potem).
  - Oblika dreves: do 25. 12. »mehke krogle«, nato prepoznavne vrste (»Vrste rastja« na koncu).
- **Koraki:**
  - G0: WorldCover in Sentinel-2, kompleti rastja po podnebju, svetloba po državah, mehak prehod trava–pobočje.
  - G1–G4: skupine 1–4.
- **Telefon:**
  - Barve in svetloba stanejo 0 klicev.
  - Gozd do ceste je glavno tveganje za oglišča. Do 60 m so podrobna drevesa, za tem ploskve krošenj.
- **Seje:** ~8–9 za orodje in komplete, ~0,5 na progo.
- **Datoteke:**
  - `tools/proga-podatki.py` (WorldCover, Sentinel-2);
  - `js/world.js` (rastje po razredih, pas zemlje, zima na severu);
  - `js/render.js` (svetloba in ton po državi);
  - podatki v `js/tracks/<id>.js`.
- **Tveganje:**
  - oglišča gozda do ceste;
  - barve in svetloba ne smejo spremeniti drugih prog (slike `gfx`).

## G0 · sestavni deli (narejeno 14. 11. 2026, na veji)

Veja `realizem/g0-rastje-teren`, jure.kopac26 (odločitev uporabnika 12. 11. 2026 ob ~19.30 prek Mateja, tabla #382, komentar 6830929804; prej partyslo od ~17. 11.). G0 na progah ne dela; prehod na proge pride po G0, skupaj s S.

Kosi, vsak v svojem commitu:
1. **Orodje** (`tools/proga-podatki.py`): deleži razredov WorldCover v pasu do 60 m ob cesti (po odsekih, levo in desno) in barve tal iz letnega mozaika Sentinel-2. **Narejeno 12. 11. 2026** (spodaj »Kos 1«).
2. **Kompleti rastja po podnebju**: nova datoteka `js/world-rastje.js`; v `js/world.js` samo kratki priklopi, da so spori z E (#657, `js/world-cesta.js`) in S0 (#668) majhni.
3. **Svetloba in ton po državah** (`js/render.js`, kratek priklop; tabela v `js/world-rastje.js`).
4. **Mehak prehod med travo ob cesti in pobočjem** (odločitev uporabnika 12. 11. 2026 ob ~14.25 prek Mateja): samo prave proge, zamrznjene ostanejo do pike enake.

Pred `main`: 2–3 možnosti s slikami naenkrat in slike zdaj in potem (Spa, Belgija) na strani Odločitve. **Narejeno** (spodaj »Odločitev: moč 35 %«).

### Kos 1: orodje (narejeno)

- Korak `cover` (`python3 -I tools/proga-podatki.py tools/<id>/config.json RAW cover`) prebere že narejeni `tools/<id>/<id>.json` ter mu doda ključ `cover` in mrežo `col.png`. Drugi ključi ostanejo do znaka enaki, OSM se ne prenaša znova. Korak `data` naredi isto sam.
- `cover`: pas 8–60 m od sredinske črte na mreži 5 m, odseki po ~50 m, levo in desno. Na odsek: `share` (deleži razredov WorldCover v %), `open` (barva odprtih tal: razredi 20, 30, 40, 60, 90, 100) in `canopy` (barva krošenj, razred 10). Za vso progo: `classes`, `names`, `share`, `colour`. Barve so od 15 m naprej (bližji piksel 10 m vsebuje asfalt); `''` pomeni premalo celic, takrat velja barva razreda za vso progo. Opis je v `about.cover` izhoda.
- `col.png`: barve tal na mreži `lc.png` (10 m, RGB; ~5 KB na km proge pri pasu 150 m).
- Barve so `255 × odbojnost^(1/2,2)`, brez ojačanja in brez normalizacije po progi, da so proge med seboj primerljive. Resnične barve tal so temne (Spa: mediana okoli (59, 64, 54); Livorno: drevesa `3a4236`, trava `545548`). Ton (ojačanje, nasičenost) zato nastavi igra v kosu 3; od tod pridejo možnosti za uporabnika.
- Vir: letni mozaik Sentinel-2 projekta ESA WorldCover 2021 (CC BY 4.0), `esa-worldcover-s2.s3.eu-central-1.amazonaws.com/rgbnir/2021/N50/ESA_WorldCover_10m_2021_v200_N50E005_S2RGBNIR.tif`: ploščice 1 × 1° po jugozahodnem vogalu, pasovi 1–4 = rdeča, zelena, modra, bližnja infrardeča, odbojnost × 10000, 0 = ni podatka. Navedba vira je v `about.sources` izhoda; v `README.md`, »Zasluge« gre s prvo progo, ki dobi podatke iz njega. EOX »S2 cloudless« ni primeren (CC BY-NC-SA). Iskalniki STAC so iz okolja blokirani, vedra S3 delujejo.
- Preverjeno na kopiji podatkov Livorna zunaj repozitorija (podatkov prog G0 ne spreminja): drevesa 55 %, pozidano 27 %, trava 10 %, voda 3 % (morje na levi strani); barve se ujemajo z razredi `lc.png` (voda modra, pozidano rdečkasto sivo); ostali ključi nespremenjeni. Branje čez mejo dveh ploščic preverjeno (45° S). Korak `data` s priklopom še ni tekel v celoti (prvič bo pri naslednji novi progi).

### Kosi 2–4: v igri (13. 11. 2026)

- **`js/world-rastje.js`** (`World.rastje`): velja samo za prave proge (`prava`: brez `test` in `pending`, ne Suzuka, Irohazaka, Medvode) **z meritvami** v `MERITVE` (`aktivna`). Meritve imajo Spa (predogled v G0), Chapman's Peak, Nürburg in Tianmen (vsi spodaj); ostale proge so do številke enake, dokler ne dobijo meritev v G1–G4. Nobenega klica risanja ali oglišča več: barve gredo na barvo materiala (en množilnik) ali, na gorski cesti, v barve oglišč, svetloba na številke teme, prehod na barve, ki jih rob trave že ima.
- **Kos 2, kompleti in barve**: `PODNEBJA` (Köppen–Geiger) našteje vrste dreves podnebja kot oblike, ki jih graditelji že rišejo (»mehke krogle« ostanejo); deleži in barve pridejo iz meritev. `MERITVE.spa`: pas 8–60 m, drevesa 33,7 % (`393e34`), trava 9,3 % (`4c5143`), pozidano 57,0 % (`5d5951`: izletne cone in boksi); okvir proge lat 50,44406, lon 5,965126 (gozd iz `def.lc` poravnan na drevesa WorldCover, korelacija 0,69, ker OSM iz okolja ni dosegljiv). `barve()` izmeri, kakšno barvo igra zdaj riše (drevesa: barve oglišč vrst × barve primerkov; trava: barva tal na odprtem v pasu 8–60 m × povprečje slike trave) in materialu tal (`gMat`) in dreves (`tMat`) da odtenek meritve, svetlost ostane (`mnozilnik`; izmerjene barve so od zgoraj, skozi zrak, s sencami, zato svetlost ni prava za oko ob cesti). Moč `MOC` (0 nič, 1 ves odtenek) je uporabnikova izbira: 0,35 (spodaj »Odločitev: moč 35 %«).
- **Kos 3, svetloba**: `look(t, def)` v `applyTheme` (`js/render.js`, `lookDef` iz gradnje sveta): poletno opoldansko sonce na širini proge (90° − |lat| + 23,44°), zračna masa 1/sin višine in Rayleighova optična globina (0,052 / 0,098 / 0,236) premakneta barvo in moč sonca proti soncu v zenitu. Spa: višina 63°, sonce za ~1 % šibkejše in za ~2 % manj modro; nebo in ton proge ostaneta.
- **Kos 4, prehod**: `prehod(c, g, u)` v robu trave ob ograji Spa (`js/world-spa.js`): pasovi košnje preidejo v barvo pobočja čez širino roba (malo ob cesti, vse na koncu), namesto ostrega roba na zadnjih dveh točkah.

### G2 · Rio do Rastro, Brazilija (13. 11. 2026)

**Ni v #763** (21. 12. 2026): proga je predlagana za izbris (#1756), zato njene spremembe niso vključene; če ostane, so v commitu `6303e6cb`. Spodaj je zapis meritve.

Prva proga prehoda (v tabeli prog v `docs/realizem.md` ima samo paket G; E pride s svojim sklopom, #657).

- **Meritev** (pas 8–60 m ob dirkalnem delu, 4989 m, 14.604 celic po 5 m; `build_cover` iz `tools/proga-podatki.py`, pognan s skripto zunaj repozitorija, ker proga nima `tools/rastro/config.json`): drevesa 65,3 % (`333c2f`), trava 31,1 % (`464638`), pozidano 3,6 % (`5a574c`), golo 0 %. Okvir proge je iz `js/geo.js` (lat −28,395383, lon −49,543494), preverjen kot pri Spa: gozd iz `def.lc` na drevesih WorldCover, korelacija 0,98 brez zamika.
- **Deleži se že ujemajo**: raba tal v igri (`def.lc`) ima v istem pasu 65,2 % gozda, 31,6 % trave in 3,2 % pozidanega, tudi po odsekih 250 m. Pri 3,9 km (Alto da Serra, opomba v tabeli prog v `docs/realizem.md`) je tudi v WorldCover travišče planote brez dreves, zato razporeditev gozda ostane; gozd je na pečini pod planoto.
- **Odtenek v barvah oglišč**: tla gorske ceste so en material za travo, skalo, rdečo zemljo in beton, drevesa imajo visoka gola debla, zato bi množilnik na materialu (kot na Spa) skalo obarval lila in lubje rožnato. Graditelj zato vzame samo množilnika: `tla(def, o)` gre v `rrCol` na travo, slamo, gozdna tla, grmičje in mah na usekih, `listje(def, chunks)` v zelena oglišča enotskih dreves (g > r: listje, ne lubje) in v grme ob ograji. Debla, skala, rdeča zemlja, beton in dvorišča ostanejo do številke enaki. Gozdna tla vzamejo množilnik tal (ne listja), da so tla ena ploskev brez stopnice v odtenku na robu gozda.
- **Številke pri moči 0,35**: tla × 1,036 / 0,982 / 1,188, listje × 1,073 / 0,975 / 1,336 (manj nasičeno zeleno, več modre). Na sliki se zelene površine premaknejo za ~3–4 stopnje od 255, asfalt, beton, skala in debla za manj kot 0,6. Sonce po širini (28,4° J) se praktično ne spremeni (`sunI` 1,1 → 1,0996).
- **Drugo iz paketa**: pasov košnje proga nima, pas rdeče zemlje ob asfaltu že ima, teren po meri ni potreben (pečine so narejene v graditelju). Podnebje `Cfb` je odčitano z objavljene karte Köppen–Geiger (planota Serra Geral, 1010–1421 m) in, kot pri Spa, vpisano ročno. Barve po odsekih (`cover.open` na 50 m) še niso uporabljene: en odtenek za vso progo.
- **Obremenitev enaka**: 1401 mrež, 750.819 oglišč, 25.952 primerkov (pred in po); referenca sveta posodobljena samo za `rastro` (`WORLD_ONLY=rastro node tests/browser/world.test.mjs --update`: spremenila se je samo skupina `-:MeshLambertMaterial`). Slike zdaj in potem: `node tools/shot.mjs rastro --m 1500,3900 --pred b45f274`; pri moči 0,35 je razlika pod pragom orodja (»nobena slika se ni opazno spremenila«), vidna je v številkah in ob primerjavi slik.

### G3 · Chapman's Peak, Južna Afrika (14. 11. 2026)

Druga proga prehoda (veja `realizem/g-chapmans-peak`, račun partyslo, PR #697; na `main` gre za #669). Po pravilu »S in G skupaj na progo« bi šle zraven stavbe; sestavni deli S (S0, #668) še niso uporabni (spodaj »Stavbe«), zato je narejen samo G.

- **Meritev** (pas 8–60 m ob dirkalnem delu, 4984 m, 21.056 celic po 5 m; `build_cover`, pognan s skripto zunaj repozitorija, ker proga nima `tools/chapman/config.json`): drevesa 32,4 % (`373b27`), grmičje 31,4 % (`434031`), trava 32,8 % (`474532`), pozidano 2,8 % (`5e5b4e`), golo 0,3 % (`6f685e`), voda 0,4 %; odprto rastje (grmičje in trava skupaj) `454232`. Okvir proge je iz `js/geo.js` (lat −34,048739, lon 18,361913, zasuk 0,02): raba tal igre (`def.lc`; grmičje in trava skupaj kot fynbos) ima isti razred kot WorldCover v 92,6 % celic, z okvirom, zamaknjenim za 16 m, v 83,7–85,3 %, za 32 m v 74,6–76,8 %; leva in desna stran ceste se ujemata v vseh celicah.
- **Deleži se že ujemajo**: `def.lc` ima v istem pasu 32,8 % dreves, 63,4 % fynbosa (meritev: 64,2 % grmičja in trave), 3,2 % pozidanega in 0,3 % skale, zato razporeditev gozda in fynbosa ostane.
- **Grmičje in trava po odsekih**: igra ima za oboje en razred (fynbos), meritev ju loči: na 0,5–1,5 km prevladuje trava (56–73 % pasu), na 3,5–5 km grmičje (50–82 %). `MERITVE.chapman.trave` hrani delež trave med odprtim rastjem po odsekih 49,84 m, levo in desno (števka 0–9, `-` premalo celic); `World.rastje.trave(def, s, desno)` ga vrne z linearnim prehodom med odseki. Graditelj z njim ob cesti izbere, ali je rastlina fynbosa šop restij ali grm: meja je `0,24 + 0,325 × (g − 0,511)` namesto stalne 0,24 (razpon 0,07–0,40; pri povprečju proge g = 0,511 je enaka kot prej). Rastline so iste in na istih mestih (ista naključna števila), spremeni se samo vrsta: restij 18.494 → 19.274, grmov 28.891 → 28.111, skupaj enako. Delež restij med obema do 64 m od ceste: 0,5–1 km 0,44 → 0,55, 1–1,5 km 0,43 → 0,61, 4–4,5 km 0,55 → 0,49, 4,5–5 km 0,73 → 0,66 (všteti so šopi na bankini, ki ostanejo). Protee, erike, blazinice, kamenje in pinije ostanejo.
- **Odtenek v barvah oglišč**: `World.rastje.tla(def, o, null, 'odprto')` da množilnik v `chCol` na fynbos in tla pod drevesi; vrtovi, skala, pesek in shojena bankina ostanejo do številke enaki. Lastno barvo igre meri na fynbosu 8–60 m od ceste brez strmih pobočij (tam je skala). `listje` gre na zelena oglišča (g > r) enotskih rastlin po razredu meritve: pinije `drevesa`, grmi, protee, erike in blazinice `grmovje`, restije `trava`; cvetovi, konice stebel, debla in kamenje ostanejo. Za to imata `tla` in `listje` nov neobvezni zadnji argument `kljuc` (razred barve iz meritve; privzeto `trava` oz. `drevesa`, zato sta Spa in Rio do Rastro do številke enaka).
- **Številke pri moči 0,35**: tla × 1,020 / 0,993 / 1,020, pinije × 1,106 / 0,977 / 1,039, grmi, protee, erike in blazinice × 1,061 / 0,980 / 1,078, restije × 1,029 / 0,985 / 1,140 (manj nasičeno zeleno, bolj olivno, kot fynbos od zgoraj). Sonce po širini (34,05° J): višina 79,4°, moč −0,17 %.
- **Skala in teren**: WorldCover ima golih tal samo 0,3 %, igra riše skalo po strmini. Preverba z NDVI letnega mozaika (kopne celice pasu, v tlorisu): skala igre 15,5 %, redko rastje (NDVI < 0,4) 11,7 %, golo (NDVI < 0,3) 4,0 %; levo (gora) 23,4 % proti 15,3 %, desno 7,3 % proti 7,9 %. Tloris navpične stene podceni, zato pragi skale v `chCol` ostanejo. Teren po meri je v graditelju že narejen (`chH`: poudarjen padec pod cesto, useki v skalo nad cesto, stene pod njo, skalne stene ob strmini), ker višinski model s 30 m pečine zgladi. Višine terena se v tem prehodu ne spremenijo: pobočja za ograjo so vozna (`docs/proge/chapman.md`, »Hribi za ograjo«), druga višina bi spremenila, kako se avto pelje po njih.
- **Drugo iz paketa**: pasov košnje proga nima, pas ob asfaltu (shojena bankina) že ima. Podnebje `Csb` je odčitano z objavljene karte Köppen–Geiger in, kot pri Spa, vpisano ročno. Barva po odsekih (`cover.open`) še ni uporabljena: en odtenek na razred za vso progo.
- **Stavbe (S)**: S0 (#668) je 14. 11. osnutek v sporu z `main` in čaka na E (#657). Komplet »Južna Afrika« v `js/world-stavbe.js` obstaja, priklopljena (`PROGE`) je samo Spa. Hiše Hout Baya zato ostanejo; ko je S0 na `main`, dobi proga S s priklopom `chapman` v `PROGE` (pozidanega je 2,8 % pasu, 7,4 % v prvih 500 m).
- **Obremenitev**: 2277 mrež, 1.171.358 oglišč, 78.834 primerkov (pred in po). Klici risanja 140 na sličico (največ 145) pred in po; oglišča na sličico 410 tisoč (največ 478 tisoč) → 403 tisoč (največ 446 tisoč), ker ima restija manj oglišč kot grm. Referenca sveta posodobljena samo za `chapman` (`WORLD_ONLY=chapman node tests/browser/world.test.mjs --update`: skupini `-:MeshLambertMaterial` in `-:MeshPhongMaterial`); `tests/golden/perf.json` ostane. Slike zdaj in potem: `node tools/shot.mjs chapman --m 1000,2300,4200 --lezece --pred 845419fd`; pri moči 0,35 je razlika pod pragom orodja (0,1 % slike pri 1000 m, 0 % pri 2300 in 4200 m: »nobena slika se ni opazno spremenila«), vidna je v številkah in ob primerjavi slik (zamenjane rastline na pobočjih).
### G1 · Nürburg, Nemčija (15. 11. 2026)

Naročilo na tabli #382 (15. 11.), PR #700 na veji `realizem/g-nurburg` (osnova `realizem/g0-rastje-teren`). Samo G; stavbe (S) pridejo s S0/S1.

- **Meritev** (pas 8–60 m ob vsem krogu, 20.690 m, 414 odsekov po 50 m; `build_cover` iz `tools/proga-podatki.py`, skripta zunaj repozitorija kot pri Rio do Rastro): drevesa 75,5 % (`394036`), trava 17,9 % (`4a5041`), polja 0,5 %, pozidano 6,1 % (`57564f`). Okvir proge je iz `js/geo.js` brez zamika; korelacija gozda iz `def.lc` z drevesi WorldCover po odsekih je 0,57, zamik do 10 m je ne izboljša (najboljša 0,59).
- **»82 % gozda« iz tabele prog** se z meritvijo ne potrdi: WorldCover da 75,5 % dreves. Podobna številka, 82,4 %, je ujemanje rabe tal v igri z OSM (spodaj).
- **Razporeditev gozda ostane, ker že ustreza OSM.** `def.lc` (gozd iz OSM v celicah 16 m) ima v pasu 56,7 % gozda, 37,2 % odprtega, 3,0 % grmičja in 3,1 % naselja. OSM 15. 11. 2026 (`api.openstreetmap.org/api/0.6/map`, `landuse`/`natural`) ima 55,8 % gozda, 25,4 % travnikov in trave, 3,6 % grmičja in 9,6 % brez oznake; z `def.lc` se ujema v 82,4 % celic. Razlika do WorldCover je ob asfaltu:

  | pas | gozd v igri | OSM gozd | WorldCover drevesa |
  |---|---|---|---|
  | 8–15 m | 32,7 % | 41,0 % | 80,8 % |
  | 15–30 m | 57,5 % | 49,4 % | 77,8 % |
  | 30–60 m | 62,0 % | 62,5 % | 73,2 % |

  Pas trave med ograjo in gozdom (OSM ga riše) je v pikslih 10 m WorldCover zabrisan in prekrit s krošnjami, zato WorldCover ob cesti kaže več dreves, kot jih stoji. Več dreves do ceste bi tudi povečalo oglišča, ki so že pri 1,57 milijona.
- **Odtenek**: `World.rastje.listje(def, …)` na zelena oglišča enotskih dreves pred `addTo` (kot Rio do Rastro) in `World.rastje.tla(def, …)` na barvo materiala tal in robov (`gMat`, kot Spa, a z množilnikom iz trave v igri 8–60 m od ceste); oboje v `js/world-nring.js`, pri moči 0,35. Številke: tla × 1,054 / 0,978 / 1,245, listje × 1,132 / 0,969 / 1,214 (manj nasičeno zeleno, več modre; svetlost ostane). Podnebje `Cfb` (Eifel), vpisano ročno.
- **Svetloba (kos 3)** velja sama, ker ima proga vnos v `MERITVE`: `look` v `applyTheme` postavi poletno opoldansko sonce na 50,34° na 63,1° (zračna masa 1,12), barva sonca × 1,006 / 1,000 / 0,983, jakost × 0,988; nebo in ton ostaneta (ponovno preverjanje 15. 11.).
- **Obremenitev enaka**: 3455 mrež, 1.571.755 oglišč, 116.555 primerkov (pred in po); referenca sveta posodobljena samo za `nring` (spremenila se je samo skupina `-:MeshLambertMaterial`).
- **Slike** zdaj in potem: na strani slik zbirne veje G (povezava v opisu PR; v repozitoriju jih ni), pri 3,0 in 11,5 km, ležeče; `node tools/shot.mjs nring --m 3000,11500 --pred 526396c`. Razlika je majhna kot pri Rio do Rastro (orodje šteje 0 %, ker je pod pragom): trava manj rumena, krošnje manj nasičene; na vsaki sliki se 76 % pikslov premakne za več kot 3 stopnje od 255, v povprečju za 6–7.
### G3 · Tianmen, Kitajska (15. 11. 2026)

Veja `realizem/g-tianmen` (osnova `realizem/g0-rastje-teren`), jure.kopac26, Matejeva odločitev 15. 11. 2026 ob 15.45 (tabla #382, komentar 6896336799), korak 2b. Vzorec G2 (gorska cesta: odtenek v barvah oglišč).

- **Meritev** (pas 8–60 m ob dirkalnem delu, črta proge na 2 m; `build_cover` iz `tools/proga-podatki.py`, pognan s skripto zunaj repozitorija): drevesa 84,7 % (`374539`), trava 13,9 % (`566255`), golo 1,2 % (`84847e`), pozidano 0,2 % (premalo celic za barvo, zato vzame beton Rio do Rastro, ki ga tla Tianmena ne uporabljajo). Okvir proge iz `js/geo.js` (lat 29,06208, lon 110,480365), gozd iz `def.lc` na drevesih WorldCover: korelacija 0,85 brez zamika. Podnebje `Cfa` (vlažno subtropsko, ročno kot pri Spa), vrste `listavec`, `bor`, `bambus`.
- **Deleži se ujemajo**: `def.lc` ima v pasu 86,5 % gozda, 12,7 % grmičja in trave, 0,8 % skale, 0,1 % pozidanega.
- **Najbolj odstopa videz gozda**: v resnici gost gozd sega do ceste, v igri so pobočja svetla olivna trava, ker graditelj ob cesti redči drevesa (`THIN` v `js/world.js`, uporabnikova odločitev 3. 11. 2026). Dreves ne dodajamo (odločitev in obremenitev), zato gozd pride v barve tal (`tmCol`, samo gozd `lc` 0): za ograjo temne lisaste krošnje, gledane s ceste (vrzeli temnejše), znotraj ograje senčno podrastje (praproti, grmovje, lise sonca), pesek ob ograji pod gozdom za polovico tanjši. Skala, pečine, beton in jama ostanejo.
- **Odtenek**: `tla(def, o)` meri na travi in grmičju (`lc` 1 in 4 → 0; gozdna tla so zdaj krošnje, ne tla) in gre v `tmCol` na vse, kar raste (pred skalo, betonom in peskom); `listje(def, chunks)` v zelena oglišča enotskih rastlin (listavec, bor, bambus, grm; ne skale). Pri moči 0,35: tla × 0,974 / 1,004 / 1,042, listje × 1,047 / 0,980 / 1,266. Sonce po širini (29,1° S) se praktično ne spremeni.
- **Obremenitev enaka**: 885 mrež, 679.610 oglišč, 12.643 primerkov (pred in po); telefon 146 klicev, 394 tisoč oglišč (`PERF_ONLY=tianmen node tests/browser/perf.test.mjs`). Referenca sveta posodobljena samo za `tianmen` (spremenila se je samo skupina `-:MeshLambertMaterial`). Vmesnik `World.rastje` je nespremenjen (preslikava `lc` je v graditelju).
- **Teren po meri** (prevzem partyslo 16. 11. 2026, odločitev uporabnika 16. 11. ob 13.02, tabla #382, komentar 6915923460): višinski model pečin ob cesti ne zgladi (strmine dela graditelj z zlitjem ceste in podpornimi zidovi, ki ostanejo kot na resnični cesti), a `tmCol` je pobarval vsako strmino kot apnenec: 46,1 % pasu 8–60 m je bilo sive skale proti 1,2 % golega v WorldCover. Zdaj strmina, kjer raste (gozd, grmičje), obdrži rastje, skala ostane samo na skoraj navpičnih stenah v lisah (`c4`) in na golem (`lc` 2): 5,0 % pasu. Krošnje na strmini sledijo višini (niso stisnjene). Brez meritev (`TMT` null) je videz nespremenjen. Obremenitev enaka (885 mrež, 679.610 oglišč; telefon 146 klicev, 394 tisoč oglišč), referenca sveta samo `tianmen`.
- **Slike zdaj in potem**: `node tools/shot.mjs tianmen --m 1800,2600 --lezece --pred 1c4060d` (1800 m: 13 % pikslov, 2600 m: 25 %, strmina nad cesto je gozd, ne siva skala); prej `--m 1800,3200` (1800 m: 10 % pikslov, pobočje za ograjo in podrastje ob cesti; 3200 m: 0,7 %, v serpentinah prevladuje grmičje `lc` 1).

### Odločitev: moč 35 % (14. 11. 2026)

Na vprašanje »Rastje: barve po meritvah« (moč 35 %, 65 % ali 100 %, vsaka s sliko Spa zdaj in potem, kamera za avtom) je uporabnik 14. 11. 2026 ob 11.48 izbral **1 · moč 35 %** (klikljiva izbira v pogovoru s koordinacijo). To je vrednost, ki je že v kodi: `MOC` v `js/world-rastje.js` ostane 0,35, referenci sveta za Spa in Rio do Rastro sta narejeni pri tej moči in ostaneta. Slike za vprašanje so na veji `slike/rastje-669` (brez PR, samo štiri slike). Veja ni več potrebna, a je seja te teme ne more izbrisati (GitHub je izbris zavrnil z napako 403), zato jo po želji izbriše lastnik repozitorija na GitHubu. Slike naredi znova `node tools/shot.mjs spa --m 2600,1700 --pred 6d10f3f` (drugo moč pokaže kopija igre z drugim `MOC` in `--root`); za Rio do Rastro je ukaz pri G2 zgoraj. Če se moč kdaj poveča: pri 100 % debla na Spa pordečijo (množilnik je na vsem materialu dreves), zato takrat tudi Spa prestavi na `listje` (samo zelena oglišča).

### Predaja (14. 11. 2026)

G0 je narejen (kosi 1–4, slike, odločitev o moči), prva proga prehoda (Rio do Rastro) je na veji. PR #669 ostane osnutek do vrste (na `main` za S, `docs/vrsta.md`). Stanje in naslednji koraki:
1. **Odprtega vprašanja ni**: moč barv je odločena (»Odločitev: moč 35 %« zgoraj), koda in reference sveta so nespremenjene.
2. **Naslednje proge** po vrstnem redu tabele v `docs/realizem.md` in pravilu izmenjave (»Manj sklopov pri grafiki«; zamrznjene se preskočijo, Rio do Rastro je 5.): za račun te teme so 1. Nürburg, 3. Tianmen, 7. Montréal, 9. Chapman's Peak in 11. Katu-Jaryk. S in G gresta na progo skupaj v enem prehodu, zato proge s stavbami čakajo na sestavne dele S (S0, #668); Nürburg in Tianmen imata odprt E1 (#678), Katu-Jaryk in Pikes Peak #671 (iste datoteke). Pred začetkom preveri odprte PR. **Chapman's Peak je narejen** (»G3« zgoraj; partyslo, PR #697, na `main` za #669), brez stavb: te dobi, ko je S0 na `main`.
3. **Prekrivanje z E1 (#678) na Rio do Rastro**: oba PR spreminjata `js/world-rastro.js`, `docs/kazalo.md`, `docs/proge/rastro.md` in `tests/golden/world.json`, zato gresta na `main` drug za drugim po dogovoru, ne hkrati. Poskusni spoj obeh vej (14. 11.) da tri spore, ki jih reši PR, ki gre na `main` drugi:
   - `docs/kazalo.md`: #678 dopolni vrstico `js/world-cesta.js`, ta veja doda za njo vrstico `js/world-rastje.js`; obdrži vrstico `js/world-cesta.js` iz #678 in vrstico `js/world-rastje.js` s te veje.
   - `js/world-rastro.js`, ena vrstica (`const … RV = rng(3351), bushC = …`): obdrži oboje, `const off = new GB(),` na začetku iz #678 in `.map(c => lt ? [c[0] * lt[0], c[1] * lt[1], c[2] * lt[2]] : c)` za seznamom `bushC` s te veje.
   - `tests/golden/world.json`, vnos `rastro`: po spoju ga ustvari znova (`WORLD_ONLY=rastro node tests/browser/world.test.mjs --update`).
   - `README.md`, `docs/proge/rastro.md` in `index.html` se spojijo sami.
4. **Vzorec za gorske ceste** (Tianmen, Katu-Jaryk, Chapman's Peak, Bâlea, Los Caracoles, Pikes Peak): `MERITVE.<id>` (meritev s korakom `cover` ali z `build_cover`, okvir iz `js/geo.js`, preverjen s korelacijo `def.lc` in WorldCover), nato `World.rastje.tla` v funkcijo barve tal in `World.rastje.listje` na enotska drevesa pred `addTo`, kot v `js/world-rastro.js`. Kjer ima igra več vrst rastja z različnimi razredi meritve (fynbos, grmičje), vzemi `kljuc` (`tla(def, o, null, 'odprto')`, `listje(def, chunks, null, 'grmovje')`) in, če meritev loči travo in grmičje, deleže po odsekih v `MERITVE.<id>.trave` s `World.rastje.trave(def, s, desno)`, kot v `js/world-chapman.js` (»G3« zgoraj). Skupni pomočniki gorskih cest niso zamrznjeni, Vršičevi deli v `js/world-vrsic.js` so.
- Preizkus: `npm run test:related`. Skupni zagon lahko preseže 40 min; teste lahko poženeš posamič (`node tests/run.js --related --list`). Za samo eno progo: `WORLD_ONLY=rastro node tests/browser/world.test.mjs`. Če Playwright manjka (`ERR_MODULE_NOT_FOUND`), ga poveži z `ln -s /opt/node-tools/node_modules/playwright node_modules/playwright`.
- Svetloba (kos 3) je po fiziki majhna (Spa ~1 % moči, ~2 % modre; Rio do Rastro nič); večji učinek je na severnih progah (Harju).
- Meritev brez `tools/<id>/config.json`: izvozi sredinsko črto proge iz igre, jo pretvori z `lat0`, `lon0` in `rot` iz `js/geo.js` ter pokliči `build_cover` iz `tools/proga-podatki.py` (skripta zunaj repozitorija, prenesene ploščice v svoji prazni mapi, Python z `-I`); `scipy` in `rasterio`: `pip install --break-system-packages -q scipy rasterio`.

### Predaja (12. 11. 2026)

Naslednji je kos 2 (kompleti rastja po podnebju), nato 3 in 4. Za naprej:
- Priklop v igri: proge z orodjem (`tools/<id>/build.py` → `js/data/<id>.js`) berejo teren in rabo tal v `World.nrPrep` (`def.dem`, `def.lc`: celice 16 m, 4 razredi: 0 odprto, 1 gozd, 2 grmičje, 3 naselje). `build.py` posamezne proge prenese `cover` v podatke igre šele pri prehodu na proge (G1–G4), ne v G0.
- Starejše prave proge brez `tools/<id>/config.json` (tudi Spa) nimajo `lat0` in `lon0`: pred korakom `cover` potrebujejo poravnavo (`docs/realizem.md`, postopek, korak 2).
- Zima na severu (korak 7 postopka): letni mozaik je mediana leta, brez snega. Zimske barve iz posameznih posnetkov Sentinel-2 (vedro `sentinel-cogs`, kot `tools/proga/lib.py`: `s2_scenes`, `s2_band`) še niso v orodju.
- Letni mozaik ima še nekaj senc terena; starejše orodje (`tools/proga/proga.py`, `colours()`) jih deli ven in srednja tla postavi na 0,44.
- Skupne spremembe videza samo za prave proge (brez `test` in `pending`); zamrznjene ostanejo do pike enake. Obremenitev drugih prog se ne poveča, fizika vožnje se ne spreminja.
- Vprašanje za uporabnika (2–3 možnosti s slikami, zdaj in potem na Spa) še ni postavljeno: pride, ko so kosi 2–4 vidni v igri.

### G · Quezaltepeque, Salvador (6. 12. 2026)

jure.kopac26, PR #1582; koda je na `main`, **odtenek je vklopljen** od 25. 12. 2026 (seznam `CAKA` je prazen). Vzorec dirkališča na skupnem graditelju (`js/world-rbring.js`: množilnik na materialu tal). Podrobnosti: `docs/proge/quezaltepeque.md`.

- **Meritev** (pas 8–60 m, 65 odsekov): trava 50,6 %, drevesa 42,4 %, pozidano 4,5 %, grmovje 2,2 %; trava in pozidano se z `def.lc` ujemata (0,95 in 0,94), drevesa ne (0,36; v igri 7,4 % dreves, 39,5 % grmičevja).
- **Odtenek (izbira A, 8. 12. 2026, brez stikala):** tal ×1,113 / 0,967 / 1,293 (`QZ_TLA`) in listja ×1,045 / 0,979 / 1,355 (vrednost s 6. 12.); lava in tla ob hišah izvzeta.
- **Možnost B** (drevesa po višini krošenj) ni izbrana; 9. 12. odstranjena.
- **Potrjeno** 25. 12. 2026 na slikah (`docs/vprasanja.md`, `realizem-g-quezaltepeque-ok`).

## Vrste rastja (25. 12. 2026, veja `grafika/rastje-2512`)

Naročilo uporabnika 25. 12.: grafika čim bolj kot v resnici. Drevesa niso več krogle in stožci, ampak vrste z deblom, vejami in listnimi ploskvami.

- **Kaj se zamenja:** samo oblika pri risanju. Graditelji prog delajo kot prej (ista mesta, velikosti, naključna števila, trki, sence); `IChunks.addTo` (`js/world.js`) na koncu vpraša `World.vrste.za(skupina)` in dobi novo obliko. Iste meje kot stara oblika (višina, polmer krošnje, deblo).
- **Katera vrsta:** `js/data/vrste.js`. Ključ je podpis stare oblike (`f` trikotniki, `v` oglišča), najprej za progo (`proge.<id>`), nato `skupno`. Vrednost je ime vrste, `null` (ostane staro) ali `[ 'h' | 'a', meja, pod, nad ]` (izbira po višini ali razmerju). Vrsto določa resnični kraj proge.
- **Vrste** (`js/world-vrste-liki.js`): smreka, jelka, macesen, cedra, bor, cemprin, alepski bor, pinija, listavec, bukev, hrast, oljka, tropsko drevo, velikan, topol, breza, evkalipt, cipresa, palma, datlja, pahljača, banana, baobab, akacija, bambus, grm, makija, rušje, agava, aloja, praprot, araukarija, kandelaber, trst in blazina.
- **Stopnje po razdalji** (`js/world-vrste.js`): blizu mreža z listnimi ploskvami (do 55, 75 ali 95 m; največ 60, 120 ali 240 dreves pri nizki, srednji in visoki podrobnosti), dlje slika iste vrste na eni ploskvi. Slika nastane ob nalaganju iz iste mreže. Prehod je zrnat, brez preskoka.
- **Krogle in stožci v tleh** (`ico`, `puff`, `cone` v mreži kosov): zelene krogle postanejo grmi, nizki petstrani stožci šopi trave, šest- in sedemstrani blazine. Senčniki, strehe in vitki stožci ostanejo.
- **Podrast ob cesti** (`js/world-podrast.js`): šopi trave, nizki grmi in mehke lise tal na mestih starih piramid (`World.podrast.kos`, `.sop`), do 58, 74 ali 92 m.
- **Letni časi:** pozimi sneg na krošnjah kot prej; jeseni ima vsaka listopadna vrsta svojo barvo, zimzelene ostanejo zelene (`jesen`, kliče jo `seasonWorld` v `js/render.js`).
- **Zamrznjene proge** ostanejo, kot so (`World.rastje.prava`).
- **Dopolnitev 26. 12.** (manjši in naravnejši šopi): na nezamrznjenih progah ni več stožcev, zvezdastih šopov in petstranih kupol, tudi na nizki grafiki ne. Trava je visoka do 0,6 m, grmi do 0,8 m; rastejo v skupinah po 1–4, gostota se spreminja po terenu (`skupina`), barva sledi tlom, del bilk je suhih. Vrste v `js/world-podrast.js`: trava, grmi, smrečice, snežne kope, praproti, agave (zadnji parameter `BT.tuft` in `BT.cushion`). Posamezno višjo rastlino graditelj posadi z `World.vrste.posadi(vrsta, x, y, z, r, h, barva)`; `false` pomeni staro obliko. Zasneženi gozd na Koliju ima svoje vrste (`zasnezena`, `zasnezenbor`, `tykky`) s sivo različico slike listja, da sneg na vejah ni rožnat. Stari stožci ostanejo samo na zamrznjenih progah (gora, furka, ouninpohja, vrsic, medvode).
  Z daljavo se šopi redčijo, zato ni vidnega roba. Na roko sestavljene rastline so zdaj prave vrste: drevesa in grmi na Pikes Peaku, macesni (Izoard, Katu), evkalipti (Cusco), palme, banane in drevesaste praproti (Canaries, Savusavu, Vaoala, Ghoufi), praproti (Tapini). Zelo temne krošnje posvetli `osvetli` (`js/world-vrste.js`). Obris listov v sencah dreves naredi `js/render-senca.js` (veja `grafika/svetloba-2512`); brez nje so sence polne.
- **Dopolnitev 27. 12.** (NIZKA: stara drevesa, nova podrast): na nizki stopnji podrobnosti (`LOD.tier === 0`) drevesa in grmi ostanejo stare oblike (`brez` v `js/world-vrste.js`); šopi trave in nizka podrast so novi tudi tam. Razlog je čas slike na istem stroju: z novimi drevesi je bila NIZKA 20–30 % počasnejša (Nürburgring, Kanarski otoki, Koli), samo s slikami dreves še 5–15 %; s starimi drevesi in novo podrastjo je razlika 0–3 % (v šumu meritve), klicev risanja in oglišč je manj. Navedbe zgoraj o drevesih pri nizki podrobnosti veljajo samo, če se ta izklop odstrani.
- **Dopolnitev 28. 12.** (proge z novim videzom, veja `grafika/rastje-main-2812`): kjer ima proga v potrjenem novem videzu svoje rastje ob cesti, ostane njeno. V `js/data/vrste.js`: `staro` (Aguascalientes, Biķernieki, Canaries, Ella, Hakone, Katu, Killar, Koli, Koror, Llogara, London, Pikes Peak, Porto Moniz, Sa Calobra, Spielberg, Tatev, Vaoala; šest od teh od 30. 12., po svežnjih 11 in 12) pusti celo progo tako, kot jo je naredil nov videz, `lastnaPodrast` (Balea, Caracoles, Hiva Oa, Luanda, Lusail, Montréal, Portobelo, Quezaltepeque, Santo Antão, Zandvoort) pusti vse šope, grme in lise proge, `lastnaTla` (Bathurst, Lombok) samo lise golih tal. Rastline na tleh nosijo `material.userData.noVz`, da jih vzmetenje ne šteje za tla. Seznam vrst je v `tests/podatki/vrste.json` (`node tests/vrste.test.js --zapisi <id,id>`, prej poglej slike).
- **Dopolnitev 29. 12.** (popravki po pregledu):
  - Šop, ki bi segel čez rob asfalta, se zoži do roba; če bi od njega ostalo manj kot 60 %, ga ni (`obCesti` v `js/world-podrast.js`). Mostovi in nadvozi (več kot 2,5 m višinske razlike) ne štejejo.
  - Pikčasti prehod drevesa je na SREDNJI dolg 4 m (prej 8), na VISOKI 8 m; najprej se čez obliko izriše cela slika, šele nato oblika izgine, zato skozi krošnjo ne vidiš. Klicev risanja in oglišč je enako.
  - Zrnat rob na oddaljenem grmu v senci (Vaoala, levo od štarta) je šum sence, ne prehod; ostane.
  - Živali in stvari ob cesti (`js/world-zivali.js`): gozd zanje štejejo drevesa po višini stare oblike (`position.visina`), sicer jih je bilo na Tatevu nekaj sto premalo in dve živali manj. Zdaj jih na SREDNJI ni nikjer manj kot brez rastja: Llogara 62 in 62, Portobelo 8 in 14, Tatev 9 in 9, stvari na Bikernieki 17 in 19; najbližje robu so 4 m. Višja števila (94, 29, 25) je dal stari `tests/lib/svet.js`, ki je datoteko proge naložil zadnjo.
- **Primerjava:** `?vrste=0` pokaže staro obliko, `?podrast=0` samo staro podrast.
- **Nova proga ali nova oblika:** podpis je `f<trikotniki>v<oglišča>` stare oblike (`mere` v `js/world-vrste.js`); vpiši ga z vrsto v `js/data/vrste.js`. Brez vpisa ostane stara oblika.
- **Testi:** `props`, `propsHash` (trki), `floor` in `crowd` se ne spremenijo; prstni odtisi `world` (mreže, oglišča, skupine) se, zato je ob združitvi potreben nov golden.
