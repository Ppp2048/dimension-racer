"""Deterministic, non-destructive pilot. Never save over the source."""
from pathlib import Path
import bpy, sys, math, random, json, hashlib
import numpy as np
from mathutils import Vector
from math import pi,cos,sin,tau
here=Path(__file__).resolve().parent
src=here.parents[1]/'environments/living-wilds'
tex=here/'textures'
for folder in ('blender','exports','renders','review'):
    (here/folder).mkdir(exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=str(src/'blender/Wilds.blend'),use_scripts=False)
scene=bpy.context.scene
bpy.context.preferences.filepaths.save_version=0
rng=random.Random(73621)
R=rng.uniform
R=rng.uniform
layout=json.loads((src/'exports/layout.json').read_text())
def fingerprint():
    digest=hashlib.sha256()
    for group in sorted(scene.collection.children,key=lambda c:c.name):
        if not group.name.startswith(('01 ','02 ')):continue
        for o in sorted(group.objects,key=lambda a:a.name):
            digest.update(o.name.encode())
            digest.update(np.array(o.matrix_world,'f').tobytes())
            for arr,prop,n,dtype in [(o.data.vertices,'co',3,'f'),(o.data.loops,'vertex_index',1,'i'),(o.data.polygons,'loop_start',1,'i')]:
                a=np.empty(len(arr)*n,dtype=dtype)
                arr.foreach_get(prop,a)
                digest.update(a.tobytes())
    return digest.hexdigest()
before=fingerprint()

# World-density box projection per mesh, with local axes on linked kits.
# The UVs deliberately repeat, separate lightmap UVs are not required by the PBR stack.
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
for obj in scene.objects:
    if obj.type=='MESH':project(obj)

# Direct Principled links survive export. The scanned tile and Open Painter source remain editable separately.
def loadmap(key,kind):
    if key=='granite' and kind=='normal':key='cliff_side'
    if key=='granite':file=tex/('Paver_'+{'diffuse':'BASE_COLOR','roughness':'ROUGHNESS'}[kind]+'.png')
    else:file=next((tex/key).glob(key+'_'+kind+'_1k.*'))
    image=bpy.data.images.load(str(file),check_existing=True)
    image.colorspace_settings.name='sRGB' if kind=='diffuse' else 'Non-Color'
    return image
def surface(name,asset,relief=.62):
    m=bpy.data.materials[name]
    tree=m.node_tree
    bs=tree.nodes.get('Principled BSDF')
    def img(k,y):
        n=tree.nodes.new('ShaderNodeTexImage')
        n.image=loadmap(asset,k)
        n.location=(-870,y)
        n.label=asset+' / '+k
        return n.outputs[0]
    tree.links.new(img('diffuse',330),bs.inputs['Base Color'])
    tree.links.new(img('roughness',0),bs.inputs['Roughness'])
    if relief>0:
        n=tree.nodes.new('ShaderNodeNormalMap')
        n.inputs['Strength'].default_value=relief
        n.location=(-450,-360)
        tree.links.new(img('normal',-340),n.inputs['Color'])
        tree.links.new(n.outputs[0],bs.inputs['Normal'])

for m in ['Wet bark','Heartwood','Teak']:surface(m,'bark_brown_02',.72)
for m in ['Cut block','Weathered limestone']:surface(m,'brick_moss_001')
for m in ['Wet ledge','Basalt shadow']:surface(m,'cliff_side',.79)
for m in ['Sandstone '+str(j) for j in range(4)]:surface(m,'granite',.48)
surface('Moss','aerial_grass_rock',.44)
# Use the mossy cobbles on the broad intersections and the original granite tiles on the connecting spans.
m=bpy.data.materials['Weathered limestone'].copy()
m.name='Junction • cobbles'
for node in m.node_tree.nodes:
    if node.type=='TEX_IMAGE':
        node.image=loadmap('cobblestone_03',node.label.split(' / ')[-1])
for o in bpy.data.collections['02 Junctions'].objects:
    for slot in o.material_slots:
        if slot.material.name=='Weathered limestone':slot.material=m

# Shore and forest floor own materials so canopy remains green.
for matname in ['Understory','Canopy 2','Moss']:
    tile=bpy.data.materials[matname].copy()
    tile.name='Forest litter '+matname
    if matname!='Moss':surface(tile.name,'forest_leaves_02' if matname=='Understory' else 'aerial_grass_rock')
    for o in bpy.data.collections['03 Watershed'].objects:
        if o.name.startswith('Hills'):
            for slot in o.material_slots:
                if slot.material.name==matname:slot.material=tile

# Correct bark UV direction on vertical surfaces, give the river a cooler Fresnel response.
for name,rough,colour in [('River',.14,(.017,.175,.154,1)),('Torrents',.25,(.38,.72,.77,1)),('White water',.39,(.7,.95,.89,1))]:
    p=bpy.data.materials[name].node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=colour
    p.inputs['Roughness'].default_value=rough
    p.inputs['IOR'].default_value=1.333
