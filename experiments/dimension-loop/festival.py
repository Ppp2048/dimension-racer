"""Folded grove and festival dragon. Run with Blender --background --factory-startup --python festival.py."""
from pathlib import Path
from math import sin, cos, pi
from mathutils import Vector
import bpy

# Same metre UV projection and axis conversion as Folio. Import the helpers
# only, never the part of bindery.py that creates or saves the old library.
base = Path(__file__).parent.parent/'04-unfinished-world'/'bindery.py'
exec(compile(base.read_text(encoding='utf-8').split('def plate(')[0], str(base), 'exec'))

gold, amber, cinnabar, coral = (1,.57,.12), (.85,.32,.065), (.68,.034,.022), (1,.145,.048)
paper, dark, umber, rose = (1,.88,.62), (.044,.017,.024), (.36,.15,.06), (.98,.38,.25)
pine, sage, mint = (.10,.29,.235), (.23,.51,.40), (.54,.72,.46)
def tri(a,b,d,color,k=1):
    panel([a,b,d],1)
    inks.append(tuple(k*q for q in color)+(1,))
inks=[]
def save(name,x,z):
    finish(name,x,z)
    me=bpy.data.meshes[name]
    for face,c in zip(me.polygons,inks):
        for n in face.loop_indices:
            me.color_attributes[0].data[n].color=c
    inks.clear()
    assert me.uv_layers and not me.validate()
    assert all(f.area>1e-8 for f in me.polygons)

def strut(a,b,r,q,c):
    a,b=Vector(a),Vector(b)
    axis=(b-a).normalized()
    u=axis.orthogonal().normalized()
    v=axis.cross(u)
    for j in range(5):
        d,e=[cos(i*2*pi/5)*u+sin(i*2*pi/5)*v for i in (j,j+1)]
        tri(a+d*r,a+e*r,b+d*q,c,1-.13*(j%3))
        if q:tri(a+e*r,b+d*q,b+e*q,c,.78)
def trail(points,w,c):
    for a,b,r,q in zip(points,points[1:],w,w[1:]):
        strut(a,b,r,q,c)
def leaf(root,tip,wide,ridge,c):
    a,b=Vector(root),Vector(tip)
    side,fold=Vector(wide),Vector(ridge)
    crest=a.lerp(b,.47)+fold
    for s in [-1,1]:
        wing=a.lerp(b,.4)+side*s
        tri(a,wing,crest,c,.86 if s<0 else .59)
        tri(crest,wing,b,c,1 if s<0 else .74)
def orb(x,y,z,w,h,d,c,n=8):
    def at(j):return (x+w*cos(j*2*pi/n),y,z+d*sin(j*2*pi/n))
    for i in range(n):
        tri(at(i),at(i+1),(x,y+h,z),c,1-.1*(i%2))
        tri(at(i),at(i+1),(x,y-h,z),c,.67)

family('01 • Festival procession')
for s in [-1,1]:
    # Forked antlers, flame-cut side mane and long curling paper whiskers.
    trail([(s*.68,.72,-.25),(s,1.61,-1.05),(s*1.39,1.87,-2.26),(s*1.74,2.54,-3.1)],[.22,.16,.14,0],gold)
    strut((s*1.3,1.84,-2),(s*1.07,2.79,-2.19),.15,0,paper)
    strut((s,1.59,-1.04),(s*.93,2.24,-.87),.16,0,gold)
    for j in range(8):
        a=.64-j*.23
        tip=(s*(1.61+1.24*cos(a)),2.45*sin(a),-2.68+j*.16)
        leaf((s*.62,.06,.61),tip,(0,.48,-.41),(s*.39,.06,.15),[gold,coral,cinnabar][j%3])
    for j in range(4):
        leaf((0,.95-j*.13,-.31-j*.7),(s*.4,2.14-j*.11,-2.1-j*.73),(s*.42,.02,0),(0,.52,.05),coral if j%2 else gold)
    orb(s*1.028,.28,.76,.16,.32,.39,dark)
    orb(s*1.165,.31,.86,.056,.17,.155,gold)
    leaf((s*.52,.34,1.59),(s*1.9,1.16,-.8),(s*.26,.17,.1),(s*.28,.27,.18),gold)
    trail([(s*.42,-.21,2.37),(s*1.5,-.04,2.47),(s*2.7,-.67,2.38),
           (s*3.44,-.75,1.64),(s*3.99,-.38,.39),(s*4.7,.61,-.37),(s*5.14,.75,-1.22)],
          [.069,.075,.067,.054,.052,.043,0],gold)
    for i in range(3):
        leaf((s*.31,-.77,1.78),(s*(.35+.64*i),-2.21+i*.25,.14-i*.57),
             (.22,0,0),(0,.07,.36),paper if i%2 else amber)
    for j in range(4):
        strut((s*(.5+j*.075),-.31,2.25-j*.39),(s*(.46+j*.075),-.8,2.22-j*.39),.125,0,paper)
