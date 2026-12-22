# Telefon: polne sence ob presežku moči in svet stopnjo nižje ob trajni počasnosti

Lastnik: partyslo · Veja: `telefon/sence-svet` (iz `telefon/zbirna`, #1660) · Odločitvi uporabnika: 22. 12. 2026 (stran Odločitve)

Nadaljevanje `docs/telefon-samodejna-kakovost.md`. Oboje je samo risanje: fizika vožnje, kamera (`chase`) in
zamrznjene proge se ne spreminjajo; ločljivost v gneči ostane pri najmanj ×0,8; meje ~300 klicev in ~900 tisoč
oglišč veljajo naprej (`tests/golden/perf.json`). Pred `main`: slike zdaj in potem na strani Odločitve.

## (b) Polne sence na telefonu samo ob trajnem presežku moči

Telefon (`pointer: coarse`) začne s cenejšimi sencami kot doslej. Polne dobi samo, če je presežek trajen:

- **Okno s presežkom** (2 s): hitrost zaslona drži, ločljivost ×1, vsi učinki, vidna razdalja rastja cela,
  delo sličice na glavni niti največ 8 ms (polovica sličice pri 60 Hz), na zaslonih nad 100 Hz pa sličice brez
  omejitve vsaj 80 na sekundo.
- **30 takih oken zapored (60 s)**: polne sence ob naslednjem premoru (štart dirke, premor); nikoli med vožnjo.
- **Nazaj**: prvo okno po vklopu se ne sodi (prevajanje senčilnikov); nato dve prekratki okni zapored ali eno
  pod 50 sličic na sekundo vrneta cenejše ob naslednjem premoru, do konca obiska brez novega poskusa.
- Igralčeva izbira (Nastavitve · Sence) samodejnost ustavi. Računalnik: brez spremembe.
- Na 60-Hz zaslonu čas sličice presežka grafične kartice ne pokaže, zato tam šteje delo glavne niti, kartico
  pa presodi opazovanje po vklopu (pravilo »nazaj«).

## (c) Svet stopnjo nižje ob trajni počasnosti

Stopnja podrobnosti sveta (Visoka, Srednja, Nizka: gostota in doseg okrasja, `makeLOD` v `js/world.js`) se
doslej med obiskom ni spreminjala. Zdaj:

- **15 oken (30 s) na dnu vseh cenejših vzvodov** (najnižja ločljivost, učinki na najnižji ravni, še vedno
  prepočasi ali pri enakomernih 30) brez polnega okrevanja vmes: stopnja se zniža za eno.
- Velja **od naslednje graditve sveta** (naslednja dirka ali »Znova«; ista proga se takrat zgradi znova),
  nikoli med dirko; največ ena stopnja na svet; samo pri nastavitvi »Samodejno«; samo za ta obisk; brez obvestila.
- Okrasje ni del fizike: cesta, ovire in trki so na vseh stopnjah enaki.

## Koda in testi

- `js/game.js`: `adaptive()` (`perf.sur`, `perf.low`, `lowTick`), `adaptBreak()` (`'full'`), `shadowLite()`,
  `worldTier`, `ensureTrack()`; za teste `window.__game.adapt` in `adaptFeed(ms, delo, oken)`.
- `tests/browser/sence-svet.test.mjs` (31 preverjanj, Jezero in Toskana): presežek, vklop ob premoru, vrnitev,
  zaklep, izbira igralca, znižanje stopnje, ponovna graditev ob »Znova«, računalnik brez pravila.

## Odprto (za stran Odločitve)

- Ali naj se znižana stopnja zapomni med obiski (zdaj velja samo za obisk)?
- Meritev na pravem telefonu: pragovi (60 s, 8 ms, 30 s) so izbrani previdno in se po meritvi lahko premaknejo.
