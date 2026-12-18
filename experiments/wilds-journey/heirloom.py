# Run after atelier.py. Retain the geometry library and make a separate revision.
from pathlib import Path
R=Path(__file__).resolve().parent
src=(R/'atelier.py').read_text('utf8')
exec(src[:src.index('for j in range(3):\n    trunk=')].replace('work/plants.blend','Wilds.blend'))
import math
from mathutils import Euler
forest=group('05 • Living gates and epiphytes')
temples=group('06 • Flood plain')
def leaf(x,y,z,h,a,w):
    k=len(verts)
    for j in range(5):
        t=j/4
        r=w*max(.012,sin(pi*t)**.7)
        for s in [-1,0,1]:
            verts.append((x+cos(a)*t*h+sin(a)*r*s,y+h*(t*.39-.37*t*t+.23*sin(pi*t))+r*.29*abs(s),z+sin(a)*t*h-cos(a)*r*s))
        if j:
            for i in [0,1]:
                b=k+3*j+i
                face([b-3,b-2,b+1,b],[(i*.5,t-.25),((i+1)*.5,t-.25),((i+1)*.5,t),(i*.5,t)])
# Multiple fluted, torsioned root paths threaded through opposing trunks.
for v in range(3):
    for j in range(15):
        phase=u(0,6.28)
        width=u(.14,.38) if j>4 else u(.49,.82)
        strand=[]
        for i in range(37):
            f=i/36
            a=pi*f
            s=sin(a)
            spin=phase+f*(12+j*.38)
            x=(9.37+v*.34+1.06*cos(spin))*cos(a)+.61*sin(3*a+.54*v)
            y=-1.74+(11.49+v*.7)*s**.79+s*(.82*sin(spin)+.47*cos(5*a+v))
            z=1.11*sin(phase+f*8.6)+.49*sin(3*a)+.46*cos(spin)+.22*v
            strand.append((x,y,z,width*(1.27-.31*s+.17*sin(3*spin))))
        tube(strand,10 if j<5 else 6,.13)
    for sign in [-1,1]:
        for j in range(5):
            tube([(sign*(10.1+u(-.45,.45)+sin(t*5+j)*1.07),t*13-1,u(-.28,.28)+1.3*sin(j+t*4),.67-.23*t) for t in [i/11 for i in range(12)]],7,.19)
    emit('braid'+str(v),'bark',forest)
# Cascading ivy including smaller branching runners, pendants and leaf clusters.
for i in range(9):
    x=u(-2,2)
    h=u(1.4,4.7)
    phase=u(0,tau)
    path=[]
    for j in range(14):
        f=j/13
        a=x+.21*sin(f*4+phase)+.096*sin(f*10)
        z=.09*cos(j*.56+phase)
        path.append((a,-h*f,z,.018*(1.2-f*.77)))
        if j%2==0:leaf(a,-h*f,z,u(.22,.49),phase+j*2.37,u(.062,.128))
    tube(path,4)
emit('ivy','loam',forest)
for i in range(16):
    a=i*2.399
    L=u(1.3,3.1)
    h=u(.61,2.3)
    path=[]
    for j in range(15):
        f=j/14
        x,z=L*f*cos(a),L*f*sin(a)
        y=h*(sin(f*2.43)-.51*f*f)
        path.append((x,y,z,.026*(1.19-f)))
        if j>2:
            for sign in [-1,1]:
                w=.49*sin(f*2.92)
                k=len(verts)
                for t in (0,.42,1):
                    l=L*f+t*.33
                    for s in [0,1]:
                        d=sign*(w*t+.089*s*(1-t*.996))
                        verts.append((l*cos(a)+d*sin(a),y+.13*sin(t*3)-.32*t*t,l*sin(a)-d*cos(a)))
                for b in [k,k+2]:face([b,b+1,b+3,b+2],[(0,0),(1,0),(1,1),(0,1)])
    tube(path,4)
