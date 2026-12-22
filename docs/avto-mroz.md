# MROŽ E: električni pickup 4x4

Odločitev Mateja na #1162 (3. 12. 2026): en nov avto na sejo do 50 avtov. Seja P36 (biketraveler), veja `avto-mroz`. Tip, ki ga v voznem parku še ni: **električni pickup 4x4** (TUR 6x6 je pickup z motorjem V8, VIDRA E električni fastback).

| | |
|---|---|
| Datoteka | `js/cars/mrozdirka.js` (KIT, `VEHICLE_DEFS.push`) |
| Kategorija, red | `elektricni`, `ord` 5 (za VIDRO) |
| Mere | 6,00 × 2,10 × 1,96 m, medosje 3,70 m, previsa 1,05 / 1,15 m |
| Moč / masa | 600 kW / 3000 kg (200 W/kg), AWD, dva motorja, en prestavni |
| Izmerjeno | 0–100 3,25 s, končna 196 km/h, bočno 2,30 g, 100–0 25,9 m |
| `expect` | t100 3,05–3,45, vmax 189–203, latG 2,25–2,35, d100 25,0–26 |
| Cena | 110.000 kovančkov |
| Proračun | zunanji 1284 trikotnikov, notranji 402; igralec 13 klicev / 14,6 tisoč oglišč, tekmec 9 / 9,1 tisoč; `nring` ×99: 423 klicev, 742 tisoč oglišč |
| Videz | zaprt nos s svetlobnim pasom LED, vitki žarometi, odprt keson (obloga, dva zaboja), rdeč pas na zadnjih vratih, ledeno moder pas nad grafitnim pragom, grafitni blatniki, odbijača in ogledala (nič črnega), strešni nosilci |

Fizika vožnje se ne spreminja: samo nastavitve v obstoječem okviru (`phys`, `arc`). Barve za izbiro (`docs/slike/mroz/`): ledeno modra 0x7fb8d8 (izbrana, odločitev 3. 12.; tudi pas nad pragom), bela 0xeef2f4, oranžna 0xe0892c. V garaži je privzeta najbližja barva palete, srednje modra (16 barv nima ledeno modre).
