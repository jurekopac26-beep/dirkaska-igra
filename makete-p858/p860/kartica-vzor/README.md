# Kartica pokala po vzorcu (P860)

`kartica-vzor.png` – ena kartica, čim bližje vzorcu `open-roads-stil.png`.

- Pokal: Small cars cup (proge Ghoufi – Alžirija, Hiva – Uzbekistan, Luanda – Angola), 14 km · 3 dirke.
- Avti: pico, miska, p206, kolibri – izrisani iz igre (`Render.carShot`), 3/4 spredaj, nizka kamera, v ravni vrsti, prižgane luči, sence, prah. Brez emblemov in znamk.
- Ozadje: angolska savana zvečer (rdeča prst, kamni, trava, akacije, baobab, planote v meglici, nebo z oblaki, sonce z desne).
- `slika-ozadje-avti.jpg` – sama slika; `orodja/` – skripte (samo za makete, ne koda igre).

## Različica 2 (popravki po pripombah)
- Avti: gladek, čist lak brez lis odseva (glajenje svetlosti po laku, mehak odsev), stekla gladka temna.
- Ozadje: mizaste planote z robom, točilom in jarki ter meglico; akacije s polnimi ploščatimi krošnjami; večerno nebo s kopastimi oblaki; tla s prahom, kolesnicami in globino.
- Orodje: `orodja/slika2.py` (`python3 slika2.py c3/ pico,miska,p206,kolibri 0.68 izhod.png`).

## Različica 3
- Avti so neposredni izrisi modelov iz igre (pico, miska, p206, kolibri), brez naknadnega barvanja; barve iz igre (paleta garaže in barve kariere: miska svetlo modra, kolibri rumen); emblem na maski kolibrija je zakrit.
- Ozadje bližje vzorcu: nižje in širše daljne planote v modro-vijoličasti meglici, kopasti oblaki ob obzorju, grmovje in drevesa po ravnici, prašna rdeča tla.
- Orodje: `orodja/slika3.py` (`python3 slika3.py c4/ pico,miska,p206,kolibri 0.54 izhod.png`).

## v4 (16. 12.)
- Avti: pravi modeli iz igre (pico, miska, p206, kolibri), izris s `orodja/shots4.mjs`: šibkejši zrcalni odsev laka (brez belih lis na strehah), topla okolica v odsevih, brez znaka na maski.
- Mehke sence: široka mehka senca + temnejši stik pod kolesi; prah za avti; mehkejši sij žarometov.
- Ozadje (`orodja/slika4.py`): popoldansko nebo z oblaki (svetli vrhovi, rožnate sence), mehke mizaste gore v modro-vijolični meglici, redkejše akacije in baobab, zlata savana, rdečkast makadam s kamenčki.

## v5 (16. 12.)
- Slika v dvojni ločljivosti (3200×1800), zato so podrobnosti avtov na kartici ostre.
- Avti (pravi modeli iz igre) z `orodja/shots5.mjs`: topla stranska in zadnja luč ter mehka svetloba neba; lak brez svetlih lis na strehah.
- Ozadje: `orodja/slika5bg.py` (plasti: nebo, gore, nizki griči, savana) in `orodja/slika5.py` (bilke trave s protisvetlobo, zrnata prst, kamenčki s senco, suha trava ob poti, bližnja trava ob robovih, mehke sence in prah, barvno uravnavanje).

## v6 (po vzorcu)
- Postavitev kot vzorec: štirje avti iz igre (pico, miska, p206, kolibri) v vrsti, enako veliki, bolj prekrivajoči, nizko v sliki.
- Avti: zatemnjena stekla, bolj nasičen lak, močnejši žarometi z mehkim sijem; brez emblemov, spojlerjev in luči na strehi.
- Ozadje: bolj nasičeno modro nebo z veliko drobnimi toplo osvetljenimi oblaki ob obzorju, višje rdečerjave mizaste gore z modrimi senčnimi stranmi, temnozelene akacije, bolj zlata savana, rdeča prst.
- Orodja: `orodja/shots6.mjs`, `orodja/slika6bg.py`, `orodja/slika6.py`.

## v7 (večji avti, nižje gore)
- Avti iz igre večji in bolj spredaj (3/4 od spredaj), bolj prekrivajoči, zapolnijo spodnji del slike.
- Gore nižje in bolj oddaljene (v meglici), obzorje nižje, nebo z redkimi oblaki.
- Orodja: `orodja/slika7bg.py`, `orodja/slika7.py` (avti iz `shots6.mjs`).

## v8 (»Popravi robove in strehe«)
- Vsi štirje avti v celoti v sliki: merilo se izračuna samo (`slika8.py`), skupna širina ~2640 px v vidnem delu.
- Strehe gladke: odsevi neba in zatemnitev stekla zdaj v senčilniku pri izrisu (`shots8.mjs`), brez maske na pikah, ki je delala lise.
- Svetlo modri avto bolj viden: manjše prekrivanje z rdečim (0,08 namesto 0,33).
- Ostalo kot v7.
