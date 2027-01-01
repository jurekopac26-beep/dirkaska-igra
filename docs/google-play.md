# Google Play: odgovori za Play Console (osnutek)

Odločitev O-1-3. Gradnja in podpis: `docs/android.md`. Pravilnik o zasebnosti: `zasebnost.html` (sl), `privacy.html` (en); na Pages po združitvi v `main` (`…/privacy.html` je URL za Play Console). Mesta [v oglatih oklepajih] (upravljavec, kontaktni naslov) vpiše Matej sam ob objavi; njegovih podatkov ne pišemo v repozitorij (O-1-4).

## Pred prvim nalaganjem (ne da se spremeniti)
- **ID aplikacije** `com.realroadsatlas.racing` (`capacitor.config.json`, `android/app/build.gradle`): potrdil Matej (O-1-4); po prvem nalaganju ostane za vedno.
- **Podpis z Google Play** (Play App Signing): vklopljen (privzeto); naloži AAB, podpisan z lastnim ključem za nalaganje (`docs/android.md`).

## Varnost podatkov (Data safety)
Podlaga: kaj zapusti napravo (`js/net.js`, `js/lestvica*`, `js/tester.js`, `js/ocena.js`); igra nima računov, oglasov, analitike.

| Vprašanje | Odgovor |
|---|---|
| Ali aplikacija zbira ali deli katero od zahtevanih vrst podatkov? | **Da** (previdni odgovor zaradi dirke s prijatelji, potrdil Matej, O-1-4; glej spodaj) |
| Ali so vsi podatki med prenosom šifrirani? | **Da** (PeerJS prek HTTPS/WSS, WebRTC DTLS) |
| Ali lahko uporabnik zahteva izbris podatkov? | **Da**: v aplikaciji ni ničesar na strežniku; izbris = odstranitev aplikacije ali »Počisti shrambo«; prošnja na [kontaktni naslov] |
| Račun / prijava | Ni računa |
| Oglasi | Ne |

Vrste podatkov (samo ta vrstica):

| Vrsta | Zbrano | Deljeno | Začasno (ephemeral) | Obvezno | Namen |
|---|---|---|---|---|---|
| Naprava ali drugi ID-ji (naključna oznaka sobe/igralca za PeerJS; strežnik vidi IP) | Da | Ne | **Da** | Neobvezno (samo dirka s prijatelji) | Delovanje aplikacije |

Ni prijavljeno, z razlogom:
- Vzdevek, avto, položaj med dirko: gredo neposredno drugim igralcem, ki jih uporabnik sam povabi (dejanje uporabnika, Googlova izjema za »deljenje«); ne na strežnik igre.
- Povezava lestvice prijateljev, posnetki, slike: uporabnik jih deli sam; igra jih ne pošlje.
- Napredek, rekordi, nastavitve: samo na napravi (ni »zbrano«).
- Ocena v Google Play: Googlov API (In-App Review); igra ne prejme ničesar.
- Preizkusni števec (`js/tester.js`): samo spletna igra z `?tester=` in privolitvijo; aplikacija se odpre brez parametrov, zato se ne vklopi.

Če pride svetovna lestvica (`docs/svetovna-lestvica.md`): pred objavo posodobi to tabelo in obe strani pravilnika.

## Ocena vsebine (vprašalnik IARC)
- Kategorija: **Igra**. Nasilje: **ne** (trki avtomobilov brez ljudi, krvi in poškodb oseb). Strah, spolnost, jezik, droge, alkohol, tobak, hazard: **ne**.
- Uporabniki komunicirajo med seboj: **da, omejeno** (dirka s prijatelji prek kode sobe; brez klepeta in brez izmenjave besedila razen vzdevka do 16 znakov).
- Deli lokacijo uporabnika: **ne**. Nakupi v aplikaciji: **ne**. Neomejen dostop do spleta: **ne**.
- Pričakovana ocena: PEGI 3 / ESRB Everyone.

## Ciljna publika in vsebina
- Ciljna starost: **13+** (Matej, O-1-4): v Play Console izberi skupine 13–15, 16–17 in 18+; ne skupin pod 13 (sicer velja program Družine z dodatnimi zahtevami).
- Oglasi: ne. Dostop za pregled aplikacije: ni prijave, ni omejitev.
- Kategorija trgovine: Igre → Dirkalne. Kontakt: [kontaktni naslov]; spletna stran: Pages igre.
- Opis in slike v trgovini: samo zemljepisna imena, brez znamk, logotipov in imen oseb (`CLAUDE.md`, »Pravna varnost«).

## Zaprti test (pred produkcijo)
Nov osebni račun razvijalca: **zaprti test z vsaj 12 preizkuševalci 14 dni zapored**, šele nato prošnja za produkcijo. Začetek najpozneje 5. 1. 2027.
