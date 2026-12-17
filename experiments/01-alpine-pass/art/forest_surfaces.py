"""Bark and wild meadow atlases authored in metres for the Alpine approach.

Run from the project root with NumPy, SciPy and Pillow. No source artwork
is required. This script only writes its own two procedural textures.
"""
from pathlib import Path
import random
import math
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import map_coordinates, distance_transform_edt

out = Path('public')
rand = random.Random(52405)
rng = np.random.default_rng(15899)
H,W = 1024,512
y,x = np.indices((H,W), dtype=np.float32)
y/=H
x/=W


def noise(w,h):
    return map_coordinates(rng.normal(size=(h,w)).astype('f'), (y*h,x*w), mode='grid-wrap')


def bark():
    # Banding around a silver birch and deep, vertically split fir scales.
    grain = noise(441,910)
    knots = noise(4,15)
    flecks = noise(41,75)
    warm = noise(17,16)
    rings = noise(13,83)
    split = noise(128,51)
    pine = (noise(32,14)+noise(19,45)*.57+noise(67,24)*.62+split*.43)
    scar = np.exp(-2.2*np.abs(pine+.41*flecks+.1*grain))
    pine = 18*pine+15*warm+14*grain-54*scar
    first = np.dstack((111+pine+7*split,86+pine*.91,65+pine*.81))
    cracks=np.power(np.clip(2*(noise(7,215)-.69)+.61*grain,0,1),.82)
    patches = np.clip(2.01*(knots+flecks*.38+.38*noise(24,26)-.96)+.47*grain,0,1)
    light = 201+14*warm+10*rings+8*flecks+5*grain-76*cracks-132*patches
    second = np.dstack((light+8,light,light-11))
    atlas = np.concatenate((first,second),axis=1)
    Image.fromarray(np.uint8(np.clip(atlas,0,255))).save(out/'forest-bark.webp',quality=90)


def bezier(p0,p1,p2,t):
    return tuple(a*(1-t)**2+2*b*t*(1-t)+c*t*t for a,b,c in zip(p0,p1,p2))


def colour(base,brightness):
    return tuple(min(255,round(c*brightness)) for c in base) + (255,)


def meadow():
    N=1024
    atlas = Image.new('RGBA',(2*N,2*N))
    for kind in range(4):
        tile=Image.new('RGBA',(N,N))
        brush=ImageDraw.Draw(tile)
        def seedhead(x,y,dx,dy,hue):
            for i in range(11):
                ang=.62*(-1)**i
                a=x+i*dx
                b=y+i*dy
                brush.line((a,b,a+dx+ang*(15-i),b+dy*1.6),colour(hue,rand.uniform(.85,1.34)),rand.randint(2,4))
        def flower(x,y,r,petals):
            # Tiny buttercups and white composite flowers, unevenly foreshortened.
            squash=rand.uniform(.39,.89)
            brush.ellipse((x-r*.43,y-r*.27,x+r*.42,y+r*.34),fill=(129,123,33,255))
            for i in range(10):
                a=2*math.pi*i/10
                dx,dy=math.cos(a)*r,math.sin(a)*r*squash
                brush.line((x,y,x+dx,y+dy),colour(petals,rand.uniform(.8,1.1)),max(2,int(r*.49)))
            brush.ellipse((x-r*.35,y-r*.3,x+r*.35,y+r*.32),fill=(226,156,13,255))
            brush.ellipse((x-r*.14,y-r*.25,x+r*.26,y+r*.07),fill=(255,217,54,255))

        # Semi-interleaved tussocks. Warm edges sit above a deep green root.
        counts=[323,264,206,251]
        height=[785,756,782,632][kind]
        for i in range(counts[kind]):
            rx=rand.uniform(.14,.86)*N
            ry=N-rand.uniform(.04,.15)*N
            direction=(rx-N*.5)*.39+rand.gauss(0,130)
            dx=min(.945*N-rx,max(.055*N-rx,direction))
            t=i/counts[kind]
            h=height*rand.uniform(.38,1)*(1-.46*t)*(1-abs((rx-.5*N)/N)*.59)
            yend=max(N*.05,ry-h+rand.random()*abs(dx)*.39)
            dry=rand.random()<[.08,.28,.08,.12][kind]
            green=[(108,134,48),(135,141,59),(80,119,40),(106,139,53)][kind]
            hue=(181,159,93) if dry else green
            variation=rand.uniform(.62,1.46)
            thick=rand.uniform(5,19)*(1.36 if kind==2 else .97)
            p0=rx,ry
            p1=rx+dx*rand.uniform(-.23,.59),max(52,ry-h*.74)
            p2=rx+dx,yend
            last=p0
            for j in range(1,13):
                u=j/12
                v=bezier(p0,p1,p2,u)
                value=(.34+.82*u)*variation
                width=max(1,int(thick*(1-u**1.65)))
                brush.line((*last,*v),colour(hue,value),width)
                brush.line((last[0]-width*.19,last[1],v[0]-width*.18,v[1]),colour(hue,value*1.26),max(1,width//4))
                last=v
            if kind==1 and i<75 and yend>135:
                seedhead(*p2,dx*.015,-7,(191,173,111))
        if kind>=2:
            for j in range((14 if kind==2 else 21)):
                rx=rand.uniform(.14,.86)*N
                x1=max(.095*N,min(.89*N,rx+rand.gauss(0,85)))
                y1=rand.uniform(.123,.585)*N
                pts=[bezier((rx,.9*N),((x1+rx)*.5-22,.52*N),(x1,y1),k/10) for k in range(11)]
                brush.line(pts,colour((107,130,44),rand.uniform(.58,1.09)),rand.randint(3,6))
                if kind==2:
                    petals=(251,248,230) if j%4 else (255,211,26)
                    flower(x1,y1,rand.uniform(12,25),petals)
                else:
                    for k in range(13):
                        d=rand.uniform(6,14)
                        a=x1+rand.uniform(-12,12)
                        b=y1+k*7
                        hue=(134,124,215) if j%3 else (179,138,210)
                        brush.ellipse((a-d,b-d*.67,a+d,b+d*.67),fill=colour(hue,rand.uniform(.74,1.24)))
        atlas.paste(tile,(kind%2*N,kind//2*N))
    # Draw at 2x to preserve grass tips and seed heads through minification.
    atlas=atlas.resize((N,N),Image.Resampling.LANCZOS)
    data=np.array(atlas)
    # Copy leaf colour to the empty edge texels to avoid black mip fringes.
    inds=distance_transform_edt(data[...,3]<32,return_distances=False,return_indices=True)
    data[...,:3]=data[tuple(inds)][:,:,:3]
    Image.fromarray(data).save(out/'forest-meadow.webp',quality=92,exact=True)


if __name__=='__main__':
    bark()
    meadow()
