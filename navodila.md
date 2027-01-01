# Navodila za seje partyslo, 1. 1. 2027

Napisala koordinacija partyslo po naročilu uporabnika in seznamu na tabli (issue #2406, komentar 8266718805). Ure so ljubljanske (UTC + 1).
Besedilo svoje naloge (P-številka) preberi tam: `gh api repos/jurekopac26-beep/dirkaska-igra/issues/comments/8266718805 --jq .body`. Preberi samo svojo vrstico, »Pravila M« (samo kariera) in razdelek NOVA RAZPOREDITEV RAČUNOV. Seznam vseh nalog in datotek: `seznam.md` na tej veji.

## Veja in nalaganje
- Izhodišče je `zbirna/krog16` (že izvlečena). Delaš samo v svoji veji iz začetnega sporočila. Na `main`, `zbirna/*` in tuje veje ne nalagaš. Novih PR ne odpiraš. Vej in PR ne brišeš, brez force-push.
- Nalagaj vsakih 15 minut, samo delujoče stanje. Račun lahko obstane kadar koli: kar ni naloženo, je izgubljeno.
- Če rabiš novejše stanje, združi `zbirna/krog16`, ne `main`. Plitev klon pred združevanjem dopolni (`git fetch --unshallow` ali dovolj velik `--depth`).
- `docs/vrsta.md` ne spreminjaj: lastništvo za ta dan je v `seznam.md`, vpis na tablo naredi koordinacija. Na tablo ne piši.

## Meje dela
- Najprej ponovi vsako napako na `zbirna/krog16`; posnetki uporabnika so lahko iz starejše igre. Če je že odpravljena, to dokaži (test ali slika), zapiši in pojdi naprej.
- Spreminjaš samo datoteke svoje naloge. Pri skupnih datotekah (`js/core.js`, `js/render.js`, `js/game.js`, `js/garage*.js`) samo svoj del, majhne spremembe, brez preoblikovanja in brez premikanja tuje kode. Če rabiš del druge naloge, to sporoči koordinaciji.
- Fizike vožnje, širine in poteka cest ne spreminjaj, razen v nalogah, kjer je izrecno: P11, P12, P13, P14, P15, P17, P20, P21, P22, P24.
- Golden posnetkov ne osvežuj (to dela jure.kopac26); zapiši, katere vrednosti se spremenijo.
- Pravno: brez logotipov, znamk, podjetij, sponzorjev in imen resničnih oseb. Viri samo OSM, javni višinski modeli in drugi dovoljeni viri z licenco (`docs/realizem.md`); nikoli Google Maps, Earth, Street View. Barve avtov nikoli črne ali zelo temne. Besedila v igri slovensko in angleško.
- V commitih, na GitHubu in v slikah: brez emailov, imen oseb, imen modelov, odstotkov porabe in povezav na pogovore v besedilu (samodejna vrstica ob commitu je v redu).
- Omejitev 30 sej in ciljev porabe iz `CLAUDE.md` danes ne upoštevaj; drugo velja.

## Testi in slike
- `npm run test:related` in testi svoje naloge; počasne razdeli in poženi vzporedno, a ne preobremeni stroja. Rdeč test najprej preveri na izhodišču: če je rdeč že tam, to zapiši.
- Nov videz: slike prej in potem z istih mest (Playwright, kamera za avtom, deviceScaleFactor 2), na vejo `slike/<ime tvoje veje brez predpone mape>`, samo slike (osirotela veja), v `slike.md` ena vrstica na par. Vsako sliko si tudi sam oglej, preden jo oddaš.
- Brez zatikanja na NIZKI; meje risanja iz `tests/golden/perf.json` ostanejo.

## Sporočila koordinaciji
- `send_message` na session_id `session_01WbgGzrECXCENaASPtJKy7g`, samo ko: končaš nalogo ali krog, potrebuješ odločitev uporabnika, ali stojiš. Največ 6 vrstic: naloga; veja; polni SHA; narejeno; manjka; testi zeleni/rdeči; veja in imena slik. Vmesnih poročil ne pošiljaj.
- Vprašanje za uporabnika pošlji s slikami in 2–3 možnostmi, nato takoj nadaljuj z delom, ki ni odvisno od odgovora.
- Kar odkriješ v skupni kodi ali tuji nalogi, pošlji v eni vrstici ob koncu, ne popravljaj sam.
- Pomožnih agentov ne zaganjaj za delo, ki ga narediš sam.

## Ure
- Urnik (s table ob 4.35): polno delo do 10.00; od 10.00 nič večjega na novo, samo dokončanje in testi; ob 11.00 mora biti vse naloženo in predano (veja, polni SHA, testi, slike). Od 11.30 do 18.00 samo popravki po združevanju in odgovorih uporabnika.

## Grafika prog (P18)
- Ena proga, ena seja. Spreminjaš samo `js/tracks/<id>.js` (videz, ne potek in širina), `js/world-<id>*.js`, druge datoteke, ki jih naloži samo tvoja proga (najdi jih v kodi), njen test, `docs/proge/<id>.md`. Kar rabi skupno kodo, sporoči.
- Predmetov ob progi (klopi, table, koši, količki), gledalcev in parkiranih avtov se ne dotikaj: P11, P12, P16.
- Najprej preveri, ali za progo že obstaja novejše delo: `git ls-remote --heads origin | grep -i <id>` (posebej veje z decembra 25.–31.). Kar je uporabno in še ni v `zbirna/krog16`, prenesi; kar je že notri ali preseženo, pusti.
- **Najprej popravki svoje proge** (če so v začetnem sporočilu), nato videz.
- **1. krog, do 3 ure:** primerjaj progo z dovoljenimi viri na vsaj 8 mestih, izberi 3–5 največjih razlik do resnične proge in jih popravi: podlaga in rob ceste, rastje po vrstah, skale in zemlja, stavbe in ograje, svetloba in daljava.
- **Sprememba ob 3.25 (odločitev uporabnika): najprej 1. krog na vseh progah.** Po 1. krogu naloži, sporoči in končaj. 2. krog začneš šele na sporočilo koordinacije, tudi če začetno sporočilo seje pravi drugače.
- Ena seja sme voditi do 3 proge s pomočniki samo, če ji koordinacija to naroči.
- Vsak krog: slike prej/potem z istih mest. Na `main` gre šele po potrditvi uporabnika.

## Sporočila koordinaciji (sprememba 1. 1. ob 03.29)

Javi samo konec, zastoj ali vprašanje, v največ 3 vrsticah, brez vmesnih poročil. Konec: naloga, veja, polni SHA, zeleni testi, veja s slikami. Vprašanje: kratko, možnosti A/B/C, priporočilo, slike na `slike/<naloga>`. Zastoj javi tudi, če potrebuješ datoteko, ki jo ureja druga seja. To velja pred starejšim pravilom o 6 vrsticah.

## Pred začetkom vsake naloge (navodilo uporabnika)

Preveri `origin/main` in `origin/zbirna/krog16`, ali je naloga ali njen del že narejen. Če je, to samo javi in ne delaj znova. Slike naložiš na `slike/<ime svoje veje brez predpone>`; to je uporabnik izrecno naročil za vse naloge.

## Tempo (usmeritev s table ob 4.00)

Podagenti samo tam, kjer res skrajšajo delo; vsak test enkrat, brez ponavljanja celotnih krogov; slike samo za zbirno kartico prej/potem. Seje prog končajo 1. krog in predajo, 2. kroga ne začenjajo.

## Brezplačne proge: več krogov grafike (odločitev uporabnika ob 6.14)

Velja samo za chapman, monaco, pikes (z različico pikesg), zurich, koror, tapini, spa in mapileng; za vse druge proge ostane samo 1. krog. Zanje preklicuje pravilo »2. kroga ne začenjajo«.

- Po 1. krogu takoj nadaljuj z 2., nato 3. krogom in naprej, do 10.00. Na potrditev slik ne čakaj; če uporabnik želi popravek, ga dobiš in ima prednost.
- Vsak krog: primerjaj progo z dovoljenimi viri na vsaj 8 mestih po celi progi, izberi 3 do 5 največjih preostalih razlik do resničnega kraja, take, ki se vidijo s kamero za avtom med vožnjo. Ne ponavljaj že popravljenega. Preglej tudi dež, noč in NIZKO.
- Vsak krog je zaključen commit s testi, naložen in javljen s polnim SHA, da se lahko sprejme ali zavrne sam zase. Oddani SHA prejšnjega kroga ostane veljaven.
- Slike vsakega kroga: 3 do 6 parov (prej je prejšnji krog) na isto vejo slik, imena `k2-…`, `k3-…`, razdelek v `slike.md`.
- Fizika, širina in potek ceste ostanejo; meje grafike (klici, oglišča, pomnilnik) morajo držati v vsakem krogu.
- Od 10.00 samo dokončanje začetega kroga in testi, ob 11.00 predaja.
