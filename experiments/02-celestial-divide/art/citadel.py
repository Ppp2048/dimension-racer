"""Build the original Auric Meridian scenery kit, in metres.
Run python3 art/citadel_surfaces.py first, then
blender -b --factory-startup --python-exit-code 1 -P art/citadel.py
Optional -- --draft skips ray occlusion for art direction checks.
"""
import bpy, sys, random, time
from math import pi, sin, cos, atan2, sqrt, hypot, exp, tan
from contextlib import contextmanager
from pathlib import Path
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree

ROOT=Path(__file__).resolve().parents[1]
(ROOT/'art'/'source').mkdir(exist_ok=True)
DRAFT='--draft' in sys.argv
START=time.monotonic()
TAU=2*pi
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
rng=random.Random(177)
rnd=rng.uniform

# Units are Y up / +Z viewing side. Transform into Blender space only at output.
world=Matrix.Identity(4)
@contextmanager
def place(x=0,y=0,z=0,yaw=0,rx=0,rz=0,scale=(1,1,1)):
    global world
    old=world
    world=world @ Matrix.Translation((x,y,z)) @ Matrix.Rotation(yaw,4,'Y')
    if rx: world=world @ Matrix.Rotation(rx,4,'X')
    if rz: world=world @ Matrix.Rotation(rz,4,'Z')
    if scale!=(1,1,1): world=world @ Matrix.Diagonal((*scale,1))
    try: yield
    finally: world=old

def radial(a,r,y=0):
    return place(r*sin(a),y,r*cos(a),yaw=a)

MASON='Ashlar'
GOLD='Electrum'
RELIEF='Frieze'
ROCK='Basalt'
MOSS='Turf'
MOLT='Aether'
samples={MASON:9.5,GOLD:6.3,RELIEF:3.66,ROCK:18.,MOSS:9.,MOLT:6.}
def shade(m,t):
    if isinstance(m,tuple):
        return m[0],t*m[1]
    return m,t
DARK=shade(MASON,.115)
DUSK=shade(GOLD,.37)
LIGHT=shade(GOLD,1.45)
STONE=shade(MASON,.72)
BASALT=shade(ROCK,.58)
low=False
parts={}
def section(label):
    global current
    current=label
    parts[label]={}

def poly(mat,pts,uv=None,out=None):
    """Planar face with box projection unless the caller supplies frieze-strip UVs."""
    if len(pts)<3: return
    base,light=mat if isinstance(mat,tuple) else (mat,1)
    a,b,c=map(Vector,pts[:3])
    n=(b-a).cross(c-a)
    if n.length_squared<1.e-12:return
    if out is not None and n.dot(Vector(out))<0:
        pts=pts[::-1]
        if uv is not None: uv=uv[::-1]
        n=-n
    if uv is None:
        i=max(range(3),key=lambda i:abs(n[i]))
        axes=[[2,1],[0,2],[0,1]][i]
        scale=samples[base]
        uv=[(p[axes[0]]/scale,p[axes[1]]/scale) for p in pts]
    vs,faces,tex,value,lookup=parts[current].setdefault(base,([],[],[],[],{}))
    ids=[]
    for p in pts:
        pos=world @ Vector(p)
        key=tuple(round(a,5) for a in pos)
        idx=lookup.get(key)
        if idx is None:
            idx=lookup[key]=len(vs)
            vs.append(pos)
        ids.append(idx)
    if len(set(ids))!=len(ids):return
    faces.append(ids)
    tex.extend(uv)
    value.append(light)

def box(mat,x,y,z,w,h,d):
    a,b,c=w/2,h/2,d/2
    xy=[(x-a,y-b),(x+a,y-b),(x+a,y+b),(x-a,y+b)]
    extrude(mat,xy,z-c,z+c)

def extrude(mat,outline,z0,z1):
    """Extrude counterclockwise XY outline."""
    lo=[(x,y,z0) for x,y in outline]
    hi=[(x,y,z1) for x,y in outline]
    poly(mat,hi)
    poly(mat,lo[::-1])
    for i in range(len(hi)):
        poly(mat,[lo[i-1],lo[i],hi[i],hi[i-1]])

def cutstone(mat,x,y,z,w,h,d,b):
    if low or not b:
        box(mat,x,y,z,w,h,d)
        return
    w*=.5
    d*=.5
    edges=[(x-w+b,z+d),(x+w-b,z+d),(x+w,z+d-b),(x+w,z-d+b),
           (x+w-b,z-d),(x-w+b,z-d),(x-w,z-d+b),(x-w,z+d-b)]
    bot=[(x,y-h*.5,z) for x,z in edges]
    top=[(x,y+h*.5,z) for x,z in edges]
    poly(mat,top)
    poly(mat,bot[::-1])
    for i in range(len(edges)):poly(mat,[bot[i-1],bot[i],top[i],top[i-1]])

