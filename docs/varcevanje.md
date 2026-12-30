# Varčevanje z žetoni · odločitve in postopki

Odločitve uporabnika 3. 11. 2026 na strani Odločitve (vprašanja `zetoni-1` do `zetoni-4`, povsod možnost 1; seja »Predlogi za prihranek tokenov«), odločitve iz drugih sej istega dne in odločitev 11. 11. 2026 »Vse štiri ukrepe« (spodaj). Kratka pravila so v `CLAUDE.md`, citati in zgodovina v `docs/odlocitve.md`, tu je, zakaj in kako.

## Kje gre največ (meritve 3. 11. 2026)

- **Dolg pogovor:** okno je 1 milijon žetonov, povzetek pa šele pri ~900 tisoč (Opus, prag 901.600) oz. 784 tisoč (Sonnet). Vsak korak seje znova prebere ves pogovor.
- **Bujenje po več kot 1 h:** predpomnilnik velja 1 h, zato poznejše bujenje plača ves pogovor znova po polni ceni.
- **Primer, seja zbiranja:** v 11 h 252 tisoč žetonov konteksta, 7,5 milijona prebranih iz predpomnilnika, 79 tisoč izpisanih, 3,03 USD po ceni API.
- **Spoji main:** v 7 dneh 59 združenih pull requestov in 222 spojev `main` v veje (68 zaradi žigov); vsak spoj na pripravljenem pull requestu sproži celoten krog na GitHubu (~70 min) in nova bujenja.
- **Poraba seje:** `get_session` → `external_metadata.usage` (`cache_read_tokens`, `cache_write_tokens`, `output_tokens`, `cost_usd`) in `external_metadata.context_usage.used_tokens`.

## Odločitve

