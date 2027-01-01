# Predaja koordinacije računa partyslo (1. 1. 2027, 06.30)

Preberi še `navodila.md` (pravila za seje), `seznam.md` (potek) in na tabli #2406 komentarje 8266718805 (seznam P1 do P29), 8269759144 (USMERITVE z urnikom), 8270846930 (STANJE, ureja koordinacija), 8270927401 (VPRAŠANJA, ureja koordinacija). Orodja in zadnji besedili obeh komentarjev: `koordinacija-orodja/`; prekopiraj jih v svoj scratchpad, v `tabla.sh` popravi pot `S` in pred prvim zagonom v `tb/zadnjic` zapiši 2027-01-01T05:25:00Z.

## Urnik (potrdil uporabnik)
- Do 10.00 polno delo, okoli 29 hkratnih sej. Prosto mesto: najprej popravki, nato proge, nato motorji (P2e).
- Od 10.00 nič večjega novega, samo dokončanje in testi. Ob 9.28 to pošlji vsem sejam.
- Ob 11.00 vse predano: veje naložene, slike na `slike/<naloga>`, končano v ZA NALAGANJE z vejo in SHA, nedokončano z opisom, kaj manjka.
- Od 11.30 do 18.00 največ 5 sej, samo popravki po združitvi in po odgovorih uporabnika. Ob 17.40 končno stanje.

## Ritem
Tabla na 5 minut (zadnjič 20.25), STANJE na 15 minut in takoj ob novem (vrstica »Prebrano ob HH.MM«), uporabniku 5 vrstic vsako uro ob :10. Končano sejo po preverjanju takoj arhiviraj (proste proge tečejo naprej) in mesto daj naslednji nalogi.

## Pravila uporabnika
- Vsako vprašanje s slikami prej/potem v pogovoru, nato klikljiv odgovor: kartica na strani Odločitve in gumba v pogovoru. Brez odgovora ne začni priporočene možnosti; medtem drugo delo.
- Vsa grafika z modelom in stopnjo, ki ju je določil uporabnik (v začetnem navodilu seje).
- Brezplačne proge so najpomembnejše: chapman, monaco, pikes, pikesg, zurich, koror, tapini, spa, mapileng delajo krog 2, 3 … do 10.00, vsak krog svoj SHA in slike `k2-…`. Druge proge en krog.
- Oblaki: na Pikes Peak vrni stari oblak (čez cesto približno 4010 do 4520 m) in dodaj oblake na vseh progah, ki gredo v višino, samo na delu proge. Veja `proge/oblaki-visina-0101`, najprej Pikes in 3 proge s slikami v potrditev.
- Brez novih PR. Na main nalaga samo jure.kopac26. Vse izhaja iz `zbirna/krog16`. Ničesar nenaloženega ne zavrzi. Fizike, širine in poteka prog ne spreminjaj, razen kar je na seznamu. Izvzeti progi: jezero, toskana.
- Na GitHub brez porabe, e-pošte, imen oseb, imen modelov in povezav do sej. Google Maps, Earth in Street View niso vir.

## Preverjanje predaje
Fetch ene veje (nikoli `--depth`), `git merge-tree --write-tree` proti oddanim vejam, začasni worktree, `node --test` povezanih testov vzporedno, vedno tudi shards in stamp. GraphQL pri `gh` ne dela, samo `gh api`.

