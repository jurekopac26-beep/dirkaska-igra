import sys,re
V={
'Cl':"""{ id: 'rally', u: 655, v: 185, k: 'koca' }, { id: 'openroads', u: 1225, v: 188, k: 'vrh' },
    { id: 'circuit', u: 420, v: 430, k: 'tribuna' }, { id: 'street', u: 720, v: 560, k: 'mesto' }, { id: 'raceweek', u: 310, v: 720, k: 'kupola' }, { id: 'truck', u: 640, v: 890, k: 'skladisce' },
    { id: 'police', u: 1170, v: 420, k: 'policija' }, { id: 'school', u: 1390, v: 540, k: 'sola' }, { id: 'garage', u: 1180, v: 680, k: 'garaza' }, { id: 'dealer', u: 1380, v: 790, k: 'salon' },""",
'Cp':"""{ id: 'rally', u: 880, v: 210, k: 'koca' }, { id: 'openroads', u: 1170, v: 190, k: 'vrh' },
    { id: 'circuit', u: 820, v: 400, k: 'tribuna' }, { id: 'street', u: 840, v: 570, k: 'mesto' }, { id: 'raceweek', u: 830, v: 740, k: 'kupola' }, { id: 'truck', u: 840, v: 900, k: 'skladisce' },
    { id: 'police', u: 1110, v: 400, k: 'policija' }, { id: 'school', u: 1100, v: 560, k: 'sola' }, { id: 'garage', u: 1120, v: 700, k: 'garaza' }, { id: 'dealer', u: 1080, v: 940, k: 'salon' },""",
'A':"""{ id: 'rally', u: 770, v: 200, k: 'koca' }, { id: 'openroads', u: 1180, v: 190, k: 'vrh' },
    { id: 'school', u: 800, v: 420, k: 'sola' }, { id: 'police', u: 810, v: 580, k: 'policija' }, { id: 'garage', u: 800, v: 740, k: 'garaza' },
    { id: 'circuit', u: 1130, v: 420, k: 'tribuna' }, { id: 'raceweek', u: 1120, v: 580, k: 'kupola' }, { id: 'street', u: 1120, v: 720, k: 'mesto' },
    { id: 'truck', u: 830, v: 920, k: 'skladisce' }, { id: 'dealer', u: 1030, v: 950, k: 'salon' },""",
'B':"""{ id: 'rally', u: 770, v: 200, k: 'koca' }, { id: 'openroads', u: 1180, v: 190, k: 'vrh' },
    { id: 'circuit', u: 1130, v: 400, k: 'tribuna' }, { id: 'street', u: 800, v: 520, k: 'mesto' }, { id: 'raceweek', u: 1120, v: 640, k: 'kupola' },
    { id: 'school', u: 800, v: 760, k: 'sola' }, { id: 'truck', u: 1140, v: 880, k: 'skladisce' },
    { id: 'garage', u: 810, v: 970, k: 'garaza' }, { id: 'police', u: 990, v: 820, k: 'policija' }, { id: 'dealer', u: 1060, v: 1020, k: 'salon' },""",
'C':"""{ id: 'rally', u: 770, v: 200, k: 'koca' }, { id: 'openroads', u: 1180, v: 190, k: 'vrh' },
    { id: 'circuit', u: 800, v: 400, k: 'tribuna' }, { id: 'street', u: 800, v: 560, k: 'mesto' }, { id: 'raceweek', u: 800, v: 720, k: 'kupola' }, { id: 'truck', u: 820, v: 900, k: 'skladisce' },
    { id: 'police', u: 1140, v: 400, k: 'policija' }, { id: 'school', u: 1140, v: 560, k: 'sola' }, { id: 'garage', u: 1150, v: 700, k: 'garaza' }, { id: 'dealer', u: 1100, v: 940, k: 'salon' },""",
}
p='js/kariera-atlas-svet.js';s=open(p).read()
a=s.index('const PLACES = [')+len('const PLACES = [');b=s.index('];   // (17. 12.: AIRFIELD')
s=s[:a]+'\n    '+V[sys.argv[1]]+'\n  '+s[b:];open(p,'w').write(s)
# 17. 12.: brez »★ 7/9 to CLUB« zgoraj (CLUB izbrisan)
p='js/kariera-atlas-zemljevid.js';s=open(p).read()
a=s.index("'<div class=\"atl-head\"><div class=\"atl-z\">");b=s.index("'<div class=\"atl-bar\">")
b=s.index("</div></div>",b)+len("</div></div>")
s=s[:a]+"'<div class=\"atl-head\">"+s[b:];open(p,'w').write(s)
import os
k=os.environ.get('FOVK')
if k:
  p='js/kariera-atlas-zemljevid.js';s=open(p).read();o="Math.PI / 180) * 1.5)";assert o in s;open(p,'w').write(s.replace(o,"Math.PI / 180) * "+k+")"))
  # zatiči, odmiki in DX v pokončnem merilu sledijo zoomu (sc / (k/1.5))
  s=open(p).read();o="narrow = W < H, sc = H / 1080;";assert o in s
  open(p,'w').write(s.replace(o,"narrow = W < H, sc = H / 1080 / (narrow ? "+k+" / 1.5 : 1);").replace("const nx = m.el.classList.contains('nx'), pin = clamp((PIN[m.c.id] || 24) * sc,","const nx = m.el.classList.contains('nx'), pin = clamp((PIN[m.c.id] || 24) * sc * (narrow ? .55 : 1),"))
