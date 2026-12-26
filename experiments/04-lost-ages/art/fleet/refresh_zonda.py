"""Run on a versioned copy of the attributed adaptation, donor and output directory."""
import bpy,sys
from pathlib import Path
base,donor,out=map(Path,sys.argv[sys.argv.index('--')+1:])
assert base.resolve().parent!=out.resolve()
bpy.ops.wm.open_mainfile(filepath=str(base.resolve()),load_ui=False)
old=bpy.data.objects['Cockpit']
pose=old.matrix_basis.copy()
for obj in [*old.children_recursive,old]:bpy.data.objects.remove(obj,do_unlink=True)
bpy.ops.outliner.orphans_purge(do_recursive=True)
with bpy.data.libraries.load(str(donor.resolve()),link=False) as (source,load):
    load.objects=[s for s in source.objects if s=='Cockpit' or s.startswith('Cockpit ')]
for obj in load.objects:
    bpy.context.collection.objects.link(obj)
    if obj.name=='Cockpit':obj.matrix_basis=pose
bpy.context.view_layer.update()
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(out.resolve()/'zonda.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(out.resolve()/'zonda.glb'),export_format='GLB',export_yup=True,export_extras=True,export_animations=False,export_lights=False,export_cameras=False,export_copyright='Pagani Zonda R by Govind B Raj, CC BY 4.0, modified for Dimension SP')
