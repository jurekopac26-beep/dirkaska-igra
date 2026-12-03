# Mokra cesta v dežju: tri možnosti videza (O-3-15)

Samo videz mokrega asfalta, ko na progi že dežuje; vreme, oprijem in fizika so nedotaknjeni. Vse je v senčilniku ceste (`js/world-dez.js`): nič novih mrež, klicev risanja ali oglišč. Dokler Matej ne izbere, ni vključena nobena (videz kot doslej).

| | Kaj | Ogled |
|---|---|---|
| A | močnejši odsev neba proti obzorju | `index.html?proga=spa&vreme=dez&mokro=a` |
| B | zmeren odsev, luže (temnejše dno, zrcalo neba), krogi kapljic | `…&mokro=b` |
| C | odsev, več in večje luže, močnejši krogi kapljic | `…&mokro=c` |

Krogi kapljic se gibljejo, zato so na mirujoči sliki komaj vidni; vidni so le do ~38 m od kamere in samo, dokler dežuje.

![Spa](slike/mokra-cesta-spa.webp)
![Sa Calobra](slike/mokra-cesta-sacalobra.webp)

Po izbiri: izbrana možnost postane privzeta, stikalo `mokro=` in drugi dve se odstranita.
