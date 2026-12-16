"""Build with Blender --background --factory-startup -P build.py -- [--draft]"""
import bpy, sys, random, runpy, json
from math import *
from mathutils import Vector as V, Euler
from pathlib import Path
root=Path(__file__).resolve().parent
args=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
draft='--draft' in args
seed=int(args[args.index('--seed')+1]) if '--seed' in args else 741
density=float(args[args.index('--density')+1]) if '--density' in args else 1
assert 0<=density<=1.25
out=root/('review' if draft or '--seed' in args or '--density' in args else '.')
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(seed)
R=random.uniform
pick=random.choice
chunks={}
zone='Deck'
coal=0x343b4a
silver=0xb0b9bf
pale=0xb7b6b1
stone=0x888284
slate=0x5d606d
def emit(verts,faces,c,kind='Basalt',gain=1):
    vertices,polys,cols=chunks.setdefault((zone,kind),([],[],[]))
    base=len(vertices)
    vertices.extend(verts)
    polys.extend(tuple(i+base for i in f) for f in faces)
    col=tuple(min(1,(v/255)**2.2*gain) for v in (c>>16,c>>8&255,c&255))
    cols.extend([(*col,1)]*len(verts))
def solid(rows,c,kind='Basalt',gain=1):
    n=len(rows[0])
    faces=[tuple(reversed(range(n))),tuple(range(n*(len(rows)-1),n*len(rows)))]
    for k in range(len(rows)-1):
        for i in range(n):
            a=k*n+i;b=k*n+(i+1)%n
            faces.append((a,b,b+n,a+n))
    emit(sum(rows,[]),faces,c,kind,gain)
def box(p,size,c=stone,kind='Basalt',rot=None,bevel=0,gain=1):
    w,d,h=[s*.5 for s in size]
    b=min(w*.6,d*.6,h*.6,bevel)
    rim=[(-w,-d),(w,-d),(w,d),(-w,d)]
    if b:rim=[(-w+b,-d),(w-b,-d),(w,-d+b),(w,d-b),(w-b,d),(-w+b,d),(-w,d-b),(-w,-d+b)]
    def vertex(x,y,z):
        if rot is not None:x,y,z=rot@V((x,y,z))
        return (x+p[0],y+p[1],z+p[2])
    levels=[(-h,0),(h,0)] if not b else [(-h,b*.6),(-h+b*.6,0),(h-b*.6,0),(h,b*.6)]
    solid([[vertex(x*(1-t/w),y*(1-t/d),z) for x,y in rim] for z,t in levels],c,kind,gain)
def beam(a,b,w,c=coal,kind='Metal',depth=None):
    v=V(b)-V(a)
    box((V(a)+V(b))/2,(w,depth or w,v.length),c,kind,v.to_track_quat('Z','Y').to_matrix())
