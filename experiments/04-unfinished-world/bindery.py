"""Editable paper kit, in metres. From this directory use Blender --background --factory-startup --python bindery.py"""
import bpy, math, random
from math import pi,sin,cos
from pathlib import Path
from mathutils import Vector
here=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.unit_settings.system='METRIC'
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(2048)
mat=bpy.data.materials.new('Unbleached stock')
mat.use_nodes=True
nt=mat.node_tree
vc=nt.nodes.new('ShaderNodeVertexColor')
vc.layer_name='Letterpress'
nt.links.new(vc.outputs[0],nt.nodes.get('Principled BSDF').inputs['Base Color'])
def family(name):
    global collection
    collection=bpy.data.collections.new(name)
    sc.collection.children.link(collection)
verts=[]; faces=[]; tones=[]
def panel(points,c):
    faces.append(tuple(range(len(verts),len(verts)+len(points))))
    verts.extend((x,-z,y) for x,y,z in points)
    tones.append(c)
def finish(name,x,z):
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces)
    me.update()
    me.materials.append(mat)
    uv=me.uv_layers.new(name='Stock metres')
    col=me.color_attributes.new(name='Letterpress',type='FLOAT_COLOR',domain='CORNER')
    for f,c in zip(me.polygons,tones):
        axis=max(range(3),key=lambda i:abs(f.normal[i]))
        for i in f.loop_indices:
            a,b,h=verts[me.loops[i].vertex_index]
            uv.data[i].uv=((b if axis==0 else a)/2.5,(b if axis==2 else h)/2.5)
            col.data[i].color=(c,c**1.08,c**1.17,1)
    obj=bpy.data.objects.new(name,me)
    collection.objects.link(obj)
    obj.location=(x,-z,0)
    verts.clear();faces.clear();tones.clear()
def plate(path,z,t,c):
    a=[(x,y,z+t/2) for x,y in path];b=[(x,y,z-t/2) for x,y in path]
    panel(a,c);panel(b[::-1],c*.86)
    for i in range(len(a)):
        panel([a[i-1],b[i-1],b[i],a[i]],c*.63)
def box(x,y,z,w,h,d,c):
    plate([(x-w/2,y-h/2),(x+w/2,y-h/2),(x+w/2,y+h/2),(x-w/2,y+h/2)],z,d,c)
def slat(a,b,z,w,t,c):
    x,y=a;r,s=b
    k=w*.5/math.hypot(r-x,s-y);u=(y-s)*k;v=(r-x)*k
    plate([(x-u,y-v),(r-u,s-v),(r+u,s+v),(x+u,y+v)],z,t,c)
def disk(x,y,z,r,t,c,n=24):
    plate([(x+r*cos(i*pi*2/n),y+r*sin(i*pi*2/n)) for i in range(n)],z,t,c)
def seam(x,y,z,k=1):
    slat((x-.14*k,y-.58*k),(x+.14*k,y+.58*k),z,.49*k,.026,.99)
    for j in [-1,1]:
        slat((x-.13*k,y+.28*j*k),(x+.13*k,y+.25*j*k),z+.018,.037*k,.018,.08)
def trim(y,w,d):
    box(0,y-.19,0,w-.15,.19,d-.1,.22)
    box(0,y,0,w,.22,d,.97)
    # Exposed folded flute at the cut front edge.
    for j in range(int(w*4)):
        x=-w/2+.25*j
        panel([(x,y-.085,d/2+.008),(x+.125,y+.066,d/2+.009),(x+.25,y-.085,d/2+.008)],.29)
def windows(y,n,w,z):
    for i in range(n):
        x=(i-(n-1)*.5)*w/n
        for a,c,h in [(0,.22,1.45),(.032,.99,1.25),(.058,.07,1.06)]:
            r=h*.32
            plate([(x-r,y-.58),(x+r,y-.58),(x+r,y+h-.75),(x,y+h-.46),(x-r,y+h-.75)],z+a,.046,c)
        box(x,y-.6,z+.12,1.14,.1,.26,.96)
        box(x,y,z+.105,.055,1.15,.04,.77)
def spire(y,w,h,c):
    for j in range(8):
        a=j*pi/4;b=(j+1)*pi/4
        panel([(w*cos(a),y,w*sin(a)),(0,y+h,0),(w*cos(b),y,w*sin(b))],c*(1 if j%2 else .78))
    box(0,y+h+.42,0,.08,1.14,.08,.11)
    disk(0,y+h+.98,0,.14,.11,.28,8)