def turned(material,profile,n=12,cap=True,phase=0):
    """(height, radius) rings. Optional material per sloped moulding."""
    rows=[[(r*sin(i*TAU/n+phase),y,r*cos(i*TAU/n+phase)) for i in range(n)] for y,r in profile]
    if cap:
        poly(material[0] if type(material)==list else material,rows[0][::-1])
        poly(material[-1] if type(material)==list else material,rows[-1])
    for j,(lo,hi) in enumerate(zip(rows,rows[1:])):
        mat=material[j] if type(material)==list else material
        y0,r=profile[j]
        y1=profile[j+1][0]
        if mat==RELIEF:
            repeat=round(TAU*r/(max(.13,abs(y1-y0))*4))
        for i in range(n):
            uv=None
            if mat==RELIEF:
                a=i*repeat/n
                b=(i+1)*repeat/n
                uv=[(a,0),(b,0),(b,1),(a,1)]
            poly(mat,[lo[i-1],lo[i],hi[i],hi[i-1]],uv)

def line(mat,pts,depth,width):
    """Straight-cut moulding on a plane facing Z."""
    for p,q in zip(pts,pts[1:]):
        dx,dy=q[0]-p[0],q[1]-p[1]
        d=hypot(dx,dy)
        with place((p[0]+q[0])/2,(p[1]+q[1])/2,p[2],rz=-atan2(dx,dy)):
            box(mat,0,0,0,width,d+.02,depth)

def band(mat,cx,cy,r0,r1,z,start=0,end=TAU,n=32,repeat=4):
    for i in range(n):
        def point(k,r):return (cx+r*cos(start+(end-start)*k/n),cy+r*sin(start+(end-start)*k/n),z)
        u=i*repeat/n
        v=(i+1)*repeat/n
        poly(mat,[point(i,r0),point(i,r1),point(i+1,r1),point(i+1,r0)],[(u,0),(u,1),(v,1),(v,0)])

def tall_panel(x,z,y0,y1,w):
    corners=[(x-w/2,y0,z),(x+w/2,y0,z),(x+w/2,y1,z),(x-w/2,y1,z)]
    repeat=(y1-y0)/(w*4)
    poly(RELIEF,corners,[(0,0),(0,1),(repeat,1),(repeat,0)])

def wall_band(mat,y,z,h,w):
    poly(mat,[(-w*.5,y,z),(w*.5,y,z),(w*.5,y+h,z),(-w*.5,y+h,z)],[(0,0),(w/h/4,0),(w/h/4,1),(0,1)])

# The tower's meridian is split by an open vertical slot. Massive tapered blades
# surround it. Narrower flanges step out over the successive entrance galleries.
def blade(shape,thick,grooves=True,broken=False):
    """Profile is an ordered list of (height, centre X, width, projection).
    Each XZ plan has bevelled vertical edges and a separate recessed front."""
    rows=[]
    for y,x,w,z in shape:
        b=min(w*.19,thick*.21)
        rows.append([(x-w*.5+b,y,z),(x+w*.5-b,y,z),(x+w*.5,y,z-b),(x+w*.5,y,z-thick+b),
                     (x+w*.5-b,y,z-thick),(x-w*.5+b,y,z-thick),(x-w*.5,y,z-thick+b),(x-w*.5,y,z-b)])
    poly(ROCK if broken else LIGHT,rows[-1])
    poly(STONE,rows[0][::-1])
    for j,(a,b) in enumerate(zip(rows,rows[1:])):
        for k in range(8):
            poly(([STONE,GOLD,MASON,DUSK,STONE,DUSK,MASON,GOLD][k]),
                 [a[k],a[(k+1)%8],b[(k+1)%8],b[k]])
        # Gilt spines with a carved panel in a recessed channel.
        def edge(i,t,depth):
            y,x,w,z=shape[i]
            return (x+w*t,y,z+depth)
        for s in [-1,1]:
            trace=[(.11,.03),(.17,.17),(.254,.17),(.295,.026)]
            if low:trace=[(.12,.05),(.29,.05)]
            for idx,((u,h),(v,k)) in enumerate(zip(trace,trace[1:])):
                poly([GOLD,LIGHT,GOLD][idx],[edge(j,u*s,h),edge(j,v*s,k),edge(j+1,v*s,k),edge(j+1,u*s,h)],out=(0,0,1))
        if not low and grooves:
            u=shape[j][0]*.27
            v=shape[j+1][0]*.27
            poly(RELIEF,[edge(j,-.113,.02),edge(j,.113,.02),edge(j+1,.113,.02),edge(j+1,-.113,.02)],[(u,0),(u,1),(v,1),(v,0)])
    if not low and not broken:
        y,x,w,z=shape[-2]
        if w>.8:
            for direction in [-1,1]:
                line(LIGHT,[(x,y-.7,z+.174),(x+direction*w*.26,y-1.41,z+.174)],.09,.065)