# Cp: gramozna serpentina (RALLY) in gorska (OPEN ROADS) gresta s kočo in vrhom, stisnjeni v pokončni pas
import re,sys
if len(sys.argv)>1 and sys.argv[1]=='Cp':
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def tr(c,cu,ou,f):
    global s
    def rep(m):
      pts=re.sub(r'\[(-?\d+), (-?\d+)\]',lambda q:'[%d, %s]'%(round(cu+(int(q.group(1))-ou)*f),q.group(2)),m.group(2));return m.group(1)+pts
    s,n=re.subn(r"(c: '"+c+r"', p: )(\[\[.*?\]\])",rep,s);assert n>=1,c
  tr('gramoz',880,655,.6);tr('gora',1170,1225,.28);open(p,'w').write(s)
# pokončno: strmejša kamera (PITCH) in premik pogleda (DZ, svetovne enote proti jugu)
P=os.environ.get('PITCH')
if P:
  p='js/kariera-atlas-zemljevid.js';s=open(p).read()
  o="th = C.pitch * Math.PI / 180, narrow = W < H,";assert o in s,'th'
  s=s.replace(o,"narrow = W < H, th = (narrow ? "+P+" : C.pitch) * Math.PI / 180,")
  o="c.position.set(R.cx, C.dist * Math.sin(th), R.cz + C.dist * Math.cos(th));";assert o in s,'pos'
  s=s.replace(o,"c.position.set(R.cx, C.dist * Math.sin(th), R.cz + (narrow ? "+os.environ.get('DZ','0')+" : 0) + C.dist * Math.cos(th));")
  open(p,'w').write(s)
