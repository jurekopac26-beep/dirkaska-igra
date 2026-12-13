# Board helpers in the style of ph/svc_board.py (dark board, cards, yellow frame for the proposal).
from PIL import Image, ImageDraw, ImageFont
BG=(13,18,30); CARD=(27,34,52); YEL=(255,214,92); WH=(240,243,250); GR=(168,178,198); RED=(226,56,45); CY=(108,200,247)
FB='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'; FR='/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
def F(sz,b=True): return ImageFont.truetype(FB if b else FR, sz)
def wrap(d,text,font,maxw):
    out=[]
    for para in text.split('\n'):
        words=para.split(' '); line=''
        for w in words:
            t=(line+' '+w).strip()
            if d.textlength(t,font=font)<=maxw: line=t
            else:
                if line: out.append(line)
                line=w
        out.append(line)
    return out
def text_block(d,x,y,text,font,fill,maxw,lh=None):
    lh=lh or int(font.size*1.28)
    for ln in wrap(d,text,font,maxw):
        d.text((x,y),ln,font=font,fill=fill); y+=lh
    return y
def measure(text,font,maxw,lh=None):
    d=ImageDraw.Draw(Image.new('RGB',(10,10)))
    lh=lh or int(font.size*1.28)
    return len(wrap(d,text,font,maxw))*lh
def board(title, sub, cards, width, pad=36, gap=34, chosen=None, foot=None):
    """cards: list of (label, caption, PIL image). Stacked vertically; images scaled to inner width."""
    inner=width-2*pad-2*22
    ft=F(52); fs=F(30,False); fl=F(40); fc=F(30,False); ff=F(28,False)
    hs=[]
    for lab,cap,im in cards:
        s=inner/im.size[0]; ih=round(im.size[1]*s)
        h=22+measure(lab,fl,inner)+8+measure(cap,fc,inner)+16+ih+22
        hs.append((h,ih))
    H=pad+measure(title,ft,width-2*pad)+10+measure(sub,fs,width-2*pad)+gap+sum(h for h,_ in hs)+gap*(len(cards)-1)
    if foot: H+=gap+measure(foot,ff,width-2*pad)
    H+=pad
    B=Image.new('RGB',(width,H),BG); d=ImageDraw.Draw(B)
    y=text_block(d,pad,pad,title,ft,WH,width-2*pad)+10
    y=text_block(d,pad,y,sub,fs,GR,width-2*pad)+gap
    for i,((lab,cap,im),(h,ih)) in enumerate(zip(cards,hs)):
        d.rounded_rectangle((pad,y,width-pad,y+h),radius=22,fill=CARD,outline=(YEL if chosen==i else None),width=(6 if chosen==i else 0))
        yy=text_block(d,pad+22,y+22,lab,fl,(YEL if chosen==i else WH),inner)+8
        yy=text_block(d,pad+22,yy,cap,fc,GR,inner)+16
        B.paste(im.resize((inner,ih),Image.LANCZOS),(pad+22,yy))
        y+=h+gap
    if foot: text_block(d,pad,y,foot,ff,GR,width-2*pad)
    return B
