"""Sculpt a winter coat over the original metre-scale walker. Blender 5.3.
Run blender -b --python-exit-code 1 -P art/mantle.py after camel.py.
The original export stays intact. Groom direction and shading live in glTF.
"""
import bpy, subprocess, tempfile
from mathutils import Vector as V, noise
from mathutils.bvhtree import BVHTree
from math import sin, cos, exp, pi, sqrt
from random import Random
from pathlib import Path

root=Path(__file__).resolve().parents[1]/'public'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'walker.glb'))
hide=bpy.data.objects['Walker']
eyes=bpy.data.objects['Eyes']
for ob in [hide,eyes]:
    bpy.context.view_layer.objects.active=ob
    bpy.ops.object.select_all(action='DESELECT')
    ob.select_set(True)
    bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)

def sat(x):
    return max(0,min(1,x))

def shape(p):
    x,y,z=p
    # A leaner muzzle, taller poll, hollow flanks and an arched wither.
    jaw=sat((x-1.3)*4)*sat((z-1.8)*6)
    crest=exp(-((x+.1)/.36)**2)*sat((z-1.69)*2.6)
    neck=sat((x-.76)*3)*sat((z-1.49)*2.3)
    waist=exp(-((x+.36)/.16)**2)*exp(-((z-1.25)/.26)**2)
    return V((x+jaw*.045-neck*.034,y*(1-.12*waist),z+crest*.053+neck*.095-jaw*.05+waist*.043))

for ob in [hide,eyes]:
    for v in ob.data.vertices:
        v.co=shape(v.co)
    ob.data.update()
mesh=hide.data
print('bounds',[(min(v.co[i] for v in mesh.vertices),max(v.co[i] for v in mesh.vertices)) for i in range(3)])
rng=Random(892)
def N(p):
    return noise.noise(p,noise_basis='PERLIN_NEW')
def fuzz(p):
    x,y,h=p
    belly=sat(1-abs(h-1.13)*6)*sat((.61-abs(x))*8)
    chest=exp(-((x-.73)/.32)**2-((h-1.35)/.28)**2)
    crown=sat((h-1.74)*4)*sat((1.22-x)*6)
    chin=sat((x-1.03)*10)*sat((2.135-h)*14)*sat((h-1.8)*6)
    return min(1,crown+belly*.73+chest+chin*.35)
normals=[v.normal.copy() for v in mesh.vertices]
for v in mesh.vertices:
    p=v.co.copy()
    v.co+=normals[v.index]*(.003+.011*fuzz(p))*(.79*N(p*17)+.49*N(p*57))
mesh.update()
bvh=BVHTree.FromPolygons([v.co for v in mesh.vertices],[f.vertices[:] for f in mesh.polygons],all_triangles=True)
while mesh.color_attributes:
    mesh.color_attributes.remove(mesh.color_attributes[0])
col=mesh.color_attributes.new(name='Pelt',domain='POINT',type='BYTE_COLOR')
mesh.color_attributes.active_color=col
for v in mesh.vertices:
    p=v.co
    x,y,z=p
    n=v.normal
    # Short-range occlusion softens folds between chest and upper leg.
    hits=0.
    for j in range(9):
        d=(n+V([rng.uniform(-1,1) for k in range(3)])).normalized()
        if n.dot(d)<0:d.negate()
        _,_,_,dist=bvh.ray_cast(p+n*.002,d,.245)
        if dist is not None:hits+=1-dist/.245
    ochre=.79+.14*N(p*4)+.24*N(p*20)+.17*N(p*96)
    mask=exp(-((x-1.23)/.26)**2-((z-2.21)/.11)**2)
    pad=sat((.16-z)*11)+.58*exp(-((z-.615)/.063)**2)
    beard=fuzz(p)
    value=ochre*(1-.095*hits)*(.98+.18*n.z)*(1-.28*beard-.43*mask-.57*pad)
    if x<-.93 and z<1.16:value*=.31
    if x>1.42 and z>1.9:value*=1.23
    col.data[v.index].color=(.385*value,.181*value,.065*value,1)

# Tapered, wind-combed locks. Root colours follow the underlying hide.
vertices=[]; faces=[]; shades=[]
mesh.calc_loop_triangles()
for f in mesh.loop_triangles:
    a,b,c=[mesh.vertices[i] for i in f.vertices]
    p=(a.co+b.co+c.co)/3
    fullness=fuzz(p)
    density=1550+6850*fullness
    if p.z<.91 or p.x>1.26:density*=.09
    for _ in range(int(f.area*density+rng.random())):
        t=rng.random();u=(1-t)*rng.random()
        pt=a.co*t+b.co*u+c.co*(1-t-u)
        normal=f.normal
        comb=V((-.46+.26*N(pt*11),.22*N(pt*21),-1.))
        comb-=normal*normal.dot(comb)
        direction=(normal*rng.uniform(.26,.63)+comb).normalized()
        across=direction.cross(normal).normalized()
        length=(.011+fullness*.062)*rng.uniform(.41,1.37)
        if pt.x<-.95 and pt.z<1.05:length*=2.72
        side=across*min(.007,length*.19)
        base=pt-.003*normal
        mid=pt+length*(direction*.52+normal*.094)
        tip=pt+length*(direction+V((0,0,-.16)))
        i=len(vertices)
        vertices.extend([base-side,base+side,mid-side*.56,mid+side*.56,tip])
        faces.extend([(i,i+1,i+2),(i+1,i+3,i+2),(i+2,i+3,i+4)])
        tone=rng.uniform(.65,1.36)*V(col.data[a.index].color[:3])
        for gain in [.55,.55,.94,.94,1.55]:
            shades.append((*list(tone*gain),1))
coat=bpy.data.meshes.new('Winter coat')
coat.from_pydata(vertices,[],faces)
coat.update()
clump=bpy.data.objects.new('Mane',coat)
bpy.context.collection.objects.link(clump)
colors=coat.color_attributes.new(name='Tufts',domain='POINT',type='BYTE_COLOR')
coat.color_attributes.active_color=colors
for i,c in enumerate(shades):colors.data[i].color=c
print('locks',len(vertices)//5)
with tempfile.TemporaryDirectory() as tmp:
    raw=Path(tmp)/'dromedary.glb'
    bpy.ops.export_scene.gltf(filepath=str(raw),export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_animations=False)
    subprocess.run([root.parent/'node_modules/.bin/gltfpack','-i',raw,'-o',root/'dromedary.glb','-kn','-noq','-cc'],check=True)
# Some Blender builds export a default white slot before Pelt. gltfpack
# drops white, leaving COLOR_1 as the sole stream. Reindex in JSON only.
import json, struct
def primary_color(path):
    data=path.read_bytes()
    end=20+struct.unpack_from('<I',data,12)[0]
    header=data[20:end]
    doc=json.loads(header)
    for mesh in doc['meshes']:
        for prim in mesh['primitives']:
            attrs=prim['attributes']
            if 'COLOR_1' in attrs:assert 'COLOR_0' not in attrs
    path.write_bytes(data[:20]+header.replace(b'"COLOR_1"',b'"COLOR_0"')+data[end:])
primary_color(root/'dromedary.glb')
