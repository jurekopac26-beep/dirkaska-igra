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
# 17. 12. (v13): DET=12 = v12b + gorske ceste po starem načrtu (docs/kariera-atlas/zemljevid.webp): pot RALLY in OPEN ROADS
# po načrtu, zaobljene serpentine, širše, svetel makadam / kremast asfalt s temnim robom, cesta nad pobočjem (brez lukenj)
# (pred Cp: točke se nato v pokončnem stisnejo kot prej)
if os.environ.get('DET') in ('12','13','14','15','16'):
  import re as _re
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def rnd(pts,r=16):
    o=[pts[0]]
    for i in range(1,len(pts)-1):
      A,B,C=pts[i-1],pts[i],pts[i+1]
      la=((A[0]-B[0])**2+(A[1]-B[1])**2)**.5; lc=((C[0]-B[0])**2+(C[1]-B[1])**2)**.5
      ra=min(r,la*.45); rc=min(r,lc*.45)
      P1=(B[0]+(A[0]-B[0])*ra/la,B[1]+(A[1]-B[1])*ra/la); P2=(B[0]+(C[0]-B[0])*rc/lc,B[1]+(C[1]-B[1])*rc/lc)
      Q=(.25*P1[0]+.5*B[0]+.25*P2[0],.25*P1[1]+.5*B[1]+.25*P2[1])
      o+= [P1,Q,P2]
    o.append(pts[-1]); return '['+', '.join('[%d, %d]'%(round(x),round(y)) for x,y in o)+']'
  RAL=[(645,497),(648,432),(662,398),(905,360),(672,332),(915,288),(790,281),(600,228),(410,210),(640,186),(655,197)]
  OR=[(1300,512),(1330,470),(1400,452),(1458,440),(1350,415),(1225,400),(1122,376),(1250,350),(1350,340),(1432,320),(1380,309),(1275,292),(1145,262),(1250,240),(1350,227),(1410,210),(1300,198),(1225,188)]
  if os.environ.get('DET') in ('13','14','15','16'): OR=[(1300,512),(1322,486),(1360,474),(1400,462),(1458,440),(1430,428),(1392,431),(1356,421),(1318,414),(1282,418),(1246,409),(1205,398),(1162,392),(1122,376),(1250,350),(1350,340),(1432,320),(1380,309),(1275,292),(1145,262),(1250,240),(1350,227),(1410,210),(1300,198),(1225,188)]   # (v14: krak mimo POLICE z mehkimi vijugami)
  if os.environ.get('DET') in ('14','15','16'): RAL=[(645,497),(648,432),(662,398),(905,360),(672,332),(915,288),(790,281),(600,228),(655,197)]   # (v15: brez lasnice proti levemu robu)
  SN=[(1620,520),(1632,420),(1610,330),(1510,262),(1670,232),(1540,212),(1670,192),(1560,172),(1600,153)]
  def put(c,w,pts):
    global s
    s,n=_re.subn(r"\{ w: [.\d]+, c: '"+c+r"', p: \[\[(?:\d+, \d+\]\]|.*?\]\]) \},",lambda m:"{ w: %s, c: '%s', p: %s },"%(w,c,pts),s,count=1);assert n==1,c
  V14=os.environ.get('DET') in ('13','14','15','16')
  if os.environ.get('DET') in ('15','16'):   # (v16: dolge mehke serpentine kot v načrtu: Chaikin namesto zaobljenih vogalov, širša svetla cesta)
    OR=[(1300,512),(1345,480),(1455,448),(1395,424),(1250,402),(1118,378),(1250,352),(1350,340),(1440,318),(1275,292),(1140,262),(1250,240),(1350,227),(1418,210),(1300,198),(1225,188)]
    def ch(pts,it=4):
      for _ in range(it):
        o=[pts[0]]
        for A,B in zip(pts,pts[1:]): o+=[(.75*A[0]+.25*B[0],.75*A[1]+.25*B[1]),(.25*A[0]+.75*B[0],.25*A[1]+.75*B[1])]
        o.append(pts[-1]); pts=o
      return '['+', '.join('[%d, %d]'%(round(x),round(y)) for x,y in pts[::2]+[pts[-1]])+']'
    rnd=lambda pts,r=0: ch(pts)
  put('gramoz','.68' if os.environ.get('DET') in ('15','16') else '.54' if V14 else '.46',rnd(RAL,22 if V14 else 16)); put('gora','.78' if os.environ.get('DET') in ('15','16') else '.6' if V14 else '.5',rnd(OR,22 if V14 else 16)); put('sneg','.46' if V14 else '.4',rnd(SN,22 if V14 else 16))
  open(p,'w').write(s)
# 17. 12. (v15): DET=14 = v14 brez cest do izbrisanih točk in v prazno (krak levo od RALLY, sneg desno od OPEN ROADS,
# avtocesta desno od križišča proti robu, kratki kraki); ostanejo ceste do kapsul in glavni povezavi (seznam po postavitvi)
if os.environ.get('DET') in ('14','15','16'):
  import re as _re
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def cut(pat):
    global s
    s,n=_re.subn(pat,'',s,count=1);assert n==1,pat
  for c in ('sneg',): cut(r"\{ w: [.\d]+, c: '"+c+r"', p: \[\[.*?\]\] \},")
  cut(r"\{ w: [.\d]+, c: 'gramoz', p: \[\[484, 361\].*?\]\] \},")
  o="[1400, 517], [1920, 526], [2500, 530]]";assert o in s;s=s.replace(o,"[1400, 517], [1618, 527]]")
  ARG=sys.argv[1] if len(sys.argv)>1 else ''
  DEL={'Cl':(575,662,226,441,882,343,817,1385,1060),'Cp':(575,662,330,226,441,343,730,1300,1385,1060)}.get(ARG,())
  for u in DEL: cut(r"\{ w: \.52, p: \[\["+str(u)+r", \d+\].*?\]\] \},")
  open(p,'w').write(s)
