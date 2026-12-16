"""Blender 5.2.5. Rebuild the Living Wilds blockout in this folder."""
import bpy, sys, json, random
from pathlib import Path
from math import *
from mathutils import Vector
root=Path(__file__).resolve().parents[1]
sys.dont_write_bytecode=True

from network import NODES, EDGES, HALF, build_edge, boundary, socket, offset, samples

SEED=87129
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
    bs.inputs['Roughness'].default_value=.93
    if glow:
        bs.inputs['Emission Color'].default_value=rgba
        bs.inputs['Emission Strength'].default_value=glow
    return m
road=material('Weathered limestone',0xb5a278)
tiles=[material('Sandstone %d'%i,c) for i,c in enumerate([0xb7a278,0xc3af85,0xbaa77c,0xa99870])]
rock=material('Basalt shadow',0x414d45)
stone=material('Wet ledge',0x686b55)
limestone=material('Cut block',0x887e5d)
timber=material('Teak',0x925f37)
bark=material('Wet bark',0x4c3826)
wood=material('Heartwood',0x72502f)
moss=material('Moss',0x617930)
fern=material('Fern tips',0x799945)
green=material('Understory',0x1d5032)
crown=[material('Canopy %d'%i,c) for i,c in enumerate([0x17472e,0x286038,0x407339,0x5b863e,0x668339])]
cyan=material('Fungus • azure',0x15daca,1.4)
violet=material('Fungus • amethyst',0x9170fd,.8)
thread=material('River glass',0x52bdab,.24)
pool=material('River',0x186568)
aqua=material('Torrents',0xa1d6da)
foam=material('White water',0xdaeee2,.25)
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
        # Soft normals on foliage, organic forms and rock, keeping paving edges sharp.
        if not folder.startswith(('01','02','05')):
            smooth=[m in [*crown,green,rock,moss,stone,wood,bark,foam,aqua] for m in self.mats]
            mesh.polygons.foreach_set('use_smooth',[smooth[i] for i in self.ids])
        mesh.update()
        obj=bpy.data.objects.new(name,mesh)
        obj.location=o
        collection(folder).objects.link(obj)
        return obj



    def tube(self,pts,rad,m,n=6):
        rows=[]
        pts=list(map(Vector,pts))
        u=None
        for j,(c,r) in enumerate(zip(pts,rad)):
            axis=(pts[min(j+1,len(pts)-1)]-pts[max(0,j-1)]).normalized()
            u=axis.orthogonal().normalized() if u is None else (u-u.dot(axis)*axis).normalized()
            v=axis.cross(u)
            rows.append([c+r*(u*cos(i*tau/n)+v*sin(i*tau/n)) for i in range(n)])
        self.loft(rows,m)
    def line(self,a,b,r,m):
        self.tube([a,b],[r,r],m,4)
    def lump(self,x,y,z,w,d,h,m,n=7):
        a=R(0,tau)
        base=[(cos(a+i*tau/n)*R(.79,1.15),sin(a+i*tau/n)*R(.8,1.13)) for i in range(n)]
        self.loft([[(x+w*(u*k+t),y+d*v*k,z+h*(j+R(-.09,.09))) for u,v in base]
                   for j,k,t in [(-.64,.63,0),(.08,1,0),(.76,.6,.12)]],m)
    def sheet(self,points,m):
        self.mesh(points,[tuple(range(len(points)))],m)
    def place(self,other,x,y,z,s=1,a=0):
        """Repeat a local kit inside one editable landscape patch."""
        base=len(self.v)
        c,b=cos(a)*s,sin(a)*s
        self.v.extend((x+c*u-b*v,y+b*u+c*v,z+s*w) for u,v,w in other.v)
        self.f.extend(tuple(k+base for k in f) for f in other.f)
        for mat in other.mats:
            if mat not in self.mats:self.mats.append(mat)
        remap=[self.mats.index(mat) for mat in other.mats]
        self.ids.extend(remap[i] for i in other.ids)
# Linked kits. Edit one prototype mesh to update all instances of that scale family.
kits={}
def instance(key,name,location,scale,make,folder='05 Sanctuary'):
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
