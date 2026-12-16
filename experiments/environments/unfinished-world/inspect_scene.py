"""Validate native organization and render the independently imported GLB."""
import bpy,json
from pathlib import Path
from mathutils import Vector
root=Path(__file__).resolve().parent
bpy.ops.wm.open_mainfile(filepath=str(root/'Unfinished.blend'))
s=bpy.context.scene
folders={c.name:len(c.objects) for c in s.collection.children}
assert all(folders.values())
assert s.unit_settings.system=='METRIC' and s.unit_settings.scale_length==1
layout=json.loads((root/'layout.json').read_text())
for key in layout['edges']:
    assert folders['01 Roads / '+key]==4
    assert all(s.objects.get(key+' '+label) for label in ['Page','Kerb','Ruling','Piers'])
assert folders['02 Junctions']==6 and folders['08 Reserve guides']==2
assert set(range(1,10))=={int(k[:2]) for k in folders}
def audit():
    meshes=[o for o in s.objects if o.type=='MESH']
    return {o.name:[list(o.matrix_world@Vector(v)) for v in o.bound_box] for o in meshes}
before=audit()
native={o.name:{m.name for m in o.data.materials} for o in s.objects if o.type=='MESH'}
print('Folders',folders)
report=dict(collections=folders,meshes=len(before),sharedMeshes=[m.name for m in bpy.data.meshes if m.users>1])
for o in list(s.objects):
    if o.type in ('MESH','EMPTY'):bpy.data.objects.remove(o,do_unlink=True)
for group in [bpy.data.meshes,bpy.data.materials]:
    for item in list(group):
        if not item.users:group.remove(item)
bpy.ops.import_scene.gltf(filepath=str(root/'Unfinished.glb'))
bpy.context.view_layer.update()
after=audit()
assert set(before)==set(after),set(before)^set(after)
def extents(points):
    return [f(coords) for f in (min,max) for coords in zip(*points)]
delta=max(abs(x-y) for k in before for x,y in zip(extents(before[k]),extents(after[k])))
report['maxBoundsDeltaMetres']=delta
report['materialDifferences']=[k for k in native if native[k]!={m.name for m in s.objects[k].data.materials}]
print('Drift',delta,'Materials',report['materialDifferences'])
(root/'review'/'organization.json').write_text(json.dumps(report,indent=2))
assert delta<.002 and not report['materialDifferences']
s.camera=s.objects['Truss']
s.render.filepath=str(root/'review'/'reimport.png')
bpy.ops.render.render(write_still=True)
