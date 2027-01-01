# P30: vreme »Changing«, cel dan s pasom v meniju, slike prej in potem

Koda: veja `vreme/changing-P30-0101`. »Prej« je `zbirna/krog16`. Čaka na potrditev uporabnika.

## Meni (Pikes Peak, vreme »Changing«)

Pas čez celo širino spodaj je postavljen po potrjenih slikah `meni-a-po-pokonci.webp` in `meni-a-po-lezece.webp` (enaka lega, kosi, barve in ikone).

- Telefon pokonci: `meni-pokonci-prej.jpg`, `meni-pokonci-potem.jpg`
- Telefon ležeče: `meni-lezece-prej.jpg`, `meni-lezece-potem.jpg`
- Računalnik: `meni-racunalnik-prej.jpg`, `meni-racunalnik-potem.jpg`
- Pas na vseh progah z urnikom (Hakone, Nordschleife, Livorno, Caracoles, Tatev, Pikes Peak asfalt in makadam): `meni-pas-vse-proge.jpg`

Opomba: gumb »Changing« ima novejšo ikono (sonce in oblak s črto), ki jo je uporabnik izbral 23. 11.; na potrjenih slikah pasu je še stara.

## Dirka (vreme »Changing«, kamera za avtom, 9 tekmecev)

»Prej« je isto mesto na `zbirna/krog16`, kjer »Changing« pomeni eno samo naključno spremembo. »Potem« je vreme po urniku, kot ga kaže pas v meniju; slike »potem« so nove (1. 1. popoldne), z dolgimi mehkimi prehodi (0,06 dirke, 15–60 s) in z združenim krogom 19.

- Pikes Peak, 215 m (4 % dirke), jutro z nizkim soncem: `pikes-jutro-prej.jpg`, `pikes-jutro-potem.jpg`
- Pikes Peak, 2385 m (39 %), suha nevihta (strele v daljavi), trenutek med bliski: `pikes-nevihta-prej.jpg`, `pikes-nevihta-potem.jpg`
- Pikes Peak, 2901 m (47 %), toča: `pikes-toca-prej.jpg`, `pikes-toca-potem.jpg`
- Pikes Peak, 3500 m (57 %), rahel dež z mavrico: `pikes-mavrica-prej.jpg`, `pikes-mavrica-potem.jpg`
- Pikes Peak, 4283 m (70 %), sonce: `pikes-sonce-prej.jpg`, `pikes-sonce-potem.jpg`
- Pikes Peak, 5434 m (89 %), sneg ob mraku, sledi koles: `pikes-sneg-prej.jpg`, `pikes-sneg-potem.jpg`
- Pikes Peak, 5904 m (97 %), noč pred ciljem: `pikes-noc-prej.jpg`, `pikes-noc-potem.jpg`
- Hakone, 13.472 m (51 %), naliv: `hakone-naliv-prej.jpg`, `hakone-naliv-potem.jpg`
- Nordschleife, 12.209 m (59 %), toča: `nring-toca-prej.jpg`, `nring-toca-potem.jpg`
- Livorno, 6232 m (33 %), nevihta s strelo: `livorno-nevihta-prej.jpg`, `livorno-nevihta-potem.jpg`
- Caracoles, 9106 m (85 %), tanek sneg ob mraku: `caracoles-sneg-prej.jpg`, `caracoles-sneg-potem.jpg`
- Tatev, 4580 m (64 %), rahel dež z mavrico: `tatev-mavrica-prej.jpg`, `tatev-mavrica-potem.jpg`

Opombe: na zaslonu ni kapljic; razpoka v levem zgornjem kotu nastane ob prvi toči in ostane do cilja (izbrana možnost A, 15. 12.). Na krožnih progah je posneta dirka z enim krogom.

## Hiter in mehek prehod v nevihto

Istih šest mest na Pikes Peaku (30, 34, 37, 40, 44 in 47 % dirke). »Prej« je urnik s prvotnimi hitrimi prehodi (do 34 % še polno sonce, pri 40 % že tema), »potem« so dolgi mehki prehodi: od 30 % se počasi mrači, pri 40 % je najtemneje, šele nato pridejo toča in prve kaplje.

- `pikes-prehod-prej.jpg`, `pikes-prehod-potem.jpg`

## Možnost: sneg tudi na tleh ob cesti, mrak siv namesto rožnat (izključeno, čaka na potrditev)

Koda je v ločenem commitu 2a36a3e79 in je izključena (`VremeUrnik.VIDEZ` v `js/vreme-urnik.js`: `tla` = sneg na tleh, `mrak` = siv mrak). »Prej« je zdajšnji videz, »potem« je z obema vključenima. Spremeni se samo kos s snegom, drugi mrak in noč ostaneta enaka; vožnja je v obeh enaka.

- Pikes Peak, 5414 m (89 % dirke): `pikes-sneg-tla-prej.jpg`, `pikes-sneg-tla-potem.jpg`
- Caracoles, 9105 m (85 %): `caracoles-sneg-tla-prej.jpg`, `caracoles-sneg-tla-potem.jpg`
