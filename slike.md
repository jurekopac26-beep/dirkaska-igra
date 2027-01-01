# P28, avtošola: trki (slike prej in potem)

Prej: `zbirna/krog16` (`dcbe58f7`). Potem: `sola/trki-P28-0101`. Ista mesta, ista kamera za avtom, isti trki (enako število sunkov z enako hitrostjo).

## Dopolnitev: vozila na parkirišču se ob trku vidno poškodujejo

Prej: veja pred to spremembo (`f14831d9`, z združeno `zbirna/krog18`). Potem: `sola/trki-P28-0101` (`8f18bd49`). Isti trki, ista kamera za avtom, visoka kakovost s sencami.

- `parkirisce-nosovi-prej.jpg` / `parkirisce-nosovi-potem.jpg`: izrezi nosov vseh štirih velikih vozil po trku pri 90 km/h (avtobus, gasilsko vozilo, vlačilca). Prej se samo premaknejo in ostanejo cela. Potem imajo udrt nos, razbito vetrobransko steklo z drobci in ugasnjeno luč; pri vlačilcu s cisterno potemni tudi maska.
- `parkirisce-bus-prej.jpg` / `parkirisce-bus-potem.jpg`: avtobus, cela slika (premik 0,33 m, enak prej in potem).
- `parkirisce-gasilsko-prej.jpg` / `parkirisce-gasilsko-potem.jpg`: gasilsko vozilo (premik 0,27 m).
- `parkirisce-cisterna-prej.jpg` / `parkirisce-cisterna-potem.jpg`: vlačilec s cisterno, trk v vogal (premik 0,05 m).
- `parkirisce-zrcalni-prej.jpg` / `parkirisce-zrcalni-potem.jpg`: drugi vlačilec, trk v vogal (premik 0,16 m).
- `parkirisce-vrsta-prej.jpg` / `parkirisce-vrsta-potem.jpg`: pet sosednjih avtov v vrsti, zadetih v zadek pri 79 km/h; z verižnimi trki je premaknjenih 14 vozil. Prej sta dva najbližja avta narisana kot cela vozila iz dirke (s škodo iz dirke), drugih 12 je samo premaknjenih. Potem so štirje najbližji cela vozila iz dirke, drugih 10 ima udrtine, ugasnjene luči in razbite šipe na svoji mreži. Od daleč je razlika majhna.
- `parkirisce-vrsta-izrez-prej.jpg` / `parkirisce-vrsta-izrez-potem.jpg`: izrez iste slike v polni ločljivosti.
- `parkirisce-nova-voznja-prej.jpg` / `parkirisce-nova-voznja-potem.jpg`: nova vožnja po razbitem parkirišču. Obakrat so vsa vozila spet cela in na svojih mestih (0 zadetih).
- Poraba v prizoru z vrsto (visoka kakovost): prej 110 klicev risanja in 964.403 oglišč, potem 159 klicev in 1.004.477 oglišč. Prizor je nad 900 tisoč že prej; sprememba doda okoli 4 %. Pri običajni kakovosti brskalniški test ostane pod 300 klici in 900 tisoč oglišči.

## Točka 2: velika vozila se ob trku premaknejo

- `vozilo-bus-prej.jpg` / `vozilo-bus-potem.jpg`: trk v avtobus na parkirišču. Prej se avtobus ne premakne (0 m), igralčev avto je cel. Potem se premakne za 0,84 m, ostane na tleh, igralčev avto ima udrt pokrov in ob njem so odkruški.
- `vozilo-gasilsko-prej.jpg` / `vozilo-gasilsko-potem.jpg`: trk v gasilsko vozilo. Prej 0 m. Potem 0,68 m, na tleh.
- `vozilo-cisterna-prej.jpg` / `vozilo-cisterna-potem.jpg`: trk v vlačilec s cisterno (v vogal). Prej 0 m. Potem 0,12 m, na tleh.
- `vozilo-zrcalni-prej.jpg` / `vozilo-zrcalni-potem.jpg`: trk v drugi vlačilec (v vogal). Prej 0 m. Potem 0,38 m, na tleh.

## Točka 1: igralčev avto se poškoduje samo za to vožnjo

- `avto-po-trku-prej.jpg` / `avto-po-trku-potem.jpg`: trije trki pri 20 m/s v parkiran avto v mestu. Prej je avto cel (škoda 0). Potem škoda 0,20, sprednji del udrt za 0,35, odkruški na cesti.
- `avto-po-trku-blizu-prej.jpg` / `avto-po-trku-blizu-potem.jpg`: isti prizor od blizu.
- `kolo-izid-prej.jpg` / `kolo-izid-potem.jpg`: trki pri 28 m/s. Prej po 12 trkih ni nič (škoda 0, vožnja teče naprej). Potem po 7 trkih odpadeta dve kolesi, vožnja se konča, plošča »Šola ni opravljena« z razlogom.
- `naslednja-voznja-prej.jpg` / `naslednja-voznja-potem.jpg`: naslednja vožnja po poškodovani. Obakrat je avto cel (škoda 0); v shranjeno igro se nič ne zapiše.
- `naslednja-voznja-blizu-prej.jpg` / `naslednja-voznja-blizu-potem.jpg`: isti prizor od blizu.

## Točka 3: strel pri 100 m/s v parkiran avto v mestu (brez slike)

- Ponovitev na `zbirna/krog16`: `node tests/sola-telesa-svet.test.js`, avto gre 0,488 m v telo pri meji 0,413 m. Potem: pod mejo, test zelen (23 preverb), test in meja nespremenjena. Dodatne preverbe: `tests/sola-trki.test.js`.
