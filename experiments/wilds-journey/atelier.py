"""Seeded kapoks, root fans, creepers, split leaves and the processional quarter.
Local modelling axes X right, Y up, Z facing the driver. Map to Blender Z-up once.
"""
import bpy, random, math, bmesh
from mathutils import Vector as V
from math import pi,cos,sin,tau
from pathlib import Path
R=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(R/'work/plants.blend'),load_ui=False,use_scripts=False)
rng=random.Random(2048)
u=rng.uniform
def group(name):
    c=bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c
wood=group('02 • Strangler figs | emergents')
flora=group('03 • Heliconia and lianas')
city=group('04 • Processional city')
verts,faces,uv=[],[],[]
def face(ids,tex=None):
    faces.append(ids)
    uv.append(tex)
def emit(name,key,col,bevel=0):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([(x,-z,y) for x,y,z in verts],[],faces)
    mesh.update()
    layer=mesh.uv_layers.new()
    for p,coords in zip(mesh.polygons,uv):
        axis=max(range(3),key=lambda j:abs(p.normal[j]))
        for i,li in enumerate(p.loop_indices):
            point=mesh.vertices[mesh.loops[li].vertex_index].co
            layer.data[li].uv=coords[i] if coords else tuple(point[j]*.39 for j in range(3) if j!=axis)
        p.use_smooth=bool(coords)
    obj=bpy.data.objects.new(name,mesh)
    col.objects.link(obj)
    mat=bpy.data.materials.get('Wild '+key)
    if not mat:
        mat=bpy.data.materials.new('Wild '+key)
        mat.use_nodes=True
        node=mat.node_tree.nodes.new('ShaderNodeTexImage')
        node.location=(-610,320)
        node.image=bpy.data.images.load(str(R/'assets'/(key+'.webp')))
        mat.node_tree.links.new(node.outputs[0],mat.node_tree.nodes.get('Principled BSDF').inputs['Base Color'])
    obj.data.materials.append(mat)
    if bevel:
        mod=obj.modifiers.new('Chipped arris','BEVEL')
        mod.width=bevel
        mod.segments=1
        mod.use_clamp_overlap=False
        mod.harden_normals=True
    verts.clear()
    faces.clear()
    uv.clear()
def tube(points,n=7,flute=.08,fin=1):
    up=V((0,1,0))
    path=[V(p[:3]) for p in points]
    q=V((0,0,1))
    phase=u(0,6)
    t=0
    for i,(p,pt) in enumerate(zip(path,points)):
        r=pt[3]
        tangent=(path[min(i+1,len(path)-1)]-path[max(0,i-1)]).normalized()
        if abs(tangent.dot(q))>.995:q=V((1,0,0))
        a=tangent.cross(q).normalized()
        q=a.cross(tangent)
        k=len(verts)
        for j in range(n):
            ang=tau*j/n
            ray=(cos(ang)*a+sin(ang)*q)
            ray.y*=fin
            verts.append(p+ray*r*(1+flute*(sin(ang*5+phase+i*.21)+.41*cos(ang*3+i*.7))))
        if i:
            v=t+(p-path[i-1]).length*.32
            for j in range(n):
                h=(j+1)%n
                s=j/n*max(1,round(points[1][3]*2))
                e=s+max(1,round(points[1][3]*2))/n
                face([k-n+j,k+j,k+h,k-n+h],[(s,t),(s,v),(e,v),(e,t)])
            t=v
        if i==len(path)-1:face(list(reversed(range(k,k+n))))
def box(x,y,z,w,h,d,tilt=0):
    k=len(verts)
    for i in range(8):
        a,b,c=[(1 if i & (1<<j) else -1)*v*.5 for j,v in enumerate([w,h,d])]
        verts.append((x+a*cos(tilt)-b*sin(tilt),y+a*sin(tilt)+b*cos(tilt),z+c))
    for f in [(0,2,3,1),(4,5,7,6),(0,4,6,2),(1,3,7,5),(0,1,5,4),(2,6,7,3)]:face([k+i for i in f])
