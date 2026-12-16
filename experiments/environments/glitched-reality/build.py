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
        if j%4==0 and not draft:
            beam(at(s,-4.88,-2.6),at(s,4.88,-2.6),.21)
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
    if x==63 or x==-135:
        # The optical core is enclosed by two staggered pentagonal crowns.
        for scale in [1,.7]:
            v=[(x,y,z+h*scale)]
            for j in range(2):
                for k in range(5):
                    a=(k+.5*j)*tau/5+.24*scale
                    v.append((x+cos(a)*r*scale,y+sin(a)*r*scale,z+(.42-j*.83)*h*scale))
            v.append((x,y,z-h*scale))
            f=[]
            for k in range(5):
                p1=1+k;p2=1+(k+1)%5
                f.extend([(0,p1,p2),(p1,p1+5,p2),(p2,p1+5,p2+5),(11,p2+5,p1+5)])
            emit(v,f,0xabbde5,'Prism')
            for a,b,c in f:
                if a<6:beam(v[a],v[b],.044,0x97e8ed,'Signal')
        return
    rings=[]
    for Z,w,a in [(-h,.025,0),(-.18*h,r,0),(.28*h,r*.86,.61),(h,.025,0)]:
        rings.append([(x+w*cos(i*pi/3+a),y+w*sin(i*pi/3+a),z+Z) for i in range(6)])
    solid(rings,0xa3d5f5,'Prism')
zone='Hanging gardens'
for item in [(-35,-40,-7,62,62,51),(-97,4,52,39,38,26),(133,62,66,36,39,29),(-9,-34,58,28,27,23),(103,-25,-6,45,57,42),(-142,-85,4,41,39,43),(17,58,-10,36,41,61),(-100,149,-11,52,40,34),(157,-108,2,61,54,78)]:
    island(*item)
zone='Splinters'
rocks=random.Random(701)
for x,y,z,w,d in [(-35,-40,-7,62,62),(103,-25,-6,45,57),(-9,-34,58,28,27),(133,62,66,36,39)]:
    for i in range(90):
        f=rocks.uniform(.35,2.8)
        X=x+rocks.uniform(-.5,.5)*w
        Y=y+rocks.uniform(-.5,.5)*d
        box((X,Y,z+rocks.uniform(-.7,.24)),(f,1.3*f,.34*f),slate,rot=spin(rocks.uniform(-.2,.2),.12,i),bevel=.07)
    for i in range(34):
        X=x+rocks.uniform(-.5,.5)*w
        box((X,y-d*.487,z-rocks.uniform(1,13)),(rocks.uniform(.7,5),rocks.uniform(1,4),rocks.uniform(2,9)),stone,bevel=.18)
zone='Relics'
for x,y,z,w in [(-36,-33,14,21),(92,178,42,28),(-186,-173,39,23)]:
    m=spin(.66,.48,.74)
    for i in (-1,0,1):
        for j in (-1,0,1):
            for k in (-1,0,1):
                if abs(i)+abs(j)+abs(k)!=2:continue
                pos=V((x,y,z))+m@V((i*w/3,j*w/3,k*w/3))
                box(pos,tuple(w*(.29 if n else .41) for n in (i,j,k)),stone,rot=m,bevel=.23)
for x,y,z,r,h in [(63,-26,24,11,16),(-76,-62,17,8,11),(8,34,-24,11,15),(-135,94,50,13,31),(205,-141,21,10,24)]:
    crystal((x,y,z),r,h)
# West: the viaduct runs between the two cliff towers, below the gallery.
zone='West Citadel'
island(-151,144,11,51,46,79)
def tower(x,y,base,w,H):
    zone_color=pick([stone,slate,pale])
    box((x,y,base+H/2),(w,w,H),zone_color,'Concrete',bevel=.4)
    for j in range(8):
        z=base+H*j/8
        m=spin(0,0,R(-.044,.044))
        box((x,y,z),(w*1.09,w*1.09,1.23),stone,'Concrete',m,.19)
        for k in (-1,1):
            box((x+k*w*.41,y,z+H/16),(w*.16,w*1.13,H/8),pale,'Concrete',m,.22)
            for l in (-1,1):
                box((x+k*w*.27,y+w*.51*l,z+H/16),(w*.08,.4,H*.093),coal,'Metal')
    for k in range(5):
        box((x,y,base+H+k*1.35),(w*(1.18-.2*k),w*(1.18-.2*k),1.37),pale,'Concrete',bevel=.12)
