"""Rebuild geometry in memory and compare to the saved project without replacing it."""
import bpy, hashlib, json, sys
import numpy as np
from pathlib import Path
here=Path(__file__).resolve().parent
sys.path.insert(0,str(here))
sys.dont_write_bytecode=True

def fingerprint():
    bpy.context.view_layer.update()
    h=hashlib.sha256()
    for o in sorted(bpy.context.scene.objects,key=lambda obj: obj.name):
        if o.type!='MESH':continue
        mesh=o.data
        h.update(json.dumps([o.name,mesh.name,[m.name for m in mesh.materials]]).encode())
        h.update(np.array(o.matrix_world,dtype='f').round(5).tobytes())
        for seq,field,size,dtype in [(mesh.vertices,'co',3,'f'),(mesh.loops,'vertex_index',1,'i'),
                                      (mesh.polygons,'loop_start',1,'i'),(mesh.polygons,'material_index',1,'i')]:
            values=np.empty(size*len(seq),dtype=dtype)
            seq.foreach_get(field,values)
            h.update(values.tobytes())
    return h.hexdigest()

bpy.ops.wm.open_mainfile(filepath=str(here.parent/'blender'/'Wilds.blend'))
saved=fingerprint()
import forest
replay=fingerprint()
print('Saved',saved,'Rebuilt',replay)
assert saved==replay,'Scene differs from generation scripts'
(here.parent/'review'/'replay.json').write_text(json.dumps(dict(seed=forest.SEED,saved=saved,rebuilt=replay),indent=2))
