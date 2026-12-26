"""Living Wilds · Ridge of the Sun. Run with Blender in background mode.
Metres, local +Z faces the viewer after glTF export. UV stores the finish
index and individual stone value. The game projects scans in world space.
"""
import bpy, math, random, sys
from pathlib import Path
from math import sin, cos, pi
from mathutils import Vector

root=Path(__file__).resolve().parent
out=root/'assets'/'andes.glb'
scene=root/'RidgeOfTheSun.blend'
if (scene.exists() or out.exists()) and '--rebuild-ridge' not in sys.argv:
    raise RuntimeError('Supply --rebuild-ridge to rebuild this library')
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(2048)
u=rng.uniform
verts=[]; faces=[]; tags=[]
materials=[]
for label,c in [('Andesite',(.37,.32,.24)),('Joint',(.073,.058,.036)),('High pasture',(.16,.245,.054)),('Sun alloy',(.66,.36,.09)),('Basalt',(.17,.19,.17)),('Cut rock',(.265,.25,.201)),('Dark opening',(.015,.017,.013)),('Jade course',(.07,.17,.135))]:
    m=bpy.data.materials.new(label);m.diffuse_color=(*c,1)
    if label=='Sun alloy': m.metallic=.78
    materials.append(m)
collection=bpy.data.collections.new('01 • Survey modules')
bpy.context.scene.collection.children.link(collection)
def face(points,k=0,t=1):
    idx=len(verts)
    verts.extend((x,-z,y) for x,y,z in points)
    faces.append(tuple(range(idx,idx+len(points))))
    tags.append((k,t))
