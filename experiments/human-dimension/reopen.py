"""Verify editable copies in clean scenes after adaptation, without running file scripts."""
import bpy, json, hashlib
from pathlib import Path

root = Path(__file__).resolve().parent
mapping = json.loads((root / 'selection.json').read_text(encoding='utf8'))
sources = json.loads((root / 'work/projects.json').read_text(encoding='utf8'))
assert len(mapping)==13
for kit, names in mapping.items():
    filename = kit + '.blend'
    original = root / 'work/faithful' / filename
    assert hashlib.sha256(original.read_bytes()).hexdigest()==sources[kit]['sha256']
    bpy.ops.wm.open_mainfile(filepath=str(root / 'work/adapted' / filename),
                             load_ui=False, use_scripts=False)
    objects = list(bpy.context.scene.objects)
    assert set(names.values())=={o.name for o in objects}, kit
    assert not bpy.data.libraries
    for obj in objects:
        if obj.type=='MESH':
            assert len(obj.data.polygons)>0 and len(obj.data.materials)>0, (kit,obj.name)
    print('Checked', kit, len(objects), 'objects')
