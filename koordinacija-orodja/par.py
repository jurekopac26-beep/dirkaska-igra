import sys,os
from PIL import Image,ImageDraw,ImageFont
# par.py out w naslov:prej:potem ...
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',24)
out,w=sys.argv[1],int(sys.argv[2]);R=[a.split(':') for a in sys.argv[3:]]
rows=[]
for n,a,b in R:
  A,B=[Image.open(p).convert('RGB') for p in(a,b)];h=round(A.height*w/A.width);rows.append((n,A.resize((w,h),3),B.resize((w,h),3),h))
c=Image.new('RGB',(2*w+10,sum(r[3]+36 for r in rows)),'white');d=ImageDraw.Draw(c);y=0
for n,A,B,h in rows:
  for j,(k,I) in enumerate((('PREJ',A),('POTEM',B))):
    d.text((j*(w+10)+6,y+3),f'{n}, {k}',fill='black',font=F);c.paste(I,(j*(w+10),y+36))
  y+=h+36
q=84
while 1:
  c.save(out,quality=q)
  if os.path.getsize(out)<295000:break
  q-=6
print(out,c.size,q)
