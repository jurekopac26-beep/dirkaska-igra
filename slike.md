# P28, avtošola: trki (slike prej in potem)

Prej: `zbirna/krog16` (`dcbe58f7`). Potem: `sola/trki-P28-0101`. Ista mesta, ista kamera za avtom, isti trki (enako število sunkov z enako hitrostjo).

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