def arcade(x,X,y,z,r):
    span=(X-x)/2
    for i in range(24):
        rows=[]
        for a in (pi*i/24,pi*(i+1)/24):
            u=(x+X)/2+span*cos(a)
            rows.append([(u,y+v,h) for v,h in [(-5,z+r*sin(a)),(5,z+r*sin(a)),(5,z+r+3),(-5,z+r+3)]])
        solid(rows[::-1],stone,'Concrete',R(.79,1.17))
    box(((x+X)/2,y,z+r+3.65),(2*span+4,12,1.35),pale,'Concrete',bevel=.18)
for x in [-264,-182,-82]:
    tower(x,96,-41,16,103)
for x,X in [(-264,-182),(-182,-82)]:
    arcade(x+7,X-7,96,32,19)
tower(-150,145,-8,25,80)
crystal((-150,145,95),11,19)
for i in range(9):
    box((-169,50,50+i*2.3),(31-i*3,31-i*3,2.34),stone,'Concrete',spin(0,0,i*.024),.32)
for name,x,y,w,H in [('Beacon',-93,8,18,28),('Spire',133,-80,19,44),('Stack',76,174,15,32)]:
    zone=name
    if clear(x,y,w*.84):
        tower(x,y,-32,w,H+32)
        for j in range(13):
            box((x+R(-8,8),y+R(-5,5),H+11+j*1.27),(w*R(.54,1.32),w*.66,.95),slate,rot=spin(0,0,.11*j))
zone='Water'
# Broken ribbons leave the free-hanging ledges and accelerate into the abyss.
for x,y,z,width in [(-35,-71,-7,6),(-6,-58,-7,4),(-82,-15,27,2.6),(-110,-15,27,3.4),
                    (130,42,38,3.2),(-17,-47,36,2.3),(0,-47,36,1.9),(93,-54,-6,7),(-164,36,51,6),(-158,121,10,9),
                    (148,-135,2,7),(-141,-105,4,6)]:
    for j in range(27):
        X=x+R(-width/2,width/2);Y=y+R(-1.4,1.4)
        w=R(.022,.17);force=R(2,11)
        rows=[]
        for k in range(14):
            t=k/13
            h=z+.26-(z+84)*t*t
            u=X+sin(t*10+j)*t*1.42+.55*t*cos(t*9)
            v=Y+1.25-force*t-1.7*min(1,t*7)+R(-.14,.14)
            b=w*(1+t*2.8)
            rows.append([(u-b,v,h),(u+b,v,h)])
        emit(sum(rows,[]),[(i,i+2,i+3,i+1) for i in range(0,26,2)],0xb7d7eb,'Water',R(.65,1.12))
zone='Residuals'
rng=random.Random(seed+4)
for j in range(int(183*density)):
    x=rng.uniform(-325,325);y=rng.uniform(-270,300);z=rng.uniform(-92,100)
    w=rng.uniform(4,27)
    if (abs(x)<35 and abs(y-162)<36) or not clear(x,y,w) or abs(x)<75 and y<100 and z>0:continue
    m=spin(rng.uniform(-.47,.47),rng.uniform(-.78,.78),rng.uniform(-1,1))
    box((x,y,z),(w,w,w),pick([stone,slate,0x77798c]),rot=m,bevel=w*.023)
    for i in range(9):
        d=rng.uniform(.025,.19)*w
        box((x+rng.uniform(-w,w),y+rng.uniform(-w,w),z-w*rng.uniform(.61,1.7)),(d,d,d),stone,rot=spin(i,j,i))
for x,y,z,w in [(105,-81,34,16),(-58,-98,34,9),(-65,48,19,12),(23,164,59,19),(116,63,16,24),(-132,-49,26,19)]:
    if clear(x,y,w) or z>30:
        box((x,y,z),(w,w,w),stone,rot=spin(.23,.48,.16),bevel=.33)
        for j in range(18):
            n=R(.35,2)
            box((x+R(-w,w)*.53,y+R(-w,w)*.53,z-w*.78-R(0,.84*w)),(n,n,n),slate,rot=spin(j,.3,1))
# Extra spans carry the upper arcade into the western cliff.
zone='Pylon gardens'
for x,y,h in [(-240,0,19),(-166,119,34),(-261,91,64),(-80,92,53),(-256,176,10)]:
    if clear(x,y,14):
        island(x,y,h,22,19,64)
        for j in range(7):
            box((x,y,h+1.2*j),(17-j*2,17-j*2,1.3),pale,'Concrete',bevel=.14)