emit('palm','loam',forest)
for i in range(11):leaf(0,0,0,u(.2,.46),i*2.399,u(.051,.097))
emit('bloom','loam',forest)
# Collapsed aqueduct span. True negative arch cutout, radial voussoirs.
def arch(w,h,r,thick,deep):
    for i in range(17):
        k=len(verts)
        for z in [-deep,deep]:
            for a in [pi*i/17+.002,pi*(i+1)/17-.002]:
                for radius in [r,r+thick]:
                    verts.append((radius*cos(a),h+radius*sin(a),z))
        for f in [(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]:face([k+j for j in f])
    for s in [-1,1]:
        for j in range(5):box(s*(r+thick*.55),(j+.5)*h/5,0,thick*1.36,h/5,deep*2.13)
        box(s*(r+thick*.55),h,0,thick*1.91,.54,deep*2.61)
        box(s*(r+thick*.55),-2,0,thick*1.83,4.1,deep*2.55)
    box(0,h+r+thick+.51,0,w,1.25,deep*2.3)
    box(0,h+r+thick+1.21,0,w+.27,.32,deep*2.57)
    for i in range(11):box((i-5)*w/11,h+r+thick+2,0,w/11-.09,u(.96,1.84),deep*1.67)
arch(18,6.4,7.1,1.67,1.61)
emit('arcade','stone',temples,.04)
# Recessed sanctuary with ascending stairs, carved door and stepped roof
for i in range(4):
    box(0,i*.54,0,9-i*.72,.59,7-i*.55)
for i in range(9):box(0,.226*i,5.54-i*.37,3.4,.247,.46)
box(0,4,-.81,6.3,4.1,3.1)
for s in [-1,1]:
    box(s*2.31,4,1.28,1.84,4.16,1.87)
    for j in range(4):
        box(s*2.2,2.52+j*.94,2.29,1.37,.72,.23)
        box(s*2.2,2.52+j*.94,2.47,.41,.41,.21,pi/4)
for i in range(4):box(0,6.19+i*.34,0,7.36+sin(i*2)*.61,.33,5.26+.37*sin(i*2))
emit('shrine','stone',temples,.046)
# Original seated winged guardian. Ribbed crown, beard curls, paws and two feather tiers.
def ell(x,y,z,rx,ry,rz):
    tube([(x,y+ry*sin(a),z,max(.016,rx*cos(a))) for a in [-1.56,-1.07,-.51,0,.51,1.07,1.56]],12)
    for i in range(len(verts)-84,len(verts)):
        X,Y,Z=verts[i];verts[i]=(X,Y,z+(Z-z)*rz/rx)
box(0,.19,0,3.25,.47,4.5)
ell(0,1.33,0,1.07,1.1,1.81)
ell(0,2.19,.78,.91,1.28,.85)
ell(0,3.68,.91,.66,.83,.63)
ell(0,3.57,1.53,.114,.27,.17)
ell(0,3.23,1.46,.26,.063,.072)
for j in range(5):tube([(0,4.07+j*.152,.88,.74-j*.038),(0,4.2+j*.152,.88,.741-j*.038)],18)
for j in range(6):
    for k in range(5):ell((j-2.5)*.149,3.09-k*.13,1.47,.085,.089,.093)
for s in [-1,1]:
    box(.252*s,3.86,1.484,.387,.092,.18,.16*s)
    ell(.26*s,3.72,1.481,.13,.065,.091)
    ell(s*.726,.98,1.12,.36,.92,.43)
    ell(s*.731,.62,1.54,.421,.24,.53)
    ell(s*.761,1.04,-.91,.51,.7,.89)
    for j in range(14):
        t=j/13
        tube([(s*.66,1.45+t,1,.27),(s*1.37,2+t*1.35,-.18,.236),
              (s*(1.96+t),2+t*2.63,-2.12,.14),(s*(2.35+t),2.3+t*3.41,-2.94,.021)],7)
emit('guardian','stone',temples,.012)
for i,o in enumerate([o for o in bpy.data.objects if o.type=='MESH']):
    o.location=((i%7)*77,(i//7)*77,0)
bpy.ops.wm.save_as_mainfile(filepath=str(R/'LivingGates.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(R/'assets/sanctuary.glb'),export_apply=True,export_materials='NONE',export_texcoords=True,export_yup=True)
print('Revision',sum(1 for o in bpy.data.objects if o.type=='MESH'))
