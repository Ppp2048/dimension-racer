"""Blender 5.2.5. Rebuild the Celestial Divide blockout in this folder."""
import bpy, sys, json, random
from pathlib import Path
from math import *
from mathutils import Vector
root=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
sys.path.insert(0,str(root))
from network import NODES, EDGES, HALF, build_edge, boundary, socket, offset, samples

SEED=1367
rng=random.Random(SEED)
R=rng.uniform
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.unit_settings.system='METRIC'
scene.unit_settings.scale_length=1
bpy.context.preferences.filepaths.save_version=0
groups={}
def collection(key):
    if key not in groups:
        groups[key]=bpy.data.collections.new(key)
        scene.collection.children.link(groups[key])
    return groups[key]

def material(name,color,glow=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    rgba=tuple(((color>>shift&255)/255)**2.2 for shift in (16,8,0))+(1,)
    m.diffuse_color=rgba
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=rgba
    bs.inputs['Roughness'].default_value=.65
    if glow:
        bs.inputs['Emission Color'].default_value=rgba
        bs.inputs['Emission Strength'].default_value=glow
    return m
road=material('Midnight deck',0x50527a)
rim=material('Pearl stone',0xe5d6c5)
alloy=material('Dusk silver',0x878bae)
indigo=material('Indigo',0x484270)
gold=material('Solar brass',0xe9ad59)
blue=material('Ice light',0x59f7ff,1.65)
pink=material('Amethyst light',0xcc7cff,1.2)
green=material('Sage terraces',0x619691)
facets=[material('Crag %d'%i,c) for i,c in enumerate([0x524779,0x77729d,0x484260,0x665780])]
bands=[material('Spectrum %d'%i,c,.95) for i,c in enumerate(
    [0xff587e,0xff9a4c,0xffdf73,0x72efbf,0x4edfff,0x6c94ff,0xb568ff])]
routes={n:build_edge(e) for n,e in EDGES.items()}
data=samples(routes)

class Part:
    """One named, locally editable mesh per assembly, with shared materials."""
    def __init__(self):
        self.v=[];self.f=[];self.ids=[];self.mats=[]
    def mesh(self,verts,faces,m):
        if m not in self.mats:self.mats.append(m)
        base=len(self.v)
        self.v.extend(verts)
        self.f.extend(tuple(i+base for i in f) for f in faces)
        self.ids.extend([self.mats.index(m)]*len(faces))
    def loft(self,rows,m):
        n=len(rows[0])
        f=[tuple(reversed(range(n))),tuple(range(n*(len(rows)-1),n*len(rows)))]
        for j in range(len(rows)-1):
            for i in range(n):
                a=j*n+i;b=j*n+(i+1)%n
                f.append((a,b,b+n,a+n))
        self.mesh(sum(rows,[]),f,m)
    def drum(self,x,y,z,profile,m,n=12):
        self.loft([[(x+r*cos(t*tau/n),y+r*sin(t*tau/n),z+h) for t in range(n)] for h,r in profile],m)
    def box(self,x,y,z,w,d,h,m,a=0):
        self.loft([[(x+u*w*cos(a)/2-v*d*sin(a)/2,y+u*w*sin(a)/2+v*d*cos(a)/2,Z)
                    for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]] for Z in (z,z+h)],m)
    def finish(self,name,folder,origin=(0,0,0)):
        mesh=bpy.data.meshes.new(name)
        o=Vector(origin)
        mesh.from_pydata([Vector(p)-o for p in self.v],[],self.f)
        for m in self.mats:mesh.materials.append(m)
        mesh.polygons.foreach_set('material_index',self.ids)
        mesh.update()
        obj=bpy.data.objects.new(name,mesh)
        obj.location=o
        collection(folder).objects.link(obj)
        return obj