def blade_tip(s):
    # Bifurcated lance with a high inner parapet and ascending raked cap.
    x0=s*.57
    x1=s*4.16
    body=[(min(x0,x1),52),(max(x0,x1),52),(x1 if s>0 else x0,76 if s>0 else 80),
          (x0 if s>0 else x1,80 if s>0 else 76)]
    extrude(STONE,body,-2.96,2.96)
    for side in [-1,1]:
        with place(yaw=pi if side<0 else 0):
            k=s*side
            # Four bevelled rails run around a recessed raked panel.
            p=[(k*.57,79.97,3.04),(k*.57,58.8,3.04),(k*2.25,56.5,3.04),
               (k*4.16,59,3.04),(k*4.16,76,3.04),(k*.57,79.97,3.04)]
            line(LIGHT,p,.26,.22)
            if low:continue
            h=[(k*.98,78.82,3.08),(k*.98,59.3,3.08),(k*2.26,57.43,3.08),
               (k*3.76,59.3,3.08),(k*3.76,75.84,3.08),(k*.98,78.82,3.08)]
            line(GOLD,h,.21,.13)
            for i in [60.1,70.7]:
                tall_panel(k*2.30,3.005,i,i+4.53,1.72)
            # A quatrefoil inset in the hand-polished warm facade.
            band(GOLD,k*2.29,67.76,.87,1.034,3.042,n=16)
            band(LIGHT,k*2.29,67.76,.59,.67,3.049,n=16)
            line(GOLD,[(k*2.29,66.27,3.052),(k*1.19,67.74,3.052),(k*2.29,69.22,3.052),(k*3.39,67.74,3.052),(k*2.29,66.27,3.052)],.13,.095)
    for side in [-1,1]:
        with place(x=x1,yaw=s*pi/2):
            if not low: tall_panel(side*1.47,.09,59,75.1,2.47)
            box(GOLD,side*2.86,65,.017,.17,22,.21)

def tower(ruin=False):
    section('Lancet' if not ruin else 'Breach')
    crown=42 if ruin else 62
    turned([STONE,MASON,DUSK,STONE],[(11,12),(22,12),(31,8),(crown-7,6.8),(crown,4.5)],n=12,phase=pi/12)
    if not ruin:
        for s in [-1,1]: blade_tip(s)
        # An open gap is readable against the sky all the way up the split.
        for y in [58.5,68.1]:
            box(DUSK,0,y,0,2,.47,1)
            box(LIGHT,0,y+.29,0,2,.14,1.08)
    for i in range(8):
        a=i*TAU/8
        offset=[0,-5,-3,-6,0,-5,-3,-6][i]
        top=60+offset if not ruin else 37+rnd(-3,7)
        with radial(a,0):
            blade([(11,0,7.2,15),(17,0,7.2,15),(22,0,6.94,12.5),(26,0,6.6,12.5),
                   (30,0,6.4,10.48),(top-3.7,0,5.12,8.49),(top,0,3.21,6.3)],6,broken=ruin)
            h=top-10
            if ruin: h=top-4.7
            for s in [-1,1]:
                # Stepped flying shoulders wrap the ribbed central pier.
                blade([(13,s*2.77,2.79,15.64),(17,s*2.77,2.79,15.64),(20.5,s*2.68,2.6,14.33),
                       (24,s*2.57,2.32,14.33),(26.63,s*2.47,2.24,12.8),
                       (h-2,s*2.25,1.42,10.1),(h,s*2.25,1.24,8.45)],3,grooves=False,broken=ruin)
            if not ruin:
                with place(yaw=pi/8):
                    blade([(14,0,3.54,15.8),(24,0,3.53,15.8),(26,0,3.2,14.1),
                           (31,0,3.2,13.95),(35,0,2.86,11.45),(48+offset,0,1.88,10.1),
                           (51+offset,0,.63,8.91)],4)
                    blade([(11,0,2.7,17.69),(22,0,2.7,17.65),(24,0,2.7,16.51),(31+offset,0,2.63,16.51),
                           (35+offset,0,.32,15.8)],3.25)
            if not low:
                for s in [-1,1]:
                    # Narrow leaf-gold reveals along the taller blade seams.
                    path=[(s*1.39,27,12.49),(s*1.26,30,10.56),(s*1.04,top-3.73,8.65)]
                    for p,q in zip(path,path[1:]):
                        poly(LIGHT,[p,(p[0]+.107,p[1],p[2]),(q[0]+.107,q[1],q[2]),q])

def pointed_arch(width,rise,steps):
    # Pointed lancet arch. The spring line is local y=0.
    return [(width*sin(a),rise*(.67*cos(a)+.33*(1-abs(sin(a))))) for a in
            [-pi/2+i*pi/steps for i in range(steps+1)]]

def arches(half,rise,depth,height,pitch,thickness,roof=False):
    """Open springing and mouldings shared by colonnades and viaducts."""
    n=4 if low else 10
    a=pointed_arch(half,rise,n)
    b=pointed_arch(half+thickness,rise+thickness,n)
    for side in [-1,1]:
        z=side*depth/2
        for i in range(n):
            q,p=b[i],b[i+1]
            outer=[(*a[i],z+side*.09),(*a[i+1],z+side*.09),(*p,z+side*.09),(*q,z+side*.09)]
            poly(GOLD,outer,out=(0,0,side))
            if not low:
                poly(LIGHT,[(*p,z+side*.09),(*q,z+side*.09),(*q,z),(*p,z)])
            poly(MASON,[(*q,z),(*p,z),(p[0],height,z),(q[0],height,z)],out=(0,0,side))
        if not low:
            poly(GOLD,[(-half-thickness,0,z),(-half-thickness,height,z),(-pitch*.5,height,z),(-pitch*.5,0,z)],out=(0,0,side))
            poly(GOLD,[(half+thickness,0,z),(half+thickness,height,z),(pitch*.5,height,z),(pitch*.5,0,z)],out=(0,0,side))
            box(LIGHT,0,rise+thickness*.67,z+side*.08,thickness*1.54,thickness*2.15,.14)
    for p,q in zip(a,a[1:]):
        poly(STONE,[(*p,depth*.5+.09),(*p,-depth*.5-.09),(*q,-depth*.5-.09),(*q,depth*.5+.09)])
    if roof:
        poly(MASON,[(-pitch*.5,height,depth/2),(pitch*.5,height,depth/2),
                    (pitch*.5,height,-depth/2),(-pitch*.5,height,-depth/2)])