## Tekoče seje (id; kaj se čaka)
- P1 session_01WbgGzvAuCoqjPFhRfocZ7c: predaja po združitvi s P3c
- P2 session_01WbgGzrEinHUu4k3LsSeJb7: P2h, nato špice v garaži (P20), nato P9
- P23 session_01WbgGzt1Z5bUcudqoGZ7hha: videz potrjen; b13e891c0 preverjen pri koordinaciji (luci-stekla, sipe, gume-spice, redflag, shards, stamp zeleni, brez sporov), čaka samo končno sporočilo seje
- P24 session_01WbgGzuxhypQW1VKX5DXZF9: potrjen; združi P15, končni SHA
- P2c session_01WbgGzsHwXkJ7KoAwtQEdB4: združi P2, prozorna stekla vrat, P2f, P2l do P2o, nato P2i
- P2j session_01WbgGzt7hfZ7eR4wVwBiGzT: slike spojlerjev za uporabnika
- P11 session_01WbgGzuH9DG6C3G9zMZN11k: skupna koda, Pikes, Chapman narejeni, druge proge; ve za smerokaz na Chapmanu in da mora združiti P25
- P12 session_01WbgGzuPUDytn5zaRsYT6X5: pred predajo združi P21
- P15 session_01WbgGztk7AVFtyrQx2KJQkw: predan, v ozadju brskalniški testi
- P16 session_01WbgGzsMVrVbXt8JSdnwNsT
- #685 session_01WbgGztm1jPyu7xUgUvSyL6: združi P2 in P2d, predaja
- Table CP, štart, cilj session_01WbgGzsXmj4RwFbNviULDAa: slike v potrditev
- P29 session_01WbgGzs3eoPbdSugEYNUd8P: zadnji testi, nato predaja (P25 je že v ZA NALAGANJE)
- P28 session_01WbgGzuQoahEMg8UnhpjKaf
- P6 in P8 session_01WbgGzr7afDq4kcNB5BTMdv
- P7 in P10 session_01WbgGzugokeiZPH64GZCi3q: slike poškodb cisterne
- N1 in N2 session_01WbgGzuy9mhoK793Ray6wsE: slike razredčenega gozda
- N3 in N4 session_01WbgGzvDYwnTUzjGQxiFuGL: naročeno, naj naloži in počaka, da se sprosti mesto za P22 in Spa; nato nadaljuje
- Oblaki session_01WbgGzuQmrSEDD6nLk8tgRY
- Aguascalientes session_01WbgGzt3A4S3jNEGAf4LCAi: toplejša tla, nove slike
- Proste proge: chapman session_01WbgGzvQ8gaZnXLQyANzzcD, monaco session_01WbgGzvdXq8kU4yNgqu6KB7, pikes session_01WbgGzstvDX5SMNWxbYKrHb, pikesg session_01WbgGzt3dqpTfnYdBo27GQy (1. krog 417ad9b7d potrjen, čaka predajo), zurich session_01WbgGzrwR1MtsdyScwvT1CU, koror session_01WbgGztRP2zKv8efCbzqA1G, tapini session_01WbgGzvVrEEt12jRi1J8WdQ, mapileng session_01WbgGzrdLpfFMgT3k4JNooS

**Ne tečeta, sporočilo je shranjeno, ob prostem mestu jima pošlji kratko sporočilo za zagon:**
1. P22 session_01WbgGzveQRXcgFVXRPpMwNQ: breg levo ob startu Chapmana ustavi avto (uporabnik prijavil 11. 11.); `ffad63ae9` je umaknjen
2. Spa session_01WbgGzsaA6vBAYA7U1VsV8A: 2. krog grafike

## Vrsta za tem
Pripravljene seje prog (1 krog, vsaki eno sporočilo za zagon): bikernieki session_01WbgGzuCLk4zFQYQLmrHbNC, buriram session_01WbgGzt8wZrB5bSkhNsrwRX, canaries session_01WbgGzuXZP9VsUSB8q812Np, caracoles session_01WbgGztZnKHP3CoS8pZd5h7, chamarel session_01WbgGzuPpJgSLSX4b7weqhM, cusco session_01WbgGzvaCRNFhP8eC8zYPBz, dades session_01WbgGzs3KTH9EbP2tY7FaS7, eljem session_01WbgGztqjWAThmqxRjB1uVT, ella session_01WbgGzrRQEFQSnJHkKguNUP, envalira session_01WbgGzvU64jBJCR4aTQPnXW, ghoufi session_01WbgGzriqDUAmDqX9CChJiT, gudauri session_01WbgGztwDQqgMcCT2shnnBQ, hafit session_01WbgGztVTMgHpRJ8wJJYFCE, hakone session_01WbgGztM1MmQA7vDr4j9bkX, hiva session_01WbgGzukQK7e1uWpKWDM2BF, isalo session_01WbgGzut2gnHyKWyScKx24o. Nato batangas in bathurst (nova seja), nato druge proge s seznama P18.
Nato motorji P2e: ena datoteka `js/garaza-motor/<id>.js` na vozilo, do 3 avti na sejo, pogodba `docs/motorji.md` na veji M0.

## Ne arhiviraj (nenaloženo delo)
session_01WbgGzsVv7ApMQK2PVL5jGm, session_01WbgGzuFJ6YBRxwXCppBtkj, session_01WbgGzr6tEwzBWpxRPmbH9T, session_01WbgGzt7T38uR44igp3J9Bh, session_01WbgGzsrFinVNanPDuUqZqV, session_01WbgGzsxjQzS5WeaLruMcQ7, session_01WbgGzrBiSuE4GiB71UDPZS in starejše nepreverjene seje.

## Opomniki stare koordinacije
trig_019AzAAbJWZr6VrDHdrAdciD (:10), trig_01TarSRvy1hruDea57dPrkzA (:25), trig_01G9YpMmEDucKCRzoHedFwrr (:40), trig_01UsANVKteRvRLiQBPazCgXG (:55), trig_01PnMHsa6rNQrVXE4hABM5hV (9.28), trig_01Em2siymisfJ3mtQwc7ihzZ (5 minut). Nova koordinacija ustvari svoje; stare izklopi stara po prevzemu.
