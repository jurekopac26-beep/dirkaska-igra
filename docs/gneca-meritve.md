# Gneča: meritve 1, 8, 16, 24 vozil (28. 11., osveženo 23. 12. 2026)

**Najnovejše številke in stanje predlogov: »Osvežitev 23. 12. 2026«.** Razdelki pred njo so stanje 28. 11. in 3. 12.

Lastnik: biketraveler (prej jure.kopac26). V tem PR so samo meritve, orodje in lahek test. Koda igre ostane nespremenjena, igralčeva fizika vožnje tudi (O-27-7: izjema velja samo za tekmece). Gradi na #1180 (partyslo, 101 avto na Spa) in ga ne podvaja.

## Na kratko

- **Spa je edina od treh prog, kjer se gneča pozna.** Od 1 do 16 avtov se sličica podaljša s 17,8 na 25,2 ms (+7,4 ms). Od tega je risanje +4,3 ms (klici 149 → 227), fizika +3,7 ms, ostalo +1,4 ms. Pri 16 avtih je p95 35,7 ms, kar je nad 33,3 ms, zato je dirka počasnejša (96 % hitrosti). Jezero in Monaco držita 16,7 ms (vsync), raste samo p95 (do 22–23 ms).
- **Risanje stane več kot fizika tekmecev.** Z vsakim tekmecem pride 4–5 klicev risanja in 0,15–0,3 ms risanja na sličico (Spa).
- **Fizika tekmecev raste linearno.** Iskanja po vseh parih ni. V node na Spa: 1 avto 0,024 ms na korak, 8 avtov 0,17, 16 avtov 0,26, 24 avtov 0,27 (na telefonu približno ×4). Na tekmeca je to 0,011–0,024 ms na korak 1/120 s.
- **Spirala:** daljša sličica pomeni več korakov na sličico (Spa: 2,1 → 2,9 koraka), ti pa sličico še podaljšajo.
- **LOD pod 30 avti skoraj nič ne prinese.** Z `LOD.min = 0` je korak na Spa krajši za samo ~4 %: 16 avtov 0,279 namesto 0,289 ms, 24 avtov 0,243 namesto 0,253 ms.
- Najdaljše sličice (57–130 ms) so tudi pri 1 avtu, torej ne prihajajo od gneče (glej `docs/zatikanje-start.md`: GC, prva sličica).

## Metoda in orodja