def colonnade(radius,y,h,n,middle=False):
    turn=pi/n
    pitch=2*radius*tan(turn)
    r=radius/cos(turn)
    foot=y+.13*h
    crown=y+h*.88
    # The shadowed ambulatory is recessed behind a true open arcade.
    turned([MASON,GOLD,DARK,GOLD,MASON],[(y,r+.7),(y+.48,r+.7),(foot,r+.34),
        (foot+.05,r-1.61),(crown-.3,r-1.61),(crown,r+.53)],n,phase=turn)
    turned([STONE,GOLD,RELIEF,LIGHT],[(crown-.02,r+.03),(crown+.22,r+.56),
        (crown+.38,r+.54),(y+h-.21,r+.54),(y+h,r+.77)],n,phase=turn)
    for i in range(n):
        a=TAU*i/n
        with radial(a,radius,y):
            # Repeated niches in shadow help the architecture retain scale at range.
            half=pitch*.338
            archH=min(half*1.32,h*.348)
            rise=h*.81-archH-.23
            if low:
                box(STONE,0,h*.815,0,pitch+.05,h*.138,1.06)
            else:
                with place(y=rise):
                    arches(half,archH,1.10,h*.89-rise,pitch,pitch*.088)
                for s in [-1,1]:
                    box(DUSK,s*half,rise*.574,-.913,.09,rise*.77,.19)
            with place(x=pitch*.5,y=h*.115,yaw=turn):
                rad=pitch*.121
                if low:
                    box(MASON,0,h*.34,0,2*rad,h*.7,1.02)
                else:
                    stem=rise-h*.115
                    cutstone(STONE,0,.21,0,rad*2.86,.48,1.22,.107)
                    turned([GOLD,MASON,MASON,GOLD,LIGHT],[(.39,rad*1.34),(.56,rad),(.61,rad),
                           (stem-.3,rad*.87),(stem-.18,rad*1.28),(stem,rad*1.36)],n=8)
                    for s in [-1,1]:
                        box(LIGHT,s*rad*.48,(stem+.21)*.5,rad*.816,.052,stem-.78,.052)
                    box(GOLD,0,stem+.162,0,pitch*.36,.36,1.19)
    if not low:
        turned([GOLD,DUSK,LIGHT],[(y+h+.02,r+.66),(y+h+.18,r+.66),(y+h+.32,r+.53),(y+h+.44,r+.62)],n,phase=turn,cap=False)

def turrel(size):
    with place(scale=(size,size,size)):
        turned([STONE,GOLD,MASON,RELIEF,GOLD,STONE,LIGHT],
          [(0,1.49),(2.2,1.44),(2.6,1.28),(8.9,1.16),(9.78,1.16),(10.06,1.31),(13.8,.32),(14.95,.04)],6 if low else 10)
        if low:return
        for i in range(5):
            with radial(i*TAU/5,1.18):
                cutstone(GOLD,0,5.74,0,.54,6.8,.58,.12)
                box(DUSK,0,5.68,.304,.17,6.49,.03)
                blade([(8.75,0,.57,.21),(10.23,0,.57,.21),(13.79,0,.17,-.87)],.31,grooves=False)
        turned([DUSK,LIGHT],[(9.4,1.17),(9.56,1.55),(9.79,1.55)],10,False)

