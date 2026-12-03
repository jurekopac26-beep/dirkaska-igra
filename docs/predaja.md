# Predloga predaje (koordinaciji, `send_message`)

Orodje: `node tools/predaja.mjs --kratko --seja-ime "<ime>" --pr <št.> [--test "OK n testov"]` izpiše to predlogo iz commitov veje (do ~100 znakov na vrstico). Daljši opis PR: brez `--kratko`.

```
Seja <ime>; veja <veja>; PR #<št.>
1. Narejeno: <kaj>
2. Testi: <npm run test:related: OK/FAIL>
3. Spori: <ni | da, s čim>
4. Ostane: <kaj ali nič>
5. Vprašanje: <ključ na strani Odločitve ali ni>
```

Narejeno: zadnja dva commita veje brez spojitev (`--no-merges`). Vprašanja so na strani Odločitve (`docs/vprasanja.md`). Commit: vrstici `ostane: …` in `vprasanje \`ključ\`` ju orodje prebere.

**Predlog vrstice za `CLAUDE.md`** (Seje; gre v dnevni PR pravil, ne v to vejo): »Predaja koordinaciji: 5 vrstic po `docs/predaja.md` (`tools/predaja.mjs --kratko`).«
