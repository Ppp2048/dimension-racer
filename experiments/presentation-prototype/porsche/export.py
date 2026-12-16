"""Run in factory-startup background Blender on the supplied file. Never save the source."""
from pathlib import Path
from mathutils import Matrix, Vector
import bpy
import numpy as np
import json, hashlib

root = Path(__file__).resolve().parent.parent
scratch = root / 'test-results' / 'maps'
scratch.mkdir(parents=True, exist_ok=True)
dst = root / 'test-results'
dst.mkdir(parents=True, exist_ok=True)
source = Path(bpy.data.filepath)
before = hashlib.sha256(source.read_bytes()).hexdigest()
scene = bpy.context.scene
pivot = bpy.data.objects['911 Turbo S • 2026']
scene.frame_set(1)
deps = bpy.context.evaluated_depsgraph_get()
groups = {}
centres = {'Body':pivot.matrix_world.translation.copy()}
stats = {'sha256':before,'parts':{},'textures':[], 'source_count':0}
# Freeze author viewport modifiers, panel geometry, curves, UVs and normals in world space.
for ob in list(pivot.children_recursive):
    if ob.type not in ('MESH','CURVE'):
        continue
    group = 'Body'
    parent = ob.parent
    while parent:
        if parent.name.startswith(('Roll X','Axle')):
            group = ('Roll' if parent.name.startswith('Roll X') else 'Axle') + parent.name[-2:]
            centres[group] = parent.matrix_world.translation.copy()
            break
        parent=parent.parent
    mesh=bpy.data.meshes.new_from_object(ob.evaluated_get(deps),preserve_all_data_layers=True,depsgraph=deps)
    if not mesh or not mesh.polygons:
        continue
    transform=Matrix.Translation(-centres[group]) @ ob.matrix_world
    mesh.transform(transform)
    if transform.to_3x3().determinant()<0:
        mesh.flip_normals()
    part=bpy.data.objects.new('RuntimePart',mesh)
    groups.setdefault(group,[]).append(part)
    stats['source_count']+=1

# Build an independent temporary export scene in RAM. Join only parts sharing motion.
runtime=bpy.data.scenes.new('Runtime')
bpy.context.window.scene=runtime
parts={}
for name,items in groups.items():
    for part in items:
        runtime.collection.objects.link(part)
        part.select_set(True)
    bpy.context.view_layer.objects.active=items[0]
    if len(items)>1:
        bpy.ops.object.join()
    obj=items[0]
    obj.name=name
    obj.location=centres[name]-centres['Body']
    obj.data.calc_loop_triangles()
    stats['parts'][name]=[len(items),len(obj.data.loop_triangles),list(obj.location)]
    parts[name]=obj
    bpy.ops.object.select_all(action='DESELECT')
assert len(parts)==9,parts.keys()
for name,obj in parts.items():
    if name.startswith('Roll'):
        obj.parent=parts['Axle'+name[-2:]]
        obj.location=(0,0,0)

for mat in set(m for ob in parts.values() for m in ob.data.materials if m):
    if not mat.node_tree:
        continue
    tree=mat.node_tree
    nodes=tree.nodes
    shader=next((n for n in nodes if n.type=='BSDF_PRINCIPLED'),None)
    if not shader:continue
    inputs=shader.inputs
    out=next(n for n in nodes if n.type=='OUTPUT_MATERIAL')
    tree.links.new(shader.outputs[0],out.inputs[0])
    if mat.name=='Paint_Vanadium':
        for key in ('Base Color','Normal','Coat Normal','Roughness'):
            for link in list(inputs[key].links):tree.links.remove(link)
        inputs['Base Color'].default_value=mat.diffuse_color
        inputs['Roughness'].default_value=.245
        inputs['Metallic'].default_value=.68
        inputs['Coat Weight'].default_value=.7
        inputs['Coat Roughness'].default_value=.16
    if mat.name in ('Thermal glazing','Headlamp polycarbonate'):
        inputs['Transmission Weight'].default_value=0
        inputs['Base Color'].default_value=(.075,.122,.149,1) if 'Thermal' in mat.name else (.63,.76,.82,1)
        inputs['Alpha'].default_value=.53 if 'Thermal' in mat.name else .16
        mat.surface_render_method='BLENDED'
    # Convert the seven Cycles colour ramps into ordinary full-size base colour maps.
    image=next((n for n in nodes if n.type=='TEX_IMAGE' and n.image),None)
    ramp=next((n for n in nodes if n.type=='VALTORGB'),None)
    if image and ramp:
        src=image.image
        w,h=src.size
        values=np.empty(w*h*4,dtype=np.float32)
        src.pixels.foreach_get(values)
        samples=values.reshape(-1,4)[:,:3] @ np.array([.2126,.7152,.0722],dtype=np.float32)
        lut=np.array([ramp.color_ramp.evaluate(i/4095) for i in range(4096)],dtype=np.float32)
        baked=lut[np.clip(np.rint(samples*4095).astype(int),0,4095)]
        baked[:,3]=1
        tex=bpy.data.images.new('Runtime_'+src.name,width=w,height=h,alpha=False)
        tex.pixels.foreach_set(baked.reshape(-1))
        tex.filepath_raw=str(scratch/(src.name.replace('.png','')+'.png'))
        tex.file_format='PNG'
        tex.save()
        stats['textures'].append([src.name,w,h])
        image.image=tex
        tree.links.new(image.outputs['Color'],inputs['Base Color'])
        for link in list(inputs['Normal'].links):tree.links.remove(link)
    mat.use_backface_culling=True
bpy.context.view_layer.update()
bpy.ops.object.select_all(action='SELECT')
path=dst/'911.glb'
bpy.ops.export_scene.gltf(filepath=str(path),use_selection=True,use_active_scene=True,
    export_format='GLB',export_yup=True,export_animations=False,export_cameras=False,export_lights=False,
    export_materials='EXPORT',export_copyright='Adapted Porsche 911 Turbo S 2020 by fewdd / SeKali. CC BY 4.0. See ATTRIBUTION.txt.')
assert path.exists() and hashlib.sha256(source.read_bytes()).hexdigest()==before
stats['bytes']=path.stat().st_size
(root/'porsche'/'asset.json').write_text(json.dumps(stats,indent=2)+'\n')
print('Complete',stats)