# Cp: gramozna serpentina (RALLY) in gorska (OPEN ROADS) gresta s kočo in vrhom, stisnjeni v pokončni pas
import re,sys
if len(sys.argv)>1 and sys.argv[1]=='Cp':
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def tr(c,cu,ou,f):
    global s
    def rep(m):
      pts=re.sub(r'\[(-?\d+), (-?\d+)\]',lambda q:'[%d, %s]'%(round(cu+(int(q.group(1))-ou)*f),q.group(2)),m.group(2));return m.group(1)+pts
    s,n=re.subn(r"(c: '"+c+r"', p: )(\[\[.*?\]\])",rep,s);assert n>=1,c
  tr('gramoz',880,655,.25 if os.environ.get('DET') in ('12','13','14','15','16') else .6);tr('gora',1170,1225,.28);   # (v13: nova pot RALLY je širša, zato .25: ostane levo od reke)
  # 17. 12. (v4): krog SCHOOL stisnjen proti zahodu (f=LOOPF, privzeto .6), da je pri 360 ves v sliki
  f=float(os.environ.get('LOOPF','.45'));a=s.index('const LOOP = ');b=s.index(';',a)
  s=s[:a]+re.sub(r'\[(\d+), (\d+)\]',lambda q:'[%d, %s]'%(round(1065+(int(q.group(1))-1065)*f),q.group(2)),s[a:b])+s[b:]
  open(p,'w').write(s)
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
# 17. 12. (v4): DET=2 še več: vasi s cerkvijo, kozolci, dim, barvna polja, ograje mostov, parkirišča in zastave pri kapsulah,
#   gledalci in šotori (CIRCUIT), tovornjaki (TRUCK DEPOT), avti na ploščadi (DEALER), stožci (SCHOOL), več kmetij in dreves v pokončni
if os.environ.get('DET') in ('2','3','4','5','6','7','8','9','10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("if (hh < .13) mix(.6 + fu, .57 + fu, .43, a); else if (hh < .25) mix(.46 + fu, .53 + fu, .32, a); else mix(.27 + fu, .37 + fu, .23, a); }",
    "{ const a2 = Math.min(.62, a * 1.35); if (hh < .09) mix(.6 + fu, .57 + fu, .43, a2); else if (hh < .17) mix(.72 + fu, .64 + fu, .3, a2); else if (hh < .25) mix(.46 + fu, .55 + fu, .3, a2); else if (hh < .33) mix(.5 + fu, .4 + fu, .3, a2); else if (hh < .41) mix(.27 + fu, .37 + fu, .23, a2); else mix(.74 + fu, .68 + fu, .64, a2); } }")
  R("PLACES.some(p => Math.hypot(p.u - u, (p.v - v) * 1.6) < 110)) continue;","PLACES.some(p => Math.hypot(p.u - u, (p.v - v) * 1.6) < 80)) continue;")
  R("const FARMS = []; for (let t = 0, n = 0; n < 64 && t < 3000; t++) {","const FARMS = [], VH = []; for (let t = 0, n = 0; n < 110 && t < 6000; t++) {")
  R("const free = (u, v) => { const L = landH(u, v); if (onDio(u, v)) return null;","const free = (u, v) => { const L = landH(u, v); if (onDio(u, v)) return null; { const w = toWorld(u, v); if (VH.some(h => Math.hypot(h[0] - w[0], h[1] - w[2]) < 3.6)) return null; }")
  R("const NR = 2400,","const NR = 3400,")
  R("    const MC = window.AtlasElementi && AtlasElementi.mapCol","""    {   // (DET2)
      const RF = [[.66, .25, .17], [.55, .25, .2], [.52, .33, .26], [.62, .3, .2]], WL = [[.92, .9, .84], [.9, .86, .74], [.88, .84, .8], [.93, .88, .76]], CC = [[.85, .3, .26], [.3, .5, .85], [.93, .93, .9], [.95, .78, .3], [.72, .74, .78], [.2, .62, .56], [.92, .55, .25], [.6, .7, .9]];
      const LP = LOOP.concat([LOOP[0]]), okUV = (u, v, rp) => { const L = landH(u, v); return L.s < -14 && L.m < .3 && L.lk < .01 && L.r < .01 && segD(u, v, RIVER) > 28 && !onDio(u, v) && !PLACES.some(p => Math.hypot(p.u - u, (p.v - v) * 1.6) < (rp || 70)) && !ROADS.some(r => segD(u, v, r.p) < 10) && segD(u, v, RAIL) > 11 && segD(u, v, LP) > 16; };
      const smoke = (x, y, z) => { for (let k = 0; k < 4; k++) domes.push([x + k * .16, y + k * .3, z - k * .1, .17 + k * .07, .15 + k * .06, [.88, .89, .9]]); };
      const Pq = (x, z, a) => { const ca = Math.cos(a), sa = Math.sin(a); return (dx, dz) => [x + dx * ca + dz * sa, z - dx * sa + dz * ca]; };
      const house = (x, z, a, s) => { const y = H(x, z), P = Pq(x, z, a), bw = lerp(1.9, 2.7, rnd()) * s, bh = lerp(1.2, 1.8, rnd()) * s, bd = lerp(1.5, 1.9, rnd()) * s; boxes.push([x, y, z, bw, bh, bd, WL[(rnd() * 4) | 0], a, 1]); tops.push([x, y + bh, z, bw, bd, RF[(rnd() * 4) | 0], a]); VH.push([x, z]);
        if (rnd() < .7) { const q = P(bw * .25, bd * .15); boxes.push([q[0], y + bh + .15, q[1], .2, .6, .2, [.66, .56, .5], a]); if (rnd() < .55) smoke(q[0], y + bh + .85, q[1]); } };
      const church = (x, z, a) => { const y = H(x, z), P = Pq(x, z, a); boxes.push([x, y, z, 3.6, 2.2, 2, [.95, .93, .87], a, 1]); tops.push([x, y + 2.2, z, 3.6, 2, [.6, .3, .22], a]); VH.push([x, z]);
        const q = P(-2.3, 0); boxes.push([q[0], y, q[1], 1.15, 4.8, 1.15, [.95, .93, .87], a, 1]); boxes.push([q[0], y + 4.8, q[1], 1.25, .14, 1.25, [.72, .7, .66], a]); domes.push([q[0], y + 4.9, q[1], .66, 1.6, [.55, .3, .22]]);
        const c2 = P(-2.3, .6); boxes.push([c2[0], y + 3.7, c2[1], .5, .5, .05, [.96, .94, .9], a]); };
      const kozolec = (x, z, a) => { const y = H(x, z), P = Pq(x, z, a); for (const dx of [-1.9, -.65, .65, 1.9]) { const q = P(dx, 0); boxes.push([q[0], H(q[0], q[1]), q[1], .15, 2, .15, [.52, .41, .3], a]); }
        for (const h of [.45, .8, 1.15, 1.5]) boxes.push([x, y + h, z, 3.9, .14, .1, [.82, .72, .44], a]); tops.push([x, y + 2, z, 4.3, .8, [.55, .42, .3], a]); VH.push([x, z]); };
      FARMS.forEach(({ w, a, P }, j) => { VH.push([w[0], w[2]]); if (j % 2 === 0) { const q = P(.6, .35); smoke(q[0], w[1] + 2.2, q[1]); } if (j % 3 === 1) { const q = P(-1, -5.2); kozolec(q[0], q[1], a); } });
      const VC = []; for (let t = 0; VC.length < 10 && t < 6000; t++) { const u = lerp(420, 1700, rnd()), v = lerp(470, 1100, rnd()); if (!okUV(u, v, 95) || VC.some(c => Math.hypot(c[0] - u, (c[1] - v) * 1.6) < 160)) continue; VC.push([u, v]); }
      VC.forEach(([cu, cv]) => { const w0 = toWorld(cu, cv), a0 = rnd() * 3; church(w0[0], w0[2], a0); let k = 0;
        for (let t = 0; k < 10 && t < 300; t++) { const u = cu + (rnd() - .5) * 110, v = cv + (rnd() - .5) * 65; if (!okUV(u, v, 60)) continue; const w = toWorld(u, v); if (VH.some(h => Math.hypot(h[0] - w[0], h[1] - w[2]) < 3.6)) continue; house(w[0], w[2], a0 + (rnd() < .5 ? 0 : PI / 2) + (rnd() - .5) * .3, lerp(.9, 1.15, rnd())); k++; }
        for (let t = 0, k2 = 0; k2 < 2 && t < 60; t++) { const u = cu + (rnd() - .5) * 150, v = cv + (rnd() - .5) * 90; if (!okUV(u, v, 60)) continue; const w = toWorld(u, v); if (VH.some(h => Math.hypot(h[0] - w[0], h[1] - w[2]) < 5)) continue; kozolec(w[0], w[2], rnd() * 3); k2++; } });
      for (const b of bridges) { if (b.rail) continue; const dx = b.b.x - b.a.x, dz = b.b.z - b.a.z, len = Math.hypot(dx, dz) + 1.5, ang = Math.atan2(-dz, dx), ux = dx / (len - 1.5), uz = dz / (len - 1.5), nx = -uz, nz = ux, cx = (b.a.x + b.b.x) / 2, cz = (b.a.z + b.b.z) / 2;
        for (const s2 of [-1, 1]) { const ox = cx + nx * b.w * s2, oz = cz + nz * b.w * s2; boxes.push([ox, b.y + .72, oz, len, .07, .09, [.82, .82, .8], ang]); for (let t = -len / 2; t <= len / 2; t += .8) boxes.push([ox + ux * t, b.y + .4, oz + uz * t, .08, .34, .08, [.82, .82, .8], ang]); } }
      if (dio) { const used = [];
        const spot = (i, ww, dd) => { for (const [ox, oz] of [[i.w / 2 + ww / 2 + 2, 0], [-(i.w / 2 + ww / 2 + 2), 0], [0, i.d / 2 + dd / 2 + 1.8], [i.w / 2 + ww / 2 + 2, i.d / 4], [-(i.w / 2 + ww / 2 + 2), i.d / 4]]) { const x = i.x + ox, z = i.z + oz, pp = proj(x, z), L = landH(pp[0], pp[1]);
            const cs = [[-ww / 2, -dd / 2], [ww / 2, -dd / 2], [-ww / 2, dd / 2], [ww / 2, dd / 2], [0, 0]].map(([a, b]) => proj(x + a, z + b));
            if (L.s > -8 || L.lk > .01 || cs.some(c => segD(c[0], c[1], RIVER) < 18 || ROADS.some(r => segD(c[0], c[1], r.p) < 6) || segD(c[0], c[1], LP) < 9 || segD(c[0], c[1], RAIL) < 7) || used.some(q => Math.abs(q[0] - x) < (q[2] + ww) / 2 + 1 && Math.abs(q[1] - z) < (q[3] + dd) / 2 + 1)) continue;
            let hit = false; for (const id2 in dio.info) { const j = dio.info[id2]; if (Math.abs(x - j.x) < (j.w + ww) / 2 + 1 && Math.abs(z - j.z) < (j.d + dd) / 2 + 1) hit = true; } if (hit) continue; used.push([x, z, ww, dd]); return [x, z]; } return null; };
        const car = (x, z, a, c) => { const y = H(x, z) + .06; boxes.push([x, y, z, 1.05, .3, .48, c, a]); boxes.push([x - Math.cos(a) * .06, y + .3, z + Math.sin(a) * .06, .55, .2, .42, [.55, .68, .8], a]); };
        const flags = (x, z) => { const y = H(x, z); [[.85, .3, .26], [.3, .5, .85], [.95, .78, .3]].forEach((c, k) => { boxes.push([x + k * .9, y, z, .07, 2.6, .07, [.85, .85, .83]]); boxes.push([x + k * .9 + .38, y + 2.05, z, .7, .46, .04, c]); }); };
        const slab = (x, z, ww, dd) => boxes.push([x, H(x, z), z, ww, .06, dd, [.56, .57, .59]]);
        for (const id in dio.info) { const i = dio.info[id];
          if (id === 'circuit') { for (let side = 0; side < 2; side++) { const s = spot(i, 7, 4.5); if (!s) break; const [x, z] = s;
                for (let r = 0; r < 3; r++) { boxes.push([x, H(x, z), z - 1.2 + r * .8, 6.4, .25 + r * .3, .8, [.7, .71, .73]]); for (let c = 0; c < 15; c++) if (rnd() < .8) boxes.push([x - 3 + c * .43 + (rnd() - .5) * .1, H(x, z) + .25 + r * .3, z - 1.2 + r * .8, .2, .3, .2, CC[(rnd() * CC.length) | 0]]); }
                for (let k = 0; k < 3; k++) { const tx = x - 2.4 + k * 2.4, tz = z + 1.6; boxes.push([tx, H(tx, tz), tz, 1.7, .6, 1.5, k % 2 ? [.92, .92, .9] : [.85, .3, .26]]); tops.push([tx, H(tx, tz) + .6, tz, 1.7, 1.5, [.95, .95, .93], PI / 2]); }
                flags(x + 3.6, z - 1.8); } continue; }
          if (id === 'truck') { const s = spot(i, 9, 5); if (s) { const [x, z] = s; slab(x, z, 9, 5); for (let k = 0; k < 3; k++) { const tz = z - 1.6 + k * 1.6, cc = [[.85, .3, .26], [.3, .5, .85], [.95, .78, .3]][k]; boxes.push([x - 2.6, H(x, z) + .1, tz, 1, 1, .9, cc, 0]); boxes.push([x - 2.4, H(x, z) + .65, tz, .5, .35, .86, [.55, .68, .8], 0]); boxes.push([x + .4, H(x, z) + .1, tz, 4.6, 1.15, .95, k === 1 ? [.86, .87, .89] : [.92, .92, .9], 0]); } flags(x + 2, z + 3.2); } continue; }
          const big = id === 'dealer', s = spot(i, big ? 8 : 5.6, big ? 5.6 : 3.8); if (!s) continue; const [x, z] = s, ww = big ? 8 : 5.6, dd = big ? 5.6 : 3.8; slab(x, z, ww, dd);
          if (id === 'school') { for (let k = 0; k < 9; k++) boxes.push([x - ww / 2 + .6 + k * .58, H(x, z) + .06, z + (k % 2 ? .5 : -.5), .14, .22, .14, [.95, .5, .15]]); car(x - 1.4, z + 1.4, 0, CC[(rnd() * CC.length) | 0]); car(x + 1.2, z + 1.4, 0, CC[(rnd() * CC.length) | 0]); flags(x - ww / 2 + .3, z - dd / 2 - .4); continue; }
          const nr = big ? 4 : 3, nc = big ? 6 : 4; for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) if (big || rnd() < .75) car(x - ww / 2 + .7 + c * (ww - 1.4) / (nc - 1), z - dd / 2 + .6 + r * (dd - 1.2) / (nr - 1), PI / 2, CC[(rnd() * CC.length) | 0]);
          for (let c = 0; c < nc - 1; c++) boxes.push([x - ww / 2 + .7 + (c + .5) * (ww - 1.4) / (nc - 1), H(x, z) + .065, z, .04, .01, dd - .4, [.92, .92, .9]]);
          flags(x - ww / 2 + .3, z - dd / 2 - .4);
          if (!big) { const s2 = spot(i, 3.2, 2.6); if (s2) { const [hx, hz] = s2; boxes.push([hx, H(hx, hz), hz, 3.2, 2.2, 2.4, WL[(rnd() * 4) | 0], 0, 1]); tops.push([hx, H(hx, hz) + 2.2, hz, 3.2, 2.4, RF[(rnd() * 4) | 0], 0]); boxes.push([hx + 1, H(hx, hz) + 2.4, hz, .22, .7, .22, [.66, .56, .5]]); smoke(hx + 1, H(hx, hz) + 3.1, hz); } } } }
    }
    const MC = window.AtlasElementi && AtlasElementi.mapCol""")
  R("    round.count = n; add(round, n);","""    for (let t = 0, k = 0; k < 300 && t < 5000; t++) { const before = n; tree(lerp(620, 1380, rnd()), lerp(620, 1160, rnd()), lerp(.75, 1.1, rnd())); if (n > before) k++; }   // (DET2: več dreves v pokončnem pasu)
    round.count = n; add(round, n);""")
  open(p,'w').write(s)
