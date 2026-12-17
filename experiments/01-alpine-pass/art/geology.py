"""Bake Poly Haven scans into a small, UV-preserving roadside kit."""
import bpy
from pathlib import Path
root=Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
for name in ('rock_moss_set_01','rock_face_02','mountainside'):
    bpy.ops.object.select_all(action='DESELECT')
    bpy.ops.import_scene.gltf(filepath=str(root/'captures'/'research'/name/(name+'.gltf')))
    meshes=[o for o in bpy.context.selected_objects if o.type=='MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for i,o in enumerate(meshes):
        o.name=name+'_'+str(i)
        o.select_set(True)
        m=o.matrix_world.copy()
        o.parent=None
        o.matrix_world=m
        bpy.context.view_layer.objects.active=o
        bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
        bpy.ops.object.origin_set(type='ORIGIN_GEOMETRY',center='BOUNDS')
        o.location=(0,0,0)
        print('DIM',o.name,list(o.dimensions),len(o.data.polygons))
        target=1050 if len(meshes)>1 else 5500
        if len(o.data.polygons)>target:
            dec=o.modifiers.new('Simplify','DECIMATE')
            dec.ratio=target/len(o.data.polygons)
            bpy.ops.object.modifier_apply(modifier=dec.name)
        o.select_set(False)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art/Geology.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(root/'public/landforms.glb'),export_format='GLB',export_materials='NONE',export_texcoords=True)