def clock(y,z,r):
    for i,(k,c) in enumerate([(1,.16),(.94,1),(.84,.27),(.78,.98)]):
        disk(0,y,z+.058*i,r*k,.1,c)
    for i in range(12):
        a=i*pi/6
        slat((r*.55*cos(a),y+r*.55*sin(a)),(r*.73*cos(a),y+r*.73*sin(a)),z+.25,.066,.024,.1)
    for a,h in [(1.21,.62),(2.71,.45)]:
        slat((0,y),(r*h*cos(a),y+r*h*sin(a)),z+.26,.094,.025,.05)
family('01   •   Folded streets')
for k,(name,w,d,n) in enumerate([('Gable',6,4,2),('Press',8,5,3),('Belfry',4.8,4.8,5),('Abbey',7,5,3)]):
    h=2.8*n
    box(0,h/2-.54,0,w,h+1.08,d,.76)
    for sign in [-1,1]:
        x=sign*(w/2-.22)
        box(x,h/2,d*.5,.33,h,.34,.98)
        box(x,h/2,-d*.5,.38,h,.28,.86)
        for i in range(n):
            for z in (-1,1):
                box(sign*(w/2+.01),i*2.8+1.45,z,.05,1.35,.66,.17)
    for j in range(n):
        if k!=3 or not j: windows(1.3+j*2.8,2 if k==2 else 3,w-.9,d*.5)
        box(0,j*2.8+.14,0,w+.26,.27,d+.23,.45)
        box(0,j*2.8+.29,0,w+.32,.095,d+.31,.99)
    trim(h,w+.68,d+.54)
    seam(w*.37,2.91,d/2+.19)
    seam(-w*.42,h-.27,d/2+.3)
    # Creased corner flaps, a taped joint and a cut portal.
    for sign in [-1,1]:
        x=(w*.5-.28)*sign
        for i in range(1,n):
            y=2.8*i+.82
            plate([(x-.24,y+.62),(x+.23,y+.42),(x+.23,y-.38),(x-.24,y-.48)],d*.5+.246,.052,.98)
            slat((x-.11,y+.16),(x+.13,y+.16),d*.5+.28,.05,.04,.125)
        box(x,.94,d*.5+.24,.57,2.2,.24,.54)
    box(0,.92,d*.5+.26,2.04,2.1,.37,.96)
    box(0,.97,d*.5+.48,1.58,1.98,.11,.19)
    box(0,1.03,d*.5+.55,.08,2.01,.08,.66)
    slat((-1.28,2.22),(1.28,2.22),d*.5+.34,.15,1.4,.42)
    for j in range(3):
        box(0,.08+.11*j,d*.5+.91-.22*j,2.8-.19*j,.18,.42,.91 if j%2 else .54)
    if k==0 or k==3:
        peak=h+w*.45
        plate([(-w/2,h),(w/2,h),(0,peak)],0,d,.86)
        for sign in [-1,1]:
            slat((sign*(w*.5+.42),h-.28),(0,peak+.14),0,.32,d+.9,.34)
            slat((sign*(w*.5+.42),h-.28),(0,peak+.14),d/2+.48,.085,.09,.97)
        if k==0:
            disk(0,h+.92,d/2+.04,.53,.18,.23)
            box(1.86,h+1.3,-.71,.69,2.6,.83,.5)
        else:
            for i,(r,c) in enumerate([(2.58,.41),(2.37,.95),(2.13,.1)]):disk(0,5.5,2.6+i*.072,r,.18,c)
            for j in range(16):
                a=j*pi/8
                slat((0,5.5),(2.16*cos(a),5.5+2.16*sin(a)),2.85,.12,.1,.9)
                disk(1.54*cos(a),5.5+1.54*sin(a),2.93,.23,.08,.88,6)
            clock(h+1.18,2.51,1.04)
            for sign in [-1,1]:
                box(3.35*sign,5.1,2.66,.48,10.24,.57,.86)
                plate([(sign*3.35-.67,10),(sign*3.35+.67,10),(sign*3.35,13.78)],2.66,1,.44)
    if k==1:
        for j in range(4):
            x=-3.9+j*2
            plate([(x,h),(x+2,h),(x+2,h+1.66)],0,d,.64)
            slat((x,h),(x+2,h+1.66),0,.14,d+.29,.29)
        box(-2.7,h+2,-1,.85,4,.85,.35)
    if k==2:
        box(0,h+2.1,0,4.24,4.12,4.24,.84)
        clock(h+2.12,2.16,1.92)
        trim(h+4.27,5.2,5.24)
        spire(h+4.35,3.16,6.3,.48)
    finish(name,-22+k*10,0)
