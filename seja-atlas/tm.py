import numpy as np, colorsys
IN=np.array([[0.59719,0.35458,0.04823],[0.07600,0.90834,0.01566],[0.02840,0.13383,0.83777]])
OUT=np.array([[1.60475,-0.53108,-0.07367],[-0.10208,1.10813,-0.00605],[-0.00327,-0.07276,1.07602]])
def aces(c,exp=.95):
    c=np.asarray(c,float)*exp/.6; c=IN@c
    a=c*(c+0.0245786)-0.000090537; b=c*(0.983729*c+0.4329510)+0.238081
    return np.clip(OUT@(a/b),0,1)
def ss(e0,e1,x): t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
def ct(c):
    c=aces(c); c=c+(c*c*(3-2*c)-c)*.2; l=c@np.array([.2126,.7152,.0722])
    k=.92+(1.2-.92)*ss(.08,.32,l); return np.clip(l+(c-l)*k,0,1)
def tone_green(rgb):
    h,s,v=colorsys.rgb_to_hsv(*rgb)
    if 60/360<=h<140/360 and s>.2: s*=.55; v*=.7
    elif 140/360<=h<=185/360 and s>.2: s*=.7; v*=.7
    return np.array(colorsys.hsv_to_rgb(h,s,v))
HEMI=np.array([.933,.949,.973])*.82; SUN=np.array([1,.941,.863])
