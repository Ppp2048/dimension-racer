from pathlib import Path
import sys,bpy,time,json
root=Path(__file__).resolve().parent
sys.path.insert(0,str(root))
from assistant_check import connect,s
from bl_ext.user_default.open_painter.baking.bake_manager import bake_steps
from bl_ext.user_default.open_painter.ai.visual_context import geometry_map_problems
d=root/'living-wilds/v2'
bpy.ops.wm.open_mainfile(filepath=str(d/'Tile.blend'))
ts=s.require_set(bpy.context)
p=bpy.context.window_manager.open_painter_director
print('Modes',[i.identifier for i in p.bl_rna.properties['mode'].enum_items])
for k in ['normal','world_normal','ao','position','curvature','thickness']:setattr(ts.bake,k,True)
ts.bake.selected_to_active=False
for m in bake_steps(bpy.context,ts):print('Bake',m,flush=True)
print('Problems',geometry_map_problems([ts]))
bpy.ops.file.pack_all()
bpy.ops.wm.save_as_mainfile(filepath=str(d/'Monsoon.blend'),compress=True)
try:
 connect()
 p=bpy.context.window_manager.open_painter_director
 p.prompt="Plan one restrained refinement of this tropical granite to improve rain-wet contrast and lichen on a racing causeway. Keep all existing layers. Give exact layer names and proposed strengths in 80 words."
 p.mode='PLAN'
 p.send_maps=p.send_view=True
 try:s.run(bpy.context)
 except Exception as e:
    print("Plan unavailable",str(e))
    p.mode='EXPLAIN'
    p.send_maps=p.send_view=False
    s.run(bpy.context)
 for _ in range(1100):
    s.tick()
    if not s.request or not s.request["running"]:break
    time.sleep(.1)
 result={k:s.state[k] for k in ('models','status','response','signed_in','plan')}
 result.update(mode=p.mode,sharing=s.preferences().director_share_context)
 print(result)
 (d/'review/assistant.json').write_text(json.dumps(result,indent=2))
finally:s.disconnect()