# 17. 12. (v5): DET=3 manj hišk (vasi in kmetije ~ v3), več narave: drevesa raznih vrst in barv, skupine in samotna, iglavci v nižini,
#   jase in gozdne poti, rože in šopi, snežišča, potoki in slapovi, prodišča in trsje, mejice med polji, plaža in skale ob obali
if os.environ.get('DET') in ('3','4','5','6','7','8','9','10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("VC.length < 10","VC.length < 2"); R("k < 10 && t < 300","k < 4 && t < 300"); R("n < 110 && t < 6000","n < 40 && t < 6000")
  R("  const RIVER = [","""  const PTHd = (u, v) => Math.abs(vnoise(u * .0065 + 21, v * .0095 - 8) - .5), CLRn = (u, v) => vnoise(u * .021 + 7, v * .03 - 3);   // (DET3: gozdne poti, jase)
  const STREAMS = [[[780, 230], [810, 300], [860, 370], [910, 410], [958, 440]], [[1290, 190], [1230, 260], [1140, 300], [1060, 300], [1000, 315]], [[560, 260], [590, 330], [660, 390], [770, 440], [880, 480], [950, 505]]].map(p => ({ p, b: [Math.min(...p.map(q => q[0])) - 12, Math.max(...p.map(q => q[0])) + 12, Math.min(...p.map(q => q[1])) - 12, Math.max(...p.map(q => q[1])) + 12] }));   // (DET3: potoki)
  const RIVER = [""")
  R("   // (the forests' floor: dark, the crowns)","""   // (the forests' floor: dark, the crowns)
        const clr = step(.72, .8, CLRn(fu, fv)), pth = 1 - step(.004, .009, PTHd(fu, fv));
        if (wd > 0) { const a = step(0, .22, wd); mix(.37 + .05 * n2, .47 + .05 * n2, .25, a * clr * .9); mix(.84, .8, .5, a * clr * step(.8, .9, n2) * .5); mix(.47, .41, .3, a * pth * .85); }   // (DET3: jase, gozdne poti)""")
  R("if (hf > .975) mix(hf > .99 ? .86 : .82, hf > .99 ? .84 : .74, hf > .99 ? .7 : .42, .55 * mw);","""{ const fp2 = step(.45, .62, vnoise(u * .03 + 5, v * .04)); if (hf > .985 - fp2 * .055) { const h2 = hash(Math.floor(u * 1.4) + 7, Math.floor(v * 1.8) - 3), FC = h2 < .3 ? [.92, .9, .82] : h2 < .55 ? [.9, .8, .3] : h2 < .75 ? [.62, .48, .8] : h2 < .9 ? [.85, .3, .26] : [.93, .62, .76]; mix(FC[0], FC[1], FC[2], .62 * mw); } }   // (DET3: rože v zaplatah, bele, rumene, vijolične, rdeče)
          mix(.21, .31, .15, step(.74, .88, n5) * .35 * mw); mix(.55, .56, .36, step(.8, .92, n4) * .2 * mw);   // (DET3: šopi trave, suhe bilke)""")
  R("          mix(.17 * fc, .235 * fc, .2 * fc, c.fa);","""          mix(.17 * fc, .235 * fc, .2 * fc, c.fa); mix(.36 + .04 * st, .44 + .04 * st, .26, c.fa * clr * .8); mix(.46, .41, .31, c.fa * pth * .8);   // (DET3: jase, poti v gorskem gozdu)""")
  R("mix(.9, .92, .95, sa);","""mix(.9, .92, .95, sa);
          { const sf = step(.72, .8, vnoise(wx * .09 + 13, wz * .12 - 6) * .7 + n2 * .3) * step(.02, .12, c.sa + c.ra * .25) * clamp(c.ra + c.al, 0, 1) * .7; mix(.9, .92, .95, sf); sa = Math.max(sa, sf); }   // (DET3: snežišča)""")
  R("        { const a = sa * .45; r *= lerp(","""        { let ds = 99; for (const S of STREAMS) if (fu > S.b[0] && fu < S.b[1] && fv > S.b[2] && fv < S.b[3]) ds = Math.min(ds, segD(fu, fv, S.p));   // (DET3: potoki, slapovi na strmem)
          if (ds < 9) { const wv = ds + (n1 - .5) * 2.2; mix(.52, .51, .47, (1 - step(3.5, 7, wv)) * .6); mix(.2, .36, .43, 1 - step(1.9, 3.4, wv)); mix(.88, .92, .94, (1 - step(1, 3.4, wv)) * step(.25, .55, sl) * (.45 + .5 * n2)); } }
        { const a = sa * .45; r *= lerp(""")
  R("   // (the river's banks)","""   // (the river's banks)
        if (dr < 34) { mix(.68, .65, .57, (1 - step(4, 7.5, dr)) * step(.5, .6, vnoise(u * .03 + 9, v * .04 - 2)) * .75); { const rd2 = vnoise(u * 1.6 + 2, v * 2.1); mix(.36, .44, .2, step(.58, .7, rd2) * step(5, 7, dr) * (1 - step(9, 13, dr)) * .8); mix(.6, .55, .35, step(.8, .88, rd2) * step(6, 8, dr) * (1 - step(10, 13, dr)) * .6); } }   // (DET3: prodišča, trsje)""")
  R("""        if (s > -13) {   // (a thin pale beach, teal shallows, the sea dark blue with its depth)
          mix(.63 + .04 * n2, .61 + .04 * n2, .5, step(-13, -6, s + (n1 - .5) * 4));""","""        if (s > -24) {   // (a thin pale beach, teal shallows, the sea dark blue with its depth; DET3: širša plaža, skale)
          mix(.66 + .04 * n2, .63 + .04 * n2, .5, step(-22, -9, s + (n1 - .5) * 5)); { const rk = vnoise(wx * .45 + 3, wz * .55 - 7); mix(.5 + .06 * n2, .5 + .06 * n2, .49, step(.66, .74, rk) * step(-14, -5, s) * (1 - step(-1, 1.5, s)) * step(.45, .6, n3) * .9); mix(.3, .3, .3, step(.78, .84, rk) * step(-10, -4, s) * (1 - step(-1, 1, s)) * step(.45, .6, n3) * .6); }""")
  R("      if (n >= NR || !free(u, v)) return;","""      if (n >= NR) return; { const L0 = free(u, v); if (!L0 || L0.s > -18 || CLRn(u, v) > .76 || PTHd(u, v) < .009 || STREAMS.some(S => segD(u, v, S.p) < 6)) return; }""")
  R("{ const k = rnd(), y = rnd() < .18 ? .04 : 0; round.setColorAt(n, tc(cl.setRGB(lerp(.11, .19, k) + y, lerp(.21, .31, k) + y * .6, lerp(.1, .15, k)))); } n++;",
    "{ const k = rnd(), y = rnd() < .18 ? .04 : 0, z = rnd(); if (z < .05) cl.setRGB(lerp(.5, .6, k), lerp(.28, .36, k), .1); else if (z < .08) cl.setRGB(lerp(.55, .64, k), lerp(.48, .56, k), .15); else if (z < .1) cl.setRGB(lerp(.45, .52, k), lerp(.18, .24, k), .11); else if (z < .22) cl.setRGB(lerp(.26, .32, k), lerp(.38, .45, k), .17); else cl.setRGB(lerp(.11, .19, k) + y, lerp(.21, .31, k) + y * .6, lerp(.1, .15, k)); round.setColorAt(n, tc(cl)); } n++;")
  R("const NR = 3400,","const NR = 5200,")
  R("    round.count = n; add(round, n);","""    {   // (DET3: skupine dreves, samotna drevesa, mejice med polji, grmovje)
      for (let g = 0, t = 0; g < 170 && t < 3000; t++) { const cu = lerp(-300, 2200, rnd()), cv = lerp(360, 1300, rnd()); if (!free(cu, cv)) continue; g++; const m = 3 + (rnd() * 5 | 0), bg = lerp(.85, 1.2, rnd()); for (let i = 0; i < m; i++) tree(cu + (rnd() - .5) * 16, cv + (rnd() - .5) * 10, bg * lerp(.8, 1.1, rnd())); }
      for (let t = 0, k = 0; k < 260 && t < 4000; t++) { const b = n; tree(lerp(-300, 2200, rnd()), lerp(420, 1300, rnd()), lerp(1.25, 1.6, rnd())); if (n > b) k++; }
      const bush = (x, z, s) => { if (n >= NR) return; const qq = proj(x, z), L = landH(qq[0], qq[1]); if (onDio(qq[0], qq[1]) || L.s > -30 || L.m > .25 || L.lk > .01 || L.r > .01 || segD(qq[0], qq[1], RIVER) < 14 || ROADS.some(r => segD(qq[0], qq[1], r.p) < 9) || segD(qq[0], qq[1], RAIL) < 9 || segD(qq[0], qq[1], LOOP.concat([LOOP[0]])) < 14 || PLACES.some(p => Math.abs(p.u - qq[0]) < 60 && Math.abs(p.v - qq[1] + 30) < 45)) return;
        round.setMatrixAt(n, m4.compose(p3.set(x, H(x, z) - .2, z), q.identity(), sc.set(s, s * .7, s))); const k = rnd(); round.setColorAt(n, tc(cl.setRGB(lerp(.14, .22, k), lerp(.25, .34, k), lerp(.1, .14, k)))); n++; };
      for (let t = 0, e = 0; e < 140 && t < 3000; t++) { const ix = Math.floor(lerp(-60, 60, rnd())), iz = Math.floor(lerp(-60, 120, rnd())); if (hash(ix + 40, iz - 17) >= .5) continue;
        const W = (cx, cz) => [.8 * 13 * cx - .6 * 8 * cz, .6 * 13 * cx + .8 * 8 * cz], al = rnd() < .5, a = W(ix, iz), b = al ? W(ix + 1, iz) : W(ix, iz + 1), pa = proj(a[0], a[1]);
        if (pa[1] < 440 || pa[1] > 1300) continue; e++; const m = al ? 9 : 6; for (let i = 0; i < m; i++) if (rnd() < .8) { const f2 = (i + .5) / m; bush(lerp(a[0], b[0], f2), lerp(a[1], b[1], f2), lerp(.35, .6, rnd())); } }
    }
    round.count = n; add(round, n);""")
  R("    const NP = 15000, KS = 4, FAR = 260, PIN = [];","""    {   // (DET3: iglavci v nižini, ob robovih gozdov in v skupinah)
      const PL = []; const pine = (u, v) => { const L = free(u, v); if (!L || L.s > -18 || CLRn(u, v) > .76 || PTHd(u, v) < .009) return; const w = toWorld(u, v); PL.push([w[0], w[1] - .25, w[2], lerp(2.3, 3.8, rnd()), rnd()]); };
      for (const [cu, cv, r, k] of WOODS) for (let i = 0; i < k * .9; i++) { const a = rnd() * PI * 2, d = lerp(.6, 1.05, rnd()) * r; pine(cu + Math.cos(a) * d, cv + Math.sin(a) * d * .55); }
      for (let g = 0; g < 45; g++) { const cu = lerp(-300, 2200, rnd()), cv = lerp(380, 900, rnd()); for (let i = 0; i < 5; i++) pine(cu + (rnd() - .5) * 14, cv + (rnd() - .5) * 9); }
      if (PL.length) { const pm = new T3.InstancedMesh(cg, lam({ color: 0xffffff, vertexColors: true }), PL.length); pm.frustumCulled = false;
        PL.forEach((p, i) => { pm.setMatrixAt(i, m4.compose(p3.set(p[0], p[1], p[2]), q.identity(), sc.set(p[3] * .32, p[3], p[3] * .32))); pm.setColorAt(i, tc(cl.setRGB(lerp(.08, .13, p[4]), lerp(.17, .23, p[4]), lerp(.13, .17, p[4])))); }); add(pm, PL.length); }
    }
    const NP = 15000, KS = 4, FAR = 260, PIN = [];""")
  R("      if (c.fa < .35 || rnd() > c.fa * 1.2 ||","      if (c.fa < .35 || rnd() > c.fa * 1.2 || PTHd(u, v) < .009 || CLRn(u, v) > .78 || STREAMS.some(S => segD(u, v, S.p) < 8) ||")
  R("    const MC = window.AtlasElementi && AtlasElementi.mapCol","""    {   // (DET3: skale ob obali, kamni ob reki in potokih)
      for (let t = 0, k = 0; k < 150 && t < 9000; t++) { const u = lerp(-300, 2200, rnd()), v = lerp(380, 1350, rnd()), L = landH(u, v); if (L.s < -12 || L.s > -2 || onDio(u, v) || ROADS.some(r => segD(u, v, r.p) < 8)) continue; const w = toWorld(u, v), rr = lerp(.35, 1.1, rnd()), gg = lerp(.48, .6, rnd()); domes.push([w[0], w[1] - .1, w[2], rr, rr * lerp(.55, .9, rnd()), [gg, gg, gg * .97]]); if (rnd() < .5) domes.push([w[0] + rr * 1.1, w[1] - .1, w[2] + rr * .4, rr * .55, rr * .45, [gg - .05, gg - .05, gg - .06]]); k++; }
      for (const S of STREAMS.map(S => S.p).concat([RIVER])) for (let i = 1; i < S.length; i++) for (let j = 0; j < (S === RIVER ? 5 : 3); j++) { const f2 = rnd(), u0 = lerp(S[i - 1][0], S[i][0], f2), v0 = lerp(S[i - 1][1], S[i][1], f2), sd = rnd() < .5 ? -1 : 1, u = u0 + sd * (S === RIVER ? lerp(7, 10, rnd()) : lerp(2.5, 4, rnd())), v = v0 + (rnd() - .5) * 4, L = landH(u, v);
        if (v < 150 || v > 1350 || L.s > -10 || L.lk > .01 || onDio(u, v) || ROADS.some(r => segD(u, v, r.p) < 8)) continue; const w = toWorld(u, v), rr = lerp(.2, .5, rnd()), gg = lerp(.55, .68, rnd()); domes.push([w[0], w[1] - .05, w[2], rr, rr * .6, [gg, gg * .98, gg * .94]]); }
    }
    const MC = window.AtlasElementi && AtlasElementi.mapCol""")
  open(p,'w').write(s)
# 17. 12. (v6): DET=4 = v5, a manj dreves na ravnini in še manj hiš (vasi 2×3, manj kmetij); gozd na pobočjih ostane
if os.environ.get('DET') in ('4','5','6','7','8','9','10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("k < 4 && t < 300","k < 3 && t < 300"); R("n < 40 && t < 6000","n < 24 && t < 6000")
  R("for (let t = 0; n < 1150 && t < 4000; t++) tree(","for (let t = 0; n < 1150 && t < 4000; t++) if (rnd() < .2) tree(")
  R("for (let t = 0, k = 0; k < 300 && t < 5000; t++)","for (let t = 0, k = 0; k < 30 && t < 5000; t++)")
  R("g < 170 && t < 3000","g < 28 && t < 3000"); R("k < 260 && t < 4000","k < 30 && t < 4000")
  R("for (let g = 0; g < 45; g++)","for (let g = 0; g < 18; g++)")
  R("i < k * 3.4 && t < k * 14","i < k * 1.5 && t < k * 14"); R("i < k * .9; i++","i < k * .45; i++")
  open(p,'w').write(s)

# 17. 12. (v7): DET=5 = v6, izrazito: kmetij 8 (stran od cest), vasi 2×2, drevesa na ravnini še na pol / 1/3
if os.environ.get('DET') in ('5','6','7','8','9','10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("n < 24 && t < 6000","n < 8 && t < 6000")
  R("segD(u, v, RIVER) < 30 || onDio(u, v)","segD(u, v, RIVER) < 30 || ROADS.some(r => segD(u, v, r.p) < 45) || onDio(u, v)")
  R("k < 3 && t < 300","k < 2 && t < 300")
  R("if (!okUV(u, v, 95) ||","if (!okUV(u, v, 95) || ROADS.some(r => segD(u, v, r.p) < 40) ||")
  R("i < k * 1.5 && t < k * 14","i < k * .75 && t < k * 14"); R("i < k * .45; i++","i < k * .22; i++")
  R("if (rnd() < .2) tree(","if (rnd() < .07) tree(")
  R("k < 30 && t < 5000","k < 10 && t < 5000"); R("k < 30 && t < 4000","k < 10 && t < 4000")
  R("g < 28 && t < 3000","g < 14 && t < 3000"); R("for (let g = 0; g < 18; g++)","for (let g = 0; g < 9; g++)")
  open(p,'w').write(s)

# 17. 12. (v8): DET=6 = v7, travniki brez dreves in brez dodatnih hiš; smreke na pobočjih in ob vznožju ostanejo, mejice ostanejo
if os.environ.get('DET') in ('6','7','8','9','10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("n < 8 && t < 6000","n < 0 && t < 6000"); R("VC.length < 2 && t < 6000","VC.length < 0 && t < 6000")
  R("i < k * .75 && t < k * 14","i < 0 && t < k * 14"); R("if (rnd() < .07) tree(","if (rnd() < 0) tree(")
  R("k < 10 && t < 5000","k < 0 && t < 5000"); R("k < 10 && t < 4000","k < 0 && t < 4000"); R("g < 14 && t < 3000","g < 0 && t < 3000")
  R("for (let g = 0; g < 9; g++)","for (let g = 0; g < 0; g++)")
  R("of WOODS.concat(FLOOR)) wd[k]","of FLOOR.filter(f => f[1] < 500)) wd[k]"); R("i < k * .22; i++","i < 0; i++")
  open(p,'w').write(s)
# 17. 12. (v9): DET=7 = v8 brez »kock«: brez njiv in obrob parcel, brez mejic (med polji in ob cestah); ravnina en travnik z mehkimi odtenki in nežnimi pasovi rož
if os.environ.get('DET') in ('7','8','9','10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("if (m < .3 && fv > 430 && s < -30) {","if (m < .3 && fv > 300) { { const bd = vnoise(u * .021 + 5, v * .028 - 2), fl = vnoise(u * .9 + 1, v * 1.1 - 3); mix(.47, .56, .31, step(.58, .82, bd) * .16); mix(.38, .44, .26, step(.62, .9, 1 - bd) * .12); mix(.86, .84, .66, step(.78, .9, fl) * step(.55, .75, n2) * .22); mix(.78, .7, .86, step(.8, .92, 1 - fl) * step(.6, .8, n1) * .14); } }\n        if (false) {")
  R("e < 140 && t < 3000","e < 0 && t < 3000")
  R("if (riverPx(pts[i]) < 22) continue; put(x, z, lerp(.3, .5, rnd()), 0);","continue;")
  open(p,'w').write(s)
# 17. 12. (v10): DET=8 = v9 + bogatejši travnik: zrno trave, odtenki zelene, mehke sence oblakov, rahla valovitost
if os.environ.get('DET') in ('8','9','10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("r = lerp(.35, .41, gr); g = lerp(.44, .5, gr); b = lerp(.27, .3, gr);",
    "{ const hu = vnoise(u * .07 + 7, v * .09 + 3) - .5, gt = vnoise(u * .9, v * 1.2) * .55 + vnoise(u * 2.3 + 4, v * 2.9 - 1) * .45, cl = vnoise(u * .007 + 11, v * .01 - 4), wv = vnoise(u * .03 - 6, v * .045 + 8);"
    " r = lerp(.3, .42, gr) + hu * .07; g = lerp(.47, .58, gr) + hu * .025; b = lerp(.21, .28, gr) - hu * .04;"
    " const t0 = (.88 + .24 * gt) * (1 - .2 * step(.55, .78, cl)) * (.9 + .2 * wv); r *= t0; g *= t0; b *= t0; }")
  open(p,'w').write(s)
# 17. 12. (v11): DET=9 = v10, ves travnik v barvi jase levo od CIRCUIT (svetla sočna zelena, enakomerna), sence oblakov mehke in redke
if os.environ.get('DET') in ('9','10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("r = lerp(.3, .42, gr) + hu * .07; g = lerp(.47, .58, gr) + hu * .025; b = lerp(.21, .28, gr) - hu * .04;",
    "r = .37 + .05 * n2 + hu * .02; g = .47 + .05 * n2 + hu * .01; b = .25 - hu * .01;")
  R("const t0 = (.88 + .24 * gt) * (1 - .2 * step(.55, .78, cl)) * (.9 + .2 * wv);","const t0 = (.95 + .1 * gt) * (1 - .1 * step(.66, .84, cl)) * (.97 + .06 * wv);")
  R("const t = .86 + .28 * vnoise(u * .0045 + 3","const t = .97 + .06 * vnoise(u * .0045 + 3")
  R("mix(.38, .44, .26, step(.62, .9, 1 - bd) * .12);","mix(.84, .8, .5, step(.8, .9, n2) * .35);")
  open(p,'w').write(s)
# 17. 12. (v12): DET=10 = v11, travnik natanko kot jasa levo od CIRCUIT (ista barva, gladko, brez pik, šopov in poti), mehak preliv; zelo malo dreves: 7 posameznih, 3 skupinice po 3–5
if os.environ.get('DET') in ('10','11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("r = .37 + .05 * n2 + hu * .02; g = .47 + .05 * n2 + hu * .01; b = .25 - hu * .01;","r = .37 + .05 * n2; g = .47 + .05 * n2; b = .25;")
  R("const t0 = (.95 + .1 * gt) * (1 - .1 * step(.66, .84, cl)) * (.97 + .06 * wv);","const t0 = (1 - .07 * step(.6, .9, cl)) * (.98 + .04 * wv);")
  R("if (m < .3 && fv > 300) { { const bd","if (false) { { const bd")
  R("if (m < .2 && s < -16 && fv > 300) {   // (DET: šopi","if (false) {   // (DET: šopi")
  R("g < 0 && t < 3000","g < 3 && t < 3000"); R("const m = 3 + (rnd() * 5 | 0)","const m = 3 + (rnd() * 3 | 0)")
  R("k < 0 && t < 4000","k < 7 && t < 4000")
  open(p,'w').write(s)
# 17. 12. (v12b): DET=11 = v12, a ves travnik ima videz obkroženega temnega dela levo od CIRCUIT (gozdno dno: globoka nasičena zelena, gosta drobna tekstura krošenj, rahle temnejše lise)
if os.environ.get('DET')in ('11','12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o;s=s.replace(o,n)
  R("        if (LOTS.length && fv > 300 && fv < 1100) {","""        { const pa = (1 - step(.02, .3, m)) * (1 - step(0, .22, wd)) * .95; if (pa > 0) { const c0 = crown(u, v), lt = clamp(.5 + (c0 - crown(u + 2.2, v + 1.8)) * 1.6, 0, 1), q = c0 * (.35 + .65 * lt) + vnoise(u * .13, v * .17) * .12; mix(.11 + .1 * q, .18 + .15 * q, .12 + .07 * q, pa); } }   // (v12b: ravnina kot gozdno dno levo od CIRCUIT)
        if (LOTS.length && fv > 300 && fv < 1100) {""")
  R("mix(.31 + .04 * n2, .41 + .04 * n2, .23, 1 - step(.2, 1.9, dl","mix(.19 + .03 * n2, .28 + .03 * n2, .18, 1 - step(.2, 1.9, dl")   # (v12b: zelenice ob krajih brez izpranih lis)
  R("mix(.37 + .05 * n2, .47 + .05 * n2, .25, a * clr * .9); mix(.84, .8, .5, a * clr * step(.8, .9, n2) * .5);","mix(.2 + .03 * n2, .3 + .03 * n2, .19, a * clr * .6);")   # (v12b: jase v gozdu brez svetlih lis)
  open(p,'w').write(s)
# v13 (DET=12): tekstura in podlaga gorskih cest
if os.environ.get('DET') in ('12','13','14','15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o; s=s.replace(o,n)
  R("    const t = new T3.CanvasTexture(c); t.wrapT","""    { fill(8, '#c4b99f', 0, 32); x.globalAlpha = .3; fill(8, '#a3987e', 10, 13); fill(8, '#a3987e', 19, 22); x.globalAlpha = 1; fill(8, '#857a66', 6, 7.3); fill(8, '#857a66', 24.7, 26);   // (v13: gorska cesta kot v načrtu: kremast asfalt, temnejši rob)
      fill(2, '#b9bab3', 0, 32); for (let i = 0; i < 140; i++) fill(2, i % 2 ? '#a4a59d' : '#cdcec7', 7 + hash(i, 5) * 17, 9 + hash(i, 5) * 17, hash(i, 11) * 62, hash(i, 11) * 62 + 1.6); x.globalAlpha = .35; fill(2, '#9c9d94', 10.5, 13); fill(2, '#9c9d94', 19, 21.5); x.globalAlpha = 1; fill(2, '#85867e', 6, 7.3); fill(2, '#85867e', 24.7, 26);   // (v13: svetel makadam RALLY)
      fill(9, '#655e4e', 0, 32); }   // (v13: 9 temen rob / useka v pobočje pod gorsko cesto)
    const t = new T3.CanvasTexture(c); t.wrapT""")
  R("mt = bi === 8 || bi === 3 || bi === 2,","mt = bi === 8 || bi === 3 || bi === 2 || bi === 9, ml = bi === 9 ? .1 : .22,")
  o="mt ? Hm(p.x + sx, p.z + sz) + .14 : y, p.z + sz, p.x - sx, mt ? Hm(p.x - sx, p.z - sz) + .14 : y"; R(o,o.replace("+ .14","+ ml"))
  if os.environ.get('DET')=='12': R("for (const r of ROADS) { const pts = lineW(r.p); all.push({ r, pts }); strip(","for (const r of ROADS) { const pts = lineW(r.p); all.push({ r, pts }); if (r.c === 'gramoz' || r.c === 'gora' || r.c === 'sneg') strip(pts, r.w + .17, 9, .3, 2.4, true); strip(")
  open(p,'w').write(s)
# v14 (DET=13): gladke gorske ceste (gost trak, 5 oglišč v prerezu, vsako na pobočju), svetel rob asfalta, makadam RALLY, nekaj dreves ob cestah
if os.environ.get('DET') in ('13','14','15','16'):
  import re as _re
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o; s=s.replace(o,n)
  R("    const t = new T3.CanvasTexture(c); t.wrapT","""    { fill(8, '#6f6b64', 0, 32); x.globalAlpha = .18; fill(8, '#5f5b55', 11, 13); fill(8, '#5f5b55', 19, 21); x.globalAlpha = 1; fill(8, '#fff6de', 6, 9.4); fill(8, '#fff6de', 22.6, 26);   // (v14: asfalt s svetlim robom kot v načrtu)
      fill(2, '#cbbd9b', 0, 32); for (let i = 0; i < 160; i++) fill(2, i % 2 ? '#b3a684' : '#dcd0b2', 7 + hash(i, 5) * 17, 9 + hash(i, 5) * 17, hash(i, 11) * 62, hash(i, 11) * 62 + 1.6); x.globalAlpha = .3; fill(2, '#a89b7a', 10.5, 13); fill(2, '#a89b7a', 19, 21.5); x.globalAlpha = 1; fill(2, '#eee5cd', 6, 8); fill(2, '#eee5cd', 24, 26);   // (v14: makadam RALLY, svetel rob)
      fill(3, '#f4f6f8', 6, 8); fill(3, '#f4f6f8', 24, 26);
      for (const i of [8, 2, 3]) { x.clearRect(i * 32, 0, 6.6, 64); x.clearRect(i * 32 + 25.4, 0, 6.6, 64); x.globalAlpha = .4; fill(i, i === 3 ? '#f4f6f8' : '#f3ead4', 5.4, 6.6); fill(i, i === 3 ? '#f4f6f8' : '#f3ead4', 25.4, 26.6); x.globalAlpha = 1; } }   // (v14: mehak rob proti stopničkam)
    const t = new T3.CanvasTexture(c); t.wrapT""")
  # gost trak za gorske ceste: točke na ~.55, 5 oglišč čez cesto, vsako na višini mreže (+ dvig), brez stopnic
  R("    const lineW = (pp, st) =>","""    const strip5 = (pts, w, bi, lift, per) => {
      const o = rp.length / 3, N = 5; let len = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        for (let k = 0; k < N; k++) { const t = 1 - 2 * k / (N - 1), x = p.x + nx * w * t, z = p.z + nz * w * t; rp.push(x, Hm(x, z) + lift, z); ru.push((bi * 32 + 6 + 20 * k / (N - 1)) / 512, len / per); }
      }
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < N - 1; k++) { const a = o + i * N + k; ri.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
    };
    const lineW = (pp, st) =>""")
  R("for (const r of ROADS) { const pts = lineW(r.p); all.push({ r, pts }); strip(","for (const r of ROADS) { const mt5 = r.c === 'gramoz' || r.c === 'gora' || r.c === 'sneg', pts = lineW(r.p, mt5 ? .55 : 0); all.push({ r, pts }); if (mt5) { strip5(pts, r.w, BAND[r.c], .26, 2.4); continue; } strip(")
  R("polygonOffsetFactor: -2, polygonOffsetUnits: -4 })","polygonOffsetFactor: -4, polygonOffsetUnits: -60, transparent: true })")
  # nekaj dreves ob gorskih cestah (kot v načrtu), skupaj z ravnino še vedno malo
  i=s.index("round.count = n;")
  s=s[:i]+"""{ const rr = rng(77); for (const r of ROADS) { if (!(r.c === 'gramoz' || r.c === 'gora')) continue; const P = r.p;
      for (let j = 1; j < P.length; j += 3) { if (n >= NR || rr() > .7) continue; const A = P[j - 1], B = P[j], dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, sd = rr() < .5 ? 1 : -1, off = lerp(13, 20, rr());
        for (let c = 0; c < 1 + (rr() < .45 ? 1 : 0); c++) { const u = (A[0] + B[0]) / 2 - dy / l * off * sd + (rr() - .5) * 8 + c * 6, v = (A[1] + B[1]) / 2 + dx / l * off * sd + (rr() - .5) * 5;
          if (ROADS.some(q => segD(u, v, q.p) < 10) || PLACES.some(q => Math.abs(q.u - u) < 40 && Math.abs(q.v - v + -20) < 36)) continue;
          const w = toWorld(u, v), sc2 = lerp(1.1, 1.55, rr()); round.setMatrixAt(n, m4.compose(p3.set(w[0], Hm(w[0], w[2]) - .25, w[2]), q.identity(), sc.set(sc2, sc2 * 1.1, sc2)));
          { const k = rr(); round.setColorAt(n, tc(cl.setRGB(lerp(.12, .2, k), lerp(.23, .32, k), lerp(.1, .15, k)))); } n++; } } } }   // (v14: drevesa ob cestah)
    """+s[i:]
  open(p,'w').write(s)

# 17. 12. (v16): DET=15 = v15 + gorske ceste kot v načrtu (svetel asfalt, tanek rob, senca ob pobočju, več dreves ob cesti), gladke plaže
# (pesek z mehkim prehodom v travo in vodo, svetla plitvina, brez skal ob obali in čolnov), več podrobnosti v naravi (skala, trava, sneg)
if os.environ.get('DET') in ('15','16'):
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o; s=s.replace(o,n)
  # cesta: svetel asfalt, tanek temen rob, svetla robna črta; makadam svetlejši; pas 10 = senca ob pobočju (temna ob cesti, prosojna navzven)
  R("    const t = new T3.CanvasTexture(c); t.wrapT","""    { for (const i of [8, 2]) x.clearRect(i * 32, 0, 32, 64);
      fill(8, '#cfc7b4', 6.6, 25.4); x.globalAlpha = .22; fill(8, '#a9a293', 11, 13.5); fill(8, '#a9a293', 18.5, 21); x.globalAlpha = 1; fill(8, '#f6f1e4', 8, 9.1); fill(8, '#f6f1e4', 22.9, 24); fill(8, '#776e5f', 6.6, 7.5); fill(8, '#776e5f', 24.5, 25.4);
      fill(2, '#d8cbaa', 6.6, 25.4); for (let i = 0; i < 160; i++) fill(2, i % 2 ? '#c4b692' : '#e6dcc2', 8 + hash(i, 5) * 15, 10 + hash(i, 5) * 15, hash(i, 11) * 62, hash(i, 11) * 62 + 1.6); x.globalAlpha = .3; fill(2, '#b5a785', 10.5, 13); fill(2, '#b5a785', 19, 21.5); x.globalAlpha = 1; fill(2, '#7d7260', 6.6, 7.5); fill(2, '#7d7260', 24.5, 25.4);
      for (const i of [8, 2]) { x.globalAlpha = .45; fill(i, '#8a8070', 5.6, 6.6); fill(i, '#8a8070', 25.4, 26.4); x.globalAlpha = 1; }
      for (let k = 0; k < 20; k++) { x.globalAlpha = Math.pow(k / 19, 1.3) * .72; fill(10, '#2c3328', 6 + k, 7 + k); } x.globalAlpha = 1; }   // (v16)
    const t = new T3.CanvasTexture(c); t.wrapT""")
  R("    const lineW = (pp, st) =>","""    const shade5 = (pts, w, lift) => {   // (v16: senca na spodnji strani ceste, kot v načrtu; na ravnem je ni)
      const o = rp.length / 3; let len = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l;
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        const sg = clamp((Hm(p.x - nx * 2, p.z - nz * 2) - Hm(p.x + nx * 2, p.z + nz * 2)) * 8, -1, 1), e0 = w * .9, e1 = w + 1;
        for (const [d, uu] of (sg >= 0 ? [[e1, 6], [e0, 26]] : [[e0, 26], [e1, 6]])) { const x = p.x + nx * d * sg, z = p.z + nz * d * sg; rp.push(x, Hm(x, z) + lift, z); ru.push((320 + uu) / 512, len / 2.4); }
      }
      for (let i = 0; i < pts.length - 1; i++) { const a = o + i * 2; ri.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    };
    const lineW = (pp, st) =>""")
  R("if (mt5) { strip5(pts, r.w, BAND[r.c], .26, 2.4); continue; }","if (mt5) { if (r.c !== 'sneg') shade5(pts, r.w, .2); strip5(pts, r.w, BAND[r.c], .26, 2.4); continue; }")
  # več dreves ob gorskih cestah
  R("for (let j = 1; j < P.length; j += 3) { if (n >= NR || rr() > .7) continue;","for (let j = 1; j < P.length; j += 1) { if (n >= NR || rr() > .55) continue;")
  R("off = lerp(13, 20, rr());","off = lerp(12, 19, rr());")
  # plaža: gladek pesek, mehak prehod v travo in vodo, svetla plitvina, brez bele črte in skal
  i=s.index("        if (s > -24) {"); j=s.index("        const hz = step(270, 60, fv);")
  s=s[:i]+"""        if (s > -34) {   // (v16: gladka peščena plaža, mehak prehod v travo in vodo, svetla plitvina)
          const sn = vnoise(u * .011 + 3, v * .015 - 2), sd2 = s + (sn - .5) * 7, dn = vnoise(u * .09 + 1, v * .12) - .5;
          mix(.5 + .03 * n2, .52 + .03 * n2, .36, step(-34, -20, sd2) * .5);   // (suha trava ob pesku)
          mix(.8 + .05 * dn, .75 + .05 * dn, .6 + .04 * dn, step(-27, -12, sd2));   // (pesek)
          mix(.68, .63, .51, step(-7, -.5, s) * .55);   // (moker pesek ob vodi)
          if (s > -3) { const t = step(0, 150, s), q = Math.pow(t, .6), wv = (n3 - .5) * .02, pl = 1 - step(1, 24, s + (sn - .5) * 8); mix(lerp(.24, .08, q) + wv, lerp(.46, .19, q) + wv, lerp(.5, .28, q) + wv, step(-1, 1, s)); mix(.5, .7, .66, pl * step(-1.5, 1.5, s) * .8); mix(.06, .12, .19, step(60, 300, s) * .85); mix(.8, .84, .8, (1 - step(.3, 3.5, s)) * step(-1.5, .3, s) * .18); }
        }
"""+s[j:]
  R("mix(.36, .4, .34, 1 - step(1.04, 1.12, e));","mix(.76, .71, .57, (1 - step(1.03, 1.12, e)) * .85);")
  R("lerp(.45, .37, 1 - e), 1 - step(.98, 1.03, e)); }","lerp(.45, .37, 1 - e), 1 - step(.98, 1.03, e)); mix(.48, .66, .64, step(.88, 1, e) * (1 - step(.99, 1.03, e)) * .75); }")
  R("k < 150 && t < 9000","k < 0 && t < 9000"); R("k < 320 && t < 40000","k < 110 && t < 40000"); R("gq = lerp(.4, .5, rnd())","gq = lerp(.3, .37, rnd())")
  R("round.setColorAt(n, tc(cl.setRGB(lerp(.12, .2, k), lerp(.23, .32, k), lerp(.1, .15, k)))); } n++; } } } }","round.setColorAt(n, tc(cl.setRGB(lerp(.09, .15, k), lerp(.18, .26, k), lerp(.1, .14, k)))); } n++; } } } }"); R("k < 7 && t < 3000","k < 0 && t < 3000")
  # skala in trava v gorah: mehka zrnatost, plošče, razpoke, melišča, šopi trave; sneg z mehkimi robovi
  i=s.index("{ const b1 = vnoise(wx * 1.4, wz * 1.7)"); j=s.index("}",s.index("mix(.36, .4, .3, c.al * step(.75, .88, b2) * .35);",i))+1
  s=s[:i]+"""{ const b1 = vnoise(wx * .55, wz * .7), b2 = vnoise(wx * .32 + 5, wz * .42 - 3), b3 = vnoise(wx * 1.1 + 1, wz * 1.3), b4 = vnoise(wx * .14 + 3, h * .35 - 1);
            const rt = 1 + (b3 - .5) * .14 + (b1 - .5) * .16; r *= lerp(1, rt, c.ra); g *= lerp(1, rt, c.ra); b *= lerp(1, rt, c.ra);
            mix(.6, .59, .56, c.ra * step(.6, .86, b1) * .32); mix(.29, .3, .33, c.ra * step(.68, .9, b2) * .4); mix(.56, .54, .49, c.ra * step(.55, .82, b4) * step(.12, .4, sl) * .3);   // (plošče, razpoke, melišča)
            const gt2 = .9 + (vnoise(wx * 1.2 + 7, wz * 1.4) * .6 + b3 * .4) * .2; r *= lerp(1, gt2, c.al); g *= lerp(1, gt2, c.al); b *= lerp(1, gt2, c.al);
            mix(.33, .41, .26, c.al * step(.58, .82, b2) * .32); mix(.55, .54, .44, c.al * step(.62, .85, b1) * .22); }   // (v16: šopi trave, suhe zaplate)"""+s[j:]
  R("step(.55, .7, c.sa * .45 + pn * .55","step(.5, .76, c.sa * .45 + pn * .55")
  R("step(.72, .8, vnoise(wx * .09 + 13, wz * .12 - 6) * .7 + n2 * .3)","step(.66, .86, vnoise(wx * .09 + 13, wz * .12 - 6) * .7 + vnoise(wx * .3 + 2, wz * .38) * .3)")
  open(p,'w').write(s)
# 17. 12. (v17): elementi po starem načrtu (oblika, barve, velikost), brez dodatkov ob njih; močnejša senca ob cesti; gladkejša skala
if os.environ.get('DET')=='16':
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o; s=s.replace(o,n)
  R("      if (dio) { const used = [];","      if (dio && 0) { const used = [];")   # (v17: brez parkirišč, zastav, tribun in hiš ob elementih: v načrtu jih ni)
  R("e0 = w * .9, e1 = w + 1;","e0 = w * .85, e1 = w + 2.6;")
  R("x.globalAlpha = Math.pow(k / 19, 1.3) * .72; fill(10, '#2c3328'","x.globalAlpha = Math.pow(k / 19, .9) * .9; fill(10, '#1d241b'")
  R("const rt = 1 + (b3 - .5) * .14 + (b1 - .5) * .16;","const rt = 1 + (b1 - .5) * .12 + (b4 - .5) * .08;")
  R("mix(.29, .3, .33, c.ra * step(.68, .9, b2) * .4);","mix(.34, .35, .37, c.ra * step(.7, .92, b2) * .25);")
  R("const gt2 = .9 + (vnoise(wx * 1.2 + 7, wz * 1.4) * .6 + b3 * .4) * .2;","const gt2 = .94 + (vnoise(wx * .5 + 7, wz * .6) * .7 + b1 * .3) * .12;")
  open(p,'w').write(s)
  p='js/kariera-atlas-elementi.js';s=open(p).read()
  RR="[.74, .25, .17]"
  R("K.gb(0, 6.2, -2, 14.4, 11, 4.6, ROOF, 0, [.5, .33, .22]);","K.gb(0, 6.2, -2, 14.4, 11, 4.6, "+RR+", 0, [.5, .33, .22]);")
  R("K.bx(0, 8.4, -4, 2.4, 1.2, 1.6, ROOF);","K.bx(0, 8.4, -4, 2.4, 1.2, 1.6, "+RR+");")
  R("K.gb(-6, 6.6, -2, 14.4, 11, 4.4, ROOF, 0, LOG);","K.gb(-6, 6.6, -2, 14.4, 11, 4.4, "+RR+", 0, LOG);")
  R("rally: { w: 26, d: 20, az: 25, s: .38,","rally: { w: 26, d: 20, az: 25, s: .52,")
  R("openroads: { w: 34, d: 22, az: 20, s: .38,","openroads: { w: 34, d: 22, az: 20, s: .5,")
  R("police: { w: 46, d: 36,","police: { s: .4, w: 46, d: 36,")
  R("dealer: { w: 46, d: 30,","dealer: { s: .4, w: 46, d: 30,")
  R("school: { w: 52, d: 38,","school: { s: .4, w: 52, d: 38,")
  R("garage: { w: 42, d: 32, az: 45, s: .36,","garage: { w: 42, d: 32, az: 45, s: .44,")
  R("raceweek: { w: 60, d: 38, az: 43, dx: 6.5, s: .36,","raceweek: { w: 60, d: 38, az: 43, dx: 6.5, s: .44,")
  # RACE OF THE WEEK: rožnat lok na čelu bele hale, kot v načrtu
  R("K.bx(-19, 0, 2.1, 7, 4.8, .2, [.3, .32, .38]);","K.bx(-19, 0, 2.1, 7, 4.8, .2, [.3, .32, .38]); for (let i = 0; i <= 14; i++) { const a = i / 14 * PI; K.bx(-19 + Math.cos(a) * 7.7, Math.sin(a) * 7.7 - .4, 2.25, 1.1, 1.1, .35, MAG); }")
  # STREET RACE: okrogla bela ploščad z modrim vodnjakom, svetilke in drevesa ob cesti (kot v načrtu)
  i=s.index("    street: { w: 30, d: 14, az: 20, dz: -1.2, f(K, v) {"); j=s.index("    } },",i)+len("    } },")
  s=s[:i]+"""    street: { w: 30, d: 22, az: 20, dz: -1.2, s: .62, f(K, v) {   // (v17: the plan's round white plaza with a blue fountain, the lamps round it, the trees)
      K.cy(0, 0, 0, 10, .25, LPAVE, 24); K.ring(0, .26, 0, 9.4, 10, 24, () => WH);
      K.cy(0, 0, 0, 5.4, .7, WH, 20); K.disc(0, .72, 0, 4.9, [.3, .62, .9], 20); K.ring(0, .74, 0, 2.6, 3, 16, () => [.55, .8, .95]);
      K.lathe(0, .7, 0, [[1, 0], [.4, .6], [.3, 1.8], [1.2, 2.1], [0, 2.3]], 10, WH); K.disc(0, 2.35, 0, .9, [.45, .72, .95], 10);
      if (v !== 3) for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2 + .2; K.lamp(Math.cos(a) * 8.4, Math.sin(a) * 8.4, 4.2); }
      for (const [x, z, k] of [[-13, -6, 1], [-12, 6, .9], [13, -5, 1], [12, 7, .9], [0, -11, .8]]) K.tr(x, z, k);
    } },"""+s[j:]
  # TRUCK DEPOT: na zemljevidu (ne samo v bližnjem pogledu): dolga hala s svetlo dvokapno streho in vrati, pisarna, vrsta tovornjakov, dvigalo
  R("    truck: { w: 66, d: 44, nw: 68, nd: 36, az: -3, pitch: 38, s: .4, near: 1, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f: (K) => truckNear(K) },",
    """    truck: { w: 66, d: 44, nw: 68, nd: 36, az: -3, pitch: 38, s: .4, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {
      if (v === 1) return truckNear(K);
      K.ar(0, 4, 64, 34, LPAVE); K.ar(-4, 11, 50, 12, ASPH, .05); K.ar(22, 13, 16, 10, PAVE, .06); K.ar(0, -17, 64, 8, LAWN, .04);
      K.bx(-6, 0, -8, 42, 6, 16, OFF, STEEL); K.gb(-6, 6, -8, 43.4, 17.4, 5.5, [.84, .85, .87], 0, OFF); K.bx(-6, 5.2, .02, 42, .6, .12, [.92, .6, .2]);
      for (let i = 0; i < 5; i++) K.bx(-22 + i * 8, .1, .05, 5.6, 4.6, .12, [.4, .42, .47]);
      K.bx(22, 0, -6, 12, 6.4, 11, WH, STEEL); K.bx(22, 1.6, -.45, 11, 1.2, .1, GLS); K.bx(22, 4, -.45, 11, 1.2, .1, GLS); K.bx(22, 6.4, -6, 12.4, .5, 11.4, STEEL);
      const TC = [[.85, .3, .26], [.3, .5, .85], [.92, .74, .2], [.93, .93, .93], [.2, .62, .52]];
      for (let i = 0; i < 5; i++) K.truck(-22 + i * 8, 9, -PI / 2, TC[i], 10);
      if (v !== 3) { for (let i = 0; i < 4; i++) K.car(17 + i * 3.4, 13, PI / 2, CAR[i], 3.8); K.bx(-30, 0, 18, 3, 2.6, 3, WH, STEEL); K.bx(-27, 1, 18, 5, .2, .2, RED);
        K.bx(4, 0, 15, 1.6, 1.4, 1.2, YEL); K.bx(4.6, 0, 15, .2, 3.6, .2, DSTEEL); K.lamp(-28, 4, 6); K.lamp(12, 4, 6); }
      K.tr(-30, -16, 1); K.tr(30, -16, .9); K.pn(29, 18, .8);
    } },""")
  open(p,'w').write(s)
if os.environ.get('DET')=='16':   # (v17b: uporabnik »Odstrani oba«: ribnik ob GARAGE in zelena kupola levo od RACE OF THE WEEK; na njunem mestu travnik)
  p='js/kariera-atlas-svet.js';s=open(p).read()
  for o in ["    { const p = W3(1230, 765); domes.push(", "    { const p = W3(652, 744); boxes.push("]:
    assert s.count(o)==1,o; s=s.replace(o, o.replace("{ const p", "if (0) { const p"))
  open(p,'w').write(s)
# 17. 12. (v18): SCHOOL pod STREET RACE (stavba + poligon z zanko), na starem mestu travnik
if os.environ.get('DET')=='16':
  p='js/kariera-atlas-svet.js';s=open(p).read()
  SC={'Cl':(720,705,720,790,.4,.75),'Cp':(840,668,840,722,.3,.5)}.get(ARG)
  if SC:
    su,sv,lu,lv,fu,fv=SC
    s,n=re.subn(r"\{ id: 'school', u: \d+, v: \d+",lambda m:"{ id: 'school', u: %d, v: %d"%(su,sv),s);assert n==1
    L0=[[1065, 600], [1090, 578], [1200, 566], [1380, 570], [1495, 578], [1525, 600], [1500, 624], [1400, 620], [1310, 612], [1262, 632], [1150, 642], [1085, 628]]
    a=s.index('const LOOP = ');b=s.index(';',a)
    s=s[:a]+'const LOOP = '+str([[round(lu+(u-1295)*fu),round(lv+(v-604)*fv)] for u,v in L0])+s[b:]
    if ARG=='Cp':
      for i,(u,v) in {'raceweek':(810,872),'truck':(840,1022),'dealer':(1100,962)}.items():
        s,n=re.subn(r"\{ id: '"+i+r"', u: \d+, v: \d+",lambda m:"{ id: '%s', u: %d, v: %d"%(i,u,v),s);assert n==1,i
    s=s.replace("[650, 650, 70, 30], ","[600, 640, 40, 14], ")
  open(p,'w').write(s)
# 17. 12. (v18): elementi bolj kot na starem načrtu (tovornjaki s prikolicami, steklen salon z avti spredaj, balkon na koči, heliodrom, drevesa)
if os.environ.get('DET')=='16':
  p='js/kariera-atlas-elementi.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o; s=s.replace(o,n)
  # TRUCK DEPOT: dve vrsti dolgih tovornjakov s prikolicami bočno, sleme hale, prikolice ob robu
  R("for (let i = 0; i < 5; i++) K.truck(-22 + i * 8, 9, -PI / 2, TC[i], 10);",
    "K.ar(-6, 9.6, 48, 13, DASPH, .06); for (let i = 0; i < 6; i++) { const x = -18 + (i % 2) * 22, z = 5 + Math.floor(i / 2) * 4.2; K.truck(x, z, 0, TC[(i + 1) % 5], 15); K.bx(x - 1.3, 3.26, z, 12.2, .06, 1.2, TC[(i + 1) % 5]); }"
    " K.bx(-6, 11.2, -8, 40, .5, 1.4, STEEL); for (let i = 0; i < 6; i++) K.bx(-24 + i * 7.2, 8.6, -4.2, 4, .15, 3, LGLS);"
    " for (let i = 0; i < 3; i++) { K.bx(-28 + i * 3.2, .9, -17, 2.4, 2.6, 11, WH, [.88, .89, .9]); K.bx(-28 + i * 3.2, 0, -12.5, .3, .9, .3, DSTEEL); }")
  R("K.tr(-30, -16, 1); K.tr(30, -16, .9); K.pn(29, 18, .8);",
    "K.tr(-30, 20, 1); K.tr(30, -16, .9); K.pn(29, 18, .8); K.tr(10, -19, .9); K.tr(16, -19, 1); K.fence(-32, 19.5, 32, 19.5, 1.2, WH);")
  # DEALER: plitvejši steklen salon z belo streho in svetlobnim trakom, vrteči podstavki z avti spredaj
  R("K.bx(-2, 0, -7, 36, 7, 14, LGLS, LPAVE); K.bx(-2, 7, -7, 36.4, 1.2, 14.4, WH, LPAVE); K.bx(-2, 6.2, -7, 36.5, 1, 14.5, TEAL, LPAVE);",
    "K.bx(-2, 0, -9, 36, 7, 10, LGLS, WH); K.bx(-2, 7, -9, 36.4, 1.2, 10.4, WH, WH); K.bx(-2, 6.2, -9, 36.5, 1, 10.5, TEAL, WH); K.ar(-2, -9, 30, 3, LGLS, 8.25, 0);"
    " for (let i = 0; i < 4; i++) K.car(-16 + i * 7, -8, PI / 2, CAR[(i + 1) % 5], 4); ")
  R("for (let i = 0; i < 9; i++) K.bx(-19.5 + i * 4.4, 0, -.05, .2, 6.2, .2, WH);","for (let i = 0; i < 9; i++) K.bx(-19.5 + i * 4.4, 0, -4.05, .2, 6.2, .2, WH);")
  R("K.disc(-12 + i * 10, .3, -5, 2.4, WH, 12); K.car(-12 + i * 10, -5, .3, CAR[[0, 2, 1][i]]); K.cy(-12 + i * 10, 8.2, -7, 1.3, .3, WH, 10);",
    "K.disc(-12 + i * 10, .3, 1.4, 2.6, WH, 12); K.ring(-12 + i * 10, .32, 1.4, 2.6, 2.9, 12, () => TEAL); K.car(-12 + i * 10, 1.4, .5, CAR[[0, 2, 1][i]]);")
  # OPEN ROADS: lesen balkon s cvetjem in polkna, drva
  R("for (const x of [-10, -7, -4, -1.5]) K.bx(x, 4.2, 2.75, 1.1, 1.2, .1, GLS);",
    "for (const x of [-10, -7, -4, -1.5]) { K.bx(x, 4.2, 2.75, 1.1, 1.2, .1, GLS); K.bx(x - .8, 4.2, 2.75, .45, 1.2, .1, [.3, .5, .3]); K.bx(x + .8, 4.2, 2.75, .45, 1.2, .1, [.3, .5, .3]); K.bx(x, 3.95, 3.7, 1.3, .3, .3, [.86, .36, .5]); }"
    " K.bx(-6, 6.3, 3.4, 12.6, .22, 1.4, WOOD); K.bx(-6, 6.52, 4.05, 12.6, .9, .1, WOOD); for (const x of [-9, -6, -3]) K.bx(x, 7.4, 2.75, 1.1, 1, .1, GLS); K.bx(-13.4, 0, -2, 1, 1.6, 6, LOG);")
  # POLICE: heliodrom na strehi, drevored
  R("K.fence(-23, 18, 23, 18); K.fence(23, 18, 23, -18); K.tr(-21, -12, 1.1);",
    "K.cy(-8, 11.5, -6, 3, .1, [.45, .47, .5], 16); K.ring(-8, 11.62, -6, 2.4, 2.8, 16, () => YEL); K.bx(-8, 11.62, -6, .4, .05, 2.4, WH); K.bx(-8.9, 11.62, -6, .4, .05, 2.4, WH); K.bx(-7.1, 11.62, -6, .4, .05, 2.4, WH);"
    " for (let i = 0; i < 4; i++) K.tr(-22 + i * 4, 21, .8); K.fence(-23, 18, 23, 18); K.fence(23, 18, 23, -18); K.tr(-21, -12, 1.1);")
  # GARAGE: avto na dvigalu v delavnici, parkirišče s črtami
  R("K.ar(12, 2, 7, 5, WOOD, .1);",
    "K.ar(12, 2, 7, 5, WOOD, .1); K.bx(-9, 0, -7.6, .3, 1.6, 2, [.9, .7, .2]); K.car(-9, -7.6, 0, SBLUE, 3.6); for (let i = 0; i < 4; i++) K.ar(-15 + i * 3, 4, .12, 4, WH, .08); K.car(-10.5, 4.2, PI / 2, PINK, 3.6);")
  # SCHOOL: drevesa ob stavbi, stožci
  R("K.fence(-26, 19, 26, 19); K.fence(-26, 19, -26, -19); K.tr(-6, -18, 1.2);",
    "for (let i = 0; i < 4; i++) K.tr(4 + i * 5, -15, .8); K.fence(-26, 19, 26, 19); K.fence(-26, 19, -26, -19); K.tr(-6, -18, 1.2);")
  open(p,'w').write(s)
# 17. 12. (v19): še podrobneje po starem načrtu: CIRCUIT (nižje tribune z modrimi sedeži in prehodi, streha, luči; okna s svetlobo), RACE OF THE WEEK
# (rebra hale, avti v vratih, okrogel start/cilj z zastavicami, roza pas na stolpu), TRUCK DEPOT na novo (hala s štirikapno streho, vrata, pisarna, kabine + prikolice)
if os.environ.get('DET')=='16':
  p='js/kariera-atlas-elementi.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o; s=s.replace(o,n)
  # CIRCUIT
  R("K.stand(-33, -1.2, 22, 7, BLUE, SBLUE, BLUE); K.stand(35, -1.2, 22, 7, BLUE, SBLUE, BLUE);",
    "for (const sx of [-31, 33]) { K.stand(sx, -1.2, 18, 5, BLUE, SBLUE, TEAL); for (let i = 0; i < 5; i++) for (const k of [-6, -2, 2, 6]) K.bx(sx + k, (i + 1) * .75, -1.2 - (i + .5) * 1.3, .45, .04, 1.3, WH); }")
  R("K.bx(2, 3.4, -9.4, 42.2, 2.2, 5.2, GLS, WH);",
    "K.bx(2, 3.4, -9.4, 42.2, 2.2, 5.2, GLS, WH); for (let i = 0; i < 7; i++) K.bx(-14 + i * 5.3, 3.9, -6.76, 2.2, .9, .06, [.98, .72, .32]);")
  R("K.bx(2, 13.15, -9.8, 6.4, 2.2, 5, GLS);","K.bx(2, 13.15, -9.8, 6.4, 2.2, 5, GLS); K.bx(2, 9, -7.56, 3, 2.4, .06, GLS);")
  # RACE OF THE WEEK
  R("K.bx(-19, 0, 2.1, 7, 4.8, .2, [.3, .32, .38]);",
    "K.bx(-19, 0, 2.1, 7, 4.8, .2, [.5, .52, .58]); for (const z of [-12, -7, -2]) for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; K.bx(-19 + Math.cos(a) * 7.6, Math.sin(a) * 7.6 - .3, z, .9, .9, .35, [.8, .82, .87]); }"
    " for (let i = 0; i < 3; i++) K.car(-21.4 + i * 2.4, 3.4, PI / 2, [PINK, TEAL, YEL][i], 3.4);")
  R("for (const s of [-1, 1]) K.bx(1 + s * 4, 0, 2, 1.2, 6.5, 1.2, MAG); K.bx(1, 6.5, 2, 9.2, 1.4, 1.4, MAG, WH);",
    "for (const s of [-1, 1]) K.cy(1 + s * 4, 0, 2, .7, 5, MAG, 8); for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; K.bx(1 + Math.cos(a) * 4, 5 + Math.sin(a) * 1.8, 2, 1, 1, 1, MAG); }"
    " for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) K.bx(-2.15 + i * .7, 4.2 + j * .5, 2.55, .7, .5, .06, (i + j) % 2 ? WH : [.14, .14, .16]);")
  R("K.cy(25, 11, -6, 3, 2.2, LGLS, 8, WH);","K.cy(25, 11, -6, 3, 2.2, LGLS, 8, WH); K.cy(25, 9.6, -6, 2.25, 1, MAG, 8);")
  R("K.bx(-4, 0, -9, 7, 2.6, 4, PINK, WH);","K.bx(-4, 0, -9, 7, 2.6, 4, WH, PINK); K.bx(-4, 2.2, -6.95, 7, .4, .1, MAG);")
  # TRUCK DEPOT (na novo)
  a=s.index("    truck: { w: 66, d: 44, nw: 68"); b=s.index("\n    } },",a)+len("\n    } },")
  s=s[:a]+"""    truck: { w: 66, d: 44, nw: 68, nd: 36, az: -3, pitch: 38, s: .4, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {   // (v19: the plan's long grey hall, its doors, the office, two rows of lorries side on)
      if (v === 1) return truckNear(K);
      const DG = [.34, .35, .39], RF = [.8, .81, .84];
      K.ar(0, 4, 64, 34, [.5, .51, .54]); K.ar(-6, 9, 52, 14, DASPH, .05); K.ar(0, -17, 64, 8, LAWN, .04); K.stripes(-6, 16.4, 50, .25, 12, WH, true);
      K.bx(-8, 0, -8, 44, 6.4, 15, OFF, RF); K.hp(-8, 6.4, -8, 45.4, 16.4, 3, RF); K.bx(-8, 6.2, -.45, 45.4, .25, .3, [.6, .62, .66]);
      for (let i = 0; i < 6; i++) { const x = -26.5 + i * 7.4; K.bx(x, .05, .02, 5, 4.4, .12, DG); K.bx(x, 4.7, .06, 1.2, .3, .1, WH); }
      for (let i = 0; i < 7; i++) K.bx(-30.2 + i * 7.4, 0, .1, 1.2, 6.4, .3, [.76, .77, .8]);
      K.bx(20.5, 0, -5, 11, 7.2, 12, [.86, .87, .89], [.4, .43, .5]); for (const y of [1.4, 4.4]) { K.bx(20.5, y, 1.04, 10, 1.4, .1, GLS); K.bx(26.04, y, -5, .1, 1.4, 10, GLS); }
      K.bx(20.5, 7.2, -5, 11.4, .4, 12.4, [.62, .64, .68]);
      function trk(x, z, col, L, kind) { K.keep(() => {
        K.bx(x, .3, z, L, .5, 2.2, [.36, .37, .41]);
        if (kind === 1) { K.bx(x - 1.7, .8, z, L - 3.8, .6, 2.1, col); K.vault(x - 1.7, 1.4, z, L - 3.8, 1.1, col, 8, col); }
        else if (kind === 2) { K.bx(x - 1.7, .8, z, L - 4, 1.9, 2.4, col, [.6, .5, .3]); }
        else { K.bx(x - 1.6, .8, z, L - 3.6, 3, 2.5, WH, [.9, .9, .92]); K.bx(x - 1.6, 1.3, z + 1.27, L - 3.8, .55, .05, col); }
        K.bx(x + L / 2 - 1.2, .5, z, 2.4, 3, 2.5, col, col); K.bx(x + L / 2 + .02, 2, z, .1, 1, 2.2, GLS); K.bx(x + L / 2 - 1.1, 2.1, z + 1.27, 1.2, .8, .05, GLS);
        for (const w of [L / 2 - 1.4, -L / 2 + 1.2, -L / 2 + 2.4]) K.bx(x + w, 0, z + 1.12, .9, .9, .25, [.22, .22, .25]);
      }); }
      const C1 = [[.86, .28, .24], [.2, .6, .52], [.3, .52, .86], [.93, .66, .18], [.93, .93, .93], [.85, .4, .62]];
      trk(-22, 5.6, C1[1], 12, 1); trk(-8, 5.6, C1[3], 11, 2); trk(6, 5.6, C1[4], 12, 0);
      trk(-24, 11.6, C1[0], 13, 1); trk(-9, 11.6, C1[2], 12, 0); trk(5, 11.6, C1[5], 12, 0);
      if (v !== 3) { K.ar(24, 8, 12, 8, ASPH, .06); for (let i = 0; i < 4; i++) K.ar(19.6 + i * 3, 8, .15, 6, WH, .08); for (let i = 0; i < 3; i++) K.car(21 + i * 3, 8, PI / 2, CAR[(i + 1) % 5], 3.8);
        K.bx(21, 0, 15.5, 8, 3, 4.4, WH, [.84, .85, .87]); K.bx(21, 1.2, 17.75, 6, 1, .08, GLS); K.bx(14, 1, 17, 5, .2, .2, RED); K.bx(11.6, 0, 17, .3, 1.2, .3, DSTEEL);
        K.bx(16, 0, 3, 2.6, 1.2, 1.4, YEL); K.bx(17.2, 0, 3, .2, 3.2, .2, DSTEEL); K.lamp(-30, 3, 6); K.lamp(10, 3, 6); }
      K.fence(-32, 19.5, 8, 19.5, 1.2, WH); K.tr(-30, 21, 1); K.tr(30, -16, .9); K.pn(29, 21, .8); K.tr(10, -19, .9); K.tr(16, -19, 1); K.tr(-20, -19, .9);
    } },"""+s[b:]
  # STREET RACE: klopi in cvetlične grede ob ploščadi, več dreves
  R("for (const [x, z, k] of [[-13, -6, 1], [-12, 6, .9], [13, -5, 1], [12, 7, .9], [0, -11, .8]]) K.tr(x, z, k);",
    "for (const [x, z, k] of [[-13, -6, 1], [-12, 6, .9], [13, -5, 1], [12, 7, .9], [0, -11, .8], [-6, -12, .8], [7, -11, .9], [-15, 0, .8], [15, 1, .8]]) K.tr(x, z, k);"
    " for (let i = 0; i < 4; i++) { const a = i / 4 * PI * 2 + .6; K.bx(Math.cos(a) * 7, 0, Math.sin(a) * 7, 2, .5, .6, WOOD, null, -a); K.cy(Math.cos(a + .4) * 7.2, 0, Math.sin(a + .4) * 7.2, .9, .5, [.86, .4, .55], 8); }")
  open(p,'w').write(s)
# 17. 12. (v20): zanka (dirkališče) k CIRCUIT pred tribune in bokse; SCHOOL brez zanke, kot na starem načrtu;
# STREET RACE brez elementa (travnik), kapsula nad glavno cesto ob mostu čez reko
if os.environ.get('DET')=='16':
  p='js/kariera-atlas-svet.js';s=open(p).read()
  CI={'Cl':(398,420,449,.62,.38,(880,499)),'Cp':(345,780,402,.33,.5,(905,500))}.get(ARG)
  if CI:
    cv,lu,lv,fu,fv,st=CI
    s,n=re.subn(r"\{ id: 'circuit', u: (\d+), v: \d+",lambda m:"{ id: 'circuit', u: %s, v: %d"%(m.group(1),cv),s);assert n==1
    s,n=re.subn(r"\{ id: 'street', u: \d+, v: \d+",lambda m:"{ id: 'street', u: %d, v: %d"%st,s);assert n==1
    L0=[[1065, 600], [1090, 578], [1200, 566], [1380, 570], [1495, 578], [1525, 600], [1500, 624], [1400, 620], [1310, 612], [1262, 632], [1150, 642], [1085, 628]]
    a=s.index('const LOOP = ');b=s.index(';',a)
    s=s[:a]+'const LOOP = '+str([[round(lu+(u-1295)*fu),round(lv+(v-566)*fv)] for u,v in L0])+s[b:]
    if ARG=='Cl':   # (the lake under the circuit's slab since v18: off, the track in front of the stands in its place; the dam with it)
      o='const LAKE = { u: 425, v: 455, ru: 122, rv: 26 };';assert s.count(o)==1;s=s.replace(o,'const LAKE = { u: 425, v: 455, ru: .5, rv: .5 };')
      a=s.index('    { const a = flat(578, 428)');b=s.index('\n',a)+1;s=s[:a]+s[b:]
    o='boxes.push([x, Hm(x, z) + .3, z, 1.25';assert s.count(o)==1   # (the kerbs at the track's own level: over a dip the strip stays level, the kerbs with it)
    s=s.replace(o,'boxes.push([x, Math.max(Hm(x, z), Hm(b.x, b.z), Hm(b.x + nx * 1.45, b.z + nz * 1.45), Hm(b.x - nx * 1.45, b.z - nz * 1.45)) + .34, z, 1.25')
  open(p,'w').write(s)
  p='js/kariera-atlas-elementi.js';s=open(p).read()
  def R(o,n):
    global s
    assert s.count(o)==1,o; s=s.replace(o,n)
  R("street: { w: 30, d: 22, az: 20, dz: -1.2, s: .62, f(K, v) {","street: { w: 30, d: 22, az: 20, dz: -1.2, s: .62, f(K, v) { if (v !== 1) return;")
  a=s.index("      if (v === 1) return schoolNear(K);"); a=s.index("\n",a)+1; b=s.index("    } },",a)
  s=s[:a]+"""      // (v20: the plan's school: the white building with the purple roof and the tower by it, the car park in front, the practice pads with marks and cones on the left, the practice circle on the lawn on the right, the trees behind)
      K.ar(0, 0, 50, 34, LAWN); K.ar(-2, -2, 46, 10, ASPH, .04); K.ar(-12, 9, 22, 13, ASPH, .04); K.ar(11, 9, 22, 13, DLAWN, .05);
      K.bx(8, 0, -11, 22, 4.6, 8, WH); K.bx(8, 1.5, -6.96, 20, 1.4, .1, GLS); K.bx(8, 3.3, -6.96, 20, .9, .1, LGLS); K.hp(8, 4.6, -11, 23.4, 9.4, 2.6, PURP); for (let i = 0; i < 4; i++) K.ar(10 + i * 2.6, -12, 2.2, 2.6, PANEL, 6.2, 0);
      K.bx(8, 0, -6.4, 4, 3, 1.2, PURP); K.bx(8, 0, -5.7, 2.4, 2.4, .1, GLS);
      K.bx(-6, 0, -11, 4.4, 9, 4.4, [.88, .88, .9]); for (let i = 0; i < 4; i++) K.bx(-6, 1.6 + i * 1.9, -8.76, 3, .8, .1, GLS); K.bx(-6, 9, -11, 5.4, 1.6, 5.4, GLS, WH); K.cy(-6, 10.6, -11, 3.4, .5, PURP, 12);
      K.stripes(-2, -2.5, 40, 3.6, 14, WH, true);
      if (v !== 3) for (let i = 0; i < 9; i++) K.car(-20 + i * 4.4 + (i > 4 ? 4 : 0), -2.5, PI / 2, [CAR[0], WH, SBLUE, CAR[2], CAR[3], WH, CAR[1], YEL, SBLUE][i], 3.6);
      K.ar(-12, 5.8, 20, 4.2, LPAVE, .08); for (let i = 0; i < 7; i++) K.ar(-21 + i * 3, 5.8, .25, 3.6, WH, .1); K.ar(-12, 11.6, 20, 4.6, [.8, .8, .84], .08); K.ar(-12, 11.6, 18, .25, PURP, .1);
      for (let i = 0; i < 12; i++) K.lathe(-21 + i * 1.6, .1, 9 + (i % 2) * .5, [[.25, 0], [0, .7]], 4, [.95, .5, .2]);
      if (v !== 3) { K.car(-15, 11.6, PI / 2, PURP, 3.6); K.car(-6, 5.8, PI / 2, SBLUE, 3.6); }
      K.cy(11, 0, 9, 6, .1, DASPH, 24); K.ring(11, .14, 9, 5.6, 6.2, 24, (i) => i % 2 ? PURP : WH); K.ring(11, .14, 9, 2.6, 3, 16, (i) => i % 2 ? WH : PURP); for (let i = 0; i < 8; i++) { const a2 = i / 8 * PI * 2; K.lathe(11 + Math.cos(a2) * 4.3, .1, 9 + Math.sin(a2) * 4.3, [[.25, 0], [0, .7]], 4, [.95, .5, .2]); }
      if (v !== 3) { K.car(11, 4.6, PI / 2, WH, 3.4); K.lamp(-1, 2); K.lamp(-1, 14); }
      K.hedge(-25, 16.5, 25, 16.5); for (let i = 0; i < 9; i++) K.tr(-22 + i * 5.4, -17 - (i % 2), .9 + (i % 3) * .1); K.tr(23, -4, 1); K.tr(23, 6, .9); K.tr(-24, 2, .9);
"""+s[b:]
  open(p,'w').write(s)
# 17. 12. (v21): ceste vkopane v naravo: gostejša mreža terena, teren pod cesto poravnan (usek, nasip), cesta rahlo
# poglobljena, ob robu bankina in brežina (pas 11), ki preide v travo; v ostrih ovinkih notranji rob omejen
if os.environ.get('DET')=='16' and os.environ.get('V20')!='1':
  p='js/kariera-atlas-svet.js';s=open(p).read()
  def R(o,n,c=1):
    global s
    assert s.count(o)==c,(s.count(o),o); s=s.replace(o,n)
  R("const MNU = 168, VS = []; for (let v = V0; v < 60; v += 32) VS.push(v); for (let v = 60; v < 500; v += 8) VS.push(v);",
    "const MNU = 1008, VS = []; for (let v = V0; v < 60; v += 32) VS.push(v); for (let v = 60; v < 500; v += 2) VS.push(v);")
  R("v < 500 ? 15 + Math.floor((v - 60) / 8) : 70 + Math.floor((v - 500) / 50)","v < 500 ? 15 + Math.floor((v - 60) / 2) : 235 + Math.floor((v - 500) / 50)")
  R("""    const idx = [];
    for (let j = 0; j < NV; j++)""","""    {   // (v21: the roads cut into the land: the bed level across, the ground under it a touch lower, the cut and the fill to it)
      const KT = +(window.__KT ?? .45), SG = [], CS = 3, GR = new Map(), key = (a, b) => a * 4096 + b, lw0 = (pp, st) => smooth(pp.map(([u, v]) => W3(u, v)), st || 1.4);
      const bed = (pts, w, sh, sm) => { const n = pts.length, y0 = pts.map(p => H(p.x, p.z)), yb = y0.map((_, i) => { let a = 0, c = 0; for (let k = -sm; k <= sm; k++) { a += y0[clamp(i + k, 0, n - 1)]; c++; } return a / c; });
        for (let i = 0; i < n - 1; i++) { const sgm = [pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z, yb[i], yb[i + 1], w + sh], R8 = w + sh + 7;
          for (let gx = Math.floor((Math.min(sgm[0], sgm[2]) - R8) / CS); gx <= Math.floor((Math.max(sgm[0], sgm[2]) + R8) / CS); gx++) for (let gz = Math.floor((Math.min(sgm[1], sgm[3]) - R8) / CS); gz <= Math.floor((Math.max(sgm[1], sgm[3]) + R8) / CS); gz++) { const kk = key(gx, gz); let c = GR.get(kk); if (!c) GR.set(kk, c = []); c.push(SG.length); }
          SG.push(sgm); } };
      for (const r of ROADS) { const mt = r.c === 'gramoz' || r.c === 'gora' || r.c === 'sneg'; bed(lw0(r.p, mt ? .55 : 0), r.w, mt ? .42 : .34, mt ? 5 : 2); }
      bed(smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2), 1.45, .4, 3); bed(lw0(RAIL), .5, .3, 2);
      for (let k = 0; k < nv; k++) {
        const x = pos[k * 3], z = pos[k * 3 + 2], c = GR.get(key(Math.floor(x / CS), Math.floor(z / CS))); if (!c) continue;
        let bd = 1e9, by = 0, bw = 0;
        for (const si of c) { const q = SG[si], dx = q[2] - q[0], dz = q[3] - q[1], L2 = dx * dx + dz * dz || 1e-9, t = clamp(((x - q[0]) * dx + (z - q[1]) * dz) / L2, 0, 1), ex = q[0] + dx * t - x, ez = q[1] + dz * t - z, d = Math.hypot(ex, ez) - q[6];
          if (d < bd) { bd = d; by = q[4] + (q[5] - q[4]) * t; bw = q[6]; } }
        if (bd > 7) continue;
        const pq = proj(x, z), fr = step(16, 26, segD(pq[0], pq[1], RIVER)); if (fr <= 0) continue;
        const yb = by - .05, t = Math.max(0, bd), h = gh[k], dh = h - yb, y = h - (1 - KT) * dh * (1 - step(0, .5 + .9 * Math.abs(dh), t));
        gh[k] = lerp(h, y, fr); pos[k * 3 + 1] = gh[k];
      }
      MG = Float32Array.from(gh);
    }
    const idx = [];
    for (let j = 0; j < NV; j++)""")
  # (the inner edge in a sharp bend: at most .85 of the bend's radius, no folds)
  R("""    const lineW = (pp, st) => smooth(pp.map(([u, v]) => W3(u, v)), st || 1.4);
    strip(lineW(RIVER, 2.2), .85, 6, .1, 12);""","""    const lineW = (pp, st) => smooth(pp.map(([u, v]) => W3(u, v)), st || 1.4);
    const inner = (pts, i) => { const a = pts[Math.max(0, i - 3)], b = pts[i], c = pts[Math.min(pts.length - 1, i + 3)], ux = b.x - a.x, uz = b.z - a.z, vx = c.x - b.x, vz = c.z - b.z, cr = ux * vz - uz * vx;
      const ab = Math.hypot(ux, uz), bc = Math.hypot(vx, vz), ca = Math.hypot(c.x - a.x, c.z - a.z), R = Math.abs(cr) > 1e-6 ? ab * bc * ca / (2 * Math.abs(cr)) : 1e9; return [cr > 0 ? -1 : 1, R]; };
    const off = (o, sd, IR) => sd === IR[0] ? Math.min(o, IR[1] * .85) : o;
    strip5 = (pts, w, bi, lift, per) => {
      const o = rp.length / 3, N = 5; let len = 0;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, IR = inner(pts, i);
        if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
        for (let k = 0; k < N; k++) { const t = 1 - 2 * k / (N - 1), sd = t < 0 ? -1 : 1, d = off(w * Math.abs(t), sd, IR) * sd, x = p.x + nx * d, z = p.z + nz * d; rp.push(x, Hm(x, z) + lift, z); ru.push((bi * 32 + 6 + 20 * k / (N - 1)) / 512, len / per); }
      }
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < N - 1; k++) { const a = o + i * N + k; ri.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
    };
    // (v21: the road's sides: the shoulder (gravel), the bank cut or filled to the land (earth), fading to the grass; draped on the cut mesh)
    const skirt = (pts, w, lift, sh, sw) => {
      for (const sd of [-1, 1]) {
        const o = rp.length / 3, O = [w - .1, w + sh, w + sh + sw * .5, w + sh + sw], UU = [6, 11, 18, 26]; let len = 0;
        for (let i = 0; i < pts.length; i++) {
          const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], p = pts[i], tx = b.x - a.x, tz = b.z - a.z, l = Math.hypot(tx, tz) || 1, nx = -tz / l, nz = tx / l, IR = inner(pts, i);
          if (i) len += Math.hypot(p.x - pts[i - 1].x, p.z - pts[i - 1].z);
          for (let k = 0; k < 4; k++) { const d = off(O[k], sd, IR) * sd, x = p.x + nx * d, z = p.z + nz * d; rp.push(x, Hm(x, z) + lift - k * .012, z); ru.push((352 + UU[k]) / 512, len / 2.4); }
        }
        for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 3; k++) { const a = o + i * 4 + k; if (sd > 0) ri.push(a, a + 4, a + 1, a + 1, a + 4, a + 5); else ri.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
      }
    };
    strip(lineW(RIVER, 2.2), .85, 6, .1, 12);""")
  R("const strip5 = (pts, w, bi, lift, per) => {","let strip5 = (pts, w, bi, lift, per) => {")
  R("pts = lineW(r.p, mt5 ? .55 : 0); all.push({ r, pts }); if (mt5) { if (r.c !== 'sneg') shade5(pts, r.w, .2); strip5(pts, r.w, BAND[r.c], .26, 2.4); continue; } strip(pts, r.w, BAND[r.c] == null ? 1 : BAND[r.c], r.c === 'hw' ? .34 : .3,",
    "pts = lineW(r.p, mt5 ? .55 : 0); all.push({ r, pts }); if (mt5) { skirt(pts, r.w, .07, .32, 1.5); strip5(pts, r.w, BAND[r.c], .1, 2.4); continue; } skirt(pts, r.w, .06, .26, 1.1); strip(pts, r.w, BAND[r.c] == null ? 1 : BAND[r.c], r.c === 'hw' ? .14 : .12,")
  R("strip(smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2), 1.45, 4, .32, 1.6);",
    "{ const lp0 = smooth(LOOP.concat([LOOP[0]]).map(([u, v]) => W3(u, v)), 1.2); skirt(lp0, 1.45, .06, .3, 1.2); strip(lp0, 1.45, 4, .12, 1.6); }")
  R("strip(ring, .48, 7, .38, 3);","strip(ring, .48, 7, .16, 3);")
  R("strip(lineW(RAIL), .5, 5, .42, 1.6, true);","{ const rl0 = lineW(RAIL); skirt(rl0, .5, .06, .22, .8); strip(rl0, .5, 5, .18, 1.6, true); }")
  R("boxes.push([x, Math.max(Hm(x, z), Hm(b.x, b.z), Hm(b.x + nx * 1.45, b.z + nz * 1.45), Hm(b.x - nx * 1.45, b.z - nz * 1.45)) + .34, z, 1.25","boxes.push([x, Math.max(Hm(x, z), Hm(b.x, b.z), Hm(b.x + nx * 1.45, b.z + nz * 1.45), Hm(b.x - nx * 1.45, b.z - nz * 1.45)) + .14, z, 1.25")
  R("boxes.push([a.x, Hm(a.x, a.z) + .33, a.z, .22, .04, 2.9","boxes.push([a.x, Hm(a.x, a.z) + .13, a.z, .22, .04, 2.9")
  R("y = Hm(x, z) + .32, an = Math.atan2(-dz, dx), col","y = Hm(x, z) + .12, an = Math.atan2(-dz, dx), col")
  R("    const t = new T3.CanvasTexture(c); t.wrapT","""    { const X0 = 352, g1 = x.createLinearGradient(X0 + 6, 0, X0 + 26, 0);   // (v21: 11 the road's side: shoulder gravel, the bank's earth with a soft shade, into the grass)
      g1.addColorStop(0, 'rgba(176,166,142,1)'); g1.addColorStop(.22, 'rgba(160,148,122,.96)'); g1.addColorStop(.3, 'rgba(118,104,82,.8)'); g1.addColorStop(.62, 'rgba(96,92,70,.42)'); g1.addColorStop(1, 'rgba(84,96,64,0)');
      x.fillStyle = g1; x.fillRect(X0, 0, 26, 64); for (let i = 0; i < 120; i++) { x.fillStyle = i % 2 ? 'rgba(130,120,98,.6)' : 'rgba(196,188,166,.6)'; x.fillRect(X0 + 6 + hash(i, 13) * 6, hash(i, 17) * 62, 1.2, 1.2); } }
    const t = new T3.CanvasTexture(c); t.wrapT""")
  open(p,'w').write(s)
import json
# 17. 12. (v21b): napisi točno nad svojim elementom (kapsula sredinsko nad drogom, drog na strehi elementa),
# STREET RACE nad spodnjo svetlejšo cesto (proga čez drugi most), drog na cesti
if os.environ.get('DET')=='16' and os.environ.get('V20')!='1':
  p='js/kariera-atlas-svet.js';s=open(p).read()
  st=json.loads(os.environ.get('ST','null')) or {'Cl':(800,577),'Cp':(800,577)}.get(ARG)
  if st:
    s,n=re.subn(r"\{ id: 'street', u: \d+, v: \d+",lambda m:"{ id: 'street', u: %d, v: %d"%tuple(st),s);assert n==1
  open(p,'w').write(s)
  p='js/kariera-atlas-zemljevid.js';s=open(p).read()
  def R(o,n,c=1):
    global s
    assert s.count(o)==c,(s.count(o),o); s=s.replace(o,n)
  R("const OFS = { openroads: [-63, 71], street: [0, 21] };","const OFS = { openroads: [-25, 23] };   // (v21b: every pin on its own element; OPEN ROADS on the hut's roof)")
  R("m.el.style.setProperty('--dx', ((DX[m.c.id] || 0) * sc).toFixed(1) + 'px');",
    "if (!m.w) { const e0 = m.el.querySelector('em'); m.w = m.el.offsetWidth; m.e2 = e0 ? e0.offsetWidth / 2 : 0; } m.el.style.setProperty('--dx', (-(m.w - m.e2) / 2 + (window.__DX && __DX[m.c.id] || 0) * sc).toFixed(1) + 'px');   // (v21b: the capsule's middle over its pin)")
  open(p,'w').write(s)
# 17. 12. (v22): serpentina k OPEN ROADS rahlo širša (bolje vidna)
if os.environ.get('DET')=='16' and os.environ.get('V20')!='1':
  p='js/kariera-atlas-svet.js';s=open(p).read();o="{ w: .78, c: 'gora',";assert s.count(o)==1
  open(p,'w').write(s.replace(o,"{ w: "+os.environ.get('GW','.98')+", c: 'gora',"))
