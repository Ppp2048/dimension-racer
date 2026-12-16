"""Render a transparent branch from leaf and vein geometry for clustered canopy cards."""
import bpy,random,math
from mathutils import Vector
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES';s.cycles.samples=4;s.cycles.max_bounces=1
s.render.film_transparent=True
s.render.resolution_percentage=100;s.render.resolution_x=s.render.resolution_y=512
s.view_settings.view_transform='Standard'
rng=random.Random(692)
R=rng.uniform
verts=[];faces=[];ids=[]
def face(points,m):
    faces.append(tuple(range(len(verts),len(verts)+len(points))))
    ids.append(m)
    verts.extend(points)
def tip(a):return Vector((math.sin(a),math.cos(a),0))
def twig(start,angle,L,r,depth):
    u=tip(angle)
    v=tip(angle+math.pi/2)
    end=start+u*L
    face([start-v*r,start+v*r,end+v*r*.24,end-v*r*.24],0)
    for j in range(7):
        t=(j+1)/7
        side=(-1)**j
        p=start+u*L*t
        p.z+=R(.001,.005)
        a=angle+side*R(.43,1.14)
        if depth>0:
            twig(p,a,L*R(.32,.56)*(1.2-.54*t),r*.46,depth-1)
        else:
            w=tip(a);n=tip(a+math.pi/2)
            scale=R(.11,.26)
            mid=p+w*scale*.43
            end=p+w*scale
            mid.z+=R(-.015,.015);end.z+=R(-.06,.06)
            k=rng.randint(1,4)
            for d in (-1,1):
                edge=mid+n*scale*.206*d
                edge.z-=scale*.061
                pts=[p,edge,end,mid]
                face(pts if d==1 else pts[::-1],k)
            face([p+n*.003,p-n*.003,end+Vector((0,0,.006))],5)
for j in range(4):twig(Vector((0,-.85,.02*j)),(j-1.5)*.41,R(1.06,1.49),.017,2)
mesh=bpy.data.meshes.new('Leaf sprays')
mesh.from_pydata(verts,[],faces)
for k,col in enumerate([(.095,.055,.019),(.026,.088,.009),(.044,.18,.026),(.126,.27,.038),(.22,.365,.04),(.22,.32,.07)]):
    m=bpy.data.materials.new('leaf'+str(k));m.diffuse_color=(*col,1)
    m.use_nodes=True
    m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(*col,1)
    mesh.materials.append(m)
mesh.polygons.foreach_set('material_index',ids)
o=bpy.data.objects.new('Spray',mesh);s.collection.objects.link(o)
cam=bpy.data.objects.new('Atlas',bpy.data.cameras.new('Ortho'))
cam.location=(0,.08,6);cam.data.type='ORTHO';cam.data.ortho_scale=3.02
s.collection.objects.link(cam);s.camera=cam
light=bpy.data.objects.new('Light',bpy.data.lights.new('Key','SUN'))
light.data.energy=3;light.data.angle=.5;light.rotation_euler=(.5,-.45,.24)
s.collection.objects.link(light)
s.world=bpy.data.worlds.new('Fill')
s.world.color=(.36,.42,.36)
s.render.filepath=str(Path(__file__).resolve().parent/'textures/leaf.png')
bpy.ops.render.render(write_still=True)

for j in range(52):
    b=bpy.data.objects.new('Canopy spray',mesh)
    s.collection.objects.link(b)
    b.location=(R(-1.93,1.93),R(-1.93,1.93),j*.035)
    b.rotation_euler.z=R(0,math.tau)
    b.scale=(R(.48,.92),)*3
s.world.color=(.018,.039,.011)
s.render.film_transparent=False
s.render.filepath=str(Path(__file__).resolve().parent/'textures/crown.png')
bpy.ops.render.render(write_still=True)
