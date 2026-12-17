"""Generate the split-spire sanctuary's aged brass, ashlar, intaglio and turf.
Run with python3 art/citadel_surfaces.py. NumPy, Pillow, SciPy.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, gaussian_filter, distance_transform_edt

OUT=Path(__file__).resolve().parents[1]/'public'
rng=np.random.default_rng(9198)
H=W=1024
y,x=np.indices((H,W),dtype=np.float32)
def noise(w,h=None):
    h=h or w
    a=rng.normal(size=(h,w)).astype('f')
    return map_coordinates(a,(y*(h/H),x*(w/W)),mode='grid-wrap')

def write(name,a):
    Image.fromarray(np.clip(a,0,255).astype('uint8')).save(OUT/('citadel-'+name+'.webp'),quality=94,method=6)
def normal(name,h):
    dx,dy=[(np.roll(h,1,i)-np.roll(h,-1,i))*.5 for i in [1,0]]
    n=np.stack([dx,-dy,np.ones_like(dx)],axis=2)
    write(name+'-n',127.5*(1+n/np.linalg.norm(n,axis=2,keepdims=True)))

def scratches(count):
    im=Image.new('L',(W,H))
    line=ImageDraw.Draw(im)
    for u,v,l,a in rng.random((count,4)):
        x0,y0=u*W,v*H
        dx,dy=np.sin(6.28*a),np.cos(6.28*a)
        line.line([(x0,y0),(x0+dx*52*l,y0+dy*52*l),(x0+dx*81*l+2,y0+dy*81*l)],width=1,fill=246)
    return gaussian_filter(np.asarray(im,dtype='f')/255,.66,mode='wrap')

def fissures():
    u=2*x/W+y/H+noise(9)*.087+noise(25)*.032+noise(60)*.012+noise(98)*.006+noise(192)*.003
    return np.exp(-np.abs(np.sin(u*np.pi))*64)*np.clip(noise(6)+.7,0,1)

dust=noise(1024)
fine=noise(512)
grain=noise(144)
rain=noise(97,6)+noise(42,5)+noise(264,18)*.64
cracks=fissures()
base=noise(8)+.7*noise(13)+.56*noise(35)+.3*grain+.12*fine
# Brick seams follow the broad wall courses, with chips along the joints.
j=np.floor(y/128)
k=(x+j*128)%1024
tile=(j*4+np.floor(k/256)).astype(int)
ash=rng.normal(0,1,32)[tile]
d=np.minimum(np.abs((k+128)%256-128),np.abs((y+64)%128-64))+.76*grain+.4*fine
join=np.clip((3-d)*.73,0,1)
bevel=np.clip((8-d)*.24,0,1)
height=.54*base+.21*fine+.19*dust+.18*grain-2.4*cracks-2.9*join-1.15*bevel
shade=1+.069*base+.062*ash+.046*fine+.045*dust-.33*cracks-.44*join-.14*bevel-.025*rain
write('masonry',shade[...,None]*[163,149,132]+ash[...,None]*[1,2,5])
normal('masonry',height)

# A sulphide layer around rain runs and softly polished patches across the hollows.
scratches=scratches(690)
tarnish=np.clip((base*.57+.24*rain+grain*.28+fine*.18-.55)*1.44,0,1)
corrosion=np.clip(.55*rain+.44*base+grain*.6+fine*.33-1.64,0,1)
brass=(1.+.045*fine+.038*dust+.061*base-.18*scratches-.16*cracks-.029*rain)[...,None]*[191,154,106]
brass-=tarnish[...,None]*[55,47,26]+corrosion[...,None]*[68,18,-6]
height=base*.22+grain*.16+dust*.14+fine*.17-.91*scratches-.29*corrosion-.34*tarnish
write('brass',brass)
normal('brass',height)
# Four compass medallions and split lozenge motifs. The strip repeats lengthwise.
frieze=Image.new('L',(1024,256))
draw=ImageDraw.Draw(frieze)
for v in [6,17,239,250]:
    draw.line([(0,v),(1024,v)],width=6,fill=246)
for c in range(0,1280,256):
    draw.line([(c-114,128),(c,27),(c+114,128),(c,229),(c-114,128)],width=6,fill=248,joint='curve')
    for s in [-1,1]:
        draw.line([(c-76,128),(c,128+s*79),(c+76,128)],width=4,fill=191)
        draw.polygon([(c,128+s*65),(c+18,128+s*43),(c,128+s*53),(c-18,128+s*43)],fill=244)
        for v in [-1,1]:
            draw.line([(c+v*24,128+s*101),(c+v*121,128+s*17),(c+v*121,128+s*101),(c+v*108,128+s*101),
                       (c+v*108,128+s*47),(c+v*57,128+s*89),(c+v*95,128+s*89)],width=6,fill=243)
    for r in [36,27,16]:
        draw.ellipse((c-r,128-r,c+r,128+r),outline=255,width=5)
    draw.ellipse((c-8,120,c+8,136),fill=220)
emboss=gaussian_filter(np.asarray(frieze,dtype='f')/255,1.55,mode='wrap')
pits=gaussian_filter(emboss,7,mode='wrap')
patina=(.81+.38*emboss-.27*pits-.15*np.exp(-np.minimum(y[:256],256-y[:256])/16))
write('chased',brass[:256]*patina[...,None])
normal('chased',height[:256]+4.9*emboss+1.4*pits)

# Dry clumps on the windswept plateau, cut with grey and warm brown streaks.
tuft=np.clip(.7+.29*base+.24*noise(60)+.15*fine+.1*dust,0,1)
moss=(np.stack([(104+fine*17+grain*23+dust*12),(105+grain*18+fine*14+dust*11),(51+grain*8+fine*9+dust*5)],axis=2))
soil=(1+.15*dust+.25*base+.04*grain)[...,None]*[86,70,52]
write('lichen',soil*(1-tuft[...,None])+moss*tuft[...,None])
