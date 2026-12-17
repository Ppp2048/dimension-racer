"""Original tileable Pentelic stone, cliff and cutout canopy atlas.
Run from project root with Python 3 + Pillow, NumPy, SciPy. Seed controls grain.
"""
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.spatial import cKDTree

OUT = Path('public')
size = 1024
rng = np.random.default_rng(54771)
y,x = np.indices((size,size),dtype='f') / size

def noise(s,sy=None):
    sy = sy or s
    grid = rng.normal(size=(sy,s)).astype('f')
    return map_coordinates(grid,(y*sy,x*s),mode='grid-wrap')

def save(name,image):
    data = np.uint8(np.clip(image,0,255))
    Image.fromarray(data).save(OUT/('temple-'+name+'.webp'),quality=92,method=5)

def normal(name,h):
    dx,dy = (np.roll(h,1,i)-np.roll(h,-1,i) for i in (1,0))
    vec = np.stack((dx,-dy,np.ones_like(h)),axis=-1)
    save(name,127.5*(1+vec / np.linalg.norm(vec,axis=-1,keepdims=True)))

def surface(base,field,variation):
    return np.array(base) + field[...,None] * np.array(variation)

dust=noise(960)
fines=noise(334)
stone = noise(8)+noise(24)*.48+noise(76)*.26
warp = stone*.016+fines*.0018
veins = np.abs(np.sin(np.pi*(2*x+3*y+warp*4+noise(6)*.13)))
vein = np.exp(-veins*20)+.45*np.exp(-veins*6)
grain = -.8*stone-.75*dust-.55*fines-3.2*vein
save('ivory',surface((230,217,200),grain,(6,6.5,6)))
normal('ivory-n',.042*dust+.04*fines+.12*grain)

# Warped fracture networks at three scales break up the cliff at all distances.
def fracture(n,warp):
    points=rng.random((n,2))
    a = (x+warp)%1
    b = (y+np.roll(warp,383,0))%1
    dist,idx=cKDTree(points,boxsize=1).query(np.stack((a,b),axis=2),k=2)
    ridge=(dist[...,1]-dist[...,0])*np.sqrt(n)
    hue=rng.uniform(-1,1,n)[idx[...,0]]
    return 1-np.exp(-ridge*5), hue

large,lvar=fracture(28,warp*.94)
medium,mvar=fracture(228,warp*.51)
small,svar=fracture(2400,warp*.21)
grain = noise(31,10)+noise(76,25)*.7+noise(155,48)*.4+noise(297,120)*.27
field = (large-.7)*1.3+(medium-.7)*.88+(small-.7)*.4
height = field*12+grain*1.6+dust*.16+fines*.54
value = field*1.5+grain*.46+stone*.4+dust*.32+fines*.2+lvar*.46+mvar*.29
save('cliff',surface((124,108,99),value,(24,22,20))+surface((0,0,0),lvar+.5*mvar,(9,6,-2)))
normal('cliff-n',height)

# Cypresses at left. Umbrella pine crowns and olive scrub at right.
def leaf(x,y):
    c=(1-((y-.48)/.46)**2)
    return np.sqrt(np.maximum(c,0))*(.77+.23*y)-abs(x-.5)*2.2

def foliage(shape, base):
    mask = shape+noise(28)*.075+noise(60)*.05+noise(121)*.05+noise(280)*.041+dust*.08
    tint = np.clip((.52+mask*.32+.19*noise(12)+.15*noise(63)+.12*fines+.075*dust),.26,1.4)
    return np.dstack([tint[...,None]*base,255*np.clip(mask*44,0,1)])

cy=foliage(leaf(x*2,y),(87,109,46))
umbrella=np.sqrt(np.maximum(0,1-((y*2-.57)/.41)**2))-abs(x*2-1.5)*2.3
pine=foliage(umbrella,[108,131,55])
bush=foliage(leaf(2*x-1,y*2-1),[122,135,48])
right=np.where((y>.5)[...,None],bush,pine)
save('grove',np.where((x>.5)[...,None],right,cy))
