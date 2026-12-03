# Telefon brez stekanja: manj klicev risanja in oglišč (O-3-15, točka 10b; O-3-14)

Lastnik: partyslo (O-2-12) · Predaja: —

Cilj: manj klicev risanja in oglišč z LOD, instancingom in združevanjem geometrije,
brez vidne spremembe slike.

- Del točke 10; samodejna kakovost po FPS in sence sta v ločenem PR (10a).
- Meje in zlato: `tests/golden/perf.json` (do ~300 klicev, ~900 tisoč oglišč).
- Fizika vožnje in zamrznjene proge se ne spreminjajo; slike »zdaj/potem« v predajo.
- Povezano (brez podvajanja): #1319 in #1192 (gneča), #1030, #1013, #803, #1128, #1271,
  #1390 (jure.kopac26).

## Narejeno (3. 12.)

- Prazni instancirani meshi (rekviziti zunaj polmera pogleda, redarji z zastavami brez rumene)
  se ne rišejo več: risba z 0 primerki je klic risanja, tudi v prehodu senc. Prva dva okvirja
  po nastanku se še rišeta (senčilniki in medpomnilniki ob začetku, brez zatikanja).
- Reli: obe stranski nalepki v eni geometriji, en mesh (en klic manj na reli avto).
- Meritev (`perf.test.mjs`, telefon): vzorci testa padejo na mesta z rekviziti, zato številke
  ostanejo (jezero 174, rbring 215); prihranek je na odsekih brez rekvizitov 2–4 klice.
  Zlato `rbring` (228) je zastarelo že na `main` (215).

## Naprej (možnosti)

- Avti so na gostih progah ~55 % klicev (rbring 124 od ~228): tekmeci bližnje ravni
  (karoserija, rep, leče, nalepka) v manj meshov, po #1319 (`cbSync`), da ne podvajamo.
