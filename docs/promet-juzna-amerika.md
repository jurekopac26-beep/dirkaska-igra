# Promet v Južni Ameriki (`traffic: 'ja'`)

Odločitev 29. 11. 2026 (biketraveler): »Naredi 12 novih vozil, ki se bodo vozila v prometu v državah Južne Amerike, podobna 12
najpopularnejšim vozilom v Južni Ameriki. Vsako vozilo z Opusom v svoji seji. Vozila so v prometu, niso za dirkanje, uporabnik jih ne more
izbrati. Detajlno narejena kot KOLIBRI in naj se tudi tako podrobno poškodujejo.«

## Na kratko

- Vozila samo za promet: `js/promet/<id>.js` (`PROMET_DEFS.push`, `traffic: 'ja'`), vrstica `<script>` v `index.html` pred `js/core.js`.
  Register `Core.PROMET` (`prometBad`: preverjen kot avti), **ni** v `Core.MODELS`: ni v garaži, meniju, karieri, med tekmeci.
- Na progah Južne Amerike (države v `PROMET_SETS.ja` v `js/core.js`: Čile, Peru, Brazilija, Argentina …) nadomestijo osebne avte prometa
  (`prometOf(T)` po državi iz `T.def.en.name`); drugod promet ostane, kot je.
- Risanje (`js/render.js`, »the open road«): daleč kvadri velikosti vozila (`rdPmFarGeo`), blizu (do `PM_NEAR_D` 45 m, največ `PM_NEAR`
  4) zunanja lupina kit telesa z barvo iz `v.pc` (`rdPmGeo`), oboje z instancami (malo klicev risanja).
- Trk (`Traffic._dent`, od 22. 12. 2026 za vsa vozila v prometu): poškodba je po energiji trka na kilogram vozila (`pmAmt`): `amt = (v² · 0,5 · mo / (ms + mo) − 3,06) / 121`,
  `v` hitrost približevanja obeh vozil v m/s, `ms` masa vozila, `mo` masa drugega (avto 1300 kg). Conam (`dz`) prišteje `1,7 · amt`, zato **pragovi `th` in `cth` ne potrebujejo faktorja mase**.
  Med enako težkima avtoma: 50 km/h `dz` 0,63 (čelo vdrto, luči, odbijač in šipa), okrog 57 km/h še pokrov, 70 km/h razbitina (`PM_WRECK` 0,75), okrog 76 km/h prvo kolo; avtobus ob avtu pri 50 km/h le 0,08.
- Vozilo z modelom postane polni `Car` (`v.car`, do `PM_FULL` 12 hkrati, `tf.pmCars`) s poškodbami kot KOLIBRI (udrtine, odpadli deli, razpokana stekla, odtrgano kolo = razbitina `v.wreck`);
  odbijač in pokrov prometa odpadeta po svoji coni, ne šele pri 70 % (`maskHeld`). S polnim pogledom (`makeView`, `road.pmV`) se nariše najbližjih nekaj (4, pri 12 ali več avtih v dirki 3,
  na nizki stopnji 2), druga so zmečkana na lupini (`rdPmViews`, `aCrush`), njihovi kosi so instance (`rdBits`). Fizika vožnje se ne spreminja.
- Splošna vozila brez svojega modela (kombi, avtobus, tovornjak s priklopnikom, manjši tovornjak; `PM_GEN` v `js/core.js`) imajo samo tabelo delov: luči, odbijača, maska, pokrov, kolesa.
  Cela so na navadni lupini, poškodovana na svoji gostejši (`road.VH`, `rdShell`), kjer so odpadli deli skriti (`aPart`, maska v `aDim`). Čelno z avtom odpadejo luči in odbijač pri skupaj: kombi 47 in 52 km/h, manjši tovornjak 53 in 68,
  avtobus 60 in 78, tovornjak s priklopnikom 70 in 86. Vozilo, ki ostane na pasu, a izgubi del, zavre (`v.hb`, 5 m/s²), stoji 6 s z utripalkami in odpelje.
- Barve: `colors` brez črnih in zelo temnih (test: svetlost ≥ 0,22).
- Testi: `tests/promet.test.js` (jedro), `tests/browser/promet.test.mjs` (risanje, trk; `PROMET_SLIKE=<mapa>` shrani sliki).

## Vozila (ena seja Opus na vozilo)

| # | id | IME | vrsta | dolžina | barva |
|---|---|---|---|---|---|
| 1 | gvanako | GVANAKO | dvokabinski poltovornjak | 5,3 m | bela |
| 2 | pasavec | PASAVEC | majhen poltovornjak na osebnem avtu, 2 vrat | 4,5 m | rdeča |
| 3 | tukan | TUKAN | kompaktni hatchback, 5 vrat | 4,1 m | srebrna |
| 4 | nandu | NANDU | mestni hatchback, 5 vrat | 4,15 m | modra |
| 5 | lama | LAMA | hatchback z višjim pragom | 4,0 m | bež ali bron |
| 6 | alpaka | ALPAKA | hatchback z ostrimi linijami | 4,0 m | bela |
| 7 | tapir | TAPIR | majhen SUV | 4,2 m | oranžna |
| 8 | kapibara | KAPIBARA | zelo majhen hatchback v videzu crossoverja | 3,7 m | rumena |
| 9 | vikunja | VIKUNJA | kompaktni SUV | 4,3 m | srebrna ali kovinsko modra |
| 10 | papiga | PAPIGA | mikro hatchback | 3,6 m | svetlo modra |
| 11 | ocelot | OCELOT | majhen SUV | 4,25 m | rdeča |
| 12 | lenivec | LENIVEC | škatlast hatchback s 3 vrati (80. in 90. leta) | 3,8 m | bela |

