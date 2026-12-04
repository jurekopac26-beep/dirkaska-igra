# Presek ceste po OSM, proge a–k (izvedba 1)

Širina, pas, podlaga in oznake (`width`, `lanes`, `surface`, `lane_markings`) iz OpenStreetMap (api.openstreetmap.org, ODbL), samo nezamrznjene proge z id a–k. Samo videz: potek, dolžina in fizika ostanejo.

## Narejeno (možnost, vklop `?presek=a`)
| Proga | OSM | V igri | Možnost a |
|---|---|---|---|
| Izoard | D 902 `lane_markings=no` (w201123151, w587253404, w242855031, ~4,9 od 5 km) | prekinjena sredinska črta | brez sredinske črte |
| Kotor | R-1 `lane_markings=no`, `width=3`, `lanes=2` (w36444625, w1359338888, w1359338890, w1359338892) | prekinjena sredinska črta | brez sredinske črte |

Brez parametra je vse kot prej. Po Matejevi izbiri postane izbrana možnost privzeta, stikalo pa gre.

## Ni narejeno (za odločitev ali brez virov)
- **Kotor, širina**: OSM `width=3`, igra 9 m (`halfWidth` 4,5). Širina vpliva na vožnjo, zato ostane, dokler Matej ne odloči.
- **Koli**: ena pot na progi 5040 (w441911361) je `surface=sett`, `lane_markings=no`; iz vzorca ni znano, kje na progi je. Ostala 5040 je `asphalt`, `lanes=2`.
- `lanes=2`, `asphalt`, brez širine in oznak (ni spremembe): Ella, Furka, Gudauri, Canaries, Chamarel, Isalo, Kanaba, Koror.
- Dirkališča (`raceway`, brez podatkov o pasovih): Aguascalientes, Batangas, Biķernieki, Buriram, Envalira, Kagerod, Kildare (en makadamski odsek, w1238714135).
- Brez oznak v OSM ali brez id poti v repozitoriju: Hiva, Cusco, El Jem, Isuna, Krasna Hôrka, Balea, Bathurst, Caracoles, Chapman, Hakone, Harju, Katu.
- Oznake za Ghoufi, Harju, Killarney in Kanaba so bile že pregledane v PR #1008; tu niso ponovljene.