# Warm canopy sunlight and a CC0 forest dome.
world=scene.world.node_tree
dome=world.nodes.new('ShaderNodeTexEnvironment')
dome.image=bpy.data.images.load(str(next((tex/'ahornsteig').glob('*.hdr'))))
dome.location=(-520,150)
world.links.new(dome.outputs['Color'],world.nodes['Background'].inputs[0])
world.nodes['Background'].inputs[1].default_value=.38
for ob in scene.objects:
    if ob.type=='LIGHT':
        ob.data.energy=4.2 if 'Dawn' in ob.name else .61
        ob.data.angle=.076
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=.32
scene.cycles.samples=6
scene.cycles.max_bounces=3
scene.cycles.transparent_max_bounces=15
# Keep the HDRI on illumination rays and show a distant airy blue behind the canopy.
sky=world.nodes.new('ShaderNodeBackground')
sky.inputs[0].default_value=(.61,.83,1,1)
sky.inputs[1].default_value=1.45
mix=world.nodes.new('ShaderNodeMixShader')
path=world.nodes.new('ShaderNodeLightPath')
world.links.new(path.outputs['Is Camera Ray'],mix.inputs[0])
world.links.new(world.nodes['Background'].outputs[0],mix.inputs[1])
world.links.new(sky.outputs[0],mix.inputs[2])
world.links.new(mix.outputs[0],next(n for n in world.nodes if n.type=='OUTPUT_WORLD').inputs['Surface'])
for name in ['Sandstone 0','Sandstone 1','Sandstone 2','Sandstone 3','Basalt shadow','Wet ledge','Forest litter Canopy 2','Forest litter Understory','Moss']:
    mat=bpy.data.materials[name]
    nt=mat.node_tree
    socket=nt.nodes['Principled BSDF'].inputs['Base Color']
    col=socket.links[0].from_socket
    mult=nt.nodes.new('ShaderNodeMixRGB')
    mult.blend_type='MULTIPLY';mult.inputs[0].default_value=1
    mult.inputs[2].default_value=(.78,.69,.48,1) if name.startswith('Sandstone') else (.31,.57,.54,1) if name in ('Basalt shadow','Wet ledge') else (.45,1,.32,1)
    nt.links.new(col,mult.inputs[1])
    nt.links.new(mult.outputs[0],socket)
    mult.location=(-405,290)
# Dense leaf texture on the original silhouettes, backed by additional alpha cards.
spray=bpy.data.images.load(str(tex/'crown.png'))
for name in ['Understory']+['Canopy '+str(i) for i in range(5)]:
    mat=bpy.data.materials[name]
    nt=mat.node_tree
    sampler=nt.nodes.new('ShaderNodeTexImage');sampler.image=spray
    sampler.location=(-560,320)
    nt.links.new(sampler.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color'])
# Periodic analytic ripples authored directly as a small tangent-normal tile.
y,x=np.mgrid[:512,:512]*np.pi/256
wx=np.zeros_like(x);wy=np.zeros_like(x)
for i in range(36):
    u,v=rng.randrange(-32,33),rng.randrange(3,61)
    k=np.cos(x*u+y*v+R(0,6.28))*.0019
    wx+=u*k;wy+=v*k
norm=np.stack([wx,wy,np.ones_like(wx)],-1)
norm/=np.linalg.norm(norm,axis=-1,keepdims=True)
wave=bpy.data.images.new('Ripple',512,512,alpha=False)
wave.colorspace_settings.name='Non-Color'
wave.pixels.foreach_set(np.dstack([norm*.5+.5,np.ones_like(x)]).astype('f').ravel())
wave.filepath_raw=str(tex/'Ripple.png')
wave.file_format='PNG'
wave.save()
nt=bpy.data.materials['River'].node_tree
n=nt.nodes.new('ShaderNodeTexImage');n.image=wave;n.location=(-760,-330)
n2=nt.nodes.new('ShaderNodeNormalMap');n2.location=(-420,-330)
n2.inputs['Strength'].default_value=.67
nt.links.new(n.outputs[0],n2.inputs['Color'])
nt.links.new(n2.outputs[0],nt.nodes['Principled BSDF'].inputs['Normal'])
scene.camera=scene.objects['Sanctuary']

sys.dont_write_bytecode=True
sys.path.insert(0,str(here))
from grove import dress
dress(scene,layout,rng)
from canopy import grow
grow(scene)
for o in bpy.data.collections['11 • Pilot vegetation and masonry'].objects:project(o)
bpy.context.view_layer.update()
after=fingerprint()
assert before==after
(here/'review/roads.json').write_text(json.dumps(dict(original=before,pilot=after),indent=2))
(here/'exports/layout.json').write_bytes((src/'exports/layout.json').read_bytes())
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(here/'blender/Wilds_Pilot.blend'),compress=True)
# Retain full position mantissas. Default Meshopt 12-bit exponent filter shifts span ends.
from io_scene_gltf2.io.exp import meshopt
meshopt.EXP_FILTER_BITS=24
bpy.ops.export_scene.gltf(filepath=str(here/'exports/Wilds.glb'),export_format='GLB',export_cameras=False,
    export_meshopt_compression_enable=True,export_lights=False,export_animations=True,export_animation_mode='SCENE',export_frame_range=True)