for x,y in [(-151,144),(-266,95),(-85,86)]:
    for i in range(32):
        a=tau*i/32
        w=R(3,9)
        X=x+cos(a)*R(13,27);Y=y+sin(a)*R(13,27)
        if clear(X,Y,w):
            box((X,Y,R(-19,16)),(w,w,R(12,41)),pick([slate,stone]),'Concrete',bevel=.3)
# Offset, interleaved layers of the broken skyline.
zone='Shards'
for x,y,z,w in [(-66,25,24,18),(61,146,4,24),(-129,-116,38,36),(117,-134,-8,31),(225,158,50,28),(-158,251,17,48)]:
    if not clear(x,y,w*.82):continue
    for i in range(12):
        shift=R(-.12,.12) if i%4 else R(-.29,.29)
        box((x+w*shift,y+R(-1,1),z+i*w/12),(w*R(.76,.99),w*.81,w*.078),pick([stone,slate,pale]),rot=spin(0,0,i*.03),bevel=.08)
        if i%4==0:
            box((x+w*shift,y-w*.411,z+i*w/12),(w*.62,.14,.13),0x62ecff,'Signal')
zone='Drift field'
for i in range(int(94*density)):
    x=R(-300,300);y=R(-275,267)
    if not clear(x,y,23):continue
    z=R(-80,-34);w=R(7,29)
    box((x,y,z),(w,w,R(18,42)),stone,rot=spin(.05,.03,i),bevel=.28)
# One service gallery under the west approach, outside the race envelope.
zone='Spandrels'
for i in range(2):
    a=V((-263,92,-6+76*i));b=V((-85,92,-6+76*i))
    beam(a,b,1.3,stone,'Concrete',7)
    for j in range(32):
        X=-263+j*178/32
        for side in [-1,1]:
            beam((X,92+side*3,-6+76*i),(X+178/32,92+side*3,-9+76*i),.24)
            beam((X,92+side*3,-9+76*i),(X+178/32,92+side*3,-6+76*i),.24)
for x in (-262,-179,-88):
    box((x,92,66),(13,13,8),stone,'Concrete',bevel=.24)
zone='Endplates'
for j in range(18):
    x=R(-84,77);y=R(207,333);z=R(-46,27)
    if clear(x,y,23):
        box((x,y,z),(22,28,48),slate,rot=spin(0,.12,.22),bevel=.55)
        for i in range(6):
            box((x+R(-11,11),y-10,z+R(-18,29)),(7,10,14),stone,bevel=.2)
zone='Horizon'
for i in range(44):
    a=i*tau/44;d=R(380,510)
    w=R(34,98)
    X,Y=cos(a)*d,sin(a)*d
    for j in range(5):
        box((X+R(-32,32),Y+R(-32,32),R(-99,-24)),(w*.62,w*.67,R(41,126)),slate,rot=spin(.08,.06,a),bevel=1.3)
scene=bpy.context.scene
scene.world=bpy.data.worlds.new('Eventide')
scene.world.color=(.19,.22,.34)
if not draft and not (root/'Eventide.png').exists():runpy.run_path(str(root/'textures.py'))
maps={'Basalt':('Gneiss',9),'Asphalt':('Tarmac',9),'Paint':('Tarmac',9),'Concrete':('Concrete',12)}
if not draft:
    scene.world.use_nodes=True
    sky=scene.world.node_tree.nodes.new('ShaderNodeTexEnvironment')
    sky.image=bpy.data.images.load(str(root/'Eventide.png'))
    sky.image.pack()
    sky.location=(-460,0)
    bg=scene.world.node_tree.nodes.get('Background')
    scene.world.node_tree.links.new(sky.outputs[0],bg.inputs[0])
    bg.inputs[1].default_value=.62
