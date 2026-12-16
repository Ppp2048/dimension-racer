"""Run with Blender --background --factory-startup --disable-autoexec -P tools/inspect_shared.py."""
from pathlib import Path
import bpy

root = Path(__file__).resolve().parents[1]
files = sorted((root / 'experiments').rglob('*.shared.blend'))
if not files:
    raise RuntimeError('No sources found. Run git lfs pull.')
for source in files:
    bpy.ops.wm.open_mainfile(filepath=str(source), use_scripts=False, load_ui=False)
    meshes = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    assert meshes, source
    missing = [i.name for i in bpy.data.images if i.source == 'FILE' and i.type != 'RENDER_RESULT'
               and i.filepath and not i.packed_file and not Path(bpy.path.abspath(i.filepath)).is_file()]
    print(source.relative_to(root), len(meshes), 'meshes, unresolved external images', missing, flush=True)
    assert not missing, source
print('Opened', len(files), 'shared Blender projects')
