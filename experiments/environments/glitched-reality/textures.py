"""Seamless surface fields and a lat-long sky, using Blender's bundled NumPy."""
import numpy as np
import struct, zlib
from pathlib import Path
root=Path(__file__).parent
rng=np.random.default_rng(742)
def png(name,img):
    data=np.clip(img,0,255).astype('uint8')
    h,w=data.shape[:2]
    def chunk(tag,b):
        return struct.pack('>I',len(b))+tag+b+struct.pack('>I',zlib.crc32(tag+b))
    rows=b''.join(b'\0'+v.tobytes() for v in data)
    header=struct.pack('>IIBBBBB',w,h,8,2 if data.ndim==3 else 0,0,0,0)
    (root/(name+'.png')).write_bytes(b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',header)+chunk(b'IDAT',zlib.compress(rows))+chunk(b'IEND',b''))
grid=rng.standard_normal((1024,1024),dtype=np.float32)
def noise(x,y,n=1024):
    X=np.floor(x).astype('i');Y=np.floor(y).astype('i')
    a=(x-X).astype('f');b=(y-Y).astype('f')
    a*=a*(3-2*a);b*=b*(3-2*b)
    row=lambda j:grid[j%n,X%n]*(1-a)+grid[j%n,(X+1)%n]*a
    return row(Y)*(1-b)+row(Y+1)*b
def sat(x):return np.clip(x,0,1)
def surfaces():
    y,x=np.indices((1024,1024),dtype='f')/1024
    def f(n):return noise(x*n,y*n,n)
    rough=sum(f(2**j) for j in range(5,10))
    pit=grid*13+rough*6+f(16)*7
    warp=f(8)*.012+rough*.001
    u=(x+warp)*4;v=(y+warp*.7)*4
    i=np.floor(u).astype(int);j=np.floor(v).astype(int)
    points=rng.random((4,4,2))
    d=e=100
    for a in [-1,0,1]:
        for b in [-1,0,1]:
            X,Y=points[(i+a)%4,(j+b)%4].transpose(2,0,1)
            q=(u-i-a-X)**2+(v-j-b-Y)**2
            e=np.minimum(e,np.maximum(d,q))
            d=np.minimum(d,q)
    fault=np.sqrt(e)-np.sqrt(d)
    cracks=sat(1-fault/.027)*sat(.35+f(5))
    png('Tarmac',195+pit*1.45+f(4)*9-140*cracks-50*sat(abs(grid)-1.6))
    layer=f(7)
    vein=noise(8*x,(y+warp*.17)*80,8)
    png('Gneiss',192+pit+layer*16+vein*11-95*sat(1-fault/.065)-23*sat(rough-1))
    courses=np.maximum(sat(1-abs((y*6+.5+.015*rough)%1-.5)*22),sat(1-abs((x*3+.5*np.floor(6*y)+.5+.007*rough)%1-.5)*38))
    png('Concrete',210+pit*.76-66*courses-75*cracks+f(4)*8)
def sky():
    W=3072
    y,x=np.indices((W//2,W),dtype='f')
    a=(x/W-.5)*np.pi*2
    h=(.5-y/(W//2))*np.pi
    u=np.sin(a);v=np.cos(a)
    light=(.5+.5*np.cos(a-.77))**8
    def fb(freq,scale):
        return sum(.54**j*noise((u*freq+scale*h)*2**j+50,v*freq*2**j+h*freq*2**j*2.3) for j in range(6))
    cloud=fb(4,4)
    dust=fb(13,7)
    glow=np.exp(-abs(h)*3.7)
    vec=lambda a:a[...,None]
    img=np.array([10,10,34],dtype='f')+vec(glow)*[39,81,108]
    img+=vec(np.exp(-abs(h)*2.5)*light)*[182,42,6]
    img+=vec((.14+light)*np.exp(-abs(h-.035)*13))*[115,104,39]
    img+=vec((cloud*.52+dust*.22)*(.28+glow))*[53,34,47]
    img+=vec(np.exp(-abs(h-.29-.12*u-.17*cloud)*6))*[37,5,61]
    img+=vec(np.exp(-abs(h+.24)*3.5))*[29,18,36]
    # Magnetic curtains, with fine filaments following the cylindrical sky.
    for phase,alt in [(0,.255),(1.7,.49)]:
        d=h-alt-.09*np.sin(5*a+phase)-.046*np.sin(12*a+phase)-.014*np.cos(a*25)
        rays=noise(u*131+4*h,v*131+phase)+noise(u*362,v*362)*.46
        mask=np.exp(-abs(d)*np.where(d>0,7,39))*sat(.77+.19*rays+.16*dust)*(1-light*.91)
        img+=vec(mask)*([6,217,98] if not phase else [30,44,85])
    img+=vec(sat((h-.05)*3)*(rng.random(h.shape)>.997)*rng.random(h.shape))*200
    angle=np.arccos(np.clip(np.cos(h)*np.cos(a-.63)*np.cos(.06)+np.sin(h)*np.sin(.06),-1,1))
    img+=vec(np.exp(-angle*9))*[122,119,56]+vec(np.exp(-angle*42))*[120,180,165]
    img*=vec(.79+.21*light)
    png('Eventide',img)
surfaces()
sky()
