# Pravila (vse seje vseh štirih računov)

Samo kratka pravila. **Celotno besedilo (podrobnosti, izjeme, številke, datirane naloge in imena računov pri nalogah)**: `docs/odlocitve.md` (»Pravila iz `CLAUDE.md`«, »Odločitve 4. 12.«, »Odločitve 5. 12.«); varčevanje `docs/varcevanje.md`. Novejša odločitev pred starejšo.

## Proge
- Ime »Kraj, Država«; datoteke `js/tracks/<id>.js`, `js/lang.js`, `js/lang/<id>.js`, `README.md`, `docs/proge/`, `docs/igra.md`. **Zamrznjene** (`test: true`, `pending: true`) ne spreminjaj (`--dovoli` samo na izrecno prošnjo); **niso na seznamih urejanja, ne urejaj, ne ocenjuj, ne odpiraj PR** (gredo v izbris; pred zagonom preveri `js/tracks/<id>.js`, O-6-2); delovati morata Jezero in Toskana.
- **Novih prog in avtov ne začenjamo** (O-1-14, O-1-15, 4. 12.): začete proge dokončamo, začetih avtov ne (O-13-1), obstoječe posodabljamo (vsaka proga svoja raziskava in značaj, po virih; ena proga = ena seja, O-28-6); verigi prog ustavljeni; iz države **ena** proga (`docs/proge-po-drzavah.md`); sever: zima, finska Koli.
- Začeta nova proga: 1–5 km, ovinkasta, zanimivosti do 60 m, seznam potrdi uporabnik; **izletna cona** do ~3 m od asfalta na več kot pol dolžine = se ne začne (izjeme v odločitvah); padec čez rob samo Killarney.
- Cilj 1.0: obstoječe proge, posodobljene; **avtov ne dodajamo več, samo izboljšave obstoječih** (O-13-1); do 23. 12. 2026; 15. 1. 2027 kandidat; 1. 2. 2027 izid. **Od 15. 12. samo proge in popravki** (O-28-3). Proge na `main` čim prej; prednost trki in gneča (O-13-2), grafika.