def dais():
    section('Podium')
    turned([STONE,GOLD,MASON,RELIEF,GOLD,MASON,LIGHT],[
        (-2,27.4),(.42,27.4),(.67,27.09),(4.66,27.09),(5.61,27.09),
        (5.71,27.42),(6.07,27.49),(6.35,27.61)],n=48,phase=pi/48)
    if not low:
        # Blind recesses chiseled into the outer retaining wall.
        for i in range(48):
            with radial(i*TAU/48,27.09):
                outline=[(-1.24,1.05),(1.24,1.05),(1.24,3.46),(0,4.46),(-1.24,3.46)]
                poly(shade(MASON,.39),[(x,y,.05) for x,y in outline])
                line(GOLD,[(x,y,.082) for x,y in outline],.092,.118)
                cutstone(STONE,1.77,2.49,0,.65,5.66,1.3,.142)
    colonnade(23.32,6.35,7.09,44)
    colonnade(18.37,13.44,6.35,40,True)
    # Curving staircase climbs to a smaller lantern chamber at the back.
    if not low:
        turned([MASON,LIGHT,MASON,RELIEF,LIGHT],[(18.8,16.92),(19.95,16.86),(20.14,16.72),
               (20.64,16.31),(21.23,16.31),(21.39,16.51)],32)
    for i in range(12):
        a=i*TAU/12+pi/12
        with radial(a,26.07,.31):
            cutstone(MASON,0,3.48,0,2.85,7.32,3.32,.43)
            cutstone(GOLD,0,6.22,0,3.11,.38,3.83,.51)
            with place(y=6.22): turrel([.98,1.38,1.09][i%3])
    # Main flight, gate buttresses and pitched relief panels.
    width=7.37
    with place(z=29.81):
        stages=[(.14,6.46,4.35),(6.46,13.56,4.33),(13.56,20.10,4.79)]
        d=0
        for start,end,length in stages:
            count=4 if low else 22
            for i in range(count):
                top=start+(end-start)*(i+1)/count
                mid=d-length*(i+.5)/count
                box(MASON,0,top*.5,mid,width,top,length/count+.012)
                if not low:box(LIGHT,0,top-.057,mid+length*.5/count,.99*width,.072,.073)
            for s in [-1,1]:
                with place(x=s*(width*.5+.48),yaw=pi/2):
                    x=-d
                    extrude(STONE,[(x,0),(x+length,0),(x+length,end+1.11),(x,start+1.11)],-.59,.59)
                    for h in [.62,1.05]:
                        line(GOLD,[(x,start+h,0),(x+length,end+h,0)],1.28,.127)
                cutstone(GOLD,s*(width*.5+.48),start+.68,d,1.51,1.76,1.38,.26)
            d-=length
        for side in [-1,1]:
            with place(x=side*4.32,y=19.4,z=d):turrel(.94)
    # Narrow upper arcade, set into the raised front of the spire.
    with place(y=20,z=15.66):
        box(DARK,0,2.57,-.21,6.82,5.2,1.58)
        with place(y=3.12,z=.73):
            arches(2,1.91,1.98,2.6,7,.46,True)
        for s in [-1,1]:
            box(MASON,2.58*s,1.56,.72,1.16,3.12,2.09)
            box(GOLD,2.58*s,3,.72,1.38,.35,2.12)
        box(LIGHT,0,5.81,.75,7.34,.27,2.46)

def great_ring(r,thickness):
    """A textured annular cross-section. The front frieze is chased with medallions."""
    n=32 if low else 84
    w=thickness
    profile=[(-.48,-.32),(-.48,.31),(-.39,.41),(-.30,.41),(-.267,.325),(.267,.325),(.31,.403),(.39,.403),(.48,.31),(.48,-.31),(.37,-.36),(-.48,-.32)]
    mats=[STONE,GOLD,LIGHT,GOLD,RELIEF,GOLD,LIGHT,GOLD,STONE,GOLD,DUSK]
    if low:
        profile=[(-.48,-.32),(-.48,.31),(.48,.31),(.48,-.32),(-.48,-.32)]
        mats=[STONE,GOLD,STONE,GOLD]
    for j,mat in enumerate(mats):
        def at(i,k):
            v,z=profile[k]
            return ((r+w*v)*cos(TAU*i/n),(r+w*v)*sin(TAU*i/n),z*w)
        repeat=round(TAU*r/(w*2.3))
        for i in range(n):
            u=i*repeat/n
            v=(i+1)*repeat/n
            poly(mat,[at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j)],[(u,0),(u,1),(v,1),(v,0)])
    for i in range(8):
        with place(r*cos(TAU*i/8),r*sin(TAU*i/8),0,rz=TAU*i/8,scale=(w,w,w)):
            if i%2==0:
                cutstone(MASON,0,0,0,1.85,.51,1.28,.26)
                cutstone(LIGHT,0,0,0,2.06,.21,1.34,.36)
                for s in [-1,1]:
                    cutstone(GOLD,0,s*.35,0,1.58,.11,1.12,.29)
                    cutstone(LIGHT,0,s*.48,0,1.28,.10,.95,.20)
            else:
                cutstone(GOLD,0,0,0,1.46,.27,1.07,.12)
                box(LIGHT,0,0,.58,1.55,.092,.13)
def rings():
    section('Meridian')
    with place(y=48,z=-2):
        great_ring(18.43,3.84)
    for s in [-1,1]:
        with place(x=s*18.21,y=23.59,z=-6.54,yaw=s*.07):
            great_ring(13.05,1.98)
        with place(x=s*16.44,y=14,z=-5.24):
            turrel(1.91)

