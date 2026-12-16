"""Blender 5.2.5. Rebuild the Unfinished World blockout in this folder."""
import bpy, sys, json, random
from pathlib import Path
from math import *
from mathutils import Vector
root=Path(__file__).resolve().parent
sys.dont_write_bytecode=True

from network import NODES, EDGES, HALF, build_edge, boundary, socket, offset, samples

SEED=42073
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
paper=material('Ivory • page',0xfff8e7)
chalk=material('White • cut ends',0xfffef6)
cream=material('Paper • shadow',0xe2d6c1)
kraft=material('Kraft • exposed layers',0xd8b78d)
tan=material('Card • underside',0xad8765)
ink=material('Drawing ink',0x302c29)
lead=material('Graphite',0x605950)
soft=material('Soft pencil',0x978a78)
rule=material('Blue ruling',0x99afb1)
red=material('Margin red',0xbb6657)
ochre=material('Cedar pencil',0xe0a34b)
road=paper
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


    def line(self,a,b,r=.15,m=ink):
        """Triangular stroke. Real geometry so silhouettes survive GLB export."""
        a,b=Vector(a),Vector(b)
        n=b-a
        if n.length<.0001:return
        n.normalize()
        u=n.orthogonal().normalized()*r
        v=n.cross(u)
        d=[u,-.5*u+.866*v,-.5*u-.866*v]
        self.loft([[c+w for w in d] for c in (a,b)],m)
    def trace(self,points,r=.15,m=ink):
        for a,b in zip(points,points[1:]):self.line(a,b,r,m)
    def outline(self,points,r=.15,m=ink):
        self.trace([*points,points[0]],r,m)
    def frame(self,x,y,z,w,d,h,r=.2,m=ink,extra=0):
        rows=[]
        for level in (z,z+h):
            rows.append([(x+u*w/2,y+v*d/2,level) for u,v in [(-1,-1),(1,-1),(1,1),(-1,1)]])
            self.outline(rows[-1],r,m)
        for a,b in zip(*rows):self.line(a,(b[0],b[1],b[2]+extra),r,m)
    def block(self,x,y,z,w,d,h,m=paper,r=.22):
        self.box(x,y,z,w,d,h,m)
        self.frame(x,y,z,w,d,h,r)
    def sheet(self,points,m=paper):
        self.mesh(points,[tuple(range(len(points)))],m)

# Linked kits. Edit one prototype mesh to update all instances of that scale family.
kits={}
def instance(key,name,location,scale,make,folder='05 Architecture'):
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
