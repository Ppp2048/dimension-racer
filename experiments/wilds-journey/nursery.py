"""Editable Living Wilds asset library. Run in a fresh background Blender process."""
import bpy, random, math, numpy as np
from math import pi, sin, cos
from mathutils import Vector
from pathlib import Path
R=Path(__file__).resolve().parent
out=R/'assets'
out.mkdir(exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.image_settings.file_format='WEBP'
scene.render.image_settings.quality=92
rand=random.Random(2048)
u=rand.uniform
def pack(src,name,mask=None,normal=None,size=1024):
    def pixels(file,raw):
        im=bpy.data.images.load(str(file),check_existing=False)
        if raw: im.colorspace_settings.name='Non-Color'
        im.scale(size,size)
        a=np.empty(size*size*4,dtype=np.float32)
        im.pixels.foreach_get(a)
        bpy.data.images.remove(im)
        return a.reshape(-1,4)
    p=pixels(src,True)
    if mask: p[:,3]=pixels(mask,True)[:,0]
    if normal: p[:,3]=pixels(normal,True)[:,1 if str(normal).endswith('.jpg') else 0]
    image=bpy.data.images.new(name,width=size,height=size,alpha=True)
    image.colorspace_settings.name='Non-Color'
    image.alpha_mode='CHANNEL_PACKED'
    image.pixels.foreach_set(p.ravel())
    image.filepath_raw=str(out/(name+'.webp'))
    image.file_format='WEBP'
    image.save(quality=91)
    bpy.data.images.remove(image)
for k,name in [('bark_brown_02','bark'),('brick_moss_001','stone'),('forest_ground_06','loam')]:
    root=R.parent/'refinement/living-wilds/textures'/k
    pack(root/(k+'_diffuse_1k.jpg'),name)
    pack(root/(k+'_normal_1k.png'),name+'N',normal=root/(k+'_roughness_1k.png'))
def group(name):
    c=bpy.data.collections.new(name)
    scene.collection.children.link(c)
    return c
scans=group('01 • Forest floor | Poly Haven')
def place(obj,c):
    for col in list(obj.users_collection): col.objects.unlink(obj)
    c.objects.link(obj)
def finish(obj,key):
    obj.data.materials.clear()
    mat=bpy.data.materials.get('Wild '+key) or bpy.data.materials.new('Wild '+key)
    mat.use_nodes=True
    if not mat.node_tree.nodes.get('Wild map'):
        tex=mat.node_tree.nodes.new('ShaderNodeTexImage')
        tex.name='Wild map'
        tex.location=(-580,340)
        tex.image=bpy.data.images.load(str(out/(key+'.webp')),check_existing=True)
        bs=mat.node_tree.nodes.get('Principled BSDF')
        mat.node_tree.links.new(tex.outputs[0],bs.inputs['Base Color'])
        mat.node_tree.links.new(tex.outputs[1],bs.inputs['Alpha'])
    obj.data.materials.append(mat)
for k,key,cap in [('fern_02','fern',2700),('moss_01','moss',50),('single_root','root',1550),('tree_stump_01','stump',1850),('root_cluster_01','snag',2600)]:
    d=R/'work/scans'/k
    t=d/'textures'
    pack(t/(k+'_diff_1k.jpg'),key,d/'alpha.png' if (d/'alpha.png').exists() else None,size=1024 if key=='fern' else 512)
    pack(t/(k+'_nor_gl_1k.jpg'),key+'N',normal=t/(k+'_arm_1k.jpg'),size=512)
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str(d/(k+'.gltf')))
    for i,obj in enumerate(sorted(bpy.context.selected_objects,key=lambda a:a.name)):
        if obj.type!='MESH': continue
        obj.name=key+str(i)
        place(obj,scans)
        matrix=obj.matrix_world.copy()
        obj.parent=None
        obj.matrix_world.identity()
        obj.matrix_world=matrix.Identity(4)
        obj.data.transform(matrix)
        pts=[v.co for v in obj.data.vertices]
        offset=Vector([(min(p[j] for p in pts)+max(p[j] for p in pts))*.5 for j in (0,1)]+[min(p.z for p in pts)])
        scale=1/max(max(p[j] for p in pts)-min(p[j] for p in pts) for j in range(3))
        for v in obj.data.vertices: v.co=(v.co-offset)*scale
        if len(pts)>cap:
            bpy.context.view_layer.objects.active=obj
            mod=obj.modifiers.new('Web silhouette','DECIMATE')
            mod.ratio=cap/len(pts)
            bpy.ops.object.modifier_apply(modifier=mod.name)
        finish(obj,key)
        print(obj.name,len(obj.data.polygons),flush=True)
bpy.ops.wm.save_as_mainfile(filepath=str(R/'work/plants.blend'),compress=True)