def emit(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(verts,[],faces)
    obj=bpy.data.objects.new(name,mesh)
    collection.objects.link(obj)
    for m in materials: mesh.materials.append(m)
    uv=mesh.uv_layers.new(name='Finish and value')
    for f,(k,t) in zip(mesh.polygons,tags):
        f.material_index=k
        for i in f.loop_indices: uv.data[i].uv=(k,1-t)
    idx=len(collection.objects)-1
    obj.location=((idx%4)*66,-(idx//4)*62,0)
    obj.select_set(True)
    mesh.update()
    print(name,len(mesh.polygons))
    verts.clear();faces.clear();tags.clear()

# A slightly proud inset face with a chipped chamfer around every joint.
def cut(poly,z,depth,k=0,t=1,bevel=0,closed=True):
    front=[(x,y,z) for x,y in poly]
    back=[(x,y,z-depth) for x,y in poly]
    if bevel:
        cx=sum(p[0] for p in poly)/len(poly);cy=sum(p[1] for p in poly)/len(poly)
        inner=[(x+min(.17,bevel/max(.001,abs(x-cx)))*(cx-x),y+min(.17,bevel/max(.001,abs(y-cy)))*(cy-y),z+bevel) for x,y in poly]
        face(inner,k,t)
        for i in range(len(poly)):
            face([front[i-1],front[i],inner[i],inner[i-1]],k,t*.77)
    else: face(front,k,t)
    if closed:
        face(back[::-1],k,t*.83)
        for i in range(len(poly)):
            face([front[i-1],back[i-1],back[i],front[i]],k,t*(1 if i==3 else .83))
def box(x,y,z,w,h,d,k=0,t=1,b=0):
    cut([(x-w/2,y),(x+w/2,y),(x+w/2,y+h),(x-w/2,y+h)],z+d*.5,d,k,t,b)
def band(x,y,z,w,h,k=3,depth=.13):
    box(x,y,z,w,h,depth,k,1,.018)
def masonry(x,y,z,w,h,n,m,rich=True):
    # Continuous, jittered transverse joints. Adjacent blocks share their
    # sloped edge, with occasional keys cut across the middle of the course.
    box(x,y,z-.33,w,h,.57,1)
    # A continuous piecewise-linear seam shared by both adjoining courses.
    # Include each bend in both polygons, even when the head joints stagger.
    span=max(1,round(w/2.8))
    def knot(j,i):
        a=x+w*(i/span-.5)
        return y+j*h/n+(0 if j in (0,n) else .14*sin(1.24*a+3.77*j)+.062*cos(2.82*a+j))
    def edge(j,a):
        t=(a-x+w*.5)*span/w
        i=min(span-1,max(0,math.floor(t)))
        return knot(j,i)+(t-i)*(knot(j,i+1)-knot(j,i))
    def bends(j,left,right):
        if j in (0,n): return []
        return [(a,knot(j,i)) for i in range(1,span)
                if left+.055<(a:=x+w*(i/span-.5))<right-.055]
    for j in range(n):
        count=m+(j%3==1)
        joints=[]
        for i in range(count+1):
            mid=x-w*.5+w*(i/count)
            if i in (0,count): lo=hi=mid
            else:
                mid+=u(-.21,.21)*w/count
                tilt=u(-.155,.155)*w/count
                lo=mid-tilt;hi=mid+tilt
            a=(lo,edge(j,lo));c=(hi,edge(j+1,hi))
            if rich and i not in (0,count) and rng.random()<.46:
                b=(mid+u(-.16,.16),y+(j+u(.33,.67))*h/n)
                joints.append([a,b,c])
            else: joints.append([a,c])
        for left,right in zip(joints,joints[1:]):
            foot=bends(j,left[0][0],right[0][0])
            head=bends(j+1,left[-1][0],right[-1][0])
            poly=left[:1]+foot+right+head[::-1]+left[:0:-1]
            cx=sum(a for a,b in poly)/len(poly);cy=sum(b for a,b in poly)/len(poly)
            poly=[(a+(cx-a)*.011,b+(cy-b)*.017) for a,b in poly]
            cut(poly,z+u(.006,.064),.12,0,u(.735,1.09),u(.022,.054) if rich else .024,False)
def disc(x,y,z,r):
    def arc(t,a):return (x+cos(t)*a*r,y+sin(t)*a*r)
    for i in range(32):
        t=i*pi/16
        ray=[arc(t-.076,.62),arc(t-.032,.96 if i%2 else 1.12),arc(t+.032,.96 if i%2 else 1.12),arc(t+.076,.62)]
        cut(ray,z,.12,3,.91 if i%2 else 1.24,.012)
    for j,(rad,k) in enumerate([(.76,4),(.69,3),(.615,1),(.56,3),(.47,7),(.36,3)]):
        cut([arc(i*pi/24,rad) for i in range(48)],z+.016+j*.052,.19,k,1,.027)
    for i in range(16):
        a,b=arc(i*pi/8,.42)
        box(a,b,z+.25,.045*r,.045*r,.12,3)
def doorway(x,y,z,w,h,gold=False):
    # Black recess behind paired battered jambs and projecting lintel.
    for i,(s,k) in enumerate([(1.45,4),(1.32,0),(1.12,3 if gold else 1),(1,6)]):
        a=w*s*.5;b=a*.716
        top=y+h+(s-1)*w*.51
        cut([(x-a,y),(x+a,y),(x+b,top),(x-b,top)],z+[.19,.29,.33,.345][i],.38,k,1,.018)
    box(x,y+h+.18*w,z+.22,w*1.42,.16*w,.56,0,.9,.044)
    box(x,y-.15,z+.17,w*1.54,.16,.58,4)
def fret(x,y,z,w,count):
    for j in range(count):
        a=x+w*((j+.5)/count-.5)
        for i in range(3):
            box(a,y+i*.145,z,w/count*(.84-i*.222),.155,.18,3 if j%3==1 else 4,1,.015)

# Battered, grass-topped banks and the flights linking them.
for variant in range(2):
    box(0,-3.9,-3.99,12,7.76,7.56,4)
    masonry(0,-1.55,0,12,5.33,5,7+variant,True)
    box(0,3.76,-3.72,12,.31,7.76,2)
    for j in range(9):
        box((j-4)*1.333,3.69,.054,1.31,u(.28,.41),.54,0,u(.65,.94),.04)
    emit('anden'+str(variant))
for i in range(20):
    box(0,i*.2,-i*.322,5.92,.225,.414,0,u(.68,1.03),.029)
    if i%5==0:box(0,i*.2,-i*.322+.21,5.93,.079,.084,4)
for s in (-1,1):
    for i in range(5):box(s*3.14,i*.8,-i*1.288-.47,.52,1.16,1.34,0,.92,.07)
emit('flight')
# Houses with steep, open gables, stone roof pins and a central portal.
for mode in range(2):
    w=10 if mode==0 else 14
    box(0,-.45,0,w+.65,.65,6.54,4)
    for sign in [-1,1]:
        x=(w+1.9)*.25*sign
        masonry(x,0,3,w/2-.95,4.08,4,3,False)
        a=sign*w*.5
        box(a-sign*.37,0,0,.74,4.01,6,0)
        tri=[(a,4,-3),(a,4,3),(a,7.37,0)]
        face(tri,0);face([(xx-.58*sign,yy,zz) for xx,yy,zz in tri][::-1],0)
        for side in [-1,1]:
            for i in range(5):
                box(a-sign*.18,3.96+i*.63,side*(2.75-i*.55),1.19,.43,.58,4)
        cut([(sign*.94,0),(sign*.61,3.08),(sign*1.14,3.08),(sign*1.4,0)][::sign],3.21,.77,0,1,.055)
        doorway(x,1.14,3,.96,1.49)
    box(0,0,-2.81,w,4.12,.4,0)
    box(0,3.07,2.89,2.84,1.02,.75,0,.98,.045)
    if mode:
        for s in [-1,1]:
            face([(-w*.5,3.88,3.21*s),(w*.5,3.88,3.21*s),(w*.5,7.32,0),(-w*.5,7.32,0)],2,.75)
    emit('kancha'+str(mode))
# A high ceremonial hall with a recessed three-window front and sun boss.
box(0,-1,0,21,2,12,4)
box(0,1,-1,19,8.4,9,0)
masonry(0,.81,4.5,19.5,8.5,7,10)
for i in [-2,-1,0,1,2]:
    doorway(i*3.78,1 if not i else 2.49,4.51,2.46 if not i else 1.82,5.1 if not i else 3.22,i==0)
    for j in range(5):
        box(i*3.98,9.71+j*.73,-.4,3.93-j*.33,.72,10-j*.88,0,u(.76,1),.05)
for i in range(3):box(0,8.68+i*.4,0,20+i*.55,.41,10.66+.43*i,4 if i==1 else 0,.92,.053)
band(0,8.91,5.69,20.48,.121)
fret(0,7.28,4.66,18.8,16)
disc(0,7.78,5.22,1.57)
emit('sunHall')
# Full road gateway. A recessed stepped throat frames the distant ridge.
for s in (-1,1):
    x=s*11.43
    box(x,-4,-2,10.4,16,5.32,4)
    masonry(x,-1,.78,10.4,13,10,5)
    for step in range(3):
        box(s*12,11.86+step*1.12,-2,11.42-step*.83,1.14,6.27-step*.58,0,1,.09)
    for i in range(3):
        a=6.96-i*.44;b=5.88-i*.34
        cut([(s*a,-.35),(s*(a+1.68),-.35),(s*(b+1.68),8.85),(s*b,8.85)][::s],1.07+i*.43,2,4 if i==1 else 0,.91,.076)
        if i==2:cut([(s*(a+.23),0),(s*(a+.39),0),(s*(b+.39),8.9),(s*(b+.23),8.9)][::s],2.08,.27,3,1,.022)
    doorway(s*11.36,.52,.85,2.44,5.31)
    disc(s*11.36,8.86,1,1.26)
box(0,8.33,-1,15,7.64,6.06,4)
masonry(0,8.65,2.09,15,6.78,5,7)
for i in range(3):
    box(0,8.26+i*.39,2.08,16.8-i*.54,.39,1.2,4 if i==1 else 0,1,.055)
    box(0,15.1+i*.59,-.17,19-i*1.34,.6,6.14,0,.96,.093)
band(0,8.78,2.72,15.36,.127)
for s in (-1,1):fret(5.68*s,11.23,2.22,5.62,6)
disc(0,12.25,2.52,2.54)
emit('solarGate')

# Cut a real opening with battered jambs, deep reveals and a recessed boss.
masonry(0,-1,0,6,2.03,2,4)
masonry(0,5.37,0,6,3.14,3,4)
for s in (-1,1):
    masonry(2.31*s,1,0,1.38,4.39,4,1)
    cut([(s*1.23,1),(s*1.65,1),(s*1.65,5.37),(s*.82,5.37)][::s],.22,1.39,0,.97,.063)
    cut([(s*1.36,1.23),(s*1.43,1.23),(s*1.05,5.24),(s*.98,5.24)][::s],.301,.14,7,1,.012)
box(0,1.01,-1.21,3.32,4.52,.28,6)
box(0,1,-.37,3.54,.27,1.66,4,1,.063)
box(0,5.22,-.37,3.75,.54,1.75,0,.81,.053)
band(0,5.39,.53,3.21,.073)
disc(0,3.49,-1,.79)
for j in range(5):box(-2.72,j*1.56,0,1.11,1.55,1.27,0,.88,.06)
for j in range(4):box(0,6.8+j*.49,.23*j,6,.52,.74+.46*j,0,.88,.044)
fret(0,6.12,.08,4.13,5)
emit('recess')
for i in range(4):
    box(0,8.31,-2.25+i*1.5,14,2,1.53,4,u(.62,.94),.048)
box(0,7.84,2.57,12.1,.62,.93,0,.81,.069)
band(0,7.97,3.04,10.47,.095)
emit('corbel')
# Ceremonial crossing between the two sides of the saddle. Long sloping
# abutments, shelves seated into each other and a narrower cap course.
for s in (-1,1):
    for j in range(4):
        x=s*(14.55+.42*j)
        box(x,-4+j*3.85,0,11.42-j*.83,3.93,8.38,4)
        masonry(x,-4+j*3.85,4.29,11.42-j*.83,3.88,4,6)
    for j in range(5):
        w=9.52+j*.96
        box(s*(20.4-w*.5),11.35+.71*j,0,w,.77,8.55,0,.97,.068)
    for i in range(5):
        x=s*(8.86+i*4.83)
        box(x,17.13,0,1.55,3.58,4.52,4)
        box(x,20.44,0,2.18,.73,4.91,0,1,.09)
        box(x,21.11,0,5.13,.97,5.04,0,.84,.084)
        box(x,21.99,0,5.22,.42,5.53,4)
    doorway(s*15.11,3.96,4.45,2.52,5.32)
    disc(s*15.11,12.91,4.45,1.19)
for j in range(3):
    box(0,14.93+j*.79,0,62,.8,8.92-.38*j,4 if j==1 else 0,.94,.061)
band(0,16.02,4.33,37.8,.147)
for i in range(13):
    box((i-6)*1.28,17.22,3.59,1.24,.93,1.29,0,u(.7,1),.062)
box(0,15.51,4.29,5,3.82,.7,4)
disc(0,17.61,4.81,2.19)
emit('crossing')
# Angular outcrops with staggered shoulders and vegetated benches.
for variant in range(2):
    prev=None
    n=21
    for j in range(13):
        h=[-5,0,1,3.6,4,4.5,6.1,6.5,7,8.6,9.3,9.9,10][j]
        radius=[1.1,1,.97,.94,.88,.72,.76,.67,.61,.51,.395,.223,.014][j]
        ring=[]
        for i in range(n):
            a=i*2*pi/n
            r=radius*(1+.15*sin(a*4+variant+h*.12)+.096*cos(a*7-h*.084)+u(-.064,.064))
            ring.append((r*cos(a)*5+h*.12,r*.61*sin(a*6)+h+u(-.18,.18),r*sin(a)*5))
        if prev:
            for i in range(n):
                for tri in [[prev[i-1],ring[i-1],ring[i]],[prev[i-1],ring[i],prev[i]]]:
                    face(tri,2 if j in (5,8,12) else 5,u(.73,1.07))
        prev=ring
    emit('spine'+str(variant))
bpy.ops.wm.save_as_mainfile(filepath=str(scene),compress=True)
# The runtime uses a single shared material and reads the UV tags.
bpy.ops.export_scene.gltf(filepath=str(out),use_selection=True,export_apply=True,export_materials='NONE',export_texcoords=True,export_yup=True)