# 17. 12. (v3): brez ROOKIE pod CAREER
p='js/kariera-atlas-zemljevid.js';s=open(p).read()
o="'<div class=\"atl-title\"><b>CAREER</b><small>' + esc(enName(cur).toUpperCase()) + '</small></div>' +";assert o in s,'rookie'
open(p,'w').write(s.replace(o,"'<div class=\"atl-title\"><b>CAREER</b></div>' +"))
# 17. 12. (v3): DET=1 več podrobnosti (tla, ceste, stavbe, gozd, travniki, reka, gore)
if os.environ.get('DET'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  # --- tla: njive z vrstami in živimi mejami, šopi trave, rože, poti; skale in melišča; prodišča in trstičje
  R("if (hh < .3) {","if (hh < .5) {")
  R("fu = Math.abs(((cz - iz) * 9) % 1 - .5) * .06;","fu = (Math.abs(((cz - iz) * 15) % 1 - .5) - .25) * .17; { const me = Math.min(ex, ez); mix(.15, .24, .14, step(.05, .3, me) * (1 - step(.5, .9, me)) * step(.4, .55, n2 + hh * .3) * .6 * (1 - step(.02, .3, m))); }")
  R("        let sa = 0, rl = 0;","""        if (m < .2 && s < -16 && fv > 300) {   // (DET: šopi trave, rože, poti čez travnike)
          const n4 = vnoise(u * .9, v * 1.2), n5 = vnoise(u * 2.3 + 3, v * 2.8 - 1), tt = 1 + (n4 - .5) * .14 + (n5 - .5) * .1; r *= tt; g *= tt; b *= tt;
          const hf = hash(Math.floor(u * 1.4), Math.floor(v * 1.8)), mw = (wd > 0 ? 0 : 1) * (1 - step(.0, .15, m));
          if (hf > .975) mix(hf > .99 ? .86 : .82, hf > .99 ? .84 : .74, hf > .99 ? .7 : .42, .55 * mw);
          const pp = Math.abs(vnoise(u * .0055 + 11, v * .008 - 4) - .5), pa = (1 - step(.003, .008, pp)) * step(.35, .55, vnoise(u * .011 + 2, v * .013)) * mw * step(-30, -50, s);
          mix(.52 + .04 * n2, .47 + .04 * n2, .36, pa * .75);
        }
        let sa = 0, rl = 0;""")
  R("mix(.47 * rc, .49 * rc, .52 * rc, c.ra);","""mix(.47 * rc, .49 * rc, .52 * rc, c.ra);
          { const b1 = vnoise(wx * 1.4, wz * 1.7), b2 = vnoise(wx * .7 + 5, wz * .9 - 3); mix(.62, .62, .6, c.ra * step(.8, .9, b1) * .55); mix(.27, .28, .3, c.ra * step(.82, .93, b2) * .55); mix(.55, .55, .5, c.al * step(.78, .9, b1) * .5); mix(.36, .4, .3, c.al * step(.75, .88, b2) * .35); }   // (DET: balvani, razpoke, melišča)""")
  R("(1 - step(7, 12, dr + (n1 - .5) * 4)) * .5); }","(1 - step(7, 12, dr + (n1 - .5) * 4)) * .5); mix(.6, .58, .5, (1 - step(5.5, 8, dr)) * step(.55, .72, vnoise(u * .05 + 4, v * .07)) * .8); mix(.14, .23, .12, step(.55, .75, vnoise(u * .8, v * 1.1)) * step(7, 9, dr) * (1 - step(12, 17, dr)) * .75); }")
  # --- ceste: obraba, sledi koles, kolesnice v gramozu, temna sled na dirkališču
  R("    const t = new T3.CanvasTexture(c); t.wrapT","""    x.globalAlpha = .35; for (const i of [0, 1, 7, 8]) { fill(i, '#565d66', 10, 13); fill(i, '#565d66', 19, 22); } fill(4, '#4b5057', 13, 19); x.globalAlpha = 1;   // (DET: sledi koles)
    for (let k = 0; k < 26; k++) for (const i of [0, 1, 7, 8]) { const a = 8 + hash(k, i + 20) * 14, yy = hash(k, i + 40) * 60; x.fillStyle = hash(k, i) < .5 ? 'rgba(70,76,84,.45)' : 'rgba(140,146,150,.3)'; x.fillRect(i * 32 + a, yy, 1.5 + hash(k, i + 9) * 3, 1 + hash(k, i + 3) * 3); }   // (DET: krpe, razpoke)
    fill(2, '#7d7768', 10, 13); fill(2, '#7d7768', 19, 22); fill(2, '#a7a18f', 15, 17);   // (DET: kolesnice, greben)
    const t = new T3.CanvasTexture(c); t.wrapT""")
  # --- kmetije: več, s skednjem, dimnikom, ograjo, bali sena; sadovnjaki
  R("for (let t = 0, n = 0; n < 32 && t < 1500; t++) {","const FARMS = []; for (let t = 0, n = 0; n < 64 && t < 3000; t++) {")
  R("boxes[boxes.length - 1][7]]); n++;","""boxes[boxes.length - 1][7]]); n++;
      { const a = boxes[boxes.length - 1][7], ca = Math.cos(a), sa = Math.sin(a), P = (dx, dz) => [w[0] + dx * ca + dz * sa, w[2] - dx * sa + dz * ca], hy = (q) => H(q[0], q[1]);   // (DET: skedenj, dimnik, ograja, seno)
        FARMS.push({ w, a, P });
        let q = P(3, .5); boxes.push([q[0], hy(q), q[1], 2.4, 1.6, 2, [.58, .45, .33], a]); tops.push([q[0], hy(q) + 1.6, q[1], 2.4, 2, [.52, .53, .55], a]);
        q = P(.6, .35); boxes.push([q[0], w[1] + 1.55, q[1], .22, .55, .22, [.66, .56, .5], a]);
        for (const [dx, dz, l, ax] of [[.8, -2.6, 7.4, 0], [.8, 2.9, 7.4, 0], [-2.9, .15, 5.5, 1], [4.5, .15, 5.5, 1]]) { q = P(dx, dz); boxes.push([q[0], hy(q), q[1], ax ? .07 : l, .32, ax ? l : .07, [.62, .52, .4], a]); }
        if (rnd() < .7) for (let i = 0; i < 3; i++) { q = P(-1.6 + i * .7, 1.8); boxes.push([q[0], hy(q), q[1], .42, .36, .42, [.86, .76, .46], a]); }
      }""")
  # --- vozila na cestah, droge ob progi, robniki na dirkališču, čolni, balvani na gorah
  R("    const MC = window.AtlasElementi && AtlasElementi.mapCol","""    {   // (DET)
      const CC = [[.85, .3, .26], [.3, .5, .85], [.93, .93, .9], [.95, .78, .3], [.72, .74, .78], [.2, .62, .56], [.92, .55, .25], [.6, .7, .9]];
      for (const { r, pts } of all) { if (r.c === 'gramoz') continue; const st = r.c === 'hw' ? 9 : 13;
        for (let i = 3; i < pts.length - 3; i += st + ((rnd() * 5) | 0)) { const a = pts[i - 1], c = pts[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, sd = rnd() < .5 ? 1 : -1, o = r.w * .48 * sd;
          if (riverPx(pts[i]) < 20) continue; const x = pts[i].x + nx * o, z = pts[i].z + nz * o, y = Hm(x, z) + .32, an = Math.atan2(-dz, dx), col = CC[(rnd() * CC.length) | 0];
          boxes.push([x, y, z, 1.05, .3, .46, col, an]); boxes.push([x - dx / l * .06, y + .3, z - dz / l * .06, .55, .2, .4, [.55, .68, .8], an]); } }
      const rl = lineW(RAIL);
      for (let i = 2; i < rl.length - 2; i += 5) { if (riverPx(rl[i]) < 20) continue; const a = rl[i - 1], c = rl[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, x = rl[i].x + nx * .95, z = rl[i].z + nz * .95, y = Hm(x, z), an = Math.atan2(-dz, dx);
        boxes.push([x, y, z, .08, 1.55, .08, [.55, .57, .6], an]); boxes.push([rl[i].x + nx * .55, y + 1.45, rl[i].z + nz * .55, .06, .06, .85, [.55, .57, .6], an]); }
      const lp = smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2);
      for (let i = 1; i < lp.length - 1; i++) { const a = lp[i - 1], b = lp[i], c = lp[i + 1], t1 = Math.atan2(b.z - a.z, b.x - a.x), t2 = Math.atan2(c.z - b.z, c.x - b.x); let d = Math.abs(t2 - t1); if (d > PI) d = 2 * PI - d; if (d < .07) continue;
        const dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l, an = Math.atan2(-dz, dx);
        for (const sd of [-1, 1]) { const x = b.x + nx * 1.6 * sd, z = b.z + nz * 1.6 * sd; boxes.push([x, Hm(x, z) + .3, z, 1.25, .07, .3, i % 2 ? [.93, .93, .9] : [.82, .22, .2], an]); } }
      { const a = lp[2], c = lp[3], dx = c.x - a.x, dz = c.z - a.z; boxes.push([a.x, Hm(a.x, a.z) + .33, a.z, .22, .04, 2.9, [.95, .95, .93], Math.atan2(-dz, dx)]); }
      for (let t = 0, k = 0; k < 7 && t < 3000; t++) { const u = lerp(1250, 1950, rnd()), v = lerp(700, 1050, rnd()), L = landH(u, v); if (L.s < 40) continue; const w = toWorld(u, v), an = rnd() * 6.28, y = w[1] + .05;
        boxes.push([w[0], y, w[2], 1.1, .22, .42, [.92, .92, .9], an]); boxes.push([w[0] - Math.cos(an) * .12, y + .22, w[2] + Math.sin(an) * .12, .4, .2, .3, [.6, .72, .85], an]); k++; }
      for (let t = 0, k = 0; k < 320 && t < 40000; t++) { const u = lerp(-200, 2100, rnd()), v = lerp(130, 470, rnd()), hh = bil(f.h, u, v), c = cover(u, v, hh, bil(f.sl, u, v), bil(f.mm, u, v), bil(f.ob, u, v), bil(f.sb, u, v));
        if (c.ra + c.al * .5 < .45 || c.sa > .35 || onDio(u, v)) continue; const sp = scr(u, v, hh); if (ROADS.some(r => segD(sp[0], sp[1], r.p) < 8)) continue;
        const w = flat(u, v), rr = lerp(.35, 1.1, rnd()), gq = lerp(.4, .5, rnd()); domes.push([w[0], hh - .1, w[1], rr, rr * lerp(.5, .8, rnd()), [gq, gq + .01, gq + .03]]); k++; }
    }
    const MC = window.AtlasElementi && AtlasElementi.mapCol""")
  # --- drevje: več dreves, grmovje ob reki in cestah, sadovnjaki ob kmetijah
  R("const NR = 820,","const NR = 2400,")
  R("for (let t = 0; n < NR && t < 4000; t++) tree(","for (let t = 0; n < 1150 && t < 4000; t++) tree(")
  R("i < k * 2.3 && t < k * 9;","i < k * 3.4 && t < k * 14;")
  R("    round.count = n; add(round, n);","""    {   // (DET: grmovje ob reki, žive meje ob cestah, sadovnjaki)
      const put = (x, z, s, dark) => { if (n >= NR) return; const qq = proj(x, z); if (onDio(qq[0], qq[1]) || PLACES.some(p => Math.abs(p.u - qq[0]) < 60 && Math.abs(p.v - qq[1] + 30) < 45)) return;
        round.setMatrixAt(n, m4.compose(p3.set(x, H(x, z) - .25, z), q.identity(), sc.set(s, s * .8, s))); const k = rnd(); round.setColorAt(n, tc(cl.setRGB(lerp(.12, .2, k) + (dark ? 0 : .05), lerp(.22, .32, k) + (dark ? 0 : .04), lerp(.1, .14, k)))); n++; };
      const rv = lineW(RIVER, 2.2);
      for (let i = 1; i < rv.length - 1; i++) { const a = rv[i - 1], c = rv[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
        for (const sd of [-1, 1]) if (rnd() < .55) { const o = (1.6 + rnd() * 1.6) * sd, x = rv[i].x + nx * o, z = rv[i].z + nz * o, qq = proj(x, z); if (ROADS.some(r => segD(qq[0], qq[1], r.p) < 10) || segD(qq[0], qq[1], RAIL) < 10) continue; put(x, z, lerp(.4, .75, rnd()), 1); } }
      for (const { r, pts } of all) { if (r.c === 'gora' || r.c === 'sneg') continue;
        for (let i = 2; i < pts.length - 2; i++) { if (rnd() < .45 || ((i / 9) | 0) % 2) continue; const a = pts[i - 1], c = pts[i + 1], dx = c.x - a.x, dz = c.z - a.z, l = Math.hypot(dx, dz) || 1, sd = rnd() < .5 ? 1 : -1, o = (r.w + .8) * sd, x = pts[i].x - dz / l * o, z = pts[i].z + dx / l * o;
          if (riverPx(pts[i]) < 22) continue; put(x, z, lerp(.3, .5, rnd()), 0); } }
      FARMS.forEach(({ P }, j) => { if (j % 2) return; for (let ix = 0; ix < 4; ix++) for (let iz = 0; iz < 3; iz++) { const qd = P(-3.4 - iz * 1.1, -1.8 + ix * 1.1); put(qd[0], qd[1], .42, 0); } });
    }
    round.count = n; add(round, n);""")
  R("const NP = 10000, KS = 4, FAR = 260, PIN = [];","const NP = 15000, KS = 4, FAR = 260, PIN = [];")
  R("t < 90000; t++) {","t < 150000; t++) {")
  open(p,'w').write(s)