## Postopek seje vozila

1. Veja `promet-ja/<id>` iz `promet-ja/osnova`. Spreminja **samo** `js/promet/<id>.js` in eno vrstico v `index.html` (GVANAKO:
   zamenja predlogo v `js/promet/gvanako.js`, vrstica že obstaja).
2. Predloga: `js/promet/gvanako.js` (kopija KOLIBRIJA brez `mounts`, `expect`, `knockK`; `price: 0`). Kopiraj, spremeni `id`, `name`,
   `ord` (90 + #), `desc`, `colors`, mere (`a`, `b`, `rw`, `len`, `wid`, `mass` po resničnem razredu) in `look` (kit telo).
3. Raven podrobnosti in poškodb kot KOLIBRI (`docs/avti-kolibri.md`): deli `K.part` z mesti za odpadanje (vrata, pokrovi, odbijači,
   ogledala, luči), stekla, notranjost, kolesa. Prave mere razreda, **izmišljena oblika**: brez znakov, mask, linij ali imen znamk.
   Dodatek uporabnika 29. 11.: »Vozila naj bodo podobna kot na sliki, naj ne bodo ista, da nas nihče ne toži.« Enak tip, velikost in
   razmerja (poltovornjak, hatchback, SUV …), vendar lastna oblika. Ne kopiraj značilnih potez izvirnika: oblike maske in žarometov,
   zadnjih luči, linij na boku, oblike stekel, platišč. Brez znamk, logotipov, napisov in imen modelov. Na sliki možnosti seja v eni
   vrstici napiše, v čem se vozilo razlikuje od izvirnika.
4. Najprej 2–3 možnosti s slikami (kamera za avtom, celo in poškodovano: `PROMET_SLIKE=<mapa> node tests/browser/promet.test.mjs`
   pokaže vozilo, ki ga promet izbere; za svoje vozilo začasno postavi samo njega v `PROMET_SETS.ja` lokalno, ne commitaj) na stran
   Odločitve (`docs/vprasanja.md`), en »ok«; medtem dela naprej. Dodaj tudi pogled od blizu (celo in poškodovano vozilo), da se
   poškodbe dobro vidijo (uporabnik 29. 11.).
5. Testi: `node tests/promet.test.js`, `npm run test:related`, `node tools/stamp.js --check`.
6. Zeleno: `git fetch origin promet-ja/zbirna && git merge origin/promet-ja/zbirna`, nato `git checkout promet-ja/zbirna && git merge
   promet-ja/<id> && git push origin promet-ja/zbirna` (nikoli `--force`; ob zavrnitvi ponovi fetch in merge).
7. En osnutek PR `promet-ja/zbirna` → `main` (odpre ga prva seja, ki združi; ostale ga samo posodobijo); združevanje vodi seja
   Združevanje. Seja s kodo se ne naroči na PR.

## Stanje

- Osnova: veja `promet-ja/osnova`, PR #1315 (register, promet, risanje, trk, testi; GVANAKO kot predloga z obliko KOLIBRIJA).
- Zbirna veja: `promet-ja/zbirna`.
- 29. 11. ob 19.27: zagnanih 12 sej vozil (Opus, iz `promet-ja/osnova`, oznaka `promet-ja`, naslov »Promet JA n/12: IME«):
  1 gvanako `session_01UuPU9DZBpFrPNsp4syHX7v`, 2 pasavec `session_01UuPU9DpcWPdpnb6283kihj`,
  3 tukan `session_01UuPU9Bud5ZUXyiAYZK98Tr`, 4 nandu `session_01UuPU9B8pJgvezP5TxvPaT8`,
  5 lama `session_01UuPU9DiNTafodJ8jX6HSBp`, 6 alpaka `session_01UuPU9DjhaTQv2K8xv3qgXr`,
  7 tapir `session_01UuPU9Cfs7pQJaZAceETRKc`, 8 kapibara `session_01UuPU9DFK2NZDHQZNFEpSXB`,
  9 vikunja `session_01UuPU9EEhbBeS9Guqq99U3K`, 10 papiga `session_01UuPU99r4iKvhjvgjJtRcM2`,
  11 ocelot `session_01UuPU9EEu1FZ5YgZqtMWiQq`, 12 lenivec `session_01UuPU9DkjbDaZwP9AidaWvG`.
  Seje poganjajo samo hitre teste (promet, browser promet, kit, stamp), ne celotnega `test:related`.
- Predaja osnove: zeleno promet 11/11, traffic 26/26, fleet, kit, browser promet 3/3, stamp. `npm run test:related` na `osnova` je
  ustavila časovna omejitev 2 h (71/97 zelenih, nobena prava napaka; `startcam` prekinjen, ostalih 25 ni teklo). Naslednja seja osnove: poženi `npm run test:related` na `promet-ja/osnova`; kar je
  rdeče, popravi na `osnova` (push na `osnova` in `zbirna`) in sejam vozil sporoči `git merge origin/promet-ja/osnova`.
- 2. 12. (prevzem partyslo, O-2-9): svež `main` v `osnova` in `zbirna`; popravek: polni `Car` trčenega vozila se je risal na pol poti
  do izhodišča (`_pmSync` ni nastavil prejšnje lege `px/pz/py/ph`), zdaj na mestu vozila; nov preizkus v `tests/browser/promet.test.mjs`.
