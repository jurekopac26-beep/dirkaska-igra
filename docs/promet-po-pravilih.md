# Promet po pravilih (O-3-15, točka 9)

Lastnik: partyslo (O-2-12) · Predaja: 3. 12. 2026 (stanje spodaj)

Cilj: vozila v prometu upoštevajo semaforje, prednost, vozijo po svojem pasu in uporabljajo smernike.

- Spremeni se samo vedenje (AI prometa); fizika vožnje ostane enaka.
- Brez novih gledalcev ali kamer; zamrznjenih prog ne spreminjaj.
- Proračun risanja: `tests/golden/perf.json`.
- Povezano (brez podvajanja): #1290/#1322 (osnova promet), #1274 (luči prometa, biketraveler –
  smerniki samo, če jih tam ni), #666 (neskončna vožnja s prometom).

## Stanje (3. 12. 2026)

- Že na `main`: vožnja po svojem pasu, zebre, umik policiji, smerniki ob umiku in menjavi pasu.
- Dodano (`js/core.js`, razred `Traffic`): semaforji iz podatkov `def.tfSignals` (rdeča, rumena,
  ko se še da mirno ustaviti); na ozki cesti se veliki vozili držita roba, navzdol čaka pred
  ozkim delom (prednost ima vozilo navzgor); smernik med čakanjem pred obvozom in ob odhodu avtobusa.
- `#1274` smernikov nima, zato tu ni podvajanja.
- Testi: `tests/traffic.test.js` (3 nove, skupaj 29).
- Odprto:
  - Podatki semaforjev: OSM `highway=traffic_signals`, samo na nezamrznjenih progah, potrdi uporabnik.
  - Prikaz luči semaforja: grafika (Fable 5.2), morda skupaj z #1274.
  - Prednost v križiščih nima pomena, ker promet ne zavija na stranske ceste.
