"""Check the saved Blender and GLB geometry, then render both in one framing."""
from pathlib import Path
from mathutils import Vector
import bpy
import json

root = Path(__file__).resolve().parent
out = root.parents[1] / 'test-results' / 'festival-kit'
out.mkdir(parents=True,exist_ok=True)

def inspect(name):
    scene=bpy.context.scene
    data={}
    for obj in scene.objects:
        if obj.type!='MESH':continue
        mesh=obj.data
        assert mesh.uv_layers and mesh.color_attributes and not mesh.validate(),obj.name
        assert min(f.area for f in mesh.polygons)>1e-8
        data[obj.name]=[len(mesh.polygons),*[round(d,3) for d in obj.dimensions]]
    assert set(data)=={'Crown','Scutes','Maple','Ginkgo','Macaque'}
    # Separate the crown and body scales from the foreground canopy for
    # the contact sheet only. Do not save these preview positions.
    for obj in scene.objects:
        if obj.name in ('Crown','Scutes'):
            obj.location.z+=10
            obj.location.x+=4
    cam=bpy.data.cameras.new('Study')
    eye=bpy.data.objects.new('Studio',cam)
    scene.collection.objects.link(eye)
    cam.type='ORTHO'
    cam.ortho_scale=41
    eye.location=(15,-62,22)
    eye.rotation_euler=(Vector((10,-8,6))-eye.location).to_track_quat('-Z','Y').to_euler()
    scene.camera=eye
    scene.render.engine='BLENDER_WORKBENCH'
    scene.display.shading.color_type='VERTEX'
    scene.display.shading.show_cavity=True
    scene.display.shading.cavity_type='WORLD'
    scene.render.resolution_x=1200
    scene.render.resolution_y=760
    scene.render.resolution_percentage=100
    scene.render.image_settings.file_format='JPEG'
    scene.render.filepath=str(out/(name+'.jpg'))
    bpy.ops.render.render(write_still=True)
    return data

bpy.ops.wm.open_mainfile(filepath=str(root/'Festival-v1.blend'))
native=inspect('native')
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=str(root/'Festival-v1.glb'))
exported=inspect('exported')
assert native==exported,(native,exported)
(out/'validation.json').write_text(json.dumps(exported,indent=2))
print('Saved and reimported geometry matched',native)
