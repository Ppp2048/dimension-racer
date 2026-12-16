"""Run in a clean background Blender session. Does not alter user preferences or log in."""
import bpy,sys,importlib.util,os
from pathlib import Path
base=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
addon=Path(os.environ.get('OPEN_PAINTER_DIR','E:/open_painter-0.15.1-windows-x64'))
spec=importlib.util.spec_from_file_location('open_painter',addon/'__init__.py')
mod=importlib.util.module_from_spec(spec)
sys.modules[spec.name]=mod
spec.loader.exec_module(mod)
mod.register()
from open_painter.core import texture_set_manager as sets
from open_painter.aging import engine
from open_painter.evaluation.evaluator import LayerEvaluator
print('Registered Painter',hasattr(bpy.types.Scene,'open_painter'),'Material Director',hasattr(bpy.types.WindowManager,'open_painter_director'))
s=bpy.context.scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete()
bpy.ops.mesh.primitive_plane_add(size=3)
o=bpy.context.object
o.name='Causeway • authoring tile'
ts=sets.create(s,'Monsoon granite',512)
sets.assign(s,ts,o)
ts.preview_backend='CPU'
from open_painter.baking.maps.curvature import bake_curvature
from open_painter.baking.bake_manager import register_maps
s.render.engine='CYCLES'
s.cycles.samples=2
register_maps(ts,{'CURVATURE':bake_curvature(ts)})
with engine.batch():
    ts.aging.primer=ts.aging.paint='NONE'
    ts.aging.material='GRANITE'
    ts.aging.environment='TROPICAL'
    ts.aging.age_years=55
print('Aging',engine.apply(ts)['label'])
print('Layers',[(l.name,len(l.masks)) for l in ts.layers])
LayerEvaluator(s).evaluate_texture_set(ts.id,force=True)
print('Results',[(i.name,list(i.size)) for i in bpy.data.images][:12])

for out in ts.outputs:
    if out.image:
        print(out.channel, out.image.name)
        out.image.save(filepath=str(base/'textures'/('granite_'+out.channel+'.png')))
bpy.ops.file.pack_all()
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(base/'Weathering.blend'),compress=True)
