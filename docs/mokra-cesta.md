# Mokra cesta v dežju (O-3-15)

Samo videz mokrega asfalta, ko na progi že dežuje; vreme, oprijem in fizika so nedotaknjeni. Vse je v senčilniku ceste (`js/world-dez.js`): nič novih mrež, klicev risanja ali oglišč.

**Izbira: B** (Matej, 5. 12. 2026): zmeren odsev neba proti obzorju, luže (temnejše dno, zrcalo neba) in krogi kapljic. Možnosti A (močnejši odsev) in C (več in večje luže, močnejši krogi) ter stikalo `?mokro=` so odstranjeni.

Krogi kapljic se gibljejo, zato so na mirujoči sliki komaj vidni; vidni so le do ~38 m od kamere in samo, dokler dežuje (na cesti, ki je po dežju še mokra, jih ni).

Luže so tam, kjer jih izračuna senčilnik (`dzB`, s celimi števili, zato enako na vsakem grafičnem čipu); isti račun ima `World.dez.lisa(x, z, voda)` za pljusk pod kolesi (`js/pljusk.js`): igralec, tekmeci, promet in posnetek dirke. Vožnje ne upočasnijo.

Ogled: `index.html?proga=spa&vreme=dez`. Slike pred in po so v PR #1509.