def bridge():
    section('Causeway')
    start=24
    span=11.65
    height=6.41
    depth=5.72
    for i in range(3):
        x=start+span*i
        with place(x=x+span*.5,y=height-8.7):
            arches(4.61,5.71,depth,7.54,span,.41,True)
        with place(x=x+span*.5):
            box(MASON,0,height-.67,0,span,.99,depth+.35)
            box(GOLD,0,height-.14,0,span,.26,depth+.63)
            for s in [-1,1]:
                with place(z=s*depth*.49,yaw=pi if s<0 else 0):
                    box(STONE,0,height+.393,0,span,.83,.46)
                    box(GOLD,0,height+.91,0,span,.22,.59)
                    if not low:
                        wall_band(RELIEF,height-1.08,.33,.78,span)
                        for j in range(6):
                            t=span*((j+.5)/6-.5)
                            box(DARK,t,height+.45,.24,span/6-.2,.48,.05)
                            box(GOLD,t,height+.46,.265,span/6-.25,.39,.031)
        if i==0: continue
        with place(x=x):
            # Pointed tapered piers end in irregular corbels below the deck.
            length=19-i*3
            outline=[(-1.1,-2.32),(-1.34,-length),(-.61,-length-3.8),(.55,-length-1.1),(1.31,-length-.61),(1.1,-2.32)]
            extrude(STONE,outline,-2.88,2.88)
            box(GOLD,0,-2.4,0,2.84,.49,6.16)
            box(MASON,0,-2.03,0,2.69,.32,6.21)
            for s in [-1,1]:
                with place(z=s*depth*.5,yaw=pi if s<0 else 0):
                    blade([(-length-1.59,0,.33,.32),(-length+1,0,1.33,.61),(-2,0,1.29,.65),
                           (5.3,0,1.32,.65),(6.69,0,1.58,.89),(7,0,1.56,.71),(8.81,0,.21,.46)],.86)
                    if not low:
                        cutstone(GOLD,0,4.7,.35,1.64,.15,1.07,.14)
                        cutstone(LIGHT,0,-2.29,.35,1.42,.06,1.04,.14)
    # A sheared haunch exposes rough stones rather than a clean bounding box.
    with place(x=start+span*3):
        extrude(STONE,[(-1.21,-2.28),(-.98,-5.43),(-.23,-7.62),(.84,-4.32),(.59,-2.28)],-2.86,2.86)
        extrude(MASON,[(-.01,-2.31),(.79,-2.32),(1.24,1.92),(2.29,3.66),(3.07,4.29),(3.73,6.26),(-.01,6.26)],-2.86,2.86)
        box(GOLD,.81,6.31,0,3.82,.16,5.95)
        for s in [-1,1]:
            with place(z=s*2.78,yaw=pi if s<0 else 0):
                blade([(-5.86,0,.41,.34),(-2.49,0,1.24,.64),(6.39,0,1.35,.66),(9.48,0,.44,.33)],.86,broken=True)
        if not low:
            for j in range(14):
                with place(rnd(.59,2.33),rnd(3.6,5.94),rnd(-2.45,2.45),rx=rnd(-.5,.5),rz=rnd(-.77,.77)):
                    box(shade(STONE,rnd(.48,1.05)),0,0,0,rnd(.48,1.74),rnd(.6,1.07),rnd(.61,1.02))

def crag(w,h,d,spike=False,topsoil=False,rough=.28):
    """Riven limestone or basalt with an irregular crown and slumped axis."""
    n=5 if low else 8
    outline=[rnd(.81,1.08) for i in range(n)]
    layers=([(-.55,.4),(.15,1),(.47,.83)] if low else
            [(-.55,.41),(-.31,.68),(.24,1),(.43,.9),(.493,.75)])
    origin=rnd(-.32,.32)
    rows=[]
    for y,r in layers:
        if spike and y<0: r*=.42
        ring=[]
        for i,k in enumerate(outline):
            a=TAU*i/n+origin+rnd(-.05,.05)
            f=k*r*rnd(1-rough*.3,1+rough*.3)
            ring.append((sin(a)*w*f,(y+rnd(-rough*.43,rough*.43))*h,cos(a)*d*f))
        rows.append(ring)
    for j,(a,b) in enumerate(zip(rows,rows[1:])):
        for i in range(n):
            f=shade(ROCK,rnd(.61,.97)*(.61+j*.16))
            poly(f,[a[i-1],a[i],b[i]])
            poly(f,[a[i-1],b[i],b[i-1]])
    poly(shade(MOSS if topsoil else ROCK,rnd(.7,1.04)),rows[-1])
    poly(BASALT,rows[0][::-1])

def fissure(length,scale):
    x=0
    points=[]
    for i in range(11):
        points.append((x,-length*i/10))
        x+=rnd(-.94,.94)
    for i,((x,y),(u,v)) in enumerate(zip(points,points[1:])):
        w=(.34+sin(i*pi/11))*scale
        for f,br in [(1,.023),(.53,.11),(.21,.59),(.047,2.73)]:
            z=.11-.087*f
            poly(shade(MOLT,br),[(x-w*f,y,z),(u-w*f,v,z),(u+w*f,v,z),(x+w*f,y,z)])
        if i%3==1 and not low:
            dx=rnd(-2.1,2.1)
            poly(shade(MOLT,.72),[(x-.033,y,.056),(x+.033,y,.056),(x+dx,y-3.74,.064)])

