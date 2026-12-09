import sys,json,textwrap
from PIL import Image,ImageDraw,ImageFont
F='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'; FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def card(path,title,lines,boxes,rec=None):
  W,H=1400,820; im=Image.new('RGB',(W,H),(246,244,239)); d=ImageDraw.Draw(im)
  d.text((50,40),title,font=ImageFont.truetype(FB,40),fill=(30,30,40))
  y=110; f=ImageFont.truetype(F,26)
  for l in lines:
    for w in textwrap.wrap(l,95): d.text((50,y),w,font=f,fill=(70,70,80)); y+=36
  y+=20; n=len(boxes); bw=(W-100-30*(n-1))//n
  for i,(k,t) in enumerate(boxes):
    x=50+i*(bw+30); col=(214,236,220) if k==rec else (255,255,255)
    d.rounded_rectangle((x,y,x+bw,H-50),18,fill=col,outline=(120,120,130),width=3)
    d.text((x+24,y+20),k,font=ImageFont.truetype(FB,54),fill=(40,40,60))
    yy=y+100
    for w in textwrap.wrap(t,max(14,int(bw/15))): d.text((x+24,yy),w,font=ImageFont.truetype(F,27),fill=(40,40,50)); yy+=38
    if k==rec: d.text((x+24,H-100),'priporočeno',font=ImageFont.truetype(FB,26),fill=(30,110,60))
  im.save(path,'WEBP',quality=85)
card('img/promet-dent-1.webp','Trk prometnih vozil (Traffic._dent) · #1405',
 ['PR-ji prometa (#1402 in regije) dodajo v js/core.js poškodbe in odtrgana kolesa prometnih vozil ob trku (do 4 polni avti).','Pravilo: Trki samo Fable 5.2. Ukaz 12.10: popravi ali razloži v opisu PR.'],
 [('A','Šteje kot Trki: pred main pregled Trkov (Fable 5.2).'),('B','Ne šteje: dovolj je razlaga v opisu PR, Združevanje nadaljuje.')],'A')
card('img/sever-zima-1.webp','Sever privzeto v zimi · #1550',
 ['Harju, Silkeborg, Kågeröd, Koli: zbirka vreme odpre sever privzeto v zimi (S.seaN).','Vprašanje: tudi pri že shranjenih igrah?'],
 [('A','Da, tudi pri shranjenih igrah (tako je zdaj).'),('B','Samo nove igre; shranjene obdržijo izbrani letni čas.')],'A')
card('img/promet-viri-kav-1.webp','Viri z znamkami v povezavah · #1409',
 ['docs/promet-kav.md: v besedilu in v povezavah virov so znamke in modeli avtov.','Pravilo: brez znamk avtov in podjetij. Seja #1409 že odstranjuje znamke iz besedila.'],
 [('A','Odstrani: samo naslov vira brez znamke, povezavo nadomesti ali skrajšaj.'),('B','Pusti povezave (javni naslovi), znamke samo iz besedila.')],'A')
