"""Check the saved source, render an isolated kit view and re-import the actual export."""
import bpy, json
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parent
required=set('Flute Stylus Foldline Gable Press Belfry Abbey Peak Layers Truss Rotor Terrace Manor Pencil Nib Plane Boat Pinwheel Dragon Fold Fan Sail Clockgate'.split())
def check():
    report={}
    for obj in bpy.context.scene.objects:
        if obj.type!='MESH': continue
        mesh=obj.data
        assert not mesh.validate() and mesh.uv_layers and mesh.color_attributes,obj.name
        report[obj.name]=[len(mesh.polygons),*[round(x,3) for x in obj.dimensions]]
    assert set(report)==required
    return report
bpy.ops.wm.open_mainfile(filepath=str(root/'Folio.blend'))
native=check()
s=bpy.context.scene
assert len(s.collection.children)==7
cam=bpy.data.cameras.new('Library')
eye=bpy.data.objects.new('Proof',cam)
s.collection.objects.link(eye)
cam.type='ORTHO';cam.ortho_scale=132
eye.location=(32,-132,94)
eye.rotation_euler=(Vector((12,-14,5))-eye.location).to_track_quat('-Z','Y').to_euler()
s.camera=eye
s.render.engine='BLENDER_WORKBENCH'
s.display.shading.color_type='VERTEX'
s.display.shading.show_cavity=True
s.display.shading.cavity_type='WORLD'
s.render.resolution_x=1440;s.render.resolution_y=810;s.render.resolution_percentage=100
(root/'evidence2').mkdir(exist_ok=True)
s.render.image_settings.file_format='JPEG'
s.render.filepath=str(root/'evidence2'/'library.jpg')
bpy.ops.render.render(write_still=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'folio.glb'))
exported=check()
for name in required:
    assert native[name][1:]==exported[name][1:],(name,native[name],exported[name])
(root/'evidence2'/'library.json').write_text(json.dumps(dict(native=native,exported=exported),indent=2))
print('Verified 23 editable and 23 imported modules with UV, color and equal extents')