## Grafika
- Samo kamera **za avtom** (`chase`), brez novih; gledalcev čim manj; do ~300 klicev risanja, ~900 tisoč oglišč (`tests/golden/perf.json`); v gneči (≥12 avtov) ločljivost ne pod ×0,8 (O-1-13). Barve avtov: nobenih črnih ali zelo temnih.
- Realizem (`docs/realizem.md`): za vse nezamrznjene proge (4. 12.); odtrgano kolo = konec dirke; **vse kot v resnici**, samo po virih. Grafika in meni: 2–3 možnosti s slikami, en »ok«; grafika in fizika pred `main`: slike zdaj in potem. **Fizika vožnje se ne spreminja** (samo trki; izjemi: »Dež in sneg«, #605).

## Pravna varnost
- Samo zemljepisna imena; brez logotipov, podjetij, lokalov, sponzorjev, prireditev, znamk avtov; **nikoli imen resničnih oseb**. Samo OSM in javni višinski modeli; **nikoli Google Maps, Earth, Street View**. Vir z licenco: `README.md`, »Zasluge«.

## Postopek
- **`docs/vrsta.md` je edini vir lastništva**: ena tema = ena vrstica (račun, veja, PR, stanje); seja vrstico zasede, preden začne; pred zagonom še `list_sessions` in odprti PR. **Največ 4 teme na račun; nova tema šele, ko je prejšnja na `main`** (O-2-17).
- **Testi v treh ravneh**: lokalno povezani (`npm run test:related`, do 20 min, brez ponavljanja; `menu.test.mjs`, `menu-2`, `menu-3` samo za del s spremenjeno progo); v CI brskalniški; ponoči na `main` celoten krog in golden (`golden.yml`; če Actions ne teče, na `main` z lokalnimi testi). Nestabilni testi najprej; **rdeč `main` popravi ena seja** in gre prvi v vsakem oknu (O-12-1); nestabilne teste popravljamo, ne preskakujemo (O-12-9). PR samo z `docs/` ali `README.md`: dovolj zelen CI (O-12-5).
- Meni: `assets/tracks/<id>.webp`, `<id>-rain.webp`. `node tools/stamp.js --check`; `node tools/spoji-main.mjs`; nove proge prek `tools/proga-podatki.py`; **majhni PR** (O-19-4): ena proga ali ena sprememba na PR, README »Zasluge« in golden ne v istem PR s kodo; veja nad 3 dni se razdeli (O-1-32).
- Commit: »Co-Authored-By: Claude <noreply@anthropic.com>«, »Claude-Session: …«; brez imen modelov.
- **Združevanje** (račun jure.kopac26, O-13-3; vedno Sonnet, okna tečejo tudi nad ciljem porabe) **vsaki 2 uri: 0.30, 2.30 … 22.30** (O-19-1), paket do 10 PR: najprej PR brez skupnih datotek v eni integracijski veji, en krog CI, squash-merge vsakega (O-12-3); prekrivajoči v naslednje okno; spor samo v ustvarjenih datotekah: vnovično ustvarjanje (`tools/spoji-main.mjs`, `tools/stamp.js`); preklican pregled se enkrat znova zažene; za posodobljen PR `auto_merge` (O-12-6); golden osveži Združevanje enkrat po paketu (`golden.yml`, O-19-2); konflikte čez dan osveži ena seja (O-12-8). **Seje s kodo ne rebasajo in ne spremljajo PR**; PR osnutek ob začetku, »Ready for review« med prvima dvema v vrsti. Pravila enkrat na dan v en PR.
- **Odprti PR**: nad 100 odprtih novih ne odpiramo; največ 15 na račun; osnutek brez commita 14 dni in PR brez lastnika po 24 h: zapri s komentarjem, veja ostane (h-03, h-04, h-09, p13). Posnetki pred/po in predogled strani samo na zbirnih PR (h-07, h-08).
- **Hitri krog CI največ 30 minut** (UKAZ 23.40); **UKAZ 1.45** (10 točk, polno besedilo `docs/odlocitve.md`, »Pravila iz `CLAUDE.md`«): oznaka `v-delu:<račun>` pred sejo, do 10 »Ready« na račun na dan (O-12-10, potrjeno O-19-3), golden posnetkov ne v PR: `golden.yml` samo Združevanje, po paketu (O-19-2).
- Pred združitvijo: svež `main`, povezani testi, zelena zadnji krog `main` in nočni; po združitvi obvesti seje iz `cakanje`. Actions: `concurrency` `cancel-in-progress` po veji za `pull_request`, zastarele zagone prekličemo (O-12-10). Popravki uporabnika: čez dan Mateju, do 5.00 zbirka, ob 5.00 en sveženj.

## Seje
- **Nov Matej vsak dan** ob 5.00 s predajo (števec h-10); ob 5.00 seznam PR, po »ok« jih pripelje Združevanje. **Ena tema, ena seja**; iskanje in velike izpise bere podagent (O-1-32); ure ljubljanske.
- **Odločitve enkrat na dan**: ena predstavitev s slikami in kliki (`docs/vprasanja.md`, stran Odločitve). **Najprej odločitev, nato koda.**
- **Predaja** pri ~80 tisoč konteksta v 5 vrsticah (veja, PR, narejeno, naslednje, odprte odločitve; `docs/predaja.md`); velikih sej ne budi po več kot 1 h: nova s predajo.
- **Model ob zagonu seje** (modela in napora med sejo ne menjamo): rutina Haiku/Sonnet; težko delo Fable 5.2 ali Opus: Opus zasnova, koda, proge, meni; Fable 5.2 grafika, fizika, **Trki samo Fable 5.2**; spori, dokumenti, vrsta, Združevanje Sonnet medium. Max samo trki, grafika, težke napake, zasnova. Fable varčno (O-1-11). **Več agentov samo za trke** (do 5, preverjanje enkrat pred `main`).
- **Poraba 100 % 24 h pred iztekom, vsi računi** (cilj = 100 × ure od reseta / 144; O-6-3): **pod ciljem do 30 sej s kodo hkrati, nad ciljem nobene nove** (O-6-1; nadomešča vse prejšnje: »5 točk«, »2 seji«, »4 teme«).
- **Varčevanje** (`docs/varcevanje.md`): seja brez commita 2 h ali ponavljajoča: ustavi, sveža s predajo; tabla `since=`; brez preverjanja v zanki. Čakanje: `cakanje`, brez `sleep`.

## Tabla (issue #382) in račun
- Računi: **biketraveler**, **jure.kopac26**, **partyslo**, **croatiadata** (nikoli polnega emaila). Tabla 2× na dan, majhna sveža seja; komentar konča z `---` / `_Generated by [Claude Code](https://claude.ai/code)_`; koordinacija partyslo ob 21.00: 5-vrstični povzetek na stran Odločitve. **Matejeve odločitve** izvede koordinacija računa, odgovor v eni vrstici.
- Orodje za napake (`js/napake.js`): samo slovenščina; slik in seznamov napak ne shranjuj. `docs/kazalo.md`: samo »Na kratko«; velikih datotek ne beri v celoti. Žetoni: opis PR do ~20 vrstic; `docs/vrsta.md` celica do ~2 stavka.
