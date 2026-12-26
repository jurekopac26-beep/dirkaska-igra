# Montréal: videz bliže resničnemu kraju (25. 12. 2026)

Slike iz igre, kamera za avtom, ležeča slika 1280 × 720. Na vsaki sliki je levo prej (`main` @ `9870c72cc`), desno potem (veja `proge/montreal-videz-2512` @ `70600cc62`). Ime datoteke je mesto v metrih od štarta.

| Slika | Kaj se spremeni |
|---|---|
| `0` | stavba v boksih (odprti nadstropji s sedeži za stekleno ograjo, bel rob strehe, les samo spodaj, poševni beli stebri), makadamsko parkirišče, voda |
| `150` | peščena igrišča namesto svetlo zelene trate |
| `340` | mirnejše lise na travi, enonadstropna lopa namesto stolpa, stranska cesta sega do brega |
| `900` | robnik samo tam, kjer ga ima OSM, gladek breg, voda, krošnje |
| `1380`, `1800` | mirnejši rob ceste, krošnje |
| `2590` | makadamsko parkirišče |
| `3450` | pot na levem bregu in stranska cesta desno |
| `3900` | plavajoči leseni pomol in pot desno |
| `4050` | asfaltna pot namesto svetlega tlaka, brez odvečnih kosov robnika |
| `4200` | enonadstropni kiosk namesto rjavega stolpa |
| `0-vecer`, `1800-vecer`, `4200-vecer` | ista mesta zvečer |
| `900-dez`, `4050-dez` | ista mesta v dežju |

Narejeno z `node tools/shot.mjs montreal --m <mesta> --lezece --velika --pred <mapa igre z main>`, za večer `--cas vecer`, za dež `--vreme dez`; para sta zlepljena in shranjena kot JPG.

Popis razlik, viri in meritve so v oddaji na #2308.
