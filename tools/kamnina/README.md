# Barva kamnine in golih tal (Sentinel-2, 2022)

Vir tabele `K` v `js/kamnina.js` (stikalo `?kamnina=1`, privzeto izklopljeno).

1. `node tools/kamnina/poti.js /tmp/poti.json` – sredinske črte nezamrznjenih prog v lat/lon.
2. `python3 tools/kamnina/vzorci.py /tmp/poti.json tools/kamnina/meritve.json [id,id]` – en posnetek brez oblakov na progo
   (STAC earth-search.aws.element84.com, COG sentinel-cogs), gola tla (SCL 5, NDVI < 0,25) v pasu 15–60 m od ceste,
   kjer jih je premalo, 60–200 m.
3. `kamnina.json`: odboj (refl), posnetek in faktor barve k (barva proge proti mediani, omejeno 0,8–1,25).

Contains modified Copernicus Sentinel data 2022.
