# Pikes Peak, ZDA: višinski profil po višinskem modelu (realizem, točka 5)

Lastnik: croatiadata (O-3-15). Velja za `pikes` in `pikesg` (makadam vzame postavitev in višine iz `pikes`).

## Zakaj ta proga

Višine Pikes Peaka so bile edine na pravi progi, ki niso iz višinskega modela: 8 ročnih točk (`elev`), med njimi enakomeren vzpon
5–10 %, brez ravnin in krajših strmin. Resnična cesta ima ravnejši odsek pri Glen Covu, strmejše serpentine (»W's«), skoraj ravno
pot čez Devil's Playground in strm zadnji del pod vrhom.

## Viri

- Sredinska črta resnične ceste (Pikes Peak Highway od starta dirke na 2862 m do vrha): © OpenStreetMap contributors, ODbL 1.0,
  prek Overture Maps Foundation (izdaja 2026-11-18.0, tema transportation; OSM API in Overpass sta v oblačni seji blokirana).
- Višine: Copernicus DEM GLO-30 (ploščici N38 W105 in N38 W106): produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and
  © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
- Splošna dejstva (19,99 km, start 2862 m, vrh 4301 m) ostanejo kot doslej.

## Postopek

Postavitev ostane ročno narisana in sorazmerno skrajšana (~6,2 km od ~20 km), zato se višine ne prepišejo po metrih, ampak po
deležu poti: točka igre na deležu `f` med startom in ciljem dobi **naklon** resnične ceste na istem deležu (višinski model vzdolž
črte OSM, zglajen čez ~150 m resnične ceste, da celice 30 m na serpentinah ne delajo stopnic; omejen na −6 do +11,5 %). Višina v igri je vsota teh naklonov
po metrih igre, zato so vzponi, ravnine in strmine kot v resnici, skupni vzpon pa ostane ~440 m (HUD kaže prave višine linearno). Za ciljem cesta do vrha rahlo raste (~3 %, kot zadnji metri modela pod vrhom).
