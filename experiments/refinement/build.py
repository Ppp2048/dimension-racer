"""Run one environment at a time. All generated geometry is visual only."""
import sys,bpy,json,random,hashlib,math,re
from pathlib import Path
from math import sin,cos,tau,pi
from mathutils import Vector as V
import numpy as np
root=Path(__file__).resolve().parent
key=sys.argv[-1]
d=root/key/'v2'
bpy.ops.wm.open_mainfile(filepath=str(d/'Source.blend'),use_scripts=False)
scene=bpy.context.scene
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(6281)
R=rng.uniform
meshes=[o for o in scene.objects if o.type=='MESH']
def fingerprint():
    result={}
    for o in meshes:
        digest=hashlib.sha256()
        digest.update(np.array(o.matrix_world,'f').tobytes())
        for arr,prop,n,dtype in [(o.data.vertices,'co',3,'f'),(o.data.loops,'vertex_index',1,'i'),(o.data.polygons,'loop_start',1,'i')]:
            a=np.empty(len(arr)*n,dtype=dtype)
            arr.foreach_get(prop,a)
            digest.update(a.tobytes())
        result[o.name]=digest.hexdigest()
    return result
scene.frame_set(1)
before=fingerprint()
sizes={'Basalt shadow':16,'Wet ledge':12,'Cut block':6,'Moss':6,'Wet bark':5,'Heartwood':5,'Teak':5,
       'Weathered limestone':10,'Understory':9}
def project(o):
    mesh=o.data
    if mesh.uv_layers:return
    layer=mesh.uv_layers.new(name='UVMap')
    vertex=np.empty(3*len(mesh.vertices),'f')
    mesh.vertices.foreach_get('co',vertex)
    xyz=vertex.reshape(-1,3)
    if o.name=='Braided river and pools':xyz*=.19
    if mesh.users==1:
        xyz+=np.array(o.location)
    normals=np.empty(3*len(mesh.polygons),'f')
    mesh.polygons.foreach_get('normal',normals)
    axis=np.argmax(abs(normals.reshape(-1,3)),axis=1)
    idx=np.empty(len(mesh.loops),'i')
    mesh.loops.foreach_get('vertex_index',idx)
    counts=np.empty(len(mesh.polygons),'i')
    mesh.polygons.foreach_get('loop_total',counts)
    mats=np.empty(len(mesh.polygons),'i')
    mesh.polygons.foreach_get('material_index',mats)
    scale=np.asarray([sizes.get(m.name,8) for m in mesh.materials])[mats]
    axis=np.repeat(axis,counts)
    pts=xyz[idx]
    uv=np.stack((np.where(axis==0,pts[:,1],pts[:,0]),np.where(axis==2,pts[:,1],pts[:,2])),axis=1)
    layer.data.foreach_set('uv',(uv/np.repeat(scale,counts)[:,None]).astype('f').flatten())
    mesh.update()

group=bpy.data.collections.new('R2 • Atmosphere & craft')
scene.collection.children.link(group)
def mat(name,col,rough=.5,metal=0,em=0):
    m=bpy.data.materials.new(name)
    m.use_nodes=True
    bs=m.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*col,1)
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    if em:
        bs.inputs['Emission Color'].default_value=(*col,1)
        bs.inputs['Emission Strength'].default_value=em
    return m
def link(m,path,kind='diffuse',strength=.45):
    tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF')
    im=tree.nodes.new('ShaderNodeTexImage')
    im.image=bpy.data.images.load(str(path),check_existing=True)
    im.location=(-850,{'diffuse':320,'normal':-310,'roughness':-20}[kind])
    inp=im.outputs[0]
    if kind!='diffuse':im.image.colorspace_settings.name='Non-Color'
    if kind=='normal':
        n=tree.nodes.new('ShaderNodeNormalMap')
        n.location=(-435,-320)
        n.inputs['Strength'].default_value=strength
        tree.links.new(inp,n.inputs['Color'])
        inp=n.outputs[0]
    tree.links.new(inp,bs.inputs[{'diffuse':'Base Color','normal':'Normal','roughness':'Roughness'}[kind]])
def scan(m,key,strength=.45,color=True):
    for kind in ['normal','roughness']+(['diffuse'] if color else []):
        link(m,next((root/'scans'/key).glob('*_'+kind+'_*')),kind,strength)
class Kit:
    def __init__(self):self.pts,self.faces,self.ids,self.mats=[],[],[],[]
    def face(self,points,m):
        self.faces.append(tuple(range(len(self.pts),len(self.pts)+len(points))))
        self.pts.extend(points)
        if m not in self.mats:self.mats.append(m)
        self.ids.append(self.mats.index(m))
    def pole(self,p,q,a,b,m,N=6):
        p,q=V(p),V(q)
        v=(q-p).normalized()
        x=v.orthogonal().normalized()
        y=v.cross(x)
        ring=[cos(i*tau/N)*x+sin(i*tau/N)*y for i in range(N)]
        for u,w in zip(ring,ring[1:]+ring[:1]):
            self.face([p+u*a,p+w*a,q+w*b,q+u*b],m)
        self.face([q+w*b for w in ring],m)
        self.face([p+w*a for w in reversed(ring)],m)
    def finish(self,name,origin=(0,0,0)):
        me=bpy.data.meshes.new(name)
        me.from_pydata(self.pts,[],self.faces)
        for m in self.mats:me.materials.append(m)
        me.polygons.foreach_set('material_index',self.ids)
        ob=bpy.data.objects.new(name,me)
        ob.location=origin
        ob['collision']='none'
        group.objects.link(ob)
        return ob
def move(ob,offset):
    pos=ob.location.copy()
    for frame,t in [(1,0),(61,1),(121,0)]:
        ob.location=pos+V(offset)*t
        ob.keyframe_insert(data_path='location',frame=frame)
scene.frame_end=121
exec(compile((d/'art.py').read_text(encoding='utf-8'),str(d/'art.py'),'exec'))
for o in scene.objects:
    if o.type=='MESH':project(o)
scene.frame_set(1)
bpy.context.view_layer.update()
after=fingerprint()
assert before==after,[k for k in before if before[k]!=after[k]]
(d/'review/geometry.json').write_text(json.dumps(dict(unchanged=len(before),hashes=before),indent=1))
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(d/'Refined.blend'),compress=True)
from io_scene_gltf2.io.exp import meshopt
meshopt.EXP_FILTER_BITS=24
# Use the original benchmark convention. After saving the native tree, move vertex tint
# into COLOR_0 and connect the original colour scan directly for glTF export.
if key in ('lost-ages','glitched-reality'):
    for m in bpy.data.materials:
        if not m.node_tree:continue
        nodes=m.node_tree.nodes
        color=next((n for n in nodes if n.type=='TEX_IMAGE' and n.image and n.image.colorspace_settings.name=='sRGB'),None)
        if color:m.node_tree.links.new(color.outputs[0],nodes['Principled BSDF'].inputs['Base Color'])
bpy.ops.export_scene.gltf(filepath=str(d/'Exchange.glb'),export_format='GLB',export_cameras=False,
    export_meshopt_compression_enable=True,export_lights=False,export_animations=True,export_animation_mode='SCENE',export_frame_range=True,export_extras=True,export_all_vertex_colors=True,export_vertex_color='ACTIVE')
print('Saved',key,len(before),'unchanged meshes')