def uvmap(mesh,scale):
    layer=mesh.uv_layers.new()
    coords=[]
    for poly in mesh.polygons:
        nx,ny,nz=map(abs,poly.normal)
        for i in poly.vertices:
            x,y,z=mesh.vertices[i].co
            u,v=(x,y) if nz>=max(nx,ny) else (x if ny>=nx else y,z)
            coords.extend((u/scale,v/scale))
    layer.data.foreach_set('uv',coords)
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
    if not draft and kind in maps:uvmap(mesh,maps[kind][1])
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
        if not draft and kind in maps:
            tex=nodes.new('ShaderNodeTexImage')
            tex.image=bpy.data.images.load(str(root/(maps[kind][0]+'.png')),check_existing=True)
            tex.image.pack()
            links.new(tex.outputs[0],shader.inputs['Base Color'])
        if kind in ('Water','Prism'):shader.inputs['Alpha'].default_value=.3 if kind=='Water' else .66
        if kind=='Metal':shader.inputs['Metallic'].default_value=.43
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
views={'Chase':[(4.8,-154,4.1),(23,-84,5)],'Ribbon':[(30,-149,17),(18,-48,6)],
       'Vault':[(-205,13,-10),(-159,94,30)],'Drift':[(24,-111,3.9),(44,-71,5)],'Reverse':[(-4,154,24),(0,22,5)],'Parallax':[(102,-14,21),(36,-34,18)],'Map':[(0,-120,545),(0,0,0)]}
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
for mat in mats.values():
    nodes=mat.node_tree.nodes;links=mat.node_tree.links
    tex=next((n for n in nodes if n.type=='TEX_IMAGE'),None)
    if not tex:continue
    tint=next(n for n in nodes if n.type=='VERTEX_COLOR')
    tint.location=(-700,-160);tex.location=(-700,230)
    mix=nodes.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY'
    mix.location=(-320,320);mix.inputs[0].default_value=1
    links.new(tint.outputs[0],mix.inputs[1]);links.new(tex.outputs[0],mix.inputs[2])
    links.new(mix.outputs[0],nodes.get('Principled BSDF').inputs['Base Color'])
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.region_3d.view_distance=440
        area.spaces.active.clip_end=2200
        area.spaces.active.shading.color_type='VERTEX'
if not draft:
    # Native presentation. Blender uses a -X equirectangular seam.
    nodes=scene.world.node_tree.nodes
    coord=nodes.new('ShaderNodeTexCoord')
    mapping=nodes.new('ShaderNodeMapping')
    coord.location=(-1050,0);mapping.location=(-810,0)
    mapping.inputs['Rotation'].default_value[2]=-pi/2
    scene.world.node_tree.links.new(coord.outputs['Generated'],mapping.inputs['Vector'])
    scene.world.node_tree.links.new(mapping.outputs[0],sky.inputs['Vector'])
    glass=mats['Prism'].node_tree.nodes.get('Principled BSDF')
    glass.inputs['Transmission Weight'].default_value=.75
    glass.inputs['IOR'].default_value=1.47
    glass.inputs['Roughness'].default_value=.08
    mats['Water'].node_tree.nodes.get('Principled BSDF').inputs['Alpha'].default_value=.44
    glass.inputs['Alpha'].default_value=1
    glass.inputs['Emission Color'].default_value=(.09,.28,.4,1)
    glass.inputs['Emission Strength'].default_value=.42
    water=mats['Water'].node_tree.nodes.get('Principled BSDF')
    water.inputs['Emission Color'].default_value=(.38,.62,1,1)
    water.inputs['Emission Strength'].default_value=.52
    bpy.ops.object.light_add(type='SUN',location=(0,-270,190))
    fill=bpy.context.object
    fill.name='Sky bounce'
    fill.rotation_euler=(-fill.location).to_track_quat('-Z','Y').to_euler()
    fill.data.color=(.56,.69,1)
    fill.data.energy=1.48
    fill.data.angle=.64
    fill.data.use_shadow=False
    bg.inputs[1].default_value=.96
    scene.view_settings.exposure=.48
    # Distance haze for the native camera. Only affect the foreground geometry.
    scene.view_layers[0].use_pass_mist=True
    scene.world.mist_settings.start=24
    scene.world.mist_settings.depth=390
    scene.world.mist_settings.falloff='LINEAR'
    tree=bpy.data.node_groups.new('Twilight mist','CompositorNodeTree')
    scene.compositing_node_group=tree
    tree.interface.new_socket(name='Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    output=tree.nodes.new('NodeGroupOutput')
    layer=tree.nodes.new('CompositorNodeRLayers')
    layer.location=(-680,0)
    tint=tree.nodes.new('ShaderNodeMix')
    tint.data_type='RGBA'
    tint.location=(-240,0)
    strength=tree.nodes.new('ShaderNodeMath')
    strength.location=(-465,-120)
    strength.operation='MULTIPLY'
    strength.inputs[1].default_value=.47
    tint.inputs[7].default_value=(.33,.24,.43,1)
    tree.links.new(layer.outputs['Mist'],strength.inputs[0])
    tree.links.new(strength.outputs[0],tint.inputs[0])
    tree.links.new(layer.outputs['Image'],tint.inputs[6])
    tree.links.new(tint.outputs[2],output.inputs[0])
    scene.render.engine='CYCLES'
    scene.cycles.samples=4
    scene.cycles.max_bounces=5
    scene.cycles.use_denoising=True
bpy.ops.wm.save_as_mainfile(filepath=str(out/'Glitched.blend'),compress=True)