family('02   •   Scenery')
for j in range(10):
    a=j*2*pi/10;b=(j+1)*2*pi/10
    panel([(cos(a)*7,-1,sin(a)*6),(.84,9,.3),(cos(b)*7,-1,sin(b)*6)],rng.uniform(.61,.99))
finish('Peak',25,0)
for k in range(4):
    path=[(-6,-1),(6,-1),(6,2.4), (4.64,3.55),(4.35,3.19),(1,7.85),(-.27,6.6),(-.58,6.67),(-3,3.57),(-4,4.29),(-6,1.96)]
    plate([(x,y-k*.33) for x,y in path],k*.18,.16,.6+k*.12)
finish('Layers',40,0)
# Pencil shafts made from rolled stock, hexagonal ferrules and sharpened graphite.
for i in range(6):
    def vertex(j,y,r):
        a=j*pi/3
        return (cos(a)*r+y*.14,y,sin(a)*r)
    for h,t,a,b,c in [(-1,1.1,.62,.62,.39),(1.1,1.35,.66,.66,.17),(1.35,1.56,.67,.67,.86),(1.56,1.8,.65,.65,.32),(1.8,9,.61,.61,.83),(9,10.54,.61,.18,1),(10.54,11.3,.18,.01,.064)]:
        panel([vertex(i,h,a),vertex(i,t,b),vertex(i+1,t,b),vertex(i+1,h,a)],c*(.77 if i%2 else 1))
finish('Stylus',0,20)
# Zigzag fluting is recessed between two liners. Local +Z faces the road.
box(0,.18,0,3.96,.39,.42,.27)
for y in [.04,.34]:
    box(0,y,.12,3.97,.08,.35,.92)
for j in range(30):
    x=-1.96+j*.13
    slat((x,.072 if j%2 else .302),(x+.13,.302 if j%2 else .072),.246,.036,.088,.79)
box(.94,.396,0,.29,.043,.43,.97)
box(.94,.231,.306,.29,.34,.045,.96)
slat((.86,.26),(1.03,.26),.34,.025,.016,.08)
finish('Flute',2,11)
# Folded paper garland with a stitched catenary and alternating fan-fold pennants.
for j in range(22):
    x=-11+j
    def depth(q):return 8.6+.024*q*q
    y=depth(x)
    slat((x,y),(x+1,depth(x+1)),0,.04,.05,.18)
    panel([(x+.06,y,.02),(x+.49,y-.025,.16),(x+.61,y-1.14,.29)],.99 if j%3 else .44)
    panel([(x+.49,y-.025,.16),(x+.94,depth(x+1),.02),(x+.61,y-1.14,.29)],.62 if j%3 else .22)
finish('Foldline',-20,38)
# Thick lintel with folded paper lattice and negative space underneath.
for s in [-1,1]:
    box(s*7,3.7,0,1.45,9,2.9,.59)
    box(s*7,7.35,0,2.29,.55,3.28,.99)
    slat((7*s,4.74),(3*s,8.38),0,.61,2.4,.75)
trim(8,18,3.2)
trim(10.4,18,3.2)
for i in range(-9,9):
    slat((i,8.12 if i%2 else 10.35),(i+1,10.35 if i%2 else 8.12),1.21,.18,.4,.66)
for x in [-7,0,7]:seam(x,8,1.68)
finish('Truss',-25,19)
# Folded square blades, parchment pennant ends.
for j in range(8):
    a=j*pi/4
    path=[(0,0),(2.85,-.28),(3.64,.84),(1.33,.64)]
    plate([(x*cos(a)-y*sin(a),x*sin(a)+y*cos(a)) for x,y in path],0,.16,.57 if j%2 else .97)
