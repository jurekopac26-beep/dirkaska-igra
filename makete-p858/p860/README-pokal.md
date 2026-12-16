# P860 – kartica pokala z več vozili: tri različice (samo slike)

Makete, **nič kode igre**. Posnete v resničnem zaslonu kariere (veja `kariera/zemljevid-po-nacrtu`, 19f8288),
kartice so v odprto okno vbrizgane samo za posnetek (`orodja/pokal.js`). Okna »CLASS CUPS« na tej veji še ni,
zato je odprto okno OPEN ROADS, naslov je prepisan.

| mapa | različica | ozadje |
|---|---|---|
| `pokal-1/` | **1 · Pokrajina** | ena ilustrirana pokrajina – država prve proge pokala |
| `pokal-2/` | **2 · Tri dežele** | tri poševna polja, vsako pokrajina ene države pokala (vrstni red kot zastave) |
| `pokal-3/` | **3 · Proge** | modeli treh prog iz igre (`assets/tracks/<id>.webp`) nad zatemnjeno pokrajino, vozila na asfaltu |

V vsaki mapi: `pokoncno.png` (390x845), `pokoncno-2.png` (isti zaslon, seznam pomaknjen), `lezece.png` (844x390).

## Kaj je po resnici
- **Velikost vozil**: vsi izrezi so iz `Render.carShot` (pogled 34f), merilo vsakega je izmerjeno (px na meter) in
  vsa vozila so narisana v **istem merilu** – tudi med karticami (pokončno 14,3 px/m, ležeče 10,6 px/m).
  Vlačilec z dvema cisternama ≈ 22,5 m, cisterna ≈ 13,7 m, tovornjak ≈ 6 m, klasiki 3,2–4,7 m, mali avti ≈ 3–4 m.
  Tabela meril: `avti-merilo/cars.json`.
- **Proge, km, stopnja**: iz igre (`kariera().atlas`): Trucks = Khiva (Uzbekistan), Montréal (Canada), Sepang (Malaysia), 33,3 km;
  Off-road = Killar (India), Mã Pí Lèng (Vietnam), Ella (Sri Lanka), 9,3 km; Classics = Mã Pí Lèng, Mombasa (Kenya),
  Buriram (Thailand), 18 km; Small cars = Ghoufi (Algeria), Khiva, Luanda (Angola), 14 km. Države preverjene v `js/tracks/`.
- **Vozila**: samo obstoječi modeli igre, brez znamk in emblemov (številka 7 je štartna številka), nobeno črno;
  v ozadju ni napisov. Zvezdice in zlati pokal so samo za prikaz stanj.

Ni narejeno: žarometi z odsevi kot na vzorcu (položaji luči za te modele niso izmerjeni) – dodam po izbiri različice.