for j in range(3):
    trunk=[(0,-3,0,2),(0,0,0,2.18),(0,2,0,1.7),(.3,5,0,1.35),(.5,9,-.3,1.2),(.3,13,0,1.05),(-.5,16,.4,.85),(0,21,.6,.46),(.6,25,0,.16)]
    tube(trunk,21,.21)
    for i in range(12):
        a=i*2.4
        L=u(3.1,5.1)
        tube([(cos(a+t*.27)*L*t,ht,sin(a+t*.27)*L*t,r) for t,ht,r in [
            (.14,u(3.8,8),.44),(.31,2.6,.59),(.49,1.3,.57),(.71,.55,.43),(.93,.27,.28),(1.1,-1.7,.12)]],7,.18,2.2)
    for i in range(11):
        a=i*2.399+j
        y=u(10,20)
        length=u(6.5,11)
        path=[(cos(a+t*.23)*length*t,y+t*5+sin(t*4),sin(a+t*.23)*length*t,r) for t,r in [(0,.69),(.23,.55),(.5,.41),(.78,.28),(1,.1),(1.13,.028)]]
        tube(path,8,.15)
        for side in [-1,1]:
            x,b,z,r=path[2 if side<0 else 3]
            tube([(x+t*cos(a+side*.76)*4,b+t*3.9,z+t*sin(a+side*.76)*4,r) for t,r in [(0,.28),(.46,.18),(.76,.08),(1,.02)]],5)
    for i in range(6):
        a=i*tau/6
        tube([(cos(a+t*.35)*r+.25,y,sin(a+t*.35)*r,w) for t,(r,y,w) in enumerate([(2.8,-1,.3),(1.9,2,.29),(1.52,4,.256),(1.46,7,.18),(1.21,11,.13),(1.04,14,.075)])],6)
    emit('fig'+str(j),'bark',wood)
for i in range(16):
    x=u(-3,3)
    length=u(.9,6.6)
    tube([(x+.21*sin(t*6+i),-length*t,.38*cos(i+t*3),.064*(1-.83*t)) for t in [j/9 for j in range(10)]],4)
for i in range(4):
    tube([(-3+6*t,-sin(pi*t)*(.85+i*.58),.19*cos(t*3+i),.051) for t in [j/11 for j in range(12)]],5)
emit('drape','bark',flora)
# Each blade has a central keel, opposing pleats and torn edges.
for j in range(2):
    for i in range(12):
        a=i*2.399
        L=u(1.3,2.4)
        h=u(.64,2.6)
        for k in range(11):
            t=k/10
            p=V((cos(a)*L*t,t*h+sin(t*pi)*.68,sin(a)*L*t))
            b=len(verts)
            for sign in [-1,0,1]:
                width=(.33 if j else .22)*(.03+sin(pi*t)**.73)*(.27 if sign and rng.random()<.09 else 1)
                verts.append(p+V((-sin(a)*sign,.28*abs(sign)+.23*sin(k*1.7)*sign,cos(a)*sign))*width)
            if k:
                for m in [0,1]:face([b+m-3,b+m-2,b+m+1,b+m],[(m/2,t-.1),((m+1)/2,t-.1),((m+1)/2,t),(m/2,t)])
    emit('blade'+str(j),'loam',flora)
# Gate towers, modular coursing and projecting glazed bands.
for i in range(5):
    box(0,1.6+3.7*i,0,7.6-.48*i,3.72,6.4-.31*i)
    box(0,3.23+3.7*i,0,8-.48*i,.48,6.69-.31*i)
    for s in [-1,1]:
        box(s*(3.03-.24*i),1.46+3.7*i,0,1.2,3.4,7.27-.31*i)
for i in range(5):box((i-2)*1.19,18.56,0,.82,u(.8,1.9),5.34)
box(0,-2,0,8.3,4.4,7.1)
emit('pylon','stone',city,.069)
for i in range(5):
    box(0,9.7+i*.73,0,15.6+i*.44,.746,4.5+i*.23)