def island():
    section('Keel')
    n=36 if low else 92
    deck=[0,7,15,25,28.4,31,33.3]
    h=[]
    for j,rad in enumerate(deck):
        row=[]
        for i in range(n):
            a=i*TAU/n
            r=rad+(sin(5*a)+sin(7*a)*.47+cos(9*a)*.42+rnd(-.48,.48))*(j/6)**2
            y=(sin(a*12)*.6+cos(a*26)*.4+rnd(-.32,.32))*(j/6)**4
            if j==6:y-=rnd(.1,1.4)
            row.append((r*sin(a),y,r*cos(a)))
        h.append(row)
    for j in range(len(h)-1):
        for i in range(n):
            a,b=h[j],h[j+1]
            mat=shade(MOSS if j<5 or rng.random()>.58 else ROCK,rnd(.73,1.08))
            poly(mat,[a[i],b[i-1],b[i]])
            if j:poly(mat,[a[i-1],b[i-1],a[i]])
    rows=[h[-1]]
    ridge=[rnd(.75,1.14) for i in range(n)]
    for j,(height,radius) in enumerate([(-2,33.8),(-5,32.4),(-12,32),(-19,27),(-27,23),(-32,17),(-38,11),(-46,6),(-53,.9)]):
        row=[]
        for i in range(n):
            a=i*TAU/n+.038*j
            r=radius*(1+(ridge[i]-1)*.68+.05*sin(7*a)+rnd(-.05,.05))
            row.append((r*sin(a)+j*.21,height+rnd(-1.46,1.08),r*cos(a)-j*.35))
        rows.append(row)
    for j,(top,bot) in enumerate(zip(rows,rows[1:])):
        for i in range(n):
            mat=shade(ROCK,(.96-.047*j)*rnd(.78,1.03))
            poly(mat,[top[i],bot[i],bot[i-1]])
            poly(mat,[top[i],bot[i-1],top[i-1]])
    poly(BASALT,rows[-1][::-1])
    for i in range(29 if low else 69):
        a=TAU*i/(29 if low else 69)
        height=rnd(7,27)
        with radial(a,rnd(28.5,31.6),-.46*height-rnd(1.6,3.1)):
            with place(rx=rnd(.07,.34),rz=rnd(-.27,.27)):
                crag(rnd(2.1,5),height,rnd(2.88,5.7),True,topsoil=rng.random()>.48,rough=.14)
    for i in range(15 if low else 48):
        a=TAU*i/(15 if low else 48)
        height=rnd(9,25)
        with radial(a,rnd(11.2,26.7),rnd(-33,-18)):
            with place(rx=rnd(.14,.52),rz=rnd(-.34,.31)):
                crag(rnd(3,6.12),height,rnd(3.41,6.71),True)
    if not low:
        for i in range(125):
            u=rnd(.34,2.61)
            a=rnd(0,TAU)
            if min(abs(sin(a)),abs(cos(a)))<.13: continue
            with radial(a,rnd(27.8,33.46),rnd(-.67,-.19)):
                crag(u,u*rnd(.9,1.84),u*.76,topsoil=rng.random()>.75)
        # Tumbled rocks, lit from within by fractures in the suspended island.
        for i in range(69):
            d=rnd(.2,1.42)
            with radial(rnd(0,TAU),rnd(26,35),rnd(-42,-6)):
                with place(rz=rnd(-1,1)):
                    crag(d,d*1.7,d)
    for a in [.23,2.34,4.29,5.34]:
        with radial(a,33.24,-3.9):
            with place(rx=.34,rz=rnd(-.4,.4)):
                fissure(rnd(12,23),rnd(.49,1.44))

# Bake a short-range hemispherical visibility term into glTF vertex colours.
# Every point uses the same stratified directions, avoiding random dark speckles.
def build_tree(breach):
    points,tris=[],[]
    for key,batch in parts.items():
        if key==('Lancet' if breach else 'Breach'):continue
        for mat,(vs,faces,_,_,_) in batch.items():
            if mat==MOLT:continue
            first=len(points)
            points.extend(vs)
            for f in faces:
                for j in range(2,len(f)):
                    tris.append((f[0]+first,f[j-1]+first,f[j]+first))
    return BVHTree.FromPolygons(points,tris,all_triangles=True)

def bake(block,mat,data,tree):
    vs,faces,uv,bright,_=data
    mesh=bpy.data.meshes.new(block.name+'_'+mat)
    mesh.from_pydata([(v.x,-v.z,v.y) for v in vs],[],faces)
    mesh.update()
    surface=mesh.uv_layers.new(name='Stonecutting')
    surface.data.foreach_set('uv',[coord for pair in uv for coord in pair])
    ao=mesh.color_attributes.new(name='Shade',type='BYTE_COLOR',domain='CORNER')
    samples=5 if low else 13
    cast=not DRAFT and mat!=MOLT
    dots={}
    colors=[]
    for i,f in enumerate(faces):
        verts=[vs[j] for j in f]
        amount=bright[i]
        normal=(verts[1]-verts[0]).cross(verts[2]-verts[0]).normalized()
        if mat==MOLT:amount=min(amount,.97)
        if cast:
            a=normal.orthogonal().normalized()
            b=normal.cross(a)
            dirs=[]
            for q in range(samples):
                t=(q+.5)/samples
                angle=q*2.39996
                d=normal*sqrt(1.-t)+(a*cos(angle)+b*sin(angle))*sqrt(t)
                dirs.append(d)
            key=tuple(round(c*16) for c in normal)
            origin=sum(verts,Vector())/len(verts)
        for j in f:
            f0=amount
            if cast:
                cache=(j,key)
                if cache not in dots:
                    p=vs[j].lerp(origin,.084)+normal*.063
                    total=0
                    for d in dirs:
                        _,_,_,dist=tree.ray_cast(p,d,10.5)
                        if dist is not None:total+=(1-dist/11.6)
                    dots[cache]=.17+.83*(1-total/samples)**1.55
                f0*=dots[cache]
            # Warm high points and slightly cooler shadows, all stored as linear light.
            colors.extend((min(1.,f0),min(1.,f0),min(1.,f0),1.))
    ao.data.foreach_set('color',colors)
    mesh.validate()
    obj=bpy.data.objects.new('SM_'+block.name+'_'+mat,mesh)
    scene.collection.objects.link(obj)
    obj.parent=block
    mesh.materials.append(materials[mat])
    return sum(len(f)-2 for f in faces)