def deck(name,L,point):
    global zone
    zone=name
    N=ceil(L/2.85)
    def at(s,u=0,h=0):
        x,y,a,z=point(s)
        return (x-u*sin(a),y+u*cos(a),z+h)
    for j in range(N):
        s=j*L/N;t=(j+1)*L/N
        def band(u,v,z,H,c,kind):
            emit([at(s,u,z),at(t,u,z),at(t,v,H),at(s,v,H)],[(0,1,2,3)],c,kind)
        band(-5.9,5.9,0,0,0x686971,'Asphalt')
        band(6,-6,-.72,-.72,coal,'Metal')
        if not draft and j%3==0:band(-.084,.084,.013,.013,0xeee7d8,'Paint')
        for sign in [-1,1]:
            def edge(u,v,h,H,c,k='Concrete'):
                if sign>0:band(u,v,h,H,c,k)
                else:band(-v,-u,H,h,c,k)
            edge(6,6,-.72,.25,0x878688)
            edge(5.38,6,.25,.25,pale)
            edge(5.38,5.38,.25,0,stone)
            if draft:continue
            edge(4.93,5.06,.015,.015,0xf2eee0,'Paint')
            edge(5.12,5.28,.018,.018,0xb73836 if j%2 else 0xdedbd0,'Paint')
            edge(5.5,5.5,.74,1.04,silver,'Metal')
            edge(5.5,5.69,1.04,1.04,silver,'Metal')
            edge(5.69,5.69,1.04,.74,slate,'Metal')
            edge(5.46,5.5,.79,.84,0xe0e3e6,'Metal')
            edge(5.5,5.46,.84,.95,0x727982,'Metal')
            box(at(s+.08,5.77*sign,.66),(.18,.22,.87),0x48505b,'Metal')
            if j%4==0:box(at(s+.08,5.46*sign,.94),(.18,.07,.1),0xffb173,'Signal')
            beam(at(s,4.85*sign,-2.6),at(t,4.85*sign,-2.6),.23)
            beam(at(s,4.85*sign,-2.6 if j%2 else -.6),at(t,4.85*sign,-.6 if j%2 else -2.6),.16)
            if j%2==0:beam(at(s,4.85*sign,-.65),at(s,4.85*sign,-2.65),.2)
        if j%10==0 and j and not draft:
            for a,b,c in [(0,.32,slate),(.045,.097,coal),(.23,.27,coal)]:
                emit([at(s+a,-5.35,.024+a*.01),at(s+b,-5.35,.024+a*.01),at(s+b,5.35,.024+a*.01),at(s+a,5.35,.024+a*.01)],[(0,1,2,3)],c,'Metal')
import json,bisect
# The four side sockets of each plaza align with a 12 m deck.
nodes={'Crown':(-34,184,7),'Basin':(0,-198,1),'Stacks':(-219,46,13),'Relay':(202,66,10)}
sockets={'N':(0,1),'S':(0,-1),'E':(1,0),'W':(-1,0)}
used=set()
def port(key):
 name,side=key.split()
 assert key not in used
 used.add(key)
 x,y,z=nodes[name];u,v=sockets[side]
 return V((x+u*9,y+v*9)),V((u,v)),z
paths={}
samples=[]
def route(name,start,end,d1,d2,knots,rise=0):
 # Cubic handles at interior knots are shared by both adjacent spans.
 p,u,z0=port(start);q,v,z1=port(end)
 pts=[(p,u*d1)]+[(V((x,y)),V((a,b))) for x,y,a,b in knots]+[(q,-v*d2)]
 line=[p];distance=[0]
 for (a,da),(b,db) in zip(pts,pts[1:]):
  for j in range(1,151):
   t=j/150;s=1-t
   pt=a*s**3+3*(a+da)*t*s*s+3*(b-db)*t*t*s+b*t**3
   distance.append(distance[-1]+(pt-line[-1]).length);line.append(pt)
 L=distance[-1]
 def pos(d):
  i=max(1,bisect.bisect_left(distance,d))
  return line[i-1].lerp(line[i],(d-distance[i-1])/(distance[i]-distance[i-1]))
 def point(d):
  d=min(L,max(0,d));t=d/L
  x,y=pos(d)
  tangent=u if d==0 else -v if d==L else pos(min(L,d+.35))-pos(max(0,d-.35))
  return x,y,atan2(tangent.y,tangent.x),z0+(z1-z0)*t*t*(3-2*t)+rise*sin(pi*t)**2
 paths[name]=(L,point)
 row=[point(j*L/ceil(L)) for j in range(ceil(L)+1)]
 samples.extend(row)
 print(name,round(L), 'min radius',round(1/max(abs(sin(b[2]-a[2])) for a,b in zip(row,row[1:]))), 'grade', round(max(abs(b[3]-a[3]) for a,b in zip(row,row[1:])),3))
 deck(name,L,point)

