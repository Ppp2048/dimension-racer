"""Generate the Dimension SP portal's ivory relief, cast gold and gemstone inclusions.
Run with python3 art/portal.py. Dependencies: NumPy, Pillow and SciPy.
"""
from pathlib import Path
from math import sin,cos,pi
import numpy as np
from scipy.ndimage import zoom, gaussian_filter
from PIL import Image, ImageDraw

OUT=Path(__file__).resolve().parents[1]/'public'
rng=np.random.default_rng(52743)

def write(name, data):
    Image.fromarray(np.uint8(np.clip(data,0,255))).save(OUT/('portal-'+name+'.webp'),method=5,quality=94)

def noise(size):
    h,w=H//size,W//size
    a=rng.normal(0,1,(h,w)).astype('f')
    return zoom(a,(H/h,W/w),order=2,mode='grid-wrap',grid_mode=True)

def normal(name,h):
    dx=(np.roll(h,1,1)-np.roll(h,-1,1))*.5
    dy=(np.roll(h,-1,0)-np.roll(h,1,0))*.5
    n=np.stack((dx,dy,np.ones_like(dy)),axis=2)
    write(name+'-n',127.5+127.5*n/np.linalg.norm(n,axis=2)[:,:,None])

def curl(x,y,r,phase,twist=1):
    return [(x+r*(1-.86*t)*cos(phase+twist*t*2.39*pi),
             y+r*(1-.86*t)*sin(phase+twist*t*2.39*pi)) for t in np.linspace(0,1,120)]

def spline(*pts):
    result=[]
    for a,b,c,d in zip(pts[::3],pts[1::3],pts[2::3],pts[3::3]):
        for t in np.linspace(0,1,60):
            result.append(tuple(a[i]*(1-t)**3+b[i]*3*t*(1-t)**2+c[i]*3*(1-t)*t*t+d[i]*t*t*t for i in [0,1]))
    return result

def relief(paths):
    # Sample softened ridges and a narrow carved shadow along each rim.
    field=np.zeros((H,W),dtype='f')
    for width,height,strokes in paths:
        image=Image.new('L',(W,H))
        draw=ImageDraw.Draw(image)
        for points in strokes:
            draw.line(points,fill=255,width=width,joint='curve')
            for x,y in (points[0],points[-1]):
                r=width*.5
                draw.ellipse((x-r,y-r,x+r,y+r),fill=255)
        h=np.asarray(image,dtype='f')/255
        field=np.maximum(field,height*gaussian_filter(h,width*.21,mode='wrap'))
    return field

def stone():
    y,x=np.indices((H,W),dtype='f')
    warp=58*noise(128)+19*noise(64)+11*noise(32)+4*noise(16)+2*noise(8)+noise(4)
    streak=np.abs(np.sin((.48*x+y+warp)*2*pi/H))
    veins=np.exp(-streak*55)*.55+np.exp(-streak*14)*.42+np.exp(-streak*4)*.25
    return veins

