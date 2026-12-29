# Odprtje menija prog brez gradnje vseh prog

29. 12. 2026, veja `zmogljivost/meni-prog-2912`. Merilo: `node tools/meni-prog.mjs`.

## Kaj je bilo narobe

- **Stari seznam prog** (`buildTrackScreen`: `file:`, `?menu=old`, shranjena izbira starega menija, zasilni izhod, če novi meni odpove) je ob prvem odprtju
  zgradil `Core.Track` za vse proge na seznamu (115) v eni sliki. Rabil je samo dolžine, število ovinkov in kontrolnih točk ter zemljevid od zgoraj.
- **Pokali** (`buildChampScreen`, stari **in novi** meni) so zaradi kilometrov zgradili proge vseh pokalov (28, še brez drugih).
- **Novi meni** (privzeti) ob odprtju izbire prog ne gradi nobene proge; številke ima v `js/menu-data.js`. Za število ovinkov testnih prog (NEUPORABNO) jih je zgradil 6.
- Zagon, kariera in garaža ne gradijo drugih prog kot tisto, ki se vozi (naslovnica).

## Kaj je zdaj

- `MENU.mere` (`js/menu-data.js`, zapiše `node tools/menu-lens.js`): za vsako progo dolžina, dolžina dirke, kontrolne točke, ovinki, križanja v dveh ravneh.
  `tests/menu-lens.test.js` preveri, da se ujema s progo igre. **Po novi progi ali spremenjeni cesti poženi `node tools/menu-lens.js`** (kot doslej). Proga brez vrstice se zgradi kot prej.
- `mereOf`, `outlineOf` v `js/game.js`: zemljevid nariše iz orisa (srednja črta, start, cilj, kontrolne točke; ista koda `Core.Track` brez robov, višin, idealne linije in ovinkov), do bita enakega cesti igre.
- Zemljevidi se rišejo za karte v vidnem polju in en zaslon naprej, največ 4 ms na sličico; druge, ko se do njih pomakneš.
- `Core.Track` za dirko se ne spremeni. Proga, ki jo je prej zgradil seznam, se zdaj zgradi na zaslonu nalaganja.

## Meritev

Najdaljše opravilo glavne niti (ms), Pixel 7 ležeče, brskalnik brez zaslona s programskim risanjem. V oklepaju število zgrajenih prog.

| Korak | prej ×1 | zdaj ×1 | prej ×4 počasnejši procesor | zdaj ×4 |
|---|---|---|---|---|
| stari seznam, prvo odprtje | **8226** (115) | **144** (0) | **30790** (115) | **370** (0) |
| stari seznam, drugo odprtje | 298 | 135 | 929 | 319 |
| novi meni, pokali | **2074** (28) | **162** (0) | **12314** (28) | **208** (0) |
| novi meni, NEUPORABNO: pokali | 157 (6) | 192 (0) | 806 (6) | 240 (0) |
| novi meni, izbira prog prvič | 497 | 506 | 2645 | 1130 |
| kopica po pokalih oziroma seznamu (MB) | 148 / 163 | 138 / 131 | 146 / 163 | 135 / 130 |

Številke novega menija ×4 so merjene ob drugih testih in zato grobe; razlika pri prvi izbiri prog je šum, ker je ta veja ne spreminja.

- Programsko risanje samo porabi 115–160 ms na sličico že na naslovnici, zato cilja »nobena slika nad 100 ms« tu za celo sličico ni mogoče potrditi.
  Lastno delo starega seznama brez risanja sveta (×1): klic odprtja 64 ms prvič in 11 ms drugič, najdaljši kos risanja zemljevidov 18 ms; prej 7,9 s ali več.
- **Prva izbira prog v novem meniju (~500 ms) ostane**: proge ne gradi; večina je risanje prizora in prevajanje senčilnikov. To ni del te spremembe.
- Zemljevidi in besedila vseh 116 kart (863 × 360 slovensko, 412 × 839 angleško) ter pokalov so enaki do pike in črke.
- Na pravem telefonu ni merjeno.
- Preverjeno: golden vožnje vseh prog brez razlik (567 primerov), povezani testi brez brskalnika (22), v brskalniku `meni-prog`, `champ`, `menu`, `menu-2`,
  `menu-3`, `smoke`, `lang`, `cars-ui`, `flystart`, `prvenstvo-vrstica`, `quick`. Drugi brskalniški testi niso bili pognani.