- **Sličica (brskalnik):** `node tools/gneca-slicica.mjs --proga=<id> --tekmeci=<n-1> --sek=15` (orodje iz #1180). Chromium s programskim WebGL, CPU 4× upočasnjen, zaslon 844×390, navidezna ura, avtopilot. Število korakov na sličico je kot v igri. Postavitev na startu je privzeta igrina: pri 8 avtih je igralec 7., pri 16 avtih 12. Pri 24 avtih je leteči start z igralcem zadaj. Absolutni časi so večji kot na telefonu (WebGL na CPU), razmerja med deli pa veljajo.
- **Korak fizike (node, brez risanja):** `node tools/gneca-tekmeci.js [--proga=spa] [--avtov=1,8,16,24] [--sek=20] [--profil=1] [--lod='{"min":0}']` (novo). Meri čas `Race.step` (povprečje in p95), avte na korak (LOD) in čas avtopilota igralca. S profilom CPU (vzorec 100 µs) da še skupni čas glavnih funkcij in 10 funkcij z največ lastnega časa, z vrsticami v `js/core.js`.
- **Lahek test:** `node tests/gneca.test.js` (požene se ročno; v seznam `tests/run.js` ni vpisan, zato ga `test:related` in CI ne poženeta). Spa, 1, 8 in 24 avtov s starta, 4 s. Preveri, da ni NaN, da LOD ni vklopljen, da so vsi avti speljali in da dirka teče. Preveri tudi razmerji: 24 avtov največ 30× en avto in največ 4,5× 8 avtov. Pri linearni rasti bi bilo 3×, pri zanki čez vse pare 6–9×. Izmerjeno: 17× in 2,8×, 1,5 s.

## Meritve: sličica (ms, 15 s, CPU 4×)

Sličica = fizika + risanje + ostalo (zvok, HUD, vreme). Fizika je zapisana kot koraki na sličico × ms na korak.

| Proga, avti | sličica povp. / p95 / max | fizika | risanje | ostalo | klici | oglišč | hitrost |
|---|---|---|---|---|---|---|---|
| Spa, 1 | 17,8 / 22,1 / 123,5 | 0,8 (2,1 × 0,37) | 12,1 | 2,8 | 149 | 335 k | 99 % |
| Spa, 8 | 20,9 / 29,6 / 126 | 2,6 (2,5 × 1,07) | 14,3 | 3,6 | 192 | 384 k | 98 % |
| Spa, 16 | **25,2 / 35,7** / 122 | 4,5 (2,9 × 1,56) | 16,4 | 4,2 | 227 | 447 k | **96 %** |
| Spa, 24 (leteči) | 23,0 / 34,2 / 130 | 4,4 (2,7 × 1,66) | 14,0 | 4,3 | 176 | 399 k | 97 % |
| Jezero, 1 | 16,8 / 16,7 / 91 | 0,5 | 6,3 | 2,9 | 92 | – | 100 % |
| Jezero, 8 | 17,1 / 18,5 / 110 | 1,5 (2,0 × 0,73) | 8,3 | 3,1 | 139 | – | – |
| Jezero, 16 | 17,7 / 22,1 / – | 2,7 (2,1 × 1,27) | 9,2 | 3,3 | 161 | – | – |
| Jezero, 24 | 17,6 / 22,7 / 57,7 | 3,0 (2,1 × 1,41) | 8,0 | 3,9 | 111 | – | 100 % |
| Monaco, 1 | 16,8 / 16,7 / 72,6 | 0,6 | 6,5 | 2,4 | 100 | 680 k | – |
| Monaco, 8 | 17,2 / 19,2 / – | 1,8 (2,1 × 0,86) | 8,5 | 2,9 | 148 | 702 k | – |
| Monaco, 16 | 17,7 / 22,0 / – | 2,8 (2,1 × 1,31) | 9,0 | 3,1 | 159 | 725 k | – |
| Monaco, 24 | 17,4 / 20,5 / 113,6 | 3,0 (2,1 × 1,44) | 7,9 | 3,3 | 115 | 697 k | 99 % |

Pri 24 avtih je risanja manj kot pri 16, ker so pri letečem startu tekmeci razvlečeni in jih je manj v vidnem polju. Neposredno primerljivi sta vrstici za 8 in 16 avtov.

## Meritve: korak fizike (node, ms na korak 1/120 s, 30 s po 2 s ogrevanja)

| Proga | 1 avto | 8 avtov | 16 avtov | 24 avtov |
|---|---|---|---|---|
| Spa | 0,024 | 0,172 | 0,260 | 0,274 |
| Jezero | 0,014 | 0,124 | 0,207 | 0,256 |
| Monaco | 0,014 | 0,120 | 0,192 | 0,244 |

## Najdražja mesta v kodi tekmecev (Spa, 24 avtov, profil)

Skupni čas pomeni čas funkcije skupaj s klici, ki jih naredi. Časi so v ms na korak (node), za telefon jih pomnoži s ~4.

1. **Korak avta `Car.step` → `stepCS`** (`js/core.js` 3639 → 3147): 0,116 ms skupaj (~43 % koraka). Lastni čas `stepCS` je 0,05 ms. To je fizika vožnje tekmeca, ki je enaka igralčevi. Spremeni se lahko samo za tekmece (O-27-7).
2. **Vodenje `aiControl` / `aiDrive`** (4779/4780): 0,042 ms na Spa in 0,052–0,055 ms na Jezeru in Monacu (16–22 %). Lastni čas `aiDrive` je 0,02–0,025 ms. Pri največ 16 avtih (`BIG_FIELD`, 4744) vsak tekmec pregleda vse ostale avte, zato je cena O(N²). Pri več avtih uporabi okno `race._byDist()` (8649).
3. **`Track.query`** (1780, `_qMain` 1820): 0,029 ms (~10 %). Vsak avto ga večkrat na korak kliče za kolesa, zid in vodenje.
4. **Trki in zavetrje:** `wallCollide` (4285) 0,016 ms; `_pairs` + `pair` + `carCollide` (8658, 4410) ~0,02 ms; `_tow` (8713) 0,009–0,011 ms. Pri 16 avtih v gruči s starta trki parov (`pair` + `carCollide` + `kCollide`) stanejo ~0,045 ms in `_tow` 0,018–0,023 ms.
5. **Drobno, a pogosto:** `get speed` (3119, `Math.hypot`) ima 0,008–0,014 ms lastnega časa. Lastni čas `Race._step` (7951) je 0,02–0,03 ms (zanke čez polje, stanje dirke).

## Predlog popravkov (po vrsti)

**Stanje 23. 12.: točka 3 in del točke 1 (cenejši material, sence samo bližnjim) sta zavrnjena, uporabnikova odločitev A pri #1319: brez preprostejših avtov v gneči. Nič od tega tu ni izvedeno; stanje vsake točke je v »Osvežitev 23. 12. 2026«.** Že zavrnjene zamisli iz `docs/zatikanje-start.md` niso na seznamu: nižja skupna pogostost za avte ob drugem avtu, redkejše posodabljanje oddaljenih vidnih avtov, slog pik na zemljevidu, `LOD.nrT`, AI z nižjo pogostostjo, vreme enkrat na sličico, preskok matrik skritih delov.

1. **[delno zavrnjeno] Cenejše risanje oddaljenih tekmecev** (največji del: +4,3 ms in +78 klicev od 1 do 16 avtov na Spa). Deli avta naj se spojijo v manj klicev, oddaljeni tekmeci naj dobijo cenejši material, prave sence naj imajo samo bližnji avti (kartica #1180: −1,6 ms). Grafika gre na stran Odločitve z 2–3 slikami.
2. **Prekiniti spiralo samo za tekmece.** Ko sličica zahteva več kot 2 koraka, naj igralec še vedno dobi vsak korak 1/120 s, tekmeci pa naj preostale korake združijo (manj, daljših korakov, samo v `Race._step` za `!isPlayer`). Pri 16 avtih na Spa to prihrani približno (2,9 − 2) × 1,4 ≈ 1,3 ms na sličico. Igralčev odziv ostane kot na kronometru (O-27-7).
3. **[zavrnjeno] Enostavnejši model za oddaljene tekmece** (iz #1180). Tekmeci zunaj ~150 m in zunaj vidnega polja naj dobijo poenostavljen `stepCS` (brez zdrsa po kolesih in brez vzmetenja). Lahko prihrani do ~polovice od 0,116 ms.
4. **Predpomnilnik za `Track.query` in `get speed` pri tekmecih.** Namig odseka naj se nosi od koraka do koraka, hitrost naj se izračuna enkrat na korak namesto pri vsakem `hypot`. Pričakovano −10–15 % koraka, brez spremembe vedenja (vsebina primerjave mora ostati enaka do bita).
5. **`BIG_FIELD` s 16 na 8.** Vodenje in lovljenje bi pri 9–16 avtih uporabljala okno namesto vseh avtov. Prihranek je majhen (~0,01–0,02 ms pri 16 avtih), tveganje pa je, da se spremeni vedenje tekmecev (prehitevanje). Preveri teste tekmecev (`npm run test:related` za `js/core.js`).
6. (nizko) **`LOD.min` pod 30** prinese samo ~4 %. Smiselno je šele po točki 3.

## Osvežitev 3. 12. 2026 (svež `main` @ 7642d2a)

Lastnik PR od 3. 12.: biketraveler (O-2-17). Veja je spojena s svežim `main`; #1180, na katerem je gradila, je že v celoti na `main`. Koda igre ostane nespremenjena. Ponovljena je samo meritev koraka v node (isti ukaz, `--sek=20`, seme 9); sličice v brskalniku niso ponovljene, zato tabela sličic zgoraj velja za stanje 28. 11.

| Proga | 1 avto | 8 avtov | 16 avtov | 24 avtov |
|---|---|---|---|---|
| Spa | 0,024 | 0,105 | 0,119 | 0,188 |
| Jezero | 0,012 | 0,076 | 0,078 | 0,114 |
| Monaco | 0,012 | 0,073 | 0,081 | 0,117 |

- En avto stane enako kot 28. 11. (Spa 0,024 ms), polje pa je cenejše: Spa pri 16 avtih 0,119 namesto 0,260 ms, pri 24 avtih 0,188 namesto 0,274 ms. Stroj je torej primerljiv, razlika pride iz kode na `main` od 28. 11.; kateri commit jo je prinesel, tukaj ni razčlenjeno.
- Vrstni red najdražjih mest na Spa pri 24 avtih ostane: `Car.step` → `stepCS` 0,062 ms skupaj, vodenje `aiControl` 0,039, `Track.query` 0,027, `wallCollide` 0,017, trki parov in `_tow` po ~0,008.
- Vrstice v `js/core.js` so se premaknile; imena funkcij veljajo. Takrat (3. 12.): `stepCS` 3195, `get speed` 3167, `Car.step` 3687, `wallCollide` 4333, `carCollide` 4461, `BIG_FIELD` 4796, `aiControl`/`aiDrive` 4844/4845, `Race._step` 8016, `_byDist` 8718, `_pairs` 8727, `_tow` 8783; `Track.query` 1780 in `_qMain` 1820 sta ostala.
- Lahki test: 24 avtov 8,1× en avto (meja 30×) in 1,59× 8 avtov (meja 4,5×).
- Kje so bili predlogi 3. 12.: točka 1 (risanje) v #1319, popravki tekmecev do bita (točki 4 in 5, zavetrje) v #1214, zatikanje v #1318, smeti v `aiDrive`/`updateCars` v svoji seji. Točki 2 in 3 nimata PR; pred delom ju je treba ponovno oceniti s številkami iz te tabele, ker je korak polja zdaj približno pol krajši.

## Osvežitev 23. 12. 2026 (svež `main` @ 4642261d)

Ponovljeni sta obe meritvi, na istem stroju pa še stanje 3. 12. (d33158c). Absolutnih časov ne primerjaj s tabelami zgoraj, ker je stroj drug. Koda igre ostane nespremenjena.

**Sličica** (`gneca-slicica.mjs --mesto=0 --sek=8`, CPU 4×, leteči start samo pri 24 avtih; ms; klici in oglišča: povprečje, v oklepaju največ):

| Proga, avti | sličica povp. / p95 | fizika (koraki × ms) | risanje | ostalo | klici | oglišč (tisoč) | hitrost |
|---|---|---|---|---|---|---|---|
| Spa, 1 | 30,2 / 45,9 | 1,2 (3,5 × 0,35) | 22,0 | 6,9 | 144 (181) | 316 (436) | 98 % |
| Spa, 8 | 40,3 / 56,2 | 5,2 (4,8 × 1,09) | 26,1 | 8,9 | 208 (232) | 432 (544) | 99 % |
| Spa, 16 | 39,5 / 57,2 | 6,3 (4,6 × 1,38) | 25,8 | 7,4 | 233 (257) | 499 (579) | 97 % |
| Spa, 24 | 50,5 / 72,8 | 9,5 (5,4 × 1,75) | 29,0 | 12,0 | 173 (195) | 380 (523) | 90 % |
| Jezero, 1 | 20,1 / 27,3 | 0,6 (2,4 × 0,25) | 12,6 | 5,6 | 95 (111) | 354 (393) | 98 % |
| Jezero, 8 | 25,2 / 36,5 | 3,1 (3,0 × 1,03) | 15,0 | 6,8 | 143 (160) | 376 (425) | 98 % |
| Jezero, 16 | 30,5 / 43,2 | 3,9 (3,6 × 1,06) | 19,5 | 7,1 | 168 (179) | 385 (449) | 100 % |
| Jezero, 24 | 25,8 / 38,6 | 3,4 (3,1 × 1,11) | 14,7 | 7,5 | 111 (122) | 363 (413) | 100 % |
| Monaco, 1 | 20,2 / 28,1 | 0,9 (2,4 × 0,39) | 12,2 | 6,0 | 99 (116) | 651 (737) | 99 % |
| Monaco, 8 | 25,0 / 37,4 | 2,7 (3,0 × 0,90) | 15,1 | 6,9 | 145 (153) | 645 (692) | 100 % |
| Monaco, 16 | 27,3 / 39,3 | 3,4 (3,3 × 1,05) | 16,5 | 7,3 | 163 (175) | 687 (743) | 100 % |
| Monaco, 24 | 26,2 / 37,1 | 4,5 (3,1 × 1,47) | 13,9 | 7,6 | 111 (122) | 665 (740) | 98 % |

**Ponovitev na Spa, danes proti 3. 12.** (povprečna sličica, ms; en tek na celico):

| Spa | 3. 12. | 23. 12. | 23. 12., prva serija |
|---|---|---|---|
| 1 avto | 31,1 | 29,2 | 30,2 |
| 16 avtov | 48,0 | 47,4 | 39,5 |
| 24 avtov | 41,2 | 47,1 | 50,5 |

**Korak v node** (`gneca-tekmeci.js --sek=20 --profil=0`, ms, mediana treh izmeničnih tekov; 3. 12. → 23. 12.):

| Proga | 1 avto | 8 avtov | 16 avtov | 24 avtov |
|---|---|---|---|---|
| Spa | 0,026 → 0,025 | 0,114 → 0,123 | 0,151 → 0,147 | 0,197 → 0,178 |
| Jezero | 0,014 → 0,016 | 0,090 → 0,081 | 0,090 → 0,099 | 0,148 → 0,131 |
| Monaco | 0,018 → 0,015 | 0,093 → 0,085 | 0,112 → 0,100 | 0,143 → 0,151 |

- **Od 3. 12. ni zanesljive spremembe.** Isti tek na Spa s 16 avti je dal 39,5 in 47,4 ms, zato razlik pod ~8 ms ta meritev ne loči. Tudi 24 avtov (41,2 proti 47,1 in 50,5 ms) je na meji tega razpona: poslabšanje ni dokazano, ni pa izključeno; korak v node ga ne kaže.
- **Gneča se pozna na vseh treh progah.** Na tem stroju je že en avto nad 16,7 ms, zato rasti ne skrije več osvežitev zaslona. Od 1 do 16 avtov: Spa +9 do +18 ms, Jezero +10, Monaco +7. Na Jezeru je večji del rasti risanje (+7 od +10 ms), na Monacu risanje +4 in fizika +2,5 ms.
- **Obremenitev je v mejah:** največ 257 klicev in 743 tisoč oglišč (meja ~300 in ~900 tisoč).
- **Najdražja mesta** (Spa, 24 avtov, profil, delež koraka 0,253 ms): `Car.step` → `stepCS` 32 %, `aiControl` 19 %, `Track.query` 13 %, `wallCollide` 8 %, trki parov 6 %, `_tow` 4 %. Vrstni red je enak kot 28. 11.
- **Vrstice v `js/core.js` zdaj:** `query` 1791, `_qMain` 1834, `get speed` 3237, `stepCS` 3265, `Car.step` 3758, `wallCollide` 4575, `carCollide` 4716, `BIG_FIELD` 5113, `aiControl` 5161, `aiDrive` 5180, `Race._step` 8591, `_byDist` 9296, `_pairs` 9305, `_tow` 9361.
- **Lahki test** (dva teka): 24 avtov 6,3× in 10,8× en avto (meja 30×), 1,63× in 1,97× 8 avtov (meja 4,5×).

**Stanje predlogov** (nobeden ni izveden v tem PR):

| Predlog | Stanje |
|---|---|
| 1. Cenejše risanje oddaljenih tekmecev | Združevanje klicev brez preprostejših avtov: #1319, odprt. **Cenejši material in sence samo bližnjim: zavrnjeno** (odločitev A pri #1319). |
| 2. Tekmeci združijo korake nad 2 na sličico | Samo opisan: spremeni vožnjo tekmecev, potrebna je odločitev uporabnika. Ocena za Spa s 16 avti na tem stroju: do ~3 ms na sličico (2,6 koraka × ~1,0 ms za tekmece); ni preizkušeno. |
| 3. Enostavnejši model oddaljenih tekmecev | **Zavrnjeno** (odločitev A: brez preprostejših avtov v gneči). |
| 4. Predpomnilnik `Track.query` in `get speed` | Poizvedba je pocenjena na `main` s #1318, brez predpomnilnika. #1214 je zaprt brez združitve. `get speed` (0,01 ms lastnega časa) ostane možen, a majhen prihranek. |
| 5. `BIG_FIELD` s 16 na 8 | Samo opisan: lahko spremeni prehitevanje, prihranek je majhen; potrebna je odločitev uporabnika. |
| 6. `LOD.min` pod 30 | Samo opisan: spremeni vožnjo tekmecev, prihranek ~4 % (28. 11.); ni priporočen. |

Naslednji korak brez spremembe videza in vedenja je samo #1319.

## Za sejo, ki prevzame

- Začni z `node tools/gneca-tekmeci.js --proga=spa --avtov=16 --sek=20` in `node tools/gneca-slicica.mjs --proga=spa --tekmeci=15 --mesto=0 --sek=15` (nekaj minut). Ta dva števca primerjaj pred popravkom in po njem. Node in brskalnika ne poganjaj hkrati.
- Za razčlenitev risanja po funkcijah dodaj `--profil=20 --skupno=1` k `gneca-slicica.mjs`.
- Lahki test `tests/gneca.test.js` čuva linearnost. Če popravek 2 ali 3 spremeni čas koraka, test ostane veljaven, ker preverja samo razmerja.