save('Crown',0,0)
for s in [-1,1]:
    for j in range(4):
        a=pi*(.04+j*.235)
        root=(s*.76*sin(a),.76*cos(a),.89)
        tip=(s*1.34*sin(a),1.35*cos(a),-1.27)
        leaf(root,tip,(s*.43*cos(a),-.43*sin(a),0),(s*.25*sin(a),.25*cos(a),.04),[amber,coral,cinnabar,gold][j])
    leaf((0,.71,.73),(s*.31,2.01,-1.38),(s*.24,0,0),(0,.45,.1),gold)
save('Scutes',10,0)

family('02 • Cut paper orchard')
for variant in range(2):
    trail([(0,-.24,0),(-.21,2,0),(.36,3.9,0),(-.17,6,.24),(.32,8.4,0)],[.69,.51,.4,.24,0],umber)
    for i in range(9):
        angle=i*2.38
        x,z=cos(angle),sin(angle)
        y=2.8+i*.57
        radius=(3.36-.23*i)*(1 if variant else .73)
        center=Vector((radius*x,y+.82,radius*z))
        elbow=Vector((radius*x*.76,y-.12,radius*z*.76))
        trail([(.12,y-.5,0),elbow,center],[.24,.18,.06],umber)
        colors=[sage,mint,pine,sage] if variant else [rose,amber,paper,coral]
        # Pleated canopies, each blade alternates valley and ridge folds.
        for j in range(9):
            a=j*2*pi/9+i
            d=Vector((cos(a),0,sin(a)))
            extent=(1.51+.46*sin(4*j+i))*(.81 if not variant else 1)
            leaf(center-Vector((0,.58,0)),center+d*extent+Vector((0,.45+.54*sin(5*j),0)),
                 (-.55*sin(a),0,.55*cos(a)),(0,1.17,0),colors[(j+i)%4])
    for i in range(7):
        a=i*2*pi/7
        strut((0,1.38,0),(1.46*cos(a),.06,1.46*sin(a)),.31,0,umber)
    save('Maple' if not variant else 'Ginkgo',variant*14,14)

family('03 • Macaques')
orb(0,1.18,0,1.09,1.39,.79,umber)
orb(0,1.32,.44,.71,1.01,.5,paper)
orb(0,2.52,0,1.2,1.22,1,umber)
for s in [-1,1]:
    orb(s*1.01,2.54,0,.51,.6,.34,amber)
    orb(s*1.08,2.54,.18,.29,.38,.24,rose)
    orb(s*.355,2.62,.68,.55,.68,.42,paper)
    orb(s*.375,2.64,1.045,.149,.194,.103,dark)
    orb(s*.4,2.695,1.126,.055,.062,.053,paper,5)
    orb(s*.88,.54,.3,.54,.71,.59,amber)
    orb(s*.72,.23,.82,.47,.31,.51,dark)
    trail([(s*.76,1.85,0),(s*1.24,1.21,.39),(s*.67,.85,1.08)],[.32,.24,.18],umber)
    orb(s*.59,.86,1.03,.32,.3,.31,rose)
orb(0,2.16,.89,.59,.43,.36,rose)
orb(0,2.31,1.2,.22,.13,.16,dark)
trail([(0,.6,-.58),(-1.46,.46,-.8),(-2.03,1.23,-.71),(-2.01,2.31,-.83),(-2.62,2.83,-.61),(-3.11,2.31,-.54),(-2.62,1.91,-.43)],[.22,.19,.16,.14,.135,.13,0],amber)
save('Macaque',25,14)

# Refuse to write through changes to the old Folio library.
assert {o.name for o in sc.objects}=={'Crown','Scutes','Maple','Ginkgo','Macaque'}
bpy.ops.wm.save_as_mainfile(filepath=str(here/'Festival-v1.blend'))
bpy.ops.export_scene.gltf(filepath=str(here/'Festival-v1.glb'),export_format='GLB',export_yup=True)
print('Festival validated',len(sc.objects),sum(len(o.data.polygons) for o in sc.objects),'triangles')
