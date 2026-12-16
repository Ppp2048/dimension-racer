"""Reopen the non-destructive source and verify its registered texture set without modifying preferences."""
import bpy,sys,os,json,importlib.util
from pathlib import Path
base=Path(__file__).resolve().parent
sys.dont_write_bytecode=True
addon=Path(os.environ.get('OPEN_PAINTER_DIR','E:/open_painter-0.15.1-windows-x64'))
spec=importlib.util.spec_from_file_location('open_painter',addon/'__init__.py')
mod=importlib.util.module_from_spec(spec)
sys.modules[spec.name]=mod
spec.loader.exec_module(mod)
mod.register()
bpy.ops.wm.open_mainfile(filepath=str(base/'Weathering.blend'),use_scripts=False)
ts=bpy.context.scene.open_painter.texture_sets[0]
report={'texture_set':ts.name,'material':ts.aging.material,'environment':ts.aging.environment,
        'years':ts.aging.age_years,'assignments':len(ts.assignments),'layers':{l.name:len(l.masks) for l in ts.layers},
        'director_registered':hasattr(bpy.types.WindowManager,'open_painter_director')}
assert report['assignments']==1 and len(ts.layers)>=8
print(report)
(base/'review'/'open-painter.json').write_text(json.dumps(report,indent=2))
