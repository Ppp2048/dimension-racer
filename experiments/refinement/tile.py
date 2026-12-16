import bpy
from pathlib import Path
from bl_ext.user_default.open_painter.evaluation.evaluator import LayerEvaluator
from bl_ext.user_default.open_painter.core.project_manager import require_set
d=Path(__file__).resolve().parent/'living-wilds/v2'
bpy.ops.wm.open_mainfile(filepath=str(d/'Monsoon.blend'))
ts=require_set(bpy.context)
for k,v in [('Water streaks',.16),('Biological growth',.15)]:
 l=next(l for l in ts.layers if l.name==k)
 print(k,l.opacity,'=>',v)
 l.opacity=v
for out in ts.outputs:
 if out.image and not out.image.size[0]:out.image=None
LayerEvaluator(bpy.context.scene).evaluate_texture_set(ts.id,force=True)
for out in ts.outputs:
 if out.image:
    print(out.channel,tuple(out.image.size))
    out.image.save(filepath=str(d/('granite_'+out.channel+'.png')))
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(d/'WetGranite.blend'),compress=True)