def ivory():
    global W,H
    W,H=2048,512
    # Two mirrored acanthus volutes, the acorn centre and interlocking stems.
    left=[
        curl(431,235,166,.3),
        spline((590,284),(506,544),(143,445),(9,113)),
        spline((258,360),(349,490),(612,498),(782,239),(940,3),(1108,119),(1091,269)),
        spline((63,69),(112,296),(296,376),(271,227),(249,102),(144,209),(221,227)),
        spline((515,416),(672,352),(669,81),(811,74),(935,67),(916,170),(857,156),(819,144),(889,113),(861,135)),
        spline((989,306),(887,345),(812,240),(773,328),(751,439),(905,380),(879,343)),
    ]
    smaller=[
        spline((50,128),(224,453),(399,467),(449,455)),
        spline((581,179),(606,53),(457,35),(383,54)),
        spline((765,94),(685,104),(661,174),(629,224)),
        spline((860,440),(922,387),(983,416),(1024,336)),
        spline((105,61),(196,161),(280,0),(365,79)),
        spline((294,143),(355,39),(475,63),(512,107)),
        spline((714,420),(731,284),(650,436),(573,456)),
        spline((969,150),(965,201),(937,265),(997,271)),
    ]
    def both(paths): return paths+[[(W-x,y) for x,y in p] for p in paths]
    motif=relief([(49,1,both(left)),(19,.74,both(smaller)),(16,.64,[[(0,y),(W,y)] for y in [24,H-24]])])
    grain=noise(2)
    film=noise(8)
    h=motif*17+grain*.19+film*.29
    veins=stone()
    h-=veins*1.8
    normal('ivory',h)
    ao=np.clip(gaussian_filter(motif,17,mode='wrap')-motif,0,1)
    y,x=np.indices((H,W),dtype='f')
    # Darken the undercuts next to the four tapered settings and inner rails.
    side=np.minimum(x,W-x)
    inset=np.exp(-side/172)*.46+.28*np.exp(-np.minimum(y,H-y)/37)
    shade=(168+motif*64-203*ao+noise(32)*6+film*5+grain*6-59*veins)*(1-inset)
    tint=np.stack((shade*1.045,shade,shade*.936),axis=-1)
    write('ivory',tint)
    # A coarse height layer displaces the mesh. Fine chisel work is in the normal map.
    samples=np.uint8(np.clip(gaussian_filter(motif,5)[::16,::16]*255,0,255))
    Image.fromarray(np.pad(samples,((0,1),(0,1)),mode='wrap')).save(OUT/'portal-height.png')

def gilt():
    global W,H
    W,H=1024,256
    primary=[]
    secondary=[]
    for i in range(-1,5):
        x=256*i
        primary.append([(x+t,128+88*sin(pi*t/256)) for t in range(257)])
        primary.append([(x+t,128-88*sin(pi*t/256)) for t in range(257)])
        primary.append([(x+128+36*cos(t),128+36*sin(t)) for t in np.linspace(0,2*pi,60)])
        secondary.append([(x+128+20*cos(t),128+20*sin(t)) for t in np.linspace(0,2*pi,60)])
        for s in [-1,1]:
            secondary.append([(x+t,128+103*s*sin(pi*t/256)) for t in range(257)])
            a=curl(x,128-78*s,29,s*.6*pi,s)
            secondary.append(a)
    motif=relief([(12,1,primary),(6,.55,secondary),(9,.9,[[(0,y),(W,y)] for y in [8,248]])])
    grain=noise(1)
    patina=noise(32)*.6+noise(8)*.5+noise(4)*.28
    stain=np.clip(patina-.5,0,1)
    vein=stone()
    streaks=Image.new('L',(W,H))
    drawing=ImageDraw.Draw(streaks)
    for x,y,l,a in rng.random((116,4)):
        drawing.line([(x*W,y*H),(x*W+sin(a*6)*l*135,y*H+cos(a*6)*l*135)],fill=146)
    scratches=gaussian_filter(np.array(streaks,dtype='f')/255,.55,mode='wrap')
    base=patina*.31+grain*.21-1.7*scratches-.64*vein
    normal('gold',base)
    normal('rune',base+5*motif)
    f=1+grain*.052-stain*.33-scratches*.48-vein*.12
    def tint(a):return a[:,:,None]*[218,170,99]+stain[:,:,None]*[.1,2,9]
    write('gold',tint(f))
    ao=np.clip(gaussian_filter(motif,6,mode='wrap')-motif,0,1)
    edge=np.minimum(np.arange(H),H-np.arange(H))[:,None]
    write('rune',tint((f*.83+motif*.28-ao*1.33)*(1-.45*np.exp(-edge/24))))

def opal():
    global W,H
    W=H=512
    y,x=np.indices((H,W),dtype='f')
    tint=noise(128)+.7*noise(32)+.6*noise(16)+.4*noise(8)+.27*noise(4)+.22*noise(2)
    rays=noise(64)+noise(16)*.45+.2*noise(4)
    haze=1-.37*np.abs(np.sin(6*rays+tint))+.115*tint
    shine=stone()
    rgb=np.stack([114+shine*104+42*rays,166+shine*91-14*tint,238+shine*42+24*rays],axis=2)
    write('opal',rgb*haze[:,:,None])

if __name__=='__main__':
    ivory()
    gilt()
    opal()
