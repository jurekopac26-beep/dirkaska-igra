# Telefon: manjše teksture na šibkih telefonih (O-3-14)

Lastnik: partyslo (O-3-14, O-3-16).

Na šibkih napravah (vzorec iz `js/menu-zemlja.js`: deviceMemory ≤ 4 ali maxTextureSize < 4096) teksture prog in obcestja v manjši ločljivosti, mipmape in omejena anizotropija. Cilj: manj pomnilnika GPU in manj zatikanja ob nalaganju; namizje nespremenjeno.

Pravila: brez spremembe fizike, brez zamrznjenih prog, brez novih kamer in gledalcev. Commit lokalno, push največ enkrat na uro. `golden:update` in slike menija na koncu.
