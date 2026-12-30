# Promet: več vrst vozil (O-3-15, točka 8)

Lastnik: partyslo (O-2-12) · Predaja: spodaj, »Narejeno« in »Odprto«

Cilj: v prometu poleg osebnih avtov tudi kombiji, tovornjaki, avtobusi in motorji.

- Brez znamk in logotipov; brez črnih ali zelo temnih barv (CLAUDE.md, »Barve avtov«).
- Fizika vožnje se ne spreminja; samo videz in izbira vozil v prometu.
- Proračun risanja: `tests/golden/perf.json` (do ~300 klicev, ~900 tisoč oglišč).
- Zamrznjenih prog ne spreminjaj.
- Povezano (brez podvajanja): #1290/#1322 (osnova promet), #1315/#1317 (Južna Amerika),
  #1314 (brez kolesarjev in motoristov, 29. 11.; O-3-15 je novejša in motorje vrača,
  kolesarje ne), #1173 in #685 (tovornjaki v garaži, biketraveler), #1274 (luči, biketraveler).

## Narejeno (3. 12. 2026)

`main` je že imel kombije, avtobuse, motorje in vlačilce s polpriklopniki (59 prog s svojo mešanico `traffic.mix`).
Manjkalo je:

- **Tovornjak z zabojnikom** (7,5 t, brez priklopnika; `TFK[6]` v `js/core.js`, `rdBoxTruckGeo` v `js/render.js`):
  na progah brez svoje mešanice 4 % prometa (namesto dela osebnih avtov), vede se kot tovornjak (`kind` 2), ne ustavlja se na
  avtobusnih postajah. Proge s svojo mešanico ga dobijo s šestim številom v `traffic.mix` (po raziskavi proge).
- **Vlačilci in tovornjaki se ne ustavljajo več na avtobusnih postajah** (samo avtobus, `p === 2`).
- **Barve**: iz barv prometa so odstranjene črne in zelo temne (vse barve vsaj 80 svetlosti po Rec.601,
  `tests/promet-barve.test.js`); avtobusi v več barvah.
- Prazni modeli vozil se ne rišejo (`visible = count > 0`), zato nova vrsta ne doda klica risanja, kjer je ni.
- Neskončna vožnja ostane, kot je bila (`EN.mix` ima pet števil).

## Odprto

- #1314 odstrani motorje, O-3-15 jih vrača: priporočilo, da #1314 obdrži samo odstranitev kolesarjev.
- #1274 (sij oken avtobusa): pogoj `v.p !== 5` naj postane `v.p === 2`, sicer zasveti tudi tovornjak z zabojnikom.
- #1290 (modeli avtov v prometu) se lahko v `js/render.js` prekriva: kdor se združi pozneje, preuredi svojo vejo.
