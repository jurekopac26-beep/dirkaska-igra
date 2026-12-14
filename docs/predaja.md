# Predloga predaje (koordinaciji, `send_message`; O-2-17, 5. 12.)

Orodje: `node tools/predaja.mjs --kratko --seja-ime "<ime>" --pr <št.>` izpiše to predlogo iz commitov veje (do ~100 znakov na vrstico). Daljši opis PR: brez `--kratko`.

```
1. Veja: <veja>
2. PR: #<št.> (osnutek ali pripravljen)
3. Narejeno: <kaj, z rezultatom povezanih testov>
4. Naslednje: <kaj ostane ali nič>
5. Odprte odločitve: <ključ na strani Odločitve ali ni>
```

Pet vrstic, nič več. Predaja gre ob ~80 tisoč konteksta ali ob koncu teme; vrstica teme v `docs/vrsta.md` se posodobi (stanje) ali po združitvi izbriše. Vprašanja so na strani Odločitve (`docs/vprasanja.md`), enkrat na dan. Commit: vrstici `ostane: …` in `vprasanje \`ključ\`` ju orodje prebere.