def causeway(name,L,at):
    spans=EDGES[name][-1]
    # One shared set of cross sections for deck, parapets and material transitions.
    N=ceil(L/2.65)
    stations=[at(i*L/N) for i in range(N+1)]
    parts={'Stone':Part(),'Spectrum':Part(),'Edge':Part()}
    for i,(a,b) in enumerate(zip(stations,stations[1:])):
        rainbow=any(l<=(i+.5)/N<r for l,r in spans)
        def strip(p,u,v,h,k,m):
            p.mesh([offset(a,u,h),offset(b,u,h),offset(b,v,k),offset(a,v,k)],[(0,1,2,3)],m)
        base=parts['Spectrum' if rainbow else 'Stone']
        if rainbow:
            for j,m in enumerate(bands):strip(base,-7+2*j,-5+2*j,0,0,m)
        else:
            strip(base,-HALF,HALF,0,0,road)
            for side in (-1,1):
                u=side*2.12
                if i%3==1:strip(base,u-.082,u+.082,.025,.025,blue)
        strip(base,7,-7,-1,-1,indigo)
        rail=parts['Edge']
        for s in [-1,1]:
            def edge(u,v,h,k,m):
                if s<0:strip(rail,-v,-u,k,h,m)
                else:strip(rail,u,v,h,k,m)
            edge(7,7,-1,.37,alloy)
            edge(6.36,7,.37,.37,rim)
            edge(6.36,6.36,.37,0,alloy)
            edge(5.82,6,.032,.032,blue if s==1 else pink)
            edge(6.65,6.65,.82,1.1,gold)
            edge(6.65,6.88,1.1,1.1,blue if rainbow else rim)
            edge(6.88,6.88,1.1,.82,alloy)
            if i%2==0:
                rail.box(*offset(a,s*6.76,.36),.24,.31,.55,alloy,a[3])
        if i%16==8 and not rainbow:
            x,y,z,_=a
            p=parts['Stone']
            p.drum(x,y,z,[(-8,1.2),(-4,3.3),(-1,5.6)],alloy,8)
            p.drum(x,y,z,[(-16,.08),(-9,1.5),(-7,1.3)],pink,6)
    for suffix,p in parts.items():
        if p.v:p.finish(name+' '+suffix,'01 Spans / '+name,stations[0][:3])
for name,(length,at) in routes.items():causeway(name,length,at)

def island(name,x,y,z,r,h):
    p=Part()
    n=14
    angles=[(i+R(-.15,.15))*tau/n for i in range(n)]
    radius=[R(.84,1.08)*r for _ in angles]
    for i,a in enumerate(angles):
        b=angles[(i+1)%n];u=radius[i];v=radius[(i+1)%n]
        rows=[]
        for H,k in [(-R(.7,1.05)*h,.12),(-.35*h,.81),(-1,1),(0,.95)]:
            rows.append([(0,0,H),(u*k*cos(a),u*k*sin(a),H),(v*k*cos(b),v*k*sin(b),H)])
        p.loft(rows,facets[i%4])
    p.drum(0,0,-.4,[(0,.89*r),(.55,.88*r)],green,n)
    p.finish('Crag '+name,'03 Islands').location=(x,y,z)

# Open sides exactly match the span cross sections. Recess each closed corner.
for name,(x,y,z,flip) in NODES.items():
    p=Part()
    edges=boundary(name)
    for i,(a,b) in enumerate(edges):
        c=edges[(i+1)%3][0]
        p.mesh([(x,y,z),a,b],[(0,1,2)],road)
        start=Vector(b);end=Vector(c)
        control=Vector((x,y,z))*.58+(start+end)*.21
        last=start
        for j in range(1,11):
            t=j/10
            point=start*(1-t)**2+control*(2*t*(1-t))+end*t*t
            p.mesh([(x,y,z),last,point],[(0,1,2)],road)
            v=point-last;mid=(last+point)*.5
            p.box(*mid,v.length+.03,.39,.82,alloy,atan2(v.y,v.x))
            p.box(mid.x,mid.y,z+.82,v.length+.03,.42,.11,blue,atan2(v.y,v.x))
            last=point
    p.drum(x,y,z,[(-2,19),(-.06,19)],alloy,32)
    p.drum(x,y,z,[(.008,2.8),(.025,2.8)],gold,24)
    p.drum(x,y,z,[(.025,2.45),(.035,2.45)],indigo,24)
    p.finish('Junction '+name,'02 Junctions',(x,y,z))
    island(name,x,y,z-2.1,26,36)
# Linked kits. Edit one prototype mesh to update all instances of that scale family.
kits={}
def instance(key,name,location,scale,make,folder='04 Landmarks'):
    if key not in kits:
        p=Part()
        make(p)
        obj=p.finish(name,folder, (0,0,0))
        kits[key]=obj.data
    else:
        obj=bpy.data.objects.new(name,kits[key])
        collection(folder).objects.link(obj)
    obj.location=location
    obj.scale=(scale,)*3
    return obj

def spire(p):
    p.drum(0,0,0,[(0,7),(4,6),(6,4.7),(31,3.6),(38,3)],rim,8)
    p.drum(0,0,32,[(0,4.7),(1.7,4.7),(2,3.7)],gold,8)
    p.drum(0,0,37,[(0,3.5),(6,2.6),(19,.08)],gold,8)
    p.drum(0,0,55,[(0,.28),(1,.76),(4,.04)],blue,6)
