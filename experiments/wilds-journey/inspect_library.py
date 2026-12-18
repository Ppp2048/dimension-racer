"""Read-only Blender check of this revision against the delivered GLB mesh inventory."""
import bpy
import json
import math
from pathlib import Path

base = Path(__file__).resolve().parent
path = Path(bpy.data.filepath).resolve()
delta = path == base / 'Floodplain.blend'
assert delta or path == base / 'LivingGates.blend'
names = set()
for file in (['sanctuary', 'delta'] if delta else ['sanctuary']):
    blob = (base / f'assets/{file}.glb').read_bytes()
    assert blob[:4] == b"glTF"
    data = json.loads(blob[20:20 + int.from_bytes(blob[12:16], "little")])
    names.update(n["name"] for n in data["nodes"] if "mesh" in n)
objects = [o for o in bpy.context.scene.objects if o.type == "MESH"]
assert len(objects) == len(names) == (51 if delta else 41)
assert {o.name for o in objects} == names
inventory = {}
for obj in objects:
    mesh = obj.data
    assert len(mesh.polygons) and mesh.uv_layers.active, obj.name
    assert obj.active_material and obj.users_collection, obj.name
    assert all(math.isfinite(c) for v in mesh.vertices for c in v.co), obj.name
    assert all(math.isfinite(c) for loop in mesh.uv_layers.active.data for c in loop.uv), obj.name
    inventory[obj.name] = dict(collection=obj.users_collection[0].name,
        material=obj.active_material.name, vertices=len(mesh.vertices), polygons=len(mesh.polygons),
        metres=[round(c, 3) for c in obj.dimensions])
report = dict(blender=bpy.app.version_string, objects=inventory,
    packed=[im.name for im in bpy.data.images if im.packed_file])
(base / ("delta-library.json" if delta else "library.json")).write_text(json.dumps(report, indent=2, ensure_ascii=False)+"\n", encoding="utf8")
print("Blender and GLB agree on", len(objects), "meshes with finite coordinates and UVs")
