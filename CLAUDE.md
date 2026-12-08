# Pravila (vse seje vseh štirih računov)

Samo kratka pravila. **Celotno besedilo vsakega razdelka (podrobnosti, izjeme, številke)**: `docs/odlocitve.md`, »Pravila iz `CLAUDE.md`«; starejša `docs/pravila-podrobno.md`, citati `docs/odlocitve.md`, varčevanje `docs/varcevanje.md`. Novejša odločitev pred starejšo.

## Proge
- Ime »Kraj, Država«; datoteke: `js/tracks/<id>.js`, `js/lang.js`, `README.md`, `docs/proge/`, `docs/igra.md`.
- **Zamrznjene** (`test: true`, `pending: true`) ne spreminjaj (`--dovoli` samo na izrecno prošnjo); delovati morata Jezero in Toskana.
- **Nove proge se ne začenjajo** (O-1-14, 1. 12.): začete dokončamo, obstoječe posodabljamo (vsaka svoja raziskava in značaj, po virih).
- Iz države **ena** nova proga (`docs/proge-po-drzavah.md`, tudi odprti PR); sever: zima, finska Koli.
- Nova proga: 1–5 km, ovinkasta, zanimivosti do 60 m, seznam potrdi uporabnik; **izletna cona** do ~3 m od asfalta na več kot pol dolžine = se ne začne (izjemi: mestne proge, Kali Gandaki, Musandam, Limalimo, Darvaz; še Envalira, Tapini, Mapileng, Sa Calobra, Tianmen, O-2-1). Padec čez rob samo Killarney.
- **Verigi prog** (`docs/gorske-proge.md`, `docs/nove-proge.md`) ustavljeni (O-1-14, 1. 12.).
- Avti: novih ne začenjamo; dokončaj začete (#1302), nato samo izboljšave obstoječih (O-1-15).
- Cilj 1.0: **obstoječe proge, posodobljene** (prej 70 prog), **50 avtov**; do 1. 1. 2027 (O-8-1; prej 23. 12. 2026); 15. 1. 2027 kandidat; 1. 2. 2027 izid.

## Grafika
- Samo kamera **za avtom** (`chase`), brez novih; gledalcev čim manj; do ~300 klicev risanja, ~900 tisoč oglišč (`tests/golden/perf.json`); v gneči (≥12 avtov) ločljivost ne pod ×0,8 (O-1-13).
- Realizem (`docs/realizem.md`): paketi samo 15 pravih prog; odtrgano kolo = konec dirke. **Vse kot v resnici**: samo po virih.
- **Barve avtov**: nobenih črnih ali zelo temnih.
- Grafika in meni: 2–3 možnosti s slikami, en »ok«; grafika in fizika pred `main`: slike zdaj in potem.

## Pravna varnost
- Samo zemljepisna imena; brez logotipov, podjetij, lokalov, sponzorjev, prireditev, znamk avtov; **nikoli imen resničnih oseb**. Samo OSM in javni višinski modeli; **nikoli Google Maps, Earth, Street View**. Vir z licenco: `README.md`, »Zasluge«.

## Postopek
- Meni: `assets/tracks/<id>.webp`, `<id>-rain.webp`; `node tests/browser/menu.test.mjs`. `node tools/stamp.js --check`; `node tools/spoji-main.mjs`; golden samo z `golden.yml` v Actions (O-1-32).
- Commit: »Co-Authored-By: Claude <noreply@anthropic.com>«, »Claude-Session: …«; brez imen modelov.
- Lokalno `npm run test:related` brez ponavljanja, do 20 min (brskalniški v CI); nestabilni testi najprej; veja nad 3 dni se razdeli (O-1-32); celoten krog samo na zbirnih vejah (ena na temo, en pregled) in ponoči samo na `main`; rdeč zjutraj najprej popravi ena seja, šele nato združevanje (O-1-14). Nove proge prek `tools/proga-podatki.py`.
- PR osnutek ob začetku; »Ready for review« med prvima dvema v `docs/vrsta.md`; **Združevanje vodi seja Združevanje**, seja s kodo se ne naroči na PR. Pravila enkrat na dan v en PR.
- **Delo v obstoječi PR teme** (O-8-2, od 9. 12. 5.00): seja najprej poišče odprti PR svoje teme (zbirna veja ali PR iste proge) in doda commite tja; nov PR samo, če ga tema nima. Na veji naenkrat ena seja (ZAČETEK v pošti = zaklep); dodelava proge = ena seja ali deli (zvok, kamera, tribune, osvetlitev, meni) na vejah `dodelava/<id>-<del>` v istem PR (O-8-4).
- **Dodelitev** (O-8-4): račun dela samo naloge, ki mu jih Matej dodeli v pošti; vsaka proga ima lastnika (`docs/dodelava-prog.md`); pred ZAČETKOM obvezno `node tools/preveri-temo.mjs <proga> --racun <ime>`; ob :50 seznam sej v odgovoru UKAZ; zastareli `v-delu` (24 h) sprosti `tools/sprosti-v-delu.mjs`.
- Največ 6 odprtih tem (V16: pri računu z do 30 sejami 10, predlog); **sej s kodo hkrati na račun (O-8-3, velja takoj): pod ciljem porabe 30; nad ciljem 0–3 točke 10, 3–5 točk 5, 5–8 točk 3, 8 ali več vedno 2**; pred zagonom `list_sessions`, odprti PR.
- Pred združitvijo: svež `main`, povezani testi, zelena zadnji krog `main` in nočni; rdeč `main` najprej popravi; po združitvi obvesti seje iz `cakanje`.
- **Pretok (O-8-6, O-8-7, O-8-8, Matej 8. 12. 21.25 in 21.35)**: »Ready« = zrel za sveženj; Združevanje vsak dan vzame 10 najzrelejših na `zbirna/svezenj-<datum>`, en krog, **en golden na sveženj**; posameznih pripravljenih PR ne testiramo znova. **Nad 40 pripravljenih PR noben račun ne označi novega »Ready«.** Vrsta CI nad 30 ali najstarejši nad 6 h: nobenega novega »Ready« in golden (seje v osnutkih do meje porabe smejo); vrsta nad 10: brez pushev v pripravljene PR. Rdeč `main` = stop, popravek ima prednost v CI, dodeli ga Matej v 30 min. Osnutek brez commita 7 dni se zapre (veja ostane). Delo iz `docs/delo.md` (zaklep ob prevzemu, rezerva); »čaka« = naslednja naloga; vprašanja enkrat na dan v enem svežnju.
- Popravki uporabnika: čez dan Mateju, do 5.00 zbirka, ob 5.00 en sveženj. **Najprej odločitev, nato koda** (stran Odločitve).

## Seje
- **Nov Matej vsak dan** ob 5.00 s predajo; ob 5.00 seznam PR, po »ok« jih pripelje Združevanje. Ena tema na sejo; vprašanja na stran Odločitve (`docs/vprasanja.md`); ure ljubljanske.
- **Ena tema, ena seja**: Matejeve odločitve iste teme v eno sejo; iskanje in velike izpise bere podagent (O-1-32). **Predaja pri ~80 tisoč konteksta**; velikih sej ne budi po več kot 1 h: nova s predajo.
- **Model**: Opus zasnova, koda, proge, meni; Fable 5.2 grafika, fizika; **Trki samo Fable 5.2**; **rutina samo Haiku/Sonnet**; spori, dokumenti, vrsta, Združevanje Sonnet medium. Modela in napora ne menjaj; max samo trki, grafika, težke napake, zasnova. **Težje delo na Fable 5.2, dokler je Fable več kot 5 točk pod vsemi modeli** (od 18. 11.). **Fable vedno dovoljen na vseh računih, tudi nad ciljem** (O-8-5; O-1-11 ne velja več). Koordinacija ob zagonu preveri model in napor.
- **Več agentov samo za trke** (do 5, preverjanje enkrat pred `main`).
- **Poraba 100 % 24 h pred iztekom**: število sej po O-8-3 (pod ciljem 30 … 8 ali več nad ciljem 2); manjkajoče zaženi takoj; postopek (meritve, napoved, varovalka, opravilo računa ob :50, delitev dela): `docs/poraba-postopek.md`.
- **Varčevanje** (`docs/varcevanje.md`, »Varčevanje 17. 11.«): seja brez commita 2 h ali ponavljajoča: ustavi, sveža s predajo; tabla `since=`; brez preverjanja v zanki; deset pravil 22. 11. (`zetoni-5`: zastareli PR, slike enkrat na skupino, vprašanja enkrat na dan).
- **Fizika vožnje se ne spreminja** (samo trki; izjemi: »Dež in sneg«, #605).
- Čakanje: `subscribe_pr_activity`; drugo `cakanje`; brez `sleep`.

## Tabla (issue #382) in račun
- Računi: **biketraveler**, **jure.kopac26**, **partyslo**, **croatiadata** (nikoli polnega emaila). Tabla 2× na dan (croatiadata 2.15, 8.15, 14.15, 20.15), majhna sveža seja; komentar konča z `---` / `_Generated by [Claude Code](https://claude.ai/code)_`. **Koordinacija partyslo ob 21.00: 5-vrstični povzetek na stran Odločitve.**
- **Matejeve odločitve** (»Matej (jure.kopac26)«, OWNER) izvede koordinacija računa, odgovor v eni vrstici.
- **jure.kopac26**: do reseta brez sej s kodo; po resetu v nedeljo 22. 11. ob 10.00 **največ 2 seji, samo Trki #608** (Fable, max; zažene opravilo po urniku). Delo prevzeli: partyslo Združevanje in proge, biketraveler #569 pred Trki, grafika in fizika, croatiadata #679, #663, #688, #672, #657, #666.
- **Dodelava prog** (O-28-6): ena prava proga = ena seja z lastno raziskavo kraja; stolpec »Račun« v `docs/dodelava-prog.md`; po 15. 12. samo proge in popravki (O-28-3); Giza 5–10 km (O-28-5).
- **Proge na `main` čim prej**; nova mapa in misije do 2.0 zaustavljene. **Prednost: fizika (trki), grafika**. **Vsaka proga svoja raziskava in značaj.**

## Kje je kaj
- Orodje za napake (`js/napake.js`): samo slovenščina; slik in seznamov napak ne shranjuj.
- `docs/kazalo.md`: samo »Na kratko«; velikih datotek ne beri v celoti; proge `docs/proge-pregled.md`.
- Žetoni: opis PR do ~20 vrstic; `docs/vrsta.md` celica do ~2 stavka.