def temple(p):
    p.drum(0,0,0,[(0,17),(2.5,17),(3,15)],rim,24)
    for j in range(12):
        a=j*tau/12
        p.drum(13*cos(a),13*sin(a),3,[(0,1.55),(1,1.28),(12,1),(13,1.53)],rim,8)
    p.drum(0,0,16,[(0,16),(2,16),(2.4,14)],gold,24)
    p.drum(0,0,18,[(12*sin(i*pi/16),14*cos(i*pi/16)) for i in range(8)]+[(12,.44)],indigo,24)
    p.drum(0,0,29,[(0,1.4),(6,.09)],gold,8)
def beacon(p):
    p.drum(0,0,0,[(0,1.95),(2,1.5),(3,1.9)],gold,6)
    p.drum(0,0,3,[(0,1.45),(3,1.8),(9,.06)],blue,6)
def pier(p):
    p.drum(0,0,0,[(-48,.12),(-39,3),(-9,2.2),(-5,3.1),(-1,6.8)],alloy,8)
    for side in [-1,1]:
        rows=[]
        for y,z,w in [(1,-17,2.8),(3,-9,2.55),(8,-4,2),(15,-2.3,1.8),(21,-1.63,1.6)]:
            rows.append([(x,side*y,z+dz) for x,dz in [(-w,-1.25),(-w,.9),(w,.9),(w,-1.25)]])
        p.loft(rows if side>0 else rows[::-1],alloy)
    p.drum(0,0,0,[(-10,3.2),(-8,3.2)],gold,8)
    p.drum(0,0,0,[(-56,.08),(-46,2),(-41,1.2)],pink,6)
for name,(x,y,z,flip) in NODES.items():
    for s in [-1,1]:
        instance('beacon',name+' marker '+str(s),(x+s*13.8,y-4*flip,z-.06),.82,beacon,'05 Supports and beacons')
for name,(L,at) in routes.items():
    for j in range(ceil(L/74)):
        d=(j+.5)/ceil(L/74)
        if not any(a<d<b for a,b in EDGES[name][-1]):
            support=instance('pier',name+' pier %02d'%j,at(d*L)[:3],1,pier,'05 Supports and beacons')
            # Pitch shared forks along the grade to keep both arms below the deck.
            grade=(at(d*L+21)[2]-at(d*L-21)[2])/42
            support.rotation_euler=(atan(grade),0,at(d*L)[3]-pi/2)

def precinct(name,x,y,z,r,s):
    island(name,x,y,z,r,r*1.26)
    p=Part()
    for i in range(3):
        p.drum(0,0,i*2,[(0,r*(.81-i*.11)),(2,r*(.81-i*.11))],rim if i!=1 else gold,24)
    p.finish(name+' platform','04 Landmarks').location=(x,y,z)
    if name=='Orrery':
        # Two inclined orbital bands around a raised globe mark the western fork.
        pedestal=Part()
        pedestal.drum(0,0,6,[(0,12),(4,12),(17,5),(20,8)],rim)
        pedestal.drum(0,0,37,[(12*sin(i*pi/16),12*cos(i*pi/16)) for i in range(-7,8)],blue,18)
        for tilt in (.38,-.85):
            for i in range(40):
                rows=[]
                for a in [i*tau/40,(i+1)*tau/40]:
                    rows.append([(radius*cos(a),radius*sin(a)*cos(tilt)-h*sin(tilt),
                                  37+radius*sin(a)*sin(tilt)+h*cos(tilt))
                                 for radius,h in [(24,-.68),(24,.68),(25.5,.68),(25.5,-.68)]])
                pedestal.loft(rows,gold)
        pedestal.finish('Orrery globe','04 Landmarks').location=(x,y,z)
        return
    if name=='Choir':
        for j in range(7):
            a=pi*j/6
            instance('spire','Lyre %d'%j,(x+19*cos(a),y+19*sin(a),z+6),.36+.61*abs(cos(a)),spire)
        instance('beacon','Choir crystal',(x,y-7,z+6),2.85,beacon)
        return
    if name in ('South watch','Monastery','Distant choir'):
        instance('temple',name+' hall',(x,y,z+6),s*1.28,temple)
        return
    instance('temple',name+' rotunda',(x,y-r*.24,z+6),s,temple)
    for j in range(-2,3):
        instance('spire',name+' crown '+str(j),(x+r*.41*sin(j*.73),y+r*.41*cos(j*.73),z+6),s*(1.48-.38*abs(j)),spire)
for spec in [('High court',-13,3,2,84,1.64),('Orrery',-330,22,-10,56,1.05),
             ('Choir',172,-2,-7,40,.79),('Monastery',-124,270,-16,37,.68),
             ('South watch',-156,-258,-11,46,.83),('North keep',96,380,26,52,1.15),
             ('Distant sanctuary',380,189,17,72,1.86),('Distant choir',-596,-98,9,65,1.47)]:
    precinct(*spec)