disk(0,0,.24,.63,.44,.19);disk(0,0,.5,.34,.1,.99)
finish('Rotor',-8,19)
family('03   •   Sun gate')
for s in [-1,1]:
    for k in range(5):
        x=12*s
        plate([(x-s*(6.4-k*.21),-1),(x+s*(8.9-k*.26),-1),(x+s*(6.25-k*.24),21-k*.41),(x-s*(5.28-k*.17),21-k*.41)],k*.76,1.55,.42 if k%2 else .81)
    for j in range(4):
        box(x,19.6+j*.72,1.5,12.6+.52*j,.72,6,.36 if j%2 else .93)
    for j in range(11):
        box(x+s*(j-5),18.4,4,.65,1.49,.34,.45)
    for i in range(3):
        u=x+s*(i-1)*2.5
        box(u,9,3.94,2,14.3,.12,.51)
        box(u,9,4.05,1.77,14,.12,.88)
        for j in range(6):
            h=3.6+j*2.12
            disk(u,h,4.15,.51,.13,.24,4+i)
            disk(u,h,4.24,.32,.08,.83,4+i)
            box(u,h-.76,4.18,1.06,.1,.06,.28)
    for j in range(3):seam(x-4.38*s,4+5.4*j,4,2.44)
    box(x,23.24,1, .21,6.4,.21,.14)
    plate([(x,26.42),(x+4,26.22),(x+3,25.32),(x+4.5,24.17),(x,24.28)],1,.09,.36)
box(0,12.2,0,16,5.56,4,.53)
for y in [9.44,10.02,14.81,15.34]:trim(y,16,4.9)
for j in range(46):
    x=-6.65+j*.29
    slat((x,9.64),(x+.15,9.88),2.5,.056,.1,.26)
for s in [-1,1]:
    for j in range(10):
        u=s*(2+j*.43)
        plate([(u,13.45),(u+s*.46,13.44),(u+1.24*s,11.17+j*.13),(u+.79*s,11.05+j*.13)],2.66,.3,.85)
for i,(r,c) in enumerate([(3.68,.26),(3.44,.91),(3.03,.32),(2.45,.92),(1.94,.38)]):
    disk(0,14,2.74+i*.26,r,.35,c,48)
for j in range(28):
    a=j*pi/14
    slat((2.55*cos(a),14+2.55*sin(a)),(2.91*cos(a),14+2.91*sin(a)),3.51,.105,.12,.96)
finish('Sol',22,25)
for i in range(3):box(0,i*.45,0,3.2-i*.47,.45,3.2-i*.47,.68)
plate([(-1,1),(1,1),(.68,11),(-.68,11)],0,1.71,.91)
plate([(-.71,11),(.71,11),(0,12.98)],0,1.73,.41)
for j in range(8):disk(0,2+j*1.08,.91,.27,.05,.34,4)
finish('Needle',-39,20)
for i in range(30):
    w=30-i
    box(0,i*.47,0,w,.49,w,.92 if i>26 else .74+(i%3)*.032)
finish('Dynasty',54,24)
family('04   •   Paper theatre')
# Each half wing and leg has its pivot at the fold.
panel([(0,0,.44),(1.38,.31,.57),(.74,.26,-.24),(0,0,-.57)],.92)
panel([(1.38,.31,.57),(.74,.26,-.24),(1.92,.66,-.16)],.65)
finish('Wing',0,42)
for j in range(4):
    a=j*pi*.5;b=(j+1)*pi*.5
    panel([(.082*cos(a),0,.082*sin(a)),(.105*cos(a),.68,.105*sin(a)),(.105*cos(b),.68,.105*sin(b)),(.082*cos(b),0,.082*sin(b))],.65 if j%2 else .96)
    panel([(.105*cos(a),.68,.105*sin(a)),(0,1,0),(.105*cos(b),.68,.105*sin(b))],.23)
finish('Limb',4,42)
for z,r in [(-.51,1.05),(.63,.77)]:
    for j in range(10):
        a=j*pi/5;b=(j+1)*pi/5
        p=(r*cos(a),r*.64*sin(a),z);q=(r*cos(b),r*.64*sin(b),z)
        panel([p,q,(0,0,z-r*1.31)],.24 if j%2 else .85)
        panel([q,p,(0,0,z+r*1.15)],.46 if j%2 else .98)
for x in [-.28,.28]:
    disk(x,.131,1.33,.28,.25,.068,8)
    disk(x-.045,.215,1.47,.076,.025,.99,8)
    plate([(x-.145,-.12),(x+.14,-.12),(x,-.56)],1.23,.19,.77)
finish('Weaver',8,42)
assert all(o.type=='MESH' and len(o.data.uv_layers) and not o.data.validate() for o in sc.objects)
bpy.ops.wm.save_as_mainfile(filepath=str(here/'Bindery.blend'))
bpy.ops.export_scene.gltf(filepath=str(here/'bindery.glb'),export_format='GLB',export_yup=True,export_extras=True)
print('Bindery library',len(sc.objects),'parts',sum(len(o.data.polygons) for o in sc.objects),'faces')