route('Refraction','Basin N','Crown S',61,42,[(42,-57,0,44),(-52,73,-7,44)],-3)
route('Drop','Basin W','Stacks S',51,60,[(-123,-152,-47,4),(-258,-103,-4,45)],-7)
route('Vault','Stacks N','Crown W',70,61,[(-174,217,47,10)],4)
route('Bypass','Crown E','Relay N',73,57,[(108,239,55,-2)],6)
route('Shear','Relay S','Basin E',52,52,[(252,-45,-2,-46),(172,-215,-64,-13)],-3)
route('Overpass','Stacks E','Relay W',57,63,[(-58,122,60,4),(93,93,34,-26)],8)
zone='Exchanges'
for name,(x,y,z) in nodes.items():
    box((x,y,z-.41),(18,18,.82),0x686971,'Asphalt')
    for side,(u,v) in sockets.items():
        opened=name+' '+side in used
        for s in ([-7.5,7.5] if opened else [0]):
            p=(x+8.69*u-s*v,y+8.69*v+s*u,z+.22)
            w=3 if opened else 18
            box(p,(.62 if u else w,w if u else .62,.46),pale,'Concrete')
            box((p[0],p[1],z+.77),(.28 if u else w,w if u else .28,.66),slate,'Metal')
        if opened:
            for j in range(10):samples.append((x+u*j,y+v*j,atan2(v,u),z))
(out/'routes.json').write_text(json.dumps([[round(n,5) for n in p] for p in samples]))
def clear(x,y,r):
    return all((x-a)**2+(y-b)**2>(r+10)**2 for a,b,_,_ in samples[::3])
def spin(a,b,c):
    return Euler((a,b,c)).to_matrix()

def island(x,y,z,w,d,h):
    box((x,y,z-h*.43),(w*.84,d*.84,h*.84),slate,bevel=.64)
    for i in range(4):
        for j in range(4):
            H=R(.49,1.16)*h
            p=(x+(i-1.5)*w*.246,y+(j-1.5)*d*.246,z-H*.5+R(-1.2,.4))
            box(p,(w*.253,d*.254,H),pick([slate,stone,0x75747e]),bevel=R(.13,.46))
    if not draft:
        for j in range(34):
            a=R(0,tau);q=max(abs(cos(a)),abs(sin(a)))
            b=R(.06,.21)
            box((x+w*.48*cos(a)/q,y+d*.48*sin(a)/q,z-h*R(.1,.98)),
                (w*b,d*b,h*R(.12,.49)),pick([slate,stone,0x676471]),bevel=.15)
        for j in range(24):
            q=R(.32,2.5)
            box((x+R(-w*.48,w*.48),y+R(-d*.48,d*.48),z+R(-.85,.22)),(q,q*.76,q*.34),slate,rot=spin(.16,.2,R(0,pi)))
def crystal(p,r,h):
    x,y,z=p
    rings=[]
    for Z,w,a in [(-h,.025,0),(-.18*h,r,0),(.28*h,r*.86,.61),(h,.025,0)]:
        rings.append([(x+w*cos(i*pi/3+a),y+w*sin(i*pi/3+a),z+Z) for i in range(6)])
    solid(rings,0xa3d5f5,'Prism')
zone='Hanging gardens'
for item in [(-35,-40,-7,62,62,51),(-97,4,52,39,38,26),(82,37,64,40,43,32),(103,-25,-6,45,57,42),(-142,-85,4,41,39,43),(17,58,-10,36,41,61),(-100,149,-11,52,40,34),(157,-108,2,61,54,78)]:
    island(*item)
zone='Relics'
for x,y,z,w in [(-30,-21,14,19),(92,178,42,28),(-186,-173,39,23)]:
    m=spin(.66,.48,.74)
    for i in (-1,0,1):
        for j in (-1,0,1):
            for k in (-1,0,1):
                if abs(i)+abs(j)+abs(k)!=2:continue
                pos=V((x,y,z))+m@V((i*w/3,j*w/3,k*w/3))
                box(pos,tuple(w*(.32 if n else .49) for n in (i,j,k)),stone,rot=m,bevel=.23)