for i in range(17):box((i-8)*.98,13.68,0,.71,u(.8,1.69),4.66)
for s in [-1,1]:
    for j in range(4):box(s*(7.79-j*.32),7.68+j*.51,0,2.6,.55,4.44)
emit('lintel','stone',city,.046)
box(0,11.48,2.63,16,2.61,.39)
for y in [10.21,12.76]:box(0,y,2.94,16.4,.19,.29)
for i in range(23):box((i-11)*.684,11.55,2.89,.46,.46,.24,pi/4)
emit('frieze','stone',city,.029)
# Processional lion in shallow projecting relief, head, mane, four legs and lifted tail.
for outline in [[(-1.9,1.21),(-1.4,1.61),(-.44,1.45),(.85,1.56),(1.45,1.19),(1,.55),(.6,.84),(-.83,.74),(-1.48,.42)],
 [(1.06,1.52),(1.41,1.97),(1.67,1.83),(1.99,1.84),(2.32,1.42),(2.24,1.21),(1.89,1.19),(2.16,1.05),(2.12,.93),(1.53,1.01),(1.1,.79)]]:
    k=len(verts)
    for z in [0,.18]:
        for x,y in outline:verts.append((x,y,z))
    n=len(outline)
    face(list(reversed(range(k+n,k+n*2))))
    for i in range(n):face([k+i,k+i+n,k+(i+1)%n+n,k+(i+1)%n])
for x,s in [(-1.38,-1),(-1,.67),(.82,-.42),(1.11,1)]:
    tube([(x,1.14,.14,.255),(x+s*.35,.57,.13,.18),(x+s*.78,.093,.12,.11),(x+s*.78+.31,.09,.12,.097)])
tube([(-1.62,1.26,.1,.12),(-2.14,1.64,.1,.077),(-2.37,1.6,.1,.07),(-2.52,.79,.1,.059),(-2.34,.38,.1,.11)])
for i in range(6):box(.56+i*.13,1.28,.228,.083,.69,.103,-.32)
box(1.78,1.59,.224,.17,.12,.07,.3)
emit('lion','stone',city,.016)
for i in range(7):
    w=57-6.9*i
    box(0,i*6,0,w,6.08,w)
    box(0,i*6+2.66,0,w+1.29,1,w+1.29)
    for s in [-1,1]:
        for j in range(int(w/3)):
            box(s*w/2,i*6,j*3-w*.5+1.55,.96,5.9,1.22)
            box(j*3-w*.5+1.55,i*6,s*w/2,1.22,5.9,.96)
for i in range(116):box(0,-.5+i*.336,34-i*.241,6.4,.45,.48)
box(0,-9,0,58,13,58)
emit('temple','stone',city,.059)
for i in range(6):
    for j in range(5):
        if i>2 and j<i-2:continue
        box((j-2)*1.52+.39*(i%2),i*.76,0,1.5,.742,1.81,u(-.025,.025))
emit('wall','stone',city,.058)
for i in range(8):
    y=.73*i
    tube([(0,y,0,.83-i*.039),(0,y+.69,0,.817-i*.039)],12,.041)
box(0,-.37,0,2.38,.89,2.38)
emit('column','stone',city,.032)
# Park each source separately for inspection. Runtime takes local geometry only.
for i,o in enumerate([o for o in bpy.data.objects if o.type=='MESH']):
    o.location=((i%7)*77,(i//7)*77,0)
bpy.ops.object.select_all(action='SELECT')
for im in bpy.data.images:
    if im.users and im.filepath.endswith('.webp'):im.pack()
bpy.ops.wm.save_as_mainfile(filepath=str(R/'Wilds.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(R/'assets/wilds.glb'),export_apply=True,export_materials='NONE',export_texcoords=True,export_yup=True,export_cameras=False,export_lights=False)
print('LIBRARY',[(o.name,len(o.data.polygons)) for o in bpy.data.objects if o.type=='MESH'])