materials={}
for name in samples:
    m=bpy.data.materials.new('Citadel_'+name)
    materials[name]=m
    m.use_nodes=True
    shader=m.node_tree.nodes.get('Principled BSDF')
    shade_node=m.node_tree.nodes.new('ShaderNodeVertexColor')
    shade_node.layer_name='Shade'
    shade_node.location=(-280,300)
    m.node_tree.links.new(shade_node.outputs['Color'],shader.inputs['Base Color'])
    shader.inputs['Roughness'].default_value={GOLD:.36,RELIEF:.43,MASON:.68}.get(name,.91)
    shader.inputs['Metallic'].default_value={GOLD:.64,RELIEF:.48,MASON:.093}.get(name,.03)

wards='--wards' in sys.argv
kit='wards' if wards else 'citadel'
if wards:
    sys.path.insert(0,str(ROOT/'art'))
    import wards as district
for low in [False,True]:
    parts={}
    rng.seed(176)
    if wards:
        district.build(sys.modules[__name__])
    else:
        island()
        dais()
        tower()
        rings()
        bridge()
        tower(ruin=True)
    print('Assembled meshes',low,time.monotonic()-START,flush=True)
    main=build_tree(False) if not (DRAFT or wards) else None
    ruin=build_tree(True) if not (DRAFT or wards) else None
    for label,batch in parts.items():
        if wards and not DRAFT:
            # These are separate modules. Bake each without the other two at the origin.
            all_parts=parts
            parts={label:batch}
            main=build_tree(False)
            parts=all_parts
        block=bpy.data.objects.new(label+('Far' if low else ''),None)
        scene.collection.objects.link(block)
        block.empty_display_size=1
        triangles=sum(bake(block,mat,data,ruin if label=='Breach' else main) for mat,data in batch.items())
        print(block.name,triangles,len(batch),'draws',round(time.monotonic()-START,2),flush=True)
    del main,ruin

bpy.ops.export_scene.gltf(filepath=str(ROOT/'art/source'/(kit+'.glb')),export_format='GLB',export_yup=True,
                          export_vertex_color='ACTIVE',export_all_vertex_colors=False)

# Pack the texture sources in the editable scene. Runtime reuses the public maps.
for name,m in materials.items():
    tree=m.node_tree
    shader=tree.nodes.get('Principled BSDF')
    src=next(n for n in tree.nodes if n.type=='VERTEX_COLOR')
    src.location=(-661,453)
    mul=tree.nodes.new('ShaderNodeMixRGB')
    mul.blend_type='MULTIPLY'
    mul.inputs[0].default_value=1
    mul.location=(-272,384)
    tree.links.new(src.outputs['Color'],mul.inputs[1])
    tree.links.new(mul.outputs['Color'],shader.inputs['Base Color'])
    if name==MOLT:
        mul.inputs[2].default_value=(.62,.22,.98,1)
        tree.links.new(mul.outputs['Color'],shader.inputs['Emission Color'])
        shader.inputs['Emission Strength'].default_value=3.
        continue
    prefix={MOSS:'citadel-lichen',ROCK:'temple-cliff',MASON:'citadel-masonry',GOLD:'citadel-brass',RELIEF:'citadel-chased'}[name]
    for normal in [False,True]:
        path=ROOT/'public'/(prefix+('-n' if normal else '')+'.webp')
        if not path.is_file():continue
        image=bpy.data.images.load(str(path))
        image.pack()
        node=tree.nodes.new('ShaderNodeTexImage')
        node.image=image
        node.location=(-680,-29 if not normal else -405)
        if normal:
            image.colorspace_settings.name='Non-Color'
            bump=tree.nodes.new('ShaderNodeNormalMap')
            bump.location=(-297,-340)
            tree.links.new(node.outputs['Color'],bump.inputs['Color'])
            tree.links.new(bump.outputs[0],shader.inputs['Normal'])
        else:tree.links.new(node.outputs['Color'],mul.inputs[2])
for o in scene.objects:
    if o.type=='EMPTY' and (o.name.endswith('Far') or o.name=='Breach'):
        for piece in o.children:
            piece.hide_set(True)
            piece.hide_render=True
# Editable source is the hero arrangement. The runtime adds a mirrored causeway.
if wards:
    for label,x in [('Ward',-105),('Altar',95),('Solstice',160)]:
        for suffix in ('','Far'):bpy.data.objects[label+suffix].location.x=x
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=155
        area.spaces.active.clip_end=2000
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art'/(kit+'.blend')),compress=True)