for x,y,z,r,h in [(63,-26,24,11,16),(-76,-62,17,8,11),(8,34,-24,11,15),(-135,94,50,13,31),(205,-141,21,10,24)]:
    crystal((x,y,z),r,h)
zone='West Citadel'
island(-137,91,9,59,55,69)
for x,y in [(-139,91),(-241,123),(-188,174)]:
    box((x,y,13),(27,23,83),stone,bevel=.6)
    for j in range(6):
        box((x,y,54+j*2),(29-j*4,26-j*3,2),pale,bevel=.15)
for x in (-235,-159):
    box((x,95,34),(23,18,68),stone)
box((-197,95,45),(72,16,10),stone)
zone='Horizon'
for i in range(44):
    a=i*tau/44;d=R(380,510)
    w=R(34,98)
    box((cos(a)*d,sin(a)*d,R(-100,4)),(w,w,R(45,154)),slate,rot=spin(0,.08,a),bevel=2)
scene=bpy.context.scene
scene.world=bpy.data.worlds.new('Eventide')
scene.world.color=(.19,.22,.34)
mats={}
collections={}
for (zone,kind),(verts,faces,colors) in chunks.items():
    if zone not in collections:
        collections[zone]=bpy.data.collections.new(zone)
        scene.collection.children.link(collections[zone])
    mesh=bpy.data.meshes.new(zone+' '+kind)
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    col=mesh.color_attributes.new(name='Tint',type='FLOAT_COLOR',domain='POINT')
    col.data.foreach_set('color',[v for rgb in colors for v in rgb])
    if kind not in mats:
        mat=bpy.data.materials.new(kind)
        mat.use_nodes=True
        nodes=mat.node_tree.nodes
        links=mat.node_tree.links
        shader=nodes.get('Principled BSDF')
        color=nodes.new('ShaderNodeVertexColor')
        color.layer_name='Tint'
        links.new(color.outputs[0],shader.inputs['Base Color'])
        shader.inputs['Roughness'].default_value=.34 if kind in ('Prism','Metal') else .78
        mats[kind]=mat
    mesh.materials.append(mats[kind])
    obj=bpy.data.objects.new(mesh.name,mesh)
    collections[zone].objects.link(obj)
for loc,energy,col in [((280,120,156),4.8,(1,.66,.4)),((-140,50,93),1.3,(.3,.6,1))]:
    bpy.ops.object.light_add(type='SUN',location=loc)
    light=bpy.context.object
    light.rotation_euler=(-V(loc)).to_track_quat('-Z','Y').to_euler()
    light.data.energy=energy
    light.data.angle=.055
    light.data.color=col
views={'Chase':[(3,-154,4.5),(18,-82,6)],'Ribbon':[(-15,-159,18),(17,-47,6)],
       'Vault':[(-194,8,-1),(-150,99,31)],'Map':[(0,-120,545),(0,0,0)]}
for label,(p,q) in views.items():
    bpy.ops.object.camera_add(location=p)
    cam=bpy.context.object
    cam.name='Reference '+label
    cam.rotation_euler=(V(q)-V(p)).to_track_quat('-Z','Y').to_euler()
    cam.data.lens=20
    cam.data.clip_end=2000
    if label=='Ribbon':scene.camera=cam
(out/'views.json').write_text(json.dumps(views))
scene.render.resolution_x=1440
scene.render.resolution_y=810
scene.render.resolution_percentage=100
bpy.context.preferences.filepaths.save_version=0
bpy.ops.export_scene.gltf(filepath=str(out/'Glitched.glb'),export_format='GLB',export_all_vertex_colors=True,export_vertex_color='ACTIVE',export_materials='EXPORT')
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Glitched.blend'),compress=True)