for i in range(39):
    a=i*tau/39
    x=-76+R(510,724)*cos(a);y=R(492,690)*sin(a);z=R(-120,78)
    island('Drift %02d'%i,x,y,z,R(9,38),R(25,73))
    if i%4==0:instance('spire','Watch %02d'%i,(x,y,z),R(.46,1.36),spire)
# Reserve the corridor with Blender-only editing guides, no runtime portal mesh.
reserves={}
for name,t in [('Return',.63),('Meridian',.77)]:
    L,at=routes[name]
    x,y,z,a=at(L*t)
    obj=bpy.data.objects.new('Reserve '+name,None)
    obj.empty_display_type='CUBE';obj.empty_display_size=1
    obj.location=(x,y,z+5.5);obj.scale=(11,5.4,5.4);obj.rotation_euler.z=a
    obj.hide_render=True
    collection('06 Reserve guides').objects.link(obj)
    reserves[name]=[x,y,z,a]

# Sky scale anchors and a ringed planet, kept separate from the road diagram.
def globe(name,loc,size,m,ring=False):
    p=Part()
    p.drum(0,0,0,[(sin(i*pi/18),cos(i*pi/18)) for i in range(-8,9)],m,28)
    if ring:
        for i in range(64):
            p.mesh([(r*cos(a),r*sin(a),0) for a,r in [(tau*i/64,1.23),(tau*i/64,1.85),(tau*(i+1)/64,1.85),(tau*(i+1)/64,1.23)]],[(0,1,2,3)],gold)
    obj=p.finish(name,'07 Sky')
    obj.location=loc;obj.scale=(size,)*3;obj.rotation_euler=(.34,-.29,.1)
globe('Chronos',(398,772,183),103,alloy,True)
globe('Moon',(-715,388,96),61,indigo)
globe('Dusk',(-178,-878,216),85,alloy,True)

views={'Overview':[(292,-526,338),(-74,18,0)],'Layout':[(-90,-5,1100),(-90,-5,0)]}
for label,name,t in [('Fork','Return',.931),('Causeway','Aurora',.283),('Crown','Halo',.68),('Western arc','Eclipse',.25),('Merge','Iris',.74)]:
    L,at=routes[name]
    x,y,z,a=at(L*t)
    q=at(min(L,L*t+48))
    views[label]=[(x,y,z+3.6),(q[0],q[1],q[2]+3)]
for label,(eye,target) in views.items():
    cam=bpy.data.objects.new(label,bpy.data.cameras.new(label))
    collection('08 Views and lights').objects.link(cam)
    cam.location=eye;cam.rotation_euler=(Vector(target)-Vector(eye)).to_track_quat('-Z','Y').to_euler()
    cam.data.clip_end=3200;cam.data.lens=22 if label=='Overview' else 20
    if label=='Layout':cam.data.type='ORTHO';cam.data.ortho_scale=1460
    if label=='Overview':scene.camera=cam
scene.world=bpy.data.worlds.new('Celestial night')
scene.world.color=(.012,.014,.058)
scene.world.use_nodes=True
scene.world.node_tree.nodes.get('Background').inputs[0].default_value=(.016,.02,.065,1)
for name,loc,strength,color in [('Dawn key',(240,-310,410),3.8,(1,.8,.61)),('Blue rim',(-210,160,150),2.1,(.31,.51,1))]:
    sun=bpy.data.objects.new(name,bpy.data.lights.new(name,'SUN'))
    sun.location=loc;sun.rotation_euler=(-sun.location).to_track_quat('-Z','Y').to_euler()
    sun.data.energy=strength;sun.data.color=color;sun.data.angle=.16
    collection('08 Views and lights').objects.link(sun)
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.region_3d.view_distance=790
        space.region_3d.view_location=(-80,0,0)
        space.clip_end=4000
        space.shading.color_type='MATERIAL'
scene.view_settings.view_transform='Standard'
scene.render.engine='CYCLES'
scene.cycles.samples=3
scene.cycles.max_bounces=2
scene.cycles.use_denoising=True
scene.render.resolution_x=1440;scene.render.resolution_y=900
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
bpy.ops.wm.save_as_mainfile(filepath=str(root/'Celestial.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'Celestial.glb'),export_format='GLB',export_cameras=False,export_lights=False)
manifest=dict(nodes=NODES,views=views,reserves=reserves,edges={})
for name,(L,at) in routes.items():
    a,b,_,_,_,_,bridges=EDGES[name]
    manifest['edges'][name]=dict(start=a,end=b,bridges=bridges,length=L,points=data[name])
(root/'layout.json').write_text(json.dumps(manifest))
