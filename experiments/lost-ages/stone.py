"""Tileable stone albedo and relief, built inside Blender with bundled NumPy."""
import numpy as np
import bpy
from pathlib import Path
root=Path(__file__).parent
rng=np.random.default_rng(410)
N=1024
y,x=np.indices((N,N),dtype=np.float32)/N

def noise(freq,fy=None):
    fy=fy or freq
    lattice=rng.standard_normal((fy,freq),dtype=np.float32)
    X=x*freq;Y=y*fy
    i=X.astype(int);j=Y.astype(int)
    a=X-i;b=Y-j
    a=a*a*(3-2*a);b=b*b*(3-2*b)
    mix=lambda k:lattice[k,i]*(1-a)+lattice[k,(i+1)%freq]*a
    return (mix(j)*(1-b)+mix((j+1)%fy)*b).astype(np.float32)

def joint(t,width):
    return np.maximum(0,1-abs((t+.5)%1-.5)/width)
def fissures(u,v):
    ix=np.floor(u).astype(int);iy=np.floor(v).astype(int)
    offsets=rng.uniform(.08,.92,(8,8,2))
    d1=d2=np.full_like(x,100)
    for i in range(-1,2):
        for j in range(-1,2):
            a,b=offsets[(iy+j)%8,(ix+i)%8].transpose(2,0,1)
            d=(u-ix-i-a)**2+(v-iy-j-b)**2
            d2=np.minimum(d2,np.maximum(d,d1))
            d1=np.minimum(d1,d)
    return np.sqrt(d2)-np.sqrt(d1)

grain=noise(1024)
rough=sum(noise(2**i)*.88**(i-5) for i in range(4,10))
warp=noise(4)*.034+noise(16)*.011+rough*.002
crack=fissures(8*(x+warp),8*(y+warp*.7))
stain=noise(5)*.04+noise(13)*.04+noise(32)*.028
pits=np.clip(rough-2.25,0,1)*.22+np.clip(-grain-1.4,0,1)*.23
common=.87+stain+.041*rough+.05*grain-pits
fracture=np.maximum(0,1-crack/.043)*np.clip(noise(6)+.4,0,1)
v=y+warp*.55
seams=joint(v*7,.044)*np.clip(noise(6)+.4,0,1)
layers=noise(8,142)*.046+noise(5,49)*.076
beds=np.minimum(1,joint(v*19,.086)+joint(v*7,.12))
cliff=common+layers-.108*beds-.24*seams-.5*fracture+.055*noise(29,9)+.03*noise(65,4)
mortar=np.maximum(joint(y*8+.01*rough,.052),joint(x*5+.5*np.floor(y*8)+.006*rough,.034))
for name,values in [('Escarpment',cliff),('Ashlar',common-.32*mortar-.29*fracture),
                    ('Limestone',common-.3*fracture+.026*noise(8,95))]:
    # Write RGB PNGs directly so the same sRGB values survive glTF export.
    import zlib,struct
    data=(255*np.clip(values,0.18,1)).astype(np.uint8)
    def chunk(key,b):
        return struct.pack('>I',len(b))+key+b+struct.pack('>I',zlib.crc32(key+b))
    rows=b''.join(b'\0'+row.tobytes() for row in data)
    (root/(name+'.png')).write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',N,N,8,0,0,0,0))+chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b''))
