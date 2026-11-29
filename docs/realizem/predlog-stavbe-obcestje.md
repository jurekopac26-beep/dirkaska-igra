# Stavbe in obcestje: pregled pravih prog in predlog

29. 11. 2026, stanje `main` 29. 11. Uporabnik je vprašal, kaj narediti, da bodo stavbe in drugi predmeti ob progah bolj podobni pravim. Dokument predlaga in zapiše uporabnikovo odločitev; koda igre ni spremenjena. Najprej odločitev, nato koda.

## Odločitev uporabnika (29. 11. 2026)
- **Vsaka proga posebej.** Stavbe in obcestje vsake proge zgradi njen PR Dodelave na roko, kot pri Pikes Peaku, in jih vključi v svojo oceno vrzeli. Skupnega graditelja za vse proge ne bo: točki 2 in 4 predloga odpadeta, točka 5 velja za vse stavbe ob progi.
- **Najprej dirkališča.** Tribune, boksi in stolpi po obrisih OSM (kot #713), nato obcestje (ograje, robniki, svetilke), kolikor ga OSM ima.
- Dirkališča so proge tipa »krog« v `docs/proge-pregled.md` brez zamrznjenih in brez cestnih krogov (Hakone, Hiva, Livorno), skupaj 23:
  - z vejo `dodelava/<id>` (20): Aguascalientes, Batangas, Bathurst, Biķernieki, Buriram, Kågeröd, Kildare, Lusail, Montréal, Nürburg, Pembrey, Quezaltepeque, Sakhir, Sepang, Silkeborg, Sosnová, Spa, Štajerska, Termas de Río Hondo, Zandvoort;
  - brez nje (3): Envalira (ledeno dirkališče), Lombok, Tuzla.
- S0 (#668) in veriga (#714, #713, #1052) ostanejo pri svojem vprašanju `realizem-s0-spa`. Predlog, da delo ne teče dvakrat: stavb Spaja in Štajerske, ki so že v #668 in #713, Dodelava ne gradi znova, dokler ni odgovora.
- Še velja: samo pravi podatki (točka 3), merjenje ter slike prej in potem (točka 7), meje in pravna pravila.

## Kako je bilo pregledano
- 69 pravih prog (brez `test: true` in `pending: true`); zamrznjenih predlog ne spreminja.
- Štetje ključnih besed v `js/world-<id>.js` in `js/world-<id>-*.js` (strehe, okna, balkoni, svetilke, znaki, ograje, robniki, drogovi, postaje, tribune, boksi) in odprti PR. To je groba mera, ne ogled vsake proge.
- Slike (kamera za avtom, ležeče): Spa pri 5282 m (`main` proti S0) in Livorno pri 600 m.

## Stanje
**Stavbe**
- Skupnega graditelja stavb na `main` ni. `js/world-stavbe.js` (S0, #668) ima atlas fasad, okna po nadstropjih, strehe iz skrilavca, strešnikov in pločevine ter dovoze in poti iz OSM. Uporabnik je 13. 11. odgovoril »2 · Popravi videz«; popravki so na veji, PR je osnutek in čaka »ok« na slikah Spaja (`realizem-s0-spa`).
- V `PROGE` je samo Spa; kompleti so za 7 držav (Belgija, Nemčija, Italija, Avstrija, Romunija, Čile, ZDA). Nanj čakajo #714 (Los Caracoles), #713 (tribune in boksi, Štajerska) in #1052 (hiše na terenu, 8 prog).
- Vsaka proga ima svoj graditelj, od Pikes Peaka (~550 KB) do Kolija in Tapinija (~1 KB). Šest prog nima lastnega modula (Bâlea, Canaries, Kotor, Mã Pí Lèng, Tatev, Vaoala); Pikes Peak na makadamu uporablja svet Pikes Peaka.
- 32 od 62 modulov oken sploh ne omenja; balkoni in napušči so redki. Višin je v OSM malo: Livorno 20 od 1442 stavb, Spa 23 od 86.
- Livorno je mestna proga: škatle s pasovi namesto oken, preproste strehe, na sliki brez pločnikov in svetilk.

**Obcestje**
- Ograje ima skoraj vsaka proga. V 15 modulih svetilke niso omenjene; robnike ali pločnike omenja 18 modulov, več kot dvakrat le 10. Postaje, drogovi z žicami in znaki (brez besedila) so neenakomerni.
- E0 (črte, obraba) je na `main`. Osnutki:
  - #657 Livorno: 118 stranskih cest, 146 svetilk, 47 postaj iz OSM;
  - #678: stranske ceste (Nürburg, Tianmen, Rio do Rastro);
  - #1018 (6 prelazov) in #1019 (Santo Antão): stranske ceste.

**Dodelava prog**
- Vejo `dodelava/<id>` ima 63 prog (29. 11.); analiza je v `docs/dodelava-prog.md` na veji `dodelava/analiza`. Merilo je Pikes Peak.
- Stavbe so le točka 5 (»samo tisto, kar ob cesti res stoji«); v oceni vrzeli skoraj niso ocenjene.

## Predlog
1. **S0 na `main`.** Potreben je »ok« na slikah Spaja (#668); brez tega stojijo #714, #713 in #1052.
2. **En skupni graditelj za vse prave proge.** *Odpade (odločitev 29. 11.).* Proga se vpiše v `PROGE` v `js/world-stavbe.js`, ta pa zamenja njene škatle.
   - Kompleti za vse države prog, združeni v okoli 15 slogov: sredozemski, alpski, severni, tropski s pločevino, puščavski, andski, vzhodnoazijski in drugi.
   - Vsak slog nastane po odprtih fotografijah (Wikimedia Commons, Mapillary); licenca se preveri za vsako fotografijo posebej.
3. **Podatki, nič izmišljenega.** `tools/proga-podatki.py` naj za vsako progo izvleče:
   - obrise iz OSM in Overture (brez Google Open Buildings), z `building:levels`, `height`, `roof:shape`, `roof:colour` in `building:material`;
   - višine iz odprtega LiDAR-ja (površje minus teren), kjer ta obstaja;
   - dovoze, poti in ograje iz OSM, kot pri Spaju.

   Kjer podatka ni, velja komplet kraja.
4. **Obcestje iz OSM z enim graditeljem.** *Odpade (odločitev 29. 11.): obcestje iz OSM gradi vsaka proga sama.*
   - Kaj: svetilke, robniki in pločniki, postaje, semaforji, drogovi in žice ter vrsta ograje (`highway=street_lamp`, `kerb`, `sidewalk`, `bus_stop`, `traffic_signals`, `power=pole`, `barrier=*`).
   - Oblike po državi; znaki brez besedila.
   - Osnova je #657 (Livorno), razširjen v `World.cesta` za vse proge.
5. **Značilne stavbe na roko**, samo kjer jih skupni graditelj ne zmore: 1–3 na progo do 60 m (cerkev, hotel na prelazu, stolp). Pravna ocena države velja kot v `docs/realizem.md`. *Po odločitvi 29. 11. gredo na roko vse stavbe ob progi.*
6. **Dirkališča.** Tribune, boksi in stolpi po obrisih OSM (kot #713) na vseh dirkališčih. *Prvo na vrsti (odločitev 29. 11.).*
7. **Merjenje.**
   - Test za vsako progo meri tri stvari:
     - kolikšen delež obrisov OSM do 60 m je v igri;
     - kolikšen delež ima višino in obliko strehe;
     - koliko svetilk ima OSM in koliko igra.
   - Najprej dirkališča (odločitev 29. 11.); vrstni red med njimi in pozneje določi to štetje: najprej proge z največ stavbami ob cesti.
   - Slike prej in potem: `node tools/shot.mjs <id> --m <s> --pred main`.

## Meje
- Ena tekstura in en material stavb na progo, cilj +0 klicev risanja (na Spaju izmerjeno +2) in do okoli 150 tisoč oglišč na progo. Preverja `tests/browser/perf.test.mjs`.
- Zamrznjene proge, fizika vožnje in kamera ostanejo, kot so. Brez imen, napisov in logotipov.
- Izvedba: grafika na Fable 5.2, zasnova na Opus (`CLAUDE.md`), v okviru dovoljenega števila sej s kodo.
