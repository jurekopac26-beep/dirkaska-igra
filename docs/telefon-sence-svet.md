# Telefon: polne sence ob presežku moči in svet stopnjo nižje ob trajni počasnosti

Lastnik: partyslo · Veja: `grafika/telefon-sence-N3-0101` (prenos iz PR #1877, veja `telefon/sence-svet`) · Odločitve uporabnika: 22. in 23. 12. 2026 (stran Odločitve)

Nadaljevanje `docs/telefon-samodejna-kakovost.md`. Oboje je samo risanje: fizika vožnje, kamera (`chase`) in
zamrznjene proge se ne spreminjajo; ločljivost v gneči ostane pri najmanj ×0,8; meje ~300 klicev in ~900 tisoč
oglišč veljajo naprej (`tests/golden/perf.json`). Pred `main`: slike zdaj in potem na strani Odločitve.

## (b) Polne sence na telefonu samo ob trajnem presežku moči

Telefon (`pointer: coarse`) začne s cenejšimi sencami kot doslej. Polne dobi samo, če je presežek trajen:

- **Okno s presežkom** (2 s): hitrost zaslona drži, ločljivost ×1, vsi učinki, vidna razdalja rastja cela,
  delo sličice na glavni niti največ 8 ms (polovica sličice pri 60 Hz), na zaslonih nad 100 Hz pa sličice brez
  omejitve vsaj 80 na sekundo.
- **30 takih oken zapored (60 s)**: polne sence ob naslednjem premoru (štart dirke, premor); nikoli med vožnjo.
  Eno okno brez presežka pred premorom odločitev prekliče, šteje se znova od začetka.
- **Nazaj**: prvo okno po vklopu se ne sodi (prevajanje senčilnikov); nato dve prekratki okni zapored ali eno
  pod 50 sličic na sekundo vrneta cenejše ob naslednjem premoru, do konca obiska brez novega poskusa.
- Igralčeva izbira (Nastavitve · Sence) samodejnost ustavi. Računalnik: brez spremembe.
- Na 60-Hz zaslonu čas sličice presežka grafične kartice ne pokaže, zato tam šteje delo glavne niti, kartico
  pa presodi opazovanje po vklopu (pravilo »nazaj«).

## (c) Svet stopnjo nižje ob trajni počasnosti

Stopnja podrobnosti sveta (Visoka, Srednja, Nizka: gostota in doseg okrasja, `makeLOD` v `js/world.js`) se
doslej med obiskom ni spreminjala. Zdaj:

- **15 oken (30 s) na dnu vseh cenejših vzvodov** (najnižja ločljivost, učinki na najnižji ravni, še vedno
  prepočasi) brez polnega okrevanja vmes: stopnja se zniža za eno.
- **Omejitev sistema na 30 sličic** (varčevanje z baterijo, 30-Hz zaslon) ne šteje: enakomerne sličice po
  33,3 ms z malo lastnega dela (do 16 ms), ki ostanejo enake, čeprav se je ločljivost znižala vsaj za 0,2. Lažji
  svet tam ne bi pomagal. Telefon, ki je z nižjo ločljivostjo hitrejši, ali počasnejši od 36 ms, stopnjo še vedno
  zniža. Če se omejitev vklopi šele, ko je ločljivost že skoraj na dnu, je pravilo ne prepozna.
- Velja **od naslednje graditve sveta** (naslednja dirka ali »Znova«, tudi v kvalifikacijah, pri »Na štart« in
  »Preskoči kvalifikacije«; ista proga se takrat zgradi znova; med dirko na spletu ne), nikoli med dirko; največ ena stopnja na svet; samo pri nastavitvi »Samodejno«; brez obvestila.
- **Telefon si znižano stopnjo zapomni za naslednje obiske** (uporabnikova odločitev, možnost B): ključ naprave
  `tdgp-raven` v localStorage, stopnja (0 ali 1) z različico igre. Ob zagonu velja nižja od shranjene in zaznane stopnje. Ključ ne gre v
  datoteko profila in ne v kopije. Igralčeva izbira (Podrobnosti ali Grafika) ga pobriše. Brez shrambe ali s
  pokvarjeno vrednostjo velja zaznana stopnja. Računalnik: samo za ta obisk, kot doslej.
- **Po posodobitvi igre telefon enkrat znova poskusi zaznano stopnjo** (uporabnikova odločitev 23. 12.: »Po posodobitvi
  igre«): shranjena stopnja velja samo pri isti različici igre; zapis brez različice šteje za drugo. Če se spet
  zatika, se stopnja zniža kot zgoraj in shrani z novo različico. Različica je `GAME_VER` (`js/game.js`), ista kot za
  dirko na spletu: naslovi vseh skript igre z žigi objave, tudi tistih, ki se naložijo pozneje. Objava, ki spremeni
  samo slike ali slog, zato ne šteje za novo različico.
- Cesta in fizika vožnje sta na vseh stopnjah enaki. Drevesa stojijo na vsaki stopnji malo drugje, zato debla, ki jih
  avto lahko zadene (`js/data/ovire.js`, samo trki »Realistična«), vedno pripadajo stopnji narisanega sveta (`worldTier`).
- Ko igralec sam spremeni Podrobnosti, se tudi ista proga ob naslednjem štartu ali »Znova« zgradi na izbrani stopnji
  (prej šele, ko se je vmes naložila druga proga).

## Koda in testi

- `js/game.js`: `adaptive()` (`perf.sur`, `perf.low`, `perf.lim30`, `lowTick`), `adaptBreak()` (`'full'`), `shadowLite()`,
  `worldTier`, `ensureTrack()`, `raceAgain()`; `keepTier()`, `keptTier()`, `dropTier()` (`tdgp-raven`); za teste `window.__game.adapt` in `adaptFeed(ms, delo, oken)`.
- `tests/browser/sence-svet.test.mjs` (63 preverjanj, Jezero in Toskana; posamezni deli: `… sence-svet.test.mjs A,E`): presežek, preklic, vklop ob premoru, vrnitev,
  zaklep, izbira igralca, znižanje stopnje, omejitev sistema na 30, ponovna graditev ob »Znova« (tudi v
  kvalifikacijah), računalnik brez pravila; shranjena stopnja (zapis, branje po ponovnem nalaganju, izbris, nova različica igre, zapis brez
  različice, shramba, ki zavrača).

## Odprto (za stran Odločitve)

- Meritev na pravem telefonu: pragovi (60 s, 8 ms, 30 s) so izbrani previdno in se po meritvi lahko premaknejo.
- Enakomernih 30 sličic na šibkem telefonu (`docs/telefon-enakomerne-slicice.md`) tu ni; narejene so samo v PR #2063.