| vprašanje | odločitev |
|---|---|
| `zetoni-1` | vseh pet predlogov brez izgube kakovosti (a–e spodaj), tudi model Haiku za obvestilo o vprašanjih |
| `zetoni-2` | napor max ostane za vso kodo (od 11. 11. 2026 privzeto high, spodaj); koordinacija, zbiranje in obvestila z naporom medium |
| `zetoni-3` | okno za povzetek 400 tisoč (od 11. 11. 2026 200 tisoč) |
| `zetoni-4` | svež `main` pred združitvijo brez novega kroga na GitHubu, če spoj nima sporov |
| »Uporabi vse tvoje predloge 1–8« (druga seja, PR #277) | predaja velike seje pri ~300 tisoč (od 11. 11. 2026 ~150 tisoč), pull requesti proti sporom in vrsta za `main` najprej, rezervna preverjanja enkrat na 8 h (prej 4 h), več agentov samo za težko delo, osnutek ob začetku dela kot seznam dela vseh računov, kratki izpisi, vprašanja samo na strani |
| »Dopolnitev« (druga seja) | koda max, rutina in koordinacija medium; kratki pogovori; manj slik; koordinacija na modelu Sonnet; majhne spremembe iste teme v en pull request |
| »Hitro združevanje« (druga seja) | po svežem `main` s spori samo v žigih, seznamih testov ali kazalu združi brez novega kroga; če `main` pade, ga popravi seja tega pull requesta |
| »Vse štiri ukrepe« (11. 11. 2026 ob ~00.40, prek Mateja, tabla #382, komentar 6782294421, točka b) | predaja velike seje pri ~150 tisoč, okno za povzetek 200 tisoč; `CLAUDE.md` z ~52 KB na ~15 KB (citati in zgodovina v `docs/odlocitve.md`; PR #651: ~18 KB, da ostane vsako pravilo); napor privzeto high, max samo za trke, grafiko, težke napake in novo zasnovo; tabla 4× na dan na račun v majhni sveži seji, stanje je zadnji lastni komentar; pravila enkrat na dan v en PR; potrditev uporabnika (»vseh 5 predlogov«) in peti predlog, pravila, ki ostanejo: `docs/odlocitve.md`, »Varčevanje z žetoni« |
| »Uporabi vse varcevalne ukrepe ki si jih predlagal« (11. 11. 2026 ob ~12.55, prek Mateja, tabla #382, komentar 6795249505) | vseh 8 ukrepov »Manj sklopov« (razdelek spodaj) |
| »uporabi vse 4« (12. 11. 2026 ob ~1.13, prek Mateja, tabla #382, komentar 6810475805) | koordinacija na Sonnetu v sveži seji, rutinske seje predaja pri ~80 tisoč; velikih sej ne budi po 1 h mirovanja; sredi seje ne menjaj modela ali napora; `CLAUDE.md` najmanj 25 % krajši (razdelek »Dražje seje«) |
| »Vse (priporočeno)« (12. 11. 2026 ob ~11.45, prek Mateja, tabla #382, komentar 6821467471) | varčevanje 2. del: predaja vseh sej pri ~80 tisoč, `CLAUDE.md` ~6 KB, tabla 2× na dan, grafika in meni z 2–3 možnostmi naenkrat, Trki do 5 agentov, rutina na Haiku/Sonnet (razdelek »Varčevanje 2. del«) |
| »Vse« (12. 11. 2026 ob ~19.20, prek Mateja, tabla #382) | varčevanje 3. del: krajši `docs/vrsta.md`, mehanski popravki prog na Sonnetu, grafika enkrat na progo na `main` (razdelek »Varčevanje 3. del«) |
| »Prosim v prihodnje vedno pazi da ne delamo dvojnega dela, varcuj s tokeni edino pri kvaliteti ne sparaj« (13. 11. 2026, v pogovoru z Matejem) | brez dvojnega dela: pred vsako temo, sliko ali maketo preveri odprte PR, veje, »Načrtovano«, tablo in obstoječe strani in pokaži, kar že obstaja; pri kakovosti se ne varčuje |
| »Potrjujem 1–4« (13. 11. 2026 ob ~4.40, v pogovoru z Matejem) | varčevanje 4. del: nov Matej vsak dan, pomočnik za velike izpise, dnevni sveženj »ok«, popravki naenkrat (razdelek »Manj sklopov 2. del«) |

V `CLAUDE.md` so združene v ena pravila: `zetoni-4` in hitro združevanje sta eno pravilo (Postopek); predaja velike seje je glavna pot, povzetek rezerva (Seje; od 11. 11. 2026 predaja pri ~150 tisoč in povzetek pri ~144 tisoč, prej ~300 in ~350 tisoč); napor medium za rutino in koordinacijo da okolje »Koordinacija« (spodaj); osnutek ob začetku dela nadomesti prejšnje »Pull request odpri samo, če …«.

## Manj sklopov (odločitev uporabnika 11. 11. 2026)
Manj sej in krogov testov za isto delo. Ukrepi:
1. **Grafika**: E (#657) ostane en sklop za vse prave proge; prvi seji S in G naredita sestavne dele, nato S in G v enem prehodu na progo; proge si jure.kopac26 (1., 3., 5. …) in partyslo (2., 4., 6. …) izmenjujeta po vrstnem redu v `docs/realizem.md`, zamrznjene se preskočijo; predelava novih prog po #569 ostane pri partyslo; seja dela do ~150 tisoč (`docs/realizem.md`, »Čas in vrsta«).
2. **#480 in 30 avtov KOLIBRI** v eni zbirni veji, na `main` ~25. 11. (prej #480 ~17. 11.) (`docs/vrsta.md`).
3. **Popravki Chapman (#654), Samsung (#656) in ikona** v enem PR; kar uporabnik ne potrdi, gre ven.
4. **Seja Združevanje na račun**: ko je PR pripravljen (povezani testi lokalno zeleni, predaja v opisu PR), se seja s kodo ustavi in se ne naroči na PR. Ena majhna seja Združevanje na račun (Sonnet, napor medium, okolje »Koordinacija«) čaka na teste in združi vse PR računa po vrsti. Rdeč test popravi nova seja s kodo po predaji (`CLAUDE.md`, Seje).
5. **Krajši dokumenti**: `docs/vrsta.md` samo tabela in pravila (zgodovina v `docs/arhiv/vrsta-zgodovina.md`); `docs/realizem.md` razdeljen po paketih (`docs/realizem/paket-e.md`, `-s`, `-g`, `-p`).
6. **Osnutki prog** se zaprejo, ko so v celoti v #569.
7. **Pregled z več agenti** enkrat na zbirno vejo, ne na vsak PR v njej.
8. **Matejevo poročilo**: vsak dan kratko (kaj je novo, kaj čaka na uporabnika); ob ponedeljkih celotno »Stanje« (6 delov, 10 predlogov) v tedenskem načrtu ob 10.40.

## Dražje seje (odločitev uporabnika 12. 11. 2026 ob ~1.13)
Ukrepi 1–3 iz komentarja 6810475805 (»uporabi vse 4«; ukrep 4 je krajši `CLAUDE.md`, `docs/odlocitve.md`, »Seje«):
1. **Koordinacija na Sonnetu v sveži seji s kratko predajo.** Rutinske seje (koordinacija, Združevanje, zbiranje) pišejo predajo pri ~80 tisoč konteksta (od 12. 11. 2026 ob ~11.45 tudi seje s kodo pri ~80 tisoč, razdelek »Varčevanje 2. del«): kratka predaja (kaj teče, kaj čaka, koga obvestiti), delo nadaljuje nova seja, stara se ustavi (odjavi PR, izbriše svoja opravila).
2. **Velikih sej ne budi po več kot 1 h mirovanja.** Predpomnilnik poteče po 1 h in bujenje bi ves kontekst prebralo na novo. Namesto »nadaljuj« začni novo sejo s predajo: isti model in napor, `source_url` in veja PR. Velja tudi za `send_later` in rezervno preverjanje.
3. **Sredi seje ne menjaj modela ali napora.** Za drug model ali napor začni novo sejo s predajo (primer: tema, ki preide s kode na grafiko ali fiziko).

## Varčevanje 3. del (odločitev uporabnika 12. 11. 2026 ob ~19.20)
»Vse«, prek Mateja, tabla #382; ocena ~5–8 % manj porabe brez izgube kakovosti (točke 1–3 predloga so že v »Varčevanje 2. del«):
1. **Krajši `docs/vrsta.md`**: celica v tabeli ima do ~2 stavka veljavnega stanja; starejše zapise (»Starejše«, »Prej«) seja, ki vrstico spremeni, premakne v `docs/arhiv/vrsta-zgodovina.md` in pusti sklic.
2. **Mehanski popravki prog na Sonnetu** (napor high): imena, oznake `test`/`pending`, slike za meni, dokumenti in prevodi; obremenitev, izletna cona, ograje in graditelji ostanejo na Opusu (ločena seja, predaja).
3. **Grafika enkrat na progo**: S in G (in predelava videza) samo na progah na `main`; proge v odprtih PR (#569, #494) dobijo grafiko šele po združitvi, ne pred njo in potem še enkrat.

## Varčevanje 2. del (odločitev uporabnika 12. 11. 2026 ob ~11.45)
»Vse (priporočeno)«, tabla #382, komentar 6821467471; cilj ~30–40 % manj porabe brez izgube kakovosti; velja takoj, vsaka koordinacija potrdi v eni vrstici:
1. **Predaja vseh sej (tudi s kodo) pri ~80 tisoč konteksta** (prej seje s kodo ~150 tisoč).
2. **`CLAUDE.md` pol krajši** (14,2 KB → ~6 KB): samo bistvo, podrobnosti v `docs/pravila-podrobno.md`, `docs/odlocitve.md` in tem dokumentu; pravila ostanejo ista.
3. **Tabla 2× na dan** (razdelek »Tabla«): biketraveler 6.15 in 18.15, partyslo 7.15 in 19.15, jure.kopac26 8.15 in 20.15.
4. **Grafika in meni:** vedno 2–3 možnosti s slikami naenkrat in en »ok«, ne popravek za popravkom.
5. **Trki:** delovni tokovi do 5 agentov (prej 10); preverjanje z več agenti samo enkrat, na koncu teme pred `main` (12. 11. ob ~22.00; prej dvakrat).
6. **Odpade** (popravek 12. 11. ob ~11.55, komentar 6821811805): proge ne po predlogi, vsaka proga svoja raziskava in svoj značaj; uporabniku je zelo pomembno, da si niso podobne.
7. **Rutina** (koordinacija, Združevanje, obvestila, zbiranje vprašanj) samo na Haiku/Sonnet; Opus in Fable samo za kodo.

## Tokovi v kosih (odločitev uporabnika 13. 11. 2026 ob ~16.45)
Uporabnik: »Naslednji poskus bi moral teči v kosih, ki se lahko nadaljujejo […] da se v prihodnje to ne dogaja več«. Povod: pregled #608 (6 pregledovalcev, ~2 h na 4 jedrih) se je dvakrat prekinil, preden je končal katerikoli agent; poraba ni dala rezultata.
1. **Kratki agenti:** agent v toku dela največ ~30 min. Dolge meritve in simulacije seja pred tokom požene enkrat sama, izpise shrani v datoteke, agenti jih samo berejo in preverijo.
2. **Največ 2 agenta hkrati** (stroj ima 4 jedra), skupaj do 5 na tok (»Manj sklopov«, točka 5): `pipeline` ali zaporedni kosi, da vsak končan agent obstane.
3. **Najdbe sproti v commit:** vsak agent zapiše najdbe v datoteko, seja jo takoj commita in potisne na vejo PR (`tools/<tema>/preverjanje/najdbe/<ključ>.md`). Ob prekinitvi tok nadaljuje z `resumeFromRunId` (ista seja) ali nov tok samo za manjkajoče ključe.
4. **Prekinjen tok se ne ponovi enak:** po prvi prekinitvi brez rezultata ga seja razdeli na manjše kose; po drugi se ustavi in javi na tabli.
5. **Brez motenj med tokom:** seji, ki ima tok v teku, druge seje ne pošiljajo sporočil s prioriteto `now`.

## Predlogi a–e (`zetoni-1`)

- **a · Krajši `CLAUDE.md`** (13,5 → 11,2 KB z novimi pravili iz teh odločitev; po združitvi s pravili drugih sej 16,7 → 12,9 KB): ven so šli končana veriga orodja za napake (»vseh 17 sklopov«, sklop 3b, »Oboje«), zgodovina pravil (»prej 5«, »nadomesti prejšnji«, datumi) in polja vprašanj (so v `docs/vprasanja.md`). Veljavna pravila so ostala.
- **b · Kazalo in arhiv:** `docs/kazalo.md` ima na vrhu razdelek »Na kratko« (prvih 25 vrstic, ~2,6 KB namesto 55 KB), ostalo seja poišče z grepom. Opisi končanih sklopov orodja za napake in pospešitev so v `docs/arhiv/orodje-za-napake-sklopi.md` (načrt 54 → 11 KB).
- **c · Iskanje po dolgih vrsticah:** `README.md`, `tests/README.md`, `docs/igra.md` in kazalo imajo vrstice do ~4.600 znakov, zato išči z omejeno okolico: `grep -noE '.{0,150}ime.{0,150}' datoteka`.
- **d · Čakanje brez pogostih bujenj:** zbirka `cakanje` (spodaj) in `CLAUDE.md` (Seje): vmesni dogodek CI dobi eno vrstico, lokalni testi v ozadju sejo zbudijo sami, na pripravljen pull request en potisk na krog popravkov.
- **e · Opravila za vprašanja:** obvestili tečeta na modelu Haiku in bereta samo odprta vprašanja (`query` z `where`); seja zbiranja bere do 25 sej in jo zamenja nova, ko kontekst preseže ~150 tisoč žetonov ali najpozneje po 2 dneh; pregled sej dela podagent (`docs/vprasanja.md`, Zbiranje, korak 9).

## Zbirka `cakanje` (stran Odločitve)

Seja, ki čaka na drug pull request ali na drugo sejo, se ne zbuja s preverjanjem. V zbirko `cakanje` na strani Odločitve svojega računa (seznam strani v `docs/vprasanja.md`) zapiše dokument (`ArtifactData` `set`; id npr. `pr-248-garaza`) in konča korak:

| polje | vsebina |
|---|---|
| `pr` | številka pull requesta, na katerega čaka (ali `null`) |
| `pogoj` | kadar ne čaka na pull request: kratko, na kaj čaka |
| `seja_id`, `seja` | čakajoča seja (sem gre sporočilo) in njen naslov |
| `kaj` | kaj bo seja naredila, ko je pogoj izpolnjen (en stavek) |
| `ustvarjeno` | čas ISO |

- Kdor pull request združi ali zapre: `ArtifactData` `query` zbirke `cakanje` z `where` `[["pr", "==", N]]`, vsaki najdeni seji `send_message` »PR #N je združen na main (ali zaprt): <kaj>« in dokument izbriše.
- Rezerva je zbiranje ob 10.30, 14.30 in 23.00 (`docs/vprasanja.md`, Zbiranje, korak 7). Na računu brez zbiranja seja doda rezervno preverjanje največ enkrat na 8 h.
- Seje drugega računa strani ne vidijo: tam čakanje pokrije zbiranje tistega računa.

## Napor: privzeto high, okolje »Koordinacija« (`zetoni-2`)

- **Privzeto high; max samo za trke, grafiko, težke napake in novo zasnovo** (odločitev uporabnika 11. 11. 2026 ob ~00.40, izbira »Vse štiri ukrepe«, prek Mateja, tabla #382, komentar 6782294421, točka b3; prej vsa koda max). `.claude/settings.json` ima `effortLevel` `high` in **nima** `env.CLAUDE_CODE_EFFORT_LEVEL`.
- **Seja z naporom max:** koordinacija ali seja, ki jo zažene, pokliče `create_session` z `effort` `max`. Napor seje velja pred `effortLevel` iz nastavitev; `max` se v `effortLevel` ne shrani, zato ga ima samo taka seja. Brez `effort` seja teče s high (ali z naporom, ki ga uporabnik izbere v aplikaciji).
- **Zakaj brez `CLAUDE_CODE_EFFORT_LEVEL`** (preverjeno 11. 11. 2026, Claude Code 2.1.322): spremenljivka iz nastavitev repozitorija ima prednost pred vsem drugim, tudi pred naporom seje (`effort` iz `create_session`, izbira v aplikaciji); takega CLI zavrne (»CLAUDE_CODE_EFFORT_LEVEL overrides effort for this session«). Seja PR s tem pravilom je bila ustvarjena s high (`get_session`: `session_context.effort_level` `high`), tekla pa je z max iz spremenljivke (`echo $CLAUDE_EFFORT` → `max`). Spremenljivka high bi enako zadržala na high tudi sejo z `effort` `max`, zato je ni.
- **Preverjanje v seji:** `echo $CLAUDE_EFFORT` pokaže napor, s katerim seja res teče; `get_session` pokaže samo napor, shranjen ob zagonu. Prva seja, zagnana z `effort` `max` po združitvi, to preveri in izid zapiše v »Stanje« spodaj.
- Delovni tokovi z več agenti (ultracode) tečejo samo za fiziko trkov in za neodvisno preverjanje pred združitvijo; grafika teče na Fable 5.2 z eno sejo, proge, meni, popravki in izbrisi na Opusu z eno sejo (odločitev uporabnika 10. 11. 2026 ob ~00.57; `CLAUDE.md`, Seje: »Proge in grafika«). Tok z več agenti porabi nekajkrat več kot navadna seja, zato je srednje velikosti (do 5 agentov od 12. 11. 2026, prej 10; preverjanje z več agenti enkrat, na koncu teme), rutinsko delo teh tem (spoj `main`, čakanje na teste, združevanje, opisi) pa ostane brez več agentov.
- Prejšnji način za koordinacijo, `.claude/settings.local.json` z medium, ne deluje: datoteka je v `.gitignore` in je v novem kontejnerju ni.
- Nastavitev `maxEffortLevel` napor omeji (tudi napor seje in `CLAUDE_CODE_EFFORT_LEVEL`); med datotekami nastavitev velja najnižja. Okolje »Koordinacija« jo z namestitveno skripto zapiše v `~/.claude/settings.json`, zato seje v tem okolju tečejo z medium, koda v okolju »Default« pa s high (z max, kadar ga seja dobi ob zagonu).
- **Uporabnik enkrat na vsakem računu**, kjer tečejo koordinacija ali zbiranje: v aplikaciji (meni okolja v naslovni vrstici seje) doda novo okolje z imenom `Koordinacija`, z enakim omrežjem kot »Default«, in v namestitveno skripto (Setup script) vpiše:

  ```sh
  mkdir -p ~/.claude && node -e 'const fs=require("fs"),f=process.env.HOME+"/.claude/settings.json";let s={};try{s=JSON.parse(fs.readFileSync(f,"utf8"))}catch(e){}s.maxEffortLevel="medium";fs.writeFileSync(f,JSON.stringify(s,null,2))'
  ```

- Potem: seja zbiranja se ob naslednjem krogu sama prestavi v okolje »Koordinacija«, z njo tudi obvestili (`docs/vprasanja.md`, Zbiranje, korak 9). Sejo »VSE SEJE«, seje, ki samo zaganjajo druge seje ali posredujejo sporočila, in seje samo za rutinsko delo (spajanje `main`, čakanje na teste, združevanje) odpre uporabnik oz. seja, ki jih zažene, v tem okolju (`create_session` z `environment_id` iz `list_environments`). Seje, ki pišejo kodo, ostanejo v »Default«.
- Preverjanje: v seji v okolju »Koordinacija« `cat ~/.claude/settings.json` pokaže `"maxEffortLevel": "medium"`.

## Okno za povzetek (`zetoni-3`; od 11. 11. 2026 200 tisoč)

- `.claude/settings.json`: `env.CLAUDE_CODE_AUTO_COMPACT_WINDOW` `200000` (odločitev uporabnika 11. 11. 2026 ob ~00.40, komentar 6782294421, točka b1; prej `400000` po `zetoni-3`, pred tem okno 1 milijon).
- **Prag:** CLI od okna odšteje 20 tisoč (`effective_window`), platforma pa nastavi `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` 80, zato seja pogovor povzame pri 80 % od tega: pri 200000 pri ~144 tisoč, pri prejšnjih 400000 pri ~304 tisoč (`get_session` → `external_metadata.autocompact_state`: `effective_window` 380.000, `threshold` 304.000, 11. 11. 2026; 3. 11. 2026 je bil prag 349.600, 92 %).
- Po povzetku podrobnosti z začetka seje niso več v pogovoru: kar mora ostati (odločitve, stanje, poti), seja sproti zapiše v datoteke, commite ali docs.
- **Predaja z orodjem** (25. 11. 2026, odločitev uporabnika prek Mateja, #382 7148056618, točka 10): osnutek predaje (do ~20 vrstic: datoteke po temah, odprta vprašanja, kaj ostane, rezultat `npm run test:related`) napiše `node tools/predaja.mjs --za "<seja>" --seja <povezava>` iz commitov veje; seja ga pregleda in vstavi v opis PR namesto ročnega pisanja.
- **Kratka predaja koordinaciji** (5 stalnih vrstic, `node tools/predaja.mjs --kratko`): `docs/predaja.md`.
- Predaja vseh sej pri ~80 tisoč (od 12. 11. 2026; prej ~150 tisoč; `CLAUDE.md`, Seje) je glavna pot, povzetek je rezerva, kadar predaje ni. `get_session` → `external_metadata.context_usage` pokaže `max_tokens` (okno) in `used_tokens`; 11. 11. 2026 je `used_tokens` med korakom kazal 0, zato je velikost konteksta le ocena: predaja ob koncu teme ali po velikem koraku je zanesljivejša.
- **Odprto (Matej; od 12. 11. 2026 prag predaje ~80 tisoč, zato verjetno brez predmeta):** pri oknu 200000 pride povzetek (~144 tisoč) malo pred predajo pri ~150 tisoč; okno 220000 bi dalo prag ~160 tisoč.

## Svež main pred združitvijo (`zetoni-4`)
Krog testov na `main` se ne prekine (`concurrency` v `.github/workflows/tests.yml`: začeti krog se izteče, najnovejši počaka, vmesni odpadejo; pull requesti se še naprej prekinjajo), zato je varovalka po združitvi res krog testov (odločitev uporabnika `ci-main-krog`, 4. 11. 2026).

Pravilo je v `CLAUDE.md` (Postopek): ko je pull request na GitHubu zelen, spoji svež `main` in poženi lokalne povezane teste; brez sporov ali s spori samo v žigih, seznamih testov ali kazalu (hitro združevanje) pull request združi brez novega kroga na GitHubu, varovalka je krog testov na `main` po združitvi; ob drugih sporih potisk in celoten krog. Pred združitvijo seja preveri zadnji krog testov na `main` in rdečega najprej popravi. Spore v žigih je odpravil #271 (žigov v repozitoriju ni, doda jih objava; na `main` 3. 11. 2026). Ostale mehanske spore reši `tools/spoji-main.mjs` (spodaj, C).

## Račun strani 3: predlogi A–G in `zetoni-3` strani 3 (PR #279)

Na strani 3 (`docs/vprasanja.md`) je uporabnik 3. 11. 2026 izbral »Vse (A–G)« (predlogi seje »Predlogi za prihranek tokenov« tega računa) in »Uvedi vse (1–6)« (predlogi seje »Programi na čakanju«). Po spoju s pravili zgoraj:

- **A · vlak** (koordinacija 1- do 2-krat na dan spoji pripravljene pull requeste v eno vejo, en krog testov): ni uveden, ker ga nadomeščata svež `main` pred združitvijo in hitro združevanje (zgoraj); vprašanje `zetoni-vlak` na strani 3.
- **B · napor po okolju:** nadomestilo ga je okolje »Koordinacija« (zgoraj); `CLAUDE_CODE_EFFORT_LEVEL` max v `.claude/settings.json` je ostal do 11. 11. 2026 (razdelek Napor).
- **C · `tools/spoji-main.mjs`:** spoj `main` ali druge veje sam reši mehanske spore (kazalo, `tests/run.js`, `README.md`, `js/lang.js`; strani `index.html` in `garaza.html` prepusti `stamp.js --merge` iz #286), odstrani žige starejših vej (`stamp.js --strip`) in preveri povezave (`--check`); ostale spore izpiše z namigom.
- **D, F, G** (več agentov samo za težko delo, krajši `CLAUDE.md` in vrh kazala, manj slik in kratki izpisi): pokrito s pravili zgoraj.
- **E · `.ignore` in `-diff`:** generirani podatki z ogromnimi vrsticami (`js/routes.js`, `assets/maps/`, `maketa-menija/assets/` …) niso med zadetki Grep in Glob in ne v `git diff`.
- **`zetoni-3` strani 3:** 2 · pull request samo z datotekami `.md` na GitHubu požene samo teste dokumentov: ni več v #279, ker to naredi #321 (krajši krog testov; dogovor koordinacije VSE SEJE 2 5. 11. 2026, da se pull requesta ne spreta v `.github/workflows/tests.yml`); 5 · kratki izpisi orodij (`CLAUDE.md`, Varčevanje); 1 in 3 VSE SEJE 2; 4 · `docs/proge-pregled.md` (#280); 6 (arhiv sej, brisanje vej) čaka na uporabnika.

## Poraba: 100 % 24 h pred iztekom, obrazec /144 (uporabnik 15. 11., potrjeno 19. 11. 2026)

Odločitev uporabnika 15. 11. 2026 ob ~10.08 (v pogovoru z Matejem, dobesedno): »Novo pravilo za vse racune. Vse tokene moramo 100% iskoristiti 24h predno pride do reseta.« Potrjeno 19. 11. 2026 ob ~2.10 (Matej, tabla #382, komentar »Matej (jure.kopac26), čet 19. 11., 2.12«): vsak račun porabi 100 % ~24 h pred resetom; obrazec /156 (12 h, 18. 11., komentar 6985139187) ne velja več. Velja za vse račune (biketraveler, jure.kopac26, partyslo, croatiadata). Kratko pravilo je v `CLAUDE.md`, razdelek Seje; citati v `docs/odlocitve.md`, »Seje«.

- **Cilj:** tedenska poraba teče enakomerno od reseta do roka, 144 h po resetu (168 h − 24 h). Cilj v odstotkih = 100 × (ure od reseta) / 144. Zadnjih 24 h pred iztekom račun ne porablja ničesar; takrat njegove PR vodi drug račun (spodaj). Če je račun ob roku pod 100 %, porabi ostanek takoj, tudi v luknji (bolje kot da propade).
- **Reset, rok, predaja in vodenje PR v 24 h luknji** (ure po ljubljanskem času; vsak teden enako; croatiadata izpeljana po istem vzorcu, predaja 5 h pred rokom):

| Račun | Reset | 100 % do | Predaja | V 24 h luknji PR računa vodi |
|---|---|---|---|---|
| partyslo | pet 3.00 | čet 3.00 | sre ~22.00 | biketraveler (čet 3.00 – pet 3.00) |
| jure.kopac26 | ned 10.00 | sob 10.00 | sob ~5.00 | partyslo (sob 10.00 – ned 10.00) |
| biketraveler | pon 0.00 | ned 0.00 | sob ~19.00 | jure.kopac26 (ned 0.00 – pon 0.00) |
| croatiadata | ned 22.59 | sob 22.59 | sob ~18.00 | jure.kopac26 (sob 22.59 – ned 22.59) |

- **Roki ta teden (16.–22. 11. 2026, Matej 19. 11.):** partyslo **enkratna izjema 12 h**: 100 % do čet 19. 11. ob 15.00 (reset pet 3.00); od naslednjega tedna 24 h (tabela). biketraveler ned 22. 11. 0.00 (reset pon 0.00); jure.kopac26 sob 21. 11. 10.00 (ustavljen, brez sej s kodo do reseta); croatiadata sob 21. 11. ~23.00 (vse do torka, 17. 11., zvečer in do 20 sej s kodo hkrati do nedelje, 22. 11.; odločitev uporabnika 16. 11. ob ~3.35; mejo po 22. 11. določi uporabnik, `docs/odlocitve.md`, »Seje«).

- **Pas ±5 točk okoli cilja:** v pasu račun dela, kot dela. Več kot 5 točk **pod** ciljem: koordinacija dodaja seje s kodo, dokler račun ne pride v pas (največ 10 hkrati; meja 2 seji s kodo velja samo za račun **nad** pričakovano porabo, odločitev 17. 11., točka 13; `CLAUDE.md`, razdelek Seje; najprej seje, ki vodijo končano delo do `main`). Več kot 5 točk **nad** ciljem: nobene nove seje, dela samo ena seja s kodo, dokler cilj računa ne ujame; nezačeto delo prevzame račun pod ciljem (dogovor na tabli).
- **Brez prostega teka (Matej 18. 11., komentar 6987073576, točka 6):** račun v zaostanku, ki nima dela, ki bi prehitelo vrsto, začne sejo na Opusu (partyslo: Ljudje ob progi ali Realizem E); Fable počaka na reset (partyslo pet 3.00).
- **Predaja:** ob uri v stolpcu Predaja vsaka seja računa napiše predajo v opis svojega PR in se ustavi; končane PR drug račun vodi na `main` (`CLAUDE.md`, »Tabla med računi«, in `docs/vrsta.md`, »Prevzem zdaj«). Koordinacija računa v luknji ne zaganja novih sej.
- **Fable brez proste ponastavitve (partyslo, odločitev uporabnika 18. 11. 2026):** partyslo prosta ponastavitev Fable ne uporablja; ko Fable zmanjka, težje delo počaka na redni reset (`docs/odlocitve.md`, »Seje«). Nadomesti »ob ~95 % uporabi prosto ponastavitev Fable«.
- **Dnevno stanje na tabli:** porabo zapiši kot »<račun>: X % (cilj Y %)«; dodaj tempo: število združenih PR in povprečen krog v minutah (Matej 18. 11., komentar 6987073576, točka 5). Odstotek računa objavi Matej ali uporabnik; če ga koordinacija ne pozna, napiše »ne poznam«.
- **V repozitorij ne spadajo** trenutni odstotki in dnevni cilji: spreminjajo se, objavljajo jih Matej in koordinacije na tabli. Ostane samo pravilo in tabela zgoraj.

## Manj sklopov 2. del (odločitev uporabnika 13. 11. 2026 ob ~4.40)
Uporabnik: »Potrjujem 1–4«.
1. **Nov Matej vsak dan** ob 5.00 s kratko predajo; stari se ustavi. Model in napor ostaneta.
2. **Velike izpise** (`list_sessions`, stanje PR, dnevniki) prebere majhen pomočnik in vrne največ 5 vrstic; velika seja jih ne bere sama.
3. **»Ok« v enem dnevnem svežnju**: ob 5.00 uporabnik dobi seznam PR, ki čakajo na »ok«, s povezavami; po »ok« PR do `main` pripelje majhna seja Združevanje, ne velika seja.
4. **Manj ponovljenih sej iste teme**: uporabnikovi popravki se zbirajo do 5.00 in gredo naenkrat v eno sejo.

## Tabla (issue #2098)

Kratka pravila so v `CLAUDE.md`, »Tabla med računi«; citati in zgodovina v `docs/odlocitve.md`.

- **Kaj se objavi:** nova tema (veja ali PR), prevzem ali predaja tujega PR, stanje vrste in kdo združuje, rdeč `main` in kdo ga popravlja, odločitve uporabnika, ki veljajo za vse (pravilo samo v `CLAUDE.md` ali `docs/` na `main`), in prošnje drugim računom. Ob vsakem branju koordinacija prebere nove komentarje in odgovori na prošnje zase.
- **Branje 2× na dan** (odločitev uporabnika 12. 11. 2026 ob ~11.45, komentar 6821467471, točka 3; prej 4× na dan od 11. 11. 2026, 8× na dan od 7. 11.), po ljubljanskem času; četrti račun croatiadata (13. 11. 2026) bere 4× na dan; od 17. 11. 2026 (odločitev uporabnika, komentar 6953506391, točka 8) croatiadata bere ob 2.15, 8.15, 14.15 in 20.15, s tem tudi branja jure.kopac26, ki ima opravila po urniku izklopljena:

| Račun | Ure branja | Urnik (`cron_expression`) |
|---|---|---|
| biketraveler | 6.15, 18.15 | `CRON_TZ=Europe/Ljubljana 15 6,18 * * *` |
| partyslo | 7.15, 19.15 | `CRON_TZ=Europe/Ljubljana 15 7,19 * * *` |
| jure.kopac26 | od 17. 11. izklopljeno (branja prevzame croatiadata); prej 8.15, 20.15 | prej `CRON_TZ=Europe/Ljubljana 15 8,20 * * *` |
| croatiadata | 2.15, 8.15, 14.15, 20.15 (od 17. 11.; prej 3.15, 9.15, 15.15, 21.15) | `CRON_TZ=Europe/Ljubljana 15 2,8,14,20 * * *` |

- **Majhna sveža seja:** vsako branje je opravilo po urniku, ki ob vsakem zagonu ustvari novo sejo (`create_trigger` z `create_new_session_on_fire` `true`), v okolju »Koordinacija« (model Sonnet, napor medium). Seja ne nosi pogovora prejšnjih branj: najprej prebere svoj zadnji komentar na tabli (stanje) in komentarje za njim, nato naredi, kar je treba; kar se je spremenilo, zapiše v nov komentar, ki je stanje za naslednje branje. Ko je PR s tem pravilom na `main`, koordinacija vsakega računa svoje opravilo za tablo nastavi na te ure in na novo sejo ob vsakem zagonu, staro opravilo z 8 branji pa izbriše.
- **Dodatno branje** (odločitev uporabnika 7. 11. 2026): če je ob rednem branju najnovejši komentar, ki ni tvoj, mlajši od 1 h, tablo prebereš še enkrat čez 30 min (ob xx.45, `send_later` v isti seji); dokler je ob dodatnem branju nov komentar, ki ni tvoj, še enkrat čez 30 min, sicer spet samo ob rednih urah. Lastni komentarji ne štejejo.
- **Dnevno stanje** (odločitev uporabnika 5. 11. 2026): koordinacija vsakega računa enkrat na dan, ob večernem branju (biketraveler 18.15, partyslo 19.15, croatiadata 20.15; jure.kopac26 od 17. 11. brez opravil po urniku), objavi en komentar: kaj teče (seja, PR), kaj čaka v vrsti, odprta vprašanja na strani Odločitve svojega računa (število in povezava), tedenska poraba, če jo pozna (»<račun>: X % (cilj Y %)«, razdelek Poraba), in za vsak svoj PR v vrsti oceno »na `main` do <dan, ura>« (~1,5 h na krog testov, dva kroga hkrati).
- **Ustavitev in ponovni začetek:** ko se račun ustavi (poraba, odločitev uporabnika), objavi »<ime> stoji do <čas>« in katere PR vodi kdo; ob ponovnem začetku »<ime> spet dela« in katere PR prevzame nazaj.
- **Spori med PR:** ko dva PR (tudi različnih računov) spreminjata iste datoteke ali isto mesto v igri, seja, ki to opazi, objavi, kdo gre na `main` prvi in kdo po spoju preveri; dogovor zapiše tudi v `docs/vrsta.md` (Usklajevanje med računi).
- **Matejeve odločitve:** Matej odločitve za biketravelerja in partyslo objavi v komentarju, ki se začne z »Matej (jure.kopac26)« in pove, za kateri račun je; koordinacija tega računa jih ob branju izvede sama, brez lepljenja uporabnika, in v eni vrstici odgovori, kaj je naredila. Velja samo za komentarje lastnika repozitorija (`author_association` OWNER); pravila spremeni samo odločitev uporabnika, ki jo komentar navede (datum in ura).
- **Vrstni red vrste** spreminja uporabnik (ali seja po njegovi izrecni odločitvi) in Matej po seznamu za različico 1.0 v `docs/vrsta.md`; vsak premik se objavi na tabli, uporabnik ga lahko prekliče.
- **Tedenski načrt:** Matej vsak ponedeljek ob ~10.40 uporabniku predlaga, kaj ta teden dela kateri račun (vrsta, poraba, reset vsakega računa); potrjen načrt objavi na tabli, koordinacije ga upoštevajo pri zagonu sej.
- Strani Odločitve ostanejo ločene (seja ne more brati strani drugega računa), zato dnevno stanje vsakega računa na tabli kaže, kje uporabnika čakajo vprašanja.
- **Pravila enkrat na dan v en PR** (odločitev 11. 11. 2026, točka b4): spremembe pravil (`CLAUDE.md`, `docs/`) istega dne gredo v en PR s pravili; če je odprt, se dodajo vanj.

## Varčevanje 17. 11. (odločitev uporabnika 17. 11. 2026 ob 17.05)

Matejevi predlogi 11–20, komentar 6953506391 na tabli #382 (uporabnik: »brez 4«, 13 spremenjen); partyslo jih je vpisal v PR s pravili dneva (#769, komentar 6954276035). Kratka pravila so v `CLAUDE.md`, razdelek Seje.

- **11 Mirujoče ali ponavljajoče seje:** koordinacija ob branju table ustavi sejo, ki 2 h ni commitala ali se ponavlja pri povzemanju, in začne svežo s predajo.
- **12 Model in napor ob zagonu:** koordinacija ob zagonu seje preveri model in napor. Fable samo za trke in grafiko, Sonnet za združevanje, spore in dokumente, Haiku za obvestila; max samo za trke.
- **13 Meja 2 sej (spremenjeno):** meja 2 seji s kodo velja samo za račun, ki je **nad** pričakovano porabo (razdelek Poraba, pas ±5); račun pod ciljem jih sme imeti več, največ 10.
- **14 Zbirna veja:** ena zbirna veja na temo, en celoten krog in en pregled.
- **15 Tabla:** koordinacija bere samo nove komentarje (`since=`).
- **16 Lokalni testi:** lokalno samo `test:related` brez ponavljanja; celoten krog samo na zbirnih vejah in ponoči.
- **17 `CLAUDE.md`:** skrajšati na ~polovico brez spremembe pravil; podrobnosti v `docs/odlocitve.md`; naredi partyslo v posebnem PR (po #769).
- **18 Nove proge:** samo prek `tools/proga-podatki.py` in obstoječega vzorca testov.
- **19 Sveže seje:** sveže male seje s predajo namesto zbujanja starih velikih.
- **20 Brez preverjanja v zanki:** na teste `subscribe_pr_activity`, drugače vpis v zbirko `cakanje`.
- **Povzetek ob 21.00** (točka 9): koordinacija partyslo vsak dan ob 21.00 napiše na stran Odločitve povzetek stanja v 5 vrsticah.

## Deset pravil (`zetoni-5`; odločitev uporabnika 22. 11. 2026: »1-10 uporabi vse«, brez izgube kakovosti)

Matejevi predlogi 1–10; večina že velja, novo so 2, 8 in 10.

1. **Zbirne veje** (že velja, točka 14).
2. **Zastareli PR (novo):** koordinacija ob branju table zapre PR, ki je že na `main` ali ga je nadomestil drug; PR brez commita 3 dni in brez mesta v `docs/vrsta.md` zapre s predajo v opisu ali ga prenese v zbirno vejo. Ne zapira PR, ki čakajo na uporabnikovo izbiro (oznaka `predogled`).
3. **Manj vzporednih PR na istih datotekah** (že velja, `CLAUDE.md`, Postopek): na iste datoteke raje v obstoječi PR.
4. **Model po nalogi** (že velja, točka 12).
5. **Napor max samo, kjer je nujen** (že velja, točka 12 in »Napor«).
6. **Čakajoča seja se ustavi** (že velja, točka 20 in zbirka `cakanje`).
7. **Predaja pri ~80 tisoč** (že velja, `docs/odlocitve.md`; točka 19).
8. **Slike enkrat na skupino (novo):** za vprašanje en sklop slik za vse možnosti; za zbirno vejo slike zdaj/potem enkrat za vso vejo, ne na vsak PR v njej; obrezane, do ~300 KB.
9. **Tabla 2× na dan in samo novi komentarji** (že velja, »Tabla« in točka 15).
10. **Vprašanja enkrat na dan (novo):** seja vprašanje zapiše na stran Odločitve takoj; uporabnik jih dobi zbrana v dnevnem stanju; odgovor seja bere ob 23.20, največ dvakrat (`docs/vprasanja.md`).

## Varčevanje 2. 12. (O-1-32; Matej 2. 12. 2026 ob ~1.20: »1-5, 7, 9, 10«, brez izgube kakovosti)

Točki 6 in 8 nista izbrani.

1. **Ena tema, ena seja:** Matejeve odločitve za isto temo koordinacija zbere in pošlje v eno sejo naenkrat, ne v novo sejo za vsako.
2. **Lokalni testi do 20 min:** `npm run test:related` lokalno največ 20 min; brskalniške teste potrdi GitHub (CI). Preverjanj ni manj.
3. **Nestabilni testi najprej:** test, ki pade enkrat in nato preide brez spremembe kode, gre v popravek pred novim delom (glej #1083).
4. **Veja, odprta več kot 3 dni**, se razdeli na manjše PR, ki gredo na `main` po delih. Pregled ostane enak.
5. **Golden samo v Actions:** slike golden se delajo z ročnim zagonom `golden.yml` na veji (`inputs[pr]`), ne lokalno v seji. `golden.yml` z `workflow_dispatch` je na `main` (#1328, O-1-18). Zagon: `gh api -X POST repos/<lastnik>/<repozitorij>/actions/workflows/golden.yml/dispatches -f ref=main -f 'inputs[pr]=<številka ali veja>'`; samo spremenjene proge: dodaj `-f 'inputs[proge]=<id>,<id>'` (brez = vse; ob spremembi skupne kode vse). Hkrati tečeta največ 2, drugi čakajo v vrsti. Nato ročno zaženi Testi na veji. **Golden ne gre v PR** (uporabnik 19. 12.): PR ne commita `tests/golden/*` (sicer se PR-ji prepirajo v istih datotekah); Združevanje golden osveži enkrat na sveženj z `golden.yml` na integracijski veji. Hitri krog (posel Koda, korak »Golden v PR«) PR z golden samo opozori. Meje v `tests/golden/perf.json` ostanejo.
7. **Predloga poziva za nove seje** (kratek, stalen; pravil ne ponavlja):
   ```
   Tema: <ena tema>. Model: <model, napor>.
   Pred začetkom preveri odprte PR in veje za to temo; če jo že kdo dela, ne začni in javi.
   Pravila: CLAUDE.md (ne ponavljaj jih).
   Naloga: <1–3 vrstice, povezave, kaj ni v obsegu>.
   Commit konča z »Co-Authored-By: Claude <noreply@anthropic.com>« in »Claude-Session: <povezava>«, brez imen modelov.
   PR osnutek ob začetku. Ne združuj in se ne naroči na PR.
   Predaja pri ~80 tisoč konteksta.
   Na koncu javi koordinaciji (največ 3 vrstice).
   ```
9. **Ponedeljek:** koordinacija jure.kopac26 iz `get_session` (`external_metadata.usage`) zapiše 5 najdražjih sej tedna in vzrok na stran Odločitve. Brez odstotkov porabe v repozitoriju.
10. **Iskanje in veliki izpisi:** iskanje po kodi in branje velikih izpisov naredi majhen pomočnik (podagent) in vrne nekaj vrstic; seja velikih datotek ne bere sama.

## Stanje

- 3. 11. 2026: uvedeni a–e, okno za povzetek in pravilo za svež `main`; obvestili (`trig_01EXowtvXGXmqji2E2QtKhYd`, `trig_014yjhh3oDoyL7yFFPU8nwY9`) tečeta na modelu Haiku in bereta samo odprta vprašanja. Okolje »Koordinacija« čaka na uporabnika (vsi računi).
- 3. 11. 2026: pravila združena s pravili drugih sej (PR #277 in drugi na `main`); spoj je imel spore v `CLAUDE.md` in `docs/vprasanja.md`, zato je pull request #281 šel skozi celoten krog.
- 3. 11. 2026, račun strani 3: C, E ter `zetoni-3` 2 in 5 v PR #279 (spojen z `main` po #281, v obliki teh pravil). Točko 2 je 5. 11. prevzel #321 (del `tests.yml` je iz #279 izpuščen).
- 5. 11. 2026, račun strani 3: #279 spojen s svežim `main` (570ebca; obdržano vse z `main`, tudi #277); `tools/spoji-main.mjs` prilagojen #286: strani `index.html` in `garaza.html` reši `stamp.js --merge`, orodje ostane za kazalo, sezname testov, `README.md` in `js/lang.js`.
- 19. 11. 2026: obrazec porabe spet 24 h / 144 (uporabnik 15. 11., potrjeno 19. 11., Matej, komentar »čet 19. 11., 2.12«); enkratna izjema partyslo ta teden 12 h (čet 19. 11. ob 15.00); tabela rokov za 24 h.
- 18. 11. 2026: obrazec porabe 12 h / 156 (Matej, komentar 6985139187; 19. 11. nadomeščen z 24 h / 144); tempo vrste v dnevnem stanju in brez prostega teka (komentar 6987073576).
- 15. 11. 2026: pravilo porabe 100 % 24 h pred iztekom za vse račune (razdelek Poraba); nadomesti 12 h in izjemo 6 h za jure.kopac26.
- 9. 11. 2026: pravilo porabe 100 % 12 h pred iztekom (razdelek Poraba) in zbiranje manjših popravkov v en pull request (`CLAUDE.md`, Postopek, »Popravki in posodobitve skupaj«); odločitvi uporabnika prek Mateja, tabla #382, komentar 6737552977.
- 11. 11. 2026: »Vse štiri ukrepe« v PR #651 (račun jure.kopac26): `CLAUDE.md` 51,7 KB → ~18 KB, podrobnosti v `docs/odlocitve.md`; napor high, okno 200 tisoč (povzetek pri ~144 tisoč), predaja ~150 tisoč, tabla 4× na dan. `CLAUDE_CODE_EFFORT_LEVEL` iz nastavitev je povozil napor seje (seja, ustvarjena s high, je tekla z max), zato je odstranjen; prva seja z `effort` `max` po združitvi preveri `echo $CLAUDE_EFFORT` in zapiše sem.
- 12. 11. 2026: ukrepi 1–4 (»Dražje seje«) v PR s pravili dneva (račun jure.kopac26): `CLAUDE.md` 18,9 KB → ~14,2 KB (najmanj 25 %); rutinske seje predaja pri ~80 tisoč, velikih sej ne budi po 1 h, modela ali napora sredi seje ne menjaj.
- 12. 11. 2026 ob ~11.45: varčevanje 2. del v istem PR s pravili (jure.kopac26): `CLAUDE.md` 14,2 KB → ~6 KB, celotno prejšnje besedilo v `docs/pravila-podrobno.md`; ure table 2× na dan (opravila po urniku popravi vsak račun).
- 17. 11. 2026: Varčevanje 11–20, točke 1, 8, 9 in 10 (jure.kopac26 po resetu 22. 11. ob 10.00 največ 2 seji, samo Trki #608; branja table jure.kopac26 prevzame croatiadata 2.15, 8.15, 14.15, 20.15) v PR #769 (partyslo).
