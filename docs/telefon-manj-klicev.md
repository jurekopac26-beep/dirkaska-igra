# Telefon brez stekanja: manj klicev risanja in oglišč (O-3-15, točka 10b; O-3-14)

Lastnik: partyslo (O-2-12) · Predaja: —

Cilj: manj klicev risanja in oglišč z LOD, instancingom in združevanjem geometrije,
brez vidne spremembe slike.

- Del točke 10; samodejna kakovost po FPS in sence sta v ločenem PR (10a).
- Meje in zlato: `tests/golden/perf.json` (do ~300 klicev, ~900 tisoč oglišč).
- Fizika vožnje in zamrznjene proge se ne spreminjajo; slike »zdaj/potem« v predajo.
- Povezano (brez podvajanja): #1319 in #1192 (gneča), #1030, #1013, #803, #1128, #1271,
  #1390 (jure.kopac26).
